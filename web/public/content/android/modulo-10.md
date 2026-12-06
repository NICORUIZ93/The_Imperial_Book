# Módulo 10: Testing en Android

> **Antes de empezar este módulo.** Las pruebas tienen su propia carpeta y su propio tipo de dependencia: `app/src/test` (pruebas locales en la JVM, `testImplementation`, se ejecutan con `./gradlew :app:testDebugUnitTest`) y `app/src/androidTest` (pruebas instrumentadas en el emulador, `androidTestImplementation`, se ejecutan con `./gradlew :app:connectedDebugAndroidTest`). Nada de lo que está en `app/src/main` se ejecuta como prueba: allí `org.junit` ni siquiera está en el classpath. Comprueba que `app/build.gradle.kts` tiene, dentro de `dependencies { }`:
>
> 
>
> Los nombres de las líneas «de la plantilla» pueden variar ligeramente según tu versión de Android Studio; si falta alguna, añádela con el nombre que aparezca en tu `gradle/libs.versions.toml`.

> **De dónde venimos:** En el [Módulo 9: Compose profesional](/curso/android/9) cerraste *Práctica verificable de Compose profesional*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/android/aurora-android` (proyecto **Aplicación del repartidor Android (aurora-android)**) para dar el siguiente paso lógico: **Testing en Android**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/android/aurora-android`.

## Aprende construyendo

### Tema 1: Testing de ViewModels con fakes y runTest · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Escribir tests unitarios locales de un `ViewModel` en `app/src/test` usando un repositorio *fake* en memoria y `runTest` de `kotlinx-coroutines-test`.
- Configurar `Dispatchers.setMain(UnconfinedTestDispatcher())` y `Dispatchers.resetMain()` para ejecutar corrutinas de `viewModelScope` en la JVM sin emulador.
- Explicar por qué los tests con *fakes* son deterministas y órdenes de magnitud más rápidos que probar contra una API real.

> **Problema real:** Si tu única forma de verificar si `TareasViewModelConEstado` maneja bien la carga y los errores es compilar el APK, abrir el emulador y depender de un backend externo, las pruebas tardan minutos y fallan aleatoriamente cada vez que el servidor de pruebas se cae o cambia datos. Los tests locales con *fakes* y `runTest` validan tu lógica en milisegundos dentro de cada build o CI.

> **Modelo mental:** Un test unitario de `ViewModel` coloca tu clase en un laboratorio aislado: reemplazas `Dispatchers.Main` (el hilo de Android que no existe en la JVM) por un `TestDispatcher`, sustituyes la red/base de datos por un *fake* en memoria que responde al instante, ejecutas la acción dentro de `runTest` y verificas el valor final del `StateFlow`.

#### Glosario del tema

- **Fake (`TareaRepositoryFake`)**:
  - **Definición técnica:** Implementación real y simplificada de una interfaz (`TareaRepository`) escrita en Kotlin ordinario que opera en memoria (por ejemplo, con `MutableStateFlow`) y respeta el mismo contrato que la implementación de producción.
  - **En palabras sencillas:** Un doble de acción funcional de tu repositorio que guarda datos en memoria para que el test corra sin internet ni SQLite.
  - **Ejemplo:** `class TareaRepositoryFake(datosIniciales: List<Tarea>) : TareaRepository`.
  - **Error típico:** Hacer que el `ViewModel` dependa directamente de la clase concreta `TareaRepositoryImpl` en lugar de la interfaz `TareaRepository`, imposibilitando inyectar un *fake* en los tests.
- **`runTest`**:
  - **Definición técnica:** Constructor de corrutinas de `kotlinx-coroutines-test` que ejecuta pruebas suspendibles con tiempo virtual (avanza automáticamente llamadas a `delay(...)`) y verifica que no queden corrutinas hijas sin terminar.
  - **En palabras sencillas:** El entorno de pruebas de corrutinas que hace que los `suspend` y los `delay` se ejecuten al instante y de forma determinista.
  - **Ejemplo:** `@Test fun cargaTareasCorrectamente() = runTest { ... }`.
  - **Error típico:** Usar `runBlocking` en lugar de `runTest`, lo que espera en tiempo real cualquier `delay(...)` y puede causar condiciones de carrera con dispatchers virtuales.
