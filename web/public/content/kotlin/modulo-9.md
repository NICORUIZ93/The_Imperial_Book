# Módulo 9: Programación reactiva con Flow, StateFlow, SharedFlow y operadores

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Programación reactiva con Flow, StateFlow, SharedFlow y operadores**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Flow frío vs StateFlow caliente: el modelo mental exacto**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Programación reactiva con Flow, StateFlow, SharedFlow y operadores**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Kotlin distingue en el propio sistema de tipos entre referencias anulables (`T?`) y no anulables (`T`), eliminando gran parte de los `NullPointerException` en compilación. Las funciones de orden superior, clases de datos (`data class`), `sealed class` y **corrutinas** permiten modelar estados exhaustivos y asincronía secuencial sin bloquear hilos. En este módulo aplicas exactamente ese principio al trabajar con **Programación reactiva con Flow, StateFlow, SharedFlow y operadores**.

**Ficha conceptual (las 5 preguntas clave para Programación reactiva con Flow, StateFlow, SharedFlow y operadores):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Programación reactiva con Flow, StateFlow, SharedFlow y operadores** dentro de `kotlin`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Programación reactiva con Flow, StateFlow, SharedFlow y operadores** en proyectos de kotlin. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `kotlin`. |
| **Por qué se aplica aquí** | Porque dominar **Programación reactiva con Flow, StateFlow, SharedFlow y operadores** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Programación reactiva con Flow, StateFlow, SharedFlow y operadores**. |


### Tema 1: Flow frío vs StateFlow caliente: el modelo mental exacto · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- exponer estado mutable interno como `_estado = mutablestateflow(...)` y público inmutable `val estado: stateflow<...> = _estado.asstateflow()`: Encapsulamiento estándar en Android y backend Kotlin
- actualizar de forma atómica y thread-safe con `_estado.update { actual -> ... }`: Evita condiciones de carrera entre dos corrutinas
- usar `sharedflow` para eventos puntuales (ej. notificaciones) que no deben repetirse como estado: Separa estado de eventos

**Problema real:** Confundir un `Flow` frío con un `StateFlow` hace que cada suscriptor dispare de nuevo una llamada HTTP duplicada.

**Modelo mental:** Un **`Flow` frío** es una película bajo demanda (empieza desde el minuto 0 cada vez que alguien llama a `.collect`); un **`StateFlow` caliente** es una pizarra en vivo que siempre guarda el último estado actual y avisa a todos los observadores cuando cambia.

#### Cómo funciona

```mermaid
flowchart LR
  Cold["Flow frío: corre solo al hacer collect()"] --- Hot["StateFlow: siempre tiene .value actual compartido"]
```

1. **Exponer estado mutable interno como `_estado = MutableStateFlow(...)` y público inmutable `val estado: StateFlow<...> = _estado.asStateFlow()`:** Encapsulamiento estándar en Android y backend Kotlin.
2. **Actualizar de forma atómica y thread-safe con `_estado.update { actual -> ... }`:** Evita condiciones de carrera entre dos corrutinas.
3. **Usar `SharedFlow` para eventos puntuales (ej. notificaciones) que no deben repetirse como estado:** Separa estado de eventos.

#### Conceptos clave
- **`StateFlow<T>`:** Flujo caliente que siempre mantiene un valor actual y emite solo cuando el nuevo valor es distinto (`!=`).
- **`.update { ... }`:** Operación atómica compare-and-set para actualizar un `MutableStateFlow` sin perder cambios concurrentes.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
EstadoCarritoFlow.kt listo
```

> **Trampa común:** Hacer `_carrito.value = _carrito.value.agregar(item)` desde múltiples hilos: puede perder actualizaciones simultáneas; usa siempre `_carrito.update { ... }`.

**Si algo falla:**
- **Nota:** `StateFlow` compara usando `equals()`, por eso usar `data class` inmutables como estado es fundamental.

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

**Problema real:** Una respuesta lenta de `"ca"` llega DESPUÉS que `"cafe"` y sobreescribe los resultados correctos en pantalla.

**Modelo mental:** `debounce(300)` espera una pausa al teclear; `distinctUntilChanged()` ignora duplicados; `flatMapLatest` cancela automáticamente la búsqueda vieja apenas llega una tecla nueva.

#### Cómo funciona

```mermaid
flowchart LR
  Q["Flow<String> teclas"] --> D["debounce(300)"] --> U["distinctUntilChanged()"] --> F["flatMapLatest { buscar(it) }"]
