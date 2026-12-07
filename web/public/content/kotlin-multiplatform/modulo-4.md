# Módulo 4: Compose Multiplatform — UI compartida

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Compose Multiplatform — UI compartida**, comprobando su comportamiento con pruebas reproducibles.

Cada tema se practica por separado con su propia repetición progresiva y su propio reto de memoria. El modelo reactivo de recomposición se verifica con `runComposeUiTest`, la API de pruebas real de Compose Multiplatform que ejecuta composición y recomposición de verdad sobre JVM/Skiko sin necesitar un emulador, para que la afirmación "solo el estado observable dispara recomposición" sea comprobable, no solo descrita.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Compose Multiplatform vs Jetpack Compose**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Compose Multiplatform — UI compartida**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Kotlin Multiplatform (KMP) comparte lógica de negocio, dominio, red y persistencia en `commonMain` compilando nativamente hacia JVM/Android y LLVM/iOS (sin puentes JS ni emulación de UI). Las dependencias específicas de plataforma se aíslan tras interfaces o mecanismos `expect`/`actual`, preservando UI 100% nativa en cada sistema. En este módulo aplicas exactamente ese principio al trabajar con **Compose Multiplatform — UI compartida**.

**Ficha conceptual (las 5 preguntas clave para Compose Multiplatform — UI compartida):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Compose Multiplatform — UI compartida** dentro de `kotlin-multiplatform`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Compose Multiplatform — UI compartida** en proyectos de kotlin multiplatform. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `kotlin-multiplatform`. |
| **Por qué se aplica aquí** | Porque dominar **Compose Multiplatform — UI compartida** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Compose Multiplatform — UI compartida**. |


### Tema 1: Compose Multiplatform vs Jetpack Compose · Avanzado · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar cómo `@Composable` en `commonMain` comparte árboles de UI declarativa entre Android, iOS y escritorio;
- distinguir los motores de renderizado subyacentes (Compose nativo en Android frente a Skia/Skiko en iOS y JVM);
- verificar componentes visuales en `commonTest` usando `runComposeUiTest`.

**Conceptos clave:** `@Composable`, `Skia`, `Skiko`, `runComposeUiTest`

**Problema real:** Un equipo intenta importar `android.widget.Toast` dentro de un `@Composable` en `commonMain`; aunque el código de UI es idéntico visualmente en Android e iOS, esa única importación impide compilar el target iOS.

**Modelo mental:** Compose Multiplatform separa la descripción declarativa de la interfaz (funciones `@Composable` puras en `commonMain`) del lienzo que dibuja los píxeles: Android usa su runtime nativo de Jetpack Compose e iOS/Desktop dibujan exactamente los mismos nodos sobre Skia embebido.

#### Conceptos clave
- **Compose Multiplatform:** Framework declarativo de JetBrains que extiende el compilador y runtime de Jetpack Compose para compilar UI compartida hacia Android, iOS, Desktop (JVM) y Web (Wasm/JS).
- **Skia / Skiko:** Motor gráfico 2D de código abierto (Skia) y su enlace Kotlin Multiplatform (Skiko) usado por Compose Multiplatform para renderizar en iOS y JVM Desktop.

#### REGLA PRÁCTICA
Compose Multiplatform es Jetpack Compose extendido: la misma anotación `@Composable` y la misma API declarativa funcionan en `commonMain`, pero el motor de renderizado que dibuja esa UI cambia según la plataforma (nativo en Android, Skia embebido en iOS/desktop). Por eso una dependencia exclusiva de Android dentro de una función compartida no es un error de Compose: es una dependencia de plataforma colada en código que debería compilar para todas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
┌── commonMain: @Composable fun PantallaTareas(...) ──┐
│  MISMA función, MISMA estructura declarativa          │
└──────────────┬─────────────────────────────┘
               ├── Android: motor nativo de Compose
               └── iOS: Skia embebido
```

```bash
mkdir -p aurora-kmp/shared/src/commonMain/kotlin/com/academia/kmp
cd aurora-kmp
```

```kotlin
// shared/src/commonMain/kotlin/com/academia/kmp/PantallaTareas.kt
package com.academia.kmp

import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable

@Composable
fun PantallaTareas(tareas: List<Tarea>) {
    LazyColumn {
        items(tareas) { tarea -> Text(tarea.titulo) }
    }
}
```

```kotlin
// shared/src/commonTest/kotlin/com/academia/kmp/PantallaTareasTest.kt
package com.academia.kmp

import androidx.compose.ui.test.ExperimentalTestApi
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.runComposeUiTest
import kotlin.test.Test

class PantallaTareasTest {

