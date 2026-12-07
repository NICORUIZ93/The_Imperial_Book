# Módulo 3: Persistencia compartida con SQLDelight

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Persistencia compartida con SQLDelight**, comprobando su comportamiento con pruebas reproducibles.

Cada tema se practica por separado con su propia repetición progresiva y su propio reto de memoria, verificado contra SQLite real (el motor que SQLDelight envuelve) para que cada afirmación sea comprobable, no solo descrita.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Esquemas SQLDelight y queries tipadas**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Persistencia compartida con SQLDelight**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Kotlin Multiplatform (KMP) comparte lógica de negocio, dominio, red y persistencia en `commonMain` compilando nativamente hacia JVM/Android y LLVM/iOS (sin puentes JS ni emulación de UI). Las dependencias específicas de plataforma se aíslan tras interfaces o mecanismos `expect`/`actual`, preservando UI 100% nativa en cada sistema. En este módulo aplicas exactamente ese principio al trabajar con **Persistencia compartida con SQLDelight**.

**Ficha conceptual (las 5 preguntas clave para Persistencia compartida con SQLDelight):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Persistencia compartida con SQLDelight** dentro de `kotlin-multiplatform`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Persistencia compartida con SQLDelight** en proyectos de kotlin multiplatform. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `kotlin-multiplatform`. |
| **Por qué se aplica aquí** | Porque dominar **Persistencia compartida con SQLDelight** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Persistencia compartida con SQLDelight**. |


### Tema 1: Esquemas SQLDelight y queries tipadas · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- escribir esquemas SQL y consultas nombradas en archivos `.sq` dentro de `commonMain/sqldelight`;
- generar automáticamente clases Kotlin tipadas (`Database`, `TareaQueries`) durante la compilación de Gradle;
- adaptar tipos SQLite (`INTEGER`) a tipos Kotlin (`Boolean`) mediante `ColumnAdapter` y probar contra SQLite real en memoria.

**Conceptos clave:** `SQLDelight`, `archivo .sq`, `ColumnAdapter`, `validación SQL en compilación`

**Problema real:** Con consultas SQL embebidas en cadenas de texto plano, un error tipográfico en el nombre de una columna (`título` en vez de `titulo`) pasa inadvertido hasta que un usuario abre esa pantalla en producción y la app crashea.

**Modelo mental:** SQLDelight invierte el flujo de un ORM tradicional: en lugar de generar tablas desde clases Kotlin en runtime, tú escribes SQL real en archivos `.sq` y el compilador de SQLDelight verifica sintaxis, tablas y columnas durante el build antes de generar funciones Kotlin fuertemente tipadas.

#### Conceptos clave
- **archivo `.sq`:** Archivo fuente de SQLDelight que contiene sentencias DDL (`CREATE TABLE`) y consultas nombradas (`selectTodas:`) compiladas a métodos Kotlin tipados.
- **`ColumnAdapter<T, S>`:** Convertidor bidireccional entre el tipo Kotlin del dominio (`T`) y el tipo primitivo soportado por SQLite (`S`, como `Long` o `String`).

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  A[archivo .sq: esquema + queries SQL] --> B[SQLDelight genera código Kotlin tipado]
  B --> C["database.tareaQueries.selectTodas()"]
  C --> D["List<Tarea> tipado"]
```

1. **Definición declarativa en `.sq`:** Escribes las sentencias reales `CREATE TABLE` y las consultas nombradas (`selectTodas`) en archivos `.sq` dentro de `commonMain/sqldelight`.
2. **Validación y generación en compilación:** Durante el build, el plugin de SQLDelight parsea tu SQL, verifica que cada tabla y columna exista y genera funciones Kotlin tipadas (usando `ColumnAdapter` cuando hay tipos personalizados).
3. **Consumo seguro en código común:** Al invocar `database.tareaQueries.selectTodas()`, obtienes directamente `List<Tarea>` con tipos verificados; cualquier error tipográfico en una columna detiene la compilación en lugar de fallar en producción.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p aurora-kmp/shared/src/commonMain/sqldelight/com/academia/kmp
cd aurora-kmp
```

```sql
-- shared/src/commonMain/sqldelight/com/academia/kmp/Tarea.sq
CREATE TABLE Tarea (
    id TEXT NOT NULL PRIMARY KEY,
    titulo TEXT NOT NULL,
    completada INTEGER AS Boolean NOT NULL DEFAULT 0
);

selectTodas:
SELECT * FROM Tarea;

insertar:
INSERT INTO Tarea(id, titulo, completada) VALUES (?, ?, ?);
```

