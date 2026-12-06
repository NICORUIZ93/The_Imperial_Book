# Módulo 3: Estado con StateFlow y Compose

> **Antes de empezar este módulo.** Con el catálogo del Módulo 0 (Tema 3), añade en `app/build.gradle.kts`, dentro de `dependencies { }`, `implementation(libs.androidx.lifecycle.viewmodel.compose)` (si no lo hiciste en el Módulo 1) e `implementation(libs.androidx.lifecycle.runtime.compose)`; esta última trae `collectAsStateWithLifecycle`, que el Tema 2 importa. Pulsa **Sync Now**.

> **De dónde venimos:** En el [Módulo 2: Navegación](/curso/android/2) cerraste *Práctica verificable de Navegación*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/android/aurora-android` (proyecto **Aplicación del repartidor Android (aurora-android)**) para dar el siguiente paso lógico: **Estado con StateFlow y Compose**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/android/aurora-android`.

## Aprende construyendo

### Tema 1: StateFlow en el ViewModel · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Modelar los estados mutuamente excluyentes de una pantalla (`Cargando`, `Exito`, `Error`) usando una `sealed class` o `sealed interface` en Kotlin.
- Exponer estado reactivo desde un `ViewModel` con el patrón de encapsulación `MutableStateFlow` privado + `StateFlow` público (`asStateFlow()`).
- Explicar por qué `StateFlow` garantiza siempre un valor inicial y entrega el último estado inmediatamente a cualquier observador nuevo.

> **Problema real:** Si una pantalla lee tres banderas booleanas separadas (`cargando`, `tieneError`, `datosCargados`), tarde o temprano ocurre un estado imposible como `cargando = true` y `tieneError = true` a la vez, o al rotar la pantalla la UI queda en blanco esperando una nueva emisión. `StateFlow` combinado con un tipo sellado elimina los estados inválidos y sobrevive a cambios de configuración dentro del `ViewModel`.

> **Modelo mental:** Un `StateFlow` es como una pizarra con un único valor escrito en todo momento. Solo el `ViewModel` tiene el marcador (`MutableStateFlow`) para borrar y reescribir la pizarra; la UI solo puede mirarla (`StateFlow`) y siempre ve inmediatamente lo que está escrito hoy, aunque llegue tarde tras una rotación.

#### Glosario del tema

- **`StateFlow` / `MutableStateFlow`**:
  - **Definición técnica:** Flujo caliente (*hot flow*) de `kotlinx.coroutines.flow` que mantiene un único valor actual observable, exige un valor inicial y aplica `distinctUntilChanged` automáticamente por igualdad estructural.
  - **En palabras sencillas:** Una caja observable que siempre tiene un estado dentro y avisa a la UI cada vez que ese estado cambia por uno distinto.
  - **Ejemplo:** `private val _estado = MutableStateFlow<EstadoUI>(EstadoUI.Cargando)` + `val estado: StateFlow<EstadoUI> = _estado.asStateFlow()`.
  - **Error típico:** Exponer `_estado` como `MutableStateFlow` público, permitiendo que cualquier composable mute el estado directamente y rompa la arquitectura unidireccional.
- **`sealed class` / `sealed interface`**:
  - **Definición técnica:** Jerarquía cerrada de tipos cuyas subclases directas son conocidas en tiempo de compilación, permitiendo expresiones `when` exhaustivas sin rama `else`.
  - **En palabras sencillas:** Una lista cerrada de estados posibles para tu pantalla, donde el compilador te avisa si olvidaste dibujar alguno.
  - **Ejemplo:** `sealed class EstadoUI { object Cargando : EstadoUI(); data class Exito(val datos: List<String>) : EstadoUI(); data class Error(val mensaje: String?) : EstadoUI() }`.
  - **Error típico:** Usar `List` mutable (`MutableList`) dentro de un `data class` en `StateFlow`: si mutas la misma instancia de lista in-place, `StateFlow` detecta que `nuevo == anterior` y no emite la actualización.
