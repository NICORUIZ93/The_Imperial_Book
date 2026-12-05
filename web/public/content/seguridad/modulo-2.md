# Módulo 2: Identidad moderna, OAuth 2.1, OIDC, PKCE y sesiones seguras

> Diseña autenticación moderna sin almacenar credenciales innecesarias, implementa Authorization Code Flow con PKCE y protege tokens y cookies frente a XSS, CSRF y secuestro de sesión.

## Aprende construyendo

### Tema 1: OAuth 2.1, OpenID Connect (OIDC) y flujo con PKCE · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir autorización delegada (**OAuth 2**) de autenticación de identidad (**OpenID Connect / ID Token**);
- explicar por qué OAuth 2.1 eliminó los flujos *Implicit* y *Resource Owner Password Credentials*;
- implementar generación y validación criptográfica de `code_verifier` y `code_challenge` (`S256`) en PKCE.

> **Problema real:** una aplicación SPA recibe el `access_token` directamente en el fragmento de la URL (`#access_token=...`, Implicit Flow); queda guardado en el historial del navegador, extensiones de terceros y cabeceras `Referer` de scripts externos, exponiendo cuentas de clientes.

> **Modelo mental:** OAuth 2 responde a *"¿qué puede hacer esta app con mis recursos?"* usando un `access_token`; OIDC añade una capa de identidad encima respondiendo *"¿quién es esta persona?"* mediante un `id_token` firmado. PKCE ata la petición inicial en el navegador con el intercambio final en backend usando un secreto de un solo uso hasheado con SHA-256.

#### Cómo funciona

```mermaid
sequenceDiagram
  App->>AuthServer: /authorize + code_challenge=SHA256(verifier) + state
  AuthServer-->>App: redirect ?code=XYZ&state=...
  App->>AuthServer: POST /token (code=XYZ + code_verifier)
  AuthServer-->>App: id_token + access_token + refresh_token
```

1. Antes de redirigir al usuario hacia `/authorize`, la app genera un `code_verifier` secreto, envía solo su huella `code_challenge` (`SHA-256` / `S256`) y añade un `state` aleatorio contra *Login CSRF*.
2. Tras autenticar al usuario, el `AuthServer` redirige de vuelta con un código efímero (`?code=XYZ`) y el mismo `state`, nunca con el `access_token` expuesto en la URL.
3. La app canjea ese código en `POST /token` revelando el `code_verifier` original; el servidor recalcula el hash y solo entrega `id_token`, `access_token` y `refresh_token` si coincide, neutralizando códigos interceptados.

#### Glosario del tema
- **PKCE (Proof Key for Code Exchange):** extensión obligatoria en OAuth 2.1 que protege el intercambio del código de autorización frente a interceptación mediante un par `code_verifier` / `code_challenge`.
- **`state` / `nonce`:** parámetros aleatorios de alta entropía que previenen ataques CSRF en el callback OAuth y ataques de repetición sobre el `id_token`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Genera el par criptográfico PKCE (`S256`) y el parámetro `state` en Node/TypeScript estándar:

```ts
import { createHash, randomBytes } from 'node:crypto';

function base64Url(buf: Buffer): string {
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

export function generarPkce() {
  const codeVerifier = base64Url(randomBytes(32));
  const codeChallenge = base64Url(createHash('sha256').update(codeVerifier).digest());
  const state = base64Url(randomBytes(16));
  return { codeVerifier, codeChallenge, codeChallengeMethod: 'S256', state };
}
```

> **Trampa común:** usar `code_challenge_method=plain` en lugar de `S256` o no validar que el `state` devuelto en el callback coincide exactamente con el generado al iniciar el login (abriendo la puerta a *Login CSRF*).

#### Ejercicio verificable 1
En PKCE, ¿qué algoritmo hash transforma el `code_verifier` para derivar el `code_challenge` antes de enviarlo en la URL hacia `/authorize`?

**Respuesta esperada:** SHA-256|S256
</details>

### Tema 2: Almacenamiento de tokens, cookies endurecidas y rotación de Refresh Tokens · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- evaluar riesgos de guardar tokens en `localStorage` frente al patrón *Backend-for-Frontend* (BFF) con cookies;
- configurar las banderas exactas `HttpOnly`, `Secure`, `SameSite=Lax` (o `Strict`) y prefijos `__Host-`;
- diseñar rotación automática de *Refresh Tokens* con detección de reuso tras robo.

> **Problema real:** guardas el JWT en `localStorage` para simplificar las llamadas del frontend; una sola librería npm comprometida en el bundle o un XSS menor ejecuta `localStorage.getItem('token')` y el atacante obtiene acceso permanente desde otro país.

> **Modelo mental:** todo código JavaScript en la pestaña comparte acceso total a `localStorage`. En contraste, una cookie `__Host-session` con `HttpOnly; Secure; SameSite=Lax` es completamente invisible para JavaScript y jamás sale fuera de HTTPS hacia otro origen sin control.

#### Cómo funciona

```mermaid
flowchart LR
  SPA["SPA Browser"] -->|"Cookie __Host-sid (HttpOnly, SameSite=Lax)"| BFF["BFF / API Gateway"]
  BFF -->|"Tokens OAuth almacenados en Redis/DB"| Auth["Servicios internos"]
```

