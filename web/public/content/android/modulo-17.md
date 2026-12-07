# Módulo 17: Proyecto integrador: app Android completa

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Proyecto integrador: app Android completa**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Arquitectura MVVM completa con UDF**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Proyecto integrador: app Android completa**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Una aplicación Android responde a eventos del sistema con un **ciclo de vida estricto** (`onCreate`, `onStart`, `onResume`, `onPause`, `onStop`, `onDestroy`) donde el sistema operativo puede destruir y recrear pantallas ante rotaciones o falta de memoria. Separar la UI (Compose/Activity) del estado persistente (`ViewModel` + `StateFlow`) y ejecutar I/O fuera del hilo `Main` garantiza fluidez y estabilidad. En este módulo aplicas exactamente ese principio al trabajar con **Proyecto integrador: app Android completa**.

**Ficha conceptual (las 5 preguntas clave para Proyecto integrador: app Android completa):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Proyecto integrador: app Android completa** dentro de `android`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Proyecto integrador: app Android completa** en proyectos de android. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `android`. |
| **Por qué se aplica aquí** | Porque dominar **Proyecto integrador: app Android completa** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Proyecto integrador: app Android completa**. |


### Tema 1: Arquitectura MVVM completa con UDF · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Integrar Jetpack Compose, Navigation, `StateFlow`, Room, Retrofit y Hilt dentro de una arquitectura MVVM con flujo unidireccional de datos (UDF).
- Convertir un `Flow` del repositorio en un `StateFlow` optimizado para el ciclo de vida de la UI usando `stateIn` con `SharingStarted.WhileSubscribed(5000)`.
- Explicar por qué cada capa depende únicamente de la capa inmediatamente inferior y nunca en sentido inverso.

**Problema real:** Cuando una app Android crece de una pantalla de prototipo a diez pantallas conectadas a base de datos y API REST, mezclar llamadas Retrofit o consultas Room dentro de composables provoca recomposiciones erráticas, pérdida de estado al rotar la pantalla y regresiones imposibles de probar en JUnit.

**Modelo mental:** En MVVM + UDF el **estado baja** (Repositorio -> ViewModel -> UI) y los **eventos suben** (UI -> ViewModel -> Repositorio). Cada capa expone un contrato mínimo hacia arriba: la UI solo observa un `StateFlow` inmutable y dispara intenciones (`sincronizar()`), sin saber si los datos vienen de SQLite o de HTTP.

#### LA ANALOGÍA
**Conceptos clave:** cada capa con una única responsabilidad, comunicación en una única dirección.

Este proyecto integra cada módulo anterior: la UI declarativa con state hoisting (Módulo 2) se combina con navegación con argumentos tipados (Módulo 3), UDF completo con `StateFlow` (Módulo 4), persistencia offline-first con Room (Módulo 6), inyección de dependencias con Hilt (Módulo 7), y una suite de tests (Módulo 9). La clave es que cada capa tiene una única responsabilidad y se comunica con las adyacentes en una única dirección: la UI nunca conoce Room ni Retrofit directamente, el ViewModel nunca construye vistas Compose directamente.

**Analogía:** esta arquitectura es como una cadena de producción industrial donde cada estación tiene una función clara y bien delimitada, y el producto fluye en una única dirección de estación en estación: ninguna estación necesita conocer los detalles internos de las demás.

**Diagrama:**

```
┌── UI (Compose, Módulo 2) ──────────────────┐
└──────────┬──────────────────────────────┘
           │ collectAsStateWithLifecycle / eventos (Módulo 4)
           ▼
┌── ViewModel (StateFlow, UDF) ───────────────┐
└──────────┬──────────────────────────────┘
           │
           ▼
┌── Repositorio (offline-first, Módulo 6) ────┐
└────┬─────────────────────────┬──────────┘
     ▼                             ▼
┌── Room (caché local) ──┐   ┌── Retrofit (API remota, Módulo 5) ──┐
└─────────────────┘   └───────────────────────────┘
```

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
┌── UI (Compose, Módulo 2) ──────────────────┐
└──────────┬──────────────────────────────┘
           │ collectAsStateWithLifecycle / eventos (Módulo 4)
           ▼
