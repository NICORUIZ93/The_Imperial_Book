# Módulo 1: Consultas esenciales, NULL sin errores y modificación segura

> **Tu punto de partida real:** Ya sabes crear tablas e insertar filas en SQL. En este módulo aprenderás a filtrar exactamente los registros que necesitas, ordenar y paginar resultados, dominar la lógica trivaluada de `NULL` y modificar o borrar datos sin destruir toda la tabla.

> **De dónde venimos:** En el [Módulo 0: Tablas y primeros SELECT](/curso/sql/0) cerraste *Script tienda.sql puro ejecutable en sqlite3 con esquema tipado y consultas iniciales*. Ahora abres `~/labs/sql/m1` dentro del proyecto **Base de datos de Tienda Aurora** para dar el siguiente paso lógico: **Consultas esenciales, NULL sin errores y modificación segura**.

## Aprende construyendo

### Tema 1: Filtrado con `WHERE`, operadores lógicos y `LIKE` · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- filtrar filas por condiciones numéricas, rangos (`BETWEEN`) y conjuntos (`IN`);
- combinar `AND` y `OR` usando paréntesis explícitos sin errores de precedencia;
- buscar patrones de texto con `LIKE` y ordenar/paginar resultados con `ORDER BY` + `LIMIT`.

> **Antes de seguir:** En `SELECT ... FROM ... WHERE ... ORDER BY ... LIMIT ...`, el motor **primero** filtra qué filas cumplen el `WHERE`, luego las ordena con `ORDER BY` y al final recorta cuántas devuelve con `LIMIT`.

> **Problema real:** Buscas clientes de Madrid o Barcelona cuyo plan esté activo: escribes `WHERE ciudad = 'Madrid' OR ciudad = 'Barcelona' AND activo = 1` sin paréntesis; SQL evalúa el `AND` primero y te devuelve clientes inactivos de Madrid.

> **Modelo mental:** `AND` ata más fuerte que `OR` (igual que `*` ata más fuerte que `+` en matemáticas). Siempre que mezcles `AND` y `OR` en un `WHERE`, rodea el bloque `OR` entre paréntesis: `(ciudad = 'Madrid' OR ciudad = 'Barcelona') AND activo = 1`.

#### Cómo funciona

```mermaid
flowchart LR
  From["1. FROM tabla (todas las filas)"] --> Where["2. WHERE (descarta filas falsas)"]
  Where --> Order["3. ORDER BY col DESC (ordena)"]
  Order --> Limit["4. LIMIT n OFFSET m (recorta página)"]
```

1. **Evaluación fila por fila:** El motor revisa la condición de `WHERE` en cada fila y descarta las que no cumplen antes de ordenar.
2. **Atajos legibles:** `col IN ('A', 'B')` evita cadenas repetitivas de `OR`; `BETWEEN 1000 AND 5000` incluye ambos extremos.
3. **Orden estable:** Siempre incluye una columna única (como `id`) como desempate en `ORDER BY` si vas a paginar con `LIMIT`/`OFFSET`, para no repetir ni saltar filas.

#### Glosario del tema
- **Predicado (`WHERE`):** Condición lógica evaluada sobre cada fila para decidir si entra en el resultado.
- **Comodines de `LIKE`:** `%` coincide con cualquier secuencia de 0 o más caracteres; `_` coincide con exactamente 1 carácter.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Base de datos de Tienda Aurora** · Carpeta `~/labs/sql/m1` · Archivo/entorno `consulta.sql` · Estado previo: arrancas limpio en `~/labs/sql/m1` tras completar la preparación inicial del capítulo · Ejecución: `sqlite3 ~/labs/sql/m1/aurora.db < consulta.sql`.

Sobre `tienda.db`, filtra productos con stock disponible entre $30 y $150 USD ordenados del más caro al más barato:

```sql
SELECT sku, nombre, ROUND(precio_centavos / 100.0, 2) AS precio_usd, stock
FROM productos
WHERE stock > 0
  AND (precio_centavos BETWEEN 3000 AND 15000 OR sku LIKE 'MON-%')
ORDER BY precio_centavos DESC, id ASC
LIMIT 5;
```

> **Salida esperada:** Lista primero el Monitor (`299.0`, por cumplir `sku LIKE 'MON-%'`), luego Teclado (`89.9`) y Ratón (`34.5`).

> **Trampa común:** Usar `LIKE '%texto%'` sobre columnas enormes esperando instantaneidad, o usar `OFFSET` muy altos (ej. `OFFSET 100000`) para paginar en producción (el motor lee y descarta las 100 000 filas anteriores cada vez; para listas gigantes se usa *keyset pagination*: `WHERE id > ultimo_visto LIMIT 20`).

> **Si algo falla:**
> - **En PostgreSQL `LIKE` distingue mayúsculas de minúsculas:** Si buscas `'teclado'` contra `'Teclado'`, en PostgreSQL usa `ILIKE` (en SQLite `LIKE` es insensible a mayúsculas por defecto solo para letras ASCII).

> **Dudas frecuentes:**
> - *¿Qué orden sigue `ORDER BY` si no escribo `ASC` ni `DESC`?* Por defecto ordena de menor a mayor (`ASC`).

#### Ejercicio verificable 1
En SQL, ¿qué operador tiene mayor precedencia al evaluarse en un `WHERE` sin paréntesis: `AND` u `OR`?

**Respuesta esperada:** AND
</details>

### Tema 2: El misterio de `NULL`, `IS NULL` y `COALESCE` · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- entender por qué `NULL` significa *"dato desconocido o ausente"* y **no** equivale a `0` ni a `''`;
- filtrar ausencias correctamente usando `IS NULL` / `IS NOT NULL` en vez de `= NULL`;
- reemplazar valores ausentes de forma segura usando `COALESCE(valor, respaldo)`.

> **Antes de seguir:** En programación normal una comparación solo da `true` o `false`. En SQL existe lógica de **tres estados**: `TRUE`, `FALSE` y **`UNKNOWN`**.

> **Problema real:** Un filtro busca pedidos pendientes usando `WHERE fecha_envio = NULL` o `WHERE descuento <> 10`; ambos devuelven cero filas para los pedidos que tienen `NULL`, ocultando pedidos sin enviar en el reporte diario.

> **Modelo mental:** Imagina que `NULL` es una **caja cerrada cuyo contenido desconoces**. Si preguntas *"¿lo de la caja A es igual a 10?"*, la respuesta no es sí ni no: es **"no lo sé" (`UNKNOWN`)**. Y `WHERE` solo deja pasar filas cuya condición sea `TRUE` (ni `FALSE` ni `UNKNOWN` pasan).

#### Cómo funciona

```mermaid
flowchart LR
  Cmp1["col = NULL o col != 10 (cuando es NULL)"] --> Unk["Resultado: UNKNOWN"]
  Unk -->|"WHERE descarta UNKNOWN"| Empty["Fila omitida silenciosamente"]
  Cmp2["col IS NULL"] --> True["Resultado: TRUE -> Fila incluida"]
```

1. **Comparación estándar (`=`, `<>`):** Cualquier operación matemática o comparación que involucre un `NULL` (como `5 + NULL` o `NULL = NULL`) produce `NULL`/`UNKNOWN`.
2. **Operador específico (`IS NULL` / `IS NOT NULL`):** Es la única forma fiable de preguntar si una casilla está vacía.
3. **Valor por defecto (`COALESCE(a, b, 0)`):** Recorre los argumentos de izquierda a derecha y devuelve el primero que **no** sea `NULL`.

