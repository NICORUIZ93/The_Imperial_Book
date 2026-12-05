# Módulo 5: Bases de datos — drivers y ORMs

> **De dónde venimos:** En el [Módulo 4: Express/Fastify](/curso/node/4) cerraste *API REST con middleware de logging, validación y manejo de errores centralizado*. Ahora abres `~/labs/node/m5` dentro del proyecto **API operativa de entregas** para dar el siguiente paso lógico: **Bases de datos — drivers y ORMs**.

## Aprende construyendo

Cada tema es un proyecto independiente que comienza en una carpeta vacía. Escribe manualmente los archivos fuente y de configuración indicados; no copies proyectos prefabricados ni reutilices archivos o bases de datos de otros temas. `npm init -y` crea el `package.json`, que después editas para declarar ESM. Las migraciones y el cliente de Prisma sí se generan con sus comandos, pero siempre a partir del schema que escribiste en este tema.

### Tema 1: PostgreSQL desde Node con el driver puro · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Conectar un servicio Node.js a PostgreSQL usando un único `pg.Pool` compartido y cerrarlo ordenadamente al apagar el proceso.
- Escribir consultas parametrizadas con placeholders posicionales (`$1`, `$2`) para erradicar ataques de SQL Injection.
- Levantar un entorno reproducible de PostgreSQL 16 con Docker Compose e inicializar tablas con `sql/init.sql`.

> **Problema real:** Concatenar variables de usuario dentro de consultas SQL (`"WHERE email = '" + email + "'"`) abre brechas críticas de SQL Injection y agota conexiones si creas clientes nuevos en cada petición.

> **Modelo mental:** El driver `pg` mantiene un pool compartido y separa los datos de la sintaxis SQL mediante placeholders posicionales (`$1, $2`), enviando texto SQL y parámetros por separado al motor PostgreSQL.

#### CÓMO FUNCIONA

- Usa siempre **`pool.query(sql, [param1, param2])`** con parámetros `$1, $2`, jamás interpolación `${...}` en strings SQL.
- Crea **un único `new pg.Pool(...)`** por proceso Node.js reutilizable en toda la aplicación y ciérralo al apagar (`SIGTERM`).

Al enviar `pool.query("SELECT * FROM usuarios WHERE email = $1", [email])`, el protocolo binario de PostgreSQL (*Extended Query Protocol*) envía primero la plantilla SQL para que el motor la parsee y planifique, y aparte los valores del array: incluso si `email` contiene `' OR 1=1 --`, PostgreSQL lo trata estrictamente como texto literal y nunca como código SQL ejecutable.

#### Glosario del tema

- **Consulta parametrizada (Prepared / Parameterized query)**
  - **Definición técnica:** Consulta SQL donde los valores variables se sustituyen por marcadores posicionales (`$1`, `$2` en PostgreSQL) enviados en un canal separado de la sentencia SQL.
  - **En palabras sencillas:** Mandar la receta SQL y los ingredientes del usuario en sobres separados para que un dato malicioso jamás pueda alterar la receta.
  - **Ejemplo:** `await pool.query("SELECT * FROM usuarios WHERE email = $1", [email])`.
  - **Error típico:** Usar template literals `` `SELECT * FROM clientes WHERE email = '${email}'` `` o intentar parametrizar nombres de tablas/columnas con `$1` (los identificadores no aceptan placeholders y deben validarse contra una lista blanca).
- **`pg.Pool`**
  - **Definición técnica:** Gestor de conexiones reutilizables del driver `pg` que mantiene un conjunto acotado de sockets TCP abiertos hacia PostgreSQL y los presta a cada consulta.
  - **En palabras sencillas:** Una flota compartida de líneas directas a la base de datos que se reutilizan en lugar de marcar y colgar en cada petición HTTP.
  - **Ejemplo:** `const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });`.
  - **Error típico:** Instanciar `new pg.Pool()` o `new pg.Client()` dentro de cada ruta HTTP, agotando `max_connections` de PostgreSQL en segundos bajo carga.
