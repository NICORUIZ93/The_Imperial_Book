# Módulo 8: Observabilidad distribuida: métricas, trazas y logs

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Observabilidad distribuida: métricas, trazas y logs**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Trazas distribuidas con Micrometer Tracing y OpenTelemetry (traceparent W3C)**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Observabilidad distribuida: métricas, trazas y logs**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Pasar de un monolito a microservicios intercambia llamadas en memoria por **llamadas de red no confiables** con latencia variable y fallos parciales. Por ello cada servicio debe ser dueño exclusivo de sus datos, protegerse con *timeouts*, *circuit breakers* y consistencia eventual (Sagas/Outbox) en lugar de transacciones distribuidas bloqueantes. En este módulo aplicas exactamente ese principio al trabajar con **Observabilidad distribuida: métricas, trazas y logs**.

**Ficha conceptual (las 5 preguntas clave para Observabilidad distribuida: métricas, trazas y logs):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Observabilidad distribuida: métricas, trazas y logs** dentro de `spring-microservices`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Observabilidad distribuida: métricas, trazas y logs** en proyectos de spring microservices. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `spring-microservices`. |
| **Por qué se aplica aquí** | Porque dominar **Observabilidad distribuida: métricas, trazas y logs** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Observabilidad distribuida: métricas, trazas y logs**. |


### Tema 1: Trazas distribuidas con Micrometer Tracing y OpenTelemetry (traceparent W3C) · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- instrumentar automáticamente HTTP entrante y `RestClient` saliente con `micrometer-tracing-bridge-otel`
- ver cómo un único `traceId` viaja en la cabecera estándar W3C `traceparent` desde `gateway` hasta `catalogo`
- identificar en segundos qué microservicio causó un pico de latencia de 2 segundos

**Problema real:** Los usuarios se quejan de lentitud en checkout; cada equipo mira sus gráficas y dice «mi servicio responde en 50 ms», pero nadie ve el salto intermedio que espera 2.8 segundos.

**Modelo mental:** El `traceId` es el código de rastreo de un paquete de mensajería y cada **span** es el sello con hora de entrada y salida en cada bodega (`gateway` -> `pedidos` -> `catalogo` -> `PostgreSQL`).

#### Cómo funciona

```mermaid
flowchart LR
  GW["gateway (traceId=abc, span=1)"] -->|"header: traceparent"| Ped["pedidos (traceId=abc, span=2)"]
  Ped -->|"header: traceparent"| Cat["catalogo (traceId=abc, span=3)"]
```

1. **Añadir `micrometer-tracing-bridge-otel` y `opentelemetry-exporter-otlp`:** Spring Boot 3 autoconfigura la propagación W3C en Spring MVC, `RestClient` y Spring Kafka.
2. **Configurar muestreo (*sampling*):** `management.tracing.sampling.probability: 1.0` en `dev` (100 %) y `0.1` o *tail sampling* en alto tráfico de `prod`.
3. **Usar `RestClient.Builder` inyectado:** Si creas `RestClient.create()` a mano, rompes la propagación de `traceparent`.

#### Conceptos clave
- **`traceId` y `spanId`:** Identificador global de toda la petición distribuida (`traceId`) e identificador de cada operación individual dentro de ella (`spanId`).
- **Cabecera W3C `traceparent`:** Estándar abierto HTTP (`00-<traceId>-<spanId>-01`) que propaga el contexto de traza entre cualquier lenguaje o framework.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
INFO [pedidos-service,64f1c9a...,9a2b1c...] Pedido creado
```

> **Trampa común:** Configurar `sampling.probability: 1.0` en un servicio de 50,000 req/s en producción sin presupuestar el coste de almacenamiento de trazas.

**Si algo falla:**
- **`traceId` cambia al llamar a `catalogo-service`:** Revisa que construiste `RestClient` a partir de `RestClient.Builder` inyectado por Spring.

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

**Problema real:** El dashboard muestra «latencia media 85 ms — todo verde», pero soporte recibe decenas de quejas de pantallas lentas (p99 en 4.2 segundos).

**Modelo mental:** Las métricas **RED** responden las 3 preguntas de salud de un microservicio: **R**ate (cuántas peticiones/s), **E**rrors (cuántas fallan en 5xx) y **D**uration (cuánto tarda el percentil p95/p99).

#### Cómo funciona

```mermaid
flowchart LR
  Svc["pedidos-service /actuator/prometheus"] -->|"scrape cada 15s"| Prom["Prometheus"]
  Prom --> Graf["Grafana RED: Rate, Errors %, Duration p95/p99"]
