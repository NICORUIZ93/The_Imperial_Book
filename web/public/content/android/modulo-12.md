# Módulo 12: Build profesional — variantes, módulos, optimización y CI

Aquí el proyecto deja de ser una sola configuración local y se convierte en un producto
reproducible. Cada decisión se prueba con Gradle; no se considera profesional una build
que depende de archivos secretos o pasos manuales en el portátil del autor.

> **De dónde venimos:** En el [Módulo 11: Performance y UX](/curso/android/11) cerraste *Práctica verificable de Performance y UX*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/android/aurora-android` (proyecto **Aplicación del repartidor Android (aurora-android)**) para dar el siguiente paso lógico: **Build profesional — variantes, módulos, optimización y CI**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/android/aurora-android`.

## Aprende construyendo

### Tema 1: Gradle, version catalogs y resolución de dependencias · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Centralizar versiones, librerías y *bundles* en `gradle/libs.versions.toml` para todo un proyecto multi-módulo.
- Leer el grafo de dependencias por variante y diagnosticar conflictos de versiones con `:app:dependencies` y `:app:dependencyInsight`.
- Distinguir cuándo usar `implementation`, `api`, BOMs y *constraints* para controlar el acoplamiento y la reproducibilidad del build.

> **Problema real:** Dos módulos del proyecto declaran versiones distintas de `kotlinx-coroutines-core` en sus archivos `build.gradle.kts` y una librería transitiva eleva silenciosamente OkHttp a una versión incompatible. La app compila, pero en producción lanza `NoSuchMethodError` en una pantalla poco visitada.

> **Modelo mental:** Gradle resuelve un grafo dirigido de dependencias por cada configuración (`debugRuntimeClasspath`, `releaseCompileClasspath`) aplicando por defecto la versión más alta solicitada. El *Version Catalog* (`libs.versions.toml`) es la única fuente de verdad de coordenadas; `dependencyInsight` es el microscopio que te muestra exactamente quién pidió cada versión y por qué ganó.

#### LA ANALOGÍA
Gradle construye un grafo de tareas y otro de dependencias por variante. Una dependencia
`implementation` no expone su API a consumidores; `api` sí y aumenta acoplamiento. BOM
alinea una familia compatible. Constraints expresan límites; dependency locking fija lo
resuelto. Plugins modifican el modelo antes de ejecutar tareas. Si dos módulos piden
versiones distintas, Gradle elige la mayor por defecto; `failOnVersionConflict()`
convierte esa divergencia en error, y una constraint puede fijar un límite explícito.
El catálogo no valida compatibilidad binaria: eso se comprueba con las notas de
versión y con las pruebas. **Analogía:** el catálogo
es la lista de compras, el grafo muestra proveedores indirectos y el lockfile conserva
exactamente el lote aprobado.

```mermaid
flowchart LR
    A[:app] --> L[kotlinx-coroutines-core]
    B[:feature:entregas] --> L
    L --> V{Versión resuelta}
    V -->|mayor solicitada| S[1.10.2]
    V -->|constraint| C[Límite explícito]
```

#### CÓMO FUNCIONA
Al definir `[versions]`, `[libraries]` y `[bundles]` en `gradle/libs.versions.toml`, Gradle genera accesores tipados (`libs.kotlinx.coroutines.core`) compartidos por todos los subproyectos. Cuando ejecutas `dependencyInsight`, Gradle recorre el grafo resuelto para `debugRuntimeClasspath` e imprime qué dependencias directas o transitivas solicitaron el artefacto y si hubo resolución por conflicto o *constraint*.

#### Glosario del tema

- **Version Catalog (`gradle/libs.versions.toml`)**
  - **Definición técnica:** Archivo TOML estándar de Gradle que centraliza versiones, librerías, *bundles* y plugins con accesores tipados compartidos en todo el build.
  - **En palabras sencillas:** El catálogo central de librerías para no repetir números de versión repartidos en diez archivos distintos.
  - **Ejemplo:** `kotlinx-coroutines-core = { module = "org.jetbrains.kotlinx:kotlinx-coroutines-core", version.ref = "coroutines" }`.
  - **Error típico:** Mantener cadenas literales (`"org.jetbrains.kotlinx:...:1.8.0"`) en un submódulo mientras el resto usa `libs.*`, provocando divergencias ocultas.

