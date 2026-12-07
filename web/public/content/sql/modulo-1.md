# Módulo 1: Filtrar, ordenar y paginar resultados: WHERE, ORDER BY y LIMIT

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Filtrar, ordenar y paginar resultados: WHERE, ORDER BY y LIMIT**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Condiciones con WHERE, AND, OR y paréntesis obligatorios**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Filtrar, ordenar y paginar resultados: WHERE, ORDER BY y LIMIT**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Una base de datos relacional opera sobre **conjuntos y álgebra relacional**, no fila por fila como un bucle imperativo. Las cláusulas `FROM`, `JOIN`, `WHERE`, `GROUP BY`, `HAVING` y `SELECT` tienen un orden lógico de evaluación distinto al orden en que las escribes; comprender ese orden y cómo el optimizador usa los índices (B-Tree) evita errores silenciosos y consultas lentas. En este módulo aplicas exactamente ese principio al trabajar con **Filtrar, ordenar y paginar resultados: WHERE, ORDER BY y LIMIT**.

**Ficha conceptual (las 5 preguntas clave para Filtrar, ordenar y paginar resultados: WHERE, ORDER BY y LIMIT):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Filtrar, ordenar y paginar resultados: WHERE, ORDER BY y LIMIT** dentro de `sql`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Filtrar, ordenar y paginar resultados: WHERE, ORDER BY y LIMIT** en proyectos de sql. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `sql`. |
| **Por qué se aplica aquí** | Porque dominar **Filtrar, ordenar y paginar resultados: WHERE, ORDER BY y LIMIT** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Filtrar, ordenar y paginar resultados: WHERE, ORDER BY y LIMIT**. |


### Tema 1: Condiciones con WHERE, AND, OR y paréntesis obligatorios · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar paréntesis siempre que mezcles `and` y `or`: Hace explícita tu intención al motor y a otros humanos
- aplicar `between`, `in` y `like`: Simplifican rangos, listas y patrones de texto
- comprobar sobre `aurora.db`: Verifica con los 5 productos que insertaste en el Módulo 0

**Problema real:** Mezclar `AND` y `OR` sin paréntesis produce resultados inesperados porque `AND` se evalúa antes que `OR`.

#### Cómo funciona

```mermaid
flowchart LR
  Rows["Filas de productos"] --> W["WHERE stock > 0 AND (...)"]
  W --> Out["Solo filas que devuelven TRUE"]
```

1. **Usar paréntesis siempre que mezcles `AND` y `OR`:** Hace explícita tu intención al motor y a otros humanos.
2. **Aplicar `BETWEEN`, `IN` y `LIKE`:** Simplifican rangos, listas y patrones de texto.
3. **Comprobar sobre `aurora.db`:** Verifica con los 5 productos que insertaste en el Módulo 0.

#### Conceptos clave
- **`BETWEEN a AND b`:** Operador inclusivo que equivale a `>= a AND <= b`.
- **Comodín `%` en `LIKE`:** Representa cualquier cantidad de caracteres (0 o más).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/sql/tienda-aurora` y crea o actualiza `04_filtros_where.sql`:

```sql
SELECT sku, nombre, ROUND(precio_centavos / 100.0, 2) AS precio_usd, stock
FROM productos
WHERE stock > 0
  AND (categoria = 'Tecnologia' OR precio_centavos <= 2000)
ORDER BY precio_centavos DESC;
```

Ejecuta en tu terminal dentro de `~/labs/sql/tienda-aurora`:

```bash
sqlite3 -header -column aurora.db < 04_filtros_where.sql
```

La expresión `AS precio_usd` crea un alias legible solo para mostrar, mientras la ordenación sigue usando `precio_centavos` entero exacto.

**Salida esperada:**
```text
Lista ordenada de mayor a menor precio: Monitor, Teclado, Raton, Cafe Origen
```

> **Trampa común:** Poner un `%` al inicio en `LIKE "%cafe%"` sobre tablas de millones de filas: impide usar índices normales B-Tree.

**Si algo falla:**
- **`LIKE` en PostgreSQL distingue mayúsculas:** En PostgreSQL usa `ILIKE` cuando quieras ignorar mayúsculas.

#### Ejercicio verificable 1
En SQL, ¿qué operador tiene mayor precedencia si mezclas `AND` y `OR` sin paréntesis?

**Respuesta esperada:** AND

</details>

### Tema 2: Ordenar con varios criterios (ORDER BY) y paginar con LIMIT · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- combinar `asc` y `desc` en múltiples columnas: Control total del orden de salida
- añadir siempre `id asc` como último desempate: Garantiza paginación determinista
- conocer el costo de `offset` alto: En producción para listas gigantes se usa *keyset pagination* (`WHERE id > ultimo_id LIMIT 20`)

**Problema real:** Una página web muestra resultados que cambian de lugar aleatoriamente entre página 1 y página 2 por no tener un criterio de desempate único (`id`).

#### Cómo funciona

```mermaid
flowchart LR
  Ord["ORDER BY precio_centavos DESC, id ASC"] --> Lim["LIMIT 3 OFFSET 0"]
