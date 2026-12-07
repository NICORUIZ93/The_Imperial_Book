# Módulo 6: Testing multiplataforma

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Testing multiplataforma**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **kotlin.test en commonTest**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Testing multiplataforma**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Kotlin Multiplatform (KMP) comparte lógica de negocio, dominio, red y persistencia en `commonMain` compilando nativamente hacia JVM/Android y LLVM/iOS (sin puentes JS ni emulación de UI). Las dependencias específicas de plataforma se aíslan tras interfaces o mecanismos `expect`/`actual`, preservando UI 100% nativa en cada sistema. En este módulo aplicas exactamente ese principio al trabajar con **Testing multiplataforma**.

**Ficha conceptual (las 5 preguntas clave para Testing multiplataforma):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Testing multiplataforma** dentro de `kotlin-multiplatform`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Testing multiplataforma** en proyectos de kotlin multiplatform. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `kotlin-multiplatform`. |
| **Por qué se aplica aquí** | Porque dominar **Testing multiplataforma** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Testing multiplataforma**. |


### Tema 1: kotlin.test en commonTest · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Escribir pruebas unitarias en `commonTest` usando `kotlin.test` (`@Test`, `assertEquals`) para verificar casos de uso compartidos como `ObtenerTareasPendientesUseCase`.
- Ejecutar una misma suite de pruebas contra los targets Android/JVM e iOS sin duplicar aserciones ni lógica de verificación.
- Identificar qué cobertura resuelve `commonTest` y qué pruebas nativas específicas por plataforma siguen siendo necesarias.

**Problema real:** Un equipo mantiene pruebas unitarias separadas en JUnit para Android y XCTest para iOS sobre la misma regla de filtrado de tareas pendientes. Tras un cambio de negocio, actualizan el test de Android pero olvidan el de iOS; el bug llega a producción solo en una plataforma porque no existía una fuente única de verificación en `commonTest`.

**Modelo mental:** `kotlin.test` actúa como una fachada multiplataforma de pruebas: las mismas anotaciones y aserciones escritas una sola vez en `commonTest` se compilan contra JUnit en JVM/Android y contra el runner nativo en Kotlin/Native (iOS). Si la regla de negocio vive en `commonMain`, su verificación debe vivir en `commonTest` para validar ambos runtimes desde un único archivo.

#### LA ANALOGÍA
`kotlin.test` ofrece aserciones (`assertEquals`, `assertTrue`) que se compilan contra la implementación de testing de cada target, permitiendo escribir un único test en `commonTest` que corre de forma nativa en ambas plataformas. La analogía es una única inspección de calidad aplicada automáticamente a dos fábricas que siguen el mismo plano.

**Conceptos clave:** un único test, ejecutado contra ambos targets.

```kotlin
class ObtenerTareasPendientesUseCaseTest {
    @Test
    fun filtraSoloPendientes() = runTest {
        val repoFake = TareaRepositoryFake(listOf(
            Tarea("1", "A", completada = false),
            Tarea("2", "B", completada = true),
        ))
        val resultado = ObtenerTareasPendientesUseCase(repoFake)()
        assertEquals(1, resultado.size)
    }
}
```

Este test, escrito una única vez en el source set `commonTest` (el equivalente de `commonMain` pero para código de pruebas), se compila y ejecuta contra el target Android y contra el target iOS de forma completamente independiente, confirmando que la lógica del caso de uso `ObtenerTareasPendientesUseCase` (Módulo 4) se comporta de forma idéntica en ambas plataformas sin necesidad de duplicar el esfuerzo de escribir y mantener dos suites de pruebas separadas y potencialmente divergentes, una directa consecuencia de que la lógica bajo prueba en sí vive completamente en `commonMain` sin ningún código específico de plataforma que pudiera comportarse de forma distinta entre ambos targets.

Esta capacidad de "escribir una vez, probar en ambas plataformas" es el complemento natural de "escribir una vez, ejecutar en ambas plataformas" (el principio central de KMP estudiado desde el Módulo 3): si la lógica de negocio vive completamente en código compartido, las pruebas de esa lógica también pueden y deben vivir completamente en código compartido, obteniendo automáticamente el mismo beneficio de verificación dual sin trabajo adicional específico por plataforma.

**Analogía:** un test en `commonTest` es como una única inspección de calidad que se aplica automáticamente al producto fabricado en cualquiera de dos fábricas idénticas que siguen exactamente el mismo plano de fabricación, confirmando que ambas fábricas producen resultados consistentes sin necesidad de un inspector distinto y un criterio de evaluación separado para cada fábrica.

