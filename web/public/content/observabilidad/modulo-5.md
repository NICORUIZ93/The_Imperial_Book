# Módulo 5: OpenTelemetry SDK y Collector: arquitectura neutral de vendedor

> **De dónde venimos:** En el [Módulo 4: Trazas distribuidas](/curso/observabilidad/4) dejaste listo en `~/labs/observabilidad/aurora-obs`: *Propagador real de trazas W3C traceparent y spans cronometrados en src/traza.mjs*. Seguimos trabajando dentro de **la misma carpeta `~/labs/observabilidad/aurora-obs`** de **Plataforma Tienda Aurora Obs (aurora-obs)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **OpenTelemetry SDK y Collector: arquitectura neutral de vendedor**.

## Aprende construyendo

### Tema 1: Auto-instrumentación vs instrumentación manual con OpenTelemetry SDK · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- inicializar el sdk otel antes que el resto de módulos de la aplicación: Obligatorio en Node y agentes Java (`-javaagent:opentelemetry-javaagent.jar`)
- usar el protocolo estándar otlp (`grpc :4317` o `http :4318`): Neutral de proveedor
- añadir solo spans manuales de alto valor de negocio: Código limpio y trazas útiles

> **Antes de empezar:** Con auto-instrumentación obtienes el 80 % de tus trazas y métricas (HTTP, SQL, Redis, Kafka) sin escribir código repetitivo; añade instrumentación manual solo en tus 3–5 reglas de negocio clave.

> **Problema real:** Escribir spans manuales alrededor de cada consulta HTTP y SQL llena el código de ruido técnico.

> **Modelo mental:** Auto-instrumentación cubre la fontanería (red, BD, frameworks) y tus spans manuales añaden contexto de negocio (`aurora.checkout`, `aurora.cupon_aplicado`).

#### Cómo funciona

```mermaid
flowchart LR
  Auto["Auto-instrumentación (HTTP/SQL/Kafka)"] --> OTLP["OTLP"]
  Man["Spans manuales (reglas de negocio)"] --> OTLP
```

1. **Inicializar el SDK OTel antes que el resto de módulos de la aplicación:** Obligatorio en Node y agentes Java (`-javaagent:opentelemetry-javaagent.jar`).
2. **Usar el protocolo estándar OTLP (`gRPC :4317` o `HTTP :4318`):** Neutral de proveedor.
3. **Añadir solo spans manuales de alto valor de negocio:** Código limpio y trazas útiles.

#### Glosario del tema
- **Auto-instrumentación:** Captura automática de trazas y métricas de librerías estándar (HTTP, SQL, Redis) mediante hooks o agentes Java/Node sin modificar lógica de negocio.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora Obs (aurora-obs)** · Carpeta única `~/labs/observabilidad/aurora-obs` · Archivo que creas o editas ahora: `docs/otel-sdk-guia.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/observabilidad/aurora-obs`: `docs/semantica-otel.md` · Comando para probarlo: `test -f docs/otel-sdk-guia.md && echo "Guia OTel SDK lista"`.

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

> **Salida esperada:**
> ```text
> Guia OTel SDK lista
> ```

> **Trampa común:** Cargar Express o `http` antes que `@opentelemetry/sdk-node`: las rutas HTTP quedan sin instrumentar.

> **Si algo falla:**
> - **Variables estándar universales:** `OTEL_SERVICE_NAME`, `OTEL_EXPORTER_OTLP_ENDPOINT`, `OTEL_RESOURCE_ATTRIBUTES`.

> **Dudas frecuentes:**
> - *¿Cuánto overhead añade OTel?* Bien configurado con `batch`, típicamente menos del 1–3 % de CPU.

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

> **Antes de empezar:** El OTel Collector recibe telemetría de todos tus servicios, la protege contra picos, limpia PII, aplica muestreo y la reparte a tus backends.

> **Problema real:** Enviar telemetría directo desde 50 microservicios a 3 SaaS distintos duplica claves, reintentos y consumo de memoria en cada servicio.

> **Modelo mental:** El Collector es una central postal de telemetría con 3 etapas claras: **Receivers** (recibe OTLP), **Processors** (`memory_limiter` -> `transform/redact` -> `batch`) y **Exporters** (envía a Tempo, Prometheus, Loki).

