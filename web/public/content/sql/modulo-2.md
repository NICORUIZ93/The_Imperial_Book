# Módulo 2: Agregaciones, agrupación y análisis con `GROUP BY`, `CASE` y subconsultas

> **Tu punto de partida real:** Ya filtras filas individuales. Ahora aprenderás a resumir miles de registros en métricas de negocio reales (`COUNT`, `SUM`, `AVG`), agrupar categorías sin errores de sintaxis, clasificar valores con `CASE WHEN` y filtrar usando subconsultas `EXISTS`.

> **De dónde venimos:** En el [Módulo 1: WHERE, NULL y DML seguro](/curso/sql/1) cerraste *Consultas filtradas seguras frente a NULL y actualizaciones verificadas en transacción*. Ahora abres `~/labs/sql/m2` dentro del proyecto **Base de datos de Tienda Aurora** para dar el siguiente paso lógico: **Agregaciones, agrupación y análisis con GROUP BY, CASE y subconsultas**.

## Aprende construyendo

### Tema 1: Funciones agregadas (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`) y `GROUP BY` · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- colapsar filas en totales, promedios, mínimos y máximos usando funciones agregadas;
- agrupar métricas por categoría o cliente con `GROUP BY`;
- respetar la regla estricta de `GROUP BY` para que tus consultas funcionen igual en PostgreSQL y MySQL estricto.

> **Antes de seguir:** Recuerda que `COUNT(*)` cuenta filas completas (incluso con campos en `NULL`), mientras `COUNT(columna)` ignora las filas donde esa columna sea `NULL`, y `COUNT(DISTINCT columna)` cuenta valores únicos sin repetir.

> **Problema real:** Calculas las ventas por ciudad con `SELECT ciudad, producto_id, SUM(total) FROM ventas GROUP BY ciudad;` en SQLite; te devuelve un `producto_id` aleatorio sin avisar, y al pasar a PostgreSQL en producción la base rechaza la consulta con error fatal de sintaxis.

> **Modelo mental:** `GROUP BY` separa las fichas en **cubetas** según una etiqueta común (`ciudad`), y luego cada función agregada (`SUM`, `COUNT`, `AVG`) comprime toda la cubeta en **un solo número resumen**. Cualquier columna que pongas en `SELECT` debe pertenecer a la etiqueta de la cubeta (`GROUP BY`) o estar envuelta en un agregado (`SUM`, `MAX`, etc.).

#### Cómo funciona

```mermaid
flowchart LR
  Rows["Filas individuales"] -->|"GROUP BY categoria"| Buckets["Cubetas por categoría"]
  Buckets -->|"COUNT / SUM / AVG"| Summary["1 fila resumen por cubeta"]
  Summary -->|"HAVING agregado > umbral"| Filtered["Solo grupos que superan el filtro"]
```

1. **Filtrar filas antes de agrupar (`WHERE`):** Descarta pedidos cancelados *antes* de armar las cubetas.
2. **Armar cubetas (`GROUP BY`):** Agrupa filas que comparten exactamente el mismo valor en las columnas clave.
3. **Reducir cada cubeta (`SUM`, `AVG`, `COUNT`):** Produce exactamente una fila por grupo.

#### Glosario del tema
- **Función agregada:** Operación que toma múltiples filas de un grupo y devuelve un único valor resumido (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`).
- **Cardinalidad de grupo:** Cantidad de combinaciones distintas que produce `GROUP BY` (una fila resultante por cada combinación única).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Base de datos de Tienda Aurora** · Carpeta `~/labs/sql/m2` · Archivo/entorno `consulta.sql` · Estado previo: arrancas limpio en `~/labs/sql/m2` tras completar la preparación inicial del capítulo · Ejecución: `sqlite3 ~/labs/sql/m2/aurora.db < consulta.sql`.

Crea una tabla de `ventas` de ejemplo y calcula ventas totales, ticket medio y unidades por categoría:

```sql
CREATE TABLE IF NOT EXISTS ventas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  categoria TEXT NOT NULL,
  estado TEXT NOT NULL,
  importe_centavos INTEGER NOT NULL
);