┌── ViewModel (StateFlow, UDF) ───────────────┐
└──────────┬──────────────────────────────┘
           │
           ▼
┌── Repositorio (offline-first, Módulo 6) ────┐
└────┬─────────────────────────┬──────────┘
     ▼                             ▼
┌── Room (caché local) ──┐   ┌── Retrofit (API remota, Módulo 5) ──┐
└─────────────────┘   └───────────────────────────┘
```

```bash
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
mkdir -p app/src/main/kotlin/com/academia/android
```

Crea el archivo `app/src/main/kotlin/com/academia/android/TareasViewModelIntegrado.kt`:

```kotlin
package com.academia.android

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import javax.inject.Inject
import dagger.hilt.android.lifecycle.HiltViewModel

@HiltViewModel
class TareasViewModelIntegrado @Inject constructor(
    private val repo: TareaRepository // Room + Retrofit por debajo (Módulo 6), inyectado por Hilt (Módulo 7)
) : ViewModel() {
    val tareas: StateFlow<List<Tarea>> = repo.tareas
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    fun sincronizar() = viewModelScope.launch { repo.sincronizar() }
}
```

```bash
./gradlew :app:compileDebugKotlin
```

> **Trampa común:** Recolectar `tareas` en Compose con `collectAsState()` en lugar de `collectAsStateWithLifecycle()` mantiene la suscripción activa cuando la app pasa a segundo plano, impidiendo que `WhileSubscribed(5000)` libere recursos del repositorio y consumiendo batería innecesariamente.

#### Ejercicio verificable 1
En `TareasViewModelIntegrado`, el usuario rota el dispositivo (la Activity se destruye y recrea en ~300 ms) y luego presiona el botón Home para dejar la app en segundo plano durante 10 segundos. ¿Qué ocurre con la suscripción a `repo.tareas` en cada uno de esos dos eventos gracias a `SharingStarted.WhileSubscribed(5000)` y `collectAsStateWithLifecycle()`?

<details>
<summary>Ver solución comentada</summary>

Durante la rotación (~300 ms), la ventana de gracia de 5000 ms evita que el flujo *upstream* se cancele y se vuelva a consultar la base de datos: la nueva composición recibe inmediatamente el último valor cacheado en el `StateFlow`. En cambio, al ir a segundo plano, `collectAsStateWithLifecycle()` detiene la recolección en `ON_STOP`; pasados 5 segundos sin colectores, `WhileSubscribed(5000)` cancela la corrutina del flujo *upstream* hasta que la UI vuelva a primer plano.

</details>

**Respuesta esperada:** Al rotar (~300 ms), el flujo permanece activo sin reiniciarse; al pasar a segundo plano por 10 s, la recolección se detiene en `ON_STOP` y a los 5 s `stateIn` cancela el flujo *upstream* para ahorrar recursos.

</details>

### Tema 2: Inyección de dependencias en toda la app · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Auditar una base de código Android para confirmar que ninguna clase de UI o ViewModel instancia manualmente sus dependencias (`Retrofit.Builder()`, `Room.databaseBuilder`).
- Explicar cómo la inversión de dependencias con Hilt habilita el reemplazo por *fakes* en pruebas unitarias e instrumentadas.
- Detectar y corregir acoplamientos ocultos en constructores mediante revisión estática con `grep`.

**Problema real:** Un equipo intenta escribir tests unitarios para sus ViewModels y descubre que cada uno construye su propia instancia de `Retrofit` o accede a un singleton estático de base de datos. Las pruebas terminan intentando conectarse a internet real, fallan de forma intermitente en CI y requieren levantar un emulador para probar lógica simple.

**Modelo mental:** Inyección de dependencias separa *quién construye* un objeto (módulos Hilt como `NetworkModule` o `DatabaseModule`) de *quién lo usa* (ViewModels, repositorios). Si una clase recibe sus colaboradores por constructor (`@Inject constructor`), en producción Hilt entrega las implementaciones reales y en tests pasas un *fake* en memoria sin tocar una sola línea de la clase probada.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
┌── Auditoría: "grep -r 'Retrofit(' o 'Room.databaseBuilder' " ─┐
│ en TODO el código de la app                                          │
├── 0 resultados fuera de NetworkModule/DatabaseModule ──────┤
│   → ninguna instanciación manual                                    │
└──────────────────────────────────────────────────────────┘
```

