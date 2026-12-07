# Módulo 3: Servidores HTTP nativos

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Servidores HTTP nativos**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **El modelo request/response**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Servidores HTTP nativos**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Node.js ejecuta JavaScript fuera del navegador sobre V8 y **libuv**, delegando I/O de red y disco de forma asíncrona no bloqueante. Su modelo brilla en aplicaciones intensivas en entrada/salida siempre que respetes el Event Loop, propagues errores en promesas/streams y gestiones correctamente la contrapresión (*backpressure*). En este módulo aplicas exactamente ese principio al trabajar con **Servidores HTTP nativos**.

**Ficha conceptual (las 5 preguntas clave para Servidores HTTP nativos):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Servidores HTTP nativos** dentro de `node`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Servidores HTTP nativos** en proyectos de node. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `node`. |
| **Por qué se aplica aquí** | Porque dominar **Servidores HTTP nativos** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Servidores HTTP nativos**. |


### Tema 1: El modelo request/response · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Crear un servidor HTTP nativo con `createServer` de `node:http` entendiendo el ciclo de vida de `req` (`IncomingMessage`) y `res` (`ServerResponse`).
- Enviar códigos de estado, cabeceras `Content-Type` explícitas y cuerpos serializados cerrando correctamente la respuesta con `res.end()`.
- Diagnosticar respuestas HTTP crudas (línea de estado, cabeceras y cuerpo) usando `curl -i`.

**Problema real:** Un desarrollador usa un framework HTTP como caja negra y no entiende por qué una petición queda colgada eternamente (faltó `res.end()`), o por qué el servidor lanza `ERR_HTTP_HEADERS_SENT` al olvidar un `return` después de enviar una respuesta temprana.

**Modelo mental:** En `node:http`, cada petición HTTP que llega dispara tu callback con dos streams complementarios: `req` es un `Readable` con el método, la URL, cabeceras y cuerpo entrante; `res` es un `Writable` donde primero fijas estado y cabeceras (`writeHead`) y finalmente cierras el envío (`end`).

#### CÓMO FUNCIONA

`createServer((req, res) => ...)` escucha sobre un socket TCP en `127.0.0.1:3000`. Cuando llega una petición, evalúas `req.method` y `req.url`, escribes las cabeceras de respuesta con `res.writeHead(codigo, headers)` y envías el cuerpo con `res.end(...)`. Si omites el `return` tras responder, el código continúa intentando escribir de nuevo sobre una respuesta ya cerrada.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-http-basico
cd ejemplo-http-basico
npm init -y
mkdir src
```

```js
import { createServer } from "node:http";

const servidor = createServer((req, res) => {
  if (req.method === "GET" && req.url === "/") {
    const respuesta = JSON.stringify({ mensaje: "Servidor Node activo" });
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    res.end(respuesta);
    return;
  }

  res.writeHead(404, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify({ error: "Ruta no encontrada" }));
});

servidor.listen(3000, "127.0.0.1", () => {
  console.log("Servidor listo en http://127.0.0.1:3000");
});
```

```bash
node src/server.js
```

```bash
curl -i http://127.0.0.1:3000/
```

> **Trampa común:** Olvidar `return;` después de `res.end(respuesta);` dentro de un `if`; el flujo continúa hacia el bloque `404` de abajo y Node lanza `Error [ERR_HTTP_HEADERS_SENT]: Cannot set headers after they are sent to the client`.

#### Ejercicio verificable 1

Con `src/server.js` ejecutándose, ¿qué código de estado HTTP y cuerpo devuelve `curl -i -X POST http://127.0.0.1:3000/` y por qué?

<details>
<summary>Ver solución comentada</summary>

Devuelve `404 Not Found` con cuerpo `{"error":"Ruta no encontrada"}`, porque la condición `req.method === "GET" && req.url === "/"` evalúa a `false` cuando el método es `POST`, haciendo que la petición caiga en el bloque final `404`.

</details>

**Respuesta esperada:** Devuelve `404 Not Found` y `{"error":"Ruta no encontrada"}` porque el condicional exige `req.method === "GET"` además de `req.url === "/"`.

