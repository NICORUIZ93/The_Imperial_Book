# Módulo 2: Navegación con Navigation Compose

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Navegación con Navigation Compose**, comprobando su comportamiento con pruebas reproducibles.

**Antes de empezar este módulo.** Con el catálogo del Módulo 0 (Tema 3), añade en `app/build.gradle.kts`, dentro de `dependencies { }`, `implementation(libs.androidx.navigation.compose)` y `implementation(libs.kotlinx.serialization.json)`; dentro de `plugins { }`, `alias(libs.plugins.kotlin.serialization)`; y en el `build.gradle.kts` de la raíz, `alias(libs.plugins.kotlin.serialization) apply false`. Pulsa **Sync Now**. Sin `navigation-compose`, `import androidx.navigation.compose.NavHost` no compila; el plugin de serialización hace falta para las rutas tipadas con `@Serializable`.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **NavHost y NavController**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Navegación con Navigation Compose**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Una aplicación Android responde a eventos del sistema con un **ciclo de vida estricto** (`onCreate`, `onStart`, `onResume`, `onPause`, `onStop`, `onDestroy`) donde el sistema operativo puede destruir y recrear pantallas ante rotaciones o falta de memoria. Separar la UI (Compose/Activity) del estado persistente (`ViewModel` + `StateFlow`) y ejecutar I/O fuera del hilo `Main` garantiza fluidez y estabilidad. En este módulo aplicas exactamente ese principio al trabajar con **Navegación con Navigation Compose**.

**Ficha conceptual (las 5 preguntas clave para Navegación con Navigation Compose):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Navegación con Navigation Compose** dentro de `android`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Navegación con Navigation Compose** en proyectos de android. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `android`. |
| **Por qué se aplica aquí** | Porque dominar **Navegación con Navigation Compose** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Navegación con Navigation Compose**. |


### Tema 1: NavHost y NavController · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Declarar un grafo de navegación centralizado con `NavHost` y destinos `composable(...)` en Jetpack Compose.
- Explicar cómo `NavController` administra automáticamente el back stack al navegar hacia adelante y al pulsar el botón o gesto de retroceso del sistema.
- Desacoplar las pantallas individuales de `NavController` pasando lambdas de navegación (`onTareaClick`) en lugar de inyectar el controlador en cada composable.

**Problema real:** Cuando una app Android crece de una pantalla a cinco, manejar manualmente un `var pantallaActual by remember { mutableStateOf(...) }` rompe el botón atrás del sistema, no preserva estado por destino y complica el testing. `NavHost` + `NavController` resuelven el enrutamiento y la pila de historial de forma declarativa y alineada con el ciclo de vida de Android.

**Modelo mental:** Piensa en `NavHost` como el mapa de carreteras fijo que defines una sola vez en la raíz de tu UI, y en `NavController` como el GPS que mantiene una pila LIFO (el back stack) de las pantallas visitadas. Cada `navigate(...)` apila un nuevo destino encima; cada `popBackStack()` (o gesto atrás) retira el destino superior y restaura el anterior.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
┌── NavHost (grafo declarado una vez) ──────────┐
│  "lista"        → ListaTareasScreen              │
│  "detalle/{id}" → DetalleTareaScreen                │
└──────────┬─────────────────────────────┘
           │ navController.navigate("detalle/42")
           ▼
┌── back stack gestionado automáticamente ──────┐
│  [lista, detalle/42]  ← "atrás" del sistema pop-ea  │
└───────────────────────────────────────┘
```

```bash
# compila con Gradle el archivo Kotlin generado a continuación
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
mkdir -p app/src/main/kotlin/com/academia/android
```

Crea el archivo `app/src/main/kotlin/com/academia/android/GrafoNavegacion.kt`:

```kotlin
package com.academia.android

import androidx.compose.runtime.Composable
import androidx.navigation.NavHostController
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController

