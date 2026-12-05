# Módulo 4: Genéricos, varianza y manejo funcional de errores

> **Tu punto de partida real:** Ya escribes código funcional limpio con `inline`, `Sequence` y `sealed`. Ahora dominas el sistema de tipos avanzado de Kotlin: restricciones genéricas con `where`, recuperación de tipos en runtime mediante `inline reified`, varianza segura (`out` / `in`) y errores explícitos sin sorpresas de `throw`.

> **De dónde venimos:** En el [Módulo 3: Funcional y colecciones](/curso/kotlin/3) cerraste *Pipeline funcional de datos con Sequences y uso idiomático de funciones inline y scope functions*. Ahora abres `~/labs/kotlin/m4` dentro del proyecto **Núcleo de reglas en Kotlin** para dar el siguiente paso lógico: **Genéricos, varianza y manejo funcional de errores**.

## Aprende construyendo

### Tema 1: Genéricos con restricciones (`where`) y funciones `inline` con `reified` · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- escribir clases y funciones genéricas con cotas superiores (`<T : Comparable<T>>`) y múltiples restricciones con **`where`**;
- explicar qué es el **borrado de tipos (type erasure)** en la JVM;
- conservar el tipo genérico real en tiempo de ejecución usando **`inline fun <reified T>`** sin pedir `Class<T>` manualmente.

> **Antes de seguir:** En la JVM, cuando compilas `List<String>` y `List<Int>`, ambos se ven simplemente como `List` en tiempo de ejecución (*type erasure*). Por eso una función genérica normal no puede preguntar `if (x is T)`.

> **Problema real:** Necesitas una función auxiliar `filtrarTipo<EventoPago>(lista)` o `deserializar<Usuario>(json)`. En Java tradicional terminas pasando el parámetro feo `Usuario.class` (`filtrarTipo(lista, EventoPago.class)`) porque el tipo genérico desaparece en runtime.

> **Modelo mental:** En una función normal, `<T>` es una etiqueta escrita con tinta invisible que se borra al compilar. Pero si marcas la función como **`inline`** y su tipo como **`reified T`**, el compilador sustituye el cuerpo en el punto de llamada **sustituyendo `T` por la clase concreta real** (`EventoPago`) antes de generar bytecode, haciendo que `x is T` y `T::class` funcionen de verdad sin pasar `Class<T>`.

#### Cómo funciona

```mermaid
flowchart LR
  Normal["fun <T> esTipo(x: Any) -> Borrado de tipos (Error: Cannot check T)"]
  Reified["inline fun <reified T> List<Any>.soloDeTipo()"] -->|"Al compilar en llamada soloDeTipo<String>()"| Inline["x is String (100% real en runtime)"]
```

1. **Cotas superiores (`:` y `where`):** `<T : Identificable>` limita `T` a tipos que implementen `Identificable`. Si necesitas exigir **dos** interfaces a la vez, usas `where T : Identificable, T : Comparable<T>`.
2. **`reified` exige `inline`:** Solo puedes marcar `reified` en funciones `inline`, porque el truco funciona copiando el código al llamador donde `T` sí es conocido estáticamente.
3. **Límite multiplataforma limpio:** Tanto `x is T` como `T::class` sobre tipos `reified` funcionan en Kotlin JVM, Native y JS sin depender de reflexión pesada de Java.

#### Glosario del tema
- **Type erasure (borrado de tipos):** Comportamiento de la JVM donde los argumentos de tipo genérico (como `String` en `List<String>`) se verifican en compilación y luego se borran del bytecode genérico.
- **`reified`:** Modificador de parámetro de tipo exclusivo de funciones `inline` que preserva el tipo concreto en tiempo de ejecución para comprobaciones `is T` o `T::class`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Núcleo de reglas en Kotlin** · Carpeta `~/labs/kotlin/m4` · Archivo/entorno terminal en `~/labs/kotlin/m4` · Estado previo: arrancas limpio en `~/labs/kotlin/m4` tras completar la preparación inicial del capítulo · Ejecución: `mkdir -p /tmp/lab-kt-m4`.

Implementa una utilidad genérica con restricción múltiple `where` y un filtro de eventos polimórficos usando `inline fun <reified T>` en Kotlin puro:

```bash
mkdir -p /tmp/lab-kt-m4
cat << 'EOF' > /tmp/lab-kt-m4/ReifiedDemo.kt
interface ConId { val id: String }
interface Priorizable { val peso: Int }

data class Tarea(override val id: String, override val peso: Int) : ConId, Priorizable, Comparable<Tarea> {
    override fun compareTo(other: Tarea): Int = peso.compareTo(other.peso)
}

fun <T> mayorDe(a: T, b: T): T where T : ConId, T : Comparable<T> =
    if (a >= b) a else b

inline fun <reified T> List<Any>.filtrarPorTipo(): List<T> =
    filterIsInstance<T>()

fun main() {
    val t1 = Tarea("T-1", 2)
    val t2 = Tarea("T-2", 9)
    println("Mayor: ${mayorDe(t1, t2)}")

    val mezcla: List<Any> = listOf("texto", 42, t1, 99, t2)
    val soloTareas: List<Tarea> = mezcla.filtrarPorTipo()
    val soloEnteros: List<Int> = mezcla.filtrarPorTipo()
    println("Tareas: $soloTareas | Enteros: $soloEnteros")
}
EOF
kotlinc /tmp/lab-kt-m4/ReifiedDemo.kt -include-runtime -d /tmp/lab-kt-m4/rei.jar
java -jar /tmp/lab-kt-m4/rei.jar
rm -rf /tmp/lab-kt-m4
```

> **Salida esperada:** Imprime `Mayor: Tarea(id=T-2, peso=9)`, `Tareas: [Tarea(...), Tarea(...)]` y `Enteros: [42, 99]`. Observa cómo `filtrarPorTipo()` infiere `T` directamente desde el tipo esperado en la variable de destino sin ningún argumento `Class`.

> **Trampa común:** Intentar marcar un parámetro de clase (`class Caja<reified T>`) con `reified`: no está permitido, porque una clase no se inyecta en línea como una función `inline`.

> **Si algo falla:**
> - **`Cannot use 'T' as reified type parameter. Use a class instead`:** Intentaste llamar una función `reified` desde otra función genérica normal `<U>` donde `U` ya está borrado; la función externa también necesitaría `inline <reified U>` o recibir `KClass<U>`.

> **Dudas frecuentes:**
> - *¿Qué restricción por defecto tiene `<T>` si no pones dos puntos?* Equivale a `<T : Any?>`, es decir, **acepta tipos anulables**. Si tu función no debe aceptar `null`, escribe explícitamente `<T : Any>`.

#### Ejercicio verificable 1
¿Qué dos palabras clave necesitas en la firma de una función genérica en Kotlin para poder comprobar `if (elemento is T)` dentro de su cuerpo sin pasar un parámetro `Class<T>`?

**Respuesta esperada:** inline y reified
</details>

### Tema 2: Varianza en la práctica: covarianza (`out`), contravarianza (`in`) y star projection · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar por qué en Java/Kotlin `MutableList<Perro>` **no** es subtipo de `MutableList<Animal>` (invarianza);
- diseñar tipos **covariantes (`out T`)** para productores de solo lectura y **contravariantes (`in T`)** para consumidores;
- leer y utilizar proyecciones en el punto de uso (`out`, `in`, `*`) sin memorizar reglas abstractas confusas.

> **Antes de seguir:** La varianza existe para protegerte de corromper colecciones en tiempo de ejecución. Si `MutableList<Perro>` pudiera pasarse como `MutableList<Animal>`, alguien podría meter un `Gato` dentro de tu lista de `Perro`!

> **Problema real:** Defines `interface Manejador<T> { fun manejar(evento: T) }` o `class Fuente<T>(val valor: T)`; luego intentas pasar `Fuente<Factura>` donde esperan `Fuente<Documento>` y el compilador te rechaza con *Type mismatch*, o dudas qué significa `<out T>` en la firma estándar `interface List<out E>`.

> **Modelo mental:** Recuerda una regla mnemotécnica de cuatro palabras de Joshua Bloch: **Producer `out`, Consumer `in`**. Si tu clase o interfaz **únicamente saca / produce** valores `T` (como `List<out T>`, solo métodos `get()` y nunca `add(T)`), entonces `Caja<Perro>` **sí es un subtipo seguro** de `Caja<Animal>` (**`out`**). Si por el contrario **únicamente recibe / consume** valores `T` (como `Comparable<in T>` o `Sink<in Evento>`, métodos `procesar(item: T)`), un comparador general de `Animal` sabe comparar `Perro` (**`in`**).

