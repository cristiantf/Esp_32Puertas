/*
 * =====================================================
 * FIRMWARE ESP32 - SISTEMA DE CONTROL DE ACCESO IoT
 * =====================================================
 * 
 * Hardware:
 *   - ESP32 DevKit V1 (30 pines)
 *   - Módulo de Relés de Estado Sólido 4 Canales
 *   - Sensor Ultrasónico HC-SR04
 * 
 * Canales:
 *   CH1 (GPIO 26) → Puerta (condicionada por HC-SR04)
 *   CH2 (GPIO 27) → Bomba de agua
 *   CH3 (GPIO 14) → Motor
 *   CH4 (GPIO 12) → Luces
 * 
 * HC-SR04:
 *   TRIG → GPIO 5
 *   ECHO → GPIO 18
 * 
 * Comunicación: HTTP REST con polling al backend
 * =====================================================
 */

#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

// =====================================================
// CONFIGURACIÓN WiFi
// =====================================================
const char* WIFI_SSID     = "TU_RED_WIFI";
const char* WIFI_PASSWORD  = "TU_PASSWORD_WIFI";

// =====================================================
// CONFIGURACIÓN DEL SERVIDOR BACKEND
// =====================================================
const char* SERVER_URL     = "http://TU_DOMINIO.com";  // Cambiar al dominio real
const char* API_KEY        = "clave_api_esp32_cambiar"; // Debe coincidir con .env del backend
const int   POLLING_INTERVAL_MS = 3000;  // Intervalo de polling (3 segundos)
const int   TELEMETRY_INTERVAL_MS = 5000; // Intervalo de telemetría (5 segundos)

// =====================================================
// PINES GPIO - RELÉS (ACTIVE LOW para SSR típicos)
// =====================================================
#define RELAY_CH1_PIN   26    // Puerta
#define RELAY_CH2_PIN   27    // Bomba de agua
#define RELAY_CH3_PIN   14    // Motor
#define RELAY_CH4_PIN   12    // Luces

// =====================================================
// PINES GPIO - SENSOR ULTRASÓNICO HC-SR04
// =====================================================
#define TRIG_PIN        5
#define ECHO_PIN        18

// =====================================================
// CONFIGURACIÓN DEL SENSOR
// =====================================================
#define UMBRAL_PRESENCIA_CM   50.0   // Distancia menor = presencia detectada
#define TIMEOUT_US            30000  // Timeout para la lectura del sensor (30ms)

// =====================================================
// VARIABLES GLOBALES
// =====================================================
// Estados actuales de los relés
bool estadoReles[4] = {false, false, false, false};
int relesPines[4] = {RELAY_CH1_PIN, RELAY_CH2_PIN, RELAY_CH3_PIN, RELAY_CH4_PIN};

// Sensor ultrasónico
float distanciaCm = 0.0;
bool  presenciaDetectada = false;

// Control de tiempo
unsigned long ultimoPolling = 0;
unsigned long ultimaTelemetria = 0;
unsigned long ultimaLecturaSensor = 0;

// WiFi
bool wifiConectado = false;
int intentosReconexion = 0;

// =====================================================
// SETUP
// =====================================================
void setup() {
    Serial.begin(115200);
    Serial.println("\n========================================");
    Serial.println("  SISTEMA DE CONTROL DE ACCESO IoT");
    Serial.println("  ESP32 - v1.0.0");
    Serial.println("========================================\n");

    // Configurar pines de relés como salida
    for (int i = 0; i < 4; i++) {
        pinMode(relesPines[i], OUTPUT);
        digitalWrite(relesPines[i], HIGH);  // HIGH = Apagado (Active LOW)
    }
    Serial.println("✅ Relés inicializados (todos apagados)");

    // Configurar pines del sensor HC-SR04
    pinMode(TRIG_PIN, OUTPUT);
    pinMode(ECHO_PIN, INPUT);
    digitalWrite(TRIG_PIN, LOW);
    Serial.println("✅ Sensor HC-SR04 inicializado");

    // Conectar WiFi
    conectarWiFi();
}