```

1. **Cambiar el dispatcher del productor con `.flowOn(Dispatchers.IO)`:** Solo afecta a los operadores situados ARRIBA de `flowOn`.
2. **Capturar errores del flujo limpiamente con `.catch { emit(...) }`:** Manejo declarativo de errores aguas arriba.
3. **Cancelar búsquedas obsoletas con `flatMapLatest`:** Cero resultados desordenados por carreras de red.

#### Conceptos clave
- **`flatMapLatest`:** Transforma cada emisión en un nuevo `Flow` cancelando automáticamente el flujo anterior apenas llega un valor nuevo.
- **`flowOn(dispatcher)`:** Cambia el contexto de ejecución de todos los operadores anteriores (aguas arriba) en un `Flow`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
BuscadorFlow.kt listo
```

> **Trampa común:** Intentar llamar a `withContext(Dispatchers.IO) { emit(x) }` dentro de un constructor `flow { ... }`: viola la preservación de contexto y lanza excepción; usa siempre `.flowOn(Dispatchers.IO)`.

**Si algo falla:**
- **Backpressure:** Si el productor emite más rápido de lo que el consumidor procesa, usa `.buffer()` o `.conflate()` (conserva solo el último valor).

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

**Problema real:** Necesitas que 4 corrutinas trabajadoras tomen pedidos de una cola sin procesar el mismo pedido dos veces.

**Modelo mental:** Un `Channel` es un tubo postal entre corrutinas: un productor hace `send(pedido)` (se suspende si la capacidad está llena = backpressure natural) y varios workers hacen `for (p in canal)` repartiéndose cada elemento una sola vez.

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

#### Conceptos clave
- **`Channel<T>`:** Primitiva de comunicación caliente punto-a-punto entre corrutinas donde cada elemento es recibido por un único consumidor.
- **Backpressure:** Freno natural que ralentiza al productor cuando los consumidores no pueden procesar más rápido.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
ColaPedidosChannel.kt listo
```

**Trampa común:** Olvidar llamar a `canal.close()`: el bucle `for (sku in canal)` del consumidor queda suspendido para siempre.

**Si algo falla:**
- **Nota:** Para eventos 1-a-muchos (donde todos los suscriptores deben recibir el evento) usa `SharedFlow`, no `Channel`.

#### Ejercicio verificable 3
¿Qué diferencia clave existe entre `Channel` y `SharedFlow` cuando hay dos consumidores escuchando a la vez?

**Respuesta esperada:** En Channel cada elemento lo recibe un único consumidor (reparto de tareas), mientras en SharedFlow todos los suscriptores reciben la emisión

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Flow frío vs StateFlow caliente: el modelo mental exacto**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Programación reactiva con Flow, StateFlow, SharedFlow y operadores** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un desarrollador escribe `usuario!!.nombre` para silenciar al compilador y en producción cae con `NullPointerException`. ¿Qué operador (`?.` + `?:`) reemplaza al `!!` de forma segura?

#### Procedimiento recomendado antes de programar (Programación reactiva con Flow, StateFlow, SharedFlow y operadores)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Programación reactiva con Flow, StateFlow, SharedFlow y operadores** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Programación reactiva con Flow, StateFlow, SharedFlow y operadores** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Programación reactiva con Flow, StateFlow, SharedFlow y operadores** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Programación reactiva con Flow, StateFlow, SharedFlow y operadores** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Programación reactiva con Flow, StateFlow, SharedFlow y operadores** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Programación reactiva con Flow, StateFlow, SharedFlow y operadores** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 8](/curso/kotlin/8) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 10](/curso/kotlin/10).