</details>

### Tema 2: Routing manual · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Despachar múltiples combinaciones de método y ruta (`GET /tareas`, `POST /tareas`) en `node:http` usando funciones auxiliares limpias (`responderJson`, `leerJson`).
- Leer el cuerpo de una petición HTTP como stream asíncrono con `for await (const chunk of req)` y convertirlo con `Buffer.concat`.
- Manejar JSON malformado y campos obligatorios vacíos devolviendo `400 Bad Request` y `201 Created` según el resultado.

**Problema real:** Una API ligera sin dependencias externas falla silenciosamente o lanza excepciones no capturadas en producción cuando un cliente envía un `POST` con JSON truncado o con `titulo` vacío, dejando al cliente colgado hasta el timeout.

**Modelo mental:** Un router HTTP no es magia de framework: es un despachador que cruza `(req.method, pathname)` contra manejadores específicos, donde los métodos con cuerpo (`POST`/`PUT`/`PATCH`) deben consumir el stream `req` y validar la entrada antes de mutar estado.

#### CÓMO FUNCIONA

`leerJson(req)` itera asincrónicamente sobre los chunks binarios de `req` (`for await (const chunk of req)`), los une en un único `Buffer` con `Buffer.concat(chunks)` y parsea la cadena UTF-8 resultante. Si el JSON es inválido, `JSON.parse` lanza `SyntaxError`, que el bloque `try/catch` traduce a un `400 Bad Request` controlado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-routing-manual
cd ejemplo-routing-manual
npm init -y
mkdir src
```

```js
import { createServer } from "node:http";

const tareas = [];

function responderJson(res, status, cuerpo) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(cuerpo));
}

async function leerJson(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

const servidor = createServer(async (req, res) => {
  if (req.method === "GET" && req.url === "/tareas") {
    return responderJson(res, 200, { tareas });
  }

  if (req.method === "POST" && req.url === "/tareas") {
    try {
      const body = await leerJson(req);
      const titulo = body.titulo?.trim();
      if (!titulo) return responderJson(res, 400, { error: "titulo es obligatorio" });

      const tarea = { id: tareas.length + 1, titulo };
      tareas.push(tarea);
      return responderJson(res, 201, { tarea });
    } catch {
      return responderJson(res, 400, { error: "El body debe ser JSON válido" });
    }
  }

  return responderJson(res, 404, { error: "Ruta no encontrada" });
});

servidor.listen(3001, "127.0.0.1", () => {
  console.log("API en http://127.0.0.1:3001");
});
```

```bash
node src/server.js
```

```bash
curl -i http://127.0.0.1:3001/tareas
curl -i -X POST http://127.0.0.1:3001/tareas -H "Content-Type: application/json" -d '{"titulo":"Leer HTTP"}'
curl -i http://127.0.0.1:3001/tareas
```

> **Trampa común:** En `createServer(async (req, res) => ...)`, olvidar capturar errores dentro del callback `async`; en Node.js, una promesa rechazada no manejada en el callback de `http.createServer` puede colgar la petición o disparar `unhandledRejection` sin enviar nunca respuesta `500` al cliente.

#### Ejercicio verificable 2

Si envías `curl -i -X POST http://127.0.0.1:3001/tareas -H "Content-Type: application/json" -d '{"titulo":"   "}'`, ¿qué código de estado HTTP y mensaje devuelve el servidor, y entra al bloque `catch` o se resuelve dentro del `try`?

<details>
<summary>Ver solución comentada</summary>

El JSON es válido, por lo que `leerJson(req)` se resuelve normalmente dentro del `try`. Al ejecutar `body.titulo?.trim()`, la cadena de espacios queda vacía (`""`, *falsy*), activando `if (!titulo)` que devuelve `400 Bad Request` con `{"error":"titulo es obligatorio"}` sin pasar por el `catch`.

</details>

**Respuesta esperada:** Devuelve `400 Bad Request` con `{"error":"titulo es obligatorio"}` desde el `if (!titulo)` dentro del bloque `try` (no entra al `catch`).

</details>

### Tema 3: Parsing de body y headers · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Validar la cabecera `Content-Type` antes de leer el cuerpo de la petición y responder `415 Unsupported Media Type` si no es `application/json`.
- Imponer un límite estricto de bytes acumulados durante la lectura del stream `req` para cortar payloads abusivos con `413 Payload Too Large`.
- Traducir distintos errores de entrada (`415`, `413`, `400`) en códigos HTTP semánticos y consistentes.

**Problema real:** Un atacante o un cliente con un bug envía un cuerpo JSON de 500 MB a un endpoint sin límite de tamaño; el servidor acumula todos los chunks en `chunks.push(chunk)` hasta agotar la memoria del proceso (ataque DoS por agotamiento de RAM).

**Modelo mental:** Nunca confíes en lo que llega por la red: la lectura del body debe actuar como un filtro en tres compuertas secuenciales — primero tipo de medio (`415`), segundo tamaño máximo byte a byte mientras llega el stream (`413`), y tercero sintaxis JSON (`400`).

#### CÓMO FUNCIONA

Node normaliza todas las claves de `req.headers` a minúsculas (`req.headers["content-type"]`). Antes de acumular bytes, se comprueba que incluya `"application/json"`; luego, en cada iteración de `for await (const chunk of req)`, se suma `chunk.length` y se aborta inmediatamente si `total > LIMITE_BYTES`, impidiendo que un payload gigante se almacene en RAM.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-body-headers
cd ejemplo-body-headers
npm init -y
mkdir src
```

```js
import { createServer } from "node:http";

const LIMITE_BYTES = 1_024;

async function leerJson(req) {
  if (!req.headers["content-type"]?.includes("application/json")) {
    throw Object.assign(new Error("Content-Type debe incluir application/json"), { status: 415 });
  }

  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > LIMITE_BYTES) {
      throw Object.assign(new Error(`Body supera ${LIMITE_BYTES} bytes`), { status: 413 });
    }
    chunks.push(chunk);
  }

  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw Object.assign(new Error("JSON inválido"), { status: 400 });
  }
}