```

1. **Activar histogramas en `application.yml`:** `management.metrics.distribution.percentiles-histogram.http.server.requests: true`
2. **Etiquetar por `application`:** `management.metrics.tags.application: ${spring.application.name}` distingue cada servicio en Prometheus.
3. **Instrumentar casos clave con `@Observed`:** Mide y traza un método de negocio en una sola anotación.

#### Conceptos clave
- **Método RED:** Conjunto mínimo de métricas para microservicios: *Rate* (tasa), *Errors* (errores) y *Duration* (latencia p95/p99).
- **Percentil p99:** Latencia por debajo de la cual responden el 99 % de las peticiones, exponiendo las colas lentas reales.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

> **Trampa común:** Calcular percentiles promedio sobre promedios en Prometheus en vez de usar `histogram_quantile(0.99, sum(rate(http_server_requests_seconds_bucket[5m])) by (le))`.

**Si algo falla:**
- **`/actuator/prometheus` devuelve 404:** Añade `implementation("io.micrometer:micrometer-registry-prometheus")` e incluye `prometheus` en `management.endpoints.web.exposure.include`.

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

**Problema real:** A las 2 a. m. suena el teléfono porque un pod tuvo un pico de CPU al arrancar, aunque el 100 % de las peticiones respondieron en 40 ms.

**Modelo mental:** Alerta siempre sobre el **dolor del cliente** (tasa de errores 5xx o p99 rompiendo tu SLO), y usa CPU/RAM/GC en dashboards para diagnosticar la **causa**.

#### Cómo funciona

```mermaid
flowchart LR
  Slo["SLO: 99.9% éxito en /api/v1/pedidos"] -->|"Burn rate alto"| Page["Alerta accionable + Runbook"]
  Cpu["Pico CPU sin impacto"] -.->|"Sin pager nocturno"| Dash["Solo dashboard diagnóstico"]
```

1. **Habilitar logs JSON en producción:** `logging.structured.format.console: ecs` (Spring Boot 3.4+) elimina expresiones regex frágiles en Loki/ELK.
2. **Enmascarar PII en logs:** Nunca loguees tarjetas, contraseñas ni tokens completos.
3. **Vincular cada alerta a un runbook:** Toda alerta que despierta a alguien debe decir qué comprobar y cómo mitigar en 5 minutos.

#### Conceptos clave
- **SLO (Service Level Objective):** Objetivo medible de fiabilidad acordado para un servicio (ej. 99.9 % de respuestas no-5xx en 30 días).
- **Alert fatigue:** Desensibilización del equipo ante exceso de alertas ruidosas o no accionables.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
{"@timestamp":"...","log.level":"INFO","service.name":"pedidos-service","trace.id":"...","message":"..."}
```

**Trampa común:** Imprimir logs multilínea no estructurados con `e.printStackTrace()`: cada línea del stack trace se indexa como un evento roto separado en el agregador.

**Si algo falla:**
- **Spring Boot < 3.4 no reconoce `logging.structured`:** En versiones 3.2/3.3 usa `logstash-logback-encoder` en `logback-spring.xml`.

#### Ejercicio verificable 3
¿Por qué es mejor disparar alertas nocturnas basadas en síntomas de SLO (tasa de 5xx o latencia p99) que en picos breves de CPU?

**Respuesta esperada:** Porque reduce la fatiga de alertas notificando únicamente cuando la experiencia del usuario realmente está en riesgo

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Trazas distribuidas con Micrometer Tracing y OpenTelemetry (traceparent W3C)**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Observabilidad distribuida: métricas, trazas y logs** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un evento de dominio se publica en Kafka fuera de la transacción de base de datos sin patrón *Outbox*, quedando inconsistente si falla el broker.

#### Procedimiento recomendado antes de programar (Observabilidad distribuida: métricas, trazas y logs)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Observabilidad distribuida: métricas, trazas y logs** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Observabilidad distribuida: métricas, trazas y logs** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La observabilidad correlaciona métricas (series temporales agregadas para SLIs/SLOs), logs estructurados (JSON con `trace_id`) y trazas distribuidas para localizar cuellos de botella en microservicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica que la métrica o traza aparezca etiquetada correctamente sin explosión de cardinalidad.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Observabilidad distribuida: métricas, trazas y logs** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Observabilidad distribuida: métricas, trazas y logs** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Observabilidad distribuida: métricas, trazas y logs** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Observabilidad distribuida: métricas, trazas y logs** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La observabilidad correlaciona métricas (series temporales agregadas para SLIs/SLOs), logs estructurados (JSON con `trace_id`) y trazas distribuidas para localizar cuellos de botella en microservicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica que la métrica o traza aparezca etiquetada correctamente sin explosión de cardinalidad.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 7](/curso/spring-microservices/7) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 9](/curso/spring-microservices/9).
