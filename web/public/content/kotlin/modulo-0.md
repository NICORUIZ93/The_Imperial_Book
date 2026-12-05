# Módulo 0: Tu primer programa Kotlin: variables, null safety y funciones

> **Tu punto de partida real:** Empiezas Kotlin puro desde cero absoluto, orientado a consola, backend JVM y multiplataforma (sin código Android ni XML legado). Aquí ejecutas tu primer programa, dominas `val` vs `var`, eliminas los `NullPointerException` en compilación y escribes funciones expresivas.

> **De dónde venimos:** Empiezas desde cero absoluto en el proyecto **Núcleo de reglas en Kotlin**. Crea tu espacio de trabajo con `mkdir -p ~/labs/kotlin/m0 && cd ~/labs/kotlin/m0` (herramientas base: Kotlin, kotlinc, JVM); cada tema siguiente evoluciona paso a paso sobre este mismo laboratorio.

## Aprende construyendo

### Tema 1: Ejecutar Kotlin puro en CLI/Gradle y declarar `val` frente a `var` · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- compilar y ejecutar programas Kotlin puros directamente desde terminal (`kotlinc` / `java -jar`) o dentro de un proyecto Gradle;
- distinguir entre referencias inmutables (**`val`**) y referencias mutables (**`var`**);
- aprovechar la **inferencia de tipos** manteniendo tipado estático fuerte.

> **Antes de seguir:** Kotlin es un lenguaje de tipado estático moderno que corre sobre la JVM (y también nativo/JS/Wasm en Multiplatform). No necesitas escribir `public static void main` ni puntos y coma `;` al final de cada línea.

> **Problema real:** En lenguajes tradicionales o código Java antiguo, todas las variables son reasignables por defecto y los desarrolladores cambian el valor de una variable de entrada a mitad de una función, causando bugs difíciles de rastrear cuando otro bloque asume el valor inicial.

> **Modelo mental:** **`val`** (*value*) es una etiqueta pegada con pegamento permanente a una caja: una vez asignada, esa variable no puede apuntar a otra caja distinta (solo lectura). **`var`** (*variable*) es una etiqueta con imán que puedes despegar y mover a otro valor más adelante. En Kotlin moderno la regla de oro es: **declara todo como `val` por defecto** y cambia a `var` únicamente cuando necesites reasignar explícitamente.

#### Cómo funciona

```mermaid
flowchart LR
  Code["Main.kt (fun main())"] -->|"kotlinc Main.kt -include-runtime -d app.jar"| Jar["Bytecode JVM (app.jar)"]
  Jar -->|"java -jar app.jar"| Out["Ejecución instantánea en consola"]
```

1. **Punto de entrada limpio:** Un programa Kotlin puro comienza con `fun main() { ... }` (o `fun main(args: Array<String>)` si lees argumentos CLI).
2. **`val` frente a `var`:** `val nombre = "Floci"` infiere tipo `String` y prohíbe reasignar `nombre = "Otro"` en compilación; `var intentos = 0` permite incrementarlo (`intentos++`), conservando siempre su tipo `Int`.
3. **String templates:** Inserta variables o expresiones directamente dentro de texto usando `$nombre` o `${intentos + 1}` sin concatenaciones verbosas con `+`.

#### Glosario del tema
- **`val` vs `var`:** `val` declara una referencia de solo lectura (no reasignable); `var` declara una variable mutable que puede reasignarse al mismo tipo.
- **Inferencia de tipos:** Capacidad del compilador `kotlinc` para deducir automáticamente el tipo estático exacto de una variable a partir de su valor inicial.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Núcleo de reglas en Kotlin** · Carpeta `~/labs/kotlin/m0` · Archivo/entorno `Main.kt` · Estado previo: arrancas limpio en `~/labs/kotlin/m0` tras completar la preparación inicial del capítulo · Ejecución: `mkdir -p /tmp/lab-kt-m0`.

Crea un archivo `Main.kt` puro en `/tmp/lab-kt-m0`, declara variables con `val` y `var` usando string templates, compílalo a `.jar` y ejecútalo en la JVM:

```bash
mkdir -p /tmp/lab-kt-m0
cat << 'EOF' > /tmp/lab-kt-m0/Main.kt
fun main() {
    val curso = "Kotlin Puro"
    val version = 2.1
    var ejerciciosCompletados = 0

    ejerciciosCompletados += 1
    println("Bienvenido a $curso v$version — Ejercicios: $ejerciciosCompletados")
    println("Siguiente meta: ${ejerciciosCompletados + 1}")
}
EOF
kotlinc /tmp/lab-kt-m0/Main.kt -include-runtime -d /tmp/lab-kt-m0/app.jar
java -jar /tmp/lab-kt-m0/app.jar
rm -rf /tmp/lab-kt-m0
```