INSERT INTO ventas (categoria, estado, importe_centavos) VALUES
  ('Periféricos', 'pagado', 8990),
  ('Periféricos', 'pagado', 3450),
  ('Monitores', 'pagado', 29900),
  ('Periféricos', 'cancelado', 4500);

SELECT
  categoria,
  COUNT(*) AS num_pedidos,
  ROUND(SUM(importe_centavos) / 100.0, 2) AS total_usd,
  ROUND(AVG(importe_centavos) / 100.0, 2) AS promedio_usd
FROM ventas
WHERE estado = 'pagado'
GROUP BY categoria
ORDER BY total_usd DESC;
```

> **Salida esperada:** `Monitores | 1 | 299.0 | 299.0` y `Periféricos | 2 | 124.4 | 62.2` (el pedido cancelado de $45 quedó excluido antes de sumar).

> **Trampa común:** Incluir columnas en `SELECT` que no están ni en `GROUP BY` ni dentro de `SUM/COUNT/MAX`. Aunque SQLite viejo a veces lo tolera devolviendo una fila cualquiera del grupo, PostgreSQL exige estricto cumplimiento de la regla de agrupación.

> **Si algo falla:**
> - **El promedio sale más bajo de lo esperado:** Si usas `AVG(descuento)` y hay `NULL`, SQL solo promedia los no nulos; si quieres tratar nulos como cero, escribe `AVG(COALESCE(descuento, 0))`.

> **Dudas frecuentes:**
> - *¿Puedo agrupar por más de una columna?* Sí: `GROUP BY anio, mes` crea una cubeta por cada pareja año-mes.

#### Ejercicio verificable 1
Si una tabla tiene 5 filas y en 2 de ellas la columna `cupon` es `NULL`, ¿qué número devuelve `COUNT(cupon)`?

**Respuesta esperada:** 3
</details>

### Tema 2: `WHERE` vs `HAVING`, y clasificación dinámica con `CASE WHEN` · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir exactamente qué filtro va en `WHERE` (antes de agrupar) y qué filtro va en `HAVING` (sobre totales ya agrupados);
- segmentar filas dinámicamente en etiquetas de negocio con `CASE WHEN ... THEN ... ELSE ... END`;
- combinar `SUM(CASE WHEN ... THEN 1 ELSE 0 END)` para crear reportes pivotados en una sola pasada.

> **Antes de seguir:** El orden lógico en que SQL evalúa una consulta es: `FROM` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `ORDER BY` → `LIMIT`. Por eso `WHERE` no conoce el resultado de `SUM(...)`.

> **Problema real:** Necesitas listar solo las categorías cuyas ventas pagadas superen $200 USD; escribes `WHERE SUM(importe_centavos) > 20000` y el motor responde error de sintaxis porque en el paso `WHERE` aún no existe ningún grupo ni ninguna suma calculada.

> **Modelo mental:** **`WHERE`** es el portero que revisa ficha por ficha *antes* de entrar a las mesas; **`HAVING`** es el supervisor que revisa la cuenta total de *cada mesa* una vez que los clientes ya se sentaron y pidieron (`GROUP BY`).

#### Cómo funciona

```mermaid
flowchart LR
  W["WHERE estado = 'pagado' (filtra filas)"] --> G["GROUP BY categoria"]
  G --> H["HAVING SUM(importe_centavos) > 20000 (filtra grupos)"]
  H --> C["CASE WHEN crea columnas condicionales"]
```

1. **`WHERE` primero:** Descarta filas irrelevantes cuanto antes (aprovecha índices y acelera el agrupamiento).
2. **`HAVING` después:** Evalúa condiciones que usan agregados (`HAVING COUNT(*) >= 2` o `HAVING SUM(...) > ...`).
3. **`CASE WHEN` adentro:** Te deja contar condicionales en un solo barrido de tabla (ej. cuántos pedidos se pagaron y cuántos se cancelaron por categoría).

#### Glosario del tema
- **`HAVING`:** Cláusula de filtrado aplicada **después** de `GROUP BY` para conservar o descartar grupos según sus funciones agregadas.
- **`CASE WHEN`:** Expresión condicional estándar de SQL (equivalente a `if / else if / else`) evaluada columna a columna o dentro de agregados.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Base de datos de Tienda Aurora** · Carpeta `~/labs/sql/m2` · Archivo/entorno `consulta.sql` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/sql/m2` · Ejecución: `sqlite3 ~/labs/sql/m2/aurora.db < consulta.sql`.

