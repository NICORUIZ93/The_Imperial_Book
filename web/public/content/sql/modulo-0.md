# Módulo 0: Qué es una base de datos, tablas y tus primeros datos en SQLite

> **De dónde venimos:** Empiezas desde cero absoluto: no necesitas haber programado antes ni conocer palabras técnicas. Trabajaremos todo el curso en una sola carpeta viva `~/labs/sql/tienda-aurora` construyendo paso a paso **Base de datos Tienda Aurora (aurora.db)**, empezando por algo muy pequeño y creciendo poco a poco hasta nivel profesional.

## Aprende construyendo

### Tema 1: Qué es una tabla, una fila y una columna (tu primera libreta digital) · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear el archivo `01_crear_productos.sql`: Guardar tus comandos en archivos `.sql` te permite repetirlos sin errores
- definir `primary key` y `not null`: Impide filas sin nombre o códigos repetidos
- ejecutar `sqlite3 aurora.db < 01_crear_productos.sql`: Crea de verdad el archivo `aurora.db` dentro de `~/labs/sql/tienda-aurora`

> **Antes de empezar:** No necesitas haber usado bases de datos antes. Piensa en una tabla SQL como una hoja cuadriculada de cuaderno: las columnas son los títulos arriba (nombre, precio) y cada fila es un producto.

> **Problema real:** Guardar pedidos en archivos de texto sueltos hace imposible buscar rápido qué productos cuestan menos de 20 dólares o evitar repetir el mismo código.

> **En palabras sencillas:** Una **base de datos** (`aurora.db`) es la carpeta archivadora; cada **tabla** (`productos`) es una hoja dentro del archivador; cada **columna** es un dato fijo y cada **fila** es un artículo real de Tienda Aurora.

#### Cómo funciona

```mermaid
flowchart LR
  DB["aurora.db (archivador)"] --> T["Tabla productos"]
  T --> C["Columnas: id, sku, nombre, precio_centavos, stock"]
```

1. **Crear el archivo `01_crear_productos.sql`:** Guardar tus comandos en archivos `.sql` te permite repetirlos sin errores.
2. **Definir `PRIMARY KEY` y `NOT NULL`:** Impide filas sin nombre o códigos repetidos.
3. **Ejecutar `sqlite3 aurora.db < 01_crear_productos.sql`:** Crea de verdad el archivo `aurora.db` dentro de `~/labs/sql/tienda-aurora`.

#### Glosario del tema
- **Tabla SQL:** Estructura de filas y columnas con reglas claras de qué dato entra en cada columna.
- **`PRIMARY KEY`:** Identificador único de cada fila (como el número de documento de una persona).


[Laboratorio visual interactivo: SQL JOINs en vivo + Índice B-Tree vs Seq Scan](/visuals/temas/sql/joins-e-indices.html)


> **En 60 segundos:** **Qué resuelve:** guardar, relacionar y consultar datos estructurados con integridad ACID. **Úsalo** como base por defecto en el 90 % de aplicaciones de negocio. **Evita** elegir NoSQL «por moda» cuando tus datos tienen relaciones claras (clientes → pedidos → pagos).

> **Sí vs No:**
> - Sí — Usa `IS NULL`, consultas parametrizadas (`?` / `$1`), `INTEGER` en centavos para dinero y revisa `EXPLAIN QUERY PLAN`.
> - No — Comparar `WHERE col = NULL` (siempre falso), guardar precios en `FLOAT` o concatenar texto del usuario dentro del SQL.

> **Predice antes de ejecutar:** Si una tabla `clientes` tiene 3 filas y uno de ellos tiene `telefono = NULL`, ¿cuántas filas devuelve `SELECT * FROM clientes WHERE telefono = NULL`?
>
> Respuesta: **0 filas.** En SQL, `NULL` representa «valor desconocido» y `NULL = NULL` evalúa a `UNKNOWN`, nunca a verdadero. Siempre debes escribir `WHERE telefono IS NULL`.

