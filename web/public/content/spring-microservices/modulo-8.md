# Módulo 8: Observabilidad distribuida: métricas, trazas y logs

> **De dónde venimos:** En el [Módulo 7: Seguridad](/curso/spring-microservices/7) dejaste listo en `~/labs/spring-microservices/aurora-spring-ms`: *Resource Server JWT configurado en pedidos-service propagando Bearer token y validando propiedad del pedido*. Seguimos trabajando dentro de **la misma carpeta `~/labs/spring-microservices/aurora-spring-ms`** de **Tienda Aurora Microservicios (aurora-ms)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Ruta Spring · Observabilidad distribuida: métricas, trazas y logs**.

## Aprende construyendo

### Tema 1: Trazas distribuidas con Micrometer Tracing y OpenTelemetry (traceparent W3C) · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- instrumentar automáticamente HTTP entrante y `RestClient` saliente con `micrometer-tracing-bridge-otel`
- ver cómo un único `traceId` viaja en la cabecera estándar W3C `traceparent` desde `gateway` hasta `catalogo`
- identificar en segundos qué microservicio causó un pico de latencia de 2 segundos

> **Antes de empezar:** Cuando una compra tarda 3 segundos y pasa por 4 microservicios, los logs individuales no te dicen dónde se perdió el tiempo. Una **traza distribuida** dibuja la línea temporal exacta de cada salto (*span*).

> **Problema real:** Los usuarios se quejan de lentitud en checkout; cada equipo mira sus gráficas y dice «mi servicio responde en 50 ms», pero nadie ve el salto intermedio que espera 2.8 segundos.

> **Modelo mental:** El `traceId` es el código de rastreo de un paquete de mensajería y cada **span** es el sello con hora de entrada y salida en cada bodega (`gateway` -> `pedidos` -> `catalogo` -> `PostgreSQL`).

#### Cómo funciona

```mermaid
flowchart LR
  GW["gateway (traceId=abc, span=1)"] -->|"header: traceparent"| Ped["pedidos (traceId=abc, span=2)"]
  Ped -->|"header: traceparent"| Cat["catalogo (traceId=abc, span=3)"]
```

1. **Añadir `micrometer-tracing-bridge-otel` y `opentelemetry-exporter-otlp`:** Spring Boot 3 autoconfigura la propagación W3C en Spring MVC, `RestClient` y Spring Kafka.
2. **Configurar muestreo (*sampling*):** `management.tracing.sampling.probability: 1.0` en `dev` (100 %) y `0.1` o *tail sampling* en alto tráfico de `prod`.
3. **Usar `RestClient.Builder` inyectado:** Si creas `RestClient.create()` a mano, rompes la propagación de `traceparent`.

#### Glosario del tema
- **`traceId` y `spanId`:** Identificador global de toda la petición distribuida (`traceId`) e identificador de cada operación individual dentro de ella (`spanId`).
- **Cabecera W3C `traceparent`:** Estándar abierto HTTP (`00-<traceId>-<spanId>-01`) que propaga el contexto de traza entre cualquier lenguaje o framework.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/spring-microservices/aurora-spring-ms` · Archivo que creas o editas ahora: `pedidos-service/src/main/resources/application-observabilidad.yml` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/spring-microservices/aurora-spring-ms`: `catalogo-service/build.gradle.kts` · Comando para probarlo: `cat pedidos-service/src/main/resources/application-observabilidad.yml`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p pedidos-service/src/main/resources
```

**Paso 2 — Escribe `pedidos-service/src/main/resources/application-observabilidad.yml`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```yaml
management:
  tracing:
    sampling:
      probability: 1.0
  otlp:
    tracing:
      endpoint: http://localhost:4318/v1/traces
