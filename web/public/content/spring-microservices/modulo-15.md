# Módulo 15: Proyecto final: capstone Spring microservicios (aurora-ms)

> **De dónde venimos:** En el [Módulo 14: Migración y anti-patrones](/curso/spring-microservices/14) dejaste listo en `~/labs/spring-microservices/aurora-spring-ms`: *Plan de extracción incremental Strangler Fig desde monolito a catalogo-service con tráfico sombra y rollback*. Seguimos trabajando dentro de **la misma carpeta `~/labs/spring-microservices/aurora-spring-ms`** de **Tienda Aurora Microservicios (aurora-ms)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Ruta Spring · Proyecto final: capstone Spring microservicios (aurora-ms)**.

## Aprende construyendo

### Tema 1: Orquestación completa de aurora-ms (4 microservicios + PostgreSQL + Redis + Kafka) · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- unir `gateway-service` (:8080), `catalogo-service` (:8081), `pedidos-service` (:8082) y `pagos-service` (:8083) en un solo `compose.yaml`
- verificar la independencia de bases de datos (`aurora_catalogo`, `aurora_pedidos`, `aurora_pagos`) y healthchecks de arranque
- comprobar el flujo de compra completo desde `:8080` hasta confirmación de pago

> **Antes de empezar:** En este capstone conectas todos los bloques construidos desde el Módulo 0 hasta el Módulo 28 en un sistema distribuido reproducible en tu propia máquina.

> **Problema real:** Muchos estudiantes conocen teoría de microservicios pero nunca han visto una petición real cruzar Gateway -> Pedidos -> Catalogo -> Outbox -> Kafka -> Pagos con bases aisladas y pruebas de fallo.

> **Modelo mental:** `compose.yaml` es el escenario de ensayo general completo de `aurora-ms`: con un comando levantas la flota entera, creas pedidos, apagas un servicio a propósito y observas cómo el resto sobrevive.

#### Cómo funciona

```mermaid
flowchart LR
  Cli["curl :8080"] --> GW["gateway :8080 (Rate Limit Redis)"]
  GW --> Cat["catalogo :8081 (Redis + PG)"]
  GW --> Ped["pedidos :8082 (Resilience4j + Outbox PG)"]
  Ped -->|"Kafka aurora.pedidos"| Pag["pagos :8083 (Inbox PG)"]
```

1. **Definir redes y healthchecks en `compose.yaml`:** Cada servicio arranca solo cuando su base y Kafka están `service_healthy`.
2. **Inyectar configuración por variables de entorno:** Cero contraseñas ni `localhost` fijos en los JARs compilados.
3. **Verificar todos los `/actuator/health`:** Los 4 servicios reportan `UP` antes de disparar el flujo de compra.

#### Glosario del tema
- **Topología multi-servicio:** Mapa completo de servicios, bases de datos exclusivas, caché y broker que conforman `aurora-ms`.
- **Prueba de humo distribuida:** Verificación rápida punta a punta que confirma que todos los servicios se comunican correctamente tras levantar el entorno.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/spring-microservices/aurora-spring-ms` · Archivo que creas o editas ahora: `compose-aurora-ms.yaml` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/spring-microservices/aurora-spring-ms`: `catalogo-service/build.gradle.kts` · Comando para probarlo: `docker compose -f compose-aurora-ms.yaml config`.

Asegúrate de estar dentro de `~/labs/spring-microservices/aurora-spring-ms` y En `~/labs/spring-microservices/aurora-spring-ms`, declara la topología completa en `compose-aurora-ms.yaml`:

```yaml
services:
  redis:
    image: redis:7-alpine
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      retries: 5
  pedidos-db:
    image: postgres:16-alpine
    environment: { POSTGRES_DB: aurora_pedidos, POSTGRES_USER: pedidos, POSTGRES_PASSWORD: pedidos }
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U pedidos -d aurora_pedidos"]
      interval: 5s
      retries: 5
  gateway-service:
    image: aurora-gateway:1.0.0
    ports: ["8080:8080"]
    environment:
      CATALOGO_URI: http://catalogo-service:8081
      PEDIDOS_URI: http://pedidos-service:8082
    depends_on:
      redis: { condition: service_healthy }
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
docker compose -f compose-aurora-ms.yaml config
```

Usar `condition: service_healthy` evita fallos de carrera al arrancar y garantiza comunicación interna limpia por DNS de Docker.

> **Salida esperada:**
> ```text
> Topología compose-aurora-ms.yaml validada sin errores
> ```

> **Trampa común:** Publicar los puertos de todas las bases de datos y servicios internos hacia `0.0.0.0` en producción: solo `gateway-service` debe exponerse al exterior.

> **Si algo falla:**
> - **Un microservicio se reinicia 2 veces antes de conectar a PostgreSQL:** Asegúrate de que `depends_on` usa `condition: service_healthy` y no solo el nombre del servicio.

> **Dudas frecuentes:**
> - *¿Cuánta RAM necesita correr esto en local?* Con `-Xmx256m` por servicio Java y contenedores Alpine, toda la pila corre holgadamente en 4–6 GB de RAM.

