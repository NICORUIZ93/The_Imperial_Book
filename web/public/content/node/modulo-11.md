# Módulo 11: Despliegue y contenedores

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Despliegue y contenedores**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Dockerfile multi-stage para Node**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Despliegue y contenedores**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Node.js ejecuta JavaScript fuera del navegador sobre V8 y **libuv**, delegando I/O de red y disco de forma asíncrona no bloqueante. Su modelo brilla en aplicaciones intensivas en entrada/salida siempre que respetes el Event Loop, propagues errores en promesas/streams y gestiones correctamente la contrapresión (*backpressure*). En este módulo aplicas exactamente ese principio al trabajar con **Despliegue y contenedores**.

**Ficha conceptual (las 5 preguntas clave para Despliegue y contenedores):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Despliegue y contenedores** dentro de `node`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Despliegue y contenedores** en proyectos de node. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `node`. |
| **Por qué se aplica aquí** | Porque dominar **Despliegue y contenedores** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Despliegue y contenedores**. |


### Tema 1: Dockerfile multi-stage para Node · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Construir un `Dockerfile` multi-stage que compile TypeScript en una etapa `build` y copie únicamente el artefacto `dist/` a la imagen `production`.
- Reducir tamaño y superficie de ataque instalando solo dependencias de producción (`npm ci --omit=dev`) y ejecutando como usuario no-root (`USER node`).
- Optimizar la caché de capas de Docker copiando `package.json` y `package-lock.json` antes del código fuente.

**Problema real:** Empaquetar una API Node/TypeScript en una sola etapa de Docker incluye compiladores (`typescript`), `devDependencies`, código fuente y ejecuta el proceso como `root`, generando imágenes enormes y lentas de desplegar con una superficie de ataque innecesaria.

**Modelo mental:** Un `Dockerfile` multi-stage separa el taller de fabricación (`AS build`, con herramientas de compilación) de la caja de envío (`AS production`, solo runtime, `dist/` y dependencias de producción bajo `USER node`), aprovechando la caché de capas al copiar lockfiles antes de `src/`.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  S1["Etapa 1: build (npm ci + tsc)"] --> Dist["Artefacto /app/dist"]
  S2["Etapa 2: production (npm ci --omit=dev)"] --> Final[Imagen final liviana]
  Dist -->|COPY --from=build| Final
  Final --> Run["USER node + CMD node dist/server.js"]
```

1. **Etapa de compilación aislada (`build`):** La primera etapa instala todas las dependencias (`npm ci`), ejecuta `tsc` y genera únicamente el JavaScript compilado en `/app/dist`, dejando allí compiladores, `@types` y herramientas de desarrollo.
2. **Etapa de producción mínima:** La segunda etapa parte de una imagen base limpia, instala solo dependencias de ejecución (`npm ci --omit=dev`) y copia `/app/dist` desde la etapa anterior mediante `COPY --from=build`.
3. **Ejecución endurecida:** La imagen final pesa mucho menos, tiene menor superficie de vulnerabilidades y arranca bajo el usuario sin privilegios `USER node` ejecutando `node dist/server.js`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir api-multistage
cd api-multistage
mkdir src
```

```json
{
  "name": "api-multistage",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "build": "tsc -p tsconfig.json",
    "start": "node dist/server.js"
  }
}
```

```bash
npm install --save-dev typescript @types/node
```

```json
{
  "compilerOptions": {
    "target": "ES2023",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "rootDir": "src",
    "outDir": "dist",
    "strict": true,
    "skipLibCheck": true
  },
  "include": ["src/**/*.ts"]
}
```

```ts
import { createServer } from "node:http";

const server = createServer((_req, res) => {
  res.writeHead(200, { "content-type": "application/json" });
  res.end(JSON.stringify({ service: "entregas", status: "ok" }));
});

server.listen(3000, "0.0.0.0", () => {
  console.log("API escuchando en 3000");
});
```

```dockerfile
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY tsconfig.json ./
COPY src ./src
RUN npm run build

FROM node:24-alpine AS production
ENV NODE_ENV=production
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/dist ./dist
USER node
EXPOSE 3000
CMD ["node", "dist/server.js"]
```

> **Trampa común:** Escuchar en `"127.0.0.1"` dentro del contenedor en lugar de `"0.0.0.0"`, o usar la forma shell `CMD node dist/server.js` en vez de la forma exec `CMD ["node", "dist/server.js"]`. Escuchar en `127.0.0.1` impide alcanzar la API desde fuera del contenedor, y la forma shell envuelve Node en `/bin/sh` dificultando la entrega de `SIGTERM`.

