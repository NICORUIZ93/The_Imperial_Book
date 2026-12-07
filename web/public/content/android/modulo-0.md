# Módulo 0: Ciclo de vida: Activities y ViewModel

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** Haber completado la capa previa de fundamentos correspondiente en `learning-paths`.
> - **Resultado verificable:** Construir y verificar soluciones prácticas en **android** con pruebas reproducibles.
> - **Qué NO cubre (Fuente Única de Verdad):** No re-enseña Git (`git`), Linux (`linux`), SQL (`sql`), Seguridad JWT/OAuth2 (`seguridad`), Mensajería Kafka/RabbitMQ (`mensajeria`) ni Observabilidad (`observabilidad`): consulta los cursos dueños.

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Ciclo de vida: Activities y ViewModel**, comprobando su comportamiento con pruebas reproducibles.

## Antes de comenzar (sin requisitos ocultos)

- Instala **Android Studio** (incluye JDK y Android SDK) y crea un emulador o conecta un teléfono Android.
- Abre **Android Studio → File → New → New Project → Empty Activity** (Jetpack Compose + Kotlin), nómbralo **`aurora-android`**, paquete `com.academia.android`, y guárdalo en `~/labs/android/aurora-android`.
- En `app/build.gradle.kts`, dentro de `dependencies { }`, agrega `implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.8.7")` y pulsa **Sync Now** antes de compilar en la Capa 2 del Tema 1.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Ciclo de vida de una Activity**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Ciclo de vida: Activities y ViewModel**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Una aplicación Android responde a eventos del sistema con un **ciclo de vida estricto** (`onCreate`, `onStart`, `onResume`, `onPause`, `onStop`, `onDestroy`) donde el sistema operativo puede destruir y recrear pantallas ante rotaciones o falta de memoria. Separar la UI (Compose/Activity) del estado persistente (`ViewModel` + `StateFlow`) y ejecutar I/O fuera del hilo `Main` garantiza fluidez y estabilidad. En este módulo aplicas exactamente ese principio al trabajar con **Ciclo de vida: Activities y ViewModel**.

**Ficha conceptual (las 5 preguntas clave para Ciclo de vida: Activities y ViewModel):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Ciclo de vida: Activities y ViewModel** dentro de `android`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Ciclo de vida: Activities y ViewModel** en proyectos de android. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `android`. |
| **Por qué se aplica aquí** | Porque dominar **Ciclo de vida: Activities y ViewModel** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Ciclo de vida: Activities y ViewModel**. |


### Tema 1: Ciclo de vida de una Activity · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- identificar los callbacks principales del ciclo de vida de `ComponentActivity` (`onCreate`, `onStart`, `onResume`, `onPause`, `onStop`, `onDestroy`) y su orden exacto de invocación;
- decidir en qué callback inicializar vistas/listeners o liberar recursos costosos (cámara, sensores, listeners) sin provocar fugas de memoria;
- explicar por qué una propiedad simple dentro de una `Activity` se pierde al rotar la pantalla debido a la destrucción y recreación de la instancia.

**Problema real:** Un usuario llena un formulario o mantiene un contador en una variable `var contador = 0` dentro de `MainActivity`, gira el teléfono para leer mejor y el valor vuelve a `0` de inmediato porque Android destruye la `Activity` actual y crea una nueva con el cambio de configuración.

**Modelo mental:** Una `Activity` no es una caja permanente que guarda datos para siempre: es una ventana temporal que el sistema operativo crea, muestra, oculta y destruye cada vez que cambia la configuración (rotación, idioma, modo oscuro) o cuando necesita liberar memoria.