@Composable
fun GrafoNavegacion(navController: NavHostController = rememberNavController()) {
    NavHost(navController, startDestination = "lista") {
        composable("lista") {
            ListaTareasScreen(onTareaClick = { id -> navController.navigate("detalle/$id") })
        }
        composable("detalle/{id}") { backStackEntry ->
            val id = backStackEntry.arguments?.getString("id")
            DetalleTareaScreen(id)
        }
    }
}
```

```bash
./gradlew :app:compileDebugKotlin
```

> **Trampa común:** Llamar `rememberNavController()` dentro de un composable hijo en vez de elevarlo al nivel donde vive el `NavHost` (o pasarlo por parámetro), o crear múltiples instancias de `NavController` en la misma jerarquía. Cada `rememberNavController()` crea un back stack independiente que ignora las rutas del otro.

#### Ejercicio verificable 1
Si el usuario está en `"lista"`, toca la tarea `"42"` y luego toca un botón "Volver" dentro de `DetalleTareaScreen` que ejecuta `navController.navigate("lista")` en lugar de `navController.popBackStack()`, ¿qué contiene el back stack y qué ocurre al pulsar el botón físico/gesto "atrás" del sistema?

<details>
<summary>Ver solución comentada</summary>

El back stack queda con tres entradas: `["lista", "detalle/42", "lista"]`. Al pulsar "atrás", en lugar de salir de la app, el usuario vuelve inesperadamente a `"detalle/42"` porque `"lista"` se apiló de nuevo encima en vez de desapilar el detalle. Para regresar a la pantalla anterior siempre se debe usar `navController.popBackStack()` (o `navigateUp()`).

</details>

**Respuesta esperada:** El back stack acumula `["lista", "detalle/42", "lista"]` y pulsar "atrás" regresa a `"detalle/42"` en lugar de cerrar la app; la acción correcta para volver es `navController.popBackStack()`.

</details>

### Tema 2: Argumentos tipados y deep links · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Declarar argumentos de navegación con tipo explícito (`navArgument` y rutas tipadas `@Serializable` de Navigation Compose 2.8+) evitando conversiones manuales propensas a fallos.
- Configurar `navDeepLink` y el `<intent-filter>` correspondiente en `AndroidManifest.xml` para abrir una pantalla interna desde una URI externa.
- Verificar la resolución de un deep link directamente en el emulador mediante `adb shell am start`.

**Problema real:** En apps reales los usuarios llegan a un detalle concreto desde notificaciones push, correos o enlaces compartidos (`miapp://tarea/42`), y pasar datos entre pantallas concatenando strings (`"detalle/$id"`) provoca errores silenciosos en producción si un argumento falta, viene con caracteres reservados o cambia de tipo. Las rutas tipadas y los deep links declarativos eliminan ambos riesgos.

**Modelo mental:** Una ruta con argumentos funciona como la firma de una función HTTP: declara qué parámetros necesita y de qué tipo son. Un deep link es simplemente un alias externo (`scheme://host/path`) que el sistema operativo entrega a tu `Activity` mediante un `Intent` y que `NavHost` traduce automáticamente al destino interno y sus argumentos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
┌── Sin tipo declarado ──────────────┐   ┌── Con navArgument tipado ────────────┐
│ "detalle/{id}" (string genérico)       │   │ navArgument("id") { type = StringType }   │
│ conversión manual, riesgo de error       │ ≠ │ validación y extracción automática          │
└─────────────────────────────┘   └───────────────────────────────────┘

┌── URI externa ────────────┐        ┌── Ruta interna ya declarada ────┐
│ miapp://tarea/42               │  ──▶  │ "detalle/{id}"  (id = "42")            │
└───────────────────────┘        └──────────────────────────┘
```

```bash
# compila con Gradle el archivo Kotlin generado a continuación
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
mkdir -p app/src/main/kotlin/com/academia/android
```

Crea el archivo `app/src/main/kotlin/com/academia/android/RutaDetalleTarea.kt`:

```kotlin
package com.academia.android

import androidx.navigation.NavGraphBuilder
import androidx.navigation.NavType
import androidx.navigation.navArgument
import androidx.navigation.navDeepLink
import androidx.navigation.compose.composable

// composable(...) es una extensión de NavGraphBuilder: solo existe dentro del grafo
fun NavGraphBuilder.rutaDetalleConArgumentoYDeepLink() {
    composable(
        "detalle/{id}",
        arguments = listOf(navArgument("id") { type = NavType.StringType }),
        deepLinks = listOf(navDeepLink { uriPattern = "miapp://tarea/{id}" })
    ) { /* renderiza DetalleTareaScreen con el id ya resuelto */ }
}
```

```bash
./gradlew :app:compileDebugKotlin
```

```xml
<intent-filter>
    <action android:name="android.intent.action.VIEW" />
    <category android:name="android.intent.category.DEFAULT" />
    <category android:name="android.intent.category.BROWSABLE" />
    <data android:scheme="miapp" android:host="tarea" />
