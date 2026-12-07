# Módulo 11: Performance, Material 3 y accesibilidad

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Performance, Material 3 y accesibilidad**, comprobando su comportamiento con pruebas reproducibles.

**Antes de empezar este módulo.** El Tema 3 importa `androidx.compose.material.icons`; añade `implementation(libs.androidx.compose.material.icons.core)` (catálogo del Módulo 0, versión fijada por el BOM de Compose) dentro de `dependencies { }` y pulsa **Sync Now**.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Detectar y corregir recomposición innecesaria**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Performance, Material 3 y accesibilidad**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Una aplicación Android responde a eventos del sistema con un **ciclo de vida estricto** (`onCreate`, `onStart`, `onResume`, `onPause`, `onStop`, `onDestroy`) donde el sistema operativo puede destruir y recrear pantallas ante rotaciones o falta de memoria. Separar la UI (Compose/Activity) del estado persistente (`ViewModel` + `StateFlow`) y ejecutar I/O fuera del hilo `Main` garantiza fluidez y estabilidad. En este módulo aplicas exactamente ese principio al trabajar con **Performance, Material 3 y accesibilidad**.

**Ficha conceptual (las 5 preguntas clave para Performance, Material 3 y accesibilidad):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Performance, Material 3 y accesibilidad** dentro de `android`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Performance, Material 3 y accesibilidad** en proyectos de android. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `android`. |
| **Por qué se aplica aquí** | Porque dominar **Performance, Material 3 y accesibilidad** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Performance, Material 3 y accesibilidad**. |


### Tema 1: Detectar y corregir recomposición innecesaria · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Identificar por qué una lambda que captura parámetros inestables o se recrea en cada recomposición puede impedir que Compose salte (*skip*) un composable hijo, y corregirlo con referencias de método (`viewModel::cargar`).
- Construir un `MaterialTheme` 3 completo (`colorScheme`, `typography`, `shapes`) como única fuente de verdad visual para toda la aplicación.
- Usar el Layout Inspector de Android Studio para auditar recuentos de recomposición y *skips* en tiempo real.

**Problema real:** En pantallas con listas largas (`LazyColumn`) o animaciones a 60/120 fps, recomponer innecesariamente 30 tarjetas cada vez que cambia un contador en el padre provoca caídas de frames (*jank*) y consumo extra de batería. Al mismo tiempo, hardcodear colores y tamaños de texto en cada pantalla rompe la consistencia visual y hace inviable soportar modo oscuro o cambios de marca.

**Modelo mental:** El compilador de Compose analiza los parámetros de cada composable para decidir si es *skippable* (puede saltarse si sus entradas no cambiaron). Si pasas parámetros estables e iguales al frame anterior (como `viewModel::cargar` o tipos inmutables), Compose omite ejecutar ese subárbol completo. Por otro lado, `MaterialTheme` inyecta tokens de diseño mediante `CompositionLocal` para que cualquier composable descendiente lea colores, tipografía y formas sin acoplarse a valores fijos.

#### LA IDEA EN UNA FRASE
**Al finalizar podrás identificar por qué una lambda recreada en cada recomposición rompe la skippability de un composable y corregirlo con una referencia de método estable, y aplicar un MaterialTheme 3 completo (colores, tipografía, formas) que esos composables heredan automáticamente en vez de valores hardcodeados.**

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
┌── Boton(onClick = { viewModel.accion() }) ──┐
│ NUEVA lambda en cada recomposición del padre     │
│ Compose NO puede confirmar igualdad → recompone     │
└─────────────────────────────────────────┘
┌── Boton(onClick = viewModel::accion) ───────┐
│ referencia de método ESTABLE                      │
│ Compose confirma igualdad → PUEDE saltarse (skip)   │
└─────────────────────────────────────────┘
```

```bash
# Crea el MaterialTheme 3 de la app y los dos botones comparados
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
mkdir -p app/src/main/kotlin/com/academia/android
```

Crea el archivo `app/src/main/kotlin/com/academia/android/Theme.kt`:

```kotlin
package com.academia.android

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.Typography
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

// MaterialTheme 3 completo: una única fuente de verdad para colores, tipografía y formas
private val EsquemaDeColorAcademia = lightColorScheme(
    primary = Color(0xFF3DDC84),
    onPrimary = Color.White,
    secondary = Color(0xFF00695C),
)

private val TipografiaAcademia = Typography(
    bodyLarge = TextStyle(fontWeight = FontWeight.Normal, fontSize = 16.sp),
    titleLarge = TextStyle(fontWeight = FontWeight.Bold, fontSize = 22.sp),
)