#### Ejercicio verificable 1
En el `Dockerfile` multi-stage anterior, ¿por qué se copian `package.json` y `package-lock.json` antes de `COPY src ./src`, y por qué `typescript` no aparece en la imagen final?

<details>
<summary>Ver solución comentada</summary>

Copiar los manifiestos y correr `npm ci` antes de copiar `src/` permite que Docker reutilice la capa cacheada de `node_modules` cada vez que solo cambias código en `src/`. Además, `typescript` vive en `devDependencies`, por lo que `npm ci --omit=dev` en la etapa `production` no lo instala y solo se copia `/app/dist` desde la etapa `build`.

</details>

**Respuesta esperada:** Copiar los lockfiles antes de `src/` aprovecha la caché de capas de Docker al modificar código, y `typescript` queda fuera de la imagen final porque la etapa `production` ejecuta `npm ci --omit=dev` y solo copia `dist/`.

</details>

### Tema 2: Variables de entorno por ambiente y healthchecks · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Validar variables de entorno obligatorias y sus rangos al arrancar el proceso (*fail-fast*) antes de abrir el puerto HTTP.
- Separar explícitamente un endpoint de vida (`/live`) de uno de disponibilidad (`/ready`) para orquestadores y balanceadores.
- Configurar una instrucción `HEALTHCHECK` en Docker usando `fetch` nativo de Node.js sin instalar `curl` en la imagen Alpine.

**Problema real:** Un contenedor despliega sin `DATABASE_URL` o con `PORT` inválido y solo falla horas después al recibir la primera petición real, o un orquestador envía tráfico al servicio antes de que termine de conectar con sus dependencias provocando errores `500` en cada despliegue.

**Modelo mental:** Valida toda la configuración al arrancar para fallar rápido y ruidoso (*fail-fast*). Luego separa dos preguntas distintas: `/live` responde "¿el proceso sigue vivo y sin bloqueo?" y `/ready` responde "¿estoy listo para recibir tráfico con mis dependencias arriba?".

#### CÓMO FUNCIONA
```mermaid
flowchart TD
  Start[Inicio] --> Config{Configuración válida}
  Config -->|no| Fail[Abortar arranque]
  Config -->|sí| Live["GET /live responde"]
  Live --> Ready{Dependencias necesarias listas}
  Ready -->|no| Unready["GET /ready devuelve 503"]
  Ready -->|sí| Serving["GET /ready devuelve 200"]
```

1. **Validación al arranque (fail-fast):** Antes de abrir el puerto, el proceso valida sus variables de entorno; si falta una configuración crítica, aborta inmediatamente para que el despliegue falle de forma visible en lugar de servir tráfico roto.
2. **Liveness (`GET /live`):** Una vez iniciado, `/live` confirma simplemente que el Event Loop del proceso está vivo y respondiendo; si falla, el orquestador reinicia el contenedor.
3. **Readiness (`GET /ready`):** En paralelo, `/ready` verifica las dependencias externas indispensables (base de datos, colas); devuelve `503` mientras no estén listas para retirar la instancia del balanceador sin reiniciarla, y pasa a `200` en cuanto puede recibir tráfico real.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir configuracion-salud
cd configuracion-salud
mkdir src
```

```json
{
  "name": "configuracion-salud",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "start": "node src/server.js"
  }
}
```

```bash
npm install --package-lock-only
```

```js
import { createServer } from "node:http";

const port = Number(process.env.PORT ?? "3000");
const startupDelayMs = Number(process.env.STARTUP_DELAY_MS ?? "1000");
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT debe ser un entero entre 1 y 65535");
}
if (!Number.isInteger(startupDelayMs) || startupDelayMs < 0) {
  throw new Error("STARTUP_DELAY_MS debe ser un entero no negativo");
}
if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL es obligatoria");
}

let ready = false;
setTimeout(() => {
  ready = process.env.DEPENDENCY_STATE === "up";
}, startupDelayMs);

const server = createServer((req, res) => {
  if (req.url === "/live") {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ status: "live" }));
    return;
  }
  if (req.url === "/ready") {
    res.writeHead(ready ? 200 : 503, { "content-type": "application/json" });
    res.end(JSON.stringify({ status: ready ? "ready" : "not-ready" }));
    return;
  }
  res.writeHead(404, { "content-type": "application/json" });
  res.end(JSON.stringify({ error: "not-found" }));
});