</intent-filter>
```

```bash
adb shell am start -W -a android.intent.action.VIEW -d "miapp://tarea/42" com.academia.android
```

```kotlin
import androidx.navigation.NavGraphBuilder
import androidx.navigation.compose.composable
import androidx.navigation.toRoute
import kotlinx.serialization.Serializable

@Serializable data class DetalleTarea(val id: String)

fun NavGraphBuilder.rutaDetalleTipada() {
    composable<DetalleTarea> { entrada ->
        val destino: DetalleTarea = entrada.toRoute()
        // renderiza DetalleTareaScreen(destino.id)
    }
}
// navegar: navController.navigate(DetalleTarea(id = "42"))
```

> **Trampa común:** Pasar el modelo completo (`Tarea` con descripción larga, fechas o listas) dentro de la ruta de navegación en lugar de pasar únicamente el identificador (`id`). Navigation serializa los argumentos en un `Bundle`/URI con límite de tamaño y además mostrarías datos potencialmente desactualizados frente a tu fuente de verdad (Room o repositorio).

#### Ejercicio verificable 2
Si configuras `navDeepLink { uriPattern = "miapp://tarea/{id}" }` en `RutaDetalleTarea.kt` y ejecutas `adb shell am start -W -a android.intent.action.VIEW -d "miapp://tarea/42" com.academia.android`, pero olvidaste añadir el `<intent-filter>` en `AndroidManifest.xml`, ¿qué sucede al lanzar el comando?

<details>
<summary>Ver solución comentada</summary>

Android no encuentra ninguna `Activity` en el paquete `com.academia.android` registrada para manejar la acción `ACTION_VIEW` con el esquema `miapp` y host `tarea`. El comando `adb` falla con `Error: Activity not started, unable to resolve Intent`. Navigation Compose solo procesa el `Intent` después de que el sistema operativo decide abrir tu `Activity`, por lo que el `<intent-filter>` en el manifest es obligatorio.

</details>

**Respuesta esperada:** El sistema no puede resolver el `Intent` (`unable to resolve Intent`) porque sin el `<intent-filter>` en `AndroidManifest.xml` Android no sabe que tu `Activity` acepta URIs `miapp://tarea/...`.

</details>

### Tema 3: Navegación anidada con stacks independientes · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Estructurar una app con `Scaffold` y `NavigationBar` (Material 3) conectada a un `NavHost` con secciones principales.
- Configurar `popUpTo`, `saveState`, `restoreState` y `launchSingleTop` para que cada pestaña preserve su propio historial de navegación independiente.
- Distinguir cuándo usar grafos anidados (`navigation(...)`) frente a destinos planos para agrupar flujos multipantalla dentro de una pestaña.

**Problema real:** Si un usuario navega tres niveles dentro de la pestaña "Tareas" (`Lista -> Detalle -> Edición`), cambia a "Perfil" para consultar un dato y regresa a "Tareas", espera encontrar exactamente la pantalla de edición donde la dejó —no volver al inicio ni apilar copias duplicadas de cada pestaña en el back stack.

**Modelo mental:** En una barra inferior con múltiples stacks, el destino inicial actúa como ancla común. Al cambiar de pestaña haces `popUpTo(startDestination) { saveState = true }` (guardas la pila actual de la pestaña saliente como una instantánea), activas `launchSingleTop = true` (evitas duplicar la pestaña si la vuelves a tocar) y `restoreState = true` (restauras la pila que tenía guardada la pestaña entrante).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
┌── Bottom Nav ─────────────────────────────────┐
│ ├── Inicio  → stack propio: [Inicio]                │
│ ├── Tareas  → stack propio: [Lista → Detalle → Edición] │
│ └── Perfil  → stack propio: [Perfil]                    │
│                                                              │
│ Cambiar de pestaña NO resetea el stack de la anterior.        │
└───────────────────────────────────────────┘
```

```bash
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
mkdir -p app/src/main/kotlin/com/academia/android
```

Crea el archivo `app/src/main/kotlin/com/academia/android/NavegacionInferior.kt`:

```kotlin
package com.academia.android

import androidx.compose.foundation.layout.padding
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.runtime.Composable
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController

data class SeccionPrincipal(val ruta: String)

