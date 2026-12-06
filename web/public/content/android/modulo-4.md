# Módulo 4: Networking con Retrofit/Ktor

> **Antes de empezar este módulo.** Con el catálogo del Módulo 0 (Tema 3), añade en `app/build.gradle.kts`:
>
> 
>
> En el `build.gradle.kts` de la raíz, `alias(libs.plugins.kotlin.serialization) apply false` (si no está). En `app/src/main/AndroidManifest.xml`, antes de `<application>`, declara `<uses-permission android:name="android.permission.INTERNET" />`. Como el servidor de prueba usa `http://` sin TLS y desde Android 9 el tráfico en texto plano está bloqueado por defecto, permítelo **solo en depuración** creando `app/src/debug/AndroidManifest.xml`:
>
> 
>
> Pulsa **Sync Now**. Sin estas dependencias, `import retrofit2.http.GET` no compila.
>
> **`jwebserver` y `curl` en este módulo prueban el servidor, no tu app.** La evidencia de que Retrofit funciona es la **Verificación real en Android** del Tema 1: la app en el emulador llama al servidor y `logcat` muestra el resultado. Desde el emulador, tu ordenador no es `localhost` sino `10.0.2.2`.

> **De dónde venimos:** En el [Módulo 3: Gestión de estado](/curso/android/3) cerraste *Práctica verificable de Gestión de estado*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/android/aurora-android` (proyecto **Aplicación del repartidor Android (aurora-android)**) para dar el siguiente paso lógico: **Networking con Retrofit/Ktor**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/android/aurora-android`.

## Aprende construyendo

### Tema 1: Retrofit con coroutines · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Declarar un servicio HTTP con Retrofit utilizando funciones `suspend` y DTOs anotados con `@Serializable` de `kotlinx.serialization`.
- Configurar una instancia de `Retrofit` con convertidor JSON y dirección `10.0.2.2` para consumir un servidor local desde el emulador Android.
- Explicar por qué las funciones `suspend` eliminan el anidamiento de callbacks (`Call<T>.enqueue`) sin bloquear el hilo principal.

> **Problema real:** En el Android clásico, encadenar dos llamadas HTTP con `Call<T>.enqueue` producía callbacks anidados difíciles de leer, cancelar y testear; además, ejecutar red en el hilo principal lanza `NetworkOnMainThreadException`. Retrofit con coroutines permite escribir código secuencial limpio que suspende la corrutina mientras espera la red y se cancela automáticamente con `viewModelScope`.

> **Modelo mental:** Tu `interface ApiService` es un contrato declarativo: tú solo describes el verbo HTTP (`@GET("tareas")`) y el tipo de retorno (`List<TareaDTO>`). En tiempo de ejecución, Retrofit genera la implementación concreta, delega el transporte de bytes a OkHttp en un hilo de red y usa el convertidor (`kotlinx.serialization`) para transformar el JSON en objetos Kotlin.

#### Glosario del tema

- **DTO (`@Serializable data class`)**:
  - **Definición técnica:** *Data Transfer Object*, clase de datos que refleja el contrato JSON de la API externa y se deserializa mediante `kotlinx.serialization`.
  - **En palabras sencillas:** El molde Kotlin que coincide con la forma del JSON que envía el servidor.
  - **Ejemplo:** `@Serializable data class TareaDTO(val id: String, val titulo: String)`.
  - **Error típico:** Usar el mismo DTO directamente como `@Entity` de Room y modelo de UI, acoplando tu base de datos y tus pantallas a cualquier cambio de nombres en el backend.
- **Función `suspend` en Retrofit**:
  - **Definición técnica:** Declaración de endpoint en una interfaz Retrofit soportada nativamente desde Retrofit 2.6+ que ejecuta la petición de forma asíncrona sobre OkHttp y reanuda la corrutina con el cuerpo deserializado.
  - **En palabras sencillas:** Una llamada a internet que se escribe como una línea normal de código pero no congela la pantalla.
  - **Ejemplo:** `@GET("tareas") suspend fun obtenerTareas(): List<TareaDTO>`.
  - **Error típico:** Envolver una llamada `suspend` de Retrofit dentro de `withContext(Dispatchers.IO)` creyendo que es obligatorio; Retrofit ya despacha la operación de red fuera del hilo principal de forma interna.
