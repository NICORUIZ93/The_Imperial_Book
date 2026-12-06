# Módulo 2: Clases, data class, object y diseño de modelos de dominio

> **De dónde venimos:** En el [Módulo 1: Null Safety](/curso/kotlin/1) dejaste listo en `~/labs/kotlin/aurora-kt`: *Validador de cupones y perfiles sin un solo NullPointerException en aurora-kt*. Seguimos trabajando dentro de **la misma carpeta `~/labs/kotlin/aurora-kt`** de **Tienda Aurora Kotlin (aurora-kt)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Clases, data class, object y diseño de modelos de dominio**.

## Aprende construyendo

### Tema 1: data class: igualdad por valor, toString y copy() gratis · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- declarar propiedades `val` en el constructor primario: Inmutabilidad desde el nacimiento
- validar invariantes dentro del bloque `init { require(...) }`: Imposible instanciar productos inválidos
- usar desestructuración `val (sku, nombre) = prod`: Lectura súper limpia

> **Antes de empezar:** En otros lenguajes escribir una clase de datos con `equals`, `hashCode`, `toString` y clonado toma 80 líneas. En Kotlin toma 1 sola línea: `data class`.

> **Problema real:** Dos objetos `Producto("CAF-001", 1490)` con los mismos datos dicen `p1 == p2 -> false` si usas una clase normal sin `equals`.

> **En palabras sencillas:** Una `data class` es una ficha inmutable inteligente: compara por contenido (`==`), se imprime legible y te deja crear una versión modificada con `.copy(precioCentavos = 1590)` sin mutar el original.

#### Cómo funciona

```mermaid
flowchart LR
  P1["Producto('CAF-001', 1490)"] -->|"p1.copy(precioCentavos=1590)"| P2["Nueva instancia inmutable"]
```

1. **Declarar propiedades `val` en el constructor primario:** Inmutabilidad desde el nacimiento.
2. **Validar invariantes dentro del bloque `init { require(...) }`:** Imposible instanciar productos inválidos.
3. **Usar desestructuración `val (sku, nombre) = prod`:** Lectura súper limpia.

#### Glosario del tema
- **`data class`:** Clase especializada para datos que genera automáticamente `equals`, `hashCode`, `toString`, `copy` y `componentN`.
- **Bloque `init`:** Código de inicialización y validación que corre automáticamente al construir la clase.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Kotlin (aurora-kt)** · Carpeta única `~/labs/kotlin/aurora-kt` · Archivo que creas o editas ahora: `Producto.kt` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kotlin/aurora-kt`: `Precondiciones.kt` · Comando para probarlo: `kotlinc Producto.kt -include-runtime -d producto.jar && java -jar producto.jar`.

Asegúrate de estar dentro de `~/labs/kotlin/aurora-kt` y crea o actualiza `Producto.kt`:

```kotlin
data class Producto(val sku: String, val nombre: String, val precioCentavos: Long) {
    init {
        require(sku.isNotBlank()) { "SKU obligatorio" }
        require(precioCentavos >= 0) { "Precio invalido" }
    }
}

