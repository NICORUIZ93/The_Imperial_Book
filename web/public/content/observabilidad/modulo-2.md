# Módulo 2: Métricas desde cero con Prometheus: modelo pull y tipos

> **Tu punto de partida real:** Ya centralizas y consultas logs en Loki. Los logs cuentan la historia de eventos individuales, pero consultar diez millones de líneas cada 10 segundos para saber cuánta CPU usas o cuál es la latencia del 99 % de usuarios es caro y lento. Aquí entras en el segundo pilar de la observabilidad: **métricas numéricas en series temporales con Prometheus**, entendiendo su modelo **Pull**, los cuatro tipos de métricas (**Counter, Gauge, Histogram, Summary**) y el control de cardinalidad.

> **De dónde venimos:** En el [Módulo 1: Loki y LogQL](/curso/observabilidad/1) cerraste *Pila Loki + Grafana operativa con consultas LogQL filtrando campos JSON y métricas rate()*. Ahora abres `~/labs/observabilidad/m2` dentro del proyecto **Operar Tienda Aurora con SLO** para dar el siguiente paso lógico: **Métricas desde cero con Prometheus: modelo pull y tipos**.

## Aprende construyendo

### Tema 1: Modelo pull de Prometheus: scraping, targets y formato OpenMetrics · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar cómo funciona el modelo **Pull (*scraping*)** de Prometheus frente a sistemas *Push*;
- leer el formato de exposición de texto plano **`/metrics` (OpenMetrics / Prometheus exposition)**;
- configurar `prometheus.yml` con `scrape_interval` y verificar la salud de cada objetivo en `/targets` (`up == 1`).

> **Antes de seguir:** A diferencia de los logs (donde el agente empuja hacia Loki), en **Prometheus** es el propio servidor Prometheus quien visita periódicamente (`GET /metrics` cada 15 segundos) a cada servicio para recoger una fotografía numérica de sus contadores.

> **Problema real:** Configuras agentes que empujan métricas hacia un servidor central bajo un pico de tráfico: si el servidor de métricas se satura, los propios agentes empiezan a acumular cola en RAM o bloquean las aplicaciones. Además, si una instancia de tu API muere en silencio, simplemente deja de enviar datos y nadie nota a simple vista si está caída o sin tráfico.

> **Modelo mental:** **Prometheus** es como un **inspector de contadores eléctricos** que pasa cada 15 segundos por cada apartamento (`scrape_interval: 15s`):
> - Cada servicio abre una pequeña ventana de solo lectura en **`/metrics`** mostrando números actuales en texto plano.
> - Si el servicio responde `200 OK`, Prometheus anota además automáticamente la métrica **`up = 1`**; si el servicio se cayó o no responde al timbre, Prometheus registra al instante **`up = 0`**, dándote detección inmediata de caída de servicio sin esfuerzo extra.

#### Cómo funciona

```mermaid
flowchart LR
  Prom["Prometheus Server (scrape cada 15s)"] -->|"GET http://api:8080/metrics"| App1["Instancia API 1"]
  Prom -->|"GET http://api:8080/metrics"| App2["Instancia API 2"]
  App1 -->|"200 OK + líneas OpenMetrics"| TSDB["TSDB local (almacena serie + up=1)"]
  App2 -.->|"Timeout / Connection refused"| Down["Registra up=0 (alerta caída inmediata)"]
```

1. **Formato OpenMetrics limpio:** Cada métrica incluye dos comentarios cabecera `# HELP nombre descripcion` y `# TYPE nombre counter|gauge|histogram`, seguidos de las muestras `nombre{label="valor"} numero`.
2. **Desacoplamiento Pull:** Tu aplicación solo mantiene contadores en memoria RAM (nanosegundos) sin abrir conexiones salientes hacia Prometheus ni gestionar colas de envío.
3. **Service Discovery en clúster:** En local listas objetivos en `static_configs`; en Docker/Kubernetes Prometheus descubre Pods y Services dinámicamente por anotaciones o `ServiceMonitor`.

