# Módulo 10: Kafka con Spring Boot en producción

Apache Kafka es un log distribuido, persistente y particionado diseñado para streaming de eventos de alto rendimiento. Con Spring for Kafka (`spring-kafka`) producir y consumir registros toma pocas líneas, pero construir sistemas fiables exige dominar la semántica real de entrega: particionado por clave para conservar orden, entrega at-least-once, idempotencia de consumidores, políticas de reintentos con Dead Letter Topics (DLT), el patrón Outbox contra escrituras duales y evolución compatible de esquemas.

## Objetivos del módulo

- Garantizar orden por entidad mediante claves de partición sin sacrificar paralelismo horizontal.
- Clasificar fallos transitorios vs permanentes con `DefaultErrorHandler` y `DeadLetterPublishingRecoverer`.
- Eliminar pérdidas o eventos fantasma entre base de datos y Kafka mediante el patrón Outbox transaccional e Inbox idempotente.
- Evolucionar contratos de eventos sin romper consumidores desplegados usando Schema Registry y reglas de compatibilidad.

## Aprende construyendo

### Tema 1: Productor, consumidor y claves de partición · Intermedio · 40 min

> **Problema real:** Un cliente crea una guía (`GuiaCreada`) y dos segundos después la cancela (`GuiaCancelada`), pero el consumidor procesa primero la cancelación y luego la creación, dejando la guía marcada como activa cuando debería estar anulada.

> **Modelo mental:** Un topic de Kafka es una autopista con varios carriles (particiones). Kafka garantiza que los coches en el **mismo carril** mantienen su orden, pero jamás promete qué coche llegará primero entre carriles distintos. Elegir una buena `key` significa mandar todos los eventos de la misma guía al mismo carril.

<details>
<summary>Capa 1: Versión esencial — Topics, particiones, keys y Consumer Groups</summary>

- **Topic y partición**: cada topic se divide en $N$ particiones *append-only* donde cada mensaje recibe un `offset` secuencial e inmutable.
- **Clave (`key`)**: `KafkaTemplate.send(topic, key, payload)` calcula el hash de `key` para enrutar todos los eventos con la misma clave a la misma partición.
- **Consumer Group**: si hay 3 particiones y 3 consumidores en el mismo `group-id`, cada instancia lee exactamente 1 partición en paralelo. Si añades un 4.º consumidor, quedará ocioso.

```java
@Service
public class GuiaEventProducer {
  private final KafkaTemplate<String, GuiaEvento> kafka;

  public GuiaEventProducer(KafkaTemplate<String, GuiaEvento> kafka) {
    this.kafka = kafka;
  }

  public void publicar(GuiaEvento evento) {
    // Mismo guiaId -> misma partición -> orden garantizado por guía
    kafka.send("guias.eventos", evento.guiaId(), evento);
  }
}

@Component
public class GuiaEventConsumer {
  @KafkaListener(topics = "guias.eventos", groupId = "facturacion-service")
  public void procesar(GuiaEvento evento) {
    // Procesamiento por partición en orden
  }
}
```

</details>

<details>
<summary>Capa 2: Profundización profesional — `acks`, idempotencia del productor y particionado</summary>

1. **Productor durable**: configura `acks=all` y `enable.idempotence=true` (por defecto en clientes modernos) para evitar pérdida ante caída de un broker líder o duplicados por reintento TCP en red.
2. **No cambies el número de particiones a la ligera**: incrementar particiones altera el módulo `hash(key) % numPartitions`, rompiendo temporalmente la afinidad clave-partición entre mensajes viejos y nuevos.
3. **Semántica at-least-once**: un rebalanceo o caída justo después de procesar pero antes de hacer commit del offset reentregará el mensaje al nuevo consumidor asignado.

</details>

> **Trampa común:** Publicar con `key = null` esperando que Kafka mantenga el orden cronológico global de todas las entidades: `null` reparte en round-robin/sticky entre particiones y desordena transiciones de estado de una misma entidad.

#### Glosario del tema

