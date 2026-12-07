# Módulo 7: Configuración tipada (@ConfigurationProperties), Actuator y observabilidad

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Configuración tipada (@ConfigurationProperties), Actuator y observabilidad**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Configuración tipada y validación fail-fast con @ConfigurationProperties**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Configuración tipada (@ConfigurationProperties), Actuator y observabilidad**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Spring Boot construye un **Contenedor de Inversión de Control (IoC)** que instancia y conecta tus *beans* mediante inyección de dependencias, envueltos por proxies dinámicos (AOP) para manejar transacciones (`@Transactional`), seguridad y persistencia JPA. Entender el ciclo de vida del bean, la frontera transaccional y la separación Controlador → Servicio → Repositorio evita fugas y acoplamiento. En este módulo aplicas exactamente ese principio al trabajar con **Configuración tipada (@ConfigurationProperties), Actuator y observabilidad**.

**Ficha conceptual (las 5 preguntas clave para Configuración tipada (@ConfigurationProperties), Actuator y observabilidad):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Configuración tipada (@ConfigurationProperties), Actuator y observabilidad** dentro de `spring-boot`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Configuración tipada (@ConfigurationProperties), Actuator y observabilidad** en proyectos de spring boot. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `spring-boot`. |
| **Por qué se aplica aquí** | Porque dominar **Configuración tipada (@ConfigurationProperties), Actuator y observabilidad** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Configuración tipada (@ConfigurationProperties), Actuator y observabilidad**. |


### Tema 1: Configuración tipada y validación fail-fast con @ConfigurationProperties · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- reemplazar múltiples `@Value("${...}")` dispersos por un `record` `@ConfigurationProperties` tipado
- anotar el `record` con `@Validated` + `@Min`/`@NotBlank` para fallar al instante si falta una propiedad en producción
- inyectar la configuración inmutable directamente en cualquier `@Service`

**Problema real:** Falta `aurora.iva-porcentaje` en producción y la aplicación arranca con `0`, facturando toda la noche sin impuestos.

**Modelo mental:** `@ConfigurationProperties` + `@Validated` es la inspección previa al despegue: si falta una propiedad o está fuera de rango (`-5`), el avión ni siquiera enciende motores y te dice exactamente qué clave corregir.

#### Cómo funciona

```mermaid
flowchart LR
  Yml["application.yml (aurora.*)"] --> Bind["AuroraProps (@ConfigurationProperties + @Validated)"]
  Bind -->|"Válido"| Ok["Bean inmutable inyectable"]
  Bind -->|"Falta o inválido"| Fail["Fail-fast al arrancar"]
```

1. **Declarar el `record` de propiedades:** `@ConfigurationProperties(prefix = "aurora")` + `@Validated`.
2. **Activar escaneo:** `@ConfigurationPropertiesScan` sobre `AuroraApiApplication`.
3. **Probar el fallo rápido:** Si pones `iva-porcentaje: 150`, Spring detiene el arranque listando la violación `@Max(50)`.

#### Conceptos clave
- **Fail-fast:** Principio de detectar y detener errores de configuración inmediatamente en el arranque en lugar de fallar silenciosamente horas después.
- **`@ConfigurationProperties`:** Anotación de Spring Boot que enlaza un prefijo de `application.yml` a un objeto/record fuertemente tipado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora/api/config
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/config/AuroraProps.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.config;

