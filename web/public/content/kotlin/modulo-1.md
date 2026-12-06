# Módulo 1: Null Safety de verdad: adiós a los NullPointerException

> **De dónde venimos:** En el [Módulo 0: Primeros pasos Kotlin](/curso/kotlin/0) dejaste listo en `~/labs/kotlin/aurora-kt`: *Carpeta viva ~/labs/kotlin/aurora-kt creada con tus primeros 3 archivos Kotlin*. Seguimos trabajando dentro de **la misma carpeta `~/labs/kotlin/aurora-kt`** de **Tienda Aurora Kotlin (aurora-kt)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Null Safety de verdad: adiós a los NullPointerException**.

## Aprende construyendo

### Tema 1: Tipos no nulos (String) vs anulables (String?) · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar `?.` (safe call) para encadenar métodos solo si no es `null`: Si es `null`, toda la cadena devuelve `null` sin explotar
- usar `?:` (operador elvis) para entregar valor de respaldo: Devuelve la izquierda si existe o la derecha si es `null`
- evitar el operador `!!` (not-null assertion): Poner `!!` desactiva la protección y vuelve a traer `NullPointerException`

> **Antes de empezar:** El error más caro de la historia del software es intentar usar un objeto que resultó estar vacío (`null`). Kotlin resuelve esto en el compilador.

> **Problema real:** En lenguajes clásicos cualquier referencia puede ser `null` sin avisarte hasta que la app explota en producción.

> **En palabras sencillas:** `String` significa «aquí SIEMPRE hay texto»; `String?` (con signo `?`) significa «esta caja puede venir vacía, así que Kotlin te obliga a comprobarla antes de usarla».

#### Cómo funciona

```mermaid
flowchart LR
  N["String? cupon"] -->|"?.trim()?.uppercase()"| S["Seguro si es null"]
  S -->|"?: 'SIN-CUPON'"| Res["String garantizado no nulo"]
```

1. **Usar `?.` (safe call) para encadenar métodos solo si no es `null`:** Si es `null`, toda la cadena devuelve `null` sin explotar.
2. **Usar `?:` (operador Elvis) para entregar valor de respaldo:** Devuelve la izquierda si existe o la derecha si es `null`.
3. **Evitar el operador `!!` (not-null assertion):** Poner `!!` desactiva la protección y vuelve a traer `NullPointerException`.

#### Glosario del tema
- **Safe Call (`?.`):** Accede a una propiedad o método únicamente si el receptor no es `null`.
- **Operador Elvis (`?:`):** Provee un valor alternativo (o `return`/`throw`) cuando la expresión izquierda evalúa a `null`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Kotlin (aurora-kt)** · Carpeta única `~/labs/kotlin/aurora-kt` · Archivo que creas o editas ahora: `NullSafety.kt` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kotlin/aurora-kt`: `Descuentos.kt` · Comando para probarlo: `kotlinc NullSafety.kt -include-runtime -d nullsafety.jar && java -jar nullsafety.jar`.

Asegúrate de estar dentro de `~/labs/kotlin/aurora-kt` y crea o actualiza `NullSafety.kt`:

```kotlin
fun normalizarCupon(cupon: String?): String =
    cupon?.trim()?.uppercase()?.takeIf { it.isNotEmpty() } ?: "SIN-CUPON"

