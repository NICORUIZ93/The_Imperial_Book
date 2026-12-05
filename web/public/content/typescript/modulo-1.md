# Módulo 1: TypeScript, contratos e integraciones confiables

Una API puede compilar, pasar pruebas y aun romper consumidores o duplicar cobros. La red entrega bytes, no objetos TypeScript; los clientes reintentan cuando desconocen el resultado; una publicación puede separarse accidentalmente del cambio en base. Este módulo convierte esas incertidumbres en contratos e invariantes comprobables.

## Aprende construyendo

Cada tema comienza en una carpeta vacía y constituye un proyecto independiente. Escribe manualmente todos los archivos indicados: no copies ni abras ejemplos de la academia y no reutilices archivos de otros temas. Las pruebas de concurrencia son locales y acotadas; no necesitan credenciales reales, servicios externos, CI ni despliegues.

### Tema 1: Tipos estáticos dentro, datos desconocidos en la frontera · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Validar entradas desconocidas en tiempo de ejecución en la frontera HTTP usando esquemas estrictos de `zod` en lugar de confiar en aserciones de tipo (`as`).
- Configurar TypeScript en modo estricto (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`) para proteger las invariantes internas del dominio.
- Modelar resultados de aplicación como uniones discriminadas exhaustivas verificadas en compilación con `assertNever`.

> **Problema real:** Un endpoint recibía `req.body as CreateEnvioInput` sin validación de runtime. Un cliente móvil antiguo envió `guia: 10045` (número en vez de texto) y un campo extra `admin: true`: TypeScript compiló sin errores, pero en producción el servicio lanzó un `TypeError` al invocar `.trim()` y respondió `500 Internal Server Error`.

> **Modelo mental:** Los tipos de TypeScript desaparecen al compilar a JavaScript; solo garantizan seguridad **dentro** de tu código. En la frontera con la red todo llega como `unknown`: un parser de runtime actúa como aduana que convierte bytes sin confianza en un DTO válido o rechaza con `400` antes de tocar el dominio.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  Raw[Body recibido como unknown] --> Parse[Parser de runtime]
  Parse -->|inválido| Bad[400 con errores seguros]
  Parse -->|válido| DTO[DTO tipado]
  DTO --> UseCase[Regla de aplicación]
  UseCase --> Result[Resultado de dominio]
```

Toda carga útil entrante llega a la frontera HTTP tipada como `unknown` y pasa por `parseCreateEnvio`, respaldado por `CreateEnvioInput` en `zod` con `.strict()`. Si falta un campo, cambia un tipo o sobra una propiedad, el parser corta el flujo con `400` y errores seguros; si valida, entrega un DTO confiable al caso de uso. Este retorna una unión discriminada (`CrearEnvioResultado`) que `toHttp` traduce exhaustivamente con `assertNever`, evitando `TypeError` y respuestas `500` por entradas inesperadas.

#### Glosario del tema

- **Frontera de validación:** Punto de entrada (HTTP, cola, archivo) donde datos externos `unknown` se validan con un esquema de runtime antes de pasar a la lógica de negocio.
- **Unión discriminada:** Tipo suma de TypeScript cuyos miembros comparten un campo literal (como `kind`) que permite al compilador acotar cada rama de un `switch`.
- **Verificación de exhaustividad (`assertNever`):** Patrón que asigna el caso `default` al tipo `never` para que `tsc` falle en compilación si se añade una nueva variante y se olvida manejarla.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```text
bytes/JSON -> unknown -> schema runtime -> DTO válido -> caso de uso
                         |
                         +-> 400 con errores de entrada
```

```bash
mkdir frontera-envios
cd frontera-envios
mkdir src
```

```json
{
  "name": "frontera-envios",
  "private": true,
  "type": "module",
  "scripts": {
    "typecheck": "tsc --noEmit",
    "test": "tsx --test src/frontera.test.ts",
    "check": "npm run typecheck && npm test"
  }
}
```

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "noEmit": true,
    "types": ["node"]
  },
  "include": ["src/**/*.ts"]
}
```

```bash
npm install zod
npm install --save-dev typescript tsx @types/node
```

```typescript
import { z } from "zod";

export const CreateEnvioInput = z.object({
  guia: z.string().regex(/^RF-\d+$/),
  direccion: z.string().trim().min(1).max(200),
}).strict();

export type CreateEnvioInput = z.infer<typeof CreateEnvioInput>;

export function parseCreateEnvio(value: unknown): CreateEnvioInput {
  return CreateEnvioInput.parse(value);
}

