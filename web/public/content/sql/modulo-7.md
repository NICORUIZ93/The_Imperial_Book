# Módulo 7: Transacciones, concurrencia, migraciones sin downtime y operación

> **Tu punto de partida real:** Ya diseñas esquemas sólidos, escribes SQL analítico e indexas consultas. En este último módulo cerrarás el recorrido profesional dominando transacciones ACID reales, niveles de aislamiento, bloqueos (`FOR UPDATE` / `SKIP LOCKED`), prevención de *deadlocks*, migraciones seguras en producción (`CONCURRENTLY`), `VACUUM` y copias de respaldo verificadas.

> **De dónde venimos:** En el [Módulo 6: Índices y rendimiento](/curso/sql/6) cerraste *Diagnóstico antes/después con planes de ejecución optimizados e índice parcial activo*. Ahora abres `~/labs/sql/m7` dentro del proyecto **Base de datos de Tienda Aurora** para dar el siguiente paso lógico: **Transacciones, concurrencia, migraciones sin downtime y operación**.

## Aprende construyendo

### Tema 1: Propiedades ACID, niveles de aislamiento y anomalías concurrentes · Experto · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- garantizar operaciones atómicas todo-o-nada usando transacciones (`BEGIN`, `COMMIT`, `ROLLBACK`);
- distinguir lecturas sucias (*Dirty Read*), no repetibles (*Non-Repeatable Read*) y lecturas fantasma (*Phantom Read*);
- elegir entre **`READ COMMITTED`**, **`REPEATABLE READ`** y **`SERIALIZABLE`** en PostgreSQL según el riesgo financiero o de inventario.

> **Antes de seguir:** En `READ COMMITTED` (por defecto en PostgreSQL), dos `SELECT` idénticos dentro de la misma transacción pueden ver valores distintos si otra conexión confirmó un `COMMIT` justo entre ambos.

> **Problema real:** Dos clientes compran simultáneamente el último monitor (`stock = 1`); ambos procesos leen `SELECT stock FROM productos WHERE id = 3` (ven `1`), ambos deciden que hay stock y descuentan `stock = stock - 1` o ponen `stock = 0`, vendiendo dos veces la última unidad real.

> **Modelo mental:** Una transacción envuelve múltiples lecturas y escrituras en un sobre sellado (**ACID**: *Atomicity, Consistency, Isolation, Durability*). Para evitar carreras como doble venta sobre el mismo saldo o stock, no leas primero en un paso suelto y actualices aparte en otro: usa actualización atómica con condición (`UPDATE ... SET stock = stock - 1 WHERE id = 3 AND stock >= 1`) o bloqueo explícito pesimista.

#### Cómo funciona

```mermaid
sequenceDiagram
  Tx1->>DB: BEGIN; UPDATE productos SET stock=stock-1 WHERE id=3 AND stock>=1
  Tx2->>DB: BEGIN; UPDATE productos SET stock=stock-1 WHERE id=3 AND stock>=1 (ESPERA bloqueo fila)
  Tx1->>DB: COMMIT (stock pasa a 0, 1 fila afectada)
  DB-->>Tx2: Desbloquea y re-evalúa WHERE stock>=1 -> 0 filas afectadas (evita sobreventa)
```

1. **Atomicidad:** O se debitan los 100 € de cuenta A y se abonan en cuenta B juntos, o falla todo al instante.
2. **Aislamiento (`READ COMMITTED` vs `REPEATABLE READ`):** En `REPEATABLE READ` ves una fotografía congelada del instante en que empezó la transacción (ideal para reportes contables consistentes).
3. **Actualización condicional atómica:** En `READ COMMITTED`, `UPDATE ... WHERE stock >= cantidad RETURNING stock` serializa el acceso en la propia fila afectada y evita sobreventas sin lógica pesada en app.