```kotlin
sqldelight {
    databases {
        create("Database") {               // nombre de la clase generada: Database
            packageName.set("com.academia.kmp")
        }
    }
}
```

```kotlin
// shared/src/jvmTest/kotlin/com/academia/kmp/TareaQueriesTest.kt
package com.academia.kmp

import app.cash.sqldelight.ColumnAdapter
import app.cash.sqldelight.driver.jdbc.sqlite.JdbcSqliteDriver
import kotlin.test.Test
import kotlin.test.assertEquals

// adapta la columna SQLite INTEGER (0/1) hacia el Boolean que usa el resto del dominio (Módulos 3-4, 9)
val adaptadorBooleano = object : ColumnAdapter<Boolean, Long> {
    override fun decode(databaseValue: Long): Boolean = databaseValue == 1L
    override fun encode(value: Boolean): Long = if (value) 1L else 0L
}

class TareaQueriesTest {

    private fun crearBaseDeDatosEnMemoria(): Database {
        val driver = JdbcSqliteDriver(JdbcSqliteDriver.IN_MEMORY)
        Database.Schema.create(driver)
        return Database(driver, Tarea.Adapter(completadaAdapter = adaptadorBooleano))
    }

    @Test
    fun `insertar y selectTodas devuelven la fila insertada`() {
        val database = crearBaseDeDatosEnMemoria()

        database.tareaQueries.insertar(id = "1", titulo = "Comprar leche", completada = false)

        val filas = database.tareaQueries.selectTodas().executeAsList()
        assertEquals(listOf(Tarea(id = "1", titulo = "Comprar leche", completada = false)), filas)
    }
}
```

```bash
# Gradle ejecuta el test real contra SQLite vía JdbcSqliteDriver
./gradlew :shared:jvmTest --tests "com.academia.kmp.TareaQueriesTest"
```

> **Trampa común:** Olvidar registrar el `Tarea.Adapter(...)` al instanciar `Database(driver, ...)` cuando declaraste una columna con `INTEGER AS Boolean` en el archivo `.sq`, lo que provoca error de compilación o falta de adaptador al construir la base de datos.

#### Ejercicio verificable 1
Avanzado. Si cambias el nombre de una columna en `Tarea.sq` pero olvidas actualizar una consulta `SELECT` en otro archivo `.sq`, ¿en qué momento detecta SQLDelight el error?

<details>
<summary>Ver solución comentada</summary>

En tiempo de compilación (al ejecutar la tarea de generación de código de SQLDelight en Gradle), antes de empaquetar ni ejecutar la app.

</details>

**Respuesta esperada:** En tiempo de compilación

</details>

### Tema 2: Drivers por plataforma · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- declarar una función `expect fun crearDriver(): SqlDriver` en `commonMain`;
- implementar `actual fun crearDriver()` con `AndroidSqliteDriver` en `androidMain` y `NativeSqliteDriver` en `iosMain`;
- comprobar que las mismas consultas generadas en `commonMain` producen resultados idénticos bajo drivers independientes.

**Conceptos clave:** `SqlDriver`, `AndroidSqliteDriver`, `NativeSqliteDriver`, `JdbcSqliteDriver`

**Problema real:** Android accede a SQLite mediante el SDK de `android.database.sqlite` (que exige un `Context`), mientras que iOS enlaza la librería C nativa de SQLite usando SQLiter sin `Context` alguno.

**Modelo mental:** Las queries generadas por SQLDelight son partituras musicales únicas escritas en `commonMain`; el `SqlDriver` es el instrumento físico de cada plataforma (`AndroidSqliteDriver` en Android, `NativeSqliteDriver` en iOS, `JdbcSqliteDriver` en pruebas JVM) que ejecuta exactamente las mismas notas contra el motor SQLite local.

#### Conceptos clave
- **`SqlDriver`:** Interfaz multiplataforma de SQLDelight que abstrae la apertura de conexiones, cursores y ejecución de sentencias SQL sobre cada motor nativo.
- **`NativeSqliteDriver`:** Implementación de `SqlDriver` para targets Apple/Native que abre y gestiona archivos `.db` directamente mediante SQLite nativo.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  A["queries compartidas (commonMain)"] --> B["AndroidSqliteDriver (androidMain)"]
  A --> C["NativeSqliteDriver (iosMain)"]
  B --> D[mismo resultado]
  C --> D
