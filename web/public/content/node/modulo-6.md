# Módulo 6: Autenticación y autorización

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Autenticación y autorización**, comprobando su comportamiento con pruebas reproducibles.

Los ejemplos son laboratorios locales. Las claves de firma y de sesión se leen de variables de entorno, sin valores de respaldo en el código; fuera del laboratorio, usa un mecanismo de gestión de secretos del entorno. No imprimas contraseñas, hashes, tokens ni cookies en logs reales.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Hashing de contraseñas**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Autenticación y autorización**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Node.js ejecuta JavaScript fuera del navegador sobre V8 y **libuv**, delegando I/O de red y disco de forma asíncrona no bloqueante. Su modelo brilla en aplicaciones intensivas en entrada/salida siempre que respetes el Event Loop, propagues errores en promesas/streams y gestiones correctamente la contrapresión (*backpressure*). En este módulo aplicas exactamente ese principio al trabajar con **Autenticación y autorización**.

**Ficha conceptual (las 5 preguntas clave para Autenticación y autorización):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Autenticación y autorización** dentro de `node`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Autenticación y autorización** en proyectos de node. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `node`. |
| **Por qué se aplica aquí** | Porque dominar **Autenticación y autorización** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Autenticación y autorización**. |


### Tema 1: Hashing de contraseñas · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Derivar hashes de contraseñas lentos y con sal única por usuario usando `scrypt` de `node:crypto` (o `bcrypt` / `argon2`).
- Explicar por qué funciones rápidas como SHA-256 sin sal son inseguras para almacenar contraseñas frente a ataques por fuerza bruta y *rainbow tables*.
- Comparar hashes en tiempo constante mediante `crypto.timingSafeEqual` para prevenir ataques de temporización (*timing attacks*).

**Problema real:** Tras una filtración de respaldos SQL, un atacante obtiene la tabla `usuarios`; si las contraseñas estaban en texto plano o con SHA-256 sin sal, puede descifrar millones de cuentas por segundo con GPUs y ver de inmediato qué usuarios comparten la misma contraseña.

**Modelo mental:** Una contraseña nunca se "cifra para descifrarla después": se transforma de forma irreversible con una función deliberadamente costosa en CPU/memoria (`scrypt`, `bcrypt`, `Argon2id`) más una sal aleatoria distinta por cada registro, de modo que al verificar solo vuelves a derivar con la misma sal y comparas las huellas en tiempo constante.

#### CÓMO FUNCIONA

`crearHash` genera 16 bytes aleatorios como `salt`, ejecuta `scrypt(password, salt, 64)` de forma asíncrona en `libuv` y almacena `${salt}:${claveHex}`. Al autenticar, `verificar` separa la `salt` almacenada, vuelve a derivar `scrypt(password, salt, 64)` y compara ambos buffers con `timingSafeEqual(actual, esperadoBuffer)`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```js
import bcrypt from "bcrypt";
const hash = await bcrypt.hash(contraseñaPlano, 10); // lento a propósito, con sal embebida
const esValida = await bcrypt.compare(contraseñaIngresada, hash); // verifica sin revertir
```

```bash
mkdir ejemplo-password-hash
cd ejemplo-password-hash
npm init -y
npm pkg set type=module
mkdir src
```

```js
import {
  randomBytes,
  scrypt as derivar,
  timingSafeEqual,
} from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(derivar);

export async function crearHash(password) {
  if (typeof password !== "string" || password.length < 12) {
    throw new Error("Usa al menos 12 caracteres");
  }
  const salt = randomBytes(16).toString("hex");
  const clave = await scrypt(password, salt, 64);
  return `${salt}:${clave.toString("hex")}`;
}

export async function verificar(password, registro) {
  const [salt, esperado] = registro.split(":");
  if (!salt || !esperado) return false;

  const esperadoBuffer = Buffer.from(esperado, "hex");
  const actual = await scrypt(password, salt, 64);

  return actual.length === esperadoBuffer.length
    && timingSafeEqual(actual, esperadoBuffer);
}

const password = "una-clave-larga-segura";
const registro = await crearHash(password);
const otroRegistro = await crearHash(password);

console.log({
  valida: await verificar(password, registro),
  invalida: await verificar("otra-clave-larga", registro),
  huellasDistintas: registro !== otroRegistro,
});
```

