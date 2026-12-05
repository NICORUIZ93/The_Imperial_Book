# Módulo 3: CSRF, CORS, cabeceras de seguridad y Content Security Policy

> **Tu punto de partida real:** Ya cerraste las inyecciones directas en base de datos, shell y DOM. Ahora abordas la frontera propia del navegador: evitar que un sitio externo abuse de tus cookies (CSRF), abrir CORS sin regalar acceso privado y blindar la respuesta HTTP con cabeceras modernas.

> **De dónde venimos:** En el [Módulo 2: Inyecciones y XSS](/curso/seguridad/2) cerraste *Suite comparativa de código vulnerable vs remediado para SQLi, Command Injection y XSS*. Ahora abres `~/labs/seguridad/m3` dentro del proyecto **Auditoría de seguridad de una API web** para dar el siguiente paso lógico: **CSRF, CORS, cabeceras de seguridad y Content Security Policy**.

## Aprende construyendo

### Tema 1: Cross-Site Request Forgery (CSRF): tokens anti-CSRF y defensa con `SameSite` · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar cómo un sitio externo puede disparar acciones en tu API aprovechando que el navegador adjunta cookies automáticamente;
- combinar `SameSite=Lax` con **tokens anti-CSRF** (*Synchronizer Token* o *Double Submit*);
- distinguir cuándo un endpoint con `Authorization: Bearer` no sufre CSRF y cuándo sí hay riesgo.

> **Antes de seguir:** Si tu sesión viaja en una cookie, el navegador la envía de manera automática sin preguntarte cuando cualquier página web hace un envío de formulario hacia tu dominio.

> **Problema real:** Tienes sesión iniciada en tu banco (`banco.local`). Visitas un blog malicioso que esconde un formulario `<form action="https://banco.local/transferir" method="POST">` y lo envía con JavaScript: tu navegador adjunta tu cookie `__Host-sid` y ejecuta la transferencia.

> **Modelo mental:** Tu navegador es un mensajero muy obediente: lleva tu credencial (la cookie) en cada sobre dirigido a `banco.local`, aunque quien haya redactado la carta sea un desconocido en otra pestaña. Un **token anti-CSRF** es un código secreto dentro del formulario original de `banco.local` que el desconocido no puede leer ni adivinar desde su sitio.

#### Cómo funciona

```mermaid
flowchart LR
  Evil["Sitio externo (evil.local)"] -->|"POST /transferir (sin leer token)"| Nav["Navegador adjunta Cookie si no hay SameSite"]
  Nav --> Srv["Servidor verifica Cookie + X-CSRF-Token"]
  Srv -->|"Token faltante o distinto"| Deny["403 Forbidden (Ataque bloqueado)"]
```

1. **Primera barrera (`SameSite=Lax`):** El navegador bloquea el envío automático de la cookie en peticiones `POST` o `fetch` originadas en dominios distintos.
2. **Segunda barrera (Token anti-CSRF):** Para operaciones mutadoras (`POST`, `PUT`, `DELETE`), el servidor exige un secreto criptográfico ligado a la sesión en una cabecera personalizada (`X-CSRF-Token`) o campo oculto.
3. **Endpoints que mutan estado:** Nunca uses `GET` para borrar datos o confirmar acciones, ya que `SameSite=Lax` sí permite cookies en navegaciones `GET` y una etiqueta `<img>` puede disparar un `GET`.

#### Glosario del tema
- **CSRF (Cross-Site Request Forgery):** Ataque que obliga al navegador autenticado de una víctima a enviar peticiones no deseadas hacia una aplicación donde mantiene sesión abierta.
- **Token anti-CSRF:** Valor aleatorio impredecible verificado por el servidor en cada operación mutadora para comprobar que la orden nació dentro de la propia aplicación.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Auditoría de seguridad de una API web** · Carpeta `~/labs/seguridad/m3` · Archivo/entorno terminal en `~/labs/seguridad/m3` · Estado previo: arrancas limpio en `~/labs/seguridad/m3` tras completar la preparación inicial del capítulo · Ejecución: `node -e "`.

Levanta un servidor Node.js de prueba que exija un token anti-CSRF válido en `POST /transferir` y comprueba con `curl` el rechazo `403` sin token frente al `200` con token:

```bash
node -e "
const http = require('node:http');
const crypto = require('node:crypto');
const csrfEsperado = crypto.randomBytes(16).toString('hex');

const srv = http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/transferir') {
    const token = req.headers['x-csrf-token'];
    if (token !== csrfEsperado) {
      res.writeHead(403); return res.end('CSRF invalido');
    }
    res.writeHead(200); return res.end('Transferencia autorizada');
  }
  res.end('ok');
});

srv.listen(0, '127.0.0.1', async () => {
  const base = 'http://127.0.0.1:' + srv.address().port;
  const r1 = await fetch(base + '/transferir', { method: 'POST' });
  const r2 = await fetch(base + '/transferir', { method: 'POST', headers: { 'x-csrf-token': csrfEsperado } });
  console.log('Sin token:', r1.status, await r1.text());
  console.log('Con token:', r2.status, await r2.text());
  srv.close();
});
"
```

> **Salida esperada:** Imprime `Sin token: 403 CSRF invalido` y `Con token: 200 Transferencia autorizada`.

> **Trampa común:** Desactivar la protección CSRF en toda la API pensando que basta con pedir `Content-Type: application/json`, mientras el servidor sigue aceptando `text/plain` o formularios simples sin preflight CORS.

> **Si algo falla:**
> - **El token anti-CSRF falla en pestañas paralelas:** Si regeneras el token en cada petición individual en vez de vincularlo a la sesión, la segunda pestaña abierta queda desincronizada.

> **Dudas frecuentes:**
> - *¿Una API que solo acepta `Authorization: Bearer <token>` sin cookies necesita tokens anti-CSRF?* No, porque el navegador nunca envía cabeceras `Authorization` automáticamente en peticiones de terceros; sin embargo, requiere proteger el token contra XSS.

#### Ejercicio verificable 1
¿Por qué nunca debes ejecutar cambios de estado (como cerrar cuenta o confirmar pagos) mediante una petición HTTP `GET`?

**Respuesta esperada:** Porque SameSite=Lax permite cookies en GET|GET puede dispararse desde enlaces o imágenes externas
</details>

### Tema 2: Política del mismo origen (SOP) y CORS bien configurado sin comodines peligrosos · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- definir qué constituye un **mismo origen** (*esquema + host + puerto*);
- explicar por qué **CORS** relaja una protección del navegador y nunca es un firewall del servidor;
- configurar una **lista blanca estricta de orígenes** evitando el reflejo ciego del `Origin` entrante.

> **Antes de seguir:** Si `app.miweb.com:443` llama a `api.miweb.com:443`, son orígenes distintos aunque pertenezcan a la misma empresa.

> **Problema real:** Un desarrollador ve un error de CORS en consola y copia de internet un middleware que responde `Access-Control-Allow-Origin: req.headers.origin` junto a `Access-Control-Allow-Credentials: true`. Ahora cualquier página maliciosa en internet puede hacer `fetch` autenticado con las cookies del usuario y leer toda la respuesta privada.

> **Modelo mental:** La **Política del Mismo Origen (SOP)** es una valla que impide por defecto que un vecino lea tus cartas a través de la ventana. **CORS** es un permiso firmado en tu respuesta HTTP diciendo al navegador: «deja que **únicamente** `https://app.miweb.com` lea esta respuesta». Si copias dinámicamente el nombre de cualquiera que toque la puerta, la valla desaparece.

#### Cómo funciona

```mermaid
flowchart LR
  Req["Navegador envía Origin: https://app.ejemplo.com"] --> Check{"¿Origin está en lista blanca exacta?"}
  Check -->|"Sí"| Allow["Responde Allow-Origin exacto + Vary: Origin"]
  Check -->|"No"| Block["Omite cabeceras CORS -> Navegador bloquea lectura"]
```

1. **Definición de origen:** Dos URLs comparten origen solo si coinciden exactamente en protocolo (`https`), dominio (`api.ejemplo.com`) y puerto (`443`).
2. **Preflight `OPTIONS`:** Peticiones con métodos como `PUT`/`DELETE` o cabeceras personalizadas disparan primero una consulta `OPTIONS` preguntando al servidor qué orígenes y cabeceras permite.
3. **Regla de oro:** Usa una lista blanca exacta de orígenes permitidos, incluye siempre `Vary: Origin` para no envenenar cachés y jamás devuelvas `*` junto a `Allow-Credentials: true`.