export type CrearEnvioResultado =
  | { kind: "creado"; envio: { id: string; guia: string } }
  | { kind: "guia-duplicada"; envio: { id: string; guia: string } }
  | { kind: "cupo-excedido"; limite: number };

export function toHttp(result: CrearEnvioResultado): { status: number; body: unknown } {
  switch (result.kind) {
    case "creado":
      return { status: 201, body: result.envio };
    case "guia-duplicada":
      return { status: 200, body: result.envio };
    case "cupo-excedido":
      return { status: 409, body: { limite: result.limite } };
    default:
      return assertNever(result);
  }
}

function assertNever(value: never): never {
  throw new Error(`Resultado no contemplado: ${JSON.stringify(value)}`);
}
```

> **Trampa común:** Usar `as CreateEnvioInput` para silenciar al compilador o dejar el esquema sin `.strict()`, permitiendo que propiedades inesperadas se cuelen hasta capas internas o sobrescriban campos al hacer spread (`{ ...input }`).

#### Ejercicio verificable 1
Si añades una cuarta variante `{ kind: "direccion-fuera-de-zona"; zona: string }` al tipo `CrearEnvioResultado` sin agregar su `case` en `toHttp`, ¿en qué momento se detecta el error y qué función lo hace posible?

**Respuesta esperada:** Se detecta en tiempo de compilación al ejecutar `npm run typecheck` (`tsc --noEmit`), porque `assertNever(result)` exige un argumento de tipo `never` y el compilador rechaza recibir la variante no manejada.

</details>

### Tema 2: Un contrato HTTP es comportamiento, no solo documentación · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Probar un servidor HTTP real levantado en puerto efímero (`listen(0)`) verificando códigos de estado, cabeceras `Content-Type` y cuerpo JSON observable.
- Devolver errores estructurados en formato Problem Details (`application/problem+json`) en lugar de cadenas planas o páginas HTML.
- Expresar expectativas concretas de un consumidor (como `app-movil`) en casos ejecutables que fallen ante cambios incompatibles del proveedor.

> **Problema real:** Un equipo cambió el formato de error `400` de JSON a texto plano y renombró `estado` a `status` en `POST /envios`. Las pruebas unitarias que mockeaban el controlador siguieron pasando en verde, pero la app móvil en producción crasheó al intentar parsear la respuesta real del servidor.

> **Modelo mental:** Un contrato HTTP no es lo que dice un documento wiki, sino lo que un cliente real observa por la red: status, `Content-Type`, campos obligatorios y formato de error. Probar contra un servidor real en puerto efímero convierte esas promesas en una red de seguridad ejecutable.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  Consumer[Expectativas del consumidor] --> Request[Request de prueba]
  Request --> API[Servidor local real]
  API --> Response[Status, headers y body]
  Response --> Compare[Comparar comportamiento]
  Compare -->|cambio incompatible| Fail[Prueba falla antes de liberar]
```

1. Las expectativas concretas de un cliente (como `app-movil`) se codifican en requests ejecutables de `node --test` que llaman por HTTP a `startTestServer()`, levantado en un puerto efímero (`listen(0)`).
2. El servidor real (`createApp`) procesa `POST /envios` y emite códigos de estado (`201`, `400`, `409`), cabeceras `Content-Type` (`application/json` o `application/problem+json`) y cuerpo JSON observables.
3. Las aserciones contrastan la respuesta real contra el contrato y fallan antes de liberar si alguien renombra un campo o rompe Problem Details, detectando cambios que los mocks ocultan.

#### Glosario del tema

- **Puerto efímero (`listen(0)`):** Mecanismo del sistema operativo que asigna un puerto TCP libre a cada servidor de pruebas para evitar colisiones entre ejecuciones paralelas.
- **Problem Details (RFC 9457):** Estándar JSON (`application/problem+json`) con campos `type`, `title`, `status`, `detail` e `instance` para comunicar errores HTTP de forma uniforme.
- **Contrato orientado al consumidor:** Conjunto de expectativas concretas que un cliente real exige del proveedor (códigos, cabeceras y campos mínimos), verificadas automáticamente contra la API.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```bash
mkdir comportamiento-envios
cd comportamiento-envios
mkdir src test contracts
```

```json
{
  "name": "comportamiento-envios",
  "private": true,
  "type": "module",
  "scripts": {
    "test": "node --test test/*.test.js"
  }
}
```

