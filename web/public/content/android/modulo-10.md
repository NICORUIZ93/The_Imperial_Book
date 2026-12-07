# Módulo 10: Testing en Android

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Testing en Android**, comprobando su comportamiento con pruebas reproducibles.

**Antes de empezar este módulo.** Las pruebas tienen su propia carpeta y su propio tipo de dependencia: `app/src/test` (pruebas locales en la JVM, `testImplementation`, se ejecutan con `./gradlew :app:testDebugUnitTest`) y `app/src/androidTest` (pruebas instrumentadas en el emulador, `androidTestImplementation`, se ejecutan con `./gradlew :app:connectedDebugAndroidTest`). Nada de lo que está en `app/src/main` se ejecuta como prueba: allí `org.junit` ni siquiera está en el classpath. Comprueba que `app/build.gradle.kts` tiene, dentro de `dependencies { }`:

Los nombres de las líneas «de la plantilla» pueden variar ligeramente según tu versión de Android Studio; si falta alguna, añádela con el nombre que aparezca en tu `gradle/libs.versions.toml`.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Testing de ViewModels con fakes y runTest**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Testing en Android**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Una aplicación Android responde a eventos del sistema con un **ciclo de vida estricto** (`onCreate`, `onStart`, `onResume`, `onPause`, `onStop`, `onDestroy`) donde el sistema operativo puede destruir y recrear pantallas ante rotaciones o falta de memoria. Separar la UI (Compose/Activity) del estado persistente (`ViewModel` + `StateFlow`) y ejecutar I/O fuera del hilo `Main` garantiza fluidez y estabilidad. En este módulo aplicas exactamente ese principio al trabajar con **Testing en Android**.

**Ficha conceptual (las 5 preguntas clave para Testing en Android):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Testing en Android** dentro de `android`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Testing en Android** en proyectos de android. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `android`. |
| **Por qué se aplica aquí** | Porque dominar **Testing en Android** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Testing en Android**. |


### Tema 1: Testing de ViewModels con fakes y runTest · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Escribir tests unitarios locales de un `ViewModel` en `app/src/test` usando un repositorio *fake* en memoria y `runTest` de `kotlinx-coroutines-test`.
- Configurar `Dispatchers.setMain(UnconfinedTestDispatcher())` y `Dispatchers.resetMain()` para ejecutar corrutinas de `viewModelScope` en la JVM sin emulador.
- Explicar por qué los tests con *fakes* son deterministas y órdenes de magnitud más rápidos que probar contra una API real.

**Problema real:** Si tu única forma de verificar si `TareasViewModelConEstado` maneja bien la carga y los errores es compilar el APK, abrir el emulador y depender de un backend externo, las pruebas tardan minutos y fallan aleatoriamente cada vez que el servidor de pruebas se cae o cambia datos. Los tests locales con *fakes* y `runTest` validan tu lógica en milisegundos dentro de cada build o CI.

**Modelo mental:** Un test unitario de `ViewModel` coloca tu clase en un laboratorio aislado: reemplazas `Dispatchers.Main` (el hilo de Android que no existe en la JVM) por un `TestDispatcher`, sustituyes la red/base de datos por un *fake* en memoria que responde al instante, ejecutas la acción dentro de `runTest` y verificas el valor final del `StateFlow`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Problema real:** Un `ViewModel` puede emitir `EstadoUI.Exito(listOf("Comprar leche"))` con un test unitario en verde, pero si un bug en el composable oculta el texto por un `if` invertido, un color idéntico al fondo o un recorte de layout, el usuario verá una pantalla rota. Los tests de Compose UI verifican que el estado realmente se traduzca en elementos visibles e interactivos.

**Modelo mental:** Compose mantiene en paralelo al árbol visual un **árbol semántico** que describe cada nodo para accesibilidad y testing (texto, etiquetas `testTag`, acciones de clic, estado marcado). `createComposeRule()` monta tu composable en un contenedor mínimo y te permite consultar ese árbol semántico con tres pasos: *Finder* (encontrar nodo) -> *Action* (opcional, tocar/escribir) -> *Assertion* (comprobar).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Problema real:** Puedes tener 100 % de cobertura en los tests de `ViewModel` y en cada pantalla por separado, y aun así romper producción porque el botón `"boton_agregar"` olvidó invocar `navController.navigate(...)` o porque una ruta del `NavHost` está mal cableada. Un test E2E con `createAndroidComposeRule<MainActivity>()` valida que toda la app conectada de punta a punta realmente complete el flujo crítico del usuario.

**Modelo mental:** Piensa en la pirámide de pruebas de Android: muchos tests unitarios rápidos de `ViewModel` en la base (con *fakes*), tests medianos de Compose UI aislado en el medio (`createComposeRule()`), y unos pocos tests E2E críticos en la cima (`createAndroidComposeRule<MainActivity>()`) que recorren el camino real del usuario de principio a fin.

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

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Trampa común:** Escribir docenas de tests E2E lentos para cada caso borde (validaciones de strings, códigos HTTP 404/500) en lugar de cubrir esos casos con tests unitarios de `ViewModel` y reservar `createAndroidComposeRule<MainActivity>()` para los flujos críticos de punta a punta. Una suite E2E sobredimensionada tarda demasiado y genera falsos negativos en CI.

#### Ejercicio verificable 3
Necesitas verificar dos cosas distintas: (A) que `TareasViewModel` actualiza correctamente su lista al crear y filtrar tareas en 10 escenarios diferentes, y (B) que al crear una tarea se envió exactamente una llamada a `AnalyticsLogger.registrarEvento("tarea_creada")`. ¿En cuál caso elegirías un *fake* y en cuál un *mock*, y por qué?

<details>
<summary>Ver solución comentada</summary>

Para **(A)** conviene un **fake** (`TareaRepositoryFake`) porque ofrece comportamiento real y consistente en memoria reutilizable en los 10 tests, verificando el estado resultante sin acoplarse a llamadas internas. Para **(B)** conviene un **mock** (o *spy*) de `AnalyticsLogger`, porque un servicio de analítica no tiene estado observable que consultar: lo único que necesitas verificar es la interacción puntual de que `registrarEvento("tarea_creada")` se invocó una vez con ese argumento exacto.

</details>

**Respuesta esperada:** Un **fake** para (A) porque modela estado y comportamiento reutilizable sin acoplarse a detalles internos, y un **mock** para (B) porque solo necesitas verificar una interacción puntual (`registrarEvento("tarea_creada")`).

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Testing de ViewModels con fakes y runTest**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Testing en Android** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Una petición de red o consulta Room se ejecuta en el hilo principal (`Main`), congelando la UI y disparando un `NetworkOnMainThreadException` o ANR.

#### Procedimiento recomendado antes de programar (Testing en Android)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Testing en Android** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Testing en Android** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Testing en Android** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Testing en Android** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Android moderno (Jetpack Compose + ViewModel), la UI observa un estado inmutable (`StateFlow`), las operaciones asíncronas corren en coroutines (`viewModelScope`) fuera del hilo principal y los eventos de UI suben unidireccionalmente.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica en unit test (`runTest`) o Compose UI Test que el estado inicial, transiciones y ciclo de vida (rotación) respondan sin fugas.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Testing en Android** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Testing en Android** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 9](/curso/android/9) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 11](/curso/android/11).