- **`implementation` vs `api`**
  - **Definición técnica:** Configuraciones de dependencia de Gradle: `implementation` oculta la librería del classpath de compilación de los módulos consumidores, mientras `api` la expone transitivamente.
  - **En palabras sencillas:** `implementation` es un detalle interno de tu módulo; `api` forma parte de su contrato público.
  - **Ejemplo:** Usar `implementation(libs.kotlinx.coroutines.core)` en `:feature:entregas` para que cambios internos no fuercen a recompilar `:app`.
  - **Error típico:** Usar `api` por defecto en todas las dependencias, destruyendo la compilación incremental y filtrando detalles internos a todo el proyecto.

- **BOM (*Bill of Materials*)**
  - **Definición técnica:** Artefacto POM importado con `platform(...)` que define un conjunto coherente de versiones probadas entre sí para una familia de librerías (como Compose o Firebase).
  - **En palabras sencillas:** Una lista oficial de versiones compatibles para no tener que adivinar qué versión de cada librería encaja con otra.
  - **Ejemplo:** `implementation(platform(libs.androidx.compose.bom))` seguido de artefactos sin versión explícita.
  - **Error típico:** Fijar manualmente una versión suelta de una librería del grupo sobrescribiendo el BOM y rompiendo la compatibilidad binaria.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```toml
[versions]
coroutines = "1.10.2"

[libraries]
kotlinx-coroutines-core = { module = "org.jetbrains.kotlinx:kotlinx-coroutines-core", version.ref = "coroutines" }

[bundles]
coroutines = ["kotlinx-coroutines-core"]
```

```bash
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
./gradlew :app:dependencies --configuration debugRuntimeClasspath
./gradlew :app:dependencyInsight --dependency kotlinx-coroutines-core --configuration debugRuntimeClasspath
./gradlew :app:test
```

> **Trampa común:** Usar versiones dinámicas (`1.10.+`) en `libs.versions.toml` rompe la reproducibilidad del build: el mismo commit puede compilar hoy y fallar mañana en CI cuando se publique una versión menor nueva. Declara siempre versiones fijas exactas y combina con *dependency locking* cuando necesites auditoría estricta.

#### Ejercicio verificable 1
Si `:app` solicita `kotlinx-coroutines-core:1.9.0` y `:feature:entregas` solicita `kotlinx-coroutines-core:1.10.2`, ¿qué versión resuelve Gradle por defecto en `debugRuntimeClasspath` y qué comando exacto te permite ver ambos orígenes del conflicto? ¿Cómo haces que Gradle falle explícitamente en lugar de elegir en silencio?

<details>
<summary>Ver solución comentada</summary>

Por defecto Gradle aplica resolución de conflictos hacia la versión más reciente, seleccionando `1.10.2`. El comando `./gradlew :app:dependencyInsight --dependency kotlinx-coroutines-core --configuration debugRuntimeClasspath` muestra la razón exacta y qué módulos pidieron `1.9.0` vs `1.10.2`. Para convertir cualquier conflicto en error de build se configura `resolutionStrategy.failOnVersionConflict()`.

</details>

**Respuesta esperada:** Resuelve `1.10.2` por defecto; se inspecciona con `./gradlew :app:dependencyInsight --dependency kotlinx-coroutines-core --configuration debugRuntimeClasspath` y se fuerza error con `failOnVersionConflict()`.

</details>

### Tema 2: Build types, product flavors y configuración segura · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Combinar `buildTypes` (`debug`/`release`) y `productFlavors` (`demo`/`prod`) para generar variantes instalables en paralelo con `applicationIdSuffix` y `BuildConfig`.
- Explicar las reglas de prioridad al fusionar manifiestos, recursos y código entre `main`, flavor y build type.
- Separar valores de configuración no sensibles (`API_URL`) de secretos reales de firma que deben inyectarse desde variables de entorno en CI.

> **Problema real:** Un desarrollador cambia a mano la URL del backend de staging a producción antes de compilar un release, olvida revertirla y termina enviando pruebas de QA contra la base de datos de clientes reales; además, sobrescribe la app de producción en su teléfono porque la versión `demo` comparte el mismo `applicationId`.

> **Modelo mental:** Una variante de build es el producto cartesiano `flavor × buildType` (por ejemplo, `demoDebug`, `prodRelease`). Cada capa superpone recursos y configuración sobre `main` (con precedencia del build type sobre el flavor). Todo lo que entra en `BuildConfig` o recursos termina en texto legible dentro del APK/AAB, por lo que jamás debe contener secretos privados.

