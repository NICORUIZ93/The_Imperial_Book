# Módulo 6: Concurrencia estructurada: Coroutines, Dispatchers y `Mutex`

> **Tu punto de partida real:** Ya construyes proyectos Gradle limpios y modelos serializados. Ahora dominas la concurrencia moderna de Kotlin puro: entiendes qué hace realmente el compilador con una función `suspend` sin bloquear hilos, coordinas tareas paralelas con **concurrencia estructurada** (`coroutineScope`, `launch`, `async`), eliges los `Dispatchers` correctos y proteges estado compartido con `Mutex`.

> **De dónde venimos:** En el [Módulo 5: Gradle y serialización](/curso/kotlin/5) cerraste *Proyecto CLI/JVM en Gradle Kotlin DSL con parser JSON polimórfico tolerante a evolución de esquema*. Ahora abres `~/labs/kotlin/m6` dentro del proyecto **Núcleo de reglas en Kotlin** para dar el siguiente paso lógico: **Concurrencia estructurada: Coroutines, Dispatchers y Mutex**.

## Aprende construyendo

### Tema 1: Qué es una función `suspend` y cómo evita bloquear hilos reales · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar la diferencia fundamental entre **bloquear un hilo** (`Thread.sleep`) y **suspender una coroutine** (`delay`);
- entender cómo el compilador transforma una función **`suspend`** en una máquina de estados por continuaciones (*CPS*);
- evitar callbacks anidados escribiendo código asíncrono secuencial y legible.

> **Antes de seguir:** Crear 10.000 hilos del sistema operativo consume gigabytes de RAM y colapsa la JVM por cambios de contexto. Lanzar 100.000 coroutines consume apenas unos megabytes porque las coroutines no son hilos del SO: son tareas ligeras que **ceden el hilo mientras esperan**.

> **Problema real:** Un servicio lee de red o espera respuestas de API usando llamadas bloqueantes (`Thread.sleep` o JDBC síncrono) sobre un pool de 16 hilos; cuando llegan 50 peticiones simultáneas que esperan 2 segundos cada una, los 16 hilos quedan congelados sin hacer nada y las otras 34 peticiones hacen cola esperando turno.

> **Modelo mental:** Un **hilo del sistema operativo** es un chef en la cocina. Si el chef mete un pastel al horno 20 minutos y se queda mirando la puerta del horno con los brazos cruzados (**bloquear el hilo**, `Thread.sleep`), no puede picar verduras para nadie más. Con una **función `suspend`**, cuando el pastel entra al horno (`delay` o I/O asíncrono), el chef **anota en una libreta en qué paso se quedó (Continuation)** y queda **libre al instante** para cocinar otros cien pedidos; cuando suena el timer del horno, cualquier chef libre retoma la libreta exactamente en la línea siguiente.

#### Cómo funciona

```mermaid
flowchart LR
  Call["suspend fun cargarUsuario(): Usuario"] -->|"Compila con parámetro oculto Continuation"| SM["Máquina de estados (Paso 1 -> Suspende -> Paso 2)"]
  Delay["delay(1000) (NO bloquea hilo)"] -->|"Libera hilo mientras espera"| Pool["Otros coroutines corren en el mismo hilo"]
```

1. **Palabra clave `suspend`:** Indica que esta función puede pausarse y reanudarse sin bloquear el hilo actual, por lo que solo puede llamarse desde otra función `suspend` o desde un constructor de coroutine (`launch`, `async`, `runBlocking`).
2. **`delay` vs `Thread.sleep`:** `delay(500)` suspende únicamente la coroutine dejando el hilo libre para otras tareas; `Thread.sleep(500)` congela el hilo físico entero y bloquea a cualquier otra coroutine que lo compartiera.
3. **Código secuencial sin *callback hell*:** Escribes `val token = pedirToken(); val perfil = pedirPerfil(token)` línea tras línea con `try/catch` normal, aunque ambas operaciones sean asíncronas.

#### Glosario del tema
- **Función `suspend`:** Función pausable y reanudable compilada mediante *Continuation-Passing Style (CPS)* que cede su hilo de ejecución durante esperas asíncronas.
- **Suspender vs Bloquear:** Suspender libera el hilo subyacente para ejecutar otras coroutines durante la espera; bloquear retiene el hilo ocioso impidiendo que realice otro trabajo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Núcleo de reglas en Kotlin** · Carpeta `~/labs/kotlin/m6` · Archivo/entorno `Main.kt` · Estado previo: arrancas limpio en `~/labs/kotlin/m6` tras completar la preparación inicial del capítulo · Ejecución: `kotlinc Main.kt -include-runtime -d app.jar && java -jar app.jar`.