fun main() {
    val cafe = Producto("CAF-001", "Cafe Origen", 1490L)
    val oferta = cafe.copy(precioCentavos = 1290L)
    println(cafe)
    println("Igual SKU en oferta?: ${cafe.sku == oferta.sku} | Precio oferta: ${oferta.precioCentavos}")
}
```

Ejecuta en tu terminal dentro de `~/labs/kotlin/aurora-kt`:

```bash
kotlinc Producto.kt -include-runtime -d producto.jar && java -jar producto.jar
```

Nota cómo `cafe` sigue intacto con `1490` mientras `oferta` es una copia nueva con `1290`.

> **Salida esperada:**
> ```text
> Producto(sku=CAF-001, nombre=Cafe Origen, precioCentavos=1490)
> Igual SKU en oferta?: true | Precio oferta: 1290
> ```

> **Trampa común:** Poner propiedades `var` mutables dentro de una `data class` usada como clave de un `HashMap` o `Set`: cambiar el valor cambia su `hashCode` y «pierde» la clave.

> **Si algo falla:**
> - **Nota:** `equals` y `hashCode` de una `data class` solo incluyen propiedades declaradas en el constructor primario.

> **Dudas frecuentes:**
> - *¿Qué hace `===` frente a `==`?* `==` llama a `.equals()` (contenido); `===` compara si son la misma referencia exacta en memoria.

#### Ejercicio verificable 1
¿Qué ventaja ofrece `cafe.copy(precioCentavos = 1290L)` sobre modificar un campo mutable `cafe.precioCentavos = 1290L`?

**Respuesta esperada:** Crea una nueva instancia sin mutar el objeto original, evitando efectos secundarios inesperados en el resto del programa

</details>

### Tema 2: object, companion object y value class (tipos sin sobrecosto) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar `companion object` para métodos fábrica (`producto.gratis(...)`): Alternativa idiomática a `static` de Java
- crear `@jvminline value class sku(val codigo: string)`: Impide mezclar `Sku` con `Email` o `PedidoId`
- probar en compilación real: Cero sobrecosto en tiempo de ejecución

> **Antes de empezar:** Kotlin ofrece `object` para singletons limpios, `companion object` para fábricas de una clase y `@JvmInline value class` para evitar confundir un `String` de SKU con un `String` de Email.

> **Problema real:** Alguien llama `buscarPedido(email, sku)` pasando los dos `String` en orden invertido y el compilador no avisa.

> **En palabras sencillas:** Envolver `Sku` en `@JvmInline value class Sku(val valor: String)` da seguridad total de tipos en compilación sin crear un objeto extra en la memoria JVM.

#### Cómo funciona

```mermaid
flowchart LR
  Raw["String suelto (confundible)"] --> VC["@JvmInline value class Sku (seguro, 0 overhead)"]
```

1. **Usar `companion object` para métodos fábrica (`Producto.gratis(...)`):** Alternativa idiomática a `static` de Java.
2. **Crear `@JvmInline value class Sku(val codigo: String)`:** Impide mezclar `Sku` con `Email` o `PedidoId`.
3. **Probar en compilación real:** Cero sobrecosto en tiempo de ejecución.

#### Glosario del tema
- **`object`:** Declaración de singleton thread-safe garantizado por el lenguaje.
- **`@JvmInline value class`:** Envoltorio tipado de una propiedad que el compilador desempaqueta a su tipo primitivo/String en bytecode.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Kotlin (aurora-kt)** · Carpeta única `~/labs/kotlin/aurora-kt` · Archivo que creas o editas ahora: `TiposDominio.kt` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kotlin/aurora-kt`: `Producto.kt` · Comando para probarlo: `kotlinc TiposDominio.kt -include-runtime -d tipos.jar && java -jar tipos.jar`.

Asegúrate de estar dentro de `~/labs/kotlin/aurora-kt` y crea o actualiza `TiposDominio.kt`:

```kotlin
@JvmInline
value class Sku(val codigo: String) {
    init { require(codigo.isNotBlank()) }
}

object ImpuestosAurora {
    const val IVA_PCT = 19
    fun conIva(centavos: Long): Long = centavos + (centavos * IVA_PCT) / 100
}

fun main() {
    val sku = Sku("CAF-001")
    println("SKU=${sku.codigo} | Con IVA=${ImpuestosAurora.conIva(1000L)}")
}
```

Ejecuta en tu terminal dentro de `~/labs/kotlin/aurora-kt`:

```bash
kotlinc TiposDominio.kt -include-runtime -d tipos.jar && java -jar tipos.jar
```

Combinas seguridad de dominio (`Sku`) con un singleton puro sin estado mutable (`ImpuestosAurora`).

> **Salida esperada:**
> ```text
> SKU=CAF-001 | Con IVA=1190
> ```

> **Trampa común:** Guardar estado mutable de usuarios dentro de un `object` global compartido: provoca condiciones de carrera y tests contaminados.

> **Si algo falla:**
> - **Nota:** `const val` dentro de un `object` se compila como constante en línea en tiempo de compilación.

> **Dudas frecuentes:**
> - *¿Cuándo usar `enum class` vs `object`?* `enum` para un conjunto fijo de opciones simples (`PENDIENTE`, `PAGADO`, `ENVIADO`).

#### Ejercicio verificable 2
¿Qué ventaja ofrece `@JvmInline value class Sku(val codigo: String)` frente a pasar un `String` normal?

**Respuesta esperada:** Evita mezclar por error parámetros del mismo tipo primitivo en compilación sin agregar sobrecosto de memoria en ejecución