> **Salida esperada:** Imprime `Bienvenido a Kotlin Puro v2.1 — Ejercicios: 1` y `Siguiente meta: 2`. Si intentaras reasignar `curso = "Otro"`, el compilador rechazaría el código antes de generar el `.jar`.

> **Trampa común:** Confundir `val` con "objeto profundamente inmutable": `val lista = mutableListOf(1, 2)` impide reasignar la variable `lista = ...`, pero sí permite mutar el contenido interno de la lista (`lista.add(3)`). Para inmutabilidad real de datos usa también tipos de solo lectura como `listOf(1, 2)`.

> **Si algo falla:**
> - **`kotlinc: command not found`:** Instala Kotlin CLI mediante SDKMAN (`sdk install kotlin`), Homebrew (`brew install kotlin`), o corre el código vía `./gradlew run` dentro de un proyecto Gradle.
> - **`no main manifest attribute` al ejecutar `java -jar`:** Olvidaste `-include-runtime` al compilar con `kotlinc`.

> **Dudas frecuentes:**
> - *¿Puedo ejecutar scripts rápidos de Kotlin sin compilar `.jar` a mano?* Sí: guarda el código como `script.main.kts` y ejecútalo directo con `kotlin script.main.kts`, o usa el REPL interactivo escribiendo `kotlinc` sin argumentos.

#### Ejercicio verificable 1
Si intentas reasignar una variable declarada con `val` en Kotlin, ¿en qué momento se detecta el error: al compilar (`kotlinc`) o recién al ejecutar el programa?

**Respuesta esperada:** Al compilar|en tiempo de compilación
</details>

### Tema 2: Null safety en tiempo de compilación: tipos anulables (`?`), `?.` y `?:` · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- diferenciar en el sistema de tipos una referencia no nula (`String`) de una referencia anulable (`String?`);
- encadenar accesos seguros sin `if` verbosos usando el operador de llamada segura **`?.`**;
- proveer valores de respaldo limpios con el operador Elvis **`?:`** y evitar el peligroso `!!`.

> **Antes de seguir:** El creador de las referencias nulas calificó `null` como *"el error del billón de dólares"*. Kotlin resuelve esto sacando la nulabilidad del runtime y poniéndola **en el tipo mismo** para que el compilador te obligue a manejarla antes de ejecutar nada.

> **Problema real:** En Java o JavaScript lees un campo opcional `usuario.perfil.ciudad.uppercase()`; en pruebas funciona perfecto, pero en producción llega un usuario sin perfil y la aplicación explota con `NullPointerException` en plena hora pico.

> **Modelo mental:** Imagina dos cajas etiquetadas: **`String`** es una caja sellada que el compilador **garantiza** que siempre contiene un texto real dentro (jamás puede guardar `null`). **`String?`** (con interrogación) es una caja etiquetada *"puede venir vacía (`null`)"*: Kotlin te prohíbe llamar directamente `.length` sobre ella hasta que la abras de forma segura con **`?.`** (si viene vacía no hace nada y devuelve `null`), o proporciones un plan B inmediato con **`?:`** (operador Elvis).

#### Cómo funciona

```mermaid
flowchart LR
  S["nombre: String (Nunca null)"] -->|"nombre.length"| OK["Compila directo"]
  NS["apodo: String? (Puede ser null)"] -->|"apodo.length"| Err["Error de compilación"]
  NS -->|"apodo?.length ?: 0"| Safe["Devuelve longitud o 0 seguro"]
```

1. **Separación estricta de tipos:** No puedes asignar `null` a `val texto: String`. Si un dato puede faltar, debes declararlo explícitamente `String?`.
2. **Llamada segura (`?.`) y Elvis (`?:`):** `usuario?.email?.lowercase() ?: "sin-correo@local"` recorre toda la cadena sin riesgo de crash; si cualquier eslabón es `null`, toda la expresión evalúa al valor por defecto de la derecha.
3. **Smart casts:** Si verificas `if (apodo != null) { println(apodo.length) }`, el compilador recuerda la comprobación y trata automáticamente `apodo` como `String` no nulo dentro de ese bloque.

#### Glosario del tema
- **Null safety:** Característica del sistema de tipos de Kotlin que distingue referencias que nunca pueden ser `null` (`T`) de las que sí pueden serlo (`T?`), previniendo `NullPointerException` en tiempo de compilación.
- **Operador Elvis (`?:`):** Operador binario que devuelve el valor de su izquierda si no es `null`, o evalúa la expresión de respaldo de su derecha cuando es `null`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Núcleo de reglas en Kotlin** · Carpeta `~/labs/kotlin/m0` · Archivo/entorno terminal en `~/labs/kotlin/m0` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/kotlin/m0` · Ejecución: `mkdir -p /tmp/lab-kt-null`.

Escribe y compila un programa CLI que procese configuraciones opcionales usando tipos anulables (`String?`), encadenamiento `?.`, operador Elvis `?:` y *smart casts*:

```bash
mkdir -p /tmp/lab-kt-null
cat << 'EOF' > /tmp/lab-kt-null/NullSafety.kt
fun formatearAlias(alias: String?): String {
    val limpio = alias?.trim()?.uppercase() ?: "ANONIMO"
    return "Usuario: $limpio"
}

