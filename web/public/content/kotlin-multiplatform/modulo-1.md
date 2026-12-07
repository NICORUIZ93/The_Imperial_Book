# Módulo 1: Lógica de negocio compartida

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Lógica de negocio compartida**, comprobando su comportamiento con pruebas reproducibles.

Cada tema se practica por separado con su propia repetición progresiva y su propio reto de memoria — modelos de dominio, repositorios con interfaz común, inyección de dependencias con Koin, y modelado explícito de errores son la base de cualquier capa de dominio compartida entre Android e iOS.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Modelos de dominio y casos de uso**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Lógica de negocio compartida**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Kotlin Multiplatform (KMP) comparte lógica de negocio, dominio, red y persistencia en `commonMain` compilando nativamente hacia JVM/Android y LLVM/iOS (sin puentes JS ni emulación de UI). Las dependencias específicas de plataforma se aíslan tras interfaces o mecanismos `expect`/`actual`, preservando UI 100% nativa en cada sistema. En este módulo aplicas exactamente ese principio al trabajar con **Lógica de negocio compartida**.

**Ficha conceptual (las 5 preguntas clave para Lógica de negocio compartida):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Lógica de negocio compartida** dentro de `kotlin-multiplatform`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Lógica de negocio compartida** en proyectos de kotlin multiplatform. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `kotlin-multiplatform`. |
| **Por qué se aplica aquí** | Porque dominar **Lógica de negocio compartida** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Lógica de negocio compartida**. |


### Tema 1: Modelos de dominio y casos de uso · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- definir modelos de dominio puros (`data class`) en `commonMain` sin dependencias de red, base de datos o UI;
- escribir casos de uso que dependan exclusivamente de interfaces de repositorio;
- verificar un caso de uso en `commonTest` sustituyendo infraestructura real por fakes deterministas.

**Problema real:** Un equipo acopla la validación de tareas directamente a Room en Android y a CoreData en iOS; cualquier regla nueva de filtrado o prioridad debe implementarse dos veces y no puede probarse sin levantar el emulador o simulador.

**Modelo mental:** El dominio es el contrato central del negocio: las entidades (`Tarea`) y los casos de uso (`ObtenerTareasPendientesUseCase`) solo conocen interfaces de puerto (`TareaRepository`), de modo que Android, iOS y los tests enchufan distintos adaptadores detrás del mismo enchufe sin que el dominio cambie una línea.

#### Conceptos clave
- **modelo de dominio:** Tipo inmutable en `commonMain` (como `data class`) que representa conceptos del negocio sin anotaciones ni acoplamiento a frameworks de persistencia o serialización.
- **caso de uso (UseCase):** Clase cohesiva que encapsula una operación concreta de negocio delegando el acceso a datos en una interfaz inyectada por constructor.

#### LA ANALOGÍA
**Conceptos clave:** `data class` compartida en `commonMain`, caso de uso dependiente de interfaz (no de implementación).

`data class Tarea(val id: String, val titulo: String, val completada: Boolean)` en `commonMain` representa una entidad central sin ninguna dependencia hacia persistencia, red o UI de ninguna plataforma específica. `class ObtenerTareasPendientesUseCase(private val repositorio: TareaRepository) { suspend operator fun invoke(): List<Tarea> = repositorio.obtenerTodas().filter { !it.completada } }` encapsula lógica de negocio dependiendo explícitamente de la INTERFAZ `TareaRepository`, no de ninguna implementación concreta — el mismo principio de inversión de dependencias visto para Spring (Módulo 0 del track Spring Boot), aquí manual, sin framework de IoC automático.

**Analogía:** un modelo de dominio compartido es una definición única y oficial que todos los departamentos usan exactamente igual, evitando interpretaciones divergentes; un caso de uso que depende de una interfaz es un procedimiento que especifica qué información necesita sin importarle de qué proveedor específico proviene, siempre que cumpla el formato acordado.

