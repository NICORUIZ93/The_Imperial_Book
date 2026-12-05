# Módulo 11: Messaging con JMS, RabbitMQ y Spring Cloud Stream

**Entorno comprobado para esta edición (2026-11-26):** Linux x86_64 (Ubuntu 24.04, 2 núcleos), OpenJDK 25.0.5.1,
Gradle 9.9.2 con Kotlin DSL, Spring Boot 4.2.0, Spring Framework 7.1.0, Spring AMQP 4.2.0 (cliente
`amqp-client` 5.37.1), cliente de Artemis 2.57.0 (`jakarta.jms-api` 3.1.0) y Spring Cloud 2026.0.0 con Spring Cloud
Stream 5.1.0. Brokers en Docker: `rabbitmq:4.4.1-management-alpine` (Erlang 29.1.3), `apache/artemis:2.57.0-alpine`
y, para el Tema 4, `apache/kafka-native:latest`. Puertos: API en 8310 y 8311, AMQP en 54310, consola de RabbitMQ en
54311, Artemis en 54312 y Kafka en 54314. Se ejecutaron las dos aplicaciones, 3 pruebas de integración con
Testcontainers y 2 pruebas con el binder de prueba de Spring Cloud Stream. Límites honestos: cada broker es un solo
nodo; no verás colas replicadas (*quorum queues*) ni conmutación entre nodos. Las horas cambian en cada corrida.

En el Módulo 10 usaste Kafka: un registro de eventos que muchos leen y nadie borra. No todo el trabajo tiene esa
forma. Generar 500 etiquetas PDF, avisar a una bodega según la región o despachar un vehículo son **tareas**: alguien
las hace una vez y desaparecen de la fila. Para eso existen las colas de mensajes, con RabbitMQ y con JMS. Al final
verás Spring Cloud Stream, que escribe la lógica sin nombrar al broker y la conecta a RabbitMQ o a Kafka.

**Al terminar este módulo podrás:**
- repartir trabajo asíncrono entre consumidores que compiten por una cola y ajustar el `prefetch` con una medición;
- diseñar una topología de RabbitMQ con exchanges `topic`, bindings, confirmaciones del publicador y mensajes devueltos;
- configurar reintentos y una DLQ con *dead-letter exchange* y evitar el bucle de reencolado infinito;
- enviar y consumir mensajes JMS con `JmsClient` y `@JmsListener`, con selectores, sesiones transaccionales y la DLQ de Artemis;
- escribir funciones de negocio con Spring Cloud Stream y ejecutarlas sin cambios con RabbitMQ y con Kafka.

**Esquema del módulo:** Tema 1 (colas, trabajo asíncrono y consumidores) → Tema 2 (RabbitMQ: exchanges, routing,
ACK y DLQ) → Tema 3 (JMS y mensajería empresarial) → Tema 4 (Spring Cloud Stream) → Proyecto 11.

**Qué necesitas saber antes:** **validación con Bean Validation** (Módulo 2, Tema 2); **pruebas con Testcontainers**
(Módulo 6, Tema 5); **eventos locales y mensajería** (Módulo 8, Tema 2); **reintentos en el núcleo de Spring
Framework 7** (Módulo 9, Tema 4); del Módulo 10, **tópico, partición, grupo de consumidores, entrega al menos una
vez y DLT** (Temas 1 y 2).

**Qué no se repite:** el modelo de Kafka (Módulo 10), la outbox y la inbox (Módulo 10, Tema 3): valen igual para
RabbitMQ y JMS. Tampoco se cubren *quorum queues*, *streams* de RabbitMQ ni clústeres de Artemis.

**Prepara el proyecto:** el laboratorio tiene dos proyectos Gradle. `sb11` reúne los Temas 1 a 3:

```text
$ curl -s https://start.spring.io/starter.zip -d type=gradle-project-kotlin -d language=java -d bootVersion=4.2.0 -d javaVersion=25 -d groupId=com.academia -d artifactId=sb11 -d packageName=com.academia.envios -d dependencies=web,validation,actuator,rabbitmq,artemis,testcontainers -o sb11.zip && unzip -q sb11.zip -d sb11 && grep -E 'implementation|springCloud' sb11/build.gradle.kts
	implementation("org.springframework.boot:spring-boot-starter-actuator")
	implementation("org.springframework.boot:spring-boot-starter-artemis")
	implementation("org.springframework.boot:spring-boot-starter-rabbitmq")
	implementation("org.springframework.boot:spring-boot-starter-validation")
	implementation("org.springframework.boot:spring-boot-starter-webmvc")
```

`flujo`, dentro de `sb11`, es la aplicación del Tema 4:

```text
$ curl -s https://start.spring.io/starter.zip -d type=gradle-project-kotlin -d language=java -d bootVersion=4.2.0 -d javaVersion=25 -d groupId=com.academia -d artifactId=flujo -d packageName=com.academia.flujo -d dependencies=web,actuator,cloud-stream,rabbitmq -o flujo.zip && unzip -q flujo.zip -d flujo && grep -E 'implementation|springCloud' flujo/build.gradle.kts
extra["springCloudVersion"] = "2026.0.0"
	implementation("org.springframework.boot:spring-boot-starter-actuator")
	implementation("org.springframework.boot:spring-boot-starter-rabbitmq")
	implementation("org.springframework.boot:spring-boot-starter-webmvc")
	implementation("org.springframework.cloud:spring-cloud-stream")
	implementation("org.springframework.cloud:spring-cloud-stream-binder-rabbit")
		mavenBom("org.springframework.cloud:spring-cloud-dependencies:${property("springCloudVersion")}")
```

Levanta los brokers con este script. Las líneas de Artemis se explican en el Tema 3: sin ellas, este equipo no podía
publicar nada.

```bash
#!/bin/bash
# servicios.sh — RabbitMQ 4.4 (con consola de administración) y ActiveMQ Artemis 2.57 para el Módulo 11
docker run -d --name sb11-rabbit \
  -p 54310:5672 -p 54311:15672 \
  -e RABBITMQ_DEFAULT_USER=envios -e RABBITMQ_DEFAULT_PASS=envios \
  rabbitmq:4.4.1-management-alpine
docker run -d --name sb11-artemis \
  -p 54312:61616 \
  -e ARTEMIS_USER=envios -e ARTEMIS_PASSWORD=envios \
  -e JAVA_ARGS_APPEND='-Dbrokerconfig.maxDiskUsage=-1
    -Dbrokerconfig.addressSettings."envios.#".redeliveryDelay=500
    -Dbrokerconfig.addressSettings."envios.#".redeliveryMultiplier=2
    -Dbrokerconfig.addressSettings."envios.#".maxDeliveryAttempts=4' \
  apache/artemis:2.57.0-alpine
# Solo para el Tema 4 (mismo código con el binder de Kafka)
docker run -d --name sb11-kafka \
  -p 54314:9092 \
  -e KAFKA_NODE_ID=1 -e KAFKA_PROCESS_ROLES=broker,controller \
  -e KAFKA_LISTENERS=PLAINTEXT://:9092,CONTROLLER://:9093 \
  -e KAFKA_ADVERTISED_LISTENERS=PLAINTEXT://localhost:54314 \
  -e KAFKA_CONTROLLER_LISTENER_NAMES=CONTROLLER \
  -e KAFKA_LISTENER_SECURITY_PROTOCOL_MAP=CONTROLLER:PLAINTEXT,PLAINTEXT:PLAINTEXT \
  -e KAFKA_CONTROLLER_QUORUM_VOTERS=1@localhost:9093 \
  -e KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR=1 \
  -e KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR=1 -e KAFKA_TRANSACTION_STATE_LOG_MIN_ISR=1 \
  apache/kafka-native:latest
```

La configuración de `sb11` queda así:

```yaml
spring:
  application:
    name: sb11-mensajeria
  rabbitmq:
    host: localhost
    port: 54310
    username: envios
    password: envios
    # confirmaciones del broker y devolución de mensajes sin ruta (Tema 2)
    publisher-confirm-type: correlated
    publisher-returns: true
    template:
      mandatory: true
    listener:
      simple:
        prefetch: 250                 # valor por defecto de Spring AMQP; el Tema 1 lo cambia a 1
        retry:
          enabled: true               # reintentos en memoria antes de rechazar (Tema 2)
          max-retries: 2              # 1 intento + 2 reintentos (en Boot 4 ya no existe max-attempts)
          initial-interval: 500ms
          multiplier: 2
  artemis:
    mode: native
    broker-url: tcp://localhost:54312
    user: envios
    password: envios
  jms:
    listener:
      session:
        transacted: true              # rollback y reentrega si el listener falla (Tema 3)
server:
  port: 8310
logging:
  level:
    root: warn
    com.academia: info
```

Compila y arranca con `./gradlew --no-daemon bootJar -x test` y `java -jar build/libs/sb11-0.0.1-SNAPSHOT.jar`.

## Aprende construyendo

### Tema 1: Colas, trabajo asíncrono y consumidores · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- encolar trabajo desde una petición HTTP y responder `202 Accepted` sin esperar a que termine;
- consumir una cola con varios consumidores que compiten y explicar cómo reparte RabbitMQ;
- medir el efecto del `prefetch` en el tiempo total de un lote desigual;
- corregir el error de conversión de un `record` sin convertidor JSON.

**Conceptos clave:** cola de mensajes, trabajo asíncrono, consumidores competidores, prefetch, RabbitTemplate, RabbitListener, MessageConverter

#### El problema
La bodega de Bogotá pide las etiquetas PDF de 12 guías al cerrar el turno. Generar una etiqueta de una página tarda
100 ms; una de diez páginas, un segundo. Si la API las genera dentro de la petición HTTP, el operario espera varios
segundos y una caída a mitad de lote pierde el trabajo. ¿Cómo respondes de inmediato, repartes el trabajo entre
varios trabajadores y evitas que uno se quede con todo lo pesado?

#### Glosario del tema

**cola de mensajes**
- **Definición técnica:** estructura del broker que guarda mensajes en orden de llegada hasta que un consumidor los recibe y confirma; un mensaje confirmado se elimina.
- **En palabras sencillas:** la fila de pedidos pendientes de un taller; cada pedido lo atiende un solo empleado y sale de la fila.
- **Dónde se rompe la comparación:** si el empleado se desmaya con el pedido en la mano, el broker lo devuelve a la fila.
- **Ejemplo:** la cola durable `etiquetas.generar`.
- **Error típico:** confundirla con un tópico de Kafka: en una cola, lo consumido desaparece y no se puede releer.

**trabajo asíncrono**
- **Definición técnica:** trabajo que se registra ahora y se ejecuta después, en otro proceso o hilo, sin que el solicitante espere el resultado.
- **En palabras sencillas:** dejas la ropa en la lavandería, te dan un recibo y vuelves luego.
- **Dónde se rompe la comparación:** la lavandería te avisa; una cola no avisa sola, tienes que diseñar cómo se informa el resultado.
- **Ejemplo:** `POST /api/etiquetas/lote` responde `202` en medio segundo y el lote termina segundos después.
- **Error típico:** responder `200 OK` con datos que todavía no existen.

**consumidores competidores**
- **Definición técnica:** varios consumidores suscritos a la misma cola; el broker entrega cada mensaje a uno solo de ellos.
- **En palabras sencillas:** tres cajeros atienden la misma fila.
- **Dónde se rompe la comparación:** RabbitMQ reparte por turnos al entregar, no cuando el cajero queda libre (salvo con `prefetch` 1).
- **Ejemplo:** `@RabbitListener(queues = "etiquetas.generar", concurrency = "3")`.
- **Error típico:** esperar que el reparto mire el tamaño del trabajo: el broker no sabe cuánto tarda cada mensaje.

**prefetch**
- **Definición técnica:** número máximo de mensajes entregados y no confirmados que el broker permite por consumidor (`basic.qos`); Spring AMQP usa 250 por defecto (`DEFAULT_PREFETCH_COUNT`).
- **En palabras sencillas:** cuántos pedidos puede tener un cajero apilados en su mostrador.
- **Dónde se rompe la comparación:** los pedidos apilados ya no están en la fila: otro cajero libre no puede tomarlos.
- **Ejemplo:** `spring.rabbitmq.listener.simple.prefetch: 1`.
- **Error típico:** dejar 250 con trabajos lentos y desiguales: un consumidor acapara mientras los otros esperan.

**RabbitTemplate**
- **Definición técnica:** clase de Spring AMQP que publica mensajes en un exchange con una clave de ruteo; `convertAndSend` convierte el objeto con un `MessageConverter`.
- **En palabras sencillas:** el buzón de Spring para dejar mensajes en RabbitMQ.
- **Dónde se rompe la comparación:** el buzón no confirma la entrega a menos que actives las confirmaciones (Tema 2).
- **Ejemplo:** `rabbit.convertAndSend("etiquetas.generar", trabajo)`.
- **Error típico:** creer que publicar en la cola es directo: siempre pasa por un exchange, aunque sea el anónimo `""`.

**RabbitListener**
- **Definición técnica:** anotación `@RabbitListener` que registra un método en un `SimpleMessageListenerContainer`; Spring crea los consumidores, convierte el cuerpo y confirma al terminar.
- **En palabras sencillas:** marcas el método y Spring le trae cada pedido de la fila.
- **Dónde se rompe la comparación:** si el método lanza una excepción, el mensaje no se descarta: vuelve a la fila (Tema 2).
- **Ejemplo:** `GeneradorEtiquetas.generar(TrabajoEtiqueta t)`.
- **Error típico:** hacer el método lento sin ajustar `prefetch` ni `concurrency`.

**MessageConverter**
- **Definición técnica:** interfaz de Spring AMQP que traduce entre objetos Java y el cuerpo (`byte[]`) más las propiedades de un mensaje AMQP.
- **En palabras sencillas:** el traductor entre tus objetos y los bytes que viajan.
- **Dónde se rompe la comparación:** el convertidor por defecto no traduce a JSON: solo acepta texto, bytes y objetos `Serializable`.
- **Ejemplo:** el bean `JacksonJsonMessageConverter` de `ColasConfig`, que usa Jackson 3.
- **Error típico:** enviar un `record` sin convertidor JSON: `SimpleMessageConverter only supports String, byte[] and Serializable payloads`.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo

En una imprenta pequeña, el cliente deja el pedido en el mostrador, recibe un número y se va. Los pedidos esperan en
una bandeja. Tres operarios toman pedidos de la bandeja; cada pedido lo imprime uno solo. Si un operario se va a
almorzar, los pedidos siguen en la bandeja para los otros.

Eso es una cola de mensajes. La API es el mostrador: recibe la orden, la deja en la cola y responde «recibido». Los
consumidores son los operarios. La cola desacopla dos ritmos: el de quien pide y el de quien trabaja.

Hay un detalle que cambia mucho el resultado. Si el jefe reparte la bandeja por turnos al empezar el día, a un
operario le pueden tocar todos los pedidos grandes. Si cada operario toma un pedido solo cuando termina el anterior,
la carga se equilibra. En RabbitMQ ese detalle se llama **prefetch**.

En el laboratorio, la misma docena de etiquetas tardó 4 278 ms con el reparto por turnos y 2 199 ms con prefetch 1.
Nada cambió en el código: solo una propiedad.

##### 2. Definición formal y vocabulario

RabbitMQ implementa AMQP 0-9-1. En ese modelo, un productor publica en un **exchange** con una **clave de ruteo**.
El exchange decide a qué **colas** copiar el mensaje. Los consumidores se suscriben a colas, no a exchanges.

Todo *virtual host* tiene un exchange anónimo (`""`) de tipo *direct*. Cada cola queda unida a él con su propio
nombre como clave. Por eso `convertAndSend("etiquetas.generar", trabajo)` llega a la cola de ese nombre sin declarar
ningún exchange.

Una cola **durable** sobrevive al reinicio del broker. Un mensaje **persistente** se escribe a disco. Spring AMQP
marca los mensajes como persistentes por defecto: `MessageProperties.DEFAULT_DELIVERY_MODE` vale `PERSISTENT`. Hacen
falta las dos cosas para no perder trabajo en un reinicio.

El consumidor recibe mensajes por *push*: el broker los envía mientras el número de mensajes sin confirmar sea menor
que el **prefetch**. Con varios **consumidores competidores**, el broker reparte por turnos entre los que tienen
espacio. Un mensaje entregado y no confirmado queda en estado *unacked*; si el consumidor muere, vuelve a la cola.

