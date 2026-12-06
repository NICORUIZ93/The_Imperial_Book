# Módulo 0: Tu primer programa en Kotlin: hablar con la computadora sin rodeos

> **De dónde venimos:** Empiezas desde cero absoluto: no necesitas haber programado antes ni conocer palabras técnicas. Trabajaremos todo el curso en una sola carpeta viva `~/labs/kotlin/aurora-kt` construyendo paso a paso **Tienda Aurora Kotlin (aurora-kt)**, empezando por algo muy pequeño y creciendo poco a poco hasta nivel profesional.

## Aprende construyendo

### Tema 1: Tu primer saludo en 3 líneas con fun main() · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- comprobar tu herramienta con `kotlinc -version`: O usar un proyecto Gradle Kotlin en segundos
- crear `hola.kt` en tu carpeta viva `~/labs/kotlin/aurora-kt`: Todo el curso crecerá en esta misma carpeta
- compilar a jar y ejecutar: Ves tu primer saludo en pantalla al instante

> **Antes de empezar:** Kotlin es un lenguaje moderno, corto y amable que corre sobre la misma base que Java (JVM) y es el idioma oficial de Android.

> **Problema real:** Principiantes creen que necesitan configurar un IDE gigante antes de ver una sola línea de Kotlin corriendo.

> **En palabras sencillas:** En Kotlin solo necesitas `fun main()` («empieza aquí») y `println(...)` («escribe esto en pantalla»), sin punto y coma obligatorio ni clases envoltorio.

#### Cómo funciona

```mermaid
flowchart LR
  Src["Hola.kt (3 líneas)"] -->|"kotlinc + java"| Out["Hola, bienvenido a Tienda Aurora"]
```

1. **Comprobar tu herramienta con `kotlinc -version`:** O usar un proyecto Gradle Kotlin en segundos.
2. **Crear `Hola.kt` en tu carpeta viva `~/labs/kotlin/aurora-kt`:** Todo el curso crecerá en esta misma carpeta.
3. **Compilar a JAR y ejecutar:** Ves tu primer saludo en pantalla al instante.

#### Glosario del tema
- **`fun main()`:** Punto de entrada de un programa Kotlin.
- **JVM:** Máquina virtual donde corre el código compilado de Kotlin y Java.


> **En 60 segundos:** **Qué resuelve:** escribir código conciso, expresivo y seguro frente a `NullPointerException` tanto en Android/KMP como en servidores JVM. **Úsalo** aprovechando `val`, `data class`, `sealed interface` y Coroutines. **Evita** escribir «Java con sintaxis de Kotlin» usando `!!` por todas partes.

> **Sí vs No:**
> - Sí — Prefiere `val` (inmutable), usa `?.` / `?:` / `let` para nulos y modela estados cerrados con `sealed interface`.
> - No — Abusar del operador `!!` (anula toda la seguridad contra nulos) ni usar `GlobalScope.launch` en coroutines.

> **Predice antes de ejecutar:** Si tienes `val nombre: String? = null`, ¿qué ocurre al evaluar `nombre?.length ?: 0` frente a `nombre!!.length`?
>
> Respuesta: `nombre?.length ?: 0` devuelve de forma segura `0`, mientras que `nombre!!.length` lanza inmediatamente un `NullPointerException` y tumba la aplicación.

> **Consejo de comunidad y producción:** Los desarrolladores senior en **MoureDev** y `r/Kotlin` coinciden: el día que sustituyes `if/else` de banderas booleanas por `sealed class`/`sealed interface` + `when` exhaustivo, una clase entera de bugs desaparece en compilación.

#### Instalación del ambiente desde cero (Windows, macOS y Linux)

No damos por instalada ninguna herramienta en tu equipo. Instala **JDK 21/25 LTS y compilador Kotlin (kotlinc) o IntelliJ IDEA Community** según tu sistema operativo:

| Sistema Operativo | Comando oficial de instalación |
|---|---|
| **Windows 11/10** (PowerShell) | `winget install -e --id EclipseAdoptium.Temurin.21.JDK JetBrains.IntelliJIDEA.Community` |
| **macOS** (Terminal + Homebrew) | `brew install kotlin && brew install --cask temurin@21` |
| **Linux** (Ubuntu / Debian) | `sudo apt update && sudo apt install -y openjdk-21-jdk zip curl && curl -s "https://get.sdkman.io" | bash` |

**Verificación rápida en tu terminal:**
```bash
java -version && kotlinc -version
```

> **Si la terminal dice "comando no encontrado" (`PATH`):** cierra y abre una terminal nueva tras instalar; en Windows verifica *Variables de entorno → Path*, y en macOS Apple Silicon comprueba que `/opt/homebrew/bin` esté cargado en `~/.zshrc`.


