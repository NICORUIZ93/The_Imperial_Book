# Módulo 8: Android como plataforma — Intents, broadcasts, servicios y content providers

> **Dependencias de este módulo** (catálogo del Módulo 0, Tema 3; cada tema crea su proyecto nuevo, así que copia en su `gradle/libs.versions.toml` las líneas que use). Tema 3 y Tema 6: `implementation(libs.play.services.location)`. Tema 5: `implementation(libs.maps.compose)` y el plugin `alias(libs.plugins.secrets)` (raíz con `apply false`). Tema 7: `implementation(libs.androidx.camera.camera2)`, `implementation(libs.androidx.camera.lifecycle)`, `implementation(libs.androidx.camera.view)`, `implementation(libs.androidx.camera.mlkit.vision)` e `implementation(libs.mlkit.barcode.scanning)`. Todas van dentro de `dependencies { }` de `app/build.gradle.kts`.

> **De dónde venimos:** En el [Módulo 7: Background work](/curso/android/7) cerraste *Práctica verificable de Background work*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/android/aurora-android` (proyecto **Aplicación del repartidor Android (aurora-android)**) para dar el siguiente paso lógico: **Android como plataforma — Intents, broadcasts, servicios y content providers**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/android/aurora-android`.

## Aprende construyendo

### Tema 1: Intents implícitos y Activity Result API · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Delegar acciones a otras apps (compartir texto, abrir navegación con URI `geo:`) mediante **Intents implícitos** y `Intent.createChooser`.
- Recibir resultados de otra app en Jetpack Compose usando la **Activity Result API** (`rememberLauncherForActivityResult` y `ActivityResultContracts`).
- Manejar de forma segura la ausencia de apps compatibles capturando `ActivityNotFoundException` y entendiendo el rol de `<queries>` desde Android 11.

> **Problema real:** Un repartidor pulsa "Navegar" en un dispositivo de empresa sin Google Maps instalado y la app crashea inmediatamente con `ActivityNotFoundException`; o bien la app intenta llamar por teléfono usando `ACTION_CALL` sin permiso en lugar de `ACTION_DIAL`, provocando un `SecurityException`.

> **Modelo mental:** Un Intent explícito señala una clase exacta dentro de tu propia app; un Intent implícito publica una intención abstracta (`acción + datos/MIME`) al sistema Android para que busque qué app instalada sabe cumplirla. Con `rememberLauncherForActivityResult`, esa delegación devuelve un resultado tipado directamente a tu composable sin depender del obsoleto `onActivityResult`.

#### LA ANALOGÍA
Un **Intent explícito** nombra la clase destino (`Intent(context, OtraActivity::class.java)`); un **Intent implícito** describe una **acción** (`ACTION_SEND`, `ACTION_VIEW`) y unos datos o tipo MIME, y el sistema busca las apps que la declaran en su `intent-filter`. `createChooser` muestra el selector. Si nadie puede resolverlo, `startActivity` lanza `ActivityNotFoundException`. La **Activity Result API** (`rememberLauncherForActivityResult` con un contrato como `PickContact` o `TakePicture`) reemplaza a `onActivityResult` y entrega el resultado en un callback. Desde Android 11, para *consultar* qué apps existen debes declararlo en `<queries>` del manifiesto.

**Analogía:** el Intent explícito es llamar a una persona por su nombre; el implícito es gritar en la oficina "¿quién sabe traducir del inglés?" y dejar que conteste quien pueda.

**Diagrama:**

```mermaid
flowchart LR
    A[App del repartidor] -- ACTION_SEND --> S{Sistema Android}
    S --> W[WhatsApp]
    S --> G[Gmail]
    A -- ACTION_VIEW geo: --> S
    S --> M[App de mapas]
```

