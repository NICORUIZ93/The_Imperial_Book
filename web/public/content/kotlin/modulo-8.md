# Módulo 8: Corrutinas desde cero: suspend, launch, async y concurrencia estructurada

> **De dónde venimos:** En el [Módulo 7: Gradle y Testing Kotlin](/curso/kotlin/7) dejaste listo en `~/labs/kotlin/aurora-kt`: *Proyecto Gradle build.gradle.kts en aurora-kt con suite de pruebas unitarias*. Seguimos trabajando dentro de **la misma carpeta `~/labs/kotlin/aurora-kt`** de **Tienda Aurora Kotlin (aurora-kt)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Corrutinas desde cero: suspend, launch, async y concurrencia estructurada**.

## Aprende construyendo

### Tema 1: Qué es una corrutina y cómo suspende sin bloquear un hilo · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- marcar funciones asíncronas con `suspend fun`: Solo se pueden llamar desde otra `suspend fun` o un constructor de corrutina
- elegir `launch` (fuego y olvido, devuelve `job`) vs `async` (devuelve `deferred<t>` con `.await()`): Paralelismo limpio y legible
- nunca usar `thread.sleep` dentro de una corrutina: usa `delay(...)`: `sleep` bloquea el hilo entero; `delay` solo suspende la corrutina

> **Antes de empezar:** Un hilo del sistema operativo consume ~1 MB de RAM y bloquearlo esperando una API desperdicia recursos. Una **corrutina** es una tarea liviana que puede suspenderse y liberar el hilo para otras 10 000 corrutinas.

> **Problema real:** Lanzar 5 000 hilos clásicos para consultar APIs agota la RAM del servidor y lo colapsa.

> **Modelo mental:** Piensa en un hilo como un cocinero y en una corrutina como un pedido: mientras el pastel está en el horno (`delay` o llamada HTTP `suspend`), el cocinero no se queda mirando el horno (`Thread.sleep`), sino que atiende otros 100 pedidos.

#### Cómo funciona

```mermaid
flowchart LR
  C1["Corrutina A (suspend espera red)"] -->|"Libera hilo"| Th["Hilo compartido"]
  Th -->|"Atiende sin esperar"| C2["Corrutina B"]
```

1. **Marcar funciones asíncronas con `suspend fun`:** Solo se pueden llamar desde otra `suspend fun` o un constructor de corrutina.
2. **Elegir `launch` (fuego y olvido, devuelve `Job`) vs `async` (devuelve `Deferred<T>` con `.await()`):** Paralelismo limpio y legible.
3. **Nunca usar `Thread.sleep` dentro de una corrutina: usa `delay(...)`:** `sleep` bloquea el hilo entero; `delay` solo suspende la corrutina.

#### Glosario del tema
- **`suspend fun`:** Función capaz de pausar su ejecución y reanudarla después sin bloquear el hilo subyacente.
- **`launch` vs `async`:** `launch` inicia una corrutina que no retorna valor; `async` inicia una que retorna un `Deferred<T>` consultable con `await()`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Kotlin (aurora-kt)** · Carpeta única `~/labs/kotlin/aurora-kt` · Archivo que creas o editas ahora: `src/main/kotlin/aurora/CotizadorParalelo.kt` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kotlin/aurora-kt`: `build.gradle.kts`, `src/main/kotlin/aurora/` · Comando para probarlo: `test -f src/main/kotlin/aurora/CotizadorParalelo.kt && echo "CotizadorParalelo.kt listo"`.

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

> **Salida esperada:**
> ```text
> CotizadorParalelo.kt listo
> ```

> **Trampa común:** Usar `GlobalScope.launch`: crea corrutinas huérfanas que nadie cancela nunca y filtran memoria.

> **Si algo falla:**
> - **Nota:** Si `consultarPrecio` lanza una excepción, `coroutineScope` cancela automáticamente `consultarEnvio` para no desperdiciar trabajo.

> **Dudas frecuentes:**
> - *¿Qué hace `runBlocking`?* Puente que bloquea un hilo normal para esperar corrutinas; úsalo solo en `main()` o tests, nunca dentro de un servidor o UI.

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

> **Antes de empezar:** Concurrencia estructurada significa que ninguna corrutina hija puede vivir más tiempo que su padre (`coroutineScope`): si el padre se cancela o falla, todos los hijos se cancelan ordenadamente.

> **Problema real:** Una pantalla se cierra pero 4 descargas en segundo plano siguen corriendo y al terminar intentan actualizar una vista que ya no existe.

> **Modelo mental:** Los **Dispatchers** eligen en qué piscina de hilos corre cada tarea: `Dispatchers.Default` (CPU pesada), `Dispatchers.IO` (disco/red bloqueante) y `Dispatchers.Main` (UI en Android/Desktop). Cambias de dispatcher limpiamente con `withContext(...)`.

#### Cómo funciona

```mermaid
flowchart LR
  Scope["coroutineScope (padre)"] --> H1["Hijo 1 (Dispatchers.IO)"]
  Scope --> H2["Hijo 2 (Dispatchers.Default)"]
