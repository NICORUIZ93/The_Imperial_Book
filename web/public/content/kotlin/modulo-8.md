# Módulo 8: Corrutinas desde cero: suspend, launch, async y concurrencia estructurada

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Corrutinas desde cero: suspend, launch, async y concurrencia estructurada**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Qué es una corrutina y cómo suspende sin bloquear un hilo**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Corrutinas desde cero: suspend, launch, async y concurrencia estructurada**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Kotlin distingue en el propio sistema de tipos entre referencias anulables (`T?`) y no anulables (`T`), eliminando gran parte de los `NullPointerException` en compilación. Las funciones de orden superior, clases de datos (`data class`), `sealed class` y **corrutinas** permiten modelar estados exhaustivos y asincronía secuencial sin bloquear hilos. En este módulo aplicas exactamente ese principio al trabajar con **Corrutinas desde cero: suspend, launch, async y concurrencia estructurada**.

**Ficha conceptual (las 5 preguntas clave para Corrutinas desde cero: suspend, launch, async y concurrencia estructurada):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Corrutinas desde cero: suspend, launch, async y concurrencia estructurada** dentro de `kotlin`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Corrutinas desde cero: suspend, launch, async y concurrencia estructurada** en proyectos de kotlin. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `kotlin`. |
| **Por qué se aplica aquí** | Porque dominar **Corrutinas desde cero: suspend, launch, async y concurrencia estructurada** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Corrutinas desde cero: suspend, launch, async y concurrencia estructurada**. |


### Tema 1: Qué es una corrutina y cómo suspende sin bloquear un hilo · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- marcar funciones asíncronas con `suspend fun`: Solo se pueden llamar desde otra `suspend fun` o un constructor de corrutina
- elegir `launch` (fuego y olvido, devuelve `job`) vs `async` (devuelve `deferred<t>` con `.await()`): Paralelismo limpio y legible
- nunca usar `thread.sleep` dentro de una corrutina: usa `delay(...)`: `sleep` bloquea el hilo entero; `delay` solo suspende la corrutina

**Problema real:** Lanzar 5 000 hilos clásicos para consultar APIs agota la RAM del servidor y lo colapsa.

**Modelo mental:** Piensa en un hilo como un cocinero y en una corrutina como un pedido: mientras el pastel está en el horno (`delay` o llamada HTTP `suspend`), el cocinero no se queda mirando el horno (`Thread.sleep`), sino que atiende otros 100 pedidos.

#### Cómo funciona

```mermaid
flowchart LR
  C1["Corrutina A (suspend espera red)"] -->|"Libera hilo"| Th["Hilo compartido"]
  Th -->|"Atiende sin esperar"| C2["Corrutina B"]
```

1. **Marcar funciones asíncronas con `suspend fun`:** Solo se pueden llamar desde otra `suspend fun` o un constructor de corrutina.
2. **Elegir `launch` (fuego y olvido, devuelve `Job`) vs `async` (devuelve `Deferred<T>` con `.await()`):** Paralelismo limpio y legible.
3. **Nunca usar `Thread.sleep` dentro de una corrutina: usa `delay(...)`:** `sleep` bloquea el hilo entero; `delay` solo suspende la corrutina.

#### Conceptos clave
- **`suspend fun`:** Función capaz de pausar su ejecución y reanudarla después sin bloquear el hilo subyacente.
- **`launch` vs `async`:** `launch` inicia una corrutina que no retorna valor; `async` inicia una que retorna un `Deferred<T>` consultable con `await()`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/kotlin/aurora-kt` y crea o actualiza `src/main/kotlin/aurora/CotizadorParalelo.kt`:

```kotlin
package aurora

import kotlinx.coroutines.async
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.delay

suspend fun consultarPrecio(sku: String): Long { delay(50); return 1490L }
suspend fun consultarEnvio(ciudad: String): Long { delay(50); return 500L }

