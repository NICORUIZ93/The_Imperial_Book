# Módulo 7: Trabajo en segundo plano

> **Antes de empezar este módulo.** Con el catálogo del Módulo 0 (Tema 3), añade en `app/build.gradle.kts`, dentro de `dependencies { }`:
>
> 
>
> Pulsa **Sync Now**. Sin `work-runtime-ktx`, `import androidx.work.CoroutineWorker` no compila.

> **De dónde venimos:** En el [Módulo 6: Hilt](/curso/android/6) cerraste *Práctica verificable de Hilt*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/android/aurora-android` (proyecto **Aplicación del repartidor Android (aurora-android)**) para dar el siguiente paso lógico: **Trabajo en segundo plano**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/android/aurora-android`.

## Aprende construyendo

### Tema 1: CoroutineWorker y garantía de ejecución · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- implementar un `CoroutineWorker` con manejo seguro de cancelación y reintentos (`Result.success()`, `Result.retry()`);
- encolar trabajo único persistente con `enqueueUniqueWork` y políticas de conflicto como `ExistingWorkPolicy.KEEP`;
- probar la lógica de `doWork()` de forma aislada y rápida usando `TestListenableWorkerBuilder`.

> **Problema real:** Si lanzas la sincronización de datos pendientes dentro de `viewModelScope.launch`, en cuanto el usuario cierra la app o Android mata el proceso para liberar RAM, la corrutina se cancela a mitad de camino y los cambios locales nunca llegan al servidor.

> **Modelo mental:** WorkManager es una ventanilla de mensajería con registro en disco (base de datos interna respaldada por `JobScheduler`): aunque el proceso de tu app muera o el dispositivo se reinicie, el pedido queda anotado en el sistema y Android levantará tu `CoroutineWorker` en el momento seguro para completarlo.

#### Glosario del tema

**`CoroutineWorker`**
- **Definición técnica:** Subclase de `ListenableWorker` que expone `suspend fun doWork(): Result` ejecutándose por defecto en `Dispatchers.Default` con soporte integrado para cancelación cooperativa.
- **En palabras sencillas:** El trabajador en segundo plano preparado para corrutinas que hace una tarea suspendida y devuelve si tuvo éxito, falló o debe reintentarse.
- **Ejemplo:** `class SincronizarWorker(context: Context, params: WorkerParameters) : CoroutineWorker(context, params)`.
- **Error típico:** Bloquear el hilo innecesariamente con `runBlocking` dentro de `doWork()` cuando el método ya es `suspend`.

**`CancellationException`**
- **Definición técnica:** Excepción de `kotlinx.coroutines` lanzada cuando WorkManager o el sistema cancelan un trabajo activo (por ejemplo, al perderse una constraint o vencerse la ventana de ejecución).
- **En palabras sencillas:** La señal ordenada de «detente ya» que envía el sistema cuando ya no debes seguir trabajando.
- **Ejemplo:** `catch (e: CancellationException) { throw e }` antes de `catch (e: Exception) { Result.retry() }`.
- **Error típico:** Capturar `Exception` genérica incluyendo `CancellationException` y devolver `Result.retry()`, impidiendo que la corrutina se cancele limpiamente.

**`enqueueUniqueWork`**
- **Definición técnica:** Método de `WorkManager` que encola un `OneTimeWorkRequest` asociado a un nombre único y a una `ExistingWorkPolicy` (`KEEP`, `REPLACE`, `APPEND`) para evitar duplicados concurrentes.
- **En palabras sencillas:** Asegurar que, si el usuario pulsa sincronizar cinco veces seguidas, no se apilen cinco trabajos idénticos sino que se respete el que ya está en cola.
- **Ejemplo:** `WorkManager.getInstance(this).enqueueUniqueWork("sincronizar", ExistingWorkPolicy.KEEP, solicitud)`.
- **Error típico:** Usar `enqueue()` repetidamente sin nombre único, disparando múltiples sincronizaciones simultáneas contra la API y la base de datos.