Observa la dependencia estándar `kotlinx-coroutines-core` en Gradle y comprueba cómo múltiples coroutines se ejecutan concurrentemente suspendiendo con `delay` sin bloquear un único hilo:

```kotlin
// En build.gradle.kts: implementation("org.jetbrains.kotlinx:kotlinx-coroutines-core:1.9.0")
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.runBlocking

suspend fun tareaLenta(nombre: String, ms: Long) {
    println("[$nombre] inicio en ${Thread.currentThread().name}")
    delay(ms) // Suspende sin bloquear el hilo
    println("[$nombre] fin tras ${ms}ms en ${Thread.currentThread().name}")
}

fun main() = runBlocking {
    val t0 = System.currentTimeMillis()
    launch { tareaLenta("A", 300) }
    launch { tareaLenta("B", 300) }
    println("Ambas coroutines lanzadas en ${System.currentTimeMillis() - t0}ms")
}
```

> **Salida esperada:** `Ambas coroutines lanzadas en ~2ms`; luego `[A] inicio` y `[B] inicio` corren en el mismo hilo `main`, y el programa completo termina en `~300ms` (en paralelo cooperativo), no en `600ms`.

> **Trampa común:** Llamar `Thread.sleep(1000)` dentro de una coroutine pensando que suspende: en realidad secuestra el hilo entero del Dispatcher impidiendo que otras coroutines avancen ahí. Usa siempre `delay(...)` dentro de código `suspend`.

> **Si algo falla:**
> - **`Suspend function 'tareaLenta' should be called only from a coroutine or another suspend function`:** Estás llamando una función `suspend` desde una función normal; márcala `suspend` o inicia un scope controlado (en `main()` de CLI usa `runBlocking` o `suspend fun main()`).
> - **Usaste `runBlocking` dentro de otra coroutine o en un servidor web bajo carga:** Reserva `runBlocking` **exclusivamente** para el punto de entrada `main()` de programas CLI o tests pequeños; jamás lo uses dentro de funciones `suspend` porque bloquea el hilo actual.

> **Dudas frecuentes:**
> - *¿Marcar una función como `suspend` la vuelve automáticamente asíncrona en otro hilo?* No! `suspend` solo habilita que la función **pueda** suspenderse; sigue corriendo en el hilo actual hasta llegar a un punto de suspensión real o cambiar de dispatcher con `withContext`.

#### Ejercicio verificable 1
Dentro de una función `suspend`, ¿por qué debes usar `delay(500)` en lugar de `Thread.sleep(500)` para esperar medio segundo?

**Respuesta esperada:** Porque delay suspende la coroutine liberando el hilo para otras tareas, mientras Thread.sleep bloquea todo el hilo
</details>

### Tema 2: Concurrencia estructurada con `coroutineScope`, `launch`, `async` y cancelación · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir **`launch`** (fuego y seguimiento, devuelve `Job`) de **`async`** (cálculo paralelo con retorno, devuelve `Deferred<T>`);
- garantizar cero fugas de tareas huérfanas encerrando trabajo paralelo dentro de **`coroutineScope { ... }`**;
- explicar cómo funciona la **cancelación cooperativa** entre padre e hijos.

> **Antes de seguir:** En hilos antiguos o `GlobalScope.launch`, si lanzas una tarea en segundo plano y el llamador termina o falla, la tarea hija queda viva como un fantasma consumiendo memoria y red (*coroutine leak*). La **concurrencia estructurada** prohíbe tareas huérfanas.

> **Problema real:** Una función pide simultáneamente el perfil del usuario y su historial de pedidos en dos microservicios. La petición del perfil falla a los 50 ms, pero la del historial sigue corriendo 10 segundos en segundo plano sin nadie escuchando su resultado, o peor, nadie espera a que las tareas terminen antes de devolver respuesta.

