# Módulo 4: Kotlin avanzado: Serialización tipada, Testing de Coroutines, Ktor y DSLs

> Domina la pila idiomática de Kotlin en proyectos reales: deserializa JSON polimórfico sin reflexión frágil con `kotlinx.serialization`, escribe pruebas instantáneas y deterministas de `Coroutine` y `Flow`, construye clientes/servicios ligeros con Ktor y crea DSLs seguros en compilación mediante `@DslMarker`.

## Aprende construyendo

### Tema 1: `kotlinx.serialization`, contratos polimórficos y valores por defecto · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir serialización en tiempo de compilación (`kotlinx.serialization`) de reflexión dinámica (`Gson`/`Jackson`);
- mapear uniones selladas (`sealed interface`) con discriminador JSON polimórfico seguro;
- manejar evolución de APIs con `ignoreUnknownKeys = true` y valores por defecto sin perder seguridad de nulos.

> **Problema real:** usas una librería basada en reflexión Java como Gson en Android/Kotlin; al activar R8/ProGuard en producción ofusca los nombres de campos y falla en runtime, además de inyectar `null` silenciosamente dentro de propiedades declaradas como `val nombre: String` no nulas.

> **Modelo mental:** `kotlinx.serialization` genera el serializador como código Kotlin normal durante la compilación: respeta al 100 % el *null safety* y los valores por defecto del constructor sin usar reflexión mágica en runtime ni romperse al ofuscar en Android/KMP.

#### Cómo funciona

```mermaid
flowchart LR
  JSON["JSON: { 'tipo': 'tarjeta', 'ultimos4': '4242' }"] -->|"Compilación @Serializable"| Sealed["sealed interface MetodoPago"]
  Sealed --> Tarj["MetodoPago.Tarjeta"]
  Sealed --> Transf["MetodoPago.Transferencia"]
```

1. Un payload JSON con discriminador explícito (`"tipo": "tarjeta"`) entra al decodificador configurado con `Json { classDiscriminator = "tipo"; ignoreUnknownKeys = true }`.
2. En vez de usar reflexión en runtime, el plugin de `kotlinx.serialization` emplea el `KSerializer` generado al compilar sobre `sealed interface MetodoPago` (`@Serializable`) y `@SerialName` para instanciar `MetodoPago.Tarjeta` o `Transferencia`.
3. Conservas **null safety** y valores por defecto sin fallos por ofuscación R8/ProGuard ni `UnknownKeyException` cuando el backend añade campos.

#### Glosario del tema
- **Serialización multiplataforma en compilación:** generación estática de adaptadores (`KSerializer`) mediante plugin del compilador de Kotlin, compatible con JVM, Android, JS, Wasm y Native.
- **`SerialName`:** anotación para desacoplar el nombre de campo en el contrato JSON del nombre idiomático de propiedad en tu clase Kotlin.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Define una jerarquía sellada `@Serializable` tolerante a campos nuevos del servidor:

```kotlin
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json

@Serializable
sealed interface EventoPago {
    @Serializable
    @SerialName("aprobado")
    data class Aprobado(val reciboId: String, val centavos: Long) : EventoPago

    @Serializable
    @SerialName("rechazado")
    data class Rechazado(val motivo: String = "desconocido") : EventoPago
}

val jsonEstricto = Json {
    ignoreUnknownKeys = true
    classDiscriminator = "tipo"
}
```

> **Trampa común:** dejar la instancia por defecto `Json { }` sin `ignoreUnknownKeys = true`. Apenas el backend añada un campo informativo nuevo en una respuesta 200 OK, todos los clientes móviles antiguos lanzarán `UnknownKeyException` y dejarán de funcionar.

#### Ejercicio verificable 1
¿Qué bandera de configuración en `Json { ... }` de `kotlinx.serialization` permite tolerar sin error que un servidor agregue nuevos campos opcionales al payload JSON?

**Respuesta esperada:** ignoreUnknownKeys = true|ignoreUnknownKeys
</details>