```

1. **Consultas compiladas en `commonMain`:** Las queries generadas por SQLDelight no hablan con ninguna API de plataforma; solo dependen de la interfaz común `SqlDriver`.
2. **Adaptación física por plataforma:** Mediante `expect`/`actual` (o inyección), `androidMain` proporciona `AndroidSqliteDriver` (conectado a `android.database.sqlite` y `Context`) mientras `iosMain` proporciona `NativeSqliteDriver` (enlazado a la librería SQLite nativa vía SQLiter).
3. **Ejecución equivalente en todos los targets:** Ambos drivers traducen las mismas sentencias parametrizadas sobre el motor SQLite local y devuelven exactamente los mismos registros tipados a la capa compartida.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p aurora-kmp/shared/src/commonMain/kotlin/com/academia/kmp
mkdir -p aurora-kmp/shared/src/androidMain/kotlin/com/academia/kmp
mkdir -p aurora-kmp/shared/src/iosMain/kotlin/com/academia/kmp
cd aurora-kmp
```

```kotlin
// shared/src/commonMain/kotlin/com/academia/kmp/Driver.kt
package com.academia.kmp

import app.cash.sqldelight.db.SqlDriver

expect fun crearDriver(): SqlDriver
```

```kotlin
// shared/src/androidMain/kotlin/com/academia/kmp/Driver.android.kt
package com.academia.kmp

import android.content.Context
import app.cash.sqldelight.db.SqlDriver
import app.cash.sqldelight.driver.android.AndroidSqliteDriver

actual fun crearDriver(): SqlDriver = AndroidSqliteDriver(Database.Schema, appContext, "app.db")
```

```kotlin
// shared/src/iosMain/kotlin/com/academia/kmp/Driver.ios.kt
package com.academia.kmp

import app.cash.sqldelight.db.SqlDriver
import app.cash.sqldelight.driver.native.NativeSqliteDriver

actual fun crearDriver(): SqlDriver = NativeSqliteDriver(Database.Schema, "app.db")
```

```kotlin
// shared/src/jvmTest/kotlin/com/academia/kmp/DriverIndependenciaTest.kt
package com.academia.kmp

import app.cash.sqldelight.driver.jdbc.sqlite.JdbcSqliteDriver
import kotlin.test.Test
import kotlin.test.assertEquals

class DriverIndependenciaTest {

    // adaptadorBooleano: el ColumnAdapter<Boolean, Long> definido en TareaQueriesTest.kt (Tema 1),
    // visible aquí sin import porque ambos archivos viven en el mismo paquete com.academia.kmp
    private fun ejecutarQueriesCompartidas(): List<Tarea> {
        val driver = JdbcSqliteDriver(JdbcSqliteDriver.IN_MEMORY)
        Database.Schema.create(driver)
        val database = Database(driver, Tarea.Adapter(completadaAdapter = adaptadorBooleano))
        database.tareaQueries.insertar(id = "1", titulo = "Comprar leche", completada = false)
        return database.tareaQueries.selectTodas().executeAsList()
    }

    @Test
    fun `mismas queries producen el mismo resultado en instancias de driver distintas`() {
        val resultadoInstanciaA = ejecutarQueriesCompartidas()
        val resultadoInstanciaB = ejecutarQueriesCompartidas()

        assertEquals(resultadoInstanciaA, resultadoInstanciaB)
    }
}
```

> **Trampa común:** Abrir múltiples instancias de `NativeSqliteDriver` o `AndroidSqliteDriver` apuntando al mismo archivo `"app.db"` desde diferentes repositorios en lugar de compartir un único driver/instancia `Database` vía Koin `single`, causando bloqueos `SQLITE_BUSY` bajo escrituras concurrentes.

#### Ejercicio verificable 2
Avanzado. ¿Qué driver de SQLDelight utilizas en `iosMain` para implementar `actual fun crearDriver(): SqlDriver` sin requerir `Context`?

<details>
<summary>Ver solución comentada</summary>

`NativeSqliteDriver(Database.Schema, "app.db")`, que opera directamente sobre el motor SQLite nativo en Kotlin/Native.

</details>

**Respuesta esperada:** NativeSqliteDriver

</details>

