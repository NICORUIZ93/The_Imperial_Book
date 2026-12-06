# Módulo 2: RabbitMQ (AMQP) paso a paso: Exchanges, Bindings, Colas y durabilidad

> **De dónde venimos:** En el [Módulo 1: Colas vs Pub/Sub](/curso/mensajeria/1) dejaste listo en `~/labs/mensajeria/aurora-msg`: *Simulador ejecutable de bus Pub/Sub con múltiples suscriptores independientes*. Seguimos trabajando dentro de **la misma carpeta `~/labs/mensajeria/aurora-msg`** de **Tienda Aurora Mensajería (aurora-msg)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **RabbitMQ (AMQP) paso a paso: Exchanges, Bindings, Colas y durabilidad**.

## Aprende construyendo

### Tema 1: Cómo enruta RabbitMQ: Producer -> Exchange -> Binding -> Queue · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender `direct`, `fanout` y `topic` exchanges: Con esos 3 cubres el 99 % de topologías AMQP
- implementar un enrutador `topic` real en `src/06_rabbitmq_router.mjs`: Verás cómo funcionan `*` y `#` en código puro
- declarar colas con `durable: true` y mensajes con `deliverymode: 2` (persistentes): Sobreviven a reinicios del broker

> **Antes de empezar:** En RabbitMQ un productor **nunca publica directamente en una cola**; publica en un **Exchange** (oficina de correos) con una etiqueta llamada `routingKey`, y las reglas llamadas **Bindings** deciden a qué colas cae cada carta.

> **Problema real:** Un desarrollador intenta hardcodear nombres de colas dentro del servicio productor, rompiendo el desacoplamiento.

> **En palabras sencillas:** Los 3 Exchanges esenciales: **`direct`** (coincidencia exacta de `routingKey`), **`fanout`** (copia a TODAS las colas enlazadas ignorando la clave) y **`topic`** (comodines: `*` = 1 palabra, `#` = 0 o más palabras, ej. `pedido.#`).

#### Cómo funciona

```mermaid
flowchart LR
  P["Productor (key: pedido.pagado.co)"] --> EX["Topic Exchange"]
  EX -->|"pedido.#"| Q1["Cola Auditoría"]
  EX -->|"pedido.pagado.*"| Q2["Cola Logística"]
```

1. **Entender `direct`, `fanout` y `topic` exchanges:** Con esos 3 cubres el 99 % de topologías AMQP.
2. **Implementar un enrutador `topic` real en `src/06_rabbitmq_router.mjs`:** Verás cómo funcionan `*` y `#` en código puro.
3. **Declarar colas con `durable: true` y mensajes con `deliveryMode: 2` (persistentes):** Sobreviven a reinicios del broker.

#### Glosario del tema
- **Exchange:** Componente de RabbitMQ que recibe mensajes de productores y los distribuye a cero, una o varias colas según su tipo y sus bindings.
- **Binding:** Regla que conecta un Exchange con una Queue mediante un patrón de `routingKey`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Mensajería (aurora-msg)** · Carpeta única `~/labs/mensajeria/aurora-msg` · Archivo que creas o editas ahora: `src/06_rabbitmq_router.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/mensajeria/aurora-msg`: `src/05_pubsub_bus.mjs` · Comando para probarlo: `node src/06_rabbitmq_router.mjs`.

Asegúrate de estar dentro de `~/labs/mensajeria/aurora-msg` y crea o actualiza `src/06_rabbitmq_router.mjs`:

```js
function coincideTopic(patron, clave) {
  const regex = new RegExp('^' + patron.replace(/\./g, '\\.').replace(/\*/g, '[^.]+').replace(/#/g, '.*') + '$');
  return regex.test(clave);
}
const bindings = [
  { cola: 'q.auditoria', patron: 'pedido.#' },
  { cola: 'q.envios_co', patron: 'pedido.pagado.co' },
  { cola: 'q.pagos_todos', patron: 'pedido.pagado.*' },
];
const routingKey = 'pedido.pagado.co';
console.log('Destino para', routingKey, '->', bindings.filter(b => coincideTopic(b.patron, routingKey)).map(b => b.cola));
```

Ejecuta en tu terminal dentro de `~/labs/mensajeria/aurora-msg`:

```bash
node src/06_rabbitmq_router.mjs
```

El Topic Exchange entrega el evento automáticamente a las 3 colas cuyos patrones coinciden.

> **Salida esperada:**
> ```text
> Destino para pedido.pagado.co -> [ 'q.auditoria', 'q.envios_co', 'q.pagos_todos' ]
> ```

> **Trampa común:** Crear una cola `durable: true` pero olvidar enviar los mensajes con `persistent: true` (`deliveryMode: 2`): al reiniciar RabbitMQ, la cola sobrevive pero **vacía**.