- **Partición**: log físico ordenado e inmutable dentro de un topic; es la unidad real de paralelismo y orden en Kafka.
- **Offset**: identificador entero incremental de la posición de un registro dentro de una partición.
- **Consumer Group**: conjunto lógico de consumidores que se reparten las particiones de un topic para escalar lectura sin duplicar trabajo normal.

#### Ejercicio verificable

Compila y ejecuta esta simulación en Java puro para confirmar cómo el hash determinista asigna la misma clave siempre a la misma partición.

```java
public class Partitioning {
  static int partition(String key, int partitions) {
    return Math.floorMod(key.hashCode(), partitions);
  }

  public static void main(String[] args) {
    int p1 = partition("G1", 3);
    int p2 = partition("G1", 3);
    int p3 = partition("G2", 3);
    System.out.println(p1 == p2);
    System.out.println(p3 >= 0 && p3 < 3);
  }
}
```

```bash
javac Partitioning.java && java Partitioning
```

<details>
<summary>Ver solución comentada</summary>

Salida verificada: `true` y `true`. `Math.floorMod` evita índices negativos cuando `hashCode()` devuelve un entero negativo. Con broker local real (`apache/kafka` o Testcontainers), verifica que mensajes con misma key comparten `ConsumerRecord.partition()`.

</details>

---

### Tema 2: Idempotencia, retries acotados y Dead Letter Topics (DLT) · Avanzado · 45 min

> **Problema real:** Un mensaje con JSON corrupto entra al topic; el consumidor intenta procesarlo en un bucle infinito cada segundo, atascando el `offset` de la partición entera e impidiendo leer los 50.000 mensajes sanos que van detrás ("poison pill").

> **Modelo mental:** Distingue un tropiezo temporal (base de datos momentáneamente saturada -> espera con backoff y reintenta 3 veces) de un mensaje roto de fábrica (payload inválido -> apártalo a una vía muerta llamada DLT con su diagnóstico y deja circular al resto).

<details>
<summary>Capa 1: Versión esencial — Política de reintentos y DLT en Spring Kafka</summary>

```java
@Bean
DefaultErrorHandler errorHandler(KafkaTemplate<Object, Object> template) {
  DeadLetterPublishingRecoverer recoverer = new DeadLetterPublishingRecoverer(template);
  ExponentialBackOff backOff = new ExponentialBackOff(500L, 2.0);
  backOff.setMaxAttempts(3);

  DefaultErrorHandler handler = new DefaultErrorHandler(recoverer, backOff);
  // Fallos permanentes pasan directo a <topic>.DLT sin reintentar
  handler.addNotRetryableExceptions(IllegalArgumentException.class, DeserializationException.class);
  return handler;
}
```

Un consumidor idempotente verifica si ese `eventId` ya surtió efecto antes de ejecutar cambios financieros o envíos repetidos.

</details>

<details>
<summary>Capa 2: Profundización profesional — Backoff sin perder orden o topics retry separados</summary>

- **Bloqueo vs desacople**: `DefaultErrorHandler` con reintento en línea pausa esa partición pocos segundos; si los fallos externos duran minutos, usa **`@RetryableTopic`** (Non-Blocking Retries) para mover el evento a topics `...-retry-1m`, `...-retry-5m` sin frenar el flujo principal.
- **Metadata en DLT**: Spring adjunta cabeceras como `kafka_dlt-exception-message`, `kafka_dlt-original-offset` y `kafka_dlt-original-topic` para auditar y reinyectar tras corregir el bug.
- **Cuidado con el mito del "exactly-once"**: las transacciones de Kafka solo cubren lecturas/escrituras Kafka->Kafka; en cuanto intervienen PostgreSQL o APIs HTTP externas, estás ante **at-least-once + idempotencia**.

</details>

> **Trampa común:** Reintentar indefinidamente (`maxAttempts` infinito) errores deterministas como `NullPointerException` o errores de esquema JSON. Detiene toda la partición indefinidamente ("consumer lag explosion").

#### Glosario del tema

- **Poison Pill**: mensaje malformado o no procesable que falla siempre y bloquea el avance del consumidor si no se desvía.
- **DLT (Dead Letter Topic)**: topic auxiliar donde aterrizan mensajes tras agotar reintentos o sufrir errores permanentes.
- **Non-blocking retries (`@RetryableTopic`)**: estrategia que delega reintentos largos a topics secundarios escalonados para no frenar la partición principal.

