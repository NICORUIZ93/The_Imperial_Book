# Módulo 8: Seguridad en microservicios Node: JWT, cabeceras, CORS y OWASP

> **De dónde venimos:** En el [Módulo 7: Resiliencia Node](/curso/node-microservices/7) dejaste listo en `~/labs/node-microservices/aurora-node-ms`: *Módulo de resiliencia en node-pedidos con retry + jitter y máquina de estados Circuit Breaker*. Seguimos trabajando dentro de **la misma carpeta `~/labs/node-microservices/aurora-node-ms`** de **Tienda Aurora Microservicios (aurora-ms)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Ruta Node · Seguridad en microservicios Node: JWT, cabeceras, CORS y OWASP**.

## Aprende construyendo

### Tema 1: Verificación estricta de JWT y prevención de algoritmos inseguros · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- extraer el token solo de `authorization: bearer ...`: Nunca aceptes JWT en query strings (`?token=...`) porque quedan grabados en logs
- fijar `algorithms: ["rs256"]` (o `hs256`) explícitamente: Bloquea ataques de confusión de algoritmo (`alg: "none"`)
- validar `exp`, `iss` y `aud`: Evita reutilizar tokens caducados o de otra aplicación

> **Antes de empezar:** Decodificar un JWT con base64 NO valida nada: cualquiera puede fabricar un payload falso si no compruebas la firma criptográfica y la expiración.

> **Problema real:** Un servicio usa `jwt.decode(token)` en lugar de `jwt.verify(...)` y acepta tokens falsificados con `role: "ADMIN"`.

> **Modelo mental:** Un JWT sin verificar firma es como un billete fotocopiado: solo es válido cuando compruebas su sello criptográfico (`verify`), el algoritmo permitido (`RS256`/`HS256`), el emisor (`iss`) y la fecha (`exp`).

#### Cómo funciona

```mermaid
flowchart LR
  Hdr["Authorization: Bearer <jwt>"] --> Ver["Verificar firma + alg + exp + iss"]
  Ver -->|"OK"| Req["req.usuario = { sub, roles }"]
  Ver -->|"Inválido"| U401["401 Unauthorized"]
```

1. **Extraer el token solo de `Authorization: Bearer ...`:** Nunca aceptes JWT en query strings (`?token=...`) porque quedan grabados en logs.
2. **Fijar `algorithms: ["RS256"]` (o `HS256`) explícitamente:** Bloquea ataques de confusión de algoritmo (`alg: "none"`).
3. **Validar `exp`, `iss` y `aud`:** Evita reutilizar tokens caducados o de otra aplicación.