function responder(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(body));
}

createServer(async (req, res) => {
  if (req.method !== "POST" || req.url !== "/eco") {
    return responder(res, 404, { error: "Ruta no encontrada" });
  }

  try {
    const datos = await leerJson(req);
    return responder(res, 200, { recibido: datos });
  } catch (error) {
    return responder(res, error.status ?? 500, { error: error.message });
  }
}).listen(3002, "127.0.0.1", () => console.log("API en http://127.0.0.1:3002"));
```

```bash
node src/server.js
```

```bash
curl -i -X POST http://127.0.0.1:3002/eco -H "Content-Type: application/json" -d '{"nombre":"Ana"}'
```

**Trampa común:** Verificar el límite de tamaño recién después de terminar `for await (const chunk of req)` y llamar `Buffer.concat(chunks)`; para ese momento el atacante ya logró cargar el payload completo en la memoria del servidor.

#### Ejercicio verificable 3

En `src/server.js`, si un cliente envía un `POST /eco` con cabecera `Content-Type: text/plain` y un cuerpo de 5 000 bytes (mayor a `LIMITE_BYTES`), ¿qué código de estado responde el servidor: `415` o `413`, y por qué?

<details>
<summary>Ver solución comentada</summary>

Responde **`415`** (`Content-Type debe incluir application/json`), porque la validación de `req.headers["content-type"]` ocurre **antes** de entrar al bucle `for await (const chunk of req)` que cuenta los bytes, rechazando la petición de inmediato sin siquiera consumir el cuerpo.

</details>

**Respuesta esperada:** Responde `415 Unsupported Media Type`, porque la cabecera `Content-Type` se valida antes de empezar a leer los bytes del stream.

</details>

### Tema 4: Códigos de estado y content negotiation · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Implementar negociación de contenido leyendo la cabecera `Accept` del cliente para servir `application/json`, `text/plain` o rechazar con `406 Not Acceptable`.
- Incluir la cabecera `Vary: Accept` en las respuestas negociadas para evitar envenenamiento de caché en proxies y CDNs.
- Distinguir cuándo usar `404` (recurso inexistente) frente a `406` (recurso existe pero no en el formato solicitado).

**Problema real:** Un mismo endpoint devuelve JSON a la app web y texto plano a terminales antiguas según `Accept`, pero el servidor olvidó enviar `Vary: Accept`; el CDN cachea la primera respuesta `text/plain` y se la sirve a la app web, rompiendo todo el frontend.

**Modelo mental:** Un recurso HTTP (como `/producto`) puede tener múltiples *representaciones* (JSON, texto, CSV). El cliente declara qué formatos entiende mediante `Accept`, el servidor elige la mejor coincidencia (o responde `406`) y avisa a cualquier caché intermedio con `Vary: Accept` que la respuesta depende de esa cabecera.

#### CÓMO FUNCIONA

`responderProducto` inspecciona `req.headers.accept ?? "*/*"`: si el cliente acepta JSON o cualquier formato (`*/*`), serializa el objeto con `Content-Type: application/json`; si pide `text/plain`, entrega texto legible; y si exige un formato no soportado (como `application/xml`), responde `406 Not Acceptable`. En todos los casos añade `Vary: Accept`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-content-negotiation
cd ejemplo-content-negotiation
npm init -y
mkdir src
```

```js
import { createServer } from "node:http";

const producto = Object.freeze({ id: 7, nombre: "Cuaderno", precio: 12_000 });

function responderProducto(req, res) {
  const acepta = req.headers.accept ?? "*/*";

  if (acepta.includes("application/json") || acepta.includes("*/*")) {
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8", Vary: "Accept" });
    return res.end(JSON.stringify(producto));
  }

  if (acepta.includes("text/plain")) {
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8", Vary: "Accept" });
    return res.end(`${producto.nombre}: $${producto.precio}`);
  }

  res.writeHead(406, { "Content-Type": "application/json; charset=utf-8", Vary: "Accept" });
  return res.end(JSON.stringify({ error: "Formato no disponible" }));
}