@Composable
fun AppConNavegacionInferior(secciones: List<SeccionPrincipal>) {
    val navController = rememberNavController()
    Scaffold(bottomBar = {
        NavigationBar {
            secciones.forEach { seccion ->
                NavigationBarItem(
                    selected = false,
                    onClick = { navController.navigate(seccion.ruta) },
                    icon = { },
                )
            }
        }
    }) { padding ->
        NavHost(navController, startDestination = "inicio", androidx.compose.ui.Modifier.padding(padding)) {
            composable("inicio") { }
        }
    }
}
```

```bash
./gradlew :app:compileDebugKotlin
```

**Trampa común:** Dejar `onClick = { navController.navigate(seccion.ruta) }` sin `popUpTo` + `saveState` + `restoreState` + `launchSingleTop` y sin calcular `selected` a partir de `currentBackStackEntryAsState()?.destination?.hierarchy`. El resultado compila, pero cada toque en la barra inferior apila destinos repetidos y pierde el estado al cambiar de pestaña.

#### Ejercicio verificable 3
En `AppConNavegacionInferior`, si el usuario alterna entre "Inicio" y "Tareas" 6 veces usando `navController.navigate(seccion.ruta)` sin `NavOptions`, ¿qué problema ocurre al pulsar el botón atrás y qué tres opciones de `NavOptions` lo resuelven?

<details>
<summary>Ver solución comentada</summary>

Sin `NavOptions`, cada clic añade una nueva entrada al back stack (`[inicio, tareas, inicio, tareas, ...]`), obligando al usuario a pulsar "atrás" 6 veces para salir y perdiendo cualquier pantalla anidada al cambiar de pestaña. La solución estándar de Material 3 + Navigation Compose es configurar `popUpTo(navController.graph.findStartDestination().id) { saveState = true }`, `launchSingleTop = true` y `restoreState = true`.

</details>

**Respuesta esperada:** El back stack acumula entradas duplicadas en cada cambio de pestaña; se resuelve usando `popUpTo(...){ saveState = true }`, `launchSingleTop = true` y `restoreState = true`.

</details>

### Tema 4: Predictive Back — gesto del sistema con preview animado · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Habilitar el gesto predictivo del sistema en `AndroidManifest.xml` con `android:enableOnBackInvokedCallback="true"` y entender su impacto en Android 13+.
- Usar `PredictiveBackHandler` en Jetpack Compose para recolectar `Flow<BackEventCompat>` y animar una previsualización honesta durante el gesto de retroceso.
- Distinguir cuándo mantener deshabilitado el handler para delegar la animación estándar al sistema frente a cuándo interceptar el gesto (por ejemplo, cambios sin guardar en un formulario).

**Problema real:** Desde Android 14/15, los usuarios deslizan desde el borde esperando ver un adelanto animado de la pantalla anterior antes de soltar el dedo. Si tu pantalla usa un `BackHandler` clásico que bloquea el retroceso con un diálogo de confirmación, el sistema o no muestra ninguna previsualización o promete una transición que luego se cancela abruptamente, generando una experiencia confusa.

**Modelo mental:** En Predictive Back el retroceso deja de ser un evento instantáneo ("se pulsó atrás") y pasa a ser un flujo continuo de tres fases: *progreso* (`BackEventCompat.progress` de `0f` a `1f` mientras el dedo se mueve), *compromiso* (el usuario suelta confirmando el gesto) o *cancelación* (`CancellationException` si el usuario devuelve el dedo al borde).

#### LA ANALOGÍA
**Conceptos clave:** Predictive Back, `PredictiveBackHandler`, `BackEventCompat`, `enableOnBackInvokedCallback`, previsualización progresiva del gesto.

`BackHandler` (el callback simple) se ejecuta solo al COMPLETAR el gesto de retroceso, sin participar de la fase de previsualización; `PredictiveBackHandler` expone un `Flow<BackEventCompat>` que permite observar el progreso del gesto mientras el dedo todavía se desliza, decidiendo en tiempo real si mostrar la preview normal del sistema o reaccionar distinto cuando el gesto se completa.

**Analogía:** un semáforo en cuenta regresiva que muestra cuánto falta para cruzar es como la previsualización predictiva: informa progresivamente lo que está por pasar, y esa información debe ser honesta con el resultado final — lo contrario de una luz que simplemente cambia a rojo sin ningún aviso.

**Diagrama:**

```mermaid
sequenceDiagram
  participant U as Usuario (gesto)
  participant S as Sistema Android
  participant A as App
  U->>S: desliza desde el borde
  S->>A: Flow BackEventCompat (progreso)
  A->>S: anima transición propia
  U->>S: completa el gesto
  S->>A: decide: diálogo o navegar
