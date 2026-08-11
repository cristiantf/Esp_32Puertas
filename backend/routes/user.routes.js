// =====================================================
// Rutas de Gestión de Usuarios (Admin)
// GET    /api/usuarios        - Listar usuarios
// PUT    /api/usuarios/:id    - Actualizar usuario
// DELETE /api/usuarios/:id    - Desactivar usuario
// PUT    /api/usuarios/:id/rol - Cambiar rol
// =====================================================
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const { verificarToken, verificarAdmin } = require('../middleware/auth');

/**
 * GET /api/usuarios
 * Listar todos los usuarios (solo admin)
 */
router.get('/', verificarToken, verificarAdmin, async (req, res) => {
    try {
        const [usuarios] = await pool.query(
            `SELECT id, nombre, email, rol, activo, ultimo_acceso, created_at, updated_at 
             FROM usuarios ORDER BY created_at DESC`
        );

        res.json({ success: true, data: usuarios });

    } catch (error) {
        console.error('Error al listar usuarios:', error);
        res.status(500).json({ success: false, message: 'Error interno del servidor.' });
    }
});

/**
 * PUT /api/usuarios/:id
 * Actualizar datos de un usuario (solo admin)
 */
router.put('/:id', verificarToken, verificarAdmin, async (req, res) => {
    try {
        const { nombre, email, password, activo } = req.body;
        const userId = req.params.id;

        // Verificar que el usuario existe
        const [existente] = await pool.query('SELECT id FROM usuarios WHERE id = ?', [userId]);
        if (existente.length === 0) {
            return res.status(404).json({ success: false, message: 'Usuario no encontrado.' });
        }

        // Construir la consulta dinámica
        const campos = [];
        const valores = [];

        if (nombre) { campos.push('nombre = ?'); valores.push(nombre); }
        if (email) { campos.push('email = ?'); valores.push(email); }
        if (activo !== undefined) { campos.push('activo = ?'); valores.push(activo); }
        if (password) {
            const salt = await bcrypt.genSalt(10);
            const hash = await bcrypt.hash(password, salt);
            campos.push('password_hash = ?');
            valores.push(hash);
        }

        if (campos.length === 0) {
            return res.status(400).json({ success: false, message: 'No se proporcionaron campos para actualizar.' });
        }

        valores.push(userId);
        await pool.query(`UPDATE usuarios SET ${campos.join(', ')} WHERE id = ?`, valores);

        res.json({ success: true, message: 'Usuario actualizado correctamente.' });

    } catch (error) {
        console.error('Error al actualizar usuario:', error);
        res.status(500).json({ success: false, message: 'Error interno del servidor.' });
    }
});

/**
 * PUT /api/usuarios/:id/rol
 * Cambiar el rol de un usuario (solo admin)
 */
router.put('/:id/rol', verificarToken, verificarAdmin, async (req, res) => {
    try {
        const { rol } = req.body;
        const userId = req.params.id;

        if (!['admin', 'user'].includes(rol)) {
            return res.status(400).json({ success: false, message: 'Rol inválido. Use admin o user.' });
        }

        // Prevenir que un admin se quite su propio rol
        if (parseInt(userId) === req.usuario.id && rol !== 'admin') {
            return res.status(400).json({ 
                success: false, 
                message: 'No puede cambiar su propio rol de administrador.' 
            });
        }

        await pool.query('UPDATE usuarios SET rol = ? WHERE id = ?', [rol, userId]);

        res.json({ success: true, message: `Rol actualizado a '${rol}' correctamente.` });

    } catch (error) {
        console.error('Error al cambiar rol:', error);
        res.status(500).json({ success: false, message: 'Error interno del servidor.' });
    }
});

/**
 * DELETE /api/usuarios/:id
 * Desactivar un usuario (soft delete, solo admin)
 */
router.delete('/:id', verificarToken, verificarAdmin, async (req, res) => {
    try {
        const userId = req.params.id;

        // Prevenir que un admin se desactive a sí mismo
        if (parseInt(userId) === req.usuario.id) {
            return res.status(400).json({ 
                success: false, 
                message: 'No puede desactivar su propia cuenta.' 
            });
        }

        await pool.query('UPDATE usuarios SET activo = FALSE WHERE id = ?', [userId]);

        res.json({ success: true, message: 'Usuario desactivado correctamente.' });

    } catch (error) {
        console.error('Error al desactivar usuario:', error);
        res.status(500).json({ success: false, message: 'Error interno del servidor.' });
    }
});

module.exports = router;
