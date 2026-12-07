# Módulo 6: Genéricos, varianza (out/in) y manejo de errores funcional con Result

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Genéricos, varianza (out/in) y manejo de errores funcional con Result**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Genéricos, restricciones de tipo y funciones inline reified**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Genéricos, varianza (out/in) y manejo de errores funcional con Result**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Kotlin distingue en el propio sistema de tipos entre referencias anulables (`T?`) y no anulables (`T`), eliminando gran parte de los `NullPointerException` en compilación. Las funciones de orden superior, clases de datos (`data class`), `sealed class` y **corrutinas** permiten modelar estados exhaustivos y asincronía secuencial sin bloquear hilos. En este módulo aplicas exactamente ese principio al trabajar con **Genéricos, varianza (out/in) y manejo de errores funcional con Result**.

**Ficha conceptual (las 5 preguntas clave para Genéricos, varianza (out/in) y manejo de errores funcional con Result):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Genéricos, varianza (out/in) y manejo de errores funcional con Result** dentro de `kotlin`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Genéricos, varianza (out/in) y manejo de errores funcional con Result** en proyectos de kotlin. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `kotlin`. |
| **Por qué se aplica aquí** | Porque dominar **Genéricos, varianza (out/in) y manejo de errores funcional con Result** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Genéricos, varianza (out/in) y manejo de errores funcional con Result**. |


### Tema 1: Genéricos, restricciones de tipo y funciones inline reified · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- declarar clases y funciones genéricas con restricciones (`<t : comparable<t>>`): Reutilización con seguridad de tipos
- entender `inline fun <reified t>` para inspeccionar `t::class` o filtrar con `is t`: Superpoder exclusivo de Kotlin sobre la JVM
- probar `pagina<t>` con productos de tienda aurora: Cero casts manuales

**Problema real:** Duplicar `PaginaProductos`, `PaginaPedidos` y `PaginaClientes` con exactamente la misma lógica.

**Modelo mental:** Un tipo genérico `Pagina<T>` es un molde universal: le pasas el ingrediente `T` y Kotlin verifica cada tipo. Además, `inline fun <reified T>` conserva el tipo `T` en ejecución venciendo el borrado de tipos (*type erasure*) de la JVM.

#### Cómo funciona

```mermaid
flowchart LR
  Gen["data class Pagina<T>(items: List<T>, total: Int)"] --> P1["Pagina<Producto>"]
  Gen --> P2["Pagina<Pedido>"]
```

1. **Declarar clases y funciones genéricas con restricciones (`<T : Comparable<T>>`):** Reutilización con seguridad de tipos.
2. **Entender `inline fun <reified T>` para inspeccionar `T::class` o filtrar con `is T`:** Superpoder exclusivo de Kotlin sobre la JVM.
3. **Probar `Pagina<T>` con productos de Tienda Aurora:** Cero casts manuales.

#### Conceptos clave
- **`reified`:** Modificador en funciones `inline` que preserva el tipo genérico `T` en tiempo de ejecución en la JVM.
- **Type Erasure:** Borrado de parámetros genéricos en bytecode JVM en clases normales.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/kotlin/aurora-kt` y crea o actualiza `Genericos.kt`:

```kotlin
data class Pagina<T>(val items: List<T>, val pagina: Int, val total: Int)

inline fun <reified T> List<Any>.soloDeTipo(): List<T> = filterIsInstance<T>()

