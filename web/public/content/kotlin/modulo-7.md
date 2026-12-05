# Módulo 7: Coroutines, `Flow`, DSLs con receptores y testing avanzado

> **Tu punto de partida real:** Llegaste al nivel experto de Kotlin puro. Aquí dominas flujos de datos asíncronos con `Flow` y `StateFlow`, construyes DSLs expresivos y seguros en compilación usando lambdas con receptor y `@DslMarker`, y escribes pruebas unitarias de coroutines y `Flow` 100 % deterministas en milisegundos con `runTest`.

> **De dónde venimos:** En el [Módulo 6: Coroutines y concurrencia](/curso/kotlin/6) cerraste *Motor concurrente en Kotlin con async/await estructurado, Dispatchers correctos y sincronización con Mutex*. Ahora abres `~/labs/kotlin/m7` dentro del proyecto **Núcleo de reglas en Kotlin** para dar el siguiente paso lógico: **Coroutines, Flow, DSLs con receptores y testing avanzado**.

## Aprende construyendo

### Tema 1: Flujos reactivos fríos y calientes: `Flow`, operadores, `StateFlow` y `SharedFlow` · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir una llamada `suspend` (devuelve **1 valor**) de un **`Flow<T>`** (emite **múltiples valores asíncronos en el tiempo**);
- diferenciar **flujos fríos (`flow { ... }`)** de **flujos calientes (`StateFlow`, `SharedFlow`)**;
- transformar y proteger flujos con operadores declarativos (`map`, `filter`, `catch`, `flowOn`).

> **Antes de seguir:** Una `List<T>` tiene todos sus elementos listos en memoria a la vez; una función `suspend` devuelve un único valor en el futuro. **`Flow<T>`** es el puente entre ambos mundos: un flujo asíncrono secuencial de cero, uno o infinitos valores emitidos a lo largo del tiempo.

> **Problema real:** Necesitas transmitir actualizaciones de progreso, eventos de un socket o lecturas de sensores de manera continua, pero al intentar modelarlo con `suspend fun leer(): List<Evento>` tienes que esperar a que terminen todos antes de ver el primero; además, al usar un `Flow` frío para estado compartido, cada nuevo suscriptor vuelve a ejecutar toda la petición de red desde cero.

> **Modelo mental:** Un **`Flow` frío (`flow { emit(...) }`)** es como ver una película en streaming bajo demanda: la emisión **no arranca** hasta que alguien pulsa *Play* llamando a **`.collect { ... }`**, y si dos espectadores pulsan *Play*, cada uno recibe su propia reproducción independiente desde el principio. Un **`StateFlow` (flujo caliente)** es un televisor encendido en vivo mostrando siempre el **último estado actual (`.value`)**: sigue vivo haya o no espectadores, y quien se sienta a mirar recibe al instante la imagen actual más todos los cambios posteriores sin repetir valores idénticos (*conflated*).

#### Cómo funciona

```mermaid
flowchart LR
  Cold["Flow frío: flow { emit(1); delay(100); emit(2) }"] -->|"Solo corre al llamar .collect"| Op["map / filter / catch / flowOn(Dispatchers.IO)"]
  Op --> Col["Consumidor A y B (ejecuciones independientes)"]
  Hot["MutableStateFlow(inicial) -> asStateFlow()"] -->|"Siempre tiene .value actual"| Subs["Múltiples observadores comparten mismo estado"]
```

1. **Inmutable hacia afuera (`asStateFlow`):** En una clase que gestiona estado, mantén `private val _estado = MutableStateFlow(Inicial)` y expón públicamente `val estado: StateFlow<Estado> = _estado.asStateFlow()`.
2. **Manejo de errores y contexto:** Nunca envuelvas `emit()` dentro de un `try/catch` si luego quieres que el operador `.catch { e -> emit(respaldo) }` capture fallos aguas arriba; además, cambia el dispatcher del productor limpiamente con `.flowOn(Dispatchers.IO)` (afecta únicamente hacia arriba del operador, nunca al `collect` de abajo).
3. **`StateFlow` vs `SharedFlow`:** Usa `StateFlow` para **estado** actual persistente (siempre requiere valor inicial y omite duplicados consecutivos); usa `SharedFlow` para **eventos únicos** (como alertas o logs puntuales) sin estado inicial obligatorio.

