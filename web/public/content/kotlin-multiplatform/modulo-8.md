# Módulo 8: KMP en producción — fronteras, compatibilidad y observabilidad

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **KMP en producción — fronteras, compatibilidad y observabilidad**, comprobando su comportamiento con pruebas reproducibles.

La app integradora demuestra que el código común compila y funciona. Un producto multiplataforma añade otra responsabilidad: una decisión en `commonMain` se convierte en API para equipos, compiladores y runtimes diferentes. Este módulo enseña a compartir solo lo estable, mantener la frontera consumible y actualizar Android/iOS sin obligarlos a desplegar simultáneamente.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **La mejor frontera compartida es deliberadamente pequeña**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **KMP en producción — fronteras, compatibilidad y observabilidad**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Kotlin Multiplatform (KMP) comparte lógica de negocio, dominio, red y persistencia en `commonMain` compilando nativamente hacia JVM/Android y LLVM/iOS (sin puentes JS ni emulación de UI). Las dependencias específicas de plataforma se aíslan tras interfaces o mecanismos `expect`/`actual`, preservando UI 100% nativa en cada sistema. En este módulo aplicas exactamente ese principio al trabajar con **KMP en producción — fronteras, compatibilidad y observabilidad**.

**Ficha conceptual (las 5 preguntas clave para KMP en producción — fronteras, compatibilidad y observabilidad):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **KMP en producción — fronteras, compatibilidad y observabilidad** dentro de `kotlin-multiplatform`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **KMP en producción — fronteras, compatibilidad y observabilidad** en proyectos de kotlin multiplatform. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `kotlin-multiplatform`. |
| **Por qué se aplica aquí** | Porque dominar **KMP en producción — fronteras, compatibilidad y observabilidad** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **KMP en producción — fronteras, compatibilidad y observabilidad**. |


### Tema 1: La mejor frontera compartida es deliberadamente pequeña · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Diseñar una fachada pública mínima (`TaskClient` y `TaskResult`) en `commonMain` con visibilidad explícita (`public` / `internal`).
- Evitar filtrar dependencias internas (`HttpClient` de Ktor, queries de SQLDelight o repositorios concretos) a los consumidores Android e iOS.
- Envolver el consumo del cliente compartido en SwiftUI mediante un `ObservableObject` que respete el ciclo de vida y cancele la observación en `deinit`.

**Problema real:** Un módulo `shared` exporta directamente clases de Ktor y entidades generadas por SQLDelight en su API pública. Cuando el equipo actualiza Ktor o refactoriza una tabla local, rompe la compilación de decenas de pantallas en `iosApp` y `androidApp`, convirtiendo cualquier cambio interno en un *breaking change* que requiere coordinar a ambos equipos.

**Modelo mental:** La frontera de `shared` debe comportarse como un SDK con superficie de ataque mínima: todo es `internal` por defecto y solo se expone una fachada deliberadamente pequeña (`TaskClient`) con tipos de resultado cerrados (`TaskResult`). Así, Android e iOS dependen de un contrato estable y las implementaciones internas (Ktor, SQLDelight, reintentos) pueden evolucionar libremente sin romper consumidores.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    Android[androidApp] --> Facade[TaskClient facade minima]
    IOS[iosApp Swift] --> Facade
    Facade --> Repo[TareaRepositoryImpl internal]
    Facade -.nunca expone.-> Ktor[HttpClient interno]
    Facade -.nunca expone.-> SQL[SQLDelight interno]
```

1. **Punto único de entrada con `TaskClient`:** Tanto `androidApp` como `iosApp` se comunican únicamente con la fachada pública mínima `TaskClient`, que devuelve tipos cerrados de dominio como `TaskResult`.
2. **Encapsulación con visibilidad `internal`:** `TareaRepositoryImpl` queda marcado `internal`, actuando como puente privado entre la fachada y las dependencias técnicas del módulo `shared`.
3. **Aislamiento frente a cambios de infraestructura:** Como ni `HttpClient` (Ktor) ni SQLDelight aparecen en firmas públicas, puedes actualizar versiones o cambiar tablas locales sin romper la compilación de las pantallas Android ni Swift.

#### Conceptos clave
- **Superficie de API pública:** Conjunto total de clases, funciones y tipos visibles fuera del módulo `shared`; cuanto menor es, menor es el costo de mantener compatibilidad entre plataformas.
- **Resultado modelado (`TaskResult`):** `sealed interface` que expresa explícitamente éxito y fallos de negocio (`Found`, `NotFound`, `Unauthorized`, `Unavailable`) sin filtrar excepciones internas de red o base de datos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```swift
final class TaskScreenModel: ObservableObject {
    private var observation: Cancellable?