- **`Dispatchers.setMain` / `resetMain`**:
  - **Definición técnica:** Funciones de `kotlinx-coroutines-test` que reemplazan temporalmente `Dispatchers.Main` (usado por `viewModelScope`) por un `TestDispatcher` en tests JVM locales y restauran el estado original al finalizar.
  - **En palabras sencillas:** El adaptador que simula el hilo principal de Android durante un test en tu computadora y lo limpia al terminar.
  - **Ejemplo:** `@Before fun usarMainDePrueba() = Dispatchers.setMain(UnconfinedTestDispatcher())` y `@After fun restaurarMain() = Dispatchers.resetMain()`.
  - **Error típico:** Olvidar `Dispatchers.setMain(...)` al testear un `ViewModel` en `src/test`, lo que lanza `IllegalStateException: Module with the Main dispatcher had failed to initialize`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

#### Preparación del módulo en tu carpeta viva

```kotlin
> testImplementation(libs.junit)                         // ya lo trae la plantilla
> testImplementation(libs.kotlinx.coroutines.test)       // catálogo del Módulo 0 (o la línea del Módulo 0, Tema 6)
> androidTestImplementation(platform(libs.androidx.compose.bom))   // ya lo trae la plantilla
> androidTestImplementation(libs.androidx.ui.test.junit4)          // ya lo trae la plantilla
> debugImplementation(libs.androidx.ui.test.manifest)              // ya lo trae la plantilla
>
```

```
┌── Test contra API real ────────────────────┐
│ lento, depende de red, puede fallar por razones  │
│ AJENAS a la lógica bajo prueba (servidor caído)     │
└─────────────────────────────────────────┘
┌── Test con TareaRepositoryFake ────────────┐
│ milisegundos, determinista, solo falla si la        │
│ LÓGICA del ViewModel tiene un bug real                 │
└─────────────────────────────────────────┘
```

```bash
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
mkdir -p app/src/test/kotlin/com/academia/android
```

Crea el archivo `app/src/test/kotlin/com/academia/android/TareasViewModelTest.kt`:

```kotlin
package com.academia.android

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.test.UnconfinedTestDispatcher
import kotlinx.coroutines.test.resetMain
import kotlinx.coroutines.test.runTest
import kotlinx.coroutines.test.setMain
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Before
import org.junit.Test

// Fake del TareaRepository del Módulo 6; Tarea es la @Entity de Room de ese módulo
class TareaRepositoryFake(datosIniciales: List<Tarea>) : TareaRepository {
    override val tareas = MutableStateFlow(datosIniciales)
    override suspend fun sincronizar() {
        // fake en memoria: no hay ninguna API real que sincronizar
    }
}

@OptIn(ExperimentalCoroutinesApi::class)
class TareasViewModelTest {
    // viewModelScope usa Dispatchers.Main, que no existe en la JVM de las pruebas locales
    @Before fun usarMainDePrueba() = Dispatchers.setMain(UnconfinedTestDispatcher())
    @After fun restaurarMain() = Dispatchers.resetMain()

    @Test
    fun cargaTareasCorrectamente() = runTest {
        val repo = TareaRepositoryFake(listOf(Tarea(id = "1", titulo = "Comprar leche", completada = false)))
        // adapta el repositorio del Módulo 6 a la FuenteDeTareas que espera el ViewModel del Módulo 4
        val fuente = object : FuenteDeTareas {
            override suspend fun obtenerTareas() = repo.tareas.first().map { it.titulo }
        }
        val viewModel = TareasViewModelConEstado(fuente)
        viewModel.cargar()
        assertEquals(EstadoUI.Exito(listOf("Comprar leche")), viewModel.estado.value)
    }
}
```

```bash
./gradlew :app:testDebugUnitTest --tests "com.academia.android.TareasViewModelTest"
```

La prueba termina en milisegundos porque `TareaRepositoryFake` responde en memoria, sin red ni base de datos. El
informe de Gradle lo muestra: abre `app/build/reports/tests/testDebugUnitTest/index.html` y mira la columna de
duración de `cargaTareasCorrectamente`.

> **Trampa común:** Usar `UnconfinedTestDispatcher()` cuando necesitas verificar estados intermedios (como comprobar que `estado.value` pasó por `EstadoUI.Cargando` antes de llegar a `EstadoUI.Exito`). `UnconfinedTestDispatcher` ejecuta las corrutinas ansiosamente (*eagerly*) hasta el primer punto de suspensión real; para inspeccionar estados intermedios usa `StandardTestDispatcher()` junto con `advanceUntilIdle()`.

