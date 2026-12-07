# Módulo 4: Colecciones funcionales, lambdas y rendimiento con Sequence

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Colecciones funcionales, lambdas y rendimiento con Sequence**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Lambdas, trailing lambda y transformaciones con filter y map**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Colecciones funcionales, lambdas y rendimiento con Sequence**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Kotlin distingue en el propio sistema de tipos entre referencias anulables (`T?`) y no anulables (`T`), eliminando gran parte de los `NullPointerException` en compilación. Las funciones de orden superior, clases de datos (`data class`), `sealed class` y **corrutinas** permiten modelar estados exhaustivos y asincronía secuencial sin bloquear hilos. En este módulo aplicas exactamente ese principio al trabajar con **Colecciones funcionales, lambdas y rendimiento con Sequence**.

**Ficha conceptual (las 5 preguntas clave para Colecciones funcionales, lambdas y rendimiento con Sequence):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Colecciones funcionales, lambdas y rendimiento con Sequence** dentro de `kotlin`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Colecciones funcionales, lambdas y rendimiento con Sequence** en proyectos de kotlin. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `kotlin`. |
| **Por qué se aplica aquí** | Porque dominar **Colecciones funcionales, lambdas y rendimiento con Sequence** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Colecciones funcionales, lambdas y rendimiento con Sequence**. |


### Tema 1: Lambdas, trailing lambda y transformaciones con filter y map · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- encadenar `filter`, `sortedbydescending` y `map`: Transformación declarativa clara
- usar nombres explícitos `{ prod -> ... }` en lambdas anidadas en lugar de `it`: Mantiene la legibilidad
- preferir `sumof { ... }` para sumar campos numéricos sin desbordamiento: Soporta `Long` directamente

**Problema real:** Bucles anidados de 25 líneas con variables acumuladoras difíciles de seguir.

**Modelo mental:** Cuando el último parámetro de una función es una lambda, la sacas fuera de los paréntesis (`productos.filter { it.precio > 2000 }`) y `it` refiere al elemento actual.

#### Cómo funciona

```mermaid
flowchart LR
  List["listOf(productos)"] -->|"filter { it.stock > 0 }"| F["Activos"] -->|"map { it.sku }"| Out["Lista de SKUs"]
```

1. **Encadenar `filter`, `sortedByDescending` y `map`:** Transformación declarativa clara.
2. **Usar nombres explícitos `{ prod -> ... }` en lambdas anidadas en lugar de `it`:** Mantiene la legibilidad.
3. **Preferir `sumOf { ... }` para sumar campos numéricos sin desbordamiento:** Soporta `Long` directamente.

#### Conceptos clave
- **Trailing lambda:** Sintaxis de Kotlin que permite escribir la lambda fuera de los paréntesis cuando es el último argumento.
- **`it`:** Nombre implícito del único parámetro de una lambda corta.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Disponibles: [CAF-001, TEC-003] | Valor inventario: 131520 centavos
```

> **Trampa común:** Anidar 3 lambdas usando `it` dentro de `it`: se vuelve indescifrable; nombra cada parámetro explícitamente cuando anides.

**Si algo falla:**
- **Nota:** `mapNotNull { ... }` combina `map` y descarte de `null` en un solo paso limpio.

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

**Problema real:** Un reporte busca precios dentro de un bucle sobre 10 000 pedidos usando `.find` sobre 5 000 productos (50 millones de comparaciones).

**Modelo mental:** `groupBy` arma cubetas (`Map<Categoria, List<Item>>`); `associateBy` crea un diccionario por clave única (`Map<Sku, Item>`); `partition` divide la lista en dos mitades `(cumplen, noCumplen)`.

#### Cómo funciona

```mermaid
flowchart LR
  L["List<Item>"] -->|"associateBy { it.sku }"| M["Map<String, Item> O(1)"]
  L -->|"groupBy { it.categoria }"| G["Map<String, List<Item>>"]
