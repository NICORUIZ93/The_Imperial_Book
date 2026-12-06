# Módulo 8: Patrones asíncronos avanzados

> **De dónde venimos:** En el [Módulo 7: Testing](/curso/node/7) cerraste *Práctica verificable de Testing*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/node/aurora-node` (proyecto **API operativa de entregas Tienda Aurora (aurora-node)**) para dar el siguiente paso lógico: **Patrones asíncronos avanzados**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/node/aurora-node`.

## Aprende construyendo

### Tema 1: Worker Threads para trabajo CPU-bound · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Identificar cuándo una operación síncrona CPU-bound bloquea el Event Loop principal de Node.js.
- Delegar cálculos intensivos a un hilo separado usando `node:worker_threads` con `workerData` y `parentPort`.
- Gestionar el ciclo de vida del worker (`message`, `error` y `worker.terminate()`) sin dejar hilos huérfanos.

> **Problema real:** Un cálculo intensivo en memoria congela el hilo único del Event Loop de Node.js impidiendo que las demás peticiones HTTP reciban respuesta durante segundos.

> **Modelo mental:** **Worker Threads (`node:worker_threads`)** ejecutan JavaScript pesado en hilos paralelos separados con canales de mensaje, dejando libre al Event Loop principal para aceptar I/O de red sin bloqueos.

#### CÓMO FUNCIONA
- El hilo principal de Node atiende miles de peticiones de red siempre que **no bloquees la CPU**; delega cálculos síncronos largos o cifrado pesado a `Worker` dedicados (o pools como Piscina) escuchando `message` y `error` y acotando siempre entradas.

#### Glosario del tema

- **Trabajo CPU-bound**
  - **Definición técnica:** Operación cuyo tiempo de ejecución depende del uso intensivo del procesador (compresión, criptografía, cálculos recursivos o parsing masivo) en lugar de esperar I/O externo.
  - **En palabras sencillas:** Tareas que ponen al procesador a calcular sin parar y congelan todo lo demás si corren en el hilo principal.
  - **Ejemplo:** Calcular `fibonacci(35)` recursivamente dentro de un handler HTTP bloquea los `setInterval` y las demás solicitudes.
  - **Error típico:** Pensar que envolver un bucle pesado en `async/await` o `Promise` lo vuelve no bloqueante; las promesas siguen corriendo en el mismo hilo del Event Loop.

- **Worker Thread (`node:worker_threads`)**
  - **Definición técnica:** Hilo de ejecución con su propio aislado de V8 y Event Loop dentro del mismo proceso Node.js, comunicado con el hilo padre mediante clonación estructurada (`postMessage`) o memoria compartida (`SharedArrayBuffer`).
  - **En palabras sencillas:** Un segundo hilo dentro del mismo proceso Node donde puedes mandar cálculos pesados sin congelar el servidor.
  - **Ejemplo:** `new Worker(new URL(import.meta.url), { workerData: { n: 35 } })`.
  - **Error típico:** Crear un `new Worker(...)` por cada petición sin límite de concurrencia ni pool, agotando RAM y CPU en picos de tráfico.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```bash
mkdir practica-worker
cd practica-worker
mkdir src
```

```json
{
  "name": "practica-worker",
  "private": true,
  "type": "module"
}
```

```js
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";

function fibonacci(n) {
  if (!Number.isInteger(n) || n < 0 || n > 40) {
    throw new RangeError("n debe ser un entero entre 0 y 40");
  }
  return n < 2 ? n : fibonacci(n - 1) + fibonacci(n - 2);
}

if (!isMainThread) {
  try {
    parentPort.postMessage({ ok: true, valor: fibonacci(workerData.n) });
  } catch (error) {
    parentPort.postMessage({ ok: false, error: error.message });
  }
} else {
  const worker = new Worker(new URL(import.meta.url), {
    workerData: { n: 35 },
  });
  const latido = setInterval(() => console.log("el hilo principal responde"), 40);

  worker.once("message", async (resultado) => {
    clearInterval(latido);
    console.log(resultado);
    await worker.terminate();
  });
  worker.once("error", async (error) => {
    clearInterval(latido);
    console.error("Worker falló:", error.message);
    await worker.terminate();
  });
}
```

```bash
node src/calcular.js
```

> **Trampa común:** Olvidar llamar `await worker.terminate()` (o no limpiar el `setInterval`) cuando el worker termina o falla, dejando hilos o timers activos que impiden salir limpiamente al proceso.