#### CÓMO FUNCIONA

WorkManager persiste la solicitud y sus `Constraints` en su base de datos local antes de delegar la programación a `JobScheduler`. Cuando las condiciones se cumplen, instancia `SincronizarWorker` y llama a `doWork()`. Si `doWork()` devuelve `Result.retry()`, aplica un backoff exponencial; si el sistema lo cancela, relanzar `CancellationException` permite que el ciclo de vida del worker cierre recursos correctamente.

```mermaid
flowchart LR
  App["App encola WorkRequest"] --> DB["WorkManager DB + JobScheduler"]
  DB -->|"Proceso muere o reinicia"| Surv["Sobrevive en almacenamiento del sistema"]
  Surv -->|"Condiciones listas"| W["CoroutineWorker.doWork()"]
  W -->|"Éxito / Error transitorio"| Res["Result.success() / Result.retry()"]
```

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

#### Preparación del módulo en tu carpeta viva

```kotlin
> implementation(libs.androidx.work.runtime.ktx)
> androidTestImplementation(libs.androidx.work.testing)
> androidTestImplementation(libs.kotlinx.coroutines.test)
>
```

```
┌── viewModelScope.launch { sincronizar() } ────┐
│ se CANCELA si el ViewModel se destruye              │
│ (usuario cierra la app antes de completarse)           │
└─────────────────────────────────────────┘
┌── WorkManager.enqueue(CoroutineWorker) ───────┐
│ PERSISTE independientemente del proceso                │
│ (garantiza ejecución eventual, incluso reiniciando)       │
└─────────────────────────────────────────┘
```

```bash
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
mkdir -p app/src/main/kotlin/com/academia/android
```

Crea el archivo `app/src/main/kotlin/com/academia/android/SincronizarWorker.kt`:

```kotlin
package com.academia.android

import android.content.Context
import androidx.work.CoroutineWorker
import androidx.work.WorkerParameters
import kotlin.coroutines.cancellation.CancellationException

class SincronizarWorker(
    context: Context,
    params: WorkerParameters
) : CoroutineWorker(context, params) {
    override suspend fun doWork(): Result {
        return try {
            // repositorio.sincronizar() -- Módulo 5/6
            Result.success()
        } catch (e: CancellationException) {
            throw e   // WorkManager canceló el trabajo: no lo conviertas en un reintento
        } catch (e: Exception) {
            Result.retry()
        }
    }
}
```

```bash
./gradlew :app:compileDebugKotlin
```

```kotlin
package com.academia.android

import android.content.Context
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.work.ListenableWorker
import androidx.work.testing.TestListenableWorkerBuilder
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Test
import org.junit.runner.RunWith

@RunWith(AndroidJUnit4::class)
class SincronizarWorkerTest {
    @Test
    fun sincronizarDevuelveSuccess() = runTest {
        val context = ApplicationProvider.getApplicationContext<Context>()
        val worker = TestListenableWorkerBuilder<SincronizarWorker>(context).build()
        assertEquals(ListenableWorker.Result.success(), worker.doWork())
    }
}
```

```kotlin
val solicitud = OneTimeWorkRequestBuilder<SincronizarWorker>()
    .setConstraints(Constraints.Builder().setRequiresCharging(true).build())
    .build()
WorkManager.getInstance(this).enqueueUniqueWork("sincronizar", ExistingWorkPolicy.KEEP, solicitud)
```

```bash
adb shell dumpsys battery unplug          # el emulador deja de "cargar"
adb shell am kill com.academia.android
adb shell dumpsys jobscheduler | grep "com.academia.android"
adb shell dumpsys battery reset           # restaura el estado real de la batería
```