    @OptIn(ExperimentalTestApi::class)
    @Test
    fun `PantallaTareas renderiza un Text por cada tarea de la lista`() = runComposeUiTest {
        setContent {
            PantallaTareas(
                listOf(
                    Tarea(id = "1", titulo = "Comprar leche", completada = false),
                    Tarea(id = "2", titulo = "Pagar factura", completada = false),
                ),
            )
        }

        onNodeWithText("Comprar leche").assertExists()
        onNodeWithText("Pagar factura").assertExists()
    }
}
```

```bash
# Gradle ejecuta la composición real (misma función compartida) sobre Skiko en JVM
./gradlew :shared:jvmTest --tests "com.academia.kmp.PantallaTareasTest"
```

```kotlin
____
fun PantallaTareas(tareas: List<Tarea>) {
    LazyColumn { items(tareas) { tarea -> Text(tarea.titulo) } }
}
```

> **Trampa común:** Usar `items(tareas)` dentro de `LazyColumn` sin importar la función de extensión `androidx.compose.foundation.lazy.items`, o pasar listas sin `key = { it.id }`, lo que obliga a recomponer todos los ítems visibles ante cualquier inserción.

#### Ejercicio verificable 1
Avanzado. ¿Qué motor gráfico embebido utiliza Compose Multiplatform en iOS y Desktop JVM para renderizar la UI declarada en `commonMain`?

<details>
<summary>Ver solución comentada</summary>

Skia (a través de la biblioteca Skiko), permitiendo dibujar exactamente los mismos componentes declarativos fuera del runtime gráfico exclusivo de Android.

</details>

**Respuesta esperada:** Skia

</details>

### Tema 2: Estado y recomposición — mutableStateOf y por qué la UI se redibuja · Avanzado · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir entre variables locales comunes (que Compose no observa) y `mutableStateOf` envuelto en `remember`;
- explicar cómo el sistema de snapshots de Compose dispara recomposición únicamente cuando cambia el valor leído;
- comprobar mediante `runComposeUiTest` que asignar un valor idéntico evita recomposiciones innecesarias.

**Conceptos clave:** `mutableStateOf`, `remember`, `recomposición`, `optimización por igualdad`

**Problema real:** Al pulsar un botón que incrementa `var contador = 0` sin `mutableStateOf`, el número en memoria cambia pero la pantalla nunca se actualiza; por otro lado, mutar objetos in-place sin cambiar su referencia evita que Compose detecte el cambio.

**Modelo mental:** `remember { mutableStateOf(0) }` crea una casilla con timbre conectado al runtime de Compose: cada `@Composable` que lee `.value` queda suscrito al timbre; cuando escribes un valor distinto suena el timbre y se recompone solo ese alcance, pero si escribes exactamente el mismo valor (`equals` es `true`) el timbre no suena.

#### Conceptos clave
- **`mutableStateOf`:** Contenedor observable `MutableState<T>` integrado al sistema de *snapshots* de Compose que registra lecturas durante la composición y notifica escrituras distintas.
- **recomposición:** Re-ejecución selectiva de las funciones `@Composable` que leyeron un estado modificado tras el último cuadro.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  A["contador.valor = 1"] --> B{"¿nuevo valor distinto?"}
  B -->|sí| C[notifica observadores: recomposición]
  B -->|no, mismo valor| D[no hace nada: optimización]
```

1. **Escritura sobre estado observable:** Al asignar `contador.value = 1` en un objeto creado con `remember { mutableStateOf(0) }`, Compose intercepta la mutación dentro de su sistema de *snapshots*.
2. **Comparación por igualdad estructural:** El runtime evalúa si el nuevo valor es distinto al anterior (`!=`); si es idéntico, descarta la notificación y evita trabajo innecesario de renderizado.
3. **Recomposición dirigida:** Solo cuando el valor cambia efectivamente, Compose invalida y vuelve a ejecutar únicamente los alcances `@Composable` que leyeron `.value`, actualizando la UI sin redibujar toda la pantalla.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p aurora-kmp/shared/src/commonMain/kotlin/com/academia/kmp
cd aurora-kmp
```

```kotlin
// shared/src/commonMain/kotlin/com/academia/kmp/PantallaContador.kt
package com.academia.kmp

import androidx.compose.foundation.layout.Column
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue

@Composable
fun PantallaContador() {
    var contador by remember { mutableStateOf(0) }
    Column {
        Text("Tareas completadas: $contador")
        Button(onClick = { contador++ }) { Text("Completar tarea") }
    }
}
```

```kotlin
// shared/src/commonTest/kotlin/com/academia/kmp/PantallaContadorTest.kt
package com.academia.kmp

import androidx.compose.ui.test.ExperimentalTestApi
import androidx.compose.ui.test.assertTextEquals
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.runComposeUiTest
import kotlin.test.Test

class PantallaContadorTest {

    @OptIn(ExperimentalTestApi::class)
    @Test
    fun `cada click actualiza el texto en pantalla`() = runComposeUiTest {
        setContent { PantallaContador() }

        onNodeWithText("Tareas completadas: 0").assertExists()
        onNodeWithText("Completar tarea").performClick()
        onNodeWithText("Tareas completadas: 1").assertExists()
        onNodeWithText("Completar tarea").performClick()
        onNodeWithText("Tareas completadas: 2").assertExists()
    }
}
```

```bash
# Gradle ejecuta clicks reales y verifica recomposición sobre Skiko en JVM
./gradlew :shared:jvmTest --tests "com.academia.kmp.PantallaContadorTest"
```

```kotlin
// shared/src/commonTest/kotlin/com/academia/kmp/OptimizacionIgualdadTest.kt
package com.academia.kmp

import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.test.ExperimentalTestApi
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.runComposeUiTest
import kotlin.test.Test

class OptimizacionIgualdadTest {

