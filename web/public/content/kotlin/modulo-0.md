# Módulo 0: Kotlin aplicado a Android

> **Requisitos de este curso:** [Fundamentos](/curso/foundations). Lo que esos cursos enseñan aquí se usa sin volver a explicarlo; si algo no te suena, vuelve a su capítulo antes de seguir.


## Antes de comenzar: instala Android Studio y un dispositivo de prueba

No necesitas un teléfono Android. Android Studio incluye el SDK, Gradle y un emulador. Descarga la versión estable desde [developer.android.com/studio](https://developer.android.com/studio) y conserva las opciones recomendadas del asistente.

- **Windows:** activa la virtualización en BIOS/UEFI; Android Studio puede solicitar Windows Hypervisor Platform. Evita carpetas de proyecto sincronizadas por OneDrive.
- **macOS:** elige la descarga para Apple Silicon o Intel según tu Mac. En Apple Silicon usa imágenes de emulador ARM64.
- **Linux:** instala los paquetes de virtualización/KVM de tu distribución, agrega tu usuario al grupo `kvm` y reinicia sesión.

En **SDK Manager** instala Android SDK Platform, Build-Tools y Platform-Tools. En **Device Manager** crea un dispositivo Pixel con una imagen estable. Crea un proyecto **Empty Activity**, Kotlin y Jetpack Compose, con nombre `academia-android` y *Package name* `com.academia.android` (los módulos siguientes escriben en ese paquete; con otro paquete, el manifiesto lanzaría una `MainActivity` distinta a la del curso); espera a que termine "Gradle Sync" y pulsa Run.

Comprueba también la terminal integrada:

```bash
./gradlew tasks          # macOS/Linux (invoca Gradle vía el wrapper)
.\gradlew.bat tasks      # Windows
adb devices
```

El emulador debe aparecer como `device`. Si figura `unauthorized`, acepta el diálogo del dispositivo; si no aparece, reinicia ADB desde Device Manager. La primera sincronización puede tardar porque descarga dependencias: no la canceles mientras haya actividad de red.

## Mapa de la ruta

«Android con Jetpack Compose» tiene 19 módulos en 4 etapas. Cada etapa se apoya en la anterior; usa la tabla para saltar a un módulo concreto.

```mermaid
flowchart LR
    E0["Fundamentos<br/>módulos 0–2"]
    E1["Aplicación<br/>módulos 3–5"]
    E2["Integración<br/>módulos 6–8, 15 y 17"]
    E3["Experto<br/>módulos 9–14, 16 y 18"]
    E0 --> E1
    E1 --> E2
    E2 --> E3
```

| Módulo | Etapa | Qué aprendes |
|---|---|---|
| 0 | Fundamentos | [Kotlin aplicado a Android](/curso/kotlin/0) |
| 1 | Fundamentos | [Ciclo de vida: Activities y ViewModel](/curso/android/0) |
| 2 | Fundamentos | [Jetpack Compose: UI declarativa](/curso/android/1) |
| 3 | Aplicación | [Navegación con Navigation Compose y Predictive Back](/curso/android/2) |
| 4 | Aplicación | [Estado con StateFlow y Compose](/curso/android/3) |
| 5 | Aplicación | [Networking con Retrofit/Ktor](/curso/android/4) |
| 6 | Integración | [Persistencia local con Room](/curso/android/5) |
| 7 | Integración | [Inyección de dependencias con Hilt](/curso/android/6) |
| 8 | Integración | [Trabajo en segundo plano](/curso/android/7) |
| 9 | Experto | [Testing en Android](/curso/android/8) |
| 10 | Experto | [Performance, Material 3 y accesibilidad](/curso/android/9) |
| 11 | Experto | [Publicación en Google Play](/curso/android/10) |
| 12 | Experto | [Proyecto integrador: app Android completa](/curso/android/11) |
| 13 | Experto | [Android en producción: seguridad, sincronización y calidad](/curso/android/12) |
| 14 | Experto | [Compose Master: pruebas, accesibilidad y animación](/curso/android/13) |
| 15 | Integración | [Android como plataforma: Intents, broadcasts, servicios y content providers](/curso/android/14) |
| 16 | Experto | [Android profesional: privacidad, datos, escala e identidad](/curso/android/15) |
| 17 | Integración | [Compose profesional: layouts, formularios, listas y efectos](/curso/android/16) |
| 18 | Experto | [Build profesional: variantes, módulos, optimización y CI](/curso/android/17) |

## Aprende construyendo


### Tema 1: Estructura de un proyecto Android Studio · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Ubicar con precisión dónde viven el código Kotlin (`src/main/java`), los recursos (`res/`), el manifiesto (`AndroidManifest.xml`) y la configuración de compilación (`build.gradle.kts`).
- Explicar por qué Android separa el código fuente compilado de los recursos estáticos y los metadatos de build.
- Compilar y ejecutar las pruebas locales del proyecto desde terminal con el Gradle Wrapper (`./gradlew`).

> **Problema real:** Un desarrollador nuevo coloca lógica de negocio con reglas de batería directamente dentro de un archivo de recursos o modifica `build.gradle.kts` del nivel raíz en vez del módulo `app/`, rompiendo el sync de Gradle y sin entender por qué `./gradlew assembleDebug` no encuentra sus dependencias.

> **Modelo mental:** Un proyecto Android sigue una separación estricta por responsabilidad: **`app/src/main/java/`** contiene lógica y pantallas en Kotlin, **`app/src/main/res/`** guarda activos que Android resuelve según el dispositivo (textos, iconos, colores), **`AndroidManifest.xml`** es el contrato con el sistema operativo y **`app/build.gradle.kts`** es la receta que le dice a Gradle cómo compilar y empaquetar todo en un APK/AAB.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    APP["app/"]
    SRC["src/main/"]
    JAVA["java/com/miapp/ ← código Kotlin"]
    RES["res/"]
    VALUES["values/strings.xml ← textos externalizados"]
    DRAWABLE["drawable/ ← imágenes/iconos"]
    MANIFEST["AndroidManifest.xml ← componentes, permisos"]
    GRADLE["build.gradle.kts ← dependencias del módulo"]

    APP --> SRC
    APP --> GRADLE
    SRC --> JAVA
    SRC --> RES
    SRC --> MANIFEST
    RES --> VALUES
    RES --> DRAWABLE
```

1. Al ejecutar `./gradlew assembleDebug`, Gradle lee `app/build.gradle.kts` para resolver dependencias y configurar el plugin `com.android.application` del módulo `app/`.
2. Desde `app/src/main/`, el compilador procesa el código Kotlin en `java/com/miapp/`, empaqueta los textos de `res/values/strings.xml` y gráficos de `res/drawable/`, e integra los permisos y componentes de `AndroidManifest.xml`.
3. El resultado es un **APK/AAB instalable** con responsabilidades separadas, evitando mezclar lógica de negocio en `res/` o romper el sync editando el `build.gradle.kts` raíz.

#### Glosario del tema

- **Gradle Wrapper (`./gradlew`):** Script versionado dentro del repositorio que descarga y ejecuta la versión exacta de Gradle del proyecto, garantizando builds reproducibles en cualquier máquina y CI.
- **Source set (`src/main`, `src/test`):** Convención de directorios que separa el código de producción (`main`) de las pruebas unitarias locales (`test`) y de las pruebas instrumentadas en dispositivo (`androidTest`).
- **Módulo `app`:** Módulo principal de aplicación Android configurado con el plugin `com.android.application`, responsable de producir el paquete instalable (APK o AAB).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p academia-android
cd academia-android
# (genera el proyecto "Empty Activity" con Android Studio dentro de esta carpeta)
find app/src/main -maxdepth 3 -type d
cat app/build.gradle.kts | grep -A3 "^android {"
```

```bash
./gradlew assembleDebug
./gradlew test
```

```bash
grep -rn "app_name" app/src/main/res/values/strings.xml
grep -n "app_name\|ic_launcher" app/src/main/AndroidManifest.xml
```

```kotlin
package com.rutaflow.core

enum class RouteActivity { STILL, WALKING, DRIVING }

data class LocationPolicy(val intervalMs: Long, val minDistanceMeters: Float)

fun locationPolicy(activity: RouteActivity, batteryPercent: Int): LocationPolicy {
    require(batteryPercent in 0..100) { "La batería debe estar entre 0 y 100" }
    return when {
        batteryPercent < 20 -> LocationPolicy(intervalMs = 120_000, minDistanceMeters = 100f)
        activity == RouteActivity.DRIVING -> LocationPolicy(5_000, 10f)
        activity == RouteActivity.WALKING -> LocationPolicy(15_000, 25f)
        else -> LocationPolicy(60_000, 50f)
    }
}
```

> **Trampa común:** Editar archivos dentro de `app/build/` (código generado) o ejecutar un `gradle` instalado globalmente en lugar de `./gradlew`. Los archivos bajo `build/` se borran en cada `./gradlew clean`, y usar un Gradle global con versión distinta suele romper el plugin de Android Gradle (AGP).

#### Ejercicio verificable 1
En la función `locationPolicy(RouteActivity.DRIVING, batteryPercent = 15)`, ¿qué `LocationPolicy` devuelve y por qué no devuelve el intervalo de `5_000` ms?

**Respuesta esperada:** Devuelve `LocationPolicy(intervalMs = 120_000, minDistanceMeters = 100f)` porque la expresión `when` evalúa las ramas en orden y la regla de ahorro de energía (`batteryPercent < 20`) tiene prioridad sobre la actividad `DRIVING`.

</details>

### Tema 2: Recursos externalizados · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Externalizar textos de interfaz en `res/values/strings.xml` y ofrecer traducciones alternativas en carpetas cualificadas como `res/values-en/strings.xml`.
- Explicar el mecanismo de resolución y *fallback* automático que usa Android para elegir recursos según idioma, modo oscuro y densidad de pantalla.
- Validar sintaxis XML y detectar claves sin traducir desde la línea de comandos antes de compilar.

> **Problema real:** Una aplicación comercial escribe todos los textos literales directamente en los `@Composable` (`Text("Bienvenido")`). Cuando la empresa expande el producto a usuarios de habla inglesa, el equipo debe rastrear cientos de archivos Kotlin a mano, olvidando mensajes de error que siguen apareciendo en español en teléfonos configurados en inglés.

> **Modelo mental:** Los directorios bajo `res/` forman un sistema de capas con **calificadores de configuración** (`-en`, `-night`, `-xhdpi`). Tu código siempre pide un identificador simbólico (`R.string.titulo_bienvenida`) y Android selecciona en tiempo de ejecución el archivo más específico que coincide con el dispositivo, cayendo automáticamente al directorio base (`res/values/`) si falta alguna clave.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    DEFAULT["res/values/strings.xml (por defecto)<br/>string name='titulo' → Bienvenido"]
    SEL{"Android elige según configuración del dispositivo"}
    ES["values-es/ (idioma español)"]
    NIGHT["values-night/ (modo oscuro)"]
    XHDPI["drawable-xhdpi/ (pantalla alta densidad)"]

    DEFAULT --> SEL
    SEL --> ES
    SEL --> NIGHT
    SEL --> XHDPI
```

Cuando tu código pide una constante generada por AAPT2 como `R.string.titulo_bienvenida`, el runtime de Android inspecciona idioma, modo oscuro y densidad del dispositivo antes de resolver el archivo. Si encuentra una carpeta con **calificador de configuración** coincidente (`values-es/`, `values-night/` o `drawable-xhdpi/`), carga esa variante; si la clave falta allí, cae por *fallback* al respaldo en `res/values/strings.xml`. Así adaptas la app sin textos literales dispersos en los `@Composable` ni crashes por `Resources.NotFoundException`.

#### Glosario del tema

- **Calificador de recursos (*resource qualifier*):** Sufijo en el nombre de una carpeta de `res/` (como `-en`, `-es`, `-night`, `-sw600dp`) que indica bajo qué configuración del dispositivo debe usarse ese recurso.
- **Clase `R`:** Clase generada automáticamente por el compilador de recursos de Android (AAPT2) que mapea cada archivo y clave XML a una constante entera verificada en tiempo de compilación.
- **Fallback a `values/`:** Regla por la cual Android recurre al recurso definido en la carpeta base sin calificadores cuando la variante específica del dispositivo no define esa clave.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
test -f settings.gradle.kts || cd academia-android   # entra solo si aún no estás en la raíz
mkdir -p app/src/main/res/values-en
```

Abre `app/src/main/res/values/strings.xml` y agrega esta línea **dentro** de `<resources>`, antes de
`</resources>` (si ya existe, no la dupliques):

```xml
    <string name="titulo_bienvenida">Bienvenido</string>
```

Crea el archivo `app/src/main/res/values-en/strings.xml`:

```xml
<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="titulo_bienvenida">Welcome</string>
</resources>
```

```bash
# xmllint (incluido en macOS y en la mayoría de Linux) valida el XML antes de continuar
xmllint --noout app/src/main/res/values-en/strings.xml && echo "values-en/strings.xml es XML bien formado"
```

```bash
./gradlew assembleDebug
./gradlew test
```

```bash
claves() { grep -o 'name="[^"]*"' "$1" | sort; }
es=app/src/main/res/values/strings.xml; en=app/src/main/res/values-en/strings.xml
echo "claves solo en español:"; comm -23 <(claves $es) <(claves $en)
echo "claves solo en inglés:";  comm -13 <(claves $es) <(claves $en)
echo "claves compartidas:";     comm -12 <(claves $es) <(claves $en)
```

Una clave que aparece en «solo en español» se mostrará en español aunque el teléfono esté en inglés: Android
recurre a `values/` cuando no encuentra la traducción.

> **Trampa común:** Definir una clave solo en `values-en/strings.xml` sin incluirla en el archivo base `values/strings.xml`. Si un usuario abre la app en un teléfono configurado en francés o español, Android no encuentra respaldo en `values/` y la aplicación falla en tiempo de compilación (Lint) o con `Resources.NotFoundException` en ejecución.

#### Ejercicio verificable 2
Si una clave `app_name` aparece listada bajo `claves solo en español:` al ejecutar el script de `comm`, ¿qué texto verá un usuario cuyo teléfono está configurado en inglés?

**Respuesta esperada:** Verá el texto definido en `res/values/strings.xml` (español), porque al no existir `app_name` en `res/values-en/strings.xml`, Android aplica el *fallback* automático hacia el directorio base `values/`.

</details>

### Tema 3: AndroidManifest.xml y módulos Gradle · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Interpretar cómo `AndroidManifest.xml` declara el punto de entrada (`MAIN`/`LAUNCHER`), componentes y permisos al sistema operativo antes de instalar la app.
- Crear un módulo Gradle independiente de Kotlin puro (`:core`), registrarlo en `settings.gradle.kts` y conectarlo desde `:app`.
- Centralizar versiones y librerías en el catálogo de versiones (`gradle/libs.versions.toml`) para evitar conflictos de dependencias entre módulos.

> **Problema real:** Un proyecto Android crece hasta superar 300 archivos dentro de un único módulo `:app`. Cada cambio de una línea recompila todo el proyecto (tardando más de 2 minutos) y la lógica de negocio acaba acoplada a `Context` de Android, impidiendo ejecutar pruebas unitarias rápidas en JVM sin emulador.

> **Modelo mental:** **`AndroidManifest.xml`** es la cédula de identidad de la app ante Android (qué pantallas exporta y qué permisos pide). Los **módulos Gradle** son cajas con fronteras de compilación explícitas: poner la lógica pura en `:core` (plugin `kotlin-jvm`) garantiza que no pueda importar clases de Android por accidente y permite que Gradle compile en paralelo y cachee cada módulo por separado.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    MANIFEST["AndroidManifest.xml"]
    APPLICATION["&lt;application&gt;"]
    ACTIVITY["&lt;activity android:name='.MainActivity'&gt;"]
    INTENT["&lt;intent-filter&gt;"]
    ACTION["&lt;action android:name='...MAIN' /&gt;"]
    CATEGORY["&lt;category android:name='...LAUNCHER' /&gt;"]
    SO["Sistema operativo decide permisos y punto de entrada"]

    MANIFEST --> APPLICATION --> ACTIVITY --> INTENT
    INTENT --> ACTION
    INTENT --> CATEGORY
    MANIFEST -->|"leído por el SO antes de instalar"| SO
```

1. Antes de instalar el APK, Android lee `AndroidManifest.xml` y recorre `<application>` para validar permisos solicitados y componentes declarados.
2. Al detectar `<activity android:name=".MainActivity">` con un `<intent-filter>` que combina `MAIN` y `LAUNCHER`, el sistema operativo fija el **punto de entrada** y publica el icono de lanzamiento.
3. Junto a módulos Gradle como `:core` (`kotlin-jvm`) registrados en `settings.gradle.kts`, separa el contrato del SO de la lógica pura y evita recompilar todo `:app` ni acoplar reglas al `Context`.

#### Glosario del tema

- **`AndroidManifest.xml`:** Archivo XML obligatorio que declara el paquete de la aplicación, sus componentes (`Activity`, `Service`, `BroadcastReceiver`), permisos solicitados y capacidades de hardware requeridas.
- **`settings.gradle.kts`:** Archivo raíz de Gradle que define qué subproyectos (`include(":app")`, `include(":core")`) forman parte del build multimódulo y desde qué repositorios resolver plugins y librerías.
- **Version Catalog (`libs.versions.toml`):** Archivo centralizado en `gradle/` donde se declaran versiones, librerías y plugins una sola vez para referenciarlos con autocompletado y seguridad de tipos en todos los módulos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```mermaid
flowchart TD
    CORE["modulo :core<br/>LocationPolicy.kt<br/>RouteActivity enum"]
    APP["modulo :app<br/>MainActivity<br/>Compose UI"]
    LOC["modulo :location-service<br/>PermissionHandler<br/>GpsTracker"]

    LOC -->|depende de| CORE
    APP -->|depende de| LOC
    APP -->|depende de| CORE
```

```bash
test -f settings.gradle.kts || cd academia-android   # sitúate en la raíz del proyecto del Módulo 0
mkdir -p core/src/main/kotlin/com/academia/core
```

Crea el archivo `core/build.gradle.kts`:

```kotlin
plugins { alias(libs.plugins.kotlin.jvm) }
```

Crea el archivo `core/src/main/kotlin/com/academia/core/Formateador.kt`:

```kotlin
package com.academia.core
fun formatearBienvenida(nombre: String): String = "Bienvenido, $nombre"
```

```bash
# registra el módulo en el settings.gradle.kts real (la plantilla ya trae include(":app"))
grep -q 'include(":core")' settings.gradle.kts || echo 'include(":core")' >> settings.gradle.kts
```

```toml
kotlin-jvm = { id = "org.jetbrains.kotlin.jvm", version.ref = "kotlin" }
```

```bash
grep -n 'include(":core")' settings.gradle.kts
grep -n "project(\":core\")" app/build.gradle.kts
./gradlew :app:dependencies --configuration debugRuntimeClasspath | grep "project :core"
```

```toml
[versions]
lifecycleCompose = "2.11.1"
navigation = "2.10.2"
kotlinxSerialization = "1.13.0"
retrofit = "3.0.0"
okhttp = "4.12.0"
room = "2.8.5"
ksp = "2.3.14"
hilt = "2.60.1"
work = "2.12.0"
coroutines = "1.11.0"
datastore = "1.3.0"
paging = "3.5.3"
credentials = "1.6.0"
camerax = "1.6.2"
mlkitBarcode = "17.3.0"
mapsCompose = "9.0.1"
playServicesLocation = "21.4.0"
firebaseBom = "35.2.0"
googleServices = "4.6.0"
playIntegrity = "1.6.0"

[libraries]
androidx-lifecycle-viewmodel-compose = { group = "androidx.lifecycle", name = "lifecycle-viewmodel-compose", version.ref = "lifecycleCompose" }
androidx-lifecycle-runtime-compose = { group = "androidx.lifecycle", name = "lifecycle-runtime-compose", version.ref = "lifecycleCompose" }
androidx-navigation-compose = { group = "androidx.navigation", name = "navigation-compose", version.ref = "navigation" }
androidx-compose-material-icons-core = { group = "androidx.compose.material", name = "material-icons-core" }
kotlinx-serialization-json = { group = "org.jetbrains.kotlinx", name = "kotlinx-serialization-json", version.ref = "kotlinxSerialization" }
kotlinx-coroutines-test = { group = "org.jetbrains.kotlinx", name = "kotlinx-coroutines-test", version.ref = "coroutines" }
retrofit = { group = "com.squareup.retrofit2", name = "retrofit", version.ref = "retrofit" }
retrofit-kotlinx-serialization = { group = "com.squareup.retrofit2", name = "converter-kotlinx-serialization", version.ref = "retrofit" }
okhttp-logging = { group = "com.squareup.okhttp3", name = "logging-interceptor", version.ref = "okhttp" }
androidx-room-runtime = { group = "androidx.room", name = "room-runtime", version.ref = "room" }
androidx-room-compiler = { group = "androidx.room", name = "room-compiler", version.ref = "room" }
androidx-room-testing = { group = "androidx.room", name = "room-testing", version.ref = "room" }
hilt-android = { group = "com.google.dagger", name = "hilt-android", version.ref = "hilt" }
hilt-compiler = { group = "com.google.dagger", name = "hilt-compiler", version.ref = "hilt" }
hilt-android-testing = { group = "com.google.dagger", name = "hilt-android-testing", version.ref = "hilt" }
androidx-work-runtime-ktx = { group = "androidx.work", name = "work-runtime-ktx", version.ref = "work" }
androidx-work-testing = { group = "androidx.work", name = "work-testing", version.ref = "work" }
androidx-datastore-preferences = { group = "androidx.datastore", name = "datastore-preferences", version.ref = "datastore" }
androidx-paging-runtime = { group = "androidx.paging", name = "paging-runtime", version.ref = "paging" }
androidx-paging-compose = { group = "androidx.paging", name = "paging-compose", version.ref = "paging" }
androidx-credentials = { group = "androidx.credentials", name = "credentials", version.ref = "credentials" }
androidx-credentials-play-services-auth = { group = "androidx.credentials", name = "credentials-play-services-auth", version.ref = "credentials" }
androidx-camera-camera2 = { group = "androidx.camera", name = "camera-camera2", version.ref = "camerax" }
androidx-camera-lifecycle = { group = "androidx.camera", name = "camera-lifecycle", version.ref = "camerax" }
androidx-camera-view = { group = "androidx.camera", name = "camera-view", version.ref = "camerax" }
androidx-camera-mlkit-vision = { group = "androidx.camera", name = "camera-mlkit-vision", version.ref = "camerax" }
mlkit-barcode-scanning = { group = "com.google.mlkit", name = "barcode-scanning", version.ref = "mlkitBarcode" }
maps-compose = { group = "com.google.maps.android", name = "maps-compose", version.ref = "mapsCompose" }
play-services-location = { group = "com.google.android.gms", name = "play-services-location", version.ref = "playServicesLocation" }
firebase-bom = { group = "com.google.firebase", name = "firebase-bom", version.ref = "firebaseBom" }
firebase-messaging = { group = "com.google.firebase", name = "firebase-messaging" }
play-integrity = { group = "com.google.android.play", name = "integrity", version.ref = "playIntegrity" }

[plugins]
kotlin-serialization = { id = "org.jetbrains.kotlin.plugin.serialization", version.ref = "kotlin" }
ksp = { id = "com.google.devtools.ksp", version.ref = "ksp" }
hilt = { id = "com.google.dagger.hilt.android", version.ref = "hilt" }
room = { id = "androidx.room", version.ref = "room" }
google-services = { id = "com.google.gms.google-services", version.ref = "googleServices" }
secrets = { id = "com.google.android.libraries.mapsplatform.secrets-gradle-plugin", version = "2.0.1" }
```

> **Trampa común:** Crear la carpeta `core/` y su `build.gradle.kts`, pero olvidar agregar `include(":core")` en `settings.gradle.kts` o la línea `implementation(project(":core"))` en `app/build.gradle.kts`. En ese caso Gradle ignora el módulo o falla con *Unresolved reference* al intentar importar `formatearBienvenida` desde `:app`.

#### Ejercicio verificable 3
¿Por qué el módulo `:core` usa el plugin `kotlin-jvm` en lugar del plugin de librería Android (`com.android.library`), y qué comando de Gradle confirma que `:app` realmente resolvió la dependencia hacia `:core`?

**Respuesta esperada:** Usa `kotlin-jvm` porque `:core` contiene lógica pura sin dependencias del SDK de Android, lo que acelera compilación y pruebas en JVM. Se confirma ejecutando `./gradlew :app:dependencies --configuration debugRuntimeClasspath | grep "project :core"`.

</details>

### Tema 4: Kotlin esencial para Android — lo que usarás en cada pantalla · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Modelar entidades inmutables con `data class` y estados de pantalla mutuamente excluyentes con `sealed interface`.
- Manejar valores opcionales con seguridad de nulos (`?`, `?.`, `?:`) evitando `NullPointerException` en tiempo de ejecución.
- Transformar colecciones de forma declarativa combinando `filter` y `map` sobre tipos inmutables.

> **Problema real:** Una pantalla de tareas modela su estado con tres variables sueltas (`isLoading: Boolean`, `error: String?`, `tareas: List<Tarea>?`). Al recibir un error de red, alguien olvida poner `isLoading = false` y la UI muestra simultáneamente un spinner infinito y un mensaje de error, además de estrellarse con `NullPointerException` al hacer `.uppercase()` sobre un campo `asignado` nulo.

> **Modelo mental:** En Android con Compose, el compilador es tu primera línea de defensa contra estados imposibles. Una **`data class`** con `val` representa una instantánea inmutable de datos; una **`sealed interface`** convierte estados excluyentes (`Cargando`, `Lista`, `Error`) en un tipo cerrado donde `when` te obliga a manejar todos los casos; y los tipos **nullable (`String?`)** hacen explícita la ausencia de valor en la firma.

#### Glosario del tema

- **`data class`:** Clase diseñada para almacenar datos inmutables; genera automáticamente `equals`, `hashCode`, `toString`, `copy` y funciones `componentN`.
- **`sealed interface`:** Interfaz cuya jerarquía de implementaciones está restringida al mismo paquete y módulo, permitiendo que `when` sea exhaustivo sin necesidad de rama `else`.
- **Operadores `?.` y `?:`:** El *safe call* (`?.`) evalúa una propiedad o método solo si el receptor no es `null`; el operador Elvis (`?:`) proporciona un valor alternativo cuando el lado izquierdo resulta `null`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Objetivo observable
Al finalizar podrás modelar una tarea inmutable, transformar una colección y representar la ausencia de datos sin producir un `NullPointerException`. No se promete «dominar Kotlin» en un tema: aquí construirás la base que después reutilizan Compose, ViewModel, Room y Retrofit. **Prerrequisitos:** Temas 1–3 y el proyecto `academia-android` compilando.

#### Implementación paso a paso

```kotlin
// Modelado inmutable, null-safety y transformaciones en Kotlin puro
data class Tarea(
    val id: String,
    val titulo: String,
    val asignado: String? = null,
    val completada: Boolean = false
)

sealed interface EstadoCarga {
    data object Cargando : EstadoCarga
    data class Lista(val tareas: List<Tarea>) : EstadoCarga
    data class Error(val mensaje: String) : EstadoCarga
}

fun resumenPendientes(estado: EstadoCarga): List<String> = when (estado) {
    EstadoCarga.Cargando -> listOf("Cargando...")
    is EstadoCarga.Error -> listOf("Error: ${estado.mensaje}")
    is EstadoCarga.Lista -> estado.tareas
        .filter { !it.completada }
        .map { "${it.titulo} (${it.asignado?.uppercase() ?: "SIN ASIGNAR"})" }
}

fun main() {
    val muestra = EstadoCarga.Lista(
        listOf(
            Tarea("1", "Revisar Compose", "ana", false),
            Tarea("2", "Subir build", null, false),
            Tarea("3", "Instalar SDK", "luis", true)
        )
    )
    resumenPendientes(muestra).forEach(::println)
}
```

Salida esperada:

```text
Revisar Compose (ANA)
Subir build (SIN ASIGNAR)
```

> **Trampa común:** Usar `!!` (por ejemplo, `it.asignado!!.uppercase()`) para silenciar un error del compilador en lugar de manejar el nulo con `?.` y `?:`. Cuando el backend devuelva una tarea sin asignar (`null`), la app crasheará en producción con `NullPointerException`.

#### Ejercicio verificable 4
Si añades una nueva variante `data object Vacio : EstadoCarga` a `EstadoCarga` sin modificar `resumenPendientes`, ¿qué sucede al compilar y qué devolvería `resumenPendientes` para `Tarea("2", "Subir build", null, false)`?

**Respuesta esperada:** El proyecto **no compila** porque `when (estado)` sobre una `sealed interface` exige cubrir la nueva rama `EstadoCarga.Vacio`. Para `Tarea("2", "Subir build", null, false)`, `it.asignado?.uppercase()` produce `null` y el operador Elvis `?:` devuelve `"SIN ASIGNAR"`, generando `"Subir build (SIN ASIGNAR)"`.

</details>

### Tema 5: Lambdas y funciones de orden superior en Kotlin — contratos, captura y receptores · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Leer y escribir tipos función como `(Envio) -> Boolean` y aprovechar la inferencia de tipos del contexto (`it`, lambda final).
- Distinguir cuándo usar un tipo función, una interfaz funcional SAM (`fun interface`), una referencia callable (`::normalizar`) o una lambda con receptor (`RutaBuilder.() -> Unit`).
- Comprender cómo las lambdas capturan variables del entorno (*closures*) y validar todos estos contratos con pruebas unitarias en JUnit.

> **Problema real:** Un desarrollador intenta entender código de Jetpack Compose (`Button(onClick = { ... }) { Text("Enviar") }`) y `LazyColumn { items(...) { ... } }`, pero al no distinguir lambdas finales, tipos con receptor ni referencias `::`, termina escribiendo wrappers verbosos o sufriendo errores crípticos de sobrecarga ambigua cuando mezcla lambdas y `fun interface`.

> **Modelo mental:** En Kotlin, las funciones son valores con tipo propio (`(Entrada) -> Salida`). Si añades un receptor (`Receptor.() -> Salida`), el cuerpo de la lambda se ejecuta *como si fuera un método dentro de `Receptor`*, permitiendo DSLs limpios como los de Compose y Gradle. Las **referencias callable (`::funcion`)** reutilizan una función existente sin envolverla en otra lambda, y una **`fun interface`** da nombre semántico de dominio a un contrato de un solo método.

#### Glosario del tema

- **Función de orden superior:** Función que recibe otra función como parámetro o devuelve una función como resultado.
- **SAM (`fun interface`):** Interfaz con un único método abstracto (*Single Abstract Method*) que puede instanciarse directamente con una lambda, aportando nombre explícito al contrato.
- **Lambda con receptor (`T.() -> R`):** Tipo función cuya ejecución tiene una instancia de `T` como `this` implícito dentro del bloque, base de los builders tipo DSL en Kotlin.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```kotlin
package com.academia.lambdas

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

data class Envio(val id: String, val peso: Int)
fun interface ReglaEnvio { fun acepta(envio: Envio): Boolean }

class RutaBuilder {
    private val pasos = mutableListOf<String>()
    fun paso(valor: String) { pasos += valor }
    fun resultado(): List<String> = pasos.toList()
}

fun ruta(configurar: RutaBuilder.() -> Unit): List<String> =
    RutaBuilder().apply(configurar).resultado()

fun normalizar(id: String): String = id.trim().uppercase()

class LambdasTest {
    @Test fun contratos_captura_referencias_sam_y_receptor_son_observables() {
        val maximo = 25
        val ligera: (Envio) -> Boolean = { envio -> envio.peso <= maximo }
        val etiqueta: (Envio) -> String = { "${normalizar(it.id)}:${it.peso}" }
        val referencia: (String) -> String = ::normalizar
        val sam = ReglaEnvio { it.peso <= maximo }
        val pasos = ruta {
            paso("validar")
            paso("etiquetar")
        }

        assertTrue(ligera(Envio(" rf-1 ", 10)))
        assertFalse(sam.acepta(Envio("RF-2", 30)))
        assertEquals("RF-1:10", etiqueta(Envio(" rf-1 ", 10)))
        assertEquals("RF-3", referencia(" rf-3 "))
        assertEquals(listOf("validar", "etiquetar"), pasos)
    }
}
```

```bash
./gradlew :app:testDebugUnitTest --tests com.academia.lambdas.LambdasTest
```

> **Trampa común:** Escribir `return` sin etiqueta dentro de una lambda que no es `inline` (por ejemplo, dentro de `ReglaEnvio { if (it.peso < 0) return false; ... }`). En lambdas normales un `return` simple no compila porque intentaría salir de la función externa; debes usar una expresión final o un retorno etiquetado como `return@ReglaEnvio false`.

#### Ejercicio verificable 5
En `LambdasTest`, ¿qué variable captura la lambda `ligera` desde su entorno externo y por qué dentro de `ruta { paso("validar") }` se puede llamar a `paso(...)` sin escribir un objeto delante?

**Respuesta esperada:** `ligera` captura la variable local `maximo` (`25`). Dentro de `ruta { ... }` se puede invocar `paso(...)` sin prefijo porque el parámetro `configurar` tiene tipo con receptor `RutaBuilder.() -> Unit`, lo que convierte a la instancia de `RutaBuilder` en el `this` implícito del bloque.

</details>

### Tema 6: Coroutines — asincronía sin bloquear la UI · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Distinguir entre *suspender* una coroutine (liberando el hilo para otros trabajos) y *bloquear* un hilo (congelando la UI).
- Ejecutar dos operaciones `suspend` en paralelo usando `coroutineScope` y `async`/`await` con concurrencia estructurada.
- Probar código asíncrono de forma determinista y sin esperas reales usando `runTest` y el reloj virtual (`testScheduler.currentTime`).

> **Problema real:** Una pantalla de detalle de envío llama primero a `repository.detalle(id)` (1 s) y después a `repository.eventos(id)` (1 s) de forma secuencial, duplicando el tiempo de carga a 2 segundos. Peor aún, si el usuario sale de la pantalla a mitad de carga y la petición se lanzó en `GlobalScope`, la coroutine sigue viva consumiendo red y memoria e intenta actualizar una pantalla ya destruida.

> **Modelo mental:** Una **coroutine** es un cálculo suspendible ligero que no secuestra el hilo del sistema operativo cuando espera I/O. Con **concurrencia estructurada (`coroutineScope`)**, toda coroutine hija nace dentro de un ámbito padre: el padre no termina hasta que todas las hijas completan, y si una hija falla o el padre se cancela, las demás se cancelan automáticamente sin fugas.

#### Glosario del tema

- **Función `suspend`:** Función que puede pausar su ejecución en puntos de suspensión (como `delay` o llamadas de red) sin bloquear el hilo subyacente y reanudarse luego.
- **`coroutineScope` y `async`/`await`:** Constructores de concurrencia estructurada que permiten lanzar tareas hijas concurrentes (`async`), esperar sus resultados (`await`) y propagar cancelaciones y errores de forma segura.
- **`runTest` y `testScheduler`:** Utilidades de `kotlinx-coroutines-test` que ejecutan pruebas de coroutines con tiempo virtual, saltando llamadas a `delay` instantáneamente mientras registran el tiempo lógico transcurrido.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```bash
test -f settings.gradle.kts || cd academia-android   # sitúate en la raíz del proyecto del Módulo 0
grep -q 'kotlinx-coroutines-test' app/build.gradle.kts || \
  sed -i.bak '/dependencies {/a\    testImplementation("org.jetbrains.kotlinx:kotlinx-coroutines-test:1.11.0")' app/build.gradle.kts
mkdir -p app/src/main/java/com/academia/envios app/src/test/java/com/academia/envios
```

```kotlin
package com.academia.envios

import kotlinx.coroutines.async
import kotlinx.coroutines.coroutineScope

interface EnviosRepository {
    suspend fun detalle(id: String): String
    suspend fun eventos(id: String): List<String>
}

data class ResumenEnvio(val detalle: String, val eventos: List<String>)

class CargarResumen(private val repository: EnviosRepository) {
    suspend operator fun invoke(id: String): ResumenEnvio = coroutineScope {
        val detalle = async { repository.detalle(id) }
        val eventos = async { repository.eventos(id) }
        ResumenEnvio(detalle.await(), eventos.await())
    }
}
```

```kotlin
package com.academia.envios

import kotlinx.coroutines.delay
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Test

class CargarResumenTest {
    @Test
    fun detalle_y_eventos_se_cargan_concurrentemente() = runTest {
        val fake = object : EnviosRepository {
            override suspend fun detalle(id: String): String {
                delay(1_000)
                return "$id: en ruta"
            }

            override suspend fun eventos(id: String): List<String> {
                delay(1_000)
                return listOf("creado", "recogido")
            }
        }

        val resumen = CargarResumen(fake)("RF-4471")

        assertEquals("RF-4471: en ruta", resumen.detalle)
        assertEquals(listOf("creado", "recogido"), resumen.eventos)
        assertEquals(1_000L, testScheduler.currentTime)
    }
}
```

```bash
./gradlew :app:testDebugUnitTest --tests com.academia.envios.CargarResumenTest
```

> **Trampa común:** Escribir `val detalle = async { repository.detalle(id) }.await()` seguido de `val eventos = async { repository.eventos(id) }.await()`. Llamar a `.await()` inmediatamente antes de iniciar el segundo `async` vuelve la ejecución completamente secuencial y hace que `testScheduler.currentTime` suba a `2_000L` en lugar de `1_000L`.

#### Ejercicio verificable 6
En `CargarResumenTest`, ambas funciones del repositorio tienen `delay(1_000)`, pero el test afirma `assertEquals(1_000L, testScheduler.currentTime)`. ¿Qué demuestra exactamente esa aserción y qué pasaría con `eventos` si `detalle(id)` lanzara una excepción a los 200 ms?

**Respuesta esperada:** Demuestra que ambos `async` se ejecutaron en paralelo (tiempo total = máximo de ambos, 1 000 ms, y no la suma de 2 000 ms). Si `detalle(id)` falla a los 200 ms, `coroutineScope` cancela automáticamente la coroutine hermana `eventos` y propaga la excepción sin dejar trabajo huérfano.

</details>
