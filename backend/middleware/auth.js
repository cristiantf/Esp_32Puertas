// =====================================================
// Middleware de Autenticación y Autorización
// =====================================================
const jwt = require('jsonwebtoken');
require('dotenv').config();

/**
 * Middleware: Verificar Token JWT
 * Extrae y valida el token del header Authorization
 */
const verificarToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    
    if (!authHeader) {
        return res.status(401).json({ 
            success: false, 
            message: 'Acceso denegado. Token no proporcionado.' 
        });
    }

    // Formato esperado: "Bearer <token>"
    const token = authHeader.startsWith('Bearer ') 
        ? authHeader.slice(7) 
        : authHeader;

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.usuario = decoded;
        next();
    } catch (error) {
        return res.status(403).json({ 
            success: false, 
            message: 'Token inválido o expirado.' 
        });
    }
};

/**
 * Middleware: Verificar Rol de Administrador
 * Debe usarse DESPUÉS de verificarToken
 */
const verificarAdmin = (req, res, next) => {
    if (req.usuario && req.usuario.rol === 'admin') {
        next();
    } else {
        return res.status(403).json({ 
            success: false, 
            message: 'Acceso denegado. Se requieren permisos de administrador.' 
        });
    }
};

/**
 * Middleware: Verificar API Key del ESP32
 * Para endpoints que el ESP32 consume directamente
 */
const verificarApiKeyESP32 = (req, res, next) => {
    const apiKey = req.headers['x-api-key'];

    if (!apiKey || apiKey !== process.env.ESP32_API_KEY) {
        return res.status(401).json({ 
            success: false, 
            message: 'API Key inválida.' 
        });
    }

    next();
};

module.exports = { verificarToken, verificarAdmin, verificarApiKeyESP32 };
