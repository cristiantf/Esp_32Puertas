# 📋 Casos de Uso y Diagramas UML
## Sistema de Control de Acceso IoT - ESP32

---

## 1. Diagrama de Casos de Uso General

```mermaid
graph LR
    subgraph "Sistema de Control de Acceso IoT"
        UC1((Iniciar Sesión))
        UC2((Registrarse))
        UC3((Controlar Dispositivo))
        UC4((Ver Estado Dispositivos))
        UC5((Ver Logs Propios))
        UC6((Gestionar Usuarios))
        UC7((Ver Todos los Logs))
        UC8((Ver Estadísticas))
        UC9((Cambiar Roles))
        UC10((Enviar Telemetría))
        UC11((Recibir Órdenes))
        UC12((Detectar Presencia))
    end

    User["👤 Usuario"]
    Admin["👑 Administrador"]
    ESP["🔌 ESP32"]

    User --> UC1
    User --> UC2
    User --> UC3
    User --> UC4
    User --> UC5

    Admin --> UC1
    Admin --> UC3
    Admin --> UC4
    Admin --> UC6
    Admin --> UC7
    Admin --> UC8
    Admin --> UC9

    ESP --> UC10
    ESP --> UC11
    ESP --> UC12
```

---

## 2. Casos de Uso Detallados

### CU-01: Iniciar Sesión

| Campo | Descripción |
|-------|-------------|
| **ID** | CU-01 |
| **Nombre** | Iniciar Sesión |
| **Actor Principal** | Usuario / Administrador |
| **Precondiciones** | Usuario registrado y activo |
| **Postcondiciones** | Usuario autenticado con JWT |
| **Flujo Principal** | 1. El actor ingresa email y contraseña<br>2. El sistema valida las credenciales<br>3. El sistema genera un JWT<br>4. El sistema actualiza `ultimo_acceso`<br>5. El sistema devuelve token + datos del usuario |
| **Flujo Alternativo** | 2a. Credenciales inválidas → Error 401<br>2b. Usuario desactivado → Error 401 |

---

### CU-02: Registrarse

| Campo | Descripción |
|-------|-------------|
| **ID** | CU-02 |
| **Nombre** | Registrar Nuevo Usuario |
| **Actor Principal** | Visitante |
| **Precondiciones** | Email no registrado previamente |
| **Postcondiciones** | Nuevo usuario creado con rol 'user' |
| **Flujo Principal** | 1. El actor ingresa nombre, email, contraseña<br>2. El sistema valida los datos<br>3. El sistema hashea la contraseña (bcrypt)<br>4. El sistema inserta el usuario en BD<br>5. El sistema confirma el registro |
| **Flujo Alternativo** | 2a. Email ya registrado → Error 409<br>2b. Contraseña < 6 chars → Error 400 |

---

### CU-03: Controlar Dispositivo (Encender/Apagar)

| Campo | Descripción |
|-------|-------------|
| **ID** | CU-03 |
| **Nombre** | Controlar Dispositivo |
| **Actor Principal** | Usuario autenticado |
| **Precondiciones** | JWT válido, dispositivo habilitado |
| **Postcondiciones** | Estado del dispositivo actualizado + log registrado |
| **Flujo Principal** | 1. El actor selecciona un dispositivo<br>2. El actor elige acción (encender/apagar)<br>3. El sistema valida permisos y dispositivo<br>4. El sistema actualiza estado en BD<br>5. El sistema registra log de auditoría<br>6. El ESP32 recibe la orden en el siguiente polling |
| **Flujo Alternativo** | 3a. Dispositivo deshabilitado → Error 404<br>3b. **Puerta sin presencia → Error 403** (log de intento fallido) |

> [!IMPORTANT]
> La puerta (CH1) tiene validación especial: solo se puede encender si el sensor HC-SR04 detecta presencia (`distancia < 50cm`). Si no hay presencia, se registra un log con resultado "fallido".