- **SQL Injection**
  - **Definición técnica:** Vulnerabilidad crítica que permite a un atacante alterar la estructura lógica de una consulta SQL inyectando sintaxis a través de entradas no parametrizadas.
  - **En palabras sencillas:** Cuando un texto escrito por el usuario engaña a la base de datos para leer datos ajenos, saltarse el login o borrar tablas.
  - **Ejemplo:** Un campo `email` con `' OR '1'='1` en una consulta concatenada devuelve todas las filas de `usuarios`.
  - **Error típico:** Intentar prevenir SQL Injection escapando comillas a mano con `.replace("'", "")` en lugar de usar siempre consultas parametrizadas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas** · Carpeta `~/labs/node/m5` · Archivo/entorno `sql/init.sql` · Estado previo: arrancas limpio en `~/labs/node/m5` tras completar la preparación inicial del capítulo · Ejecución: `docker --version`.

```js
import pg from "pg";
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
// SEGURO: el parámetro permanece separado del SQL.
const { rows } = await pool.query("SELECT * FROM usuarios WHERE email = $1", [email]);
// PELIGROSO: interpolar email en el string cambiaría la estructura ejecutable.
```

```bash
docker --version
docker compose version
```

```bash
mkdir ejemplo-pg-driver
cd ejemplo-pg-driver
npm init -y
npm install pg
mkdir src sql
```

```yaml
services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: academia
      POSTGRES_PASSWORD: academia_local
      POSTGRES_DB: ejemplo_pg
    ports:
      - "5433:5432"
    volumes:
      - ./sql/init.sql:/docker-entrypoint-initdb.d/init.sql:ro
```

```sql
CREATE TABLE clientes (
  id SERIAL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  nombre TEXT NOT NULL
);

INSERT INTO clientes (email, nombre)
VALUES ('ana@example.test', 'Ana');
```

```text
DATABASE_URL=postgresql://academia:academia_local@127.0.0.1:5433/ejemplo_pg
```

> **Trampa común:** Olvidar escuchar el evento `pool.on("error", ...)` en `pg.Pool`; si una conexión inactiva dentro del pool se corta por un reinicio de PostgreSQL o un firewall, `pg.Pool` emite `"error"` y sin listener Node terminará el proceso con excepción no capturada.

#### Ejercicio verificable 1

Si un cliente envía `email = "' OR '1'='1"` a `pool.query("SELECT * FROM clientes WHERE email = $1", [email])`, ¿cuántas filas devuelve PostgreSQL sobre la tabla `clientes` inicializada con `sql/init.sql` y por qué?

<details>
<summary>Ver solución comentada</summary>

Devuelve **0 filas** (`rows: []`). Al usar el placeholder `$1`, PostgreSQL busca literalmente un registro cuyo campo `email` sea exactamente la cadena `"' OR '1'='1"`, sin interpretar `OR` ni las comillas como operadores SQL. Como solo existe `'ana@example.test'`, no hay coincidencias.

</details>

**Respuesta esperada:** Devuelve 0 filas porque `$1` envía el valor separado de la sintaxis SQL y PostgreSQL busca literalmente el texto `"' OR '1'='1"` en la columna `email`.

</details>

### Tema 2: Prisma — schema, migraciones y queries tipadas · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Modelar entidades, valores por defecto e índices (`@@index`) en `prisma/schema.prisma` y configurar el adaptador en `prisma.config.ts`.
- Distinguir cuándo usar `prisma migrate dev` (desarrollo local) frente a `prisma migrate deploy` (CI y producción) y por qué evitar `db push` en producción.
- Reutilizar un único `PrismaClient` tipado y evitar errores de rendimiento como consultas N+1 al cargar relaciones.

> **Problema real:** Un equipo modifica columnas manualmente en la base de datos de producción sin migraciones versionadas; días después el código desplegado falla con `column does not exist` porque el esquema de producción divergió del de desarrollo y de los tipos del código.

> **Modelo mental:** Prisma compila un schema declarativo en tipos TypeScript exactos y migraciones SQL versionadas (`prisma migrate`), manteniendo siempre un singleton `PrismaClient` y vigilando las relaciones cargadas para evitar consultas N+1.

#### CÓMO FUNCIONA

