# Módulo 4: Networking con Retrofit/Ktor

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Networking con Retrofit/Ktor**, comprobando su comportamiento con pruebas reproducibles.

**Antes de empezar este módulo.** Con el catálogo del Módulo 0 (Tema 3), añade en `app/build.gradle.kts`:

En el `build.gradle.kts` de la raíz, `alias(libs.plugins.kotlin.serialization) apply false` (si no está). En `app/src/main/AndroidManifest.xml`, antes de `<application>`, declara `<uses-permission android:name="android.permission.INTERNET" />`. Como el servidor de prueba usa `http://` sin TLS y desde Android 9 el tráfico en texto plano está bloqueado por defecto, permítelo **solo en depuración** creando `app/src/debug/AndroidManifest.xml`:

Pulsa **Sync Now**. Sin estas dependencias, `import retrofit2.http.GET` no compila.

**`jwebserver` y `curl` en este módulo prueban el servidor, no tu app.** La evidencia de que Retrofit funciona es la **Verificación real en Android** del Tema 1: la app en el emulador llama al servidor y `logcat` muestra el resultado. Desde el emulador, tu ordenador no es `localhost` sino `10.0.2.2`.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Retrofit con coroutines**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Networking con Retrofit/Ktor**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Una aplicación Android responde a eventos del sistema con un **ciclo de vida estricto** (`onCreate`, `onStart`, `onResume`, `onPause`, `onStop`, `onDestroy`) donde el sistema operativo puede destruir y recrear pantallas ante rotaciones o falta de memoria. Separar la UI (Compose/Activity) del estado persistente (`ViewModel` + `StateFlow`) y ejecutar I/O fuera del hilo `Main` garantiza fluidez y estabilidad. En este módulo aplicas exactamente ese principio al trabajar con **Networking con Retrofit/Ktor**.

**Ficha conceptual (las 5 preguntas clave para Networking con Retrofit/Ktor):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Networking con Retrofit/Ktor** dentro de `android`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Networking con Retrofit/Ktor** en proyectos de android. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `android`. |
| **Por qué se aplica aquí** | Porque dominar **Networking con Retrofit/Ktor** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Networking con Retrofit/Ktor**. |


### Tema 1: Retrofit con coroutines · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Declarar un servicio HTTP con Retrofit utilizando funciones `suspend` y DTOs anotados con `@Serializable` de `kotlinx.serialization`.
- Configurar una instancia de `Retrofit` con convertidor JSON y dirección `10.0.2.2` para consumir un servidor local desde el emulador Android.
- Explicar por qué las funciones `suspend` eliminan el anidamiento de callbacks (`Call<T>.enqueue`) sin bloquear el hilo principal.

**Problema real:** En el Android clásico, encadenar dos llamadas HTTP con `Call<T>.enqueue` producía callbacks anidados difíciles de leer, cancelar y testear; además, ejecutar red en el hilo principal lanza `NetworkOnMainThreadException`. Retrofit con coroutines permite escribir código secuencial limpio que suspende la corrutina mientras espera la red y se cancela automáticamente con `viewModelScope`.

**Modelo mental:** Tu `interface ApiService` es un contrato declarativo: tú solo describes el verbo HTTP (`@GET("tareas")`) y el tipo de retorno (`List<TareaDTO>`). En tiempo de ejecución, Retrofit genera la implementación concreta, delega el transporte de bytes a OkHttp en un hilo de red y usa el convertidor (`kotlinx.serialization`) para transformar el JSON en objetos Kotlin.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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
printf '[{"id":"1","titulo":"Comprar leche"},{"id":"2","titulo":"Pagar el alquiler"}]
' > api/tareas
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

**Problema real:** Mostrar un genérico `"Ocurrió un error"` ante cualquier fallo impide que el usuario sepa si debe revisar su Wi-Fi, iniciar sesión de nuevo (401) o esperar a que el servidor se recupere (500). Además, atrapar `Exception` indiscriminadamente puede ocultar bugs de serialización o tragar `CancellationException`.

