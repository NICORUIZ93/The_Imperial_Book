# Módulo 10 · Comunicación entre microservicios con Node.js

Los microservicios Node.js se comunican cruzando fronteras de red mediante HTTP/REST (`fetch` nativo con `AbortSignal.timeout` o Axios), contratos binarios **gRPC + Protobuf**, agregación en frontera con **GraphQL / DataLoader**, eventos asíncronos (**KafkaJS**, **amqplib**) y mensajería ligera de baja latencia (**NATS / JetStream**). La elección del protocolo impacta directamente acoplamiento temporal, latencia p99, compatibilidad evolutiva y recuperación ante fallos.

## Objetivos del módulo

- Configurar peticiones REST seguras en Node 24 usando `fetch` nativo y `AbortSignal.timeout(...)` evitando cascadas por cuelgues.
- Diseñar contratos `.proto` compatibles para **gRPC** sin reutilizar tags ni romper consumidores desplegados.
- Usar **GraphQL** en BFFs evitando consultas **N+1** mediante `DataLoader` y límites de profundidad.
- Diferenciar semántica de **Kafka**, **RabbitMQ** y **NATS (Core vs JetStream)** junto al árbol de decisión **Sync vs Async**.

> **De dónde venimos:** En el [Módulo 9: Spring · Comunicación](/curso/microservicios/9) cerraste *Comunicación con contratos explícitos y fallos controlados*. Ahora abres `~/labs/microservicios/m10` dentro del proyecto **Tienda Aurora distribuida** para dar el siguiente paso lógico: **Ruta Node · Comunicación entre microservicios con Node**.

## Aprende construyendo

### Tema 1: REST en Node 24 con `fetch` / Axios y timeouts reales · Intermedio · 120 min

> **Problema real:** `orders-service` llama a `inventory-service` con HTTP sin `timeout`; cuando inventario sufre ralentización en BD, las peticiones en vuelo se acumulan en Node hasta agotar file descriptors y memoria, tumbando ambos servicios.

> **Modelo mental:** En Node 24 `fetch` viene incluido de serie con `AbortSignal.timeout(ms)`: cada llamada remota lleva un cronómetro estricto; si vence el plazo, aborta la espera de socket y activa fallback o fallo rápido.

<details>
<summary>Capa 1: Versión esencial — Servidor de prueba y cliente `fetch` con timeout</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m10` · Archivo/entorno `server.mjs` · Estado previo: arrancas limpio en `~/labs/microservicios/m10` tras completar la preparación inicial del capítulo · Ejecución: `node server.mjs`.

```js
// server.mjs
import http from 'node:http';

const srv = http.createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/stock/A1') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ sku: 'A1', qty: 2 }));
    return;
  }
  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ error: 'not_found' }));
});

srv.listen(0, '127.0.0.1', async () => {
  try {
    const { port } = srv.address();
    const r = await fetch(`http://127.0.0.1:${port}/stock/A1`, {
      signal: AbortSignal.timeout(500),
    });
    console.log('status:', r.status, 'qty:', (await r.json()).qty);
  } finally {
    srv.close();
  }
});
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Undici / Keep-Alive y retries seguros</summary>

1. En Node moderno, `fetch` corre sobre **Undici** reutilizando conexiones keep-alive. Ajusta timeouts tanto de cabeceras como de cuerpo para descargas largas.
2. Solo reintenta automáticamente ante errores de red o HTTP `503`/`429` cuando el método es seguro (`GET`) o incluye `Idempotency-Key` con backoff exponencial y jitter.

</details>

> **Trampa común:** Envolver `fetch(url)` sin pasar `signal: AbortSignal.timeout(...)` confiando en el timeout del balanceador Nginx o del cliente móvil mientras el servidor interno mantiene miles de promesas abiertas.

#### Glosario del tema

- **`AbortSignal.timeout(ms)`**: mecanismo estándar Web/Node que cancela automáticamente una petición `fetch` cuando supera el límite configurado.
- **Keep-Alive (Undici)**: reutilización de conexiones TCP abiertas para ahorrar handshakes TLS entre llamadas internas repetitivas.

#### Ejercicio verificable

¿Por qué un reintento automático ante `TimeoutError` en `POST /orders` puede crear dos pedidos idénticos si falta `Idempotency-Key`?