#### Ejercicio verificable 1
Al ejecutar `node src/calcular.js` con `n: 35`, ¿qué demuestra ver impreso `"el hilo principal responde"` varias veces antes del resultado `{ ok: true, valor: 9227465 }`, y qué devuelve si cambias `n` a `50`?

<details>
<summary>Ver solución comentada</summary>

Ver los mensajes del `setInterval` cada 40 ms mientras `fibonacci(35)` se ejecuta demuestra que el Event Loop principal sigue libre y respondiendo. Con `n: 50`, la validación de cota (`n > 40`) lanza `RangeError` dentro del worker y el `catch` envía `{ ok: false, error: "n debe ser un entero entre 0 y 40" }` al hilo principal sin colgar la CPU.

</details>

**Respuesta esperada:** Confirma que el Event Loop principal no se bloquea durante el cálculo; con `n: 50` el worker responde `{ ok: false, error: "n debe ser un entero entre 0 y 40" }` gracias a la cota de entrada.

</details>

### Tema 2: Cluster module y balanceo entre procesos · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Escalar un servidor HTTP de Node.js a múltiples núcleos de CPU usando `node:cluster` y `os.availableParallelism()`.
- Comprobar por qué el estado en memoria local no se comparte entre procesos workers.
- Aplicar cierre ordenado (`SIGTERM` + `server.close`) en cada worker del clúster.

> **Problema real:** Una API Node.js desplegada en una máquina de 8 núcleos se satura al 100 % de un solo núcleo mientras los otros 7 permanecen ociosos, y al levantar varias réplicas las variables globales en RAM devuelven valores inconsistentes entre peticiones.

> **Modelo mental:** Un proceso Node solo aprovecha un núcleo CPU; **`node:cluster`** o múltiples réplicas de contenedor detrás de Kubernetes escalan horizontalmente aprovechando `os.availableParallelism()` sin compartir estado mutado en RAM local.

#### CÓMO FUNCIONA
- Arranca tantos workers como núcleos necesites (`cluster.fork()` en host físico o réplicas de contenedor 1:1 en Kubernetes) externalizando siempre cachés, sesiones y locks hacia Redis o PostgreSQL.

#### Glosario del tema

- **Proceso primario (`cluster.isPrimary`)**
  - **Definición técnica:** Proceso coordinador en `node:cluster` encargado de crear (`fork`), supervisar y reiniciar procesos workers, así como distribuir las conexiones entrantes del puerto compartido.
  - **En palabras sencillas:** El jefe que arranca los procesos hijos y reparte las peticiones entre ellos sin atender lógica de negocio directamente.
  - **Ejemplo:** `if (cluster.isPrimary) { for (let i = 0; i < cantidad; i += 1) cluster.fork(); }`.
  - **Error típico:** Guardar sesiones de usuario o contadores de rate limit en un `Map` en memoria pensando que todos los workers comparten el mismo objeto.

- **`os.availableParallelism()`**
  - **Definición técnica:** Función de `node:os` que devuelve una estimación del número de núcleos disponibles para el proceso actual, respetando mejor las cuotas de CPU que `os.cpus().length`.
  - **En palabras sencillas:** La forma recomendada en Node moderno de preguntar cuántos procesos paralelos tiene sentido abrir.
  - **Ejemplo:** `const cantidad = Math.min(2, os.availableParallelism());`.
  - **Error típico:** Lanzar `cluster.fork()` multiplicado por todos los núcleos del host dentro de un contenedor limitado a 1 vCPU en Kubernetes, generando thrashing de contexto.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```bash
mkdir practica-cluster
cd practica-cluster
mkdir src
```

```json
{
  "name": "practica-cluster",
  "private": true,
  "type": "module"
}
```

```js
import cluster from "node:cluster";
import http from "node:http";
import os from "node:os";

const cantidad = Math.min(2, os.availableParallelism());

if (cluster.isPrimary) {
  console.log(`Primario ${process.pid}: iniciará ${cantidad} workers`);
  cluster.on("online", (worker) => {
    console.log(`Worker local listo: PID ${worker.process.pid}`);
  });
  cluster.on("exit", (worker, code, signal) => {
    console.log(`Worker ${worker.process.pid} terminó`, { code, signal });
  });
  for (let i = 0; i < cantidad; i += 1) cluster.fork();
} else {
  let atendidas = 0;
  const server = http.createServer((_req, res) => {
    atendidas += 1;
    res.setHeader("content-type", "application/json");
    res.end(JSON.stringify({ pid: process.pid, atendidas }) + "\n");
  });
  server.listen(3000, "127.0.0.1");
  process.on("SIGTERM", () => server.close(() => process.exit(0)));
}
```

```bash
node src/server.js
```

