# Módulo 5: Persistencia local con Room

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Persistencia local con Room**, comprobando su comportamiento con pruebas reproducibles.

**Antes de empezar este módulo.** Room genera código con KSP y verifica tus consultas al compilar, así que necesita dos plugins además de las bibliotecas. Con el catálogo del Módulo 0 (Tema 3):

Pulsa **Sync Now**. Desde Room 2.7, `room-ktx` está integrado en `room-runtime` y no hace falta declararlo.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Entities, DAOs y Database**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Persistencia local con Room**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Una aplicación Android responde a eventos del sistema con un **ciclo de vida estricto** (`onCreate`, `onStart`, `onResume`, `onPause`, `onStop`, `onDestroy`) donde el sistema operativo puede destruir y recrear pantallas ante rotaciones o falta de memoria. Separar la UI (Compose/Activity) del estado persistente (`ViewModel` + `StateFlow`) y ejecutar I/O fuera del hilo `Main` garantiza fluidez y estabilidad. En este módulo aplicas exactamente ese principio al trabajar con **Persistencia local con Room**.

**Ficha conceptual (las 5 preguntas clave para Persistencia local con Room):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Persistencia local con Room** dentro de `android`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Persistencia local con Room** en proyectos de android. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `android`. |
| **Por qué se aplica aquí** | Porque dominar **Persistencia local con Room** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Persistencia local con Room**. |


### Tema 1: Entities, DAOs y Database · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Declarar las tres piezas fundamentales de Room: `@Entity` (tabla), `@Dao` (operaciones SQL) y `@Database` (punto de entrada a SQLite).
- Explicar cómo el procesador KSP de Room valida tus consultas `@Query` en tiempo de compilación contra el esquema real de tus entidades.
- Distinguir cuándo una operación de DAO debe ser `suspend` (escrituras puntuales) frente a devolver `Flow<T>` (lecturas observables).

**Problema real:** Usar `SQLiteOpenHelper` directamente en Android implica escribir SQL en strings sin validación, mapear `Cursor` columna por columna a mano y descubrir errores de sintaxis o nombres de columna mal escritos recién cuando un usuario abre esa pantalla en producción. Room elimina ese boilerplate y convierte los errores SQL en errores de compilación inmediatos.

**Modelo mental:** Room es una capa segura sobre SQLite generada por KSP al compilar. Tu `@Entity` define el esquema de la tabla, tu `@Dao` define el contrato de consultas verificadas y tu `@Database` ensambla la base de datos real —todo sin reflexión lenta en tiempo de ejecución.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

#### Preparación del módulo en tu carpeta viva

```kotlin
> // build.gradle.kts de la raíz, dentro de plugins { }
> alias(libs.plugins.ksp) apply false
> alias(libs.plugins.room) apply false
>
> // app/build.gradle.kts
> plugins {
>     // ...los que ya tienes...
>     alias(libs.plugins.ksp)
>     alias(libs.plugins.room)
> }
> android {
>     // ...lo que ya tienes...
> }
> room {
>     schemaDirectory("$projectDir/schemas")   // obligatorio con el plugin de Room
> }
> dependencies {
>     // ...las que ya tienes...
>     implementation(libs.androidx.room.runtime)
>     ksp(libs.androidx.room.compiler)
>     androidTestImplementation(libs.androidx.room.testing)
> }
>
```

```
┌── @Entity Tarea ────────────────────┐
│  data class Tarea(id, titulo, completada) │
└──────────┬───────────────────────┘
           │ Room genera la tabla SQL real
           ▼
┌── @Dao TareaDao ────────────────────┐
│  @Query("SELECT * FROM Tarea")            │
│  verificado en COMPILACIÓN, no en runtime    │
└───────────────────────────────────┘
```

```bash
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
mkdir -p app/src/main/kotlin/com/academia/android
```

Crea el archivo `app/src/main/kotlin/com/academia/android/AppDatabase.kt`:

```kotlin
package com.academia.android

import androidx.room.Dao
import androidx.room.Database
import androidx.room.Entity
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.PrimaryKey
import androidx.room.Query
import androidx.room.RoomDatabase
import kotlinx.coroutines.flow.Flow

@Entity
data class Tarea(@PrimaryKey val id: String, val titulo: String, val completada: Boolean)

@Dao
interface TareaDao {
    @Query("SELECT * FROM Tarea")
    fun observarTodas(): Flow<List<Tarea>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertar(tarea: Tarea)
}

@Database(entities = [Tarea::class], version = 1)
abstract class AppDatabase : RoomDatabase() {
    abstract fun tareaDao(): TareaDao
}
```

```bash
./gradlew assembleDebug
./gradlew test
```

> **Trampa común:** Crear una instancia nueva de `Room.databaseBuilder(...)` en cada pantalla o repositorio en lugar de mantener una única instancia singleton de `AppDatabase` por proceso. Abrir múltiples conexiones simultáneas a la misma base SQLite desperdicia memoria y puede provocar bloqueos (`SQLiteDatabaseLockedException`).

