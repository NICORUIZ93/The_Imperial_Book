# Módulo 12: Proyecto integrador — API productiva

Los laboratorios permiten comprobar mecanismos concretos en local. **Una demostración que responde correctamente no es por ello una API productiva.** Esa afirmación exige evidencia adicional de seguridad, capacidad, recuperación, observabilidad y operación, además de revisión humana.

> **De dónde venimos:** En el [Módulo 11: Despliegue](/curso/node/11) cerraste *Práctica verificable de Despliegue*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/node/aurora-node` (proyecto **API operativa de entregas Tienda Aurora (aurora-node)**) para dar el siguiente paso lógico: **Proyecto integrador — API productiva**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/node/aurora-node`.

## Aprende construyendo

### Tema 1: Arquitectura por capas · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Separar transporte HTTP (`src/http`), casos de uso (`src/application`) y adaptadores de persistencia (`src/infrastructure`) con inversión de dependencias.
- Definir y validar contratos de puertos (`exigirRepositorioEntregas`) en la frontera de la capa de aplicación.
- Probar reglas de negocio en milisegundos inyectando un repositorio en memoria sin levantar servidor HTTP ni base de datos.

> **Problema real:** Mezclar rutas HTTP, reglas de negocio y consultas SQL en el mismo archivo vuelve imposible probar los casos de uso aislados o cambiar de PostgreSQL a memoria en tests rápidos.

> **Modelo mental:** Separa las dependencias de fuera hacia dentro (`http -> application -> dominio <- infrastructure`) inyectando puertos de repositorio al caso de uso desde el punto de montaje `server.js`.

#### CÓMO FUNCIONA
- Define puertos explícitos en `application/`, reglas puras testables en milisegundos sin HTTP ni BD, adaptadores intercambiables en `infrastructure/` y composición en el arranque `server.js`.

#### Glosario del tema

- **Puerto y Adaptador (Ports & Adapters)**
  - **Definición técnica:** Patrón arquitectónico donde la capa de aplicación define la interfaz requerida (*puerto*, ej. `RepositorioEntregas.guardar`) y la capa de infraestructura provee implementaciones concretas (*adaptadores*, ej. memoria o PostgreSQL).
  - **En palabras sencillas:** El caso de uso define el enchufe que necesita y `server.js` decide si conecta una base de datos real o una en memoria para pruebas.
  - **Ejemplo:** `crearCasoDeUsoCrearEntrega({ repositorioEntregas })` recibe `crearRepositorioMemoria()` sin importar `pg`.
  - **Error típico:** Importar `PrismaClient` o `pg` directamente dentro de `src/application/crear-entrega.js`, acoplando la lógica de negocio a la infraestructura.

- **Composition Root (`server.js`)**
  - **Definición técnica:** Único punto de entrada del sistema donde se instancian los adaptadores concretos, se inyectan en los casos de uso y se conectan al servidor HTTP.
  - **En palabras sencillas:** El lugar central donde se arman todas las piezas del rompecabezas al arrancar la aplicación.
  - **Ejemplo:** `server.js` crea el repositorio, construye `crearEntrega` y se lo pasa a `crearServidorHttp({ crearEntrega })`.
  - **Error típico:** Instanciar dependencias globales como singletons ocultos dentro de cada módulo, haciendo imposible sustituirlas en tests.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```text
HTTP → caso de uso → puerto RepositorioEntregas
                         ↑
                         └── adaptador en memoria o PostgreSQL

server.js crea el adaptador y lo inyecta; el caso de uso no lo instancia.
```

```bash
mkdir ejemplo-capas-contratos
cd ejemplo-capas-contratos
npm init -y
npm pkg set type=module scripts.test="node --test" scripts.start="node src/server.js"
mkdir -p src/application src/infrastructure src/http test
```

```js
/**
 * @typedef {{ codigo: string, estado: "pendiente" }} NuevaEntrega
 * @typedef {{ id: string, codigo: string, estado: string }} Entrega
 * @typedef {{ guardar(entrega: NuevaEntrega): Promise<Entrega> }} RepositorioEntregas
 */

export function exigirRepositorioEntregas(repositorio) {
  if (typeof repositorio?.guardar !== "function") {
    throw new TypeError("RepositorioEntregas.guardar es obligatorio");
  }
  return repositorio;
}
```

```js
import { exigirRepositorioEntregas } from "./puertos.js";

export class ReglaDeNegocioError extends Error {}

export function crearCasoDeUsoCrearEntrega({ repositorioEntregas }) {
  const repositorio = exigirRepositorioEntregas(repositorioEntregas);

  return async function crearEntrega(entrada) {
    const codigo = typeof entrada?.codigo === "string"
      ? entrada.codigo.trim()
      : "";

    if (codigo.length < 3 || codigo.length > 40) {
      throw new ReglaDeNegocioError("El código debe tener entre 3 y 40 caracteres");
    }

    return repositorio.guardar({ codigo, estado: "pendiente" });
  };
}
```

```js
import { randomUUID } from "node:crypto";

export function crearRepositorioMemoria() {
  const entregas = new Map();

  return {
    async guardar(nuevaEntrega) {
      const entrega = { id: randomUUID(), ...nuevaEntrega };
      entregas.set(entrega.id, entrega);
      return { ...entrega };
    },
  };
}
```

```js
import { createServer } from "node:http";
import { ReglaDeNegocioError } from "../application/crear-entrega.js";

async function leerJson(req) {
  const partes = [];
  let bytes = 0;

  for await (const parte of req) {
    bytes += parte.length;
    if (bytes > 16_384) {
      const error = new Error("Cuerpo demasiado grande");
      error.statusCode = 413;
      throw error;
    }
    partes.push(parte);
  }

  try {
    return JSON.parse(Buffer.concat(partes).toString("utf8"));
  } catch {
    const error = new Error("JSON inválido");
    error.statusCode = 400;
    throw error;
  }
}

export function crearServidorHttp({ crearEntrega }) {
  if (typeof crearEntrega !== "function") {
    throw new TypeError("Debes inyectar crearEntrega");
  }

  return createServer(async (req, res) => {
    res.setHeader("content-type", "application/json; charset=utf-8");

    if (req.method !== "POST" || req.url !== "/deliveries") {
      res.statusCode = 404;
      res.end(JSON.stringify({ error: "Ruta no encontrada" }));
      return;
    }

    try {
      const entrega = await crearEntrega(await leerJson(req));
      res.statusCode = 201;
      res.end(JSON.stringify(entrega));
    } catch (error) {
      res.statusCode = error instanceof ReglaDeNegocioError
        ? 422
        : error.statusCode ?? 500;
      res.end(JSON.stringify({ error: error.message }));
    }
  });
}
```

> **Trampa común:** Devolver códigos HTTP (`res.status(422)`) o leer `req.body` dentro del caso de uso en `src/application/`. La capa de aplicación debe lanzar errores de dominio (`ReglaDeNegocioError`) y dejar que el adaptador HTTP traduzca ese error al código de estado `422`.

#### Ejercicio verificable 1
En el servidor HTTP de este tema, ¿qué código de estado devuelve `POST /deliveries` en cada uno de estos tres casos: JSON malformado, cuerpo mayor a `16_384` bytes, y `{ "codigo": "AB" }`?

<details>
<summary>Ver solución comentada</summary>

