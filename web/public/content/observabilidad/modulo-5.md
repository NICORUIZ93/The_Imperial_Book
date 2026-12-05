# Módulo 5: Tail Sampling, `Exemplars` y correlación MELT completa

> **Tu punto de partida real:** Ya recoges trazas en Tempo, logs en Loki y métricas en Prometheus, pero guardar el 100 % de las trazas de millones de peticiones normales cuesta una fortuna, y ver un pico en Grafana te obliga a copiar fechas a mano para buscar qué pasó en logs y trazas. Aquí cierras la **correlación total MELT (Métricas, Eventos, Logs y Trazas)**: aplicas **Tail Sampling** para conservar el 100 % de los errores, saltas de métricas a trazas con **Exemplars**, y cruzas logs con `trace_id`.

> **De dónde venimos:** En el [Módulo 4: OpenTelemetry y trazas](/curso/observabilidad/4) cerraste *Trazas distribuidas de extremo a extremo propagando W3C traceparent vía OTel Collector a Tempo*. Ahora abres `~/labs/observabilidad/m5` dentro del proyecto **Operar Tienda Aurora con SLO** para dar el siguiente paso lógico: **Tail Sampling, Exemplars y correlación MELT completa**.

## Aprende construyendo

### Tema 1: `Head Sampling` frente a `Tail Sampling` en el Collector · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar por qué **Head Sampling** (decidir al principio de la petición con un porcentaje fijo, ej. `5 %`) pierde la mayoría de errores raros y picos de latencia;
- configurar el procesador **`tail_sampling`** en OpenTelemetry Collector para esperar a que termine la traza y retener el **100 % de errores**, el **100 % de peticiones lentas (`> 500 ms`)**, y solo el **5 %** del tráfico sano;
- diseñar el escalado correcto de Collectors con **`groupbytrace`** o **load-balancing por `trace_id`** en clústeres multi-réplica.

> **Antes de seguir:** Cuando tu sistema procesa 5.000 peticiones por segundo, almacenar el 100 % de las trazas es carísimo e innecesario (el 99 % son `200 OK` en 12 ms). El secreto está en saber **qué tirar y qué guardar**.

> **Problema real:** Configuras muestreo tradicional al `5 %` en los SDKs de las aplicaciones (**Head Sampling**) para ahorrar costes. Al día siguiente ocurre un bug intermitente que da error `500` solo en el `0.2 %` de las compras. Buscas en Tempo las trazas de esos errores y... el 95 % de ellas fueron tiradas a la basura al nacer porque el sorteo aleatorio del 5 % ocurrió en el milisegundo 0, antes de saber que la petición iba a fallar!

> **Modelo mental:**
> - **Head Sampling** es echar a cara o cruz en la **puerta de entrada** si grabas la película de un cliente antes de saber si pasará algo interesante: el 95 % de los robos quedan sin grabar.
> - **Tail Sampling** es grabar en un **búfer circular temporal en el OTel Collector** durante unos segundos (`decision_wait: 10s`): cuando termina la petición completa, el Collector mira el resultado final y aplica tus políticas inteligentes: *"¿Tuvo algún span `ERROR`? -> **Guarda el 100 %**. ¿Tardó más de `500 ms`? -> **Guarda el 100 %**. ¿Fue un `200 OK` rápido? -> **Guarda solo el 5 %** de muestra estadística"*.

#### Cómo funciona

```mermaid
flowchart LR
  Spans["Spans de múltiples servicios (OTLP)"] -->|"Load-balance por trace_id"| Tail["OTel Collector: tail_sampling (decision_wait: 10s)"]
  Tail -->|"Política 1: status_code ERROR"| Keep1["100% retenidas -> Tempo"]
  Tail -->|"Política 2: latency > 500ms"| Keep2["100% retenidas -> Tempo"]
  Tail -->|"Política 3: probabilistic 5%"| Keep3["5% sanas -> Tempo (95% descartadas)"]
```

