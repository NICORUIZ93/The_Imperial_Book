# Módulo 9: Compose profesional — layouts, formularios, listas y efectos

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Compose profesional — layouts, formularios, listas y efectos**, comprobando su comportamiento con pruebas reproducibles.

Este módulo convierte el conocimiento inicial de Compose en una interfaz mantenible.
Trabajarás sobre RutaFlow y separarás estado, presentación, interacción y efectos. Cada
tema deja una prueba observable; una captura bonita no sustituye comportamiento correcto.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Constraints, Modifier y componentes con slots**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Compose profesional — layouts, formularios, listas y efectos**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Una aplicación Android responde a eventos del sistema con un **ciclo de vida estricto** (`onCreate`, `onStart`, `onResume`, `onPause`, `onStop`, `onDestroy`) donde el sistema operativo puede destruir y recrear pantallas ante rotaciones o falta de memoria. Separar la UI (Compose/Activity) del estado persistente (`ViewModel` + `StateFlow`) y ejecutar I/O fuera del hilo `Main` garantiza fluidez y estabilidad. En este módulo aplicas exactamente ese principio al trabajar con **Compose profesional — layouts, formularios, listas y efectos**.

**Ficha conceptual (las 5 preguntas clave para Compose profesional — layouts, formularios, listas y efectos):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Compose profesional — layouts, formularios, listas y efectos** dentro de `android`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Compose profesional — layouts, formularios, listas y efectos** en proyectos de android. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `android`. |
| **Por qué se aplica aquí** | Porque dominar **Compose profesional — layouts, formularios, listas y efectos** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Compose profesional — layouts, formularios, listas y efectos**. |


### Tema 1: Constraints, Modifier y componentes con slots · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Explicar el ciclo de una sola pasada de Jetpack Compose: medir (*measure*), dimensionar (*size*) y colocar (*place*) bajo `Constraints`.
- Ordenar cadenas de `Modifier` de forma deliberada entendiendo cómo cada modificador envuelve al siguiente.
- Diseñar componentes reutilizables en `com.academia.ui.componentes` usando la API de *slots* (`@Composable RowScope.() -> Unit`).

**Problema real:** Un botón o tarjeta en Compose recibe un `Modifier.padding(16.dp).clickable { ... }` en lugar de `Modifier.clickable { ... }.padding(16.dp)`, dejando una zona muerta de 16 dp alrededor que no responde al tacto; además, el componente recibe 14 parámetros booleanos para mostrar u ocultar íconos y botones, volviéndose rígido e imposible de mantener.

**Modelo mental:** En Compose el layout ocurre en una sola pasada: los *constraints* (ancho/alto mínimo y máximo) bajan del padre al hijo, los tamaños elegidos suben del hijo al padre y el padre decide la posición `(x, y)` final. La cadena de `Modifier` se aplica de afuera hacia adentro como capas concéntricas, y los *slots* delegan el contenido variable al llamador sin inflar la firma del componente.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    P[Padre envía constraints] --> M[Hijo mide]
    M --> T[Elige tamaño permitido]
    T --> U[Padre coloca]
    U --> D[Dibujo, semántica e interacción]
