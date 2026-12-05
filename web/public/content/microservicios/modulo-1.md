# Módulo 1 · Arquitectura, consistencia y evolución en Node.js

Los frameworks y cachés no salvan una arquitectura con fronteras mal dibujadas. Este módulo consolida las decisiones de nivel experto en Node.js y TypeScript: trazar **Bounded Contexts** reales por capacidad de negocio, garantizar consistencia entre base de datos y eventos con **Transactional Outbox**, orquestar o coreografiar **Sagas con compensaciones idempotentes**, diagnosticar **anti-patrones de monolito distribuido**, migrar sistemas con **Strangler Fig + métricas DORA** y gobernar la evolución con **ADRs** y **fitness functions** en CI.

## Objetivos del módulo

- Delimitar microservicios Node.js por **Bounded Contexts** de negocio en lugar de dividir por capas técnicas.
- Garantizar entrega confiable DB -> Broker eliminando escrituras duales mediante **Outbox + Relay/CDC**.
- Diseñar **Sagas** con pasos compensatorios idempotentes en flujos distribuidos (`order -> payment -> inventory`).
- Medir salud arquitectónica y velocidad de entrega con anti-patrones, métricas **DORA**, **ADRs** y **fitness functions** automatizadas.

> **De dónde venimos:** En el [Módulo 0: Spring · Arquitectura y límites](/curso/microservicios/0) cerraste *Criterio arquitectónico antes de distribuir*. Ahora abres `~/labs/microservicios/m1` dentro del proyecto **Tienda Aurora distribuida** para dar el siguiente paso lógico: **Ruta Node · Arquitectura, consistencia y evolución en Node**.

## Aprende construyendo

### Tema 1: DDD y Bounded Contexts en Node.js · Avanzado · 150 min

> **Problema real:** Un equipo organiza Node en `api-service`, `logic-service` y `db-service` (división horizontal por capa). Cada funcionalidad nueva requiere desplegar los tres servicios a la vez y pasar 4 saltos HTTP por petición.

> **Modelo mental:** Divide verticalmente por **capacidad de negocio (Bounded Context)** — `orders`, `billing`, `catalog` — donde cada equipo es dueño de su API, su lógica y su base de datos, comunicándose entre sí únicamente por contratos explícitos.

<details>
<summary>Capa 1: Versión esencial — Propiedad explícita de entidades y eventos</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m1` · Archivo/entorno `adapters/erp-mapper.ts` · Estado previo: arrancas limpio en `~/labs/microservicios/m1` tras completar la preparación inicial del capítulo · Ejecución: `node adapters/erp-mapper.ts`.

```js
// context.mjs
const contexts = {
  orders: { owns: ['Order'], publishes: ['OrderCreated'], consumes: ['StockReserved'] },
  billing: { owns: ['Payment'], publishes: ['PaymentCaptured'], consumes: ['OrderCreated'] },
};

function canOwn(context, entity) {
  return contexts[context]?.owns.includes(entity) ?? false;
}

console.log(canOwn('orders', 'Order'));   // true
console.log(canOwn('billing', 'Order'));  // false
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Anti-Corruption Layer (ACL) en TypeScript</summary>

Cuando tu contexto `orders` consume eventos o APIs de otro contexto o de un ERP externo con nombres crípticos, tradúcelos inmediatamente en la frontera (`adapters/erp-mapper.ts`) a tipos propios de `orders`. De ese modo un cambio del modelo ajeno solo afecta al traductor, nunca al núcleo de dominio.

</details>

> **Trampa común:** Crear microservicios por capas técnicas (BFF, servicio CRUD genérico de tabla) o compartir un mismo paquete npm con modelos ORM acoplados entre todos los repos.

#### Glosario del tema

- **Bounded Context**: frontera lógica donde un modelo de dominio tiene lenguaje ubicuo y reglas consistentes sin ambigüedad.
- **Anti-Corruption Layer (ACL)**: capa adaptadora que aísla tu dominio del modelo conceptual externo.

