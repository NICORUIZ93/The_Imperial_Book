# Módulo 2: Navegación con Navigation Compose

> **Antes de empezar este módulo.** Con el catálogo del Módulo 0 (Tema 3), añade en `app/build.gradle.kts`, dentro de `dependencies { }`, `implementation(libs.androidx.navigation.compose)` y `implementation(libs.kotlinx.serialization.json)`; dentro de `plugins { }`, `alias(libs.plugins.kotlin.serialization)`; y en el `build.gradle.kts` de la raíz, `alias(libs.plugins.kotlin.serialization) apply false`. Pulsa **Sync Now**. Sin `navigation-compose`, `import androidx.navigation.compose.NavHost` no compila; el plugin de serialización hace falta para las rutas tipadas con `@Serializable`.

> **De dónde venimos:** En el [Módulo 1: Jetpack Compose](/curso/android/1) cerraste *Práctica verificable de Jetpack Compose*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/android/aurora-android` (proyecto **Aplicación del repartidor Android (aurora-android)**) para dar el siguiente paso lógico: **Navegación con Navigation Compose**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/android/aurora-android`.

## Aprende construyendo

### Tema 1: NavHost y NavController · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Declarar un grafo de navegación centralizado con `NavHost` y destinos `composable(...)` en Jetpack Compose.
- Explicar cómo `NavController` administra automáticamente el back stack al navegar hacia adelante y al pulsar el botón o gesto de retroceso del sistema.
- Desacoplar las pantallas individuales de `NavController` pasando lambdas de navegación (`onTareaClick`) en lugar de inyectar el controlador en cada composable.

> **Problema real:** Cuando una app Android crece de una pantalla a cinco, manejar manualmente un `var pantallaActual by remember { mutableStateOf(...) }` rompe el botón atrás del sistema, no preserva estado por destino y complica el testing. `NavHost` + `NavController` resuelven el enrutamiento y la pila de historial de forma declarativa y alineada con el ciclo de vida de Android.

> **Modelo mental:** Piensa en `NavHost` como el mapa de carreteras fijo que defines una sola vez en la raíz de tu UI, y en `NavController` como el GPS que mantiene una pila LIFO (el back stack) de las pantallas visitadas. Cada `navigate(...)` apila un nuevo destino encima; cada `popBackStack()` (o gesto atrás) retira el destino superior y restaura el anterior.

#### Glosario del tema

- **`NavHost`**:
  - **Definición técnica:** Composable contenedor que vincula un `NavHostController` con un grafo de destinos (`NavGraph`) y renderiza el destino activo en la cima del back stack.
  - **En palabras sencillas:** Es el escenario donde se intercambian tus pantallas según la ruta activa.
  - **Ejemplo:** `NavHost(navController, startDestination = "lista") { composable("lista") { ... } }`.
  - **Error típico:** Declarar un `NavHost` nuevo dentro de cada pantalla hija en vez de un único grafo raíz (o grafos anidados declarados con `navigation(...)`), provocando back stacks desconectados.
- **`NavController` / `NavHostController`**:
  - **Definición técnica:** Objeto con estado creado mediante `rememberNavController()` que coordina la pila de entradas (`NavBackStackEntry`), los argumentos y el ciclo de vida de cada destino.
  - **En palabras sencillas:** Es el control remoto que sabe en qué pantalla estás, qué pantallas hay detrás y cómo moverte entre ellas.
  - **Ejemplo:** `val navController = rememberNavController(); navController.navigate("detalle/42")`.
  - **Error típico:** Pasar `navController` directamente a composables de hoja (`ListaTareasScreen(navController)`), lo que acopla la UI a Navigation y dificulta previews y tests unitarios.