private val FormasAcademia = Shapes(
    small = RoundedCornerShape(4.dp),
    medium = RoundedCornerShape(12.dp),
)

@Composable
fun AcademiaAndroidTheme(contenido: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = EsquemaDeColorAcademia,
        typography = TipografiaAcademia,
        shapes = FormasAcademia,
        content = contenido,
    )
}
```

Crea el archivo `app/src/main/kotlin/com/academia/android/BotonesComparados.kt`:

```kotlin
package com.academia.android

import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable

@Composable
fun BotonInestable(viewModel: TareasViewModelConEstado) {
    AcademiaAndroidTheme {
        Button(onClick = { viewModel.cargar() }) { Text("Cargar") } // nueva lambda cada recomposición
    }
}

@Composable
fun BotonEstable(viewModel: TareasViewModelConEstado) {
    AcademiaAndroidTheme {
        Button(onClick = viewModel::cargar) { Text("Cargar") } // referencia estable
    }
}
```

```bash
./gradlew :app:compileDebugKotlin
```

> **Trampa común:** Optimizar prematuramente envolviendo cada lambda en `remember { ... }` sin medir antes en el Layout Inspector de Android Studio (o sin considerar que Compose 2.0+ activa *Strong Skipping Mode* por defecto). Mide siempre en un build `release` o profileable, porque el modo `debug` incluye sobrecarga extra que no refleja el rendimiento real.

#### Ejercicio verificable 1
En `BotonesComparados.kt`, ¿por qué `Button(onClick = viewModel::cargar)` es más amigable para la *skippability* de Compose que `Button(onClick = { viewModel.cargar() })` cuando `TareasViewModelConEstado` es una clase no marcada como estable, y qué herramienta de Android Studio te permite comprobar cuántos *skips* ocurren?

<details>
<summary>Ver solución comentada</summary>

Una referencia de método enlazada (`viewModel::cargar`) mantiene igualdad estructural estable respecto a la misma instancia de `viewModel`, mientras que una lambda `{ viewModel.cargar() }` que captura una clase inestable (sin *Strong Skipping*) puede recrearse como un nuevo objeto en cada recomposición del padre, impidiendo que Compose salte el `Button`. Puedes verificar el contador exacto de recomposiciones y *skips* abriendo el **Layout Inspector** en Android Studio con la opción *Show Recomposition Counts* activada.

</details>

**Respuesta esperada:** `viewModel::cargar` ofrece una referencia estable que permite a Compose saltar (*skip*) recomposiciones cuando el estado no cambió, y puedes verificar los conteos de recomposición y *skips* con el **Layout Inspector** de Android Studio.

</details>

### Tema 2: Baseline Profiles y ciclo de efectos · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Explicar cómo los Baseline Profiles precompilan AOT las rutas críticas de tu app para reducir el tiempo de arranque en frío (*cold start*) y el *jank* inicial.
- Elegir el efecto secundario adecuado en Compose (`SideEffect`, `DisposableEffect` o `rememberUpdatedState`) según si necesitas sincronizar estado externo, limpiar recursos o evitar closures obsoletos.
- Integrar un `DisposableEffect` con limpieza segura (`onDispose`) para registrar y desregistrar observadores del sistema sin fugas de memoria.

**Problema real:** Dos problemas frecuentes en apps Compose en producción son: (1) el primer arranque se siente lento y da tirones al scrollear porque ART está compilando JIT en caliente, y (2) los efectos secundarios mal elegidos dejan listeners registrados tras salir de una pantalla (fugas de memoria) o ejecutan callbacks antiguos capturados al inicio de un `LaunchedEffect`.

**Modelo mental:** Un Baseline Profile es una lista de métodos críticos entregada a Google Play para que Android los compile a código máquina al instalar la app (antes de que el usuario la abra). En cuanto a efectos de Compose: `SideEffect` sincroniza *después de cada recomposición exitosa*, `DisposableEffect` empareja *entrada + salida con `onDispose`*, y `rememberUpdatedState` mantiene un puntero fresco dentro de un efecto largo sin reiniciarlo.

#### LA ANALOGÍA
**Conceptos clave:** precompilación de rutas críticas, sincronización entre el mundo de Compose y el imperativo.

Un Baseline Profile precompila ahead-of-time (AOT) las rutas de código más usadas al inicio de la app, en vez de interpretarlas o compilarlas just-in-time (JIT) en el primer uso real, reduciendo el arranque percibido y el "jank" inicial. `SideEffect` ejecuta un bloque en cada recomposición exitosa, para sincronizar estado hacia un sistema externo no consciente de Compose; `DisposableEffect` ejecuta limpieza cuando el composable sale de composición; `rememberUpdatedState` captura la referencia más reciente de un valor dentro de un efecto de larga duración sin reiniciarlo, resolviendo closures obsoletos.

**Analogía:** un Baseline Profile es como precalentar un horno antes de que lleguen los primeros clientes, en vez de esperar a que el primer pedido dispare el calentamiento desde frío; `DisposableEffect` es como apagar las luces y cerrar la puerta al final del turno, ejecutado automáticamente sin que el empleado deba recordarlo.

**Diagrama:**

```
┌── Sin Baseline Profile ────────────────────┐
│ interpretación/JIT en el PRIMER uso → arranque LENTO │
└─────────────────────────────────────────┘
┌── Con Baseline Profile ────────────────────┐
│ rutas críticas precompiladas AOT → arranque RÁPIDO   │
└─────────────────────────────────────────┘
```

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Objetivo observable
Al finalizar podrás explicar cómo un Baseline Profile acelera el arranque de la app, y elegir el efecto correcto (`SideEffect`, `DisposableEffect`, `rememberUpdatedState`) según la necesidad de sincronización.

**Conocimiento previo:** Tema 1 de este módulo; ciclo de vida (Módulo 1).

#### Implementación paso a paso

Elige el efecto exacto según la necesidad de ciclo de vida en Compose:

```kotlin
package com.academia.android