#### Ejercicio verificable

¿Por qué el término `Cliente` tiene atributos distintos en el contexto `Catalog/Checkout` frente al contexto `Support`?

<details>
<summary>Ver solución comentada</summary>

Checkout necesita dirección de envío, límite de crédito e historial de carrito; Soporte necesita tickets abiertos y nivel SLA. Tratar de fusionarlos en una sola entidad gigante `Customer` acopla innecesariamente dos dominios con ritmos de cambio independientes.

</details>

---

### Tema 2: Patrón Outbox y consistencia eventual en Node.js · Avanzado · 150 min

> **Problema real:** Tu controlador Prisma/PostgreSQL guarda la orden y justo al hacer `await kafkaProducer.send(...)` falla la red: la base de datos hizo commit, pero ningún consumidor recibió el evento `OrderCreated`.

> **Modelo mental:** Como no existe transacción atómica sencilla entre PostgreSQL y Kafka/RabbitMQ, anota el evento en una tabla `outbox_events` **dentro de la misma transacción SQL local**. Después un relay o **Debezium (CDC)** lee la tabla outbox y publica al broker con reintentos seguros.

<details>
<summary>Capa 1: Versión esencial — Transacción local + Relay en Node</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m1` · Archivo/entorno `outbox.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/microservicios/m1` · Ejecución: `node outbox.mjs`.

```js
// outbox.mjs
const db = { orders: [], outbox: [], published: [] };

function createOrder(order) {
  // Simula transacción única PostgreSQL (prisma.$transaction)
  db.orders.push(order);
  db.outbox.push({ id: `evt-${order.id}`, type: 'OrderCreated', payload: order, published: false });
}

function relay() {
  for (const evt of db.outbox.filter(e => !e.published)) {
    db.published.push(evt);
    evt.published = true;
  }
}

createOrder({ id: 'o1' });
console.log('pending:', db.outbox.filter(e => !e.published).length);
relay();
console.log('published:', db.published.length, 'flag:', db.outbox[0].published);
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Poller `SKIP LOCKED` vs Debezium e Inbox</summary>

- **Relay en worker**: si corres 3 workers Node haciendo polling, usa `SELECT ... FOR UPDATE SKIP LOCKED LIMIT 50` para que nunca dos workers publiquen simultáneamente la misma fila.
- **Debezium CDC**: lee el Write-Ahead Log de Postgres con latencia mínima sin recargar la tabla con `SELECT` repetidos.
- En consumidores, guarda `eventId` en una tabla `inbox` (`PRIMARY KEY`) porque Outbox puede entregar el mismo evento más de una vez (at-least-once).

</details>

> **Trampa común:** Abrir `prisma.$transaction(...)` e invocar `await producer.send(...)` dentro del callback esperando que un fallo de red deshaga el broker o bloqueando la conexión PostgreSQL mientras Kafka responde.

#### Glosario del tema

- **Dual Write**: escritura independiente en BD y broker fuera de una frontera atómica única, propensa a pérdidas o mensajes fantasma.
- **Relay / CDC**: componente encargado de leer eventos pendientes confirmados en `outbox` y emitirlos al broker de mensajería.

#### Ejercicio verificable

¿Por qué un consumidor Node que lee eventos provenientes de un Outbox + Kafka debe ser obligatoriamente idempotente?

<details>
<summary>Ver solución comentada</summary>

Porque si el worker relay publica el evento a Kafka y cae milisegundos antes de marcar `published = true` en PostgreSQL, al reiniciar volverá a enviarlo; el patrón Outbox garantiza *al menos una entrega*, por lo que la deduplicación en destino (`inbox` por `eventId`) es obligatoria.

</details>

---

### Tema 3: Sagas y compensaciones idempotentes · Avanzado · 120 min

> **Problema real:** Un checkout reserva stock en `inventory`, falla el cobro en `payments`, y al ejecutar una compensación mal diseñada o reintentada dos veces devuelve +2 unidades al stock por error o deja el stock retenido para siempre.

