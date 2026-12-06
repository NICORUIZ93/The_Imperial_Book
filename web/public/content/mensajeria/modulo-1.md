# Módulo 1: Patrones base de comunicación: Point-to-Point, Pub/Sub y Competing Consumers

> **De dónde venimos:** En el [Módulo 0: Mensajería desde cero](/curso/mensajeria/0) dejaste listo en `~/labs/mensajeria/aurora-msg`: *Carpeta viva ~/labs/mensajeria/aurora-msg con simulador de cola FIFO ejecutable*. Seguimos trabajando dentro de **la misma carpeta `~/labs/mensajeria/aurora-msg`** de **Tienda Aurora Mensajería (aurora-msg)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Patrones base de comunicación: Point-to-Point, Pub/Sub y Competing Consumers**.

## Aprende construyendo

### Tema 1: Point-to-Point (Cola de tareas) y Competing Consumers para escalar trabajo · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar **cola (point-to-point)** para repartir trabajo entre réplicas del mismo servicio: Escalado horizontal puro
- confirmar con `ack` solo después de completar la tarea: Si el Worker 2 cae a mitad de camino, el broker reentrega Msg 2 al Worker 1
- distinguir cuándo quieres «uno de ellos» vs «todos ellos»: Decisión arquitectónica #1 en mensajería

> **Antes de empezar:** Cuando necesitas que una tarea (como generar una factura) se haga **exactamente una vez**, todos los trabajadores compiten por sacar el siguiente mensaje de la misma cola.

> **Problema real:** Un equipo escala de 1 a 4 instancias de un worker usando Pub/Sub por error, ¡y envía 4 correos duplicados por cada compra!

> **En palabras sencillas:** En **Point-to-Point (Competing Consumers)**, el broker entrega cada mensaje a **uno solo** de los workers disponibles. Si tienes 4 workers, procesas 4 veces más rápido sin repetir trabajo.

#### Cómo funciona

```mermaid
flowchart LR
  Q["Cola: facturas"] -->|"Msg 1"| W1["Worker 1"]
  Q -->|"Msg 2"| W2["Worker 2"]
  Q -->|"Msg 3"| W3["Worker 3"]
```

1. **Usar **Cola (Point-to-Point)** para repartir trabajo entre réplicas del mismo servicio:** Escalado horizontal puro.
2. **Confirmar con `ACK` solo después de completar la tarea:** Si el Worker 2 cae a mitad de camino, el broker reentrega Msg 2 al Worker 1.
3. **Distinguir cuándo quieres «uno de ellos» vs «todos ellos»:** Decisión arquitectónica #1 en mensajería.

#### Glosario del tema
- **Competing Consumers:** Patrón donde múltiples instancias del mismo servicio leen de una misma cola para repartirse la carga en paralelo.
- **ACK (Acknowledgement):** Confirmación que envía el consumidor al broker indicando que ya procesó el mensaje y puede eliminarse o avanzar el puntero.


![Flujo animado de procesamiento asíncrono con colas](content/figures/animados/procesamiento-asincrono.svg)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Mensajería (aurora-msg)** · Carpeta única `~/labs/mensajeria/aurora-msg` · Archivo que creas o editas ahora: `src/04_competing_consumers.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/mensajeria/aurora-msg`: `src/03_amortiguador.mjs` · Comando para probarlo: `node src/04_competing_consumers.mjs`.

Asegúrate de estar dentro de `~/labs/mensajeria/aurora-msg` y crea o actualiza `src/04_competing_consumers.mjs`:

```js
const cola = ['FAC-1', 'FAC-2', 'FAC-3', 'FAC-4', 'FAC-5', 'FAC-6'];
const workers = ['Worker-A', 'Worker-B'];
let idx = 0;
while (cola.length > 0) {
  const tarea = cola.shift();
  const w = workers[idx++ % workers.length];
  console.log(`${w} procesó y confirmó ACK de ${tarea}`);
}
```

