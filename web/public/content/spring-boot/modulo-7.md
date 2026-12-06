# Módulo 7: Configuración tipada (@ConfigurationProperties), Actuator y observabilidad

> **De dónde venimos:** En el [Módulo 6: Spring Security I](/curso/spring-boot/6) dejaste listo en `~/labs/spring-boot/aurora-api`: *Configuración SecurityFilterChain stateless con JWT, roles explícitos y pruebas de acceso 401/403/200*. Seguimos trabajando dentro de **la misma carpeta `~/labs/spring-boot/aurora-api`** de **Tienda Aurora API (aurora-api)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Configuración tipada (@ConfigurationProperties), Actuator y observabilidad**.

## Aprende construyendo

### Tema 1: Configuración tipada y validación fail-fast con @ConfigurationProperties · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- reemplazar múltiples `@Value("${...}")` dispersos por un `record` `@ConfigurationProperties` tipado
- anotar el `record` con `@Validated` + `@Min`/`@NotBlank` para fallar al instante si falta una propiedad en producción
- inyectar la configuración inmutable directamente en cualquier `@Service`

> **Antes de empezar:** Con `@Value` es fácil escribir mal el nombre de una propiedad o descubrir a las 3 a. m. que faltaba un valor solo cuando alguien toca un endpoint raro.

> **Problema real:** Falta `aurora.iva-porcentaje` en producción y la aplicación arranca con `0`, facturando toda la noche sin impuestos.

> **Modelo mental:** `@ConfigurationProperties` + `@Validated` es la inspección previa al despegue: si falta una propiedad o está fuera de rango (`-5`), el avión ni siquiera enciende motores y te dice exactamente qué clave corregir.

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

#### Glosario del tema
- **Fail-fast:** Principio de detectar y detener errores de configuración inmediatamente en el arranque en lugar de fallar silenciosamente horas después.
- **`@ConfigurationProperties`:** Anotación de Spring Boot que enlaza un prefijo de `application.yml` a un objeto/record fuertemente tipado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `src/main/java/com/aurora/api/config/AuroraProps.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `./gradlew compileJava`.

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

> **Salida esperada:**
> ```text
> BUILD SUCCESSFUL
> ```

> **Trampa común:** Olvidar `@Validated` en el `record` o no incluir `spring-boot-starter-validation`: las restricciones `@Min`/`@NotBlank` no se ejecutan.

> **Si algo falla:**
> - **`Binding to target failed: aurora.monedaPorDefecto must not be blank`:** ¡Tu validación fail-fast funcionó! Define `aurora.moneda-por-defecto` en `application.yml` o variable `AURORA_MONEDA_POR_DEFECTO`.

> **Dudas frecuentes:**
> - *¿Cómo sobrescribo `aurora.iva-porcentaje` desde Docker?* Con la variable de entorno `AURORA_IVA_PORCENTAJE=19` (*relaxed binding* de Spring Boot).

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

> **Antes de empezar:** Kubernetes y los balanceadores necesitan saber automáticamente si una instancia de `aurora-api` debe recibir tráfico (`readiness`) o reiniciarse (`liveness`).

> **Problema real:** Un equipo expone `management.endpoints.web.exposure.include: "*"` en internet y publica `/actuator/env` y `/actuator/heapdump` filtrando secretos y memoria.

> **Modelo mental:** Actuator es el tablero de instrumentos del avión: dejas visibles solo los indicadores operativos seguros (`health`, `prometheus`) y bloqueas o aíslas en red interna todo lo sensible.

#### Cómo funciona

```mermaid
flowchart LR
  K8s["Kubernetes / Balanceador"] --> Live["/actuator/health/liveness (¿proceso vivo?)"]
  K8s --> Ready["/actuator/health/readiness (¿BD lista?)"]
```

1. **Exponer lista mínima en `application.yml`:** `management.endpoints.web.exposure.include: health,info,metrics,prometheus`.
2. **Habilitar probes de Kubernetes:** `management.endpoint.health.probes.enabled: true`.
3. **Implementar `HealthIndicator` propio:** Reporta `Health.up().withDetail(...)` o `Health.down()` con información concreta.

#### Glosario del tema
- **Liveness probe:** Comprobación que indica al orquestador si el proceso está bloqueado y requiere reinicio.
- **Readiness probe:** Comprobación que indica si la instancia puede recibir tráfico HTTP nuevo (por ejemplo, si la BD está disponible).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `src/main/java/com/aurora/api/observabilidad/CatalogoHealthIndicator.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `curl -s http://localhost:8080/actuator/health`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora/api/observabilidad
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/observabilidad/CatalogoHealthIndicator.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.observabilidad;

