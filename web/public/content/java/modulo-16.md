# Módulo 16: Cliente HTTP moderno (HttpClient) y criptografía con JCA

> **De dónde venimos:** En el [Módulo 15: Patrones de diseño](/curso/java/15) dejaste listo en `~/labs/java/tienda-aurora`: *Constructor fluido de cotizaciones (Builder), estrategias funcionales (Strategy) y decoradores de auditoría (Decorator)*. Seguimos trabajando dentro de **la misma carpeta `~/labs/java/tienda-aurora`** de **Tienda Aurora Java (tienda-aurora)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Cliente HTTP moderno (HttpClient) y criptografía con JCA**.

## Aprende construyendo

### Tema 1: Consumir APIs con java.net.http.HttpClient y timeouts obligatorios · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- construir un `HttpClient` reutilizable con `connectTimeout` explícito
- configurar `timeout` por petición en `HttpRequest` y comprobar el código HTTP antes de parsear
- evitar crear un `HttpClient` nuevo por cada llamada (desperdicio de conexiones y sockets)

> **Antes de empezar:** Desde Java 11, el JDK trae `java.net.http.HttpClient` con soporte nativo para HTTP/2, TLS moderno y llamadas síncronas o asíncronas (`sendAsync`).

> **Problema real:** Un cliente HTTP sin `connectTimeout` ni `timeout` de lectura llama a un proveedor caído y bloquea todos los hilos del servidor durante minutos.

> **Modelo mental:** `HttpClient` es tu central telefónica reutilizable (se crea una sola vez); cada `HttpRequest` es una llamada con un reloj despertador (`timeout(Duration.ofSeconds(3))`) que cuelga si nadie responde.

#### Cómo funciona

```mermaid
flowchart LR
  Cli["HttpClient (connectTimeout 3s)"] --> Req["HttpRequest (timeout 5s + headers)"]
  Req -->|"200..299"| Ok["Procesar body"]
  Req -->|"4xx / 5xx / Timeout"| Err["Manejar error controlado"]
```

1. **Fijar dos timeouts distintos:** `connectTimeout` limita abrir TCP/TLS; `request.timeout(...)` limita esperar la respuesta completa.
2. **Validar el status code:** Un `404` o `500` NO lanza excepción en `HttpClient`; debes inspeccionar `response.statusCode()`.
3. **Reutilizar la instancia `HttpClient`:** Es thread-safe y mantiene el pool de conexiones HTTP/2 vivo.

#### Glosario del tema
- **`connectTimeout`:** Tiempo máximo permitido para establecer la conexión TCP/TLS con el servidor remoto.
- **`HttpResponse<String>`:** Objeto inmutable devuelto por `HttpClient.send` que contiene `statusCode()`, `headers()` y `body()`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `ClienteHttpSeguro.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/java/tienda-aurora`: `build.gradle.kts` · Comando para probarlo: `javac ClienteHttpSeguro.java && java ClienteHttpSeguro`.

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `ClienteHttpSeguro.java` en `~/labs/java/tienda-aurora` levantando un micro-servidor local `HttpServer` del propio JDK para probar `HttpClient` sin depender de internet:

```java
import com.sun.net.httpserver.HttpServer;
import java.net.*;
import java.net.http.*;
import java.nio.charset.StandardCharsets;
import java.time.Duration;

public class ClienteHttpSeguro {
    public static void main(String[] args) throws Exception {
        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/api/estado", ex -> {
            byte[] body = "{\"servicio\":\"aurora\",\"ok\":true}".getBytes(StandardCharsets.UTF_8);
            ex.getResponseHeaders().add("Content-Type", "application/json");
            ex.sendResponseHeaders(200, body.length);
            ex.getResponseBody().write(body);
            ex.close();
        });
        server.start();
        try (HttpClient client = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(2)).build()) {
            URI uri = URI.create("http://127.0.0.1:" + server.getAddress().getPort() + "/api/estado");
            HttpRequest req = HttpRequest.newBuilder(uri).timeout(Duration.ofSeconds(3)).GET().build();
            HttpResponse<String> resp = client.send(req, HttpResponse.BodyHandlers.ofString());
            System.out.println("HTTP " + resp.statusCode() + " -> " + resp.body());
        } finally {
            server.stop(0);
        }
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac ClienteHttpSeguro.java && java ClienteHttpSeguro
```

Usar puerto `0` hace que el SO elija un puerto libre en `127.0.0.1`, así el ejemplo corre 100 % offline y determinista probando `HttpClient` real con timeouts.

> **Salida esperada:**
> ```text
> HTTP 200 -> {"servicio":"aurora","ok":true}
> ```

> **Trampa común:** Asumir que `client.send(...)` lanza excepción ante un `500 Internal Server Error`: siempre devuelve un `HttpResponse` válido cuyo `statusCode()` debes verificar.

> **Si algo falla:**
> - **`HttpTimeoutException`:** El servidor tardó más que `Duration` configurado; decide si reintentar (solo en operaciones idempotentes) o devolver fallback.

