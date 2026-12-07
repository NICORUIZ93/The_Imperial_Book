# Módulo 2: Prometheus y PromQL paso a paso desde cero

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Prometheus y PromQL paso a paso desde cero**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Arquitectura pull de Prometheus y configuración prometheus.yml**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Prometheus y PromQL paso a paso desde cero**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Monitorear dice si algo está caído; **observar** permite explicar *por qué* ocurre un comportamiento inédito combinando los tres pilares: **métricas** (agregados numéricos y percentiles p95/p99), **logs estructurados** (eventos discretos con contexto JSON) y **trazas distribuidas** (recorrido completo de una petición). En este módulo aplicas exactamente ese principio al trabajar con **Prometheus y PromQL paso a paso desde cero**.

**Ficha conceptual (las 5 preguntas clave para Prometheus y PromQL paso a paso desde cero):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Prometheus y PromQL paso a paso desde cero** dentro de `observabilidad`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Prometheus y PromQL paso a paso desde cero** en proyectos de observabilidad. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `observabilidad`. |
| **Por qué se aplica aquí** | Porque dominar **Prometheus y PromQL paso a paso desde cero** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Prometheus y PromQL paso a paso desde cero**. |


### Tema 1: Arquitectura pull de Prometheus y configuración prometheus.yml · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir `prom/prometheus.yml` con `scrape_interval: 15s` y `rule_files`: Configuración real y limpia
- conocer la métrica automática `up` (`1` vivo, `0` caído): Detección inmediata de instancias caídas
- en kubernetes usar descubrimiento automático (`servicemonitor` / `kubernetes_sd_configs`): Cero listas estáticas de IPs

**Problema real:** Un servicio no aparece en Prometheus porque nadie configuró su target o su puerto de métricas.

**Modelo mental:** Prometheus consulta `/metrics` cada 15 segundos (`scrape_interval: 15s`); si un objetivo no responde, automáticamente marca `up == 0` para que sepas al instante que cayó.

#### Cómo funciona

```mermaid
flowchart LR
  Prom["Prometheus (scrape 15s)"] -->|"GET /metrics"| Svc["aurora-obs (:3000)"] --> TSDB["TSDB + métrica up=1/0"]
```

1. **Escribir `prom/prometheus.yml` con `scrape_interval: 15s` y `rule_files`:** Configuración real y limpia.
2. **Conocer la métrica automática `up` (`1` vivo, `0` caído):** Detección inmediata de instancias caídas.
3. **En Kubernetes usar descubrimiento automático (`ServiceMonitor` / `kubernetes_sd_configs`):** Cero listas estáticas de IPs.

#### Conceptos clave
- **Scraping (modelo pull):** Recolección periódica de métricas vía HTTP iniciada por Prometheus hacia cada objetivo configurado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/observabilidad/aurora-obs` y crea o actualiza `prom/prometheus.yml`:

```yaml
global:
  scrape_interval: 15s
  evaluation_interval: 15s
rule_files:
  - alertas-slo.yaml
scrape_configs:
  - job_name: aurora-obs
    static_configs:
      - targets: ["aurora-obs:3000"]
```

Ejecuta en tu terminal dentro de `~/labs/observabilidad/aurora-obs`:

```bash
test -f prom/prometheus.yml && echo "prometheus.yml listo"
```

Esta configuración carga además automáticamente tus reglas de alerta `alertas-slo.yaml`.

**Salida esperada:**
```text
prometheus.yml listo
```

> **Trampa común:** Fijar `scrape_interval: 1s` sin necesidad: multiplica por 15 el almacenamiento y la carga de red.

**Si algo falla:**
- **Validar config:** `promtool check config prom/prometheus.yml`.

#### Ejercicio verificable 1
¿Qué métrica automática genera Prometheus en cada scrape para indicar si un servicio respondió (`1`) o estuvo inalcanzable (`0`)?

**Respuesta esperada:** up

</details>

### Tema 2: Dominar PromQL: rate(), sum by(), ratios de error y clamp_min · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- calcular rps, % de errores 5xx y p95/p99 en `prom/red.promql`: Tus 3 consultas diarias de oro
- proteger denominadores con `clamp_min(..., 1e-9)` o evitar divisiones vacías: Gráficos limpios sin huecos
- elegir ventana de rango >= 4 × `scrape_interval` (`[1m]` o `[5m]`): Garantiza al menos 4 muestras por cálculo

**Problema real:** Dividir errores entre tráfico total devuelve `NaN` cuando no hay tráfico o falla al invertir `rate(sum(...))`.

**Modelo mental:** Aplica SIEMPRE `rate(counter[5m])` primero sobre cada serie individual y DESPUÉS agrupa con `sum by (ruta) (...)`.

#### Cómo funciona

```mermaid
flowchart LR
  Ser["Counter por pod"] -->|"1. rate([5m])"| R["Tasa/s por pod"] -->|"2. sum by (ruta)"| Tot["Total global por ruta"]
```

1. **Calcular RPS, % de errores 5xx y p95/p99 en `prom/red.promql`:** Tus 3 consultas diarias de oro.
2. **Proteger denominadores con `clamp_min(..., 1e-9)` o evitar divisiones vacías:** Gráficos limpios sin huecos.
3. **Elegir ventana de rango >= 4 × `scrape_interval` (`[1m]` o `[5m]`):** Garantiza al menos 4 muestras por cálculo.

#### Conceptos clave
- **Vector de rango (`[5m]`):** Subconjunto de muestras históricas de una serie en los últimos 5 minutos, requerido por `rate()` e `increase()`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/observabilidad/aurora-obs` y crea o actualiza `prom/red.promql`:

```text
# RPS por ruta:
sum by (ruta) (rate(aurora_http_requests_total[5m]))
# Tasa de errores 5xx (%):
100 * sum(rate(aurora_http_requests_total{status=~"5.."}[5m])) / clamp_min(sum(rate(aurora_http_requests_total[5m])), 1e-9)
# Latencia p95 global:
histogram_quantile(0.95, sum by (le) (rate(aurora_http_duration_seconds_bucket[5m])))
```

Ejecuta en tu terminal dentro de `~/labs/observabilidad/aurora-obs`:

```bash
test -f prom/red.promql && echo "Consultas PromQL RED listas"
```

Estas 3 expresiones funcionan igual en Prometheus, Grafana, Thanos, Mimir y VictoriaMetrics.

**Salida esperada:**
```text
Consultas PromQL RED listas
```

> **Trampa común:** Usar `rate(sum(metrica)[5m])` en vez de `sum(rate(metrica[5m]))`: cuando un Pod reinicia su contador a 0, `sum` primero corrompe el cálculo de `rate`.

**Si algo falla:**
- **Calcular volumen total en 24h:** `sum(increase(aurora_pedidos_total[24h]))`.

#### Ejercicio verificable 2
¿Por qué en PromQL debes escribir `sum(rate(metrica[5m]))` y NUNCA `rate(sum(metrica)[5m])`?

**Respuesta esperada:** Porque rate() compensa reinicios de contador únicamente sobre cada serie individual antes de sumar entre instancias

</details>

### Tema 3: Recording Rules y almacenamiento a largo plazo (Thanos / Mimir / VictoriaMetrics) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- nombrar recording rules con convención `nivel:metrica:operacion`: Estándar oficial de Prometheus
- precalcular ratios de error y p95 consultados por múltiples alertas y dashboards: Baja drásticamente la CPU de Prometheus
- documentar estrategia de retención: Equilibrio entre visibilidad histórica y coste

**Problema real:** Un dashboard que consulta 90 días de histogramas tarda 40 segundos y tumba Prometheus.

**Modelo mental:** Las **Recording Rules** precalculan tu `job:aurora_error_ratio:rate5m` cada 15 s (rápido), y soluciones como **Grafana Mimir**, **Thanos** o **VictoriaMetrics** guardan métricas a largo plazo en S3/GCS.

#### Cómo funciona

```mermaid
flowchart LR
  P["Prometheus"] -->|"Recording Rules + Remote Write"| LT["Mimir / Thanos / VictoriaMetrics (1 año)"]
```

1. **Nombrar recording rules con convención `nivel:metrica:operacion`:** Estándar oficial de Prometheus.
2. **Precalcular ratios de error y p95 consultados por múltiples alertas y dashboards:** Baja drásticamente la CPU de Prometheus.
3. **Documentar estrategia de retención:** Equilibrio entre visibilidad histórica y coste.

#### Conceptos clave
- **Recording Rule:** Expresión PromQL evaluada periódicamente por Prometheus cuyo resultado se guarda como una serie temporal precalculada nueva.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/observabilidad/aurora-obs` y crea o actualiza `prom/recording-rules.yaml`:

```yaml
groups:
  - name: aurora-recording
    rules:
      - record: job:aurora_http_requests:rate5m
        expr: sum by (ruta) (rate(aurora_http_requests_total[5m]))
```

Ejecuta en tu terminal dentro de `~/labs/observabilidad/aurora-obs`:

```bash
test -f prom/recording-rules.yaml && echo "Recording rule lista"
```

Los dashboards ahora leen `job:aurora_http_requests:rate5m` en milisegundos sin recalcular todo.

**Salida esperada:**
```text
Recording rule lista
```

**Trampa común:** Crear 100 recording rules que nadie consulta, duplicando el uso de memoria TSDB.

**Si algo falla:**
- **Nota:** Usa recording rules solo cuando una expresión pesada se consulta frecuentemente en varios paneles o alertas.

#### Ejercicio verificable 3
¿Qué problema de rendimiento resuelven las *Recording Rules* en Prometheus?

**Respuesta esperada:** Precalculan periódicamente consultas PromQL costosas para que dashboards y alertas las lean al instante sin recalcularlas en cada carga

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Arquitectura pull de Prometheus y configuración prometheus.yml**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Prometheus y PromQL paso a paso desde cero** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Se configuran alertas por cada pico momentáneo de CPU al 80% en lugar de alertar sobre síntomas de usuario (tasa de error 5xx y latencia SLO).

#### Procedimiento recomendado antes de programar (Prometheus y PromQL paso a paso desde cero)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Prometheus y PromQL paso a paso desde cero** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Prometheus y PromQL paso a paso desde cero** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La observabilidad correlaciona métricas (series temporales agregadas para SLIs/SLOs), logs estructurados (JSON con `trace_id`) y trazas distribuidas para localizar cuellos de botella en microservicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica que la métrica o traza aparezca etiquetada correctamente sin explosión de cardinalidad.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Prometheus y PromQL paso a paso desde cero** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Prometheus y PromQL paso a paso desde cero** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La observabilidad correlaciona métricas (series temporales agregadas para SLIs/SLOs), logs estructurados (JSON con `trace_id`) y trazas distribuidas para localizar cuellos de botella en microservicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica que la métrica o traza aparezca etiquetada correctamente sin explosión de cardinalidad.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Prometheus y PromQL paso a paso desde cero** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Prometheus y PromQL paso a paso desde cero** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La observabilidad correlaciona métricas (series temporales agregadas para SLIs/SLOs), logs estructurados (JSON con `trace_id`) y trazas distribuidas para localizar cuellos de botella en microservicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica que la métrica o traza aparezca etiquetada correctamente sin explosión de cardinalidad.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 1](/curso/observabilidad/1) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 3](/curso/observabilidad/3).
