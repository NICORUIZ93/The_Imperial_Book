# Módulo 11: Mensajería avanzada: Outbox, consumidores idempotentes, Sagas y CQRS

> **De dónde venimos:** En el [Módulo 10: Gateway y BFF](/curso/node-microservices/10) dejaste listo en `~/labs/node-microservices/aurora-node-ms`: *Agregador BFF en Node con degradación parcial vía Promise.allSettled sin bloquear la ficha de producto*. Seguimos trabajando dentro de **la misma carpeta `~/labs/node-microservices/aurora-node-ms`** de **Tienda Aurora Microservicios (aurora-ms)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Ruta Node · Mensajería avanzada: Outbox, consumidores idempotentes, Sagas y CQRS**.

## Aprende construyendo

### Tema 1: Transactional Outbox en Node: eliminar el problema de escritura dual · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- insertar en `pedidos` y `outbox_eventos` dentro de `entransaccion`: Atomicidad 100 % garantizada por PostgreSQL
- publicar desde un worker asíncrono o cdc (debezium): Si el broker está caído, el evento espera seguro en tu BD
- marcar `publicado_en` tras confirmar `ack` del broker: Asegura entrega *at-least-once*

> **Antes de empezar:** Si haces `INSERT INTO pedidos` y luego `kafka.send(...)`, un reinicio entre ambas líneas deja el pedido guardado pero el evento perdido para siempre.

> **Problema real:** El cliente ve su pedido creado pero el servicio de pagos jamás se entera porque Node murió justo antes de publicar en RabbitMQ/Kafka.

> **Modelo mental:** Con **Transactional Outbox**, guardas el pedido Y el evento en la **misma transacción SQL** de PostgreSQL; luego un relay o Debezium lee la tabla `outbox` y publica al broker con reintento garantizado.

#### Cómo funciona

```mermaid
flowchart LR
  Tx["BEGIN -> INSERT pedidos + INSERT outbox -> COMMIT"] --> Relay["Outbox Relay / Debezium"]
  Relay --> Broker["Kafka / RabbitMQ"]
```

1. **Insertar en `pedidos` y `outbox_eventos` dentro de `enTransaccion`:** Atomicidad 100 % garantizada por PostgreSQL.
2. **Publicar desde un worker asíncrono o CDC (Debezium):** Si el broker está caído, el evento espera seguro en tu BD.
3. **Marcar `publicado_en` tras confirmar `ack` del broker:** Asegura entrega *at-least-once*.

#### Glosario del tema
- **Escritura dual (Dual Write):** Anti-patrón de escribir en dos sistemas distintos (BD + broker) sin atomicidad compartida.
- **Transactional Outbox:** Patrón que persiste los eventos salientes en una tabla de la misma transacción SQL antes de publicarlos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/node-microservices/aurora-node-ms` · Archivo que creas o editas ahora: `node-pedidos/outbox.mjs` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/node-microservices/aurora-node-ms`: `node-pedidos/transaccion.mjs`, `node-pedidos/eventos-pedido.mjs` · Comando para probarlo: `node --check node-pedidos/outbox.mjs`.

Asegúrate de estar dentro de `~/labs/node-microservices/aurora-node-ms` y crea o actualiza `node-pedidos/outbox.mjs`:

```js
import { enTransaccion } from './transaccion.mjs';
import { crearEventoPedidoCreado } from './eventos-pedido.mjs';

export async function crearPedidoConOutbox(pool, { pedidoId, clienteId, sku, cantidad, totalCentavos }) {
  const evento = crearEventoPedidoCreado({ pedidoId, sku, totalCentavos });
  return enTransaccion(pool, async (client) => {
    await client.query(
      'INSERT INTO pedidos (id, cliente_id, sku, cantidad, total_centavos) VALUES ($1,$2,$3,$4,$5)',
      [pedidoId, clienteId, sku, cantidad, totalCentavos]
    );
    await client.query(
      'INSERT INTO outbox_eventos (id, tipo, payload) VALUES ($1,$2,$3)',
      [evento.eventId, evento.tipo, JSON.stringify(evento)]
    );
    return evento;
  });
}
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
node --check node-pedidos/outbox.mjs
```

Observa cómo reutiliza exactamente `enTransaccion` (Módulo 4) y `crearEventoPedidoCreado` (Módulo 10) de tu carpeta viva.

> **Salida esperada:**
> ```text
> Sintaxis válida en outbox.mjs
> ```

> **Trampa común:** Publicar al broker dentro de la transacción SQL esperando confirmación: si luego la transacción hace `ROLLBACK`, emitiste un evento fantasma.

