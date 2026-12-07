# Módulo 5: Funciones de extensión, Scope Functions (let, apply, run, also) y delegados

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Funciones de extensión, Scope Functions (let, apply, run, also) y delegados**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Funciones y propiedades de extensión sin modificar clases ajenas**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Funciones de extensión, Scope Functions (let, apply, run, also) y delegados**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Kotlin distingue en el propio sistema de tipos entre referencias anulables (`T?`) y no anulables (`T`), eliminando gran parte de los `NullPointerException` en compilación. Las funciones de orden superior, clases de datos (`data class`), `sealed class` y **corrutinas** permiten modelar estados exhaustivos y asincronía secuencial sin bloquear hilos. En este módulo aplicas exactamente ese principio al trabajar con **Funciones de extensión, Scope Functions (let, apply, run, also) y delegados**.

**Ficha conceptual (las 5 preguntas clave para Funciones de extensión, Scope Functions (let, apply, run, also) y delegados):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Funciones de extensión, Scope Functions (let, apply, run, also) y delegados** dentro de `kotlin`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Funciones de extensión, Scope Functions (let, apply, run, also) y delegados** en proyectos de kotlin. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `kotlin`. |
| **Por qué se aplica aquí** | Porque dominar **Funciones de extensión, Scope Functions (let, apply, run, also) y delegados** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Funciones de extensión, Scope Functions (let, apply, run, also) y delegados**. |


### Tema 1: Funciones y propiedades de extensión sin modificar clases ajenas · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir `fun long.adolares(): string`: Se autocompleta en el editor apenas escribes `precio.`
- mantener las extensiones puras, cortas y específicas de dominio: No contamines `String` globalmente con lógica muy específica de un solo módulo
- probar sobre precios de tienda aurora: Código que se lee como español natural

**Problema real:** El código se llena de clases estáticas `StringUtils`, `DateUtils` y `MoneyHelper` difíciles de descubrir.

**Modelo mental:** Una función de extensión `fun Long.aDolares(): String` añade un botón nuevo al control remoto de `Long` visible donde la importes, sin modificar el tipo `Long` real.

#### Cómo funciona

```mermaid
flowchart LR
  Val["1490L"] -->|".aDolares()"| Str["'$14.90'"]
```

1. **Escribir `fun Long.aDolares(): String`:** Se autocompleta en el editor apenas escribes `precio.`.
2. **Mantener las extensiones puras, cortas y específicas de dominio:** No contamines `String` globalmente con lógica muy específica de un solo módulo.
3. **Probar sobre precios de Tienda Aurora:** Código que se lee como español natural.

#### Conceptos clave
- **Función de extensión:** Función que se invoca con sintaxis de método (`receptor.miFuncion()`) sin heredar ni modificar la clase original.
- **Receptor (`this`):** El objeto sobre el cual se llama la función de extensión.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/kotlin/aurora-kt` y crea o actualiza `Extensiones.kt`:

```kotlin
fun Long.aDolares(): String = "$%d.%02d".format(this / 100, kotlin.math.abs(this % 100))

fun main() {
    val precio = 1490L
    println("Etiqueta: ${precio.aDolares()}")
}
```

Ejecuta en tu terminal dentro de `~/labs/kotlin/aurora-kt`:

```bash
kotlinc Extensiones.kt -include-runtime -d extensiones.jar && java -jar extensiones.jar
```

Cualquier `Long` de tu módulo de Tienda Aurora ahora sabe formatearse a dólares con `.aDolares()`.

**Salida esperada:**
```text
Etiqueta: $14.90
```

> **Trampa común:** Crear extensiones sobre `Any` o `String` con nombres genéricos que chocan en todo el proyecto.

**Si algo falla:**
- **Importante:** Las funciones de extensión se resuelven estáticamente según el tipo declarado en compilación (no son polimórficas en tiempo de ejecución).

#### Ejercicio verificable 1
¿Cómo se resuelven las funciones de extensión en Kotlin: de forma estática en compilación o dinámica por polimorfismo?

**Respuesta esperada:** De forma estática en tiempo de compilación según el tipo declarado del receptor

</details>

### Tema 2: Elegir sin dudas entre let, apply, also, run y with · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar `?.let { ... }` para operar sobre un valor nullable: Limpio y thread-safe
- usar `apply { ... }` para inicializar builders o configuraciones: Devuelve el propio objeto configurado
- usar `also { println(...) }` para depurar en medio de una cadena sin romperla: Devuelve el mismo objeto intacto

**Problema real:** Anidar `let` dentro de `apply` dentro de `run` produce un código ilegible donde nadie sabe qué es `this` ni `it`.

**Modelo mental:** Regla simple: **`let`** (`it`, devuelve resultado -> transformar no-nulos `x?.let { ... }`); **`apply`** (`this`, devuelve objeto -> configurar un objeto recién creado); **`also`** (`it`, devuelve objeto -> efecto secundario como loguear).

#### Cómo funciona

```mermaid
flowchart LR
  SF["¿Qué necesitas?"] --> L["Transformar nullable -> let"]
  SF --> A["Configurar objeto -> apply"]
  SF --> Al["Log / efecto lateral -> also"]
