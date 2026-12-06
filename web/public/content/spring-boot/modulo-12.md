# Módulo 12: Eventos a escala con Apache Kafka, idempotencia y Outbox

> **De dónde venimos:** En el [Módulo 11: RabbitMQ y Spring AMQP](/curso/spring-boot/11) dejaste listo en `~/labs/spring-boot/aurora-api`: *Productor y consumidor Spring AMQP sobre cola durable con DLQ configurada en RabbitMQ*. Seguimos trabajando dentro de **la misma carpeta `~/labs/spring-boot/aurora-api`** de **Tienda Aurora API (aurora-api)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Eventos a escala con Apache Kafka, idempotencia y Outbox**.

## Aprende construyendo

### Tema 1: Productor y consumidor Spring Kafka con clave de partición · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- enviar eventos con `KafkaTemplate.send(topic, key, payload)` fijando `pedidoId` como clave para preservar el orden
- entender cómo `groupId` coordina el reparto de particiones entre réplicas del mismo servicio
- configurar serialización JSON tipada segura en `spring.kafka`

> **Antes de empezar:** Kafka ordena mensajes **únicamente dentro de una misma partición**. Si todos los eventos de `PED-100` (`Creado`, `Pagado`, `Cancelado`) llevan la clave `"PED-100"`, siempre caen en la misma partición y llegan en orden exacto.

> **Problema real:** Publicas eventos sin clave (`key = null`): `PedidoCancelado` cae en la partición 0 y se procesa antes que `PedidoCreado` en la partición 1, dejando el estado invertido.

> **Modelo mental:** Un tópico Kafka con 4 particiones es una autopista de 4 carriles: usar `pedidoId` como clave obliga a todos los eventos de un mismo pedido a viajar uno detrás de otro por el mismo carril.

#### Cómo funciona

```mermaid
flowchart LR
  Prod["KafkaTemplate.send('aurora.pedidos', pedidoId, evento)"] -->|"hash(pedidoId) % 3"| P1["Partición 1 (orden garantizado)"]
  P1 --> CG["@KafkaListener groupId='facturacion-svc'"]
```

1. **Pasar siempre clave de partición:** `kafkaTemplate.send("aurora.pedidos", evento.pedidoId(), evento)` garantiza orden por entidad.
2. **Asignar un `groupId` único por servicio:** Facturación (`groupId=facturacion`) y Analítica (`groupId=analitica`) leen el mismo tópico de forma independiente.
3. **Usar `acks=all` en el productor:** Evita pérdida de eventos si cae el líder de la partición antes de replicar.

#### Glosario del tema
- **Clave de partición:** Identificador (ej. `pedidoId`) usado por Kafka para asignar consistentemente todos los eventos relacionados a la misma partición.
- **Consumer Group (`groupId`):** Grupo de instancias de un servicio que se reparten las particiones de un tópico para escalar horizontalmente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `src/main/java/com/aurora/api/kafka/PedidoKafkaProducer.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `./gradlew compileJava`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora/api/kafka
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/kafka/PedidoKafkaProducer.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.kafka;

import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

@Component
public class PedidoKafkaProducer {
    public record PedidoEvento(String eventId, String pedidoId, String tipo, long montoCentavos) {}

    private final KafkaTemplate<String, PedidoEvento> kafkaTemplate;
    public PedidoKafkaProducer(KafkaTemplate<String, PedidoEvento> kafkaTemplate) {
        this.kafkaTemplate = kafkaTemplate;
    }

    public void emitir(PedidoEvento evento) {
        // Clave = pedidoId para garantizar orden estricto por pedido dentro de su partición
        kafkaTemplate.send("aurora.pedidos", evento.pedidoId(), evento);
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew compileJava
```

Incluir tanto `eventId` (UUID único por evento para idempotencia) como `pedidoId` (clave de partición para orden) es el patrón estándar en producción.

> **Salida esperada:**
> ```text
> BUILD SUCCESSFUL
> ```

> **Trampa común:** Tener más instancias consumidoras en el mismo `groupId` que particiones en el tópico: las instancias sobrantes quedan ociosas sin recibir ni un solo mensaje.

> **Si algo falla:**
> - **`Trusted packages` error al deserializar JSON en Spring Kafka:** Configura `spring.kafka.consumer.properties.spring.json.trusted.packages: "com.aurora.api.*"` (nunca `*` abierto si recibes eventos externos).

> **Dudas frecuentes:**
> - *¿Kafka borra el mensaje apenas se lee como RabbitMQ?* No: Kafka retiene el log durante el período configurado (ej. 7 días) permitiendo re-leer eventos (*replay*).

#### Ejercicio verificable 1
¿Por qué debemos pasar `pedidoId` como clave (`key`) al enviar eventos de un pedido a Kafka?

**Respuesta esperada:** Para que todos los eventos de ese mismo pedido vayan a la misma partición y se procesen en orden estricto

</details>

