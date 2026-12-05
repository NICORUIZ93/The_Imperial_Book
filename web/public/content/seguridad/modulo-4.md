# Módulo 4: Identidad moderna: OAuth 2.1, OpenID Connect, PKCE y JWT estricto

> **Tu punto de partida real:** Ya dominas contraseñas, sesiones y defensas del navegador. Ahora conectas aplicaciones reales con proveedores de identidad externos (como Google, GitHub o Keycloak) entendiendo **OAuth 2.1**, **OpenID Connect (OIDC)**, **PKCE** y cómo validar un **JWT** sin caer en errores clásicos de firma o audiencia.

> **De dónde venimos:** En el [Módulo 3: CSRF, CORS y CSP](/curso/seguridad/3) cerraste *Middleware de cabeceras defensivas, lista blanca CORS y prueba negativa de protección CSRF*. Ahora abres `~/labs/seguridad/m4` dentro del proyecto **Auditoría de seguridad de una API web** para dar el siguiente paso lógico: **Identidad moderna: OAuth 2.1, OpenID Connect, PKCE y JWT estricto**.

## Aprende construyendo

### Tema 1: OAuth 2.1 y OpenID Connect (OIDC): roles, flujo Authorization Code y parámetro `state` · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir los cuatro actores del estándar OAuth (**Resource Owner**, **Client**, **Authorization Server**, **Resource Server**);
- explicar por qué **OAuth 2.1** delega permisos mientras **OpenID Connect (OIDC)** añade identidad mediante el `id_token`;
- prevenir ataques CSRF en el callback usando el parámetro criptográfico **`state`**.

> **Antes de seguir:** Nunca pidas la contraseña de otro servicio dentro de tu aplicación: OAuth permite al usuario conceder permisos limitados directamente en la pantalla del proveedor sin entregarte su clave.

> **Problema real:** Un equipo implementa «Iniciar sesión con proveedor X» y acepta un `code` en `/callback` sin verificar `state`, o trata un `access_token` de OAuth como prueba de identidad del usuario sin saber para qué audiencia fue emitido.

> **Modelo mental:** Imagina aparcar en un hotel con valet: **OAuth** es la llave de aparcacoches que solo abre la puerta y arranca el coche con límite de velocidad, pero no abre la guantera (alcances o *scopes*); **OIDC** es el documento oficial sellado (`id_token`) que confirma quién es el dueño del coche. El parámetro **`state`** es un número de resguardo único que guardas antes de salir hacia el proveedor para comprobar al regreso que nadie te coló un callback falso.

#### Cómo funciona

```mermaid
flowchart LR
  App["Tu App (Client)"] -->|"1. Redirige con state + scope=openid"| IdP["Authorization Server (OIDC)"]
  IdP -->|"2. Usuario autentica y aprueba"| App
  App -->|"3. Verifica state y canjea code en backchannel"| IdP
  IdP -->|"4. Devuelve id_token + access_token"| App
```

1. **Separación de responsabilidades:** OAuth 2.1 eliminó los flujos inseguros antiguos (*Implicit Flow* con tokens en la URL `#access_token` y *Resource Owner Password Credentials*), consolidando **Authorization Code + PKCE** como el flujo único recomendado.
2. **OAuth vs OIDC:** Pidiendo el alcance `openid`, el proveedor devuelve además un **`id_token`** (JWT firmado dirigido a tu `client_id`) con los datos de identidad (`sub`, `email`).
3. **Protección con `state`:** Antes de redirigir, generas un `state` aleatorio vinculado a la sesión en cookie `HttpOnly`; al volver al `/callback`, comparas en tiempo constante antes de canjear el `code`.

#### Glosario del tema
- **OAuth 2.1:** Estándar moderno de autorización delegada que consolida las mejores prácticas de OAuth 2.0 y exige PKCE para clientes públicos y confidenciales.
- **OpenID Connect (OIDC):** Capa de identidad construida sobre OAuth que estandariza el `id_token` y el endpoint `/userinfo`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Auditoría de seguridad de una API web** · Carpeta `~/labs/seguridad/m4` · Archivo/entorno terminal en `~/labs/seguridad/m4` · Estado previo: arrancas limpio en `~/labs/seguridad/m4` tras completar la preparación inicial del capítulo · Ejecución: `node - << 'EOF'`.

