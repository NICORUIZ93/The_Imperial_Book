# Módulo 14: Compose Master — pruebas, accesibilidad y animación

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Compose Master — pruebas, accesibilidad y animación**, comprobando su comportamiento con pruebas reproducibles.

Una pantalla Compose que "se ve bien" en el emulador puede seguir rota para quien usa TalkBack, o para un cambio futuro que nadie prueba automáticamente. Este módulo cierra el track cubriendo tres disciplinas que no aparecen en el resultado visual: verificar UI con pruebas reales, exponer la interfaz a servicios de accesibilidad, y animar transiciones con una especificación medible en vez de "una animación que se ve fluida".

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **ComposeTestRule ejecuta tu UI sin emulador visible**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Compose Master — pruebas, accesibilidad y animación**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Una aplicación Android responde a eventos del sistema con un **ciclo de vida estricto** (`onCreate`, `onStart`, `onResume`, `onPause`, `onStop`, `onDestroy`) donde el sistema operativo puede destruir y recrear pantallas ante rotaciones o falta de memoria. Separar la UI (Compose/Activity) del estado persistente (`ViewModel` + `StateFlow`) y ejecutar I/O fuera del hilo `Main` garantiza fluidez y estabilidad. En este módulo aplicas exactamente ese principio al trabajar con **Compose Master — pruebas, accesibilidad y animación**.

**Ficha conceptual (las 5 preguntas clave para Compose Master — pruebas, accesibilidad y animación):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Compose Master — pruebas, accesibilidad y animación** dentro de `android`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Compose Master — pruebas, accesibilidad y animación** en proyectos de android. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `android`. |
| **Por qué se aplica aquí** | Porque dominar **Compose Master — pruebas, accesibilidad y animación** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Compose Master — pruebas, accesibilidad y animación**. |


### Tema 1: ComposeTestRule ejecuta tu UI sin emulador visible · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- montar un composable aislado bajo prueba mediante `createComposeRule()` y `setContent`;
- sincronizar automáticamente recomposiciones y verificar estado visible usando finders y assertions sobre el árbol semántico;
- configurar las dependencias `ui-test-junit4` y `ui-test-manifest` necesarias para ejecutar tests instrumentados de Compose.

**Problema real:** Un cambio menor en un ViewModel o en un `remember` rompe la actualización de un botón o contador en pantalla, pero el equipo solo se da cuenta días después cuando alguien prueba manualmente la app en el emulador porque no existen tests de UI automatizados.

**Modelo mental:** `ComposeTestRule` levanta un escenario teatral mínimo para un solo composable: inyecta su árbol en memoria, espera a que el reloj de composición y las recomposiciones queden en reposo, y te deja inspeccionar nodos semánticos y simular clics sin depender de capturas ni coordenadas en pantalla.

#### Conceptos clave
- **`ComposeTestRule` (`createComposeRule()`):** Regla JUnit4 de `androidx.compose.ui.test.junit4` que hospeda un composable bajo prueba, controla su reloj de composición y expone el árbol semántico para consultarlo e interactuar con él.
- **`ui-test-manifest`:** Artefacto `debugImplementation` que agrega al manifiesto de prueba una `ComponentActivity` vacía para alojar `setContent` cuando usas `createComposeRule()` sin especificar una `Activity` propia.
- **Sincronización automática (Idling):** Mecanismo del framework de testing de Compose que avanza las recomposiciones pendientes y espera al estado estable antes de evaluar un finder o assertion.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  A[composable real] --> B[ComposeTestRule.setContent]
  B --> C[espera recomposición estable]
  C --> D[árbol semántico navegable]
  D --> E[finder + assertion]
```

1. **Montaje aislado del árbol:** `ComposeTestRule.setContent` inserta tu `@Composable` real en un entorno de prueba en memoria sin depender de abrir manualmente la app ni recorrer pantallas previas en un emulador.
2. **Sincronización automática (idling):** Tras renderizar o simular un clic, la regla avanza el reloj de composición y espera a que terminen las recomposiciones pendientes antes de continuar, evitando `Thread.sleep` frágiles.
3. **Inspección sobre el árbol semántico:** Una vez estable el árbol, los *finders* localizan nodos por texto, rol o `testTag` y las *assertions* verifican el resultado observable sobre esa representación semántica.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p app/src/androidTest/kotlin/com/academia/android
```

```kotlin
package com.academia.android

import androidx.compose.foundation.layout.Column
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.*

@Composable
fun ContadorDePrueba() {
    var cantidad by remember { mutableStateOf(0) }
    Column {
        Text("Contador: $cantidad")
        Button(onClick = { cantidad++ }) { Text("Incrementar") }
    }
}
```