#### Ejercicio verificable 1
En `aurora-ms` en producción, ¿cuál de los 4 servicios debe exponerse al tráfico externo de clientes y por qué?

**Respuesta esperada:** Solo gateway-service, para centralizar TLS, rate limiting y control de borde manteniendo aislados los servicios internos

</details>

### Tema 2: Prueba de caos controlada: apagar catalogo-service y verificar resiliencia + idempotencia · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- detener deliberadamente `catalogo-service` (`docker compose stop catalogo-service`) mientras `aurora-ms` recibe peticiones
- observar la apertura del Circuit Breaker en `pedidos-service` sin caídas en cascada
- verificar que reenviar la misma `Idempotency-Key` y eventos duplicados en Kafka mantiene cero duplicados en `pagos-service`

> **Antes de empezar:** La resiliencia que nunca se prueba con un fallo real solo existe en los diagramas.

> **Problema real:** Un equipo configura Resilience4j y Outbox pero jamás ensaya apagar un contenedor; el día de un incidente real descubren que el timeout era demasiado largo y el fallback lanzaba `NullPointerException`.

> **Modelo mental:** Una prueba de caos controlada es un simulacro de incendio: apagas `catalogo-service` a propósito en local para comprobar en vivo que el Circuit Breaker abre a tiempo y que, al encenderlo de nuevo, el sistema se autorrecupera solo (`HALF_OPEN -> CLOSED`).

#### Cómo funciona

```mermaid
flowchart LR
  Run["1. Flujo sano (201 Created)"] --> Kill["2. docker compose stop catalogo-service"]
  Kill --> Obs["3. CircuitBreaker OPEN + fallback controlado"]
  Obs --> Rec["4. docker compose start catalogo-service -> autorrecuperación CLOSED"]
```

1. **Ejecutar compra normal con `Idempotency-Key`:** Confirmar `201 Created`, evento en Kafka y registro único en `pagos-service`.
2. **Provocar fallo controlado:** `docker compose stop catalogo-service` y observar métricas `/actuator/circuitbreakers`.
3. **Validar recuperación automática:** Arrancar `catalogo-service` y comprobar que tras `waitDurationInOpenState` el tráfico vuelve a fluir sin reiniciar `pedidos-service`.

#### Glosario del tema
- **Chaos Engineering (Game Day):** Experimentación controlada inyectando fallos reales (detener un contenedor, inyectar latencia) para verificar hipótesis de resiliencia.
- **Autorrecuperación (*self-healing*):** Capacidad del sistema de volver a estado normal automáticamente una vez que la dependencia caída regresa.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/spring-microservices/aurora-spring-ms` · Archivo que creas o editas ahora: `scripts/game-day-aurora.sh` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/spring-microservices/aurora-spring-ms`: `catalogo-service/build.gradle.kts` · Comando para probarlo: `bash -n scripts/game-day-aurora.sh`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p scripts
```

**Paso 2 — Escribe `scripts/game-day-aurora.sh`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
#!/usr/bin/env bash
set -euo pipefail

echo "1. Verificar salud a través del Gateway"
curl -sf http://localhost:8080/api/v1/productos/CAF-001 && echo ""

echo "2. Crear pedido con Idempotency-Key (2 envíos -> 1 solo pedido)"
curl -sf -X POST http://localhost:8080/api/v1/pedidos \
  -H "Content-Type: application/json" -H "Idempotency-Key: gameday-001" \
  -d '{"sku":"CAF-001","unidades":2,"precioUnitarioCentavos":1490}' && echo ""

curl -sf -X POST http://localhost:8080/api/v1/pedidos \
  -H "Content-Type: application/json" -H "Idempotency-Key: gameday-001" \
  -d '{"sku":"CAF-001","unidades":2,"precioUnitarioCentavos":1490}' && echo ""
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
bash -n scripts/game-day-aurora.sh
```

El script valida el camino feliz y la idempotencia; tras confirmar que pasa, detienes `catalogo-service` para verificar la apertura del Circuit Breaker y su posterior recuperación.

> **Salida esperada:**
> ```text
> Sintaxis verificada; en ejecución ambas llamadas con gameday-001 retornan el mismo pedidoId
> ```

> **Trampa común:** Probar solo en un entorno perfecto donde nada falla y asumir que Resilience4j o Outbox funcionarán el día del incidente.

> **Si algo falla:**
> - **El Circuit Breaker no se recupera solo:** Revisa `waitDurationInOpenState` y `automaticTransitionFromOpenToHalfOpenEnabled: true`.

> **Dudas frecuentes:**
> - *¿Debo hacer pruebas de caos en producción desde el primer día?* Empieza siempre en local y staging hasta tener observabilidad completa y confianza en los runbooks.

#### Ejercicio verificable 2
¿Qué dos comportamientos demuestra una prueba de caos al detener y luego reiniciar `catalogo-service`?

**Respuesta esperada:** Que el Circuit Breaker aísla el fallo sin tumbar pedidos-service y que el sistema se autorrecupera solo al volver catalogo-service

