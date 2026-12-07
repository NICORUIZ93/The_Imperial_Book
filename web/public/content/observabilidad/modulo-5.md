# Módulo 5: OpenTelemetry SDK y Collector: arquitectura neutral de vendedor

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **OpenTelemetry SDK y Collector: arquitectura neutral de vendedor**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Auto-instrumentación vs instrumentación manual con OpenTelemetry SDK**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **OpenTelemetry SDK y Collector: arquitectura neutral de vendedor**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Monitorear dice si algo está caído; **observar** permite explicar *por qué* ocurre un comportamiento inédito combinando los tres pilares: **métricas** (agregados numéricos y percentiles p95/p99), **logs estructurados** (eventos discretos con contexto JSON) y **trazas distribuidas** (recorrido completo de una petición). En este módulo aplicas exactamente ese principio al trabajar con **OpenTelemetry SDK y Collector: arquitectura neutral de vendedor**.

**Ficha conceptual (las 5 preguntas clave para OpenTelemetry SDK y Collector: arquitectura neutral de vendedor):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **OpenTelemetry SDK y Collector: arquitectura neutral de vendedor** dentro de `observabilidad`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **OpenTelemetry SDK y Collector: arquitectura neutral de vendedor** en proyectos de observabilidad. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `observabilidad`. |
| **Por qué se aplica aquí** | Porque dominar **OpenTelemetry SDK y Collector: arquitectura neutral de vendedor** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **OpenTelemetry SDK y Collector: arquitectura neutral de vendedor**. |


### Tema 1: Auto-instrumentación vs instrumentación manual con OpenTelemetry SDK · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- inicializar el sdk otel antes que el resto de módulos de la aplicación: Obligatorio en Node y agentes Java (`-javaagent:opentelemetry-javaagent.jar`)
- usar el protocolo estándar otlp (`grpc :4317` o `http :4318`): Neutral de proveedor
- añadir solo spans manuales de alto valor de negocio: Código limpio y trazas útiles

**Problema real:** Escribir spans manuales alrededor de cada consulta HTTP y SQL llena el código de ruido técnico.

**Modelo mental:** Auto-instrumentación cubre la fontanería (red, BD, frameworks) y tus spans manuales añaden contexto de negocio (`aurora.checkout`, `aurora.cupon_aplicado`).

#### Cómo funciona

```mermaid
flowchart LR
  Auto["Auto-instrumentación (HTTP/SQL/Kafka)"] --> OTLP["OTLP"]
  Man["Spans manuales (reglas de negocio)"] --> OTLP
```

1. **Inicializar el SDK OTel antes que el resto de módulos de la aplicación:** Obligatorio en Node y agentes Java (`-javaagent:opentelemetry-javaagent.jar`).
2. **Usar el protocolo estándar OTLP (`gRPC :4317` o `HTTP :4318`):** Neutral de proveedor.
3. **Añadir solo spans manuales de alto valor de negocio:** Código limpio y trazas útiles.

