# Módulo 5: Persistencia local con Room

> **Antes de empezar este módulo.** Room genera código con KSP y verifica tus consultas al compilar, así que necesita dos plugins además de las bibliotecas. Con el catálogo del Módulo 0 (Tema 3):
>
> 
>
> Pulsa **Sync Now**. Desde Room 2.7, `room-ktx` está integrado en `room-runtime` y no hace falta declararlo.

> **De dónde venimos:** En el [Módulo 4: Networking](/curso/android/4) cerraste *Práctica verificable de Networking*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/android/aurora-android` (proyecto **Aplicación del repartidor Android (aurora-android)**) para dar el siguiente paso lógico: **Persistencia local con Room**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/android/aurora-android`.

## Aprende construyendo

### Tema 1: Entities, DAOs y Database · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Declarar las tres piezas fundamentales de Room: `@Entity` (tabla), `@Dao` (operaciones SQL) y `@Database` (punto de entrada a SQLite).
- Explicar cómo el procesador KSP de Room valida tus consultas `@Query` en tiempo de compilación contra el esquema real de tus entidades.
- Distinguir cuándo una operación de DAO debe ser `suspend` (escrituras puntuales) frente a devolver `Flow<T>` (lecturas observables).

> **Problema real:** Usar `SQLiteOpenHelper` directamente en Android implica escribir SQL en strings sin validación, mapear `Cursor` columna por columna a mano y descubrir errores de sintaxis o nombres de columna mal escritos recién cuando un usuario abre esa pantalla en producción. Room elimina ese boilerplate y convierte los errores SQL en errores de compilación inmediatos.

> **Modelo mental:** Room es una capa segura sobre SQLite generada por KSP al compilar. Tu `@Entity` define el esquema de la tabla, tu `@Dao` define el contrato de consultas verificadas y tu `@Database` ensambla la base de datos real —todo sin reflexión lenta en tiempo de ejecución.

#### Glosario del tema

- **`@Entity`**:
  - **Definición técnica:** Anotación de Room sobre una `data class` Kotlin que la mapea a una tabla SQLite, exigiendo al menos una `@PrimaryKey` (o clave compuesta).
  - **En palabras sencillas:** La plantilla Kotlin que define las columnas de tu tabla en SQLite.
  - **Ejemplo:** `@Entity data class Tarea(@PrimaryKey val id: String, val titulo: String, val completada: Boolean)`.
  - **Error típico:** Olvidar `@PrimaryKey` o intentar almacenar un tipo complejo (como `LocalDate` o `List<String>`) sin registrar un `@TypeConverter`, haciendo fallar la compilación con KSP.
- **`@Dao` (Data Access Object)**:
  - **Definición técnica:** Interfaz o clase abstracta anotada con `@Dao` cuyos métodos (`@Query`, `@Insert`, `@Update`, `@Delete`, `@Upsert`) son implementados automáticamente por el compilador de Room.
  - **En palabras sencillas:** El menú de operaciones permitidas sobre tu tabla, verificado antes de ejecutar la app.
  - **Ejemplo:** `@Query("SELECT * FROM Tarea") fun observarTodas(): Flow<List<Tarea>>`.
  - **Error típico:** Declarar `suspend fun observarTodas(): Flow<List<Tarea>>`: un método que devuelve `Flow` no debe llevar `suspend` porque construir el `Flow` es inmediato y la suscripción ocurre al recolectarlo.
- **Verificación en compilación (KSP)**:
  - **Definición técnica:** Análisis estático ejecutado por `room-compiler` durante Gradle build que valida sintaxis SQL, nombres de tablas/columnas y compatibilidad de tipos entre la consulta y el retorno Kotlin.
  - **En palabras sencillas:** Un corrector automático de SQL que te frena en el IDE antes de que el error llegue al teléfono del usuario.
  - **Ejemplo:** Escribir `SELECT * FROM Tareas` cuando la entidad se llama `Tarea` rompe `:app:compileDebugKotlin` con el mensaje exacto del error.
  - **Error típico:** Configurar `annotationProcessor` o `kapt` antiguo en lugar de `ksp(libs.androidx.room.compiler)` en proyectos Kotlin modernos, ralentizando el build o impidiendo que se genere `AppDatabase_Impl`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Problema real:** En la versión 1.0 de tu app los usuarios guardaron decenas de tareas locales. En la versión 1.1 necesitas agregar la columna `prioridad`. Si subes `version = 2` en `@Database` sin proveer una `Migration(1, 2)`, la app crashea al abrirse en todos los dispositivos actualizados (`IllegalStateException`); si activas migración destructiva, borras los datos de tus usuarios.

