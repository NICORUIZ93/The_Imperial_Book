# Módulo 5: Funciones de extensión, Scope Functions (let, apply, run, also) y delegados

> **De dónde venimos:** En el [Módulo 4: Colecciones y lambdas](/curso/kotlin/4) dejaste listo en `~/labs/kotlin/aurora-kt`: *Pipeline funcional de analítica de catálogo sobre colecciones en aurora-kt*. Seguimos trabajando dentro de **la misma carpeta `~/labs/kotlin/aurora-kt`** de **Tienda Aurora Kotlin (aurora-kt)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Funciones de extensión, Scope Functions (let, apply, run, also) y delegados**.

## Aprende construyendo

### Tema 1: Funciones y propiedades de extensión sin modificar clases ajenas · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir `fun long.adolares(): string`: Se autocompleta en el editor apenas escribes `precio.`
- mantener las extensiones puras, cortas y específicas de dominio: No contamines `String` globalmente con lógica muy específica de un solo módulo
- probar sobre precios de tienda aurora: Código que se lee como español natural

> **Antes de empezar:** ¿Te gustaría poder escribir `1490L.aDolares()` directamente sobre cualquier `Long` sin crear clases utilitarias feas como `MoneyUtils.format(...)`? Eso son las **extensiones**.

> **Problema real:** El código se llena de clases estáticas `StringUtils`, `DateUtils` y `MoneyHelper` difíciles de descubrir.

> **Modelo mental:** Una función de extensión `fun Long.aDolares(): String` añade un botón nuevo al control remoto de `Long` visible donde la importes, sin modificar el tipo `Long` real.

#### Cómo funciona

```mermaid
flowchart LR
  Val["1490L"] -->|".aDolares()"| Str["'$14.90'"]
```

1. **Escribir `fun Long.aDolares(): String`:** Se autocompleta en el editor apenas escribes `precio.`.
2. **Mantener las extensiones puras, cortas y específicas de dominio:** No contamines `String` globalmente con lógica muy específica de un solo módulo.
3. **Probar sobre precios de Tienda Aurora:** Código que se lee como español natural.

#### Glosario del tema
- **Función de extensión:** Función que se invoca con sintaxis de método (`receptor.miFuncion()`) sin heredar ni modificar la clase original.
- **Receptor (`this`):** El objeto sobre el cual se llama la función de extensión.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Kotlin (aurora-kt)** · Carpeta única `~/labs/kotlin/aurora-kt` · Archivo que creas o editas ahora: `Extensiones.kt` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kotlin/aurora-kt`: `Secuencias.kt` · Comando para probarlo: `kotlinc Extensiones.kt -include-runtime -d extensiones.jar && java -jar extensiones.jar`.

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

> **Salida esperada:**
> ```text
> Etiqueta: $14.90
> ```

> **Trampa común:** Crear extensiones sobre `Any` o `String` con nombres genéricos que chocan en todo el proyecto.

> **Si algo falla:**
> - **Importante:** Las funciones de extensión se resuelven estáticamente según el tipo declarado en compilación (no son polimórficas en tiempo de ejecución).

> **Dudas frecuentes:**
> - *¿También existen propiedades de extensión?* Sí: `val Long.esPositivo: Boolean get() = this > 0`.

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

> **Antes de empezar:** Las 5 Scope Functions de Kotlin parecen confusas solo hasta que ves la regla de 2 preguntas: ¿usa `this` o `it`? y ¿devuelve el resultado de la lambda o el objeto mismo?

> **Problema real:** Anidar `let` dentro de `apply` dentro de `run` produce un código ilegible donde nadie sabe qué es `this` ni `it`.

> **Modelo mental:** Regla simple: **`let`** (`it`, devuelve resultado -> transformar no-nulos `x?.let { ... }`); **`apply`** (`this`, devuelve objeto -> configurar un objeto recién creado); **`also`** (`it`, devuelve objeto -> efecto secundario como loguear).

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

#### Glosario del tema
- **Scope Function:** Función de orden superior que crea un ámbito temporal alrededor de un objeto (`let`, `run`, `with`, `apply`, `also`).
- **Regla de claridad:** Nunca anides más de una Scope Function si pierde legibilidad; usa variables `val` nombradas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Kotlin (aurora-kt)** · Carpeta única `~/labs/kotlin/aurora-kt` · Archivo que creas o editas ahora: `ScopeFunctions.kt` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kotlin/aurora-kt`: `Extensiones.kt` · Comando para probarlo: `kotlinc ScopeFunctions.kt -include-runtime -d scope.jar && java -jar scope.jar`.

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

