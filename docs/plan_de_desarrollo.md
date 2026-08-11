# 📋 Plan de Desarrollo — Sistema de Control de Acceso IoT
## Metodología SCRUM - Organización por Sprints

---

## 📊 Resumen del Proyecto

| Dato | Valor |
|------|-------|
| **Proyecto** | Sistema de Control de Acceso IoT con ESP32 |
| **Duración Estimada** | 8 Sprints (8 semanas) |
| **Duración de Sprint** | 1 semana |
| **Equipo** | 1 Desarrollador Full Stack + IoT |
| **Metodología** | SCRUM adaptado |
| **Fecha de Inicio** | 11 de Agosto de 2026 |
| **Fecha Estimada de Fin** | 6 de Octubre de 2026 |

---

## 🏗️ Fases del Proyecto

```mermaid
gantt
    title Plan de Desarrollo IoT - Sprints
    dateFormat  YYYY-MM-DD
    section Fase 1 - Fundamentos
        Sprint 1 - Infraestructura       :s1, 2026-08-11, 7d
        Sprint 2 - Backend Core          :s2, after s1, 7d
    section Fase 2 - Core
        Sprint 3 - Firmware ESP32        :s3, after s2, 7d
        Sprint 4 - Frontend Base         :s4, after s3, 7d
    section Fase 3 - Integración
        Sprint 5 - Integración Completa  :s5, after s4, 7d
        Sprint 6 - Panel Admin           :s6, after s5, 7d
    section Fase 4 - Producción
        Sprint 7 - Testing y QA          :s7, after s6, 7d
        Sprint 8 - Deploy y Documentación:s8, after s7, 7d
```

---

## 📌 Fase 1: Fundamentos (25%)

### Sprint 1 — Infraestructura y Base de Datos
**Duración:** Semana 1 (Ago 11 - Ago 17)  
**Porcentaje acumulado:** 12.5%

| ID | Historia de Usuario | Prioridad | Puntos |
|----|---------------------|-----------|--------|
| US-01 | Como desarrollador, necesito la BD configurada para almacenar datos | Alta | 5 |
| US-02 | Como desarrollador, necesito el esquema SQL con tablas normalizadas | Alta | 8 |
| US-03 | Como desarrollador, necesito el entorno de desarrollo configurado | Alta | 3 |
| US-04 | Como desarrollador, necesito el repositorio Git inicializado | Media | 2 |

**Entregables:**
- [x] Esquema SQL completo (`database.sql`)
- [x] Estructura del proyecto creada
- [x] Base de datos creada en MySQL (XAMPP)
- [x] Datos iniciales insertados (4 dispositivos + admin con bcrypt)
- [x] Repositorio Git con `.gitignore` — Push a GitHub

**Criterios de Aceptación:**
- Las tablas se crean sin errores
- Las relaciones FK funcionan correctamente
- Los índices están optimizados

---

### Sprint 2 — Backend Core (API REST)
**Duración:** Semana 2 (Ago 18 - Ago 24)  
**Porcentaje acumulado:** 25%

| ID | Historia de Usuario | Prioridad | Puntos |
|----|---------------------|-----------|--------|
| US-05 | Como usuario, necesito registrarme en el sistema | Alta | 5 |
| US-06 | Como usuario, necesito iniciar sesión y recibir un token | Alta | 8 |
| US-07 | Como admin, necesito endpoints protegidos por rol | Alta | 5 |
| US-08 | Como sistema, necesito middleware de autenticación JWT | Alta | 5 |
| US-09 | Como desarrollador, necesito manejo de errores global | Media | 3 |

**Entregables:**
- [x] Servidor Express configurado (`server.js`)
- [x] Rutas de autenticación (`auth.routes.js`)
- [x] Middleware JWT (`middleware/auth.js`)
- [x] Pool de conexión MySQL (`config/db.js`)
- [ ] Tests de endpoints con Postman/Thunder Client
- [ ] Colección de API documentada

**Criterios de Aceptación:**
- Login devuelve JWT válido
- Endpoints protegidos rechazan sin token
- Roles admin/user funcionan correctamente

---

## 📌 Fase 2: Core del Sistema (25%)

### Sprint 3 — Firmware ESP32
**Duración:** Semana 3 (Ago 25 - Ago 31)  
**Porcentaje acumulado:** 37.5%