#### Glosario del tema
- **Flow frío vs caliente:** Un `Flow` frío inicia su código productor desde cero por cada `collect`; un flujo caliente (`StateFlow`/`SharedFlow`) existe independientemente de sus recolectores y comparte emisiones entre todos ellos.
- **`flowOn`:** Operador que cambia el `CoroutineDispatcher` donde se ejecutan el productor `flow { ... }` y los operadores colocados **encima** de él.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Núcleo de reglas en Kotlin** · Carpeta `~/labs/kotlin/m7` · Archivo/entorno `Main.kt` · Estado previo: arrancas limpio en `~/labs/kotlin/m7` tras completar la preparación inicial del capítulo · Ejecución: `kotlinc Main.kt -include-runtime -d app.jar && java -jar app.jar`.

Crea un productor frío `Flow<Int>` con operadores `filter`, `map`, `catch` y `flowOn(Dispatchers.Default)`, y acompáñalo de un `MutableStateFlow` seguro para estado compartido:

```kotlin
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.flow.filter
import kotlinx.coroutines.flow.flow
import kotlinx.coroutines.flow.flowOn
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.toList
import kotlinx.coroutines.runBlocking

fun lecturasSensor(): Flow<Int> = flow {
    for (v in listOf(10, 25, 40, -1)) {
        delay(20)
        if (v < 0) error("Lectura corrupta: $v")
        emit(v)
    }
}.flowOn(Dispatchers.Default)

fun main() = runBlocking {
    val procesadas = lecturasSensor()
        .filter { it >= 20 }
        .map { "Alerta: ${it}°C" }
        .catch { e -> emit("Recuperado (${e.message})") }
        .toList()
    println(procesadas)

    val _estado = MutableStateFlow("INICIANDO")
    val estado = _estado.asStateFlow()
    _estado.value = "LISTO"
    println("Estado actual: ${estado.value}")
}
```

> **Salida esperada:** Imprime `[Alerta: 25°C, Alerta: 40°C, Recuperado (Lectura corrupta: -1)]` y `Estado actual: LISTO`.

> **Trampa común:** Llamar `withContext(Dispatchers.IO)` manualmente dentro del bloque `flow { withContext(...) { emit(x) } }`: `Flow` prohíbe cambiar de contexto al emitir (`Flow invariant is violated`) para preservar seguridad de contexto; usa siempre el operador `.flowOn(Dispatchers.IO)` por fuera.

> **Si algo falla:**
> - **El `StateFlow` no notificó una actualización aunque asignaste `_estado.value = nuevo`:** `StateFlow` compara por igualdad estructural (`equals`) y descarta valores idénticos al actual; si modificaste una lista mutable in-place sin crear una copia nueva (`copy`), nunca emitirá. Usa siempre objetos inmutables (`data class` / `List`).

> **Dudas frecuentes:**
> - *¿Cómo recojo solo el primer valor emitido por un `Flow` sin dejar un bucle infinito abierto?* Usa la función terminal `.first()` (o `.first { condicion }`), que cancela automáticamente el productor en cuanto recibe el primer elemento que cumple.

#### Ejercicio verificable 1
Si necesitas cambiar el `Dispatcher` en el que corre el bloque productor `flow { ... }` sin romper las invariantes de contexto de `Flow`, ¿qué operador debes encadenar en lugar de usar `withContext` adentro?

**Respuesta esperada:** flowOn
</details>

### Tema 2: DSLs expresivos con lambdas con receptor y protección `@DslMarker` · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- diseñar constructores declarativos tipados (*Domain-Specific Languages*) usando **lambdas con receptor (`T.() -> Unit`)**;
- anidar bloques limpios (por ejemplo `servidor { ruta("/api") { ... } }`) sin perder seguridad de tipos;
- impedir errores de alcance entre bloques padres e hijos mediante **`@DslMarker`**.

> **Antes de seguir:** Herramientas populares como Gradle Kotlin DSL (`dependencies { ... }`), Ktor (`routing { get("/") { ... } }`) y `kotlinx.html` no son extensiones mágicas del compilador: están construidas 100 % con características normales de Kotlin llamadas **lambdas con receptor**.

> **Problema real:** Construyes un DSL anidado `pipeline { etapa("build") { ... } }`. Sin protección, dentro de `etapa("build") { ... }` el compilador permite accidentalmente llamar métodos pertenecientes al `pipeline` exterior (por ejemplo abrir una segunda `etapa("deploy")` anidada ilegalmente dentro de la primera etapa).