#### Ejercicio verificable 1
Si eliminas las líneas `@Before fun usarMainDePrueba()` y `@After fun restaurarMain()` de `TareasViewModelTest` y ejecutas `./gradlew :app:testDebugUnitTest`, ¿por qué falla la prueba incluso si `TareaRepositoryFake` no usa Android?

<details>
<summary>Ver solución comentada</summary>

Porque `TareasViewModelConEstado.cargar()` lanza su corrutina en `viewModelScope`, el cual usa `Dispatchers.Main.immediate` internamente. En las pruebas unitarias locales (`app/src/test`), el código corre sobre la JVM de escritorio donde no existe el `Looper` principal de Android, por lo que sin `Dispatchers.setMain(...)` falla con `Module with the Main dispatcher had failed to initialize`.

</details>

**Respuesta esperada:** Falla porque `viewModelScope` utiliza `Dispatchers.Main`, el cual no existe en la JVM local de `src/test` a menos que se reemplace con `Dispatchers.setMain(...)`.

</details>

### Tema 2: Compose UI Testing · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Escribir un test instrumentado de Jetpack Compose con `createComposeRule()` para montar un composable aislado y verificar lo que se renderiza en pantalla.
- Explicar qué es el árbol semántico (*Semantics Tree*) y cómo los *finders* (`onNodeWithText`, `onNodeWithTag`) y *assertions* (`assertIsDisplayed`) interactúan con él.
- Diferenciar qué valida un test de `ViewModel` frente a qué valida un test de Compose UI.

> **Problema real:** Un `ViewModel` puede emitir `EstadoUI.Exito(listOf("Comprar leche"))` con un test unitario en verde, pero si un bug en el composable oculta el texto por un `if` invertido, un color idéntico al fondo o un recorte de layout, el usuario verá una pantalla rota. Los tests de Compose UI verifican que el estado realmente se traduzca en elementos visibles e interactivos.

> **Modelo mental:** Compose mantiene en paralelo al árbol visual un **árbol semántico** que describe cada nodo para accesibilidad y testing (texto, etiquetas `testTag`, acciones de clic, estado marcado). `createComposeRule()` monta tu composable en un contenedor mínimo y te permite consultar ese árbol semántico con tres pasos: *Finder* (encontrar nodo) -> *Action* (opcional, tocar/escribir) -> *Assertion* (comprobar).

#### Glosario del tema

- **`createComposeRule()`**:
  - **Definición técnica:** Regla JUnit (`ComposeContentTestRule`) de `androidx.compose.ui.test.junit4` que provee `setContent { ... }` y sincronización automática del reloj de Compose para probar composables aislados sin lanzar la `MainActivity` completa.
  - **En palabras sencillas:** Un escenario vacío de pruebas donde montas un solo botón o tarjeta para comprobar cómo se ve y reacciona.
  - **Ejemplo:** `@get:Rule val composeTestRule = createComposeRule()`.
  - **Error típico:** Escribir `@Rule` en lugar de `@get:Rule` en Kotlin, provocando `ValidationError: The @Rule 'composeTestRule' must be public` porque Kotlin aplica `@Rule` al campo privado en vez del getter.
- **Árbol semántico (*Semantics Tree*)**:
  - **Definición técnica:** Representación paralela a la jerarquía de composición que expone propiedades semánticas (`Text`, `ContentDescription`, `TestTag`, `OnClick`) consumidas tanto por TalkBack como por `ComposeTestRule`.
  - **En palabras sencillas:** La ficha descriptiva de cada elemento en pantalla que leen tanto los lectores de pantalla como tus tests de UI.
  - **Ejemplo:** `composeTestRule.onNodeWithText("Comprar leche").assertIsDisplayed()`.
  - **Error típico:** Buscar textos traducibles que cambian por idioma o formato en tests frágiles cuando el nodo podría identificarse de forma estable con `Modifier.testTag("...")` o recursos string.
