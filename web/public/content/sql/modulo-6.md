# Módulo 6: Índices B-Tree, `EXPLAIN ANALYZE` y optimización real

> **Tu punto de partida real:** Ya escribes consultas SQL expresivas y potentes. Ahora abrirás el capó del motor para entender por qué una consulta tarda 4 segundos y otra 0.3 milisegundos, cómo diseñar índices B-Tree compuestos (regla del prefijo izquierdo), leer `EXPLAIN (ANALYZE, BUFFERS)` y escribir predicados *sargables*.

> **De dónde venimos:** En el [Módulo 5: Window Functions](/curso/sql/5) cerraste *Suite analítica con Top-N por grupo, delta diario con LAG y acumulado progresivo*. Ahora abres `~/labs/sql/m6` dentro del proyecto **Base de datos de Tienda Aurora** para dar el siguiente paso lógico: **Índices B-Tree, EXPLAIN ANALYZE y optimización real**.

## Aprende construyendo

### Tema 1: Cómo funciona un índice B-Tree y cuándo empeora escrituras · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar qué diferencia un **Full Table Scan** (*Seq Scan*) de una búsqueda logarítmica en **B-Tree** (`Index Scan`);
- aplicar la **regla del prefijo izquierdo** al diseñar índices compuestos `(colA, colB)`;
- medir el costo real de mantener índices excesivos en `INSERT` / `UPDATE`.

> **Antes de seguir:** Sin índice, buscar un cliente por email obliga al motor a leer la tabla entera desde la fila 1 hasta la última (*O(n)*). Un árbol B-Tree ordena las claves en páginas enlazadas para encontrar cualquier registro en 3–4 saltos (*O(log n)*) incluso con 10 millones de filas.

> **Problema real:** Una tabla de `ordenes` con 5 millones de filas tiene un índice `(estado, cliente_id)`, pero la pantalla de perfil busca `WHERE cliente_id = 42` ignorando `estado`; el índice no sirve para saltar directo y cada petición de usuario lee cientos de megabytes del disco.

> **Modelo mental:** Un índice compuesto `(apellido, nombre)` funciona exactamente como una **guía telefónica ordenada primero por apellido y luego por nombre**: puedes buscar por `apellido` solo, o por `apellido + nombre`, pero si buscas únicamente por `nombre` sin saber el apellido, la ordenación alfabética del libro entero no te sirve para saltar.

#### Cómo funciona

```mermaid
flowchart LR
  Query["WHERE colA = ? AND colB = ?"] --> Index{"Índice (colA, colB)"}
  Index -->|"Usa prefijo colA o (colA, colB)"| Fast["Index Scan (3-4 saltos B-Tree)"]
  Query2["WHERE colB = ? (omite colA)"] --> Slow["Seq Scan / Full Scan (ignora índice)"]
```

1. **Orden de columnas clave:** Coloca primero las columnas de igualdad (`tenant_id = ?`, `estado = ?`) y al final las columnas de rango (`created_at >= ?`) o de ordenación.
2. **Regla del prefijo izquierdo:** Un índice `(a, b, c)` acelera filtros sobre `(a)`, `(a, b)` y `(a, b, c)`, **no** sobre `(b)` o `(c)` solos.
3. **Costo en escritura:** Cada `INSERT`, `UPDATE` de columna indexada o `DELETE` debe actualizar todos los árboles secundarios de esa tabla; nunca indexes todas las columnas por si acaso.

#### Glosario del tema
- **Seq Scan (Sequential Scan):** Lectura lineal completa de todas las páginas de la tabla en disco/caché; rápida en tablas diminutas, fatal en tablas grandes para búsquedas selectivas.
- **Regla del prefijo izquierdo:** Propiedad de los índices B-Tree compuestos por la que solo aprovechan filtros contiguos empezando desde la primera columna declarada.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Base de datos de Tienda Aurora** · Carpeta `~/labs/sql/m6` · Archivo/entorno `consulta.sql` · Estado previo: arrancas limpio en `~/labs/sql/m6` tras completar la preparación inicial del capítulo · Ejecución: `sqlite3 ~/labs/sql/m6/aurora.db < consulta.sql`.

Genera 10 000 filas de prueba en SQLite con CTE recursiva y compara el plan de ejecución antes (`SCAN`) y después (`SEARCH`) de crear el índice B-Tree adecuado:

```sql
CREATE TABLE IF NOT EXISTS logs_eventos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  servicio TEXT NOT NULL,
  creado_en TEXT NOT NULL
);

WITH RECURSIVE seq(n) AS (
  SELECT 1
  UNION ALL
  SELECT n + 1 FROM seq WHERE n < 10000
)
INSERT INTO logs_eventos (servicio, creado_en)
SELECT
  CASE WHEN n % 500 = 0 THEN 'pagos-critico' ELSE 'catalogo' END,
  datetime('2026-01-01', '+' || n || ' seconds')
FROM seq;

EXPLAIN QUERY PLAN
SELECT * FROM logs_eventos WHERE servicio = 'pagos-critico' AND creado_en >= '2026-01-01 01:00:00';

CREATE INDEX IF NOT EXISTS idx_logs_servicio_fecha ON logs_eventos (servicio, creado_en);

EXPLAIN QUERY PLAN
SELECT * FROM logs_eventos WHERE servicio = 'pagos-critico' AND creado_en >= '2026-01-01 01:00:00';
```

> **Salida esperada:** El primer `EXPLAIN QUERY PLAN` imprime `SCAN logs_eventos`; tras crear el índice compuesto, imprime `SEARCH logs_eventos USING INDEX idx_logs_servicio_fecha (servicio=? AND creado_en>?)`.

> **Trampa común:** Crear índice sobre un booleano de bajísima cardinalidad (`activo = true` con 98 % de filas verdaderas) o poner primero la columna de rango `(fecha, servicio)` antes que la de igualdad `(servicio, fecha)`: cuando el filtro devuelve más del ~15 % de la tabla, el optimizador prefiere ignorar el índice y hacer *Seq Scan*.

> **Si algo falla:**
> - **Aun con índice sigue saliendo `SCAN`:** Verifica que la tabla tiene suficientes filas y ejecuta `ANALYZE;` para actualizar las estadísticas del planificador (el motor no usará un índice para leer 3 páginas cuando un `SCAN` secuencial ya basta).

> **Dudas frecuentes:**
> - *¿La `PRIMARY KEY` ya crea un índice automático?* Sí: tanto SQLite como PostgreSQL crean automáticamente un índice único B-Tree para cada `PRIMARY KEY` y cada restricción `UNIQUE`.

#### Ejercicio verificable 1
Si tienes un índice compuesto `(tenant_id, estado, creado_en)`, ¿puede ese índice acelerar eficazmente una consulta que filtra **únicamente** `WHERE creado_en >= '2026-01-01'`?

**Respuesta esperada:** No
</details>

### Tema 2: Índices parciales, Covering Indexes (`INCLUDE`) y consultas *Sargables* · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- reescribir predicados envueltos en funciones (**no sargables**) a rangos limpios que sí aprovechan índices (**sargables**);
- reducir tamaño y escritura del índice en un 95 % usando **índices parciales** (`CREATE INDEX ... WHERE estado = 'pendiente'`);
- lograr **`Index-Only Scan`** evitando leer la tabla principal mediante *Covering Indexes*.

> **Antes de seguir:** Que una columna tenga un índice B-Tree **no garantiza que se use**: si transformas la columna dentro del `WHERE` (ej. `LOWER(email)` o `YEAR(fecha)`), los valores guardados en el árbol ya no coinciden con tu expresión y el motor barre toda la tabla.

> **Problema real:** Creas un índice en `ordenes(creado_en)` y consultas `WHERE strftime('%Y', creado_en) = '2026'` (o `EXTRACT(YEAR FROM creado_en) = 2026` en PostgreSQL); en producción hace *Seq Scan* de 20 millones de filas porque aplicaste una función a la columna indexada.

> **Modelo mental:** Un predicado **sargable** (*Search ARGument ABLE*) deja la columna **desnuda e intacta a un lado del operador** (`creado_en >= '2026-01-01' AND creado_en < '2027-01-01'`), permitiendo comparar el árbol directamente contra constantes limpias. Y un **índice parcial** indexa únicamente el subconjunto activo útil (ej. las 500 órdenes pendientes en vez de 10 millones históricas ya entregadas).

#### Cómo funciona

```mermaid
flowchart LR
  Bad["WHERE strftime('%Y', fecha) = '2026' (No sargable)"] -->|"Función oculta valores"| Scan["Full Scan inevitable"]
  Good["WHERE fecha >= '2026-01-01' AND fecha < '2027-01-01' (Sargable)"] -->|"Columna limpia"| Tree["Index Scan veloz"]
  Part["CREATE INDEX ... WHERE estado = 'pendiente'"] --> Small["Índice 20x más pequeño en RAM"]
```

1. **Columna desnuda siempre:** Mueve cualquier cálculo al lado de las constantes (`fecha >= hoy - 7 días`), nunca alrededor de la columna (`fecha + 7 días >= hoy`).
2. **Índices parciales:** Ideales para colas, tareas pendientes o registros no borrados (`WHERE eliminado_en IS NULL`).
3. **Covering Index (`USING COVERING INDEX` / `INCLUDE`):** Si todas las columnas del `SELECT` viven dentro del índice, el motor contesta directo desde el índice sin ir a la tabla (*Index Only Scan*).