**Diagrama:**

```mermaid
flowchart LR
  A["ObtenerTareasPendientesUseCase"] --> B["TareaRepository (interfaz)"]
  B -.->|implementación real| C[TareaRepositoryImpl]
  B -.->|implementación fake| D[FakeTareaRepository]
```

#### CÓMO FUNCIONA
El caso de uso recibe `TareaRepository` por constructor y expone `suspend operator fun invoke()`; en producción Koin o el ensamblador inyecta la implementación con red/SQLDelight, y en `commonTest` se inyecta `RepositorioEnMemoria` o `RepositorioConLatencia` para comprobar la misma salida con `runTest`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```kotlin
package com.academia.kmp

data class Tarea(val id: String, val titulo: String, val completada: Boolean)

interface TareaRepository {
    suspend fun obtenerTodas(): List<Tarea>
    suspend fun guardar(tarea: Tarea)
}

class ObtenerTareasPendientesUseCase(private val repositorio: TareaRepository) {
    suspend operator fun invoke(): List<Tarea> =
        repositorio.obtenerTodas().filter { !it.completada }
}
```

```bash
# compila el módulo compartido de Kotlin Multiplatform con Gradle
mkdir -p aurora-kmp/shared/src/commonMain/kotlin/com/academia/kmp
cd aurora-kmp
./gradlew :shared:compileKotlinMetadata
```

```kotlin
package com.academia.kmp

import kotlinx.coroutines.delay
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals

private val tareaPendiente = Tarea("1", "Comprar leche", completada = false)

class RepositorioEnMemoria : TareaRepository {
    override suspend fun obtenerTodas(): List<Tarea> = listOf(tareaPendiente)
    override suspend fun guardar(tarea: Tarea) = Unit
}

class RepositorioConLatencia : TareaRepository {
    override suspend fun obtenerTodas(): List<Tarea> {
        delay(300) // simula red/DB real
        return listOf(tareaPendiente)
    }
    override suspend fun guardar(tarea: Tarea) = Unit
}

class DominioTest {
    @Test
    fun elCasoDeUsoProduceElMismoResultadoConCualquierImplementacion() = runTest {
        val resultadoFake = ObtenerTareasPendientesUseCase(RepositorioEnMemoria())()
        val resultadoConLatencia = ObtenerTareasPendientesUseCase(RepositorioConLatencia())()
        assertEquals(resultadoFake, resultadoConLatencia)
        assertEquals(listOf(tareaPendiente), resultadoFake)
    }
}
```

```bash
# ejecuta el test Kotlin del módulo compartido
cd aurora-kmp
./gradlew :shared:allTests
```

```kotlin
class GuardarTareaUseCase(private val repositorio: ____) {
    suspend operator fun invoke(tarea: Tarea) = repositorio.guardar(tarea)
}
```

> **Trampa común:** Añadir anotaciones de serialización o SQL directamente sobre el modelo de dominio o hacer que el caso de uso instancie `HttpClient` dentro de su cuerpo, lo que acopla las pruebas unitarias a la red y rompe la inversión de dependencias.

#### Ejercicio verificable 1
Avanzado. En `ObtenerTareasPendientesUseCase(private val repositorio: TareaRepository)`, ¿por qué conviene pasar `TareaRepository` (la interfaz) y no `TareaRepositoryImpl` en el constructor?

<details>
<summary>Ver solución comentada</summary>

Porque depender de la interfaz aplica inversión de dependencias: el caso de uso queda desacoplado de red y base de datos reales y puede probarse en `commonTest` con un repositorio en memoria rápido y determinista.

</details>

**Respuesta esperada:** Para desacoplar la lógica de negocio de la infraestructura y permitir tests con fakes

</details>