```javascript
import { once } from "node:events";
import { createApp } from "../src/server.js";

export async function startTestServer() {
  const server = createApp();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");

  const address = server.address();
  if (!address || typeof address === "string") {
    server.close();
    await once(server, "close");
    throw new Error("El servidor de pruebas no obtuvo una dirección TCP");
  }

  return {
    baseUrl: `http://127.0.0.1:${address.port}`,
    async close() {
      server.close();
      await once(server, "close");
    },
  };
}
```

```javascript
import { createServer } from "node:http";
import { randomUUID } from "node:crypto";

function responder(res, status, body, problem = false) {
  res.writeHead(status, {
    "Content-Type": problem
      ? "application/problem+json; charset=utf-8"
      : "application/json; charset=utf-8",
  });
  res.end(JSON.stringify(body));
}

function problema(res, status, title, detail) {
  responder(res, status, {
    type: "about:blank",
    title,
    status,
    detail,
    instance: "/envios",
  }, true);
}

export function createApp() {
  const envios = new Map();

  return createServer(async (req, res) => {
    if (req.method !== "POST" || req.url !== "/envios") {
      return problema(res, 404, "Ruta no encontrada", "La operación solicitada no existe");
    }

    let raw = "";
    for await (const chunk of req) raw += chunk;

    let body;
    try {
      body = JSON.parse(raw);
    } catch {
      return problema(res, 400, "Entrada inválida", "El body debe ser JSON válido");
    }

    if (!body || typeof body !== "object" || Array.isArray(body) ||
        typeof body.guia !== "string" || !/^RF-\d+$/.test(body.guia)) {
      return problema(res, 400, "Entrada inválida", "guia debe tener formato RF-<dígitos>");
    }

    if (envios.has(body.guia)) {
      return problema(res, 409, "Guía duplicada", "Ya existe un envío con esa guía");
    }

    const envio = { id: randomUUID(), guia: body.guia, estado: "creado" };
    envios.set(envio.guia, envio);
    return responder(res, 201, envio);
  });
}
```

```javascript
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { startTestServer } from "./server-harness.js";

let testServer;

before(async () => {
  testServer = await startTestServer();
});

after(async () => {
  if (testServer) await testServer.close();
});

test("el proveedor crea con 201 y JSON observable", async () => {
  const response = await fetch(`${testServer.baseUrl}/envios`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ guia: "RF-100" }),
  });
  assert.equal(response.status, 201);
  assert.match(response.headers.get("content-type"), /^application\/json/);
  const body = await response.json();
  assert.equal(typeof body.id, "string");
  assert.equal(body.guia, "RF-100");
  assert.equal(body.estado, "creado");
});

test("el proveedor devuelve Problem Details en una entrada inválida", async () => {
  const response = await fetch(`${testServer.baseUrl}/envios`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ guia: 100 }),
  });
  assert.equal(response.status, 400);
  assert.match(response.headers.get("content-type"), /^application\/problem\+json/);
  const body = await response.json();
  assert.equal(body.status, 400);
  assert.equal(body.title, "Entrada inválida");
  assert.equal(body.instance, "/envios");
});
```

```json
{
  "consumer": "app-movil",
  "cases": [
    {
      "name": "crear envío visible para el conductor",
      "request": { "guia": "RF-700" },
      "expected": {
        "status": 201,
        "contentType": "application/json",
        "requiredFields": ["id"],
        "body": { "guia": "RF-700", "estado": "creado" }
      }
    },
    {
      "name": "mostrar una entrada inválida sin interpretar HTML",
      "request": { "guia": "incorrecta" },
      "expected": {
        "status": 400,
        "contentType": "application/problem+json",
        "requiredFields": ["detail"],
        "body": { "title": "Entrada inválida", "status": 400 }
      }
    }
  ]
}
```

> **Trampa común:** Verificar solo `response.status` e ignorar el `Content-Type` o la estructura del cuerpo en respuestas de error (`400`, `404`, `409`). Si un proxy o framework devuelve HTML en vez de `application/problem+json`, el cliente falla al llamar a `response.json()`.

#### Ejercicio verificable 2
En el servidor de `src/server.js`, si se envía dos veces `POST /envios` con `{ "guia": "RF-100" }`, ¿qué código de estado HTTP y qué `Content-Type` devuelve la segunda petición?

**Respuesta esperada:** Devuelve estado `409` con cabecera `Content-Type: application/problem+json; charset=utf-8` y un objeto Problem Details con `title: "Guía duplicada"`.

</details>

### Tema 3: OpenAPI como contrato ejecutable · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Definir un contrato OpenAPI 3.1 con esquemas estrictos (`additionalProperties: false`, formatos y enumeraciones) y validarlo con `redocly lint`.
- Compilar los esquemas directamente desde `openapi.yaml` con Ajv para validar tráfico HTTP real del servidor en pruebas automatizadas.
- Usar el contrato versionado junto con `npm run check` como compuerta de liberación que impide derivas entre documentación e implementación.

> **Problema real:** La especificación OpenAPI seguía documentando el campo `trackingCode`, pero el backend empezó a devolver `codigoGuia` y añadió un estado `cancelled` fuera del `enum`. Como nadie validaba las respuestas reales contra el YAML en CI, el SDK generado para socios externos falló en producción el día del despliegue.

> **Modelo mental:** Una especificación OpenAPI que no se ejecuta en pruebas es decoración que envejece el primer día. Al compilar sus esquemas con Ajv y validarlos contra respuestas reales del servidor, el documento se convierte en la única fuente de verdad verificable por máquina.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  Contract[OpenAPI versionado] --> Lint[Lint del documento]
  Server[Servidor local] --> Traffic[Requests y responses reales]
  Contract --> Schema[Validar tráfico con schemas]
  Traffic --> Schema
  Consumer[Baseline de consumidor] --> Diff[Comparación de compatibilidad]
  Schema --> Gate[Gate de release]
  Diff --> Gate
```

