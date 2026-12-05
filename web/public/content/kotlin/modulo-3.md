# Módulo 3: Programación funcional: lambdas, colecciones y scope functions

> **Tu punto de partida real:** Ya diseñas modelos cerrados y extensiones. Ahora aprovechas la potencia funcional de Kotlin: funciones como valores de primera clase, optimización sin costo de objetos mediante `inline`, pipelines sobre listas frente a `Sequence` perezosa y uso limpio de `let`, `apply`, `also`, `run` y `with`.

> **De dónde venimos:** En el [Módulo 2: Sealed y extensiones](/curso/kotlin/2) cerraste *Máquina de estados exhaustiva con sealed interface, delegación by y utilidades por extensión*. Ahora abres `~/labs/kotlin/m3` dentro del proyecto **Núcleo de reglas en Kotlin** para dar el siguiente paso lógico: **Programación funcional: lambdas, colecciones y scope functions**.

## Aprende construyendo

### Tema 1: Lambdas, tipos función y funciones de orden superior con `inline` · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- declarar parámetros con tipo función `(A, B) -> R` y pasar lambdas usando **trailing lambda syntax**;
- usar el parámetro implícito `it` cuando es claro y nombrar parámetros explícitamente en lambdas largas;
- eliminar el costo de crear objetos lambda en memoria marcando utilidades de orden superior con **`inline`**.

> **Antes de seguir:** En Kotlin las funciones son ciudadanos de primera clase: puedes guardar una función en una variable, recibirla como parámetro de otra función y devolverla como resultado.

> **Problema real:** Repites en diez sitios el mismo bloque `val inicio = System.nanoTime(); ...; loguearDuracion(...)` o bloques `try { abrir(); ... } finally { cerrar() }`. Si escribes una función envoltorio normal en un bucle caliente, crear miles de instancias lambda en la JVM añade presión al recolector de basura.

> **Modelo mental:** Una **función de orden superior** es un molde reutilizable que recibe un "hueco de comportamiento" (`accion: () -> T`). Cuando el último parámetro es una función, Kotlin te deja sacar las llaves fuera del paréntesis (`medirTiempo { procesarDatos() }`) pareciendo sintaxis nativa del lenguaje. Y al marcar la función con **`inline`**, el compilador **copia y pega el cuerpo del molde y de la lambda directo en el punto de llamada**, logrando abstracción total con **cero objetos extra en runtime**.

#### Cómo funciona

```mermaid
flowchart LR
  HOF["inline fun medir(bloque: () -> T): T"] -->|"Al compilar en llamada"| Inline["Código insertado directo sin crear objeto Function0"]
  Lam["lista.filter { x -> x > 10 }"] -->|"Trailing lambda (1 arg)"| It["lista.filter { it > 10 }"]
```

1. **Tipos función:** `(Int, Int) -> Boolean` significa "una función que recibe dos `Int` y devuelve `Boolean`". Con `() -> Unit` recibe nada y no retorna valor útil.
2. **Trailing lambda & `it`:** Si una lambda es el único argumento, puedes omitir los paréntesis (`run { ... }`, `repeat(3) { ... }`). Si tiene un solo parámetro, se llama `it` por defecto, pero dale un nombre claro (`usuario -> ...`) cuando anides lambdas.
3. **Cuándo usar `inline`:** Úsalo en funciones pequeñas que reciben lambdas (como `let`, `filter`, `medirTiempo`), no sobre funciones enormes sin parámetros lambda.

#### Glosario del tema
- **Función de orden superior:** Función que recibe una o más funciones como parámetros o devuelve otra función como resultado.
- **`inline fun`:** Modificador que instruye al compilador a inyectar el bytecode de la función y de sus lambdas directamente en cada lugar donde se invoca, evitando instanciar objetos función.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Núcleo de reglas en Kotlin** · Carpeta `~/labs/kotlin/m3` · Archivo/entorno terminal en `~/labs/kotlin/m3` · Estado previo: arrancas limpio en `~/labs/kotlin/m3` tras completar la preparación inicial del capítulo · Ejecución: `mkdir -p /tmp/lab-kt-m3`.