```kotlin
// app/src/androidTest/kotlin/com/academia/android/ContadorTest.kt
package com.academia.android

import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.assertTextEquals
import org.junit.Rule
import org.junit.Test

class ContadorTest {
    @get:Rule
    val compose = createComposeRule()

    @Test
    fun alHacerClicIncrementaElContador() {
        compose.setContent { ContadorDePrueba() }
        compose.onNodeWithText("Contador: 0").assertExists()
        compose.onNodeWithText("Incrementar").performClick()
        compose.onNodeWithText("Contador: 1").assertExists()
    }
}
```

```kotlin
android { defaultConfig { testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner" } }
dependencies {
    androidTestImplementation(platform(libs.androidx.compose.bom))
    androidTestImplementation("androidx.compose.ui:ui-test-junit4")
    debugImplementation("androidx.compose.ui:ui-test-manifest")
}
```

```bash
./gradlew :app:connectedDebugAndroidTest -Pandroid.testInstrumentationRunnerArguments.class="com.academia.android.ContadorTest"
```

> **Trampa común:** Escribir `@Rule val compose = createComposeRule()` sin el prefijo `@get:Rule` hace que Kotlin aplique la anotación al campo privado en vez del getter público que JUnit4 exige, fallando al iniciar el test.

#### Ejercicio verificable 1
Avanzado. ¿Por qué `ui-test-manifest` debe declararse con `debugImplementation` y no con `implementation` al usar `createComposeRule()`?

<details>
<summary>Ver solución comentada</summary>

`ui-test-manifest` inyecta una `ComponentActivity` de prueba en el `AndroidManifest` para hospedar `compose.setContent { ... }` sin necesitar una `Activity` propia de la app. Declararla como `debugImplementation` evita que esa `Activity` auxiliar quede empaquetada en la build `release` de producción.

</details>

**Respuesta esperada:** Para evitar incluir la `Activity` de pruebas de `ui-test-manifest` en la build de release

</details>

### Tema 2: Finders, assertions y actions navegan el árbol semántico · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- seleccionar el finder adecuado (`onNodeWithText`, `onNodeWithTag`, `onAllNodesWithText`) según la unicidad del nodo en el árbol semántico;
- evitar fallos por ambigüedad cuando múltiples composables comparten texto o placeholder mediante `Modifier.testTag` o filtros semánticos;
- encadenar `actions` y `assertions` deterministas sobre nodos individuales o colecciones de nodos.

**Problema real:** Un formulario tiene dos `TextField` cuyo placeholder o etiqueta dice `"Guardar"` o `"Editar"`. El test busca `onNodeWithText("Guardar").performTextInput(...)` y falla con `AssertionError: Expected exactly '1' node but found '2' nodes` cada vez que cambia el diseño o se añade un segundo campo.

**Modelo mental:** Los finders no buscan píxeles ni clases `View`; consultan el árbol semántico mediante predicados. Un finder singular (`onNode*`) exige cardinalidad exacta de 1: si encuentra 0 o 2 nodos aborta el test de inmediato para evitar falsos positivos.

#### Conceptos clave
- **`Modifier.testTag`:** Modificador que asigna una propiedad semántica `TestTag` estable al nodo sin alterar su apariencia visual ni lo que anuncian los lectores de pantalla.
- **Assertion y Action:** Operaciones encadenables sobre un `SemanticsNodeInteraction`: las actions simulan eventos de usuario (`performClick`, `performTextInput`) y las assertions verifican propiedades semánticas (`assertExists`, `assertTextEquals`, `assertCountEquals`).

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  A[finder] -->|cero nodos| B[falla: no encontrado]
  A -->|un nodo| C[assertion/action sobre ESE nodo]
  A -->|varios nodos| D[falla: ambiguo, usa onAllNodes o testTag]
```

1. **Consulta por predicado sobre el árbol semántico:** Un *finder* singular (`onNodeWithText`, `onNodeWithTag`) recorre los nodos semánticos buscando coincidencias exactas de su predicado, no vistas Android tradicionales.
2. **Cardinalidad estricta igual a 1:** Solo cuando coincide exactamente un nodo se ejecutan la *assertion* (`assertIsDisplayed`) o la *action* (`performClick`, `performTextInput`) sobre ese elemento concreto.
3. **Fallo rápido en los extremos:** Si encuentra `0` nodos aborta porque el elemento no existe en pantalla; si encuentra `2` o más falla por ambigüedad para impedir que el test toque el control equivocado, obligándote a desambiguar con `Modifier.testTag` o `onAllNodes`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
mkdir -p app/src/androidTest/kotlin/com/academia/android
```