El contrato versionado `openapi.yaml` (OpenAPI 3.1) pasa primero por `redocly lint` para validar su estructura, mientras los esquemas (`Delivery` y `Problem` con `additionalProperties: false`) se compilan con `Ajv2020` para verificar requests y responses reales del servidor local (`GET /deliveries/{id}`). Combinado con la comprobación de compatibilidad frente al baseline del consumidor, `npm run check` actúa como **gate de release** que impide la deriva de contrato (*contract drift*) entre la especificación y la API real.

#### Glosario del tema

- **OpenAPI 3.1:** Estándar declarativo en YAML/JSON alineado con JSON Schema 2020-12 para describir rutas, parámetros, códigos de respuesta y esquemas de una API HTTP.
- **Deriva de contrato (*contract drift*):** Divergencia silenciosa entre lo que describe la especificación OpenAPI y lo que realmente devuelve el servidor en ejecución.
- **Ajv (`Ajv2020`):** Validador de JSON Schema de alto rendimiento que compila esquemas de OpenAPI en funciones ejecutables para comprobar payloads reales en pruebas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```bash
mkdir openapi-entregas
cd openapi-entregas
mkdir src test contracts
```

```json
{
  "name": "openapi-entregas",
  "private": true,
  "type": "module",
  "scripts": {
    "lint": "redocly lint src/openapi.yaml",
    "test": "node --test test/*.test.js",
    "check": "npm run lint && npm test"
  }
}
```

```bash
npm install ajv ajv-formats yaml
npm install --save-dev @redocly/cli
```

```yaml
openapi: 3.1.0
info:
  title: Delivery API
  version: 1.0.0
paths:
  /deliveries/{id}:
    get:
      operationId: getDelivery
      parameters:
        - in: path
          name: id
          required: true
          schema:
            type: string
            format: uuid
      responses:
        "200":
          description: Entrega encontrada
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Delivery"
        "404":
          description: Entrega inexistente
          content:
            application/problem+json:
              schema:
                $ref: "#/components/schemas/Problem"
components:
  schemas:
    Delivery:
      type: object
      additionalProperties: false
      required: [id, trackingCode, status]
      properties:
        id:
          type: string
          format: uuid
        trackingCode:
          type: string
          minLength: 6
        status:
          type: string
          enum: [created, assigned, in_transit, delivered]
    Problem:
      type: object
      additionalProperties: false
      required: [type, title, status, detail, instance]
      properties:
        type:
          type: string
        title:
          type: string
        status:
          type: integer
        detail:
          type: string
        instance:
          type: string
```