#### Ejercicio verificable

Ejecuta `RetryPolicy.java` para validar la clasificación entre error transitorio y error permanente frente al límite máximo de intentos.

```java
public class RetryPolicy {
  enum Action { RETRY, DLT }

  static Action decide(boolean transientError, int attempt, int max) {
    if (!transientError) return Action.DLT;
    return attempt < max ? Action.RETRY : Action.DLT;
  }

  public static void main(String[] args) {
    System.out.println(decide(true, 1, 3));
    System.out.println(decide(false, 1, 3));
    System.out.println(decide(true, 3, 3));
  }
}
```

<details>
<summary>Ver solución comentada</summary>

Imprime `RETRY`, `DLT`, `DLT`: solo un error transitorio dentro del presupuesto de intentos merece reintento; los errores deterministas (`false`) saltan inmediatamente al DLT sin malgastar tiempo ni frenar la partición.

</details>

---

### Tema 3: Patrón Outbox, Inbox y fin del Dual Write · Avanzado · 45 min

> **Problema real:** Tu servicio guarda una orden en PostgreSQL y justo antes de enviar `OrdenCreada` a Kafka cae la red o muere el pod: la base de datos confirma la orden, pero el servicio de envíos jamás se entera.

> **Modelo mental:** No puedes hacer una transacción atómica entre dos sistemas distintos (DB + Kafka) sin coordinador pesado. En su lugar, escribe estado y evento juntos **en dos tablas de la misma base de datos** dentro de una sola transacción local (`outbox`), y deja que un lector asíncrono lo publique a Kafka después.

<details>
<summary>Capa 1: Versión esencial — Outbox en producción</summary>

1. Dentro del mismo `@Transactional`:
   - `INSERT INTO guias (...)`
   - `INSERT INTO outbox_events (id, aggregate_id, payload, published) VALUES (...)`
2. Un **Relay** (scheduler con `SELECT ... FOR UPDATE SKIP LOCKED` o **Debezium CDC** leyendo el WAL de PostgreSQL) publica a Kafka en orden y marca o elimina el registro procesado.
3. En el lado receptor, una tabla **`inbox_events(event_id PRIMARY KEY)`** garantiza con una restricción única SQL que un mensaje entregado dos veces solo se procese una vez.

</details>

<details>
<summary>Capa 2: Profundización profesional — Polling vs CDC (Debezium)</summary>

- **Polling Outbox**: fácil de empezar sin infraestructura extra; conviene limpiar o particionar la tabla periódicamente para evitar crecimiento ilimitado y usar índices parciales (`WHERE status = 'PENDING'`).
- **CDC con Debezium**: lee directamente el Write-Ahead Log de la base de datos con latencia de milisegundos y casi cero carga de polling sobre la tabla, recomendado cuando el volumen supera miles de eventos por segundo.
- Recuerda: **Outbox garantiza entrega al menos una vez**, nunca elimina duplicados por sí solo; por eso el consumidor siempre necesita **Inbox / idempotencia**.

</details>

> **Trampa común:** Publicar en Kafka dentro de un `@Transactional` de base de datos esperando que un fallo de red haga rollback automático del mensaje enviado (o peor, manteniendo abierta la conexión de base de datos mientras Kafka bloquea por red).

#### Glosario del tema

- **Dual Write**: anti-patrón de escribir de forma independiente en dos sistemas no atómicos (BD y broker) exponiéndose a inconsistencia parcial.
- **Transactional Outbox**: tabla puente dentro de la misma BD transaccional que persiste eventos de dominio atómicamente con el agregado.
- **CDC (Change Data Capture)**: captura en tiempo real de inserciones sobre la tabla Outbox desde el log de transacciones de la base de datos.

#### Ejercicio verificable

Comprueba en `OutboxFlow.java` qué garantiza atomicidad frente a un fallo intermedio.