Cuando un *Refresh Token* rotativo se usa una segunda vez, el servidor detecta robo o carrera maliciosa e invalida **toda la familia de sesiones** de ese usuario al instante.

#### Glosario del tema
- **Cookie `HttpOnly`:** cookie inaccesible desde `document.cookie` en JavaScript, bloqueando robo directo por XSS.
- **Refresh Token Rotation:** emisión de un nuevo refresh token en cada renovación invalidando el anterior; un segundo uso del antiguo dispara revocación total de la familia.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Genera una cabecera `Set-Cookie` con prefijo `__Host-` y verifica criterios de rotación de sesión:

```ts
export function construirCookieSesion(sessionId: string, maxAgeSec = 900): string {
  // __Host- exige Secure, Path=/ y prohíbe atributo Domain
  return `__Host-sid=${sessionId}; Path=/; Max-Age=${maxAgeSec}; HttpOnly; Secure; SameSite=Lax`;
}
```

> **Trampa común:** asignar `SameSite=None` sin necesidad real ni protección CSRF estricta, o emitir JWTs con vida útil de 7 días sin mecanismo de revocación cuando un usuario cambia su contraseña o cierra sesión.

#### Ejercicio verificable 2
¿Qué atributo de cookie impide que scripts JavaScript maliciosos lean la sesión a través de `document.cookie`?

**Respuesta esperada:** HttpOnly
</details>

### Tema 3: Validación estricta de JWT, `alg=none` y rotación de llaves JWKS · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- validar firma asimétrica (RS256/EdDSA) contra un endpoint JWKS cacheado y respetando `kid`;
- fijar explícitamente el conjunto permitido de algoritmos para bloquear ataques `alg=none` y *key confusion* (RS256 → HS256);
- exigir y verificar claims obligatorios (`iss`, `aud`, `exp`, `nbf`).

> **Problema real:** una API verifica JWT pasando la clave pública directamente a una librería antigua sin restringir `algorithms: ['RS256']`; un atacante firma un token falso usando HS256 con la llave pública RSA (que es pública) como secreto HMAC y el backend lo acepta como administrador.

> **Modelo mental:** nunca confíes en las cabeceras del token entrante (`alg`, `jku`, `x5u`) para decidir *cómo* verificarlo; el servidor receptor impone el algoritmo esperado, el emisor (`iss`) y la audiencia exacta (`aud`) a la que pertenece el token.

#### Cómo funciona

```mermaid
flowchart LR
  JWT["Bearer JWT (header.payload.sig)"] --> CheckAlg{"1. alg === RS256 / EdDSA?"}
  CheckAlg -->|"Sí"| JWKS["2. Buscar clave por kid en JWKS cacheado"]
  JWKS --> Sig["3. Verificar firma + iss + aud + exp"]
```

1. Cuando llega un `Bearer JWT` (`header.payload.sig`), el servidor impone primero su lista blanca de algoritmos (`RS256` o `EdDSA`) e ignora cualquier cabecera maliciosa como `alg=none` o un salto a `HS256` (*key confusion*).
2. A continuación extrae el `kid` para recuperar la llave pública correspondiente desde el documento **JWKS** cacheado (`/.well-known/jwks.json`), soportando rotación sin cortes.
3. Por último valida la firma criptográfica y exige que `iss`, `aud` y `exp` coincidan con el emisor, tu servicio exacto y la hora actual, impidiendo reutilizar tokens caducados o emitidos para otra API.

#### Glosario del tema
- **JWKS (JSON Web Key Set):** documento JSON público en `/.well-known/jwks.json` que expone las claves públicas actuales del proveedor de identidad identificadas por `kid`.
- **Claim `aud` (Audience):** identificador del servicio receptor previsto; impide reutilizar un token emitido para el servicio A contra el servicio B.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Implementa validación de políticas previas antes de confiar en cualquier claim de JWT:

```ts
export interface ClaimsMinimos {
  iss: string;
  aud: string | string[];
  exp: number;
  sub: string;
}

export function validarClaimsEstrictos(claims: ClaimsMinimos, emisorEsperado: string, audienciaEsperada: string): void {
  const ahoraSeg = Math.floor(Date.now() / 1000);
  if (claims.iss !== emisorEsperado) throw new Error('Emisor inválido');
  const auds = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (!auds.includes(audienciaEsperada)) throw new Error('Audiencia inválida');
  if (claims.exp <= ahoraSeg) throw new Error('Token expirado');
  if (!claims.sub) throw new Error('Subject ausente');
}
```

> **Trampa común:** usar `jwt.decode()` en lugar de `jwt.verify()` (decodificar base64 sin verificar la firma) o aceptar cualquier token válido emitido por el IdP sin comprobar que el `aud` corresponde realmente a tu microservicio.

#### Ejercicio verificable 3
Si recibes un JWT válido firmado por tu proveedor pero omites verificar el claim `aud`, ¿qué riesgo introduces?

**Respuesta esperada:** Que un token emitido para otro servicio sea aceptado por tu API|aceptación de tokens de otra audiencia
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Implementa y prueba en una app local o suite unitaria:
- Un generador de flujo Authorization Code + PKCE `S256` + `state`;
- Un emisor de cookies `__Host-sid` con `HttpOnly`, `Secure` y `SameSite=Lax`;
- Un validador estricto de JWT que rechace `alg=none`, emisor distinto y audiencia incorrecta con tests negativos explícitos.