    @OptIn(ExperimentalTestApi::class)
    @Test
    fun `asignar el mismo valor no dispara una recomposicion adicional`() = runComposeUiTest {
        var recomposiciones = 0
        val contador = mutableStateOf(0)

        setContent {
            recomposiciones++
            Text("valor: ${contador.value}")
        }

        val recomposicionesIniciales = recomposiciones
        contador.value = 1
        waitForIdle()
        contador.value = 1 // mismo valor: NO debería disparar otra recomposición
        waitForIdle()

        onNodeWithText("valor: 1").assertExists()
        // solo UNA recomposición adicional pese a DOS asignaciones (una repetida)
        check(recomposiciones == recomposicionesIniciales + 1) {
            "se esperaba 1 recomposición adicional, ocurrieron ${recomposiciones - recomposicionesIniciales}"
        }
    }
}
```

> **Trampa común:** Usar `mutableStateOf` dentro de un `@Composable` sin envolverlo en `remember { ... }`: en cada recomposición la variable se reinicializa al valor inicial y el contador vuelve a `0` tras pulsar el botón.

#### Ejercicio verificable 2
Avanzado. Si un `MutableState<Int>` vale `1` y ejecutas `contador.value = 1` en Compose Multiplatform, ¿dispara una recomposición adicional?

<details>
<summary>Ver solución comentada</summary>

No. Compose compara el valor nuevo contra el anterior usando igualdad estructural (`equals`) por defecto y omite la recomposición si no hubo cambio real.

</details>

**Respuesta esperada:** No

</details>

### Tema 3: Theming y navegación compartidos · Avanzado · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- encapsular paletas de color y estilos en un composable `AppTheme` dentro de `commonMain`;
- compartir un grafo de navegación multiplataforma para evitar rutas divergentes entre Android e iOS;
- verificar mediante `runComposeUiTest` que múltiples árboles de composición leen exactamente el mismo `MaterialTheme.colorScheme`.

**Problema real:** Android usa un tono púrpura `#7F52FF` en XML y iOS usa `#8050FF` en Asset Catalog; además cada equipo define nombres distintos para los parámetros de navegación entre pantallas, causando inconsistencias visuales y enlaces rotos.

**Modelo mental:** `AppTheme` propaga colores y tipografía hacia abajo mediante `CompositionLocal` en el árbol de Compose: cualquier pantalla hija en Android, iOS o Desktop lee el mismo `MaterialTheme.colorScheme.primary` sin acoplarse al mecanismo nativo de temas de cada sistema operativo.

#### Conceptos clave
- **`AppTheme` compartido:** Función `@Composable` en `commonMain` que envuelve su `content` con `MaterialTheme(colorScheme = ...)` inyectando colores, tipografía y formas en todo el subárbol.
- **`lightColorScheme`:** Constructor de Material 3 en Compose que define los tokens de color (`primary`, `background`, `onBackground`) para tema claro multiplataforma.

#### LA ANALOGÍA
**Conceptos clave:** un único esquema de diseño, grafo de navegación declarado una vez.

`@Composable fun AppTheme(content: @Composable () -> Unit) { MaterialTheme(colorScheme = esquemaColoresCompartido, content = content) }` define un theme (colores, tipografía, formas) una única vez en código compartido, aplicado consistentemente sin importar en qué plataforma se renderice. Librerías de navegación compatibles con KMP (como Voyager) permiten definir el grafo completo de navegación (qué pantallas existen, cómo se conectan, qué parámetros se pasan) una única vez en código compartido, en vez de mantener dos implementaciones de navegación separadas y potencialmente divergentes.

**Analogía:** un theme compartido es un manual de identidad visual corporativa aplicado consistentemente en todas las sucursales de una empresa; un grafo de navegación compartido es un mapa único del recorrido completo de un edificio, válido para cualquier visitante sin importar por cuál entrada haya ingresado.

**Diagrama:**

```
┌── AppTheme (commonMain): un único esquema de colores ──┐
│  Android: se renderiza con el motor nativo               │
│  iOS: se renderiza con Skia                              │
│  MISMO resultado visual en ambos                          │
└─────────────────────────────────────────────────┘
```

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
┌── AppTheme (commonMain): un único esquema de colores ──┐
│  Android: se renderiza con el motor nativo               │
│  iOS: se renderiza con Skia                              │
│  MISMO resultado visual en ambos                          │
└─────────────────────────────────────────────────┘
```

```bash
mkdir -p aurora-kmp/shared/src/commonMain/kotlin/com/academia/kmp
cd aurora-kmp
```

```kotlin
// shared/src/commonMain/kotlin/com/academia/kmp/AppTheme.kt
package com.academia.kmp

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

val esquemaColoresCompartido = lightColorScheme(
    primary = Color(0xFF7F52FF),
    background = Color(0xFF1A1A2E),
    onBackground = Color(0xFFFFFFFF),
)

@Composable
fun AppTheme(content: @Composable () -> Unit) {
    MaterialTheme(colorScheme = esquemaColoresCompartido, content = content)
}
```

```kotlin
// shared/src/commonTest/kotlin/com/academia/kmp/AppThemeTest.kt
package com.academia.kmp

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.test.ExperimentalTestApi
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.runComposeUiTest
import kotlin.test.Test
import kotlin.test.assertEquals

@Composable
private fun MuestraColorPrimario() {
    val color = MaterialTheme.colorScheme.primary
    Text("color:${color.value}")
}

class AppThemeTest {

