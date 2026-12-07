# Módulo 12: Build profesional — variantes, módulos, optimización y CI

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Build profesional — variantes, módulos, optimización y CI**, comprobando su comportamiento con pruebas reproducibles.

Aquí el proyecto deja de ser una sola configuración local y se convierte en un producto
reproducible. Cada decisión se prueba con Gradle; no se considera profesional una build
que depende de archivos secretos o pasos manuales en el portátil del autor.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Gradle, version catalogs y resolución de dependencias**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Build profesional — variantes, módulos, optimización y CI**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Una aplicación Android responde a eventos del sistema con un **ciclo de vida estricto** (`onCreate`, `onStart`, `onResume`, `onPause`, `onStop`, `onDestroy`) donde el sistema operativo puede destruir y recrear pantallas ante rotaciones o falta de memoria. Separar la UI (Compose/Activity) del estado persistente (`ViewModel` + `StateFlow`) y ejecutar I/O fuera del hilo `Main` garantiza fluidez y estabilidad. En este módulo aplicas exactamente ese principio al trabajar con **Build profesional — variantes, módulos, optimización y CI**.

**Ficha conceptual (las 5 preguntas clave para Build profesional — variantes, módulos, optimización y CI):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Build profesional — variantes, módulos, optimización y CI** dentro de `android`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Build profesional — variantes, módulos, optimización y CI** en proyectos de android. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `android`. |
| **Por qué se aplica aquí** | Porque dominar **Build profesional — variantes, módulos, optimización y CI** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Build profesional — variantes, módulos, optimización y CI**. |


### Tema 1: Gradle, version catalogs y resolución de dependencias · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Centralizar versiones, librerías y *bundles* en `gradle/libs.versions.toml` para todo un proyecto multi-módulo.
- Leer el grafo de dependencias por variante y diagnosticar conflictos de versiones con `:app:dependencies` y `:app:dependencyInsight`.
- Distinguir cuándo usar `implementation`, `api`, BOMs y *constraints* para controlar el acoplamiento y la reproducibilidad del build.

**Problema real:** Dos módulos del proyecto declaran versiones distintas de `kotlinx-coroutines-core` en sus archivos `build.gradle.kts` y una librería transitiva eleva silenciosamente OkHttp a una versión incompatible. La app compila, pero en producción lanza `NoSuchMethodError` en una pantalla poco visitada.

**Modelo mental:** Gradle resuelve un grafo dirigido de dependencias por cada configuración (`debugRuntimeClasspath`, `releaseCompileClasspath`) aplicando por defecto la versión más alta solicitada. El *Version Catalog* (`libs.versions.toml`) es la única fuente de verdad de coordenadas; `dependencyInsight` es el microscopio que te muestra exactamente quién pidió cada versión y por qué ganó.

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

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Problema real:** Un desarrollador cambia a mano la URL del backend de staging a producción antes de compilar un release, olvida revertirla y termina enviando pruebas de QA contra la base de datos de clientes reales; además, sobrescribe la app de producción en su teléfono porque la versión `demo` comparte el mismo `applicationId`.

**Modelo mental:** Una variante de build es el producto cartesiano `flavor × buildType` (por ejemplo, `demoDebug`, `prodRelease`). Cada capa superpone recursos y configuración sobre `main` (con precedencia del build type sobre el flavor). Todo lo que entra en `BuildConfig` o recursos termina en texto legible dentro del APK/AAB, por lo que jamás debe contener secretos privados.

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

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Problema real:** Un proyecto monolítico en `:app` con 150 pantallas tarda varios minutos en compilar tras cambiar una sola línea en una pantalla de detalle, y cualquier feature importa clases internas de otras features creando un enredo circular imposible de asignar a equipos paralelos.

**Modelo mental:** La modularización impone fronteras físicas en tiempo de compilación: `:app` ensambla el grafo completo, los módulos `:feature:*` son independientes entre sí y solo dependen de contratos estables (`:core:model`, `:core:ui`, interfaces de dominio), nunca directamente entre features ni saltándose capas prohibidas.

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

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Trampa común:** Modularizar de forma prematura en decenas de módulos minúsculos que exponen todo con `api(...)` en vez de `implementation(...)` empeora el tiempo de compilación por sobrecarga de configuración de Gradle sin ganar compilación incremental real. Empieza separando `:core:model` (módulo JVM puro sin plugin Android) y los features principales.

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

**Problema real:** Una app publicada en Google Play pesa el doble de lo necesario porque se subió sin R8, o bien activa R8 por primera vez el día del lanzamiento sin probar el artefacto y falla con `ClassNotFoundException` al serializar JSON y entrega stack traces ofuscados (`a.b.c`) imposibles de depurar porque nadie guardó `mapping.txt`.