> **Consejo de comunidad y producción:** Consejo clásico de entrevistas y producción (destacado por **Fazt**, **Fireship** y DBAs en Stack Overflow): el 80 % de problemas de lentitud en apps backend no es culpa del lenguaje, sino de consultas sin índice o del patrón `N+1`. Aprende a leer `EXPLAIN ANALYZE` y evitarás el mayor cuello de botella en backend. Referentes en YouTube: [Fireship (SQL in 100 Seconds)](https://www.youtube.com/@Fireship) · [Fazt](https://www.youtube.com/@FaztTech).

#### Instalación del ambiente desde cero (Windows, macOS y Linux)

No damos por instalada ninguna herramienta en tu equipo. Instala **SQLite 3 (cero servidores para arrancar) y Docker para PostgreSQL** según tu sistema operativo:

| Sistema Operativo | Comando oficial de instalación |
|---|---|
| **Windows 11/10** (PowerShell) | `winget install -e --id SQLite.SQLite Docker.DockerDesktop` |
| **macOS** (Terminal + Homebrew) | `brew install sqlite && brew install --cask docker` |
| **Linux** (Ubuntu / Debian) | `sudo apt update && sudo apt install -y sqlite3 docker.io` |

**Verificación rápida en tu terminal:**
```bash
sqlite3 --version
```

> **Si la terminal dice "comando no encontrado" (`PATH`):** cierra y abre una terminal nueva tras instalar; en Windows verifica *Variables de entorno → Path*, y en macOS Apple Silicon comprueba que `/opt/homebrew/bin` esté cargado en `~/.zshrc`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Base de datos Tienda Aurora (aurora.db)** · Carpeta única `~/labs/sql/tienda-aurora` · Archivo que creas o editas ahora: `01_crear_productos.sql` · Qué tienes listo antes de este paso: carpeta nueva `~/labs/sql/tienda-aurora` (todavía vacía: la creas ahora mismo en el Paso 1) · Comando para probarlo: `sqlite3 aurora.db < 01_crear_productos.sql && sqlite3 aurora.db ".tables"`.

**Paso 1 — Crea la carpeta del proyecto** (solo la primera vez):

```bash
mkdir -p ~/labs/sql/tienda-aurora && cd ~/labs/sql/tienda-aurora
```

**Paso 2 — Crea el archivo `01_crear_productos.sql`** dentro de `~/labs/sql/tienda-aurora`:

```sql
CREATE TABLE IF NOT EXISTS productos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sku TEXT NOT NULL UNIQUE,
  nombre TEXT NOT NULL,
  categoria TEXT NOT NULL,
  precio_centavos INTEGER NOT NULL CHECK (precio_centavos >= 0),
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0)
);
```

Ejecuta en tu terminal dentro de `~/labs/sql/tienda-aurora`:

```bash
sqlite3 aurora.db < 01_crear_productos.sql && sqlite3 aurora.db ".tables"
```

Acabas de crear `aurora.db` y la tabla `productos`. Todos los módulos siguientes trabajarán sobre esta misma base de datos `aurora.db`.

> **Salida esperada:**
> ```text
> productos
> ```

> **Trampa común:** Usar `REAL`/`FLOAT` para precios de dinero: los decimales binarios redondean mal; guardar centavos como `INTEGER` (ej. `1490` = `$14.90`) es exacto siempre.

> **Si algo falla:**
> - **`sqlite3: command not found`:** Instala SQLite (`brew install sqlite` en macOS, `sudo apt install sqlite3` en Ubuntu o desde sqlite.org en Windows).

> **Dudas frecuentes:**
> - *¿Lo que aprenda en SQLite sirve para PostgreSQL y MySQL?* Sí: más del 90 % del SQL que aprenderás es estándar, y señalaremos las pequeñas diferencias cuando aparezcan.

#### Ejercicio verificable 1
¿Qué restricción SQL garantiza que dos productos no puedan repetir el mismo `sku`?

**Respuesta esperada:** UNIQUE

</details>

### Tema 2: Insertar tus primeros productos y leerlos con SELECT · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar `insert or ignore` para poder re-ejecutar el script: Así nunca falla por clave duplicada si lo corres dos veces
- nombrar columnas explícitamente en `select`: Es más claro y rápido que `SELECT *`
- formatear la salida con `-header -column`: Hace que la terminal muestre una tabla ordenada y fácil de leer

> **Antes de empezar:** Ya tienes la hoja `productos` en blanco dentro de `aurora.db`. Ahora vamos a escribir filas con `INSERT INTO` y leerlas con `SELECT`.

> **Problema real:** Muchos principiantes usan `SELECT *` para todo y olvidan cómo elegir exactamente qué columnas mostrar.

> **En palabras sencillas:** `INSERT INTO` agrega renglones nuevos a tu hoja; `SELECT` es la lupa con la que lees exactamente las columnas que necesitas.

#### Cómo funciona

```mermaid
flowchart LR
  Ins["INSERT INTO productos"] --> DB["aurora.db"]
  DB --> Sel["SELECT sku, nombre, precio_centavos"]
```

1. **Usar `INSERT OR IGNORE` para poder re-ejecutar el script:** Así nunca falla por clave duplicada si lo corres dos veces.
2. **Nombrar columnas explícitamente en `SELECT`:** Es más claro y rápido que `SELECT *`.
3. **Formatear la salida con `-header -column`:** Hace que la terminal muestre una tabla ordenada y fácil de leer.

#### Glosario del tema
- **`INSERT INTO`:** Comando SQL para agregar una o más filas nuevas a una tabla.
- **`SELECT`:** Comando SQL para consultar y proyectar columnas desde una o más tablas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Base de datos Tienda Aurora (aurora.db)** · Carpeta única `~/labs/sql/tienda-aurora` · Archivo que creas o editas ahora: `02_insertar_y_leer.sql` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/sql/tienda-aurora`: `aurora.db` · Comando para probarlo: `sqlite3 -header -column aurora.db < 02_insertar_y_leer.sql`.

Asegúrate de estar dentro de `~/labs/sql/tienda-aurora` y crea o actualiza `02_insertar_y_leer.sql`:

```sql
INSERT OR IGNORE INTO productos (sku, nombre, categoria, precio_centavos, stock) VALUES
  ('CAF-001', 'Cafe Origen 250g', 'Bebidas', 1490, 40),
  ('TAZ-002', 'Taza Ceramica', 'Hogar', 2990, 15),
  ('TEC-003', 'Teclado Mecanico', 'Tecnologia', 8990, 8),
  ('RAT-004', 'Raton Inalambrico', 'Tecnologia', 3450, 22),
  ('MON-005', 'Monitor 27 pulgadas', 'Tecnologia', 29900, 0);

SELECT sku, nombre, precio_centavos, stock FROM productos;
```

Ejecuta en tu terminal dentro de `~/labs/sql/tienda-aurora`:

```bash
sqlite3 -header -column aurora.db < 02_insertar_y_leer.sql
```

Ahora tu base de datos `aurora.db` ya tiene 5 productos reales que usaremos y ampliaremos durante todo el curso.

> **Salida esperada:**
> ```text
> sku      nombre               precio_centavos  stock
> CAF-001  Cafe Origen 250g     1490             40
> ...
> ```

> **Trampa común:** Olvidar listar las columnas en `INSERT INTO productos VALUES (...)`: si mañana añades una columna nueva a la tabla, el script se rompe.

> **Si algo falla:**
> - **No salen encabezados en SQLite:** Añade `-header -column` al llamar a `sqlite3`.

> **Dudas frecuentes:**
> - *¿Las palabras `SELECT` y `FROM` deben ir en mayúscula?* SQL no exige mayúsculas, pero escribir las palabras reservadas en MAYÚSCULAS hace las consultas mucho más legibles.

#### Ejercicio verificable 2
¿Por qué conviene escribir los nombres de columnas explícitos en `SELECT` en lugar de usar siempre `SELECT *`?

**Respuesta esperada:** Porque devuelve solo los datos necesarios, evita romper el código si cambia la tabla y reduce tráfico y memoria

</details>

### Tema 3: Actualizar y borrar filas con cuidado usando UPDATE y DELETE · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- probar el filtro primero con `select`: Confirmas que coincide exactamente con 1 fila
- ejecutar `update ... set ... where ...`: Repone 5 unidades de stock del monitor
- comprobar el resultado final: Verificas el nuevo stock en `aurora.db`

> **Antes de empezar:** En una tienda real el stock sube y baja todos los días, y a veces se retira un producto. Para eso existen `UPDATE` y `DELETE`, pero con una regla de oro vital.

> **Problema real:** Un descuido sin cláusula `WHERE` (`DELETE FROM productos;` o `UPDATE productos SET stock = 0;`) borra o sobrescribe TODA la tabla en milisegundos.

> **En palabras sencillas:** Antes de ejecutar un `UPDATE` o `DELETE`, haz primero un `SELECT` con el **mismo `WHERE`** para ver exactamente qué filas vas a tocar.

#### Cómo funciona

```mermaid
flowchart LR
  Check["1. SELECT ... WHERE sku='MON-005'"] --> Upd["2. UPDATE ... WHERE sku='MON-005'"]
```

1. **Probar el filtro primero con `SELECT`:** Confirmas que coincide exactamente con 1 fila.
2. **Ejecutar `UPDATE ... SET ... WHERE ...`:** Repone 5 unidades de stock del monitor.
3. **Comprobar el resultado final:** Verificas el nuevo stock en `aurora.db`.

#### Glosario del tema
- **`UPDATE` / `DELETE`:** Sentencias DML para modificar o eliminar filas existentes que cumplan el `WHERE`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Base de datos Tienda Aurora (aurora.db)** · Carpeta única `~/labs/sql/tienda-aurora` · Archivo que creas o editas ahora: `03_actualizar_stock.sql` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/sql/tienda-aurora`: `aurora.db`, `02_insertar_y_leer.sql` · Comando para probarlo: `sqlite3 -header -column aurora.db < 03_actualizar_stock.sql`.

Asegúrate de estar dentro de `~/labs/sql/tienda-aurora` y crea o actualiza `03_actualizar_stock.sql`:

```sql
UPDATE productos
SET stock = stock + 5
WHERE sku = 'MON-005';

SELECT sku, nombre, stock FROM productos WHERE sku = 'MON-005';
```

Ejecuta en tu terminal dentro de `~/labs/sql/tienda-aurora`:

```bash
sqlite3 -header -column aurora.db < 03_actualizar_stock.sql
```

Nota `stock = stock + 5`: lee el valor actual y le suma 5 de forma relativa en vez de sobrescribirlo con un número fijo.

> **Salida esperada:**
> ```text
> sku      nombre               stock
> MON-005  Monitor 27 pulgadas  5
> ```

> **Trampa común:** Ejecutar `UPDATE` o `DELETE` sin `WHERE`: modifica o borra todas las filas de la tabla sin pedir confirmación.

> **Si algo falla:**
> - **Modifiqué todas las filas por accidente en práctica:** En producción usarás transacciones (`BEGIN; ... ROLLBACK;`), que aprenderás en el Módulo 9.

> **Dudas frecuentes:**
> - *¿Puedo actualizar varias columnas a la vez?* Sí, sepáralas con comas: `SET stock = 10, precio_centavos = 27900`.

#### Ejercicio verificable 3
¿Qué hábito simple evita borrar o sobrescribir accidentalmente toda una tabla con `DELETE` o `UPDATE`?

**Respuesta esperada:** Probar primero un SELECT con la misma cláusula WHERE para verificar exactamente qué filas coinciden

</details>

> **Hacia dónde vamos:** Ya tienes listo *Base de datos aurora.db creada en ~/labs/sql/tienda-aurora con la tabla productos y tus primeros registros* dentro de `~/labs/sql/tienda-aurora`. En el [Módulo 1: Filtros y ordenamiento](/curso/sql/1) continuaremos sobre estos mismos archivos para avanzar a **Filtrar, ordenar y paginar resultados: WHERE, ORDER BY y LIMIT**.