import org.springframework.boot.actuate.health.Health;
import org.springframework.boot.actuate.health.HealthIndicator;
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

> **Salida esperada:**
> ```text
> {"status":"UP"}
> ```

> **Trampa común:** Poner `management.endpoints.web.exposure.include: "*"` en producción sin proteger `/actuator/**` con red interna o rol `OPS`.

> **Si algo falla:**
> - **`/actuator/health` no muestra detalles:** En local añade `management.endpoint.health.show-details: when-authorized` (o `always` solo en `dev`).

> **Dudas frecuentes:**
> - *¿Por qué no incluir dependencias externas lentas dentro de `liveness`?* Si un proveedor externo cae y falla tu `liveness`, Kubernetes reiniciará todos tus pods en bucle innecesariamente; las dependencias van en `readiness`.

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

> **Antes de empezar:** Los logs de texto suelto sin un ID de petición son imposibles de leer cuando 200 usuarios compran al mismo segundo. **Micrometer** (métricas) y **MDC** (contexto de log por hilo) resuelven esto.

> **Problema real:** Alguien añade `.tag("pedidoId", id)` a un `Counter` de Micrometer; tras 100,000 pedidos la JVM se queda sin memoria almacenando 100,000 series de tiempo.

> **Modelo mental:** Las **métricas** son el velocímetro con pocas etiquetas acotadas (`estado=pagado|rechazado`); los **logs estructurados** llevan los detalles de alta cardinalidad (`pedidoId=PED-9921`, `requestId=abc-123`).

#### Cómo funciona

```mermaid
flowchart LR
  Svc["Servicio Pedidos"] --> Met["MeterRegistry Counter('aurora.pedidos', 'estado', 'ok')"]
  Svc --> Log["SLF4J + MDC(requestId) -> Log JSON"]
```

1. **Inyectar `MeterRegistry`:** `Counter.builder("aurora.pedidos.total").tag("resultado", "aprobado").register(registry).increment();`
2. **Usar marcadores `{}` en SLF4J:** `log.info("Pedido {} procesado en {} ms", id, ms)` evita concatenar strings si el nivel está desactivado.
3. **Limpiar siempre `MDC` en `finally`:** Si usas un filtro HTTP con `MDC.put("requestId", id)`, llama `MDC.clear()` al salir para no contaminar la siguiente petición del mismo hilo.

#### Glosario del tema
- **Micrometer:** Fachada de métricas estándar de Spring Boot que exporta a Prometheus, Datadog u OpenTelemetry sin acoplarte a un proveedor.
- **Alta cardinalidad:** Etiqueta con miles o millones de valores únicos (`userId`, `email`) que nunca debe usarse como tag de métrica porque explota la memoria.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `src/main/java/com/aurora/api/observabilidad/MetricasPedido.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `./gradlew compileJava`.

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

> **Salida esperada:**
> ```text
> BUILD SUCCESSFUL
> ```

> **Trampa común:** Loguear tokens JWT, contraseñas o números de tarjeta en `log.info(...)`: cualquier log se replica en sistemas centrales y genera una brecha de seguridad.

> **Si algo falla:**
> - **`MDC` aparece en peticiones de otros usuarios:** Te faltó `MDC.remove("requestId")` dentro de un bloque `finally` en tu filtro servlet.

> **Dudas frecuentes:**
> - *¿Spring Boot 3.4 trae logs JSON nativos?* Sí: basta `logging.structured.format.console: ecs` (o `logstash`) en `application.yml` sin dependencias extra.

#### Ejercicio verificable 3
¿Por qué nunca debes poner `pedidoId` o `email` como etiqueta (`tag`) en un `Counter` de Micrometer/Prometheus?

**Respuesta esperada:** Porque genera alta cardinalidad (millones de series temporales) que agota la memoria de la aplicación y del servidor de métricas

</details>

> **Hacia dónde vamos:** Ya tienes listo *Record @ConfigurationProperties validado fail-fast y endpoints /actuator/health y métricas Micrometer activos* dentro de `~/labs/spring-boot/aurora-api`. En el [Módulo 8: AOP, eventos y tareas](/curso/spring-boot/8) continuaremos sobre estos mismos archivos para avanzar a **AOP, proxies en acción, eventos locales y tareas programadas**.