**¿Por qué es importante?** Un test escrito una única vez en `commonTest` confirma que la lógica compartida se comporta de forma idéntica en ambas plataformas, sin duplicar el esfuerzo de escribir y mantener suites de pruebas separadas por plataforma.

**Casos de uso reales:**
- Verificar `ObtenerTareasPendientesUseCase` (Módulo 4) una sola vez y confiar en que el resultado es idéntico en Android e iOS.
- Detectar en CI (Módulo 10) si un cambio en `commonMain` rompe la lógica compartida antes de compilar ambas apps completas.
- Cubrir reglas de negocio críticas (cálculo de precios, validaciones) con un único test suite mantenido por un solo equipo.

**Transferencia al proyecto integrador «Núcleo móvil compartido»:** Prueba en commonTest las reglas de confirmación con datos válidos, duplicados e incompletos. Ejecuta los targets disponibles y documenta las pruebas nativas adicionales que commonTest no sustituye.

#### Conceptos clave
- **`commonTest`:** Source set compartido de Kotlin Multiplatform donde residen las pruebas independientes de plataforma que Gradle ejecuta en cada target configurado.
- **`kotlin.test`:** Biblioteca estándar multiplataforma que proporciona `@Test` y aserciones (`assertEquals`, `assertTrue`, `assertFailsWith`) delegando en el framework nativo de cada target.
- **Target de prueba:** Plataforma concreta (por ejemplo, `jvmTest`, `androidUnitTest` o `iosSimulatorArm64Test`) sobre la cual se compila y corre el código de `commonTest`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Objetivo observable
Al finalizar vas a escribir un test en `commonTest` que verifique `ObtenerTareasPendientesUseCase` (Módulo 4) una sola vez y lo ejecutes contra el target Android y el target iOS sin duplicar código. Prerrequisitos: JDK 25 y el Gradle Wrapper del proyecto (módulo 0, «Antes de comenzar»; comprueba con `./gradlew --version`).

#### Implementación paso a paso

Agrega `ObtenerTareasPendientesUseCaseTest` en `shared/src/commonTest/kotlin/` y ejecuta los tests multiplataforma con Gradle:

```bash
./gradlew :shared:allTests
```

> **Trampa común:** Importar `org.junit.Test` o `org.junit.Assert.assertEquals` por autocompletado del IDE dentro de `commonTest`. Esos imports solo existen en JVM/Android y rompen inmediatamente la compilación de los targets nativos de iOS; usa siempre `kotlin.test.Test` y `kotlin.test.assertEquals`.

#### Ejercicio verificable 1
¿Por qué falla la compilación de `:shared:iosSimulatorArm64Test` si un test en `commonTest` importa `org.junit.Test` en lugar de `kotlin.test.Test`, aunque el test pase en Android/JVM?

**Respuesta esperada:** Porque `org.junit.Test` pertenece a la biblioteca JVM de JUnit, que no existe en Kotlin/Native; `kotlin.test.Test` es la abstracción multiplataforma que se mapea al runner correspondiente de cada target (JUnit en JVM y el runner nativo en iOS).

</details>

### Tema 2: Fakes en vez de mocks · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Explicar por qué los frameworks de mocking dinámico basados en bytecode JVM (como Mockito o MockK sobre JVM) no compilan en targets Kotlin/Native.
- Implementar un fake ligero en Kotlin puro (`TareaRepositoryFake`) que cumpla el contrato de la interfaz del repositorio en `commonTest`.
- Validar que los tests basados en fakes compilan y pasan de forma uniforme en todos los targets con `./gradlew :shared:allTests`.

**Problema real:** Un equipo migra tests existentes de Android a `commonTest` manteniendo mocks generados en tiempo de ejecución con Mockito/MockK. En local solo corren `jvmTest` y todo parece verde, pero al activar `compileKotlinIosArm64` en CI el build falla porque Kotlin/Native no soporta generación dinámica de proxies ni reflexión de bytecode JVM.

**Modelo mental:** Un *mock* dinámico intercepta llamadas manipulando bytecode o reflexión en tiempo de ejecución (dependiendo de la JVM), mientras que un *fake* es una implementación real y mínima de la interfaz escrita en Kotlin puro (por ejemplo, respaldada por una `List` o `Map` en memoria). Como el fake no depende de ningún runtime externo, compila en JVM, iOS, JS y Wasm sin fricción y prueba comportamiento en lugar de acoplarse a llamadas internas.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    CT[commonTest] --> Fake[TareaRepositoryFake Kotlin puro]
    CT --> Mock[Mock dinamico via bytecode JVM]
    Fake --> AND[Target Android compila]
    Fake --> IOS[Target iOS Kotlin Native compila]
    Mock --> AND
    Mock --> FAIL[compileKotlinIosArm64 falla]
