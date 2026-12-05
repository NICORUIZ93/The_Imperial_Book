# Módulo 0: ¿Qué es una base de datos relacional? Tablas, tipos y primeras sentencias

> **Tu punto de partida real:** No necesitas saber ningún lenguaje de programación previo ni Java ni Node. Aprenderás SQL desde cero absoluto ejecutando sentencias reales directamente contra SQLite y PostgreSQL desde tu terminal o editor SQL.

> **De dónde venimos:** Empiezas desde cero absoluto en el proyecto **Base de datos de Tienda Aurora**. Crea tu espacio de trabajo con `mkdir -p ~/labs/sql/m0 && cd ~/labs/sql/m0` (herramientas base: SQL, SQLite, PostgreSQL); cada tema siguiente evoluciona paso a paso sobre este mismo laboratorio.

## Aprende construyendo

### Tema 1: Tablas, filas, columnas e instalación de SQLite / PostgreSQL · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir una base de datos relacional (tablas conectadas con reglas) de una hoja de cálculo suelta;
- identificar exactamente qué representan **tabla**, **columna**, **fila** y **tipo de dato**;
- abrir una consola interactiva SQL (`sqlite3` o `psql`) lista para practicar.

> **Antes de seguir:** En ingeniería de software guardamos datos persistentes en disco para que no se pierdan al cerrar la app. SQL (*Structured Query Language*) es el idioma estándar para hablarle al motor de base de datos sin importar si tu app usa Python, Java, TypeScript o PHP.

> **Problema real:** Un negocio empieza guardando pedidos en archivos Excel o JSON; cuando dos personas editan a la vez, escriben textos distintos en la columna de precio o borran un cliente por error, nadie sabe qué versión es la verdadera.

> **Modelo mental:** Piensa en una **tabla** como un archivador estrictamente tipado: las **columnas** fijan el nombre y formato obligatorio de cada casilla (ej. texto, entero, fecha), y cada **fila** es una ficha completa que el motor valida antes de aceptarla.

#### Cómo funciona

```mermaid
flowchart LR
  SQL["Sentencia SQL (CREATE / INSERT / SELECT)"] --> Engine["Motor SQL (SQLite / PostgreSQL)"]
  Engine -->|"Valida esquema y tipos"| Table["Tabla en disco (Columnas tipadas + Filas)"]
  Table --> Result["Tabla de resultados en pantalla"]
```

1. **Envío declarativo:** Le dices al motor **qué** estructura o datos quieres en idioma SQL, nunca en qué sector exacto del disco buscar bytes.
2. **Validación de contrato:** El motor comprueba que la tabla existe y que cada columna recibe el tipo de dato permitido antes de escribir.
3. **Persistencia segura:** Si es SQLite, toda la base vive en un único archivo (`.db`); si es PostgreSQL, el servidor gestiona múltiples usuarios y conexiones simultáneas sobre un catálogo central.

#### Glosario del tema
- **Base de datos relacional:** Sistema que almacena información en tablas estructuradas conectadas entre sí y garantiza reglas estrictas de formato e integridad.
- **Motor SQL (DBMS):** Programa encargado de almacenar datos, optimizar consultas y evitar corrupción (ej. SQLite, PostgreSQL, MySQL).
- **Esquema (Schema):** Plano oficial que define qué tablas existen, sus columnas, sus tipos y sus restricciones.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Base de datos de Tienda Aurora** · Carpeta `~/labs/sql/m0` · Archivo/entorno `sqlite.org/download.html` · Estado previo: arrancas limpio en `~/labs/sql/m0` tras completar la preparación inicial del capítulo · Ejecución: `sqlite3 --version`.

Comprueba si tienes `sqlite3` instalado (viene preinstalado en macOS y la mayoría de distribuciones Linux; en Windows puedes instalarlo desde `sqlite.org` o usar PostgreSQL) y abre una base en archivo llamada `tienda.db`:

```bash
sqlite3 --version
sqlite3 tienda.db ".databases"
```

> **Salida esperada:** Una línea con la versión (ej. `3.45.x` o `3.46.x`) y `main: .../tienda.db r/w` indicando que el archivo está abierto en modo lectura/escritura.

> **Trampa común:** Abrir `sqlite3` sin nombre de archivo crea una base temporal solo en RAM; apenas escribes `.quit`, todo tu trabajo desaparece sin aviso. Pasa siempre un nombre de archivo (`sqlite3 tienda.db`).

> **Si algo falla:**
> - **En Windows `sqlite3` no se reconoce:** Descarga `sqlite-tools-win-x64` de `sqlite.org/download.html`, descomprímelo en `C:\sqlite` y añade esa carpeta al `PATH` (o levanta PostgreSQL en Docker si ya lo tienes).
> - **Aparece el prompt `...>` en vez de `sqlite>`:** Olvidaste cerrar una sentencia con punto y coma `;`. Escribe `;` y pulsa Enter.

> **Dudas frecuentes:**
> - *¿Si aprendo con SQLite luego me sirve para PostgreSQL?* Sí, el 95 % del SQL estándar (`SELECT`, `JOIN`, `GROUP BY`, subconsultas, ventanas y transacciones) funciona igual; además indicaremos explícitamente cuando alguna sintaxis pertenezca solo a PostgreSQL.

#### Ejercicio verificable 1
¿Qué carácter obligatorio marca el final de una sentencia SQL dentro de las consolas interactivas `sqlite3` y `psql` para que el motor la ejecute?

**Respuesta esperada:** ;|punto y coma
</details>

### Tema 2: Tipos de datos, `CREATE TABLE` e `INSERT INTO` · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- crear tablas desde cero eligiendo tipos de datos precisos (enteros, texto, dinero exacto y fechas);
- evitar usar punto flotante (`FLOAT` / `REAL`) para importes financieros;
- insertar una o múltiples filas de prueba con `INSERT INTO`.

> **Antes de seguir:** Cada columna lleva un tipo fijo elegido al diseñar la tabla; equivocarse con el tipo de dinero (usar `REAL` en vez de `INTEGER` en centavos o `NUMERIC(12,2)`) genera descuadres de céntimos difíciles de corregir después.

> **Problema real:** Un desarrollador guarda los precios en `FLOAT` o `REAL`; al sumar `0.10 + 0.20` el sistema imprime `0.30000000000000004`, provocando que las facturas no cuadren en contabilidad.

> **Modelo mental:** Elegir tipos en SQL es como diseñar el formulario de imprenta antes de imprimir mil fichas: `TEXT` / `VARCHAR` para nombres, `INTEGER` para cantidades o centavos (`1999` = `19.99 USD`), `NUMERIC(10, 2)` en PostgreSQL para decimales exactos y `DATE` / `TIMESTAMPTZ` (ISO-8601) para fechas.

#### Cómo funciona

```mermaid
flowchart LR
  DDL["CREATE TABLE productos (...)"] --> Rules["Fija columnas, tipos y NOT NULL"]
  DML["INSERT INTO productos VALUES (...)"] --> Check{"¿Cumple tipos?"}
  Check -->|"Sí"| Saved["Fila guardada en disco"]
  Check -->|"Falta NOT NULL"| Err["Rechaza con CONSTRAINT error"]
```

1. **Definición (`CREATE TABLE`):** Declaras el nombre de la tabla, cada columna, su tipo y si permite ausencia de dato (`NOT NULL` lo prohíbe).
2. **Inserción explícita (`INSERT INTO tabla (col1, col2) VALUES (...)`):** Siempre nombra las columnas en el paréntesis; así tus scripts no se rompen si mañana añades una columna nueva.
3. **Valores múltiples en una orden:** Separar tuplas por comas dentro de `VALUES (...), (...);` inserta lotes completos en una sola operación atómica.