- JSON malformado: `leerJson` asigna `error.statusCode = 400`, devolviendo `400 Bad Request`.
- Cuerpo mayor a `16_384` bytes: `leerJson` asigna `error.statusCode = 413`, devolviendo `413 Payload Too Large`.
- `{ "codigo": "AB" }`: tiene menos de 3 caracteres, por lo que `crearEntrega` lanza `ReglaDeNegocioError` y el adaptador HTTP lo traduce a `422 Unprocessable Entity`.

</details>

**Respuesta esperada:** `400` para JSON inválido, `413` si supera `16_384` bytes y `422` para `codigo` con menos de 3 caracteres (`ReglaDeNegocioError`).

</details>

### Tema 2: Posiciones espaciales y Socket.IO con orden recuperable · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Validar coordenadas geográficas, precisión y ventana temporal en la frontera de Socket.IO antes de persistir o emitir posiciones.
- Autenticar conexiones con comparación segura en tiempo constante (`timingSafeEqual`) y autorizar cada jornada por identidad (`driverId === identity.subject`).
- Implementar secuencias monotónicas y recuperación de eventos perdidos (`recover` con detección de `resetRequired`) tras desconexiones.

> **Problema real:** Un repartidor pierde señal móvil en un túnel mientras transmite su ubicación por WebSocket; sin validación estricta, autorización de sala ni secuencias recuperables, un cliente puede inyectar coordenadas inválidas, suscribirse a jornadas ajenas o perder posiciones intermedias sin enterarse.

> **Modelo mental:** Un stream en tiempo real con Socket.IO requiere validar coordenadas y autorizar la sala en frontera, asignar un **número secuencial monotónico persistido en BD** y permitir recuperar eventos perdidos al reconectar desde la última secuencia vista.

#### CÓMO FUNCIONA
- Valida latitud/longitud antes de guardar geometrías (`ST_MakePoint` PostGIS), autoriza pertenencia a cada sala en handshake/join, y respalda cada mensaje emitido con secuencia recuperable en caso de desconexión móvil.

#### Glosario del tema

- **Secuencia monotónica recuperable**
  - **Definición técnica:** Contador entero estrictamente creciente por jornada (`++jornada.sequence`) asignado por el servidor a cada evento persistido, que permite al cliente pedir exactamente los eventos con `sequence > lastSequence`.
  - **En palabras sencillas:** Numerar cada posición 1, 2, 3... para que si el móvil se desconecta en el 5, al volver pueda pedir todo lo que pasó desde el 6 en adelante.
  - **Ejemplo:** `store.recover(identity, "journey-1", lastSequence)` devuelve `{ resetRequired, events, snapshot, latestSequence }`.
  - **Error típico:** Confiar en el reloj del dispositivo móvil para ordenar posiciones en vez de una secuencia generada por el servidor.

- **Comparación en tiempo constante (`timingSafeEqual`)**
  - **Definición técnica:** Función de `node:crypto` que compara dos `Buffer` de igual longitud tardando el mismo tiempo independientemente de en qué byte difieran, mitigando ataques de canal lateral por tiempo (*timing attacks*).
  - **En palabras sencillas:** Comparar secretos sin dar pistas por el tiempo que tardó en fallar la comparación.
  - **Ejemplo:** `actual.length === esperado.length && timingSafeEqual(actual, esperado)`.
  - **Error típico:** Usar `===` para comparar tokens secretos estáticos o llamar a `timingSafeEqual` sin verificar antes que ambos buffers tienen la misma longitud (lo que lanza `RangeError`).

- **Orden `(longitud, latitud)` en PostGIS (`ST_MakePoint`)**
  - **Definición técnica:** Convención geoespacial `(X, Y)` donde `ST_MakePoint(lng, lat)` recibe primero la longitud (`-180..180`) y luego la latitud (`-90..90`) con SRID `4326` (WGS 84).
  - **En palabras sencillas:** En PostGIS siempre va primero la longitud y después la latitud, al revés de como solemos decir "lat, lng".
  - **Ejemplo:** `ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography` pasando `[lng, lat]`.
  - **Error típico:** Invertir `lat` y `lng` en `ST_MakePoint`, ubicando entregas en medio del océano o provocando errores de rango en PostGIS.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```sql
ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography
```

```text
validar → autenticar → autorizar jornada → persistir + secuencia → emitir
reconectar → unir a sala autorizada → recuperar desde secuencia
                              └─ hueco fuera de retención → instantánea/reset
```

```bash
mkdir ejemplo-posiciones-recuperables
cd ejemplo-posiciones-recuperables
npm init -y
npm pkg set type=module scripts.test="node --test"
npm install socket.io socket.io-client
mkdir src test
```

```js
const RETENCION = 20;

export function crearAlmacenPosiciones() {
  const jornadas = new Map([
    ["journey-1", { driverId: "driver-1", sequence: 0, events: [] }],
  ]);

  function autorizar(identity, journeyId) {
    const jornada = jornadas.get(journeyId);
    if (!jornada) throw new Error("Jornada no encontrada");
    if (jornada.driverId !== identity.subject) throw new Error("Jornada ajena");
    return jornada;
  }

  return {
    append(identity, journeyId, entrada) {
      const jornada = autorizar(identity, journeyId);
      const evento = {
        journeyId,
        sequence: ++jornada.sequence,
        ...entrada,
      };
      jornada.events.push(evento);
      if (jornada.events.length > RETENCION) jornada.events.shift();
      return structuredClone(evento);
    },

    recover(identity, journeyId, lastSequence) {
      const jornada = autorizar(identity, journeyId);
      if (!Number.isInteger(lastSequence) || lastSequence < 0
        || lastSequence > jornada.sequence) {
        throw new Error("lastSequence fuera de rango");
      }

      const oldest = jornada.events[0]?.sequence ?? jornada.sequence;
      const resetRequired = lastSequence < oldest - 1;
      return {
        resetRequired,
        events: resetRequired
          ? []
          : jornada.events.filter((evento) => evento.sequence > lastSequence),
        snapshot: resetRequired ? jornada.events.at(-1) ?? null : null,
        latestSequence: jornada.sequence,
      };
    },
  };
}
```