```kotlin
// app/src/androidTest/kotlin/com/academia/android/FormularioDobleTest.kt
package com.academia.android

import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.performTextInput
import androidx.compose.ui.test.assertTextEquals
import androidx.compose.ui.test.assertCountEquals
import org.junit.Rule
import org.junit.Test

class FormularioDobleTest {
    @get:Rule
    val compose = createComposeRule()

    @Test
    fun `dos campos comparten placeholder, buscar por texto es ambiguo`() {
        compose.setContent { PantallaFormularioDoble() }
        // ambos campos muestran el placeholder "Guardar": onAllNodesWithText confirma la ambigüedad
        compose.onAllNodesWithText("Guardar").assertCountEquals(2)
    }

    @Test
    fun escribeEnElCampoDeTituloDeLaTareaNoEnElDeNota() {
        compose.setContent { PantallaFormularioDoble() }
        // dos campos comparten el placeholder "Guardar"; testTag es la única forma no ambigua
        compose.onNodeWithTag("campo_titulo_tarea").performTextInput("Comprar leche")
        compose.onNodeWithTag("campo_titulo_tarea").assertTextEquals("Comprar leche")
    }
}
```

```bash
# Gradle ejecuta el test instrumentado de Compose que usa testTag
./gradlew :app:connectedDebugAndroidTest -Pandroid.testInstrumentationRunnerArguments.class="com.academia.android.FormularioDobleTest"
```

> **Trampa común:** Reemplazar todos los `onNodeWithText` y `onNodeWithContentDescription` por `testTag` hace que tus pruebas pasen aunque un botón no tenga texto legible ni descripción para TalkBack; reserva `testTag` para desambiguar nodos similares o contenedores estructurales.

#### Ejercicio verificable 2
Avanzado. En `FormularioDobleTest`, ¿qué ocurre si llamas `compose.onNodeWithText("Guardar").performTextInput("Comprar leche")` cuando `PantallaFormularioDoble` renderiza dos campos con `"Guardar"`?

<details>
<summary>Ver solución comentada</summary>

`onNodeWithText(...)` exige que exista exactamente un nodo coincidente en el árbol semántico. Al haber dos nodos con `"Guardar"`, la acción falla con `AssertionError` indicando que encontró 2 nodos cuando esperaba exactamente 1. Por eso se desambigua con `onNodeWithTag("campo_titulo_tarea")` o se verifica la colección con `onAllNodesWithText("Guardar")`.

</details>

**Respuesta esperada:** Lanza `AssertionError` porque `onNodeWithText` espera exactamente 1 nodo y encontró 2

</details>

### Tema 3: Semantics y clearAndSetSemantics definen qué percibe la accesibilidad · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar cómo `mergeDescendants = true` agrupa las propiedades semánticas de varios composables hijos en una sola unidad navegable;
- decidir cuándo `clearAndSetSemantics` debe reemplazar la fusión automática por un enunciado único y coherente;
- evaluar tarjetas y filas complejas pensando en la experiencia de lectura lineal en voz alta.

**Problema real:** Una tarjeta de tarea tiene un ícono de prioridad, el título `"Comprar leche"`, un separador `"·"` y la fecha `"hoy"`. Con `mergeDescendants` por defecto, TalkBack anuncia fragmentos inconexos o redundantes (`"ícono alerta, Comprar leche, punto, hoy"`), y un usuario con discapacidad visual tarda el doble en entender cada fila de la lista.

**Modelo mental:** El árbol de composición describe cómo se *dibuja* la pantalla; el árbol semántico describe cómo se *lee* y se *opera*. `mergeDescendants` junta piezas sueltas en una sola parada del lector, mientras `clearAndSetSemantics` borra esas piezas y redacta la frase exacta que debe oírse.

#### Conceptos clave
- **Árbol semántico (`SemanticsTree`):** Representación paralela al árbol de UI en Compose que expone roles, textos, estados, acciones y etiquetas consumidas por servicios de accesibilidad y el framework de pruebas.
- **`mergeDescendants = true`:** Parámetro de `Modifier.semantics(mergeDescendants = true)` que combina las propiedades semánticas de los hijos no-fusionados dentro del nodo padre como una única entidad enfocable.
- **`clearAndSetSemantics`:** Modificador que descarta todas las propiedades semánticas aportadas por el nodo y sus descendientes y establece explícitamente un nuevo bloque de propiedades.

#### LA ANALOGÍA
**Conceptos clave:** nodo semántico, `mergeDescendants`, `clearAndSetSemantics`, enunciado coherente.

Cada composable puede aportar propiedades semánticas (texto, rol, estado) a un nodo; un contenedor con `mergeDescendants = true` combina las de sus hijos en un solo nodo navegable, útil para una tarjeta que debe anunciarse como una unidad. `clearAndSetSemantics` descarta la fusión automática y define manualmente la descripción completa, necesario cuando la fusión automática produce un orden o redundancia que no tiene sentido leído en voz alta.