// =====================================================
// LOOP PRINCIPAL
// =====================================================
void loop() {
    unsigned long ahora = millis();

    // Verificar conexión WiFi
    if (WiFi.status() != WL_CONNECTED) {
        wifiConectado = false;
        conectarWiFi();
        return;
    }

    // Leer sensor ultrasónico cada 500ms
    if (ahora - ultimaLecturaSensor >= 500) {
        leerSensorUltrasonico();
        ultimaLecturaSensor = ahora;
    }

    // Polling de órdenes del servidor
    if (ahora - ultimoPolling >= POLLING_INTERVAL_MS) {
        consultarOrdenes();
        ultimoPolling = ahora;
    }

    // Enviar telemetría al servidor
    if (ahora - ultimaTelemetria >= TELEMETRY_INTERVAL_MS) {
        enviarTelemetria();
        ultimaTelemetria = ahora;
    }
}

// =====================================================
// FUNCIONES DE CONEXIÓN WiFi
// =====================================================
void conectarWiFi() {
    Serial.print("📡 Conectando a WiFi: ");
    Serial.println(WIFI_SSID);

    WiFi.mode(WIFI_STA);
    WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

    int intentos = 0;
    while (WiFi.status() != WL_CONNECTED && intentos < 30) {
        delay(500);
        Serial.print(".");
        intentos++;
    }

    if (WiFi.status() == WL_CONNECTED) {
        wifiConectado = true;
        intentosReconexion = 0;
        Serial.println("\n✅ WiFi conectado!");
        Serial.print("   IP: ");
        Serial.println(WiFi.localIP());
        Serial.print("   RSSI: ");
        Serial.print(WiFi.RSSI());
        Serial.println(" dBm");
    } else {
        Serial.println("\n❌ Error al conectar WiFi. Reintentando en 5s...");
        intentosReconexion++;
        delay(5000);
    }
}

// =====================================================
// SENSOR ULTRASÓNICO HC-SR04
// =====================================================
void leerSensorUltrasonico() {
    // Enviar pulso de trigger
    digitalWrite(TRIG_PIN, LOW);
    delayMicroseconds(2);
    digitalWrite(TRIG_PIN, HIGH);
    delayMicroseconds(10);
    digitalWrite(TRIG_PIN, LOW);

    // Leer la duración del echo
    long duracion = pulseIn(ECHO_PIN, HIGH, TIMEOUT_US);

    if (duracion == 0) {
        // Timeout - sin lectura válida
        Serial.println("⚠️  Sensor HC-SR04: timeout en lectura");
        return;
    }

    // Calcular distancia en cm
    // Velocidad del sonido = 343 m/s = 0.0343 cm/µs
    // Distancia = (tiempo * velocidad) / 2
    distanciaCm = (duracion * 0.0343) / 2.0;

    // Determinar presencia
    bool presenciaAnterior = presenciaDetectada;
    presenciaDetectada = (distanciaCm > 0 && distanciaCm < UMBRAL_PRESENCIA_CM);

    // Log solo cuando cambia el estado de presencia
    if (presenciaDetectada != presenciaAnterior) {
        Serial.print("👤 Presencia ");
        Serial.print(presenciaDetectada ? "DETECTADA" : "NO detectada");
        Serial.print(" - Distancia: ");
        Serial.print(distanciaCm, 1);
        Serial.println(" cm");
    }
}

// =====================================================
// CONTROL DE RELÉS
// =====================================================
void actualizarRele(int canal, bool encender) {
    if (canal < 0 || canal > 3) return;

    // Validación especial para la puerta (canal 0 = CH1)
    if (canal == 0 && encender && !presenciaDetectada) {
        Serial.println("🚫 Puerta bloqueada: no se detecta presencia");
        return;  // No abrir la puerta sin presencia
    }

    estadoReles[canal] = encender;
    // Active LOW: LOW = Encendido, HIGH = Apagado
    digitalWrite(relesPines[canal], encender ? LOW : HIGH);

    Serial.print("🔌 Relé CH");
    Serial.print(canal + 1);
    Serial.print(": ");
    Serial.println(encender ? "ENCENDIDO" : "APAGADO");
}