```javascript
import { createServer } from "node:http";

const delivery = Object.freeze({
  id: "7c9e6679-7425-40de-944b-e07fc1f90ae7",
  trackingCode: "RF-9000",
  status: "created",
});

function responder(res, status, body, contentType) {
  res.writeHead(status, { "Content-Type": `${contentType}; charset=utf-8` });
  res.end(JSON.stringify(body));
}

export function createApp() {
  return createServer((req, res) => {
    const match = req.method === "GET" && req.url?.match(/^\/deliveries\/([^/]+)$/);
    if (!match) {
      return responder(res, 404, {
        type: "about:blank",
        title: "Entrega inexistente",
        status: 404,
        detail: "No existe la entrega solicitada",
        instance: req.url ?? "/deliveries",
      }, "application/problem+json");
    }

    if (match[1] !== delivery.id) {
      return responder(res, 404, {
        type: "about:blank",
        title: "Entrega inexistente",
        status: 404,
        detail: "No existe la entrega solicitada",
        instance: req.url,
      }, "application/problem+json");
    }

    return responder(res, 200, delivery, "application/json");
  });
}
```

```javascript
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { readFile } from "node:fs/promises";
import YAML from "yaml";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { createApp } from "../src/server.js";

const document = YAML.parse(await readFile(
  new URL("../src/openapi.yaml", import.meta.url),
  "utf8",
));
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
const validateDelivery = ajv.compile(document.components.schemas.Delivery);
const validateProblem = ajv.compile(document.components.schemas.Problem);

let server;
let baseUrl;

before(async () => {
  server = createApp();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  server.close();
  await once(server, "close");
});

test("el 200 real cumple Delivery y su content type", async () => {
  const id = "7c9e6679-7425-40de-944b-e07fc1f90ae7";
  const response = await fetch(`${baseUrl}/deliveries/${id}`);
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /^application\/json/);
  const body = await response.json();
  assert.equal(validateDelivery(body), true, JSON.stringify(validateDelivery.errors));
});

test("el 404 real cumple Problem", async () => {
  const id = "00000000-0000-4000-8000-000000000000";
  const response = await fetch(`${baseUrl}/deliveries/${id}`);
  assert.equal(response.status, 404);
  assert.match(response.headers.get("content-type"), /^application\/problem\+json/);
  const body = await response.json();
  assert.equal(validateProblem(body), true, JSON.stringify(validateProblem.errors));
});
```

> **Trampa común:** Omitir `additionalProperties: false` en los esquemas de OpenAPI o validar únicamente el camino feliz (`200`) olvidando el esquema `Problem` de errores (`404`/`400`), lo que deja pasar campos filtrados accidentalmente o respuestas de error incompatibles.

#### Ejercicio verificable 3
Si modificas `src/server.js` para devolver `{ ...delivery, debugSecret: "123" }` en el `200` de `GET /deliveries/{id}`, ¿qué prueba falla y qué restricción exacta de `src/openapi.yaml` dispara el rechazo?

**Respuesta esperada:** Falla la prueba `"el 200 real cumple Delivery y su content type"` en `validateDelivery(body)` debido a `additionalProperties: false` declarado en `components.schemas.Delivery`.

</details>

### Tema 4: Reintentar sin duplicar el efecto · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Diseñar un esquema relacional en PostgreSQL que combina clave de idempotencia compuesta `(actor_id, operation, key)`, entidad de dominio y tabla `outbox` en una única transacción.
- Distinguir mediante `request_hash` entre un reintento legítimo (que repite la respuesta guardada) y una reutilización indebida de la clave con otro payload (que devuelve `409`).
- Garantizar la consistencia entre el efecto en base de datos y la publicación de eventos mediante `outbox` y `eventos_consumidos`.

> **Problema real:** Un usuario tocó dos veces el botón de crear envío con mala cobertura móvil y la app reintentó un `POST /envios` tras un timeout de red. Sin clave de idempotencia transaccional, el servidor creó dos guías distintas, duplicó el cobro y despachó dos mensajeros a la misma dirección.

> **Modelo mental:** Ante un timeout de red el cliente nunca sabe si el servidor ejecutó la operación o no. La clave de idempotencia convierte un `POST` no seguro en una operación repetible: el servidor guarda la reserva, el envío, la respuesta y el evento en la misma transacción; si vuelve la misma clave con el mismo `request_hash`, reproduce la respuesta guardada sin rehacer el trabajo.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
  Request[Request con clave estable] --> Reserve[Reservar actor, operación y clave]
  Reserve --> Tx[Transacción única]
  Tx -->|clave nueva| Effect[Aplicar efecto y guardar respuesta]
  Tx -->|misma clave y mismo hash| Replay[Repetir respuesta almacenada]
  Tx -->|misma clave y hash distinto| Conflict[Responder 409]
  Effect --> Commit[Commit antes de responder]
