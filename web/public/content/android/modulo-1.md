# Módulo 1: Jetpack Compose: UI declarativa

> **Antes de empezar este módulo.** No necesitas dependencias nuevas: la plantilla Empty Activity ya declara el BOM de Compose, `ui`, `material3` y `activity-compose`.

> **De dónde venimos:** En el [Módulo 0: Ciclo de vida](/curso/android/0) cerraste *Práctica verificable de Ciclo de vida*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/android/aurora-android` (proyecto **Aplicación del repartidor Android (aurora-android)**) para dar el siguiente paso lógico: **Jetpack Compose: UI declarativa**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/android/aurora-android`.

## Aprende construyendo

### Tema 1: Composables y recomposición · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar cómo el plugin del compilador de Compose transforma una función `@Composable` para rastrear lecturas de estado y actualizar el árbol de UI;
- predecir cuándo Compose ejecuta una recomposición y cuándo puede omitirla (`skippable`) si los parámetros estables no cambiaron;
- diseñar composables declarativos idempotentes cuyo resultado dependa exclusivamente de sus parámetros de entrada.

> **Problema real:** Un desarrollador intenta ocultar o actualizar un texto buscando un `TextView` por ID o mutando variables globales dentro de un composable; al cambiar un dato, la pantalla muestra información vieja o entra en bucles infinitos de redibujo.

> **Modelo mental:** Un composable no "modifica" la pantalla paso a paso: describe cómo debe lucir la interfaz para una fotografía exacta de los datos en este instante. Cuando cambia un dato leído durante esa ejecución, Compose vuelve a llamar solo a las funciones afectadas (recomposición) y aplica únicamente las diferencias necesarias.

#### Glosario del tema

**@Composable**
- **Definición técnica:** Anotación procesada por el compilador de Kotlin (Compose Compiler) que inyecta parámetros implícitos (`Composer` y máscaras de cambios) para emitir nodos en el árbol de composición y rastrear lecturas de estado.
- **En palabras sencillas:** La marca que convierte una función normal de Kotlin en una pieza declarativa capaz de dibujar interfaz y reaccionar a cambios.
- **Ejemplo:** `@Composable fun TarjetaTarea(titulo: String, completada: Boolean)` renderizando `Text(...)`.
- **Error típico:** Ejecutar efectos secundarios directos (peticiones de red, logs críticos o mutación de estado externo) en el cuerpo del composable fuera de `LaunchedEffect` o callbacks, haciendo que se disparen en cada recomposición.

**Recomposición**
- **Definición técnica:** Re-invocación inteligente de funciones `@Composable` que leyeron un `State<T>` cuyo valor cambió, o cuyos parámetros dejaron de ser iguales a la composición previa.
- **En palabras sencillas:** Volver a ejecutar únicamente las piezas de interfaz que dependen de un dato que acaba de cambiar.
- **Ejemplo:** Cuando `completada` pasa de `false` a `true`, Compose recompone `TarjetaTarea` para aplicar `TextDecoration.LineThrough`.
- **Error típico:** Asumir que las funciones composables se ejecutan siempre en orden fijo una sola vez o en un único hilo garantizado.

#### CÓMO FUNCIONA
Durante la composición inicial, Compose registra qué valores de estado lee cada ámbito `@Composable`. Si `titulo` o `completada` cambia en el padre, Compose programa una recomposición únicamente para el ámbito de `TarjetaTarea` (y omite otros nodos cuyos argumentos estables sigan iguales), reconciliando el árbol resultante sin reconstruir toda la pantalla.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Problema real:** Un `CampoTitulo` guarda su propio `remember { mutableStateOf("") }` por dentro; cuando el padre necesita validar si el campo está vacío para habilitar el botón "Guardar" o limpiarlo al enviar, no tiene forma de leer ni reiniciar ese texto.

> **Modelo mental:** En *state hoisting*, el estado baja por parámetros y los eventos suben por lambdas. El componente hijo es como un monitor y teclado: solo muestra la imagen que recibe por cable (`valor`) y avisa cada pulsación (`onValorCambia`), mientras la torre central (padre o `ViewModel`) decide qué guardar.

#### Glosario del tema

**State hoisting (elevación de estado)**
- **Definición técnica:** Patrón arquitectónico de Jetpack Compose que mueve el estado interno de un composable hacia su llamador reemplazándolo por dos parámetros: el valor actual (`value: T`) y una función callback (`onValueChange: (T) -> Unit`).
- **En palabras sencillas:** Sacar la memoria fuera del componente visual para que quien lo usa controle y lea el dato real.
- **Ejemplo:** `CampoTitulo(valor = titulo, onValorCambia = { titulo = it })` mientras `titulo` vive en `PantallaCrearTarea`.
- **Error típico:** Duplicar el estado manteniendo una copia con `remember { mutableStateOf(valorInicial) }` dentro del hijo, haciendo que ambos valores se desincronicen cuando el padre cambia el parámetro.