```bash
for i in {1..8}; do curl -s http://127.0.0.1:3000/; done
```

```bash
kill -TERM PID_IMPRESO_POR_TU_PRIMARIO
```

> **Trampa común:** Guardar estado mutable (sesiones, tokens temporales o contadores `atendidas`) en variables locales del proceso esperando consistencia global. En un clúster cada worker tiene su propio espacio de memoria y dos peticiones consecutivas del mismo cliente pueden caer en PIDs distintos.

#### Ejercicio verificable 2
Al ejecutar el bucle `for i in {1..8}; do curl -s http://127.0.0.1:3000/; done`, ¿por qué el campo `atendidas` no llega a `8` en un solo worker y qué implicación arquitectónica tiene eso para sesiones de usuario?

<details>
<summary>Ver solución comentada</summary>

Porque las 8 peticiones se reparten entre los dos procesos workers (cada uno con su propio `pid` y su propia variable `atendidas` en memoria, llegando por ejemplo a `4` cada uno). En consecuencia, cualquier estado compartido como sesiones, cachés o límites de tasa debe vivir fuera del proceso Node, en un almacén externo como Redis o PostgreSQL.

</details>

**Respuesta esperada:** Cada worker mantiene su propia memoria independiente y atiende solo una fracción de las 8 peticiones, demostrando que las sesiones y estado compartido deben externalizarse a Redis o base de datos.

</details>

### Tema 3: Redis para caché, idempotencia y Pub/Sub · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Implementar el patrón Cache-Aside con expiración (`EX`) para reducir lecturas repetitivas contra la base de datos.
- Garantizar idempotencia atómica entre múltiples instancias usando `SET` con las opciones `{ NX: true, EX: ttl }`.
- Diferenciar cuándo sirve Redis Pub/Sub (eventos efímeros en vivo) frente a colas persistentes.

> **Problema real:** Con varias réplicas de tu API atendiendo tráfico simultáneo, dos reintentos de un webhook llegan al mismo milisegundo y cobran dos veces al cliente, mientras las consultas repetidas de catálogo saturan PostgreSQL.

> **Modelo mental:** Redis actúa como almacenamiento compartido en memoria para tres patrones distintos en Node: **Cache-Aside con TTL (`EX`)** contra lecturas lentas, **Idempotencia atómica (`NX EX`)** contra doble procesamiento, y **Pub/Sub efímero** entre instancias cuando no necesitas persistencia de cola.

#### CÓMO FUNCIONA
- Usa `redis.set(key, val, { NX: true, EX: ttl })` para reclamar operaciones únicas sin condición de carrera y recuerda que Pub/Sub estándar entrega en vivo sin almacenar mensajes si no hay suscriptores conectados.

#### Glosario del tema

- **Cache-Aside (Lazy Loading)**
  - **Definición técnica:** Estrategia de caché donde la aplicación consulta primero Redis, ante un *cache miss* lee la fuente de verdad y escribe el resultado en Redis con un tiempo de vida (`EX`).
  - **En palabras sencillas:** Mirar primero si ya está en caché; si no, buscarlo en la base de datos y guardarlo unos segundos para las siguientes lecturas.
  - **Ejemplo:** `findDeliveryCached("RF-100")` consulta `repository.findById` solo una vez y sirve la segunda lectura desde Redis.
  - **Error típico:** Guardar claves en Redis sin `EX` (TTL), provocando que la memoria crezca indefinidamente o que datos obsoletos nunca caduquen.

- **Operación atómica `SET ... NX EX`**
  - **Definición técnica:** Comando único de Redis que solo crea la clave si no existe (`NX`) y le asigna expiración (`EX`) en una misma operación indivisible.
  - **En palabras sencillas:** Reservar un identificador de operación de forma que solo una instancia gane la carrera y la clave expire sola después.
  - **Ejemplo:** `await redis.set("orden:RF-100", "procesada", { NX: true, EX: 3600 })` devuelve `"OK"` la primera vez y `null` en duplicados.
  - **Error típico:** Hacer `GET` y luego `SET` en dos comandos separados; entre ambos, dos peticiones concurrentes leen `null` y procesan la orden por duplicado.