createServer((req, res) => {
  if (req.method === "GET" && req.url === "/producto") return responderProducto(req, res);

  res.writeHead(404, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify({ error: "Ruta no encontrada" }));
}).listen(3003, "127.0.0.1", () => console.log("API en http://127.0.0.1:3003"));
```

```bash
node src/server.js
```

```bash
curl -i -H "Accept: application/json" http://127.0.0.1:3003/producto
curl -i -H "Accept: text/plain" http://127.0.0.1:3003/producto
```

**Trampa común:** Usar `acepta.includes("text/plain")` sin considerar factores de calidad (`q=0` como `text/plain;q=0` o prioridades `text/plain;q=0.5, application/json;q=0.9`) en APIs complejas; para negociación completa según RFC 9110 conviene ordenar por `q-value` o usar una librería como `negotiator`.

#### Ejercicio verificable 4

Si ejecutas `curl -i -H "Accept: application/xml" http://127.0.0.1:3003/producto`, ¿qué código de estado HTTP y qué valor de cabecera `Vary` devuelve el servidor?

<details>
<summary>Ver solución comentada</summary>

Como `"application/xml"` no incluye `"application/json"`, `"*/*"` ni `"text/plain"`, el flujo llega al bloque final de `responderProducto`, devolviendo código `406 Not Acceptable`, cabecera `Vary: Accept` y cuerpo `{"error":"Formato no disponible"}`.

</details>

**Respuesta esperada:** Devuelve `406 Not Acceptable` con cabecera `Vary: Accept` y cuerpo `{"error":"Formato no disponible"}`.

</details>

### Tema 5: Paginación por cursor y límites de entrada comprobables · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Implementar paginación por cursor (*keyset pagination*) solicitando `size + 1` registros para detectar si existe una página siguiente sin ejecutar un `COUNT(*)` costoso.
- Validar límites seguros de entrada (`after >= 0`, `1 <= size <= 100`, enteros seguros) lanzando `RangeError` ante valores fuera de rango.
- Verificar el contrato de paginación y casos límite con pruebas unitarias automatizadas usando `node:test` y `node:assert/strict`.

