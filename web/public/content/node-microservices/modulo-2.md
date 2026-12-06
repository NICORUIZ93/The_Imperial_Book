# Módulo 2: Persistencia propia: PostgreSQL, Prisma/pool y transacciones

> **De dónde venimos:** En el [Módulo 1: Express y NestJS](/curso/node-microservices/1) dejaste listo en `~/labs/node-microservices/aurora-node-ms`: *Servicio node-pedidos (:3002) con validación estricta de DTOs, middleware de errores y contrato documentado*. Seguimos trabajando dentro de **la misma carpeta `~/labs/node-microservices/aurora-node-ms`** de **Tienda Aurora Microservicios (aurora-ms)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Ruta Node · Persistencia propia: PostgreSQL, Prisma/pool y transacciones**.

## Aprende construyendo

### Tema 1: Database per Service y esquema SQL exclusivo de node-pedidos · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear el archivo de migración `sql/001_pedidos.sql`: Versiona la estructura de tablas desde el día uno
- guardar importes en `bigint` (centavos): Evita errores de coma flotante
- agregar índices sobre columnas filtradas (`cliente_id`): Previene lecturas completas de tabla al crecer

> **Antes de empezar:** Igual que en Spring, un microservicio Node es dueño exclusivo de sus tablas; nadie más se conecta a su esquema.

> **Problema real:** Dos servicios comparten la misma tabla `pedidos` y un cambio de columna de uno tumba al otro en producción.

> **Modelo mental:** Cada microservicio guarda su propia libreta de cuentas: si otro servicio quiere un dato, pregunta por API o escucha un evento.

#### Cómo funciona

```mermaid
flowchart LR
  NP["node-pedidos (:3002)"] --> DB["PostgreSQL (db_node_pedidos)"]
```

1. **Crear el archivo de migración `sql/001_pedidos.sql`:** Versiona la estructura de tablas desde el día uno.
2. **Guardar importes en `BIGINT` (centavos):** Evita errores de coma flotante.
3. **Agregar índices sobre columnas filtradas (`cliente_id`):** Previene lecturas completas de tabla al crecer.