```bash
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
mkdir -p app/src/main/kotlin/com/academia/android
```

Crea el archivo `app/src/main/kotlin/com/academia/android/ViewModelBienInyectado.kt`:

```kotlin
package com.academia.android

import androidx.lifecycle.ViewModel
import javax.inject.Inject
import dagger.hilt.android.lifecycle.HiltViewModel

@HiltViewModel
class ViewModelBienInyectado @Inject constructor(
    private val repo: TareaRepository // inyectado, nunca instanciado manualmente
) : ViewModel()
```

Crea el archivo `app/src/main/kotlin/com/academia/android/ViewModelMalInyectado.kt`:

```kotlin
package com.academia.android

import androidx.lifecycle.ViewModel

class ViewModelMalInyectado : ViewModel() {
    // ANTIPATRÓN deliberado para esta demostración: instanciación manual
    private val retrofitManual = Retrofit.Builder().baseUrl("https://api.miapp.com/").build()
}
```

```bash
grep -rn "Retrofit.Builder()\|Room.databaseBuilder(" app/src/main/kotlin/com/academia/android/ | grep -v "NetworkModule.kt"
```

```bash
./gradlew :app:compileDebugKotlin
```

> **Trampa común:** Olvidar añadir la anotación `@HiltViewModel` en un ViewModel que usa `@Inject constructor` (o no anotar la `Activity` con `@AndroidEntryPoint` y la `Application` con `@HiltAndroidApp`) compila parcialmente pero provoca un `RuntimeException` al invocar `hiltViewModel()` en Compose.

#### Ejercicio verificable 2
Al ejecutar el comando `grep -rn "Retrofit.Builder()\|Room.databaseBuilder(" app/src/main/kotlin/com/academia/android/ | grep -v "NetworkModule.kt"`, ¿qué archivo aparecerá reportado como violación y qué debes cambiar en él para que pase la auditoría y pueda probarse con un `FakeTareaRepository`?

<details>
<summary>Ver solución comentada</summary>

El comando reportará `ViewModelMalInyectado.kt` porque llama directamente a `Retrofit.Builder()` dentro del cuerpo del ViewModel. Para corregirlo, debes eliminar la instanciación manual, anotar la clase con `@HiltViewModel`, inyectar la interfaz del repositorio por `@Inject constructor(private val repo: TareaRepository)` y dejar que `NetworkModule` provea `Retrofit`.

</details>

**Respuesta esperada:** Reporta `ViewModelMalInyectado.kt`; la corrección consiste en eliminar `Retrofit.Builder()`, anotar `@HiltViewModel` y recibir la dependencia por `@Inject constructor` para poder sustituirla por un fake en tests.

</details>

### Tema 3: Cierre del track y próximos pasos · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Evaluar una app Android con una checklist técnica verificable que cubra UI declarativa, UDF, persistencia offline-first, DI y cobertura de tests.
- Ejecutar una verificación automatizada desde terminal que confirme la presencia real de las cinco piezas arquitectónicas y la salud del build.
- Priorizar los siguientes pasos de madurez profesional (plataforma, privacidad, escala, Compose avanzado y CI/CD).

