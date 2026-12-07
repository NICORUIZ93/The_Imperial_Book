# Módulo 5: Bases de datos — drivers y ORMs

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Bases de datos — drivers y ORMs**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **PostgreSQL desde Node con el driver puro**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Bases de datos — drivers y ORMs**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Node.js ejecuta JavaScript fuera del navegador sobre V8 y **libuv**, delegando I/O de red y disco de forma asíncrona no bloqueante. Su modelo brilla en aplicaciones intensivas en entrada/salida siempre que respetes el Event Loop, propagues errores en promesas/streams y gestiones correctamente la contrapresión (*backpressure*). En este módulo aplicas exactamente ese principio al trabajar con **Bases de datos — drivers y ORMs**.

**Ficha conceptual (las 5 preguntas clave para Bases de datos — drivers y ORMs):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Bases de datos — drivers y ORMs** dentro de `node`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Bases de datos — drivers y ORMs** en proyectos de node. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `node`. |
| **Por qué se aplica aquí** | Porque dominar **Bases de datos — drivers y ORMs** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Bases de datos — drivers y ORMs**. |


### Tema 1: PostgreSQL desde Node con el driver puro · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Conectar un servicio Node.js a PostgreSQL usando un único `pg.Pool` compartido y cerrarlo ordenadamente al apagar el proceso.
- Escribir consultas parametrizadas con placeholders posicionales (`$1`, `$2`) para erradicar ataques de SQL Injection.
- Levantar un entorno reproducible de PostgreSQL 16 con Docker Compose e inicializar tablas con `sql/init.sql`.

**Problema real:** Concatenar variables de usuario dentro de consultas SQL (`"WHERE email = '" + email + "'"`) abre brechas críticas de SQL Injection y agota conexiones si creas clientes nuevos en cada petición.

**Modelo mental:** El driver `pg` mantiene un pool compartido y separa los datos de la sintaxis SQL mediante placeholders posicionales (`$1, $2`), enviando texto SQL y parámetros por separado al motor PostgreSQL.

#### CÓMO FUNCIONA

- Usa siempre **`pool.query(sql, [param1, param2])`** con parámetros `$1, $2`, jamás interpolación `${...}` en strings SQL.
- Crea **un único `new pg.Pool(...)`** por proceso Node.js reutilizable en toda la aplicación y ciérralo al apagar (`SIGTERM`).

Al enviar `pool.query("SELECT * FROM usuarios WHERE email = $1", [email])`, el protocolo binario de PostgreSQL (*Extended Query Protocol*) envía primero la plantilla SQL para que el motor la parsee y planifique, y aparte los valores del array: incluso si `email` contiene `' OR 1=1 --`, PostgreSQL lo trata estrictamente como texto literal y nunca como código SQL ejecutable.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Problema real:** Un equipo modifica columnas manualmente en la base de datos de producción sin migraciones versionadas; días después el código desplegado falla con `column does not exist` porque el esquema de producción divergió del de desarrollo y de los tipos del código.

**Modelo mental:** Prisma compila un schema declarativo en tipos TypeScript exactos y migraciones SQL versionadas (`prisma migrate`), manteniendo siempre un singleton `PrismaClient` y vigilando las relaciones cargadas para evitar consultas N+1.

#### CÓMO FUNCIONA

- Define modelos e índices en `schema.prisma`, aplica migraciones reproducibles en CI/producción con `npx prisma migrate deploy` (nunca `db push` en prod) y reutiliza un solo `PrismaClient`.

Al definir `model Tarea` en `prisma/schema.prisma`, `prisma migrate dev` genera el archivo SQL inmutable en `prisma/migrations/` (que se guarda en Git) y `prisma generate` produce el cliente tipado en `generated/prisma` (que se ignora en Git y se regenera en build).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Problema real:** Dos clientes compran simultáneamente la última unidad de un producto (`stock = 1`); ambos leen `stock === 1` en JavaScript, ambos descuentan y crean dos pedidos válidos, dejando el inventario en `-1` o creando un pedido sin stock real cuando falla el segundo paso.

**Modelo mental:** En operaciones compuestas (`descontar stock` + `crear pedido`), `BEGIN ... COMMIT ... ROLLBACK` sobre una **misma conexión del pool** (`try / catch / finally { client.release() }`) impide estados a medias y protege frente a condiciones de carrera usando `WHERE stock >= $1` atómico en SQL.