> **Trampa común:** Atrapar `CancellationException` dentro de un `catch (e: Exception)` genérico y retornar `Result.retry()` sabotea la cancelación cooperativa de Kotlin y hace que WorkManager vuelva a programar un trabajo que el sistema pidió detener.

#### Ejercicio verificable 1
Avanzado. En `SincronizarWorker.doWork()`, ¿por qué existe un bloque `catch (e: CancellationException) { throw e }` separado justo antes de `catch (e: Exception) { Result.retry() }`?

<details>
<summary>Ver solución comentada</summary>

En Kotlin, `CancellationException` hereda de `IllegalStateException` (que hereda de `Exception`). Si no se captura y relanza explícitamente antes del `catch (e: Exception)`, una cancelación iniciada por WorkManager quedaría oculta y convertida en `Result.retry()`, rompiendo la cancelación estructurada.

</details>

**Respuesta esperada:** Porque `CancellationException` es subclase de `Exception`; hay que relanzarla para respetar la cancelación de WorkManager y no convertirla erróneamente en `Result.retry()`.

</details>

### Tema 2: Constraints y trabajo periódico · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- combinar `Constraints` de red y batería para proteger los recursos del dispositivo;
- configurar un `PeriodicWorkRequestBuilder` respetando el intervalo mínimo de 15 minutos;
- explicar cómo el agrupamiento de trabajos y el ahorro de batería (Doze) afectan la puntualidad de la ejecución.

> **Problema real:** Una app intenta sincronizar archivos grandes cada 2 minutos sin verificar la red ni la batería. El resultado es un drenaje rápido de batería, consumo inesperado de datos móviles del usuario y restricciones severas por parte de Android (App Standby Buckets / Doze mode).

> **Modelo mental:** WorkManager no es un despertador exacto (`AlarmManager`), sino un gestor de mantenimiento oportunista: tú declaras los requisitos mínimos (`Constraints`) y el periodo mínimo (15 minutos o más), y el sistema agrupa tu tarea con las de otras apps en ventanas de mantenimiento para encender la radio y la CPU el menor número de veces posible.

#### Glosario del tema

**`Constraints`**
- **Definición técnica:** Conjunto inmutable de requisitos del sistema (`NetworkType`, batería no baja, carga, almacenamiento, reposo) que deben cumplirse simultáneamente antes de ejecutar un `WorkRequest`.
- **En palabras sencillas:** La lista de condiciones previas que debe cumplir el teléfono para dar luz verde al worker.
- **Ejemplo:** `Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).setRequiresBatteryNotLow(true).build()`.
- **Error típico:** Usar `NetworkType.CONNECTED` pensando que restringe a Wi-Fi (para Wi-Fi/red sin medición se usa `NetworkType.UNMETERED`).

**`PeriodicWorkRequestBuilder`**
- **Definición técnica:** Constructor de WorkManager para tareas recurrentes cuyo intervalo mínimo permitido por la plataforma es de 15 minutos (`PeriodicWorkRequest.MIN_PERIODIC_INTERVAL_MILLIS`).
- **En palabras sencillas:** El planificador para tareas repetitivas periódicas (como respaldos o sincronización en segundo plano) con ritmo aproximado, nunca al segundo exacto.
- **Ejemplo:** `PeriodicWorkRequestBuilder<SincronizarWorker>(15, TimeUnit.MINUTES).setConstraints(constraints).build()`.
- **Error típico:** Pasar `5, TimeUnit.MINUTES` esperando ejecuciones cada 5 minutos; WorkManager lo ajusta internamente a 15 minutos sin lanzar excepción.

#### CÓMO FUNCIONA

Todas las restricciones añadidas al `Constraints.Builder` actúan con lógica `AND`: basta que falte una (por ejemplo, batería baja o sin conexión) para que `JobScheduler` mantenga la tarea diferida. Si durante la ejecución una restricción deja de cumplirse, WorkManager cancela el worker automáticamente y lo reintenta cuando vuelvan las condiciones.