### Tema 3: Migraciones de esquema · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- redactar archivos de migración numerados (`2.sqm`) en la carpeta `migrations` de SQLDelight;
- evolucionar tablas existentes añadiendo columnas con valores por defecto sin destruir datos de usuarios previos;
- verificar la transición `Database.Schema.migrate(driver, oldVersion, newVersion)` en pruebas automatizadas contra SQLite real.

**Conceptos clave:** `archivo .sqm`, `ALTER TABLE`, `Database.Schema.migrate`, `compatibilidad hacia atrás`

**Problema real:** Lanzaste la v1 de la app con la tabla `Tarea`; en la v2 agregas la columna `prioridad`. Si solo editas `Tarea.sq` sin crear `2.sqm`, los usuarios que actualizan desde v1 pierden sus datos o sufren un crash al consultar una columna que no existe en su archivo `.db`.

**Modelo mental:** El archivo `.sq` describe la fotografía actual del esquema para instalaciones nuevas (`Schema.create`), mientras que cada `.sqm` (`2.sqm`, `3.sqm`...) es un peldaño de escalera secuencial que lleva a cualquier base instalada en una versión antigua hasta la versión actual conservando intactas sus filas.

#### Conceptos clave
- **archivo `.sqm`:** Archivo de migración de SQLDelight nombrado `<version>.sqm` que contiene las sentencias SQL necesarias para pasar de la versión `N-1` a la `N`.
- **`Database.Schema.migrate`:** Método generado por SQLDelight que ejecuta ordenadamente todas las migraciones `.sqm` entre `oldVersion` y `newVersion`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
┌── esquema v1: Tarea(id, titulo, completada) ──┐
│  datos existentes del usuario                    │
└────────────────┬──────────────────────────┘
                  │ 2.sqm: ALTER TABLE ADD COLUMN prioridad
                  ▼
┌── esquema v2: Tarea(id, titulo, completada, prioridad) ──┐
│  MISMOS datos existentes + columna nueva con default        │
└────────────────────────────────────────────────────┘
```

```bash
mkdir -p aurora-kmp/shared/src/commonMain/sqldelight/com/academia/kmp/migrations
cd aurora-kmp
```

```sql
-- shared/src/commonMain/sqldelight/com/academia/kmp/migrations/2.sqm
ALTER TABLE Tarea ADD COLUMN prioridad INTEGER NOT NULL DEFAULT 0;
```

```kotlin
// shared/src/jvmTest/kotlin/com/academia/kmp/MigracionTest.kt
package com.academia.kmp

import app.cash.sqldelight.driver.jdbc.sqlite.JdbcSqliteDriver
import kotlin.test.Test
import kotlin.test.assertEquals

class MigracionTest {

