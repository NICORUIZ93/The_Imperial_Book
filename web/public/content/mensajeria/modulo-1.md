# Módulo 1: Event-Driven Architecture en Tienda Aurora

> Aprende cómo desacoplar servicios mediante eventos reales con Kafka y RabbitMQ: particiones para preservar orden, colas DLQ ante mensajes venenosos, evolución segura de esquemas con Schema Registry y consumidores idempotentes ante duplicados.

## Aprende construyendo

### Tema 1: Kafka, particiones y consumer groups · Avanzado · 150 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- explicar por qué Kafka solo garantiza orden estricto dentro de una partición y no globalmente entre particiones;
- usar una clave de particionado consistente (`orderId`) para mantener el orden por entidad agregada;
- calcular qué partición recibe cada clave determinista con `Math.floorMod`.

**Conceptos clave:** `topic`, `partición`, `consumer group`, `partition key`

> **Problema real:** `orders-service` publica `OrderCreated` y enseguida `OrderCancelled` sin clave de partición. Caen en particiones distintas y dos instancias del consumidor los procesan al revés: facturación intenta cancelar un pedido que todavía no existe.

> **Modelo mental:** Un topic de Kafka con 3 particiones funciona como 3 cajas de supermercado en paralelo: cada fila conserva orden estricto de llegada, pero dos clientes en filas distintas pueden ser atendidos en diferente orden. Para que todos los trámites de un mismo pedido vayan en orden, mandas todo lo de ese `orderId` a la misma caja.

#### Glosario del tema

**partición (Kafka)**
- **Definición técnica:** Subdivisión ordenada e inmutable de un *topic* que permite paralelismo entre consumidores y garantiza orden estricto de mensajes dentro de ese segmento.
- **En palabras sencillas:** Cada carril ordenado dentro de una autopista de mensajes por el que viajan eventos en fila india.
- **Dónde se rompe la comparación:** Dos mensajes con distinta clave en particiones distintas no mantienen orden relativo entre sí.
- **Ejemplo:** Enviar `OrderCreated` y `OrderCancelled` con la clave `"order-1"` los dirige siempre a la misma partición.
- **Error típico:** Publicar eventos sin `key` (round-robin) cuando el orden causal por entidad sí importa.

#### ► CÓMO FUNCIONA

```mermaid
flowchart LR
  P["orders-service<br/>key = order-1"] --> P0["Partición 0: Created → Cancelled"]
  P2["key = order-2"] --> P1["Partición 1: Created"]
  P0 --> C1["billing-consumer-1"]
  P1 --> C2["billing-consumer-2"]
```

```java
public class KafkaPartitionExample {
    static int partition(String key, int partitions) {
        return Math.floorMod(key.hashCode(), partitions);
    }

    public static void main(String[] args) {
        int p1 = partition("order-1", 3);
        int p2 = partition("order-1", 3);
        System.out.println("in-range=" + (p1 >= 0 && p1 < 3));
        System.out.println("deterministic=" + (p1 == p2));
    }
}
```

> **Trampa común:** Nunca asumas orden global en un topic multi-partición. Si el orden entre dos eventos importa, deben compartir exactamente la misma clave de partición (*partition key*).

#### Checkpoint 1.1
¿Qué garantiza que `OrderCreated` y `OrderCancelled` del pedido `ord-77` lleguen al mismo orden de lectura en Kafka?

Respuesta: Publicar ambos eventos usando el mismo identificador (`"ord-77"`) como clave de partición (*key*), enviándolos a la misma partición.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Ejecuta el cálculo determinista de partición
```bash
javac KafkaPartitionExample.java
java KafkaPartitionExample
```

```text
in-range=true
deterministic=true
```

**Requisito del entorno:** Este demo valida el hash determinista con Java puro; para probar consumer groups en vivo levanta el broker Kafka de `docker-compose.yml`.

#### Ejercicio verificable 1
Avanzado. En Apache Kafka, ¿qué debes asignar con el ID del pedido o agregado al producir eventos para garantizar que se ordenen juntos en una misma partición?

<details>
<summary>Ver solución comentada</summary>

