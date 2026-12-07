# Módulo 10: DSLs tipados, interoperabilidad Java y proyecto final master Kotlin

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **DSLs tipados, interoperabilidad Java y proyecto final master Kotlin**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Construir tu propio DSL tipado con lambdas con receptor (PedidoDsl)**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **DSLs tipados, interoperabilidad Java y proyecto final master Kotlin**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Kotlin distingue en el propio sistema de tipos entre referencias anulables (`T?`) y no anulables (`T`), eliminando gran parte de los `NullPointerException` en compilación. Las funciones de orden superior, clases de datos (`data class`), `sealed class` y **corrutinas** permiten modelar estados exhaustivos y asincronía secuencial sin bloquear hilos. En este módulo aplicas exactamente ese principio al trabajar con **DSLs tipados, interoperabilidad Java y proyecto final master Kotlin**.

**Ficha conceptual (las 5 preguntas clave para DSLs tipados, interoperabilidad Java y proyecto final master Kotlin):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **DSLs tipados, interoperabilidad Java y proyecto final master Kotlin** dentro de `kotlin`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **DSLs tipados, interoperabilidad Java y proyecto final master Kotlin** en proyectos de kotlin. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `kotlin`. |
| **Por qué se aplica aquí** | Porque dominar **DSLs tipados, interoperabilidad Java y proyecto final master Kotlin** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **DSLs tipados, interoperabilidad Java y proyecto final master Kotlin**. |


### Tema 1: Construir tu propio DSL tipado con lambdas con receptor (PedidoDsl) · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- definir `class pedidobuilder` con método `item(...)`: Oculta la mutabilidad temporal dentro del builder y entrega un `Carrito` inmutable al final
- añadir `@dslmarker` en dsls anidados: Impide acceder por accidente a métodos de un bloque padre desde un bloque hijo
- compilar y ejecutar tu dsl sobre `carrito.kt`: Verificación directa en `aurora-kt`

**Problema real:** Constructores largos con 8 parámetros difíciles de leer al armar configuraciones o pedidos complejos.

**Modelo mental:** Una **lambda con receptor** (`PedidoBuilder.() -> Unit`) te deja escribir `pedido { item("CAF-001", 1490L, 2) }` con autocompletado y seguridad de tipos completa.

#### Cómo funciona

```mermaid
flowchart LR
  DSL["pedido { item('CAF-001', 1490, 2) }"] --> Builder["PedidoBuilder"] --> Carrito["Carrito inmutable verificado"]
```

1. **Definir `class PedidoBuilder` con método `item(...)`:** Oculta la mutabilidad temporal dentro del builder y entrega un `Carrito` inmutable al final.
2. **Añadir `@DslMarker` en DSLs anidados:** Impide acceder por accidente a métodos de un bloque padre desde un bloque hijo.
3. **Compilar y ejecutar tu DSL sobre `Carrito.kt`:** Verificación directa en `aurora-kt`.

#### Conceptos clave
- **Lambda con receptor (`T.() -> R`):** Tipo de función que se ejecuta con una instancia de `T` como `this` implícito, base de todos los DSLs de Kotlin.
- **`@DslMarker`:** Anotación que restringe el alcance implícito de `this` en DSLs con múltiples niveles anidados.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/kotlin/aurora-kt` y crea o actualiza `src/main/kotlin/aurora/PedidoDsl.kt`:

```kotlin
package aurora

class PedidoBuilder {
    private var carrito = Carrito()
    fun item(sku: String, precioCentavos: Long, cantidad: Int = 1) {
        carrito = carrito.agregar(ItemCarrito(sku, precioCentavos, cantidad))
    }
    fun construir(): Carrito = carrito
}

fun pedido(bloque: PedidoBuilder.() -> Unit): Carrito =
    PedidoBuilder().apply(bloque).construir()