```

1. **Cambiar de dispatcher dentro de funciones `suspend` con `withContext(Dispatchers.IO)`:** Hace la función *main-safe* para quien la llame.
2. **Usar `supervisorScope` cuando el fallo de un hijo opcional (ej. reseñas) NO deba cancelar a sus hermanos:** Resiliencia estructurada.
3. **Inyectar el `CoroutineDispatcher` por constructor en clases testeables:** Evita hardcodear `Dispatchers.IO` en tests.

#### Glosario del tema
- **Concurrencia estructurada:** Modelo donde las corrutinas forman un árbol padre-hijo con cancelación y propagación de errores garantizadas.
- **`withContext(dispatcher)`:** Función suspendida que ejecuta un bloque en el dispatcher especificado y devuelve su resultado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Kotlin (aurora-kt)** · Carpeta única `~/labs/kotlin/aurora-kt` · Archivo que creas o editas ahora: `src/main/kotlin/aurora/ServicioCatalogoAsync.kt` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kotlin/aurora-kt`: `src/main/kotlin/aurora/CotizadorParalelo.kt` · Comando para probarlo: `test -f src/main/kotlin/aurora/ServicioCatalogoAsync.kt && echo "ServicioCatalogoAsync.kt listo"`.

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

> **Salida esperada:**
> ```text
> ServicioCatalogoAsync.kt listo
> ```

> **Trampa común:** Ejecutar cómputo intensivo de CPU en `Dispatchers.Main` (congela la UI) o bloquear `Dispatchers.Default` (tiene pocos hilos, 1 por núcleo) con llamadas JDBC bloqueantes.

> **Si algo falla:**
> - **`coroutineScope` vs `supervisorScope`:** En `coroutineScope` si un hijo falla se cancelan todos; en `supervisorScope` los demás hijos continúan.

> **Dudas frecuentes:**
> - *¿Cómo pongo un timeout a una corrutina?* Con `withTimeoutOrNull(1500) { ... }` que devuelve `null` si se acaba el tiempo.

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

> **Antes de empezar:** En Kotlin la cancelación de corrutinas es **cooperativa**: funciones como `delay()` la comprueban automáticamente, pero un bucle `while` de cálculo puro no se detiene salvo que llames a `ensureActive()` o `yield()`.

> **Problema real:** Cancelas una búsqueda pesada al cambiar de pantalla, pero el bucle `for` sigue quemando el 100 % de CPU 10 segundos más.

> **Modelo mental:** Llamar a `ensureActive()` dentro de bucles largos y envolver limpieza suspendida en `withContext(NonCancellable)` dentro de `finally` garantiza cancelaciones limpias al milisegundo.

#### Cómo funciona

```mermaid
flowchart LR
  Cancel["job.cancel()"] --> Loop["Bucle llama ensureActive()"] --> Fin["finally { liberar recursos }"]
```

1. **Comprobar `ensureActive()` en bucles pesados de CPU:** Responde al instante a cancelaciones.
2. **No tragar `CancellationException` en bloques `catch (e: Exception)`:** Relánzala siempre (`if (e is CancellationException) throw e`).
3. **Usar `withContext(NonCancellable)` solo si el bloque `finally` necesita una llamada `suspend` de cierre:** Evita que el cierre se cancele antes de ejecutarse.

#### Glosario del tema
- **Cancelación cooperativa:** Mecanismo por el cual una corrutina comprueba periódicamente si fue cancelada y se detiene ordenadamente.
- **`ensureActive()`:** Función rápida que lanza `CancellationException` inmediatamente si la corrutina ya no está activa.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Kotlin (aurora-kt)** · Carpeta única `~/labs/kotlin/aurora-kt` · Archivo que creas o editas ahora: `src/main/kotlin/aurora/CancelacionSegura.kt` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kotlin/aurora-kt`: `src/main/kotlin/aurora/ServicioCatalogoAsync.kt` · Comando para probarlo: `test -f src/main/kotlin/aurora/CancelacionSegura.kt && echo "CancelacionSegura.kt listo"`.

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

> **Salida esperada:**
> ```text
> CancelacionSegura.kt listo
> ```

> **Trampa común:** Atrapar `catch (e: Exception) { log(e) }` dentro de una función `suspend`: atrapa también `CancellationException` impidiendo que la corrutina se cancele.

> **Si algo falla:**
> - **Regla de oro:** Si haces `catch (e: Exception)` en código suspendido, agrega siempre en la primera línea `if (e is CancellationException) throw e`.

> **Dudas frecuentes:**
> - *¿`withTimeout` lanza una subclase de `CancellationException`?* Sí (`TimeoutCancellationException`), por eso `withTimeoutOrNull` suele ser más ergonómico.

#### Ejercicio verificable 3
¿Por qué un bloque `catch (e: Exception)` sin relanzar `CancellationException` es peligroso dentro de una corrutina?

**Respuesta esperada:** Porque silencia la señal de cancelación e impide que la corrutina y su árbol estructurado se detengan correctamente

</details>

> **Hacia dónde vamos:** Ya tienes listo *Consultor paralelo de catálogo y stock con corrutinas estructuradas en aurora-kt* dentro de `~/labs/kotlin/aurora-kt`. En el [Módulo 9: Flow y StateFlow](/curso/kotlin/9) continuaremos sobre estos mismos archivos para avanzar a **Programación reactiva con Flow, StateFlow, SharedFlow y operadores**.
