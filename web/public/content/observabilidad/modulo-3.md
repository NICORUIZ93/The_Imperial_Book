# Módulo 3: PromQL práctico y tableros RED/USE en Grafana

> **Tu punto de partida real:** Ya recoges series temporales en Prometheus (`Counter`, `Gauge`, `Histogram`). Ahora necesitas transformar esos millones de números crudos en respuestas claras durante una caída o una revisión semanal. Aquí dominas **PromQL** (`rate`, `irate`, `increase`, agregaciones `sum by (...)`), calculas percentiles reales sin errores matemáticos usando **`histogram_quantile` + `sum by (le)`**, y diseñas tableros profesionales con los métodos **RED** y **USE**.

> **De dónde venimos:** En el [Módulo 2: Métricas Prometheus](/curso/observabilidad/2) cerraste *API instrumentada con /metrics (Counter + Histogram) siendo scrapeada por Prometheus local*. Ahora abres `~/labs/observabilidad/m3` dentro del proyecto **Operar Tienda Aurora con SLO** para dar el siguiente paso lógico: **PromQL práctico y tableros RED/USE en Grafana**.

## Aprende construyendo

### Tema 1: Consultas PromQL esenciales: `rate`, `irate`, `increase` y agregaciones · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir qué selecciona un **vector instantáneo** (`http_requests_total`) frente a un **vector de rango** (`http_requests_total[5m]`);
- elegir entre **`rate()`** (tasa media por segundo estable en ventanas amplias), **`irate()`** (tasa instantánea entre los últimos dos puntos) e **`increase()`** (incremento total en la ventana);
- aplicar agregadores con `sum by (label)` o `sum without (pod)` respetando el orden correcto (`sum(rate(...))`, **nunca** `rate(sum(...))`).

> **Antes de seguir:** Consultar el valor crudo de un `Counter` (`http_requests_total`) solo te dice un acumulado desde que arrancó el contenedor; lo que importa operativamente es **cuántas peticiones por segundo** llegan ahora mismo o cuántos errores hubo en los últimos 5 minutos.

> **Problema real:** Un ingeniero escribe `rate(sum(http_requests_total)[5m])` para ver el tráfico total de su servicio, pero Prometheus rechaza la sintaxis (o peor, intenta calcular primero el `sum` y pierde la capacidad de corregir *counter resets* cuando una de las 4 réplicas se reinicia a `0`).

> **Modelo mental:** La regla de oro en PromQL sobre `Counter` es **siempre aplicar `rate()` primero a cada serie individual y agregar `sum by (...)` después por fuera**:
> - **`rate(métrica[5m])`** toma cada réplica individual, corrige automáticamente si alguna se reinició a cero en esos 5 minutos y calcula su ritmo medio por segundo.
> - **`sum by (status) (rate(http_requests_total[5m]))`** suma luego los ritmos por segundo de todas las réplicas agrupados por `status`.
> - Usa **`rate()`** en tableros y alertas (suave y sin perder picos dentro de la ventana); reserva **`irate()`** solo para gráficos de zoom muy fino donde miras únicamente los dos últimos scrapes.

#### Cómo funciona

```mermaid
flowchart LR
  Raw["Counter por réplica: pod-1, pod-2 [5m]"] -->|"1. Primero rate() (maneja resets a 0)"| R["Tasa req/s limpia por cada pod"]
  R -->|"2. Después sum by (service, status)"| Agg["Total req/s agregado del servicio"]
```

1. **Tamaño de ventana en `[5m]`:** Regla práctica: usa una ventana de al menos **`4 × scrape_interval`** (si raspas cada `15s`, mínimo `[1m]`, ideal `[5m]` para gráficas estables y alertas) para tolerar un scrape perdido sin huecos.
2. **`by` vs `without`:** `sum by (route)` conserva únicamente `route`; `sum without (instance, pod)` conserva todas las demás etiquetas salvo la identidad efímera del contenedor.
3. **Tasa de error porcentual en 1 línea:** `sum(rate(http_requests_total{status=~"5.."}[5m])) / sum(rate(http_requests_total[5m])) * 100`.