Construye en Node.js la URL de autorización OIDC generando `state` y `nonce` aleatorios y validando la coincidencia exacta en el retorno del callback:

```bash
node - << 'EOF'
const crypto = require('node:crypto');

function iniciarLoginOIDC(sesion) {
  const state = crypto.randomBytes(24).toString('base64url');
  const nonce = crypto.randomBytes(24).toString('base64url');
  sesion.oidcState = state;
  sesion.oidcNonce = nonce;

  const url = new URL('https://idp.ejemplo.local/authorize');
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('client_id', 'app-web-01');
  url.searchParams.set('redirect_uri', 'https://app.midominio.com/callback');
  url.searchParams.set('scope', 'openid profile email');
  url.searchParams.set('state', state);
  url.searchParams.set('nonce', nonce);
  return url.toString();
}

function validarCallback(sesion, queryState) {
  const a = Buffer.from(sesion.oidcState || '');
  const b = Buffer.from(queryState || '');
  if (!a.length || a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    throw new Error('Callback rechazado: state invalido');
  }
  delete sesion.oidcState;
  return 'State valido -> seguro canjear el code';
}

const sesion = {};
console.log('URL Auth:', iniciarLoginOIDC(sesion));
console.log('Mismo state:', validarCallback(sesion, sesion.oidcState));
EOF
```

> **Salida esperada:** Muestra la URL completa con `response_type=code`, `scope=openid+profile+email`, `state` y `nonce`, seguida de `Mismo state: State valido -> seguro canjear el code`.

> **Trampa común:** Aceptar `redirect_uri` dinámicos mediante coincidencias parciales o wildcards en el servidor de autorización; un `redirect_uri` abierto permite robar el `code` enviándolo a un dominio externo. Registra siempre URIs exactas.

> **Si algo falla:**
> - **El callback falla al volver tras varios minutos:** Revisa que la cookie de sesión temporal del login tenga `SameSite=Lax` (no `Strict`), porque con `Strict` el navegador omite la cookie al regresar desde el dominio externo del proveedor de identidad.

> **Dudas frecuentes:**
> - *¿Para qué sirve `nonce` si ya envío `state`?* `state` vincula la petición HTTP del navegador con tu sesión para evitar CSRF en el callback; `nonce` viaja dentro del `id_token` firmado para evitar ataques de repetición (*replay*) de tokens.

#### Ejercicio verificable 1
¿Qué flujo obsoleto de OAuth 2.0 entregaba el `access_token` directamente en el fragmento `#` de la URL del navegador y fue eliminado en OAuth 2.1?

**Respuesta esperada:** Implicit Flow|flujo implícito|Implicit
</details>

### Tema 2: PKCE con S256 (`code_verifier` y `code_challenge`) contra interceptación de códigos · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar cómo un atacante local o app maliciosa puede interceptar un `authorization_code` en SPAs o apps móviles;
- generar un **`code_verifier`** aleatorio y transformarlo en **`code_challenge`** con `SHA-256` en Base64URL (`S256`);
- demostrar por qué OAuth 2.1 exige PKCE incluso cuando existe un `client_secret`.

> **Antes de seguir:** En aplicaciones móviles o frontend (clientes públicos), cualquiera puede inspeccionar el binario o el tráfico del navegador, así que no pueden guardar ningún secreto estático.

> **Problema real:** Una app móvil abre el navegador del sistema para iniciar sesión. Otra app maliciosa instalada en el mismo teléfono registra el mismo esquema `miapp://callback`, captura el `code` de autorización y lo canjea por un token sin conocer ningún secreto.

