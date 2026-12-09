# Migración del curso Microservicios con Spring Boot al formato nuevo

Mismo pedido que Spring Boot: «todos los temas deben ser reales, comprobables». El curso actual (`/home/claude/wt/web/public/content/spring-microservices/modulo-0..15.md`, track `src/app/tracks/spring-microservices.track.ts`) tiene formato viejo (capas, ejercicios, 3 temas). **Se reescribe completo.**

Sigue, en este orden: `/tmp/stage/INSTRUCCIONES-SB.md` (todo lo de Spring Boot aplica: formato, Docker, espejos, rutas `~/`, limpieza, disco, no `./gradlew --stop`), `/tmp/stage/INSTRUCCIONES-COMPRUEBA.md` (cada tema termina con «#### Comprueba que funciona») y los archivos que esos referencian. Capítulos modelo ya publicados: `public/content/spring-boot/modulo-9.md`, `modulo-12.md` y `modulo-18.md`.

Cambios respecto a INSTRUCCIONES-SB:
- **Sin línea «**Fuente:**»** ni frases de «probado», «salida real», fechas de prueba. La cabecera del capítulo es `# Módulo N: <título>` + `**Objetivo:** …` + una línea de dónde trabajar.
- Cada tema: `#### Explicación` (Qué es / Para qué sirve / Cómo se hace), `#### Ejemplos` (con ```animacion + 2–4 ejemplos con archivos completos y ```salida), `#### Comprueba que funciona`. Valida con `/home/claude/wt/web/scripts/quality-rules.mjs` (ya acepta y exige la sección): debe dar `[]`.
- Proyecto: **`reparto-ms`**, el `reparto-api` del curso Spring Boot partido en servicios (`/tmp/stage/sb-base/fin-cap12` es el punto de partida; léelo y su `LEEME-cap12.md`). Servicios: `pedidos-service` (8081), `conductores-service` (8082), `notificaciones-service` (8083) y, cuando llegue, `gateway` (8080). Paquetes `co.reparto.<servicio>`. Un repositorio Gradle multiproyecto (`settings.gradle.kts` con los servicios) y un `compose.yaml` en la raíz que crece.
- Versiones: Spring Boot 4.2.0. Para Spring Cloud usa el *release train* compatible con Boot 4.2 que exista de verdad (compruébalo en start.spring.io / `https://start.spring.io/actuator/info`); si un proyecto de Spring Cloud no tiene versión compatible, dilo y usa la alternativa que sí funcione.
- Puertos: para no chocar con otros agentes usa en tu laboratorio otros puertos reales si hace falta, pero muestra en las salidas los del curso.
- Disco: quedan ~4,7 GB. Antes de bajar imágenes grandes (Zipkin, Kubernetes/kind) borra lo tuyo que ya no uses. Las imágenes que ya están: postgres:17-alpine, redis:8-alpine, rabbitmq:4-management-alpine, apache/kafka:4.1.1, eclipse-temurin:25-jre, nginx, mailpit. Reutilízalas.

## Temario (capítulos 0 a 15)

- **0 · Qué es un microservicio:** monolito y microservicios (y el monolito modular), Bounded Context (contexto delimitado), partir reparto-api: el mapa de servicios (mermaid), el primer servicio `pedidos-service`, el segundo servicio `conductores-service` y el proyecto multiproyecto, El error más común: dos servicios en el mismo puerto.
- **1 · Una base de datos por servicio:** el patrón Database per Service, PostgreSQL por servicio con Docker Compose, Flyway en cada servicio, referencias entre servicios por id (sin claves foráneas cruzadas), El error más común: un servicio lee la tabla de otro.
- **2 · Comunicación síncrona:** `RestClient` entre servicios, HTTP Interface (`@HttpExchange`), timeouts de conexión y de lectura, propagar errores (`ProblemDetail`), El error más común: Connection refused con el otro servicio apagado.
- **3 · Comunicación asíncrona con eventos:** eventos de dominio (`PedidoCreado`, `PedidoEntregado`), publicar con Kafka desde `pedidos-service`, consumir en `notificaciones-service`, el contrato del evento (JSON versionado), El error más común: el consumidor no conoce el tipo del mensaje.
- **4 · Service Discovery y configuración centralizada:** Service Discovery (Eureka Server y cliente), balanceo con `@LoadBalanced`, Spring Cloud Config Server, perfiles por entorno, El error más común: el servicio no aparece registrado.
- **5 · API Gateway:** Spring Cloud Gateway, rutas y predicados, filtros, rate limiting con Redis (429), el patrón BFF (Backend for Frontend), El error más común: la ruta no coincide (404 del gateway).
- **6 · Resiliencia:** Circuit Breaker con Resilience4j (CLOSED, OPEN, HALF_OPEN), Retry con espera, TimeLimiter, Bulkhead, Fallback, El error más común: reintentos que tumban al servicio que ya estaba mal.
- **7 · Seguridad entre servicios:** un Authorization Server para todos, cada servicio como resource server (JWKS), propagar el token entre servicios, BOLA (autorización por recurso), token de servicio a servicio (client credentials), El error más común: el token no viaja en la llamada interna.
- **8 · Observabilidad distribuida:** trazas con Micrometer Tracing y OpenTelemetry, `traceparent` (W3C), ver la traza en Zipkin, métricas con Prometheus (`/actuator/prometheus`), logs correlacionados con traceId, El error más común: la traza se corta entre servicios.
- **9 · Pruebas en microservicios:** la pirámide de pruebas distribuida, Testcontainers con varios contenedores, pruebas de contrato con Spring Cloud Contract (o Pact, la que funcione), prueba de punta a punta con Docker Compose, El error más común: el contrato cambió y nadie se enteró.
- **10 · Consistencia: Outbox e idempotencia:** el problema de la escritura doble, Transactional Outbox, consumidor idempotente, Dead Letter Topic y reproceso, El error más común: el mensaje duplicado.
- **11 · Sagas:** qué es una saga, coreografía con eventos, orquestación, compensaciones, evolución de contratos (Expand and Contract), El error más común: la compensación que falla.
- **12 · Contenedores y Docker Compose:** imagen por servicio (capas, `bootBuildImage` o Dockerfile), compose con todo el sistema, healthchecks y `depends_on`, variables de entorno por servicio, El error más común: el servicio arranca antes que su base de datos.
- **13 · Kubernetes:** clúster local con kind (o k3d), Deployment y Service, ConfigMap y Secret, probes de liveness y readiness con Actuator, Helm (un chart sencillo), El error más común: CrashLoopBackOff. Si de verdad no corre aquí, reemplázalo por lo más cercano que sí corra y dilo.
- **14 · Del monolito a microservicios:** el patrón Strangler Fig con el gateway, anti-patrones (monolito distribuido, servicios anémicos, base compartida), Spring Modulith como paso intermedio, cuándo NO usar microservicios, El error más común: partir por capas técnicas en vez de por negocio.
- **15 · Proyecto final:** reparto-ms completo en Docker Compose: gateway, seguridad, tres servicios, Kafka, trazas; el flujo crear → asignar → entregar → notificar con `curl` y la traza completa; pruebas en verde.

Cada capítulo empieza con «Dónde estamos» (párrafo + mermaid). 5–8 temas por capítulo.

## Entrega

- `/tmp/stage/out-ms/modulo-N.md`, `/tmp/stage/out-ms/microservicios-NN.ts` (claves `msNN-…`, constantes `MSNN_…`) + `.json` (`[clave, título, CONSTANTE]`), `/tmp/stage/out-ms/track-<parte>.txt` (mismo formato que `/tmp/stage/out-sb/track-sb-b.txt`).
- Estado del proyecto al final de tu parte en `/tmp/stage/ms-base/fin-capN` con un `LEEME.md` de nombres, puertos y migraciones, para la parte siguiente.
- Reporte final breve: qué se ejecutó, qué se cambió y por qué.