```

Ejecuta en tu terminal dentro de `~/labs/kotlin/aurora-kt`:

```bash
kotlinc src/main/kotlin/aurora/Carrito.kt src/main/kotlin/aurora/PedidoDsl.kt -d /tmp/dsl_check.jar && echo "PedidoDsl compilado OK"
```

El resultado combina toda la elegancia de un DSL declarativo con la seguridad del `Carrito` inmutable que creaste en el Módulo 8.

**Salida esperada:**
```text
PedidoDsl compilado OK
```

> **Trampa común:** Devolver un objeto mutable desde el DSL: siempre construye y retorna una estructura inmutable al salir del bloque.

**Si algo falla:**
- **Nota:** Así exactamente está diseñado `build.gradle.kts` (`dependencies { implementation(...) }`).

#### Ejercicio verificable 1
¿Qué característica de sintaxis de Kotlin hace posible construir DSLs como `pedido { item(...) }` o `dependencies { implementation(...) }`?

**Respuesta esperada:** Las lambdas con receptor (T.() -> Unit) combinadas con trailing lambda

</details>

### Tema 2: Interoperabilidad impecable entre Kotlin y Java (@JvmStatic, @JvmOverloads, tipos plataforma) · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar `@jvmoverloads` en funciones con parámetros por defecto llamadas desde java: Genera sobrecargas limpias para Java
- usar `@jvmstatic` en métodos de `companion object` si se invocan desde java: Evita escribir `Clase.Companion.metodo()`
- declarar siempre tipo explícito nullable (`string?`) al leer retornos java sin anotaciones `@nonnull`: Blinda tu dominio Kotlin

**Problema real:** Un método Java devuelve `String` sin `@Nullable` (`String!` tipo plataforma en Kotlin) y provoca un `NullPointerException` inesperado en Kotlin.

**Modelo mental:** Un tipo plataforma `String!` significa «Java no dijo si puede ser `null`»: al recibirlo en Kotlin declara explícitamente el tipo `val nombre: String? = javaApi.getNombre()` y protégelo en la frontera.

#### Cómo funciona

```mermaid
flowchart LR
  Java["API Java (String!)"] -->|"Frontera explícita String?"| Kt["Dominio Kotlin 100% null-safe"]
```

1. **Usar `@JvmOverloads` en funciones con parámetros por defecto llamadas desde Java:** Genera sobrecargas limpias para Java.
2. **Usar `@JvmStatic` en métodos de `companion object` si se invocan desde Java:** Evita escribir `Clase.Companion.metodo()`.
3. **Declarar siempre tipo explícito nullable (`String?`) al leer retornos Java sin anotaciones `@NonNull`:** Blinda tu dominio Kotlin.

#### Conceptos clave
- **Tipo plataforma (`T!`):** Tipo venido de Java sin información de nulidad que Kotlin permite tratar como `T` o `T?` bajo tu responsabilidad.
- **`@JvmOverloads`:** Genera sobrecargas en bytecode Java para funciones Kotlin con parámetros por defecto.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p docs
```

**Paso 2 — Escribe `docs/guia-interop-java.md`** dentro de `~/labs/kotlin/aurora-kt`:

```markdown
# Reglas de interoperabilidad Kotlin <-> Java
1. Anota métodos Java con `@Nullable` / `@NonNull` (JSpecify) o declara `String?` explícito en Kotlin.
2. Usa `@JvmOverloads` y `@JvmStatic` solo en APIs diseñadas para ser llamadas desde código Java.
3. Conserva las colecciones inmutables y modelos `data class` en tu núcleo Kotlin.
```

Ejecuta en tu terminal dentro de `~/labs/kotlin/aurora-kt`:

```bash
test -f docs/guia-interop-java.md && echo "Guia interop Java lista"
```

Dominar la frontera Kotlin-Java te permite introducir Kotlin gradualmente en cualquier backend Spring Boot o app Android existente.

**Salida esperada:**
```text
Guia interop Java lista
```

> **Trampa común:** Confiar a ciegas en un tipo plataforma `String!` proveniente de una librería Java antigua sin comprobar `null`.

**Si algo falla:**
- **Nota:** El proyecto estándar moderno de anotaciones de nulidad para JVM es **JSpecify** (`@NullMarked`, `@Nullable`), soportado nativamente por Kotlin 2.1+ y Spring Framework.

#### Ejercicio verificable 2
¿Qué significa que Kotlin muestre un tipo proveniente de Java como `String!` (con signo de exclamación)?

**Respuesta esperada:** Es un tipo plataforma cuya nulidad es desconocida para el compilador y conviene tratarlo con cuidado explícito en la frontera

</details>

### Tema 3: Ensamblaje final ejecutable del motor Tienda Aurora en Main.kt · Avanzado · 55 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear `src/main/kotlin/aurora/main.kt` uniendo `pedidodsl` y `carrito`: Cero archivos fantasma
- compilar todos los archivos de dominio juntos con `kotlinc` y ejecutar: Prueba end-to-end real en tu terminal
- documentar en `readme.md` cómo ejecutar y continuar hacia android o spring boot con kotlin: Cierre de portafolio

**Problema real:** Completar 11 módulos de ejemplos aislados sin integrarlos en un entregable ejecutable limpio.

**Modelo mental:** `src/main/kotlin/aurora/Main.kt` demuestra en ejecución real todo lo que construiste paso a paso en `~/labs/kotlin/aurora-kt`.