<details>
<summary>Ver solución comentada</summary>

Porque el servidor receptor pudo recibir y confirmar el primer `POST` mientras el timeout del cliente ocurrió esperando la respuesta HTTP de vuelta; reintentar sin clave única vuelve a ejecutar la creación como si fuera una petición distinta.

</details>

---

### Tema 2: gRPC en Node.js con `@grpc/grpc-js` · Avanzado · 120 min

> **Problema real:** Un servicio interno de pricing envía payloads JSON enormes a alta frecuencia generando alta latencia por parsing y además rompe el cliente al cambiar tipos sin esquema tipado.

> **Modelo mental:** gRPC usa contratos `.proto` estrictos sobre HTTP/2 multiplexado. La regla de oro evolutiva es: los campos se identifican en la red por su número (`= 1`, `= 2`), nunca reutilices números borrados (decláralos `reserved`) ni alteres su tipo binario.

<details>
<summary>Capa 1: Versión esencial — Contrato `.proto` tipado y verificación</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m10` · Archivo/entorno `service-config.yaml` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/microservicios/m10` · Ejecución: `ejecuta el bloque práctico dentro de ~/labs/microservicios/m10`.

```proto
// inventory.proto
syntax = "proto3";
package inventory;

service Inventory {
  rpc GetStock (StockRequest) returns (StockResponse);
}

message StockRequest {
  string sku = 1;
}

message StockResponse {
  string sku = 1;
  int32 qty = 2;
}
```

En Node.js carga el esquema estático/dinámicamente con `@grpc/grpc-js` + `@grpc/proto-loader` o genera código TypeScript seguro con `ts-proto`, y pasa siempre un `deadline` por llamada (`{ deadline: Date.now() + 300 }`).

</details>

<details>
<summary>Capa 2: Profundización profesional — Balanceo HTTP/2 en Kubernetes</summary>

Un `Service` ClusterIP estándar de Kubernetes balancea **conexiones TCP**, no peticiones individuales HTTP/2. Como gRPC mantiene una conexión larga multiplexada, todos los RPC pueden acabar en un único pod nuevo tras escalar a menos que uses un service mesh L7 (Linkerd/Envoy) o `dns:///` headless service con balanceo `round_robin` en cliente `@grpc/grpc-js`.

</details>

> **Trampa común:** Reutilizar el número de campo `= 2` tras eliminar un campo viejo o usar gRPC directo desde navegadores web sin proxy HTTP/JSON o `grpc-web` / Connect.

#### Glosario del tema

- **Multiplexación HTTP/2**: envío simultáneo e intercalado de múltiples streams de peticiones/respuestas sobre una única conexión TCP.
- **gRPC Deadline**: instante absoluto de expiración propagado entre servicios para abortar operaciones ya vencidas.

#### Ejercicio verificable

Si escalas de 1 a 4 réplicas un servidor gRPC en Kubernetes detrás de un ClusterIP estándar sin mesh ni headless DNS, ¿por qué los nuevos pods casi no reciben tráfico?

<details>
<summary>Ver solución comentada</summary>

Porque kube-proxy/iptables balancea en L4 cuando se abre la conexión TCP inicial; los clientes gRPC existentes mantienen abierta su única conexión HTTP/2 larga hacia el pod original y nunca reabren nuevas conexiones hacia los nuevos pods.

</details>

---

### Tema 3: GraphQL como BFF con Apollo Server y `DataLoader` · Avanzado · 120 min

> **Problema real:** Un BFF GraphQL consulta una lista de 50 pedidos junto a su producto; cada `Order.product` dispara un `fetch` individual en el resolver, lanzando 50 peticiones simultáneas que saturan `catalog-service` (**N+1**), o un usuario envía una query recursiva anidada 20 niveles tirando el servidor.

> **Modelo mental:** GraphQL es excelente en la capa BFF móvil/web para pedir exactamente los campos de pantalla en una sola ronda HTTP, pero exige **`DataLoader`** (agrupar llamadas de un mismo tick en batch) y **límites de profundidad/complejidad** contra consultas abusivas.