**Analogía:** la fusión automática es como leer en voz alta cada etiqueta de una caja por separado; `clearAndSetSemantics` es escribir una sola frase que resume el contenido de la caja de forma que tenga sentido escuchada de corrido.

**Diagrama:**

```mermaid
flowchart LR
  A[ícono + título + fecha] -->|mergeDescendants automático| B["ícono, Comprar leche, hoy" -- 3 anuncios sueltos]
  A -->|clearAndSetSemantics manual| C["Tarea: Comprar leche, vence hoy" -- 1 anuncio coherente]
```

#### CÓMO FUNCIONA

1. **Fusión automática con `mergeDescendants = true`:** Al activarse sobre un contenedor, Compose reúne las propiedades semánticas de los hijos (ícono, título `"Comprar leche"`, fecha `"hoy"`) en una sola parada enfocable, pero las concatena tal cual y puede producir anuncios fragmentados o redundantes en TalkBack.
2. **Reemplazo controlado con `clearAndSetSemantics`:** Este modificador descarta por completo la semántica heredada de los hijos y escribe una única descripción coherente (`contentDescription = "Tarea: Comprar leche, vence hoy"`), evitando ruido de íconos decorativos o separadores visuales.
3. **Precaución con controles interactivos:** Como `clearAndSetSemantics` borra todo lo que había debajo, solo debes aplicarlo cuando la tarjeta sea una unidad única o redeclarar explícitamente `role` y `customActions` si contiene controles internos activables.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Objetivo observable
Al finalizar podrás explicar cómo Compose fusiona (`mergeDescendants`) la semántica de un grupo de nodos hijos, y cuándo `clearAndSetSemantics` debe reemplazar esa fusión con una descripción manual coherente.

**Conocimiento previo:** `contentDescription` (Módulo 10, Tema 3 de este track); Tema 2 de este módulo (árbol semántico).

**Trampa común:** Aplicar `clearAndSetSemantics` sobre una fila completa que contiene un `Checkbox` o un botón secundario sin preservar su `role` o `customActions` provoca que TalkBack anuncie solo texto plano y el usuario no sepa cómo marcar o activar la acción.

#### Ejercicio verificable 3
Avanzado. Tienes una tarjeta no interactiva con un ícono decorativo, el texto `"Comprar leche"` y un badge `"Hoy"`. ¿Qué diferencia práctica existe entre usar `Modifier.semantics(mergeDescendants = true) {}` y `Modifier.clearAndSetSemantics { contentDescription = "Tarea: Comprar leche, vence hoy" }`?

<details>
<summary>Ver solución comentada</summary>

`mergeDescendants = true` concatena automáticamente las propiedades semánticas existentes de los hijos en un único nodo enfocable (lo cual puede incluir descripciones sueltas o poco naturales). `clearAndSetSemantics` elimina la semántica automática de los hijos y la sustituye por la frase exacta `"Tarea: Comprar leche, vence hoy"` definida manualmente.

</details>

**Respuesta esperada:** `mergeDescendants` combina automáticamente las propiedades de los hijos; `clearAndSetSemantics` las descarta y define una descripción manual única

</details>

### Tema 4: AccessibilityService y TalkBack consumen el árbol semántico en producción · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar cómo `AccessibilityService` y TalkBack recorren el árbol semántico sin interpretar píxeles;
- auditar una pantalla detectando nodos interactivos sin `contentDescription` que quedarían anunciados como "botón sin etiqueta";
- verificar el orden de navegación de TalkBack y validar la auditoría mediante tests unitarios automáticos.

**Problema real:** Una app publica una barra superior con tres `IconButton` (editar, compartir, más opciones) con `contentDescription = null`. Visualmente se ve limpia, pero un usuario ciego escucha tres veces `"Botón sin etiqueta"` seguido y no puede completar una tarea básica, además de generar alertas en Accessibility Scanner y Google Play pre-launch report.

**Modelo mental:** TalkBack no "ve" tu pantalla: lee un documento estructurado generado desde el `SemanticsTree`. Cada elemento interactivo sin descripción es un enlace en blanco, y el orden de lectura sigue la estructura de composición salvo que ajustes `traversalIndex` o `isTraversalGroup`.