    @OptIn(ExperimentalTestApi::class)
    @Test
    fun `dos composiciones distintas leen el mismo color primario compartido`() = runComposeUiTest {
        var colorLeidoUno: ULong? = null
        var colorLeidoDos: ULong? = null

        setContent {
            AppTheme { colorLeidoUno = MaterialTheme.colorScheme.primary.value }
        }
        val primeraLectura = colorLeidoUno

        setContent {
            AppTheme { colorLeidoDos = MaterialTheme.colorScheme.primary.value }
        }

        assertEquals(primeraLectura, colorLeidoDos)
    }
}
```

```bash
# Gradle compone dos árboles independientes y confirma que ambos leen el mismo color
./gradlew :shared:jvmTest --tests "com.academia.kmp.AppThemeTest"
```

```kotlin
@Composable
fun AppTheme(content: @Composable () -> Unit) {
    MaterialTheme(colorScheme = ____, content = content)
}
```

**Trampa común:** Leer `MaterialTheme.colorScheme` fuera o por encima del bloque `AppTheme { ... }` en lugar de dentro de sus hijos: los composables hermanos o padres reciben los colores por defecto de Material en vez de tu paleta corporativa.

#### Ejercicio verificable 3
Avanzado. Completa el parámetro faltante para aplicar el esquema compartido dentro de `AppTheme`: `MaterialTheme(colorScheme = ____, content = content)`

<details>
<summary>Ver solución comentada</summary>

`esquemaColoresCompartido`, que es el `ColorScheme` definido en `commonMain` mediante `lightColorScheme(...)`.

</details>

**Respuesta esperada:** esquemaColoresCompartido

</details>

### Tema 4: Limitaciones en iOS y otros targets · Avanzado · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- evaluar qué pantallas conviene escribir en Compose Multiplatform compartido frente a UI nativa (SwiftUI/UIKit);
- identificar integraciones exclusivas del sistema operativo (Apple Pay, WidgetKit, Live Activities) que requieren puente nativo;
- documentar y probar criterios objetivos de frontera entre UI compartida y capacidades nativas.

**Conceptos clave:** `SwiftUI`, `capacidad nativa exclusiva`, `criterio de frontera`, `UI compartida`

**Problema real:** Intentar replicar en Compose Multiplatform un botón de Apple Pay o un widget de pantalla de inicio de iOS es imposible o viola guías de Apple, mientras que reescribir 40 formularios estándar en SwiftUI y Jetpack Compose por separado duplica costos sin aportar valor.

**Modelo mental:** La UI estándar (listas, formularios, tarjetas, dashboards) vive con máximo retorno en Compose Multiplatform; solo las capacidades atadas al ecosistema del sistema operativo (Apple Pay, widgets, biometría del sistema o extensiones) cruzan una interfaz `expect`/`actual` o se envuelven desde SwiftUI.

#### Conceptos clave
- **capacidad exclusiva del sistema:** Funcionalidad ligada a frameworks propietarios de un solo SO que carece de equivalente portable en el lienzo Skia compartido.
- **Compose Multiplatform para iOS:** Soporte estable (desde 1.8.0) para renderizar árboles `@Composable` dentro de `UIViewController` en aplicaciones Apple.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
┌── Android: Compose Multiplatform sobre el motor nativo, estable ────────┐
├── iOS: Compose Multiplatform sobre Skia embebido, estable desde 1.8.0 ──┤
│      └─ ciertos casos (push nativo, Apple Pay) requieren SwiftUI ────┘  │
└── Desktop / Web: targets adicionales con madurez relativa a evaluar ────┘
```

```bash
mkdir -p aurora-kmp/shared/src/commonMain/kotlin/com/academia/kmp
cd aurora-kmp
```

```kotlin
// shared/src/commonMain/kotlin/com/academia/kmp/MapaDecisionUI.kt
package com.academia.kmp

// documenta el criterio: capacidad exclusiva del sistema -> SwiftUI nativo o expect/actual
// UI declarativa estándar (listas, texto, botones, formularios) -> Compose Multiplatform compartido
enum class TipoIntegracion { UI_ESTANDAR, CAPACIDAD_EXCLUSIVA_SISTEMA }

val casosClasificados: Map<String, TipoIntegracion> = mapOf(
    "Lista de tareas con texto y checkboxes" to TipoIntegracion.UI_ESTANDAR,
    "Widget de pantalla de inicio en iOS" to TipoIntegracion.CAPACIDAD_EXCLUSIVA_SISTEMA,
    "Formulario de login con validación" to TipoIntegracion.UI_ESTANDAR,
    "Integración con Apple Pay" to TipoIntegracion.CAPACIDAD_EXCLUSIVA_SISTEMA,
    "Pantalla de detalle con theme compartido" to TipoIntegracion.UI_ESTANDAR,
    "Notificación push nativa personalizada" to TipoIntegracion.CAPACIDAD_EXCLUSIVA_SISTEMA,
)
```

```bash
# Gradle compila el mapa de clasificación en commonMain
./gradlew :shared:compileKotlinMetadata
```

```kotlin
// shared/src/commonTest/kotlin/com/academia/kmp/MapaDecisionUITest.kt
package com.academia.kmp

import kotlin.test.Test
import kotlin.test.assertEquals

class MapaDecisionUITest {

    @Test
    fun `exactamente 3 de 6 casos requieren integracion nativa puntual`() {
        val necesitanPuente = casosClasificados.values.count { it == TipoIntegracion.CAPACIDAD_EXCLUSIVA_SISTEMA }

        assertEquals(6, casosClasificados.size)
        assertEquals(3, necesitanPuente)
    }
}
```

```bash
./gradlew :shared:jvmTest --tests "com.academia.kmp.MapaDecisionUITest"
```

**Trampa común:** Forzar el 100 % de la app en código compartido incluyendo diálogos del sistema, widgets o flujos de pago nativos, terminando con wrappers frágiles que se rompen en cada actualización mayor de iOS.

#### Ejercicio verificable 4
Avanzado. Según el criterio de arquitectura de UI en KMP, ¿una integración con Apple Pay debe implementarse como UI declarativa compartida (`UI_ESTANDAR`) o como capacidad nativa exclusiva (`CAPACIDAD_EXCLUSIVA_SISTEMA`)?

<details>
<summary>Ver solución comentada</summary>

`CAPACIDAD_EXCLUSIVA_SISTEMA`, porque Apple Pay exige PassKit y flujos nativos autorizados exclusivamente por iOS mediante Swift/UIKit o un puente `expect`/`actual`.

