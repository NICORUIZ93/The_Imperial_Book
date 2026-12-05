# Módulo 3: Modelado relacional, claves foráneas, restricciones y normalización

> **Tu punto de partida real:** Ya dominas consultar una tabla única. Ahora aprenderás a diseñar múltiples tablas conectadas sin datos duplicados ni huérfanos, proteger la integridad desde la base con `PRIMARY KEY`, `FOREIGN KEY` y `CHECK`, y aplicar normalización práctica hasta 3FN.

> **De dónde venimos:** En el [Módulo 2: GROUP BY, CASE y EXISTS](/curso/sql/2) cerraste *Reportes agregados por categoría con segmentación condicional y anti-filtros seguros*. Ahora abres `~/labs/sql/m3` dentro del proyecto **Base de datos de Tienda Aurora** para dar el siguiente paso lógico: **Modelado relacional, claves foráneas, restricciones y normalización**.

## Aprende construyendo

### Tema 1: Claves primarias (`PRIMARY KEY`) y foráneas (`FOREIGN KEY`) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir claves primarias naturales frente a claves subrogadas (`IDENTITY`, `UUID`);
- activar y verificar `FOREIGN KEY` reales (recordando el detalle clave de `PRAGMA foreign_keys = ON` en SQLite);
- elegir el comportamiento correcto al borrar padres (`ON DELETE RESTRICT` vs `CASCADE` vs `SET NULL`).

> **Antes de seguir:** Una **clave primaria (`PRIMARY KEY`)** identifica de manera única e irrepetible cada fila de su propia tabla; una **clave foránea (`FOREIGN KEY`)** apunta desde una tabla hija hacia la clave primaria de su tabla padre.

> **Problema real:** Guardas los pedidos con `cliente_id = 99`, pero alguien borra al cliente `99` o inserta `cliente_id = 9999` que jamás existió; la app intenta facturar pedidos de un fantasma y falla en producción con datos huérfanos imposibles de reconciliar.

> **Modelo mental:** La clave foránea es un **contrato vigilado por la base de datos**: impide guardar una factura de un cliente inexistente y prohíbe borrar un cliente mientras conserve facturas vivas (a menos que configures explícitamente otra política como `ON DELETE CASCADE` o `SET NULL`).

#### Cómo funciona

```mermaid
flowchart LR
  Cli["Tabla clientes (id PK)"] -->|"1:N referenciada por"| Ped["Tabla ordenes (cliente_id FK)"]
  Ped -->|"Insert con cliente inexistente"| Reject["Rechazo inmediato FOREIGN KEY constraint"]
  Cli -->|"Delete con ordenes activas"| Policy{"Política ON DELETE"}
  Policy -->|"RESTRICT"| Block["Bloquea borrado (seguro)"]
  Policy -->|"CASCADE"| Wipe["Borra hijos automáticamente"]
```

1. **Identidad en padre:** `clientes.id` garantiza unicidad y sirve como destino exacto del puntero.
2. **Enlace en hijo:** `ordenes.cliente_id REFERENCES clientes(id)` verifica cada `INSERT` y `UPDATE`.
3. **Integridad en SQLite vs PostgreSQL:** PostgreSQL exige claves foráneas siempre por defecto; **SQLite las trae apagadas en cada conexión nueva** hasta ejecutar `PRAGMA foreign_keys = ON;`.

#### Glosario del tema
- **Integridad referencial:** Regla por la cual toda clave foránea debe apuntar a un registro existente válido en la tabla padre (o ser `NULL` si se permite).
- **`ON DELETE RESTRICT`:** Comportamiento seguro por defecto que impide eliminar un padre si aún existen filas hijas referenciándolo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Base de datos de Tienda Aurora** · Carpeta `~/labs/sql/m3` · Archivo/entorno `consulta.sql` · Estado previo: arrancas limpio en `~/labs/sql/m3` tras completar la preparación inicial del capítulo · Ejecución: `sqlite3 ~/labs/sql/m3/aurora.db < consulta.sql`.

Enciende claves foráneas en SQLite, crea `autores` y `libros` con relación `1:N` y provoca deliberadamente el rechazo por padre inexistente:

```sql
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS autores (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS libros (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  titulo TEXT NOT NULL,
  autor_id INTEGER NOT NULL REFERENCES autores(id) ON DELETE RESTRICT
);

INSERT INTO autores (nombre) VALUES ('Martin Kleppmann');
INSERT INTO libros (titulo, autor_id) VALUES ('Designing Data-Intensive Applications', 1);

-- Esta inserción debe fallar porque el autor 999 no existe:
-- INSERT INTO libros (titulo, autor_id) VALUES ('Libro fantasma', 999);
```

> **Salida esperada:** El libro `1` se guarda sin problemas; al intentar insertar `autor_id = 999`, SQLite responde `Runtime error: FOREIGN KEY constraint failed`.

> **Trampa común:** Configurar `ON DELETE CASCADE` por comodidad en tablas críticas (`clientes -> facturas`). Si un bug borra un usuario administrativo, `CASCADE` elimina de un golpe 5 años de historial contable irrecuperable. Usa `RESTRICT` en registros históricos/financieros.

> **Si algo falla:**
> - **SQLite dejó insertar `autor_id = 999` sin error:** Olvidaste ejecutar `PRAGMA foreign_keys = ON;` al abrir la nueva conexión de `sqlite3`.

> **Dudas frecuentes:**
> - *¿Conviene usar enteros incrementales (`INT`/`BIGINT`) o `UUID` como `PRIMARY KEY`?* Enteros/BIGINT locales ocupan 4–8 bytes y hacen índices B-Tree muy compactos; `UUIDv7` (ordenables por tiempo) brillan cuando generas IDs en clientes o servicios distribuidos antes de llegar a la base.

#### Ejercicio verificable 1
En SQLite, ¿qué instrucción debes ejecutar al inicio de cada conexión para que el motor haga cumplir realmente las restricciones `FOREIGN KEY`?

**Respuesta esperada:** PRAGMA foreign_keys = ON
</details>

### Tema 2: Relaciones N:M (Muchos a Muchos) y restricciones `UNIQUE` / `CHECK` · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- modelar relaciones **muchos a muchos (N:M)** mediante una tabla intermedia (*join table* / tabla puente);
- evitar duplicados compuestos con `PRIMARY KEY (orden_id, producto_id)` o `UNIQUE (...)`;
- blindar reglas de dominio con restricciones `CHECK` directamente en la definición de la tabla.

> **Antes de seguir:** En una relación **1:N** (1 autor → muchos libros), la clave foránea vive en la tabla del "muchos". En una relación **N:M** (una orden tiene muchos productos y un producto aparece en muchas órdenes), ninguna de las dos tablas puede guardar sola la lista de IDs de la otra.

> **Problema real:** Un desarrollador mete una lista separada por comas (`productos = "1,4,9"`) dentro de la tabla `ordenes` para ahorrarse una tabla; meses después nadie puede filtrar qué órdenes contienen el producto `4` usando índices ni validar si el producto `9` sigue existiendo ni guardar cuántas unidades llevó de cada uno.

> **Modelo mental:** Para conectar dos mundos N:M creas una **tabla puente** (`orden_items`) que convierte 1 relación N:M en dos relaciones limpias 1:N (`ordenes -> orden_items <- productos`). Además, esa tabla puente es el lugar natural donde viven atributos de la relación como `cantidad` y `precio_unitario_congelado`.

#### Cómo funciona

```mermaid
flowchart LR
  Ord["ordenes (id PK)"] -->|"1:N"| Items["orden_items (orden_id FK, producto_id FK, cantidad, CHECK)"]
  Prod["productos (id PK)"] -->|"1:N"| Items
```

1. **Descomposición N:M:** `orden_items` guarda una fila por cada par `(orden_id, producto_id)` que participa en la compra.
2. **Clave primaria compuesta:** Declarar `PRIMARY KEY (orden_id, producto_id)` prohíbe duplicar el mismo producto dos veces como líneas separadas dentro de la misma orden (en su lugar sumas a `cantidad`).
3. **Reglas inviolables (`CHECK`):** `CHECK (cantidad > 0)` bloquea unidades negativas desde cualquier cliente o API que toque la base.