```

#### CÓMO FUNCIONA
1. En `AndroidManifest.xml` (dentro de `<application>` o `<activity>`) declaras `android:enableOnBackInvokedCallback="true"` para que Android 13+ active las animaciones predictivas del sistema.
2. En el composable que necesita reaccionar al gesto (por ejemplo, un editor con borrador sin guardar), registras `PredictiveBackHandler(enabled = hayCambiosSinGuardar)`.
3. Dentro de la lambda suspendible recibes `progress: Flow<BackEventCompat>`. Mientras el usuario desliza, recolectas `progress.collect { evento -> progresoGesto = evento.progress }` para escalar, desplazar o atenuar la pantalla en tiempo real.
4. Si el usuario completa el gesto, el `collect` termina normalmente y ejecutas la acción final (abrir el diálogo de confirmación o cerrar); si el usuario cancela deslizando de vuelta al borde, Compose lanza `CancellationException`, momento en el que restauras `progresoGesto = 0f` dentro del bloque `catch`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Objetivo observable
Al finalizar podrás usar `PredictiveBackHandler` para que el gesto de retroceso del sistema (swipe predictivo) muestre una previsualización coherente con lo que realmente va a pasar, en vez de prometer una navegación que luego se interrumpe con un diálogo inesperado.

**Conocimiento previo:** Temas 1 y 3 de este módulo.

#### Implementación paso a paso

Activa el soporte en `app/src/main/AndroidManifest.xml` dentro de `<application>`:

```xml
<application
    android:enableOnBackInvokedCallback="true"
    ... >
```

Usa `PredictiveBackHandler` únicamente cuando realmente necesites interceptar el gesto (por ejemplo, `hayCambiosSinGuardar == true`):

```kotlin
package com.academia.android

import androidx.activity.compose.PredictiveBackHandler
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import kotlinx.coroutines.CancellationException

@Composable
fun EditorConRetrocesoPredictivo(hayCambiosSinGuardar: Boolean) {
    var progreso by remember { mutableFloatStateOf(0f) }
    var mostrarDialogoDescartar by remember { mutableStateOf(false) }

    PredictiveBackHandler(enabled = hayCambiosSinGuardar) { progress ->
        try {
            progress.collect { evento ->
                progreso = evento.progress
            }
            mostrarDialogoDescartar = true
        } catch (_: CancellationException) {
            progreso = 0f
        }
    }
}
```

**Trampa común:** Tragar `CancellationException` sin restaurar el estado visual (`progreso = 0f`) o mantener `PredictiveBackHandler(enabled = true)` siempre activo. Si no lo desactivas cuando `hayCambiosSinGuardar` es `false`, bloqueas la animación nativa del sistema y el usuario pierde la previsualización estándar entre pantallas.

#### Ejercicio verificable 4
En `EditorConRetrocesoPredictivo`, el usuario tiene cambios sin guardar, desliza el dedo hasta la mitad de la pantalla (`progress = 0.5f`) y luego decide no salir y devuelve el dedo al borde. ¿Qué bloque de código se ejecuta y qué valor debe tener `progreso` al finalizar?

<details>
<summary>Ver solución comentada</summary>

Al cancelar el gesto sin completarlo, el sistema cancela la corrutina del `PredictiveBackHandler`, lanzando una `CancellationException` dentro de `progress.collect { ... }`. Por eso el código entra en el bloque `catch (_: CancellationException)` y restablece `progreso = 0f` sin abrir `mostrarDialogoDescartar`.

</details>

**Respuesta esperada:** Se lanza `CancellationException`, se ejecuta el bloque `catch`, `progreso` vuelve a `0f` y `mostrarDialogoDescartar` permanece en `false`.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **NavHost y NavController**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Navegación con Navigation Compose** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un `Fragment` observa un `Flow` sin `repeatOnLifecycle(Lifecycle.State.STARTED)` y sigue consumiendo eventos con la vista destruida.

#### Procedimiento recomendado antes de programar (Navegación con Navigation Compose)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Navegación con Navigation Compose** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Navegación con Navigation Compose** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Navegación con Navigation Compose** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Navegación con Navigation Compose** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Navegación con Navigation Compose** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Navegación con Navigation Compose** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 1](/curso/android/1) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 3](/curso/android/3).