Spring AMQP agrega **`RabbitTemplate`** para publicar y **`@RabbitListener`** para consumir. Spring Boot
autoconfigura la `CachingConnectionFactory`, un `RabbitAdmin` que declara colas, exchanges y bindings definidos como
beans, y la fábrica de contenedores de escucha. Cualquier bean **`MessageConverter`** se conecta a los dos.

##### 3. Cómo funciona por dentro, paso a paso

```mermaid
sequenceDiagram
  participant API as EtiquetasController
  participant T as RabbitTemplate
  participant X as exchange ""
  participant Q as cola etiquetas.generar
  participant C1 as consumidor-1
  participant C2 as consumidor-2
  API->>T: convertAndSend("etiquetas.generar", trabajo) ×12
  T->>T: JacksonJsonMessageConverter → JSON + __TypeId__
  T->>X: basic.publish(clave="etiquetas.generar")
  X->>Q: copia a la cola del mismo nombre
  API-->>API: 202 Accepted (0,5 s)
  Q->>C1: entrega mientras unacked < prefetch
  Q->>C2: entrega mientras unacked < prefetch
  C1->>Q: basic.ack al terminar cada mensaje
```

Primero, al arrancar, `RabbitAdmin` encuentra el bean `Queue` de `ColasConfig` y declara `etiquetas.generar` como
durable. Lo hace con la primera conexión, no al crear el bean.

Segundo, el controlador llama a `convertAndSend` doce veces. `JacksonJsonMessageConverter` serializa el `record` con
Jackson 3, pone `content_type=application/json` y agrega la cabecera `__TypeId__` con el nombre de la clase:

```java
@Bean
MessageConverter convertidorJson() {
    return new JacksonJsonMessageConverter();
}
```

Tercero, el canal AMQP envía `basic.publish` al exchange `""`. El broker copia el mensaje en la cola y responde
`202` a la petición sin esperar a ningún consumidor. En el laboratorio, la respuesta tardó 0,54 s.

Cuarto, `concurrency = "3"` hace que el `SimpleMessageListenerContainer` abra tres consumidores, cada uno con su
hilo. Cada consumidor envía `basic.qos(prefetch)` y `basic.consume`. Con prefetch 250, el broker entrega por turnos
los 12 mensajes de una vez: 4 a cada uno. Con la regla «una de cada tres es pesada», las cuatro pesadas caen al mismo
consumidor.

Quinto, el contenedor llama al método con el objeto ya convertido. Si el método termina sin excepción, envía
`basic.ack` (modo `AUTO`). Con prefetch 1, el broker no entrega el siguiente mensaje a ese consumidor hasta recibir
el `ack` del anterior. Así cada consumidor toma trabajo solo cuando está libre.

##### 4. Reglas, variantes y casos límite

El prefetch alto rinde con mensajes rápidos y parejos: menos viajes de red por mensaje. El prefetch 1 rinde con
trabajos lentos o desiguales. Un punto medio (10 o 20) suele servir para mensajes de milisegundos.

`concurrency = "3"` fija tres consumidores. La forma `"3-10"` permite que el contenedor agregue consumidores hasta
10 cuando hay trabajo acumulado y los retire cuando sobra.

El orden de la cola es FIFO, pero con varios consumidores el orden de **procesamiento** no se garantiza. En el
laboratorio, `EN-4701` (primera de la fila) terminó novena. Si el orden importa, usa un solo consumidor o mira el
Módulo 10.

Un mensaje entregado y no confirmado no lo ve nadie más. Si el consumidor tarda horas, el broker lo considera vivo.
RabbitMQ 4 cierra el canal si un mensaje pasa más de `consumer_timeout` sin confirmación: 30 minutos por defecto.

La cola durable con mensajes persistentes resiste un reinicio del broker. Una cola `exclusive` o `auto-delete`
desaparece con su consumidor; sirve para respuestas temporales, no para trabajo.

Responder `202` obliga a decir dónde se consulta el resultado. Lo habitual es devolver un identificador (`lote`) y
exponer `GET /api/etiquetas/lote/{id}` o publicar un evento «lote terminado».

##### 5. Relación con lo que ya sabes y lo que viene

En el Módulo 9, Tema 1, usaste `@Async` para trabajar en segundo plano. Ese trabajo vive en la memoria de la JVM: si
la aplicación se reinicia, se pierde, y no se reparte entre instancias. La cola lo saca de la JVM y lo reparte entre
todas las instancias del servicio.

Frente a Kafka (Módulo 10), la cola no guarda historia ni ofrece orden por clave, pero reparte mejor el trabajo
desigual. Un mensaje de Kafka se lee en orden por partición, aunque el siguiente espere detrás de uno lento.

El Tema 2 deja el exchange anónimo y usa uno de tipo `topic` para decidir quién recibe cada novedad. También responde
la pregunta pendiente: qué pasa cuando el método lanza una excepción.

#### Problema resuelto 1.1
Encola un lote de 12 etiquetas desde la API, procésalas con tres consumidores y mide el tiempo total con el prefetch
por defecto y con prefetch 1.

**Razonamiento:**
1. El mensaje lleva el lote, el número, el total del lote, la guía, las páginas y la hora de creación, para medir.
2. La API usa el exchange anónimo y responde `202` con el id del lote.
3. El consumidor simula 100 ms por página y, al terminar el último mensaje del lote, registra el tiempo y las páginas por consumidor.
4. La única diferencia entre las dos corridas es `--spring.rabbitmq.listener.simple.prefetch=1`.

```java
package com.academia.envios.colas;

/** Orden de generar la etiqueta PDF de una guía. Más páginas = más trabajo. */
public record TrabajoEtiqueta(String lote, int numero, int totalLote, String guia, int paginas, long creadoEnMs) {}
```

```java
package com.academia.envios.colas;

import org.springframework.amqp.core.Queue;
import org.springframework.amqp.core.QueueBuilder;
import org.springframework.amqp.support.converter.JacksonJsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class ColasConfig {

    public static final String ETIQUETAS = "etiquetas.generar";

    /** RabbitAdmin (autoconfigurado) declara la cola al conectarse. Durable: sobrevive a un reinicio del broker. */
    @Bean
    Queue colaEtiquetas() {
        return QueueBuilder.durable(ETIQUETAS).build();
    }

    /** Spring Boot conecta este convertidor a RabbitTemplate y a los @RabbitListener. Usa Jackson 3. */
    @Bean
    MessageConverter convertidorJson() {
        return new JacksonJsonMessageConverter();
    }
}
```

```java
package com.academia.envios.colas;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import java.util.Map;
import java.util.UUID;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@Validated
public class EtiquetasController {

    private final RabbitTemplate rabbit;

    public EtiquetasController(RabbitTemplate rabbit) {
        this.rabbit = rabbit;
    }

    /**
     * Encola un lote y responde de inmediato (202). Una de cada tres etiquetas es pesada (10 páginas):
     * el patrón hace visible cómo reparte RabbitMQ entre consumidores.
     */
    @PostMapping("/api/etiquetas/lote")
    public ResponseEntity<Map<String, Object>> encolarLote(@RequestParam @Min(1) @Max(500) int cantidad) {
        String lote = UUID.randomUUID().toString().substring(0, 8);
        long ahora = System.currentTimeMillis();
        for (int i = 1; i <= cantidad; i++) {
            int paginas = (i % 3 == 1) ? 10 : 1;
            var trabajo = new TrabajoEtiqueta(lote, i, cantidad, "EN-%04d".formatted(4700 + i), paginas, ahora);
            // intercambio por defecto (""): la clave de ruteo es el nombre de la cola
            rabbit.convertAndSend(ColasConfig.ETIQUETAS, trabajo);
        }
        return ResponseEntity.accepted().body(Map.of("lote", lote, "encolados", cantidad));
    }
}
```

```java
package com.academia.envios.colas;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

/** Tres consumidores compiten por la misma cola: cada mensaje lo procesa uno solo. */
@Component
public class GeneradorEtiquetas {

    private static final Logger log = LoggerFactory.getLogger(GeneradorEtiquetas.class);
    private final Map<String, AtomicInteger> terminadosPorLote = new ConcurrentHashMap<>();
    private final Map<String, Map<String, Integer>> porHilo = new ConcurrentHashMap<>();

    @RabbitListener(queues = ColasConfig.ETIQUETAS, concurrency = "3")
    public void generar(TrabajoEtiqueta t) throws InterruptedException {
        Thread.sleep(t.paginas() * 100L);                 // simula renderizar el PDF: 100 ms por página
        String nombre = Thread.currentThread().getName();
        String hilo = "consumidor-" + nombre.substring(nombre.lastIndexOf('-') + 1);   // …Container#0-3 -> consumidor-3
        porHilo.computeIfAbsent(t.lote(), k -> new ConcurrentHashMap<>()).merge(hilo, t.paginas(), Integer::sum);
        int hechos = terminadosPorLote.computeIfAbsent(t.lote(), k -> new AtomicInteger()).incrementAndGet();
        log.info("etiqueta {} #{} ({} pág.) lista en {}", t.guia(), t.numero(), t.paginas(), hilo);
        if (hechos == t.totalLote()) {
            log.info("lote {} terminado en {} ms; páginas por hilo: {}", t.lote(),
                    System.currentTimeMillis() - t.creadoEnMs(), porHilo.get(t.lote()));
        }
    }
}
```

Corrida con prefetch 250 (el valor por defecto):

```text
$ curl -s -w ' (respuesta en %{time_total} s)\n' -X POST 'localhost:8310/api/etiquetas/lote?cantidad=12'
{"encolados":12,"lote":"76ad9bea"} (respuesta en 0.542451 s)
```

```text
02:08:50.966 INFO [ntContainer#0-2] c.a.envios.colas.GeneradorEtiquetas: etiqueta EN-4702 #2 (1 pág.) lista en consumidor-2
02:08:50.966 INFO [ntContainer#0-3] c.a.envios.colas.GeneradorEtiquetas: etiqueta EN-4703 #3 (1 pág.) lista en consumidor-3
02:08:51.072 INFO [ntContainer#0-3] c.a.envios.colas.GeneradorEtiquetas: etiqueta EN-4706 #6 (1 pág.) lista en consumidor-3
02:08:51.076 INFO [ntContainer#0-2] c.a.envios.colas.GeneradorEtiquetas: etiqueta EN-4705 #5 (1 pág.) lista en consumidor-2
02:08:51.178 INFO [ntContainer#0-3] c.a.envios.colas.GeneradorEtiquetas: etiqueta EN-4709 #9 (1 pág.) lista en consumidor-3
02:08:51.179 INFO [ntContainer#0-2] c.a.envios.colas.GeneradorEtiquetas: etiqueta EN-4708 #8 (1 pág.) lista en consumidor-2
02:08:51.280 INFO [ntContainer#0-2] c.a.envios.colas.GeneradorEtiquetas: etiqueta EN-4711 #11 (1 pág.) lista en consumidor-2
02:08:51.281 INFO [ntContainer#0-3] c.a.envios.colas.GeneradorEtiquetas: etiqueta EN-4712 #12 (1 pág.) lista en consumidor-3
02:08:51.865 INFO [ntContainer#0-1] c.a.envios.colas.GeneradorEtiquetas: etiqueta EN-4701 #1 (10 pág.) lista en consumidor-1
02:08:52.873 INFO [ntContainer#0-1] c.a.envios.colas.GeneradorEtiquetas: etiqueta EN-4704 #4 (10 pág.) lista en consumidor-1
02:08:53.877 INFO [ntContainer#0-1] c.a.envios.colas.GeneradorEtiquetas: etiqueta EN-4707 #7 (10 pág.) lista en consumidor-1
02:08:54.883 INFO [ntContainer#0-1] c.a.envios.colas.GeneradorEtiquetas: etiqueta EN-4710 #10 (10 pág.) lista en consumidor-1
02:08:54.884 INFO [ntContainer#0-1] c.a.envios.colas.GeneradorEtiquetas: lote 76ad9bea terminado en 4278 ms; páginas por hilo: {consumidor-1=40, consumidor-3=4, consumidor-2=4}
```

```text
$ curl -s -u envios:envios localhost:54311/api/queues/%2F/etiquetas.generar | jq -c '{name, durable, consumers, messages, consumer_details: [.consumer_details[].prefetch_count]}'
{"name":"etiquetas.generar","durable":true,"consumers":3,"messages":0,"consumer_details":[250,250,250]}
```

Corrida con `--spring.rabbitmq.listener.simple.prefetch=1`:

```text
$ curl -s -w ' (respuesta en %{time_total} s)\n' -X POST 'localhost:8310/api/etiquetas/lote?cantidad=12'
{"lote":"4e8848b5","encolados":12} (respuesta en 0.489346 s)
```

```text
02:09:14.007 INFO [ntContainer#0-2] c.a.envios.colas.GeneradorEtiquetas: etiqueta EN-4702 #2 (1 pág.) lista en consumidor-2
02:09:14.007 INFO [ntContainer#0-3] c.a.envios.colas.GeneradorEtiquetas: etiqueta EN-4703 #3 (1 pág.) lista en consumidor-3
02:09:14.122 INFO [ntContainer#0-3] c.a.envios.colas.GeneradorEtiquetas: etiqueta EN-4705 #5 (1 pág.) lista en consumidor-3
02:09:14.226 INFO [ntContainer#0-3] c.a.envios.colas.GeneradorEtiquetas: etiqueta EN-4706 #6 (1 pág.) lista en consumidor-3
02:09:14.328 INFO [ntContainer#0-3] c.a.envios.colas.GeneradorEtiquetas: etiqueta EN-4708 #8 (1 pág.) lista en consumidor-3
02:09:14.432 INFO [ntContainer#0-3] c.a.envios.colas.GeneradorEtiquetas: etiqueta EN-4709 #9 (1 pág.) lista en consumidor-3
02:09:14.905 INFO [ntContainer#0-1] c.a.envios.colas.GeneradorEtiquetas: etiqueta EN-4701 #1 (10 pág.) lista en consumidor-1
02:09:15.021 INFO [ntContainer#0-2] c.a.envios.colas.GeneradorEtiquetas: etiqueta EN-4704 #4 (10 pág.) lista en consumidor-2
02:09:15.128 INFO [ntContainer#0-2] c.a.envios.colas.GeneradorEtiquetas: etiqueta EN-4712 #12 (1 pág.) lista en consumidor-2
02:09:15.231 INFO [ntContainer#0-2] c.a.envios.colas.GeneradorEtiquetas: etiqueta EN-4711 #11 (1 pág.) lista en consumidor-2
02:09:15.434 INFO [ntContainer#0-3] c.a.envios.colas.GeneradorEtiquetas: etiqueta EN-4707 #7 (10 pág.) lista en consumidor-3
02:09:15.908 INFO [ntContainer#0-1] c.a.envios.colas.GeneradorEtiquetas: etiqueta EN-4710 #10 (10 pág.) lista en consumidor-1
02:09:15.908 INFO [ntContainer#0-1] c.a.envios.colas.GeneradorEtiquetas: lote 4e8848b5 terminado en 2199 ms; páginas por hilo: {consumidor-1=20, consumidor-3=15, consumidor-2=13}
```

**Explicación por partes.**
- La API respondió en 0,54 s y 0,49 s: solo publicó. El trabajo terminó segundos después.
- La consola de RabbitMQ confirma tres consumidores con prefetch 250 cada uno y la cola durable.
- Prefetch 250: el broker repartió por turnos. `consumidor-1` recibió #1, #4, #7 y #10, las cuatro pesadas (40
  páginas). Los otros terminaron en medio segundo y quedaron ociosos. Total: 4 278 ms.
- Prefetch 1: cada consumidor pidió un mensaje solo al terminar el anterior. Las pesadas se repartieron (20, 15 y 13
  páginas). Total: 2 199 ms, casi la mitad.
- `EN-4701` es la primera de la cola y terminó entre las últimas: varios consumidores no conservan el orden.

> **Error común.** Publicar un `record` sin convertidor JSON. Con el bean `convertidorJson` comentado, Spring AMQP
> usa `SimpleMessageConverter`:
>
> ```text
> $ curl -s -X POST 'localhost:8310/api/etiquetas/lote?cantidad=3'
> {"timestamp":"2026-11-26T02:39:31.406Z","status":500,"error":"Internal Server Error","path":"/api/etiquetas/lote"}
> ```
>
> ```text
> java.lang.IllegalArgumentException: SimpleMessageConverter only supports String, byte[] and Serializable payloads, received: com.academia.envios.colas.TrabajoEtiqueta
> ```
>
> No lo resuelvas implementando `Serializable`: la serialización de Java ata el mensaje a la clase exacta y es un
> riesgo de seguridad al deserializar. Declara un `JacksonJsonMessageConverter` como bean.

