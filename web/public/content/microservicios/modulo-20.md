# Módulo 20 · Mensajería y patrones avanzados de datos en Node.js

La mensajería asíncrona desacopla disponibilidad y carga entre microservicios Node.js, pero exige resolver entrega **at-least-once**, duplicados, mensajes venenosos y consistencia eventual. Este módulo reúne los patrones productivos clave: **Publisher Confirms + Manual Acks**, **deduplicación atómica en Redis**, **Sagas con NestJS/CQRS y compensaciones idempotentes**, **Event Sourcing append-only**, **proyecciones materializadas** optimizadas y separación **CQRS** cuando la escala realmente lo justifica.

## Objetivos del módulo

- Blindar colas RabbitMQ (`amqplib`) combinando **Publisher Confirms**, `ack` manual tras commit, `prefetch` acotado y DLQ.
- Garantizar procesamiento idempotente entre múltiples réplicas mediante `SET NX EX` atómico en Redis o tabla Inbox SQL.
- Orquestar Sagas con pasos compensatorios seguros ante múltiples reintentos (`refund` / `release` idempotente).
- Evaluar cuándo **Event Sourcing**, **Proyecciones materializadas** y **CQRS** resuelven dolor real frente a CRUD estándar.

> **De dónde venimos:** En el [Módulo 19: Node · Gateway y BFF](/curso/microservicios/19) cerraste *Edge fino, observable y resiliente*. Ahora abres `~/labs/microservicios/m20` dentro del proyecto **Tienda Aurora distribuida** para dar el siguiente paso lógico: **Ruta Node · Mensajería y patrones de datos en Node**.

## Aprende construyendo

### Tema 1: RabbitMQ: Publisher Confirms y Consumer Acks · Avanzado · 150 min

> **Problema real:** Un productor Node envía un evento a RabbitMQ y asume éxito sin usar Publisher Confirms mientras el broker cae brevemente; y un consumidor usa `autoAck: true`, muriendo antes de guardar en BD y perdiendo el pedido para siempre.

> **Modelo mental:** Garantizar cero pérdidas exige doble apretón de manos: **Publisher Confirms** asegura en el productor que RabbitMQ guardó el mensaje en disco/quórum; **`channel.ack(msg)` manual después de confirmar en BD** asegura en el consumidor que el trabajo terminó antes de borrar el mensaje de la cola (desviando mensajes corruptos tras N intentos a un **DLX / DLQ**).

<details>
<summary>Capa 1: Versión esencial — Simulación Confirm + Ack/Nack + DLQ en Node</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m20` · Archivo/entorno `ack.mjs` · Estado previo: arrancas limpio en `~/labs/microservicios/m20` tras completar la preparación inicial del capítulo · Ejecución: `node ack.mjs`.

```js
// ack.mjs
class BrokerSim {
  constructor() { this.queue = []; this.dlq = []; }
  publish(msg) {
    this.queue.push({ ...msg, attempts: 0 });
    return { confirmed: true };
  }
  consume(handler) {
    const msg = this.queue.shift();
    if (!msg) return null;
    try {
      handler(msg);
      return 'ack';
    } catch (e) {
      msg.attempts++;
      if (msg.attempts >= 2) {
        this.dlq.push({ ...msg, error: e.message });
        return 'dlq';
      }
      this.queue.push(msg);
      return 'nack-retry';
    }
  }
}

const b = new BrokerSim();
console.log('confirmed:', b.publish({ id: 'm1' }).confirmed);
console.log(b.consume(() => { throw new Error('bad-payload'); }));
console.log(b.consume(() => { throw new Error('bad-payload'); }));
console.log('dlq-count:', b.dlq.length);
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Quorum Queues y `nack(..., requeue = false)`</summary>

1. Usa **Quorum Queues** en clústeres RabbitMQ modernos (`'x-queue-type': 'quorum'`) frente a antiguas mirrored queues deprecadas.
2. En fallos permanentes de deserialización o validación, llama a **`channel.nack(msg, false, false)`** (`requeue: false`) para enviar directamente al **Dead Letter Exchange (DLX)** en vez de `requeue: true` en bucle infinito a 10.000 msg/s.