#### LA ANALOGÍA
Build type expresa depuración/optimización; flavor expresa dimensión de producto o
entorno. La variante fusiona manifest, recursos y código con prioridades; el source set
de la variante se superpone a `main` y el build type tiene prioridad sobre el flavor.
`BuildConfig`
sirve para valores no secretos; todo incluido en el artefacto puede extraerse.
`manifestPlaceholders` sustituye valores por variante sin duplicar el manifest, y
`signingConfigs` lee rutas y claves desde variables de entorno;
`./gradlew :app:signingReport` confirma qué configuración se aplicó sin imprimir
secretos. Credenciales
de firma viven fuera del repositorio y CI las inyecta. **Analogía:** una misma fábrica
combina mercado y acabado, pero nunca imprime la llave de la bodega sobre el producto.

```mermaid
flowchart TD
    M[main] --> D1[demo]
    M --> P1[prod]
    D1 --> DD[demoDebug]
    D1 --> DR[demoRelease]
    P1 --> PD[prodDebug]
    P1 --> PR[prodRelease]
```

#### CÓMO FUNCIONA
Al declarar `flavorDimensions += "entorno"` con `demo` y `prod`, Android Gradle Plugin genera automáticamente cuatro variantes (`demoDebug`, `demoRelease`, `prodDebug`, `prodRelease`), sus tareas `assemble*` y un campo `BuildConfig.API_URL` específico para cada entorno. Añadir `applicationIdSuffix = ".demo"` permite instalar la app `demo` junto a `prod` en el mismo dispositivo sin colisión de paquetes.

#### Glosario del tema

- **Variante de build (*Build Variant*)**
  - **Definición técnica:** Combinación resultante de cruzar cada `productFlavor` de cada dimensión con cada `buildType`, generando tareas Gradle y árboles de *source sets* propios.
  - **En palabras sencillas:** Cada versión final concreta que Gradle puede construir, como `demoDebug` o `prodRelease`.
  - **Ejemplo:** `./gradlew :app:assembleDemoDebug :app:assembleProdRelease`.
  - **Error típico:** Crear demasiadas dimensiones de flavors innecesarias, multiplicando exponencialmente el tiempo de configuración y las variantes que CI debe probar.

- **`applicationIdSuffix`**
  - **Definición técnica:** Sufijo anexado al `applicationId` base en un `productFlavor` o `buildType` para producir un identificador de paquete distinto ante Android y Google Play.
  - **En palabras sencillas:** Un apellido en el ID de la app para poder tener instaladas la versión demo y la real al mismo tiempo en el teléfono.
  - **Ejemplo:** `applicationIdSuffix = ".demo"` genera `com.rutaflow.repartidor.demo`.
  - **Error típico:** Olvidar usar `${applicationId}` en las `android:authorities` de un `FileProvider` o `ContentProvider`, causando `INSTALL_FAILED_CONFLICTING_PROVIDER` al intentar instalar ambas variantes juntas.

- **`BuildConfig` vs secretos**
  - **Definición técnica:** Clase Kotlin/Java generada por AGP con constantes en tiempo de compilación definidas mediante `buildConfigField`; su contenido queda embebido en el bytecode DEX del artefacto.
  - **En palabras sencillas:** Constantes de configuración por entorno que cualquiera puede leer si descompila la app.
  - **Ejemplo:** `buildConfigField("String", "API_URL", "\"https://demo.invalid\"")`.
  - **Error típico:** Guardar llaves privadas de APIs pagas, contraseñas de base de datos o claves de firma dentro de `buildConfigField` creyendo que R8 las oculta.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```kotlin
android {
    flavorDimensions += "entorno"
    productFlavors {
        create("demo") { dimension = "entorno"; applicationIdSuffix = ".demo"; buildConfigField("String", "API_URL", "\"https://demo.invalid\"") }
        create("prod") { dimension = "entorno"; buildConfigField("String", "API_URL", "\"https://api.invalid\"") }
    }
    buildFeatures { buildConfig = true }
}
```

```bash
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
./gradlew :app:assembleDemoDebug :app:assembleProdRelease
./gradlew :app:processDemoDebugMainManifest
./gradlew :app:test
```

> **Trampa común:** Olvidar habilitar `buildFeatures { buildConfig = true }` en versiones recientes de Android Gradle Plugin (AGP 8+) hace que `buildConfigField(...)` falle la sincronización de Gradle, ya que la generación de `BuildConfig` viene desactivada por defecto para acelerar compilaciones.

#### Ejercicio verificable 2
Con la configuración de `demo` y `prod` anterior, ¿cuántas variantes totales se generan al combinarse con `debug` y `release`? Si necesitas instalar `demoDebug` y `prodRelease` simultáneamente en el mismo dispositivo y tu app tiene un `FileProvider`, ¿por qué es crítico usar `android:authorities="${applicationId}.archivos"` en el manifiesto?