> **Si algo falla:**
> - **Tabla `outbox_eventos` crece demasiado:** Purga periódicamente filas ya publicadas con más de 7 días.

> **Dudas frecuentes:**
> - *¿Por qué `at-least-once` implica que un evento puede llegar dos veces?* Porque el relay puede caer justo después de enviar al broker y antes de marcar `publicado_en`.

#### Ejercicio verificable 1
¿Cómo elimina el patrón Transactional Outbox el riesgo de perder eventos entre PostgreSQL y Kafka/RabbitMQ?

**Respuesta esperada:** Guardando el cambio de negocio y el evento saliente en una sola transacción atómica de PostgreSQL antes de publicarlo al broker

</details>

### Tema 2: Consumidores idempotentes y Dead Letter Queues (DLQ) · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- guardar `eventid` como clave primaria única: La base de datos impide duplicados incluso bajo concurrencia
- enviar a una dlq tras n fallos no recuperables: Un mensaje corrupto (*poison pill*) jamás debe bloquear infinitamente la cola
- solo confirmar `ack` después de completar la escritura: Evita perder mensajes si el proceso muere a mitad

> **Antes de empezar:** En mensajería distribuida, cualquier mensaje puede entregarse más de una vez. Tu consumidor debe producir el mismo efecto si recibe el mismo `eventId` dos veces.

> **Problema real:** Un reintento de RabbitMQ procesa dos veces `PedidoCreado` y descuenta el doble de stock.

> **Modelo mental:** Un consumidor idempotente anota cada `eventId` en una tabla `eventos_procesados (event_id PRIMARY KEY)` dentro de su propia transacción: si vuelve a llegar el mismo ID, lo ignora con calma y envía `ack`.

#### Cómo funciona

```mermaid
flowchart LR
  Msg["Evento (eventId)"] --> Dup{"¿Ya existe eventId?"}
  Dup -->|"Sí"| Ack["Ignorar y enviar ACK"]
  Dup -->|"No"| Run["Procesar + guardar eventId + ACK"]
```

1. **Guardar `eventId` como clave primaria única:** La base de datos impide duplicados incluso bajo concurrencia.
2. **Enviar a una DLQ tras N fallos no recuperables:** Un mensaje corrupto (*poison pill*) jamás debe bloquear infinitamente la cola.
3. **Solo confirmar `ack` después de completar la escritura:** Evita perder mensajes si el proceso muere a mitad.

#### Glosario del tema
- **Idempotencia:** Propiedad donde procesar el mismo mensaje 1 o N veces deja el sistema exactamente en el mismo estado final.
- **DLQ (Dead Letter Queue):** Cola aparte donde terminan los mensajes fallidos repetidamente para inspección y reproceso controlado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/node-microservices/aurora-node-ms` · Archivo que creas o editas ahora: `node-pedidos/consumidor-idempotente.mjs` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/node-microservices/aurora-node-ms`: `node-pedidos/package.json` · Comando para probarlo: `node --check node-pedidos/consumidor-idempotente.mjs`.

Asegúrate de estar dentro de `~/labs/node-microservices/aurora-node-ms` y crea o actualiza `node-pedidos/consumidor-idempotente.mjs`:

```js
export function crearConsumidorIdempotente(procesados = new Set()) {
  return async function manejar(evento, aplicar) {
    if (procesados.has(evento.eventId)) {
      return { estado: 'DUPLICADO_IGNORADO', eventId: evento.eventId };
    }
    await aplicar(evento);
    procesados.add(evento.eventId);
    return { estado: 'PROCESADO', eventId: evento.eventId };
  };
}
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
node --check node-pedidos/consumidor-idempotente.mjs
```

En producción respaldas `procesados` con la tabla SQL `eventos_procesados` dentro de la misma transacción que `aplicar(evento)`.

> **Salida esperada:**
> ```text
> Sintaxis válida en consumidor-idempotente.mjs
> ```

> **Trampa común:** Hacer `ack` automático al recibir el mensaje antes de procesarlo: si el proceso cae a mitad, el mensaje se pierde para siempre.

> **Si algo falla:**
> - **Cola detenida por un mensaje malformado:** Configura reintentos acotados (ej. 3) y enrutamiento automático a `pedidos.dlq`.

> **Dudas frecuentes:**
> - *¿Puedo deduplicar solo con Redis?* Redis sirve para ventanas cortas, pero para dinero o inventario es más seguro persistir `event_id` en la misma transacción SQL.

#### Ejercicio verificable 2
¿Qué ocurre si un consumidor no tiene Dead Letter Queue (DLQ) y recibe un mensaje corrupto que siempre lanza excepción?