> **Si algo falla:**
> - **En producción (RabbitMQ moderno):** Usa **Quorum Queues** (`x-queue-type: quorum`, basadas en consenso Raft) en vez de las antiguas classic mirrored queues para alta disponibilidad real.

> **Dudas frecuentes:**
> - *¿Qué pasa si un mensaje llega a un Exchange y no coincide ningún Binding?* RabbitMQ lo descarta silenciosamente (salvo que configures un *Alternate Exchange* o `mandatory: true`).

#### Ejercicio verificable 1
En un `topic` exchange de RabbitMQ, ¿qué diferencia hay entre los comodines `*` y `#` en un binding?

**Respuesta esperada:** * coincide exactamente con una palabra separada por puntos, mientras que # coincide con cero o más palabras

</details>

### Tema 2: Levantar RabbitMQ en local con Docker Compose y panel de administración · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- guardar `docker-compose.rabbitmq.yml` en `~/labs/mensajeria/aurora-msg`: Entorno reproducible en 1 comando (`docker compose -f docker-compose.rabbitmq.yml up -d`)
- usar `healthcheck` real con `rabbitmq-diagnostics ping`: Evita que tus apps arranquen antes de que el broker esté listo
- validar la existencia y estructura del archivo: Listo para practicar

> **Antes de empezar:** Para probar colas reales en tu máquina no necesitas instalar Erlang a mano: un `docker-compose.rabbitmq.yml` levanta RabbitMQ + su interfaz web visual en el puerto `15672`.

> **Problema real:** Aprender AMQP solo en teoría sin ver las colas, tasas de entrega y mensajes sin confirmar en tiempo real.

> **En palabras sencillas:** La imagen oficial `rabbitmq:3.13-management-alpine` abre el puerto `5672` (AMQP para tus apps) y `15672` (UI web de monitoreo) con `healthcheck` integrado.

#### Cómo funciona

```mermaid
flowchart LR
  App["Tus apps (Node/Spring)"] -->|":5672 AMQP"| RMQ["RabbitMQ Container"]
  Nav["Navegador"] -->|":15672 UI"| RMQ
```

1. **Guardar `docker-compose.rabbitmq.yml` en `~/labs/mensajeria/aurora-msg`:** Entorno reproducible en 1 comando (`docker compose -f docker-compose.rabbitmq.yml up -d`).
2. **Usar `healthcheck` real con `rabbitmq-diagnostics ping`:** Evita que tus apps arranquen antes de que el broker esté listo.
3. **Validar la existencia y estructura del archivo:** Listo para practicar.

