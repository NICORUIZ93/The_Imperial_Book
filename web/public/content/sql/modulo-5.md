# Módulo 5: Funciones de ventana (*Window Functions*) para analítica real

> **Tu punto de partida real:** Ya sabes agrupar con `GROUP BY` reduciendo muchas filas a un resumen. Ahora dominarás las funciones de ventana (`OVER`, `PARTITION BY`, `ROW_NUMBER`, `LAG`/`LEAD` y `ROWS BETWEEN`), que calculan rankings, acumulados y comparaciones contra días anteriores **sin colapsar ni perder las filas individuales**.

> **De dónde venimos:** En el [Módulo 4: JOINs y CTEs](/curso/sql/4) cerraste *Consultas multi-tabla con CTEs encadenadas y árbol jerárquico recursivo verificable*. Ahora abres `~/labs/sql/m5` dentro del proyecto **Base de datos de Tienda Aurora** para dar el siguiente paso lógico: **Funciones de ventana (Window Functions) para analítica real**.

## Aprende construyendo

### Tema 1: `OVER ()` y `PARTITION BY` frente a `GROUP BY` · Integración · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar la diferencia fundamental entre `GROUP BY` (colapsa filas) y `OVER (...)` (conserva cada fila);
- calcular porcentajes de contribución y totales por departamento usando `SUM(x) OVER (PARTITION BY dep)`;
- combinar cálculos globales y particionados en la misma consulta sin hacer múltiples subconsultas.

> **Antes de seguir:** Si necesitas ver **cada venta individual** y al lado qué porcentaje representa del total de su categoría, `GROUP BY` solo no puede hacerlo porque colapsa las ventas individuales en una fila por categoría. Las *window functions* resuelven exactamente eso.

> **Problema real:** Para mostrar cada pago junto al total acumulado del cliente, escribes una subconsulta correlacionada que vuelve a leer la tabla `pagos` por cada fila (`O(n^2)`), tardando minutos con 100 000 filas.

> **Modelo mental:** Imagina cada fila mirando a través de una **ventana** hacia sus compañeras del mismo grupo (`PARTITION BY`): calcula la suma o promedio de esa ventana y anota el resultado en una columna extra **sin fusionar ni borrar ninguna fila original**.

#### Cómo funciona

```mermaid
flowchart LR
  Rows["Filas originales (5 ventas)"] --> Group["GROUP BY -> colapsa a 2 filas resumen"]
  Rows --> Win["SUM() OVER (PARTITION BY cat) -> conserva las 5 filas + total de su grupo"]
```

1. **`OVER ()` vacío:** La ventana abarca toda la tabla resultante (ideal para calcular `% del total global`).
2. **`OVER (PARTITION BY col)`:** Crea sub-ventanas separadas por categoría o usuario manteniendo intacta cada fila original.
3. **Evaluación posterior al `WHERE`:** Las funciones de ventana solo ven las filas que sobrevivieron al `WHERE` y `GROUP BY`; por eso si quieres filtrar por el resultado de una ventana, la envuelves en una CTE.

#### Glosario del tema
- **Función de ventana (*Window Function*):** Función que calcula un valor sobre un conjunto de filas relacionadas con la fila actual mediante la cláusula `OVER (...)` sin colapsarlas.
- **`PARTITION BY`:** Cláusula dentro de `OVER (...)` que divide las filas en particiones independientes (como `GROUP BY`, pero sin fusionar filas).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Base de datos de Tienda Aurora** · Carpeta `~/labs/sql/m5` · Archivo/entorno `consulta.sql` · Estado previo: arrancas limpio en `~/labs/sql/m5` tras completar la preparación inicial del capítulo · Ejecución: `sqlite3 ~/labs/sql/m5/aurora.db < consulta.sql`.

Calcula por cada venta su proporción frente al total de su propia categoría y frente al total global en un único escaneo:

```sql
CREATE TEMP TABLE ingresos (
  id INT PRIMARY KEY,
  categoria TEXT NOT NULL,
  fecha DATE NOT NULL,
  monto INT NOT NULL
);

INSERT INTO ingresos VALUES
  (1, 'Cloud', '2026-01-01', 400),
  (2, 'Cloud', '2026-01-02', 600),
  (3, 'Cursos', '2026-01-01', 300),
  (4, 'Cursos', '2026-01-02', 200);

SELECT
  id,
  categoria,
  monto,
  SUM(monto) OVER (PARTITION BY categoria) AS total_categoria,
  ROUND(100.0 * monto / SUM(monto) OVER (), 1) AS pct_global
FROM ingresos
ORDER BY id;
```

> **Salida esperada:** Conserva las 4 filas: `Cloud` muestra `total_categoria = 1000` (pct `26.7` y `40.0`), `Cursos` muestra `total_categoria = 500` (pct `20.0` y `13.3`).

> **Trampa común:** Intentar escribir `WHERE ROW_NUMBER() OVER (...) = 1` directamente en el mismo nivel. SQL evalúa `WHERE` antes que las funciones de ventana; debes calcular la ventana en una CTE (`WITH`) y filtrar después en el `SELECT` externo.

> **Si algo falla:**
> - **División entera devuelve `0` en `monto / SUM(...)`:** Multiplica el numerador por `100.0` (`100.0 * monto`) antes de dividir entre la ventana.

> **Dudas frecuentes:**
> - *¿Puedo usar `COUNT(*) OVER ()` para saber cuántas filas totales habría sin `LIMIT`?* En tablas moderadas sí, aunque sobre millones de filas obliga a contar el conjunto completo antes de limitar.

#### Ejercicio verificable 1
¿Cuántas filas devuelve una consulta sobre una tabla de 12 registros si añades `AVG(monto) OVER (PARTITION BY categoria)` sin usar `GROUP BY` ni `LIMIT`?

**Respuesta esperada:** 12
</details>

### Tema 2: Rankings (`ROW_NUMBER`, `RANK`, `DENSE_RANK`) y "Top-N por grupo" · Integración · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir exactamente cómo manejan los empates **`ROW_NUMBER`**, **`RANK`** y **`DENSE_RANK`**;
- resolver el clásico **"Top 1 o Top 3 por categoría / cliente más reciente"** mediante `PARTITION BY` + `ORDER BY` dentro de `OVER`;
- elegir correctamente orden determinista con columna de desempate en `ROW_NUMBER`.

> **Antes de seguir:** `ORDER BY` dentro de `OVER (PARTITION BY ... ORDER BY ...)` dicta únicamente el orden dentro de la ventana para enumerar o acumular; **no** garantiza el orden final de presentación si no pones un `ORDER BY` externo cuando lo necesites.

> **Problema real:** Necesitas obtener **el último pedido de cada cliente** para un dashboard; `GROUP BY cliente_id` con `MAX(fecha)` te da la fecha máxima, pero no te permite recuperar con facilidad el `estado`, `importe` ni `id` exacto de esa última fila sin una subconsulta engorrosa.

> **Modelo mental:** Imagina una carrera con empate en 1er lugar (`100, 100, 90`):
> - **`ROW_NUMBER()`** fuerza números únicos sin piedad (`1, 2, 3`).
> - **`RANK()`** premia el empate pero deja hueco (`1, 1, 3`).
> - **`DENSE_RANK()`** premia el empate sin dejar huecos (`1, 1, 2`).

#### Cómo funciona

```mermaid
flowchart LR
  Pts["Valores: 100, 100, 90"] --> RN["ROW_NUMBER -> 1, 2, 3"]
  Pts --> RK["RANK -> 1, 1, 3"]
  Pts --> DR["DENSE_RANK -> 1, 1, 2"]
```

1. **Top-N por grupo:** Combina `ROW_NUMBER() OVER (PARTITION BY cliente_id ORDER BY fecha DESC, id DESC) AS rn` dentro de una CTE y filtra `WHERE rn = 1` (o `<= 3`) afuera.
2. **Desempate estable:** Añadir `, id DESC` al `ORDER BY` asegura que ante dos fechas idénticas el orden jamás cambie entre ejecuciones.