#### Glosario del tema
- **ACID:** Conjunto de cuatro garantías transaccionales: **Atomicidad** (todo o nada), **Consistencia** (invariantes intactos), **Aislamiento** (concurrencia segura) y **Durabilidad** (persiste en WAL aunque caiga la luz tras `COMMIT`).
- **Condición de carrera (*Race condition*):** Fallo donde el resultado depende del orden exacto en que dos conexiones paralelas leen y escriben el mismo dato.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Base de datos de Tienda Aurora** · Carpeta `~/labs/sql/m7` · Archivo/entorno `consulta.sql` · Estado previo: arrancas limpio en `~/labs/sql/m7` tras completar la preparación inicial del capítulo · Ejecución: `sqlite3 ~/labs/sql/m7/aurora.db < consulta.sql`.

Implementa descuento atómico anti-sobreventa comprobable y transferencia atómica en SQLite / PostgreSQL:

```sql
CREATE TABLE IF NOT EXISTS cuentas (
  id INT PRIMARY KEY,
  titular TEXT NOT NULL,
  saldo_centavos INT NOT NULL CHECK (saldo_centavos >= 0)
);

INSERT OR IGNORE INTO cuentas VALUES (1, 'Origen', 50000), (2, 'Destino', 10000);

-- Transferencia atómica todo-o-nada verificando saldo suficiente en la misma sentencia
BEGIN;
UPDATE cuentas SET saldo_centavos = saldo_centavos - 15000 WHERE id = 1 AND saldo_centavos >= 15000;
UPDATE cuentas SET saldo_centavos = saldo_centavos + 15000 WHERE id = 2;
COMMIT;

SELECT * FROM cuentas;
```

> **Salida esperada:** `1|Origen|35000` y `2|Destino|25000`. En aplicación real verificas que el primer `UPDATE` afectó `1` fila antes de abonar a `Destino` (si afectó `0`, ejecutas `ROLLBACK`).

> **Trampa común:** Abrir transacciones largas y dejarlas abiertas esperando una llamada HTTP externa de pasarela de pago o input humano. Mientras la transacción siga abierta, retiene bloqueos sobre filas y frena la limpieza interna (`VACUUM`) de toda la base.

> **Si algo falla:**
> - **`database is locked` en SQLite con concurrencia:** Activa **`PRAGMA journal_mode = WAL;`** y `PRAGMA busy_timeout = 5000;` para permitir lectores paralelos sin bloquearse con escritores.

> **Dudas frecuentes:**
> - *¿Qué hace `SERIALIZABLE` en PostgreSQL?* Detecta conflictos de seriación y aborta una de las transacciones con error `40001 (serialization_failure)` para que la app la reintente limpia sin corromper invariantes complejos.

#### Ejercicio verificable 1
En una base de datos con `CHECK (saldo_centavos >= 0)` y condición `WHERE id = 1 AND saldo_centavos >= 15000`, ¿qué garantiza el motor si dos conexiones simultáneas intentan retirar `40000` de una cuenta con `50000`?

**Respuesta esperada:** Solo una logra descontar y la otra falla o afecta 0 filas|evita saldo negativo
</details>

### Tema 2: Bloqueos (`FOR UPDATE`, `SKIP LOCKED`) y prevención de *Deadlocks* · Experto · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- bloquear filas selectivamente para lectura-escritura con `SELECT ... FOR UPDATE`;
- construir colas de trabajos concurrentes sobre PostgreSQL sin contención usando **`SKIP LOCKED`**;
- evitar **deadlocks** (abrazos mortales) ordenando siempre los bloqueos de recursos por su ID ascendente.

> **Antes de seguir:** Un bloqueo de fila (*row lock*) en SQL bloquea escrituras o `FOR UPDATE` paralelos sobre esa misma fila, nunca lecturas `SELECT` normales (gracias a **MVCC**: los lectores no bloquean escritores ni los escritores bloquean lectores).