</details>

**Respuesta esperada:** CAPACIDAD_EXCLUSIVA_SISTEMA

</details>

### Tema 5: Recursos y localización en Compose Multiplatform: textos, imágenes y plurales comunes · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- organizar cadenas traducibles, plurales e imágenes dentro de `commonMain/composeResources/`;
- generar y consumir la clase tipada `Res` con `stringResource`, `pluralStringResource` y `painterResource`;
- comprobar que el idioma y las reglas de pluralización se adaptan automáticamente al locale de Android, iOS y escritorio.

**Problema real:** Duplicar `strings.xml` en Android y `Localizable.strings` en iOS hace que los textos diverjan con el tiempo y obliga a mantener dos scripts de traducción para la misma pantalla compartida.

**Modelo mental:** `composeResources` compila en tiempo de build todos los XML e imágenes comunes dentro de una clase Kotlin generada llamada `Res`: en lugar de buscar claves por string en runtime, los composables referencian `Res.string.saludo` con seguridad de tipos en todos los targets.

#### Conceptos clave
- **`composeResources`:** Directorio estándar en `commonMain` procesado por el plugin de recursos de Compose Multiplatform para generar accesores tipados en `Res`.
- **`pluralStringResource`:** Composable que selecciona la variante gramatical (`one`, `other`, etc.) de un recurso `<plurals>` según el idioma activo y la cantidad suministrada.

#### CÓMO FUNCIONA
Tras ejecutar `:composeApp:generateComposeResClass`, Gradle inspecciona `values/strings.xml`, calificadores como `values-en/` y `drawable/`, generando propiedades en `Res.string`, `Res.plurals` y `Res.drawable` listas para importar en `commonMain`.

#### LA ANALOGÍA
**Conceptos clave:** `composeResources`, `values/strings.xml`, calificador de idioma (`values-en`), `Res.string`, `stringResource`, `pluralStringResource`, `painterResource`.

Los recursos comunes viven en `commonMain/composeResources/`:

- `values/strings.xml` con los textos por defecto y `values-en/strings.xml` con los de inglés (el **calificador** del nombre de la carpeta elige el idioma).
- `<plurals>` para textos que cambian con la cantidad.
- `drawable/` para imágenes (PNG, JPG, XML vectorial, SVG).

Al compilar, Gradle genera la clase **`Res`** con accesos con tipos: `Res.string.entregar`, `Res.drawable.camion`. En los composables se leen con `stringResource(...)`, `pluralStringResource(...)` y `painterResource(...)`. El idioma se toma del sistema en cada plataforma.

**Analogía:** `composeResources` es la bodega central de etiquetas: cada tienda (plataforma) toma de ahí la etiqueta del idioma de su cliente. La analogía falla en que la bodega se arma al compilar: un recurso nuevo no aparece en `Res` hasta el siguiente build.

**Límite de uso:** no pongas en recursos textos que vienen del servidor. Los nombres de recursos deben ser identificadores válidos de Kotlin (sin guiones).

```mermaid
flowchart TB
    R["commonMain/composeResources"] --> V["values/strings.xml (es)"]
    R --> E["values-en/strings.xml"]
    R --> D["drawable/camion.xml"]
    V & E & D -->|"build"| RES["clase Res generada"]
    RES --> A["Android"] & I["iOS"] & DK["Escritorio"]
```

#### CÓMO FUNCIONA

1. **Centralización de recursos en `commonMain/composeResources`:** Colocas textos por idioma (`values/strings.xml`, `values-en/strings.xml`) e íconos vectoriales (`drawable/camion.xml`) una sola vez dentro del módulo compartido.
2. **Generación tipada en compilación:** Al construir el proyecto, Compose Multiplatform procesa esos archivos y genera la clase Kotlin `Res` con referencias verificadas (`Res.string.*`, `Res.plurals.*`, `Res.drawable.*`).
3. **Resolución automática por plataforma e idioma:** Los composables leen `stringResource`, `pluralStringResource` o `painterResource` y el runtime empaquetado selecciona la variante correspondiente al *locale* del dispositivo en Android, iOS y escritorio.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```xml
<resources>
    <string name="entregar">Entregar</string>
    <string name="saludo">Hola, %1$s</string>
    <plurals name="pendientes">
        <item quantity="one">%1$d entrega pendiente</item>
        <item quantity="other">%1$d entregas pendientes</item>
    </plurals>
</resources>
```

```xml
<resources>
    <string name="entregar">Deliver</string>
    <string name="saludo">Hi, %1$s</string>
    <plurals name="pendientes">
        <item quantity="one">%1$d pending delivery</item>
        <item quantity="other">%1$d pending deliveries</item>
    </plurals>
</resources>
```

```kotlin
package co.rutaflow.ui

import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.Column
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import org.jetbrains.compose.resources.painterResource
import org.jetbrains.compose.resources.pluralStringResource
import org.jetbrains.compose.resources.stringResource
import rutaflow.composeapp.generated.resources.*

@Composable
fun Encabezado(conductor: String, pendientes: Int, alEntregar: () -> Unit) {
    Column {
        Image(painterResource(Res.drawable.camion), contentDescription = null)
        Text(stringResource(Res.string.saludo, conductor))
        Text(pluralStringResource(Res.plurals.pendientes, pendientes, pendientes))
        Button(onClick = alEntregar) { Text(stringResource(Res.string.entregar)) }
    }
}
```

```bash
./gradlew :composeApp:generateComposeResClass
./gradlew :composeApp:run              # escritorio
./gradlew :composeApp:installDebug     # Android
```