#### Glosario del tema
- **Tabla puente (Join Table):** Tabla intermedia en una relación N:M cuyas claves foráneas apuntan a las dos tablas conectadas.
- **Restricción `CHECK`:** Condición booleana declarada en la tabla que toda fila nueva o modificada debe satisfacer antes de confirmarse.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Base de datos de Tienda Aurora** · Carpeta `~/labs/sql/m3` · Archivo/entorno `consulta.sql` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/sql/m3` · Ejecución: `sqlite3 ~/labs/sql/m3/aurora.db < consulta.sql`.

Modela el carrito/orden real de una tienda con relación N:M mediante `cabeceras_orden` e `items_orden`:

```sql
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS cabeceras_orden (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  cliente_email TEXT NOT NULL,
  estado TEXT NOT NULL CHECK (estado IN ('borrador', 'pagado', 'cancelado')) DEFAULT 'borrador'
);

CREATE TABLE IF NOT EXISTS items_orden (
  orden_id INTEGER NOT NULL REFERENCES cabeceras_orden(id) ON DELETE CASCADE,
  producto_id INTEGER NOT NULL REFERENCES productos(id) ON DELETE RESTRICT,
  cantidad INTEGER NOT NULL CHECK (cantidad > 0),
  precio_unitario_centavos INTEGER NOT NULL CHECK (precio_unitario_centavos >= 0),
  PRIMARY KEY (orden_id, producto_id)
);

INSERT INTO cabeceras_orden (cliente_email, estado) VALUES ('ana@ejemplo.dev', 'pagado');
INSERT INTO items_orden (orden_id, producto_id, cantidad, precio_unitario_centavos) VALUES
  (1, 1, 2, 8990),
  (1, 2, 1, 3450);

SELECT * FROM items_orden;
```

> **Salida esperada:** Dos filas asociadas a `orden_id = 1`, con `cantidad` positiva y clave primaria compuesta `(1, 1)` y `(1, 2)`.

> **Trampa común:** Guardar precios únicamente referenciando a `productos.precio_centavos` sin copiar `precio_unitario_centavos` dentro de `items_orden`. Si el mes que viene subes el precio del teclado, reescribirías retrospectivamente el valor histórico de todas las facturas emitidas el año pasado.

> **Si algo falla:**
> - **`CHECK constraint failed`:** Intentaste insertar un estado fuera de `('borrador', 'pagado', 'cancelado')` o una `cantidad <= 0`.

> **Dudas frecuentes:**
> - *¿Puedo poner `UNIQUE` sobre múltiples columnas como `(tenant_id, sku)`?* Sí: garantiza que un SKU no se repita dentro de la misma empresa, permitiendo que empresas distintas usen el mismo código.

#### Ejercicio verificable 2
Para modelar una relación muchos a muchos (N:M) entre `estudiantes` y `cursos` guardando la fecha de matrícula y evitando inscripciones duplicadas, ¿cómo se llama el recurso estructural necesario en SQL?

**Respuesta esperada:** Tabla puente|tabla intermedia|join table
</details>

### Tema 3: Normalización práctica (1FN, 2FN, 3FN) sin sobre-ingeniería · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- detectar columnas con múltiples valores separados por comas o grupos repetidos (**1FN**);
- eliminar dependencias parciales en claves compuestas (**2FN**) y dependencias transitivas (**3FN**);
- decidir con criterio cuándo **desnormalizar** intencionadamente (por ejemplo guardar el precio congelado de factura o una caché leída).

> **Antes de seguir:** Normalizar no significa crear treinta tablas por capricho académico; significa organizar tus datos para que **un mismo hecho viva en un solo lugar** y cambiarlo no deje copias contradictorias por toda la base.

> **Problema real:** Tienes una sola tabla `pedidos` que repite `nombre_categoria` y `color_categoria` en 50 000 filas; cambian el nombre de la categoría en 30 000 filas y dejan otras 20 000 con el texto viejo, rompiendo todos los filtros del dashboard.

> **Modelo mental:** Las tres primeras formas normales se recuerdan en una frase clásica de Bill Kent: cada atributo no clave depende de **la clave (1FN)**, de **toda la clave (2FN)** y **nada más que de la clave (3FN)**.

#### Cómo funciona

```mermaid
flowchart LR
  Raw["Tabla sin normalizar (listas CSV, texto repetido)"] -->|"1FN: valores atómicos"| N1["Sin arrays ni columnas repetidas col1, col2"]
  N1 -->|"2FN: depender de toda la PK"| N2["Sin datos del producto sueltos en PK compuesta"]
  N2 -->|"3FN: depender solo de la PK"| N3["Categoría vive en tabla categorias, no repetida"]