### Tema 2: Repositorios con interfaz común · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- diseñar interfaces de repositorio en `commonMain` que abstraigan el origen de los datos;
- implementar un repositorio de producción y un `FakeTareaRepository` en memoria bajo el mismo contrato;
- probar operaciones asíncronas CRUD en `commonTest` sin depender de SQLite ni servidores reales.

**Conceptos clave:** `repositorio`, `interfaz común`, `Fake`, `inversión de dependencias`

**Problema real:** Si la pantalla de tareas llama directamente a queries SQLDelight o clientes Ktor, cada prueba de UI o dominio requiere levantar bases de datos locales y servidores HTTP, haciendo los tests lentos y frágiles.

**Modelo mental:** La interfaz `TareaRepository` actúa como frontera arquitectónica: hacia arriba el dominio pide «obtenerTodas» y «guardar» en términos del negocio; hacia abajo, producción combina API + caché SQLDelight mientras que los tests conectan una lista mutable en RAM que cumple exactamente el mismo contrato.

#### Conceptos clave
- **contrato de repositorio:** `interface` en `commonMain` que expone operaciones de lectura y escritura en términos de modelos de dominio y funciones `suspend`.
- **repositorio Fake:** Implementación real y funcional del contrato en memoria (sin librerías de mocking dinámico) usada en pruebas multiplataforma.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
┌── interface TareaRepository ─────────────────────────────┐
│  suspend fun obtenerTodas(): List<Tarea>                    │
│  suspend fun guardar(tarea: Tarea)                           │
└──────┬─────────────────────────────────┬──────────────┘
       │                                    │
┌──────▼──────────┐                ┌──────▼──────────┐
│ TareaRepositoryImpl │                │ FakeTareaRepository │
│ (api + db reales)    │                │ (en memoria, tests)   │
└─────────────────┘                └─────────────────┘
```

```kotlin
package com.academia.kmp

class TareaRepositoryImpl(private val api: Any, private val db: Any) : TareaRepository {
    override suspend fun obtenerTodas(): List<Tarea> = emptyList() // combinaría api y db reales
    override suspend fun guardar(tarea: Tarea) { /* persiste en db, sincroniza con api */ }
}

class FakeTareaRepository(private val datos: MutableList<Tarea> = mutableListOf()) : TareaRepository {
    override suspend fun obtenerTodas(): List<Tarea> = datos.toList()
    override suspend fun guardar(tarea: Tarea) { datos.add(tarea) }
}
```

```bash
# compila el módulo compartido de Kotlin Multiplatform con Gradle
mkdir -p aurora-kmp/shared/src/commonMain/kotlin/com/academia/kmp
cd aurora-kmp
./gradlew :shared:compileKotlinMetadata
```

```kotlin
package com.academia.kmp

import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals

class RepositorioTest {
    @Test
    fun fakeGuardaYDevuelveLoGuardado() = runTest {
        val repo: TareaRepository = FakeTareaRepository()
        val tarea = Tarea("1", "Comprar leche", completada = false)
        repo.guardar(tarea)
        assertEquals(listOf(tarea), repo.obtenerTodas())
    }
}
```

```bash
# ejecuta el test Kotlin del módulo compartido
cd aurora-kmp
./gradlew :shared:allTests
```

```kotlin
class FakeTareaRepository : ____ {
    private val datos = mutableListOf<Tarea>()
    override suspend fun obtenerTodas(): List<Tarea> = datos.toList()
    override suspend fun guardar(tarea: Tarea) { datos.add(tarea) }
}
```

> **Trampa común:** Devolver directamente la referencia interna `datos` (`MutableList`) desde `obtenerTodas()` en el Fake sin copiarla con `.toList()`, permitiendo que mutaciones posteriores alteren listas ya capturadas por un test o estado de UI.

#### Ejercicio verificable 2
Avanzado. En `FakeTareaRepository`, ¿qué tipo debe ir después de los dos puntos (`class FakeTareaRepository : ____`) para que sea intercambiable con `TareaRepositoryImpl` en los casos de uso?

<details>
<summary>Ver solución comentada</summary>

`TareaRepository`, que es la interfaz común compartida en `commonMain` de la cual heredan tanto la implementación real como el fake de pruebas.

</details>

**Respuesta esperada:** TareaRepository

</details>

### Tema 3: Inyección de dependencias multiplataforma con Koin · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir el ciclo de vida `single` (instancia única compartida) frente a `factory` (nueva instancia por solicitud) en Koin;
- declarar módulos de inyección de dependencias compartidos en `commonMain` mediante `module { }`;
- verificar el grafo de Koin en `commonTest` usando `KoinTest`, `startKoin` y `stopKoin`.

**Problema real:** Si creas una instancia nueva de `HttpClient` y de la base de datos en cada pantalla de Android e iOS, agotas descriptores de archivos y pools de conexiones; por el contrario, reutilizar un caso de uso con estado mutable compartido entre pantallas genera fugas de datos entre flujos.

**Modelo mental:** Koin es un registro de recetas compartido en `commonMain` sin generación de código ni reflexión JVM: cuando anotas `single`, la receta se cocina una sola vez y todos reciben la misma referencia; cuando anotas `factory`, la receta se prepara desde cero cada vez que alguien ejecuta `get()` o `inject()`.

#### Conceptos clave
- **`single`:** Definición de Koin que crea y almacena en caché una única instancia de la dependencia durante el ciclo de vida del contenedor.
- **`factory`:** Definición de Koin que invoca la lambda constructora cada vez que se solicita la dependencia.

#### LA ANALOGÍA
**Conceptos clave:** `single` (instancia única compartida), `factory` (nueva instancia por solicitud), módulo de Koin en `commonMain`.

`val sharedModule = module { single<TareaRepository> { TareaRepositoryImpl(get(), get()) }; factory { ObtenerTareasPendientesUseCase(get()) } }` configura Koin (un framework de DI ligero, sin generación de código en compilación) para resolver automáticamente la cadena de dependencias: `TareaRepository` se resuelve como una única instancia compartida (`single`), mientras `ObtenerTareasPendientesUseCase` se crea nueva cada vez que se solicita (`factory`). Koin funciona idénticamente en `commonMain` para todas las plataformas, sin un framework de DI distinto por plataforma.

**Analogía:** Koin es un directorio de contactos universal que funciona igual en cualquier oficina de la empresa, resolviendo automáticamente quién debe conectarse con quién según relaciones declaradas una única vez.

**Diagrama:**

```mermaid
flowchart LR
  A["single: TareaRepository"] -->|misma instancia siempre| B[primera solicitud]
  A -->|misma instancia siempre| C[segunda solicitud]
  D["factory: ObtenerTareasPendientesUseCase"] -->|instancia NUEVA| E[primera solicitud]
  D -->|instancia NUEVA| F[segunda solicitud]
```

#### CÓMO FUNCIONA
Dentro de `module { }`, la función `get()` resuelve automáticamente el parámetro del constructor buscando una definición registrada del tipo requerido; al ejecutarse en Kotlin/Native (iOS) sin reflexión de JVM, el grafo se valida tanto en `commonTest` como al arrancar la app nativa.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```kotlin
package com.academia.kmp

import org.koin.dsl.module

val sharedModule = module {
    single<TareaRepository> { FakeTareaRepository() }
    factory { ObtenerTareasPendientesUseCase(get()) }
}
```

```bash
# compila el módulo compartido de Kotlin Multiplatform con Gradle
mkdir -p aurora-kmp/shared/src/commonMain/kotlin/com/academia/kmp
cd aurora-kmp
./gradlew :shared:compileKotlinMetadata
```

```kotlin
package com.academia.kmp

import org.koin.core.context.startKoin
import org.koin.core.context.stopKoin
import org.koin.test.KoinTest
import org.koin.test.inject
import kotlin.test.AfterTest
import kotlin.test.BeforeTest
import kotlin.test.Test
import kotlin.test.assertNotSame
import kotlin.test.assertSame