    func start(client: SharedTaskClient) {
        observation = client.observe { [weak self] value, error in
            guard let self else { return }
            self.apply(value, error)
        }
    }

    deinit { observation?.cancel() }
}
```

```text
Android UI -> adapter Kotlin --\
                              facade shared -> dominio/repositorios
iOS SwiftUI -> wrapper Swift --/        |
                          interfaces de plataforma (clock, secure store)
cancelación/lifecycle deben cruzar en ambas direcciones
```

```kotlin
public interface TaskClient {
    public suspend fun task(id: TaskId): TaskResult
    public fun observeTasks(): Flow<List<TaskSummary>>
}

public sealed interface TaskResult {
    public data class Found(val task: Task) : TaskResult
    public data object NotFound : TaskResult
    public data object Unauthorized : TaskResult
    public data class Unavailable(val retryable: Boolean) : TaskResult
}
```

```bash
./gradlew :shared:allTests
```

> **Trampa común:** Dejar la visibilidad por defecto (`public` en Kotlin) en clases auxiliares de `data/` o repositorios internos. Sin `explicitApi()` ni `internal` disciplinado, tipos internos acaban en `Shared.h` y algún desarrollador de iOS termina importándolos directamente, congelando detalles que debían ser privados.

#### Ejercicio verificable 1
¿Por qué `TaskClient` expone `TaskResult` (`Found`, `NotFound`, `Unauthorized`, `Unavailable`) en lugar de devolver `Task` y propagar directamente excepciones de `HttpClient` o SQLDelight hacia `iosApp`?

**Respuesta esperada:** Porque modela los resultados esperables del contrato de forma explícita y desacoplada de Ktor y SQLDelight; así iOS y Android manejan cada escenario sin acoplarse a tipos internos de infraestructura ni sufrir crashes por excepciones no anotadas con `@Throws`.

</details>

### Tema 2: Garbage collection no cierra sockets ni rompe ciclos externos · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Explicar cómo se forma un ciclo de retención entre ARC (Swift) y el GC de Kotlin/Native cuando un closure captura fuertemente un `ViewModel`.
- Implementar un handle cancelable (`TaskSubscription : AutoCloseable`) que cancele explícitamente su `Job` de coroutine al invocarse `close()`.
- Distinguir la liberación de memoria administrada por GC del cierre explícito de recursos externos (sockets, drivers SQLite y suscripciones de `Flow`).

**Problema real:** Un usuario navega diez veces entre la lista de tareas y el detalle en iOS. Cada pantalla abre una suscripción a `observeTasks()` con un closure que captura `self` fuertemente y nunca cancela el `Job` en `deinit`. Aunque las pantallas ya salieron de navegación, los 10 `ViewModel` y sus 10 coleccionadores de `Flow` siguen vivos en memoria consumiendo CPU, batería y conexiones de red.

**Modelo mental:** El recolector de basura (GC) de Kotlin/Native y el conteo de referencias (ARC) de Swift son dos gestores de memoria distintos que no pueden deshacer por sí solos un ciclo cerrado entre mundos (`Swift ViewModel -> wrapper Kotlin -> closure Swift -> Swift ViewModel`). Además, el GC solo libera RAM, nunca cierra deterministamente un socket ni detiene un `Job` activo: hace falta capturar `[weak self]` y devolver un handle `AutoCloseable` (`TaskSubscription`) cuyo `close()` se invoque en el ciclo de vida de la vista.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    SwiftVM[Swift ViewModel] -->|retiene| Wrapper[wrapper Kotlin]
    Wrapper -->|retiene callback| Closure[closure Swift]
    Closure -->|captura fuerte| SwiftVM
    Close[subscription.close en deinit] -.rompe el ciclo.-> Wrapper
```

