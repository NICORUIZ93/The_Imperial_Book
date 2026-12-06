# Módulo 9: Transacciones ACID, concurrencia, niveles de aislamiento y deadlocks

> **De dónde venimos:** En el [Módulo 8: Índices y EXPLAIN](/curso/sql/8) dejaste listo en `~/labs/sql/tienda-aurora`: *Índices estratégicos en aurora.db verificados antes y después con EXPLAIN QUERY PLAN*. Seguimos trabajando dentro de **la misma carpeta `~/labs/sql/tienda-aurora`** de **Base de datos Tienda Aurora (aurora.db)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Transacciones ACID, concurrencia, niveles de aislamiento y deadlocks**.

## Aprende construyendo

### Tema 1: Propiedades ACID y transacciones atómicas (BEGIN / COMMIT / ROLLBACK) · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- abrir con `begin transaction;`: Agrupa múltiples escrituras en una unidad indivisible
- condicionar el descuento de stock con `where sku = ... and stock >= cantidad`: Impide vender stock negativo incluso bajo concurrencia
- confirmar con `commit;` o deshacer con `rollback;`: Verifica el estado final en `aurora.db`

> **Antes de empezar:** Comprar un producto implica al menos 3 escrituras: crear el pedido, insertar los ítems y restar stock. Si falla la luz en el paso 3, no puede quedar el pedido cobrado sin restar stock.

> **Problema real:** Sin transacción explícita, cada sentencia se guarda sola (*autocommit*) dejando la tienda descuadrada ante cualquier error intermedio.

> **Modelo mental:** ACID significa: **A**tomicidad (todo o nada), **C**onsistencia (las reglas `CHECK`/`FK` siempre se cumplen), **I**solation (dos compras simultáneas no se pisan) y **D**urability (tras `COMMIT`, sobrevive a un apagón).

#### Cómo funciona

```mermaid
flowchart LR
  B["BEGIN TRANSACTION"] --> U["UPDATE productos SET stock = stock - 1"]
  U --> I["INSERT pedidos + items"]
  I -->|"Todo OK"| C["COMMIT"]
  I -->|"Fallo"| R["ROLLBACK (vuelve al estado previo)"]
```

1. **Abrir con `BEGIN TRANSACTION;`:** Agrupa múltiples escrituras en una unidad indivisible.
2. **Condicionar el descuento de stock con `WHERE sku = ... AND stock >= cantidad`:** Impide vender stock negativo incluso bajo concurrencia.
3. **Confirmar con `COMMIT;` o deshacer con `ROLLBACK;`:** Verifica el estado final en `aurora.db`.

#### Glosario del tema
- **ACID:** Acrónimo de Atomicidad, Consistencia, Aislamiento y Durabilidad en transacciones relacionales.
- **`ROLLBACK`:** Deshace todos los cambios realizados desde `BEGIN` dejando la BD intacta.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Base de datos Tienda Aurora (aurora.db)** · Carpeta única `~/labs/sql/tienda-aurora` · Archivo que creas o editas ahora: `28_transaccion_compra.sql` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/sql/tienda-aurora`: `aurora.db`, `14_datos_pedidos.sql` · Comando para probarlo: `sqlite3 -header -column aurora.db < 28_transaccion_compra.sql`.

Asegúrate de estar dentro de `~/labs/sql/tienda-aurora` y crea o actualiza `28_transaccion_compra.sql`:

```sql
PRAGMA foreign_keys = ON;
BEGIN TRANSACTION;

UPDATE productos
SET stock = stock - 1
WHERE sku = 'CAF-001' AND stock >= 1;

INSERT INTO pedidos (cliente_id, estado, creado_en) VALUES (3, 'PAGADO', '2026-03-01');
INSERT INTO items_pedido (pedido_id, producto_id, cantidad, precio_unitario_centavos)
VALUES (last_insert_rowid(), 1, 1, 1490);

