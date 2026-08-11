# 📐 Documentación Técnica y Arquitectura
## Sistema de Control de Acceso IoT - ESP32

---

## 1. Visión General

Sistema IoT que permite el control remoto de 4 dispositivos (puerta, bomba, motor, luces) mediante un ESP32 conectado a un módulo de relés de estado sólido de 4 canales. La puerta está condicionada por un sensor ultrasónico HC-SR04 que detecta presencia. El sistema incluye autenticación por roles (Admin/User) y auditoría completa.

---

## 2. Arquitectura del Sistema

```mermaid
graph TB
    subgraph "Capa de Presentación"
        FE[React + Vite]
    end
    subgraph "Capa de Negocio"
        API[Express REST API]
        AUTH[JWT Auth]
        MW[Middleware]
    end
    subgraph "Capa de Datos"
        DB[(MySQL)]
    end
    subgraph "Capa IoT"
        ESP[ESP32]
        REL[Módulo Relés 4CH]
        SEN[HC-SR04]
    end
    FE -->|HTTP/JSON| API
    API --> AUTH
    API --> MW
    API -->|mysql2| DB
    ESP -->|HTTP Polling| API
    ESP --> REL
    ESP --> SEN
```

### Flujo de Comunicación

```mermaid
sequenceDiagram
    participant U as Usuario (Web)
    participant F as Frontend (React)
    participant B as Backend (Express)
    participant D as Base de Datos
    participant E as ESP32

    U->>F: Click "Encender Bomba"
    F->>B: POST /api/dispositivos/control (JWT)
    B->>D: UPDATE dispositivos SET estado=1
    B->>D: INSERT INTO logs_acciones
    B-->>F: 200 OK {estado: true}
    F-->>U: UI actualizada

    loop Cada 3 segundos
        E->>B: GET /api/dispositivos/estado/polling (API Key)
        B->>D: SELECT estados
        B-->>E: {ch1:0, ch2:1, ch3:0, ch4:0}
        E->>E: Activar Relé CH2
    end

    loop Cada 5 segundos
        E->>B: POST /api/dispositivos/telemetria
        B->>D: INSERT telemetria + UPDATE dispositivos
        B-->>E: {ordenes actualizadas}
    end
```

---

## 3. Hardware

### 3.1 ESP32 DevKit V1 (30 pines)

| Componente | Pin GPIO | Función |
|------------|----------|---------|
| Relé CH1 | GPIO 26 | Puerta |
| Relé CH2 | GPIO 27 | Bomba de agua |
| Relé CH3 | GPIO 14 | Motor |
| Relé CH4 | GPIO 12 | Luces |
| HC-SR04 TRIG | GPIO 5 | Trigger ultrasónico |
| HC-SR04 ECHO | GPIO 18 | Echo ultrasónico |

### 3.2 Diagrama de Conexiones

```
ESP32 (30 pines)
┌──────────────────────┐
│                      │
│  GPIO 26 ──────── CH1 (Puerta)    ──► Relé SSR
│  GPIO 27 ──────── CH2 (Bomba)     ──► Relé SSR
│  GPIO 14 ──────── CH3 (Motor)     ──► Relé SSR
│  GPIO 12 ──────── CH4 (Luces)     ──► Relé SSR
│                      │
│  GPIO 5  ──────── TRIG ──► HC-SR04
│  GPIO 18 ──────── ECHO ◄── HC-SR04
│                      │
│  3.3V    ──────── VCC  ──► HC-SR04
│  GND     ──────── GND  ──► HC-SR04, Relés
│  VIN(5V) ──────── VCC  ──► Módulo Relés
│                      │
└──────────────────────┘
```

### 3.3 Lógica de Control

- **Relés:** Active LOW (LOW = encendido, HIGH = apagado)
- **Puerta (CH1):** Solo se activa si `distancia_cm < 50cm` (presencia detectada)
- **Polling:** Cada 3 segundos consulta órdenes al backend
- **Telemetría:** Cada 5 segundos envía estado + lectura de sensor

---

## 4. Base de Datos

### 4.1 Modelo Entidad-Relación