#### Glosario del tema
- **Top-N por grupo:** Patrón que selecciona las primeras `N` filas de cada partición usando `ROW_NUMBER()` / `DENSE_RANK()` en una CTE filtrada luego externamente.
- **`DENSE_RANK()`:** Función de ventana que asigna rangos consecutivos sin saltos numéricos tras empates.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Base de datos de Tienda Aurora** · Carpeta `~/labs/sql/m5` · Archivo/entorno `consulta.sql` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/sql/m5` · Ejecución: `sqlite3 ~/labs/sql/m5/aurora.db < consulta.sql`.

Compara los tres tipos de ranking frente a empates y extrae el ingreso más reciente de cada categoría:

```sql
WITH ventas_rank AS (
  SELECT
    id,
    categoria,
    fecha,
    monto,
    ROW_NUMBER() OVER (PARTITION BY categoria ORDER BY fecha DESC, id DESC) AS rn_reciente,
    RANK() OVER (ORDER BY monto DESC) AS rnk_global,
    DENSE_RANK() OVER (ORDER BY monto DESC) AS dense_global
  FROM ingresos
)
SELECT * FROM ventas_rank WHERE rn_reciente = 1;
```

> **Salida esperada:** Exactamente **1 fila por categoría** (la fecha más reciente de `Cloud` con `monto = 600` y de `Cursos` con `monto = 200`).

> **Trampa común:** Usar `ROW_NUMBER()` cuando el negocio quiere "los 3 mejores salarios" permitiendo empates reales en 3er lugar; `ROW_NUMBER()` corta arbitrariamente a uno de los empatados. En empates justos usa `DENSE_RANK() <= 3`.

> **Si algo falla:**
> - **En un empate `ROW_NUMBER` me cambia cuál fila elige:** Añade la clave primaria (`id DESC`) al final del `ORDER BY` de la ventana para volver el desempate 100 % determinista.

> **Dudas frecuentes:**
> - *¿PostgreSQL tiene otra forma de hacer Top-1 por grupo?* Sí, PostgreSQL ofrece el atajo no estándar `SELECT DISTINCT ON (categoria) ... ORDER BY categoria, fecha DESC`, aunque `ROW_NUMBER()` en CTE es portable a todos los motores modernos.

#### Ejercicio verificable 2
Dada la secuencia ordenada descendentemente `(500, 500, 300)`, ¿qué valores asigna `DENSE_RANK()`?

**Respuesta esperada:** 1, 1, 2
</details>

### Tema 3: `LAG`, `LEAD` y marcos deslizantes (`ROWS BETWEEN`) · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- comparar cada fila con la fila anterior (**`LAG`**) o siguiente (**`LEAD`**) para calcular variaciones día a día;
- calcular acumulados progresivos (*running totals*) y promedios móviles (*moving averages*);
- distinguir el comportamiento por defecto de `RANGE BETWEEN` (junta empates) frente a **`ROWS BETWEEN`**.

> **Antes de seguir:** `LAG(col, 1, 0)` mira una posición atrás dentro de la partición ordenando por fecha (devolviendo `0` en la primera fila donde no hay fila previa).

> **Problema real:** Necesitas calcular la ganancia acumulada día por día y la media móvil de los últimos 3 días; si no especificas marco `ROWS BETWEEN`, el orden con fechas repetidas suma los empates todos juntos en bloque o se comporta distinto a lo esperado.

> **Modelo mental:** Mientras `PARTITION BY` elige el grupo y `ORDER BY` ordena la fila india, **`ROWS BETWEEN 2 PRECEDING AND CURRENT ROW`** dibuja un **marco deslizante** de tamaño exacto (tú y las 2 personas delante de ti en la fila) que avanza renglón por renglón.

#### Cómo funciona

```mermaid
flowchart LR
  Cur["Fila actual (día t)"] -->|"LAG(monto, 1)"| Prev["Mira día t-1 (variación diaria)"]
  Cur -->|"SUM(monto) OVER (ORDER BY fecha ROWS UNBOUNDED PRECEDING)"| Run["Acumulado progresivo (Running Total)"]
  Cur -->|"AVG(monto) OVER (... ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)"| Mov["Promedio móvil últimos 3 días"]