import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.rememberUpdatedState
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import kotlinx.coroutines.delay

@Composable
fun EfectosBienElegidos(
    usuarioActual: String,
    onTiempoAgotado: () -> Unit,
    onRegistrarAnalitica: (String) -> Unit,
    onPantallaReanudada: () -> Unit,
) {
    // 1. SideEffect: sincroniza estado de Compose con un objeto externo tras cada recomposición exitosa
    SideEffect {
        onRegistrarAnalitica(usuarioActual)
    }

    // 2. rememberUpdatedState: evita reiniciar el delay(3000) si cambia la lambda onTiempoAgotado
    val callbackActual by rememberUpdatedState(onTiempoAgotado)
    LaunchedEffect(Unit) {
        delay(3_000)
        callbackActual()
    }

    // 3. DisposableEffect: registra y limpia un observer del Lifecycle sin fugas
    val lifecycleOwner = LocalLifecycleOwner.current
    DisposableEffect(lifecycleOwner) {
        val observer = LifecycleEventObserver { _, event ->
            if (event == Lifecycle.Event.ON_RESUME) onPantallaReanudada()
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose { lifecycleOwner.lifecycle.removeObserver(observer) }
    }
}
```

> **Trampa común:** Ejecutar trabajo pesado o llamadas de red dentro de `SideEffect` (que corre en el hilo principal tras **cada** recomposición), o usar `LaunchedEffect` para suscribir un `LifecycleEventObserver` olvidando desregistrarlo al salir de la composición.

#### Ejercicio verificable 2
Tienes una pantalla de bienvenida (*splash*) con un temporizador de 3 segundos (`LaunchedEffect(Unit) { delay(3_000); onTerminar() }`). Mientras corren esos 3 segundos, el composable padre recompone y pasa una nueva lambda `onTerminar`. ¿Por qué debes usar `rememberUpdatedState(onTerminar)` en vez de pasar `onTerminar` como clave de `LaunchedEffect(onTerminar)`?

<details>
<summary>Ver solución comentada</summary>

Si pasas `onTerminar` como clave de `LaunchedEffect(onTerminar)`, cada vez que llegue una nueva lambda el efecto se cancelará y volverá a empezar los 3 segundos desde cero. En cambio, con `val onTerminarActual by rememberUpdatedState(onTerminar)` y `LaunchedEffect(Unit)`, el temporizador no se reinicia nunca, pero al cumplirse los 3 segundos invoca la versión más reciente de `onTerminar` sin sufrir un closure obsoleto.

</details>

**Respuesta esperada:** Porque poner `onTerminar` como clave de `LaunchedEffect` reiniciaría el temporizador de 3 segundos cada vez que cambia la lambda, mientras que `rememberUpdatedState` mantiene el temporizador intacto y ejecuta la versión más reciente del callback al finalizar.

</details>

### Tema 3: Accesibilidad e interop con Views · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Añadir `contentDescription` significativo en íconos e imágenes interactivas (y usar `null` solo en elementos puramente decorativos) para que TalkBack describa la interfaz con claridad.
- Aplicar objetivos táctiles accesibles y semántica en Jetpack Compose (`Modifier.semantics`) para usuarios con lectores de pantalla.
- Decidir correctamente cuándo usar `AndroidView` (embeber una `View` clásica dentro de Compose) frente a `ComposeView` (embeber Compose dentro de una pantalla XML existente).

**Problema real:** Un botón con un ícono de papelera sin `contentDescription` hace que TalkBack anuncie simplemente *"botón sin etiquetar"*, dejando a usuarios con discapacidad visual sin saber si están a punto de guardar o borrar una tarea. Por otro lado, en apps reales con código heredado o SDKs que solo ofrecen `View` (como `MapView`, `WebView` o reproductores de vídeo), necesitas interoperar limpiamente sin reescribir toda la app de golpe.

**Modelo mental:** La accesibilidad en Compose se construye sobre el mismo **árbol semántico** que usan los tests: cada control sin texto visible necesita una descripción verbal (`contentDescription`), mientras que los adornos visuales llevan `contentDescription = null` para no generar ruido. En interoperabilidad, `AndroidView` abre una ventana hacia el mundo clásico dentro de Compose y `ComposeView` abre una ventana hacia Compose dentro de XML.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
┌── AndroidView ─────────────────────────────┐
│ embebe una View CLÁSICA dentro de Compose        │
└─────────────────────────────────────────┘
┌── ComposeView ─────────────────────────────┐
│ embebe Compose dentro de una jerarquía de Views     │
│ clásica (típico en migraciones progresivas)              │
└─────────────────────────────────────────┘
```

```bash
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
mkdir -p app/src/main/kotlin/com/academia/android
```

Crea el archivo `app/src/main/kotlin/com/academia/android/IconoAccesible.kt`:

```kotlin
package com.academia.android

import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material3.Icon
import androidx.compose.runtime.Composable

@Composable
fun IconoEliminarTarea() {
    Icon(Icons.Default.Delete, contentDescription = "Eliminar tarea") // sin esto, TalkBack no puede describir el ícono
}
```

```bash
./gradlew :app:compileDebugKotlin
```

**Trampa común:** Describir el ícono por su forma visual (`contentDescription = "Bote de basura"`) en lugar de su acción (`"Eliminar tarea"`), o repetir la palabra `"Botón"` en la descripción (`"Botón eliminar tarea"`), lo que hace que TalkBack anuncie redundantemente *"Botón eliminar tarea, botón"*.

#### Ejercicio verificable 3
Tienes una app 100 % en Jetpack Compose que necesita mostrar un `WebView` clásico de Android en una pantalla de términos legales, y aparte tienes una app antigua con `Fragment` XML donde quieres introducir una nueva tarjeta hecha en Compose. ¿Qué componente de interoperabilidad (`AndroidView` o `ComposeView`) corresponde a cada caso?

<details>
<summary>Ver solución comentada</summary>

Para mostrar un `WebView` clásico dentro de una pantalla de Jetpack Compose debes usar **`AndroidView`**, que crea la `View` en `factory` y la actualiza en `update`. Para incrustar una tarjeta Compose dentro de un `Fragment` XML debes usar **`ComposeView`** (junto con `ViewCompositionStrategy.DisposeOnViewTreeLifecycleDestroyed` para respetar el ciclo de vida de la vista del Fragment).

</details>

**Respuesta esperada:** **`AndroidView`** para embeber el `WebView` clásico dentro de Compose, y **`ComposeView`** para embeber la tarjeta de Compose dentro del `Fragment` XML.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Detectar y corregir recomposición innecesaria**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Performance, Material 3 y accesibilidad** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un `Fragment` observa un `Flow` sin `repeatOnLifecycle(Lifecycle.State.STARTED)` y sigue consumiendo eventos con la vista destruida.

#### Procedimiento recomendado antes de programar (Performance, Material 3 y accesibilidad)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Performance, Material 3 y accesibilidad** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Performance, Material 3 y accesibilidad** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En desarrollo móvil, la UI declarativa reacciona a un estado inmutable expuesto por el ViewModel/Controller, ejecutando E/S fuera del hilo principal (coroutines/async-await) para mantener 60–120 fps sin bloquear la interfaz.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica ciclo de vida (rotación/background), manejo de estados *loading/error/data* y ausencia de fugas en el hilo UI.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Performance, Material 3 y accesibilidad** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Performance, Material 3 y accesibilidad** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Android moderno (Jetpack Compose + ViewModel), la UI observa un estado inmutable (`StateFlow`), las operaciones asíncronas corren en coroutines (`viewModelScope`) fuera del hilo principal y los eventos de UI suben unidireccionalmente.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica en unit test (`runTest`) o Compose UI Test que el estado inicial, transiciones y ciclo de vida (rotación) respondan sin fugas.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Performance, Material 3 y accesibilidad** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Performance, Material 3 y accesibilidad** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 10](/curso/android/10) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 12](/curso/android/12).