> **Salida esperada:**
> ```text
> Config creada: Tienda Aurora
> Aplicando AURORA15 en Tienda Aurora
> ```

> **Trampa común:** Usar `run` o `let` innecesariamente en expresiones que serían más claras con un simple `val` normal.

> **Si algo falla:**
> - **Truco memorizable:** `apply` y `also` devuelven el **objeto original**; `let`, `run` y `with` devuelven el **último valor de la lambda**.

> **Dudas frecuentes:**
> - *¿Cuándo usar `with(objeto) { ... }`?* Cuando ya tienes un objeto no nulo y quieres llamar varios de sus métodos seguidos sin repetir su nombre.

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

> **Antes de empezar:** Kotlin permite delegar el comportamiento de `get`/`set` de una propiedad a un objeto reutilizable mediante la palabra clave `by`.

> **Problema real:** Repetir código de caché perezosa o notificación de cambios en 15 propiedades distintas.

> **Modelo mental:** `val catalogo by lazy { cargarDesdeDisco() }` ejecuta la carga pesada únicamente si alguien llega a leer `catalogo`, y solo una vez.

#### Cómo funciona

```mermaid
flowchart LR
  Prop["val catalogo by lazy { ... }"] -->|"1ra lectura"| Calc["Calcula y guarda"]
  Prop -->|"2da lectura"| Cache["Devuelve inmediato"]
```

1. **Usar `by lazy` para inicializaciones costosas bajo demanda:** Seguro entre hilos por defecto.
2. **Conocer `Delegates.observable` para reaccionar ante cambios de valor:** Útil en modelos observables.
3. **Conocer delegación de clases (`class MiRepo(r: Repo) : Repo by r`):** Patrón Decorator en 1 sola línea.

#### Glosario del tema
- **Propiedad delegada (`by`):** Propiedad cuyo `get()` (y opcionalmente `set()`) se delega a una clase auxiliar reutilizable.
- **Decorator con `by`:** Implementación automática de todos los métodos de una interfaz delegando en otra instancia.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Kotlin (aurora-kt)** · Carpeta única `~/labs/kotlin/aurora-kt` · Archivo que creas o editas ahora: `Delegados.kt` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kotlin/aurora-kt`: `ScopeFunctions.kt` · Comando para probarlo: `kotlinc Delegados.kt -include-runtime -d delegados.jar && java -jar delegados.jar`.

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

> **Salida esperada:**
> ```text
> Instancia creada (aun no cargo)
> Cargando catalogo por primera vez...
> [CAF-001, TAZ-002]
> [CAF-001, TAZ-002]
> ```

> **Trampa común:** Usar `by lazy` con un bloque que depende de parámetros que cambian en cada llamada: `lazy` se evalúa una única vez y nunca más.

> **Si algo falla:**
> - **Nota en hilo único (UI Android):** `lazy(LazyThreadSafetyMode.NONE)` evita el candado de sincronización cuando garantizas acceso desde el hilo principal.

> **Dudas frecuentes:**
> - *¿También puedo delegar un `Map`?* Sí: `class Usuario(mapa: Map<String, Any?>) { val nombre: String by mapa }`.

#### Ejercicio verificable 3
¿Cuántas veces se ejecuta el bloque de `by lazy { ... }` si lees esa propiedad 50 veces?

**Respuesta esperada:** Exactamente una sola vez (en la primera lectura), devolviendo el valor cacheado en las siguientes 49

</details>

> **Hacia dónde vamos:** Ya tienes listo *Utilidades de formato de moneda con extensiones y uso idiomático de Scope Functions* dentro de `~/labs/kotlin/aurora-kt`. En el [Módulo 6: Genéricos y Result](/curso/kotlin/6) continuaremos sobre estos mismos archivos para avanzar a **Genéricos, varianza (out/in) y manejo de errores funcional con Result**.