> **Modelo mental:** Una **Saga** reemplaza el imposible bloqueo ACID global distribuido por una secuencia de transacciones locales: si el paso 2 (`charge`) falla, se disparan acciones **compensatorias explícitas e idempotentes** para revertir semánticamente el paso 1 (`releaseStock`), guardando estado persistente por `sagaId`.

<details>
<summary>Capa 1: Versión esencial — Flujo de compensación y coreografía vs orquestación</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m1` · Archivo/entorno `saga.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/microservicios/m1` · Ejecución: `node saga.mjs`.

```js
// saga.mjs
const log = [];
async function runCheckoutSaga() {
  log.push('1.reserve-stock:ok');
  log.push('2.charge-payment:fail');
  log.push('3.compensate-release-stock:ok');
  return { completed: false, log };
}
console.log(await runCheckoutSaga());
```

- **Coreografía (eventos)**: cada servicio escucha eventos y reacciona. Desacoplada en flujos pequeños (2–3 servicios), difícil de rastrear si crece a 8 pasos.
- **Orquestación (estado central, ej. Temporal / BullMQ / máquina de estados)**: un coordinador invoca comandos y decide compensaciones. Clara en flujos complejos con timeouts y auditoría.

</details>

<details>
<summary>Capa 2: Profundización profesional — Pivot Transaction e idempotencia</summary>

En toda saga distingue: pasos **compensables** (pueden revertirse: reservar inventario), una **transacción pivote** (punto de no retorno o éxito crítico) y pasos **retriables** después del pivote (enviar email, emitir factura: nunca fallan lógicamente, solo se reintentan hasta completar). Toda compensación recibe `idempotencyKey` (`sagaId + step`) para tolerar entregas duplicadas sin devolver stock dos veces.

</details>

> **Trampa común:** Intentar coordinar múltiples microservicios REST usando un bloque `try/catch` en memoria sin persistir el progreso de la saga: si el proceso Node se reinicia entre pasos, nadie recuerda qué compensar.

#### Glosario del tema

- **Saga**: secuencia de transacciones locales coordinadas por eventos o un orquestador donde cada paso antes del pivote tiene una acción compensatoria semántica.
- **Idempotency Key**: identificador único enviado por el cliente/orquestador para asegurar que múltiples reintentos producen exactamente un único cambio de estado.

#### Ejercicio verificable

¿Por qué una acción compensatoria como "reembolsar cargo" no es un rollback SQL mágico sino una nueva operación de negocio?

<details>
<summary>Ver solución comentada</summary>

Porque entre el paso 1 y el fallo del paso 2 ya se hicieron commit locales visibles por otros usuarios (y posiblemente cobros externos). La compensación ejecuta una transacción nueva de contrapartida (`refund` / `release`) respetando auditoría e idempotencia.

</details>

---

### Tema 4: Anti-patrones y diagnóstico del monolito distribuido · Avanzado · 120 min

> **Problema real:** Tras un año construyendo 14 microservicios Node, el equipo despliega más lento que antes del desglose, cualquier caída menor tumban tres APIs en cadena y el MTTR pasó de 15 minutos a 3 horas.

> **Modelo mental:** Si despliegas microservicios separados pero siguen unidos en **datos compartidos**, **cadenas síncronas largas** (`A -> B -> C -> D`) o **lanzamientos sincronizados**, sufres toda la complejidad distribuida con cero autonomía real. Detecta estos síntomas con métricas objetivas.

<details>
<summary>Capa 1: Versión esencial — Detector de code smells arquitectónicos</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m1` · Archivo/entorno `anti.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 3** dentro de `~/labs/microservicios/m1` · Ejecución: `node anti.mjs`.

```js
// anti.mjs
function detectArchitectureSmells(metrics) {
  const smells = [];
  if (metrics.sharedDb) smells.push('shared-db');
  if (metrics.syncChain > 3) smells.push('chatty-sync-chain');
  if (metrics.coordinatedDeploys) smells.push('lockstep-deploy');
  return smells;
}