- **Back stack (`NavBackStackEntry`)**:
  - **Definición técnica:** Pila ordenada de entradas de destino gestionada por `NavController`; cada entrada posee su propio `LifecycleOwner`, `ViewModelStoreOwner` y `SavedStateRegistryOwner`.
  - **En palabras sencillas:** Es el historial de pantallas abiertas que se va vaciando una a una cuando el usuario pulsa "atrás".
  - **Ejemplo:** `[lista, detalle/42]` tras navegar desde la lista a la tarea 42.
  - **Error típico:** Llamar `navController.navigate("lista")` para volver atrás en lugar de `navController.popBackStack()`, creando ciclos infinitos `[lista, detalle/42, lista, ...]`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Problema real:** En apps reales los usuarios llegan a un detalle concreto desde notificaciones push, correos o enlaces compartidos (`miapp://tarea/42`), y pasar datos entre pantallas concatenando strings (`"detalle/$id"`) provoca errores silenciosos en producción si un argumento falta, viene con caracteres reservados o cambia de tipo. Las rutas tipadas y los deep links declarativos eliminan ambos riesgos.

> **Modelo mental:** Una ruta con argumentos funciona como la firma de una función HTTP: declara qué parámetros necesita y de qué tipo son. Un deep link es simplemente un alias externo (`scheme://host/path`) que el sistema operativo entrega a tu `Activity` mediante un `Intent` y que `NavHost` traduce automáticamente al destino interno y sus argumentos.

#### Glosario del tema

- **Ruta tipada (`@Serializable`)**:
  - **Definición técnica:** Clase o `object` anotado con `kotlinx.serialization.Serializable` usado como clave de destino en `composable<T>` y recuperado con `backStackEntry.toRoute<T>()`.
  - **En palabras sencillas:** Un contrato en Kotlin que garantiza en compilación que pasas los argumentos correctos al navegar.
  - **Ejemplo:** `@Serializable data class DetalleTarea(val id: String)` + `navController.navigate(DetalleTarea(id = "42"))`.
  - **Error típico:** Olvidar aplicar el plugin `kotlin.serialization` en Gradle o intentar pasar objetos complejos pesados (como listas enteras o bitmaps) como argumento de navegación en lugar de solo el `id`.
- **Deep link (`navDeepLink`)**:
  - **Definición técnica:** Patrón de URI registrado en un destino del `NavGraph` que permite a Android y a `NavController` enrutar un `Intent.ACTION_VIEW` directo a una pantalla interna, construyendo el back stack sintético si hace falta.
  - **En palabras sencillas:** Un atajo directo desde fuera de la app (navegador, notificación, `adb`) hacia una pantalla específica dentro de tu app.
  - **Ejemplo:** `navDeepLink { uriPattern = "miapp://tarea/{id}" }` emparejado con `<data android:scheme="miapp" android:host="tarea" />` en el manifest.
  - **Error típico:** Declarar `navDeepLink` en Kotlin pero olvidar el `<intent-filter>` en `AndroidManifest.xml` (o no incluir `CATEGORY_BROWSABLE`), provocando que el sistema nunca abra la app al disparar la URI.
- **`NavType`**:
  - **Definición técnica:** Descriptor de tipo de Navigation (`NavType.StringType`, `NavType.IntType`, etc.) que valida, serializa y deserializa argumentos en rutas basadas en strings.
  - **En palabras sencillas:** La etiqueta que le dice a Navigation si `{id}` debe interpretarse como texto, entero o booleano.
  - **Ejemplo:** `navArgument("id") { type = NavType.StringType }`.
  - **Error típico:** Declarar `NavType.IntType` en `navArgument` y luego leerlo con `arguments?.getString("id")`, lo que devuelve `null` en tiempo de ejecución.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Problema real:** Si un usuario navega tres niveles dentro de la pestaña "Tareas" (`Lista -> Detalle -> Edición`), cambia a "Perfil" para consultar un dato y regresa a "Tareas", espera encontrar exactamente la pantalla de edición donde la dejó —no volver al inicio ni apilar copias duplicadas de cada pestaña en el back stack.