#### Glosario del tema
- **`NULL`:** Marcador especial que representa ausencia de valor o valor desconocido (distinto de cero o texto vacío `''`).
- **`COALESCE`:** Función SQL estándar que devuelve el primer valor no nulo de una lista de expresiones.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Base de datos de Tienda Aurora** · Carpeta `~/labs/sql/m1` · Archivo/entorno `consulta.sql` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/sql/m1` · Ejecución: `sqlite3 ~/labs/sql/m1/aurora.db < consulta.sql`.

Crea una tabla de `pedidos` con campo opcional `descuento_pct` (`NULL` si no aplicó cupón) y comprueba la diferencia entre `= NULL`, `IS NULL` y `COALESCE`:

```sql
CREATE TABLE IF NOT EXISTS pedidos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  cliente TEXT NOT NULL,
  subtotal_centavos INTEGER NOT NULL,
  descuento_pct INTEGER
);

INSERT INTO pedidos (cliente, subtotal_centavos, descuento_pct) VALUES
  ('Ana', 10000, 10),
  ('Luis', 5000, NULL),
  ('Marta', 8000, 0);

-- INCORRECTO: devuelve 0 filas
SELECT id, cliente FROM pedidos WHERE descuento_pct = NULL;

-- CORRECTO + cálculo seguro con COALESCE
SELECT
  id,
  cliente,
  COALESCE(descuento_pct, 0) AS descuento_aplicado,
  subtotal_centavos * (100 - COALESCE(descuento_pct, 0)) / 100 AS total_centavos
FROM pedidos
WHERE descuento_pct IS NULL OR descuento_pct = 0;
```

> **Salida esperada:** La primera consulta devuelve vacío (`0` filas); la segunda muestra `Luis` (`descuento_aplicado = 0`, `total_centavos = 5000`) y `Marta` (`0`, `8000`).

> **Trampa común:** Sumar o restar columnas que pueden ser `NULL` (`precio - descuento`) sin envolverlas en `COALESCE(..., 0)`: en cuanto un pedido no tiene descuento (`NULL`), todo el total calculado se vuelve `NULL` silenciosamente.

> **Si algo falla:**
> - **El reporte excluye filas cuando filtras `!= 'cancelado'`:** Si `estado` admite `NULL`, usa `WHERE estado IS DISTINCT FROM 'cancelado'` (en SQLite `IS NOT 'cancelado'`), o define siempre `NOT NULL DEFAULT 'pendiente'`.

> **Dudas frecuentes:**
> - *¿`COUNT(*)` y `COUNT(columna)` cuentan los `NULL` igual?* No: `COUNT(*)` cuenta todas las filas; `COUNT(descuento_pct)` ignora las filas donde `descuento_pct` es `NULL`.

#### Ejercicio verificable 2
¿Qué valor devuelve en SQL la expresión `100 - COALESCE(NULL, 15)`?

**Respuesta esperada:** 85
</details>

### Tema 3: `UPDATE` y `DELETE` seguros (sin borrar toda la base) · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- actualizar columnas puntuales con `UPDATE ... SET ... WHERE ...` y borrar con `DELETE FROM ... WHERE ...`;
- aplicar la técnica de **"previsualizar con `SELECT` + envolver en transacción"** antes de tocar datos reales;
- recuperar filas inspeccionadas mediante `RETURNING` (disponible en SQLite 3.35+ y PostgreSQL).

> **Antes de seguir:** A diferencia de un documento de texto con `Ctrl+Z`, un `UPDATE` o `DELETE` ejecutado fuera de una transacción en base de datos **sobrescribe permanentemente** los datos en cuanto termina.

> **Problema real:** Un desarrollador ejecuta `DELETE FROM pedidos` para probar una limpieza rápida y olvida escribir el `WHERE id = 42` al final; en 4 milisegundos desaparecen los 200 000 pedidos de toda la empresa.

> **Modelo mental:** Trata `UPDATE` y `DELETE` como una cirugía con lista de verificación:
> 1. Escribe primero un **`SELECT * FROM ... WHERE ...`** para ver exactamente qué filas coinciden.
> 2. Envuélvelo dentro de **`BEGIN; ... ROLLBACK/COMMIT;`** para poder deshacer antes de confirmar.

#### Cómo funciona

```mermaid
flowchart LR
  Sel["1. SELECT * FROM tabla WHERE condicion"] -->|"¿Son las filas exactas?"| Tx["2. BEGIN; UPDATE/DELETE ... RETURNING *;"]
  Tx --> Check{"¿Filas afectadas esperadas?"}
  Check -->|"No"| Roll["ROLLBACK; (deshace todo)"]
  Check -->|"Sí"| Commit["COMMIT; (confirma en disco)"]
