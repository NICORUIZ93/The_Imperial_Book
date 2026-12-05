# Módulo 2: Índices B-Tree, GIN y diagnóstico con EXPLAIN ANALYZE

> Aprende cómo organiza PostgreSQL sus páginas en disco, cómo leer `EXPLAIN (ANALYZE, BUFFERS)` sin adivinar y cuándo un índice acelera o empeora tu carga real.

## Aprende construyendo

### Tema 1: B-Tree, regla del prefijo izquierdo e índices parciales · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- entender la estructura ordenada de un índice B-Tree y la regla de columnas de izquierda a derecha;
- decidir entre índices compuestos (`(estado, creado_en)`) e índices parciales (`WHERE activo = true`);
- medir el costo de escritura y mantenimiento de cada índice agregado.

> **Problema real:** agregaste un índice sobre `(categoria, estado)`, pero tu consulta más frecuente filtra solo `WHERE estado = 'PENDIENTE'` y sigue escaneando millones de filas completas en disco.

> **Modelo mental:** un índice compuesto `(a, b)` funciona como una guía telefónica ordenada primero por apellido (`a`) y luego por nombre (`b`). Si buscas por apellido (`a`), saltas directo; si buscas solo por nombre (`b`) ignorando el apellido, tienes que leer todo el libro.

#### Cómo funciona

```mermaid
flowchart TD
  Idx["Índice B-Tree (estado, creado_en)"] -->|"WHERE estado = 'PENDIENTE'"| Hit["Usa el índice directo (prefijo izquierdo)"]
  Idx -->|"WHERE creado_en >= hoy (sin estado)"| Miss["No puede usar orden inicial -> Seq Scan o salto caro"]
```

Un índice **B-Tree** compuesto sobre `(estado, creado_en)` ordena las entradas primero por `estado` y, solo dentro de cada estado, por `creado_en`. Cuando una consulta filtra por el prefijo izquierdo (`WHERE estado = 'PENDIENTE'`), PostgreSQL navega el árbol directo a las hojas exactas sin recorrer la tabla. Si filtras únicamente por `creado_en >= hoy` omitiendo `estado`, las fechas quedan repartidas entre todos los estados y el motor cae en un `Seq Scan` costoso; cuando solo te interesan filas activas, un **índice parcial** (`WHERE estado = 'PENDIENTE'`) reduce aún más el tamaño en RAM.

#### Glosario del tema
- **Selectividad:** proporción de filas distintas respecto al total; columnas con pocos valores repetidos (`boolean`, `estado`) suelen rendir mejor en índices parciales o como segunda columna tras un filtro selectivo.
- **Índice parcial:** índice B-Tree que solo indexa un subconjunto útil de filas mediante `WHERE` (por ejemplo, `WHERE estado = 'PENDIENTE'`), reduciendo tamaño en RAM hasta un 90 %.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Crea un índice parcial específico para envíos activos en cola de despacho:

```sql
CREATE TABLE IF NOT EXISTS envios_log (
  id BIGSERIAL PRIMARY KEY,
  estado TEXT NOT NULL,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT now(),
  payload JSONB NOT NULL DEFAULT '{}'::jsonb
);

-- Índice compacto: ignora el 95% histórico ya entregado
CREATE INDEX IF NOT EXISTS idx_envios_pendientes
  ON envios_log (creado_en)
  WHERE estado = 'PENDIENTE';

-- Índice GIN para búsquedas por claves dentro de JSONB
CREATE INDEX IF NOT EXISTS idx_envios_payload_gin
  ON envios_log USING GIN (payload);
```

> **Trampa común:** aplicar funciones sobre la columna indexada dentro del `WHERE` (`WHERE LOWER(email) = ...` o `WHERE DATE(creado_en) = ...`) invalida un índice estándar sobre `email` o `creado_en`. Reescribe rangos abiertos (`creado_en >= '2026-12-01' AND creado_en < '2026-12-02'`) o crea un índice por expresión.