Filtra categorías con volumen acumulado >= $100 USD y clasifica simultáneamente sus órdenes pagadas y canceladas en una sola consulta:

```sql
SELECT
  categoria,
  COUNT(*) AS total_ordenes,
  SUM(CASE WHEN estado = 'pagado' THEN 1 ELSE 0 END) AS pagadas,
  SUM(CASE WHEN estado = 'cancelado' THEN 1 ELSE 0 END) AS canceladas,
  CASE
    WHEN SUM(CASE WHEN estado = 'pagado' THEN importe_centavos ELSE 0 END) >= 20000 THEN 'Alto volumen'
    ELSE 'Volumen estándar'
  END AS segmento
FROM ventas
GROUP BY categoria
HAVING SUM(CASE WHEN estado = 'pagado' THEN importe_centavos ELSE 0 END) >= 10000;
```

> **Salida esperada:** Dos filas (`Monitores | 1 | 1 | 0 | Alto volumen` y `Periféricos | 3 | 2 | 1 | Volumen estándar`).

> **Trampa común:** Poner filtros simples por fila dentro de `HAVING` (`HAVING estado = 'pagado'`) en lugar de `WHERE estado = 'pagado'`. Eso obliga al motor a agrupar miles de registros cancelados innecesariamente y muchas veces ni siquiera compila si `estado` no está en `GROUP BY`.

> **Si algo falla:**
> - **Mi alias del `SELECT` da error dentro del `WHERE`:** Como `SELECT` se ejecuta *después* de `WHERE` y `GROUP BY`, `WHERE total_usd > 100` falla porque el alias `total_usd` aún no existe en ese paso. Repite la expresión o usa una subconsulta/CTE.

> **Dudas frecuentes:**
> - *¿PostgreSQL tiene sintaxis más corta que `SUM(CASE WHEN ...)`?* Sí, en PostgreSQL y SQLite 3.30+ también puedes escribir `COUNT(*) FILTER (WHERE estado = 'pagado')`.

#### Ejercicio verificable 2
Si deseas descartar los pedidos `cancelado` antes de calcular sumas por cliente y además mostrar solo los clientes con más de 3 pedidos válidos, ¿qué filtro va en `WHERE` y cuál en `HAVING`?

**Respuesta esperada:** estado en WHERE y COUNT en HAVING
</details>

### Tema 3: Subconsultas escalares, `IN` y el poder de `EXISTS` · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- utilizar una subconsulta dentro de `WHERE` para comparar contra un valor dinámico (ej. *"productos por encima del precio promedio"*);
- preferir **`EXISTS`** sobre **`NOT IN`** cuando intervienen valores que pueden ser `NULL`;
- leer subconsultas correlacionadas entendiendo cuántas veces evalúa la subconsulta interna.

> **Antes de seguir:** Una **subconsulta** es simplemente un `SELECT` entre paréntesis anidado dentro de otro `SELECT` que entrega un valor único, una lista de IDs o una comprobación booleana verdadero/falso.

> **Problema real:** Buscas clientes que no han hecho compras usando `WHERE id NOT IN (SELECT cliente_id FROM ordenes)`; si **una sola fila** en `ordenes` tiene `cliente_id = NULL`, toda la consulta devuelve **0 clientes** silenciosamente por culpa de la lógica trivaluada (`x != NULL` es `UNKNOWN`).

> **Modelo mental:** **`IN`** recolecta una lista completa y compara miembro por miembro (peligroso con `NOT IN` y nulos); **`EXISTS`** pregunta simplemente *"¿hay al menos una fila relacionada?"* y se detiene en el mismo instante en que encuentra la primera coincidencia (*short-circuit*).

#### Cómo funciona