- **`viewModelScope`**:
  - **Definición técnica:** `CoroutineScope` vinculado al ciclo de vida del `ViewModel` (con `SupervisorJob` y `Dispatchers.Main.immediate`) que se cancela automáticamente en `onCleared()`.
  - **En palabras sencillas:** El espacio seguro donde el `ViewModel` lanza tareas asíncronas sabiendo que se cancelarán solas cuando la pantalla se destruya definitivamente.
  - **Ejemplo:** `fun cargar() = viewModelScope.launch { ... }`.
  - **Error típico:** Usar `GlobalScope.launch` dentro de un `ViewModel`, generando fugas de memoria y corrutinas huérfanas que siguen ejecutándose tras cerrar la pantalla.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```
┌── ViewModel ──────────────────────────────┐
│ private val _estado = MutableStateFlow(Cargando)  │
│ val estado: StateFlow<EstadoUI> = _estado.asStateFlow() │
└──────────┬─────────────────────────────┘
           │ solo lectura hacia afuera
           ▼
┌── Cualquier observador nuevo ──────────────┐
│ recibe INMEDIATAMENTE el valor actual         │
│ (nunca espera a un evento futuro)                │
└───────────────────────────────────────┘
```

```bash
# compila con Gradle el archivo Kotlin generado a continuación
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
mkdir -p app/src/main/kotlin/com/academia/android
```

Crea el archivo `app/src/main/kotlin/com/academia/android/TareasViewModelConEstado.kt`:

```kotlin
package com.academia.android

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

// Contrato mínimo de este módulo. El repositorio completo (Room + Retrofit) llega en el Módulo 6
// con otro nombre, TareaRepository; mantenerlos separados evita que un módulo rompa al otro.
interface FuenteDeTareas {
    suspend fun obtenerTareas(): List<String>
}

sealed class EstadoUI {
    object Cargando : EstadoUI()
    data class Exito(val datos: List<String>) : EstadoUI()
    data class Error(val mensaje: String?) : EstadoUI()
}

class TareasViewModelConEstado(private val repo: FuenteDeTareas) : ViewModel() {
    private val _estado = MutableStateFlow<EstadoUI>(EstadoUI.Cargando)
    val estado: StateFlow<EstadoUI> = _estado.asStateFlow()

    fun cargar() = viewModelScope.launch {
        _estado.value = try {
            EstadoUI.Exito(repo.obtenerTareas())
        } catch (e: Exception) {
            EstadoUI.Error(e.message)
        }
    }
}
```

```bash
./gradlew :app:compileDebugKotlin
```

> **Trampa común:** Mutar una colección existente dentro de `StateFlow` (por ejemplo, `lista.add("Nueva")` y volver a asignar la misma referencia) o capturar `CancellationException` dentro de `catch (e: Exception)` sin relanzarla. Lo primero hace que `StateFlow` ignore la emisión por igualdad; lo segundo rompe la cancelación cooperativa de corrutinas cuando el `ViewModel` se limpia.

#### Ejercicio verificable 1
En `TareasViewModelConEstado`, ¿por qué `_estado` se declara `private` y se expone `val estado: StateFlow<EstadoUI> = _estado.asStateFlow()`, y qué recibe un nuevo colector que empieza a observar `estado` después de que `cargar()` ya terminó con éxito?

<details>
<summary>Ver solución comentada</summary>

Encapsular `_estado` como `private` y exponerlo con `asStateFlow()` garantiza que solo el `ViewModel` pueda modificar el estado (la UI solo tiene permiso de lectura). Además, como `StateFlow` siempre conserva su último valor (`replay = 1`), un observador nuevo recibe de inmediato `EstadoUI.Exito(...)` sin necesidad de volver a llamar a `cargar()`.

</details>

**Respuesta esperada:** `asStateFlow()` impide que la UI mute el estado directamente, y cualquier observador nuevo recibe de forma inmediata el último valor almacenado (`EstadoUI.Exito(...)`) sin esperar una nueva emisión.

</details>

