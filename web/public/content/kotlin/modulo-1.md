# Módulo 1: Null Safety de verdad: adiós a los NullPointerException

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Null Safety de verdad: adiós a los NullPointerException**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Tipos no nulos (String) vs anulables (String?)**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Null Safety de verdad: adiós a los NullPointerException**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Kotlin distingue en el propio sistema de tipos entre referencias anulables (`T?`) y no anulables (`T`), eliminando gran parte de los `NullPointerException` en compilación. Las funciones de orden superior, clases de datos (`data class`), `sealed class` y **corrutinas** permiten modelar estados exhaustivos y asincronía secuencial sin bloquear hilos. En este módulo aplicas exactamente ese principio al trabajar con **Null Safety de verdad: adiós a los NullPointerException**.

**Ficha conceptual (las 5 preguntas clave para Null Safety de verdad: adiós a los NullPointerException):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Null Safety de verdad: adiós a los NullPointerException** dentro de `kotlin`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Null Safety de verdad: adiós a los NullPointerException** en proyectos de kotlin. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `kotlin`. |
| **Por qué se aplica aquí** | Porque dominar **Null Safety de verdad: adiós a los NullPointerException** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Null Safety de verdad: adiós a los NullPointerException**. |


### Tema 1: Tipos no nulos (String) vs anulables (String?) · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar `?.` (safe call) para encadenar métodos solo si no es `null`: Si es `null`, toda la cadena devuelve `null` sin explotar
- usar `?:` (operador elvis) para entregar valor de respaldo: Devuelve la izquierda si existe o la derecha si es `null`
- evitar el operador `!!` (not-null assertion): Poner `!!` desactiva la protección y vuelve a traer `NullPointerException`

**Problema real:** En lenguajes clásicos cualquier referencia puede ser `null` sin avisarte hasta que la app explota en producción.

#### Cómo funciona

```mermaid
flowchart LR
  N["String? cupon"] -->|"?.trim()?.uppercase()"| S["Seguro si es null"]
  S -->|"?: 'SIN-CUPON'"| Res["String garantizado no nulo"]
```

1. **Usar `?.` (safe call) para encadenar métodos solo si no es `null`:** Si es `null`, toda la cadena devuelve `null` sin explotar.
2. **Usar `?:` (operador Elvis) para entregar valor de respaldo:** Devuelve la izquierda si existe o la derecha si es `null`.
3. **Evitar el operador `!!` (not-null assertion):** Poner `!!` desactiva la protección y vuelve a traer `NullPointerException`.

#### Conceptos clave
- **Safe Call (`?.`):** Accede a una propiedad o método únicamente si el receptor no es `null`.
- **Operador Elvis (`?:`):** Provee un valor alternativo (o `return`/`throw`) cuando la expresión izquierda evalúa a `null`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
SIN-CUPON
SIN-CUPON
AURORA10
```

> **Trampa común:** Poner `cupon!!.trim()` para callar al compilador: en cuanto un cliente no escriba cupón, tu app caerá con `NullPointerException`.

**Si algo falla:**
- **Truco con Elvis y salida temprana:** `val id = req.id ?: return` o `?: throw IllegalArgumentException("Falta id")`.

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

**Problema real:** Escribir casts manuales repetitivos `(String) obj` después de haber comprobado `instanceof`.

#### Cómo funciona

```mermaid
flowchart LR
  Any["Any"] -->|"if (x is String)"| Str["Smart cast a String automático"]
```

1. **Aprovechar Smart Casts con `val` inmutables:** Con `var` compartida otro hilo podría cambiarla, así que Kotlin solo hace smart cast cuando es seguro.
2. **Usar `as?` (safe cast) en vez de `as`:** `as?` devuelve `null` si el tipo no coincide en vez de lanzar `ClassCastException`.
3. **Combinar con `?.let { ... }` para ejecutar un bloque solo si hay valor:** Limpio y seguro en concurrencia.

#### Conceptos clave
- **Smart Cast:** Conversión automática del tipo de una variable tras comprobar su tipo o nulidad con `is` o `!= null`.
- **Safe Cast (`as?`):** Intenta convertir a un tipo objetivo devolviendo `null` si falla.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
texto de 6 letras
numero: 1490
vacio
```

> **Trampa común:** Hacer `valor as String` sin `as?` sobre datos externos desconocidos.

**Si algo falla:**
- **Smart cast rechazado en propiedad `var`:** Cópiala a una variable local `val copia = miPropiedad` o usa `miPropiedad?.let { ... }`.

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

**Problema real:** Aceptar precios negativos o SKUs vacíos en constructores y descubrir el bug horas después en otro módulo.

#### Cómo funciona

```mermaid
flowchart LR
  In["precio = -50"] -->|"require(precio >= 0)"| Err["Falla inmediato en frontera"]
```

1. **Validar parámetros con `require` y estado interno con `check`:** El mensaje en llaves `{ ... }` solo se construye si la condición falla.
2. **Usar `requireNotNull(valor)` para extraer un no nulo con error descriptivo:** Mucho más claro que `!!`.
3. **Reservar `lateinit var` solo para inyección de frameworks/tests:** Para inicialización perezosa de `val` prefiere `by lazy`.

#### Conceptos clave
- **`require(...)`:** Función estándar que exige una condición sobre argumentos lanzando `IllegalArgumentException` si falla.
- **`by lazy`:** Delegado que calcula un `val` la primera vez que se lee y cachea el resultado de forma segura para hilos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Precio aceptado: 1490
```

**Trampa común:** Abusar de `lateinit var` por todo el código en vez de inicializar por constructor o usar `by lazy`.

**Si algo falla:**
- **Error `UninitializedPropertyAccessException`:** Intentaste leer un `lateinit var` antes de asignarlo.

#### Ejercicio verificable 3
¿Qué excepción estándar lanza la función `require(...)` cuando su condición es falsa?

**Respuesta esperada:** IllegalArgumentException

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Tipos no nulos (String) vs anulables (String?)**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Null Safety de verdad: adiós a los NullPointerException** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Una `data class` guarda una lista mutable (`var items: MutableList<String>`) y dos copias comparten la misma referencia. ¿Por qué conviene preferir propiedades `val` y colecciones inmutables?

#### Procedimiento recomendado antes de programar (Null Safety de verdad: adiós a los NullPointerException)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Null Safety de verdad: adiós a los NullPointerException** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Null Safety de verdad: adiós a los NullPointerException** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En desarrollo móvil, la UI declarativa reacciona a un estado inmutable expuesto por el ViewModel/Controller, ejecutando E/S fuera del hilo principal (coroutines/async-await) para mantener 60–120 fps sin bloquear la interfaz.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica ciclo de vida (rotación/background), manejo de estados *loading/error/data* y ausencia de fugas en el hilo UI.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Null Safety de verdad: adiós a los NullPointerException** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Null Safety de verdad: adiós a los NullPointerException** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Kotlin idiomático, el sistema de tipos distingue nulabilidad (`?` vs no-nulo), `data class` y `sealed class` modelan estados finitos exhaustivos en `when`, y las coroutines estructuradas garantizan cancelación cooperativa.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta las pruebas (`./gradlew test`) verificando tipos nulos, casos del `when` y manejo de excepciones.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Null Safety de verdad: adiós a los NullPointerException** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Null Safety de verdad: adiós a los NullPointerException** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 0](/curso/kotlin/0) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 2](/curso/kotlin/2).
