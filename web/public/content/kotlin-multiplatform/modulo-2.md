# Módulo 2: Networking compartido con Ktor Client

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Networking compartido con Ktor Client**, comprobando su comportamiento con pruebas reproducibles.

Cada tema se practica por separado con su propia repetición progresiva y su propio reto de memoria, contra un servidor HTTP real —no una simulación— para que cada afirmación sobre networking sea verificable, no solo descrita.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Ktor Client multiplataforma**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Networking compartido con Ktor Client**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Kotlin Multiplatform (KMP) comparte lógica de negocio, dominio, red y persistencia en `commonMain` compilando nativamente hacia JVM/Android y LLVM/iOS (sin puentes JS ni emulación de UI). Las dependencias específicas de plataforma se aíslan tras interfaces o mecanismos `expect`/`actual`, preservando UI 100% nativa en cada sistema. En este módulo aplicas exactamente ese principio al trabajar con **Networking compartido con Ktor Client**.

**Ficha conceptual (las 5 preguntas clave para Networking compartido con Ktor Client):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Networking compartido con Ktor Client** dentro de `kotlin-multiplatform`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Networking compartido con Ktor Client** en proyectos de kotlin multiplatform. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `kotlin-multiplatform`. |
| **Por qué se aplica aquí** | Porque dominar **Networking compartido con Ktor Client** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Networking compartido con Ktor Client**. |


### Tema 1: Ktor Client multiplataforma · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- configurar un `HttpClient` compartido en `commonMain` con el plugin `ContentNegotiation` y `json()`;
- explicar cómo se inyecta el motor nativo (`OkHttp` en Android, `Darwin` en iOS, `MockEngine` en tests) bajo la misma API;
- verificar deserialización JSON real en `commonTest` usando `MockEngine` y `runTest`.

**Conceptos clave:** `HttpClient`, `HttpClientEngine`, `ContentNegotiation`, `MockEngine`

**Problema real:** Duplicar Retrofit/OkHttp en Android y `URLSession`/`Codable` en iOS provoca que cualquier cambio en cabeceras, timeouts o campos JSON rompa una plataforma mientras la otra sigue funcionando.

**Modelo mental:** `HttpClient` en `commonMain` es el tablero de conducción único del automóvil; el `HttpClientEngine` que pasas por parámetro es el motor debajo del capó (`OkHttp` en Android, `Darwin` en iOS o `MockEngine` en pruebas), de modo que el código de negocio maneja siempre los mismos pedales sin saber qué motor ejecuta los sockets nativos.

#### Conceptos clave
- **`HttpClientEngine`:** Implementación específica de plataforma en Ktor encargada de abrir conexiones TCP/TLS y ejecutar peticiones HTTP nativas.
- **`ContentNegotiation`:** Plugin de Ktor Client que serializa cuerpos salientes y deserializa respuestas entrantes según el `Content-Type` configurado.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  A["HttpClient (commonMain)"] --> B["motor OkHttp (Android)"]
  A --> C["motor Darwin (iOS)"]
  B --> D[misma API, mismo resultado]
  C --> D
```

1. **Cliente compartido en `commonMain`:** Configuras una sola instancia de `HttpClient` con sus plugins (`ContentNegotiation` y `kotlinx.serialization`) y escribes todas las llamadas HTTP una única vez.
2. **Sustitución del motor por plataforma:** Al construir el cliente inyectas un `HttpClientEngine` concreto: `OkHttp` en `androidMain` y `Darwin` (`URLSession`) en `iosMain` (o `MockEngine` en `commonTest`).
3. **Contrato uniforme en la salida:** Sin importar qué motor ejecute el socket debajo del capó, ambos targets deserializan los mismos DTOs y entregan exactamente los mismos resultados y manejo de errores.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```kotlin
package com.academia.kmp

import io.ktor.client.*
import io.ktor.client.call.*
import io.ktor.client.plugins.contentnegotiation.*
import io.ktor.client.request.*
import io.ktor.serialization.kotlinx.json.*
import kotlinx.serialization.Serializable

fun crearClienteJson(engine: io.ktor.client.engine.HttpClientEngine): HttpClient =
    HttpClient(engine) { install(ContentNegotiation) { json() } }

