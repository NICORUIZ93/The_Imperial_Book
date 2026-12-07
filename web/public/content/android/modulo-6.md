# Módulo 6: Inyección de dependencias con Hilt

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Inyección de dependencias con Hilt**, comprobando su comportamiento con pruebas reproducibles.

**Antes de empezar este módulo.** Hilt necesita su plugin de Gradle, KSP para generar código y que el manifiesto use tu clase `Application`. Con el catálogo del Módulo 0 (Tema 3):

En `app/src/main/AndroidManifest.xml`, añade `android:name=".MiApp"` a la etiqueta `<application>`; sin él, Android crea un `Application` genérico y Hilt nunca se inicializa. Pulsa **Sync Now**.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Configuración básica de Hilt**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Inyección de dependencias con Hilt**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Una aplicación Android responde a eventos del sistema con un **ciclo de vida estricto** (`onCreate`, `onStart`, `onResume`, `onPause`, `onStop`, `onDestroy`) donde el sistema operativo puede destruir y recrear pantallas ante rotaciones o falta de memoria. Separar la UI (Compose/Activity) del estado persistente (`ViewModel` + `StateFlow`) y ejecutar I/O fuera del hilo `Main` garantiza fluidez y estabilidad. En este módulo aplicas exactamente ese principio al trabajar con **Inyección de dependencias con Hilt**.

**Ficha conceptual (las 5 preguntas clave para Inyección de dependencias con Hilt):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Inyección de dependencias con Hilt** dentro de `android`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Inyección de dependencias con Hilt** en proyectos de android. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `android`. |
| **Por qué se aplica aquí** | Porque dominar **Inyección de dependencias con Hilt** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Inyección de dependencias con Hilt**. |


### Tema 1: Configuración básica de Hilt · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- configurar la clase `Application` con `@HiltAndroidApp` y enlazarla en `AndroidManifest.xml`;
- declarar dependencias en un `@HiltViewModel` mediante `@Inject constructor` sin instanciarlas manualmente;
- explicar cómo la inversión de dependencias evita el acoplamiento rígido y habilita pruebas aisladas.

**Problema real:** En apps sin DI, un `ViewModel` termina construyendo `Retrofit`, `OkHttpClient` y `Room.databaseBuilder` dentro de su propio cuerpo. Eso duplica pools de conexiones HTTP, puede retener contextos erróneos causando fugas de memoria e impide sustituir la red por un fake en pruebas unitarias sin reescribir la clase.

**Modelo mental:** Hilt funciona como un taller de ensamblaje automático en tiempo de compilación: cada clase solo declara en su `@Inject constructor` qué piezas necesita (no cómo fabricarlas), y el código generado por KSP construye el grafo completo en orden y entrega cada dependencia lista en el momento exacto del ciclo de vida.

#### Conceptos clave
- **`@HiltAndroidApp`:** Anotación de Hilt aplicada a la subclase de `Application` que dispara la generación del componente raíz (`SingletonComponent`) y el grafo base de dependencias de toda la app.
- **`@HiltViewModel`:** Anotación que registra un `ViewModel` en el grafo de `ViewModelComponent` para que Hilt provea sus dependencias de constructor automáticamente al solicitarlo con `hiltViewModel()`.
- **`@Inject constructor`:** Marcador JSR-330 sobre el constructor primario de una clase que indica a Hilt cómo instanciarla y qué parámetros debe resolver del grafo.

#### CÓMO FUNCIONA

Al compilar con KSP, Hilt inspecciona `@HiltAndroidApp` y genera las fábricas necesarias para cada `@Inject constructor` y `@HiltViewModel`. Cuando la `Activity` solicita el `ViewModel`, Hilt resuelve recursivamente el grafo (`TareaRepository` -> `TareasViewModelInyectado`) en tiempo de compilación: si falta algún proveedor, el build falla antes de llegar al dispositivo.

```mermaid
flowchart LR
  App["@HiltAndroidApp MiApp"] --> Comp["SingletonComponent (grafo raíz)"]
  Comp --> Repo["TareaRepository provisto por Hilt"]
  Repo --> VM["@HiltViewModel (@Inject constructor)"]
```

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