- **`10.0.2.2` en el emulador Android**:
  - **Definición técnica:** Alias de red especial del router virtual del Android Emulator que redirige el tráfico hacia la interfaz loopback (`127.0.0.1`) de la máquina anfitriona.
  - **En palabras sencillas:** La IP mágica que usa el emulador para hablar con el servidor que corre en tu computadora.
  - **Ejemplo:** `baseUrl = "http://10.0.2.2:8000/"`.
  - **Error típico:** Configurar `baseUrl("http://localhost:8000/")` en la app del emulador: `localhost` apunta al propio emulador, no a tu ordenador, causando `ConnectException`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

#### Preparación del módulo en tu carpeta viva

```kotlin
> plugins {
>     // ...los que ya tienes...
>     alias(libs.plugins.kotlin.serialization)   // si no lo añadiste en el Módulo 3
> }
> dependencies {
>     // ...las que ya tienes...
>     implementation(libs.retrofit)
>     implementation(libs.retrofit.kotlinx.serialization)
>     implementation(libs.kotlinx.serialization.json)
>     implementation(libs.okhttp.logging)
> }
>
```

```xml
> <manifest xmlns:android="http://schemas.android.com/apk/res/android">
>     <application android:usesCleartextTraffic="true" />
> </manifest>
>
```

```
┌── interface ApiService ────────────────────┐
│  @GET("tareas")                                 │
│  suspend fun obtenerTareas(): List<TareaDTO>       │
└──────────┬─────────────────────────────┘
           │ Retrofit genera la implementación real
           ▼
┌── val tareas = apiService.obtenerTareas() ──┐
│  se lee LINEAL, sin callbacks anidados          │
└───────────────────────────────────────┘
```

Para probar sin backend real, sirve un archivo JSON con `jwebserver`, el servidor de archivos que trae el JDK desde
la versión 18 (el JDK de Android Studio también lo incluye). Cada archivo de la carpeta es una ruta: `api/tareas`
responde en `/tareas`.

```bash
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
mkdir -p app/src/main/kotlin/com/academia/android api
printf '[{"id":"1","titulo":"Comprar leche"},{"id":"2","titulo":"Pagar el alquiler"}]\n' > api/tareas
jwebserver -p 8000 -d "$PWD/api" &
sleep 1
```

Crea el archivo `app/src/main/kotlin/com/academia/android/ApiService.kt`:

```kotlin
package com.academia.android

import kotlinx.serialization.Serializable
import retrofit2.http.GET

@Serializable
data class TareaDTO(val id: String, val titulo: String)

interface ApiService {
    @GET("tareas")
    suspend fun obtenerTareas(): List<TareaDTO>
}
```

```bash
./gradlew :app:compileDebugKotlin
```

```bash
curl -s http://localhost:8000/tareas
kill %1 2>/dev/null || true
```

```text
[{"id":"1","titulo":"Comprar leche"},{"id":"2","titulo":"Pagar el alquiler"}]
```

`jwebserver` responde con `Content-type: application/octet-stream` porque el archivo no tiene extensión. El
convertidor de kotlinx.serialization lee el cuerpo sin mirar ese encabezado, así que Retrofit lo decodifica igual.

```kotlin
package com.academia.android

import kotlinx.serialization.json.Json
import okhttp3.MediaType.Companion.toMediaType
import retrofit2.Retrofit
import retrofit2.converter.kotlinx.serialization.asConverterFactory

// En el emulador, 10.0.2.2 es el localhost de tu ordenador
fun crearApiService(baseUrl: String = "http://10.0.2.2:8000/"): ApiService =
    Retrofit.Builder()
        .baseUrl(baseUrl)
        .addConverterFactory(Json { ignoreUnknownKeys = true }.asConverterFactory("application/json".toMediaType()))
        .build()
        .create(ApiService::class.java)
```

```bash
./gradlew :app:installDebug
adb logcat -s Red:D
```

> **Trampa común:** Olvidar la barra final `/` en `baseUrl("http://10.0.2.2:8000/")` o no declarar `Json { ignoreUnknownKeys = true }`. Sin la barra final, `Retrofit.Builder().build()` lanza `IllegalArgumentException`; sin `ignoreUnknownKeys = true`, cualquier campo nuevo que agregue el backend al JSON romperá la deserialización en tu app.

#### Ejercicio verificable 1
Si ejecutas `jwebserver -p 8000 -d "$PWD/api"` en tu ordenador y configuras `crearApiService(baseUrl = "http://localhost:8000/")` en el emulador Android, ¿por qué falla la petición aunque `curl http://localhost:8000/tareas` funcione en tu terminal?

<details>
<summary>Ver solución comentada</summary>

