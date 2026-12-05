# Módulo 3: Coroutines y Flow

Cada tema se practica por separado con su propia repetición progresiva y su propio reto de memoria — suspend functions, Flow/StateFlow/SharedFlow, manejo de errores con Mutex, y Dispatchers son los cuatro pilares de la concurrencia en Kotlin que vas a reutilizar en Android, iOS y backend compartido.


## Aprende construyendo


### Tema 1: suspend functions y concurrencia estructurada · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Combinar múltiples funciones `suspend` en paralelo dentro de un bloque `coroutineScope` usando `async` y `await`.
- Explicar cómo la concurrencia estructurada propaga la cancelación desde el scope padre hacia todas sus coroutines hijas.
- Comprobar paralelismo real en `commonTest` usando `runTest` y la propiedad `currentTime` del reloj virtual.

> **Problema real:** Una app multiplataforma carga el perfil de usuario y su historial de pedidos en dos peticiones independientes de 200 ms cada una. Al escribirlas una tras otra sin `async`, cada pantalla tarda 400 ms; además, si el usuario navega hacia atrás mientras cargan y las tareas se lanzaron fuera de un scope estructurado, las peticiones siguen abiertas desperdiciando batería y datos.

> **Modelo mental:** En **concurrencia estructurada**, las coroutines forman un árbol de propiedad: `coroutineScope { ... }` crea un nodo padre que **espera** a que terminen todas las hijas (`async`) y **cancela en cascada** a todo el subárbol si el padre se cancela o alguna hija lanza una excepción. Así nunca quedan tareas huérfanas.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  A[coroutineScope] --> B["async obtenerUsuario()"]
  A --> C["async obtenerPedidos()"]
  B --> D[ambas en paralelo]
  C --> D
  A -->|cancelado| E[cancela B y C en cascada]
```

Dentro de `coroutineScope { ... }`, lanzar `async { obtenerUsuario() }` y `async { obtenerPedidos() }` inicia ambas funciones `suspend` en paralelo y devuelve dos `Deferred` que se combinan con `.await()`. En vez de sumar 200 ms + 200 ms secuenciales, la pantalla termina en **200 ms** (medible con `currentTime` en `runTest`). Si el scope padre se cancela —como al cerrar la pantalla— o una hija falla, la **concurrencia estructurada** cancela en cascada a ambas coroutines, evitando fugas de batería y tareas huérfanas de `GlobalScope`.

#### Glosario del tema

- **Concurrencia estructurada:** Principio que vincula el ciclo de vida de cada coroutine al ámbito (`CoroutineScope`) en el que fue lanzada, evitando fugas de recursos y propagando errores y cancelaciones.
- **`async` y `Deferred<T>`:** Constructor de coroutine que inicia un cálculo concurrente y devuelve un `Deferred<T>` cuyo resultado se obtiene suspendiendo con `.await()`.
- **`currentTime` (en `runTest`):** Reloj virtual de `kotlinx-coroutines-test` que avanza automáticamente en los `delay` sin esperar tiempo real de pared, permitiendo verificar si dos tareas corrieron en paralelo o en secuencia.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```kotlin
suspend fun cargarPantalla() = coroutineScope {
    val usuario = async { obtenerUsuario() }
    val pedidos = async { obtenerPedidos() }
    PantallaDatos(usuario.await(), pedidos.await())
}
```

```kotlin
package com.academia.kmp

import kotlinx.coroutines.*

suspend fun obtenerUsuario(): String { delay(200); return "Ana" }
suspend fun obtenerPedidos(): List<String> { delay(200); return listOf("pedido1", "pedido2") }

suspend fun cargarPantalla() = coroutineScope {
    val usuario = async { obtenerUsuario() }
    val pedidos = async { obtenerPedidos() }
    Pair(usuario.await(), pedidos.await()) // ambas corren en PARALELO, no secuencial
}
```

```bash
# compila el módulo compartido del proyecto academia-kmp (Paso 0 del módulo 0)
cd academia-kmp
./gradlew :shared:assemble
```

```kotlin
package com.academia.kmp

import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals

class ConcurrenciaEstructuradaTest {
    @Test
    fun ambasLlamadasCorrenEnParaleloNoEnSecuencia() = runTest {
        val (usuario, pedidos) = cargarPantalla()
        assertEquals("Ana", usuario)
        assertEquals(listOf("pedido1", "pedido2"), pedidos)
        // con tiempo virtual, el tiempo transcurrido es EXACTO: 200ms si corrieron en paralelo
        assertEquals(200, currentTime)
    }
}
```

```bash
# ejecuta el test Kotlin del módulo compartido, con tiempo virtual
cd academia-kmp
./gradlew :shared:allTests
```

> **Trampa común:** Lanzar coroutines con `GlobalScope.async` dentro de una función `suspend` para "salir del paso". `GlobalScope` rompe la concurrencia estructurada: si el usuario cierra la pantalla o el test termina, las tareas lanzadas en `GlobalScope` no se cancelan y filtran memoria o provocan fallos intermitentes.

#### Ejercicio verificable 1
Si modificas `cargarPantalla()` para llamar directamente a `Pair(obtenerUsuario(), obtenerPedidos())` sin `async`, ¿qué valor tendría `currentTime` en `ConcurrenciaEstructuradaTest` y por qué fallaría el test?

**Respuesta esperada:** `currentTime` sería `400` ms en lugar de `200` ms, porque `obtenerPedidos()` no comenzaría hasta terminar los 200 ms de `obtenerUsuario()`, haciendo fallar `assertEquals(200, currentTime)`.

</details>

### Tema 2: Flow, StateFlow y SharedFlow · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Distinguir entre un `Flow` frío (perezoso, ejecuta el bloque por cada colector) y los flujos calientes `StateFlow` y `SharedFlow`.
- Elegir `StateFlow` para estado persistente de pantalla (siempre con valor actual) y `SharedFlow` para eventos puntuales de un solo uso (snackbars, navegación).
- Verificar emisiones ordenadas y comportamiento de observadores tardíos con `toList()` y `first()` en `runTest`.

> **Problema real:** Un equipo usa `StateFlow<String>` para emitir mensajes de error tipo *snackbar* (`"Error al guardar"`). Cuando el usuario rota el teléfono y la pantalla se vuelve a suscribir al `StateFlow`, el error reaparece en pantalla aunque ya había sido mostrado y descartado, porque `StateFlow` siempre reproduce su último valor a cada nuevo observador.

> **Modelo mental:** **`Flow`** es una receta bajo demanda (flujo frío: no hace nada hasta que alguien llama a `collect`). **`StateFlow`** es una pizarra con el estado actual (siempre tiene un valor inicial y todo observador nuevo ve lo que está escrito ahora). **`SharedFlow`** es un megáfono de eventos (sin valor inicial por defecto: solo escuchan quienes estaban atentos en ese instante).

#### Glosario del tema

- **`Flow<T>` (flujo frío):** Secuencia asíncrona perezosa que comienza a emitir valores únicamente cuando un consumidor inicia la recolección (`collect`, `toList`, `first`).
- **`StateFlow<T>`:** Flujo caliente que mantiene exactamente un estado actual consultable (`.value`), exige un valor inicial y fusiona emisiones consecutivas iguales (*conflation*).
- **`SharedFlow<T>`:** Flujo caliente configurable (`replay`, `extraBufferCapacity`) diseñado para difundir eventos puntuales a cero, uno o múltiples suscriptores simultáneos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```
┌── Flow ────────────┐   ┌── StateFlow ──────────────┐   ┌── SharedFlow ──────────────┐
│ emite N valores,    │   │ SIEMPRE tiene un valor      │   │ SIN valor inicial,           │
│ evaluación perezosa  │   │ actual consultable          │   │ eventos de un solo uso       │
└─────────────────┘   └────────────────────────┘   └────────────────────────┘
```

```kotlin
package com.academia.kmp

import kotlinx.coroutines.flow.*
import kotlinx.coroutines.delay

fun contarHasta(n: Int): Flow<Int> = flow {
    for (i in 1..n) { delay(10); emit(i) }
}

sealed class EstadoPantalla { object Cargando : EstadoPantalla(); object Exito : EstadoPantalla() }

class ObservadorDeEstado {
    val estado = MutableStateFlow<EstadoPantalla>(EstadoPantalla.Cargando)   // siempre tiene valor actual
    val eventos = MutableSharedFlow<String>()                                // sin valor inicial, un solo uso
}
```

```bash
# compila el módulo compartido del proyecto academia-kmp (Paso 0 del módulo 0)
cd academia-kmp
./gradlew :shared:assemble
```

```kotlin
package com.academia.kmp

import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.toList
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals

class FlowTiposTest {
    @Test
    fun flowEmiteTodosLosValoresEnOrden() = runTest {
        assertEquals(listOf(1, 2, 3, 4, 5), contarHasta(5).toList())
    }

