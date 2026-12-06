# Módulo 4: Colecciones funcionales, lambdas y rendimiento con Sequence

> **De dónde venimos:** En el [Módulo 3: Interfaces y sealed class](/curso/kotlin/3) dejaste listo en `~/labs/kotlin/aurora-kt`: *Jerarquía sellada EstadoPago y estrategias de descuento con interfaces en aurora-kt*. Seguimos trabajando dentro de **la misma carpeta `~/labs/kotlin/aurora-kt`** de **Tienda Aurora Kotlin (aurora-kt)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Colecciones funcionales, lambdas y rendimiento con Sequence**.

## Aprende construyendo

### Tema 1: Lambdas, trailing lambda y transformaciones con filter y map · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- encadenar `filter`, `sortedbydescending` y `map`: Transformación declarativa clara
- usar nombres explícitos `{ prod -> ... }` en lambdas anidadas en lugar de `it`: Mantiene la legibilidad
- preferir `sumof { ... }` para sumar campos numéricos sin desbordamiento: Soporta `Long` directamente

> **Antes de empezar:** En lugar de escribir bucles `for` con listas temporales para filtrar y transformar productos, Kotlin te permite encadenar pasos legibles como una oración.

> **Problema real:** Bucles anidados de 25 líneas con variables acumuladoras difíciles de seguir.

> **Modelo mental:** Cuando el último parámetro de una función es una lambda, la sacas fuera de los paréntesis (`productos.filter { it.precio > 2000 }`) y `it` refiere al elemento actual.

#### Cómo funciona

```mermaid
flowchart LR
  List["listOf(productos)"] -->|"filter { it.stock > 0 }"| F["Activos"] -->|"map { it.sku }"| Out["Lista de SKUs"]
```

1. **Encadenar `filter`, `sortedByDescending` y `map`:** Transformación declarativa clara.
2. **Usar nombres explícitos `{ prod -> ... }` en lambdas anidadas en lugar de `it`:** Mantiene la legibilidad.
3. **Preferir `sumOf { ... }` para sumar campos numéricos sin desbordamiento:** Soporta `Long` directamente.

#### Glosario del tema
- **Trailing lambda:** Sintaxis de Kotlin que permite escribir la lambda fuera de los paréntesis cuando es el último argumento.
- **`it`:** Nombre implícito del único parámetro de una lambda corta.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Kotlin (aurora-kt)** · Carpeta única `~/labs/kotlin/aurora-kt` · Archivo que creas o editas ahora: `Colecciones.kt` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kotlin/aurora-kt`: `EstadosPedido.kt` · Comando para probarlo: `kotlinc Colecciones.kt -include-runtime -d colecciones.jar && java -jar colecciones.jar`.

Asegúrate de estar dentro de `~/labs/kotlin/aurora-kt` y crea o actualiza `Colecciones.kt`:

```kotlin
data class ItemCat(val sku: String, val categoria: String, val precio: Long, val stock: Int)

fun main() {
    val catalogo = listOf(
        ItemCat("CAF-001", "Bebidas", 1490L, 40),
        ItemCat("TEC-003", "Tecnologia", 8990L, 8),
        ItemCat("MON-005", "Tecnologia", 29900L, 0)
    )
    val disponibles = catalogo.filter { it.stock > 0 }.map { it.sku }
    val valorTotal = catalogo.sumOf { it.precio * it.stock }
    println("Disponibles: $disponibles | Valor inventario: $valorTotal centavos")
}
```

Ejecuta en tu terminal dentro de `~/labs/kotlin/aurora-kt`:

```bash
kotlinc Colecciones.kt -include-runtime -d colecciones.jar && java -jar colecciones.jar
```

En 2 líneas declarativas filtraste el catálogo disponible y calculaste el valor exacto del inventario.

> **Salida esperada:**
> ```text
> Disponibles: [CAF-001, TEC-003] | Valor inventario: 131520 centavos
> ```

> **Trampa común:** Anidar 3 lambdas usando `it` dentro de `it`: se vuelve indescifrable; nombra cada parámetro explícitamente cuando anides.

> **Si algo falla:**
> - **Nota:** `mapNotNull { ... }` combina `map` y descarte de `null` en un solo paso limpio.

> **Dudas frecuentes:**
> - *¿`filter` modifica la lista original?* No: devuelve una nueva lista inmutable dejando el original intacto.

#### Ejercicio verificable 1
¿Qué operador estándar de colecciones de Kotlin suma los valores `Long` devueltos por una lambda sobre cada elemento?

**Respuesta esperada:** sumOf

</details>

### Tema 2: Agrupar e indexar en O(1) con groupBy, associateBy y partition · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- indexar por sku con `associateby`: Búsquedas instantáneas en `O(1)`
- agrupar totales por categoría con `groupby` + `mapvalues`: Equivalente funcional al `GROUP BY` de SQL
- dividir disponibles vs agotados con `val (constock, agotados) = lista.partition { it.stock > 0 }`: Desestructuración limpia en 1 línea

> **Antes de empezar:** Buscar un producto en una `List` con `.find` recorre elemento por elemento (`O(n)`). Indexarlo con `associateBy { it.sku }` te da un `Map<String, Item>` con búsquedas en `O(1)`.

> **Problema real:** Un reporte busca precios dentro de un bucle sobre 10 000 pedidos usando `.find` sobre 5 000 productos (50 millones de comparaciones).

> **Modelo mental:** `groupBy` arma cubetas (`Map<Categoria, List<Item>>`); `associateBy` crea un diccionario por clave única (`Map<Sku, Item>`); `partition` divide la lista en dos mitades `(cumplen, noCumplen)`.

#### Cómo funciona

```mermaid
flowchart LR
  L["List<Item>"] -->|"associateBy { it.sku }"| M["Map<String, Item> O(1)"]
  L -->|"groupBy { it.categoria }"| G["Map<String, List<Item>>"]
