# Módulo 9: KMP Master: Native, Swift Export y publicación

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **KMP Master: Native, Swift Export y publicación**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Kotlin/Native**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **KMP Master: Native, Swift Export y publicación**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Kotlin Multiplatform (KMP) comparte lógica de negocio, dominio, red y persistencia en `commonMain` compilando nativamente hacia JVM/Android y LLVM/iOS (sin puentes JS ni emulación de UI). Las dependencias específicas de plataforma se aíslan tras interfaces o mecanismos `expect`/`actual`, preservando UI 100% nativa en cada sistema. En este módulo aplicas exactamente ese principio al trabajar con **KMP Master: Native, Swift Export y publicación**.

**Ficha conceptual (las 5 preguntas clave para KMP Master: Native, Swift Export y publicación):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **KMP Master: Native, Swift Export y publicación** dentro de `kotlin-multiplatform`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **KMP Master: Native, Swift Export y publicación** en proyectos de kotlin multiplatform. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `kotlin-multiplatform`. |
| **Por qué se aplica aquí** | Porque dominar **KMP Master: Native, Swift Export y publicación** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **KMP Master: Native, Swift Export y publicación**. |


### Tema 1: Kotlin/Native · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Configurar los targets Apple `iosArm64()` (dispositivo físico) e `iosSimulatorArm64()` (simulador en Apple Silicon) en `build.gradle.kts`.
- Agrupar ambos frameworks generados por Kotlin/Native dentro de un único `XCFramework` mediante el DSL oficial de Gradle.
- Compilar y verificar la salida `Shared.xcframework` en modo release con `./gradlew :shared:assembleSharedReleaseXCFramework`.

**Problema real:** Un equipo entrega a los desarrolladores iOS únicamente el `Shared.framework` compilado para `iosSimulatorArm64`. La app funciona en el simulador de Mac, pero al archivar para TestFlight o ejecutar en un iPhone físico el enlazador de Xcode falla por arquitectura incompatible porque falta el slice `iosArm64`.

**Modelo mental:** Cada target de Kotlin/Native compila a código máquina LLVM para una combinación específica de arquitectura y plataforma (`iosArm64` para iPhone físico y `iosSimulatorArm64` para simulador Apple Silicon). Un `XCFramework` es el contenedor oficial de Apple que empaqueta todos esos slices juntos con un `Info.plist` maestro para que Xcode seleccione automáticamente el binario correcto según el destino de compilación.

#### Conceptos clave
- **`XCFramework`:** Formato de distribución de Apple que agrupa múltiples frameworks binarios compilados para distintas arquitecturas y plataformas (dispositivo y simulador) en un solo paquete.
- **`iosArm64`:** Target de Kotlin/Native que genera código máquina ARM64 para dispositivos físicos iPhone y iPad.
- **`iosSimulatorArm64`:** Target de Kotlin/Native que genera código máquina ARM64 específico para el simulador de iOS en Macs con Apple Silicon.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```kotlin
import org.jetbrains.kotlin.gradle.plugin.mpp.apple.XCFramework

kotlin {
    val xcf = XCFramework()
    listOf(iosArm64(), iosSimulatorArm64()).forEach {
        it.binaries.framework {
            baseName = "Shared"
            xcf.add(this)
        }
    }
}
```

```bash
./gradlew :shared:assembleSharedReleaseXCFramework
ls shared/build/XCFrameworks/release/Shared.xcframework
```

> **Trampa común:** Olvidar registrar cada framework dentro de `xcf.add(this)` o usar distintos `baseName` entre `iosArm64` e `iosSimulatorArm64`. Si `baseName` difiere o falta un slice, la tarea `assembleSharedReleaseXCFramework` genera un paquete incompleto o falla al construir el `XCFramework`.

#### Ejercicio verificable 1
¿Por qué la configuración de `XCFramework()` itera sobre `listOf(iosArm64(), iosSimulatorArm64())` en lugar de declarar únicamente `iosArm64()`?