1. **Políticas combinadas (`policies:`):** En `tail_sampling`, basta que **una sola** política coincida (`OR` lógico entre políticas) para retener toda la traza completa con todos sus spans hijos.
2. **Requisito crítico con múltiples Collectors:** Para que `tail_sampling` evalúe la traza entera, **todos los spans con el mismo `trace_id` deben aterrizar en la misma instancia del Collector**. En producción pones un nivel ligero delante con `loadbalancing` exporter enrutando por `traceID` hacia la capa de Collectors que ejecuta `tail_sampling`.
3. **Presupuesto de RAM del Collector:** Como el Collector retiene trazas en memoria durante `decision_wait` (`10s`), dimensiona `num_traces` y `memory_limiter` acorde al volumen de tráfico por segundo.

#### Glosario del tema
- **Head Sampling:** Estrategia de muestreo donde la decisión de conservar o descartar una traza se toma al inicio del primer span (sin conocer aún si terminará en error o alta latencia).
- **Tail Sampling:** Estrategia ejecutada en el OpenTelemetry Collector que espera brevemente a reunir los spans de una traza completa antes de decidir retenerla según su estado final (`ERROR`), latencia o porcentaje.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Operar Tienda Aurora con SLO** · Carpeta `~/labs/observabilidad/m5` · Archivo/entorno terminal en `~/labs/observabilidad/m5` · Estado previo: arrancas limpio en `~/labs/observabilidad/m5` tras completar la preparación inicial del capítulo · Ejecución: `mkdir -p ~/obs-lab-m5/tail-sampling && cd ~/obs-lab-m5/tail-sampling`.

Escribe una configuración real de OpenTelemetry Collector con **`tail_sampling`** reteniendo el 100 % de errores, 100 % de latencias `>= 500 ms` y `5 %` del tráfico sano, y valídala con `otelcol-contrib validate`:

```bash
mkdir -p ~/obs-lab-m5/tail-sampling && cd ~/obs-lab-m5/tail-sampling
cat <<'EOF' > otel-tail-config.yaml
receivers:
  otlp:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317

processors:
  memory_limiter:
    check_interval: 1s
    limit_mib: 512
    spike_limit_mib: 128

  tail_sampling:
    decision_wait: 10s
    num_traces: 50000
    policies:
      - name: conservar-todos-los-errores
        type: status_code
        status_code: { status_codes: [ERROR] }
      - name: conservar-peticiones-lentas
        type: latency
        latency: { threshold_ms: 500 }
      - name: muestra-trafico-sano
        type: probabilistic
        probabilistic: { sampling_percentage: 5 }

  batch:
    timeout: 2s

exporters:
  otlp/tempo:
    endpoint: tempo:4317
    tls:
      insecure: true

service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [memory_limiter, tail_sampling, batch]
      exporters: [otlp/tempo]
EOF

docker run --rm -v "$PWD":/etc/otelcol-contrib \
  otel/opentelemetry-collector-contrib:0.114.0 \
  validate --config=/etc/otelcol-contrib/otel-tail-config.yaml
```

> **Salida esperada:** `validate` termina en `0` confirmando la configuración válida de las tres políticas dentro de `tail_sampling` en el orden exacto `[memory_limiter, tail_sampling, batch]`.

> **Trampa común:** Escalar horizontalmente a 3 réplicas de OpenTelemetry Collector con `tail_sampling` detrás de un `Service` round-robin normal: el Span A del `trace_id X` cae en el Collector 1 y el Span B (el que falló) cae en el Collector 2. Resultado: trazas rotas partidas por la mitad o errores perdidos porque Collector 1 nunca vio el Span B fallido. Usa siempre una capa previa con el exporter `loadbalancing` (hash por `traceID`).

> **Si algo falla:**
> - **Las métricas de volumen de trazas se ven afectadas tras activar muestreo:** Recuerda que nunca debes calcular tasas globales de tráfico (`req/s`) ni errores (`% 5xx`) contando trazas muestreadas; las tasas globales siempre se miden en métricas Prometheus (o mediante el conector `spanmetrics` del Collector **antes** de hacer `tail_sampling`).

> **Dudas frecuentes:**
> - *¿Qué pasa si una petición asíncrona larga dura 25 segundos y mi `decision_wait` es 10s?* Los spans que lleguen después de 10s ya no entran en la evaluación inicial; ajusta `decision_wait` según la duración típica P99 de tus peticiones síncronas (5s–15s suele ser ideal).