- **Sincronización automática de Compose Test**:
  - **Definición técnica:** Mecanismo mediante el cual `ComposeTestRule` espera automáticamente a que terminen recomposiciones pendientes y animaciones antes de evaluar cada *assertion*.
  - **En palabras sencillas:** El test espera solo a que Compose termine de redibujar, sin que tengas que meter `Thread.sleep(1000)`.
  - **Ejemplo:** Tras `performClick()`, `assertIsDisplayed()` espera a que Compose recomponga el nuevo estado antes de comprobar.
  - **Error típico:** Insertar `Thread.sleep(...)` dentro de tests de Compose UI, volviéndolos lentos e inestables (*flaky*) en CI.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```
┌── Test de ViewModel ──────────────────────┐
│ viewModel.estado.value == Exito(datos correctos) │
│ (verifica SOLO el estado interno)                    │
└─────────────────────────────────────────┘
┌── Test de Compose UI ─────────────────────┐
│ onNodeWithText("Comprar leche").assertIsDisplayed() │
│ (verifica lo que el USUARIO efectivamente ve)         │
└─────────────────────────────────────────┘
```

```bash
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
mkdir -p app/src/androidTest/kotlin/com/academia/android
```

Crea el archivo `app/src/androidTest/kotlin/com/academia/android/TarjetaTareaUiTest.kt`:

```kotlin
package com.academia.android

import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import org.junit.Rule
import org.junit.Test

class TarjetaTareaUiTest {
    @get:Rule
    val composeTestRule = createComposeRule()

    @Test
    fun muestraElTituloDeLaTarea() {
        composeTestRule.setContent { TarjetaTarea(titulo = "Comprar leche", completada = false) }
        composeTestRule.onNodeWithText("Comprar leche").assertIsDisplayed()
    }
}
```

```bash
./gradlew :app:connectedDebugAndroidTest -Pandroid.testInstrumentationRunnerArguments.class="com.academia.android.TarjetaTareaUiTest"
```

> **Trampa común:** Olvidar `debugImplementation(libs.androidx.ui.test.manifest)` en `app/build.gradle.kts`. `createComposeRule()` necesita una `ComponentActivity` de prueba registrada en el manifiesto de debug para hospedar `setContent { ... }`; sin esa dependencia, el test falla al arrancar con `ActivityNotFoundException`.

#### Ejercicio verificable 2
En `TarjetaTareaUiTest`, ¿qué diferencia existe entre `onNodeWithText("Comprar leche").assertExists()` y `onNodeWithText("Comprar leche").assertIsDisplayed()` si la tarjeta está fuera de la pantalla (por ejemplo, al final de una `LazyColumn` sin hacer scroll)?

<details>
<summary>Ver solución comentada</summary>

`assertExists()` comprueba únicamente que el nodo existe en el árbol semántico (incluso si está oculto o recortado fuera de los límites visibles), mientras que `assertIsDisplayed()` verifica además que al menos una parte del nodo es efectivamente visible dentro del viewport actual de la pantalla. Si el elemento está fuera de vista, `assertIsDisplayed()` falla aunque `assertExists()` pudiera pasar.

</details>

**Respuesta esperada:** `assertExists()` solo valida que el nodo esté en el árbol semántico, mientras que `assertIsDisplayed()` verifica además que sea visible en pantalla dentro del área mostrada al usuario.

</details>

### Tema 3: Testing end-to-end con Activity real, y fakes vs mocks · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Implementar un test end-to-end (E2E) en Jetpack Compose con `createAndroidComposeRule<MainActivity>()` que recorra un flujo completo entre múltiples pantallas.
- Explicar qué defectos de integración detecta un test E2E (navegación, inyección de dependencias, cableado real) que ni un test de `ViewModel` ni un test de composable aislado detectan.
- Decidir con criterio técnico cuándo escribir un *fake* en Kotlin frente a cuándo usar un *mock*.

> **Problema real:** Puedes tener 100 % de cobertura en los tests de `ViewModel` y en cada pantalla por separado, y aun así romper producción porque el botón `"boton_agregar"` olvidó invocar `navController.navigate(...)` o porque una ruta del `NavHost` está mal cableada. Un test E2E con `createAndroidComposeRule<MainActivity>()` valida que toda la app conectada de punta a punta realmente complete el flujo crítico del usuario.

> **Modelo mental:** Piensa en la pirámide de pruebas de Android: muchos tests unitarios rápidos de `ViewModel` en la base (con *fakes*), tests medianos de Compose UI aislado en el medio (`createComposeRule()`), y unos pocos tests E2E críticos en la cima (`createAndroidComposeRule<MainActivity>()`) que recorren el camino real del usuario de principio a fin.

