# Módulo 9: Programación reactiva con Flow, StateFlow, SharedFlow y operadores

> **De dónde venimos:** En el [Módulo 8: Corrutinas Kotlin](/curso/kotlin/8) dejaste listo en `~/labs/kotlin/aurora-kt`: *Consultor paralelo de catálogo y stock con corrutinas estructuradas en aurora-kt*. Seguimos trabajando dentro de **la misma carpeta `~/labs/kotlin/aurora-kt`** de **Tienda Aurora Kotlin (aurora-kt)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Programación reactiva con Flow, StateFlow, SharedFlow y operadores**.

## Aprende construyendo

### Tema 1: Flow frío vs StateFlow caliente: el modelo mental exacto · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- exponer estado mutable interno como `_estado = mutablestateflow(...)` y público inmutable `val estado: stateflow<...> = _estado.asstateflow()`: Encapsulamiento estándar en Android y backend Kotlin
- actualizar de forma atómica y thread-safe con `_estado.update { actual -> ... }`: Evita condiciones de carrera entre dos corrutinas
- usar `sharedflow` para eventos puntuales (ej. notificaciones) que no deben repetirse como estado: Separa estado de eventos

> **Antes de empezar:** Una función `suspend` devuelve 1 solo valor futuro. Un `Flow<T>` devuelve **múltiples valores a lo largo del tiempo** (como actualizaciones de precios o el estado cambiante del carrito).

> **Problema real:** Confundir un `Flow` frío con un `StateFlow` hace que cada suscriptor dispare de nuevo una llamada HTTP duplicada.

> **Modelo mental:** Un **`Flow` frío** es una película bajo demanda (empieza desde el minuto 0 cada vez que alguien llama a `.collect`); un **`StateFlow` caliente** es una pizarra en vivo que siempre guarda el último estado actual y avisa a todos los observadores cuando cambia.

#### Cómo funciona

```mermaid
flowchart LR
  Cold["Flow frío: corre solo al hacer collect()"] --- Hot["StateFlow: siempre tiene .value actual compartido"]
```

1. **Exponer estado mutable interno como `_estado = MutableStateFlow(...)` y público inmutable `val estado: StateFlow<...> = _estado.asStateFlow()`:** Encapsulamiento estándar en Android y backend Kotlin.
2. **Actualizar de forma atómica y thread-safe con `_estado.update { actual -> ... }`:** Evita condiciones de carrera entre dos corrutinas.
3. **Usar `SharedFlow` para eventos puntuales (ej. notificaciones) que no deben repetirse como estado:** Separa estado de eventos.

#### Glosario del tema
- **`StateFlow<T>`:** Flujo caliente que siempre mantiene un valor actual y emite solo cuando el nuevo valor es distinto (`!=`).
- **`.update { ... }`:** Operación atómica compare-and-set para actualizar un `MutableStateFlow` sin perder cambios concurrentes.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Kotlin (aurora-kt)** · Carpeta única `~/labs/kotlin/aurora-kt` · Archivo que creas o editas ahora: `src/main/kotlin/aurora/EstadoCarritoFlow.kt` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kotlin/aurora-kt`: `src/main/kotlin/aurora/Carrito.kt` · Comando para probarlo: `test -f src/main/kotlin/aurora/EstadoCarritoFlow.kt && echo "EstadoCarritoFlow.kt listo"`.

Asegúrate de estar dentro de `~/labs/kotlin/aurora-kt` y crea o actualiza `src/main/kotlin/aurora/EstadoCarritoFlow.kt`:

```kotlin
package aurora

import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update

class EstadoCarritoFlow {
    private val _carrito = MutableStateFlow(Carrito())
    val carrito: StateFlow<Carrito> = _carrito.asStateFlow()