```

1. **Bajada de restricciones (`Constraints`):** El composable padre transmite hacia abajo los límites `minWidth`, `maxWidth`, `minHeight` y `maxHeight` a lo largo de la cadena de `Modifier` en orden secuencial.
2. **Medición única y subida de tamaño:** Cada hijo se mide una sola vez respetando esos límites y devuelve su ancho y alto finales; por eso el orden de `Modifier` altera el resultado (por ejemplo, `clickable` antes o después de `padding` cambia el área táctil).
3. **Colocación y pase de dibujo:** Con las dimensiones ya conocidas, el padre ubica cada hijo en coordenadas `(x, y)` y Compose ejecuta las fases de dibujo, árbol semántico e interacción sin requerir múltiples pasadas de layout.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```kotlin
@Composable
fun EntregaCard(
    titulo: String,
    modifier: Modifier = Modifier,
    estado: @Composable RowScope.() -> Unit,
    acciones: @Composable RowScope.() -> Unit,
) {
    Card(modifier.fillMaxWidth()) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Text(titulo, style = MaterialTheme.typography.titleMedium)
            Row(content = estado)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), content = acciones)
        }
    }
}
```

```bash
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
./gradlew :app:test
./gradlew :app:assembleDebug
```

> **Trampa común:** Reutilizar el parámetro `modifier` en más de un composable hijo dentro de `EntregaCard` (por ejemplo, pasárselo tanto a `Card` como a `Column`) duplica paddings, tamaños y listeners de clic. El `modifier` recibido debe aplicarse exactamente una vez al nodo raíz del componente.

#### Ejercicio verificable 1
En `EntregaCard`, `Card` recibe `modifier.fillMaxWidth()` y el llamador invoca `EntregaCard(titulo = "ENV-10", modifier = Modifier.padding(16.dp).clickable { abrir() }, ...)`. ¿El área de 16 dp del padding responde al clic o queda fuera del área táctil? ¿Cómo cambiarías el orden del `Modifier` si quisieras que el efecto *ripple* y el toque incluyan esos 16 dp?

<details>
<summary>Ver solución comentada</summary>

Con `Modifier.padding(16.dp).clickable { abrir() }`, el padding se aplica primero como margen externo y `clickable` envuelve solo el interior reducido, por lo que los 16 dp quedan fuera del área táctil y del ripple. Si inviertes el orden a `Modifier.clickable { abrir() }.padding(16.dp)`, el área clicable y el ripple abarcan también los 16 dp de relleno.

</details>

**Respuesta esperada:** Los 16 dp quedan fuera del área táctil; para que el clic y el ripple los incluyan, hay que colocar `clickable` antes de `padding` (`Modifier.clickable { abrir() }.padding(16.dp)`).

</details>

### Tema 2: LazyColumn, grids, claves estables y estado de scroll · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Renderizar colecciones grandes en `LazyColumn` y `LazyVerticalGrid` con claves estables (`key`) y `contentType` para maximizar la reutilización de composiciones.
- Controlar el estado de scroll con `rememberLazyListState` y derivar condiciones de UI sin recomposiciones excesivas mediante `derivedStateOf`.
- Medir la fluidez del scroll en compilaciones `release` con R8 habilitado en lugar de sacar conclusiones de un build `debug`.

**Problema real:** Una lista de 500 entregas en RutaFlow sufre tirones al hacer scroll y, cuando se inserta una entrega urgente al inicio, los checkboxes expandidos o animaciones de ítems saltan al elemento equivocado porque `LazyColumn` usa el índice de posición como clave y evalúa `estado.firstVisibleItemIndex > 5` directamente en cada píxel de desplazamiento.

**Modelo mental:** `LazyColumn` solo compone los ítems visibles en el viewport más un pequeño margen. La `key` es el documento de identidad de cada fila para preservar estado y animaciones al reordenar, `contentType` agrupa plantillas estructurales reutilizables y `derivedStateOf` actúa como filtro que solo dispara recomposición cuando cambia el resultado booleano (`mostrarSubir`), no en cada píxel de scroll.

#### LA ANALOGÍA
`LazyColumn` y `LazyVerticalGrid` reciben un DSL. `key` debe ser única y estable; el
índice no lo es si insertas u ordenas. `contentType` permite reutilizar composiciones
entre estructuras equivalentes. `rememberLazyListState` conserva posición durante
recomposición; `rememberSaveable` o ViewModel cubren recreación según el requisito.
`derivedStateOf` reduce cambios observables y `snapshotFlow` convierte lecturas Compose
en Flow para telemetría. **Analogía:** una biblioteca trae a la mesa los libros visibles,
pero cada ejemplar conserva su ISBN aunque cambie de estante.

```mermaid
flowchart TD
    A[Colección de entregas] --> B[Viewport y margen]
    B --> C[Items compuestos]
    A --> D{Clave estable}
    D -->|id| E[Estado y animación siguen la entidad]
    D -->|índice| F[Estado salta al reordenar]
