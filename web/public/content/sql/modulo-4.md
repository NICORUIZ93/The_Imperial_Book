# Módulo 4: Uniones (`JOIN`), `UNION` y CTEs (Tablas de Expresión Común)

> **Tu punto de partida real:** Ya diseñaste tablas separadas y normalizadas sin datos repetidos. Ahora aprenderás a reconstruir vistas completas uniendo tablas con `INNER JOIN`, `LEFT JOIN` y anti-joins, combinar resultados con `UNION ALL` y estructurar consultas complejas de forma cristalina usando `WITH` (CTEs).

> **De dónde venimos:** En el [Módulo 3: Claves, N:M y 1FN–3FN](/curso/sql/3) cerraste *Esquema relacional completo de tienda e inscripciones con integridad referencial comprobada*. Ahora abres `~/labs/sql/m4` dentro del proyecto **Base de datos de Tienda Aurora** para dar el siguiente paso lógico: **Uniones (JOIN), UNION y CTEs (Tablas de Expresión Común)**.

## Aprende construyendo

### Tema 1: `INNER JOIN`, `LEFT JOIN` y el filtro silencioso de `WHERE` · Integración · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- cruzar tablas relacionadas por clave foránea usando `INNER JOIN`;
- conservar filas padre sin coincidencias usando `LEFT JOIN`;
- evitar el bug clásico de convertir accidentalmente un `LEFT JOIN` en un `INNER JOIN` poniendo una columna derecha en el `WHERE`.

> **Antes de seguir:** En `FROM A LEFT JOIN B ON A.id = B.a_id`, la tabla `A` (a la izquierda) **siempre** aparece en el resultado; si no hay fila correspondiente en `B`, las columnas de `B` se rellenan con `NULL`.

> **Problema real:** Necesitas listar **todos** los clientes junto con sus órdenes del último mes (mostrando `0` o vacío si no compraron); escribes `LEFT JOIN ordenes o ON ... WHERE o.estado = 'pagado'`, y `WHERE` descarta todos los `NULL` ocultando silenciosamente a los clientes sin compras.

> **Modelo mental:** En un `LEFT JOIN`, los filtros sobre **cómo emparejar la tabla derecha** pertenecen a la cláusula **`ON`** (`AND o.estado = 'pagado'`), mientras `WHERE` filtra después del cruce completo. Si quieres encontrar precisamente los huérfanos sin pareja (*anti-join*), haces `LEFT JOIN` y filtras `WHERE B.id IS NULL`.

#### Cómo funciona

```mermaid
flowchart LR
  A["clientes (A)"] -->|"INNER JOIN ordenes (B)"| Inter["Solo clientes CON órdenes"]
  A -->|"LEFT JOIN ordenes (B) ON ... AND filtro"| Left["TODOS los clientes + orden si existe (sino NULL)"]
  Left -->|"WHERE B.id IS NULL"| Anti["Anti-Join: clientes SIN ninguna orden"]
```

1. **Cruce estricto (`INNER JOIN`):** Descarta cualquier cliente sin órdenes y cualquier orden sin cliente.
2. **Preservación izquierda (`LEFT JOIN`):** Mantiene a todos los clientes; coloca filtros de la tabla derecha dentro del `ON` si no quieres perder filas con `NULL`.
3. **Anti-join (`LEFT JOIN ... WHERE b.id IS NULL`):** Patrón limpio para detectar clientes sin compras o usuarios sin rol asignado.

#### Glosario del tema
- **`INNER JOIN`:** Combinación que devuelve únicamente las filas que tienen coincidencia en ambas tablas según el predicado `ON`.
- **Anti-join:** Consulta con `LEFT JOIN` seguida de `WHERE tabla_derecha.clave IS NULL` para hallar registros sin correspondencia.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Base de datos de Tienda Aurora** · Carpeta `~/labs/sql/m4` · Archivo/entorno `consulta.sql` · Estado previo: arrancas limpio en `~/labs/sql/m4` tras completar la preparación inicial del capítulo · Ejecución: `sqlite3 ~/labs/sql/m4/aurora.db < consulta.sql`.

Comprueba la diferencia práctica entre filtrar en `ON` vs `WHERE` y ejecuta un anti-join sobre clientes y órdenes:

```sql
CREATE TEMP TABLE clientes_demo (id INT PRIMARY KEY, nombre TEXT NOT NULL);
CREATE TEMP TABLE ordenes_demo (id INT PRIMARY KEY, cliente_id INT, estado TEXT);

INSERT INTO clientes_demo VALUES (1, 'Ana'), (2, 'Bruno'), (3, 'Carla');
INSERT INTO ordenes_demo VALUES (10, 1, 'pagado'), (11, 2, 'cancelado');

-- 1. Muestra TODOS los clientes y solo sus órdenes pagadas (filtro de derecha en ON)
SELECT c.nombre, o.id AS orden_pagada_id
FROM clientes_demo c
LEFT JOIN ordenes_demo o
  ON o.cliente_id = c.id AND o.estado = 'pagado';

-- 2. Anti-join: clientes sin NINGUNA orden pagada
SELECT c.nombre AS sin_compras_pagadas
FROM clientes_demo c
LEFT JOIN ordenes_demo o
  ON o.cliente_id = c.id AND o.estado = 'pagado'
WHERE o.id IS NULL;
```

> **Salida esperada:** La primera consulta devuelve `Ana|10`, `Bruno|NULL` y `Carla|NULL`. La segunda devuelve `Bruno` y `Carla`.

> **Trampa común:** Olvidar la condición `ON` o usar la coma antigua (`FROM a, b` sin `WHERE`), provocando un **producto cartesiano** (*CROSS JOIN* accidental) que multiplica `10 000 * 10 000 = 100 000 000` filas y bloquea la base de datos.

> **Si algo falla:**
> - **Los totales se multiplican tras añadir un `JOIN`:** Si haces `JOIN` contra una tabla `1:N` (por ejemplo un cliente con 3 pagos y 2 direcciones), las filas se duplican `3 x 2 = 6` veces antes de sumar; agrega primero por separado o usa CTEs antes de cruzar.

> **Dudas frecuentes:**
> - *¿Existe diferencia de rendimiento entre `INNER JOIN` y `WHERE NOT EXISTS` para anti-join?* En motores modernos el optimizador suele generar planes muy similares, aunque `NOT EXISTS` comunica la intención aún más directo sin duplicar filas si hay múltiples hijos.

#### Ejercicio verificable 1
Al usar `LEFT JOIN` entre `clientes` (izquierda) y `ordenes` (derecha), ¿dónde debes poner el filtro `o.estado = 'pagado'` para no eliminar a los clientes que tienen `0` órdenes?

**Respuesta esperada:** ON|en el ON
</details>

### Tema 2: `SELF JOIN` jerárquico y `UNION` vs `UNION ALL` · Integración · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- unir una tabla consigo misma (**`SELF JOIN`**) para resolver relaciones jerárquicas (`empleado -> jefe`);
- apilar resultados verticales de dos consultas compatibles usando **`UNION ALL`** o **`UNION`**;
- evitar el costo innecesario de deduplicación eligiendo `UNION ALL` cuando no esperas duplicados.

> **Antes de seguir:** Un `JOIN` combina columnas **horizontalmente** (pega columnas de A al lado de columnas de B); `UNION` apila filas **verticalmente** (una consulta debajo de la otra, exigiendo igual número y compatibilidad de columnas).

> **Problema real:** Combinas el historial activo del mes con el historial archivado del año pasado usando `UNION` en vez de `UNION ALL` sobre 5 millones de filas; la base ordena y compara todos los registros intentando eliminar duplicados que por fecha ni siquiera pueden existir, tardando 15 segundos extra.

> **Modelo mental:** **`UNION ALL`** simplemente concatena una lista debajo de otra a velocidad de flujo directo; **`UNION`** (sin `ALL`) agrega un paso oculto de ordenación/hashing (`DISTINCT`) para borrar filas repetidas. En cuanto al **`SELF JOIN`**, imagina poner dos fotocopias de la misma tabla `empleados e` y `empleados j` lado a lado uniendo `e.jefe_id = j.id`.

#### Cómo funciona

```mermaid
flowchart LR
  Sub1["Consulta 1 (3 filas)"] --> Op{"UNION vs UNION ALL"}
  Sub2["Consulta 2 (3 filas)"] --> Op
  Op -->|"UNION ALL"| Fast["6 filas directo (rápido, sin sort/dedupe)"]
  Op -->|"UNION"| Dedupe["Elimina filas repetidas (más lento)"]
```

1. **Alias obligatorios en `SELF JOIN`:** Como aparece la misma tabla dos veces (`empleados e` y `empleados j`), cada copia exige un alias distinto para no causar error `ambiguous column`.
2. **Alineación en `UNION`:** Ambas consultas deben proyectar la misma cantidad de columnas con tipos compatibles; los nombres finales los dicta la primera consulta.
3. **Preferencia por `UNION ALL`:** Usa `UNION ALL` por defecto salvo que necesites eliminar duplicados explícitamente.

