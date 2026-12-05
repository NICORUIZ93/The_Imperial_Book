# Módulo 30 · Capstone final: plataforma de microservicios en Node.js

El proyecto final integra todo el recorrido avanzado en Node.js sobre **RutaFlow** (`orders`, `catalog`, `billing`, `notifications`): pasar de prototipos en Express/NestJS a una arquitectura productiva coherente y defendible ante un **ARB**. En este capstone combinas límites claros por Bounded Context, contratos e idempotencia ante entregas duplicadas, observabilidad W3C con resiliencia y seguridad, y optimización cuantitativa de latencia, error rate y coste bajo restricciones cambiantes.

## Objetivos del módulo

- Definir límites claros para `orders`, `catalog`, `billing` y `notifications` documentando ADRs, contexto C4 y ownership de datos exclusivo.
- Garantizar tolerancia a duplicados y entregas **at-least-once** combinando `Idempotency-Key`, Outbox SQL y consumidores idempotentes.
- Integrar controles productivos transversales: sondas `readiness`/`liveness` diferenciadas, Circuit Breaker + timeouts (`AbortSignal.timeout`), JWT criptográfico y trazabilidad OpenTelemetry.
- Justificar recortes de costo (**-30%**) y adaptaciones regionales/regulatorias ante el comité **ARB** apoyado en pruebas de carga y métricas DORA/SLO.

> **De dónde venimos:** En el [Módulo 29: Spring · Capstone Spring](/curso/microservicios/29) cerraste *Capstone con evidencia operativa y defensa arquitectónica*. Ahora abres `~/labs/microservicios/m30` dentro del proyecto **Tienda Aurora distribuida** para dar el siguiente paso lógico: **Ruta Node · Proyecto final: capstone Node microservicios**.

## Aprende construyendo

### Tema 1: Alcance arquitectónico y Bounded Contexts en `RutaFlow` · Avanzado · 240 min

> **Problema real:** Para demostrar experiencia técnica, un equipo divide una app Node en 12 microservicios minúsculos conectados síncronamente: los cambios simples tocan 4 repositorios a la vez y la coordinación consume más horas que el desarrollo.

> **Modelo mental:** Divide únicamente donde existan límites claros de negocio, datos y escalado independiente (`orders`, `catalog`, `billing`, `notifications`), dibujando explícitamente en `arch.mjs` y diagramas C4 qué flujos son síncronos en pantalla vs eventos asíncronos desacoplados.

<details>
<summary>Capa 1: Versión esencial — Definición verificable de fronteras del sistema</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m30` · Archivo/entorno `arch.mjs` · Estado previo: arrancas limpio en `~/labs/microservicios/m30` tras completar la preparación inicial del capítulo · Ejecución: `node arch.mjs`.

```js
// arch.mjs
const rutaFlowSystem = {
  services: [
    { name: 'catalog', db: 'catalog_db', owner: 'team-catalog' },
    { name: 'orders', db: 'orders_db', owner: 'team-orders' },
    { name: 'billing', db: 'billing_db', owner: 'team-billing' },
    { name: 'notifications', db: 'notifications_db', owner: 'team-comms' },
  ],
  asyncEvents: ['OrderCreated', 'PaymentCaptured', 'OrderCancelled'],
  syncContracts: ['GET /catalog/items/:id', 'POST /orders'],
};

