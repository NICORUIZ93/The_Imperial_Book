# Módulo 17: Proyecto integrador: app Android completa

> **De dónde venimos:** En el [Módulo 16: Publicación](/curso/android/16) cerraste *Práctica verificable de Publicación*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/android/aurora-android` (proyecto **Aplicación del repartidor Android (aurora-android)**) para dar el siguiente paso lógico: **Proyecto integrador: app Android completa**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/android/aurora-android`.

## Aprende construyendo

### Tema 1: Arquitectura MVVM completa con UDF · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Integrar Jetpack Compose, Navigation, `StateFlow`, Room, Retrofit y Hilt dentro de una arquitectura MVVM con flujo unidireccional de datos (UDF).
- Convertir un `Flow` del repositorio en un `StateFlow` optimizado para el ciclo de vida de la UI usando `stateIn` con `SharingStarted.WhileSubscribed(5000)`.
- Explicar por qué cada capa depende únicamente de la capa inmediatamente inferior y nunca en sentido inverso.

> **Problema real:** Cuando una app Android crece de una pantalla de prototipo a diez pantallas conectadas a base de datos y API REST, mezclar llamadas Retrofit o consultas Room dentro de composables provoca recomposiciones erráticas, pérdida de estado al rotar la pantalla y regresiones imposibles de probar en JUnit.

> **Modelo mental:** En MVVM + UDF el **estado baja** (Repositorio -> ViewModel -> UI) y los **eventos suben** (UI -> ViewModel -> Repositorio). Cada capa expone un contrato mínimo hacia arriba: la UI solo observa un `StateFlow` inmutable y dispara intenciones (`sincronizar()`), sin saber si los datos vienen de SQLite o de HTTP.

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

#### Glosario del tema

- **Flujo Unidireccional de Datos (UDF)**
  - **Definición técnica:** Patrón arquitectónico donde el estado de la interfaz fluye en una sola dirección desde la fuente de datos hasta la UI, mientras las acciones del usuario viajan como eventos en sentido contrario para producir un nuevo estado inmutable.
  - **En palabras sencillas:** Los datos bajan hacia la pantalla y los clics suben hacia la lógica, nunca al revés ni en bucle desordenado.
  - **Ejemplo:** `TareasViewModelIntegrado` expone `val tareas: StateFlow<List<Tarea>>` hacia Compose y recibe la llamada `sincronizar()` desde un botón.
  - **Error típico:** Modificar una `MutableList` compartida desde un composable en lugar de emitir una nueva lista inmutable desde el repositorio/ViewModel.

- **`SharingStarted.WhileSubscribed(5000)`**
  - **Definición técnica:** Política de `stateIn` que mantiene activo el flujo *upstream* mientras exista al menos un colector y lo cancela tras 5000 ms sin suscriptores.
  - **En palabras sencillas:** Mantiene los datos vivos durante un giro de pantalla (menos de 5 segundos), pero apaga el trabajo si el usuario minimiza la app.
  - **Ejemplo:** `repo.tareas.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())`.
  - **Error típico:** Usar `SharingStarted.Eagerly` en flujos costosos (GPS o WebSockets) o `WhileSubscribed(0)` provocando recargas innecesarias en cada rotación.

- **Single Source of Truth (SSOT)**
  - **Definición técnica:** Principio por el cual existe un único propietario autorizado de cada dato (en modo offline-first, la base de datos Room), de modo que la red actualiza Room y la UI solo observa Room.
  - **En palabras sencillas:** Una sola fuente oficial para cada dato, evitando que dos pantallas muestren versiones contradictorias.
  - **Ejemplo:** `repo.sincronizar()` descarga datos de Retrofit y los guarda en Room; `repo.tareas` emite automáticamente el cambio hacia el ViewModel.
  - **Error típico:** Devolver la lista de Retrofit directamente a la UI mientras otra pantalla lee desde Room, desincronizando el estado tras un cambio offline.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Problema real:** Un equipo intenta escribir tests unitarios para sus ViewModels y descubre que cada uno construye su propia instancia de `Retrofit` o accede a un singleton estático de base de datos. Las pruebas terminan intentando conectarse a internet real, fallan de forma intermitente en CI y requieren levantar un emulador para probar lógica simple.

