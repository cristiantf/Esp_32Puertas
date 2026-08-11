// =====================================================
// SERVIDOR PRINCIPAL - Control de Acceso IoT
// =====================================================
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// =====================================================
// MIDDLEWARES GLOBALES
// =====================================================
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-api-key']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Log de peticiones (desarrollo)
if (process.env.NODE_ENV === 'development') {
    app.use((req, res, next) => {
        const timestamp = new Date().toISOString();
        console.log(`[${timestamp}] ${req.method} ${req.path}`);
        next();
    });
}

// =====================================================
// RUTAS DE LA API
// =====================================================
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/dispositivos', require('./routes/device.routes'));
app.use('/api/logs', require('./routes/log.routes'));
app.use('/api/usuarios', require('./routes/user.routes'));

// =====================================================
// RUTA DE SALUD
// =====================================================
app.get('/api/health', (req, res) => {
    res.json({ 
        success: true, 
        message: 'API de Control de Acceso IoT funcionando',
        timestamp: new Date().toISOString(),
        version: '1.0.0'
    });
});

// =====================================================
// MANEJO DE ERRORES GLOBALES
// =====================================================
app.use((req, res) => {
    res.status(404).json({ success: false, message: 'Ruta no encontrada.' });
});

app.use((err, req, res, next) => {
    console.error('Error no controlado:', err);
    res.status(500).json({ success: false, message: 'Error interno del servidor.' });
});

// =====================================================
// INICIAR SERVIDOR
// =====================================================
app.listen(PORT, () => {
    console.log(`\n🚀 Servidor IoT iniciado en puerto ${PORT}`);
    console.log(`📡 API disponible en: http://localhost:${PORT}/api`);
    console.log(`🔗 Health check: http://localhost:${PORT}/api/health`);
    console.log(`🌍 Entorno: ${process.env.NODE_ENV || 'development'}\n`);
});

module.exports = app;