fun imprimirLongitud(texto: String?) {
    if (texto == null) {
        println("Texto ausente (0 caracteres)")
        return
    }
    // Smart cast automático: aquí texto ya es String no nulo
    println("'$texto' tiene ${texto.length} caracteres")
}

fun main() {
    println(formatearAlias("  dev_kotlin "))
    println(formatearAlias(null))
    imprimirLongitud("Hola")
    imprimirLongitud(null)
}
EOF
kotlinc /tmp/lab-kt-null/NullSafety.kt -include-runtime -d /tmp/lab-kt-null/null.jar
java -jar /tmp/lab-kt-null/null.jar
rm -rf /tmp/lab-kt-null
```

> **Salida esperada:** Imprime `Usuario: DEV_KOTLIN`, `Usuario: ANONIMO`, `'Hola' tiene 4 caracteres` y `Texto ausente (0 caracteres)` sin ninguna comprobación manual repetitiva ni excepción posible.

> **Trampa común:** Abusar del operador `!!` (*not-null assertion*, por ejemplo `alias!!.length`) para silenciar rápido al compilador: usar `!!` vuelve a abrir exactamente la puerta al `NullPointerException` en producción que Kotlin intentó evitar. Resérvalo únicamente para casos matemáticamente imposibles o tests puntuales donde quieras que falle de inmediato.

> **Si algo falla:**
> - **`Only safe (?.) or non-null asserted (!!.) calls are allowed on a nullable receiver`:** Intentaste llamar un método directo sobre un tipo `T?`; usa `?.` o maneja el `null` con `?:`.
> - **Smart cast falla sobre un `var` global/propiedad:** Si otra parte del código o hilo pudiera cambiar ese `var` entre la comprobación `!= null` y su uso, el compilador rechaza el smart cast; usa `val local = propiedad` o `.let { ... }`.

> **Dudas frecuentes:**
> - *¿`?:` sirve también para salir temprano de una función?* Sí: un patrón muy idiomático en Kotlin es `val id = inputId ?: return` o `val cfg = leerConfig() ?: error("Falta config")`.

#### Ejercicio verificable 2
Dada la variable `val puerto: Int? = null`, ¿qué expresión idiomatica de una línea en Kotlin devuelve `8080` cuando `puerto` es `null` y el valor real cuando no lo es?

**Respuesta esperada:** puerto ?: 8080
</details>

### Tema 3: Funciones, parámetros por defecto, argumentos nombrados y `when` · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- escribir funciones regulares y funciones de **expresión única** (`= ...`) limpias;
- eliminar sobrecargas repetitivas usando **parámetros por defecto** y **argumentos nombrados**;
- usar **`if`** y **`when`** como **expresiones** que devuelven un valor directamente.

> **Antes de seguir:** En Kotlin tanto `if` como `when` y `try` no son solo sentencias de flujo: son **expresiones** que producen un valor, igual que un operador ternario elegante pero mucho más legible (de hecho, Kotlin no tiene `cond ? a : b` porque usa `if (cond) a else b`).

> **Problema real:** Tienes una función `conectar(host, puerto, tls, reintentos, timeoutMs)` y al leer una llamada `conectar("db.local", 5432, true, 3, 5000)` nadie recuerda qué significa `true` o `3` sin entrar a leer la definición; además en otro lenguaje tendrías que escribir 4 sobrecargas distintas para omitir parámetros opcionales.

> **Modelo mental:** Una función con **parámetros por defecto** es como pedir un café con receta base estándar (`leche = "entera", azucar = 0, tamano = "M"`): quien quiera lo estándar solo dice `pedirCafe()`, y quien quiera cambiar algo concreto usa **argumentos nombrados** (`pedirCafe(azucar = 2)`) sin importar el orden ni adivinar booleanos anónimos. Por su parte, **`when`** reemplaza al viejo `switch` sin `break` accidentales y valida múltiples rangos, tipos o condiciones limpiamente.

#### Cómo funciona

```mermaid
flowchart LR
  Call["crearCliente(host = 'api', tls = true)"] --> Def["host: String, puerto: Int = 443, tls: Boolean = true"]
  Def --> When["when (puerto) -> 80..443, else"]
  When --> Ret["Devuelve valor directo sin breaks"]
