# 📊 Estado del Proyecto — Control de Acceso IoT

> **Última Actualización:** 11 de Agosto de 2026 — 17:15 COT  
> **Responsable:** Desarrollador Full Stack IoT  
> **Versión del Documento:** 1.1  
> **Repositorio:** [cristiantf/Esp_32Puertas](https://github.com/cristiantf/Esp_32Puertas)

---

## 🎯 Resumen General

| Campo | Valor |
|-------|-------|
| **Proyecto** | Control de Acceso IoT - ESP32 |
| **Estado General** | 🟡 En Desarrollo |
| **Fase Actual** | Fase 1 — Fundamentos |
| **Sprint Actual** | Sprint 1 - Infraestructura |
| **Progreso Global** | ███░░░░░░░ 30% |
| **Fecha de Inicio** | 11 de Agosto de 2026 |
| **Fecha Estimada de Fin** | 6 de Octubre de 2026 |

---

## 📈 Progreso por Componente

| Componente | Progreso | Estado | Detalle |
|------------|----------|--------|---------|
| Base de Datos | ██████████ 100% | ✅ Completado | Esquema creado y ejecutado en MySQL/XAMPP |
| Backend API | █████████░ 90% | ✅ Funcional | 10 endpoints, testeado con login exitoso |
| Firmware ESP32 | ███████░░░ 70% | 🟡 Código listo | Pendiente pruebas en hardware físico |
| Frontend React | ░░░░░░░░░░ 0% | ⚪ Pendiente | Planificado para Sprint 4 |
| Documentación | ██████████ 100% | ✅ Actualizada | 4 documentos completos |
| Configuración | ██████████ 100% | ✅ Completado | .env, claves seguras, npm install |

---

## ✅ Hitos Completados

### 11 de Agosto de 2026

1. **Esquema SQL ejecutado en MySQL/XAMPP**
   - Base de datos `control_acceso_iot` creada
   - 4 tablas: `usuarios`, `dispositivos`, `logs_acciones`, `telemetria`
   - 2 vistas: `v_logs_completos`, `v_estado_dispositivos`
   - 4 dispositivos insertados (Puerta GPIO26, Bomba GPIO27, Motor GPIO14, Luces GPIO12)
   - Usuario admin creado con hash bcrypt real

2. **Backend API REST funcional**
   - Servidor Express en puerto 3000
   - Conexión MySQL verificada ✅
   - Health check: `GET /api/health` → OK
   - Login probado: `POST /api/auth/login` → JWT generado ✅
   - 10 endpoints implementados y ruteados

3. **Configuración de seguridad**
   - JWT_SECRET: clave criptográfica de 64 caracteres (crypto.randomBytes)
   - ESP32_API_KEY: clave de 32 caracteres generada aleatoriamente
   - Password admin hasheado con bcrypt (salt factor 10)
   - `.env` excluido del repositorio vía `.gitignore`

4. **Firmware ESP32 desarrollado**
   - Código completo en `firmware/esp32_control.ino`
   - WiFi con reconexión automática
   - Control de 4 relés (Active LOW)
   - Sensor HC-SR04 con detección de presencia
   - Polling HTTP + envío de telemetría

5. **Documentación completa**
   - Plan de desarrollo SCRUM (8 sprints, 4 fases)
   - Estado del proyecto (este documento)
   - Documentación técnica y arquitectura
   - Casos de uso y diagramas UML

6. **Control de versiones**
   - Repositorio Git inicializado
   - Push a GitHub: `cristiantf/Esp_32Puertas`
   - Rama: `main`

---

## 📋 Sprint Actual — Sprint 1: Infraestructura

| Tarea | Estado | Fecha |
|-------|--------|-------|
| Crear esquema SQL | ✅ Done | 11/08/2026 |
| Ejecutar SQL en MySQL/XAMPP | ✅ Done | 11/08/2026 |
| Crear estructura del proyecto | ✅ Done | 11/08/2026 |
| Desarrollar servidor Express | ✅ Done | 11/08/2026 |
| Implementar rutas API (10 endpoints) | ✅ Done | 11/08/2026 |
| Crear middleware JWT + roles | ✅ Done | 11/08/2026 |
| Desarrollar firmware ESP32 | ✅ Done | 11/08/2026 |
| Generar claves seguras (.env) | ✅ Done | 11/08/2026 |
| Instalar dependencias (npm install) | ✅ Done | 11/08/2026 |
| Crear usuario admin con hash real | ✅ Done | 11/08/2026 |
| Probar health check del API | ✅ Done | 11/08/2026 |
| Probar login del admin | ✅ Done | 11/08/2026 |
| Crear documentación (4 docs) | ✅ Done | 11/08/2026 |
| Push a GitHub | ✅ Done | 11/08/2026 |

**Sprint 1: COMPLETADO** ✅

---

## 📅 Próximos Pasos — Sprint 2

| Prioridad | Tarea | Estimación |
|-----------|-------|------------|
| 🔴 Alta | Pruebas completas de todos los endpoints con Postman | 2h |
| 🔴 Alta | Crear colección Postman documentada | 1h |
| 🔴 Alta | Probar firmware en ESP32 físico | 3h |
| 🟡 Media | Calibrar sensor HC-SR04 (umbral de presencia) | 1h |
| 🟡 Media | Inicializar proyecto React + Vite (Sprint 4 adelantado) | 2h |
| 🟢 Baja | Agregar validaciones adicionales a endpoints | 1h |

---

## 🚧 Riesgos Actualizados

| ID | Tipo | Descripción | Impacto | Mitigación | Estado |
|----|------|-------------|---------|------------|--------|
| R-01 | Riesgo | Latencia en polling HTTP (3s) | Medio | Evaluar WebSocket en Sprint 5 | 🟡 Monitoreando |
| R-02 | Riesgo | Calibración del sensor HC-SR04 | Bajo | Ajustar `UMBRAL_PRESENCIA_CM` en firmware | 🟢 Controlado |
| R-03 | Bloqueador | Hardware ESP32 no disponible | Alto | Simular con datos mock | ⚪ No activo |
| R-04 | Riesgo | Dominio y SSL para producción | Medio | Configurar en Sprint 8 | ⚪ Futuro |

---

## 🧪 Pruebas Realizadas

| Test | Método | Resultado | Fecha |
|------|--------|-----------|-------|
| Conexión MySQL | `pool.getConnection()` | ✅ Exitoso | 11/08 |
| Health Check | `GET /api/health` | ✅ 200 OK | 11/08 |
| Login Admin | `POST /api/auth/login` | ✅ JWT generado | 11/08 |
| Creación de BD | `mysql < database.sql` | ✅ Sin errores | 11/08 |
| Inserción de datos | `SELECT dispositivos` | ✅ 4 registros | 11/08 |

---

## 📊 Métricas del Proyecto

| Métrica | Valor |
|---------|-------|
| **Archivos de código** | 12 |
| **Líneas de código (Backend)** | ~750 |
| **Líneas de código (Firmware)** | ~280 |
| **Líneas de SQL** | ~130 |
| **Endpoints API** | 10 |
| **Tablas de BD** | 4 + 2 vistas |
| **Dependencias npm** | 124 paquetes |
| **Vulnerabilidades** | 0 |
| **Commits** | 2 |
| **Historias de usuario completadas** | 15/39 |
| **Puntos de historia completados** | ~75/189 |

---

## 👤 Credenciales de Desarrollo

| Recurso | Valor |
|---------|-------|
| **Admin Email** | `admin@sistema.com` |
| **Admin Password** | `Admin123!` |
| **API URL** | `http://localhost:3000/api` |
| **Frontend URL** | `http://localhost:5173` |
| **BD** | `control_acceso_iot` (root@localhost) |
