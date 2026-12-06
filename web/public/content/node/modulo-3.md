# Módulo 3: Servidores HTTP nativos

> **De dónde venimos:** En el [Módulo 2: FS y streams](/curso/node/2) cerraste *Práctica verificable de FS y streams*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/node/aurora-node` (proyecto **API operativa de entregas Tienda Aurora (aurora-node)**) para dar el siguiente paso lógico: **Servidores HTTP nativos**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/node/aurora-node`.

## Aprende construyendo

### Tema 1: El modelo request/response · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Crear un servidor HTTP nativo con `createServer` de `node:http` entendiendo el ciclo de vida de `req` (`IncomingMessage`) y `res` (`ServerResponse`).
- Enviar códigos de estado, cabeceras `Content-Type` explícitas y cuerpos serializados cerrando correctamente la respuesta con `res.end()`.
- Diagnosticar respuestas HTTP crudas (línea de estado, cabeceras y cuerpo) usando `curl -i`.

> **Problema real:** Un desarrollador usa un framework HTTP como caja negra y no entiende por qué una petición queda colgada eternamente (faltó `res.end()`), o por qué el servidor lanza `ERR_HTTP_HEADERS_SENT` al olvidar un `return` después de enviar una respuesta temprana.

> **Modelo mental:** En `node:http`, cada petición HTTP que llega dispara tu callback con dos streams complementarios: `req` es un `Readable` con el método, la URL, cabeceras y cuerpo entrante; `res` es un `Writable` donde primero fijas estado y cabeceras (`writeHead`) y finalmente cierras el envío (`end`).

#### CÓMO FUNCIONA

`createServer((req, res) => ...)` escucha sobre un socket TCP en `127.0.0.1:3000`. Cuando llega una petición, evalúas `req.method` y `req.url`, escribes las cabeceras de respuesta con `res.writeHead(codigo, headers)` y envías el cuerpo con `res.end(...)`. Si omites el `return` tras responder, el código continúa intentando escribir de nuevo sobre una respuesta ya cerrada.

#### Glosario del tema

- **`IncomingMessage` (`req`)**
  - **Definición técnica:** Objeto de `node:http` que implementa `Readable` y expone `method`, `url`, `headers` y el flujo de bytes del cuerpo de la petición HTTP.
  - **En palabras sencillas:** El sobre abierto con la solicitud del cliente: trae el verbo (`GET`), la ruta (`/`), las etiquetas (`headers`) y, si hay cuerpo, los datos por fragmentos.
  - **Ejemplo:** `req.method === "GET" && req.url === "/"`.
  - **Error típico:** Asumir que `req.body` existe en `node:http` nativo; `req.body` no existe hasta que lees el stream o usas un middleware de parseo.
- **`ServerResponse` (`res`)**
  - **Definición técnica:** Objeto `Writable` de `node:http` encargado de escribir la línea de estado HTTP, las cabeceras y el cuerpo de vuelta al cliente.
  - **En palabras sencillas:** El sobre de respuesta que llenas y sellas con `res.end()`.
  - **Ejemplo:** `res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" }); res.end(respuesta);`.
  - **Error típico:** Llamar `res.writeHead()` o `res.end()` dos veces en la misma petición por olvidar `return`, disparando `ERR_HTTP_HEADERS_SENT`.
- **Bind en `127.0.0.1`**
  - **Definición técnica:** Enlace del socket del servidor únicamente a la interfaz *loopback* local, restringiendo conexiones a la propia máquina.
  - **En palabras sencillas:** Abrir la puerta solo para tu propia computadora durante desarrollo local, sin exponer el puerto a toda la red Wi-Fi.
  - **Ejemplo:** `servidor.listen(3000, "127.0.0.1", ...)`.
  - **Error típico:** Usar `127.0.0.1` dentro de un contenedor Docker en producción cuando el proxy externo necesita alcanzar el servicio por `0.0.0.0`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Problema real:** Una API ligera sin dependencias externas falla silenciosamente o lanza excepciones no capturadas en producción cuando un cliente envía un `POST` con JSON truncado o con `titulo` vacío, dejando al cliente colgado hasta el timeout.