```

#### CÓMO FUNCIONA
`ListaEntregas` observa `estado.firstVisibleItemIndex` dentro de `derivedStateOf` para que el botón "Volver arriba" solo recomponga cuando el índice cruza el umbral 5. Cada fila usa `key = { it.id }` y `contentType = { "entrega" }` junto con `Modifier.animateItem()`, permitiendo que al reordenar o eliminar una entrega Compose anime el desplazamiento real de esa entidad sin confundir su estado interno.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```kotlin
@Composable
fun ListaEntregas(entregas: List<Entrega>, onAbrir: (String) -> Unit) {
    val estado = rememberLazyListState()
    val mostrarSubir by remember { derivedStateOf { estado.firstVisibleItemIndex > 5 } }
    Box {
        LazyColumn(state = estado) {
            items(entregas, key = { it.id }, contentType = { "entrega" }) { entrega ->
                EntregaCard(entrega.titulo, Modifier.animateItem(),
                    estado = { Text(entrega.estado) },
                    acciones = { Button({ onAbrir(entrega.id) }) { Text("Abrir") } })
            }
        }
        if (mostrarSubir) Text("Volver arriba", Modifier.align(Alignment.BottomEnd))
    }
}
```

```bash
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
./gradlew :app:test
./gradlew :app:assembleRelease
```

> **Trampa común:** Evaluar el rendimiento de `LazyColumn` en un build `debug` (sin R8 y con depuración activa) produce falsos alarmas de *jank*. Verifica siempre la fluidez en un build `release` o `benchmark` y asegúrate de que los modelos pasados a la lista (`Entrega`) sean inmutables (`val`, `List` estándar o colecciones inmutables) para que el compilador de Compose pueda omitir recomposiciones (*skippable*).

#### Ejercicio verificable 2
En `ListaEntregas`, ¿por qué `val mostrarSubir by remember { derivedStateOf { estado.firstVisibleItemIndex > 5 } }` reduce drásticamente las recomposiciones frente a escribir `val mostrarSubir = estado.firstVisibleItemIndex > 5` directamente? ¿Qué ocurriría además si dos elementos de `entregas` tuvieran el mismo `id`?

<details>
<summary>Ver solución comentada</summary>

Sin `derivedStateOf`, cada vez que cambia `firstVisibleItemIndex` (del 0 al 1, al 2, al 3, etc.) se recompone todo el bloque de `ListaEntregas` aunque `mostrarSubir` siga siendo `false`. Con `derivedStateOf`, Compose solo dispara recomposición cuando el booleano transita de `false` a `true` o de `true` a `false`. Si dos elementos comparten el mismo `id`, `LazyColumn` lanza una `IllegalArgumentException` en tiempo de ejecución porque las claves deben ser estrictamente únicas.

</details>

**Respuesta esperada:** `derivedStateOf` solo recompone cuando el booleano cambia de `false` a `true` (o viceversa) en vez de hacerlo con cada cambio de índice; dos elementos con el mismo `id` provocan un crash con `IllegalArgumentException` por clave duplicada.

</details>

### Tema 3: Formularios, IME, foco y validación accesible · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Modelar el estado de un formulario (`valor`, `tocado`, `error` derivado y ciclo `Editando -> Enviando -> Guardado/Error`) separado de los widgets Compose.
- Configurar acciones del teclado virtual (`ImeAction.Next`, `ImeAction.Done`) y manejo de foco sin perder el borrador ante errores de red o rotaciones.
- Exponer errores de validación accesibles tanto visualmente (`isError`, `supportingText`) como para lectores de pantalla mediante `Modifier.semantics { error(...) }`.

**Problema real:** Un repartidor edita una dirección larga en un formulario, pulsa "Guardar" y la red falla por timeout. Si la pantalla limpia los campos, no informa el error a TalkBack o muestra mensajes rojos antes de que el usuario siquiera empiece a escribir, el formulario genera frustración y fallos de accesibilidad.

**Modelo mental:** Un formulario profesional es una máquina de estados inmutable controlada por el ViewModel (o `SavedStateHandle` para sobrevivir a *process death*): el campo de texto (`OutlinedTextField`) es un widget tonto que refleja el estado actual, configura el teclado IME y reenvía eventos (`onCambio`, `onSiguiente`), mientras las reglas de validación viven en el modelo puro.

#### CÓMO FUNCIONA
```mermaid
stateDiagram-v2
    [*] --> Editando
    Editando --> Enviando: envío válido
    Enviando --> Guardado: respuesta aceptada
    Enviando --> Error: timeout o rechazo
    Error --> Editando: corregir sin perder texto
    Guardado --> [*]