> **Modelo mental:** En una barra inferior con múltiples stacks, el destino inicial actúa como ancla común. Al cambiar de pestaña haces `popUpTo(startDestination) { saveState = true }` (guardas la pila actual de la pestaña saliente como una instantánea), activas `launchSingleTop = true` (evitas duplicar la pestaña si la vuelves a tocar) y `restoreState = true` (restauras la pila que tenía guardada la pestaña entrante).

#### Glosario del tema

- **Grafo anidado (`navigation(...)`)**:
  - **Definición técnica:** Subgrafo declarado dentro de un `NavHost` mediante `navigation(startDestination = ..., route = ...)`, que encapsula un conjunto de pantallas bajo una misma ruta raíz y permite compartir un `ViewModel` acotado a ese flujo.
  - **En palabras sencillas:** Una carpeta de rutas dentro de tu grafo principal que agrupa todas las pantallas de una misma pestaña o flujo.
  - **Ejemplo:** `navigation(startDestination = "lista_tareas", route = "tareas") { composable("lista_tareas") { ... }; composable("detalle/{id}") { ... } }`.
  - **Error típico:** Poner todas las pantallas al mismo nivel raíz y olvidar qué pantalla pertenece a qué pestaña, rompiendo el estado seleccionado del `NavigationBarItem`.
- **`saveState` y `restoreState`**:
  - **Definición técnica:** Opciones de `NavOptionsBuilder` (`popUpTo(...) { saveState = true }` y `restoreState = true`) que instruyen a `NavController` para persistir en memoria el back stack y los `SavedStateHandle` de una rama al salir de ella y restaurarlos al regresar.
  - **En palabras sencillas:** Congelar el historial de una pestaña cuando cambias a otra y descongelarlo tal cual cuando vuelves.
  - **Ejemplo:** `navController.navigate(ruta) { popUpTo(navController.graph.findStartDestination().id) { saveState = true }; launchSingleTop = true; restoreState = true }`.
  - **Error típico:** Llamar a `navController.navigate(seccion.ruta)` sin opciones de `NavOptions`, lo que apila cada clic en la barra inferior hasta llenar el back stack de pestañas repetidas.
- **`launchSingleTop`**:
  - **Definición técnica:** Bandera de `NavOptions` que impide crear una nueva instancia del destino si ese mismo destino ya se encuentra en la cima del back stack.
  - **En palabras sencillas:** Evita abrir dos veces la misma pantalla si el usuario toca dos veces seguidas el mismo ícono de la barra inferior.
  - **Ejemplo:** `navController.navigate("inicio") { launchSingleTop = true }`.
  - **Error típico:** Omitir `launchSingleTop = true` en `NavigationBarItem.onClick`, provocando que tocar 4 veces "Inicio" obligue al usuario a pulsar 4 veces "atrás" para salir.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Trampa común:** Dejar `onClick = { navController.navigate(seccion.ruta) }` sin `popUpTo` + `saveState` + `restoreState` + `launchSingleTop` y sin calcular `selected` a partir de `currentBackStackEntryAsState()?.destination?.hierarchy`. El resultado compila, pero cada toque en la barra inferior apila destinos repetidos y pierde el estado al cambiar de pestaña.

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

> **Problema real:** Desde Android 14/15, los usuarios deslizan desde el borde esperando ver un adelanto animado de la pantalla anterior antes de soltar el dedo. Si tu pantalla usa un `BackHandler` clásico que bloquea el retroceso con un diálogo de confirmación, el sistema o no muestra ninguna previsualización o promete una transición que luego se cancela abruptamente, generando una experiencia confusa.

> **Modelo mental:** En Predictive Back el retroceso deja de ser un evento instantáneo ("se pulsó atrás") y pasa a ser un flujo continuo de tres fases: *progreso* (`BackEventCompat.progress` de `0f` a `1f` mientras el dedo se mueve), *compromiso* (el usuario suelta confirmando el gesto) o *cancelación* (`CancellationException` si el usuario devuelve el dedo al borde).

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

#### Glosario del tema