**Problema real:** Una API de envíos usa paginación `OFFSET 100000 LIMIT 50` sin tope máximo en `size`; un cliente pide `size=1000000` tumbando la base de datos, y cuando entran nuevos envíos mientras el operador pagina, aparecen registros duplicados o saltados entre páginas.

**Modelo mental:** En lugar de decir "sáltate las primeras 500 filas" (`OFFSET`), la paginación por cursor dice "dame las siguientes `size` filas con `id > after`": es rápida con índice, estable ante inserciones y pide `size + 1` filas para saber con certeza si hay más páginas (`next`) o si llegó al final (`null`).

#### CÓMO FUNCIONA

`pagina(rows, after, size)` primero valida que `after` y `size` sean enteros seguros dentro del rango permitido (`size` entre `1` y `100`). Luego filtra `row.id > after`, ordena ascendentemente y toma `size + 1` elementos: devuelve los primeros `size` en `items`, y solo si obtuvo un elemento extra (`selected.length > size`) asigna `next` al último `id` de `items`; de lo contrario devuelve `next: null`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir cursor-envios
cd cursor-envios
```

```js
export function pagina(rows, after = 0, size = 2) {
  if (!Number.isSafeInteger(after) || after < 0 ||
      !Number.isSafeInteger(size) || size < 1 || size > 100) {
    throw new RangeError("Cursor o tamaño inválido");
  }
  const selected = rows.filter(row => row.id > after)
    .sort((a, b) => a.id - b.id).slice(0, size + 1);
  const items = selected.slice(0, size);
  return { items, next: selected.length > size ? items.at(-1).id : null };
}
```

```js
import test from "node:test";
import assert from "node:assert/strict";
import { pagina } from "./pagina.mjs";

const rows = [1, 2, 3, 4, 5].map(id => ({ id }));

test("recorre sin repetir y termina", () => {
  const first = pagina(rows);
  const second = pagina(rows, first.next);
  assert.deepEqual(first.items.map(x => x.id), [1, 2]);
  assert.deepEqual(second.items.map(x => x.id), [3, 4]);
  assert.equal(pagina(rows, second.next).next, null);
});

test("rechaza límites y cursor inválidos", () => {
  assert.throws(() => pagina(rows, 0, 1000), RangeError);
  assert.throws(() => pagina(rows, -1, 2), RangeError);
});
```

```bash
node --test pagina.test.mjs
```

**Trampa común:** Permitir que `size` venga directamente del query string (`Number(url.searchParams.get("size"))`) sin techo máximo ni `Number.isSafeInteger`; un valor `NaN`, `Infinity` o `1000000` puede deshabilitar el límite y exponer toda la tabla en una sola respuesta.

#### Ejercicio verificable 5

Si `rows` tiene exactamente 4 elementos (`id: 1..4`) y llamas `pagina(rows, 2, 2)`, ¿qué valor exacto devuelve la propiedad `next` gracias a la técnica `size + 1`?

<details>
<summary>Ver solución comentada</summary>

Al filtrar `row.id > 2`, solo existen 2 elementos (`id: 3` y `id: 4`). Por lo tanto `selected.length` es `2`, que **no** es mayor que `size` (`2`). La expresión `selected.length > size` es `false` y `next` devuelve `null`, evitando una petición extra vacía al cliente.

</details>

**Respuesta esperada:** Devuelve `next: null` (con `items: [{ id: 3 }, { id: 4 }]`), porque `selected.length` (2) no supera `size` (2).

</details>

### Tema 6: Debajo de HTTP: TCP con net, UDP con dgram y resolución DNS · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Explicar cómo `node:dns/promises`, `node:net` (TCP) y `node:dgram` (UDP) forman la base sobre la que operan HTTP, WebSockets y drivers de bases de datos.
- Crear un servidor y cliente TCP (orientado a conexión, ordenado y confiable) frente a un socket UDP (datagramas sin conexión).
- Usar puerto `0` en `listen(0)` y `bind(0)` para que el sistema operativo asigne puertos efímeros libres en pruebas locales sin colisiones.

**Problema real:** Un servicio backend sufre timeouts misteriosos al conectarse a PostgreSQL o a otra API porque el desarrollador desconoce la diferencia entre un fallo de resolución DNS (`ENOTFOUND`), un rechazo TCP (`ECONNREFUSED`) o el comportamiento de streams TCP frente a paquetes UDP.

**Modelo mental:** HTTP no viaja por arte de magia: primero DNS traduce el nombre a IP, y luego los datos viajan por TCP (una tubería bidireccional fiable y ordenada donde los bytes llegan como stream continuo) o por UDP (postales sueltas sin saludo previo ni garantía de llegada).

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    N["nombre: localhost"] -->|"dns.lookup"| IP["127.0.0.1"]
    IP --> T["TCP: conexión<br/>orden y entrega"]
    IP --> U["UDP: datagrama<br/>sin garantía"]
    T --> H["HTTP, WebSocket, bases de datos"]
    U --> P["posiciones, video, DNS"]
```

