# Módulo 1: Fundamentos de Kotlin

Este módulo no se lee una sola vez: se practica hasta que la sintaxis sale sin pensarla. Cada tema se estudia por separado, con su propia demostración, su propia repetición progresiva y su propio reto de memoria — para que null safety, `data class`, `when` y destructuring queden en el mismo lugar mental que el resto de la sintaxis que ya usas sin esfuerzo.


## Antes de comenzar: entorno Kotlin Multiplatform

Kotlin Multiplatform combina herramientas de varias plataformas. Para empezar instala **JDK 25** (LTS), Git e **IntelliJ IDEA** con el plugin Kotlin. Para Android necesitarás Android Studio; para compilar el destino iOS necesitarás obligatoriamente un Mac con Xcode.

| Sistema | Qué puedes desarrollar | Instalación mínima |
|---|---|---|
| Windows | commonMain, JVM, Android y Desktop | JDK 25, Gradle 9.7+, IntelliJ/Android Studio, Git |
| macOS | Todos los destinos, incluido iOS | JDK 25, Gradle 9.7+, Xcode, Android Studio, Git |
| Linux | commonMain, JVM, Android y Desktop | OpenJDK 25, Gradle 9.7+, IntelliJ/Android Studio, Git |

El track usa Kotlin 2.4.21 con JDK 25. Si el asistente genera una versión anterior de Kotlin o un wrapper anterior a Gradle 9.7, actualízalos antes de continuar. No uses un JDK más nuevo para compilar: con JDK 27, Kotlin 2.4.21 avisa «Kotlin does not yet support 27 JDK target, falling back to Kotlin JVM_26 JVM target».

Verifica `java --version` (25), `./gradlew --version` (Gradle 9.7 o superior) y `git --version`. En macOS abre Xcode una vez y acepta su licencia; comprueba `xcodebuild -version`. Crea un proyecto desde el asistente **Kotlin Multiplatform** de Android Studio/IntelliJ y ejecuta primero el destino Desktop o Android. Usa siempre el Gradle Wrapper incluido:

```bash
./gradlew tasks          # macOS/Linux
.\gradlew.bat tasks      # Windows
```

Si Gradle no encuentra Java, configura `JAVA_HOME` hacia el JDK, no hacia una JRE. No intentes resolver problemas de lógica común y de toolchain iOS al mismo tiempo: haz funcionar primero los tests de `commonTest` en JVM, después cada plataforma por separado.


#### Paso 0 · Crea el proyecto `academia-kmp`

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    E0["Fundamentos<br/>módulos 0–1"]
    E1["Aplicación<br/>módulos 2–3"]
    E2["Integración<br/>módulos 4–6"]
    E3["Experto<br/>módulos 7–13"]
    E0 --> E1
    E1 --> E2
    E2 --> E3
```

Partiendo del módulo `:shared` en `academia-kmp` configurado con `kotlin("multiplatform")` y destino `jvm()`, el aprendizaje avanza en cuatro bloques acumulativos: **Fundamentos** (módulos 0–1) afianza sintaxis en `commonMain` y `commonTest`, **Aplicación** (2–3) suma funciones y `kotlinx-coroutines-core`, **Integración** (4–6) conecta red, datos y plataformas, y **Experto** (7–13) aborda producción. Validar primero cada hito con `./gradlew :shared:jvmTest` evita mezclar bugs de lógica compartida con errores del toolchain de Android o Xcode.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```bash
mkdir -p academia-kmp/shared/src/commonMain/kotlin/com/academia/kmp \
         academia-kmp/shared/src/commonTest/kotlin/com/academia/kmp
cd academia-kmp
```

Crea el archivo `settings.gradle.kts`:

```kotlin
pluginManagement {
    repositories {
        gradlePluginPortal()
        mavenCentral()
    }
}
dependencyResolutionManagement {
    repositories {
        mavenCentral()
    }
}
rootProject.name = "academia-kmp"
include(":shared")
```

Crea el archivo `shared/build.gradle.kts`:

```kotlin
plugins {
    kotlin("multiplatform") version "2.4.21"
}