#### Glosario del tema
- **DDL (Data Definition Language):** Subconjunto de SQL (`CREATE`, `ALTER`, `DROP`) que define o modifica la estructura de las tablas.
- **`NOT NULL`:** Restricción por columna que obliga a aportar siempre un valor válido al insertar o actualizar filas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Base de datos de Tienda Aurora** · Carpeta `~/labs/sql/m0` · Archivo/entorno `consulta.sql` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/sql/m0` · Ejecución: `sqlite3 ~/labs/sql/m0/aurora.db < consulta.sql`.

Crea la tabla `productos` usando centavos enteros exactos (`precio_centavos`) y carga 3 productos iniciales en SQL puro:

```sql
CREATE TABLE IF NOT EXISTS productos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sku TEXT NOT NULL UNIQUE,
  nombre TEXT NOT NULL,
  precio_centavos INTEGER NOT NULL CHECK (precio_centavos >= 0),
  stock INTEGER NOT NULL DEFAULT 0
);

INSERT INTO productos (sku, nombre, precio_centavos, stock) VALUES
  ('TEC-01', 'Teclado mecánico', 8990, 14),
  ('MOU-02', 'Ratón inalámbrico', 3450, 25),
  ('MON-03', 'Monitor 27 pulgadas', 29900, 6);

SELECT * FROM productos;
```

> **Salida esperada:**
> ```text
> 1|TEC-01|Teclado mecánico|8990|14
> 2|MOU-02|Ratón inalámbrico|3450|25
> 3|MON-03|Monitor 27 pulgadas|29900|6
> ```

> **Trampa común:** Guardar precios en `REAL` / `FLOAT`, o usar comillas dobles `"texto"` en lugar de comillas simples `'texto'` para literales de texto. En SQL estándar, las comillas simples `'...'` son texto; las comillas dobles `"..."` nombran identificadores (tablas o columnas).

> **Si algo falla:**
> - **`UNIQUE constraint failed: productos.sku`:** Intentaste insertar dos veces el mismo `sku`. Ejecuta `SELECT * FROM productos;` para ver las filas ya guardadas o limpia antes con `DROP TABLE IF EXISTS productos;`.
> - **`AUTOINCREMENT` falla en PostgreSQL:** PostgreSQL usa `INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY` (estándar SQL) en lugar de `AUTOINCREMENT`.

> **Dudas frecuentes:**
> - *¿Puedo mostrar el resultado en formato tabla legible en `sqlite3`?* Sí, ejecuta `.headers on` y `.mode box` (o `.mode column`) dentro de la consola `sqlite3`.

#### Ejercicio verificable 2
En SQL estándar, ¿qué tipo de comillas debes usar siempre alrededor de valores de texto literal como `'TEC-01'` o `'Pendiente'`?

**Respuesta esperada:** Comillas simples|'|simples
</details>

### Tema 3: Tu primer `SELECT`, alias y expresiones calculadas · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- proyectar únicamente las columnas necesarias en vez de abusar de `SELECT *`;
- calcular nuevas columnas derivadas al vuelo usando operadores matemáticos y `AS`;
- inspeccionar el esquema real de cualquier tabla desde SQL sin salir de la consola.

> **Antes de seguir:** `SELECT` no modifica nada en la base de datos: lee filas, calcula expresiones si se lo pides y devuelve una tabla temporal en pantalla.

> **Problema real:** Una aplicación consulta `SELECT * FROM usuarios` trayendo 35 columnas (incluyendo contraseñas hasheadas y blobs grandes) cuando solo necesitaba mostrar el nombre en una lista, multiplicando por 10 el tráfico de red.

> **Modelo mental:** `SELECT` es una ventana de lectura controlada: la cláusula `FROM` elige de qué archivador sacar fichas, y la lista después de `SELECT` decide qué casillas exactas copiar en la hoja de respuesta y con qué etiqueta (`AS`) mostrarlas.

#### Cómo funciona

```mermaid
flowchart LR
  From["1. FROM productos (lee filas origen)"] --> Calc["2. Evalúa expresiones (precio_centavos / 100.0)"]
  Calc --> Alias["3. Renombra columnas con AS"]
  Alias --> Out["4. Emite tabla resultado (sin modificar disco)"]