#### Preparación del módulo en tu carpeta viva

```kotlin
> // build.gradle.kts de la raíz, dentro de plugins { }
> alias(libs.plugins.ksp) apply false   // si no lo añadiste en el Módulo 6
> alias(libs.plugins.hilt) apply false
>
> // app/build.gradle.kts
> plugins {
>     // ...los que ya tienes...
>     alias(libs.plugins.ksp)
>     alias(libs.plugins.hilt)
> }
> dependencies {
>     // ...las que ya tienes...
>     implementation(libs.hilt.android)
>     ksp(libs.hilt.compiler)
>     androidTestImplementation(libs.hilt.android.testing)
>     kspAndroidTest(libs.hilt.compiler)
> }
>
```

```
┌── SIN inyección de dependencias ─────────────┐
│ class TareasViewModel {                          │
│   val repo = TareaRepositoryImpl(Retrofit(...))    │  ← conoce CÓMO construir todo
│ }                                                     │
└───────────────────────────────────────────┘
┌── CON Hilt (@Inject) ────────────────────────┐
│ class TareasViewModel @Inject constructor(         │
│   private val repo: TareaRepository)                 │  ← solo declara QUÉ necesita
│ )                                                      │
└───────────────────────────────────────────┘
```

```bash
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
mkdir -p app/src/main/kotlin/com/academia/android
```

Crea el archivo `app/src/main/kotlin/com/academia/android/MiApp.kt`:

```kotlin
package com.academia.android

import android.app.Application
import androidx.lifecycle.ViewModel
import dagger.hilt.android.HiltAndroidApp
import dagger.hilt.android.lifecycle.HiltViewModel
import javax.inject.Inject

@HiltAndroidApp
class MiApp : Application()

@HiltViewModel
class TareasViewModelInyectado @Inject constructor(
    private val repo: TareaRepository
) : ViewModel()
```

```bash
./gradlew :app:compileDebugKotlin
```

> **Trampa común:** Olvidar `android:name=".MiApp"` en `AndroidManifest.xml` u omitir `@AndroidEntryPoint` en la `MainActivity` provoca que la app compile pero lance `IllegalStateException` o falle al resolver `hiltViewModel()` en tiempo de ejecución.

#### Ejercicio verificable 1
Avanzado. Si anotas `MiApp : Application()` con `@HiltAndroidApp` y `TareasViewModelInyectado` con `@HiltViewModel`, pero olvidas añadir `android:name=".MiApp"` en `AndroidManifest.xml`, ¿qué ocurre al arrancar la app e intentar crear una pantalla que usa ese ViewModel?

<details>
<summary>Ver solución comentada</summary>

El proyecto compila sin errores porque el procesador KSP sí ve la anotación `@HiltAndroidApp` en `MiApp.kt`. Sin embargo, en tiempo de ejecución Android instancia `android.app.Application` genérica en lugar de `MiApp`, por lo que `SingletonComponent` nunca se inicializa y Hilt lanza una excepción (`IllegalStateException` / `HiltAndroidApp` missing) al primer intento de inyección.

</details>

**Respuesta esperada:** La app compila, pero en runtime lanza una excepción porque Android instancia `Application` genérica y Hilt no inicializa el grafo.

</details>

### Tema 2: @Provides y @Binds · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- decidir entre `@Provides` y `@Binds` según si la dependencia es una clase externa o una interfaz propia;
- instalar módulos en `SingletonComponent` inyectando `@ApplicationContext` sin filtrar referencias de `Activity`;
- exponer DAOs de Room y servicios de Retrofit desde módulos Hilt desacoplados.

**Problema real:** Intentar poner `@Inject constructor` en clases de librerías externas (`Retrofit`, `RoomDatabase`) simplemente no compila porque no controlas su código fuente; por otro lado, usar `@Provides` para una interfaz propia obliga a escribir métodos de instanciación manual y genera más código boilerplate en Dagger/Hilt.

