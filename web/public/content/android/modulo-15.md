# Módulo 15: Android en producción — seguridad, sincronización y calidad

Una app móvil se ejecuta en un dispositivo que puede perderse, restaurarse, quedarse días sin red o recibir intents de otras aplicaciones. El APK puede inspeccionarse y la versión instalada puede permanecer meses. Este módulo endurece el proyecto final considerando esas condiciones en lugar de asumir un dispositivo confiable y siempre conectado.

> **De dónde venimos:** En el [Módulo 14: Compose Master](/curso/android/14) cerraste *Práctica verificable de Compose Master*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/android/aurora-android` (proyecto **Aplicación del repartidor Android (aurora-android)**) para dar el siguiente paso lógico: **Android en producción — seguridad, sincronización y calidad**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/android/aurora-android`.

## Aprende construyendo

### Tema 1: El sistema operativo conecta tu app con entradas externas · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- validar estructuralmente un deep link entrante (scheme, host, path y segmentos) antes de navegar o leer datos;
- exigir comprobación explícita de autenticación y autorización de sesión sobre el recurso solicitado;
- explicar por qué cualquier `Intent` o URI recibido desde otra app es entrada externa no confiable.

> **Problema real:** Una app exporta una `Activity` con un `intent-filter` para `https://tasks.example.com/tasks/{id}`, asume que solo su propia web la invocará y ejecuta un borrado o muestra datos privados sin verificar el `host` ni si el usuario autenticado tiene permiso sobre ese `id`. Cualquier app instalada puede disparar ese `Intent` con un ID manipulado.

> **Modelo mental:** Todo componente exportado (`Activity`, `Receiver`, `Service`, `Provider`) es un puerto público en la frontera de tu app: el sistema operativo solo entrega el sobre (`Intent`), pero tu código es la aduana que verifica origen, formato y permisos de sesión antes de abrir la puerta.

#### Glosario del tema

**Deep link**
- **Definición técnica:** URI (`https://...` o esquema personalizado) declarada en un `intent-filter` que permite al sistema enrutar un `Intent` hacia una pantalla concreta de la app.
- **En palabras sencillas:** Un enlace que abre directamente una vista interna de tu app en lugar de la pantalla principal.
- **Ejemplo:** `https://tasks.example.com/tasks/42` procesado por `parseTaskLink(uri, sesionPuedeLeer)`.
- **Error típico:** Confiar solo en `uri.lastPathSegment` sin validar `scheme`, `host` ni la estructura exacta de `pathSegments`.

**Componente exportado (`android:exported`)**
- **Definición técnica:** Atributo del `AndroidManifest.xml` que indica si otras aplicaciones o el sistema pueden iniciar o interactuar con ese componente.
- **En palabras sencillas:** El interruptor que decide si una pantalla o servicio queda accesible desde fuera de tu propia aplicación.
- **Ejemplo:** Una `Activity` con `<intent-filter>` de navegador debe definir `android:exported="true"`, por lo que exige validación defensiva de su `Intent`.
- **Error típico:** Dejar componentes internos exportados o asumir que `exported="true"` solo acepta tráfico de App Links verificados sin comprobarlo en código.

**Entrada no confiable**
- **Definición técnica:** Cualquier dato proveniente de extras de `Intent`, URIs externos, portapapeles o parámetros web que un atacante local puede forjar antes de entregarlo a tu proceso.
- **En palabras sencillas:** Datos que llegan de afuera de tu app y que pueden venir alterados aunque parezcan normales.
- **Ejemplo:** Un extra `isAdmin = true` o un `taskId` perteneciente a otra cuenta inyectado mediante `adb shell am start` o una app maliciosa.
- **Error típico:** Ejecutar acciones destructivas o cambios de estado inmediatamente al recibir el `Intent` sin confirmación del usuario ni autorización en servidor/sesión.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```
┌── otra app/web ──▶ intent/deep link ──▶ componente exportado ──┐
└──────────┬───────────────────────────────────────┘
           │
           ▼
     validar FORMA (scheme, host, path)
           │
           ▼
     autenticar/autorizar (¿esta sesión puede leer ESTE recurso?)
           │
           ▼
     confirmar efecto (nunca acción destructiva directa)
```