> **Dudas frecuentes:**
> - *¿`HttpClient` implementa `AutoCloseable`?* Sí, desde Java 21 `HttpClient` implementa `AutoCloseable` y puede usarse en `try-with-resources`.

#### Ejercicio verificable 1
¿Lanza excepción `HttpClient.send(...)` cuando el servidor responde con código HTTP 500?

**Respuesta esperada:** No, devuelve un HttpResponse normal y tu código debe comprobar response.statusCode()

</details>

### Tema 2: Integridad y autenticación de mensajes con SHA-256 y HMAC · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- diferenciar un hash (`SHA-256`) de un código autenticado con clave (`HmacSHA256`)
- firmar y verificar payloads de webhooks con `javax.crypto.Mac`
- comparar firmas siempre en tiempo constante con `MessageDigest.isEqual` para evitar ataques de temporización

> **Antes de empezar:** Un hash `SHA-256` detecta corrupción accidental, pero cualquiera puede recalcularlo si modifica el mensaje. Un **HMAC** mezcla el mensaje con una clave secreta compartida.

> **Problema real:** Un webhook de pagos valida la firma usando `firmaRecibida.equals(firmaEsperada)`: un atacante puede medir microsegundos de diferencia para inferir bytes válidos (*timing attack*).

> **Modelo mental:** SHA-256 es un sello de cera que cualquiera puede volver a fundir; **HMAC-SHA256** es un sello de cera estampado con un anillo único que solo tienen el emisor y tu servidor.

#### Cómo funciona

```mermaid
flowchart LR
  Pay["Payload JSON + Clave secreta"] --> Hmac["Mac.getInstance('HmacSHA256')"]
  Hmac --> Tag["Firma hexadecimal"]
  Tag -->|"MessageDigest.isEqual()"| Ver["Verificación en tiempo constante"]
```

1. **Calcular HMAC con `javax.crypto.Mac`:** Inicializas con `new SecretKeySpec(claveBytes, "HmacSHA256")`.
2. **Comparar bytes en tiempo constante:** `MessageDigest.isEqual(a, b)` tarda lo mismo sin importar en qué byte difieran.
3. **Nunca usar MD5 ni SHA-1 en seguridad:** Ambos presentan colisiones conocidas; usa mínimo SHA-256.

#### Glosario del tema
- **HMAC-SHA256:** Código de autenticación de mensajes que garantiza integridad y origen usando una clave secreta compartida.
- **Comparación en tiempo constante:** Algoritmo que examina todos los bytes sin cortocircuitar al primer fallo para neutralizar ataques de tiempo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `FirmaHmac.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/java/tienda-aurora`: `build.gradle.kts` · Comando para probarlo: `javac FirmaHmac.java && java FirmaHmac`.

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `FirmaHmac.java` para firmar un webhook de pago y verificarlo en tiempo constante:

```java
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.HexFormat;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

public class FirmaHmac {
    static byte[] firmar(String payload, String secreto) throws Exception {
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(secreto.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
        return mac.doFinal(payload.getBytes(StandardCharsets.UTF_8));
    }

    public static void main(String[] args) throws Exception {
        String secreto = "clave-webhook-rotada-2026";
        String payload = "{\"pedido\":\"PED-900\",\"estado\":\"PAGADO\"}";
        byte[] firma = firmar(payload, secreto);
        byte[] esperada = firmar(payload, secreto);

        System.out.println("HMAC-SHA256: " + HexFormat.of().formatHex(firma).substring(0, 24) + "...");
        System.out.println("¿Firma válida?: " + MessageDigest.isEqual(firma, esperada));
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac FirmaHmac.java && java FirmaHmac
```

`HexFormat.of()` (Java 17+) convierte bytes a hexadecimal sin librerías externas, y `MessageDigest.isEqual` valida la firma de forma resistente a ataques de temporización.

> **Salida esperada:**
> ```text
> HMAC-SHA256: ... (24 hex chars)...
> ¿Firma válida?: true
> ```

> **Trampa común:** Usar `SHA-256` plano para almacenar contraseñas de usuarios: es demasiado rápido para fuerza bruta; las contraseñas requieren Argon2id o BCrypt con sal única.

> **Si algo falla:**
> - **Firma distinta a la del proveedor:** Verifica que no haya espacios o saltos de línea alterados en el cuerpo crudo (*raw body*) antes de calcular el HMAC.

> **Dudas frecuentes:**
> - *¿Debo guardar `secreto` hardcodeado en el código?* Nunca en producción; léelo de variables de entorno o un gestor de secretos (Vault / KMS).

#### Ejercicio verificable 2
¿Por qué debemos usar `MessageDigest.isEqual(a, b)` en lugar de `String.equals` al verificar una firma HMAC?

**Respuesta esperada:** Porque realiza una comparación en tiempo constante que previene ataques de temporización (timing attacks)

</details>

### Tema 3: Cifrado autenticado con AES-256-GCM y SecureRandom · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- cifrar y descifrar datos sensibles con `AES/GCM/NoPadding` (confidencialidad + integridad)
- generar un IV/nonce único de 12 bytes por cada cifrado usando `SecureRandom`
- entender por qué `AES/ECB` o reutilizar el mismo IV en GCM destruye la seguridad