### Tema 2: Testing determinista de Coroutines y `Flow` con `runTest` · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- reemplazar esperas reales de `Thread.sleep` o `delay(5000)` por tiempo virtual instantáneo en `runTest`;
- inyectar `TestDispatcher` (`StandardTestDispatcher` vs `UnconfinedTestDispatcher`) sin acoplar tu ViewModel/repositorio a `Dispatchers.IO`;
- comprobar secuencias asíncronas, errores y cancelaciones en `StateFlow` / `Flow` sin flakiness en CI.

> **Problema real:** tu suite de pruebas tiene `delay(2000)` para probar un debounce de búsqueda o reintentos con backoff; cada test tarda segundos reales y en servidores lentos de CI falla aleatoriamente cuando la corrutina se retrasa 20 ms más de lo esperado (*flaky tests*).

> **Modelo mental:** dentro de `runTest`, el tiempo no corre con el reloj de pared sino con un **planificador de tiempo virtual**. Cuando llamas `advanceTimeBy(5_000)` y `runCurrent()`, las corrutinas que esperaban 5 segundos de `delay()` avanzan exactamente en 1 microsegundo real de CPU con determinismo absoluto.

#### Cómo funciona

```mermaid
flowchart LR
  Code["Repo / ViewModel (recibe CoroutineDispatcher inyectado)"] --> Test["runTest { ... } (Tiempo virtual)"]
  Test -->|"advanceTimeBy(3000); runCurrent()"| Assert["Aserción exacta sobre Flow emitido"]
```

Inyectar el `CoroutineDispatcher` por constructor en tu repositorio o `ViewModel` en lugar de fijar `Dispatchers.IO` permite ejecutarlos dentro de `runTest` con `StandardTestDispatcher(testScheduler)`. Llamar a `advanceTimeBy(3000)` y `runCurrent()` avanza el reloj virtual en microsegundos reales, disparando los `delay()` y las emisiones pendientes de `Flow` o `StateFlow` exactamente cuando lo indicas. Así verificas cada estado intermedio con determinismo absoluto, eliminando esperas lentas y *flaky tests* en CI.

#### Glosario del tema
- **`runTest`:** constructor de `kotlinx-coroutines-test` que ejecuta el bloque bajo un `TestCoroutineScheduler`, saltando automáticamente llamadas `delay()` en tiempo virtual.
- **`StandardTestDispatcher`:** dispatcher de pruebas que encola corrutinas nuevas hasta que llamas explícitamente a `runCurrent()` o `advanceUntilIdle()`, ideal para verificar estados intermedios como `Cargando`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Inyecta el dispatcher en un caso de uso con reintento y pruébalo al instante con tiempo virtual:

```kotlin
import kotlinx.coroutines.CoroutineDispatcher
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.withContext

class Sincronizador(
    private val ioDispatcher: CoroutineDispatcher = Dispatchers.IO,
    private val remoto: suspend () -> String
) {
    suspend fun ejecutarConEspera(): String = withContext(ioDispatcher) {
        delay(5_000)
        remoto()
    }
}

// En el test unitario con kotlinx-coroutines-test:
// @Test fun ejecutaInstantaneo() = runTest {
//     val sync = Sincronizador(StandardTestDispatcher(testScheduler)) { "OK" }
//     assertEquals("OK", sync.ejecutarConEspera()) // Toma < 5ms aunque delay sea 5s
// }
```

> **Trampa común:** hardcodear `Dispatchers.IO` o `Dispatchers.Main` directamente dentro de `viewModelScope` o repositorios sin parámetro inyectable, impidiendo controlar el planificador desde `runTest`.

#### Ejercicio verificable 2
En `kotlinx-coroutines-test`, ¿qué constructor reemplaza a `runBlocking` para ejecutar pruebas de coroutines saltando los `delay()` mediante tiempo virtual?

**Respuesta esperada:** runTest
</details>