```text
Con el sistema en español y 1 pendiente: «Hola, Ana», «1 entrega pendiente», botón «Entregar».
Con el sistema en inglés y 3 pendientes: «Hi, Ana», «3 pending deliveries», botón «Deliver».
El mismo resultado en Android, iOS y escritorio.
```

**Trampa común:** Nombrar archivos en `drawable/` con guiones medios (`icono-camion.svg`) o mayúsculas: Gradle exige identificadores válidos en snake_case minúscula (`icono_camion.svg`) para poder generar las propiedades de la clase `Res`.

#### Ejercicio verificable 5
Avanzado. ¿Qué función `@Composable` de `org.jetbrains.compose.resources` usas para resolver `<plurals name="pendientes">` ajustando tanto la forma gramatical como el argumento numérico `%1$d`?

<details>
<summary>Ver solución comentada</summary>

`pluralStringResource(Res.plurals.pendientes, cantidad, cantidad)`, pasando primero la referencia del recurso, luego la cantidad que selecciona `one`/`other` y finalmente los argumentos de formato.

</details>

**Respuesta esperada:** pluralStringResource

</details>

### Tema 6: Accesibilidad en Compose Multiplatform: semántica que funciona con TalkBack y VoiceOver · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- agrupar elementos visuales relacionados en un solo nodo accesible usando `semantics(mergeDescendants = true)`;
- describir estado y acción con `stateDescription`, `heading()` y `onClickLabel` para TalkBack y VoiceOver;
- automatizar aserciones de accesibilidad en `commonTest` con `runComposeUiTest` y `SemanticsMatcher`.

**Conceptos clave:** `semantics`, `mergeDescendants`, `stateDescription`, `TalkBack / VoiceOver`

**Problema real:** Un lector de pantalla recorre una tarjeta de envío anunciando por separado «ícono sin descripción, ENV-42, ícono, botón sin etiqueta», confundiendo a personas con discapacidad visual sobre qué hará el toque.

**Modelo mental:** Cada árbol de Compose mantiene en paralelo un árbol semántico que TalkBack (Android) y VoiceOver (iOS) leen en voz alta: con `mergeDescendants = true` fusionas los hijos en una única oración coherente y con `stateDescription` + `onClickLabel` anuncias estado y acción en lugar de decorar con texto innecesario.

#### Conceptos clave
- **`mergeDescendants = true`:** Propiedad del modificador `semantics` que consolida la semántica de los composables descendientes en el nodo contenedor padre para lectores de pantalla.
- **`stateDescription`:** Propiedad semántica de Compose que comunica el estado actual de un componente interactivo más allá de su texto fijo.

#### CÓMO FUNCIONA
```mermaid
flowchart TB
    C["TarjetaEnvio (mergeDescendants)"] --> T["Text: ENV-42 (heading)"]
    C --> I["Icon: estado (stateDescription)"]
    C --> B["clickable: onClickLabel 'marcar como entregado'"]
    C -->|"TalkBack / VoiceOver"| L["'ENV-42, en ruta, marcar como entregado'"]
```

1. **Agrupación en un único foco con `mergeDescendants`:** Al aplicar `Modifier.semantics(mergeDescendants = true)` sobre `TarjetaEnvio`, Compose fusiona las propiedades semánticas del título (`heading`), el estado del ícono (`stateDescription`) y la acción táctil (`onClickLabel`) en un solo nodo accesible.
2. **Traductor multiplataforma hacia servicios nativos:** Compose Multiplatform proyecta ese mismo árbol semántico hacia el protocolo de accesibilidad de cada sistema (TalkBack en Android y VoiceOver en iOS) sin duplicar código por plataforma.
3. **Resultado coherente para el usuario:** En vez de obligar a deslizar por cuatro fragmentos aislados o anunciar íconos sin etiqueta, el lector verbaliza una sola frase comprensible: *"ENV-42, en ruta, marcar como entregado"*.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```kotlin
package co.rutaflow.ui

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.LocalShipping
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.unit.dp

@Composable
fun TarjetaEnvio(codigo: String, entregado: Boolean, alMarcar: () -> Unit) {
    val estado = if (entregado) "entregado" else "en ruta"
    Row(
        Modifier
            .clickable(onClickLabel = "marcar como entregado", role = Role.Button, onClick = alMarcar)
            .semantics(mergeDescendants = true) { stateDescription = estado } // una sola lectura
            .padding(16.dp),
    ) {
        Icon(if (entregado) Icons.Default.CheckCircle else Icons.Default.LocalShipping, contentDescription = null) // el estado ya se dice
        Text(codigo, Modifier.semantics { heading() })
    }
}
```

```kotlin
package co.rutaflow.ui

import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.*
import kotlin.test.Test

class TarjetaEnvioTest {
    @OptIn(ExperimentalTestApi::class)
    @Test fun seLeeComoUnaUnidadConEstado() = runComposeUiTest {
        setContent { TarjetaEnvio("ENV-42", entregado = false) {} }
        onNode(hasStateDescription("en ruta") and hasClickAction())
            .assertTextContains("ENV-42")
            .assert(SemanticsMatcher.keyIsDefined(SemanticsProperties.Role))
    }
}
```

```bash
./gradlew :composeApp:jvmTest
./gradlew :composeApp:installDebug   # luego activa TalkBack y toca la tarjeta
```

```text
./gradlew :composeApp:jvmTest pasa la prueba seLeeComoUnaUnidadConEstado.
TalkBack lee: «ENV-42, en ruta, botón. Toca dos veces para marcar como entregado».
VoiceOver lee una frase equivalente en iOS.
```

