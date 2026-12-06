# Módulo 0: Ciclo de vida: Activities y ViewModel

> **En palabras sencillas (desde cero absoluto):** En Android, cada pantalla que ves en el teléfono vive dentro de una **Activity**, que funciona como la **hoja visible de un cuaderno**: si giras el teléfono, Android cambia la hoja por una nueva adaptada a la nueva forma. Por eso guardamos los datos importantes en un **ViewModel** (una caja segura fuera de la hoja) para que nada se pierda al rotar.

## Antes de comenzar (sin requisitos ocultos)

- Instala **Android Studio** (incluye JDK y Android SDK) y crea un emulador o conecta un teléfono Android.
- Abre **Android Studio → File → New → New Project → Empty Activity** (Jetpack Compose + Kotlin), nómbralo **`aurora-android`**, paquete `com.academia.android`, y guárdalo en `~/labs/android/aurora-android`.
- En `app/build.gradle.kts`, dentro de `dependencies { }`, agrega `implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.8.7")` y pulsa **Sync Now** antes de compilar en la Capa 2 del Tema 1.

> **De dónde venimos:** Empiezas desde cero absoluto en el proyecto **Aplicación del repartidor Android (aurora-android)** dentro de una única carpeta viva: `~/labs/android/aurora-android`. Crearemos esta carpeta y tu entorno inicial paso a paso dentro de la Capa 2 del Tema 1; todos los módulos siguientes evolucionan sobre esta misma carpeta sin archivos fantasma.

## Aprende construyendo

### Tema 1: Ciclo de vida de una Activity · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- identificar los callbacks principales del ciclo de vida de `ComponentActivity` (`onCreate`, `onStart`, `onResume`, `onPause`, `onStop`, `onDestroy`) y su orden exacto de invocación;
- decidir en qué callback inicializar vistas/listeners o liberar recursos costosos (cámara, sensores, listeners) sin provocar fugas de memoria;
- explicar por qué una propiedad simple dentro de una `Activity` se pierde al rotar la pantalla debido a la destrucción y recreación de la instancia.

> **Problema real:** Un usuario llena un formulario o mantiene un contador en una variable `var contador = 0` dentro de `MainActivity`, gira el teléfono para leer mejor y el valor vuelve a `0` de inmediato porque Android destruye la `Activity` actual y crea una nueva con el cambio de configuración.

> **Modelo mental:** Una `Activity` no es una caja permanente que guarda datos para siempre: es una ventana temporal que el sistema operativo crea, muestra, oculta y destruye cada vez que cambia la configuración (rotación, idioma, modo oscuro) o cuando necesita liberar memoria.

#### Glosario del tema

**ComponentActivity**
- **Definición técnica:** Clase base de AndroidX (`androidx.activity.ComponentActivity`) que integra soporte moderno para Jetpack Compose (`setContent`), `LifecycleOwner`, `ViewModelStoreOwner` y `SavedStateRegistryOwner`.
- **En palabras sencillas:** El contenedor principal de una pantalla Android moderna que conecta tu UI con los avisos del sistema operativo.
- **Ejemplo:** `class MainActivity : ComponentActivity()` sobrescribiendo `onCreate` para registrar la interfaz y observar logs de ciclo de vida.
- **Error típico:** Guardar estado de negocio mutable directamente como propiedades de la `Activity` asumiendo que la misma instancia vivirá mientras la pantalla esté abierta.

**Cambio de configuración (Configuration Change)**
- **Definición técnica:** Evento del sistema (rotación, redimensionado de ventana, cambio de tema oscuro o idioma) que provoca por defecto la destrucción de la `Activity` (`onPause` → `onStop` → `onDestroy`) y la creación de una nueva instancia (`onCreate` → `onStart` → `onResume`).
- **En palabras sencillas:** Un reinicio rápido de la pantalla para que Android vuelva a cargar los recursos y diseños adaptados a la nueva orientación o tamaño.
- **Ejemplo:** Girar el emulador de vertical a horizontal mientras observas `CicloDeVida` en `logcat` y ver aparecer `onDestroy` seguido inmediatamente de `onCreate`.
- **Error típico:** Bloquear la orientación vertical en el `AndroidManifest.xml` para "ocultar" el problema en lugar de separar el estado de la `Activity`.