#### Ejercicio verificable 1
Si despliegas 3 réplicas del OpenTelemetry Collector ejecutando `tail_sampling` en Kubernetes, ¿por qué debes colocar delante un enrutamiento consistente por `traceID` (como el `loadbalancing` exporter) en lugar de un balanceo round-robin aleatorio?

**Respuesta esperada:** Para garantizar que todos los spans de un mismo trace_id lleguen al mismo Collector y pueda evaluar la traza completa sin partirla
</details>

### Tema 2: `Exemplars`: saltar de un pico de latencia en Prometheus a su traza · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar qué es un **Exemplar** en OpenMetrics/Prometheus y cómo resuelve la imposibilidad de usar `trace_id` como label de métrica;
- activar el almacenamiento de exemplars en Prometheus (`--enable-feature=exemplar-storage`);
- configurar el datasource Prometheus en Grafana (`exemplarTraceIdDestinations`) para hacer clic en un punto atípico del gráfico de latencia y saltar directo a esa traza en Tempo.

> **Antes de seguir:** En el Módulo 2 vimos que meter `trace_id` como etiqueta de Prometheus destruye el servidor por explosión de cardinalidad. ¿Cómo saltamos entonces desde una gráfica agregada de `p99` hacia un ejemplo concreto de traza lenta?

> **Problema real:** Miras tu panel RED en Grafana y ves que entre las 14:10 y 14:12 la latencia `p99` subió a `2.8 segundos`. Abres Tempo por separado, buscas a mano `duration > 2s` en esa ventana horaria entre cientos de servicios distintos e intentas adivinar qué traza exacta disparó esa barra concreta del histograma.

> **Modelo mental:** Un **Exemplar** es una **nota adhesiva gratuita** pegada al borde de un bucket de histograma:
> - Prometheus **no** crea ninguna serie temporal nueva en su índice (cardinalidad cero extra!).
> - Simplemente guarda, en un pequeño búfer circular aparte en RAM, un ejemplo representativo de un `trace_id` real que acaba de caer en ese bucket (`# {trace_id="4bf92f..."} 2.81 1727800000`).
> - En Grafana ves pequeñas **estrellas o diamantes (`★`)** encima de la curva de `p99`; haces clic en el diamante del pico y un botón *"Query with Tempo"* abre exactamente la cascada de spans responsable de ese pico!

#### Cómo funciona

```mermaid
flowchart LR
  App["App instrumentada (OTel + OpenMetrics)"] -->|"Expone histograma + # {trace_id=...}"| Prom["Prometheus (--enable-feature=exemplar-storage)"]
  Prom -->|"Dibuja curva p99 + puntos Exemplar"| Graf["Grafana Panel"]
  Graf -->|"Clic en diamante Exemplar -> Link trace_id"| Tempo["Grafana Tempo (abre traza exacta!)"]
```

1. **Solo un ejemplo por intervalo de scrape:** Un Exemplar no guarda todos los `trace_id` del minuto, solo adjunta un `trace_id` representativo por bucket actualizado; eso mantiene el coste de memoria constante y diminuto.
2. **Formato OpenMetrics obligatorio:** Para entregar exemplars a Prometheus en el endpoint `/metrics`, el cliente debe negociar `application/openmetrics-text` (habilitado automáticamente en Prometheus moderno cuando `--enable-feature=exemplar-storage` está activo).
3. **Configuración en Grafana Datasource:** Bajo `jsonData.exemplarTraceIdDestinations`, apuntas `name: trace_id` (o `traceID`) hacia el `datasourceUid` de tu Tempo local.

