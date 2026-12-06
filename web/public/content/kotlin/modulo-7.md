# Módulo 7: Gradle Kotlin DSL y pruebas automatizadas con JUnit 5

> **De dónde venimos:** En el [Módulo 6: Genéricos y Result](/curso/kotlin/6) dejaste listo en `~/labs/kotlin/aurora-kt`: *Repositorio genérico y manejo de fallos tipado con Result en aurora-kt*. Seguimos trabajando dentro de **la misma carpeta `~/labs/kotlin/aurora-kt`** de **Tienda Aurora Kotlin (aurora-kt)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Gradle Kotlin DSL y pruebas automatizadas con JUnit 5**.

## Aprende construyendo

### Tema 1: Inicializar build.gradle.kts y estructura estándar src/main/kotlin + src/test/kotlin · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear `settings.gradle.kts` y `build.gradle.kts` en `~/labs/kotlin/aurora-kt`: Usa `jvmToolchain(21)` para compilaciones reproducibles
- crear las carpetas estándar `src/main/kotlin/aurora` y `src/test/kotlin/aurora`: Convención universal de proyectos Kotlin
- añadir `kotlin("test")` y `kotlinx-coroutines-core`: Listo para testing y corrutinas en los módulos siguientes

> **Antes de empezar:** Compilar archivos `.kt` uno por uno con `kotlinc` sirve para aprender el lenguaje; para proyectos reales con corrutinas, serialización y tests usamos **Gradle Kotlin DSL** (`build.gradle.kts`).

> **Problema real:** Gestionar 10 archivos `.jar` manualmente en la terminal se vuelve insostenible al añadir librerías.

> **Modelo mental:** `build.gradle.kts` es código Kotlin real con autocompletado que declara tu versión de Kotlin, dependencias (`kotlinx-coroutines`) y ejecuta `gradle test`.

#### Cómo funciona

```mermaid
flowchart LR
  G["build.gradle.kts + settings.gradle.kts"] --> Main["src/main/kotlin/aurora/"]
  G --> Test["src/test/kotlin/aurora/"]
```

1. **Crear `settings.gradle.kts` y `build.gradle.kts` en `~/labs/kotlin/aurora-kt`:** Usa `jvmToolchain(21)` para compilaciones reproducibles.
2. **Crear las carpetas estándar `src/main/kotlin/aurora` y `src/test/kotlin/aurora`:** Convención universal de proyectos Kotlin.
3. **Añadir `kotlin("test")` y `kotlinx-coroutines-core`:** Listo para testing y corrutinas en los módulos siguientes.

#### Glosario del tema
- **Gradle Kotlin DSL:** Configuración de build de Gradle escrita en Kotlin tipado (`build.gradle.kts`).
- **`jvmToolchain(21)`:** Fija exactamente la versión de Java objetivo para que el proyecto compile igual en cualquier máquina.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Kotlin (aurora-kt)** · Carpeta única `~/labs/kotlin/aurora-kt` · Archivo que creas o editas ahora: `build.gradle.kts` · Qué tienes listo antes de este paso: tu proyecto vivo en `~/labs/kotlin/aurora-kt` (ya tienes `Genericos.kt`, `Varianza.kt`, `ErroresResult.kt`) · Comando para probarlo: `test -f build.gradle.kts && test -f settings.gradle.kts && echo "Proyecto Gradle Kotlin configurado"`.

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

> **Salida esperada:**
> ```text
> Proyecto Gradle Kotlin configurado
> ```

> **Trampa común:** Olvidar `tasks.test { useJUnitPlatform() }`: Gradle no descubrirá las pruebas de JUnit 5.

> **Si algo falla:**
> - **Nota:** Ejecuta `gradle wrapper` si quieres incluir `./gradlew` dentro de tu repositorio.

> **Dudas frecuentes:**
> - *¿`kotlin("test")` usa JUnit 5?* Sí: al activar `useJUnitPlatform()`, `kotlin("test")` delega automáticamente en JUnit Jupiter.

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

> **Antes de empezar:** Kotlin permite escribir nombres de pruebas como frases en español natural usando backticks: ``fun `aplica descuento del 15 por ciento a clientes ORO`()``.

> **Problema real:** Nombres ilegibles como `testCalcDescOro15Valid` que nadie entiende cuando fallan en CI.

> **Modelo mental:** Un buen test de dominio es especificación ejecutable: lees el nombre del test en español y sabes exactamente qué regla protege.