    fun agregar(item: ItemCarrito) {
        _carrito.update { it.agregar(item) }
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/kotlin/aurora-kt`:

```bash
test -f src/main/kotlin/aurora/EstadoCarritoFlow.kt && echo "EstadoCarritoFlow.kt listo"
```

Este patrón (`MutableStateFlow` privado + `StateFlow` público + `.update`) es exactamente el estándar profesional de ViewModels en Android/Compose y servicios reactivos Kotlin.

> **Salida esperada:**
> ```text
> EstadoCarritoFlow.kt listo
> ```

> **Trampa común:** Hacer `_carrito.value = _carrito.value.agregar(item)` desde múltiples hilos: puede perder actualizaciones simultáneas; usa siempre `_carrito.update { ... }`.

> **Si algo falla:**
> - **Nota:** `StateFlow` compara usando `equals()`, por eso usar `data class` inmutables como estado es fundamental.

> **Dudas frecuentes:**
> - *¿Cómo convierto un `Flow` frío en un `StateFlow` compartido?* Con `.stateIn(scope, SharingStarted.WhileSubscribed(5000), valorInicial)`.

#### Ejercicio verificable 1
¿Por qué debes actualizar un `MutableStateFlow` con `_estado.update { ... }` en lugar de `_estado.value = _estado.value.copy(...)` cuando hay concurrencia?

**Respuesta esperada:** Porque .update aplica una operación atómica compare-and-set que evita perder cambios concurrentes de otros hilos

</details>

### Tema 2: Operadores de Flow: map, filter, debounce, flatMapLatest y flowOn · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- cambiar el dispatcher del productor con `.flowon(dispatchers.io)`: Solo afecta a los operadores situados ARRIBA de `flowOn`
- capturar errores del flujo limpiamente con `.catch { emit(...) }`: Manejo declarativo de errores aguas arriba
- cancelar búsquedas obsoletas con `flatmaplatest`: Cero resultados desordenados por carreras de red

> **Antes de empezar:** Cuando un usuario escribe `"cafe"` en un buscador, no quieres disparar 4 llamadas HTTP (`"c"`, `"ca"`, `"caf"`, `"cafe"`). `debounce` + `distinctUntilChanged` + `flatMapLatest` lo resuelven en 4 líneas.

> **Problema real:** Una respuesta lenta de `"ca"` llega DESPUÉS que `"cafe"` y sobreescribe los resultados correctos en pantalla.

> **Modelo mental:** `debounce(300)` espera una pausa al teclear; `distinctUntilChanged()` ignora duplicados; `flatMapLatest` cancela automáticamente la búsqueda vieja apenas llega una tecla nueva.

#### Cómo funciona

```mermaid
flowchart LR
  Q["Flow<String> teclas"] --> D["debounce(300)"] --> U["distinctUntilChanged()"] --> F["flatMapLatest { buscar(it) }"]
```

1. **Cambiar el dispatcher del productor con `.flowOn(Dispatchers.IO)`:** Solo afecta a los operadores situados ARRIBA de `flowOn`.
2. **Capturar errores del flujo limpiamente con `.catch { emit(...) }`:** Manejo declarativo de errores aguas arriba.
3. **Cancelar búsquedas obsoletas con `flatMapLatest`:** Cero resultados desordenados por carreras de red.

#### Glosario del tema
- **`flatMapLatest`:** Transforma cada emisión en un nuevo `Flow` cancelando automáticamente el flujo anterior apenas llega un valor nuevo.
- **`flowOn(dispatcher)`:** Cambia el contexto de ejecución de todos los operadores anteriores (aguas arriba) en un `Flow`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Kotlin (aurora-kt)** · Carpeta única `~/labs/kotlin/aurora-kt` · Archivo que creas o editas ahora: `src/main/kotlin/aurora/BuscadorFlow.kt` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kotlin/aurora-kt`: `src/main/kotlin/aurora/EstadoCarritoFlow.kt` · Comando para probarlo: `test -f src/main/kotlin/aurora/BuscadorFlow.kt && echo "BuscadorFlow.kt listo"`.

Asegúrate de estar dentro de `~/labs/kotlin/aurora-kt` y crea o actualiza `src/main/kotlin/aurora/BuscadorFlow.kt`:

```kotlin
package aurora

import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.distinctUntilChanged
import kotlinx.coroutines.flow.map

fun normalizarConsultas(entrada: Flow<String>): Flow<String> =
    entrada
        .map { it.trim().lowercase() }
        .distinctUntilChanged()
```

Ejecuta en tu terminal dentro de `~/labs/kotlin/aurora-kt`:

```bash
test -f src/main/kotlin/aurora/BuscadorFlow.kt && echo "BuscadorFlow.kt listo"
```

Combinar `map` + `distinctUntilChanged` evita repetir búsquedas idénticas si el usuario solo borró y volvió a escribir un espacio.

> **Salida esperada:**
> ```text
> BuscadorFlow.kt listo
> ```

> **Trampa común:** Intentar llamar a `withContext(Dispatchers.IO) { emit(x) }` dentro de un constructor `flow { ... }`: viola la preservación de contexto y lanza excepción; usa siempre `.flowOn(Dispatchers.IO)`.

> **Si algo falla:**
> - **Backpressure:** Si el productor emite más rápido de lo que el consumidor procesa, usa `.buffer()` o `.conflate()` (conserva solo el último valor).

> **Dudas frecuentes:**
> - *¿Cómo combino dos `StateFlow` (ej. catálogo + filtro)?* Con `combine(catalogoFlow, filtroFlow) { lista, texto -> ... }`.

#### Ejercicio verificable 2
¿Por qué no debes usar `withContext(Dispatchers.IO)` envolviendo un `emit(...)` dentro de `flow { ... }`, y qué operador debes usar en su lugar?

**Respuesta esperada:** Porque Flow exige preservación de contexto y lanza excepción; debe usarse el operador .flowOn(Dispatchers.IO)

</details>

### Tema 3: Canales (Channel) y backpressure para colas de productores-consumidores · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar capacidad acotada (`channel(capacity = 16)`) para aplicar backpressure real: Evita desbordar la RAM con `Channel.UNLIMITED`
- cerrar el canal (`channel.close()`) cuando el productor termina: Avisa limpiamente a los workers que terminó el lote
- preferir `flow`/`stateflow` para la mayoría de casos y `channel` para fan-out de workers: Cada herramienta en su sitio exacto

> **Antes de empezar:** Mientras `Flow` es ideal para flujos de datos, un **`Channel<T>`** funciona como una cola bloqueante pero suspendida para repartir tareas entre varios workers concurrentes.

> **Problema real:** Necesitas que 4 corrutinas trabajadoras tomen pedidos de una cola sin procesar el mismo pedido dos veces.

> **Modelo mental:** Un `Channel` es un tubo postal entre corrutinas: un productor hace `send(pedido)` (se suspende si la capacidad está llena = backpressure natural) y varios workers hacen `for (p in canal)` repartiéndose cada elemento una sola vez.

#### Cómo funciona

```mermaid
flowchart LR
  Prod["Productor: channel.send(pedido)"] --> Ch["Channel(capacity=16)"]
  Ch --> W1["Worker 1"]
  Ch --> W2["Worker 2"]
```

1. **Usar capacidad acotada (`Channel(capacity = 16)`) para aplicar backpressure real:** Evita desbordar la RAM con `Channel.UNLIMITED`.
2. **Cerrar el canal (`channel.close()`) cuando el productor termina:** Avisa limpiamente a los workers que terminó el lote.
3. **Preferir `Flow`/`StateFlow` para la mayoría de casos y `Channel` para fan-out de workers:** Cada herramienta en su sitio exacto.

#### Glosario del tema
- **`Channel<T>`:** Primitiva de comunicación caliente punto-a-punto entre corrutinas donde cada elemento es recibido por un único consumidor.
- **Backpressure:** Freno natural que ralentiza al productor cuando los consumidores no pueden procesar más rápido.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Kotlin (aurora-kt)** · Carpeta única `~/labs/kotlin/aurora-kt` · Archivo que creas o editas ahora: `src/main/kotlin/aurora/ColaPedidosChannel.kt` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kotlin/aurora-kt`: `src/main/kotlin/aurora/BuscadorFlow.kt` · Comando para probarlo: `test -f src/main/kotlin/aurora/ColaPedidosChannel.kt && echo "ColaPedidosChannel.kt listo"`.

Asegúrate de estar dentro de `~/labs/kotlin/aurora-kt` y crea o actualiza `src/main/kotlin/aurora/ColaPedidosChannel.kt`:

```kotlin
package aurora

import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.launch

suspend fun procesarEnCola(skus: List<String>): Int = coroutineScope {
    val canal = Channel<String>(capacity = 8)
    launch {
        for (sku in skus) canal.send(sku)
        canal.close()
    }
    var contados = 0
    for (sku in canal) if (sku.isNotBlank()) contados++
    contados
}
```

Ejecuta en tu terminal dentro de `~/labs/kotlin/aurora-kt`:

```bash
test -f src/main/kotlin/aurora/ColaPedidosChannel.kt && echo "ColaPedidosChannel.kt listo"
```

El productor envía con backpressure (`capacity = 8`), cierra limpiamente el canal y el consumidor termina solo al agotar los elementos.

> **Salida esperada:**
> ```text
> ColaPedidosChannel.kt listo
> ```

> **Trampa común:** Olvidar llamar a `canal.close()`: el bucle `for (sku in canal)` del consumidor queda suspendido para siempre.

> **Si algo falla:**
> - **Nota:** Para eventos 1-a-muchos (donde todos los suscriptores deben recibir el evento) usa `SharedFlow`, no `Channel`.

> **Dudas frecuentes:**
> - *¿Qué hace `produce { ... }`?* Constructor de corrutina que crea y cierra el `Channel` automáticamente al terminar el bloque.

#### Ejercicio verificable 3
¿Qué diferencia clave existe entre `Channel` y `SharedFlow` cuando hay dos consumidores escuchando a la vez?

**Respuesta esperada:** En Channel cada elemento lo recibe un único consumidor (reparto de tareas), mientras en SharedFlow todos los suscriptores reciben la emisión

</details>

> **Hacia dónde vamos:** Ya tienes listo *Flujo reactivo del carrito con StateFlow y operadores de búsqueda en aurora-kt* dentro de `~/labs/kotlin/aurora-kt`. En el [Módulo 10: Proyecto final Kotlin](/curso/kotlin/10) continuaremos sobre estos mismos archivos para avanzar a **DSLs tipados, interoperabilidad Java y proyecto final master Kotlin**.
