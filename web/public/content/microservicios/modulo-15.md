# Módulo 15 · Seguridad en Node.js y APIs modernas

En Node.js, una API "funcional" sin defensa en profundidad convierte cualquier bug menor en brecha de seguridad. Este módulo reúne los controles esenciales desde cero a producción: validación criptográfica de **JWT** (algoritmos explícitos y claims), estrategias modulares de autenticación sin confundir **AuthN con AuthZ**, endurecimiento HTTP con **Helmet + CORS restrictivo**, prevención contra **inyección NoSQL (`$ne`/`$gt`)**, priorización práctica de **OWASP Top 10 / API Security**, y gestión segura de **secretos en la nube** sin commitear `.env`.

## Objetivos del módulo

- Firmar y verificar JWT validando firma, algoritmo permitido (`HS256`/`RS256`), `iss`, `aud` y `exp` evitando el fallo `alg:none`.
- Implementar pipelines limpios de autenticación (Passport / OIDC) separados estrictamente del control de autorización por rol y dueño de recurso.
- Endurecer respuestas y cabeceras con **Helmet** y listas blancas estrictas **CORS**, prohibiendo `origin: *` con cookies/credenciales.
- Prevenir inyección NoSQL en MongoDB/Mongoose validando tipos primitivos en runtime con **Zod** y protegiendo secretos mediante Secret Managers.

> **De dónde venimos:** En el [Módulo 14: Spring · Seguridad Spring](/curso/microservicios/14) cerraste *Defensa en profundidad para APIs y service-to-service*. Ahora abres `~/labs/microservicios/m15` dentro del proyecto **Tienda Aurora distribuida** para dar el siguiente paso lógico: **Ruta Node · Seguridad en Node.js**.

## Aprende construyendo

### Tema 1: Validación criptográfica de JWT en Node.js · Intermedio · 120 min

> **Problema real:** Un microservicio Node usa `jwt.decode(token)` para leer `sub` y `role` (que solo decodifica Base64 sin verificar firma) o no especifica `algorithms: ['RS256']`, permitiendo falsificar tokens con `alg: none` o suplantar usuarios tras expirar el token.

> **Modelo mental:** Un JWT firmado (**JWS**) es una carta con sello criptográfico enlacrado. Siempre llama a **`jwt.verify(token, key, { algorithms: [...], issuer, audience })`**, jamás a `jwt.decode()`, comprobando expiración (`exp`), audiencia (`aud`) y algoritmo fijo en servidor.

<details>
<summary>Capa 1: Versión esencial — Firma HMAC y verificación estricta con `node:crypto`</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m15` · Archivo/entorno `jwt.mjs` · Estado previo: arrancas limpio en `~/labs/microservicios/m15` tras completar la preparación inicial del capítulo · Ejecución: `node jwt.mjs`.

```js
// jwt.mjs
import { createHmac, timingSafeEqual } from 'node:crypto';

function b64url(obj) { return Buffer.from(JSON.stringify(obj)).toString('base64url'); }

function signHS256(payload, secret) {
  const header = b64url({ alg: 'HS256', typ: 'JWT' });
  const body = b64url(payload);
  const sig = createHmac('sha256', secret).update(`${header}.${body}`).digest('base64url');
  return `${header}.${body}.${sig}`;
}

function verifyHS256(token, secret) {
  const parts = token.split('.');
  if (parts.length !== 3) return { ok: false, reason: 'malformed' };
  const [h, b, s] = parts;
  const header = JSON.parse(Buffer.from(h, 'base64url').toString());
  if (header.alg !== 'HS256') return { ok: false, reason: 'bad_alg' };

  const expected = createHmac('sha256', secret).update(`${h}.${b}`).digest('base64url');
  const bufA = Buffer.from(s);
  const bufB = Buffer.from(expected);
  if (bufA.length !== bufB.length || !timingSafeEqual(bufA, bufB)) return { ok: false, reason: 'bad_sig' };

  const payload = JSON.parse(Buffer.from(b, 'base64url').toString());
  if (payload.exp <= Math.floor(Date.now() / 1000)) return { ok: false, reason: 'expired' };
  return { ok: true, sub: payload.sub };
}

