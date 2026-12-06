# Módulo 11: Performance, Material 3 y accesibilidad

> **Antes de empezar este módulo.** El Tema 3 importa `androidx.compose.material.icons`; añade `implementation(libs.androidx.compose.material.icons.core)` (catálogo del Módulo 0, versión fijada por el BOM de Compose) dentro de `dependencies { }` y pulsa **Sync Now**.

> **De dónde venimos:** En el [Módulo 10: Testing](/curso/android/10) cerraste *Práctica verificable de Testing*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/android/aurora-android` (proyecto **Aplicación del repartidor Android (aurora-android)**) para dar el siguiente paso lógico: **Performance, Material 3 y accesibilidad**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/android/aurora-android`.

## Aprende construyendo

### Tema 1: Detectar y corregir recomposición innecesaria · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Identificar por qué una lambda que captura parámetros inestables o se recrea en cada recomposición puede impedir que Compose salte (*skip*) un composable hijo, y corregirlo con referencias de método (`viewModel::cargar`).
- Construir un `MaterialTheme` 3 completo (`colorScheme`, `typography`, `shapes`) como única fuente de verdad visual para toda la aplicación.
- Usar el Layout Inspector de Android Studio para auditar recuentos de recomposición y *skips* en tiempo real.

> **Problema real:** En pantallas con listas largas (`LazyColumn`) o animaciones a 60/120 fps, recomponer innecesariamente 30 tarjetas cada vez que cambia un contador en el padre provoca caídas de frames (*jank*) y consumo extra de batería. Al mismo tiempo, hardcodear colores y tamaños de texto en cada pantalla rompe la consistencia visual y hace inviable soportar modo oscuro o cambios de marca.

> **Modelo mental:** El compilador de Compose analiza los parámetros de cada composable para decidir si es *skippable* (puede saltarse si sus entradas no cambiaron). Si pasas parámetros estables e iguales al frame anterior (como `viewModel::cargar` o tipos inmutables), Compose omite ejecutar ese subárbol completo. Por otro lado, `MaterialTheme` inyecta tokens de diseño mediante `CompositionLocal` para que cualquier composable descendiente lea colores, tipografía y formas sin acoplarse a valores fijos.

#### LA IDEA EN UNA FRASE
**Al finalizar podrás identificar por qué una lambda recreada en cada recomposición rompe la skippability de un composable y corregirlo con una referencia de método estable, y aplicar un MaterialTheme 3 completo (colores, tipografía, formas) que esos composables heredan automáticamente en vez de valores hardcodeados.**

#### Glosario del tema

- **Skippability (capacidad de omisión)**:
  - **Definición técnica:** Propiedad de una función `@Composable` reiniciable que permite al runtime de Compose omitir su re-ejecución cuando todos sus parámetros son estables y estructuralmente iguales (`==`) a los de la composición previa.
  - **En palabras sencillas:** El atajo de Compose para no volver a dibujar un componente si nada de lo que necesita cambió.
  - **Ejemplo:** `Button(onClick = viewModel::cargar) { Text("Cargar") }` en lugar de recrear lambdas que capturan instancias inestables.
  - **Error típico:** Pasar `List<Tarea>` (interfaz estándar de Kotlin considerada inestable si no está habilitado Strong Skipping Mode) o lambdas que capturan un `ViewModel` inestable sin memoizar, disparando recomposiciones en cascada.
- **Estabilidad en Compose (`@Immutable` / `@Stable` / Strong Skipping)**:
  - **Definición técnica:** Contrato del compilador de Compose que garantiza que las propiedades públicas de un tipo no cambiarán sin notificar a Compose; desde Compose Compiler 2.0+ el *Strong Skipping Mode* compara instancias inestables por referencia (`===`) y auto-memoiza lambdas con capturas estables.
  - **En palabras sencillas:** La promesa que le das a Compose de que un objeto no va a cambiar a escondidas, para que pueda confiar en `==` y ahorrar trabajo.
  - **Ejemplo:** Usar `data class` con propiedades `val` inmutables y referencias de método estables (`viewModel::cargar`).
  - **Error típico:** Anotar una clase con `@Immutable` cuando en realidad contiene `var` o `MutableList`, engañando al compilador y causando que la UI deje de actualizarse cuando los datos cambian.