### Tema 3: DSLs seguros en compilación con `@DslMarker` y Ktor idiomático · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- construir DSLs declarativos tipados combinando lambdas con receptor (`Builder.() -> Unit`);
- restringir el alcance léxico de receptores anidados usando `@DslMarker` para evitar llamadas accidentales al bloque padre;
- estructurar clientes HTTP/servicios Ktor limpios aprovechando el sistema de plugins y corrutinas nativas.

> **Problema real:** creas un DSL tipo HTML o menú (`menu { item { ... } }`); dentro de `item { ... }`, como el receptor `MenuBuilder` externo sigue siendo visible en Kotlin, un usuario escribe accidentalmente otro `item { }` anidado dentro del hijo generando un árbol corrupto sin error de compilación.

> **Modelo mental:** cuando anidas dos lambdas con receptor en Kotlin, por defecto el bloque interno ve `this` tanto suyo como del bloque padre. Anotar ambas clases constructoras con la misma meta-anotación `@DslMarker` oculta automáticamente el `this` exterior dentro del ámbito interior, logrando errores claros en compilación.

#### Cómo funciona

```mermaid
flowchart LR
  Outer["MenuBuilder (@MenuDsl)"] --> Inner["ItemBuilder (@MenuDsl)"]
  Inner -.->|"Bloqueado por @DslMarker"| OuterMethod["No permite llamar menu.item() dentro de otro item"]
```

Anidar lambdas con receptor (`Builder.() -> Unit`) en un DSL como `MenuBuilder` e `ItemBuilder` deja visible por defecto el `this` del bloque exterior dentro del interior, permitiendo invocar `menu.item()` dentro de otro `item`. Aplicar la misma meta-anotación `@DslMarker` (como `@MenuDsl` o `@RouterDsl`) a ambos builders oculta implícitamente el receptor padre en el ámbito hijo. Cualquier anidación inválida se bloquea en **tiempo de compilación**, evitando estructuras de menú o rutas corruptas en ejecución.

#### Glosario del tema
- **Lambda con receptor (`T.() -> Unit`):** tipo de función cuya ejecución enlaza `this` directamente a una instancia de `T`, base de los DSLs de Gradle Kotlin, Compose y Ktor.
- **`@DslMarker`:** anotación que impide acceder implícitamente al receptor `this` de ámbitos exteriores dentro de un DSL anidado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Implementa un mini-DSL para configuración de rutas protegido con `@DslMarker`:

```kotlin
@DslMarker
annotation class RouterDsl

@RouterDsl
class RutaConfig {
    var timeoutMs: Int = 3_000
}

@RouterDsl
class RouterBuilder {
    val rutas = mutableMapOf<String, Int>()
    fun ruta(path: String, block: RutaConfig.() -> Unit) {
        val cfg = RutaConfig().apply(block)
        rutas[path] = cfg.timeoutMs
    }
}

fun crearRouter(block: RouterBuilder.() -> Unit): Map<String, Int> =
    RouterBuilder().apply(block).rutas.toMap()

// Dentro de ruta("/api") { ... } llamar de nuevo a ruta(...) dará error de compilación gracias a @RouterDsl
```

> **Trampa común:** olvidar crear y aplicar la anotación `@DslMarker` al diseñar builders anidados, permitiendo que configuraciones de nivel superior se invoquen silenciosamente dentro de bloques hijos y sobrescriban propiedades equivocadas.

#### Ejercicio verificable 3
¿Qué anotación estándar de Kotlin aplicada a clases constructoras de un DSL evita invocar por accidente métodos de un receptor padre exterior dentro de un bloque hijo anidado?

**Respuesta esperada:** @DslMarker|DslMarker
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Completa la capa avanzada del track Kotlin construyendo en Gradle:
- Un contrato polimórfico `@Serializable` con `ignoreUnknownKeys = true` probado contra un JSON con campos desconocidos;
- Un test unitario bajo `runTest` que valide un reintento con `delay(10_000)` terminando en menos de 100 ms reales;
- Un DSL de configuración protegido con `@DslMarker` donde el compilador impida anidar invocaciones del constructor padre dentro del bloque hijo.