fun main() {
    println(normalizarCupon(null))
    println(normalizarCupon("   "))
    println(normalizarCupon("  aurora10 "))
}
```

Ejecuta en tu terminal dentro de `~/labs/kotlin/aurora-kt`:

```bash
kotlinc NullSafety.kt -include-runtime -d nullsafety.jar && java -jar nullsafety.jar
```

Una sola expresión maneja `null`, cadenas en blanco y espacios sobrantes devolviendo siempre un `String` no nulo.

> **Salida esperada:**
> ```text
> SIN-CUPON
> SIN-CUPON
> AURORA10
> ```

> **Trampa común:** Poner `cupon!!.trim()` para callar al compilador: en cuanto un cliente no escriba cupón, tu app caerá con `NullPointerException`.

> **Si algo falla:**
> - **Truco con Elvis y salida temprana:** `val id = req.id ?: return` o `?: throw IllegalArgumentException("Falta id")`.

> **Dudas frecuentes:**
> - *¿Qué hace `takeIf { ... }`?* Devuelve el valor si cumple la condición o `null` en caso contrario.

#### Ejercicio verificable 1
¿Qué operador de Kotlin proporciona un valor por defecto cuando el lado izquierdo es `null`?

**Respuesta esperada:** ?: (operador Elvis)

</details>

### Tema 2: Smart Casts y comprobación segura con is y as? · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- aprovechar smart casts con `val` inmutables: Con `var` compartida otro hilo podría cambiarla, así que Kotlin solo hace smart cast cuando es seguro
- usar `as?` (safe cast) en vez de `as`: `as?` devuelve `null` si el tipo no coincide en vez de lanzar `ClassCastException`
- combinar con `?.let { ... }` para ejecutar un bloque solo si hay valor: Limpio y seguro en concurrencia

> **Antes de empezar:** En cuanto compruebas `if (dato != null)` o `if (dato is String)`, Kotlin recuerda esa comprobación y convierte el tipo automáticamente (*Smart Cast*).

> **Problema real:** Escribir casts manuales repetitivos `(String) obj` después de haber comprobado `instanceof`.

> **En palabras sencillas:** Si le muestras al guardia de seguridad que la caja contiene texto (`if (x is String)`), dentro del `if` ya puedes usar `x.length` directamente sin repetir el cast.

#### Cómo funciona

```mermaid
flowchart LR
  Any["Any"] -->|"if (x is String)"| Str["Smart cast a String automático"]
```

1. **Aprovechar Smart Casts con `val` inmutables:** Con `var` compartida otro hilo podría cambiarla, así que Kotlin solo hace smart cast cuando es seguro.
2. **Usar `as?` (safe cast) en vez de `as`:** `as?` devuelve `null` si el tipo no coincide en vez de lanzar `ClassCastException`.
3. **Combinar con `?.let { ... }` para ejecutar un bloque solo si hay valor:** Limpio y seguro en concurrencia.

#### Glosario del tema
- **Smart Cast:** Conversión automática del tipo de una variable tras comprobar su tipo o nulidad con `is` o `!= null`.
- **Safe Cast (`as?`):** Intenta convertir a un tipo objetivo devolviendo `null` si falla.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Kotlin (aurora-kt)** · Carpeta única `~/labs/kotlin/aurora-kt` · Archivo que creas o editas ahora: `SmartCast.kt` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kotlin/aurora-kt`: `NullSafety.kt` · Comando para probarlo: `kotlinc SmartCast.kt -include-runtime -d smartcast.jar && java -jar smartcast.jar`.

Asegúrate de estar dentro de `~/labs/kotlin/aurora-kt` y crea o actualiza `SmartCast.kt`:

```kotlin
fun describir(valor: Any?): String = when (valor) {
    null -> "vacio"
    is String -> "texto de ${valor.length} letras"
    is Number -> "numero: $valor"
    else -> "otro tipo"
}

fun main() {
    println(describir("Aurora"))
    println(describir(1490))
    println(describir(null))
}
```

Ejecuta en tu terminal dentro de `~/labs/kotlin/aurora-kt`:

```bash
kotlinc SmartCast.kt -include-runtime -d smartcast.jar && java -jar smartcast.jar
```

Dentro de `is String ->`, `valor.length` compila directamente gracias al Smart Cast automático.

> **Salida esperada:**
> ```text
> texto de 6 letras
> numero: 1490
> vacio
> ```

> **Trampa común:** Hacer `valor as String` sin `as?` sobre datos externos desconocidos.

> **Si algo falla:**
> - **Smart cast rechazado en propiedad `var`:** Cópiala a una variable local `val copia = miPropiedad` o usa `miPropiedad?.let { ... }`.

> **Dudas frecuentes:**
> - *¿Por qué `when (valor)` con `is` es tan popular en Kotlin?* Porque reemplaza cadenas de `instanceof` + casts verbosos en 3 líneas claras.

