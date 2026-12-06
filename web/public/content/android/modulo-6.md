# Módulo 6: Inyección de dependencias con Hilt

> **Antes de empezar este módulo.** Hilt necesita su plugin de Gradle, KSP para generar código y que el manifiesto use tu clase `Application`. Con el catálogo del Módulo 0 (Tema 3):
>
> 
>
> En `app/src/main/AndroidManifest.xml`, añade `android:name=".MiApp"` a la etiqueta `<application>`; sin él, Android crea un `Application` genérico y Hilt nunca se inicializa. Pulsa **Sync Now**.

> **De dónde venimos:** En el [Módulo 5: Room](/curso/android/5) cerraste *Práctica verificable de Room*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/android/aurora-android` (proyecto **Aplicación del repartidor Android (aurora-android)**) para dar el siguiente paso lógico: **Inyección de dependencias con Hilt**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/android/aurora-android`.

## Aprende construyendo

### Tema 1: Configuración básica de Hilt · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- configurar la clase `Application` con `@HiltAndroidApp` y enlazarla en `AndroidManifest.xml`;
- declarar dependencias en un `@HiltViewModel` mediante `@Inject constructor` sin instanciarlas manualmente;
- explicar cómo la inversión de dependencias evita el acoplamiento rígido y habilita pruebas aisladas.

> **Problema real:** En apps sin DI, un `ViewModel` termina construyendo `Retrofit`, `OkHttpClient` y `Room.databaseBuilder` dentro de su propio cuerpo. Eso duplica pools de conexiones HTTP, puede retener contextos erróneos causando fugas de memoria e impide sustituir la red por un fake en pruebas unitarias sin reescribir la clase.

> **Modelo mental:** Hilt funciona como un taller de ensamblaje automático en tiempo de compilación: cada clase solo declara en su `@Inject constructor` qué piezas necesita (no cómo fabricarlas), y el código generado por KSP construye el grafo completo en orden y entrega cada dependencia lista en el momento exacto del ciclo de vida.

#### Glosario del tema

**`@HiltAndroidApp`**
- **Definición técnica:** Anotación de Hilt aplicada a la subclase de `Application` que dispara la generación del componente raíz (`SingletonComponent`) y el grafo base de dependencias de toda la app.
- **En palabras sencillas:** El interruptor principal que enciende el contenedor de dependencias al arrancar el proceso Android.
- **Ejemplo:** `@HiltAndroidApp class MiApp : Application()` junto con `android:name=".MiApp"` en `AndroidManifest.xml`.
- **Error típico:** Anotar la clase `MiApp` pero olvidar declararla en `<application android:name=".MiApp">` dentro del manifiesto, haciendo que Android instancie la `Application` genérica y Hilt falle al iniciar.

**`@HiltViewModel`**
- **Definición técnica:** Anotación que registra un `ViewModel` en el grafo de `ViewModelComponent` para que Hilt provea sus dependencias de constructor automáticamente al solicitarlo con `hiltViewModel()`.
- **En palabras sencillas:** La etiqueta que autoriza a Hilt a fabricar e inyectar un `ViewModel` sobreviviente a rotaciones sin que escribas una `ViewModelProvider.Factory` a mano.
- **Ejemplo:** `@HiltViewModel class TareasViewModelInyectado @Inject constructor(private val repo: TareaRepository) : ViewModel()`.
- **Error típico:** Intentar obtener un `@HiltViewModel` desde una `Activity` o composable cuyo host no tiene `@AndroidEntryPoint`.

**`@Inject constructor`**
- **Definición técnica:** Marcador JSR-330 sobre el constructor primario de una clase que indica a Hilt cómo instanciarla y qué parámetros debe resolver del grafo.
- **En palabras sencillas:** La lista de ingredientes que una clase pide para poder existir, delegando su creación al contenedor.
- **Ejemplo:** `class TareasViewModelInyectado @Inject constructor(private val repo: TareaRepository) : ViewModel()`.
- **Error típico:** Aplicar `@Inject constructor` sobre una interfaz o sobre una clase de una librería externa (como `Retrofit`), para las cuales Hilt necesita un `@Module`.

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

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Problema real:** Intentar poner `@Inject constructor` en clases de librerías externas (`Retrofit`, `RoomDatabase`) simplemente no compila porque no controlas su código fuente; por otro lado, usar `@Provides` para una interfaz propia obliga a escribir métodos de instanciación manual y genera más código boilerplate en Dagger/Hilt.

> **Modelo mental:** Un `@Module` es el catálogo de proveedores que complementa `@Inject`: `@Provides` funciona como una receta explícita para fabricar objetos externos (`Retrofit`, `Room`), mientras `@Binds` es una ficha de equivalencia abstracta que conecta tu interfaz (`TareaRepository`) con su implementación (`TareaRepositoryImpl`) sin crear métodos ni clases extra en runtime.

#### Glosario del tema

**`@Provides`**
- **Definición técnica:** Anotación sobre funciones de un `@Module` que instruye a Hilt cómo construir instancias de tipos cuya creación requiere configuración manual o pertenece a librerías de terceros.
- **En palabras sencillas:** La receta paso a paso para fabricar un objeto que Hilt no sabe crear por sí solo.
- **Ejemplo:** `@Provides @Singleton fun provideDatabase(@ApplicationContext context: Context): AppDatabase = Room.databaseBuilder(context, AppDatabase::class.java, "tareas.db").build()`.
- **Error típico:** Usar `@Provides` recibiendo un `Context` sin el calificador `@ApplicationContext` dentro de un módulo instalado en `SingletonComponent`.