Dentro del emulador Android, `localhost` (`127.0.0.1`) apunta al propio sistema operativo invitado del emulador, donde no hay ningún servidor escuchando en el puerto 8000. Para alcanzar el `localhost` de tu máquina anfitriona desde el emulador debes usar `http://10.0.2.2:8000/`.

</details>

**Respuesta esperada:** Porque `localhost` dentro del emulador apunta al propio emulador y no a tu computadora; debes usar `http://10.0.2.2:8000/`.

</details>

### Tema 2: Manejo de errores HTTP · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Diferenciar `HttpException` (respuesta HTTP recibida con código 4xx/5xx) de `IOException` (fallo de transporte o ausencia de red) al consumir Retrofit con coroutines.
- Mapear cada tipo de error en el `ViewModel` hacia un `EstadoUI.Error` con mensajes claros y accionables para el usuario.
- Verificar ambos escenarios (respuesta HTTP frente a servidor caído) de forma reproducible en local.

> **Problema real:** Mostrar un genérico `"Ocurrió un error"` ante cualquier fallo impide que el usuario sepa si debe revisar su Wi-Fi, iniciar sesión de nuevo (401) o esperar a que el servidor se recupere (500). Además, atrapar `Exception` indiscriminadamente puede ocultar bugs de serialización o tragar `CancellationException`.

> **Modelo mental:** Una llamada HTTP puede fallar en dos fronteras distintas: *antes de hablar con el servidor* (`IOException`: sin señal, DNS caído, timeout, servidor apagado) o *después de que el servidor contestó* (`HttpException`: la red funcionó, pero el servidor respondió 401, 404 o 500). Cada frontera exige una reacción distinta en la UI.

#### Glosario del tema

- **`HttpException`**:
  - **Definición técnica:** Excepción de `retrofit2` lanzada cuando una función `suspend` que devuelve `T` directamente (no `Response<T>`) recibe un código HTTP fuera del rango `200..299`.
  - **En palabras sencillas:** El servidor sí te escuchó y respondió, pero te dijo que algo salió mal (por ejemplo, 404 No encontrado o 500 Error interno).
  - **Ejemplo:** `catch (e: HttpException) { EstadoUI.Error("Error ${e.code()}") }`.
  - **Error típico:** Confundir un `404` con falta de conexión a internet, llevando al usuario a reiniciar su Wi-Fi cuando el problema es la ruta o el servidor.
- **`IOException`**:
  - **Definición técnica:** Excepción base de `java.io` (incluye `UnknownHostException`, `SocketTimeoutException`, `ConnectException`) lanzada por OkHttp cuando no se pudo completar el intercambio de red.
  - **En palabras sencillas:** Tu mensaje nunca logró ir y volver del servidor porque no había red, se agotó el tiempo o el servidor está apagado.
  - **Ejemplo:** `catch (e: IOException) { EstadoUI.Error("Sin conexión") }`.
  - **Error típico:** No capturar `IOException` en el `ViewModel`, haciendo que una pérdida momentánea de señal crashee toda la aplicación.
- **`SerializationException`**:
  - **Definición técnica:** Excepción de `kotlinx.serialization` lanzada cuando el servidor devuelve `200 OK` pero el cuerpo JSON no coincide con los campos o tipos esperados por el DTO.
  - **En palabras sencillas:** El servidor respondió bien, pero en un formato distinto al que tu app sabía leer.
  - **Ejemplo:** El backend envía `"id": null` cuando `TareaDTO` espera `val id: String` no nulo.
  - **Error típico:** Asumir que solo existen `HttpException` e `IOException`, dejando sin diagnóstico los errores de contrato JSON.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```
┌── Petición HTTP ──────────────────────────────────┐
│  ├─ éxito                    → EstadoUI.Exito(datos)  │
│  ├─ HttpException (código)    → EstadoUI.Error("Error N")│
│  └─ IOException (sin conexión) → EstadoUI.Error("Sin conexión")│
└───────────────────────────────────────────────┘
```

```bash
# Levanta de nuevo el servidor de prueba: /tareas responde y cualquier otra ruta da 404
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
mkdir -p app/src/main/kotlin/com/academia/android
jwebserver -p 8000 -d "$PWD/api" &
sleep 1
```

Crea el archivo `app/src/main/kotlin/com/academia/android/TareasViewModelConErrores.kt`:

```kotlin
package com.academia.android

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import retrofit2.HttpException
import java.io.IOException

class TareasViewModelConErrores(private val api: ApiService) : ViewModel() {
    private val _estado = MutableStateFlow<EstadoUI>(EstadoUI.Cargando)
    val estado = _estado.asStateFlow()

    fun cargar() = viewModelScope.launch {
        _estado.value = try {
            EstadoUI.Exito(api.obtenerTareas().map { it.titulo })
        } catch (e: HttpException) {
            EstadoUI.Error("Error ${e.code()}")
        } catch (e: IOException) {
            EstadoUI.Error("Sin conexión")
        }
    }
}
```

```bash
./gradlew :app:compileDebugKotlin
```

```bash
curl -s -o /dev/null -w "código HTTP con servidor activo: %{http_code}\n" http://localhost:8000/tareas
kill %1 2>/dev/null || true
sleep 1
curl -s -o /dev/null -w "código con servidor detenido: %{http_code}\n" --max-time 2 http://localhost:8000/tareas 2>&1 || echo "conexión falló (equivalente a IOException): sin respuesta del servidor"
```

> **Trampa común:** Usar `catch (e: Exception)` al final del `try` sin relanzar `CancellationException` (`if (e is CancellationException) throw e`). Si el usuario sale de la pantalla mientras la petición está en curso, `viewModelScope` cancela la corrutina lanzando `CancellationException`; atraparla como un error de UI impide la cancelación limpia.

#### Ejercicio verificable 2
En `TareasViewModelConErrores`, ¿qué `EstadoUI` se emite si el servidor responde `404 Not Found` frente a si el dispositivo está en modo avión sin internet?

<details>
<summary>Ver solución comentada</summary>

Cuando el servidor responde `404`, la conexión HTTP se completó pero con código de error, por lo que Retrofit lanza `HttpException` y el `ViewModel` emite `EstadoUI.Error("Error 404")`. En modo avión, OkHttp no puede abrir la conexión de red y lanza `IOException`, emitiendo `EstadoUI.Error("Sin conexión")`.

</details>

**Respuesta esperada:** Con `404` se captura `HttpException` y se emite `EstadoUI.Error("Error 404")`; en modo avión se captura `IOException` y se emite `EstadoUI.Error("Sin conexión")`.

</details>

### Tema 3: Interceptores de OkHttp · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Configurar interceptores de OkHttp para inyectar cabeceras transversales (`Authorization: Bearer ...`) y registrar trazas con `HttpLoggingInterceptor`.
- Explicar por qué el orden en que registras cada `addInterceptor(...)` determina qué cabeceras y cuerpos ve el interceptor siguiente.
- Aplicar prácticas seguras para evitar exponer tokens o cuerpos sensibles en logs de producción (`Level.BODY` solo en `debug`).

> **Problema real:** Agregar `@Header("Authorization")` manualmente en 40 métodos de `ApiService` duplica código y abre la puerta a olvidar el token en algún endpoint. Los interceptores de OkHttp centralizan la autenticación, el logging y cabeceras comunes en una tubería única por la que pasan todas las peticiones.

> **Modelo mental:** La cadena de interceptores (`Interceptor.Chain`) funciona como controles de seguridad en fila dentro de un aeropuerto: cada control recibe la petición, puede inspeccionarla o modificarla (creando una copia con `newBuilder()`) y llama a `chain.proceed(request)` para pasarla al siguiente control. El orden en la fila decide qué ve cada control.

#### Glosario del tema

- **Interceptor de aplicación (`addInterceptor`)**:
  - **Definición técnica:** Componente de OkHttp que intercepta cada llamada HTTP una sola vez a nivel de aplicación antes de que OkHttp gestione caché o redirecciones.
  - **En palabras sencillas:** Un filtro por el que pasa toda petición antes de salir y toda respuesta antes de volver a Retrofit.
  - **Ejemplo:** `val authInterceptor = okhttp3.Interceptor { chain -> chain.proceed(chain.request().newBuilder().addHeader("Authorization", "Bearer $token").build()) }`.
  - **Error típico:** Olvidar llamar a `chain.proceed(...)` o mutar cabeceras sin reconstruir la `Request` mediante `newBuilder().build()`.
- **`HttpLoggingInterceptor`**:
  - **Definición técnica:** Interceptor oficial de OkHttp que imprime en Logcat las líneas de petición/respuesta con niveles configurables (`NONE`, `BASIC`, `HEADERS`, `BODY`).
  - **En palabras sencillas:** La cámara de depuración que te muestra exactamente qué JSON y qué cabeceras viajaron por la red.
  - **Ejemplo:** `HttpLoggingInterceptor().apply { level = HttpLoggingInterceptor.Level.BODY }`.
  - **Error típico:** Dejar `Level.BODY` habilitado en builds de `release`, filtrando tokens `Authorization`, contraseñas y datos personales en Logcat, además de degradar el rendimiento en respuestas grandes.