    @Test
    fun `migrar de v1 a v2 preserva los datos existentes`() {
        val driver = JdbcSqliteDriver(JdbcSqliteDriver.IN_MEMORY)

        // crea el esquema en versión 1 a mano (sin la columna prioridad)
        driver.execute(null, "CREATE TABLE Tarea (id TEXT NOT NULL PRIMARY KEY, titulo TEXT NOT NULL, completada INTEGER NOT NULL DEFAULT 0)", 0)
        driver.execute(null, "INSERT INTO Tarea VALUES ('1', 'Comprar leche', 0)", 0)
        driver.execute(null, "INSERT INTO Tarea VALUES ('2', 'Pagar factura', 0)", 0)

        // aplica las migraciones pendientes de la 1 a la 2 (ejecuta 2.sqm)
        Database.Schema.migrate(driver, oldVersion = 1, newVersion = 2)
        // adaptadorBooleano: el ColumnAdapter<Boolean, Long> definido en TareaQueriesTest.kt (Tema 1)
        val database = Database(driver, Tarea.Adapter(completadaAdapter = adaptadorBooleano))

        val filas = database.tareaQueries.selectTodas().executeAsList()
        assertEquals(
            listOf(
                Tarea(id = "1", titulo = "Comprar leche", completada = false, prioridad = 0),
                Tarea(id = "2", titulo = "Pagar factura", completada = false, prioridad = 0),
            ),
            filas,
        )
    }
}
```

```bash
# Gradle ejecuta la migración real contra SQLite en memoria
./gradlew :shared:jvmTest --tests "com.academia.kmp.MigracionTest"
```

```sql
ALTER TABLE Tarea ____ COLUMN fechaLimite TEXT;
```

**Trampa común:** Agregar una columna `NOT NULL` en `ALTER TABLE ... ADD COLUMN` sin especificar cláusula `DEFAULT`, lo que SQLite rechaza inmediatamente cuando la tabla ya contiene filas previas.

#### Ejercicio verificable 3
Avanzado. Completa la sentencia SQL estándar para añadir la columna `fechaLimite TEXT` a la tabla `Tarea` en una migración `.sqm`: `ALTER TABLE Tarea ____ COLUMN fechaLimite TEXT;`

<details>
<summary>Ver solución comentada</summary>

La palabra clave es `ADD` (`ALTER TABLE Tarea ADD COLUMN fechaLimite TEXT;`). Como es anulable (sin `NOT NULL`), SQLite rellena las filas existentes con `NULL`.

</details>

**Respuesta esperada:** ADD

</details>

### Tema 4: Transacciones: atomicidad en operaciones multi-tabla · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- agrupar escrituras dependientes entre múltiples tablas dentro de `database.transaction { }`;
- garantizar atomicidad (*todo o nada*) ante excepciones producidas a mitad de una operación compuesta;
- demostrar con pruebas sobre SQLite en memoria que un `ROLLBACK` revierte también las escrituras previas de la misma transacción.

**Conceptos clave:** `transaction`, `atomicidad`, `COMMIT`, `ROLLBACK`

**Problema real:** Al confirmar un pedido debes insertar la fila en `Tarea` y sumar 1 en `ContadorTareas`; si la app falla o lanza un error entre ambas sentencias sin transacción, la tarea queda guardada pero el contador desincronizado para siempre.

**Modelo mental:** Una transacción en SQLDelight funciona como una caja de seguridad sellada: todas las escrituras dentro de `database.transaction { ... }` se anotan en un borrador temporal; solo si el bloque termina sin excepciones se hace `COMMIT` definitivo, y ante cualquier error SQLite ejecuta `ROLLBACK` dejando la base exactamente como antes de empezar.

#### Conceptos clave
- **atomicidad transaccional:** Propiedad ACID que garantiza que un conjunto de operaciones de base de datos se ejecuta completamente (`COMMIT`) o no deja ningún efecto visible (`ROLLBACK`).
- **`ROLLBACK`:** Reversión automática ejecutada por SQLite cuando el bloque `transaction` sale por excepción antes de completarse.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
┌── transacción { insertar tarea; incrementar contador } ──┐
│  AMBAS escrituras se aplican  ──>  COMMIT (ambas persisten)  │
│  CUALQUIERA falla            ──>  ROLLBACK (ninguna persiste) │
└───────────────────────────────────────────────────┘
```

```bash
mkdir -p aurora-kmp/shared/src/commonMain/sqldelight/com/academia/kmp
cd aurora-kmp
```

```sql
-- shared/src/commonMain/sqldelight/com/academia/kmp/ContadorTareas.sq
CREATE TABLE ContadorTareas (
    total INTEGER NOT NULL
);

INSERT INTO ContadorTareas(total) VALUES (0);

total:
SELECT total FROM ContadorTareas;

incrementar:
UPDATE ContadorTareas SET total = total + 1;
```

```kotlin
// shared/src/commonMain/kotlin/com/academia/kmp/Transacciones.kt
package com.academia.kmp

class FalloSimuladoException(mensaje: String) : Exception(mensaje)

fun insertarTareaConContador(database: Database, id: String, titulo: String, forzarFallo: Boolean = false) {
    database.transaction {
        database.tareaQueries.insertar(id, titulo, false)
        if (forzarFallo) {
            throw FalloSimuladoException("fallo simulado a mitad de la transacción")
        }
        database.contadorQueries.incrementar()
    }
}
```