- Define modelos e índices en `schema.prisma`, aplica migraciones reproducibles en CI/producción con `npx prisma migrate deploy` (nunca `db push` en prod) y reutiliza un solo `PrismaClient`.

Al definir `model Tarea` en `prisma/schema.prisma`, `prisma migrate dev` genera el archivo SQL inmutable en `prisma/migrations/` (que se guarda en Git) y `prisma generate` produce el cliente tipado en `generated/prisma` (que se ignora en Git y se regenera en build).

#### Glosario del tema

- **Schema declarativo (`schema.prisma`)**
  - **Definición técnica:** Archivo fuente único que describe modelos, relaciones, restricciones (`@id`, `@unique`) e índices (`@@index`) a partir del cual Prisma genera tanto migraciones SQL como el cliente tipado.
  - **En palabras sencillas:** El plano maestro de tu base de datos que mantiene sincronizados tablas SQL y tipos TypeScript.
  - **Ejemplo:** `model Tarea` con `@@index([completada])` acelera búsquedas filtradas por estado.
  - **Error típico:** Editar las tablas directamente en la base de datos sin actualizar `schema.prisma` ni generar migración, provocando deriva de esquema (*schema drift*).
- **`prisma migrate deploy` vs `prisma db push`**
  - **Definición técnica:** `migrate deploy` aplica en orden únicamente los archivos SQL versionados pendientes en `prisma/migrations/` de forma segura y auditada; `db push` sincroniza el esquema directamente sin crear historial de migraciones y puede borrar datos.
  - **En palabras sencillas:** `migrate deploy` es el protocolo seguro de producción con historial; `db push` es solo para prototipos rápidos desechables.
  - **Ejemplo:** Ejecutar `npx prisma migrate deploy` como paso previo al arranque del contenedor en producción.
  - **Error típico:** Ejecutar `prisma migrate dev` o `prisma db push` contra la base de datos de producción, arriesgando reinicios interactivos o pérdida de columnas.
- **Problema N+1**
  - **Definición técnica:** Antipatatrón de acceso a datos donde se ejecuta 1 consulta para traer `N` registros padres y luego `N` consultas adicionales dentro de un bucle para traer una relación hija de cada uno.
  - **En palabras sencillas:** Hacer 101 viajes a la base de datos en lugar de 1 o 2 cuando quieres listar 100 usuarios con sus tareas.
  - **Ejemplo:** Usar `include: { tareas: true }` o `select` específico en una sola operación de Prisma en vez de hacer `await prisma.tarea.findMany(...)` dentro de un `for`.
  - **Error típico:** Traer con `include` relaciones gigantes que el endpoint no necesita, sobrecargando memoria y red.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas** · Carpeta `~/labs/node/m5` · Archivo/entorno `prisma.config.ts` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/node/m5` · Ejecución: `mkdir ejemplo-prisma-sqlite`.

```js
const tarea = await prisma.tarea.create({
  data: { titulo: "Aprender Prisma", usuarioId: 1 },
});
```

```bash
mkdir ejemplo-prisma-sqlite
cd ejemplo-prisma-sqlite
npm init -y
npm install @prisma/client @prisma/adapter-better-sqlite3 dotenv
npm install --save-dev prisma @types/better-sqlite3 tsx
mkdir src prisma
```

```text
DATABASE_URL="file:./dev.db"
```

```text
.env
node_modules/
generated/
```

```ts
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env.DATABASE_URL,
  },
});
```

```prisma
generator client {
  provider = "prisma-client"
  output   = "../generated/prisma"
}

datasource db {
  provider = "sqlite"
}

