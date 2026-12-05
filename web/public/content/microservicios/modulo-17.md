# Módulo 17 · Observabilidad en Node.js

Un microservicio Node.js sin observabilidad es una caja negra ante fallos distribuidos. Este módulo implementa telemetría moderna conectando **OpenTelemetry SDK (`@opentelemetry/sdk-node`)** con sus límites de cardinalidad, propagación explícita del estándar **W3C `traceparent`** sobre colas AMQP/Kafka (donde la red no lo hace sola), logging JSON ultrarrápido con **Pino/Winston**, almacenamiento económico en **Grafana Loki vs ELK** y métricas RED/USE con **`prom-client`**, vigilando además bloqueos del Event Loop.

## Objetivos del módulo

- Instrumentar trazas y spans en Node.js con **OpenTelemetry** cuidando atributos de baja cardinalidad.
- Inyectar y extraer manualmente o mediante wrappers la cabecera W3C **`traceparent`** en productores y consumidores RabbitMQ/Kafka.
- Emitir logs JSON estructurados con **Pino** incluyendo `traceId` y reglas estrictas de **redacción** de secretos/PII.
- Diseñar etiquetas indexadas económicas para **Grafana Loki / ELK** y métricas **`prom-client`** (incluyendo saturación del Event Loop).

> **De dónde venimos:** En el [Módulo 16: Spring · Observabilidad](/curso/microservicios/16) cerraste *Telemetría accionable para reducir MTTR*. Ahora abres `~/labs/microservicios/m17` dentro del proyecto **Tienda Aurora distribuida** para dar el siguiente paso lógico: **Ruta Node · Observabilidad en Node.js**.

## Aprende construyendo

### Tema 1: OpenTelemetry SDK para Node.js · Avanzado · 150 min

> **Problema real:** Una petición entra al BFF Node, llama a `inventory` y falla tras 4 segundos; nadie sabe si tardó la red, un parser interno o una query SQL — o peor: el desarrollador mete `userId` y `url` completa en atributos indexados disparando la factura del colector.

> **Modelo mental:** OpenTelemetry envuelve peticiones HTTP, PostgreSQL y Redis en **Spans** anidados bajo un único **`traceId`**. Inicializa el SDK **antes de importar `express`, `http` o `pg`** (usando `--import ./tracing.mjs` en Node 24) para que el parcheo de instrumentación funcione correctamente.

<details>
<summary>Capa 1: Versión esencial — Modelo de Trace, Span padre/hijo y cardinalidad</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m17` · Archivo/entorno `index.ts` · Estado previo: arrancas limpio en `~/labs/microservicios/m17` tras completar la preparación inicial del capítulo · Ejecución: `node index.ts`.

```js
// trace.mjs
import { randomUUID } from 'node:crypto';

function startSpan(name, parent) {
  return {
    traceId: parent?.traceId ?? randomUUID(),
    spanId: randomUUID(),
    parentId: parent?.spanId ?? null,
    name,
    start: performance.now(),
    attrs: {},
  };
}

function endSpan(span, ok = true) {
  return { ...span, durationMs: +(performance.now() - span.start).toFixed(2), status: ok ? 'OK' : 'ERROR' };
}

const root = startSpan('POST /orders');
const child = startSpan('inventory.reserve', root);
const finished = endSpan(child, true);

console.log('same-trace:', root.traceId === finished.traceId);
console.log('linked-parent:', finished.parentId === root.spanId, finished.status);
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Orden de carga ESM (`--import`) en Node 24</summary>

1. En proyectos ESM modernos de Node.js, carga `opentelemetry/sdk-node` mediante **`node --import ./telemetry.mjs dist/server.js`** antes del entrypoint para asegurar intercepción de módulos HTTP/Express/Undici.
2. **Regla de cardinalidad**: en spans y métricas usa nombres parametrizados (`/orders/:id`), jamás URLs con IDs ni emails en métricas/labels de Prometheus/Loki.

</details>