console.log(detectArchitectureSmells({ sharedDb: true, syncChain: 5, coordinatedDeploys: true }));
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Plan de remediación pragmático</summary>

- Ante **lockstep deploys** constantes entre dos servicios pequeños acoplados: no temas **volver a fusionarlos** en un único servicio modular si su límite estaba mal trazado.
- Ante **cadenas síncronas profundas**: rompe dependencias de lectura proyectando réplicas locales vía eventos o mueve efectos secundarios a colas asíncronas.

</details>

> **Trampa común:** Fragmentar entidades muy acopladas en servicios diminutos ("nanoservicios") midiendo el éxito arquitectónico por "número de repositorios" en lugar de tiempo de entrega e independencia de equipo.

#### Glosario del tema

- **Lockstep Deploy**: síntoma donde dos o más microservicios deben desplegarse obligatoriamente juntos porque comparten esquema o contratos frágiles.
- **Chatty Sync Chain**: cadena larga de llamadas HTTP síncronas entre servicios donde las probabilidades de fallo y latencia p99 se multiplican en cascada.

#### Ejercicio verificable

Si un cambio de regla fiscal obliga siempre a abrir PRs coordinadas en `service-a` y `service-b`, ¿qué te está diciendo la arquitectura?

<details>
<summary>Ver solución comentada</summary>

Que el límite entre `service-a` y `service-b` divide por la mitad una única capacidad de negocio cohesiva (mal Bounded Context): conviene consolidarlos o redefinir la frontera de responsabilidad.

</details>

---

### Tema 5: Strangler Fig y métricas DORA · Avanzado · 120 min

> **Problema real:** El equipo declara "completada la migración a microservicios" tras nueve meses, pero nadie midió línea base previa y en producción los incidentes tardan el triple en resolverse.

> **Modelo mental:** Migrar incrementalmente con **Strangler Fig** exige un tablero antes-y-después basado en las **4 métricas DORA**: frecuencia de despliegue, tiempo de cambio (lead time), tasa de fallo por cambio y tiempo medio de recuperación (MTTR).

<details>
<summary>Capa 1: Versión esencial — Routing progresivo y tablero DORA</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m1` · Archivo/entorno `strangler.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 4** dentro de `~/labs/microservicios/m1` · Ejecución: `node strangler.mjs`.

```js
// strangler.mjs
function route(capability, migrated) {
  return migrated.has(capability) ? 'new-service' : 'legacy-monolith';
}

const migrated = new Set(['catalog']);
console.log(route('catalog', migrated), route('orders', migrated));

const doraBaseline = {
  deploymentFrequency: 'daily',
  leadTimeForChangesHours: 12,
  changeFailureRate: 0.08,
  mttrMinutes: 25,
};
console.log(doraBaseline);
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Operar el retiro definitivo</summary>

Un Strangler Fig incompleto deja el 80% migrado y el 20% viejo encendido eternamente doblando costes de mantenimiento. Define desde el día 1 la fecha y criterio de **retiro total (decommission)** de cada módulo legado en cuanto las métricas DORA y de negocio estabilicen al 100% en el nuevo servicio.

</details>

> **Trampa común:** Migrar capacidades nuevas y nunca apagar las rutas legadas antiguas, duplicando bases de datos, monitoreo y deuda operativa.

#### Glosario del tema

- **Métricas DORA**: cuatro indicadores empíricos (Deployment Frequency, Lead Time for Changes, Change Failure Rate, MTTR) que miden el desempeño real de entrega de software.
- **MTTR (Mean Time To Restore)**: tiempo medio desde que se detecta un incidente en producción hasta restaurar el servicio sano.

#### Ejercicio verificable

Si al migrar a microservicios sube tu frecuencia de despliegue pero tu `Change Failure Rate` se dispara del 5% al 35%, ¿qué falla normalmente?

<details>
<summary>Ver solución comentada</summary>

Faltan pruebas de contrato entre servicios, validaciones en frontera o rollouts progresivos/canary con reversión rápida; desplegar rápido sin barreras de calidad solo entrega fallos más deprisa.

</details>

---

### Tema 6: ADRs y Fitness Functions en CI · Intermedio · 90 min

> **Problema real:** Un arquitecto deja el equipo; meses después los nuevos integrantes pierden semanas debatiendo de nuevo por qué se eligió PostgreSQL + Kafka, o introducen imports prohibidos entre carpetas de dominio sin que el CI avise.

> **Modelo mental:** Los **ADRs (Architecture Decision Records)** preservan la memoria del *porqué* detrás de decisiones caras de revertir (contexto, alternativas, consecuencias), mientras que las **Fitness Functions** (`dependency-cruiser` en Node, tests de tamaño de bundle o queries máximas) hacen cumplir las reglas arquitectónicas automáticamente en cada build.

<details>
<summary>Capa 1: Versión esencial — ADR conciso y fitness check ejecutable</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m1` · Archivo/entorno `adr-and-fitness.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 5** dentro de `~/labs/microservicios/m1` · Ejecución: `node adr-and-fitness.mjs`.

```js
// adr-and-fitness.mjs
const adr001 = {
  id: 'ADR-001',
  status: 'Accepted',
  decision: 'Usar PostgreSQL + Outbox + Kafka para órdenes',
  tradeOffs: ['Consistencia eventual en consumidores', 'Mayor observabilidad operativa requerida'],
};