<details>
<summary>Ver solución comentada</summary>

Se generan **4 variantes**: `demoDebug`, `demoRelease`, `prodDebug` y `prodRelease`. Android exige que las `authorities` de todos los `ContentProvider` instalados en un dispositivo sean globalmente únicas. Al usar `${applicationId}.archivos`, `demoDebug` recibe `<paquete>.demo.archivos` y `prodRelease` recibe `<paquete>.archivos`, evitando el error de instalación `INSTALL_FAILED_CONFLICTING_PROVIDER`.

</details>

**Respuesta esperada:** Se generan 4 variantes (`demoDebug`, `demoRelease`, `prodDebug`, `prodRelease`); `${applicationId}.archivos` evita colisión de `authorities` del `FileProvider` al instalar ambas apps en el mismo dispositivo.

</details>

### Tema 3: Modularización, convenciones y fronteras de arquitectura · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Separar un proyecto Android en módulos `:app`, `:feature:*`, `:core:model`, `:core:ui` y `:core:data` respetando fronteras unidireccionales sin ciclos.
- Reutilizar configuración de Gradle entre módulos mediante *convention plugins* (como `rutaflow.android.feature`) en `build-logic`.
- Verificar la estructura modular y el paralelismo del build con `./gradlew projects` y Gradle Build Scans (`--scan`).

> **Problema real:** Un proyecto monolítico en `:app` con 150 pantallas tarda varios minutos en compilar tras cambiar una sola línea en una pantalla de detalle, y cualquier feature importa clases internas de otras features creando un enredo circular imposible de asignar a equipos paralelos.

> **Modelo mental:** La modularización impone fronteras físicas en tiempo de compilación: `:app` ensambla el grafo completo, los módulos `:feature:*` son independientes entre sí y solo dependen de contratos estables (`:core:model`, `:core:ui`, interfaces de dominio), nunca directamente entre features ni saltándose capas prohibidas.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    APP[:app] --> FEAT[:feature:entregas]
    FEAT --> MODEL[:core:model]
    FEAT --> COREUI[:core:ui]
    DATA[:core:data] --> MODEL
    FEAT -.->|no permitido| DATA
```

1. **Ensamblaje unidireccional desde `:app`:** El módulo `:app` conoce a `:feature:entregas` y a las implementaciones concretas para cablear la navegación e inyección de dependencias, actuando como punto de entrada único.
2. **Dependencia exclusiva de contratos estables:** `:feature:entregas` solo puede importar `:core:model` y `:core:ui` (nunca otro `:feature:*` ni `:core:data`), lo que evita ciclos y permite recompilar únicamente el módulo modificado cuando cambia una pantalla.
3. **Frontera verificada por Gradle:** Al prohibir la arista `:feature:entregas -> :core:data`, el compilador impide acoplar la UI a detalles de Room o Retrofit y obliga a comunicarse mediante interfaces estables.

#### Glosario del tema

- **Módulo de funcionalidad (*Feature Module*)**
  - **Definición técnica:** Subproyecto Gradle autocontenido (`:feature:entregas`) que agrupa pantallas, ViewModels y navegación de un flujo de negocio sin depender de otros módulos `:feature:*`.
  - **En palabras sencillas:** Una caja independiente para una sección completa de la app que se compila y prueba por separado.
  - **Ejemplo:** `:feature:entregas` depende únicamente de `:core:model` y `:core:ui`.
  - **Error típico:** Hacer que `:feature:entregas` dependa de `:feature:perfil` para reutilizar un componente visual en vez de extraer ese componente a `:core:ui`.

- **Convention Plugin (`build-logic`)**
  - **Definición técnica:** Plugin local de Gradle compilado en un *included build* (`build-logic`) que encapsula configuración repetida de Android, Kotlin, Compose y Hilt bajo un único ID.
  - **En palabras sencillas:** Una plantilla reutilizable de `build.gradle.kts` para no copiar y pegar 60 líneas idénticas en cada módulo nuevo.
  - **Ejemplo:** `plugins { id("rutaflow.android.feature") }`.
  - **Error típico:** Usar `subprojects { ... }` en el `build.gradle.kts` raíz (antipatrón que rompe el *configuration cache* y acopla todos los módulos).

- **Dependencia circular**
  - **Definición técnica:** Ciclo en el grafo de subproyectos (`A -> B -> A`) que Gradle rechaza al configurar el build porque impide definir un orden topológico de compilación.
  - **En palabras sencillas:** Dos módulos que se necesitan mutuamente al mismo tiempo, bloqueando la compilación.
  - **Ejemplo:** `:core:model` intentando importar una clase de `:feature:entregas`.
  - **Error típico:** Crear un módulo `:core:common` "cajón de sastre" que termina importando clases de red, UI y modelos, obligando a recompilar toda la app ante cualquier cambio mínimo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```kotlin