</details>

> **Trampa común:** Usar `channel.nack(msg, false, true)` (`requeue = true`) cuando falla el código de negocio o el JSON es inválido: crea un bucle cerrado instantáneo al 100% de CPU.

#### Glosario del tema

- **Publisher Confirms**: confirmación asíncrona del broker RabbitMQ al emisor indicando que aceptó y persistió el mensaje en sus colas.
- **DLX / DLQ (Dead Letter Exchange/Queue)**: ruta y cola auxiliar donde aterrizan mensajes rechazados sin `requeue` o tras vencer su número máximo de entregas (`x-delivery-limit`).

#### Ejercicio verificable

¿Por qué un consumidor `amqplib` con `prefetch(10)` es mucho más estable ante picos de cola que sin límite de prefetch?

<details>
<summary>Ver solución comentada</summary>

Sin `prefetch`, RabbitMQ empuja todos los mensajes pendientes en la cola hacia la memoria RAM de los consumidores Node a la vez, provocando `OOMKill` y bloqueo de rebalanceo; `prefetch(10)` acota los mensajes concurrentes en vuelo a 10 por worker.

</details>

---

### Tema 2: Deduplicación atómica distribuida con Redis · Avanzado · 120 min

> **Problema real:** Un consumidor comprueba en Redis `if (!(await redis.get(eventId)))`, procesa el pago y luego hace `redis.set(eventId, 1)`; bajo concurrencia o reentrega simultánea entre dos pods, ambos leen `null` a la vez y cobran doble.

> **Modelo mental:** Leer y luego escribir en dos pasos tiene condición de carrera (*check-then-act*). Usa la operación atómica **`SET dedup:evt-1 1 NX EX 86400`** como cerradura de reclamación antes de ejecutar efectos, o mejor aún: una clave única SQL (`inbox`) dentro de la misma transacción que persiste la entidad.

<details>
<summary>Capa 1: Versión esencial — Claim atómico por clave de evento</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m20` · Archivo/entorno `dedup.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/microservicios/m20` · Ejecución: `node dedup.mjs`.

```js
// dedup.mjs
class DedupStore {
  constructor() { this.keys = new Set(); }
  claimAtomic(key) {
    if (this.keys.has(key)) return false;
    this.keys.add(key);
    return true;
  }
}

const store = new DedupStore();
function handle(evt) {
  if (!store.claimAtomic(evt.id)) return 'duplicate-ignored';
  return `processed:${evt.orderId}`;
}

console.log(handle({ id: 'evt-1', orderId: 'o1' })); // processed:o1
console.log(handle({ id: 'evt-1', orderId: 'o1' })); // duplicate-ignored
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Qué ocurre si falla *después* del claim en Redis</summary>

Si reclamaste `SET NX EX` en Redis, empezaste a procesar en PostgreSQL y la llamada SQL cayó por timeout, ¡ahora la clave en Redis impediría reintentar! Solución: usa un **estado de lock breve (`PROCESSING` 30 s)** o, si el efecto vive en PostgreSQL, pon **`INSERT INTO inbox(event_id) ... ON CONFLICT DO NOTHING`** dentro de la **misma transacción ACID SQL** para que si falla la BD también se revierta el registro del evento automáticamente.

</details>

> **Trampa común:** Guardar claves de deduplicación en Redis **sin TTL (`EX`)** llenando toda la RAM con meses de eventos antiguos, o dedup en `new Set()` local de memoria que no comparte nada entre réplicas.

#### Glosario del tema

- **Check-then-act race**: condición de carrera al consultar un estado y actuar en operaciones separadas no atómicas.
- **`SET ... NX EX` vs Tabla Inbox SQL**: mecanismos atómicos de deduplicación en caché o en transacción relacional compartida con el estado de negocio.

#### Ejercicio verificable

Si tu consumidor falla a mitad después de marcar el evento en Redis con `SET NX EX 86400`, ¿qué ocurre cuando RabbitMQ reintente el mensaje 5 segundos después?

<details>
<summary>Ver solución comentada</summary>

