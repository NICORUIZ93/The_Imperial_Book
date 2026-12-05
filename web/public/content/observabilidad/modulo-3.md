# Módulo 3: Trazabilidad distribuida con OpenTelemetry y muestreo

> Sigue una petición de usuario a través de múltiples microservicios HTTP, colas y bases de datos instrumentando con OpenTelemetry estándar, propagando contexto W3C y aplicando *tail sampling* para retener el 100 % de errores sin disparar el costo de almacenamiento.

## Aprende construyendo

### Tema 1: Arquitectura OpenTelemetry: Trazas, Spans y contexto W3C · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- diferenciar una **Trace** (árbol completo de una transacción) de cada **Span** individual (operación con inicio, duración, atributos y estado);
- propagar contexto W3C (`traceparent`, `tracestate`) entre servicios usando el protocolo estándar OTLP;
- desacoplar la aplicación del backend de destino enviando telemetría al **OpenTelemetry Collector**.

> **Problema real:** el equipo instala el SDK propietario de un proveedor comercial directo en 20 microservicios; cuando deciden cambiar de proveedor o reducir costos enviando una copia local a Grafana Tempo, deben reescribir el código de instrumentación de todos los repositorios.

> **Modelo mental:** OpenTelemetry separa la generación de señales (SDK abierto neutro en tu código + formato OTLP) del enrutamiento y almacenamiento (OTel Collector). Tu app siempre habla OTLP hacia el Collector local; el Collector decide luego si filtra, enriquece y exporta a Tempo, Jaeger, Prometheus o Datadog.

#### Cómo funciona

```mermaid
flowchart LR
  SvcA["Servicio A (OTel SDK)"] -->|"HTTP + header traceparent"| SvcB["Servicio B (OTel SDK)"]
  SvcA -->|"OTLP gRPC :4317"| Coll["OpenTelemetry Collector (Receivers -> Processors -> Exporters)"]
  SvcB -->|"OTLP gRPC :4317"| Coll
  Coll --> Tempo["Grafana Tempo / Jaeger"]
```

1. Mediante el header W3C `traceparent`, el Servicio A propaga el contexto de traza en cada llamada HTTP hacia el Servicio B para que los spans creados con `startActiveSpan` compartan `trace_id` y jerarquía padre-hijo.
2. Ambos servicios exportan sus spans de forma neutra vía **OTLP gRPC** (`:4317`) al **OpenTelemetry Collector**, desacoplando la aplicación de SDKs propietarios.
3. El Collector procesa las señales en su pipeline `receivers -> processors -> exporters` y las envía a Grafana Tempo o Jaeger, permitiendo cambiar de backend sin reescribir código.

#### Glosario del tema
- **Span:** unidad básica de trabajo dentro de una traza; posee `trace_id`, `span_id`, `parent_span_id`, marca temporal de inicio/fin, eventos y atributos clave-valor.
- **OTel Collector:** proxy/pipeline independiente compuesto por *receivers*, *processors* (batch, redact, sampling) y *exporters*.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Crea un span manual sobre una operación crítica añadiendo atributos semánticos seguros y registrando errores explícitos:

```ts
import { SpanStatusCode, trace } from '@opentelemetry/api';

const tracer = trace.getTracer('pagos-service', '1.0.0');

export async function ejecutarPagoConTraza<T>(ordenId: string, fn: () => Promise<T>): Promise<T> {
  return tracer.startActiveSpan('pagos.autorizar', async (span) => {
    span.setAttribute('order.id', ordenId);
    try {
      const resultado = await fn();
      span.setStatus({ code: SpanStatusCode.OK });
      return resultado;
    } catch (err) {
      span.recordException(err as Error);
      span.setStatus({ code: SpanStatusCode.ERROR, message: (err as Error).message });
      throw err;
    } finally {
      span.end();
    }
  });
}
```

> **Trampa común:** olvidar llamar `span.end()` en un bloque `finally` cuando la función lanza una excepción, o añadir datos personales / tarjetas en texto plano (`span.setAttribute('user.email', ...)`) exponiendo PII a todo el equipo de observabilidad.