**`@Binds`**
- **Definición técnica:** Anotación sobre un método `abstract` dentro de un `@Module abstract class` que enlaza una interfaz o superclase con una implementación concreta que ya tiene `@Inject constructor`.
- **En palabras sencillas:** Un alias en tiempo de compilación que dice «cuando pidan este contrato, entrega esta clase».
- **Ejemplo:** `@Binds abstract fun bindTareaRepository(impl: TareaRepositoryImpl): TareaRepository`.
- **Error típico:** Escribir cuerpo al método `@Binds` o ponerlo en un `object` en lugar de una `abstract class`.

**`@InstallIn`**
- **Definición técnica:** Anotación obligatoria en todo `@Module` de Hilt que especifica el componente (y, por tanto, el ciclo de vida máximo) donde estarán disponibles sus proveedores.
- **En palabras sencillas:** El piso del edificio donde vive el catálogo de dependencias: en `SingletonComponent` vive toda la app.
- **Ejemplo:** `@Module @InstallIn(SingletonComponent::class) object NetworkModule`.
- **Error típico:** Olvidar `@InstallIn`, lo que provoca un error de compilación de Hilt al no saber en qué componente registrar el módulo.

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

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Problema real:** Sin scopes claros, cada pantalla puede terminar creando una nueva instancia de base de datos o caché en memoria, o bien retener como `@Singleton` objetos ligeros ligados a una pantalla que nunca se liberan. Además, en tests instrumentados, si se ejecuta el `NetworkModule` real, las pruebas dependen de red externa y se vuelven lentas e intermitentes.

> **Modelo mental:** Un scope es la duración del contrato de reutilización dentro de un componente Hilt: sin scope significa «fabrica uno nuevo cada vez», `@Singleton` comparte una sola instancia durante toda la vida de la app y `@ViewModelScoped` la comparte solo dentro de un `ViewModel` específico. En tests, `@UninstallModules` desenchufa el módulo real para conectar un enchufe falso local al test.

#### Glosario del tema

**`@Singleton`**
- **Definición técnica:** Scope asociado a `SingletonComponent` que garantiza una única instancia compartida de la dependencia durante toda la vida del proceso de la aplicación.
- **En palabras sencillas:** Un único ejemplar compartido por toda la app desde que arranca hasta que el sistema cierra el proceso.
- **Ejemplo:** `@Provides @Singleton fun provideApiService(): ApiService = crearApiService()`.
- **Error típico:** Aplicar `@Singleton` a una clase cuyo módulo está instalado en `ViewModelComponent`, provocando incompatibilidad de scopes en compilación.

**`@ViewModelScoped`**
- **Definición técnica:** Scope asociado a `ViewModelComponent` que conserva una única instancia de la dependencia por cada `ViewModel` mientras este sobrevive a cambios de configuración, liberándola en `onCleared()`.
- **En palabras sencillas:** Una instancia privada para un `ViewModel` concreto que sobrevive a giros de pantalla y muere cuando ese `ViewModel` desaparece.
- **Ejemplo:** Anotar un caso de uso o caché de pantalla con `@ViewModelScoped` si comparte estado entre varios colaboradores de un mismo `ViewModel`.
- **Error típico:** Esperar que `@ViewModelScoped` comparta la misma instancia entre dos `ViewModel` distintos o dos pantallas separadas.

**`@UninstallModules`**
- **Definición técnica:** Anotación de `dagger.hilt.android.testing` usada junto a `@HiltAndroidTest` para excluir uno o más `@Module` de producción del grafo compilado para esa clase de prueba.
- **En palabras sencillas:** El interruptor de pruebas que desconecta el módulo real de red o base de datos para reemplazarlo por un fake.
- **Ejemplo:** `@HiltAndroidTest @UninstallModules(NetworkModule::class) class TareasFlowTest`.
- **Error típico:** Instalar un módulo `@Provides` de reemplazo en el test sin desinstalar el original con `@UninstallModules`, causando un error de enlaces duplicados (`DuplicateBindings`).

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

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Trampa común:** Olvidar registrar `HiltTestRunner` como `testInstrumentationRunner` en `app/build.gradle.kts` o no llamar a `hiltRule.inject()` en `@Before` provoca que las propiedades `@Inject lateinit var` fallen con `UninitializedPropertyAccessException`.

#### Ejercicio verificable 3
Avanzado. En `TareasFlowTest`, quieres reemplazar `ApiService` de `NetworkModule` por un doble de pruebas definido dentro del test. ¿Qué dos requisitos de Hilt garantizan que no ocurra un error de `DuplicateBindings` ni falle el grafo al ejecutar `connectedDebugAndroidTest`?

<details>
<summary>Ver solución comentada</summary>

Primero, anotar la clase de test con `@UninstallModules(NetworkModule::class)` para retirar el proveedor de producción del grafo de esta prueba antes de registrar `NetworkModuleDePrueba`. Segundo, ejecutar los tests con un `AndroidJUnitRunner` personalizado (`HiltTestRunner`) que arranque `HiltTestApplication` e invocar `hiltRule.inject()` en `@Before`.

</details>

**Respuesta esperada:** Desinstalar el módulo original con `@UninstallModules(NetworkModule::class)` y configurar `HiltTestRunner` (`HiltTestApplication`) junto con `hiltRule.inject()`.

</details>

> **Hacia dónde vamos:** En el [Módulo 7: Background work](/curso/android/7) continuarás dentro de tu misma carpeta viva `~/labs/android/aurora-android` (sin empezar en carpetas desconectadas) para avanzar hacia **Trabajo en segundo plano**.
