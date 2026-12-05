# Módulo 0: Observabilidad con Prometheus y Grafana

> **Requisitos de este curso:** [Docker](/curso/docker). Lo que esos cursos enseñan aquí se usa sin volver a explicarlo; si algo no te suena, vuelve a su capítulo antes de seguir.


## Aprende construyendo


### Tema 1: Modelo de métricas de Prometheus — counter, gauge, histogram · Avanzado · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Seleccionar el tipo de métrica correcto en Prometheus (`Counter`, `Gauge` o `Histogram`) según la naturaleza de lo que mides.
- Instrumentar una aplicación Node.js con `prom-client` exponiendo el endpoint `/metrics` en formato texto OpenMetrics/Prometheus.

> **Problema real:** Un desarrollador modela `conexiones_activas` usando un `Counter` y llama solo a `.inc()`, o intenta medir latencias promediando valores en un `Gauge`; como resultado las gráficas nunca reflejan caídas de tráfico ni permiten calcular percentiles como p95 o p99.

> **Modelo mental:** Cada tipo de métrica responde a una pregunta distinta: un **Counter** es un odómetro acumulativo (solo sube o se reinicia a cero al reiniciar el proceso), un **Gauge** es un velocímetro instantáneo (sube y baja), y un **Histogram** clasifica observaciones en *buckets* acumulativos para calcular cuantiles agregables entre réplicas.

#### Glosario del tema
- **`Counter`:** Métrica monotónicamente creciente ideal para conteo de peticiones, errores o bytes enviados; nunca debe decrementarse manualmente.
- **`Gauge`:** Métrica numérica que representa un estado instantáneo que puede aumentar o disminuir (conexiones activas, memoria usada, elementos en cola).
- **`Histogram`:** Estructura que agrupa muestras (como latencia en segundos) en intervalos predefinidos (`_bucket{le="..."}`), junto con `_sum` y `_count`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```
┌── Counter (http_requests_total) ──┐  ┌── Gauge (conexiones_activas) ──┐  ┌── Histogram (latencia) ──┐
│ solo sube, nunca baja                │  │ sube y baja libremente             │  │ buckets: ≤100ms:850  │
│ (salvo reinicio del proceso)          │  │                                      │  │ ≤500ms:980 ≤1s:995     │
└─────────────────────────┘  └─────────────────────────┘  └───────────────────┘
```

```bash
mkdir -p academia-devops/src/modulo9/metricas && cd academia-devops/src/modulo9/metricas
```

Crea el archivo `package.json`:

```json
{"name":"metricas-demo","dependencies":{"prom-client":"15.1.0"}}
```

Crea el archivo `app.js`:

```js
const http = require('node:http');
const client = require('prom-client');
const peticionesTotal = new client.Counter({ name: 'http_requests_total', help: 'total de peticiones', labelNames: ['status'] });
const conexionesActivas = new client.Gauge({ name: 'conexiones_activas', help: 'conexiones activas ahora' });
const latencia = new client.Histogram({ name: 'latencia_segundos', help: 'latencia de peticiones', buckets: [0.1, 0.5, 1] });

http.createServer(async (req, res) => {
  if (req.url === '/metrics') { res.end(await client.register.metrics()); return; }
  conexionesActivas.inc();
  const fin = latencia.startTimer();
  peticionesTotal.inc({ status: '200' });
  setTimeout(() => { fin(); conexionesActivas.dec(); res.end('ok'); }, Math.random() * 300);
}).listen(3000);
```

```bash
docker run -d --name metricas-app -p 3010:3000 -v "$(pwd)":/app -w /app node:22-alpine sh -c "npm install --silent && node app.js"
```

```bash
sleep 8
for i in $(seq 10); do curl -s http://localhost:3010/ >/dev/null & done; wait
curl -s http://localhost:3010/metrics | grep -E "^http_requests_total|^conexiones_activas|^latencia_segundos_bucket"
```

> **Trampa común:** Definir demasiados `buckets` en un `Histogram` junto con múltiples etiquetas de alta cardinalidad (como `ruta` sin normalizar con IDs de usuario): cada combinación multiplica la cantidad de series (`_bucket`, `_sum`, `_count`) y dispara el consumo de RAM de Prometheus.