#### Ejercicio verificable 1
En `AppDatabase.kt`, si cambias accidentalmente la consulta del DAO a `@Query("SELECT * FROM Tareas")` (en plural) mientras la entidad se llama `Tarea` (sin `tableName`), ¿en qué momento se detecta el error: al compilar con `./gradlew assembleDebug` o al abrir la pantalla en el emulador?

<details>
<summary>Ver solución comentada</summary>

Se detecta **al compilar** (`./gradlew assembleDebug`). El procesador KSP de Room inspecciona todas las `@Entity` declaradas en `@Database(entities = [Tarea::class])`, comprueba la tabla `Tareas` en tiempo de compilación y falla el build indicando que la tabla `Tareas` no existe en el esquema.

</details>

**Respuesta esperada:** Se detecta en tiempo de compilación durante `./gradlew assembleDebug` gracias a la validación estática de KSP en Room, antes de instalar o ejecutar la app.

</details>

### Tema 2: Room + Flow reactivo, y migraciones · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Explicar cómo un `@Dao` que retorna `Flow<List<T>>` observa la tabla SQLite y dispara actualizaciones automáticas hacia el `ViewModel` y Compose.
- Escribir una `Migration(oldVersion, newVersion)` explícita en SQL para evolucionar el esquema sin borrar los datos guardados por el usuario.
- Explicar por qué `fallbackToDestructiveMigration()` es peligroso en producción y cuándo usar exportación de esquemas (`schemaDirectory`).

**Problema real:** En la versión 1.0 de tu app los usuarios guardaron decenas de tareas locales. En la versión 1.1 necesitas agregar la columna `prioridad`. Si subes `version = 2` en `@Database` sin proveer una `Migration(1, 2)`, la app crashea al abrirse en todos los dispositivos actualizados (`IllegalStateException`); si activas migración destructiva, borras los datos de tus usuarios.

**Modelo mental:** Un `Flow` en Room funciona como un disparador (*trigger*) reactivo: cada `INSERT`, `UPDATE` o `DELETE` sobre la tabla `Tarea` notifica al `InvalidationTracker` de Room, que vuelve a ejecutar la consulta en segundo plano y emite la nueva lista. Por su parte, una `Migration` es un puente versionado que transforma las tablas existentes de `v1` a `v2` conservando intactas las filas del usuario.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
┌── Room table cambia (insert/update/delete) ──┐
└──────────┬─────────────────────────┘
           │ Flow emite automáticamente la nueva lista
           ▼
┌── StateFlow del ViewModel se actualiza ──────┐
└──────────┬─────────────────────────┘
           │
           ▼
┌── UI recompone (Módulo 2) ───────────────────┐
└───────────────────────────────────────┘
```

```bash
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
mkdir -p app/src/main/kotlin/com/academia/android
```

Crea el archivo `app/src/main/kotlin/com/academia/android/Migraciones.kt`:

```kotlin
package com.academia.android

import androidx.room.migration.Migration
import androidx.sqlite.db.SupportSQLiteDatabase

val MIGRATION_1_2 = object : Migration(1, 2) {
    override fun migrate(db: SupportSQLiteDatabase) {
        db.execSQL("ALTER TABLE Tarea ADD COLUMN prioridad INTEGER NOT NULL DEFAULT 0")
    }
}
```

```bash
./gradlew assembleDebug
./gradlew test
```

> **Trampa común:** Escribir `MIGRATION_1_2` pero olvidar registrarla en el builder con `.addMigrations(MIGRATION_1_2)`, o usar `fallbackToDestructiveMigration(true)` en producción creyendo que "evita el crash" —en realidad evita el crash borrando todas las tablas del usuario al actualizar la app.

#### Ejercicio verificable 2
En `MIGRATION_1_2`, ¿por qué la sentencia SQL incluye `NOT NULL DEFAULT 0` al añadir la columna `prioridad` a `Tarea`, y qué ocurriría si el campo en la `@Entity` de Kotlin fuera `val prioridad: Int` (no nullable) pero omitieras `DEFAULT 0` en el `ALTER TABLE`?

<details>
<summary>Ver solución comentada</summary>

SQLite exige un valor `DEFAULT` cuando agregas una columna `NOT NULL` a una tabla que ya tiene filas existentes, porque necesita rellenar ese campo en los registros antiguos de la versión 1. Si omites `DEFAULT 0`, SQLite lanza una excepción durante `migrate(db)` y la migración falla; además, el tipo (`INTEGER NOT NULL`) debe coincidir exactamente con `Int` en Kotlin para que Room valide la integridad del esquema tras migrar.

</details>

**Respuesta esperada:** Porque SQLite requiere un valor por defecto (`DEFAULT 0`) para rellenar la nueva columna `NOT NULL` en las filas ya existentes de la versión 1; sin él, la sentencia `ALTER TABLE` falla al ejecutar la migración.

</details>

### Tema 3: Estrategia offline-first · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Diseñar un repositorio con arquitectura *offline-first* usando Room como única fuente de verdad (*Single Source of Truth*, SSOT) para la UI.
- Separar la observación reactiva local (`tareas: Flow<List<Tarea>>`) de la sincronización remota en segundo plano (`suspend fun sincronizar()`).
- Explicar por qué la app sigue siendo usable al instante aunque el dispositivo esté sin conexión o la API tarde en responder.

**Problema real:** Si tu UI lee directamente de Retrofit, cada vez que el usuario abre la app en el metro o con señal débil ve un spinner infinito o una pantalla vacía de error, y al volver a abrir la app pierde todo lo cargado hace un minuto. Una estrategia *offline-first* muestra de inmediato los datos cacheados en Room y actualiza silenciosamente cuando la red responde.

**Modelo mental:** La base de datos local (Room) es el escaparate único del que lee la UI; la API remota es el camión de reparto que rellena el almacén. La UI nunca habla con el camión: solo mira el escaparate (`dao.observarTodas()`), y cuando el camión descarga productos nuevos (`dao.insertar(...)`), el escaparate se actualiza solo gracias a `Flow`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
┌── UI ──────────────┐
│  SIEMPRE lee de       │
└──────────┬─────────┘
           ▼
┌── Room (Flow reactivo) ──────┐
│         ▲                          │
│         │ Repositorio sincroniza      │
│         │ en background                 │
│         ▼                                 │
└── API remota (Módulo 5) ───────────┘
```