// feature/entregas/build.gradle.kts
plugins { id("rutaflow.android.feature") }
dependencies {
    implementation(project(":core:model"))
    implementation(project(":core:ui"))
}
```

```bash
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
./gradlew projects
./gradlew :feature:entregas:test
./gradlew :app:assembleDebug --scan
```

> **Trampa común:** Modularizar de forma prematura en decenas de módulos minúsculos que exponen todo con `api(...)` en vez de `implementation(...)` empeora el tiempo de compilación por sobrecarga de configuración de Gradle sin ganar compilación incremental real. Empieza separando `:core:model` (módulo JVM puro sin plugin Android) y los features principales.

#### Ejercicio verificable 3
Según el diagrama del módulo, `:feature:entregas` depende de `:core:model` y `:core:ui`, mientras `:core:data` depende de `:core:model`, y la flecha directa `:feature:entregas -> :core:data` está marcada como no permitida. ¿Cómo consigue entonces `:feature:entregas` leer datos reales en tiempo de ejecución sin importar directamente `:core:data`?

<details>
<summary>Ver solución comentada</summary>

Mediante inversión de dependencias: la interfaz del repositorio (o caso de uso) se declara en un módulo de contrato compartido (como `:core:model` o `:core:domain`), `:feature:entregas` depende únicamente de esa interfaz y `:core:data` provee la implementación concreta mediante un módulo `@Binds` de Hilt. Finalmente `:app` incluye tanto `:feature:entregas` como `:core:data` para que Hilt enlace la implementación real en tiempo de compilación.

</details>

**Respuesta esperada:** `:feature:entregas` depende solo de interfaces definidas en `:core:model`/`:core:domain`, `:core:data` las implementa y vincula con Hilt (`@Binds`), y `:app` ensambla ambos módulos al compilar.

</details>

### Tema 4: R8, recursos, Baseline Profiles y pipeline reproducible · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Activar la minimización de código (`isMinifyEnabled`) y eliminación de recursos no usados (`isShrinkResources`) con R8 en el build type `release`.
- Conservar y archivar `mapping.txt` junto al `.aab` y su checksum SHA-256 para desofuscar stack traces con `retrace`.
- Integrar Baseline Profiles, pruebas unitarias y `lintProdRelease` en un pipeline reproducible de CI sin pasos manuales locales.

> **Problema real:** Una app publicada en Google Play pesa el doble de lo necesario porque se subió sin R8, o bien activa R8 por primera vez el día del lanzamiento sin probar el artefacto y falla con `ClassNotFoundException` al serializar JSON y entrega stack traces ofuscados (`a.b.c`) imposibles de depurar porque nadie guardó `mapping.txt`.

> **Modelo mental:** R8 ejecuta tres tareas sobre el bytecode de release: *shrinking* (elimina código muerto), optimización (inlining y simplificación) y ofuscación (renombra clases/métodos generando `mapping.txt`). Un pipeline profesional produce de forma determinista el `.aab` optimizado con Baseline Profile, su `mapping.txt` y su huella `sha256sum` para trazabilidad completa.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    SRC[Código y pruebas] --> R8[R8 y shrinker]
    R8 --> AAB[AAB firmado]
    R8 --> MAP[mapping.txt]
    BP[Baseline Profile] --> AAB
    AAB --> CHK[Checksum y SBOM]
    CHK --> PUB[Publicación manual]
    AAB --> RET[retrace de fallos]
    MAP --> RET
```

1. **Optimización y empaquetado con R8:** Tras compilar y validar las pruebas, R8 (`isMinifyEnabled` y `isShrinkResources`) elimina clases y recursos no alcanzables, ofusca nombres y produce dos salidas inseparables: el `AAB` firmado y el archivo `mapping.txt`.
2. **Integración de rendimiento y trazabilidad:** El *Baseline Profile* se empaqueta dentro del `AAB` para precompilar rutas críticas en la instalación, y a partir del artefacto final se generan su *checksum* y SBOM antes de habilitar la publicación manual.
3. **Diagnóstico posterior con `retrace`:** Cuando ocurre un fallo en producción, el stack trace ofuscado del `AAB` se combina con el `mapping.txt` exacto de esa build en `retrace` para recuperar los nombres reales de clases y líneas.