> **Trampa común:** Llamar `sdk.start()` al final del archivo `index.ts` después de `import express from 'express'`: en JavaScript ESM los módulos importados estáticamente ya quedan enlazados antes de ejecutar código, perdiendo la auto-instrumentación HTTP.

#### Glosario del tema

- **Span**: unidad nombrada de trabajo cronometrada con `startTime`, `duration`, atributos clave/valor y enlace `parentSpanId`.
- **OTLP (OpenTelemetry Protocol)**: protocolo binario/HTTP estándar (puertos `4317` gRPC / `4318` HTTP) para exportar señales hacia OTel Collector.

#### Ejercicio verificable

¿Por qué falla silenciosamente la auto-instrumentación HTTP de OpenTelemetry en Node si colocas `sdk.start()` después de `import express`?

<details>
<summary>Ver solución comentada</summary>

Porque la auto-instrumentación envuelve las librerías HTTP/Express en el instante en que se cargan; en módulos ESM es obligatorio inicializar el registro/hook OTel previamente usando el flag `--import ./instrumentation.mjs`.

</details>

---

### Tema 2: Propagación de `traceparent` sobre Kafka y RabbitMQ · Avanzado · 120 min

> **Problema real:** Las trazas distribuidas se ven perfectas entre Gateway -> Orders por HTTP, pero cuando Orders publica `OrderCreated` en Kafka/RabbitMQ el servicio de Facturación genera un **`traceId` completamente nuevo** rompiendo el historial de extremo a extremo.

> **Modelo mental:** A diferencia de HTTP donde las cabeceras viajan automáticamente si instrumentas `fetch`, los mensajes en brokers asíncronos cruzan colas en forma de objetos de evento. El productor debe **inyectar** el `traceparent` activo W3C dentro de `msg.headers` y el consumidor debe **extraerlo** para iniciar su span hijo vinculado al `traceId` original.

<details>
<summary>Capa 1: Versión esencial — Inyectar y extraer `traceparent` W3C en Node</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m17` · Archivo/entorno `propagate.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/microservicios/m17` · Ejecución: `node propagate.mjs`.

```js
// propagate.mjs
function injectTraceparent(traceId, spanId) {
  return `00-${traceId}-${spanId}-01`; // version-traceId-parentSpanId-sampledFlag
}

function extractTraceparent(traceparent) {
  const [version, traceId, parentSpanId, flags] = traceparent.split('-');
  return { version, traceId, parentSpanId, flags };
}

const header = injectTraceparent('4bf92f3577b34da6a3ce929d0e0e4736', '00f067aa0ba902b7');
const kafkaMsg = { headers: { traceparent: header }, value: JSON.stringify({ orderId: 'o1' }) };
const extracted = extractTraceparent(kafkaMsg.headers.traceparent);