const token = signHS256({ sub: 'u1', exp: Math.floor(Date.now() / 1000) + 60 }, 'super-secret');
console.log(verifyHS256(token, 'super-secret'));
console.log(verifyHS256(token, 'wrong-secret'));
```

</details>

<details>
<summary>Capa 2: Profundización profesional — `jose` + `timingSafeEqual` + JWKS</summary>

En proyectos reales actuales prefiere la librería **`jose`** (estándar WebCrypto, cero dependencias heredadas, soporte nativo de JWKS remoto `createRemoteJWKSet` y caché automático con rotación de claves) frente a paquetes antiguos, y usa siempre comparaciones constantes (`timingSafeEqual`) cuando compares HMAC o tokens secretos manualmente para evitar ataques de temporización (*timing attacks*).

</details>

> **Trampa común:** Usar `===` para comparar secretos/HMAC manualmente, usar `jwt.decode()` en lugar de `jwt.verify()`, o olvidar validar `algorithms` y `audience`.

#### Glosario del tema

- **`timingSafeEqual`**: comparación binaria en tiempo constante de Node.js que impide deducir caracteres secretos midiendo diferencias de nanosegundos.
- **`jose` / `jsonwebtoken`**: bibliotecas Node.js para emitir y verificar JWS/JWE; `jose` destaca por compatibilidad nativa ESM, WebCrypto y JWKS remoto.

#### Ejercicio verificable

¿Por qué un middleware JWT en Node debe fijar explícitamente `algorithms: ['RS256']` en `verify(...)` al trabajar con clave pública PEM?

<details>
<summary>Ver solución comentada</summary>

Previene el ataque clásico de *algorithm confusion* (forzar cabecera `alg: HS256` firmada simétricamente usando como clave secreta el texto público del archivo `.pem`) y bloquea tokens manipulados con `alg: none`.

</details>

---

### Tema 2: Estrategias de autenticación (Passport / OIDC) vs Autorización · Intermedio · 120 min

> **Problema real:** Un servicio valida correctamente login con Passport, mete `req.user` en la petición y asume que el usuario ya puede ejecutar cualquier ruta autenticada — permitiendo que cualquier cuenta estándar borre facturas ajenas o acceda a endpoints de administración.

> **Modelo mental:** **Autenticación (AuthN)** responde "¿quién eres?" (Passport, OAuth2, JWT); **Autorización (AuthZ)** responde "¿qué tienes permiso de hacer sobre este recurso concreto?". Mezclar ambos convierte cualquier cuenta válida en administrador potencial.

<details>
<summary>Capa 1: Versión esencial — Middleware de identidad separado del guardia de permisos</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m15` · Archivo/entorno `authn-authz.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/microservicios/m15` · Ejecución: `node authn-authz.mjs`.

```js
// authn-authz.mjs
function authenticate(username, password) {
  if (username === 'ada' && password === 'secret') {
    return { ok: true, user: { id: 'u1', role: 'USER' } };
  }
  return { ok: false };
}

function canEditOrder(user, orderOwnerId) {
  return user.role === 'ADMIN' || user.id === orderOwnerId;
}

const session = authenticate('ada', 'secret');
console.log('logged-in:', session.ok);
console.log('edit-own:', canEditOrder(session.user, 'u1'));
console.log('edit-other:', canEditOrder(session.user, 'u2'));
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Hash de contraseñas (`scrypt`/`argon2`) y sesiones</summary>

- Si implementas login con contraseña local, **jamás** guardes contraseñas en claro ni con SHA-256 rápido: usa **`argon2` (Argon2id)** o `node:crypto.scrypt` con salt aleatorio único por usuario.
- Protege las rutas de login y reset de contraseña con Rate Limiting estricto contra fuerza bruta y bloqueo progresivo.

</details>

> **Trampa común:** Usar `bcrypt`/`sha256` sin salt adecuado o comprobar únicamente `if (!req.user) return 401;` sin verificar ownership en controladores REST (`GET /orders/:id`).

#### Glosario del tema

- **Argon2id / scrypt**: funciones derivadoras de clave lentas y resistentes a GPU diseñadas específicamente para almacenar hashes de contraseñas.
- **AuthN vs AuthZ**: separación entre verificar identidad del actor (`401`) y validar privilegios/propiedad sobre la operación (`403`).

#### Ejercicio verificable

Si un usuario envía un JWT perfectamente válido pero pertenece al cliente A e intenta modificar un pedido del cliente B, ¿qué código HTTP corresponde devolver?

<details>
<summary>Ver solución comentada</summary>

**`403 Forbidden`** (o `404 Not Found` si tu política de privacidad prefiere no revelar siquiera si el ID existe en otro tenant). Nunca `401 Unauthorized`, porque el usuario sí está autenticado pero carece de permiso sobre ese recurso.

</details>

---

### Tema 3: Hardening HTTP con Helmet y CORS restrictivo · Intermedio · 90 min

> **Problema real:** Para resolver rápido un error de CORS durante el desarrollo local, alguien deja `cors({ origin: true, credentials: true })` en producción; cualquier sitio malicioso que visite el usuario ahora puede leer respuestas privadas de tu API usando su sesión desde el navegador.

> **Modelo mental:** **CORS no es seguridad backend** (cualquier `curl` ignora CORS); CORS indica al **navegador del usuario** a qué orígenes frontend confiables les permite leer tus respuestas JSON. Jamás reflejes el `Origin` entrante sin validarlo contra una **allowlist explícita por entorno**, y usa **Helmet** para endurecer cabeceras (`X-Content-Type-Options`, HSTS, CSP).

<details>
<summary>Capa 1: Versión esencial — Allowlist estricta de orígenes CORS</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m15` · Archivo/entorno `cors.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/microservicios/m15` · Ejecución: `node cors.mjs`.