#### Conceptos clave
- **ComponentActivity:** Clase base de AndroidX (`androidx.activity.ComponentActivity`) que integra soporte moderno para Jetpack Compose (`setContent`), `LifecycleOwner`, `ViewModelStoreOwner` y `SavedStateRegistryOwner`.
- **Cambio de configuración (Configuration Change):** Evento del sistema (rotación, redimensionado de ventana, cambio de tema oscuro o idioma) que provoca por defecto la destrucción de la `Activity` (`onPause` → `onStop` → `onDestroy`) y la creación de una nueva instancia (`onCreate` → `onStart` → `onResume`).
- **onCreate / onDestroy:** Callbacks simétricos que marcan la creación inicial de la instancia de `Activity` (donde se infla la UI) y su destrucción final antes de quedar elegible para recolección de basura.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    A["onCreate"] --> B["onStart"] --> C["onResume"] --> D["(en pantalla)"] --> E["onPause"] --> F["onStop"] --> G["onDestroy"]
    G -->|"rotación: destruye y recrea todo el ciclo"| A
```

1. **Arranque hasta primer plano (`onCreate` → `onStart` → `onResume`):** Al abrir la pantalla, `ComponentActivity` construye la instancia en `onCreate` (infla la UI y restaura `savedInstanceState`), la vuelve visible en `onStart` y le entrega el foco interactivo en `onResume`.
2. **Salida y liberación (`onPause` → `onStop` → `onDestroy`):** Cuando otra ventana cubre la pantalla o el usuario navega fuera, Android pausa la interacción en `onPause`, oculta la vista en `onStop` (momento ideal para soltar cámara, sensores o listeners costosos) y destruye la instancia en `onDestroy`.
3. **Efecto de la rotación:** Ante un cambio de configuración, el sistema ejecuta `onPause` → `onStop` → `onDestroy` sobre la instancia saliente y vuelve a entrar por `onCreate` en una instancia nueva; como consecuencia, cualquier propiedad mutable declarada dentro de `MainActivity` vuelve a su valor inicial si no se movió a un `ViewModel`.

#### Instalación del ambiente desde cero (Windows, macOS y Linux)

No damos por instalada ninguna herramienta en tu equipo. Instala **Android Studio (incluye Android SDK, emulador y JDK) y Git** según tu sistema operativo:

| Sistema Operativo | Comando oficial de instalación |
|---|---|
| **Windows 11/10** (PowerShell) | `winget install -e --id Google.AndroidStudio Git.Git` |
| **macOS** (Terminal + Homebrew) | `brew install --cask android-studio && brew install git` |
| **Linux** (Ubuntu / Debian) | `sudo snap install android-studio --classic && sudo apt install -y git qemu-kvm` |

**Verificación rápida en tu terminal:**
```bash
git --version && adb --version
```

**Si la terminal dice "comando no encontrado" (`PATH`):** cierra y abre una terminal nueva tras instalar; en Windows verifica *Variables de entorno → Path*, y en macOS Apple Silicon comprueba que `/opt/homebrew/bin` esté cargado en `~/.zshrc`.

[Laboratorio visual interactivo: Arquitectura Móvil (UDF, Ciclo de Vida y Offline-First)](/visuals/temas/mobile/ciclo-vida-estado-ui-lab.html)

#### Checklist de Cumplimiento para Tiendas (Google Play & App Store Compliance)
Antes de publicar en producción, audita tu app contra los motivos más frecuentes de rechazo:
- **Privacidad y Data Safety:** declara exactamente qué datos recolectas (ubicación, cámara, SDKs de analítica) y ofrece eliminación de cuenta dentro de la app si permites registro.
- **Permisos en contexto:** solicita ubicación/cámara solo en el instante en que el usuario dispara la acción, explicando el porqué y degradando limpiamente si se deniega.
- **Seguridad y transparencia IA:** nunca incluyas claves secretas en el APK/AAB y etiqueta con transparencia cualquier contenido o respuesta generada por IA.

#### Vista previa visual: Rotación de pantalla — `Activity` vs `ViewModel`

Pulsa **Girar teléfono (90°)** y observa por qué el contador guardado en la `Activity` vuelve a `0` mientras el guardado en `ViewModel` sobrevive intacto:

```preview
<style>
  .wrap { display: flex; gap: 12px; flex-wrap: wrap; align-items: flex-start; }
  .phone { width: 175px; min-height: 150px; border: 3px solid var(--border); border-radius: 16px; background: var(--card); padding: 10px; transition: width .2s; }
  .phone.land { width: 260px; }
  .row { display: flex; justify-content: space-between; font-size: 12px; padding: 5px 0; border-bottom: 1px solid var(--border); }
  .bar { display: flex; gap: 6px; margin-top: 10px; }
  button { padding: 5px 9px; border-radius: 6px; border: 0; background: var(--accent); color: #fff; cursor: pointer; font-size: 12px; font-weight: 600; }
  button.sec { background: var(--bg); color: var(--fg); border: 1px solid var(--border); }
</style>
<div class="wrap">
  <div class="phone" id="phone">
    <div style="font-size:11px;opacity:.7;margin-bottom:6px" id="orient">Orientación: Vertical</div>
    <div class="row"><span>var en Activity:</span><strong id="act">0</strong></div>
    <div class="row"><span>StateFlow ViewModel:</span><strong id="vm" style="color:var(--accent)">0</strong></div>
    <div class="bar">
      <button id="inc">+1 Clic</button>
      <button class="sec" id="rot">↻ Girar</button>
    </div>
  </div>
</div>
<script>
  let actCount = 0, vmCount = 0, land = false;
  const paint = () => {
    document.getElementById('act').textContent = actCount;
    document.getElementById('vm').textContent = vmCount;
    document.getElementById('phone').classList.toggle('land', land);
    document.getElementById('orient').textContent = land ? 'Horizontal (Activity recreada)' : 'Vertical';
  };
  document.getElementById('inc').onclick = () => { actCount += 1; vmCount += 1; paint(); };
  document.getElementById('rot').onclick = () => { land = !land; actCount = 0; paint(); };
  paint();
</script>
```

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

#### Paso 0 — Sitúate en tu proyecto Android vivo (creado en Android Studio)

```bash
cd ~/labs/android/aurora-android
test -f settings.gradle.kts && echo "Proyecto Android listo en $(pwd)"
```

**Nota importante:** Si todavía no creaste `aurora-android`, hazlo ahora en Android Studio (**New Project → Empty Activity**, Compose + Kotlin, paquete `com.academia.android`, ruta `~/labs/android/aurora-android`) y añade `implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.8.7")` en `app/build.gradle.kts`.

```bash
# compila con Gradle el archivo Kotlin generado a continuación
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
mkdir -p app/src/main/kotlin/com/academia/android
# la plantilla del Módulo 0 ya creó MainActivity en java/; la reemplazas en el mismo archivo
# (si la crearas también en kotlin/, habría dos clases MainActivity y no compilaría)
```

Crea el archivo `app/src/main/java/com/academia/android/MainActivity.kt`:

```kotlin
package com.academia.android

import android.os.Bundle
import android.util.Log
import androidx.activity.ComponentActivity

private const val ETIQUETA = "CicloDeVida"

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        Log.d(ETIQUETA, "onCreate")
    }
    override fun onStart() { super.onStart(); Log.d(ETIQUETA, "onStart") }
    override fun onResume() { super.onResume(); Log.d(ETIQUETA, "onResume") }
    override fun onPause() { super.onPause(); Log.d(ETIQUETA, "onPause") }
    override fun onStop() { super.onStop(); Log.d(ETIQUETA, "onStop") }
    override fun onDestroy() { super.onDestroy(); Log.d(ETIQUETA, "onDestroy") }
}
```

```bash
grep -c "override fun on" app/src/main/java/com/academia/android/MainActivity.kt
./gradlew :app:compileDebugKotlin
```

```bash
adb logcat -s CicloDeVida:D
```

> **Trampa común:** Asumir que `onDestroy()` solo se ejecuta cuando el usuario cierra la app con el botón Atrás. En Android, cada rotación de pantalla también dispara `onPause` → `onStop` → `onDestroy` sobre la instancia saliente, por lo que cualquier propiedad en memoria dentro de `MainActivity` desaparece al instante si no se delega a `ViewModel` o `SavedStateHandle`.

#### Ejercicio verificable 1
Básico. Al girar el dispositivo de vertical a horizontal mientras `MainActivity` está en primer plano, ¿qué secuencia exacta de callbacks registra `adb logcat -s CicloDeVida:D` entre la instancia saliente y la nueva?

<details>
<summary>Ver solución comentada</summary>

El sistema primero detiene y destruye la instancia anterior (`onPause` → `onStop` → `onDestroy`) para poder recrear la `Activity` con la nueva configuración (`onCreate` → `onStart` → `onResume`). Por eso cualquier variable local o propiedad simple de `MainActivity` se reinicia tras girar el dispositivo.

</details>

**Respuesta esperada:** onPause, onStop, onDestroy, onCreate, onStart, onResume

</details>

### Tema 2: ViewModel sobrevive a la rotación · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- encapsular el estado de pantalla dentro de un `ViewModel` usando `MutableStateFlow` privado y `StateFlow` público de solo lectura;
- explicar el papel de `ViewModelStore` para conservar la misma instancia de `ViewModel` entre rotaciones de pantalla;
- distinguir entre un cambio de configuración (donde el `ViewModel` sobrevive) y la muerte del proceso por el sistema (donde también se destruye).

**Problema real:** El usuario marca tres filtros o suma puntos en una pantalla, gira el móvil para continuar y, aunque la `Activity` se recrea desde cero, la app debe seguir mostrando exactamente la misma instancia de estado sin repetir peticiones de red ni reiniciar el contador.

**Modelo mental:** Si la `Activity` es una tienda temporal que se desmonta y vuelve a montar al rotar, el `ViewModel` es la bodega contigua (`ViewModelStore`): sobrevive mientras la pantalla siga activa en la pila, pero si el sistema operativo cierra todo el edificio (muerte de proceso), la bodega también desaparece.

#### Conceptos clave
- **ViewModel:** Componente de Android Jetpack Architecture (`androidx.lifecycle.ViewModel`) diseñado para almacenar y gestionar datos relacionados con la UI de forma consciente del ciclo de vida, sobreviviendo a cambios de configuración.
- **ViewModelStore:** Almacén interno retenido por el framework entre instancias recreadas de una `Activity` o `NavBackStackEntry` durante un cambio de configuración, indexado por clave de clase.
- **MutableStateFlow / asStateFlow():** Flujo observable caliente con estado (`MutableStateFlow` para escritura interna y `StateFlow` inmutable vía `asStateFlow()` para exposición pública) que siempre mantiene un último valor.

#### CÓMO FUNCIONA
Cuando ocurre una rotación, Android conserva el `ViewModelStore` asociado a la `Activity` mientras reemplaza la instancia visual. Al pedir `TareasViewModel` mediante `ViewModelProvider` (o `viewModel()` en Compose), recibes exactamente la misma referencia en memoria, conservando `_contador` intacto hasta que la `Activity` finaliza de verdad (`onCleared()`) o el sistema mata el proceso.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
┌── Rotación ────────────────────────────────────────────┐
│ Activity destruida → recreada → ViewModelStore PRESERVADO   │
│ → misma instancia de ViewModel recuperada                       │
└─────────────────────────────────────────────────┘
┌── Muerte de proceso ─────────────────────────┐
│ TODO se destruye, incluyendo el ViewModelStore     │
└─────────────────────────────────────────┘
```

```bash
# compila con Gradle el archivo Kotlin generado a continuación
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
mkdir -p app/src/main/kotlin/com/academia/android
```

Crea el archivo `app/src/main/kotlin/com/academia/android/TareasViewModel.kt`:

```kotlin
package com.academia.android

import androidx.lifecycle.ViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow

class TareasViewModel : ViewModel() {
    private val _contador = MutableStateFlow(0)
    val contador = _contador.asStateFlow()

    fun incrementar() {
        _contador.value++
    }
}
```

```bash
./gradlew :app:compileDebugKotlin
```

```kotlin
val vm = androidx.lifecycle.ViewModelProvider(this)[TareasViewModel::class.java]
vm.incrementar()
Log.d(ETIQUETA, "ViewModel ${System.identityHashCode(vm)} contador=${vm.contador.value}")
```

> **Trampa común:** Crear el `ViewModel` con `val vm = TareasViewModel()` en lugar de solicitarlo a `ViewModelProvider` (o `by viewModels()` / `viewModel()`). Instanciarlo a mano omite el `ViewModelStore`, destruye el estado en cada rotación y nunca llama a `onCleared()` al cerrar la pantalla.

#### Ejercicio verificable 2
Básico. Si `MainActivity` obtiene `TareasViewModel` mediante `ViewModelProvider(this)[TareasViewModel::class.java]`, ¿qué ocurre con `System.identityHashCode(vm)` y con `vm.contador.value` tras girar la pantalla, frente a lo que ocurre si el sistema mata el proceso en segundo plano?

<details>
<summary>Ver solución comentada</summary>

Tras una rotación, el `ViewModelStore` se preserva: `ViewModelProvider` devuelve exactamente la misma instancia de `TareasViewModel` (mismo `identityHashCode`) y `contador.value` conserva su valor. En cambio, ante una muerte de proceso (`process death`), la memoria completa de la app se destruye junto con el `ViewModelStore`, por lo que al volver se crea un `TareasViewModel` nuevo desde `0` salvo que uses `SavedStateHandle`.

</details>

**Respuesta esperada:** En rotación se conserva la misma instancia y contador; en muerte de proceso se destruye todo el ViewModelStore.

</details>

### Tema 3: SavedStateHandle · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- recibir `SavedStateHandle` en el constructor de un `ViewModel` para leer y escribir estado clave-valor serializable;
- diferenciar qué tipo de datos debe persistirse en `SavedStateHandle` (filtros, IDs seleccionados, borradores pequeños) frente a datos completos en base de datos;
- verificar la supervivencia real del estado ante muerte de proceso simulada con `adb shell am kill`.

**Problema real:** Un usuario busca `"urgente"` en el filtro de tareas, cambia momentáneamente a WhatsApp o Cámara y Android mata el proceso de tu app para liberar RAM. Al volver desde Recientes, un `ViewModel` normal arranca vacío y pierde el filtro que el usuario acababa de escribir.

**Modelo mental:** `SavedStateHandle` es la libreta de bolsillo que el `ViewModel` entrega al sistema operativo antes de quedarse sin memoria: cuando Android mata el proceso y luego recrea tu app al volver a ella, te devuelve esa libreta intacta para que reconstruyas el punto exacto donde estaba el usuario.

#### Conceptos clave
- **SavedStateHandle:** Mapa clave-valor (`androidx.lifecycle.SavedStateHandle`) inyectado por `ViewModelProvider` que se serializa automáticamente dentro del `Bundle` de estado guardado de la `Activity` o destino de navegación.
- **Muerte de proceso (Process Death):** Terminación del proceso Linux de la aplicación por parte del Low Memory Killer de Android cuando está en segundo plano y el sistema necesita RAM para la app activa.

#### CÓMO FUNCIONA
Cada escritura en `savedStateHandle["filtro"] = value` registra el valor en un mapa respaldado por el `SavedStateRegistry`. Cuando la app pasa a segundo plano (`onStop`), Android serializa ese `Bundle` en memoria del sistema. Si el proceso muere y el usuario regresa desde Recientes, el `ViewModel` nuevo recibe un `SavedStateHandle` precargado con `"filtro"`, restaurando el valor sin depender del `ViewModelStore` anterior.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
┌── ViewModel normal ───────────────────────────────┐
│ sobrevive rotación,  NO sobrevive muerte de proceso    │
└───────────────────────────────────────────┘
┌── ViewModel + SavedStateHandle ────────────────────┐
│ sobrevive rotación,  SÍ sobrevive muerte de proceso     │
│ (solo para los valores explícitamente guardados en él)    │
└───────────────────────────────────────────┘
```

```bash
# compila con Gradle el archivo Kotlin generado a continuación
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
mkdir -p app/src/main/kotlin/com/academia/android
```

Crea el archivo `app/src/main/kotlin/com/academia/android/TareasConFiltroViewModel.kt`:

```kotlin
package com.academia.android

import androidx.lifecycle.SavedStateHandle
import androidx.lifecycle.ViewModel

class TareasConFiltroViewModel(
    private val savedStateHandle: SavedStateHandle
) : ViewModel() {
    var filtro: String
        get() = savedStateHandle["filtro"] ?: ""
        set(value) {
            savedStateHandle["filtro"] = value
        }
}
```

```bash
./gradlew :app:compileDebugKotlin
```

```bash
adb shell am kill com.academia.android
```

**Trampa común:** Guardar objetos pesados (como catálogos completos de productos o bitmaps) en `SavedStateHandle`. El `Bundle` subyacente comparte un búfer de transacción Binder limitado (~1 MB en total por proceso); guarda únicamente claves ligeras como IDs, pestaña activa o texto de filtro y recarga los datos pesados desde Room o red.

#### Ejercicio verificable 3
Básico. ¿Qué diferencia práctica existe entre almacenar `filtro` como propiedad privada normal en `TareasViewModel` versus leerlo y escribirlo mediante `savedStateHandle["filtro"]` tras ejecutar `adb shell am kill com.academia.android`?

<details>
<summary>Ver solución comentada</summary>

Una propiedad normal en el `ViewModel` solo vive en memoria dentro del `ViewModelStore`, por lo que sobrevive a la rotación pero se pierde por completo cuando `am kill` termina el proceso. En cambio, los valores escritos en `SavedStateHandle` se serializan en el `Bundle` del sistema y regresan restaurados cuando el usuario reabre la app desde Recientes.

</details>

**Respuesta esperada:** Con SavedStateHandle el filtro sobrevive a la muerte del proceso; con una propiedad normal en ViewModel se pierde.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Ciclo de vida de una Activity**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Ciclo de vida: Activities y ViewModel** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Una `Activity` guarda el contador solo en una propiedad en memoria sin `ViewModel` ni `savedStateHandle`, y al rotar la pantalla el valor vuelve a cero.

#### Procedimiento recomendado antes de programar (Ciclo de vida: Activities y ViewModel)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Ciclo de vida: Activities y ViewModel** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Ciclo de vida: Activities y ViewModel** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En desarrollo móvil, la UI declarativa reacciona a un estado inmutable expuesto por el ViewModel/Controller, ejecutando E/S fuera del hilo principal (coroutines/async-await) para mantener 60–120 fps sin bloquear la interfaz.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica ciclo de vida (rotación/background), manejo de estados *loading/error/data* y ausencia de fugas en el hilo UI.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Ciclo de vida: Activities y ViewModel** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Ciclo de vida: Activities y ViewModel** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Android moderno (Jetpack Compose + ViewModel), la UI observa un estado inmutable (`StateFlow`), las operaciones asíncronas corren en coroutines (`viewModelScope`) fuera del hilo principal y los eventos de UI suben unidireccionalmente.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica en unit test (`runTest`) o Compose UI Test que el estado inicial, transiciones y ciclo de vida (rotación) respondan sin fugas.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Ciclo de vida: Activities y ViewModel** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Ciclo de vida: Activities y ViewModel** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa el Tema 1 de este módulo para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 1](/curso/android/1).