Implementa una función `inline` de reintentos y medición de tiempo en Kotlin puro invocándola con sintaxis *trailing lambda*:

```bash
mkdir -p /tmp/lab-kt-m3
cat << 'EOF' > /tmp/lab-kt-m3/Lambdas.kt
inline fun <T> medirMs(etiqueta: String, accion: () -> T): T {
    val inicio = System.nanoTime()
    val resultado = accion()
    val ms = (System.nanoTime() - inicio) / 1_000_000.0
    println("[$etiqueta] completado en ${"%.2f".format(ms)} ms")
    return resultado
}

fun filtrarAplicando(numeros: List<Int>, criterio: (Int) -> Boolean): List<Int> =
    numeros.filter(criterio)

fun main() {
    val suma = medirMs("Calculo") {
        (1..100_000).sum()
    }
    println("Suma: $suma")
    val grandes = filtrarAplicando(listOf(3, 12, 7, 25)) { n -> n > 10 }
    println("Mayores a 10: $grandes")
}
EOF
kotlinc /tmp/lab-kt-m3/Lambdas.kt -include-runtime -d /tmp/lab-kt-m3/lam.jar
java -jar /tmp/lab-kt-m3/lam.jar
rm -rf /tmp/lab-kt-m3
```

> **Salida esperada:** Imprime `[Calculo] completado en ... ms`, `Suma: ...` y `Mayores a 10: [12, 25]`.

> **Trampa común:** Hacer `return` directo sin etiqueta dentro de una lambda **no inline** (no compila) frente a dentro de una lambda **`inline`**: dentro de una función `inline`, un `return` seco sale de la función exterior completa (*non-local return*). Para salir solo de la lambda usa siempre `return@etiqueta` (por ejemplo `return@forEach`), o marca el parámetro como `crossinline` si no debe permitir retornos locales externos.

> **Si algo falla:**
> - **Aviso del compilador `Expected performance impact from inlining is insignificant`:** Pusiste `inline` en una función que no recibe parámetros de tipo función (ni usa `reified`); quita `inline` en funciones comunes.

> **Dudas frecuentes:**
> - *¿Cómo ignoro un parámetro que no necesito dentro de una lambda de dos parámetros (como al iterar un mapa)?* Usa guion bajo `_`: `mapa.forEach { (_, valor) -> println(valor) }`.

#### Ejercicio verificable 1
Cuando una función recibe un parámetro de tipo `(String) -> Int` como **último** parámetro, ¿cómo permite llamarla la sintaxis de *trailing lambda* de Kotlin?

**Respuesta esperada:** Sacando las llaves { ... } de la lambda fuera de los paréntesis de llamada
</details>

### Tema 2: Transformar datos con `map`, `filter`, `groupBy`, `fold` y `Sequences` perezosas · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- encadenar transformaciones legibles sobre colecciones sin bucles con variables acumuladoras mutables;
- agrupar y reducir datos con **`groupBy`**, **`associateBy`**, **`flatMap`** y **`fold`**;
- evitar listas intermedias innecesarias en cadenas largas o grandes volúmenes cambiando a **`asSequence()`**.

> **Antes de seguir:** En colecciones estándar (`List`), **cada** `.filter`, `.map` y `.sorted` recorre toda la lista y crea una nueva `List` intermedia en memoria antes de pasar al paso siguiente. En 20 elementos no importa; en 500.000 elementos seguidos de `.take(5)` desperdicias casi todo el trabajo.

> **Problema real:** Lees 200.000 registros, aplicas `registros.filter { ... }.map { ... }.firstOrNull()` y el programa procesa y asigna en memoria 200.000 objetos transformados aunque solo necesitaba el **primero** que cumpliera el filtro.