> **Modelo mental:** **PKCE** (*Proof Key for Code Exchange*) funciona como un candado de un solo uso: antes de salir hacia el proveedor, tu app crea una llave secreta temporal (**`code_verifier`**), fabrica un candado unidireccional calculando su hash SHA-256 (**`code_challenge`**) y envía solo el candado al pedir permiso. Aunque alguien robe el `code` en el camino de vuelta, el proveedor solo entregará el token final a quien presente la llave original (`code_verifier`) que encaja en ese candado.

#### Cómo funciona

```mermaid
flowchart LR
  App["App genera code_verifier secreto (256 bits)"] -->|"code_challenge = Base64URL(SHA256(verifier))"| Auth["1. Pide code enviando solo challenge + S256"]
  Auth -->|"2. Devuelve code"| App
  App -->|"3. POST /token con code + code_verifier"| IdP["IdP verifica SHA256(verifier) == challenge"]
```

1. **Generación del verificador:** Crea entre 43 y 128 caracteres aleatorios criptográficos seguros (`base64url` de 32 bytes).
2. **Método `S256` obligatorio:** Calcula el digest `SHA-256` del `code_verifier` en ASCII y codifícalo en Base64URL sin relleno `=` (`code_challenge_method=S256`). Nunca uses `plain`.
3. **Verificación en el intercambio:** Al recibir `POST /token`, el servidor aplica SHA-256 al `code_verifier` recibido y comprueba que coincide con el `code_challenge` guardado para ese `code`.

#### Glosario del tema
- **PKCE (Proof Key for Code Exchange):** Extensión de seguridad (RFC 7636) que vincula la solicitud de autorización inicial con la petición de intercambio de token mediante un desafío dinámico por sesión.
- **`code_challenge` (`S256`):** Hash SHA-256 codificado en Base64URL sin padding del `code_verifier` enviado públicamente al iniciar la autorización.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Auditoría de seguridad de una API web** · Carpeta `~/labs/seguridad/m4` · Archivo/entorno terminal en `~/labs/seguridad/m4` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/seguridad/m4` · Ejecución: `node - << 'EOF'`.

Implementa la generación y verificación exacta de PKCE S256 en Python o Node.js comprobando cómo el servidor de tokens valida el verificador original:

```bash
node - << 'EOF'
const crypto = require('node:crypto');

