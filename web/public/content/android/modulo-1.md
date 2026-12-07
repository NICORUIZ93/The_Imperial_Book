# Módulo 1: Jetpack Compose: UI declarativa

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Jetpack Compose: UI declarativa**, comprobando su comportamiento con pruebas reproducibles.

**Antes de empezar este módulo.** No necesitas dependencias nuevas: la plantilla Empty Activity ya declara el BOM de Compose, `ui`, `material3` y `activity-compose`.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Composables y recomposición**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Jetpack Compose: UI declarativa**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Una aplicación Android responde a eventos del sistema con un **ciclo de vida estricto** (`onCreate`, `onStart`, `onResume`, `onPause`, `onStop`, `onDestroy`) donde el sistema operativo puede destruir y recrear pantallas ante rotaciones o falta de memoria. Separar la UI (Compose/Activity) del estado persistente (`ViewModel` + `StateFlow`) y ejecutar I/O fuera del hilo `Main` garantiza fluidez y estabilidad. En este módulo aplicas exactamente ese principio al trabajar con **Jetpack Compose: UI declarativa**.

**Ficha conceptual (las 5 preguntas clave para Jetpack Compose: UI declarativa):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Jetpack Compose: UI declarativa** dentro de `android`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Jetpack Compose: UI declarativa** en proyectos de android. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `android`. |
| **Por qué se aplica aquí** | Porque dominar **Jetpack Compose: UI declarativa** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Jetpack Compose: UI declarativa**. |


### Tema 1: Composables y recomposición · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar cómo el plugin del compilador de Compose transforma una función `@Composable` para rastrear lecturas de estado y actualizar el árbol de UI;
- predecir cuándo Compose ejecuta una recomposición y cuándo puede omitirla (`skippable`) si los parámetros estables no cambiaron;
- diseñar composables declarativos idempotentes cuyo resultado dependa exclusivamente de sus parámetros de entrada.

**Problema real:** Un desarrollador intenta ocultar o actualizar un texto buscando un `TextView` por ID o mutando variables globales dentro de un composable; al cambiar un dato, la pantalla muestra información vieja o entra en bucles infinitos de redibujo.

**Modelo mental:** Un composable no "modifica" la pantalla paso a paso: describe cómo debe lucir la interfaz para una fotografía exacta de los datos en este instante. Cuando cambia un dato leído durante esa ejecución, Compose vuelve a llamar solo a las funciones afectadas (recomposición) y aplica únicamente las diferencias necesarias.

#### Conceptos clave
- **@Composable:** Anotación procesada por el compilador de Kotlin (Compose Compiler) que inyecta parámetros implícitos (`Composer` y máscaras de cambios) para emitir nodos en el árbol de composición y rastrear lecturas de estado.
- **Recomposición:** Re-invocación inteligente de funciones `@Composable` que leyeron un `State<T>` cuyo valor cambió, o cuyos parámetros dejaron de ser iguales a la composición previa.

#### CÓMO FUNCIONA
Durante la composición inicial, Compose registra qué valores de estado lee cada ámbito `@Composable`. Si `titulo` o `completada` cambia en el padre, Compose programa una recomposición únicamente para el ámbito de `TarjetaTarea` (y omite otros nodos cuyos argumentos estables sigan iguales), reconciliando el árbol resultante sin reconstruir toda la pantalla.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
┌── TarjetaTarea(titulo, completada) ──────┐
│  describe la UI para ESE estado exacto      │
└──────────┬───────────────────────┘
           │ cambia `titulo` o `completada`
           ▼
┌── Compose RECOMPONE la función ──────────┐
│  nueva descripción de UI, reconciliada         │
│  automáticamente contra la anterior              │
└───────────────────────────────────────┘
```

```bash
# compila con Gradle el archivo Kotlin generado a continuación
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
mkdir -p app/src/main/kotlin/com/academia/android
```

Crea el archivo `app/src/main/kotlin/com/academia/android/TarjetaTarea.kt`:

```kotlin
package com.academia.android

import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.text.style.TextDecoration