</details>

### Tema 3: Auditoría final de la Ruta Spring y cierre de portafolio · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- verificar la matriz completa de producción: seguridad Zero-Trust, trazas W3C, Outbox/Inbox, ArchUnit y manifiestos Kubernetes
- documentar la arquitectura C2, los ADRs y el reporte del Game Day en el repositorio final
- presentar decisiones técnicas reales (por qué Outbox, por qué REST vs gRPC, por qué Canary) con criterio de ingeniero senior

> **Antes de empezar:** Al terminar estos 16 módulos de la Ruta Spring has construido cada capa desde tu primer microservicio `:8081` hasta una arquitectura distribuida observable, resiliente y desplegable en Kubernetes.

> **Problema real:** Muchos portafolios muestran solo un CRUD sin pruebas de fallo, sin ADRs ni observabilidad, fallando en entrevistas técnicas de arquitectura backend.

> **Modelo mental:** Tu diferenciador como ingeniero senior no es saber 20 anotaciones de memoria: es saber explicar **qué falla en red**, **qué compromiso arquitectónico elegiste** y **cómo demostrarlo con pruebas reproducibles**.

#### Cómo funciona

```mermaid
flowchart LR
  Done["aurora-ms completado"] --> A["Contratos + BD propia + Testcontainers"]
  Done --> B["Resilience4j + Gateway + Zero-Trust"]
  Done --> C["Outbox/CDC + Sagas + OpenTelemetry + K8s"]
```

1. **Ejecutar `./gradlew clean check` en los 4 servicios:** Asegura que unitarios, ArchUnit, MockMvc y Testcontainers pasan al 100 %.
2. **Adjuntar el diagrama C2 y ADRs en `README.md`:** Resume la arquitectura de `aurora-ms` en una lectura de 2 minutos.
3. **Conservar evidencias del Game Day:** Captura de una traza `traceId` cruzando `gateway -> pedidos -> catalogo` y estado del Circuit Breaker.

#### Glosario del tema
- **Entrevista de diseño de sistemas:** Evaluación técnica centrada en límites de dominio, consistencia, escalabilidad, resiliencia y trade-offs reales.
- **Runbook operativo:** Guía paso a paso para diagnosticar y mitigar incidentes (DLT creciendo, Circuit Breaker abierto, réplicas OOMKilled).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/spring-microservices/aurora-spring-ms` · Archivo que creas o editas ahora: `README.md` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/spring-microservices/aurora-spring-ms`: `catalogo-service/build.gradle.kts` · Comando para probarlo: `cat README.md`.

Asegúrate de estar dentro de `~/labs/spring-microservices/aurora-spring-ms` y Resumen ejecutivo recomendado para el `README.md` raíz de `~/labs/spring-microservices/aurora-spring-ms`:

```markdown
# Tienda Aurora Microservicios (aurora-ms - Ruta Spring)
- **Servicios:** `gateway-service` (:8080), `catalogo-service` (:8081), `pedidos-service` (:8082), `pagos-service` (:8083).
- **Patrones aplicados:** Database per Service, Idempotency-Key, Resilience4j, Zero-Trust JWT/JWKS, Transactional Outbox + Debezium CDC, Sagas, OpenTelemetry y Kubernetes Canary.
- **Verificación:** `./gradlew clean check` + `docker compose -f compose-aurora-ms.yaml up -d` + `bash scripts/game-day-aurora.sh`.
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
cat README.md
```

Con este repositorio completo y verificable cierras la Ruta Spring de Microservicios de cero a nivel profesional.

> **Salida esperada:**
> ```text
> Documentación final de aurora-ms lista
> ```

> **Trampa común:** Presentar una arquitectura compleja sin saber justificar por qué cada componente existe y qué costo operativo introduce.

> **Si algo falla:**
> - **Duda sobre siguiente paso:** Puedes profundizar en [Kubernetes](/curso/kubernetes/0), [Observabilidad](/curso/observabilidad/0) o comparar con la Ruta Node de este mismo curso.

> **Dudas frecuentes:**
> - *¿Qué fue lo más importante aprendido en esta ruta?* Que los microservicios resuelven problemas de escala organizacional y técnica a cambio de consistencia eventual y operación distribuida, y que cada fallo de red debe diseñarse y probarse desde el principio.

#### Ejercicio verificable 3
¿Qué tres elementos en tu repositorio demuestran madurez real en microservicios más allá de que el código compile?

**Respuesta esperada:** Pruebas automatizadas con Testcontainers/ArchUnit, ADRs con trade-offs y una prueba de caos verificando resiliencia e idempotencia

</details>

> **Hacia dónde vamos:** Completaste el recorrido de cero a master de **Tienda Aurora Microservicios (aurora-ms)** dentro de `~/labs/spring-microservices/aurora-spring-ms` con *Sistema distribuido aurora-ms levantado con docker compose up verificando flujo completo, fallback ante caída de catalogo y trazabilidad OpenTelemetry* verificado y listo para portafolio o producción.