import jakarta.validation.constraints.*;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties(prefix = "aurora")
public record AuroraProps(
    @Min(0) @Max(50) int ivaPorcentaje,
    @NotBlank String monedaPorDefecto
) {}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew compileJava
```

Añade `aurora.moneda-por-defecto: USD` en `application.yml` y `@ConfigurationPropertiesScan` en `AuroraApiApplication`: Spring convierte automáticamente `kebab-case` (`moneda-por-defecto`) a `camelCase` (`monedaPorDefecto`).

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

> **Trampa común:** Olvidar `@Validated` en el `record` o no incluir `spring-boot-starter-validation`: las restricciones `@Min`/`@NotBlank` no se ejecutan.

**Si algo falla:**
- **`Binding to target failed: aurora.monedaPorDefecto must not be blank`:** ¡Tu validación fail-fast funcionó! Define `aurora.moneda-por-defecto` en `application.yml` o variable `AURORA_MONEDA_POR_DEFECTO`.

#### Ejercicio verificable 1
¿Qué ventaja clave tiene `@ConfigurationProperties` + `@Validated` frente a usar `@Value` sueltos?

**Respuesta esperada:** Agrupa propiedades tipadas e inmutables y valida todo en el arranque (fail-fast) antes de recibir tráfico

</details>

### Tema 2: Spring Boot Actuator: probes /health/liveness, /readiness y exposición segura · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- exponer únicamente los endpoints seguros de Actuator (`health`, `metrics`, `prometheus`)
- distinguir *liveness* (¿el proceso sigue vivo?) de *readiness* (¿está listo para recibir tráfico?)
- escribir un `HealthIndicator` personalizado para verificar una dependencia propia

**Problema real:** Un equipo expone `management.endpoints.web.exposure.include: "*"` en internet y publica `/actuator/env` y `/actuator/heapdump` filtrando secretos y memoria.

**Modelo mental:** Actuator es el tablero de instrumentos del avión: dejas visibles solo los indicadores operativos seguros (`health`, `prometheus`) y bloqueas o aíslas en red interna todo lo sensible.

#### Cómo funciona

```mermaid
flowchart LR
  K8s["Kubernetes / Balanceador"] --> Live["/actuator/health/liveness (¿proceso vivo?)"]
  K8s --> Ready["/actuator/health/readiness (¿BD lista?)"]
```

1. **Exponer lista mínima en `application.yml`:** `management.endpoints.web.exposure.include: health,info,metrics,prometheus`.
2. **Habilitar probes de Kubernetes:** `management.endpoint.health.probes.enabled: true`.
3. **Implementar `HealthIndicator` propio:** Reporta `Health.up().withDetail(...)` o `Health.down()` con información concreta.

#### Conceptos clave
- **Liveness probe:** Comprobación que indica al orquestador si el proceso está bloqueado y requiere reinicio.
- **Readiness probe:** Comprobación que indica si la instancia puede recibir tráfico HTTP nuevo (por ejemplo, si la BD está disponible).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora/api/observabilidad
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/observabilidad/CatalogoHealthIndicator.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.observabilidad;

import org.springframework.boot.health.contributor.Health;
import org.springframework.boot.health.contributor.HealthIndicator;
import org.springframework.stereotype.Component;

@Component
public class CatalogoHealthIndicator implements HealthIndicator {
    @Override
    public Health health() {
        return Health.up().withDetail("catalogo", "disponible").build();
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
curl -s http://localhost:8080/actuator/health
```

Spring Boot descubre cualquier `@Component` que implemente `HealthIndicator` y lo integra automáticamente en `/actuator/health` (bajo la clave `catalogo`).

**Salida esperada:**
```text
{"status":"UP"}
```

> **Trampa común:** Poner `management.endpoints.web.exposure.include: "*"` en producción sin proteger `/actuator/**` con red interna o rol `OPS`.

**Si algo falla:**
- **`/actuator/health` no muestra detalles:** En local añade `management.endpoint.health.show-details: when-authorized` (o `always` solo en `dev`).

#### Ejercicio verificable 2
¿Por qué es peligroso configurar `management.endpoints.web.exposure.include: "*"` en una API expuesta a internet?

**Respuesta esperada:** Porque expone endpoints sensibles como /actuator/env, /actuator/beans o /actuator/heapdump que filtran secretos y memoria

</details>

### Tema 3: Métricas de negocio con Micrometer y logs estructurados con MDC · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- registrar contadores y tiempos personalizados con `MeterRegistry` de Micrometer
- correlacionar todos los logs de una misma petición usando `MDC` (`requestId`)
- evitar la trampa de alta cardinalidad (no usar `userId` ni `pedidoId` como tag de métrica)

**Problema real:** Alguien añade `.tag("pedidoId", id)` a un `Counter` de Micrometer; tras 100,000 pedidos la JVM se queda sin memoria almacenando 100,000 series de tiempo.

**Modelo mental:** Las **métricas** son el velocímetro con pocas etiquetas acotadas (`estado=pagado|rechazado`); los **logs estructurados** llevan los detalles de alta cardinalidad (`pedidoId=PED-9921`, `requestId=abc-123`).

#### Cómo funciona

```mermaid
flowchart LR
  Svc["Servicio Pedidos"] --> Met["MeterRegistry Counter('aurora.pedidos', 'estado', 'ok')"]
  Svc --> Log["SLF4J + MDC(requestId) -> Log JSON"]
```