<details>
<summary>Capa 1: Versión esencial — Schema limpio y selección de campos</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m10` · Archivo/entorno `schema.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/microservicios/m10` · Ejecución: `node schema.mjs`.

```js
// schema.mjs
const schema = `
  type Order { id: ID!, sku: String! }
  type Query { order(id: ID!): Order }
`;

function parseFields(query) {
  return query.includes('sku') ? ['sku'] : [];
}

console.log(schema.includes('type Query'));
console.log(parseFields('{ order(id: "1") { sku } }'));
```

Para resolver `Order.product` en listas de 50 órdenes con una única llamada `GET /products?ids=a,b,c`, envuelve el repositorio de carga dentro de un `DataLoader` creado **por petición HTTP** (nunca singleton global entre usuarios).

</details>

<details>
<summary>Capa 2: Profundización profesional — Seguridad por campo y query limits</summary>

1. Desactiva **Introspection** y landing pages interactivas en producción para APIs públicas sensibles si no es API de terceros documentada.
2. Configura límites de profundidad (`depthLimit(5)`) y coste/complejidad máximo en Apollo Server para rechazar queries DoS profundamente anidadas antes de ejecutar resolvers.
3. Coloca validaciones de autorización en resolvers/directivas o en la capa de servicio subyacente, nunca confiando en ocultar campos en UI.

</details>

> **Trampa común:** Instanciar un `DataLoader` de forma global compartida fuera del contexto de petición HTTP: mezcla datos privados en caché entre sesiones de usuarios diferentes.

#### Glosario del tema

- **`DataLoader`**: utilidad que agrupa múltiples peticiones individuales ocurridas en un mismo ciclo del event loop en una única consulta batch (`ids[]`).
- **BFF (Backend For Frontend)**: servicio adaptador diseñado para agregar y dar forma exacta a los datos requeridos por una interfaz web o móvil concreta.

#### Ejercicio verificable

¿Por qué `DataLoader` debe instanciarse nuevo en cada petición HTTP entrante al servidor GraphQL en lugar de reutilizarse en ámbito módulo global?

<details>
<summary>Ver solución comentada</summary>

Porque `DataLoader` cachea por defecto resultados en memoria durante su vida útil para deduplicar IDs repetidos en un árbol GraphQL; si fuera global devolvería datos obsoletos o privados de otro usuario autenticado.

</details>

---

### Tema 4: Mensajería asíncrona con `kafkajs` y `amqplib` (RabbitMQ) · Avanzado · 150 min

> **Problema real:** Un servicio publica `OrderCreated` a Kafka/RabbitMQ y el consumidor sufre un reinicio parcial tras descontar stock antes de hacer `commitOffset`/`ack`: al volver arrancar procesa de nuevo el mismo mensaje y descuenta el inventario por duplicado.

> **Modelo mental:** Todo broker distribuido trabaja en la práctica con entrega **at-least-once**; diseña tus consumidores (`kafkajs` o `amqplib`) asumiendo que recibirás eventos repetidos por reequilibrio o caída, garantizando idempotencia por `event.id`, reintentos acotados y envío a **DLQ** si el mensaje no es recuperable.

<details>
<summary>Capa 1: Versión esencial — Idempotencia de consumo en Node</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m10` · Archivo/entorno `event.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 3** dentro de `~/labs/microservicios/m10` · Ejecución: `node event.mjs`.

```js
// event.mjs
const event = {
  id: 'evt-1',
  type: 'OrderCreated',
  orderId: 'o-1',
  occurredAt: '2026-12-05T10:00:00Z',
};

const processed = new Set();
function consume(evt) {
  if (processed.has(evt.id)) return 'duplicate';
  processed.add(evt.id);
  return 'processed';
}