Ejecuta en tu terminal dentro de `~/labs/mensajeria/aurora-msg`:

```bash
node src/04_competing_consumers.mjs
```

Cada factura es atendida por un único worker y la carga se reparte equitativamente.

> **Salida esperada:**
> ```text
> Worker-A procesó y confirmó ACK de FAC-1
> Worker-B procesó y confirmó ACK de FAC-2
> ...
> ```

> **Trampa común:** Enviar `ACK` automático nada más recibir el mensaje (*auto-ack*) antes de guardar en BD: si el proceso falla 2 ms después, el mensaje desaparece para siempre.

> **Si algo falla:**
> - **Regla de oro:** Siempre **Manual ACK** después de completar y persistir el trabajo.

> **Dudas frecuentes:**
> - *¿Qué pasa si un worker tarda demasiado en enviar ACK?* El broker asume que murió (tras un timeout) y reenvía el mensaje a otro worker.

#### Ejercicio verificable 1
¿Por qué nunca debes usar `auto-ack` en tareas críticas como cobros o generación de facturas?

**Respuesta esperada:** Porque el broker borra el mensaje antes de que el worker termine; si el proceso cae a mitad del trabajo, el mensaje se pierde para siempre

</details>

### Tema 2: Publish/Subscribe (Pub/Sub): un mismo hecho interesa a muchos servicios · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- desacoplar emisor de receptores: el productor nunca sabe cuántos suscriptores hay: Puedes añadir «Puntos de Lealtad» mañana sin tocar 1 línea de Pedidos
- combinar pub/sub + competing consumers en sistemas reales: Cada servicio suscrito tiene su propio *Consumer Group* (Kafka) o su propia cola enlazada al Exchange (RabbitMQ)
- ejecutar el bus pub/sub en `src/05_pubsub_bus.mjs`: Verás un solo evento entregándose a 3 servicios independientes

> **Antes de empezar:** Cuando ocurre el evento `pedido.pagado`, **Inventario** quiere descontar stock, **Facturación** quiere emitir PDF y **Notificaciones** quiere mandar WhatsApp/Email.

> **Problema real:** El servicio de Pedidos tiene que llamar por HTTP a 6 servicios distintos y conocer las URLs de todos; cada vez que nace un nuevo consumidor hay que modificar Pedidos.

> **En palabras sencillas:** En **Pub/Sub**, Pedidos publica UNA sola vez el evento `pedido.pagado` en un **Tópico/Exchange**. Cada servicio interesado se suscribe con su propia cola y recibe su copia independiente sin que Pedidos sepa siquiera que existen.

#### Cómo funciona

```mermaid
flowchart LR
  Ped["Pedidos"] -->|"Publica 1 vez"| Top["Tópico: pedido.pagado"]
  Top --> S1["Suscriptor: Inventario"]
  Top --> S2["Suscriptor: Facturación"]
  Top --> S3["Suscriptor: Analítica"]
```

1. **Desacoplar emisor de receptores: el productor nunca sabe cuántos suscriptores hay:** Puedes añadir «Puntos de Lealtad» mañana sin tocar 1 línea de Pedidos.
2. **Combinar Pub/Sub + Competing Consumers en sistemas reales:** Cada servicio suscrito tiene su propio *Consumer Group* (Kafka) o su propia cola enlazada al Exchange (RabbitMQ).
3. **Ejecutar el bus Pub/Sub en `src/05_pubsub_bus.mjs`:** Verás un solo evento entregándose a 3 servicios independientes.

#### Glosario del tema
- **Pub/Sub (Publish/Subscribe):** Modelo donde un productor publica un evento en un tópico/exchange y múltiples suscriptores independientes reciben cada uno su copia.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Mensajería (aurora-msg)** · Carpeta única `~/labs/mensajeria/aurora-msg` · Archivo que creas o editas ahora: `src/05_pubsub_bus.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/mensajeria/aurora-msg`: `src/04_competing_consumers.mjs` · Comando para probarlo: `node src/05_pubsub_bus.mjs`.