class DiModuleTest : KoinTest {
    @BeforeTest
    fun iniciarKoin() { startKoin { modules(sharedModule) } }

    @AfterTest
    fun detenerKoin() { stopKoin() }

    @Test
    fun singleDevuelveSiempreLaMismaInstancia() {
        val repo1: TareaRepository by inject()
        val repo2: TareaRepository by inject()
        assertSame(repo1, repo2)
    }

    @Test
    fun factoryDevuelveUnaInstanciaNuevaEnCadaSolicitud() {
        val caso1: ObtenerTareasPendientesUseCase by inject()
        val caso2: ObtenerTareasPendientesUseCase by inject()
        assertNotSame(caso1, caso2)
    }
}
```

```bash
# ejecuta el test Kotlin del módulo compartido, arrancando Koin de verdad
cd aurora-kmp
./gradlew :shared:allTests
```

```kotlin
val sharedModule = module {
    ____<TareaRepository> { TareaRepositoryImpl(get(), get()) }
}
```

**Trampa común:** Olvidar invocar `stopKoin()` en `@AfterTest` cuando pruebas varios módulos en la misma suite de `commonTest`, provocando una `KoinAppAlreadyStartedException` en el segundo test, o dejar `single<TareaRepositoryImpl>` sin tipar la interfaz (`single<TareaRepository>`), haciendo que `get<TareaRepository>()` falle en runtime.

#### Ejercicio verificable 3
Avanzado. Si quieres que dos llamadas a `inject()` para `TareaRepository` devuelvan exactamente la misma instancia en memoria (`assertSame`), ¿qué palabra clave de Koin usas al registrarlo en `module { }`?

<details>
<summary>Ver solución comentada</summary>

`single` (por ejemplo `single<TareaRepository> { ... }`), porque mantiene una única instancia compartida dentro del contenedor de Koin, a diferencia de `factory`.

</details>

**Respuesta esperada:** single

</details>

### Tema 4: Modelado de errores de dominio con un tipo Result explícito · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- modelar resultados fallidos previsibles en la firma mediante una `sealed class` `Resultado<out T>`;
- forzar al código consumidor en Android e iOS a gestionar éxito y error con `when` exhaustivo;
- distinguir errores esperables de negocio/red (modelados como valores) frente a fallos de programación irrecuperables.

**Conceptos clave:** `sealed class`, `Resultado<out T>`, `when exhaustivo`, `Nothing`

**Problema real:** Una función `suspend fun guardarTarea(): Tarea` en Kotlin lanza excepciones no declaradas hacia Swift; en iOS las excepciones Kotlin no marcadas con `@Throws` terminan la app con un aborto nativo sin que el código Swift pueda atraparlas.

**Modelo mental:** En lugar de lanzar una granada invisible (`throw`) que atraviesa fronteras de lenguaje sin aviso, `Resultado<out T>` envuelve la respuesta en una caja cerrada con dos etiquetas explícitas (`Exito` o `Error`): el compilador obliga a abrir la caja con un `when` que cubra ambos casos antes de permitir acceder a `Tarea`.

#### Conceptos clave
- **`sealed class Resultado<out T>`:** Jerarquía cerrada de tipos en el mismo paquete/módulo que restringe todas sus subclases conocidas en tiempo de compilación, permitiendo covariancia en `T`.
- **`when` exhaustivo:** Expresión `when` usada como valor o sobre una jerarquía sellada que el compilador exige cubrir en todas sus ramas sin necesitar `else`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
┌── fun guardarTarea(): Resultado<Tarea> ──────────────┐
│  el tipo de retorno YA declara que puede fallar         │
└──────┬───────────────────────────────┬──────────┘
       │                                    │
┌──────▼──────┐                    ┌──────▼──────┐
│  Exito(tarea) │                    │ Error(mensaje) │
└─────────────┘                    └─────────────┘
   when exhaustivo obliga a manejar AMBOS casos
```