```bash
node src/password.js
```

> **Trampa común:** Usar `scryptSync` o `bcrypt.hashSync` dentro del endpoint `POST /login`; como el hashing es lento a propósito (50–150 ms), su versión síncrona congela el Event Loop y convierte el login en un vector trivial de denegación de servicio. Usa siempre las versiones asíncronas.

#### Ejercicio verificable 1

Al ejecutar `node src/password.js`, ¿por qué la propiedad `huellasDistintas: registro !== otroRegistro` imprime `true` si ambas llamadas `crearHash(password)` recibieron exactamente la misma contraseña `"una-clave-larga-segura"`?

<details>
<summary>Ver solución comentada</summary>

Porque cada invocación de `crearHash` genera una nueva sal aleatoria independiente con `randomBytes(16).toString("hex")`. Al combinar la misma contraseña con dos sales distintas, `scrypt` deriva dos claves completamente diferentes, impidiendo ataques con tablas precalculadas y ocultando si dos usuarios eligieron la misma clave.

</details>

**Respuesta esperada:** Porque `crearHash` genera una sal aleatoria nueva (`randomBytes(16)`) en cada llamada, haciendo que la huella derivada por `scrypt` sea única incluso para contraseñas idénticas.

</details>

### Tema 2: JWT — access y refresh tokens · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Firmar y verificar JSON Web Tokens (JWT) con `jose` exigiendo explícitamente algoritmo (`algorithms: ["HS256"]`), emisor (`issuer`), audiencia (`audience`) y expiración corta (`exp`).
- Explicar qué información es visible en el payload de un JWT (Base64URL sin cifrar) y por qué nunca debe contener secretos ni contraseñas.
- Diferenciar el rol de un *access token* de vida corta (5–15 min) frente a un *refresh token* revocable y rotado en el servidor.

**Problema real:** Un servicio emite JWT con expiración de 30 días, sin validar `alg`, `iss` ni `aud`, y guarda datos sensibles en el payload; cuando se roba un token o se desactiva un usuario, el atacante mantiene acceso durante un mes entero porque el servidor no puede revocar un JWT *stateless* sin rotación de refresh tokens.

**Modelo mental:** Un JWT firmado (JWS) es un pase de visitante plastificado con sello criptográfico: cualquiera puede leer lo que dice impreso (`header.payload`), nadie puede alterarlo sin romper la firma (`signature`), y debe caducar rápido (`5m`) para acotar el daño si se extravía.

#### CÓMO FUNCIONA

`SignJWT` construye los tres segmentos separados por puntos (`header.payload.signature`) con claims estándar (`sub`, `iss`, `aud`, `iat`, `exp`) y firma HMAC-SHA256 usando `JWT_SECRET` (mínimo 32 bytes). Al recibirlo, `jwtVerify` comprueba la firma, que el algoritmo esté dentro de la lista blanca `["HS256"]`, que `iss` y `aud` coincidan y que el token no haya expirado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-jwt
cd ejemplo-jwt
npm init -y
npm pkg set type=module
npm install jose
mkdir src
```

```js
import { SignJWT, jwtVerify } from "jose";

const secreto = new TextEncoder().encode(process.env.JWT_SECRET ?? "");
if (secreto.length < 32) {
  throw new Error("Define JWT_SECRET con al menos 32 bytes para este laboratorio");
}

const issuer = "rutaflow-lab";
const audience = "entregas-api";

const token = await new SignJWT({ role: "driver" })
  .setProtectedHeader({ alg: "HS256" })
  .setSubject("usuario-1")
  .setIssuer(issuer)
  .setAudience(audience)
  .setIssuedAt()
  .setExpirationTime("5m")
  .sign(secreto);

console.log("token emitido", token.split(".").length === 3);

const { payload } = await jwtVerify(token, secreto, {
  issuer,
  audience,
  algorithms: ["HS256"],
});