#### Glosario del tema

- **R8 (`isMinifyEnabled` / `isShrinkResources`)**
  - **Definición técnica:** Compilador y optimizador por defecto de Android que analiza el árbol de clases alcanzables, elimina código y recursos sin uso, optimiza bytecode y ofusca símbolos generando `mapping.txt`.
  - **En palabras sencillas:** El compresor y optimizador que achica tu app de release y protege los nombres internos de tu código.
  - **Ejemplo:** `isMinifyEnabled = true` e `isShrinkResources = true` dentro de `buildTypes.named("release")`.
  - **Error típico:** Escribir una regla global `-keep class com.miapp.** { *; }` en `proguard-rules.pro` para silenciar un error, anulando casi toda la optimización de R8.

- **`mapping.txt` y `retrace`**
  - **Definición técnica:** Tabla de correspondencia generada por R8 en cada build release que traduce nombres ofuscados (`a.b.c`) a sus clases, métodos y números de línea originales mediante la herramienta `retrace` o Play Console.
  - **En palabras sencillas:** El diccionario secreto que traduce un reporte de fallo críptico de producción a tu código Kotlin real.
  - **Ejemplo:** Subir `mapping.txt` automáticamente a Play Console (incluido en el `.aab`) o archivarlo como artefacto de CI junto a `sha256sum`.
  - **Error típico:** Sobrescribir o borrar `mapping.txt` sin archivarlo por `versionCode`, haciendo imposible depurar crashes reportados en esa versión.

- **Baseline Profile**
  - **Definición técnica:** Lista de clases y métodos críticos empaquetados en el `.aab` que ART precompila (AOT) durante la instalación de la app para eliminar compilación JIT en el arranque y scroll inicial.
  - **En palabras sencillas:** Un mapa de los caminos más transitados de tu app para que Android los deje precalentados desde el primer inicio.
  - **Ejemplo:** Perfil generado por el módulo `:benchmark` y empaquetado automáticamente en `prodRelease`.
  - **Error típico:** Generar un Baseline Profile una sola vez al inicio del proyecto y nunca regenerarlo tras refactorizar la navegación o la pantalla principal.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```kotlin
buildTypes.named("release") {
    isMinifyEnabled = true
    isShrinkResources = true
    proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
}
```

```bash
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
./gradlew clean
./gradlew :app:test :app:lintProdRelease :app:bundleProdRelease
./gradlew :benchmark:connectedCheck
sha256sum app/build/outputs/bundle/prodRelease/*.aab
```

> **Trampa común:** Usar librerías de serialización basadas en reflexión (como Gson sin anotaciones `@SerializedName` ni reglas `-keep`) junto a `isMinifyEnabled = true` hace que R8 renombre los campos de tus DTOs en release y la app falle solo en producción. Prefiere `kotlinx.serialization` o Moshi con generación de código en compilación (KSP), que no dependen de reflexión.

#### Ejercicio verificable 4
En tu pipeline de CI ejecutas `./gradlew :app:test :app:lintProdRelease :app:bundleProdRelease` y obtienes `app-prod-release.aab` con `isMinifyEnabled = true`. Si un usuario reporta un crash en producción con un stack trace ofuscado (`a.k.b(SourceFile:14)`), ¿qué archivo exacto necesitas del mismo build para recuperar el nombre original de la clase y línea, y por qué no sirve el `mapping.txt` de un commit posterior?

<details>
<summary>Ver solución comentada</summary>

Necesitas el archivo `mapping.txt` generado exactamente en el mismo build `prodRelease` que produjo ese `.aab` (y la herramienta `retrace` o la desofuscación integrada de Play Console). El `mapping.txt` de un commit posterior no sirve porque cualquier clase o método añadido o eliminado altera la asignación de identificadores cortos (`a`, `b`, `c`) de R8, produciendo traducciones incorrectas.

</details>

**Respuesta esperada:** Necesitas el `mapping.txt` generado por ese mismo build exacto para pasarlo por `retrace`; uno de otro commit produce nombres y líneas erróneas porque R8 reasigna identificadores en cada compilación.

</details>

### Tema 5: Macrobenchmark: medir el arranque y el scroll como lo vive el usuario · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Configurar un módulo `:macrobenchmark` para medir arranque en frío (`StartupTimingMetric`) y fluidez de scroll (`FrameTimingMetric`) sobre un build optimizado.
- Comparar el impacto real de un Baseline Profile contrastando `CompilationMode.None()` frente a `CompilationMode.Partial()`.
- Interpretar resultados estadísticos (mínimo, mediana, máximo) en un mismo dispositivo físico evitando conclusiones falsas de builds `debug`.