La **clave de partición** (`key`) permite al particionador asignar siempre la misma partición a eventos de un mismo agregado, manteniendo su secuencia causal.

</details>

**Respuesta esperada:** key

</details>

### Tema 2: RabbitMQ, acks y DLQ para mensajes venenosos · Intermedio · 120 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- diferenciar `auto-ack` frente a `manual ack/nack` en colas de trabajo;
- prevenir bucles infinitos de reintento mediante límites claros y **Dead-Letter Queue (DLQ)**;
- simular el enrutamiento de un mensaje malformado hacia la DLQ.

**Conceptos clave:** `ack manual`, `nack`, `poison pill`, `DLQ`

> **Problema real:** Llega un mensaje con JSON corrupto. El worker lo procesa, lanza excepción, RabbitMQ lo reencola al instante y el worker vuelve a fallar 50 veces por segundo saturando CPU, logs y bloqueando los miles de pagos legítimos detrás.

> **Modelo mental:** Una **DLQ** es el buzón de paquetes con dirección ilegible en correos: en vez de dejar que el cartero intente entregar el mismo paquete roto todo el día paralizando el camión, tras 3 intentos lo aparta al buzón de incidencias para revisión humana.

#### Glosario del tema

**DLQ (Dead-Letter Queue)**
- **Definición técnica:** Cola dedicada que recibe mensajes rechazados definitivamente, expirados por TTL o cuyo límite de reintentos se agotó.
- **En palabras sencillas:** La bandeja de cuarentena donde terminan los mensajes imposibles de procesar después de un máximo de intentos.
- **Dónde se rompe la comparación:** Enviar mensajes a la DLQ sin monitorización ni proceso de inspección/reprocesado solo esconde pérdidas de negocio silenciosas.
- **Ejemplo:** Reintentar 3 veces con backoff y luego publicar o enrutar por `x-dead-letter-exchange` a `pagos.dlq`.
- **Error típico:** Usar `auto-ack=true` (se pierde el mensaje si el worker se cae a mitad) o reencolar (`requeue=true`) sin límite de reintentos.

#### ► CÓMO FUNCIONA

```mermaid
flowchart LR
  Q["Cola principal (pagos)"] --> W["Consumer (ack manual)"]
  W -->|"Éxito"| A["ACK: borra mensaje"]
  W -->|"Falla &lt; maxRetries"| R["Reintento con pausa"]
  W -->|"Agota maxRetries"| DLQ["DLQ (pagos.dlq)"]
```

```java
import java.util.*;

public class RabbitDlqExample {
    static List<String> q = new ArrayList<>(List.of("m1", "m2"));
    static List<String> dlq = new ArrayList<>();
    static int maxRetries = 3;

    static void process(String msg, boolean willFail) {
        if (willFail) {
            if (maxRetries <= 0) dlq.add(msg);
            else maxRetries--;
        }
    }

    public static void main(String[] args) {
        process("m1", true); process("m1", true); process("m1", true); process("m1", true);
        System.out.println("queue=" + q.size());
        System.out.println("dlq=" + dlq.size());
        System.out.println("dlq-contains-m1=" + dlq.contains("m1"));
    }
}
```

> **Trampa común:** Nunca dejes `auto-ack` activado en procesos financieros o de negocio críticos: si el proceso muere justo tras recibir el mensaje de red, el broker ya lo dio por entregado y desaparecerá para siempre.

#### Checkpoint 2.1
¿Qué riesgo ocurre si un consumidor configura `auto-ack` y el contenedor muere antes de guardar en base de datos?

Respuesta: Pérdida definitiva del mensaje, porque el broker lo eliminó de la cola en el instante de enviarlo sin esperar confirmación real de procesamiento.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Simula límite de reintentos y envío a DLQ
```bash
javac RabbitDlqExample.java
java RabbitDlqExample
```

```text
queue=2
dlq=1
dlq-contains-m1=true
```

#### Ejercicio verificable 2
Intermedio. ¿Cómo se llama el modo donde el consumidor confirma explícitamente al broker únicamente después de haber persistido con éxito el trabajo?

<details>
<summary>Ver solución comentada</summary>