```

1. **Expresión única:** Cuando una función calcula un solo resultado, `fun doble(x: Int) = x * 2` ahorra llaves y `return` manteniendo claridad total.
2. **Parámetros por defecto + nombrados:** Defines valores predeterminados en la firma (`puerto: Int = 8080`) y al invocar pasas nombres explícitos (`timeoutMs = 3000`) para máxima legibilidad en booleanos y números.
3. **`when` como expresión:** No existe *fall-through* (no necesitas `break`); puedes evaluar valores exactos (`200, 201 -> "OK"`), rangos (`in 400..499 -> "Error cliente"`) o condiciones arbitrarias.

#### Glosario del tema
- **Argumentos nombrados:** Sintaxis que permite pasar parámetros indicando explícitamente el nombre del parámetro (`timeoutMs = 5000`), evitando confusión de orden o booleanos opacos.
- **`when` como expresión:** Estructura de bifurcación múltiple sin *fall-through* que devuelve un resultado según la primera rama coincidente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Núcleo de reglas en Kotlin** · Carpeta `~/labs/kotlin/m0` · Archivo/entorno `AgendaCli.kt` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/kotlin/m0` · Ejecución: `mkdir -p /tmp/lab-kt-fn`.

Implementa un pequeño clasificador HTTP y constructor de URLs en Kotlin puro combinando funciones de expresión única, argumentos nombrados con defaults y `when` como expresión:

```bash
mkdir -p /tmp/lab-kt-fn
cat << 'EOF' > /tmp/lab-kt-fn/Funciones.kt
fun construirUrl(
    host: String,
    puerto: Int = 443,
    tls: Boolean = true,
    ruta: String = "/"
): String {
    val esquema = if (tls) "https" else "http"
    return "$esquema://$host:$puerto$ruta"
}

fun clasificarHttp(codigo: Int): String = when (codigo) {
    in 200..299 -> "Éxito ($codigo)"
    in 400..499 -> "Error de cliente ($codigo)"
    500, 502, 503 -> "Fallo temporal de servidor ($codigo)"
    else -> "Estado desconocido ($codigo)"
}

fun main() {
    println(construirUrl(host = "api.floci.dev"))
    println(construirUrl(host = "localhost", puerto = 8080, tls = false, ruta = "/salud"))
    println(clasificarHttp(201))
    println(clasificarHttp(404))
    println(clasificarHttp(503))
}
EOF
kotlinc /tmp/lab-kt-fn/Funciones.kt -include-runtime -d /tmp/lab-kt-fn/fn.jar
java -jar /tmp/lab-kt-fn/fn.jar
rm -rf /tmp/lab-kt-fn
```

> **Salida esperada:** Imprime `https://api.floci.dev:443/`, `http://localhost:8080/salud`, `Éxito (201)`, `Error de cliente (404)` y `Fallo temporal de servidor (503)`.

> **Trampa común:** Olvidar la rama `else` cuando usas `when` como expresión asignando su resultado a un `val` sobre un tipo abierto como `Int` o `String`: el compilador exige que todas las entradas posibles tengan un resultado cubierto.

> **Si algo falla:**
> - **Mezclaste argumentos posicionales después de un argumento nombrado en versiones muy viejas de Kotlin:** Desde Kotlin 1.4 puedes mezclar argumentos posicionales y nombrados siempre que mantengas el orden de los posicionales; en llamadas con varios booleanos o defaults, nombrar todos los opcionales es la mejor práctica.

> **Dudas frecuentes:**
> - *¿Qué devuelve una función en Kotlin que no retorna ningún valor útil (como `println`)?* Devuelve el tipo especial **`Unit`** (un objeto singleton real, mucho más limpio que `void` en genéricos).

#### Ejercicio verificable 3
Cuando usas `when (codigo)` asignando su resultado directamente a una variable (`val estado = when (codigo) { ... }`) sobre un `Int`, ¿qué rama obliga a incluir el compilador si no cubres todos los enteros posibles?

**Respuesta esperada:** else
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra tu primer módulo de Kotlin puro construyendo `AgendaCli.kt`:
1. Escribe una función `formatearContacto(nombre: String, telefono: String? = null, activo: Boolean = true): String` que use `?.` y `?:` para mostrar `"Sin teléfono"` cuando falte.
2. Clasifica tres códigos de prioridad (`1`, `2`, `3..5`) usando `when` como expresión.
3. Compila con `kotlinc` y verifica el `.jar` ejecutándolo con `java -jar`.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Programa CLI puro en Kotlin con manejo estricto de nulabilidad y funciones expresivas sin NPE* en `~/labs/kotlin/m0`. En el [Módulo 1: POO y data classes](/curso/kotlin/1) tomarás exactamente esta base para construir **Control de flujo, colecciones básicas y programación orientada a objetos**.