@Composable
fun TarjetaTarea(titulo: String, completada: Boolean) {
    Text(
        text = titulo,
        textDecoration = if (completada) TextDecoration.LineThrough else null
    )
}
```

```bash
./gradlew :app:compileDebugKotlin
```

> **Trampa común:** Usar clases mutables (como `var` dentro de una clase normal o `ArrayList`) como parámetros de un composable. Compose puede considerarlo inestable y recomponer siempre aunque nada visible haya cambiado, o no enterarse de mutaciones internas si no pasan por `State` o tipos inmutables (`data class` con `val`).

#### Ejercicio verificable 1
Básico. Si una pantalla tiene diez instancias de `TarjetaTarea` y solo cambia el parámetro `completada` de la tercera tarjeta de `false` a `true`, ¿qué ocurre durante la recomposición?

<details>
<summary>Ver solución comentada</summary>

Compose compara los parámetros de entrada (`titulo: String` y `completada: Boolean`, ambos tipos estables e inmutables). Como en las otras nueve tarjetas los argumentos no cambiaron, Compose puede omitirlas (*skipping*) y recompone únicamente la tercera instancia de `TarjetaTarea` para actualizar `TextDecoration.LineThrough`.

</details>

**Respuesta esperada:** Solo se recompone la tercera tarjeta cuyo parámetro cambió; las demás con parámetros iguales se omiten.

</details>

### Tema 2: State hoisting · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- aplicar el patrón *state hoisting* moviendo `remember { mutableStateOf(...) }` desde el componente hijo hacia su composable padre;
- definir la firma estándar de un composable *stateless* mediante un parámetro de valor (`valor: T`) y un callback de evento (`onValorCambia: (T) -> Unit`);
- reutilizar y probar componentes de formulario aislados sin acoplarlos a lógica de negocio ni almacenamiento interno.

**Problema real:** Un `CampoTitulo` guarda su propio `remember { mutableStateOf("") }` por dentro; cuando el padre necesita validar si el campo está vacío para habilitar el botón "Guardar" o limpiarlo al enviar, no tiene forma de leer ni reiniciar ese texto.

**Modelo mental:** En *state hoisting*, el estado baja por parámetros y los eventos suben por lambdas. El componente hijo es como un monitor y teclado: solo muestra la imagen que recibe por cable (`valor`) y avisa cada pulsación (`onValorCambia`), mientras la torre central (padre o `ViewModel`) decide qué guardar.

#### Conceptos clave
- **State hoisting (elevación de estado):** Patrón arquitectónico de Jetpack Compose que mueve el estado interno de un composable hacia su llamador reemplazándolo por dos parámetros: el valor actual (`value: T`) y una función callback (`onValueChange: (T) -> Unit`).
- **Composable stateless (sin estado):** Función `@Composable` pura respecto al estado de UI que no posee llamadas a `remember { mutableStateOf(...) }` propias y cuya salida visual depende únicamente de sus argumentos.

#### CÓMO FUNCIONA
En `PantallaCrearTarea`, `titulo` es la única fuente de verdad (*single source of truth*). Cada tecla que el usuario pulsa dentro de `TextField` dispara `onValorCambia(nuevoTexto)`, el padre actualiza `titulo = it`, y Compose recompone `CampoTitulo` con el nuevo `valor`. De este modo `PantallaCrearTarea` puede validar, transformar o limpiar `titulo` en cualquier momento.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
┌── PantallaCrearTarea (padre) ─────────────┐
│ var titulo by remember { mutableStateOf("") } │
│        │                                        │
│        ▼ pasa valor + callback                    │
│  CampoTitulo(valor = titulo,                          │
│              onValorCambia = { titulo = it })            │
│        │  (SIN estado propio, solo refleja)                  │
│        ▼ notifica cambios hacia arriba                          │
└───────────────────────────────────────┘
```

```bash
# compila con Gradle el archivo Kotlin generado a continuación
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
mkdir -p app/src/main/kotlin/com/academia/android
```

Crea el archivo `app/src/main/kotlin/com/academia/android/CampoTitulo.kt`:

```kotlin
package com.academia.android

import androidx.compose.material3.TextField
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue

@Composable
fun CampoTitulo(valor: String, onValorCambia: (String) -> Unit) {
    TextField(value = valor, onValueChange = onValorCambia) // sin estado propio
}

@Composable
fun PantallaCrearTarea() {
    var titulo by remember { mutableStateOf("") } // el estado vive en el padre
    CampoTitulo(valor = titulo, onValorCambia = { titulo = it })
}
```

```bash
./gradlew :app:compileDebugKotlin
```

> **Trampa común:** Escribir `var textoInterno by remember { mutableStateOf(valor) }` dentro de `CampoTitulo` "para tener un valor inicial". `remember` solo evalúa la lambda en la composición inicial: si el padre limpia `titulo = ""` después de guardar, `textoInterno` no se enterará y seguirá mostrando el texto viejo en pantalla.

#### Ejercicio verificable 2
Básico. Si necesitas deshabilitar un botón `"Guardar"` en `PantallaCrearTarea` cuando `titulo.isBlank()` y además limpiar el campo tras guardar, ¿por qué `CampoTitulo` debe recibir `(valor: String, onValorCambia: (String) -> Unit)` en vez de usar `remember` internamente?