> **Problema real:** Un equipo afirma que "la pantalla de envíos ahora arranca más rápido" basándose en una percepción subjetiva en el emulador en modo `debug`. Al llegar a dispositivos de gama media en producción, el arranque en frío supera los 2 segundos y el scroll pierde fotogramas por compilación JIT en caliente.

> **Modelo mental:** Macrobenchmark automatiza al usuario desde un proceso externo (UI Automator) sobre una variante de release no depurable (`benchmark`), ejecutando múltiples iteraciones en condiciones controladas (`StartupMode.COLD`, `CompilationMode`) para comparar medianas reproducibles antes y después de una optimización.

#### LA ANALOGÍA
**Conceptos clave:** Macrobenchmark, arranque en frío, `StartupTimingMetric`, `FrameTimingMetric`, iteraciones, `CompilationMode`, mediana y percentil.

**Macrobenchmark** corre en un módulo de pruebas aparte que controla la app desde fuera:

- `measureRepeated` instala, arranca y repite la acción varias veces (**iteraciones**).
- `StartupTimingMetric` mide el tiempo hasta el primer fotograma (`timeToInitialDisplayMs`).
- `FrameTimingMetric` mide cuánto tarda cada fotograma durante una interacción, como el scroll.
- `CompilationMode.None()` simula la app sin optimizar; `CompilationMode.Partial()` aplica el Baseline Profile.

El resultado muestra mínimo, mediana y máximo. Compara **medianas** entre variantes, no una sola ejecución.

**Analogía:** es cronometrar una carrera diez veces con el mismo corredor, en la pista real, en lugar de una vez en el pasillo. La analogía falla en que el dispositivo también influye: compara siempre en el mismo teléfono.

**Límite de uso:** no midas en builds de depuración. Las cifras de un emulador no representan un teléfono real de gama baja. Microbenchmark (otra librería) es para funciones sueltas; Macrobenchmark es para flujos completos.

```mermaid
flowchart LR
    T["Módulo :macrobenchmark"] -->|"instala build benchmark"| A["App"]
    T -->|"10 iteraciones"| A
    A --> S["StartupTimingMetric"]
    A --> F["FrameTimingMetric"]
    S & F --> R["mínimo / mediana / máximo"]
```

#### CÓMO FUNCIONA
`ArranqueBenchmark` usa `MacrobenchmarkRule.measureRepeated` para lanzar `co.rutaflow.conductor` 10 veces en modo `StartupMode.COLD` primero sin perfil (`CompilationMode.None()`) y luego con Baseline Profile (`CompilationMode.Partial()`), midiendo `timeToInitialDisplayMs`. En `scrollListaEnvios`, localiza la lista mediante `By.res("lista_envios")` (expuesto por `testTag` con `testTagsAsResourceId = true` en Compose) y ejecuta un `fling` registrando los tiempos por fotograma con `FrameTimingMetric`.

#### Glosario del tema

- **`StartupTimingMetric` (`timeToInitialDisplayMs`)**
  - **Definición técnica:** Métrica de Macrobenchmark que registra los milisegundos transcurridos desde que el sistema lanza el proceso de la app hasta que se dibuja el primer fotograma útil en pantalla (TTID).
  - **En palabras sencillas:** El tiempo exacto que el usuario espera mirando una pantalla en blanco hasta ver la primera interfaz.
  - **Ejemplo:** Bajar la mediana de `timeToInitialDisplayMs` de `655 ms` (`CompilationMode.None()`) a `462 ms` (`CompilationMode.Partial()`).
  - **Error típico:** Comparar una sola ejecución aislada en vez de la mediana de 10 o más iteraciones, dejándose engañar por ruido térmico o procesos del sistema.

- **`FrameTimingMetric`**
  - **Definición técnica:** Métrica que mide la duración de renderizado de cada fotograma (en CPU y GPU, percentiles P50/P90/P95/P99) durante gestos como scroll o animaciones.
  - **En palabras sencillas:** El termómetro que detecta si tu lista se mueve suave o da tirones (*jank*).
  - **Ejemplo:** `scrollListaEnvios()` haciendo `lista.fling(Direction.DOWN)` durante 5 iteraciones.
  - **Error típico:** Olvidar `lista.setGestureMargin(...)` al hacer `fling`, disparando accidentalmente el gesto de navegación del sistema (botón Atrás) en el borde de la pantalla.