```

1. **Dos estrategias desde `commonTest`:** Al escribir pruebas compartidas puedes inyectar un *fake* escrito en Kotlin puro (`TareaRepositoryFake` respaldado por una lista en memoria) o un *mock* dinámico basado en manipulación de bytecode JVM.
2. **Divergencia en la compilación nativa:** Aunque el *mock* dinámico compila y corre en Android/JVM gracias a reflexión y proxies en runtime, falla en `:shared:compileKotlinIosArm64` porque Kotlin/Native compila AOT a código máquina y no soporta generación dinámica de bytecode.
3. **Portabilidad verificada del fake:** `TareaRepositoryFake` solo usa Kotlin estándar, por lo que compila y se ejecuta de forma idéntica tanto en Android como en iOS sin frameworks de mocking.

#### Conceptos clave
- **Fake:** Implementación funcional simplificada de una interfaz (por ejemplo, en memoria) usada en pruebas para reproducir comportamiento real sin red ni base de datos.
- **Mock dinámico:** Objeto de prueba generado en tiempo de ejecución mediante proxies o instrumentación de bytecode JVM, incompatible con la compilación AOT de Kotlin/Native.
- **Compilación AOT (Ahead-of-Time):** Compilación directa a código máquina nativo usada por Kotlin/Native para iOS, donde no existe generación dinámica de clases en runtime.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```kotlin
class TareaRepositoryFake(private val datos: List<Tarea>) : TareaRepository {
    override suspend fun obtenerTodas() = datos
}
```

```bash
./gradlew :shared:allTests
```

> **Trampa común:** Convertir un fake en una copia compleja del repositorio real con lógica duplicada, o compartir una misma instancia mutable de `TareaRepositoryFake` entre varios `@Test`. Cada test debe instanciar su propio fake con el estado inicial exacto para garantizar aislamiento y determinismo.

#### Ejercicio verificable 2
¿Qué ventaja técnica inmediata tiene reemplazar un mock dinámico de `TareaRepository` por `TareaRepositoryFake` en `commonTest` cuando el proyecto compila para `iosArm64`?

**Respuesta esperada:** `TareaRepositoryFake` es Kotlin puro sin dependencia de reflexión ni generación de bytecode JVM, por lo que compila y se ejecuta sin errores tanto en Android/JVM como en Kotlin/Native (`iosArm64` / `iosSimulatorArm64`), evitando el fallo de compilación de los mocks dinámicos en iOS.

</details>

### Tema 3: runTest para coroutines · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Ejecutar funciones `suspend` dentro de pruebas en `commonTest` usando `runTest` de `kotlinx-coroutines-test`.
- Comprender cómo el reloj de tiempo virtual (*virtual time*) adelanta llamadas a `delay()` sin bloquear el reloj real de la máquina.
- Verificar resultados de lógica asíncrona de forma determinista y rápida en todos los targets con `./gradlew :shared:allTests`.

**Problema real:** Un caso de uso con reintentos exponenciales usa `delay(5_000)` entre intentos. Al probarlo con `runBlocking` en lugar de `runTest`, cada prueba tarda 15 segundos reales, dispara timeouts intermitentes en runners lentos de CI y vuelve inviable ejecutar la suite antes de cada commit.

**Modelo mental:** `runTest` crea un `TestScope` gobernado por un `TestDispatcher` con reloj virtual. Cuando una coroutine se suspende en `delay(5_000)`, el dispatcher no duerme el hilo del sistema operativo: detecta que no hay trabajo pendiente en el instante actual y avanza el reloj virtual instantáneamente hasta el momento en que la coroutine debe reanudarse.

#### CÓMO FUNCIONA
```mermaid
sequenceDiagram
    participant Test as Test runTest
    participant VD as Dispatcher tiempo virtual
    Test->>VD: delay 5000 ms simulados
    VD-->>Test: avanza sin esperar reloj real
    Test->>Test: assertEquals esperado resultado