server.listen(port, "0.0.0.0", () => {
  console.log(`Servidor escuchando en ${port}`);
});
```

```dotenv
PORT=3000
LOG_LEVEL=debug
DATABASE_URL=postgres://localhost/entregas_local
DEPENDENCY_STATE=up
STARTUP_DELAY_MS=1500
```

```dockerfile
FROM node:24-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY src ./src
USER node
EXPOSE 3000
HEALTHCHECK --interval=5s --timeout=2s --start-period=5s --retries=3 CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/live').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "src/server.js"]
```

> **Trampa común:** Copiar `.env` dentro de la imagen Docker (`COPY .env ./`). Una imagen debe ser inmutable y reutilizable entre staging y producción; las variables se inyectan en tiempo de ejecución (`--env-file`, secretos de Kubernetes o variables del proveedor).

#### Ejercicio verificable 2
Si arrancas `src/server.js` con `DATABASE_URL=postgres://localhost/entregas_local`, `STARTUP_DELAY_MS=1500` y `DEPENDENCY_STATE=down`, ¿qué códigos HTTP devuelven `GET /live` y `GET /ready` pasados 2 segundos?

<details>
<summary>Ver solución comentada</summary>

`GET /live` devuelve `200` (`{ "status": "live" }`) porque el proceso arrancó con configuración válida y está respondiendo. `GET /ready` devuelve `503` (`{ "status": "not-ready" }`) porque tras `STARTUP_DELAY_MS`, `ready` se evalúa como `process.env.DEPENDENCY_STATE === "up"`, que es `false`.

</details>

**Respuesta esperada:** `GET /live` responde `200` y `GET /ready` responde `503` (`not-ready`) porque la dependencia está marcada como `down`.

</details>

### Tema 3: PM2, contenedores y zero-downtime deploys · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Configurar PM2 en modo `cluster` con `wait_ready: true` para esperar la señal `process.send("ready")` antes de rotar instancias.
- Combinar `SIGTERM` y `server.close(...)` para completar peticiones en curso durante un `reload` sin caída del servicio.
- Medir continuidad real durante un despliegue mediante un script sondeador continuo que contabiliza códigos HTTP y errores de red.

**Problema real:** Al reiniciar un servidor Node con `restart` brusco para subir una nueva versión, los usuarios reciben errores `502 Bad Gateway` o `ECONNRESET` durante varios segundos mientras el proceso viejo muere y el nuevo todavía está cargando módulos.

**Modelo mental:** Un despliegue *zero-downtime* reemplaza instancias de una en una (rolling reload): primero arranca la nueva instancia, espera a que esté lista (`process.send("ready")` o sonda `/ready` en Kubernetes), desvía el tráfico nuevo hacia ella y solo entonces envía `SIGTERM` a la instancia anterior para drenar conexiones activas.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  V1[Instancia v1 atendiendo] --> StartV2[Arrancar instancia v2]
  StartV2 --> Ready{"v2 emite ready / 200 en /ready"}
  Ready -->|sí| Switch[Enrutar tráfico nuevo a v2]
  Switch --> Term["Enviar SIGTERM a v1 (server.close)"]
  Term --> Done[v1 drena y sale sin cortes]
```

1. **Arranque paralelo sin corte:** Mientras la instancia `v1` sigue atendiendo clientes, el orquestador o PM2 levanta la nueva instancia `v2` en segundo plano sin tocar todavía el tráfico activo.
2. **Verificación previa al cambio:** El tráfico solo se conmuta hacia `v2` cuando esta señala que está lista (evento `ready` o `200` en `/ready`), evitando enviar peticiones a un proceso que aún está iniciando o que falló al arrancar.
3. **Drenaje limpio de `v1`:** Tras redirigir las nuevas conexiones a `v2`, se envía `SIGTERM` a `v1` para que `server.close()` termine de responder las peticiones en vuelo y se apague sin provocar errores `502`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir procesos-despliegue
cd procesos-despliegue
mkdir src scripts
npm init -y
npm install --save-dev pm2
```

```json
{
  "name": "procesos-despliegue",
  "private": true,
  "type": "module",
  "scripts": {
    "start": "node src/server.js"
  }
}
```

