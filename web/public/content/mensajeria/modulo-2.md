# Módulo 2: Garantías de entrega, particionado, orden y backpressure

> Domina cómo escalan consumidores en paralelo sin romper el orden causal por entidad, evita rebalanceos destructivos y aplica control de flujo (*backpressure*) para proteger bases de datos y APIs externas.

## Aprende construyendo

### Tema 1: Particionado, llaves de orden y *Consumer Groups* · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar la relación exacta entre particiones de un tópico y el máximo paralelismo útil de un *Consumer Group*;
- diseñar llaves de partición (`partitionKey`) que preserven orden por entidad sin crear *hot partitions*;
- evitar rebalanceos *Stop-the-World* usando asignación cooperativa incremental.

> **Problema real:** escalas tu consumidor de pedidos de 3 a 10 réplicas para bajar el retraso (*lag*), pero 7 réplicas quedan totalmente ociosas porque el tópico tiene solo 3 particiones; además, al haber usado `null` como llave, el evento `PedidoCancelado` se procesa antes que `PedidoCreado`.

> **Modelo mental:** una partición en Kafka es una cinta transportadora ordenada asignada en exclusiva a un único consumidor dentro del mismo grupo. El orden solo existe dentro de una misma cinta; si quieres que dos eventos de un mismo pedido vayan en fila, ambos deben llevar la misma llave (`pedidoId`) para caer siempre en la misma partición.

#### Cómo funciona

```mermaid
flowchart LR
  Prod["Productor (key=pedido-42)"] -->|"hash(key) % 4"| P2["Partición 2 (orden estricto)"]
  P0["Partición 0"] --> C1["Consumidor A"]
  P1["Partición 1"] --> C1
  P2 --> C2["Consumidor B"]
  P3["Partición 3"] --> C3["Consumidor C"]
```

Con `key=pedido-42` en el productor, el particionador aplica `hash(key) % 4` para dirigir de forma determinista todos los mensajes de ese pedido a la **Partición 2**, donde se preserva el orden estricto de llegada. Del lado lector, el **Consumer Group** reparte las 4 particiones entre `Consumidor A`, `B` y `C` garantizando que cada partición sea leída por una sola instancia a la vez. Elegir una llave de alta cardinalidad evita *hot partitions* e impide procesar `PedidoCancelado` antes que `PedidoCreado`, recordando que el paralelismo útil nunca supera el número de particiones.