```js
import { createServer } from "node:http";
import { timingSafeEqual } from "node:crypto";
import { Server } from "socket.io";
import { crearAlmacenPosiciones } from "./store.js";

const token = process.env.LAB_TOKEN ?? "";
const clientOrigin = process.env.CLIENT_ORIGIN ?? "http://127.0.0.1:5173";
if (Buffer.byteLength(token) < 32) {
  throw new Error("Define LAB_TOKEN con al menos 32 bytes");
}
new URL(clientOrigin);

const httpServer = createServer();
const io = new Server(httpServer, {
  cors: { origin: clientOrigin, methods: ["GET", "POST"] },
  maxHttpBufferSize: 16_000,
});
const store = crearAlmacenPosiciones();

function mismoSecreto(recibido) {
  const actual = Buffer.from(recibido ?? "");
  const esperado = Buffer.from(token);
  return actual.length === esperado.length && timingSafeEqual(actual, esperado);
}

function validarPosicion(p) {
  if (!p || typeof p !== "object" || Array.isArray(p)) return "Cuerpo inválido";
  if (!Number.isFinite(p.lat) || p.lat < -90 || p.lat > 90) return "Latitud inválida";
  if (!Number.isFinite(p.lng) || p.lng < -180 || p.lng > 180) return "Longitud inválida";
  if (!Number.isFinite(p.accuracyMeters) || p.accuracyMeters < 0
    || p.accuracyMeters > 5_000) return "Precisión inválida";

  const capturedAt = Date.parse(p.capturedAt);
  if (!Number.isFinite(capturedAt)) return "capturedAt inválido";
  const ahora = Date.now();
  if (capturedAt < ahora - 24 * 60 * 60 * 1000
    || capturedAt > ahora + 5 * 60 * 1000) return "Muestra fuera de ventana";
  return null;
}

io.use((socket, next) => {
  if (!mismoSecreto(socket.handshake.auth.token)) {
    return next(new Error("No autenticado"));
  }
  socket.data.identity = { subject: "driver-1" };
  next();
});

io.on("connection", (socket) => {
  let ventanaInicio = Date.now();
  let mensajes = 0;

  function admitirFrecuencia() {
    const ahora = Date.now();
    if (ahora - ventanaInicio >= 10_000) {
      ventanaInicio = ahora;
      mensajes = 0;
    }
    mensajes += 1;
    return mensajes <= 20;
  }

  socket.on("journey:subscribe", async (mensaje, acknowledge) => {
    const responder = typeof acknowledge === "function" ? acknowledge : () => {};
    try {
      await socket.join(`journey:${mensaje?.journeyId}`);
      const recuperacion = store.recover(
        socket.data.identity,
        mensaje?.journeyId,
        mensaje?.lastSequence,
      );
      responder({ ok: true, ...recuperacion });
    } catch (error) {
      responder({ ok: false, error: error.message });
    }
  });

  socket.on("journey:position", (mensaje, acknowledge) => {
    const responder = typeof acknowledge === "function" ? acknowledge : () => {};
    if (!admitirFrecuencia()) return responder({ ok: false, error: "Límite de frecuencia" });

    const invalido = validarPosicion(mensaje?.position);
    if (invalido) return responder({ ok: false, error: invalido });

    try {
      const evento = store.append(socket.data.identity, mensaje?.journeyId, {
        lat: mensaje.position.lat,
        lng: mensaje.position.lng,
        accuracyMeters: mensaje.position.accuracyMeters,
        capturedAt: new Date(mensaje.position.capturedAt).toISOString(),
      });
      io.to(`journey:${evento.journeyId}`).emit("journey:position", evento);
      responder({ ok: true, sequence: evento.sequence });
    } catch (error) {
      responder({ ok: false, error: error.message });
    }
  });
});

httpServer.listen(3000, "127.0.0.1", () => {
  console.log("Canal local en http://127.0.0.1:3000");
});
```

```js
import { io } from "socket.io-client";

const token = process.env.LAB_TOKEN ?? "";
const lastSequence = Number(process.argv[2] ?? 0);
const socket = io("http://127.0.0.1:3000", {
  auth: { token },
  reconnection: false,
});

socket.on("journey:position", (evento) => {
  console.log("evento", evento.sequence, evento.lat, evento.lng);
});

socket.on("connect", () => {
  socket.emit(
    "journey:subscribe",
    { journeyId: "journey-1", lastSequence },
    (recuperacion) => {
      console.log("recuperación", recuperacion);
      if (!recuperacion.ok) return socket.close();

      socket.emit(
        "journey:position",
        {
          journeyId: "journey-1",
          position: {
            lat: 40.4168,
            lng: -3.7038,
            accuracyMeters: 12,
            capturedAt: new Date().toISOString(),
          },
        },
        (respuesta) => {
          console.log("publicación", respuesta);
          socket.close();
        },
      );
    },
  );
});

socket.on("connect_error", (error) => {
  console.error(error.message);
  process.exitCode = 1;
});
```

> **Trampa común:** Unir al cliente a la sala (`await socket.join(...)`) antes de autorizar que `journeyId` pertenece a `socket.data.identity`. Si la autorización falla después de `join`, el socket ya quedó suscrito a la sala y recibirá emisiones futuras de otro repartidor; valida y autoriza siempre antes de unir el socket a la sala.

#### Ejercicio verificable 2
Con `RETENCION = 20`, supón que se han publicado 25 posiciones (`sequence` del 1 al 25, por lo que `events` conserva del 6 al 25). ¿Qué devuelve `store.recover(identity, "journey-1", 2)` en `resetRequired`, `events` y `snapshot`?

<details>
<summary>Ver solución comentada</summary>

El evento más antiguo retenido es `oldest = 6`. Como `lastSequence (2) < oldest - 1 (5)`, faltan eventos que ya salieron de la ventana de retención. Por eso `recover` devuelve `resetRequired: true`, `events: []`, `snapshot` igual al último evento (`sequence: 25`) y `latestSequence: 25`, indicando al cliente que debe resincronizar su estado desde la instantánea.

</details>

**Respuesta esperada:** `resetRequired: true`, `events: []` y `snapshot` con el evento `sequence: 25` (porque las secuencias 3 a 5 ya salieron de la ventana de retención).

</details>

### Tema 3: Archivos y notificaciones push sin convertirlos en autorización · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Validar archivos binarios en servidor comprobando tamaño máximo, *magic bytes* (`89504e470d0a1a0a`), dimensiones e integridad real con `pngjs` antes de escribir a disco.
- Aplicar un flujo de cuarentena (`QUARANTINED` -> escaneo interno -> `AVAILABLE`/`REJECTED`) con nombres UUID aleatorios y permisos `0o600`.
- Desacoplar las notificaciones push de la fuente de verdad y de la autorización, asegurando que la entrega se confirme aunque falle el proveedor push.

> **Problema real:** Confiar en el header `Content-Type: image/png` o en el nombre de archivo enviado por el cliente permite subir payloads HTML/SVG maliciosos o explotar *path traversal*, mientras que asumir que una notificación push autoriza o confirma el estado de la entrega corrompe el dominio cuando el proveedor externo falla.

> **Modelo mental:** Subir evidencias de usuario pasa siempre por **validación binaria real** (magic bytes y dimensiones, jamás confiar solo en `Content-Type` ni extensión), cuarentena previa al escaneo y **reautorización por propietario (`identity.subject`)** en cada operación; los push son meros avisos no autoritativos.

#### CÓMO FUNCIONA
- Comprueba tamaño máximo antes de tocar disco, verifica firma binaria real (ej. cabecera PNG), guarda en área aislada (`QUARANTINED`) con UUID aleatorio sin nombre cliente y exige estado `AVAILABLE` + control de ownership al consultar o confirmar.

#### Glosario del tema

- **Magic bytes (Firma binaria)**
  - **Definición técnica:** Secuencia fija de bytes iniciales de un formato de archivo (para PNG: `89 50 4E 47 0D 0A 1A 0A`) que permite verificar el contenido real independientemente de la extensión o cabecera HTTP declarada.
  - **En palabras sencillas:** La huella dactilar al inicio del archivo que demuestra si realmente es un PNG y no un script disfrazado.
  - **Ejemplo:** `buffer.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a"`.
  - **Error típico:** Validar únicamente `file.originalname.endsWith(".png")` o `req.headers["content-type"] === "image/png"`, ambos trivialmente falsificables por el cliente.

