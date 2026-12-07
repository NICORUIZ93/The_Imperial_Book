# Módulo 2: Clases, data class, object y diseño de modelos de dominio

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Clases, data class, object y diseño de modelos de dominio**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **data class: igualdad por valor, toString y copy() gratis**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Clases, data class, object y diseño de modelos de dominio**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Kotlin distingue en el propio sistema de tipos entre referencias anulables (`T?`) y no anulables (`T`), eliminando gran parte de los `NullPointerException` en compilación. Las funciones de orden superior, clases de datos (`data class`), `sealed class` y **corrutinas** permiten modelar estados exhaustivos y asincronía secuencial sin bloquear hilos. En este módulo aplicas exactamente ese principio al trabajar con **Clases, data class, object y diseño de modelos de dominio**.

**Ficha conceptual (las 5 preguntas clave para Clases, data class, object y diseño de modelos de dominio):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Clases, data class, object y diseño de modelos de dominio** dentro de `kotlin`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Clases, data class, object y diseño de modelos de dominio** en proyectos de kotlin. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `kotlin`. |
| **Por qué se aplica aquí** | Porque dominar **Clases, data class, object y diseño de modelos de dominio** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Clases, data class, object y diseño de modelos de dominio**. |


### Tema 1: data class: igualdad por valor, toString y copy() gratis · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- declarar propiedades `val` en el constructor primario: Inmutabilidad desde el nacimiento
- validar invariantes dentro del bloque `init { require(...) }`: Imposible instanciar productos inválidos
- usar desestructuración `val (sku, nombre) = prod`: Lectura súper limpia

**Problema real:** Dos objetos `Producto("CAF-001", 1490)` con los mismos datos dicen `p1 == p2 -> false` si usas una clase normal sin `equals`.

#### Cómo funciona

```mermaid
flowchart LR
  P1["Producto('CAF-001', 1490)"] -->|"p1.copy(precioCentavos=1590)"| P2["Nueva instancia inmutable"]
```

1. **Declarar propiedades `val` en el constructor primario:** Inmutabilidad desde el nacimiento.
2. **Validar invariantes dentro del bloque `init { require(...) }`:** Imposible instanciar productos inválidos.
3. **Usar desestructuración `val (sku, nombre) = prod`:** Lectura súper limpia.

#### Conceptos clave
- **`data class`:** Clase especializada para datos que genera automáticamente `equals`, `hashCode`, `toString`, `copy` y `componentN`.
- **Bloque `init`:** Código de inicialización y validación que corre automáticamente al construir la clase.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/kotlin/aurora-kt` y crea o actualiza `Producto.kt`:

```kotlin
data class Producto(val sku: String, val nombre: String, val precioCentavos: Long) {
    init {
        require(sku.isNotBlank()) { "SKU obligatorio" }
        require(precioCentavos >= 0) { "Precio invalido" }
    }
}

fun main() {
    val cafe = Producto("CAF-001", "Cafe Origen", 1490L)
    val oferta = cafe.copy(precioCentavos = 1290L)
    println(cafe)
    println("Igual SKU en oferta?: ${cafe.sku == oferta.sku} | Precio oferta: ${oferta.precioCentavos}")
}
```

Ejecuta en tu terminal dentro de `~/labs/kotlin/aurora-kt`:

```bash
kotlinc Producto.kt -include-runtime -d producto.jar && java -jar producto.jar
```

Nota cómo `cafe` sigue intacto con `1490` mientras `oferta` es una copia nueva con `1290`.

**Salida esperada:**
```text
Producto(sku=CAF-001, nombre=Cafe Origen, precioCentavos=1490)
Igual SKU en oferta?: true | Precio oferta: 1290
```

> **Trampa común:** Poner propiedades `var` mutables dentro de una `data class` usada como clave de un `HashMap` o `Set`: cambiar el valor cambia su `hashCode` y «pierde» la clave.

**Si algo falla:**
- **Nota:** `equals` y `hashCode` de una `data class` solo incluyen propiedades declaradas en el constructor primario.

#### Ejercicio verificable 1
¿Qué ventaja ofrece `cafe.copy(precioCentavos = 1290L)` sobre modificar un campo mutable `cafe.precioCentavos = 1290L`?

**Respuesta esperada:** Crea una nueva instancia sin mutar el objeto original, evitando efectos secundarios inesperados en el resto del programa

</details>

### Tema 2: object, companion object y value class (tipos sin sobrecosto) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar `companion object` para métodos fábrica (`producto.gratis(...)`): Alternativa idiomática a `static` de Java
- crear `@jvminline value class sku(val codigo: string)`: Impide mezclar `Sku` con `Email` o `PedidoId`
- probar en compilación real: Cero sobrecosto en tiempo de ejecución

**Problema real:** Alguien llama `buscarPedido(email, sku)` pasando los dos `String` en orden invertido y el compilador no avisa.

#### Cómo funciona

```mermaid
flowchart LR
  Raw["String suelto (confundible)"] --> VC["@JvmInline value class Sku (seguro, 0 overhead)"]
```

1. **Usar `companion object` para métodos fábrica (`Producto.gratis(...)`):** Alternativa idiomática a `static` de Java.
2. **Crear `@JvmInline value class Sku(val codigo: String)`:** Impide mezclar `Sku` con `Email` o `PedidoId`.
3. **Probar en compilación real:** Cero sobrecosto en tiempo de ejecución.

#### Conceptos clave
- **`object`:** Declaración de singleton thread-safe garantizado por el lenguaje.
- **`@JvmInline value class`:** Envoltorio tipado de una propiedad que el compilador desempaqueta a su tipo primitivo/String en bytecode.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/kotlin/aurora-kt` y crea o actualiza `TiposDominio.kt`:

```kotlin
@JvmInline
value class Sku(val codigo: String) {
    init { require(codigo.isNotBlank()) }
}

object ImpuestosAurora {
    const val IVA_PCT = 19
    fun conIva(centavos: Long): Long = centavos + (centavos * IVA_PCT) / 100
}

fun main() {
    val sku = Sku("CAF-001")
    println("SKU=${sku.codigo} | Con IVA=${ImpuestosAurora.conIva(1000L)}")
}
```

Ejecuta en tu terminal dentro de `~/labs/kotlin/aurora-kt`:

```bash
kotlinc TiposDominio.kt -include-runtime -d tipos.jar && java -jar tipos.jar
```

Combinas seguridad de dominio (`Sku`) con un singleton puro sin estado mutable (`ImpuestosAurora`).

**Salida esperada:**
```text
SKU=CAF-001 | Con IVA=1190
```

> **Trampa común:** Guardar estado mutable de usuarios dentro de un `object` global compartido: provoca condiciones de carrera y tests contaminados.

**Si algo falla:**
- **Nota:** `const val` dentro de un `object` se compila como constante en línea en tiempo de compilación.

#### Ejercicio verificable 2
¿Qué ventaja ofrece `@JvmInline value class Sku(val codigo: String)` frente a pasar un `String` normal?

**Respuesta esperada:** Evita mezclar por error parámetros del mismo tipo primitivo en compilación sin agregar sobrecosto de memoria en ejecución

</details>

### Tema 3: Propiedades computadas, visibilidad (internal) y constructores secundarios · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar propiedades computadas (`get() = ...`) para valores derivados: Nunca almacenes `total` si ya tienes `precio * cantidad`
- usar `internal` para clases de implementación que no forman parte de la api pública: Mejor encapsulamiento que el paquete de Java
- preferir parámetros por defecto sobre múltiples constructores secundarios: Menos código repetitivo

**Problema real:** Exponer todo como `public` hace que otros módulos dependan de clases internas que mañana quieres refactorizar.

#### Cómo funciona

```mermaid
flowchart LR
  Priv["private (archivo/clase)"] --> Int["internal (mismo módulo)"] --> Pub["public (contrato externo)"]
```

1. **Usar propiedades computadas (`get() = ...`) para valores derivados:** Nunca almacenes `total` si ya tienes `precio * cantidad`.
2. **Usar `internal` para clases de implementación que no forman parte de la API pública:** Mejor encapsulamiento que el paquete de Java.
3. **Preferir parámetros por defecto sobre múltiples constructores secundarios:** Menos código repetitivo.

#### Conceptos clave
- **Propiedad computada:** Propiedad sin campo en memoria cuyo valor se calcula dinámicamente en su `get()`.
- **`internal`:** Visibilidad de Kotlin restringida al mismo módulo de compilación.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/kotlin/aurora-kt` y crea o actualiza `LineaPedido.kt`:

```kotlin
data class LineaPedido(val sku: String, val precioCentavos: Long, val cantidad: Int) {
    val subtotalCentavos: Long get() = precioCentavos * cantidad
}

fun main() {
    val linea = LineaPedido("CAF-001", 1490L, 3)
    println("Subtotal calculado: ${linea.subtotalCentavos} centavos")
}
```

Ejecuta en tu terminal dentro de `~/labs/kotlin/aurora-kt`:

```bash
kotlinc LineaPedido.kt -include-runtime -d linea.jar && java -jar linea.jar
```

Si mañana creas `linea.copy(cantidad = 4)`, `subtotalCentavos` se actualiza solo sin poder desincronizarse jamás.

**Salida esperada:**
```text
Subtotal calculado: 4470 centavos
```

**Trampa común:** Almacenar `subtotalCentavos` como propiedad fija aparte y olvidar recalcularlo en un `.copy(...)`.

**Si algo falla:**
- **Clases abiertas a herencia:** En Kotlin debes escribir explícitamente `open class` si permites heredar de una clase (favorece composición sobre herencia).

#### Ejercicio verificable 3
¿Por qué las clases en Kotlin son `final` (cerradas a herencia) por defecto salvo que marques `open` o `sealed`?

**Respuesta esperada:** Para fomentar la composición sobre la herencia frágil y evitar subclases inesperadas que rompan invariantes

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **data class: igualdad por valor, toString y copy() gratis**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Clases, data class, object y diseño de modelos de dominio** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Se lanza una corrutina con `GlobalScope.launch` desde una pantalla que el usuario puede cerrar antes de terminar. ¿Qué ventaja ofrece `viewModelScope` o `lifecycleScope`?

#### Procedimiento recomendado antes de programar (Clases, data class, object y diseño de modelos de dominio)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Clases, data class, object y diseño de modelos de dominio** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Clases, data class, object y diseño de modelos de dominio** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Clases, data class, object y diseño de modelos de dominio** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Clases, data class, object y diseño de modelos de dominio** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Kotlin idiomático, el sistema de tipos distingue nulabilidad (`?` vs no-nulo), `data class` y `sealed class` modelan estados finitos exhaustivos en `when`, y las coroutines estructuradas garantizan cancelación cooperativa.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta las pruebas (`./gradlew test`) verificando tipos nulos, casos del `when` y manejo de excepciones.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Clases, data class, object y diseño de modelos de dominio** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Clases, data class, object y diseño de modelos de dominio** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 1](/curso/kotlin/1) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 3](/curso/kotlin/3).