**Modelo mental:** Un `@Module` es el catálogo de proveedores que complementa `@Inject`: `@Provides` funciona como una receta explícita para fabricar objetos externos (`Retrofit`, `Room`), mientras `@Binds` es una ficha de equivalencia abstracta que conecta tu interfaz (`TareaRepository`) con su implementación (`TareaRepositoryImpl`) sin crear métodos ni clases extra en runtime.

#### Conceptos clave
- **`@Provides`:** Anotación sobre funciones de un `@Module` que instruye a Hilt cómo construir instancias de tipos cuya creación requiere configuración manual o pertenece a librerías de terceros.
- **`@Binds`:** Anotación sobre un método `abstract` dentro de un `@Module abstract class` que enlaza una interfaz o superclase con una implementación concreta que ya tiene `@Inject constructor`.
- **`@InstallIn`:** Anotación obligatoria en todo `@Module` de Hilt que especifica el componente (y, por tanto, el ciclo de vida máximo) donde estarán disponibles sus proveedores.

#### CÓMO FUNCIONA

Los módulos `@Provides` suelen declararse como `object` porque contienen funciones con cuerpo que fabrican `ApiService`, `AppDatabase` o `TareaDao`. En cambio, `@Binds` vive en una `abstract class` con métodos `abstract` sin cuerpo: Hilt solo necesita saber el tipo de parámetro (`TareaRepositoryImpl`) y el tipo de retorno (`TareaRepository`) para generar el enlace directo.

```mermaid
flowchart LR
  Ext["Librería externa / Builder"] -->|"@Provides (object)"| SC["SingletonComponent"]
  Impl["TareaRepositoryImpl (@Inject)"] -->|"@Binds (abstract class)"| SC
  SC -->|"Entrega interfaz o cliente"| VM["ViewModel / Consumidor"]
```

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
┌── @Provides (clase EXTERNA, sin @Inject propio) ──┐
│ @Provides fun provideRetrofit(): Retrofit =            │
│   Retrofit.Builder().baseUrl(URL).build()                │
└─────────────────────────────────────────┘
┌── @Binds (interfaz PROPIA, implementación con @Inject) ─┐
│ @Binds abstract fun bindTareaRepository(                     │
│   impl: TareaRepositoryImpl): TareaRepository                    │
└─────────────────────────────────────────────┘
```

```bash
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
mkdir -p app/src/main/kotlin/com/academia/android
```

Crea el archivo `app/src/main/kotlin/com/academia/android/NetworkModule.kt`:

```kotlin
package com.academia.android

import android.content.Context
import androidx.room.Room
import dagger.Binds
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.android.qualifiers.ApplicationContext
import dagger.hilt.components.SingletonComponent
import javax.inject.Singleton
import retrofit2.Retrofit

@Module
@InstallIn(SingletonComponent::class)
object NetworkModule {
    @Provides
    @Singleton
    fun provideApiService(): ApiService = crearApiService()   // ClienteApi.kt, Módulo 5
}

@Module
@InstallIn(SingletonComponent::class)
object DatabaseModule {
    @Provides
    @Singleton
    fun provideDatabase(@ApplicationContext context: Context): AppDatabase =
        Room.databaseBuilder(context, AppDatabase::class.java, "tareas.db").build()

    @Provides
    fun provideTareaDao(db: AppDatabase): TareaDao = db.tareaDao()
}