```

1. Al llegar un `POST` con `Idempotency-Key` estable, el servidor reserva la clave compuesta `(actor_id, operation, key)` en `idempotency_keys` dentro de una única transacción de PostgreSQL.
2. Si la clave es nueva, inserta el registro en `envios` y el evento en `outbox`, almacena `response_status`/`response_body` y hace `COMMIT` antes de responder.
3. Ante reintentos, compara `request_hash`: si coincide, devuelve la respuesta guardada sin duplicar efectos; si difiere, responde `409 Conflict`, impidiendo envíos o cobros repetidos tras un timeout de red.

#### Glosario del tema

- **Clave de idempotencia (`Idempotency-Key`):** Identificador estable generado por el cliente por intención de operación, acotado por `(actor_id, operation, key)` para aislar actores y endpoints.
- **Huella de petición (`request_hash`):** Hash determinista del payload que permite detectar si un cliente reutilizó una clave de idempotencia con parámetros distintos y rechazarlo con `409`.
- **Replay de respuesta:** Devolución exacta del `response_status` y `response_body` almacenados cuando llega un reintento válido de una operación ya completada.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```text
POST + actor A + operación crear + clave K + hash H
  -> transacción [reserva única + envío + respuesta + outbox E]
  -> reintento A/crear/K/H recupera la misma respuesta
  -> reintento A/crear/K/H2 recibe 409
```

```bash
mkdir idempotencia-envios
cd idempotencia-envios
mkdir -p src/db test
```

```json
{
  "name": "idempotencia-envios",
  "private": true,
  "type": "module",
  "scripts": {
    "test": "node --test test/idempotencia.test.js"
  }
}
```

```bash
npm install pg
```

```yaml
services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: rutaflow
      POSTGRES_PASSWORD: laboratorio-local
      POSTGRES_DB: rutaflow
    ports:
      - "127.0.0.1:55432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U rutaflow -d rutaflow"]
      interval: 1s
      timeout: 3s
      retries: 20
```

```sql
CREATE TABLE IF NOT EXISTS envios (
  id uuid PRIMARY KEY,
  actor_id text NOT NULL,
  guia text NOT NULL,
  direccion text NOT NULL
);

CREATE TABLE IF NOT EXISTS idempotency_keys (
  actor_id text NOT NULL,
  operation text NOT NULL,
  key text NOT NULL,
  request_hash text NOT NULL,
  status text NOT NULL,
  response_status integer,
  response_body jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (actor_id, operation, key)
);

CREATE TABLE IF NOT EXISTS outbox (
  event_id uuid PRIMARY KEY,
  event_type text NOT NULL,
  aggregate_id uuid NOT NULL,
  payload jsonb NOT NULL,
  published_at timestamptz
);

CREATE TABLE IF NOT EXISTS eventos_consumidos (
  event_id uuid PRIMARY KEY,
  envio_id uuid NOT NULL,
  procesado_at timestamptz NOT NULL DEFAULT now()
);
```

> **Trampa común:** Guardar la clave de idempotencia en memoria o en Redis fuera de la transacción de PostgreSQL, o no incluir `actor_id` y `operation` en la clave primaria. Lo primero rompe la atomicidad ante reinicios; lo segundo permite que dos clientes distintos colisionen al elegir la misma clave.

#### Ejercicio verificable 4
Según la tabla `idempotency_keys` del esquema SQL, ¿qué debe ocurrir cuando el mismo `actor_id` envía la misma `operation` y `key`, pero con un `request_hash` diferente al registrado originalmente?

**Respuesta esperada:** El servidor debe detectar la discrepancia de `request_hash` y responder `409 Conflict` sin crear un nuevo envío ni devolver la respuesta de la petición original.

</details>

### Tema 5: Webhooks verificables y recuperación por reconciliación · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Verificar firmas HMAC-SHA256 sobre los bytes crudos (`rawBody`) usando comparación en tiempo constante (`timingSafeEqual`) para evitar ataques de temporización y manipulación.
- Proteger un receptor de webhooks contra ataques de repetición combinando ventana de `timestamp` (±300 s) y deduplicación por `deliveryId`.
- Implementar una rutina de reconciliación contra la fuente autoritativa para reparar eventos perdidos sin reprocesar los ya aplicados.

> **Problema real:** Un receptor de webhooks de pagos parseaba primero el JSON con `express.json()` y luego verificaba la firma sobre `JSON.stringify(req.body)`: cualquier cambio de espacios rompía la firma y, al desactivar la verificación "temporalmente", un atacante inyectó notificaciones falsas de pago aprobado; además, durante un despliegue se perdieron 14 webhooks que nunca se recuperaron.

> **Modelo mental:** Un webhook es una llamada entrante no confiable por Internet que puede falsificarse, repetirse o perderse. Por eso necesita dos defensas complementarias: verificación criptográfica + anti-replay sobre los bytes exactos en la entrada, y reconciliación periódica contra la fuente autoritativa como red de seguridad ante entregas perdidas.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  Bytes[Bytes crudos y headers] --> Verify[Verificar firma, versión y ventana]
  Verify -->|inválido| Reject[Rechazar sin aplicar]
  Verify -->|válido| Dedup[Deduplicar delivery]
  Dedup --> Apply[Aplicar evento una sola vez]
  Source[Fuente autoritativa] --> Reconcile[Reconciliar proyección]
  Reconcile --> Repair[Reparar evento ausente]
```