#### Cómo funciona

```mermaid
flowchart LR
  Dom["src/main/kotlin/aurora/Carrito.kt"] --> Test["src/test/kotlin/aurora/CarritoTest.kt"] --> Ver["assertEquals / assertFailsWith"]
```

1. **Escribir la clase `Carrito` en `src/main/kotlin/aurora/Carrito.kt`:** Regla pura sin dependencias externas.
2. **Probar caso normal y error con `assertFailsWith<IllegalArgumentException>`:** Cobertura de bordes real.
3. **Compilar y verificar limpieza:** Código 100 % idiomatico.

#### Glosario del tema
- **`assertFailsWith<E>`:** Aserción de `kotlin.test` que verifica que el bloque lanza exactamente la excepción `E`.
- **Nombres con backticks:** Sintaxis de Kotlin (solo recomendada en tests) para escribir nombres de funciones descriptivos con espacios.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Kotlin (aurora-kt)** · Carpeta única `~/labs/kotlin/aurora-kt` · Archivo que creas o editas ahora: `src/main/kotlin/aurora/Carrito.kt` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kotlin/aurora-kt`: `build.gradle.kts`, `src/main/kotlin/aurora/` · Comando para probarlo: `kotlinc src/main/kotlin/aurora/Carrito.kt -d /tmp/carrito_check.jar && echo "Carrito.kt compilado OK"`.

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

> **Salida esperada:**
> ```text
> Carrito.kt compilado OK
> ```

> **Trampa común:** Usar backticks con espacios en funciones de producción: resérvalos exclusivamente para funciones `@Test`.

> **Si algo falla:**
> - **Nota:** Con `gradle test` corres toda la suite en `src/test/kotlin`.

> **Dudas frecuentes:**
> - *¿Qué librería de mocks se usa más en Kotlin?* `MockK` (idiomática con soporte nativo para `suspend` y corrutinas).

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

> **Antes de empezar:** Probemos `Carrito.kt` cubriendo camino feliz, inmutabilidad y límites de descuento.

> **Problema real:** Probar solo el caso ideal sin probar si alguien envía `descuentoPct = 90` o `cantidad = 0`.

> **Modelo mental:** Tres tests claros: 1) suma exacta con descuento válido, 2) `agregar` no muta el carrito anterior, 3) rechaza descuento mayor a 50 %.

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

#### Glosario del tema
- **Arrange-Act-Assert:** Estructura en 3 pasos de toda prueba clara: preparar datos, ejecutar acción y comprobar resultado.
- **Prueba determinista:** Test que siempre produce el mismo resultado sin depender de reloj, red ni orden de ejecución.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Kotlin (aurora-kt)** · Carpeta única `~/labs/kotlin/aurora-kt` · Archivo que creas o editas ahora: `src/test/kotlin/aurora/CarritoTest.kt` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kotlin/aurora-kt`: `src/main/kotlin/aurora/Carrito.kt`, `src/test/kotlin/aurora/` · Comando para probarlo: `test -f src/test/kotlin/aurora/CarritoTest.kt && echo "CarritoTest.kt listo para gradle test"`.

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

> **Salida esperada:**
> ```text
> CarritoTest.kt listo para gradle test
> ```

> **Trampa común:** Poner lógica `if` o bucles complejos dentro de un test: un test debe ser tan simple que su corrección sea obvia a simple vista.

> **Si algo falla:**
> - **Nota:** Si instalaste Gradle (`gradle test`), ejecuta `gradle test --info` dentro de `~/labs/kotlin/aurora-kt`.

> **Dudas frecuentes:**
> - *¿Cómo pruebo funciones `suspend`?* Con `runTest { ... }` de `kotlinx-coroutines-test`, que además salta `delay(...)` en tiempo virtual instantáneo.

#### Ejercicio verificable 3
¿Qué utilidad de `kotlinx-coroutines-test` permite probar funciones `suspend` con `delay(...)` sin esperar segundos reales?

**Respuesta esperada:** runTest

</details>

> **Hacia dónde vamos:** Ya tienes listo *Proyecto Gradle build.gradle.kts en aurora-kt con suite de pruebas unitarias* dentro de `~/labs/kotlin/aurora-kt`. En el [Módulo 8: Corrutinas Kotlin](/curso/kotlin/8) continuaremos sobre estos mismos archivos para avanzar a **Corrutinas desde cero: suspend, launch, async y concurrencia estructurada**.