Con **ack manual** el broker retiene el mensaje como *unacked* hasta recibir confirmación positiva tras completar la transacción local.

</details>

**Respuesta esperada:** ack manual

</details>

### Tema 3: Schema Registry y evolución de esquemas · Avanzado · 120 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- distinguir compatibilidad **Backward**, **Forward** y **Full** al evolucionar eventos;
- decidir qué cambios de esquema rompen consumidores y cuáles son seguros;
- validar reglas de compatibilidad antes de publicar un productor en producción.

**Conceptos clave:** `Schema Registry`, `Backward`, `Forward`, `Full compatibility`

> **Problema real:** El equipo de pedidos elimina o renombra un campo en `OrderCreated` y despliega primero su microservicio. Tres consumidores heredados fallan al deserializar todos los mensajes nuevos y llenan las colas DLQ.

> **Modelo mental:** Un Schema Registry es un árbitro aduanero entre productor y consumidor: antes de dejar subir un paquete nuevo (versión v2 de un evento), comprueba automáticamente si cumple las reglas de compatibilidad acordadas para no romper a los receptores existentes.

#### Glosario del tema

**compatibilidad backward**
- **Definición técnica:** Regla según la cual un consumidor con la nueva versión del esquema (`v2`) puede leer eventos escritos con versiones anteriores (`v1`).
- **En palabras sencillas:** Tu lector moderno entiende también los mensajes antiguos que todavía quedan en la cola o histórico.
- **Dónde se rompe la comparación:** Añadir un campo obligatorio sin valor por defecto en `v2` rompe la lectura de eventos `v1` que no traen ese campo.
- **Ejemplo:** Agregar el campo opcional `status` con valor por defecto `"CREATED"` mantiene compatibilidad backward.
- **Error típico:** Borrar un campo obligatorio o cambiar un entero por string sin versionar el esquema/topic.

#### ► CÓMO FUNCIONA

```java
import java.util.*;

public class SchemaCompatExample {
    static boolean backwardCompatible(Set<String> oldFields, Set<String> newFields) {
        return newFields.containsAll(oldFields);
    }

    static boolean forwardCompatible(Set<String> oldFields, Set<String> newFields) {
        return oldFields.containsAll(newFields);
    }

    public static void main(String[] args) {
        Set<String> v1 = Set.of("id");
        Set<String> v2 = Set.of("id", "status");
        System.out.println("backward-v1-to-v2=" + backwardCompatible(v1, v2));
        System.out.println("backward-v2-to-v1=" + backwardCompatible(v2, v1));
        System.out.println("forward-v1-to-v2=" + forwardCompatible(v1, v2));
    }
}
```

> **Trampa común:** Agregar un nuevo campo sin valor `default` en Avro/Protobuf suele romper compatibilidad cuando lectores antiguos o nuevos validan campos faltantes.

#### Checkpoint 3.1
Si un consumidor actualizado a `v2` puede leer mensajes viejos generados con `v1`, ¿qué tipo de compatibilidad cumple el esquema?

Respuesta: Compatibilidad **Backward** (*hacia atrás*).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Ejecuta las comprobaciones de compatibilidad
```bash
javac SchemaCompatExample.java
java SchemaCompatExample
```

```text
backward-v1-to-v2=true
backward-v2-to-v1=false
forward-v1-to-v2=false
```

#### Ejercicio verificable 3
Avanzado. ¿Qué nivel de compatibilidad exige que los esquemas sean compatibles tanto *backward* como *forward* simultáneamente?

<details>
<summary>Ver solución comentada</summary>

La compatibilidad **Full** garantiza que consumidores nuevos lean datos viejos y consumidores viejos lean datos nuevos, permitiendo actualizar productores y consumidores en cualquier orden.

</details>

**Respuesta esperada:** Full

</details>

### Tema 4: Idempotencia en consumidores ante redeliveries · Avanzado · 120 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- explicar por qué en mensajería distribuida la garantía práctica base es *at-least-once*;
- diseñar un patrón **Inbox / Deduplicación** por `eventId` para evitar efectos duplicados;
- elegir almacenamiento persistente frente a estructuras volátiles en memoria.