kotlin {
    jvm()
    sourceSets {
        commonMain.dependencies {
            implementation("org.jetbrains.kotlinx:kotlinx-coroutines-core:1.11.0") // módulo 2
        }
        commonTest.dependencies {
            implementation(kotlin("test"))
            implementation("org.jetbrains.kotlinx:kotlinx-coroutines-test:1.11.0") // módulo 2
        }
    }
}
```

```bash
gradle wrapper --gradle-version 9.7.0
./gradlew :shared:jvmTest
```

</details>

### Tema 1: Null safety real · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Distinguir a simple vista entre un tipo no nulo (`String`) y un tipo nullable (`String?`) en cualquier firma de función.
- Elegir correctamente entre *safe call* (`?.`), operador Elvis (`?:`) y *smart cast* tras comprobar `!= null`.
- Explicar por qué el operador `!!` desactiva la protección del compilador y cuándo provoca un `NullPointerException`.

> **Problema real:** Un servicio de perfiles lee el campo opcional `apodo` devuelto por una API JSON. En lenguajes sin null safety en el sistema de tipos, una llamada a `apodo.length` compila sin avisos pero derriba la aplicación en producción en cuanto un usuario nuevo deja el campo vacío.

> **Modelo mental:** En Kotlin, la posibilidad de ser `null` forma parte del **tipo**, no es un accidente en tiempo de ejecución. `String` y `String?` son dos tipos distintos: el compilador te prohíbe llamar directamente a `.length` sobre un `String?` hasta que lo desempacas de forma segura con `?.`, aportas un respaldo con `?:` o demuestras que no es nulo con un `if (apodo != null)`.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  A[valor: Tipo?] --> B{es null?}
  B -->|sí| C["?. devuelve null / ?: usa el valor por defecto"]
  B -->|no| D["?. accede normalmente / !! fuerza el acceso"]
```

Recibir un valor nullable (`Tipo?`, como `apodo: String?`) obliga al compilador de Kotlin a bifurcar el acceso según si la referencia es `null` o apunta a un valor real. Ante `null`, el *safe call* `?.` cortocircuita devolviendo `null` sin fallar y el operador Elvis `?:` aporta un valor por defecto (`0` o `"invitado"`); si no es nulo, `?.` accede con normalidad mientras `!!` fuerza la conversión a no nulo. Así conviertes potenciales `NullPointerException` en producción en comprobaciones verificadas al compilar.

#### Glosario del tema

- **Tipo nullable (`T?`):** Tipo que acepta tanto valores de `T` como la referencia `null`; el compilador impide acceder directamente a sus miembros sin comprobación previa.
- **Safe call (`?.`) y Elvis (`?:`):** `a?.b` devuelve `null` si `a` es nulo sin lanzar excepción; `x ?: defecto` devuelve `x` si no es nulo o evalúa `defecto` en caso contrario.
- **Non-null assertion (`!!`):** Operador que convierte a la fuerza `T?` en `T`, lanzando `NullPointerException` inmediatamente si el valor resulta ser `null`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```kotlin
package com.academia.kmp

fun describirApodo(apodo: String?): String {
    val largo = apodo?.length ?: 0
    return if (apodo != null) "El apodo '$apodo' tiene $largo caracteres" else "Sin apodo (largo: $largo)"
}
```

```bash
# compila el módulo compartido del proyecto academia-kmp (Paso 0 del módulo 0)
cd academia-kmp
./gradlew :shared:assemble
```

```kotlin
package com.academia.kmp

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith

class NullSafetyTest {
    @Test
    fun conApodoPresente() {
        assertEquals("El apodo 'Nico' tiene 4 caracteres", describirApodo("Nico"))
    }

    @Test
    fun conApodoAusente() {
        assertEquals("Sin apodo (largo: 0)", describirApodo(null))
    }

    @Test
    fun accesoForzadoSobreNullLanzaExcepcion() {
        val apodo: String? = null
        assertFailsWith<NullPointerException> { apodo!!.length }
    }
}
```