console.log({ subject: payload.sub, role: payload.role });
```

```bash
JWT_SECRET='clave-local-de-laboratorio-con-mas-de-32-bytes' node src/tokens.js
```

```powershell
$env:JWT_SECRET="clave-local-de-laboratorio-con-mas-de-32-bytes"; node src/tokens.js
```

> **Trampa común:** Usar `decodeJwt()` (solo decodifica Base64URL sin comprobar la firma) en lugar de `jwtVerify()`, o definir un respaldo fijo en el código como `process.env.JWT_SECRET ?? "secreto123"`, permitiendo a cualquiera forjar tokens de administrador.

#### Ejercicio verificable 2

En `src/tokens.js`, si modificas el `audience` dentro de `jwtVerify` a `"otro-servicio"` manteniendo el mismo `token` y el mismo `secreto`, ¿qué ocurre al ejecutar el script y qué vulnerabilidad evita esta comprobación?

<details>
<summary>Ver solución comentada</summary>

`jwtVerify` rechaza la promesa lanzando un error de validación de claim (`JWTClaimValidationFailed: unexpected "aud" claim value`). Esto impide que un token legítimo emitido por el mismo emisor para otro microservicio (por ejemplo, un servicio de facturación) pueda ser reutilizado indebidamente contra `entregas-api`.

</details>

**Respuesta esperada:** `jwtVerify` rechaza el token con un error de validación de claim `aud`, evitando que tokens emitidos para otros servicios sean aceptados en `entregas-api`.

</details>

### Tema 3: Middleware de autenticación y control de roles · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Encadenar middlewares de autenticación (`exigirToken` → `401`) y autorización por rol (`exigirRol` → `403`) en rutas Express.
- Implementar autorización a nivel de objeto (*object-level authorization*) comprobando propiedad del recurso (`entrega.driverId === req.user.sub`) para prevenir vulnerabilidades BOLA/IDOR.
- Separar claramente la identidad verificada (`401 Unauthorized`) de la falta de permisos sobre un recurso o acción (`403 Forbidden`).

**Problema real:** Un repartidor autenticado (`driver-2`) cambia el parámetro de la URL de `/deliveries/42` a `/deliveries/43` y accede a los datos de la entrega de `driver-1` porque la API solo verificaba que el JWT fuera válido, pero nunca comprobaba si el recurso pertenecía al usuario autenticado (OWASP API1: BOLA).

**Modelo mental:** La seguridad de una ruta pasa por tres filtros distintos en orden estricto: 1) **¿Quién eres?** (`exigirToken` → `401`), 2) **¿Tu rol permite esta operación?** (`exigirRol` → `403`) y 3) **¿Este registro concreto es tuyo o eres admin?** (`exigirAccesoEntrega` → `403`).

#### CÓMO FUNCIONA

`exigirToken` extrae el `Bearer` token de `req.headers.authorization`, lo valida con `jwtVerify` y adjunta `req.user = payload`. Luego, según la ruta, `exigirRol("admin")` comprueba `roles.includes(req.user.role)` para `/admin`, mientras `exigirAccesoEntrega` verifica que la entrega exista (`404`) y que el solicitante sea el propietario (`entrega.driverId === req.user.sub`) o `"admin"` (`403`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```js
app.delete("/tareas/:id", exigirToken, exigirRol("admin"), borrarTarea);
```

```bash
mkdir ejemplo-auth-middleware
cd ejemplo-auth-middleware
npm init -y
npm pkg set type=module
npm install express jose
mkdir src
```

```js
export const issuer = "rutaflow-lab";
export const audience = "entregas-api";
export const secreto = new TextEncoder().encode(process.env.JWT_SECRET ?? "");

if (secreto.length < 32) {
  throw new Error("Define JWT_SECRET con al menos 32 bytes para este laboratorio");
}
```

```js
import { SignJWT } from "jose";
import { audience, issuer, secreto } from "./config.js";

const identidades = {
  admin: { sub: "admin-1", role: "admin" },
  driver: { sub: "driver-1", role: "driver" },
  "driver-2": { sub: "driver-2", role: "driver" },
};

const identidad = identidades[process.argv[2] ?? "driver"];
if (!identidad) throw new Error("Usa admin, driver o driver-2");

const token = await new SignJWT({ role: identidad.role })
  .setProtectedHeader({ alg: "HS256" })
  .setSubject(identidad.sub)
  .setIssuer(issuer)
  .setAudience(audience)
  .setIssuedAt()
  .setExpirationTime("5m")
  .sign(secreto);

console.log(token);
```

```js
import express from "express";
import { jwtVerify } from "jose";
import { audience, issuer, secreto } from "./config.js";