#### Conceptos clave
- **`AccessibilityService`:** Servicio privilegiado de Android que recibe eventos de accesibilidad del sistema y consulta la jerarquía de nodos semánticos (`AccessibilityNodeInfo`) para asistir al usuario.
- **`contentDescription` en nodos interactivos:** Propiedad semántica textual que describe el propósito de un elemento gráfico o control sin texto visible (`Icon`, `Image`, `IconButton`).
- **Orden de recorrido (`traversalIndex`):** Secuencia en la que los servicios de accesibilidad mueven el foco elemento por elemento, basada por defecto en el orden del árbol de composición y configurable mediante `isTraversalGroup` y `traversalIndex`.

#### LA ANALOGÍA
**Conceptos clave:** `AccessibilityService`, TalkBack, orden de navegación, foco de accesibilidad.

`AccessibilityService` es la API que TalkBack usa para recibir eventos del árbol semántico y anunciarlos mediante voz; no interpreta píxeles, solo la información semántica expuesta. El orden en que TalkBack navega sigue por defecto el orden del árbol de composición, que puede no coincidir con el orden visual si el layout usa superposición o reordenamiento visual sin ajustar la semántica. Un nodo interactivo (botón, ícono clicable) sin `contentDescription` se anuncia como "botón sin etiqueta", inutilizable para quien depende de voz.

**Analogía:** TalkBack es un guía que solo puede describir lo que está etiquetado; un ícono sin descripción es una puerta sin cartel — el guía sabe que existe pero no puede decir para qué sirve.

**Diagrama:**

```
┌── árbol semántico completo ──┐
│  nodo 1: "Volver" (botón)      │
│  nodo 2: sin contentDescription│ ◀── TalkBack anuncia "botón sin etiqueta"
│  nodo 3: "Comprar leche"        │
└─────────────────────────────────┘
```

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
┌── árbol semántico completo ──┐
│  nodo 1: "Volver" (botón)      │
│  nodo 2: sin contentDescription│ ◀── TalkBack anuncia "botón sin etiqueta"
│  nodo 3: "Comprar leche"        │
└─────────────────────────────────┘
```

```bash
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
mkdir -p app/src/main/kotlin/com/academia/android
```

```kotlin
// app/src/main/kotlin/com/academia/android/AuditoriaAccesibilidad.kt
package com.academia.android

data class NodoAuditado(val id: String, val esInteractivo: Boolean, val contentDescription: String?)

/** Detecta nodos interactivos sin contentDescription, tal como los anunciaría TalkBack. */
fun auditarArbol(nodos: List<NodoAuditado>): List<String> =
    nodos.filter { it.esInteractivo && it.contentDescription.isNullOrEmpty() }.map { it.id }
```

```bash
./gradlew :app:compileDebugKotlin
```

```kotlin
// app/src/test/kotlin/com/academia/android/AuditoriaAccesibilidadTest.kt
package com.academia.android

import kotlin.test.Test
import kotlin.test.assertEquals

class AuditoriaAccesibilidadTest {

    private val pantallaResumen = listOf(
        NodoAuditado(id = "boton_volver", esInteractivo = true, contentDescription = "Volver"),
        NodoAuditado(id = "icono_editar", esInteractivo = true, contentDescription = null),
        NodoAuditado(id = "texto_tarea", esInteractivo = false, contentDescription = null),
        NodoAuditado(id = "icono_mas", esInteractivo = true, contentDescription = null),
    )