```mermaid
erDiagram
    USUARIOS ||--o{ LOGS_ACCIONES : "realiza"
    DISPOSITIVOS ||--o{ LOGS_ACCIONES : "recibe"
    DISPOSITIVOS ||--o{ TELEMETRIA : "genera"

    USUARIOS {
        int id PK
        varchar nombre
        varchar email UK
        varchar password_hash
        enum rol "admin|user"
        boolean activo
        datetime ultimo_acceso
    }

    DISPOSITIVOS {
        int id PK
        varchar nombre
        enum tipo "puerta|bomba|motor|luces"
        tinyint canal_rele UK
        boolean estado
        tinyint gpio_pin
        json ultima_telemetria
    }

    LOGS_ACCIONES {
        int id PK
        int usuario_id FK
        int dispositivo_id FK
        enum accion "encender|apagar|error|automatico"
        varchar detalle
        decimal valor_sensor
        varchar ip_origen
        enum resultado "exitoso|fallido|pendiente"
    }

    TELEMETRIA {
        int id PK
        int dispositivo_id FK
        decimal distancia_cm
        boolean presencia
        timestamp created_at
    }
```

---

## 5. API REST — Endpoints

### 5.1 Autenticación

| Método | Endpoint | Auth | Descripción |
|--------|----------|------|-------------|
| POST | `/api/auth/registro` | ❌ | Registro de usuario |
| POST | `/api/auth/login` | ❌ | Login → JWT |
| GET | `/api/auth/perfil` | JWT | Perfil del usuario |

### 5.2 Dispositivos

| Método | Endpoint | Auth | Descripción |
|--------|----------|------|-------------|
| GET | `/api/dispositivos` | JWT | Listar dispositivos |
| GET | `/api/dispositivos/:id` | JWT | Obtener dispositivo |
| POST | `/api/dispositivos/control` | JWT | Enviar orden ON/OFF |
| POST | `/api/dispositivos/telemetria` | API Key | Recibir telemetría ESP32 |
| GET | `/api/dispositivos/estado/polling` | API Key | Polling para ESP32 |

### 5.3 Logs

| Método | Endpoint | Auth | Descripción |
|--------|----------|------|-------------|
| GET | `/api/logs` | JWT | Listar logs (filtros) |
| GET | `/api/logs/stats` | JWT+Admin | Estadísticas |

### 5.4 Usuarios

| Método | Endpoint | Auth | Descripción |
|--------|----------|------|-------------|
| GET | `/api/usuarios` | JWT+Admin | Listar usuarios |
| PUT | `/api/usuarios/:id` | JWT+Admin | Actualizar usuario |
| PUT | `/api/usuarios/:id/rol` | JWT+Admin | Cambiar rol |
| DELETE | `/api/usuarios/:id` | JWT+Admin | Desactivar (soft) |

---

## 6. Stack Tecnológico

| Capa | Tecnología | Versión |
|------|------------|---------|
| Frontend | React + Vite | React 18+ |
| Backend | Node.js + Express | Node 18+ |
| Base de Datos | MySQL | 8.0+ |
| Firmware | Arduino (C++) | ESP32 Core 2.x |
| Autenticación | JWT (jsonwebtoken) | 9.x |
| Hash | bcryptjs | 2.x |
| HTTP Client | ArduinoJson + HTTPClient | 7.x |

---

## 7. Estructura del Proyecto

```
Esp_32Puertas/
├── database.sql
├── backend/
│   ├── package.json
│   ├── server.js
│   ├── .env
│   ├── .env.example
│   ├── config/
│   │   └── db.js
│   ├── middleware/
│   │   └── auth.js
│   └── routes/
│       ├── auth.routes.js
│       ├── device.routes.js
│       ├── log.routes.js
│       └── user.routes.js
├── firmware/
│   └── esp32_control.ino
└── docs/
    ├── plan_de_desarrollo.md
    ├── estado_del_proyecto.md
    ├── documentacion_tecnica.md
    └── casos_de_uso_uml.md
```

---

## 8. Seguridad

| Mecanismo | Implementación |
|-----------|---------------|
| Autenticación | JWT con expiración 24h |
| Autorización | Middleware de roles (admin/user) |
| Passwords | bcrypt con salt factor 10 |
| ESP32 Auth | API Key en header `x-api-key` |
| CORS | Restringido a frontend URL |
| SQL Injection | Consultas parametrizadas (mysql2) |
| Soft Delete | Usuarios se desactivan, no se eliminan |