#### Glosario del tema
- **Vector de rango (`[5m]`):** Expresión PromQL que selecciona todos los puntos almacenados durante una ventana de tiempo hacia atrás para pasárselos a funciones como `rate()`, `increase()` o `avg_over_time()`.
- **`rate()` vs `increase()`:** `rate()` devuelve el incremento promedio **por segundo** dentro de la ventana, mientras `increase()` devuelve el **total acumulado** en toda la ventana (matemáticamente equivalente a `rate * segundos_ventana`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Operar Tienda Aurora con SLO** · Carpeta `~/labs/observabilidad/m3` · Archivo/entorno terminal en `~/labs/observabilidad/m3` · Estado previo: arrancas limpio en `~/labs/observabilidad/m3` tras completar la preparación inicial del capítulo · Ejecución: `mkdir -p ~/obs-lab-m3 && cd ~/obs-lab-m3`.

Verifica las expresiones PromQL estándar creando un archivo de reglas y consultas validadas (o ejecutando contra una instancia Prometheus local con Docker en `127.0.0.1:9090`):

```bash
mkdir -p ~/obs-lab-m3 && cd ~/obs-lab-m3
cat <<'EOF' > consultas-red.promql
# 1. Tasa total de peticiones por segundo por ruta (ultimos 5m)
sum by (route) (rate(http_requests_total[5m]))

# 2. Porcentaje de errores 5xx sobre el total de trafico
(
  sum(rate(http_requests_total{status=~"5.."}[5m]))
  /
  sum(rate(http_requests_total[5m]))
) * 100

# 3. Total absoluto de errores en la ultima hora (util para reportes)
sum(increase(http_requests_total{status=~"5.."}[1h]))
EOF

# Si tienes promtool (o usando imagen oficial de Prometheus), valida sintaxis PromQL si lo deseas con reglas:
cat <<'EOF' > recording-rules.yml
groups:
  - name: red_metrics
    rules:
      - record: job:http_requests:rate5m
        expr: sum by (job, status) (rate(http_requests_total[5m]))
EOF

docker run --rm --entrypoint promtool -v "$PWD":/work -w /work prom/prometheus:v2.55.0 check rules recording-rules.yml
```

> **Salida esperada:** `promtool check rules` imprime `Checking recording-rules.yml SUCCESS: 1 rules found`, confirmando sintaxis PromQL 100 % válida y lista para evaluación periódica (*Recording Rules*).

> **Trampa común:** Usar `irate()` dentro de una regla de alerta pensando que detecta picos más rápido: `irate()` mira únicamente los **dos últimos scrapes** e ignora todo lo que pasó hace un minuto; si tu alerta evalúa cada 1 minuto con `scrape_interval: 15s`, `irate([5m])` solo lee 30 segundos y puede perderse el pico por completo o provocar falsos disparos erráticos. Usa `rate()` en alertas.

> **Si algo falla:**
> - **`rate()` devuelve `No data` al probar una métrica nueva recién arrancada:** Para calcular una tasa de crecimiento, `rate()` necesita al menos **2 muestras** dentro de la ventana `[5m]`. Espera `2 × scrape_interval` tras arrancar el servicio.

> **Dudas frecuentes:**
> - *¿Para qué sirven las `Recording Rules` como `job:http_requests:rate5m` arriba?* Precalculan consultas PromQL pesadas cada 15–30 segundos y las guardan como una serie nueva ligera, haciendo que dashboards de Grafana carguen al instante incluso consultando 30 días atrás.

#### Ejercicio verificable 1
¿Por qué es obligatorio escribir `sum(rate(http_requests_total[5m]))` y jamás `rate(sum(http_requests_total)[5m])` en PromQL?

**Respuesta esperada:** Porque rate() debe aplicarse primero a cada serie individual de cada instancia para detectar y corregir reinicios a cero (counter resets), y solo después se suman las tasas con sum()
</details>

### Tema 2: Percentiles reales con `histogram_quantile` y `sum by (le)` · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- calcular percentiles exactos (`p50`, `p95`, `p99`) en PromQL combinando **`histogram_quantile`**, **`rate()`** y **`sum by (le)`**;
- demostrar por qué promediar valores `p99` entre servidores es un error matemático grave;
- interpretar los resultados cuando las observaciones superan el último bucket definido antes de `+Inf`.

> **Antes de seguir:** El promedio de latencia engaña: si 99 peticiones responden en `10 ms` y 1 petición tarda `10.000 ms` (10 segundos), la media es `~110 ms` ("todo genial"), pero tu usuario afectado sufrió 10 segundos de bloqueo. Para medir experiencia real de usuario usamos **percentiles (`p95`, `p99`)**.

> **Problema real:** Un equipo expone una métrica `Summary` con su `p99` precalculado por cada réplica, y en Grafana escriben `avg(latencia_p99)` sobre 10 Pods. Un Pod que recibió solo 2 peticiones lentas de admin marca `p99 = 4s`, otro con 10.000 peticiones rápidas marca `p99 = 50ms`, y la media `avg()` da `445 ms` — un número completamente inventado que no refleja la distribución real del tráfico.

> **Modelo mental:** Para calcular el `p99` global real de todo tu clúster, primero debes **juntar las cajas acumulativas `le` de todas las réplicas en un único gran histograma**:
> 1. Calculas `rate(http_request_duration_seconds_bucket[5m])` (cuántas peticiones por segundo cayeron en cada caja `le` en cada Pod).
> 2. Sumas las cajas homónimas de todos los Pods manteniendo obligatoriamente **`le`** en la agrupación: **`sum by (le) (...)`** (o `sum by (le, route)` si desglosas por ruta).
> 3. Solo entonces llamas a **`histogram_quantile(0.99, ...)`** sobre ese histograma unificado.

#### Cómo funciona

```mermaid
flowchart LR
  B["http_request_duration_seconds_bucket[5m]"] -->|"1. rate()"| RB["Ritmo por caja le y pod"]
  RB -->|"2. sum by (le)"| Sum["Histograma único del clúster (conserva le!)"]
  Sum -->|"3. histogram_quantile(0.99, ...)"| P99["Percentil 99 global matemáticamente válido"]
```

1. **Conservar `le` es obligatorio:** Si escribes `sum(rate(..._bucket[5m]))` sin `by (le)`, destruyes la etiqueta `le` de las cajas y `histogram_quantile` devuelve error o vacío.
2. **Media real usando `_sum / _count`:** Cuando sí necesites la media aritmética exacta de latencia en los últimos 5 minutos, usa `sum(rate(..._sum[5m])) / sum(rate(..._count[5m]))`.
3. **Resolución de buckets:** `histogram_quantile` interpola linealmente dentro del bucket ganador; si tu `p99` cae en `le="1.0"` y el bucket anterior era `le="0.5"`, el resultado estimado estará entre `0.5s` y `1.0s`.

#### Glosario del tema
- **`histogram_quantile(φ, ...)`:** Función de PromQL que estima el cuantil `φ` (ej. `0.95` para `p95`, `0.99` para `p99`) a partir de los buckets acumulativos (`le`) de un Histograma.
- **`sum by (le)`:** Agregación obligatoria antes de llamar a `histogram_quantile` que combina las observaciones de todas las réplicas conservando la etiqueta límite `le` de cada bucket.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Operar Tienda Aurora con SLO** · Carpeta `~/labs/observabilidad/m3` · Archivo/entorno terminal en `~/labs/observabilidad/m3` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/observabilidad/m3` · Ejecución: `cd ~/obs-lab-m3`.

Valida con `promtool` las tres consultas esenciales de latencia (`p95` global, `p99` por ruta y media real `_sum/_count`) y comprueba que ninguna omite `le`:

```bash
cd ~/obs-lab-m3
cat <<'EOF' > latency-rules.yml
groups:
  - name: latency_slo_rules
    rules:
      - record: route:http_duration_seconds:p95_5m
        expr: |
          histogram_quantile(
            0.95,
            sum by (le, route) (rate(http_request_duration_seconds_bucket[5m]))
          )
      - record: service:http_duration_seconds:p99_5m
        expr: |
          histogram_quantile(
            0.99,
            sum by (le) (rate(http_request_duration_seconds_bucket[5m]))
          )
      - record: service:http_duration_seconds:avg_5m
        expr: |
          sum(rate(http_request_duration_seconds_sum[5m]))
          /
          sum(rate(http_request_duration_seconds_count[5m]))
EOF

docker run --rm --entrypoint promtool -v "$PWD":/work -w /work prom/prometheus:v2.55.0 check rules latency-rules.yml
```

> **Salida esperada:** `promtool` valida las tres reglas (`SUCCESS: 3 rules found`), confirmando `sum by (le, route)` para desglose por endpoint y `sum by (le)` para el agregado global del servicio.

> **Trampa común:** En Grafana olvidarte de activar o calcular `rate(...[5m])` (o `[$__rate_interval]`) dentro de `histogram_quantile` y pasar directamente `sum by (le) (http_request_duration_seconds_bucket)`: te mostrará el percentil acumulado desde el origen de los tiempos desde que arrancó el servidor en lugar de la latencia de los últimos 5 minutos, ocultando por completo un pico de lentitud actual!

> **Si algo falla:**
> - **`histogram_quantile` devuelve `NaN` cuando no hubo peticiones en los últimos 5 minutos:** Es normal cuando `_count` en esa ventana es `0` (`0 / 0 = NaN`); en Grafana configura *No value -> 0* o filtra en alertas con `and sum(rate(..._count[5m])) > 0`.

> **Dudas frecuentes:**
> - *¿Qué significa `$__rate_interval` en Grafana?* Es una variable automática de Grafana que ajusta la ventana al menos a 4 veces el `scrape_interval` o el paso de resolución del gráfico, evitando huecos al hacer zoom desde 15 minutos hasta 30 días.

#### Ejercicio verificable 2
En la consulta `histogram_quantile(0.99, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))`, ¿qué ocurre si eliminas `by (le)` dejando únicamente `sum(...)`?

**Respuesta esperada:** Se pierde la etiqueta le de los buckets acumulativos y histogram_quantile no puede calcular el percentil
</details>

### Tema 3: Métodos RED y USE para diseñar tableros accionables en Grafana · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- estructurar cualquier tablero de servicio orientado a peticiones usando el **Método RED** (*Rate, Errors, Duration*);
- estructurar cualquier tablero de infraestructura/recursos usando el **Método USE** (*Utilization, Saturation, Errors*);
- evitar el antipatrón de "tableros museo" con 40 gráficas aleatorias que nadie sabe leer bajo estrés a las 3 AM.

> **Antes de seguir:** Tener 60 gráficas de colores en Grafana sin jerarquía visual empeora los incidentes porque durante una caída necesitas saber **en menos de 10 segundos** si el problema está en las peticiones de tu servicio o en la saturación de un disco o CPU.

> **Problema real:** Un equipo crea un tablero con 35 paneles desordenados (bytes de tarjetas de red virtuales, interrupciones de teclado, hilos del kernel). Cuando los clientes reportan lentitud en el checkout, el ingeniero de guardia tarda 20 minutos bajando por el tablero intentando encontrar si están cayendo respuestas `5xx` o si se llenó el pool de conexiones.

> **Modelo mental:** Dos acrónimos sencillos dividen el mundo entero en dos capas limpias:
> - **Método RED (para Servicios / Microservicios — qué sienten tus clientes):**
>   1. **R — Rate:** Peticiones por segundo.
>   2. **E — Errors:** Peticiones fallidas por segundo / porcentaje de errores (`5xx`).
>   3. **D — Duration:** Distribución de latencia (`p50`, `p95`, `p99`).
> - **Método USE (para Recursos / Infraestructura — CPU, RAM, Disco, Colas, Pools DB):**
>   1. **U — Utilization:** % del tiempo o capacidad ocupada (ej. 80 % CPU).
>   2. **S — Saturation:** Trabajo extra en cola esperando turno (load average, conexiones esperando en el pool DB, CPU throttling).
>   3. **E — Errors:** Errores de hardware/kernel (`OOMKilled`, paquetes descartados, errores de disco).

#### Cómo funciona

```mermaid
flowchart LR
  RED["Tablero Servicio (RED): Rate + Errors + Duration"] -->|"¿Servicio lento (Duration sube)?"| USE["Tablero Recurso (USE): Utilization + Saturation + Errors"]
  USE -->|"Saturation alta (Pool DB o CPU throttled)"| Root["Causa raíz ubicada en < 2 min"]