```js
import { createServer } from "node:http";

const port = Number(process.env.PORT ?? "3000");
const version = process.env.VERSION ?? "v1";
const failReadiness = process.env.FAIL_READINESS === "true";

const server = createServer((req, res) => {
  if (req.url === "/ready") {
    res.writeHead(failReadiness ? 503 : 200, { "content-type": "text/plain" });
    res.end(failReadiness ? "not-ready" : "ready");
    return;
  }
  if (req.url === "/") {
    res.writeHead(200, { "content-type": "text/plain" });
    res.end(version);
    return;
  }
  res.writeHead(404);
  res.end();
});

server.listen(port, "0.0.0.0", () => {
  if (process.send) process.send("ready");
  console.log(`${version} escuchando en ${port}`);
});

process.on("SIGTERM", () => {
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 4000).unref();
});
```

```js
module.exports = {
  apps: [
    {
      name: "entregas-local",
      script: "./src/server.js",
      instances: 2,
      exec_mode: "cluster",
      wait_ready: true,
      listen_timeout: 5000,
      kill_timeout: 5000,
      env: {
        PORT: 3000,
        VERSION: "v1",
        FAIL_READINESS: "false"
      }
    }
  ]
};
```

```js
import { setTimeout as delay } from "node:timers/promises";

const deadline = Date.now() + 15000;
const counts = new Map();

while (Date.now() < deadline) {
  let key;
  try {
    const response = await fetch("http://127.0.0.1:3000/", {
      signal: AbortSignal.timeout(1000)
    });
    key = `${response.status}:${await response.text()}`;
  } catch (error) {
    key = `error:${error.name}`;
  }
  counts.set(key, (counts.get(key) ?? 0) + 1);
  await delay(100);
}

console.log(Object.fromEntries(counts));
```

```bash
npx pm2 start ecosystem.config.cjs
curl http://127.0.0.1:3000/
curl -i http://127.0.0.1:3000/ready
```

**Trampa común:** Activar `wait_ready: true` en `ecosystem.config.cjs` y olvidar llamar `if (process.send) process.send("ready")` en el callback de `server.listen`. PM2 quedará esperando hasta agotar `listen_timeout` (5000 ms) por cada worker antes de considerarlo arrancado.

#### Ejercicio verificable 3
Si ejecutas el script sondeador durante 15 segundos mientras lanzas un `npx pm2 reload ecosystem.config.cjs --update-env` cambiando `VERSION` de `v1` a `v2`, ¿qué claves esperas ver en el objeto final `counts` para confirmar un despliegue sin caídas?

<details>
<summary>Ver solución comentada</summary>

En un despliegue *zero-downtime* exitoso, el mapa final solo contiene respuestas exitosas `"200:v1"` y `"200:v2"` (sin ninguna clave `"error:*"` ni códigos `5xx`), demostrando que el tráfico pasó de `v1` a `v2` sin rechazar conexiones.

</details>

**Respuesta esperada:** Únicamente claves `"200:v1"` y `"200:v2"`, con cero ocurrencias de `"error:*"` o estados `5xx`.

</details>

### Tema 4: Nginx como reverse proxy y serverless · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Configurar Nginx como *reverse proxy* balanceando peticiones entre múltiples backends Node.js (`upstream node_backends`).
- Propagar cabeceras de contexto de borde (`Host`, `X-Forwarded-For`, `X-Forwarded-Proto`, `X-Request-ID`) y configurar timeouts acotados (`proxy_connect_timeout`, `proxy_read_timeout`).
- Contrastar cuándo conviene un despliegue siempre encendido detrás de reverse proxy frente a funciones *serverless* bajo demanda.

**Problema real:** Exponer un único proceso Node directamente a internet obliga a la aplicación a gestionar TLS, balanceo entre réplicas, compresión, timeouts de clientes lentos y trazabilidad de borde; por otro lado, pagar servidores 24/7 para tareas esporádicas desperdicia recursos que encajan mejor en serverless.

**Modelo mental:** Nginx actúa como portero y distribuidor delante de tus contenedores Node: termina conexiones externas, reparte carga entre `backend-a` y `backend-b`, inyecta `$request_id` y `$remote_addr` reales y corta conexiones colgadas mediante timeouts; mientras tanto, *serverless* elimina la gestión de servidores persistentes a cambio de arranques en frío (*cold starts*) y límites de duración.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  Client[Cliente HTTP :8080] --> Nginx[Nginx Reverse Proxy]
  Nginx -->|X-Request-ID + X-Forwarded-For| A[backend-a:3000]
  Nginx -->|X-Request-ID + X-Forwarded-For| B[backend-b:3000]
