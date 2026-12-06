# Módulo 11: Mensajería asíncrona con RabbitMQ y Spring AMQP

> **De dónde venimos:** En el [Módulo 10: Concurrencia y Virtual Threads](/curso/spring-boot/10) dejaste listo en `~/labs/spring-boot/aurora-api`: *Configuración spring.threads.virtual.enabled=true y TaskExecutor acotado con TaskDecorator de MDC*. Seguimos trabajando dentro de **la misma carpeta `~/labs/spring-boot/aurora-api`** de **Tienda Aurora API (aurora-api)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Mensajería asíncrona con RabbitMQ y Spring AMQP**.

## Aprende construyendo

### Tema 1: Declarar Exchanges, Colas y Bindings con Spring AMQP · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- configurar `TopicExchange`, `Queue` durable y `Binding` como beans en Spring Boot
- enviar `record`s en JSON usando `Jackson2JsonMessageConverter` en `RabbitTemplate`
- entender la ruta Productor -> Exchange -> Routing Key -> Queue -> Consumidor

> **Antes de empezar:** En RabbitMQ nunca publicas directo a una cola: publicas a un **Exchange** con una *routing key* (`pedido.creado`), y el Exchange enruta el mensaje a las colas suscritas.

> **Problema real:** Un equipo usa la serialización binaria por defecto de Java en RabbitMQ: los mensajes son ilegibles en la consola web y fallan si otro servicio en Node o Python intenta leerlos.

> **Modelo mental:** El Exchange es la oficina postal que lee la dirección (`pedido.creado`), el Binding es la regla de reparto y la Queue durable es el buzón resistente a reinicios donde esperan los paquetes.

#### Cómo funciona

```mermaid
flowchart LR
  Prod["RabbitTemplate.convertAndSend('aurora.events', 'pedido.creado', ev)"] --> Ex["TopicExchange aurora.events"]
  Ex -->|"routingKey = pedido.creado"| Q["Queue aurora.envios.q (durable)"]
  Q --> Lis["@RabbitListener"]
```

1. **Declarar `Jackson2JsonMessageConverter`:** Garantiza que todo mensaje viaje en JSON estándar UTF-8.
2. **Crear colas durables (`QueueBuilder.durable(...)`):** Sobreviven si el broker RabbitMQ se reinicia.
3. **Adjuntar `deadLetterExchange` desde el diseño:** Todo mensaje venenoso tendrá adónde ir sin atascar la cola principal.

#### Glosario del tema
- **`TopicExchange`:** Intercambiador AMQP que enruta mensajes según patrones de *routing key* (`pedido.*`, `pedido.#`).
- **`Jackson2JsonMessageConverter`:** Conversor de Spring AMQP que serializa y deserializa automáticamente mensajes en JSON.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `src/main/java/com/aurora/api/mensajeria/RabbitConfig.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `./gradlew compileJava`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora/api/mensajeria
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/mensajeria/RabbitConfig.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.mensajeria;

import org.springframework.amqp.core.*;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitConfig {
    public static final String EXCHANGE = "aurora.events";
    public static final String QUEUE = "aurora.envios.q";
    public static final String DLQ = "aurora.envios.dlq";

    @Bean TopicExchange auroraExchange() { return new TopicExchange(EXCHANGE); }
    @Bean Queue dlq() { return QueueBuilder.durable(DLQ).build(); }

    @Bean Queue enviosQueue() {
        return QueueBuilder.durable(QUEUE)
            .withArgument("x-dead-letter-exchange", "")
            .withArgument("x-dead-letter-routing-key", DLQ)
            .build();
    }

    @Bean Binding bindingEnvios(Queue enviosQueue, TopicExchange auroraExchange) {
        return BindingBuilder.bind(enviosQueue).to(auroraExchange).with("pedido.creado");
    }

    @Bean MessageConverter jsonConverter() { return new Jackson2JsonMessageConverter(); }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew compileJava
```

Cuando Spring conecta con RabbitMQ, `RabbitAdmin` crea automáticamente el exchange, la cola principal, la DLQ y el binding en JSON.

> **Salida esperada:**
> ```text
> BUILD SUCCESSFUL
> ```

> **Trampa común:** Cambiar argumentos `x-dead-letter-*` de una cola ya creada en RabbitMQ sin borrar/recrear la cola: el broker rechaza con `PRECONDITION_FAILED`.

> **Si algo falla:**
> - **`AmqpConnectException` al arrancar:** Levanta RabbitMQ local con `docker run -d --name rabbit -p 5672:5672 -p 15672:15672 rabbitmq:3-management-alpine`.

