# Módulo 3: Interfaces, sealed class y modelado de estados imposibles de romper

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Interfaces, sealed class y modelado de estados imposibles de romper**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Interfaces con métodos por defecto y composición limpia**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Interfaces, sealed class y modelado de estados imposibles de romper**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Kotlin distingue en el propio sistema de tipos entre referencias anulables (`T?`) y no anulables (`T`), eliminando gran parte de los `NullPointerException` en compilación. Las funciones de orden superior, clases de datos (`data class`), `sealed class` y **corrutinas** permiten modelar estados exhaustivos y asincronía secuencial sin bloquear hilos. En este módulo aplicas exactamente ese principio al trabajar con **Interfaces, sealed class y modelado de estados imposibles de romper**.

**Ficha conceptual (las 5 preguntas clave para Interfaces, sealed class y modelado de estados imposibles de romper):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Interfaces, sealed class y modelado de estados imposibles de romper** dentro de `kotlin`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Interfaces, sealed class y modelado de estados imposibles de romper** en proyectos de kotlin. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `kotlin`. |
| **Por qué se aplica aquí** | Porque dominar **Interfaces, sealed class y modelado de estados imposibles de romper** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Interfaces, sealed class y modelado de estados imposibles de romper**. |


### Tema 1: Interfaces con métodos por defecto y composición limpia · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- definir `fun interface` (interfaz funcional sam) para estrategias de un solo método: Permite pasar lambdas directamente
- componer múltiples reglas en una lista: Abierto a extensión, cerrado a modificación
- probar dos implementaciones intercambiables: Cero herencia frágil

**Problema real:** Crear árboles de herencia de 4 niveles (`Producto -> ProductoFisico -> ProductoBebida -> Cafe`) rígidos y difíciles de cambiar.

**Modelo mental:** Una interfaz es un enchufe estándar: cualquier estrategia de descuento que enchufe en `ReglaDescuento` funciona con el carrito sin cambiar el carrito.

#### Cómo funciona

```mermaid
flowchart LR
  Int["interface ReglaDescuento"] --> I1["DescuentoPorcentaje"]
  Int --> I2["DescuentoFijo"]
```

1. **Definir `fun interface` (interfaz funcional SAM) para estrategias de un solo método:** Permite pasar lambdas directamente.
2. **Componer múltiples reglas en una lista:** Abierto a extensión, cerrado a modificación.
3. **Probar dos implementaciones intercambiables:** Cero herencia frágil.

#### Conceptos clave
- **`fun interface`:** Interfaz con un único método abstracto (SAM) que puede implementarse directamente con una lambda `{ ... }`.
- **Composición:** Construir comportamiento combinando objetos pequeños por interfaz en lugar de heredar de clases padre rígidas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
10%: 9000 | Bono: 9500
```

> **Trampa común:** Usar herencia cuando dos clases solo comparten un comportamiento puntual y no una relación estricta «es un».

**Si algo falla:**
- **Delegación de interfaces con `by`:** `class CarritoLogueado(base: Repositorio) : Repositorio by base` reenvía todos los métodos automáticamente sin código repetitivo.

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

**Problema real:** Añades un nuevo estado `Reembolsado` y olvidas manejarlo en la pantalla de facturas, causando un bug silencioso.

**Modelo mental:** Una `sealed interface` es una caja cerrada con un número conocido de formas posibles: si mañana agregas `Reembolsado`, cada `when` del proyecto te avisa en compilación dónde falta atenderlo.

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

#### Conceptos clave
- **`sealed interface` / `sealed class`:** Jerarquía cerrada cuyos subtipos son todos conocidos en tiempo de compilación dentro del mismo módulo.
- **`when` exhaustivo:** Comprobación del compilador de que todas las ramas de un tipo sellado o enum están cubiertas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Pago aprobado (ref AUR-901)
Pago rechazado: Fondos insuficientes
```

> **Trampa común:** Poner un `else -> "desconocido"` en un `when` sobre `sealed interface`: anula la protección del compilador cuando añadas nuevos estados.

**Si algo falla:**
- **Nota:** Usa `sealed interface` por defecto (más flexible y ligero); usa `sealed class` solo si los hijos comparten estado o constructor común.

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

**Problema real:** Un `Pedido` tiene `fechaEnvio != null` pero `estado == "CANCELADO"` porque se modeló con 10 campos anulables sueltos.

**Modelo mental:** El principio **«hacer imposibles los estados ilegales»** usa tipos sellados para que solo `PedidoEnviado` tenga `codigoSeguimiento`.

#### Cómo funciona

```mermaid
flowchart LR
  Bad["1 clase con 8 campos null"] -.-> Good["sealed interface: cada estado tiene solo sus campos reales"]
```

1. **Representar estados con datos distintos como subtipos de una `sealed interface`:** Elimina decenas de `if (x != null)`.
2. **Mantener colecciones de solo lectura (`List`, no `MutableList`) en propiedades públicas:** Impide mutaciones externas.
3. **Probar transiciones de estado puras sin efectos secundarios:** Fácil de testear en milisegundos.

#### Conceptos clave
- **Estados ilegales irrepresentables:** Técnica de diseño donde el sistema de tipos impide construir combinaciones contradictorias de datos.
- **`List` vs `MutableList`:** En Kotlin las colecciones son de solo lectura por defecto (`listOf`); solo usas `mutableListOf` cuando realmente mutas localmente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Enviado(totalCentavos=4470, guia=GUIA-77)
```

**Trampa común:** Devolver una `MutableList` interna directamente como `List`: alguien podría hacer cast y mutar tu estado interno (usa `.toList()` si la lista interna cambia).

**Si algo falla:**
- **Nota:** Kotlin distingue claramente `List` (lectura) y `MutableList` (lectura y escritura) en el propio sistema de tipos.

#### Ejercicio verificable 3
¿Por qué Kotlin separa `List<T>` de `MutableList<T>` en su librería estándar?

**Respuesta esperada:** Para favorecer la inmutabilidad por defecto y evitar que el código consumidor modifique inesperadamente una lista expuesta

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Interfaces con métodos por defecto y composición limpia**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Interfaces, sealed class y modelado de estados imposibles de romper** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un desarrollador escribe `usuario!!.nombre` para silenciar al compilador y en producción cae con `NullPointerException`. ¿Qué operador (`?.` + `?:`) reemplaza al `!!` de forma segura?

#### Procedimiento recomendado antes de programar (Interfaces, sealed class y modelado de estados imposibles de romper)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Interfaces, sealed class y modelado de estados imposibles de romper** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Interfaces, sealed class y modelado de estados imposibles de romper** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Interfaces, sealed class y modelado de estados imposibles de romper** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Interfaces, sealed class y modelado de estados imposibles de romper** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Kotlin idiomático, el sistema de tipos distingue nulabilidad (`?` vs no-nulo), `data class` y `sealed class` modelan estados finitos exhaustivos en `when`, y las coroutines estructuradas garantizan cancelación cooperativa.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta las pruebas (`./gradlew test`) verificando tipos nulos, casos del `when` y manejo de excepciones.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Interfaces, sealed class y modelado de estados imposibles de romper** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Interfaces, sealed class y modelado de estados imposibles de romper** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 2](/curso/kotlin/2) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 4](/curso/kotlin/4).