@Module
@InstallIn(SingletonComponent::class)
abstract class RepositoryModule {
    @Binds
    abstract fun bindTareaRepository(impl: TareaRepositoryImpl): TareaRepository
}
```

```bash
./gradlew :app:compileDebugKotlin
```

> **Trampa común:** Mezclar métodos `@Provides` de instancia y `@Binds` abstractos en la misma `abstract class` sin mover los `@Provides` a un `companion object`, o recibir `Context` sin `@ApplicationContext` en `DatabaseModule`, hace que Hilt falle al compilar.

#### Ejercicio verificable 2
Avanzado. Tienes la interfaz `TareaRepository` y su implementación `TareaRepositoryImpl @Inject constructor(private val dao: TareaDao)`. ¿Qué anotación y tipo de clase de módulo debes usar en Hilt para enlazar la interfaz con su implementación de forma óptima, y por qué?

<details>
<summary>Ver solución comentada</summary>

Debes usar `@Binds` sobre un método `abstract` dentro de un `@Module abstract class` (como `RepositoryModule`). Como `TareaRepositoryImpl` ya tiene `@Inject constructor`, Hilt sabe construirla y `@Binds` evita generar fábricas adicionales, reduciendo el código generado frente a `@Provides`.

</details>

**Respuesta esperada:** `@Binds` dentro de un `@Module abstract class`, porque `TareaRepositoryImpl` ya es construible con `@Inject` y no requiere instanciación manual.

</details>

### Tema 3: Scopes y testing con Hilt · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- seleccionar el scope adecuado (`@Singleton`, `@ViewModelScoped` o sin scope) según el ciclo de vida real de cada dependencia;
- configurar `HiltTestRunner` con `HiltTestApplication` para ejecutar pruebas instrumentadas con inyección real;
- sustituir módulos de producción con `@UninstallModules` para inyectar implementaciones de prueba deterministas.

**Problema real:** Sin scopes claros, cada pantalla puede terminar creando una nueva instancia de base de datos o caché en memoria, o bien retener como `@Singleton` objetos ligeros ligados a una pantalla que nunca se liberan. Además, en tests instrumentados, si se ejecuta el `NetworkModule` real, las pruebas dependen de red externa y se vuelven lentas e intermitentes.

**Modelo mental:** Un scope es la duración del contrato de reutilización dentro de un componente Hilt: sin scope significa «fabrica uno nuevo cada vez», `@Singleton` comparte una sola instancia durante toda la vida de la app y `@ViewModelScoped` la comparte solo dentro de un `ViewModel` específico. En tests, `@UninstallModules` desenchufa el módulo real para conectar un enchufe falso local al test.

#### Conceptos clave
- **`@Singleton`:** Scope asociado a `SingletonComponent` que garantiza una única instancia compartida de la dependencia durante toda la vida del proceso de la aplicación.
- **`@ViewModelScoped`:** Scope asociado a `ViewModelComponent` que conserva una única instancia de la dependencia por cada `ViewModel` mientras este sobrevive a cambios de configuración, liberándola en `onCleared()`.
- **`@UninstallModules`:** Anotación de `dagger.hilt.android.testing` usada junto a `@HiltAndroidTest` para excluir uno o más `@Module` de producción del grafo compilado para esa clase de prueba.

#### CÓMO FUNCIONA

Los componentes de Hilt forman una jerarquía: `SingletonComponent` contiene a `ActivityRetainedComponent` y `ViewModelComponent`. Una dependencia solo puede usar el scope de su propio componente (`@InstallIn`). En `androidTest`, `HiltTestRunner` arranca `HiltTestApplication` en lugar de `MiApp`, permitiendo que `@HiltAndroidTest` genere un grafo personalizado por clase de prueba.

```mermaid
flowchart TB
  SC["SingletonComponent (@Singleton)"] --> VMC["ViewModelComponent (@ViewModelScoped)"]
  Test["@HiltAndroidTest + @UninstallModules(NetworkModule)"] -->|"Reemplaza proveedor"| Fake["NetworkModuleDePrueba (@Singleton)"]
```

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
┌── @Singleton ──────────────────────┐
│  UNA instancia, vive mientras la app vive │
└───────────────────────────────┘
┌── @ViewModelScoped ────────────────┐
│  UNA instancia por ViewModel,           │
│  destruida cuando ese ViewModel muere      │
└───────────────────────────────┘
┌── @UninstallModules(NetworkModule::class) ─┐
│  reemplaza el módulo real por uno de test       │
└───────────────────────────────────────┘
```

```bash
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
mkdir -p app/src/androidTest/kotlin/com/academia/android
```

Crea el archivo `app/src/androidTest/kotlin/com/academia/android/HiltTestRunner.kt`:

```kotlin
package com.academia.android

import android.app.Application
import android.content.Context
import androidx.test.runner.AndroidJUnitRunner
import dagger.hilt.android.testing.HiltTestApplication

class HiltTestRunner : AndroidJUnitRunner() {
    override fun newApplication(cl: ClassLoader?, name: String?, context: Context?): Application =
        super.newApplication(cl, HiltTestApplication::class.java.name, context)
}
```

