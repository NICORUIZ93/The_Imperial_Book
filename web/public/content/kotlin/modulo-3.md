# Módulo 3: Interfaces, sealed class y modelado de estados imposibles de romper

> **De dónde venimos:** En el [Módulo 2: Clases y data class](/curso/kotlin/2) dejaste listo en `~/labs/kotlin/aurora-kt`: *Modelos inmutables Producto y Pedido con validaciones en aurora-kt*. Seguimos trabajando dentro de **la misma carpeta `~/labs/kotlin/aurora-kt`** de **Tienda Aurora Kotlin (aurora-kt)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Interfaces, sealed class y modelado de estados imposibles de romper**.

## Aprende construyendo

### Tema 1: Interfaces con métodos por defecto y composición limpia · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- definir `fun interface` (interfaz funcional sam) para estrategias de un solo método: Permite pasar lambdas directamente
- componer múltiples reglas en una lista: Abierto a extensión, cerrado a modificación
- probar dos implementaciones intercambiables: Cero herencia frágil

> **Antes de empezar:** Las interfaces en Kotlin pueden declarar contratos abstractos e incluso implementaciones por defecto y propiedades, facilitando desacoplar reglas de negocio.

> **Problema real:** Crear árboles de herencia de 4 niveles (`Producto -> ProductoFisico -> ProductoBebida -> Cafe`) rígidos y difíciles de cambiar.

> **Modelo mental:** Una interfaz es un enchufe estándar: cualquier estrategia de descuento que enchufe en `ReglaDescuento` funciona con el carrito sin cambiar el carrito.

#### Cómo funciona

```mermaid
flowchart LR
  Int["interface ReglaDescuento"] --> I1["DescuentoPorcentaje"]
  Int --> I2["DescuentoFijo"]
```

1. **Definir `fun interface` (interfaz funcional SAM) para estrategias de un solo método:** Permite pasar lambdas directamente.
2. **Componer múltiples reglas en una lista:** Abierto a extensión, cerrado a modificación.
3. **Probar dos implementaciones intercambiables:** Cero herencia frágil.

#### Glosario del tema
- **`fun interface`:** Interfaz con un único método abstracto (SAM) que puede implementarse directamente con una lambda `{ ... }`.
- **Composición:** Construir comportamiento combinando objetos pequeños por interfaz en lugar de heredar de clases padre rígidas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Kotlin (aurora-kt)** · Carpeta única `~/labs/kotlin/aurora-kt` · Archivo que creas o editas ahora: `Estrategias.kt` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kotlin/aurora-kt`: `LineaPedido.kt` · Comando para probarlo: `kotlinc Estrategias.kt -include-runtime -d estrategias.jar && java -jar estrategias.jar`.

Asegúrate de estar dentro de `~/labs/kotlin/aurora-kt` y crea o actualiza `Estrategias.kt`:

```kotlin
fun interface ReglaDescuento {
    fun aplicar(subtotalCentavos: Long): Long
}

fun main() {
    val diezPorCiento = ReglaDescuento { it - (it * 10) / 100 }
    val bonoFijo = ReglaDescuento { (it - 500L).coerceAtLeast(0L) }
    println("10%: ${diezPorCiento.aplicar(10000L)} | Bono: ${bonoFijo.aplicar(10000L)}")
}
```

Ejecuta en tu terminal dentro de `~/labs/kotlin/aurora-kt`:

```bash
kotlinc Estrategias.kt -include-runtime -d estrategias.jar && java -jar estrategias.jar
```

`coerceAtLeast(0L)` garantiza en una sola llamada legible que un bono fijo jamás produzca un total negativo.

> **Salida esperada:**
> ```text
> 10%: 9000 | Bono: 9500
> ```

> **Trampa común:** Usar herencia cuando dos clases solo comparten un comportamiento puntual y no una relación estricta «es un».

> **Si algo falla:**
> - **Delegación de interfaces con `by`:** `class CarritoLogueado(base: Repositorio) : Repositorio by base` reenvía todos los métodos automáticamente sin código repetitivo.

> **Dudas frecuentes:**
> - *¿Una clase puede implementar múltiples interfaces?* Sí, tantas como necesite.

#### Ejercicio verificable 1
¿Qué ventaja ofrece declarar `fun interface` en lugar de una `interface` normal cuando tiene un único método abstracto?

**Respuesta esperada:** Permite instanciarla directamente pasando una expresión lambda compacta sin crear una clase aparte

</details>

### Tema 2: sealed interface y when exhaustivo: el compilador vigila tus estados · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar `data object` para estados sin datos extra (kotlin 1.9+): Genera un `toString()` limpio
- usar `data class` para estados que transportan información propia: Cada rama tiene exactamente los datos que le corresponden
- escribir `when (estado)` sin `else`: Así el compilador garantiza exhaustividad al 100 %

> **Antes de empezar:** Un pago puede estar `Pendiente`, `Aprobado(referencia)` o `Rechazado(motivo)`. Con `enum` no puedes guardar datos distintos por estado; con `sealed interface` sí, y el compilador te exige cubrir TODOS los casos.

> **Problema real:** Añades un nuevo estado `Reembolsado` y olvidas manejarlo en la pantalla de facturas, causando un bug silencioso.

> **Modelo mental:** Una `sealed interface` es una caja cerrada con un número conocido de formas posibles: si mañana agregas `Reembolsado`, cada `when` del proyecto te avisa en compilación dónde falta atenderlo.

#### Cómo funciona

```mermaid
flowchart TD
  S["sealed interface EstadoPago"] --> P["data object Pendiente"]
  S --> A["data class Aprobado(ref)"]
  S --> R["data class Rechazado(motivo)"]