> **Modelo mental:** Una lambda normal `() -> Unit` es un bloque de código suelto. Una **lambda con receptor (`Config.() -> Unit`)** es un bloque de código que corre **"sentado dentro" de una instancia de `Config`**, por lo que `this` apunta automáticamente a ese objeto y puedes llamar sus métodos directos sin prefijo (`puerto = 8080`, `ruta("/salud")`). Al decorar las clases constructoras con una anotación marcada **`@DslMarker`**, el compilador levanta una cerca alrededor de cada nivel: dentro del bloque hijo solo ves los métodos del hijo (acceso al receptor padre queda bloqueado implícitamente salvo `this@Padre`).

#### Cómo funciona

```mermaid
flowchart LR
  Def["fun servidor(block: ServidorBuilder.() -> Unit)"] -->|"Instancia b = ServidorBuilder().apply(block)"| Outer["this = ServidorBuilder"]
  Outer -->|"ruta('/health') { ... }"| Inner["this = RutaBuilder (@DslMarker bloquea métodos del padre)"]
```

1. **Lambda con receptor (`T.() -> Unit`):** La función constructora crea el builder, ejecuta `builder.apply(block)` y devuelve el objeto inmutable resultante (`builder.build()`).
2. **`@DslMarker`:** Defines `@DslMarker annotation class MiDsl` y aplicas `@MiDsl` sobre tus clases builder padre e hija. Al instante el compilador prohíbe invocar funciones del receptor externo por accidente dentro del bloque interno.
3. **Builders inmutables al salir:** Aunque el builder interno use `var` o listas mutables mientras se configura dentro del bloque, el método `.build()` devuelve finalmente `data class` completamente inmutables.

#### Glosario del tema
- **Lambda con receptor (`T.() -> R`):** Tipo función en Kotlin que vincula un objeto receptor de tipo `T` como `this` implícito dentro del cuerpo de la lambda.
- **`@DslMarker`:** Meta-anotación de Kotlin que restringe la resolución implícita de `this` en DSLs anidados para evitar llamadas accidentales a receptores exteriores.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Núcleo de reglas en Kotlin** · Carpeta `~/labs/kotlin/m7` · Archivo/entorno `kotlinx.html` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/kotlin/m7` · Ejecución: `kotlinc kotlinx.html -include-runtime -d app.jar && java -jar app.jar`.

Construye un mini-DSL seguro para definir un servidor HTTP declarativo en Kotlin puro protegido con `@DslMarker`:

```kotlin
@DslMarker
annotation class ServidorDsl

data class Ruta(val path: String, val metodo: String)
data class ConfigHttp(val puerto: Int, val rutas: List<Ruta>)

@ServidorDsl
class RutaBuilder(private val path: String) {
    var metodo: String = "GET"
    fun build(): Ruta = Ruta(path, metodo)
}

@ServidorDsl
class ServidorBuilder {
    var puerto: Int = 8080
    private val rutas = mutableListOf<Ruta>()

    fun ruta(path: String, config: RutaBuilder.() -> Unit = {}) {
        rutas += RutaBuilder(path).apply(config).build()
    }

    fun build(): ConfigHttp = ConfigHttp(puerto, rutas.toList())
}

fun servidorHttp(config: ServidorBuilder.() -> Unit): ConfigHttp =
    ServidorBuilder().apply(config).build()

fun main() {
    val cfg = servidorHttp {
        puerto = 9000
        ruta("/salud")
        ruta("/ordenes") {
            metodo = "POST"
            // Gracias a @DslMarker, llamar aquí 'ruta("/otra")' da error de compilación!
        }
    }
    println(cfg)
}
```

> **Salida esperada:** Imprime `ConfigHttp(puerto=9000, rutas=[Ruta(path=/salud, metodo=GET), Ruta(path=/ordenes, metodo=POST)])`, impidiendo en tiempo de compilación cualquier intento de anidar `ruta(...)` dentro de otro bloque `ruta(...)`.

> **Trampa común:** Devolver el mismo objeto mutable `Builder` al usuario en lugar de llamar a `.build()`: si devuelves un tipo mutable, alguien puede modificar la configuración después de haber arrancado el servidor. Separa siempre la clase `Builder` (mutable, corta vida) del modelo resultante inmutable (`ConfigHttp`).

> **Si algo falla:**
> - **`'fun ruta(...)' can't be called in this context by implicit receiver`:** ¡Es `@DslMarker` protegiéndote! Si alguna vez necesitas de forma intencional llamar a un miembro exterior dentro de un DSL marcado, debes calificar explícitamente `this@ServidorBuilder.metodo()`.