    @Test
    fun observadorTardioDeStateFlowVeElValorActual() = runTest {
        val observador = ObservadorDeEstado()
        observador.estado.value = EstadoPantalla.Exito
        // un nuevo observador que recién ahora empieza a leer, ve el valor actual de inmediato
        assertEquals(EstadoPantalla.Exito, observador.estado.first())
    }
}
```

```bash
# ejecuta el test Kotlin del módulo compartido
cd academia-kmp
./gradlew :shared:allTests
```

```kotlin
val contadorTareas = MutableStateFlow____Int>(0)
```

> **Trampa común:** Exponer directamente `MutableStateFlow` o `MutableSharedFlow` como propiedades públicas de un ViewModel o repositorio. Cualquier pantalla podría sobreescribir `.value` desde fuera; en producción mantén `_estado` como `private val` y expón `val estado: StateFlow<EstadoPantalla> = _estado.asStateFlow()`.

#### Ejercicio verificable 2
En el reto final `val contadorTareas = MutableStateFlow____Int>(0)`, ¿qué carácter completa el hueco, y qué diferencia hay entre exponer `estado` como `StateFlow` frente a `eventos` como `SharedFlow` para un observador que se suscribe después de emitirse un cambio?

**Respuesta esperada:** El carácter es `<` (`MutableStateFlow<Int>(0)`). Un observador tardío de `StateFlow` recibe inmediatamente el valor actual (`EstadoPantalla.Exito`), mientras que un observador tardío de `SharedFlow` (con `replay = 0` por defecto) no recibe los eventos emitidos antes de su suscripción.

</details>

### Tema 3: Manejo de errores y exclusión mutua · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Transformar excepciones de funciones `suspend` en estados de dominio explícitos (`EstadoUI.Error`) sin derribar la aplicación.
- Reproducir una condición de carrera real entre coroutines concurrentes cuando comparten estado mutable sin protección.
- Proteger secciones críticas que suspenden usando `Mutex.withLock` en lugar de bloqueos de hilo tradicionales (`synchronized`).

> **Problema real:** Un carrito de compras compartido actualiza un contador de inventario desde múltiples coroutines en paralelo (`valor = valor + 1`). Bajo tráfico concurrente, dos coroutines leen el mismo valor antes de escribir, perdiendo actualizaciones silenciosamente; además, al envolver una llamada `suspend` con `catch (e: Exception)` sin cuidado, un desarrollador traga `CancellationException` e impide que la coroutine se cancele al cerrar la pantalla.

> **Modelo mental:** Una operación como `valor = valor + 1` no es atómica: son tres pasos (*leer -> calcular -> escribir*), y si una coroutine suspende en medio, otra puede intercalarse y pisar el dato. **`Mutex.withLock`** actúa como una llave cooperativa compatible con coroutines: si otra coroutine tiene la llave, la que llega se **suspende** (sin bloquear el hilo) hasta que la llave queda libre.

#### Glosario del tema

- **Condición de carrera (*race condition*):** Defecto de concurrencia donde el resultado final depende del orden no determinista en que se intercalan lecturas y escrituras sobre un dato compartido.
- **`Mutex` (`withLock`):** Primitiva de exclusión mutua de `kotlinx.coroutines.sync` que garantiza que solo una coroutine ejecute la sección crítica a la vez, suspendiendo (en vez de bloquear) a las demás.
- **`CancellationException`:** Excepción especial que las coroutines usan para señalizar cancelación cooperativa; al atrapar `Exception` genérica en código de producción debe relanzarse si `e is CancellationException`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```
┌── SIN Mutex: 100 coroutines leen→esperan→escriben ──┐
│  todas leen 0 antes de que cualquiera escriba → resultado final: 1 (perdido) │
└───────────────────────────────────────────────────┘
┌── CON Mutex: cada coroutine espera su turno ──────┐
│  lee→escribe de forma exclusiva → resultado final: 100 (correcto)          │
└───────────────────────────────────────────────────┘
```

```kotlin
package com.academia.kmp

import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.yield

sealed class EstadoUI {
    object Cargando : EstadoUI()
    data class Exito(val datos: List<String>) : EstadoUI()
    data class Error(val mensaje: String) : EstadoUI()
}

suspend fun cargarUsuarioSeguro(id: String, obtenerUsuario: suspend (String) -> String): EstadoUI {
    return try {
        EstadoUI.Exito(listOf(obtenerUsuario(id)))
    } catch (e: Exception) {
        EstadoUI.Error(e.message ?: "Error desconocido")
    }
}

class ContadorSinProteger {
    var valor = 0
        private set
    suspend fun incrementar() {
        val leido = valor
        yield() // cede el control: otra coroutine puede intercalarse justo aquí
        valor = leido + 1
    }
}