```

1. **Usar `?.let { ... }` para operar sobre un valor nullable:** Limpio y thread-safe.
2. **Usar `apply { ... }` para inicializar builders o configuraciones:** Devuelve el propio objeto configurado.
3. **Usar `also { println(...) }` para depurar en medio de una cadena sin romperla:** Devuelve el mismo objeto intacto.

#### Conceptos clave
- **Scope Function:** Función de orden superior que crea un ámbito temporal alrededor de un objeto (`let`, `run`, `with`, `apply`, `also`).
- **Regla de claridad:** Nunca anides más de una Scope Function si pierde legibilidad; usa variables `val` nombradas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/kotlin/aurora-kt` y crea o actualiza `ScopeFunctions.kt`:

```kotlin
class ConfigTienda {
    var nombre: String = ""
    var moneda: String = "USD"
}

fun main() {
    val cfg = ConfigTienda().apply {
        nombre = "Tienda Aurora"
        moneda = "USD"
    }.also { println("Config creada: ${it.nombre}") }

    val cupon: String? = "AURORA15"
    val mensaje = cupon?.let { "Aplicando $it en ${cfg.nombre}" } ?: "Sin cupon"
    println(mensaje)
}
```

Ejecuta en tu terminal dentro de `~/labs/kotlin/aurora-kt`:

```bash
kotlinc ScopeFunctions.kt -include-runtime -d scope.jar && java -jar scope.jar
```

Cada función cumple exactamente su rol idiomático: `apply` configura, `also` registra el log y `?.let` transforma el cupón no nulo.

**Salida esperada:**
```text
Config creada: Tienda Aurora
Aplicando AURORA15 en Tienda Aurora
```

> **Trampa común:** Usar `run` o `let` innecesariamente en expresiones que serían más claras con un simple `val` normal.

**Si algo falla:**
- **Truco memorizable:** `apply` y `also` devuelven el **objeto original**; `let`, `run` y `with` devuelven el **último valor de la lambda**.

#### Ejercicio verificable 2
¿Qué diferencia clave existe entre `apply` y `also` respecto a cómo acceden al objeto receptor dentro de la lambda?

**Respuesta esperada:** apply accede al objeto como this y also accede al objeto como it (ambas devuelven el objeto original)

</details>

### Tema 3: Propiedades delegadas: by lazy, Delegates.observable y delegación de interfaces · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar `by lazy` para inicializaciones costosas bajo demanda: Seguro entre hilos por defecto
- conocer `delegates.observable` para reaccionar ante cambios de valor: Útil en modelos observables
- conocer delegación de clases (`class mirepo(r: repo) : repo by r`): Patrón Decorator en 1 sola línea

**Problema real:** Repetir código de caché perezosa o notificación de cambios en 15 propiedades distintas.

**Modelo mental:** `val catalogo by lazy { cargarDesdeDisco() }` ejecuta la carga pesada únicamente si alguien llega a leer `catalogo`, y solo una vez.

#### Cómo funciona