> **Buena práctica.** Responde `202 Accepted` con un identificador del trabajo y documenta cómo consultar su estado.
> El cliente sabe que su pedido entró, no que ya está hecho.

> **Prevenir errores.** Declara colas durables y deja los mensajes persistentes (el valor por defecto de Spring
> AMQP). Una cola no durable pierde todo el trabajo pendiente si el broker se reinicia.

> **Rendimiento.** Mide antes de elegir el prefetch. Con trabajos desiguales, prefetch 1 redujo el lote de 4 278 ms
> a 2 199 ms. Con mensajes de microsegundos, prefetch 1 obliga a un viaje de red por mensaje y es más lento.

#### Checkpoint 1.1
Con prefetch 250 y `concurrency = "3"`, encolas 9 trabajos donde #1, #4 y #7 son pesados. ¿Qué consumidor tendrá más trabajo?

Respuesta: el que reciba el primer turno. El reparto por turnos le entrega #1, #4 y #7, porque cada consumidor recibe uno de cada tres.

#### Checkpoint 1.2
¿Por qué la respuesta HTTP no dice cuánto tardó el lote?

Respuesta: porque la API solo publicó los mensajes; cuando respondió, ningún consumidor había terminado. El tiempo lo informa el consumidor del último mensaje.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Levanta RabbitMQ
Ejecuta `./servicios.sh` y abre `http://localhost:54311` con `envios`/`envios`, o consulta la API con `curl -u`.

#### Paso 2 · Encola un lote
Arranca la aplicación y ejecuta `curl -s -X POST 'localhost:8310/api/etiquetas/lote?cantidad=12'`. Busca `lote …
terminado` en el registro.

#### Paso 3 · Cambia el prefetch
Reinicia con `--spring.rabbitmq.listener.simple.prefetch=1` y repite. Compara los tiempos y las páginas por consumidor.

#### Paso 4 · Quita el convertidor
Comenta `@Bean` en `convertidorJson`, recompila y encola un lote. Lee el `500` y la causa en el registro. Restaura el bean.

#### Resumen
- Una **cola de mensajes** guarda trabajo hasta que un consumidor lo confirma; lo confirmado desaparece.
- El **trabajo asíncrono** permite responder `202` y procesar después, en otro proceso.
- Con **consumidores competidores**, cada mensaje lo recibe un solo consumidor.
- El **prefetch** limita los mensajes sin confirmar por consumidor; 250 por defecto en Spring AMQP.
- **RabbitTemplate** publica en un exchange; **RabbitListener** consume y confirma al terminar.
- Sin un **MessageConverter** JSON, un `record` provoca `SimpleMessageConverter only supports String, byte[] and Serializable payloads`.

#### Ejercicio verificable 1
Básico. En la corrida con prefetch 250, ¿cuántas páginas procesó cada consumidor y cuánto tardó el lote?

Respuesta esperada: `consumidor-1=40`, `consumidor-2=4`, `consumidor-3=4`; el lote terminó en 4 278 ms.

#### Ejercicio verificable 2
Intermedio. Con prefetch 1, ¿qué consumidor procesó `EN-4707` y qué etiqueta terminó última?

Respuesta esperada: `consumidor-3` procesó `EN-4707`; la última fue `EN-4710`, en `consumidor-1`, a las 02:09:15.908.

#### Ejercicio verificable 3
Reto. Suma las páginas de un lote de 12 con la regla del controlador. Con tres consumidores perfectamente
equilibrados y 100 ms por página, ¿cuál es el tiempo mínimo posible? Compáralo con los 2 199 ms medidos.

Respuesta esperada: 4 × 10 + 8 × 1 = 48 páginas, 4 800 ms de trabajo; repartido entre 3 da 1 600 ms como mínimo. Los
2 199 ms incluyen el arranque del lote y la imposibilidad de partir una etiqueta de un segundo.

#### En el trabajo
Las colas de trabajo están detrás de cada «procesando…» de una aplicación: generación de PDF, envío de correos,
cálculo de tarifas, conciliaciones. Los equipos ajustan `prefetch` y `concurrency` mirando dos métricas de la consola
de RabbitMQ: mensajes listos (*ready*) que crecen y mensajes sin confirmar (*unacked*) por consumidor.

</details>

### Tema 2: RabbitMQ: exchanges, routing, ACK y DLQ · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- declarar un exchange `topic`, colas y bindings como beans y predecir qué colas reciben cada clave de ruteo;
- confirmar cada publicación con *publisher confirms* y detectar mensajes sin ruta con `mandatory`;
- distinguir confirmación automática y manual (`basicAck`) en un consumidor;
- configurar reintentos y una DLQ con *dead-letter exchange* y evitar el bucle de reencolado infinito.

**Conceptos clave:** exchange, binding, clave de ruteo, publisher confirms, mensaje devuelto, ACK, dead-letter exchange, DLQ

#### El problema
Cada novedad de una guía (entregada, devuelta, en ruta) le interesa a gente distinta. La bodega andina quiere solo
las de su región; auditoría quiere todas; el equipo de devoluciones quiere las devoluciones de cualquier región. Si
el publicador conoce esas reglas, cada equipo nuevo obliga a cambiarlo. Además, ¿qué pasa si la bodega no puede
procesar una novedad, o si una región mal escrita no llega a ninguna parte?

#### Glosario del tema

**exchange**
- **Definición técnica:** entidad de AMQP 0-9-1 que recibe mensajes publicados y los copia a cero o más colas según su tipo (`direct`, `topic`, `fanout`, `headers`) y sus bindings.
- **En palabras sencillas:** la mesa de clasificación del correo: recibe sobres y los pone en los casilleros que correspondan.
- **Dónde se rompe la comparación:** el exchange no guarda nada; si ningún casillero coincide, el sobre se descarta.
- **Ejemplo:** `envios.novedades`, de tipo `topic`.
- **Error típico:** publicar en un exchange que no existe: el broker cierra el canal con `404 NOT_FOUND`.

**binding**
- **Definición técnica:** regla que une un exchange con una cola (o con otro exchange) mediante un patrón de clave.
- **En palabras sencillas:** la etiqueta del casillero que dice qué sobres le tocan.
- **Dónde se rompe la comparación:** una cola puede tener varios bindings y un mensaje que coincide con dos llega una sola vez.
- **Ejemplo:** `bodega.andina` unida con `novedad.andina.*`.
- **Error típico:** usar `*` cuando hacía falta `#`, y perder claves con más palabras.

**clave de ruteo**
- **Definición técnica:** cadena que el publicador adjunta al mensaje; en un exchange `topic` se compone de palabras separadas por puntos y se compara con los patrones, donde `*` vale una palabra y `#` cero o más.
- **En palabras sencillas:** la dirección escrita en el sobre.
- **Dónde se rompe la comparación:** los puntos separan palabras; un punto de más cambia la dirección.
- **Ejemplo:** `novedad.caribe.devuelto`.
- **Error típico:** meter un punto dentro de un dato (`eje.cafetero`) y romper todos los patrones.

**publisher confirms**
- **Definición técnica:** extensión de RabbitMQ en la que el broker responde `ack` cuando se hizo cargo del mensaje (y lo persistió si es persistente); en Spring se activa con `publisher-confirm-type: correlated`.
- **En palabras sencillas:** el acuse de recibo de la oficina de correo.
- **Dónde se rompe la comparación:** el acuse dice «lo recibí», no «lo entregué a alguien».
- **Ejemplo:** `correlacion.getFuture().get(5, TimeUnit.SECONDS)` devuelve `ack=true`.
- **Error típico:** creer que `ack=true` significa que alguna cola recibió el mensaje.

**mensaje devuelto**
- **Definición técnica:** mensaje publicado con la bandera `mandatory` que no coincidió con ninguna cola; el broker lo devuelve con `basic.return`, código 312 y texto `NO_ROUTE`.
- **En palabras sencillas:** el sobre que vuelve con el sello «dirección inexistente».
- **Dónde se rompe la comparación:** sin `mandatory`, el broker no lo devuelve: lo bota en silencio.
- **Ejemplo:** `DEVUELTO 312 NO_ROUTE: clave=novedad.eje.cafetero.entregado`.
- **Error típico:** no registrar un `ReturnsCallback` y perder novedades sin ningún rastro.

**ACK**
- **Definición técnica:** confirmación del consumidor (`basic.ack`) que autoriza al broker a borrar el mensaje; `basic.nack` o `basic.reject` lo rechazan, con o sin reencolar.
- **En palabras sencillas:** la firma de «recibido conforme».
- **Dónde se rompe la comparación:** sin firma, el mensaje sigue reservado para ese consumidor hasta que cierre su canal.
- **Ejemplo:** `canal.basicAck(etiqueta, false)` en `auditar`.
- **Error típico:** usar `ackMode = "MANUAL"` y olvidar `basicAck`: los mensajes se acumulan como *unacked*.

**dead-letter exchange**
- **Definición técnica:** exchange al que RabbitMQ reenvía los mensajes de una cola cuando se rechazan sin reencolar, expiran o desbordan la cola; se configura con el argumento `x-dead-letter-exchange`.
- **En palabras sencillas:** la ruta automática hacia la oficina de reclamos.
- **Dónde se rompe la comparación:** la decide el broker, no tu código: tu código solo rechaza.
- **Ejemplo:** `QueueBuilder.durable("bodega.andina").deadLetterExchange("envios.dlx")`.
- **Error típico:** agregar el argumento a una cola que ya existe sin él: el broker rechaza la declaración con `PRECONDITION_FAILED`.

**DLQ**
- **Definición técnica:** *dead letter queue*, cola unida al dead-letter exchange donde quedan los mensajes muertos con la cabecera `x-death`.
- **En palabras sencillas:** la bandeja de reclamos, con una nota de por qué llegó cada sobre.
- **Dónde se rompe la comparación:** la nota la escribe el broker: dice `rejected` o `expired`, no el texto de tu excepción.
- **Ejemplo:** `bodega.andina.dlq`.
- **Error típico:** no tener DLQ y dejar que el reencolado infinito consuma CPU.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo

En una central de correos, quien envía no decide en qué casillero termina su sobre. Escribe una dirección. La mesa
de clasificación compara la dirección con las etiquetas de cada casillero y deja una copia en cada uno que coincida.
Si mañana se abre un casillero nuevo, el remitente no se entera ni cambia nada.

RabbitMQ funciona igual. El publicador conoce un exchange y escribe una clave como `novedad.andina.entregado`. Los
bindings deciden: la bodega andina, auditoría y devoluciones ponen sus propias reglas.

Dos preguntas quedan. ¿Cómo sabe el remitente que el correo recibió el sobre y que había algún casillero? Con el
acuse de recibo y con la devolución de sobres sin destino. ¿Qué pasa si un casillero no puede procesar un sobre? Se
reintenta unas veces y, si sigue fallando, va a la oficina de reclamos: la DLQ.

##### 2. Definición formal y vocabulario

En AMQP 0-9-1, el productor publica en un **exchange**. Un exchange `direct` compara la **clave de ruteo** por
igualdad; uno `fanout` la ignora y copia a todas las colas unidas; uno `topic` la compara con patrones. En un
`topic`, la clave son palabras separadas por puntos; `*` reemplaza exactamente una palabra y `#` cero o más.

Un **binding** une exchange y cola con un patrón. Si el mensaje no coincide con ningún binding, el exchange lo
descarta. Con la bandera `mandatory`, el broker lo devuelve con `basic.return`: un **mensaje devuelto**, código 312
`NO_ROUTE`.

Con **publisher confirms**, el broker envía `basic.ack` al publicador cuando el mensaje quedó a su cargo. Si además
hubo devolución, el `return` llega antes que el `ack`. Spring guarda ambos en el `CorrelationData`.

Del lado del consumidor, el **ACK** autoriza al broker a borrar el mensaje. Si el consumidor lo rechaza sin reencolar
y la cola tiene `x-dead-letter-exchange`, el broker lo publica en ese **dead-letter exchange**. Le agrega la cabecera
`x-death` con cola, motivo (`rejected`), exchange, claves y cuántas veces murió. La cola unida a ese exchange es la
**DLQ**.

##### 3. Cómo funciona por dentro, paso a paso

```mermaid
flowchart LR
  P["PublicadorNovedades<br/>clave novedad.andina.entregado"] --> X{{"envios.novedades (topic)"}}
  X -- "novedad.andina.*" --> A["bodega.andina<br/>x-dead-letter-exchange=envios.dlx"]
  X -- "novedad.*.*" --> U["auditoria"]
  X -- "novedad.*.devuelto" --> D["devoluciones"]
  X -. "sin coincidencia + mandatory" .-> R["basic.return 312 NO_ROUTE"]
  A -- "rechazo sin reencolar" --> DLX{{"envios.dlx (direct)"}}
  DLX -- "bodega.andina" --> Q["bodega.andina.dlq<br/>cabecera x-death"]
```

Primero, `RabbitAdmin` declara los beans de `TopologiaNovedades`: dos exchanges, cuatro colas y cuatro bindings. La
cola `bodega.andina` se declara con dos argumentos: `x-dead-letter-exchange=envios.dlx` y
`x-dead-letter-routing-key=bodega.andina`.

Segundo, `PublicadorNovedades` publica con un `CorrelationData` y espera su futuro. La configuración
`publisher-confirm-type: correlated` y `template.mandatory: true` activan el acuse y la devolución. El
`ReturnsCallback` registra cada mensaje sin ruta:

```java
rabbit.setReturnsCallback(devuelto -> log.warn("DEVUELTO {} {}: clave={} exchange={}",
        devuelto.getReplyCode(), devuelto.getReplyText(), devuelto.getRoutingKey(), devuelto.getExchange()));
```

Tercero, el exchange `topic` compara palabra por palabra. `novedad.andina.entregado` coincide con `novedad.andina.*`
y con `novedad.*.*`. `novedad.eje.cafetero.entregado` tiene cuatro palabras: no coincide con ningún patrón de tres y
vuelve como `NO_ROUTE`.

Cuarto, el contenedor de `bodega.andina` llama al método. Si lanza una excepción, entra el interceptor de reintentos
que Spring Boot agrega con `retry.enabled: true`. Reintenta en memoria, en el mismo hilo, con espera exponencial: 500
ms y luego 1 s. Mientras tanto el mensaje sigue *unacked*.

Quinto, al agotar los reintentos actúa el recuperador por defecto de Boot, `RejectAndDontRequeueRecoverer`. Lanza
`AmqpRejectAndDontRequeueException`, y el contenedor responde `basic.reject` con `requeue=false`. El broker publica el
mensaje en `envios.dlx` con la clave `bodega.andina` y agrega `x-death`.

Sexto, `auditar` usa `ackMode = "MANUAL"`. Spring no confirma por ti: el método recibe el `Channel` y la etiqueta de
entrega y llama `basicAck`. Si no lo llamara, el mensaje quedaría *unacked* hasta cerrar el canal.

##### 4. Reglas, variantes y casos límite

Sin reintentos configurados, Spring AMQP reencola por defecto: `defaultRequeueRejected` vale `true` en
`AbstractMessageListenerContainer`. Un mensaje que siempre falla vuelve a la cola y se entrega de nuevo al instante.
En el laboratorio, una novedad con peso negativo se procesó 2 752 veces en 5 segundos.

Spring Boot 4.2 cambió el nombre de la propiedad de reintentos: es `max-retries` (reintentos después del primer
intento, 3 por defecto), no `max-attempts`. Una propiedad con nombre equivocado no da error: se ignora en silencio y
queda el valor por defecto.

Algunas excepciones nunca se reencolan. `ConditionalRejectingErrorHandler` trata como fatales los errores de
conversión del mensaje: un JSON ilegible se rechaza sin reencolar aunque no configures nada.

Los argumentos de una cola (`x-dead-letter-exchange`, `x-message-ttl`) se fijan al crearla. Si cambias los
argumentos de una cola existente, la declaración falla con `PRECONDITION_FAILED` y hay que borrar la cola o usar una
*policy* del broker.

`x-death` cuenta cuántas veces murió el mensaje en cada cola. Si reprocesas desde la DLQ y vuelve a morir, `count`
sube. Úsalo para no reprocesar para siempre.

El acuse del publicador no garantiza entrega a un consumidor. Garantiza que el broker lo tiene. Para no perder
mensajes por un `NO_ROUTE`, combina `mandatory` con un `ReturnsCallback` que alerte o guarde el mensaje.

##### 5. Relación con lo que ya sabes y lo que viene

En el Módulo 10, Tema 2, el `DefaultErrorHandler` de Kafka reintentaba y luego publicaba en una DLT. Aquí la idea es
igual, pero la DLQ la llena el broker cuando rechazas. Tu código no publica nada en la DLQ.

