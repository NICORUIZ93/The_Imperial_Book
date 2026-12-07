# Módulo 11: Mensajería asíncrona con RabbitMQ y Spring AMQP

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Mensajería asíncrona con RabbitMQ y Spring AMQP**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Declarar Exchanges, Colas y Bindings con Spring AMQP**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Mensajería asíncrona con RabbitMQ y Spring AMQP**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Spring Boot construye un **Contenedor de Inversión de Control (IoC)** que instancia y conecta tus *beans* mediante inyección de dependencias, envueltos por proxies dinámicos (AOP) para manejar transacciones (`@Transactional`), seguridad y persistencia JPA. Entender el ciclo de vida del bean, la frontera transaccional y la separación Controlador → Servicio → Repositorio evita fugas y acoplamiento. En este módulo aplicas exactamente ese principio al trabajar con **Mensajería asíncrona con RabbitMQ y Spring AMQP**.

**Ficha conceptual (las 5 preguntas clave para Mensajería asíncrona con RabbitMQ y Spring AMQP):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Mensajería asíncrona con RabbitMQ y Spring AMQP** dentro de `spring-boot`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Mensajería asíncrona con RabbitMQ y Spring AMQP** en proyectos de spring boot. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `spring-boot`. |
| **Por qué se aplica aquí** | Porque dominar **Mensajería asíncrona con RabbitMQ y Spring AMQP** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Mensajería asíncrona con RabbitMQ y Spring AMQP**. |


### Tema 1: Declarar Exchanges, Colas y Bindings con Spring AMQP · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- configurar `TopicExchange`, `Queue` durable y `Binding` como beans en Spring Boot
- enviar `record`s en JSON usando `JacksonJsonMessageConverter` en `RabbitTemplate`
- entender la ruta Productor -> Exchange -> Routing Key -> Queue -> Consumidor

**Problema real:** Un equipo usa la serialización binaria por defecto de Java en RabbitMQ: los mensajes son ilegibles en la consola web y fallan si otro servicio en Node o Python intenta leerlos.

**Modelo mental:** El Exchange es la oficina postal que lee la dirección (`pedido.creado`), el Binding es la regla de reparto y la Queue durable es el buzón resistente a reinicios donde esperan los paquetes.

#### Cómo funciona

```mermaid
flowchart LR
  Prod["RabbitTemplate.convertAndSend('aurora.events', 'pedido.creado', ev)"] --> Ex["TopicExchange aurora.events"]
  Ex -->|"routingKey = pedido.creado"| Q["Queue aurora.envios.q (durable)"]
  Q --> Lis["@RabbitListener"]
```

1. **Declarar `JacksonJsonMessageConverter`:** Garantiza que todo mensaje viaje en JSON estándar UTF-8.
2. **Crear colas durables (`QueueBuilder.durable(...)`):** Sobreviven si el broker RabbitMQ se reinicia.
3. **Adjuntar `deadLetterExchange` desde el diseño:** Todo mensaje venenoso tendrá adónde ir sin atascar la cola principal.

