# Módulo 6: Subconsultas, EXISTS y consultas legibles con CTEs (WITH y recursivas)

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Subconsultas, EXISTS y consultas legibles con CTEs (WITH y recursivas)**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Subconsultas con EXISTS frente a IN (y la trampa de NOT IN con NULL)**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Subconsultas, EXISTS y consultas legibles con CTEs (WITH y recursivas)**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Una base de datos relacional opera sobre **conjuntos y álgebra relacional**, no fila por fila como un bucle imperativo. Las cláusulas `FROM`, `JOIN`, `WHERE`, `GROUP BY`, `HAVING` y `SELECT` tienen un orden lógico de evaluación distinto al orden en que las escribes; comprender ese orden y cómo el optimizador usa los índices (B-Tree) evita errores silenciosos y consultas lentas. En este módulo aplicas exactamente ese principio al trabajar con **Subconsultas, EXISTS y consultas legibles con CTEs (WITH y recursivas)**.

**Ficha conceptual (las 5 preguntas clave para Subconsultas, EXISTS y consultas legibles con CTEs (WITH y recursivas)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Subconsultas, EXISTS y consultas legibles con CTEs (WITH y recursivas)** dentro de `sql`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Subconsultas, EXISTS y consultas legibles con CTEs (WITH y recursivas)** en proyectos de sql. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `sql`. |
| **Por qué se aplica aquí** | Porque dominar **Subconsultas, EXISTS y consultas legibles con CTEs (WITH y recursivas)** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Subconsultas, EXISTS y consultas legibles con CTEs (WITH y recursivas)**. |


### Tema 1: Subconsultas con EXISTS frente a IN (y la trampa de NOT IN con NULL) · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- preferir `not exists` sobre `not in` siempre: Inmune a `NULL` y más fácil de optimizar para el motor
- encontrar productos sin ventas en `aurora.db`: Detecta el Monitor (`MON-005`) al instante
- entender subconsultas escalares: Como comparar contra `(SELECT AVG(precio_centavos) FROM productos)`

**Problema real:** Una consulta `WHERE id NOT IN (SELECT producto_id FROM ...)` devuelve CERO filas si tan solo una fila de la subconsulta contiene `NULL`.

**Modelo mental:** `EXISTS` pregunta «¿existe al menos una fila que cumpla esto?» y se detiene apenas encuentra la primera coincidencia, además de ser inmune a la trampa de `NULL`.

#### Cómo funciona

```mermaid
flowchart LR
  Prod["productos pr"] -->|"NOT EXISTS en items_pedido"| Never["Productos nunca vendidos"]
```

1. **Preferir `NOT EXISTS` sobre `NOT IN` siempre:** Inmune a `NULL` y más fácil de optimizar para el motor.
2. **Encontrar productos sin ventas en `aurora.db`:** Detecta el Monitor (`MON-005`) al instante.
3. **Entender subconsultas escalares:** Como comparar contra `(SELECT AVG(precio_centavos) FROM productos)`.

#### Conceptos clave
- **`EXISTS` / `NOT EXISTS`:** Predicado booleano que verifica si una subconsulta correlacionada devuelve al menos una fila.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/sql/tienda-aurora` y crea o actualiza `19_not_exists.sql`:

```sql
SELECT pr.sku, pr.nombre
FROM productos pr
WHERE NOT EXISTS (
  SELECT 1
  FROM items_pedido i
  WHERE i.producto_id = pr.id
);
```

Ejecuta en tu terminal dentro de `~/labs/sql/tienda-aurora`:

```bash
sqlite3 -header -column aurora.db < 19_not_exists.sql
```

Devuelve `MON-005` (Monitor 27 pulgadas), que todavía no figura en ningún `items_pedido`.

**Salida esperada:**
```text
sku      nombre
MON-005  Monitor 27 pulgadas
```

> **Trampa común:** Usar `NOT IN` sobre una columna nullable: `x NOT IN (1, NULL)` evalúa `x <> 1 AND x <> NULL`, lo cual nunca es `TRUE`.

**Si algo falla:**
- **¿Qué significa `SELECT 1` dentro de `EXISTS`?** Solo indica presencia de fila; el motor ni siquiera lee columnas innecesarias.

#### Ejercicio verificable 1
¿Por qué `NOT EXISTS` es más seguro que `NOT IN` cuando la subconsulta puede devolver valores `NULL`?

**Respuesta esperada:** Porque NOT IN devuelve cero filas si aparece cualquier NULL en la subconsulta, mientras NOT EXISTS maneja NULL correctamente

</details>

### Tema 2: CTEs (WITH): dividir consultas complejas en pasos legibles · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- encadenar múltiples ctes separadas por coma: Cada paso puede leer el anterior de arriba hacia abajo
- evitar repetir la misma expresión agregada varias veces: Calcula una sola vez y reutiliza
- ejecutar el ranking de gasto por cliente en `aurora.db`: Muestra cuánto ha gastado cada cliente en total

**Problema real:** Un analista hereda una consulta de 90 líneas con 4 niveles de paréntesis anidados y tarda 2 horas en cambiar un filtro.

**Modelo mental:** Una CTE es como crear variables intermedias con nombre claro: paso 1 calcula `totales_por_pedido`, paso 2 suma `gasto_por_cliente` y al final haces un `SELECT` limpio.

#### Cómo funciona

```mermaid
flowchart LR
  C1["CTE 1: totales_pedido"] --> C2["CTE 2: gasto_cliente"] --> Out["SELECT clientes sobre promedio"]
```

1. **Encadenar múltiples CTEs separadas por coma:** Cada paso puede leer el anterior de arriba hacia abajo.
2. **Evitar repetir la misma expresión agregada varias veces:** Calcula una sola vez y reutiliza.
3. **Ejecutar el ranking de gasto por cliente en `aurora.db`:** Muestra cuánto ha gastado cada cliente en total.

#### Conceptos clave
- **CTE (Common Table Expression):** Consulta temporal con nombre definida mediante `WITH` que vive durante la ejecución de una sentencia SQL.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/sql/tienda-aurora` y crea o actualiza `20_cte_gasto_clientes.sql`:

```sql
WITH totales_pedido AS (
  SELECT pedido_id,
         SUM(cantidad * precio_unitario_centavos) AS total_centavos
  FROM items_pedido
  GROUP BY pedido_id
),
gasto_cliente AS (
  SELECT c.id, c.nombre,
         COALESCE(SUM(tp.total_centavos), 0) AS total_gastado_centavos
  FROM clientes c
  LEFT JOIN pedidos p ON p.cliente_id = c.id
  LEFT JOIN totales_pedido tp ON tp.pedido_id = p.id
  GROUP BY c.id, c.nombre
)
SELECT nombre, ROUND(total_gastado_centavos / 100.0, 2) AS gasto_usd
FROM gasto_cliente
ORDER BY total_gastado_centavos DESC;
```

Ejecuta en tu terminal dentro de `~/labs/sql/tienda-aurora`:

```bash
sqlite3 -header -column aurora.db < 20_cte_gasto_clientes.sql
```

Además de ser clarísima, pre-agregar `totales_pedido` en la primera CTE evita cualquier riesgo de fan-out.

**Salida esperada:**
```text
Ana Lopez: 149.60 | Luis Perez: 83.90 | Sofia Ruiz: 0.0
```

> **Trampa común:** Olvidar que una CTE solo existe dentro de esa consulta puntual (si necesitas reutilizarla en 10 reportes, crea una `VIEW`).

**Si algo falla:**
- **En PostgreSQL 12+:** El optimizador puede hacer *inline* de CTEs automáticamente o materializarlas con `AS MATERIALIZED`.

#### Ejercicio verificable 2
¿Qué ventaja de legibilidad y corrección aporta pre-agregar en una CTE `totales_pedido` antes de unir con `clientes`?

**Respuesta esperada:** Divide la consulta en pasos claros y evita la multiplicación accidental de filas (fan-out) al sumar totales

</details>

### Tema 3: CTEs recursivas: recorrer jerarquías y generar series de fechas · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- definir el caso base y la condición de parada: Sin condición de parada (`WHERE fecha < ...`), el ciclo nunca termina
- usar `union all` (más rápido que `union`): Evita deduplicación innecesaria en series
- generar una serie de 5 días para reportes continuos: Luego haces `LEFT JOIN` contra tus ventas diarias para mostrar `0` en días sin ventas

**Problema real:** Un reporte diario omite los días sin ventas en la gráfica porque solo existen filas en los días con pedidos.

**Modelo mental:** Una CTE recursiva tiene 2 piezas unidas por `UNION ALL`: el **caso base** (dónde empiezas) y el **paso recursivo** (cómo avanzas un nivel más) con una condición de parada clara.

#### Cómo funciona

```mermaid
flowchart LR
  Base["Caso base: día 1"] -->|"UNION ALL (+1 día)"| Step["Hasta día 7"]
```

1. **Definir el caso base y la condición de parada:** Sin condición de parada (`WHERE fecha < ...`), el ciclo nunca termina.
2. **Usar `UNION ALL` (más rápido que `UNION`):** Evita deduplicación innecesaria en series.
3. **Generar una serie de 5 días para reportes continuos:** Luego haces `LEFT JOIN` contra tus ventas diarias para mostrar `0` en días sin ventas.

#### Conceptos clave
- **`WITH RECURSIVE`:** CTE capaz de referenciarse a sí misma para recorrer árboles, grafos o generar secuencias.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/sql/tienda-aurora` y crea o actualiza `21_cte_recursiva_dias.sql`:

```sql
WITH RECURSIVE calendario(dia) AS (
  SELECT DATE('2026-02-14')
  UNION ALL
  SELECT DATE(dia, '+1 day')
  FROM calendario
  WHERE dia < '2026-02-18'
)
SELECT c.dia, COUNT(p.id) AS pedidos_del_dia
FROM calendario c
LEFT JOIN pedidos p ON p.creado_en = c.dia
GROUP BY c.dia
ORDER BY c.dia;
```

Ejecuta en tu terminal dentro de `~/labs/sql/tienda-aurora`:

```bash
sqlite3 -header -column aurora.db < 21_cte_recursiva_dias.sql
```

Muestra los 5 días consecutivos (`2026-02-14` a `2026-02-18`), con `1` pedido el día 14 y `0` en los días sin ventas.

**Salida esperada:**
```text
5 filas del 2026-02-14 (1) al 2026-02-18 (0)
```

**Trampa común:** Olvidar la condición de parada `WHERE dia < ...` o tener ciclos en un grafo padre-hijo sin limitar profundidad.

**Si algo falla:**
- **En PostgreSQL:** Para series de fechas puedes usar la función nativa `generate_series("2026-02-14"::date, "2026-02-18"::date, "1 day")`.

#### Ejercicio verificable 3
¿Qué dos partes obligatorias componen una CTE recursiva (`WITH RECURSIVE`)?

**Respuesta esperada:** Un caso base inicial y un paso recursivo unido con UNION ALL con condición de parada

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Subconsultas con EXISTS frente a IN (y la trampa de NOT IN con NULL)**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Subconsultas, EXISTS y consultas legibles con CTEs (WITH y recursivas)** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Una consulta filtra `WHERE fecha_baja = NULL` y devuelve 0 filas aunque hay decenas de registros sin fecha de baja. ¿Por qué `= NULL` siempre evalúa a `UNKNOWN` frente a `IS NULL`?

#### Procedimiento recomendado antes de programar (Subconsultas, EXISTS y consultas legibles con CTEs (WITH y recursivas))

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Subconsultas, EXISTS y consultas legibles con CTEs (WITH y recursivas)** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Subconsultas, EXISTS y consultas legibles con CTEs (WITH y recursivas)** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Subconsultas, EXISTS y consultas legibles con CTEs (WITH y recursivas)** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Subconsultas, EXISTS y consultas legibles con CTEs (WITH y recursivas)** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Subconsultas, EXISTS y consultas legibles con CTEs (WITH y recursivas)** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Subconsultas, EXISTS y consultas legibles con CTEs (WITH y recursivas)** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 5](/curso/sql/5) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 7](/curso/sql/7).
