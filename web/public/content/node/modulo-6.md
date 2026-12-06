# Módulo 6: Autenticación y autorización

Los ejemplos son laboratorios locales. Las claves de firma y de sesión se leen de variables de entorno, sin valores de respaldo en el código; fuera del laboratorio, usa un mecanismo de gestión de secretos del entorno. No imprimas contraseñas, hashes, tokens ni cookies en logs reales.

> **De dónde venimos:** En el [Módulo 5: Bases de datos](/curso/node/5) cerraste *Práctica verificable de Bases de datos*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/node/aurora-node` (proyecto **API operativa de entregas Tienda Aurora (aurora-node)**) para dar el siguiente paso lógico: **Autenticación y autorización**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/node/aurora-node`.

## Aprende construyendo

### Tema 1: Hashing de contraseñas · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Derivar hashes de contraseñas lentos y con sal única por usuario usando `scrypt` de `node:crypto` (o `bcrypt` / `argon2`).
- Explicar por qué funciones rápidas como SHA-256 sin sal son inseguras para almacenar contraseñas frente a ataques por fuerza bruta y *rainbow tables*.
- Comparar hashes en tiempo constante mediante `crypto.timingSafeEqual` para prevenir ataques de temporización (*timing attacks*).

> **Problema real:** Tras una filtración de respaldos SQL, un atacante obtiene la tabla `usuarios`; si las contraseñas estaban en texto plano o con SHA-256 sin sal, puede descifrar millones de cuentas por segundo con GPUs y ver de inmediato qué usuarios comparten la misma contraseña.

> **Modelo mental:** Una contraseña nunca se "cifra para descifrarla después": se transforma de forma irreversible con una función deliberadamente costosa en CPU/memoria (`scrypt`, `bcrypt`, `Argon2id`) más una sal aleatoria distinta por cada registro, de modo que al verificar solo vuelves a derivar con la misma sal y comparas las huellas en tiempo constante.

#### CÓMO FUNCIONA

`crearHash` genera 16 bytes aleatorios como `salt`, ejecuta `scrypt(password, salt, 64)` de forma asíncrona en `libuv` y almacena `${salt}:${claveHex}`. Al autenticar, `verificar` separa la `salt` almacenada, vuelve a derivar `scrypt(password, salt, 64)` y compara ambos buffers con `timingSafeEqual(actual, esperadoBuffer)`.

#### Glosario del tema

- **Sal (Salt)**
  - **Definición técnica:** Valor criptográficamente aleatorio y único generado para cada contraseña (`randomBytes(16)`) que se combina con la contraseña antes de derivar el hash y se guarda junto a este.
  - **En palabras sencillas:** Un ingrediente secreto distinto para cada usuario que garantiza que dos personas con la misma clave produzcan huellas completamente diferentes.
  - **Ejemplo:** `registro !== otroRegistro` resulta `true` aunque ambos se derivaron de `"una-clave-larga-segura"`.
  - **Error típico:** Usar una única sal fija global en el código fuente en lugar de generar una sal aleatoria por cada contraseña.
- **KDF (Key Derivation Function: `scrypt`, `bcrypt`, `Argon2id`)**
  - **Definición técnica:** Función de derivación de claves diseñada para ser computacionalmente costosa (en tiempo y/o memoria) y ralentizar masivamente los intentos de fuerza bruta offline.
  - **En palabras sencillas:** Un candado diseñado a propósito para tardar decenas de milisegundos en probar cada intento: imperceptible para un usuario legítimo, devastador para un atacante probando miles de millones de claves.
  - **Ejemplo:** `await scrypt(password, salt, 64)` o `await bcrypt.hash(password, 10)`.
  - **Error típico:** Usar `createHash("sha256")` para contraseñas; SHA-256 está optimizado para velocidad extrema, justo lo contrario de lo que necesitas para proteger claves.