#### Glosario del tema
- **`SELF JOIN`:** Unión de una tabla consigo misma mediante dos alias distintos para modelar jerarquías o comparar pares dentro de la misma entidad.
- **`UNION ALL`:** Operador de conjunto que apila filas de múltiples `SELECT` conservando duplicados y evitando la sobrecarga de ordenación/deduplicación.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Base de datos de Tienda Aurora** · Carpeta `~/labs/sql/m4` · Archivo/entorno `consulta.sql` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/sql/m4` · Ejecución: `sqlite3 ~/labs/sql/m4/aurora.db < consulta.sql`.

Resuelve una jerarquía simple de empleados con `SELF JOIN` y consolida eventos recientes + históricos con `UNION ALL`:

```sql
CREATE TEMP TABLE empleados (
  id INT PRIMARY KEY,
  nombre TEXT NOT NULL,
  jefe_id INT REFERENCES empleados(id)
);

INSERT INTO empleados VALUES
  (1, 'Elena (CEO)', NULL),
  (2, 'Mateo (Tech Lead)', 1),
  (3, 'Sofía (Dev)', 2);

-- SELF JOIN conservando a quien no tiene jefe (LEFT JOIN)
SELECT e.nombre AS empleado, COALESCE(j.nombre, 'Sin jefe directo') AS reporta_a
FROM empleados e
LEFT JOIN empleados j ON e.jefe_id = j.id;

-- Apilado rápido sin deduplicación costosa
SELECT 'activo' AS origen, nombre FROM empleados WHERE id >= 2
UNION ALL
SELECT 'direccion' AS origen, nombre FROM empleados WHERE jefe_id IS NULL;
```

> **Salida esperada:** `Elena` reporta a `Sin jefe directo`, `Mateo` a `Elena` y `Sofía` a `Mateo`; debajo aparecen las 3 filas consolidadas con columna `origen`.

> **Trampa común:** Usar `INNER JOIN` en un `SELF JOIN` de empleados; la persona en la cima (`CEO`, cuyo `jefe_id` es `NULL`) desaparece automáticamente del organigrama entero. Usa `LEFT JOIN`.

> **Si algo falla:**
> - **`SELECTs to the left and right of UNION ALL do not have the same number of result columns`:** Una de las dos consultas proyecta más columnas que la otra; asegúrate de que ambas devuelvan el mismo número de columnas en el mismo orden.

> **Dudas frecuentes:**
> - *¿Dónde pongo `ORDER BY` cuando uso `UNION ALL`?* Un único `ORDER BY` al final de toda la cadena ordena el conjunto combinado completo.

#### Ejercicio verificable 2
Si sabes con certeza que dos consultas devuelven conjuntos de filas disjuntos sin repetidos posibles, ¿qué variante es más rápida: `UNION` o `UNION ALL`?

**Respuesta esperada:** UNION ALL
</details>

### Tema 3: CTEs (`WITH`) y CTEs recursivas para árboles · Integración · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- reemplazar subconsultas anidadas ilegibles por pasos claros con nombre usando **`WITH`** (*Common Table Expressions*);
- construir consultas escalonadas que calculan métricas intermedias limpias antes de cruzarlas;
- recorrer jerarquías de profundidad arbitraria (organigramas, categorías anidadas) mediante **`WITH RECURSIVE`**.

> **Antes de seguir:** Una CTE (`WITH nombre AS (SELECT ...)`) es como declarar variables temporales legibles arriba de tu consulta principal en vez de meter tres niveles de paréntesis adentro del `FROM`.

> **Problema real:** Heredas una consulta de 90 líneas con cuatro `(SELECT ... FROM (SELECT ...))` encajados de adentro hacia afuera; nadie se atreve a editarla ni entiendes por qué duplica montos al cruzar pagos con envíos.

> **Modelo mental:** **`WITH`** transforma un spaghetti de paréntesis en una **receta numerada de arriba hacia abajo**: Paso 1 calcula `pagos_por_orden`, Paso 2 calcula `items_por_orden`, y el `SELECT` final cruza ambos resúmenes limpios. Y con **`WITH RECURSIVE`**, SQL repite un paso paso-hijo hasta agotar todas las ramas de un árbol.

#### Cómo funciona

```mermaid
flowchart LR
  C1["WITH resumen_pagos AS (...)"] --> Main["SELECT final cruza CTEs limpias"]
  C2["resumen_envios AS (...)"] --> Main
  Rec["WITH RECURSIVE arbol AS (ancla UNION ALL paso hijo)"] -->|"Itera hasta 0 filas nuevas"| Tree["Todas las profundidades del árbol"]