1. **Formación del ciclo entre dos gestores de memoria:** El `Swift ViewModel` (gestionado por ARC) retiene al wrapper Kotlin (gestionado por el GC de Kotlin/Native), que retiene el closure Swift de callback, y si ese closure captura `self` fuertemente cierra un bucle que ni ARC ni el GC pueden recolectar por separado.
2. **Desacople con captura débil:** Declarar `[weak self]` en el closure evita que la referencia de vuelta incremente el conteo de retención del `ViewModel`, permitiendo que `deinit` pueda ejecutarse al cerrar la pantalla.
3. **Cierre determinista en `deinit`:** Invocar `subscription.close()` en `deinit` cancela el `Job` de la coroutine en Kotlin y suelta el callback y cualquier socket abierto, rompiendo definitivamente la fuga de memoria.

#### Conceptos clave
- **Ciclo de retención entre runtimes (ARC ↔ GC):** Referencia circular que cruza Swift y Kotlin/Native, impidiendo que ARC reduzca el contador a cero y manteniendo vivos ambos objetos indefinidamente.
- **Handle cancelable (`TaskSubscription`):** Objeto liviano que envuelve el `Job` de una coroutine e implementa `AutoCloseable` para que el consumidor cancele la recolección de forma explícita y determinista.
- **Captura débil (`[weak self]`):** Lista de captura en closures de Swift que evita incrementar el contador de referencias del `ViewModel`, permitiendo que `deinit` se ejecute al cerrar la pantalla.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```text
Swift ViewModel -> Kotlin client -> callback closure -> Swift ViewModel
       ARC                GC                  captura fuerte
cancel handle + weak capture + lifecycle -> romper ciclo
GC Kotlin != close(driver/socket/native handle)
```

```kotlin
public class TaskSubscription internal constructor(
    private val job: Job,
) : AutoCloseable {
    override fun close() = job.cancel()
}

public fun TaskClient.subscribe(
    scope: CoroutineScope,
    listener: (List<TaskSummary>) -> Unit,
): TaskSubscription = TaskSubscription(
    scope.launch { observeTasks().collect(listener) },
)
```

```bash
./gradlew :shared:allTests
```

> **Trampa común:** Usar `[weak self]` en el closure de Swift pero olvidar invocar `subscription.close()` en `deinit` o `onDisappear`. Aunque el `ViewModel` se libere, el `Job` lanzado dentro del `CoroutineScope` compartido seguirá recolectando `observeTasks()` en segundo plano con un listener vacío, desperdiciando recursos.

#### Ejercicio verificable 2
¿Qué dos acciones coordinadas son necesarias en iOS al consumir `TaskClient.subscribe(...)` para garantizar tanto que el `ViewModel` se libere de memoria como que la coroutine en Kotlin deje de ejecutarse?

**Respuesta esperada:** Primero, capturar `[weak self]` en el closure pasado como `listener` para evitar el ciclo de retención fuerte entre ARC y Kotlin/Native; segundo, invocar `subscription.close()` en el ciclo de vida (por ejemplo, `deinit`) para ejecutar `job.cancel()` y detener la recolección del `Flow`.

</details>

### Tema 3: Un artefacto compatible necesita más que el mismo número de versión · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Diferenciar compatibilidad de fuente (*source*), binaria (*binary/ABI*) y conductual (*behavioral*) al evolucionar un módulo KMP publicado.
- Activar `abiValidation()` en Gradle para generar y verificar dumps de API pública con `./gradlew :shared:checkKotlinAbi`.
- Proteger datos persistidos y contratos serializados (`SQLDelight` migrations y `@SerialName` en `kotlinx.serialization`) frente a despliegues desfasados entre Android e iOS.

**Problema real:** Un equipo cambia el orden de dos parámetros `String` o añade un nuevo campo obligatorio sin valor por defecto en una `data class` pública de `shared` y publica una versión menor. Los binarios de Android ya compilados fallan en runtime con `NoSuchMethodError`, o los usuarios que actualizan desde dos versiones atrás sufren crashes al deserializar caché en disco que ya no coincide con el nuevo esquema.

**Modelo mental:** Publicar un artefacto KMP congela tres contratos distintos: la firma binaria que enlazan compiladores (verificada con `abiValidation`), el comportamiento observable en runtime y el formato de los datos que sobreviven en disco entre versiones. Mantener `internal` por defecto, revisar cada cambio en el dump ABI como código y probar migraciones desde versiones N-2 evita romper apps que no despliegan al mismo tiempo.

#### LA ANALOGÍA
La compatibilidad de fuente significa que el consumidor recompila; la binaria, que un binario ya compilado enlaza; la conductual, que obtiene el significado esperado — podés conservar la firma y romper el comportamiento cambiando orden, threading o un valor default. La analogía es mantener el mismo conector físico sin garantizar el mismo voltaje ni protocolo.