**onCreate / onDestroy**
- **Definición técnica:** Callbacks simétricos que marcan la creación inicial de la instancia de `Activity` (donde se infla la UI) y su destrucción final antes de quedar elegible para recolección de basura.
- **En palabras sencillas:** El arranque y el apagado completo de esa instancia específica de la pantalla.
- **Ejemplo:** Registrar `Log.d(ETIQUETA, "onCreate")` tras `super.onCreate(savedInstanceState)` y comprobar en `onDestroy` si `isFinishing` es falso (rotación) o verdadero (cierre real).
- **Error típico:** Ejecutar trabajo pesado o abrir conexiones de red sin cancelar en `onCreate` y olvidar liberarlas en el callback simétrico correspondiente (`onStop` o `onDestroy`).

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    A["onCreate"] --> B["onStart"] --> C["onResume"] --> D["(en pantalla)"] --> E["onPause"] --> F["onStop"] --> G["onDestroy"]
    G -->|"rotación: destruye y recrea todo el ciclo"| A
```

1. **Arranque hasta primer plano (`onCreate` → `onStart` → `onResume`):** Al abrir la pantalla, `ComponentActivity` construye la instancia en `onCreate` (infla la UI y restaura `savedInstanceState`), la vuelve visible en `onStart` y le entrega el foco interactivo en `onResume`.
2. **Salida y liberación (`onPause` → `onStop` → `onDestroy`):** Cuando otra ventana cubre la pantalla o el usuario navega fuera, Android pausa la interacción en `onPause`, oculta la vista en `onStop` (momento ideal para soltar cámara, sensores o listeners costosos) y destruye la instancia en `onDestroy`.
3. **Efecto de la rotación:** Ante un cambio de configuración, el sistema ejecuta `onPause` → `onStop` → `onDestroy` sobre la instancia saliente y vuelve a entrar por `onCreate` en una instancia nueva; como consecuencia, cualquier propiedad mutable declarada dentro de `MainActivity` vuelve a su valor inicial si no se movió a un `ViewModel`.


> **En 60 segundos:** **Qué resuelve:** crear apps nativas Android modernas con Kotlin, Jetpack Compose y arquitectura reactiva resistente al ciclo de vida del sistema. **Úsalo** separando UI declarativa (`@Composable`) de estado (`ViewModel` + `StateFlow`). **Evita** guardar datos de pantalla dentro de la `Activity`.

> **Sí vs No:**
> - Sí — Aplica *state hoisting*, usa `ViewModel` + `StateFlow` para sobrevivir a rotaciones y ejecuta trabajo de red/BD en `viewModelScope`.
> - No — Bloquear orientación vertical para ocultar bugs de pérdida de estado ni ejecutar consultas de red en el hilo principal (`Main`).

> **Predice antes de ejecutar:** Si guardas un contador como `var clics = 0` directamente en `MainActivity` y el usuario gira el teléfono, ¿qué valor muestra al girar?
>
> Respuesta: **Vuelve a `0`.** Android destruye y recrea la instancia de `Activity` ante cambios de configuración; el estado de pantalla debe vivir en `ViewModel` o `rememberSaveable`.

> **Consejo de comunidad y producción:** En `r/androiddev` y los cursos de **MoureDev**, la regla más valiosa para empezar con buen pie es aprender Compose con estado unidireccional (UDF) desde el día 1 en lugar de mezclar vistas XML antiguas con Compose.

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

> **Si la terminal dice "comando no encontrado" (`PATH`):** cierra y abre una terminal nueva tras instalar; en Windows verifica *Variables de entorno → Path*, y en macOS Apple Silicon comprueba que `/opt/homebrew/bin` esté cargado en `~/.zshrc`.


[Laboratorio visual interactivo: Arquitectura Móvil (UDF, Ciclo de Vida y Offline-First)](/visuals/temas/mobile/ciclo-vida-estado-ui-lab.html)

#### Checklist de Cumplimiento para Tiendas (Google Play & App Store Compliance)
Antes de publicar en producción, audita tu app contra los motivos más frecuentes de rechazo:
- **Privacidad y Data Safety:** declara exactamente qué datos recolectas (ubicación, cámara, SDKs de analítica) y ofrece eliminación de cuenta dentro de la app si permites registro.
- **Permisos en contexto:** solicita ubicación/cámara solo en el instante en que el usuario dispara la acción, explicando el porqué y degradando limpiamente si se deniega.
- **Seguridad y transparencia IA:** nunca incluyas claves secretas en el APK/AAB y etiqueta con transparencia cualquier contenido o respuesta generada por IA.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: ninguno (creamos la carpeta y tu entorno inicial paso a paso en el bloque de abajo).

#### Paso 0 — Sitúate en tu proyecto Android vivo (creado en Android Studio)

```bash
cd ~/labs/android/aurora-android
test -f settings.gradle.kts && echo "Proyecto Android listo en $(pwd)"
```

> **Nota importante:** Si todavía no creaste `aurora-android`, hazlo ahora en Android Studio (**New Project → Empty Activity**, Compose + Kotlin, paquete `com.academia.android`, ruta `~/labs/android/aurora-android`) y añade `implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.8.7")` en `app/build.gradle.kts`.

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