> **Problema real:** Levantas 5 workers leyendo de una tabla `tareas_pendientes`; todos leen la misma tarea `id = 1`, la ejecutan 5 veces por duplicado o se bloquean esperando uno tras otro hasta morir por deadlock (`Tx1 bloqueó cuenta A y pide B; Tx2 bloqueó B y pide A`).

> **Modelo mental:** **`FOR UPDATE SKIP LOCKED`** es una cola de supermercado inteligente: el cajero 1 toma la primera orden libre y la bloquea; cuando llega el cajero 2 medio milisegundo después, **no se queda parado esperando**, simplemente salta las filas bloqueadas y toma instantáneamente la siguiente tarea disponible (`id = 2`).

#### Cómo funciona

```mermaid
flowchart LR
  Q["SELECT ... FOR UPDATE SKIP LOCKED LIMIT 1"] --> W1["Worker 1 toma y bloquea tarea #1"]
  Q --> W2["Worker 2 salta #1 bloqueada -> toma tarea #2 al instante"]
  Order["Regla anti-deadlock: bloquear siempre min(id) antes que max(id)"] --> Safe["0 ciclos de espera"]
```

1. **Bloqueo exclusivo (`FOR UPDATE`):** Ideal dentro de transacciones cortas cuando necesitas leer, validar en lógica y actualizar sin interferencias.
2. **Cola sin bloqueos (`SKIP LOCKED`):** Convierte PostgreSQL en una cola confiable de baja latencia sin que los workers pisen trabajo ajeno ni esperen bloqueados.
3. **Orden canónico anti-deadlock:** Si transfieres entre cuentas `5` y `12`, bloquea SIEMPRE primero `5` y luego `12` sin importar quién envía a quién.

#### Glosario del tema
- **MVCC (Multi-Version Concurrency Control):** Arquitectura de PostgreSQL donde cada escritor crea una nueva versión de la fila sin impedir que lectores concurrentes sigan leyendo la versión anterior consistente.
- **Deadlock (abrazo mortal):** Espera circular donde Tx A bloquea fila 1 esperando fila 2 y Tx B bloquea fila 2 esperando fila 1; el motor detecta el ciclo tras ~1 s y aborta una de las dos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Base de datos de Tienda Aurora** · Carpeta `~/labs/sql/m7` · Archivo/entorno `consulta.sql` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/sql/m7` · Ejecución: `sqlite3 ~/labs/sql/m7/aurora.db < consulta.sql`.

Observa el patrón exacto de PostgreSQL para tomar 1 tarea sin colisiones (`SKIP LOCKED`) y bloquear cuentas en orden ascendente anti-deadlock:

```sql
-- Patrón de cola concurrente segura en PostgreSQL (1 sola sentencia atómica):
-- BEGIN;
-- WITH siguiente AS (
--   SELECT id
--   FROM outbox_pendientes
--   WHERE estado = 'pendiente'
--   ORDER BY id
--   FOR UPDATE SKIP LOCKED
--   LIMIT 1
-- )
-- UPDATE outbox_pendientes
-- SET estado = 'procesando'
-- FROM siguiente
-- WHERE outbox_pendientes.id = siguiente.id
-- RETURNING outbox_pendientes.*;
-- COMMIT;