model Tarea {
  id         Int      @id @default(autoincrement())
  titulo     String
  completada Boolean  @default(false)
  creadaEn   DateTime @default(now())

  @@index([completada])
}
```

> **Trampa común:** Instanciar `new PrismaClient()` dentro de cada función de servicio o ruta en lugar de exportar un único singleton compartido; cada instancia abre su propio pool de conexiones y puede agotar rápidamente las conexiones de la base de datos.

#### Ejercicio verificable 2

En el `.gitignore` del laboratorio se incluye `generated/` pero **no** `prisma/migrations/`. ¿Por qué `prisma/migrations/` sí debe versionarse en Git mientras que `generated/` se regenera en cada entorno?

<details>
<summary>Ver solución comentada</summary>

`prisma/migrations/` contiene el historial SQL exacto y ordenado que define cómo evolucionó la base de datos, indispensable para que `npx prisma migrate deploy` reproduzca el mismo esquema en CI y producción. En cambio, `generated/` es código derivado específico de la plataforma/versión que se reconstruye de forma determinista ejecutando `npx prisma generate` a partir de `prisma/schema.prisma`.

</details>

**Respuesta esperada:** `prisma/migrations/` es la historia SQL reproducible necesaria para `migrate deploy` en todos los entornos, mientras que `generated/` es un artefacto derivado que se regenera con `prisma generate`.

</details>

### Tema 3: Pool de conexiones y transacciones · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Adquirir una conexión dedicada del pool con `await pool.connect()` y garantizar su devolución en `finally { cliente.release(); }` para evitar fugas del pool.
- Ejecutar operaciones compuestas dentro de una transacción explícita (`BEGIN` / `COMMIT` / `ROLLBACK`) que impida estados inconsistentes a medias.
- Prevenir condiciones de carrera de inventario (sobreventa) mediante actualizaciones atómicas condicionadas (`WHERE id = $2 AND stock >= $1`) respaldadas por restricciones `CHECK (stock >= 0)`.

> **Problema real:** Dos clientes compran simultáneamente la última unidad de un producto (`stock = 1`); ambos leen `stock === 1` en JavaScript, ambos descuentan y crean dos pedidos válidos, dejando el inventario en `-1` o creando un pedido sin stock real cuando falla el segundo paso.

> **Modelo mental:** En operaciones compuestas (`descontar stock` + `crear pedido`), `BEGIN ... COMMIT ... ROLLBACK` sobre una **misma conexión del pool** (`try / catch / finally { client.release() }`) impide estados a medias y protege frente a condiciones de carrera usando `WHERE stock >= $1` atómico en SQL.

#### CÓMO FUNCIONA

- Toma explícitamente una conexión (`await pool.connect()`), inicia `BEGIN`, usa actualizaciones condicionadas atómicas (`WHERE stock >= $1`), confirma `COMMIT` o ejecuta `ROLLBACK`, y libera siempre la conexión en **`finally { client.release(); }`**.

Al hacer `UPDATE productos SET stock = stock - $1 WHERE id = $2 AND stock >= $1 RETURNING id, stock`, PostgreSQL bloquea la fila involucrada durante la transacción: si llegan dos compras simultáneas por la última unidad, la segunda espera a que la primera haga `COMMIT`, reevalúa `stock >= 1` (ahora `0 >= 1` es falso), devuelve `rowCount === 0` y revierte limpiamente con `ROLLBACK`.

#### Glosario del tema

- **Transacción ACID (`BEGIN` / `COMMIT` / `ROLLBACK`)**
  - **Definición técnica:** Unidad lógica de trabajo en la base de datos cuyas sentencias se confirman todas juntas (`COMMIT`) o se revierten por completo (`ROLLBACK`) sobre la misma sesión/conexión.
  - **En palabras sencillas:** Regla de "todo o nada": o se descuenta el stock y se crea el pedido juntos, o no pasa ninguno de los dos.
  - **Ejemplo:** `await cliente.query("BEGIN"); ... await cliente.query("COMMIT");` con `ROLLBACK` en el `catch`.
  - **Error típico:** Ejecutar `BEGIN`, `UPDATE` y `COMMIT` usando `pool.query(...)` en lugar de `cliente.query(...)`: cada `pool.query` puede tomar una conexión distinta del pool y romper la transacción silenciosamente.
- **Condición de carrera (Race condition / TOCTOU)**
  - **Definición técnica:** Error de concurrencia (*Time-Of-Check to Time-Of-Use*) donde una lectura previa (`SELECT stock`) queda obsoleta antes de ejecutar la escritura (`UPDATE stock`), permitiendo sobreventa.
  - **En palabras sencillas:** Mirar si queda un cuaderno en la estantería, darte la vuelta y, mientras anotas el pedido, alguien más ya se lo llevó.
  - **Ejemplo:** Reemplazar `SELECT` + `if (stock < 1)` + `UPDATE` por un único `UPDATE ... WHERE id = $2 AND stock >= $1`.
  - **Error típico:** Creer que envolver un `findUnique` y un `update` dentro de `BEGIN ... COMMIT` (en aislamiento por defecto `READ COMMITTED`) elimina por sí solo la sobreventa sin usar condición atómica o `SELECT ... FOR UPDATE`.
- **`cliente.release()`**
  - **Definición técnica:** Método del cliente de `pg` que devuelve la conexión prestada al pool para que otras peticiones puedan reutilizarla.
  - **En palabras sencillas:** Devolver la llave de la sala de juntas al terminar, incluso si la reunión salió mal.
  - **Ejemplo:** `finally { cliente.release(); }`.
  - **Error típico:** Llamar `cliente.release()` solo al final del `try` y olvidarlo en el `finally`; tras `max` errores (3 en el laboratorio), el pool queda agotado y el servidor se congela esperando una conexión libre.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas** · Carpeta `~/labs/node/m5` · Archivo/entorno `src/server.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/node/m5` · Ejecución: `mkdir ejemplo-pool-transaccion`.

```js
await prisma.$transaction(async (tx) => {
  const producto = await tx.producto.findUnique({ where: { id } });
  if (producto.stock < 1) throw new Error("Sin stock");
  // Si otra operación cambia stock después de findUnique, este valor puede estar obsoleto.
  await tx.producto.update({ where: { id }, data: { stock: producto.stock - 1 } });
  await tx.pedido.create({ data: { productoId: id } });
});
```

```bash
mkdir ejemplo-pool-transaccion
cd ejemplo-pool-transaccion
npm init -y
npm install pg
mkdir src sql
```

```yaml
services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: academia
      POSTGRES_PASSWORD: academia_local
      POSTGRES_DB: tienda
    ports:
      - "5434:5432"
    volumes:
      - ./sql/init.sql:/docker-entrypoint-initdb.d/init.sql:ro