#### Conceptos clave
- **Auto-instrumentación:** Captura automática de trazas y métricas de librerías estándar (HTTP, SQL, Redis) mediante hooks o agentes Java/Node sin modificar lógica de negocio.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/observabilidad/aurora-obs` y crea o actualiza `docs/otel-sdk-guia.md`:

```markdown
# Arranque rápido de OpenTelemetry SDK
- **Java / Spring Boot:** `-javaagent:opentelemetry-javaagent.jar` + `OTEL_EXPORTER_OTLP_ENDPOINT=http://otel-collector:4318`.
- **Node.js:** `node --import ./instrumentation.mjs server.mjs` con `@opentelemetry/sdk-node`.
```

Ejecuta en tu terminal dentro de `~/labs/observabilidad/aurora-obs`:

```bash
test -f docs/otel-sdk-guia.md && echo "Guia OTel SDK lista"
```

Cambiar mañana de Jaeger a Grafana Tempo o Datadog solo cambia 3 líneas del Collector sin recompilar tus apps.

**Salida esperada:**
```text
Guia OTel SDK lista
```

> **Trampa común:** Cargar Express o `http` antes que `@opentelemetry/sdk-node`: las rutas HTTP quedan sin instrumentar.

**Si algo falla:**
- **Variables estándar universales:** `OTEL_SERVICE_NAME`, `OTEL_EXPORTER_OTLP_ENDPOINT`, `OTEL_RESOURCE_ATTRIBUTES`.

#### Ejercicio verificable 1
¿Qué ventaja estratégica ofrece instrumentar tus servicios con OpenTelemetry + OTLP en lugar de usar el SDK propietario de un solo proveedor SaaS?

**Respuesta esperada:** Elimina el vendor lock-in: puedes cambiar o combinar backends (Grafana, Jaeger, Datadog, Honeycomb) modificando solo el Collector sin tocar el código de tus apps

</details>

### Tema 2: Arquitectura del OpenTelemetry Collector (Receivers -> Processors -> Exporters) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- poner siempre `memory_limiter` como primer procesador y `batch` al final: Orden oficial recomendado para estabilidad
- elegir despliegue como agent (daemonset por nodo) + gateway (clúster central para tail sampling): Arquitectura estándar escalable
- escribir `otel/collector-config.yaml` validado en tu carpeta viva: Configuración real lista para Docker/K8s

**Problema real:** Enviar telemetría directo desde 50 microservicios a 3 SaaS distintos duplica claves, reintentos y consumo de memoria en cada servicio.

**Modelo mental:** El Collector es una central postal de telemetría con 3 etapas claras: **Receivers** (recibe OTLP), **Processors** (`memory_limiter` -> `transform/redact` -> `batch`) y **Exporters** (envía a Tempo, Prometheus, Loki).

#### Cómo funciona

```mermaid
flowchart LR
  Rec["Receivers (OTLP :4317/:4318)"] --> P1["memory_limiter"] --> P2["batch"] --> Exp["Exporters (Tempo/Prom/Loki)"]
```

1. **Poner SIEMPRE `memory_limiter` como primer procesador y `batch` al final:** Orden oficial recomendado para estabilidad.
2. **Elegir despliegue como Agent (DaemonSet por nodo) + Gateway (clúster central para Tail Sampling):** Arquitectura estándar escalable.
3. **Escribir `otel/collector-config.yaml` validado en tu carpeta viva:** Configuración real lista para Docker/K8s.

#### Conceptos clave
- **Pipeline del Collector:** Cadena `receivers -> processors -> exporters` definida independientemente para `traces`, `metrics` y `logs`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/observabilidad/aurora-obs` y crea o actualiza `otel/collector-config.yaml`:

```yaml
receivers:
  otlp:
    protocols:
      grpc: { endpoint: 0.0.0.0:4317 }
      http: { endpoint: 0.0.0.0:4318 }
processors:
  memory_limiter:
    check_interval: 1s
    limit_mib: 512
    spike_limit_mib: 128
  batch:
    timeout: 2s
    send_batch_size: 1024
exporters:
  debug: {}
service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [memory_limiter, batch]
      exporters: [debug]
```

Ejecuta en tu terminal dentro de `~/labs/observabilidad/aurora-obs`:

```bash
test -f otel/collector-config.yaml && echo "OTel Collector configurado"
```

Configuración limpia y segura lista para conectar a cualquier exporter OTLP real.

**Salida esperada:**
```text
OTel Collector configurado
```

> **Trampa común:** Olvidar `memory_limiter` en el Collector: si cae Temporalmente el backend destino, las colas en memoria crecen hasta matar el Collector con OOM.

**Si algo falla:**
- **Nota:** Añade `sending_queue` y `retry_on_failure` en exporters de producción para resistir micro-cortes de red.

#### Ejercicio verificable 2
¿Por qué `memory_limiter` debe colocarse siempre como el primer procesador en un pipeline del OpenTelemetry Collector?

**Respuesta esperada:** Para frenar la ingesta ante picos o caídas del destino y evitar que el Collector muera por falta de memoria (OOM)

</details>

### Tema 3: Tail Sampling y filtrado en el Collector para controlar costes · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- configurar políticas combinadas (`status_code: error`, `latency > 500ms`, `probabilistic: 5%`): Cero incidentes perdidos, 85 % menos coste
- asegurar que todos los spans de un mismo `traceid` lleguen al mismo collector gateway (`loadbalancing` exporter): Requisito esencial cuando hay >1 réplica de Gateway
- medir volumen de ingesta diario en gb/día: Control FinOps continuo

**Problema real:** Aplicar muestreo aleatorio del 1 % en el cliente (*Head Sampling*) tira a la basura el 99 % de los incidentes poco frecuentes.