En la ruta de entrada, `verificar` calcula el HMAC-SHA256 sobre los bytes crudos (`rawBody`) con prefijo `v1.<timestamp>.`, compara la firma en tiempo constante mediante `timingSafeEqual`, valida una ventana de ±300 s y deduplica por `deliveryId` para aplicar cada evento una sola vez o rechazar falsificaciones y replays. Como red de seguridad, `reconciliar` contrasta periódicamente la fuente autoritativa contra `procesados` y repara solo los eventos ausentes, recuperando webhooks perdidos en caídas sin reprocesar pagos.

#### Glosario del tema

- **HMAC sobre bytes crudos (`rawBody`):** Código de autenticación de mensaje calculado exactamente sobre los bytes recibidos por HTTP antes de cualquier parseo o reserialización JSON.
- **Comparación en tiempo constante (`timingSafeEqual`):** Comparación criptográfica de buffers de igual longitud que evita filtrar bytes de la firma mediante diferencias de tiempo de respuesta.
- **Reconciliación:** Proceso periódico que consulta la fuente autoritativa de eventos y aplica únicamente los identificadores ausentes en el conjunto de procesados para cerrar brechas por webhooks perdidos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```bash
mkdir webhooks-cobros
cd webhooks-cobros
mkdir src test
```

```json
{
  "name": "webhooks-cobros",
  "private": true,
  "type": "module",
  "scripts": {
    "test": "node --test test/webhook.test.js"
  }
}
```

```javascript
import { createHmac, timingSafeEqual } from "node:crypto";

export function firmar(rawBody, timestamp, secret) {
  return createHmac("sha256", secret)
    .update(`v1.${timestamp}.`)
    .update(rawBody)
    .digest("hex");
}

export function verificar({
  rawBody,
  timestamp,
  signature,
  deliveryId,
  secret,
  nowSeconds,
  procesados,
}) {
  const expected = createHmac("sha256", secret)
    .update(`v1.${timestamp}.`)
    .update(rawBody)
    .digest();

  if (!/^(?:[0-9a-f]{2})+$/i.test(signature)) {
    return { ok: false, reason: "signature" };
  }
  const received = Buffer.from(signature, "hex");
  if (received.length !== expected.length || !timingSafeEqual(received, expected)) {
    return { ok: false, reason: "signature" };
  }

  const eventTime = Number(timestamp);
  if (!Number.isInteger(eventTime) || Math.abs(nowSeconds - eventTime) > 300) {
    return { ok: false, reason: "timestamp" };
  }
  if (typeof deliveryId !== "string" || deliveryId.length === 0) {
    return { ok: false, reason: "delivery" };
  }
  if (procesados.has(deliveryId)) {
    return { ok: false, reason: "replay" };
  }

  procesados.add(deliveryId);
  return { ok: true, reason: "accepted" };
}

export function reconciliar({ fuente, procesados, aplicar }) {
  const reparados = [];
  for (const event of fuente) {
    if (!procesados.has(event.id)) {
      aplicar(event);
      procesados.add(event.id);
      reparados.push(event.id);
    }
  }
  return reparados;
}
```