```

1. **Indexar por SKU con `associateBy`:** Búsquedas instantáneas en `O(1)`.
2. **Agrupar totales por categoría con `groupBy` + `mapValues`:** Equivalente funcional al `GROUP BY` de SQL.
3. **Dividir disponibles vs agotados con `val (conStock, agotados) = lista.partition { it.stock > 0 }`:** Desestructuración limpia en 1 línea.

#### Glosario del tema
- **`associateBy`:** Transforma una colección en un `Map` indexado por la clave devuelta por la lambda.
- **`partition`:** Divide una lista en un `Pair<List<T>, List<T>>` según un predicado booleano.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Kotlin (aurora-kt)** · Carpeta única `~/labs/kotlin/aurora-kt` · Archivo que creas o editas ahora: `Agrupaciones.kt` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kotlin/aurora-kt`: `Colecciones.kt` · Comando para probarlo: `kotlinc Agrupaciones.kt -include-runtime -d agrupaciones.jar && java -jar agrupaciones.jar`.

Asegúrate de estar dentro de `~/labs/kotlin/aurora-kt` y crea o actualiza `Agrupaciones.kt`:

```kotlin
data class Articulo(val sku: String, val categoria: String, val stock: Int)

fun main() {
    val lista = listOf(
        Articulo("CAF-001", "Bebidas", 40),
        Articulo("TEC-003", "Tecnologia", 8),
        Articulo("MON-005", "Tecnologia", 0)
    )
    val porSku = lista.associateBy { it.sku }
    val (activos, agotados) = lista.partition { it.stock > 0 }
    println("Lookup O(1): ${porSku["TEC-003"]} | Activos=${activos.size} Agotados=${agotados.size}")
}
```

Ejecuta en tu terminal dentro de `~/labs/kotlin/aurora-kt`:

```bash
kotlinc Agrupaciones.kt -include-runtime -d agrupaciones.jar && java -jar agrupaciones.jar
```

Tanto `associateBy` como `partition` reemplazan docenas de líneas imperativas por intención cristalina.

> **Salida esperada:**
> ```text
> Lookup O(1): Articulo(sku=TEC-003, categoria=Tecnologia, stock=8) | Activos=2 Agotados=1
> ```

> **Trampa común:** Usar `associateBy` cuando existen claves repetidas: la última fila sobrescribe silenciosamente a las anteriores (usa `groupBy` si hay duplicados).

> **Si algo falla:**
> - **Contar ocurrencias por categoría eficientemente:** `lista.groupingBy { it.categoria }.eachCount()` evita crear listas intermedias.

> **Dudas frecuentes:**
> - *¿Qué hace `flatMap`?* Aplana listas dentro de listas (por ejemplo, todos los ítems de todos los pedidos en una sola lista).

#### Ejercicio verificable 2
¿Qué diferencia hay entre `groupBy { it.categoria }` y `associateBy { it.sku }`?

**Respuesta esperada:** groupBy devuelve Map<K, List<V>> conservando todos los elementos por clave, mientras associateBy devuelve Map<K, V> asumiendo claves únicas

</details>