> **Modelo mental:** Las colecciones normales (`List`) trabajan **por capas horizontales (eager)**: cocinan los 200.000 platos del paso 1 antes de empezar a emplatar el paso 2. Una **`Sequence` (`asSequence()`)** trabaja **en línea de montaje vertical (lazy)**: toma el elemento #1, lo pasa por `filter` y `map`, y si ya encontraste lo que querías (`.first()`, `.take(3)`), **detiene la cinta al instante sin tocar los otros 199.999 elementos**.

#### Cómo funciona

```mermaid
flowchart LR
  Eager["List (Eager): filter(100k) -> crea lista -> map(50k) -> crea lista -> take(3)"]
  Lazy["asSequence() (Lazy): elem1 -> filter -> map -> take(3) y PARA"]
```

1. **Operadores esenciales:** `map` transforma 1-a-1; `filter` descarta; `flatMap` aplana listas anidadas; `groupBy { it.categoria }` devuelve `Map<Categoria, List<Item>>`; `fold(inicial) { acc, x -> ... }` acumula un resumen total.
2. **Evaluación perezosa (`Sequence`):** Las transformaciones intermedias (`map`, `filter`) en una `Sequence` no ejecutan nada hasta que invocas una operación **terminal** (`toList()`, `first()`, `sum()`, `count()`).
3. **Regla práctica de rendimiento:** Usa `List` normal para colecciones pequeñas o pasos únicos (`< 1.000` elementos); cambia a `.asSequence()` cuando encadenes **3 o más pasos** sobre miles de elementos o uses terminación temprana como `first`/`take`.

#### Glosario del tema
- **`Sequence<T>`:** Contenedor evaluado de forma perezosa (*lazy*) elemento por elemento sin asignar colecciones intermedias entre operadores.
- **`groupBy` vs `associateBy`:** `groupBy` agrupa múltiples elementos bajo cada clave (`Map<K, List<V>>`); `associateBy` indexa asumiendo clave única (`Map<K, V>`, ganando el último si hay colisión).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Núcleo de reglas en Kotlin** · Carpeta `~/labs/kotlin/m3` · Archivo/entorno terminal en `~/labs/kotlin/m3` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/kotlin/m3` · Ejecución: `mkdir -p /tmp/lab-kt-seq`.

Compara en vivo el orden de ejecución *eager* (`List`) frente a *lazy* (`asSequence()`) con `.take(2)`, y calcula estadísticas por categoría usando `groupBy` y `fold`:

```bash
mkdir -p /tmp/lab-kt-seq
cat << 'EOF' > /tmp/lab-kt-seq/ColeccionesFuncionales.kt
data class Venta(val categoria: String, val monto: Double)