```

1. **Indexar por SKU con `associateBy`:** Búsquedas instantáneas en `O(1)`.
2. **Agrupar totales por categoría con `groupBy` + `mapValues`:** Equivalente funcional al `GROUP BY` de SQL.
3. **Dividir disponibles vs agotados con `val (conStock, agotados) = lista.partition { it.stock > 0 }`:** Desestructuración limpia en 1 línea.

#### Conceptos clave
- **`associateBy`:** Transforma una colección en un `Map` indexado por la clave devuelta por la lambda.
- **`partition`:** Divide una lista en un `Pair<List<T>, List<T>>` según un predicado booleano.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Lookup O(1): Articulo(sku=TEC-003, categoria=Tecnologia, stock=8) | Activos=2 Agotados=1
```

> **Trampa común:** Usar `associateBy` cuando existen claves repetidas: la última fila sobrescribe silenciosamente a las anteriores (usa `groupBy` si hay duplicados).

**Si algo falla:**
- **Contar ocurrencias por categoría eficientemente:** `lista.groupingBy { it.categoria }.eachCount()` evita crear listas intermedias.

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

**Problema real:** Procesar 500 000 registros con 4 pasos de `filter/map` duplica el uso de RAM y dispara pausas del recolector de basura.

**Modelo mental:** `List` es procesar las 500 000 cajas en el paso 1 antes de pasar al paso 2; `Sequence` es una cinta transportadora que procesa elemento por elemento y para en cuanto `take(5)` o `first()` termina.

#### Cómo funciona

```mermaid
flowchart LR
  Seq["lista.asSequence()"] -->|"1 elemento a la vez"| Ops["filter -> map -> take(2)"] --> List["toList() (sin listas intermedias)"]
```

1. **Usar `List` normal para colecciones pequeñas (<1 000 elementos):** Más simple y rápido en listas chicas.
2. **Usar `.asSequence()` en colecciones grandes con múltiples transformaciones o `.first()` / `.take(n)`:** Ahorra memoria y CPU.
3. **Terminar la secuencia con una operación terminal (`toList()`, `first()`, `count()`):** Sin operación terminal, la secuencia no ejecuta nada.

#### Conceptos clave
- **`Sequence<T>`:** Colección evaluada perezosamente elemento por elemento (equivalente idiomático a `Stream` de Java).
- **Operación terminal:** Operación final (`toList`, `sum`, `first`) que dispara la evaluación de una `Sequence`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Primeros 3 sin crear lista de 1 millon: [20, 40, 60]
```

**Trampa común:** Usar `asSequence()` en una lista de 5 elementos con un solo `.map`: añade sobrecarga innecesaria sin beneficio.

**Si algo falla:**
- **Operaciones con estado (`sorted`):** `sorted()` en una secuencia sí necesita recolectar todos los elementos para ordenar, así que pon `filter` siempre ANTES de `sorted`.

#### Ejercicio verificable 3
¿Por qué `(1..1_000_000).asSequence().filter(...).take(3).toList()` es mucho más eficiente que hacerlo sin `asSequence()`?

**Respuesta esperada:** Porque evalúa perezosamente elemento por elemento y se detiene al hallar 3 sin crear listas intermedias de cientos de miles de elementos

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Lambdas, trailing lambda y transformaciones con filter y map**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Colecciones funcionales, lambdas y rendimiento con Sequence** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Una `data class` guarda una lista mutable (`var items: MutableList<String>`) y dos copias comparten la misma referencia. ¿Por qué conviene preferir propiedades `val` y colecciones inmutables?

#### Procedimiento recomendado antes de programar (Colecciones funcionales, lambdas y rendimiento con Sequence)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Colecciones funcionales, lambdas y rendimiento con Sequence** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Colecciones funcionales, lambdas y rendimiento con Sequence** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Colecciones funcionales, lambdas y rendimiento con Sequence** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Colecciones funcionales, lambdas y rendimiento con Sequence** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Colecciones funcionales, lambdas y rendimiento con Sequence** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Colecciones funcionales, lambdas y rendimiento con Sequence** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 3](/curso/kotlin/3) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 5](/curso/kotlin/5).