class ContadorProtegido {
    private val mutex = Mutex()
    var valor = 0
        private set
    suspend fun incrementar() {
        mutex.withLock { // exclusión mutua compatible con suspensión
            val leido = valor
            yield()
            valor = leido + 1
        }
    }
}
```

```bash
# compila el módulo compartido del proyecto academia-kmp (Paso 0 del módulo 0)
cd academia-kmp
./gradlew :shared:assemble
```

```kotlin
package com.academia.kmp

import kotlinx.coroutines.launch
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

class ErroresYMutexTest {
    @Test
    fun sinProteccionSePierdenIncrementos() = runTest {
        val contador = ContadorSinProteger()
        repeat(100) { launch { contador.incrementar() } }
        // deja que todas las coroutines lanzadas terminen antes de leer el resultado
        advanceUntilIdle()
        assertTrue(contador.valor < 100, "esperaba incrementos perdidos, pero valor fue ${contador.valor}")
    }

    @Test
    fun conMutexNingunIncrementoSePierde() = runTest {
        val contador = ContadorProtegido()
        repeat(100) { launch { contador.incrementar() } }
        advanceUntilIdle()
        assertEquals(100, contador.valor)
    }
}
```

```bash
# ejecuta el test Kotlin del módulo compartido, verificando la condición de carrera
cd academia-kmp
./gradlew :shared:allTests
```

```kotlin
class Contador {
    private val mutex = Mutex()
    private var valor = 0
    suspend fun incrementar() {
        mutex.____ { valor += 1 }
    }
}
```

> **Trampa común:** Atrapar `catch (e: Exception)` alrededor de una llamada `suspend` sin comprobar `if (e is CancellationException) throw e`. Si el scope se cancela mientras `obtenerUsuario` está suspendido, tragar la `CancellationException` impide la cancelación cooperativa y convierte una cancelación normal en un falso `EstadoUI.Error`.

#### Ejercicio verificable 3
En el reto final `mutex.____ { valor += 1 }`, ¿qué función completa el hueco, y por qué `ContadorSinProteger` termina con un valor menor a `100` en `ErroresYMutexTest`?

**Respuesta esperada:** La función es `withLock` (`mutex.withLock { valor += 1 }`). `ContadorSinProteger` termina con un valor menor a `100` porque `yield()` cede el control después de leer `valor` y antes de escribir `leido + 1`, permitiendo que múltiples coroutines lean el mismo número y sobrescriban sus incrementos entre sí.

</details>

### Tema 4: Dispatchers y withContext: en qué hilo corre tu código · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Seleccionar el `Dispatcher` correcto según la naturaleza del trabajo: `Dispatchers.Main` (UI), `Dispatchers.IO` (disco, red, base de datos bloqueante) y `Dispatchers.Default` (cálculo intensivo de CPU).
- Mover una operación bloqueante fuera del hilo llamador usando `withContext(Dispatchers.IO)` y devolver el resultado automáticamente al contexto original.
- Demostrar en un test cómo una operación bloqueante sin `withContext` congela coroutines concurrentes en el mismo hilo, mientras que `withContext(Dispatchers.IO)` las deja avanzar.

> **Problema real:** Una app lee y descifra un archivo grande de caché directamente desde una coroutine lanzada en `Dispatchers.Main`. Aunque la función lleva el modificador `suspend`, el trabajo interno bloquea el hilo principal durante 300 ms: las animaciones se traban (caen 18 cuadros) y, si supera los 5 segundos en Android, el sistema dispara un diálogo ANR (*Application Not Responding*).

> **Modelo mental:** Marcar una función como `suspend` **no cambia automáticamente de hilo**; la función sigue corriendo en el hilo del llamador hasta que explícitamente cambias de contexto con **`withContext(...)`**. Piensa en los Dispatchers como carriles especializados: `Main` es el carril exclusivo de la UI (nunca lo bloquees), `IO` tiene un pool amplio pensado para hilos que esperan disco/red, y `Default` tiene tantos hilos como núcleos de CPU para cómputo puro.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  A[trabajo bloqueante ejecutado directo] --> B[hilo principal congelado durante el trabajo]
  C["withContext(Dispatchers.IO)"] --> D[hilo principal libre durante el trabajo]
  D --> E[withContext devuelve el control a Main al terminar]
```

Invocar una operación bloqueante de disco o base de datos directo en el hilo llamador secuestra `Dispatchers.Main`: mientras dura el bloqueo, la UI queda congelada sin renderizar cuadros ni avanzar otras coroutines, causando tirones o diálogos ANR. Envolverla en `withContext(Dispatchers.IO)` suspende la coroutine, mueve el bloqueo al pool de E/S dejando `Main` libre y devuelve el control automáticamente al hilo original al terminar. Así garantizas **main-safety** en funciones `suspend` sin bloquear la interfaz.