> **Modelo mental:** Un `Flow` en Room funciona como un disparador (*trigger*) reactivo: cada `INSERT`, `UPDATE` o `DELETE` sobre la tabla `Tarea` notifica al `InvalidationTracker` de Room, que vuelve a ejecutar la consulta en segundo plano y emite la nueva lista. Por su parte, una `Migration` es un puente versionado que transforma las tablas existentes de `v1` a `v2` conservando intactas las filas del usuario.

#### Glosario del tema

- **`InvalidationTracker` (Room + `Flow`)**:
  - **Definición técnica:** Componente interno de `RoomDatabase` que rastrea modificaciones por tabla y re-dispara automáticamente las consultas activas expuestas como `Flow<T>`.
  - **En palabras sencillas:** El vigilante de Room que avisa a tu pantalla cada vez que alguien inserta, edita o borra una fila en la tabla.
  - **Ejemplo:** `dao.observarTodas()` emite automáticamente una nueva `List<Tarea>` cada vez que llamas a `dao.insertar(...)`.
  - **Error típico:** Volver a llamar manualmente a `cargarDesdeDb()` después de cada `insertar()` cuando ya estás observando un `Flow`, duplicando trabajo y rompiendo la reactividad.
- **`Migration(startVersion, endVersion)`**:
  - **Definición técnica:** Clase abstracta de `androidx.room.migration` cuyo método `migrate(db: SupportSQLiteDatabase)` ejecuta sentencias DDL/DML en SQLite para pasar el esquema de `startVersion` a `endVersion` preservando los datos.
  - **En palabras sencillas:** Las instrucciones paso a paso para actualizar la estructura de la base de datos sin borrar lo que el usuario ya guardó.
  - **Ejemplo:** `db.execSQL("ALTER TABLE Tarea ADD COLUMN prioridad INTEGER NOT NULL DEFAULT 0")`.
  - **Error típico:** Añadir una columna `NOT NULL` en `ALTER TABLE` sin especificar `DEFAULT`, lo cual falla en SQLite cuando la tabla ya contiene filas existentes.
- **Esquema exportado (`schemaDirectory`)**:
  - **Definición técnica:** Archivos JSON generados por el plugin de Room (`1.json`, `2.json`, ...) que documentan la estructura exacta de cada versión de la base de datos para versionar en Git y ejecutar tests con `MigrationTestHelper`.
  - **En palabras sencillas:** Las fotografías oficiales de cada versión de tu base de datos para poder probar que tus migraciones no rompen nada.
  - **Ejemplo:** `room { schemaDirectory("$projectDir/schemas") }` en `app/build.gradle.kts`.
  - **Error típico:** Modificar la `@Entity` en producción sin incrementar `version` en `@Database`, causando `IllegalStateException: Room cannot verify the data integrity`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Problema real:** Si tu UI lee directamente de Retrofit, cada vez que el usuario abre la app en el metro o con señal débil ve un spinner infinito o una pantalla vacía de error, y al volver a abrir la app pierde todo lo cargado hace un minuto. Una estrategia *offline-first* muestra de inmediato los datos cacheados en Room y actualiza silenciosamente cuando la red responde.

> **Modelo mental:** La base de datos local (Room) es el escaparate único del que lee la UI; la API remota es el camión de reparto que rellena el almacén. La UI nunca habla con el camión: solo mira el escaparate (`dao.observarTodas()`), y cuando el camión descarga productos nuevos (`dao.insertar(...)`), el escaparate se actualiza solo gracias a `Flow`.

#### Glosario del tema