fun main() {
    val pag = Pagina(listOf("CAF-001", "TAZ-002"), pagina = 1, total = 2)
    val mezcla: List<Any> = listOf("CAF-001", 1490, "TAZ-002")
    println(pag)
    println("Solo textos: ${mezcla.soloDeTipo<String>()}")
}
```

Ejecuta en tu terminal dentro de `~/labs/kotlin/aurora-kt`:

```bash
kotlinc Genericos.kt -include-runtime -d genericos.jar && java -jar genericos.jar
```

Gracias a `inline` + `reified`, `soloDeTipo<String>()` sabe exactamente qué clase es `T` en ejecución sin pasar `String::class.java`.

**Salida esperada:**
```text
Pagina(items=[CAF-001, TAZ-002], pagina=1, total=2)
Solo textos: [CAF-001, TAZ-002]
```

> **Trampa común:** Hacer `inline` funciones enormes de 100 líneas: duplica bytecode en cada punto de llamada; resérvalo para funciones cortas con lambdas o `reified`.

**Si algo falla:**
- **Nota:** En Kotlin `List<T>` ya tiene `filterIsInstance<String>()` en su librería estándar gracias a `reified`.

#### Ejercicio verificable 1
¿Qué problema de la JVM resuelve declarar una función como `inline fun <reified T>` en Kotlin?

**Respuesta esperada:** Permite acceder al tipo real T en tiempo de ejecución (como is T o T::class) superando el type erasure de la JVM

</details>

### Tema 2: Varianza en palabras sencillas: productores (out) y consumidores (in) · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar `out t` en interfaces de solo lectura (repositorios de consulta): Permite polimorfismo natural
- usar `in t` en comparadores o manejadores de eventos: Un `Consumidor<Any>` puede consumir `String`
- entender por qué las cajas mutables son invariantes: Si metieras una `Taza` en una `MutableList<Cafe>`, corromperías la lista

**Problema real:** Errores crípticos de `Type mismatch: Required Caja<Producto>, Found Caja<Cafe>`.

**Modelo mental:** Regla **PECS** en Kotlin: **`out`** solo **produce** (saca `T` hacia afuera, como `List<out E>` -> covariante); **`in`** solo **consume** (recibe `T` hacia adentro, como `Comparable<in T>` -> contravariante).

#### Cómo funciona

```mermaid
flowchart LR
  Out["interface Productor<out T>: solo devuelve T"] --- In["interface Consumidor<in T>: solo recibe T"]
```

1. **Usar `out T` en interfaces de solo lectura (repositorios de consulta):** Permite polimorfismo natural.
2. **Usar `in T` en comparadores o manejadores de eventos:** Un `Consumidor<Any>` puede consumir `String`.
3. **Entender por qué las cajas mutables son invariantes:** Si metieras una `Taza` en una `MutableList<Cafe>`, corromperías la lista.

#### Conceptos clave
- **Covarianza (`out`):** Preserva la relación de subtipo (`Productor<Sub>` es subtipo de `Productor<Super>`) porque solo produce `T`.
- **Contravarianza (`in`):** Invierte la relación (`Consumidor<Super>` es subtipo de `Consumidor<Sub>`) porque solo consume `T`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/kotlin/aurora-kt` y crea o actualiza `Varianza.kt`:

```kotlin
interface FuenteLectura<out T> {
    fun leer(): T
}

class FuenteCafe : FuenteLectura<String> {
    override fun leer(): String = "CAF-001"
}

fun imprimir(fuente: FuenteLectura<Any>) = println("Leido: ${fuente.leer()}")

fun main() {
    imprimir(FuenteCafe())
}
```

Ejecuta en tu terminal dentro de `~/labs/kotlin/aurora-kt`:

```bash
kotlinc Varianza.kt -include-runtime -d varianza.jar && java -jar varianza.jar
```

Gracias a `<out T>`, `FuenteLectura<String>` encaja limpiamente donde se espera `FuenteLectura<Any>`.

**Salida esperada:**
```text
Leido: CAF-001
```

> **Trampa común:** Poner `out T` e intentar declarar un método `fun guardar(item: T)`: el compilador lo bloquea porque `out` solo permite posición de salida.

**Si algo falla:**
- **Proyección estrella `*`:** Cuando no te importa el tipo concreto en lectura, usa `List<*>` (equivalente a `List<?>` de Java).

#### Ejercicio verificable 2
En Kotlin, ¿qué palabra clave de varianza (`out` o `in`) usarías en una interfaz que únicamente devuelve valores de tipo `T`?

**Respuesta esperada:** out (covarianza, productor)

</details>

### Tema 3: Manejo de errores expresivo con Result<T>, runCatching y tipos sellados · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar `runcatching { ... }` para envolver operaciones que pueden fallar: Encadena con `.map`, `.recover` y `.getOrElse`
- ¡cuidado crítico en corrutinas!: nunca tragues `cancellationexception` dentro de `runcatching`: Relánzala siempre para respetar la cancelación estructurada
- para múltiples errores de dominio tipados, preferir una `sealed interface` propia:  Exhaustiva en compilación

**Problema real:** Un método lanza una excepción no documentada y nadie en el equipo recuerda atraparla con `try/catch`.

**Modelo mental:** Devolver `Result<Long>` hace el posible fallo parte visible de la firma de la función: quien llama maneja éxito y error con `.fold(onSuccess = ..., onFailure = ...)`.