#### Cómo funciona

```mermaid
flowchart LR
  Out["Producer (out T): solo devuelve T (List<out T>)"] -->|"Perro es Animal -> Producer<Perro> es Producer<Animal>"| Cov["Covarianza segura"]
  In["Consumer (in T): solo recibe T (Comparable<in T>)"] -->|"Animal abarca Perro -> Consumer<Animal> es Consumer<Perro>"| Contra["Contravarianza segura"]
```

1. **Covarianza (`out`):** Permite asignar `Producer<Subtipo>` a `Producer<Supertipo>`, prohibiendo que `T` aparezca en posiciones de entrada (`in`, argumentos de métodos mutadores). Por eso `List<out E>` es covariante y `MutableList<E>` es invariante.
2. **Contravarianza (`in`):** Invierte la flecha: si tienes un `Validador<Any>`, puedes pasarlo donde pidan un `Validador<String>`, porque quien sabe validar cualquier `Any` también sabe validar un `String`.
3. **Star projection (`*`):** Cuando no te importa qué tipo genérico concreto lleva una caja (por ejemplo `imprimirTamano(lista: List<*>)`), `*` equivale seguro a `out Any?` en lectura.

#### Glosario del tema
- **Covarianza (`out T`):** Propiedad que preserva la relación de subtipo (`Subtipo` -> `Supertipo`) garantizando que `T` solo se produce (devuelve), nunca se consume en escritura.
- **Contravarianza (`in T`):** Propiedad que invierte la relación de subtipo garantizando que `T` solo se consume como parámetro de entrada, ideal para comparadores, receptores o manejadores.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Núcleo de reglas en Kotlin** · Carpeta `~/labs/kotlin/m4` · Archivo/entorno terminal en `~/labs/kotlin/m4` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/kotlin/m4` · Ejecución: `mkdir -p /tmp/lab-kt-var`.

Implementa un `Productor<out T>` covariante y un `Consumidor<in T>` contravariante sobre una jerarquía `Documento` -> `Factura` y verifica cómo el compilador valida ambas asignaciones:

```bash
mkdir -p /tmp/lab-kt-var
cat << 'EOF' > /tmp/lab-kt-var/Varianza.kt
open class Documento(val titulo: String)
class Factura(titulo: String, val total: Double) : Documento(titulo)

class CajaLectura<out T>(private val valor: T) {
    fun obtener(): T = valor
}

interface Impresora<in T> {
    fun imprimir(item: T)
}

fun mostrarTitulo(caja: CajaLectura<Documento>) {
    println("Título: ${caja.obtener().titulo}")
}

