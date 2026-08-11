// =====================================================
// Rutas de Logs de Auditoría
// GET /api/logs         - Listar logs con filtros
// GET /api/logs/stats   - Estadísticas de uso
// =====================================================
const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { verificarToken, verificarAdmin } = require('../middleware/auth');

/**
 * GET /api/logs
 * Listar logs con filtros opcionales
 * Query params: usuario_id, dispositivo_id, accion, desde, hasta, limite, pagina
 */
router.get('/', verificarToken, async (req, res) => {
    try {
        const { 
            usuario_id, dispositivo_id, accion, 
            desde, hasta, 
            limite = 50, pagina = 1 
        } = req.query;

        let query = `
            SELECT 
                la.id, la.accion, la.detalle, la.valor_sensor, 
                la.ip_origen, la.resultado, la.created_at,
                u.nombre AS usuario_nombre, u.email AS usuario_email,
                d.nombre AS dispositivo_nombre, d.tipo AS dispositivo_tipo
            FROM logs_acciones la
            INNER JOIN usuarios u ON la.usuario_id = u.id
            INNER JOIN dispositivos d ON la.dispositivo_id = d.id
            WHERE 1=1
        `;
        const params = [];

        // Si no es admin, solo ve sus propios logs
        if (req.usuario.rol !== 'admin') {
            query += ' AND la.usuario_id = ?';
            params.push(req.usuario.id);
        } else if (usuario_id) {
            query += ' AND la.usuario_id = ?';
            params.push(usuario_id);
        }

        if (dispositivo_id) {
            query += ' AND la.dispositivo_id = ?';
            params.push(dispositivo_id);
        }

        if (accion) {
            query += ' AND la.accion = ?';
            params.push(accion);
        }

        if (desde) {
            query += ' AND la.created_at >= ?';
            params.push(desde);
        }

        if (hasta) {
            query += ' AND la.created_at <= ?';
            params.push(hasta);
        }

        // Contar total para paginación
        const countQuery = query.replace(/SELECT[\s\S]*?FROM/, 'SELECT COUNT(*) as total FROM');
        const [countResult] = await pool.query(countQuery, params);
        const total = countResult[0].total;

        // Aplicar orden y paginación
        const offset = (parseInt(pagina) - 1) * parseInt(limite);
        query += ' ORDER BY la.created_at DESC LIMIT ? OFFSET ?';
        params.push(parseInt(limite), offset);

        const [logs] = await pool.query(query, params);

        res.json({ 
            success: true, 
            data: logs,
            paginacion: {
                total,
                pagina: parseInt(pagina),
                limite: parseInt(limite),
                totalPaginas: Math.ceil(total / parseInt(limite))
            }
        });

    } catch (error) {
        console.error('Error al listar logs:', error);
        res.status(500).json({ success: false, message: 'Error interno del servidor.' });
    }
});

/**
 * GET /api/logs/stats
 * Estadísticas de uso (solo admin)
 */
router.get('/stats', verificarToken, verificarAdmin, async (req, res) => {
    try {
        // Total de acciones por tipo
        const [porAccion] = await pool.query(`
            SELECT accion, COUNT(*) as total 
            FROM logs_acciones 
            GROUP BY accion
        `);

        // Acciones por dispositivo
        const [porDispositivo] = await pool.query(`
            SELECT d.nombre, d.tipo, COUNT(la.id) as total_acciones
            FROM dispositivos d
            LEFT JOIN logs_acciones la ON d.id = la.dispositivo_id
            GROUP BY d.id, d.nombre, d.tipo
        `);

        // Acciones hoy
        const [hoy] = await pool.query(`
            SELECT COUNT(*) as total 
            FROM logs_acciones 
            WHERE DATE(created_at) = CURDATE()
        `);

        // Últimas 24 horas por hora
        const [porHora] = await pool.query(`
            SELECT HOUR(created_at) as hora, COUNT(*) as total
            FROM logs_acciones
            WHERE created_at >= NOW() - INTERVAL 24 HOUR
            GROUP BY HOUR(created_at)
            ORDER BY hora
        `);

        res.json({
            success: true,
            data: {
                porAccion,
                porDispositivo,
                accionesHoy: hoy[0].total,
                porHora
            }
        });

    } catch (error) {
        console.error('Error al obtener estadísticas:', error);
        res.status(500).json({ success: false, message: 'Error interno del servidor.' });
    }
});

module.exports = router;
