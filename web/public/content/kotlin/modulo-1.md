# Módulo 1: Control de flujo, colecciones básicas y programación orientada a objetos

> **Tu punto de partida real:** Ya escribes funciones seguras contra nulos en Kotlin puro. Ahora manejas rangos y colecciones de solo lectura frente a mutables desde el primer día, y modelas datos reales limpiamente con clases, constructores concisos, `data class`, `enum class` y singletons `object`.

> **De dónde venimos:** En el [Módulo 0: Sintaxis y null safety](/curso/kotlin/0) cerraste *Programa CLI puro en Kotlin con manejo estricto de nulabilidad y funciones expresivas sin NPE*. Ahora abres `~/labs/kotlin/m1` dentro del proyecto **Núcleo de reglas en Kotlin** para dar el siguiente paso lógico: **Control de flujo, colecciones básicas y programación orientada a objetos**.

## Aprende construyendo

### Tema 1: Rangos, bucles, listas inmutables/mutables y mapas básicos · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- recorrer secuencias numéricas limpiamente usando rangos (`1..5`, `until` / `..<`, `downTo`, `step`);
- distinguir colecciones de **solo lectura** (`listOf`, `setOf`, `mapOf`) de colecciones **mutables** (`mutableListOf`, `mutableMapOf`);
- iterar mapas desestructurando clave y valor en bucles `for ((k, v) in mapa)`.

> **Antes de seguir:** A diferencia de Java o Python donde cualquier lista puede modificarse por accidente dentro de una función ajena, Kotlin separa por interfaz `List<T>` (solo lectura) de `MutableList<T>` (permite `add`/`remove`).

> **Problema real:** Pasas una lista de ítems de factura a una función auxiliar para calcular impuestos y esa función hace `.clear()` o `.add()` por descuido, alterando los datos originales fuera de su alcance.

> **Modelo mental:** **`listOf(...)`** te entrega una vitrina de cristal cerrada: quien la recibe puede leer tamaños, buscar índices o transformar copias, pero **no tiene métodos `add` ni `remove`**. Si realmente necesitas agregar o quitar elementos en sitio, creas explícitamente una **`mutableListOf(...)`**. Para conteos y bucles numéricos, los **rangos (`1..10`)** reemplazan al viejo `for (int i = 0; i < n; i++)` eliminando errores de índice por uno (`off-by-one`).

#### Cómo funciona

```mermaid
flowchart LR
  RO["listOf / mapOf / setOf (Solo lectura)"] -->|"Solo consulta"| Read["for / map / get / size"]
  Mut["mutableListOf / mutableMapOf"] -->|"Permite mutar"| Write["add / remove / put"]
  Rng["1..5 / 0..<n / 10 downTo 1 step 2"] --> Loop["Bucles limpios sin off-by-one"]
```

1. **Rangos expresivos:** `1..5` incluye el `5`; `0..<5` (desde Kotlin 1.9, o `0 until 5`) excluye el `5`; `10 downTo 0 step 2` retrocede de dos en dos.
2. **Solo lectura por defecto:** Empieza siempre con `listOf`, `setOf` (sin duplicados) y `mapOf("AR" to "Argentina")`. Recuerda que `to` crea pares `Pair(clave, valor)` de forma legible.
3. **Acceso seguro en mapas:** `mapa["clave"]` devuelve `V?` (anulable), obligándote a usar `?:` o `getValue` si esperas que exista.