fun main() {
    val ventas = listOf(
        Venta("Libros", 25.0),
        Venta("Tech", 120.0),
        Venta("Libros", 15.0),
        Venta("Tech", 80.0)
    )

    val totalesPorCat = ventas
        .groupBy { it.categoria }
        .mapValues { (_, items) -> items.fold(0.0) { acc, v -> acc + v.monto } }
    println("Totales: $totalesPorCat")

    var pasosEager = 0
    (1..1000).filter { pasosEager++; it % 2 == 0 }.map { pasosEager++; it * 10 }.take(2)

    var pasosLazy = 0
    (1..1000).asSequence().filter { pasosLazy++; it % 2 == 0 }.map { pasosLazy++; it * 10 }.take(2).toList()

    println("Operaciones Eager: $pasosEager vs Lazy Sequence: $pasosLazy")
}
EOF
kotlinc /tmp/lab-kt-seq/ColeccionesFuncionales.kt -include-runtime -d /tmp/lab-kt-seq/seq.jar
java -jar /tmp/lab-kt-seq/seq.jar
rm -rf /tmp/lab-kt-seq
```

> **Salida esperada:** Imprime `Totales: {Libros=40.0, Tech=200.0}` y demuestra `Operaciones Eager: 1500 vs Lazy Sequence: 6` (un ahorro masivo al detenerse apenas completó los 2 elementos buscados).

> **Trampa común:** Olvidar la operación terminal (`.toList()`, `.sum()`, `.forEach`) al final de una `Sequence`: las lambdas internas jamás se ejecutarán y al imprimir la secuencia verás solo `TransformingSequence@...`.

> **Si algo falla:**
> - **Usaste `reduce` sobre una lista vacía:** `reduce` lanza `UnsupportedOperationException` si la lista está vacía; usa `fold(valorInicial)` o `reduceOrNull()` para seguridad total.

> **Dudas frecuentes:**
> - *¿Puedo crear una secuencia infinita de números en Kotlin?* Sí: `generateSequence(1) { it * 2 }.take(5).toList()` genera `[1, 2, 4, 8, 16]` sin colgar la memoria porque solo calcula bajo demanda.

#### Ejercicio verificable 2
Si encadenas `.asSequence().filter { ... }.map { ... }` sin llamar a `.toList()`, `.first()` ni otra operación terminal al final, ¿qué ocurre con las lambdas de `filter` y `map`?

**Respuesta esperada:** No se ejecutan|no se evalúan porque Sequence es perezosa
</details>

### Tema 3: Scope functions con criterio real: `let`, `run`, `apply`, `also` y `with` · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir exactamente las cinco *scope functions* de Kotlin por dos ejes simples: **objeto receptor (`this` vs `it`)** y **valor de retorno (el objeto mismo vs resultado de la lambda)**;
- elegir la función idiomática correcta para cada caso (`let`, `apply`, `also`, `run`, `with`);
- evitar el abuso ilegible de encadenar múltiples scope functions anidadas.

> **Antes de seguir:** Las 5 *scope functions* no hacen nada mágico que no puedas hacer con variables normales; existen para hacer más claro el propósito de un bloque corto cuando configuras un objeto, transformas un anulable o insertas un efecto secundario.

> **Problema real:** Un desarrollador mezcla `let`, `apply` y `run` al azar en cada línea, anidando tres bloques donde nadie sabe a qué objeto apunta `it` o `this` en el nivel interior ni qué valor devuelve el bloque entero.

> **Modelo mental:** Memoriza una única matriz de 2x2 y jamás volverás a dudar. Pregúntate dos cosas: **1) ¿Qué devuelve?** Si quieres **el objeto mismo** para seguir usándolo, es **`apply`** (usa `this`, ideal para configurar propiedades al crear) o **`also`** (usa `it`, ideal para efectos secundarios como loguear o validar sin tocar el objeto). Si quieres el **resultado de la última línea**, usa **`let`** (usa `it`, ideal tras `?.` en anulables) o **`run` / `with`** (usa `this`, ideal para calcular algo llamando varios métodos de un objeto).

#### Cómo funciona

```mermaid
flowchart LR
  Q{"¿Qué necesitas que devuelva?"} -->|"El mismo objeto original"| Obj["apply (this: configurar) / also (it: loguear o auditar)"]
  Q -->|"El resultado de la lambda"| Res["let (it: nulos y mapear) / run o with (this: calcular)"]
```

1. **`apply` (`this` -> objeto):** Configurar un objeto mutable al construirlo (`StringBuilder().apply { append("A"); append("B") }`).
2. **`also` (`it` -> objeto):** Inspección o efecto lateral en medio de una cadena (`crearUsuario().also { log("Creado ${it.id}") }`).
3. **`let` (`it` -> resultado):** Transformar únicamente cuando algo no es nulo (`email?.let { enviarCorreo(it) }`), o limitar el alcance de una variable temporal. `run` / `with` agrupan llamadas sobre un mismo receptor (`this`) devolviendo el cálculo final.

#### Glosario del tema
- **Scope function:** Función de orden superior de la biblioteca estándar (`let`, `run`, `with`, `apply`, `also`) que ejecuta un bloque de código dentro del contexto de un objeto.
- **Receptor `this` vs argumento `it`:** En `apply`/`run`/`with` accedes directo a los miembros del objeto (`this` implícito); en `let`/`also` el objeto entra nombrado como `it` (renombrable).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Núcleo de reglas en Kotlin** · Carpeta `~/labs/kotlin/m3` · Archivo/entorno `AnalizadorLogs.kt` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/kotlin/m3` · Ejecución: `mkdir -p /tmp/lab-kt-scope`.