```

1. **Lectura top-down:** Cada CTE definida después de `WITH` puede referenciar a las CTE anteriores separadas por comas.
2. **Materialización lógica:** En SQLite y PostgreSQL modernos (12+), las CTEs simples se integran en el plan de ejecución o se materializan si se reusan.
3. **Recursión segura:** Toda CTE recursiva necesita un **caso base (ancla)** `UNION ALL` una **parte recursiva** con condición de parada garantizada.

#### Glosario del tema
- **CTE (Common Table Expression):** Conjunto temporal de resultados con nombre definido mediante `WITH` y válido únicamente durante la ejecución de esa sentencia SQL.
- **CTE recursiva (`WITH RECURSIVE`):** CTE que se referencia a sí misma para recorrer estructuras de árbol o grafos nivel por nivel.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Base de datos de Tienda Aurora** · Carpeta `~/labs/sql/m4` · Archivo/entorno `consulta.sql` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/sql/m4` · Ejecución: `sqlite3 ~/labs/sql/m4/aurora.db < consulta.sql`.

Escribe una consulta legible con CTE encadenada y una CTE recursiva que despliegue la cadena completa de mando desde el CEO:

```sql
-- 1. CTE escalonada: calcular ventas pagadas por categoría y filtrar top
WITH resumen_cat AS (
  SELECT categoria, SUM(importe_centavos) AS total_centavos
  FROM ventas
  WHERE estado = 'pagado'
  GROUP BY categoria
)
SELECT categoria, ROUND(total_centavos / 100.0, 2) AS total_usd
FROM resumen_cat
WHERE total_centavos > 10000;

-- 2. CTE recursiva: recorrer organigrama completo con profundidad
WITH RECURSIVE jerarquia AS (
  SELECT id, nombre, jefe_id, 0 AS nivel, nombre AS ruta
  FROM empleados
  WHERE jefe_id IS NULL
  UNION ALL
  SELECT e.id, e.nombre, e.jefe_id, j.nivel + 1, j.ruta || ' -> ' || e.nombre
  FROM empleados e
  JOIN jerarquia j ON e.jefe_id = j.id
)
SELECT nivel, ruta FROM jerarquia ORDER BY nivel, id;
```

> **Salida esperada:** El organigrama imprime `0 | Elena (CEO)`, `1 | Elena (CEO) -> Mateo (Tech Lead)` y `2 | Elena (CEO) -> Mateo (Tech Lead) -> Sofía (Dev)`.

> **Trampa común:** Crear un ciclo accidental de datos (`A` es jefe de `B` y `B` es jefe de `A`) dentro de `WITH RECURSIVE` sin límite máximo (`WHERE nivel < 20`), generando un bucle infinito hasta agotar memoria o tiempo.

> **Si algo falla:**
> - **Olvidas `RECURSIVE`:** En PostgreSQL y SQLite debes escribir la palabra clave `WITH RECURSIVE`, no basta con `WITH` si la CTE se invoca a sí misma.

> **Dudas frecuentes:**
> - *¿Cuánto dura viva una CTE?* Muere apenas termina el `SELECT`, `INSERT`, `UPDATE` o `DELETE` inmediato que la acompaña; si quieres reutilizarla en varias consultas creas una `VIEW` o tabla temporal.

#### Ejercicio verificable 3
Dentro de una CTE recursiva (`WITH RECURSIVE`), ¿qué operador une siempre la consulta base (ancla) con la consulta recursiva?

**Respuesta esperada:** UNION ALL|UNION
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Resuelve sobre `tienda.db`:
1. Lista cada producto y su total vendido (`0` si nunca se vendió) usando `LEFT JOIN`.
2. Halla mediante anti-join (`LEFT JOIN ... WHERE ... IS NULL`) los productos con cero ventas.
3. Escribe una CTE `WITH RECURSIVE` que genere la serie numérica del `1` al `10` sin usar tablas reales.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Consultas multi-tabla con CTEs encadenadas y árbol jerárquico recursivo verificable* en `~/labs/sql/m4`. En el [Módulo 5: Window Functions](/curso/sql/5) tomarás exactamente esta base para construir **Funciones de ventana (Window Functions) para analítica real**.