#### Glosario del tema
- **Predicado sargable:** Condición en `WHERE` formulada sobre una columna sin envolverla en funciones o operaciones aritméticas, habilitando búsqueda directa en B-Tree.
- **Índice parcial:** Índice creado con una cláusula `WHERE` que almacena únicamente las filas que cumplen dicha condición, reduciendo disco, RAM y costo de escritura.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Base de datos de Tienda Aurora** · Carpeta `~/labs/sql/m6` · Archivo/entorno `consulta.sql` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/sql/m6` · Ejecución: `sqlite3 ~/labs/sql/m6/aurora.db < consulta.sql`.

Crea un índice parcial específico sobre errores críticos y compara consulta sargable frente a no sargable:

```sql
-- Índice parcial diminuto solo para servicio crítico
CREATE INDEX IF NOT EXISTS idx_solo_criticos
ON logs_eventos (creado_en)
WHERE servicio = 'pagos-critico';

-- NO SARGABLE (obliga a SCAN completo porque envuelve creado_en en substr):
EXPLAIN QUERY PLAN
SELECT id FROM logs_eventos WHERE substr(creado_en, 1, 10) = '2026-01-01';

-- SARGABLE + usa índice parcial diminuto:
EXPLAIN QUERY PLAN
SELECT id FROM logs_eventos
WHERE servicio = 'pagos-critico'
  AND creado_en >= '2026-01-01' AND creado_en < '2026-01-02';
```

> **Salida esperada:** La consulta no sargable muestra `SCAN logs_eventos`; la sargable imprime `USING INDEX idx_solo_criticos` (o covering index).

> **Trampa común:** Usar `LIKE '%termino'` (comodín `%` al inicio) en un índice B-Tree estándar esperando rapidez: un B-Tree ordena de izquierda a derecha, así que `%al final` (`'pagos%'`) usa índice, pero `%al principio` (`'%pagos%'`) fuerza escaneo completo salvo que uses índices trigrama (`pg_trgm` GIN en PostgreSQL) o *Full-Text Search*.

> **Si algo falla:**
> - **Mi índice parcial no se usa en la consulta:** La consulta **debe repetir exactamente** la misma condición `WHERE` del índice (`servicio = 'pagos-critico'`) para que el optimizador pueda demostrar que el índice contiene todas las filas necesarias.

> **Dudas frecuentes:**
> - *¿Cómo indexo búsquedas insensibles a mayúsculas en `email`?* Crea un índice funcional explícito (`CREATE INDEX idx_email_lower ON usuarios(LOWER(email))`) y consulta siempre usando exactamente `WHERE LOWER(email) = ...` (o usa tipo `CITEXT` / colación en PostgreSQL).

#### Ejercicio verificable 2
Reescribe de forma **sargable** (sin envolver la columna en función) la condición `WHERE EXTRACT(YEAR FROM fecha) = 2026`:

**Respuesta esperada:** WHERE fecha >= '2026-01-01' AND fecha < '2027-01-01'|fecha >= '2026-01-01' AND fecha < '2027-01-01'
</details>

### Tema 3: Leer `EXPLAIN (ANALYZE, BUFFERS)` en PostgreSQL e identificar N+1 · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir **`EXPLAIN`** (estimación teórica) de **`EXPLAIN ANALYZE`** (ejecución real con tiempos medidos);
- detectar estadísticas obsoletas comparando `rows=` estimado frente a `actual rows=`;
- localizar el problema clásico **N+1 queries** desde aplicación y resolverlo en SQL con 1 sola consulta (`JOIN` / `WHERE IN`).

> **Antes de seguir:** En PostgreSQL, añadir `(ANALYZE, BUFFERS)` ejecuta de verdad la consulta, mide milisegundos reales por nodo y revela cuántos bloques de 8 KB tocó en memoria (`shared hit`) o leyó del disco (`read`).

> **Problema real:** Una vista de listado de pedidos hace 1 consulta para traer 50 pedidos y luego un bucle que dispara 50 consultas `SELECT * FROM items_orden WHERE orden_id = ?` (total: **51 viajes de red**). Localmente con 5 pedidos tarda 4 ms; en producción con latencia de red tarda 400 ms por usuario y colapsa las conexiones.

> **Modelo mental:** Leer `EXPLAIN ANALYZE` es leer una factura de abajo hacia arriba (los nodos más indentados se ejecutan primero). Tres pistas delatan problemas:
> 1. **`actual rows` muy distinto de `rows` estimado** → falta `ANALYZE tabla;`
> 2. **`Seq Scan` descartando millones (`Rows Removed by Filter: 999990`)** → falta índice selectivo.
> 3. **Cientos de llamadas casi idénticas en logs de app** → consulta **N+1**.

#### Cómo funciona

```mermaid
flowchart LR
  Est["EXPLAIN (solo plan estimado)"] --> Real["EXPLAIN (ANALYZE, BUFFERS) (ejecución real)"]
  Real --> Check1{"¿Rows Removed enorme?"}
  Real --> Check2{"¿Estimated vs Actual desfasado?"}
  Check1 -->|"Sí"| Fix1["Crear índice B-Tree selectivo"]
  Check2 -->|"Sí"| Fix2["Ejecutar ANALYZE tabla"]