// =====================================================
// COMUNICACIÓN HTTP - POLLING DE ÓRDENES
// =====================================================
void consultarOrdenes() {
    HTTPClient http;
    String url = String(SERVER_URL) + "/api/dispositivos/estado/polling";

    http.begin(url);
    http.addHeader("x-api-key", API_KEY);
    http.addHeader("Content-Type", "application/json");

    int httpCode = http.GET();

    if (httpCode == 200) {
        String payload = http.getString();

        // Parsear JSON con ArduinoJson
        JsonDocument doc;
        DeserializationError error = deserializeJson(doc, payload);

        if (error) {
            Serial.print("❌ Error parseando JSON: ");
            Serial.println(error.c_str());
            http.end();
            return;
        }

        if (doc["success"].as<bool>()) {
            JsonObject ordenes = doc["ordenes"].as<JsonObject>();

            // Procesar cada canal
            for (int i = 0; i < 4; i++) {
                String clave = "ch" + String(i + 1);
                if (ordenes.containsKey(clave)) {
                    bool nuevoEstado = ordenes[clave].as<int>() == 1;
                    if (nuevoEstado != estadoReles[i]) {
                        actualizarRele(i, nuevoEstado);
                    }
                }
            }
        }
    } else if (httpCode > 0) {
        Serial.print("⚠️  Polling HTTP código: ");
        Serial.println(httpCode);
    } else {
        Serial.print("❌ Error de conexión polling: ");
        Serial.println(http.errorToString(httpCode));
    }

    http.end();
}

// =====================================================
// COMUNICACIÓN HTTP - ENVÍO DE TELEMETRÍA
// =====================================================
void enviarTelemetria() {
    HTTPClient http;
    String url = String(SERVER_URL) + "/api/dispositivos/telemetria";

    // Construir JSON de telemetría
    JsonDocument doc;
    doc["distancia_cm"] = distanciaCm;
    doc["presencia"] = presenciaDetectada;

    JsonObject estados = doc["estados"].to<JsonObject>();
    estados["ch1"] = estadoReles[0] ? 1 : 0;
    estados["ch2"] = estadoReles[1] ? 1 : 0;
    estados["ch3"] = estadoReles[2] ? 1 : 0;
    estados["ch4"] = estadoReles[3] ? 1 : 0;

    String jsonStr;
    serializeJson(doc, jsonStr);

    http.begin(url);
    http.addHeader("x-api-key", API_KEY);
    http.addHeader("Content-Type", "application/json");

    int httpCode = http.POST(jsonStr);

    if (httpCode == 200) {
        String payload = http.getString();

        // Procesar órdenes de respuesta
        JsonDocument respDoc;
        DeserializationError error = deserializeJson(respDoc, payload);

        if (!error && respDoc["success"].as<bool>()) {
            JsonObject ordenes = respDoc["ordenes"].as<JsonObject>();
            for (int i = 0; i < 4; i++) {
                String clave = "ch" + String(i + 1);
                if (ordenes.containsKey(clave)) {
                    bool nuevoEstado = ordenes[clave].as<int>() == 1;
                    if (nuevoEstado != estadoReles[i]) {
                        actualizarRele(i, nuevoEstado);
                    }
                }
            }
        }

        Serial.print("📊 Telemetría enviada | Dist: ");
        Serial.print(distanciaCm, 1);
        Serial.print("cm | Presencia: ");
        Serial.println(presenciaDetectada ? "SÍ" : "NO");
    } else {
        Serial.print("❌ Error enviando telemetría: ");
        Serial.println(httpCode);
    }

    http.end();
}
