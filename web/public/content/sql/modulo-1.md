# Módulo 1: Filtrar, ordenar y paginar resultados: WHERE, ORDER BY y LIMIT

> **De dónde venimos:** En el [Módulo 0: Primeros pasos SQL](/curso/sql/0) dejaste listo en `~/labs/sql/tienda-aurora`: *Base de datos aurora.db creada en ~/labs/sql/tienda-aurora con la tabla productos y tus primeros registros*. Seguimos trabajando dentro de **la misma carpeta `~/labs/sql/tienda-aurora`** de **Base de datos Tienda Aurora (aurora.db)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Filtrar, ordenar y paginar resultados: WHERE, ORDER BY y LIMIT**.

## Aprende construyendo

### Tema 1: Condiciones con WHERE, AND, OR y paréntesis obligatorios · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar paréntesis siempre que mezcles `and` y `or`: Hace explícita tu intención al motor y a otros humanos
- aplicar `between`, `in` y `like`: Simplifican rangos, listas y patrones de texto
- comprobar sobre `aurora.db`: Verifica con los 5 productos que insertaste en el Módulo 0

> **Antes de empezar:** Una tienda puede tener 50 000 productos. `WHERE` actúa como un colador que deja pasar solo las filas que cumplen tus reglas.

> **Problema real:** Mezclar `AND` y `OR` sin paréntesis produce resultados inesperados porque `AND` se evalúa antes que `OR`.

> **En palabras sencillas:** Piensa en `WHERE` como las preguntas de un filtro de tienda online: «muéstrame solo Tecnología con precio entre 30 y 100 dólares».

#### Cómo funciona

```mermaid
flowchart LR
  Rows["Filas de productos"] --> W["WHERE stock > 0 AND (...)"]
  W --> Out["Solo filas que devuelven TRUE"]
```

1. **Usar paréntesis siempre que mezcles `AND` y `OR`:** Hace explícita tu intención al motor y a otros humanos.
2. **Aplicar `BETWEEN`, `IN` y `LIKE`:** Simplifican rangos, listas y patrones de texto.
3. **Comprobar sobre `aurora.db`:** Verifica con los 5 productos que insertaste en el Módulo 0.

#### Glosario del tema
- **`BETWEEN a AND b`:** Operador inclusivo que equivale a `>= a AND <= b`.
- **Comodín `%` en `LIKE`:** Representa cualquier cantidad de caracteres (0 o más).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Base de datos Tienda Aurora (aurora.db)** · Carpeta única `~/labs/sql/tienda-aurora` · Archivo que creas o editas ahora: `04_filtros_where.sql` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/sql/tienda-aurora`: `aurora.db` · Comando para probarlo: `sqlite3 -header -column aurora.db < 04_filtros_where.sql`.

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

> **Salida esperada:**
> ```text
> Lista ordenada de mayor a menor precio: Monitor, Teclado, Raton, Cafe Origen
> ```

> **Trampa común:** Poner un `%` al inicio en `LIKE "%cafe%"` sobre tablas de millones de filas: impide usar índices normales B-Tree.

> **Si algo falla:**
> - **`LIKE` en PostgreSQL distingue mayúsculas:** En PostgreSQL usa `ILIKE` cuando quieras ignorar mayúsculas.

> **Dudas frecuentes:**
> - *¿Puedo usar el alias `precio_usd` dentro del `WHERE`?* No en SQL estándar, porque `WHERE` se evalúa antes que `SELECT`.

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

> **Antes de empezar:** Cuando dos productos tienen el mismo precio o categoría, definir un segundo criterio de desempate hace el orden 100 % estable.

> **Problema real:** Una página web muestra resultados que cambian de lugar aleatoriamente entre página 1 y página 2 por no tener un criterio de desempate único (`id`).

> **En palabras sencillas:** `ORDER BY categoria ASC, precio_centavos DESC, id ASC` es como ordenar libros primero por tema, luego por grosor y finalmente por número de serie.

#### Cómo funciona

```mermaid
flowchart LR
  Ord["ORDER BY precio_centavos DESC, id ASC"] --> Lim["LIMIT 3 OFFSET 0"]