- **`crypto.timingSafeEqual`**
  - **Definición técnica:** Función que compara dos `Buffer` recorriendo siempre todos los bytes sin cortocircuitar en la primera diferencia, evitando filtrar información por diferencias de nanosegundos.
  - **En palabras sencillas:** Comparar dos códigos tardando exactamente lo mismo tanto si falló el primer dígito como si falló el último.
  - **Ejemplo:** `actual.length === esperadoBuffer.length && timingSafeEqual(actual, esperadoBuffer)`.
  - **Error típico:** Llamar a `timingSafeEqual(a, b)` sin verificar antes que `a.length === b.length`; si difieren en longitud, Node lanza `RangeError`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Problema real:** Un servicio emite JWT con expiración de 30 días, sin validar `alg`, `iss` ni `aud`, y guarda datos sensibles en el payload; cuando se roba un token o se desactiva un usuario, el atacante mantiene acceso durante un mes entero porque el servidor no puede revocar un JWT *stateless* sin rotación de refresh tokens.

> **Modelo mental:** Un JWT firmado (JWS) es un pase de visitante plastificado con sello criptográfico: cualquiera puede leer lo que dice impreso (`header.payload`), nadie puede alterarlo sin romper la firma (`signature`), y debe caducar rápido (`5m`) para acotar el daño si se extravía.

#### CÓMO FUNCIONA

`SignJWT` construye los tres segmentos separados por puntos (`header.payload.signature`) con claims estándar (`sub`, `iss`, `aud`, `iat`, `exp`) y firma HMAC-SHA256 usando `JWT_SECRET` (mínimo 32 bytes). Al recibirlo, `jwtVerify` comprueba la firma, que el algoritmo esté dentro de la lista blanca `["HS256"]`, que `iss` y `aud` coincidan y que el token no haya expirado.

#### Glosario del tema

- **JWS (JSON Web Signature / JWT firmado)**
  - **Definición técnica:** Estándar RFC 7519/7515 que codifica en Base64URL tres partes (`header.payload.signature`) garantizando integridad y autenticidad de los *claims*, pero **no** confidencialidad.
  - **En palabras sencillas:** Un documento con firma digital imposible de falsificar sin la clave secreta, pero que cualquiera puede leer si lo intercepta.
  - **Ejemplo:** `token.split(".").length === 3` producido por `new SignJWT({ role: "driver" })...sign(secreto)`.
  - **Error típico:** Guardar contraseñas, números de tarjeta o secretos dentro del payload creyendo que el JWT está cifrado.
- **Claims registrados (`sub`, `iss`, `aud`, `exp`)**
  - **Definición técnica:** Campos estandarizados del payload que identifican al sujeto (`sub`), emisor (`iss`), destinatario previsto (`aud`) y expiración (`exp`).
  - **En palabras sencillas:** Los datos oficiales del pase: a quién pertenece, quién lo emitió, para qué edificio sirve y cuándo vence.
  - **Ejemplo:** `jwtVerify(token, secreto, { issuer, audience, algorithms: ["HS256"] })`.
  - **Error típico:** Verificar solo la firma y omitir `issuer`, `audience` o `algorithms`, permitiendo reutilizar un token emitido para otro servicio o ataques de confusión de algoritmo.
- **Access token vs Refresh token**
  - **Definición técnica:** Arquitectura de dos tokens donde el *access token* (JWT corto, ej. 5–15 min) autentica llamadas a la API, y el *refresh token* (opaco o registrado en base de datos, almacenado en cookie `HttpOnly`) renueva sesiones con rotación y revocación inmediata.
  - **En palabras sencillas:** Una pulsera que vence cada 15 minutos y un comprobante guardado bajo llave en el servidor que permite emitir una pulsera nueva (o cancelarla al instante si el usuario cierra sesión).
  - **Ejemplo:** `setExpirationTime("5m")` para el access token del laboratorio.
  - **Error típico:** Emitir access tokens que duran semanas o guardar refresh tokens en `localStorage` expuestos a XSS.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Problema real:** Un repartidor autenticado (`driver-2`) cambia el parámetro de la URL de `/deliveries/42` a `/deliveries/43` y accede a los datos de la entrega de `driver-1` porque la API solo verificaba que el JWT fuera válido, pero nunca comprobaba si el recurso pertenecía al usuario autenticado (OWASP API1: BOLA).

> **Modelo mental:** La seguridad de una ruta pasa por tres filtros distintos en orden estricto: 1) **¿Quién eres?** (`exigirToken` → `401`), 2) **¿Tu rol permite esta operación?** (`exigirRol` → `403`) y 3) **¿Este registro concreto es tuyo o eres admin?** (`exigirAccesoEntrega` → `403`).

#### CÓMO FUNCIONA