> **Problema real:** El usuario marca tres filtros o suma puntos en una pantalla, gira el móvil para continuar y, aunque la `Activity` se recrea desde cero, la app debe seguir mostrando exactamente la misma instancia de estado sin repetir peticiones de red ni reiniciar el contador.

> **Modelo mental:** Si la `Activity` es una tienda temporal que se desmonta y vuelve a montar al rotar, el `ViewModel` es la bodega contigua (`ViewModelStore`): sobrevive mientras la pantalla siga activa en la pila, pero si el sistema operativo cierra todo el edificio (muerte de proceso), la bodega también desaparece.

#### Glosario del tema

**ViewModel**
- **Definición técnica:** Componente de Android Jetpack Architecture (`androidx.lifecycle.ViewModel`) diseñado para almacenar y gestionar datos relacionados con la UI de forma consciente del ciclo de vida, sobreviviendo a cambios de configuración.
- **En palabras sencillas:** Un contenedor de estado que vive fuera de la `Activity` para que tus datos no se borren cada vez que el usuario gira la pantalla.
- **Ejemplo:** `class TareasViewModel : ViewModel()` exponiendo `val contador = _contador.asStateFlow()`.
- **Error típico:** Guardar una referencia directa a `Context`, `Activity` o una `View` dentro del `ViewModel`, provocando memory leaks cuando la `Activity` vieja se destruye.

**ViewModelStore**
- **Definición técnica:** Almacén interno retenido por el framework entre instancias recreadas de una `Activity` o `NavBackStackEntry` durante un cambio de configuración, indexado por clave de clase.
- **En palabras sencillas:** El casillero seguro donde Android guarda tu `ViewModel` mientras destruye la `Activity` vieja y construye la nueva.
- **Ejemplo:** Al llamar `ViewModelProvider(this)[TareasViewModel::class.java]` antes y después de rotar, `System.identityHashCode(vm)` imprime exactamente el mismo identificador.
- **Error típico:** Instanciar el `ViewModel` manualmente con `TareasViewModel()` dentro de `onCreate`, lo cual evita el `ViewModelStore` y crea un objeto nuevo en cada rotación.

**MutableStateFlow / asStateFlow()**
- **Definición técnica:** Flujo observable caliente con estado (`MutableStateFlow` para escritura interna y `StateFlow` inmutable vía `asStateFlow()` para exposición pública) que siempre mantiene un último valor.
- **En palabras sencillas:** Una caja reactiva que solo el `ViewModel` puede modificar por dentro, mientras la pantalla únicamente puede leer su valor actual.
- **Ejemplo:** `private val _contador = MutableStateFlow(0)` junto con `val contador = _contador.asStateFlow()`.
- **Error típico:** Exponer `MutableStateFlow` como `public` para que la UI escriba directamente `_contador.value++`, rompiendo el encapsulamiento y dificultando depurar quién cambió el estado.