**Trampa común:** Asignar un `contentDescription` redundante al `Icon` decorativo cuando el contenedor padre ya declara `stateDescription`, o olvidar `Role.Button` en `.clickable(...)`, provocando lecturas repetitivas o falta de contexto interactivo.

#### Ejercicio verificable 6
Avanzado. ¿Qué parámetro de `Modifier.semantics(...)` permite que TalkBack y VoiceOver lean todos los textos y estados de una tarjeta como una única unidad en vez de foco por foco?

<details>
<summary>Ver solución comentada</summary>

`mergeDescendants = true`, que fusiona la información semántica de los hijos en el nodo padre.

</details>

**Respuesta esperada:** mergeDescendants = true

</details>

### Tema 7: Compose Hot Reload: ver cambios de la interfaz sin reiniciar la app · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- configurar el target `jvm("desktop")` junto con Compose Hot Reload en el proyecto multiplataforma;
- ejecutar `:composeApp:hotRunDesktop --auto` para ver cambios visuales segundos después de guardar sin reiniciar el proceso;
- identificar qué cambios preservan el estado en memoria (`remember`) y cuáles exigen reinicio completo.

**Conceptos clave:** `Compose Hot Reload`, `jvm("desktop")`, `hotRunDesktop`, `estado preservado`

**Problema real:** Ajustar márgenes, tipografía y espaciados recompilando e instalando en el emulador de Android o simulador de iOS toma 30–60 segundos por iteración y destruye el estado del formulario en cada prueba.

**Modelo mental:** Compose Hot Reload corre la misma UI de `commonMain` sobre la JVM de escritorio con un agente que recarga únicamente las funciones modificadas tras guardar: la ventana conserva intacto el árbol de `remember { mutableStateOf(...) }` mientras recompone con los nuevos paddings o textos.

#### Conceptos clave
- **Compose Hot Reload:** Herramienta oficial del ecosistema Compose Multiplatform que realiza compilación incremental y reemplazo de código en caliente sobre el target JVM Desktop preservando el estado de composición.
- **`jvm("desktop")`:** Target JVM de Gradle habilitado en un módulo KMP para ejecutar la aplicación Compose Multiplatform de escritorio.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    E["Editar TarjetaEnvio.kt"] --> G["Guardar"]
    G --> C["Compilación incremental"]
    C --> J["JVM en ejecución: código reemplazado"]
    J --> R["Recomposición con estado preservado"]
```

1. **Compilación incremental al guardar:** Cuando modificas un composable en `TarjetaEnvio.kt` y guardas, Compose Hot Reload compila únicamente el delta de código cambiado sin reconstruir toda la aplicación ni desplegar en un emulador.
2. **Reemplazo en caliente sobre la JVM de escritorio:** El agente de `hotRunDesktop` inyecta las clases actualizadas dentro del proceso JVM que ya está ejecutando la UI compartida de `commonMain`.
3. **Recomposición sin perder estado:** Compose dispara una recomposición de los nodos afectados preservando el árbol de `remember { mutableStateOf(...) }`, de modo que ves el nuevo diseño en segundos sin volver a rellenar formularios ni navegar de nuevo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```kotlin
plugins {
    alias(libs.plugins.kotlin.multiplatform)
    alias(libs.plugins.compose.multiplatform)
    alias(libs.plugins.compose.compiler)
    alias(libs.plugins.compose.hot.reload) // en versiones donde no viene incluido
}

kotlin {
    jvm("desktop")
    // ... targets de Android e iOS
}
```

```kotlin
package co.rutaflow.ui

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

@Composable
fun FormularioNota() {
    var nota by remember { mutableStateOf("") } // este estado sobrevive a la recarga
    Column(Modifier.padding(16.dp)) {             // cambia 16 por 32 y guarda
        Text("Nota para el cliente")              // cambia el texto y guarda
        OutlinedTextField(value = nota, onValueChange = { nota = it })
    }
}
```

```bash
./gradlew :composeApp:hotRunDesktop --auto
# escribe algo en el campo, cambia el padding o el texto en el código y guarda
```

```text
La ventana de escritorio se actualiza uno o dos segundos después de guardar, sin cerrarse.
El texto escrito en el campo sigue ahí tras cambiar el padding de 16 a 32.
Al agregar una dependencia nueva en Gradle, la herramienta pide reiniciar.
```

**Trampa común:** Intentar usar Compose Hot Reload sin declarar un target `jvm()` en el módulo Compose o esperar que recargue en caliente cambios en `build.gradle.kts` (nuevas dependencias o recursos nativos de iOS), que siempre requieren reiniciar la sesión.

#### Ejercicio verificable 7
Avanzado. ¿Sobre qué target de compilación ejecuta Compose Hot Reload los cambios incrementales de UI preservando `remember`?

<details>
<summary>Ver solución comentada</summary>

Sobre el target `jvm` (escritorio), porque aprovecha la recarga dinámica de clases en la JVM antes de recompilar para móviles.

</details>

**Respuesta esperada:** jvm

</details>

### Tema 8: Deep links en Compose Multiplatform: abrir una pantalla desde un enlace · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- declarar rutas tipadas con `@Serializable` y asociar `navDeepLink` en el `NavHost` compartido de `commonMain`;
- registrar el esquema de URL personalizado (`rutaflow://envio`) tanto en `AndroidManifest.xml` como en `Info.plist` de iOS;
- validar entradas de deep link y probar la apertura directa mediante `adb` y `xcrun simctl`.

**Conceptos clave:** `navDeepLink`, `NavHost`, `AndroidManifest.xml`, `CFBundleURLSchemes`