#### Ejercicio verificable 1
Con un índice compuesto `(cliente_id, estado)`, ¿qué columna debe aparecer en el `WHERE` para aprovechar la ordenación inicial sin escanear todo el índice?

**Respuesta esperada:** cliente_id
</details>

### Tema 2: Lectura real de `EXPLAIN (ANALYZE, BUFFERS)` · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir el plan estimado (`EXPLAIN`) del tiempo y páginas reales (`EXPLAIN (ANALYZE, BUFFERS)`);
- interpretar `shared hit`, `shared read`, `actual rows` vs `estimated rows`;
- identificar estadísticas desactualizadas que corrige `ANALYZE`.

> **Problema real:** la misma consulta va rápida en tu portátil con 200 filas de prueba pero tarda 14 segundos en producción; sin ver el plan real de ejecución no sabes si falta un índice, hay un `Nested Loop` gigante o las estadísticas estiman mal el número de filas.

> **Modelo mental:** mirar solo los milisegundos de una consulta sin `BUFFERS` engaña porque la caché de RAM puede ocultar que estás leyendo 80 000 páginas de 8 KB por petición. `BUFFERS` mide el trabajo físico real de entrada/salida.

#### Cómo funciona

```mermaid
flowchart LR
  Q["EXPLAIN (ANALYZE, BUFFERS)"] --> Scan["Tipo: Seq Scan vs Index Only Scan"]
  Q --> Rows["Estimado vs Actual (si difiere 10x -> ANALYZE)"]
  Q --> Buf["Buffers: shared hit (RAM) + read (disco)"]
```

1. Ejecutar `EXPLAIN (ANALYZE, BUFFERS)` corre realmente la consulta y descompone el diagnóstico en tres señales complementarias que los simples milisegundos ocultan.
2. Primero inspeccionas el operador de acceso (`Seq Scan` frente a `Index Only Scan`) y comparas `estimated rows` contra `actual rows`: una brecha de `10x` delata estadísticas viejas que se corrigen ejecutando `ANALYZE`.
3. Luego revisas `Buffers` (`shared hit` en RAM vs `shared read` en disco) para medir cuántas páginas de `8 KB` movió la consulta, evitando optimizaciones engañosas por caché caliente.

#### Glosario del tema
- **`Seq Scan`:** lectura secuencial de toda la tabla; puede ser más rápida que un índice en tablas minúsculas o cuando se lee gran parte de la tabla, pero letal en tablas grandes filtrando pocas filas.
- **`shared hit` / `shared read`:** bloques de 8 KB servidos desde `shared_buffers` (RAM) frente a bloques leídos desde sistema operativo o disco.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Genera 100 000 filas de prueba y mide la diferencia exacta de `Buffers` antes y después de crear el índice:

```sql
INSERT INTO envios_log (estado, payload)
SELECT
  CASE WHEN g % 50 = 0 THEN 'PENDIENTE' ELSE 'ENTREGADO' END,
  jsonb_build_object('zona', CASE WHEN g % 3 = 0 THEN 'norte' ELSE 'sur' END)
FROM generate_series(1, 100000) AS g;

ANALYZE envios_log;

EXPLAIN (ANALYZE, BUFFERS)
SELECT id, creado_en
FROM envios_log
WHERE estado = 'PENDIENTE'
ORDER BY creado_en DESC
LIMIT 20;
```

> **Trampa común:** ejecutar `EXPLAIN ANALYZE` sobre `DELETE` o `UPDATE` en producción sin envolverlo en `BEGIN; EXPLAIN ANALYZE ...; ROLLBACK;` — `EXPLAIN ANALYZE` SÍ ejecuta realmente la escritura!

#### Ejercicio verificable 2
¿Qué comando actualiza las estadísticas de distribución de datos de una tabla para que el planificador de PostgreSQL elija mejores planes sin reconstruir índices?

**Respuesta esperada:** ANALYZE|ANALYZE envios_log
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Compara en `psql` `EXPLAIN (ANALYZE, BUFFERS)` con `idx_envios_pendientes` activado y desactivado (`DROP INDEX`), registrando cuántos bloques `shared hit` ahorró el índice parcial.