#### Cómo funciona

```mermaid
flowchart LR
  Op["runCatching { ... }"] --> Res["Result<Long>"]
  Res -->|"fold"| Ok["onSuccess"]
  Res -->|"fold"| Err["onFailure"]
```

1. **Usar `runCatching { ... }` para envolver operaciones que pueden fallar:** Encadena con `.map`, `.recover` y `.getOrElse`.
2. **¡Cuidado crítico en corrutinas!: nunca tragues `CancellationException` dentro de `runCatching`:** Relánzala siempre para respetar la cancelación estructurada.
3. **Para múltiples errores de dominio tipados, preferir una `sealed interface` propia:**  Exhaustiva en compilación.

#### Conceptos clave
- **`Result<T>`:** Tipo estándar en línea de Kotlin que encapsula un resultado exitoso `T` o una excepción `Throwable`.
- **`fold`:** Método de `Result` que obliga a manejar explícitamente tanto `onSuccess` como `onFailure`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/kotlin/aurora-kt` y crea o actualiza `ErroresResult.kt`:

```kotlin
fun parsearPrecioCentavos(texto: String): Result<Long> = runCatching {
    val valor = texto.trim().toLong()
    require(valor >= 0) { "Precio negativo" }
    valor
}

fun main() {
    val ok = parsearPrecioCentavos("1490").getOrElse { 0L }
    val mal = parsearPrecioCentavos("-5").fold(onSuccess = { "OK: $it" }, onFailure = { "Error: ${it.message}" })
    println("Valido=$ok | Invalido=$mal")
}
```

Ejecuta en tu terminal dentro de `~/labs/kotlin/aurora-kt`:

```bash
kotlinc ErroresResult.kt -include-runtime -d errores.jar && java -jar errores.jar
```

Sin bloques `try/catch` dispersos, la firma `Result<Long>` obliga a tratar el error con claridad.

**Salida esperada:**
```text
Valido=1490 | Invalido=Error: Precio negativo
```

**Trampa común:** Usar `runCatching` dentro de una función `suspend` sin comprobar `if (e is CancellationException) throw e`: rompe la cancelación de corrutinas.

**Si algo falla:**
- **Nota:** Para errores de negocio ricos (`SinStock`, `CuponVencido`, `PagoRechazado`), una `sealed interface ResultadoCompra` es aún mejor que `Result<T>`.

#### Ejercicio verificable 3
¿Qué precaución crítica debes tener si usas `runCatching` dentro de una función `suspend` con corrutinas?

**Respuesta esperada:** No capturar ni silenciar CancellationException: debe relanzarse para no romper la cancelación estructurada

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Genéricos, restricciones de tipo y funciones inline reified**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Genéricos, varianza (out/in) y manejo de errores funcional con Result** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un desarrollador escribe `usuario!!.nombre` para silenciar al compilador y en producción cae con `NullPointerException`. ¿Qué operador (`?.` + `?:`) reemplaza al `!!` de forma segura?

#### Procedimiento recomendado antes de programar (Genéricos, varianza (out/in) y manejo de errores funcional con Result)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Genéricos, varianza (out/in) y manejo de errores funcional con Result** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Genéricos, varianza (out/in) y manejo de errores funcional con Result** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En desarrollo móvil, la UI declarativa reacciona a un estado inmutable expuesto por el ViewModel/Controller, ejecutando E/S fuera del hilo principal (coroutines/async-await) para mantener 60–120 fps sin bloquear la interfaz.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica ciclo de vida (rotación/background), manejo de estados *loading/error/data* y ausencia de fugas en el hilo UI.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Genéricos, varianza (out/in) y manejo de errores funcional con Result** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Genéricos, varianza (out/in) y manejo de errores funcional con Result** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Kotlin idiomático, el sistema de tipos distingue nulabilidad (`?` vs no-nulo), `data class` y `sealed class` modelan estados finitos exhaustivos en `when`, y las coroutines estructuradas garantizan cancelación cooperativa.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta las pruebas (`./gradlew test`) verificando tipos nulos, casos del `when` y manejo de excepciones.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Genéricos, varianza (out/in) y manejo de errores funcional con Result** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Genéricos, varianza (out/in) y manejo de errores funcional con Result** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 5](/curso/kotlin/5) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 7](/curso/kotlin/7).