**Problema real:** El usuario toca un enlace `rutaflow://envio/ENV-42` en un SMS; en Android la app abre una segunda instancia o ignora el código, mientras que en iOS Safari muestra «no se puede abrir la página» porque falta registrar el esquema en `Info.plist`.

**Modelo mental:** El deep link viaja en dos tramos: primero el sistema operativo (Android `intent-filter` o iOS `CFBundleURLTypes`) intercepta la URL y despierta la app; después, el `NavHost` compartido en `commonMain` traduce esa URI a una ruta tipada `DetalleEnvio(codigo)` y valida el parámetro antes de renderizar.

#### Conceptos clave
- **`navDeepLink`:** Descriptor de ruta en `navigation-compose` que vincula un patrón de URI (`basePath`) con un destino tipado `@Serializable`.
- **`launchMode="singleTask"` y `CFBundleURLTypes`:** Configuraciones nativas equivalentes en Android (`AndroidManifest.xml`) e iOS (`Info.plist`) que registran el esquema URI para que el SO enrute el enlace a la app sin duplicar actividades.

#### CÓMO FUNCIONA
```mermaid
sequenceDiagram
    participant S as SMS
    participant P as Android / iOS
    participant N as NavController (común)
    participant D as DetalleEnvio
    S->>P: rutaflow://envio/ENV-42
    P->>N: navigate(NavUri)
    N->>D: codigo = ENV-42
```

1. **Intercepción del enlace por el sistema operativo:** Cuando el usuario pulsa `rutaflow://envio/ENV-42` en un SMS, Android (`intent-filter` con `launchMode="singleTask"`) o iOS (`CFBundleURLSchemes` en `Info.plist`) reconoce el esquema y entrega la URI a la aplicación.
2. **Traducción en el `NavController` común:** La capa de plataforma reenvía la URI al `NavHost` compartido en `commonMain` llamando a `navigate(NavUri)`.
3. **Extracción tipada del destino:** El grafo busca el `navDeepLink` que coincide con el patrón `rutaflow://envio/{codigo}`, extrae `codigo = "ENV-42"` y abre directamente la pantalla `DetalleEnvio` con ese parámetro.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```kotlin
package co.rutaflow.navegacion

import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.navigation.NavHostController
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.navDeepLink
import androidx.navigation.toRoute
import kotlinx.serialization.Serializable

@Serializable object ListaEnvios
@Serializable data class DetalleEnvio(val codigo: String)

@Composable
fun RutaFlowNav(nav: NavHostController) {
    NavHost(nav, startDestination = ListaEnvios) {
        composable<ListaEnvios> { Text("Lista de envíos") }
        composable<DetalleEnvio>(
            deepLinks = listOf(navDeepLink<DetalleEnvio>(basePath = "rutaflow://envio")),
        ) { entrada ->
            val codigo = entrada.toRoute<DetalleEnvio>().codigo
            if (Regex("ENV-\\d+").matches(codigo)) Text("Detalle de $codigo") else Text("Enlace no válido")
        }
    }
}
```

```xml
<activity android:name=".MainActivity" android:exported="true" android:launchMode="singleTask">
    <intent-filter>
        <action android:name="android.intent.action.VIEW" />
        <category android:name="android.intent.category.DEFAULT" />
        <category android:name="android.intent.category.BROWSABLE" />
        <data android:scheme="rutaflow" android:host="envio" />
    </intent-filter>
</activity>
```

```xml
<key>CFBundleURLTypes</key>
<array>
    <dict>
        <key>CFBundleURLSchemes</key>
        <array><string>rutaflow</string></array>
    </dict>
</array>
```

```bash
./gradlew :composeApp:installDebug
adb shell am start -W -a android.intent.action.VIEW -d "rutaflow://envio/ENV-42"
xcrun simctl openurl booted "rutaflow://envio/ENV-42"
```

```text
`adb shell am start ... rutaflow://envio/ENV-42` abre la app directamente en «Detalle de ENV-42».
`xcrun simctl openurl booted ...` hace lo mismo en el simulador de iOS.
`rutaflow://envio/abc` muestra «Enlace no válido».
```

**Trampa común:** Confiar ciegamente en el parámetro extraído de un deep link externo sin validarlo (por ejemplo con `Regex("ENV-\\d+")`) o dejar `MainActivity` en modo `standard` en Android, abriendo copias apiladas de la aplicación al tocar varios enlaces.

#### Ejercicio verificable 8
Avanzado. En el `NavHost` compartido con `Regex("ENV-\\d+")` validando el parámetro `codigo`, ¿qué muestra en pantalla la URI `rutaflow://envio/abc`?

<details>
<summary>Ver solución comentada</summary>

Muestra `Enlace no válido`, porque `"abc"` no cumple el patrón `ENV-\d+` exigido antes de renderizar el detalle.

</details>

**Respuesta esperada:** Enlace no válido

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Compose Multiplatform vs Jetpack Compose**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Compose Multiplatform — UI compartida** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un flujo de corrutina compartido expone un `Flow` sin adaptarlo al ciclo de vida o concurrencia segura al cruzar la frontera hacia Swift/iOS.

#### Procedimiento recomendado antes de programar (Compose Multiplatform — UI compartida)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Compose Multiplatform — UI compartida** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Compose Multiplatform — UI compartida** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Compose Multiplatform — UI compartida** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Compose Multiplatform — UI compartida** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Compose Multiplatform — UI compartida** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Compose Multiplatform — UI compartida** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 3](/curso/kotlin-multiplatform/3) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 5](/curso/kotlin-multiplatform/5).