#### Ejercicio verificable 2
¿Qué devuelve el operador de conversión segura `as?` cuando el objeto no pertenece al tipo indicado?

**Respuesta esperada:** null (en lugar de lanzar ClassCastException)

</details>

### Tema 3: Precondiciones claras con require, check y lateinit controlado · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- validar parámetros con `require` y estado interno con `check`: El mensaje en llaves `{ ... }` solo se construye si la condición falla
- usar `requirenotnull(valor)` para extraer un no nulo con error descriptivo: Mucho más claro que `!!`
- reservar `lateinit var` solo para inyección de frameworks/tests: Para inicialización perezosa de `val` prefiere `by lazy`

> **Antes de empezar:** En Kotlin validas argumentos de entrada en una sola línea con `require(...)` y estados internos con `check(...)`.

> **Problema real:** Aceptar precios negativos o SKUs vacíos en constructores y descubrir el bug horas después en otro módulo.

> **En palabras sencillas:** `require(precio >= 0) { "Precio negativo" }` lanza `IllegalArgumentException` al instante; `check(...)` lanza `IllegalStateException`.

#### Cómo funciona

```mermaid
flowchart LR
  In["precio = -50"] -->|"require(precio >= 0)"| Err["Falla inmediato en frontera"]
```

1. **Validar parámetros con `require` y estado interno con `check`:** El mensaje en llaves `{ ... }` solo se construye si la condición falla.
2. **Usar `requireNotNull(valor)` para extraer un no nulo con error descriptivo:** Mucho más claro que `!!`.
3. **Reservar `lateinit var` solo para inyección de frameworks/tests:** Para inicialización perezosa de `val` prefiere `by lazy`.

#### Glosario del tema
- **`require(...)`:** Función estándar que exige una condición sobre argumentos lanzando `IllegalArgumentException` si falla.
- **`by lazy`:** Delegado que calcula un `val` la primera vez que se lee y cachea el resultado de forma segura para hilos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Kotlin (aurora-kt)** · Carpeta única `~/labs/kotlin/aurora-kt` · Archivo que creas o editas ahora: `Precondiciones.kt` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kotlin/aurora-kt`: `SmartCast.kt` · Comando para probarlo: `kotlinc Precondiciones.kt -include-runtime -d precondiciones.jar && java -jar precondiciones.jar`.

Asegúrate de estar dentro de `~/labs/kotlin/aurora-kt` y crea o actualiza `Precondiciones.kt`:

```kotlin
fun crearPrecioValido(centavos: Long): Long {
    require(centavos >= 0) { "El precio no puede ser negativo: $centavos" }
    return centavos
}

fun main() {
    println("Precio aceptado: ${crearPrecioValido(1490L)}")
}
```

Ejecuta en tu terminal dentro de `~/labs/kotlin/aurora-kt`:

```bash
kotlinc Precondiciones.kt -include-runtime -d precondiciones.jar && java -jar precondiciones.jar
```

Validar temprano en el borde de tus funciones hace imposible que existan objetos en estados corruptos.

> **Salida esperada:**
> ```text
> Precio aceptado: 1490
> ```

> **Trampa común:** Abusar de `lateinit var` por todo el código en vez de inicializar por constructor o usar `by lazy`.

> **Si algo falla:**
> - **Error `UninitializedPropertyAccessException`:** Intentaste leer un `lateinit var` antes de asignarlo.

> **Dudas frecuentes:**
> - *¿`by lazy` es thread-safe?* Sí, por defecto usa `LazyThreadSafetyMode.SYNCHRONIZED`.

#### Ejercicio verificable 3
¿Qué excepción estándar lanza la función `require(...)` cuando su condición es falsa?

**Respuesta esperada:** IllegalArgumentException

</details>

> **Hacia dónde vamos:** Ya tienes listo *Validador de cupones y perfiles sin un solo NullPointerException en aurora-kt* dentro de `~/labs/kotlin/aurora-kt`. En el [Módulo 2: Clases y data class](/curso/kotlin/2) continuaremos sobre estos mismos archivos para avanzar a **Clases, data class, object y diseño de modelos de dominio**.