El reintento verá la clave ya marcada y lo descartará creyendo que se procesó (**pérdida silenciosa**). Ante un fallo de procesamiento en efectos críticos, debes borrar la clave de claim en el `catch` antes de `nack` — o usar tabla Inbox transaccional en PostgreSQL que hace rollback automático si falla el paso.

</details>

---

### Tema 3: Sagas en Node / NestJS CQRS · Avanzado · 180 min

> **Problema real:** Al crear un pedido en una arquitectura distribuida, `inventory` reserva unidades, `payments` rechaza la tarjeta y nadie coordina devolver el stock reservado.

> **Modelo mental:** Una **Saga** convierte una transacción distribuida larga en pasos locales confirmados más acciones de compensación declaradas. En NestJS/CQRS un **Saga** observa un stream de eventos de dominio y despacha comandos compensatorios (`ReleaseInventoryCommand`) cuando detecta eventos de fallo (`PaymentFailedEvent`).

<details>
<summary>Capa 1: Versión esencial — Flujo Saga con compensación explícita</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m20` · Archivo/entorno `saga.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/microservicios/m20` · Ejecución: `node saga.mjs`.

```js
// saga.mjs
async function runOrderSaga() {
  const state = { reserved: false, charged: false };
  try {
    state.reserved = true;            // Paso 1: reservar stock en inventory
    throw new Error('card_declined'); // Paso 2: cobro en payments falla
  } catch (e) {
    if (state.reserved && !state.charged) {
      state.reserved = false;         // Paso compensatorio explícito
    }
    return { ok: false, reason: e.message, state };
  }
}

console.log(await runOrderSaga());
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Persistir estado de Saga y timeouts</summary>

Nunca ejecutes Sagas de larga duración enteras en memoria RAM con `try/catch` esperando respuestas por minutos: persiste la máquina de estados de la Saga en base de datos (o usa un motor durable como **Temporal**) para recuperarte ante reinicios y disparar compensaciones automáticas cuando expira un **timeout de paso** (ej. reserva sin pago tras 15 min).

</details>

> **Trampa común:** Implementar Sagas puramente en memoria HTTP o emitir bucles circulares de eventos entre servicios coreografiados difíciles de depurar.

#### Glosario del tema

- **NestJS CQRS (`@Saga()`)**: patrón reactivo con RxJS donde eventos entrantes emiten nuevos comandos desacoplados hacia `CommandBus`.
- **Timeout de Saga**: temporizador persistente que fuerza cancelación/compensación si un participante externo nunca responde evento de éxito ni fallo.

#### Ejercicio verificable

¿Por qué necesitas persistir el estado de una Saga (`STARTED -> RESERVED -> COMPENSATING -> FAILED`) en BD cuando dura varios segundos o involucra colas?

<details>
<summary>Ver solución comentada</summary>

Si el proceso orquestador o worker Node se reinicia entre pasos por un deploy o OOMKill, sin estado persistido en BD se pierde el rastro de qué reservas ya fueron realizadas y el inventario queda bloqueado indefinidamente.

</details>

---

### Tema 4: Compensaciones idempotentes · Avanzado · 120 min

> **Problema real:** El broker entrega dos veces el comando `ReleaseInventory(reservationId: "r-77")` tras un timeout de red, y el consumidor suma `+2` unidades de stock en vez de `+1` inventando inventario falso.

> **Modelo mental:** En mensajería distribuida las compensaciones también sufren reintentos de red: diséñalas idempotentes por identificador de reserva/transacción (`released` marcado una única vez por `reservationId`), devolviendo estado **`already_released` sin error ni doble efecto**.

<details>
<summary>Capa 1: Versión esencial — Compensación segura ante reintentos</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m20` · Archivo/entorno `comp.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 3** dentro de `~/labs/microservicios/m20` · Ejecución: `node comp.mjs`.

```js
// comp.mjs
const releasedReservations = new Set();

function releaseReservation(reservationId) {
  if (releasedReservations.has(reservationId)) return 'already_released';
  releasedReservations.add(reservationId);
  return 'released';
}

console.log(releaseReservation('r1')); // released
console.log(releaseReservation('r1')); // already_released
```