```bash
# compila con Gradle el archivo Kotlin generado a continuación
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
mkdir -p app/src/main/kotlin/com/academia/android
```

Crea el archivo `app/src/main/kotlin/com/academia/android/ValidacionDeepLink.kt`:

```kotlin
package com.academia.android

import android.net.Uri

class SesionInvalidaException(mensaje: String) : Exception(mensaje)

fun parseTaskLink(uri: Uri, sesionPuedeLeer: (String) -> Boolean): String {
    require(uri.scheme == "https") { "scheme inválido: ${uri.scheme}" }
    require(uri.host == "tasks.example.com") { "host inválido: ${uri.host}" }
    require(uri.pathSegments.size == 2 && uri.pathSegments.first() == "tasks") { "path inválido" }
    val id = uri.pathSegments.last()
    if (!sesionPuedeLeer(id)) throw SesionInvalidaException("sesión no autorizada para leer $id")
    return id
}
```

```bash
./gradlew :app:compileDebugKotlin
```

> **Trampa común:** Validar únicamente `uri.path?.startsWith("/tasks")` permite que rutas como `/tasks/42/delete` o esquemas `http://` sin cifrar pasen el filtro, o que `intent.getStringExtra(...)` sobreescriba parámetros si no se valida la sesión antes de actuar.

#### Ejercicio verificable 1
Avanzado. Si `parseTaskLink` recibe `Uri.parse("http://tasks.example.com/tasks/42")` con una sesión autorizada, ¿qué comprobación detiene el flujo y qué excepción lanza?

<details>
<summary>Ver solución comentada</summary>

La primera línea de validación `require(uri.scheme == "https")` falla porque el esquema recibido es `"http"` y no `"https"`. En Kotlin, `require(...)` lanza `IllegalArgumentException` con el mensaje `"scheme inválido: http"` antes de consultar la sesión.

</details>

**Respuesta esperada:** La comprobación de `uri.scheme == "https"`, lanzando `IllegalArgumentException`

</details>

### Tema 2: Proteger datos exige conocer copias y ciclo de vida · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- generar y usar claves no exportables dentro de `AndroidKeyStore` con cifrado autenticado AES-GCM (AEAD);
- distinguir qué superficies del dispositivo conservan copias adicionales de un dato sensible fuera de la base de datos cifrada;
- aplicar controles complementarios sobre backups, logs, notificaciones y portapapeles.

> **Problema real:** Un equipo cifra los tokens en Room o SharedPreferences, pero deja `android:allowBackup="true"`, imprime el objeto completo en `Log.d` durante un crash o muestra el código de verificación completo en una notificación visible en la pantalla bloqueada. El dato queda expuesto aunque el archivo local esté cifrado.

> **Modelo mental:** Cifrar el almacenamiento es cerrar la caja fuerte; controlar backups, logs, capturas recientes, notificaciones y portapapeles es asegurarte de no dejar fotocopias de la clave encima de la mesa.

#### Glosario del tema

**AndroidKeyStore**
- **Definición técnica:** Contenedor criptográfico del sistema respaldado por hardware (TEE/StrongBox cuando está disponible) que almacena material de claves sin permitir su exportación al espacio de memoria de la app.
- **En palabras sencillas:** Una bóveda del sistema donde la clave se crea y se usa dentro del chip de seguridad sin que tu código pueda leer sus bytes.
- **Ejemplo:** `KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore")` con alias `"local_sensitive_v1"`.
- **Error típico:** Guardar una clave AES generada en disco junto al dato cifrado o codificarla como constante en Kotlin.

**Cifrado autenticado (AEAD / AES-GCM)**
- **Definición técnica:** Modo de cifrado que proporciona simultáneamente confidencialidad e integridad mediante una etiqueta de autenticación (tag) y un vector de inicialización (IV) único por operación.
- **En palabras sencillas:** Cifrado que no solo oculta el contenido, sino que detecta si alguien manipuló un solo bit del texto cifrado.
- **Ejemplo:** Configurar `BLOCK_MODE_GCM` y `ENCRYPTION_PADDING_NONE` en `KeyGenParameterSpec.Builder`.
- **Error típico:** Reutilizar el mismo IV/nonce con la misma clave AES-GCM o usar AES-ECB, que filtra patrones del texto original.