    @Test
    fun `detecta solo nodos interactivos sin descripcion`() {
        val problemas = auditarArbol(pantallaResumen)

        assertEquals(listOf("icono_editar", "icono_mas"), problemas)
    }
}
```

```bash
# Gradle ejecuta el test unitario real sobre la JVM
./gradlew :app:testDebugUnitTest --tests "com.academia.android.AuditoriaAccesibilidadTest"
```

**Trampa común:** Poner `contentDescription = "imagen decorativa"` en ilustraciones puramente estéticas satura al usuario de TalkBack con ruido innecesario; los elementos meramente decorativos no interactivos deben usar `contentDescription = null` (o `invisibleToUser()`), mientras que TODO nodo interactivo debe describir su acción.

#### Ejercicio verificable 4
Avanzado. En `AuditoriaAccesibilidadTest`, `texto_tarea` tiene `esInteractivo = false` y `contentDescription = null`, pero `auditarArbol(pantallaResumen)` NO lo reporta como problema. ¿Por qué?

<details>
<summary>Ver solución comentada</summary>

`auditarArbol` filtra con `it.esInteractivo && it.contentDescription.isNullOrEmpty()`. Un nodo no interactivo de texto ya expone su propiedad `text` en el árbol semántico (o si es un ícono decorativo con `contentDescription = null`, TalkBack debe ignorarlo). El defecto crítico ocurre en nodos interactivos (`esInteractivo = true`) sin etiqueta, porque TalkBack los anuncia como botón/control sin etiqueta.

</details>

**Respuesta esperada:** Porque `texto_tarea` no es interactivo (`esInteractivo = false`); los nodos de texto exponen `text` y los decorativos no requieren `contentDescription`

</details>

### Tema 5: Animaciones de estado y visibilidad usan una especificación medible · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- especificar animaciones de estado en Compose con `animateFloatAsState`, duración en milisegundos y curvas `Easing` explícitas;
- calcular numéricamente el valor interpolado de una propiedad animada en un instante `t` dado;
- verificar matemáticamente mediante tests unitarios el comportamiento de curvas como `LinearOutSlowInEasing` sin necesidad de emulador.

**Problema real:** Un equipo ajusta una transición "a ojo" cambiando duraciones hasta que "se siente bien", provocando que elementos que entran en pantalla tarden 600 ms en desacelerar o usen una interpolación lineal robótica que se percibe lenta y desconectada en dispositivos de 60 Hz y 120 Hz.

**Modelo mental:** Toda animación basada en tiempo en Compose es una función pura $f(t)$: toma el tiempo transcurrido dividido por `durationMillis`, lo pasa por una curva `Easing` (de `[0, 1]` a `[0, 1]`) y mezcla linealmente (`lerp`) el valor inicial hacia el objetivo.

#### Conceptos clave
- **`animateFloatAsState`:** API declarativa de Compose que crea y anima automáticamente un `State<Float>` cada vez que cambia `targetValue` usando el `AnimationSpec` indicado.
- **`Easing` (`LinearOutSlowInEasing`):** Función matemática `transform(fraction: Float): Float` que mapea la fracción lineal de tiempo `[0, 1]` a una fracción no lineal de progreso visual.
- **`tween(durationMillis, easing)`:** `DurationBasedAnimationSpec` que interpola entre el valor inicial y final en exactamente `durationMillis` milisegundos siguiendo la curva `easing` especificada.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  A[valor inicial] --> B[easing: fraccion_tiempo -> fraccion_progreso]
  B --> C[valor interpolado en instante t]
  C --> D[valor final al completarse duracion]
```

1. **Normalización del reloj:** En cada frame, `animateFloatAsState` con `tween(durationMillis, easing)` divide el tiempo transcurrido por `durationMillis` para obtener una fracción lineal entre `0` y `1`.
2. **Transformación por curva `Easing`:** Esa fracción temporal pasa por la función de easing (por ejemplo `LinearOutSlowInEasing`), que acelera o desacelera el progreso visual para que el movimiento resulte natural y no robótico.
3. **Interpolación hasta el destino:** Compose usa el progreso transformado para interpolar (`lerp`) entre el valor inicial y el final en el instante `t`, alcanzando exactamente el valor objetivo cuando el progreso llega a `1`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
mkdir -p app/src/main/kotlin/com/academia/android
```

```kotlin
// app/src/main/kotlin/com/academia/android/AnimacionTareaCompletada.kt
package com.academia.android

import androidx.compose.animation.core.LinearOutSlowInEasing
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.runtime.Composable

@Composable
fun opacidadTareaCompletada(completada: Boolean): Float {
    val opacidad by animateFloatAsState(
        targetValue = if (completada) 0.4f else 1.0f,
        animationSpec = tween(durationMillis = 300, easing = LinearOutSlowInEasing),
        label = "opacidadTarea",
    )
    return opacidad
}
```

```bash
./gradlew :app:compileDebugKotlin
```

```kotlin
// app/src/test/kotlin/com/academia/android/AnimacionTareaCompletadaTest.kt
package com.academia.android

import androidx.compose.animation.core.LinearOutSlowInEasing
import kotlin.test.Test
import kotlin.test.assertTrue

class AnimacionTareaCompletadaTest {

    private fun valorInterpolado(inicial: Float, final: Float, duracionMs: Int, tiempoTranscurridoMs: Int): Float {
        val fraccionTiempo = (tiempoTranscurridoMs.toFloat() / duracionMs).coerceAtMost(1f)
        val fraccionProgreso = LinearOutSlowInEasing.transform(fraccionTiempo)
        return inicial + (final - inicial) * fraccionProgreso
    }

    @Test
    fun `LinearOutSlowInEasing progresa mas de la mitad antes de la mitad del tiempo`() {
        val progresoAMitadTiempo = LinearOutSlowInEasing.transform(0.5f)

        assertTrue(progresoAMitadTiempo > 0.5f, "ease-out debe progresar más de la mitad antes de la mitad del tiempo")
    }