- **Pub/Sub efímero**
  - **Definición técnica:** Patrón de mensajería *fire-and-forget* de Redis donde los mensajes publicados se entregan únicamente a los suscriptores conectados en ese preciso instante sin almacenarse en disco ni cola.
  - **En palabras sencillas:** Una radio en directo: si no estás sintonizado cuando hablan, pierdes el mensaje.
  - **Ejemplo:** `publisher.publish("delivery.changed", "desconectado")` devuelve `0` cuando el suscriptor ya hizo `quit()`.
  - **Error típico:** Usar Redis Pub/Sub para tareas críticas como facturación o envío de correos donde perder mensajes durante un reinicio es inaceptable.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```bash
mkdir practica-redis
cd practica-redis
mkdir src
docker run --name redis-practica-patrones -p 127.0.0.1:6379:6379 -d redis:7.2.5-alpine
```

```json
{
  "name": "practica-redis",
  "private": true,
  "type": "module",
  "dependencies": {
    "redis": "^4.7.0"
  }
}
```

```bash
npm install
```

```js
import { createClient } from "redis";

const redis = createClient({ url: "redis://127.0.0.1:6379" });
redis.on("error", (error) => console.error("redis_error", error.message));
await redis.connect();

const repository = {
  calls: 0,
  async findById(id) {
    this.calls += 1;
    return { id, tarifa: 12500 };
  },
};

async function findDeliveryCached(id) {
  const key = `delivery:${id}`;
  const cached = await redis.get(key);
  if (cached) return JSON.parse(cached);
  const delivery = await repository.findById(id);
  if (delivery) await redis.set(key, JSON.stringify(delivery), { EX: 30 });
  return delivery;
}

try {
  const primeraLectura = await findDeliveryCached("RF-100");
  const segundaLectura = await findDeliveryCached("RF-100");
  const primeraReserva = await redis.set("orden:RF-100", "procesada", { NX: true, EX: 3600 });
  const segundaReserva = await redis.set("orden:RF-100", "procesada", { NX: true, EX: 3600 });
  console.log({ primeraLectura, segundaLectura, llamadasAlRepositorio: repository.calls });
  console.log({ primeraReserva, segundaReserva });
} finally {
  await redis.quit();
}
```

```bash
node src/app.js
```

```js
import { createClient } from "redis";
import { setTimeout as delay } from "node:timers/promises";

const publisher = createClient({ url: "redis://127.0.0.1:6379" });
const subscriber = publisher.duplicate();
publisher.on("error", (error) => console.error("publisher_error", error.message));
subscriber.on("error", (error) => console.error("subscriber_error", error.message));
await Promise.all([publisher.connect(), subscriber.connect()]);

const recibidos = [];
await subscriber.subscribe("delivery.changed", (message) => recibidos.push(message));
await publisher.publish("delivery.changed", "conectado");
await delay(50);
await subscriber.quit();
const receptoresAusentes = await publisher.publish("delivery.changed", "desconectado");
console.log({ recibidos, receptoresAusentes });
await publisher.quit();
```

> **Trampa común:** Reutilizar la misma conexión de cliente Redis para `subscribe` y para comandos normales como `get` o `publish`. Una vez que una conexión entra en modo suscriptor solo admite comandos de suscripción, por lo que siempre debes crear una conexión dedicada con `publisher.duplicate()`.

#### Ejercicio verificable 3
Al ejecutar `node src/app.js` y el script de Pub/Sub, ¿qué valores imprimen `llamadasAlRepositorio`, `segundaReserva` y `receptoresAusentes`?

<details>
<summary>Ver solución comentada</summary>

- `llamadasAlRepositorio` vale `1` porque la segunda llamada a `findDeliveryCached("RF-100")` acierta en la caché de Redis.
- `segundaReserva` vale `null` porque la clave `"orden:RF-100"` ya existía y `{ NX: true }` rechazó sobrescribirla.
- `receptoresAusentes` vale `0` porque el suscriptor se desconectó antes del segundo `publish` y Redis Pub/Sub no retiene mensajes para oyentes ausentes.

</details>

**Respuesta esperada:** `llamadasAlRepositorio: 1`, `segundaReserva: null` y `receptoresAusentes: 0`.

</details>

### Tema 4: Colas de trabajo con BullMQ · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Desacoplar peticiones HTTP rápidas de trabajos pesados o lentos usando `Queue` y `Worker` de BullMQ sobre Redis.
- Configurar reintentos con `exponential` backoff y deduplicación mediante `jobId` determinista.
- Proteger el consumidor contra efectos secundarios duplicados y cerrar limpiamente `worker` y `queue`.

> **Problema real:** Generar etiquetas PDF, enviar correos o procesar archivos dentro de una petición HTTP eleva la latencia a varios segundos, agota timeouts del cliente y pierde trabajos cuando un servicio externo falla momentáneamente.

> **Modelo mental:** Para trabajos diferibles o picos de tráfico (emails, PDFs, miniaturas), encola con **BullMQ sobre Redis**: persiste cada `jobId`, aplica reintentos con `exponential` backoff e idempotencia en el `Worker` sin frenar el servidor HTTP.