-- Regla anti-deadlock aplicable en SQLite y PostgreSQL (procesar pares ordenados por id):
SELECT MIN(12, 5) AS bloquear_primero, MAX(12, 5) AS bloquear_segundo;
```

> **Salida esperada:** Imprime `5 | 12`, asegurando que toda transacción entre el par `(5, 12)` adquiere bloqueos en el mismo orden estricto eliminando la posibilidad matemática de deadlock circular.

> **Trampa común:** Iterar dos listas en orden arbitrario dentro de una transacción ejecutando múltiples `UPDATE`: una petición bloquea los IDs `[20, 5]` y otra concurrente bloquea `[5, 20]`, disparando `deadlock detected` bajo carga en producción.

> **Si algo falla:**
> - **Tu app nunca reintenta `deadlock detected (40P01)` o `serialization_failure (40001)`:** En producción debes envolver transacciones críticas en un pequeño reintento acotado (2–3 intentos con breve espera) por si el motor aborta una para romper una colisión.

> **Dudas frecuentes:**
> - *¿`SKIP LOCKED` funciona en SQLite?* SQLite usa bloqueo de escritor único en modo WAL (solo un escritor confirma cambios a la vez), así que un `BEGIN IMMEDIATE` seguido de `UPDATE ... WHERE id = (SELECT id ... LIMIT 1) RETURNING *` logra exclusividad equivalente.

#### Ejercicio verificable 2
En PostgreSQL, ¿qué modificador añadido después de `FOR UPDATE` hace que otros workers concurrentes ignoren las filas actualmente bloqueadas en vez de quedarse esperando?

**Respuesta esperada:** SKIP LOCKED
</details>

### Tema 3: Migraciones cero-downtime, `VACUUM` y backups verificados · Experto · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- crear índices en producción sin congelar escrituras usando **`CREATE INDEX CONCURRENTLY`**;
- aplicar el patrón **Expand-and-Contract** al renombrar columnas o cambiar restricciones sin tumbar la app durante el despliegue;
- entender el rol de **`VACUUM`** en MVCC y verificar respaldos reales restaurándolos con `pg_dump` / `pg_restore`.

> **Antes de seguir:** En producción una migración DDL (`ALTER TABLE`, `CREATE INDEX`) puede adquirir bloqueos exclusivos de tabla (`ACCESS EXCLUSIVE LOCK`) que dejan colgadas todas las peticiones de tus usuarios hasta terminar.

> **Problema real:** Despliegas una migración con `CREATE INDEX idx_ordenes_email ON ordenes(email);` sobre una tabla con 30 millones de filas; durante 4 minutos PostgreSQL bloquea todas las inserciones y actualizaciones, llenando el pool de conexiones y tirando la aplicación.

> **Modelo mental:** En producción las migraciones ocurren con el coche en marcha:
> - Índices nuevos siempre con **`CREATE INDEX CONCURRENTLY`** (no bloquea escrituras).
> - Renombrar o partir columnas sigue **Expand → Backfill → Switch app → Contract** en despliegues separados para que código viejo y nuevo convivan minutos sin romperse.
> - Y un respaldo `pg_dump` solo existe cuando probaste restaurarlo en una base limpia con `pg_restore`.

#### Cómo funciona

```mermaid
flowchart LR
  E["1. Expand: ADD COLUMN nullable + trigger/doble escritura"] --> B["2. Backfill por lotes + deploys de app"]
  B --> C["3. Validar NOT NULL (NOT VALID -> VALIDATE CONSTRAINT)"]
  C --> D["4. Contract: borrar columna antigua en release posterior"]
```

1. **`CREATE INDEX CONCURRENTLY`:** Construye el índice en dos pasadas sin bloquear lecturas ni escrituras (recuerda ejecutarlo **fuera** de un bloque `BEGIN/COMMIT`).
2. **Validación sin bloqueo (`NOT VALID`):** Añadir `CHECK` o `FOREIGN KEY` como `NOT VALID` toma un instante; luego `ALTER TABLE ... VALIDATE CONSTRAINT` revisa filas históricas sin bloquear escrituras paralelas.
3. **`VACUUM` / Autovacuum y respaldos:** En MVCC las filas borradas/actualizadas dejan tuplas muertas que `AUTOVACUUM` marca como reutilizables; respalda regularmente con `pg_dump -Fc` y ensaya `pg_restore` sobre entorno aislado.

#### Glosario del tema
- **Expand-and-Contract:** Estrategia de migración compatible hacia atrás donde primero se añade la nueva estructura sin eliminar la antigua, se migra la aplicación y solo al final se retira la columna legada.
- **`CREATE INDEX CONCURRENTLY`:** Sintaxis de PostgreSQL para construir un índice sin bloquear operaciones `INSERT`, `UPDATE` o `DELETE` concurrentes.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Base de datos de Tienda Aurora** · Carpeta `~/labs/sql/m7` · Archivo/entorno terminal en `~/labs/sql/m7` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/sql/m7` · Ejecución: `sqlite3 tienda.db ".backup 'tienda_respaldo.db'"`.