const app = express();
const entregas = [
  { id: "42", driverId: "driver-1", estado: "en-ruta" },
];

async function exigirToken(req, res, next) {
  try {
    const header = req.headers.authorization ?? "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) return res.status(401).json({ error: "Falta Bearer token" });

    const { payload } = await jwtVerify(token, secreto, {
      issuer,
      audience,
      algorithms: ["HS256"],
    });
    req.user = payload;
    next();
  } catch {
    res.status(401).json({ error: "Token inválido o expirado" });
  }
}

function exigirRol(...roles) {
  return (req, res, next) => roles.includes(req.user.role)
    ? next()
    : res.status(403).json({ error: "Permiso insuficiente" });
}

function exigirAccesoEntrega(req, res, next) {
  const entrega = entregas.find((item) => item.id === req.params.id);
  if (!entrega) return res.status(404).json({ error: "Entrega no encontrada" });

  const esPropietario = entrega.driverId === req.user.sub;
  const esAdmin = req.user.role === "admin";
  if (!esPropietario && !esAdmin) {
    return res.status(403).json({ error: "Entrega ajena" });
  }

  req.entrega = entrega;
  next();
}

app.get("/admin", exigirToken, exigirRol("admin"), (_req, res) => {
  res.json({ ok: true });
});

app.get(
  "/deliveries/:id",
  exigirToken,
  exigirAccesoEntrega,
  (req, res) => res.json(req.entrega),
);

app.listen(3000, () => console.log("API en http://127.0.0.1:3000"));
```

```bash
JWT_SECRET='clave-local-de-laboratorio-con-mas-de-32-bytes' node src/server.js
```

**Trampa común:** Leer el `userId` o `role` desde `req.body` o `req.headers["x-user-id"]` en lugar del `req.user` verificado criptográficamente desde el JWT; cualquier cliente puede falsificar cabeceras o campos del body si no están firmados.

#### Ejercicio verificable 3

Si emites un token para `driver-2` y haces `GET /deliveries/42` con ese `Authorization: Bearer <token>`, ¿qué código HTTP y mensaje JSON devuelve `src/server.js`, y qué pasaría si hicieras la misma petición con el token de `admin`?

<details>
<summary>Ver solución comentada</summary>

Con el token de `driver-2`, `exigirToken` pasa (el token es válido), pero `exigirAccesoEntrega` encuentra que `entrega.driverId` (`"driver-1"`) no coincide con `req.user.sub` (`"driver-2"`) y `req.user.role` no es `"admin"`, devolviendo **`403 Forbidden`** con `{"error":"Entrega ajena"}`. Con el token de `admin`, `esAdmin` es `true`, así que devuelve **`200 OK`** con los datos de la entrega `42`.

</details>

**Respuesta esperada:** Para `driver-2` devuelve `403 Forbidden` con `{"error":"Entrega ajena"}`; para `admin` devuelve `200 OK` con el objeto de la entrega `42`.

</details>

### Tema 4: OAuth 2.0 y Passport.js · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Explicar el flujo *Authorization Code + PKCE* de OAuth 2.0 y diferenciar delegación de autorización (OAuth 2.0) de identidad federada (OpenID Connect).
- Generar parámetros criptográficos seguros (`code_verifier`, `code_challenge` con `S256` y `state`) usando `node:crypto`.
- Identificar qué ataques mitigan `PKCE` (interceptación del código de autorización) y `state` (CSRF en el callback de OAuth).

**Problema real:** Una aplicación implementa "Iniciar sesión con Google" sin parámetro `state` ni `PKCE`; un atacante engaña al navegador de la víctima para completar un callback con el código de autorización del atacante (*login CSRF*) o intercepta el código en la redirección para canjearlo por un token válido.

**Modelo mental:** En OAuth 2.0 tu backend nunca ve la contraseña de Google del usuario: redirige al proveedor con una huella pública (`code_challenge`) y un token anti-CSRF (`state`), recibe un código temporal de un solo uso y luego tu servidor canjea ese código presentando el secreto original (`code_verifier`) en el canal trasero.

#### CÓMO FUNCIONA

`src/pkce.js` genera un `verifier` aleatorio de 32 bytes en Base64URL, calcula su hash SHA-256 (`challenge`) y crea un `state` aleatorio independiente. En la URL de autorización solo viajan `code_challenge`, `code_challenge_method=S256` y `state`; el `verifier` y el `state` se guardan en sesión del servidor para validarlos al recibir el callback y canjear el código.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```text
Usuario → [Login con Google] → Google (autentica, pide autorización)
                                       │