- **`CompilationMode.Partial()` vs `CompilationMode.None()`**
  - **Definición técnica:** Configuraciones que controlan el estado de compilación ART antes de medir: `None()` borra perfiles y compilación AOT (peor caso en instalación nueva sin perfil), mientras `Partial()` aplica el Baseline Profile tal como lo instala Google Play.
  - **En palabras sencillas:** Comparar tu app "en frío total sin mapa" contra tu app "precalentada con el Baseline Profile".
  - **Ejemplo:** Dos `@Test` en `ArranqueBenchmark` comparando ambos modos en la misma corrida.
  - **Error típico:** Medir contra un build `debuggable = true`, lo cual Macrobenchmark bloquea o distorsiona por completo debido al overhead del depurador.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```kotlin
package co.rutaflow.benchmark

import androidx.benchmark.macro.CompilationMode
import androidx.benchmark.macro.FrameTimingMetric
import androidx.benchmark.macro.StartupMode
import androidx.benchmark.macro.StartupTimingMetric
import androidx.benchmark.macro.junit4.MacrobenchmarkRule
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.uiautomator.By
import androidx.test.uiautomator.Direction
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith

@RunWith(AndroidJUnit4::class)
class ArranqueBenchmark {
    @get:Rule val regla = MacrobenchmarkRule()

    @Test fun arranqueSinPerfil() = arranque(CompilationMode.None())
    @Test fun arranqueConPerfil() = arranque(CompilationMode.Partial())

    private fun arranque(modo: CompilationMode) = regla.measureRepeated(
        packageName = "co.rutaflow.conductor",
        metrics = listOf(StartupTimingMetric()),
        compilationMode = modo,
        startupMode = StartupMode.COLD,
        iterations = 10,
    ) { startActivityAndWait() }

    @Test fun scrollListaEnvios() = regla.measureRepeated(
        packageName = "co.rutaflow.conductor",
        metrics = listOf(FrameTimingMetric()),
        iterations = 5,
        setupBlock = { startActivityAndWait() },
    ) {
        val lista = device.findObject(By.res("lista_envios")) // testTag en Compose
        lista.setGestureMargin(device.displayWidth / 5)
        lista.fling(Direction.DOWN)
    }
}
```

```bash
./gradlew :macrobenchmark:connectedBenchmarkAndroidTest
# resultados en macrobenchmark/build/outputs/connected_android_test_additional_output/
```

```text
ArranqueBenchmark_arranqueSinPerfil
timeToInitialDisplayMs   min 612,   median 655,   max 720
ArranqueBenchmark_arranqueConPerfil
timeToInitialDisplayMs   min 431,   median 462,   max 510
(las cifras dependen del dispositivo; lo que importa es la diferencia entre medianas)
```

> **Trampa común:** En Compose, `device.findObject(By.res("lista_envios"))` devuelve `null` y hace fallar `scrollListaEnvios()` si solo pusiste `Modifier.testTag("lista_envios")` pero olvidaste añadir `Modifier.semantics { testTagsAsResourceId = true }` en la raíz de la pantalla para que UI Automator pueda ver los `testTag` como IDs de recurso.

#### Ejercicio verificable 5
Con los resultados de `ArranqueBenchmark` anteriores (`median 655 ms` sin perfil vs `median 462 ms` con perfil), ¿cuántos milisegundos y qué porcentaje aproximado mejora la mediana del arranque en frío gracias al Baseline Profile? ¿Por qué `scrollListaEnvios` llama a `startActivityAndWait()` dentro de `setupBlock` en lugar de hacerlo dentro del bloque de medición principal?

<details>
<summary>Ver solución comentada</summary>

La mediana mejora en `655 - 462 = 193 ms`, lo que equivale aproximadamente a una reducción del `29.5%` (`193 / 655 * 100`). `startActivityAndWait()` se coloca en `setupBlock` porque `scrollListaEnvios` mide exclusivamente el rendimiento de los fotogramas durante el gesto `fling` (`FrameTimingMetric`); si se incluyera el arranque de la Activity dentro del bloque medido, los fotogramas de inicialización contaminarían las métricas de scroll.

</details>

**Respuesta esperada:** Mejora en `193 ms` (~`29.5%`); `startActivityAndWait()` va en `setupBlock` para aislar la medición de `FrameTimingMetric` únicamente al gesto de scroll sin mezclar el arranque inicial.

</details>

> **Hacia dónde vamos:** En el [Módulo 13: Android profesional](/curso/android/13) continuarás dentro de tu misma carpeta viva `~/labs/android/aurora-android` (sin empezar en carpetas desconectadas) para avanzar hacia **Android profesional — privacidad, datos, escala e identidad**.