</details>

### Tema 3: Propiedades computadas, visibilidad (internal) y constructores secundarios · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar propiedades computadas (`get() = ...`) para valores derivados: Nunca almacenes `total` si ya tienes `precio * cantidad`
- usar `internal` para clases de implementación que no forman parte de la api pública: Mejor encapsulamiento que el paquete de Java
- preferir parámetros por defecto sobre múltiples constructores secundarios: Menos código repetitivo

> **Antes de empezar:** En Kotlin las clases son cerradas (`final`) por defecto, los campos tienen propiedades con getters/setters limpios y existe el modificador `internal` (visible solo dentro del mismo módulo Gradle).

> **Problema real:** Exponer todo como `public` hace que otros módulos dependan de clases internas que mañana quieres refactorizar.

> **En palabras sencillas:** Una propiedad computada (`val precioUsd: Double get() = precioCentavos / 100.0`) se calcula al vuelo sin guardar datos redundantes que puedan desincronizarse.

#### Cómo funciona

```mermaid
flowchart LR
  Priv["private (archivo/clase)"] --> Int["internal (mismo módulo)"] --> Pub["public (contrato externo)"]
```

1. **Usar propiedades computadas (`get() = ...`) para valores derivados:** Nunca almacenes `total` si ya tienes `precio * cantidad`.
2. **Usar `internal` para clases de implementación que no forman parte de la API pública:** Mejor encapsulamiento que el paquete de Java.
3. **Preferir parámetros por defecto sobre múltiples constructores secundarios:** Menos código repetitivo.

#### Glosario del tema
- **Propiedad computada:** Propiedad sin campo en memoria cuyo valor se calcula dinámicamente en su `get()`.
- **`internal`:** Visibilidad de Kotlin restringida al mismo módulo de compilación.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Kotlin (aurora-kt)** · Carpeta única `~/labs/kotlin/aurora-kt` · Archivo que creas o editas ahora: `LineaPedido.kt` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kotlin/aurora-kt`: `TiposDominio.kt` · Comando para probarlo: `kotlinc LineaPedido.kt -include-runtime -d linea.jar && java -jar linea.jar`.

Asegúrate de estar dentro de `~/labs/kotlin/aurora-kt` y crea o actualiza `LineaPedido.kt`:

```kotlin
data class LineaPedido(val sku: String, val precioCentavos: Long, val cantidad: Int) {
    val subtotalCentavos: Long get() = precioCentavos * cantidad
}

fun main() {
    val linea = LineaPedido("CAF-001", 1490L, 3)
    println("Subtotal calculado: ${linea.subtotalCentavos} centavos")
}
```

Ejecuta en tu terminal dentro de `~/labs/kotlin/aurora-kt`:

```bash
kotlinc LineaPedido.kt -include-runtime -d linea.jar && java -jar linea.jar
```

Si mañana creas `linea.copy(cantidad = 4)`, `subtotalCentavos` se actualiza solo sin poder desincronizarse jamás.

> **Salida esperada:**
> ```text
> Subtotal calculado: 4470 centavos
> ```

> **Trampa común:** Almacenar `subtotalCentavos` como propiedad fija aparte y olvidar recalcularlo en un `.copy(...)`.

> **Si algo falla:**
> - **Clases abiertas a herencia:** En Kotlin debes escribir explícitamente `open class` si permites heredar de una clase (favorece composición sobre herencia).

> **Dudas frecuentes:**
> - *¿Puedo tener `private set` en un `var`?* Sí: cualquiera puede leerla, solo la propia clase puede modificarla.

#### Ejercicio verificable 3
¿Por qué las clases en Kotlin son `final` (cerradas a herencia) por defecto salvo que marques `open` o `sealed`?

**Respuesta esperada:** Para fomentar la composición sobre la herencia frágil y evitar subclases inesperadas que rompan invariantes

</details>

> **Hacia dónde vamos:** Ya tienes listo *Modelos inmutables Producto y Pedido con validaciones en aurora-kt* dentro de `~/labs/kotlin/aurora-kt`. En el [Módulo 3: Interfaces y sealed class](/curso/kotlin/3) continuaremos sobre estos mismos archivos para avanzar a **Interfaces, sealed class y modelado de estados imposibles de romper**.