**Conceptos clave:** source compatibility, binary compatibility, behavioral compatibility, API dump, KLib, ABI, semantic versioning, XCFramework, Maven publication, checksum, schema, migration, serialization y deprecation.

Compatibilidad source significa que el consumidor recompila; binary, que un binario ya compilado enlaza; behavioral, que obtiene significado esperado. Puedes conservar firma y romper comportamiento cambiando orden, threading, valor default o error. Versiona semánticamente, pero documenta también garantías.

La validación binaria del plugin Kotlin genera dumps ABI y hace fallar `check` ante un cambio no aprobado. El soporte para KLib multiplataforma puede depender de versión/estado; úsalo junto a pruebas de compilación reales de consumidores Android y iOS, no como única evidencia.

```kotlin
kotlin {
    @OptIn(org.jetbrains.kotlin.gradle.dsl.abi.ExperimentalAbiValidation::class)
    abiValidation()
}
```

Revisa el dump como código. Añadir método abstracto a interfaz implementada por apps puede romper; cambiar data class altera `copy/componentN`; exponer dependencia filtra sus tipos. Mantén `internal` por defecto y surface mínima.

Datos persisten más que binarios. SQLDelight migrations deben funcionar desde cada versión soportada en ambas plataformas. `kotlinx.serialization` requiere nombres estables (`@SerialName`), defaults para campos añadidos y política ante desconocidos. Quitar/renombrar enum o campo rompe datos cacheados y mensajes en vuelo.

Publicación Maven produce metadata raíz y artefactos por target; Apple suele consumir XCFramework por SwiftPM/CocoaPods/direct integration. Firma artefactos, publica sources/docs, checksums y coordenadas inmutables. Nunca sobrescribas `1.2.0`. Construir Apple exige runner macOS y Xcode compatible; fija matriz.

No exportes todos los transitive dependencies. Decide static/dynamic framework y export explícito: exportar aumenta superficie/tamaño y puede duplicar símbolos. Prueba una app consumidora desde artefacto remoto, no solo composite build local.

**Analogía:** mantener el mismo conector físico no garantiza voltaje ni protocolo. ABI conserva encaje; contrato conductual conserva que el dispositivo funcione.

**¿Por qué es importante?** porque Android/iOS no actualizan juntos y un SDK roto bloquea equipos distintos o falla solo después de instalar una migración antigua.

**Casos de uso reales:** nueva función abstracta, data class pública, enum serializado, XCFramework, KLib, Maven metadata, migración desde N-2 y dependencia exportada.

**Diagrama:**

```text
API source -> updateKotlinAbi/checkKotlinAbi -> ABI/KLib
                          `-> consumer compile Android + Swift
schemas N-2 -> migraciones -> datos actuales
tag inmutable -> Maven targets + XCFramework -> apps de prueba -> publicar
```

#### CÓMO FUNCIONA
La configuración de `abiValidation` vive en `shared/build.gradle.kts`, y `./gradlew :shared:checkKotlinAbi` es el comando que la aplica en cada push:

```mermaid
flowchart TD
    Dump[dump ABI aprobado] --> Check[gradlew shared:checkKotlinAbi]
    NuevaAPI[nueva firma publica] --> Check
    Check -->|coincide| Pasa[CI verde]
    Check -->|difiere sin aprobar| Falla[CI falla explicito]
```

Tu proyecto RutaFlow ilustra el mismo riesgo sin `abiValidation`: si el `SyncEngine` que creas en `shared/src/commonMain/kotlin/com/academia/kmp/SyncEngine.kt` cambiara el orden de los parámetros de `drain()` sin que ningún check lo detecte, un consumidor Android que todavía no recompiló contra la nueva versión podría enlazar en runtime contra una firma distinta a la que espera. **Cuándo no conviene** activar `abiValidation` desde el primer commit: en un módulo compartido que todavía no tiene ningún consumidor externo publicado (solo se consume por fuente, dentro del mismo build), el dump de API es puro overhead de mantenimiento sin ningún consumidor al que proteger — conviene activarlo recién cuando el artefacto se publica como dependencia binaria real, no antes.

#### Conceptos clave
- **ABI (Application Binary Interface):** Contrato binario de firmas de clases, métodos y campos que permite enlazar código ya compilado sin recompilar al consumidor.
- **API dump:** Archivo de texto versionado en el repositorio que registra exactamente todas las declaraciones públicas del módulo para que CI detecte cambios no aprobados.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```kotlin
kotlin {
    @OptIn(org.jetbrains.kotlin.gradle.dsl.abi.ExperimentalAbiValidation::class)
    abiValidation()
}
```

```text
API source -> updateKotlinAbi/checkKotlinAbi -> ABI/KLib
                          `-> consumer compile Android + Swift
schemas N-2 -> migraciones -> datos actuales
tag inmutable -> Maven targets + XCFramework -> apps de prueba -> publicar
```