> **Dudas frecuentes:**
> - *¿Qué puerto usa AMQP y cuál la UI web?* AMQP usa `5672` y la consola de gestión `http://localhost:15672` (`guest`/`guest`).

#### Ejercicio verificable 1
¿Qué bean de Spring AMQP debes declarar para enviar y recibir mensajes en JSON en lugar de serialización binaria de Java?

**Respuesta esperada:** Jackson2JsonMessageConverter

</details>

### Tema 2: Consumidores fiables con @RabbitListener, prefetch y Dead Letter Queue · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- procesar mensajes con `@RabbitListener` controlando reintentos acotados y envío automático a DLQ
- limitar cuántos mensajes sin confirmar recibe cada worker usando `prefetch`
- evitar bucles infinitos de reencolado (*poison pill*) lanzando `AmqpRejectAndDontRequeueException`

> **Antes de empezar:** Si un `@RabbitListener` lanza una excepción sin límite de reintentos, RabbitMQ reencola el mismo mensaje roto mil veces por segundo congelando el consumidor.

> **Problema real:** Un mensaje con JSON mal formado o un SKU borrado entra en bucle infinito `reject -> requeue -> error` saturando al 100 % la CPU del worker.

> **Modelo mental:** La **DLQ (Dead Letter Queue)** es el carril de estacionamiento de emergencia: tras 3 intentos fallidos, el mensaje problemático se aparta a `aurora.envios.dlq` para inspección humana y los pedidos sanos siguen fluyendo.

#### Cómo funciona

```mermaid
flowchart LR
  Q["aurora.envios.q"] -->|"prefetch=10"| Lis["@RabbitListener"]
  Lis -->|"OK"| Ack["ACK (mensaje borrado)"]
  Lis -->|"Fallo tras 3 intentos"| Dlq["aurora.envios.dlq (sin bucle infinito)"]
```

1. **Fijar `retry.enabled: true` y `max-attempts: 3`:** Configura reintentos con espera en `spring.rabbitmq.listener.simple.retry.*`.
2. **Desactivar `default-requeue-rejected: false`:** Cuando se agotan los reintentos, RabbitMQ mueve el mensaje a la DLQ en vez de reencolarlo infinitamente.
3. **Acotar `prefetch` (ej. `10`):** Reparte trabajo de forma justa entre varias réplicas del consumidor.

#### Glosario del tema
- **Poison pill:** Mensaje corrupto o permanentemente inválido que provoca fallo repetido en cualquier consumidor que intenta procesarlo.
- **DLQ (Dead Letter Queue):** Cola secundaria donde se desvían los mensajes rechazados o expirados para diagnóstico y reproceso seguro.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `src/main/java/com/aurora/api/mensajeria/EnviosListener.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `./gradlew compileJava`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora/api/mensajeria
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/mensajeria/EnviosListener.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.mensajeria;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.AmqpRejectAndDontRequeueException;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class EnviosListener {
    public record PedidoCreadoMsg(String pedidoId, String sku, int cantidad) {}
    private static final Logger log = LoggerFactory.getLogger(EnviosListener.class);

    @RabbitListener(queues = RabbitConfig.QUEUE)
    public void procesarEnvio(PedidoCreadoMsg msg) {
        if (msg.pedidoId() == null || msg.pedidoId().isBlank()) {
            throw new AmqpRejectAndDontRequeueException("Mensaje sin pedidoId -> enviado a DLQ");
        }
        log.info("Preparando guía para pedido={} sku={} qty={}", msg.pedidoId(), msg.sku(), msg.cantidad());
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew compileJava
```

Si falta `pedidoId` (error permanente que nunca se arreglará reintentando), lanzar `AmqpRejectAndDontRequeueException` lo envía directo a `aurora.envios.dlq`.

> **Salida esperada:**
> ```text
> BUILD SUCCESSFUL
> ```

> **Trampa común:** Dejar `default-requeue-rejected: true` sin límite de reintentos: un solo mensaje malo bloquea la cola entera en un bucle infinito.

> **Si algo falla:**
> - **Mensajes quedan en `Unacked` para siempre:** Asegúrate de no atrapar y bloquear el hilo indefinidamente dentro del listener y configura timeouts de BD/HTTP.

> **Dudas frecuentes:**
> - *¿Qué pasa si el consumidor procesa dos veces el mismo `pedidoId`?* En sistemas *at-least-once* debes diseñar el consumidor idempotente (guardando `pedidoId` procesado en tabla `UNIQUE`).

#### Ejercicio verificable 2
¿Qué excepción de Spring AMQP envía un mensaje permanentemente inválido directo a la DLQ sin reencolarlo?

**Respuesta esperada:** AmqpRejectAndDontRequeueException