#### Glosario del tema
- **`List` vs `MutableList`:** Interfaces estándar de Kotlin donde `List` expone únicamente operaciones de consulta (solo lectura) y `MutableList` añade mutaciones (`add`, `remove`, `clear`).
- **Operador `..<` (`until`):** Rango semiabierto que incluye el límite inferior y excluye el límite superior, ideal para índices de arrays (`0..<lista.size` o `lista.indices`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Núcleo de reglas en Kotlin** · Carpeta `~/labs/kotlin/m1` · Archivo/entorno terminal en `~/labs/kotlin/m1` · Estado previo: arrancas limpio en `~/labs/kotlin/m1` tras completar la preparación inicial del capítulo · Ejecución: `mkdir -p /tmp/lab-kt-m1`.

Practica rangos, colecciones de solo lectura frente a mutables y diccionarios `mapOf` en un script compilado de Kotlin puro:

```bash
mkdir -p /tmp/lab-kt-m1
cat << 'EOF' > /tmp/lab-kt-m1/Colecciones.kt
fun main() {
    val pares = (0..10 step 2).toList()
    println("Pares: $pares")

    val inmutable: List<String> = listOf("JVM", "Native", "Wasm")
    val mutable = mutableListOf("Alpha")
    mutable.add("Beta")
    println("Targets: $inmutable | Mutable: $mutable")

    val puertos = mapOf("http" to 80, "https" to 443, "postgres" to 5432)
    for ((servicio, puerto) in puertos) {
        println("$servicio -> $puerto")
    }
    println("Puerto redis: ${puertos["redis"] ?: "no definido"}")
}
EOF
kotlinc /tmp/lab-kt-m1/Colecciones.kt -include-runtime -d /tmp/lab-kt-m1/col.jar
java -jar /tmp/lab-kt-m1/col.jar
rm -rf /tmp/lab-kt-m1
```

> **Salida esperada:** Imprime `[0, 2, 4, 6, 8, 10]`, la lista de targets, cada par `servicio -> puerto` y `Puerto redis: no definido` gracias al operador Elvis sobre la clave ausente.

> **Trampa común:** Escribir `for (i in 0..lista.size)` en vez de `for (i in lista.indices)` o `0..<lista.size`: `0..lista.size` incluye el índice `size` y lanza `IndexOutOfBoundsException` al final del bucle.

> **Si algo falla:**
> - **Tu versión de Kotlin (< 1.9) no reconoce `..<`:** Usa `until` (`0 until lista.size`) o directamente `lista.indices`.
> - **Recorres una lista mientras intentas borrar elementos dentro del `for`:** Lanza `ConcurrentModificationException`; usa `lista.removeAll { condicion }` o crea una lista filtrada nueva con `.filterNot { ... }`.

> **Dudas frecuentes:**
> - *¿Si una función recibe `List<String>`, puede mutarla quien llama si por debajo era un `MutableList`?* Sí si el dueño original conserva la referencia mutable; para copias totalmente aisladas usa `.toList()`.

#### Ejercicio verificable 1
¿Qué devuelve `mapOf("a" to 1)["b"]` cuando la clave `"b"` no existe en el mapa de Kotlin?

**Respuesta esperada:** null
</details>

### Tema 2: Clases, constructores, propiedades computadas y visibilidad · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- declarar clases concisas con **constructor primario** directo en la cabecera de la clase;
- validar invariantes al instanciar usando bloques **`init`** (`require`);
- definir **propiedades computadas** (`get()`) y controlar visibilidad (`private`, `internal`, `public`).

> **Antes de seguir:** En Kotlin no escribes métodos `getNombre()` y `setNombre()` manuales ni asignas `this.x = x` veinte veces en el constructor. Poner `val` o `var` dentro del paréntesis de la clase declara automáticamente la propiedad y su constructor a la vez.

> **Problema real:** Creas una clase `CuentaBancaria` con constructor vacío y setters públicos; alguien la instancia con saldo `-500` o sin titular y el objeto queda circulando en estado inválido hasta fallar mucho después.

> **Modelo mental:** Una clase Kotlin bien diseñada protege sus puertas desde el primer milisegundo. El **constructor primario** recibe los datos obligatorios; el bloque **`init { require(...) }`** actúa como aduana estricta al nacer (si los datos son inválidos, el objeto ni siquiera llega a construirse); y los modificadores **`private`** / **`internal`** mantienen ocultos los detalles internos del módulo.

#### Cómo funciona

```mermaid
flowchart LR
  Call["Cuenta('Ana', 100.0)"] --> Init["Bloque init: require(saldo >= 0)"]
  Init -->|"Válido"| Obj["Objeto vivo con propiedades"]
  Obj --> Comp["Propiedad computada: val estaEnCero get() = saldo == 0.0"]
```

1. **Propiedades en constructor:** `class Producto(val nombre: String, private var stock: Int)` crea el campo, el getter/setter y asigna los parámetros en una sola línea.
2. **Validación en `init`:** Usa `require(condicion) { "mensaje" }` para validar argumentos de entrada (lanza `IllegalArgumentException` claro si falla).
3. **Visibilidad `internal`:** A diferencia de Java (donde `package-private` se rompe fácil), `public` es el valor por defecto y **`internal`** limita el acceso exactamente a tu propio módulo Gradle, ideal para ocultar implementación de librerías.

#### Glosario del tema
- **Constructor primario:** Declaración de parámetros y propiedades integrada directamente en el encabezado `class Nombre(...)`.
- **`internal`:** Modificador de visibilidad propio de Kotlin que hace visible un símbolo en todo el módulo de compilación actual, pero oculto para otros módulos externos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Núcleo de reglas en Kotlin** · Carpeta `~/labs/kotlin/m1` · Archivo/entorno terminal en `~/labs/kotlin/m1` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/kotlin/m1` · Ejecución: `mkdir -p /tmp/lab-kt-oop`.

Implementa una clase `CuentaBancaria` en Kotlin puro que valide su saldo inicial con `require`, proteja su saldo interno con `private set` y exponga una propiedad computada:

```bash
mkdir -p /tmp/lab-kt-oop
cat << 'EOF' > /tmp/lab-kt-oop/Oop.kt
class CuentaBancaria(
    val titular: String,
    saldoInicial: Double = 0.0
) {
    var saldo: Double = saldoInicial
        private set

    val activa: Boolean
        get() = saldo > 0.0

    init {
        require(titular.isNotBlank()) { "El titular no puede estar vacío" }
        require(saldoInicial >= 0.0) { "El saldo inicial no puede ser negativo" }
    }

    fun depositar(monto: Double) {
        require(monto > 0.0) { "El depósito debe ser positivo" }
        saldo += monto
    }
}

fun main() {
    val cuenta = CuentaBancaria("Lucía", 150.0)
    cuenta.depositar(50.0)
    println("${cuenta.titular}: saldo=${cuenta.saldo}, activa=${cuenta.activa}")
}
EOF
kotlinc /tmp/lab-kt-oop/Oop.kt -include-runtime -d /tmp/lab-kt-oop/oop.jar
java -jar /tmp/lab-kt-oop/oop.jar
rm -rf /tmp/lab-kt-oop
```

> **Salida esperada:** Imprime `Lucía: saldo=200.0, activa=true`. Cualquier código externo puede leer `cuenta.saldo`, pero intentar hacer `cuenta.saldo = 9999.0` falla en compilación gracias a `private set`.

> **Trampa común:** Olvidar poner `val` o `var` delante de un parámetro del constructor cuando deseas usarlo después en los métodos de la clase: `saldoInicial: Double` (sin `val`/`var`) es solo un parámetro temporal disponible en el constructor y en `init`, no una propiedad de la instancia.

> **Si algo falla:**
> - **Intentas heredar de una clase propia y sale `This type is final, so it cannot be inherited from`:** En Kotlin las clases están cerradas (`final`) por defecto para evitar herencias frágiles; solo añade `open class` si realmente diseñaste la clase para ser extendida.

> **Dudas frecuentes:**
> - *¿Qué diferencia hay entre `require` y `check` en Kotlin?* `require` valida argumentos inválidos lanzando `IllegalArgumentException`; `check` valida el estado interno de un objeto lanzando `IllegalStateException`.

#### Ejercicio verificable 2
En Kotlin, ¿qué par de palabras clave colocas debajo de `var saldo: Double = ...` para permitir que cualquiera pueda **leer** `cuenta.saldo` pero únicamente métodos dentro de la propia clase puedan **modificarlo**?

**Respuesta esperada:** private set
</details>

### Tema 3: `data class`, `copy()`, `equals`/`hashCode`, `enum class` y singleton `object` · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- modelar DTOs y entidades de valor en una línea usando **`data class`**;
- explicar qué genera el compilador (`equals`, `hashCode`, `toString`, `copy`, `componentN`) y distinguir `==` de `===`;
- representar conjuntos fijos con comportamiento mediante **`enum class`** y crear singletons seguros por hilo con **`object`**.

> **Antes de seguir:** En Kotlin **`==` compara igualdad estructural** (llama a `.equals()` de forma segura frente a nulos), mientras **`===` compara identidad de referencia** (si apuntan al mismo objeto en memoria). En una `class` normal dos instancias idénticas dan `false` con `==`; en una `data class` dan `true`.

> **Problema real:** Tienes una clase normal `Usuario("ana@dev.io", 28)` y la guardas en un `Set` o la comparas contra otro objeto con exactamente los mismos valores: `u1 == u2` devuelve `false` y el `Set` admite duplicados porque olvidaste implementar manualmente `equals` y `hashCode`.

> **Modelo mental:** **`data class`** automatiza todo el trabajo aburrido de los modelos de datos: imprime bonito al depurar (`toString`), compara por contenido (`equals` + `hashCode`), permite clonar cambiando solo un campo (`copy(rol = Rol.ADMIN)`) y se deja desestructurar (`val (mail, edad) = u`). Por su parte, **`enum class`** define un catálogo cerrado de valores con propiedades o métodos propios, y **`object`** garantiza una única instancia global inicializada de forma perezosa y segura entre hilos.

#### Cómo funciona

```mermaid
flowchart LR
  DC["data class Usuario(val email: String, val rol: Rol)"] --> Gen["Genera: equals / hashCode / toString / copy / componentN"]
  Copy["u.copy(rol = Rol.ADMIN)"] --> New["Nueva instancia inmutable sin mutar u"]
  Obj["object ConfigGlobal"] --> Single["Única instancia thread-safe en la JVM"]
```

1. **Inmutabilidad con `copy()`:** Combina propiedades `val` en tu `data class` con `.copy(...)` para producir versiones actualizadas de un estado sin mutar objetos compartidos.
2. **`enum class` rica:** Un enum puede tener constructor y métodos propios (`enum class Moneda(val simbolo: String) { USD("$"), EUR("€") }`).
3. **Singleton real (`object`) y `companion object`:** `object MiSingleton` reemplaza al patrón Singleton manual en Java; dentro de una clase, `companion object` aloja constantes o fábricas (`Usuario.crear(...)`).

#### Glosario del tema
- **`data class`:** Clase optimizada para almacenar datos donde el compilador genera automáticamente `equals`, `hashCode`, `toString`, `copy` y funciones `componentN`.
- **`==` vs `===`:** `==` evalúa igualdad de valor (`equals()` seguro contra `null`); `===` evalúa igualdad referencial (misma dirección de objeto en memoria).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Núcleo de reglas en Kotlin** · Carpeta `~/labs/kotlin/m1` · Archivo/entorno terminal en `~/labs/kotlin/m1` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/kotlin/m1` · Ejecución: `mkdir -p /tmp/lab-kt-data`.

Construye un mini modelo de pedidos en Kotlin puro uniendo `enum class`, `data class` con `copy()` y un registro `object`, comprobando `==` frente a `===`:

```bash
mkdir -p /tmp/lab-kt-data
cat << 'EOF' > /tmp/lab-kt-data/Modelos.kt
enum class Prioridad(val multiplicador: Double) {
    NORMAL(1.0),
    URGENTE(1.5)
}

data class Envio(
    val id: String,
    val destino: String,
    val prioridad: Prioridad = Prioridad.NORMAL
)

object SecuenciaId {
    private var actual = 100
    fun siguiente(): String = "ENV-${++actual}"
}

fun main() {
    val e1 = Envio(SecuenciaId.siguiente(), "Madrid")
    val e2 = e1.copy()
    val e3 = e1.copy(prioridad = Prioridad.URGENTE)

    println(e1)
    println("Igual contenido (==): ${e1 == e2}")
    println("Misma referencia (===): ${e1 === e2}")
    println("Urgente: $e3 (mult=${e3.prioridad.multiplicador})")
    val (id, ciudad) = e3
    println("Desestructurado: $id -> $ciudad")
}
EOF
kotlinc /tmp/lab-kt-data/Modelos.kt -include-runtime -d /tmp/lab-kt-data/modelos.jar
java -jar /tmp/lab-kt-data/modelos.jar
rm -rf /tmp/lab-kt-data
```

> **Salida esperada:** `e1 == e2` imprime `true` (mismos datos), `e1 === e2` imprime `false` (son dos objetos distintos creados con `copy()`), `toString` muestra `Envio(id=ENV-101, ...)` legible y la desestructuración extrae `id` y `ciudad`.

> **Trampa común:** Poner propiedades `var` mutables dentro de una `data class` que luego usas como clave en un `HashMap` o dentro de un `HashSet`: si cambias el campo después de insertarla, su `hashCode()` cambia y nunca volverás a encontrar el objeto dentro del `Set`/`Map`. Usa siempre `val` en `data class`.

> **Si algo falla:**
> - **Declaraste una propiedad extra en el cuerpo de la `data class` fuera del constructor primario:** Ten en cuenta que `equals`, `hashCode`, `toString` y `copy` **solo usan las propiedades declaradas en el constructor primario**.

> **Dudas frecuentes:**
> - *¿Cómo declaro constantes de clase verdaderas en tiempo de compilación?* Dentro de un `object` o `companion object`, usa `const val MAX_REINTENTOS = 3` (solo tipos primitivos y `String`).

#### Ejercicio verificable 3
Si `a` y `b` son dos instancias distintas de una misma `data class` creadas con exactamente los mismos valores (`val b = a.copy()`), ¿qué devuelve `a == b` y qué devuelve `a === b`?

**Respuesta esperada:** a == b devuelve true y a === b devuelve false|true y false
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Consolida tu dominio de POO y colecciones en Kotlin puro:
1. Define un `enum class EstadoOrden` (`CREADA`, `PAGADA`, `CANCELADA`) y una `data class Orden(val id: String, val items: List<String>, val estado: EstadoOrden = EstadoOrden.CREADA)`.
2. Crea una orden, produce una segunda versión pagada usando `.copy(estado = EstadoOrden.PAGADA)` y comprueba con `println` que la orden original conservó su estado inicial.
3. Guarda varias órdenes en un `mapOf` por `id` y recórrelo desestructurando `(id, orden)` en un bucle `for`.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Modelo de dominio en consola con data classes inmutables, enums y singletons object* en `~/labs/kotlin/m1`. En el [Módulo 2: Sealed y extensiones](/curso/kotlin/2) tomarás exactamente esta base para construir **Modelado seguro: sealed hierarchies, interfaces y extensiones**.