**Superficie de copias residuales**
- **Definición técnica:** Conjunto de canales del SO donde persisten copias en claro de datos procesados por la UI o capa de red (Auto Backup, Logcat, crashlytics, notificaciones, `FLAG_SECURE`, clipboard).
- **En palabras sencillas:** Todos los lugares secundarios donde Android guarda o muestra un dato aunque tu base de datos esté cifrada.
- **Ejemplo:** Desactivar backup de archivos sensibles en `data_extraction_rules.xml` y omitir tokens en excepciones enviadas a crash reporting.
- **Error típico:** Asumir que usar Keystore protege automáticamente textos mostrados en notificaciones o registrados en `Log`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```
┌── dato sensible ──▶ ¿necesario guardarlo? ──▶ storage privado ──▶ cifrado (Keystore) ┐
└──────────────────────────────────────────────────────────────┘
                         copias adicionales que el cifrado de Room NO alcanza:
                         backup | logs | crash reports | notificación | clipboard
```

```bash
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
mkdir -p app/src/main/kotlin/com/academia/android
```

Crea el archivo `app/src/main/kotlin/com/academia/android/CifradoSensible.kt`:

```kotlin
package com.academia.android

import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import javax.crypto.KeyGenerator

fun generarClaveEnKeystore() {
    val generador = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore")
    generador.init(
        KeyGenParameterSpec.Builder(
            "local_sensitive_v1",
            KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT,
        )
            .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
            .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
            .build(),
    )
    generador.generateKey() // material de clave NO exportable, vive dentro del Keystore
}
```

```bash
./gradlew :app:compileDebugKotlin
```

> **Trampa común:** Reutilizar la clave de `AndroidKeyStore` en modo `BLOCK_MODE_GCM` especificando un IV fijo (`setRandomizedEncryptionRequired(false)` con IV constante) rompe por completo la confidencialidad y autenticidad de AES-GCM en cuanto cifras dos mensajes distintos.

#### Ejercicio verificable 2
Avanzado. En `generarClaveEnKeystore()`, ¿qué propiedad garantiza que el material de la clave AES-GCM nunca pueda extraerse del dispositivo ni leerse como `ByteArray` desde tu código Kotlin?

<details>
<summary>Ver solución comentada</summary>

El proveedor `"AndroidKeyStore"` pasado a `KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore")` crea y resguarda la clave dentro del almacén seguro del sistema (y en hardware TEE/StrongBox cuando el dispositivo lo soporta), exponiendo solo un manejador (`SecretKey`) cuyo `encoded` es `null`.

</details>

**Respuesta esperada:** El uso del proveedor `"AndroidKeyStore"` al generar la clave

</details>

### Tema 3: Offline-first necesita un protocolo de cambios · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- diseñar un patrón outbox atómico en Room donde el estado local y la mutación pendiente se escriben en la misma transacción;
- asignar un `operationId` único por intención de usuario para garantizar idempotencia en reintentos de red;
- definir políticas explícitas ante conflictos `409` apoyadas en `baseVersion` en lugar de sobrescribir ciegamente con "last-write-wins".

> **Problema real:** Un repartidor renombra o cierra una tarea en un sótano sin cobertura. Si la app solo envía la petición HTTP al recuperar red sin `operationId` ni `baseVersion`, un reintento de WorkManager puede duplicar efectos o pisar silenciosamente una actualización hecha por otro operador desde el panel web.

> **Modelo mental:** En offline-first la UI nunca habla directamente con la red: escribe su intención en un libro mayor local (`Room` + tabla `outbox` en una única `@Transaction`), y un mensajero en segundo plano (`WorkManager`) drena la cola con recibos idempotentes hasta que el servidor confirma o reporta conflicto.

#### Glosario del tema