```js
// cors.mjs
const ALLOWED_ORIGINS = new Set(['https://tienda-aurora.com', 'https://admin.tienda-aurora.com']);

function buildCorsHeaders(origin) {
  if (!ALLOWED_ORIGINS.has(origin)) return {};
  return {
    'access-control-allow-origin': origin,
    'vary': 'Origin',
  };
}

console.log(buildCorsHeaders('https://tienda-aurora.com'));
console.log(buildCorsHeaders('https://evil.example'));
```

Añade siempre `Vary: Origin` al responder dinámicamente desde una allowlist para que los CDNs/proxies no cacheen cabeceras CORS de un dominio para otro distinto.

</details>

<details>
<summary>Capa 2: Profundización profesional — Qué añade Helmet en Express/Fastify</summary>

`app.use(helmet())` establece en una sola línea defensas clave:
- `X-Content-Type-Options: nosniff` (impide MIME sniffing peligroso).
- `Strict-Transport-Security` (HSTS sobre HTTPS).
- `Content-Security-Policy` (mitiga XSS si sirves HTML/UI).
- Oculta `X-Powered-By: Express` reduciendo reconocimiento trivial de versiones.

</details>

> **Trampa común:** Combinar `Access-Control-Allow-Origin: *` o reflejar `req.headers.origin` sin filtrar mientras `Access-Control-Allow-Credentials: true` está activo.

#### Glosario del tema

- **CORS Allowlist**: lista cerrada de orígenes (`scheme + host + port`) autorizados explícitamente por entorno para consumir una API desde navegadores.
- **Helmet**: middleware Node.js que configura automáticamente cabeceras HTTP de seguridad recomendadas por OWASP.

#### Ejercicio verificable

¿Por qué un servidor Express puede responder bien a un ataque desde `curl` aunque hayas configurado perfectamente CORS con una lista blanca estricta?

<details>
<summary>Ver solución comentada</summary>

Porque CORS es una restricción aplicada únicamente por **navegadores web** para proteger sesiones activas entre pestañas; clientes CLI, bots o scripts en Node/Python no obedecen cabeceras CORS, por lo que tu backend siempre necesita autenticación y autorización propia.

</details>

---

### Tema 4: Prevención de inyección NoSQL en MongoDB / Mongoose · Intermedio · 120 min

> **Problema real:** Un atacante envía `POST /login` con body JSON `{"user": "admin", "password": {"$ne": null}}`; el backend pasa `req.body` directo a `User.findOne(req.body)` en MongoDB y entra logueado como administrador sin saber la contraseña.

> **Modelo mental:** Si aceptas objetos JSON sin validar tipos primitivos en JavaScript, `{"$ne": null}` o `{"$gt": ""}` se interpretan como **operadores de consulta MongoDB** en lugar de texto literal. Usa esquemas **Zod (`z.string()`)** o proyección explícita de campos escalares antes de tocar Mongoose.