#### Conceptos clave
- **`TopicExchange`:** Intercambiador AMQP que enruta mensajes según patrones de *routing key* (`pedido.*`, `pedido.#`).
- **`JacksonJsonMessageConverter`:** Conversor de Spring AMQP 4 que serializa y deserializa automáticamente mensajes en JSON (reemplaza al obsoleto `Jackson2JsonMessageConverter`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora/api/mensajeria
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/mensajeria/RabbitConfig.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.mensajeria;

import org.springframework.amqp.core.*;
import org.springframework.amqp.support.converter.JacksonJsonMessageConverter;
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

    @Bean MessageConverter jsonConverter() { return new JacksonJsonMessageConverter(); }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew compileJava
```

Cuando Spring conecta con RabbitMQ, `RabbitAdmin` crea automáticamente el exchange, la cola principal, la DLQ y el binding en JSON.

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

> **Trampa común:** Cambiar argumentos `x-dead-letter-*` de una cola ya creada en RabbitMQ sin borrar/recrear la cola: el broker rechaza con `PRECONDITION_FAILED`.

**Si algo falla:**
- **`AmqpConnectException` al arrancar:** Levanta RabbitMQ local con `docker run -d --name rabbit -p 5672:5672 -p 15672:15672 rabbitmq:3-management-alpine`.

#### Ejercicio verificable 1
¿Qué bean de Spring AMQP debes declarar para enviar y recibir mensajes en JSON en lugar de serialización binaria de Java?

**Respuesta esperada:** JacksonJsonMessageConverter

</details>

### Tema 2: Consumidores fiables con @RabbitListener, prefetch y Dead Letter Queue · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- procesar mensajes con `@RabbitListener` controlando reintentos acotados y envío automático a DLQ
- limitar cuántos mensajes sin confirmar recibe cada worker usando `prefetch`
- evitar bucles infinitos de reencolado (*poison pill*) lanzando `AmqpRejectAndDontRequeueException`

**Problema real:** Un mensaje con JSON mal formado o un SKU borrado entra en bucle infinito `reject -> requeue -> error` saturando al 100 % la CPU del worker.

**Modelo mental:** La **DLQ (Dead Letter Queue)** es el carril de estacionamiento de emergencia: tras 3 intentos fallidos, el mensaje problemático se aparta a `aurora.envios.dlq` para inspección humana y los pedidos sanos siguen fluyendo.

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

#### Conceptos clave
- **Poison pill:** Mensaje corrupto o permanentemente inválido que provoca fallo repetido en cualquier consumidor que intenta procesarlo.
- **DLQ (Dead Letter Queue):** Cola secundaria donde se desvían los mensajes rechazados o expirados para diagnóstico y reproceso seguro.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

> **Trampa común:** Dejar `default-requeue-rejected: true` sin límite de reintentos: un solo mensaje malo bloquea la cola entera en un bucle infinito.

**Si algo falla:**
- **Mensajes quedan en `Unacked` para siempre:** Asegúrate de no atrapar y bloquear el hilo indefinidamente dentro del listener y configura timeouts de BD/HTTP.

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

**Problema real:** Un reinicio brusco de RabbitMQ descarta 12 pedidos confirmados porque el publicador asumió éxito sin esperar ACK del broker.

**Modelo mental:** Sin *Publisher Confirms* es echar una carta al buzón sin recibo; con `publisher-confirm-type: correlated` el correo te devuelve un comprobante firmado confirmando que quedó registrado.

#### Cómo funciona

```mermaid
flowchart LR
  Pub["RabbitTemplate + CorrelationData"] -->|"envía"| Brk["RabbitMQ (disco)"]
  Brk -->|"ACK / NACK"| Cb["ConfirmCallback registra éxito o alerta fallo"]
```

1. **Configurar en `application.yml`:** `spring.rabbitmq.publisher-confirm-type: correlated` y `spring.rabbitmq.publisher-returns: true`.
2. **Adjuntar `CorrelationData(pedidoId)`:** Identifica exactamente qué mensaje fue confirmado o rechazado en el callback.
3. **Persistir antes si el evento es crítico:** En el Módulo 12 verás el patrón Transactional Outbox para garantizar cero pérdida entre BD y broker.

#### Conceptos clave
- **Publisher Confirms:** Extensión AMQP mediante la cual RabbitMQ responde ACK/NACK al productor tras aceptar y persistir un mensaje.
- **At-least-once:** Semántica de entrega que garantiza no perder mensajes pero exige consumidores idempotentes ante posibles duplicados.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

**Trampa común:** Hacer doble escritura (`repo.save(pedido)` + `rabbitTemplate.convertAndSend(...)`) creyendo que es atómica: si la JVM cae entre ambas líneas, el pedido queda guardado pero nunca se emite el evento.

**Si algo falla:**
- **El mensaje se pierde porque ninguna cola hizo match con la routing key:** Activa `publisher-returns: true` y `template.mandatory: true` para recibir aviso de mensajes no enrutables.

#### Ejercicio verificable 3
¿Qué ocurre si guardas en PostgreSQL y luego llamas a `rabbitTemplate.convertAndSend` y el proceso muere justo entre ambas líneas?

**Respuesta esperada:** Se produce una escritura dual inconsistente: el dato queda en BD pero el evento nunca llega al broker

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Declarar Exchanges, Colas y Bindings con Spring AMQP**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Mensajería asíncrona con RabbitMQ y Spring AMQP** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un `@RestController` recibe un DTO sin `@Valid` y guarda registros con campos vacíos en base de datos. ¿Qué anotación activa la validación automática?

#### Procedimiento recomendado antes de programar (Mensajería asíncrona con RabbitMQ y Spring AMQP)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Mensajería asíncrona con RabbitMQ y Spring AMQP** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Mensajería asíncrona con RabbitMQ y Spring AMQP** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Una API REST robusta valida esquemas de entrada en el borde (DTOs), separa controladores HTTP de la lógica de dominio/servicios, mapea errores a códigos HTTP semánticos (`400`, `404`, `409`, `500`) y evita filtrar detalles internos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Envía peticiones de prueba (válida e inválida) verificando código de estado HTTP, *payload* JSON y cabeceras.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Mensajería asíncrona con RabbitMQ y Spring AMQP** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Mensajería asíncrona con RabbitMQ y Spring AMQP** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Una API REST robusta valida esquemas de entrada en el borde (DTOs), separa controladores HTTP de la lógica de dominio/servicios, mapea errores a códigos HTTP semánticos (`400`, `404`, `409`, `500`) y evita filtrar detalles internos.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Envía peticiones de prueba (válida e inválida) verificando código de estado HTTP, *payload* JSON y cabeceras.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Mensajería asíncrona con RabbitMQ y Spring AMQP** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Mensajería asíncrona con RabbitMQ y Spring AMQP** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 10](/curso/spring-boot/10) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 12](/curso/spring-boot/12).