**¿Por qué es importante?** porque los Intents son el mecanismo con el que Android integra apps, y manejar mal su resolución es una causa común de cierres inesperados.
**Fuente oficial:** [Android: Intents and intent filters](https://developer.android.com/guide/components/intents-filters), [Android: Get a result from an activity](https://developer.android.com/training/basics/intents/result).
**Conceptos clave:** Intent explícito e implícito, acción, tipo MIME, `intent-filter`, `createChooser`, `ActivityNotFoundException`, Activity Result API, `<queries>`.
**Cuándo no usarlo:** para navegar entre pantallas de tu propia app usa Navigation Compose (Módulo 3), no Intents.

**Transferencia al proyecto integrador «Aplicación del repartidor Android»:** agrega en el detalle de cada entrega los botones de compartir seguimiento, navegar y llamar al destinatario.
Como **siguiente** paso, aplica lo aprendido en el proyecto integrador del track y compara el resultado con lo que esperabas.
**Errores comunes:** lanzar un Intent implícito sin envolver `startActivity` en `try/catch`, asumiendo que siempre habrá una app que lo resuelva —en un emulador AOSP sin Google Play ese error cierra la app igual que en el Paso 4—, y usar `ACTION_CALL` en vez de `ACTION_DIAL` olvidando que el primero exige el permiso `CALL_PHONE` en tiempo de ejecución.

#### CÓMO FUNCIONA
`compartirGuia` crea un `Intent(ACTION_SEND)` de tipo `text/plain` envuelto en `Intent.createChooser` para que el usuario elija la app destinataria; `navegarA` construye una URI `geo:0,0?q=...` codificada con `Uri.encode` dentro de un bloque `try/catch (ActivityNotFoundException)`; y `AccionesEntrega` registra `ActivityResultContracts.PickContact()` con `rememberLauncherForActivityResult` para recibir la URI del contacto seleccionado en un callback tipado.

#### Glosario del tema

- **Intent implícito**
  - **Definición técnica:** Mensaje del sistema Android que declara una acción (`ACTION_SEND`, `ACTION_VIEW`) junto a una URI o tipo MIME sin nombrar un componente concreto, dejando la resolución a los `intent-filter` instalados.
  - **En palabras sencillas:** Pedirle a Android "necesito alguien que sepa abrir un mapa o compartir texto" sin acoplarte a una app específica.
  - **Ejemplo:** `Intent(Intent.ACTION_VIEW, Uri.parse("geo:0,0?q=" + Uri.encode(direccion)))`.
  - **Error típico:** Llamar a `startActivity` sin `try/catch (ActivityNotFoundException)` asumiendo que todo dispositivo tiene Maps o un cliente de correo instalado.

- **Activity Result API (`rememberLauncherForActivityResult`)**
  - **Definición técnica:** API moderna de AndroidX que asocia un contrato tipado (`ActivityResultContract<I, O>`) a un callback persistente ante cambios de configuración, reemplazando `startActivityForResult`/`onActivityResult`.
  - **En palabras sencillas:** La forma limpia y tipada de lanzar otra pantalla del sistema y recibir su respuesta dentro de Compose.
  - **Ejemplo:** `val elegirContacto = rememberLauncherForActivityResult(ActivityResultContracts.PickContact()) { uri -> ... }`.
  - **Error típico:** Llamar a `elegirContacto.launch(...)` directamente durante la composición en vez de hacerlo dentro de un `onClick` o `LaunchedEffect`.

- **Visibilidad de paquetes (`<queries>`)**
  - **Definición técnica:** Elemento de `AndroidManifest.xml` introducido en Android 11 (API 30) que declara explícitamente qué intents o paquetes puede consultar tu app mediante `resolveActivity` o `PackageManager`.
  - **En palabras sencillas:** La lista blanca que le dice a Android qué apps externas necesitas consultar antes de intentar abrirlas.
  - **Ejemplo:** Declarar un `<intent>` con `ACTION_VIEW` y esquema `geo` dentro de `<queries>` si necesitas consultar `resolveActivity`.
  - **Error típico:** Comprobar `intent.resolveActivity(packageManager) != null` en Android 11+ sin declarar `<queries>`, obteniendo `null` falsamente aunque la app sí esté instalada.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```bash
mkdir android-plataforma-tema1 && cd android-plataforma-tema1
# En Android Studio: File ▸ New ▸ New Project ▸ Empty Activity, nombre Repartidor,
# paquete com.rutaflow.repartidor; en «Save location» elige esta misma carpeta
# (android-plataforma-tema1), para que settings.gradle.kts quede aquí
```

```kotlin
package com.rutaflow.repartidor

import android.content.ActivityNotFoundException
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.util.Log
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.Column
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.*

private const val TAG = "RutaFlow"

// Intent implícito: describe QUÉ quieres hacer; el sistema elige la app que lo resuelve
fun compartirGuia(context: Context, guia: String) {
    val enviar = Intent(Intent.ACTION_SEND).apply {
        type = "text/plain"
        putExtra(Intent.EXTRA_TEXT, "Sigue tu envío $guia en https://rutaflow.co/s/$guia")
    }
    context.startActivity(Intent.createChooser(enviar, "Compartir guía"))
}

fun navegarA(context: Context, direccion: String) {
    val uri = Uri.parse("geo:0,0?q=" + Uri.encode(direccion))
    try {
        context.startActivity(Intent(Intent.ACTION_VIEW, uri))
    } catch (e: ActivityNotFoundException) {
        Log.w(TAG, "No hay app de mapas instalada para $uri")
    }
}

@Composable
fun AccionesEntrega(guia: String, direccion: String, context: Context) {
    var contacto by remember { mutableStateOf<String?>(null) }
    // Activity Result API: lanzar otra app y recibir su resultado sin onActivityResult
    val elegirContacto = rememberLauncherForActivityResult(ActivityResultContracts.PickContact()) { uri ->
        contacto = uri?.lastPathSegment
        Log.i(TAG, "Contacto elegido: $uri")
    }
    Column {
        Button(onClick = { compartirGuia(context, guia) }) { Text("Compartir guía") }
        Button(onClick = { navegarA(context, direccion) }) { Text("Navegar") }
        Button(onClick = { elegirContacto.launch(null) }) { Text("Elegir contacto") }
        contacto?.let { Text("Contacto: $it") }
    }
}
```

```bash
./gradlew installDebug
adb shell am start -n com.rutaflow.repartidor/.MainActivity
adb logcat -s RutaFlow
```

```text
(logcat, al elegir un contacto)
I RutaFlow: Contacto elegido: content://com.android.contacts/contacts/lookup/.../1
```

> **Trampa común:** Usar `Intent.ACTION_CALL` en vez de `Intent.ACTION_DIAL` para llamar al destinatario de una entrega exige solicitar el permiso peligroso `CALL_PHONE` en tiempo de ejecución; `ACTION_DIAL` abre el marcador con el número precargado sin requerir ningún permiso y deja al usuario confirmar la llamada.

#### Ejercicio verificable 1
En `navegarA(context, direccion)`, si ejecutas la app en un emulador AOSP mínimo sin ninguna app de mapas instalada y pulsas "Navegar", ¿qué ocurre exactamente en tiempo de ejecución gracias al bloque `try/catch`? ¿Y por qué es necesario `Uri.encode(direccion)` al construir la URI `geo:0,0?q=...`?

<details>
<summary>Ver solución comentada</summary>

Al no existir ninguna app con `intent-filter` para el esquema `geo:`, `context.startActivity(...)` lanza `ActivityNotFoundException`, que el bloque `catch` captura registrando la advertencia en Logcat (`Log.w`) sin cerrar la app. `Uri.encode(direccion)` escapa espacios, `#` y caracteres especiales (como `"Calle 26 #10-20"`) para evitar que rompan la sintaxis de la URI.

</details>

**Respuesta esperada:** La app captura `ActivityNotFoundException` y registra una advertencia en Logcat sin crashear; `Uri.encode` escapa espacios y símbolos como `#` para que la consulta `geo:` sea válida.

</details>

### Tema 2: BroadcastReceiver: reaccionar a eventos del sistema · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Registrar y desregistrar un `BroadcastReceiver` dinámico atado al ciclo de vida de un composable mediante `DisposableEffect`.
- Declarar explícitamente la visibilidad del receptor con `ContextCompat.RECEIVER_NOT_EXPORTED` cumpliendo los requisitos obligatorios de Android 14+.
- Simular eventos del sistema de batería y energía con `adb shell dumpsys battery` para verificar la reacción de la app en tiempo real.

> **Problema real:** Una app de reparto registra un `BroadcastReceiver` para reaccionar a batería baja y reducir la frecuencia de GPS, pero olvida llamar a `unregisterReceiver` al salir de la pantalla o no especifica `RECEIVER_NOT_EXPORTED`. En Android 14+ la app crashea inmediatamente al registrar el receptor con `SecurityException`, y en versiones previas filtra el contexto de la Activity.

> **Modelo mental:** Un `BroadcastReceiver` dinámico es un buzón temporal que abres mientras tu pantalla está viva (`DisposableEffect`) y cierras en `onDispose`. Android 14 obliga a indicar si ese buzón solo escucha al sistema/tu app (`RECEIVER_NOT_EXPORTED`) o también a otras apps (`RECEIVER_EXPORTED`), evitando ataques de inyección de broadcasts.

#### CÓMO FUNCIONA
```mermaid
sequenceDiagram
    participant S as Sistema
    participant R as EnergiaReceiver
    participant U as EstadoEnergia
    U->>S: registerReceiver al entrar
    S->>R: ACTION_POWER_CONNECTED
    R->>U: estado = cargando
    U->>S: unregisterReceiver al salir
```

1. **Registro ligado al ciclo de vida:** Al entrar a la pantalla (por ejemplo dentro de `DisposableEffect`), `EstadoEnergia` registra `EnergiaReceiver` en el sistema con `ContextCompat.registerReceiver` y la bandera `RECEIVER_NOT_EXPORTED` exigida desde Android 14.
2. **Entrega reactiva del evento del sistema:** Cuando el dispositivo se conecta al cargador, Android despacha `ACTION_POWER_CONNECTED` a `onReceive`, que actualiza el estado en memoria (`cargando`) sin ejecutar operaciones bloqueantes en el hilo principal.
3. **Desregistro garantizado al salir:** En `onDispose`, la pantalla invoca `unregisterReceiver`; si omites este paso, el sistema retiene referencias al receptor y al contexto provocando fugas de memoria o entregas sobre una UI destruida.

#### Glosario del tema

- **`BroadcastReceiver` dinámico**
  - **Definición técnica:** Receptor registrado en tiempo de ejecución con `ContextCompat.registerReceiver` y un `IntentFilter` que solo recibe eventos mientras el contexto que lo registró siga activo.
  - **En palabras sencillas:** Un oyente de avisos del sistema que enciendes al abrir la pantalla y apagas al cerrarla.
  - **Ejemplo:** `EnergiaReceiver` escuchando `ACTION_POWER_CONNECTED`, `ACTION_POWER_DISCONNECTED` y `ACTION_BATTERY_LOW`.
  - **Error típico:** Ejecutar trabajo largo (red o base de datos) dentro de `onReceive`, que corre en el hilo principal y provoca ANR si supera unos segundos.

- **`RECEIVER_NOT_EXPORTED` vs `RECEIVER_EXPORTED`**
  - **Definición técnica:** Bandera obligatoria desde Android 14 (API 34) para receptores dinámicos que controla si otras aplicaciones pueden enviar broadcasts hacia ese receptor (los broadcasts protegidos del sistema siempre se entregan aunque sea `NOT_EXPORTED`).
  - **En palabras sencillas:** Cerrar la puerta a broadcasts de otras apps desconocidas mientras sigues recibiendo los avisos oficiales de Android.
  - **Ejemplo:** `ContextCompat.registerReceiver(context, receiver, filtro, ContextCompat.RECEIVER_NOT_EXPORTED)`.
  - **Error típico:** Usar `RECEIVER_EXPORTED` sin necesidad o llamar a `context.registerReceiver` sin bandera en `targetSdk 34+`, causando `SecurityException`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```bash
mkdir android-plataforma-tema2 && cd android-plataforma-tema2
# En Android Studio: File ▸ New ▸ New Project ▸ Empty Activity, nombre Repartidor,
# paquete com.rutaflow.repartidor; en «Save location» elige esta misma carpeta
# (android-plataforma-tema2), para que settings.gradle.kts quede aquí
```

```kotlin
package com.rutaflow.repartidor

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.util.Log
import androidx.compose.runtime.*
import androidx.compose.ui.platform.LocalContext
import androidx.core.content.ContextCompat

// Recibe eventos del sistema mientras la pantalla está visible
class EnergiaReceiver(private val alCambiar: (String) -> Unit) : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val estado = when (intent.action) {
            Intent.ACTION_POWER_CONNECTED -> "cargando"
            Intent.ACTION_POWER_DISCONNECTED -> "sin cargador"
            Intent.ACTION_BATTERY_LOW -> "batería baja: sincroniza y reduce el GPS"
            else -> return
        }
        Log.i("RutaFlow", "Evento de energía: $estado")
        alCambiar(estado)
    }
}

@Composable
fun EstadoEnergia() {
    val context = LocalContext.current
    var estado by remember { mutableStateOf("sin eventos") }
    // Registro dinámico atado al ciclo de vida del composable: se quita al salir
    DisposableEffect(Unit) {
        val receiver = EnergiaReceiver { estado = it }
        val filtro = IntentFilter().apply {
            addAction(Intent.ACTION_POWER_CONNECTED)
            addAction(Intent.ACTION_POWER_DISCONNECTED)
            addAction(Intent.ACTION_BATTERY_LOW)
        }
        ContextCompat.registerReceiver(context, receiver, filtro, ContextCompat.RECEIVER_NOT_EXPORTED)
        onDispose { context.unregisterReceiver(receiver) }
    }
    androidx.compose.material3.Text("Energía: $estado")
}
```

```bash
./gradlew installDebug
adb shell am start -n com.rutaflow.repartidor/.MainActivity
adb shell dumpsys battery set ac 1      # simula conectar el cargador
adb shell dumpsys battery unplug       # simula desconectarlo
adb shell dumpsys battery reset
adb logcat -s RutaFlow
```

```text
I RutaFlow: Evento de energía: cargando
I RutaFlow: Evento de energía: sin cargador
```

> **Trampa común:** Olvidar ejecutar `adb shell dumpsys battery reset` tras terminar las pruebas deja el emulador congelado en el estado simulado de batería desconectada o baja, haciendo que otros tests posteriores (como restricciones de batería en WorkManager) se comporten de forma inesperada.

#### Ejercicio verificable 2
En `EstadoEnergia()`, ¿por qué `ContextCompat.registerReceiver` funciona con `RECEIVER_NOT_EXPORTED` y aun así recibe `ACTION_POWER_CONNECTED` del sistema? ¿Qué pasaría si eliminaras la línea `onDispose { context.unregisterReceiver(receiver) }`?

<details>
<summary>Ver solución comentada</summary>

Los broadcasts protegidos del sistema operativo (como `ACTION_POWER_CONNECTED` y `ACTION_BATTERY_LOW`) se entregan incluso a receptores marcados como `RECEIVER_NOT_EXPORTED`; esa bandera solo bloquea broadcasts enviados por otras apps de terceros. Si eliminas `onDispose { context.unregisterReceiver(receiver) }`, cada vez que la pantalla salga de composición el receptor quedará registrado, filtrando la referencia a la Activity y provocando `IntentReceiverLeaked` en Logcat.

</details>

**Respuesta esperada:** Los broadcasts del sistema sí se entregan a receptores `RECEIVER_NOT_EXPORTED` (solo se bloquean apps externas); omitir `unregisterReceiver` en `onDispose` causa fuga de memoria (`IntentReceiverLeaked`).

</details>

### Tema 3: Foreground Service de ubicación con FusedLocationProvider · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Implementar un **Foreground Service** de tipo `location` cumpliendo los requisitos obligatorios de Android 14+ (`foregroundServiceType="location"`, permiso `FOREGROUND_SERVICE_LOCATION` y notificación persistente).
- Solicitar actualizaciones periódicas al `FusedLocationProviderClient` con `LocationRequest` equilibrando precisión y consumo de batería.
- Simular coordenadas GPS en el emulador con `adb emu geo fix` y detener limpiamente el servicio en `onDestroy`.

> **Problema real:** Una app de entregas intenta leer el GPS en segundo plano usando un servicio normal o sin declarar `android:foregroundServiceType="location"`. Android mata el servicio en pocos segundos al pasar a segundo plano o lanza `MissingForegroundServiceTypeException` en Android 14+, y Google Play rechaza la publicación por uso injustificado de ubicación en segundo plano.

> **Modelo mental:** Un Foreground Service es un contrato transparente con el usuario y el sistema: declaras el tipo exacto (`location`), muestras una notificación persistente visible mientras la ruta está activa y liberas el `LocationCallback` en `onDestroy` en cuanto termina la jornada.

#### LA ANALOGÍA
Un **foreground service** es un servicio que el usuario sabe que está corriendo: debe mostrar una notificación persistente y, desde Android 14, declarar su **tipo** (`location`, `dataSync`, `mediaPlayback`…) en el manifiesto y al llamar `startForeground`, además del permiso específico (`FOREGROUND_SERVICE_LOCATION`). El **FusedLocationProviderClient** combina GPS, Wi-Fi y redes móviles; con `LocationRequest` eliges prioridad e intervalo para equilibrar precisión y batería. Las actualizaciones se detienen en `onDestroy`.

**Analogía:** es el taxímetro encendido: el pasajero ve en todo momento que está corriendo y sabe que puede pedir que lo apaguen.

**Diagrama:**

```mermaid
flowchart TD
    A[am start-foreground-service] --> S[SeguimientoService]
    S --> N[Notificación persistente]
    S --> F[FusedLocationProviderClient]
    F -- cada 15 s --> C[LocationCallback]
    C --> L[logcat o envío a la central]
```

**¿Por qué es importante?** porque el seguimiento en segundo plano es el corazón de una app de reparto y es de lo más revisado por Google Play: un tipo o permiso mal declarado bloquea la publicación.
**Fuente oficial:** [Android: Foreground service types](https://developer.android.com/develop/background-work/services/fgs/service-types), [Android: Request location updates](https://developer.android.com/develop/sensors-and-location/location/request-updates).
**Conceptos clave:** foreground service, tipo de servicio, notificación persistente, `FOREGROUND_SERVICE_LOCATION`, FusedLocationProviderClient, `LocationRequest`, prioridad e intervalo, `adb emu geo fix`.
**Cuándo no usarlo:** si solo necesitas la ubicación al marcar una entrega, pide una lectura única (`getCurrentLocation`) sin servicio. Si el trabajo puede esperar, usa WorkManager.

**Transferencia al proyecto integrador «Aplicación del repartidor Android»:** activa el seguimiento solo mientras la ruta del día está iniciada y detenlo al cerrar la última entrega.
Como **siguiente** paso, aplica lo aprendido en el proyecto integrador del track y compara el resultado con lo que esperabas.
**Errores comunes:** olvidar declarar `android:foregroundServiceType="location"` en el manifiesto antes de llamar a `startForeground` en Android 14+, o subir la prioridad a `PRIORITY_HIGH_ACCURACY` con un intervalo corto sin medir antes el consumo real de batería en el emulador.

#### CÓMO FUNCIONA
Al iniciar `SeguimientoService` con `startForegroundService`, el servicio crea su canal de notificación, invoca `ServiceCompat.startForeground` con `ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION` dentro de los primeros 5 segundos y registra un `LocationCallback` en `FusedLocationProviderClient` cada 15 segundos con `PRIORITY_BALANCED_POWER_ACCURACY`. Al detener el servicio, `onDestroy` invoca `removeLocationUpdates` para apagar el radio GPS.

#### Glosario del tema

- **Foreground Service (`foregroundServiceType="location"`)**
  - **Definición técnica:** Servicio Android de alta prioridad que realiza una operación perceptible para el usuario mediante una notificación persistente y exige declarar su tipo específico y permiso asociado desde Android 14.
  - **En palabras sencillas:** Un servicio en segundo plano con luz encendida en la barra de notificaciones para que el usuario sepa que la app está rastreando la ruta.
  - **Ejemplo:** `ServiceCompat.startForeground(this, NOTIF_ID, notificacion, ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION)`.
  - **Error típico:** Tardar más de 5 segundos en llamar a `startForeground(...)` tras `startForegroundService(...)`, provocando `ForegroundServiceDidNotStartInTimeException`.

- **`FusedLocationProviderClient` y `LocationRequest`**
  - **Definición técnica:** API de Google Play Services que fusiona sensores (GPS, Wi-Fi, torres celulares) para entregar ubicación óptima según la prioridad e intervalo configurados en `LocationRequest.Builder`.
  - **En palabras sencillas:** El gestor inteligente de ubicación que elige la mejor combinación de antenas para no agotar la batería.
  - **Ejemplo:** `LocationRequest.Builder(Priority.PRIORITY_BALANCED_POWER_ACCURACY, 15_000L).build()`.
  - **Error típico:** Usar `PRIORITY_HIGH_ACCURACY` con intervalos de 1 segundo sin liberar el `LocationCallback` en `onDestroy`, vaciando la batería del repartidor en pocas horas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Objetivo observable
Al finalizar podrás mantener un seguimiento de ubicación con la app en segundo plano usando un *foreground service* de tipo `location`, pedir actualizaciones al FusedLocationProvider con un intervalo que cuida la batería y simular posiciones en el emulador. Prerrequisitos: Tema 2 de este módulo y Módulo 8 (trabajo en segundo plano).

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

Declara los permisos y el servicio en `AndroidManifest.xml`:

```xml
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
<uses-permission android:name="android.permission.FOREGROUND_SERVICE_LOCATION" />

<service
    android:name=".SeguimientoService"
    android:exported="false"
    android:foregroundServiceType="location" />
```

Implementa `SeguimientoService.kt` con `FusedLocationProviderClient` y limpieza en `onDestroy`:

```kotlin
package com.rutaflow.repartidor

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.Service
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.IBinder
import android.os.Looper
import android.util.Log
import androidx.core.app.NotificationCompat
import androidx.core.app.ServiceCompat
import com.google.android.gms.location.LocationCallback
import com.google.android.gms.location.LocationRequest
import com.google.android.gms.location.LocationResult
import com.google.android.gms.location.LocationServices
import com.google.android.gms.location.Priority

class SeguimientoService : Service() {
    private val cliente by lazy { LocationServices.getFusedLocationProviderClient(this) }
    private val callback = object : LocationCallback() {
        override fun onLocationResult(resultado: LocationResult) {
            val loc = resultado.lastLocation ?: return
            Log.i("RutaFlow", "Ubicación: ${loc.latitude}, ${loc.longitude}")
        }
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val canal = NotificationChannel("ruta", "Seguimiento de ruta", NotificationManager.IMPORTANCE_LOW)
        getSystemService(NotificationManager::class.java).createNotificationChannel(canal)
        val notif = NotificationCompat.Builder(this, "ruta")
            .setContentTitle("Ruta activa")
            .setContentText("Compartiendo ubicación del reparto")
            .setSmallIcon(android.R.drawable.ic_menu_mylocation)
            .build()
        ServiceCompat.startForeground(this, 101, notif, ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION)

        val solicitud = LocationRequest.Builder(Priority.PRIORITY_BALANCED_POWER_ACCURACY, 15_000L).build()
        try {
            cliente.requestLocationUpdates(solicitud, callback, Looper.getMainLooper())
        } catch (e: SecurityException) {
            Log.w("RutaFlow", "Permiso de ubicación ausente", e)
            stopSelf()
        }
        return START_STICKY
    }

    override fun onDestroy() {
        cliente.removeLocationUpdates(callback)
        super.onDestroy()
    }

    override fun onBind(intent: Intent?): IBinder? = null
}
```

```bash
./gradlew installDebug
adb shell am start-foreground-service -n com.rutaflow.repartidor/.SeguimientoService
adb emu geo fix -74.0817 4.6097
adb logcat -s RutaFlow
```

> **Trampa común:** Iniciar un `ForegroundService` de tipo `location` desde segundo plano en Android 14+ sin que la app haya estado en primer plano o sin tener concedido `ACCESS_FINE_LOCATION` / `ACCESS_COARSE_LOCATION` lanza `SecurityException` o `ForegroundServiceStartNotAllowedException`. Inicia siempre el servicio cuando el conductor pulsa "Iniciar ruta" en primer plano y verifica permisos antes.

#### Ejercicio verificable 3
Al ejecutar `adb emu geo fix -74.0817 4.6097`, observa el orden de los argumentos (`longitud` primero, `latitud` después). ¿Qué mensaje aparece en `adb logcat -s RutaFlow` y qué ocurriría en Android 14 si eliminaras `android:foregroundServiceType="location"` del `AndroidManifest.xml`?

<details>
<summary>Ver solución comentada</summary>

Logcat mostrará `I RutaFlow: Ubicación: 4.6097, -74.0817` (con latitud primero y longitud después, ya que `adb emu geo fix` recibe `lng lat`). Si eliminas `android:foregroundServiceType="location"` del manifiesto en Android 14+, el sistema lanza `MissingForegroundServiceTypeException` al invocar `ServiceCompat.startForeground(...)`.

</details>

**Respuesta esperada:** Logcat imprime `Ubicación: 4.6097, -74.0817`; quitar `android:foregroundServiceType="location"` en Android 14+ lanza `MissingForegroundServiceTypeException`.

</details>

### Tema 4: Compartir archivos con FileProvider y content:// · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Configurar `FileProvider` en `AndroidManifest.xml` y declarar las carpetas permitidas en `res/xml/rutas_compartidas.xml`.
- Traducir archivos privados de la caché a URIs `content://` mediante `FileProvider.getUriForFile` concediendo permiso temporal con `FLAG_GRANT_READ_URI_PERMISSION`.
- Explicar por qué Android 7+ prohíbe compartir URIs `file://` entre apps (`FileUriExposedException`).

> **Problema real:** Un repartidor intenta enviar el comprobante de entrega por correo o WhatsApp usando `Uri.fromFile(archivo)`. En cualquier teléfono con Android 7 o superior la app crashea inmediatamente con `FileUriExposedException` porque Android prohíbe exponer rutas internas del sistema de archivos a procesos externos.

> **Modelo mental:** `FileProvider` actúa como una aduana segura delante de tus archivos privados: solo los subdirectorios declarados en `rutas_compartidas.xml` pueden recibir una URI opaca `content://`, y `FLAG_GRANT_READ_URI_PERMISSION` otorga un pase de lectura temporal únicamente a la app elegida por el usuario.

#### LA ANALOGÍA
Un **ContentProvider** expone datos de una app mediante URI `content://` y controla quién accede. `FileProvider` es un ContentProvider ya hecho para archivos: en `rutas_compartidas.xml` declaras qué carpetas se pueden compartir, `getUriForFile` traduce un `File` a una URI `content://`, y `FLAG_GRANT_READ_URI_PERMISSION` da permiso **temporal** solo a la app que recibe el Intent. Desde Android 7, enviar una URI `file://` a otra app lanza `FileUriExposedException`, porque revelaría rutas internas y dependería de permisos de archivo globales.

**Analogía:** en vez de darle a alguien la llave de tu casa (`file://`), le entregas un pase de un solo uso para recoger un paquete en la portería (`content://`).

**Diagrama:**

```mermaid
sequenceDiagram
    participant A as App del repartidor
    participant F as FileProvider
    participant C as App de correo
    A->>F: getUriForFile(comprobante)
    F-->>A: content://.../comprobantes/comprobante-BO-1.txt
    A->>C: ACTION_SEND + permiso de lectura
    C->>F: abre la URI
    F-->>C: contenido del archivo
```

**¿Por qué es importante?** porque compartir y recibir archivos entre apps es habitual, y hacerlo con permisos temporales evita fugas de datos de clientes.
**Fuente oficial:** [Android: Sharing files (FileProvider)](https://developer.android.com/training/secure-file-sharing/setup-sharing), [Android: Content providers](https://developer.android.com/guide/topics/providers/content-providers).
**Conceptos clave:** ContentProvider, `FileProvider`, URI `content://`, `rutas_compartidas.xml`, `FLAG_GRANT_READ_URI_PERMISSION`, `FileUriExposedException`, `ContentResolver`.
**Cuándo no usarlo:** para datos estructurados que solo usa tu app, Room (Módulo 6) es suficiente; crea un ContentProvider propio solo si otras apps deben consultar esos datos.

**Transferencia al proyecto integrador «Aplicación del repartidor Android»:** envía el comprobante de cada entrega al cliente con FileProvider y borra de la caché los comprobantes de días anteriores.
Como **siguiente** paso, aplica lo aprendido en el proyecto integrador del track y compara el resultado con lo que esperabas.
**Errores comunes:** compartir una URI `file://` en vez de `content://` esperando que funcione igual en todos los Android —en Android 7+ ese error termina en `FileUriExposedException`, como en el Paso 4—, u olvidar declarar la carpeta en `rutas_compartidas.xml`, lo que hace que `getUriForFile` lance `IllegalArgumentException`.

#### CÓMO FUNCIONA
`compartirComprobante` escribe el comprobante dentro de `context.cacheDir/comprobantes/`, obtiene su URI segura `content://${packageName}.archivos/comprobantes/...` mediante `FileProvider.getUriForFile`, la adjunta tanto en `EXTRA_STREAM` como en `clipData` (necesario para propagar el permiso en `createChooser`) y añade `FLAG_GRANT_READ_URI_PERMISSION` antes de lanzar el selector.

#### Glosario del tema

- **`FileProvider`**
  - **Definición técnica:** Subclase de `ContentProvider` de AndroidX que genera URIs `content://` para archivos privados declarados en un archivo XML de rutas (`FILE_PROVIDER_PATHS`) con permisos temporales por Intent.
  - **En palabras sencillas:** El mensajero oficial que entrega un archivo privado tuyo a otra app sin revelarle dónde está guardado.
  - **Ejemplo:** `FileProvider.getUriForFile(context, "${context.packageName}.archivos", archivo)`.
  - **Error típico:** Declarar `android:exported="true"` en el `<provider>` de `FileProvider`, lo cual lanza una `SecurityException` al arrancar la app.

- **`FLAG_GRANT_READ_URI_PERMISSION` + `clipData`**
  - **Definición técnica:** Bandera de `Intent` que concede lectura temporal sobre las URIs en `data` o `clipData` a la actividad receptora; incluir `clipData = ClipData.newRawUri(...)` garantiza que `Intent.createChooser` propague el permiso correctamente en todas las versiones de Android.
  - **En palabras sencillas:** El permiso de un solo uso que viaja pegado al comprobante para que solo la app que elijas pueda leerlo.
  - **Ejemplo:** `clipData = ClipData.newRawUri("comprobante", uri)` junto a `addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)`.
  - **Error típico:** Poner la URI solo en `EXTRA_STREAM` sin `clipData` o sin `FLAG_GRANT_READ_URI_PERMISSION`, haciendo que la app receptora falle al abrir el archivo adjunto.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```bash
mkdir android-plataforma-tema4 && cd android-plataforma-tema4
# En Android Studio: File ▸ New ▸ New Project ▸ Empty Activity, nombre Repartidor,
# paquete com.rutaflow.repartidor; en «Save location» elige esta misma carpeta
# (android-plataforma-tema4), para que settings.gradle.kts quede aquí
```

```xml
<!-- AndroidManifest.xml, dentro de <application> -->
<provider
    android:name="androidx.core.content.FileProvider"
    android:authorities="${applicationId}.archivos"
    android:exported="false"
    android:grantUriPermissions="true">
    <meta-data
        android:name="android.support.FILE_PROVIDER_PATHS"
        android:resource="@xml/rutas_compartidas" />
</provider>
```

```xml
<?xml version="1.0" encoding="utf-8"?>
<!-- app/src/main/res/xml/rutas_compartidas.xml: SOLO estas carpetas se pueden compartir -->
<paths>
    <cache-path name="comprobantes" path="comprobantes/" />
</paths>
```

```kotlin
package com.rutaflow.repartidor

import android.content.ClipData
import android.content.Context
import android.content.Intent
import android.util.Log
import androidx.core.content.FileProvider
import java.io.File

// Genera un comprobante y lo comparte con otra app sin exponer rutas del sistema de archivos
fun compartirComprobante(context: Context, guia: String) {
    val carpeta = File(context.cacheDir, "comprobantes").apply { mkdirs() }
    val archivo = File(carpeta, "comprobante-$guia.txt")
    archivo.writeText("RutaFlow\nGuía: $guia\nEstado: entregado\n")

    // content:// en lugar de file:// — el permiso se concede solo a la app que recibe
    val uri = FileProvider.getUriForFile(context, "${context.packageName}.archivos", archivo)
    Log.i("RutaFlow", "Compartiendo $uri")

    val enviar = Intent(Intent.ACTION_SEND).apply {
        type = "text/plain"
        putExtra(Intent.EXTRA_STREAM, uri)
        clipData = ClipData.newRawUri("comprobante", uri)
        addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
    }
    context.startActivity(Intent.createChooser(enviar, "Enviar comprobante"))
}
```

```bash
./gradlew installDebug
adb shell am start -n com.rutaflow.repartidor/.MainActivity
adb logcat -s RutaFlow
```

> **Trampa común:** Guardar el archivo en `context.filesDir` mientras `rutas_compartidas.xml` solo declara `<cache-path name="comprobantes" path="comprobantes/" />` hace que `FileProvider.getUriForFile` lance `IllegalArgumentException: Failed to find configured root`. El elemento XML (`cache-path`, `files-path`) debe coincidir exactamente con el directorio donde creaste el `File`.

#### Ejercicio verificable 4
En `compartirComprobante`, si reemplazas `<cache-path name="comprobantes" path="comprobantes/" />` por `<files-path name="comprobantes" path="comprobantes/" />` sin cambiar `File(context.cacheDir, "comprobantes")`, ¿qué excepción ocurre al pulsar compartir? ¿Y por qué `android:authorities` usa `${applicationId}.archivos` en vez de un texto fijo?

<details>
<summary>Ver solución comentada</summary>

`FileProvider.getUriForFile` lanza `IllegalArgumentException` porque el archivo está en `cacheDir` pero el XML solo autoriza `filesDir`. Usar `${applicationId}.archivos` asegura que si tienes sabores de build (`demo` y `prod`) instalados al mismo tiempo, cada variante tenga una autoridad única y no falle la instalación por conflicto de providers.

</details>

**Respuesta esperada:** Lanza `IllegalArgumentException` por desajuste entre `cacheDir` y `<files-path>`; `${applicationId}.archivos` evita conflictos de autoridad entre variantes como `demo` y `prod`.

</details>

### Tema 5: Mapas con Maps Compose: marcadores, cámara y ruta · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Integrar `GoogleMap`, `Marker` y `Polyline` de **Maps Compose** de forma declarativa a partir de una lista inmutable de paradas.
- Encuadrar automáticamente múltiples coordenadas calculando `LatLngBounds` y animando `CameraPositionState` dentro de un `LaunchedEffect`.
- Proteger la clave de Maps SDK mediante `local.properties` + plugin Secrets Gradle y restricciones de paquete + SHA-1 en Google Cloud.

> **Problema real:** Un desarrollador pega la clave de Google Maps directamente en `AndroidManifest.xml` y la sube a un repositorio público de GitHub; en horas, terceros la reutilizan y generan cargos inesperados en Google Cloud. Además, al cargar una ruta con tres paradas, el mapa abre en el océano Atlántico (`0,0`) porque nadie animó la cámara al `LatLngBounds` de las paradas.

> **Modelo mental:** `GoogleMap` en Compose combina estado declarativo (la lista de `paradas` produce `Marker` y `Polyline`) con un estado imperativo de cámara (`CameraPositionState`). Los cambios en `paradas` disparan un `LaunchedEffect(paradas)` que calcula la caja envolvente (`LatLngBounds`) y anima la cámara suavemente sin interferir con el arrastre manual del usuario.

#### LA ANALOGÍA
**Conceptos clave:** `GoogleMap`, `CameraPositionState`, `Marker`, `Polyline`, `LatLngBounds`, clave de API restringida.

`GoogleMap` es un composable. Su cámara se controla con un `CameraPositionState` creado con `rememberCameraPositionState`. Dentro del mapa colocas otros composables: `Marker` para un punto y `Polyline` para una línea entre puntos.

Para mostrar todas las paradas, construyes un `LatLngBounds` con sus coordenadas y mueves la cámara con `CameraUpdateFactory.newLatLngBounds(bounds, padding)`.

La **clave de API** identifica tu app ante Google: restríngela en la consola de Google Cloud al nombre del paquete y a la huella SHA-1 del certificado, para que nadie más pueda usarla.

**Analogía:** el mapa es un tablero y los marcadores son fichas que pones encima según el estado del juego. La analogía falla en que el tablero también tiene su propio estado (la cámara) que el usuario puede mover.

**Límite de uso:** Maps SDK cobra por uso a partir de cierto volumen. En una lista con muchas filas no dibujes un mapa por fila: usa una imagen estática o el modo lite.

```mermaid
flowchart LR
    S["paradas: List<LatLng>"] --> M["GoogleMap"]
    M --> K["Marker por parada"]
    M --> P["Polyline de la ruta"]
    S --> B["LatLngBounds"] --> C["CameraPositionState.animate"]
```

#### CÓMO FUNCIONA
`MapaRuta` crea un `CameraPositionState` recordado entre recomposiciones y, cada vez que cambia `paradas` con al menos dos puntos, construye un `LatLngBounds` que incluye todas las coordenadas y llama a `camara.animate(CameraUpdateFactory.newLatLngBounds(limites, 120))`. Dentro del contenido de `GoogleMap`, itera `paradas` para dibujar cada `Marker` numerado y traza la `Polyline` que une toda la ruta.

#### Glosario del tema

- **`CameraPositionState`**
  - **Definición técnica:** Estado observable de Maps Compose creado con `rememberCameraPositionState` que controla posición, zoom, inclinación y animaciones de la cámara del mapa.
  - **En palabras sencillas:** El control remoto de la cámara que enfoca el mapa y recuerda dónde lo dejó el usuario.
  - **Ejemplo:** `camara.animate(CameraUpdateFactory.newLatLngBounds(limites, 120))`.
  - **Error típico:** Llamar a `camara.animate(...)` directamente en el cuerpo del composable en vez de dentro de un `LaunchedEffect`, provocando animaciones infinitas en cada recomposición.

- **`LatLngBounds`**
  - **Definición técnica:** Rectángulo geográfico mínimo (esquina suroeste y noreste) construido con `LatLngBounds.builder().include(...)` para encuadrar un conjunto de coordenadas en pantalla con un margen en píxeles.
  - **En palabras sencillas:** La caja invisible que abraza todas tus paradas para que quepan a la vista al mismo tiempo.
  - **Ejemplo:** Incluir Bodega, Calle 26 y Cliente antes de animar la cámara con `120` píxeles de padding.
  - **Error típico:** Llamar a `LatLngBounds.builder().build()` cuando `paradas` está vacía (lanza `IllegalStateException: no included points`) o con 1 solo punto sin controlar el zoom máximo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```kotlin
package co.rutaflow.conductor.mapa

import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.ui.Modifier
import com.google.android.gms.maps.CameraUpdateFactory
import com.google.android.gms.maps.model.LatLng
import com.google.android.gms.maps.model.LatLngBounds
import com.google.maps.android.compose.GoogleMap
import com.google.maps.android.compose.Marker
import com.google.maps.android.compose.MarkerState
import com.google.maps.android.compose.Polyline
import com.google.maps.android.compose.rememberCameraPositionState

data class Parada(val nombre: String, val posicion: LatLng)

@Composable
fun MapaRuta(paradas: List<Parada>, modifier: Modifier = Modifier) {
    val camara = rememberCameraPositionState()

    // Encuadra todas las paradas cuando cambia la lista.
    LaunchedEffect(paradas) {
        if (paradas.size >= 2) {
            val limites = LatLngBounds.builder().apply { paradas.forEach { include(it.posicion) } }.build()
            camara.animate(CameraUpdateFactory.newLatLngBounds(limites, 120))
        }
    }

    GoogleMap(modifier = modifier, cameraPositionState = camara) {
        paradas.forEachIndexed { i, p ->
            Marker(state = MarkerState(p.posicion), title = "${i + 1}. ${p.nombre}")
        }
        Polyline(points = paradas.map { it.posicion })
    }
}
```

```bash
./gradlew installDebug
# abre la pantalla de ruta con paradas en Bogotá: Bodega (4.6486,-74.1078), Calle 26 (4.6280,-74.0900), Cliente (4.6097,-74.0817)
```

```text
El mapa abre centrado en Bogotá con tres marcadores numerados 1, 2 y 3 unidos por una línea.
Al tocar un marcador aparece su título, por ejemplo «2. Calle 26».
```

> **Trampa común:** Instanciar `MarkerState(p.posicion)` directamente en cada recomposición dentro de `forEachIndexed` sin `rememberMarkerState(key = p.nombre, position = p.posicion)` recrea el estado interno del marcador si la lista recompone con frecuencia, haciendo que el globo de información (*InfoWindow*) abierto se cierre inesperadamente.

#### Ejercicio verificable 5
En `MapaRuta`, ¿por qué la condición del `LaunchedEffect(paradas)` comprueba `if (paradas.size >= 2)` antes de construir `LatLngBounds`? ¿Qué deberías hacer en el caso `paradas.size == 1` para que el mapa sí enfoque esa única parada sin quedar en `(0, 0)`?

<details>
<summary>Ver solución comentada</summary>

`LatLngBounds.builder().build()` lanza `IllegalStateException` si la lista está vacía, y con un solo punto un `LatLngBounds` de área cero puede acercar el zoom al máximo nivel de forma incómoda. Para `paradas.size == 1`, la solución correcta es animar la cámara con `CameraUpdateFactory.newLatLngZoom(paradas.first().posicion, 15f)` usando un nivel de zoom urbano legible.

</details>

**Respuesta esperada:** Protege contra `IllegalStateException` en listas vacías y evita zoom extremo de un área cero; para una sola parada se usa `CameraUpdateFactory.newLatLngZoom(paradas.first().posicion, 15f)`.

</details>

### Tema 6: Sensores con SensorManager: detectar caídas del paquete y orientación · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Suscribirte al acelerómetro (`Sensor.TYPE_ACCELEROMETER`) mediante `SensorManager` dentro de un `DisposableEffect` con liberación garantizada en `onDispose`.
- Calcular la magnitud del vector de aceleración `sqrt(x² + y² + z²)` teniendo en cuenta la gravedad terrestre (~`9.8 m/s²`) para detectar impactos.
- Simular sacudidas e inclinaciones en los sensores virtuales del emulador y verificar los eventos en Logcat.

> **Problema real:** Un paquete frágil sufre un golpe fuerte durante el transporte y el cliente reclama daños sin evidencia. Si la app lee el acelerómetro con `SENSOR_DELAY_FASTEST` y olvida llamar a `unregisterListener` al cerrar la pantalla, agota la batería rápidamente y genera cientos de eventos por segundo en el hilo principal.

> **Modelo mental:** `SensorManager` entrega flujos continuos de hardware (`onSensorChanged`) que consumen energía mientras haya un listener activo. El acelerómetro físico siempre incluye la gravedad (~`9.8 m/s²` en reposo), así que un umbral de impacto (como `25 m/s²`) distingue un golpe real del movimiento normal, y `DisposableEffect` asegura que el sensor se apague al salir.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    S["Acelerómetro"] -->|"onSensorChanged x,y,z"| M["magnitud = √(x²+y²+z²)"]
    M --> D{"> 25 m/s²?"}
    D -->|sí| G["registrar golpe"]
    D -->|no| N["ignorar"]
```

1. **Lectura continua del hardware:** Al suscribir un `SensorEventListener` en `SensorManager` sobre `TYPE_ACCELEROMETER`, cada muestra física invoca `onSensorChanged` con el vector tridimensional `(x, y, z)` en `m/s²`.
2. **Cálculo de magnitud total:** Calcular la norma euclidiana `√(x² + y² + z²)` vuelve la detección independiente de cómo esté girado el teléfono y recuerda que en reposo el valor base ronda `9.8 m/s²` por la gravedad terrestre.
3. **Evaluación del umbral de impacto:** Solo cuando la magnitud supera el límite configurado (`> 25 m/s²`) se registra un evento de golpe y se descartan vibraciones normales; además debes llamar a `unregisterListener` al cerrar la pantalla para no drenar la batería.

#### Glosario del tema

- **`SensorManager` y `SensorEventListener`**
  - **Definición técnica:** Servicio del sistema Android que da acceso a sensores de movimiento, posición y ambiente (`getDefaultSensor`) entregando muestras en `onSensorChanged(event)`.
  - **En palabras sencillas:** El tablero de sensores físicos del teléfono al que te suscribes para recibir lecturas de movimiento.
  - **Ejemplo:** `gestor.registerListener(oyente, acelerometro, SensorManager.SENSOR_DELAY_GAME)`.
  - **Error típico:** Asumir que `getDefaultSensor(...)` nunca devuelve `null` (algunos dispositivos o emuladores carecen de giroscopio o barómetro) o no invocar `unregisterListener` al salir.

- **Magnitud de aceleración y gravedad (`~9.8 m/s²`)**
  - **Definición técnica:** Norma euclidiana del vector `(x, y, z)` entregado por `TYPE_ACCELEROMETER`, que en reposo marca aproximadamente `9.81 m/s²` por la aceleración gravitatoria terrestre (a diferencia de `TYPE_LINEAR_ACCELERATION`, que la descuenta).
  - **En palabras sencillas:** La fuerza total que siente el teléfono combinando los tres ejes; quieto sobre la mesa marca casi `9.8`, no `0`.
  - **Ejemplo:** `val magnitud = sqrt(x * x + y * y + z * z); if (magnitud > 25f) alGolpe(magnitud)`.
  - **Error típico:** Poner un umbral de golpe de `5f` esperando `0` en reposo y disparar alertas falsas continuamente por la gravedad normal.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```kotlin
package co.rutaflow.conductor.sensores

import android.content.Context
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.ui.platform.LocalContext
import kotlin.math.sqrt

@Composable
fun DetectorGolpes(umbral: Float = 25f, alGolpe: (Float) -> Unit) {
    val contexto = LocalContext.current
    DisposableEffect(Unit) {
        val gestor = contexto.getSystemService(Context.SENSOR_SERVICE) as SensorManager
        val acelerometro = gestor.getDefaultSensor(Sensor.TYPE_ACCELEROMETER)
        val oyente = object : SensorEventListener {
            override fun onSensorChanged(evento: SensorEvent) {
                val (x, y, z) = evento.values
                val magnitud = sqrt(x * x + y * y + z * z) // incluye la gravedad (~9.8)
                if (magnitud > umbral) alGolpe(magnitud)
            }
            override fun onAccuracyChanged(sensor: Sensor, precision: Int) = Unit
        }
        if (acelerometro != null) gestor.registerListener(oyente, acelerometro, SensorManager.SENSOR_DELAY_GAME)
        onDispose { gestor.unregisterListener(oyente) } // apaga el sensor al salir
    }
}
```

```bash
./gradlew installDebug
# en el emulador: Extended controls > Virtual sensors > Accelerometer, mueve bruscamente el dispositivo
adb logcat -s Golpes
```

```text
En reposo no se registra nada (magnitud cercana a 9.8).
Al mover bruscamente el sensor virtual, `alGolpe` recibe un valor mayor que 25 y Logcat muestra, por ejemplo: I Golpes: golpe de 31.4 m/s²
```

> **Trampa común:** Usar `SensorManager.SENSOR_DELAY_FASTEST` (frecuencias superiores a 200 Hz) exige en Android 12+ el permiso adicional `HIGH_SAMPLING_RATE_SENSORS` y drena la batería sin mejorar la detección de golpes. Para la mayoría de casos de uso bastan `SENSOR_DELAY_NORMAL` o `SENSOR_DELAY_GAME`, y recuerda usar `rememberUpdatedState(alGolpe)` si el callback puede cambiar durante la composición.

#### Ejercicio verificable 6
En `DetectorGolpes(umbral = 25f)`, si el teléfono está completamente quieto sobre una mesa (`x = 0, y = 0, z = 9.81`), ¿qué valor calcula `magnitud` y por qué no dispara `alGolpe`? ¿Qué ocurre si un golpe genera `(x = 20, y = 15, z = 10)`?

<details>
<summary>Ver solución comentada</summary>

En reposo, `sqrt(0² + 0² + 9.81²) = 9.81 m/s²`, que es menor que `25f`, por lo que se ignora. Ante `(20, 15, 10)`, `sqrt(400 + 225 + 100) = sqrt(725) ≈ 26.93 m/s² > 25f`, por lo que se invoca `alGolpe(26.93f)` registrando el impacto.

</details>

**Respuesta esperada:** En reposo calcula `~9.81 m/s²` (`< 25f`, no dispara); con `(20, 15, 10)` calcula `~26.93 m/s²` (`> 25f`, dispara `alGolpe`).

</details>

### Tema 7: Geofencing: avisar al entrar en la zona de una parada · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Registrar geocercas circulares con `GeofencingClient`, `GeofencingRequest` y un `PendingIntent` mutable hacia un `BroadcastReceiver`.
- Procesar eventos `GEOFENCE_TRANSITION_ENTER` en `GeocercaReceiver` validando errores con `GeofencingEvent.fromIntent(intent)`.
- Solicitar `ACCESS_FINE_LOCATION` y `ACCESS_BACKGROUND_LOCATION` en el orden escalonado exigido por Android 11+ y Google Play.

> **Problema real:** Una app de entregas mantiene el GPS encendido al máximo todo el día para comprobar si el conductor llegó a cada parada, agotando la batería a mediodía. O bien intenta pedir `ACCESS_FINE_LOCATION` y `ACCESS_BACKGROUND_LOCATION` juntos en el mismo diálogo, haciendo que Android 11+ ignore silenciosamente la solicitud.

> **Modelo mental:** Una geocerca delega la vigilancia geográfica a Google Play Services: en vez de que tu app pregunte constantemente dónde está el teléfono, registras un radio (por ejemplo, `200 m`) con expiración y entregas un `PendingIntent` al sistema. Play Services despierta a tu `GeocercaReceiver` solo cuando cruzas la frontera de la zona.

#### CÓMO FUNCIONA
```mermaid
sequenceDiagram
    participant A as App
    participant G as GeofencingClient
    participant S as Sistema (Play services)
    participant R as GeocercaReceiver
    A->>G: addGeofences(parada ENV-42, 200 m)
    Note over S: el conductor se mueve
    S->>R: GEOFENCE_TRANSITION_ENTER
    R->>R: notifica "llegando a ENV-42"
```

1. **Registro de perímetro en Play Services:** La app crea una región circular (`setCircularRegion` de `200 m` con expiración y transición `GEOFENCE_TRANSITION_ENTER`) y la entrega a `GeofencingClient.addGeofences` junto con un `PendingIntent` mutable (`FLAG_MUTABLE`).
2. **Vigilancia delegada de bajo consumo:** En lugar de mantener el GPS abierto todo el día desde tu proceso, Google Play Services combina red, Wi-Fi y ubicación fusionada en segundo plano mientras el conductor se desplaza.
3. **Disparo diferido al cruzar el radio:** Cuando el sistema detecta la entrada a la zona `ENV-42`, rellena los extras del `PendingIntent` e invoca a `GeocercaReceiver`, que emite la notificación de llegada incluso si la UI estaba cerrada.

#### Glosario del tema

- **Geocerca (*Geofence*)**
  - **Definición técnica:** Perímetro circular definido por latitud, longitud, radio en metros, tipos de transición (`ENTER`, `EXIT`, `DWELL`) y duración de expiración gestionado por `GeofencingClient`.
  - **En palabras sencillas:** Un círculo invisible alrededor de la dirección de entrega que avisa a tu app cuando entras en él.
  - **Ejemplo:** `setCircularRegion(lat, lng, 200f)` con `GEOFENCE_TRANSITION_ENTER` y expiración de 8 horas.
  - **Error típico:** Configurar radios diminutos (como `10 m`) en entornos urbanos con rebote de GPS o registrar más de 100 geocercas simultáneas (límite por app en Android).

- **`PendingIntent` mutable (`FLAG_MUTABLE`)**
  - **Definición técnica:** Token diferido que autoriza a Google Play Services a invocar `GeocercaReceiver` añadiendo los extras de `GeofencingEvent` al `Intent` original (por eso requiere `FLAG_MUTABLE` desde Android 12).
  - **En palabras sencillas:** Un sobre predirigido a tu receptor donde Play Services escribe qué geocerca se activó antes de entregártelo.
  - **Ejemplo:** `PendingIntent.getBroadcast(contexto, 0, intent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_MUTABLE)`.
  - **Error típico:** Usar `FLAG_IMMUTABLE` en el `PendingIntent` de geocercas, lo que impide a Play Services rellenar los extras y hace que `GeofencingEvent.fromIntent(intent)` reciba datos vacíos o nulos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```kotlin
package co.rutaflow.conductor.geocercas

import android.Manifest
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import androidx.annotation.RequiresPermission
import com.google.android.gms.location.Geofence
import com.google.android.gms.location.GeofencingRequest
import com.google.android.gms.location.LocationServices

class Geocercas(private val contexto: Context) {
    private val cliente = LocationServices.getGeofencingClient(contexto)

    private val pendingIntent: PendingIntent by lazy {
        val intent = Intent(contexto, GeocercaReceiver::class.java)
        PendingIntent.getBroadcast(contexto, 0, intent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_MUTABLE)
    }

    @RequiresPermission(Manifest.permission.ACCESS_FINE_LOCATION)
    fun vigilarParada(codigo: String, lat: Double, lng: Double) {
        val cerca = Geofence.Builder()
            .setRequestId(codigo)
            .setCircularRegion(lat, lng, 200f) // metros
            .setTransitionTypes(Geofence.GEOFENCE_TRANSITION_ENTER)
            .setExpirationDuration(8 * 60 * 60 * 1000L) // la jornada
            .build()
        val solicitud = GeofencingRequest.Builder()
            .setInitialTrigger(GeofencingRequest.INITIAL_TRIGGER_ENTER)
            .addGeofence(cerca)
            .build()
        cliente.addGeofences(solicitud, pendingIntent)
    }
}
```

```kotlin
package co.rutaflow.conductor.geocercas

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.util.Log
import com.google.android.gms.location.Geofence
import com.google.android.gms.location.GeofencingEvent

class GeocercaReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val evento = GeofencingEvent.fromIntent(intent) ?: return
        if (evento.hasError()) { Log.w("Geocerca", "error ${evento.errorCode}"); return }
        if (evento.geofenceTransition == Geofence.GEOFENCE_TRANSITION_ENTER) {
            evento.triggeringGeofences?.forEach { Log.i("Geocerca", "llegando a ${it.requestId}") }
        }
    }
}
```

```bash
./gradlew installDebug
# registra el receptor en AndroidManifest.xml: <receiver android:name=".geocercas.GeocercaReceiver" android:exported="false" />
# en el emulador: Extended controls > Location, simula una ruta que pase por 4.6097,-74.0817
adb logcat -s Geocerca
```

```text
Al simular la llegada a 4.6097,-74.0817, Logcat muestra:
I Geocerca: llegando a ENV-42
```

> **Trampa común:** Asumir que las geocercas sobreviven a un reinicio del teléfono o al borrado de datos de Play Services hace que el conductor deje de recibir alertas al día siguiente. Si necesitas persistir geocercas activas entre reinicios, debes volver a registrarlas al recibir `ACTION_BOOT_COMPLETED` o al abrir la jornada.

#### Ejercicio verificable 7
En `Geocercas.kt`, el `PendingIntent` usa `PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_MUTABLE` y `Geofence.Builder()` fija un radio de `200f` metros. ¿Qué falla silenciosamente si cambias `FLAG_MUTABLE` por `FLAG_IMMUTABLE` en Android 12+? ¿Y por qué debes pedir `ACCESS_BACKGROUND_LOCATION` en un segundo paso separado después de `ACCESS_FINE_LOCATION`?

<details>
<summary>Ver solución comentada</summary>

Con `FLAG_IMMUTABLE`, Google Play Services no puede adjuntar los extras del `GeofencingEvent` (transición y lista `triggeringGeofences`) al `Intent` entregado a `GeocercaReceiver`, por lo que el evento llega vacío o nulo. En Android 11+, pedir `ACCESS_FINE_LOCATION` y `ACCESS_BACKGROUND_LOCATION` en la misma solicitud es ignorado por el sistema operativo; primero debes obtener ubicación en primer plano y luego explicar al usuario por qué necesitas acceso "Permitir todo el tiempo" en los ajustes del sistema.

</details>

**Respuesta esperada:** Con `FLAG_IMMUTABLE` Play Services no puede escribir los extras de `GeofencingEvent` en el `Intent`; `ACCESS_BACKGROUND_LOCATION` debe pedirse en un segundo paso tras `ACCESS_FINE_LOCATION` porque Android 11+ rechaza pedirlos juntos.

</details>

### Tema 8: CameraX y ML Kit: foto de entrega y escaneo de códigos de barras · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Integrar **CameraX** en Jetpack Compose combinando `PreviewView`, `AndroidView` y `LifecycleCameraController` para unir vista previa, captura y análisis.
- Conectar **ML Kit Barcode Scanning** mediante `MlKitAnalyzer` para leer códigos Code 128 y QR directamente en el dispositivo sin conexión a internet.
- Validar el formato de los códigos leídos con expresiones regulares y liberar automáticamente la cámara al salir de la pantalla.

> **Problema real:** Un repartidor intenta escanear el código de barras de un paquete en un sótano sin cobertura móvil; si la app depende de un servicio en la nube falla, y si no valida el texto leído ni restringe los formatos de ML Kit, escanea accidentalmente el QR publicitario de la caja y dispara múltiples lecturas por segundo.

> **Modelo mental:** `LifecycleCameraController` coordina la cámara física con el `LifecycleOwner` de la pantalla para abrirla y cerrarla sin fugas, mientras `MlKitAnalyzer` alimenta cada fotograma de `ImageAnalysis` al escáner local de ML Kit. Restringir formatos (`FORMAT_CODE_128`, `FORMAT_QR_CODE`) y validar con `Regex("ENV-\\d+")` convierte el flujo bruto de video en eventos limpios de negocio.

#### LA ANALOGÍA
**Conceptos clave:** CameraX, caso de uso (`Preview`, `ImageCapture`, `ImageAnalysis`), `LifecycleCameraController`, ML Kit, `BarcodeScanner`, procesamiento en el dispositivo.

**CameraX** simplifica la cámara con **casos de uso** que se combinan:

| Caso de uso | Para |
|---|---|
| `Preview` | mostrar lo que ve la cámara |
| `ImageCapture` | tomar una foto |
| `ImageAnalysis` | analizar cada fotograma (escaneo) |

`LifecycleCameraController` los maneja juntos y abre o cierra la cámara según el ciclo de vida de la pantalla. `PreviewView` muestra la imagen.

**ML Kit** analiza el fotograma **en el dispositivo**, sin enviar imágenes a internet. `MlKitAnalyzer` conecta ML Kit con `ImageAnalysis` y entrega los códigos detectados.

**Analogía:** CameraX es una cámara con tres botones: mirar, disparar y vigilar. ML Kit es el ayudante que lee las etiquetas mientras miras. La analogía falla en que el ayudante también se equivoca: por eso se valida el formato del código leído.

**Límite de uso:** el análisis de cada fotograma consume batería: actívalo solo en la pantalla de escaneo. No guardes fotos con datos personales en almacenamiento compartido; usa el directorio privado de la app.

```mermaid
flowchart LR
    C["Cámara"] --> CX["LifecycleCameraController"]
    CX --> P["Preview<br/>PreviewView"]
    CX --> I["ImageCapture<br/>foto de entrega"]
    CX --> A["ImageAnalysis"]
    A --> ML["ML Kit BarcodeScanner"]
    ML --> G["código de guía"]
```

#### CÓMO FUNCIONA
`PantallaEscaneo` incrusta `PreviewView` mediante `AndroidView` y enlaza un `LifecycleCameraController` con los casos de uso `IMAGE_CAPTURE` e `IMAGE_ANALYSIS` atados al `LocalLifecycleOwner`. Cada fotograma pasa por `MlKitAnalyzer` configurado únicamente para `Code 128` y `QR`, extrae el primer `rawValue` que coincida con `ENV-\d+` y notifica a `alLeerGuia`.

#### Glosario del tema

- **`LifecycleCameraController`**
  - **Definición técnica:** Controlador de alto nivel de CameraX que administra `Preview`, `ImageCapture` e `ImageAnalysis`, gestiona zoom/enfoque y vincula apertura/cierre de hardware al `LifecycleOwner`.
  - **En palabras sencillas:** El piloto automático de la cámara que la enciende al entrar en la pantalla y la apaga sola al salir.
  - **Ejemplo:** `controlador.bindToLifecycle(ciclo)` tras habilitar `IMAGE_CAPTURE or IMAGE_ANALYSIS`.
  - **Error típico:** Usar la API legacy `android.hardware.Camera` o manejar `Camera2` a mano sin liberar sesiones en `onPause`, bloqueando la cámara para el resto del teléfono.

- **`MlKitAnalyzer` (análisis *on-device*)**
  - **Definición técnica:** Implementación de `ImageAnalysis.Analyzer` que transforma coordenadas entre el sensor y `PreviewView` (`COORDINATE_SYSTEM_VIEW_REFERENCED`) y ejecuta detectores locales de ML Kit sin subir imágenes a la red.
  - **En palabras sencillas:** El puente que le pasa los fotogramas de la cámara a ML Kit para leer códigos de barras sin gastar datos ni salir del teléfono.
  - **Ejemplo:** `MlKitAnalyzer(listOf(escaner), COORDINATE_SYSTEM_VIEW_REFERENCED, executor) { resultado -> ... }`.
  - **Error típico:** No cerrar ni desacoplar el análisis tras leer una guía válida, disparando `alLeerGuia("ENV-42")` decenas de veces por segundo mientras el código sigue frente a la lente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```kotlin
package co.rutaflow.conductor.camara

import androidx.camera.core.ImageAnalysis.COORDINATE_SYSTEM_VIEW_REFERENCED
import androidx.camera.mlkit.vision.MlKitAnalyzer
import androidx.camera.view.CameraController
import androidx.camera.view.LifecycleCameraController
import androidx.camera.view.PreviewView
import androidx.compose.runtime.Composable
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalLifecycleOwner
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.content.ContextCompat
import com.google.mlkit.vision.barcode.BarcodeScannerOptions
import com.google.mlkit.vision.barcode.BarcodeScanning
import com.google.mlkit.vision.barcode.common.Barcode

@Composable
fun PantallaEscaneo(alLeerGuia: (String) -> Unit) {
    val contexto = LocalContext.current
    val ciclo = LocalLifecycleOwner.current
    AndroidView(factory = {
        val vista = PreviewView(it)
        val escaner = BarcodeScanning.getClient(
            BarcodeScannerOptions.Builder().setBarcodeFormats(Barcode.FORMAT_CODE_128, Barcode.FORMAT_QR_CODE).build())
        val controlador = LifecycleCameraController(it).apply {
            setEnabledUseCases(CameraController.IMAGE_CAPTURE or CameraController.IMAGE_ANALYSIS)
            setImageAnalysisAnalyzer(
                ContextCompat.getMainExecutor(it),
                MlKitAnalyzer(listOf(escaner), COORDINATE_SYSTEM_VIEW_REFERENCED, ContextCompat.getMainExecutor(it)) { resultado ->
                    resultado.getValue(escaner)?.firstOrNull()?.rawValue
                        ?.takeIf { guia -> guia.matches(Regex("ENV-\\d+")) } // valida el formato
                        ?.let(alLeerGuia)
                })
            bindToLifecycle(ciclo) // abre y cierra la cámara con la pantalla
        }
        vista.controller = controlador
        vista
    })
}
```

```bash
./gradlew installDebug
# abre la pantalla de escaneo y apunta a un código Code 128 con el texto ENV-42
adb logcat -s Escaneo
```

```text
La pantalla muestra la imagen de la cámara.
Al apuntar a un código con el texto ENV-42, se llama `alLeerGuia("ENV-42")` y la app pasa a la confirmación de entrega.
Un código QR con otro texto (por ejemplo, una URL) se ignora.
```

> **Trampa común:** En `PantallaEscaneo`, mientras el código `ENV-42` permanezca frente a la cámara, `MlKitAnalyzer` analizará múltiples fotogramas por segundo e invocará `alLeerGuia("ENV-42")` repetidamente. Añade un *guard* de estado (por ejemplo, `var yaLeido` o `clearImageAnalysisAnalyzer()`) para navegar o confirmar exactamente una vez, y recuerda pedir el permiso `CAMERA` antes de componer `PantallaEscaneo`.

#### Ejercicio verificable 8
En `PantallaEscaneo`, apuntas la cámara sucesivamente a tres códigos: (1) un Code 128 con texto `"ENV-42"`, (2) un QR con texto `"https://rutaflow.co"` y (3) un Code 128 con texto `"ENV-ABC"`. ¿Para cuál de los tres se invoca `alLeerGuia` y por qué restringir `setBarcodeFormats(Barcode.FORMAT_CODE_128, Barcode.FORMAT_QR_CODE)` mejora el rendimiento?

<details>
<summary>Ver solución comentada</summary>

Solo se invoca `alLeerGuia` para `"ENV-42"`, porque es el único que cumple `Regex("ENV-\\d+")` (prefijo `ENV-` seguido de uno o más dígitos). `"https://rutaflow.co"` y `"ENV-ABC"` quedan descartados por `takeIf`. Restringir `setBarcodeFormats` a solo dos formatos evita que ML Kit intente decodificar PDF417, Aztec, EAN y DataMatrix en cada fotograma, reduciendo uso de CPU y latencia de lectura.

</details>

**Respuesta esperada:** Solo dispara `alLeerGuia` con `"ENV-42"`; limitar los formatos en `BarcodeScannerOptions` evita probar decodificadores innecesarios en cada fotograma, acelerando el escaneo y ahorrando batería.

</details>

### Tema 9: Bluetooth LE: buscar y leer una báscula del vehículo · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Configurar los permisos BLE de Android 12+ (`BLUETOOTH_SCAN` con `neverForLocation` y `BLUETOOTH_CONNECT`) sin exigir permisos de ubicación innecesarios.
- Implementar el flujo completo BLE: escaneo filtrado por UUID de servicio -> `connectGatt` -> `discoverServices` -> `readCharacteristic` -> `close()`.
- Decodificar una característica GATT binaria en formato *little-endian* (Weight Measurement `0x2A9D`) y liberar la conexión sin fugas.

> **Problema real:** Un repartidor pesa paquetes con una báscula Bluetooth del camión, pero la app escanea sin filtro durante minutos, lanza dos `readCharacteristic` seguidas sin esperar callback (haciendo que la segunda falle silenciosamente) y nunca llama a `gatt.close()`, agotando las conexiones GATT simultáneas del chip Bluetooth hasta bloquear el teléfono.

> **Modelo mental:** Bluetooth Low Energy funciona como una máquina de estados estrictamente secuencial y orientada a callbacks: primero filtras anuncios por UUID de servicio (`0x181D`), detienes el escaneo al hallar la báscula, conectas por GATT, descubres servicios, ejecutas una sola operación GATT a la vez y cierras el cliente (`gatt.close()`) en cuanto lees el peso o pierdes conexión.

#### LA ANALOGÍA
**Conceptos clave:** Bluetooth Low Energy, periférico, escaneo, filtro por UUID de servicio, GATT, servicio, característica, `BLUETOOTH_SCAN`, `BLUETOOTH_CONNECT`.

En BLE, el **periférico** (la báscula) anuncia los **servicios** que ofrece. La app **escanea**, se conecta y habla con él por **GATT**: cada servicio tiene **características**, que son valores que se leen, escriben o notifican. Todos se identifican con UUID.

Pasos:

1. Escanear con un **filtro por UUID de servicio**: menos resultados y menos batería.
2. `device.connectGatt(...)` y esperar `STATE_CONNECTED`.
3. `discoverServices()` y buscar la característica.
4. `readCharacteristic(...)` y recibir el valor en `onCharacteristicRead`.
5. `close()` al terminar.

Desde Android 12, escanear pide `BLUETOOTH_SCAN` y conectar pide `BLUETOOTH_CONNECT`. Si no usas el escaneo para ubicación, declara `neverForLocation` y no necesitas el permiso de ubicación.

**Analogía:** el periférico es un local con un cartel que dice qué vende (servicio); dentro hay estantes con productos etiquetados (características). Primero buscas el cartel, luego entras, luego lees la etiqueta. La analogía falla en que solo puedes atender un pedido a la vez: las operaciones GATT van en fila.

**Límite de uso:** las operaciones GATT no se pueden encadenar sin esperar cada callback: si lanzas dos lecturas seguidas, la segunda falla. Para producción, considera una librería que maneje la cola (por ejemplo, Nordic BLE Library).

```mermaid
sequenceDiagram
    participant A as App
    participant B as Báscula BLE
    A->>B: escaneo filtrado por UUID de servicio
    B-->>A: anuncio
    A->>B: connectGatt
    A->>B: discoverServices
    A->>B: readCharacteristic(peso)
    B-->>A: onCharacteristicRead: 12.5 kg
    A->>B: close()
```

#### CÓMO FUNCIONA
`Bascula.leerPeso()` inicia un escaneo BLE filtrado exclusivamente por `SERVICIO_PESO` (`0x181D`). Al recibir el primer `ScanResult`, detiene el escaneo de inmediato y llama a `connectGatt`. Cuando `onConnectionStateChange` reporta `STATE_CONNECTED`, dispara `discoverServices()`, luego lee `CARACTERISTICA_PESO` (`0x2A9D`), interpreta los bytes `1` y `2` como entero sin signo *little-endian* multiplicado por `0.005 kg` y finalmente llama a `gatt.close()`.

#### Glosario del tema

- **GATT (Generic Attribute Profile)**
  - **Definición técnica:** Protocolo cliente-servidor sobre BLE que organiza los datos de un periférico en una jerarquía de **servicios** y **características** identificadas por UUID de 16 o 128 bits.
  - **En palabras sencillas:** El catálogo estructurado de datos (como el peso) que expone un dispositivo Bluetooth de bajo consumo.
  - **Ejemplo:** Servicio Weight Scale (`0000181d-...`) con característica Weight Measurement (`00002a9d-...`).
  - **Error típico:** Encadenar varias llamadas GATT (`readCharacteristic`, `writeCharacteristic`, `setCharacteristicNotification`) sin esperar al callback de la operación anterior, lo que provoca fallos silenciosos en Android.

- **`BLUETOOTH_SCAN` con `neverForLocation`**
  - **Definición técnica:** Permiso de Android 12+ (API 31) que autoriza escanear periféricos BLE; al incluir `android:usesPermissionFlags="neverForLocation"`, el sistema permite escanear sin solicitar `ACCESS_FINE_LOCATION` (filtrando beacons de localización).
  - **En palabras sencillas:** Decirle a Android "solo quiero encontrar la báscula, no rastrear la ubicación del usuario", evitando pedir permiso de GPS.
  - **Ejemplo:** `<uses-permission android:name="android.permission.BLUETOOTH_SCAN" android:usesPermissionFlags="neverForLocation" />`.
  - **Error típico:** Olvidar `stopScan(...)` o no poner un timeout al escaneo BLE, dejando la radio en `SCAN_MODE_LOW_LATENCY` drenando batería indefinidamente si la báscula está apagada.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```xml
<uses-permission android:name="android.permission.BLUETOOTH_SCAN"
    android:usesPermissionFlags="neverForLocation" />
<uses-permission android:name="android.permission.BLUETOOTH_CONNECT" />
<uses-feature android:name="android.hardware.bluetooth_le" android:required="false" />
```

```kotlin
package co.rutaflow.conductor.bascula

import android.Manifest
import android.bluetooth.*
import android.bluetooth.le.*
import android.content.Context
import android.os.ParcelUuid
import android.util.Log
import androidx.annotation.RequiresPermission
import java.util.UUID

private val SERVICIO_PESO = UUID.fromString("0000181d-0000-1000-8000-00805f9b34fb") // Weight Scale
private val CARACTERISTICA_PESO = UUID.fromString("00002a9d-0000-1000-8000-00805f9b34fb") // Weight Measurement

class Bascula(private val contexto: Context) {
    private val adaptador = (contexto.getSystemService(Context.BLUETOOTH_SERVICE) as BluetoothManager).adapter

    @RequiresPermission(allOf = [Manifest.permission.BLUETOOTH_SCAN, Manifest.permission.BLUETOOTH_CONNECT])
    fun leerPeso() {
        val filtro = ScanFilter.Builder().setServiceUuid(ParcelUuid(SERVICIO_PESO)).build()
        val ajustes = ScanSettings.Builder().setScanMode(ScanSettings.SCAN_MODE_LOW_LATENCY).build()
        adaptador.bluetoothLeScanner.startScan(listOf(filtro), ajustes, object : ScanCallback() {
            @RequiresPermission(allOf = [Manifest.permission.BLUETOOTH_SCAN, Manifest.permission.BLUETOOTH_CONNECT])
            override fun onScanResult(tipo: Int, resultado: ScanResult) {
                adaptador.bluetoothLeScanner.stopScan(this) // basta con el primero
                resultado.device.connectGatt(contexto, false, gattCallback)
            }
        })
    }

    private val gattCallback = object : BluetoothGattCallback() {
        @RequiresPermission(Manifest.permission.BLUETOOTH_CONNECT)
        override fun onConnectionStateChange(gatt: BluetoothGatt, estado: Int, nuevo: Int) {
            if (nuevo == BluetoothProfile.STATE_CONNECTED) gatt.discoverServices() else gatt.close()
        }
        @RequiresPermission(Manifest.permission.BLUETOOTH_CONNECT)
        override fun onServicesDiscovered(gatt: BluetoothGatt, estado: Int) {
            val c = gatt.getService(SERVICIO_PESO)?.getCharacteristic(CARACTERISTICA_PESO) ?: return gatt.close()
            gatt.readCharacteristic(c)
        }
        @RequiresPermission(Manifest.permission.BLUETOOTH_CONNECT)
        override fun onCharacteristicRead(gatt: BluetoothGatt, c: BluetoothGattCharacteristic, valor: ByteArray, estado: Int) {
            // Weight Measurement: byte 0 = banderas, bytes 1-2 = peso en unidades de 0.005 kg (little-endian).
            val crudo = (valor[1].toInt() and 0xFF) or ((valor[2].toInt() and 0xFF) shl 8)
            Log.i("Bascula", "peso ${crudo * 0.005} kg")
            gatt.close() // libera la conexión
        }
    }
}
```

```bash
./gradlew installDebug
# en otro teléfono, nRF Connect > Advertiser: anuncia el servicio 0x181D (Weight Scale)
adb logcat -s Bascula
```

```text
Con un periférico que anuncia el servicio de báscula y una medida de 2500 unidades, Logcat muestra:
I Bascula: peso 12.5 kg
```

> **Trampa común:** La sobrecarga `onCharacteristicRead(gatt, characteristic, valor: ByteArray, estado)` fue introducida en Android 13 (API 33). Si tu `minSdk` es menor que 33 y solo implementas esa firma sin la versión anterior (o sin usar una librería como Nordic BLE Library), en dispositivos con Android 12 o inferior nunca se invocará el callback de lectura. Además, añade siempre un *timeout* para llamar a `stopScan` si la báscula no responde.

#### Ejercicio verificable 9
En `Bascula.onCharacteristicRead`, llegan los bytes `[0x00, 0xC4, 0x09]` (recuerda que `0x09C4` en decimal es `2500`). Verifica paso a paso cómo `val crudo = (valor[1].toInt() and 0xFF) or ((valor[2].toInt() and 0xFF) shl 8)` obtiene `12.5 kg`, y explica qué ocurriría si olvidaras aplicar `and 0xFF` sobre `valor[1]` (`0xC4`, que en `Byte` con signo de Kotlin es `-60`).

<details>
<summary>Ver solución comentada</summary>

Con `and 0xFF`, `valor[1]` (`0xC4`) se convierte en `196` sin signo y `valor[2]` (`0x09`) desplazado 8 bits a la izquierda (`shl 8`) vale `9 * 256 = 2304`. Al combinarlos con `or`, `196 | 2304 = 2500`, y `2500 * 0.005 = 12.5 kg`. Si omitieras `and 0xFF`, `valor[1].toInt()` haría extensión de signo convirtiendo `0xC4` en `-60` (`0xFFFFFFC4`), contaminando todos los bits superiores al hacer `or` y produciendo un peso negativo erróneo.

</details>

**Respuesta esperada:** `0xC4 and 0xFF = 196`, `0x09 shl 8 = 2304`, `196 | 2304 = 2500`, `2500 * 0.005 = 12.5 kg`; sin `and 0xFF`, la extensión de signo de Kotlin convierte `0xC4` en `-60` y corrompe el resultado con un peso negativo.

</details>

#### Integración final de la app del repartidor

Conecta las piezas del módulo en un flujo end-to-end verificable en emulador o dispositivo físico:

1. Al entrar en la geocerca de la parada (`GeofencingEvent`), inicia el `ForegroundService` de entrega y habilita la captura con CameraX + lectura de código de barras ML Kit.
2. Comparte el comprobante generado a través de `FileProvider` (`content://`) sin exponer rutas `file://`, y lee el peso desde el periférico BLE simulado.
3. Valida compilación y pruebas instrumentadas de permisos y servicios:

```bash
./gradlew :app:lintDebug :app:testDebugUnitTest
```

> **Hacia dónde vamos:** En el [Módulo 9: Compose profesional](/curso/android/9) continuarás dentro de tu misma carpeta viva `~/labs/android/aurora-android` (sin empezar en carpetas desconectadas) para avanzar hacia **Compose profesional — layouts, formularios, listas y efectos**.