1. **Inyectar `MeterRegistry`:** `Counter.builder("aurora.pedidos.total").tag("resultado", "aprobado").register(registry).increment();`
2. **Usar marcadores `{}` en SLF4J:** `log.info("Pedido {} procesado en {} ms", id, ms)` evita concatenar strings si el nivel está desactivado.
3. **Limpiar siempre `MDC` en `finally`:** Si usas un filtro HTTP con `MDC.put("requestId", id)`, llama `MDC.clear()` al salir para no contaminar la siguiente petición del mismo hilo.

#### Conceptos clave
- **Micrometer:** Fachada de métricas estándar de Spring Boot que exporta a Prometheus, Datadog u OpenTelemetry sin acoplarte a un proveedor.
- **Alta cardinalidad:** Etiqueta con miles o millones de valores únicos (`userId`, `email`) que nunca debe usarse como tag de métrica porque explota la memoria.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora/api/observabilidad
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/observabilidad/MetricasPedido.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.observabilidad;

import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.MeterRegistry;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

@Component
public class MetricasPedido {
    private static final Logger log = LoggerFactory.getLogger(MetricasPedido.class);
    private final Counter pedidosAprobados;

    public MetricasPedido(MeterRegistry registry) {
        this.pedidosAprobados = Counter.builder("aurora.pedidos.total")
            .tag("resultado", "aprobado")
            .register(registry);
    }

    public void registrarAprobado(String pedidoId) {
        pedidosAprobados.increment();
        log.info("Pedido aprobado pedidoId={}", pedidoId);
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew compileJava
```

La métrica `aurora.pedidos.total` solo tiene valores acotados (`resultado=aprobado`), mientras el detalle único `pedidoId` va al log.

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

**Trampa común:** Loguear tokens JWT, contraseñas o números de tarjeta en `log.info(...)`: cualquier log se replica en sistemas centrales y genera una brecha de seguridad.

**Si algo falla:**
- **`MDC` aparece en peticiones de otros usuarios:** Te faltó `MDC.remove("requestId")` dentro de un bloque `finally` en tu filtro servlet.

#### Ejercicio verificable 3
¿Por qué nunca debes poner `pedidoId` o `email` como etiqueta (`tag`) en un `Counter` de Micrometer/Prometheus?

**Respuesta esperada:** Porque genera alta cardinalidad (millones de series temporales) que agota la memoria de la aplicación y del servidor de métricas

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Configuración tipada y validación fail-fast con @ConfigurationProperties**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Configuración tipada (@ConfigurationProperties), Actuator y observabilidad** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un método `@Transactional` captura la excepción `RuntimeException` con `try/catch` sin relanzarla ni marcar rollback, y los cambios parciales quedan guardados. Explica por qué.

#### Procedimiento recomendado antes de programar (Configuración tipada (@ConfigurationProperties), Actuator y observabilidad)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Configuración tipada (@ConfigurationProperties), Actuator y observabilidad** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Configuración tipada (@ConfigurationProperties), Actuator y observabilidad** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La observabilidad correlaciona métricas (series temporales agregadas para SLIs/SLOs), logs estructurados (JSON con `trace_id`) y trazas distribuidas para localizar cuellos de botella en microservicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica que la métrica o traza aparezca etiquetada correctamente sin explosión de cardinalidad.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Configuración tipada (@ConfigurationProperties), Actuator y observabilidad** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Configuración tipada (@ConfigurationProperties), Actuator y observabilidad** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La observabilidad correlaciona métricas (series temporales agregadas para SLIs/SLOs), logs estructurados (JSON con `trace_id`) y trazas distribuidas para localizar cuellos de botella en microservicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica que la métrica o traza aparezca etiquetada correctamente sin explosión de cardinalidad.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Configuración tipada (@ConfigurationProperties), Actuator y observabilidad** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Configuración tipada (@ConfigurationProperties), Actuator y observabilidad** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La observabilidad correlaciona métricas (series temporales agregadas para SLIs/SLOs), logs estructurados (JSON con `trace_id`) y trazas distribuidas para localizar cuellos de botella en microservicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica que la métrica o traza aparezca etiquetada correctamente sin explosión de cardinalidad.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 6](/curso/spring-boot/6) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 8](/curso/spring-boot/8).