```

1. **Estimar vs Medir:** `EXPLAIN` solo adivina; nunca optimices a ciegas sin `EXPLAIN ANALYZE`.
2. **Lectura bottom-up:** Revisa `actual time=inicio..fin` (en ms, multiplicado por `loops=`) para hallar el cuello de botella real.
3. **Eliminación N+1:** Reemplaza `50` rondas por 1 `WHERE orden_id IN (...)` o `JOIN` con agregación.

#### Glosario del tema
- **`EXPLAIN (ANALYZE, BUFFERS)`:** Comando de diagnóstico de PostgreSQL que ejecuta la consulta y muestra el árbol real de operadores, filas reales, tiempos en ms y páginas leídas de caché/disco.
- **Problema N+1:** Anti-patrón de acceso a datos donde cargar una lista de `N` registros dispara 1 consulta inicial más `N` consultas individuales en bucle para sus hijos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Base de datos de Tienda Aurora** · Carpeta `~/labs/sql/m6` · Archivo/entorno `consulta.sql` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/sql/m6` · Ejecución: `sqlite3 ~/labs/sql/m6/aurora.db < consulta.sql`.

Analiza la estructura de una salida real de `EXPLAIN (ANALYZE, BUFFERS)` en PostgreSQL y la solución al N+1 en SQL puro:

```sql
-- En PostgreSQL ejecuta sobre un entorno protegido (ROLLBACK si analiza UPDATE/DELETE):
-- BEGIN;
-- EXPLAIN (ANALYZE, BUFFERS)
-- SELECT o.id, COUNT(i.producto_id) AS num_items
-- FROM cabeceras_orden o
-- LEFT JOIN items_orden i ON i.orden_id = o.id
-- GROUP BY o.id;
-- ROLLBACK;

-- Alternativa de 1 solo viaje que reemplaza el N+1 en aplicación:
SELECT o.id, o.cliente_email, COUNT(i.producto_id) AS items_count
FROM cabeceras_orden o
LEFT JOIN items_orden i ON i.orden_id = o.id
WHERE o.estado = 'pagado'
GROUP BY o.id, o.cliente_email;
```

> **Salida esperada:** Muestra el conteo exacto de ítems por orden pagada en **una sola consulta** en lugar de `1 + N` rondas contra la base.

> **Trampa común:** Correr `EXPLAIN ANALYZE DELETE FROM ...` o `UPDATE ...` en producción pensando que solo muestra el plan sin tocar datos: **`EXPLAIN ANALYZE` SÍ ejecuta la modificación** realmente! Envuelve siempre `UPDATE`/`DELETE` entre `BEGIN;` y `ROLLBACK;` si usas `ANALYZE`.

> **Si algo falla:**
> - **`shared read` enorme y primera ejecución lenta, segunda muy rápida:** La primera corrida cargó páginas desde el disco físico al `shared_buffers` del servidor; repite la medición para distinguir I/O frío de coste de CPU/plan.

> **Dudas frecuentes:**
> - *¿SQLite tiene equivalente a `EXPLAIN QUERY PLAN`?* Sí: `EXPLAIN QUERY PLAN SELECT ...` es seguro (no modifica) y muestra al instante `SCAN` vs `SEARCH ... USING INDEX`.

#### Ejercicio verificable 3
Si ejecutas `EXPLAIN ANALYZE DELETE FROM ordenes WHERE id < 100;` sin transacción alrededor, ¿qué ocurre con esas 100 filas?

**Respuesta esperada:** Se borran realmente|se eliminan de verdad
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Ejecuta sobre `tienda.db`:
1. Comprueba con `EXPLAIN QUERY PLAN` cómo pasa de `SCAN` a `SEARCH ... USING INDEX` al añadir un índice compuesto `(servicio, creado_en)`.
2. Verifica que reescribir un filtro con función a rango sargable activa el índice parcial.
3. Sustituye cualquier consulta en bucle N+1 por un `LEFT JOIN` agrupado en una sola sentencia.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Diagnóstico antes/después con planes de ejecución optimizados e índice parcial activo* en `~/labs/sql/m6`. En el [Módulo 7: ACID, locks y producción](/curso/sql/7) tomarás exactamente esta base para construir **Transacciones, concurrencia, migraciones sin downtime y operación**.
