// =====================================================
// Rutas de Autenticación
// POST /api/auth/login
// POST /api/auth/registro
// GET  /api/auth/perfil
// =====================================================
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const { verificarToken } = require('../middleware/auth');

/**
 * POST /api/auth/registro
 * Registrar un nuevo usuario
 */
router.post('/registro', async (req, res) => {
    try {
        const { nombre, email, password } = req.body;

        // Validaciones
        if (!nombre || !email || !password) {
            return res.status(400).json({ 
                success: false, 
                message: 'Todos los campos son obligatorios.' 
            });
        }

        if (password.length < 6) {
            return res.status(400).json({ 
                success: false, 
                message: 'La contraseña debe tener al menos 6 caracteres.' 
            });
        }

        // Verificar si el email ya existe
        const [existente] = await pool.query(
            'SELECT id FROM usuarios WHERE email = ?', [email]
        );

        if (existente.length > 0) {
            return res.status(409).json({ 
                success: false, 
                message: 'El email ya está registrado.' 
            });
        }

        // Hash de la contraseña
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        // Insertar usuario (rol 'user' por defecto)
        const [resultado] = await pool.query(
            'INSERT INTO usuarios (nombre, email, password_hash, rol) VALUES (?, ?, ?, ?)',
            [nombre, email, passwordHash, 'user']
        );

        res.status(201).json({
            success: true,
            message: 'Usuario registrado exitosamente.',
            data: { id: resultado.insertId, nombre, email, rol: 'user' }
        });

    } catch (error) {
        console.error('Error en registro:', error);
        res.status(500).json({ success: false, message: 'Error interno del servidor.' });
    }
});

/**
 * POST /api/auth/login
 * Iniciar sesión y obtener JWT
 */
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ 
                success: false, 
                message: 'Email y contraseña son obligatorios.' 
            });
        }

        // Buscar usuario
        const [usuarios] = await pool.query(
            'SELECT * FROM usuarios WHERE email = ? AND activo = TRUE', [email]
        );

        if (usuarios.length === 0) {
            return res.status(401).json({ 
                success: false, 
                message: 'Credenciales incorrectas.' 
            });
        }

        const usuario = usuarios[0];

        // Verificar contraseña
        const passwordValida = await bcrypt.compare(password, usuario.password_hash);
        if (!passwordValida) {
            return res.status(401).json({ 
                success: false, 
                message: 'Credenciales incorrectas.' 
            });
        }

        // Actualizar último acceso
        await pool.query(
            'UPDATE usuarios SET ultimo_acceso = NOW() WHERE id = ?', [usuario.id]
        );

        // Generar JWT
        const token = jwt.sign(
            { id: usuario.id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
        );

        res.json({
            success: true,
            message: 'Inicio de sesión exitoso.',
            data: {
                token,
                usuario: {
                    id: usuario.id,
                    nombre: usuario.nombre,
                    email: usuario.email,
                    rol: usuario.rol
                }
            }
        });

    } catch (error) {
        console.error('Error en login:', error);
        res.status(500).json({ success: false, message: 'Error interno del servidor.' });
    }
});

/**
 * GET /api/auth/perfil
 * Obtener perfil del usuario autenticado
 */
router.get('/perfil', verificarToken, async (req, res) => {
    try {
        const [usuarios] = await pool.query(
            'SELECT id, nombre, email, rol, activo, ultimo_acceso, created_at FROM usuarios WHERE id = ?',
            [req.usuario.id]
        );

        if (usuarios.length === 0) {
            return res.status(404).json({ success: false, message: 'Usuario no encontrado.' });
        }

        res.json({ success: true, data: usuarios[0] });

    } catch (error) {
        console.error('Error al obtener perfil:', error);
        res.status(500).json({ success: false, message: 'Error interno del servidor.' });
    }
});

module.exports = router;