const uniqueDbs = new Set(rutaFlowSystem.services.map(s => s.db)).size;
console.log('services:', rutaFlowSystem.services.length, 'isolated-dbs:', uniqueDbs === rutaFlowSystem.services.length);
```

</details>

<details>
<summary>Capa 2: Profundización profesional — ADRs e invariantes de CI desde el día 1</summary>

Cada servicio del capstone mantiene su propio `Dockerfile` multi-stage, migraciones propias y reglas **`dependency-cruiser`** bloqueando dependencias circulares o imports desde `domain/` hacia infraestructura. Las decisiones clave viven versionadas en `docs/adr/`.

</details>

> **Trampa común:** Diseñar arquitectura de microservicios sin esquema de propiedad de datos (*database-per-service*) o multiplicando servicios sin equipos independientes que los operen.

#### Glosario del tema

- **Context Map de RutaFlow**: especificación de qué contextos emiten eventos de dominio, qué endpoints síncronos exponen y qué base de datos pertenece a cada servicio.
- **Autonomía de despliegue**: capacidad de liberar una nueva versión de `billing` sin coordinar reinicios ni migraciones en `orders` o `catalog`.

#### Ejercicio verificable

¿Por qué `POST /orders` consulta `GET /catalog/items/:id` síncronamente con timeout/caché en lugar de esperar una respuesta de ida y vuelta por Kafka solo para mostrar el precio inicial?

<details>
<summary>Ver solución comentada</summary>

Porque validar precio/disponibilidad inicial para confirmar el checkout necesita respuesta inmediata dentro de la experiencia del usuario (`sync` acotado con Redis/timeout), mientras que cobrar, facturar y notificar por correo ocurren asíncronamente desacoplados del navegador.

</details>

---

### Tema 2: Contratos evolutivos, Idempotencia y Mensajería · Avanzado · 240 min

> **Problema real:** Un timeout en pasarela o rebalanceo KafkaJS entrega dos veces `OrderCreated`: `billing` intenta cobrar dos veces y `notifications` envía correos duplicados; además un cambio en el JSON de evento rompe al consumidor sin tests de contrato.

> **Modelo mental:** Todo mensaje o comando crítico en Node.js exige **contrato validado (Zod / Pact)** + **Deduplicación atómica (`SET NX EX` o clave única SQL en Inbox)** + **Outbox transaccional** al publicar desde `orders`, desviando payloads irrecuperables hacia una **DLQ** observable.

<details>
<summary>Capa 1: Versión esencial — Consumidor Node con validación e idempotencia</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m30` · Archivo/entorno `consumer.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/microservicios/m30` · Ejecución: `node consumer.mjs`.

```js
// consumer.mjs
const processed = new Set();

function consumeOrderEvent(event) {
  if (!event?.id || !event?.type) return { status: 'dlq-invalid' };
  if (processed.has(event.id)) return { status: 'duplicate-ignored' };
  processed.add(event.id);
  return { status: 'processed', orderId: event.orderId };
}

console.log(consumeOrderEvent({ id: 'e1', type: 'OrderCreated', orderId: 'o1' }));
console.log(consumeOrderEvent({ id: 'e1', type: 'OrderCreated', orderId: 'o1' }));
console.log(consumeOrderEvent({ type: 'OrderCreated' }));
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Convivencia cero-downtime entre versiones</summary>

Aplica cambios aditivos en eventos y APIs (`status` + `state` temporalmente en transición), valida expectativas entre consumidor `orders` y proveedor `catalog` mediante **Pact**, y relega a una Saga persistente únicamente los flujos distribuidos que requieren compensación semántica real (`RefundPayment` / `ReleaseStock`).

</details>

> **Trampa común:** Posponer Outbox, `Idempotency-Key` y DLQ "hasta después del MVP": el primer incidente real con duplicación financiera cuesta más de corregir que haberlo diseñado limpio desde el inicio.

#### Glosario del tema

- **Dead Letter Queue (DLQ)**: cola de aislamiento donde aterrizan eventos malformados o que agotan reintentos para investigación sin atascar al resto de mensajes sanos.
- **Tolerant Reader**: consumidor que valida únicamente los campos mínimos requeridos ignorando adiciones futuras opcionales.

#### Ejercicio verificable

¿Qué diferencia práctica existe entre ignorar silenciosamente un evento duplicado (`duplicate-ignored`) y mandarlo a la `DLQ` (`dlq-invalid`)?

<details>
<summary>Ver solución comentada</summary>

Un duplicado con `eventId` ya procesado es un comportamiento normal de entrega *at-least-once*: se confirma ACK y se ignora sin error ni alarma. Un evento sin `id`, esquema corrupto o error de negocio permanente no debe reintentarse ni descartarse en silencio: va a la DLQ con alerta para inspeccionar su origen.

</details>

---

### Tema 3: Operabilidad: Observabilidad, Resiliencia y Seguridad · Avanzado · 180 min

> **Problema real:** RutaFlow corre perfecto en `docker compose up` local, pero en Kubernetes un deploy corta peticiones con `502`, una caída temporal de PostgreSQL hace reiniciar todos los pods en bucle y una traza muere al cruzar de HTTP hacia RabbitMQ.

> **Modelo mental:** Tres escudos combinados aseguran operación 24/7: **Resiliencia** (`AbortSignal.timeout`, Circuit Breaker con fallback degradado para catálogo, `SIGTERM` graceful shutdown), **Seguridad** (JWT verificado criptográficamente, `BOLA`/ownership en datos, Helmet/CORS estricto, secretos en Vault/Secret Manager) y **Observabilidad** (Pino JSON con redacción, OpenTelemetry + propagación `traceparent` W3C en colas y métricas `prom-client` incl. Event Loop Lag).

<details>
<summary>Capa 1: Versión esencial — Verificación de probes separadas y auth</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m30` · Archivo/entorno `ops.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/microservicios/m30` · Ejecución: `node ops.mjs`.