#### Glosario del tema
- **Scraping (modelo Pull):** Mecanismo mediante el cual Prometheus consulta periódicamente por HTTP el endpoint `/metrics` de los objetivos configurados para almacenar sus métricas en la TSDB.
- **Métrica `up`:** Serie temporal sintética generada automáticamente por Prometheus en cada scrape (`1` si el objetivo respondió correctamente, `0` si falló o venció el timeout).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Operar Tienda Aurora con SLO** · Carpeta `~/labs/observabilidad/m2` · Archivo/entorno `prometheus.yml` · Estado previo: arrancas limpio en `~/labs/observabilidad/m2` tras completar la preparación inicial del capítulo · Ejecución: `mkdir -p ~/obs-lab-m2/prom-basico && cd ~/obs-lab-m2/prom-basico`.

Arranca una mini-API que expone `/metrics` en formato oficial Prometheus/OpenMetrics sin dependencias externas, y configura un `prometheus.yml` que la raspe cada 5 segundos verificando `up == 1`:

```bash
mkdir -p ~/obs-lab-m2/prom-basico && cd ~/obs-lab-m2/prom-basico
cat <<'EOF' > api-metrics.mjs
import http from 'node:http';
let totalReq = 0;

const server = http.createServer((req, res) => {
  if (req.url === '/metrics') {
    res.writeHead(200, { 'Content-Type': 'text/plain; version=0.0.4; charset=utf-8' });
    res.end([
      '# HELP app_http_requests_total Total de peticiones HTTP recibidas',
      '# TYPE app_http_requests_total counter',
      `app_http_requests_total{method="GET",status="200"} ${totalReq}`,
      ''
    ].join('\n'));
    return;
  }
  totalReq += 1;
  res.writeHead(200);
  res.end(`Hola #${totalReq}\n`);
});

server.listen(19100, '0.0.0.0', () => console.log('Metrics en :19100/metrics'));
EOF

cat <<'EOF' > prometheus.yml
global:
  scrape_interval: 5s

scrape_configs:
  - job_name: "demo-api"
    static_configs:
      - targets: ["host.docker.internal:19100"]
EOF

node api-metrics.mjs &
APP_PID=$!
sleep 1
curl -s http://127.0.0.1:19100/
curl -s http://127.0.0.1:19100/metrics
kill $APP_PID 2>/dev/null || true
```

> **Salida esperada:** El primer `curl` incrementa el contador; el segundo imprime las cabeceras `# HELP`, `# TYPE` y la muestra `app_http_requests_total{method="GET",status="200"} 1`. En Linux con Docker usa `--add-host=host.docker.internal:host-gateway` si ejecutas Prometheus en contenedor apuntando al host.

> **Trampa común:** Exponer el endpoint `/metrics` públicamente hacia internet a través del Ingress o Nginx público sin bloquearlo: filtra información interna de rutas, versiones y carga del sistema hacia cualquiera. Mantén `/metrics` accesible únicamente en la red interna del clúster o en un puerto interno separado.

> **Si algo falla:**
> - **El target aparece `DOWN` en Prometheus con `context deadline exceeded`:** El `scrape_timeout` (por defecto 10s, nunca mayor que `scrape_interval`) venció porque tu endpoint `/metrics` ejecutó una query lenta a base de datos durante el scrape. Nunca hagas consultas pesadas a BD al servir `/metrics`; lee únicamente contadores en memoria.

> **Dudas frecuentes:**
> - *¿Qué pasa con tareas cortas (como CronJobs) que duran 3 segundos y mueren antes del siguiente scrape?* Para procesos efímeros existe el componente complementario **Prometheus Pushgateway**, donde el Job empuja su métrica final al terminar antes de apagarse (solo úsalo para Jobs batch, nunca para APIs normales).

#### Ejercicio verificable 1
Cuando Prometheus intenta consultar `/metrics` de una de tus réplicas y esta no responde por estar caída, ¿qué métrica automática registra el valor `0` permitiendo lanzar una alerta inmediata?

**Respuesta esperada:** up
</details>