---

### CU-04: Ver Estado de Dispositivos

| Campo | Descripción |
|-------|-------------|
| **ID** | CU-04 |
| **Nombre** | Consultar Estado de Dispositivos |
| **Actor Principal** | Usuario autenticado |
| **Precondiciones** | JWT válido |
| **Postcondiciones** | Lista de dispositivos con estados actuales |
| **Flujo Principal** | 1. El actor accede al dashboard<br>2. El sistema consulta todos los dispositivos<br>3. El sistema muestra nombre, tipo, estado, última telemetría |

---

### CU-05: Ver Logs (Usuario)

| Campo | Descripción |
|-------|-------------|
| **ID** | CU-05 |
| **Nombre** | Ver Mis Logs de Acciones |
| **Actor Principal** | Usuario autenticado |
| **Precondiciones** | JWT válido |
| **Postcondiciones** | Lista de logs propios del usuario |
| **Flujo Principal** | 1. El actor accede a la sección de logs<br>2. El sistema filtra logs por `usuario_id` del JWT<br>3. El sistema muestra logs paginados con filtros |

---

### CU-06: Gestionar Usuarios (Admin)

| Campo | Descripción |
|-------|-------------|
| **ID** | CU-06 |
| **Nombre** | Gestionar Usuarios |
| **Actor Principal** | Administrador |
| **Precondiciones** | JWT válido + rol admin |
| **Postcondiciones** | Usuario creado/modificado/desactivado |
| **Flujo Principal** | 1. El admin accede al panel de usuarios<br>2. El admin puede: listar, editar, cambiar rol, desactivar<br>3. El sistema ejecuta la operación |
| **Flujo Alternativo** | Admin no puede desactivarse a sí mismo<br>Admin no puede quitarse su propio rol |

---

### CU-07: Enviar Telemetría (ESP32)

| Campo | Descripción |
|-------|-------------|
| **ID** | CU-07 |
| **Nombre** | Enviar Telemetría del Sensor |
| **Actor Principal** | ESP32 |
| **Precondiciones** | WiFi conectado, API Key válida |
| **Postcondiciones** | Telemetría almacenada + estados sincronizados |
| **Flujo Principal** | 1. ESP32 lee sensor HC-SR04<br>2. ESP32 envía POST con distancia + presencia + estados de relés<br>3. Backend almacena en tabla `telemetria`<br>4. Backend actualiza `ultima_telemetria` del dispositivo puerta<br>5. Backend responde con órdenes actualizadas |

---

## 3. Diagrama de Clases

```mermaid
classDiagram
    class Usuario {
        +int id
        +String nombre
        +String email
        +String password_hash
        +Enum rol [admin, user]
        +Boolean activo
        +DateTime ultimo_acceso
        +login(email, password) JWT
        +registrar(datos) Usuario
        +actualizarPerfil(datos) void
    }

    class Dispositivo {
        +int id
        +String nombre
        +Enum tipo [puerta, bomba, motor, luces]
        +int canal_rele
        +Boolean estado
        +int gpio_pin
        +JSON ultima_telemetria
        +Boolean habilitado
        +encender() void
        +apagar() void
        +recibirTelemetria(datos) void
    }

    class LogAccion {
        +int id
        +int usuario_id
        +int dispositivo_id
        +Enum accion
        +String detalle
        +Decimal valor_sensor
        +String ip_origen
        +Enum resultado
        +DateTime created_at
        +registrar(datos) void
        +consultar(filtros) List
    }

    class Telemetria {
        +int id
        +int dispositivo_id
        +Decimal distancia_cm
        +Boolean presencia
        +DateTime created_at
    }

    class ESP32Controller {
        +String wifi_ssid
        +String server_url
        +String api_key
        +Boolean[] estadoReles
        +float distanciaCm
        +Boolean presenciaDetectada
        +conectarWiFi() void
        +leerSensor() float
        +consultarOrdenes() void
        +enviarTelemetria() void
        +actualizarRele(canal, estado) void
    }

    Usuario "1" --> "*" LogAccion : realiza
    Dispositivo "1" --> "*" LogAccion : recibe
    Dispositivo "1" --> "*" Telemetria : genera
    ESP32Controller --> Dispositivo : controla
```