Usuario ◄── redirige con código ───────┘
    │
Aplicación intercambia código por token
    │
Aplicación consulta solamente el alcance autorizado
```

```bash
mkdir ejemplo-oauth-pkce
cd ejemplo-oauth-pkce
npm init -y
npm pkg set type=module
mkdir src
```

```js
import { createHash, randomBytes } from "node:crypto";

const verifier = randomBytes(32).toString("base64url");
const challenge = createHash("sha256").update(verifier).digest("base64url");
const state = randomBytes(32).toString("base64url");

const url = new URL("https://provider.example/authorize");
url.searchParams.set("response_type", "code");
url.searchParams.set("code_challenge", challenge);
url.searchParams.set("code_challenge_method", "S256");
url.searchParams.set("state", state);

console.log({
  verifierGenerado: verifier.length > 0,
  stateGenerado: state.length > 0,
  url: url.toString(),
});
```

```bash
node src/pkce.js
```

**Trampa común:** Guardar el `code_verifier` o el `state` en una variable global del módulo en lugar de asociarlo a la sesión del usuario; con dos usuarios iniciando sesión al mismo tiempo, el segundo sobrescribiría el estado del primero y rompería el login.

#### Ejercicio verificable 4

Al inspeccionar la URL generada por `node src/pkce.js`, ¿por qué el `verifier` **no** aparece dentro de `url.toString()`, mientras que `code_challenge` y `state` sí forman parte de los query params?

<details>
<summary>Ver solución comentada</summary>

El `verifier` es el secreto temporal que debe permanecer privado en el cliente/servidor hasta el intercambio final del código en el endpoint `/token`. En la redirección del navegador solo se expone su hash SHA-256 (`code_challenge`); así, aunque alguien intercepte la URL y el `code`, no puede derivar el `verifier` original para canjearlo. El `state`, en cambio, sí viaja para que el proveedor lo devuelva intacto al callback y puedas verificarlo contra la sesión.

</details>

**Respuesta esperada:** Porque `verifier` es el secreto que solo se revela en el intercambio servidor-a-servidor de `/token`; la URL de autorización únicamente envía su hash SHA-256 (`code_challenge`) y el `state` anti-CSRF.

</details>

### Tema 5: Sesiones, cookies seguras y protección CSRF · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Configurar cookies de sesión seguras en `express-session` con `httpOnly`, `secure`, `sameSite: "lax"` y `saveUninitialized: false`.
- Regenerar el identificador de sesión al iniciar sesión (`req.session.regenerate`) para prevenir ataques de fijación de sesión (*session fixation*).
- Proteger endpoints mutables (`POST`/`PUT`/`DELETE`) frente a CSRF verificando un token aleatorio ligado a la sesión mediante `timingSafeEqual` y probar el flujo con `supertest.agent`.

**Problema real:** Una app web usa autenticación basada en cookies de sesión sin protección CSRF ni regeneración de ID al hacer login; un sitio malicioso abierto en otra pestaña envía un formulario oculto a `POST /deliveries/42/assign` y el navegador adjunta automáticamente la cookie `app.sid`, ejecutando acciones no autorizadas en nombre del operador.

**Modelo mental:** Las cookies `HttpOnly` protegen el ID de sesión contra JavaScript malicioso (XSS), pero el navegador las adjunta automáticamente en cada petición al dominio; el token CSRF en cabecera (`X-CSRF-Token`) aporta una prueba explícita que solo el frontend legítimo del mismo origen puede leer y enviar.

#### CÓMO FUNCIONA
```mermaid
sequenceDiagram
  participant B as Navegador
  participant A as API
  participant S as Almacén de sesiones
  B->>A: POST /sessions
  A->>S: Regenera sesión y crea token CSRF
  A-->>B: Set-Cookie HttpOnly + csrfToken en JSON
  B->>A: POST protegido + cookie + X-CSRF-Token
  A->>S: Valida sesión y token
  A-->>B: 204 o 403
