# Módulo 3: Autenticación moderna (JWT, OAuth2, OIDC, PKCE) y Autorización (RBAC/BOLA)

> **De dónde venimos:** En el [Módulo 2: Contraseñas y Sesiones](/curso/seguridad/2) dejaste listo en `~/labs/seguridad/aurora-sec`: *Módulo verificable src/06_passwords.mjs usando crypto.scrypt con sal aleatoria y tiempo constante*. Seguimos trabajando dentro de **la misma carpeta `~/labs/seguridad/aurora-sec`** de **Tienda Aurora Seguridad (aurora-sec)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Autenticación moderna (JWT, OAuth2, OIDC, PKCE) y Autorización (RBAC/BOLA)**.

## Aprende construyendo

### Tema 1: JWT bien hecho: expiración corta, refresh token rotation y trampas fatales · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- fijar la lista blanca de algoritmos (`rs256` / `es256`) en la verificación: Bloquea confusión de algoritmo (`alg: none` o `HS256` con clave pública)
- mantener access tokens cortos (5–15 min) y rotar refresh tokens en cada uso: Si roban un Refresh Token y se reutiliza, revocas toda la familia de tokens
- nunca incluir pii ni secretos en el payload del jwt: Cualquiera puede decodificar el Base64

> **Antes de empezar:** Un JWT no está cifrado (su payload es Base64 legible por cualquiera); solo está **firmado** para garantizar integridad.

> **Problema real:** Un equipo guarda la dirección o permisos confidenciales dentro del payload JWT, usa expiración de 30 días y acepta `alg: "none"`.

> **Modelo mental:** Usa **Access Tokens** cortos (5–15 min), **Refresh Tokens** rotados con detección de reutilización, valida SIEMPRE `alg` permitido + `exp` + `iss` + `aud`, y nunca pongas secretos dentro del payload.

#### Cómo funciona

```mermaid
flowchart LR
  JWT["JWT: Header.Payload.Signature"] --> Ver["Verificar firma + alg explícito + exp + iss + aud"]
```

1. **Fijar la lista blanca de algoritmos (`RS256` / `ES256`) en la verificación:** Bloquea confusión de algoritmo (`alg: none` o `HS256` con clave pública).
2. **Mantener Access Tokens cortos (5–15 min) y rotar Refresh Tokens en cada uso:** Si roban un Refresh Token y se reutiliza, revocas toda la familia de tokens.
3. **Nunca incluir PII ni secretos en el payload del JWT:** Cualquiera puede decodificar el Base64.

#### Glosario del tema
- **Refresh Token Rotation:** Emisión de un refresh token nuevo e invalidación del anterior en cada renovación, permitiendo detectar robos si el viejo se vuelve a usar.


