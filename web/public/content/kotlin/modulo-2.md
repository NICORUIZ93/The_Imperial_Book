# Módulo 2: Programación funcional en Kotlin

Cada tema de este módulo se practica hasta que la sintaxis sale sin pensarla, con su propia repetición progresiva y su propio reto de memoria — funciones de orden superior, scope functions, sealed classes y lambdas con receptor son patrones que vas a usar en cada línea de código del resto del track.


## Aprende construyendo


### Tema 1: Funciones de orden superior · Básico · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Declarar funciones que reciben parámetros de tipo función como `(Int) -> Unit` o `(Int) -> Int`.
- Invocar funciones de orden superior con la sintaxis idiomática de *trailing lambda* (lambda fuera de los paréntesis).
- Reutilizar una misma estructura de iteración o transformación inyectando comportamientos distintos desde las pruebas.

> **Problema real:** Un módulo compartido duplica tres bucles casi idénticos: `duplicarLista`, `elevarAlCuadradoLista` y `registrarLista`, variando únicamente la operación aplicada a cada elemento. Cuando cambia la regla de recorrido o logging, hay que editar los tres bucles por separado y uno queda desactualizado.

> **Modelo mental:** Una **función de orden superior** separa el *cómo se recorre o coordina* (fijo en la función) del *qué hacer en cada paso* (inyectado como parámetro función). Cuando el parámetro función es el último de la firma, Kotlin permite sacar la lambda fuera de los paréntesis (`procesarLista(lista) { ... }`), haciendo que la llamada se lea casi como una estructura nativa del lenguaje.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  A["procesarLista(lista, accion)"] --> B["lista.forEach { accion(it) }"]
  C["accion: (Int) -> Unit"] --> A
  B --> D[cada elemento pasa por la función recibida]
```

1. `procesarLista(lista, accion)` recibe simultáneamente la colección `List<Int>` y una función inyectada con firma `(Int) -> Unit`, pasada como *trailing lambda* fuera de los paréntesis.
2. Internamente, `lista.forEach { accion(it) }` fija la estructura de recorrido y delega en `accion` qué operación ejecutar sobre cada elemento `it`.
3. Un único bucle reutilizable sirve para duplicar, elevar al cuadrado o registrar valores cambiando solo la lambda, eliminando bucles duplicados que se desincronizan al modificar las reglas de iteración.

#### Glosario del tema

- **Tipo función (`(A, B) -> R`):** Tipo que describe la firma de una función que recibe parámetros `A, B` y devuelve `R` (o `Unit` si no devuelve valor útil).
- **Trailing lambda:** Convención sintáctica de Kotlin que permite colocar una lambda fuera de los paréntesis de llamada cuando corresponde al último parámetro de la función.
- **Parámetro implícito `it`:** Nombre por defecto que Kotlin asigna al parámetro único de una lambda cuando no se declara explícitamente antes de `->`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```kotlin
package com.academia.kmp