@Serializable
data class TareaDTO(val id: String, val titulo: String)

suspend fun obtenerTareas(client: HttpClient): List<TareaDTO> =
    client.get("https://api.miapp.com/tareas").body()
```

```bash
# compila el módulo compartido de Kotlin Multiplatform con Gradle
mkdir -p aurora-kmp/shared/src/commonMain/kotlin/com/academia/kmp
cd aurora-kmp
./gradlew :shared:compileKotlinMetadata
```

```kotlin
package com.academia.kmp

import io.ktor.client.engine.mock.*
import io.ktor.http.*
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals

class NetworkingTest {
    @Test
    fun obtenerTareasDeserializaLaRespuestaJsonReal() = runTest {
        val mockEngine = MockEngine { request ->
            assertEquals("https://api.miapp.com/tareas", request.url.toString())
            respond(
                content = """[{"id":"1","titulo":"Comprar leche"}]""",
                status = HttpStatusCode.OK,
                headers = headersOf(HttpHeaders.ContentType, "application/json"),
            )
        }
        val client = crearClienteJson(mockEngine)
        val tareas = obtenerTareas(client)
        assertEquals(listOf(TareaDTO("1", "Comprar leche")), tareas)
    }
}
```

```bash
# ejecuta el test Kotlin del módulo compartido contra el HttpClient real
cd aurora-kmp
./gradlew :shared:allTests
```

```kotlin
fun crearClienteJson(engine: HttpClientEngine): HttpClient = HttpClient(engine) {
    install(____) { json() }
}
```

> **Trampa común:** Instanciar un `HttpClient` nuevo dentro de cada llamada `suspend` sin cerrarlo (`close()`) ni compartirlo como `single`, lo que filtra pools de conexiones y memoria nativa especialmente en `Darwin` (iOS).

#### Ejercicio verificable 1
Avanzado. ¿Qué clase de Ktor inyectas en `crearClienteJson(engine)` dentro de `commonTest` para inspeccionar URLs y devolver respuestas JSON controladas sin tocar internet?

<details>
<summary>Ver solución comentada</summary>

`MockEngine`, porque implementa `HttpClientEngine` en código multiplataforma puro y permite interceptar la petición real generada por `HttpClient` devolviendo un `respond(...)` determinista.

</details>

**Respuesta esperada:** MockEngine

</details>

### Tema 2: Manejo de errores de red con un tipo explícito · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- capturar fallos de conectividad o deserialización en el cliente Ktor y transformarlos en `Resultado.Error`;
- comprobar con pruebas que un fallo de conexión devuelve un valor `Resultado.Error` controlado en lugar de propagar una excepción;
- definir la frontera entre fallos recuperables de red y cancelación de coroutines.

**Conceptos clave:** `Resultado.Exito`, `Resultado.Error`, `captura en frontera`, `conectividad`

**Problema real:** Si una llamada Ktor falla por pérdida de señal en el metro y lanza una excepción sin capturar hasta Swift, la app iOS crashea o deja el spinner girando infinitamente.

**Modelo mental:** La capa de networking actúa como aduana de errores: las excepciones técnicas de sockets o timeouts no cruzan hacia la UI ni hacia Swift; se convierten en la frontera en un objeto `Resultado.Error` inmutable que el ViewModel sabe mostrar como mensaje reintentable.

#### Conceptos clave
- **captura en frontera de red:** Bloque `try/catch` en el cliente o repositorio que traduce excepciones de I/O y HTTP a un tipo de dominio sellado (`Resultado`).
- **`HttpStatusCode` vs excepción:** Por defecto Ktor no siempre lanza excepción ante códigos 4xx/5xx salvo que `expectSuccess = true` esté habilitado; conviene validar el código explícitamente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
┌── obtenerTareasSeguro(): Resultado<List<TareaDTO>> ──┐
│  servidor responde  -> Resultado.Exito(datos)           │
│  servidor apagado/timeout -> Resultado.Error(mensaje)   │
└───────────────────────────────────────────────────┘
```