</details>

### Tema 3: Confirmaciones del publicador (Publisher Confirms) y garantías reales · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- activar *Publisher Confirms* (`CORRELATED`) para confirmar que RabbitMQ recibió el mensaje en disco
- entender por qué `convertAndSend` sin confirmaciones es *fire-and-forget*
- saber cuándo combinar RabbitMQ con el patrón Outbox si no puedes perder ningún evento

> **Antes de empezar:** Llamar a `rabbitTemplate.convertAndSend(...)` devuelve inmediatamente tras escribir en el socket TCP, pero si el broker se cae justo antes de persistir el mensaje, el evento se pierde.

> **Problema real:** Un reinicio brusco de RabbitMQ descarta 12 pedidos confirmados porque el publicador asumió éxito sin esperar ACK del broker.

> **Modelo mental:** Sin *Publisher Confirms* es echar una carta al buzón sin recibo; con `publisher-confirm-type: correlated` el correo te devuelve un comprobante firmado confirmando que quedó registrado.

#### Cómo funciona

```mermaid
flowchart LR
  Pub["RabbitTemplate + CorrelationData"] -->|"envía"| Brk["RabbitMQ (disco)"]
  Brk -->|"ACK / NACK"| Cb["ConfirmCallback registra éxito o alerta fallo"]
```

1. **Configurar en `application.yml`:** `spring.rabbitmq.publisher-confirm-type: correlated` y `spring.rabbitmq.publisher-returns: true`.
2. **Adjuntar `CorrelationData(pedidoId)`:** Identifica exactamente qué mensaje fue confirmado o rechazado en el callback.
3. **Persistir antes si el evento es crítico:** En el Módulo 12 verás el patrón Transactional Outbox para garantizar cero pérdida entre BD y broker.

#### Glosario del tema
- **Publisher Confirms:** Extensión AMQP mediante la cual RabbitMQ responde ACK/NACK al productor tras aceptar y persistir un mensaje.
- **At-least-once:** Semántica de entrega que garantiza no perder mensajes pero exige consumidores idempotentes ante posibles duplicados.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `src/main/java/com/aurora/api/mensajeria/PedidoAmqpPublisher.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `./gradlew compileJava`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora/api/mensajeria
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/mensajeria/PedidoAmqpPublisher.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.mensajeria;

import org.springframework.amqp.rabbit.connection.CorrelationData;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

@Component
public class PedidoAmqpPublisher {
    private final RabbitTemplate rabbitTemplate;
    public PedidoAmqpPublisher(RabbitTemplate rabbitTemplate) { this.rabbitTemplate = rabbitTemplate; }

    public void publicarPedidoCreado(EnviosListener.PedidoCreadoMsg msg) {
        CorrelationData corr = new CorrelationData(msg.pedidoId());
        rabbitTemplate.convertAndSend(RabbitConfig.EXCHANGE, "pedido.creado", msg, corr);
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew compileJava
```

Cada publicación lleva `CorrelationData(msg.pedidoId())` para vincular confirmaciones ACK/NACK del broker con el pedido exacto.

> **Salida esperada:**
> ```text
> BUILD SUCCESSFUL
> ```

> **Trampa común:** Hacer doble escritura (`repo.save(pedido)` + `rabbitTemplate.convertAndSend(...)`) creyendo que es atómica: si la JVM cae entre ambas líneas, el pedido queda guardado pero nunca se emite el evento.

> **Si algo falla:**
> - **El mensaje se pierde porque ninguna cola hizo match con la routing key:** Activa `publisher-returns: true` y `template.mandatory: true` para recibir aviso de mensajes no enrutables.

> **Dudas frecuentes:**
> - *¿RabbitMQ o Kafka?* RabbitMQ brilla en colas de tareas, enrutamiento flexible y trabajo por mensaje; Kafka (Módulo 12) brilla en logs de eventos durables, múltiples consumidores independientes y replay histórico.

#### Ejercicio verificable 3
¿Qué ocurre si guardas en PostgreSQL y luego llamas a `rabbitTemplate.convertAndSend` y el proceso muere justo entre ambas líneas?

**Respuesta esperada:** Se produce una escritura dual inconsistente: el dato queda en BD pero el evento nunca llega al broker

</details>

> **Hacia dónde vamos:** Ya tienes listo *Productor y consumidor Spring AMQP sobre cola durable con DLQ configurada en RabbitMQ* dentro de `~/labs/spring-boot/aurora-api`. En el [Módulo 12: Kafka e idempotencia](/curso/spring-boot/12) continuaremos sobre estos mismos archivos para avanzar a **Eventos a escala con Apache Kafka, idempotencia y Outbox**.