**Problema real:** Muchos proyectos de portafolio o entregas iniciales se ven bien en capturas de pantalla, pero se rompen en cuanto se apaga el Wi-Fi, se rota el teléfono o se intenta añadir una nueva pantalla sin romper las anteriores. Sin una checklist objetiva de arquitectura y pruebas, la calidad depende de pruebas manuales ad hoc.

**Modelo mental:** Una app Android profesional es un sistema de cinco pilares interdependientes: UI declarativa (Compose) + estado predecible (UDF/StateFlow) + resiliencia sin red (Room + Retrofit) + desacoplamiento (Hilt) + red de seguridad automatizada (tests). Si falta cualquiera de los cinco, el costo de cambio se dispara con cada nueva funcionalidad.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
┌── App Android profesional = ───────────────────────┐
│   UI atractiva (Compose)                                │
│ + flujo de datos predecible (UDF)                          │
│ + resiliencia offline (Room + Retrofit)                       │
│ + dependencias desacopladas (Hilt)                              │
│ + confianza antes de publicar (tests)                              │
└───────────────────────────────────────────────┘
```

Comprueba desde la terminal que el proyecto tiene las cinco piezas. Cada línea busca el archivo que la demuestra:

```bash
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
base=app/src/main/kotlin/com/academia/android
for pieza in "ui_compose:$base/TarjetaTarea.kt" \
             "udf_stateflow:$base/TareasViewModelIntegrado.kt" \
             "offline_first_room:$base/AppDatabase.kt" \
             "dependencias_hilt:$base/ViewModelBienInyectado.kt" \
             "tests_existen:app/src/test/kotlin/com/academia/android/TareasViewModelTest.kt"; do
  nombre=${pieza%%:*}; archivo=${pieza#*:}
  if test -f "$archivo"; then echo "[CUMPLE] $nombre"; else echo "[NO CUMPLE] $nombre ($archivo)"; fi
done
```

```bash
./gradlew assembleDebug
./gradlew test
```

**Trampa común:** Confiar únicamente en que `./gradlew assembleDebug` termine en verde oculta fallos de lógica de negocio y errores de R8/proguards. Una verificación mínima antes de cerrar un hito debe ejecutar tanto los tests unitarios (`./gradlew test`) como la inspección de que cada pilar arquitectónico existe y está conectado.

#### Ejercicio verificable 3
Si al ejecutar el script de verificación aparece `[NO CUMPLE] tests_existen` pero los otros cuatro pilares muestran `[CUMPLE]` y `./gradlew assembleDebug` pasa, ¿por qué el proyecto todavía no se considera profesionalmente completo? ¿Qué riesgo inmediato introduce esa ausencia al refactorizar `TareasViewModelIntegrado`?

<details>
<summary>Ver solución comentada</summary>

Sin tests automatizados (`TareasViewModelTest.kt`), cualquier cambio en el flujo de datos, en la sincronización o en los estados de error solo puede validarse manualmente en un emulador. Al refactorizar `TareasViewModelIntegrado`, podrías introducir regresiones silenciosas (por ejemplo, olvidar cancelar un estado de carga o romper el manejo de errores) sin recibir retroalimentación rápida en Gradle.

</details>

**Respuesta esperada:** Porque carece de red de seguridad automatizada; cualquier refactorización en el ViewModel o repositorio podría introducir regresiones silenciosas que `assembleDebug` no detecta.

</details>

### Tema 4: Capa de dominio y casos de uso: reglas de negocio fuera del ViewModel · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Extraer reglas de negocio reutilizables o complejas a una capa de dominio (`co.rutaflow.conductor.domain`) en Kotlin puro sin dependencias de `android.*`.
- Implementar un caso de uso invocable con `operator fun invoke` y resultados modelados con `sealed interface`.
- Probar la lógica del caso de uso en milisegundos con JUnit y `runTest` sin necesidad de emulador ni Robolectric.

**Problema real:** La regla que decide si un conductor tiene capacidad de carga suficiente para aceptar un envío se copia y pega en `ListaViewModel` y en `DetalleViewModel`. Cuando negocio cambia el cálculo para incluir peso reservado, solo se actualiza una pantalla y el conductor termina aceptando envíos que exceden el límite de su vehículo.

**Modelo mental:** La capa de dominio es el núcleo de reglas de negocio expresado en Kotlin puro: recibe interfaces de repositorio y devuelve tipos de dominio claros (`Decision.Puede` / `Decision.NoPuede`). Al no depender de `android.*`, compila rápido, se comparte entre múltiples ViewModels y se prueba con simples fakes en memoria.

#### LA ANALOGÍA
**Conceptos clave:** capa de dominio, caso de uso, `operator fun invoke`, repositorio, Kotlin puro, prueba unitaria sin Android.

La guía de arquitectura de Android propone tres capas: **UI** (pantallas y ViewModels), **dominio** (opcional) y **datos** (repositorios). La capa de dominio contiene **casos de uso**: clases pequeñas con una sola responsabilidad que combinan datos de uno o más repositorios y aplican reglas del negocio.

- Un caso de uso se nombra con un verbo: `PuedeTomarEnvioUseCase`.
- Expone una sola función, normalmente `operator fun invoke(...)`, para llamarlo como `puedeTomar(envio)`.
- No conoce Android ni la interfaz: recibe datos y devuelve un resultado.

Solo crea casos de uso cuando la lógica se reutiliza o es compleja; si un ViewModel solo pasa datos de un repositorio, un caso de uso agrega una capa vacía.

**Analogía:** el caso de uso es el reglamento del depósito pegado en una sola pared: todos los turnos lo consultan en el mismo lugar. La analogía falla en que el reglamento no sabe quién lo lee; el caso de uso tampoco sabe qué pantalla lo llama.

**Límite de uso:** no crees un caso de uso por cada llamada a un repositorio. No pongas en el dominio formatos de pantalla (textos, colores): eso es de la UI.

```mermaid
flowchart LR
    L["ListaViewModel"] --> U["PuedeTomarEnvioUseCase"]
    D["DetalleViewModel"] --> U
    U --> C["ConductorRepository"]
    U --> E["EnvioRepository"]
```

#### CÓMO FUNCIONA
`PuedeTomarEnvioUseCase` recibe `ConductorRepository` por constructor, consulta el estado actual del conductor en una función `suspend operator fun invoke(envio: Envio)` y calcula la capacidad libre comparándola contra `envio.kilos`. Al devolver una `sealed interface Decision`, cualquier ViewModel que lo invoque queda obligado por el compilador de Kotlin a manejar tanto el caso afirmativo como el déficit exacto en kilos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```kotlin
package co.rutaflow.conductor.domain

import javax.inject.Inject

data class Envio(val codigo: String, val kilos: Int)
data class Conductor(val id: String, val capacidadKilos: Int, val cargaActualKilos: Int)

interface ConductorRepository { suspend fun actual(): Conductor }

sealed interface Decision {
    data object Puede : Decision
    data class NoPuede(val faltanKilos: Int) : Decision
}

class PuedeTomarEnvioUseCase @Inject constructor(
    private val conductores: ConductorRepository,
) {
    suspend operator fun invoke(envio: Envio): Decision {
        val conductor = conductores.actual()
        val libre = conductor.capacidadKilos - conductor.cargaActualKilos
        return if (envio.kilos <= libre) Decision.Puede else Decision.NoPuede(envio.kilos - libre)
    }
}
```

```kotlin
package co.rutaflow.conductor.domain

import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Test

class PuedeTomarEnvioUseCaseTest {
    private val repo = object : ConductorRepository {
        override suspend fun actual() = Conductor("C-7", capacidadKilos = 100, cargaActualKilos = 80)
    }
    private val puedeTomar = PuedeTomarEnvioUseCase(repo)

    @Test fun `acepta si cabe`() = runTest { assertEquals(Decision.Puede, puedeTomar(Envio("ENV-1", 20))) }

    @Test fun `rechaza y dice cuánto falta`() = runTest {
        assertEquals(Decision.NoPuede(faltanKilos = 5), puedeTomar(Envio("ENV-2", 25)))
    }
}
```

```bash
./gradlew :app:testDebugUnitTest --tests "*PuedeTomarEnvioUseCaseTest"
```

```text
> Task :app:testDebugUnitTest
PuedeTomarEnvioUseCaseTest > acepta si cabe PASSED
PuedeTomarEnvioUseCaseTest > rechaza y dice cuánto falta PASSED
BUILD SUCCESSFUL
```

**Trampa común:** Poner cadenas visibles para el usuario (`"Te faltan 5 kg"`) dentro de `Decision.NoPuede` en la capa de dominio impide localizar la app con recursos `strings.xml` y mezcla responsabilidades de presentación con reglas de negocio. Devuelve siempre el dato puro (`faltanKilos: Int`) y deja que la capa de UI construya el texto localizado.

#### Ejercicio verificable 4
Con un conductor de `capacidadKilos = 100` y `cargaActualKilos = 80`, ¿qué devuelve `PuedeTomarEnvioUseCase` para un envío de `20` kilos y para uno de `25` kilos? ¿Qué pasaría si alguien importara `android.content.Context` dentro de `PuedeTomarEnvioUseCase` al correr `PuedeTomarEnvioUseCaseTest`?

<details>
<summary>Ver solución comentada</summary>

La capacidad libre es `100 - 80 = 20`. Para `20` kilos, `20 <= 20` es verdadero y devuelve `Decision.Puede`. Para `25` kilos, excede la capacidad por `25 - 20 = 5` y devuelve `Decision.NoPuede(faltanKilos = 5)`. Si se importara `Context`, el caso de uso perdería su independencia de Android y el test JVM ya no podría instanciarlo directamente sin mocks complejos o Robolectric.

</details>

**Respuesta esperada:** Para 20 kg devuelve `Decision.Puede`; para 25 kg devuelve `Decision.NoPuede(faltanKilos = 5)`. Importar `Context` rompería la pureza JVM del dominio y obligaría a usar mocks o Robolectric en los tests unitarios.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Arquitectura MVVM completa con UDF**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Proyecto integrador: app Android completa** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un `Fragment` observa un `Flow` sin `repeatOnLifecycle(Lifecycle.State.STARTED)` y sigue consumiendo eventos con la vista destruida.

#### Procedimiento recomendado antes de programar (Proyecto integrador: app Android completa)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Proyecto integrador: app Android completa** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Proyecto integrador: app Android completa** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En desarrollo móvil, la UI declarativa reacciona a un estado inmutable expuesto por el ViewModel/Controller, ejecutando E/S fuera del hilo principal (coroutines/async-await) para mantener 60–120 fps sin bloquear la interfaz.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica ciclo de vida (rotación/background), manejo de estados *loading/error/data* y ausencia de fugas en el hilo UI.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Proyecto integrador: app Android completa** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Proyecto integrador: app Android completa** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Android moderno (Jetpack Compose + ViewModel), la UI observa un estado inmutable (`StateFlow`), las operaciones asíncronas corren en coroutines (`viewModelScope`) fuera del hilo principal y los eventos de UI suben unidireccionalmente.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica en unit test (`runTest`) o Compose UI Test que el estado inicial, transiciones y ciclo de vida (rotación) respondan sin fugas.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Proyecto integrador: app Android completa** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Proyecto integrador: app Android completa** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 16](/curso/android/16) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Completaste todos los módulos de **android**.