```kotlin
package com.academia.kmp

import io.ktor.client.*

sealed class Resultado<out T> {
    data class Exito<T>(val datos: T) : Resultado<T>()
    data class Error(val mensaje: String) : Resultado<Nothing>()
}

suspend fun obtenerTareasSeguro(client: HttpClient): Resultado<List<TareaDTO>> = try {
    Resultado.Exito(obtenerTareas(client))
} catch (e: Exception) {
    Resultado.Error(e.message ?: "Error de red")
}
```

```bash
# compila el módulo compartido de Kotlin Multiplatform con Gradle
mkdir -p aurora-kmp/shared/src/commonMain/kotlin/com/academia/kmp
cd aurora-kmp
./gradlew :shared:compileKotlinMetadata
```

```kotlin
package com.academia.kmp

import io.ktor.client.engine.mock.*
import io.ktor.http.*
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs

class NetworkingSeguroTest {
    @Test
    fun conRespuestaExitosaDevuelveResultadoExito() = runTest {
        val mockEngine = MockEngine {
            respond(
                content = """[{"id":"1","titulo":"Comprar leche"}]""",
                status = HttpStatusCode.OK,
                headers = headersOf(HttpHeaders.ContentType, "application/json"),
            )
        }
        val resultado = obtenerTareasSeguro(crearClienteJson(mockEngine))
        assertIs<Resultado.Exito<List<TareaDTO>>>(resultado)
        assertEquals(listOf(TareaDTO("1", "Comprar leche")), resultado.datos)
    }

    @Test
    fun conFalloDeConexionDevuelveResultadoErrorSinPropagar() = runTest {
        val mockEngine = MockEngine { throw java.net.ConnectException("Connection refused") }
        val resultado = obtenerTareasSeguro(crearClienteJson(mockEngine))
        assertIs<Resultado.Error>(resultado)
    }
}
```

```bash
# ejecuta el test Kotlin del módulo compartido, con y sin fallo de red
cd aurora-kmp
./gradlew :shared:allTests
```

```kotlin
suspend fun obtenerPerfilSeguro(): Resultado<Perfil> = try {
    Resultado.____(obtenerPerfil())
} catch (e: Exception) {
    Resultado.____(e.message ?: "Error de red")
}
```

> **Trampa común:** Usar `java.net.ConnectException` en `commonTest` cuando el módulo compila también pruebas en iOS/Native, ya que `java.net.*` solo existe en JVM/Android; en `commonTest` conviene lanzar `kotlinx.io.IOException` o una excepción común de Kotlin.

#### Ejercicio verificable 2
Avanzado. En `obtenerTareasSeguro(client)`, si el servidor está apagado o rechaza la conexión, ¿qué subtipo exacto de `Resultado` debe retornar la función en lugar de lanzar hacia el llamador?

<details>
<summary>Ver solución comentada</summary>

`Resultado.Error`, encapsulando el mensaje descriptivo del fallo para que la capa superior lo maneje explícitamente sin crash.

</details>

**Respuesta esperada:** Resultado.Error

</details>

### Tema 3: Interceptores y autenticación · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- configurar el plugin `Auth` de Ktor con proveedor `bearer` en `commonMain`;
- centralizar la inyección de cabeceras `Authorization` para todas las peticiones salientes sin repetir código en cada endpoint;
- verificar en pruebas que el interceptor adjunta el token esperado en múltiples rutas.

**Conceptos clave:** `Auth`, `bearer`, `BearerTokens`, `interceptor`

**Problema real:** Cada función de red pasa manualmente `headers { append("Authorization", "Bearer $token") }`; al olvidar una ruta o necesitar refrescar el token expirado, la mitad de las pantallas devuelve `401 Unauthorized`.

**Modelo mental:** Un plugin interceptor de Ktor (`install(Auth)`) se coloca en el peaje de salida único de `HttpClient`: todo request que sale hacia la red pasa obligatoriamente por esa garita donde se adjuntan los credenciales y, si vuelve un `401`, se renuevan en un solo lugar.

#### Conceptos clave
- **plugin `Auth`:** Módulo oficial de Ktor Client (`io.ktor:ktor-client-auth`) que intercepta peticiones para inyectar credenciales y gestionar `refreshTokens` ante respuestas 401.
- **`BearerTokens`:** Contenedor inmutable de Ktor que almacena el par `accessToken` y `refreshToken` para autenticación Bearer.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  A[llamada 1: GET /tareas] --> B[interceptor agrega Authorization]
  C[llamada 2: GET /perfil] --> B
  B --> D[ambas llegan al servidor CON el mismo header, sin repetirlo en el código]