### Tema 2: collectAsStateWithLifecycle y UDF · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Observar un `StateFlow` desde Jetpack Compose usando `collectAsStateWithLifecycle()` para pausar la recolección automáticamente cuando la UI pasa a segundo plano.
- Aplicar el patrón Unidirectional Data Flow (UDF) separando el flujo descendente de estado del flujo ascendente de eventos de usuario.
- Comparar el impacto en batería y recursos de `collectAsStateWithLifecycle()` frente a `collectAsState()`.

> **Problema real:** Si una pantalla recolecta un `Flow` continuo (por ejemplo, ubicación GPS, sockets o consultas reactivas de Room) usando `collectAsState()`, la recolección sigue activa incluso cuando el usuario minimiza la app, drenando batería y disparando trabajo innecesario en background. Además, si la UI modifica estado compartido por su cuenta, rastrear qué provocó un bug visual se vuelve casi imposible.

> **Modelo mental:** UDF es un circuito cerrado de un solo sentido: el `ViewModel` empuja estado inmutable hacia abajo y la UI solo renderiza ese estado y envía intenciones (lambdas) hacia arriba. `collectAsStateWithLifecycle` actúa como un interruptor conectado al `LifecycleOwner`: enciende la escucha en `STARTED` y la apaga automáticamente en `STOPPED`.

#### LA ANALOGÍA
**Conceptos clave:** recolección consciente del ciclo de vida, flujo de datos en una única dirección.

`collectAsStateWithLifecycle` pausa automáticamente la recolección cuando la Activity va a background (tras `onStop`, Módulo 1) y la reanuda al volver a foreground, ahorrando recursos que `collectAsState` (la versión simple, sin esa consciencia) desperdiciaría. UDF generaliza el state hoisting del Módulo 2 hacia la relación completa `ViewModel`↔UI: el estado fluye desde el `ViewModel` hacia la UI, y las intenciones del usuario fluyen en la dirección contraria, nunca al revés.

**Analogía:** `collectAsStateWithLifecycle` es como un asistente que deja de tomar notas cuando la sala de reuniones está vacía y retoma al volver alguien; UDF es como una cadena de mando donde las órdenes fluyen de arriba hacia abajo y los reportes de abajo hacia arriba, sin que un subordinado emita órdenes directamente a sus pares.

**Diagrama:**

```
┌── Usuario hace click ──▶ ViewModel.accion() ──▶ actualiza StateFlow ──▶ Compose recompone ─┐
│                                                                                                │
└──────────────── la UI NUNCA modifica el estado directamente ─────────────────────┘
```

#### Glosario del tema

- **`collectAsStateWithLifecycle()`**:
  - **Definición técnica:** Función composable de `androidx.lifecycle.compose` que convierte un `StateFlow` o `Flow` en un `State<T>` de Compose, recolectando solo mientras el `Lifecycle` está al menos en `Lifecycle.State.STARTED` (configurable mediante `minActiveState`).
  - **En palabras sencillas:** La forma recomendada en Android de conectar un `Flow` con Compose para que deje de escuchar cuando la app está en segundo plano.
  - **Ejemplo:** `val estado by viewModel.estado.collectAsStateWithLifecycle()`.
  - **Error típico:** Usar `collectAsState()` en apps Android por costumbre, manteniendo flujos upstream activos cuando la `Activity` ya recibió `onStop()`.
- **UDF (Unidirectional Data Flow)**:
  - **Definición técnica:** Patrón arquitectónico donde el estado fluye exclusivamente desde el poseedor de estado (`ViewModel`) hacia la UI, y los eventos fluyen exclusivamente desde la UI hacia el poseedor de estado.
  - **En palabras sencillas:** Los datos bajan, los clics suben; nunca al revés.
  - **Ejemplo:** `PantallaTareas(estado = estado, onRecargar = viewModel::cargar)`.
  - **Error típico:** Pasar el `ViewModel` completo hasta composables pequeños e invocar cambios de estado desde varios sitios sin una única fuente de verdad.