**Patrón Outbox**
- **Definición técnica:** Estrategia de persistencia en la que la actualización del modelo local y el registro de la operación pendiente de sincronizar se ejecutan dentro de una misma transacción ACID.
- **En palabras sencillas:** Anotar el cambio en tu libreta y dejar la carta en la bandeja de salida en un solo paso indivisible para no perder ni duplicar trabajo si la app se cierra.
- **Ejemplo:** Guardar el nuevo título de la tarea y la fila `PendingMutation` bajo `@Transaction` en Room antes de encolar `WorkManager`.
- **Error típico:** Guardar en Room primero y escribir la cola outbox después (o solo en memoria), perdiendo la sincronización si el proceso muere entre ambos pasos.

**Idempotencia por `operationId`**
- **Definición técnica:** Propiedad de un endpoint que recibe un identificador único generado por el cliente (`UUID`) y garantiza que repetir exactamente la misma petición produce el mismo efecto una sola vez.
- **En palabras sencillas:** Poner un número de folio único a cada envío para que, si el servidor lo recibe dos veces por mala señal, no ejecute la acción por duplicado.
- **Ejemplo:** `PendingMutation(operationId = UUID.randomUUID().toString(), ...)` enviado en el cuerpo o cabecera de reintento.
- **Error típico:** Generar un nuevo `UUID` en cada reintento del worker en vez de persistirlo junto a la mutación original.

**Resolución explícita de conflictos (`baseVersion`)**
- **Definición técnica:** Control de concurrencia optimista que compara la versión sobre la que el cliente editó (`baseVersion`) contra la versión actual en servidor, devolviendo `409 Conflict` si divergieron.
- **En palabras sencillas:** Avisar al servidor "yo edité sobre la versión 3"; si alguien ya publicó la versión 4, el servidor frena el choque en vez de borrar el trabajo ajeno.
- **Ejemplo:** Responder a un HTTP `409` marcando el registro local en estado de conflicto visible para que el usuario elija conservar o descartar.
- **Error típico:** Aplicar "last-write-wins" por marca de tiempo del teléfono, cuyo reloj puede estar desfasado respecto al servidor.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```
┌── UI ──▶ Room (fuente local) + outbox op-42 (UNA transacción) ─┐
└──────────┬───────────────────────────────────────┘
           │ WorkManager drena al volver la red
           ▼
┌── API (idempotente por operation ID) ──────────────────────┐
│  accepted + version   O   409 conflict + version actual        │
└──────────┬───────────────────────────────────────┘
           ▼
     Room TX: aplicar y limpiar outbox   O   marcar conflicto visible a la UI
```

```bash
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
mkdir -p app/src/main/kotlin/com/academia/android
```

Crea el archivo `app/src/main/kotlin/com/academia/android/OutboxOffline.kt`:

```kotlin
package com.academia.android

import java.util.UUID

data class PendingMutation(
    val operationId: String,
    val entityId: String,
    val baseVersion: Long,
    val kind: String,
    val payload: String,
)

class OutboxRepository {
    // en Room real: @Transaction — ambas escrituras en la MISMA transacción
    fun renameOffline(taskId: String, title: String, baseVersion: Long): PendingMutation {
        val mutacion = PendingMutation(
            operationId = UUID.randomUUID().toString(),
            entityId = taskId,
            baseVersion = baseVersion,
            kind = "rename",
            payload = title,
        )
        return mutacion
    }
}
```

```bash
./gradlew :app:compileDebugKotlin
```

> **Trampa común:** Generar `UUID.randomUUID()` dentro del worker de red al momento de reintentar en lugar de persistirlo en la tabla `outbox` al ocurrir la acción del usuario anula por completo la idempotencia: cada reintento parecerá una operación nueva.

#### Ejercicio verificable 3
Avanzado. ¿Por qué `PendingMutation` incluye tanto `operationId` como `baseVersion` cuando la app trabaja offline?

<details>
<summary>Ver solución comentada</summary>

`operationId` permite al backend deduplicar reintentos de red de una misma intención del usuario (idempotencia), mientras que `baseVersion` permite detectar mediante concurrencia optimista (por ejemplo HTTP `409`) si otro cliente modificó la entidad en el servidor mientras el dispositivo estuvo sin conexión.

</details>

**Respuesta esperada:** `operationId` garantiza idempotencia en reintentos y `baseVersion` detecta conflictos de concurrencia

</details>