```

1. **Usar `data object` para estados sin datos extra (Kotlin 1.9+):** Genera un `toString()` limpio.
2. **Usar `data class` para estados que transportan información propia:** Cada rama tiene exactamente los datos que le corresponden.
3. **Escribir `when (estado)` SIN `else`:** Así el compilador garantiza exhaustividad al 100 %.

#### Glosario del tema
- **`sealed interface` / `sealed class`:** Jerarquía cerrada cuyos subtipos son todos conocidos en tiempo de compilación dentro del mismo módulo.
- **`when` exhaustivo:** Comprobación del compilador de que todas las ramas de un tipo sellado o enum están cubiertas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Kotlin (aurora-kt)** · Carpeta única `~/labs/kotlin/aurora-kt` · Archivo que creas o editas ahora: `EstadoPago.kt` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kotlin/aurora-kt`: `Estrategias.kt` · Comando para probarlo: `kotlinc EstadoPago.kt -include-runtime -d pago.jar && java -jar pago.jar`.

Asegúrate de estar dentro de `~/labs/kotlin/aurora-kt` y crea o actualiza `EstadoPago.kt`:

```kotlin
sealed interface EstadoPago {
    data object Pendiente : EstadoPago
    data class Aprobado(val referencia: String) : EstadoPago
    data class Rechazado(val motivo: String) : EstadoPago
}

fun mensajeCliente(estado: EstadoPago): String = when (estado) {
    EstadoPago.Pendiente -> "Verificando tu pago..."
    is EstadoPago.Aprobado -> "Pago aprobado (ref ${estado.referencia})"
    is EstadoPago.Rechazado -> "Pago rechazado: ${estado.motivo}"
}

fun main() {
    println(mensajeCliente(EstadoPago.Aprobado("AUR-901")))
    println(mensajeCliente(EstadoPago.Rechazado("Fondos insuficientes")))
}
```

Ejecuta en tu terminal dentro de `~/labs/kotlin/aurora-kt`:

```bash
kotlinc EstadoPago.kt -include-runtime -d pago.jar && java -jar pago.jar
```

Si mañana agregas `data class Reembolsado(val id: String) : EstadoPago`, el compilador marcará en rojo `mensajeCliente` hasta que lo atiendas.

> **Salida esperada:**
> ```text
> Pago aprobado (ref AUR-901)
> Pago rechazado: Fondos insuficientes
> ```

> **Trampa común:** Poner un `else -> "desconocido"` en un `when` sobre `sealed interface`: anula la protección del compilador cuando añadas nuevos estados.

> **Si algo falla:**
> - **Nota:** Usa `sealed interface` por defecto (más flexible y ligero); usa `sealed class` solo si los hijos comparten estado o constructor común.

> **Dudas frecuentes:**
> - *¿Sirve este patrón para UI en Android/Compose?* Es literalmente la base del manejo de estado `UiState` (`Cargando`, `Exito`, `Error`).

#### Ejercicio verificable 2
¿Por qué debes evitar agregar una rama `else ->` en un `when` sobre una `sealed interface`?

**Respuesta esperada:** Porque perderías la verificación exhaustiva del compilador cuando agregues nuevos subtipos en el futuro

</details>