`exigirToken` extrae el `Bearer` token de `req.headers.authorization`, lo valida con `jwtVerify` y adjunta `req.user = payload`. Luego, según la ruta, `exigirRol("admin")` comprueba `roles.includes(req.user.role)` para `/admin`, mientras `exigirAccesoEntrega` verifica que la entrega exista (`404`) y que el solicitante sea el propietario (`entrega.driverId === req.user.sub`) o `"admin"` (`403`).

#### Glosario del tema

- **Autenticación (`401`) vs Autorización (`403`)**
  - **Definición técnica:** Autenticación verifica la identidad del cliente (`401 Unauthorized` si falta o es inválida la credencial); autorización evalúa si esa identidad tiene permisos sobre la acción o recurso (`403 Forbidden` si no los tiene).
  - **En palabras sencillas:** `401` significa "no sé quién eres, muestra tu credencial"; `403` significa "sé perfectamente quién eres, pero no tienes permiso para entrar aquí".
  - **Ejemplo:** Sin token en `/admin` responde `401`; con token válido de `driver` en `/admin` responde `403`.
  - **Error típico:** Devolver `401` cuando un usuario autenticado no tiene el rol necesario, provocando que el frontend cierre su sesión por error pensando que el token expiró.
- **RBAC (Role-Based Access Control)**
  - **Definición técnica:** Modelo de autorización donde los permisos se asignan a roles (`admin`, `driver`, `operador`) y las rutas comprueban la pertenencia del sujeto a los roles permitidos.
  - **En palabras sencillas:** Controlar puertas por cargo (solo administradores pasan a `/admin`).
  - **Ejemplo:** `app.get("/admin", exigirToken, exigirRol("admin"), ...)`.
  - **Error típico:** Creer que RBAC basta para proteger recursos individuales como `/deliveries/:id` sin comprobar propiedad del registro.
- **BOLA / IDOR (Broken Object Level Authorization)**
  - **Definición técnica:** Vulnerabilidad crítica (Top 1 en OWASP API Security) que ocurre cuando un usuario autenticado puede leer o modificar recursos de otro usuario simplemente cambiando el identificador en la URL o body.
  - **En palabras sencillas:** Poder ver el pedido de otro cliente solo cambiando el número `/42` por `/43` en la dirección.
  - **Ejemplo:** `exigirAccesoEntrega` bloquea a `driver-2` al intentar consultar la entrega `42` cuyo `driverId` es `driver-1`.
  - **Error típico:** Consultar `db.deliveries.findById(req.params.id)` y devolverlo directamente sin cruzar `driverId === req.user.sub`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Trampa común:** Leer el `userId` o `role` desde `req.body` o `req.headers["x-user-id"]` en lugar del `req.user` verificado criptográficamente desde el JWT; cualquier cliente puede falsificar cabeceras o campos del body si no están firmados.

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

> **Problema real:** Una aplicación implementa "Iniciar sesión con Google" sin parámetro `state` ni `PKCE`; un atacante engaña al navegador de la víctima para completar un callback con el código de autorización del atacante (*login CSRF*) o intercepta el código en la redirección para canjearlo por un token válido.

> **Modelo mental:** En OAuth 2.0 tu backend nunca ve la contraseña de Google del usuario: redirige al proveedor con una huella pública (`code_challenge`) y un token anti-CSRF (`state`), recibe un código temporal de un solo uso y luego tu servidor canjea ese código presentando el secreto original (`code_verifier`) en el canal trasero.

#### CÓMO FUNCIONA

`src/pkce.js` genera un `verifier` aleatorio de 32 bytes en Base64URL, calcula su hash SHA-256 (`challenge`) y crea un `state` aleatorio independiente. En la URL de autorización solo viajan `code_challenge`, `code_challenge_method=S256` y `state`; el `verifier` y el `state` se guardan en sesión del servidor para validarlos al recibir el callback y canjear el código.

#### Glosario del tema

- **PKCE (Proof Key for Code Exchange)**
  - **Definición técnica:** Extensión estándar de OAuth 2.0 (RFC 7636) que vincula la solicitud de autorización (`code_challenge = BASE64URL(SHA256(verifier))`) con el intercambio posterior del código (`code_verifier`).
  - **En palabras sencillas:** Un candado criptográfico que prueba que quien canjea el código de autorización es exactamente el mismo cliente que inició el login.
  - **Ejemplo:** `createHash("sha256").update(verifier).digest("base64url")` enviado como `code_challenge` con `S256`.
  - **Error típico:** Enviar `code_verifier` en la URL de autorización o usar el método `plain` en lugar de `S256`.