- **`MaterialTheme` 3 (`colorScheme`, `typography`, `shapes`)**:
  - **Definición técnica:** Composable raíz de Material 3 que provee tokens semánticos (`MaterialTheme.colorScheme.primary`, `MaterialTheme.typography.titleLarge`, `MaterialTheme.shapes.medium`) a través de `CompositionLocal`.
  - **En palabras sencillas:** La paleta centralizada de colores, fuentes y bordes redondeados que heredan automáticamente todos tus componentes.
  - **Ejemplo:** `AcademiaAndroidTheme { ... }` envolviendo la raíz del `NavHost`.
  - **Error típico:** Escribir `Color(0xFF3DDC84)` o `fontSize = 22.sp` directamente dentro de cada `Text` y `Button`, rompiendo el contraste en tema oscuro y la escalabilidad de fuentes de accesibilidad.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Problema real:** Dos problemas frecuentes en apps Compose en producción son: (1) el primer arranque se siente lento y da tirones al scrollear porque ART está compilando JIT en caliente, y (2) los efectos secundarios mal elegidos dejan listeners registrados tras salir de una pantalla (fugas de memoria) o ejecutan callbacks antiguos capturados al inicio de un `LaunchedEffect`.

> **Modelo mental:** Un Baseline Profile es una lista de métodos críticos entregada a Google Play para que Android los compile a código máquina al instalar la app (antes de que el usuario la abra). En cuanto a efectos de Compose: `SideEffect` sincroniza *después de cada recomposición exitosa*, `DisposableEffect` empareja *entrada + salida con `onDispose`*, y `rememberUpdatedState` mantiene un puntero fresco dentro de un efecto largo sin reiniciarlo.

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

#### Glosario del tema

- **Baseline Profile**:
  - **Definición técnica:** Archivo `baseline-prof.txt` empaquetado en el APK/AAB y generado con Macrobenchmark que instruye a ART (Android Runtime) a compilar AOT (*Ahead-of-Time*) las clases y métodos críticos durante la instalación o actualización.
  - **En palabras sencillas:** Una guía que le dice a Android qué partes de tu app compilar por adelantado para que abra rápido desde el primer segundo.
  - **Ejemplo:** Generar el perfil recorriendo el arranque y el scroll de la lista principal con `BaselineProfileRule`.
  - **Error típico:** Medir el rendimiento de Compose solo en un build `debug` sin Baseline Profile y concluir falsamente que Compose es lento en producción.
- **`DisposableEffect`**:
  - **Definición técnica:** Efecto secundario de Compose que se ejecuta cuando entra en composición o cambian sus claves, y exige obligatoriamente un bloque `onDispose { ... }` que se ejecuta al salir de la composición o antes de relanzarse.
  - **En palabras sencillas:** El efecto que te obliga a limpiar lo que abriste (listeners, sensores, observadores de ciclo de vida) cuando la pantalla desaparece.
  - **Ejemplo:** Registrar un `LifecycleEventObserver` en `DisposableEffect(lifecycleOwner)` y removerlo dentro de `onDispose { lifecycleOwner.lifecycle.removeObserver(observer) }`.
  - **Error típico:** Registrar un listener dentro de `LaunchedEffect` sin `try { ... } finally { ... }` o directamente en el cuerpo del composable, provocando múltiples registros duplicados y fugas de memoria.
- **`SideEffect` y `rememberUpdatedState`**:
  - **Definición técnica:** `SideEffect` corre tras cada recomposición exitosa para publicar estado de Compose hacia objetos externos no gestionados por Compose; `rememberUpdatedState(valor)` envuelve un valor en un `State` actualizado en cada recomposición para leerlo desde un `LaunchedEffect(Unit)` sin reiniciarlo.
  - **En palabras sencillas:** `SideEffect` mantiene sincronizado un sistema externo tras cada dibujo; `rememberUpdatedState` evita que un temporizador largo use una función vieja sin tener que reiniciarlo.
  - **Ejemplo:** `val onTimeoutActual by rememberUpdatedState(onTimeout)` dentro de un `LaunchedEffect(Unit) { delay(3000); onTimeoutActual() }`.
  - **Error típico:** Pasar una lambda `onTimeout` como clave de `LaunchedEffect(onTimeout)`, haciendo que un temporizador de 3 segundos se reinicie desde cero cada vez que el padre recompone.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Objetivo observable
Al finalizar podrás explicar cómo un Baseline Profile acelera el arranque de la app, y elegir el efecto correcto (`SideEffect`, `DisposableEffect`, `rememberUpdatedState`) según la necesidad de sincronización.

**Conocimiento previo:** Tema 1 de este módulo; ciclo de vida (Módulo 1).

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Problema real:** Un botón con un ícono de papelera sin `contentDescription` hace que TalkBack anuncie simplemente *"botón sin etiquetar"*, dejando a usuarios con discapacidad visual sin saber si están a punto de guardar o borrar una tarea. Por otro lado, en apps reales con código heredado o SDKs que solo ofrecen `View` (como `MapView`, `WebView` o reproductores de vídeo), necesitas interoperar limpiamente sin reescribir toda la app de golpe.