<details>
<summary>Ver solución comentada</summary>

Porque al elevar el estado (`state hoisting`), `PantallaCrearTarea` posee la única fuente de verdad (`titulo`). Así puede evaluar `titulo.isBlank()` para controlar el botón y ejecutar `titulo = ""` tras guardar, logrando que `CampoTitulo` se recomponga vacío automáticamente sin duplicar estado ni requerir referencias imperativas.

</details>

**Respuesta esperada:** Para que PantallaCrearTarea sea la única fuente de verdad, pueda validar `titulo.isBlank()` y reiniciarlo con `titulo = ""`.

</details>

### Tema 3: remember, rememberSaveable y layout básico · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir exactamente cuándo usar `remember` (sobrevive solo a recomposiciones) frente a `rememberSaveable` (sobrevive también a cambios de configuración y muerte de proceso);
- estructurar interfaces en Compose combinando los contenedores básicos `Column`, `Row`, `Box` y `Spacer`;
- aplicar `Modifier` encadenados respetando que el orden (`padding`, `fillMaxWidth`, `weight`) afecta el resultado visual.

**Problema real:** Un usuario cambia un filtro o contador en pantalla con `remember { mutableStateOf(0) }`, gira el móvil para ver una tabla completa y el valor regresa a `0`; o bien aplica `Modifier.padding(16.dp).fillMaxWidth()` esperando margen interno en una fila que termina comportándose distinto por el orden de los modificadores.

**Modelo mental:** `remember` guarda la nota en una pizarra dentro de la `Activity` (se borra si Android recrea la ventana al rotar); `rememberSaveable` la guarda en el `Bundle` del sistema. En cuanto a layouts, `Column` apila en vertical, `Row` en horizontal, `Box` superpone capas, y `Modifier` envuelve el componente de afuera hacia adentro como capas de papel de regalo.

#### Conceptos clave
- **remember:** Función composable que almacena el resultado de su cálculo en la tabla de slots (*Slot Table*) de la composición actual y lo devuelve sin recalcular entre recomposiciones.
- **rememberSaveable:** Variante de `remember` integrada con `SaveableStateRegistry` que serializa y restaura automáticamente tipos soportados por `Bundle` (primitivos, `String`, `Parcelable` o con `Saver` personalizado) ante recreación de `Activity` o muerte de proceso.
- **Modifier:** Objeto inmutable y encadenable que decora o altera el comportamiento, tamaño, espaciado, fondo e interacción de un elemento composable en orden secuencial.

#### CÓMO FUNCIONA
En `PantallaContador`, ambos contadores sobreviven mientras solo cambien otros estados y Compose recomponga el árbol. Al rotar el dispositivo, Android destruye la `Activity` y vacía la composición en memoria: `contadorVolatil` se reinicia a `0`, mientras que `rememberSaveable` recupera `contadorPersistente` desde el `Bundle` restaurado y `Column`/`Row`/`Spacer(Modifier.weight(1f))` distribuyen ambos textos en extremos opuestos de la fila.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
┌── remember { mutableStateOf(0) } ────────┐   ┌── rememberSaveable { mutableStateOf(0) } ─┐
│ sobrevive recomposición,                     │   │ sobrevive recomposición Y rotación             │
│ se PIERDE al rotar                              │   │ (serializado a un Bundle de estado)            │
└─────────────────────────────────┘   └───────────────────────────────────┘
```

```bash
# compila con Gradle el archivo Kotlin generado a continuación
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
mkdir -p app/src/main/kotlin/com/academia/android
```

Crea el archivo `app/src/main/kotlin/com/academia/android/PantallaContador.kt`:

```kotlin
package com.academia.android

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.weight
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

