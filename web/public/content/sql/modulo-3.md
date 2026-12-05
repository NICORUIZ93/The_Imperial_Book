# Módulo 3: Transacciones ACID, aislamiento y locks sin deadlocks

> Protege la integridad financiera y de inventario bajo concurrencia real: entiende cómo funciona MVCC en PostgreSQL, qué evita `REPEATABLE READ` frente a `READ COMMITTED` y cómo implementar colas SQL seguras con `SKIP LOCKED`.

## Aprende construyendo

### Tema 1: MVCC, anomalías concurrentes y niveles de aislamiento · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar cómo MVCC permite que lectores no bloqueen escritores ni viceversa;
- reproducir un *lost update* (lectura-cálculo-escritura) cuando dos peticiones operan a la vez;
- elegir entre actualización atómica, bloqueo pesimista (`FOR UPDATE`) o `REPEATABLE READ`.

> **Problema real:** quedan 1 unidad de producto en stock; dos clientes compran simultáneamente. Ambos servidores leen `stock = 1`, ambos calculan `1 - 1 = 0` en memoria y ambos ejecutan `UPDATE ... SET stock = 0`, vendiendo dos veces la última unidad.

> **Modelo mental:** en `READ COMMITTED`, leer un dato te da una foto del instante de la sentencia `SELECT`, no un candado sobre el futuro. Cuando luego ejecutas `UPDATE`, otro proceso pudo haber cambiado la fila en el milisegundo intermedio.

#### Cómo funciona

```mermaid
sequenceDiagram
  participant A as Sesión A
  participant DB as PostgreSQL
  participant B as Sesión B
  A->>DB: SELECT stock FROM inv (lee 1)
  B->>DB: SELECT stock FROM inv (lee 1)
  A->>DB: UPDATE inv SET stock = 0
  B->>DB: UPDATE inv SET stock = 0 (sobreescribe sin ver el cambio de A!)
```

Bajo **MVCC** en el nivel por defecto `READ COMMITTED`, las sesiones A y B ejecutan `SELECT stock FROM inv` casi al mismo tiempo y ambas reciben la instantánea `stock = 1` sin bloquearse entre sí. Cada aplicación resta `1` en memoria y envía `UPDATE inv SET stock = 0`: la escritura de B sobrescribe la de A sin enterarse del descuento previo, produciendo un **lost update** que vende dos veces la última unidad. Sustituir esa lectura-escritura separada por un `UPDATE ... SET stock = stock - 1 WHERE stock >= 1` atómico o un `SELECT ... FOR UPDATE` elimina la carrera.

#### Glosario del tema
- **MVCC (*Multi-Version Concurrency Control*):** mecanismo que mantiene múltiples versiones de una fila para que las transacciones lean una instantánea consistente sin bloquear escrituras concurrentes.
- **Lost update:** pérdida de una actualización concurrente cuando dos transacciones leen el mismo valor base y una sobrescribe el resultado de la otra.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Reemplaza el patrón vulnerable leer-luego-escribir por un descuento atómico con condición o bloqueo explícito:

```sql
CREATE TABLE IF NOT EXISTS inventario (
  sku TEXT PRIMARY KEY,
  stock INT NOT NULL CHECK (stock >= 0)
);
INSERT INTO inventario VALUES ('SKU-100', 1) ON CONFLICT DO NOTHING;

-- Patrón seguro sin carrera: evalúa y descuenta en una sola sentencia atómica
UPDATE inventario
SET stock = stock - 1
WHERE sku = 'SKU-100' AND stock >= 1
RETURNING sku, stock;
```

Si la operación involucra lógica entre varias tablas, usa `SELECT ... FOR UPDATE` dentro de una transacción explícita `BEGIN ... COMMIT`.

> **Trampa común:** confiar en transacciones `@Transactional` por defecto (`READ COMMITTED`) creyendo que bloquean lecturas ajenas automáticamente; en `READ COMMITTED`, un `SELECT` normal nunca adquiere lock de fila si no incluye `FOR UPDATE` o actualización condicional atómica.

#### Ejercicio verificable 1
¿Qué cláusula en una sentencia `SELECT` dentro de una transacción adquiere un bloqueo exclusivo sobre las filas devueltas hasta el `COMMIT` o `ROLLBACK`?