```

1. **Punto de entrada único en el borde:** Los clientes HTTP se conectan únicamente a Nginx en el puerto `8080`, ocultando la topología interna y descargando tareas como TLS, compresión o límites de conexión del proceso Node.
2. **Reparto de carga entre réplicas:** Nginx distribuye las peticiones entre `backend-a:3000` y `backend-b:3000` (el *upstream*), permitiendo escalar horizontalmente y aislar la caída de un worker.
3. **Conservación de trazabilidad e IP real:** En cada reenvío inyecta `X-Request-ID` y `X-Forwarded-For` para que Node no vea siempre la IP interna del proxy y mantenga correlacionados los logs desde el borde hasta el backend.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir proxy-y-funcion
cd proxy-y-funcion
mkdir app function
```

```json
{
  "name": "proxy-y-funcion",
  "version": "1.0.0",
  "private": true,
  "type": "module"
}
```

```js
import { createServer } from "node:http";

const instance = process.env.INSTANCE ?? "desconocida";
const server = createServer((req, res) => {
  res.writeHead(200, { "content-type": "application/json" });
  res.end(JSON.stringify({
    instance,
    requestId: req.headers["x-request-id"] ?? null,
    clientAddress: req.headers["x-forwarded-for"] ?? null
  }));
});

server.listen(3000, "0.0.0.0");
```

```nginx
events {}

http {
  upstream node_backends {
    server backend-a:3000;
    server backend-b:3000;
  }

  server {
    listen 8080;

    location / {
      proxy_pass http://node_backends;
      proxy_http_version 1.1;
      proxy_set_header Host $host;
      proxy_set_header X-Forwarded-For $remote_addr;
      proxy_set_header X-Forwarded-Proto $scheme;
      proxy_set_header X-Request-ID $request_id;
      proxy_connect_timeout 2s;
      proxy_read_timeout 5s;
    }
  }
}
```

```bash
docker network create proxy-lab
docker run -d --name backend-a --network proxy-lab --user node -e INSTANCE=A -v "$PWD/app:/app:ro" -w /app node:24-alpine node server.js
docker run -d --name backend-b --network proxy-lab --user node -e INSTANCE=B -v "$PWD/app:/app:ro" -w /app node:24-alpine node server.js
```

```bash
docker run --rm --name proxy --network proxy-lab -p 8080:8080 -v "$PWD/nginx.conf:/etc/nginx/nginx.conf:ro" nginx:alpine
```

**Trampa común:** Omitir `proxy_connect_timeout` y `proxy_read_timeout` en Nginx. Con los valores por defecto altos (60 s), un backend bloqueado retiene conexiones abiertas en el proxy y degrada el servicio completo en cascada en lugar de fallar rápido.

#### Ejercicio verificable 4
Tras levantar `backend-a`, `backend-b` y `proxy` en `proxy-lab`, realizas dos peticiones seguidas a `http://127.0.0.1:8080/`. ¿Qué cambia en los campos `instance` y `requestId` del JSON devuelto entre la primera y la segunda respuesta?

<details>
<summary>Ver solución comentada</summary>

Nginx balancea en *round-robin* sobre `node_backends`, por lo que `instance` alterna entre `"A"` y `"B"`. Además, como `nginx.conf` inyecta `proxy_set_header X-Request-ID $request_id;`, cada petición recibe un `requestId` hexadecimal único generado por Nginx (nunca `null`) junto con `clientAddress` procedente de `$remote_addr`.

</details>

**Respuesta esperada:** `instance` alterna entre `"A"` y `"B"` por el balanceo de Nginx, y cada respuesta incluye un `requestId` distinto inyectado por la directiva `X-Request-ID $request_id`.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Dockerfile multi-stage para Node**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Despliegue y contenedores** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un código concatena strings de usuario directo en un `child_process.exec(...)` permitiendo inyección de comandos. ¿Qué alternativa parametrizada (`execFile`/`spawn` sin shell) evita el riesgo?

#### Procedimiento recomendado antes de programar (Despliegue y contenedores)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Despliegue y contenedores** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Despliegue y contenedores** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Despliegue y contenedores** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Despliegue y contenedores** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Despliegue y contenedores** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Despliegue y contenedores** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 10](/curso/node/10) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 12](/curso/node/12).