#### Glosario del tema
- **Exemplar:** Metadato de referencia (`trace_id` + timestamp + valor observado) adjuntado fuera de banda a una muestra de métrica (típicamente un bucket de Histograma) sin aumentar la cardinalidad de la serie temporal.
- **`--enable-feature=exemplar-storage`:** Bandera de arranque de Prometheus que habilita el búfer circular en memoria y la API de consulta para almacenar y servir Exemplars hacia Grafana.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Operar Tienda Aurora con SLO** · Carpeta `~/labs/observabilidad/m5` · Archivo/entorno terminal en `~/labs/observabilidad/m5` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/observabilidad/m5` · Ejecución: `mkdir -p ~/obs-lab-m5/exemplars && cd ~/obs-lab-m5/exemplars`.

Escribe la línea de formato OpenMetrics real con un Exemplar adjunto (observando el límite obligatorio de <= 128 caracteres en los labels del exemplar) y la configuración de provisioning de Grafana + Prometheus:

```bash
mkdir -p ~/obs-lab-m5/exemplars && cd ~/obs-lab-m5/exemplars
cat <<'EOF' > ejemplo-openmetrics.txt
# HELP http_request_duration_seconds Latencia HTTP en segundos
# TYPE http_request_duration_seconds histogram
http_request_duration_seconds_bucket{route="/pagos",le="0.5"} 95
http_request_duration_seconds_bucket{route="/pagos",le="2.5"} 99 # {trace_id="4bf92f3577b34da6a3ce929d0e0e4736"} 1.840 1727800000.123
http_request_duration_seconds_bucket{route="/pagos",le="+Inf"} 100
http_request_duration_seconds_sum{route="/pagos"} 18.42
http_request_duration_seconds_count{route="/pagos"} 100
# EOF
EOF

cat <<'EOF' > grafana-prom-tempo.yaml
apiVersion: 1
datasources:
  - name: Tempo
    type: tempo
    uid: tempo-ds
    access: proxy
    url: http://tempo:3200

  - name: Prometheus
    type: prometheus
    uid: prom-ds
    access: proxy
    url: http://prometheus:9090
    jsonData:
      exemplarTraceIdDestinations:
        - name: trace_id
          datasourceUid: tempo-ds
EOF

grep -nE "trace_id|exemplarTraceIdDestinations|datasourceUid" ejemplo-openmetrics.txt grafana-prom-tempo.yaml
```

> **Salida esperada:** Muestra el formato oficial OpenMetrics (`# {trace_id="..."} valor timestamp` acabado en `# EOF`) y el enlace `exemplarTraceIdDestinations` en Grafana conectando `Prometheus -> Tempo` automáticamente sin añadir `trace_id` a ninguna etiqueta de serie temporal.

> **Trampa común:** En Grafana olvidar activar el interruptor **"Exemplars"** dentro del editor de consulta (*Query options / Exemplars toggle*) del panel de Prometheus, o olvidar arrancar Prometheus con `--enable-feature=exemplar-storage` (en versiones Prometheus v2): las gráficas se ven normales pero no aparece ningún diamante clickeable encima.

> **Si algo falla:**
> - **Prometheus descarta un Exemplar enviado manualmente:** La especificación OpenMetrics limita estrictamente el conjunto de etiquetas dentro del `# { ... }` a **128 caracteres UTF-8 en total** y exige que el archivo termine con `# EOF`.

> **Dudas frecuentes:**
> - *¿Puedo usar Exemplars si genero métricas desde trazas con el conector `spanmetrics` del OTel Collector?* Sí: el `spanmetrics` connector convierte automáticamente spans en histogramas Prometheus adjuntando además el `trace_id` como Exemplar sin escribir código extra.

#### Ejercicio verificable 2
¿Por qué los **Exemplars** permiten saltar de un gráfico de Prometheus a una traza individual en Tempo sin provocar explosión de cardinalidad en Prometheus?

**Respuesta esperada:** Porque el trace_id no se guarda como label de serie temporal indexada en la TSDB, sino como un metadato de muestra puntual adjunto en un búfer separado de tamaño fijo
</details>

### Tema 3: Correlación completa Métricas, Logs y Trazas con `trace_id` · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- enriquecer automáticamente cada log JSON emitido dentro de un span activo con **`trace_id`** y **`span_id`** de OpenTelemetry;
- configurar campos derivados (**Derived Fields**) en el datasource de **Loki** dentro de Grafana para saltar con un clic de un log de error a su cascada en **Tempo** (y viceversa desde Tempo hacia los logs filtrados de esa traza);
- ejecutar el flujo de diagnóstico completo **Métrica -> Traza -> Log** en menos de 60 segundos.

