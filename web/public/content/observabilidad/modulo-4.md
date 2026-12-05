# Módulo 4: Trazabilidad distribuida con OpenTelemetry y contexto W3C

> **Tu punto de partida real:** Ya dominas logs JSON en Loki y métricas PromQL en Grafana. Cuando una petición de usuario tarda 3,2 segundos atravesando `gateway -> pedidos -> pagos -> postgresql`, las métricas te dicen *que está lento* y los logs dicen *qué pasó adentro*, pero no ves en un mapa temporal qué eslabón exacto consumió los 3 segundos. Aquí entras al tercer pilar (**Trazas distribuidas**) usando el estándar abierto **OpenTelemetry (OTel)**, el encabezado W3C **`traceparent`** y el **OTel Collector** enviando hacia **Grafana Tempo**.

> **De dónde venimos:** En el [Módulo 3: PromQL y Grafana](/curso/observabilidad/3) cerraste *Tablero Grafana RED/USE con consultas PromQL correctas de tasa, error y percentiles p95/p99*. Ahora abres `~/labs/observabilidad/m4` dentro del proyecto **Operar Tienda Aurora con SLO** para dar el siguiente paso lógico: **Trazabilidad distribuida con OpenTelemetry y contexto W3C**.

## Aprende construyendo

### Tema 1: Anatomía de trazas y spans con propagación W3C Trace Context · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir exactamente qué es una **Traza (*Trace*)** frente a cada **Span** individual dentro de un diagrama de cascada (*waterfall*);
- leer los cuatro campos hexadecimales de la cabecera estándar **`traceparent`** del W3C (`version-trace_id-parent_id-flags`);
- explicar cómo se reconstruye el árbol padre-hijo cuando una petición salta por HTTP o colas de mensajería entre varios servicios.

> **Antes de seguir:** Cada librería propietaria antigua inventaba sus propias cabeceras (`X-B3-TraceId`, `uber-trace-id`, `X-Amzn-Trace-Id`), haciendo que servicios en distintos lenguajes no se entendieran; el estándar universal actual es **W3C Trace Context (`traceparent`)**.

> **Problema real:** Un cliente entra al checkout y tarda 4 segundos. El equipo de `gateway` culpa a `pagos`; `pagos` culpa a la base de datos; y la base de datos marca 5 ms por consulta. Sin un diagrama cascada de trazas distribuidas, nadie descubre que `pagos` estaba lanzando 45 consultas secuenciales en bucle (`N+1`) en vez de una sola consulta por lote.

> **Modelo mental:**
> - Una **Traza (`Trace`)** es la **fotografía completa de un viaje** de principio a fin, identificada por un **`trace_id`** único de 32 dígitos hexadecimales (16 bytes).
> - Cada **Span** es un **segmento cronológico con inicio, duración y atributos** dentro de ese viaje (ej. `HTTP POST /pagos`, `SQL SELECT inventario`), con su propio `span_id` (16 hex) y un **`parent_span_id`** apuntando a quién lo llamó.
> - Cuando Servicio A llama por HTTP a Servicio B, pega la nota **`traceparent: 00-<trace_id>-<span_id_A>-01`**; Servicio B crea su propio span poniendo `<span_id_A>` como su padre, formando el árbol temporal completo sin que A y B se conozcan entre sí.

#### Cómo funciona

```mermaid
sequenceDiagram
  Client->>Gateway: GET /checkout
  Note right of Gateway: Crea Trace ID (32 hex) + Span A (16 hex)
  Gateway->>Pagos: POST /cobrar (Header traceparent: 00-traceId-spanA-01)
  Note right of Pagos: Crea Span B (parent=spanA)
  Pagos->>DB: SELECT saldo (Span C, parent=spanB)
  DB-->>Pagos: 4ms
  Pagos-->>Gateway: 200 OK (1800ms -> N+1 detectado en waterfall!)
```