suspend fun cotizarEnParalelo(sku: String, ciudad: String): Long = coroutineScope {
    val precio = async { consultarPrecio(sku) }
    val envio = async { consultarEnvio(ciudad) }
    precio.await() + envio.await()
}
```

Ejecuta en tu terminal dentro de `~/labs/kotlin/aurora-kt`:

```bash
test -f src/main/kotlin/aurora/CotizadorParalelo.kt && echo "CotizadorParalelo.kt listo"
```

En lugar de tardar `50 + 50 = 100 ms` secuencialmente, ambas llamadas corren en paralelo dentro de `coroutineScope` y terminan en ~50 ms.

**Salida esperada:**
```text
CotizadorParalelo.kt listo
```

> **Trampa común:** Usar `GlobalScope.launch`: crea corrutinas huérfanas que nadie cancela nunca y filtran memoria.

**Si algo falla:**
- **Nota:** Si `consultarPrecio` lanza una excepción, `coroutineScope` cancela automáticamente `consultarEnvio` para no desperdiciar trabajo.

#### Ejercicio verificable 1
¿Por qué `GlobalScope.launch` se considera un anti-patrón en Kotlin moderno?

**Respuesta esperada:** Porque rompe la concurrencia estructurada creando corrutinas huérfanas sin ciclo de vida ni cancelación automática

</details>

### Tema 2: Concurrencia estructurada, Dispatchers (IO, Default, Main) y withContext · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- cambiar de dispatcher dentro de funciones `suspend` con `withcontext(dispatchers.io)`: Hace la función *main-safe* para quien la llame
- usar `supervisorscope` cuando el fallo de un hijo opcional (ej. reseñas) no deba cancelar a sus hermanos: Resiliencia estructurada
- inyectar el `coroutinedispatcher` por constructor en clases testeables: Evita hardcodear `Dispatchers.IO` en tests

**Problema real:** Una pantalla se cierra pero 4 descargas en segundo plano siguen corriendo y al terminar intentan actualizar una vista que ya no existe.

**Modelo mental:** Los **Dispatchers** eligen en qué piscina de hilos corre cada tarea: `Dispatchers.Default` (CPU pesada), `Dispatchers.IO` (disco/red bloqueante) y `Dispatchers.Main` (UI en Android/Desktop). Cambias de dispatcher limpiamente con `withContext(...)`.

#### Cómo funciona

```mermaid
flowchart LR
  Scope["coroutineScope (padre)"] --> H1["Hijo 1 (Dispatchers.IO)"]
  Scope --> H2["Hijo 2 (Dispatchers.Default)"]
```

1. **Cambiar de dispatcher dentro de funciones `suspend` con `withContext(Dispatchers.IO)`:** Hace la función *main-safe* para quien la llame.
2. **Usar `supervisorScope` cuando el fallo de un hijo opcional (ej. reseñas) NO deba cancelar a sus hermanos:** Resiliencia estructurada.
3. **Inyectar el `CoroutineDispatcher` por constructor en clases testeables:** Evita hardcodear `Dispatchers.IO` en tests.

#### Conceptos clave
- **Concurrencia estructurada:** Modelo donde las corrutinas forman un árbol padre-hijo con cancelación y propagación de errores garantizadas.
- **`withContext(dispatcher)`:** Función suspendida que ejecuta un bloque en el dispatcher especificado y devuelve su resultado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/kotlin/aurora-kt` y crea o actualiza `src/main/kotlin/aurora/ServicioCatalogoAsync.kt`:

```kotlin
package aurora

import kotlinx.coroutines.CoroutineDispatcher
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

class ServicioCatalogoAsync(
    private val ioDispatcher: CoroutineDispatcher = Dispatchers.IO
) {
    suspend fun cargarSkus(): List<String> = withContext(ioDispatcher) {
        listOf("CAF-001", "TAZ-002", "TEC-003")
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/kotlin/aurora-kt`:

```bash
test -f src/main/kotlin/aurora/ServicioCatalogoAsync.kt && echo "ServicioCatalogoAsync.kt listo"
```

Al recibir `ioDispatcher` por constructor con valor por defecto `Dispatchers.IO`, en producción usa IO real y en tests inyectas `StandardTestDispatcher`.

**Salida esperada:**
```text
ServicioCatalogoAsync.kt listo
```

> **Trampa común:** Ejecutar cómputo intensivo de CPU en `Dispatchers.Main` (congela la UI) o bloquear `Dispatchers.Default` (tiene pocos hilos, 1 por núcleo) con llamadas JDBC bloqueantes.

**Si algo falla:**
- **`coroutineScope` vs `supervisorScope`:** En `coroutineScope` si un hijo falla se cancelan todos; en `supervisorScope` los demás hijos continúan.

#### Ejercicio verificable 2
¿Qué diferencia hay entre `Dispatchers.Default` y `Dispatchers.IO` al elegir dónde ejecutar trabajo con `withContext`?

**Respuesta esperada:** Default está dimensionado para trabajo intensivo de CPU (pocos hilos según núcleos) e IO para operaciones bloqueantes de red o disco

</details>

### Tema 3: Cancelación cooperativa (ensureActive / yield) y limpieza en finally · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- comprobar `ensureactive()` en bucles pesados de cpu: Responde al instante a cancelaciones
- no tragar `cancellationexception` en bloques `catch (e: exception)`: Relánzala siempre (`if (e is CancellationException) throw e`)
- usar `withcontext(noncancellable)` solo si el bloque `finally` necesita una llamada `suspend` de cierre: Evita que el cierre se cancele antes de ejecutarse