**Modelo mental:** Una llamada HTTP puede fallar en dos fronteras distintas: *antes de hablar con el servidor* (`IOException`: sin señal, DNS caído, timeout, servidor apagado) o *después de que el servidor contestó* (`HttpException`: la red funcionó, pero el servidor respondió 401, 404 o 500). Cada frontera exige una reacción distinta en la UI.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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
curl -s -o /dev/null -w "código HTTP con servidor activo: %{http_code}
" http://localhost:8000/tareas
kill %1 2>/dev/null || true
sleep 1
curl -s -o /dev/null -w "código con servidor detenido: %{http_code}
" --max-time 2 http://localhost:8000/tareas 2>&1 || echo "conexión falló (equivalente a IOException): sin respuesta del servidor"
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

**Problema real:** Agregar `@Header("Authorization")` manualmente en 40 métodos de `ApiService` duplica código y abre la puerta a olvidar el token en algún endpoint. Los interceptores de OkHttp centralizan la autenticación, el logging y cabeceras comunes en una tubería única por la que pasan todas las peticiones.

**Modelo mental:** La cadena de interceptores (`Interceptor.Chain`) funciona como controles de seguridad en fila dentro de un aeropuerto: cada control recibe la petición, puede inspeccionarla o modificarla (creando una copia con `newBuilder()`) y llama a `chain.proceed(request)` para pasarla al siguiente control. El orden en la fila decide qué ve cada control.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Trampa común:** Dejar `HttpLoggingInterceptor.Level.BODY` activo en builds de producción sin condicionarlo a `BuildConfig.DEBUG` (o sin usar `redactHeader("Authorization")`). Esto expone credenciales de usuarios en Logcat y puede causar `OutOfMemoryError` al descargar archivos grandes porque `Level.BODY` lee todo el cuerpo en memoria.

#### Ejercicio verificable 3
Si registras primero `loggingInterceptor` y después `authInterceptor` en `crearClienteHttp`, ¿recibe el servidor el encabezado `Authorization: Bearer ...`? ¿Y aparece ese encabezado en Logcat?

<details>
<summary>Ver solución comentada</summary>

El servidor **sí** recibe el encabezado `Authorization` porque `authInterceptor` se ejecuta antes de enviar la petición a la red. Sin embargo, Logcat **no** lo muestra porque `loggingInterceptor` se ejecutó antes en la cadena, cuando el header todavía no había sido agregado a la `Request`.

</details>

**Respuesta esperada:** El servidor sí recibe el encabezado `Authorization`, pero Logcat no lo muestra porque `loggingInterceptor` corrió antes que `authInterceptor`.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Retrofit con coroutines**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Networking con Retrofit/Ktor** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Una petición de red o consulta Room se ejecuta en el hilo principal (`Main`), congelando la UI y disparando un `NetworkOnMainThreadException` o ANR.

#### Procedimiento recomendado antes de programar (Networking con Retrofit/Ktor)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Networking con Retrofit/Ktor** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Networking con Retrofit/Ktor** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En desarrollo móvil, la UI declarativa reacciona a un estado inmutable expuesto por el ViewModel/Controller, ejecutando E/S fuera del hilo principal (coroutines/async-await) para mantener 60–120 fps sin bloquear la interfaz.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica ciclo de vida (rotación/background), manejo de estados *loading/error/data* y ausencia de fugas en el hilo UI.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Networking con Retrofit/Ktor** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Networking con Retrofit/Ktor** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Android moderno (Jetpack Compose + ViewModel), la UI observa un estado inmutable (`StateFlow`), las operaciones asíncronas corren en coroutines (`viewModelScope`) fuera del hilo principal y los eventos de UI suben unidireccionalmente.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica en unit test (`runTest`) o Compose UI Test que el estado inicial, transiciones y ciclo de vida (rotación) respondan sin fugas.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Networking con Retrofit/Ktor** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Networking con Retrofit/Ktor** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 3](/curso/android/3) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 5](/curso/android/5).