> **Antes de seguir:** Hasta el Módulo 4 tus logs usaban un `request_id` propio y tus trazas usaban `trace_id`. Al unificar el `trace_id` dentro de cada log JSON, las tres señales hablan exactamente el mismo idioma.

> **Problema real:** Encuentras un pico de errores `5xx` en Prometheus, saltas por Exemplar a la traza en Tempo y ves que el span `POST /cobrar` tardó 1,2 segundos y falló con `ERROR`. Sin embargo, la traza no guarda el payload completo ni los detalles paso a paso de negocio que sí imprimieron tus logs; ahora quieres ver **únicamente los logs de los cuatro microservicios que participaron en esa traza exacta**.

> **Modelo mental:** La **correlación MELT** cierra un triángulo perfecto en Grafana:
> 1. **Métrica (`Prometheus`)** detecta el síntoma (*"p99 subió a 2.5s"*) y su **Exemplar** te lleva a la traza.
> 2. **Traza (`Tempo`)** te señala el span culpable (*"Servicio Inventario tardó 2.3s"*) y gracias al **`trace_id` compartido**, pulsas el botón *"Logs for this span"* dentro de Tempo.
> 3. **Log (`Loki`)** abre automáticamente `{service="inventario"} | json | trace_id="4bf92f..."` mostrando el mensaje exacto del fallo; y si entraste primero por Loki, un **Derived Field** convierte `"trace_id": "4bf92f..."` en un enlace directo hacia Tempo.

#### Cómo funciona

```mermaid
flowchart LR
  M["Métrica Prometheus (¿Qué va mal?)"] -->|"Exemplar (trace_id)"| T["Traza Tempo (¿Dónde tardó o falló?)"]
  T -->|"Link trace_id -> Loki"| L["Log JSON Loki (¿Por qué exacto?)"]
  L -->|"Derived Field (trace_id)"| T
```

1. **Inyección automática en el logger:** Tu logger lee el span activo actual de OpenTelemetry (`trace.getSpan(context.active())`) y añade automáticamente `"trace_id": ctx.traceId, "span_id": ctx.spanId` a cada línea JSON emitida dentro de esa petición.
2. **Derived Fields en Loki:** Una regex sencilla `"trace_id":"([0-9a-f]{32})"` en la configuración de Loki crea un enlace clickable directo al datasource `tempo-ds` en cada línea de log dentro de Grafana Explore.
3. **Trace to Logs en Tempo:** En la configuración de Tempo (`tracesToLogsV2`), enlazas `datasourceUid: loki-ds` filtrando por `trace_id` en el rango temporal exacto de esa traza.

#### Glosario del tema
- **Correlación MELT:** Integración cruzada entre **M**étricas, **E**ventos, **L**ogs y **T**razas mediante identificadores compartidos (`trace_id`, `span_id`, `service`) para investigar incidentes sin cambiar de contexto manualmente.
- **Derived Fields (Loki):** Reglas declaradas en el datasource Loki de Grafana que extraen un patrón de una línea de log (como `trace_id`) y generan un enlace interactivo hacia otro sistema como Tempo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Operar Tienda Aurora con SLO** · Carpeta `~/labs/observabilidad/m5` · Archivo/entorno `loki-tempo-link.yaml` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/observabilidad/m5` · Ejecución: `cd ~/obs-lab-m5/exemplars`.

Escribe el enlace bidireccional completo en Grafana Provisioning (`loki-tempo-link.yaml`) uniendo Prometheus (Exemplars) <-> Tempo (`tracesToLogsV2`) <-> Loki (`derivedFields`), junto a un logger que inyecta `trace_id` y `span_id` del contexto activo:

```bash
cd ~/obs-lab-m5/exemplars
cat <<'EOF' > loki-tempo-link.yaml
apiVersion: 1
datasources:
  - name: Loki
    type: loki
    uid: loki-ds
    access: proxy
    url: http://loki:3100
    jsonData:
      derivedFields:
        - name: TraceID
          matcherRegex: '"trace_id":"([0-9a-f]{32})"'
          url: '$${__value.raw}'
          datasourceUid: tempo-ds

  - name: Tempo
    type: tempo
    uid: tempo-ds
    access: proxy
    url: http://tempo:3200
    jsonData:
      tracesToLogsV2:
        datasourceUid: loki-ds
        filterByTraceID: true
        filterBySpanID: false
        tags: [{ key: 'service.name', value: 'service' }]