logging:
  pattern:
    level: "%5p [${spring.application.name:},%X{traceId:-},%X{spanId:-}]"
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
cat pedidos-service/src/main/resources/application-observabilidad.yml
```

`%X{traceId:-}` y `%X{spanId:-}` inyectan automáticamente el ID de traza en cada línea de log para saltar directo del log a la traza en Grafana/Tempo.

> **Salida esperada:**
> ```text
> INFO [pedidos-service,64f1c9a...,9a2b1c...] Pedido creado
> ```

> **Trampa común:** Configurar `sampling.probability: 1.0` en un servicio de 50,000 req/s en producción sin presupuestar el coste de almacenamiento de trazas.

> **Si algo falla:**
> - **`traceId` cambia al llamar a `catalogo-service`:** Revisa que construiste `RestClient` a partir de `RestClient.Builder` inyectado por Spring.

> **Dudas frecuentes:**
> - *¿OpenTelemetry funciona también sobre Kafka?* Sí: Spring Kafka con `observationEnabled = true` inyecta `traceparent` en los headers del registro Kafka.

#### Ejercicio verificable 1
¿Qué cabecera HTTP estándar del W3C propaga `traceId` y `spanId` entre microservicios en OpenTelemetry?

**Respuesta esperada:** traceparent

</details>

### Tema 2: Métricas RED con Micrometer y Prometheus (/actuator/prometheus) · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- exponer métricas listas para Prometheus añadiendo `micrometer-registry-prometheus`
- medir las 3 señales RED (**Rate**, **Errors**, **Duration p95/p99**) por servicio y ruta
- habilitar histogramas para calcular percentiles reales (p95/p99) en lugar de promedios engañosos

> **Antes de empezar:** El promedio de latencia miente: si 99 peticiones tardan 20 ms y 1 tarda 10 segundos, el promedio dice 120 ms mientras 1 de cada 100 clientes abandona furioso.

> **Problema real:** El dashboard muestra «latencia media 85 ms — todo verde», pero soporte recibe decenas de quejas de pantallas lentas (p99 en 4.2 segundos).

> **Modelo mental:** Las métricas **RED** responden las 3 preguntas de salud de un microservicio: **R**ate (cuántas peticiones/s), **E**rrors (cuántas fallan en 5xx) y **D**uration (cuánto tarda el percentil p95/p99).

#### Cómo funciona

```mermaid
flowchart LR
  Svc["pedidos-service /actuator/prometheus"] -->|"scrape cada 15s"| Prom["Prometheus"]
  Prom --> Graf["Grafana RED: Rate, Errors %, Duration p95/p99"]
```

1. **Activar histogramas en `application.yml`:** `management.metrics.distribution.percentiles-histogram.http.server.requests: true`
2. **Etiquetar por `application`:** `management.metrics.tags.application: ${spring.application.name}` distingue cada servicio en Prometheus.
3. **Instrumentar casos clave con `@Observed`:** Mide y traza un método de negocio en una sola anotación.

#### Glosario del tema
- **Método RED:** Conjunto mínimo de métricas para microservicios: *Rate* (tasa), *Errors* (errores) y *Duration* (latencia p95/p99).
- **Percentil p99:** Latencia por debajo de la cual responden el 99 % de las peticiones, exponiendo las colas lentas reales.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/spring-microservices/aurora-spring-ms` · Archivo que creas o editas ahora: `pedidos-service/src/main/java/com/aurora/pedidos/ObservacionPedidoService.java` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/spring-microservices/aurora-spring-ms`: `catalogo-service/build.gradle.kts` · Comando para probarlo: `./gradlew compileJava`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p pedidos-service/src/main/java/com/aurora/pedidos
```

**Paso 2 — Escribe `pedidos-service/src/main/java/com/aurora/pedidos/ObservacionPedidoService.java`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```java
package com.aurora.pedidos;

import io.micrometer.observation.annotation.Observed;
import org.springframework.stereotype.Service;

@Service
public class ObservacionPedidoService {
    @Observed(name = "aurora.pedido.procesar", contextualName = "procesar-pedido")
    public String procesar(String sku) {
        return "PROCESADO:" + sku;
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
./gradlew compileJava
```

Una única anotación `@Observed` registra tanto el temporizador Prometheus `aurora_pedido_procesar_seconds` como un span hijo en la traza OpenTelemetry.

> **Salida esperada:**
> ```text
> BUILD SUCCESSFUL
> ```

> **Trampa común:** Calcular percentiles promedio sobre promedios en Prometheus en vez de usar `histogram_quantile(0.99, sum(rate(http_server_requests_seconds_bucket[5m])) by (le))`.

> **Si algo falla:**
> - **`/actuator/prometheus` devuelve 404:** Añade `implementation("io.micrometer:micrometer-registry-prometheus")` e incluye `prometheus` en `management.endpoints.web.exposure.include`.

> **Dudas frecuentes:**
> - *¿Qué diferencia hay entre `@Timed` y `@Observed`?* `@Observed` (Micrometer Observation API, Boot 3+) unifica métricas Y trazas en una sola instrumentación.

#### Ejercicio verificable 2
¿Qué significan las tres siglas del método RED para monitorear microservicios?

**Respuesta esperada:** Rate (tasa de peticiones), Errors (tasa de errores) y Duration (latencia/duración)

