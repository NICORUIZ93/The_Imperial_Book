# Módulo 7: Gradle Kotlin DSL y pruebas automatizadas con JUnit 5

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Gradle Kotlin DSL y pruebas automatizadas con JUnit 5**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Inicializar build.gradle.kts y estructura estándar src/main/kotlin + src/test/kotlin**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Gradle Kotlin DSL y pruebas automatizadas con JUnit 5**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Kotlin distingue en el propio sistema de tipos entre referencias anulables (`T?`) y no anulables (`T`), eliminando gran parte de los `NullPointerException` en compilación. Las funciones de orden superior, clases de datos (`data class`), `sealed class` y **corrutinas** permiten modelar estados exhaustivos y asincronía secuencial sin bloquear hilos. En este módulo aplicas exactamente ese principio al trabajar con **Gradle Kotlin DSL y pruebas automatizadas con JUnit 5**.

**Ficha conceptual (las 5 preguntas clave para Gradle Kotlin DSL y pruebas automatizadas con JUnit 5):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Gradle Kotlin DSL y pruebas automatizadas con JUnit 5** dentro de `kotlin`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Gradle Kotlin DSL y pruebas automatizadas con JUnit 5** en proyectos de kotlin. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `kotlin`. |
| **Por qué se aplica aquí** | Porque dominar **Gradle Kotlin DSL y pruebas automatizadas con JUnit 5** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Gradle Kotlin DSL y pruebas automatizadas con JUnit 5**. |


### Tema 1: Inicializar build.gradle.kts y estructura estándar src/main/kotlin + src/test/kotlin · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear `settings.gradle.kts` y `build.gradle.kts` en `~/labs/kotlin/aurora-kt`: Usa `jvmToolchain(21)` para compilaciones reproducibles
- crear las carpetas estándar `src/main/kotlin/aurora` y `src/test/kotlin/aurora`: Convención universal de proyectos Kotlin
- añadir `kotlin("test")` y `kotlinx-coroutines-core`: Listo para testing y corrutinas en los módulos siguientes

**Problema real:** Gestionar 10 archivos `.jar` manualmente en la terminal se vuelve insostenible al añadir librerías.

**Modelo mental:** `build.gradle.kts` es código Kotlin real con autocompletado que declara tu versión de Kotlin, dependencias (`kotlinx-coroutines`) y ejecuta `gradle test`.

#### Cómo funciona

```mermaid
flowchart LR
  G["build.gradle.kts + settings.gradle.kts"] --> Main["src/main/kotlin/aurora/"]
  G --> Test["src/test/kotlin/aurora/"]
```

1. **Crear `settings.gradle.kts` y `build.gradle.kts` en `~/labs/kotlin/aurora-kt`:** Usa `jvmToolchain(21)` para compilaciones reproducibles.
2. **Crear las carpetas estándar `src/main/kotlin/aurora` y `src/test/kotlin/aurora`:** Convención universal de proyectos Kotlin.
3. **Añadir `kotlin("test")` y `kotlinx-coroutines-core`:** Listo para testing y corrutinas en los módulos siguientes.