- **Cuarentena de archivos (`QUARANTINED` -> `AVAILABLE`)**
  - **Definición técnica:** Máquina de estados de almacenamiento donde todo archivo recién subido queda aislado y no utilizable hasta que un proceso interno de análisis lo aprueba como `AVAILABLE`.
  - **En palabras sencillas:** Guardar el archivo en una sala de espera cerrada con llave hasta comprobar que es seguro antes de usarlo en la entrega.
  - **Ejemplo:** `confirmarEntrega` exige que exista al menos un archivo con `status === "AVAILABLE"` y rechaza si sigue en `QUARANTINED`.
  - **Error típico:** Exponer `ejecutarEscaneo` como un endpoint público o guardar el archivo en una carpeta servida estáticamente antes de validarlo y escanearlo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```bash
mkdir ejemplo-evidencia-push
cd ejemplo-evidencia-push
npm init -y
npm pkg set type=module scripts.test="node --test"
npm install pngjs
mkdir src test quarantine
```

```js
import { createHash, randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { PNG } from "pngjs";

const MAX_BYTES = 1_000_000;
const MAX_DIMENSION = 4096;
const FIRMA_PNG = "89504e470d0a1a0a";

function validarPng(buffer, tipoDeclarado) {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0 || buffer.length > MAX_BYTES) {
    throw new Error("Archivo vacío o mayor que el límite");
  }
  if (tipoDeclarado !== "image/png") throw new Error("Solo se admite image/png");
  if (buffer.length < 24 || buffer.subarray(0, 8).toString("hex") !== FIRMA_PNG) {
    throw new Error("El contenido no tiene firma PNG");
  }

  const width = buffer.readUInt32BE(16);
  const height = buffer.readUInt32BE(20);
  if (width < 1 || height < 1 || width > MAX_DIMENSION || height > MAX_DIMENSION) {
    throw new Error("Dimensiones no permitidas");
  }

  const imagen = PNG.sync.read(buffer);
  if (imagen.width !== width || imagen.height !== height) {
    throw new Error("PNG inconsistente");
  }
}

export function crearServicioEvidencias({ root, scanner, notifier }) {
  const entregas = new Map([
    ["delivery-1", {
      id: "delivery-1",
      driverId: "driver-1",
      installationId: "installation-1",
      estado: "pendiente",
    }],
  ]);
  const archivos = new Map();

  function autorizar(identity, deliveryId) {
    const entrega = entregas.get(deliveryId);
    if (!entrega) throw new Error("Entrega no encontrada");
    if (entrega.driverId !== identity.subject) throw new Error("Entrega ajena");
    return entrega;
  }

  async function subirEvidencia({ identity, deliveryId, buffer, tipoDeclarado }) {
    autorizar(identity, deliveryId);
    validarPng(buffer, tipoDeclarado);

    const key = `${randomUUID()}.png`;
    const destino = path.join(root, key);
    await mkdir(root, { recursive: true });
    await writeFile(destino, buffer, { flag: "wx", mode: 0o600 });

    const metadata = {
      id: randomUUID(),
      key,
      deliveryId,
      ownerId: identity.subject,
      sha256: createHash("sha256").update(buffer).digest("hex"),
      bytes: buffer.length,
      status: "QUARANTINED",
    };
    archivos.set(metadata.id, metadata);
    return { ...metadata };
  }

  // Solo un trabajador interno debe invocar esta operación; no se expone como ruta.
  async function ejecutarEscaneo(fileId) {
    const archivo = archivos.get(fileId);
    if (!archivo || archivo.status !== "QUARANTINED") throw new Error("No analizable");
    const resultado = await scanner.scan(path.join(root, archivo.key));
    archivo.status = resultado.clean === true ? "AVAILABLE" : "REJECTED";
    return { ...archivo };
  }

  async function confirmarEntrega({ identity, deliveryId }) {
    const entrega = autorizar(identity, deliveryId);
    const disponible = [...archivos.values()].some((archivo) =>
      archivo.deliveryId === deliveryId && archivo.status === "AVAILABLE");
    if (!disponible) throw new Error("Falta evidencia disponible");

    entrega.estado = "confirmada";
    try {
      await notifier.send({
        installationId: entrega.installationId,
        data: { type: "delivery.updated", deliveryId },
      });
      return { estado: entrega.estado, notificacion: "enviada" };
    } catch {
      return { estado: entrega.estado, notificacion: "pendiente" };
    }
  }

  function consultarEntrega(identity, deliveryId) {
    const entrega = autorizar(identity, deliveryId);
    return { id: entrega.id, estado: entrega.estado };
  }

  return { subirEvidencia, ejecutarEscaneo, confirmarEntrega, consultarEntrega };
}
```

```js
import path from "node:path";
import { crearServicioEvidencias } from "./evidence.js";

const pngUnPixel = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
  "base64",
);

const servicio = crearServicioEvidencias({
  root: path.resolve("quarantine"),
  scanner: { async scan() { return { clean: true }; } },
  notifier: { async send() { throw new Error("Proveedor no disponible"); } },
});
const identity = { subject: "driver-1" };

const archivo = await servicio.subirEvidencia({
  identity,
  deliveryId: "delivery-1",
  buffer: pngUnPixel,
  tipoDeclarado: "image/png",
});
console.log("alta", { key: archivo.key, status: archivo.status });

await servicio.ejecutarEscaneo(archivo.id);
console.log("escaneo de laboratorio completado; no equivale a antivirus real");
console.log(await servicio.confirmarEntrega({ identity, deliveryId: "delivery-1" }));
console.log(servicio.consultarEntrega(identity, "delivery-1"));
```

```js
import assert from "node:assert/strict";
import { mkdtemp, readdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { crearServicioEvidencias } from "../src/evidence.js";

const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
  "base64",
);

async function preparar(overrides = {}) {
  const root = await mkdtemp(path.join(tmpdir(), "evidencia-"));
  const servicio = crearServicioEvidencias({
    root,
    scanner: { async scan() { return { clean: true }; } },
    notifier: { async send() { throw new Error("Push caído"); } },
    ...overrides,
  });
  return { root, servicio };
}

test("genera la clave, cuarentena y confirma aunque el push falle", async () => {
  const { root, servicio } = await preparar();
  const identity = { subject: "driver-1" };
  const archivo = await servicio.subirEvidencia({
    identity,
    deliveryId: "delivery-1",
    buffer: png,
    tipoDeclarado: "image/png",
  });
  assert.match(archivo.key, /^[0-9a-f-]+\.png$/);
  assert.equal(archivo.status, "QUARANTINED");
  assert.deepEqual(await readdir(root), [archivo.key]);

  await servicio.ejecutarEscaneo(archivo.id);
  assert.deepEqual(
    await servicio.confirmarEntrega({ identity, deliveryId: "delivery-1" }),
    { estado: "confirmada", notificacion: "pendiente" },
  );
  assert.equal(servicio.consultarEntrega(identity, "delivery-1").estado, "confirmada");
});

test("rechaza contenido que solo declara ser PNG", async () => {
  const { servicio } = await preparar();
  await assert.rejects(servicio.subirEvidencia({
    identity: { subject: "driver-1" },
    deliveryId: "delivery-1",
    buffer: Buffer.from("<script>no soy png</script>"),
    tipoDeclarado: "image/png",
  }), /firma PNG/);
});

test("rechaza un archivo mayor al límite antes de escribir", async () => {
  const { root, servicio } = await preparar();
  await assert.rejects(servicio.subirEvidencia({
    identity: { subject: "driver-1" },
    deliveryId: "delivery-1",
    buffer: Buffer.alloc(1_000_001),
    tipoDeclarado: "image/png",
  }), /límite/);
  assert.deepEqual(await readdir(root), []);
});

test("otro repartidor no puede adjuntar ni consultar la entrega", async () => {
  const { servicio } = await preparar();
  const identity = { subject: "driver-2" };
  await assert.rejects(servicio.subirEvidencia({
    identity,
    deliveryId: "delivery-1",
    buffer: png,
    tipoDeclarado: "image/png",
  }), /Entrega ajena/);
  assert.throws(() => servicio.consultarEntrega(identity, "delivery-1"), /Entrega ajena/);
});
```