**Respuesta esperada:** FOR UPDATE|SELECT FOR UPDATE
</details>

### Tema 2: Colas de trabajo seguras en SQL (`FOR UPDATE SKIP LOCKED`) y prevención de deadlocks · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- implementar workers concurrentes sobre PostgreSQL sin procesar dos veces la misma tarea;
- evitar contención masiva mediante `FOR UPDATE SKIP LOCKED`;
- prevenir *deadlocks* garantizando un orden determinista de bloqueo sobre múltiples filas.

> **Problema real:** tienes 5 réplicas de un worker leyendo tareas pendientes de una tabla; si todas ejecutan `SELECT ... FOR UPDATE LIMIT 10`, los 4 workers restantes se quedan bloqueados esperando a que el primero termine, convirtiendo tu procesamiento paralelo en secuencial.

> **Modelo mental:** `FOR UPDATE` hace fila detrás del cajero ocupado; `SKIP LOCKED` hace que el trabajador salte las tareas que ya están siendo atendidas por un compañero y tome la siguiente libre al instante.

#### Cómo funciona

```mermaid
flowchart LR
  W1["Worker 1"] -->|"SELECT ... FOR UPDATE SKIP LOCKED LIMIT 1"| T1["Toma Tarea #1 (bloqueada)"]
  W2["Worker 2 (simultáneo)"] -->|"Salta #1 sin esperar"| T2["Toma Tarea #2 al instante"]
```

Mientras `Worker 1` ejecuta `SELECT ... FOR UPDATE SKIP LOCKED LIMIT 1` sobre la tabla de cola, adquiere un bloqueo exclusivo de fila sobre la `Tarea #1` para procesarla sin duplicados. Si `Worker 2` llega al mismo instante, la cláusula `SKIP LOCKED` le instruye ignorar cualquier fila ya bloqueada por otra transacción y reclamar de inmediato la `Tarea #2`. Así logras paralelismo real entre réplicas en lugar de formar una fila secuencial de espera por locks, y ordenando siempre por `id` evitas los *deadlocks* (`40P01`) al reclamar lotes.

#### Glosario del tema
- **`SKIP LOCKED`:** modificador de bloqueo de fila que omite filas bloqueadas por otras transacciones activas en vez de esperar.
- **Deadlock:** ciclo de espera mutua (A espera por B mientras B espera por A) que PostgreSQL detecta y aborta eligiendo una víctima con error `40P01`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Implementa un patrón limpio de reclamo y completado atómico de trabajos pendientes:

```sql
CREATE TABLE IF NOT EXISTS cola_trabajos (
  id BIGSERIAL PRIMARY KEY,
  payload JSONB NOT NULL,
  estado TEXT NOT NULL DEFAULT 'PENDIENTE'
);

-- Un worker reclama hasta 5 trabajos libres sin bloquearse con otros workers:
WITH elegidos AS (
  SELECT id
  FROM cola_trabajos
  WHERE estado = 'PENDIENTE'
  ORDER BY id
  FOR UPDATE SKIP LOCKED
  LIMIT 5
)
UPDATE cola_trabajos c
SET estado = 'PROCESANDO'
FROM elegidos
WHERE c.id = elegidos.id
RETURNING c.*;
```

> **Trampa común:** actualizar lotes de filas en orden aleatorio dentro de transacciones multi-fila (`id=5` luego `id=2` en un hilo, `id=2` luego `id=5` en otro); ordena siempre los IDs (`ORDER BY id`) antes de bloquear múltiples registros para volver imposible el deadlock.

#### Ejercicio verificable 2
¿Qué combinación de cláusulas SQL permite que múltiples workers reclamen tareas libres en paralelo sin esperar locks ni tomar la misma fila?

**Respuesta esperada:** FOR UPDATE SKIP LOCKED|SKIP LOCKED
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Abre dos terminales `psql` simultáneas contra la tabla `cola_trabajos` (con al menos 4 filas pendientes), ejecuta la transacción `BEGIN; ... FOR UPDATE SKIP LOCKED LIMIT 1;` en ambas antes del `COMMIT` y comprueba que cada sesión reclama un `id` distinto sin bloquearse.