```

1. **Jerarquía visual de arriba abajo:** Arriba del todo pon una única fila resumen **RED** (Rate, Error %, p95/p99) que te diga al instante *"¿estamos rompiendo?"*; debajo pon dependencias downstream y recursos **USE** para diagnosticar *"¿por qué?"*.
2. **Consistencia en ejes y unidades:** Configura unidades explícitas en Grafana (`req/s`, `percent (0-100)`, `seconds`) y fija el eje Y empezando siempre en `0` para no exagerar visualmente variaciones mínimas.
3. **Tableros como código (Provisioning JSON):** Versiona el JSON de tus tableros esenciales en Git dentro de `/etc/grafana/provisioning/dashboards/` para que el entorno completo renazca idéntico tras cualquier recreación.

#### Glosario del tema
- **Método RED:** Marco de diseño de observabilidad para servicios orientados a peticiones basado en tres señales clave: **Rate** (tasa), **Errors** (errores) y **Duration** (duración/latencia).
- **Método USE:** Marco creado por Brendan Gregg para analizar cuellos de botella en recursos de sistema mediante **Utilization** (uso), **Saturation** (cola/espera) y **Errors** (fallos).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Operar Tienda Aurora con SLO** · Carpeta `~/labs/observabilidad/m3` · Archivo/entorno `red-dashboard.json` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/observabilidad/m3` · Ejecución: `cd ~/obs-lab-m3`.