```bash
npm test
node src/demo.js
```

> **Trampa común:** Usar `path.join(root, nombreEnviadoPorCliente)` para guardar evidencias. Un nombre como `../../etc/cron.d/pwn` permite escapar del directorio de cuarentena (*path traversal*); genera siempre una clave aleatoria del lado del servidor (`${randomUUID()}.png`) y escribe con `{ flag: "wx", mode: 0o600 }`.

#### Ejercicio verificable 3
En `crearServicioEvidencias`, ¿por qué el test `"genera la clave, cuarentena y confirma aunque el push falle"` pasa con `{ estado: "confirmada", notificacion: "pendiente" }` cuando `notifier.send()` lanza `"Push caído"`, y qué ocurre si intentas confirmar antes de llamar a `ejecutarEscaneo`?

<details>
<summary>Ver solución comentada</summary>

El push es un aviso secundario no autoritativo: `confirmarEntrega` persiste `entrega.estado = "confirmada"` y envuelve `notifier.send()` en un `try/catch` para devolver `notificacion: "pendiente"` sin revertir el estado de dominio. Si intentas confirmar antes de `ejecutarEscaneo`, el archivo sigue en estado `"QUARANTINED"` y `confirmarEntrega` lanza `Error("Falta evidencia disponible")`.

</details>

**Respuesta esperada:** La entrega se confirma independientemente del fallo del push (devolviendo `notificacion: "pendiente"`), mientras que confirmar antes del escaneo falla con `Error("Falta evidencia disponible")` porque el archivo sigue en `QUARANTINED`.

</details>

### Tema 4: Uniendo cada módulo del track · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Integrar configuración validada, Express endurecido, correlación con Pino, autenticación JWT (`jose`) con refresh tokens persistidos en Prisma/PostgreSQL y apagado ordenado en una sola aplicación coherente.
- Verificar el ciclo completo de autenticación (`login` -> `refresh` -> rutas protegidas por propietario) aislando `access` y `refresh` tokens por reclamo `type` y revocación en BD.
- Comprobar salud real contra PostgreSQL (`SELECT 1`) y desconexión limpia de Prisma al recibir `SIGTERM`/`SIGINT`.

> **Problema real:** Un proyecto tiene piezas buenas por separado (auth, ORM, logs, tests), pero al unirlas aparecen grietas de integración: un `refreshToken` se acepta en rutas protegidas como si fuera `accessToken`, los logs pierden el `correlationId` en errores 500 o el servidor se cierra sin desconectar el pool de Prisma.

> **Modelo mental:** La integración del proyecto combina pruebas HTTP Supertest/node:test, correlación end-to-end por `correlationId`, verificación JWT con `jose`, logging JSON redactado con **Pino**, consultas parametrizadas vía Prisma/PostgreSQL y apagado ordenado al recibir `SIGTERM`/`SIGINT`.

#### CÓMO FUNCIONA
- Conecta los pilares aprendidos en un pipeline único trazable: frontera validada -> JWT verificado -> caso de uso desacoplado -> PostgreSQL migrado -> logs Pino correlacionados -> graceful shutdown completo.

#### Glosario del tema

- **Separación de tipos de JWT (`type: "access"` vs `type: "refresh"`)**
  - **Definición técnica:** Validación explícita del claim `type` junto a `issuer`, `audience` y `algorithms: ["HS256"]` en `jwtVerify` para impedir que un refresh token de larga duración (7 días) sea aceptado como token de acceso (15 min) o viceversa.
  - **En palabras sencillas:** Etiquetar claramente cuál es el pase corto de entrada y cuál es el boleto de renovación para que nadie pueda usar uno en lugar del otro.
  - **Ejemplo:** `if (payload.type !== "access" || !payload.sub) throw new Error("Tipo inválido");`.
  - **Error típico:** Firmar ambos tokens con el mismo secreto sin comprobar `payload.type`, permitiendo usar un `refreshToken` directamente en `Authorization: Bearer ...`.

- **Logger hijo por petición (`logger.child({ correlationId })`)**
  - **Definición técnica:** Instancia ligera derivada del logger Pino raíz que adjunta automáticamente `correlationId` a todos los eventos emitidos durante el ciclo de vida de esa solicitud, incluido el manejador de errores `500`.
  - **En palabras sencillas:** Un sub-logger que recuerda automáticamente el ID de la petición en cada línea que escribe.
  - **Ejemplo:** `req.log = logger.child({ correlationId: req.id });` y luego `req.log.error({ error: error.message }, "request fallida")`.
  - **Error típico:** Responder `500` con `error.stack` al cliente en lugar de devolver un mensaje genérico con `correlationId` para cruzarlo en los logs internos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```text
Supertest → Express + correlación → JWT → Prisma → PostgreSQL efímero
                              └── Pino: request, resultado y correlationId
```

```bash
mkdir ejemplo-integracion-track
cd ejemplo-integracion-track
npm init -y
npm pkg set type=module scripts.start="node src/server.js" scripts.test="node --test --test-concurrency=1"
npm install express jose pino bcrypt @prisma/client
npm install --save-dev prisma supertest testcontainers
mkdir -p prisma src test
```

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id            String         @id @default(uuid())
  email         String         @unique
  passwordHash  String
  deliveries    Delivery[]
  refreshTokens RefreshToken[]
}

model Delivery {
  id        String   @id @default(uuid())
  title     String
  userId    String
  user      User     @relation(fields: [userId], references: [id])
  createdAt DateTime @default(now())
}

model RefreshToken {
  id        String    @id
  userId    String
  user      User      @relation(fields: [userId], references: [id])
  expiresAt DateTime
  revokedAt DateTime?
}
```

```js
export function cargarConfiguracion() {
  const databaseUrl = process.env.DATABASE_URL ?? "";
  const jwtSecret = process.env.JWT_SECRET ?? "";
  const port = Number(process.env.PORT ?? 3000);

  if (!databaseUrl.startsWith("postgresql://")) {
    throw new Error("DATABASE_URL debe ser una URL PostgreSQL");
  }
  if (Buffer.byteLength(jwtSecret) < 32) {
    throw new Error("JWT_SECRET debe contener al menos 32 bytes");
  }
  if (!Number.isInteger(port) || port < 1 || port > 65_535) {
    throw new Error("PORT debe ser un entero entre 1 y 65535");
  }

  return Object.freeze({ databaseUrl, jwtSecret, port });
}
```

```js
import { randomUUID } from "node:crypto";
import express from "express";
import bcrypt from "bcrypt";
import { SignJWT, jwtVerify } from "jose";