**Composable stateless (sin estado)**
- **Definición técnica:** Función `@Composable` pura respecto al estado de UI que no posee llamadas a `remember { mutableStateOf(...) }` propias y cuya salida visual depende únicamente de sus argumentos.
- **En palabras sencillas:** Un componente tonto y predecible que pinta lo que le pasas y avisa cuando el usuario toca algo.
- **Ejemplo:** `fun CampoTitulo(valor: String, onValorCambia: (String) -> Unit)` delegando directamente en `TextField`.
- **Error típico:** Elevar demasiado alto un estado puramente local de animación o foco si nadie externo lo necesita, o por el contrario ocultar dentro del hijo un dato que necesita validación externa.

#### CÓMO FUNCIONA
En `PantallaCrearTarea`, `titulo` es la única fuente de verdad (*single source of truth*). Cada tecla que el usuario pulsa dentro de `TextField` dispara `onValorCambia(nuevoTexto)`, el padre actualiza `titulo = it`, y Compose recompone `CampoTitulo` con el nuevo `valor`. De este modo `PantallaCrearTarea` puede validar, transformar o limpiar `titulo` en cualquier momento.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Problema real:** Un usuario cambia un filtro o contador en pantalla con `remember { mutableStateOf(0) }`, gira el móvil para ver una tabla completa y el valor regresa a `0`; o bien aplica `Modifier.padding(16.dp).fillMaxWidth()` esperando margen interno en una fila que termina comportándose distinto por el orden de los modificadores.

> **Modelo mental:** `remember` guarda la nota en una pizarra dentro de la `Activity` (se borra si Android recrea la ventana al rotar); `rememberSaveable` la guarda en el `Bundle` del sistema. En cuanto a layouts, `Column` apila en vertical, `Row` en horizontal, `Box` superpone capas, y `Modifier` envuelve el componente de afuera hacia adentro como capas de papel de regalo.

#### Glosario del tema

**remember**
- **Definición técnica:** Función composable que almacena el resultado de su cálculo en la tabla de slots (*Slot Table*) de la composición actual y lo devuelve sin recalcular entre recomposiciones.
- **En palabras sencillas:** La memoria a corto plazo de un composable mientras la pantalla no se destruya ni se recree.
- **Ejemplo:** `var contadorVolatil by remember { mutableStateOf(0) }`.
- **Error típico:** Usar `remember` para datos ingresados por el usuario en formularios largos o pestañas activas que no deben perderse al girar el teléfono.

**rememberSaveable**
- **Definición técnica:** Variante de `remember` integrada con `SaveableStateRegistry` que serializa y restaura automáticamente tipos soportados por `Bundle` (primitivos, `String`, `Parcelable` o con `Saver` personalizado) ante recreación de `Activity` o muerte de proceso.
- **En palabras sencillas:** Memoria persistente de UI que sobrevive a recomposiciones, rotaciones de pantalla y cierres del sistema en segundo plano.
- **Ejemplo:** `var contadorPersistente by rememberSaveable { mutableStateOf(0) }`.
- **Error típico:** Pasar una instancia compleja sin `Parcelize` ni `Saver` a `rememberSaveable`, provocando `IllegalArgumentException` en tiempo de ejecución al guardar el estado.

**Modifier**
- **Definición técnica:** Objeto inmutable y encadenable que decora o altera el comportamiento, tamaño, espaciado, fondo e interacción de un elemento composable en orden secuencial.
- **En palabras sencillas:** La lista ordenada de instrucciones de estilo y tamaño que aplicas a cada pieza de tu interfaz.
- **Ejemplo:** `Modifier.fillMaxWidth().padding(16.dp)` o `Spacer(Modifier.weight(1f))` dentro de un `RowScope`.
- **Error típico:** Olvidar que el orden importa (`clickable` antes de `padding` hace clickable también el margen; `padding` antes de `background` deja el margen sin color).