Observa cada una de las cinco *scope functions* aplicada exactamente en su caso ideal dentro de un ejemplo limpio en consola:

```bash
mkdir -p /tmp/lab-kt-scope
cat << 'EOF' > /tmp/lab-kt-scope/ScopeDemo.kt
class ConfigServidor {
    var host: String = "localhost"
    var puerto: Int = 8080
    override fun toString() = "$host:$puerto"
}

fun main() {
    // 1. apply: configurar objeto recién creado (devuelve el ConfigServidor)
    val cfg = ConfigServidor().apply {
        host = "0.0.0.0"
        puerto = 9090
    }.also {
        // 2. also: efecto secundario (log) devolviendo el mismo objeto
        println("Config creada -> $it")
    }

    // 3. let: ejecutar y transformar solo si no es nulo
    val entrada: String? = "  kotlin "
    val longitud = entrada?.let { it.trim().length } ?: 0
    println("Longitud limpia: $longitud")

    // 4. with: agrupar operaciones sobre un objeto ya existente
    val resumen = with(cfg) { "Escuchando en http://$host:$puerto" }
    println(resumen)
}
EOF
kotlinc /tmp/lab-kt-scope/ScopeDemo.kt -include-runtime -d /tmp/lab-kt-scope/scope.jar
java -jar /tmp/lab-kt-scope/scope.jar
rm -rf /tmp/lab-kt-scope
```

> **Salida esperada:** Imprime `Config creada -> 0.0.0.0:9090`, `Longitud limpia: 6` y `Escuchando en http://0.0.0.0:9090`.

> **Trampa común:** Escribir `archivo?.let { ... } ?: run { ... }` para simular un `if / else`: si la lambda dentro de `let` llega a devolver `null`, ¡el operador Elvis `?: run` también se ejecutará aunque `archivo` **no** fuera nulo! Cuando necesites dos ramas claras, usa un `if (archivo != null) ... else ...` explícito.

> **Si algo falla:**
> - **Dentro de `apply` escribes `nombre = nombre` y no cambia la propiedad:** Si una variable local exterior tiene el mismo nombre que la propiedad de `this`, la variable local hace sombra (*shadowing*); usa `this.nombre = ...` o prefiere `also { it.nombre = ... }`.

> **Dudas frecuentes:**
> - *¿Cuándo usar `run` en vez de `with`?* Ambas reciben `this` y devuelven el resultado de la lambda, pero `run` es función de extensión y funciona seguro con anulables (`cfg?.run { ... }`), mientras `with(cfg) { ... }` es una función normal para objetos no nulos.

#### Ejercicio verificable 3
Si acabas de crear un objeto y quieres insertar un `println(...)` intermedio para depurar sin cambiar el valor que devuelve la expresión (para seguir encadenándolo), ¿qué *scope function* deberías usar?

**Respuesta esperada:** also
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Construye un procesador funcional en `AnalizadorLogs.kt`:
1. Usa `listOf` de líneas de log simuladas y aplica `.asSequence().filter { ... }.map { ... }.take(3).toList()` para procesarlo de forma perezosa.
2. Agrupa los registros por nivel usando `groupBy` y calcula totales con `fold` o `counting`.
3. Envuelve la operación principal con una función `inline fun <T> medir(nombre: String, fn: () -> T): T` y configura el reporte final usando `StringBuilder().apply { ... }`.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Pipeline funcional de datos con Sequences y uso idiomático de funciones inline y scope functions* en `~/labs/kotlin/m3`. En el [Módulo 4: Genéricos y Result](/curso/kotlin/4) tomarás exactamente esta base para construir **Genéricos, varianza y manejo funcional de errores**.