### Tema 2: Tipos de métricas: `Counter`, `Gauge`, `Histogram` y `Summary` · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir exactamente cuándo usar **`Counter`** (solo sube o vuelve a 0 al reiniciar) frente a **`Gauge`** (sube y baja libremente);
- explicar cómo un **`Histogram`** agrupa duraciones o tamaños en cubos acumulativos (`_bucket{le="..."}`, `_sum`, `_count`) para calcular percentiles agregados entre muchas réplicas;
- justificar por qué **`Histogram`** supera casi siempre a **`Summary`** en arquitecturas distribuidas con múltiples réplicas.

> **Antes de seguir:** Elegir el tipo de métrica equivocado al instrumentar una aplicación hace imposible calcular tasas o percentiles reales más adelante en Grafana.

> **Problema real:** Un desarrollador registra la latencia de su API usando un **`Gauge`** (`latencia_actual_ms`) o un **`Summary`** calculando `p99` dentro de cada contenedor. Luego despliega 6 réplicas de esa API: el Gauge sobreescribe valores entre scrapes perdiendo picos de 500 ms ocurridos entre medio, y promediar los seis `p99` distintos del Summary produce un número matemáticamente inválido.

> **Modelo mental:** Los cuatro tipos responden a cuatro preguntas distintas:
> 1. **`Counter` (Cuentakilómetros):** Número que **solo crece** (o vuelve a `0` si reinicia el Pod): total de peticiones, errores, bytes enviados. Nunca se lee el valor absoluto suelto; se aplica `rate(...)` encima.
> 2. **`Gauge` (Velocímetro / Termómetro):** Valor instantáneo que **sube y baja**: temperatura CPU, memoria libre, usuarios conectados en este segundo, tamaño actual de una cola.
> 3. **`Histogram` (Cajas de clasificación por tiempos):** Cuenta cuántas peticiones cayeron en cajas acumulativas (`<= 10ms`, `<= 50ms`, `<= 100ms`, `<= 500ms`, `+Inf`). Como son simples sumas enteras por caja, puedes **sumar cajas entre todas tus réplicas** y calcular cualquier percentil (`p50`, `p95`, `p99`) en PromQL.
> 4. **`Summary`:** Calcula cuantiles en memoria dentro del propio proceso cliente: **no** se pueden sumar ni agregar entre múltiples instancias.

#### Cómo funciona

```mermaid
flowchart LR
  Q{"¿Qué quieres medir?"} -->|"Eventos acumulados (requests, errores)"| C["Counter (siempre crece -> usar rate)"]
  Q -->|"Nivel actual (RAM, cola, conexiones)"| G["Gauge (sube y baja -> avg/max)"]
  Q -->|"Latencia / tamaños multi-réplica"| H["Histogram (_bucket le=... + _sum + _count)"]
```

1. **Convención de nombres Prometheus:** Termina siempre los `Counter` en `_total` (`http_requests_total`), incluye la unidad base estándar en plural (`_seconds`, `_bytes`, nunca milisegundos mezclados con segundos) como `http_request_duration_seconds`.
2. **Buckets acumulativos (`le` = *less than or equal*):** En un Histogram, si una petición tardó `0.04s`, incrementa simultáneamente los buckets `le="0.05"`, `le="0.1"`, `le="0.5"` y `le="+Inf"`.
3. **Histogramas nativos (*Native Histograms*):** Las versiones recientes de Prometheus (v2.40+/v3.0) soportan además histogramas exponenciales sin elegir buckets fijos a mano, manteniendo compatibilidad con PromQL `histogram_quantile`.