El reintento en memoria se parece a `@Retryable` del Módulo 9, Tema 4. Spring Boot 4.2 lo arma con la política de
reintentos del núcleo de Spring Framework 7 (`RetryPolicySettings`).

El Tema 3 hace lo mismo con JMS: allí la reentrega y la DLQ las decide Artemis con su configuración de direcciones.
El Tema 4 esconde esta topología detrás de Spring Cloud Stream, que crea exchange, cola y DLQ por ti.

#### Problema resuelto 2.1
Publica cinco novedades y comprueba a qué colas llega cada una, cuál vuelve sin ruta y cuál termina en la DLQ.

**Razonamiento:**
1. La clave es `novedad.<región>.<tipo>`; el `record` la calcula para que nadie la escriba a mano.
2. La topología vive en beans: el publicador no la conoce.
3. El publicador espera el `ack` y revisa si hubo devolución antes de responder.
4. La bodega rechaza un peso no positivo; con `max-retries: 2` hay tres intentos y luego DLQ.

```java
package com.academia.envios.enrutamiento;

/** Novedad de una guía. La región y el tipo forman la clave de ruteo: novedad.<region>.<tipo>. */
public record Novedad(String guia, String region, String tipo, String ciudad, int pesoGramos) {

    public String claveDeRuteo() {
        return "novedad." + region + "." + tipo;
    }
}
```

```java
package com.academia.envios.enrutamiento;

import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.DirectExchange;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.core.QueueBuilder;
import org.springframework.amqp.core.TopicExchange;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Exchange de tipo topic: el productor solo conoce «envios.novedades» y la clave de ruteo.
 * Qué colas reciben cada novedad lo deciden los bindings, no el productor.
 */
@Configuration
public class TopologiaNovedades {

    public static final String EXCHANGE = "envios.novedades";
    public static final String DLX = "envios.dlx";

    @Bean
    TopicExchange novedades() {
        return new TopicExchange(EXCHANGE);
    }

    @Bean
    DirectExchange cartasMuertas() {
        return new DirectExchange(DLX);
    }

    /** Si un mensaje se rechaza sin reencolar, RabbitMQ lo reenvía al DLX con la clave «bodega.andina». */
    @Bean
    Queue bodegaAndina() {
        return QueueBuilder.durable("bodega.andina")
                .deadLetterExchange(DLX)
                .deadLetterRoutingKey("bodega.andina")
                .build();
    }

    @Bean
    Queue bodegaAndinaDlq() {
        return QueueBuilder.durable("bodega.andina.dlq").build();
    }

    @Bean
    Queue auditoria() {
        return QueueBuilder.durable("auditoria").build();
    }

    @Bean
    Queue devoluciones() {
        return QueueBuilder.durable("devoluciones").build();
    }

    @Bean
    Binding andinaRecibeSuRegion() {                 // * = exactamente una palabra
        return BindingBuilder.bind(bodegaAndina()).to(novedades()).with("novedad.andina.*");
    }

    @Bean
    Binding auditoriaRecibeTodo() {                  // dos palabras exactas después de «novedad»
        return BindingBuilder.bind(auditoria()).to(novedades()).with("novedad.*.*");
    }

    @Bean
    Binding devolucionesDeCualquierRegion() {
        return BindingBuilder.bind(devoluciones()).to(novedades()).with("novedad.*.devuelto");
    }

    @Bean
    Binding dlqAndina() {
        return BindingBuilder.bind(bodegaAndinaDlq()).to(cartasMuertas()).with("bodega.andina");
    }
}
```

```java
package com.academia.envios.enrutamiento;

import java.util.concurrent.TimeUnit;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.connection.CorrelationData;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

/** Publica con confirmación del broker (ack) y con «mandatory»: si ninguna cola recibe, el broker lo devuelve. */
@Component
public class PublicadorNovedades {

    private static final Logger log = LoggerFactory.getLogger(PublicadorNovedades.class);
    private final RabbitTemplate rabbit;

    public PublicadorNovedades(RabbitTemplate rabbit) {
        this.rabbit = rabbit;
        // se llama cuando el exchange no encontró ninguna cola para la clave de ruteo
        rabbit.setReturnsCallback(devuelto -> log.warn("DEVUELTO {} {}: clave={} exchange={}",
                devuelto.getReplyCode(), devuelto.getReplyText(), devuelto.getRoutingKey(), devuelto.getExchange()));
    }

    public boolean publicar(Novedad novedad) throws Exception {
        var correlacion = new CorrelationData(novedad.guia());
        rabbit.convertAndSend(TopologiaNovedades.EXCHANGE, novedad.claveDeRuteo(), novedad, correlacion);
        var confirmacion = correlacion.getFuture().get(5, TimeUnit.SECONDS);   // ack del broker
        log.info("publicada {} con clave {} -> ack={} devuelta={}", novedad.guia(), novedad.claveDeRuteo(),
                confirmacion.ack(), correlacion.getReturned() != null);
        return confirmacion.ack() && correlacion.getReturned() == null;
    }
}
```

```java
package com.academia.envios.enrutamiento;

import com.rabbitmq.client.Channel;
import java.util.List;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.amqp.support.AmqpHeaders;
import org.springframework.messaging.handler.annotation.Header;
import org.springframework.stereotype.Component;

@Component
public class ConsumidoresNovedades {

    private static final Logger log = LoggerFactory.getLogger(ConsumidoresNovedades.class);

    /** Bodega andina: un peso no positivo es un dato imposible. Con reintentos de Boot: 3 intentos y luego DLQ. */
    @RabbitListener(queues = "bodega.andina")
    public void bodegaAndina(Novedad n) {
        if (n.pesoGramos() <= 0) {
            log.warn("bodega.andina rechaza {}: peso {}", n.guia(), n.pesoGramos());
            throw new IllegalArgumentException("peso imposible para " + n.guia());
        }
        log.info("bodega.andina prepara {} ({}) para {}", n.guia(), n.tipo(), n.ciudad());
    }

    /** Auditoría confirma a mano: el mensaje sale de la cola solo después de basicAck. */
    @RabbitListener(queues = "auditoria", ackMode = "MANUAL")
    public void auditar(Novedad n, Channel canal, @Header(AmqpHeaders.DELIVERY_TAG) long etiqueta) throws Exception {
        log.info("auditoria registra {} {} {}", n.guia(), n.region(), n.tipo());
        canal.basicAck(etiqueta, false);
    }

    @RabbitListener(queues = "devoluciones")
    public void devolucion(Novedad n) {
        log.info("devoluciones agenda recogida de {} en {}", n.guia(), n.ciudad());
    }

    /** La DLQ trae la cabecera x-death que escribe RabbitMQ: de qué cola vino, por qué y cuántas veces. */
    @RabbitListener(queues = "bodega.andina.dlq")
    public void revisarDlq(Novedad n, @Header(name = "x-death", required = false) List<Map<String, Object>> muertes) {
        var m = muertes.getFirst();
        log.error("DLQ: {} viene de {} motivo={} veces={}", n.guia(), m.get("queue"), m.get("reason"), m.get("count"));
    }
}
```

```java
package com.academia.envios.enrutamiento;

import java.util.Map;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class NovedadesController {

    private final PublicadorNovedades publicador;

    public NovedadesController(PublicadorNovedades publicador) {
        this.publicador = publicador;
    }

    @PostMapping("/api/novedades")
    public Map<String, Object> publicar(@RequestBody Novedad novedad) throws Exception {
        boolean entregada = publicador.publicar(novedad);
        return Map.of("guia", novedad.guia(), "clave", novedad.claveDeRuteo(), "enrutada", entregada);
    }
}
```

```bash
#!/bin/bash
# novedad.sh GUIA REGION TIPO CIUDAD PESO_GRAMOS — publica una novedad en el exchange topic
curl -s -X POST localhost:8310/api/novedades -H 'Content-Type: application/json' \
     -d "{\"guia\":\"$1\",\"region\":\"$2\",\"tipo\":\"$3\",\"ciudad\":\"$4\",\"pesoGramos\":$5}"; echo
```

```text
$ ./novedad.sh EN-4801 andina entregado Bogotá 1200 && ./novedad.sh EN-4802 caribe devuelto Cartagena 800 && ./novedad.sh EN-4803 pacifica en_ruta Cali 500 && ./novedad.sh EN-4804 andina entregado Tunja 0 && ./novedad.sh EN-4805 eje.cafetero entregado Pereira 900
{"clave":"novedad.andina.entregado","guia":"EN-4801","enrutada":true}
{"clave":"novedad.caribe.devuelto","guia":"EN-4802","enrutada":true}
{"clave":"novedad.pacifica.en_ruta","guia":"EN-4803","enrutada":true}
{"clave":"novedad.andina.entregado","guia":"EN-4804","enrutada":true}
{"clave":"novedad.eje.cafetero.entregado","guia":"EN-4805","enrutada":false}
```

```text
02:09:43.687 INFO [nio-8310-exec-2] c.a.e.enrutamiento.PublicadorNovedades: publicada EN-4801 con clave novedad.andina.entregado -> ack=true devuelta=false
02:09:43.707 INFO [ntContainer#1-1] c.a.e.e.ConsumidoresNovedades: bodega.andina prepara EN-4801 (entregado) para Bogotá
02:09:43.712 INFO [ntContainer#2-1] c.a.e.e.ConsumidoresNovedades: auditoria registra EN-4801 andina entregado
02:09:43.753 INFO [ntContainer#2-1] c.a.e.e.ConsumidoresNovedades: auditoria registra EN-4802 caribe devuelto
02:09:43.755 INFO [nio-8310-exec-1] c.a.e.enrutamiento.PublicadorNovedades: publicada EN-4802 con clave novedad.caribe.devuelto -> ack=true devuelta=false
02:09:43.756 INFO [ntContainer#3-1] c.a.e.e.ConsumidoresNovedades: devoluciones agenda recogida de EN-4802 en Cartagena
02:09:43.779 INFO [ntContainer#2-1] c.a.e.e.ConsumidoresNovedades: auditoria registra EN-4803 pacifica en_ruta
02:09:43.781 INFO [nio-8310-exec-3] c.a.e.enrutamiento.PublicadorNovedades: publicada EN-4803 con clave novedad.pacifica.en_ruta -> ack=true devuelta=false
02:09:43.800 INFO [ntContainer#2-1] c.a.e.e.ConsumidoresNovedades: auditoria registra EN-4804 andina entregado
02:09:43.802 INFO [nio-8310-exec-5] c.a.e.enrutamiento.PublicadorNovedades: publicada EN-4804 con clave novedad.andina.entregado -> ack=true devuelta=false
02:09:43.805 WARN [ntContainer#1-1] c.a.e.e.ConsumidoresNovedades: bodega.andina rechaza EN-4804: peso 0
02:09:43.826 WARN [nectionFactory1] c.a.e.enrutamiento.PublicadorNovedades: DEVUELTO 312 NO_ROUTE: clave=novedad.eje.cafetero.entregado exchange=envios.novedades
02:09:43.826 INFO [nio-8310-exec-9] c.a.e.enrutamiento.PublicadorNovedades: publicada EN-4805 con clave novedad.eje.cafetero.entregado -> ack=true devuelta=true
02:09:44.314 WARN [ntContainer#1-1] c.a.e.e.ConsumidoresNovedades: bodega.andina rechaza EN-4804: peso 0
02:09:45.319 WARN [ntContainer#1-1] c.a.e.e.ConsumidoresNovedades: bodega.andina rechaza EN-4804: peso 0
02:09:45.324 WARN [ntContainer#1-1] o.s.a.r.r.RejectAndDontRequeueRecoverer: Retries exhausted for message (…)
02:09:45.341 ERROR [ntContainer#4-1] c.a.e.e.ConsumidoresNovedades: DLQ: EN-4804 viene de bodega.andina motivo=rejected veces=1
```

```text
$ curl -s -u envios:envios localhost:54311/api/queues/%2F | jq -r '.[] | select(.name|test("bodega|auditoria|devoluciones")) | "\(.name) mensajes=\(.messages) consumidores=\(.consumers)"'
auditoria mensajes=0 consumidores=1
bodega.andina mensajes=0 consumidores=1
bodega.andina.dlq mensajes=0 consumidores=1
devoluciones mensajes=0 consumidores=1
```

**Explicación por partes.**
- `EN-4801` (`novedad.andina.entregado`) llegó a `bodega.andina` y a `auditoria`: coincide con dos patrones.
- `EN-4802` (`…caribe.devuelto`) llegó a `auditoria` y a `devoluciones`. `EN-4803` solo a `auditoria`.
- `EN-4805` tiene cuatro palabras por el punto de `eje.cafetero`. El broker respondió `ack=true` y además lo devolvió
  con `312 NO_ROUTE`. La API respondió `"enrutada":false`.
- `EN-4804` falló a las 43.805, 44.314 y 45.319: tres intentos, con 0,5 s y 1 s de espera. Luego
  `RejectAndDontRequeueRecoverer` lo rechazó y la DLQ lo recibió con `motivo=rejected veces=1`.
- Al final todas las colas están vacías: cada mensaje se confirmó o se movió a la DLQ.

La prueba `MensajeriaIT` repite el enrutamiento y la DLQ contra un RabbitMQ de Testcontainers:

```java
package com.academia.envios;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.Mockito.timeout;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;

import com.academia.envios.enrutamiento.ConsumidoresNovedades;
import com.academia.envios.enrutamiento.Novedad;
import com.academia.envios.enrutamiento.PublicadorNovedades;
import com.academia.envios.jms.ConsumidoresDespacho;
import com.academia.envios.jms.Despacho;
import com.academia.envios.jms.JmsConfig;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.jms.core.JmsClient;
import org.springframework.test.context.bean.override.mockito.MockitoSpyBean;

/** RabbitMQ y Artemis reales (Testcontainers). Los espías de Mockito cuentan las llamadas a los listeners. */
@SpringBootTest(properties = "server.port=0")
@Import(TestcontainersConfiguration.class)
class MensajeriaIT {

    @Autowired PublicadorNovedades publicador;
    @Autowired JmsClient jms;
    @MockitoSpyBean ConsumidoresNovedades novedades;
    @MockitoSpyBean ConsumidoresDespacho despachos;

    @Test
    void rabbitEnrutaPorPatronYDevuelveLoQueNoTieneRuta() throws Exception {
        assertThat(publicador.publicar(new Novedad("EN-4802", "caribe", "devuelto", "Cartagena", 800))).isTrue();
        assertThat(publicador.publicar(new Novedad("EN-4805", "eje.cafetero", "entregado", "Pereira", 900))).isFalse();
        verify(novedades, timeout(5_000)).devolucion(argThat(n -> n.guia().equals("EN-4802")));
    }

    @Test
    void rabbitMandaALaDlqTrasTresIntentos() throws Exception {
        publicador.publicar(new Novedad("EN-4804", "andina", "entregado", "Tunja", 0));
        verify(novedades, timeout(10_000)).revisarDlq(argThat(n -> n.guia().equals("EN-4804")), any());
        verify(novedades, times(3)).bodegaAndina(argThat(n -> n.guia().equals("EN-4804")));
    }

    @Test
    void artemisReentregaYLuegoMandaALaDlq() {
        jms.destination(JmsConfig.DESPACHOS)
                .send(new Despacho("EN-4904", "Puerto Carreño", "LANCHA-4"), Map.of("prioridad", "NORMAL"));
        verify(despachos, timeout(15_000)).cartaMuerta(argThat(d -> d.guia().equals("EN-4904")), anyString(), anyInt());
        verify(despachos, times(4)).normal(argThat(d -> d.guia().equals("EN-4904")), anyInt());
    }
}
```

> **Error común.** No configurar reintentos ni DLQ. Con `--spring.rabbitmq.listener.simple.retry.enabled=false`, una
> novedad con peso -5 entra en un bucle de reencolado:
>
> ```text
> 21:42:51.930 WARN [ntContainer#1-1] c.a.e.e.ConsumidoresNovedades: bodega.andina rechaza EN-4806: peso -5
> 21:42:51.931 WARN [ntContainer#1-1] o.s.a.l.ConditionalRejectingErrorHandler: Execution of Rabbit message listener failed.
> 21:42:51.957 WARN [ntContainer#1-1] c.a.e.e.ConsumidoresNovedades: bodega.andina rechaza EN-4806: peso -5
> 21:42:51.958 WARN [ntContainer#1-1] o.s.a.l.ConditionalRejectingErrorHandler: Execution of Rabbit message listener failed.
> (… 2752 líneas «rechaza EN-4806» en 5 segundos)
> ```
>
> El mensaje nunca sale de la cola y el consumidor no procesa nada más. La solución es la de este tema: reintentos
> con límite y un rechazo sin reencolar que lo mande a la DLQ.

