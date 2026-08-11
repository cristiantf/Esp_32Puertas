// =====================================================
// Rutas de Control de Dispositivos
// GET    /api/dispositivos          - Listar todos
// GET    /api/dispositivos/:id      - Obtener uno
// POST   /api/dispositivos/control  - Enviar orden ON/OFF
// POST   /api/dispositivos/telemetria - Recibir datos del ESP32
// GET    /api/dispositivos/estado   - Estado para ESP32 (polling)
// =====================================================
const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { verificarToken, verificarApiKeyESP32 } = require('../middleware/auth');

/**
 * GET /api/dispositivos
 * Listar todos los dispositivos con su estado actual
 */
router.get('/', verificarToken, async (req, res) => {
    try {
        const [dispositivos] = await pool.query(
            'SELECT * FROM dispositivos ORDER BY canal_rele ASC'
        );

        res.json({ success: true, data: dispositivos });

    } catch (error) {
        console.error('Error al listar dispositivos:', error);
        res.status(500).json({ success: false, message: 'Error interno del servidor.' });
    }
});

/**
 * GET /api/dispositivos/:id
 * Obtener un dispositivo específico
 */
router.get('/:id', verificarToken, async (req, res) => {
    try {
        const [dispositivos] = await pool.query(
            'SELECT * FROM dispositivos WHERE id = ?', [req.params.id]
        );

        if (dispositivos.length === 0) {
            return res.status(404).json({ success: false, message: 'Dispositivo no encontrado.' });
        }

        res.json({ success: true, data: dispositivos[0] });

    } catch (error) {
        console.error('Error al obtener dispositivo:', error);
        res.status(500).json({ success: false, message: 'Error interno del servidor.' });
    }
});

/**
 * POST /api/dispositivos/control
 * Enviar orden de control (encender/apagar) a un dispositivo
 * Body: { dispositivo_id, accion: 'encender'|'apagar' }
 */
router.post('/control', verificarToken, async (req, res) => {
    try {
        const { dispositivo_id, accion } = req.body;

        if (!dispositivo_id || !['encender', 'apagar'].includes(accion)) {
            return res.status(400).json({ 
                success: false, 
                message: 'Se requiere dispositivo_id y acción válida (encender/apagar).' 
            });
        }

        // Verificar que el dispositivo existe y está habilitado
        const [dispositivos] = await pool.query(
            'SELECT * FROM dispositivos WHERE id = ? AND habilitado = TRUE', [dispositivo_id]
        );

        if (dispositivos.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Dispositivo no encontrado o deshabilitado.' 
            });
        }

        const dispositivo = dispositivos[0];
        const nuevoEstado = accion === 'encender';

        // Validación especial para la puerta (canal 1)
        // La puerta solo se puede abrir si hay presencia detectada
        if (dispositivo.tipo === 'puerta' && accion === 'encender') {
            const telemetria = dispositivo.ultima_telemetria;
            if (telemetria) {
                const datos = typeof telemetria === 'string' ? JSON.parse(telemetria) : telemetria;
                if (!datos.presencia) {
                    // Registrar intento fallido
                    await pool.query(
                        `INSERT INTO logs_acciones (usuario_id, dispositivo_id, accion, detalle, valor_sensor, ip_origen, resultado)
                         VALUES (?, ?, ?, ?, ?, ?, ?)`,
                        [req.usuario.id, dispositivo_id, accion, 
                         'Intento bloqueado: No se detecta presencia frente a la puerta', 
                         datos.distancia_cm || null,
                         req.ip, 'fallido']
                    );

                    return res.status(403).json({ 
                        success: false, 
                        message: 'No se puede abrir la puerta: no se detecta presencia. Acérquese al sensor.',
                        presencia: false,
                        distancia: datos.distancia_cm
                    });
                }
            }
        }

        // Actualizar estado en la base de datos
        await pool.query(
            'UPDATE dispositivos SET estado = ? WHERE id = ?', 
            [nuevoEstado, dispositivo_id]
        );

        // Registrar la acción en el log
        await pool.query(
            `INSERT INTO logs_acciones (usuario_id, dispositivo_id, accion, detalle, ip_origen, resultado)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [req.usuario.id, dispositivo_id, accion, 
             `${dispositivo.nombre} ${accion === 'encender' ? 'activado' : 'desactivado'} por ${req.usuario.nombre}`,
             req.ip, 'exitoso']
        );

        res.json({ 
            success: true, 
            message: `${dispositivo.nombre} ${accion === 'encender' ? 'encendido' : 'apagado'} correctamente.`,
            data: { id: dispositivo_id, estado: nuevoEstado }
        });

    } catch (error) {
        console.error('Error en control de dispositivo:', error);
        res.status(500).json({ success: false, message: 'Error interno del servidor.' });
    }
});

/**
 * POST /api/dispositivos/telemetria
 * Recibir datos de telemetría del ESP32
 * Headers: x-api-key
 * Body: { distancia_cm, presencia, estados: {ch1, ch2, ch3, ch4} }
 */
router.post('/telemetria', verificarApiKeyESP32, async (req, res) => {
    try {
        const { distancia_cm, presencia, estados } = req.body;

        // Actualizar telemetría del dispositivo puerta (canal 1)
        await pool.query(
            `UPDATE dispositivos SET ultima_telemetria = ? WHERE canal_rele = 1`,
            [JSON.stringify({ distancia_cm, presencia, timestamp: new Date().toISOString() })]
        );

        // Registrar en tabla de telemetría
        const [puerta] = await pool.query('SELECT id FROM dispositivos WHERE canal_rele = 1');
        if (puerta.length > 0) {
            await pool.query(
                'INSERT INTO telemetria (dispositivo_id, distancia_cm, presencia) VALUES (?, ?, ?)',
                [puerta[0].id, distancia_cm, presencia || false]
            );
        }

        // Actualizar estados de todos los canales si se proporcionan
        if (estados) {
            for (const [canal, estado] of Object.entries(estados)) {
                const canalNum = parseInt(canal.replace('ch', ''));
                await pool.query(
                    'UPDATE dispositivos SET estado = ? WHERE canal_rele = ?',
                    [estado, canalNum]
                );
            }
        }

        // Responder con las órdenes pendientes (estados deseados)
        const [ordenes] = await pool.query(
            'SELECT canal_rele, estado FROM dispositivos ORDER BY canal_rele ASC'
        );

        res.json({ 
            success: true, 
            ordenes: ordenes.reduce((acc, d) => {
                acc[`ch${d.canal_rele}`] = d.estado ? 1 : 0;
                return acc;
            }, {})
        });

    } catch (error) {
        console.error('Error en telemetría:', error);
        res.status(500).json({ success: false, message: 'Error interno del servidor.' });
    }
});

/**
 * GET /api/dispositivos/estado/polling
 * Endpoint para que el ESP32 haga polling de órdenes
 * Headers: x-api-key
 */
router.get('/estado/polling', verificarApiKeyESP32, async (req, res) => {
    try {
        const [dispositivos] = await pool.query(
            'SELECT canal_rele, estado FROM dispositivos ORDER BY canal_rele ASC'
        );

        const ordenes = dispositivos.reduce((acc, d) => {
            acc[`ch${d.canal_rele}`] = d.estado ? 1 : 0;
            return acc;
        }, {});

        res.json({ success: true, ordenes });

    } catch (error) {
        console.error('Error en polling:', error);
        res.status(500).json({ success: false, message: 'Error interno del servidor.' });
    }
});

module.exports = router;