#### Ejercicio verificable 1
¿Qué tres componentes forman el pipeline interno estándar de un OpenTelemetry Collector en orden de flujo de datos?

**Respuesta esperada:** receivers, processors y exporters
</details>

### Tema 2: Collector en producción y estrategias de *Tail Sampling* · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- configurar el procesador `batch` y limpieza de atributos PII en `otel-collector-config.yaml`;
- comparar **Head Sampling** (decide al 1 % en el primer milisegundo) frente a **Tail Sampling** (decide al finalizar la traza);
- implementar *Tail Sampling* para guardar el 100 % de errores y trazas lentas (`> 1s`) mientras muestreas solo 5 % del tráfico sano.

> **Problema real:** activas *Head Sampling* al 5 % para controlar la factura de trazas; justo ocurre una caída intermitente rara que afecta al 0.2 % de los pagos, pero el 95 % de esas trazas fallidas fueron descartadas al entrar en el API Gateway antes de saber que iban a fallar.

> **Modelo mental:** en **Head Sampling**, tiras un dado apenas llega la petición, cuando aún no sabes si va a durar 20 ms o fallar 4 segundos después. En **Tail Sampling**, el Collector mantiene la traza en buffer unos segundos hasta que termina y decide con información completa: *"¿hubo un error o latencia alta? Guárdala siempre; ¿todo perfecto en 30 ms? Conserva solo una pequeña muestra estadística"*.

#### Cómo funciona

```mermaid
flowchart LR
  Spans["Todos los spans (trace_id agrupado por load balancer)"] --> Tail["Tail Sampling Processor (espera 10s)"]
  Tail -->|"Status == ERROR"| Keep100["Exportar 100 %"]
  Tail -->|"Latencia > 1000ms"| KeepSlow["Exportar 100 %"]
  Tail -->|"OK rápido"| Sample5["Exportar 5 %"]
```

Todos los spans de una misma petición convergen en el mismo Collector (enrutados por `traceID` con `loadbalancingexporter`) y entran al procesador `tail_sampling`, que retiene la traza durante `decision_wait: 10s` antes de decidir. Con el árbol completo disponible, las políticas exportan el **100 %** de trazas con `status_code: ERROR` o `latency` mayor a `1000ms`, y muestrean solo el **5 %** probabilístico del tráfico sano. Así acotas costos sin perder errores raros ni picos `p99` que *Head Sampling* descartaría al inicio.

#### Glosario del tema
- **Head Sampling:** decisión aleatoria de conservar o descartar una traza tomada al inicio de la petición raíz y propagada en `traceparent`.
- **Tail Sampling:** decisión tomada al final de la traza evaluando todos sus spans completos (permite capturar el 100 % de fallos y colas de latencia p99).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Configura un `otel-collector-config.yaml` con políticas de *Tail Sampling* para errores, lentitud y tráfico sano:

```yaml
receivers:
  otlp:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317

processors:
  batch:
  tail_sampling:
    decision_wait: 10s
    policies:
      - name: errores-siempre
        type: status_code
        status_code: { status_codes: [ERROR] }
      - name: lentas-p99
        type: latency
        latency: { threshold_ms: 1000 }
      - name: muestra-sana
        type: probabilistic
        probabilistic: { sampling_percentage: 5 }

exporters:
  otlp/tempo:
    endpoint: tempo:4317
    tls:
      insecure: true

service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [tail_sampling, batch]
      exporters: [otlp/tempo]
```

> **Trampa común:** desplegar varias réplicas detrás de un balanceador round-robin usando *Tail Sampling* directo. Si los 5 spans de una misma traza llegan a 5 Collectors distintos, ninguno ve el árbol completo; en escala multi-réplica debes anteponer el `loadbalancingexporter` enrutado por `traceID`.

#### Ejercicio verificable 2
¿Por qué *Tail Sampling* es superior a *Head Sampling* cuando investigas errores raros o picos de latencia intermitentes en producción?