#### Glosario del tema
- **Migración SQL:** Script versionado que evoluciona el esquema de base de datos de forma reproducible.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/node-microservices/aurora-node-ms` · Archivo que creas o editas ahora: `node-pedidos/sql/001_pedidos.sql` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/node-microservices/aurora-node-ms`: `node-pedidos/package.json` · Comando para probarlo: `test -f node-pedidos/sql/001_pedidos.sql && echo "Migracion SQL lista"`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p node-pedidos/sql
```

**Paso 2 — Escribe `node-pedidos/sql/001_pedidos.sql`** dentro de `~/labs/node-microservices/aurora-node-ms`:

```sql
CREATE TABLE IF NOT EXISTS pedidos (
  id UUID PRIMARY KEY,
  cliente_id TEXT NOT NULL,
  sku TEXT NOT NULL,
  cantidad INTEGER NOT NULL CHECK (cantidad > 0),
  total_centavos BIGINT NOT NULL CHECK (total_centavos >= 0),
  estado TEXT NOT NULL DEFAULT 'CREADO',
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_pedidos_cliente ON pedidos (cliente_id);
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
test -f node-pedidos/sql/001_pedidos.sql && echo "Migracion SQL lista"
```

Las restricciones `CHECK` en PostgreSQL protegen tus datos incluso si algún script externo intenta insertar cantidades negativas.

> **Salida esperada:**
> ```text
> Migracion SQL lista
> ```

> **Trampa común:** Dejar `synchronize: true` en producción (TypeORM/Sequelize), que puede borrar columnas automáticamente al reiniciar.

> **Si algo falla:**
> - **Migraciones seguras:** Usa `prisma migrate deploy` o scripts SQL versionados en tu pipeline antes de arrancar la nueva versión.

> **Dudas frecuentes:**
> - *¿Cuándo elegir MongoDB en vez de PostgreSQL?* Cuando el dominio sea puramente documental con esquemas muy cambiantes y pocas relaciones fuertes; para pedidos y pagos, PostgreSQL suele ser más seguro.

#### Ejercicio verificable 1
¿Por qué es recomendable definir restricciones `CHECK (cantidad > 0)` en la propia base de datos además de validar en Node?

**Respuesta esperada:** Porque garantiza la integridad de los datos como última línea de defensa ante cualquier escritura externa o bug

</details>

### Tema 2: Connection pooling y consultas parametrizadas en Node.js · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- fijar `max` acorde a réplicas x conexiones: Si corres 5 réplicas con `max: 10`, usarás como tope 50 conexiones
- configurar `connectiontimeoutmillis` e `idletimeoutmillis`: Evita peticiones colgadas indefinidamente
- usar siempre placeholders `$1, $2`: Elimina de raíz el riesgo de inyección SQL

> **Antes de empezar:** Abrir una conexión TCP nueva a PostgreSQL en cada petición HTTP agota la base de datos en segundos bajo carga.

> **Problema real:** Con 200 usuarios simultáneos, PostgreSQL rechaza conexiones con `too many clients already`.

> **Modelo mental:** Un **pool de conexiones** es una pequeña flota de taxis listos en la puerta (por ejemplo 10 conexiones reutilizables) que atienden cientos de peticiones por segundo sin abrir conexiones nuevas cada vez.

#### Cómo funciona

```mermaid
flowchart LR
  Reqs["100 peticiones/s"] --> Pool["Pool pg (max: 10 conexiones)"]
  Pool --> PG["PostgreSQL estable"]
```

1. **Fijar `max` acorde a réplicas x conexiones:** Si corres 5 réplicas con `max: 10`, usarás como tope 50 conexiones.
2. **Configurar `connectionTimeoutMillis` e `idleTimeoutMillis`:** Evita peticiones colgadas indefinidamente.
3. **Usar siempre placeholders `$1, $2`:** Elimina de raíz el riesgo de inyección SQL.

#### Glosario del tema
- **Connection Pool:** Conjunto acotado de conexiones persistentes a la BD reutilizadas entre peticiones.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/node-microservices/aurora-node-ms` · Archivo que creas o editas ahora: `node-pedidos/db-config.mjs` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/node-microservices/aurora-node-ms`: `node-pedidos/package.json` · Comando para probarlo: `node --check node-pedidos/db-config.mjs`.

Asegúrate de estar dentro de `~/labs/node-microservices/aurora-node-ms` y crea o actualiza `node-pedidos/db-config.mjs`:

```js
export function crearConfigPool(env = process.env) {
  return {
    connectionString: env.DATABASE_URL ?? 'postgres://aurora:aurora@localhost:5432/node_pedidos',
    max: Number(env.DB_POOL_MAX ?? 10),
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 3_000,
  };
}
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
node --check node-pedidos/db-config.mjs
```

Centralizar los límites del pool y leer `DATABASE_URL` del entorno hace el servicio seguro en local y en Kubernetes.

> **Salida esperada:**
> ```text
> Sintaxis válida en db-config.mjs
> ```

> **Trampa común:** Concatenar texto del usuario dentro de un string SQL (`"SELECT * FROM pedidos WHERE sku = '" + sku + "'"`): vulnerabilidad crítica de SQL Injection.

> **Si algo falla:**
> - **Fuga de conexiones (`client.release()`):** Si tomas un cliente manual del pool para una transacción, libéralo siempre dentro de `finally { client.release(); }`.

> **Dudas frecuentes:**
> - *¿Prisma usa pool interno?* Sí, gestiona su propio pool configurable vía parámetro `connection_limit` en `DATABASE_URL`.

#### Ejercicio verificable 2
¿Qué ocurre si olvidas llamar a `client.release()` en el bloque `finally` tras usar una conexión manual del pool?

**Respuesta esperada:** El pool se queda sin conexiones libres y todas las siguientes peticiones a la base de datos se bloquean por timeout

</details>

### Tema 3: Transacciones atómicas (BEGIN / COMMIT / ROLLBACK) sin fugas · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- envolver la unidad de trabajo en un helper `entransaccion(pool, fn)`: Evita repetir `BEGIN/COMMIT/ROLLBACK/release` por todo el código
- nunca hacer llamadas http externas dentro de una transacción abierta: Retener bloqueos SQL mientras esperas a red satura la BD
- liberar siempre el cliente en `finally`: Garantiza salud del pool incluso ante excepciones

> **Antes de empezar:** Cuando una operación inserta el pedido y su evento de salida, ambas escrituras deben ocurrir juntas o ninguna.

> **Problema real:** Se guarda el pedido pero falla el segundo `INSERT`, dejando datos inconsistentes a medias.

> **Modelo mental:** Una transacción es un sobre sellado: metes todas las operaciones dentro (`BEGIN`); si todo sale bien lo entregas (`COMMIT`), y si algo falla lo rompes entero (`ROLLBACK`).

#### Cómo funciona

```mermaid
flowchart LR
  B["BEGIN"] --> Q1["INSERT pedidos"]
  Q1 --> Q2["INSERT outbox_eventos"]
  Q2 -->|"Éxito"| C["COMMIT"]
  Q2 -->|"Error"| R["ROLLBACK"]
```

1. **Envolver la unidad de trabajo en un helper `enTransaccion(pool, fn)`:** Evita repetir `BEGIN/COMMIT/ROLLBACK/release` por todo el código.
2. **Nunca hacer llamadas HTTP externas dentro de una transacción abierta:** Retener bloqueos SQL mientras esperas a red satura la BD.
3. **Liberar siempre el cliente en `finally`:** Garantiza salud del pool incluso ante excepciones.

#### Glosario del tema
- **Atomicidad:** Propiedad ACID que garantiza que una transacción se aplica completa o no se aplica en absoluto.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/node-microservices/aurora-node-ms` · Archivo que creas o editas ahora: `node-pedidos/transaccion.mjs` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/node-microservices/aurora-node-ms`: `node-pedidos/db-config.mjs` · Comando para probarlo: `node --check node-pedidos/transaccion.mjs`.

Asegúrate de estar dentro de `~/labs/node-microservices/aurora-node-ms` y crea o actualiza `node-pedidos/transaccion.mjs`:

```js
export async function enTransaccion(pool, trabajo) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const resultado = await trabajo(client);
    await client.query('COMMIT');
    return resultado;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
node --check node-pedidos/transaccion.mjs
```

Este patrón de 14 líneas garantiza `COMMIT`, `ROLLBACK` y `client.release()` en el 100 % de los caminos.

> **Salida esperada:**
> ```text
> Sintaxis válida en transaccion.mjs
> ```

> **Trampa común:** Llamar a una API externa con `fetch(...)` dentro de `enTransaccion`: si la API tarda 10 segundos, bloqueas esa conexión del pool y las filas SQL durante 10 segundos.

> **Si algo falla:**
> - **Deadlock detectado por PostgreSQL:** Mantén las transacciones cortas y actualiza tablas/filas siempre en el mismo orden.

> **Dudas frecuentes:**
> - *¿Cómo se hace en Prisma?* Con `await prisma.$transaction(async (tx) => { ... })`.

#### Ejercicio verificable 3
¿Por qué nunca debes hacer llamadas HTTP lentas hacia otro microservicio mientras mantienes abierta una transacción SQL?

**Respuesta esperada:** Porque retienes conexiones del pool y bloqueos en PostgreSQL durante toda la espera de red, degradando todo el servicio

</details>

> **Hacia dónde vamos:** Ya tienes listo *Esquema SQL propio de node-pedidos y repositorio con pool limitado y transacciones atómicas* dentro de `~/labs/node-microservices/aurora-node-ms`. En el [Módulo 3: Config y discovery Node](/curso/node-microservices/3) continuaremos sobre estos mismos archivos para avanzar a **Ruta Node · Configuración validada por entorno, secretos y discovery**.