#### LA ANALOGÍA
**Conceptos clave:** ejecución condicionada al cumplimiento de requisitos del sistema, no inmediata.

Las constraints declaran condiciones del sistema que deben cumplirse antes de ejecutar el trabajo encolado: `setRequiredNetworkType(NetworkType.CONNECTED)` retrasa la ejecución hasta que haya conexión, y `setRequiresBatteryNotLow(true)` la retrasa mientras la batería esté crítica. Quince minutos es el intervalo mínimo que Android permite para `PeriodicWorkRequestBuilder`; el sistema no garantiza una ejecución exacta cada quince minutos, solo "aproximadamente" esa periodicidad, agrupando trabajos de distintas apps para minimizar cuántas veces el dispositivo debe "despertar".

**Analogía:** las constraints son como las condiciones que un servicio de entrega a domicilio impone antes de salir a repartir (solo si hay suficiente combustible, solo en horario diurno), retrasando la entrega hasta que se cumplan, en vez de arriesgarse a quedar varado a mitad de camino.

**Diagrama:**

```
┌── Constraints ─────────────────────────────┐
│  setRequiredNetworkType(CONNECTED)              │
│  setRequiresBatteryNotLow(true)                    │
└──────────┬─────────────────────────────┘
           │ AMBAS deben cumplirse
           ▼
┌── PeriodicWorkRequestBuilder(15, MINUTES) ──┐
│  mínimo permitido; "aproximadamente" cada 15m    │
└───────────────────────────────────────┘
```

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```
┌── Constraints ─────────────────────────────┐
│  setRequiredNetworkType(CONNECTED)              │
│  setRequiresBatteryNotLow(true)                    │
└──────────┬─────────────────────────────┘
           │ AMBAS deben cumplirse
           ▼
┌── PeriodicWorkRequestBuilder(15, MINUTES) ──┐
│  mínimo permitido; "aproximadamente" cada 15m    │
└───────────────────────────────────────┘
```

```bash
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
mkdir -p app/src/main/kotlin/com/academia/android
```

Crea el archivo `app/src/main/kotlin/com/academia/android/ConstraintsSincronizacion.kt`:

```kotlin
package com.academia.android

import androidx.work.Constraints
import androidx.work.NetworkType
import androidx.work.PeriodicWorkRequestBuilder
import java.util.concurrent.TimeUnit

fun crearSolicitudPeriodica(): androidx.work.PeriodicWorkRequest {
    val constraints = Constraints.Builder()
        .setRequiredNetworkType(NetworkType.CONNECTED)
        .setRequiresBatteryNotLow(true)
        .build()

    return PeriodicWorkRequestBuilder<SincronizarWorker>(15, TimeUnit.MINUTES)
        .setConstraints(constraints)
        .build()
}
```

```bash
./gradlew :app:compileDebugKotlin
```

> **Trampa común:** Usar `NetworkType.CONNECTED` creyendo que evita el consumo de datos móviles (acepta 4G/5G y Wi-Fi; para evitar tarifas medidas usa `NetworkType.UNMETERED`), o esperar que `PeriodicWorkRequestBuilder(15, TimeUnit.MINUTES)` dispare exactamente en el minuto 15:00 bajo Doze mode.

#### Ejercicio verificable 2
Avanzado. Configuras un `PeriodicWorkRequestBuilder<SincronizarWorker>(5, TimeUnit.MINUTES)` con `NetworkType.CONNECTED` y `setRequiresBatteryNotLow(true)`. ¿Cada cuánto tiempo mínimo se ejecutará en realidad y qué ocurre si solo falta una de las dos constraints?

<details>
<summary>Ver solución comentada</summary>

WorkManager impone un mínimo de 15 minutos (`PeriodicWorkRequest.MIN_PERIODIC_INTERVAL_MILLIS`), por lo que el intervalo de 5 minutos se ajusta silenciosamente a 15 minutos aproximados. Además, todas las `Constraints` deben cumplirse al mismo tiempo: si hay conexión pero la batería está baja, la ejecución queda pospuesta.