### Tema 4: La calidad se opera por dispositivo y versión · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- detectar operaciones de I/O o cálculo pesado en el hilo principal que provocan ANR y moverlas con `withContext(io)`;
- inyectar el `CoroutineDispatcher` en repositorios para probar comportamiento determinista en tests unitarios;
- estructurar un rollout gradual con gates automáticos y monitoreo de Android Vitals por versión y dispositivo.

> **Problema real:** Un repositorio lee archivos de configuración o JSON desde el hilo principal durante el arranque; en equipos de gama baja supera los 5 segundos y dispara un ANR en Android Vitals. Además, al publicar directamente al 100 % de usuarios sin staged rollout, una regresión en un modelo específico afecta a toda la base instalada antes de poder detenerla.

> **Modelo mental:** La calidad en producción es un circuito cerrado: pruebas locales y main-safety previenen el fallo antes de compilar; el despliegue escalonado (`5% -> 20% -> 100%`) limita el radio de explosión mientras Android Vitals confirma que la versión es sana por familia de dispositivos.

#### Glosario del tema

**ANR (Application Not Responding)**
- **Definición técnica:** Diálogo y evento de telemetría generado por el sistema cuando el hilo principal (`main`) permanece bloqueado sin procesar eventos de entrada durante más de 5 segundos (o un `BroadcastReceiver` tarda demasiado en `onReceive`).
- **En palabras sencillas:** Cuando la pantalla se congela porque pusiste a trabajar al hilo de interfaz leyendo disco o red de forma síncrona.
- **Ejemplo:** Invocar `archivo.readText()` directamente en `Main` en vez de envolverlo en `withContext(Dispatchers.IO)`.
- **Error típico:** Marcar una función con `suspend` creyendo que eso la cambia de hilo automáticamente, sin usar `withContext(...)`.

**Main-safety**
- **Definición técnica:** Propiedad de una función `suspend` que garantiza que puede llamarse desde `Dispatchers.Main` sin bloquearlo porque ella misma cambia al dispatcher apropiado (`IO` o `Default`).
- **En palabras sencillas:** Una función asíncrona bien diseñada que se encarga de moverse al hilo secundario correcto sin exigirle al ViewModel que recuerde hacerlo.
- **Ejemplo:** `suspend fun load(archivo: File) = withContext(io) { archivo.readText() }` con `io` inyectable en el constructor.
- **Error típico:** Hardcodear `Dispatchers.IO` dentro del método sin permitir inyectarlo en constructor, dificultando los tests con `StandardTestDispatcher`.

**Staged Rollout y Android Vitals**
- **Definición técnica:** Estrategia de distribución en Google Play que libera una versión a un porcentaje reducido de usuarios mientras se vigilan tasas de crashes, ANRs y fotogramas lentos antes de ampliar el porcentaje.
- **En palabras sencillas:** Sacar la actualización primero al 5 % de los teléfonos y vigilar las métricas de salud antes de enviarla a todo el mundo.
- **Ejemplo:** Detener un despliegue al 5 % cuando Android Vitals muestra un pico de ANR en Android 14 y aplicar un hotfix o kill switch.
- **Error típico:** Liberar directamente al 100 % sin validar R8 (`bundleRelease`) ni observar métricas segmentadas por versión de Android.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```
┌── commit ──▶ tests/benchmark ──▶ internal ──▶ staged 5% ──▶ vitals por versión ┐
└──────────┬───────────────────────────────────────────────┘
           │
     ┌─────┴─────┐
     ▼             ▼
   sano         regresión
     │             │
  ampliar    detener + hotfix/kill switch
```

```bash
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
mkdir -p app/src/main/kotlin/com/academia/android
```

Crea el archivo `app/src/main/kotlin/com/academia/android/RepositorioMainSafe.kt`:

```kotlin
package com.academia.android

import kotlinx.coroutines.CoroutineDispatcher
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.File

class FileRepository(
    private val io: CoroutineDispatcher = Dispatchers.IO
) {
    suspend fun load(archivo: File): String = withContext(io) {
        archivo.readText() // I/O síncrono, pero movido explícitamente FUERA del hilo principal
    }
}
```

```bash
./gradlew :app:compileDebugKotlin
```