fun main() {
    val cajaFactura = CajaLectura(Factura("F-001", 99.5))
    // Seguro gracias a 'out T': CajaLectura<Factura> sirve como CajaLectura<Documento>
    mostrarTitulo(cajaFactura)

    val impresoraGeneral = object : Impresora<Documento> {
        override fun imprimir(item: Documento) = println("Imprimiendo doc: ${item.titulo}")
    }
    // Seguro gracias a 'in T': Impresora<Documento> sirve donde esperan Impresora<Factura>
    val impresoraFacturas: Impresora<Factura> = impresoraGeneral
    impresoraFacturas.imprimir(Factura("F-002", 150.0))
}
EOF
kotlinc /tmp/lab-kt-var/Varianza.kt -include-runtime -d /tmp/lab-kt-var/var.jar
java -jar /tmp/lab-kt-var/var.jar
rm -rf /tmp/lab-kt-var
```

> **Salida esperada:** Imprime `Título: F-001` y `Imprimiendo doc: F-002` compilando limpio sin ningún cast inseguro.

> **Trampa común:** Intentar declarar `class Almacen<out T>(var actual: T)` con `var` mutable: un `var` genera tanto getter (posición `out`) como setter (posición `in`), por lo que el compilador prohíbe `out T` sobre propiedades `var` públicas para proteger la seguridad de tipos.

> **Si algo falla:**
> - **`Type parameter T is declared as 'out' but occurs in 'in' position`:** Agregaste un método `fun guardar(x: T)` en una interfaz marcada `out T`; o quitas el `out` (dejándola invariante), o usas `@UnsafeVariance` solo en métodos de consulta seguros que no almacenan `x` (como `List.contains`).

> **Dudas frecuentes:**
> - *¿Por qué `List<String>` acepta asignarse a `List<Any>` mientras `MutableList<String>` no acepta asignarse a `MutableList<Any>`?* Exactamente porque `List<out E>` es de solo lectura (covariante con `out`), mientras `MutableList<E>` permite `add()` (posición `in`) y debe ser invariante.

#### Ejercicio verificable 2
Según la regla *Producer `out`, Consumer `in`*, si creas una interfaz `interface Despachador<T> { fun despachar(evento: T) }` que únicamente recibe eventos y nunca los retorna, ¿qué modificador de varianza debes poner en `T` para poder pasar un `Despachador<Any>` donde piden `Despachador<ErrorRed>`?

**Respuesta esperada:** in|in T
</details>

### Tema 3: Errores tipados en dominio con `Result<T>` y `sealed errors` frente a `throw` · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir entre **bugs / fallos irrecuperables** (donde `throw` / `require` tiene sentido) y **errores esperados de dominio** (saldo insuficiente, usuario no encontrado);
- usar el tipo integrado **`Result<T>`** de Kotlin junto a `runCatching`, `map`, `recover` y `fold`;
- modelar resultados ricos con errores tipados mediante **`sealed interface`** cuando el llamador debe distinguir causas exactas sin adivinar excepciones ocultas.

> **Antes de seguir:** Kotlin no tiene *checked exceptions* como Java. Eso limpia mucho ruido, pero significa que si lanzas `throw SaldoInsuficienteException()` dentro de una función, **la firma `fun pagar(): Recibo` no advierte al llamador** que puede explotar si olvida un `try/catch`.

> **Problema real:** Un servicio lanza diez excepciones distintas en silencio; el controlador olvida atrapar una excepción de negocio (`CuponExpiradoException`) y devuelve un error 500 interno al usuario en lugar de un 422 controlado.

> **Modelo mental:** Reserva **`throw`** para fallos de contrato o infraestructura inesperada (argumento nulo imposible, disco desconectado). Para reglas previsibles del negocio ("no hay stock", "token vencido"), haz el error **visible en el tipo de retorno**: usa **`Result<T>`** cuando basta capturar un `Throwable` y componer con `.map` / `.getOrElse`, o crea un **`sealed interface Resultado<out T, out E>`** (patrón Either) para que `when` obligue al llamador a manejar cada error específico en compilación.

#### Cómo funciona

```mermaid
flowchart LR
  Call["transferir(monto)"] -->|"Fallo esperado de negocio"| Sealed["sealed Resultado -> OK(Recibo) | SinSaldo | CuentaBloqueada"]
  Call -->|"Integración rápida con Throwable"| Res["Result<Recibo> (runCatching -> map / fold)"]
  Sealed -->|"when exhaustivo"| Caller["Llamador obligado a manejar todo caso"]
```

1. **`Result<T>` estándar:** `runCatching { ... }` envuelve una llamada que puede lanzar excepción en `Result<T>` (una *inline value class* sin costo extra en memoria en el caso exitoso) y permite encadenar `.map { ... }`, `.getOrElse { ... }` o `.fold(onSuccess, onFailure)`.
2. **Cuidado con `CancellationException` en coroutines:** Si usas `runCatching` dentro de código `suspend`, recuerda re-lanzar `CancellationException` (lo veremos a fondo en el Módulo 6).
3. **Errores tipados `sealed`:** Cuando `Throwable` es demasiado genérico, define `sealed interface PagoError { data object SinFondos : PagoError; data class LimiteExcedido(val max: Double) : PagoError }` para que tu dominio sea 100 % autodocumentado y verificable con `when`.

#### Glosario del tema
- **`Result<T>`:** Tipo envoltorio estándar de Kotlin (*value class*) que encapsula un resultado exitoso de tipo `T` o un fallo encapsulado como `Throwable`.
- **Error de dominio tipado:** Modelado explícito de fallos esperados de negocio dentro del tipo de retorno (`sealed interface`) en lugar de lanzarlos como excepciones invisibles.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Núcleo de reglas en Kotlin** · Carpeta `~/labs/kotlin/m4` · Archivo/entorno `Validacion.kt` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/kotlin/m4` · Ejecución: `mkdir -p /tmp/lab-kt-err`.

