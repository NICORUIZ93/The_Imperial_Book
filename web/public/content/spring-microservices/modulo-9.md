# Módulo 9: API Gateway, patrón BFF y rate limiting de borde

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **API Gateway, patrón BFF y rate limiting de borde**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Construir gateway-service (:8080) con Spring Cloud Gateway**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **API Gateway, patrón BFF y rate limiting de borde**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Pasar de un monolito a microservicios intercambia llamadas en memoria por **llamadas de red no confiables** con latencia variable y fallos parciales. Por ello cada servicio debe ser dueño exclusivo de sus datos, protegerse con *timeouts*, *circuit breakers* y consistencia eventual (Sagas/Outbox) en lugar de transacciones distribuidas bloqueantes. En este módulo aplicas exactamente ese principio al trabajar con **API Gateway, patrón BFF y rate limiting de borde**.

**Ficha conceptual (las 5 preguntas clave para API Gateway, patrón BFF y rate limiting de borde):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **API Gateway, patrón BFF y rate limiting de borde** dentro de `spring-microservices`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **API Gateway, patrón BFF y rate limiting de borde** en proyectos de spring microservices. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `spring-microservices`. |
| **Por qué se aplica aquí** | Porque dominar **API Gateway, patrón BFF y rate limiting de borde** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **API Gateway, patrón BFF y rate limiting de borde**. |


### Tema 1: Construir gateway-service (:8080) con Spring Cloud Gateway · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- exponer un único punto de entrada (`:8080`) que enruta hacia `catalogo-service` (:8081) y `pedidos-service` (:8082)
- aplicar filtros transversales de borde (cabeceras de trazabilidad, CORS único, reescritura de rutas)
- evitar el antipatrón de meter lógica de negocio compleja dentro del API Gateway

**Problema real:** Cambias la ubicación interna de `catalogo-service` y tienes que publicar una actualización forzada de las apps Android e iOS porque llamaban directo a su puerto.

**Modelo mental:** `gateway-service` es la recepción principal del centro comercial: los clientes solo conocen una dirección (`https://api.aurora.com`), y recepción dirige `/api/v1/productos/**` a Catálogo y `/api/v1/pedidos/**` a Pedidos.

#### Cómo funciona

```mermaid
flowchart LR
  Cli["Web / App Móvil (:8080)"] --> GW["gateway-service (Spring Cloud Gateway)"]
  GW -->|"/api/v1/productos/**"| Cat["catalogo-service :8081"]
  GW -->|"/api/v1/pedidos/**"| Ped["pedidos-service :8082"]
```

1. **Declarar rutas en `application.yml`:** Define `id`, `uri`, `predicates` (`Path=...`) y `filters` (`AddRequestHeader`, `CircuitBreaker`).
2. **Mantener el Gateway delgado:** Enrutamiento, TLS, CORS, rate limiting y validación inicial JWT sí; reglas de negocio de pedidos NO.
3. **Configurar timeouts de borde:** Asegura que el timeout del Gateway es mayor que el de los servicios internos.

#### Conceptos clave
- **API Gateway:** Componente de borde que unifica el acceso a los microservicios manejando enrutamiento, rate limiting, CORS y observabilidad inicial.
- **Predicado de ruta:** Regla (`Path`, `Method`, `Header`) que decide a qué microservicio destino enviar una petición entrante.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p gateway-service/src/main/resources
```

**Paso 2 — Escribe `gateway-service/src/main/resources/application.yml`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```yaml
server:
  port: 8080