COMMIT;
SELECT sku, stock FROM productos WHERE sku = 'CAF-001';
```

Ejecuta en tu terminal dentro de `~/labs/sql/tienda-aurora`:

```bash
sqlite3 -header -column aurora.db < 28_transaccion_compra.sql
```

Sofía acaba de hacer su primera compra atómica: si algo hubiera fallado, ni el stock se habría restado ni el pedido habría quedado a medias.

> **Salida esperada:**
> ```text
> sku      stock
> CAF-001  39
> ```

> **Trampa común:** Leer `stock` en la aplicación (`SELECT stock`), comprobar `if (stock >= 1)` en Java/JS y luego hacer `UPDATE SET stock = 39`: si dos usuarios compran el último artículo a la vez, ambos leen `1` y venden dos unidades de una sola existente (*Lost Update*).

> **Si algo falla:**
> - **Bloqueo en SQLite bajo concurrencia:** Activa modo WAL (`PRAGMA journal_mode = WAL;`) para permitir lectores simultáneos mientras hay un escritor.

> **Dudas frecuentes:**
> - *¿Cómo evito Lost Update en PostgreSQL?* Con `UPDATE ... WHERE stock >= $1 RETURNING stock` (actualización atómica) o `SELECT ... FOR UPDATE`.

#### Ejercicio verificable 1
¿Por qué `UPDATE productos SET stock = stock - 1 WHERE sku = "CAF-001" AND stock >= 1` evita sobreventa concurrente mejor que leer el stock primero en código?

**Respuesta esperada:** Porque la comprobación y el descuento ocurren de forma atómica bajo bloqueo de fila en el motor SQL, evitando condiciones de carrera (Lost Update)

</details>

### Tema 2: Niveles de aislamiento (Read Committed, Repeatable Read, Serializable) y MVCC · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- conocer el defecto de postgresql (`read committed`): Nunca ves datos sin `COMMIT` (*Dirty Reads*), pero cada `SELECT` ve nuevos commits recientes
- usar `repeatable read` para reportes contables consistentes: Toda la transacción lee la misma instantánea de tiempo
- activar `pragma journal_mode = wal;` en `aurora.db`: Mejora drásticamente lecturas concurrentes en SQLite

> **Antes de empezar:** ¿Qué ve una transacción A mientras la transacción B todavía no ha hecho `COMMIT`? Eso lo define el nivel de aislamiento.

> **Problema real:** Dos reportes financieros corren a la vez que entran pagos y arrojan totales distintos en la misma transacción por lecturas no repetibles.

> **Modelo mental:** **MVCC** (usado por PostgreSQL y SQLite WAL) saca una «fotografía» instantánea de las filas para que las lecturas no bloqueen a las escrituras ni viceversa.

#### Cómo funciona

```mermaid
flowchart LR
  RC["Read Committed (defecto PostgreSQL)"] --> RR["Repeatable Read (snapshot fijo)"] --> SER["Serializable (aislamiento total)"]
```

1. **Conocer el defecto de PostgreSQL (`READ COMMITTED`):** Nunca ves datos sin `COMMIT` (*Dirty Reads*), pero cada `SELECT` ve nuevos commits recientes.
2. **Usar `REPEATABLE READ` para reportes contables consistentes:** Toda la transacción lee la misma instantánea de tiempo.
3. **Activar `PRAGMA journal_mode = WAL;` en `aurora.db`:** Mejora drásticamente lecturas concurrentes en SQLite.

#### Glosario del tema
- **MVCC:** Control de concurrencia multiversión que mantiene versiones de filas para que lectores y escritores no se bloqueen mutuamente.
- **Dirty Read:** Leer datos modificados por otra transacción que todavía no hizo `COMMIT` (y podría hacer `ROLLBACK`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Base de datos Tienda Aurora (aurora.db)** · Carpeta única `~/labs/sql/tienda-aurora` · Archivo que creas o editas ahora: `29_wal_y_aislamiento.sql` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/sql/tienda-aurora`: `aurora.db` · Comando para probarlo: `sqlite3 aurora.db < 29_wal_y_aislamiento.sql`.

Asegúrate de estar dentro de `~/labs/sql/tienda-aurora` y crea o actualiza `29_wal_y_aislamiento.sql`:

```sql
PRAGMA journal_mode = WAL;
PRAGMA busy_timeout = 5000;
PRAGMA journal_mode;
```

Ejecuta en tu terminal dentro de `~/labs/sql/tienda-aurora`:

```bash
sqlite3 aurora.db < 29_wal_y_aislamiento.sql
```

Activar `WAL` + `busy_timeout = 5000` es la configuración de oro para cualquier aplicación real que use SQLite en producción.

> **Salida esperada:**
> ```text
> wal
> ```

> **Trampa común:** Usar `SERIALIZABLE` globalmente sin preparar la aplicación para reintentar errores de serialización (`SQLSTATE 40001`).

> **Si algo falla:**
> - **Error `database is locked` en SQLite:** Casi siempre se resuelve activando `journal_mode = WAL` y un `busy_timeout` razonable.

> **Dudas frecuentes:**
> - *¿Qué es un `SAVEPOINT`?* Un punto de guardado intermedio dentro de una transacción (`ROLLBACK TO sp1`) que deshace solo una parte sin cancelar toda la transacción.

#### Ejercicio verificable 2
¿Qué ventaja aporta MVCC (o el modo WAL en SQLite) cuando hay muchas consultas de lectura al mismo tiempo que escrituras?

**Respuesta esperada:** Permite que los lectores lean una instantánea consistente sin bloquearse con los escritores