Crea el archivo `app/src/androidTest/kotlin/com/academia/android/TareasFlowTest.kt`:

```kotlin
package com.academia.android

import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.android.testing.HiltAndroidRule
import dagger.hilt.android.testing.HiltAndroidTest
import dagger.hilt.android.testing.UninstallModules
import dagger.hilt.components.SingletonComponent
import javax.inject.Inject
import javax.inject.Singleton
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Before
import org.junit.Rule
import org.junit.Test

@HiltAndroidTest
@UninstallModules(NetworkModule::class) // desinstala el módulo de producción solo en esta prueba
class TareasFlowTest {
    @get:Rule val hiltRule = HiltAndroidRule(this)

    @Module
    @InstallIn(SingletonComponent::class) // módulo anidado: solo existe para esta clase de prueba
    object NetworkModuleDePrueba {
        @Provides
        @Singleton
        fun provideApiService(): ApiService = object : ApiService {
            override suspend fun obtenerTareas() = listOf(TareaDTO("t-1", "Tarea de prueba"))
        }
    }

    @Inject lateinit var api: ApiService

    @Before fun inyectar() = hiltRule.inject()

    @Test
    fun usaElApiServiceDePrueba() = runTest {
        assertEquals("Tarea de prueba", api.obtenerTareas().single().titulo)
    }
}
```

```bash
./gradlew :app:connectedDebugAndroidTest
```

**Trampa común:** Olvidar registrar `HiltTestRunner` como `testInstrumentationRunner` en `app/build.gradle.kts` o no llamar a `hiltRule.inject()` en `@Before` provoca que las propiedades `@Inject lateinit var` fallen con `UninitializedPropertyAccessException`.

#### Ejercicio verificable 3
Avanzado. En `TareasFlowTest`, quieres reemplazar `ApiService` de `NetworkModule` por un doble de pruebas definido dentro del test. ¿Qué dos requisitos de Hilt garantizan que no ocurra un error de `DuplicateBindings` ni falle el grafo al ejecutar `connectedDebugAndroidTest`?

<details>
<summary>Ver solución comentada</summary>

Primero, anotar la clase de test con `@UninstallModules(NetworkModule::class)` para retirar el proveedor de producción del grafo de esta prueba antes de registrar `NetworkModuleDePrueba`. Segundo, ejecutar los tests con un `AndroidJUnitRunner` personalizado (`HiltTestRunner`) que arranque `HiltTestApplication` e invocar `hiltRule.inject()` en `@Before`.

</details>

**Respuesta esperada:** Desinstalar el módulo original con `@UninstallModules(NetworkModule::class)` y configurar `HiltTestRunner` (`HiltTestApplication`) junto con `hiltRule.inject()`.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Configuración básica de Hilt**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Inyección de dependencias con Hilt** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Una `Activity` guarda el contador solo en una propiedad en memoria sin `ViewModel` ni `savedStateHandle`, y al rotar la pantalla el valor vuelve a cero.

#### Procedimiento recomendado antes de programar (Inyección de dependencias con Hilt)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Inyección de dependencias con Hilt** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Inyección de dependencias con Hilt** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En desarrollo móvil, la UI declarativa reacciona a un estado inmutable expuesto por el ViewModel/Controller, ejecutando E/S fuera del hilo principal (coroutines/async-await) para mantener 60–120 fps sin bloquear la interfaz.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica ciclo de vida (rotación/background), manejo de estados *loading/error/data* y ausencia de fugas en el hilo UI.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Inyección de dependencias con Hilt** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Inyección de dependencias con Hilt** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Android moderno (Jetpack Compose + ViewModel), la UI observa un estado inmutable (`StateFlow`), las operaciones asíncronas corren en coroutines (`viewModelScope`) fuera del hilo principal y los eventos de UI suben unidireccionalmente.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica en unit test (`runTest`) o Compose UI Test que el estado inicial, transiciones y ciclo de vida (rotación) respondan sin fugas.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Inyección de dependencias con Hilt** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Inyección de dependencias con Hilt** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 5](/curso/android/5) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 7](/curso/android/7).