**Respuesta esperada:** Porque `iosArm64()` solo produce el binario para dispositivos físicos iPhone/iPad; incluir también `iosSimulatorArm64()` permite que el mismo `Shared.xcframework` funcione tanto en simuladores Apple Silicon durante el desarrollo como en dispositivos físicos en producción.

</details>

### Tema 2: Interop con C · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Declarar un archivo `.def` de `cinterop` y registrarlo en `compilations.getByName("main")` para generar bindings Kotlin hacia funciones C nativas.
- Transferir un `ByteArray` de Kotlin hacia un puntero C (`char*`) de forma segura usando `usePinned` y `pinned.addressOf(0)`.
- Verificar la llamada nativa ejecutando una prueba unitaria real en el target `iosSimulatorArm64Test`.

**Problema real:** Un desarrollador necesita invocar una librería criptográfica o de compresión en C desde Kotlin/Native y guarda el puntero devuelto por `pinned.addressOf(0)` en una propiedad de clase para reutilizarlo después de salir del bloque `usePinned`. Cuando el GC de Kotlin/Native mueve o libera el `ByteArray`, el código C lee memoria inválida y provoca un `EXC_BAD_ACCESS` (crash de segmentación) intermitente en iOS.

**Modelo mental:** La memoria administrada por el GC de Kotlin/Native puede moverse o recolectarse; el código C espera direcciones de memoria fijas. `usePinned` inmoviliza temporalmente el `ByteArray` en memoria durante el alcance exacto de su lambda para que `addressOf(0)` sea un puntero válido; al cerrar la llave `}`, el pin se libera automáticamente y el puntero deja de ser seguro.

#### Conceptos clave
- **`cinterop`:** Herramienta de Kotlin/Native que lee archivos `.def` y cabeceras C/Objective-C para generar bindings invocables directamente desde Kotlin.
- **`usePinned`:** Función de alcance en `kotlinx.cinterop` que fija un objeto en memoria (como un `ByteArray`) mientras dura el bloque y garantiza desanclarlo al finalizar.
- **`@OptIn(ExperimentalForeignApi::class)`:** Opt-in obligatorio en Kotlin/Native que marca el código que interactúa directamente con punteros y APIs C sin garantías de seguridad de memoria del lenguaje.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```c
package = com.academia.kmp.nativo
---
static int c_funcion_nativa(char* datos, int largo) {
    int suma = 0;
    for (int i = 0; i < largo; i++) suma += (unsigned char) datos[i];
    return suma;
}
```

```kotlin
iosSimulatorArm64 {
    compilations.getByName("main") {
        val nativo by cinterops.creating
    }
}
```

```kotlin
package com.academia.kmp

import com.academia.kmp.nativo.c_funcion_nativa
import kotlinx.cinterop.ExperimentalForeignApi
import kotlinx.cinterop.addressOf
import kotlinx.cinterop.usePinned

@OptIn(ExperimentalForeignApi::class)
fun procesarBuffer(datos: ByteArray): Int =
    datos.usePinned { pinned ->
        c_funcion_nativa(pinned.addressOf(0), datos.size) // puntero válido SOLO dentro de este bloque
    }
```

```kotlin
package com.academia.kmp

import kotlin.test.Test
import kotlin.test.assertEquals

class BufferTest {
    @Test
    fun sumaLosBytesDelBuffer() {
        assertEquals(6, procesarBuffer(byteArrayOf(1, 2, 3)))
    }
}
```

```bash
./gradlew :shared:iosSimulatorArm64Test
```

> **Trampa común:** Llamar a `pinned.addressOf(0)` sobre un `ByteArray` vacío (`datos.isEmpty()`). En Kotlin/Native, acceder al índice `0` de un arreglo vacío lanza `ArrayIndexOutOfBoundsException`; antes de llamar a C, maneja el caso vacío devolviendo `0` o pasando `null` si la función C lo admite.

#### Ejercicio verificable 2
En `procesarBuffer(datos: ByteArray)`, ¿por qué el comentario advierte que `pinned.addressOf(0)` es válido SOLO dentro del bloque `usePinned` y qué error ocurriría si se pasara `byteArrayOf()` (vacío)?