console.log('traceId-ok:', extracted.traceId === '4bf92f3577b34da6a3ce929d0e0e4736');
console.log('parentSpan-ok:', extracted.parentSpanId === '00f067aa0ba902b7');
```

En aplicaciones Node con `@opentelemetry/api`, usa directamente `propagation.inject(context.active(), message.headers)` al publicar y `const parentCtx = propagation.extract(ROOT_CONTEXT, message.headers)` antes de envolver el procesamiento en `context.with(parentCtx, ...)`.

</details>

<details>
<summary>Capa 2: Profundización profesional — Link vs Child en procesamiento batch</summary>

Si un consumidor KafkaJS lee **lotes de 50 mensajes** de golpe para hacer un bulk insert, en lugar de escoger el `traceId` de un solo mensaje usa **OpenTelemetry Span Links** (`links: msgs.map(m => extractContext(m.headers))`) en el span del lote para mantener trazabilidad exacta hacia los 50 productores originales.

</details>

> **Trampa común:** Meter `traceId` en el cuerpo de negocio JSON en vez de cabeceras de transporte del mensaje o olvidar convertir Buffers de cabeceras KafkaJS (`headerVal.toString('utf8')`) antes de extraer contexto.

#### Glosario del tema

- **`propagation.inject` / `extract`**: primitivas estándar de la API OpenTelemetry para serializar y restaurar contexto distribuido W3C en mapas de cabeceras agnósticos al protocolo.
- **Span Link**: relación en OpenTelemetry que conecta un único span de procesamiento batch con múltiples trazas productoras independientes.

#### Ejercicio verificable

¿Por qué al leer `headers.traceparent` en KafkaJS es habitual que falle `propagation.extract` si no normalizas tipos primero?

<details>
<summary>Ver solución comentada</summary>

Porque `kafkajs` entrega los valores de `message.headers` como **`Buffer`** binarios en lugar de strings planos; hay que convertir explícitamente `Buffer.isBuffer(val) ? val.toString('utf8') : val` antes de pasarlo al extractor W3C.

</details>

---

### Tema 3: Logging estructurado de alto rendimiento con Pino / Winston · Intermedio · 90 min

> **Problema real:** Los logs se imprimen con `console.log("Error en pedido " + id)` en varias líneas que se intercalan cuando llegan 100 peticiones concurrentes, mientras un bug imprime cabeceras `Authorization` completas exponiendo tokens JWT de usuarios.

> **Modelo mental:** Emite siempre **un objeto JSON por evento hacia stdout** (sin archivos locales manuales rotados por Node: la plataforma recoge stdout) usando **Pino** (bajo overhead sobre el Event Loop), enriquecido automáticamente con `traceId` / `requestId` y **redacción estricta (`redact`)** de campos sensibles.

<details>
<summary>Capa 1: Versión esencial — Logger JSON seguro y redacción obligatoria</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m17` · Archivo/entorno `log.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/microservicios/m17` · Ejecución: `node log.mjs`.

```js
// log.mjs
const SENSITIVE_KEYS = new Set(['password', 'authorization', 'token']);

function log(level, msg, fields = {}) {
  const safeFields = Object.fromEntries(
    Object.entries(fields).map(([k, v]) => [k, SENSITIVE_KEYS.has(k.toLowerCase()) ? '[REDACTED]' : v])
  );
  console.log(JSON.stringify({
    ts: new Date().toISOString(),
    level,
    service: 'orders',
    ...safeFields,
    msg,
  }));
}

log('info', 'order.created', { orderId: 'o1', traceId: 't1' });
log('error', 'auth.failed', { traceId: 't1', authorization: 'Bearer secreto123' });
```

En **Pino** real configura `redact: ['req.headers.authorization', '*.password', '*.token']` y `pino-http` para inyectar `req.id` automáticamente.

</details>

<details>
<summary>Capa 2: Profundización profesional — Por qué Pino supera a `console.log` bajo carga</summary>

Escribir logs sincronizados/pesados en el Event Loop bloquea las siguientes peticiones HTTP en Node. **Pino** delega el formateo rápido JSON y puede enviar logs de forma asíncrona mediante worker transports sin robar milisegundos preciosos al hilo único principal. Además combina con `@opentelemetry/instrumentation-pino` para inyectar `trace_id` y `span_id` automáticamente sin pasarlo a mano en cada línea.

</details>

> **Trampa común:** Habilitar `pino-pretty` (colores bonitos en texto multilínea) en producción: degrada rendimiento en Node y rompe el parsing JSON de Loki/Elasticsearch.

#### Glosario del tema

- **Pino**: logger JSON de bajísima sobrecarga diseñado para microservicios Node.js orientados a streaming de stdout.
- **`redact` paths**: configuración declarativa en Pino para censurar automáticamente campos secretos antes de serializar cualquier entrada de log.

#### Ejercicio verificable

¿Por qué los microservicios Node en Docker/Kubernetes escriben sus logs JSON a `stdout`/`stderr` en lugar de rotar archivos `.log` en disco dentro del contenedor?

<details>
<summary>Ver solución comentada</summary>