#### Ejercicio verificable 1
En `app.js`, la métrica `latencia_segundos` define `buckets: [0.1, 0.5, 1]`. Si una petición tarda `0.25` segundos, ¿qué buckets de Prometheus incrementan su valor (`le="0.1"`, `le="0.5"`, `le="1"`, `le="+Inf"`)?

**Respuesta esperada:** Incrementan los buckets acumulativos `le="0.5"`, `le="1"` y `le="+Inf"` (no `le="0.1"`), porque en Prometheus cada bucket cuenta todas las observaciones menores o iguales a su límite superior `le`.

</details>

### Tema 2: PromQL esencial · Avanzado · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Transformar contadores acumulados en tasas por segundo interpretables mediante la función `rate()`.
- Combinar filtros de etiquetas y operadores de agregación (`sum`, división de series) para calcular proporciones de error en PromQL.

> **Problema real:** Un tablero grafica directamente `http_requests_total` esperando ver tráfico por segundo; la gráfica solo muestra una rampa ascendente hasta que el servidor se reinicia y cae verticalmente a cero, causando falsas alarmas y haciendo imposible leer picos de carga.

> **Modelo mental:** Un contador crudo depende de cuánto tiempo lleva vivo el proceso; `rate(metric[1m])` calcula la derivada por segundo dentro de la ventana y **corrige automáticamente los reinicios a cero** (*counter resets*). Además, siempre debes aplicar `rate()` sobre la serie individual **antes** de agregar con `sum(...)`.

#### Glosario del tema
- **Vector de rango (*Range Vector*):** Selección de muestras en una ventana de tiempo (`http_requests_total[1m]`) requerida por funciones como `rate()` o `increase()`.
- **`rate()`:** Función de PromQL que calcula el incremento promedio por segundo de un `Counter` dentro de la ventana indicada, manejando reinicios del proceso.
- **Métrica `up`:** Serie sintética generada automáticamente por Prometheus en cada scrape (`1` si el target respondió, `0` si falló o venció el timeout).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```
http_requests_total (counter, acumulado, poco interpretable directamente)
   ▼
rate(...[5m])  ──▶  peticiones por segundo (interpretable directamente)
   ▼
sum(rate(...{status="500"}[5m])) / sum(rate(...[5m]))  ──▶  tasa de error (ej. 0.02 = 2%)
```

```bash
mkdir -p academia-devops/src/modulo9/promql && cd academia-devops/src/modulo9/promql
```

Crea el archivo `prometheus.yml`:

```yaml
global: { scrape_interval: 5s }
scrape_configs:
  - job_name: 'metricas-app'
    static_configs:
      - targets: ['host.docker.internal:3010']
```

```bash
docker run -d --name prometheus-demo -p 9090:9090 -v "$(pwd)/prometheus.yml:/etc/prometheus/prometheus.yml:ro" \
  --add-host=host.docker.internal:host-gateway prom/prometheus
sleep 5
curl -s 'http://localhost:9090/api/v1/query?query=up' | grep -o '"value":\[[^]]*\]'
```

```bash
for i in $(seq 30); do curl -s http://localhost:3010/ >/dev/null & done; wait
sleep 10
curl -sS -G 'http://localhost:9090/api/v1/query' --data-urlencode 'query=rate(http_requests_total[1m])' | jq .
```

> **Trampa común:** Escribir `rate(sum(http_requests_total)[1m])` en vez de `sum(rate(http_requests_total[1m]))`, o usar una ventana de rango más corta que `2 * scrape_interval`: si `scrape_interval` es `15s` y pides `[15s]`, `rate()` no tiene al menos dos muestras y devuelve vacío.

#### Ejercicio verificable 2
En el laboratorio configuraste `scrape_interval: 5s` y consultaste `rate(http_requests_total[1m])`. ¿Por qué no debes usar `rate()` sobre una métrica tipo `Gauge` como `conexiones_activas`?

**Respuesta esperada:** Porque `rate()` asume que toda disminución de valor es un reinicio de contador (*counter reset*) y compensa sumando el valor previo; aplicado a un `Gauge` que baja normalmente, `rate()` interpreta cada bajada como un reinicio e inventa incrementos falsos enormes.

</details>