- **SSOT (Single Source of Truth)**:
  - **Definición técnica:** Principio de arquitectura de datos donde una única fuente (en *offline-first*, Room) es la propietaria autorizada de los datos expuestos a la UI, y cualquier actualización remota debe escribirse primero en esa fuente.
  - **En palabras sencillas:** La UI confía en un solo lugar (la base de datos local) para saber qué mostrar, evitando contradicciones entre pantalla y caché.
  - **Ejemplo:** `override val tareas: Flow<List<Tarea>> = dao.observarTodas()`.
  - **Error típico:** Mezclar en el `ViewModel` una lista devuelta por Retrofit y otra leída de Room, provocando parpadeos o datos desincronizados.
- **Repositorio (*Repository Pattern*)**:
  - **Definición técnica:** Capa de abstracción que coordina múltiples fuentes de datos (local `TareaDao` + remota `ApiService`) y expone un contrato limpio (`interface TareaRepository`) al dominio o a los `ViewModel`.
  - **En palabras sencillas:** El intermediario que decide de dónde leer los datos y cómo sincronizarlos sin que el `ViewModel` conozca detalles de SQL ni HTTP.
  - **Ejemplo:** `class TareaRepositoryImpl(private val dao: TareaDao, private val api: ApiService) : TareaRepository`.
  - **Error típico:** Hacer que el `ViewModel` importe directamente `ApiService` y `TareaDao` y coordine la sincronización, dificultando reutilizar la lógica y escribir tests unitarios.
- **Sincronización en segundo plano (`sincronizar()`)**:
  - **Definición técnica:** Operación `suspend` que obtiene los DTOs remotos, los transforma en entidades locales y los persiste en Room (idealmente en una transacción atómica `@Transaction` o inserción en lote `@Upsert`).
  - **En palabras sencillas:** Traer las novedades del servidor y guardarlas en Room para que el `Flow` avise a la pantalla automáticamente.
  - **Ejemplo:** `val remotas = api.obtenerTareas(); remotas.forEach { dao.insertar(Tarea(it.id, it.titulo, false)) }`.
  - **Error típico:** Borrar toda la tabla local antes de comprobar si la llamada de red tuvo éxito: si falla la red, dejas al usuario sin sus datos cacheados.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aplicación del repartidor Android (aurora-android)** · Carpeta viva `~/labs/android/aurora-android` · Estado previo: continúas sobre tu carpeta viva `~/labs/android/aurora-android` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Trampa común:** Insertar cada elemento remoto en un bucle `forEach { dao.insertar(...) }` sin envolverlo en una transacción (`withTransaction` o `@Insert suspend fun insertarTodas(tareas: List<Tarea>)`). Con 200 tareas, un bucle sin transacción dispara 200 emisiones consecutivas del `Flow` y 200 recomposiciones innecesarias en Compose.

#### Ejercicio verificable 3
En `TareaRepositoryImpl`, si el dispositivo abre la app sin conexión a internet y `sincronizar()` lanza `IOException` (capturada por el llamador), ¿qué ve el usuario en la pantalla si previamente ya había sincronizado 5 tareas?

<details>
<summary>Ver solución comentada</summary>

El usuario sigue viendo inmediatamente las 5 tareas guardadas en Room, porque la UI observa `repository.tareas` (`dao.observarTodas()`), que es la única fuente de verdad local. El fallo de red en `sincronizar()` no borra ni bloquea la lectura local; el `ViewModel` puede simplemente mostrar un aviso discreto ("Sin conexión, mostrando datos locales") mientras el usuario sigue trabajando.

</details>

**Respuesta esperada:** El usuario ve inmediatamente las 5 tareas cacheadas en Room porque la UI siempre observa `dao.observarTodas()`, independientemente de que `sincronizar()` falle por falta de red.

</details>

> **Hacia dónde vamos:** En el [Módulo 6: Hilt](/curso/android/6) continuarás dentro de tu misma carpeta viva `~/labs/android/aurora-android` (sin empezar en carpetas desconectadas) para avanzar hacia **Inyección de dependencias con Hilt**.