@Composable
fun PantallaContador() {
    var contadorVolatil by remember { mutableStateOf(0) }       // se pierde al rotar
    var contadorPersistente by rememberSaveable { mutableStateOf(0) } // sobrevive a la rotación

    Column(modifier = Modifier.fillMaxWidth().padding(16.dp)) {
        Row {
            Text("Volátil: $contadorVolatil")
            Spacer(Modifier.weight(1f))
            Text("Persistente: $contadorPersistente")
        }
    }
}
```

```bash
./gradlew :app:compileDebugKotlin
```

**Trampa común:** Invertir el orden de `Modifier.padding(16.dp).background(Color.LightGray)` pensando que siempre dará el mismo margen, o usar `Modifier.weight(1f)` fuera de un `RowScope`/`ColumnScope`. Recuerda que los modificadores se aplican de izquierda a derecha: el `padding` puesto antes de `background` actúa como margen externo (sin fondo), y puesto después actúa como relleno interno (con fondo).

#### Ejercicio verificable 3
Básico. En `PantallaContador`, si ambos contadores valen `5` y el usuario gira el dispositivo de vertical a horizontal, ¿qué valores muestra la pantalla tras recrearse la `Activity` y por qué?

<details>
<summary>Ver solución comentada</summary>

`Volátil` volverá a mostrar `0` porque `remember` solo retiene el valor dentro de la composición en memoria de esa instancia de `Activity`. `Persistente` seguirá mostrando `5` porque `rememberSaveable` serializó el `Int` dentro del `Bundle` guardado y lo restauró al recrear la pantalla.

</details>

**Respuesta esperada:** Volátil: 0 y Persistente: 5, porque `remember` se pierde al recrear la Activity y `rememberSaveable` restaura desde el Bundle.

</details>

### Tema 4: Material 3 en Compose: tema, color dinámico y componentes · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- configurar un tema personalizado con `MaterialTheme` definiendo esquemas `lightColorScheme` y `darkColorScheme` basados en roles semánticos;
- activar color dinámico en Android 12+ (`API 31+`) usando `dynamicLightColorScheme` y `dynamicDarkColorScheme` con respaldo automático en versiones anteriores;
- consumir colores y tipografías del tema (`MaterialTheme.colorScheme`, `MaterialTheme.typography`) en componentes Material 3 para garantizar contraste en claro y oscuro.

**Problema real:** Un equipo define `Color(0xFF000000)` y `Color(0xFFFFFFFF)` fijos en decenas de tarjetas; al activar el modo oscuro del sistema, el texto negro queda invisible sobre el fondo oscuro y los botones pierden la identidad visual de la app.

**Modelo mental:** Material 3 no pinta con colores literales ("azul #0B57D0"), sino con **roles semánticos** (`primary`, `onPrimary`, `surface`, `secondary`). Tu UI pide el cargo ("dame el color secundario sobre tarjeta") y `MaterialTheme` entrega la paleta exacta según sea modo claro, modo oscuro o tema dinámico del usuario.

#### Conceptos clave
- **ColorScheme:** Contenedor inmutable de Material 3 que agrupa los tokens de color por rol semántico (`primary`, `onPrimary`, `secondary`, `surface`, `background`, `error`, entre otros) para un tema claro u oscuro.
- **Color dinámico (Dynamic Color):** Capacidad introducida en Android 12 (`Build.VERSION_CODES.S`, API 31) mediante `dynamicLightColorScheme(context)` y `dynamicDarkColorScheme(context)` que genera la paleta Material 3 extrayendo tonos del fondo de pantalla del usuario.

#### LA ANALOGÍA
**Conceptos clave:** `MaterialTheme`, `ColorScheme`, roles de color (`primary`, `onPrimary`, `surface`), color dinámico, `Typography`, modo oscuro.

Material 3 organiza los colores por **roles**, no por nombres de color: `primary` es el color principal de la marca y `onPrimary` es el color del texto encima de él. Cada rol tiene su versión clara y oscura en un `ColorScheme`.

- `MaterialTheme(colorScheme, typography)` envuelve la app y entrega el tema a todo lo que está adentro.
- Los componentes (`Button`, `Card`, `TopAppBar`) toman sus colores del tema.
- En tu código lees el tema con `MaterialTheme.colorScheme.primary`, nunca con un `Color(0xFF...)` fijo.
- En Android 12+ el **color dinámico** (`dynamicLightColorScheme`) genera el esquema a partir del fondo de pantalla del usuario.

**Analogía:** los roles de color son los cargos de una empresa: «jefe de turno» es un papel, aunque cada día lo ocupe otra persona. La analogía falla en que, con color dinámico, quien elige a la persona es el usuario, no tú.

**Límite de uso:** el color dinámico cambia tus colores de marca por los del usuario: desactívalo en pantallas donde la marca o un color de estado (rojo = error) deben ser exactos.

```mermaid
flowchart TB
    T["RutaFlowTheme"] --> D{"Android 12+ y dinámico?"}
    D -->|sí| DY["dynamicLight/DarkColorScheme"]
    D -->|no| FX["esquema propio claro/oscuro"]
    DY & FX --> M["MaterialTheme"]
    M --> B["Button, Card, Text leen roles"]