function verifyNoSharedDb(services) {
  return services.every(s => s.dbOwner === s.service);
}

console.log(adr001.status);
console.log('ownership-ok:', verifyNoSharedDb([
  { service: 'orders', dbOwner: 'orders' },
  { service: 'billing', dbOwner: 'billing' },
]));
```

</details>

<details>
<summary>Capa 2: Profundización profesional — `dependency-cruiser` en TypeScript/Node</summary>

En ecosistemas Node/TypeScript, configura **`dependency-cruiser`** (`.dependency-cruiser.cjs`) dentro de `npm test` para prohibir dependencias circulares e impedir que `src/domain/**` importe `prisma`, `express`, `nestjs` o módulos internos de otro dominio. Los ADRs documentan decisiones *inmutables* (si cambias de rumbo escribes `ADR-008` que *supersede* al `ADR-001` sin borrar la historia).

</details>

> **Trampa común:** Escribir ADRs sin enumerar consecuencias negativas ni alternativas descartadas, o dejar reglas arquitectónicas sin automatización en pipeline CI.

#### Glosario del tema

- **ADR (Architecture Decision Record)**: documento breve versionado en Git (`docs/adr/0001-*.md`) que captura contexto, decisión, alternativas y consecuencias.
- **Fitness Function**: prueba automatizada que evalúa objetivamente si el sistema mantiene una propiedad arquitectónica clave (dependencias, latencia p95, tamaño).

#### Ejercicio verificable

¿Qué herramienta equivalente a ArchUnit permite bloquear en CI que `domain/` importe `express` o cree ciclos en proyectos TypeScript/Node?

<details>
<summary>Ver solución comentada</summary>

**`dependency-cruiser`** (o `eslint-plugin-boundaries`): se ejecuta en segundos en CI y rompe el build si cualquier import viola las fronteras configuradas entre capas o módulos.

</details>

---

## Cierre del módulo

La arquitectura madura en Node.js prioriza fronteras de negocio sobre modas técnicas: Bounded Contexts autónomos, consistencia fiable mediante Outbox e Inbox idempotente, Sagas con compensaciones seguras, vigilancia temprana contra monolitos distribuidos, migración incremental medida con métricas DORA y gobernanza viva basada en ADRs + fitness functions.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Criterio arquitectónico aplicado al stack Node* en `~/labs/microservicios/m1`. En el [Módulo 2: Spring · Web y datos](/curso/microservicios/2) tomarás exactamente esta base para construir **Ruta Spring · Spring Web, datos y migraciones**.