```bash
# ejecuta el test Kotlin del módulo compartido
cd academia-kmp
./gradlew :shared:allTests
```

```kotlin
fun saludo(nombre: String?): String {
    val quienSaluda = nombre ____ "invitado"
    return "Hola, $quienSaluda"
}
```

> **Trampa común:** Abusar de `!!` para que "compile rápido" al trabajar con datos externos (JSON, argumentos de navegación o campos de formulario). Usar `!!` anula la principal garantía de Kotlin y convierte un error que el compilador habría prevenido en un crash silencioso en producción.

#### Ejercicio verificable 1
En el reto final `val quienSaluda = nombre ____ "invitado"`, ¿qué operador completa el hueco para que `saludo(null)` devuelva `"Hola, invitado"`, y qué tipo inferido tiene `quienSaluda`?

**Respuesta esperada:** El operador es `?:` (Elvis): `val quienSaluda = nombre ?: "invitado"`. El tipo inferido de `quienSaluda` es `String` (no nullable), porque el lado derecho `"invitado"` garantiza que nunca será `null`.

</details>

### Tema 2: data class y funciones de extensión · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Declarar una `data class` y aprovechar la igualdad estructural (`==`), `toString()` legible y `copy()` para producir estados inmutables derivados.
- Escribir funciones de extensión (`fun Tipo.nombre()`) para añadir utilidades expresivas a tipos existentes sin herencia ni clases `*Utils`.
- Verificar igualdad por valor, copias parciales y funciones de extensión con pruebas en `commonTest`.

> **Problema real:** Un desarrollador modela `Persona` como una `class` normal en Kotlin y compara dos instancias en un test con `assertEquals(Persona("Ana", 28), Persona("Ana", 28))`. El test falla inexplicablemente porque `class` compara referencias en memoria, no el contenido de `nombre` y `edad`. Además, al mutar `persona.edad = 29` en un objeto compartido, corrompe el estado de otra pantalla que mantenía una referencia a la misma instancia.

> **Modelo mental:** Una **`data class`** dice al compilador *"esta clase es un valor, no una identidad"*: dos instancias con los mismos datos son iguales, y en lugar de mutar campos usas `.copy(...)` para crear una nueva versión sin tocar la anterior. Una **función de extensión** es una función estática con azúcar sintáctico que te permite leer operaciones en el orden natural del dominio (`correo.esEmailValido()` en lugar de `StringUtils.esEmailValido(correo)`).

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  A["data class Persona(nombre, edad)"] --> B[equals/hashCode/toString/copy generados]
  C["fun String.esEmailValido()"] --> D[nuevo método sobre String sin heredar]
```

1. Declarar `data class Persona(val nombre: String, val edad: Int)` instruye al compilador a generar `equals()`, `hashCode()`, `toString()` y `copy()` a partir del constructor primario.
2. En paralelo, escribir `fun String.esEmailValido()` compila una función estática con tipo receptor que se invoca como `correo.esEmailValido()` sin heredar de `String` ni crear clases `*Utils`.
3. Obtienes **igualdad estructural** con `==` y copias inmutables con `ana.copy(edad = 29)`, evitando tests fallidos por comparación de referencias y mutaciones compartidas.

#### Glosario del tema

- **`data class`:** Clase con al menos un parámetro en su constructor primario para la cual Kotlin genera automáticamente `equals`, `hashCode`, `toString`, `copy` y `componentN` basados únicamente en las propiedades del constructor primario.
- **Igualdad estructural (`==`) vs referencial (`===`):** `==` invoca `equals()` (en `data class` compara campo por campo), mientras que `===` comprueba si dos variables apuntan exactamente al mismo objeto en memoria.
- **Función de extensión:** Función declarada con un tipo receptor (`fun String.esEmailValido()`) que se invoca con sintaxis de método sobre ese tipo, pero se resuelve estáticamente en tiempo de compilación sin modificar la clase original.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```kotlin
package com.academia.kmp

