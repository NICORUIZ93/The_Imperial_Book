# Módulo 18 · Observabilidad de Tienda Aurora

Con múltiples microservicios en producción, los logs sueltos de un único servidor ya no alcanzan para diagnosticar fallos de checkout en segundos. La observabilidad madura responde tres preguntas usando los tres pilares correlacionados por contexto W3C: **¿qué falla o se degrada?** (Métricas RED/USE con **Micrometer + Prometheus**), **¿dónde exactamente ocurre el cuello de botella?** (Trazas distribuidas con **OpenTelemetry + `traceId`**) y **¿por qué ocurrió?** (Logs JSON estructurados correlacionados con MDC), todo gobernado por **SLOs y alertas basadas en Error Budget**.

## Objetivos del módulo

- Instrumentar métricas RED/USE con **Micrometer + Prometheus** cuidando baja cardinalidad en etiquetas (`labels`).
- Propagar trazas distribuidas (**OpenTelemetry** y cabecera estándar W3C **`traceparent`**) entre Gateway, servicios REST y consumidores Kafka/RabbitMQ.
- Configurar logs JSON estructurados con **`traceId`/`spanId`** vía MDC evitando filtrar PII y credenciales.
- Sustituir alertas ruidosas de CPU por **SLOs, Error Budget y Burn Rate** centrados en impacto real al usuario.

## Proyecto base: `tienda-aurora-observability`

```text
tienda-aurora-observability/
├── build.gradle.kts        # actuator + micrometer-registry-prometheus + micrometer-tracing-bridge-otel
├── docker-compose.yml      # prometheus + grafana + otel-collector
└── src/main/resources/application.yml
```

```yaml
# application.yml
management:
  endpoints:
    web:
      exposure:
        include: health,info,prometheus
  tracing:
    sampling:
      probability: 1.0
```

## Aprende construyendo

### Tema 1: Métricas con Micrometer y Prometheus · Intermedio · 150 min

> **Problema real:** Un microservicio responde lento tras un deploy; CPU y RAM parecen normales y cada desarrollador discute por intuición dónde está el fallo — hasta que alguien añade etiquetas `userId` a Prometheus, disparando millones de series y tumbando el servidor de monitoreo por OOM.

> **Modelo mental:** Las métricas son el tablero de instrumentos del servicio: siguen patrones **RED** (Rate, Errors, Duration de peticiones) y **USE** (Utilization, Saturation, Errors de CPU/pools/BD). Toda etiqueta (`tag`/`label`) debe tener **baja cardinalidad** (`status=500`, `route=/orders/{id}`), **nunca** identificadores únicos (`userId`, `orderId`).

<details>
<summary>Capa 1: Versión esencial — Contadores y baja cardinalidad</summary>

```java
import java.util.*;

public class MetricsExample {
  static final Map<String, Integer> counter = new HashMap<>();
  static void inc(String route, String status) {
    String key = route + ":" + status;
    counter.put(key, counter.getOrDefault(key, 0) + 1);
  }

  public static void main(String[] args) {
    inc("/orders/{id}", "200");
    inc("/orders/{id}", "500");
    inc("/orders/{id}", "200");
    System.out.println("200s=" + counter.get("/orders/{id}:200"));
    System.out.println("500s=" + counter.get("/orders/{id}:500"));
  }
}
```

En Spring Boot + Actuator, `micrometer-registry-prometheus` expone `/actuator/prometheus` automáticamente normalizando rutas con patrones (`/orders/{id}` en lugar de `/orders/12345`).

</details>

<details>
<summary>Capa 2: Profundización profesional — Histogramas p95/p99 y métricas de pools</summary>

1. **Nunca uses solo promedios de latencia**: un promedio de 40 ms oculta un p99 de 4.2 segundos que frustra a compradores reales. Usa **Histogramas** (`Timer` con buckets `.publishPercentileHistogram()`) para calcular `histogram_quantile(0.99, ...)` agregable entre réplicas en PromQL.
2. Vigila métricas USE de infraestructura críticas como `hikaricp_connections_pending` (siempre > 0 indica pool agotado) y `executor_queued_tasks`.

</details>

> **Trampa común:** Emitir percentiles pre-calculados localmente (`p99` por pod) o añadir `orderId` / rutas sin parametrizar como etiqueta de Prometheus (**explosión de cardinalidad**).