### Tema 2: Consumidor idempotente, reintentos no bloqueantes (@RetryableTopic) y DLT · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- hacer idempotente un `@KafkaListener` registrando `eventId` en una tabla SQL con restricción `PRIMARY KEY`
- configurar reintentos sin bloquear la partición usando `@RetryableTopic` y tópico de descarte (DLT)
- entender por qué `enable.idempotence` del productor NO hace idempotente a tu consumidor de negocio

> **Antes de empezar:** Si un consumidor procesa un evento y cae justo antes de confirmar su offset, Kafka volverá a entregar exactamente el mismo evento (*at-least-once*).

> **Problema real:** Un evento `PedidoPagado` llega dos veces por un rebalanceo de consumidores y el servicio emite dos facturas al mismo cliente.

> **Modelo mental:** La tabla `eventos_procesados (event_id PRIMARY KEY)` es la lista de boletos ya perforados en la entrada: si el mismo `eventId` vuelve a llegar, el `INSERT` detecta el duplicado dentro de la misma transacción SQL y lo ignora limpiamente.

#### Cómo funciona

```mermaid
flowchart LR
  Ev["Evento (eventId=E-77)"] --> Tx["@Transactional: INSERT eventos_procesados + lógica negocio"]
  Tx -->|"Clave duplicada"| Skip["Ignorar (idempotente)"]
  Tx -->|"Fallo transitorio"| Ret["@RetryableTopic -> backoff -> DLT"]
```

1. **Guardar `eventId` y efecto de negocio en la MISMA transacción:** Si el efecto falla, el `eventId` también hace rollback y podrá reintentarse; si ambos confirman, un duplicado futuro será absorbido.
2. **Usar `@RetryableTopic(attempts = "3")`:** Spring Kafka crea tópicos de reintento (`-retry-0`, `-retry-1`, `-dlt`) evitando frenar el resto de mensajes de la partición.
3. **Monitorizar el tópico `-dlt`:** Una alerta sobre mensajes en DLT te permite diagnosticar y reprocesar tras corregir el bug.

#### Glosario del tema
- **DLT (Dead Letter Topic):** Tópico Kafka destino donde `@RetryableTopic` deposita los eventos que agotaron sus intentos de procesamiento.
- **Deduplicación transaccional:** Registro atómico de `eventId` en la misma transacción de BD que aplica el cambio de negocio.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `src/main/java/com/aurora/api/kafka/PedidoKafkaConsumer.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `./gradlew compileJava`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora/api/kafka
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/kafka/PedidoKafkaConsumer.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.kafka;

import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.DltHandler;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.annotation.RetryableTopic;
import org.springframework.retry.annotation.Backoff;
import org.springframework.stereotype.Component;

@Component
public class PedidoKafkaConsumer {
    private static final Logger log = LoggerFactory.getLogger(PedidoKafkaConsumer.class);
    // En producción sustituir por tabla SQL eventos_procesados(event_id PRIMARY KEY) dentro de @Transactional
    private final Set<String> procesados = ConcurrentHashMap.newKeySet();

    @RetryableTopic(attempts = "3", backoff = @Backoff(delay = 1000, multiplier = 2.0))
    @KafkaListener(topics = "aurora.pedidos", groupId = "aurora-facturacion")
    public void consumir(PedidoKafkaProducer.PedidoEvento evento) {
        if (!procesados.add(evento.eventId())) {
            log.info("Evento duplicado ignorado idempotente eventId={}", evento.eventId());
            return;
        }
        log.info("Facturando pedido={} monto={}", evento.pedidoId(), evento.montoCentavos());
    }

    @DltHandler
    public void manejarDlt(PedidoKafkaProducer.PedidoEvento evento) {
        log.error("Evento movido a DLT para revisión manual eventId={}", evento.eventId());
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew compileJava
```

`procesados.add(evento.eventId())` ilustra la lógica exacta de deduplicación que en PostgreSQL se implementa mediante `INSERT INTO eventos_procesados(event_id) VALUES (?) ON CONFLICT DO NOTHING`.

> **Salida esperada:**
> ```text
> BUILD SUCCESSFUL
> ```

> **Trampa común:** Guardar `eventId` solo en un `HashSet` en RAM en producción: si reinicias el pod o corres 2 réplicas, el duplicado se procesará igual; persístelo en PostgreSQL.

> **Si algo falla:**
> - **Los reintentos bloquean otros mensajes:** Usa `@RetryableTopic` (tópicos separados) o reduce el tiempo de backoff si el orden estricto por partición es obligatorio.

> **Dudas frecuentes:**
> - *¿Qué pasa con el orden al usar `@RetryableTopic`?* Como el evento fallido salta a otro tópico, eventos posteriores del mismo `pedidoId` pueden adelantarlo; si el orden estricto es indispensable, usa reintentos bloqueantes (`DefaultErrorHandler`).