```

1. **Creación de sesión y secreto anti-CSRF:** Tras `POST /sessions`, la API regenera el identificador de sesión en el almacén (evitando *session fixation*) y genera un `csrfToken` vinculado a ella; devuelve el ID de sesión en una cookie `HttpOnly` y el token CSRF en el JSON.
2. **Doble prueba en peticiones protegidas:** Cuando el navegador ejecuta un `POST` que modifica estado, envía la cookie automáticamente, pero solo el frontend legítimo del mismo origen pudo leer y adjuntar el encabezado `X-CSRF-Token`.
3. **Validación en servidor:** La API consulta el almacén para comprobar que la sesión existe y que el token del encabezado coincide con el asociado a esa sesión; si ambos cuadran responde `204`, y si un sitio malicioso intentó forzar la petición sin el encabezado responde `403`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-sesion-csrf
cd ejemplo-sesion-csrf
npm init -y
npm pkg set type=module
npm pkg set scripts.test="node --test"
npm install express express-session
npm install --save-dev supertest
mkdir src test
```

```js
import { randomBytes, timingSafeEqual } from "node:crypto";
import session from "express-session";

if (!process.env.SESSION_SECRET) {
  throw new Error("Define SESSION_SECRET antes de iniciar la aplicación");
}

export const sessionMiddleware = session({
  name: "app.sid",
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 30 * 60 * 1000,
  },
});

export function beginSession(req, userId) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((error) => {
      if (error) return reject(error);
      req.session.userId = userId;
      req.session.csrfToken = randomBytes(32).toString("hex");
      resolve(req.session.csrfToken);
    });
  });
}

export function requireSession(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ code: "SESSION_REQUIRED" });
  }
  next();
}

export function requireCsrf(req, res, next) {
  const received = req.get("x-csrf-token");
  const expected = req.session.csrfToken;
  if (!received || !expected) {
    return res.status(403).json({ code: "INVALID_CSRF_TOKEN" });
  }

  const receivedBuffer = Buffer.from(received);
  const expectedBuffer = Buffer.from(expected);
  const valid = receivedBuffer.length === expectedBuffer.length
    && timingSafeEqual(receivedBuffer, expectedBuffer);

  if (!valid) {
    return res.status(403).json({ code: "INVALID_CSRF_TOKEN" });
  }
  next();
}
```

```js
import express from "express";
import {
  beginSession,
  requireCsrf,
  requireSession,
  sessionMiddleware,
} from "./session.js";

export function crearApp() {
  const app = express();
  app.use(express.json());
  app.use(sessionMiddleware);

  app.post("/sessions", async (req, res, next) => {
    try {
      const csrfToken = await beginSession(req, "operador-1");
      res.json({ csrfToken });
    } catch (error) {
      next(error);
    }
  });

  app.post(
    "/deliveries/:id/assign",
    requireSession,
    requireCsrf,
    (_req, res) => res.status(204).end(),
  );

  app.post("/sessions/logout", requireSession, (req, res, next) => {
    req.session.destroy((error) => {
      if (error) return next(error);
      res.status(204).end();
    });
  });

  app.use((error, _req, res, _next) => {
    console.error("Error de sesión:", error.message);
    res.status(500).json({ error: "Error interno" });
  });

  return app;
}
```

```js
import { crearApp } from "./app.js";

const app = crearApp();
app.listen(3000, () => console.log("API en http://127.0.0.1:3000"));
```

```js
import assert from "node:assert/strict";
import test from "node:test";
import supertest from "supertest";

process.env.NODE_ENV = "test";
process.env.SESSION_SECRET = "secreto-local-de-pruebas-con-mas-de-32-bytes";

const { crearApp } = await import("../src/app.js");

test("la mutación exige sesión y token CSRF", async () => {
  const agent = supertest.agent(crearApp());

  const login = await agent.post("/sessions").expect(200);
  assert.equal(typeof login.body.csrfToken, "string");

  await agent.post("/deliveries/42/assign").expect(403);

  await agent
    .post("/deliveries/42/assign")
    .set("X-CSRF-Token", login.body.csrfToken)
    .expect(204);
});
```