1. **Resolución de nombre a IP:** Antes de enviar un solo paquete, `dns.lookup` traduce un nombre legible como `localhost` a una dirección IP concreta (`127.0.0.1`) consultando al resolver del sistema operativo.
2. **Transporte fiable con TCP (`net`):** Sobre esa IP, TCP establece una conexión previa, numera paquetes, garantiza entrega ordenada y retransmite pérdidas; por eso sostiene protocolos que no toleran corrupción como HTTP, WebSocket y bases de datos.
3. **Transporte ligero con UDP (`dgram`):** En contraste, UDP dispara datagramas sueltos sin apretón de manos ni reintentos; es ideal para telemetría de posiciones GPS, video en vivo o consultas DNS donde un paquete viejo ya no sirve.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```js
import { createServer, connect } from 'node:net';
import { createSocket } from 'node:dgram';
import { lookup } from 'node:dns/promises';

// DNS: el sistema traduce un nombre a una dirección IP.
const { address, family } = await lookup('localhost', { family: 4 });
console.log(`DNS: localhost -> ${address} (IPv${family})`);

// TCP: conexión con orden y entrega garantizados.
const servidorTcp = createServer((socket) => {
  socket.on('data', (datos) => socket.end(`recibido ${datos.toString().trim()}`));
});
await new Promise((listo) => servidorTcp.listen(0, address, listo));
const respuestaTcp = await new Promise((resolver) => {
  const cliente = connect(servidorTcp.address().port, address, () => cliente.write('ENV-42
'));
  cliente.on('data', (datos) => resolver(datos.toString()));
});
console.log(`TCP: ${respuestaTcp}`);
servidorTcp.close();

// UDP: datagramas sueltos, sin conexión ni garantía de entrega.
const servidorUdp = createSocket('udp4');
const llegada = new Promise((resolver) =>
  servidorUdp.once('message', (mensaje) => resolver(mensaje.toString())));
await new Promise((listo) => servidorUdp.bind(0, address, listo));
const clienteUdp = createSocket('udp4');
clienteUdp.send('posicion 4.65,-74.05', servidorUdp.address().port, address);
console.log(`UDP: ${await llegada}`);
clienteUdp.close();
servidorUdp.close();
```

```bash
cd academia-labs/node/redes
node redes.mjs
```

```text
DNS: localhost -> 127.0.0.1 (IPv4)
TCP: recibido ENV-42
UDP: posicion 4.65,-74.05
```

**Trampa común:** Olvidar cerrar los servidores y sockets (`servidorTcp.close()`, `clienteUdp.close()`, `servidorUdp.close()`) al final de un script o test; mientras haya un socket escuchando, el Event Loop mantiene el proceso vivo indefinidamente.

#### Ejercicio verificable 6

En `redes.mjs`, ¿por qué tanto `servidorTcp.listen(0, address, listo)` como `servidorUdp.bind(0, address, listo)` pasan el puerto `0` en lugar de un número fijo como `3000`?

<details>
<summary>Ver solución comentada</summary>

Pasar `0` le indica al sistema operativo que asigne automáticamente cualquier **puerto efímero libre** disponible en ese instante, evitando el error `EADDRINUSE` si otro proceso ya ocupa un puerto fijo. Luego el cliente consulta el puerto asignado dinámicamente mediante `servidorTcp.address().port` y `servidorUdp.address().port`.