EOF

cat <<'EOF' > logger-otel-ctx.mjs
// Simula obtención de contexto activo OTel sin acoplar el código de negocio
function emitLog(level, event, activeSpanCtx, extra = {}) {
  const entry = {
    ts: new Date().toISOString(),
    level,
    service: 'inventario',
    ...(activeSpanCtx ? { trace_id: activeSpanCtx.traceId, span_id: activeSpanCtx.spanId } : {}),
    event,
    ...extra,
  };
  console.log(JSON.stringify(entry));
}

emitLog('error', 'bloqueo_fila_bd', {
  traceId: '4bf92f3577b34da6a3ce929d0e0e4736',
  spanId: '00f067aa0ba902b7',
}, { tabla: 'stock', wait_ms: 1840 });
EOF

node logger-otel-ctx.mjs
grep -nE "derivedFields|tracesToLogsV2|filterByTraceID" loki-tempo-link.yaml
```

> **Salida esperada:** `logger-otel-ctx.mjs` imprime el JSON con `"trace_id":"4bf92f3577b34da6a3ce929d0e0e4736"` y `"span_id":"00f067aa0ba902b7"` listo para ser capturado automáticamente por el `matcherRegex` de `derivedFields` en Loki y el enlace inverso `tracesToLogsV2` desde Tempo.

> **Trampa común:** Al usar Grafana Provisioning YAML, escribir `${__value.raw}` con un solo `$` en `url:` de `derivedFields`: Grafana intenta sustituir `${...}` como variable de entorno del contenedor Docker al arrancar y lo deja en blanco! En archivos YAML de provisioning debes escapar el dólar doble como **`$${__value.raw}`** como muestra el ejemplo arriba.

> **Si algo falla:**
> - **El botón *"Logs for this span"* en Tempo no devuelve nada aunque el log sí tiene `trace_id`:** Revisa que el mapeo `tags` en `tracesToLogsV2` coincida con el nombre exacto de tu etiqueta de Loki (`service` en Promtail/Docker suele corresponder a `service.name` en los atributos del recurso OTel).

> **Dudas frecuentes:**
> - *¿Puedo enviar también los propios logs por OTLP directamente al OTel Collector en lugar de Promtail?* Sí: muchos SDKs permiten emitir logs por OTLP (que llevan automáticamente `TraceId` y `SpanId` en su estructura binaria nativa) o seguir escribiendo JSON a `stdout` con `trace_id` para mantener compatibilidad total con `docker logs` y `kubectl logs`.

#### Ejercicio verificable 3
En un archivo YAML de Grafana Provisioning (`loki-tempo-link.yaml`) para configurar `derivedFields`, ¿cómo debes escribir la expresión `${__value.raw}` para evitar que Grafana la interprete erróneamente como una variable de entorno del sistema al arrancar?

**Respuesta esperada:** $${__value.raw}
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra el módulo verificando la unión de las tres señales principales:
1. Validaste con `otelcol-contrib validate` la política `tail_sampling` reteniendo errores, latencias altas y muestra del tráfico sano.
2. Comprobaste el formato OpenMetrics de Exemplars y la conexión sin explosión de cardinalidad hacia Tempo.
3. Configuraste el cruce bidireccional `Prometheus -> Tempo <-> Loki` mediante `trace_id` con `$${__value.raw}` en `derivedFields`.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Pipeline MELT unificado con Tail Sampling selectivo, Exemplars activos y logs con trace_id* en `~/labs/observabilidad/m5`. En el [Módulo 6: Profiling y Chaos](/curso/observabilidad/6) tomarás exactamente esta base para construir **Continuous Profiling, Chaos Engineering y Game Days**.
