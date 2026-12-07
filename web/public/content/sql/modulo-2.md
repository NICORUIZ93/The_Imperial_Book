# Módulo 2: El misterio de NULL, funciones de texto/fecha y lógica con CASE

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **El misterio de NULL, funciones de texto/fecha y lógica con CASE**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Entender NULL: por qué = NULL nunca funciona y cómo usar IS NULL y COALESCE**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **El misterio de NULL, funciones de texto/fecha y lógica con CASE**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Una base de datos relacional opera sobre **conjuntos y álgebra relacional**, no fila por fila como un bucle imperativo. Las cláusulas `FROM`, `JOIN`, `WHERE`, `GROUP BY`, `HAVING` y `SELECT` tienen un orden lógico de evaluación distinto al orden en que las escribes; comprender ese orden y cómo el optimizador usa los índices (B-Tree) evita errores silenciosos y consultas lentas. En este módulo aplicas exactamente ese principio al trabajar con **El misterio de NULL, funciones de texto/fecha y lógica con CASE**.

**Ficha conceptual (las 5 preguntas clave para El misterio de NULL, funciones de texto/fecha y lógica con CASE):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **El misterio de NULL, funciones de texto/fecha y lógica con CASE** dentro de `sql`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **El misterio de NULL, funciones de texto/fecha y lógica con CASE** en proyectos de sql. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `sql`. |
| **Por qué se aplica aquí** | Porque dominar **El misterio de NULL, funciones de texto/fecha y lógica con CASE** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **El misterio de NULL, funciones de texto/fecha y lógica con CASE**. |


### Tema 1: Entender NULL: por qué = NULL nunca funciona y cómo usar IS NULL y COALESCE · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- añadir columna opcional `descuento_pct` a `productos`: Permitimos `NULL` cuando el producto no está en oferta
- filtrar ausencias con `is null` / `is not null`: Nunca uses `= NULL` ni `<> NULL`
- proteger cálculos con `coalesce(descuento_pct, 0)`: En SQL, `1490 - NULL` da `NULL` si no lo proteges

**Problema real:** Alguien busca `WHERE descuento_pct = NULL` y SQL devuelve cero filas aunque haya cientos de filas vacías.

#### Cómo funciona

```mermaid
flowchart LR
  N["descuento_pct = NULL"] -->|"COALESCE(descuento_pct, 0)"| Safe["0 (número seguro para cálculos)"]
```

1. **Añadir columna opcional `descuento_pct` a `productos`:** Permitimos `NULL` cuando el producto no está en oferta.
2. **Filtrar ausencias con `IS NULL` / `IS NOT NULL`:** Nunca uses `= NULL` ni `<> NULL`.
3. **Proteger cálculos con `COALESCE(descuento_pct, 0)`:** En SQL, `1490 - NULL` da `NULL` si no lo proteges.

#### Conceptos clave
- **`NULL`:** Ausencia de valor conocido; no equivale a `0` ni a texto vacío `""`.
- **`COALESCE(a, b)`:** Devuelve el primer valor que no sea `NULL` de la lista.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/sql/tienda-aurora` y crea o actualiza `07_null_y_coalesce.sql`:

```sql
ALTER TABLE productos ADD COLUMN descuento_pct INTEGER;
UPDATE productos SET descuento_pct = 10 WHERE sku = 'CAF-001';

SELECT sku,
       COALESCE(descuento_pct, 0) AS descuento_seguro,
       precio_centavos - (precio_centavos * COALESCE(descuento_pct, 0) / 100) AS precio_final
FROM productos
WHERE descuento_pct IS NULL OR descuento_pct > 0;
```

Ejecuta en tu terminal dentro de `~/labs/sql/tienda-aurora`:

```bash
sqlite3 -header -column aurora.db < 07_null_y_coalesce.sql
```

Si quitas `COALESCE`, el `precio_final` de los productos sin oferta se volvería `NULL`. Con `COALESCE`, todos calculan exacto.

**Salida esperada:**
```text
CAF-001 con 10% -> 1341; resto con 0% -> precio completo exacto
```

> **Trampa común:** Sumar o restar columnas nullable sin `COALESCE`: cualquier operación aritmética con `NULL` contamina todo el resultado a `NULL`.

**Si algo falla:**
- **Si corres este archivo dos veces:** `ALTER TABLE ADD COLUMN` avisa que la columna ya existe; en la práctica real las migraciones se corren una sola vez.

#### Ejercicio verificable 1
¿Qué operador SQL debes usar en lugar de `= NULL` para encontrar filas donde una columna está vacía?

**Respuesta esperada:** IS NULL

</details>

### Tema 2: Clasificar filas dinámicamente con CASE WHEN · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- ordenar las condiciones de más estricta a más general: SQL devuelve el primer `WHEN` que se cumpla
- incluir siempre `else`: Sin `ELSE`, las filas no cubiertas devuelven `NULL`
- cerrar siempre con `end as alias`: Da nombre limpio a la columna calculada

**Problema real:** Traer miles de filas crudas a la aplicación solo para clasificarlas en etiquetas simples desperdicia red y memoria.

#### Cómo funciona

```mermaid
flowchart LR
  Stock["stock"] --> C{"CASE WHEN"}
  C -->|"= 0"| A["Agotado"]
  C -->|"< 10"| B["Reponer pronto"]
  C -->|"ELSE"| D["Disponible"]
