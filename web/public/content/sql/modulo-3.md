# Módulo 3: Resumir datos con agregaciones: COUNT, SUM, AVG, GROUP BY y HAVING

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Resumir datos con agregaciones: COUNT, SUM, AVG, GROUP BY y HAVING**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Funciones de agregación: COUNT, SUM, AVG, MIN y MAX**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Resumir datos con agregaciones: COUNT, SUM, AVG, GROUP BY y HAVING**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Una base de datos relacional opera sobre **conjuntos y álgebra relacional**, no fila por fila como un bucle imperativo. Las cláusulas `FROM`, `JOIN`, `WHERE`, `GROUP BY`, `HAVING` y `SELECT` tienen un orden lógico de evaluación distinto al orden en que las escribes; comprender ese orden y cómo el optimizador usa los índices (B-Tree) evita errores silenciosos y consultas lentas. En este módulo aplicas exactamente ese principio al trabajar con **Resumir datos con agregaciones: COUNT, SUM, AVG, GROUP BY y HAVING**.

**Ficha conceptual (las 5 preguntas clave para Resumir datos con agregaciones: COUNT, SUM, AVG, GROUP BY y HAVING):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Resumir datos con agregaciones: COUNT, SUM, AVG, GROUP BY y HAVING** dentro de `sql`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Resumir datos con agregaciones: COUNT, SUM, AVG, GROUP BY y HAVING** en proyectos de sql. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `sql`. |
| **Por qué se aplica aquí** | Porque dominar **Resumir datos con agregaciones: COUNT, SUM, AVG, GROUP BY y HAVING** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Resumir datos con agregaciones: COUNT, SUM, AVG, GROUP BY y HAVING**. |


### Tema 1: Funciones de agregación: COUNT, SUM, AVG, MIN y MAX · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- distinguir `count(*)` de `count(columna)`: `COUNT(columna)` omite filas donde esa columna es `NULL`
- calcular valor total del inventario `sum(precio_centavos * stock)`: Una sola pasada ultra rápida en el motor SQL
- ver mínimo y máximo con `min` y `max`: Útiles para rangos de precio y fechas

**Problema real:** Cargar toda la tabla en memoria de Java/JS solo para sumar un total tumba el servidor cuando hay millones de registros.

**Modelo mental:** Las funciones de agregación colapsan muchas filas en un solo número resumen.

#### Cómo funciona

```mermaid
flowchart LR
  Rows["5 filas de productos"] --> Agg["COUNT / SUM / AVG / MIN / MAX"] --> One["1 fila resumen"]
```

1. **Distinguir `COUNT(*)` de `COUNT(columna)`:** `COUNT(columna)` omite filas donde esa columna es `NULL`.
2. **Calcular valor total del inventario `SUM(precio_centavos * stock)`:** Una sola pasada ultra rápida en el motor SQL.
3. **Ver mínimo y máximo con `MIN` y `MAX`:** Útiles para rangos de precio y fechas.

#### Conceptos clave
- **Agregación:** Operación que combina múltiples filas en un único resultado resumido.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/sql/tienda-aurora` y crea o actualiza `10_agregaciones.sql`:

```sql
SELECT COUNT(*) AS total_productos,
       SUM(stock) AS unidades_totales,
       ROUND(SUM(precio_centavos * stock) / 100.0, 2) AS valor_inventario_usd,
       ROUND(AVG(precio_centavos) / 100.0, 2) AS precio_promedio_usd
FROM productos;
```

Ejecuta en tu terminal dentro de `~/labs/sql/tienda-aurora`:

```bash
sqlite3 -header -column aurora.db < 10_agregaciones.sql
```

En una sola consulta obtienes el panorama financiero completo de Tienda Aurora.

**Salida esperada:**
```text
1 fila con total_productos=5, unidades_totales, valor_inventario_usd y precio_promedio_usd
```

> **Trampa común:** Mezclar columnas sin agregar (`SELECT nombre, SUM(stock)`) sin `GROUP BY`: en PostgreSQL lanza error inmediato y en SQLite devuelve un `nombre` arbitrario.

**Si algo falla:**
- **Resultado `NULL` en `SUM`:** Si ninguna fila cumple el `WHERE`, `SUM` devuelve `NULL`; envuélvelo en `COALESCE(SUM(...), 0)`.

#### Ejercicio verificable 1
¿Qué diferencia existe entre `COUNT(*)` y `COUNT(descuento_pct)`?

**Respuesta esperada:** COUNT(*) cuenta todas las filas incluyendo NULL, mientras COUNT(descuento_pct) cuenta solo las filas donde esa columna no es NULL

</details>

### Tema 2: Agrupar por categoría con GROUP BY · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- regla de oro de `group by`: Toda columna del `SELECT` debe estar en `GROUP BY` o dentro de una función agregada (`SUM`, `COUNT`, `MAX`...)
- ordenar grupos por su métrica (`order by valor_usd desc`): Muestra primero las categorías más importantes
- combinar con `where` previo: Filtra filas individuales antes de armar las cubetas

**Problema real:** Escribir 10 consultas separadas con `WHERE categoria = ...` es repetitivo y se queda obsoleto en cuanto nace una categoría nueva.

**Modelo mental:** `GROUP BY categoria` reparte tus filas en cubetas (una cubeta por categoría) y calcula `COUNT`, `SUM` y `AVG` dentro de cada cubeta por separado.

#### Cómo funciona

```mermaid
flowchart LR
  Rows["productos"] -->|"GROUP BY categoria"| B1["Bebidas"]
  Rows --> B2["Hogar"]
  Rows --> B3["Tecnologia"]