```js
// ops.mjs
function readinessStatus({ dbUp, brokerUp }) { return dbUp && brokerUp ? 200 : 503; }
function livenessStatus({ eventLoopResponsive }) { return eventLoopResponsive ? 200 : 500; }
function authorizeOrderAccess(user, orderOwnerId) {
  return Boolean(user) && (user.role === 'ADMIN' || user.id === orderOwnerId);
}

console.log('ready-broker-down:', readinessStatus({ dbUp: true, brokerUp: false }));
console.log('live-broker-down:', livenessStatus({ eventLoopResponsive: true }));
console.log('idor-blocked:', authorizeOrderAccess({ id: 'u1', role: 'USER' }, 'u2'));
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Orden del shutdown en Node + K8s</summary>

Al recibir `SIGTERM`: marca `readiness` como `503` (o deja que el Endpoint controller retire el pod tras un breve margen), deja de aceptar nuevas conexiones con `server.close()`, termina las peticiones en vuelo y cierra ordenadamente pools de PostgreSQL, Redis y consumidores Kafka/AMQP.

</details>

> **Trampa común:** Mezclar dependencias externas en el `livenessProbe` o imprimir cabeceras `Authorization` / contraseñas en los logs JSON de Pino al depurar errores `401`.

#### Glosario del tema

- **Event Loop Health**: vigilancia explícita de retardos del hilo principal JavaScript (`nodejs_eventloop_lag_seconds`) para distinguir saturación síncrona de caídas de red.
- **Graceful Shutdown ordenado**: secuencia inversa en `SIGTERM` -> retirar tráfico -> drenar HTTP -> cerrar consumidores broker -> cerrar pool SQL.

#### Ejercicio verificable

¿Por qué en Node.js al llegar `SIGTERM` debes cerrar primero los consumidores de colas / servidor HTTP y **al final** el pool de PostgreSQL y cliente Redis?

<details>
<summary>Ver solución comentada</summary>

Porque las peticiones HTTP o mensajes de cola que todavía están a mitad de procesarse en vuelo necesitan escribir su confirmación final en PostgreSQL/Redis antes de cerrarse; si apagas las bases primero, abortarás trabajos activos dejando datos inconsistentes.

</details>

---

### Tema 4: Pruebas de carga, restricción sobrevenida y defensa ARB · Experto · 240 min

> **Problema real:** El comité técnico plantea justo antes de producción: *"Debemos reducir la factura de cómputo/telemetría en un 30% manteniendo `p95 < 300 ms` y `error rate < 1%`, y aislar datos personales en región EU"*.

> **Modelo mental:** El ingeniero sénior defiende con números de prueba de carga (**k6 / Autocannon**), métricas reales antes/después y trade-offs escritos en ADRs: aplica **Redis Cache-Aside** para absorber lecturas sin escalar BD, **Load Leveling** por colas para aplanar picos, recorta el **Observability Tax** con Tail Sampling y baja cardinalidad, y separa el Bounded Context `billing` hacia infraestructura regional UE gracias a `database-per-service`.

<details>
<summary>Capa 1: Versión esencial — Evaluador cuantitativo de criterios ARB</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m30` · Archivo/entorno `arch.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 3** dentro de `~/labs/microservicios/m30` · Ejecución: `node arch.mjs`.

```js
// arb.mjs
function evaluateArb({ p95Ms, errorRate, costDelta }) {
  const latencyOk = p95Ms < 300;
  const errorsOk = errorRate < 0.01;
  const costOk = costDelta <= -0.30;
  return {
    approved: latencyOk && errorsOk && costOk,
    latencyOk,
    errorsOk,
    costOk,
  };
}