| ID | Historia de Usuario | Prioridad | Puntos |
|----|---------------------|-----------|--------|
| US-10 | Como ESP32, necesito conectarme a WiFi automáticamente | Alta | 3 |
| US-11 | Como ESP32, necesito controlar 4 relés vía GPIO | Alta | 5 |
| US-12 | Como ESP32, necesito leer el sensor HC-SR04 | Alta | 5 |
| US-13 | Como ESP32, necesito hacer polling al backend HTTP | Alta | 8 |
| US-14 | Como ESP32, necesito enviar telemetría periódica | Alta | 5 |
| US-15 | Como sistema, la puerta debe validar presencia antes de abrir | Alta | 5 |

**Entregables:**
- [x] Firmware ESP32 completo (`esp32_control.ino`)
- [ ] Pruebas de hardware con relés
- [ ] Calibración del sensor HC-SR04
- [ ] Verificación de comunicación HTTP

**Criterios de Aceptación:**
- ESP32 se conecta a WiFi y reconecta automáticamente
- Los 4 relés responden a las órdenes del servidor
- HC-SR04 mide distancia con precisión ±2cm
- La puerta no abre sin presencia detectada

---

### Sprint 4 — Frontend Base (React)
**Duración:** Semana 4 (Sep 01 - Sep 07)  
**Porcentaje acumulado:** 50%

| ID | Historia de Usuario | Prioridad | Puntos |
|----|---------------------|-----------|--------|
| US-16 | Como usuario, necesito una pantalla de login | Alta | 5 |
| US-17 | Como usuario, necesito ver botones de control de dispositivos | Alta | 8 |
| US-18 | Como usuario, necesito ver el estado actual de cada dispositivo | Alta | 5 |
| US-19 | Como usuario, necesito ver la distancia del sensor en tiempo real | Media | 3 |
| US-20 | Como usuario, necesito navegación entre paneles | Alta | 3 |

**Entregables:**
- [ ] Proyecto React+Vite inicializado
- [ ] Componente de Login
- [ ] Dashboard con tarjetas de dispositivos
- [ ] Servicio API (axios)
- [ ] Context de autenticación

**Criterios de Aceptación:**
- Login funciona con JWT
- Botones de control envían órdenes al backend
- El estado se actualiza en tiempo real
- Diseño responsive

---

## 📌 Fase 3: Integración (25%)

### Sprint 5 — Integración Completa
**Duración:** Semana 5 (Sep 08 - Sep 14)  
**Porcentaje acumulado:** 62.5%

| ID | Historia de Usuario | Prioridad | Puntos |
|----|---------------------|-----------|--------|
| US-21 | Como sistema, necesito que Frontend→Backend→ESP32 funcionen en cadena | Alta | 13 |
| US-22 | Como usuario, necesito feedback visual cuando controlo un dispositivo | Alta | 5 |
| US-23 | Como sistema, necesito que los logs se registren automáticamente | Alta | 5 |
| US-24 | Como usuario, necesito ver mensajes de error descriptivos | Media | 3 |

**Entregables:**
- [ ] Flujo completo: Login → Control → Ejecución → Log
- [ ] Manejo de errores end-to-end
- [ ] Validación de presencia para puerta integrada
- [ ] Notificaciones visuales

**Criterios de Aceptación:**
- Un usuario puede loguearse, activar la bomba y ver el log registrado
- La puerta rechaza apertura sin presencia y muestra mensaje
- Los errores de conexión se manejan gracefully

---

### Sprint 6 — Panel de Administración
**Duración:** Semana 6 (Sep 15 - Sep 21)  
**Porcentaje acumulado:** 75%

| ID | Historia de Usuario | Prioridad | Puntos |
|----|---------------------|-----------|--------|
| US-25 | Como admin, necesito ver la tabla completa de logs con filtros | Alta | 8 |
| US-26 | Como admin, necesito gestionar usuarios (CRUD) | Alta | 8 |
| US-27 | Como admin, necesito ver estadísticas de uso | Media | 5 |
| US-28 | Como admin, necesito cambiar roles de usuarios | Alta | 3 |
| US-29 | Como admin, necesito un dashboard con métricas | Media | 5 |

**Entregables:**
- [ ] Tabla de logs con filtros y paginación
- [ ] CRUD de usuarios
- [ ] Dashboard de estadísticas
- [ ] Protección de rutas por rol en frontend

**Criterios de Aceptación:**
- Los logs se filtran por fecha, usuario, dispositivo y acción
- CRUD de usuarios funciona completamente
- Las estadísticas muestran datos correctos