#### Glosario del tema
- **Same-Origin Policy (SOP):** Regla de seguridad del navegador que impide a scripts de un origen leer respuestas de otro origen sin autorización explícita.
- **CORS (Cross-Origin Resource Sharing):** Conjunto de cabeceras HTTP mediante las cuales un servidor indica al navegador qué orígenes externos pueden leer sus respuestas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Auditoría de seguridad de una API web** · Carpeta `~/labs/seguridad/m3` · Archivo/entorno terminal en `~/labs/seguridad/m3` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/seguridad/m3` · Ejecución: `node -e "`.

Implementa un middleware CORS estricto por lista blanca exacta y verifica con `fetch` cómo responde ante un origen autorizado frente a uno malicioso:

```bash
node -e "
const http = require('node:http');
const PERMITIDOS = new Set(['https://app.midominio.com']);

const srv = http.createServer((req, res) => {
  const origin = req.headers.origin;
  res.setHeader('Vary', 'Origin');
  if (origin && PERMITIDOS.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
  }
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
  res.end('datos');
});

srv.listen(0, '127.0.0.1', async () => {
  const url = 'http://127.0.0.1:' + srv.address().port;
  const ok = await fetch(url, { headers: { Origin: 'https://app.midominio.com' } });
  const malo = await fetch(url, { headers: { Origin: 'https://app.midominio.com.evil.com' } });
  console.log('Origen válido Allow-Origin:', ok.headers.get('access-control-allow-origin'));
  console.log('Origen trampa Allow-Origin:', malo.headers.get('access-control-allow-origin'));
  srv.close();
});
"
```

> **Salida esperada:** Imprime `Origen válido Allow-Origin: https://app.midominio.com` y `Origen trampa Allow-Origin: null`.

> **Trampa común:** Validar el origen usando `.endsWith('midominio.com')` o `.includes('midominio.com')`: un atacante registra `midominio.com.evil.com` o `fakemidominio.com` y pasa el filtro sin esfuerzo.

> **Si algo falla:**
> - **Bloqueo CORS aunque el `Origin` está permitido:** Comprueba que respondes `204` o `200` a las peticiones `OPTIONS` con `Access-Control-Allow-Methods` y `Access-Control-Allow-Headers` incluyendo las cabeceras que envía tu frontend (ej. `Content-Type`, `Authorization`).

> **Dudas frecuentes:**
> - *¿CORS impide que alguien llame a mi endpoint desde `curl` o Python?* No. CORS lo hace cumplir únicamente el navegador del usuario; para bloquear clientes no autorizados en la API necesitas autenticación y autorización en servidor.

#### Ejercicio verificable 2
¿Por qué la cabecera `Access-Control-Allow-Origin` debe evaluarse contra un `Set` o coincidencia exacta de origen y nunca con `.includes('midominio.com')`?

**Respuesta esperada:** Porque un atacante puede registrar un dominio que contenga esa subcadena como midominio.com.evil.com
</details>

### Tema 3: Cabeceras defensivas en producción: HSTS, `X-Content-Type-Options` y CSP con nonce · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- configurar cabeceras esenciales de defensa en profundidad (**HSTS**, **`X-Content-Type-Options: nosniff`**, **`Referrer-Policy`**);
- construir una **Content Security Policy (CSP)** restrictiva que bloquee scripts inyectados;
- sustituir `'unsafe-inline'` por un **nonce criptográfico por petición**.

> **Antes de seguir:** Las cabeceras HTTP defensivas son cinturones de seguridad: no sustituyen arreglar un fallo XSS, pero si ocurre un olvido en el código, la CSP evita que el script inyectado llegue a ejecutarse.

> **Problema real:** Un atacante logra colar `<script>robar()</script>` en una plantilla vieja o sube un archivo `.txt` que contiene HTML pensando que el navegador lo adivinará como página web. Sin cabeceras defensivas, el navegador ejecuta el script sin oponer resistencia.

> **Modelo mental:** La **Content Security Policy (CSP)** es la lista de invitados en la puerta del navegador: incluso si alguien desliza un `<script>` dentro del HTML, el navegador revisa la lista de CSP y dice: «no vienes del dominio oficial ni traes el pase secreto (`nonce`) de esta petición, así que no entras».

#### Cómo funciona

```mermaid
flowchart LR
  Srv["Servidor genera nonce aleatorio por respuesta"] --> Header["Header: Content-Security-Policy: script-src 'self' 'nonce-XYZ'"]
  Srv --> Html["HTML: <script nonce='XYZ'>...</script>"]
  Iny["Script inyectado sin nonce"] -->|"Bloqueado por navegador"| Block["Ejecución detenida + reporte CSP"]
```