data class Persona(val nombre: String, val edad: Int)

fun String.esEmailValido(): Boolean = this.contains("@") && this.contains(".")
```

```bash
# compila el módulo compartido del proyecto academia-kmp (Paso 0 del módulo 0)
cd academia-kmp
./gradlew :shared:assemble
```

```kotlin
package com.academia.kmp

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

class PersonaTest {
    @Test
    fun copySobrescribeSoloElCampoIndicado() {
        val ana = Persona("Ana", 28)
        val anaCumpleanos = ana.copy(edad = 29)
        assertEquals("Ana", anaCumpleanos.nombre)
        assertEquals(29, anaCumpleanos.edad)
    }

    @Test
    fun igualdadEsPorValorNoPorIdentidad() {
        assertEquals(Persona("Ana", 28), Persona("Ana", 28))
    }

    @Test
    fun funcionDeExtensionValidaElEmail() {
        assertTrue("ana@ejemplo.com".esEmailValido())
        assertTrue(!"ana-sin-arroba".esEmailValido())
    }
}
```

```bash
# ejecuta el test Kotlin del módulo compartido
cd academia-kmp
./gradlew :shared:allTests
```

```kotlin
val correo = "ana@ejemplo.com"
val emailValido: Boolean = correo.____()
```

> **Trampa común:** Declarar propiedades adicionales en el cuerpo de una `data class` (fuera del constructor primario) esperando que participen en `equals()`, `hashCode()` o `copy()`. Kotlin solo considera las propiedades declaradas en el constructor primario para esos métodos generados.

#### Ejercicio verificable 2
En el reto final `val emailValido: Boolean = correo.____()`, ¿qué identificador completa el hueco, y qué ocurre con el objeto original `ana` cuando ejecutas `val anaCumpleanos = ana.copy(edad = 29)`?

**Respuesta esperada:** El hueco se completa con `esEmailValido` (`correo.esEmailValido()`). Al ejecutar `ana.copy(edad = 29)`, el objeto `ana` permanece intacto con `edad = 28` y se crea una nueva instancia `anaCumpleanos` con `nombre = "Ana"` y `edad = 29`.

</details>

### Tema 3: when como expresión · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Usar `when` como expresión que devuelve un valor directamente, eliminando variables temporales mutables (`var`).
- Combinar `when` con rangos (`in 0..12`), comprobaciones de tipo (`is`) y *smart casts* automáticos dentro de cada rama.
- Aprovechar la verificación de exhaustividad del compilador al evaluar `when` sobre una `sealed class` sin rama `else`.

> **Problema real:** Un desarrollador añade un nuevo estado `SinPermisos` a la jerarquía `EstadoUI` de su aplicación. Como el código antiguo usaba un `when` con una rama `else -> ""` por defecto, el proyecto compila sin advertencias y en producción los usuarios sin permisos ven una pantalla completamente en blanco.

> **Modelo mental:** A diferencia de `switch` en otros lenguajes, `when` en Kotlin es una **expresión** (produce un valor) y no requiere `break`. Cuando el valor evaluado pertenece a un conjunto cerrado (`sealed class` o `enum class`), omitir `else` convierte al compilador en un auditor gratuito: si mañana agregas un caso nuevo, el compilador señala cada `when` del proyecto que olvidaste actualizar.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  A[valor de entrada] --> B{when}
  B -->|rango 1| C[valor 1]
  B -->|rango 2| D[valor 2]
  B -->|else| E[valor por defecto]
  C --> F[devuelto directamente]
  D --> F
  E --> F
```

