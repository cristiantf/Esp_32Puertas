-- =====================================================
-- SISTEMA DE CONTROL DE ACCESO IoT - ESP32
-- Base de Datos: control_acceso_iot
-- Autor: Sistema IoT
-- Fecha: 2026-08-11
-- =====================================================

-- Crear la base de datos
CREATE DATABASE IF NOT EXISTS control_acceso_iot
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE control_acceso_iot;

-- =====================================================
-- TABLA: usuarios
-- Almacena la información de los usuarios del sistema
-- Roles: 'admin' | 'user'
-- =====================================================
CREATE TABLE IF NOT EXISTS usuarios (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    nombre          VARCHAR(100)    NOT NULL,
    email           VARCHAR(150)    NOT NULL UNIQUE,
    password_hash   VARCHAR(255)    NOT NULL,
    rol             ENUM('admin', 'user') NOT NULL DEFAULT 'user',
    activo          BOOLEAN         NOT NULL DEFAULT TRUE,
    ultimo_acceso   DATETIME        DEFAULT NULL,
    created_at      TIMESTAMP       DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP       DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    INDEX idx_email (email),
    INDEX idx_rol (rol),
    INDEX idx_activo (activo)
) ENGINE=InnoDB;

-- =====================================================
-- TABLA: dispositivos
-- Representa cada canal del módulo de relés
-- tipo: 'puerta' | 'bomba' | 'motor' | 'luces'
-- =====================================================
CREATE TABLE IF NOT EXISTS dispositivos (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    nombre          VARCHAR(100)    NOT NULL,
    tipo            ENUM('puerta', 'bomba', 'motor', 'luces') NOT NULL,
    canal_rele      TINYINT         NOT NULL COMMENT 'Canal del módulo de relés (1-4)',
    estado          BOOLEAN         NOT NULL DEFAULT FALSE COMMENT 'TRUE=encendido, FALSE=apagado',
    gpio_pin        TINYINT         NOT NULL COMMENT 'Pin GPIO del ESP32 asignado',
    descripcion     VARCHAR(255)    DEFAULT NULL,
    habilitado      BOOLEAN         NOT NULL DEFAULT TRUE COMMENT 'Si el dispositivo está habilitado para control',
    ultima_telemetria JSON          DEFAULT NULL COMMENT 'Última lectura de telemetría del sensor',
    created_at      TIMESTAMP       DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP       DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    UNIQUE INDEX idx_canal (canal_rele),
    INDEX idx_tipo (tipo),
    INDEX idx_estado (estado)
) ENGINE=InnoDB;

-- =====================================================
-- TABLA: logs_acciones
-- Auditoría completa: quién activó qué y cuándo
-- =====================================================
CREATE TABLE IF NOT EXISTS logs_acciones (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id      INT             NOT NULL,
    dispositivo_id  INT             NOT NULL,
    accion          ENUM('encender', 'apagar', 'error', 'automatico') NOT NULL,
    detalle         VARCHAR(500)    DEFAULT NULL COMMENT 'Detalle adicional de la acción',
    valor_sensor    DECIMAL(10,2)   DEFAULT NULL COMMENT 'Valor del sensor al momento de la acción (cm)',
    ip_origen       VARCHAR(45)     DEFAULT NULL COMMENT 'IP desde donde se ejecutó la acción',
    resultado       ENUM('exitoso', 'fallido', 'pendiente') NOT NULL DEFAULT 'exitoso',
    created_at      TIMESTAMP       DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE RESTRICT ON UPDATE CASCADE,
    FOREIGN KEY (dispositivo_id) REFERENCES dispositivos(id) ON DELETE RESTRICT ON UPDATE CASCADE,

    INDEX idx_usuario (usuario_id),
    INDEX idx_dispositivo (dispositivo_id),
    INDEX idx_accion (accion),
    INDEX idx_fecha (created_at),
    INDEX idx_resultado (resultado)
) ENGINE=InnoDB;

-- =====================================================
-- TABLA: telemetria
-- Registro histórico de lecturas del sensor ultrasónico
-- =====================================================
CREATE TABLE IF NOT EXISTS telemetria (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    dispositivo_id  INT             NOT NULL,
    distancia_cm    DECIMAL(10,2)   NOT NULL COMMENT 'Distancia medida por HC-SR04 en cm',
    presencia       BOOLEAN         NOT NULL DEFAULT FALSE COMMENT 'TRUE si distancia < umbral',
    created_at      TIMESTAMP       DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (dispositivo_id) REFERENCES dispositivos(id) ON DELETE CASCADE ON UPDATE CASCADE,

    INDEX idx_dispositivo_fecha (dispositivo_id, created_at),
    INDEX idx_presencia (presencia)
) ENGINE=InnoDB;

-- =====================================================
-- DATOS INICIALES: Dispositivos (4 canales del relé)
-- Pines GPIO asignados para ESP32 de 30 pines
-- =====================================================
INSERT INTO dispositivos (nombre, tipo, canal_rele, estado, gpio_pin, descripcion) VALUES
('Puerta Principal',   'puerta',   1, FALSE, 26, 'Puerta controlada por relé CH1 - Condicionada por sensor HC-SR04'),
('Bomba de Agua',      'bomba',    2, FALSE, 27, 'Bomba de agua controlada por relé CH2'),
('Motor',              'motor',    3, FALSE, 14, 'Motor controlado por relé CH3'),
('Luces',              'luces',    4, FALSE, 12, 'Sistema de iluminación controlado por relé CH4');

-- =====================================================
-- DATOS INICIALES: Usuario administrador por defecto
-- Password: Admin123! (hash bcrypt)
-- =====================================================
INSERT INTO usuarios (nombre, email, password_hash, rol) VALUES
('Administrador', 'admin@sistema.com', '$2a$10$placeholder_hash_change_on_first_login', 'admin');

-- =====================================================
-- VISTAS ÚTILES
-- =====================================================

-- Vista: Últimas acciones con nombres de usuario y dispositivo
CREATE OR REPLACE VIEW v_logs_completos AS
SELECT 
    la.id,
    u.nombre AS usuario,
    u.email,
    d.nombre AS dispositivo,
    d.tipo AS tipo_dispositivo,
    la.accion,
    la.detalle,
    la.valor_sensor,
    la.ip_origen,
    la.resultado,
    la.created_at AS fecha
FROM logs_acciones la
INNER JOIN usuarios u ON la.usuario_id = u.id
INNER JOIN dispositivos d ON la.dispositivo_id = d.id
ORDER BY la.created_at DESC;

-- Vista: Estado actual de todos los dispositivos
CREATE OR REPLACE VIEW v_estado_dispositivos AS
SELECT 
    d.id,
    d.nombre,
    d.tipo,
    d.canal_rele,
    d.estado,
    d.gpio_pin,
    d.habilitado,
    d.ultima_telemetria,
    d.updated_at AS ultima_actualizacion
FROM dispositivos d
ORDER BY d.canal_rele;