> **Dudas frecuentes:**
> - *¿Cómo hacen DSLs como Gradle o Ktor para permitir bloques sin llaves opcionales o con sintaxis tipo `10.segundos`?* Combinando lambdas con receptor, extensiones sobre `Int`/`Duration` (`val Int.segundos`) e `operator fun invoke()`.

#### Ejercicio verificable 2
¿Qué meta-anotación de Kotlin debes aplicar a tu anotación personalizada de DSL para impedir que dentro de un bloque hijo se llamen accidentalmente métodos del receptor padre?

**Respuesta esperada:** @DslMarker|DslMarker
</details>

### Tema 3: Testing determinista de coroutines y `Flow` con `runTest` y `StandardTestDispatcher` · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- probar funciones `suspend` con `delay(...)` en **menos de 10 milisegundos** sin esperas reales de reloj mediante **`runTest`**;
- controlar el reloj virtual paso a paso (`advanceTimeBy`, `advanceUntilIdle`) con **`StandardTestDispatcher`**;
- escribir tests confiables y deterministas (*zero flakiness*) sobre flujos `Flow` y `StateFlow`.

> **Antes de seguir:** Probar coroutines usando `runBlocking` con `delay(5000)` reales vuelve lentísima tu suite de CI y causa fallos aleatorios (*flaky tests*) en máquinas cargadas cuando una tarea tarda `52ms` en vez de `50ms`.

> **Problema real:** Tu servicio tiene un algoritmo de reintentos exponenciales que espera 1 s, 2 s y 4 s entre fallos (`delay(7000)` en total), o un `debounce(300)` en un `Flow`. Con `runBlocking`, cada test unitario tarda 7 segundos de reloj real y falla al azar cuando el servidor de CI está ocupado.

> **Modelo mental:** **`runTest`** reemplaza el reloj físico del muro por un **reloj virtual controlado por el test**. Cuando el código bajo prueba encuentra un `delay(5_000)` dentro de un **`StandardTestDispatcher`**, el test **no espera 5 segundos reales**: simplemente adelanta su reloj virtual `+5000 ms` al instante en memoria y ejecuta las coroutines programadas exactamente en ese orden cronológico determinista.

#### Cómo funciona

```mermaid
flowchart LR
  Test["runTest { ... } (Reloj virtual t=0ms)"] -->|"Código llama delay(5000)"| Pause["Coroutine en cola para t=5000ms"]
  Pause -->|"advanceTimeBy(5000) / auto-skip al final"| Run["Ejecuta al instante en <1ms real"]
```

1. **Salto automático de `delay`:** `runTest` avanza automáticamente el reloj virtual sobre llamadas `delay` cuando las coroutines están dentro de su `TestScope`, haciendo que un test con 10 segundos de backoff tarde `2 ms` reales.
2. **Inyección de `Dispatcher`:** Nunca escribas `Dispatchers.IO` o `Dispatchers.Default` clavado (*hardcoded*) dentro de tus clases si vas a testearlas con reloj virtual: recíbelo por constructor (`dispatcher: CoroutineDispatcher = Dispatchers.Default`) para inyectar `StandardTestDispatcher(testScheduler)` en los tests.
3. **Testing de `Flow`:** Para recolectar un `Flow` finito basta `.toList()`; para flujos infinitos o `StateFlow` usa `backgroundScope.launch { flujo.toList(lista) }` o la librería estándar **Turbine** (`flujo.test { assertEquals(..., awaitItem()) }`) evitando colgar `runTest` esperando que termine un flujo caliente infinito.

#### Glosario del tema
- **`runTest`:** Constructor de pruebas de `kotlinx-coroutines-test` que ejecuta pruebas `suspend` usando un reloj virtual (`TestCoroutineScheduler`) saltándose tiempos muertos de `delay`.
- **`StandardTestDispatcher`:** Dispatcher de pruebas que encola nuevas coroutines en el scheduler virtual sin ejecutarlas inmediatamente hasta que el test ceda o avance el tiempo (`runCurrent`, `advanceUntilIdle`), garantizando orden 100 % determinista.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Núcleo de reglas en Kotlin** · Carpeta `~/labs/kotlin/m7` · Archivo/entorno `Main.kt` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/kotlin/m7` · Ejecución: `kotlinc Main.kt -include-runtime -d app.jar && java -jar app.jar`.

Escribe una clase de reintentos con `CoroutineDispatcher` inyectable y su test determinista usando `runTest` y `StandardTestDispatcher` (dependencia `org.jetbrains.kotlinx:kotlinx-coroutines-test`):

```kotlin
import kotlinx.coroutines.CoroutineDispatcher
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.test.StandardTestDispatcher
import kotlinx.coroutines.test.advanceTimeBy
import kotlinx.coroutines.test.runCurrent
import kotlinx.coroutines.test.runTest
import kotlinx.coroutines.withContext
import kotlin.test.Test
import kotlin.test.assertEquals