Define un tablero Grafana RED mínimo versionado como JSON provisionable (`red-dashboard.json`) y valida las tres consultas clave (Rate, Error Rate % y Duration p95):

```bash
cd ~/obs-lab-m3
cat <<'EOF' > red-dashboard.json
{
  "title": "Servicio API - Metodo RED",
  "uid": "api-red-v1",
  "schemaVersion": 39,
  "panels": [
    {
      "id": 1,
      "type": "timeseries",
      "title": "1. Rate (req/s)",
      "targets": [{ "expr": "sum(rate(http_requests_total[5m]))" }]
    },
    {
      "id": 2,
      "type": "timeseries",
      "title": "2. Errors (% 5xx)",
      "targets": [{ "expr": "(sum(rate(http_requests_total{status=~\"5..\"}[5m])) / sum(rate(http_requests_total[5m]))) * 100" }]
    },
    {
      "id": 3,
      "type": "timeseries",
      "title": "3. Duration (p95 segundos)",
      "targets": [{ "expr": "histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))" }]
    }
  ]
}
EOF

jq '{title, panel_titles: [.panels[].title], queries: [.panels[].targets[0].expr]}' red-dashboard.json
```

> **Salida esperada:** `jq` valida la estructura JSON limpia mostrando exactamente los tres paneles del método RED (`Rate`, `Errors`, `Duration`) con consultas PromQL correctas listas para montarse en `/etc/grafana/provisioning/dashboards/`.