#### Glosario del tema

- **RED / USE Metrics**: marcos estándar de instrumentación orientados a experiencia de petición (Rate, Errors, Duration) y recursos internos (Utilization, Saturation, Errors).
- **Alta cardinalidad**: número desbordado de combinaciones únicas en etiquetas de métrica que destruye la memoria de series temporales (TSDB).

#### Ejercicio verificable

Si necesitas alertar sobre latencia en un servicio desplegado con 8 pods detrás de un balanceador, ¿por qué debes publicar histogramas acumulativos en Micrometer en lugar de promedios o percentiles precalculados por pod?

<details>
<summary>Ver solución comentada</summary>

Los promedios y percentiles individuales (`p99` por pod) **no se pueden promediar matemáticamente entre pods**; en cambio, los cubos (`le` buckets) de un histograma de Prometheus sí se suman con `sum(rate(..._bucket[5m])) by (le)` antes de extraer el `histogram_quantile(0.99, ...)` global exacto.

</details>

---

### Tema 2: OpenTelemetry y trazas distribuidas (`traceparent`) · Avanzado · 150 min

> **Problema real:** Un checkout de 5 pasos devuelve `500`: cada microservicio tiene sus propios logs en archivos y relojes distintos, y diagnosticar en qué salto HTTP o consulta SQL se perdió el tiempo toma 40 minutos a tres ingenieros.

> **Modelo mental:** OpenTelemetry estampa un identificador global **`traceId`** en la frontera (API Gateway) y lo propaga en la cabecera estándar W3C **`traceparent`** (`00-<traceId>-<spanId>-<flags>`). Cada llamada HTTP, consulta JPA y consumo Kafka añade un **`span` hijo** permitiendo ver el diagrama de cascada completo en Grafana Tempo/Jaeger.

<details>
<summary>Capa 1: Versión esencial — Correlación padre-hijo y propagación W3C</summary>

```java
import java.util.*;

public class TraceExample {
  static Map<String, String> span(String traceId, String name) {
    return Map.of("traceId", traceId, "name", name);
  }

  public static void main(String[] args) {
    var root = span("t1", "POST /checkout");
    var child = span(root.get("traceId"), "postgres.query");
    System.out.println("same-trace=" + root.get("traceId").equals(child.get("traceId")));
    System.out.println("child-name=" + child.get("name"));
  }
}
```

Con `micrometer-tracing-bridge-otel` + `opentelemetry-exporter-otlp`, Spring Boot 3.5+ propaga `traceparent` automáticamente en `RestClient`, `WebClient` y `@HttpExchange`, e integra soporte para observación en Kafka listeners (`spring.kafka.listener.observation-enabled=true`).

</details>

<details>
<summary>Capa 2: Profundización profesional — Muestreo (Head vs Tail Sampling)</summary>

- En producción con alto volumen (ej. 10.000 req/s), capturar 100% de trazas satura almacenamiento y red.
- Usa **Tail-based Sampling** en el **OpenTelemetry Collector**: retiene 100% de trazas que contengan errores `5xx` o latencia alta (`> 1s`), y solo un 1–5% representativo de peticiones `200 OK` rápidas.

</details>

> **Trampa común:** Usar `new Thread(...)` manual o executors sin envolver contexto (`ContextPropagatingTaskDecorator`), cortando la traza en mitad y dejando spans huérfanos en servicios asíncronos.

#### Glosario del tema

- **W3C `traceparent`**: cabecera HTTP estándar que transporta versión, `traceId` de 16 bytes, `parentSpanId` y bandera de muestreo entre procesos.
- **Tail-based Sampling**: estrategia en el OTel Collector que decide si guardar una traza *después* de terminar completa, conservando siempre los errores y respuestas lentas.

#### Ejercicio verificable

¿Por qué cuando añades `@Async` o un hilo manual en Spring desaparece el `traceId` en los logs ejecutados dentro del hilo secundario si no configuras propagación?

<details>
<summary>Ver solución comentada</summary>

El contexto de traza y MDC vive ligado al hilo actual (`ThreadLocal` / `ScopedValue`). Un hilo nuevo del pool nace vacío salvo que configures un `ContextSnapshot` / `TaskDecorator` o uses `Context.wrap(...)` / executors gestionados e instrumentados por Spring Boot.