En SQL implementa una transición de máquina de estados condicionada y atómica:
`UPDATE inventory_reservations SET status = 'RELEASED' WHERE id = $1 AND status = 'RESERVED' RETURNING units;` -> si devuelve 0 filas afectadas, ya fue liberada o expirada y no sumas stock de nuevo.

</details>

<details>
<summary>Capa 2: Profundización profesional — Compensación de negocio vs rollback técnico</summary>

Ciertas acciones externas no se deshacen borrando filas: un cobro capturado requiere una transacción nueva de **`Refund` con `refundIdempotencyKey`**, un email ya enviado requiere correo de rectificación si aplica, y un pedido cancelado permanece como estado `CANCELLED` auditable.

</details>

> **Trampa común:** Hacer `UPDATE stock SET qty = qty + $amount` directamente dentro del handler de compensación sin comprobar si esa reserva concreta seguía en estado `RESERVED`.

#### Glosario del tema

- **Transición atómica condicionada (`WHERE status = 'RESERVED'`)**: actualización SQL optimista que garantiza en el motor que una compensación o captura surte efecto como máximo una vez.
- **Acción contrapartida**: registro inverso explícito (reembolso, nota de crédito, liberación) en lugar de `DELETE` sobre registros históricos.

#### Ejercicio verificable

¿Por qué `UPDATE products SET stock = stock + 1` al recibir un evento `OrderCancelled` es inseguro sin comprobar tabla de reservas?

<details>
<summary>Ver solución comentada</summary>

Porque ante entregas duplicadas del evento `OrderCancelled`, cada reintento sumaría `+1` al stock indefinidamente corrompiendo el inventario físico real.

</details>

---

### Tema 5: Event Sourcing con EventStoreDB o PostgreSQL/MongoDB · Avanzado · 180 min

> **Problema real:** Un auditor pregunta cómo y cuándo pasó el pedido `o1` de `PENDING` a `PAID` y por qué un usuario recibió un descuento especial hace tres meses, pero la tabla CRUD solo conserva la fila sobreescrita actual.

> **Modelo mental:** En **Event Sourcing**, en vez de mutar filas `UPDATE orders`, la base de datos guarda un historial **append-only inmutable de eventos** (`OrderCreated`, `ItemAdded`, `OrderConfirmed`). El estado actual del agregado se reconstruye (*replay/reduce*) desde esos hechos (acelerando agregados muy largos con **Snapshots** periódicos).

<details>
<summary>Capa 1: Versión esencial — Stream Append-Only y reducción determinista</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m20` · Archivo/entorno `es.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 4** dentro de `~/labs/microservicios/m20` · Ejecución: `node es.mjs`.

