# 📊 Estado del Proyecto — Control de Acceso IoT

> **Última Actualización:** 11 de Agosto de 2026  
> **Versión:** 1.0

---

## 🎯 Resumen

| Campo | Valor |
|-------|-------|
| **Proyecto** | Control de Acceso IoT - ESP32 |
| **Estado** | 🟡 En Desarrollo |
| **Sprint Actual** | Sprint 1 |
| **Progreso** | ██░░░░░░░░ 20% |

---

## 📈 Progreso por Componente

| Componente | Progreso | Estado |
|------------|----------|--------|
| Base de Datos | ██████████ 100% | ✅ Completado |
| Backend API | ████████░░ 80% | 🟡 Falta testing |
| Firmware ESP32 | ███████░░░ 70% | 🟡 Falta hardware |
| Frontend React | ░░░░░░░░░░ 0% | ⚪ Sprint 4 |
| Documentación | ████████░░ 80% | 🟡 En progreso |

---

## ✅ Completado

- Esquema SQL (4 tablas, 2 vistas, datos iniciales)
- Servidor Express con CORS y middleware
- Rutas API: Auth, Dispositivos, Logs, Usuarios
- Middleware JWT + roles + API Key ESP32
- Firmware ESP32 (WiFi, relés, HC-SR04, HTTP polling)
- 4 documentos de proyecto

## ⬜ Pendiente Inmediato

1. Instalar dependencias (`npm install`)
2. Ejecutar SQL en MySQL
3. Probar endpoints con Postman
4. Iniciar proyecto React + Vite

## 🚧 Riesgos

| Riesgo | Impacto | Estado |
|--------|---------|--------|
| Latencia polling HTTP | Medio | Monitoreando |
| Calibración sensor | Bajo | Controlado |
| Hardware no disponible | Alto | No activo |
