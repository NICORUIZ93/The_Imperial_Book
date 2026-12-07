# Módulo 16: Cliente HTTP moderno (HttpClient) y criptografía con JCA

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Cliente HTTP moderno (HttpClient) y criptografía con JCA**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Consumir APIs con java.net.http.HttpClient y timeouts obligatorios**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Cliente HTTP moderno (HttpClient) y criptografía con JCA**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Java combina tipado estático fuerte con compilación a bytecode ejecutado sobre la **JVM** (gestión automática de memoria Heap/Stack y recolección de basura). Los tipos primitivos viven por valor, mientras que las variables de objeto almacenan referencias; diseñar con interfaces, inmutabilidad y manejo explícito de excepciones previene fallos en tiempo de ejecución. En este módulo aplicas exactamente ese principio al trabajar con **Cliente HTTP moderno (HttpClient) y criptografía con JCA**.

**Ficha conceptual (las 5 preguntas clave para Cliente HTTP moderno (HttpClient) y criptografía con JCA):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Cliente HTTP moderno (HttpClient) y criptografía con JCA** dentro de `java`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Cliente HTTP moderno (HttpClient) y criptografía con JCA** en proyectos de java. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `java`. |
| **Por qué se aplica aquí** | Porque dominar **Cliente HTTP moderno (HttpClient) y criptografía con JCA** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Cliente HTTP moderno (HttpClient) y criptografía con JCA**. |


### Tema 1: Consumir APIs con java.net.http.HttpClient y timeouts obligatorios · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- construir un `HttpClient` reutilizable con `connectTimeout` explícito
- configurar `timeout` por petición en `HttpRequest` y comprobar el código HTTP antes de parsear
- evitar crear un `HttpClient` nuevo por cada llamada (desperdicio de conexiones y sockets)

**Problema real:** Un cliente HTTP sin `connectTimeout` ni `timeout` de lectura llama a un proveedor caído y bloquea todos los hilos del servidor durante minutos.

**Modelo mental:** `HttpClient` es tu central telefónica reutilizable (se crea una sola vez); cada `HttpRequest` es una llamada con un reloj despertador (`timeout(Duration.ofSeconds(3))`) que cuelga si nadie responde.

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

#### Conceptos clave
- **`connectTimeout`:** Tiempo máximo permitido para establecer la conexión TCP/TLS con el servidor remoto.
- **`HttpResponse<String>`:** Objeto inmutable devuelto por `HttpClient.send` que contiene `statusCode()`, `headers()` y `body()`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
HTTP 200 -> {"servicio":"aurora","ok":true}
```

> **Trampa común:** Asumir que `client.send(...)` lanza excepción ante un `500 Internal Server Error`: siempre devuelve un `HttpResponse` válido cuyo `statusCode()` debes verificar.

**Si algo falla:**
- **`HttpTimeoutException`:** El servidor tardó más que `Duration` configurado; decide si reintentar (solo en operaciones idempotentes) o devolver fallback.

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

**Problema real:** Un webhook de pagos valida la firma usando `firmaRecibida.equals(firmaEsperada)`: un atacante puede medir microsegundos de diferencia para inferir bytes válidos (*timing attack*).

**Modelo mental:** SHA-256 es un sello de cera que cualquiera puede volver a fundir; **HMAC-SHA256** es un sello de cera estampado con un anillo único que solo tienen el emisor y tu servidor.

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

#### Conceptos clave
- **HMAC-SHA256:** Código de autenticación de mensajes que garantiza integridad y origen usando una clave secreta compartida.
- **Comparación en tiempo constante:** Algoritmo que examina todos los bytes sin cortocircuitar al primer fallo para neutralizar ataques de tiempo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
HMAC-SHA256: ... (24 hex chars)...
¿Firma válida?: true
```

> **Trampa común:** Usar `SHA-256` plano para almacenar contraseñas de usuarios: es demasiado rápido para fuerza bruta; las contraseñas requieren Argon2id o BCrypt con sal única.

**Si algo falla:**
- **Firma distinta a la del proveedor:** Verifica que no haya espacios o saltos de línea alterados en el cuerpo crudo (*raw body*) antes de calcular el HMAC.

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

**Problema real:** Un equipo cifra tokens con un IV fijo `"123456789012"` compartido para todos los registros; reutilizar clave + IV en GCM permite recuperar el flujo cifrado y falsificar mensajes.

**Modelo mental:** El IV (*nonce*) de 12 bytes es un número de serie único por sobre sellado: aunque metas el mismo texto dos veces con la misma llave maestra, cada sobre sale completamente distinto y cualquier alteración de 1 bit hace fallar el descifrado (`AEADBadTagException`).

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

#### Conceptos clave
- **AEAD (Authenticated Encryption with Associated Data):** Modo de cifrado como AES-GCM que protege confidencialidad e integridad simultáneamente.
- **Nonce / IV:** Vector de inicialización aleatorio único por operación de cifrado con una misma clave.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Bytes cifrados (incluye tag 16B): 36
Texto descifrado                : token-secreto-aurora
```

**Trampa común:** Usar `java.util.Random` en lugar de `SecureRandom` para claves o IVs: `Random` es predecible y jamás debe usarse en criptografía.

**Si algo falla:**
- **`AEADBadTagException: Tag mismatch`:** La clave, el IV o algún byte del texto cifrado fue modificado o truncado.

#### Ejercicio verificable 3
¿Por qué es catastrófico reutilizar el mismo IV (nonce) con la misma clave en `AES/GCM/NoPadding`?

**Respuesta esperada:** Porque compromete la confidencialidad y permite falsificar la etiqueta de autenticación

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Consumir APIs con java.net.http.HttpClient y timeouts obligatorios**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Cliente HTTP moderno (HttpClient) y criptografía con JCA** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un método llama `optionalUsuario.get().getEmail()` sin verificar `isPresent()` ni usar `orElseThrow()`. ¿Qué excepción rompe la petición cuando no existe el registro?

#### Procedimiento recomendado antes de programar (Cliente HTTP moderno (HttpClient) y criptografía con JCA)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Cliente HTTP moderno (HttpClient) y criptografía con JCA** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Cliente HTTP moderno (HttpClient) y criptografía con JCA** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Una API REST robusta valida esquemas de entrada en el borde (DTOs), separa controladores HTTP de la lógica de dominio/servicios, mapea errores a códigos HTTP semánticos (`400`, `404`, `409`, `500`) y evita filtrar detalles internos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Envía peticiones de prueba (válida e inválida) verificando código de estado HTTP, *payload* JSON y cabeceras.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Cliente HTTP moderno (HttpClient) y criptografía con JCA** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Cliente HTTP moderno (HttpClient) y criptografía con JCA** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Una API REST robusta valida esquemas de entrada en el borde (DTOs), separa controladores HTTP de la lógica de dominio/servicios, mapea errores a códigos HTTP semánticos (`400`, `404`, `409`, `500`) y evita filtrar detalles internos.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Envía peticiones de prueba (válida e inválida) verificando código de estado HTTP, *payload* JSON y cabeceras.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Cliente HTTP moderno (HttpClient) y criptografía con JCA** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Cliente HTTP moderno (HttpClient) y criptografía con JCA** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 15](/curso/java/15) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 17](/curso/java/17).