- **Parámetro `state` en OAuth 2.0**
  - **Definición técnica:** Valor aleatorio de alta entropía vinculado a la sesión del usuario antes de redirigir al proveedor y verificado en tiempo constante al volver al endpoint de callback.
  - **En palabras sencillas:** Un boleto numerado que evita que un atacante te cuele su propia sesión de login mediante un enlace malicioso (CSRF en OAuth).
  - **Ejemplo:** `const state = randomBytes(32).toString("base64url");`.
  - **Error típico:** Omitir `state` o no compararlo contra el valor guardado en la sesión del usuario al procesar `/auth/callback`.
- **OAuth 2.0 vs OpenID Connect (OIDC)**
  - **Definición técnica:** OAuth 2.0 es un protocolo de **autorización delegada** (acceso a recursos con `access_token` y `scope`); OIDC es una capa de **autenticación** sobre OAuth 2.0 que añade un `id_token` (JWT) con la identidad verificada del usuario.
  - **En palabras sencillas:** OAuth te da permiso limitado ("puedes leer mi calendario"); OIDC confirma quién eres ("esta persona es Ana").
  - **Ejemplo:** Pedir `scope=openid email profile` para iniciar sesión federada con Google o Microsoft.
  - **Error típico:** Vincular cuentas locales automáticamente solo por el `email` devuelto por un proveedor sin verificar que `email_verified === true`, exponiendo a secuestro de cuentas (*account takeover*).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Trampa común:** Guardar el `code_verifier` o el `state` en una variable global del módulo en lugar de asociarlo a la sesión del usuario; con dos usuarios iniciando sesión al mismo tiempo, el segundo sobrescribiría el estado del primero y rompería el login.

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

> **Problema real:** Una app web usa autenticación basada en cookies de sesión sin protección CSRF ni regeneración de ID al hacer login; un sitio malicioso abierto en otra pestaña envía un formulario oculto a `POST /deliveries/42/assign` y el navegador adjunta automáticamente la cookie `app.sid`, ejecutando acciones no autorizadas en nombre del operador.

> **Modelo mental:** Las cookies `HttpOnly` protegen el ID de sesión contra JavaScript malicioso (XSS), pero el navegador las adjunta automáticamente en cada petición al dominio; el token CSRF en cabecera (`X-CSRF-Token`) aporta una prueba explícita que solo el frontend legítimo del mismo origen puede leer y enviar.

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

#### Glosario del tema

- **Cookie `HttpOnly`, `Secure` y `SameSite`**
  - **Definición técnica:** Atributos de seguridad de `Set-Cookie`: `HttpOnly` bloquea lectura desde `document.cookie`, `Secure` restringe el envío a HTTPS y `SameSite=Lax` evita enviar la cookie en peticiones *cross-site* de mutación.
  - **En palabras sencillas:** Tres candados sobre la cookie: oculta para scripts del navegador, solo viaja cifrada por HTTPS y no se cuela fácilmente desde sitios externos.
  - **Ejemplo:** `cookie: { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" }`.
  - **Error típico:** Usar `secure: true` detrás de un reverse proxy (Nginx, ALB, Cloudflare) sin configurar `app.set("trust proxy", 1)` en Express, impidiendo que `express-session` emita la cookie.
- **Session Fixation (Fijación de sesión)**
  - **Definición técnica:** Ataque en el que un atacante impone un ID de sesión conocido antes de que la víctima se autentique y, si el servidor reutiliza el mismo ID tras el login, hereda la sesión autenticada.
  - **En palabras sencillas:** Si no cambias la llave de la habitación cuando entra un huésped nuevo, quien tenía una copia vieja sigue pudiendo entrar.
  - **Ejemplo:** `req.session.regenerate(...)` dentro de `beginSession(req, userId)`.
  - **Error típico:** Asignar `req.session.userId = userId` directamente en el login sin llamar antes a `req.session.regenerate()`.