Un valor de entrada —como `edad` o una instancia de `sealed class EstadoUI`— entra al bloque `when`, que evalúa sus ramas en orden (`in 0..12`, `is EstadoUI.Exito` o `else`) y devuelve directamente el resultado de la primera coincidencia hacia un `val` o retorno `=`. No necesita `break` ni variables `var` temporales, y tras `is` aplica **smart cast** automático sobre `estado.datos`. Al evaluar una `sealed class` sin `else`, el compilador exige **exhaustividad** y frena la compilación si olvidas cubrir un estado nuevo.

#### Glosario del tema

- **Expresión vs sentencia:** Una expresión (como `when` o `if` en Kotlin) evalúa a un valor que puede asignarse a un `val` o devolverse directamente con `=`.
- **Exhaustividad:** Propiedad verificada por el compilador cuando un `when` usado como expresión cubre todos los casos posibles de una `sealed class`, `enum` o `Boolean` sin necesidad de `else`.
- **Smart cast:** Conversión de tipo automática aplicada por el compilador dentro de una rama `is EstadoUI.Exito ->`, que permite acceder a `estado.datos` sin hacer un cast explícito.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```kotlin
val descripcion = when (edad) {
    in 0..12 -> "niño"
    in 13..17 -> "adolescente"
    else -> "adulto"
}
```

```kotlin
package com.academia.kmp

sealed class EstadoUI {
    object Cargando : EstadoUI()
    data class Exito(val datos: List<String>) : EstadoUI()
    data class Error(val mensaje: String) : EstadoUI()
}

fun describir(estado: EstadoUI): String = when (estado) {
    is EstadoUI.Cargando -> "cargando..."
    is EstadoUI.Exito -> "éxito: ${estado.datos.size} elementos"
    is EstadoUI.Error -> "error: ${estado.mensaje}"
    // sin else: el compilador exige cubrir los tres casos de la sealed class
}
```

```bash
# compila el módulo compartido del proyecto academia-kmp (Paso 0 del módulo 0)
cd academia-kmp
./gradlew :shared:assemble
```

```kotlin
package com.academia.kmp

import kotlin.test.Test
import kotlin.test.assertEquals

class EstadoUITest {
    @Test
    fun describeCargando() {
        assertEquals("cargando...", describir(EstadoUI.Cargando))
    }

    @Test
    fun describeExito() {
        assertEquals("éxito: 3 elementos", describir(EstadoUI.Exito(listOf("a", "b", "c"))))
    }

    @Test
    fun describeError() {
        assertEquals("error: sin conexión", describir(EstadoUI.Error("sin conexión")))
    }
}
```

```bash
# ejecuta el test Kotlin del módulo compartido
cd academia-kmp
./gradlew :shared:allTests
```

> **Trampa común:** Añadir un `else -> "desconocido"` innecesario en un `when` sobre una `sealed class`. Ese `else` desactiva la comprobación de exhaustividad del compilador y oculta futuros casos olvidados cuando la jerarquía crezca.

#### Ejercicio verificable 3
En `describir(estado: EstadoUI)`, ¿por qué podemos escribir `${estado.datos.size}` dentro de la rama `is EstadoUI.Exito` sin hacer `(estado as EstadoUI.Exito).datos`, y qué ventaja ofrece no poner una rama `else`?

**Respuesta esperada:** Podemos acceder directamente a `estado.datos` gracias al *smart cast* que aplica el compilador tras comprobar `is EstadoUI.Exito`. No poner `else` obliga al compilador a fallar la compilación si se agrega una nueva subclase a `EstadoUI` y se olvida manejarla en `describir`.

</details>

### Tema 4: Destructuring declarations y rangos · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Desestructurar una `data class` en múltiples variables (`val (x, y) = punto`) entendiendo que Kotlin delega en `component1()`, `component2()`, etc.
- Construir e iterar rangos ascendentes (`..`), semiabiertos (`..<`), descendentes (`downTo`) y con paso personalizado (`step`).
- Evitar el bug silencioso de reordenar propiedades en el constructor de una `data class` que se desestructura por posición.