```mermaid
flowchart LR
  Prop["val catalogo by lazy { ... }"] -->|"1ra lectura"| Calc["Calcula y guarda"]
  Prop -->|"2da lectura"| Cache["Devuelve inmediato"]
```

1. **Usar `by lazy` para inicializaciones costosas bajo demanda:** Seguro entre hilos por defecto.
2. **Conocer `Delegates.observable` para reaccionar ante cambios de valor:** Útil en modelos observables.
3. **Conocer delegación de clases (`class MiRepo(r: Repo) : Repo by r`):** Patrón Decorator en 1 sola línea.

#### Conceptos clave
- **Propiedad delegada (`by`):** Propiedad cuyo `get()` (y opcionalmente `set()`) se delega a una clase auxiliar reutilizable.
- **Decorator con `by`:** Implementación automática de todos los métodos de una interfaz delegando en otra instancia.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/kotlin/aurora-kt` y crea o actualiza `Delegados.kt`:

```kotlin
class CatalogoPerezoso {
    val items: List<String> by lazy {
        println("Cargando catalogo por primera vez...")
        listOf("CAF-001", "TAZ-002")
    }
}

fun main() {
    val cat = CatalogoPerezoso()
    println("Instancia creada (aun no cargo)")
    println(cat.items)
    println(cat.items)
}
```

Ejecuta en tu terminal dentro de `~/labs/kotlin/aurora-kt`:

```bash
kotlinc Delegados.kt -include-runtime -d delegados.jar && java -jar delegados.jar
```

Observa que `"Cargando catalogo por primera vez..."` se imprime UNA sola vez al leer `cat.items`, nunca al construir `CatalogoPerezoso`.

**Salida esperada:**
```text
Instancia creada (aun no cargo)
Cargando catalogo por primera vez...
[CAF-001, TAZ-002]
[CAF-001, TAZ-002]
```

**Trampa común:** Usar `by lazy` con un bloque que depende de parámetros que cambian en cada llamada: `lazy` se evalúa una única vez y nunca más.

**Si algo falla:**
- **Nota en hilo único (UI Android):** `lazy(LazyThreadSafetyMode.NONE)` evita el candado de sincronización cuando garantizas acceso desde el hilo principal.

#### Ejercicio verificable 3
¿Cuántas veces se ejecuta el bloque de `by lazy { ... }` si lees esa propiedad 50 veces?

**Respuesta esperada:** Exactamente una sola vez (en la primera lectura), devolviendo el valor cacheado en las siguientes 49

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Funciones y propiedades de extensión sin modificar clases ajenas**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Funciones de extensión, Scope Functions (let, apply, run, also) y delegados** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Se lanza una corrutina con `GlobalScope.launch` desde una pantalla que el usuario puede cerrar antes de terminar. ¿Qué ventaja ofrece `viewModelScope` o `lifecycleScope`?

#### Procedimiento recomendado antes de programar (Funciones de extensión, Scope Functions (let, apply, run, also) y delegados)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Funciones de extensión, Scope Functions (let, apply, run, also) y delegados** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Funciones de extensión, Scope Functions (let, apply, run, also) y delegados** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En desarrollo móvil, la UI declarativa reacciona a un estado inmutable expuesto por el ViewModel/Controller, ejecutando E/S fuera del hilo principal (coroutines/async-await) para mantener 60–120 fps sin bloquear la interfaz.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica ciclo de vida (rotación/background), manejo de estados *loading/error/data* y ausencia de fugas en el hilo UI.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Funciones de extensión, Scope Functions (let, apply, run, also) y delegados** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Funciones de extensión, Scope Functions (let, apply, run, also) y delegados** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Kotlin idiomático, el sistema de tipos distingue nulabilidad (`?` vs no-nulo), `data class` y `sealed class` modelan estados finitos exhaustivos en `when`, y las coroutines estructuradas garantizan cancelación cooperativa.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta las pruebas (`./gradlew test`) verificando tipos nulos, casos del `when` y manejo de excepciones.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Funciones de extensión, Scope Functions (let, apply, run, also) y delegados** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Funciones de extensión, Scope Functions (let, apply, run, also) y delegados** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 4](/curso/kotlin/4) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 6](/curso/kotlin/6).