#### Conceptos clave
- **Gradle Kotlin DSL:** Configuración de build de Gradle escrita en Kotlin tipado (`build.gradle.kts`).
- **`jvmToolchain(21)`:** Fija exactamente la versión de Java objetivo para que el proyecto compile igual en cualquier máquina.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/kotlin/aurora src/test/kotlin/aurora && echo 'rootProject.name = "aurora-kt"' > settings.gradle.kts
```

**Paso 2 — Escribe `build.gradle.kts`** dentro de `~/labs/kotlin/aurora-kt`:

```kotlin
plugins {
    kotlin("jvm") version "2.1.0"
}
repositories { mavenCentral() }
kotlin { jvmToolchain(21) }
dependencies {
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-core:1.9.0")
    testImplementation(kotlin("test"))
}
tasks.test { useJUnitPlatform() }
```

Ejecuta en tu terminal dentro de `~/labs/kotlin/aurora-kt`:

```bash
test -f build.gradle.kts && test -f settings.gradle.kts && echo "Proyecto Gradle Kotlin configurado"
```

A partir de aquí `aurora-kt` ya tiene su estructura real de proyecto Gradle con corrutinas y `kotlin.test`/JUnit 5 declarados.

**Salida esperada:**
```text
Proyecto Gradle Kotlin configurado
```

> **Trampa común:** Olvidar `tasks.test { useJUnitPlatform() }`: Gradle no descubrirá las pruebas de JUnit 5.

**Si algo falla:**
- **Nota:** Ejecuta `gradle wrapper` si quieres incluir `./gradlew` dentro de tu repositorio.

#### Ejercicio verificable 1
¿Qué configuración en `build.gradle.kts` garantiza que el proyecto compile siempre con la misma versión de JDK en cualquier máquina?

**Respuesta esperada:** kotlin { jvmToolchain(21) }

</details>

### Tema 2: Escribir pruebas legibles con nombres en backticks (`...`) y kotlin.test · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir la clase `carrito` en `src/main/kotlin/aurora/carrito.kt`: Regla pura sin dependencias externas
- probar caso normal y error con `assertfailswith<illegalargumentexception>`: Cobertura de bordes real
- compilar y verificar limpieza: Código 100 % idiomatico

**Problema real:** Nombres ilegibles como `testCalcDescOro15Valid` que nadie entiende cuando fallan en CI.

**Modelo mental:** Un buen test de dominio es especificación ejecutable: lees el nombre del test en español y sabes exactamente qué regla protege.

#### Cómo funciona

```mermaid
flowchart LR
  Dom["src/main/kotlin/aurora/Carrito.kt"] --> Test["src/test/kotlin/aurora/CarritoTest.kt"] --> Ver["assertEquals / assertFailsWith"]
```

1. **Escribir la clase `Carrito` en `src/main/kotlin/aurora/Carrito.kt`:** Regla pura sin dependencias externas.
2. **Probar caso normal y error con `assertFailsWith<IllegalArgumentException>`:** Cobertura de bordes real.
3. **Compilar y verificar limpieza:** Código 100 % idiomatico.

#### Conceptos clave
- **`assertFailsWith<E>`:** Aserción de `kotlin.test` que verifica que el bloque lanza exactamente la excepción `E`.
- **Nombres con backticks:** Sintaxis de Kotlin (solo recomendada en tests) para escribir nombres de funciones descriptivos con espacios.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/kotlin/aurora-kt` y crea o actualiza `src/main/kotlin/aurora/Carrito.kt`:

```kotlin
package aurora

data class ItemCarrito(val sku: String, val precioCentavos: Long, val cantidad: Int) {
    init {
        require(cantidad > 0) { "Cantidad debe ser positiva" }
        require(precioCentavos >= 0) { "Precio invalido" }
    }
}

class Carrito(private val items: List<ItemCarrito> = emptyList()) {
    fun agregar(item: ItemCarrito): Carrito = Carrito(items + item)
    fun totalCentavos(descuentoPct: Int = 0): Long {
        require(descuentoPct in 0..50) { "Descuento fuera de rango" }
        val bruto = items.sumOf { it.precioCentavos * it.cantidad }
        return bruto - (bruto * descuentoPct) / 100
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/kotlin/aurora-kt`:

```bash
kotlinc src/main/kotlin/aurora/Carrito.kt -d /tmp/carrito_check.jar && echo "Carrito.kt compilado OK"
```

`Carrito` es 100 % inmutable (`agregar` devuelve un nuevo `Carrito`), lo que lo hace trivial de probar y seguro bajo concurrencia.

**Salida esperada:**
```text
Carrito.kt compilado OK
```

> **Trampa común:** Usar backticks con espacios en funciones de producción: resérvalos exclusivamente para funciones `@Test`.

**Si algo falla:**
- **Nota:** Con `gradle test` corres toda la suite en `src/test/kotlin`.

#### Ejercicio verificable 2
¿Qué aserción de `kotlin.test` verifica que un bloque lanza una excepción específica como `IllegalArgumentException`?

**Respuesta esperada:** assertFailsWith<IllegalArgumentException> { ... }

</details>

### Tema 3: Suite de pruebas en src/test/kotlin/aurora/CarritoTest.kt · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir `carritotest.kt` en `src/test/kotlin/aurora/`: Separación limpia de código y tests
- probar cada invariante de `require`: Confirma que tus defensas funcionan de verdad
- mantener cada test independiente sin estado compartido: Cero tests frágiles