[Laboratorio visual interactivo: Genera un par PKCE real y bloquea al atacante](/visuals/temas/seguridad/oauth2-pkce-hmac.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Seguridad (aurora-sec)** · Carpeta única `~/labs/seguridad/aurora-sec` · Archivo que creas o editas ahora: `docs/jwt-seguro.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/seguridad/aurora-sec`: `docs/login-seguro.md` · Comando para probarlo: `test -f docs/jwt-seguro.md && echo "Guia JWT seguro lista"`.

Asegúrate de estar dentro de `~/labs/seguridad/aurora-sec` y crea o actualiza `docs/jwt-seguro.md`:

```markdown
# Reglas de oro para JWT
1. El payload es Base64 legible: nunca guardes contraseñas ni datos sensibles.
2. Verificar siempre firma, `algorithms` explícito, `exp`, `iss` y `aud`.
3. Access token corto (5–15 min) + Refresh Token con rotación y revocación.
```

Ejecuta en tu terminal dentro de `~/labs/seguridad/aurora-sec`:

```bash
test -f docs/jwt-seguro.md && echo "Guia JWT seguro lista"
```

Evitas los 4 errores que causan el 95 % de fallos con JWT.

> **Salida esperada:**
> ```text
> Guia JWT seguro lista
> ```

> **Trampa común:** Permitir revocar un usuario despedido pero tener Access Tokens válidos durante 7 días sin lista de revocación ni tokens cortos.

> **Si algo falla:**
> - **Nota:** Si tu app es un monolito web tradicional sin múltiples consumidores, las cookies de sesión respaldadas en Redis suelen ser más simples y revocables al instante que JWT.

> **Dudas frecuentes:**
> - *¿Qué es JWKS?* Un endpoint público (`/.well-known/jwks.json`) que publica las claves públicas actuales para validar JWTs rotando llaves sin cortes.

#### Ejercicio verificable 1
¿Por qué nunca debes guardar información confidencial (como número de tarjeta o contraseña) dentro del payload de un JWT estándar?

**Respuesta esperada:** Porque el payload solo está codificado en Base64Url y cualquiera que tenga el token puede leerlo sin conocer la clave de firma

</details>

### Tema 2: OAuth 2.0 + OIDC + PKCE: el estándar seguro para Web y Apps Móviles · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar siempre **authorization code flow + pkce** en spas, apps móviles y apps de escritorio: El flujo *Implicit* está oficialmente deprecado en OAuth 2.1
- verificar el parámetro `state` (anti-csrf) y `nonce` (oidc): Protege la redirección del callback
- validar estrictamente `redirect_uri` exacto en el servidor de identidad: Evita robo de códigos por Open Redirect

> **Antes de empezar:** OAuth 2.0 es para **autorización** delegada («esta app puede leer tu calendario»); **OpenID Connect (OIDC)** añade encima la capa de **autenticación** («quién es el usuario» mediante el `id_token`).

> **Problema real:** Una app móvil o SPA usa el antiguo *Implicit Flow* (`response_type=token`) dejando el access token expuesto en la URL del historial del navegador.

> **Modelo mental:** **Authorization Code + PKCE** genera un secreto temporal (`code_verifier`) y envía su hash (`code_challenge`) al iniciar login: incluso si alguien intercepta el código en la redirección, no puede canjearlo sin el `code_verifier` original.

#### Cómo funciona

```mermaid
flowchart LR
  App["App genera verifier -> challenge"] -->|"Auth Code + challenge"| IdP["Proveedor OIDC"] -->|"code"| App
  App -->|"code + verifier"| Tok["Tokens seguros"]
```

1. **Usar siempre **Authorization Code Flow + PKCE** en SPAs, apps móviles y apps de escritorio:** El flujo *Implicit* está oficialmente deprecado en OAuth 2.1.
2. **Verificar el parámetro `state` (anti-CSRF) y `nonce` (OIDC):** Protege la redirección del callback.
3. **Validar estrictamente `redirect_uri` exacto en el servidor de identidad:** Evita robo de códigos por Open Redirect.

#### Glosario del tema
- **PKCE (Proof Key for Code Exchange):** Extensión obligatoria de OAuth 2.0/2.1 que protege el intercambio del código de autorización contra intercepción mediante `code_verifier` y `code_challenge`.
- **OIDC:** Capa de identidad sobre OAuth 2.0 que provee un `id_token` JWT estandarizado para autenticar usuarios.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Seguridad (aurora-sec)** · Carpeta única `~/labs/seguridad/aurora-sec` · Archivo que creas o editas ahora: `src/08_pkce.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/seguridad/aurora-sec`: `src/01_tokens_seguros.mjs` · Comando para probarlo: `node src/08_pkce.mjs`.

Asegúrate de estar dentro de `~/labs/seguridad/aurora-sec` y crea o actualiza `src/08_pkce.mjs`:

```js
import crypto from 'node:crypto';

export function crearParPkce() {
  const verifier = crypto.randomBytes(32).toString('base64url');
  const challenge = crypto.createHash('sha256').update(verifier).digest('base64url');
  return { verifier, challenge, method: 'S256' };
}

console.log(crearParPkce());
```

Ejecuta en tu terminal dentro de `~/labs/seguridad/aurora-sec`:

```bash
node src/08_pkce.mjs
```

Implementaste en 4 líneas la criptografía exacta de PKCE (`S256`) exigida por OAuth 2.1.

> **Salida esperada:**
> ```text
> { verifier: '...', challenge: '...', method: 'S256' }
> ```

> **Trampa común:** Incrustar un `client_secret` dentro de una app Flutter/React/Angular: los clientes públicos no pueden guardar secretos; para eso existe PKCE (o el patrón BFF).

> **Si algo falla:**
> - **OAuth 2.1:** Recomienda PKCE para TODOS los clientes, incluso servidores confidenciales.

> **Dudas frecuentes:**
> - *¿Qué es BFF en SPAs?* Un pequeño backend que custodia los tokens OAuth2 en sesión `HttpOnly` para que el navegador nunca vea tokens en JS.

#### Ejercicio verificable 2
¿Qué problema resuelve el par `code_verifier` / `code_challenge` de PKCE en OAuth 2.0/2.1?

**Respuesta esperada:** Impide que un atacante que intercepte el código de autorización en la redirección pueda canjearlo por tokens sin poseer el verifier original

</details>

### Tema 3: Autorización (RBAC / ABAC) y erradicar BOLA/IDOR (OWASP API #1) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- comprobar propiedad del objeto en cada lectura, edición y borrado: Bloquea BOLA (#1 OWASP API Security)
- también comprobar permisos a nivel de función (*bfla*) en endpoints `/admin/*`: Ninguna ruta administrativa queda abierta solo porque está oculta en el menú
- probar la política en `src/09_bola_rbac.mjs`: Verificación ejecutable directa

> **Antes de empezar:** Autenticación responde «¿quién eres?»; Autorización responde «¿tienes permiso sobre ESTE recurso exacto?».

> **Problema real:** Un usuario autenticado cambia `/api/facturas/104` a `/api/facturas/105` y descarga la factura de otro cliente (**BOLA / IDOR**).

> **Modelo mental:** Verifica autorización en **cada operación** del servidor combinando rol (**RBAC**) y propiedad/atributos (**ABAC**: `recurso.duenoId === usuario.sub`) —idealmente directo en la cláusula `WHERE` SQL.

#### Cómo funciona

```mermaid
flowchart LR
  Req["GET /pedidos/105 (user=ana)"] --> Pol{"¿es dueño O ADMIN?"}
  Pol -->|"Sí"| Ok["200 OK"]
  Pol -->|"No"| F403["403 Forbidden"]
```

1. **Comprobar propiedad del objeto en cada lectura, edición y borrado:** Bloquea BOLA (#1 OWASP API Security).
2. **También comprobar permisos a nivel de función (*BFLA*) en endpoints `/admin/*`:** Ninguna ruta administrativa queda abierta solo porque está oculta en el menú.
3. **Probar la política en `src/09_bola_rbac.mjs`:** Verificación ejecutable directa.

#### Glosario del tema
- **BOLA / IDOR:** Vulnerabilidad crítica que permite a un usuario acceder o modificar objetos de otro usuario manipulando el identificador en la petición.
- **BFLA:** Broken Function Level Authorization: permitir a usuarios normales invocar endpoints administrativos o privilegiados.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Seguridad (aurora-sec)** · Carpeta única `~/labs/seguridad/aurora-sec` · Archivo que creas o editas ahora: `src/09_bola_rbac.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/seguridad/aurora-sec`: `src/02_fail_closed.mjs` · Comando para probarlo: `node src/09_bola_rbac.mjs`.

Asegúrate de estar dentro de `~/labs/seguridad/aurora-sec` y crea o actualiza `src/09_bola_rbac.mjs`:

```js
export function puedeVerPedido(usuario, pedido) {
  if (!usuario?.sub || !pedido?.clienteId) return false;
  return usuario.roles?.includes('ADMIN') || usuario.sub === pedido.clienteId;
}
console.log('Ajeno:', puedeVerPedido({ sub: 'ana', roles: ['CLIENTE'] }, { clienteId: 'luis' }));
console.log('Propio:', puedeVerPedido({ sub: 'ana', roles: ['CLIENTE'] }, { clienteId: 'ana' }));
```

Ejecuta en tu terminal dentro de `~/labs/seguridad/aurora-sec`:

```bash
node src/09_bola_rbac.mjs
```

Política centralizada, clara y fácil de cubrir con pruebas unitarias de seguridad.

> **Salida esperada:**
> ```text
> Ajeno: false
> Propio: true
> ```

> **Trampa común:** Confiar en ocultar el botón «Eliminar» en React/Flutter sin comprobar el rol en el servidor.

> **Si algo falla:**
> - **Nota:** Escribe siempre una prueba negativa en CI por cada endpoint protegido verificando que un usuario ajeno recibe `403` (o `404`).

> **Dudas frecuentes:**
> - *¿Cuándo usar ABAC?* Cuando el permiso depende de atributos dinámicos (ej. horario, país, estado del pedido o pertenencia a una organización multi-tenant).

#### Ejercicio verificable 3
¿Qué diferencia hay entre BOLA (IDOR) y BFLA según el OWASP API Top 10?

**Respuesta esperada:** BOLA permite acceder a objetos de otro usuario cambiando el ID, mientras BFLA permite ejecutar funciones o endpoints privilegiados (como /admin) sin tener el rol requerido

</details>

> **Hacia dónde vamos:** Ya tienes listo *Validador estricto de acceso BOLA/RBAC y guía OAuth2+PKCE en aurora-sec* dentro de `~/labs/seguridad/aurora-sec`. En el [Módulo 4: Inyecciones y SSRF](/curso/seguridad/4) continuaremos sobre estos mismos archivos para avanzar a **Inyecciones (SQLi, Command Injection, SSRF) y validación estricta**.