```

1. **Combinar `ASC` y `DESC` en múltiples columnas:** Control total del orden de salida.
2. **Añadir siempre `id ASC` como último desempate:** Garantiza paginación determinista.
3. **Conocer el costo de `OFFSET` alto:** En producción para listas gigantes se usa *keyset pagination* (`WHERE id > ultimo_id LIMIT 20`).

#### Conceptos clave
- **`LIMIT` / `OFFSET`:** Restringen cuántas filas devolver y cuántas saltar desde el inicio.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/sql/tienda-aurora` y crea o actualiza `05_orden_paginacion.sql`:

```sql
SELECT id, sku, nombre, precio_centavos
FROM productos
ORDER BY precio_centavos DESC, id ASC
LIMIT 3 OFFSET 0;
```

Ejecuta en tu terminal dentro de `~/labs/sql/tienda-aurora`:

```bash
sqlite3 -header -column aurora.db < 05_orden_paginacion.sql
```

Obtienes exactamente los 3 productos más caros de Tienda Aurora en orden determinista.

**Salida esperada:**
```text
Monitor 27 pulgadas, Teclado Mecanico, Raton Inalambrico
```

> **Trampa común:** Usar `LIMIT` sin `ORDER BY`: SQL no garantiza ningún orden fijo sin `ORDER BY`.

**Si algo falla:**
- **Paginación lenta en página 5000:** Sustituye `OFFSET 100000` por `WHERE id > 100000 ORDER BY id LIMIT 20`.

#### Ejercicio verificable 2
¿Por qué conviene incluir la clave primaria (`id ASC`) como último criterio en `ORDER BY` al paginar?

**Respuesta esperada:** Para romper empates de forma determinista y evitar que filas aparezcan repetidas o perdidas entre páginas

</details>

### Tema 3: Eliminar duplicados con DISTINCT y entender el orden lógico de ejecución · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- listar categorías únicas con `select distinct`: Muestra cada categoría una sola vez
- recordar que `where` corre antes que `select`: Por eso los alias de `SELECT` se usan en `ORDER BY`, no en `WHERE`
- ejecutar sobre `aurora.db`: Confirma las 3 categorías existentes (`Bebidas`, `Hogar`, `Tecnologia`)

**Problema real:** Un estudiante intenta filtrar en `WHERE` por un alias creado en `SELECT` y no entiende por qué SQL dice `no such column`.

#### Cómo funciona

```mermaid
flowchart LR
  F["FROM"] --> W["WHERE"] --> S["SELECT"] --> D["DISTINCT"] --> O["ORDER BY"] --> L["LIMIT"]
```

1. **Listar categorías únicas con `SELECT DISTINCT`:** Muestra cada categoría una sola vez.
2. **Recordar que `WHERE` corre antes que `SELECT`:** Por eso los alias de `SELECT` se usan en `ORDER BY`, no en `WHERE`.
3. **Ejecutar sobre `aurora.db`:** Confirma las 3 categorías existentes (`Bebidas`, `Hogar`, `Tecnologia`).

#### Conceptos clave
- **`DISTINCT`:** Elimina filas completamente duplicadas del conjunto de resultados proyectado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/sql/tienda-aurora` y crea o actualiza `06_distinct_categorias.sql`:

```sql
SELECT DISTINCT categoria
FROM productos
ORDER BY categoria ASC;
```

Ejecuta en tu terminal dentro de `~/labs/sql/tienda-aurora`:

```bash
sqlite3 -header -column aurora.db < 06_distinct_categorias.sql
```

En lugar de repetir `Tecnologia` 3 veces, `DISTINCT` entrega las 3 categorías ordenadas alfabéticamente.

**Salida esperada:**
```text
categoria
Bebidas
Hogar
Tecnologia
```

**Trampa común:** Usar `SELECT DISTINCT` para «tapar» filas duplicadas causadas por un `JOIN` mal escrito: es más lento y oculta el error real.

**Si algo falla:**
- **¿Puedo contar categorías únicas?** Sí: `SELECT COUNT(DISTINCT categoria) FROM productos;`.

#### Ejercicio verificable 3
En el orden lógico de ejecución de SQL, ¿qué cláusula se evalúa primero: `SELECT` o `WHERE`?

**Respuesta esperada:** WHERE (después de FROM y antes de SELECT)

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Condiciones con WHERE, AND, OR y paréntesis obligatorios**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Filtrar, ordenar y paginar resultados: WHERE, ORDER BY y LIMIT** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Alguien ejecuta `UPDATE usuarios SET activo = false;` olvidando la cláusula `WHERE` fuera de una transacción. ¿Qué práctica de seguridad previa (`BEGIN; SELECT ...;`) evita el desastre?

#### Procedimiento recomendado antes de programar (Filtrar, ordenar y paginar resultados: WHERE, ORDER BY y LIMIT)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Filtrar, ordenar y paginar resultados: WHERE, ORDER BY y LIMIT** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Filtrar, ordenar y paginar resultados: WHERE, ORDER BY y LIMIT** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Filtrar, ordenar y paginar resultados: WHERE, ORDER BY y LIMIT** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Filtrar, ordenar y paginar resultados: WHERE, ORDER BY y LIMIT** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Filtrar, ordenar y paginar resultados: WHERE, ORDER BY y LIMIT** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Filtrar, ordenar y paginar resultados: WHERE, ORDER BY y LIMIT** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 0](/curso/sql/0) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 2](/curso/sql/2).