```

#### CÓMO FUNCIONA
`RutaFlowTheme` actúa como proveedor raíz mediante `CompositionLocal`: evalúa primero si el dispositivo soporta color dinámico (Android 12+ y bandera activa) y, en caso contrario, selecciona `Oscuro` o `Claro` según `isSystemInDarkTheme()`. Todo componente descendiente como `Card`, `Button` o `Text` consulta `MaterialTheme.colorScheme` y `MaterialTheme.typography` automáticamente, adaptándose en vivo cuando cambia `cmd uimode night`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Usa Android Studio con un proyecto «Empty Activity» (Compose) llamado `RutaFlowConductor`. Verifica que `build.gradle.kts` del módulo `app` tenga `androidx.compose.material3:material3` (viene en la plantilla).

```kotlin
package co.rutaflow.conductor.ui.theme

import android.os.Build
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.dynamicDarkColorScheme
import androidx.compose.material3.dynamicLightColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext

private val Claro = lightColorScheme(primary = Color(0xFF0B57D0), secondary = Color(0xFF00897B))
private val Oscuro = darkColorScheme(primary = Color(0xFFA8C7FA), secondary = Color(0xFF80CBC4))

@Composable
fun RutaFlowTheme(
    oscuro: Boolean = isSystemInDarkTheme(),
    colorDinamico: Boolean = true,
    contenido: @Composable () -> Unit,
) {
    val esquema = when {
        colorDinamico && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S -> {
            val contexto = LocalContext.current
            if (oscuro) dynamicDarkColorScheme(contexto) else dynamicLightColorScheme(contexto)
        }
        oscuro -> Oscuro
        else -> Claro
    }
    MaterialTheme(colorScheme = esquema, content = contenido)
}
```

```kotlin
package co.rutaflow.conductor

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

@Composable
fun TarjetaEntrega(codigo: String, estado: String, alEntregar: () -> Unit) {
    Card(Modifier.padding(16.dp)) {
        Column(Modifier.padding(16.dp)) {
            Text(codigo, style = MaterialTheme.typography.titleMedium)
            // Rol del tema, no un color fijo: funciona en claro y oscuro.
            Text(estado, color = MaterialTheme.colorScheme.secondary)
            Button(onClick = alEntregar) { Text("Marcar entregado") }
        }
    }
}
```

```bash
./gradlew installDebug
adb shell "cmd uimode night yes"   # cambia a modo oscuro sin tocar el teléfono
```

```text
En modo claro: tarjeta clara, botón con el color primary y estado en secondary legible.
Tras `cmd uimode night yes`: la misma tarjeta con fondo oscuro y textos claros, sin recompilar.
Con color dinámico en Android 12+: el botón toma un tono del fondo de pantalla del dispositivo.
```

**Trampa común:** Olvidar la comprobación `Build.VERSION.SDK_INT >= Build.VERSION_CODES.S` al llamar a `dynamicLightColorScheme` / `dynamicDarkColorScheme`, o hardcodear un `Color(0xFF...)` en un texto esperando que cambie solo al activar el modo oscuro. También evita sobrescribir colores semánticos críticos (como rojo de error o identidad legal de marca) con color dinámico.

#### Ejercicio verificable 4
Intermedio. En `RutaFlowTheme`, si un dispositivo ejecuta Android 11 (API 30) con el modo oscuro del sistema activado y `colorDinamico = true`, ¿qué `ColorScheme` aplica `MaterialTheme` y por qué?

<details>
<summary>Ver solución comentada</summary>

Aplica `Oscuro` (`darkColorScheme`), porque aunque `colorDinamico` sea `true`, la condición `Build.VERSION.SDK_INT >= Build.VERSION_CODES.S` (API 31, Android 12) resulta falsa en API 30. Al continuar en el `when`, se evalúa `oscuro` (`isSystemInDarkTheme() == true`) y selecciona el esquema oscuro estático definido para la app.

</details>

**Respuesta esperada:** Aplica el esquema `Oscuro`, porque el color dinámico requiere Android 12 (`Build.VERSION_CODES.S`, API 31) o superior.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Composables y recomposición**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Jetpack Compose: UI declarativa** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Una petición de red o consulta Room se ejecuta en el hilo principal (`Main`), congelando la UI y disparando un `NetworkOnMainThreadException` o ANR.

#### Procedimiento recomendado antes de programar (Jetpack Compose: UI declarativa)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Jetpack Compose: UI declarativa** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Jetpack Compose: UI declarativa** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Jetpack Compose: UI declarativa** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Jetpack Compose: UI declarativa** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Jetpack Compose: UI declarativa** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Jetpack Compose: UI declarativa** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 0](/curso/android/0) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 2](/curso/android/2).