> **Error común.** Escribir `max-attempts: 3`, el nombre de versiones anteriores de Spring Boot. En Boot 4.2 la
> propiedad no existe y se ignora; queda `max-retries` en 3, es decir, cuatro intentos:
>
> ```text
> 21:42:03.004 WARN [ntContainer#1-1] c.a.e.e.ConsumidoresNovedades: bodega.andina rechaza EN-4804: peso 0
> 21:42:03.511 WARN [ntContainer#1-1] c.a.e.e.ConsumidoresNovedades: bodega.andina rechaza EN-4804: peso 0
> 21:42:04.516 WARN [ntContainer#1-1] c.a.e.e.ConsumidoresNovedades: bodega.andina rechaza EN-4804: peso 0
> 21:42:06.518 WARN [ntContainer#1-1] c.a.e.e.ConsumidoresNovedades: bodega.andina rechaza EN-4804: peso 0
> 21:42:06.521 WARN [ntContainer#1-1] o.s.a.r.r.RejectAndDontRequeueRecoverer: Retries exhausted for message (Body:'[B@6b94c7ef(byte[87])' MessageProperties [head
> 21:42:06.531 ERROR [ntContainer#4-1] c.a.e.e.ConsumidoresNovedades: DLQ: EN-4804 viene de bodega.andina motivo=rejected veces=1
> ```
>
> Cuatro líneas `rechaza` en lugar de tres. Usa `max-retries: 2` para tres intentos, o agrega la dependencia
> `spring-boot-properties-migrator` durante una migración para que avise de las propiedades renombradas.

> **Buena práctica.** Normaliza los datos que entran en una clave de ruteo. Una región `eje.cafetero` debería ser
> `eje_cafetero` antes de publicar. Valida la palabra con una expresión como `[a-z_]+`.

> **Prevenir errores.** Activa siempre `publisher-confirm-type: correlated`, `publisher-returns: true` y
> `template.mandatory: true`. Sin ellas, la novedad de `eje.cafetero` habría desaparecido sin ningún registro.

> **Ingeniería de software.** Declarar la topología en beans la versiona con el código. Si varios servicios
> comparten exchanges, define quién es el dueño de cada uno: el que publica declara el exchange; el que consume
> declara su cola y su binding.

#### Checkpoint 2.1
¿A qué colas llega una novedad con clave `novedad.andina.devuelto`?

Respuesta: a las tres: `bodega.andina` (`novedad.andina.*`), `auditoria` (`novedad.*.*`) y `devoluciones` (`novedad.*.devuelto`).

#### Checkpoint 2.2
Si el broker respondió `ack=true` para `EN-4805`, ¿por qué la API dice `"enrutada":false`?

Respuesta: el `ack` solo dice que el broker recibió el mensaje. La devolución `312 NO_ROUTE` dice que ninguna cola lo aceptó.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Declara la topología
Crea `TopologiaNovedades` y arranca. Revisa los bindings con
`curl -s -u envios:envios localhost:54311/api/bindings/%2F | jq -r '.[] | "\(.source) \(.routing_key) \(.destination)"'`.

#### Paso 2 · Publica las cinco novedades
Ejecuta `./novedad.sh` con las cinco novedades del problema resuelto y lee el registro.

#### Paso 3 · Provoca el bucle
Reinicia con `--spring.rabbitmq.listener.simple.retry.enabled=false` y publica una novedad andina con peso `-5`.
Detén la aplicación a los 5 segundos y cuenta las líneas `rechaza`.

#### Paso 4 · Ejecuta las pruebas
Ejecuta `./gradlew --no-daemon test`. La prueba de la DLQ exige exactamente tres llamadas a `bodegaAndina`.

#### Resumen
- Un **exchange** `topic` copia cada mensaje a las colas cuyo **binding** coincide con la **clave de ruteo**; `*` es una palabra y `#` cero o más.
- **Publisher confirms** dice que el broker recibió el mensaje; un **mensaje devuelto** (`312 NO_ROUTE`) dice que ninguna cola lo aceptó.
- El **ACK** del consumidor borra el mensaje; en modo manual lo envías tú con `basicAck`.
- Sin reintentos, Spring AMQP reencola por defecto y un mensaje roto entra en bucle.
- Un **dead-letter exchange** recibe lo rechazado sin reencolar y lo lleva a la **DLQ** con la cabecera `x-death`.
- En Spring Boot 4.2 la propiedad es `max-retries`; `max-attempts` se ignora en silencio.

#### Ejercicio verificable 1
Básico. ¿Qué colas recibieron `EN-4802` y cuál no?

Respuesta esperada: `auditoria` y `devoluciones` la recibieron; `bodega.andina` no, porque `caribe` no coincide con `novedad.andina.*`.

#### Ejercicio verificable 2
Intermedio. Con `max-retries: 2`, `initial-interval: 500ms` y `multiplier: 2`, ¿cuánto tiempo pasa entre el primer
intento de `EN-4804` y su rechazo final?

Respuesta esperada: unos 1,5 s (0,5 + 1). En la corrida: primer intento a las 02:09:43.805 y rechazo a las 02:09:45.324.

#### Ejercicio verificable 3
Reto. Cambia el binding de auditoría a `novedad.#` y publica `EN-4805` con `eje.cafetero`. ¿Qué responde la API?

Respuesta esperada: `"enrutada":true`. `#` acepta las tres palabras `eje.cafetero.entregado`, así que auditoría la
recibe y no hay devolución. Se comprobó con la API de administración (`POST /api/exchanges/%2F/envios.novedades/publish`):
`{"routed":false}` antes del binding y `{"routed":true}` después.

#### En el trabajo
En logística, la topología de RabbitMQ suele tener un exchange `topic` por dominio (`envios.novedades`,
`pagos.eventos`) y una cola por consumidor con su DLQ. El equipo de operación vigila el tamaño de cada DLQ y tiene un
procedimiento para mover mensajes de vuelta (*shovel*) cuando el problema se corrige.

</details>

### Tema 3: JMS y mensajería empresarial · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- enviar mensajes JMS con `JmsClient` de Spring Framework 7 y consumirlos con `@JmsListener`;
- filtrar mensajes en el broker con un selector JMS sobre propiedades;
- usar sesiones transaccionales para que un fallo provoque *rollback* y reentrega;
- configurar en Artemis la espera entre reentregas, el máximo de intentos y la DLQ, y diagnosticar un productor bloqueado.

**Conceptos clave:** JMS, ActiveMQ Artemis, JmsClient, JmsListener, selector JMS, sesión transaccional, reentrega, DLQ de Artemis

#### El problema
El área de despachos integra sistemas de varias décadas: el planificador de rutas y la torre de control hablan JMS.
Los despachos urgentes deben atenderse aparte de los normales. Si el GPS de una avioneta a Inírida no responde, el
despacho debe reintentarse sin perderse; si la ruta a Puerto Carreño está cerrada, no puede bloquear la cola. ¿Cómo
lo haces con la API estándar de Java para mensajería?

#### Glosario del tema

**JMS**
- **Definición técnica:** *Jakarta Messaging* (antes Java Message Service), especificación de Jakarta EE (paquete `jakarta.jms`, versión 3.1) que define una API común para colas (punto a punto) y tópicos (publicación y suscripción).
- **En palabras sencillas:** un enchufe estándar: cualquier broker que lo cumpla sirve con el mismo código Java.
- **Dónde se rompe la comparación:** el enchufe cubre la API; la configuración de reentregas, DLQ y límites es de cada broker.
- **Ejemplo:** `jakarta.jms-api` 3.1.0 en el classpath de `sb11`.
- **Error típico:** mezclar `javax.jms` y `jakarta.jms`: Spring Boot 4 solo funciona con `jakarta.jms`.

**ActiveMQ Artemis**
- **Definición técnica:** broker de mensajería de Apache que implementa JMS y protocolos como AMQP 1.0, MQTT y STOMP, con un diario (*journal*) en disco.
- **En palabras sencillas:** la central de correo que entiende JMS.
- **Dónde se rompe la comparación:** vigila el disco de la máquina; si se llena, deja de aceptar cartas.
- **Ejemplo:** `apache/artemis:2.57.0-alpine` en el puerto 54312.
- **Error típico:** ignorar el aviso `AMQ222210` de disco lleno y ver productores bloqueados.

**JmsClient**
- **Definición técnica:** API fluida de `spring-jms` 7 (`org.springframework.jms.core.JmsClient`) sobre `JmsTemplate`; Spring Boot 4.2 la autoconfigura y le pasa el `MessageConverter` del contexto.
- **En palabras sencillas:** una forma corta y legible de decir «manda esto a esta cola, con esta prioridad».
- **Dónde se rompe la comparación:** no reemplaza a `@JmsListener` para consumir de forma continua.
- **Ejemplo:** `jms.destination("envios.despachos").withPriority(9).send(despacho, Map.of("prioridad", "ALTA"))`.
- **Error típico:** esperar que lance `JmsException`: sus operaciones lanzan `MessagingException` de `spring-messaging`.

**JmsListener**
- **Definición técnica:** anotación `@JmsListener` que registra un método en un `DefaultMessageListenerContainer`, con destino, selector y concurrencia.
- **En palabras sencillas:** marcas el método y Spring le trae cada mensaje JMS.
- **Dónde se rompe la comparación:** dos listeners sobre la misma cola compiten por los mensajes; no reciben copias.
- **Ejemplo:** `@JmsListener(destination = "envios.despachos", selector = "prioridad = 'ALTA'")`.
- **Error típico:** escuchar un tópico con la fábrica de colas por defecto: el listener no recibe nada.

**selector JMS**
- **Definición técnica:** expresión con sintaxis de SQL-92 sobre cabeceras y propiedades del mensaje; el broker solo entrega al consumidor los mensajes que la cumplen.
- **En palabras sencillas:** un filtro que el correo aplica antes de entregarte la carta.
- **Dónde se rompe la comparación:** filtra por propiedades, nunca por el contenido del cuerpo.
- **Ejemplo:** `prioridad = 'NORMAL'`.
- **Error típico:** dejar mensajes que ningún selector acepta: se quedan en la cola para siempre.

**sesión transaccional**
- **Definición técnica:** sesión JMS en la que recibir y enviar forman una unidad; `commit` confirma y `rollback` devuelve el mensaje recibido al broker para reentregarlo.
- **En palabras sencillas:** firmas el recibido solo si todo salió bien; si no, devuelves la carta sin abrir.
- **Dónde se rompe la comparación:** la transacción JMS no incluye tu base de datos.
- **Ejemplo:** `spring.jms.listener.session.transacted: true`.
- **Error típico:** atrapar la excepción dentro del listener: la sesión hace `commit` y el mensaje se pierde.

**reentrega**
- **Definición técnica:** nueva entrega de un mensaje después de un *rollback*; JMS cuenta los intentos en la propiedad `JMSXDeliveryCount`.
- **En palabras sencillas:** el cartero vuelve a pasar con la misma carta.
- **Dónde se rompe la comparación:** cuándo vuelve y cuántas veces lo decide el broker, no tu código.
- **Ejemplo:** `normal EN-4903 a Inírida en AVIONETA-2 (entrega 3)`.
- **Error típico:** dejar la espera en 0: diez reentregas en 80 milisegundos no le dan tiempo al GPS.

**DLQ de Artemis**
- **Definición técnica:** dirección `DLQ` a la que Artemis mueve un mensaje que superó `max-delivery-attempts` (10 por defecto), con la propiedad `_AMQ_ORIG_ADDRESS`.
- **En palabras sencillas:** la bandeja de cartas imposibles del broker.
- **Dónde se rompe la comparación:** es una sola para todo el broker, salvo que configures otra por dirección.
- **Ejemplo:** `DLQ de Artemis: EN-4904 a Puerto Carreño venía de envios.despachos`.
- **Error típico:** no escuchar `DLQ` y descubrir meses después miles de despachos perdidos.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo

Muchas empresas tienen sistemas escritos en distintas épocas que deben hablarse. Durante años, la forma estándar de
hacerlo en Java fue JMS: una interfaz común que todos los brokers empresariales cumplen. Si tu código usa JMS, el
broker se puede cambiar sin reescribir el envío y la recepción.

Piensa en la torre de control de una transportadora. Recibe órdenes de despacho; las urgentes van a una mesa y las
normales a otra. Si un piloto no confirma, la orden vuelve a la bandeja y se intenta más tarde. Si después de varios
intentos sigue sin salir, va a la carpeta de casos imposibles.

JMS y Artemis te dan esas piezas. El selector separa urgentes de normales. La sesión transaccional devuelve la orden
si algo falla. Artemis decide cuándo reentregar y cuántas veces, y al final la mueve a la DLQ.

##### 2. Definición formal y vocabulario

**JMS** define dos modelos. En punto a punto, un mensaje va a una **cola** y lo recibe un solo consumidor. En
publicación y suscripción, va a un **tópico** y lo recibe cada suscriptor. Un mensaje tiene cabeceras (`JMSPriority`,
`JMSMessageID`), propiedades definidas por la aplicación y un cuerpo (`TextMessage`, `BytesMessage`, `MapMessage`).

**ActiveMQ Artemis** implementa JMS sobre su modelo propio de **direcciones** y colas. Una cola JMS es una dirección
*anycast*. Cada dirección tiene *address settings*: espera de reentrega, multiplicador, máximo de intentos, dirección
de cartas muertas. La configuración por defecto envía a `DLQ` después de 10 intentos sin espera.

En Spring, **`JmsClient`** (nuevo en Spring Framework 7.0) y `JmsTemplate` envían. **`@JmsListener`** consume con un
`DefaultMessageListenerContainer`, que hace la recepción en un bucle con sus propios hilos. Spring Boot 4.2
autoconfigura la fábrica de conexiones de Artemis con `spring.artemis.*` y la fábrica de contenedores con
`spring.jms.listener.*`.

Un **selector JMS** se evalúa en el broker. Una **sesión transaccional** agrupa la recepción: si el listener lanza
una excepción, el contenedor hace `rollback` y el broker programa una **reentrega**. `JMSXDeliveryCount` empieza en 1.

##### 3. Cómo funciona por dentro, paso a paso

```mermaid
sequenceDiagram
  participant API as DespachosController
  participant J as JmsClient
  participant A as Artemis (envios.despachos)
  participant N as listener «NORMAL»
  participant D as dirección DLQ
  API->>J: send(despacho, {prioridad: NORMAL})
  J->>A: TextMessage JSON + propiedades prioridad, _tipo
  A->>N: entrega 1 (selector prioridad = 'NORMAL')
  N-->>A: excepción → rollback
  A->>A: espera redeliveryDelay (500 ms, ×2…)
  A->>N: entrega 2, 3, 4
  N-->>A: rollback
  A->>D: supera maxDeliveryAttempts=4 → mueve con _AMQ_ORIG_ADDRESS
```

Primero, Spring Boot crea la `ActiveMQConnectionFactory` con `tcp://localhost:54312` y la envuelve en una
`CachingConnectionFactory`. Con esa fábrica crea `JmsTemplate` y `JmsClient`. El bean `JacksonJsonMessageConverter`
de `JmsConfig` se conecta a los dos y a la fábrica de listeners.

Segundo, el controlador envía con `JmsClient`. El convertidor produce un `TextMessage` con el JSON y la propiedad
`_tipo`. El mapa de cabeceras se convierte en propiedades JMS: `prioridad` queda disponible para los selectores.

```java
jms.destination(JmsConfig.DESPACHOS)
        .withPriority("ALTA".equals(p.prioridad()) ? 9 : 4)
        .send(new Despacho(p.guia(), p.ciudad(), p.vehiculo()), Map.of("prioridad", p.prioridad()));
```

Tercero, cada `@JmsListener` abre un consumidor con su selector. Artemis evalúa el selector y entrega a cada
consumidor solo lo que cumple. Los dos consumidores comparten la cola pero no compiten por los mismos mensajes.

Cuarto, `spring.jms.listener.session.transacted: true` hace que el contenedor use una sesión transaccional. Si el
método termina, hace `commit`. Si lanza una excepción, hace `rollback` y registra `Execution of JMS message listener
failed`.