const issuer = "integracion-track";
const audience = "entregas-api";

export function crearApp({ prisma, logger, jwtSecret }) {
  const app = express();
  const clave = new TextEncoder().encode(jwtSecret);
  app.disable("x-powered-by");
  app.use(express.json({ limit: "32kb" }));

  app.use((req, res, next) => {
    const propuesto = req.get("x-request-id");
    req.id = propuesto && propuesto.length <= 100 ? propuesto : randomUUID();
    req.log = logger.child({ correlationId: req.id });
    res.setHeader("x-request-id", req.id);
    res.on("finish", () => {
      req.log.info({ method: req.method, path: req.path, status: res.statusCode }, "request");
    });
    next();
  });

  async function firmarAccess(user) {
    return new SignJWT({ type: "access" })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject(user.id)
      .setIssuer(issuer)
      .setAudience(audience)
      .setIssuedAt()
      .setExpirationTime("15m")
      .sign(clave);
  }

  app.get("/health", async (_req, res, next) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      res.json({ ok: true });
    } catch (error) {
      next(error);
    }
  });

  app.post("/auth/login", async (req, res, next) => {
    try {
      const { email, password } = req.body ?? {};
      const user = await prisma.user.findUnique({ where: { email } });
      if (!user || !(await bcrypt.compare(password ?? "", user.passwordHash))) {
        return res.status(401).json({ error: "Credenciales inválidas" });
      }

      const jti = randomUUID();
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      await prisma.refreshToken.create({ data: { id: jti, userId: user.id, expiresAt } });

      const refreshToken = await new SignJWT({ type: "refresh" })
        .setProtectedHeader({ alg: "HS256" })
        .setSubject(user.id)
        .setJti(jti)
        .setIssuer(issuer)
        .setAudience(audience)
        .setIssuedAt()
        .setExpirationTime("7d")
        .sign(clave);

      res.json({ accessToken: await firmarAccess(user), refreshToken });
    } catch (error) {
      next(error);
    }
  });

  app.post("/auth/refresh", async (req, res, next) => {
    try {
      const token = req.body?.refreshToken ?? "";
      const { payload } = await jwtVerify(token, clave, {
        issuer,
        audience,
        algorithms: ["HS256"],
      });
      if (payload.type !== "refresh" || !payload.jti || !payload.sub) {
        return res.status(401).json({ error: "Refresh token inválido" });
      }

      const almacenado = await prisma.refreshToken.findUnique({
        where: { id: payload.jti },
        include: { user: true },
      });
      const vigente = almacenado
        && almacenado.userId === payload.sub
        && !almacenado.revokedAt
        && almacenado.expiresAt > new Date();
      if (!vigente) return res.status(401).json({ error: "Refresh revocado o expirado" });

      res.json({ accessToken: await firmarAccess(almacenado.user) });
    } catch {
      res.status(401).json({ error: "Refresh token inválido" });
    }
  });

  async function exigirAccess(req, res, next) {
    try {
      const header = req.headers.authorization ?? "";
      const token = header.startsWith("Bearer ") ? header.slice(7) : "";
      const { payload } = await jwtVerify(token, clave, {
        issuer,
        audience,
        algorithms: ["HS256"],
      });
      if (payload.type !== "access" || !payload.sub) throw new Error("Tipo inválido");
      req.user = { id: payload.sub };
      next();
    } catch {
      res.status(401).json({ error: "Access token inválido" });
    }
  }

  app.post("/deliveries", exigirAccess, async (req, res, next) => {
    try {
      const title = typeof req.body?.title === "string" ? req.body.title.trim() : "";
      if (title.length < 3 || title.length > 120) {
        return res.status(422).json({ error: "Título inválido" });
      }
      const delivery = await prisma.delivery.create({
        data: { title, userId: req.user.id },
      });
      res.status(201).json(delivery);
    } catch (error) {
      next(error);
    }
  });

  app.get("/deliveries", exigirAccess, async (req, res, next) => {
    try {
      const deliveries = await prisma.delivery.findMany({
        where: { userId: req.user.id },
        include: { user: { select: { id: true, email: true } } },
      });
      res.json(deliveries);
    } catch (error) {
      next(error);
    }
  });

  app.use((error, req, res, _next) => {
    req.log.error({ error: error.message }, "request fallida");
    res.status(500).json({ error: "Error interno", correlationId: req.id });
  });

  return app;
}
```

```js
import { PrismaClient } from "@prisma/client";
import pino from "pino";
import { cargarConfiguracion } from "./config.js";
import { crearApp } from "./app.js";

const config = cargarConfiguracion();
const prisma = new PrismaClient({ datasources: { db: { url: config.databaseUrl } } });
const logger = pino({ level: process.env.LOG_LEVEL ?? "info" });
const app = crearApp({ prisma, logger, jwtSecret: config.jwtSecret });
const server = app.listen(config.port, () => logger.info({ port: config.port }, "API lista"));

async function apagar() {
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}
process.on("SIGTERM", apagar);
process.on("SIGINT", apagar);
```

> **Trampa común:** En `GET /deliveries`, incluir `include: { user: true }` sin `select`. Eso devolvería `user.passwordHash` en la respuesta JSON de cada entrega; por eso el código restringe explícitamente `include: { user: { select: { id: true, email: true } } }`.

#### Ejercicio verificable 4
En `crearApp`, ¿qué dos comprobaciones adicionales realiza `POST /auth/refresh` después de verificar la firma JWT con `jwtVerify`, y por qué no basta solo con validar la firma del refresh token?

<details>
<summary>Ver solución comentada</summary>

Primero valida que `payload.type === "refresh"` y que existan `payload.jti` y `payload.sub`. Después consulta `prisma.refreshToken.findUnique({ where: { id: payload.jti } })` y comprueba que pertenece al mismo `userId`, que `revokedAt` es nulo y que `expiresAt > new Date()`. Sin esa verificación contra la base de datos sería imposible revocar sesiones robadas o cerradas antes de que expiren los 7 días del JWT.

</details>

**Respuesta esperada:** Verifica `payload.type === "refresh"` y consulta el registro `jti` en PostgreSQL comprobando dueño, ausencia de `revokedAt` y vigencia (`expiresAt > new Date()`), lo que permite revocación real de sesiones.

</details>

### Tema 5: Qué le falta a esta API para producción real · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Evaluar la preparación para producción (*production readiness*) mediante controles verificables con evidencia auditable en lugar de suposiciones.
- Implementar un validador automático (`evaluarReadiness`) que impida marcar controles como `"verificado"` o `"no aplica"` sin evidencia o justificación escrita.
- Identificar brechas críticas entre un laboratorio local y producción real (restore de backups, migraciones compatibles, rotación de secretos, carga y runbooks).

> **Problema real:** Un equipo despliega a producción porque "pasan los tests y `/health` da 200", pero el primer día descubre que nadie probó restaurar un backup, una migración bloqueó la tabla principal o rotar el `JWT_SECRET` exige reconstruir y tumbar el servicio.

> **Modelo mental:** Que un endpoint devuelva `200 OK` en localhost no equivale a estar listo para producción: hace falta **evidencia auditada** de autorización BOLA, límites de caudal, backups probados con restore, migraciones reversibles, rotación de secretos, alertas por SLO, carga medida y runbooks ensayados.

#### CÓMO FUNCIONA
- Evalúa el paso a producción con una matriz binaria objetiva: cada control marcado como cumplido exige evidencia real verificada antes de liberar tráfico usuario.

#### Glosario del tema

- **Production Readiness Review (PRR)**
  - **Definición técnica:** Revisión estructurada previa al lanzamiento que exige evidencia comprobable en seguridad, persistencia, observabilidad, capacidad y recuperación ante incidentes.
  - **En palabras sencillas:** La lista de verificación de cabina antes de despegar, donde cada casilla marcada necesita una prueba real detrás.
  - **Ejemplo:** `evaluarReadiness` rechaza `{ estado: "verificado", evidencia: "" }` lanzando `verificado exige evidencia`.
  - **Error típico:** Confundir "tenemos backups automáticos activados" con "probamos restaurar un backup en un entorno aislado y medimos el tiempo de recuperación".

- **Migración expandir-y-contraer (Expand-and-contract)**
  - **Definición técnica:** Estrategia de evolución de esquema en fases compatibles hacia atrás (añadir nueva columna, migrar código y datos, retirar columna vieja en un despliegue posterior) para evitar caídas durante rolling updates o rollbacks.
  - **En palabras sencillas:** Cambiar la base de datos en dos pasos seguros para que la versión vieja y la nueva de la API puedan convivir durante el despliegue.
  - **Ejemplo:** El control `"Migración reversible y compatible"` en `readiness.json`.
  - **Error típico:** Renombrar o borrar una columna en el mismo despliegue que sube el código nuevo, rompiendo las instancias anteriores antes de que terminen de drenar.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```bash