---

## 4. Diagrama de Estados — Dispositivo

```mermaid
stateDiagram-v2
    [*] --> Apagado : Inicialización
    
    Apagado --> Encendido : Orden "encender" (validada)
    Encendido --> Apagado : Orden "apagar"
    
    Apagado --> Bloqueado : Puerta sin presencia
    Bloqueado --> Apagado : Timeout / Reset
    Bloqueado --> Encendido : Presencia detectada + nueva orden
    
    Encendido --> Error : Fallo de comunicación
    Error --> Apagado : Recuperación automática

    state Encendido {
        [*] --> Activo
        Activo --> Activo : Polling confirmado
    }
```

---

## 5. Diagrama de Actividades — Control de Puerta

```mermaid
flowchart TD
    A([Inicio]) --> B[Usuario presiona Abrir Puerta]
    B --> C{Token JWT válido?}
    C -- No --> D[Rechazar: 401]
    C -- Sí --> E{Dispositivo habilitado?}
    E -- No --> F[Rechazar: 404]
    E -- Sí --> G{Tipo = puerta?}
    G -- No --> H[Actualizar estado directamente]
    G -- Sí --> I{Presencia detectada por HC-SR04?}
    I -- No --> J[Registrar log FALLIDO]
    J --> K[Responder: 403 Sin presencia]
    I -- Sí --> H
    H --> L[UPDATE estado en BD]
    L --> M[INSERT log EXITOSO]
    M --> N[Responder: 200 OK]
    N --> O([Fin])
    K --> O
    D --> O
    F --> O
```

---

## 6. Diagrama de Despliegue

```mermaid
graph TB
    subgraph "Servidor Web (Hosting/VPS)"
        BE[Node.js Backend :3000]
        DB[(MySQL :3306)]
        FE[React Build :80/443]
    end

    subgraph "Red Local (WiFi)"
        ESP[ESP32 DevKit V1]
        REL[Módulo Relés SSR 4CH]
        SENSOR[HC-SR04]
        PUERTA[Puerta Física]
        BOMBA[Bomba de Agua]
        MOTOR[Motor]
        LUCES[Luces]
    end

    subgraph "Clientes"
        PC[PC/Laptop]
        PHONE[Smartphone]
    end

    PC -->|HTTPS| FE
    PHONE -->|HTTPS| FE
    FE -->|API REST| BE
    BE --> DB
    ESP -->|HTTP Polling| BE
    ESP --> REL
    ESP --> SENSOR
    REL --> PUERTA
    REL --> BOMBA
    REL --> MOTOR
    REL --> LUCES
```

---

## 7. Matriz de Trazabilidad

| Requisito | Caso de Uso | Componente | Archivo |
|-----------|-------------|------------|---------|
| RF-01: Login | CU-01 | Backend | auth.routes.js |
| RF-02: Registro | CU-02 | Backend | auth.routes.js |
| RF-03: Control dispositivos | CU-03 | Backend + ESP32 | device.routes.js, esp32_control.ino |
| RF-04: Validar presencia puerta | CU-03 | Backend + ESP32 | device.routes.js, esp32_control.ino |
| RF-05: Ver estado | CU-04 | Backend + Frontend | device.routes.js |
| RF-06: Logs auditoría | CU-05, CU-07 | Backend | log.routes.js |
| RF-07: Gestionar usuarios | CU-06 | Backend | user.routes.js |
| RF-08: Telemetría sensor | CU-07 | ESP32 + Backend | esp32_control.ino, device.routes.js |
| RF-09: Roles admin/user | CU-01, CU-06 | Backend | middleware/auth.js |