Quinto, Artemis aplica los *address settings* de `envios.#`: espera 500 ms, luego 1 s y luego 2 s. Mientras espera,
otros mensajes de la cola pueden pasar delante. Al cuarto fallo mueve el mensaje a `DLQ` y le pone
`_AMQ_ORIG_ADDRESS=envios.despachos`. Allí lo lee el listener `cartaMuerta`, con `JMSXDeliveryCount` de nuevo en 1.

##### 4. Reglas, variantes y casos límite

Artemis protege su disco. Si el uso supera `max-disk-usage` (90 % por defecto), bloquea a los productores. El
cliente JMS no recibe un error: se queda esperando. En este equipo el disco estaba al 98,6 % y una petición HTTP
quedó colgada cinco minutos. La imagen admite propiedades del broker con `-Dbrokerconfig.<propiedad>` en
`JAVA_ARGS_APPEND`; `servicios.sh` desactiva el chequeo solo para el laboratorio.

La reentrega con espera rompe el orden: mientras `EN-4903` esperaba su tercer intento, `EN-4904` pasó delante. Si el
orden importa, usa espera 0 y pocos intentos, o resuelve el orden en el consumidor.

Un selector se evalúa con propiedades, no con el cuerpo JSON. Si nadie tiene un selector que acepte un mensaje, el
mensaje se queda en la cola. La API valida `prioridad` con `@Pattern(regexp = "ALTA|NORMAL")` para que eso no pase.

Para tópicos, la fábrica de listeners necesita `pubSubDomain=true` (`spring.jms.pub-sub-domain`). Una suscripción
durable conserva los mensajes mientras el suscriptor está desconectado; una normal no.

Sin transacción, el modo por defecto es `AUTO_ACKNOWLEDGE`. En `DefaultMessageListenerContainer` confirma **antes** de
ejecutar tu método, según su Javadoc en `spring-jms` 7.1: una excepción no provoca reentrega. Para reentregar ante
fallos, usa sesión transaccional o `CLIENT_ACKNOWLEDGE`.

JMS no define la DLQ ni la espera de reentrega: son de Artemis. En otro broker JMS los nombres y valores cambian,
aunque tu código Java no.

##### 5. Relación con lo que ya sabes y lo que viene

El selector se parece al binding del Tema 2, pero trabaja al revés. En RabbitMQ, el exchange decide a qué cola va
cada mensaje. En JMS, el mensaje va a una cola y cada consumidor dice qué mensajes de esa cola quiere.

La sesión transaccional cumple el papel del reintento del Tema 2, pero la espera la aplica el broker. Tu proceso no
bloquea un hilo durmiendo entre intentos.

JMS sigue vivo en banca, aseguradoras y logística tradicional, y en integraciones con IBM MQ. El Tema 4 sube un nivel
de abstracción: escribe funciones sin JMS, sin AMQP y sin Kafka, y deja que un *binder* las conecte.

#### Problema resuelto 3.1
Envía cuatro despachos por JMS: uno normal, uno urgente, uno a Inírida que falla dos veces y uno a Puerto Carreño que
falla siempre. Comprueba los selectores, las reentregas con espera y la DLQ.

**Razonamiento:**
1. El convertidor JSON produce `TextMessage` legible y guarda la clase en la propiedad `_tipo`.
2. La prioridad viaja como propiedad JMS para que el selector la vea; también fija `JMSPriority`.
3. Dos listeners con selectores complementarios se reparten la misma cola.
4. La sesión transaccional y los *address settings* de Artemis hacen las reentregas; el código no reintenta.

```java
package com.academia.envios.jms;

/** Orden de despacho de un vehículo hacia una ciudad. */
public record Despacho(String guia, String ciudad, String vehiculo) {}
```

```java
package com.academia.envios.jms;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jms.support.converter.JacksonJsonMessageConverter;
import org.springframework.jms.support.converter.MessageConverter;
import org.springframework.jms.support.converter.MessageType;

@Configuration
public class JmsConfig {

    public static final String DESPACHOS = "envios.despachos";

    /** Spring Boot lo conecta a JmsTemplate, JmsClient y a la fábrica de @JmsListener. */
    @Bean
    MessageConverter convertidorJms() {
        var convertidor = new JacksonJsonMessageConverter();
        convertidor.setTargetType(MessageType.TEXT);          // TextMessage con JSON legible
        convertidor.setTypeIdPropertyName("_tipo");           // propiedad JMS con la clase Java
        return convertidor;
    }
}
```

```java
package com.academia.envios.jms;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.jms.core.JmsClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class DespachosController {

    public record PedidoDespacho(@NotBlank @Pattern(regexp = "EN-\\d{4}") String guia, @NotBlank String ciudad,
                                 @NotBlank String vehiculo, @Pattern(regexp = "ALTA|NORMAL") String prioridad) {}

    private final JmsClient jms;

    public DespachosController(JmsClient jms) {
        this.jms = jms;
    }

    /** JmsClient (Spring Framework 7): las cabeceras del mapa viajan como propiedades JMS. */
    @PostMapping("/api/despachos")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public Map<String, String> despachar(@Valid @RequestBody PedidoDespacho p) {
        jms.destination(JmsConfig.DESPACHOS)
                .withPriority("ALTA".equals(p.prioridad()) ? 9 : 4)
                .send(new Despacho(p.guia(), p.ciudad(), p.vehiculo()), Map.of("prioridad", p.prioridad()));
        return Map.of("guia", p.guia(), "prioridad", p.prioridad());
    }
}
```

```java
package com.academia.envios.jms;

import java.util.concurrent.atomic.AtomicInteger;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jms.annotation.JmsListener;
import org.springframework.messaging.handler.annotation.Header;
import org.springframework.stereotype.Component;

@Component
public class ConsumidoresDespacho {

    private static final Logger log = LoggerFactory.getLogger(ConsumidoresDespacho.class);
    private final AtomicInteger fallosInirida = new AtomicInteger();

    /** Selector JMS: el broker solo entrega a este consumidor los mensajes con prioridad = 'ALTA'. */
    @JmsListener(destination = JmsConfig.DESPACHOS, selector = "prioridad = 'ALTA'")
    public void urgente(Despacho d, @Header("JMSXDeliveryCount") int entrega) {
        log.info("URGENTE {} a {} en {} (entrega {})", d.guia(), d.ciudad(), d.vehiculo(), entrega);
    }

    /**
     * Despachos normales. La sesión es transaccional: si el método lanza una excepción, Spring hace rollback
     * y Artemis vuelve a entregar el mensaje. El GPS de Inírida falla dos veces; el de Puerto Carreño, siempre.
     */
    @JmsListener(destination = JmsConfig.DESPACHOS, selector = "prioridad = 'NORMAL'")
    public void normal(Despacho d, @Header("JMSXDeliveryCount") int entrega) {
        if (d.ciudad().equals("Inírida") && fallosInirida.incrementAndGet() <= 2) {
            log.warn("normal {} entrega {}: GPS sin señal, rollback", d.guia(), entrega);
            throw new IllegalStateException("GPS sin señal");
        }
        if (d.ciudad().equals("Puerto Carreño")) {
            log.warn("normal {} entrega {}: ruta cerrada, rollback", d.guia(), entrega);
            throw new IllegalStateException("ruta cerrada");
        }
        log.info("normal {} a {} en {} (entrega {})", d.guia(), d.ciudad(), d.vehiculo(), entrega);
    }

    /** Artemis mueve a la cola DLQ lo que superó max-delivery-attempts; guarda la dirección original. */
    @JmsListener(destination = "DLQ")
    public void cartaMuerta(Despacho d, @Header("_AMQ_ORIG_ADDRESS") String origen,
                            @Header("JMSXDeliveryCount") int entrega) {
        log.error("DLQ de Artemis: {} a {} venía de {} (entrega {})", d.guia(), d.ciudad(), origen, entrega);
    }
}
```

```bash
#!/bin/bash
# despacho.sh GUIA CIUDAD VEHICULO PRIORIDAD — envía una orden de despacho por JMS
curl -s --max-time 10 -X POST localhost:8310/api/despachos -H 'Content-Type: application/json' \
     -d "{\"guia\":\"$1\",\"ciudad\":\"$2\",\"vehiculo\":\"$3\",\"prioridad\":\"$4\"}"; echo
```

```text
$ ./despacho.sh EN-4901 Bogotá TRK-101 NORMAL && ./despacho.sh EN-4902 Medellín MOTO-7 ALTA && ./despacho.sh EN-4903 Inírida AVIONETA-2 NORMAL && ./despacho.sh EN-4904 'Puerto Carreño' LANCHA-4 NORMAL && ./despacho.sh EN-4905 Leticia BARCO-1 URGENTE
{"guia":"EN-4901","prioridad":"NORMAL"}
{"guia":"EN-4902","prioridad":"ALTA"}
{"guia":"EN-4903","prioridad":"NORMAL"}
{"guia":"EN-4904","prioridad":"NORMAL"}
{"timestamp":"2026-11-26T07:10:10.118Z","status":400,"error":"Bad Request","path":"/api/despachos"}
```

```text
02:10:09.570 INFO [ntContainer#0-1] c.a.envios.jms.ConsumidoresDespacho: normal EN-4901 a Bogotá en TRK-101 (entrega 1)
02:10:09.765 INFO [ntContainer#1-1] c.a.envios.jms.ConsumidoresDespacho: URGENTE EN-4902 a Medellín en MOTO-7 (entrega 1)
02:10:09.820 WARN [ntContainer#0-1] c.a.envios.jms.ConsumidoresDespacho: normal EN-4903 entrega 1: GPS sin señal, rollback
02:10:10.423 WARN [ntContainer#0-1] c.a.envios.jms.ConsumidoresDespacho: normal EN-4903 entrega 2: GPS sin señal, rollback
02:10:10.939 WARN [ntContainer#0-1] c.a.envios.jms.ConsumidoresDespacho: normal EN-4904 entrega 1: ruta cerrada, rollback
02:10:11.483 WARN [ntContainer#0-1] c.a.envios.jms.ConsumidoresDespacho: normal EN-4904 entrega 2: ruta cerrada, rollback
02:10:12.495 WARN [ntContainer#0-1] c.a.envios.jms.ConsumidoresDespacho: normal EN-4904 entrega 3: ruta cerrada, rollback
02:10:13.509 INFO [ntContainer#0-1] c.a.envios.jms.ConsumidoresDespacho: normal EN-4903 a Inírida en AVIONETA-2 (entrega 3)
02:10:14.586 WARN [ntContainer#0-1] c.a.envios.jms.ConsumidoresDespacho: normal EN-4904 entrega 4: ruta cerrada, rollback
02:10:14.679 ERROR [ntContainer#2-1] c.a.envios.jms.ConsumidoresDespacho: DLQ de Artemis: EN-4904 a Puerto Carreño venía de envios.despachos (entrega 1)
```

**Explicación por partes.**
- `EN-4901` (normal) y `EN-4902` (urgente) llegaron cada uno a su listener en la primera entrega.
- `EN-4903` falló en las entregas 1 y 2; la tercera, 1 s después de la segunda, funcionó.
- `EN-4904` falló cuatro veces, con esperas de 0,5 s, 1 s y 2 s. Artemis lo movió a `DLQ`, donde llegó con entrega 1 y
  dirección original `envios.despachos`.
- Mientras `EN-4903` esperaba su tercera entrega, `EN-4904` hizo sus dos primeros intentos: el orden se perdió.
- `URGENTE` no es una prioridad válida: la validación respondió `400` y el mensaje nunca salió.

> **Error común.** Ignorar el disco del broker. Al primer arranque, Artemis registró:
>
> ```text
> 2026-11-26 02:38:08,817 WARN  [org.apache.activemq.artemis.core.server] AMQ222210: Free storage space is at 3.7GB of 270.6GB total. Usage rate is 98.6% which is beyond the configured <max-disk-usage>. System will start blocking producers.
> 2026-11-26 02:44:12,298 WARN  [org.apache.activemq.artemis.core.server] AMQ222212: Disk Full! Blocking message production on address 'envios.despachos'. Clients will report blocked.
> ```
>
> La aplicación no falló: el envío JMS se quedó esperando y la petición HTTP no respondió. En el registro solo se
> veía esto:
>
> ```text
> 21:44:22.364 WARN [nio-8310-exec-1] o.apache.activemq.artemis.core.client: AMQ212054: Destination address=envios.despachos is blocked. If the system is configured to block make sure you consume messages on this configuration.
> 21:44:32.364 WARN [nio-8310-exec-1] o.apache.activemq.artemis.core.client: AMQ212054: Destination address=envios.despachos is blocked. If the system is configured to block make sure you consume messages on this configuration.
> (…la misma línea cada 10 s durante 5 minutos, hasta cortar la prueba)
> ```
>
> En producción la solución es liberar disco o ampliarlo; en el laboratorio, `-Dbrokerconfig.maxDiskUsage=-1`. Pon
> siempre un tiempo máximo: `despacho.sh` usa `curl --max-time 10`.

> **Error común.** Dejar los *address settings* por defecto. Con la primera configuración, `EN-4904` se reentregó 10
> veces entre las 21:54:20.315 y las 21:54:20.392: menos de 80 ms. Ningún servicio externo se recupera tan rápido.

> **Buena práctica.** Usa `JmsClient` para enviar y valida en la API las propiedades que usan los selectores. Un
> valor fuera de los selectores deja el mensaje huérfano en la cola.

> **Prevenir errores.** Escucha siempre la DLQ y registra `_AMQ_ORIG_ADDRESS`. Sin ese dato no sabes de qué cola
> venía cada mensaje muerto.

#### Checkpoint 3.1
Un despacho con `prioridad = 'ALTA'` llega mientras los dos listeners están ocupados. ¿Puede tomarlo el listener de normales?

Respuesta: no. Su selector es `prioridad = 'NORMAL'` y el broker no le entrega mensajes que no lo cumplen.

#### Checkpoint 3.2
¿Por qué `cartaMuerta` registra `entrega 1` para un mensaje que se intentó cuatro veces?

Respuesta: al moverlo a `DLQ`, Artemis lo trata como una entrega nueva en otra cola; el conteo empieza de nuevo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Levanta Artemis
Ejecuta `./servicios.sh` y revisa con `docker logs sb11-artemis` que no aparezca `AMQ222210`.

#### Paso 2 · Envía los despachos
Arranca la aplicación y ejecuta los cinco `./despacho.sh` del problema resuelto. Mide las esperas de `EN-4904`.

#### Paso 3 · Cambia la configuración de Artemis
Recrea el contenedor sin las líneas `addressSettings` y repite. Cuenta las reentregas y mide cuánto duran.

#### Resumen
- **JMS** es la API estándar (`jakarta.jms`) de colas y tópicos; **ActiveMQ Artemis** la implementa.
- **JmsClient** envía con una API fluida; **JmsListener** consume con un contenedor de Spring.
- Un **selector JMS** filtra en el broker por propiedades del mensaje.
- Una **sesión transaccional** hace `rollback` si el listener falla y el broker programa la **reentrega**.
- La espera, el máximo de intentos y la **DLQ de Artemis** son *address settings* del broker.
- Con el disco por encima de `max-disk-usage`, Artemis bloquea a los productores sin lanzar error.

#### Ejercicio verificable 1
Básico. ¿En qué entrega se despachó `EN-4903` y cuántas veces falló antes?

Respuesta esperada: en la entrega 3, después de 2 fallos (`entrega 1` y `entrega 2`).

#### Ejercicio verificable 2
Intermedio. Con `redeliveryDelay=500` y `redeliveryMultiplier=2`, ¿cuánto pasa entre la primera y la cuarta entrega de
`EN-4904`? Compáralo con el registro.

Respuesta esperada: 0,5 + 1 + 2 = 3,5 s. En la corrida: 02:10:10.939 y 02:10:14.586, unos 3,6 s.

#### Ejercicio verificable 3
Reto. Sin `addressSettings` (configuración por defecto), ¿cuántas entregas recibió `EN-4904` antes de ir a la DLQ?

Respuesta esperada: 10 (`entrega 10` en el registro), el valor por defecto de `max-delivery-attempts` de Artemis.

#### En el trabajo
En bancos y aseguradoras, JMS conecta el núcleo con sistemas externos a través de IBM MQ, Artemis o brokers en la
nube compatibles con JMS. Los equipos de integración documentan los *address settings* de cada cola como parte del
contrato y monitorean el disco del broker igual que el de una base de datos.

</details>

### Tema 4: Spring Cloud Stream: binding de mensajería sin acoplarse al broker · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- escribir la lógica de mensajería como `Function` y `Consumer` de Java, sin importar clases del broker;
- conectar esas funciones a destinos con *bindings* y grupos de consumidores en `application.yml`;
- publicar desde un controlador con `StreamBridge`;
- ejecutar el mismo código con RabbitMQ y con Kafka cambiando solo el binder, y probarlo sin broker.