class ServicioConRetardo(
    private val dispatcher: CoroutineDispatcher = Dispatchers.Default
) {
    suspend fun calcularTrasEspera(): Int = withContext(dispatcher) {
        delay(5_000) // 5 segundos reales en producción, 0 ms en test virtual
        42
    }
}

class ServicioConRetardoTest {
    @Test
    fun `completa calculo tras 5 segundos virtuales sin esperar reloj real`() = runTest {
        val testDispatcher = StandardTestDispatcher(testScheduler)
        val servicio = ServicioConRetardo(testDispatcher)

        var resultado: Int? = null
        launch { resultado = servicio.calcularTrasEspera() }

        advanceTimeBy(4_999)
        runCurrent()
        assertEquals(null, resultado) // Aún no pasaron los 5000ms virtuales

        advanceTimeBy(1)
        runCurrent()
        assertEquals(42, resultado) // Completa exactamente en el milisegundo 5000
    }
}
```

> **Salida esperada:** Al ejecutar `./gradlew test`, la prueba verifica con precisión de milisegundo que a los `4.999 ms` todavía no terminó y al llegar a `5.000 ms` devuelve `42`, completándose en apenas unos pocos milisegundos de tiempo real.

> **Trampa común:** Colectar un `StateFlow` infinito directamente con `launch { stateFlow.collect { ... } }` dentro del cuerpo principal de `runTest`: como `StateFlow` nunca completa por sí solo, `runTest` esperará indefinidamente y fallará por timeout tras 10-60 s! Lanza recolectores de flujos infinitos dentro de **`backgroundScope.launch { ... }`** (que se cancela automáticamente al acabar el test), o usa `stateFlow.take(2).toList()`.

> **Si algo falla:**
> - **`After waiting for 10s, the test coroutine is not completing`:** Tenías un `Flow` caliente infinito corriendo en `launch` normal o un `Dispatchers.IO` real hardcodeado en lugar del `testDispatcher` inyectado.
> - **Tu assertion corrió antes de que avanzara el `launch`:** Con `StandardTestDispatcher`, los `launch` quedan en cola hasta que llamas `runCurrent()` o `advanceUntilIdle()`.

> **Dudas frecuentes:**
> - *¿Qué diferencia hay entre `StandardTestDispatcher` y `UnconfinedTestDispatcher`?* `StandardTestDispatcher` encola cada coroutine explícitamente dándote control total sobre cada estado intermedio; `UnconfinedTestDispatcher` ejecuta eager inmediatamente hasta el primer `delay` (útil en tests simples de estado, aunque menos fiel para verificar estados intermedios).

#### Ejercicio verificable 3
Si dentro de un test con `runTest` lanzas un colector sobre un `StateFlow` infinito (que nunca cierra), ¿en qué scope secundario integrado en `runTest` debes lanzarlo para que no bloquee la finalización del test?

**Respuesta esperada:** backgroundScope|backgroundScope.launch
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra tu ruta de Kotlin puro integrando las tres piezas avanzadas en un mini-proyecto Gradle:
1. Modela un flujo de métricas `Flow<Metrica>` transformado con `filter`/`map` y protegido con `.catch`, más un `StateFlow` inmutable expuesto con `.asStateFlow()`.
2. Diseña un DSL declarativo `monitoreo { umbral("cpu") { maximo = 85 } }` usando lambdas con receptor y `@DslMarker`.
3. Escribe una prueba en `src/test/kotlin` usando `runTest` + `StandardTestDispatcher` que valide la evolución exacta de tus métricas virtuales en menos de 100 ms reales.

> **Hacia dónde vamos:** ¡Ruta completada de cero a experto! Con *Módulo completo con Flow reactivo, DSL seguro con @DslMarker y suite de tests determinista con runTest* cierras el proyecto integral **Núcleo de reglas en Kotlin** en `~/labs/kotlin`, listo para demostrarlo con pruebas reproducibles y portafolio profesional.