```bash
test -f settings.gradle.kts || cd aurora-android   # sitúate en la raíz del proyecto del Módulo 0
mkdir -p app/src/main/kotlin/com/academia/android
```

Crea el archivo `app/src/main/kotlin/com/academia/android/TareaRepository.kt`:

```kotlin
package com.academia.android

import kotlinx.coroutines.flow.Flow

interface TareaRepository {
    val tareas: Flow<List<Tarea>> // la UI SIEMPRE lee de aquí
    suspend fun sincronizar()
}

class TareaRepositoryImpl(private val dao: TareaDao, private val api: ApiService) : TareaRepository {
    override val tareas: Flow<List<Tarea>> = dao.observarTodas()

    override suspend fun sincronizar() {
        val remotas = api.obtenerTareas()
        remotas.forEach { dao.insertar(Tarea(it.id, it.titulo, false)) } // sincroniza en background
    }
}
```

```bash
./gradlew assembleDebug
./gradlew test
```

**Trampa común:** Insertar cada elemento remoto en un bucle `forEach { dao.insertar(...) }` sin envolverlo en una transacción (`withTransaction` o `@Insert suspend fun insertarTodas(tareas: List<Tarea>)`). Con 200 tareas, un bucle sin transacción dispara 200 emisiones consecutivas del `Flow` y 200 recomposiciones innecesarias en Compose.

#### Ejercicio verificable 3
En `TareaRepositoryImpl`, si el dispositivo abre la app sin conexión a internet y `sincronizar()` lanza `IOException` (capturada por el llamador), ¿qué ve el usuario en la pantalla si previamente ya había sincronizado 5 tareas?

<details>
<summary>Ver solución comentada</summary>

El usuario sigue viendo inmediatamente las 5 tareas guardadas en Room, porque la UI observa `repository.tareas` (`dao.observarTodas()`), que es la única fuente de verdad local. El fallo de red en `sincronizar()` no borra ni bloquea la lectura local; el `ViewModel` puede simplemente mostrar un aviso discreto ("Sin conexión, mostrando datos locales") mientras el usuario sigue trabajando.

</details>

**Respuesta esperada:** El usuario ve inmediatamente las 5 tareas cacheadas en Room porque la UI siempre observa `dao.observarTodas()`, independientemente de que `sincronizar()` falle por falta de red.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Entities, DAOs y Database**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Persistencia local con Room** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un `Fragment` observa un `Flow` sin `repeatOnLifecycle(Lifecycle.State.STARTED)` y sigue consumiendo eventos con la vista destruida.

#### Procedimiento recomendado antes de programar (Persistencia local con Room)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Persistencia local con Room** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Persistencia local con Room** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En desarrollo móvil, la UI declarativa reacciona a un estado inmutable expuesto por el ViewModel/Controller, ejecutando E/S fuera del hilo principal (coroutines/async-await) para mantener 60–120 fps sin bloquear la interfaz.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica ciclo de vida (rotación/background), manejo de estados *loading/error/data* y ausencia de fugas en el hilo UI.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Persistencia local con Room** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Persistencia local con Room** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Android moderno (Jetpack Compose + ViewModel), la UI observa un estado inmutable (`StateFlow`), las operaciones asíncronas corren en coroutines (`viewModelScope`) fuera del hilo principal y los eventos de UI suben unidireccionalmente.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica en unit test (`runTest`) o Compose UI Test que el estado inicial, transiciones y ciclo de vida (rotación) respondan sin fugas.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Persistencia local con Room** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Persistencia local con Room** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 4](/curso/android/4) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 6](/curso/android/6).