Asegúrate de estar dentro de `~/labs/mensajeria/aurora-msg` y crea o actualiza `src/05_pubsub_bus.mjs`:

```js
const suscriptores = new Map();
function suscribir(evento, nombre, fn) {
  const lista = suscriptores.get(evento) ?? [];
  lista.push({ nombre, fn });
  suscriptores.set(evento, lista);
}
function publicar(evento, data) {
  for (const s of suscriptores.get(evento) ?? []) s.fn(data);
}
suscribir('pedido.pagado', 'Inventario', (d) => console.log('[Inventario] Descontando stock de', d.id));
suscribir('pedido.pagado', 'Facturacion', (d) => console.log('[Facturacion] Emitiendo PDF de', d.id));
suscribir('pedido.pagado', 'Email', (d) => console.log('[Email] Enviando recibo de', d.id));
publicar('pedido.pagado', { id: 'PED-77', total: 89 });
```

Ejecuta en tu terminal dentro de `~/labs/mensajeria/aurora-msg`:

```bash
node src/05_pubsub_bus.mjs
```

Un único `publicar(...)` dispara los 3 módulos independientes con cero acoplamiento directo.

> **Salida esperada:**
> ```text
> [Inventario] Descontando stock de PED-77
> [Facturacion] Emitiendo PDF de PED-77
> [Email] Enviando recibo de PED-77
> ```

> **Trampa común:** Que un fallo del consumidor de Email bloquee al consumidor de Inventario: cada suscriptor debe leer su propia cola/grupo aislado.

> **Si algo falla:**
> - **Combinación ganadora:** Pub/Sub entre **servicios distintos** (Inventario vs Email) + Competing Consumers entre **réplicas del mismo servicio** (Email-1 vs Email-2).

> **Dudas frecuentes:**
> - *¿Puedo usar Request-Reply sobre colas?* Sí (con cabecera `replyTo` y `correlationId`), aunque suele ser preferible HTTP/gRPC salvo que necesites colas por firewall o asincronía larga.

#### Ejercicio verificable 2
En una arquitectura con Inventario (3 réplicas) y Facturación (2 réplicas) escuchando `pedido.pagado`, ¿cuántas veces debe procesarse el evento en total?

**Respuesta esperada:** Exactamente una vez en una de las 3 réplicas de Inventario y exactamente una vez en una de las 2 réplicas de Facturación

</details>

### Tema 3: Comparativa clara: RabbitMQ (Message Broker) vs Apache Kafka (Event Log) vs SQS/PubSub · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- elegir **rabbitmq / sqs** para colas de tareas, enrutamiento complejo, prioridades y simplicidad operativa: Cubre el 80 % de apps empresariales
- elegir **kafka / redpanda** cuando necesitas alto volumen (decenas de miles msg/s), replay histórico o streaming de eventos: Ideal para analítica, auditoría y Event-Driven a gran escala
- registrar la matriz de decisión en `docs/elegir-broker.md`: Referencia rápida para entrevistas y diseño

> **Antes de empezar:** Muchos principiantes eligen Kafka solo porque «está de moda» cuando una cola simple de RabbitMQ o SQS habría sido 10 veces más sencilla de operar.

> **Problema real:** Un equipo pequeño instala un clúster Kafka complejo solo para enviar 50 correos al día.

> **En palabras sencillas:** **RabbitMQ / Amazon SQS** son buzones clásicos: borran el mensaje al confirmarlo (`ACK`), ideales para tareas, enrutamiento fino y colas de trabajo. **Apache Kafka** es un **libro contable inmutable (log distribuido)**: guarda los eventos días o semanas permitiendo que varios consumidores los lean a su ritmo e incluso los **reproduzcan (replay)** desde el principio.