### Tema 3: Dashboards en Grafana · Avanzado · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Provisionar declarativamente Prometheus como *datasource* en Grafana mediante archivos YAML sin configuración manual en la interfaz.
- Cargar un dashboard versionado en JSON por API para visualizar tasas PromQL en tiempo real.

> **Problema real:** Un equipo configura a mano todos sus datasources y gráficos haciendo clic en Grafana; cuando el contenedor se pierde o necesitan replicar el entorno en staging, nadie recuerda qué expresiones PromQL, umbrales o nombres de datasource tenían configurados.

> **Modelo mental:** La observabilidad reproducible trata los *datasources* y *dashboards* de Grafana como **código versionado**: el aprovisionamiento automático (`/etc/grafana/provisioning`) conecta Prometheus al arrancar el contenedor, y los paneles se describen como JSON declarativos basados en las cuatro señales doradas (latencia, tráfico, errores, saturación).

#### Glosario del tema
- **Provisioning de Grafana:** Mecanismo mediante archivos YAML en `/etc/grafana/provisioning/` que configura datasources y dashboards automáticamente al iniciar Grafana.
- **`access: proxy`:** Modo en el que el servidor de Grafana ejecuta las consultas hacia Prometheus en lugar del navegador del usuario, evitando exponer Prometheus directamente.
- **Dashboard como código:** Definición JSON versionada en Git e importable vía provisioning o API (`/api/dashboards/db`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```
┌── Dashboard "Estado del servicio" ──────────────┐
│ Panel: tasa de peticiones/segundo (líneas)          │
│ Panel: tasa de error actual (valor, rojo si > 5%)     │
│ Panel: latencia p95 (líneas)                            │
└─────────────────────────────────────┘
```

```bash
mkdir -p academia-devops/src/modulo9/grafana/provisioning/datasources
cd academia-devops/src/modulo9/grafana
```

Crea el archivo `provisioning/datasources/prometheus.yml`:

```yaml
apiVersion: 1
datasources:
  - name: Prometheus
    type: prometheus
    access: proxy
    url: http://host.docker.internal:9090
    isDefault: true
```

```bash
docker run -d --name grafana-demo -p 3300:3000 \
  --add-host=host.docker.internal:host-gateway \
  -v "$(pwd)/provisioning:/etc/grafana/provisioning" \
  -e GF_AUTH_ANONYMOUS_ENABLED=true -e GF_AUTH_ANONYMOUS_ORG_ROLE=Admin \
  grafana/grafana
sleep 6
curl -s -u admin:admin http://localhost:3300/api/datasources | jq . | grep -A2 '"name": "Prometheus"'
```

Crea el archivo `dashboard.json`:

```json
{"dashboard":{"title":"Estado del servicio","panels":[{"type":"timeseries","title":"Peticiones por segundo","targets":[{"expr":"rate(http_requests_total[1m])"}],"gridPos":{"h":8,"w":12,"x":0,"y":0}}]},"overwrite":true}
```

```bash
curl -s -u admin:admin -X POST -H "Content-Type: application/json" -d @dashboard.json http://localhost:3300/api/dashboards/db | jq .
```

> **Trampa común:** Dejar la URL del datasource en `http://localhost:9090` cuando Grafana corre dentro de un contenedor Docker separado: `localhost` dentro de Grafana apunta al propio contenedor de Grafana, no a Prometheus (debe apuntar al nombre del servicio en red Docker o `host.docker.internal:9090`).

#### Ejercicio verificable 3
Observa `provisioning/datasources/prometheus.yml` y `dashboard.json`. ¿Por qué el campo `url` usa `http://host.docker.internal:9090` en lugar de `http://localhost:9090`, y qué consulta PromQL grafica el panel `"Peticiones por segundo"`?

**Respuesta esperada:** Usa `host.docker.internal:9090` porque Grafana corre en su propio contenedor y `localhost` apuntaría a sí mismo en lugar del puerto 9090 expuesto en el host; el panel grafica la expresión `rate(http_requests_total[1m])`.

</details>

### Tema 4: Alertmanager y reglas de alerta · Avanzado · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Escribir reglas de alerta de Prometheus separando la condición PromQL (`expr`), la ventana de persistencia (`for`), etiquetas de severidad y anotaciones.
- Diferenciar los estados `inactive`, `pending` y `firing` en el ciclo de evaluación de alertas para evitar notificaciones por picos fugaces.

> **Problema real:** Un microservicio experimenta un pico aislado de 5 segundos en la tasa de errores durante un reinicio de nodo; una alerta sin cláusula `for` despierta al equipo de guardia inmediatamente, aunque el problema se haya resuelto solo antes de que abrieran el portátil.

> **Modelo mental:** Prometheus separa **evaluación** (Prometheus calcula reglas cada `evaluation_interval` y transiciona la alerta de `inactive` -> `pending` -> `firing` solo tras sostenerse durante `for`) de **enrutamiento** (Alertmanager recibe alertas en `firing`, las agrupa, silencia y envía al canal adecuado).

#### Glosario del tema
- **Cláusula `for`:** Duración continua durante la cual `expr` debe permanecer verdadera antes de pasar de `pending` a `firing`.
- **Estado `pending`:** Estado intermedio cuando la condición de alerta se cumple en la evaluación actual pero aún no ha transcurrido el tiempo configurado en `for`.
- **Alertmanager:** Componente encargado de deduplicar, agrupar, silenciar e inhibir alertas disparadas antes de enviar notificaciones (Slack, PagerDuty, correo).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```
Prometheus evalúa continuamente: expr > umbral, sostenido durante "for"
   ¿condición cumplida durante todo el periodo "for"?
     Sí ──▶ envía alerta disparada a Alertmanager
              agrupa, silencia si aplica, enruta al canal/persona correcta
```

```bash
mkdir -p academia-devops/src/modulo9/alertas && cd academia-devops/src/modulo9/alertas
docker network inspect bridge >/dev/null 2>&1 || true
```

Crea el archivo `reglas.yml`:

```yaml
groups:
  - name: alertas-demo
    rules:
      - alert: TasaDeErrorAlta
        expr: sum(rate(http_requests_total{status="500"}[1m])) / sum(rate(http_requests_total[1m])) > 0.05
        for: 30s
        labels: { severity: critical }
        annotations: { summary: "tasa de error por encima del 5% sostenida" }
```

Crea el archivo `prometheus.yml`:

```yaml
global: { scrape_interval: 5s, evaluation_interval: 5s }
rule_files: ["reglas.yml"]
scrape_configs:
  - job_name: 'metricas-app'
    static_configs: [{ targets: ['host.docker.internal:3010'] }]
```

```bash
docker run -d --name prometheus-alertas -p 9091:9090 \
  -v "$(pwd)/prometheus.yml:/etc/prometheus/prometheus.yml:ro" \
  -v "$(pwd)/reglas.yml:/etc/prometheus/reglas.yml:ro" \
  --add-host=host.docker.internal:host-gateway prom/prometheus
sleep 5
curl -s http://localhost:9091/api/v1/rules | jq . | grep -E "name|state"
```

```bash
sleep 35
curl -s http://localhost:9091/api/v1/alerts | jq . | grep -E "alertname|state" | head -6
```

> **Trampa común:** Configurar `for` menor que `evaluation_interval` o usar un rango de `rate()` demasiado estrecho dentro de `expr`: si un scrape puntual falta, la condición oscila entre verdadera y falsa reiniciando el temporizador de `pending` y retrasando o perdiendo alertas críticas.

#### Ejercicio verificable 4
En `reglas.yml`, `evaluation_interval` es `5s` y la alerta `TasaDeErrorAlta` tiene `for: 30s`. Si la tasa de error 500 supera `0.05` durante 20 segundos y luego cae a `0`, ¿en qué estado estuvo la alerta y llegó a enviarse notificación?

**Respuesta esperada:** Estuvo en estado `pending` durante esos 20 segundos y volvió a `inactive` sin pasar nunca a `firing`, por lo que no se disparó ninguna notificación.

</details>

### Tema 5: SLI, SLO, SLA · Avanzado · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Distinguir con precisión técnica entre SLI (indicador medido), SLO (objetivo interno) y SLA (acuerdo contractual externo).
- Formular un SLI de latencia en PromQL usando los buckets del histograma y derivar el presupuesto de error correspondiente.

> **Problema real:** Un equipo comercial firma un SLA con clientes del 99.95 % sin tener un SLO interno más estricto ni presupuesto de error; cuando se enteran de una degradación, ya incumplieron el contrato y deben pagar penalizaciones por créditos de servicio.

> **Modelo mental:** Piensa en una escalera defensiva: el **SLI** es la medición objetiva real (ejemplo: proporción de peticiones < 500 ms), el **SLO** es tu meta interna de ingeniería (más estricta, para actuar antes de sufrir daño real) y el **SLA** es la promesa legal externa (más laxa y con consecuencias comerciales).

#### Glosario del tema
- **SLI (*Service Level Indicator*):** Razón cuantitativa medida por telemetría (ej. `eventos buenos / eventos totales`).
- **SLO (*Service Level Objective*):** Umbral meta interno sobre un SLI en una ventana temporal (ej. 95 % en 30 días).
- **SLA (*Service Level Agreement*):** Contrato externo con el cliente que especifica consecuencias financieras o de soporte si se incumple.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```
┌── SLI (medido):     99.4% de peticiones bajo 200ms este mes ──┐
│ SLO (objetivo):   99.5% de peticiones bajo 200ms  ← meta interna │
│ SLA (compromiso): 99% de peticiones bajo 200ms    ← promesa externa │
│ Presupuesto de error del SLO: 0.5% puede "fallar" sin romper la meta │
└──────────────────────────────────────────┘
```

```bash
mkdir -p academia-devops/src/modulo9/slo && cd academia-devops/src/modulo9/slo
docker run --rm --add-host=host.docker.internal:host-gateway curlimages/curl sh -c 'for i in $(seq 5); do curl -sS http://host.docker.internal:3010/ >/dev/null; done'
for i in $(seq 40); do curl -s http://localhost:3010/ >/dev/null & done; wait
sleep 5
curl -sS -G 'http://localhost:9090/api/v1/query' \
  --data-urlencode 'query=sum(rate(latencia_segundos_bucket{le="0.5"}[5m]))/sum(rate(latencia_segundos_count[5m]))' \
  | jq . | grep -A1 '"value"'
```

Crea el archivo `slo.md`:

```markdown
# SLO de latencia — API demo
SLI: proporción de peticiones que responden en menos de 500ms (medido con PromQL).
SLO: 95% de peticiones bajo 500ms, medido sobre ventana móvil de 30 días.
SLA (si aplicara externamente): 90% bajo 500ms, con crédito de servicio si se incumple.
Presupuesto de error del SLO: 5% del tiempo puede exceder 500ms sin romper la meta interna.
```

```bash
cat slo.md
```

> **Trampa común:** Fijar el SLO al 100 % ("cero fallos nunca"): un SLO del 100 % deja un presupuesto de error de 0 %, paraliza toda innovación y mantenimiento, y es físicamente imposible en sistemas distribuidos reales.

#### Ejercicio verificable 5
Observa la consulta PromQL de este tema: `sum(rate(latencia_segundos_bucket{le="0.5"}[5m]))/sum(rate(latencia_segundos_count[5m]))`. ¿Qué representa ese cociente y qué valor mínimo debe mantener para cumplir el SLO de `slo.md`?

**Respuesta esperada:** Representa el SLI de latencia: la proporción de peticiones atendidas en 500 ms (`0.5` s) o menos durante los últimos 5 minutos; según `slo.md` debe mantenerse en al menos `0.95` (95 %).

</details>

### Tema 6: OpenTelemetry como estándar de instrumentación · Avanzado · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Instrumentar código usando la API neutral de OpenTelemetry (`@opentelemetry/api` y `sdk-metrics`) desacoplada del proveedor de almacenamiento.
- Exponer métricas de OpenTelemetry hacia Prometheus mediante `PrometheusExporter` sin reescribir la lógica de negocio.

> **Problema real:** Una organización instrumenta 30 servicios directamente con librerías propietarias de un proveedor de APM; cuando los costos de licencia se triplican y deciden migrar a Prometheus/Grafana, deben modificar y retestear el código fuente de los 30 servicios.

> **Modelo mental:** OpenTelemetry separa la **API de instrumentación** en tu código (estable, agnóstica del vendedor) del **SDK/Exporter o Collector** en el borde. Si mañana cambias Prometheus por otro backend compatible con OTLP, solo cambias el exportador o la configuración del Collector sin tocar las llamadas `contador.add(...)`.

#### Glosario del tema
- **OpenTelemetry (OTel):** Estándar abierto de CNCF que unifica la captura de métricas, logs y trazas con SDKs y protocolo OTLP agnósticos del backend.
- **`MeterProvider`:** Componente del SDK de OpenTelemetry encargado de crear instrumentos (`Meter`) y conectar los lectores/exportadores de métricas.
- **OpenTelemetry Collector:** Proxy/agente intermedio que recibe telemetría (OTLP), la procesa y la exporta simultáneamente a múltiples backends.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```
Código de la aplicación
   │  instrumentado UNA VEZ con la API de OpenTelemetry
   ▼
OpenTelemetry Collector
   ├──▶ exporta métricas a Prometheus
   └──▶ (cambiar de backend no requiere reinstrumentar el código)
```

```bash
mkdir -p academia-devops/src/modulo9/otel && cd academia-devops/src/modulo9/otel
```

Crea el archivo `package.json`:

```json
{"name":"otel-demo","dependencies":{
  "@opentelemetry/api":"1.9.0",
  "@opentelemetry/sdk-metrics":"1.25.0",
  "@opentelemetry/exporter-prometheus":"0.52.0"
}}
```

Crea el archivo `app.js`:

```js
const http = require('node:http');
const { MeterProvider } = require('@opentelemetry/sdk-metrics');
const { PrometheusExporter } = require('@opentelemetry/exporter-prometheus');

const exporter = new PrometheusExporter({ port: 9464 }, () => {
  console.log('exportador Prometheus de OpenTelemetry escuchando en :9464/metrics');
});
const meterProvider = new MeterProvider({ readers: [exporter] });
const meter = meterProvider.getMeter('mi-api');
const contador = meter.createCounter('otel_http_requests_total', { description: 'peticiones vía OpenTelemetry' });

http.createServer((req, res) => {
  contador.add(1, { status: '200' }); // instrumentado con la API neutral de OpenTelemetry, no directamente contra Prometheus
  res.end('ok desde app instrumentada con OpenTelemetry');
}).listen(3001);
```

```bash
docker run -d --name otel-app -p 3011:3001 -p 9465:9464 -v "$(pwd)":/app -w /app node:22-alpine sh -c "npm install --silent && node app.js"
sleep 8
curl -s http://localhost:3011/ >/dev/null
curl -s http://localhost:9465/metrics | grep otel_http_requests_total
```

> **Trampa común:** Exponer el endpoint de métricas (`PrometheusExporter` en el puerto `9464`) en el mismo puerto público que sirve tráfico de clientes (`3001`) sin firewall o ruta privada: cualquiera desde internet podría raspar detalles internos de tu arquitectura e incrementar costos de red.

#### Ejercicio verificable 6
En `app.js`, la aplicación HTTP escucha en el puerto `3001`, pero haces `curl` contra `http://localhost:9465/metrics`. ¿Por qué las métricas salen en un puerto distinto y qué componente de `app.js` abre ese puerto dentro del contenedor?

**Respuesta esperada:** Porque `PrometheusExporter({ port: 9464 })` levanta su propio servidor HTTP dedicado en el puerto `9464` del contenedor (mapeado al `9465` del host), separando el endpoint de scraping de métricas del tráfico de la aplicación en `3001`.

</details>

### Tema 7: Métricas DORA — Lead Time, Deployment Frequency, MTTR, Change Failure Rate · Avanzado · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Definir las cuatro métricas DORA y el fenómeno técnico específico que mide cada una sobre el ciclo de entrega.
- Calcular el *Lead Time for Changes* a partir de marcas temporales reales entre commits y tags de despliegue en Git.

> **Problema real:** Un equipo solo optimiza la cobertura de pruebas unitarias pero sigue haciendo despliegues manuales cada mes; cuando falla un despliegue, tardan horas en diagnosticar y revertir. Sin medir las cuatro métricas DORA en conjunto, no perciben el cuello de botella real.

> **Modelo mental:** Las métricas DORA evitan la optimización local engañosa: *Deployment Frequency* y *Lead Time* miden el **flujo de entrega** (qué tan rápido llega un cambio a usuarios), mientras *Change Failure Rate* y *MTTR* miden la **resiliencia operativa** (qué tan seguro es desplegar y qué tan rápido te recuperas).

#### Glosario del tema
- **Deployment Frequency:** Frecuencia con la que la organización realiza despliegues exitosos en producción.
- **Lead Time for Changes:** Tiempo mediano desde que un cambio se confirma (commit) hasta que corre en producción.
- **MTTR y Change Failure Rate:** Tiempo promedio de recuperación ante un fallo en producción y porcentaje de despliegues que causan incidentes o requieren remediación inmediata.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```
┌── Las cuatro métricas DORA ──────────────────────┐
│ Lead Time for Changes  (commit ──▶ producción)          │
│ Deployment Frequency   (¿cuántas veces al día/semana?)    │
│ MTTR                   (incidente ──▶ servicio restaurado) │
│ Change Failure Rate    (% de cambios que requieren fix)     │
└─────────────────────────────────────────┘
```

```bash
mkdir -p academia-devops/src/modulo9/dora && cd academia-devops/src/modulo9/dora
docker run --rm -u "$(id -u):$(id -g)" -v "$(pwd)":/repo -w /repo --entrypoint sh alpine/git -c '
  git init -q && git config user.email demo@academia.dev && git config user.name demo
  echo v1 > app.txt && git add . && git commit -qm "feature: agrega validacion" --date="2026-01-01T10:00:00"
  GIT_COMMITTER_DATE="2026-01-01T14:00:00" git tag -a v1.0 -m "deploy" -m "" 2>/dev/null || git tag v1.0
  echo v2 > app.txt && git add . && git commit -qm "feature: agrega reintentos" --date="2026-01-02T09:00:00"
  GIT_COMMITTER_DATE="2026-01-03T09:00:00" git tag v1.1
  git log --format="%H %ad %s" --date=iso'
```

El commit de la función es del 2026-01-02 a las 09:00 y el tag `v1.1`, que marca su despliegue, del 2026-01-03 a
las 09:00. **Lead Time: 24 horas.** Con más commits, la métrica es la mediana de esas diferencias en la ventana
que mides.

> **Trampa común:** Calcular el Lead Time usando la media aritmética en vez de la mediana: un único commit olvidado en una rama durante tres semanas distorsiona el promedio mensual y oculta el rendimiento habitual del pipeline.

#### Ejercicio verificable 7
En el laboratorio creas dos commits (`v1.0` con commit a las `10:00` y tag a las `14:00` del 2026-01-01; `v1.1` con commit el `2026-01-02 09:00` y tag el `2026-01-03 09:00`). ¿Cuál es el Lead Time de `v1.0` y por qué un despliegue exitoso que provoca un hotfix a los 15 minutos afecta simultáneamente a *Change Failure Rate* y *MTTR*?

**Respuesta esperada:** El Lead Time de `v1.0` es de **4 horas** (`10:00` a `14:00`). Si el despliegue provoca un incidente que requiere hotfix, cuenta como un fallo en el **Change Failure Rate**, y los 15 minutos hasta restaurar el servicio alimentan el cálculo del **MTTR**.

</details>

### Tema 8: Chaos engineering: experimentos controlados para comprobar que el sistema resiste fallos · Avanzado · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Diseñar un experimento controlado de *Chaos Engineering* partiendo de un estado estable medible, una hipótesis explícita y una condición de parada.
- Inyectar fallos acotados (`PodChaos` con `mode: one`) bajo carga sintética para validar el comportamiento real de `readinessProbe` y réplicas.

> **Problema real:** Un equipo asume en teoría que "tener 3 réplicas en Kubernetes nos protege si muere un Pod"; cuando realmente cae un nodo en producción, descubren que faltaba `readinessProbe` o que el Service seguía enviando tráfico a Pods terminando, causando ráfagas de errores 502/503 a clientes.

> **Modelo mental:** El *Chaos Engineering* no es "romper cosas al azar en producción": es un **experimento científico controlado**. Primero defines qué significa estar sano (*steady state*), formulas una hipótesis falsable, aplicas el fallo con el **radio de impacto mínimo posible** (p. ej. 1 pod en staging) y abortas de inmediato si se viola el umbral de parada.

#### Glosario del tema
- **Estado estable (*steady state*):** Línea base medible del comportamiento normal del sistema (ej. tasa de éxito >= 99 % medida en PromQL) usada para validar la hipótesis.
- **Radio de impacto (*blast radius*):** Alcance máximo del fallo inyectado (namespace, cantidad de pods, duración), acotado intencionalmente para evitar caídas catastróficas.
- **Condición de parada (*abort condition*):** Umbral de seguridad automático o manual (ej. éxito < 95 % durante 1 min) que detiene el experimento de inmediato.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    E["estado estable: éxito >= 99 %"] --> H["hipótesis: perder 1 pod no lo afecta"]
    H --> F["PodChaos: matar 1 pod cada 30 s"]
    F --> M{"¿éxito < 95 %?"}
    M -->|sí| P["parar y registrar hallazgo"]
    M -->|no| C["confirmar hipótesis"]
```

1. Definir un **estado estable** medible en PromQL (éxito >= 99 % bajo tráfico sintético de `hey`) fija la línea base y la hipótesis de que perder una réplica no degrada el servicio.
2. Se inyecta un `PodChaos` acotado (`action: pod-kill`, `mode: one`, `duration: "5m"`) en `staging` para mantener un **blast radius** mínimo mientras se vigila la tasa de éxito.
3. Si el éxito cae bajo 95 %, se aborta al instante con `kubectl delete podchaos` y se registra el hallazgo (como un `readinessProbe` faltante); si se sostiene, la hipótesis queda confirmada con evidencia.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```yaml
apiVersion: chaos-mesh.org/v1alpha1
kind: PodChaos
metadata:
  name: matar-pod-api
  namespace: staging
spec:
  action: pod-kill
  mode: one              # un solo pod por vez: radio de impacto pequeño
  selector:
    namespaces: [staging]
    labelSelectors: { app: api }
  duration: "5m"
```

```markdown
# Experimento: perder un pod de la API
- Estado estable: tasa de éxito >= 99 % (PromQL: sum(rate(http_requests_total{code!~"5.."}[1m])) / sum(rate(http_requests_total[1m])))
- Hipótesis: con 3 réplicas, matar 1 pod no baja el éxito de 99 %.
- Alcance: namespace staging, 1 pod por vez, 5 minutos.
- Parada: si el éxito baja de 95 % durante 1 minuto, kubectl delete podchaos matar-pod-api.
- Resultado: (completar con los datos)
```

```bash
helm repo add chaos-mesh https://charts.chaos-mesh.org
helm install chaos-mesh chaos-mesh/chaos-mesh -n chaos-mesh --create-namespace
hey -z 6m -c 10 http://api.staging.local/health &   # carga constante durante el experimento
kubectl apply -f academia-labs/devops/caos/pod-kill.yaml
kubectl get pods -n staging -w
```

```text
kubectl get pods -w muestra pods de la API pasando a Terminating y nuevos pods en ContainerCreating y Running.
Con readiness probe correcta: la tasa de éxito en Grafana se mantiene por encima de 99 % y hey reporta solo algunos errores aislados.
Sin readiness probe: hey reporta ráfagas de errores 502/503 y la tasa baja por debajo de 95 %: la hipótesis falla.
```

> **Trampa común:** Ejecutar experimentos de caos sin generar tráfico sintético paralelo (`hey`) ni tener métricas observándose en tiempo real: matar un pod en un entorno vacío siempre parece "exitoso", ocultando errores de drenado de conexiones o fallos de balanceo bajo carga.

#### Ejercicio verificable 8
En el experimento `PodChaos` de este tema (`mode: one`, `duration: "5m"`), si observas que la tasa de éxito en Grafana cae al `92 %` durante 1 minuto bajo la carga de `hey`, ¿qué debes hacer según el protocolo del experimento y qué causa típica explica ese fallo en Kubernetes?

**Respuesta esperada:** Debes abortar el experimento de inmediato ejecutando `kubectl delete podchaos matar-pod-api` y registrar el hallazgo; la causa típica observada es la ausencia o mala configuración de `readinessProbe` (o falta de drenado `preStop`), haciendo que el Service envíe peticiones a pods nuevos aún no listos o pods en terminación.

</details>