```

1. **Edición con validación diferida:** Mientras el formulario está en `Editando`, cada `OutlinedTextField` refleja el estado inmutable del `ViewModel` y solo muestra errores en campos ya tocados o tras pulsar el botón de envío (`ImeAction.Done`), evitando marcar todo en rojo antes de escribir.
2. **Transición atómica a `Enviando`:** Al pasar las validaciones, el estado cambia a `Enviando` (bloqueando envíos duplicados y mostrando progreso) mientras se ejecuta la petición de guardado.
3. **Recuperación sin pérdida de datos:** Si el servidor acepta, pasa a `Guardado`; si hay timeout o rechazo, transiciona a `Error` anunciando el problema a TalkBack y regresa a `Editando` conservando intacto el texto que el usuario ya redactó.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```kotlin
data class Formulario(val direccion: String = "", val tocado: Boolean = false) {
    val error get() = if (tocado && direccion.length < 8) "Escribe una dirección completa" else null
}

@Composable
fun CampoDireccion(form: Formulario, onCambio: (String) -> Unit, onSiguiente: () -> Unit) {
    OutlinedTextField(
        value = form.direccion, onValueChange = onCambio,
        label = { Text("Dirección") }, isError = form.error != null,
        supportingText = { form.error?.let { Text(it) } },
        keyboardOptions = KeyboardOptions(imeAction = ImeAction.Next),
        keyboardActions = KeyboardActions(onNext = { onSiguiente() }),
        modifier = Modifier.fillMaxWidth().semantics { form.error?.let { error(it) } }
    )
}
```

```bash
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
./gradlew :app:test
./gradlew :app:connectedDebugAndroidTest
```

**Trampa común:** Guardar el texto del formulario únicamente en un `remember { mutableStateOf("") }` local del composable hace que el borrador desaparezca al rotar la pantalla o cuando el sistema mata el proceso en segundo plano. Sube el estado al ViewModel respaldado por `SavedStateHandle` (o usa `rememberSaveable` para estado puramente transitorio de UI).

#### Ejercicio verificable 3
Observa `data class Formulario(val direccion: String = "", val tocado: Boolean = false)`. ¿Qué valor devuelve `form.error` en tres momentos: (1) al abrir la pantalla (`direccion = ""`, `tocado = false`), (2) tras escribir `"Calle 5"` (`tocado = true`) y (3) tras completar `"Calle 5 #10-20"` (`tocado = true`)? ¿Por qué además es necesario `semantics { form.error?.let { error(it) } }` si ya pasamos `isError = form.error != null`?

<details>
<summary>Ver solución comentada</summary>

(1) Devuelve `null` porque `tocado` es `false` (no asusta al usuario con un error al abrir). (2) Devuelve `"Escribe una dirección completa"` porque `tocado` es `true` y `"Calle 5".length == 7 < 8`. (3) Devuelve `null` porque la longitud es `14 >= 8`. Declarar `semantics { error(it) }` asegura que TalkBack anuncie el mensaje de error asociado al campo y que las pruebas instrumentadas puedan verificar la semántica del error de forma determinista.

</details>

**Respuesta esperada:** (1) `null`, (2) `"Escribe una dirección completa"`, (3) `null`; `semantics { error(it) }` expone el texto exacto del error a TalkBack y al árbol semántico de pruebas más allá del estilo visual `isError`.

</details>

### Tema 4: Side effects, lifecycle y APIs imperativas · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Elegir correctamente entre `LaunchedEffect`, `DisposableEffect`, `SideEffect`, `rememberUpdatedState` y `produceState` según el tipo de interacción fuera de Compose.
- Vincular APIs imperativas (callbacks, listeners de ubicación o sensores) al ciclo de vida de la composición sin fugas de memoria.
- Validar el registro y liberación de efectos usando un *fake* determinista en `ui/mapa/SeguimientoEffect.kt` antes de conectar ubicación real.

**Problema real:** Un desarrollador registra un listener de ubicación directamente dentro del cuerpo de un `@Composable` o inicia una corrutina sin clave estable. En cada recomposición se registra un listener duplicado que nunca se libera al salir de la pantalla, drenando la batería y provocando `OutOfMemoryError` o callbacks sobre pantallas ya cerradas.

**Modelo mental:** La composición debe ser una función pura y libre de efectos secundarios porque Compose puede ejecutarla múltiples veces, en paralelo o descartarla. Los *Effect APIs* son las compuertas controladas que ejecutan trabajo imperativo únicamente cuando una composición se confirma (*commit*) y garantizan limpieza automática al cambiar la clave o abandonar el árbol.

#### LA ANALOGÍA
`LaunchedEffect(key)` inicia una coroutine ligada a la presencia del nodo y reinicia al
cambiar la clave. `DisposableEffect` exige liberar listener. `SideEffect` publica estado
tras composición exitosa. `rememberUpdatedState` permite que un efecto largo invoque la
callback reciente sin reiniciarse. `produceState` adapta una fuente a `State`. Las claves
representan identidad, no valores casuales. Para Flow del ViewModel usa colección
lifecycle-aware. **Analogía:** un efecto es un contrato de alquiler: registra cuándo
entras, qué cambio exige mudanza y cómo devuelves las llaves.

```mermaid
flowchart LR
    C[Composición] --> L[LaunchedEffect con clave]
    C --> D[DisposableEffect con clave]
    L --> X[Coroutine cancelada al salir]
    D --> Y[onDispose libera el listener]
    K[Cambio de clave] --> L
    K --> D