**Problema real:** Cancelas una búsqueda pesada al cambiar de pantalla, pero el bucle `for` sigue quemando el 100 % de CPU 10 segundos más.

**Modelo mental:** Llamar a `ensureActive()` dentro de bucles largos y envolver limpieza suspendida en `withContext(NonCancellable)` dentro de `finally` garantiza cancelaciones limpias al milisegundo.

#### Cómo funciona

```mermaid
flowchart LR
  Cancel["job.cancel()"] --> Loop["Bucle llama ensureActive()"] --> Fin["finally { liberar recursos }"]
```

1. **Comprobar `ensureActive()` en bucles pesados de CPU:** Responde al instante a cancelaciones.
2. **No tragar `CancellationException` en bloques `catch (e: Exception)`:** Relánzala siempre (`if (e is CancellationException) throw e`).
3. **Usar `withContext(NonCancellable)` solo si el bloque `finally` necesita una llamada `suspend` de cierre:** Evita que el cierre se cancele antes de ejecutarse.

#### Conceptos clave
- **Cancelación cooperativa:** Mecanismo por el cual una corrutina comprueba periódicamente si fue cancelada y se detiene ordenadamente.
- **`ensureActive()`:** Función rápida que lanza `CancellationException` inmediatamente si la corrutina ya no está activa.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/kotlin/aurora-kt` y crea o actualiza `src/main/kotlin/aurora/CancelacionSegura.kt`:

```kotlin
package aurora

import kotlinx.coroutines.currentCoroutineContext
import kotlinx.coroutines.ensureActive

suspend fun procesarLote(skus: List<String>): Int {
    var procesados = 0
    for (sku in skus) {
        currentCoroutineContext().ensureActive()
        if (sku.isNotBlank()) procesados++
    }
    return procesados
}
```

Ejecuta en tu terminal dentro de `~/labs/kotlin/aurora-kt`:

```bash
test -f src/main/kotlin/aurora/CancelacionSegura.kt && echo "CancelacionSegura.kt listo"
```

Aunque `skus` tenga un millón de elementos, si el usuario cancela la pantalla, `ensureActive()` detiene el bucle en el siguiente elemento.

**Salida esperada:**
```text
CancelacionSegura.kt listo
```

**Trampa común:** Atrapar `catch (e: Exception) { log(e) }` dentro de una función `suspend`: atrapa también `CancellationException` impidiendo que la corrutina se cancele.

**Si algo falla:**
- **Regla de oro:** Si haces `catch (e: Exception)` en código suspendido, agrega siempre en la primera línea `if (e is CancellationException) throw e`.

#### Ejercicio verificable 3
¿Por qué un bloque `catch (e: Exception)` sin relanzar `CancellationException` es peligroso dentro de una corrutina?

**Respuesta esperada:** Porque silencia la señal de cancelación e impide que la corrutina y su árbol estructurado se detengan correctamente

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Qué es una corrutina y cómo suspende sin bloquear un hilo**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Corrutinas desde cero: suspend, launch, async y concurrencia estructurada** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Se lanza una corrutina con `GlobalScope.launch` desde una pantalla que el usuario puede cerrar antes de terminar. ¿Qué ventaja ofrece `viewModelScope` o `lifecycleScope`?

#### Procedimiento recomendado antes de programar (Corrutinas desde cero: suspend, launch, async y concurrencia estructurada)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Corrutinas desde cero: suspend, launch, async y concurrencia estructurada** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Corrutinas desde cero: suspend, launch, async y concurrencia estructurada** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En desarrollo móvil, la UI declarativa reacciona a un estado inmutable expuesto por el ViewModel/Controller, ejecutando E/S fuera del hilo principal (coroutines/async-await) para mantener 60–120 fps sin bloquear la interfaz.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica ciclo de vida (rotación/background), manejo de estados *loading/error/data* y ausencia de fugas en el hilo UI.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Corrutinas desde cero: suspend, launch, async y concurrencia estructurada** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Corrutinas desde cero: suspend, launch, async y concurrencia estructurada** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Kotlin idiomático, el sistema de tipos distingue nulabilidad (`?` vs no-nulo), `data class` y `sealed class` modelan estados finitos exhaustivos en `when`, y las coroutines estructuradas garantizan cancelación cooperativa.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta las pruebas (`./gradlew test`) verificando tipos nulos, casos del `when` y manejo de excepciones.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Corrutinas desde cero: suspend, launch, async y concurrencia estructurada** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Corrutinas desde cero: suspend, launch, async y concurrencia estructurada** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 7](/curso/kotlin/7) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 9](/curso/kotlin/9).