#### LA ANALOGÍA
**Conceptos clave:** validación de flujos completos de usuario lanzando la Activity real, código Kotlin ordinario frente a proxies generados.

`createAndroidComposeRule<ComponentActivity>()` —a diferencia de `createComposeRule()` del Tema 2, que monta un único composable aislado con `setContent`— lanza la Activity real de la app con su `NavHost` y todas sus pantallas activas, permitiendo que un mismo test navegue de una pantalla a otra exactamente como lo haría un usuario real, usando los mismos finders de Compose (`onNodeWithTag`, `onNodeWithText`) ya vistos en el Tema 2, ahora contra la app completa en vez de un composable suelto. Esta app es 100% Jetpack Compose, sin ninguna View clásica ni layout XML, por lo que Espresso (diseñado para localizar Views por `R.id`) no tiene ningún nodo que encontrar aquí; `ComposeTestRule` es la única herramienta que puede recorrer el árbol semántico de Compose, tanto para un composable aislado (Tema 2) como para la app completa (este Tema). Preferir un fake (código Kotlin ordinario) sobre un mock (un proxy generado dinámicamente por Mockito) es apropiado cuando se quiere una implementación reutilizable con comportamiento consistente; un mock es más conveniente para verificar interacciones puntuales muy específicas.

**Analogía:** un test de Compose UI aislado (Tema 2) es como inspeccionar una única pieza recién fabricada; un test end-to-end con la Activity real es como un inspector de calidad que recorre el proceso completo de fabricación de principio a fin, verificando el producto final tal como llega al cliente. Un fake es como un modelo de práctica funcional reutilizable en múltiples ejercicios; un mock es una simulación puntual configurada para verificar un único gesto específico.

**Diagrama:**

```
┌── Test de ViewModel ──────────────────────────┐  verifica la lógica de estado aislada
├── Test de Compose UI, Tema 2 (setContent) ─────┤  verifica un único composable aislado
└── Test E2E, createAndroidComposeRule (Activity)─┘  verifica el flujo COMPLETO, múltiples pantallas

┌── Fake (código Kotlin ordinario) ──┐  reutilizable, comportamiento consistente
└── Mock (proxy generado, Mockito) ──┘  verificación puntual de interacciones específicas
```

#### REGLA PRÁCTICA
Prefiere un fake por defecto: es código Kotlin reutilizable con comportamiento consistente entre tests. Recurre a un mock solo cuando lo que quieres verificar es una interacción puntual muy específica (que se llamó un método exacto, con esos argumentos exactos, esa cantidad de veces) y no el comportamiento general del colaborador.

#### Glosario del tema

- **`createAndroidComposeRule<MainActivity>()`**:
  - **Definición técnica:** Regla JUnit (`AndroidComposeTestRule`) que inicia la `Activity` real de producción con su grafo de navegación, tema y dependencias, permitiendo interactuar con toda la app mediante el árbol semántico de Compose.
  - **En palabras sencillas:** Arranca tu app de verdad en el emulador y deja que el test pulse botones y navegue entre pantallas igual que un usuario.
  - **Ejemplo:** `@get:Rule val compose = createAndroidComposeRule<MainActivity>()`.
  - **Error típico:** Intentar llamar `compose.setContent { ... }` sobre `createAndroidComposeRule<MainActivity>()` cuando `MainActivity.onCreate` ya llamó a `setContent`, provocando `IllegalStateException: Cannot set content twice`.
- **`Modifier.testTag(...)` y `onNodeWithTag`**:
  - **Definición técnica:** Propiedad semántica de Compose que asigna un identificador estable independiente del texto traducido para localizar nodos en tests con `onNodeWithTag("...")`.
  - **En palabras sencillas:** Una etiqueta interna invisible para el usuario que le dice al test exactamente qué botón o campo tocar.
  - **Ejemplo:** `Button(modifier = Modifier.testTag("boton_guardar"), ...) { ... }` verificado con `compose.onNodeWithTag("boton_guardar").performClick()`.
  - **Error típico:** Abusar de `testTag` cuando el nodo ya tiene un texto o `contentDescription` accesible claro, perdiendo la oportunidad de validar también la accesibilidad en el mismo test.