spring:
  application:
    name: gateway-service
  cloud:
    gateway:
      routes:
        - id: catalogo-route
          uri: ${CATALOGO_URI:http://localhost:8081}
          predicates:
            - Path=/api/v1/productos/**
        - id: pedidos-route
          uri: ${PEDIDOS_URI:http://localhost:8082}
          predicates:
            - Path=/api/v1/pedidos/**
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
curl -s http://localhost:8080/api/v1/productos/CAF-001
```

El cliente llama siempre a `:8080` sin saber en qué puerto o host corren internamente `catalogo-service` y `pedidos-service`.

**Salida esperada:**
```text
{"sku":"CAF-001","nombre":"Café Aurora 500g","precioCentavos":1490,"activo":true}
```

> **Trampa común:** Convertir el API Gateway en un ESB monolítico lleno de transformaciones de negocio y llamadas a base de datos: lo vuelve un cuello de botella y punto único de fallo.

**Si algo falla:**
- **Conflicto entre `spring-boot-starter-web` y `spring-cloud-starter-gateway` (reactivo):** El Gateway reactivo usa Netty (WebFlux); si quieres Gateway sobre MVC + Virtual Threads usa `spring-cloud-starter-gateway-mvc`.

#### Ejercicio verificable 1
¿Qué tipo de responsabilidades SÍ pertenecen al API Gateway y cuáles NO deben colocarse allí?

**Respuesta esperada:** Sí: enrutamiento, rate limiting, CORS, TLS y trazas de borde; No: reglas de negocio ni acceso directo a bases de datos de dominio

</details>

### Tema 2: Rate Limiting distribuido con Token Bucket en Redis (429 Too Many Requests) · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- proteger todos los microservicios contra picos abusivos o bots limitando tráfico en el borde con `RequestRateLimiter`
- configurar `replenishRate` y `burstCapacity` respaldados por Redis
- definir una `KeyResolver` limpia por cliente autenticado (`principal`) o IP real

**Problema real:** Un bot realiza 5,000 consultas por segundo sobre `/api/v1/productos` tumbando la caché y la base de datos de toda la tienda.

**Modelo mental:** El algoritmo **Token Bucket** en Redis entrega a cada cliente un balde con fichas (`burstCapacity: 20`) que se rellena a ritmo constante (`replenishRate: 10/s`): cada petición gasta 1 ficha y, si el balde se vacía, el Gateway responde `429 Too Many Requests` antes de molestar a los microservicios.

#### Cómo funciona

```mermaid
flowchart LR
  Bot["Cliente / Bot"] --> RL{"Token Bucket Redis (10/s, burst 20)"}
  RL -->|"Tiene ficha"| Svc["catalogo-service (200 OK)"]
  RL -->|"Sin fichas"| R429["429 Too Many Requests"]
```

1. **Definir `KeyResolver` segura:** Usa `userId` del JWT (o IP si es anónimo), nunca una cabecera libre falsificable.
2. **Ajustar `replenishRate` y `burstCapacity`:** Permite ráfagas cortas legítimas al cargar una pantalla pero frena abusos sostenidos.
3. **Devolver cabecera `Retry-After`:** Indica a clientes bien comportados cuántos segundos esperar antes de reintentar.

#### Conceptos clave
- **Token Bucket:** Algoritmo de control de tasa que permite ráfagas acotadas (`burstCapacity`) manteniendo una tasa media sostenida (`replenishRate`).
- **`429 Too Many Requests`:** Código HTTP estándar devuelto cuando un cliente excede su cuota permitida de peticiones.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p gateway-service/src/main/java/com/aurora/gateway
```

**Paso 2 — Escribe `gateway-service/src/main/java/com/aurora/gateway/RateLimitConfig.java`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```java
package com.aurora.gateway;

import java.util.Objects;
import org.springframework.cloud.gateway.filter.ratelimit.KeyResolver;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import reactor.core.publisher.Mono;

@Configuration
public class RateLimitConfig {
    @Bean
    KeyResolver clienteKeyResolver() {
        return exchange -> Mono.just(
            Objects.requireNonNull(exchange.getRequest().getRemoteAddress()).getAddress().getHostAddress()
        );
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
./gradlew compileJava
```

Al conectar `clienteKeyResolver` al filtro `RequestRateLimiter` en `application.yml`, Redis mantiene los contadores consistentes aunque corran múltiples réplicas de `gateway-service`.

**Salida esperada:**
```text
BUILD SUCCESSFUL (exceder la cuota responde HTTP 429)
```

> **Trampa común:** Usar la cabecera `X-Forwarded-For` sin confiar solo en tu balanceador frontal: un atacante puede enviar `X-Forwarded-For: 1.2.3.<aleatorio>` y saltarse el límite.

**Si algo falla:**
- **El rate limiter bloquea a todos los usuarios juntos:** Tu `KeyResolver` está devolviendo siempre la misma IP del balanceador o una constante fija; identifica por `principal`/`sub` del JWT para usuarios autenticados.

#### Ejercicio verificable 2
¿Qué código HTTP debe devolver el API Gateway cuando un cliente supera su cuota en el algoritmo Token Bucket?

**Respuesta esperada:** 429 Too Many Requests

</details>

### Tema 3: Patrón BFF (Backend for Frontend) para web y móvil sin inflar servicios internos · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender cuándo separar un BFF específico (`mobile-bff`, `web-bff`) frente a un único Gateway genérico
- componer respuestas de `catalogo` y `pedidos` en paralelo con degradación parcial
- mantener los microservicios de dominio agnósticos a las pantallas concretas de Android, iOS o Web

**Problema real:** Para satisfacer a Web y Móvil, `pedidos-service` añade 12 flags tipo `?includeCatalogo=true&compactMobile=true` volviéndose inmantenible.

**Modelo mental:** Un **BFF (Backend for Frontend)** es un mesero dedicado a cada cliente (`mobile-bff` para Flutter/iOS/Android, `web-bff` para Angular): consulta en paralelo a los microservicios limpios y sirve el plato exacto para esa pantalla.

#### Cómo funciona

```mermaid
flowchart LR
  Mob["App Flutter"] --> MBFF["mobile-bff (payload compacto)"]
  Web["Panel Angular"] --> WBFF["web-bff (tabla completa)"]
  MBFF & WBFF --> Cat["catalogo-service"]
  MBFF & WBFF --> Ped["pedidos-service"]
```

1. **Mantener servicios internos puros:** `catalogo` y `pedidos` nunca añaden lógica específica de una pantalla móvil.
2. **Agregar en paralelo con timeouts cortos:** El BFF lanza `catalogo` y `pedidos` a la vez (Virtual Threads o `CompletableFuture`) reduciendo la latencia al máximo de los dos, no a la suma.
3. **Permitir degradación parcial:** Si recomendaciones falla, el BFF devuelve el pedido + catálogo intactos sin romper la pantalla.

#### Conceptos clave
- **BFF (Backend for Frontend):** Servicio intermediario diseñado a medida de una experiencia cliente concreta (móvil o web) que agrega y adapta respuestas de microservicios internos.
- **Composición en paralelo:** Ejecución concurrente de consultas independientes para reducir la latencia total de una vista compuesta.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p gateway-service/src/main/java/com/aurora/gateway
```

**Paso 2 — Escribe `gateway-service/src/main/java/com/aurora/gateway/DetalleCompraBff.java`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```java
package com.aurora.gateway;

import java.util.List;

public record DetalleCompraBff(
    String pedidoId,
    String nombreProducto,
    long totalCentavos,
    String estado,
    List<String> sugerencias // vacío si recomendaciones degrada
) {}
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
./gradlew compileJava
```

La app móvil hace 1 solo viaje de red al BFF y recibe exactamente los 5 campos que dibuja en pantalla.

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

**Trampa común:** Duplicar reglas de negocio (cálculo de impuestos o validación de stock) dentro del BFF: el BFF solo compone y adapta presentación, nunca decide reglas de dominio.

**Si algo falla:**
- **El BFF se vuelve lento:** Mide cada llamada con OpenTelemetry (Módulo 16) y confirma que las consultas independientes corren en paralelo, no en serie.

#### Ejercicio verificable 3
¿Cuál es la responsabilidad principal de un BFF (Backend for Frontend) y qué NO debe duplicar?

**Respuesta esperada:** Agregar y adaptar datos a medida de un cliente concreto (web o móvil), sin duplicar reglas de negocio de los microservicios de dominio

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Construir gateway-service (:8080) con Spring Cloud Gateway**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **API Gateway, patrón BFF y rate limiting de borde** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un servicio A llama síncronamente al servicio B sin `timeout` ni `Circuit Breaker`; cuando B se ralentiza, A agota todos sus hilos y cae en cascada.

#### Procedimiento recomendado antes de programar (API Gateway, patrón BFF y rate limiting de borde)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **API Gateway, patrón BFF y rate limiting de borde** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **API Gateway, patrón BFF y rate limiting de borde** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Una API REST robusta valida esquemas de entrada en el borde (DTOs), separa controladores HTTP de la lógica de dominio/servicios, mapea errores a códigos HTTP semánticos (`400`, `404`, `409`, `500`) y evita filtrar detalles internos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Envía peticiones de prueba (válida e inválida) verificando código de estado HTTP, *payload* JSON y cabeceras.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **API Gateway, patrón BFF y rate limiting de borde** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **API Gateway, patrón BFF y rate limiting de borde** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **API Gateway, patrón BFF y rate limiting de borde** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **API Gateway, patrón BFF y rate limiting de borde** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 8](/curso/spring-microservices/8) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 10](/curso/spring-microservices/10).