```

1. **Combinar `ASC` y `DESC` en múltiples columnas:** Control total del orden de salida.
2. **Añadir siempre `id ASC` como último desempate:** Garantiza paginación determinista.
3. **Conocer el costo de `OFFSET` alto:** En producción para listas gigantes se usa *keyset pagination* (`WHERE id > ultimo_id LIMIT 20`).

#### Glosario del tema
- **`LIMIT` / `OFFSET`:** Restringen cuántas filas devolver y cuántas saltar desde el inicio.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Base de datos Tienda Aurora (aurora.db)** · Carpeta única `~/labs/sql/tienda-aurora` · Archivo que creas o editas ahora: `05_orden_paginacion.sql` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/sql/tienda-aurora`: `aurora.db` · Comando para probarlo: `sqlite3 -header -column aurora.db < 05_orden_paginacion.sql`.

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

> **Salida esperada:**
> ```text
> Monitor 27 pulgadas, Teclado Mecanico, Raton Inalambrico
> ```

> **Trampa común:** Usar `LIMIT` sin `ORDER BY`: SQL no garantiza ningún orden fijo sin `ORDER BY`.

> **Si algo falla:**
> - **Paginación lenta en página 5000:** Sustituye `OFFSET 100000` por `WHERE id > 100000 ORDER BY id LIMIT 20`.

> **Dudas frecuentes:**
> - *¿Cuál es el orden por defecto de `ORDER BY`?* Ascendente (`ASC`, de menor a mayor).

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

> **Antes de empezar:** Aunque escribes `SELECT` al principio de la consulta, el motor SQL lo ejecuta casi al final. Entender el orden real te quita el 80 % de los errores de sintaxis.

> **Problema real:** Un estudiante intenta filtrar en `WHERE` por un alias creado en `SELECT` y no entiende por qué SQL dice `no such column`.

> **En palabras sencillas:** El orden real en que piensa la base de datos es: `1. FROM` -> `2. WHERE` -> `3. GROUP BY` -> `4. HAVING` -> `5. SELECT` -> `6. DISTINCT` -> `7. ORDER BY` -> `8. LIMIT`.

#### Cómo funciona

```mermaid
flowchart LR
  F["FROM"] --> W["WHERE"] --> S["SELECT"] --> D["DISTINCT"] --> O["ORDER BY"] --> L["LIMIT"]
```

1. **Listar categorías únicas con `SELECT DISTINCT`:** Muestra cada categoría una sola vez.
2. **Recordar que `WHERE` corre antes que `SELECT`:** Por eso los alias de `SELECT` se usan en `ORDER BY`, no en `WHERE`.
3. **Ejecutar sobre `aurora.db`:** Confirma las 3 categorías existentes (`Bebidas`, `Hogar`, `Tecnologia`).

#### Glosario del tema
- **`DISTINCT`:** Elimina filas completamente duplicadas del conjunto de resultados proyectado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Base de datos Tienda Aurora (aurora.db)** · Carpeta única `~/labs/sql/tienda-aurora` · Archivo que creas o editas ahora: `06_distinct_categorias.sql` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/sql/tienda-aurora`: `aurora.db` · Comando para probarlo: `sqlite3 -header -column aurora.db < 06_distinct_categorias.sql`.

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

> **Salida esperada:**
> ```text
> categoria
> Bebidas
> Hogar
> Tecnologia
> ```

> **Trampa común:** Usar `SELECT DISTINCT` para «tapar» filas duplicadas causadas por un `JOIN` mal escrito: es más lento y oculta el error real.

> **Si algo falla:**
> - **¿Puedo contar categorías únicas?** Sí: `SELECT COUNT(DISTINCT categoria) FROM productos;`.

> **Dudas frecuentes:**
> - *¿`DISTINCT` aplica a una columna o a toda la fila seleccionada?* Aplica a la combinación completa de todas las columnas listadas en el `SELECT`.

#### Ejercicio verificable 3
En el orden lógico de ejecución de SQL, ¿qué cláusula se evalúa primero: `SELECT` o `WHERE`?

**Respuesta esperada:** WHERE (después de FROM y antes de SELECT)

</details>

> **Hacia dónde vamos:** Ya tienes listo *Consultas de catálogo filtrado, buscado y paginado sobre aurora.db* dentro de `~/labs/sql/tienda-aurora`. En el [Módulo 2: NULL, funciones y CASE](/curso/sql/2) continuaremos sobre estos mismos archivos para avanzar a **El misterio de NULL, funciones de texto/fecha y lógica con CASE**.