```bash
mkdir -p ejemplo-abi/src/commonMain/kotlin/academia && cd ejemplo-abi
```

```kotlin
rootProject.name = "ejemplo-abi"
```

```kotlin
plugins {
    kotlin("multiplatform") version "2.4.21"
}

repositories {
    mavenCentral()
}

kotlin {
    jvm()
    @OptIn(org.jetbrains.kotlin.gradle.dsl.abi.ExperimentalAbiValidation::class)
    abiValidation()
}
```

**Trampa común:** Ejecutar `updateKotlinAbi` mecánicamente cada vez que falla `checkKotlinAbi` sin revisar el diff del archivo dump en el Pull Request. Aprobar un cambio de firma en una `data class` pública (que altera `copy` y `componentN`) rompe la compatibilidad binaria de consumidores que todavía no recompilaron.

#### Ejercicio verificable 3
¿Por qué agregar una nueva propiedad a una `data class` pública en `shared` rompe la compatibilidad binaria aunque se le asigne un valor por defecto, y cómo ayuda `checkKotlinAbi` a detectarlo antes de publicar?

**Respuesta esperada:** Porque el compilador de Kotlin cambia la firma del constructor primario y los métodos generados `copy` y `componentN` de la `data class`, rompiendo consumidores ya compilados; `checkKotlinAbi` compara la firma actual contra el dump ABI aprobado y hace fallar CI de forma explícita antes del release.

</details>

### Tema 4: Un fallo compartido necesita símbolos y contexto de ambas plataformas · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Inyectar una interfaz de diagnóstico multiplataforma (`Diagnostics` y `DiagnosticEvent`) en `commonMain` para emitir eventos estructurados sin acoplar el dominio a un SDK concreto de telemetría.
- Correlacionar un mismo fallo compartido en producción usando stack traces simbolizados con archivos `mapping` (Android) y `dSYM` (iOS) asociados al mismo *build ID*.
- Evaluar métricas segmentadas por versión de SDK, app y sistema operativo para decidir si promover, detener o aplicar un *forward fix* en despliegues independientes.

**Problema real:** Tras publicar una versión de `shared`, aumenta la tasa de fallos de sincronización en iOS, pero los reportes llegan con direcciones de memoria sin simbolizar (`0x0000000104a2b...`) porque el pipeline no archivó los archivos `dSYM` del framework Kotlin/Native, y el código compartido no registra eventos estructurados ni `build ID`. El equipo no puede distinguir si el fallo es exclusivo de iOS o una regresión en `commonMain`.

**Modelo mental:** La observabilidad en KMP une dos mitades: telemetría estructurada emitida desde `commonMain` detrás de una interfaz inyectada (`Diagnostics`) y simbolización nativa específica de cada plataforma (`mapping.txt` de R8/ProGuard en Android y `dSYM` en iOS) etiquetada con el mismo *build ID*. Solo cruzando ambas señales se identifica rápido si una caída nace en código común o en un adaptador nativo.

#### Conceptos clave
- **`dSYM` (Debug Symbols):** Paquete de símbolos de depuración generado al compilar binarios Apple/Kotlin/Native que traduce direcciones de memoria en nombres de funciones y líneas legibles.
- **Archivo `mapping` (R8/ProGuard):** Mapa de desofuscación de Android necesario para reconstruir stack traces legibles de código Kotlin minificado en builds de release.
- **Forward fix:** Publicación rápida de una nueva versión correctiva hacia adelante en lugar de revertir binarios móviles ya distribuidos en las tiendas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```kotlin
public interface Diagnostics {
    public fun record(
        event: DiagnosticEvent,
        attributes: Map<String, String> = emptyMap(),
    )
}

public enum class DiagnosticEvent { SYNC_STARTED, SYNC_CONFLICT, SYNC_FAILED }
```