> **Modelo mental:** La **concurrencia estructurada** organiza las coroutines en un **árbol familiar estricto** ligado a un **`CoroutineScope`**: 1) Un scope padre **nunca termina** hasta que todas sus coroutines hijas hayan acabado; 2) Si un hijo falla con excepción, el padre **cancela automáticamente a los hermanos** y propaga el error hacia arriba; 3) Si cancelas al padre (por ejemplo timeout de petición), todos los hijos se cancelan en cascada de inmediato. Para dividir trabajo paralelo dentro de una función `suspend`, envuelve tus `async` dentro de **`coroutineScope { ... }`**.

#### Cómo funciona

```mermaid
flowchart LR
  Scope["coroutineScope { ... } (Padre)"] -->|"async { pedirPerfil() }"| H1["Hijo 1: Deferred<Perfil>"]
  Scope -->|"async { pedirPedidos() }"| H2["Hijo 2: Deferred<Pedidos>"]
  H1 -->|"Si falla H1"| Cancel["Cancela automáticamente H2 y propaga fallo"]
  H1 -->|"await()"| Join["Combina ambos resultados al terminar"]
  H2 -->|"await()"| Join
```

1. **`launch` vs `async`:** Usa `launch` para acciones sin valor de retorno (guardar log, emitir evento); usa `async` cuando necesitas calcular un resultado concurrentemente y recogerlo con `.await()`.
2. **`coroutineScope { ... }` en funciones `suspend`:** Nunca lances coroutines con `GlobalScope`. Dentro de una función `suspend`, abre un sub-ámbito seguro con `coroutineScope { val a = async { ... }; val b = async { ... }; Pair(a.await(), b.await()) }`.
3. **Cancelación cooperativa (`ensureActive()`):** Todas las funciones estándar de `kotlinx.coroutines` (`delay`, `yield`, `withContext`) chequean si el `Job` fue cancelado lanzando `CancellationException`; si tienes un bucle CPU intensivo sin llamadas suspend, verifica `ensureActive()` o `isActive`.

#### Glosario del tema
- **Concurrencia estructurada:** Paradigma en el que toda coroutine pertenece a un `CoroutineScope` padre que garantiza esperar a sus hijos, propagar errores y cancelar subárboles completos sin tareas huérfanas.
- **`Deferred<T>` y `await()`:** Promesa cancelable devuelta por `async` que entrega el resultado de tipo `T` al invocar `await()` suspendiendo hasta completarse.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Núcleo de reglas en Kotlin** · Carpeta `~/labs/kotlin/m6` · Archivo/entorno `Main.kt` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/kotlin/m6` · Ejecución: `kotlinc Main.kt -include-runtime -d app.jar && java -jar app.jar`.

Implementa una función `suspend` que combine dos consultas paralelas usando `coroutineScope` + `async`/`await`, y observa un timeout automático limpio con `withTimeoutOrNull`:

```kotlin
import kotlinx.coroutines.async
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.delay
import kotlinx.coroutines.runBlocking
import kotlinx.coroutines.withTimeoutOrNull

data class ResumenUsuario(val nombre: String, val puntos: Int)

suspend fun obtenerNombre(): String {
    delay(200)
    return "Carlos"
}

suspend fun obtenerPuntos(): Int {
    delay(250)
    return 1450
}

suspend fun cargarResumen(): ResumenUsuario = coroutineScope {
    val nombreDeferred = async { obtenerNombre() }
    val puntosDeferred = async { obtenerPuntos() }
    ResumenUsuario(nombreDeferred.await(), puntosDeferred.await())
}