```

1. **Verificación previa (`SELECT`):** Te confirma cuántas filas tocará la condición antes de escribir una sola letra irreversible.
2. **Transacción protectora (`BEGIN`):** Crea una caja de pruebas aislada; `RETURNING *` te imprime exactamente qué filas modificaste o borraste.
3. **Decisión explícita:** Solo escribes `COMMIT;` cuando el número de filas coincide con lo que esperabas.

#### Glosario del tema
- **DML (Data Manipulation Language):** Sentencias SQL (`INSERT`, `UPDATE`, `DELETE`) que alteran los registros almacenados dentro de las tablas.
- **`RETURNING`:** Cláusula de SQLite/PostgreSQL que devuelve las filas recién insertadas, actualizadas o eliminadas sin hacer un segundo `SELECT`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Base de datos de Tienda Aurora** · Carpeta `~/labs/sql/m1` · Archivo/entorno `consulta.sql` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/sql/m1` · Ejecución: `sqlite3 ~/labs/sql/m1/aurora.db < consulta.sql`.

Practica un `UPDATE` protegido dentro de transacción comprobando primero con `SELECT` y observando `RETURNING`:

```sql
-- 1. Verificar qué fila vas a tocar
SELECT id, sku, stock FROM productos WHERE sku = 'MON-03';

-- 2. Actualizar de forma reversible antes de hacer COMMIT
BEGIN;
UPDATE productos
SET stock = stock + 4
WHERE sku = 'MON-03'
RETURNING id, sku, stock;
COMMIT;
```

> **Salida esperada:** Imprime `3|MON-03|10` confirmando que se actualizó **una sola fila** antes de consolidar con `COMMIT`.

> **Trampa común:** Borrar cuentas antiguas con `DELETE FROM usuarios WHERE id = 5` en lugar de usar un borrado lógico (`eliminado_en TIMESTAMPTZ`) cuando existen facturas u órdenes históricas que dependen de ese usuario.

> **Si algo falla:**
> - **Borraste de más dentro de `BEGIN;`:** Mientras no hayas escrito `COMMIT;`, ejecuta **`ROLLBACK;`** inmediatamente y todas las filas regresarán intactas.

> **Dudas frecuentes:**
> - *¿Qué diferencia hay entre `DELETE FROM tabla` y `TRUNCATE TABLE tabla`?* `DELETE` borra fila a fila respetando triggers y `WHERE`; `TRUNCATE` (en PostgreSQL) vacía todas las páginas de la tabla de golpe sin `WHERE`.

#### Ejercicio verificable 3
Si abriste una transacción con `BEGIN;`, ejecutaste un `DELETE` equivocado y aún no ejecutaste `COMMIT;`, ¿qué comando revierte el borrado por completo?

**Respuesta esperada:** ROLLBACK
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Ejecuta en `tienda.db`:
1. Un `SELECT` con paréntesis combinando `AND` y `OR` más `ORDER BY` descendente.
2. Una consulta que muestre `0` donde `descuento_pct` sea `NULL` mediante `COALESCE`.
3. Un `UPDATE` con `BEGIN` → `RETURNING` → verificación → `COMMIT`.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Consultas filtradas seguras frente a NULL y actualizaciones verificadas en transacción* en `~/labs/sql/m1`. En el [Módulo 2: GROUP BY, CASE y EXISTS](/curso/sql/2) tomarás exactamente esta base para construir **Agregaciones, agrupación y análisis con GROUP BY, CASE y subconsultas**.