</details>

---

### Tema 3: Logs estructurados JSON y alertas basadas en SLOs · Intermedio · 120 min

> **Problema real:** Un equipo busca `"error pedido"` entre 12.000 líneas de texto plano sin IDs mientras recibe 200 alertas falsas al día de "CPU > 75%" (**alert fatigue**), hasta que un fallo real de checkout pasa desapercibido entre tanto ruido.

> **Modelo mental:** Combina **logs JSON en flujo único hacia stdout** enriquecidos por MDC (`traceId`, `spanId`, `service`, sin PII ni contraseñas) con **alertas orientadas al síntoma de usuario (SLOs y Error Budget)**: despierta al guardia únicamente cuando la tasa de error o p99 queman rápido el acuerdo de disponibilidad (`burn rate`).

<details>
<summary>Capa 1: Versión esencial — Log JSON correlacionado y regla de alerta SLO</summary>

```java
public class LogAndSloExample {
  static String jsonLog(String level, String msg, String traceId) {
    return "{\"level\":\"" + level + "\",\"traceId\":\"" + traceId + "\",\"msg\":\"" + msg + "\"}";
  }

  static boolean shouldPageOnCall(int p99Ms, double errorRate) {
    return p99Ms > 300 || errorRate > 0.01;
  }

  public static void main(String[] args) {
    System.out.println(jsonLog("ERROR", "payment_timeout", "4bf92f35"));
    System.out.println("healthy-alert=" + shouldPageOnCall(180, 0.001)); // false
    System.out.println("slo-breach-alert=" + shouldPageOnCall(450, 0.001)); // true
  }
}
```

Desde Spring Boot 3.4+, puedes activar salida JSON estructurada nativa sin librerías pesadas extras usando `logging.structured.format.console: logstash` (o `ecs`) en `application.yml`, incluyendo automáticamente campos MDC de OpenTelemetry.

</details>

<details>
<summary>Capa 2: Profundización profesional — Error Budget y Runbooks</summary>

1. Si tu **SLO mensual** de checkout es `99.9%` exitoso, tu **Error Budget** mensual es `0.1%` (~43 minutos equivalentes de error total).
2. Alerta por **Burn Rate** (ej. consumiendo el 2% del presupuesto mensual en 1 hora) con vínculo directo al **Runbook** de remediación; envía picos temporales breves de CPU a tickets/gráficas de capacidad en vez de despertar ingenieros a las 3 AM.

</details>

> **Trampa común:** Volcar cuerpos enteros de `HttpServletRequest` / tokens JWT / tarjetas / emails personales en los logs JSON para depurar más cómodo, violando privacidad (GDPR/PCI) y exponiendo sesiones activas.

#### Glosario del tema

- **SLO (Service Level Objective)**: meta cuantitativa de fiabilidad para indicadores de usuario (`99.9%` respuestas exitosas y `< 300 ms` p99).
- **Error Budget / Alert Fatigue**: margen máximo de fallos tolerado en una ventana de tiempo; alertar por causas ruidosas (CPU puntual) sin impacto usuario provoca saturación humana e ignorar alertas reales.

#### Ejercicio verificable

Si activas `logging.structured.format.console=logstash` en Spring Boot y correlacionas con OpenTelemetry, ¿qué campo permite saltar desde un pico de latencia `500` en Prometheus/Grafana directo a los logs exactos de todos los microservicios que participaron en esa compra?

<details>
<summary>Ver solución comentada</summary>

El **`traceId`** compartido: mediante *Exemplars* de métricas o un span lento en Grafana Tempo copias el `traceId` y filtras `{service=~".*"} |= "<traceId>"` en Grafana Loki para leer toda la secuencia cronológica de todos los servicios en una sola pantalla.

</details>

---

## Cierre del módulo

La observabilidad real convierte discusiones subjetivas en diagnóstico rápido: métricas RED/USE con baja cardinalidad muestran el síntoma, OpenTelemetry (`traceparent`) muestra el salto culpable y logs JSON con `traceId` en MDC revelan el motivo — guiados siempre por alertas accionables basadas en SLOs de usuario y Error Budget.