**Modelo mental:** **Tail Sampling** en la capa Gateway del Collector retiene el **100 % de errores**, el **100 % de trazas >500 ms** y solo el **5 %** de peticiones normales rápidas.

#### Cómo funciona

```mermaid
flowchart LR
  All["100% Trazas"] --> TS{"tail_sampling"}
  TS -->|"status=ERROR o >500ms"| K100["Guardar 100%"]
  TS -->|"OK rápido"| K5["Guardar 5%"]
```

1. **Configurar políticas combinadas (`status_code: ERROR`, `latency > 500ms`, `probabilistic: 5%`):** Cero incidentes perdidos, 85 % menos coste.
2. **Asegurar que todos los spans de un mismo `traceId` lleguen al mismo Collector Gateway (`loadbalancing` exporter):** Requisito esencial cuando hay >1 réplica de Gateway.
3. **Medir volumen de ingesta diario en GB/día:** Control FinOps continuo.

#### Conceptos clave
- **Tail Sampling:** Decisión de muestreo tomada al finalizar la traza completa conociendo si falló o fue lenta.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/observabilidad/aurora-obs` y crea o actualiza `docs/tail-sampling.md`:

```markdown
# Políticas de Tail Sampling recomendadas
1. `status_code = ERROR` -> 100 %.
2. `latency >= 500ms` -> 100 %.
3. Tráfico normal sano -> 5 % probabilístico.
```

Ejecuta en tu terminal dentro de `~/labs/observabilidad/aurora-obs`:

```bash
test -f docs/tail-sampling.md && echo "Politicas tail sampling listas"
```

Esta combinación ofrece máxima utilidad diagnóstica con una fracción del coste.

**Salida esperada:**
```text
Politicas tail sampling listas
```

**Trampa común:** Desplegar 3 réplicas del Collector con `tail_sampling` detrás de un balanceador round-robin normal: los spans del mismo `traceId` caen en réplicas distintas y las trazas quedan partidas.

**Si algo falla:**
- **Solución:** Usa una capa ligera de Agents con `loadbalancing` exporter por `traceID` enviando hacia los Gateways de Tail Sampling.

#### Ejercicio verificable 3
¿Qué problema ocurre si pones múltiples réplicas de OTel Collector con `tail_sampling` detrás de un balanceador HTTP round-robin normal?

**Respuesta esperada:** Los spans de una misma traza se reparten entre distintos Collectors, rompiendo las trazas e impidiendo evaluar correctamente errores o latencia completa

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Auto-instrumentación vs instrumentación manual con OpenTelemetry SDK**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **OpenTelemetry SDK y Collector: arquitectura neutral de vendedor** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Se configuran alertas por cada pico momentáneo de CPU al 80% en lugar de alertar sobre síntomas de usuario (tasa de error 5xx y latencia SLO).

#### Procedimiento recomendado antes de programar (OpenTelemetry SDK y Collector: arquitectura neutral de vendedor)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **OpenTelemetry SDK y Collector: arquitectura neutral de vendedor** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **OpenTelemetry SDK y Collector: arquitectura neutral de vendedor** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La observabilidad correlaciona métricas (series temporales agregadas para SLIs/SLOs), logs estructurados (JSON con `trace_id`) y trazas distribuidas para localizar cuellos de botella en microservicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica que la métrica o traza aparezca etiquetada correctamente sin explosión de cardinalidad.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **OpenTelemetry SDK y Collector: arquitectura neutral de vendedor** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **OpenTelemetry SDK y Collector: arquitectura neutral de vendedor** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La observabilidad correlaciona métricas (series temporales agregadas para SLIs/SLOs), logs estructurados (JSON con `trace_id`) y trazas distribuidas para localizar cuellos de botella en microservicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica que la métrica o traza aparezca etiquetada correctamente sin explosión de cardinalidad.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **OpenTelemetry SDK y Collector: arquitectura neutral de vendedor** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **OpenTelemetry SDK y Collector: arquitectura neutral de vendedor** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La observabilidad correlaciona métricas (series temporales agregadas para SLIs/SLOs), logs estructurados (JSON con `trace_id`) y trazas distribuidas para localizar cuellos de botella en microservicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica que la métrica o traza aparezca etiquetada correctamente sin explosión de cardinalidad.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 4](/curso/observabilidad/4) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 6](/curso/observabilidad/6).
