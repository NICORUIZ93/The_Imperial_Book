# Módulo 0: Arquitectura de un proyecto KMP

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** Haber completado la capa previa de fundamentos correspondiente en `learning-paths`.
> - **Resultado verificable:** Construir y verificar soluciones prácticas en **kotlin-multiplatform** con pruebas reproducibles.
> - **Qué NO cubre (Fuente Única de Verdad):** No re-enseña Git (`git`), Linux (`linux`), SQL (`sql`), Seguridad JWT/OAuth2 (`seguridad`), Mensajería Kafka/RabbitMQ (`mensajeria`) ni Observabilidad (`observabilidad`): consulta los cursos dueños.

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Arquitectura de un proyecto KMP**, comprobando su comportamiento con pruebas reproducibles.

## Antes de comenzar (sin requisitos ocultos)

- Instala **Android Studio** (con plugin Kotlin Multiplatform) y JDK 17+. Para compilar el target iOS necesitarás además macOS con Xcode.
- Genera la plantilla base gratuita en [kmp.jetbrains.com](https://kmp.jetbrains.com) (nombre `aurora-kmp`, paquete `com.academia.kmp`, targets Android + iOS con librería compartida `shared`) y descomprímela en `~/labs/kotlin-multiplatform/aurora-kmp`.
- En la Capa 2 del Tema 1 verificaremos juntos `./gradlew :shared:compileKotlinMetadata` dentro de esa carpeta viva.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Source sets**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Arquitectura de un proyecto KMP**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Kotlin Multiplatform (KMP) comparte lógica de negocio, dominio, red y persistencia en `commonMain` compilando nativamente hacia JVM/Android y LLVM/iOS (sin puentes JS ni emulación de UI). Las dependencias específicas de plataforma se aíslan tras interfaces o mecanismos `expect`/`actual`, preservando UI 100% nativa en cada sistema. En este módulo aplicas exactamente ese principio al trabajar con **Arquitectura de un proyecto KMP**.

**Ficha conceptual (las 5 preguntas clave para Arquitectura de un proyecto KMP):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Arquitectura de un proyecto KMP** dentro de `kotlin-multiplatform`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Arquitectura de un proyecto KMP** en proyectos de kotlin multiplatform. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `kotlin-multiplatform`. |
| **Por qué se aplica aquí** | Porque dominar **Arquitectura de un proyecto KMP** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Arquitectura de un proyecto KMP**. |


### Tema 1: Source sets · Intermedio · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- decidir si un archivo Kotlin pertenece a `commonMain` o a un source set específico de plataforma (`androidMain`, `iosMain`);
- verificar en compilación que `commonMain` no importa APIs exclusivas de Android ni de Apple;
- estructurar módulos KMP respetando la separación entre lógica compartida y adaptadores nativos.

**Conceptos clave:** `source set`, `commonMain`, `androidMain`, `iosMain`, `compileKotlinMetadata`

**Problema real:** Un desarrollador agrega `import android.content.Context` dentro de un archivo en `commonMain` para leer preferencias del usuario; en su máquina Android compila bien hasta que el pipeline de iOS falla en `:shared:compileKotlinIosArm64` por símbolo inexistente.

**Modelo mental:** Piensa en `commonMain` como la sala común internacional de un edificio donde solo se habla un idioma universal (Kotlin estándar y librerías multiplataforma); `androidMain` e `iosMain` son oficinas privadas conectadas a esa sala que pueden ver todo lo que hay en `commonMain`, pero `commonMain` nunca puede asomarse dentro de ninguna oficina privada.

#### Conceptos clave
- **source set:** Conjunto nombrado de archivos fuente y dependencias en Gradle que compila para un grupo específico de targets.
- **`commonMain`:** Source set raíz de un proyecto KMP que compila contra la API común de Kotlin sin acceso a SDKs nativos de plataforma.
- **`compileKotlinMetadata`:** Tarea de Gradle que valida el código común de `commonMain` contra los metadatos multiplataforma antes de compilar targets específicos.

#### CÓMO FUNCIONA
```mermaid
flowchart TB
  A[commonMain: código compartido] --> B[androidMain: APIs de Android]
  A --> C[iosMain: APIs de iOS]
```

1. **Núcleo agnóstico en `commonMain`:** Aquí declaras modelos (`data class Tarea`), casos de uso y contratos usando solo Kotlin estándar y librerías multiplataforma; `compileKotlinMetadata` valida que no haya ningún import específico de Android o iOS.
2. **Extensiones aisladas por plataforma:** `androidMain` e `iosMain` heredan la visibilidad de `commonMain` para consumir sus clases y añadir implementaciones apoyadas en `android.*` o frameworks de Apple (`Foundation`, `UIKit`).
3. **Efecto en compilación:** Como la flecha va de `commonMain` hacia cada plataforma y nunca al revés, un cambio en `androidMain` no contamina `iosMain`, pero importar una clase de Android en `commonMain` rompe de inmediato la compilación de iOS.

#### Instalación del ambiente desde cero (Windows, macOS y Linux)

No damos por instalada ninguna herramienta en tu equipo. Instala **JDK 21+, Android Studio con plugin KMP (y Xcode en macOS para compilar iOS)** según tu sistema operativo:

| Sistema Operativo | Comando oficial de instalación |
|---|---|
| **Windows 11/10** (PowerShell) | `winget install -e --id EclipseAdoptium.Temurin.21.JDK Google.AndroidStudio Git.Git` |
| **macOS** (Terminal + Homebrew) | `brew install --cask temurin@21 android-studio && brew install git` |
| **Linux** (Ubuntu / Debian) | `sudo apt update && sudo apt install -y openjdk-21-jdk git` |

**Verificación rápida en tu terminal:**
```bash
java -version && git --version
```

**Si la terminal dice "comando no encontrado" (`PATH`):** cierra y abre una terminal nueva tras instalar; en Windows verifica *Variables de entorno → Path*, y en macOS Apple Silicon comprueba que `/opt/homebrew/bin` esté cargado en `~/.zshrc`.

[Laboratorio visual interactivo: Arquitectura Móvil Compartida (UDF y Offline-First)](/visuals/temas/mobile/ciclo-vida-estado-ui-lab.html)

#### Checklist de Cumplimiento Multiplataforma (App Store + Google Play)
- Verifica en iOS el `PrivacyInfo.xcprivacy` y en Android la sección *Data Safety* de Play Console: cualquier SDK de red o analítica compartido desde `commonMain` debe reflejarse en ambas tiendas.

#### Vista previa visual: Lógica compartida (`commonMain`) renderizada en Android e iOS

Una única regla de negocio en Kotlin (`calcularTarifa`) produce exactamente el mismo resultado en ambas plataformas nativas:

```preview
<style>
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 8px; }
  .dev { border: 2px solid var(--border); border-radius: 12px; padding: 10px; background: var(--card); font-size: 12px; }
  .tag { font-weight: 700; color: var(--accent); margin-bottom: 6px; }
  input { width: 100%; }
</style>
<label style="font-size:12px">Peso del paquete: <strong id="kg">3</strong> kg
  <input id="sl" type="range" min="1" max="20" value="3" />
</label>
<div class="grid">
  <div class="dev"><div class="tag">Android (Compose)</div><div>Tarifa commonMain: <strong id="a"></strong></div></div>
  <div class="dev"><div class="tag">iOS (SwiftUI)</div><div>Tarifa commonMain: <strong id="i"></strong></div></div>
</div>
<script>
  const calcularTarifa = (kg) => (4.5 + kg * 1.8).toFixed(2);
  const sl = document.getElementById('sl');
  function sync() {
    const kg = Number(sl.value);
    const val = '$' + calcularTarifa(kg);
    document.getElementById('kg').textContent = kg;
    document.getElementById('a').textContent = val;
    document.getElementById('i').textContent = val;
  }
  sl.oninput = sync;
  sync();
</script>
```

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

#### Paso 0 — Sitúate en tu proyecto KMP en tu carpeta viva

```bash
cd ~/labs/kotlin-multiplatform/aurora-kmp
test -f gradlew && echo "Proyecto KMP listo en $(pwd)"
```

**Si aún no lo descargaste:** Ve a [kmp.jetbrains.com](https://kmp.jetbrains.com), genera el proyecto con módulo `shared` y descomprímelo en `~/labs/kotlin-multiplatform/aurora-kmp` antes de correr `./gradlew`.

```kotlin
// shared/src/commonMain/kotlin/com/academia/kmp/Tarea.kt
package com.academia.kmp

data class Tarea(val id: String, val titulo: String, val completada: Boolean)
```

```kotlin
// shared/src/androidMain/kotlin/com/academia/kmp/Plataforma.android.kt
package com.academia.kmp

import android.os.Build

actual fun nombrePlataforma(): String = "Android ${Build.VERSION.SDK_INT}"
```

```bash
# crea la estructura de source sets y compila el módulo compartido con Gradle
mkdir -p aurora-kmp/shared/src/commonMain/kotlin/com/academia/kmp
mkdir -p aurora-kmp/shared/src/androidMain/kotlin/com/academia/kmp
mkdir -p aurora-kmp/shared/src/iosMain/kotlin/com/academia/kmp
cd aurora-kmp
./gradlew :shared:compileKotlinMetadata
```

```kotlin
// data class Usuario(val id: String, val nombre: String)         -> vive en: ____Main
// import android.content.SharedPreferences ...                    -> vive en: ____Main
// import platform.Foundation.NSUserDefaults ...                   -> vive en: ____Main
```

> **Trampa común:** Probar únicamente con tareas de Android (como `:shared:compileDebugKotlinAndroid`) sin compilar metadatos ni iOS: algunos errores de visibilidad o dependencias mal ubicadas solo saltan al validar `commonMain` o los targets nativos.

#### Ejercicio verificable 1
Intermedio. Tienes una clase `CalculadorImpuestos` que usa únicamente `BigDecimal` de Java (`java.math.BigDecimal`). ¿Puede vivir en `commonMain` si tu proyecto compila para Android e iOS?

<details>
<summary>Ver solución comentada</summary>

No. `java.math.BigDecimal` pertenece a la biblioteca estándar de JVM/Android, no a Kotlin estándar multiplataforma, por lo que rompería la compilación de `iosMain`. Debe ir en `androidMain` (o detrás de una abstracción multiplataforma).

</details>

**Respuesta esperada:** No, porque java.math.BigDecimal es exclusivo de JVM y no existe en iOS

</details>

### Tema 2: expect/actual · Intermedio · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- declarar contratos `expect` en `commonMain` para funciones, clases o propiedades dependientes de plataforma;
- implementar la declaración `actual` correspondiente en cada source set de plataforma (`androidMain`, `iosMain`);
- distinguir cuándo conviene `expect`/`actual` frente a inyectar una `interface` común.

**Conceptos clave:** `expect`, `actual`, `vinculación en compilación`, `plataforma`

**Problema real:** Necesitas obtener el identificador del sistema operativo y la ruta de almacenamiento local en `commonMain`, pero Android usa `android.os.Build` y `Context.filesDir`, mientras iOS usa `UIDevice.currentDevice` y `NSFileManager`.

**Modelo mental:** `expect` es un enchufe estándar moldeado en la pared de `commonMain` y `actual` es el adaptador eléctrico específico de cada país (`androidMain`, `iosMain`): el compilador suelda los cables en tiempo de compilación para cada binario, así que no hay reflexión ni despacho dinámico en runtime, y si falta un adaptador en cualquier target configurado la compilación falla al instante.

#### Conceptos clave
- **declaración `expect`:** Firma pública sin cuerpo en `commonMain` que exige una implementación coincidente por cada target compilado.
- **declaración `actual`:** Implementación concreta en un source set de plataforma cuya firma coincide exactamente con su `expect` asociado.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  A["expect fun nombrePlataforma()"] --> B["actual (androidMain): Build.VERSION"]
  A --> C["actual (iosMain): UIDevice.systemName"]
  D[compilador] -->|vincula en COMPILACIÓN, no en ejecución| B
  D --> C
```

1. **Contrato en `commonMain` con `expect`:** Declaras la firma `expect fun nombrePlataforma(): String` en el código compartido para que cualquier lógica común pueda llamarla sin conocer detalles del sistema operativo.
2. **Implementaciones concretas con `actual`:** En `androidMain` implementas la función leyendo `Build.VERSION` y en `iosMain` usando `UIDevice.currentDevice.systemName`, manteniendo exactamente la misma firma.
3. **Vinculación estática en compilación:** El compilador de Kotlin empareja cada `expect` con el `actual` correspondiente al target que está generando; no existe reflexión ni despacho dinámico en ejecución, y olvidar un `actual` en cualquier target detiene el build.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```kotlin
// shared/src/commonMain/kotlin/com/academia/kmp/Plataforma.kt
package com.academia.kmp

expect fun nombrePlataforma(): String
expect fun idUnicoDispositivo(): String
```

```kotlin
// shared/src/androidMain/kotlin/com/academia/kmp/Plataforma.android.kt
package com.academia.kmp

actual fun nombrePlataforma(): String = "Android"
actual fun idUnicoDispositivo(): String = "android-id-simulado"
```

```bash
# crea la estructura de source sets y compila el módulo compartido con Gradle
mkdir -p aurora-kmp/shared/src/commonMain/kotlin/com/academia/kmp
mkdir -p aurora-kmp/shared/src/androidMain/kotlin/com/academia/kmp
cd aurora-kmp
./gradlew :shared:compileKotlinMetadata :shared:compileDebugKotlinAndroid
```

```kotlin
// commonMain
____ fun rutaDeAlmacenamiento(): String

// androidMain
____ fun rutaDeAlmacenamiento(): String = context.filesDir.path
```

> **Trampa común:** Añadir parámetros por defecto distintos o cambiar la nulabilidad entre el `expect` y el `actual`, o olvidar implementar el `actual` en alguno de los targets iOS (`iosX64`, `iosArm64`, `iosSimulatorArm64`) cuando no comparten un `iosMain` intermedio.

#### Ejercicio verificable 2
Intermedio. Si declaras `expect fun obtenerIdioma(): String` en `commonMain` y solo escribes `actual fun obtenerIdioma()` en `androidMain` teniendo `iosArm64()` configurado en Gradle, ¿cuándo y dónde falla?

<details>
<summary>Ver solución comentada</summary>

Falla en tiempo de compilación al compilar el target de iOS, porque el compilador de Kotlin exige una implementación `actual` para cada target configurado que hereda de `commonMain`.

</details>

**Respuesta esperada:** En compilación del target iOS por faltar su implementación actual

</details>

### Tema 3: Gradle multiplataforma y targets disponibles · Intermedio · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- declarar targets de compilación (`androidTarget`, `iosX64`, `iosArm64`, `iosSimulatorArm64`) dentro del bloque `kotlin { }` de Gradle;
- ubicar dependencias multiplataforma en `commonMain.dependencies` y dependencias nativas en su source set específico;
- validar la configuración de módulos y metadatos desde la línea de comandos con `./gradlew`.

**Conceptos clave:** `kotlin { }`, `targets`, `commonMain.dependencies`, `ktor-client-core`

**Problema real:** Al agregar Ktor Client en `androidMain.dependencies` por error, el código de `androidMain` compila, pero al intentar crear `HttpClient()` desde `commonMain` el IDE no encuentra la clase `io.ktor.client.HttpClient`.

**Modelo mental:** El bloque `kotlin { }` de `build.gradle.kts` tiene dos secciones ortogonales: los *targets* dicen qué binarios finales se van a producir (APK, framework de simulador ARM64, dispositivo ARM64), mientras que `sourceSets` dice qué bibliotecas entran en cada capa para construir esos binarios.

#### Conceptos clave
- **target de compilación:** Configuración en el plugin `kotlin-multiplatform` que define una arquitectura y sistema operativo de salida.
- **`commonMain.dependencies`:** Bloque de configuración de Gradle donde se declaran artefactos multiplataforma accesibles desde todos los targets.

#### CÓMO FUNCIONA
En `build.gradle.kts`, cada target declarado crea automáticamente sus source sets asociados (por ejemplo `iosArm64Main`), y la jerarquía predeterminada de Kotlin conecta los targets Apple bajo `iosMain` para evitar duplicación manual.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```kotlin
kotlin {
    androidTarget()
    iosX64()
    iosArm64()
    iosSimulatorArm64()
    sourceSets {
        commonMain.dependencies {
            implementation("io.ktor:ktor-client-core:3.5.0")
        }
    }
}
```

```
┌── kotlin { } ────────────────────────────────────────────┐
│  androidTarget()  iosX64()  iosArm64()  iosSimulatorArm64() │
│  sourceSets { commonMain.dependencies { ... } }              │
└──────────────────────────────────────────────────────┘
```

```kotlin
kotlin {
    androidTarget()
    iosX64(); iosArm64(); iosSimulatorArm64()
    sourceSets {
        commonMain.dependencies {
            implementation("io.ktor:ktor-client-core:3.5.0")
        }
    }
}
```

```bash
# lista los proyectos y confirma que la configuración de Gradle es válida
mkdir -p aurora-kmp
cd aurora-kmp
./gradlew projects
```

```kotlin
// shared/src/commonMain/kotlin/com/academia/kmp/ClienteHttp.kt
package com.academia.kmp

import io.ktor.client.*

fun crearCliente(): HttpClient = HttpClient()
```

```bash
# compila el módulo compartido, confirmando que ve la dependencia de commonMain.dependencies
cd aurora-kmp
./gradlew :shared:compileKotlinMetadata
```

**Trampa común:** Declarar únicamente `iosArm64()` sin `iosSimulatorArm64()` provoca que Xcode en Macs Apple Silicon no encuentre símbolos al intentar correr pruebas o previsualizaciones en el simulador de iOS.

#### Ejercicio verificable 3
Intermedio. ¿En qué bloque de `sourceSets` debes añadir `io.ktor:ktor-client-darwin` si solo se necesita para el motor HTTP nativo de iOS y no existe en Android?

<details>
<summary>Ver solución comentada</summary>

En `iosMain.dependencies`, porque `ktor-client-darwin` usa APIs nativas de Apple (`NSURLSession`) que no existen en JVM/Android y causarían error si se colocan en `commonMain.dependencies`.

</details>

**Respuesta esperada:** iosMain.dependencies

</details>

### Tema 4: Jerarquía de source sets intermedios · Intermedio · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- organizar un source set intermedio (como `appleMain`) conectado mediante `dependsOn` entre `commonMain` y los targets concretos;
- evitar la duplicación de código específico de familias de plataformas (`iosMain` y `macosMain`) sin contaminar `androidMain`;
- comprobar programáticamente qué source sets son visibles desde otro usando un recorrido sobre el grafo de jerarquía.

**Conceptos clave:** `source set intermedio`, `dependsOn`, `appleMain`, `jerarquía de visibilidad`

**Problema real:** Tu app comparte código con `iosMain` y `macosMain` para leer archivos usando `NSFileManager` de Apple Foundation; copiar el mismo archivo en ambas carpetas duplica mantenimiento, pero subirlo a `commonMain` rompe la compilación de Android.

**Modelo mental:** La jerarquía de source sets forma un grafo acíclico dirigido (DAG) de herencia de visibilidad: cada flecha `hijo dependsOn padre` significa «el hijo ve todas las APIs y símbolos del padre», nunca al revés; por eso `appleMain` ve `commonMain` y las APIs comunes de Darwin, mientras `androidMain` queda completamente aislado de esa rama.

#### Conceptos clave
- **source set intermedio:** Source set que no corresponde directamente a un target ejecutable final, sino que agrupa código compartido entre un subconjunto de targets.
- **`dependsOn`:** Relación explícita en Gradle KMP que establece visibilidad de símbolos y propagación de dependencias desde un source set padre hacia un hijo.

#### CÓMO FUNCIONA
```mermaid
flowchart TB
  A[commonMain] --> B[appleMain]
  A --> C[androidMain]
  B --> D[iosMain]
  B --> E[macosMain]
```

1. **Grafo de visibilidad con `dependsOn`:** `appleMain` declara `dependsOn(commonMain)`, y luego tanto `iosMain` como `macosMain` declaran `dependsOn(appleMain)`, creando una cadena de herencia donde cada nodo hijo ve todo lo definido en sus ancestros.
2. **Compartición sin duplicar ni contaminar Android:** El código que usa APIs de Apple Foundation (`NSFileManager`) vive una sola vez en `appleMain`, quedando disponible para iOS y macOS sin aparecer nunca en `androidMain`.
3. **Visibilidad estrictamente descendente:** Las flechas nunca suben: `commonMain` no puede referenciar símbolos de `appleMain`, lo que garantiza que `androidMain` siga compilando sin depender de SDKs de Apple.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```kotlin
// jerarquía intermedia: iosMain y macosMain dependen de appleMain, no directamente de commonMain
sourceSets {
    val appleMain by creating { dependsOn(commonMain.get()) }
    iosMain.get().dependsOn(appleMain)
    // macosMain.get().dependsOn(appleMain) -- se agregaría igual si el target macOS está habilitado
}
```

```bash
# crea la estructura de source sets y compila el target iOS con Gradle
mkdir -p aurora-kmp/shared/src/{commonMain,appleMain,iosMain,macosMain,androidMain}/kotlin/com/academia/kmp
cd aurora-kmp
./gradlew :shared:compileKotlinIosX64
```

```kotlin
// shared/src/commonMain/kotlin/com/academia/kmp/JerarquiaSourceSets.kt
package com.academia.kmp

fun puedeVer(jerarquia: Map<String, List<String>>, origen: String, sourceSetBuscado: String): Boolean {
    val visibles = mutableSetOf(origen)
    val pendientes = mutableListOf(origen)
    while (pendientes.isNotEmpty()) {
        val actual = pendientes.removeAt(pendientes.lastIndex)
        for (padre in jerarquia[actual].orEmpty()) {
            if (visibles.add(padre)) pendientes.add(padre)
        }
    }
    return sourceSetBuscado in visibles
}
```

```kotlin
// shared/src/commonTest/kotlin/com/academia/kmp/JerarquiaSourceSetsTest.kt
package com.academia.kmp

import kotlin.test.Test
import kotlin.test.assertFalse
import kotlin.test.assertTrue

class JerarquiaSourceSetsTest {
    private val jerarquia = mapOf(
        "commonMain" to emptyList(),
        "appleMain" to listOf("commonMain"),
        "iosMain" to listOf("appleMain", "commonMain"),
        "macosMain" to listOf("appleMain", "commonMain"),
        "androidMain" to listOf("commonMain"),
    )

    @Test
    fun iosMainYMacosMainVenAppleMain() {
        assertTrue(puedeVer(jerarquia, "iosMain", "appleMain"))
        assertTrue(puedeVer(jerarquia, "macosMain", "appleMain"))
    }

    @Test
    fun androidMainNoVeAppleMain() {
        assertFalse(puedeVer(jerarquia, "androidMain", "appleMain"))
    }
}
```

```bash
# ejecuta el test Kotlin del módulo compartido
cd aurora-kmp
./gradlew :shared:allTests
```

**Trampa común:** Usar bibliotecas de UI exclusivas de iOS (como `UIKit`) dentro de `appleMain`: aunque `iosMain` y `macosMain` pertenecen a Apple, `UIKit` no existe en macOS (que usa `AppKit`), por lo que solo APIs comunes como `Foundation` compilan en `appleMain`.

#### Ejercicio verificable 4
Intermedio. En una jerarquía donde `iosMain` y `macosMain` dependen de `appleMain`, y `androidMain` depende solo de `commonMain`, ¿puede código en `androidMain` llamar a una función definida en `appleMain`?

<details>
<summary>Ver solución comentada</summary>

No. `androidMain` no tiene una ruta `dependsOn` hacia `appleMain`, así que no tiene visibilidad de los símbolos declarados allí.

</details>

**Respuesta esperada:** No, porque androidMain no depende de appleMain

</details>

### Tema 5: Version catalogs y convention plugins: una sola fuente de versiones y configuración de Gradle · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- centralizar versiones de dependencias y plugins KMP en `gradle/libs.versions.toml`;
- encapsular targets, `jvmToolchain` y opciones del compilador en un convention plugin dentro de `build-logic`;
- aplicar el mismo convention plugin en múltiples módulos (`shared`, `feature-envios`) garantizando configuración homogénea.

**Conceptos clave:** `version catalog`, `libs.versions.toml`, `convention plugin`, `build-logic`

**Problema real:** Un proyecto multi-módulo crece a seis módulos KMP y cada equipo copia su propio `build.gradle.kts`; uno olvida declarar `iosSimulatorArm64()`, otro usa Ktor `3.4.0` en lugar de `3.5.0` y el build falla con conflictos de dependencias binarias en iOS.

**Modelo mental:** `libs.versions.toml` es el inventario único de piezas con su referencia exacta, mientras que un convention plugin en `build-logic` es el molde industrial que estampa exactamente los mismos targets, JDK y reglas de compilación en cada módulo que aplica `id("rutaflow.kmp.library")`.

#### Conceptos clave
- **Version Catalog (`libs.versions.toml`):** Archivo TOML estándar de Gradle que declara versiones, librerías y plugins bajo alias tipados (`libs.*`).
- **Convention Plugin:** Plugin precompilado en `build-logic` mediante `kotlin-dsl` que aplica y configura plugins estándar en los submódulos consumidores.

#### CÓMO FUNCIONA
```mermaid
flowchart TB
    T["gradle/libs.versions.toml"] --> P["build-logic: rutaflow.kmp.library"]
    P --> S["shared/build.gradle.kts<br/>id('rutaflow.kmp.library')"]
    P --> F["feature-envios/build.gradle.kts<br/>id('rutaflow.kmp.library')"]
    T --> S & F
```

1. **Fuente única de versiones en `gradle/libs.versions.toml`:** Centralizas allí las versiones exactas de Kotlin, Ktor y Coroutines para que ningún subproyecto declare dependencias divergentes que provoquen conflictos binarios.
2. **Molde reutilizable en `build-logic`:** El *convention plugin* `rutaflow.kmp.library` lee el catálogo y aplica de forma uniforme los targets KMP (`androidTarget`, `iosArm64`, `iosSimulatorArm64`) y opciones del compilador.
3. **Adopción mínima en cada módulo:** Tanto `shared/build.gradle.kts` como `feature-envios/build.gradle.kts` solo aplican `id("rutaflow.kmp.library")` y consumen alias del catálogo `libs`, logrando que un ajuste en `build-logic` se propague de inmediato a todo el repositorio.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```toml
[versions]
kotlin = "2.4.21"
ktor = "3.5.0"
coroutines = "1.11.0"

[libraries]
ktor-client-core = { module = "io.ktor:ktor-client-core", version.ref = "ktor" }
kotlinx-coroutines-core = { module = "org.jetbrains.kotlinx:kotlinx-coroutines-core", version.ref = "coroutines" }
kotlin-gradle-plugin = { module = "org.jetbrains.kotlin:kotlin-gradle-plugin", version.ref = "kotlin" }

[plugins]
kotlin-multiplatform = { id = "org.jetbrains.kotlin.multiplatform", version.ref = "kotlin" }
```

```kotlin
plugins { `kotlin-dsl` }

dependencies {
    implementation(libs.kotlin.gradle.plugin) // el plugin necesita el plugin de Kotlin para configurarlo
}
```

```kotlin
dependencyResolutionManagement {
    repositories { mavenCentral(); gradlePluginPortal() }
    versionCatalogs { create("libs") { from(files("../gradle/libs.versions.toml")) } }
}
```

```kotlin
// Plugin precompilado: su id es el nombre del archivo, "rutaflow.kmp.library".
plugins { id("org.jetbrains.kotlin.multiplatform") }

kotlin {
    jvm()
    iosArm64()
    iosSimulatorArm64() // ningún módulo puede olvidarlo
    jvmToolchain(25) // JDK 25, la línea del curso (docs/VERSIONES.md)
    compilerOptions { allWarningsAsErrors.set(true) }
}
```

```kotlin
plugins { id("rutaflow.kmp.library") }

kotlin {
    sourceSets.commonMain.dependencies {
        implementation(libs.ktor.client.core)
        implementation(libs.kotlinx.coroutines.core)
    }
}
```

**Trampa común:** Olvidar exponer el catálogo `libs` dentro de `build-logic/settings.gradle.kts` usando `versionCatalogs { create("libs") { from(files("../gradle/libs.versions.toml")) } }`: sin ese puente, los scripts dentro de `build-logic` no ven los alias de versiones del proyecto raíz.

#### Ejercicio verificable 5
Avanzado. Si quieres exigir `allWarningsAsErrors = true` y los targets `iosArm64()` + `iosSimulatorArm64()` en todos los módulos KMP sin repetir esas líneas en cada `build.gradle.kts`, ¿dónde debes colocarlas?

<details>
<summary>Ver solución comentada</summary>

Dentro del convention plugin en `build-logic` (por ejemplo `rutaflow.kmp.library.gradle.kts`), para que todo módulo que lo aplique herede automáticamente esa configuración.

</details>

**Respuesta esperada:** En el convention plugin dentro de build-logic

</details>

### Tema 6: Más allá del móvil: targets JVM, JS y Wasm desde el mismo código común · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- habilitar targets `jvm()`, `js()` y `wasmJs()` junto a los targets móviles en un mismo módulo compartido;
- exportar funciones de negocio a JavaScript mediante `@JsExport` con nombres estables;
- aislar detalles específicos de cada runtime (`System.getProperty` vs navegador) usando `expect`/`actual`.

**Conceptos clave:** `jvm()`, `js()`, `wasmJs()`, `@JsExport`, `WebAssembly`

**Problema real:** La lógica de cálculo de tarifas (`tarifaCentavos`) ya corre en Android e iOS, pero ahora necesitas ejecutar exactamente las mismas reglas de redondeo y recargos en un backend Ktor (JVM) y en el cotizador web del navegador sin reescribir la fórmula en TypeScript.

**Modelo mental:** `commonMain` es código puro agnóstico del motor de ejecución; cambiar o añadir targets (`jvm`, `js`, `wasmJs`) solo añade un nuevo compilador de backend que traduce exactamente la misma AST de Kotlin a bytecode JVM, JavaScript o WebAssembly, manteniendo una única fuente de verdad para las reglas de negocio.

#### Conceptos clave
- **`@JsExport`:** Anotación de Kotlin/JS que expone declaraciones de nivel superior, clases o funciones al código JavaScript externo evitando el *name mangling*.
- **`wasmJs`:** Target de Kotlin Multiplatform que compila código Kotlin directamente a binario WebAssembly con interoperabilidad JavaScript para navegadores modernos.

#### CÓMO FUNCIONA
```mermaid
flowchart TB
    C["commonMain: tarifa()"] --> J["jvm: servidor Ktor"]
    C --> S["js: cotizador web (@JsExport)"]
    C --> W["wasmJs: Compose web"]
    C --> I["ios / android: apps"]
```

1. **Lógica pura en un solo origen (`commonMain`):** Funciones como `tarifa()` se escriben una vez con tipos estándar de Kotlin sin acoplarse a APIs de JVM, DOM ni iOS.
2. **Múltiples backends desde el mismo AST:** Al declarar los targets `jvm()`, `js()`, `wasmJs()` junto a `android`/`ios`, Kotlin compila la misma lógica a bytecode para el servidor Ktor, a JavaScript (exponiendo símbolos con `@JsExport`), a WebAssembly para Compose Web y a binarios móviles.
3. **Cero divergencia de reglas:** Cuando cambia una regla de recargo o redondeo en `commonMain`, todos los targets regeneran su artefacto con el mismo comportamiento exacto sin mantener implementaciones paralelas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```kotlin
pluginManagement { includeBuild("build-logic") }
dependencyResolutionManagement {
    repositories { mavenCentral() }
}
rootProject.name = "rutaflow"
include(":shared", ":feature-envios")
```

```kotlin
plugins { id("rutaflow.kmp.library") }

kotlin {
    js { browser(); nodejs(); binaries.library() }
    @OptIn(org.jetbrains.kotlin.gradle.ExperimentalWasmDsl::class)
    wasmJs { browser() }
}
```

```kotlin
package co.rutaflow.tarifa

import kotlin.js.ExperimentalJsExport
import kotlin.js.JsExport

@OptIn(ExperimentalJsExport::class)
@JsExport // nombre estable para JavaScript
fun tarifaCentavos(kilos: Int, urgente: Boolean): Int {
    require(kilos > 0) { "peso inválido" }
    val base = 1_000 + kilos * 120
    return if (urgente) base * 2 else base
}

expect fun plataforma(): String
```

```kotlin
package co.rutaflow.tarifa

actual fun plataforma(): String = "JVM ${System.getProperty("java.version")}"
```

```kotlin
package co.rutaflow.tarifa

actual fun plataforma(): String = "JavaScript"
```

**Trampa común:** Marcar con `@JsExport` funciones que reciben o devuelven tipos exclusivos de Kotlin que no tienen traducción estable a JS (como `Long` sin configuración especial o `suspend fun` directas), lo que provoca errores o advertencias del compilador en el target `js`.

#### Ejercicio verificable 6
Avanzado. ¿Qué anotación necesitas añadir sobre una función en `commonMain` para que el compilado del target `js` conserve su nombre legible y pueda invocarse directamente desde JavaScript?

<details>
<summary>Ver solución comentada</summary>

`@JsExport` (junto con `@OptIn(ExperimentalJsExport::class)` si aplica en la versión del compilador), para evitar que el compilador ofusque o mangle el identificador generado.

</details>

**Respuesta esperada:** @JsExport

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Source sets**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Arquitectura de un proyecto KMP** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Código en `commonMain` intenta importar `java.util.Date` o `Foundation.NSDate` directamente rompiendo la compilación multiplataforma. ¿Cómo se abstrae con `expect`/`actual`?

#### Procedimiento recomendado antes de programar (Arquitectura de un proyecto KMP)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Arquitectura de un proyecto KMP** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Arquitectura de un proyecto KMP** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En desarrollo móvil, la UI declarativa reacciona a un estado inmutable expuesto por el ViewModel/Controller, ejecutando E/S fuera del hilo principal (coroutines/async-await) para mantener 60–120 fps sin bloquear la interfaz.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica ciclo de vida (rotación/background), manejo de estados *loading/error/data* y ausencia de fugas en el hilo UI.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Arquitectura de un proyecto KMP** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Arquitectura de un proyecto KMP** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Kotlin Multiplatform (KMP), la lógica de dominio, red (`Ktor`) y estado viven en `commonMain`, mientras que las APIs específicas de plataforma se abstraen con `expect`/`actual` o interfaces inyectadas.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica que `commonTest` pase de forma independiente y que las implementaciones Android/iOS respeten el mismo contrato.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Arquitectura de un proyecto KMP** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Arquitectura de un proyecto KMP** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa el Tema 1 de este módulo para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 1](/curso/kotlin-multiplatform/1).