- **CSRF (Cross-Site Request Forgery)**
  - **Definición técnica:** Ataque que induce al navegador de un usuario autenticado a enviar peticiones no deseadas a una aplicación donde mantiene una cookie de sesión activa.
  - **En palabras sencillas:** Una página trampa que hace que tu navegador dispare un `POST` a tu panel de trabajo aprovechando que ya tenías la sesión abierta.
  - **Ejemplo:** `requireCsrf` exige que `X-CSRF-Token` coincida con `req.session.csrfToken` usando `timingSafeEqual`.
  - **Error típico:** Usar el `MemoryStore` por defecto de `express-session` en producción (fuga memoria y no se comparte entre réplicas) en vez de un almacén externo como Redis o PostgreSQL.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Trampa común:** Proteger únicamente `POST` con CSRF y olvidar exigir también `requireCsrf` en `PUT`, `PATCH` y `DELETE` (o permitir cambios de estado mediante `GET`), dejando rutas mutables vulnerables.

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

> **Problema real:** Un endpoint de login responde `"Usuario no encontrado"` cuando el correo no existe y `"Contraseña incorrecta"` cuando sí existe (permitiendo a atacantes enumerar correos registrados), y además `GET /api/usuarios` devuelve directamente el array completo de usuarios incluyendo el campo `hash`.

> **Modelo mental:** Un flujo de login seguro cierra tres fugas a la vez: en la entrada nunca revela si el correo existe (`401` uniforme), en el tránsito emite un JWT acotado con `iss`/`aud`/`exp`, y en la salida proyecta solo los campos públicos (`{ id, email, rol }`) excluyendo siempre secretos y hashes.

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

#### Glosario del tema

- **Enumeración de usuarios**
  - **Definición técnica:** Fuga de información en la que la API revela (por mensaje de error, código HTTP o diferencia de tiempo de respuesta) si un correo o nombre de usuario está registrado en el sistema.
  - **En palabras sencillas:** Decirle al atacante "ese correo sí existe, solo te equivocaste de clave" en lugar de responder siempre el mismo `"Credenciales inválidas"`.
  - **Ejemplo:** `if (!usuario || !(await bcrypt.compare(password ?? "", usuario.hash))) return res.status(401).json({ error: "Credenciales inválidas" });`.
  - **Error típico:** Devolver `404 Usuario no existe` y `401 Clave incorrecta` por separado en `/api/auth/login`.
- **Proyección / DTO de salida**
  - **Definición técnica:** Selección explícita (lista blanca) de las propiedades de una entidad que se serializan en una respuesta HTTP, excluyendo campos internos o sensibles.
  - **En palabras sencillas:** Armar un paquete de salida solo con los datos públicos (`id`, `email`, `rol`) para que nunca se escape el `hash` por accidente.
  - **Ejemplo:** `usuarios.map(({ id, email, rol }) => ({ id, email, rol }))`.
  - **Error típico:** Devolver `res.json(usuarios)` directamente desde la base de datos y confiar en borrar propiedades a mano (`delete user.hash`).
- **Rate limiting en login (`429 Too Many Requests`)**
  - **Definición técnica:** Control que limita el número de intentos de autenticación por IP o cuenta en una ventana de tiempo para frenar ataques de fuerza bruta y *credential stuffing*.
  - **En palabras sencillas:** Poner un tope de intentos fallidos por minuto para frenar robots probando contraseñas.
  - **Ejemplo:** Responder `429` cuando un cliente supera el umbral configurado en `/api/auth/login`.
  - **Error típico:** Aplicar *rate limiting* solo en memoria local sin store compartido en despliegues con múltiples réplicas o sin aplicarlo al endpoint de login.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Trampa común:** Registrar en logs el `req.body` completo en un middleware global; eso terminará escribiendo la contraseña en texto plano de `POST /api/auth/login` y la cabecera `Authorization` en tus archivos de logs y sistemas de observabilidad. Redacta siempre `password`, `authorization` y `cookie` antes de loguear.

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
  curl -s -o /dev/null -w "intento $i -> %{http_code}\n" http://127.0.0.1:3000/api/usuarios
done
```

> **Hacia dónde vamos:** En el [Módulo 7: Testing](/curso/node/7) continuarás dentro de tu misma carpeta viva `~/labs/node/aurora-node` (sin empezar en carpetas desconectadas) para avanzar hacia **Testing e integración continua**.