Revisa la secuencia segura de comandos PostgreSQL para migración sin bloqueo y respaldo/restauración verificada en formato binario (`-Fc`):

```bash
# 1. Crear índice en vivo en PostgreSQL (fuera de transacción explícita):
# psql "$DATABASE_URL" -c "CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_ordenes_email ON ordenes (email);"

# 2. Respaldo comprimido portable y restauración verificada en base de prueba:
# pg_dump -Fc --no-owner --no-privileges -f backup_tienda.dump tienda
# createdb tienda_restore_test
# pg_restore -d tienda_restore_test --clean --if-exists backup_tienda.dump

# En SQLite local, respaldo atómico seguro (incluso con escritores activos en WAL):
sqlite3 tienda.db ".backup 'tienda_respaldo.db'"
sqlite3 tienda_respaldo.db "PRAGMA integrity_check;"
```

> **Salida esperada:** `PRAGMA integrity_check;` imprime **`ok`** confirmando que la copia restaurable está íntegra sin corrupción física ni bloques truncados.

> **Trampa común:** Copiar archivos `.db` de SQLite con un simple `cp tienda.db copia.db` mientras hay escritores en modo WAL (dejando atrás `.db-wal`/`.db-shm` y corrompiendo la copia), o ejecutar migraciones `ALTER TABLE ADD COLUMN ... DEFAULT` / `CHECK` en PostgreSQL sin fijar `SET lock_timeout = '2s';`: si una consulta larga bloquea el `ALTER`, el propio `ALTER` queda esperando y bloquea detrás todo el tráfico nuevo de la aplicación.

> **Si algo falla:**
> - **`CREATE INDEX CONCURRENTLY cannot run inside a transaction block`:** Tu herramienta de migración envuelve cada script en `BEGIN...COMMIT` automáticamente; desactiva la transacción para ese archivo (`-- no-transaction`) al correr `CONCURRENTLY`.

> **Dudas frecuentes:**
> - *¿Con qué frecuencia hay que correr `VACUUM` a mano en PostgreSQL?* Normalmente **Autovacuum** lo hace solo; solo intervienes afinando umbrales (`autovacuum_vacuum_scale_factor`) en tablas enormes con millones de actualizaciones diarias para evitar *table bloat* y *transaction ID wraparound*.

#### Ejercicio verificable 3
Si vas a crear un índice grande sobre una tabla con tráfico intenso en producción usando PostgreSQL, ¿qué palabra clave añadida a `CREATE INDEX` evita bloquear las escrituras `INSERT`/`UPDATE`/`DELETE` durante la construcción?

**Respuesta esperada:** CONCURRENTLY
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra el libro completo de SQL de cero a experto ejecutando un simulacro completo sobre `tienda.db`:
1. Activa `PRAGMA journal_mode = WAL;` y ejecuta una transferencia atómica con `BEGIN; ... COMMIT;`.
2. Toma un respaldo limpio mediante `sqlite3 tienda.db ".backup 'tienda_respaldo.db'"`.
3. Verifica la integridad física y lógica de la copia restaurada con `PRAGMA integrity_check;` y `PRAGMA foreign_key_check;`.

> **Hacia dónde vamos:** ¡Ruta completada de cero a experto! Con *Esquema concurrente libre de sobreventas, estrategia expand-and-contract y backup restaurable* cierras el proyecto integral **Base de datos de Tienda Aurora** en `~/labs/sql`, listo para demostrarlo con pruebas reproducibles y portafolio profesional.