#### Glosario del tema
- **Counter vs Gauge:** Un `Counter` es monotónicamente creciente (solo aumenta o se reinicia a cero), mientras un `Gauge` representa una medición puntual arbitraria que puede subir o bajar.
- **Histogram (`_bucket{le=...}`):** Métrica que muestrea observaciones (como duraciones) en intervalos configurados (*buckets*) acumulativos exponiendo además `_sum` y `_count`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Operar Tienda Aurora con SLO** · Carpeta `~/labs/observabilidad/m2` · Archivo/entorno terminal en `~/labs/observabilidad/m2` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/observabilidad/m2` · Ejecución: `cd ~/obs-lab-m2/prom-basico`.

Implementa un servicio Node.js con un `Counter`, un `Gauge` y un `Histogram` real con buckets acumulativos (`le`) en `/metrics`, simula tres peticiones rápidas (20ms, 120ms y 450ms) e inspecciona las series exactas emitidas:

```bash
cd ~/obs-lab-m2/prom-basico
cat <<'EOF' > tipos-metricas.mjs
import http from 'node:http';

const buckets = [0.05, 0.1, 0.25, 0.5, 1.0];
const bucketCounts = new Array(buckets.length + 1).fill(0); // último es +Inf
let durationSum = 0;
let durationCount = 0;
let reqTotal = 0;
let activeConnections = 0;

function observeDuration(sec) {
  durationSum += sec;
  durationCount += 1;
  for (let i = 0; i < buckets.length; i++) {
    if (sec <= buckets[i]) bucketCounts[i] += 1;
  }
  bucketCounts[buckets.length] += 1; // +Inf siempre cuenta todo
}

// Simulamos 3 peticiones de 0.02s, 0.12s y 0.45s
observeDuration(0.02); reqTotal++;
observeDuration(0.12); reqTotal++;
observeDuration(0.45); reqTotal++;
activeConnections = 2;

const lines = [
  '# HELP http_requests_total Total de peticiones',
  '# TYPE http_requests_total counter',
  `http_requests_total{status="200"} ${reqTotal}`,
  '# HELP http_active_connections Conexiones activas actuales',
  '# TYPE http_active_connections gauge',
  `http_active_connections ${activeConnections}`,
  '# HELP http_request_duration_seconds Latencia HTTP en segundos',
  '# TYPE http_request_duration_seconds histogram',
  ...buckets.map((b, i) => `http_request_duration_seconds_bucket{le="${b}"} ${bucketCounts[i]}`),
  `http_request_duration_seconds_bucket{le="+Inf"} ${bucketCounts[buckets.length]}`,
  `http_request_duration_seconds_sum ${durationSum.toFixed(3)}`,
  `http_request_duration_seconds_count ${durationCount}`,
];
console.log(lines.join('\n'));
EOF