Los contenedores son efímeros; si el pod muere o se reescala se pierden los logs en disco local, y llenar el disco del contenedor puede provocar evicción del pod. Emitir a `stdout` permite a FluentBit / Grafana Alloy / CloudWatch recolectar en tiempo real de forma desacoplada.

</details>

---

### Tema 4: Centralización económica: Grafana Loki vs ELK · Intermedio · 90 min

> **Problema real:** Al activar agregación de logs centralizada en 30 microservicios, el equipo configura **Grafana Loki** poniendo `traceId` y `userId` como *stream labels*: el índice explota a millones de streams diminutos y Loki cae o bloquea ingesta.

> **Modelo mental:** **ELK (Elasticsearch)** indexa *todas las palabras dentro del texto/JSON* (búsquedas flexibles, pero costoso en RAM/disco). **Grafana Loki** solo indexa **etiquetas estructurales de bajísima cardinalidad** (`{service="orders", env="prod", level="error"}`) guardando los bloques JSON comprimidos; filtras primero por etiqueta y luego haces parsing rápido dentro del contenido (`| json | traceId="t1"`).

<details>
<summary>Capa 1: Versión esencial — Consulta por etiquetas estables + filtro JSON</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m17` · Archivo/entorno `labels.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 3** dentro de `~/labs/microservicios/m17` · Ejecución: `node labels.mjs`.

```js
// labels.mjs
const logStreams = [
  { labels: { service: 'orders', level: 'error' }, line: { traceId: 't1', msg: 'db timeout' } },
  { labels: { service: 'orders', level: 'info' }, line: { traceId: 't2', msg: 'created' } },
  { labels: { service: 'billing', level: 'error' }, line: { traceId: 't3', msg: 'declined' } },
];

// Simula LogQL: {service="orders", level="error"} | json | traceId="t1"
const matched = logStreams.filter(
  s => s.labels.service === 'orders' && s.labels.level === 'error' && s.line.traceId === 't1'
);
console.log(matched.length, matched[0].line.msg);
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Regla de oro para labels en Loki</summary>

Etiquetas válidas (decenas de valores acotados): `cluster`, `namespace`, `service`, `env`, `level`. Etiquetas **prohibidas** en Loki: `userId`, `ip`, `traceId`, `orderId`, `url`: esas siempre permanecen **dentro del JSON del cuerpo del log**, consultables rápidamente con LogQL (`| json | orderId="o1"`).

</details>

> **Trampa común:** Indexar identificadores dinámicos por petición como etiquetas de stream en Loki (`stream explosion`), multiplicando miles de veces los archivos chunk e índices.

#### Glosario del tema

- **LogQL**: lenguaje de consultas de Grafana Loki para seleccionar streams por etiquetas estáticas y filtrar/extraer campos JSON al vuelo (`| json`).
- **Stream Cardinality**: número total de combinaciones únicas de labels activas enviadas simultáneamente a un sistema de logs.

#### Ejercicio verificable

En LogQL sobre Grafana Loki, ¿dónde debes buscar un `userId = "u-9921"` que sufrió un error en `orders`?

<details>
<summary>Ver solución comentada</summary>

Primero seleccionas el stream de baja cardinalidad `{service="orders", level="error"}` y después aplicas filtro en pipeline sobre el JSON del cuerpo: `| json | userId="u-9921"`.

</details>

---

### Tema 5: Métricas con `prom-client` y salud del Event Loop · Intermedio · 120 min

> **Problema real:** Un microservicio Node deja de responder a nuevos usuarios durante 4 segundos cada minuto aunque su CPU marca solo 25% en un host de 4 núcleos (`1 núcleo al 100%` ejecutando un parsing JSON gigante bloquea todo el Event Loop sin métricas visibles).

> **Modelo mental:** En Node.js monitorizar únicamente uso global de CPU engaña porque JavaScript corre en un solo hilo: necesitas métricas **RED** (`prom-client` `Histogram` + `Counter` con rutas parametrizadas) combinadas con **Event Loop Lag** (`collectDefaultMetrics` -> `nodejs_eventloop_lag_p99_seconds`) para detectar bloqueos síncronos en segundos.

<details>
<summary>Capa 1: Versión esencial — Counter / Histogram limpios con `prom-client`</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m17` · Archivo/entorno `metrics.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 4** dentro de `~/labs/microservicios/m17` · Ejecución: `node metrics.mjs`.

```js
// metrics.mjs
class Counter {
  constructor() { this.values = new Map(); }
  inc(labels = {}, n = 1) {
    const key = JSON.stringify(labels);
    this.values.set(key, (this.values.get(key) || 0) + n);
  }
  get(labels = {}) { return this.values.get(JSON.stringify(labels)) || 0; }
}