```text
common failure -> Android stack + mapping --\
               -> iOS stack + dSYM --------> build ID -> causa compartida
SDK release -> compatibility window -> Android/iOS rollouts independientes
metrics por sdk/app/OS -> promover | detener | forward fix
```

```kotlin
public interface Diagnostics {
    public fun record(
        event: DiagnosticEvent,
        attributes: Map<String, String> = emptyMap(),
    )
}

public enum class DiagnosticEvent { SYNC_STARTED, SYNC_CONFLICT, SYNC_FAILED }
```

```bash
./gradlew :shared:allTests
```

**Trampa común:** Registrar datos personales (PII como correos, teléfonos o tokens) dentro de `attributes: Map<String, String>` o no subir los archivos `dSYM` y `mapping.txt` en cada build de CI. Lo primero expone información sensible en plataformas de crash reporting; lo segundo deja los crashes de producción ilegibles e imposibles de depurar.

#### Ejercicio verificable 4
¿Qué dos artefactos de simbolización distintos debes archivar por cada release de `shared` para poder leer el stack trace de un mismo crash ocurrido en `commonMain` tanto en Android como en iOS?

**Respuesta esperada:** El archivo `mapping` (de R8/ProGuard) para simbolizar los stack traces de Android y los paquetes `dSYM` generados para el framework de Kotlin/Native para simbolizar los stack traces de iOS, ambos correlacionados por el mismo `build ID`.

</details>

#### Matriz de verificación multiplataforma (Kotlin 2.x)

Valida que el núcleo compartido compila y ejecuta sus pruebas en cada target soportado sin introducir dependencias específicas de UI ni fugas de recursos nativos:

```bash
./gradlew :shared:jvmTest :shared:iosSimulatorArm64Test --info
./gradlew :shared:assembleXCFramework
```

#### Checklist del SDK compartido estable y operable

1. **Frontera mínima:** solo dominio, contratos serializables y casos de uso viven en `commonMain`; el acceso a almacenamiento seguro, sockets y ciclos de vida permanece detrás de interfaces `expect`/`actual` o puertos inyectados.
2. **Recursos externos cerrados:** todo cliente HTTP, base de datos SQLDelight o flujo `CoroutineScope` expone un método explícito de cierre (`close()` / `cancel()`) probado bajo rotación o baja de memoria.
3. **Compatibilidad binaria y diagnósticos:** se validan cambios de API pública con compatibilidad binaria y símbolos (`dSYM`/mapping) archivados por versión antes de publicar el `.xcframework` y el artefacto `.aar`.

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **La mejor frontera compartida es deliberadamente pequeña**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **KMP en producción — fronteras, compatibilidad y observabilidad** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Se duplica lógica de validación de negocio en `androidMain` e `iosMain` en lugar de centralizarla y testearla en `commonMain`.

#### Procedimiento recomendado antes de programar (KMP en producción — fronteras, compatibilidad y observabilidad)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **KMP en producción — fronteras, compatibilidad y observabilidad** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **KMP en producción — fronteras, compatibilidad y observabilidad** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La observabilidad correlaciona métricas (series temporales agregadas para SLIs/SLOs), logs estructurados (JSON con `trace_id`) y trazas distribuidas para localizar cuellos de botella en microservicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica que la métrica o traza aparezca etiquetada correctamente sin explosión de cardinalidad.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **KMP en producción — fronteras, compatibilidad y observabilidad** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **KMP en producción — fronteras, compatibilidad y observabilidad** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Kotlin Multiplatform (KMP), la lógica de dominio, red (`Ktor`) y estado viven en `commonMain`, mientras que las APIs específicas de plataforma se abstraen con `expect`/`actual` o interfaces inyectadas.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica que `commonTest` pase de forma independiente y que las implementaciones Android/iOS respeten el mismo contrato.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **KMP en producción — fronteras, compatibilidad y observabilidad** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **KMP en producción — fronteras, compatibilidad y observabilidad** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La observabilidad correlaciona métricas (series temporales agregadas para SLIs/SLOs), logs estructurados (JSON con `trace_id`) y trazas distribuidas para localizar cuellos de botella en microservicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica que la métrica o traza aparezca etiquetada correctamente sin explosión de cardinalidad.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 7](/curso/kotlin-multiplatform/7) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 9](/curso/kotlin-multiplatform/9).