```

1. **Punto único de intercepción:** Al instalar `install(Auth)` con proveedor `bearer` en `HttpClient`, tanto `GET /tareas` como `GET /perfil` atraviesan el mismo pipeline saliente sin duplicar cabeceras en cada endpoint.
2. **Inyección y renovación automática:** El interceptor lee `BearerTokens`, adjunta `Authorization: Bearer ...` a cada petición y, si el servidor responde `401 Unauthorized`, ejecuta `refreshTokens` de forma centralizada antes de reintentar.
3. **Reducción de errores en producción:** Añadir nuevas rutas nunca corre el riesgo de olvidar el header de autenticación porque la seguridad vive en la configuración del cliente y no repetida en cada función de red.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```kotlin
package com.academia.kmp

import io.ktor.client.*
import io.ktor.client.engine.*
import io.ktor.client.plugins.auth.*
import io.ktor.client.plugins.auth.providers.*
import io.ktor.client.request.*

fun crearClienteAutenticado(engine: HttpClientEngine): HttpClient = HttpClient(engine) {
    install(Auth) {
        bearer {
            loadTokens { BearerTokens("token-abc123", "refresh-xyz") }
        }
    }
}

suspend fun llamarRuta(client: HttpClient, path: String) = client.get(path)
```

```bash
# compila el módulo compartido de Kotlin Multiplatform con Gradle
mkdir -p aurora-kmp/shared/src/commonMain/kotlin/com/academia/kmp
cd aurora-kmp
./gradlew :shared:compileKotlinMetadata
```

```kotlin
package com.academia.kmp

import io.ktor.client.engine.mock.*
import io.ktor.http.*
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals

class ClienteAutenticadoTest {
    @Test
    fun ambasRutasRecibenElHeaderSinQueLlamarRutaLoMencione() = runTest {
        val headersRecibidos = mutableListOf<String?>()
        val mockEngine = MockEngine { request ->
            headersRecibidos.add(request.headers[HttpHeaders.Authorization])
            respond(content = "ok", status = HttpStatusCode.OK)
        }
        val client = crearClienteAutenticado(mockEngine)

        llamarRuta(client, "https://api.miapp.com/tareas")
        llamarRuta(client, "https://api.miapp.com/perfil")

        assertEquals(listOf("Bearer token-abc123", "Bearer token-abc123"), headersRecibidos)
    }
}
```

```bash
# ejecuta el test Kotlin del módulo compartido, inspeccionando las peticiones reales
cd aurora-kmp
./gradlew :shared:allTests
```

```kotlin
val client = HttpClient {
    install(____) {
        bearer { loadTokens { BearerTokens(token, refreshToken) } }
    }
}
```

**Trampa común:** No implementar `refreshTokens` o mantener tokens cacheados en memoria dentro de `Auth` después de un cierre de sesión (`logout`), haciendo que el cliente siga enviando el token del usuario anterior tras cambiar de cuenta.

#### Ejercicio verificable 3
Avanzado. Cuando configuras `install(Auth) { bearer { loadTokens { BearerTokens("abc", "xyz") } } }`, ¿qué cabecera HTTP envía automáticamente Ktor en cada petición?

<details>
<summary>Ver solución comentada</summary>

La cabecera `Authorization` con valor `Bearer abc`, sin necesidad de añadirla manualmente en cada llamada `client.get(...)`.

</details>

**Respuesta esperada:** Authorization: Bearer abc

</details>

### Tema 4: Reintentos con backoff exponencial · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- implementar un bucle de reintentos con *backoff* exponencial (`50ms`, `100ms`, `200ms`...) en funciones `suspend`;
- distinguir errores transitorios reintentables (503, timeouts) de fallos permanentes (400, 401);
- validar la secuencia de intentos y tiempos virtuales acumulados mediante `runTest` y `currentTime`.

**Conceptos clave:** `backoff exponencial`, `delay`, `tiempo virtual`, `fallo transitorio`

**Problema real:** Un backend sufre una micro-interrupción de 100 ms; si todos los clientes móviles reintentan en bucle inmediato (`while(true)`) sin espera creciente, generan una tormenta de tráfico que tumba el servidor por completo.

**Modelo mental:** El backoff exponencial duplica el tiempo de pausa después de cada tropiezo (`50 ms -> 100 ms -> 200 ms`): si fue un parpadeo breve se recupera pronto, y si el servidor está saturado le das cada vez más aire para respirar antes de propagar el fallo al usuario en el último intento.

#### Conceptos clave
- **backoff exponencial:** Estrategia de reintento que multiplica el intervalo de espera por un factor constante (habitualmente 2) tras cada fallo consecutivo.
- **`currentTime` en `runTest`:** Propiedad del `TestScope` de `kotlinx-coroutines-test` que reporta los milisegundos avanzados en el despachador de tiempo virtual.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
┌─ intento 1 (falla) ─┐espera 0.05s┌─ intento 2 (falla) ─┐espera 0.10s┌─ intento 3 (éxito) ─┐
└────────────────────┘───────────>└────────────────────┘───────────>└────────────────────┘
```

