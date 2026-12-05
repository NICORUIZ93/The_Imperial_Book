# Módulo 1: Consultas avanzadas: JOINs, CTEs y funciones de ventana

> Pasa de consultas básicas a analítica precisa en SQL: domina `JOIN`s sin multiplicación accidental de filas, estructura lógica con `WITH` y calcula métricas por partición sin perder detalle con funciones de ventana.

## Aprende construyendo

### Tema 1: `INNER`/`LEFT JOIN` y prevención de explosión cartesiana · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- elegir entre `INNER JOIN`, `LEFT JOIN` y `EXISTS` según la cardinalidad real;
- detectar cuándo un filtro en `WHERE` convierte silenciosamente un `LEFT JOIN` en `INNER JOIN`;
- evitar la multiplicación accidental de filas al unir dos relaciones 1:N.

> **Problema real:** necesitas listar todos los repartidores junto con sus entregas del día de hoy (`LEFT JOIN`); pones `WHERE e.fecha = CURRENT_DATE` al final y de pronto desaparecen todos los repartidores que aún no tuvieron entregas hoy.

> **Modelo mental:** en un `LEFT JOIN`, el motor primero conserva cada fila de la tabla izquierda emparejando `NULL` cuando no hay coincidencia a la derecha; si pones condiciones de la tabla derecha en el `WHERE` final, el `WHERE` descarta los `NULL` después de unir. Las condiciones sobre la tabla opcional van dentro del `ON`.

#### Cómo funciona

```mermaid
flowchart LR
  R["Repartidores (izquierda)"] -->|"ON r.id = e.repartidor_id AND e.fecha = hoy"| Keep["Conserva repartidores sin entregas (NULL)"]
  R -->|"Filtro puesto en WHERE e.fecha = hoy"| Drop["Descarta NULL: equivale a INNER JOIN"]
```

Partiendo de la tabla izquierda `repartidores`, el lugar donde colocas el filtro temporal `e.fecha = hoy` cambia por completo el resultado de un `LEFT JOIN`. Si lo incluyes dentro de la cláusula `ON`, el motor filtra `entregas` durante el emparejamiento y conserva con `NULL` a los repartidores sin entregas hoy (que `COUNT(e.id)` contará como `0`). En cambio, mover `e.fecha = hoy` al `WHERE` se evalúa después de unir y descarta todos los `NULL`, degradando silenciosamente la consulta a un `INNER JOIN` que oculta a quienes no registraron actividad.

#### Glosario del tema
- **Cardinalidad (1:N vs N:M):** relación cuantitativa entre filas de dos tablas; unir dos tablas 1:N distintas antes de agregar multiplica filas erróneamente.
- **`LEFT JOIN ... ON`:** conserva todas las filas de la izquierda aplicando las condiciones del lado derecho durante el emparejamiento, antes de filtrar resultados globales.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Ejecuta este ejemplo en PostgreSQL comparando dónde colocar el filtro temporal en un `LEFT JOIN`:

```sql
CREATE TEMP TABLE repartidores (id INT PRIMARY KEY, nombre TEXT NOT NULL);
CREATE TEMP TABLE entregas (id INT PRIMARY KEY, repartidor_id INT REFERENCES repartidores(id), estado TEXT, fecha DATE);

INSERT INTO repartidores VALUES (1, 'Ana'), (2, 'Luis');
INSERT INTO entregas VALUES (10, 1, 'ENTREGADO', CURRENT_DATE), (11, 2, 'ENTREGADO', CURRENT_DATE - 1);

-- CORRECTO: Luis aparece con 0 entregas hoy
SELECT r.nombre, COUNT(e.id) AS entregas_hoy
FROM repartidores r
LEFT JOIN entregas e
  ON e.repartidor_id = r.id AND e.fecha = CURRENT_DATE
GROUP BY r.id, r.nombre
ORDER BY r.id;
```

> **Trampa común:** usar `COUNT(*)` junto con `LEFT JOIN` cuenta `1` aunque la fila derecha sea `NULL`. Usa siempre `COUNT(e.id)` sobre una columna no nula de la tabla derecha para obtener `0` real.

#### Ejercicio verificable 1
Al usar `LEFT JOIN repartidores r ON ...` junto a `GROUP BY r.id`, ¿qué expresión devuelve `0` para un repartidor sin entregas en lugar de `1`?