</details>

### Tema 3: Bloqueos pesimistas (FOR UPDATE), optimistas (version) y prevención de deadlocks · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- ordenar filas por clave primaria antes de actualizar en lote: Rompe matemáticamente la espera circular que causa deadlocks
- conocer bloqueo optimista con columna `version`: `UPDATE ... SET ..., version = version + 1 WHERE id = ? AND version = ?`
- mantener las transacciones lo más cortas posible: Nunca incluyas llamadas HTTP ni envíos de correo dentro de `BEGIN...COMMIT`

> **Antes de empezar:** Si la transacción A bloquea el producto 1 y espera el producto 2, mientras la transacción B bloquea el producto 2 y espera el producto 1, ambas se congelan eternamente (*Deadlock*).

> **Problema real:** Un carrito con 2 productos genera deadlocks aleatorios en horas pico porque cada usuario los agregó en distinto orden.

> **Modelo mental:** La regla de oro anti-deadlock es trivial y infalible: **ordena siempre los IDs** (ej. `ORDER BY producto_id ASC`) antes de bloquear o actualizar varias filas en una transacción.

#### Cómo funciona

```mermaid
flowchart LR
  T1["Tx 1 actualiza SKU 1 -> luego SKU 2"] --> OK["Cero Deadlocks"]
  T2["Tx 2 actualiza SKU 1 -> luego SKU 2"] --> OK
```

1. **Ordenar filas por clave primaria antes de actualizar en lote:** Rompe matemáticamente la espera circular que causa deadlocks.
2. **Conocer bloqueo optimista con columna `version`:** `UPDATE ... SET ..., version = version + 1 WHERE id = ? AND version = ?`.
3. **Mantener las transacciones lo más cortas posible:** Nunca incluyas llamadas HTTP ni envíos de correo dentro de `BEGIN...COMMIT`.

#### Glosario del tema
- **Deadlock:** Bloqueo mutuo circular entre dos transacciones que esperan recursos retenidos por la otra.
- **Bloqueo optimista:** Detecta conflictos al escribir verificando que `version` no cambió desde que se leyó el registro.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Base de datos Tienda Aurora (aurora.db)** · Carpeta única `~/labs/sql/tienda-aurora` · Archivo que creas o editas ahora: `30_savepoint_y_version.sql` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/sql/tienda-aurora`: `aurora.db` · Comando para probarlo: `sqlite3 -header -column aurora.db < 30_savepoint_y_version.sql`.

Asegúrate de estar dentro de `~/labs/sql/tienda-aurora` y crea o actualiza `30_savepoint_y_version.sql`:

```sql
BEGIN TRANSACTION;
SAVEPOINT antes_ajuste;
UPDATE productos SET stock = stock + 10 WHERE sku = 'TAZ-002';
ROLLBACK TO antes_ajuste;
RELEASE SAVEPOINT antes_ajuste;
COMMIT;

SELECT sku, stock FROM productos WHERE sku = 'TAZ-002';
```

Ejecuta en tu terminal dentro de `~/labs/sql/tienda-aurora`:

```bash
sqlite3 -header -column aurora.db < 30_savepoint_y_version.sql
```

El ajuste dentro de `SAVEPOINT` se revirtió limpiamente manteniendo la transacción sana y el stock de `TAZ-002` intacto en `15`.

> **Salida esperada:**
> ```text
> sku      stock
> TAZ-002  15
> ```

> **Trampa común:** Retener una transacción abierta esperando a que un usuario confirme un formulario en pantalla.

> **Si algo falla:**
> - **En PostgreSQL para colas de trabajo:** `SELECT ... FOR UPDATE SKIP LOCKED` permite a varios workers tomar tareas distintas sin bloquearse.

> **Dudas frecuentes:**
> - *¿Bloqueo optimista o pesimista?* Optimista cuando los conflictos son raros (editar perfil); pesimista (`FOR UPDATE`) o `UPDATE` atómico en alta contención (últimas 5 entradas de un concierto).

#### Ejercicio verificable 3
¿Qué práctica sencilla impide que dos transacciones que actualizan múltiples productos caigan en un deadlock?

**Respuesta esperada:** Actualizar o bloquear siempre los registros en un orden determinista único (por ejemplo ordenados por id ascendente)

</details>

> **Hacia dónde vamos:** Ya tienes listo *Transacción atómica de compra con control de stock negativo y registro de auditoría en aurora.db* dentro de `~/labs/sql/tienda-aurora`. En el [Módulo 10: Vistas y Triggers](/curso/sql/10) continuaremos sobre estos mismos archivos para avanzar a **Vistas (VIEW), Triggers de auditoría y funciones/procedimientos**.