Compara el uso fluido de `runCatching` / `Result<T>` con un resultado de dominio tipado mediante `sealed interface` en consola:

```bash
mkdir -p /tmp/lab-kt-err
cat << 'EOF' > /tmp/lab-kt-err/Errores.kt
fun parsearPuerto(texto: String): Result<Int> = runCatching {
    val n = texto.trim().toInt()
    require(n in 1..65535) { "Puerto fuera de rango: $n" }
    n
}

sealed interface CompraResultado {
    data class Exito(val ordenId: String) : CompraResultado
    data class SinStock(val disponible: Int) : CompraResultado
    object PagoRechazado : CompraResultado {
        override fun toString() = "PagoRechazado"
    }
}

fun ejecutarCompra(solicitado: Int, stock: Int, pagoOk: Boolean): CompraResultado {
    if (solicitado > stock) return CompraResultado.SinStock(stock)
    if (!pagoOk) return CompraResultado.PagoRechazado
    return CompraResultado.Exito("ORD-77")
}

fun main() {
    val puerto = parsearPuerto("8080").getOrElse { 80 }
    val invalido = parsearPuerto("99999").fold(
        onSuccess = { "Puerto $it" },
        onFailure = { "Error controlado: ${it.message}" }
    )
    println("Puerto válido: $puerto | Inválido: $invalido")

    val res = ejecutarCompra(solicitado = 5, stock = 2, pagoOk = true)
    println(when (res) {
        is CompraResultado.Exito -> "Confirmada ${res.ordenId}"
        is CompraResultado.SinStock -> "Solo quedan ${res.disponible} unidades"
        CompraResultado.PagoRechazado -> "Reintenta con otro método"
    })
}
EOF
kotlinc /tmp/lab-kt-err/Errores.kt -include-runtime -d /tmp/lab-kt-err/err.jar
java -jar /tmp/lab-kt-err/err.jar
rm -rf /tmp/lab-kt-err
```

> **Salida esperada:** Imprime `Puerto válido: 8080 | Inválido: Error controlado: Puerto fuera de rango: 99999` y `Solo quedan 2 unidades`, sin ninguna pila de excepción ni cierre inesperado del programa.

> **Trampa común:** Usar `runCatching { ... }` indiscriminadamente alrededor de bloques enormes que mezclan errores de negocio con fallos críticos de programación (`OutOfMemoryError` o `CancellationException`): acota `runCatching` únicamente a la operación concreta que esperas que pueda fallar (como parsear texto o leer un archivo).

> **Si algo falla:**
> - **Intentas retornar `Result<T>` directamente en una versión muy vieja de Kotlin (< 1.5):** Desde Kotlin 1.5 en adelante `Result<T>` está permitido libremente como tipo de retorno en cualquier función.

> **Dudas frecuentes:**
> - *¿`Result<T>` crea un objeto extra en el heap cuando la función tiene éxito?* No en el caso exitoso habitual: `Result` es una `value class` que almacena el valor directo sin envoltorio extra salvo casos especiales con nulables o genéricos.

#### Ejercicio verificable 3
¿Qué función estándar de Kotlin envuelve automáticamente un bloque de código que puede lanzar una excepción devolviendo un objeto `Result<T>` con el valor o el fallo capturado?

**Respuesta esperada:** runCatching
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Construye una librería genérica de validación en consola (`Validacion.kt`):
1. Crea `inline fun <reified T : Any> List<Any>.extraerSolo(): List<T>` para filtrar por tipo en runtime.
2. Define una interfaz contravariante `interface Regla<in T> { fun validar(valor: T): Result<T> }`.
3. Prueba combinar una regla de `String` usando `runCatching` y `.fold(...)` para imprimir éxito o fallo controlado sin excepciones no capturadas.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Librería genérica segura en tipos con varianza out/in, reified y manejo explícito de errores* en `~/labs/kotlin/m4`. En el [Módulo 5: Gradle y serialización](/curso/kotlin/5) tomarás exactamente esta base para construir **Gradle Kotlin DSL, CLI real y kotlinx.serialization**.
