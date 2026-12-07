# Módulo 3: Autenticación moderna (JWT, OAuth2, OIDC, PKCE) y Autorización (RBAC/BOLA)

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Autenticación moderna (JWT, OAuth2, OIDC, PKCE) y Autorización (RBAC/BOLA)**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **JWT bien hecho: expiración corta, refresh token rotation y trampas fatales**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Autenticación moderna (JWT, OAuth2, OIDC, PKCE) y Autorización (RBAC/BOLA)**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La seguridad en aplicaciones parte de asumir que toda entrada externa es hostil y aplicar **defensa en profundidad**: validación estricta en el servidor, consultas parametrizadas, hashing lento para contraseñas (`Argon2`/`bcrypt`), control de acceso por recurso (evitando IDOR) y gestión segura de secretos. En este módulo aplicas exactamente ese principio al trabajar con **Autenticación moderna (JWT, OAuth2, OIDC, PKCE) y Autorización (RBAC/BOLA)**.

**Ficha conceptual (las 5 preguntas clave para Autenticación moderna (JWT, OAuth2, OIDC, PKCE) y Autorización (RBAC/BOLA)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Autenticación moderna (JWT, OAuth2, OIDC, PKCE) y Autorización (RBAC/BOLA)** dentro de `seguridad`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Autenticación moderna (JWT, OAuth2, OIDC, PKCE) y Autorización (RBAC/BOLA)** en proyectos de seguridad. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `seguridad`. |
| **Por qué se aplica aquí** | Porque dominar **Autenticación moderna (JWT, OAuth2, OIDC, PKCE) y Autorización (RBAC/BOLA)** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Autenticación moderna (JWT, OAuth2, OIDC, PKCE) y Autorización (RBAC/BOLA)**. |


### Tema 1: JWT bien hecho: expiración corta, refresh token rotation y trampas fatales · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- fijar la lista blanca de algoritmos (`rs256` / `es256`) en la verificación: Bloquea confusión de algoritmo (`alg: none` o `HS256` con clave pública)
- mantener access tokens cortos (5–15 min) y rotar refresh tokens en cada uso: Si roban un Refresh Token y se reutiliza, revocas toda la familia de tokens
- nunca incluir pii ni secretos en el payload del jwt: Cualquiera puede decodificar el Base64

**Problema real:** Un equipo guarda la dirección o permisos confidenciales dentro del payload JWT, usa expiración de 30 días y acepta `alg: "none"`.

**Modelo mental:** Usa **Access Tokens** cortos (5–15 min), **Refresh Tokens** rotados con detección de reutilización, valida SIEMPRE `alg` permitido + `exp` + `iss` + `aud`, y nunca pongas secretos dentro del payload.

#### Cómo funciona

```mermaid
flowchart LR
  JWT["JWT: Header.Payload.Signature"] --> Ver["Verificar firma + alg explícito + exp + iss + aud"]
```

1. **Fijar la lista blanca de algoritmos (`RS256` / `ES256`) en la verificación:** Bloquea confusión de algoritmo (`alg: none` o `HS256` con clave pública).
2. **Mantener Access Tokens cortos (5–15 min) y rotar Refresh Tokens en cada uso:** Si roban un Refresh Token y se reutiliza, revocas toda la familia de tokens.
3. **Nunca incluir PII ni secretos en el payload del JWT:** Cualquiera puede decodificar el Base64.

#### Conceptos clave
- **Refresh Token Rotation:** Emisión de un refresh token nuevo e invalidación del anterior en cada renovación, permitiendo detectar robos si el viejo se vuelve a usar.

[Laboratorio visual interactivo: Genera un par PKCE real y bloquea al atacante](/visuals/temas/seguridad/oauth2-pkce-hmac.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Guia JWT seguro lista
```

> **Trampa común:** Permitir revocar un usuario despedido pero tener Access Tokens válidos durante 7 días sin lista de revocación ni tokens cortos.

**Si algo falla:**
- **Nota:** Si tu app es un monolito web tradicional sin múltiples consumidores, las cookies de sesión respaldadas en Redis suelen ser más simples y revocables al instante que JWT.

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

**Problema real:** Una app móvil o SPA usa el antiguo *Implicit Flow* (`response_type=token`) dejando el access token expuesto en la URL del historial del navegador.

**Modelo mental:** **Authorization Code + PKCE** genera un secreto temporal (`code_verifier`) y envía su hash (`code_challenge`) al iniciar login: incluso si alguien intercepta el código en la redirección, no puede canjearlo sin el `code_verifier` original.

#### Cómo funciona

```mermaid
flowchart LR
  App["App genera verifier -> challenge"] -->|"Auth Code + challenge"| IdP["Proveedor OIDC"] -->|"code"| App
  App -->|"code + verifier"| Tok["Tokens seguros"]
```

1. **Usar siempre **Authorization Code Flow + PKCE** en SPAs, apps móviles y apps de escritorio:** El flujo *Implicit* está oficialmente deprecado en OAuth 2.1.
2. **Verificar el parámetro `state` (anti-CSRF) y `nonce` (OIDC):** Protege la redirección del callback.
3. **Validar estrictamente `redirect_uri` exacto en el servidor de identidad:** Evita robo de códigos por Open Redirect.

#### Conceptos clave
- **PKCE (Proof Key for Code Exchange):** Extensión obligatoria de OAuth 2.0/2.1 que protege el intercambio del código de autorización contra intercepción mediante `code_verifier` y `code_challenge`.
- **OIDC:** Capa de identidad sobre OAuth 2.0 que provee un `id_token` JWT estandarizado para autenticar usuarios.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
{ verifier: '...', challenge: '...', method: 'S256' }
```

> **Trampa común:** Incrustar un `client_secret` dentro de una app Flutter/React/Angular: los clientes públicos no pueden guardar secretos; para eso existe PKCE (o el patrón BFF).

**Si algo falla:**
- **OAuth 2.1:** Recomienda PKCE para TODOS los clientes, incluso servidores confidenciales.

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

**Problema real:** Un usuario autenticado cambia `/api/facturas/104` a `/api/facturas/105` y descarga la factura de otro cliente (**BOLA / IDOR**).

**Modelo mental:** Verifica autorización en **cada operación** del servidor combinando rol (**RBAC**) y propiedad/atributos (**ABAC**: `recurso.duenoId === usuario.sub`) —idealmente directo en la cláusula `WHERE` SQL.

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

#### Conceptos clave
- **BOLA / IDOR:** Vulnerabilidad crítica que permite a un usuario acceder o modificar objetos de otro usuario manipulando el identificador en la petición.
- **BFLA:** Broken Function Level Authorization: permitir a usuarios normales invocar endpoints administrativos o privilegiados.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Ajeno: false
Propio: true
```

**Trampa común:** Confiar en ocultar el botón «Eliminar» en React/Flutter sin comprobar el rol en el servidor.

**Si algo falla:**
- **Nota:** Escribe siempre una prueba negativa en CI por cada endpoint protegido verificando que un usuario ajeno recibe `403` (o `404`).

#### Ejercicio verificable 3
¿Qué diferencia hay entre BOLA (IDOR) y BFLA según el OWASP API Top 10?

**Respuesta esperada:** BOLA permite acceder a objetos de otro usuario cambiando el ID, mientras BFLA permite ejecutar funciones o endpoints privilegiados (como /admin) sin tener el rol requerido

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **JWT bien hecho: expiración corta, refresh token rotation y trampas fatales**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Autenticación moderna (JWT, OAuth2, OIDC, PKCE) y Autorización (RBAC/BOLA)** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un servicio compara contraseñas en texto plano o con `MD5`/`SHA-256` rápido en lugar de `bcrypt`/`Argon2id` con salt único.

#### Procedimiento recomendado antes de programar (Autenticación moderna (JWT, OAuth2, OIDC, PKCE) y Autorización (RBAC/BOLA))

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Autenticación moderna (JWT, OAuth2, OIDC, PKCE) y Autorización (RBAC/BOLA)** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Autenticación moderna (JWT, OAuth2, OIDC, PKCE) y Autorización (RBAC/BOLA)** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La seguridad defensiva valida entradas por lista blanca y usa consultas parametrizadas (evita inyección), almacena contraseñas con *hashing* lento y *salt* (`Argon2`/`bcrypt`), y exige tokens firmados con expiración corta y verificación estricta de firma/audiencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Prueba tanto el caso autorizado como entradas maliciosas/tokens expirados verificando rechazo explícito (`401`/`403`/`400`).

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Autenticación moderna (JWT, OAuth2, OIDC, PKCE) y Autorización (RBAC/BOLA)** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Autenticación moderna (JWT, OAuth2, OIDC, PKCE) y Autorización (RBAC/BOLA)** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La seguridad de aplicaciones valida entradas por lista blanca, usa consultas parametrizadas contra SQLi, cifra contraseñas con *hashing* lento y *salt* (`Argon2`/`bcrypt`) y exige autenticación/autorización explícita en cada endpoint.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Prueba casos autorizados, no autenticados (`401`) y sin permisos (`403`) verificando que no se filtren detalles internos.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Autenticación moderna (JWT, OAuth2, OIDC, PKCE) y Autorización (RBAC/BOLA)** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Autenticación moderna (JWT, OAuth2, OIDC, PKCE) y Autorización (RBAC/BOLA)** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La seguridad defensiva valida entradas por lista blanca y usa consultas parametrizadas (evita inyección), almacena contraseñas con *hashing* lento y *salt* (`Argon2`/`bcrypt`), y exige tokens firmados con expiración corta y verificación estricta de firma/audiencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Prueba tanto el caso autorizado como entradas maliciosas/tokens expirados verificando rechazo explícito (`401`/`403`/`400`).

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 2](/curso/seguridad/2) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 4](/curso/seguridad/4).