**Conceptos clave:** Spring Cloud Stream, binder, binding, destino, grupo de consumidores, StreamBridge

#### El problema
El servicio que avisa por SMS cuando una guía se entrega hoy corre sobre RabbitMQ. La empresa planea mover sus
eventos a Kafka el próximo año. Si el código usa `@RabbitListener`, `RabbitTemplate` y bindings de AMQP, la
migración es una reescritura. ¿Cómo escribes la lógica una sola vez y dejas que la elección del broker sea
configuración?

#### Glosario del tema

**Spring Cloud Stream**
- **Definición técnica:** proyecto de Spring Cloud para microservicios dirigidos por eventos; conecta beans `Supplier`, `Function` y `Consumer` a destinos de un broker por medio de binders.
- **En palabras sencillas:** un adaptador universal: tu función recibe y devuelve objetos, y el adaptador habla con el broker.
- **Dónde se rompe la comparación:** las garantías (orden, DLQ, reintentos) siguen siendo las del broker de abajo.
- **Ejemplo:** Spring Cloud Stream 5.1.0, de Spring Cloud 2026.0.0.
- **Error típico:** usarlo esperando las mismas garantías en RabbitMQ y en Kafka.

**binder**
- **Definición técnica:** implementación de Spring Cloud Stream para un broker concreto (`spring-cloud-stream-binder-rabbit`, `-kafka`); crea la topología y traduce mensajes.
- **En palabras sencillas:** el enchufe específico de cada país para el mismo aparato.
- **Dónde se rompe la comparación:** cada enchufe tiene opciones propias (`spring.cloud.stream.rabbit.*`, `spring.cloud.stream.kafka.*`).
- **Ejemplo:** `implementation("org.springframework.cloud:spring-cloud-stream-binder-$binder")`.
- **Error típico:** tener dos binders en el classpath sin decir cuál usar: la aplicación no sabe a cuál conectar.

**binding**
- **Definición técnica:** conexión entre la entrada o salida de una función y un destino; se nombra `<función>-in-<n>` o `<función>-out-<n>`.
- **En palabras sencillas:** el cable que une la boca de la función con una tubería del broker.
- **Dónde se rompe la comparación:** el cable no existe si la función no está en `spring.cloud.function.definition`.
- **Ejemplo:** `clasificarEntrega-in-0` unido a `envios.entregas`.
- **Error típico:** escribir mal el nombre de la función: la aplicación arranca y ese binding no se crea.

**destino**
- **Definición técnica:** nombre lógico del canal en el broker; el binder de RabbitMQ lo crea como exchange `topic` y el de Kafka como tópico.
- **En palabras sencillas:** el nombre de la tubería, sin importar de qué material sea.
- **Dónde se rompe la comparación:** el mismo nombre produce objetos distintos en cada broker.
- **Ejemplo:** `envios.avisos`.
- **Error típico:** asumir que el destino es una cola de RabbitMQ: es un exchange; la cola la crea el grupo.

**grupo de consumidores**
- **Definición técnica:** en Spring Cloud Stream, propiedad `group` de un binding de entrada; las instancias del mismo grupo se reparten los mensajes y la suscripción es durable.
- **En palabras sencillas:** el equipo que atiende una tubería; cada mensaje lo atiende un solo miembro del equipo.
- **Dónde se rompe la comparación:** sin grupo, cada instancia recibe todo en una cola anónima que se borra al apagarse.
- **Ejemplo:** `group: sms` crea la cola `envios.avisos.sms` en RabbitMQ y el `group.id` `sms` en Kafka.
- **Error típico:** olvidar el grupo y perder los mensajes publicados mientras el servicio estaba apagado.

**StreamBridge**
- **Definición técnica:** bean de Spring Cloud Stream que publica un objeto en un binding de salida desde código imperativo.
- **En palabras sencillas:** el buzón para publicar desde un controlador, fuera de una función.
- **Dónde se rompe la comparación:** devuelve `true` si entregó el mensaje al binder, no si alguien lo consumió.
- **Ejemplo:** `puente.send("entregas-out-0", evento)`.
- **Error típico:** publicar con un nombre de binding sin `destination` configurado: se crea un destino con ese mismo nombre.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo

Un electrodoméstico bien diseñado no depende del enchufe de un país. El aparato funciona con corriente; un adaptador
lo conecta a la toma de Colombia o a la de Europa. Si te mudas, cambias el adaptador, no la licuadora.

Spring Cloud Stream aplica esa idea a la mensajería. Tu lógica es una función: recibe un evento de entrega y devuelve
un aviso para el cliente. No sabe si el evento vino de RabbitMQ o de Kafka. El adaptador, llamado **binder**, la
conecta al broker.

En el laboratorio compilaste la misma aplicación dos veces: una con el binder de RabbitMQ y otra con el de Kafka. El
código Java fue idéntico. Lo que cambió fue una dependencia de Gradle y lo que se creó en el broker.

##### 2. Definición formal y vocabulario

**Spring Cloud Stream** se apoya en Spring Cloud Function. Cualquier bean `Supplier<T>`, `Function<T, R>` o
`Consumer<T>` es candidato a conectarse. La propiedad `spring.cloud.function.definition` lista cuáles se conectan,
separadas por `;`.

Por cada función, el framework crea **bindings**: `clasificarEntrega-in-0` para la entrada y `clasificarEntrega-out-0`
para la salida. En `spring.cloud.stream.bindings.<binding>` asignas el **destino**, el **grupo de consumidores** y
opciones del consumidor como `max-attempts`.

El **binder** traduce esa descripción al broker. Con RabbitMQ, un destino es un exchange `topic` y un grupo es una
cola `<destino>.<grupo>` unida con `#`. Con Kafka, un destino es un tópico y un grupo es un `group.id`. Las opciones
propias de cada binder viven aparte: `spring.cloud.stream.rabbit.bindings.*` y `spring.cloud.stream.kafka.bindings.*`.

Entre el broker y tu función hay un convertidor de mensajes. Por defecto usa JSON (`application/json`). **`StreamBridge`**
cubre el caso imperativo: publicar desde un controlador en un binding de salida.

##### 3. Cómo funciona por dentro, paso a paso

```mermaid
flowchart LR
  H["POST /api/entregas"] --> SB["StreamBridge<br/>entregas-out-0"]
  SB --> E[("destino envios.entregas")]
  E --> C["clasificarEntrega<br/>grupo clasificador"]
  C -- "null: no publica" --> X["descartado"]
  C --> A[("destino envios.avisos")]
  A --> S["enviarSms<br/>grupo sms, 3 intentos"]
  S -- "falla 3 veces" --> D[("DLQ: envios.avisos.sms.dlq<br/>o error.envios.avisos.sms")]
```

Primero, al arrancar, Spring Cloud Function encuentra los beans `clasificarEntrega` y `enviarSms` y los envuelve en
invocadores que convierten mensajes. Los dos aparecen en `spring.cloud.function.definition`.

Segundo, el binder crea la topología. En RabbitMQ declaró los exchanges `envios.entregas` y `envios.avisos`, las
colas `envios.entregas.clasificador` y `envios.avisos.sms`, y la DLQ por `auto-bind-dlq: true`. En Kafka creó los
tópicos `envios.entregas`, `envios.avisos` y, al primer fallo agotado, `error.envios.avisos.sms`.

Tercero, `StreamBridge` serializa el `EventoEntrega` a JSON y lo envía al destino del binding `entregas-out-0`. Del
otro lado, el binder recibe el mensaje y llama a la función:

```java
@Bean
public Function<EventoEntrega, AvisoCliente> clasificarEntrega() {
    return evento -> { … };
}
```

Cuarto, el valor devuelto se publica en el destino de `clasificarEntrega-out-0`. Si la función devuelve `null`, no
se publica nada: así se filtra el estado `EN_RUTA`.

Quinto, si `enviarSms` lanza una excepción, Spring Cloud Stream reintenta en memoria. `max-attempts: 3` son tres
intentos en total; la espera empieza en 500 ms y se duplica. Al agotarse, el binder aplica su política: rechazar
hacia la DLQ en RabbitMQ o publicar en el tópico de error en Kafka.

##### 4. Reglas, variantes y casos límite

Una sola función se conecta sola. Con dos o más, debes listarlas en `spring.cloud.function.definition`. Si un nombre
está mal escrito, la aplicación arranca igual: solo registra una advertencia y no crea ese binding.

`max-attempts` cuenta intentos totales, no reintentos. Vale 3 por defecto. Con `max-attempts: 1` no hay reintentos.

Los nombres de la DLQ dependen del binder. En RabbitMQ, `<destino>.<grupo>.dlq`. En Kafka, `error.<destino>.<grupo>`.
Un equipo de operación que vigila DLQ debe saber cuál binder está activo.

Las garantías no se igualan. Kafka conserva el orden por partición; RabbitMQ con varios consumidores no. Kafka permite
releer; RabbitMQ borra lo confirmado. Spring Cloud Stream unifica la API, no la semántica.

Dos binders en el classpath obligan a declarar `spring.cloud.stream.default-binder` o un binder por binding. El
laboratorio evita el problema: Gradle incluye un solo binder según `-Pbinder`.

Las opciones de un binder ausente se ignoran. Por eso `application.yml` puede traer a la vez la sección `rabbit` y
la sección `kafka`.

##### 5. Relación con lo que ya sabes y lo que viene

La función `enviarSms` hace lo mismo que el consumidor de notificaciones del Módulo 10, Tema 2, y que la bodega del
Tema 2 de este módulo. La diferencia es dónde vive la política: aquí, reintentos y DLQ están en `application.yml`, no
en un `DefaultErrorHandler` ni en una topología declarada en Java.

El precio de la abstracción es perder control fino. Si necesitas confirmaciones del publicador con devolución
(Tema 2) o selectores JMS (Tema 3), bajas al nivel del broker o usas las opciones del binder.

El Módulo 12 vuelve al trabajo por lotes con Spring Batch. El Módulo 15 discute arquitectura hexagonal: las funciones
de este tema son un buen ejemplo de lógica separada de la infraestructura.

#### Problema resuelto 4.1
Construye el flujo «entrega → aviso → SMS» con funciones, ejecútalo con RabbitMQ, recompílalo con Kafka sin tocar el
código Java y compara lo que cada binder creó en su broker.

**Razonamiento:**
1. Las funciones solo usan `java.util.function` y `record`s propios.
2. Un controlador publica con `StreamBridge` para poder probar con `curl`.
3. El binder se elige con una propiedad de Gradle; el `bootJar` se llama `flujo-rabbit.jar` o `flujo-kafka.jar`.
4. La configuración trae opciones de DLQ para los dos binders.

```kotlin
plugins {
	java
	id("org.springframework.boot") version "4.2.0"
	id("io.spring.dependency-management") version "1.1.7"
}

group = "com.academia"
version = "0.0.1-SNAPSHOT"

java {
	toolchain {
		languageVersion = JavaLanguageVersion.of(25)
	}
}

repositories {
	mavenCentral()
}

extra["springCloudVersion"] = "2026.0.0"

// El binder se elige al compilar: ./gradlew bootJar            -> RabbitMQ
//                                  ./gradlew bootJar -Pbinder=kafka -> Kafka
val binder = (findProperty("binder") ?: "rabbit").toString()

dependencies {
	implementation("org.springframework.boot:spring-boot-starter-actuator")
	implementation("org.springframework.boot:spring-boot-starter-webmvc")
	implementation("org.springframework.cloud:spring-cloud-stream")
	implementation("org.springframework.cloud:spring-cloud-stream-binder-$binder")
	testImplementation("org.springframework.boot:spring-boot-starter-actuator-test")
	testImplementation("org.springframework.boot:spring-boot-starter-webmvc-test")
	testImplementation("org.springframework.cloud:spring-cloud-stream-test-binder")
	testRuntimeOnly("org.junit.platform:junit-platform-launcher")
}

dependencyManagement {
	imports {
		mavenBom("org.springframework.cloud:spring-cloud-dependencies:${property("springCloudVersion")}")
	}
}

tasks.withType<Test> {
	useJUnitPlatform()
	testLogging {
		events("passed", "failed")
	}
}

tasks.bootJar {
	archiveFileName = "flujo-$binder.jar"   // un jar por binder, mismo código
}
```

```java
package com.academia.flujo;

/** Cambio de estado de una guía, tal como lo publica el servicio de envíos. */
public record EventoEntrega(String guia, String ciudad, String estado, String telefono) {}
```

```java
package com.academia.flujo;

/** Mensaje listo para enviar por SMS al destinatario. */
public record AvisoCliente(String guia, String telefono, String texto) {}
```

```java
package com.academia.flujo;

import java.util.function.Consumer;
import java.util.function.Function;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Lógica de negocio pura: funciones de java.util.function. No importan nada de RabbitMQ ni de Kafka.
 * Spring Cloud Stream las conecta a destinos del broker según application.yml.
 */
@Configuration
public class FuncionesEntrega {

    private static final Logger log = LoggerFactory.getLogger(FuncionesEntrega.class);

    /** Solo las entregas producen aviso; devolver null descarta el mensaje (no se publica nada). */
    @Bean
    public Function<EventoEntrega, AvisoCliente> clasificarEntrega() {
        return evento -> {
            if (!"ENTREGADO".equals(evento.estado())) {
                log.info("clasificar: {} en estado {} no genera aviso", evento.guia(), evento.estado());
                return null;
            }
            var aviso = new AvisoCliente(evento.guia(), evento.telefono(),
                    "Su envío " + evento.guia() + " fue entregado en " + evento.ciudad());
            log.info("clasificar: {} -> aviso para {}", evento.guia(), evento.telefono());
            return aviso;
        };
    }

    /** Simula la pasarela de SMS: un teléfono que no tiene 10 dígitos es un error. */
    @Bean
    public Consumer<AvisoCliente> enviarSms() {
        return aviso -> {
            if (aviso.telefono() == null || !aviso.telefono().matches("3\\d{9}")) {
                log.warn("sms: teléfono inválido {} para {}", aviso.telefono(), aviso.guia());
                throw new IllegalArgumentException("teléfono inválido: " + aviso.telefono());
            }
            log.info("sms: enviado a {}: {}", aviso.telefono(), aviso.texto());
        };
    }
}
```

```java
package com.academia.flujo;

import java.util.Map;
import org.springframework.cloud.stream.function.StreamBridge;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** StreamBridge publica desde código imperativo (una petición HTTP) a un binding de salida. */
@RestController
public class EntregasController {

    private final StreamBridge puente;

    public EntregasController(StreamBridge puente) {
        this.puente = puente;
    }

    @PostMapping("/api/entregas")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public Map<String, Object> publicar(@RequestBody EventoEntrega evento) {
        boolean enviado = puente.send("entregas-out-0", evento);
        return Map.of("guia", evento.guia(), "enviado", enviado);
    }
}
```

```yaml
spring:
  application:
    name: flujo-entregas
  cloud:
    function:
      definition: clasificarEntrega;enviarSms     # qué beans funcionales se conectan
    stream:
      bindings:
        entregas-out-0:                          # salida de StreamBridge
          destination: envios.entregas
        clasificarEntrega-in-0:
          destination: envios.entregas
          group: clasificador                    # grupo: cola/consumidor durable y compartido
        clasificarEntrega-out-0:
          destination: envios.avisos
        enviarSms-in-0:
          destination: envios.avisos
          group: sms
          consumer:
            max-attempts: 3                      # 3 intentos en memoria (valor por defecto de Stream)
            back-off-initial-interval: 500
      # Opciones propias de cada binder: solo se leen si ese binder está en el classpath
      rabbit:
        bindings:
          enviarSms-in-0:
            consumer:
              auto-bind-dlq: true                # crea envios.avisos.sms.dlq
      kafka:
        binder:
          brokers: localhost:54314
        bindings:
          enviarSms-in-0:
            consumer:
              enable-dlq: true                   # publica en error.envios.avisos.sms
  rabbitmq:
    host: localhost
    port: 54310
    username: envios
    password: envios
server:
  port: 8311
logging:
  level:
    root: warn
    com.academia: info
```

```bash
#!/bin/bash
# entrega.sh GUIA CIUDAD ESTADO TELEFONO — publica un cambio de estado por StreamBridge
curl -s --max-time 10 -X POST localhost:8311/api/entregas -H 'Content-Type: application/json' \
     -d "{\"guia\":\"$1\",\"ciudad\":\"$2\",\"estado\":\"$3\",\"telefono\":\"$4\"}"; echo
```