#### CÓMO FUNCIONA
Cuando ocurre una rotación, Android conserva el `ViewModelStore` asociado a la `Activity` mientras reemplaza la instancia visual. Al pedir `TareasViewModel` mediante `ViewModelProvider` (o `viewModel()` en Compose), recibes exactamente la misma referencia en memoria, conservando `_contador` intacto hasta que la `Activity` finaliza de verdad (`onCleared()`) o el sistema mata el proceso.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Problema real:** Un usuario busca `"urgente"` en el filtro de tareas, cambia momentáneamente a WhatsApp o Cámara y Android mata el proceso de tu app para liberar RAM. Al volver desde Recientes, un `ViewModel` normal arranca vacío y pierde el filtro que el usuario acababa de escribir.

> **Modelo mental:** `SavedStateHandle` es la libreta de bolsillo que el `ViewModel` entrega al sistema operativo antes de quedarse sin memoria: cuando Android mata el proceso y luego recrea tu app al volver a ella, te devuelve esa libreta intacta para que reconstruyas el punto exacto donde estaba el usuario.

#### Glosario del tema

**SavedStateHandle**
- **Definición técnica:** Mapa clave-valor (`androidx.lifecycle.SavedStateHandle`) inyectado por `ViewModelProvider` que se serializa automáticamente dentro del `Bundle` de estado guardado de la `Activity` o destino de navegación.
- **En palabras sencillas:** Un pequeño diccionario dentro del `ViewModel` que Android guarda en disco temporalmente si mata tu app en segundo plano.
- **Ejemplo:** `savedStateHandle["filtro"] = value` y lectura con `savedStateHandle["filtro"] ?: ""`.
- **Error típico:** Intentar guardar listas gigantes o modelos complejos sin `Parcelable`/`Serializable` dentro de `SavedStateHandle`, superando el límite de tamaño de `Bundle` (`TransactionTooLargeException`).

**Muerte de proceso (Process Death)**
- **Definición técnica:** Terminación del proceso Linux de la aplicación por parte del Low Memory Killer de Android cuando está en segundo plano y el sistema necesita RAM para la app activa.
- **En palabras sencillas:** El sistema cierra tu aplicación por detrás mientras el usuario usa otra app, pero recuerda en qué pantalla estaba para reabrirla luego.
- **Ejemplo:** Enviar la app a segundo plano con Home y ejecutar `adb shell am kill com.academia.android` antes de volver desde el selector de apps recientes.
- **Error típico:** Probar solo la rotación de pantalla durante desarrollo y asumir que el `ViewModel` basta para no perder nunca el estado de la UI.

#### CÓMO FUNCIONA
Cada escritura en `savedStateHandle["filtro"] = value` registra el valor en un mapa respaldado por el `SavedStateRegistry`. Cuando la app pasa a segundo plano (`onStop`), Android serializa ese `Bundle` en memoria del sistema. Si el proceso muere y el usuario regresa desde Recientes, el `ViewModel` nuevo recibe un `SavedStateHandle` precargado con `"filtro"`, restaurando el valor sin depender del `ViewModelStore` anterior.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Trampa común:** Guardar objetos pesados (como catálogos completos de productos o bitmaps) en `SavedStateHandle`. El `Bundle` subyacente comparte un búfer de transacción Binder limitado (~1 MB en total por proceso); guarda únicamente claves ligeras como IDs, pestaña activa o texto de filtro y recarga los datos pesados desde Room o red.

#### Ejercicio verificable 3
Básico. ¿Qué diferencia práctica existe entre almacenar `filtro` como propiedad privada normal en `TareasViewModel` versus leerlo y escribirlo mediante `savedStateHandle["filtro"]` tras ejecutar `adb shell am kill com.academia.android`?

<details>
<summary>Ver solución comentada</summary>

Una propiedad normal en el `ViewModel` solo vive en memoria dentro del `ViewModelStore`, por lo que sobrevive a la rotación pero se pierde por completo cuando `am kill` termina el proceso. En cambio, los valores escritos en `SavedStateHandle` se serializan en el `Bundle` del sistema y regresan restaurados cuando el usuario reabre la app desde Recientes.

</details>

**Respuesta esperada:** Con SavedStateHandle el filtro sobrevive a la muerte del proceso; con una propiedad normal en ViewModel se pierde.

</details>

> **Hacia dónde vamos:** En el [Módulo 1: Jetpack Compose](/curso/android/1) continuarás dentro de tu misma carpeta viva `~/labs/android/aurora-android` (sin empezar en carpetas desconectadas) para avanzar hacia **Jetpack Compose: UI declarativa**.