```kotlin
package com.academia.kmp

sealed class Resultado<out T> {
    data class Exito<T>(val datos: T) : Resultado<T>()
    data class Error(val mensaje: String) : Resultado<Nothing>()
}

fun guardarTareaSegura(tarea: Tarea, simularFalloRed: Boolean): Resultado<Tarea> {
    if (simularFalloRed) return Resultado.Error("sin conexión")
    return Resultado.Exito(tarea)
}

fun guardarTareaConExcepcion(tarea: Tarea, simularFalloRed: Boolean): Tarea {
    if (simularFalloRed) throw IllegalStateException("sin conexión")
    return tarea
}
```

```bash
# compila el módulo compartido de Kotlin Multiplatform con Gradle
mkdir -p aurora-kmp/shared/src/commonMain/kotlin/com/academia/kmp
cd aurora-kmp
./gradlew :shared:compileKotlinMetadata
```

```kotlin
package com.academia.kmp

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith

private val tarea = Tarea("1", "Comprar leche", completada = false)

fun manejar(resultado: Resultado<Tarea>): String = when (resultado) {
    is Resultado.Exito -> "guardado: ${resultado.datos.titulo}"
    is Resultado.Error -> "error manejado explícitamente: ${resultado.mensaje}"
}

class ResultadoTest {
    @Test
    fun elCasoDeExitoSeManejaSinLanzarNada() {
        assertEquals("guardado: Comprar leche", manejar(guardarTareaSegura(tarea, simularFalloRed = false)))
    }

    @Test
    fun elCasoDeErrorSeManejaComoValorNormalNoComoExcepcion() {
        assertEquals("error manejado explícitamente: sin conexión", manejar(guardarTareaSegura(tarea, simularFalloRed = true)))
    }

    @Test
    fun laVersionConExcepcionesPropagaSiNadieLaCaptura() {
        assertFailsWith<IllegalStateException> {
            guardarTareaConExcepcion(tarea, simularFalloRed = true)
        }
    }
}
```

```bash
# ejecuta el test Kotlin del módulo compartido
cd aurora-kmp
./gradlew :shared:allTests
```

```kotlin
fun eliminarTarea(id: String): ____<Unit> {
    if (!existe(id)) return Resultado.Error("tarea no encontrada")
    return Resultado.Exito(Unit)
}
```

**Trampa común:** Envolver un `try { ... } catch (e: Exception)` genérico sin propagar o re-lanzar `CancellationException` en coroutines, rompiendo la cancelación estructurada cuando el usuario navega fuera de una pantalla en Android o iOS.

#### Ejercicio verificable 4
Avanzado. ¿Por qué `Resultado.Error` hereda de `Resultado<Nothing>` en `sealed class Resultado<out T>`?

<details>
<summary>Ver solución comentada</summary>

Porque `Nothing` es subtipo de todos los tipos en Kotlin y `out T` hace que `Resultado` sea covariante; así una única clase `Resultado.Error` sirve como valor de retorno válido para `Resultado<Tarea>`, `Resultado<List<Tarea>>` o `Resultado<Unit>`.

</details>

**Respuesta esperada:** Porque Nothing es subtipo de todo tipo y con out T permite reutilizar Error para cualquier Resultado<T>

</details>

### Tema 5: Tiempo determinista: probar vencimientos sin dormir ni consultar el reloj global · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- desacoplar la lógica dependiente del reloj (`vencida()`) inyectando un proveedor de tiempo `() -> Long`;
- escribir pruebas deterministas de condiciones de frontera (antes, justo en el límite y después) sin `Thread.sleep` ni `delay`;
- aplicar el mismo patrón de reloj sustituible en `commonMain` y `commonTest` para reglas de expiración de sesiones o caché.