#### CÓMO FUNCIONA
En `PantallaContador`, ambos contadores sobreviven mientras solo cambien otros estados y Compose recomponga el árbol. Al rotar el dispositivo, Android destruye la `Activity` y vacía la composición en memoria: `contadorVolatil` se reinicia a `0`, mientras que `rememberSaveable` recupera `contadorPersistente` desde el `Bundle` restaurado y `Column`/`Row`/`Spacer(Modifier.weight(1f))` distribuyen ambos textos en extremos opuestos de la fila.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Trampa común:** Invertir el orden de `Modifier.padding(16.dp).background(Color.LightGray)` pensando que siempre dará el mismo margen, o usar `Modifier.weight(1f)` fuera de un `RowScope`/`ColumnScope`. Recuerda que los modificadores se aplican de izquierda a derecha: el `padding` puesto antes de `background` actúa como margen externo (sin fondo), y puesto después actúa como relleno interno (con fondo).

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

> **Problema real:** Un equipo define `Color(0xFF000000)` y `Color(0xFFFFFFFF)` fijos en decenas de tarjetas; al activar el modo oscuro del sistema, el texto negro queda invisible sobre el fondo oscuro y los botones pierden la identidad visual de la app.

> **Modelo mental:** Material 3 no pinta con colores literales ("azul #0B57D0"), sino con **roles semánticos** (`primary`, `onPrimary`, `surface`, `secondary`). Tu UI pide el cargo ("dame el color secundario sobre tarjeta") y `MaterialTheme` entrega la paleta exacta según sea modo claro, modo oscuro o tema dinámico del usuario.

#### Glosario del tema

**ColorScheme**
- **Definición técnica:** Contenedor inmutable de Material 3 que agrupa los tokens de color por rol semántico (`primary`, `onPrimary`, `secondary`, `surface`, `background`, `error`, entre otros) para un tema claro u oscuro.
- **En palabras sencillas:** La paleta oficial de la app donde cada color tiene un propósito fijo en vez de un código hexadecimal suelto.
- **Ejemplo:** `lightColorScheme(primary = Color(0xFF0B57D0), secondary = Color(0xFF00897B))`.
- **Error típico:** Usar colores fijos en `Text(..., color = Color.Black)` ignorando `MaterialTheme.colorScheme`, rompiendo la legibilidad en modo oscuro.

**Color dinámico (Dynamic Color)**
- **Definición técnica:** Capacidad introducida en Android 12 (`Build.VERSION_CODES.S`, API 31) mediante `dynamicLightColorScheme(context)` y `dynamicDarkColorScheme(context)` que genera la paleta Material 3 extrayendo tonos del fondo de pantalla del usuario.
- **En palabras sencillas:** Permitir que tu app adapte automáticamente sus colores de acento al estilo personal del teléfono del usuario en Android 12 o superior.
- **Ejemplo:** Comprobar `colorDinamico && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S` antes de leer `LocalContext.current`.
- **Error típico:** Llamar a `dynamicLightColorScheme` sin verificar `Build.VERSION.SDK_INT >= Build.VERSION_CODES.S`, provocando un crash (`NoSuchMethodError` o fallo de API) en Android 11 o inferior, o activarlo en elementos donde el color de marca o alerta debe ser estricto.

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

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Trampa común:** Olvidar la comprobación `Build.VERSION.SDK_INT >= Build.VERSION_CODES.S` al llamar a `dynamicLightColorScheme` / `dynamicDarkColorScheme`, o hardcodear un `Color(0xFF...)` en un texto esperando que cambie solo al activar el modo oscuro. También evita sobrescribir colores semánticos críticos (como rojo de error o identidad legal de marca) con color dinámico.

#### Ejercicio verificable 4
Intermedio. En `RutaFlowTheme`, si un dispositivo ejecuta Android 11 (API 30) con el modo oscuro del sistema activado y `colorDinamico = true`, ¿qué `ColorScheme` aplica `MaterialTheme` y por qué?

<details>
<summary>Ver solución comentada</summary>

Aplica `Oscuro` (`darkColorScheme`), porque aunque `colorDinamico` sea `true`, la condición `Build.VERSION.SDK_INT >= Build.VERSION_CODES.S` (API 31, Android 12) resulta falsa en API 30. Al continuar en el `when`, se evalúa `oscuro` (`isSystemInDarkTheme() == true`) y selecciona el esquema oscuro estático definido para la app.

</details>

**Respuesta esperada:** Aplica el esquema `Oscuro`, porque el color dinámico requiere Android 12 (`Build.VERSION_CODES.S`, API 31) o superior.

</details>

> **Hacia dónde vamos:** En el [Módulo 2: Navegación](/curso/android/2) continuarás dentro de tu misma carpeta viva `~/labs/android/aurora-android` (sin empezar en carpetas desconectadas) para avanzar hacia **Navegación con Navigation Compose**.