</details>

**Respuesta esperada:** Para que el sistema operativo asigne un puerto efímero libre y evitar colisiones `EADDRINUSE`; el puerto elegido se lee luego con `.address().port`.

</details>

### Tema 7: HTTPS y HTTP/2 con TLS: certificados, ALPN y varias peticiones por conexión · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Levantar un servidor seguro `node:http2` con `createSecureServer`, certificado TLS y compatibilidad hacia atrás (`allowHTTP1: true`).
- Explicar cómo ALPN negocia el protocolo (`h2` frente a `http/1.1`) durante el saludo TLS y cómo HTTP/2 multiplexa múltiples streams sobre una única conexión TCP.
- Verificar la identidad del servidor TLS configurando un certificado de confianza explícito (`ca: cert`) en el cliente sin desactivar la validación de certificados.

**Problema real:** Un equipo desactiva la verificación TLS (`rejectUnauthorized: false`) en pruebas locales y ese ajuste se filtra a producción, dejando el tráfico vulnerable a ataques *Man-in-the-Middle*, o bien abre docenas de conexiones TCP repetidas cuando HTTP/2 permite multiplexarlas en una sola sesión.

**Modelo mental:** TLS cifra el túnel y autentica al servidor con su certificado; durante ese mismo saludo, ALPN acuerda hablar HTTP/2 (`h2`), que convierte una sola conexión TCP en una autopista con múltiples carriles independientes (*streams* 1, 3, 5...) donde varias peticiones viajan en paralelo sin bloquearse entre sí.

#### CÓMO FUNCIONA
```mermaid
sequenceDiagram
    participant C as Cliente
    participant S as Servidor Node
    C->>S: saludo TLS, ALPN: h2, http/1.1
    S-->>C: certificado + ALPN elegido: h2
    C->>S: stream 1: GET /rutas
    C->>S: stream 3: GET /paradas
    S-->>C: stream 1: 200
    S-->>C: stream 3: 200
```

1. **Negociación TLS y ALPN en un solo saludo:** El cliente inicia el *handshake* TLS anunciando en la extensión ALPN que soporta `h2` y `http/1.1`; el servidor Node responde con su certificado digital y confirma `h2` sin añadir viajes extra de red.
2. **Multiplexación de streams en paralelo:** Sobre esa única conexión TCP cifrada, el cliente envía simultáneamente `GET /rutas` en el stream 1 y `GET /paradas` en el stream 3, evitando el bloqueo en cabecera (*head-of-line*) a nivel HTTP.
3. **Respuestas independientes:** El servidor Node devuelve cada `200` etiquetado con su identificador de stream tan pronto está listo, mejorando la latencia cuando una página o app solicita varios recursos a la vez.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```js
import { readFileSync } from 'node:fs';
import { createSecureServer, connect } from 'node:http2';

const cert = readFileSync('cert.pem');
const key = readFileSync('clave.pem');

// Servidor HTTP/2 sobre TLS. allowHTTP1 deja entrar clientes HTTP/1.1.
const servidor = createSecureServer({ key, cert, allowHTTP1: true }, (req, res) => {
  res.setHeader('content-type', 'application/json');
  res.end(JSON.stringify({ protocolo: req.httpVersion, tls: req.socket.getProtocol() }));
});
await new Promise((listo) => servidor.listen(0, 'localhost', listo));
const { port } = servidor.address();

// Cliente HTTP/2 que confía solo en nuestro certificado de prueba.
const sesion = connect(`https://localhost:${port}`, { ca: cert });
sesion.on('connect', () => console.log(`ALPN negociado: ${sesion.alpnProtocol}`));

// Dos peticiones viajan por la MISMA conexión, cada una en su stream.
const pedir = (ruta) => new Promise((resolver, rechazar) => {
  const stream = sesion.request({ ':path': ruta });
  let cuerpo = '';
  stream.setEncoding('utf8');
  stream.on('response', (cabeceras) => console.log(`${ruta} -> ${cabeceras[':status']} en el stream ${stream.id}`));
  stream.on('data', (trozo) => { cuerpo += trozo; });
  stream.on('end', () => resolver(JSON.parse(cuerpo)));
  stream.on('error', rechazar);
});