[Laboratorio visual interactivo: Ciclo de Vida, Estado Inmutable UDF y Concurrencia Móvil](/visuals/temas/mobile/ciclo-vida-estado-ui-lab.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Kotlin (aurora-kt)** · Carpeta única `~/labs/kotlin/aurora-kt` · Archivo que creas o editas ahora: `Hola.kt` · Qué tienes listo antes de este paso: carpeta nueva `~/labs/kotlin/aurora-kt` (todavía vacía: la creas ahora mismo en el Paso 1) · Comando para probarlo: `kotlinc Hola.kt -include-runtime -d hola.jar && java -jar hola.jar`.

**Paso 1 — Crea la carpeta del proyecto** (solo la primera vez):

```bash
mkdir -p ~/labs/kotlin/aurora-kt && cd ~/labs/kotlin/aurora-kt
```

**Paso 2 — Crea el archivo `Hola.kt`** dentro de `~/labs/kotlin/aurora-kt`:

```kotlin
fun main() {
    println("Hola, bienvenido a Tienda Aurora")
}
```

Ejecuta en tu terminal dentro de `~/labs/kotlin/aurora-kt`:

```bash
kotlinc Hola.kt -include-runtime -d hola.jar && java -jar hola.jar
```

Tres líneas limpias y claras: sin punto y coma `;` y sin escribir `public class` para un programa sencillo.

> **Salida esperada:**
> ```text
> Hola, bienvenido a Tienda Aurora
> ```

> **Trampa común:** Olvidar `-include-runtime` al compilar con `kotlinc`: sin esa bandera `java -jar` no encuentra la librería estándar de Kotlin.

> **Si algo falla:**
> - **`kotlinc: command not found`:** Instala Kotlin con SDKMAN (`sdk install kotlin`), Homebrew (`brew install kotlin`) o usa IntelliJ IDEA Community.

> **Dudas frecuentes:**
> - *¿Sirve este Kotlin para Android y Backend?* Al 100 %: es exactamente el mismo lenguaje.

#### Ejercicio verificable 1
¿Qué palabra clave se usa en Kotlin para declarar una función como `main`?

**Respuesta esperada:** fun

</details>

### Tema 2: Cajas de datos inmutables (val) vs mutables (var) e interpolación $ · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- declarar siempre `val` por defecto: Solo cambia a `var` si realmente reasignas el valor
- representar dinero en centavos con `long` (`1490l`): Evita errores de redondeo decimal
- insertar cálculos dentro de cadenas con `${...}`: Limpio y sin concatenaciones con `+`

> **Antes de empezar:** Una computadora recuerda nombres, precios y cantidades guardándolos en variables. En Kotlin eliges desde el inicio si una caja puede cambiar o no.

> **Problema real:** Usar variables modificables para todo hace que un dato cambie por error 50 líneas después.

> **En palabras sencillas:** `val` es una caja con candado (se llena una sola vez, úsala casi siempre); `var` es una pizarra borrable (solo cuando el valor deba cambiar). Y con `"Total: $total"` metes el valor directo en el texto.

#### Cómo funciona

```mermaid
flowchart LR
  Val["val precio = 1490 (fijo)"] --> Calc["val total = precio * cantidad"]
  Var["var cantidad = 2 (puede cambiar)"] --> Calc
```

1. **Declarar siempre `val` por defecto:** Solo cambia a `var` si realmente reasignas el valor.
2. **Representar dinero en centavos con `Long` (`1490L`):** Evita errores de redondeo decimal.
3. **Insertar cálculos dentro de cadenas con `${...}`:** Limpio y sin concatenaciones con `+`.

#### Glosario del tema
- **`val` vs `var`:** `val` es referencia de solo lectura (inmutable); `var` permite reasignación.
- **Inferencia de tipos:** Capacidad de Kotlin para deducir el tipo (`Int`, `String`, `Long`) automáticamente sin perder seguridad de tipos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Kotlin (aurora-kt)** · Carpeta única `~/labs/kotlin/aurora-kt` · Archivo que creas o editas ahora: `Variables.kt` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kotlin/aurora-kt`: `Hola.kt` · Comando para probarlo: `kotlinc Variables.kt -include-runtime -d variables.jar && java -jar variables.jar`.

Asegúrate de estar dentro de `~/labs/kotlin/aurora-kt` y crea o actualiza `Variables.kt`:

```kotlin
fun main() {
    val producto = "Cafe Origen"
    val precioCentavos = 1490L
    var cantidad = 2
    cantidad += 1
    val totalCentavos = precioCentavos * cantidad
    println("Producto: $producto | Cantidad: $cantidad | Total: ${totalCentavos / 100}.${"%02d".format(totalCentavos % 100)}")
}
```

Ejecuta en tu terminal dentro de `~/labs/kotlin/aurora-kt`:

```bash
kotlinc Variables.kt -include-runtime -d variables.jar && java -jar variables.jar
```

Kotlin deduce `String`, `Long` e `Int` automáticamente y te impide reasignar `producto` o `precioCentavos` por accidente.

> **Salida esperada:**
> ```text
> Producto: Cafe Origen | Cantidad: 3 | Total: 44.70
> ```

> **Trampa común:** Intentar reasignar una variable `val` esperando que cambie: el compilador te detiene con `Val cannot be reassigned`.

> **Si algo falla:**
> - **Nota:** Para formatear siempre 2 dígitos de centavos usamos `"%02d".format(...)`.

> **Dudas frecuentes:**
> - *¿Puedo escribir el tipo explícito si quiero?* Sí: `val precioCentavos: Long = 1490L`.

#### Ejercicio verificable 2
¿Qué palabra clave debes preferir por defecto en Kotlin para declarar variables que no necesitan reasignarse?

**Respuesta esperada:** val

</details>

### Tema 3: Decisiones con if/when como expresiones y funciones limpias · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir funciones cortas con retorno directo (`= when ...`): Código súper expresivo
- usar parámetros con valor por defecto (`descuentopct: int = 0`) y argumentos nombrados: Adiós sobrecargas innecesarias
- recorrer rangos con `for (i in 1..3)`: Lectura natural

> **Antes de empezar:** En Kotlin `if` y `when` no son solo bloques de control: **devuelven un valor** directamente que puedes guardar en un `val`.

> **Problema real:** Cadenas interminables de `if / else if / else` repetitivos asignando a una variable mutable temporal.

> **En palabras sencillas:** `when` es un semáforo elegante con múltiples caminos que devuelve directamente el descuento correspondiente sin necesitar `break` en cada rama.

#### Cómo funciona

```mermaid
flowchart LR
  Tier["nivel = 'ORO'"] --> W{"when (nivel)"}
  W -->|"ORO"| D15["15%"]
  W -->|"PLATA"| D8["8%"]
  W -->|"else"| D0["0%"]
```

1. **Escribir funciones cortas con retorno directo (`= when ...`):** Código súper expresivo.
2. **Usar parámetros con valor por defecto (`descuentoPct: Int = 0`) y argumentos nombrados:** Adiós sobrecargas innecesarias.
3. **Recorrer rangos con `for (i in 1..3)`:** Lectura natural.

#### Glosario del tema
- **Expresión `when`:** Estructura de selección de Kotlin más potente que `switch`, sin *fall-through* y capaz de devolver un valor.
- **Parámetro por defecto:** Valor automático de un argumento cuando quien llama no lo pasa explícitamente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Kotlin (aurora-kt)** · Carpeta única `~/labs/kotlin/aurora-kt` · Archivo que creas o editas ahora: `Descuentos.kt` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kotlin/aurora-kt`: `Variables.kt` · Comando para probarlo: `kotlinc Descuentos.kt -include-runtime -d descuentos.jar && java -jar descuentos.jar`.

Asegúrate de estar dentro de `~/labs/kotlin/aurora-kt` y crea o actualiza `Descuentos.kt`:

```kotlin
fun porcentajeDescuento(nivel: String): Int = when (nivel.uppercase()) {
    "ORO" -> 15
    "PLATA" -> 8
    else -> 0
}

fun calcularTotal(precioCentavos: Long, cantidad: Int = 1, nivel: String = "BASE"): Long {
    val bruto = precioCentavos * cantidad
    val pct = porcentajeDescuento(nivel)
    return bruto - (bruto * pct) / 100
}

fun main() {
    println("Total ORO: ${calcularTotal(precioCentavos = 10000L, cantidad = 2, nivel = "ORO")} centavos")
}
```

Ejecuta en tu terminal dentro de `~/labs/kotlin/aurora-kt`:

```bash
kotlinc Descuentos.kt -include-runtime -d descuentos.jar && java -jar descuentos.jar
```

Pasar argumentos por nombre (`precioCentavos = ...`) hace la llamada autoexplicativa y resistente a errores de orden.

> **Salida esperada:**
> ```text
> Total ORO: 17000 centavos
> ```

> **Trampa común:** Olvidar la rama `else ->` cuando usas `when` como expresión devolviendo un valor sobre `String` o `Int`.

> **Si algo falla:**
> - **Nota:** Con `enum` o `sealed class` (Módulo 4) ni siquiera necesitas `else` porque el compilador verifica todos los casos.

> **Dudas frecuentes:**
> - *¿Existe el operador ternario `a ? b : c` en Kotlin?* No hace falta porque `if (a) b else c` ya es una expresión.

#### Ejercicio verificable 3
¿Por qué Kotlin no necesita un operador ternario `? :` aparte como Java o JavaScript?

**Respuesta esperada:** Porque if (condicion) valorA else valorB ya es una expresión que devuelve un valor directamente

</details>

> **Hacia dónde vamos:** Ya tienes listo *Carpeta viva ~/labs/kotlin/aurora-kt creada con tus primeros 3 archivos Kotlin* dentro de `~/labs/kotlin/aurora-kt`. En el [Módulo 1: Null Safety](/curso/kotlin/1) continuaremos sobre estos mismos archivos para avanzar a **Null Safety de verdad: adiós a los NullPointerException**.