**Trampa común:** Proteger únicamente `POST` con CSRF y olvidar exigir también `requireCsrf` en `PUT`, `PATCH` y `DELETE` (o permitir cambios de estado mediante `GET`), dejando rutas mutables vulnerables.

#### Ejercicio verificable 5

En el test de `supertest`, ¿por qué la segunda llamada `await agent.post("/deliveries/42/assign").expect(403)` devuelve `403` (y **no** `401`) a pesar de que no enviamos ninguna cabecera manual?

<details>
<summary>Ver solución comentada</summary>

Porque `supertest.agent(...)` conserva automáticamente la cookie `app.sid` recibida en `POST /sessions`, de modo que `requireSession` comprueba `req.session.userId` y deja pasar la petición. El rechazo ocurre en el siguiente middleware, **`requireCsrf`**, al faltar la cabecera `X-CSRF-Token`, devolviendo `403 Forbidden` con `{ code: "INVALID_CSRF_TOKEN" }`.

</details>

**Respuesta esperada:** Porque `supertest.agent` envía automáticamente la cookie de sesión (superando `requireSession`), pero falla en `requireCsrf` por omitir la cabecera `X-CSRF-Token`, lo que responde `403`.

</details>

### Tema 6: Flujo de login completo — de `/api/auth/login` a una ruta protegida · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Integrar de extremo a extremo verificación de contraseña con `bcrypt.compare`, emisión de JWT con `jose` y protección de endpoints con middleware `exigirToken`.
- Prevenir la enumeración de usuarios devolviendo el mismo error genérico (`401 Credenciales inválidas`) tanto si el correo no existe como si la contraseña no coincide.
- Proyectar explícitamente los campos devueltos en `/api/usuarios` para garantizar que los hashes de contraseñas jamás se filtren en las respuestas JSON.

**Problema real:** Un endpoint de login responde `"Usuario no encontrado"` cuando el correo no existe y `"Contraseña incorrecta"` cuando sí existe (permitiendo a atacantes enumerar correos registrados), y además `GET /api/usuarios` devuelve directamente el array completo de usuarios incluyendo el campo `hash`.

**Modelo mental:** Un flujo de login seguro cierra tres fugas a la vez: en la entrada nunca revela si el correo existe (`401` uniforme), en el tránsito emite un JWT acotado con `iss`/`aud`/`exp`, y en la salida proyecta solo los campos públicos (`{ id, email, rol }`) excluyendo siempre secretos y hashes.

#### CÓMO FUNCIONA
```mermaid
sequenceDiagram
  participant C as Cliente
  participant A as API
  C->>A: POST /api/auth/login { email, password }
  A->>A: Verifica hash y firma JWT
  A-->>C: 200 { token }
  C->>A: GET /api/usuarios (sin token)
  A-->>C: 401 No autorizado
  C->>A: GET /api/usuarios + Authorization: Bearer <token>
  A->>A: Middleware valida el JWT
  A-->>C: 200 [ usuarios sin hashes ]
```

1. **Autenticación y emisión de JWT:** El cliente envía `email` y `password` a `POST /api/auth/login`; la API compara la contraseña contra el hash almacenado (nunca en texto plano) y, si coincide, firma un JWT y responde `200 { token }`.
2. **Frontera cerrada por defecto:** Si alguien solicita `GET /api/usuarios` sin credencial, el middleware de autenticación corta el flujo de inmediato con `401 No autorizado` antes de tocar la base de datos.
3. **Acceso autorizado y proyección segura:** Al incluir `Authorization: Bearer <token>`, el middleware verifica firma y expiración del JWT, permite llegar al controlador y devuelve los usuarios filtrando explícitamente los campos de hash para no exponer secretos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-login-flow
cd ejemplo-login-flow
npm init -y
npm pkg set type=module
npm install express jose bcrypt
mkdir src
```

```js
import express from "express";
import bcrypt from "bcrypt";
import { SignJWT, jwtVerify } from "jose";

const app = express();
app.use(express.json());

const secreto = new TextEncoder().encode(process.env.JWT_SECRET ?? "");
if (secreto.length < 32) {
  throw new Error("Define JWT_SECRET con al menos 32 bytes para este laboratorio");
}
const issuer = "rutaflow-lab";
const audience = "entregas-api";