**Respuesta esperada:** COUNT(e.id)|COUNT(id)
</details>

### Tema 2: CTEs (`WITH`) y funciones de ventana (`OVER`, `PARTITION BY`) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- encadenar transformaciones legibles con Expresiones de Tabla Común (`WITH`);
- calcular rankings (`ROW_NUMBER`, `DENSE_RANK`) y totales acumulados con `OVER (PARTITION BY ... ORDER BY ...)`;
- distinguir cuándo usar `GROUP BY` frente a una ventana que preserva cada fila.

> **Problema real:** quieres mostrar cada envío individual junto al peso promedio de su ruta y el puesto que ocupa por peso dentro de esa ruta; con `GROUP BY` colapsarías los envíos individuales y perderías el detalle fila por fila.

> **Modelo mental:** `GROUP BY` comprime muchas filas en un solo resumen como cerrar un expediente; una función de ventana abre una ventanita alrededor de cada fila, mira a sus vecinas de la misma partición, anota el cálculo y deja intacta la fila original.

#### Cómo funciona

```mermaid
flowchart LR
  Rows["Filas de entregas"] -->|"GROUP BY zona"| Collapsed["1 fila por zona (pierde detalle)"]
  Rows -->|"OVER (PARTITION BY zona ORDER BY peso DESC)"| Windowed["Conserva cada entrega + ranking y acumulado"]
```

Sobre un mismo conjunto de filas de entregas, `GROUP BY zona` y una función de ventana toman caminos opuestos en cuanto a granularidad. `GROUP BY` colapsa todas las entregas de cada zona en una sola fila resumida, perdiendo el detalle individual de cada envío. Con `OVER (PARTITION BY zona ORDER BY peso DESC)`, el motor agrupa lógicamente por zona y ordena por peso para calcular `DENSE_RANK()`, `SUM()` acumulado o `LAG()` **sin eliminar ninguna fila**; luego puedes envolver ese resultado en una CTE (`WITH`) para filtrar el top por zona.

#### Glosario del tema
- **CTE (*Common Table Expression*):** consulta temporal con nombre definida mediante `WITH ... AS (...)` válida únicamente dentro de la sentencia SQL actual.
- **Función de ventana:** cálculo (`ROW_NUMBER()`, `SUM() OVER (...)`, `LAG()`) evaluado sobre un subconjunto lógico de filas definido por `PARTITION BY` y ordenado por `ORDER BY`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Calcula con una ventana el ranking por zona y la diferencia respecto al envío inmediatamente anterior usando `LAG()`:

```sql
WITH metricas AS (
  SELECT
    id,
    zona,
    peso_kg,
    DENSE_RANK() OVER (PARTITION BY zona ORDER BY peso_kg DESC) AS puesto_zona,
    SUM(peso_kg) OVER (PARTITION BY zona ORDER BY id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS peso_acumulado,
    peso_kg - LAG(peso_kg) OVER (PARTITION BY zona ORDER BY id) AS delta_anterior
  FROM (VALUES
    (1, 'Norte', 12.5),
    (2, 'Norte', 18.0),
    (3, 'Sur',   9.0),
    (4, 'Norte', 18.0)
  ) AS t(id, zona, peso_kg)
)
SELECT * FROM metricas WHERE puesto_zona <= 2 ORDER BY zona, puesto_zona, id;
```

> **Trampa común:** intentar filtrar una función de ventana directamente en `WHERE` (`WHERE ROW_NUMBER() OVER (...) = 1`) provoca error de sintaxis porque el `WHERE` se evalúa *antes* que `OVER()`. Envuélvela siempre en una CTE (`WITH`) y filtra fuera.

#### Ejercicio verificable 2
Si dos envíos empatan en el peso máximo (`18.0`) y usas `DENSE_RANK() OVER (ORDER BY peso_kg DESC)`, ¿qué rango recibe el siguiente envío de `12.5`?

**Respuesta esperada:** 2
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Escribe una consulta con CTE + `ROW_NUMBER() OVER (PARTITION BY cliente_id ORDER BY creado_en DESC)` para obtener únicamente el último pedido de cada cliente sin usar subconsultas correlacionadas.