```

1. **Comparación temporal (`LAG`/`LEAD`):** Elimina auto-cruces complejos (`SELF JOIN`) sobre calendarios con huecos de fin de semana.
2. **Acumulado progresivo:** Con `ORDER BY fecha ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`, cada día acumula la suma histórica desde el primer registro hasta hoy.
3. **Media móvil exacta (`ROWS BETWEEN`):** Garantiza contar exactamente `N` filas físicas, no rangos lógicos con empates.

#### Glosario del tema
- **`LAG` / `LEAD`:** Funciones de ventana de desplazamiento que leen valores de `k` filas atrás o adelante en el orden de la ventana sin necesidad de `SELF JOIN`.
- **Window Frame (`ROWS BETWEEN ...`):** Subconjunto móvil de filas alrededor de la fila actual sobre el que se evalúa la función agregada.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Base de datos de Tienda Aurora** · Carpeta `~/labs/sql/m5` · Archivo/entorno `consulta.sql` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/sql/m5` · Ejecución: `sqlite3 ~/labs/sql/m5/aurora.db < consulta.sql`.

Calcula variación frente al registro previo del mismo grupo (`LAG`) y acumulado progresivo real (`ROWS BETWEEN`):

```sql
SELECT
  categoria,
  fecha,
  monto,
  monto - LAG(monto, 1, monto) OVER (PARTITION BY categoria ORDER BY fecha, id) AS delta_vs_anterior,
  SUM(monto) OVER (
    PARTITION BY categoria
    ORDER BY fecha, id
    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
  ) AS acumulado_categoria
FROM ingresos
ORDER BY categoria, fecha, id;
```

> **Salida esperada:** En `Cloud`: día 1 (`400`, delta `0`, acum `400`), día 2 (`600`, delta `+200`, acum `1000`). En `Cursos`: día 1 (`300`, delta `0`, acum `300`), día 2 (`200`, delta `-100`, acum `500`).

> **Trampa común:** Usar `SUM(monto) OVER (ORDER BY fecha)` sin especificar `ROWS BETWEEN ...` cuando hay dos operaciones en la misma `fecha`: por defecto SQL usa `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`, tratando todas las fechas repetidas a la vez como un empate en lugar de acumular fila por fila.

> **Si algo falla:**
> - **En la primera fila `LAG(monto)` devuelve `NULL` y rompe la resta:** Pasa el tercer argumento como valor por defecto (`LAG(monto, 1, 0)` o envuélvelo con `COALESCE`).

> **Dudas frecuentes:**
> - *¿Funciona exactamente igual `OVER (ORDER BY ...) ROWS BETWEEN ...` en SQLite y PostgreSQL?* Sí, SQLite soporta toda la especificación moderna de funciones de ventana y marcos desde la versión `3.25` (año 2018).

#### Ejercicio verificable 3
Para calcular una media móvil exacta tomando la fila actual y únicamente las 2 filas anteriores de la partición ordenada, ¿qué especificación de marco debes escribir dentro de `OVER (...)`?

**Respuesta esperada:** ROWS BETWEEN 2 PRECEDING AND CURRENT ROW
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Resuelve analítica en SQL puro:
1. Ranking `DENSE_RANK()` de productos por precio y % acumulado del valor de inventario.
2. Consulta Top-1 por categoría usando `ROW_NUMBER()` en una CTE.
3. Serie diaria con `LAG` para detectar caídas mayores al 20 % respecto al registro anterior.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Suite analítica con Top-N por grupo, delta diario con LAG y acumulado progresivo* en `~/labs/sql/m5`. En el [Módulo 6: Índices y rendimiento](/curso/sql/6) tomarás exactamente esta base para construir **Índices B-Tree, EXPLAIN ANALYZE y optimización real**.