const httpRequests = new Counter();
httpRequests.inc({ route: '/orders/:id', status: '200' });
httpRequests.inc({ route: '/orders/:id', status: '500' });
httpRequests.inc({ route: '/orders/:id', status: '200' });

console.log('200:', httpRequests.get({ route: '/orders/:id', status: '200' }));
console.log('500:', httpRequests.get({ route: '/orders/:id', status: '500' }));
```

Activa `collectDefaultMetrics()` en `prom-client` para exponer gratis en `/metrics` métricas vitales de runtime V8/libuv (`process_resident_memory_bytes`, `nodejs_heap_size_used_bytes`, `nodejs_eventloop_lag_seconds` y handles activos).

</details>

<details>
<summary>Capa 2: Profundización profesional — Proteger `/metrics` y normalizar rutas</summary>

1. Asegúrate de usar `req.route?.path` (`'/orders/:id'`) en lugar de `req.originalUrl` (`'/orders/83910'`) para evitar explosión de series Prometheus en rutas dinámicas (y usa etiqueta `'/unmatched'` para `404` evitando escaneos aleatorios de bots).
2. Sirve `/metrics` únicamente dentro de la red interna o puerto de administración separado para no filtrar topología ni tráfico a Internet.

</details>

> **Trampa común:** Usar `req.url` como etiqueta `path` en métricas Express/Fastify: un bot escaneando 100.000 URLs falsas `404` creará 100.000 series temporales y colapsará tu instancia Node y Prometheus.

#### Glosario del tema

- **Event Loop Lag**: retraso medido entre el instante en que un timer debería dispararse y cuando el Event Loop queda libre para atenderlo; indicador directo de código síncrono bloqueante o presión GC.
- **`collectDefaultMetrics()`**: helper oficial de `prom-client` que instrumenta automáticamente memoria, Garbage Collector y Event Loop de Node.js.

#### Ejercicio verificable

¿Por qué un microservicio Node corriendo en una máquina de 4 vCPU puede sufrir graves timeouts HTTP marcando un `25%` de CPU total del contenedor?

<details>
<summary>Ver solución comentada</summary>

Porque el hilo único del Event Loop solo puede saturar **1 vCPU completo (`100% / 4 = 25%`)**. Si alguien ejecuta hashing síncrono, compresión pesada sin `Worker` o regex catastrófico (ReDoS), el único núcleo que atiende el Event Loop queda al 100% bloqueando todas las conexiones mientras los otros 3 vCPUs están ociosos.

</details>

---

## Cierre del módulo

La observabilidad completa en Node.js enlaza OpenTelemetry inicializado antes de los imports HTTP (`--import`), propagación manual/OTel de `traceparent` entre colas Kafka/AMQP, logging JSON rápido y redactado con Pino hacia Loki/ELK sin labels de alta cardinalidad, y métricas `prom-client` que miden tanto latencia p99 HTTP como Event Loop Lag.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Servicio Node observable en producción* en `~/labs/microservicios/m17`. En el [Módulo 18: Spring · Cloud avanzado](/curso/microservicios/18) tomarás exactamente esta base para construir **Ruta Spring · Microservicios con Spring Cloud**.