#### Cómo funciona

```mermaid
flowchart LR
  RMQ["RabbitMQ / SQS: borra al ACK (tareas + enrutamiento)"]
  KFK["Kafka / Redpanda: log retenido + replay + alto caudal"]
```

1. **Elegir **RabbitMQ / SQS** para colas de tareas, enrutamiento complejo, prioridades y simplicidad operativa:** Cubre el 80 % de apps empresariales.
2. **Elegir **Kafka / Redpanda** cuando necesitas alto volumen (decenas de miles msg/s), replay histórico o streaming de eventos:** Ideal para analítica, auditoría y Event-Driven a gran escala.
3. **Registrar la matriz de decisión en `docs/elegir-broker.md`:** Referencia rápida para entrevistas y diseño.

#### Glosario del tema
- **Log distribuido (Event Log):** Estructura solo de anexado (*append-only*) usada por Kafka donde los eventos permanecen almacenados según una política de retención aunque ya hayan sido leídos.
- **Replay:** Capacidad de rebobinar el offset de un consumidor en Kafka para volver a procesar eventos pasados (por ejemplo, tras corregir un bug o poblar una nueva vista).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Mensajería (aurora-msg)** · Carpeta única `~/labs/mensajeria/aurora-msg` · Archivo que creas o editas ahora: `docs/elegir-broker.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/mensajeria/aurora-msg`: `docs/` · Comando para probarlo: `test -f docs/elegir-broker.md && echo "Matriz broker lista"`.

Asegúrate de estar dentro de `~/labs/mensajeria/aurora-msg` y crea o actualiza `docs/elegir-broker.md`:

```markdown
# Matriz de decisión de brokers — Tienda Aurora
| Necesidad | Broker recomendado |
|---|---|
| Colas de tareas (emails, PDFs, jobs) con enrutamiento flexible | RabbitMQ / Amazon SQS |
| Streaming masivo, múltiples consumidores independientes y replay histórico | Apache Kafka / Redpanda |
| Mensajería gestionada sin operar servidores en nube | AWS SQS+SNS / GCP Pub/Sub |
```

Ejecuta en tu terminal dentro de `~/labs/mensajeria/aurora-msg`:

```bash
test -f docs/elegir-broker.md && echo "Matriz broker lista"
```

Ya sabes elegir el broker correcto por requisitos técnicos, no por moda.

> **Salida esperada:**
> ```text
> Matriz broker lista
> ```

> **Trampa común:** Usar Redis Pub/Sub básico para pagos críticos: Redis Pub/Sub es *fire-and-forget* (si nadie está conectado en ese milisegundo, el mensaje se pierde; para persistencia en Redis existen **Redis Streams**).

> **Si algo falla:**
> - **Nota:** Si ya usas nube (AWS/GCP), SQS+SNS o Cloud Pub/Sub eliminan casi todo el mantenimiento operativo.

> **Dudas frecuentes:**
> - *¿Qué es Redpanda?* Un broker 100 % compatible con el protocolo de Kafka escrito en C++ sin JVM, mucho más liviano en desarrollo y producción.

#### Ejercicio verificable 3
¿Qué capacidad clave ofrece el modelo de *Event Log* de Apache Kafka que una cola tradicional de RabbitMQ no ofrece por defecto?

**Respuesta esperada:** Retener los eventos durante un período configurable permitiendo que múltiples consumidores independientes lean el historial o hagan replay rebobinando su offset

</details>

> **Hacia dónde vamos:** Ya tienes listo *Simulador ejecutable de bus Pub/Sub con múltiples suscriptores independientes* dentro de `~/labs/mensajeria/aurora-msg`. En el [Módulo 2: RabbitMQ (AMQP)](/curso/mensajeria/2) continuaremos sobre estos mismos archivos para avanzar a **RabbitMQ (AMQP) paso a paso: Exchanges, Bindings, Colas y durabilidad**.