// Base de datos local de laboratorio: nunca guarda la contraseña en texto plano.
const usuarios = [
  {
    id: 1,
    email: "ana@rutaflow.dev",
    rol: "admin",
    hash: await bcrypt.hash("clave-larga-segura", 10),
  },
];

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body ?? {};
  const usuario = usuarios.find((item) => item.email === email);
  if (!usuario || !(await bcrypt.compare(password ?? "", usuario.hash))) {
    return res.status(401).json({ error: "Credenciales inválidas" });
  }

  const token = await new SignJWT({ rol: usuario.rol })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(usuario.id))
    .setIssuer(issuer)
    .setAudience(audience)
    .setIssuedAt()
    .setExpirationTime("15m")
    .sign(secreto);

  res.json({ token });
});

async function exigirToken(req, res, next) {
  const header = req.headers.authorization ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Falta Bearer token" });

  try {
    const { payload } = await jwtVerify(token, secreto, {
      issuer,
      audience,
      algorithms: ["HS256"],
    });
    req.user = payload;
    next();
  } catch {
    res.status(401).json({ error: "Token inválido o expirado" });
  }
}

app.get("/api/usuarios", exigirToken, (_req, res) => {
  res.json(usuarios.map(({ id, email, rol }) => ({ id, email, rol })));
});

app.listen(3000, () => console.log("API en http://127.0.0.1:3000"));
```

```bash
JWT_SECRET='clave-local-de-laboratorio-con-mas-de-32-bytes' node src/server.js
```

```powershell
$env:JWT_SECRET="clave-local-de-laboratorio-con-mas-de-32-bytes"; node src/server.js
```

```bash
# 1. Login: obtén el token
curl -s -X POST http://127.0.0.1:3000/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"ana@rutaflow.dev","password":"clave-larga-segura"}'

# 2. Ruta protegida SIN token -> 401
curl -s -i http://127.0.0.1:3000/api/usuarios

# 3. Ruta protegida CON token -> 200 (pega el token del paso 1)
curl -s -i http://127.0.0.1:3000/api/usuarios \
  -H "Authorization: Bearer PEGA_AQUI_EL_TOKEN"
```

**Trampa común:** Registrar en logs el `req.body` completo en un middleware global; eso terminará escribiendo la contraseña en texto plano de `POST /api/auth/login` y la cabecera `Authorization` en tus archivos de logs y sistemas de observabilidad. Redacta siempre `password`, `authorization` y `cookie` antes de loguear.

#### Ejercicio verificable 6

En `src/server.js`, si envías `GET /api/usuarios` con un token válido obtenido en el paso 1, ¿qué tres propiedades contiene cada objeto del array JSON devuelto y por qué no aparece `hash`?

<details>
<summary>Ver solución comentada</summary>

Cada objeto contiene exclusivamente **`id`, `email` y `rol`**. El campo `hash` nunca se expone porque el manejador aplica una proyección explícita (`usuarios.map(({ id, email, rol }) => ({ id, email, rol }))`) en lugar de serializar directamente los objetos internos del arreglo `usuarios`.

</details>

**Respuesta esperada:** Devuelve únicamente `{ id, email, rol }` porque el endpoint aplica una proyección explícita (lista blanca) que excluye el campo `hash` de la respuesta JSON.

</details>

#### Proyecto 6: API operativa de entregas protegida

Ejecuta la secuencia completa de autenticación (registro/login -> emisión de token -> acceso con `Authorization: Bearer`) y comprueba que rutas protegidas devuelven `401` sin cabecera válida, `403` con rol insuficiente y `429` al superar el límite de intentos:

```bash
for i in 1 2 3 4 5 6; do
  curl -s -o /dev/null -w "intento $i -> %{http_code}
" http://127.0.0.1:3000/api/usuarios
done
```

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Hashing de contraseñas**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Autenticación y autorización** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un endpoint de Node ejecuta `fs.readFileSync()` sobre archivos grandes dentro de una ruta HTTP y bloquea a todos los demás clientes. ¿Por qué el Event Loop queda congelado?

#### Procedimiento recomendado antes de programar (Autenticación y autorización)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Autenticación y autorización** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Autenticación y autorización** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Autenticación y autorización** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Autenticación y autorización** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Autenticación y autorización** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Autenticación y autorización** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 5](/curso/node/5) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 7](/curso/node/7).