```mermaid
flowchart LR
  Outer["Consulta externa: producto P"] --> Exists{"EXISTS (SELECT 1 FROM ventas V WHERE ... )"}
  Exists -->|"Encuentra 1 coincidencia -> para"| True["TRUE (incluido al instante)"]
  Exists -->|"Cero coincidencias -> sigue"| False["FALSE (ignora nulos de forma segura)"]
```

1. **Subconsulta escalar:** `(SELECT AVG(precio_centavos) FROM productos)` devuelve un solo número; la consulta externa compara cada fila contra ese umbral.
2. **`EXISTS` vs `IN`:** `EXISTS` evalúa verdadero o falso sobre la existencia de filas y es inmune a la trampa de `NOT IN` con valores `NULL`.
3. **Cortocircuito:** En cuanto la subconsulta dentro de `EXISTS` halla 1 fila válida, detiene la búsqueda sin contar el resto.

#### Glosario del tema
- **Subconsulta escalar:** Consulta interna que retorna exactamente una fila y una columna para compararse con `=`, `>` o `<`.
- **Subconsulta correlacionada:** Subconsulta que hace referencia a una columna de la tabla externa para verificar coincidencia fila por fila.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Base de datos de Tienda Aurora** · Carpeta `~/labs/sql/m2` · Archivo/entorno `consulta.sql` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/sql/m2` · Ejecución: `sqlite3 ~/labs/sql/m2/aurora.db < consulta.sql`.

Compara subconsulta escalar contra el precio medio y usa `NOT EXISTS` inmune a nulos para hallar productos sin movimientos:

```sql
-- 1. Productos con precio superior al promedio del catálogo
SELECT sku, nombre, precio_centavos
FROM productos
WHERE precio_centavos > (SELECT AVG(precio_centavos) FROM productos);

-- 2. Categorías registradas sin ninguna venta pagada (seguro ante NULL)
CREATE TABLE IF NOT EXISTS catalogo_categorias (nombre TEXT PRIMARY KEY);
INSERT OR IGNORE INTO catalogo_categorias VALUES ('Periféricos'), ('Monitores'), ('Cables');

SELECT c.nombre AS categoria_sin_ventas
FROM catalogo_categorias c
WHERE NOT EXISTS (
  SELECT 1 FROM ventas v WHERE v.categoria = c.nombre AND v.estado = 'pagado'
);
```

> **Salida esperada:** En la primera consulta aparece solo el Monitor (`29900`, superior al promedio de `14113.3`); en la segunda aparece `Cables`.

> **Trampa común:** Escribir `WHERE id NOT IN (SELECT columna_nullable FROM otra_tabla)`. Basta un solo `NULL` en esa columna para vaciar todo el resultado sin lanzar error alguno. Usa `NOT EXISTS`.

> **Si algo falla:**
> - **`subquery returns more than 1 row`:** Usaste `= (SELECT ...)` o `> (SELECT ...)` esperando un número escalar pero la subconsulta devolvió varias filas. Limita a 1 fila o usa `IN`.

> **Dudas frecuentes:**
> - *¿Qué hace ese `SELECT 1` dentro de `EXISTS`?* Como `EXISTS` solo comprueba si existe al menos una fila sin importar los datos de sus columnas, `SELECT 1` es la convención universal rápida y limpia.

#### Ejercicio verificable 3
Si la subconsulta en `WHERE id NOT IN (SELECT cliente_id FROM envios)` devuelve `[1, 2, NULL]`, ¿cuántas filas retornará la consulta externa?

**Respuesta esperada:** 0
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Ejecuta sobre `tienda.db`:
1. Un resumen por `categoria` mostrando total de órdenes y monto pagado solo para categorías con ventas pagadas totales mayores a `10000` centavos (`HAVING`).
2. Un reporte usando `CASE WHEN` que etiquete los productos en `'Económico'`, `'Medio'` y `'Premium'`.
3. Una consulta con `NOT EXISTS` que liste las categorías de `catalogo_categorias` sin ventas canceladas.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Reportes agregados por categoría con segmentación condicional y anti-filtros seguros* en `~/labs/sql/m2`. En el [Módulo 3: Claves, N:M y 1FN–3FN](/curso/sql/3) tomarás exactamente esta base para construir **Modelado relacional, claves foráneas, restricciones y normalización**.