> **Modelo mental:** Un router HTTP no es magia de framework: es un despachador que cruza `(req.method, pathname)` contra manejadores específicos, donde los métodos con cuerpo (`POST`/`PUT`/`PATCH`) deben consumir el stream `req` y validar la entrada antes de mutar estado.

#### CÓMO FUNCIONA

`leerJson(req)` itera asincrónicamente sobre los chunks binarios de `req` (`for await (const chunk of req)`), los une en un único `Buffer` con `Buffer.concat(chunks)` y parsea la cadena UTF-8 resultante. Si el JSON es inválido, `JSON.parse` lanza `SyntaxError`, que el bloque `try/catch` traduce a un `400 Bad Request` controlado.

#### Glosario del tema

- **Iteración asíncrona de streams (`for await ... of req`)**
  - **Definición técnica:** Sintaxis de ECMAScript que consume un `AsyncIterable` (como `IncomingMessage`) esperando cada chunk emitido hasta el evento `"end"` o lanzando si ocurre `"error"`.
  - **En palabras sencillas:** Un bucle `for` que va recogiendo los pedazos del cuerpo HTTP conforme llegan por la red sin escribir callbacks manuales de `"data"` y `"end"`.
  - **Ejemplo:** `for await (const chunk of req) chunks.push(chunk);`.
  - **Error típico:** Concatenar chunks directamente con `texto += chunk.toString()` en lugar de `Buffer.concat(chunks).toString("utf8")`, lo que puede romper caracteres multibyte UTF-8 partidos entre dos paquetes TCP.
- **Idempotencia y verbos HTTP (`GET` vs `POST`)**
  - **Definición técnica:** Semántica del protocolo HTTP donde `GET` es seguro y solo lee recursos (`200`), mientras `POST` crea nuevos recursos devolviendo típicamente `201 Created`.
  - **En palabras sencillas:** `GET` pregunta sin cambiar nada; `POST` crea algo nuevo y avisa con `201`.
  - **Ejemplo:** `GET /tareas` devuelve `200` con la lista; `POST /tareas` agrega una tarea y devuelve `201`.
  - **Error típico:** Devolver siempre `200 OK` incluso cuando hubo error de validación (`{ ok: false }`) o cuando se creó un recurso nuevo.
- **Query string en `req.url`**
  - **Definición técnica:** Cadena que incluye tanto el `pathname` como los parámetros `?clave=valor` en `req.url` (por ejemplo `/tareas?completada=true`).
  - **En palabras sencillas:** `req.url` trae toda la dirección con signos `?` incluidos, no solo el nombre de la ruta.
  - **Ejemplo:** Comparar `req.url === "/tareas"` falla si el cliente pide `/tareas?limit=10`; en producción se extrae `new URL(req.url, "http://localhost").pathname`.
  - **Error típico:** Hacer `req.url === "/tareas"` cuando la API empieza a aceptar query params y devolver `404` por sorpresa.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Problema real:** Un atacante o un cliente con un bug envía un cuerpo JSON de 500 MB a un endpoint sin límite de tamaño; el servidor acumula todos los chunks en `chunks.push(chunk)` hasta agotar la memoria del proceso (ataque DoS por agotamiento de RAM).

> **Modelo mental:** Nunca confíes en lo que llega por la red: la lectura del body debe actuar como un filtro en tres compuertas secuenciales — primero tipo de medio (`415`), segundo tamaño máximo byte a byte mientras llega el stream (`413`), y tercero sintaxis JSON (`400`).

#### CÓMO FUNCIONA

Node normaliza todas las claves de `req.headers` a minúsculas (`req.headers["content-type"]`). Antes de acumular bytes, se comprueba que incluya `"application/json"`; luego, en cada iteración de `for await (const chunk of req)`, se suma `chunk.length` y se aborta inmediatamente si `total > LIMITE_BYTES`, impidiendo que un payload gigante se almacene en RAM.