```js
// es.mjs
const stream = [];
function append(evt) {
  stream.push({ ...evt, version: stream.length + 1 });
}

append({ type: 'OrderCreated', orderId: 'o1' });
append({ type: 'ItemAdded', orderId: 'o1', sku: 'A1' });
append({ type: 'OrderConfirmed', orderId: 'o1' });

const currentState = stream.reduce((state, evt) => {
  if (evt.type === 'OrderCreated') return { ...state, status: 'created', items: [] };
  if (evt.type === 'ItemAdded') return { ...state, items: [...state.items, evt.sku] };
  if (evt.type === 'OrderConfirmed') return { ...state, status: 'confirmed' };
  return state;
}, {});

console.log(currentState, 'stream-events:', stream.length);
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Optimistic Concurrency, Upcasting y cuándo NO usarlo</summary>

1. Todo stream usa **versión esperada (`expectedVersion`)** al hacer `append` para prevenir conflictos concurrentes sin bloqueos pesados.
2. Nunca edites ni borres eventos ya escritos en un stream; si cambia la estructura con los meses, escribe **upcasters** en lectura para adaptar `v1 -> v2` y emite **eventos compensatorios** para corregir errores humanos.
3. **Advertencia operativa**: no apliques Event Sourcing en CRUDs simples de perfil/catálogo donde el historial completo no aporta valor de negocio real.

</details>

> **Trampa común:** Modificar con `UPDATE` eventos antiguos guardados en el Event Store o aplicar Event Sourcing completo en todo el sistema añadiendo complejidad masiva innecesaria.

#### Glosario del tema

- **Event Store (Stream Append-Only)**: almacenamiento ordenado por versión optimista que persiste secuencias inmutables de eventos de dominio por agregado.
- **Snapshot**: punto de control materializado cada $N$ eventos para evitar reproducir miles de eventos antiguos al hidratar agregados con vida larga.

#### Ejercicio verificable

¿Cómo corriges el precio erróneo registrado en un evento histórico dentro de un Event Store inmutable sin hacer `UPDATE` al registro pasado?

<details>
<summary>Ver solución comentada</summary>

Emitiendo un **evento correctivo nuevo** (ej. `OrderPriceAdjusted` con diferencia/nuevo importe y motivo) al final del stream, preservando íntegramente el rastro de auditoría original junto con la corrección.

</details>

---

### Tema 6: Proyecciones materializadas y consistencia eventual · Intermedio · 120 min

> **Problema real:** Un dashboard busca pedidos filtrados por cliente, producto y ciudad; hacerlo sobre un Event Store o uniendo cinco servicios resulta lentísimo — o peor, el frontend guarda un pedido y recarga inmediatamente la lista esperando ver el cambio antes de que termine el consumidor asíncrono.

> **Modelo mental:** Una **Proyección materializada** escucha eventos de dominio en segundo plano y mantiene una tabla desnormalizada en PostgreSQL/Redis/Elasticsearch diseñada **a medida para las pantallas de consulta**. Como se actualiza asíncronamente (**consistencia eventual**), el frontend debe tolerar decenas/cientos de milisegundos de desfase o recibir el resultado directo del comando sin releer al instante el read model.

<details>
<summary>Capa 1: Versión esencial — Proyector idempotente de vista de lectura</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m20` · Archivo/entorno `proj.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 5** dentro de `~/labs/microservicios/m20` · Ejecución: `node proj.mjs`.

```js
// proj.mjs
const readView = new Map();

function project(evt) {
  if (evt.type === 'OrderCreated') {
    readView.set(evt.orderId, { id: evt.orderId, status: 'created' });
  }
  if (evt.type === 'OrderConfirmed') {
    const existing = readView.get(evt.orderId) ?? { id: evt.orderId };
    readView.set(evt.orderId, { ...existing, status: 'confirmed' });
  }
}

project({ type: 'OrderCreated', orderId: 'o1' });
project({ type: 'OrderConfirmed', orderId: 'o1' });
console.log(readView.get('o1'));
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Reconstrucción limpia y Read-Your-Writes</summary>

1. Si mañana necesitas un campo nuevo en la proyección, debes poder **reconstruir (replay) la proyección de lectura** en una tabla nueva y conmutar atómicamente sin parar escrituras.
2. Para mejorar UX ante consistencia eventual (**Read-Your-Own-Writes**), devuelve el DTO recién creado desde el `POST` en UI (optimistic update / estado local) o pasa `version` esperada para esperar brevemente a que la proyección alcance esa versión.

</details>

> **Trampa común:** Ejecutar `await post('/orders')` y acto seguido en milisegundos `await get('/orders-dashboard')` fallando un test E2E o mostrando vista desactualizada sin gestionar la ventana eventual.

#### Glosario del tema

- **Proyección materializada**: modelo de lectura persistido y desnormalizado derivado de flujos de eventos para acelerar consultas complejas sin joins pesados.
- **Read-Your-Writes**: expectativa UX donde un usuario ve inmediatamente reflejados sus propios cambios aunque las réplicas de lectura globales sean eventualmente consistentes.

#### Ejercicio verificable

¿Por qué una proyección bien diseñada debe ser reconstruible completamente desde cero y tolerar recibir eventos reordenados o duplicados?

<details>
<summary>Ver solución comentada</summary>

Porque ante cambios de diseño de dashboard (ej. nuevo índice o campo calculado) o tras caídas temporales del consumidor, re-procesar eventos con manejo idempotente y control de versión (`if (evt.version <= view.version) return;`) regenera vistas consistentes en minutos sin riesgo.

</details>