> **Trampa común:** Asumir que declarar `suspend fun load(...)` evita el ANR por sí solo: una función `suspend` se ejecuta en el hilo del llamador (habitualmente `Dispatchers.Main` desde `viewModelScope`) hasta que explícitamente cambies de contexto con `withContext(io)`.

#### Ejercicio verificable 4
Avanzado. En `FileRepository`, ¿qué ventaja aporta recibir `private val io: CoroutineDispatcher = Dispatchers.IO` en el constructor en lugar de usar `Dispatchers.IO` directamente dentro de `withContext`?

<details>
<summary>Ver solución comentada</summary>

Inyectar el `CoroutineDispatcher` por constructor mantiene `Dispatchers.IO` como valor por defecto en producción para garantizar main-safety al ejecutar `archivo.readText()`, pero permite sustituirlo en pruebas unitarias por un `TestDispatcher` (como `StandardTestDispatcher` o `UnconfinedTestDispatcher`) para lograr ejecución determinista sin depender de hilos reales.

</details>

**Respuesta esperada:** Permite inyectar un `TestDispatcher` en pruebas unitarias manteniendo `Dispatchers.IO` por defecto en producción

</details>

#### Privacidad, dispositivos grandes y auditoría de release

1. **Privacidad y pantallas grandes:** adapta la UI con `WindowSizeClass` (Compact/Medium/Expanded), habilita edge-to-edge sin ocultar acciones tras barras del sistema y declara solo los permisos granulares imprescindibles (Photo Picker sin pedir acceso total a galería).
2. **Verificación antes de subir un `.aab`:** ejecuta las pruebas en emulador compacto y tablet junto con el build con R8 activo:

```bash
./gradlew testDebugUnitTest connectedDebugAndroidTest bundleRelease
```

3. **Ampliación recomendada:** agrega un worker de WorkManager con política `ExistingWorkPolicy.KEEP` y backoff exponencial para sincronizar operaciones offline pendientes tras pérdida de conectividad.

### Tema 5: Del dispositivo al diagnóstico: SoC, memoria, límites térmicos y arranque verificado · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- capturar evidencias reproducibles de memoria, estado térmico y estado de arranque verificado mediante `adb shell`;
- documentar contexto de prueba (hora, acción previa y compilación) para comparar dos muestras de diagnóstico;
- distinguir entre correlación observada en métricas del sistema y causalidad demostrada, así como entre telemetría y garantías de seguridad.

> **Problema real:** Un usuario reporta que la app se vuelve lenta y se cierra tras diez minutos de ruta bajo el sol. Sin capturar memoria (`dumpsys meminfo`), estado térmico (`dumpsys thermalservice`) ni comprobar el estado del dispositivo (`ro.boot.verifiedbootstate`), el equipo intenta optimizar la UI a ciegas sin notar que el SoC entró en estrangulamiento térmico o que hubo fuga de memoria nativa.

> **Modelo mental:** Antes de optimizar o acusar a una pantalla, toma una fotografía clínica del sistema en dos instantes (reposo y carga) registrando memoria, estado térmico y propiedades del arranque; las cifras muestran qué cambió junto a la acción, pero demostrar la causa exige aislar la variable y repetir la prueba.

#### Glosario del tema

**`dumpsys meminfo`**
- **Definición técnica:** Comando de diagnóstico del servicio de actividad de Android que desglosa el consumo de RAM de un proceso (PSS, Java Heap, Native Heap, gráficos y code).
- **En palabras sencillas:** La radiografía de cuánta memoria está ocupando exactamente tu app por tipo de recurso en ese instante.
- **Ejemplo:** `adb shell dumpsys meminfo com.example.restauracion > memoria.txt` antes y después de recorrer un flujo pesado.
- **Error típico:** Mirar una única cifra aislada de VSS en lugar de comparar el PSS total y las asignaciones retenidas entre dos muestras bajo la misma secuencia de uso.