console.log(consume(event)); // processed
console.log(consume(event)); // duplicate
```

- **Kafka (`kafkajs`)**: log append-only retenido durante días/semanas; permite **replay** moviendo offsets y orden garantizado por clave dentro de una partición.
- **RabbitMQ (`amqplib`)**: cola inteligente con exchanges/bindings flexibles, borrado tras `channel.ack(msg)` y colas **Dead Letter Exchange (DLX)** nativas por mensaje.

</details>

<details>
<summary>Capa 2: Profundización profesional — Prefetch y bloqueo del Event Loop</summary>

1. En `amqplib`, configura **`channel.prefetch(10)`** para impedir que RabbitMQ empuje miles de mensajes sin `ack` en RAM provocando `OOMKill` del proceso Node.
2. En `kafkajs`, vigila **`heartbeatInterval` y `sessionTimeout`**: si un consumidor hace cálculos síncronos pesados bloqueando el Event Loop más tiempo que el timeout de sesión, Kafka expulsará al consumidor disparando una tormenta de rebalanceos (*rebalance storm*).

</details>

> **Trampa común:** Hacer `channel.ack(msg)` en RabbitMQ justo al leer el mensaje (o usar `noAck: true`) antes de guardarlo en PostgreSQL: si el proceso cae en mitad del insert, el mensaje se perdió para siempre.

#### Glosario del tema

- **`prefetch` (QoS AMQP)**: número máximo de mensajes sin confirmar (`unacked`) que RabbitMQ envía simultáneamente a un consumidor Node.
- **Rebalance Storm**: ciclo repetido donde consumidores Kafka pierden heartbeats por bloqueo o lentitud y redistribuyen particiones continuamente sin progresar.

#### Ejercicio verificable

¿Por qué un consumidor RabbitMQ debe enviar `channel.ack(msg)` únicamente después de persistir exitosamente su efecto en base de datos?

<details>
<summary>Ver solución comentada</summary>

Si confirmas `ack` antes de persistir y la BD falla o el contenedor cae, el broker elimina el mensaje de la cola perdiendo el evento de negocio irreversiblemente. Confirmar tras el commit (junto con verificación idempotente en consumidores por si falla el `ack` posterior) garantiza cero pérdidas.

</details>

---

### Tema 5: NATS Core vs NATS JetStream · Intermedio · 90 min

> **Problema real:** Un servicio emite avisos críticos de facturación mediante `nc.publish('orders.created', ...)` en **NATS Core**, pero el consumidor estaba reiniciándose durante esos 4 segundos y los eventos desaparecen silenciosamente en el aire.

> **Modelo mental:** **NATS Core** es radio en directo ("at-most-once" ultrarrápido en memoria: quien está sintonizado en ese instante lo oye; quien no está conectado se lo pierde). **NATS JetStream** graba el historial en disco replicado ("at-least-once") añadiendo streams duraderos, replay y ACKs explícitos cuando la entrega es obligatoria.

<details>
<summary>Capa 1: Versión esencial — Jerarquía de Subjects e intención</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m10` · Archivo/entorno `subject.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 4** dentro de `~/labs/microservicios/m10` · Ejecución: `node subject.mjs`.

```js
// subject.mjs
const subject = 'orders.created.v1';
const [domain, event, version] = subject.split('.');
console.log({ domain, event, version });
```

Usa comodines jerárquicos nativos como `orders.*` o `orders.>` en suscripciones y elige JetStream (`js.publish(...)`) siempre que un evento no deba perderse ante despliegues o reinicios del consumidor.

</details>

<details>
<summary>Capa 2: Profundización profesional — Cuándo elegir NATS frente a Kafka</summary>

NATS brilla en latencia sub-milisegundo, tamaño binario diminuto (~20 MB), patrones `request/reply` nativos sin boilerplate HTTP ni brokers complejos, y clustering ligero con JetStream. Si ya operas Kafka a escala con cientos de terabytes de retención y Kafka Connect/Streams, centraliza en Kafka; si buscas bus ligero cloud-native para IoT, chat o RPC interno veloz, NATS reduce drásticamente el coste operativo.

</details>

> **Trampa común:** Usar `NATS Core` sin JetStream asumiendo semántica de cola durable similar a RabbitMQ/Kafka.

#### Glosario del tema

- **Subject**: jerarquía textual separada por puntos (`domain.event.v1`) usada por NATS para enrutar mensajes sin configuración previa pesada.
- **JetStream**: motor integrado de persistencia, streams, consumer durables y entrega at-least-once dentro de NATS.

#### Ejercicio verificable

¿Para cuál de estos dos casos encaja mejor NATS Core sin persistencia: (a) emitir telemetría efímera de estado "usuario escribiendo..." cada segundo, o (b) registrar pagos completados?

<details>
<summary>Ver solución comentada</summary>

Encaja exactamente en **(a)**: telemetría efímera en tiempo real donde perder una actualización puntual durante un reinicio es aceptable a cambio de latencia mínima. Para pagos completados (**b**) exige persistencia durable (JetStream, Kafka o Outbox).

</details>

---

### Tema 6: Árbol de decisión Sync vs Async · Avanzado · 120 min

> **Problema real:** Un equipo elige HTTP síncrono en 5 saltos encadenados para validar fraude, cobrar, descontar almacén, facturar PDF y mandar email antes de responder al botón "Comprar", llevando la latencia a 6 segundos y multiplicando fallos.

> **Modelo mental:** Pregúntate dos cosas en cada paso del flujo: **"¿El cliente necesita la respuesta AHORA para continuar?"** y **"¿Tolera este paso completarse segundos después de forma eventual?"**. Responde síncronamente solo a lo imprescindible en pantalla; delega el resto a eventos asíncronos.

```mermaid
flowchart TD
  Q{Necesita respuesta inmediata?}
  Q -- Si --> S[Sync: REST / gRPC + Timeout]
  Q -- No --> A{Tolera consistencia eventual?}
  A -- Si --> AS[Async: Kafka / RabbitMQ / JetStream]
  A -- No --> C[Coordinacion: Saga / Request-Reply acotado]