**Respuesta esperada:** Porque al salir de `usePinned` el arreglo deja de estar fijado en memoria y el GC puede moverlo o liberarlo, invalidando el puntero en C; además, con un `ByteArray` vacío, `pinned.addressOf(0)` intenta tomar la dirección del índice `0` inexistente y lanza `ArrayIndexOutOfBoundsException`.

</details>

### Tema 3: Swift Export · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Exportar una función `suspend` de Kotlin (`TaskClient.task`) directamente como una función `async throws` nativa de Swift usando Swift Export.
- Aislar la adopción temprana de Swift Export en un módulo o archivo experimental separado del wrapper manual estable de producción.
- Evaluar el riesgo de estabilidad (Alpha/Beta/estable) antes de reemplazar puentes manuales que ya funcionan en iOS.

**Problema real:** Un equipo reescribe toda su capa de interoperabilidad iOS para depender exclusivamente de Swift Export mientras la funcionalidad sigue en estado Alpha. Al actualizar Kotlin a la siguiente versión menor para corregir un bug de compilación, cambia el mapeo generado para `sealed interface` y funciones `suspend`, bloqueando la compilación de toda la app iOS a días del lanzamiento.

**Modelo mental:** Swift Export elimina el intermediario Objective-C y genera APIs directamente idiomáticas para Swift (`try await`), pero su madurez evoluciona versión a versión. La estrategia de producción consiste en aislarlo detrás de una línea experimental verificable mientras el wrapper manual sigue respaldando el tráfico real de la app.

#### LA ANALOGÍA
Swift Export mapea tipos Kotlin (incluyendo funciones `suspend`) de forma más directa que el interop manual tradicional, pero su estado de estabilidad concreto determina si puede ser la única vía de producción o debe convivir como experimento aislado junto a los wrappers manuales existentes. La analogía es adoptar una herramienta nueva y prometedora en todas las líneas de producción de una vez, en vez de probarla primero en una línea aislada mientras la línea estable sigue funcionando.

**¿Por qué es importante?** Una característica en estado Alpha puede cambiar su comportamiento entre versiones menores de Kotlin; tratarla como la única vía de producción traslada ese riesgo a toda la app de una sola vez.
**Conceptos clave:** Swift Export, async/await, suspend mapping, estado Alpha/Beta/estable, wrapper manual de respaldo, sealed interface mapping y riesgo de adopción temprana.

#### CÓMO FUNCIONA
El experimento de Swift Export se aísla en `iosApp/SwiftExportExperiment.swift`, separado del wrapper manual de `TaskClient` (`shared/src/commonMain/kotlin/com/academia/kmp/TaskClient.kt`, Módulo 12) que sigue siendo la vía estable de producción:

```mermaid
flowchart TD
    TaskClient[TaskClient suspend] --> Manual[wrapper manual Swift estable]
    TaskClient --> Export[Swift Export async experimental]
    Manual --> AppProd[App iOS produccion]
    Export --> Lab[modulo experimental aislado]
```

El proyecto integrador RutaFlow aplicaría la misma cautela si expusiera `SyncEngine.drain()` (`shared/src/commonMain/kotlin/com/academia/kmp/SyncEngine.kt`) vía Swift Export: la app de entregas seguiría consumiendo el wrapper manual como vía estable, dejando el `async` exportado detrás de un flag mientras Swift Export madura. **Cuándo no conviene** adoptarlo todavía: si la app ya tiene wrappers manuales estables y funcionando, migrar todo de una sola vez a una herramienta en estado Alpha es un trade-off que cambia riesgo conocido (mantenimiento manual) por riesgo desconocido (una dependencia que puede romper el mapeo en el siguiente upgrade de Kotlin) — conviene esperar a Beta/estable antes de ese reemplazo total.