> **Antes de empezar:** Cifrar sin autenticación (como AES-ECB o CBC sin MAC) permite que un atacante manipule bits sin que tu app se entere. **AES-GCM** cifra y añade una etiqueta de autenticación de 128 bits al mismo tiempo.

> **Problema real:** Un equipo cifra tokens con un IV fijo `"123456789012"` compartido para todos los registros; reutilizar clave + IV en GCM permite recuperar el flujo cifrado y falsificar mensajes.

> **Modelo mental:** El IV (*nonce*) de 12 bytes es un número de serie único por sobre sellado: aunque metas el mismo texto dos veces con la misma llave maestra, cada sobre sale completamente distinto y cualquier alteración de 1 bit hace fallar el descifrado (`AEADBadTagException`).

#### Cómo funciona

```mermaid
flowchart LR
  Plain["Texto + Clave 256-bit + IV aleatorio (12B)"] --> Enc["Cipher AES/GCM/NoPadding"]
  Enc --> Out["IV || TextoCifrado || Tag 128-bit"]
  Out -->|"1 bit alterado"| Err["AEADBadTagException"]
```

1. **Generar IV nuevo cada vez:** `new SecureRandom().nextBytes(iv)` con `iv` de exactamente 12 bytes (96 bits).
2. **Configurar `GCMParameterSpec(128, iv)`:** Fija la etiqueta de autenticación estándar de 128 bits.
3. **Guardar el IV junto al texto cifrado:** El IV no es secreto (solo debe ser único); normalmente se antepone a los bytes cifrados.

#### Glosario del tema
- **AEAD (Authenticated Encryption with Associated Data):** Modo de cifrado como AES-GCM que protege confidencialidad e integridad simultáneamente.
- **Nonce / IV:** Vector de inicialización aleatorio único por operación de cifrado con una misma clave.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `CifradoAesGcm.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/java/tienda-aurora`: `build.gradle.kts` · Comando para probarlo: `javac CifradoAesGcm.java && java CifradoAesGcm`.

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `CifradoAesGcm.java` cifrando y descifrando un dato sensible con AES-256-GCM:

```java
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import javax.crypto.*;
import javax.crypto.spec.GCMParameterSpec;

public class CifradoAesGcm {
    public static void main(String[] args) throws Exception {
        KeyGenerator kg = KeyGenerator.getInstance("AES");
        kg.init(256);
        SecretKey key = kg.generateKey();

        byte[] iv = new byte[12];
        new SecureRandom().nextBytes(iv);

        Cipher enc = Cipher.getInstance("AES/GCM/NoPadding");
        enc.init(Cipher.ENCRYPT_MODE, key, new GCMParameterSpec(128, iv));
        byte[] cifrado = enc.doFinal("token-secreto-aurora".getBytes(StandardCharsets.UTF_8));

        Cipher dec = Cipher.getInstance("AES/GCM/NoPadding");
        dec.init(Cipher.DECRYPT_MODE, key, new GCMParameterSpec(128, iv));
        String plano = new String(dec.doFinal(cifrado), StandardCharsets.UTF_8);

        System.out.println("Bytes cifrados (incluye tag 16B): " + cifrado.length);
        System.out.println("Texto descifrado                : " + plano);
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac CifradoAesGcm.java && java CifradoAesGcm
```

Si alteras cualquier byte de `cifrado` antes de `dec.doFinal(cifrado)`, la JVM lanza inmediatamente `AEADBadTagException` impidiendo leer datos manipulados.

> **Salida esperada:**
> ```text
> Bytes cifrados (incluye tag 16B): 36
> Texto descifrado                : token-secreto-aurora
> ```

> **Trampa común:** Usar `java.util.Random` en lugar de `SecureRandom` para claves o IVs: `Random` es predecible y jamás debe usarse en criptografía.

> **Si algo falla:**
> - **`AEADBadTagException: Tag mismatch`:** La clave, el IV o algún byte del texto cifrado fue modificado o truncado.

> **Dudas frecuentes:**
> - *¿Por qué `cifrado.length` mide 36 si el texto tiene 20 caracteres?* Porque AES-GCM añade automáticamente los 16 bytes (128 bits) de la etiqueta de autenticación al final.

#### Ejercicio verificable 3
¿Por qué es catastrófico reutilizar el mismo IV (nonce) con la misma clave en `AES/GCM/NoPadding`?

**Respuesta esperada:** Porque compromete la confidencialidad y permite falsificar la etiqueta de autenticación

</details>

> **Hacia dónde vamos:** Ya tienes listo *Cliente HTTP con timeouts explícitos y utilidad criptográfica HMAC-SHA256 + AES-256-GCM verificada* dentro de `~/labs/java/tienda-aurora`. En el [Módulo 17: APIs y compatibilidad](/curso/java/17) continuaremos sobre estos mismos archivos para avanzar a **Diseño de APIs públicas, compatibilidad binaria y evolución**.