```kotlin
package com.academia.kmp

import kotlinx.coroutines.delay

suspend fun <T> conReintentos(maxIntentos: Int = 5, bloque: suspend () -> T): T {
    var esperaMs = 50L
    repeat(maxIntentos - 1) {
        try {
            return bloque()
        } catch (e: Exception) {
            delay(esperaMs)
            esperaMs *= 2 // backoff exponencial
        }
    }
    return bloque() // último intento, sin capturar (propaga si falla)
}
```

```bash
# compila el módulo compartido de Kotlin Multiplatform con Gradle
mkdir -p aurora-kmp/shared/src/commonMain/kotlin/com/academia/kmp
cd aurora-kmp
./gradlew :shared:compileKotlinMetadata
```

```kotlin
package com.academia.kmp

import io.ktor.client.call.*
import io.ktor.client.engine.mock.*
import io.ktor.client.request.*
import io.ktor.http.*
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals

class ReintentosTest {
    @Test
    fun seRecuperaTrasDosFallosTemporales() = runTest {
        var intento = 0
        val mockEngine = MockEngine { _ ->
            intento++
            if (intento < 3) respond(content = "", status = HttpStatusCode.ServiceUnavailable)
            else respond(content = """{"ok":true}""", status = HttpStatusCode.OK)
        }
        val client = crearClienteJson(mockEngine)

        val resultado = conReintentos {
            val response = client.get("https://api.miapp.com/tareas")
            if (response.status != HttpStatusCode.OK) error("fallo con ${response.status}")
            response.body<String>()
        }

        assertEquals(3, intento)
        assertEquals(50L + 100L, currentTime) // esperas de 50ms y 100ms antes del tercer intento exitoso
        assertEquals("""{"ok":true}""", resultado)
    }
}
```

```bash
# ejecuta el test Kotlin del módulo compartido, con tiempo virtual para las esperas
cd aurora-kmp
./gradlew :shared:allTests
```

```kotlin
suspend fun <T> conReintentos(maxIntentos: Int, bloque: suspend () -> T): T {
    var esperaMs = 50L
    repeat(maxIntentos - 1) {
        try {
            return bloque()
        } catch (e: Exception) {
            delay(esperaMs)
            esperaMs ____ 2
        }
    }
    return bloque()
}
```

**Trampa común:** Reintentar ciegamente ante cualquier `Exception` incluyendo `CancellationException` o códigos `400 Bad Request` / `401 Unauthorized`, desperdiciando batería y retrasando errores que jamás se resolverán reintentando.

#### Ejercicio verificable 4
Avanzado. Si `esperaMs` inicia en `50L` y se duplica en cada fallo (`esperaMs *= 2`), y la petición falla los 2 primeros intentos antes de tener éxito en el tercero, ¿cuántos milisegundos virtuales totales acumula `currentTime`?

<details>
<summary>Ver solución comentada</summary>

`150` ms (`50` ms después del primer fallo + `100` ms después del segundo fallo). El tercer intento tiene éxito sin esperar otra pausa.

</details>

**Respuesta esperada:** 150

</details>