**Modelo mental:** R8 ejecuta tres tareas sobre el bytecode de release: *shrinking* (elimina código muerto), optimización (inlining y simplificación) y ofuscación (renombra clases/métodos generando `mapping.txt`). Un pipeline profesional produce de forma determinista el `.aab` optimizado con Baseline Profile, su `mapping.txt` y su huella `sha256sum` para trazabilidad completa.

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

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Trampa común:** Usar librerías de serialización basadas en reflexión (como Gson sin anotaciones `@SerializedName` ni reglas `-keep`) junto a `isMinifyEnabled = true` hace que R8 renombre los campos de tus DTOs en release y la app falle solo en producción. Prefiere `kotlinx.serialization` o Moshi con generación de código en compilación (KSP), que no dependen de reflexión.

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

**Problema real:** Un equipo afirma que "la pantalla de envíos ahora arranca más rápido" basándose en una percepción subjetiva en el emulador en modo `debug`. Al llegar a dispositivos de gama media en producción, el arranque en frío supera los 2 segundos y el scroll pierde fotogramas por compilación JIT en caliente.

**Modelo mental:** Macrobenchmark automatiza al usuario desde un proceso externo (UI Automator) sobre una variante de release no depurable (`benchmark`), ejecutando múltiples iteraciones en condiciones controladas (`StartupMode.COLD`, `CompilationMode`) para comparar medianas reproducibles antes y después de una optimización.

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

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Trampa común:** En Compose, `device.findObject(By.res("lista_envios"))` devuelve `null` y hace fallar `scrollListaEnvios()` si solo pusiste `Modifier.testTag("lista_envios")` pero olvidaste añadir `Modifier.semantics { testTagsAsResourceId = true }` en la raíz de la pantalla para que UI Automator pueda ver los `testTag` como IDs de recurso.

#### Ejercicio verificable 5
Con los resultados de `ArranqueBenchmark` anteriores (`median 655 ms` sin perfil vs `median 462 ms` con perfil), ¿cuántos milisegundos y qué porcentaje aproximado mejora la mediana del arranque en frío gracias al Baseline Profile? ¿Por qué `scrollListaEnvios` llama a `startActivityAndWait()` dentro de `setupBlock` en lugar de hacerlo dentro del bloque de medición principal?

<details>
<summary>Ver solución comentada</summary>

La mediana mejora en `655 - 462 = 193 ms`, lo que equivale aproximadamente a una reducción del `29.5%` (`193 / 655 * 100`). `startActivityAndWait()` se coloca en `setupBlock` porque `scrollListaEnvios` mide exclusivamente el rendimiento de los fotogramas durante el gesto `fling` (`FrameTimingMetric`); si se incluyera el arranque de la Activity dentro del bloque medido, los fotogramas de inicialización contaminarían las métricas de scroll.

</details>

**Respuesta esperada:** Mejora en `193 ms` (~`29.5%`); `startActivityAndWait()` va en `setupBlock` para aislar la medición de `FrameTimingMetric` únicamente al gesto de scroll sin mezclar el arranque inicial.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Gradle, version catalogs y resolución de dependencias**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Build profesional — variantes, módulos, optimización y CI** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Una `Activity` guarda el contador solo en una propiedad en memoria sin `ViewModel` ni `savedStateHandle`, y al rotar la pantalla el valor vuelve a cero.

#### Procedimiento recomendado antes de programar (Build profesional — variantes, módulos, optimización y CI)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Build profesional — variantes, módulos, optimización y CI** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Build profesional — variantes, módulos, optimización y CI** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En desarrollo móvil, la UI declarativa reacciona a un estado inmutable expuesto por el ViewModel/Controller, ejecutando E/S fuera del hilo principal (coroutines/async-await) para mantener 60–120 fps sin bloquear la interfaz.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica ciclo de vida (rotación/background), manejo de estados *loading/error/data* y ausencia de fugas en el hilo UI.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Build profesional — variantes, módulos, optimización y CI** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Build profesional — variantes, módulos, optimización y CI** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Android moderno (Jetpack Compose + ViewModel), la UI observa un estado inmutable (`StateFlow`), las operaciones asíncronas corren en coroutines (`viewModelScope`) fuera del hilo principal y los eventos de UI suben unidireccionalmente.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica en unit test (`runTest`) o Compose UI Test que el estado inicial, transiciones y ciclo de vida (rotación) respondan sin fugas.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Build profesional — variantes, módulos, optimización y CI** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Build profesional — variantes, módulos, optimización y CI** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 11](/curso/android/11) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 13](/curso/android/13).