---

### Tema 7: CQRS sin sobreingeniería · Intermedio · 120 min

> **Problema real:** Un CRUD estándar de usuarios con 50 peticiones/minuto adopta separación CQRS con dos bases de datos distintas, buses de comandos, eventos y proyecciones, triplicando líneas de código y bugs de sincronización sin beneficio real.

> **Modelo mental:** **CQRS (Command Query Responsibility Segregation)** separa el modelo de **Comandos** (mutaciones ricas con validaciones e invariantes) del modelo de **Consultas** (SQL/vistas planas rápidas sin cargar agregados enteros). Empieza **dentro del mismo proceso y misma PostgreSQL** (Queries leen SQL directo / DTOs; Commands cargan el agregado y persisten) y separa físicamente bases de lectura/escritura **solo cuando escalado o formas de consulta difieran radicalmente**.

<details>
<summary>Capa 1: Versión esencial — Separación lógica Comando vs Consulta</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m20` · Archivo/entorno `cqrs.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 6** dentro de `~/labs/microservicios/m20` · Ejecución: `node cqrs.mjs`.

```js
// cqrs.mjs
const writeStore = new Map();
const readView = new Map();

function executeCreateOrder(cmd) {
  if (!cmd.sku) throw new Error('sku_required');
  writeStore.set(cmd.id, { id: cmd.id, sku: cmd.sku, status: 'created' });
  readView.set(cmd.id, { id: cmd.id, status: 'created' });
}

function queryOrderSummary(id) {
  return readView.get(id) ?? null;
}

executeCreateOrder({ id: 'o1', sku: 'A1' });
console.log(queryOrderSummary('o1'));
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Cuándo sí separar stores en Node/NestJS</summary>

Escala CQRS en niveles graduales:
- **Nivel 1 (90% de servicios)**: mismo servicio y BD; tus Commands pasan por entidades/reglas de dominio y tus Queries lanzan `SELECT` específicos proyectados directo a DTOs sin ORM pesado.
- **Nivel 2 (alto tráfico de lectura o búsqueda full-text/geo)**: separa proyecciones hacia réplicas de lectura PostgreSQL o Elasticsearch mediante eventos Outbox cuando el volumen de lecturas compite por locks con escrituras críticas.

</details>

> **Trampa común:** Confundir CQRS con Event Sourcing obligatorio (puedes usar CQRS perfectamente con tablas PostgreSQL normales) o implementarlo en servicios triviales por moda.

#### Glosario del tema

- **CQRS**: separación explícita de rutas, DTOs y modelos internos entre operaciones de escritura que mutan estado (*Commands*) y operaciones de lectura (*Queries*).
- **Complejidad accidental**: esfuerzo técnico y superficie de bugs añadidos por elegir arquitecturas pesadas que superan las necesidades reales del problema.

#### Ejercicio verificable

¿Cuál es la forma más simple y pragmática de aplicar CQRS dentro de un microservicio Node/PostgreSQL existente sin añadir Kafka ni EventStoreDB?

<details>
<summary>Ver solución comentada</summary>

Usar tus servicios/modelos de dominio ricos exclusivamente para las escrituras (`POST`/`PUT`/`PATCH` dentro de transacciones SQL) y usar consultas SQL optimizadas proyectando directo a DTOs planos (`SELECT id, total, customer_name FROM ...`) para listados y dashboards de solo lectura (`GET`), compartiendo la misma base PostgreSQL.

</details>

---

## Cierre del módulo

Construir sistemas dirigidos por mensajes fiables en Node.js requiere disciplina en toda la cadena: confirms y `ack` manual post-commit en RabbitMQ, claim atómico en Redis o tabla Inbox contra duplicados, Sagas persistentes con compensaciones idempotentes, y uso pragmático de Event Sourcing, proyecciones materializadas y CQRS únicamente allí donde aporten valor medible.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Patrones avanzados de datos distribuidos en Node* en `~/labs/microservicios/m20`. En el [Módulo 21: Spring · Outbox y Sagas](/curso/microservicios/21) tomarás exactamente esta base para construir **Ruta Spring · Consistencia distribuida en Spring**.