Con RabbitMQ (`java -jar build/libs/flujo-rabbit.jar`), tres entregas: una válida, una en ruta y un teléfono inválido:

```text
02:02:14.284 INFO [.clasificador-1] com.academia.flujo.FuncionesEntrega: clasificar: EN-5001 -> aviso para 3001234567
02:02:14.344 INFO [os.avisos.sms-1] com.academia.flujo.FuncionesEntrega: sms: enviado a 3001234567: Su envío EN-5001 fue entregado en Bogotá
02:02:14.370 INFO [.clasificador-1] com.academia.flujo.FuncionesEntrega: clasificar: EN-5002 en estado EN_RUTA no genera aviso
02:02:14.461 INFO [.clasificador-1] com.academia.flujo.FuncionesEntrega: clasificar: EN-5003 -> aviso para 12345
02:02:14.472 WARN [os.avisos.sms-1] com.academia.flujo.FuncionesEntrega: sms: teléfono inválido 12345 para EN-5003
02:02:15.021 WARN [os.avisos.sms-1] com.academia.flujo.FuncionesEntrega: sms: teléfono inválido 12345 para EN-5003
02:02:16.024 WARN [os.avisos.sms-1] com.academia.flujo.FuncionesEntrega: sms: teléfono inválido 12345 para EN-5003
02:02:16.041 ERROR [os.avisos.sms-1] o.s.integration.handler.LoggingHandler: org.springframework.messaging.MessagingException: Retry policy for operation … exhausted; aborting execution
```

```text
$ curl -s -u envios:envios localhost:54311/api/exchanges/%2F | jq -r '.[] | select(.name|startswith("envios")) | "exchange \(.name) tipo=\(.type)"'; curl -s -u envios:envios localhost:54311/api/queues/%2F | jq -r '.[] | select(.name|startswith("envios")) | "cola \(.name) mensajes=\(.messages)"'
exchange envios.avisos tipo=topic
exchange envios.entregas tipo=topic
cola envios.avisos.sms mensajes=0
cola envios.avisos.sms.dlq mensajes=1
cola envios.entregas.clasificador mensajes=0
```

```text
$ curl -s -u envios:envios localhost:54311/api/bindings/%2F | jq -r '.[] | select(.source|startswith("envios.a") or startswith("envios.e") or startswith("DLX")) | "\(.source) --\(.routing_key)--> \(.destination)"'
DLX --envios.avisos.sms--> envios.avisos.sms.dlq
envios.avisos --#--> envios.avisos.sms
envios.entregas --#--> envios.entregas.clasificador
```

Con Kafka, el mismo código:

```text
$ ./gradlew --no-daemon -q bootJar -Pbinder=kafka && ls build/libs
flujo-kafka.jar
flujo-rabbit.jar
```

```text
02:03:43.107 INFO [container-0-C-1] com.academia.flujo.FuncionesEntrega: clasificar: EN-5011 -> aviso para 3109876543
02:03:43.176 INFO [container-0-C-1] com.academia.flujo.FuncionesEntrega: sms: enviado a 3109876543: Su envío EN-5011 fue entregado en Pasto
02:03:43.192 INFO [container-0-C-1] com.academia.flujo.FuncionesEntrega: clasificar: EN-5012 en estado EN_RUTA no genera aviso
02:03:43.200 INFO [container-0-C-1] com.academia.flujo.FuncionesEntrega: clasificar: EN-5013 -> aviso para 999
02:03:43.209 WARN [container-0-C-1] com.academia.flujo.FuncionesEntrega: sms: teléfono inválido 999 para EN-5013
02:03:43.718 WARN [container-0-C-1] com.academia.flujo.FuncionesEntrega: sms: teléfono inválido 999 para EN-5013
02:03:44.722 WARN [container-0-C-1] com.academia.flujo.FuncionesEntrega: sms: teléfono inválido 999 para EN-5013
02:03:44.726 ERROR [container-0-C-1] o.s.integration.handler.LoggingHandler: org.springframework.messaging.MessagingException: Retry policy for operation … exhausted; aborting execution
```

```java
// ListarTopicos.java — lista los tópicos de un broker Kafka y cuántos registros tiene cada uno
import java.util.Map;
import java.util.TreeMap;
import java.util.stream.Collectors;
import org.apache.kafka.clients.admin.Admin;
import org.apache.kafka.clients.admin.OffsetSpec;
import org.apache.kafka.common.TopicPartition;

public class ListarTopicos {
    public static void main(String[] args) throws Exception {
        try (Admin admin = Admin.create(Map.of("bootstrap.servers", args[0]))) {
            var nombres = admin.listTopics().names().get();
            var descripciones = admin.describeTopics(nombres).allTopicNames().get();
            var pedido = descripciones.values().stream()
                    .flatMap(d -> d.partitions().stream().map(p -> new TopicPartition(d.name(), p.partition())))
                    .collect(Collectors.toMap(tp -> tp, tp -> OffsetSpec.latest()));
            var finales = admin.listOffsets(pedido).all().get();
            var total = new TreeMap<String, Long>();
            finales.forEach((tp, info) -> total.merge(tp.topic(), info.offset(), Long::sum));
            total.forEach((t, n) -> System.out.printf("%-28s particiones=%d registros=%d%n", t,
                    descripciones.get(t).partitions().size(), n));
        }
    }
}
```

```text
$ CP=$(find ~/.gradle -name kafka-clients-4.4.0.jar -o -name slf4j-api-2.0.20.jar | paste -sd:) && java -cp $CP herramientas/ListarTopicos.java localhost:54314 2>/dev/null
envios.avisos                particiones=1 registros=2
envios.entregas              particiones=1 registros=3
error.envios.avisos.sms      particiones=1 registros=1
```

**Explicación por partes.**
- En los dos brokers, la entrega válida produjo un SMS, el estado `EN_RUTA` no produjo nada y el teléfono inválido
  se intentó tres veces, con 0,5 s y 1 s de espera.
- RabbitMQ: dos exchanges `topic`, una cola por grupo (`envios.entregas.clasificador`, `envios.avisos.sms`) y la DLQ
  `envios.avisos.sms.dlq` con un mensaje, unida al exchange `DLX`.
- Kafka: tres tópicos. `envios.avisos` tiene 2 registros (los dos avisos) y `error.envios.avisos.sms` el que falló.
- Los hilos cambian de nombre (`…clasificador-1` en RabbitMQ, `container-0-C-1` en Kafka): son los del binder.

La prueba usa el binder de prueba, sin broker, y sirve para los dos:

```java
package com.academia.flujo;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.cloud.stream.binder.test.InputDestination;
import org.springframework.cloud.stream.binder.test.OutputDestination;
import org.springframework.cloud.stream.binder.test.TestChannelBinderConfiguration;
import org.springframework.context.annotation.Import;
import org.springframework.messaging.support.MessageBuilder;

/** El binder de prueba reemplaza a RabbitMQ o Kafka: la misma prueba vale para los dos. */
@SpringBootTest(properties = {"server.port=0", "spring.cloud.function.definition=clasificarEntrega"})
@Import(TestChannelBinderConfiguration.class)
class FuncionesEntregaTest {

    @Autowired InputDestination entrada;
    @Autowired OutputDestination salida;

    @Test
    void unaEntregaProduceUnAviso() {
        entrada.send(MessageBuilder.withPayload(
                new EventoEntrega("EN-5001", "Bogotá", "ENTREGADO", "3001234567")).build(), "envios.entregas");
        var mensaje = salida.receive(2_000, "envios.avisos");
        String json = new String(mensaje.getPayload());
        System.out.println("aviso publicado: " + json);
        assertThat(json).contains("\"guia\":\"EN-5001\"").contains("entregado en Bogotá");
    }

    @Test
    void unEnvioEnRutaNoProduceNada() {
        entrada.send(MessageBuilder.withPayload(
                new EventoEntrega("EN-5002", "Cali", "EN_RUTA", "3007654321")).build(), "envios.entregas");
        assertThat(salida.receive(1_000, "envios.avisos")).isNull();
    }
}
```

```text
$ ./gradlew --no-daemon test
FuncionesEntregaTest > unaEntregaProduceUnAviso() PASSED
FuncionesEntregaTest > unEnvioEnRutaNoProduceNada() PASSED
BUILD SUCCESSFUL in 28s
```

```text
aviso publicado: {"guia":"EN-5001","telefono":"3001234567","texto":"Su envío EN-5001 fue entregado en Bogotá"}
```

> **Error común.** Escribir mal una función en `spring.cloud.function.definition`. Con `clasificarEntrega;enviarSMS`
> (con `SMS` en mayúscula), la aplicación arrancó y solo dejó dos advertencias:
>
> ```text
> 02:05:10.011 WARN onConfiguration$FunctionBindingRegistrar: You have defined function definition that does not exist: enviarSMS
> 02:05:10.143 WARN onConfiguration$FunctionBindingRegistrar: The function definition 'clasificarEntrega;enviarSMS' is not valid. The referenced function bean or one of its components does not exist
> ```
>
> `clasificarEntrega` siguió funcionando y publicó el aviso de `EN-5021`, pero nadie lo consumió:
>
> ```text
> $ curl -s -u envios:envios localhost:54311/api/queues/%2F/envios.avisos.sms | jq -c '{name, messages, consumers}'
> {"name":"envios.avisos.sms","messages":1,"consumers":0}
> ```
>
> La cola del grupo `sms` existía de una corrida anterior y guardó el mensaje. Sin grupo, se habría perdido. Busca
> `does not exist` en el registro de arranque o comprueba los consumidores de cada cola.

> **Buena práctica.** Declara siempre `group` en los bindings de entrada. Con grupo, la suscripción es durable y las
> instancias se reparten los mensajes; sin grupo, cada instancia recibe todo en una cola temporal.

> **Prevenir errores.** Prueba las funciones con `TestChannelBinderConfiguration`. La prueba no necesita Docker y
> vale para cualquier binder; las pruebas con brokers reales quedan para la integración.

> **Ingeniería de software.** Cambiar de broker con una dependencia es real, pero no es gratis: cambian los nombres
> de la DLQ, el orden y la retención. Documenta qué supuestos de tu consumidor dependen del broker.

#### Checkpoint 4.1
¿Qué crea el binder de RabbitMQ para el binding `enviarSms-in-0` con `destination: envios.avisos` y `group: sms`?

Respuesta: el exchange `topic` `envios.avisos`, la cola `envios.avisos.sms` unida con `#` y, por `auto-bind-dlq`, la cola `envios.avisos.sms.dlq` unida al exchange `DLX`.

#### Checkpoint 4.2
¿Por qué `envios.avisos` tiene 2 registros en Kafka si se publicaron 3 entregas?

Respuesta: `EN-5012` estaba `EN_RUTA`; la función devolvió `null` y no se publicó aviso.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Ejecuta con RabbitMQ
En `flujo`, compila con `./gradlew --no-daemon bootJar`, arranca `build/libs/flujo-rabbit.jar` y publica las tres
entregas con `./entrega.sh`.

#### Paso 2 · Revisa la topología
Consulta exchanges, colas y bindings en la API de administración de RabbitMQ con los `curl` del problema resuelto.

#### Paso 3 · Cambia a Kafka
Levanta `sb11-kafka`, compila con `./gradlew --no-daemon bootJar -Pbinder=kafka` y arranca `flujo-kafka.jar`. Publica
las mismas entregas y lista los tópicos con `ListarTopicos.java`.

#### Paso 4 · Prueba sin broker
Ejecuta `./gradlew --no-daemon test` en `flujo`.

#### Resumen
- **Spring Cloud Stream** conecta funciones de Java a un broker sin que el código lo nombre.
- Un **binder** traduce la configuración a un broker concreto; cambiarlo es cambiar una dependencia.
- Un **binding** (`<función>-in-0`, `-out-0`) une una función con un **destino**.
- El **grupo de consumidores** hace la suscripción durable y reparte los mensajes entre instancias.
- **StreamBridge** publica desde código imperativo.
- Un nombre mal escrito en `spring.cloud.function.definition` solo produce una advertencia; el binding no existe.

#### Ejercicio verificable 1
Básico. ¿Qué cola de RabbitMQ crea el binding `clasificarEntrega-in-0`?

Respuesta esperada: `envios.entregas.clasificador` (destino `envios.entregas`, grupo `clasificador`).

#### Ejercicio verificable 2
Intermedio. ¿Dónde quedó el aviso fallido de `EN-5003` con RabbitMQ y el de `EN-5013` con Kafka?

Respuesta esperada: en la cola `envios.avisos.sms.dlq` (`mensajes=1`) y en el tópico `error.envios.avisos.sms` (`registros=1`).

#### Ejercicio verificable 3
Reto. En `FuncionesEntregaTest`, ¿qué JSON publica la función para `EN-5001` en Bogotá?

Respuesta esperada: `{"guia":"EN-5001","telefono":"3001234567","texto":"Su envío EN-5001 fue entregado en Bogotá"}`.

#### En el trabajo
Spring Cloud Stream aparece en empresas con varios brokers o con migraciones en curso, y en plataformas que ofrecen
«mensajería como servicio» a muchos equipos. Los equipos escriben funciones pequeñas y la plataforma decide el broker
por entorno. Las pruebas con el binder de prueba corren en cada build sin contenedores.

</details>

### Proyecto 11: Centro de mensajería de despachos y avisos

Integra los cuatro temas en el laboratorio `sb11`. El servicio genera etiquetas en segundo plano, distribuye
novedades por región, despacha vehículos por JMS y avisa a los destinatarios con funciones que no dependen del broker.

**Qué debe cumplir:**
1. Un lote de etiquetas responde `202` en menos de un segundo y reparte el trabajo pesado entre los consumidores.
2. Cada novedad llega solo a las colas cuyo binding coincide; una clave sin ruta se detecta y se registra.
3. Un mensaje que no se puede procesar no entra en bucle: se reintenta con límite y termina en una DLQ con su motivo.
4. Los despachos urgentes y normales se separan con selectores; un despacho fallido se reentrega con espera y termina en la DLQ de Artemis.
5. El flujo de avisos funciona igual con RabbitMQ y con Kafka, sin cambiar el código Java.
6. Las pruebas automáticas cubren RabbitMQ y Artemis reales (Testcontainers) y las funciones sin broker.

**Pruebas y evidencia real:**

| Requisito | Cómo se comprobó | Evidencia de la corrida |
|---|---|---|
| 1 | Lote de 12 etiquetas con prefetch 250 y 1 | Respuesta en 0,54 s; lote en 4 278 ms (250) y 2 199 ms (1) |
| 2 | `./novedad.sh` con cinco novedades | `EN-4802` en auditoría y devoluciones; `EN-4805` devuelta con `312 NO_ROUTE` |
| 3 | Novedad con peso 0 y bucle sin reintentos | 3 intentos y `DLQ: EN-4804 … motivo=rejected`; sin reintentos, 2 752 reentregas en 5 s |
| 4 | `./despacho.sh` con cuatro despachos | `EN-4903` entregado al tercer intento; `EN-4904` a `DLQ` tras 4 entregas con esperas de 0,5, 1 y 2 s |
| 5 | `flujo-rabbit.jar` y `flujo-kafka.jar` | Mismo registro de funciones; DLQ `envios.avisos.sms.dlq` y tópico `error.envios.avisos.sms` |
| 6 | `./gradlew --no-daemon test` en `sb11` y en `flujo` | 3 pruebas de integración y 2 de funciones `PASSED` |

```text
$ ./gradlew --no-daemon test
MensajeriaIT > rabbitMandaALaDlqTrasTresIntentos() PASSED
MensajeriaIT > rabbitEnrutaPorPatronYDevuelveLoQueNoTieneRuta() PASSED
MensajeriaIT > artemisReentregaYLuegoMandaALaDlq() PASSED
BUILD SUCCESSFUL in 1m 19s
```

```text
$ ./gradlew --no-daemon test
FuncionesEntregaTest > unaEntregaProduceUnAviso() PASSED
FuncionesEntregaTest > unEnvioEnRutaNoProduceNada() PASSED
BUILD SUCCESSFUL in 28s
```

**Entregables:**
- los proyectos `sb11` y `flujo` con `servicios.sh`;
- la topología de RabbitMQ en beans y la configuración de Artemis documentada;
- las pruebas `MensajeriaIT` y `FuncionesEntregaTest` en verde;
- una tabla que diga, para cada consumidor, qué pasa con un mensaje que falla siempre y dónde se revisa.

**Para ir más lejos:** expón en `GET /api/etiquetas/lote/{id}` el avance de cada lote y publica un evento «lote
terminado» en el exchange `envios.novedades`.