1. **`Strict-Transport-Security` (HSTS):** Indica al navegador recordar durante meses (`max-age=31536000`) que ese dominio solo puede visitarse por HTTPS, frenando ataques de degradación en Wi-Fi públicas.
2. **`X-Content-Type-Options: nosniff`:** Prohíbe que el navegador adivine el tipo MIME de un archivo (evita que un `.jpg` con HTML dentro se ejecute como documento).
3. **`Content-Security-Policy` con nonce:** En lugar de habilitar `'unsafe-inline'`, genera un `nonce` distinto por respuesta HTTP; solo las etiquetas `<script nonce="...">` autorizadas pueden ejecutarse.

#### Glosario del tema
- **HSTS (HTTP Strict Transport Security):** Cabecera que fuerza al navegador a transformar automáticamente cualquier enlace `http://` futuro al dominio en `https://`.
- **CSP (Content Security Policy):** Política declarativa enviada en cabecera HTTP para restringir desde dónde puede cargar scripts, estilos, imágenes o conexiones una página.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Auditoría de seguridad de una API web** · Carpeta `~/labs/seguridad/m3` · Archivo/entorno terminal en `~/labs/seguridad/m3` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/seguridad/m3` · Ejecución: `node -e "`.

Genera en Node.js las cabeceras defensivas completas con un nonce criptográfico único por petición y compruébalas en consola:

```bash
node -e "
const http = require('node:http');
const crypto = require('node:crypto');

const srv = http.createServer((req, res) => {
  const nonce = crypto.randomBytes(16).toString('base64');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Content-Security-Policy', \"default-src 'self'; script-src 'self' 'nonce-\" + nonce + \"'; object-src 'none'; base-uri 'self'\");
  res.end('<script nonce=\"' + nonce + '\">console.log(\"legitimo\")</script>');
});

srv.listen(0, '127.0.0.1', async () => {
  const r = await fetch('http://127.0.0.1:' + srv.address().port);
  console.log('CSP:', r.headers.get('content-security-policy'));
  console.log('HSTS:', r.headers.get('strict-transport-security'));
  console.log('NoSniff:', r.headers.get('x-content-type-options'));
  srv.close();
});
"
```

> **Salida esperada:** Imprime las tres cabeceras configuradas, incluyendo un `nonce-...` único distinto en cada respuesta.

> **Trampa común:** Poner `'unsafe-inline'` en `script-src` para «quitar errores de consola rápido» o reutilizar el mismo `nonce` fijo para todas las peticiones (si el `nonce` es estático, el atacante lo lee y lo copia en su payload).

> **Si algo falla:**
> - **Una CSP nueva rompe widgets legítimos al activarse de golpe:** Empieza desplegando `Content-Security-Policy-Report-Only` durante unos días para recoger qué recursos reales se bloquearían antes de pasar a modo estricto.

> **Dudas frecuentes:**
> - *¿Para qué sirve `base-uri 'self'` y `object-src 'none'` en la CSP?* `object-src 'none'` desactiva plugins obsoletos como Flash/objetos embebidos, y `base-uri 'self'` evita que un atacante inyecte `<base href="https://evil.com/">` secuestrando scripts relativos.

#### Ejercicio verificable 3
¿Qué cabecera impide que un navegador intente «adivinar» el tipo de contenido MIME de un archivo estático subido por un usuario?

**Respuesta esperada:** X-Content-Type-Options: nosniff|nosniff
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Audita las respuestas HTTP de tu aplicación o proxy inverso confirmando:
1. Que las acciones que cambian datos usan métodos `POST`/`PUT`/`DELETE` y exigen protección anti-CSRF si dependen de cookies.
2. Que CORS utiliza coincidencia exacta de origen en lista blanca junto a `Vary: Origin`.
3. Que tus respuestas HTML envían `X-Content-Type-Options: nosniff`, `Strict-Transport-Security` y una `Content-Security-Policy` sin `'unsafe-inline'` en `script-src`.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Middleware de cabeceras defensivas, lista blanca CORS y prueba negativa de protección CSRF* en `~/labs/seguridad/m3`. En el [Módulo 4: OAuth 2.1, PKCE y JWT](/curso/seguridad/4) tomarás exactamente esta base para construir **Identidad moderna: OAuth 2.1, OpenID Connect, PKCE y JWT estricto**.