### Tema 5: kotlinx.serialization — JSON compartido entre plataformas · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- anotar DTOs compartidos con `@Serializable` en `commonMain` para eliminar duplicación entre Moshi/Gson y `Codable`;
- mapear nombres JSON de backend (`snake_case`) a propiedades Kotlin idiomáticas mediante `@SerialName`;
- configurar instancias `Json` tolerantes a evolución de esquema (`ignoreUnknownKeys`) en aplicaciones en producción.

**Conceptos clave:** `@Serializable`, `@SerialName`, `Json.decodeFromString`, `Json.encodeToString`

**Problema real:** El backend añade un nuevo campo opcional en el JSON de envíos (`"eta_minutos": 12`) o usa `recipient_pin` en *snake_case*, y la app móvil vieja falla al deserializar porque su parser estricto rechaza claves desconocidas.

**Modelo mental:** `kotlinx.serialization` genera el código de lectura/escritura JSON durante la compilación mediante un plugin del compilador Kotlin (sin reflexión en runtime); por eso funciona idénticamente en JVM, Android y Kotlin/Native (iOS) manteniendo nombres idiomáticos en Kotlin con `@SerialName`.

#### Conceptos clave
- **`@Serializable`:** Anotación del compilador de `kotlinx.serialization` que genera en compilación el `KSerializer<T>` para la clase.
- **`@SerialName`:** Anotación que desacopla el nombre de la clave en el formato serializado respecto al identificador de la propiedad Kotlin.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```kotlin
import kotlinx.serialization.*
import kotlinx.serialization.json.Json

@Serializable
data class Envio(
    val guia: String,
    val estado: String,
    @SerialName("recipient_pin") val pin: String? = null   // mapea nombre JSON distinto
)

fun main() {
    val json = """{"guia":"RF-4471","estado":"en ruta","recipient_pin":"837201"}"""
    val envio = Json.decodeFromString<Envio>(json)          // JSON -> objeto
    println(envio)
    val devuelta = Json.encodeToString(envio)               // objeto -> JSON
    println(devuelta)
}
```

```bash
./gradlew :shared:allTests
```

**Trampa común:** Usar la instancia por defecto `Json` en producción sin `ignoreUnknownKeys = true`: en cuanto el servidor agrega un campo nuevo no contemplado por versiones antiguas de la app, `decodeFromString` lanza `SerializationException` y rompe la pantalla.

#### Ejercicio verificable 5
Avanzado. En `data class Envio(val guia: String, @SerialName("recipient_pin") val pin: String? = null)`, ¿qué clave buscará `Json.decodeFromString<Envio>` dentro del texto JSON?

<details>
<summary>Ver solución comentada</summary>

Buscará `"recipient_pin"`, porque `@SerialName` sobrescribe el nombre de la propiedad Kotlin `pin` durante la serialización y deserialización.

</details>

**Respuesta esperada:** recipient_pin

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Ktor Client multiplataforma**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Networking compartido con Ktor Client** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Se duplica lógica de validación de negocio en `androidMain` e `iosMain` en lugar de centralizarla y testearla en `commonMain`.

#### Procedimiento recomendado antes de programar (Networking compartido con Ktor Client)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Networking compartido con Ktor Client** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Networking compartido con Ktor Client** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En desarrollo móvil, la UI declarativa reacciona a un estado inmutable expuesto por el ViewModel/Controller, ejecutando E/S fuera del hilo principal (coroutines/async-await) para mantener 60–120 fps sin bloquear la interfaz.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica ciclo de vida (rotación/background), manejo de estados *loading/error/data* y ausencia de fugas en el hilo UI.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Networking compartido con Ktor Client** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Networking compartido con Ktor Client** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Kotlin Multiplatform (KMP), la lógica de dominio, red (`Ktor`) y estado viven en `commonMain`, mientras que las APIs específicas de plataforma se abstraen con `expect`/`actual` o interfaces inyectadas.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica que `commonTest` pase de forma independiente y que las implementaciones Android/iOS respeten el mismo contrato.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Networking compartido con Ktor Client** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Networking compartido con Ktor Client** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 1](/curso/kotlin-multiplatform/1) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 3](/curso/kotlin-multiplatform/3).