**`dumpsys thermalservice`**
- **Definición técnica:** Servicio del sistema que reporta sensores térmicos y el nivel actual de mitigación o estrangulamiento (*throttling*) que el SoC aplica al CPU/GPU.
- **En palabras sencillas:** El informe que indica si el teléfono está sobrecalentado y reduciendo su propia velocidad para proteger el hardware.
- **Ejemplo:** Capturar `adb shell dumpsys thermalservice > termico.txt` cuando el rendimiento de scroll cae tras usar cámara y GPS simultáneamente.
- **Error típico:** Confundir una caída de FPS causada por estrangulamiento térmico del dispositivo con una regresión reciente de código en Compose.

**`ro.boot.verifiedbootstate`**
- **Definición técnica:** Propiedad de solo lectura del sistema que refleja el resultado de Android Verified Boot al arrancar (por ejemplo `green` en arranque íntegro verificado u `orange` con bootloader desbloqueado).
- **En palabras sencillas:** La señal del sistema que indica si el arranque del teléfono conserva la firma original de fábrica o fue desbloqueado.
- **Ejemplo:** `adb shell getprop ro.boot.verifiedbootstate > arranque.txt` para dejar constancia del entorno donde se tomaron las mediciones.
- **Error típico:** Tratar una propiedad de sistema leída localmente en el dispositivo como prueba infalible de seguridad frente a entornos modificados o rooteados.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    D["Dispositivo de laboratorio"] --> M1["dumpsys meminfo"]
    D --> M2["dumpsys thermalservice"]
    D --> M3["getprop ro.boot.verifiedbootstate"]
    M1 --> F["Tres archivos y README con hora y acción"]
    M2 --> F
    M3 --> F
    F --> C["Comparar dos muestras"]
    C --> N["Correlación observada, no causalidad demostrada"]
```

1. **Captura en paralelo de tres capas del dispositivo:** Sobre el mismo instante de prueba ejecutas `dumpsys meminfo` (PSS y uso de heap del proceso), `dumpsys thermalservice` (nivel de estrangulamiento térmico del SoC) y `getprop ro.boot.verifiedbootstate` (integridad del arranque) guardando cada salida en un archivo distinto.
2. **Registro de contexto temporal:** Agrupas los tres volcados junto a un `README` con hora exacta y acción ejecutada (reposo frente a carga) para que las métricas queden ancladas a un escenario reproducible.
3. **Comparación sin saltar a conclusiones:** Al contrastar dos muestras detectas qué subió junto con la degradación (por ejemplo, temperatura o memoria nativa), pero esa variación refleja correlación observada y exige aislar variables antes de afirmar causalidad.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```bash
mkdir diagnostico-android
cd diagnostico-android
adb devices
adb shell dumpsys -l
```

```bash
adb shell dumpsys meminfo com.example.restauracion > memoria.txt
adb shell dumpsys thermalservice > termico.txt
adb shell getprop ro.boot.verifiedbootstate > arranque.txt
```

> **Trampa común:** Comparar `memoria.txt` y `termico.txt` tomados en momentos distintos sin anotar la hora ni las acciones ejecutadas en la app convierte el diagnóstico en ruido; además, asumir que una correlación temporal (sube la temperatura y baja el FPS) prueba un bug único de tu código sin aislar el escenario lleva a diagnósticos erróneos.

#### Ejercicio verificable 5
Avanzado. ¿Qué propiedad de sistema consultada con `adb shell getprop` permite conocer el estado reportado de Android Verified Boot en el dispositivo de laboratorio y qué limitación tiene frente a una garantía criptográfica remota?

<details>
<summary>Ver solución comentada</summary>

La propiedad es `ro.boot.verifiedbootstate`. Aunque informa si el dispositivo arrancó con integridad verificada (`green`) o bootloader desbloqueado (`orange`), es una lectura local del entorno del dispositivo útil para documentar condiciones de diagnóstico, no una atestación criptográfica verificada en servidor como Play Integrity API.

</details>

**Respuesta esperada:** `ro.boot.verifiedbootstate`; es una propiedad local de diagnóstico y no sustituye una atestación verificada en servidor

</details>

> **Hacia dónde vamos:** En el [Módulo 16: Publicación](/curso/android/16) continuarás dentro de tu misma carpeta viva `~/labs/android/aurora-android` (sin empezar en carpetas desconectadas) para avanzar hacia **Publicación en Google Play**.
