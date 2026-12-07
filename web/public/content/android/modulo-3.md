# Módulo 3: Estado con StateFlow y Compose

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Estado con StateFlow y Compose**, comprobando su comportamiento con pruebas reproducibles.

**Antes de empezar este módulo.** Con el catálogo del Módulo 0 (Tema 3), añade en `app/build.gradle.kts`, dentro de `dependencies { }`, `implementation(libs.androidx.lifecycle.viewmodel.compose)` (si no lo hiciste en el Módulo 1) e `implementation(libs.androidx.lifecycle.runtime.compose)`; esta última trae `collectAsStateWithLifecycle`, que el Tema 2 importa. Pulsa **Sync Now**.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **StateFlow en el ViewModel**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Estado con StateFlow y Compose**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Una aplicación Android responde a eventos del sistema con un **ciclo de vida estricto** (`onCreate`, `onStart`, `onResume`, `onPause`, `onStop`, `onDestroy`) donde el sistema operativo puede destruir y recrear pantallas ante rotaciones o falta de memoria. Separar la UI (Compose/Activity) del estado persistente (`ViewModel` + `StateFlow`) y ejecutar I/O fuera del hilo `Main` garantiza fluidez y estabilidad. En este módulo aplicas exactamente ese principio al trabajar con **Estado con StateFlow y Compose**.

**Ficha conceptual (las 5 preguntas clave para Estado con StateFlow y Compose):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Estado con StateFlow y Compose** dentro de `android`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Estado con StateFlow y Compose** en proyectos de android. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `android`. |
| **Por qué se aplica aquí** | Porque dominar **Estado con StateFlow y Compose** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Estado con StateFlow y Compose**. |


### Tema 1: StateFlow en el ViewModel · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Modelar los estados mutuamente excluyentes de una pantalla (`Cargando`, `Exito`, `Error`) usando una `sealed class` o `sealed interface` en Kotlin.
- Exponer estado reactivo desde un `ViewModel` con el patrón de encapsulación `MutableStateFlow` privado + `StateFlow` público (`asStateFlow()`).
- Explicar por qué `StateFlow` garantiza siempre un valor inicial y entrega el último estado inmediatamente a cualquier observador nuevo.

**Problema real:** Si una pantalla lee tres banderas booleanas separadas (`cargando`, `tieneError`, `datosCargados`), tarde o temprano ocurre un estado imposible como `cargando = true` y `tieneError = true` a la vez, o al rotar la pantalla la UI queda en blanco esperando una nueva emisión. `StateFlow` combinado con un tipo sellado elimina los estados inválidos y sobrevive a cambios de configuración dentro del `ViewModel`.

**Modelo mental:** Un `StateFlow` es como una pizarra con un único valor escrito en todo momento. Solo el `ViewModel` tiene el marcador (`MutableStateFlow`) para borrar y reescribir la pizarra; la UI solo puede mirarla (`StateFlow`) y siempre ve inmediatamente lo que está escrito hoy, aunque llegue tarde tras una rotación.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Problema real:** Si una pantalla recolecta un `Flow` continuo (por ejemplo, ubicación GPS, sockets o consultas reactivas de Room) usando `collectAsState()`, la recolección sigue activa incluso cuando el usuario minimiza la app, drenando batería y disparando trabajo innecesario en background. Además, si la UI modifica estado compartido por su cuenta, rastrear qué provocó un bug visual se vuelve casi imposible.

**Modelo mental:** UDF es un circuito cerrado de un solo sentido: el `ViewModel` empuja estado inmutable hacia abajo y la UI solo renderiza ese estado y envía intenciones (lambdas) hacia arriba. `collectAsStateWithLifecycle` actúa como un interruptor conectado al `LifecycleOwner`: enciende la escucha en `STARTED` y la apaga automáticamente en `STOPPED`.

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

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Problema real:** Un error clásico en Android es enviar un evento `"Tarea guardada"` por un `SharedFlow(replay = 0)` justo mientras la pantalla se está recreando por una rotación o volviendo de background: nadie está recolectando en ese milisegundo y el usuario jamás ve la confirmación. Y si se usa `replay = 1` sin limpieza, el `Snackbar` vuelve a aparecer cada vez que el usuario gira el teléfono.

**Modelo mental:** En la arquitectura oficial de Android, un mensaje puntual al usuario no es un "disparo al aire" (*fire-and-forget*), sino un estado temporal: *"existe un mensaje pendiente de mostrar"*. Permanece en el `StateFlow` hasta que la UI confirma explícitamente que ya lo mostró y el `ViewModel` lo limpia a `null`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Trampa común:** Usar únicamente el texto `mensaje` como clave si pudieran producirse dos errores idénticos seguidos sin limpieza intermedia, o emitir el `Snackbar` directamente fuera de `LaunchedEffect`. En apps de producción, si dos eventos pueden tener el mismo texto, envuelve el mensaje en un `data class MensajeUi(val id: Long, val texto: String)` para que cada ocurrencia tenga clave única.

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

**Problema real:** Un usuario escribe una observación larga en un `OutlinedTextField`, gira el teléfono para leer mejor o cambia un momento a otra app y el sistema recrea la `Activity`. Si el campo usó `remember { mutableStateOf("") }`, todo el texto desaparece al instante —uno de los fallos de experiencia más frustrantes en Android.

**Modelo mental:** `remember` guarda el valor únicamente en la memoria de la composición actual (vive mientras la `Activity` no se recree). `rememberSaveable` añade una copia automática en el `SavedInstanceState` (`Bundle`) de Android, por lo que el valor sobrevive a rotaciones e incluso a que el sistema mate y recree el proceso en segundo plano.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Trampa común:** Guardar objetos personalizados (`data class Borrador(...)`) en `rememberSaveable` sin anotarlos con `@Parcelize` (`Parcelable`) ni pasar un `Saver` (`mapSaver` / `listSaver`). La app compila sin errores pero crashea en tiempo de ejecución al intentar guardar el `Bundle` durante una rotación.

#### Ejercicio verificable 4
Si cambias `rememberSaveable { mutableStateOf("") }` por `remember { mutableStateOf("") }` en `MainActivity`, escribes `"Entregar en recepción"` en el `OutlinedTextField` y rotas el emulador a horizontal, ¿qué ocurre con el texto y por qué?

<details>
<summary>Ver solución comentada</summary>

El texto desaparece y el campo vuelve a quedar vacío (`""`). Al rotar el emulador, Android destruye y recrea `MainActivity`, descartando la composición anterior y todo lo almacenado únicamente en `remember`. En cambio, con `rememberSaveable`, el `String` se guarda en el `SavedInstanceState` (`Bundle`) y se restaura automáticamente en la nueva composición.

</details>

**Respuesta esperada:** El texto se borra y vuelve a `""` porque la rotación recrea la `Activity` y descarta el estado de `remember`, mientras que `rememberSaveable` lo conserva a través del `Bundle`.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **StateFlow en el ViewModel**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Estado con StateFlow y Compose** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Una `Activity` guarda el contador solo en una propiedad en memoria sin `ViewModel` ni `savedStateHandle`, y al rotar la pantalla el valor vuelve a cero.

#### Procedimiento recomendado antes de programar (Estado con StateFlow y Compose)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Estado con StateFlow y Compose** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Estado con StateFlow y Compose** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Estado con StateFlow y Compose** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Estado con StateFlow y Compose** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Estado con StateFlow y Compose** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Estado con StateFlow y Compose** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 2](/curso/android/2) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 4](/curso/android/4).