mkdir ejemplo-readiness-evidencia
cd ejemplo-readiness-evidencia
npm init -y
npm pkg set type=module
mkdir src
```

```json
[
  {
    "control": "Autorización por entrega",
    "estado": "pendiente",
    "evidencia": "",
    "responsable": "Backend",
    "siguienteAccion": "Probar acceso cruzado entre dos repartidores"
  },
  {
    "control": "Límites de cuerpo y frecuencia",
    "estado": "pendiente",
    "evidencia": "",
    "responsable": "Backend",
    "siguienteAccion": "Medir rechazo de cargas y ráfagas excesivas"
  },
  {
    "control": "Restauración de base de datos",
    "estado": "pendiente",
    "evidencia": "",
    "responsable": "Plataforma",
    "siguienteAccion": "Restaurar una copia en un entorno aislado"
  },
  {
    "control": "Migración reversible y compatible",
    "estado": "pendiente",
    "evidencia": "",
    "responsable": "Datos",
    "siguienteAccion": "Ensayar expansión, despliegue y contracción"
  },
  {
    "control": "Secretos y rotación",
    "estado": "pendiente",
    "evidencia": "",
    "responsable": "Seguridad",
    "siguienteAccion": "Rotar una credencial sin reconstruir la imagen"
  },
  {
    "control": "Alerta accionable",
    "estado": "pendiente",
    "evidencia": "",
    "responsable": "Operaciones",
    "siguienteAccion": "Provocar un fallo y registrar la alerta recibida"
  },
  {
    "control": "Capacidad bajo carga",
    "estado": "pendiente",
    "evidencia": "",
    "responsable": "Operaciones",
    "siguienteAccion": "Medir latencia y errores con una carga representativa"
  },
  {
    "control": "Rollback y runbook",
    "estado": "pendiente",
    "evidencia": "",
    "responsable": "Operaciones",
    "siguienteAccion": "Ensayar reversa y documentar la decisión"
  }
]
```

```js
import { readFile } from "node:fs/promises";

export function evaluarReadiness(controles) {
  if (!Array.isArray(controles) || controles.length === 0) {
    throw new Error("La evaluación necesita controles");
  }

  for (const item of controles) {
    for (const campo of ["control", "estado", "responsable", "siguienteAccion"]) {
      if (typeof item[campo] !== "string" || !item[campo].trim()) {
        throw new Error(`Campo obligatorio ausente: ${campo}`);
      }
    }
    if (!["verificado", "pendiente", "no aplica"].includes(item.estado)) {
      throw new Error(`Estado inválido en ${item.control}`);
    }
    if (item.estado === "verificado" && !item.evidencia?.trim()) {
      throw new Error(`${item.control}: verificado exige evidencia`);
    }
    if (item.estado === "no aplica" && !item.evidencia?.trim()) {
      throw new Error(`${item.control}: no aplica exige justificación`);
    }
  }

  const pendientes = controles.filter((item) => item.estado === "pendiente");
  return {
    listoParaProduccion: pendientes.length === 0,
    verificados: controles.filter((item) => item.estado === "verificado").length,
    pendientes: pendientes.map((item) => item.control),
  };
}

const archivo = new URL("../readiness.json", import.meta.url);
const controles = JSON.parse(await readFile(archivo, "utf8"));
console.log(JSON.stringify(evaluarReadiness(controles), null, 2));
```

```bash
node src/readiness.js
```

> **Trampa común:** Marcar todos los controles de `readiness.json` como `"no aplica"` para conseguir `listoParaProduccion: true` sin justificación real ni revisión externa. Un checklist solo aporta seguridad cuando la evidencia es verificable por otra persona (enlace a corrida de prueba, reporte de carga o bitácora de restore).

#### Ejercicio verificable 5
Al ejecutar `node src/readiness.js` con el `readiness.json` inicial, ¿qué devuelve `listoParaProduccion` y qué error exacto lanza `evaluarReadiness` si cambias el primer control a `"estado": "verificado"` dejando `"evidencia": ""`?

<details>
<summary>Ver solución comentada</summary>

Con el archivo inicial, los 8 controles están en `"pendiente"`, por lo que devuelve `listoParaProduccion: false`, `verificados: 0` y los 8 nombres en `pendientes`. Si cambias `"Autorización por entrega"` a `"verificado"` sin rellenar `"evidencia"`, la validación lanza `Error("Autorización por entrega: verificado exige evidencia")`.

</details>

**Respuesta esperada:** Inicialmente devuelve `listoParaProduccion: false` con 8 pendientes; marcar un control como `"verificado"` con `"evidencia": ""` lanza `Error("Autorización por entrega: verificado exige evidencia")`.

</details>

### Tema 6: Próximos pasos — microservicios, colas de mensajes y TypeScript · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Evaluar decisiones de evolución arquitectónica (monolito modular, cola interna, microservicio o TypeScript) usando restricciones medidas y evidencia en lugar de intuición.
- Documentar explícitamente condición, beneficio, costo, riesgo, evidencia y plan de reversa por cada opción considerada.
- Aplicar el script `evaluarDecision` para garantizar que ninguna propuesta arquitectónica omita sus trade-offs operativos.

> **Problema real:** Un equipo pequeño divide su API en cinco microservicios prematuramente o reescribe todo a TypeScript sin evidencia de necesidad, multiplicando el costo de despliegue, red, depuración y contratos distribuidos sin resolver el cuello de botella real.

> **Modelo mental:** Añade complejidad arquitectónica (extraer un servicio, migrar a colas asíncronas o adoptar TypeScript estricto) únicamente cuando tengas **restricción real medida** que el monolito bien estructurado ya no resuelve.

#### CÓMO FUNCIONA
- Usa criterios explícitos y medibles (latencia HTTP bloqueada por jobs de > 2 s, picos de tráfico o ritmos distintos de equipo) antes de saltar a sistemas distribuidos o colas adicionales.

#### Glosario del tema

- **ADR (Architecture Decision Record)**
  - **Definición técnica:** Documento breve y versionado que registra el problema, restricciones, opciones evaluadas, costos, riesgos, evidencia y estrategia de reversión de una decisión técnica relevante.
  - **En palabras sencillas:** La ficha que explica por qué tomamos una decisión de arquitectura hoy y cómo dar marcha atrás si nos equivocamos.
  - **Ejemplo:** `decision.json` validado por `evaluarDecision` exigiendo `condicion`, `beneficio`, `costo`, `riesgo`, `evidencia` y `reversa`.
  - **Error típico:** Comparar solo los beneficios de la tecnología nueva contra los defectos del sistema actual, omitiendo el costo operativo y la reversibilidad.

- **Monolito modular**
  - **Definición técnica:** Arquitectura desplegada como una sola unidad operativa pero estructurada internamente en módulos con límites y contratos explícitos, que permite extraer un servicio después solo si la escala o los equipos lo exigen.
  - **En palabras sencillas:** Un solo proyecto bien ordenado por módulos, fácil de desplegar y depurar, sin pagar el impuesto de la red entre servicios antes de tiempo.
  - **Ejemplo:** Desacoplar los informes mediante una cola dentro del mismo sistema desplegable antes de crear un microservicio independiente.
  - **Error típico:** Asumir que "monolito" equivale a código espagueti o que pasar a microservicios es una progresión obligatoria para todo proyecto.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```bash