<details>
<summary>Capa 1: Versión esencial — Validación estricta de tipos primitivos</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m15` · Archivo/entorno `nosql.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 3** dentro de `~/labs/microservicios/m15` · Ejecución: `node nosql.mjs`.

```js
// nosql.mjs
function isSafeLoginInput(body) {
  return (
    body !== null &&
    typeof body === 'object' &&
    typeof body.user === 'string' &&
    typeof body.password === 'string'
  );
}

console.log('normal:', isSafeLoginInput({ user: 'ada', password: 'secret' }));          // true
console.log('injection:', isSafeLoginInput({ user: 'ada', password: { $ne: null } })); // false
```

En Mongoose además activa `mongoose.set('sanitizeFilter', true)` o valida **todo input externo con Zod** (`z.object({ user: z.string().min(1), password: z.string().min(1) })`) antes de construir filtros.

</details>

<details>
<summary>Capa 2: Profundización profesional — Prohibir `$where` y limitar permisos de usuario DB</summary>

1. Nunca uses operadores que evalúan JavaScript en Mongo (`$where`, `mapReduce` desde entrada externa).
2. Desactiva o limita la profundidad de parsers `qs` en query strings (`GET /products?price[$gt]=0` también puede inyectar objetos anidados en Express si no validas query params con Zod).

</details>

> **Trampa común:** Validar únicamente `req.body` olvidando los **query params** (`req.query`), donde Express por defecto convierte `?filter[$ne]=1` en un objeto JavaScript `{ filter: { $ne: '1' } }`.

#### Glosario del tema

- **NoSQL Injection**: manipulación de consultas en bases documentales inyectando operadores JSON (`$ne`, `$gt`, `$regex`) donde se esperaba un valor escalar.
- **Type Confusion en JS**: riesgo en lenguajes dinámicos cuando una variable esperada como `string` recibe en runtime un `object` JSON manipulable.

#### Ejercicio verificable

¿Cómo entra una inyección NoSQL a través de una URL `GET /users?role[$ne]=USER` incluso sin enviar body JSON?

<details>
<summary>Ver solución comentada</summary>

El query parser por defecto de Express interpreta corchetes y transforma `?role[$ne]=USER` en `req.query.role = { $ne: 'USER' }`. Pasar `req.query` directo a `find(req.query)` ejecuta el operador `$ne`. Validando `req.query` con Zod (`z.string()`) rechazas el objeto con `400` antes de llegar a la base de datos.

</details>

---

### Tema 5: Seguridad integral con OWASP Top 10 / API Top 10 · Intermedio · 120 min

> **Problema real:** Un equipo realiza un único análisis de seguridad manual dos días antes del lanzamiento; descubre cinco dependencias vulnerables, logs imprimen tokens Bearer en claro y falta control de acceso en rutas internas, forzando a posponer la salida.

> **Modelo mental:** OWASP Top 10 (y OWASP API Security Top 10) actúa como mapa continuo de priorización desde el primer día: integra linters SAST, auditoría automática de dependencias (`npm audit` / Trivy / Dependabot), ocultación de tokens/PII en logs y tests automáticos de autorización (`401`/`403`) dentro del flujo normal de cada PR.

<details>
<summary>Capa 1: Versión esencial — Gate automático de seguridad en CI</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m15` · Archivo/entorno `owasp-gate.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 4** dentro de `~/labs/microservicios/m15` · Ejecución: `node owasp-gate.mjs`.

```js
// owasp-gate.mjs
function evaluateReleaseChecks(checks) {
  const failed = Object.entries(checks)
    .filter(([, passed]) => !passed)
    .map(([name]) => name);
  return { approved: failed.length === 0, failed };
}

console.log(evaluateReleaseChecks({ authzTests: true, inputValidation: true, secretScan: false, safeLogs: true }));
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Controles clave contra API Top 10</summary>

1. **BOLA (API1)**: verifica propiedad del ID en cada endpoint de lectura/escritura.
2. **Broken Authentication (API2)** & **Rate Limits (API4)**: protege login/OTP contra fuerza bruta y limita paginación máxima (`limit <= 100`).
3. **SSRF (API7)**: si tu backend descarga webhooks o URLs enviadas por clientes, bloquea rangos internos RFC1918 (`127.0.0.1`, `169.254.169.254` metadata cloud) usando allowlists DNS verificadas.

</details>

> **Trampa común:** Tratar la seguridad como una auditoría puntual antes de producción en vez de pruebas automatizadas en cada commit de CI.

#### Glosario del tema

- **OWASP API Security Top 10**: lista de referencia de vulnerabilidades críticas específicas de APIs modernas (BOLA, consumo sin límites, SSRF, exposición excesiva).
- **SSRF (Server-Side Request Forgery)**: ataque donde una URL controlada por el usuario engaña al servidor backend para consultar metadatos cloud o servicios internos privados.

#### Ejercicio verificable

¿Por qué nunca debes pasar una URL proporcionada por el usuario directamente a `await fetch(req.body.avatarUrl)` sin filtrar hosts/IPs?

<details>
<summary>Ver solución comentada</summary>

Por riesgo de **SSRF**: un atacante enviaría `http://169.254.169.254/latest/meta-data/` (servicio de metadatos AWS/GCP) o `http://localhost:6379/` haciendo que tu propio microservicio lea credenciales IAM de instancia o sonde puertos internos.