> **Modelo mental:** Inyección de dependencias separa *quién construye* un objeto (módulos Hilt como `NetworkModule` o `DatabaseModule`) de *quién lo usa* (ViewModels, repositorios). Si una clase recibe sus colaboradores por constructor (`@Inject constructor`), en producción Hilt entrega las implementaciones reales y en tests pasas un *fake* en memoria sin tocar una sola línea de la clase probada.

#### Glosario del tema

- **Inyección por constructor (`@Inject constructor`)**
  - **Definición técnica:** Mecanismo mediante el cual una clase declara explícitamente todas sus dependencias como parámetros del constructor para que el grafo de Hilt las provea al instanciarla.
  - **En palabras sencillas:** Pedir las herramientas que necesitas en la puerta de entrada en vez de fabricarlas tú mismo adentro.
  - **Ejemplo:** `@HiltViewModel class ViewModelBienInyectado @Inject constructor(private val repo: TareaRepository) : ViewModel()`.
  - **Error típico:** Usar inyección de campos (`@Inject lateinit var`) en clases que tú mismo puedes instanciar, ocultando dependencias obligatorias y dificultando las pruebas unitarias puras.

- **Módulo de provisión (`@Module` / `@Provides`)**
  - **Definición técnica:** Clase de Hilt donde se concentra la creación de instancias externas o configurables (como `Retrofit`, `OkHttpClient` o `AppDatabase`) dentro de un alcance definido (`SingletonComponent`).
  - **En palabras sencillas:** El taller centralizado que sabe cómo armar las piezas de terceros una sola vez para toda la app.
  - **Ejemplo:** `NetworkModule` provee `Retrofit` como `@Singleton` para que ningún ViewModel llame a `Retrofit.Builder()`.
  - **Error típico:** Duplicar la creación de `OkHttpClient` o `Room.databaseBuilder` en varias clases, creando múltiples pools de hilos y conexiones abiertas a SQLite.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Problema real:** Muchos proyectos de portafolio o entregas iniciales se ven bien en capturas de pantalla, pero se rompen en cuanto se apaga el Wi-Fi, se rota el teléfono o se intenta añadir una nueva pantalla sin romper las anteriores. Sin una checklist objetiva de arquitectura y pruebas, la calidad depende de pruebas manuales ad hoc.

> **Modelo mental:** Una app Android profesional es un sistema de cinco pilares interdependientes: UI declarativa (Compose) + estado predecible (UDF/StateFlow) + resiliencia sin red (Room + Retrofit) + desacoplamiento (Hilt) + red de seguridad automatizada (tests). Si falta cualquiera de los cinco, el costo de cambio se dispara con cada nueva funcionalidad.

#### Glosario del tema

- **Arquitectura *offline-first***
  - **Definición técnica:** Estrategia en la que la app lee y escribe primero en almacenamiento local persistente (Room) y sincroniza en segundo plano con el servidor remoto, garantizando usabilidad sin conectividad.
  - **En palabras sencillas:** La app funciona aunque te quedes sin señal y se actualiza sola cuando vuelve internet.
  - **Ejemplo:** `AppDatabase.kt` almacena las tareas localmente mientras `TareasViewModelIntegrado` observa sus cambios como `Flow`.
  - **Error típico:** Mostrar una pantalla vacía con error de red en cuanto falla una petición HTTP, ignorando los datos válidos que ya se habían descargado.

- **Checklist verificable de calidad**
  - **Definición técnica:** Conjunto de comprobaciones reproducibles en línea de comandos (existencia de capas, compilación `assembleDebug` y ejecución de `test`) que validan el estado real del repositorio.
  - **En palabras sencillas:** Pruebas objetivas que pasan o fallan en terminal, sin depender de "en mi máquina se ve bien".
  - **Ejemplo:** El bucle `for pieza in ...` combinado con `./gradlew assembleDebug` y `./gradlew test`.
  - **Error típico:** Dar por terminada una funcionalidad verificando solo que compila, sin ejecutar la suite de tests ni revisar el comportamiento sin conexión.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Trampa común:** Confiar únicamente en que `./gradlew assembleDebug` termine en verde oculta fallos de lógica de negocio y errores de R8/proguards. Una verificación mínima antes de cerrar un hito debe ejecutar tanto los tests unitarios (`./gradlew test`) como la inspección de que cada pilar arquitectónico existe y está conectado.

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

> **Problema real:** La regla que decide si un conductor tiene capacidad de carga suficiente para aceptar un envío se copia y pega en `ListaViewModel` y en `DetalleViewModel`. Cuando negocio cambia el cálculo para incluir peso reservado, solo se actualiza una pantalla y el conductor termina aceptando envíos que exceden el límite de su vehículo.