```javascript
import test from "node:test";
import assert from "node:assert/strict";
import { firmar, reconciliar, verificar } from "../src/webhook.js";

const secret = "secreto-local-de-prueba";
const nowSeconds = 1_760_000_300;
const timestamp = "1760000000";
const rawBody = Buffer.from('{ "id": "evt_1", "monto": 1500 }');

function entrada(overrides = {}) {
  return {
    rawBody,
    timestamp,
    signature: firmar(rawBody, timestamp, secret),
    deliveryId: "delivery-1",
    secret,
    nowSeconds,
    procesados: new Set(),
    ...overrides,
  };
}

test("acepta los bytes firmados y rechaza un body reserializado o alterado", () => {
  assert.deepEqual(verificar(entrada()), { ok: true, reason: "accepted" });

  const reserializado = Buffer.from(JSON.stringify(JSON.parse(rawBody.toString("utf8"))));
  assert.equal(verificar(entrada({ rawBody: reserializado })).reason, "signature");

  const alterado = Buffer.from(rawBody.toString("utf8").replace("1500", "1"));
  assert.equal(verificar(entrada({ rawBody: alterado })).reason, "signature");
});

test("rechaza un timestamp fuera de ventana aunque su HMAC sea válido", () => {
  const oldTimestamp = String(nowSeconds - 301);
  const result = verificar(entrada({
    timestamp: oldTimestamp,
    signature: firmar(rawBody, oldTimestamp, secret),
  }));
  assert.deepEqual(result, { ok: false, reason: "timestamp" });
});

test("rechaza un replay después de una entrega válida", () => {
  const procesados = new Set();
  assert.equal(verificar(entrada({ procesados })).ok, true);
  assert.deepEqual(verificar(entrada({ procesados })), { ok: false, reason: "replay" });
});

test("comprueba longitud y no lanza con una firma corta o no hexadecimal", () => {
  assert.doesNotThrow(() => verificar(entrada({ signature: "00" })));
  assert.equal(verificar(entrada({ signature: "00" })).reason, "signature");
  assert.equal(verificar(entrada({ signature: "zz" })).reason, "signature");
});

test("la reconciliación repara solo la fuente ausente", () => {
  const procesados = new Set(["evt_1"]);
  const aplicados = [];
  const reparados = reconciliar({
    fuente: [{ id: "evt_1", monto: 1500 }, { id: "evt_2", monto: 2000 }],
    procesados,
    aplicar: event => aplicados.push(event.id),
  });
  assert.deepEqual(reparados, ["evt_2"]);
  assert.deepEqual(aplicados, ["evt_2"]);
  assert.deepEqual([...procesados].sort(), ["evt_1", "evt_2"]);
});
```

```bash
npm test
```

> **Trampa común:** Calcular el HMAC después de hacer `JSON.parse` y `JSON.stringify`, comparar firmas con `===` o llamar a `timingSafeEqual` sin comprobar antes que ambos buffers tengan la misma longitud (lo que lanza `RangeError` y convierte firmas malformadas en errores `500`).

#### Ejercicio verificable 5
En `verificar(...)`, si un atacante reenvía exactamente los mismos `rawBody`, `timestamp`, `signature` y `deliveryId` de un webhook válido que ya se procesó hace 10 segundos, ¿qué devuelve la función y por qué?

**Respuesta esperada:** Devuelve `{ ok: false, reason: "replay" }`, porque aunque la firma HMAC y la ventana de tiempo siguen siendo válidas, `deliveryId` ya está registrado en el conjunto `procesados`.

</details>

### Proyecto: API contractual con efectos recuperables

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```text
rutaflow-confiable/
├── compose.yaml
├── package.json
├── tsconfig.json
├── contracts/
│   ├── openapi.yaml
│   ├── consumidor-movil.json
│   └── consumidor-base.json
├── src/
│   ├── config.ts
│   ├── server.ts
│   ├── schemas.ts
│   ├── application.ts
│   ├── db/
│   │   ├── schema.sql
│   │   └── idempotencia.ts
│   ├── outbox.ts
│   ├── webhook.ts
│   ├── reconciliacion.ts
│   └── reintentos.ts
├── test/
│   ├── frontera.test.ts
│   ├── proveedor.test.ts
│   ├── consumidor.test.ts
│   ├── openapi.test.ts
│   ├── compatibilidad.test.ts
│   ├── idempotencia.test.ts
│   ├── outbox.test.ts
│   ├── webhook.test.ts
│   └── reconciliacion.test.ts
└── RUNBOOK.md
```

```json
{
  "scripts": {
    "typecheck": "tsc --noEmit",
    "lint:openapi": "redocly lint contracts/openapi.yaml",
    "test": "tsx --test test/*.test.ts",
    "check": "npm run typecheck && npm run lint:openapi && npm test"
  }
}
```

```bash
docker compose up -d
docker compose exec -T postgres psql -U rutaflow -d rutaflow < src/db/schema.sql
npm run check
```

</details>