#### Glosario del tema
- **AMQP 0-9-1:** Protocolo binario estándar que hablan clientes de Java, Node, Go, Python y .NET con RabbitMQ.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Mensajería (aurora-msg)** · Carpeta única `~/labs/mensajeria/aurora-msg` · Archivo que creas o editas ahora: `docker-compose.rabbitmq.yml` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/mensajeria/aurora-msg`: `package.json` · Comando para probarlo: `test -f docker-compose.rabbitmq.yml && grep -q "rabbitmq-diagnostics" docker-compose.rabbitmq.yml && echo "Compose RabbitMQ listo"`.

Asegúrate de estar dentro de `~/labs/mensajeria/aurora-msg` y crea o actualiza `docker-compose.rabbitmq.yml`:

```yaml
services:
  rabbitmq:
    image: rabbitmq:3.13-management-alpine
    ports:
      - "5672:5672"
      - "15672:15672"
    environment:
      RABBITMQ_DEFAULT_USER: aurora
      RABBITMQ_DEFAULT_PASS: aurora_dev_123
    healthcheck:
      test: ["CMD", "rabbitmq-diagnostics", "-q", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5
```

Ejecuta en tu terminal dentro de `~/labs/mensajeria/aurora-msg`:

```bash
test -f docker-compose.rabbitmq.yml && grep -q "rabbitmq-diagnostics" docker-compose.rabbitmq.yml && echo "Compose RabbitMQ listo"
```

Tienes RabbitMQ con UI de gestión y healthcheck listo para levantar en cualquier momento.

> **Salida esperada:**
> ```text
> Compose RabbitMQ listo
> ```

> **Trampa común:** Usar `guest/guest` en producción o exponer el puerto `15672` abierto a internet.

> **Si algo falla:**
> - **Nota:** En producción define credenciales rotadas en Secret Manager y habilita TLS (`amqps://`, puerto `5671`).

> **Dudas frecuentes:**
> - *¿Cómo funciona Publisher Confirms en RabbitMQ?* Es el ACK del broker hacia el **productor**, confirmando que el mensaje fue guardado de forma segura en disco/quórum antes de que el productor dé la operación por enviada.

#### Ejercicio verificable 2
¿Qué garantiza habilitar *Publisher Confirms* en el productor de RabbitMQ?

**Respuesta esperada:** Que el broker confirme al productor que el mensaje fue recibido y persistido de forma segura, evitando pérdidas silenciosas por cortes de red

</details>

### Tema 3: ACK, NACK, Reject y Prefetch (QoS) en consumidores AMQP · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- jamás hacer `nack(requeue=true)` infinito sobre el mismo mensaje fallido: Previene bucles *Poison Pill*
- separar errores transitorios (bd ocupada -> reintento con retraso) de errores permanentes (json inválido -> dlq directa): Resiliencia limpia
- documentar la política amqp en `docs/rabbitmq-ack-qos.md`: Guía de producción

> **Antes de empezar:** Cuando un consumidor falla procesando un mensaje, tiene dos opciones muy distintas: reencolarlo (*requeue*) o mandarlo a una cola de errores (*Dead Letter Queue*).

> **Problema real:** Un mensaje malformado (`JSON corrupto`) recibe `NACK` con `requeue: true`, vuelve inmediatamente al frente de la cola y entra en un bucle infinito quemando el 100 % de CPU (*Poison Pill*).

> **En palabras sencillas:** Usa **`basicQos(prefetch)`** para limitar mensajes en vuelo, **`ACK`** solo al finalizar, y ante errores no recuperables usa **`NACK(requeue=false)`** para enviarlo automáticamente a la **Dead Letter Exchange (DLX)**.

#### Cómo funciona

```mermaid
flowchart LR
  Msg["Mensaje"] --> Proc{"¿Procesado OK?"}
  Proc -->|"Sí"| Ack["ACK (listo)"]
  Proc -->|"Error fatal"| Nack["NACK requeue=false -> DLX / DLQ"]
```

1. **Jamás hacer `NACK(requeue=true)` infinito sobre el mismo mensaje fallido:** Previene bucles *Poison Pill*.
2. **Separar errores transitorios (BD ocupada -> reintento con retraso) de errores permanentes (JSON inválido -> DLQ directa):** Resiliencia limpia.
3. **Documentar la política AMQP en `docs/rabbitmq-ack-qos.md`:** Guía de producción.

#### Glosario del tema
- **Poison Pill (Píldora venenosa):** Mensaje corrupto o inválido que hace fallar repetidamente a cualquier consumidor que intenta procesarlo, atascando la cola si se reencola sin límite.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Mensajería (aurora-msg)** · Carpeta única `~/labs/mensajeria/aurora-msg` · Archivo que creas o editas ahora: `docs/rabbitmq-ack-qos.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/mensajeria/aurora-msg`: `docker-compose.rabbitmq.yml` · Comando para probarlo: `test -f docs/rabbitmq-ack-qos.md && echo "Politica AMQP lista"`.

Asegúrate de estar dentro de `~/labs/mensajeria/aurora-msg` y crea o actualiza `docs/rabbitmq-ack-qos.md`:

```markdown
# Política de consumo RabbitMQ
1. Manual ACK obligatorio tras persistir el resultado.
2. `prefetch` acotado (ej. 20) según capacidad de BD/CPU.
3. Errores permanentes -> `NACK(requeue=false)` hacia Dead Letter Exchange (DLX).
4. Quorum Queues en producción con `delivery-limit` configurado.
```

Ejecuta en tu terminal dentro de `~/labs/mensajeria/aurora-msg`:

```bash
test -f docs/rabbitmq-ack-qos.md && echo "Politica AMQP lista"
```

Con `delivery-limit` en Quorum Queues, RabbitMQ corta automáticamente cualquier bucle infinito de reintentos.

> **Salida esperada:**
> ```text
> Politica AMQP lista
> ```

> **Trampa común:** Olvidar configurar un límite de entregas (`x-delivery-limit`) cuando permites `requeue: true`.

> **Si algo falla:**
> - **Dato experto:** En RabbitMQ existe un *consumer timeout* (30 min por defecto): si un consumidor retiene un mensaje sin ACK más de 30 min, el broker cierra el canal para liberar mensajes colgados.

> **Dudas frecuentes:**
> - *¿Puedo usar conexiones y canales compartidos?* En AMQP abre **1 conexión TCP** por app y usa **canales ligeros** (un canal por hilo/consumidor) —nunca abras una conexión TCP por mensaje.

#### Ejercicio verificable 3
¿Qué ocurre si un consumidor responde `NACK` con `requeue=true` ante un mensaje con JSON corrupto sin límite de reintentos?

**Respuesta esperada:** Se crea un bucle infinito (Poison Pill) que consume CPU y bloquea el procesamiento al volver a entregar el mismo mensaje roto una y otra vez

</details>

> **Hacia dónde vamos:** Ya tienes listo *Simulador verificable del enrutador AMQP (direct, fanout, topic) y compose local* dentro de `~/labs/mensajeria/aurora-msg`. En el [Módulo 3: Apache Kafka esencial](/curso/mensajeria/3) continuaremos sobre estos mismos archivos para avanzar a **Apache Kafka paso a paso: Tópicos, Particiones, Offsets y Consumer Groups**.