#### CÓMO FUNCIONA
- Desacopla productores HTTP de workers pesados con `Queue` + `Worker` en `bullmq`, fija `jobId` únicos para evitar encolados repetidos, limita `concurrency` y captura eventos `failed` y `error`.

#### Glosario del tema

- **Backoff exponencial**
  - **Definición técnica:** Política de reintento que incrementa el tiempo de espera entre intentos fallidos de forma exponencial (por ejemplo 100 ms, 200 ms, 400 ms) para evitar saturar un servicio degradado.
  - **En palabras sencillas:** Esperar cada vez un poco más antes de volver a intentar una tarea que falló.
  - **Ejemplo:** `attempts: 3, backoff: { type: "exponential", delay: 100 }`.
  - **Error típico:** Configurar reintentos inmediatos sin delay, convirtiendo un fallo temporal en una tormenta de peticiones que tumba la base de datos.

- **Idempotencia en el Worker**
  - **Definición técnica:** Propiedad por la cual ejecutar el mismo trabajo más de una vez produce exactamente el mismo estado final sin duplicar efectos externos (cobros, correos o filas).
  - **En palabras sencillas:** Asegurar que si un trabajo se reintenta tras un corte, no haga el daño dos veces.
  - **Ejemplo:** Comprobar si la guía ya fue procesada antes de generar la etiqueta o usar una clave única en base de datos.
  - **Error típico:** Confiar solo en `jobId` para evitar duplicados cuando un worker muere justo después de aplicar el efecto pero antes de confirmar el job en Redis.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```bash
mkdir practica-bullmq
cd practica-bullmq
mkdir src
docker run --name redis-practica-bullmq -p 127.0.0.1:6379:6379 -d redis:7.2.5-alpine
```

```json
{
  "name": "practica-bullmq",
  "private": true,
  "type": "module",
  "dependencies": {
    "bullmq": "^5.0.0"
  }
}
```

```bash
npm install
```

```js
import { Queue, Worker } from "bullmq";

const connection = { host: "127.0.0.1", port: 6379 };
const queue = new Queue("etiquetas", { connection });
const efectosLocales = new Set();

const worker = new Worker(
  "etiquetas",
  async (job) => {
    console.log(`intento=${job.attemptsMade + 1} guia=${job.data.guia}`);
    if (job.attemptsMade === 0) throw new Error("fallo transitorio simulado");
    if (efectosLocales.has(job.data.guia)) return { duplicado: true };
    efectosLocales.add(job.data.guia);
    return { guia: job.data.guia };
  },
  { connection, concurrency: 2 },
);

worker.on("failed", (job, error) => {
  console.log(`falló job=${job?.id}: ${error.message}`);
});
worker.on("error", (error) => console.error("worker_error", error.message));

let timeout;
const completado = new Promise((resolve, reject) => {
  worker.once("completed", (job) => resolve(job.id));
  timeout = setTimeout(() => reject(new Error("tiempo de espera agotado")), 10000);
});

try {
  const opciones = {
    jobId: "etiqueta-RF-100",
    attempts: 3,
    backoff: { type: "exponential", delay: 100 },
  };
  const original = await queue.add("generar", { guia: "RF-100" }, opciones);
  const idCompletado = await completado;
  const duplicado = await queue.add("generar", { guia: "RF-100" }, opciones);
  console.log({ original: original.id, idCompletado, duplicado: duplicado.id });
} finally {
  clearTimeout(timeout);
  await worker.close();
  await queue.close();
}
```

```bash
node src/cola.js
```

```bash
docker rm -f redis-practica-bullmq
```

> **Trampa común:** Usar un `Set` en memoria (como `efectosLocales` del laboratorio) en producción con varios workers o reinicios. En producción la marca de idempotencia debe persistirse en PostgreSQL o Redis, nunca en RAM de un solo proceso.

#### Ejercicio verificable 4
En `src/cola.js`, ¿por qué el primer intento falla pero el job termina completándose con el mismo `jobId: "etiqueta-RF-100"`, y qué ocurre al llamar `queue.add(...)` una segunda vez con el mismo `jobId`?

<details>
<summary>Ver solución comentada</summary>

El código lanza un error deliberado cuando `job.attemptsMade === 0`. Como el job se encoló con `attempts: 3` y backoff exponencial de 100 ms, BullMQ lo reintenta automáticamente; en el segundo intento (`attemptsMade === 1`) completa con éxito. Al volver a llamar `queue.add` con el mismo `jobId: "etiqueta-RF-100"` mientras ese job sigue registrado en Redis, BullMQ deduplica el encolado y devuelve el mismo ID sin crear un trabajo duplicado.