```

1. **Ejecución sobre reloj sintético:** `runTest` lanza el bloque `suspend` dentro de un `TestScope` respaldado por un `TestDispatcher` que sustituye el reloj del sistema operativo por tiempo virtual.
2. **Salto instantáneo de suspensiones:** Cuando la función bajo prueba alcanza `delay(5_000)`, el scheduler detecta que no hay otras tareas listas en el instante actual y adelanta automáticamente el reloj virtual 5000 ms sin bloquear el hilo real.
3. **Aserciones deterministas y rápidas:** El test reanuda inmediatamente después del `delay` y valida `assertEquals(esperado, resultado)` en milisegundos, eliminando esperas largas y *flakes* por lentitud de CI.

#### Conceptos clave
- **`runTest`:** Constructor de pruebas de `kotlinx-coroutines-test` que ejecuta un bloque `suspend` con tiempo virtual y espera automáticamente a las coroutines hijas lanzadas en su `TestScope`.
- **`TestDispatcher`:** Despachador de coroutines diseñado para pruebas que coordina la ejecución determinista y el avance controlado del tiempo virtual.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```kotlin
@Test
fun pruebaConDelay() = runTest {
    val resultado = funcionConDelay() // el delay() interno se "salta" en tiempo virtual, el test corre instantáneo
    assertEquals(esperado, resultado)
}
```

```kotlin
@Test
fun pruebaConDelay() = runTest {
    val resultado = funcionConDelay() // el delay() interno se "salta" en tiempo virtual
    assertEquals(esperado, resultado)
}
```

```bash
./gradlew :shared:allTests
```

**Trampa común:** Mezclar `withContext(Dispatchers.IO)` o `Dispatchers.Default` hardcodeados dentro del código bajo prueba. Esos dispatchers usan hilos y reloj real fuera del `TestScheduler`, anulando el salto de tiempo virtual de `runTest` y provocando *flakiness*; inyecta siempre el `CoroutineDispatcher` para poder sustituirlo en tests.

#### Ejercicio verificable 3
Si `funcionConDelay()` ejecuta internamente `delay(5_000)` sobre el mismo `CoroutineContext` del llamador, ¿cuánto tiempo real aproximado tarda `pruebaConDelay()` al ejecutarse dentro de `runTest` y por qué?

**Respuesta esperada:** Tarda unos pocos milisegundos (prácticamente instantáneo), porque `runTest` usa un dispatcher de tiempo virtual que adelanta el reloj simulado 5 000 ms sin bloquear ni dormir el hilo real del sistema operativo.

</details>

### Tema 4: Benchmarks multiplataforma con kotlinx-benchmark: medir el mismo código en cada target · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Configurar el plugin `org.jetbrains.kotlinx.benchmark` y `kotlin("plugin.allopen")` para ejecutar el mismo `@Benchmark` en JVM (JMH) y Kotlin/Native (`macosArm64`).
- Diseñar un benchmark reproducible con `@State` y `@Setup` para aislar la preparación de datos de la operación medida.
- Comparar resultados de rendimiento (`ops/s ± error`) entre implementaciones (por ejemplo, `List` frente a `HashSet`) en ambos targets antes de optimizar.

**Problema real:** Un equipo optimiza un algoritmo de búsqueda en `commonMain` basándose únicamente en micro-mediciones caseras con `System.currentTimeMillis()` en JVM. Al desplegar en iOS, la misma rutina resulta más lenta de lo esperado porque Kotlin/Native tiene un modelo de asignación de memoria y GC distinto al JIT de la JVM, y las mediciones manuales omitieron calentamiento (*warmups*) y varianza estadística.

**Modelo mental:** `kotlinx-benchmark` separa el código medido (escrito una vez en `commonMain`) del motor de medición de cada plataforma: en JVM delega en JMH (que gestiona calentamiento del JIT y evita eliminación de código muerto) y en Native genera un binario de benchmark dedicado. Así comparas algoritmos con rigor estadístico (`ops/s ± error`) sobre cada runtime real.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    B["@Benchmark en commonMain"] --> J["jvmBenchmark (JMH)"]
    B --> N["macosArm64Benchmark (Native)"]
    J & N --> R["ops/s ± error"]
    R --> D["comparar implementaciones por target"]
```

1. **Código medido único en `commonMain`:** Escribes los métodos anotados con `@Benchmark` y `@State` una sola vez (con el plugin `allopen` para permitir herencia en JVM) sobre el algoritmo compartido.
2. **Ejecución con el arnés adecuado por target:** `kotlinx-benchmark` compila la misma suite usando JMH en `jvmBenchmark` (con *warmups* para estabilizar el JIT) y un arnés nativo compilado AOT en `macosArm64Benchmark`.
3. **Comparación objetiva por plataforma:** Cada ejecución entrega throughput (`ops/s`) con margen de error estadístico, permitiéndote verificar si una optimización realmente acelera ambos runtimes o solo beneficia a uno.