```

1. **1FN (Atómica):** Cada celda guarda un único valor (nada de `"azul,urgente"` ni columnas `telefono1, telefono2, telefono3`).
2. **2FN (Clave completa):** Si la clave primaria es compuesta `(orden_id, producto_id)`, el nombre actual del producto pertenece a `productos`, no a `items_orden`.
3. **3FN (Sin saltos transitivos):** Si `orden -> cliente_id -> ciudad_cliente`, la `ciudad_cliente` vive en `clientes`, no copiada en cada orden.

#### Glosario del tema
- **Anomalía de actualización:** Inconsistencia que ocurre cuando un mismo dato repetido en muchas filas se edita en unas sí y en otras no.
- **Desnormalización controlada:** Copiar deliberadamente un valor calculado o histórico en otra tabla (como `precio_unitario_al_comprar` o `total_cache`) por regla contable o rendimiento medido.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Base de datos de Tienda Aurora** · Carpeta `~/labs/sql/m3` · Archivo/entorno `consulta.sql` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/sql/m3` · Ejecución: `sqlite3 ~/labs/sql/m3/aurora.db < consulta.sql`.

Detecta con SQL directo un caso clásico de violación de 3FN (mismo cliente con datos contradictorios en tabla plana) antes y después de normalizar:

```sql
-- Ejemplo de detección de inconsistencia típica en tabla desnormalizada sin FK:
CREATE TEMP TABLE envios_desnormalizados (
  envio_id INT,
  ciudad_id INT,
  ciudad_nombre TEXT
);

INSERT INTO envios_desnormalizados VALUES
  (1, 10, 'Bogotá'),
  (2, 10, 'bogota'),
  (3, 10, 'Bogota D.C.');

-- Mismo ciudad_id con 3 nombres distintos: síntoma inequívoco de violar 3FN
SELECT ciudad_id, COUNT(DISTINCT ciudad_nombre) AS nombres_distintos
FROM envios_desnormalizados
GROUP BY ciudad_id
HAVING COUNT(DISTINCT ciudad_nombre) > 1;
```

> **Salida esperada:** `10 | 3` demostrando tres variantes incompatibles para el mismo ID por no haber extraído `ciudades` a su propia tabla.

> **Trampa común:** Confundir normalización con prohibir copiar el `precio_unitario_centavos` en `items_orden`. Ese precio en `items_orden` no es una copia del catálogo actual: es un **hecho histórico distinto** (*"cuánto costó en el instante de la compra"*).

> **Si algo falla:**
> - **Al separar tablas temes que los `JOIN` sean lentos:** Un `JOIN` sobre clave primaria con índice tarda microsegundos; en el Módulo 4 y Módulo 6 aprenderás a combinarlos e indexarlos limpiamente.

> **Dudas frecuentes:**
> - *¿Siempre hay que llegar a 4FN/5FN?* En desarrollo de software práctico, **3FN + copias históricas justificadas** cubre prácticamente el 99 % de los diseños profesionales.

#### Ejercicio verificable 3
Si una tabla `items_factura (factura_id, producto_id, nombre_actual_producto)` tiene como clave primaria `(factura_id, producto_id)` y `nombre_actual_producto` depende únicamente de `producto_id`, ¿qué forma normal está rompiendo?

**Respuesta esperada:** Segunda forma normal|2FN
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Construye el esquema normalizado de un sistema de cursos e inscripciones en SQL puro:
1. Crea `estudiantes`, `cursos` e `inscripciones` (N:M con `PRIMARY KEY (estudiante_id, curso_id)`).
2. Activa `PRAGMA foreign_keys = ON` y añade un `CHECK` sobre el estado de inscripción (`'activa'`, `'completada'`, `'baja'`).
3. Intenta insertar un `estudiante_id` inexistente y verifica que el motor bloquea el dato huérfano.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Esquema relacional completo de tienda e inscripciones con integridad referencial comprobada* en `~/labs/sql/m3`. En el [Módulo 4: JOINs y CTEs](/curso/sql/4) tomarás exactamente esta base para construir **Uniones (JOIN), UNION y CTEs (Tablas de Expresión Común)**.