const [a] = await Promise.all([pedir('/rutas'), pedir('/paradas')]);
console.log(`respuesta: HTTP/${a.protocolo} sobre ${a.tls}`);
sesion.close();
servidor.close();
```

```bash
cd academia-labs/node/http2-tls
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:prime256v1 -nodes \
  -keyout clave.pem -out cert.pem -days 30 -subj "/CN=localhost" \
  -addext "subjectAltName=DNS:localhost"
node servidor-h2.mjs
```

```text
ALPN negociado: h2
/rutas -> 200 en el stream 1
/paradas -> 200 en el stream 3
respuesta: HTTP/2.0 sobre TLSv1.3
```

**Trampa común:** Generar un certificado local solo con `-subj "/CN=localhost"` omitiendo `-addext "subjectAltName=DNS:localhost"`; las versiones modernas de OpenSSL y Node.js exigen la extensión SAN (*Subject Alternative Name*) y rechazan certificados que solo definen `CN`.

#### Ejercicio verificable 7

En `servidor-h2.mjs`, ¿por qué las dos peticiones enviadas por el cliente reciben los identificadores `stream 1` y `stream 3` (saltando el número `2`), y qué opción hace que el cliente confíe en `cert.pem` sin desactivar la verificación TLS?

<details>
<summary>Ver solución comentada</summary>

En la especificación de HTTP/2 (RFC 9113), los streams iniciados por el **cliente** usan siempre números **impares** (`1`, `3`, `5`...), mientras que los números pares se reservan para streams iniciados por el servidor. Para confiar de forma segura en el certificado autofirmado de laboratorio sin desactivar TLS, se pasa `{ ca: cert }` a `connect(...)`, indicando que ese certificado actúa como autoridad certificadora de confianza.

</details>

**Respuesta esperada:** HTTP/2 reserva los IDs impares (`1`, `3`, ...) para streams iniciados por el cliente; y la opción `{ ca: cert }` permite validar el certificado autofirmado de forma segura sin deshabilitar TLS.

</details>

#### Proyecto 3: API HTTP nativa de tareas

Integra el router sobre `node:http` (o `node:http2` con TLS local), valida encabezados y tamaño máximo del body antes de parsear JSON, y verifica códigos `200`, `201`, `400` y `413` desde otra terminal:

```bash
curl -s -o /dev/null -w "%{http_code}
" http://127.0.0.1:3000/tareas
curl -s -X POST -H "Content-Type: application/json" -d '{"titulo":"Revisar manifiesto"}' http://127.0.0.1:3000/tareas
```

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **El modelo request/response**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Servidores HTTP nativos** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un endpoint de Node ejecuta `fs.readFileSync()` sobre archivos grandes dentro de una ruta HTTP y bloquea a todos los demás clientes. ¿Por qué el Event Loop queda congelado?

#### Procedimiento recomendado antes de programar (Servidores HTTP nativos)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Servidores HTTP nativos** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Servidores HTTP nativos** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Una API REST robusta valida esquemas de entrada en el borde (DTOs), separa controladores HTTP de la lógica de dominio/servicios, mapea errores a códigos HTTP semánticos (`400`, `404`, `409`, `500`) y evita filtrar detalles internos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Envía peticiones de prueba (válida e inválida) verificando código de estado HTTP, *payload* JSON y cabeceras.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Servidores HTTP nativos** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Servidores HTTP nativos** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Una API REST robusta valida esquemas de entrada en el borde (DTOs), separa controladores HTTP de la lógica de dominio/servicios, mapea errores a códigos HTTP semánticos (`400`, `404`, `409`, `500`) y evita filtrar detalles internos.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Envía peticiones de prueba (válida e inválida) verificando código de estado HTTP, *payload* JSON y cabeceras.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Servidores HTTP nativos** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Servidores HTTP nativos** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 2](/curso/node/2) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 4](/curso/node/4).