- **Fake vs. Mock**:
  - **Definición técnica:** Un *fake* es una implementación funcional ligera en memoria que verifica estado/comportamiento; un *mock* es un doble programable (ej. MockK/Mockito) que verifica expectativas de invocación (*behavior verification*).
  - **En palabras sencillas:** El *fake* funciona de verdad en memoria; el *mock* finge respuestas y vigila exactamente qué método llamaste.
  - **Ejemplo:** `TareaRepositoryFake` para tests de `ViewModel` frente a un mock de `AnalyticsTracker` para comprobar que `track("tarea_creada")` se llamó exactamente una vez.
  - **Error típico:** Mockear cada método interno de un repositorio con `every { ... } returns ...` en 20 tests distintos: al refactorizar un detalle interno del repositorio, todos los tests se rompen aunque el comportamiento siga siendo correcto.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```
┌── Test de ViewModel ──────────────────────────┐  verifica la lógica de estado aislada
├── Test de Compose UI, Tema 2 (setContent) ─────┤  verifica un único composable aislado
└── Test E2E, createAndroidComposeRule (Activity)─┘  verifica el flujo COMPLETO, múltiples pantallas

┌── Fake (código Kotlin ordinario) ──┐  reutilizable, comportamiento consistente
└── Mock (proxy generado, Mockito) ──┘  verificación puntual de interacciones específicas
```

```bash
# Este test instrumentado lanza la Activity real y navega la app completa con finders de Compose
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
mkdir -p app/src/androidTest/kotlin/com/academia/android
```

Crea el archivo `app/src/androidTest/kotlin/com/academia/android/FlujoCrearTareaTest.kt`:

```kotlin
package com.academia.android

import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTextInput
import org.junit.Rule
import org.junit.Test

class FlujoCrearTareaTest {
    @get:Rule
    val compose = createAndroidComposeRule<MainActivity>() // lanza la MainActivity de la app, no un composable aislado

    @Test
    fun creaUnaTareaYLaVeEnLaLista() {
        compose.onNodeWithTag("boton_agregar").performClick()
        compose.onNodeWithTag("campo_titulo").performTextInput("Nueva tarea")
        compose.onNodeWithTag("boton_guardar").performClick()
        compose.onNodeWithText("Nueva tarea").assertExists()
    }
}
```

```bash
./gradlew :app:connectedDebugAndroidTest -Pandroid.testInstrumentationRunnerArguments.class="com.academia.android.FlujoCrearTareaTest"
```

> **Trampa común:** Escribir docenas de tests E2E lentos para cada caso borde (validaciones de strings, códigos HTTP 404/500) en lugar de cubrir esos casos con tests unitarios de `ViewModel` y reservar `createAndroidComposeRule<MainActivity>()` para los flujos críticos de punta a punta. Una suite E2E sobredimensionada tarda demasiado y genera falsos negativos en CI.

#### Ejercicio verificable 3
Necesitas verificar dos cosas distintas: (A) que `TareasViewModel` actualiza correctamente su lista al crear y filtrar tareas en 10 escenarios diferentes, y (B) que al crear una tarea se envió exactamente una llamada a `AnalyticsLogger.registrarEvento("tarea_creada")`. ¿En cuál caso elegirías un *fake* y en cuál un *mock*, y por qué?

<details>
<summary>Ver solución comentada</summary>

Para **(A)** conviene un **fake** (`TareaRepositoryFake`) porque ofrece comportamiento real y consistente en memoria reutilizable en los 10 tests, verificando el estado resultante sin acoplarse a llamadas internas. Para **(B)** conviene un **mock** (o *spy*) de `AnalyticsLogger`, porque un servicio de analítica no tiene estado observable que consultar: lo único que necesitas verificar es la interacción puntual de que `registrarEvento("tarea_creada")` se invocó una vez con ese argumento exacto.

</details>

**Respuesta esperada:** Un **fake** para (A) porque modela estado y comportamiento reutilizable sin acoplarse a detalles internos, y un **mock** para (B) porque solo necesitas verificar una interacción puntual (`registrarEvento("tarea_creada")`).

</details>

> **Hacia dónde vamos:** En el [Módulo 11: Performance y UX](/curso/android/11) continuarás dentro de tu misma carpeta viva `~/labs/android/aurora-android` (sin empezar en carpetas desconectadas) para avanzar hacia **Performance, Material 3 y accesibilidad**.