```

1. **Selección explícita de columnas:** Indicas `sku, nombre, stock` para traer exclusivamente los campos útiles.
2. **Cálculos en proyección:** Puedes dividir entre `100.0` (nota el `.0` decimal para evitar división entera) y calcular el valor total en inventario (`precio_centavos * stock`).
3. **Alias con `AS`:** Pone un encabezado claro al resultado (`AS valor_inventario`), sin cambiar el nombre real de la columna en la tabla.

#### Glosario del tema
- **Proyección:** Operación de `SELECT` que elige o calcula qué columnas aparecen en el resultado final.
- **Alias (`AS`):** Nombre temporal legible que asignas a una columna calculada o tabla únicamente durante esa consulta.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Base de datos de Tienda Aurora** · Carpeta `~/labs/sql/m0` · Archivo/entorno `tienda.sql` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/sql/m0` · Ejecución: `sqlite3 ~/labs/sql/m0/aurora.db < tienda.sql`.

Consulta catálogo, precios formateados en dólares y el valor total en almacén calculado sin alterar la tabla:

```sql
.headers on
.mode box

SELECT
  sku,
  nombre,
  ROUND(precio_centavos / 100.0, 2) AS precio_usd,
  stock,
  ROUND((precio_centavos * stock) / 100.0, 2) AS valor_inventario_usd
FROM productos;
```

> **Salida esperada:** Una tabla formateada con 3 filas y columnas `sku`, `nombre`, `precio_usd` (`89.9`, `34.5`, `299.0`), `stock` y `valor_inventario_usd` (`1258.6`, `862.5`, `1794.0`).

> **Trampa común:** Dividir dos enteros en SQL (`8990 / 100`) esperando `89.90`; tanto SQLite como PostgreSQL ejecutan **división entera** y truncan los decimales a `89`. Divide siempre entre `100.0` (con decimal) o usa `CAST(col AS NUMERIC)`.

> **Si algo falla:**
> - **`.headers on` da syntax error en PostgreSQL / DBeaver:** Los comandos que empiezan con punto (`.headers`, `.mode`) son meta-comandos exclusivos de la terminal `sqlite3`; ejecútalos solo en `sqlite3` (en PostgreSQL `\x` activa vista expandida).

> **Dudas frecuentes:**
> - *¿Por qué evitar `SELECT *` en producción?* Además de transferir columnas pesadas innecesarias, rompe la aplicación en silencio si alguien añade o reordena una columna en la tabla.

#### Ejercicio verificable 3
Si `precio_centavos` vale `8990` (entero), ¿qué resultado devuelve en SQLite y PostgreSQL la división entera `precio_centavos / 100` (sin `.0`)?

**Respuesta esperada:** 89
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra tu primera sesión en SQL ejecutando un script `tienda.sql` contra `sqlite3 tienda.db < tienda.sql`:
1. Crea la tabla `clientes` (`id`, `email TEXT NOT NULL UNIQUE`, `nombre TEXT NOT NULL`) e inserta 3 clientes.
2. Verifica con una consulta `SELECT` con alias (`AS`) que solo proyectas `id` y `nombre`.
3. Comprueba desde `sqlite3` con `PRAGMA table_info('clientes');` qué columnas y restricciones `NOT NULL` quedaron guardadas.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Script tienda.sql puro ejecutable en sqlite3 con esquema tipado y consultas iniciales* en `~/labs/sql/m0`. En el [Módulo 1: WHERE, NULL y DML seguro](/curso/sql/1) tomarás exactamente esta base para construir **Consultas esenciales, NULL sin errores y modificación segura**.