mkdir ejemplo-decision-condicionada
cd ejemplo-decision-condicionada
npm init -y
npm pkg set type=module
mkdir src
```

```json
{
  "problema": "Los informes bloquean hasta 2 segundos una petición HTTP",
  "restricciones": [
    "Un equipo mantiene todo el sistema",
    "El usuario puede consultar el informe terminado después",
    "No hay necesidad medida de escalar el informe por separado"
  ],
  "opciones": [
    {
      "nombre": "Monolito modular",
      "condicion": "Mantener si el procesamiento dentro de la petición cumple el objetivo",
      "beneficio": "Una sola unidad de despliegue y depuración",
      "costo": "El trabajo comparte recursos con la API",
      "riesgo": "Acoplamiento si desaparecen los límites internos",
      "evidencia": "20 informes por minuto y sin despliegue independiente",
      "reversa": "No requiere migración"
    },
    {
      "nombre": "Cola dentro del mismo sistema desplegable",
      "condicion": "Considerar porque la respuesta no necesita esperar el informe",
      "beneficio": "Desacopla la petición del tiempo de procesamiento",
      "costo": "Requiere consumidor, idempotencia y monitorización de antigüedad",
      "riesgo": "Duplicados y estados parcialmente completados",
      "evidencia": "El informe puede consultarse después; falta medir la cola elegida",
      "reversa": "Conservar temporalmente el procesamiento síncrono detrás de una bandera"
    },
    {
      "nombre": "Microservicio de informes",
      "condicion": "Considerar solo si aparece propiedad o escalado independiente",
      "beneficio": "Despliegue y recursos independientes",
      "costo": "Red, contratos, observabilidad y operación adicionales",
      "riesgo": "Fallos parciales y datos distribuidos",
      "evidencia": "No existe todavía una restricción que lo justifique",
      "reversa": "Mantener el contrato interno para reintegrar el módulo"
    },
    {
      "nombre": "TypeScript en el módulo de informes",
      "condicion": "Considerar si los errores de contrato aumentan al crecer el módulo",
      "beneficio": "Contratos estáticos y refactorización asistida",
      "costo": "Compilación, tipos de dependencias y migración gradual",
      "riesgo": "Confiar en tipos sin validar entradas externas",
      "evidencia": "Medir primero defectos de contrato; no se presupone el beneficio",
      "reversa": "Adopción por archivos sin reescritura completa"
    }
  ]
}
```

```js
import { readFile } from "node:fs/promises";

const campos = ["condicion", "beneficio", "costo", "riesgo", "evidencia", "reversa"];

export function evaluarDecision(decision) {
  if (!decision.problema?.trim() || !Array.isArray(decision.restricciones)) {
    throw new Error("Define problema y restricciones antes de elegir");
  }
  if (!Array.isArray(decision.opciones) || decision.opciones.length < 2) {
    throw new Error("Compara al menos dos opciones");
  }

  for (const opcion of decision.opciones) {
    for (const campo of campos) {
      if (typeof opcion[campo] !== "string" || !opcion[campo].trim()) {
        throw new Error(`${opcion.nombre}: falta ${campo}`);
      }
    }
  }

  return {
    decision: "documentada; todavía requiere validar las condiciones con medidas",
    opcionesComparadas: decision.opciones.map((opcion) => opcion.nombre),
    progresionObligatoria: false,
  };
}

const archivo = new URL("../decision.json", import.meta.url);
console.log(evaluarDecision(JSON.parse(await readFile(archivo, "utf8"))));
```

```bash
node src/evaluar.js
```

> **Trampa común:** Adoptar TypeScript y eliminar las validaciones en tiempo de ejecución en los endpoints HTTP. Los tipos de TypeScript desaparecen al compilar a JavaScript; jamás validan el JSON o cabeceras que llegan por red desde clientes externos.

#### Ejercicio verificable 6
Según las restricciones declaradas en `decision.json` (un solo equipo, informes que bloquean 2 s pero pueden consultarse después, sin necesidad de escalado independiente), ¿qué opción encaja mejor con la evidencia actual y por qué `evaluarDecision` devuelve `progresionObligatoria: false`?

<details>
<summary>Ver solución comentada</summary>

La opción mejor alineada es **Cola dentro del mismo sistema desplegable**, porque desacopla el tiempo de 2 s de la petición HTTP sin introducir el costo de red, contratos y operación distribuida de un microservicio para un solo equipo. `progresionObligatoria: false` recuerda que evolucionar a microservicios o TypeScript no es un camino forzoso: depende de restricciones reales medidas y verificadas.

</details>

**Respuesta esperada:** Encaja "Cola dentro del mismo sistema desplegable" porque resuelve el bloqueo de 2 s sin el costo de un microservicio; `progresionObligatoria: false` enfatiza que solo se añade complejidad ante restricciones medidas.

</details>

### Proyecto 12: API operativa de entregas

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```bash
mkdir api-entregas-integrador
cd api-entregas-integrador
npm init -y
npm pkg set type=module scripts.start="node src/server.js" scripts.test="node --test --test-concurrency=1"
mkdir -p src/application src/domain src/http src/infrastructure prisma test quarantine
```

```bash
npm test
docker build -t api-entregas-integrador:local .
node src/server.js
```

</details>

> **Hacia dónde vamos:** Has completado todo el recorrido de **API operativa de entregas Tienda Aurora (aurora-node)** dentro de `~/labs/node/aurora-node`. Conserva este repositorio como evidencia verificable de tu dominio de cero a Master.