#### Glosario del tema

- **`415 Unsupported Media Type`**
  - **Definición técnica:** Código de estado HTTP que indica que el servidor rechaza la petición porque el formato declarado en `Content-Type` no es soportado por el endpoint.
  - **En palabras sencillas:** "Me enviaste texto plano o XML cuando esta ruta solo acepta JSON."
  - **Ejemplo:** Enviar un `POST /eco` sin cabecera `Content-Type: application/json` devuelve `415`.
  - **Error típico:** Comparar `req.headers["content-type"] === "application/json"` con igualdad exacta y rechazar peticiones válidas que incluyen charset (`application/json; charset=utf-8`).
- **`413 Payload Too Large`**
  - **Definición técnica:** Código de estado HTTP que indica que el cuerpo de la petición excede el tamaño máximo permitido por el servidor.
  - **En palabras sencillas:** "El paquete que intentas subir supera el peso máximo permitido."
  - **Ejemplo:** Enviar más de `1_024` bytes a `POST /eco` lanza el error con `status: 413`.
  - **Error típico:** Confiar únicamente en la cabecera `Content-Length` enviada por el cliente (que puede faltar con `Transfer-Encoding: chunked` o mentir) en lugar de contar los bytes reales recibidos en el stream.
- **Normalización de `req.headers`**
  - **Definición técnica:** Regla de `node:http` que convierte todos los nombres de cabeceras entrantes a minúsculas independientemente de cómo los envió el cliente.
  - **En palabras sencillas:** Aunque el cliente mande `Content-Type`, en Node siempre lo lees como `req.headers["content-type"]`.
  - **Ejemplo:** `req.headers["content-type"]?.includes("application/json")`.
  - **Error típico:** Leer `req.headers["Content-Type"]` en mayúsculas y obtener siempre `undefined`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Trampa común:** Verificar el límite de tamaño recién después de terminar `for await (const chunk of req)` y llamar `Buffer.concat(chunks)`; para ese momento el atacante ya logró cargar el payload completo en la memoria del servidor.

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

> **Problema real:** Un mismo endpoint devuelve JSON a la app web y texto plano a terminales antiguas según `Accept`, pero el servidor olvidó enviar `Vary: Accept`; el CDN cachea la primera respuesta `text/plain` y se la sirve a la app web, rompiendo todo el frontend.

> **Modelo mental:** Un recurso HTTP (como `/producto`) puede tener múltiples *representaciones* (JSON, texto, CSV). El cliente declara qué formatos entiende mediante `Accept`, el servidor elige la mejor coincidencia (o responde `406`) y avisa a cualquier caché intermedio con `Vary: Accept` que la respuesta depende de esa cabecera.

#### CÓMO FUNCIONA

`responderProducto` inspecciona `req.headers.accept ?? "*/*"`: si el cliente acepta JSON o cualquier formato (`*/*`), serializa el objeto con `Content-Type: application/json`; si pide `text/plain`, entrega texto legible; y si exige un formato no soportado (como `application/xml`), responde `406 Not Acceptable`. En todos los casos añade `Vary: Accept`.

#### Glosario del tema

- **Content Negotiation (Negociación de contenido)**
  - **Definición técnica:** Mecanismo del protocolo HTTP donde cliente y servidor acuerdan la representación de un recurso mediante cabeceras como `Accept`, `Accept-Language` o `Accept-Encoding`.
  - **En palabras sencillas:** El cliente dice "prefiero recibirlo en JSON o en texto" y el servidor le sirve la versión adecuada del mismo dato.
  - **Ejemplo:** `curl -H "Accept: text/plain" http://127.0.0.1:3003/producto` recibe `Cuaderno: $12000`.
  - **Error típico:** Crear rutas distintas como `/producto.json` y `/producto.txt` cuando el estándar HTTP ya ofrece `Accept` (o ignorar `Accept` y responder siempre JSON aunque pidan `application/xml`).