#### Glosario del tema
- **JWT (JSON Web Token):** Token firmado digitalmente que transporta identidad (`sub`), permisos y expiración (`exp`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/node-microservices/aurora-node-ms` · Archivo que creas o editas ahora: `node-pedidos/auth-bearer.mjs` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/node-microservices/aurora-node-ms`: `node-pedidos/package.json` · Comando para probarlo: `node --check node-pedidos/auth-bearer.mjs`.

Asegúrate de estar dentro de `~/labs/node-microservices/aurora-node-ms` y crea o actualiza `node-pedidos/auth-bearer.mjs`:

```js
export function extraerBearerToken(headers = {}) {
  const auth = headers.authorization ?? headers.Authorization ?? '';
  if (!auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  return token.length > 0 ? token : null;
}
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
node --check node-pedidos/auth-bearer.mjs
```

Separar la extracción del token te permite rechazar cabeceras malformadas con `401 Unauthorized` antes siquiera de invocar a `jose` o `jsonwebtoken`.

> **Salida esperada:**
> ```text
> Sintaxis válida en auth-bearer.mjs
> ```

> **Trampa común:** Guardar secretos JWT cortos (`"123456"`) o aceptar tokens sin fecha de expiración (`exp`).

> **Si algo falla:**
> - **Reloj desfasado entre servidores:** Permite una tolerancia mínima (`clockTolerance: 5` segundos) en la verificación.

> **Dudas frecuentes:**
> - *¿`jsonwebtoken` o `jose`?* `jose` es moderno, sin dependencias, soporta WebCrypto nativo y JWKS remotos con caché.

#### Ejercicio verificable 1
¿Por qué nunca debes usar `jwt.decode(...)` en lugar de `jwt.verify(...)` para autenticar peticiones?

**Respuesta esperada:** Porque decode solo lee el base64 sin comprobar la firma criptográfica ni la expiración, permitiendo tokens falsificados

</details>

### Tema 2: Control de propiedad (prevenir BOLA/IDOR) en cada consulta · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- tomar `clienteid` siempre del jwt verificado: Nunca confíes en un `clienteId` enviado dentro del body o URL sin verificar
- comprobar pertenencia en el servicio o directo en el `where` sql: `WHERE id = $1 AND cliente_id = $2` blinda la consulta
- responder `403 forbidden` (o `404`) ante acceso ajeno: Diferencia clara frente a `401 Unauthorized`

> **Antes de empezar:** Que un usuario tenga un JWT válido solo demuestra quién es (`401`), NO que tenga permiso para ver el pedido de otro cliente (`403`).

> **Problema real:** Ana entra a `/api/v1/pedidos/ped-99` (que pertenece a Luis) y el servidor le devuelve la dirección y tarjeta de Luis.

> **Modelo mental:** Prevenir **BOLA** es comprobar siempre en el servidor: «¿el dueño de este pedido coincide con `usuario.sub` (o tiene rol `ADMIN`)?».

#### Cómo funciona

```mermaid
flowchart LR
  Req["GET /pedidos/99 (usuario=ana)"] --> Own{"¿pedido.clienteId === ana?"}
  Own -->|"Sí"| Ok["200 OK"]
  Own -->|"No"| F403["403 Forbidden"]
```

1. **Tomar `clienteId` siempre del JWT verificado:** Nunca confíes en un `clienteId` enviado dentro del body o URL sin verificar.
2. **Comprobar pertenencia en el servicio o directo en el `WHERE` SQL:** `WHERE id = $1 AND cliente_id = $2` blinda la consulta.
3. **Responder `403 Forbidden` (o `404`) ante acceso ajeno:** Diferencia clara frente a `401 Unauthorized`.

#### Glosario del tema
- **BOLA (Broken Object Level Authorization):** Vulnerabilidad #1 de OWASP API: permitir leer o modificar objetos ajenos cambiando el ID en la URL.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/node-microservices/aurora-node-ms` · Archivo que creas o editas ahora: `node-pedidos/autorizacion-bola.mjs` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/node-microservices/aurora-node-ms`: `node-pedidos/package.json` · Comando para probarlo: `node --check node-pedidos/autorizacion-bola.mjs`.

Asegúrate de estar dentro de `~/labs/node-microservices/aurora-node-ms` y crea o actualiza `node-pedidos/autorizacion-bola.mjs`:

```js
export function puedeAccederPedido(usuario, pedido) {
  if (!usuario?.sub || !pedido?.clienteId) return false;
  if (Array.isArray(usuario.roles) && usuario.roles.includes('ADMIN')) return true;
  return usuario.sub === pedido.clienteId;
}
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
node --check node-pedidos/autorizacion-bola.mjs
```

Esta función pura de 4 líneas es la guardia central que impide fugas de datos entre clientes.

> **Salida esperada:**
> ```text
> Sintaxis válida en autorizacion-bola.mjs
> ```

> **Trampa común:** Pensar que usar UUID en vez de `1, 2, 3` reemplaza la verificación de permisos: ocultar el ID nunca sustituye la autorización.

> **Si algo falla:**
> - **Diferencia `401` vs `403`:** `401` = no estás autenticado (falta o venció el token); `403` = estás autenticado pero no tienes permiso.

> **Dudas frecuentes:**
> - *¿Y si una consulta NoSQL recibe `{"$ne": ""}`?* Valida siempre con DTO estricto que cada parámetro sea un `string` primitivo, nunca un objeto arbitrario.

#### Ejercicio verificable 2
¿Qué es una vulnerabilidad BOLA/IDOR y cómo se previene en `node-pedidos`?

**Respuesta esperada:** Es acceder a recursos de otro usuario cambiando el ID; se previene verificando siempre que el recurso pertenece al usuario autenticado del JWT

</details>

### Tema 3: Cabeceras de seguridad (estilo Helmet) y política CORS estricta · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- definir una lista blanca explícita de orígenes cors por entorno: Ejemplo: `https://tienda.aurora.com`
- enviar `x-content-type-options: nosniff` y `x-frame-options: deny`: Usa `helmet()` en Express/NestJS o aplica cabeceras explícitas
- limitar el tamaño máximo del body json (ej. `100kb`): Evita ataques de agotamiento de memoria con payloads gigantes

> **Antes de empezar:** Configurar `Access-Control-Allow-Origin: *` junto con credenciales o dejar cabeceras por defecto abre puertas innecesarias a ataques de navegador.

> **Problema real:** Una API interna expone `X-Powered-By: Express` y acepta peticiones autenticadas desde cualquier dominio.

> **Modelo mental:** Las cabeceras de seguridad son los pestillos de las ventanas: ocultan detalles internos, obligan a respetar tipos MIME (`nosniff`) y solo dejan pasar orígenes confiables en CORS.

#### Cómo funciona

```mermaid
flowchart LR
  Resp["Respuesta HTTP"] --> Hdr["X-Content-Type-Options: nosniff + CORS lista blanca"]
```

1. **Definir una lista blanca explícita de orígenes CORS por entorno:** Ejemplo: `https://tienda.aurora.com`.
2. **Enviar `X-Content-Type-Options: nosniff` y `X-Frame-Options: DENY`:** Usa `helmet()` en Express/NestJS o aplica cabeceras explícitas.
3. **Limitar el tamaño máximo del body JSON (ej. `100kb`):** Evita ataques de agotamiento de memoria con payloads gigantes.

#### Glosario del tema
- **CORS:** Mecanismo del navegador que controla qué dominios web tienen permiso para leer respuestas de tu API.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/node-microservices/aurora-node-ms` · Archivo que creas o editas ahora: `node-pedidos/cabeceras-seguridad.mjs` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/node-microservices/aurora-node-ms`: `node-pedidos/package.json` · Comando para probarlo: `node --check node-pedidos/cabeceras-seguridad.mjs`.

Asegúrate de estar dentro de `~/labs/node-microservices/aurora-node-ms` y crea o actualiza `node-pedidos/cabeceras-seguridad.mjs`:

```js
export function aplicarCabecerasSeguras(res, origenPermitido) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  if (origenPermitido) {
    res.setHeader('Access-Control-Allow-Origin', origenPermitido);
    res.setHeader('Vary', 'Origin');
  }
}
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
node --check node-pedidos/cabeceras-seguridad.mjs
```

Añadir `Vary: Origin` evita que cachés intermedias sirvan cabeceras CORS de un dominio a otro.

> **Salida esperada:**
> ```text
> Sintaxis válida en cabeceras-seguridad.mjs
> ```

> **Trampa común:** Reflejar ciegamente `req.headers.origin` en `Access-Control-Allow-Origin` junto con `Allow-Credentials: true`: permite a cualquier web maliciosa actuar como tu usuario.

> **Si algo falla:**
> - **El navegador falla en `OPTIONS` preflight:** Asegúrate de responder `204 No Content` a solicitudes `OPTIONS` para los orígenes permitidos.

> **Dudas frecuentes:**
> - *¿CORS protege contra llamadas desde `curl` o scripts?* No, CORS solo lo aplica el navegador; la seguridad real siempre depende de JWT + autorización.

#### Ejercicio verificable 3
¿Por qué no debes reflejar cualquier `Origin` entrante en `Access-Control-Allow-Origin` cuando usas credenciales?

**Respuesta esperada:** Porque permitiría que cualquier sitio web externo hiciera peticiones autenticadas en nombre de tus usuarios

</details>

> **Hacia dónde vamos:** Ya tienes listo *Guardia de autorización JWT + validación de propiedad BOLA y cabeceras HTTP seguras en node-pedidos* dentro de `~/labs/node-microservices/aurora-node-ms`. En el [Módulo 9: Observabilidad Node](/curso/node-microservices/9) continuaremos sobre estos mismos archivos para avanzar a **Ruta Node · Observabilidad en Node.js: logs JSON, OpenTelemetry y Prometheus**.