> **Modelo mental:** La accesibilidad en Compose se construye sobre el mismo **árbol semántico** que usan los tests: cada control sin texto visible necesita una descripción verbal (`contentDescription`), mientras que los adornos visuales llevan `contentDescription = null` para no generar ruido. En interoperabilidad, `AndroidView` abre una ventana hacia el mundo clásico dentro de Compose y `ComposeView` abre una ventana hacia Compose dentro de XML.

#### Glosario del tema

- **`contentDescription`**:
  - **Definición técnica:** Parámetro semántico de `Icon` e `Image` que expone la descripción textual del elemento al árbol semántico para servicios de accesibilidad como TalkBack y Switch Access.
  - **En palabras sencillas:** Lo que el teléfono lee en voz alta cuando un usuario con discapacidad visual toca un ícono o imagen.
  - **Ejemplo:** `Icon(Icons.Default.Delete, contentDescription = "Eliminar tarea")` para un botón de acción; `contentDescription = null` para una imagen puramente decorativa.
  - **Error típico:** Poner `contentDescription = null` en un `IconButton` solo para silenciar el parámetro obligatorio del compilador, dejando el botón completamente inaccesible para TalkBack.
- **`AndroidView`**:
  - **Definición técnica:** Composable puente que instancia una `android.view.View` clásica dentro de `factory = { context -> ... }` y la sincroniza ante cambios de estado en `update = { view -> ... }`.
  - **En palabras sencillas:** El marco que te permite incrustar una vista clásica de Android (como `WebView`) dentro de una pantalla de Jetpack Compose.
  - **Ejemplo:** `AndroidView(factory = { ctx -> WebView(ctx) }, update = { it.loadUrl(url) })`.
  - **Error típico:** Recrear lógica pesada dentro de `update` sin comprobar si el valor cambió (por ejemplo, recargar la misma URL en un `WebView` en cada recomposición).
- **`ComposeView`**:
  - **Definición técnica:** Subclase de `android.view.View` que hospeda contenido `@Composable` mediante `setContent { ... }` dentro de un layout XML o `Fragment` tradicional, con `ViewCompositionStrategy` para acoplar su ciclo de vida.
  - **En palabras sencillas:** El contenedor que te permite migrar pantalla por pantalla a Compose dentro de una app antigua basada en XML.
  - **Ejemplo:** `composeView.setViewCompositionStrategy(ViewCompositionStrategy.DisposeOnViewTreeLifecycleDestroyed); composeView.setContent { TarjetaTarea(...) }`.
  - **Error típico:** Usar `ComposeView` dentro de un `Fragment` sin configurar `DisposeOnViewTreeLifecycleDestroyed`, manteniendo viva la composición cuando la vista del Fragment ya se destruyó.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Trampa común:** Describir el ícono por su forma visual (`contentDescription = "Bote de basura"`) en lugar de su acción (`"Eliminar tarea"`), o repetir la palabra `"Botón"` en la descripción (`"Botón eliminar tarea"`), lo que hace que TalkBack anuncie redundantemente *"Botón eliminar tarea, botón"*.

#### Ejercicio verificable 3
Tienes una app 100 % en Jetpack Compose que necesita mostrar un `WebView` clásico de Android en una pantalla de términos legales, y aparte tienes una app antigua con `Fragment` XML donde quieres introducir una nueva tarjeta hecha en Compose. ¿Qué componente de interoperabilidad (`AndroidView` o `ComposeView`) corresponde a cada caso?

<details>
<summary>Ver solución comentada</summary>

Para mostrar un `WebView` clásico dentro de una pantalla de Jetpack Compose debes usar **`AndroidView`**, que crea la `View` en `factory` y la actualiza en `update`. Para incrustar una tarjeta Compose dentro de un `Fragment` XML debes usar **`ComposeView`** (junto con `ViewCompositionStrategy.DisposeOnViewTreeLifecycleDestroyed` para respetar el ciclo de vida de la vista del Fragment).

</details>

**Respuesta esperada:** **`AndroidView`** para embeber el `WebView` clásico dentro de Compose, y **`ComposeView`** para embeber la tarjeta de Compose dentro del `Fragment` XML.

</details>

> **Hacia dónde vamos:** En el [Módulo 12: Build profesional](/curso/android/12) continuarás dentro de tu misma carpeta viva `~/labs/android/aurora-android` (sin empezar en carpetas desconectadas) para avanzar hacia **Build profesional — variantes, módulos, optimización y CI**.