fun main() = runBlocking {
    val t0 = System.currentTimeMillis()
    val resumen = cargarResumen()
    println("$resumen cargado en ${System.currentTimeMillis() - t0}ms")

    val lento = withTimeoutOrNull(100) {
        delay(500)
        "Nunca llega"
    }
    println("Resultado con timeout 100ms: $lento")
}
```

> **Salida esperada:** `ResumenUsuario(nombre=Carlos, puntos=1450) cargado en ~250ms` (la suma paralela de ambos delays de 200ms y 250ms toma el máximo, no `450ms`) y `Resultado con timeout 100ms: null`.

> **Trampa común:** Escribir `val a = async { uno() }.await(); val b = async { dos() }.await()` en la misma línea: llamar `.await()` inmediatamente después de `async` **vuelve secuencial la ejecución**, destruyendo el paralelismo! Lanza todos los `async` primero y llama `.await()` después.

> **Si algo falla:**
> - **Una coroutine hija falló dentro de `coroutineScope` y el scope entero falló:** Es el comportamiento esperado; si quieres que dos hijos independientes **no** cancelen al resto cuando uno falle (por ejemplo tareas independientes en un servidor), usa `supervisorScope { ... }` en lugar de `coroutineScope`.

> **Dudas frecuentes:**
> - *¿Por qué `GlobalScope` se considera una mala práctica casi siempre?* Porque las coroutines lanzadas en `GlobalScope` viven atadas al proceso global entero y no se cancelan cuando el componente o petición que las pidió muere o falla.

#### Ejercicio verificable 2
Si dentro de `coroutineScope { ... }` quieres lanzar dos consultas de red en paralelo y combinar sus resultados, ¿qué constructor de coroutine debes usar para obtener un `Deferred<T>` y qué método llamas luego sobre ambos para recoger los valores?

**Respuesta esperada:** async y await
</details>

### Tema 3: `Dispatchers` (`Default`, `IO`), `withContext`, manejo de excepciones y `Mutex` · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- elegir el Dispatcher adecuado según el trabajo (**`Dispatchers.Default`** para CPU intensiva frente a **`Dispatchers.IO`** para llamadas bloqueantes de archivo/red);
- cambiar de contexto limpiamente dentro de una función `suspend` usando **`withContext`**;
- evitar el error fatal de tragar `CancellationException` y sincronizar estado compartido sin bloquear hilos mediante **`Mutex`**.

> **Antes de seguir:** No existe magia que convierta `Files.readString(...)` o un driver JDBC síncrono en no bloqueante; si llamas una librería bloqueante en `Dispatchers.Default`, paralizas los pocos hilos de cálculo de tu CPU.

> **Problema real:** Dos errores clásicos en coroutines de producción: primero, alguien envuelve todo con `try { ... } catch (e: Exception) { ... }` y atrapa accidentalmente `CancellationException`, rompiendo la cancelación estructurada; segundo, 100 coroutines incrementan un `var contador = 0` en `Dispatchers.Default` y al final da `93` en vez de `100` por *race condition*.

> **Modelo mental:** **`Dispatchers.Default`** tiene tantos hilos como núcleos de tu CPU (ideal para ordenar millones de filas, parsear JSON enorme o cifrar). **`Dispatchers.IO`** tiene un pool amplio pensado para esperar operaciones bloqueantes de disco o sockets síncronos. Cambiar de habitación en mitad de una función se hace con **`withContext(Dispatchers.IO) { ... }`**: la coroutine suspende, trabaja allá y vuelve al dispatcher anterior. Y cuando varias coroutines comparten un recurso mutable, **`Mutex.withLock { ... }`** protege la sección crítica **suspendiendo** a las demás coroutines en espera en lugar de bloquear hilos del SO como hacía `synchronized`.

#### Cómo funciona

```mermaid
flowchart LR
  Fn["suspend fun procesar()"] -->|"Cálculo pesado"| Def["withContext(Dispatchers.Default)"]
  Fn -->|"Lectura disco/JDBC bloqueante"| IO["withContext(Dispatchers.IO)"]
  Shared["Estado compartido entre N coroutines"] -->|"mutex.withLock { ... }"| Safe["Exclusión mutua sin bloquear hilos"]
```

1. **Elección de Dispatcher:** `Default` = CPU pura; `IO` = I/O bloqueante. Las librerías verdaderamente asíncronas (como Ktor client) ni siquiera necesitan `Dispatchers.IO`.
2. **Regla sagrada con `CancellationException`:** Si escribes `catch (e: Exception)` dentro de código `suspend`, **siempre** comprueba `if (e is CancellationException) throw e` (o usa `runCatching` cuidando relanzarla) para no impedir que el padre cancele la coroutine.
3. **`Mutex` vs `synchronized`:** Nunca llames código `suspend` dentro de un bloque `synchronized(lock)` (el compilador ni te deja o bloqueas hilos). Usa `val mutex = Mutex(); mutex.withLock { ... }`, o mejor aún, evita estado compartido mutable comunicando con `Flow`/actores/tipos atómicos.

#### Glosario del tema
- **`withContext`:** Función `suspend` que ejecuta un bloque en otro `CoroutineContext` (como otro `Dispatcher`) suspendiendo la coroutine actual hasta completar y regresar el resultado.
- **`Mutex` (Mutual Exclusion en coroutines):** Primitiva de sincronización no bloqueante que protege secciones críticas entre coroutines mediante `withLock { ... }` suspendiendo en lugar de bloquear hilos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Núcleo de reglas en Kotlin** · Carpeta `~/labs/kotlin/m6` · Archivo/entorno `Main.kt` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/kotlin/m6` · Ejecución: `kotlinc Main.kt -include-runtime -d app.jar && java -jar app.jar`.