**Problema real:** Probar solo el caso ideal sin probar si alguien envía `descuentoPct = 90` o `cantidad = 0`.

**Modelo mental:** Tres tests claros: 1) suma exacta con descuento válido, 2) `agregar` no muta el carrito anterior, 3) rechaza descuento mayor a 50 %.

#### Cómo funciona

```mermaid
flowchart LR
  T1["Test 1: total con 10%"] --> Green["Suite CarritoTest"]
  T2["Test 2: inmutabilidad"] --> Green
  T3["Test 3: descuento > 50% falla"] --> Green
```

1. **Escribir `CarritoTest.kt` en `src/test/kotlin/aurora/`:** Separación limpia de código y tests.
2. **Probar cada invariante de `require`:** Confirma que tus defensas funcionan de verdad.
3. **Mantener cada test independiente sin estado compartido:** Cero tests frágiles.

#### Conceptos clave
- **Arrange-Act-Assert:** Estructura en 3 pasos de toda prueba clara: preparar datos, ejecutar acción y comprobar resultado.
- **Prueba determinista:** Test que siempre produce el mismo resultado sin depender de reloj, red ni orden de ejecución.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/kotlin/aurora-kt` y crea o actualiza `src/test/kotlin/aurora/CarritoTest.kt`:

```kotlin
package aurora

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith

class CarritoTest {
    @Test
    fun `calcula total exacto con descuento del 10 por ciento`() {
        val carrito = Carrito().agregar(ItemCarrito("CAF-001", 1500L, 2))
        assertEquals(2700L, carrito.totalCentavos(descuentoPct = 10))
    }

    @Test
    fun `rechaza descuentos mayores al 50 por ciento`() {
        val carrito = Carrito().agregar(ItemCarrito("CAF-001", 1500L, 1))
        assertFailsWith<IllegalArgumentException> { carrito.totalCentavos(descuentoPct = 80) }
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/kotlin/aurora-kt`:

```bash
test -f src/test/kotlin/aurora/CarritoTest.kt && echo "CarritoTest.kt listo para gradle test"
```

Pruebas súper legibles que documentan las reglas reales del carrito de Tienda Aurora.

**Salida esperada:**
```text
CarritoTest.kt listo para gradle test
```

**Trampa común:** Poner lógica `if` o bucles complejos dentro de un test: un test debe ser tan simple que su corrección sea obvia a simple vista.

**Si algo falla:**
- **Nota:** Si instalaste Gradle (`gradle test`), ejecuta `gradle test --info` dentro de `~/labs/kotlin/aurora-kt`.

#### Ejercicio verificable 3
¿Qué utilidad de `kotlinx-coroutines-test` permite probar funciones `suspend` con `delay(...)` sin esperar segundos reales?

**Respuesta esperada:** runTest

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Inicializar build.gradle.kts y estructura estándar src/main/kotlin + src/test/kotlin**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Gradle Kotlin DSL y pruebas automatizadas con JUnit 5** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Una `data class` guarda una lista mutable (`var items: MutableList<String>`) y dos copias comparten la misma referencia. ¿Por qué conviene preferir propiedades `val` y colecciones inmutables?

#### Procedimiento recomendado antes de programar (Gradle Kotlin DSL y pruebas automatizadas con JUnit 5)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Gradle Kotlin DSL y pruebas automatizadas con JUnit 5** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Gradle Kotlin DSL y pruebas automatizadas con JUnit 5** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Gradle Kotlin DSL y pruebas automatizadas con JUnit 5** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Gradle Kotlin DSL y pruebas automatizadas con JUnit 5** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Kotlin idiomático, el sistema de tipos distingue nulabilidad (`?` vs no-nulo), `data class` y `sealed class` modelan estados finitos exhaustivos en `when`, y las coroutines estructuradas garantizan cancelación cooperativa.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta las pruebas (`./gradlew test`) verificando tipos nulos, casos del `when` y manejo de excepciones.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Gradle Kotlin DSL y pruebas automatizadas con JUnit 5** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Gradle Kotlin DSL y pruebas automatizadas con JUnit 5** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 6](/curso/kotlin/6) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 8](/curso/kotlin/8).