    @Test
    fun `a mitad de tiempo la opacidad esta mas cerca del final que con interpolacion lineal`() {
        val valorConEasingReal = valorInterpolado(inicial = 1.0f, final = 0.4f, duracionMs = 300, tiempoTranscurridoMs = 150)
        val valorLineal = 1.0f + (0.4f - 1.0f) * 0.5f // 0.7, el punto medio lineal sin easing

        assertTrue(valorConEasingReal < valorLineal, "con LinearOutSlowInEasing, a mitad de tiempo ya debería estar más cerca de 0.4 que la interpolación lineal")
    }
}
```

```bash
# Gradle ejecuta el test unitario real usando la función Easing real de Compose (sin emulador)
./gradlew :app:testDebugUnitTest --tests "com.academia.android.AnimacionTareaCompletadaTest"
```

**Trampa común:** Usar `animateFloatAsState` para animar una propiedad que solo afecta al dibujo o transformación (como `alpha`, `scale` o `translationY`) leyendo `Modifier.alpha(opacidad)` en fase de composición en lugar de `Modifier.graphicsLayer { alpha = opacidad }` dispara recomposición completa en cada fotograma.

#### Ejercicio verificable 5
Avanzado. En `AnimacionTareaCompletadaTest`, si el valor inicial de opacidad es `1.0f`, el final es `0.4f` y `duracionMs = 300`, ¿el valor interpolado con `LinearOutSlowInEasing` a los `150 ms` será mayor o menor que `0.7f`?

<details>
<summary>Ver solución comentada</summary>

Será **menor** que `0.7f`. Como la opacidad desciende de `1.0f` a `0.4f` (`0.7f` es el punto medio lineal) y `LinearOutSlowInEasing.transform(0.5f) > 0.5f`, a mitad de tiempo la animación ya recorrió más de la mitad del trayecto hacia `0.4f`, ubicándose más cerca de `0.4f` (por ejemplo alrededor de `0.55f`–`0.6f`).

</details>

**Respuesta esperada:** Menor que `0.7f` (más cercano al valor final `0.4f` porque `LinearOutSlowInEasing` avanza más de la mitad en `t = 0.5`)

</details>

### Tema 6: AnimatedContent y AnimationSpec especifican transiciones completas · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- combinar animaciones de entrada y salida de contenido distinto mediante `AnimatedContent` y `transitionSpec` (`togetherWith`);
- elegir entre `tween` (duración fija) y `spring` (dinámica física basada en `stiffness` y `dampingRatio`) según la interacción;
- modelar numéricamente la convergencia y el sobrepaso (*overshoot*) de un resorte amortiguado con tests unitarios.

**Problema real:** Un contador o tarjeta animada con `tween` se interrumpe a mitad de camino cuando el usuario pulsa dos veces seguidas, generando un corte brusco en la velocidad. Con `spring`, la física conserva la velocidad actual al cambiar de objetivo, pero elegir un `dampingRatio` inadecuado hace que la UI rebote de forma mareante.

**Modelo mental:** `tween` es un tren con horario fijo: llega exactamente en $N$ milisegundos aunque cambies la estación a mitad del viaje; `spring` es un resorte real gobernado por rigidez (`stiffness`) y amortiguación (`dampingRatio`), cuya duración emerge de la física y absorbe interrupciones con continuidad natural.

#### Conceptos clave
- **`AnimatedContent` y `transitionSpec`:** Contenedor composable que anima la transición entre el composable del estado anterior y el del estado nuevo usando una `ContentTransform` (`enter togetherWith exit`).
- **`spring(dampingRatio, stiffness)`:** `FloatAnimationSpec` basado en un oscilador armónico amortiguado donde `stiffness` controla la rapidez de respuesta y `dampingRatio` controla la oscilación respecto al objetivo.
- **`dampingRatio` (subamortiguado vs sobreamortiguado):** Razón adimensional entre el amortiguamiento real y el amortiguamiento crítico ($2\sqrt{k \cdot m}$): `< 1` oscila sobre el objetivo, `= 1` (`NoBouncy`) converge lo más rápido posible sin rebotar, y `> 1` converge lentamente sin rebote.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  A[tween: duracion fija] --> B[llega exactamente a los N ms]
  C[spring: fisica simulada] --> D[converge segun stiffness y damping, sin duracion fija]
```

1. **Trayectoria con reloj fijo (`tween`):** `tween` calcula cada frame en función de una duración exacta en milisegundos; si el objetivo cambia a mitad de recorrido, reinicia la curva desde cero sin heredar la inercia previa, lo que genera cortes visuales.
2. **Trayectoria gobernada por física (`spring`):** `spring(dampingRatio, stiffness)` simula un resorte real dentro de `AnimatedContent` o `animate*AsState`: al interrumpirse conserva la velocidad en curso y redirige suavemente hacia el nuevo estado.
3. **Convergencia emergente:** En `spring` no fijas una duración en milisegundos; `stiffness` controla qué tan rápido acelera hacia la meta y `dampingRatio` determina si rebota (subamortiguado) o se detiene sin oscilar (críticamente amortiguado).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
mkdir -p app/src/main/kotlin/com/academia/android
```

```kotlin
// app/src/main/kotlin/com/academia/android/TransicionListaTareas.kt
package com.academia.android

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.spring
import androidx.compose.runtime.Composable