#### Conceptos clave
- **Swift Export:** Mecanismo de Kotlin/Native orientado a exportar módulos Kotlin directamente a Swift sin pasar por las limitaciones del puente Objective-C.
- **Wrapper manual de respaldo:** Capa Swift controlada por el equipo que adapta el framework compartido y protege a la app de producción frente a cambios de herramientas experimentales.
- **Estado de estabilidad Alpha:** Nivel de madurez en el que la API o el mapeo generado puede cambiar sin garantía de retrocompatibilidad entre versiones de Kotlin.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```kotlin
public suspend fun TaskClient.task(id: TaskId): TaskResult // Swift Export lo expone como una función async que puede lanzar: se llama con try await
```

```bash
./gradlew :shared:allTests
```

```swift
let resultado = try await taskClient.task(id: taskId) // consumido directamente como async de Swift, con try
```

**Trampa común:** Mezclar llamadas experimentales de Swift Export directamente en vistas críticas de producción o eliminar los wrappers manuales antes de que el mapeo alcance estabilidad. Si un upgrade de Kotlin altera la firma generada, el impacto se propaga a toda la app en lugar de quedar contenido en `SwiftExportExperiment.swift`.

#### Ejercicio verificable 3
¿Por qué conviene mantener el wrapper manual de `TaskClient` para la app iOS de producción y confinar la llamada `try await taskClient.task(id: taskId)` de Swift Export a un archivo experimental aislado?

**Respuesta esperada:** Porque mientras Swift Export esté en evolución temprana (Alpha), su mapeo puede cambiar entre versiones menores de Kotlin; aislarlo permite evaluar sus beneficios sin exponer el release de producción a rupturas inesperadas.

</details>

### Tema 4: XCFramework y API pública · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Declarar exportaciones explícitas (`export(project(":domain"))`) en la configuración del framework iOS para exponer únicamente los módulos necesarios.
- Decidir entre framework estático (`isStatic = true`) o dinámico y evitar conflictos de símbolos duplicados con dependencias nativas de la app iOS.
- Empaquetar múltiples frameworks compilados en un `Shared.xcframework` usando `xcodebuild -create-xcframework`.

**Problema real:** Un equipo exporta transitivamente todas las dependencias de `shared` (incluyendo clientes HTTP internos) en un framework para iOS. Al integrarlo en la app consumidora, el binario crece varios megabytes, expone tipos internos que nadie debería usar y colisiona en tiempo de enlace con un Pod de networking ya existente en la app.

**Modelo mental:** En Kotlin/Native, las dependencias de `shared` permanecen ocultas hacia Swift salvo que se declaren explícitamente con `export(...)`. Mantener `export` estrictamente limitado a módulos de contrato (como `:domain`) y elegir `isStatic = true` cuando corresponde minimiza el tamaño del binario, controla la API pública y previene choques de símbolos en la app consumidora.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    Domain["project domain"] -->|export explicito| XCF[Shared.xcframework]
    Ktor[HttpClient interno] -.NO exportar.-> XCF
    XCF --> AppIOS[App iOS consumidora]
    PodExterno[Pod de networking existente] -.conflicto si se duplica.-> AppIOS
```

1. **Exportación selectiva en Kotlin/Native:** Por defecto Kotlin/Native oculta las dependencias transitivas de `shared` al construir `Shared.xcframework`; declarar `export(project(":domain"))` expone exclusivamente los contratos de dominio hacia Swift.
2. **Aislamiento de librerías internas:** Mantener `HttpClient` (Ktor) sin exportar evita inflar el binario, oculta tipos de infraestructura y reduce la superficie de API que Swift debe consumir.
3. **Prevención de colisiones en la app iOS:** Si exportaras dependencias internas o duplicaras símbolos ya presentes en un Pod externo de networking en la app consumidora, el enlazador fallaría o produciría colisiones en tiempo de ejecución.

#### Conceptos clave
- **`export(project(":domain"))`:** Directiva de Gradle en Kotlin/Native que incluye los símbolos públicos de un módulo dependiente dentro de la cabecera del framework generado para Swift.
- **Framework estático (`isStatic = true`):** Empaquetado cuyo código se enlaza directamente dentro del ejecutable de la app iOS, reduciendo el tiempo de arranque frente a frameworks dinámicos.
- **Colisión de símbolos:** Error de enlace o comportamiento indefinido en tiempo de ejecución cuando dos frameworks o librerías exponen el mismo símbolo en el mismo proceso iOS.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```kotlin
kotlin {
    listOf(iosX64(), iosArm64(), iosSimulatorArm64()).forEach {
        it.binaries.framework {
            baseName = "Shared"
            export(project(":domain")) // export explícito y deliberado, no transitivo por defecto
            isStatic = true
        }
    }
}
```

```bash
xcodebuild -create-xcframework \
  -framework shared-iosArm64/Shared.framework \
  -framework shared-iosSimulatorArm64/Shared.framework \
  -output Shared.xcframework