#### Cómo funciona

```mermaid
flowchart LR
  Main["Main.kt"] --> DSL["pedido { item(...) }"] --> Car["Carrito.totalCentavos(10)"] --> Out["Total final en pantalla"]
```

1. **Crear `src/main/kotlin/aurora/Main.kt` uniendo `PedidoDsl` y `Carrito`:** Cero archivos fantasma.
2. **Compilar todos los archivos de dominio juntos con `kotlinc` y ejecutar:** Prueba end-to-end real en tu terminal.
3. **Documentar en `README.md` cómo ejecutar y continuar hacia Android o Spring Boot con Kotlin:** Cierre de portafolio.

#### Conceptos clave
- **Integración final:** Compilación y ejecución unificada de los módulos de dominio construidos durante todo el curso.
- **Kotlin idiomático:** Código conciso, seguro contra nulos, inmutable y expresivo sin sobrecarga innecesaria.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/kotlin/aurora-kt` y crea o actualiza `src/main/kotlin/aurora/Main.kt`:

```kotlin
package aurora

fun Long.comoDolares(): String = "$%d.%02d".format(this / 100, this % 100)

fun main() {
    val carrito = pedido {
        item("CAF-001", 1490L, cantidad = 2)
        item("TAZ-002", 2990L, cantidad = 1)
    }
    val total = carrito.totalCentavos(descuentoPct = 10)
    println("Tienda Aurora Kotlin — Total con 10% descuento: ${total.comoDolares()}")
}
```

Ejecuta en tu terminal dentro de `~/labs/kotlin/aurora-kt`:

```bash
kotlinc src/main/kotlin/aurora/Carrito.kt src/main/kotlin/aurora/PedidoDsl.kt src/main/kotlin/aurora/Main.kt -include-runtime -d aurora-kt.jar && java -jar aurora-kt.jar
```

Compilaste y ejecutaste juntos tu `Carrito`, tu `PedidoDsl` y tu `Main` reales con cálculo exacto en centavos.

**Salida esperada:**
```text
Tienda Aurora Kotlin — Total con 10% descuento: $53.73
```

**Trampa común:** Dejar archivos `.jar` compilados dentro del repositorio Git (añade `*.jar` y `build/` a `.gitignore`).

**Si algo falla:**
- **Siguientes cursos recomendados:** [Android](/curso/android/0), [Kotlin Multiplatform](/curso/kotlin-multiplatform/0) o [Spring Boot](/curso/spring-boot/0).

#### Ejercicio verificable 3
En el proyecto final de `aurora-kt`, ¿qué 3 pilares de Kotlin se combinan dentro de `Main.kt`?

**Respuesta esperada:** Un DSL tipado con lambda con receptor (pedido { ... }), un modelo inmutable validado (Carrito) y una función de extensión (comoDolares)

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Construir tu propio DSL tipado con lambdas con receptor (PedidoDsl)**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **DSLs tipados, interoperabilidad Java y proyecto final master Kotlin** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Una `data class` guarda una lista mutable (`var items: MutableList<String>`) y dos copias comparten la misma referencia. ¿Por qué conviene preferir propiedades `val` y colecciones inmutables?

#### Procedimiento recomendado antes de programar (DSLs tipados, interoperabilidad Java y proyecto final master Kotlin)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **DSLs tipados, interoperabilidad Java y proyecto final master Kotlin** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **DSLs tipados, interoperabilidad Java y proyecto final master Kotlin** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En desarrollo móvil, la UI declarativa reacciona a un estado inmutable expuesto por el ViewModel/Controller, ejecutando E/S fuera del hilo principal (coroutines/async-await) para mantener 60–120 fps sin bloquear la interfaz.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica ciclo de vida (rotación/background), manejo de estados *loading/error/data* y ausencia de fugas en el hilo UI.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **DSLs tipados, interoperabilidad Java y proyecto final master Kotlin** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **DSLs tipados, interoperabilidad Java y proyecto final master Kotlin** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Kotlin idiomático, el sistema de tipos distingue nulabilidad (`?` vs no-nulo), `data class` y `sealed class` modelan estados finitos exhaustivos en `when`, y las coroutines estructuradas garantizan cancelación cooperativa.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta las pruebas (`./gradlew test`) verificando tipos nulos, casos del `when` y manejo de excepciones.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **DSLs tipados, interoperabilidad Java y proyecto final master Kotlin** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **DSLs tipados, interoperabilidad Java y proyecto final master Kotlin** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 9](/curso/kotlin/9) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Completaste todos los módulos de **kotlin**.