console.log(evaluateArb({ p95Ms: 185, errorRate: 0.002, costDelta: -0.32 }));
console.log(evaluateArb({ p95Ms: 360, errorRate: 0.002, costDelta: -0.35 }));
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Estructura de defensa ante un ARB</summary>

Prepara siempre cinco evidencias objetivas:
1. **Diagrama C4 actualizado + límites de datos** (`arch.mjs` + `dependency-cruiser` en verde).
2. **Resultados baseline vs optimizado** bajo k6 (`p50`, `p95`, `p99`, `req/s`, consumo RAM/CPU).
3. **Desglose FinOps** (qué ahorra cada medida sin romper el Error Budget).
4. **Plan de fallo y rollback** (cómo degradas elegante y cómo reviertes en < 2 min con ArgoCD/Canary).
5. **ADRs firmados** documentando explícitamente qué riesgos remanentes acepta el negocio.

</details>

> **Trampa común:** Defender decisiones ante un ARB diciendo *"creo que aguanta bastante"* sin benchmarks p95 medidos ni estrategia explícita ante degradación de dependencias o recortes de presupuesto.

#### Glosario del tema

- **Test de carga (k6 / Autocannon)**: simulación controlada de usuarios y rampas de tráfico recurrentes para descubrir cuellos de botella (pool SQL, Event Loop lag, p99) antes que el tráfico real.
- **Trade-off explícito**: balance consciente y documentado en ADR donde cada ventaja obtenida (latencia, coste, autonomía) enumera exactamente qué complejidad o limitación asume a cambio.

#### Ejercicio verificable

Durante una prueba de carga k6 en RutaFlow descubres que los pods de `orders` tienen solo 20% de CPU usada pero el `p95` salta de 60 ms a 1.800 ms bajo 400 req/s: ¿qué dos métricas debes revisar inmediatamente antes de subir réplicas?

<details>
<summary>Ver solución comentada</summary>

Primero **`nodejs_eventloop_lag_seconds`** (para comprobar si algún parsing/validación/JSON pesado congela el hilo JS en un único núcleo) y segundo **latencia y cola de espera del pool PostgreSQL (`pg.Pool` waitingCount / slow queries)**, ya que añadir réplicas Node cuando el cuello está en locks SQL solo agravará la latencia.

</details>

---

## Cierre del módulo

Con este capstone cierras el dominio completo de microservicios modernos en Node.js: diseño estricto por Bounded Contexts y `database-per-service`, mensajería resiliente con Outbox, Sagas e idempotencia real, observabilidad OpenTelemetry + Pino + `prom-client`, seguridad multicapa y defensa técnica cuantitativa basada en métricas SLO, FinOps y ADRs.

> **Hacia dónde vamos:** ¡Ruta completada de cero a experto! Con *Capstone con defensa arquitectónica* cierras el proyecto integral **Tienda Aurora distribuida** en `~/labs/microservicios`, listo para demostrarlo con pruebas reproducibles y portafolio profesional.