function base64Url(buf) {
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

const codeVerifier = base64Url(crypto.randomBytes(32));
const codeChallenge = base64Url(crypto.createHash('sha256').update(codeVerifier).digest());

// Simulación del Authorization Server al recibir POST /token
function verificarPKCE(verifierRecibido, challengeGuardado) {
  const calculado = base64Url(crypto.createHash('sha256').update(verifierRecibido).digest());
  return calculado === challengeGuardado;
}

console.log('verifier len:', codeVerifier.length);
console.log('challenge:   ', codeChallenge);
console.log('Verificador real:', verificarPKCE(codeVerifier, codeChallenge));
console.log('Atacante sin verifier:', verificarPKCE('intento-falso', codeChallenge));
EOF
```

> **Salida esperada:** Imprime `verifier len: 43`, el `challenge` Base64URL sin `=`, `Verificador real: true` y `Atacante sin verifier: false`.

> **Trampa común:** Dejar padding `=` al final o usar Base64 estándar (`+` y `/`) en lugar de Base64URL (`-` y `_`), lo que provoca fallos silenciosos `invalid_grant` contra proveedores reales.

> **Si algo falla:**
> - **Error `invalid_code_verifier` al probar contra un IdP real:** Verifica que haces el hash SHA-256 sobre los bytes ASCII de la cadena `code_verifier` y no sobre su representación decodificada en binario.

> **Dudas frecuentes:**
> - *¿Por qué nunca usar `code_challenge_method=plain`?* Porque `plain` envía el `code_verifier` sin hash dentro de la URL inicial, anulando por completo la protección si la petición o los logs son visibles.

#### Ejercicio verificable 2
En PKCE con método `S256`, ¿qué operación matemática aplica el Authorization Server sobre el `code_verifier` recibido en `POST /token` para compararlo con el `code_challenge` inicial?

**Respuesta esperada:** SHA-256 en Base64URL|SHA-256|SHA256
</details>

### Tema 3: Validación estricta de JWT: firma asimétrica (JWKS), `alg`, `iss`, `aud` y `exp` · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir entre **decodificar** un JWT (leer Base64) y **verificar** su firma criptográfica;
- detener ataques clásicos como **`alg=none`** y confusión de algoritmo (`RS256` -> `HS256`);
- exigir validación explícita de **`iss`** (emisor), **`aud`** (audiencia), **`exp`** (expiración) y **`nbf`**.

> **Antes de seguir:** Un JWT está formado por tres bloques Base64URL separados por puntos (`header.payload.signature`). Cualquiera en el mundo puede leer el `payload` sin clave salvo que sea JWE cifrado: **nunca guardes secretos en un JWT**.

> **Problema real:** Una API llama a `jwt.decode(token)` en lugar de `jwt.verify(...)`, o acepta el algoritmo declarado en el header del atacante (`alg: "none"` o `HS256` usando la clave pública `RS256` del servidor como secreto HMAC). El atacante fabrica un token con `"role": "admin"` y entra sin contraseña.

> **Modelo mental:** Un JWT es una carta escrita en papel transparente dentro de un sobre con un sello de lacre al final: cualquiera puede leerla (Base64URL no es cifrado), pero el **sello** demuestra que el emisor real la firmó. Verificar solo la firma sin comprobar **`aud`** es aceptar una entrada VIP válida del cine de al lado para entrar a tu concierto: la firma es auténtica, pero el boleto no era para tu servicio.

#### Cómo funciona

```mermaid
flowchart LR
  Tok["JWT entrante (header.payload.sig)"] --> Alg{"1. ¿alg está en lista blanca (ej. EdDSA/RS256)?"}
  Alg -->|"No (ej. none / HS256)"| Reject["Rechazar 401"]
  Alg -->|"Sí"| Sig{"2. Verificar firma con clave pública JWKS (por kid)"}
  Sig -->|"Falla"| Reject
  Sig -->|"Válida"| Claims{"3. ¿iss, aud y exp coinciden con este servicio?"}
  Claims -->|"Sí"| Ok["Petición autenticada"]
```

1. **Lista blanca de algoritmos en servidor:** Nunca leas `header.alg` para decidir cómo validar; fija tú mismo los algoritmos admitidos (`algorithms: ['RS256']` o `['EdDSA']`).
2. **Claves públicas rotables (JWKS):** El servidor de identidad publica sus claves activas en `/.well-known/jwks.json` indexadas por `kid`, permitiendo rotar claves sin reiniciar tus APIs.
3. **Claims obligatorios:** Valida siempre `iss` (quién lo emitió), `aud` (que el token sea específicamente para tu API), `exp` (con tolerancia de reloj <= 30 s) y `sub`.

#### Glosario del tema
- **JWT (JSON Web Token):** Formato compacto de token compuesto por cabecera, claims y firma/MAC (RFC 7519), firmado habitualmente con JWS.
- **JWKS (JSON Web Key Set):** Documento JSON publicado por un proveedor de identidad con las claves públicas vigentes para verificar firmas asimétricas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Auditoría de seguridad de una API web** · Carpeta `~/labs/seguridad/m4` · Archivo/entorno terminal en `~/labs/seguridad/m4` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/seguridad/m4` · Ejecución: `node - << 'EOF'`.

Implementa en Node.js nativo (`node:crypto`) un firmador y validador estricto de JWT `EdDSA` (Ed25519) rechazando explícitamente `alg=none`, firmas alteradas y audiencia errónea:

```bash
node - << 'EOF'
const crypto = require('node:crypto');
const { publicKey, privateKey } = crypto.generateKeyPairSync('ed25519');
const b64u = (d) => Buffer.from(d).toString('base64url');

function firmarJWT(claims) {
  const header = b64u(JSON.stringify({ alg: 'EdDSA', typ: 'JWT' }));
  const payload = b64u(JSON.stringify(claims));
  const data = `${header}.${payload}`;
  const sig = crypto.sign(null, Buffer.from(data), privateKey).toString('base64url');
  return `${data}.${sig}`;
}

function verificarJWT(token, esperadoIss, esperadoAud) {
  const partes = token.split('.');
  if (partes.length !== 3) throw new Error('Formato invalido');
  const [hB64, pB64, sB64] = partes;
  const header = JSON.parse(Buffer.from(hB64, 'base64url'));
  if (header.alg !== 'EdDSA') throw new Error('Algoritmo no permitido: ' + header.alg);

  const valido = crypto.verify(null, Buffer.from(`${hB64}.${pB64}`), publicKey, Buffer.from(sB64, 'base64url'));
  if (!valido) throw new Error('Firma invalida');

  const claims = JSON.parse(Buffer.from(pB64, 'base64url'));
  const ahora = Math.floor(Date.now() / 1000);
  if (claims.iss !== esperadoIss) throw new Error('Emisor invalido');
  if (claims.aud !== esperadoAud) throw new Error('Audiencia invalida');
  if (typeof claims.exp !== 'number' || claims.exp <= ahora) throw new Error('Token expirado');
  return claims;
}

const bueno = firmarJWT({ sub: 'u1', iss: 'https://auth.local', aud: 'api-pagos', exp: Math.floor(Date.now() / 1000) + 60 });
console.log('Valido:', verificarJWT(bueno, 'https://auth.local', 'api-pagos').sub);

const algNone = `${b64u(JSON.stringify({ alg: 'none' }))}.${bueno.split('.')[1]}.`;
try { verificarJWT(algNone, 'https://auth.local', 'api-pagos'); } catch (e) { console.log('Bloqueado:', e.message); }
try { verificarJWT(bueno, 'https://auth.local', 'otra-api'); } catch (e) { console.log('Bloqueado:', e.message); }
EOF
```

> **Salida esperada:** Imprime `Valido: u1`, `Bloqueado: Algoritmo no permitido: none` y `Bloqueado: Audiencia invalida`.

> **Trampa común:** Reemplazar `verify` por `decode` durante depuración y dejarlo así, o aceptar tokens de otro microservicio simplemente porque comparten el mismo `iss` aunque el `aud` pertenezca a otro producto.

> **Si algo falla:**
> - **Tokens válidos recién emitidos fallan por 1 o 2 segundos:** Considera un *clock skew* (desfase de reloj entre servidores) pequeño de máximo `30` segundos al validar `exp` y `nbf`.

> **Dudas frecuentes:**
> - *¿Puedo guardar el correo o el nombre en el JWT?* Sí, datos públicos o no sensibles para la sesión, asumiendo que cualquiera que intercepte o posea el token podrá leer sus claims en Base64URL.

#### Ejercicio verificable 3
Si una librería de JWT confía en el campo `alg` que viene dentro del propio token entrante, ¿qué dos ataques críticos quedan abiertos?

**Respuesta esperada:** alg=none y confusión de algoritmo|alg=none y HS256 con clave pública
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Verifica tu integración de identidad moderna revisando estos tres puntos:
1. Confirma que tu flujo OAuth 2.1 / OIDC usa `response_type=code`, valida `state` en el callback y utiliza `redirect_uri` exactas.
2. Asegúrate de generar un `code_verifier` de alta entropía y enviarlo transformado con `code_challenge_method=S256`.
3. Comprueba en tus tests negativos que tu verificador JWT rechaza tokens con `alg=none`, firma manipulada, `exp` vencido o `aud` de otra API.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Cliente PKCE S256 y validador estricto de JWT con pruebas de rechazo de tokens manipulados* en `~/labs/seguridad/m4`. En el [Módulo 5: Autorización, IDOR y SSRF](/curso/seguridad/5) tomarás exactamente esta base para construir **Control de acceso en APIs: RBAC/ABAC, prevención de BOLA/IDOR, Mass Assignment y SSRF**.