```kotlin
// shared/src/jvmTest/kotlin/com/academia/kmp/TransaccionesTest.kt
package com.academia.kmp

import app.cash.sqldelight.driver.jdbc.sqlite.JdbcSqliteDriver
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith

class TransaccionesTest {

    // adaptadorBooleano: el ColumnAdapter<Boolean, Long> definido en TareaQueriesTest.kt (Tema 1)
    private fun crearBaseDeDatosEnMemoria(): Database {
        val driver = JdbcSqliteDriver(JdbcSqliteDriver.IN_MEMORY)
        Database.Schema.create(driver)
        return Database(driver, Tarea.Adapter(completadaAdapter = adaptadorBooleano))
    }

    @Test
    fun `transaccion exitosa aplica ambas escrituras`() {
        val database = crearBaseDeDatosEnMemoria()

        insertarTareaConContador(database, "1", "Comprar leche")

        assertEquals(1, database.tareaQueries.selectTodas().executeAsList().size)
        assertEquals(1L, database.contadorQueries.total().executeAsOne())
    }

    @Test
    fun `transaccion fallida revierte AMBAS escrituras, no solo la que fallo`() {
        val database = crearBaseDeDatosEnMemoria()
        insertarTareaConContador(database, "1", "Comprar leche")

        assertFailsWith<FalloSimuladoException> {
            insertarTareaConContador(database, "2", "Pagar factura", forzarFallo = true)
        }

        // la tarea '2' NO quedó guardada: la transacción revirtió la inserción también
        assertEquals(1, database.tareaQueries.selectTodas().executeAsList().size)
        assertEquals(1L, database.contadorQueries.total().executeAsOne())
    }
}
```

```bash
# Gradle ejecuta ambos tests reales contra SQLite en memoria
./gradlew :shared:jvmTest --tests "com.academia.kmp.TransaccionesTest"
```

**Trampa común:** Abrir manualmente transacciones SQL (`BEGIN TRANSACTION`) por fuera o lanzar llamadas `suspend` de red dentro de `database.transaction { }`: `transaction` bloquea la conexión SQLite mientras dura, así que mantenerla abierta esperando HTTP congela otras lecturas y escrituras locales.

#### Ejercicio verificable 4
Avanzado. Si dentro de `database.transaction { ... }` insertas una fila en `Tarea` y la siguiente línea lanza una excepción antes de actualizar `ContadorTareas`, ¿cuántas filas nuevas de `Tarea` quedan persistidas al terminar el bloque?

<details>
<summary>Ver solución comentada</summary>

`0` filas nuevas: SQLDelight hace `ROLLBACK` automático de toda la transacción al capturar la excepción, revirtiendo también la inserción previa.

</details>

**Respuesta esperada:** 0

</details>

### Tema 5: Seguridad multiplataforma: guardar secretos con Keystore y Keychain detrás de una interfaz común · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- definir una interfaz común `AlmacenSecreto` en `commonMain` para guardar, leer y borrar tokens o secretos locales;
- delegar el cifrado y custodia en `AndroidKeystore` (AES-GCM en `androidMain`) y Keychain (`platform.Security` en `iosMain`);
- probar el repositorio de sesión en `commonTest` usando un `AlmacenFalso` en memoria sin hardware seguro.

**Problema real:** Guardar un *refresh token* en `SharedPreferences` o `UserDefaults` sin cifrar deja las credenciales expuestas en copias de respaldo o dispositivos comprometidos, y usar `androidx.security:security-crypto` ya quedó obsoleto en Android moderno.

**Modelo mental:** El código compartido en `commonMain` nunca toca llaves criptográficas ni punteros de `Security.framework`: solo habla con el puerto `AlmacenSecreto`, mientras cada plataforma implementa su propia bóveda respaldada por hardware (`Keystore` en Android y `Keychain` con `kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly` en iOS).

#### Conceptos clave
- **Android Keystore + AES-GCM:** Almacén criptográfico respaldado por hardware (TEE/StrongBox) donde la clave simétrica AES nunca abandona el entorno seguro mientras cifra el valor con autenticación GCM.
- **iOS Keychain (`SecItemAdd` / `kSecAttrAccessible`):** Base de datos cifrada del sistema Apple gestionada mediante `platform.Security` en Kotlin/Native con políticas de accesibilidad por dispositivo.

#### CÓMO FUNCIONA
En `commonMain` declaras `interface AlmacenSecreto { fun guardar(clave: String, valor: String); fun leer(clave: String): String?; fun borrar(clave: String) }`. `androidMain` cifra con `Cipher("AES/GCM/NoPadding")` usando la clave del Keystore; `iosMain` invoca `SecItemAdd` y `SecItemCopyMatching` sobre `platform.Security`; y `commonTest` inyecta un `MutableMap` en memoria.

#### LA ANALOGÍA
**Conceptos clave:** secreto, Android Keystore, AES-GCM, iOS Keychain, `kSecAttrAccessible`, interfaz común, implementación por plataforma.

Una **interfaz común** (`AlmacenSecreto`) dice qué se puede hacer: guardar, leer y borrar un secreto. Cada plataforma lo implementa con su almacén seguro:

| Plataforma | Almacén | Protección |
|---|---|---|
| Android | valor cifrado con AES-GCM usando una clave del **Keystore** | la clave nunca sale del hardware seguro |
| iOS | **Keychain** con `kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly` | cifrado por el sistema, no viaja a otros dispositivos |

El código común (por ejemplo, el repositorio de sesión) recibe la interfaz por constructor. En las pruebas comunes usas una implementación falsa en memoria.

Los **secretos de la app** (claves de API del servidor) no van en el binario: cualquiera puede extraerlos. Esos se quedan en el servidor.

**Analogía:** la interfaz es la palabra «caja fuerte» en el manual; cada sistema operativo trae su propia marca de caja fuerte. El código común solo pide «guarda esto en la caja fuerte». La analogía falla en que ninguna caja protege un secreto que ya viene impreso en el manual (el binario).

**Límite de uso:** un dispositivo con root o jailbreak puede leer más de lo esperado: el almacén seguro reduce el riesgo, no lo elimina. No guardes en el cliente secretos compartidos entre usuarios.

```mermaid
flowchart TB
    C["commonMain: SesionRepository"] --> I["interface AlmacenSecreto"]
    I --> A["androidMain: AES-GCM + Keystore"]
    I --> S["iosMain: Keychain"]
    I --> F["commonTest: AlmacenFalso"]
```

#### Implementación paso a paso

No necesitas dependencias extra: en Android se usa el Android Keystore del sistema y en iOS el Keychain con `platform.Security`. (La librería `androidx.security:security-crypto` y su EncryptedSharedPreferences quedaron obsoletas en 2025; no la uses en código nuevo.) Trabajarás en `shared/src/{commonMain,androidMain,iosMain}`.

```kotlin
// shared/src/commonMain/kotlin/com/academia/kmp/AlmacenSecreto.kt
package com.academia.kmp

interface AlmacenSecreto {
    fun guardar(clave: String, valor: String)
    fun leer(clave: String): String?
    fun borrar(clave: String)
}
```

```kotlin
// shared/src/commonTest/kotlin/com/academia/kmp/AlmacenFalso.kt
package com.academia.kmp

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNull

class AlmacenFalso : AlmacenSecreto {
    private val datos = mutableMapOf<String, String>()
    override fun guardar(clave: String, valor: String) { datos[clave] = valor }
    override fun leer(clave: String): String? = datos[clave]
    override fun borrar(clave: String) { datos.remove(clave) }
}

class AlmacenSecretoTest {
    @Test
    fun `guarda lee y borra el token sin exponer la implementacion nativa`() {
        val almacen: AlmacenSecreto = AlmacenFalso()
        almacen.guardar("refresh_token", "tok-991")
        assertEquals("tok-991", almacen.leer("refresh_token"))
        almacen.borrar("refresh_token")
        assertNull(almacen.leer("refresh_token"))
    }
}
```

```bash
./gradlew :shared:allTests
```

**Trampa común:** Compilar secretos estáticos del servidor (como llaves privadas de APIs de pago) dentro del binario KMP o usar `kSecAttrAccessibleAlways` en Keychain; cualquier secreto embebido en el cliente puede extraerse por ingeniería inversa y `Always` permite lectura incluso con el dispositivo bloqueado.

#### Ejercicio verificable 5
Avanzado. En iOS, ¿qué atributo de Keychain evita que un secreto guardado (como un token de sesión local) se migre o restaure hacia otros dispositivos mediante copias de iCloud?

<details>
<summary>Ver solución comentada</summary>

`kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly`: el sufijo `ThisDeviceOnly` restringe el ítem al dispositivo actual tras el primer desbloqueo después de reiniciar.

</details>

**Respuesta esperada:** kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Esquemas SQLDelight y queries tipadas**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Persistencia compartida con SQLDelight** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Código en `commonMain` intenta importar `java.util.Date` o `Foundation.NSDate` directamente rompiendo la compilación multiplataforma. ¿Cómo se abstrae con `expect`/`actual`?

#### Procedimiento recomendado antes de programar (Persistencia compartida con SQLDelight)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Persistencia compartida con SQLDelight** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Persistencia compartida con SQLDelight** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Persistencia compartida con SQLDelight** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Persistencia compartida con SQLDelight** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Persistencia compartida con SQLDelight** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Persistencia compartida con SQLDelight** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 2](/curso/kotlin-multiplatform/2) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 4](/curso/kotlin-multiplatform/4).