**Conceptos clave:** `at-least-once`, `exactly-once`, `inbox pattern`, `eventId`

> **Problema real:** Un consumidor termina de cobrar una tarjeta, pero pierde la conexión antes de enviar el `ACK` al broker. El broker reentrega el mismo evento `evt-1` a otro consumidor y el cliente termina pagando dos veces.

> **Modelo mental:** La idempotencia en consumidores es un sello indeleble de «ya procesado»: guardas el `eventId` en tu propia base de datos dentro de la misma transacción del negocio; si la carta llega duplicada mañana, el sello ya existe y se ignora sin daño.

#### Glosario del tema

**at-least-once**
- **Definición técnica:** Garantía de entrega de un broker según la cual ningún mensaje confirmado se pierde, pero un mismo mensaje puede entregarse más de una vez ante fallos de red o reinicios.
- **En palabras sencillas:** «Seguro que llega, pero puede llegar repetido si algo parpadea en el camino».
- **Dónde se rompe la comparación:** Asumir que «Kafka tiene exactly-once» protege tus efectos externos (emails, APIs de pago) sin clave de idempotencia; esas llamadas externas siguen requiriendo deduplicación.
- **Ejemplo:** Tabla `inbox_events(event_id PK, processed_at)` dentro de la misma transacción SQL que inserta la factura.
- **Error típico:** Confiar en que el broker nunca enviará dos veces un mismo `eventId`.

#### ► CÓMO FUNCIONA

```java
import java.util.*;

public class ConsumerIdempotencyExample {
    record InboxEvent(String eventId, String orderId) {}

    static class IdempotentConsumer {
        private final Set<String> inbox = new HashSet<>();
        private final List<String> effects = new ArrayList<>();

        String handle(InboxEvent e) {
            if (!inbox.add(e.eventId())) return "duplicate-ignored";
            effects.add("charge:" + e.orderId());
            return "processed";
        }

        int effectCount() { return effects.size(); }
    }

    public static void main(String[] args) {
        IdempotentConsumer c = new IdempotentConsumer();
        InboxEvent e = new InboxEvent("evt-1", "ord-1");
        System.out.println(c.handle(e));
        System.out.println(c.handle(e));
        System.out.println("effects=" + c.effectCount());
    }
}
```

> **Trampa común:** En producción no basta guardar los IDs en un `HashSet` en memoria RAM; usa una tabla persistente con `PRIMARY KEY` / `UNIQUE (event_id)` dentro de la misma transacción que actualiza el estado del negocio.

#### Checkpoint 4.1
Ante entrega *at-least-once*, ¿qué ocurre si el consumidor procesa por segunda vez el mismo `eventId` teniendo patrón Inbox persistente?

Respuesta: La inserción o búsqueda detecta el duplicado y lo ignora (`duplicate-ignored`), ejecutando el efecto real una única vez.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Verifica la deduplicación en Java
```bash
javac ConsumerIdempotencyExample.java
java ConsumerIdempotencyExample
```

```text
processed
duplicate-ignored
effects=1
```

#### Resumen
- Orden por clave de agregado (`partition key`) cuando el orden causal importa.
- `ack` manual + retries acotados + DLQ para mensajes venenosos.
- Evolución controlada con Schema Registry y consumidores idempotentes persistentes.

#### Ejercicio verificable 4
Avanzado. ¿Qué campo único del evento registra el patrón Inbox en base de datos para ignorar entregas duplicadas?

<details>
<summary>Ver solución comentada</summary>

El `eventId` único generado al producir el hecho permite detectar redeliveries idénticos con una clave única en base de datos, sin depender de que el payload sea idéntico en estructura.

</details>

**Respuesta esperada:** eventId

#### En el trabajo
Una arquitectura orientada a eventos en producción combina brokers confiables con disciplina de contratos en cada servicio: claves de partición conscientes, DLQ con alertas, esquemas compatibles y deduplicación transaccional.

</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Al terminar este módulo debes poder elegir clave de partición en Kafka, diseñar reintentos con DLQ en RabbitMQ, validar compatibilidad de esquemas y blindar un consumidor con deduplicación persistente por `eventId`.