```

**Trampa común:** Declarar `export(project(":domain"))` en el bloque `framework {}` cuando `:domain` fue agregado como `implementation(...)` en lugar de `api(...)` en `commonMain`. Gradle exige que todo módulo exportado hacia el framework Apple esté declarado como dependencia `api`.

#### Ejercicio verificable 4
¿Por qué la configuración anterior incluye `export(project(":domain"))` pero NO exporta el `HttpClient` de Ktor hacia `Shared.xcframework`?

**Respuesta esperada:** Porque `:domain` contiene los modelos y contratos que `iosApp` necesita consumir directamente, mientras que `HttpClient` es un detalle interno de implementación; no exportarlo mantiene mínima la API pública, reduce el tamaño del framework y evita conflictos con librerías de networking de la app iOS.

</details>

### Tema 5: Publicación en Maven Central · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Configurar las coordenadas `MavenPublication` (`groupId`, `artifactId`, `version`) en `shared/build.gradle.kts` para publicar artefactos multiplataforma con firma y checksums.
- Aplicar la regla de inmutabilidad de versiones publicando siempre una nueva versión (`1.2.1`) en lugar de sobrescribir una versión existente (`1.2.0`).
- Ejecutar la publicación multiplataforma completa mediante `./gradlew publishAllPublicationsToMavenCentralRepository`.

**Problema real:** Un equipo descubre un bug justo después de publicar `com.proyecto.tareas:shared:1.2.0` en un repositorio interno y decide sobrescribir `1.2.0` con el fix. Los desarrolladores y servidores de CI que ya tenían `1.2.0` en su caché local de Gradle siguen compilando el binario antiguo o fallan por discrepancia de checksums, provocando bugs fantasmas imposibles de reproducir entre máquinas.

**Modelo mental:** Cada versión publicada en Maven es un paquete inmutable identificado por sus coordenadas (`groupId:artifactId:version`), su firma GPG y sus checksums criptográficos. Los gestores de dependencias y cachés confían en que `1.2.0` siempre equivale exactamente a los mismos bytes; cualquier corrección debe emitirse como una nueva versión (`1.2.1`).

#### LA ANALOGÍA
Una publicación Maven produce metadata raíz y artefactos firmados por target, con checksums que los consumidores verifican al resolver una dependencia; esas coordenadas deben ser inmutables porque otros sistemas (incluyendo cachés de dependencias) asumen que una misma versión siempre resuelve exactamente al mismo contenido. La analogía es un número de lote de un producto industrial — una vez impreso y distribuido, no puede referirse después a un contenido distinto.

**¿Por qué es importante?** Las coordenadas de una versión publicada deben ser inmutables porque todo el ecosistema de dependencias asume que una misma versión siempre resuelve exactamente al mismo contenido.
**Conceptos clave:** Maven publication, checksum, coordenadas inmutables, firma de artefactos, sources/docs, semantic versioning y caché de dependencias.

#### CÓMO FUNCIONA
Las coordenadas de publicación (`groupId`, `artifactId`, `version`) se declaran en `shared/build.gradle.kts`, y el comando completo con Gradle es `./gradlew publishAllPublicationsToMavenCentralRepository`. Si el proyecto integrador RutaFlow publicara su módulo `SyncEngine` (`shared/src/commonMain/kotlin/com/academia/kmp/SyncEngine.kt`) como librería reutilizable por otros equipos, aplicaría exactamente esta misma regla de inmutabilidad:

```mermaid
flowchart LR
    V120[1.2.0 publicado] -->|cache de consumidores| Cliente[apps que ya resolvieron 1.2.0]
    Bug[bug encontrado] --> V121[1.2.1 nueva version]
    V121 --> NuevoCliente[apps que resuelven despues]
    V120 -.nunca se reescribe.-> V120