### Tema 3: Evaluación perezosa con asSequence() para colecciones grandes · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar `list` normal para colecciones pequeñas (<1 000 elementos): Más simple y rápido en listas chicas
- usar `.assequence()` en colecciones grandes con múltiples transformaciones o `.first()` / `.take(n)`: Ahorra memoria y CPU
- terminar la secuencia con una operación terminal (`tolist()`, `first()`, `count()`): Sin operación terminal, la secuencia no ejecuta nada

> **Antes de empezar:** En listas normales, encadenar `.filter().map().take(5)` crea una lista intermedia nueva en memoria en CADA paso. Con `.asSequence()` cada elemento atraviesa toda la tubería uno por uno y se detiene al conseguir 5.

> **Problema real:** Procesar 500 000 registros con 4 pasos de `filter/map` duplica el uso de RAM y dispara pausas del recolector de basura.

> **Modelo mental:** `List` es procesar las 500 000 cajas en el paso 1 antes de pasar al paso 2; `Sequence` es una cinta transportadora que procesa elemento por elemento y para en cuanto `take(5)` o `first()` termina.

#### Cómo funciona

```mermaid
flowchart LR
  Seq["lista.asSequence()"] -->|"1 elemento a la vez"| Ops["filter -> map -> take(2)"] --> List["toList() (sin listas intermedias)"]
```

1. **Usar `List` normal para colecciones pequeñas (<1 000 elementos):** Más simple y rápido en listas chicas.
2. **Usar `.asSequence()` en colecciones grandes con múltiples transformaciones o `.first()` / `.take(n)`:** Ahorra memoria y CPU.
3. **Terminar la secuencia con una operación terminal (`toList()`, `first()`, `count()`):** Sin operación terminal, la secuencia no ejecuta nada.

#### Glosario del tema
- **`Sequence<T>`:** Colección evaluada perezosamente elemento por elemento (equivalente idiomático a `Stream` de Java).
- **Operación terminal:** Operación final (`toList`, `sum`, `first`) que dispara la evaluación de una `Sequence`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Kotlin (aurora-kt)** · Carpeta única `~/labs/kotlin/aurora-kt` · Archivo que creas o editas ahora: `Secuencias.kt` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kotlin/aurora-kt`: `Agrupaciones.kt` · Comando para probarlo: `kotlinc Secuencias.kt -include-runtime -d secuencias.jar && java -jar secuencias.jar`.

Asegúrate de estar dentro de `~/labs/kotlin/aurora-kt` y crea o actualiza `Secuencias.kt`:

```kotlin
fun main() {
    val primerosPares = (1..1_000_000)
        .asSequence()
        .filter { it % 2 == 0 }
        .map { it * 10 }
        .take(3)
        .toList()
    println("Primeros 3 sin crear lista de 1 millon: $primerosPares")
}
```

Ejecuta en tu terminal dentro de `~/labs/kotlin/aurora-kt`:

```bash
kotlinc Secuencias.kt -include-runtime -d secuencias.jar && java -jar secuencias.jar
```

Solo se evaluaron los primeros 6 números del millón gracias a la evaluación perezosa.

> **Salida esperada:**
> ```text
> Primeros 3 sin crear lista de 1 millon: [20, 40, 60]
> ```

> **Trampa común:** Usar `asSequence()` en una lista de 5 elementos con un solo `.map`: añade sobrecarga innecesaria sin beneficio.

> **Si algo falla:**
> - **Operaciones con estado (`sorted`):** `sorted()` en una secuencia sí necesita recolectar todos los elementos para ordenar, así que pon `filter` siempre ANTES de `sorted`.

> **Dudas frecuentes:**
> - *¿Las `Sequence` de Kotlin se pueden recorrer varias veces?* En general sí (a diferencia de Java `Stream` que se agota tras un uso), salvo secuencias ligadas a I/O.

#### Ejercicio verificable 3
¿Por qué `(1..1_000_000).asSequence().filter(...).take(3).toList()` es mucho más eficiente que hacerlo sin `asSequence()`?

**Respuesta esperada:** Porque evalúa perezosamente elemento por elemento y se detiene al hallar 3 sin crear listas intermedias de cientos de miles de elementos

</details>

> **Hacia dónde vamos:** Ya tienes listo *Pipeline funcional de analítica de catálogo sobre colecciones en aurora-kt* dentro de `~/labs/kotlin/aurora-kt`. En el [Módulo 5: Extensiones y Scope Functions](/curso/kotlin/5) continuaremos sobre estos mismos archivos para avanzar a **Funciones de extensión, Scope Functions (let, apply, run, also) y delegados**.