fun procesarLista(lista: List<Int>, accion: (Int) -> Unit) {
    lista.forEach { accion(it) }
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

class OrdenSuperiorTest {
    @Test
    fun duplicaCadaElemento() {
        val resultados = mutableListOf<Int>()
        procesarLista(listOf(1, 2, 3)) { numero -> resultados.add(numero * 2) }
        assertEquals(listOf(2, 4, 6), resultados)
    }

    @Test
    fun elevaAlCuadradoCadaElemento() {
        val resultadosCuadrado = mutableListOf<Int>()
        procesarLista(listOf(1, 2, 3)) { numero -> resultadosCuadrado.add(numero * numero) }
        assertEquals(listOf(1, 4, 9), resultadosCuadrado)
    }
}
```

```bash
# ejecuta el test Kotlin del módulo compartido
cd academia-kmp
./gradlew :shared:allTests
```

```kotlin
fun transformar(valor: Int, f: ____ -> Int): Int = f(valor)
val resultado = transformar(5) { it * 3 }
```

> **Trampa común:** Olvidar los paréntesis en la declaración de un tipo función (`f: Int -> Int` en lugar de `f: (Int) -> Int`). En Kotlin los parámetros de un tipo función siempre van entre paréntesis, incluso cuando hay un solo parámetro o ninguno (`() -> Unit`).

#### Ejercicio verificable 1
En el reto final `fun transformar(valor: Int, f: ____ -> Int): Int = f(valor)`, ¿qué expresión exacta completa el hueco `____` y qué valor tiene `resultado`?

**Respuesta esperada:** El hueco se completa con `(Int)` (`f: (Int) -> Int`), y `resultado` vale `15` porque la lambda `{ it * 3 }` se evalúa con `it = 5`.

</details>

### Tema 2: Scope functions · Básico · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Elegir con criterio entre `apply`, `also`, `let` y `run` usando la matriz de dos ejes: cómo se referencia el objeto (`this` vs `it`) y qué valor se devuelve (el receptor vs el resultado del bloque).
- Inicializar objetos configurables de forma limpia con `apply` sin repetir el nombre de la variable.
- Encadenar transformaciones seguras sobre valores nullable con `?.let { ... }` evitando bloques `if (x != null)` anidados.

> **Problema real:** Un desarrollador usa `apply` cuando quería transformar un `String?` en un saludo (`nombre?.apply { "Hola, $this" }`). Como `apply` siempre devuelve el receptor original y descarta la última expresión del bloque, la función devuelve `"Nico"` en lugar de `"Hola, Nico"`, rompiendo la lógica de presentación sin lanzar ningún error de compilación.

> **Modelo mental:** Las cuatro *scope functions* de extensión se memorizan con una tabla 2×2 sin ambigüedad: si necesitas **configurar el objeto y devolver ese mismo objeto**, usa `apply` (`this`) o `also` (`it`, ideal para efectos secundarios como logs). Si necesitas **calcular y devolver otro resultado** a partir del objeto, usa `let` (`it`, ideal con `?.let`) o `run` (`this`).

#### Glosario del tema

- **`apply`:** Scope function con receptor `this` que devuelve el propio objeto receptor; idiomática para configurar propiedades justo al construir una instancia.
- **`let`:** Scope function que pasa el receptor como argumento `it` (renombrable) y devuelve el resultado de la última expresión del bloque; muy usada con `?.let` sobre valores nullable.
- **`also` y `run`:** `also` expone `it` y devuelve el receptor (útil para inspeccionar o loguear en medio de una cadena); `run` expone `this` y devuelve el resultado del bloque.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```
┌──────────────┬───────────────────────┬───────────────────────────────┐
│              │ devuelve el RECEPTOR   │ devuelve el RESULTADO del bloque │
├──────────────┼───────────────────────┼───────────────────────────────┤
│ this implícito │        apply         │              run                │
│ it explícito   │        also          │              let                │
└──────────────┴───────────────────────┴───────────────────────────────┘
```

```kotlin
package com.academia.kmp

data class Config(var timeout: Int = 10, var reintentos: Int = 1)

fun construirConfig(): Config = Config().apply {
    timeout = 30
    reintentos = 3
}

fun saludarSiExiste(nombre: String?): String? = nombre?.let { n -> "Hola, $n" }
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
import kotlin.test.assertNull

class ScopeFunctionsTest {
    @Test
    fun applyDevuelveElReceptorConfigurado() {
        val config = construirConfig()
        assertEquals(30, config.timeout)
        assertEquals(3, config.reintentos)
    }

    @Test
    fun letDevuelveElResultadoDelBloqueConValorPresente() {
        assertEquals("Hola, Nico", saludarSiExiste("Nico"))
    }

    @Test
    fun letNoEjecutaElBloqueConNull() {
        assertNull(saludarSiExiste(null))
    }
}
```

```bash
# ejecuta el test Kotlin del módulo compartido
cd academia-kmp
./gradlew :shared:allTests
```

```kotlin
val texto: String? = direccion ____ { d -> "Envía a: $d" }
```

> **Trampa común:** Anidar múltiples `apply`, `run` o `let` usando `this` o `it` implícitos en varios niveles a la vez. Cuando hay sombras de `this` o `it`, una asignación puede modificar la propiedad de la clase externa en lugar del objeto recién creado; nombra siempre el parámetro (`{ d -> ... }`) o evita anidar más de un nivel.

#### Ejercicio verificable 2
En el reto final `val texto: String? = direccion ____ { d -> "Envía a: $d" }`, ¿qué expresión completa el hueco si `direccion` es `String?`, y qué ocurre si reemplazas `let` por `also`?

**Respuesta esperada:** El hueco se completa con `?.let` (`direccion?.let { d -> "Envía a: $d" }`). Si lo reemplazaras por `?.also`, `texto` recibiría el valor original de `direccion` (por ejemplo `"Calle 10"`) en vez de `"Envía a: Calle 10"`, porque `also` devuelve el receptor y descarta el resultado del bloque.

</details>

### Tema 3: Sealed classes y colecciones funcionales · Básico · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Modelar estados de interfaz mutuamente excluyentes con una `sealed class` combinando `object` (sin datos) y `data class` (con carga útil).
- Encadenar `filter`, `map` y `fold` para filtrar, proyectar y reducir colecciones inmutables sin variables acumuladoras mutables.
- Explicar la diferencia entre `fold` (con valor inicial seguro ante listas vacías) y `reduce` (que falla en listas vacías).

> **Problema real:** Un cálculo de facturación suma montos de pedidos con `pedidos.map { it.monto }.reduce { acc, m -> acc + m }`. Todo pasa en pruebas con pedidos cargados, pero el primer cliente sin pedidos del mes provoca un crash en producción con `UnsupportedOperationException: Empty collection can't be reduced`.

> **Modelo mental:** Las colecciones funcionales en Kotlin operan como una **tubería de transformaciones puras**: `filter` reduce la cantidad de elementos manteniendo el tipo, `map` transforma cada elemento en otro tipo manteniendo la cantidad, y `fold(semilla)` colapsa toda la secuencia en un único valor final, devolviendo limpiamente `semilla` (`0.0`) cuando la lista está vacía.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  A[personas] -->|filter edad>=18| B[adultos]
  B -->|map nombre| C[nombres]
  D[pedidos] -->|fold suma| E[total acumulado]
```

Dos colecciones inmutables (`personas` y `pedidos`) atraviesan tuberías funcionales puras sin bucles ni variables mutables: primero `filter { it.edad >= 18 }` conserva solo adultos del mismo tipo `Persona`, y luego `map { it.nombre }` transforma esa lista en `List<String>`. En paralelo, `pedidos.fold(0.0)` parte de una semilla explícita y acumula `pedido.monto` en un único `Double`. Usar `fold(0.0)` devuelve `0.0` ante listas vacías y evita el `UnsupportedOperationException` que lanzaría `reduce` con un cliente sin pedidos.

#### Glosario del tema

- **`sealed class`:** Clase abstracta cuya jerarquía de subclases es conocida en tiempo de compilación, ideal para representar máquinas de estado o resultados (`Cargando`, `Exito`, `Error`).
- **`filter` y `map`:** Operaciones de transformación inmutable sobre colecciones: `filter` selecciona los elementos que cumplen un predicado y `map` produce una nueva lista aplicando una función a cada elemento.
- **`fold`:** Operación de reducción que parte de un valor inicial explícito (`initial`) y combina secuencialmente el acumulador con cada elemento de la colección, siendo segura incluso con colecciones vacías.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```kotlin
sealed class EstadoUI {
    object Cargando : EstadoUI()
    data class Exito(val datos: List<String>) : EstadoUI()
    data class Error(val mensaje: String) : EstadoUI()
}
```

```kotlin
val nombres = personas.filter { it.edad >= 18 }.map { it.nombre }
```

```kotlin
val total = pedidos.fold(0.0) { acumulado, pedido -> acumulado + pedido.monto }
```

```kotlin
package com.academia.kmp

data class Persona(val nombre: String, val edad: Int)
data class Pedido(val monto: Double)

fun nombresAdultos(personas: List<Persona>): List<String> =
    personas.filter { it.edad >= 18 }.map { it.nombre }

fun totalPedidos(pedidos: List<Pedido>): Double =
    pedidos.fold(0.0) { acumulado, pedido -> acumulado + pedido.monto }
```

```bash
# compila el módulo compartido del proyecto academia-kmp (Paso 0 del módulo 0)
cd academia-kmp
./gradlew :shared:assemble
```

> **Trampa común:** Encadenar múltiples `filter` y `map` sobre colecciones muy grandes (decenas de miles de elementos) sin convertirlas a secuencia (`asSequence()`). Cada operación sobre `List` crea una lista intermedia completa en memoria; para volúmenes altos, `asSequence()` evalúa elemento por elemento de forma perezosa.

#### Ejercicio verificable 3
¿Qué devuelve `totalPedidos(emptyList())` usando `fold(0.0)` y qué habría pasado si la implementación hubiera usado `reduce`?

**Respuesta esperada:** `totalPedidos(emptyList())` devuelve `0.0` de forma segura (el valor inicial de `fold`). Si hubiera usado `reduce`, habría lanzado `UnsupportedOperationException` al recibir una lista vacía porque `reduce` necesita al menos un elemento como acumulador inicial.

</details>

### Tema 4: Lambdas con receptor y builders tipo DSL · Básico · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Declarar funciones que aceptan una lambda con receptor (`T.() -> Unit`) y ejecutar ese bloque sobre una instancia builder.
- Explicar la diferencia entre una lambda normal `(T) -> Unit` (`it.metodo()`) y una lambda con receptor `T.() -> Unit` (`metodo()` directo con `this` implícito).
- Reconocer cómo este mismo mecanismo impulsa los DSL de `build.gradle.kts`, Ktor y Jetpack Compose.

> **Problema real:** Un equipo construye un generador de rutas de entrega con una cadena larga de llamadas `builder.agregarParada(...); builder.agregarParada(...); builder.construir()`. El código es repetitivo y propenso a olvidar llamar a `construir()` o a mutar el builder después de entregarlo a otro componente.

> **Modelo mental:** Una **lambda con receptor (`RutaBuilder.() -> Unit`)** es una función de extensión anónima. Al invocar `builder.bloque()`, el compilador inyecta `builder` como el `this` invisible dentro de las llaves `{ ... }`, permitiendo escribir un mini-lenguaje declarativo (`ruta { parada("A"); parada("B") }`) y devolver al final una copia inmutable (`paradas.toList()`) para sellar el estado.

#### Glosario del tema

- **Lambda con receptor (`Receptor.() -> Retorno`):** Tipo función que requiere una instancia de `Receptor` para ejecutarse y expone sus miembros directamente mediante `this` implícito dentro del bloque.
- **Type-safe builder (DSL):** Patrón en Kotlin que combina lambdas con receptor y constructores privados o sellados para expresar estructuras jerárquicas (rutas, HTML, Gradle, UI) verificadas en tiempo de compilación.
- **Sellado inmutable (`toList()`):** Práctica de devolver una copia inmutable al finalizar el builder para impedir que código externo altere la lista interna mutable después de construir el resultado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```
┌── lambda normal ──────────────────────────────────────────┐
│  (persona) -> println(persona.nombre)   -- "it." explícito │
└─────────────────────────────────────────────────────────┘
┌── lambda con receptor ────────────────────────────────────┐
│  Persona.() -> println(nombre)   -- "this." implícito, se omite │
└─────────────────────────────────────────────────────────┘
```

```kotlin
package com.academia.kmp

class RutaBuilder {
    private val paradas = mutableListOf<String>()
    fun parada(nombre: String) { paradas.add(nombre) }
    fun construir(): List<String> = paradas.toList()
}

fun ruta(bloque: RutaBuilder.() -> Unit): List<String> {
    val builder = RutaBuilder()
    builder.bloque()  // el bloque se ejecuta CON RutaBuilder como receptor implícito
    return builder.construir()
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

class DslBuilderTest {
    @Test
    fun construyeRutaSinPrefijoDentroDelBloque() {
        val miRuta = ruta {
            parada("Depósito central")  // llamado sin prefijo: "this." implícito es el RutaBuilder
            parada("Cliente A")
            parada("Cliente B")
        }
        assertEquals(listOf("Depósito central", "Cliente A", "Cliente B"), miRuta)
    }
}
```

```bash
# ejecuta el test Kotlin del módulo compartido
cd academia-kmp
./gradlew :shared:allTests
```

```kotlin
class Ajustes { var modoOscuro = false; var idioma = "es" }

fun configurar(bloque: Ajustes.____ Unit): Ajustes {
    val ajustes = Ajustes()
    ajustes.bloque()
    return ajustes
}
```

> **Trampa común:** En DSLs anidados (un builder dentro de otro builder), olvidar `@DslMarker`. Sin esa anotación, dentro de un bloque hijo puedes llamar por accidente a funciones del receptor padre, creando configuraciones estructuralmente inválidas que compilan sin avisos.

#### Ejercicio verificable 4
En el reto final `fun configurar(bloque: Ajustes.____ Unit): Ajustes`, ¿qué sintaxis completa el hueco `____` y cómo llamarías a `configurar` para activar `modoOscuro`?

**Respuesta esperada:** El hueco se completa con `() ->` (`bloque: Ajustes.() -> Unit`). Se llamaría como `val ajustes = configurar { modoOscuro = true; idioma = "en" }`, accediendo directamente a las propiedades de `Ajustes` sin prefijo.

</details>

### Tema 5: Genéricos en Kotlin: varianza con in y out, restricciones y reified · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Declarar varianza en el sitio de declaración con `out T` (covarianza para productores) e `in T` (contravarianza para consumidores) y justificar por qué el compilador la verifica.
- Restringir parámetros de tipo con límites superiores (`<T : Comparable<T>>`) para operar con seguridad sobre tipos genéricos.
- Superar el borrado de tipos (*type erasure*) de la JVM usando `inline fun <reified T>` para realizar comprobaciones `is T` en tiempo de ejecución.

> **Problema real:** Un equipo define `sealed interface Resultado<T>` sin modificador `out`. Al intentar pasar un `Resultado<Envio>` a una función de logging genérica `fun describir(r: Resultado<Any>)`, el compilador rechaza la llamada por invarianza. En otro archivo intentan escribir `fun <T> List<Any>.soloDe() = filter { it is T }` y fallan con el error `Cannot check for instance of erased type: T`.

> **Modelo mental:** La regla mnemotécnica **P-E-C-S / Productor-out, Consumidor-in** lo resuelve todo: si un tipo genérico solo **produce** (devuelve) valores de `T`, márcalo `out T` y `Resultado<Envio>` será subtipo de `Resultado<Any>`. Si solo **consume** (recibe) valores de `T`, márcalo `in T` y `Comparator<Any>` servirá donde se espera `Comparator<Envio>`. Por último, `reified` funciona solo junto a `inline` porque el compilador copia el cuerpo en el punto de llamada sustituyendo `T` por la clase real antes de que ocurra el *type erasure*.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    E["Resultado<Envio>"] -->|"out T: se acepta"| A["Resultado<Any>"]
    C["Comparator<Any>"] -->|"in T: se acepta"| CE["Comparator<Envio>"]
    R["inline fun <reified T>"] --> I["is T en ejecución"]
```

1. Marcar `sealed interface Resultado<out T>` como covariante (solo produce `T`) permite pasar `Resultado<Envio>` donde se espera `Resultado<Any>` y devolver `Resultado.Fallo : Resultado<Nothing>` para cualquier `T`.
2. Declarar contravarianza `in T` en consumidores como `Comparator<Any>` autoriza reutilizarlo donde se pide `Comparator<Envio>` manteniendo seguridad de tipos.
3. Combinar `inline fun <reified T>` sustituye el tipo real en el punto de llamada, habilitando `it is T` en ejecución y superando el *type erasure* de la JVM.

#### Glosario del tema

- **Covarianza (`out T`) y Contravarianza (`in T`):** Modificadores de varianza que preservan (`out`) o invierten (`in`) la relación de subtipado entre tipos genéricos manteniendo seguridad de tipos.
- **Borrado de tipos (*type erasure*):** Característica de Kotlin/JVM por la que los argumentos de tipo genérico (`<Envio>`) no existen en tiempo de ejecución salvo que se preserven mediante `inline` + `reified`.
- **`Nothing`:** Subtipo universal de todos los tipos en Kotlin; permite que `Resultado.Fallo : Resultado<Nothing>` sea compatible con cualquier `Resultado<T>` cuando `T` es covariante (`out T`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Usa un proyecto KMP (por ejemplo, creado con el asistente de `kmp.jetbrains.com`) y escribe en `shared/src/commonMain/kotlin/co/rutaflow/genericos/`. Las pruebas van en `commonTest`.

```kotlin
package co.rutaflow.genericos

sealed interface Resultado<out T> {           // covariante: solo produce T
    data class Exito<out T>(val valor: T) : Resultado<T>
    data class Fallo(val mensaje: String) : Resultado<Nothing> // Nothing sirve para cualquier T
}

data class Envio(val codigo: String, val kilos: Int) : Comparable<Envio> {
    override fun compareTo(other: Envio) = kilos.compareTo(other.kilos)
}

fun describir(r: Resultado<Any>): String = when (r) {  // acepta Resultado<Envio> gracias a out
    is Resultado.Exito -> "ok: ${r.valor}"
    is Resultado.Fallo -> "error: ${r.mensaje}"
}

fun <T : Comparable<T>> mayor(a: T, b: T): T = if (a >= b) a else b  // restricción

inline fun <reified T> List<Any>.soloDe(): List<T> = filter { it is T }.map { it as T } // reified
```

```kotlin
package co.rutaflow.genericos

import kotlin.test.Test
import kotlin.test.assertEquals

class GenericosTest {
    @Test fun covarianza() {
        val r: Resultado<Envio> = Resultado.Exito(Envio("ENV-42", 2))
        assertEquals("ok: Envio(codigo=ENV-42, kilos=2)", describir(r))
        assertEquals("error: sin red", describir(Resultado.Fallo("sin red")))
    }

    @Test fun restriccion() {
        assertEquals("ENV-2", mayor(Envio("ENV-1", 3), Envio("ENV-2", 7)).codigo)
    }

    @Test fun reified() {
        val mezcla: List<Any> = listOf(Envio("ENV-1", 1), "nota", Envio("ENV-2", 2), 42)
        assertEquals(listOf("ENV-1", "ENV-2"), mezcla.soloDe<Envio>().map { it.codigo })
    }
}
```

```bash
./gradlew :shared:allTests
```

```text
> Task :shared:jvmTest
> Task :shared:iosSimulatorArm64Test
BUILD SUCCESSFUL
(3 pruebas aprobadas por target en shared/build/reports/tests)
```

> **Trampa común:** Intentar poner `out T` en una clase que también tiene un método que *recibe* `T` (como `fun agregar(item: T)`), o intentar usar `reified` en una función sin `inline`. El compilador bloquea ambos casos porque romperían la seguridad de tipos en memoria o no tendrían un sitio de llamada donde sustituir el tipo concreto.

#### Ejercicio verificable 5
En `Resultado<out T>`, ¿por qué `Resultado.Fallo` hereda de `Resultado<Nothing>` en lugar de `Resultado<Any>`, y por qué `soloDe<Envio>()` necesita obligatoriamente la palabra clave `inline`?

**Respuesta esperada:** Hereda de `Resultado<Nothing>` porque `Nothing` es subtipo de todos los tipos y, gracias a la covarianza `out T`, un `Resultado.Fallo` se puede devolver donde se espera cualquier `Resultado<T>` (como `Resultado<Envio>` o `Resultado<String>`). `soloDe` necesita `inline` porque `reified T` exige sustituir el tipo real `Envio` directamente en el bytecode del llamador para poder evaluar `it is Envio` en ejecución.

</details>