```

#### Conceptos clave
- **Coordenadas Maven (`groupId:artifactId:version`):** Identificador único global de una librería y versión exacta dentro de un repositorio Maven.
- **Checksum criptográfico (SHA-256 / SHA-512):** Huella digital publicada junto al artefacto que permite a Gradle verificar que el archivo descargado no fue alterado ni corrompido.
- **Inmutabilidad de release:** Principio por el cual una versión publicada nunca se modifica ni reemplaza; toda corrección genera un nuevo número de versión.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```kotlin
publishing {
    publications.withType<MavenPublication> {
        groupId = "com.proyecto.tareas"
        artifactId = "shared"
        version = "1.2.1" // nueva versión, nunca se reescribe 1.2.0
    }
}
```

```bash
./gradlew publishAllPublicationsToMavenCentralRepository
```

**Trampa común:** Publicar desde una máquina local de desarrollo con credenciales personales y sin fijar los targets Apple en macOS. Una publicación KMP incompleta deja el metadata raíz apuntando a artefactos iOS inexistentes, haciendo que cualquier consumidor macOS/iOS falle al resolver la dependencia.

#### Ejercicio verificable 5
Si acabas de publicar `com.proyecto.tareas:shared:1.2.0` y encuentras un bug crítico cinco minutos después, ¿por qué debes publicar `1.2.1` en lugar de reescribir `1.2.0`?

**Respuesta esperada:** Porque las coordenadas publicadas en Maven son inmutables: las cachés de Gradle de los consumidores y la verificación de checksums asumen que `1.2.0` siempre contiene los mismos bytes; reescribirla rompería builds por mismatch de checksum o dejaría a equipos compilando silenciosamente el artefacto antiguo.

</details>

### Tema 6: Compatibilidad binaria y CI multi-target · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Configurar una matriz de GitHub Actions en macOS que compile el framework iOS contra la versión mínima soportada de Xcode y contra la más reciente.
- Fijar la imagen del runner (`macos-15`) y seleccionar explícitamente cada versión con `sudo xcode-select -s` para garantizar reproducibilidad.
- Usar `fail-fast: false` para recibir el diagnóstico completo de todas las combinaciones de Xcode en cada ejecución de CI.

**Problema real:** El equipo prueba únicamente contra el Xcode más reciente en `macos-latest`. Una actualización usa una API o bandera del SDK que solo existe en Xcode 26.3, rompiendo silenciosamente la compilación para todos los equipos consumidores que todavía operan en la versión mínima soportada declarada (`16.2`).

**Modelo mental:** Declarar una versión mínima soportada de Xcode solo es una garantía real si CI la compila en cada PR. Fijar la imagen del runner (`macos-15`) y recorrer una `matrix` con la versión mínima y la más reciente (`["16.2", "26.3"]`) convierte el soporte multi-versión en una compuerta automatizada verificable.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    Matrix["matrix xcode 16.2 y 26.3"] --> J1[job build-ios xcode 16.2]
    Matrix --> J2[job build-ios xcode 26.3]
    J1 --> Gate{ambos compilan?}
    J2 --> Gate
    Gate -->|si| Verde[pipeline verde]
    Gate -->|no| Rojo[pipeline falla]
```