</details>

**Respuesta esperada:** Mínimo aproximadamente cada 15 minutos (WorkManager eleva los 5 min al mínimo permitido) y no se ejecuta hasta que se cumplan ambas constraints a la vez.

</details>

### Tema 3: Notificaciones desde background work · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- construir y emitir una notificación local desde `doWork()` usando `NotificationCompat` y `NotificationManagerCompat`;
- verificar desde `adb shell dumpsys jobscheduler` que el trabajo encolado persiste incluso tras matar el proceso de la app;
- identificar los requisitos de plataforma (`NotificationChannel` y permiso `POST_NOTIFICATIONS`) para que la notificación sea visible.

> **Problema real:** Una sincronización larga termina bien en segundo plano, pero el usuario nunca se entera de que sus facturas o mensajes ya están descargados. O peor: el desarrollador emite la notificación desde `doWork()` sin crear el `NotificationChannel` en Android 8+ o sin solicitar `POST_NOTIFICATIONS` en Android 13+, y la notificación desaparece sin error en consola.

> **Modelo mental:** Un `CoroutineWorker` no tiene ventana ni UI propia: su única vía directa para avisar al usuario fuera de la app es publicar un mensaje en el buzón del sistema operativo (`NotificationManagerCompat`), identificado por un canal registrado (`NotificationChannel`) y un ID numérico.

#### Glosario del tema

**`NotificationCompat.Builder`**
- **Definición técnica:** Constructor de AndroidX que permite definir título, texto, ícono pequeño (`setSmallIcon`) y prioridad de una notificación manteniendo compatibilidad entre versiones de API.
- **En palabras sencillas:** El formulario para armar una tarjeta de aviso antes de enviarla al sistema de notificaciones.
- **Ejemplo:** `NotificationCompat.Builder(contexto, "canal_sincronizacion").setContentTitle("Sincronización completada").build()`.
- **Error típico:** Omitir `setSmallIcon(...)` en una notificación real de producción (en tiempo de ejecución Android exige un ícono válido o lanza `IllegalArgumentException` al mostrarla).

**`NotificationManagerCompat`**
- **Definición técnica:** Envoltorio compatible de AndroidX sobre `NotificationManager` del sistema para publicar (`notify`), actualizar o cancelar notificaciones desde cualquier `Context`.
- **En palabras sencillas:** El cartero oficial que entrega la notificación construida en la barra de estado del dispositivo.
- **Ejemplo:** `NotificationManagerCompat.from(contexto).notify(1, notificacion)`.
- **Error típico:** Llamar a `notify()` sin comprobar permiso `POST_NOTIFICATIONS` en Android 13+ (API 33+) o sin haber creado previamente el `NotificationChannel` en API 26+.

#### CÓMO FUNCIONA

Cuando `SincronizarWorkerConNotificacion` completa la sincronización dentro de `doWork()`, construye la notificación asociándola al ID del canal `"canal_sincronizacion"` y la entrega con `NotificationManagerCompat.from(contexto).notify(1, notificacion)`. En Android 8.0+ el canal debe registrarse previamente (por ejemplo, al iniciar `Application`), y en Android 13+ el usuario debe haber concedido `POST_NOTIFICATIONS`.

#### LA ANALOGÍA
**Conceptos clave:** comunicar al usuario un resultado ocurrido fuera de su interacción directa.

Disparar una notificación local desde dentro de `doWork()` al completar la sincronización comunica al usuario que ocurrió algo relevante mientras la app no estaba en primer plano, sin requerir que la abra activamente. Verificar con `adb shell dumpsys jobscheduler` que el trabajo periódico persiste correctamente incluso después de cerrar la app confirma en la práctica la garantía descrita en el Tema 1: la solicitud vive en almacenamiento del sistema gestionado por WorkManager, independiente del proceso que la encoló.