- **Recomposición dirigida por `State<T>`**:
  - **Definición técnica:** Mecanismo del runtime de Compose que suscribe automáticamente el alcance composable que lee `.value` (o el delegado `by`) y re-ejecuta únicamente ese alcance cuando el valor cambia.
  - **En palabras sencillas:** Compose recuerda qué parte de la pantalla leyó el estado y solo redibuja esa parte cuando cambia.
  - **Ejemplo:** `val estado by viewModel.estado.collectAsStateWithLifecycle()` seguido de `when (val actual = estado) { ... }`.
  - **Error típico:** Hacer cast inseguro `(estado as EstadoUI.Exito)` sobre una propiedad delegada `by` en lugar de capturarla en una variable local `when (val actual = estado)`, lo que impide el smart cast de Kotlin y puede fallar si el valor cambia entre líneas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```
┌── Usuario hace click ──▶ ViewModel.accion() ──▶ actualiza StateFlow ──▶ Compose recompone ─┐
│                                                                                                │
└──────────────── la UI NUNCA modifica el estado directamente ─────────────────────┘
```

```bash
# compila con Gradle el archivo Kotlin generado a continuación
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
mkdir -p app/src/main/kotlin/com/academia/android
```

Crea el archivo `app/src/main/kotlin/com/academia/android/PantallaTareasUDF.kt`:

```kotlin
package com.academia.android

import androidx.compose.runtime.Composable
import androidx.lifecycle.compose.collectAsStateWithLifecycle

@Composable
fun PantallaTareasUDF(viewModel: TareasViewModelConEstado) {
    val estado by viewModel.estado.collectAsStateWithLifecycle()
    when (estado) {
        is EstadoUI.Cargando -> Spinner()
        is EstadoUI.Exito -> ListaTareas((estado as EstadoUI.Exito).datos)
        is EstadoUI.Error -> MensajeError()
    }
}
```

```bash
./gradlew :app:compileDebugKotlin
```

> **Trampa común:** Llamar `viewModel.cargar()` directamente en el cuerpo del composable `PantallaTareasUDF` fuera de un `LaunchedEffect` o del `init` del `ViewModel`. Cada recomposición volvería a disparar la petición de red en bucle infinito.

#### Ejercicio verificable 2
¿Qué diferencia concreta ocurre cuando el usuario pulsa el botón Home (llevando la app a background tras `onStop`) si `PantallaTareasUDF` usa `collectAsStateWithLifecycle()` en lugar de `collectAsState()`?

<details>
<summary>Ver solución comentada</summary>

Con `collectAsStateWithLifecycle()`, la recolección del `StateFlow` se detiene automáticamente al caer el ciclo de vida por debajo de `STARTED` (tras `onStop`), liberando recursos upstream (como flujos `SharingStarted.WhileSubscribed` o queries reactivas) y se reanuda al volver a foreground. Con `collectAsState()`, la recolección permanece activa en segundo plano mientras el composable siga en la composición.

</details>

**Respuesta esperada:** `collectAsStateWithLifecycle()` pausa la recolección al pasar la app a background (`onStop`) y la reanuda al volver a foreground, mientras que `collectAsState()` sigue recolectando innecesariamente en background.

</details>

### Tema 3: SharedFlow para eventos de un solo uso · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Explicar por qué un `SharedFlow` sin replay puede perder eventos de un solo uso (como mostrar un `Snackbar`) durante rotaciones o transiciones a segundo plano.
- Modelar eventos de UI como propiedades del `UiState` que la UI consume mediante `LaunchedEffect` y confirma al `ViewModel` (`mensajeMostrado()`).
- Usar `_estado.update { it.copy(...) }` para actualizar estado de manera atómica y segura frente a concurrencia.

> **Problema real:** Un error clásico en Android es enviar un evento `"Tarea guardada"` por un `SharedFlow(replay = 0)` justo mientras la pantalla se está recreando por una rotación o volviendo de background: nadie está recolectando en ese milisegundo y el usuario jamás ve la confirmación. Y si se usa `replay = 1` sin limpieza, el `Snackbar` vuelve a aparecer cada vez que el usuario gira el teléfono.