```java
public class OutboxFlow {
  static class Db {
    boolean businessSaved = false;
    boolean outboxSaved = false;
  }

  static boolean commit(boolean failBeforeOutbox) {
    Db db = new Db();
    db.businessSaved = true;
    if (failBeforeOutbox) {
      // Rollback conjunto: nada queda persistido a medias
      db.businessSaved = false;
      return false;
    }
    db.outboxSaved = true;
    return db.businessSaved && db.outboxSaved;
  }

  public static void main(String[] args) {
    System.out.println(commit(false));
    System.out.println(commit(true));
  }
}
```

<details>
<summary>Ver solución comentada</summary>

`commit(false)` devuelve `true` (ambas tablas se confirman juntas en la misma transacción ACID) y `commit(true)` devuelve `false` tras revertir todo, impidiendo que exista estado de negocio confirmado sin su evento en `outbox_events`.

</details>

---

### Tema 4: Evolución de esquemas y Schema Registry · Avanzado · 45 min

> **Problema real:** El equipo productor añade o renombra un campo en el evento `GuiaCreada`; al desplegarlo, los cuatro microservicios consumidores empiezan a estrellarse al deserializar mensajes.

> **Modelo mental:** Schema Registry es el notario central de contratos de eventos. Antes de permitir que un productor publique una versión `v2`, comprueba automáticamente si los consumidores `v1` todavía pueden leerla sin fallar.

<details>
<summary>Capa 1: Versión esencial — Reglas de compatibilidad (Backward, Forward, Full)</summary>

- **BACKWARD**: consumidores nuevos leen eventos antiguos (permite borrar campos u añadir campos opcionales con valor por defecto). Despliega **consumidores primero, productores después**.
- **FORWARD**: consumidores antiguos leen eventos nuevos (permite añadir campos opcionales; **prohíbe borrar campos obligatorios**). Despliega **productores primero, consumidores después**.
- **FULL**: combina ambos; solo permite añadir o quitar campos que tengan valor por defecto definido. Ideal cuando los deploys no se coordinan.

</details>

<details>
<summary>Capa 2: Profundización profesional — Avro/Protobuf vs JSON Schema y contratos en CI</summary>

- Con **Avro** o **Protobuf** + Schema Registry (`spring.kafka.properties.schema.registry.url`), los payloads viajan binarios y compactos llevando un ID numérico de 4 bytes del esquema en lugar de repetir nombres de campos en cada mensaje.
- Integra la validación de compatibilidad (`mvn schema-registry:test-compatibility` o tests de contrato con Testcontainers) en la pipeline CI para bloquear PRs que introduzcan cambios rupturistas antes de llegar a producción.

</details>

> **Trampa común:** Renombrar un campo en caliente o añadir un campo obligatorio **sin valor `default`** asumiendo que todos los consumidores se actualizarán en el mismo segundo que el productor.

#### Glosario del tema

- **Schema Registry**: repositorio versionado de esquemas (Avro/Protobuf/JSON) que asigna IDs y valida reglas de compatibilidad al publicar.
- **Compatibilidad `FULL`**: garantía bidireccional donde código antiguo y nuevo conviven leyendo mensajes de ambas versiones.

#### Ejercicio verificable

Simula la regla básica de compatibilidad `BACKWARD` al evolucionar un esquema Avro añadiendo un campo `priority`.

```java
public class SchemaCompat {
  static boolean backwardCompatible(boolean addedFieldHasDefault) {
    return addedFieldHasDefault;
  }

  public static void main(String[] args) {
    System.out.println(backwardCompatible(true));
    System.out.println(backwardCompatible(false));
  }
}
```

<details>
<summary>Ver solución comentada</summary>

Imprime `true` y `false`: al añadir `priority` en v2, los mensajes antiguos grabados con v1 no contienen ese campo; el consumidor v2 solo podrá leerlos si `priority` tiene un valor `default` (p. ej. `"NORMAL"`). En infraestructura local, valida la compatibilidad real con Docker (`apache/kafka` + Schema Registry) o Testcontainers.

</details>

---

## Cierre del módulo

Usar Kafka con madurez operativa significa diseñar particionado por agregado para el orden, aislar fallos con reintentos acotados y DLT, garantizar consistencia DB-evento vía Outbox + Inbox y proteger la evolución de mensajes con compatibilidad de esquemas verificada antes del despliegue.