**Analogía:** una notificación desde background work es como un mensaje de texto automático que confirma la entrega de un paquete, enviado independientemente de si el destinatario está revisando activamente el estado del envío, permitiéndole enterarse del resultado sin consultar manualmente.

**Diagrama:**

```
┌── CoroutineWorker.doWork() completa exitosamente ──┐
└──────────┬───────────────────────────────┘
           │
           ▼
┌── NotificationManagerCompat.notify(...) ───────────┐
│ el usuario ve la notificación SIN haber abierto la app  │
└───────────────────────────────────────────────┘
```

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```
┌── CoroutineWorker.doWork() completa exitosamente ──┐
└──────────┬───────────────────────────────┘
           │
           ▼
┌── NotificationManagerCompat.notify(...) ───────────┐
│ el usuario ve la notificación SIN haber abierto la app  │
└───────────────────────────────────────────────┘
```

```bash
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
mkdir -p app/src/main/kotlin/com/academia/android
```

Crea el archivo `app/src/main/kotlin/com/academia/android/SincronizarWorkerConNotificacion.kt`:

```kotlin
package com.academia.android

import android.content.Context
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.work.CoroutineWorker
import kotlin.coroutines.cancellation.CancellationException
import androidx.work.WorkerParameters

class SincronizarWorkerConNotificacion(
    private val contexto: Context,
    params: WorkerParameters
) : CoroutineWorker(contexto, params) {
    override suspend fun doWork(): Result {
        return try {
            // repositorio.sincronizar() -- Módulo 5/6
            val notificacion = NotificationCompat.Builder(contexto, "canal_sincronizacion")
                .setContentTitle("Sincronización completada")
                .build()
            NotificationManagerCompat.from(contexto).notify(1, notificacion)
            Result.success()
        } catch (e: CancellationException) {
            throw e   // WorkManager canceló el trabajo: no lo conviertas en un reintento
        } catch (e: Exception) {
            Result.retry()
        }
    }
}
```

```bash
./gradlew :app:compileDebugKotlin
```

> **Trampa común:** Usar `"canal_sincronizacion"` en `NotificationCompat.Builder` sin haber creado ese `NotificationChannel` en Android 8+ (API 26+), olvidar `.setSmallIcon(...)` en runtime, o no pedir `POST_NOTIFICATIONS` en Android 13+ (API 33+) hace que la notificación nunca aparezca en pantalla aunque `doWork()` devuelva `Result.success()`.

#### Ejercicio verificable 3
Avanzado. Tu `SincronizarWorkerConNotificacion` compila y devuelve `Result.success()`, pero al ejecutarse en un dispositivo con Android 14 no muestra ninguna notificación. Menciona dos causas habituales a nivel de configuración o plataforma Android.

<details>
<summary>Ver solución comentada</summary>

En Android 8+ (API 26+), si el `NotificationChannel` con ID `"canal_sincronizacion"` no fue registrado previamente en `NotificationManager`, el sistema descarta la notificación. Además, desde Android 13 (API 33+) es obligatorio contar con el permiso en tiempo de ejecución `POST_NOTIFICATIONS`, y la notificación real requiere `setSmallIcon(...)` configurado.

</details>

**Respuesta esperada:** No haber creado el `NotificationChannel` `"canal_sincronizacion"` (API 26+) o no tener concedido el permiso `POST_NOTIFICATIONS` (API 33+), además de requerir `setSmallIcon(...)` en la notificación.

</details>

> **Hacia dónde vamos:** En el [Módulo 8: Android como plataforma](/curso/android/8) continuarás dentro de tu misma carpeta viva `~/labs/android/aurora-android` (sin empezar en carpetas desconectadas) para avanzar hacia **Android como plataforma — Intents, broadcasts, servicios y content providers**.