> **Modelo mental:** En la arquitectura oficial de Android, un mensaje puntual al usuario no es un "disparo al aire" (*fire-and-forget*), sino un estado temporal: *"existe un mensaje pendiente de mostrar"*. Permanece en el `StateFlow` hasta que la UI confirma explícitamente que ya lo mostró y el `ViewModel` lo limpia a `null`.

#### Glosario del tema

- **`SharedFlow` sin replay**:
  - **Definición técnica:** Flujo caliente multicast (`MutableSharedFlow(replay = 0)`) que entrega emisiones únicamente a los colectores activos en el instante exacto de la emisión.
  - **En palabras sencillas:** Un altavoz en vivo: si no estabas en la sala cuando hablaron, te perdiste el anuncio.
  - **Ejemplo:** `private val _eventos = MutableSharedFlow<String>()` (riesgoso para eventos de UI que no deben perderse).
  - **Error típico:** Usar `SharedFlow` para navegación o mensajes críticos de confirmación asumiendo garantía de entrega aunque la UI esté pausada por `collectAsStateWithLifecycle()`.
- **Evento modelado como estado + confirmación**:
  - **Definición técnica:** Patrón recomendado por Android Architecture Guidelines donde el evento se representa como campo nullable o cola de elementos con ID único en el `UiState`, y la UI invoca un callback de consumo tras procesarlo.
  - **En palabras sencillas:** Dejar una nota pegada en la pizarra que solo se despega cuando la UI avisa "ya la leí y la mostré".
  - **Ejemplo:** `mensajeUsuario: String? = null` + `LaunchedEffect(mensaje) { snackbarHostState.showSnackbar(mensaje); viewModel.mensajeMostrado() }`.
  - **Error típico:** Olvidar llamar a `viewModel.mensajeMostrado()` después de `showSnackbar(mensaje)`, haciendo que el mismo `Snackbar` reaparezca tras cada rotación.
- **`MutableStateFlow.update { ... }`**:
  - **Definición técnica:** Función de extensión atómica basada en *compare-and-set* (CAS) que lee el estado actual, aplica la transformación y reintenta si otro hilo modificó el estado en paralelo.
  - **En palabras sencillas:** La forma segura de actualizar un `data class` en `StateFlow` sin pisar cambios hechos al mismo tiempo por otra corrutina.
  - **Ejemplo:** `_estado.update { it.copy(guardando = false, mensajeUsuario = "Tarea guardada") }`.
  - **Error típico:** Escribir `_estado.value = _estado.value.copy(...)` desde dos corrutinas concurrentes, provocando condiciones de carrera donde una sobrescribe el cambio de la otra.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```
┌── StateFlow (estado persistente) ─────────────┐
│ nuevo observador SIEMPRE recibe el valor actual     │
│ (correcto para "lista de tareas actual")               │
└─────────────────────────────────────────┘
┌── SharedFlow sin replay (evento) ─────────────┐
│ se entrega solo a quien escucha EN ESE INSTANTE      │
│ (riesgo: se pierde durante rotación o background)       │
└─────────────────────────────────────────┘
┌── Estado + confirmación (recomendado) ────────┐
│ mensajeUsuario = "Tarea guardada" hasta que la UI    │
│ llama mensajeMostrado() → null (ni se pierde ni repite) │
└─────────────────────────────────────────┘
```

```bash
# compila con Gradle el archivo Kotlin generado a continuación
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
mkdir -p app/src/main/kotlin/com/academia/android
```

Crea el archivo `app/src/main/kotlin/com/academia/android/EventosTareasViewModel.kt`:

```kotlin
package com.academia.android

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

data class EdicionTareaUiState(
    val guardando: Boolean = false,
    val mensajeUsuario: String? = null,
)

class EventosTareasViewModel : ViewModel() {
    private val _estado = MutableStateFlow(EdicionTareaUiState())
    val estado = _estado.asStateFlow()

    fun guardarTarea() = viewModelScope.launch {
        _estado.update { it.copy(guardando = true) }
        // ... lógica de guardado real ...
        _estado.update { it.copy(guardando = false, mensajeUsuario = "Tarea guardada") }
    }

    // La UI lo llama cuando ya mostró el mensaje: así no se repite tras rotar
    fun mensajeMostrado() {
        _estado.update { it.copy(mensajeUsuario = null) }
    }
}
```

```bash
./gradlew :app:compileDebugKotlin
```

```kotlin
val estado by viewModel.estado.collectAsStateWithLifecycle()
estado.mensajeUsuario?.let { mensaje ->
    LaunchedEffect(mensaje) {
        snackbarHostState.showSnackbar(mensaje)
        viewModel.mensajeMostrado()
    }
}
```

> **Trampa común:** Usar únicamente el texto `mensaje` como clave si pudieran producirse dos errores idénticos seguidos sin limpieza intermedia, o emitir el `Snackbar` directamente fuera de `LaunchedEffect`. En apps de producción, si dos eventos pueden tener el mismo texto, envuelve el mensaje en un `data class MensajeUi(val id: Long, val texto: String)` para que cada ocurrencia tenga clave única.

#### Ejercicio verificable 3
Si el usuario pulsa "Guardar", el `ViewModel` pone `mensajeUsuario = "Tarea guardada"` mientras el teléfono está rotando (la `Activity` se recrea durante 200 ms), ¿qué sucede con el `Snackbar` usando `EventosTareasViewModel` + `LaunchedEffect` + `mensajeMostrado()`?

<details>
<summary>Ver solución comentada</summary>

Como `mensajeUsuario` vive en el `StateFlow` del `ViewModel` (que sobrevive a la rotación), cuando la nueva `Activity` termina de crearse y comienza a recolectar `estado`, lee `"Tarea guardada"`, ejecuta el `LaunchedEffect`, muestra el `Snackbar` y solo entonces llama a `viewModel.mensajeMostrado()`, poniendo `mensajeUsuario = null`. El mensaje ni se pierde durante la rotación ni se repite en una rotación posterior.

</details>

**Respuesta esperada:** El `Snackbar` no se pierde durante la rotación porque sigue en el `StateFlow`; al recrearse la UI se muestra una única vez y `mensajeMostrado()` lo limpia a `null` para evitar repeticiones.

</details>

### Tema 4: Restaurar un borrador tras recreación: remember no equivale a rememberSaveable · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Distinguir con precisión entre recomposición de Compose, recreación de `Activity` (cambio de configuración) y muerte del proceso del sistema (*process death*).
- Elegir `rememberSaveable` en lugar de `remember` para preservar borradores de entrada de usuario que deben sobrevivir a rotaciones y restauración de estado.
- Explicar qué tipos soporta `rememberSaveable` de fábrica (`Bundle`) y cuándo hace falta un `Saver` personalizado o persistencia real.

> **Problema real:** Un usuario escribe una observación larga en un `OutlinedTextField`, gira el teléfono para leer mejor o cambia un momento a otra app y el sistema recrea la `Activity`. Si el campo usó `remember { mutableStateOf("") }`, todo el texto desaparece al instante —uno de los fallos de experiencia más frustrantes en Android.

> **Modelo mental:** `remember` guarda el valor únicamente en la memoria de la composición actual (vive mientras la `Activity` no se recree). `rememberSaveable` añade una copia automática en el `SavedInstanceState` (`Bundle`) de Android, por lo que el valor sobrevive a rotaciones e incluso a que el sistema mate y recree el proceso en segundo plano.

#### Glosario del tema

- **`remember`**:
  - **Definición técnica:** Función composable que almacena un objeto en la *Slot Table* de Compose entre recomposiciones y lo descarta cuando el composable abandona la composición o la `Activity` se recrea.
  - **En palabras sencillas:** Memoria de corto plazo: recuerda el valor mientras redibujas la pantalla, pero lo olvida si giras el teléfono.
  - **Ejemplo:** `var expandido by remember { mutableStateOf(false) }`.
  - **Error típico:** Usar `remember` para campos de formulario, pestañas seleccionadas o texto escrito por el usuario que debe persistir tras rotar el dispositivo.