- **Orden de registro en `OkHttpClient.Builder`**:
  - **Definición técnica:** Secuencia FIFO en que se ejecutan los interceptores en el viaje de ida (request) y orden inverso LIFO en el viaje de vuelta (response).
  - **En palabras sencillas:** Quien entra primero a la fila modifica la petición antes de que la vea el siguiente.
  - **Ejemplo:** `.addInterceptor(authInterceptor).addInterceptor(loggingInterceptor)` para que el log incluya el header `Authorization`.
  - **Error típico:** Registrar `loggingInterceptor` antes de `authInterceptor` y perder horas depurando por qué "el token no se está enviando", cuando sí se enviaba pero aún no existía al momento del log.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```
┌── addInterceptor(auth) PRIMERO ────────────────┐
│ request → [agrega header Authorization] → [logging]  │
│                                     log MUESTRA el header │
└─────────────────────────────────────────┘
┌── addInterceptor(logging) PRIMERO ─────────────┐
│ request → [logging] → [agrega header Authorization]  │
│         log NO muestra el header (aún no se agregó)      │
└─────────────────────────────────────────┘
```

Antes de escribir el interceptor, comprueba con `curl -v` cómo viaja el encabezado. Las líneas que empiezan con
`>` son lo que el cliente envía:

```bash
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
jwebserver -p 8000 -d "$PWD/api" &
sleep 1
curl -s -v -H "Authorization: Bearer token-123" http://localhost:8000/tareas 2>&1 | grep -i "^> authorization"
```

```text
> Authorization: Bearer token-123
```

Crea el archivo `app/src/main/kotlin/com/academia/android/ClienteHttpConInterceptores.kt`:

```kotlin
package com.academia.android

import okhttp3.OkHttpClient
import okhttp3.logging.HttpLoggingInterceptor

fun crearClienteHttp(token: String): OkHttpClient {
    val loggingInterceptor = HttpLoggingInterceptor().apply { level = HttpLoggingInterceptor.Level.BODY }
    val authInterceptor = okhttp3.Interceptor { chain ->
        chain.proceed(chain.request().newBuilder().addHeader("Authorization", "Bearer $token").build())
    }
    return OkHttpClient.Builder()
        .addInterceptor(authInterceptor)     // primero: agrega el header
        .addInterceptor(loggingInterceptor)  // segundo: loguea ya CON el header agregado
        .build()
}
```

```bash
kill %1 2>/dev/null || true
./gradlew :app:compileDebugKotlin
```

Con la app apuntando al servidor, `logcat` muestra en la línea `--> GET` el encabezado `Authorization`. Si inviertes
el orden de los dos `addInterceptor`, la petición sigue llevando el token, pero el log ya no lo muestra: el logging
corrió antes de que se agregara.

> **Trampa común:** Dejar `HttpLoggingInterceptor.Level.BODY` activo en builds de producción sin condicionarlo a `BuildConfig.DEBUG` (o sin usar `redactHeader("Authorization")`). Esto expone credenciales de usuarios en Logcat y puede causar `OutOfMemoryError` al descargar archivos grandes porque `Level.BODY` lee todo el cuerpo en memoria.

#### Ejercicio verificable 3
Si registras primero `loggingInterceptor` y después `authInterceptor` en `crearClienteHttp`, ¿recibe el servidor el encabezado `Authorization: Bearer ...`? ¿Y aparece ese encabezado en Logcat?

<details>
<summary>Ver solución comentada</summary>

El servidor **sí** recibe el encabezado `Authorization` porque `authInterceptor` se ejecuta antes de enviar la petición a la red. Sin embargo, Logcat **no** lo muestra porque `loggingInterceptor` se ejecutó antes en la cadena, cuando el header todavía no había sido agregado a la `Request`.

</details>

**Respuesta esperada:** El servidor sí recibe el encabezado `Authorization`, pero Logcat no lo muestra porque `loggingInterceptor` corrió antes que `authInterceptor`.

</details>

> **Hacia dónde vamos:** En el [Módulo 5: Room](/curso/android/5) continuarás dentro de tu misma carpeta viva `~/labs/android/aurora-android` (sin empezar en carpetas desconectadas) para avanzar hacia **Persistencia local con Room**.