```

#### CÓMO FUNCIONA
Cuando el composable entra en composición con una clave específica (por ejemplo, `rutaId`), `DisposableEffect(rutaId)` registra el listener en la fuente de seguimiento y devuelve un bloque `onDispose` que lo desregistra automáticamente si `rutaId` cambia o si el usuario abandona la pantalla. Combinado con `rememberUpdatedState(onUbicacion)`, el listener activo siempre invoca la lambda más reciente sin necesidad de reiniciar la suscripción.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Objetivo observable
Al finalizar podrás elegir `LaunchedEffect`, `DisposableEffect`, `SideEffect`,
`rememberUpdatedState` y `produceState`. Crea `ui/mapa/SeguimientoEffect.kt` y usa un
fake antes de conectar ubicación real. **Prerrequisitos:** coroutines, lifecycle y UDF.

#### Implementación paso a paso

Crea el archivo `app/src/main/kotlin/com/academia/ui/mapa/SeguimientoEffect.kt` conectando una fuente imperativa mediante `DisposableEffect` y `rememberUpdatedState`, y verifícalo con un fake en memoria:

```kotlin
package com.academia.ui.mapa

import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.rememberUpdatedState

interface FuenteSeguimiento {
    fun iniciar(rutaId: String, listener: (Double, Double) -> Unit)
    fun detener(rutaId: String)
}