```

<details>
<summary>Capa 1: Versión esencial — Regla programática de decisión</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m10` · Archivo/entorno `decision.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 5** dentro de `~/labs/microservicios/m10` · Ejecución: `node decision.mjs`.

```js
// decision.mjs
function chooseChannel({ needsImmediateResult, canBeEventual }) {
  if (needsImmediateResult) return 'sync-with-timeout';
  if (canBeEventual) return 'async-broker-event';
  return 'coordinate-saga';
}

console.log(chooseChannel({ needsImmediateResult: true, canBeEventual: false }));
console.log(chooseChannel({ needsImmediateResult: false, canBeEventual: true }));
console.log(chooseChannel({ needsImmediateResult: false, canBeEventual: false }));
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Combinación híbrida real</summary>

El flujo óptimo casi nunca es 100% síncrono ni 100% asíncrono: en checkout autenticas pago de forma síncrona con timeout breve (`< 1.5s`) e `Idempotency-Key`, guardas orden + Outbox atómicamente y respondes `202 Accepted` / `201 Created`, mientras email, analytics, puntos y factura PDF se ejecutan de forma asíncrona sin penalizar la experiencia del usuario.

</details>

> **Trampa común:** Construir cadenas síncronas largas (`A -> B -> C -> D`) cuya disponibilidad efectiva cae multiplicativamente ($0.99^4 \approx 96\%$) y dispara la latencia de cola p99.

#### Glosario del tema

- **Acoplamiento temporal**: dependencia operativa donde el emisor falla o se bloquea si el receptor está temporalmente lento o fuera de línea.
- **Availability Multiplicative Penalty**: caída compuesta de disponibilidad al encadenar múltiples llamadas síncronas obligatorias en una misma petición usuario.

#### Ejercicio verificable

Si un flujo síncrono depende secuencialmente de 4 microservicios distintos y cada uno tiene 99.0% de disponibilidad, ¿cuál es la disponibilidad teórica conjunta sin fallbacks?

<details>
<summary>Ver solución comentada</summary>

$0.99^4 \approx 0.9606$ (**96.06%**), equivalente a casi **30 horas de degradación al mes** aunque cada servicio individual cumpla su 99%. Reducir pasos síncronos críticos con eventos asíncronos o fallbacks es vital para proteger el SLA global.

</details>

---

## Cierre del módulo

Elegir la comunicación correcta en Node.js es equilibrar latencia, acoplamiento y fiabilidad: aplica timeouts explícitos con `AbortSignal.timeout` en REST, preserva compatibilidad por tags en gRPC, controla el problema N+1 en BFFs GraphQL con `DataLoader`, diseña consumidores Kafka/RabbitMQ idempotentes y distingue sin dudar qué parte de un flujo requiere sincronía frente a eventos asíncronos.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Módulo de comunicación con trade-offs operativos* en `~/labs/microservicios/m10`. En el [Módulo 11: Spring · Infraestructura Cloud](/curso/microservicios/11) tomarás exactamente esta base para construir **Ruta Spring · Infraestructura distribuida con Spring Cloud**.