</details>

**Respuesta esperada:** BullMQ reintenta automáticamente tras el primer fallo hasta completar en el intento 2 gracias a `attempts: 3`, y el segundo `queue.add` con igual `jobId` no duplica el trabajo mientras permanezca en la cola.

</details>

#### Caso real: Immich, colas BullMQ en producción

[Immich](https://github.com/immich-app/immich) es un gestor de fotos y videos que se instala en un servidor propio. Su backend es Node.js con NestJS y usa exactamente el patrón de este tema: Redis con BullMQ para las colas de trabajo.

**Cómo lo organiza.** El backend corre en dos contenedores con el mismo código. `immich-server` atiende la API REST y programa tareas; `immich-microservices` solo consume trabajos de Redis y nunca atiende peticiones HTTP. Así, generar miniaturas o transcodificar un video no frena la API.

**Trabajos encadenados.** Algunos trabajos disparan otros: la búsqueda inteligente y el reconocimiento facial se encolan cuando termina la miniatura. Es la misma idea de `job.data` → siguiente cola que construiste aquí, a escala real.

**Servicio aparte para lo pesado.** El reconocimiento de imágenes no corre en Node: vive en `immich-machine-learning`, un servicio Python con FastAPI que ejecuta modelos ONNX. Node encola y orquesta; el trabajo de CPU intensivo va a otro proceso, igual que con Worker Threads en el Tema 1 pero separado por red.

```mermaid
flowchart LR
  APP[App móvil / web] -->|REST| API[immich-server · NestJS]
  API -->|encola| R[(Redis · BullMQ)]
  R --> W[immich-microservices · worker]
  W -->|miniatura lista| R
  W -->|inferencia| ML[immich-machine-learning · Python]
  W --> DB[(PostgreSQL)]
```

**Explóralo tú.** Clona el repo y busca dónde se declaran las colas y sus trabajos:

```bash
git clone --depth 1 https://github.com/immich-app/immich
cd immich/server
grep -rn "QueueName\." src --include=*.ts | head -20
```

**Ejercicio.** Ubica una cola que dispare otra al terminar y dibuja la cadena completa. ¿Qué pasa con los trabajos pendientes si se reinicia solo `immich-microservices`?

Fuente: [arquitectura de Immich](https://docs.immich.app/developer/architecture).

### Tema 5: PM2, memory leaks y heap snapshots · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Interpretar las métricas de `process.memoryUsage()` (`rss`, `heapUsed`, `external`) para detectar fugas sostenidas de memoria.
- Capturar y comparar Heap Snapshots con `node --inspect` para localizar objetos retenidos (*retainers*) que impiden actuar al Garbage Collector.
- Aplicar cotas máximas en estructuras en memoria y gestionar procesos de larga duración con PM2.

> **Problema real:** Un servicio Node.js funciona bien durante las primeras horas, pero su consumo de RAM crece en escalera hasta que el sistema operativo o Kubernetes mata el proceso con `OOMKilled`, provocando cortes periódicos en producción.

> **Modelo mental:** Un proceso Node long-running crece hasta `OOMKilled` cuando colecciones globales o listeners quedan retenidos sin techo ni limpieza; compara **Heap Snapshots** espaciados bajo carga para identificar qué *retainer* impide al GC liberar memoria.

#### CÓMO FUNCIONA
- Nunca acumules datos históricos ni cachés ilimitadas en `Map`/`Array` globales; fija cotas máximas (LRU + TTL), elimina listeners al finalizar streams/sockets y diagnostica crecimiento sostenido comparando heap snapshots en producción/staging.

#### Glosario del tema

- **Retainer (Retenedor de memoria)**
  - **Definición técnica:** Referencia viva desde una raíz del Garbage Collector (variable global, closure, timer o listener activo) que mantiene alcanzable a un objeto e impide que V8 libere su memoria.
  - **En palabras sencillas:** La cadena de referencias que "sujeta" un objeto en memoria aunque ya no lo necesites.
  - **Ejemplo:** El array global `retenidos` en `src/leak.js` al que se hace `push` cada 500 ms sin vaciarlo jamás.
  - **Error típico:** Pensar que el Garbage Collector tiene un bug cuando en realidad un `Map`, `Array` o `EventEmitter` global conserva referencias vivas.

- **Heap Snapshot**
  - **Definición técnica:** Volcado completo del grafo de objetos en el heap de V8 en un instante dado, comparable contra capturas posteriores (vista *Comparison*) para medir objetos asignados y no liberados (`Delta`).
  - **En palabras sencillas:** Una radiografía de toda la memoria de Node en un momento exacto para ver qué está creciendo sin parar.
  - **Ejemplo:** Tomar dos snapshots separados por 30 segundos en Chrome DevTools conectado a `127.0.0.1:9229` y ordenar por `# Delta` o `Size Delta`.
  - **Error típico:** Tomar solo un snapshot aislado; una única captura muestra el tamaño actual, pero no demuestra qué objetos están fugándose con el tiempo.

- **`rss` vs `heapUsed`**
  - **Definición técnica:** `heapUsed` mide la memoria ocupada por objetos JavaScript en el heap de V8, mientras que `rss` (Resident Set Size) incluye todo el proceso en RAM: código, stack, heap de V8 y buffers externos (`external`).
  - **En palabras sencillas:** `heapUsed` es lo que usan tus objetos JS; `rss` es la factura total de RAM del proceso Node.
  - **Ejemplo:** `process.memoryUsage()` devuelve `{ rss, heapTotal, heapUsed, external }`.
  - **Error típico:** Vigilar solo `heapUsed` cuando la fuga está en `Buffer` nativos o addons C++ que disparan `external` y `rss`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```bash
mkdir practica-memoria
cd practica-memoria
mkdir src
```

```json
{
  "name": "practica-memoria",
  "private": true,
  "type": "module",
  "devDependencies": {
    "pm2": "^5.4.3"
  }
}
```

```bash
npm install
```

```js
const retenidos = [];
let solicitud = 0;

setInterval(() => {
  for (let i = 0; i < 100; i += 1) {
    solicitud += 1;
    retenidos.push({ solicitud, payload: "x".repeat(1024) });
  }
  const { rss, heapUsed, external } = process.memoryUsage();
  const mb = (bytes) => Math.round(bytes / 1024 / 1024);
  console.log({ objetos: retenidos.length, rssMB: mb(rss), heapUsedMB: mb(heapUsed), externalMB: mb(external) });
}, 500);
```

```bash
node --inspect=127.0.0.1:9229 src/leak.js
```

```js
module.exports = {
  apps: [{ name: "memoria-academia", script: "src/cache-limitada.js", instances: 1 }],
};
```

> **Trampa común:** Configurar `max_memory_restart` en PM2 como única "solución" a un memory leak. Reiniciar el proceso oculta el síntoma temporalmente pero corta conexiones en curso y no elimina el *retainer* raíz.

#### Ejercicio verificable 5
Al ejecutar `node --inspect=127.0.0.1:9229 src/leak.js` y tomar dos Heap Snapshots separados por 15 segundos, ¿qué métrica crece de forma monotónica en consola y qué estructura en `src/leak.js` aparece como *retainer* en la vista *Comparison*?

<details>
<summary>Ver solución comentada</summary>

Tanto `objetos` como `heapUsedMB` y `rssMB` crecen sin estabilizarse en cada tick de 500 ms. Al comparar el Snapshot 2 contra el Snapshot 1 en Chrome DevTools (vista *Comparison*), el delta positivo de strings (`"x".repeat(1024)`) y objetos `{ solicitud, payload }` apunta en el panel *Retainers* directamente al array de ámbito de módulo `retenidos`.

</details>

**Respuesta esperada:** `heapUsedMB` y `rssMB` crecen de forma sostenida sin descender, y la vista *Comparison* señala al array `retenidos` como el *retainer* que impide al GC liberar los objetos.

</details>

#### 1. Crea el proyecto y Redis

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```bash
mkdir laboratorio-despachos
cd laboratorio-despachos
mkdir src
docker run --name redis-laboratorio-despachos -p 127.0.0.1:6379:6379 -d redis:7.2.5-alpine
```

```json
{
  "name": "laboratorio-despachos",
  "private": true,
  "type": "module",
  "dependencies": {
    "bullmq": "^5.0.0"
  }
}
```

</details>

#### 2. Implementa el cálculo CPU-bound

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```js
import { parentPort, workerData } from "node:worker_threads";

let puntuacion = workerData.semilla;
for (let i = 0; i < 8_000_000; i += 1) {
  puntuacion = (puntuacion * 31 + i) % 1_000_000_007;
}
parentPort.postMessage({ guia: workerData.guia, puntuacion });
```

</details>

#### 3. Implementa cluster, límite de Workers y productor

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```js
import cluster from "node:cluster";
import http from "node:http";
import os from "node:os";
import { Worker } from "node:worker_threads";
import { setTimeout as delay } from "node:timers/promises";
import { Queue } from "bullmq";

const cantidad = Math.min(2, os.availableParallelism());

if (cluster.isPrimary) {
  cluster.on("online", (worker) => console.log(`API PID ${worker.process.pid}`));
  cluster.on("exit", (worker) => console.log(`Terminó API PID ${worker.process.pid}`));
  for (let i = 0; i < cantidad; i += 1) cluster.fork();
} else {
  const cola = new Queue("laboratorio-etiquetas", {
    connection: { host: "127.0.0.1", port: 6379 },
  });
  let activos = 0;
  const esperando = [];

  async function conCupo(tarea) {
    if (activos >= 2) await new Promise((resolve) => esperando.push(resolve));
    activos += 1;
    try {
      return await tarea();
    } finally {
      activos -= 1;
      esperando.shift()?.();
    }
  }

  async function asignar(guia) {
    return conCupo(async () => {
      const worker = new Worker(new URL("./asignacion.js", import.meta.url), {
        workerData: { guia, semilla: 42 },
      });
      try {
        return await new Promise((resolve, reject) => {
          worker.once("message", resolve);
          worker.once("error", reject);
        });
      } finally {
        await worker.terminate();
      }
    });
  }

  function responder(res, status, cuerpo) {
    res.writeHead(status, { "content-type": "application/json" });
    res.end(JSON.stringify(cuerpo) + "\n");
  }

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, "http://127.0.0.1");
    const guia = url.searchParams.get("guia") ?? "RF-100";
    try {
      if (url.pathname === "/salud") {
        responder(res, 200, { ok: true, pid: process.pid, workersCpuActivos: activos });
      } else if (url.pathname === "/asignar") {
        responder(res, 200, { ...(await asignar(guia)), pid: process.pid });
      } else if (url.pathname === "/etiqueta") {
        const job = await cola.add("generar", { guia }, {
          jobId: `laboratorio-${guia}`,
          attempts: 3,
          backoff: { type: "exponential", delay: 100 },
        });
        responder(res, 202, { encolado: job.id, pid: process.pid });
      } else if (url.pathname === "/etiqueta-sincrona") {
        await delay(300);
        responder(res, 200, { generada: guia, pid: process.pid });
      } else {
        responder(res, 404, { error: "ruta no encontrada" });
      }
    } catch (error) {
      responder(res, 500, { error: error.message });
    }
  });

  server.listen(3000, "127.0.0.1", () => console.log(`Escuchando PID ${process.pid}`));
  process.on("SIGTERM", async () => {
    await cola.close();
    server.close(() => process.exit(0));
  });
}
```

</details>

#### 4. Implementa el consumidor con reintento y cierre

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```js
import { Worker } from "bullmq";
import { setTimeout as delay } from "node:timers/promises";

const efectosLocales = new Set();
const worker = new Worker(
  "laboratorio-etiquetas",
  async (job) => {
    if (job.attemptsMade === 0) throw new Error("fallo deliberado del primer intento");
    if (efectosLocales.has(job.data.guia)) return { duplicado: true };
    await delay(300);
    efectosLocales.add(job.data.guia);
    return { etiqueta: job.data.guia };
  },
  { connection: { host: "127.0.0.1", port: 6379 }, concurrency: 2 },
);

worker.on("failed", (job, error) => console.log(`Falló ${job?.id}: ${error.message}`));
worker.on("completed", (job) => console.log(`Completado ${job.id}`));
worker.on("error", (error) => console.error(error.message));

async function cerrar() {
  await worker.close();
  process.exit(0);
}
process.on("SIGINT", cerrar);
process.on("SIGTERM", cerrar);
```

</details>

#### 5. Ejecuta y observa

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```bash
node src/api.js
```

```bash
node src/trabajador-etiquetas.js
```

```bash
curl -s http://127.0.0.1:3000/salud &
curl -s 'http://127.0.0.1:3000/asignar?guia=RF-200' &
wait
```

```bash
time curl -s 'http://127.0.0.1:3000/etiqueta-sincrona?guia=RF-201'
time curl -s 'http://127.0.0.1:3000/etiqueta?guia=RF-202'
```

</details>

#### 6. Verificación y cierre

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```bash
docker rm -f redis-laboratorio-despachos
```

</details>

> **Hacia dónde vamos:** En el [Módulo 9: Observabilidad](/curso/node/9) continuarás dentro de tu misma carpeta viva `~/labs/node/aurora-node` (sin empezar en carpetas desconectadas) para avanzar hacia **Observabilidad y manejo de errores en producción**.