@Composable
fun SeguimientoEffect(
    rutaId: String,
    fuente: FuenteSeguimiento,
    onUbicacion: (Double, Double) -> Unit,
) {
    val callbackActual by rememberUpdatedState(onUbicacion)
    DisposableEffect(rutaId, fuente) {
        fuente.iniciar(rutaId) { lat, lng -> callbackActual(lat, lng) }
        onDispose { fuente.detener(rutaId) }
    }
}
```

```bash
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
./gradlew :app:testDebugUnitTest :app:assembleDebug
```

**Trampa común:** Usar `DisposableEffect(Unit)` cuando el efecto depende de un `rutaId` dinámico hace que al cambiar de ruta el efecto nunca se reinicie y siga escuchando la ruta anterior. Incluye siempre en las claves del efecto todas las identidades que determinan qué recurso debe estar activo (`rutaId`, `fuente`).

#### Ejercicio verificable 4
En `SeguimientoEffect`, el padre recompone 20 veces pasando una nueva instancia de la lambda `onUbicacion` mientras `rutaId` permanece en `"RUTA-7"`, y finalmente el usuario cambia a `"RUTA-8"`. ¿Cuántas veces se invoca `fuente.iniciar(...)` y `fuente.detener(...)` durante todo ese flujo?

<details>
<summary>Ver solución comentada</summary>

Durante las 20 recomposiciones con `rutaId = "RUTA-7"`, `onUbicacion` no forma parte de las claves de `DisposableEffect` (se actualiza mediante `rememberUpdatedState`), por lo que `fuente.iniciar("RUTA-7", ...)` se ejecuta **1 sola vez** y nunca se reinicia. Al cambiar `rutaId` a `"RUTA-8"`, Compose ejecuta `onDispose` (`fuente.detener("RUTA-7")`, **1 vez**) y vuelve a ejecutar el efecto (`fuente.iniciar("RUTA-8", ...)`, total **2 inicios** y **1 detención** hasta que el composable salga de pantalla).

</details>

**Respuesta esperada:** `iniciar` se llama 2 veces (una por `"RUTA-7"` y otra al cambiar a `"RUTA-8"`) y `detener` 1 vez al abandonar `"RUTA-7"`, sin reiniciarse durante las 20 recomposiciones de `onUbicacion`.

</details>

### Tema 5: Gestos, Canvas y componentes personalizados accesibles · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Elegir entre gestos de alto nivel y detectores en `Modifier.pointerInput` según la necesidad de interacción.
- Dibujar indicadores personalizados en `Canvas` convirtiendo unidades `Dp` a píxeles dentro de `DrawScope` sin mezclar estado mutable dentro del dibujo.
- Exponer semántica equivalente (`progressBarRangeInfo` y `setProgress`) para que TalkBack, teclado y pruebas instrumentadas operen el control personalizado.

**Problema real:** Un equipo construye un control deslizante personalizado de progreso de ruta con `Canvas` y `detectTapGestures`. Visualmente luce impecable, pero TalkBack lo ignora por completo porque el `Canvas` no expone información semántica ni acciones accesibles, reprobando la auditoría de accesibilidad y bloqueando los tests de UI.

**Modelo mental:** `Canvas` solo dibuja píxeles en pantalla y `pointerInput` solo captura coordenadas táctiles crudas: ninguno de los dos sabe qué significa el componente. La capa `Modifier.semantics` es el contrato paralelo que describe el valor actual (`progressBarRangeInfo`) y la acción equivalente (`setProgress`) para lectores de pantalla, navegación por teclado y pruebas automatizadas.

#### LA ANALOGÍA
Gestos de alto nivel agregan foco, ripple, teclado y semántica. Detectores como
`detectDragGestures` consumen eventos dentro de `pointerInput`; su key controla reinicio.
Canvas usa píxeles bajo `DrawScope`, por lo que conviertes `Dp` con density. El estado no
pertenece al dibujo: recibe progreso normalizado y emite intención. Expón
`progressBarRangeInfo`, descripción y acciones; respeta tamaño táctil y reduce motion
cuando la animación no sea esencial. **Analogía:** Canvas pinta el tablero, pero la capa
semántica escribe instrucciones para lector, teclado y pruebas.

```mermaid
flowchart LR
    G[Gesto de puntero] --> E[Progreso normalizado]
    B[Botón o control estándar] --> E
    E --> V[Canvas dibuja]
    E --> S[Semántica anuncia el valor]
    S --> T[TalkBack y pruebas]