#### Conceptos clave
- **JMH (Java Microbenchmark Harness):** Motor estándar de benchmarking para la JVM que controla *warmups*, compilación JIT y prevención de optimizaciones falsas (*dead code elimination*).
- **`allopen`:** Plugin del compilador de Kotlin necesario en JVM para que las clases anotadas con `@State` (finales por defecto en Kotlin) sean abiertas y puedan ser extendidas por el código generado por JMH.
- **Warmup (calentamiento):** Iteraciones iniciales descartadas antes de medir para estabilizar cachés, compilación JIT y asignadores de memoria.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```kotlin
plugins {
    id("rutaflow.kmp.library")
    id("org.jetbrains.kotlinx.benchmark") version "0.4.14"
    kotlin("plugin.allopen") version "2.4.21"
}

allOpen { annotation("org.openjdk.jmh.annotations.State") }

kotlin {
    macosArm64()
    sourceSets.commonMain.dependencies { implementation("org.jetbrains.kotlinx:kotlinx-benchmark-runtime:0.4.14") }
}

benchmark {
    targets { register("jvm"); register("macosArm64") }
    configurations.named("main") { warmups = 3; iterations = 5; iterationTime = 1; iterationTimeUnit = "s" }
}
```

```kotlin
package co.rutaflow.bench

import kotlinx.benchmark.*

@State(Scope.Benchmark)
class ParadasBenchmark {
    private lateinit var codigos: List<String>
    private lateinit var buscados: List<String>

    @Setup fun preparar() {
        codigos = List(5_000) { "ENV-$it" }
        buscados = List(500) { "ENV-${it * 7}" }
    }

    @Benchmark fun buscarEnLista(): Int = buscados.count { it in codigos }  // O(n) por búsqueda

    @Benchmark fun buscarEnSet(): Int {
        val conjunto = codigos.toHashSet()                                  // O(1) por búsqueda
        return buscados.count { it in conjunto }
    }
}
```

```bash
./gradlew :shared:jvmBenchmark
./gradlew :shared:macosArm64Benchmark   # en una Mac con chip Apple
```

```text
Benchmark                            Mode  Cnt      Score     Error  Units
ParadasBenchmark.buscarEnLista      thrpt    5     ~260   ±   10  ops/s
ParadasBenchmark.buscarEnSet        thrpt    5   ~3 900   ±  120  ops/s
(las cifras dependen de la máquina; buscarEnSet debe ganar por un orden de magnitud en los dos targets)
```

**Trampa común:** No devolver el resultado calculado desde una función `@Benchmark` (por ejemplo, calcular `buscados.count { ... }` y descartarlo). El compilador JIT o LLVM puede eliminar todo el bucle como código muerto (*dead code elimination*), reportando cifras artificialmente altas que no miden nada real.

#### Ejercicio verificable 4
¿Por qué es obligatorio configurar el plugin `kotlin("plugin.allopen")` con `allOpen { annotation("org.openjdk.jmh.annotations.State") }` en el target JVM de `ParadasBenchmark`?

**Respuesta esperada:** Porque en Kotlin todas las clases son `final` por defecto, pero JMH necesita generar subclases de las clases anotadas con `@State` para ejecutar el harness en JVM; sin `allopen`, la generación de código de JMH falla al compilar `jvmBenchmark`.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **kotlin.test en commonTest**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Testing multiplataforma** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Código en `commonMain` intenta importar `java.util.Date` o `Foundation.NSDate` directamente rompiendo la compilación multiplataforma. ¿Cómo se abstrae con `expect`/`actual`?

#### Procedimiento recomendado antes de programar (Testing multiplataforma)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Testing multiplataforma** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Testing multiplataforma** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Testing multiplataforma** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Testing multiplataforma** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Kotlin Multiplatform (KMP), la lógica de dominio, red (`Ktor`) y estado viven en `commonMain`, mientras que las APIs específicas de plataforma se abstraen con `expect`/`actual` o interfaces inyectadas.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica que `commonTest` pase de forma independiente y que las implementaciones Android/iOS respeten el mismo contrato.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Testing multiplataforma** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Testing multiplataforma** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 5](/curso/kotlin-multiplatform/5) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 7](/curso/kotlin-multiplatform/7).