- **Cabecera `Vary: Accept`**
  - **Definición técnica:** Cabecera de respuesta que indica a cachés HTTP y CDNs que deben almacenar entradas de caché separadas según el valor de la cabecera `Accept` de la petición.
  - **En palabras sencillas:** Una nota para los proxies que dice: "no le des la copia en texto plano a alguien que pidió JSON".
  - **Ejemplo:** `{ "Content-Type": "application/json; charset=utf-8", Vary: "Accept" }`.
  - **Error típico:** Omitir `Vary: Accept` en endpoints negociados detrás de Cloudflare, Nginx o Varnish, mezclando representaciones entre clientes distintos.
- **`406 Not Acceptable`**
  - **Definición técnica:** Código de estado HTTP que informa al cliente que el recurso solicitado existe, pero el servidor no puede producir una representación compatible con las cabeceras `Accept*` enviadas.
  - **En palabras sencillas:** "El producto sí existe, pero no lo tengo en el formato que me pediste."
  - **Ejemplo:** Solicitar `Accept: application/xml` a `/producto` devuelve `406`.
  - **Error típico:** Devolver `415` en lugar de `406`; `415` refiere al formato que el cliente *envió* (`Content-Type`), mientras `406` refiere al formato que el cliente *pidió recibir* (`Accept`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Trampa común:** Usar `acepta.includes("text/plain")` sin considerar factores de calidad (`q=0` como `text/plain;q=0` o prioridades `text/plain;q=0.5, application/json;q=0.9`) en APIs complejas; para negociación completa según RFC 9110 conviene ordenar por `q-value` o usar una librería como `negotiator`.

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

> **Problema real:** Una API de envíos usa paginación `OFFSET 100000 LIMIT 50` sin tope máximo en `size`; un cliente pide `size=1000000` tumbando la base de datos, y cuando entran nuevos envíos mientras el operador pagina, aparecen registros duplicados o saltados entre páginas.

> **Modelo mental:** En lugar de decir "sáltate las primeras 500 filas" (`OFFSET`), la paginación por cursor dice "dame las siguientes `size` filas con `id > after`": es rápida con índice, estable ante inserciones y pide `size + 1` filas para saber con certeza si hay más páginas (`next`) o si llegó al final (`null`).

#### CÓMO FUNCIONA

`pagina(rows, after, size)` primero valida que `after` y `size` sean enteros seguros dentro del rango permitido (`size` entre `1` y `100`). Luego filtra `row.id > after`, ordena ascendentemente y toma `size + 1` elementos: devuelve los primeros `size` en `items`, y solo si obtuvo un elemento extra (`selected.length > size`) asigna `next` al último `id` de `items`; de lo contrario devuelve `next: null`.

#### Glosario del tema

- **Paginación por cursor (Keyset / Seek pagination)**
  - **Definición técnica:** Estrategia de paginación basada en un marcador ordenado y único (`id > after`) en lugar de un desplazamiento numérico (`OFFSET`).
  - **En palabras sencillas:** Usar un separador de libro ("sígueme mostrando después del envío #42") en vez de contar desde la página 1 cada vez.
  - **Ejemplo:** `pagina(rows, first.next)` retoma exactamente después del último `id` entregado.
  - **Error típico:** Usar un campo no único (como `created_at` sin desempate por `id`) como cursor, provocando que se omitan filas con la misma marca de tiempo.
- **Técnica `size + 1`**
  - **Definición técnica:** Solicitar un registro adicional al límite pedido para determinar en una sola consulta si existen más resultados (`hasMore` / `next`), descartando ese registro extra antes de responder.
  - **En palabras sencillas:** Pedir 11 platos para servir 10 y saber de inmediato si todavía queda comida en la olla sin tener que contar todo lo que hay en la cocina.
  - **Ejemplo:** `.slice(0, size + 1)` seguido de `next: selected.length > size ? items.at(-1).id : null`.
  - **Error típico:** Devolver `next` siempre que `items.length === size`, lo que obliga al cliente a hacer una última petición innecesaria que regresa vacía cuando el total era múltiplo exacto de `size`.
- **`node:test` y `node:assert/strict`**
  - **Definición técnica:** Corredor de pruebas y biblioteca de aserciones integrados en el runtime de Node.js sin dependencias externas.
  - **En palabras sencillas:** Las herramientas oficiales de Node para escribir y correr tests con `node --test`.
  - **Ejemplo:** `assert.throws(() => pagina(rows, 0, 1000), RangeError);`.
  - **Error típico:** Usar `node:assert` no estricto donde `assert.equal(1, "1")` pasa por coerción débil; usar siempre `node:assert/strict`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Trampa común:** Permitir que `size` venga directamente del query string (`Number(url.searchParams.get("size"))`) sin techo máximo ni `Number.isSafeInteger`; un valor `NaN`, `Infinity` o `1000000` puede deshabilitar el límite y exponer toda la tabla en una sola respuesta.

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

> **Problema real:** Un servicio backend sufre timeouts misteriosos al conectarse a PostgreSQL o a otra API porque el desarrollador desconoce la diferencia entre un fallo de resolución DNS (`ENOTFOUND`), un rechazo TCP (`ECONNREFUSED`) o el comportamiento de streams TCP frente a paquetes UDP.

> **Modelo mental:** HTTP no viaja por arte de magia: primero DNS traduce el nombre a IP, y luego los datos viajan por TCP (una tubería bidireccional fiable y ordenada donde los bytes llegan como stream continuo) o por UDP (postales sueltas sin saludo previo ni garantía de llegada).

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

#### Glosario del tema

- **TCP (`node:net`)**
  - **Definición técnica:** Protocolo de transporte orientado a conexión que garantiza entrega ordenada, retransmisión ante pérdidas y control de flujo como un stream continuo de bytes.
  - **En palabras sencillas:** Una llamada telefónica fiable donde todo lo que dices llega en el mismo orden, base de HTTP y PostgreSQL.
  - **Ejemplo:** `createServer((socket) => ...)` y `connect(port, address, ...)` en `redes.mjs`.
  - **Error típico:** Asumir que un `socket.write("hola")` siempre llega en un único evento `'data'` en el otro extremo; TCP es un flujo de bytes y puede fragmentar o fusionar mensajes, por lo que requiere delimitadores (`\n`) o cabeceras de longitud.
- **UDP (`node:dgram`)**
  - **Definición técnica:** Protocolo de transporte sin conexión basado en datagramas independientes, con mínima latencia pero sin garantía de entrega, orden ni control de duplicados.
  - **En palabras sencillas:** Enviar postales por correo: rápidas y ligeras, ideales para telemetría GPS o video en vivo donde un dato viejo no sirve retransmitirlo.
  - **Ejemplo:** `clienteUdp.send('posicion 4.65,-74.05', port, address)`.
  - **Error típico:** Usar UDP para datos financieros o pedidos críticos sin implementar confirmación y retransmisión en la capa de aplicación.
- **`dns.lookup` vs `dns.resolve`**
  - **Definición técnica:** `dns.lookup` usa el resolver del sistema operativo (respetando `/etc/hosts` y ejecutándose en el *thread pool* de `libuv`), mientras `dns.resolve*` realiza consultas DNS directas por red de forma asíncrona.
  - **En palabras sencillas:** `lookup` le pregunta al sistema operativo igual que `ping` o el navegador; `resolve` consulta directo al servidor DNS.
  - **Ejemplo:** `await lookup('localhost', { family: 4 })` devuelve `127.0.0.1`.
  - **Error típico:** Saturar el *thread pool* por defecto de `libuv` (4 hilos) con miles de llamadas concurrentes a `dns.lookup` cuando un servicio hace mucho tráfico saliente sin caché DNS.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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
  const cliente = connect(servidorTcp.address().port, address, () => cliente.write('ENV-42\n'));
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

> **Trampa común:** Olvidar cerrar los servidores y sockets (`servidorTcp.close()`, `clienteUdp.close()`, `servidorUdp.close()`) al final de un script o test; mientras haya un socket escuchando, el Event Loop mantiene el proceso vivo indefinidamente.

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

> **Problema real:** Un equipo desactiva la verificación TLS (`rejectUnauthorized: false`) en pruebas locales y ese ajuste se filtra a producción, dejando el tráfico vulnerable a ataques *Man-in-the-Middle*, o bien abre docenas de conexiones TCP repetidas cuando HTTP/2 permite multiplexarlas en una sola sesión.

> **Modelo mental:** TLS cifra el túnel y autentica al servidor con su certificado; durante ese mismo saludo, ALPN acuerda hablar HTTP/2 (`h2`), que convierte una sola conexión TCP en una autopista con múltiples carriles independientes (*streams* 1, 3, 5...) donde varias peticiones viajan en paralelo sin bloquearse entre sí.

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

#### Glosario del tema

- **TLS (Transport Layer Security)**
  - **Definición técnica:** Protocolo criptográfico que proporciona confidencialidad (cifrado), integridad y autenticación del servidor mediante certificados X.509 sobre TCP.
  - **En palabras sencillas:** El candado cifrado que impide que terceros lean o alteren los datos que viajan entre cliente y servidor.
  - **Ejemplo:** `req.socket.getProtocol()` devuelve `TLSv1.3` en `servidor-h2.mjs`.
  - **Error típico:** Usar `NODE_TLS_REJECT_UNAUTHORIZED=0` para evitar errores de certificado autofirmado en vez de pasar `{ ca: cert }` explícitamente al cliente de pruebas.
- **ALPN (Application-Layer Protocol Negotiation)**
  - **Definición técnica:** Extensión de TLS que permite a cliente y servidor negociar el protocolo de aplicación (`h2` o `http/1.1`) dentro del mismo *handshake* TLS sin viajes de red extra.
  - **En palabras sencillas:** El acuerdo rápido al saludar donde ambos confirman "hablamos HTTP/2".
  - **Ejemplo:** `sesion.alpnProtocol` imprime `h2`.
  - **Error típico:** Olvidar `allowHTTP1: true` cuando existen clientes o *health checks* heredados que solo hablan HTTP/1.1.
- **Multiplexación en HTTP/2 (Streams)**
  - **Definición técnica:** Capacidad de HTTP/2 para intercalar tramas binarias de múltiples peticiones y respuestas simultáneas (identificadas por un `stream.id` impar iniciado por el cliente: `1`, `3`, `5`...) sobre una sola conexión TCP.
  - **En palabras sencillas:** Mandar varios pedidos al mismo tiempo por un único tubo sin tener que esperar a que termine el primero para enviar el segundo.
  - **Ejemplo:** `Promise.all([pedir('/rutas'), pedir('/paradas')])` viaja en `stream 1` y `stream 3` sobre la misma `sesion`.
  - **Error típico:** Abrir y cerrar una sesión `http2.connect()` nueva para cada petición individual, perdiendo el beneficio de reutilización y multiplexación de HTTP/2.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Trampa común:** Generar un certificado local solo con `-subj "/CN=localhost"` omitiendo `-addext "subjectAltName=DNS:localhost"`; las versiones modernas de OpenSSL y Node.js exigen la extensión SAN (*Subject Alternative Name*) y rechazan certificados que solo definen `CN`.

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
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:3000/tareas
curl -s -X POST -H "Content-Type: application/json" -d '{"titulo":"Revisar manifiesto"}' http://127.0.0.1:3000/tareas
```

> **Hacia dónde vamos:** En el [Módulo 4: Express/Fastify](/curso/node/4) continuarás dentro de tu misma carpeta viva `~/labs/node/aurora-node` (sin empezar en carpetas desconectadas) para avanzar hacia **Express/Fastify — routing y middleware**.