- **`PredictiveBackHandler`**:
  - **Definición técnica:** Composable de `androidx.activity.compose` que intercepta el gesto de retroceso cuando `enabled = true` y entrega un `Flow<BackEventCompat>` en una corrutina para animar el progreso antes de confirmar o cancelar.
  - **En palabras sencillas:** La versión moderna de `BackHandler` que te deja animar la pantalla mientras el usuario todavía está arrastrando el dedo.
  - **Ejemplo:** `PredictiveBackHandler(enabled = hayCambios) { progress -> ... }`.
  - **Error típico:** Dejar `enabled = true` permanentemente incluso cuando no hay cambios sin guardar, impidiendo que Android muestre su animación nativa de vuelta atrás o salida a la pantalla de inicio.
- **`BackEventCompat`**:
  - **Definición técnica:** Objeto inmutable emitido en cada frame del gesto predictivo que expone `progress` (`0f..1f`), `touchX`, `touchY` y `swipeEdge` (borde izquierdo o derecho).
  - **En palabras sencillas:** La medición en vivo de cuánto ha deslizado el usuario y desde qué lado de la pantalla.
  - **Ejemplo:** `val escala = 1f - (evento.progress * 0.08f)`.
  - **Error típico:** Ignorar `CancellationException` dentro de `PredictiveBackHandler`, dejando la UI atascada en un estado intermedio escalado o desplazado si el usuario cancela el gesto a mitad de camino.
- **`android:enableOnBackInvokedCallback`**:
  - **Definición técnica:** Atributo booleano del manifiesto introducido en Android 13 (API 33) que indica al sistema que la app migró de `onBackPressed()` al nuevo modelo de callbacks predictivos (`OnBackInvokedDispatcher`).
  - **En palabras sencillas:** El interruptor en `AndroidManifest.xml` que le avisa a Android que tu app soporta gestos predictivos.
  - **Ejemplo:** `<application android:enableOnBackInvokedCallback="true" ...>`.
  - **Error típico:** Activar este atributo en el manifest mientras partes críticas de la app siguen sobrescribiendo el antiguo `onBackPressed()` en una `Activity`, haciendo que esos overrides dejen de invocarse.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Objetivo observable
Al finalizar podrás usar `PredictiveBackHandler` para que el gesto de retroceso del sistema (swipe predictivo) muestre una previsualización coherente con lo que realmente va a pasar, en vez de prometer una navegación que luego se interrumpe con un diálogo inesperado.

**Conocimiento previo:** Temas 1 y 3 de este módulo.

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Trampa común:** Tragar `CancellationException` sin restaurar el estado visual (`progreso = 0f`) o mantener `PredictiveBackHandler(enabled = true)` siempre activo. Si no lo desactivas cuando `hayCambiosSinGuardar` es `false`, bloqueas la animación nativa del sistema y el usuario pierde la previsualización estándar entre pantallas.

#### Ejercicio verificable 4
En `EditorConRetrocesoPredictivo`, el usuario tiene cambios sin guardar, desliza el dedo hasta la mitad de la pantalla (`progress = 0.5f`) y luego decide no salir y devuelve el dedo al borde. ¿Qué bloque de código se ejecuta y qué valor debe tener `progreso` al finalizar?

<details>
<summary>Ver solución comentada</summary>

Al cancelar el gesto sin completarlo, el sistema cancela la corrutina del `PredictiveBackHandler`, lanzando una `CancellationException` dentro de `progress.collect { ... }`. Por eso el código entra en el bloque `catch (_: CancellationException)` y restablece `progreso = 0f` sin abrir `mostrarDialogoDescartar`.

</details>

**Respuesta esperada:** Se lanza `CancellationException`, se ejecuta el bloque `catch`, `progreso` vuelve a `0f` y `mostrarDialogoDescartar` permanece en `false`.

</details>

> **Hacia dónde vamos:** En el [Módulo 3: Gestión de estado](/curso/android/3) continuarás dentro de tu misma carpeta viva `~/labs/android/aurora-android` (sin empezar en carpetas desconectadas) para avanzar hacia **Estado con StateFlow y Compose**.
