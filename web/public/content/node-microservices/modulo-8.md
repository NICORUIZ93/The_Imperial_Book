# Módulo 8: Seguridad en microservicios Node: JWT, cabeceras, CORS y OWASP

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Seguridad en microservicios Node: JWT, cabeceras, CORS y OWASP**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Verificación estricta de JWT y prevención de algoritmos inseguros**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Seguridad en microservicios Node: JWT, cabeceras, CORS y OWASP**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
En microservicios con Node.js, la ligereza del proceso facilita escalar horizontalmente, pero exige disciplina estricta en **contratos de API**, correlación distribuida (`trace_id`), propagación de *timeouts* con `AbortController` y manejo elegante de apagado (*graceful shutdown*) para no cortar peticiones en vuelo. En este módulo aplicas exactamente ese principio al trabajar con **Seguridad en microservicios Node: JWT, cabeceras, CORS y OWASP**.

**Ficha conceptual (las 5 preguntas clave para Seguridad en microservicios Node: JWT, cabeceras, CORS y OWASP):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Seguridad en microservicios Node: JWT, cabeceras, CORS y OWASP** dentro de `node-microservices`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Seguridad en microservicios Node: JWT, cabeceras, CORS y OWASP** en proyectos de node microservices. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `node-microservices`. |
| **Por qué se aplica aquí** | Porque dominar **Seguridad en microservicios Node: JWT, cabeceras, CORS y OWASP** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Seguridad en microservicios Node: JWT, cabeceras, CORS y OWASP**. |


### Tema 1: Verificación estricta de JWT y prevención de algoritmos inseguros · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- extraer el token solo de `authorization: bearer ...`: Nunca aceptes JWT en query strings (`?token=...`) porque quedan grabados en logs
- fijar `algorithms: ["rs256"]` (o `hs256`) explícitamente: Bloquea ataques de confusión de algoritmo (`alg: "none"`)
- validar `exp`, `iss` y `aud`: Evita reutilizar tokens caducados o de otra aplicación

**Problema real:** Un servicio usa `jwt.decode(token)` en lugar de `jwt.verify(...)` y acepta tokens falsificados con `role: "ADMIN"`.

**Modelo mental:** Un JWT sin verificar firma es como un billete fotocopiado: solo es válido cuando compruebas su sello criptográfico (`verify`), el algoritmo permitido (`RS256`/`HS256`), el emisor (`iss`) y la fecha (`exp`).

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

#### Conceptos clave
- **JWT (JSON Web Token):** Token firmado digitalmente que transporta identidad (`sub`), permisos y expiración (`exp`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Sintaxis válida en auth-bearer.mjs
```

> **Trampa común:** Guardar secretos JWT cortos (`"123456"`) o aceptar tokens sin fecha de expiración (`exp`).

**Si algo falla:**
- **Reloj desfasado entre servidores:** Permite una tolerancia mínima (`clockTolerance: 5` segundos) en la verificación.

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

**Problema real:** Ana entra a `/api/v1/pedidos/ped-99` (que pertenece a Luis) y el servidor le devuelve la dirección y tarjeta de Luis.

**Modelo mental:** Prevenir **BOLA** es comprobar siempre en el servidor: «¿el dueño de este pedido coincide con `usuario.sub` (o tiene rol `ADMIN`)?».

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

#### Conceptos clave
- **BOLA (Broken Object Level Authorization):** Vulnerabilidad #1 de OWASP API: permitir leer o modificar objetos ajenos cambiando el ID en la URL.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Sintaxis válida en autorizacion-bola.mjs
```

> **Trampa común:** Pensar que usar UUID en vez de `1, 2, 3` reemplaza la verificación de permisos: ocultar el ID nunca sustituye la autorización.

**Si algo falla:**
- **Diferencia `401` vs `403`:** `401` = no estás autenticado (falta o venció el token); `403` = estás autenticado pero no tienes permiso.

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

**Problema real:** Una API interna expone `X-Powered-By: Express` y acepta peticiones autenticadas desde cualquier dominio.

**Modelo mental:** Las cabeceras de seguridad son los pestillos de las ventanas: ocultan detalles internos, obligan a respetar tipos MIME (`nosniff`) y solo dejan pasar orígenes confiables en CORS.

#### Cómo funciona

```mermaid
flowchart LR
  Resp["Respuesta HTTP"] --> Hdr["X-Content-Type-Options: nosniff + CORS lista blanca"]
```

1. **Definir una lista blanca explícita de orígenes CORS por entorno:** Ejemplo: `https://tienda.aurora.com`.
2. **Enviar `X-Content-Type-Options: nosniff` y `X-Frame-Options: DENY`:** Usa `helmet()` en Express/NestJS o aplica cabeceras explícitas.
3. **Limitar el tamaño máximo del body JSON (ej. `100kb`):** Evita ataques de agotamiento de memoria con payloads gigantes.

#### Conceptos clave
- **CORS:** Mecanismo del navegador que controla qué dominios web tienen permiso para leer respuestas de tu API.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Sintaxis válida en cabeceras-seguridad.mjs
```

**Trampa común:** Reflejar ciegamente `req.headers.origin` en `Access-Control-Allow-Origin` junto con `Allow-Credentials: true`: permite a cualquier web maliciosa actuar como tu usuario.

**Si algo falla:**
- **El navegador falla en `OPTIONS` preflight:** Asegúrate de responder `204 No Content` a solicitudes `OPTIONS` para los orígenes permitidos.

#### Ejercicio verificable 3
¿Por qué no debes reflejar cualquier `Origin` entrante en `Access-Control-Allow-Origin` cuando usas credenciales?

**Respuesta esperada:** Porque permitiría que cualquier sitio web externo hiciera peticiones autenticadas en nombre de tus usuarios

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Verificación estricta de JWT y prevención de algoritmos inseguros**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Seguridad en microservicios Node: JWT, cabeceras, CORS y OWASP** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Los logs se escriben en texto plano sin `correlationId`, haciendo imposible rastrear una petición a través de 4 servicios.

#### Procedimiento recomendado antes de programar (Seguridad en microservicios Node: JWT, cabeceras, CORS y OWASP)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Seguridad en microservicios Node: JWT, cabeceras, CORS y OWASP** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Seguridad en microservicios Node: JWT, cabeceras, CORS y OWASP** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La seguridad defensiva valida entradas por lista blanca y usa consultas parametrizadas (evita inyección), almacena contraseñas con *hashing* lento y *salt* (`Argon2`/`bcrypt`), y exige tokens firmados con expiración corta y verificación estricta de firma/audiencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Prueba tanto el caso autorizado como entradas maliciosas/tokens expirados verificando rechazo explícito (`401`/`403`/`400`).

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Seguridad en microservicios Node: JWT, cabeceras, CORS y OWASP** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Seguridad en microservicios Node: JWT, cabeceras, CORS y OWASP** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Seguridad en microservicios Node: JWT, cabeceras, CORS y OWASP** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Seguridad en microservicios Node: JWT, cabeceras, CORS y OWASP** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La seguridad defensiva valida entradas por lista blanca y usa consultas parametrizadas (evita inyección), almacena contraseñas con *hashing* lento y *salt* (`Argon2`/`bcrypt`), y exige tokens firmados con expiración corta y verificación estricta de firma/audiencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Prueba tanto el caso autorizado como entradas maliciosas/tokens expirados verificando rechazo explícito (`401`/`403`/`400`).

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 7](/curso/node-microservices/7) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 9](/curso/node-microservices/9).