### Tema 3: Igualdad, hashCode y diseño de modelos inmutables de dominio · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- representar estados con datos distintos como subtipos de una `sealed interface`: Elimina decenas de `if (x != null)`
- mantener colecciones de solo lectura (`list`, no `mutablelist`) en propiedades públicas: Impide mutaciones externas
- probar transiciones de estado puras sin efectos secundarios: Fácil de testear en milisegundos

> **Antes de empezar:** Combinar `data class` + `sealed interface` + `value class` te permite modelar dominios complejos sin estados ilegales.

> **Problema real:** Un `Pedido` tiene `fechaEnvio != null` pero `estado == "CANCELADO"` porque se modeló con 10 campos anulables sueltos.

> **Modelo mental:** El principio **«hacer imposibles los estados ilegales»** usa tipos sellados para que solo `PedidoEnviado` tenga `codigoSeguimiento`.

#### Cómo funciona

```mermaid
flowchart LR
  Bad["1 clase con 8 campos null"] -.-> Good["sealed interface: cada estado tiene solo sus campos reales"]
```

1. **Representar estados con datos distintos como subtipos de una `sealed interface`:** Elimina decenas de `if (x != null)`.
2. **Mantener colecciones de solo lectura (`List`, no `MutableList`) en propiedades públicas:** Impide mutaciones externas.
3. **Probar transiciones de estado puras sin efectos secundarios:** Fácil de testear en milisegundos.

#### Glosario del tema
- **Estados ilegales irrepresentables:** Técnica de diseño donde el sistema de tipos impide construir combinaciones contradictorias de datos.
- **`List` vs `MutableList`:** En Kotlin las colecciones son de solo lectura por defecto (`listOf`); solo usas `mutableListOf` cuando realmente mutas localmente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Kotlin (aurora-kt)** · Carpeta única `~/labs/kotlin/aurora-kt` · Archivo que creas o editas ahora: `EstadosPedido.kt` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kotlin/aurora-kt`: `EstadoPago.kt` · Comando para probarlo: `kotlinc EstadosPedido.kt -include-runtime -d pedido_estado.jar && java -jar pedido_estado.jar`.

Asegúrate de estar dentro de `~/labs/kotlin/aurora-kt` y crea o actualiza `EstadosPedido.kt`:

```kotlin
sealed interface PedidoEstado {
    data class Creado(val totalCentavos: Long) : PedidoEstado
    data class Enviado(val totalCentavos: Long, val guia: String) : PedidoEstado
}

fun enviar(pedido: PedidoEstado.Creado, guia: String): PedidoEstado.Enviado {
    require(guia.isNotBlank())
    return PedidoEstado.Enviado(pedido.totalCentavos, guia)
}

fun main() {
    val enviado = enviar(PedidoEstado.Creado(4470L), "GUIA-77")
    println(enviado)
}
```

Ejecuta en tu terminal dentro de `~/labs/kotlin/aurora-kt`:

```bash
kotlinc EstadosPedido.kt -include-runtime -d pedido_estado.jar && java -jar pedido_estado.jar
```

Es físicamente imposible llamar a `enviar(...)` con un pedido ya enviado o crear un `Enviado` sin `guia`.

> **Salida esperada:**
> ```text
> Enviado(totalCentavos=4470, guia=GUIA-77)
> ```

> **Trampa común:** Devolver una `MutableList` interna directamente como `List`: alguien podría hacer cast y mutar tu estado interno (usa `.toList()` si la lista interna cambia).

> **Si algo falla:**
> - **Nota:** Kotlin distingue claramente `List` (lectura) y `MutableList` (lectura y escritura) en el propio sistema de tipos.

> **Dudas frecuentes:**
> - *¿Cómo funciona esto con JSON?* Con `kotlinx.serialization` puedes serializar polimórficamente clases `@Serializable` selladas.

#### Ejercicio verificable 3
¿Por qué Kotlin separa `List<T>` de `MutableList<T>` en su librería estándar?

**Respuesta esperada:** Para favorecer la inmutabilidad por defecto y evitar que el código consumidor modifique inesperadamente una lista expuesta

</details>

> **Hacia dónde vamos:** Ya tienes listo *Jerarquía sellada EstadoPago y estrategias de descuento con interfaces en aurora-kt* dentro de `~/labs/kotlin/aurora-kt`. En el [Módulo 4: Colecciones y lambdas](/curso/kotlin/4) continuaremos sobre estos mismos archivos para avanzar a **Colecciones funcionales, lambdas y rendimiento con Sequence**.