> **Modelo mental:** La capa de dominio es el núcleo de reglas de negocio expresado en Kotlin puro: recibe interfaces de repositorio y devuelve tipos de dominio claros (`Decision.Puede` / `Decision.NoPuede`). Al no depender de `android.*`, compila rápido, se comparte entre múltiples ViewModels y se prueba con simples fakes en memoria.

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

#### Glosario del tema

- **Caso de uso (*Use Case* / Interactor)**
  - **Definición técnica:** Clase de la capa de dominio con una única responsabilidad de negocio que coordina uno o más repositorios y expone su operación principal mediante `operator fun invoke`.
  - **En palabras sencillas:** Una regla de negocio encapsulada en su propia clase que puedes llamar como si fuera una función.
  - **Ejemplo:** `puedeTomar(Envio("ENV-1", 20))` ejecutando `PuedeTomarEnvioUseCase.invoke`.
  - **Error típico:** Crear casos de uso "pasamanos" que solo reenvían `repo.obtenerTodos()` sin agregar ninguna regla, reutilización ni combinación de fuentes.

- **Kotlin puro (sin `android.*`)**
  - **Definición técnica:** Código que depende únicamente de la biblioteca estándar de Kotlin, `kotlinx.coroutines` y anotaciones estándar (`javax.inject.Inject`), excluyendo clases del SDK de Android (`Context`, `Log`, `Uri`).
  - **En palabras sencillas:** Lógica que corre directo en la JVM sin necesitar un teléfono ni un emulador.
  - **Ejemplo:** El paquete `co.rutaflow.conductor.domain` probado con `./gradlew :app:testDebugUnitTest`.
  - **Error típico:** Importar `android.util.Log` o `R.string.*` dentro de un caso de uso para formatear mensajes de error, acoplando el dominio al framework Android y rompiendo las pruebas JVM.

- **`sealed interface`**
  - **Definición técnica:** Jerarquía cerrada de tipos conocida en tiempo de compilación que permite modelar estados o resultados finitos con validación exhaustiva en expresiones `when`.
  - **En palabras sencillas:** Una lista cerrada de respuestas posibles que el compilador te obliga a cubrir por completo.
  - **Ejemplo:** `Decision.Puede` y `Decision.NoPuede(val faltanKilos: Int)`.
  - **Error típico:** Devolver un `Boolean` o lanzar excepciones para reglas esperables de negocio (como falta de capacidad), perdiendo datos útiles como `faltanKilos`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Trampa común:** Poner cadenas visibles para el usuario (`"Te faltan 5 kg"`) dentro de `Decision.NoPuede` en la capa de dominio impide localizar la app con recursos `strings.xml` y mezcla responsabilidades de presentación con reglas de negocio. Devuelve siempre el dato puro (`faltanKilos: Int`) y deja que la capa de UI construya el texto localizado.

#### Ejercicio verificable 4
Con un conductor de `capacidadKilos = 100` y `cargaActualKilos = 80`, ¿qué devuelve `PuedeTomarEnvioUseCase` para un envío de `20` kilos y para uno de `25` kilos? ¿Qué pasaría si alguien importara `android.content.Context` dentro de `PuedeTomarEnvioUseCase` al correr `PuedeTomarEnvioUseCaseTest`?

<details>
<summary>Ver solución comentada</summary>

La capacidad libre es `100 - 80 = 20`. Para `20` kilos, `20 <= 20` es verdadero y devuelve `Decision.Puede`. Para `25` kilos, excede la capacidad por `25 - 20 = 5` y devuelve `Decision.NoPuede(faltanKilos = 5)`. Si se importara `Context`, el caso de uso perdería su independencia de Android y el test JVM ya no podría instanciarlo directamente sin mocks complejos o Robolectric.

</details>

**Respuesta esperada:** Para 20 kg devuelve `Decision.Puede`; para 25 kg devuelve `Decision.NoPuede(faltanKilos = 5)`. Importar `Context` rompería la pureza JVM del dominio y obligaría a usar mocks o Robolectric en los tests unitarios.

</details>

> **Hacia dónde vamos:** Has completado todo el recorrido de **Aplicación del repartidor Android (aurora-android)** dentro de `~/labs/android/aurora-android`. Conserva este repositorio como evidencia verificable de tu dominio de cero a Master.
