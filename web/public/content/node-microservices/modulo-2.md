# Módulo 2: Persistencia propia: PostgreSQL, Prisma/pool y transacciones

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Persistencia propia: PostgreSQL, Prisma/pool y transacciones**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Database per Service y esquema SQL exclusivo de node-pedidos**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Persistencia propia: PostgreSQL, Prisma/pool y transacciones**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
En microservicios con Node.js, la ligereza del proceso facilita escalar horizontalmente, pero exige disciplina estricta en **contratos de API**, correlación distribuida (`trace_id`), propagación de *timeouts* con `AbortController` y manejo elegante de apagado (*graceful shutdown*) para no cortar peticiones en vuelo. En este módulo aplicas exactamente ese principio al trabajar con **Persistencia propia: PostgreSQL, Prisma/pool y transacciones**.

**Ficha conceptual (las 5 preguntas clave para Persistencia propia: PostgreSQL, Prisma/pool y transacciones):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Persistencia propia: PostgreSQL, Prisma/pool y transacciones** dentro de `node-microservices`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Persistencia propia: PostgreSQL, Prisma/pool y transacciones** en proyectos de node microservices. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `node-microservices`. |
| **Por qué se aplica aquí** | Porque dominar **Persistencia propia: PostgreSQL, Prisma/pool y transacciones** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Persistencia propia: PostgreSQL, Prisma/pool y transacciones**. |


### Tema 1: Database per Service y esquema SQL exclusivo de node-pedidos · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear el archivo de migración `sql/001_pedidos.sql`: Versiona la estructura de tablas desde el día uno
- guardar importes en `bigint` (centavos): Evita errores de coma flotante
- agregar índices sobre columnas filtradas (`cliente_id`): Previene lecturas completas de tabla al crecer

**Problema real:** Dos servicios comparten la misma tabla `pedidos` y un cambio de columna de uno tumba al otro en producción.

**Modelo mental:** Cada microservicio guarda su propia libreta de cuentas: si otro servicio quiere un dato, pregunta por API o escucha un evento.

#### Cómo funciona

```mermaid
flowchart LR
  NP["node-pedidos (:3002)"] --> DB["PostgreSQL (db_node_pedidos)"]
```

1. **Crear el archivo de migración `sql/001_pedidos.sql`:** Versiona la estructura de tablas desde el día uno.
2. **Guardar importes en `BIGINT` (centavos):** Evita errores de coma flotante.
3. **Agregar índices sobre columnas filtradas (`cliente_id`):** Previene lecturas completas de tabla al crecer.

#### Conceptos clave
- **Migración SQL:** Script versionado que evoluciona el esquema de base de datos de forma reproducible.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Migracion SQL lista
```

> **Trampa común:** Dejar `synchronize: true` en producción (TypeORM/Sequelize), que puede borrar columnas automáticamente al reiniciar.

**Si algo falla:**
- **Migraciones seguras:** Usa `prisma migrate deploy` o scripts SQL versionados en tu pipeline antes de arrancar la nueva versión.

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

**Problema real:** Con 200 usuarios simultáneos, PostgreSQL rechaza conexiones con `too many clients already`.

**Modelo mental:** Un **pool de conexiones** es una pequeña flota de taxis listos en la puerta (por ejemplo 10 conexiones reutilizables) que atienden cientos de peticiones por segundo sin abrir conexiones nuevas cada vez.

#### Cómo funciona

```mermaid
flowchart LR
  Reqs["100 peticiones/s"] --> Pool["Pool pg (max: 10 conexiones)"]
  Pool --> PG["PostgreSQL estable"]
```

1. **Fijar `max` acorde a réplicas x conexiones:** Si corres 5 réplicas con `max: 10`, usarás como tope 50 conexiones.
2. **Configurar `connectionTimeoutMillis` e `idleTimeoutMillis`:** Evita peticiones colgadas indefinidamente.
3. **Usar siempre placeholders `$1, $2`:** Elimina de raíz el riesgo de inyección SQL.

#### Conceptos clave
- **Connection Pool:** Conjunto acotado de conexiones persistentes a la BD reutilizadas entre peticiones.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Sintaxis válida en db-config.mjs
```

> **Trampa común:** Concatenar texto del usuario dentro de un string SQL (`"SELECT * FROM pedidos WHERE sku = '" + sku + "'"`): vulnerabilidad crítica de SQL Injection.

**Si algo falla:**
- **Fuga de conexiones (`client.release()`):** Si tomas un cliente manual del pool para una transacción, libéralo siempre dentro de `finally { client.release(); }`.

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

**Problema real:** Se guarda el pedido pero falla el segundo `INSERT`, dejando datos inconsistentes a medias.

**Modelo mental:** Una transacción es un sobre sellado: metes todas las operaciones dentro (`BEGIN`); si todo sale bien lo entregas (`COMMIT`), y si algo falla lo rompes entero (`ROLLBACK`).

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

#### Conceptos clave
- **Atomicidad:** Propiedad ACID que garantiza que una transacción se aplica completa o no se aplica en absoluto.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Sintaxis válida en transaccion.mjs
```

**Trampa común:** Llamar a una API externa con `fetch(...)` dentro de `enTransaccion`: si la API tarda 10 segundos, bloqueas esa conexión del pool y las filas SQL durante 10 segundos.

**Si algo falla:**
- **Deadlock detectado por PostgreSQL:** Mantén las transacciones cortas y actualiza tablas/filas siempre en el mismo orden.

#### Ejercicio verificable 3
¿Por qué nunca debes hacer llamadas HTTP lentas hacia otro microservicio mientras mantienes abierta una transacción SQL?

**Respuesta esperada:** Porque retienes conexiones del pool y bloqueos en PostgreSQL durante toda la espera de red, degradando todo el servicio

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Database per Service y esquema SQL exclusivo de node-pedidos**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Persistencia propia: PostgreSQL, Prisma/pool y transacciones** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Los logs se escriben en texto plano sin `correlationId`, haciendo imposible rastrear una petición a través de 4 servicios.

#### Procedimiento recomendado antes de programar (Persistencia propia: PostgreSQL, Prisma/pool y transacciones)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Persistencia propia: PostgreSQL, Prisma/pool y transacciones** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Persistencia propia: PostgreSQL, Prisma/pool y transacciones** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Persistencia propia: PostgreSQL, Prisma/pool y transacciones** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Persistencia propia: PostgreSQL, Prisma/pool y transacciones** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Persistencia propia: PostgreSQL, Prisma/pool y transacciones** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Persistencia propia: PostgreSQL, Prisma/pool y transacciones** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 1](/curso/node-microservices/1) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 3](/curso/node-microservices/3).