#### Glosario del tema
- **Consumer Group:** conjunto lógico de instancias que colaboran repartiéndose las particiones de un tópico de forma que cada partición es leída por una sola instancia del grupo a la vez.
- **Hot partition:** partición desbalanceada que recibe un volumen desproporcionado de mensajes porque la llave elegida tiene baja cardinalidad (ej. `pais="US"`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Calcula la asignación determinista de particiones por llave compuesta y configura un consumidor resiliente a rebalanceos largos:

```ts
import { createHash } from 'node:crypto';

export function seleccionarParticion(llave: string, numParticiones: number): number {
  const digest = createHash('sha256').update(llave).digest().readUInt32BE(0);
  return digest % numParticiones;
}

// Ejemplo: evitar hot partition manteniendo orden por cliente
const p1 = seleccionarParticion('tenant-acme:pedido-101', 12);
const p2 = seleccionarParticion('tenant-acme:pedido-101', 12);
console.assert(p1 === p2, 'Misma llave debe ir siempre a la misma partición');
```

Configura en Kafka el asignador cooperativo y límites realistas de latencia de procesamiento:

```properties
partition.assignment.strategy=org.apache.kafka.clients.consumer.CooperativeStickyAssignor
max.poll.records=100
max.poll.interval.ms=300000
```

> **Trampa común:** hacer operaciones lentas (> 5 min) dentro del bucle del consumidor sin ajustar `max.poll.interval.ms` ni reducir `max.poll.records`. El broker cree que el consumidor murió, dispara un rebalanceo y otro nodo vuelve a procesar el mismo lote generando duplicados masivos.

#### Ejercicio verificable 1
Si un tópico tiene 6 particiones y levantas 10 instancias dentro del mismo Consumer Group, ¿cuántas instancias permanecerán inactivas sin particiones asignadas?

**Respuesta esperada:** 4
</details>

### Tema 2: Semántica de entrega, `ack` y control de *Backpressure* · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir *At-Most-Once*, *At-Least-Once* y por qué la idempotencia convierte *At-Least-Once* en *Efectivamente Una Vez*;
- controlar la velocidad de lectura mediante `prefetch` (RabbitMQ) o `maxInFlight` (SQS/Kafka);
- implementar pausado explícito (`pause`/`resume`) cuando un downstream sufre saturación.

> **Problema real:** un consumidor abre RabbitMQ sin límite de `prefetch` (`0`); ante un pico de 20 000 mensajes acumulados en cola, el broker empuja todos los mensajes a la memoria del proceso Node/Java a la vez, dispara el uso de RAM y provoca un crash por OOM antes de confirmar el primero.

> **Modelo mental:** la mensajería saludable usa tracción (*pull*) o límites de ventana (*prefetch*), nunca descarga sin freno (*firehose*). Solo confirma el offset o envía `ACK` **después** de que el estado haya quedado persistido en base de datos, jamás antes.

#### Cómo funciona

```mermaid
flowchart LR
  Queue["Cola (20k mensajes)"] -->|"prefetch = 20"| Worker["Worker (máx 20 en vuelo)"]
  Worker -->|"1. Persistir en DB + dedupe"| DB["PostgreSQL"]
  DB -->|"2. Commit OK"| Ack["3. Enviar ACK / Commit offset"]
```

1. Aunque la cola acumule `20k` mensajes en un pico, configurar `prefetch = 20` aplica **backpressure** para que el worker mantenga a lo sumo `20` mensajes sin confirmar en memoria, evitando caídas por *OOM*.
2. Por cada mensaje en vuelo, el worker ejecuta primero la escritura y deduplicación en **PostgreSQL** sin activar `auto-commit` prematuro.
3. Únicamente cuando el `COMMIT` en base de datos confirma éxito se envía el `ACK` (o *commit* de offset) al broker; si el proceso cae antes, el mensaje regresa a la cola preservando la garantía *At-Least-Once*.

#### Glosario del tema
- **Backpressure:** mecanismo mediante el cual un consumidor frena la tasa a la que recibe nuevos mensajes cuando su capacidad de procesamiento o escritura está cerca del límite.
- **Prefetch count:** límite máximo de mensajes sin confirmar (`unacked`) que un broker como RabbitMQ entrega simultáneamente a un canal.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Aplica `prefetch` acotado y confirmación posterior a la escritura idempotente en un consumidor genérico:

```ts
interface MensajeBroker<T> {
  id: string;
  payload: T;
  ack: () => Promise<void>;
  nack: (requeue: boolean) => Promise<void>;
}

export async function procesarSeguro<T>(
  msg: MensajeBroker<T>,
  guardarIdempotente: (id: string, payload: T) => Promise<void>,
  esTransitorio: (err: unknown) => boolean,
): Promise<void> {
  try {
    await guardarIdempotente(msg.id, msg.payload);
    await msg.ack();
  } catch (error) {
    await msg.nack(esTransitorio(error));
  }
}
```

> **Trampa común:** hacer `auto-commit` de offsets en Kafka apenas llegan los bytes a memoria (`enable.auto.commit=true`) o enviar `ACK` antes de terminar el `await`. Si el contenedor se reinicia a mitad de la transacción, el mensaje se pierde para siempre sin dejar rastro.

#### Ejercicio verificable 2
¿Por qué confirmar un mensaje (`ACK` / commit de offset) ANTES de completar la escritura en base de datos rompe la garantía *At-Least-Once*?

**Respuesta esperada:** Porque si falla el proceso antes de escribir, el mensaje se pierde|se pierde el mensaje
</details>

### Tema 3: Patrones de particionamiento en RabbitMQ, SQS FIFO y colas compartidas · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- elegir cuándo usar un log append-only (Kafka) frente a una cola de tareas con borrado al confirmar (RabbitMQ/SQS);
- utilizar `MessageGroupId` y `MessageDeduplicationId` en colas FIFO;
- evitar bloqueo de cabeza de fila (*head-of-line blocking*) eligiendo granularidad correcta de grupo.

> **Problema real:** el equipo adopta SQS FIFO con un único `MessageGroupId = "global"` para "asegurar orden". El rendimiento cae a 1 mensaje por vez porque la cola bloquea todo el grupo esperando la confirmación del primer mensaje en proceso.

> **Modelo mental:** los logs distribuidos retienen eventos para múltiples lectores independientes y re-lectura histórica; las colas tradicionales reparten comandos a trabajadores competitivos y borran cada tarea tras completarla. En ambos mundos, el grupo/partición debe representar la entidad mínima independiente (`clienteId`, no `"global"`).

#### Cómo funciona

```mermaid
flowchart LR
  In["Eventos de órdenes"] -->|"MessageGroupId = orden-1"| G1["Grupo orden-1 (en serie)"]
  In -->|"MessageGroupId = orden-2"| G2["Grupo orden-2 (en paralelo con orden-1)"]
  G1 --> W1["Worker 1"]
  G2 --> W2["Worker 2"]
```

Etiquetar cada evento entrante con un `MessageGroupId` granular por entidad (`orden-1`, `orden-2`) divide la cola FIFO en subflujos independientes sin sacrificar el orden de cada orden. Los mensajes dentro de `orden-1` se entregan estrictamente en serie a `Worker 1` mientras el anterior sigue oculto por el *Visibility Timeout*, pero `orden-2` avanza en paralelo en `Worker 2`. Así se elimina el cuello de botella de usar un `MessageGroupId = "global"` y se acota el *head-of-line blocking* únicamente a la orden afectada cuando un mensaje tarda o falla.

#### Glosario del tema
- **Head-of-line blocking:** bloqueo en el cual un único mensaje lento o atascado detiene el procesamiento de todos los mensajes detrás de él dentro de la misma partición o grupo.
- **Visibility timeout (SQS):** ventana temporal durante la cual un mensaje entregado a un worker permanece oculto para los demás antes de volver a hacerse visible si no fue borrado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Calcula el `MessageGroupId` y verifica la regla de duración segura para *Visibility Timeout* respecto al tiempo máximo de proceso y reintentos:

```ts
export interface EnvioFifo {
  orderId: string;
  eventSeq: number;
  maxProcessingSeconds: number;
}

export function construirAtributosFifo(envio: EnvioFifo) {
  return {
    MessageGroupId: `order-${envio.orderId}`,
    MessageDeduplicationId: `${envio.orderId}:v${envio.eventSeq}`,
    // Regla práctica: visibility timeout >= 3x tiempo máximo de procesamiento + margen
    RecommendedVisibilityTimeoutSec: envio.maxProcessingSeconds * 3 + 10,
  };
}
```

> **Trampa común:** configurar `VisibilityTimeout = 30s` para un webhook o reporte PDF que puede tardar `45s`. A los 30s SQS entrega el mismo mensaje a un segundo worker mientras el primero sigue trabajando en él.

#### Ejercicio verificable 3
Si un mensaje dentro de una partición o `MessageGroupId` requiere orden estricto pero es muy lento o falla repetidamente, ¿qué fenómeno afecta a los mensajes posteriores de esa misma partición?

**Respuesta esperada:** Head-of-line blocking|bloqueo de cabeza de fila
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Diseña e implementa un simulador o consumidor real contra Kafka o RabbitMQ:
- Configura al menos 4 particiones usando el ID del agregado como clave;
- Limita mensajes en vuelo (`prefetch` / `max.poll.records`) y confirma solo tras persistir idempotencia en tabla `processed_events`;
- Simula una caída de worker a mitad del lote verificando cero pérdidas ni efectos duplicados tras el rebalanceo.