</details>

### Tema 3: Logs JSON estructurados y alertas basadas en SLO sin fatiga · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- activar formato estructurado JSON nativo en Spring Boot 3.4+ (`logging.structured.format.console: ecs`)
- correlacionar logs con `traceId` sin volcar datos personales sensibles (PII)
- definir alertas basadas en síntomas de usuario (SLO / burn rate) en lugar de alertas ruidosas de CPU

> **Antes de empezar:** Recibir 40 alertas al día por «CPU > 80 % durante 1 minuto» hace que el equipo silencie el canal y no vea el incidente real cuando se caen las ventas.

> **Problema real:** A las 2 a. m. suena el teléfono porque un pod tuvo un pico de CPU al arrancar, aunque el 100 % de las peticiones respondieron en 40 ms.

> **Modelo mental:** Alerta siempre sobre el **dolor del cliente** (tasa de errores 5xx o p99 rompiendo tu SLO), y usa CPU/RAM/GC en dashboards para diagnosticar la **causa**.

#### Cómo funciona

```mermaid
flowchart LR
  Slo["SLO: 99.9% éxito en /api/v1/pedidos"] -->|"Burn rate alto"| Page["Alerta accionable + Runbook"]
  Cpu["Pico CPU sin impacto"] -.->|"Sin pager nocturno"| Dash["Solo dashboard diagnóstico"]
```

1. **Habilitar logs JSON en producción:** `logging.structured.format.console: ecs` (Spring Boot 3.4+) elimina expresiones regex frágiles en Loki/ELK.
2. **Enmascarar PII en logs:** Nunca loguees tarjetas, contraseñas ni tokens completos.
3. **Vincular cada alerta a un runbook:** Toda alerta que despierta a alguien debe decir qué comprobar y cómo mitigar en 5 minutos.

#### Glosario del tema
- **SLO (Service Level Objective):** Objetivo medible de fiabilidad acordado para un servicio (ej. 99.9 % de respuestas no-5xx en 30 días).
- **Alert fatigue:** Desensibilización del equipo ante exceso de alertas ruidosas o no accionables.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/spring-microservices/aurora-spring-ms` · Archivo que creas o editas ahora: `pedidos-service/src/main/resources/application-jsonlogs.yml` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/spring-microservices/aurora-spring-ms`: `catalogo-service/build.gradle.kts` · Comando para probarlo: `cat pedidos-service/src/main/resources/application-jsonlogs.yml`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p pedidos-service/src/main/resources
```

**Paso 2 — Escribe `pedidos-service/src/main/resources/application-jsonlogs.yml`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```yaml
logging:
  structured:
    format:
      console: ecs
  level:
    root: INFO
    com.aurora: INFO
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
cat pedidos-service/src/main/resources/application-jsonlogs.yml
```

Cada evento sale en una sola línea JSON lista para ingestar en Loki, Elasticsearch o CloudWatch incluyendo automáticamente `trace.id` y `service.name`.

> **Salida esperada:**
> ```text
> {"@timestamp":"...","log.level":"INFO","service.name":"pedidos-service","trace.id":"...","message":"..."}
> ```

> **Trampa común:** Imprimir logs multilínea no estructurados con `e.printStackTrace()`: cada línea del stack trace se indexa como un evento roto separado en el agregador.

> **Si algo falla:**
> - **Spring Boot < 3.4 no reconoce `logging.structured`:** En versiones 3.2/3.3 usa `logstash-logback-encoder` en `logback-spring.xml`.

> **Dudas frecuentes:**
> - *¿Qué nivel de log usar en producción?* `INFO` para hitos de negocio y arranque, `WARN` para degradaciones recuperables (fallback), `ERROR` solo para fallos que requieren atención.

#### Ejercicio verificable 3
¿Por qué es mejor disparar alertas nocturnas basadas en síntomas de SLO (tasa de 5xx o latencia p99) que en picos breves de CPU?

**Respuesta esperada:** Porque reduce la fatiga de alertas notificando únicamente cuando la experiencia del usuario realmente está en riesgo

</details>

> **Hacia dónde vamos:** Ya tienes listo *Propagación automática de traceId/spanId entre gateway, pedidos y catalogo con logs JSON y métricas RED* dentro de `~/labs/spring-microservices/aurora-spring-ms`. En el [Módulo 9: API Gateway y BFF](/curso/spring-microservices/9) continuaremos sobre estos mismos archivos para avanzar a **Ruta Spring · API Gateway, patrón BFF y rate limiting de borde**.