**Respuesta esperada:** Porque decide después de ver toda la traza y permite retener el 100 % de errores y peticiones lentas|permite conservar todos los errores y latencias altas
</details>

### Tema 3: Correlación entre Logs, Métricas y Trazas (Ejemplares) · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- inyectar automáticamente `trace_id` y `span_id` en cada línea JSON de log durante una petición activa;
- conectar gráficas de histogramas de Prometheus con trazas reales concretas mediante **Exemplars**;
- saltar en Grafana de una alerta de latencia a la traza lenta exacta y sus logs en tres clics.

> **Problema real:** ves un pico rojo de `p99 > 2s` en tu dashboard de Grafana a las 14:22, pero la métrica agregada solo sabe la media y el histograma, y en Loki aparecen 30 000 líneas de log en ese mismo minuto; no sabes qué petición exacta disparó ese pico.

> **Modelo mental:** métricas dicen **qué y cuándo** se degradó (barato y continuo), trazas explican **dónde y por qué** tardó cada llamada de red, y logs aportan el **detalle fino** de estado en ese instante. Un *Exemplar* pega un `trace_id` real de muestra encima del cubo correspondiente de tu histograma Prometheus.

#### Cómo funciona

```mermaid
flowchart LR
  Alert["Métrica Histograma p99 (Prometheus)"] -->|"Exemplar: trace_id=9f2a..."| Trace["Traza completa (Tempo)"]
  Trace -->|"Filtro automático trace_id"| Logs["Logs JSON exactos de esa petición (Loki)"]
```

1. Un pico en el histograma `p99` de Prometheus señala **qué y cuándo** se degradó el servicio, adjuntando un **Exemplar** ligero con el `trace_id` (`9f2a...`) de una petición concreta sin indexarlo como label.
2. Al hacer clic en ese exemplar saltas a Grafana Tempo para abrir la traza completa y ver **dónde y por qué** tardó cada salto de red.
3. Con ese mismo `trace_id`, Loki filtra automáticamente los logs JSON generados por `logEstructurado`, ahorrando buscar entre miles de líneas y evitando explosión de cardinalidad.

#### Glosario del tema
- **Exemplar:** metadato ligero adjunto a una muestra de métrica (como un histograma de latencia) que almacena el `trace_id` concreto de una petición representativa.
- **Correlación M-E-L-T:** integración de Metrics, Events, Logs y Traces compartiendo identificadores uniformes (`service.name`, `trace_id`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Enriquece automáticamente tu logger JSON leyendo el contexto del span activo de OpenTelemetry:

```ts
import { trace } from '@opentelemetry/api';

export function logEstructurado(nivel: 'info' | 'error', mensaje: string, extra: Record<string, unknown> = {}) {
  const spanContext = trace.getActiveSpan()?.spanContext();
  console.log(
    JSON.stringify({
      ts: new Date().toISOString(),
      level: nivel,
      msg: mensaje,
      trace_id: spanContext?.traceId ?? null,
      span_id: spanContext?.spanId ?? null,
      ...extra,
    }),
  );
}
```

> **Trampa común:** poner el `trace_id` dentro de las etiquetas (*labels*) de una métrica Prometheus o Loki en lugar de ponerlo como *exemplar* o campo estructurado parseado. El `trace_id` es único por petición: convertirlo en label dispara la cardinalidad al infinito y colapsa Prometheus/Loki en minutos.

#### Ejercicio verificable 3
¿Por qué nunca debes añadir `trace_id` o `user_id` como etiqueta (*label*) indexada de una serie temporal de Prometheus?

**Respuesta esperada:** Por explosión de cardinalidad|dispara la cardinalidad y agota memoria
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Levanta en local (Compose) el Collector OpenTelemetry + Tempo + Loki/Prometheus:
- Instrumenta dos servicios con propagación W3C `traceparent` y `logEstructurado`;
- Configura el procesador `tail_sampling` para conservar el 100 % de spans con error y probar que los logs incluyen el `trace_id` exacto de la traza fallida.