```

1. **Regla de oro de `GROUP BY`:** Toda columna del `SELECT` debe estar en `GROUP BY` o dentro de una función agregada (`SUM`, `COUNT`, `MAX`...).
2. **Ordenar grupos por su métrica (`ORDER BY valor_usd DESC`):** Muestra primero las categorías más importantes.
3. **Combinar con `WHERE` previo:** Filtra filas individuales antes de armar las cubetas.

#### Conceptos clave
- **`GROUP BY`:** Cláusula que particiona filas por valores iguales para calcular agregaciones por grupo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/sql/tienda-aurora` y crea o actualiza `11_group_by.sql`:

```sql
SELECT categoria,
       COUNT(*) AS cantidad_skus,
       SUM(stock) AS stock_total,
       ROUND(SUM(precio_centavos * stock) / 100.0, 2) AS valor_usd
FROM productos
GROUP BY categoria
ORDER BY valor_usd DESC;
```

Ejecuta en tu terminal dentro de `~/labs/sql/tienda-aurora`:

```bash
sqlite3 -header -column aurora.db < 11_group_by.sql
```

Ves exactamente cuánto dinero tiene invertido la tienda en Tecnología, Bebidas y Hogar.

**Salida esperada:**
```text
3 filas agrupadas: Tecnologia, Bebidas, Hogar ordenadas por valor_usd
```

> **Trampa común:** Agrupar por `nombre` en vez de `categoria` y esperar totales por categoría.

**Si algo falla:**
- **Error en PostgreSQL `must appear in the GROUP BY clause`:** Añade la columna faltante al `GROUP BY` o agrégala con `MAX`/`MIN`/`SUM`.

#### Ejercicio verificable 2
¿Qué regla deben cumplir todas las columnas que aparecen en `SELECT` cuando usas `GROUP BY`?

**Respuesta esperada:** Cada columna debe aparecer en el GROUP BY o estar envuelta dentro de una función de agregación

</details>

### Tema 3: WHERE vs HAVING: filtrar antes o después de agrupar · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar `where` para filtrar filas antes del grupo: Reduce trabajo antes de agrupar
- usar `having` solo para condiciones sobre agregaciones (`count`, `sum`, `avg`): Filtra grupos completos
- combinar ambos en la misma consulta: Muestra categorías activas con más de 1 SKU en inventario

**Problema real:** Escribir `WHERE COUNT(*) > 1` da error de sintaxis porque `WHERE` corre antes de agrupar.

**Modelo mental:** `WHERE` filtra **productos individuales** antes de meterlos a las cubetas; `HAVING` filtra **cubetas ya armadas** según su total o conteo.

#### Cómo funciona

```mermaid
flowchart LR
  W["WHERE stock > 0 (filas)"] --> G["GROUP BY categoria"] --> H["HAVING COUNT(*) >= 2 (grupos)"]
```

1. **Usar `WHERE` para filtrar filas antes del grupo:** Reduce trabajo antes de agrupar.
2. **Usar `HAVING` solo para condiciones sobre agregaciones (`COUNT`, `SUM`, `AVG`):** Filtra grupos completos.
3. **Combinar ambos en la misma consulta:** Muestra categorías activas con más de 1 SKU en inventario.

#### Conceptos clave
- **`HAVING`:** Cláusula que filtra grupos resultantes de `GROUP BY` evaluando expresiones agregadas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/sql/tienda-aurora` y crea o actualiza `12_having.sql`:

```sql
SELECT categoria, COUNT(*) AS skus, SUM(stock) AS stock_total
FROM productos
WHERE stock > 0
GROUP BY categoria
HAVING COUNT(*) >= 2;
```

Ejecuta en tu terminal dentro de `~/labs/sql/tienda-aurora`:

```bash
sqlite3 -header -column aurora.db < 12_having.sql
```

Solo `Tecnologia` cumple tener al menos 2 productos con stock positivo.

**Salida esperada:**
```text
categoria   skus  stock_total
Tecnologia  3     35
```

**Trampa común:** Poner en `HAVING` condiciones de filas normales (como `HAVING categoria = "Hogar"`): funciona a veces pero desperdicia CPU agrupando filas que debían descartarse antes en `WHERE`.

**Si algo falla:**
- **Recuerda el orden:** `SELECT -> FROM -> WHERE -> GROUP BY -> HAVING -> ORDER BY -> LIMIT`.

#### Ejercicio verificable 3
¿Cuál es la diferencia fundamental entre `WHERE` y `HAVING`?

**Respuesta esperada:** WHERE filtra filas individuales antes de agrupar y HAVING filtra grupos ya agregados después de GROUP BY

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Funciones de agregación: COUNT, SUM, AVG, MIN y MAX**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Resumir datos con agregaciones: COUNT, SUM, AVG, GROUP BY y HAVING** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Una consulta filtra `WHERE fecha_baja = NULL` y devuelve 0 filas aunque hay decenas de registros sin fecha de baja. ¿Por qué `= NULL` siempre evalúa a `UNKNOWN` frente a `IS NULL`?

#### Procedimiento recomendado antes de programar (Resumir datos con agregaciones: COUNT, SUM, AVG, GROUP BY y HAVING)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Resumir datos con agregaciones: COUNT, SUM, AVG, GROUP BY y HAVING** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Resumir datos con agregaciones: COUNT, SUM, AVG, GROUP BY y HAVING** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Resumir datos con agregaciones: COUNT, SUM, AVG, GROUP BY y HAVING** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Resumir datos con agregaciones: COUNT, SUM, AVG, GROUP BY y HAVING** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Resumir datos con agregaciones: COUNT, SUM, AVG, GROUP BY y HAVING** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Resumir datos con agregaciones: COUNT, SUM, AVG, GROUP BY y HAVING** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 2](/curso/sql/2) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 4](/curso/sql/4).