> **Problema real:** Un desarrollador escribe `for (i in 5..1)` esperando una cuenta regresiva de 5 a 1. El bucle compila sin errores pero jamás se ejecuta ni una sola vez porque `5..1` es un rango ascendente vacío; para iterar hacia atrás en Kotlin es obligatorio usar `5 downTo 1`.

> **Modelo mental:** La **desestructuración** en Kotlin es **posicional, no por nombre**: `val (a, b) = punto` se traduce literalmente a `val a = punto.component1(); val b = punto.component2()`. Los **rangos** (`1..10`, `5 downTo 1`, `step 2`) son objetos de progresión ligeros que puedes iterar, convertir a lista o consultar con `in`.

#### Glosario del tema

- **Destructuring declaration:** Sintaxis `val (a, b) = objeto` que extrae múltiples valores de un objeto invocando secuencialmente sus funciones operador `component1()`, `component2()`, etc.
- **Rango (`..` y `..<`):** Progresión de valores comparables; `1..5` incluye ambos extremos (1 a 5), mientras que `0..<5` excluye el límite superior (0 a 4).
- **`downTo` y `step`:** Funciones infijas para crear progresiones descendentes (`5 downTo 1`) o modificar el incremento entre elementos (`1..10 step 2`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```
┌── data class Punto(x, y) ──┐
│  val (a, b) = punto          │  →  a = punto.x (component1), b = punto.y (component2)
└───────────────────────────┘

1 ..2.. 3 ..4.. 5 ..6.. 7   con step 2:  1, 3, 5, 7
7 ..6.. 5 ..4.. 3 ..2.. 1   con downTo:  7, 6, 5, 4, 3, 2, 1
```

```kotlin
package com.academia.kmp

data class Punto(val x: Int, val y: Int)

fun distanciaAlOrigen(punto: Punto): Double {
    val (x, y) = punto  // destructuring: usa component1()/component2() generados por data class
    return kotlin.math.sqrt((x * x + y * y).toDouble())
}

fun pasosImpares(hasta: Int): List<Int> {
    return (1..hasta step 2).toList()
}
```

```bash
# compila el módulo compartido del proyecto academia-kmp (Paso 0 del módulo 0)
cd academia-kmp
./gradlew :shared:assemble
```

```kotlin
package com.academia.kmp

import kotlin.test.Test
import kotlin.test.assertEquals

class DestructuringTest {
    @Test
    fun distanciaAlOrigenDeTriangulo3_4_5() {
        assertEquals(5.0, distanciaAlOrigen(Punto(3, 4)))
    }

    @Test
    fun pasosImparesHasta10() {
        assertEquals(listOf(1, 3, 5, 7, 9), pasosImpares(10))
    }
}
```

```bash
# ejecuta el test Kotlin del módulo compartido
cd academia-kmp
./gradlew :shared:allTests
```

```kotlin
data class Producto(val nombre: String, val precio: Double)
val (nombre, precio) ____ Producto("Café", 3.50)

for (i in 5 ____ 1) {
    println(i)
}
```

> **Trampa común:** Reordenar los campos de `data class Punto(val x: Int, val y: Int)` a `Punto(val y: Int, val x: Int)` creyendo que `val (x, y) = punto` empareja por nombre. Como la desestructuración es estrictamente posicional (`component1`, `component2`), `x` pasará a recibir el valor de `y` sin ningún error de compilación.

#### Ejercicio verificable 4
En el reto final de `Producto` y el bucle `for`, ¿qué tokens completan los dos huecos `____` y qué valores imprime el bucle `for`?

**Respuesta esperada:** El primer hueco es `=` (`val (nombre, precio) = Producto("Café", 3.50)`) y el segundo es `downTo` (`for (i in 5 downTo 1)`). El bucle imprime `5`, `4`, `3`, `2`, `1` en líneas consecutivas.

</details>