@Composable
fun TransicionContadorTareas(cantidad: Int) {
    AnimatedContent(
        targetState = cantidad,
        transitionSpec = {
            fadeIn() togetherWith fadeOut()
        },
        label = "contadorTareas",
    ) { valorObjetivo ->
        // el tamaño del texto anima con un spring, no con duracion fija
        TextoConSpring(valorObjetivo, spring(dampingRatio = Spring.DampingRatioMediumBouncy))
    }
}
```

```bash
./gradlew :app:compileDebugKotlin
```

```kotlin
// app/src/main/kotlin/com/academia/android/SimulacionSpring.kt
package com.academia.android

import kotlin.math.sqrt

/** Integra la ecuación de movimiento de un oscilador armónico amortiguado (método de Euler). */
fun simularSpring(
    valorInicial: Double,
    valorFinal: Double,
    stiffness: Double,
    dampingRatio: Double,
    pasos: Int = 20,
    dt: Double = 0.016,
): List<Double> {
    var posicion = valorInicial
    var velocidad = 0.0
    val masa = 1.0
    val dampingCoef = dampingRatio * 2 * sqrt(stiffness * masa)
    val trayectoria = mutableListOf(posicion)
    repeat(pasos) {
        val desplazamiento = posicion - valorFinal
        val fuerza = -stiffness * desplazamiento - dampingCoef * velocidad
        val aceleracion = fuerza / masa
        velocidad += aceleracion * dt
        posicion += velocidad * dt
        trayectoria.add(posicion)
    }
    return trayectoria
}
```

```kotlin
// app/src/test/kotlin/com/academia/android/SimulacionSpringTest.kt
package com.academia.android

import kotlin.test.Test
import kotlin.test.assertTrue

class SimulacionSpringTest {

    @Test
    fun `damping bajo rebota mas alla del objetivo antes de asentarse`() {
        val trayectoria = simularSpring(valorInicial = 0.0, valorFinal = 10.0, stiffness = 200.0, dampingRatio = 0.3)

        assertTrue(trayectoria.max() > 10.0, "con damping bajo el resorte debe sobrepasar el objetivo (rebote)")
    }

    @Test
    fun `damping alto converge sin sobrepasar significativamente el objetivo`() {
        val trayectoria = simularSpring(valorInicial = 0.0, valorFinal = 10.0, stiffness = 200.0, dampingRatio = 1.2)

        assertTrue(trayectoria.max() <= 10.05, "con damping alto el resorte no debe sobrepasar significativamente el objetivo")
    }
}
```

**Trampa común:** Usar un `spring` con rebote (`dampingRatio < 1f`) para animar `alpha` o `Dp` de altura/margen sin restringir el rango produce errores de `IllegalArgumentException` (en `Dp` negativos) o parpadeos visuales cuando la curva sobrepasa `1.0f`.

#### Ejercicio verificable 6
Avanzado. En `SimulacionSpring.kt`, si necesitas que una tarjeta se desplace rápido a su posición final pero **sin rebotar nunca** más allá del objetivo, ¿qué valor de `dampingRatio` de `Spring` debes usar?

<details>
<summary>Ver solución comentada</summary>

Debes usar amortiguamiento crítico: `Spring.DampingRatioNoBouncy` (`1.0f`). Es el punto exacto donde el resorte alcanza la posición objetivo en el menor tiempo posible sin oscilar ni sobrepasar el valor final.

</details>

**Respuesta esperada:** `Spring.DampingRatioNoBouncy` (`1.0f`, amortiguamiento crítico)

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **ComposeTestRule ejecuta tu UI sin emulador visible**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Compose Master — pruebas, accesibilidad y animación** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un `Fragment` observa un `Flow` sin `repeatOnLifecycle(Lifecycle.State.STARTED)` y sigue consumiendo eventos con la vista destruida.

#### Procedimiento recomendado antes de programar (Compose Master — pruebas, accesibilidad y animación)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Compose Master — pruebas, accesibilidad y animación** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Compose Master — pruebas, accesibilidad y animación** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Compose Master — pruebas, accesibilidad y animación** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Compose Master — pruebas, accesibilidad y animación** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Compose Master — pruebas, accesibilidad y animación** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Compose Master — pruebas, accesibilidad y animación** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 13](/curso/android/13) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 15](/curso/android/15).
