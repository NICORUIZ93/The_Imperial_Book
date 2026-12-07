# Módulo 15: Proyecto final: capstone Spring microservicios (aurora-ms)

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Proyecto final: capstone Spring microservicios (aurora-ms)**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Orquestación completa de aurora-ms (4 microservicios + PostgreSQL + Redis + Kafka)**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Proyecto final: capstone Spring microservicios (aurora-ms)**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Pasar de un monolito a microservicios intercambia llamadas en memoria por **llamadas de red no confiables** con latencia variable y fallos parciales. Por ello cada servicio debe ser dueño exclusivo de sus datos, protegerse con *timeouts*, *circuit breakers* y consistencia eventual (Sagas/Outbox) en lugar de transacciones distribuidas bloqueantes. En este módulo aplicas exactamente ese principio al trabajar con **Proyecto final: capstone Spring microservicios (aurora-ms)**.

**Ficha conceptual (las 5 preguntas clave para Proyecto final: capstone Spring microservicios (aurora-ms)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Proyecto final: capstone Spring microservicios (aurora-ms)** dentro de `spring-microservices`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Proyecto final: capstone Spring microservicios (aurora-ms)** en proyectos de spring microservices. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `spring-microservices`. |
| **Por qué se aplica aquí** | Porque dominar **Proyecto final: capstone Spring microservicios (aurora-ms)** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Proyecto final: capstone Spring microservicios (aurora-ms)**. |


### Tema 1: Orquestación completa de aurora-ms (4 microservicios + PostgreSQL + Redis + Kafka) · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- unir `gateway-service` (:8080), `catalogo-service` (:8081), `pedidos-service` (:8082) y `pagos-service` (:8083) en un solo `compose.yaml`
- verificar la independencia de bases de datos (`aurora_catalogo`, `aurora_pedidos`, `aurora_pagos`) y healthchecks de arranque
- comprobar el flujo de compra completo desde `:8080` hasta confirmación de pago

**Problema real:** Muchos estudiantes conocen teoría de microservicios pero nunca han visto una petición real cruzar Gateway -> Pedidos -> Catalogo -> Outbox -> Kafka -> Pagos con bases aisladas y pruebas de fallo.

**Modelo mental:** `compose.yaml` es el escenario de ensayo general completo de `aurora-ms`: con un comando levantas la flota entera, creas pedidos, apagas un servicio a propósito y observas cómo el resto sobrevive.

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

#### Conceptos clave
- **Topología multi-servicio:** Mapa completo de servicios, bases de datos exclusivas, caché y broker que conforman `aurora-ms`.
- **Prueba de humo distribuida:** Verificación rápida punta a punta que confirma que todos los servicios se comunican correctamente tras levantar el entorno.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Topología compose-aurora-ms.yaml validada sin errores
```

> **Trampa común:** Publicar los puertos de todas las bases de datos y servicios internos hacia `0.0.0.0` en producción: solo `gateway-service` debe exponerse al exterior.

**Si algo falla:**
- **Un microservicio se reinicia 2 veces antes de conectar a PostgreSQL:** Asegúrate de que `depends_on` usa `condition: service_healthy` y no solo el nombre del servicio.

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

**Problema real:** Un equipo configura Resilience4j y Outbox pero jamás ensaya apagar un contenedor; el día de un incidente real descubren que el timeout era demasiado largo y el fallback lanzaba `NullPointerException`.

**Modelo mental:** Una prueba de caos controlada es un simulacro de incendio: apagas `catalogo-service` a propósito en local para comprobar en vivo que el Circuit Breaker abre a tiempo y que, al encenderlo de nuevo, el sistema se autorrecupera solo (`HALF_OPEN -> CLOSED`).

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

#### Conceptos clave
- **Chaos Engineering (Game Day):** Experimentación controlada inyectando fallos reales (detener un contenedor, inyectar latencia) para verificar hipótesis de resiliencia.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Sintaxis verificada; en ejecución ambas llamadas con gameday-001 retornan el mismo pedidoId
```

> **Trampa común:** Probar solo en un entorno perfecto donde nada falla y asumir que Resilience4j o Outbox funcionarán el día del incidente.

**Si algo falla:**
- **El Circuit Breaker no se recupera solo:** Revisa `waitDurationInOpenState` y `automaticTransitionFromOpenToHalfOpenEnabled: true`.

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

**Problema real:** Muchos portafolios muestran solo un CRUD sin pruebas de fallo, sin ADRs ni observabilidad, fallando en entrevistas técnicas de arquitectura backend.

**Modelo mental:** Tu diferenciador como ingeniero senior no es saber 20 anotaciones de memoria: es saber explicar **qué falla en red**, **qué compromiso arquitectónico elegiste** y **cómo demostrarlo con pruebas reproducibles**.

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

#### Conceptos clave
- **Entrevista de diseño de sistemas:** Evaluación técnica centrada en límites de dominio, consistencia, escalabilidad, resiliencia y trade-offs reales.
- **Runbook operativo:** Guía paso a paso para diagnosticar y mitigar incidentes (DLT creciendo, Circuit Breaker abierto, réplicas OOMKilled).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Documentación final de aurora-ms lista
```

**Trampa común:** Presentar una arquitectura compleja sin saber justificar por qué cada componente existe y qué costo operativo introduce.

**Si algo falla:**
- **Duda sobre siguiente paso:** Puedes profundizar en [Kubernetes](/curso/kubernetes/0), [Observabilidad](/curso/observabilidad/0) o comparar con la Ruta Node de este mismo curso.

#### Ejercicio verificable 3
¿Qué tres elementos en tu repositorio demuestran madurez real en microservicios más allá de que el código compile?

**Respuesta esperada:** Pruebas automatizadas con Testcontainers/ArchUnit, ADRs con trade-offs y una prueba de caos verificando resiliencia e idempotencia

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Orquestación completa de aurora-ms (4 microservicios + PostgreSQL + Redis + Kafka)**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Proyecto final: capstone Spring microservicios (aurora-ms)** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un servicio A llama síncronamente al servicio B sin `timeout` ni `Circuit Breaker`; cuando B se ralentiza, A agota todos sus hilos y cae en cascada.

#### Procedimiento recomendado antes de programar (Proyecto final: capstone Spring microservicios (aurora-ms))

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Proyecto final: capstone Spring microservicios (aurora-ms)** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Proyecto final: capstone Spring microservicios (aurora-ms)** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En desarrollo móvil, la UI declarativa reacciona a un estado inmutable expuesto por el ViewModel/Controller, ejecutando E/S fuera del hilo principal (coroutines/async-await) para mantener 60–120 fps sin bloquear la interfaz.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica ciclo de vida (rotación/background), manejo de estados *loading/error/data* y ausencia de fugas en el hilo UI.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Proyecto final: capstone Spring microservicios (aurora-ms)** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Proyecto final: capstone Spring microservicios (aurora-ms)** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Proyecto final: capstone Spring microservicios (aurora-ms)** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Proyecto final: capstone Spring microservicios (aurora-ms)** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 14](/curso/spring-microservices/14) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Completaste todos los módulos de **spring-microservices**.