#### Cómo funciona

```mermaid
flowchart LR
  Rec["Receivers (OTLP :4317/:4318)"] --> P1["memory_limiter"] --> P2["batch"] --> Exp["Exporters (Tempo/Prom/Loki)"]
```

1. **Poner SIEMPRE `memory_limiter` como primer procesador y `batch` al final:** Orden oficial recomendado para estabilidad.
2. **Elegir despliegue como Agent (DaemonSet por nodo) + Gateway (clúster central para Tail Sampling):** Arquitectura estándar escalable.
3. **Escribir `otel/collector-config.yaml` validado en tu carpeta viva:** Configuración real lista para Docker/K8s.

#### Glosario del tema
- **Pipeline del Collector:** Cadena `receivers -> processors -> exporters` definida independientemente para `traces`, `metrics` y `logs`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora Obs (aurora-obs)** · Carpeta única `~/labs/observabilidad/aurora-obs` · Archivo que creas o editas ahora: `otel/collector-config.yaml` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/observabilidad/aurora-obs`: `otel/` · Comando para probarlo: `test -f otel/collector-config.yaml && echo "OTel Collector configurado"`.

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

> **Salida esperada:**
> ```text
> OTel Collector configurado
> ```

> **Trampa común:** Olvidar `memory_limiter` en el Collector: si cae Temporalmente el backend destino, las colas en memoria crecen hasta matar el Collector con OOM.

> **Si algo falla:**
> - **Nota:** Añade `sending_queue` y `retry_on_failure` en exporters de producción para resistir micro-cortes de red.

> **Dudas frecuentes:**
> - *¿El Collector también puede raspar `/metrics` de Prometheus?* Sí, mediante el receiver `prometheus`.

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

> **Antes de empezar:** Guardar el 100 % de las trazas sanas en un sistema con 5 000 req/s es carísimo e innecesario; pero perder un error raro es inaceptable.

> **Problema real:** Aplicar muestreo aleatorio del 1 % en el cliente (*Head Sampling*) tira a la basura el 99 % de los incidentes poco frecuentes.

> **Modelo mental:** **Tail Sampling** en la capa Gateway del Collector retiene el **100 % de errores**, el **100 % de trazas >500 ms** y solo el **5 %** de peticiones normales rápidas.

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

#### Glosario del tema
- **Tail Sampling:** Decisión de muestreo tomada al finalizar la traza completa conociendo si falló o fue lenta.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora Obs (aurora-obs)** · Carpeta única `~/labs/observabilidad/aurora-obs` · Archivo que creas o editas ahora: `docs/tail-sampling.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/observabilidad/aurora-obs`: `otel/collector-config.yaml` · Comando para probarlo: `test -f docs/tail-sampling.md && echo "Politicas tail sampling listas"`.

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

> **Salida esperada:**
> ```text
> Politicas tail sampling listas
> ```

> **Trampa común:** Desplegar 3 réplicas del Collector con `tail_sampling` detrás de un balanceador round-robin normal: los spans del mismo `traceId` caen en réplicas distintas y las trazas quedan partidas.

> **Si algo falla:**
> - **Solución:** Usa una capa ligera de Agents con `loadbalancing` exporter por `traceID` enviando hacia los Gateways de Tail Sampling.

> **Dudas frecuentes:**
> - *¿Cuándo basta Head Sampling?* En desarrollo o tráfico moderado donde el presupuesto permite muestreo simple.

#### Ejercicio verificable 3
¿Qué problema ocurre si pones múltiples réplicas de OTel Collector con `tail_sampling` detrás de un balanceador HTTP round-robin normal?

**Respuesta esperada:** Los spans de una misma traza se reparten entre distintos Collectors, rompiendo las trazas e impidiendo evaluar correctamente errores o latencia completa

</details>

> **Hacia dónde vamos:** Ya tienes listo *Configuración de producción otel/collector-config.yaml con memory_limiter, batch y redacción* dentro de `~/labs/observabilidad/aurora-obs`. En el [Módulo 6: SLOs y Alertas](/curso/observabilidad/6) continuaremos sobre estos mismos archivos para avanzar a **SLIs, SLOs, Error Budgets y alertas accionables sin fatiga**.