**Conceptos clave:** `inyección de reloj`, `tiempo determinista`, `condición de frontera`, `lambda () -> Long`

**Problema real:** Un test de expiración de token espera 30 segundos reales con `delay` para comprobar si venció, o falla aleatoriamente en CI cuando el runner está lento y el reloj del sistema avanza unos milisegundos de más.

**Modelo mental:** Consultar `System.currentTimeMillis()` o `Clock.System.now()` directamente dentro del dominio es acoplar el negocio a una variable global invisible; inyectar `ahoraMs: () -> Long` convierte el paso del tiempo en un parámetro controlable que avanzas instantáneamente en tus pruebas al milisegundo exacto.

#### Conceptos clave
- **reloj sustituible:** Abstracción (interfaz o función `() -> Long`) pasada por constructor que provee marcas temporales sin acoplarse al reloj del sistema operativo.
- **condición de frontera:** Evaluación de un predicado en los valores exactos alrededor del umbral de cambio de estado ($L-1$, $L$, $L+1$).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir reloj-kotlin
cd reloj-kotlin
```

```kotlin
class Oferta(private val venceEnMs: Long, private val ahoraMs: () -> Long) {
    fun vencida(): Boolean = ahoraMs() >= venceEnMs
}

fun main() {
    var reloj = 1_000L
    val oferta = Oferta(31_000L) { reloj }
    check(!oferta.vencida())
    reloj = 30_999L
    check(!oferta.vencida())
    reloj = 31_000L
    check(oferta.vencida()) // El límite también pertenece al contrato.
    reloj = 31_001L
    check(oferta.vencida())
    println("Antes, límite y después: correctos")
}
```

```bash
kotlinc Vencimiento.kt -include-runtime -d vencimiento.jar
java -jar vencimiento.jar
```

**Trampa común:** Usar `>` en lugar de `>=` en `ahoraMs() >= venceEnMs` sin probar el milisegundo exacto del límite, o mezclar unidades (segundos Unix contra milisegundos) al comparar marcas temporales provenientes de backend e iOS/Android.

#### Ejercicio verificable 5
Avanzado. En `class Oferta(private val venceEnMs: Long, private val ahoraMs: () -> Long)` con `fun vencida() = ahoraMs() >= venceEnMs`, si `venceEnMs = 31_000L` y el reloj marca `30_999L`, ¿qué devuelve `vencida()`?

<details>
<summary>Ver solución comentada</summary>

`false`, porque `30_999L >= 31_000L` es falso; la oferta vence exactamente a partir de `31_000L`.

</details>

**Respuesta esperada:** false

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Modelos de dominio y casos de uso**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Lógica de negocio compartida** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un flujo de corrutina compartido expone un `Flow` sin adaptarlo al ciclo de vida o concurrencia segura al cruzar la frontera hacia Swift/iOS.

#### Procedimiento recomendado antes de programar (Lógica de negocio compartida)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Lógica de negocio compartida** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Lógica de negocio compartida** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En desarrollo móvil, la UI declarativa reacciona a un estado inmutable expuesto por el ViewModel/Controller, ejecutando E/S fuera del hilo principal (coroutines/async-await) para mantener 60–120 fps sin bloquear la interfaz.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica ciclo de vida (rotación/background), manejo de estados *loading/error/data* y ausencia de fugas en el hilo UI.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Lógica de negocio compartida** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Lógica de negocio compartida** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Kotlin Multiplatform (KMP), la lógica de dominio, red (`Ktor`) y estado viven en `commonMain`, mientras que las APIs específicas de plataforma se abstraen con `expect`/`actual` o interfaces inyectadas.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica que `commonTest` pase de forma independiente y que las implementaciones Android/iOS respeten el mismo contrato.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Lógica de negocio compartida** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Lógica de negocio compartida** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 0](/curso/kotlin-multiplatform/0) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 2](/curso/kotlin-multiplatform/2).