</details>

---

### Tema 6: Secret Managers en producción (Vault, AWS Secrets Manager, Azure Key Vault) · Intermedio · 120 min

> **Problema real:** Todas las APIs de staging y producción comparten la misma clave maestra escrita en un `.env` desplegado manualmente, y rotar una contraseña de PostgreSQL exige reiniciar manualmente cada servicio con downtime.

> **Modelo mental:** Los Secret Managers centralizan acceso auditable por IAM/Workload Identity, separan completamente secretos por entorno y permiten **rotación periódica** y carga limpia en arranque sin tocar archivos locales ni repositorios Git.

<details>
<summary>Capa 1: Versión esencial — Contrato desacoplado de proveedor</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m15` · Archivo/entorno `secrets-loader.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 5** dentro de `~/labs/microservicios/m15` · Ejecución: `node secrets-loader.mjs`.

```js
// secrets-loader.mjs
async function getSecret(name, provider) {
  if (!name || typeof name !== 'string') throw new Error('missing_secret_name');
  // En producción invoca SDK oficial de AWS Secrets Manager / Vault / GCP Secret Manager
  return { name, provider, loaded: true };
}

console.log(await getSecret('aurora/prod/db-password', 'vault'));
try {
  await getSecret('', 'vault');
} catch (e) {
  console.log('rejected:', e.message);
}
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Redactar logs y rotación sin caída</summary>

- Configura **redacción automática (`redact`)** en Pino/Winston sobre `req.headers.authorization`, `password`, `token` y `secret` para no volcar credenciales jamás a Grafana Loki/ELK.
- Implementa soporte de **dual active keys** o refresco ante error de autenticación BD al rotar contraseñas sin tumbar peticiones en vuelo.

</details>

> **Trampa común:** Imprimir `console.log(process.env)` o la URL completa de PostgreSQL con usuario y password (`postgres://user:PASS@host`) cuando falla la conexión inicial al arrancar.

#### Glosario del tema

- **Secret Manager**: servicio dedicado de custodia de secretos con cifrado KMS, políticas IAM por servicio, pista de auditoría y rotación automatizada.
- **Log Redaction**: censura determinista de campos y cabeceras sensibles antes de serializar logs hacia sistemas centrales de telemetría.

#### Ejercicio verificable

Si ocurre un fallo al conectar con PostgreSQL en Node al arrancar, ¿qué error grave cometen muchos desarrolladores al capturar el `catch (err)`?

<details>
<summary>Ver solución comentada</summary>

Loguear la cadena de conexión completa (`DATABASE_URL` que incrusta la contraseña en texto plano) o todo el objeto de configuración de entorno hacia stdout/CloudWatch, filtrando credenciales de producción a cualquier persona con acceso lectura a logs.

</details>

---

## Cierre del módulo

La seguridad efectiva en Node.js combina verificación JWT estricta (`verify` + `alg` fijo + `aud`/`exp`), autorización por rol y dueño sobre cada ID contra BOLA, Helmet y allowlists CORS estrictas, validación de tipos primitivos contra NoSQL Injection, controles OWASP continuos en CI y gestión auditada de secretos fuera de Git y logs.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Checklist de seguridad para servicios Node* en `~/labs/microservicios/m15`. En el [Módulo 16: Spring · Observabilidad](/curso/microservicios/16) tomarás exactamente esta base para construir **Ruta Spring · Observabilidad en Spring**.