node tipos-metricas.mjs
```

> **Salida esperada:** Observa cómo los buckets acumulativos marcan `le="0.05" -> 1`, `le="0.1" -> 1`, `le="0.25" -> 2`, `le="0.5" -> 3`, `le="+Inf" -> 3`, `_sum = 0.590` y `_count = 3`. Dividiendo `_sum / _count` obtienes además la media exacta (`0.196s`), y con los buckets podrás calcular `p95`/`p99` agregando todas las réplicas.

> **Trampa común:** Elegir buckets de latencia por defecto (`[0.005, 0.01, ..., 10]`) para un proceso que siempre tarda entre `1s` y `3s`, o al revés usar `[0.1, 0.5, 1]` para un Redis que responde en `0.5ms`: si todas tus peticiones caen en el mismo primer bucket, la interpolación lineal de `histogram_quantile` pierde toda precisión. Ajusta tus buckets alrededor de tu SLO objetivo!

> **Si algo falla:**
> - **En PromQL aparece una caída brusca o valores negativos al reiniciar un Pod usando un `Counter`:** Nunca hagas `diferencia` manual (`M[5m] - M`); usa siempre **`rate(...)`** o **`increase(...)`**, que detectan automáticamente los reinicios a `0` (*counter resets*) y corrigen la resta.

> **Dudas frecuentes:**
> - *¿En código real implemento los buckets a mano?* No; usa siempre las librerías oficiales como `prom-client` (Node), `prometheus_client` (Python), `micrometer` (Java/Spring Boot) o el SDK de OpenTelemetry. Aquí lo construimos a mano una vez para que entiendas exactamente qué matemática existe debajo.

#### Ejercicio verificable 2
En un Histogram de Prometheus con buckets acumulativos `le="0.1"`, `le="0.5"` y `le="+Inf"`, si llegan dos peticiones de `0.05s` y `0.30s`, ¿qué valores tendrán `le="0.1"`, `le="0.5"` y `le="+Inf"` respectivamente?

**Respuesta esperada:** 1, 2 y 2
</details>

### Tema 3: Instrumentación de una API HTTP y control de cardinalidad en labels · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- instrumentar una API web con `prom-client` (o equivalente) normalizando rutas parametrizadas (`/usuarios/:id` en vez de `/usuarios/4821`);
- calcular el impacto de multiplicar combinaciones de etiquetas (**explosión de cardinalidad** en TSDB);
- diseñar etiquetas limpias de baja cardinalidad (`method`, `route`, `status_class` o `status`).

> **Antes de seguir:** En Prometheus, **cada combinación única** de `nombre_métrica + {label1="a", label2="b"}` crea una **serie temporal física distinta** en memoria RAM e índice de disco de Prometheus.

> **Problema real:** Un desarrollador añade `path: req.url` como label a su Histograma HTTP de 10 buckets (`10 + 2 = 12` series por ruta). Cuando llegan peticiones reales a `/pedidos/1001`, `/pedidos/1002`, ..., `/pedidos/900000` (o bots escaneando `/wp-login.php`, `/admin123`), genera `900.000 × 12 = 10.8 millones` de series temporales en una hora y tumba el servidor Prometheus entero por `OOMKilled`.

> **Modelo mental:** La cardinalidad es una **multiplicación explosiva**:
> `series_totales = replicas × métodos × rutas × códigos_http × (buckets + 2)`.
> Si `rutas` tiene 20 patrones normalizados (`/pedidos/:id`), obtienes unos pocos miles de series manejables al instante. Si `rutas` contiene IDs dinámicos, correos de usuarios o rutas 404 inventadas por bots, esa multiplicación crece hacia el infinito y colapsa la memoria de tu sistema de observabilidad.

#### Cómo funciona

```mermaid
flowchart LR
  Req["Petición GET /pedidos/98412"] --> Norm{"¿Normalizas ruta?"}
  Norm -->|"NO (Peligro!)"| Explode["label route=/pedidos/98412 -> Millones de series -> Prometheus OOM"]
  Norm -->|"SÍ (Ruta plantilla + 404 agrupado)"| Safe["label route=/pedidos/:id (o unmatched para 404) -> Cardinalidad acotada"]
```

1. **Normalización obligatoria de rutas (`route`):** Captura la ruta declarada en el router (`req.route?.path` en Express/Fastify), nunca `req.url` crudo; y si una petición cae en `404` sin ruta coincidente, agrupa todas bajo `route="unmatched"`.
2. **Lista blanca de labels:** Limita las etiquetas de métricas a valores finitos y conocidos (`method`, `route`, `status` o `status_class: "2xx"|"4xx"|"5xx"`). Nunca metas `user_id`, `ip`, `email`, `request_id` ni mensajes de error libres en labels de métricas.
3. **Auditoría en Prometheus (`TSDB Status`):** Revisa periódicamente en la UI de Prometheus (`/tsdb-status`) qué métricas o etiquetas tienen el mayor número de series para detectar fugas de cardinalidad a tiempo.

#### Glosario del tema
- **Cardinalidad de métrica:** Cantidad total de series temporales únicas producidas por el producto cartesiano de los valores distintos de todas sus etiquetas (`labels`).
- **Normalización de rutas:** Práctica de reemplazar parámetros variables de URL (`/users/42/orders/9`) por su patrón de enrutamiento (`/users/:id/orders/:orderId`) antes de registrar métricas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Operar Tienda Aurora con SLO** · Carpeta `~/labs/observabilidad/m2` · Archivo/entorno `prometheus.yml` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/observabilidad/m2` · Ejecución: `cd ~/obs-lab-m2/prom-basico`.

Escribe una función de normalización segura de rutas HTTP + cálculo de cardinalidad en Node.js y comprueba cómo protege contra URLs infinitas con IDs numéricos, UUIDs y rutas 404 de escáneres:

```bash
cd ~/obs-lab-m2/prom-basico
cat <<'EOF' > cardinalidad-guard.mjs
const KNOWN_ROUTES = [
  { regex: /^\/api\/pedidos\/[^/]+$/, template: '/api/pedidos/:id' },
  { regex: /^\/api\/usuarios\/[^/]+$/, template: '/api/usuarios/:id' },
  { regex: /^\/health$/, template: '/health' },
];

function normalizeRoute(rawUrl, statusCode) {
  if (statusCode === 404) return '/unmatched';
  const cleanPath = rawUrl.split('?')[0];
  for (const r of KNOWN_ROUTES) {
    if (r.regex.test(cleanPath)) return r.template;
  }
  return '/other';
}

const pruebas = [
  ['/api/pedidos/99182?promo=1', 200],
  ['/api/pedidos/10004', 200],
  ['/api/usuarios/f47ac10b-58cc-4372-a567-0e02b2c3d479', 200],
  ['/wp-admin/install.php', 404],
  ['/.env', 404],
];

const series = new Set();
for (const [url, status] of pruebas) {
  const route = normalizeRoute(url, status);
  series.add(`${route}|${status}`);
  console.log(`${url} (${status}) -> route="${route}"`);
}
console.log(`Series unicas tras 5 URLs distintas: ${series.size}`);
EOF

node cardinalidad-guard.mjs
```

> **Salida esperada:** Cinco URLs completamente diferentes (incluidos IDs dinámicos, query strings y dos rutas de bots 404) se colapsan limpiamente en únicamente **3 series acotadas** (`/api/pedidos/:id|200`, `/api/usuarios/:id|200`, `/unmatched|404`).

> **Trampa común:** Olvidar agrupar los `404` bajo `/unmatched`: aunque tu router normalice bien `/api/pedidos/:id`, cuando un escáner automático prueba 50.000 URLs falsas (`/backup.zip`, `/phpinfo.php`, `/test1`..`/test50000`) todas caen fuera del router con su `req.url` original si no las colapsas en `status === 404 -> '/unmatched'`.

> **Si algo falla:**
> - **Una métrica de tercera librería trae demasiados labels ruidosos:** Usa `metric_relabel_configs` en `prometheus.yml` con `action: labeldrop` para descartar etiquetas de alta cardinalidad en la ingestión antes de guardarlas en disco.

> **Dudas frecuentes:**
> - *Si necesito buscar qué ID de pedido exacto dio error 500, ¿dónde lo pongo si no puede ir en labels de Prometheus?* Ese dato de alta cardinalidad pertenece a los **Logs JSON** (Módulo 0/1) y a los **atributos de Spans en Trazas** (Módulo 4/5), nunca a las etiquetas de métricas.

#### Ejercicio verificable 3
Si instrumentas un Histograma HTTP de 10 buckets en un servicio con 5 réplicas, 2 métodos y guardas `req.url` sin normalizar en lugar de la plantilla de ruta cuando llegan 10.000 pedidos con distinto `id`, ¿aproximadamente cuántas series temporales nuevas creas solo por ese error?

**Respuesta esperada:** Aproximadamente 10.000 x 12 (buckets + sum + count) x réplicas (cientos de miles de series innecesarias)
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra tu aprendizaje de métricas Prometheus comprobando:
1. Tu API expone `/metrics` en formato OpenMetrics con `# HELP`, `# TYPE` y métricas en memoria sin consultas pesadas en el scrape.
2. Sabes elegir entre `Counter`, `Gauge` e `Histogram` (buckets acumulativos `le`) para permitir agregaciones entre múltiples réplicas.
3. Normalizas rutas dinámicas y peticiones `404` evitando explosiones de cardinalidad en TSDB.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *API instrumentada con /metrics (Counter + Histogram) siendo scrapeada por Prometheus local* en `~/labs/observabilidad/m2`. En el [Módulo 3: PromQL y Grafana](/curso/observabilidad/3) tomarás exactamente esta base para construir **PromQL práctico y tableros RED/USE en Grafana**.