- **`rememberSaveable`**:
  - **Definición técnica:** Variante de `remember` integrada con `SaveableStateRegistry` que serializa y restaura automáticamente tipos compatibles con `Bundle` (primitivos, `String`, `Parcelable`) o tipos con un `Saver` personalizado.
  - **En palabras sencillas:** Como `remember`, pero guardando una copia de seguridad en el bolsillo de Android antes de recrear la pantalla.
  - **Ejemplo:** `var nota by rememberSaveable { mutableStateOf("") }`.
  - **Error típico:** Intentar guardar un objeto grande o no serializable (como una lista de miles de registros o un `ViewModel`) dentro de `rememberSaveable`, provocando `IllegalArgumentException` o `TransactionTooLargeException`.
- **Recreación de `Activity` vs. recomposición**:
  - **Definición técnica:** La recomposición vuelve a ejecutar funciones `@Composable` dentro de la misma instancia de `Activity`; la recreación destruye la `Activity` (`onDestroy`) y crea una nueva (`onCreate`) ante cambios de configuración como rotación, idioma o modo oscuro.
  - **En palabras sencillas:** Recomponer es repintar la habitación; recrear la `Activity` es demolerla y reconstruirla usando solo lo que guardaste en cajas (`Bundle` / `ViewModel`).
  - **Ejemplo:** Rotar el emulador reinicia `remember`, conserva `rememberSaveable` y mantiene vivo el `ViewModel`.
  - **Error típico:** Confiar en que `rememberSaveable` reemplaza a Room o DataStore: si el usuario cierra explícitamente la app desde recientes, el `Bundle` se descarta y los borradores no persistidos en disco se pierden.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```kotlin
package com.example.restauracion

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            MaterialTheme {
                var nota by rememberSaveable { mutableStateOf("") }
                Column(Modifier.padding(24.dp)) {
                    Text("Borrador de entrega")
                    OutlinedTextField(value = nota, onValueChange = { nota = it },
                        label = { Text("Observación") })
                    Text("Texto transitorio; aún no enviado")
                }
            }
        }
    }
}
```

```bash
./gradlew assembleDebug
```

> **Trampa común:** Guardar objetos personalizados (`data class Borrador(...)`) en `rememberSaveable` sin anotarlos con `@Parcelize` (`Parcelable`) ni pasar un `Saver` (`mapSaver` / `listSaver`). La app compila sin errores pero crashea en tiempo de ejecución al intentar guardar el `Bundle` durante una rotación.

#### Ejercicio verificable 4
Si cambias `rememberSaveable { mutableStateOf("") }` por `remember { mutableStateOf("") }` en `MainActivity`, escribes `"Entregar en recepción"` en el `OutlinedTextField` y rotas el emulador a horizontal, ¿qué ocurre con el texto y por qué?

<details>
<summary>Ver solución comentada</summary>

El texto desaparece y el campo vuelve a quedar vacío (`""`). Al rotar el emulador, Android destruye y recrea `MainActivity`, descartando la composición anterior y todo lo almacenado únicamente en `remember`. En cambio, con `rememberSaveable`, el `String` se guarda en el `SavedInstanceState` (`Bundle`) y se restaura automáticamente en la nueva composición.

</details>

**Respuesta esperada:** El texto se borra y vuelve a `""` porque la rotación recrea la `Activity` y descarta el estado de `remember`, mientras que `rememberSaveable` lo conserva a través del `Bundle`.

</details>

> **Hacia dónde vamos:** En el [Módulo 4: Networking](/curso/android/4) continuarás dentro de tu misma carpeta viva `~/labs/android/aurora-android` (sin empezar en carpetas desconectadas) para avanzar hacia **Networking con Retrofit/Ktor**.