---

## 📌 Fase 4: Producción (25%)

### Sprint 7 — Testing y QA
**Duración:** Semana 7 (Sep 22 - Sep 28)  
**Porcentaje acumulado:** 87.5%

| ID | Historia de Usuario | Prioridad | Puntos |
|----|---------------------|-----------|--------|
| US-30 | Como QA, necesito tests de integración del API | Alta | 8 |
| US-31 | Como QA, necesito tests de hardware ESP32 | Alta | 5 |
| US-32 | Como QA, necesito validar seguridad (JWT, roles, SQL injection) | Alta | 8 |
| US-33 | Como QA, necesito pruebas de carga y concurrencia | Media | 5 |
| US-34 | Como QA, necesito documentar bugs encontrados y solucionados | Media | 3 |

**Entregables:**
- [ ] Suite de tests del API
- [ ] Reporte de pruebas de hardware
- [ ] Auditoría de seguridad
- [ ] Reporte de bugs resueltos

**Criterios de Aceptación:**
- Cobertura de tests > 80% en endpoints críticos
- Todos los bugs críticos resueltos
- No hay vulnerabilidades de SQL injection
- El sistema soporta uso concurrente

---

### Sprint 8 — Deployment y Documentación Final
**Duración:** Semana 8 (Sep 29 - Oct 06)  
**Porcentaje acumulado:** 100%

| ID | Historia de Usuario | Prioridad | Puntos |
|----|---------------------|-----------|--------|
| US-35 | Como DevOps, necesito deploy del backend en producción | Alta | 8 |
| US-36 | Como DevOps, necesito deploy del frontend en producción | Alta | 5 |
| US-37 | Como DevOps, necesito configurar el dominio y SSL | Alta | 3 |
| US-38 | Como desarrollador, necesito documentación técnica completa | Alta | 5 |
| US-39 | Como usuario, necesito manual de uso del sistema | Media | 3 |

**Entregables:**
- [ ] Backend desplegado con dominio
- [ ] Frontend desplegado
- [ ] ESP32 configurado con dominio de producción
- [ ] Documentación técnica completa
- [ ] Manual de usuario

**Criterios de Aceptación:**
- El sistema completo funciona en producción
- HTTPS configurado
- Documentación actualizada y completa

---

## 📈 Resumen de Progreso por Sprint

| Sprint | Fase | % Individual | % Acumulado | Estado |
|--------|------|:------------:|:-----------:|--------|
| Sprint 1 | Fundamentos | 12.5% | 12.5% | ✅ Completado |
| Sprint 2 | Fundamentos | 12.5% | 25.0% | 🟡 En progreso (adelantado) |
| Sprint 3 | Core | 12.5% | 37.5% | 🟡 En progreso (adelantado) |
| Sprint 4 | Core | 12.5% | 50.0% | ⚪ Pendiente |
| Sprint 5 | Integración | 12.5% | 62.5% | ⚪ Pendiente |
| Sprint 6 | Integración | 12.5% | 75.0% | ⚪ Pendiente |
| Sprint 7 | Producción | 12.5% | 87.5% | ⚪ Pendiente |
| Sprint 8 | Producción | 12.5% | 100.0% | ⚪ Pendiente |

---

## 🔄 Ceremonias SCRUM

| Ceremonia | Frecuencia | Duración |
|-----------|------------|----------|
| **Sprint Planning** | Inicio de cada sprint | 1 hora |
| **Daily Standup** | Diario | 15 min |
| **Sprint Review** | Fin de cada sprint | 30 min |
| **Sprint Retrospective** | Fin de cada sprint | 30 min |
| **Backlog Refinement** | Mitad del sprint | 30 min |

---

## 📦 Product Backlog (Priorizado)

| Prioridad | Épica | Historias | Puntos Totales |
|-----------|-------|:---------:|:--------------:|
| 🔴 Alta | Autenticación y Seguridad | 5 | 26 |
| 🔴 Alta | Firmware ESP32 | 6 | 31 |
| 🔴 Alta | Control de Dispositivos | 4 | 26 |
| 🟡 Media | Panel Admin | 5 | 29 |
| 🟡 Media | Frontend UI | 5 | 24 |
| 🟢 Baja | Testing y QA | 5 | 29 |
| 🟢 Baja | Deploy | 5 | 24 |
| **Total** | | **35** | **189** |

**Velocidad estimada:** ~24 puntos por sprint