1. **Expansión de la matriz en CI:** GitHub Actions toma `strategy.matrix` con dos versiones explícitas (`xcode 16.2` y `26.3`) y lanza dos jobs `build-ios` independientes en paralelo seleccionando cada SDK con `xcode-select -s`.
2. **Compuerta conjunta de validación:** Ambos jobs deben terminar en éxito (idealmente con `fail-fast: false` para diagnosticar ambos sin cancelar el otro) antes de dar por verde el pipeline.
3. **Garantía real de compatibilidad mínima:** Si un cambio introduce una API exclusiva de Xcode 26.3, el job de Xcode 16.2 falla en el propio PR y detiene el merge antes de romper a los equipos consumidores.

#### Conceptos clave
- **Matriz de CI (`strategy.matrix`):** Mecanismo de GitHub Actions que ejecuta un mismo job múltiples veces variando parámetros (como versiones de Xcode) para validar compatibilidad simultánea.
- **`xcode-select -s`:** Comando de macOS que selecciona la instalación activa de Xcode y sus herramientas de línea de comandos para el job actual.
- **`fail-fast: false`:** Opción de matriz que evita cancelar los demás jobs cuando uno falla, permitiendo ver si el problema afecta solo a una versión de Xcode o a todas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```yaml
name: CI
on: [push, pull_request]

jobs:
  build-ios:
    runs-on: macos-15   # imagen fija: cada imagen trae su propia lista de Xcode instalados
    strategy:
      fail-fast: false
      matrix:
        xcode: ["16.2", "26.3"]   # mínima soportada declarada y la más reciente
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: actions/setup-java@d1374f8ac74474200d16ef8ecee22c7ae7a51880 # v6.3.0
        with:
          distribution: temurin
          java-version: '27'
      - run: sudo xcode-select -s /Applications/Xcode_${{ matrix.xcode }}.app
      - run: ./gradlew :shared:linkDebugFrameworkIosArm64
```

```bash
./gradlew :shared:allTests
```

**Trampa común:** Usar `runs-on: macos-latest` junto a rutas fijas `/Applications/Xcode_16.2.app`. Cuando GitHub migra `macos-latest` a una nueva versión de macOS, las versiones de Xcode preinstaladas cambian sin aviso y el workflow se rompe; fija siempre la imagen concreta (`macos-15`) que contiene tu matriz declarada.

#### Ejercicio verificable 6
En el workflow de matriz anterior, ¿por qué se configura `fail-fast: false` junto a `xcode: ["16.2", "26.3"]`?

**Respuesta esperada:** Para que, si falla la compilación en Xcode `16.2`, CI no cancele el job de Xcode `26.3` (o viceversa), permitiendo saber de inmediato si el fallo es específico de la versión mínima soportada o un error general del código.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Kotlin/Native**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **KMP Master: Native, Swift Export y publicación** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Código en `commonMain` intenta importar `java.util.Date` o `Foundation.NSDate` directamente rompiendo la compilación multiplataforma. ¿Cómo se abstrae con `expect`/`actual`?

#### Procedimiento recomendado antes de programar (KMP Master: Native, Swift Export y publicación)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **KMP Master: Native, Swift Export y publicación** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **KMP Master: Native, Swift Export y publicación** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En desarrollo móvil, la UI declarativa reacciona a un estado inmutable expuesto por el ViewModel/Controller, ejecutando E/S fuera del hilo principal (coroutines/async-await) para mantener 60–120 fps sin bloquear la interfaz.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica ciclo de vida (rotación/background), manejo de estados *loading/error/data* y ausencia de fugas en el hilo UI.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **KMP Master: Native, Swift Export y publicación** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **KMP Master: Native, Swift Export y publicación** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Kotlin Multiplatform (KMP), la lógica de dominio, red (`Ktor`) y estado viven en `commonMain`, mientras que las APIs específicas de plataforma se abstraen con `expect`/`actual` o interfaces inyectadas.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica que `commonTest` pase de forma independiente y que las implementaciones Android/iOS respeten el mismo contrato.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **KMP Master: Native, Swift Export y publicación** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **KMP Master: Native, Swift Export y publicación** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 8](/curso/kotlin-multiplatform/8) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 10](/curso/kotlin-multiplatform/10).