**Respuesta esperada:** El mensaje se reintenta infinitamente bloqueando la partición o saturando el consumidor (poison pill)

</details>

### Tema 3: Sagas con compensaciones y cuándo aplicar CQRS · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- definir la compensación de cada paso antes de programar: Toda acción reversible necesita su opuesto idempotente
- elegir orquestación para flujos complejos de 3+ pasos: Hace visible en un solo lugar el estado exacto de cada compra
- adoptar cqrs solo cuando el modelo de lectura difiere drásticamente del de escritura: Evita complejidad prematura en CRUD simples

> **Antes de empezar:** Cuando una compra cruza Pedidos, Stock y Pagos, no puedes usar una sola transacción SQL global: coordinas pasos independientes con acciones de marcha atrás (compensaciones).

> **Problema real:** Se reserva el stock, falla el pago con tarjeta y el stock queda retenido para siempre.

> **Modelo mental:** Una **Saga** es un viaje con reservas separadas (vuelo + hotel): si cancelan el vuelo, ejecutas la acción compensatoria de cancelar el hotel. Y **CQRS** separa las consultas complejas en una vista optimizada cuando lectura y escritura escalan distinto.

#### Cómo funciona

```mermaid
flowchart LR
  S1["1. Crear Pedido"] --> S2["2. Reservar Stock"]
  S2 --> S3["3. Cobrar Pago"]
  S3 -->|"Pago rechazado"| Comp["Compensar: Liberar Stock + Cancelar Pedido"]
```

1. **Definir la compensación de cada paso antes de programar:** Toda acción reversible necesita su opuesto idempotente.
2. **Elegir orquestación para flujos complejos de 3+ pasos:** Hace visible en un solo lugar el estado exacto de cada compra.
3. **Adoptar CQRS solo cuando el modelo de lectura difiere drásticamente del de escritura:** Evita complejidad prematura en CRUD simples.

#### Glosario del tema
- **Saga:** Secuencia de transacciones locales coordinadas por eventos o un orquestador, con compensaciones ante fallos.
- **CQRS:** Separación del modelo de escritura (comandos) y el modelo de lectura (proyecciones optimizadas).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/node-microservices/aurora-node-ms` · Archivo que creas o editas ahora: `node-pedidos/saga-pedido.mjs` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/node-microservices/aurora-node-ms`: `node-pedidos/package.json` · Comando para probarlo: `node --check node-pedidos/saga-pedido.mjs`.

Asegúrate de estar dentro de `~/labs/node-microservices/aurora-node-ms` y crea o actualiza `node-pedidos/saga-pedido.mjs`:

```js
export function siguientePasoSaga(estado, evento) {
  const transiciones = {
    CREADO: { STOCK_RESERVADO: 'STOCK_OK', STOCK_FALLIDO: 'CANCELADO' },
    STOCK_OK: { PAGO_APROBADO: 'COMPLETADO', PAGO_RECHAZADO: 'COMPENSANDO_STOCK' },
    COMPENSANDO_STOCK: { STOCK_LIBERADO: 'CANCELADO' },
  };
  return transiciones[estado]?.[evento] ?? estado;
}
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
node --check node-pedidos/saga-pedido.mjs
```

Modelar la Saga como máquina de estados explícita hace imposible quedar en estados inválidos y trivial de probar con `node:test`.

> **Salida esperada:**
> ```text
> Sintaxis válida en saga-pedido.mjs
> ```

> **Trampa común:** Implementar Event Sourcing + CQRS completo en todos los servicios por moda cuando una tabla normal con índices bastaba.

> **Si algo falla:**
> - **Compensación falla temporalmente:** Las compensaciones deben ser reintentables e idempotentes hasta completarse.

> **Dudas frecuentes:**
> - *¿Coreografía u orquestación?* Coreografía funciona bien con 2 servicios simples; orquestación evita «espagueti de eventos» a partir de 3+ pasos.

#### Ejercicio verificable 3
En una Saga `Pedido -> Reservar Stock -> Cobrar Pago`, ¿qué debe ocurrir si el pago es rechazado?

**Respuesta esperada:** Ejecutar la acción compensatoria de liberar el stock reservado y pasar el pedido a estado CANCELADO

</details>

> **Hacia dónde vamos:** Ya tienes listo *Tabla/servicio Outbox + consumidor idempotente con deduplicación en node-pedidos* dentro de `~/labs/node-microservices/aurora-node-ms`. En el [Módulo 12: Docker/K8s/CI Node](/curso/node-microservices/12) continuaremos sobre estos mismos archivos para avanzar a **Ruta Node · Contenedores Docker multi-stage, Kubernetes, HPA y CI/CD**.