#### Ejercicio verificable 2
¿Por qué la tabla `eventos_procesados` debe actualizarse dentro de la MISMA transacción SQL que el cambio de negocio?

**Respuesta esperada:** Para que si el negocio falla se revierta el registro del eventId y pueda reintentarse, y si confirma ningún duplicado vuelva a aplicarse

</details>

### Tema 3: Transactional Outbox: eliminar la escritura dual entre PostgreSQL y Kafka · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- reemplazar la escritura dual (`BD + Kafka`) por una sola transacción local que inserta en `pedidos` y en `outbox_events`
- publicar desde `outbox_events` hacia Kafka mediante un relay o CDC (Debezium) garantizando cero pérdida
- combinar Outbox en el productor + tabla idempotente en el consumidor para consistencia confiable

> **Antes de empezar:** Una transacción de PostgreSQL no abarca a Kafka. Si guardas en BD y luego publicas a Kafka, un corte en medio deja el pedido sin evento; si publicas antes de hacer commit, un rollback deja un evento fantasma.

> **Problema real:** Se cobra un pedido en PostgreSQL pero la red hacia Kafka falla por 3 segundos; el pedido queda pagado pero el almacén jamás recibe el evento de despacho.

> **Modelo mental:** La tabla `outbox_events` es la bandeja de salida en tu misma base de datos: guardas el pedido Y el evento en la misma transacción ACID local, y un proceso independiente despacha la bandeja hacia Kafka hasta recibir confirmación.

#### Cómo funciona

```mermaid
flowchart LR
  Tx["@Transactional único"] --> T1["INSERT pedidos"]
  Tx --> T2["INSERT outbox_events (PENDIENTE)"]
  T2 --> Relay["Relay / Debezium CDC"]
  Relay --> Kafka["Kafka aurora.pedidos"]
```

1. **Crear tabla `outbox_events` con Flyway:** Columnas: `id UUID PK`, `aggregate_id`, `tipo`, `payload_json`, `publicado_en`.
2. **Insertar pedido + outbox en el mismo `@Transactional`:** O se guardan ambos o ninguno.
3. **Despachar con `FOR UPDATE SKIP LOCKED` o Debezium CDC:** Evita que dos réplicas del relay lean la misma fila pendiente a la vez.

#### Glosario del tema
- **Transactional Outbox:** Patrón que persiste los eventos salientes en una tabla dentro de la misma transacción de base de datos del dominio para publicarlos de forma garantizada.
- **`FOR UPDATE SKIP LOCKED`:** Cláusula SQL que permite a múltiples workers tomar filas pendientes distintas sin bloquearse entre sí.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `src/main/resources/db/migration/V2__outbox.sql` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `./gradlew compileJava`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/resources/db/migration
```

**Paso 2 — Escribe `src/main/resources/db/migration/V2__outbox.sql`** dentro de `~/labs/spring-boot/aurora-api`:

```sql
CREATE TABLE outbox_events (
    id UUID PRIMARY KEY,
    aggregate_id VARCHAR(64) NOT NULL,
    event_type VARCHAR(80) NOT NULL,
    payload TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    published_at TIMESTAMP NULL
);

CREATE INDEX idx_outbox_pending ON outbox_events (created_at) WHERE published_at IS NULL;
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew compileJava
```

El índice parcial (`WHERE published_at IS NULL` en PostgreSQL) mantiene ultrarrápida la consulta de eventos pendientes aunque el histórico crezca a millones de filas.

> **Salida esperada:**
> ```text
> Migración V2__outbox.sql lista para aplicar con Flyway
> ```

> **Trampa común:** Olvidar limpiar o archivar filas viejas ya publicadas (`published_at IS NOT NULL`): la tabla `outbox_events` crecerá sin fin ocupando disco.

> **Si algo falla:**
> - **Índice parcial `WHERE` falla en H2:** Los índices parciales son nativos de PostgreSQL; usa Testcontainers PostgreSQL (Módulo 5) para validar esta migración.

> **Dudas frecuentes:**
> - *¿Polling con `SKIP LOCKED` o Debezium CDC?* El polling cada 500 ms es sencillo y suficiente para miles de eventos/min; Debezium CDC reduce latencia a milisegundos leyendo directo del WAL de PostgreSQL.

#### Ejercicio verificable 3
¿Qué problema clásico resuelve insertar en `pedidos` y en `outbox_events` dentro de la misma transacción SQL?

**Respuesta esperada:** Elimina la escritura dual inconsistente entre base de datos y broker (Kafka/RabbitMQ)

</details>

> **Hacia dónde vamos:** Ya tienes listo *Productor Kafka con clave pedidoId, consumidor idempotente con @RetryableTopic/DLT y diseño Outbox* dentro de `~/labs/spring-boot/aurora-api`. En el [Módulo 13: Spring Batch](/curso/spring-boot/13) continuaremos sobre estos mismos archivos para avanzar a **Procesamiento por lotes con Spring Batch**.
