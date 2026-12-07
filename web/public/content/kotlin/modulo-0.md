# Módulo 0: Tu primer programa en Kotlin: hablar con la computadora sin rodeos

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** Haber completado la capa previa de fundamentos correspondiente en `learning-paths`.
> - **Resultado verificable:** Construir y verificar soluciones prácticas en **kotlin** con pruebas reproducibles.
> - **Qué NO cubre (Fuente Única de Verdad):** No re-enseña Git (`git`), Linux (`linux`), SQL (`sql`), Seguridad JWT/OAuth2 (`seguridad`), Mensajería Kafka/RabbitMQ (`mensajeria`) ni Observabilidad (`observabilidad`): consulta los cursos dueños.

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Tu primer programa en Kotlin: hablar con la computadora sin rodeos**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Tu primer saludo en 3 líneas con fun main()**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Tu primer programa en Kotlin: hablar con la computadora sin rodeos**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Kotlin distingue en el propio sistema de tipos entre referencias anulables (`T?`) y no anulables (`T`), eliminando gran parte de los `NullPointerException` en compilación. Las funciones de orden superior, clases de datos (`data class`), `sealed class` y **corrutinas** permiten modelar estados exhaustivos y asincronía secuencial sin bloquear hilos. En este módulo aplicas exactamente ese principio al trabajar con **Tu primer programa en Kotlin: hablar con la computadora sin rodeos**.

**Ficha conceptual (las 5 preguntas clave para Tu primer programa en Kotlin: hablar con la computadora sin rodeos):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Tu primer programa en Kotlin: hablar con la computadora sin rodeos** dentro de `kotlin`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Tu primer programa en Kotlin: hablar con la computadora sin rodeos** en proyectos de kotlin. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `kotlin`. |
| **Por qué se aplica aquí** | Porque dominar **Tu primer programa en Kotlin: hablar con la computadora sin rodeos** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Tu primer programa en Kotlin: hablar con la computadora sin rodeos**. |


### Tema 1: Tu primer saludo en 3 líneas con fun main() · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- comprobar tu herramienta con `kotlinc -version`: O usar un proyecto Gradle Kotlin en segundos
- crear `hola.kt` en tu carpeta viva `~/labs/kotlin/aurora-kt`: Todo el curso crecerá en esta misma carpeta
- compilar a jar y ejecutar: Ves tu primer saludo en pantalla al instante

**Problema real:** Principiantes creen que necesitan configurar un IDE gigante antes de ver una sola línea de Kotlin corriendo.

#### Cómo funciona

```mermaid
flowchart LR
  Src["Hola.kt (3 líneas)"] -->|"kotlinc + java"| Out["Hola, bienvenido a Tienda Aurora"]
```

1. **Comprobar tu herramienta con `kotlinc -version`:** O usar un proyecto Gradle Kotlin en segundos.
2. **Crear `Hola.kt` en tu carpeta viva `~/labs/kotlin/aurora-kt`:** Todo el curso crecerá en esta misma carpeta.
3. **Compilar a JAR y ejecutar:** Ves tu primer saludo en pantalla al instante.

#### Conceptos clave
- **`fun main()`:** Punto de entrada de un programa Kotlin.
- **JVM:** Máquina virtual donde corre el código compilado de Kotlin y Java.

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

**Si la terminal dice "comando no encontrado" (`PATH`):** cierra y abre una terminal nueva tras instalar; en Windows verifica *Variables de entorno → Path*, y en macOS Apple Silicon comprueba que `/opt/homebrew/bin` esté cargado en `~/.zshrc`.

[Laboratorio visual interactivo: Ciclo de Vida, Estado Inmutable UDF y Concurrencia Móvil](/visuals/temas/mobile/ciclo-vida-estado-ui-lab.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Hola, bienvenido a Tienda Aurora
```

> **Trampa común:** Olvidar `-include-runtime` al compilar con `kotlinc`: sin esa bandera `java -jar` no encuentra la librería estándar de Kotlin.

**Si algo falla:**
- **`kotlinc: command not found`:** Instala Kotlin con SDKMAN (`sdk install kotlin`), Homebrew (`brew install kotlin`) o usa IntelliJ IDEA Community.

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

**Problema real:** Usar variables modificables para todo hace que un dato cambie por error 50 líneas después.

#### Cómo funciona

```mermaid
flowchart LR
  Val["val precio = 1490 (fijo)"] --> Calc["val total = precio * cantidad"]
  Var["var cantidad = 2 (puede cambiar)"] --> Calc
```

1. **Declarar siempre `val` por defecto:** Solo cambia a `var` si realmente reasignas el valor.
2. **Representar dinero en centavos con `Long` (`1490L`):** Evita errores de redondeo decimal.
3. **Insertar cálculos dentro de cadenas con `${...}`:** Limpio y sin concatenaciones con `+`.

#### Conceptos clave
- **`val` vs `var`:** `val` es referencia de solo lectura (inmutable); `var` permite reasignación.
- **Inferencia de tipos:** Capacidad de Kotlin para deducir el tipo (`Int`, `String`, `Long`) automáticamente sin perder seguridad de tipos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Producto: Cafe Origen | Cantidad: 3 | Total: 44.70
```

> **Trampa común:** Intentar reasignar una variable `val` esperando que cambie: el compilador te detiene con `Val cannot be reassigned`.

**Si algo falla:**
- **Nota:** Para formatear siempre 2 dígitos de centavos usamos `"%02d".format(...)`.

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

**Problema real:** Cadenas interminables de `if / else if / else` repetitivos asignando a una variable mutable temporal.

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

#### Conceptos clave
- **Expresión `when`:** Estructura de selección de Kotlin más potente que `switch`, sin *fall-through* y capaz de devolver un valor.
- **Parámetro por defecto:** Valor automático de un argumento cuando quien llama no lo pasa explícitamente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Total ORO: 17000 centavos
```

**Trampa común:** Olvidar la rama `else ->` cuando usas `when` como expresión devolviendo un valor sobre `String` o `Int`.

**Si algo falla:**
- **Nota:** Con `enum` o `sealed class` (Módulo 4) ni siquiera necesitas `else` porque el compilador verifica todos los casos.

#### Ejercicio verificable 3
¿Por qué Kotlin no necesita un operador ternario `? :` aparte como Java o JavaScript?

**Respuesta esperada:** Porque if (condicion) valorA else valorB ya es una expresión que devuelve un valor directamente

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Tu primer saludo en 3 líneas con fun main()**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Tu primer programa en Kotlin: hablar con la computadora sin rodeos** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un desarrollador escribe `usuario!!.nombre` para silenciar al compilador y en producción cae con `NullPointerException`. ¿Qué operador (`?.` + `?:`) reemplaza al `!!` de forma segura?

#### Procedimiento recomendado antes de programar (Tu primer programa en Kotlin: hablar con la computadora sin rodeos)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Tu primer programa en Kotlin: hablar con la computadora sin rodeos** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Tu primer programa en Kotlin: hablar con la computadora sin rodeos** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Tu primer programa en Kotlin: hablar con la computadora sin rodeos** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Tu primer programa en Kotlin: hablar con la computadora sin rodeos** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Tu primer programa en Kotlin: hablar con la computadora sin rodeos** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Tu primer programa en Kotlin: hablar con la computadora sin rodeos** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa el Tema 1 de este módulo para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 1](/curso/kotlin/1).