> **Trampa común:** Mirar únicamente **Utilization** en el método USE (por ejemplo `"CPU al 60 %, vamos sobrados"`) olvidando **Saturation**: un pool de conexiones PostgreSQL con tope de `10` conexiones puede estar al `100 %` con `40` peticiones haciendo cola bloqueadas esperando conexión aunque la CPU del nodo de la API marque solo un `15 %` de uso!

> **Si algo falla:**
> - **Un panel de Grafana en producción tarda 30 segundos en cargar al abrir una ventana de 7 días:** El rango supera demasiados puntos crudos; sustituye `http_requests_total[5m]` por `[$__rate_interval]` o apunta el panel a tu Recording Rule `job:http_requests:rate5m`.

> **Dudas frecuentes:**
> - *¿Existe también el concepto de las "Four Golden Signals" de Google SRE?* Sí: **Latency, Traffic, Errors y Saturation**. Como ves, RED + USE cubre exactamente esas cuatro señales de extremo a extremo.

#### Ejercicio verificable 3
Cuando sospechas que tu aplicación está lenta pero su CPU marca apenas un `20 %`, ¿qué dimensión del método **USE** revela si hay peticiones o hilos haciendo cola esperando un límite como el pool de conexiones de la base de datos o CPU throttling?

**Respuesta esperada:** Saturation (saturación)
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra el módulo verificando tus competencias en PromQL y diseño visual:
1. Validaste con `promtool check rules` las reglas `rate`, `increase` y `histogram_quantile` usando `sum by (le)`.
2. Entiendes por qué primero se calcula `rate()` y después se suma (`sum by (...)`).
3. Tienes listo el esquema JSON `red-dashboard.json` aplicando Rate, Errors y Duration y sabes cuándo bajar a paneles USE.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Tablero Grafana RED/USE con consultas PromQL correctas de tasa, error y percentiles p95/p99* en `~/labs/observabilidad/m3`. En el [Módulo 4: OpenTelemetry y trazas](/curso/observabilidad/4) tomarás exactamente esta base para construir **Trazabilidad distribuida con OpenTelemetry y contexto W3C**.