#### Glosario del tema

- **`CoroutineDispatcher`:** Componente que decide en qué hilo o pool de hilos se ejecuta y reanuda una coroutine (`Main`, `IO`, `Default`).
- **`withContext`:** Función `suspend` que cambia el contexto (por ejemplo, el `Dispatcher`) solo durante su bloque y retorna automáticamente al contexto del llamador al finalizar.
- **Main-safety:** Convención de diseño según la cual toda función `suspend` debe ser segura para llamarse desde `Dispatchers.Main`, encapsulando internamente `withContext(Dispatchers.IO)` o `Dispatchers.Default` cuando realiza trabajo pesado o bloqueante.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```kotlin
package com.academia.kmp

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlin.time.Duration.Companion.milliseconds
import kotlin.time.TimeSource

fun leerArchivoGrandeBloqueante(): String {
    // busy-wait multiplataforma (Thread.sleep no existe en commonMain): bloquea el hilo real de verdad
    val inicio = TimeSource.Monotonic.markNow()
    while (inicio.elapsedNow() < 300.milliseconds) { /* ocupa el hilo activamente */ }
    return "contenido leído"
}

suspend fun leerArchivoSeguro(): String = withContext(Dispatchers.IO) {
    leerArchivoGrandeBloqueante() // movido explícitamente fuera del hilo principal
}
```

```bash
# compila el módulo compartido del proyecto academia-kmp (Paso 0 del módulo 0)
cd academia-kmp
./gradlew :shared:assemble
```

```kotlin
package com.academia.kmp

import kotlinx.coroutines.async
import kotlinx.coroutines.delay
import kotlinx.coroutines.runBlocking
import kotlin.test.Test
import kotlin.test.assertEquals

class DispatchersTest {
    @Test
    fun bloquearElHiloPrincipalCongelaElTicker() = runBlocking {
        var marcas = 0
        val ticker = async { repeat(6) { delay(50); marcas++ } }
        leerArchivoGrandeBloqueante() // ejecutado DIRECTO en este hilo, sin withContext
        val marcasDuranteElBloqueo = marcas // se lee ANTES de esperar al ticker
        ticker.await()
        // runBlocking usa un solo hilo: mientras el busy-wait lo ocupa, el ticker no puede ni empezar
        assertEquals(0, marcasDuranteElBloqueo)
        assertEquals(6, marcas) // al liberar el hilo, el ticker completa sus 6 marcas
    }

    @Test
    fun withContextIoNoBloqueaElLlamador() = runBlocking {
        var marcas = 0
        val ticker = async { repeat(6) { delay(50); marcas++ } }
        val resultado = leerArchivoSeguro() // corre en Dispatchers.IO, en otro hilo
        ticker.await()
        assertEquals("contenido leído", resultado)
        assertEquals(6, marcas) // el ticker completó sus 6 incrementos sin ser bloqueado
    }
}
```

```bash
# ejecuta el test Kotlin del módulo compartido, midiendo el bloqueo real del hilo
cd academia-kmp
./gradlew :shared:allTests
```

```kotlin
suspend fun obtenerTareasGuardadas(): List<Tarea> = withContext(Dispatchers.____) {
    consultaBloqueanteDeBaseDeDatos()
}
```

> **Trampa común:** Usar `Dispatchers.Default` para operaciones bloqueantes de disco o red (agotando los pocos hilos del pool de CPU e impidiendo cálculos paralelos), o inyectar `Dispatchers.IO` de forma fija en repositorios en lugar de recibirlo por constructor (`private val ioDispatcher: CoroutineDispatcher = Dispatchers.IO`), lo que dificulta sustituirlo por un `TestDispatcher` en pruebas unitarias.

#### Ejercicio verificable 4
En el reto final `withContext(Dispatchers.____)`, ¿qué dispatcher completa el hueco para `consultaBloqueanteDeBaseDeDatos()`, y por qué en `bloquearElHiloPrincipalCongelaElTicker()` la variable `marcasDuranteElBloqueo` vale `0`?

**Respuesta esperada:** El hueco se completa con `IO` (`Dispatchers.IO`). `marcasDuranteElBloqueo` vale `0` porque `runBlocking` usa un único hilo y el bucle bloqueante de `leerArchivoGrandeBloqueante()` monopoliza ese hilo durante 300 ms, impidiendo que la coroutine `ticker` reciba tiempo de CPU hasta que termina el bloqueo.

</details>