```

#### CÓMO FUNCIONA
`ProgresoRuta` normaliza el parámetro `progreso` al rango `0f..1f` con `coerceIn`, declara un área táctil mínima de `48.dp` de alto, expone el estado y la mutación accesible mediante `progressBarRangeInfo` y `setProgress`, y traduce tanto el toque en `pointerInput` como la acción semántica al mismo callback `onCambio(Float)`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```kotlin
@Composable
fun ProgresoRuta(progreso: Float, onCambio: (Float) -> Unit) {
    val valor = progreso.coerceIn(0f, 1f)
    Canvas(
        Modifier.fillMaxWidth().height(48.dp)
            .semantics {
                progressBarRangeInfo = ProgressBarRangeInfo(valor, 0f..1f)
                setProgress { onCambio(it.coerceIn(0f, 1f)); true }
            }
            .pointerInput(Unit) {
                detectTapGestures { onCambio((it.x / size.width).coerceIn(0f, 1f)) }
            }
    ) {
        drawLine(Color.Gray, Offset(0f, center.y), Offset(size.width, center.y), 8.dp.toPx())
        drawCircle(Color.Blue, 12.dp.toPx(), Offset(size.width * valor, center.y))
    }
}
```

```bash
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
./gradlew :app:test
./gradlew :app:connectedDebugAndroidTest
```

**Trampa común:** En `ProgresoRuta`, `pointerInput(Unit)` captura la referencia inicial de `onCambio` y nunca se reinicia si el llamador pasa una nueva lambda en una recomposición posterior. En producción, envuelve el callback con `val onCambioActual by rememberUpdatedState(onCambio)` o pásalo como clave a `pointerInput(onCambio)` para evitar invocar cierres obsoletos.

#### Ejercicio verificable 5
En `ProgresoRuta`, si un usuario invoca `ProgresoRuta(progreso = 1.4f, onCambio = ...)` sobre un `Canvas` de `size.width = 400f` y luego toca en `x = 100f`, ¿en qué coordenada `x` se dibuja inicialmente el círculo azul y qué valor recibe `onCambio` tras el toque? ¿Cómo puede un usuario con TalkBack cambiar el progreso sin tocar una coordenada `x` específica?

<details>
<summary>Ver solución comentada</summary>

Gracias a `val valor = progreso.coerceIn(0f, 1f)`, el valor `1.4f` se acota a `1.0f`, por lo que el círculo azul se dibuja en `x = 400f * 1.0f = 400f` (borde derecho sin salirse del `Canvas`). Al tocar en `x = 100f`, `100f / 400f = 0.25f`, que se envía a `onCambio(0.25f)`. Un usuario de TalkBack cambia el progreso mediante los gestos estándar de ajuste de accesibilidad (subir/bajar volumen o deslizar arriba/abajo), que invocan la acción semántica `setProgress`.

</details>

**Respuesta esperada:** El círculo se dibuja en `x = 400f` (`1.4f` se acota a `1.0f`), el toque en `x = 100f` emite `0.25f`, y TalkBack ajusta el valor invocando la acción semántica `setProgress`.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Constraints, Modifier y componentes con slots**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Compose profesional — layouts, formularios, listas y efectos** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Una `Activity` guarda el contador solo en una propiedad en memoria sin `ViewModel` ni `savedStateHandle`, y al rotar la pantalla el valor vuelve a cero.

#### Procedimiento recomendado antes de programar (Compose profesional — layouts, formularios, listas y efectos)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Compose profesional — layouts, formularios, listas y efectos** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Compose profesional — layouts, formularios, listas y efectos** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Compose profesional — layouts, formularios, listas y efectos** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Compose profesional — layouts, formularios, listas y efectos** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Compose profesional — layouts, formularios, listas y efectos** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Compose profesional — layouts, formularios, listas y efectos** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 8](/curso/android/8) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 10](/curso/android/10).