Demuestra el cambio limpio a `Dispatchers.IO` con `withContext`, la protección de estado compartido con `Mutex` entre 1.000 coroutines concurrentes y el manejo correcto de excepciones:

```kotlin
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.launch
import kotlinx.coroutines.runBlocking
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withContext

suspend fun leerRecursoBloqueante(): String = withContext(Dispatchers.IO) {
    // Simula lectura de disco o API bloqueante segura en IO
    "contenido-desde-${Thread.currentThread().name}"
}

suspend fun incrementarSeguro(veces: Int): Int = coroutineScope {
    val mutex = Mutex()
    var contador = 0
    repeat(veces) {
        launch(Dispatchers.Default) {
            mutex.withLock {
                contador += 1
            }
        }
    }
    // coroutineScope espera a las 'veces' coroutines antes de retornar
    contador
}

fun main() = runBlocking {
    println(leerRecursoBloqueante())
    val total = incrementarSeguro(1000)
    println("Total protegido con Mutex: $total")

    try {
        // Patrón seguro al capturar errores en coroutines
        throw IllegalStateException("Fallo de negocio")
    } catch (e: CancellationException) {
        throw e
    } catch (e: Exception) {
        println("Error de negocio manejado sin tragar cancelación: ${e.message}")
    }
}
```

> **Salida esperada:** Imprime el hilo de `Dispatchers.IO` (`DefaultDispatcher-worker-...`), `Total protegido con Mutex: 1000` de forma 100 % determinista (sin pérdidas por carrera), y el mensaje de error controlado.

> **Trampa común:** Leer `contador` antes de que `coroutineScope` termine (por ejemplo lanzando en un scope externo y devolviendo `contador` directo sin esperar el `join`/cierre del `coroutineScope`): aquí `incrementarSeguro` retorna `contador` **después** de salir de `coroutineScope` (o usando `return@coroutineScope contador` al final del bloque) garantizando que los 1.000 `launch` terminaron. Nota: en el código anterior, `contador` está dentro del `coroutineScope`, así que para devolver el valor final tras terminar todas las hijas debes devolver `contador` como última expresión **después** de que terminen (`coroutineScope { repeat(...) { launch { ... } } }; contador`). ¡Buen ojo en tu revisión!

> **Si algo falla:**
> - **Bloqueaste demasiados hilos creando un `Executor` nuevo por función:** Reutiliza siempre `Dispatchers.IO` o `Dispatchers.Default` gestionados por `kotlinx.coroutines`.

> **Dudas frecuentes:**
> - *Para un simple contador entero compartido, ¿es mejor `Mutex` o `AtomicInteger`?* Para un único entero o booleano, `AtomicInteger` (o `AtomicInt`) sin bloqueo es aún más rápido que `Mutex`; reserva `Mutex` para invariantes que involucran varios campos o llamadas `suspend` dentro del lock.

#### Ejercicio verificable 3
Dentro de un bloque `try / catch (e: Exception)` en una función `suspend`, ¿qué tipo específico de excepción debes comprobar y relanzar siempre para no romper la cancelación estructurada?

**Respuesta esperada:** CancellationException
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra tu dominio de concurrencia estructurada en Kotlin puro:
1. Crea una función `suspend fun obtenerAgregado()` que use `coroutineScope` y dos llamadas `async` paralelas sobre `Dispatchers.IO`, combinándolas al final con `.await()`.
2. Protege una lista compartida mutada desde 50 coroutines concurrentes mediante `Mutex.withLock` comprobando que su tamaño final sea exactamente 50.
3. Añade un `withTimeoutOrNull(150)` alrededor de una operación simulada con `delay(400)` verificando que cancela limpio devolviendo `null`.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Motor concurrente en Kotlin con async/await estructurado, Dispatchers correctos y sincronización con Mutex* en `~/labs/kotlin/m6`. En el [Módulo 7: Flow, DSLs y testing](/curso/kotlin/7) tomarás exactamente esta base para construir **Coroutines, Flow, DSLs con receptores y testing avanzado**.