```

```sql
CREATE TABLE productos (
  id SERIAL PRIMARY KEY,
  nombre TEXT NOT NULL,
  stock INTEGER NOT NULL CHECK (stock >= 0)
);

CREATE TABLE pedidos (
  id SERIAL PRIMARY KEY,
  producto_id INTEGER NOT NULL REFERENCES productos(id),
  cantidad INTEGER NOT NULL CHECK (cantidad > 0)
);

INSERT INTO productos (nombre, stock) VALUES ('Cuaderno', 1);
```

```js
import pg from "pg";

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  max: 3, // Límite consciente para el laboratorio; no es un número universal.
});

async function crearPedido(productoId, cantidad) {
  const cliente = await pool.connect(); // Una misma conexión para toda la transacción.

  try {
    await cliente.query("BEGIN");

    const descuento = await cliente.query(
      `UPDATE productos
       SET stock = stock - $1
       WHERE id = $2 AND stock >= $1
       RETURNING id, stock`,
      [cantidad, productoId],
    );

    if (descuento.rowCount === 0) throw new Error("Stock insuficiente o producto inexistente");

    const pedido = await cliente.query(
      "INSERT INTO pedidos (producto_id, cantidad) VALUES ($1, $2) RETURNING id, producto_id, cantidad",
      [productoId, cantidad],
    );

    await cliente.query("COMMIT");
    return pedido.rows[0];
  } catch (error) {
    await cliente.query("ROLLBACK");
    throw error;
  } finally {
    cliente.release(); // Devuelve la conexión al pool; no la destruye.
  }
}