```

1. **Ordenar las condiciones de más estricta a más general:** SQL devuelve el primer `WHEN` que se cumpla.
2. **Incluir siempre `ELSE`:** Sin `ELSE`, las filas no cubiertas devuelven `NULL`.
3. **Cerrar siempre con `END AS alias`:** Da nombre limpio a la columna calculada.

#### Conceptos clave
- **`CASE WHEN`:** Expresión condicional estándar de SQL para transformar valores según reglas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/sql/tienda-aurora` y crea o actualiza `08_case_when.sql`:

```sql
SELECT sku, nombre, stock,
  CASE
    WHEN stock = 0 THEN 'Agotado'
    WHEN stock < 10 THEN 'Reponer pronto'
    ELSE 'Disponible'
  END AS estado_inventario
FROM productos
ORDER BY stock ASC;
```

Ejecuta en tu terminal dentro de `~/labs/sql/tienda-aurora`:

```bash
sqlite3 -header -column aurora.db < 08_case_when.sql
```

Cada producto recibe su etiqueta exacta de inventario directamente desde el motor SQL.

**Salida esperada:**
```text
Monitor y Teclado marcados como Reponer pronto; Taza, Raton y Cafe como Disponible
```

> **Trampa común:** Olvidar `ELSE` en un `CASE`: cualquier fila fuera de los casos devuelve `NULL` silenciosamente.

**Si algo falla:**
- **Error `near "AS": syntax error`:** Revisa que escribiste `END` antes de `AS estado_inventario`.

#### Ejercicio verificable 2
¿Qué devuelve una expresión `CASE WHEN` si ninguna condición se cumple y no escribiste una cláusula `ELSE`?

**Respuesta esperada:** NULL

</details>

### Tema 3: Funciones esenciales de texto, matemáticas y fechas · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- normalizar texto con `upper(trim(...))`: Útil tanto en proyecciones como en comparaciones
- redondear solo al presentar con `round(..., 2)`: Mantén centavos enteros en almacenamiento
- usar fechas iso-8601 (`yyyy-mm-dd`): Se ordenan alfabéticamente igual que cronológicamente

**Problema real:** Reportes con textos mal escritos (`" cafe "`, `"CAFE"`) dividen las estadísticas en grupos duplicados.

#### Cómo funciona

```mermaid
flowchart LR
  Val["nombre + precio_centavos"] --> Fn["UPPER / ROUND / DATE('now')"] --> Out["Reporte limpio"]
```

1. **Normalizar texto con `UPPER(TRIM(...))`:** Útil tanto en proyecciones como en comparaciones.
2. **Redondear solo al presentar con `ROUND(..., 2)`:** Mantén centavos enteros en almacenamiento.
3. **Usar fechas ISO-8601 (`YYYY-MM-DD`):** Se ordenan alfabéticamente igual que cronológicamente.

#### Conceptos clave
- **Función escalar:** Función SQL que recibe valores de una fila y produce un único valor transformado por fila.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/sql/tienda-aurora` y crea o actualiza `09_funciones_escalares.sql`:

```sql
SELECT UPPER(sku) AS sku_norm,
       LENGTH(nombre) AS largo_nombre,
       ROUND(precio_centavos / 100.0, 2) AS precio_usd,
       DATE('now') AS fecha_consulta
FROM productos;
```

Ejecuta en tu terminal dentro de `~/labs/sql/tienda-aurora`:

```bash
sqlite3 -header -column aurora.db < 09_funciones_escalares.sql
```

Fíjate en `100.0` (con punto decimal): en SQLite dividir `1490 / 100` daría división entera `14`, mientras `1490 / 100.0` produce `14.9`.

**Salida esperada:**
```text
Tabla con SKU normalizado, largo del nombre, precio con 2 decimales y fecha actual
```

**Trampa común:** Aplicar funciones sobre una columna indexada en el `WHERE` (ej. `WHERE LOWER(sku) = "caf-001"`): impide usar el índice normal.

**Si algo falla:**
- **Diferencia con PostgreSQL:** En PostgreSQL la fecha actual es `CURRENT_DATE` y el operador de concatenación `||` es igual al de SQLite.

#### Ejercicio verificable 3
En SQLite, ¿por qué dividimos `precio_centavos / 100.0` en lugar de `precio_centavos / 100`?

**Respuesta esperada:** Porque dividir dos enteros realiza división entera y truncaría los centavos

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Entender NULL: por qué = NULL nunca funciona y cómo usar IS NULL y COALESCE**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **El misterio de NULL, funciones de texto/fecha y lógica con CASE** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Una consulta hace `SELECT *` con `JOIN` sin índice en la clave foránea y tarda 8 segundos al crecer la tabla. ¿Cómo verificas el *Seq Scan* con `EXPLAIN ANALYZE`?

#### Procedimiento recomendado antes de programar (El misterio de NULL, funciones de texto/fecha y lógica con CASE)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **El misterio de NULL, funciones de texto/fecha y lógica con CASE** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **El misterio de NULL, funciones de texto/fecha y lógica con CASE** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **El misterio de NULL, funciones de texto/fecha y lógica con CASE** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **El misterio de NULL, funciones de texto/fecha y lógica con CASE** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **El misterio de NULL, funciones de texto/fecha y lógica con CASE** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **El misterio de NULL, funciones de texto/fecha y lógica con CASE** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 1](/curso/sql/1) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 3](/curso/sql/3).