#### CÓMO FUNCIONA

- Toma explícitamente una conexión (`await pool.connect()`), inicia `BEGIN`, usa actualizaciones condicionadas atómicas (`WHERE stock >= $1`), confirma `COMMIT` o ejecuta `ROLLBACK`, y libera siempre la conexión en **`finally { client.release(); }`**.

Al hacer `UPDATE productos SET stock = stock - $1 WHERE id = $2 AND stock >= $1 RETURNING id, stock`, PostgreSQL bloquea la fila involucrada durante la transacción: si llegan dos compras simultáneas por la última unidad, la segunda espera a que la primera haga `COMMIT`, reevalúa `stock >= 1` (ahora `0 >= 1` es falso), devuelve `rowCount === 0` y revierte limpiamente con `ROLLBACK`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Trampa común:** Ejecutar llamadas HTTP externas (como cobrar en una pasarela de pagos) dentro de una transacción abierta de PostgreSQL; mientras la API externa tarda segundos en responder, la conexión del pool y los bloqueos de fila quedan secuestrados, provocando timeouts en cascada.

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

**Problema real:** Un equipo adopta MongoDB asumiendo "esquema libre" y termina con documentos inconsistentes (`email` en mayúsculas, nombres con espacios o duplicados) y endpoints de listado lentos porque hidratan miles de instancias pesadas de Mongoose y hacen `COLLSCAN` sin índices.

**Modelo mental:** Las bases documentales exigen validación en frontera igual que las relacionales; Mongoose impone esquemas en aplicación, `.lean()` acelera lecturas masivas sin hidratar instancias ODM, y debes elegir índices conscientes para evitar `COLLSCAN`.

#### CÓMO FUNCIONA

- Define tipos, `required` e índices explícitos en tus `mongoose.Schema`, proyecta documentos planos con `.lean()` en consultas de solo lectura y evita referencias sin índices en colecciones grandes.

Al ejecutar `Cliente.create({ nombre: "Ana", email: "ANA@ejemplo.test" })`, Mongoose aplica validadores y transformadores del esquema (`lowercase: true` convierte el correo a `"ana@ejemplo.test"`) antes de persistir en MongoDB. Al consultar con `.findById(cliente.id).lean()`, se omite la creación de un objeto `Document` con métodos y seguimiento de cambios, devolviendo un objeto plano ligero ideal para serializar a JSON.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Trampa común:** Dejar `autoIndex: true` (el valor por defecto) en colecciones muy grandes de producción al desplegar nuevos índices; construir índices automáticamente al arrancar la app puede degradar el rendimiento de MongoDB bajo tráfico activo.

#### Ejercicio verificable 4

En `src/app.js`, al crear `{ nombre: "Ana", email: "ANA@ejemplo.test" }` y consultarlo con `.lean()`, ¿con qué valor exacto de `email` se imprime el resultado en consola y por qué se accede a `encontrado._id.toString()` en lugar de `encontrado.id`?

<details>
<summary>Ver solución comentada</summary>

`email` se imprime como `"ana@ejemplo.test"` en minúsculas porque el esquema declara `lowercase: true`. Además, se usa `encontrado._id.toString()` porque `.lean()` devuelve un objeto plano de MongoDB (que solo tiene `_id` de tipo `ObjectId`), y **no** una instancia de documento Mongoose, que es la que provee el getter virtual `.id`.

</details>

**Respuesta esperada:** `email` sale como `"ana@ejemplo.test"` por la opción `lowercase: true`, y se usa `encontrado._id.toString()` porque `.lean()` devuelve un objeto plano sin el getter virtual `.id` de Mongoose.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **PostgreSQL desde Node con el driver puro**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Bases de datos — drivers y ORMs** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un código concatena strings de usuario directo en un `child_process.exec(...)` permitiendo inyección de comandos. ¿Qué alternativa parametrizada (`execFile`/`spawn` sin shell) evita el riesgo?

#### Procedimiento recomendado antes de programar (Bases de datos — drivers y ORMs)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Bases de datos — drivers y ORMs** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Bases de datos — drivers y ORMs** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Bases de datos — drivers y ORMs** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Bases de datos — drivers y ORMs** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Bases de datos — drivers y ORMs** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Bases de datos — drivers y ORMs** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 4](/curso/node/4) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 6](/curso/node/6).