try {
  console.log("Pool máximo:", pool.options.max);
  console.log("Pedido creado:", await crearPedido(1, 1));
} catch (error) {
  console.error("Pedido rechazado:", error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
```

```bash
docker compose up -d
export DATABASE_URL='postgresql://academia:academia_local@127.0.0.1:5434/tienda'
node src/crear-pedido.js
```

> **Trampa común:** Ejecutar llamadas HTTP externas (como cobrar en una pasarela de pagos) dentro de una transacción abierta de PostgreSQL; mientras la API externa tarda segundos en responder, la conexión del pool y los bloqueos de fila quedan secuestrados, provocando timeouts en cascada.

#### Ejercicio verificable 3

Si ejecutas `node src/crear-pedido.js` **dos veces seguidas** contra la base de datos inicializada con `stock = 1` para `'Cuaderno'`, ¿qué sucede en la segunda ejecución y qué ocurre dentro del bloque `catch` y `finally` de `crearPedido`?

<details>
<summary>Ver solución comentada</summary>

La primera ejecución descuenta el stock de `1` a `0`, inserta el pedido y confirma `COMMIT`. En la segunda ejecución, `UPDATE productos SET stock = stock - 1 WHERE id = 1 AND stock >= 1` no modifica ninguna fila (`descuento.rowCount === 0`), lanza `Error("Stock insuficiente o producto inexistente")`, el `catch` ejecuta `ROLLBACK` y relanza el error, y el `finally` devuelve la conexión al pool con `cliente.release()`. El proceso imprime `Pedido rechazado: Stock insuficiente o producto inexistente` y sale con código `1`.

</details>

**Respuesta esperada:** La segunda ejecución obtiene `descuento.rowCount === 0`, lanza error, ejecuta `ROLLBACK` en el `catch`, libera la conexión con `cliente.release()` en el `finally` y sale con código `1` sin crear un segundo pedido.

</details>

### Tema 4: MongoDB con Mongoose y otras alternativas de ORM · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Definir esquemas con validación, normalización (`trim`, `lowercase`) e índices únicos (`unique: true`) en Mongoose.
- Optimizar consultas de solo lectura en MongoDB usando `.lean()` para obtener objetos JavaScript planos sin el coste de hidratar documentos Mongoose.
- Comparar con criterio cuándo conviene un ODM documental (Mongoose) frente a ORMs o query builders SQL (Prisma, Drizzle, Knex).

> **Problema real:** Un equipo adopta MongoDB asumiendo "esquema libre" y termina con documentos inconsistentes (`email` en mayúsculas, nombres con espacios o duplicados) y endpoints de listado lentos porque hidratan miles de instancias pesadas de Mongoose y hacen `COLLSCAN` sin índices.

> **Modelo mental:** Las bases documentales exigen validación en frontera igual que las relacionales; Mongoose impone esquemas en aplicación, `.lean()` acelera lecturas masivas sin hidratar instancias ODM, y debes elegir índices conscientes para evitar `COLLSCAN`.

#### CÓMO FUNCIONA

- Define tipos, `required` e índices explícitos en tus `mongoose.Schema`, proyecta documentos planos con `.lean()` en consultas de solo lectura y evita referencias sin índices en colecciones grandes.

Al ejecutar `Cliente.create({ nombre: "Ana", email: "ANA@ejemplo.test" })`, Mongoose aplica validadores y transformadores del esquema (`lowercase: true` convierte el correo a `"ana@ejemplo.test"`) antes de persistir en MongoDB. Al consultar con `.findById(cliente.id).lean()`, se omite la creación de un objeto `Document` con métodos y seguimiento de cambios, devolviendo un objeto plano ligero ideal para serializar a JSON.

#### Glosario del tema

- **`.lean()` en Mongoose**
  - **Definición técnica:** Modificador de consulta que indica a Mongoose devolver objetos JavaScript planos (POJO) directamente desde el driver de MongoDB en lugar de instancias completas de `MongooseDocument`.
  - **En palabras sencillas:** Pedir solo los datos ligeros para responder JSON sin cargar todo el equipaje de métodos `.save()` de Mongoose.
  - **Ejemplo:** `await Cliente.findById(cliente.id).lean()`.
  - **Error típico:** Intentar llamar `encontrado.save()` o acceder a un virtual no configurado sobre un resultado obtenido con `.lean()`.
- **`COLLSCAN` vs `IXSCAN`**
  - **Definición técnica:** En los planes de ejecución de MongoDB (`explain()`), `COLLSCAN` significa recorrer todos los documentos de la colección uno por uno; `IXSCAN` indica que la consulta aprovechó un índice B-tree.
  - **En palabras sencillas:** Leer el libro entero página por página (`COLLSCAN`) frente a ir directo al índice del final (`IXSCAN`).
  - **Ejemplo:** `email: { type: String, required: true, unique: true }` crea un índice único que evita recorrer toda la colección al buscar por correo.
  - **Error típico:** Creer que `unique: true` en Mongoose es un validador en memoria; en realidad crea un índice único en MongoDB, y si la colección ya tenía duplicados la creación del índice fallará.
- **`.populate()`**
  - **Definición técnica:** Método de Mongoose que resuelve referencias `ObjectId` ejecutando consultas adicionales a la colección referenciada y ensamblando el resultado en aplicación (no es un `JOIN` nativo en el motor).
  - **En palabras sencillas:** Traer automáticamente los datos del usuario a partir de su `ObjectId` guardado en cada tarea.
  - **Ejemplo:** `await Tarea.find().populate("usuario")`.
  - **Error típico:** Abusar de `.populate()` anidados sobre colecciones muy grandes cuando el patrón de acceso realmente requería un modelo relacional (PostgreSQL) o embeber el subdocumento.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas** · Carpeta `~/labs/node/m5` · Archivo/entorno `src/app.js` · Estado previo: continúas sobre el trabajo verificado en el **Tema 3** dentro de `~/labs/node/m5` · Ejecución: `mkdir ejemplo-mongoose`.

```js
const tareaSchema = new mongoose.Schema({
  titulo: { type: String, required: true },
  usuario: { type: mongoose.Schema.Types.ObjectId, ref: "Usuario" },
});
const Tarea = mongoose.model("Tarea", tareaSchema);
const tareas = await Tarea.find().populate("usuario");
```

```bash
mkdir ejemplo-mongoose
cd ejemplo-mongoose
npm init -y
npm install mongoose
mkdir src
docker run --name mongo-academia -p 27017:27017 -d mongo:7
```

```js
import mongoose from "mongoose";

const clienteSchema = new mongoose.Schema({
  nombre: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
});
const Cliente = mongoose.model("Cliente", clienteSchema);

await mongoose.connect("mongodb://127.0.0.1:27017/academia");
try {
  await Cliente.deleteMany({});
  const cliente = await Cliente.create({ nombre: "Ana", email: "ANA@ejemplo.test" });
  const encontrado = await Cliente.findById(cliente.id).lean();
  console.log({ id: encontrado._id.toString(), email: encontrado.email });
} finally {
  await mongoose.disconnect();
}
```

```bash
node src/app.js
```

```bash
docker rm -f mongo-academia
```

> **Trampa común:** Dejar `autoIndex: true` (el valor por defecto) en colecciones muy grandes de producción al desplegar nuevos índices; construir índices automáticamente al arrancar la app puede degradar el rendimiento de MongoDB bajo tráfico activo.

#### Ejercicio verificable 4

En `src/app.js`, al crear `{ nombre: "Ana", email: "ANA@ejemplo.test" }` y consultarlo con `.lean()`, ¿con qué valor exacto de `email` se imprime el resultado en consola y por qué se accede a `encontrado._id.toString()` en lugar de `encontrado.id`?

<details>
<summary>Ver solución comentada</summary>

`email` se imprime como `"ana@ejemplo.test"` en minúsculas porque el esquema declara `lowercase: true`. Además, se usa `encontrado._id.toString()` porque `.lean()` devuelve un objeto plano de MongoDB (que solo tiene `_id` de tipo `ObjectId`), y **no** una instancia de documento Mongoose, que es la que provee el getter virtual `.id`.

</details>

**Respuesta esperada:** `email` sale como `"ana@ejemplo.test"` por la opción `lowercase: true`, y se usa `encontrado._id.toString()` porque `.lean()` devuelve un objeto plano sin el getter virtual `.id` de Mongoose.

</details>

> **Hacia dónde vamos:** Con este capítulo dejaste listo *API con persistencia real en PostgreSQL usando Prisma y migraciones versionadas* en `~/labs/node/m5`. En el [Módulo 6: Auth](/curso/node/6) tomarás exactamente esta base para construir **Autenticación y autorización**.