1. **Estándar W3C `traceparent`:** Tiene formato fijo `00-<32 hex trace_id>-<16 hex parent_id>-<2 hex flags>` (donde `01` significa muestreado/*sampled* y `00` no muestreado).
2. **Atributos y Eventos dentro de un Span:** Añade etiquetas útiles (`db.system="postgresql"`, `order.id="ord-55"`) y eventos puntuales (`span.addEvent("cache_miss")`) para enriquecer el diagnóstico sin contaminar métricas Prometheus.
3. **Propagación en colas asíncronas:** En Kafka, RabbitMQ o SQS no hay petición HTTP síncrona, así que el productor inyecta `traceparent` dentro de los *Message Headers/Attributes* y el consumidor lo extrae al procesar el mensaje.

#### Glosario del tema
- **Trace y Span:** Una *Trace* representa el recorrido completo de una petición distribuida bajo un `trace_id`; cada *Span* es una operación individual cronometrada con `span_id`, `parent_span_id`, marcas de tiempo y estado.
- **W3C `traceparent`:** Cabecera HTTP estándar (`00-<trace_id>-<parent_id>-<flags>`) adoptada por OpenTelemetry para propagar el contexto de trazabilidad entre microservicios heterogéneos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Operar Tienda Aurora con SLO** · Carpeta `~/labs/observabilidad/m4` · Archivo/entorno terminal en `~/labs/observabilidad/m4` · Estado previo: arrancas limpio en `~/labs/observabilidad/m4` tras completar la preparación inicial del capítulo · Ejecución: `mkdir -p ~/obs-lab-m4 && cd ~/obs-lab-m4`.

Escribe una herramienta rápida de inspección y propagación W3C `traceparent` en Node.js estándar generando `trace_id` de 16 bytes (`32 hex`) y `span_id` de 8 bytes (`16 hex`), simulando la herencia `parent_span_id` entre dos servicios:

```bash
mkdir -p ~/obs-lab-m4 && cd ~/obs-lab-m4
cat <<'EOF' > w3c-traceparent.mjs
import crypto from 'node:crypto';

function newTraceId() { return crypto.randomBytes(16).toString('hex'); }
function newSpanId() { return crypto.randomBytes(8).toString('hex'); }

function parseTraceparent(header) {
  const match = /^00-([0-9a-f]{32})-([0-9a-f]{16})-([0-9a-f]{2})$/.exec(header || '');
  if (!match) return null;
  return { traceId: match[1], parentSpanId: match[2], sampled: match[3] === '01' };
}

// 1. Gateway inicia traza nueva
const traceId = newTraceId();
const spanGateway = newSpanId();
const headerEnviado = `00-${traceId}-${spanGateway}-01`;
console.log('Cabecera W3C enviada al Servicio Pagos:', headerEnviado);

// 2. Pagos extrae contexto y crea su span hijo enlazado
const ctx = parseTraceparent(headerEnviado);
const spanPagos = {
  trace_id: ctx.traceId,
  span_id: newSpanId(),
  parent_span_id: ctx.parentSpanId,
  name: 'POST /pagos',
  sampled: ctx.sampled,
};
console.log('Span hijo generado en Pagos:', JSON.stringify(spanPagos));
EOF

node w3c-traceparent.mjs
```

> **Salida esperada:** Imprime una cabecera válida de 55 caracteres `00-<32hex>-<16hex>-01` y muestra cómo el Span de `pagos` conserva el mismo `trace_id` global enlazando `parent_span_id` hacia el `span_id` de `gateway`.

> **Trampa común:** Generar un `trace_id` o `span_id` compuesto únicamente de ceros (`0000...0000`) en tests o mocks manuales: la especificación W3C declara inválidos los IDs todo-ceros y OpenTelemetry los descarta silenciosamente.

> **Si algo falla:**
> - **Al pasar por un proxy o balanceador intermedio desaparece la relación padre-hijo:** Verifica que tu API Gateway o Ingress (como NGINX/Envoy) no esté filtrando ni reescribiendo la cabecera `traceparent` (y configura propagación explícita si el proxy crea un span propio).

> **Dudas frecuentes:**
> - *¿Qué ocurre si el servicio origen no enviaba `traceparent`?* El primer servicio crea un `trace_id` nuevo limpio y propaga ese desde allí hacia adelante.

#### Ejercicio verificable 1
En la cabecera estándar W3C `traceparent: 00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01`, ¿qué indica exactamente la cuarta parte (`01`) al final de la cadena?

**Respuesta esperada:** Que la traza está marcada como muestreada (sampled = true)
</details>

### Tema 2: Instrumentación automática y manual con SDK de OpenTelemetry · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- diferenciar la **instrumentación automática** (HTTP, Express, PostgreSQL, Redis sin tocar lógica de negocio) de los **spans manuales** de dominio;
- registrar excepciones reales (`span.recordException(err)` + `SpanStatusCode.ERROR`) y garantizar siempre `span.end()` dentro de **`try { ... } finally { span.end(); }`**;
- evitar el acoplamiento a proveedores propietarios exportando siempre mediante protocolo estándar **OTLP** (*OpenTelemetry Protocol*).

> **Antes de seguir:** **OpenTelemetry (OTel)** es un estándar neutro CNCF (la fusión de OpenTracing y OpenCensus): instrumentas tu código **una sola vez** con el SDK de OTel y mañana puedes cambiar de Jaeger a Grafana Tempo o Datadog cambiando solo dos líneas de configuración sin reescribir tu app.

> **Problema real:** Un desarrollador crea un span manual `const span = tracer.startSpan('validar-tarjeta')`. Lanza una excepción dentro del bloque de validación y hace `return` temprano antes de llegar al `span.end()` al final de la función. Ese span queda colgado abierto en memoria para siempre (fuga de RAM y traza incompleta), y la traza aparece en verde falso porque nadie marcó el código de error.

> **Modelo mental:**
> - **Auto-instrumentación** instala "sensores en las puertas y enchufes" automáticamente al arrancar la app (`--require @opentelemetry/auto-instrumentations-node/register` o `opentelemetry-instrument python app.py`): captura cada ruta HTTP entrante, cada `fetch` saliente y cada query SQL en cero líneas de código de negocio.
> - **Instrumentación manual** añade sensores quirúrgicos dentro de tus funciones críticas de negocio (`procesar_fraude`, `generar_pdf`), usando siempre el patrón blindado **`try { ... } catch (err) { span.recordException(err); span.setStatus({ code: ERROR }); throw err; } finally { span.end(); }`** para no filtrar jamás spans abiertos.

#### Cómo funciona

```mermaid
flowchart LR
  Auto["Auto-instrumentación (HTTP / SQL / Redis)"] --> SDK["OTel TracerProvider + BatchSpanProcessor"]
  Manual["Spans manuales (try / catch / finally span.end)"] --> SDK
  SDK -->|"Exporta OTLP (gRPC :4317 o HTTP :4318)"| Col["OpenTelemetry Collector"]
```

1. **`BatchSpanProcessor` vs `SimpleSpanProcessor`:** Usa siempre `BatchSpanProcessor` en producción para agrupar spans y enviarlos en lotes asíncronos sin frenar la respuesta al usuario.
2. **Cerrar en `finally` es ley:** Garantiza que, pase lo que pase (éxito, `return` temprano o excepción), el span registre su duración real y libere la memoria.
3. **Atributos semánticos estándar (*Semantic Conventions*):** Usa nombres estándar de OpenTelemetry (`service.name`, `http.response.status_code`, `db.system`) para que cualquier visor como Grafana o Jaeger los entienda de forma automática.

#### Glosario del tema
- **OpenTelemetry (OTel):** Estándar CNCF abierto y agnóstico de proveedor que unifica SDKs, APIs y protocolos (**OTLP**) para generar y recolectar trazas, métricas y logs.
- **OTLP (*OpenTelemetry Protocol*):** Protocolo binario/JSON estándar de transporte de telemetría sobre gRPC (puerto `4317`) o HTTP (puerto `4318`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Operar Tienda Aurora con SLO** · Carpeta `~/labs/observabilidad/m4` · Archivo/entorno terminal en `~/labs/observabilidad/m4` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/observabilidad/m4` · Ejecución: `cd ~/obs-lab-m4`.

Escribe el patrón canónico seguro de instrumentación manual con **OpenTelemetry** (en Node.js o equivalente Python) garantizando registro de excepción, estado `ERROR` y cierre obligatorio en `finally`, verificando su estructura y sintaxis:

```bash
cd ~/obs-lab-m4
cat <<'EOF' > span-seguro-patron.mjs
// Patrón oficial seguro OpenTelemetry para spans manuales alrededor de operaciones críticas
const SpanStatusCode = { OK: 1, ERROR: 2 };

export async function ejecutarConSpan(tracer, nombreOperacion, atributos, fn) {
  return tracer.startActiveSpan(nombreOperacion, { attributes: atributos }, async (span) => {
    try {
      const resultado = await fn(span);
      span.setStatus({ code: SpanStatusCode.OK });
      return resultado;
    } catch (err) {
      span.recordException(err);
      span.setStatus({ code: SpanStatusCode.ERROR, message: err.message });
      throw err;
    } finally {
      span.end();
    }
  });
}

// Simulación verificable sin necesitar backend externo encendido
const mockTracer = {
  startActiveSpan: async (name, opts, cb) => {
    const events = [];
    const mockSpan = {
      recordException: (e) => events.push(`exception:${e.message}`),
      setStatus: (s) => events.push(`status:${s.code}`),
      end: () => events.push('ended:true'),
    };
    try { return await cb(mockSpan); } finally { console.log(name, opts.attributes, events); }
  }
};

await ejecutarConSpan(mockTracer, 'validar-pago', { 'order.id': 'ord-77' }, async () => 'OK');
await ejecutarConSpan(mockTracer, 'cobrar-tarjeta', { 'order.id': 'ord-77' }, async () => {
  throw new Error('Fondos insuficientes');
}).catch(() => {});
EOF

node span-seguro-patron.mjs
```

> **Salida esperada:** Para el caso exitoso registra `['status:1', 'ended:true']`; para el caso fallido registra `['exception:Fondos insuficientes', 'status:2', 'ended:true']` garantizando cierre en `finally` incluso al relanzar el error.

> **Trampa común:** Olvidar propagar el error (`throw err`) después de `span.recordException(err)` dentro del bloque `catch`: tragas la excepción silenciosamente haciendo creer al código llamador que el pago funcionó mientras solo lo anotaste en el span.

> **Si algo falla:**
> - **Tus spans manuales aparecen sueltos como trazas separadas en vez de hijos dentro del span HTTP de Express/Fastify:** Usaste `tracer.startSpan(...)` en lugar de **`tracer.startActiveSpan(...)`**, que es el que actualiza el contexto activo para que los hijos automáticos se aniden debajo.

> **Dudas frecuentes:**
> - *¿Qué variables de entorno estándar entiende cualquier SDK oficial de OpenTelemetry sin tocar código?* `OTEL_SERVICE_NAME=pagos-api`, `OTEL_EXPORTER_OTLP_ENDPOINT=http://otel-collector:4317` y `OTEL_EXPORTER_OTLP_PROTOCOL=grpc` (o `http/protobuf`).

#### Ejercicio verificable 2
Al instrumentar manualmente una función crítica con OpenTelemetry, ¿en qué bloque de control de flujo debes llamar siempre a `span.end()` y qué método registra la traza del error cuando falla?

**Respuesta esperada:** En finally { span.end(); } y con span.recordException(err) más setStatus(ERROR)
</details>

### Tema 3: `OpenTelemetry Collector` y almacenamiento de trazas en `Grafana Tempo` · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar la arquitectura en tres etapas del **OpenTelemetry Collector** (**`receivers` -> `processors` -> `exporters`** unidos en `service.pipelines`);
- desplegar el Collector recibiendo OTLP (`4317`/`4318`) y enviando trazas hacia **Grafana Tempo**;
- proteger la memoria del Collector añadiendo obligatoriamente el procesador **`memory_limiter`** + **`batch`**.

> **Antes de seguir:** Enviar trazas directamente desde cien microservicios hacia la base de datos de trazas obliga a configurar credenciales, lotes, reintentos y filtros dentro de cada lenguaje por separado.

> **Problema real:** Tienes servicios en Node, Go y Python enviando trazas directamente a Jaeger. Cuando decides añadir un atributo común (`deployment.environment = prod`), redactar cabeceras sensibles o cambiar de almacenamiento hacia Grafana Tempo, tienes que modificar, recompilar y redesplegar los veinte servicios uno por uno.

> **Modelo mental:** El **OpenTelemetry Collector** es la **centralita telefónica y depuradora central** de toda tu telemetría:
> - **`receivers:`** Las puertas de entrada (por ejemplo `otlp` escuchando gRPC en `:4317` y HTTP en `:4318`).
> - **`processors:`** Los filtros en cadena por donde pasa cada dato en orden exacto (`memory_limiter` primero para no morir por OOM bajo avalanchas, luego filtros o redactado de secretos, y `batch` para comprimir envíos).
> - **`exporters:`** Las salidas finales (`otlp/tempo`, `prometheusremotewrite`, `debug`), conectadas limpiamente en `service.pipelines.traces`.

#### Cómo funciona

```mermaid
flowchart LR
  Apps["Apps Node / Python / Go (OTLP :4317 / :4318)"] --> Rec["Collector Receiver: otlp"]
  Rec --> Mem["Processor: memory_limiter (primero!)"]
  Mem --> Batch["Processor: batch"]
  Batch --> Exp["Exporter: otlp -> Grafana Tempo (:4317)"]
  Tempo["Grafana Tempo (storage barato sin índices pesados)"] --> Graf["Grafana UI"]
```

1. **Orden estricto de procesadores (`memory_limiter` primero):** `memory_limiter` va siempre el primero en `processors: [memory_limiter, batch]` para rechazar tráfico sobrante con contrapresión antes de llenar la RAM del Collector.
2. **Desacoplamiento total:** Si mañana cambias Tempo por Honeycomb o Datadog, cambias 5 líneas en `otel-collector-config.yaml` sin tocar ni recompilar ninguna aplicación.
3. **Grafana Tempo:** Igual que Loki no indexa todo el texto de los logs, **Tempo** almacena bloques Parquet/OTLP en disco o S3/Floci buscando al instante por `trace_id` y con soporte TraceQL.

#### Glosario del tema
- **OpenTelemetry Collector:** Agente o servicio independiente encargado de recibir (`receivers`), transformar/filtrar (`processors`) y exportar (`exporters`) métricas, logs y trazas de múltiples lenguajes hacia cualquier backend.
- **Grafana Tempo:** Sistema distribuido de almacenamiento de trazas de bajo coste diseñado para escalar con almacenamiento de objetos (S3/local) e integrarse nativamente con Grafana, Loki y Prometheus.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Operar Tienda Aurora con SLO** · Carpeta `~/labs/observabilidad/m4` · Archivo/entorno `otel-collector-config.yaml` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/observabilidad/m4` · Ejecución: `mkdir -p ~/obs-lab-m4/collector-stack && cd ~/obs-lab-m4/collector-stack`.

Escribe la configuración completa y validada del Collector (`otel-collector-config.yaml`) + `tempo.yaml` + `compose.yaml` y valídala con la imagen oficial `otel/opentelemetry-collector-contrib`:

```bash
mkdir -p ~/obs-lab-m4/collector-stack && cd ~/obs-lab-m4/collector-stack
cat <<'EOF' > otel-collector-config.yaml
receivers:
  otlp:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317
      http:
        endpoint: 0.0.0.0:4318

processors:
  memory_limiter:
    check_interval: 1s
    limit_mib: 400
    spike_limit_mib: 100
  batch:
    timeout: 2s
    send_batch_size: 512

exporters:
  otlp/tempo:
    endpoint: tempo:4317
    tls:
      insecure: true

service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [memory_limiter, batch]
      exporters: [otlp/tempo]
EOF

cat <<'EOF' > tempo.yaml
server:
  http_listen_port: 3200
distributor:
  receivers:
    otlp:
      protocols:
        grpc:
          endpoint: 0.0.0.0:4317
storage:
  trace:
    backend: local
    local:
      path: /var/tempo/traces
EOF

docker run --rm -v "$PWD":/etc/otelcol-contrib \
  otel/opentelemetry-collector-contrib:0.114.0 \
  validate --config=/etc/otelcol-contrib/otel-collector-config.yaml
```

> **Salida esperada:** El comando `otelcol-contrib validate` valida `otel-collector-config.yaml` devolviendo código `0` sin errores de esquema, confirmando `receivers -> processors [memory_limiter, batch] -> exporters [otlp/tempo]`.

> **Trampa común:** Declarar un procesador o exportador arriba en el archivo YAML (por ejemplo `batch:`) pero olvidar incluirlo en la lista debajo de `service.pipelines.traces.processors`: en OpenTelemetry Collector, cualquier componente declarado arriba que no figure explícitamente en `service.pipelines` **no se ejecuta nunca**.

> **Si algo falla:**
> - **Las aplicaciones reciben `Connection refused` al enviar a `otel-collector:4317`:** Desde OpenTelemetry Collector v0.95+, los receptores `otlp` enlazan por seguridad únicamente en `localhost` si no especificas `endpoint: 0.0.0.0:4317` y `0.0.0.0:4318` dentro de Docker/Kubernetes como hicimos arriba.

> **Dudas frecuentes:**
> - *¿Puedo emitir logs, métricas y trazas todo junto por el mismo puerto OTLP `4317`?* Sí: el protocolo OTLP transporta las tres señales, y dentro de `service.pipelines` simplemente añades `metrics:` y `logs:` apuntando respectivamente a Prometheus/Mimir y Loki.

#### Ejercicio verificable 3
Dentro de la sección `processors:` de `service.pipelines.traces` en `otel-collector-config.yaml`, ¿qué procesador debe colocarse **siempre en primer lugar** para proteger al Collector contra picos de tráfico y evitar caídas por falta de RAM?

**Respuesta esperada:** memory_limiter
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra el módulo verificando la cadena completa de trazabilidad:
1. Comprueba con `node w3c-traceparent.mjs` el formato exacto de `traceparent` y la relación `parent_span_id`.
2. Verifica en `span-seguro-patron.mjs` el patrón `try / catch (recordException) / finally (span.end)`.
3. Valida con `otelcol-contrib validate` tu `otel-collector-config.yaml` conectando OTLP `:4317/:4318` con `memory_limiter`, `batch` y `otlp/tempo`.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Trazas distribuidas de extremo a extremo propagando W3C traceparent vía OTel Collector a Tempo* en `~/labs/observabilidad/m4`. En el [Módulo 5: Tail Sampling y MELT](/curso/observabilidad/5) tomarás exactamente esta base para construir **Tail Sampling, Exemplars y correlación MELT completa**.
