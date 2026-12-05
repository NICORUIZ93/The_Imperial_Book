# Módulo 10: Kafka con Spring Boot

**Entorno comprobado para esta edición (2026-11-25):** Linux x86_64 (Ubuntu 24.04, 2 núcleos), OpenJDK 25.0.5.1,
Gradle 9.9.2 con Kotlin DSL, Spring Boot 4.2.0, Spring Framework 7.1.0, Spring for Apache Kafka 4.2.0,
`kafka-clients` 4.4.0, Apache Avro 1.12.2 y los serializadores de Apicurio 3.3.5. Servicios en Docker: broker
`apache/kafka-native:latest` (imagen publicada el 2026-06-17) en modo KRaft con un solo nodo, `postgres:17-alpine` y
`apicurio/apicurio-registry:3.3.5`. Todo lo que ves se ejecutó de verdad: la API en el puerto 8300, Kafka en 54300,
PostgreSQL en 54301 y el registro de esquemas en 54302, más 4 pruebas con Testcontainers. Límites honestos: el
broker tiene una sola réplica, así que no verás una caída de líder ni réplicas desincronizadas. Las horas, los
`eventoId` y los tiempos de arranque cambian en cada corrida; los números de partición no.

Hasta ahora tus servicios se hablaban por HTTP: uno pregunta y espera la respuesta. En una empresa de envíos eso no
alcanza. Cuando una guía cambia de estado, lo necesitan saber el rastreo, la facturación, las notificaciones y la
bodega, y ninguno debe frenar al otro. Kafka resuelve eso con un registro de eventos que muchos leen a su ritmo.
Este módulo construye ese flujo sobre la API de envíos y entregas, y lo rompe a propósito para ver cada falla real.

**Al terminar este módulo podrás:**
- publicar eventos con `KafkaTemplate` y consumirlos con `@KafkaListener`, eligiendo la clave para conservar el orden por guía;
- calcular en qué partición cae una clave y explicar por qué agregar particiones rompe ese cálculo;
- configurar reintentos con espera exponencial, separar errores transitorios de permanentes y enviar lo irrecuperable a una DLT;
- evitar que un mensaje ilegible bloquee una partición con `ErrorHandlingDeserializer`;
- implementar el patrón outbox con PostgreSQL y una inbox que absorbe duplicados reales;
- evolucionar un esquema Avro con reglas de compatibilidad en un registro de esquemas y detectar cambios que rompen consumidores.

**Esquema del módulo:** Tema 1 (productor, consumidor y claves de partición) → Tema 2 (idempotencia, reintentos y
DLT) → Tema 3 (outbox, inbox y duplicados reales) → Tema 4 (evolución de esquemas y registro de esquemas) →
Proyecto 10.

**Qué necesitas saber antes:** **validación con Bean Validation** (Módulo 2, Tema 2) y **manejo centralizado de
errores** (Módulo 2, Tema 3); **`JdbcClient`** (Módulo 3, Tema 2) y **`@Transactional`** (Módulo 3, Tema 3);
**migraciones con Flyway** (Módulo 4, Tema 4); **Testcontainers** (Módulo 6, Tema 5); **`@Scheduled`** (Módulo 8,
Tema 1); **eventos locales y transaccionales** (Módulo 8, Tema 2); **reintentos con `@Retryable`** (Módulo 9,
Tema 4). Del curso de Java, **hilos y `CompletableFuture`** (Java, Módulo 5, Temas 1 y 2).

**Qué no se repite:** cómo se instala Docker, cómo funciona `@Transactional` por dentro (proxies y gestor de
transacciones) ni cómo se escribe una migración de Flyway. Tampoco se cubre Kafka Streams ni la operación de un
clúster de varios nodos: aquí el foco es la aplicación Spring que produce y consume.

**Prepara el proyecto:** genera el proyecto con Spring Initializr desde la terminal. Las dependencias `kafka`,
`data-jdbc`, `postgresql`, `flyway` y `testcontainers` traen el starter de Kafka, el acceso a datos y las pruebas
con contenedores.

```text
$ curl -s https://start.spring.io/starter.zip -d type=gradle-project-kotlin -d language=java -d bootVersion=4.2.0 -d javaVersion=25 -d groupId=com.academia -d artifactId=sb10 -d packageName=com.academia.envios -d dependencies=web,validation,actuator,kafka,data-jdbc,postgresql,flyway,testcontainers -o sb10.zip && unzip -o -q sb10.zip -d sb10 && find sb10 -type f | sort
sb10/.gitattributes
sb10/.gitignore
sb10/HELP.md
sb10/build.gradle.kts
sb10/gradle/wrapper/gradle-wrapper.jar
sb10/gradle/wrapper/gradle-wrapper.properties
sb10/gradlew
sb10/gradlew.bat
sb10/settings.gradle.kts
sb10/src/main/java/com/academia/envios/Sb10Application.java
sb10/src/main/resources/application.properties
sb10/src/test/java/com/academia/envios/Sb10ApplicationTests.java
sb10/src/test/java/com/academia/envios/TestSb10Application.java
sb10/src/test/java/com/academia/envios/TestcontainersConfiguration.java
```

Este es el `build.gradle.kts` final del laboratorio. A lo generado se le agregó el serializador Avro de Apicurio
(Tema 4) y el registro de cada prueba en la consola:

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

dependencies {
	implementation("org.springframework.boot:spring-boot-starter-actuator")
	implementation("org.springframework.boot:spring-boot-starter-data-jdbc")
	implementation("org.springframework.boot:spring-boot-starter-flyway")
	implementation("org.springframework.boot:spring-boot-starter-kafka")
	implementation("org.springframework.boot:spring-boot-starter-validation")
	implementation("org.springframework.boot:spring-boot-starter-webmvc")
	implementation("org.flywaydb:flyway-database-postgresql")
	implementation("io.apicurio:apicurio-registry-avro-serde-kafka:3.3.5")
	runtimeOnly("org.postgresql:postgresql")
	testImplementation("org.springframework.boot:spring-boot-starter-actuator-test")
	testImplementation("org.springframework.boot:spring-boot-starter-data-jdbc-test")
	testImplementation("org.springframework.boot:spring-boot-starter-flyway-test")
	testImplementation("org.springframework.boot:spring-boot-starter-kafka-test")
	testImplementation("org.springframework.boot:spring-boot-starter-validation-test")
	testImplementation("org.springframework.boot:spring-boot-starter-webmvc-test")
	testImplementation("org.springframework.boot:spring-boot-testcontainers")
	testImplementation("org.testcontainers:testcontainers-junit-jupiter")
	testImplementation("org.testcontainers:testcontainers-kafka")
	testImplementation("org.testcontainers:testcontainers-postgresql")
	testRuntimeOnly("org.junit.platform:junit-platform-launcher")
}

tasks.withType<Test> {
	useJUnitPlatform()
	testLogging {
		events("passed", "failed")   // una línea por prueba en la consola
	}
}
```

Agrega `gradle.properties` con `org.gradle.jvmargs=-Xmx1g` para que Gradle no pida más memoria de la que tienes.
Levanta los tres servicios con este script. El broker usa KRaft: él mismo guarda sus metadatos, sin ZooKeeper.

```bash
#!/bin/bash
# servicios.sh — Kafka (KRaft, un nodo), PostgreSQL 17 y Apicurio Registry para el Módulo 10
docker run -d --name sb10-kafka \
  -p 54300:9092 \
  -e KAFKA_NODE_ID=1 \
  -e KAFKA_PROCESS_ROLES=broker,controller \
  -e KAFKA_LISTENERS=PLAINTEXT://:9092,CONTROLLER://:9093 \
  -e KAFKA_ADVERTISED_LISTENERS=PLAINTEXT://localhost:54300 \
  -e KAFKA_CONTROLLER_LISTENER_NAMES=CONTROLLER \
  -e KAFKA_LISTENER_SECURITY_PROTOCOL_MAP=CONTROLLER:PLAINTEXT,PLAINTEXT:PLAINTEXT \
  -e KAFKA_CONTROLLER_QUORUM_VOTERS=1@localhost:9093 \
  -e KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR=1 \
  -e KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR=1 \
  -e KAFKA_TRANSACTION_STATE_LOG_MIN_ISR=1 apache/kafka-native:latest
docker run -d --name sb10-pg \
  -p 54301:5432 -e POSTGRES_PASSWORD=envios -e POSTGRES_USER=envios -e POSTGRES_DB=envios postgres:17-alpine
docker run -d --name sb10-registro \
  -p 54302:8080 -m 700m apicurio/apicurio-registry:3.3.5
```

La configuración de la aplicación queda así. Cada bloque se explica en el tema donde se usa:

```yaml
spring:
  application:
    name: sb10-envios
  threads:
    virtual:
      enabled: false
  datasource:
    url: jdbc:postgresql://localhost:54301/envios
    username: envios
    password: envios
  kafka:
    bootstrap-servers: localhost:54300
    producer:
      # la clave es la guía (texto); el valor, el evento en JSON
      key-serializer: org.apache.kafka.common.serialization.StringSerializer
      value-serializer: org.springframework.kafka.support.serializer.JacksonJsonSerializer
      acks: all
    consumer:
      auto-offset-reset: earliest
      key-deserializer: org.apache.kafka.common.serialization.StringDeserializer
      # ErrorHandlingDeserializer envuelve al de JSON: un mensaje ilegible pasa al manejador de errores
      # (y de ahí a la DLT) en vez de bloquear la partición para siempre
      value-deserializer: org.springframework.kafka.support.serializer.ErrorHandlingDeserializer
      properties:
        spring.deserializer.value.delegate.class: org.springframework.kafka.support.serializer.JacksonJsonDeserializer
        spring.json.trusted.packages: com.academia.envios.eventos
  mvc:
    problemdetails:
      enabled: true
server:
  port: 8300
academia:
  registro:
    url: http://localhost:54302/apis/registry/v3
  outbox:
    fallar-antes-de-marcar: false
logging:
  level:
    root: warn
    com.academia: info
```

```text
$ ./gradlew --no-daemon -q --version | grep -E '^(Gradle|Kotlin|Launcher JVM|OS)' ; java -version 2>&1 | head -1
Gradle 9.9.2
Kotlin:        2.4.21
Launcher JVM:  21.0.13.1 (Ubuntu 21.0.13.1+2-1-24.04.1-Ubuntu)
OS:            Linux 6.18.44-fc-v880 amd64
openjdk version "25.0.5.1" 2026-11-17
```

Gradle arranca con el JDK 21 del sistema, pero compila y ejecuta con el JDK 25 que pide la *toolchain* del
`build.gradle.kts`. Compila y arranca con `./gradlew --no-daemon bootJar` y
`java -jar build/libs/sb10-0.0.1-SNAPSHOT.jar`.

## Aprende construyendo

### Tema 1: Productor, consumidor y claves de partición · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- publicar un evento de envío con `KafkaTemplate` y esperar la confirmación del broker;
- consumirlo con `@KafkaListener` en un grupo de consumidores con varios hilos;
- predecir la partición de una clave con la misma fórmula que usa el productor de Kafka;
- diagnosticar un mensaje que el consumidor no puede leer y evitar que bloquee la partición.

**Conceptos clave:** tópico, partición, offset, clave del mensaje, productor, consumidor, grupo de consumidores, KafkaTemplate, KafkaListener, ErrorHandlingDeserializer

#### El problema
La guía `EN-4471` pasa por `REGISTRADO`, `EN_RUTA` y `ENTREGADO` en pocos minutos. La pantalla de rastreo, la
facturación y las notificaciones necesitan esos cambios, en ese orden. Si la API llama por HTTP a los tres
servicios, una caída de uno frena a todos. ¿Cómo publicas el cambio una sola vez, dejas que cada servicio lo lea a su
ritmo y garantizas que nadie vea `ENTREGADO` antes que `EN_RUTA`?

#### Glosario del tema

**tópico**
- **Definición técnica:** nombre lógico de un flujo de registros en Kafka; los productores escriben en él y los consumidores leen de él.
- **En palabras sencillas:** un cuaderno con nombre donde se anotan sucesos, uno debajo del otro, sin borrar.
- **Dónde se rompe la comparación:** un cuaderno se lee entero; un tópico está partido en varias particiones que se leen por separado.
- **Ejemplo:** `envios.eventos` guarda cada cambio de estado de las guías.
- **Error típico:** usar un tópico que nadie creó y ver `UNKNOWN_TOPIC_OR_PARTITION` en los registros del consumidor.

**partición**
- **Definición técnica:** secuencia ordenada e inmutable de registros dentro de un tópico; es la unidad de paralelismo y de orden de Kafka.
- **En palabras sencillas:** cada una de las filas de una bodega; dentro de una fila el orden se respeta, entre filas no.
- **Dónde se rompe la comparación:** en una bodega puedes cambiar de fila un paquete; en Kafka un registro escrito no se mueve.
- **Ejemplo:** `envios.eventos` tiene 3 particiones, numeradas 0, 1 y 2.
- **Error típico:** esperar orden global en el tópico: solo existe orden dentro de cada partición.

**offset**
- **Definición técnica:** número entero que identifica la posición de un registro dentro de su partición; crece de uno en uno desde 0.
- **En palabras sencillas:** el número de renglón del cuaderno.
- **Dónde se rompe la comparación:** el renglón 5 de la partición 0 y el renglón 5 de la partición 2 son registros distintos.
- **Ejemplo:** `{"guia":"EN-4471","particion":2,"offset":5}` es el sexto registro de la partición 2.
- **Error típico:** comparar offsets de particiones diferentes para decidir qué ocurrió primero.

**clave del mensaje**
- **Definición técnica:** campo opcional de cada registro; el particionador por defecto calcula `murmur2(clave) % particiones` para elegir la partición.
- **En palabras sencillas:** la etiqueta que decide en qué fila de la bodega cae el paquete.
- **Dónde se rompe la comparación:** dos etiquetas distintas pueden caer en la misma fila; la clave no reparte de forma pareja.
- **Ejemplo:** con clave `EN-4471`, todos los eventos de esa guía van a la partición 2.
- **Error típico:** publicar sin clave: los eventos de una guía se reparten y pierden su orden.

**productor**
- **Definición técnica:** cliente de Kafka que serializa registros, elige su partición y los envía al broker líder de esa partición.
- **En palabras sencillas:** quien escribe en el cuaderno.
- **Dónde se rompe la comparación:** no escribe al instante: junta registros en lotes y los envía después de unos milisegundos.
- **Ejemplo:** la API de envíos es productora de `envios.eventos`.
- **Error típico:** no revisar el resultado del envío y perder un error de red sin enterarse.

**consumidor**
- **Definición técnica:** cliente que pide registros al broker con `poll`, los procesa y guarda (*commit*) el offset hasta donde llegó.
- **En palabras sencillas:** quien lee el cuaderno y deja un separador en el último renglón leído.
- **Dónde se rompe la comparación:** leer no borra nada; otro lector puede leer los mismos renglones.
- **Ejemplo:** `ConsumidorSeguimiento` lee `envios.eventos` y actualiza el rastreo.
- **Error típico:** hacer un trabajo largo dentro del listener y pasarse de `max.poll.interval.ms` (5 minutos por defecto).

**grupo de consumidores**
- **Definición técnica:** conjunto de consumidores con el mismo `group.id` que se reparten las particiones de un tópico; cada partición la lee un solo miembro del grupo.
- **En palabras sencillas:** un equipo de lectores que se divide las filas; dos equipos distintos leen todo, cada uno por su lado.
- **Dónde se rompe la comparación:** si hay más lectores que filas, los sobrantes se quedan sin trabajo.
- **Ejemplo:** el grupo `seguimiento` con `concurrency = "3"` tiene un hilo por partición.
- **Error típico:** poner `concurrency = "10"` con 3 particiones y esperar 10 veces más velocidad.

**KafkaTemplate**
- **Definición técnica:** clase de Spring for Apache Kafka que envuelve un `Producer`; `send` devuelve un `CompletableFuture<SendResult>` con la partición y el offset asignados.
- **En palabras sencillas:** el bolígrafo que Spring te presta para escribir en Kafka sin manejar el productor a mano.
- **Dónde se rompe la comparación:** el bolígrafo no confirma que la tinta quedó; la confirmación llega después en el futuro.
- **Ejemplo:** `kafka.send("envios.eventos", "EN-4471", evento)`.
- **Error típico:** definir tu propio bean `KafkaTemplate`: Spring Boot deja de crear el suyo (`@ConditionalOnMissingBean`).

**KafkaListener**
- **Definición técnica:** anotación `@KafkaListener` que registra un método como punto final de un contenedor de escucha; Spring crea el consumidor, hace `poll` y llama al método por cada registro.
- **En palabras sencillas:** pegas la anotación y Spring te trae cada mensaje al método.
- **Dónde se rompe la comparación:** el método corre en un hilo del contenedor, no en el hilo de una petición HTTP.
- **Ejemplo:** `@KafkaListener(topics = "envios.eventos", groupId = "seguimiento", concurrency = "3")`.
- **Error típico:** olvidar `groupId` y no tener `spring.kafka.consumer.group-id`: el contenedor no arranca.

**ErrorHandlingDeserializer**
- **Definición técnica:** deserializador de Spring for Apache Kafka que delega en otro y, si falla, entrega el error al manejador de errores del contenedor en vez de lanzar la excepción dentro de `poll`.
- **En palabras sencillas:** un traductor que, si no entiende una carta, la aparta con una nota en lugar de detener toda la correspondencia.
- **Dónde se rompe la comparación:** la carta apartada no desaparece: alguien (la DLT) debe revisarla.
- **Ejemplo:** `value-deserializer: org.springframework.kafka.support.serializer.ErrorHandlingDeserializer` con el delegado `JacksonJsonDeserializer`.
- **Error típico:** no usarlo: un solo mensaje ilegible repite el mismo error miles de veces y bloquea la partición.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo

Piensa en la oficina de una transportadora. Cada vez que algo le pasa a un paquete, alguien lo anota en un libro de
novedades. Facturación, rastreo y atención al cliente pasan por el libro cuando pueden y leen desde donde se
quedaron. Nadie le pregunta nada a quien anotó; nadie borra lo que leyó.

Kafka es ese libro, llevado a una red de servidores. La API de envíos anota «`EN-4471` pasó a `EN_RUTA`» una vez. El
servicio de rastreo lo lee en milisegundos y el de facturación quizá una hora después. Si facturación se cae, al
volver sigue desde su separador, sin perder nada.

El libro tiene un problema de tamaño: una sola persona no alcanza a leerlo cuando hay miles de anotaciones por
segundo. Por eso Kafka lo parte en varias **particiones**. Cada lector de un equipo toma una partición y avanzan en
paralelo. El precio es que el orden solo se cumple dentro de cada partición.

Para que los eventos de una misma guía no se desordenen, todos deben caer en la misma partición. Eso lo decide la
**clave**: si usas el número de guía como clave, todos los eventos de `EN-4471` van juntos y se leen en orden.

##### 2. Definición formal y vocabulario

La documentación de Apache Kafka define un **tópico** como un registro (*log*) de eventos particionado y replicado.
Cada **partición** es una secuencia ordenada e inmutable; cada registro recibe un **offset** creciente. Un registro
tiene clave, valor, cabeceras y marca de tiempo. El broker no interpreta el valor: para él son bytes.

Un **productor** serializa clave y valor a bytes con un `Serializer` y elige partición. En `kafka-clients` 4.4.0,
para una clave no nula, el método `BuiltInPartitioner.partitionForKey` devuelve
`Utils.toPositive(Utils.murmur2(serializedKey)) % numPartitions`. Lo verificaste en el código fuente de la
dependencia; el laboratorio reproduce esa fórmula con `CalcularParticion.java`.

Un **consumidor** se une a un **grupo de consumidores** con su `group.id`. El coordinador del grupo reparte las
particiones entre los miembros. El consumidor guarda su avance con un *commit* del offset en el tópico interno
`__consumer_offsets`. Si un miembro muere, sus particiones pasan a otro: eso se llama **rebalanceo**.

Spring for Apache Kafka agrega dos piezas. **`KafkaTemplate`** es la fachada del productor. Un **contenedor de
escucha** (`ConcurrentMessageListenerContainer`) es la fachada del consumidor: hace el bucle de `poll`, llama a tu
método `@KafkaListener` y confirma offsets. Spring Boot autoconfigura ambos a partir de `spring.kafka.*`.

##### 3. Cómo funciona por dentro, paso a paso

Sigue el viaje de un evento desde la petición HTTP hasta el listener:

```mermaid
sequenceDiagram
  participant API as EventosController
  participant T as KafkaTemplate
  participant P as Productor (kafka-clients)
  participant B as Broker (líder p2)
  participant C as Contenedor de escucha
  participant L as ConsumidorSeguimiento
  API->>T: send("envios.eventos", "EN-4471", evento)
  T->>P: ProducerRecord
  P->>P: serializa clave y valor, murmur2("EN-4471") % 3 = 2
  P->>B: lote para la partición 2 (acks=all)
  B-->>P: offset 5
  P-->>API: CompletableFuture completo (partición 2, offset 5)
  C->>B: poll() del grupo «seguimiento»
  B-->>C: registros de la partición 2 desde el último commit
  C->>L: alRecibir(registro)
  C->>B: commit del offset al terminar el lote
```

Primero, Spring Boot lee `spring.kafka.producer.*` y crea un `DefaultKafkaProducerFactory` y un `KafkaTemplate`.
`KafkaAdmin`, también autoconfigurado, busca beans `NewTopic` al arrancar y crea los tópicos que falten:

```java
@Bean
NewTopic eventos() {
    return TopicBuilder.name(EVENTOS).partitions(3).replicas(1).build();
}
```

Segundo, `kafka.send(tópico, clave, valor)` no viaja de inmediato. El productor serializa la clave con
`StringSerializer` y el valor con `JacksonJsonSerializer`, que usa Jackson 3. Luego calcula la partición y deja el
registro en un acumulador. En `kafka-clients` 4.4.0, `linger.ms` vale 5 por defecto: el productor espera hasta 5 ms
para juntar más registros en el mismo lote.

Tercero, un hilo de red envía el lote al broker líder de la partición. Con `acks=all` el broker responde solo cuando
todas las réplicas sincronizadas guardaron el lote. La respuesta trae el offset y completa el `CompletableFuture`.
En `EventosController` llamas `.get()` para responder `202` con la partición real.

Cuarto, del lado del consumidor, `concurrency = "3"` crea tres `KafkaMessageListenerContainer`, cada uno con su
propio consumidor y su hilo. Los tres se unen al grupo `seguimiento` y el coordinador les asigna una partición a cada
uno. Por eso los hilos se llaman `…#1-0-C-1`, `…#1-1-C-1` y `…#1-2-C-1`.

Quinto, cada hilo hace `poll`, recibe hasta 500 registros (`max.poll.records`) y los deserializa. Llama a tu método
una vez por registro, en orden. Al terminar el lote confirma el offset: el modo de confirmación por defecto de
Spring es `BATCH` y `enable.auto.commit` queda en `false`. Si la aplicación muere a mitad de lote, al volver relee
desde el último commit.

##### 4. Reglas, variantes y casos límite

El orden se garantiza solo dentro de una partición y solo para registros con la misma clave. Si cambias el número
de particiones, la fórmula `murmur2 % n` cambia de resultado. Con 3 particiones `EN-4472` cae en la 2; con 6 cae en
la 5. Los eventos viejos quedan en la 2 y los nuevos en la 5, y dos hilos pueden procesarlos fuera de orden.

La clave no reparte de forma pareja con pocas claves. En la corrida real, `EN-4471`, `EN-4472` y `EN-4473` cayeron
las tres en la partición 2. Dos de los tres hilos quedaron ociosos. La distribución mejora con miles de guías.

Un registro con clave nula no usa el hash. El particionador lo pega a una partición mientras llena un lote y luego
cambia de partición. Sirve para registros sin relación de orden, nunca para el historial de una guía.

El número útil de hilos de un grupo es, como máximo, el número de particiones. `concurrency` mayor deja hilos sin
partición. Dos grupos distintos, en cambio, leen todos los registros cada uno: rastreo y facturación no se estorban.

`auto-offset-reset: earliest` solo aplica cuando el grupo no tiene offset guardado. El valor por defecto del cliente
es `latest`: un grupo nuevo empezaría en el final y no vería los eventos ya escritos.

Desde Spring for Apache Kafka 4.0, las clases de JSON para Jackson 3 son `JacksonJsonSerializer` y
`JacksonJsonDeserializer`. Las antiguas `JsonSerializer` y `JsonDeserializer` quedaron deprecadas para eliminarse.
El deserializador solo crea clases de paquetes de confianza (`spring.json.trusted.packages`), además de `java.util`
y `java.lang`.

##### 5. Relación con lo que ya sabes y lo que viene

En el Módulo 8, Tema 2, publicaste eventos locales con `ApplicationEventPublisher`. Esos eventos viven en la memoria
de una sola JVM: si la aplicación se apaga, se pierden, y otro servicio no los ve. Kafka saca el evento del proceso,
lo guarda en disco y lo deja disponible para cualquier servicio.

La diferencia con una llamada HTTP del Módulo 8, Tema 6, es el acoplamiento en el tiempo. Con HTTP, el que llama
espera y falla si el otro está caído. Con Kafka, el productor solo necesita al broker. Los consumidores pueden estar
caídos y ponerse al día después.

El Tema 2 trata lo que pasa cuando el listener lanza una excepción: reintentos y la DLT. El Tema 3 resuelve cómo
guardar en la base de datos y publicar en Kafka sin perder ni duplicar eventos. El Tema 4 cambia el formato JSON por
Avro, con un contrato que se puede evolucionar sin romper consumidores.

#### Problema resuelto 1.1
Publica el recorrido de tres guías por la API y comprueba en qué partición cae cada evento y qué hilo lo procesa.

**Razonamiento:**
1. El evento es un `record` validado: guía con formato `EN-####`, tipo, ciudad y un `eventoId` único.
2. La clave del registro es la guía; así todos los eventos de una guía van a la misma partición.
3. La API espera la confirmación del broker y devuelve partición y offset, para que puedas verlos.
4. El consumidor registra partición, offset, clave y nombre del hilo de cada registro.

```java
package com.academia.envios.eventos;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import java.time.Instant;
import java.util.UUID;

/** Un hecho que ya ocurrió con una guía: se registró, salió a ruta, se entregó… */
public record EventoEnvio(
        UUID eventoId,                                   // identidad del evento (sirve para deduplicar)
        @NotBlank @Pattern(regexp = "EN-\\d{4}") String guia,
        @NotBlank String tipo,                           // REGISTRADO, EN_RUTA, ENTREGADO…
        @NotBlank String ciudad,
        Instant ocurridoEn) {

    public static EventoEnvio nuevo(String guia, String tipo, String ciudad) {
        return new EventoEnvio(UUID.randomUUID(), guia, tipo, ciudad, Instant.now());
    }
}
```

```java
package com.academia.envios.eventos;

import org.apache.kafka.clients.admin.NewTopic;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;

/** KafkaAdmin (autoconfigurado por Spring Boot) crea estos tópicos al arrancar si no existen. */
@Configuration
public class TopicosConfig {

    public static final String EVENTOS = "envios.eventos";
    public static final String NOTIFICACIONES = "envios.notificaciones";
    public static final String REGISTRADOS = "envios.registrados";

    @Bean
    NewTopic eventos() {
        return TopicBuilder.name(EVENTOS).partitions(3).replicas(1).build();
    }

    @Bean
    NewTopic eventosDlt() {
        return TopicBuilder.name(EVENTOS + "-dlt").partitions(3).replicas(1).build();
    }

    @Bean
    NewTopic registrados() {
        return TopicBuilder.name(REGISTRADOS).partitions(3).replicas(1).build();
    }

    @Bean
    NewTopic registradosAvro() {
        return TopicBuilder.name("envios.registrados.avro").partitions(3).replicas(1).build();
    }

    @Bean
    NewTopic notificaciones() {
        return TopicBuilder.name(NOTIFICACIONES).partitions(1).replicas(1).build();
    }

    @Bean
    NewTopic notificacionesDlt() {
        // mismo número de particiones que el original: el recuperador publica en la misma partición
        return TopicBuilder.name(NOTIFICACIONES + "-dlt").partitions(1).replicas(1).build();
    }
}
```

```java
package com.academia.envios.eventos;

import java.util.concurrent.CompletableFuture;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.support.SendResult;
import org.springframework.stereotype.Component;

@Component
public class PublicadorEventos {

    private static final Logger log = LoggerFactory.getLogger(PublicadorEventos.class);
    private final KafkaTemplate<String, EventoEnvio> kafka;

    public PublicadorEventos(KafkaTemplate<String, EventoEnvio> kafka) {
        this.kafka = kafka;
    }

    /** La clave es la guía: todos los eventos de una guía caen en la misma partición y conservan su orden. */
    public CompletableFuture<SendResult<String, EventoEnvio>> publicar(EventoEnvio evento) {
        return kafka.send(TopicosConfig.EVENTOS, evento.guia(), evento)
                .whenComplete((r, error) -> {
                    if (error != null) {
                        log.error("no se publicó {} de {}: {}", evento.tipo(), evento.guia(), error.getMessage());
                    } else {
                        log.info("publicado {} {} -> partición {} offset {}", evento.guia(), evento.tipo(),
                                r.getRecordMetadata().partition(), r.getRecordMetadata().offset());
                    }
                });
    }
}
```

```java
package com.academia.envios.eventos;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/eventos")
public class EventosController {

    public record NuevoEvento(@NotBlank @Pattern(regexp = "EN-\\d{4}") String guia,
                              @NotBlank String tipo, @NotBlank String ciudad) {}

    private final PublicadorEventos publicador;

    public EventosController(PublicadorEventos publicador) {
        this.publicador = publicador;
    }

    /** Espera la confirmación del broker (acks=all) antes de responder: 202 con partición y offset. */
    @PostMapping
    public ResponseEntity<Map<String, Object>> publicar(@Valid @RequestBody NuevoEvento pedido) throws Exception {
        var resultado = publicador.publicar(EventoEnvio.nuevo(pedido.guia(), pedido.tipo(), pedido.ciudad())).get();
        var meta = resultado.getRecordMetadata();
        return ResponseEntity.accepted().body(Map.of(
                "guia", pedido.guia(), "particion", meta.partition(), "offset", meta.offset()));
    }
}
```

```java
package com.academia.envios.eventos;

import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.support.KafkaHeaders;
import org.springframework.messaging.handler.annotation.Header;
import org.springframework.stereotype.Component;

/** Grupo «seguimiento»: actualiza la pantalla de rastreo. Tres hilos, uno por partición. */
@Component
public class ConsumidorSeguimiento {

    private static final Logger log = LoggerFactory.getLogger(ConsumidorSeguimiento.class);

    @KafkaListener(topics = TopicosConfig.EVENTOS, groupId = "seguimiento", concurrency = "3")
    public void alRecibir(ConsumerRecord<String, EventoEnvio> registro) {
        EventoEnvio e = registro.value();
        log.info("seguimiento p{} o{} clave={} {} en {} [{}]", registro.partition(), registro.offset(),
                registro.key(), e.tipo(), e.ciudad(), Thread.currentThread().getName());
    }

    /** Mensajes que no se pudieron leer: se leen como bytes crudos para no volver a fallar. */
    @KafkaListener(topics = TopicosConfig.EVENTOS + "-dlt", groupId = "seguimiento-dlt",
            properties = "value.deserializer=org.apache.kafka.common.serialization.ByteArrayDeserializer")
    public void ilegible(ConsumerRecord<String, byte[]> registro,
                         @Header(KafkaHeaders.DLT_EXCEPTION_FQCN) String excepcion,
                         @Header(KafkaHeaders.DLT_ORIGINAL_OFFSET) long offsetOriginal) {
        log.error("DLT seguimiento: clave={} offset original {} ({} bytes) por {}", registro.key(), offsetOriginal,
                registro.value().length, excepcion.substring(excepcion.lastIndexOf('.') + 1));
    }
}
```

```bash
#!/bin/bash
# demo-tema1.sh — publica el recorrido de tres guías y deja que el grupo «seguimiento» los consuma
for paso in "EN-4471 REGISTRADO Bogotá" "EN-4472 REGISTRADO Medellín" "EN-4473 REGISTRADO Cali" \
            "EN-4471 EN_RUTA Bogotá" "EN-4472 EN_RUTA Medellín" "EN-4471 ENTREGADO Bogotá" \
            "EN-4473 EN_RUTA Cali" "EN-4472 ENTREGADO Medellín" "EN-4473 ENTREGADO Cali"; do
  set -- $paso
  curl -s -X POST localhost:8300/api/eventos -H 'Content-Type: application/json' \
       -d "{\"guia\":\"$1\",\"tipo\":\"$2\",\"ciudad\":\"$3\"}"; echo
done
```

```text
$ ./demo-tema1.sh
{"particion":2,"guia":"EN-4471","offset":0}
{"particion":2,"guia":"EN-4472","offset":1}
{"particion":2,"guia":"EN-4473","offset":2}
{"particion":2,"guia":"EN-4471","offset":3}
{"particion":2,"guia":"EN-4472","offset":4}
{"particion":2,"guia":"EN-4471","offset":5}
{"particion":2,"guia":"EN-4473","offset":6}
{"particion":2,"guia":"EN-4472","offset":7}
{"particion":2,"guia":"EN-4473","offset":8}
```

Registro de la aplicación (hora, nivel, hilo, clase y mensaje):

```text
21:24:37.954 INFO [ntainer#1-2-C-1] c.a.e.eventos.ConsumidorSeguimiento: seguimiento p2 o0 clave=EN-4471 REGISTRADO en Bogotá [contenedor#1-2-C-1]
21:24:37.955 INFO [ntainer#1-2-C-1] c.a.e.eventos.ConsumidorSeguimiento: seguimiento p2 o1 clave=EN-4472 REGISTRADO en Medellín [contenedor#1-2-C-1]
21:24:38.019 INFO [ntainer#1-2-C-1] c.a.e.eventos.ConsumidorSeguimiento: seguimiento p2 o2 clave=EN-4473 REGISTRADO en Cali [contenedor#1-2-C-1]
21:24:38.019 INFO [ntainer#1-2-C-1] c.a.e.eventos.ConsumidorSeguimiento: seguimiento p2 o3 clave=EN-4471 EN_RUTA en Bogotá [contenedor#1-2-C-1]
21:24:38.019 INFO [ntainer#1-2-C-1] c.a.e.eventos.ConsumidorSeguimiento: seguimiento p2 o4 clave=EN-4472 EN_RUTA en Medellín [contenedor#1-2-C-1]
21:24:38.020 INFO [ntainer#1-2-C-1] c.a.e.eventos.ConsumidorSeguimiento: seguimiento p2 o5 clave=EN-4471 ENTREGADO en Bogotá [contenedor#1-2-C-1]
21:24:38.020 INFO [ntainer#1-2-C-1] c.a.e.eventos.ConsumidorSeguimiento: seguimiento p2 o6 clave=EN-4473 EN_RUTA en Cali [contenedor#1-2-C-1]
21:24:38.020 INFO [ntainer#1-2-C-1] c.a.e.eventos.ConsumidorSeguimiento: seguimiento p2 o7 clave=EN-4472 ENTREGADO en Medellín [contenedor#1-2-C-1]
21:24:38.020 INFO [ntainer#1-2-C-1] c.a.e.eventos.ConsumidorSeguimiento: seguimiento p2 o8 clave=EN-4473 ENTREGADO en Cali [contenedor#1-2-C-1]
```

**Explicación por partes.**
- `TopicosConfig`: `KafkaAdmin` crea `envios.eventos` con 3 particiones al arrancar. También declara los tópicos de
  los Temas 2 a 4.
- `PublicadorEventos.publicar`: `send` devuelve un `CompletableFuture`; `whenComplete` registra el éxito o el error
  sin bloquear. El controlador sí bloquea con `.get()` porque necesita responder con la partición.
- La salida de la API muestra la sorpresa: las tres guías cayeron en la partición 2. Los offsets van de 0 a 8 en el
  orden de llegada.
- El registro del consumidor muestra un solo hilo (`#1-2-C-1`) trabajando. Los eventos de cada guía salen en orden:
  `EN-4471` pasa por `REGISTRADO` (o0), `EN_RUTA` (o3) y `ENTREGADO` (o5).

Para entender el reparto, `CalcularParticion.java` aplica la misma fórmula del productor a diez guías:

```java
// CalcularParticion.java — reproduce la regla del particionador por defecto de Kafka para claves no nulas:
// partición = toPositive(murmur2(bytes de la clave)) % número de particiones
import org.apache.kafka.common.utils.Utils;
import java.nio.charset.StandardCharsets;

public class CalcularParticion {
    public static void main(String[] args) {
        int particiones = Integer.parseInt(args[0]);
        for (int n = 4471; n <= 4480; n++) {
            String guia = "EN-" + n;
            int hash = Utils.murmur2(guia.getBytes(StandardCharsets.UTF_8));
            System.out.printf("%s -> partición %d%n", guia, Utils.toPositive(hash) % particiones);
        }
    }
}
```

```text
$ CP=$(find ~/.gradle -name kafka-clients-4.4.0.jar -o -name slf4j-api-2.0.20.jar | paste -sd:) && java -cp $CP herramientas/CalcularParticion.java 3 2>/dev/null
EN-4471 -> partición 2
EN-4472 -> partición 2
EN-4473 -> partición 2
EN-4474 -> partición 0
EN-4475 -> partición 0
EN-4476 -> partición 0
EN-4477 -> partición 1
EN-4478 -> partición 0
EN-4479 -> partición 2
EN-4480 -> partición 0
```

Con guías que caen en particiones distintas, cada partición tiene su propio hilo:

```text
$ for g in EN-4474 EN-4477 EN-4479; do ./publicar-evento.sh $g REGISTRADO Barranquilla; done
{"particion":0,"guia":"EN-4474","offset":0}
{"particion":1,"guia":"EN-4477","offset":0}
{"particion":2,"guia":"EN-4479","offset":9}
```

```text
21:24:49.933 INFO [ntainer#1-0-C-1] c.a.e.eventos.ConsumidorSeguimiento: seguimiento p0 o0 clave=EN-4474 REGISTRADO en Barranquilla
21:24:49.963 INFO [ntainer#1-1-C-1] c.a.e.eventos.ConsumidorSeguimiento: seguimiento p1 o0 clave=EN-4477 REGISTRADO en Barranquilla
21:24:50.011 INFO [ntainer#1-2-C-1] c.a.e.eventos.ConsumidorSeguimiento: seguimiento p2 o9 clave=EN-4479 REGISTRADO en Barranquilla
```

> **Error común.** Configurar el `JacksonJsonDeserializer` directo como `value-deserializer` y equivocarse en
> `spring.json.trusted.packages`. Se ejecutó la aplicación con `--spring.kafka.consumer.properties.spring.json.trusted.packages=com.academia.envios.dominio`
> (un paquete que no existe) y sin `ErrorHandlingDeserializer`. Al publicar `EN-4475`, el consumidor registró:
>
> ```text
> ERROR [ntainer#1-0-C-1] o.s.k.l.KafkaMessageListenerContainer    : Consumer exception
>
> java.lang.IllegalStateException: This error handler cannot process 'SerializationException's directly; please consider configuring an 'ErrorHandlingDeserializer' in the value and/or key deserializer
> Caused by: org.apache.kafka.common.errors.RecordDeserializationException: Error deserializing VALUE for partition envios.eventos-0 at offset 2. If needed, please seek past the record to continue consumption.
> Caused by: java.lang.IllegalArgumentException: The class 'com.academia.envios.eventos.EventoEnvio' is not in the trusted packages: [java.util, java.lang, com.academia.envios.dominio]. If you believe this class is safe to deserialize, add its package via the 'spring.json.trusted.packages' property or the 'addTrustedPackages()' method. Trusting all packages with '*' allows any type on the classpath to be deserialized, so list the specific packages you need instead.
> ```
>
> Lo grave no es el error, sino que se repite: en 10 segundos el registro acumuló 12 858 líneas `Consumer exception`.
> El offset 2 nunca se confirma y la partición 0 queda bloqueada. La corrección tiene dos partes: el paquete correcto
> (`com.academia.envios.eventos`) y el `ErrorHandlingDeserializer` del `application.yml`. Con él, la misma prueba
> manda el registro a `envios.eventos-dlt` y el listener de esa DLT informa:
> `DLT seguimiento: clave=EN-4475 offset original 2 (206 bytes) por DeserializationException`.

> **Error común.** Publicar con datos inválidos. La validación de Bean Validation corta la petición antes de llegar a
> Kafka:
>
> ```text
> $ curl -s -i -X POST localhost:8300/api/eventos -H 'Content-Type: application/json' -d '{"guia":"4471","tipo":"REGISTRADO","ciudad":""}'
> HTTP/1.1 400
> Content-Type: application/problem+json
> Transfer-Encoding: chunked
> Date: Thu, 26 Nov 2026 02:24:52 GMT
> Connection: close
>
> {"detail":"Invalid request content.","status":400,"title":"Bad Request"}
> ```

> **Buena práctica.** Usa como clave el identificador del agregado cuyo orden importa: la guía, no la ciudad ni el
> repartidor. Una clave por ciudad concentraría Bogotá en una sola partición y dejaría ociosas las demás.

> **Prevenir errores.** Crea los tópicos con `NewTopic` y un número de particiones pensado para el crecimiento.
> Aumentar particiones después mueve claves de partición (Ejercicio verificable 2). Disminuirlas no es posible.

> **Rendimiento.** El paralelismo de un grupo tiene techo: una partición, un hilo. Si el rastreo necesita 12 hilos,
> el tópico necesita al menos 12 particiones. Medir el retraso (*lag*) por partición dice si el grupo da abasto.

#### Checkpoint 1.1
Publicas `EN-4477 REGISTRADO` y luego `EN-4477 ENTREGADO`. ¿Pueden llegar al grupo `seguimiento` en orden invertido?

Respuesta: no. Tienen la misma clave, caen en la partición 1 y un solo hilo del grupo la lee en orden de offset.

#### Checkpoint 1.2
Agregas un segundo grupo, `facturacion`, que también escucha `envios.eventos`. ¿Le quita registros al grupo `seguimiento`?

Respuesta: no. Cada grupo guarda sus propios offsets y lee todos los registros. Solo los miembros de un mismo grupo se reparten las particiones.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Levanta los servicios y la aplicación
Ejecuta `./servicios.sh`, compila con `./gradlew --no-daemon bootJar -x test` y arranca con
`java -jar build/libs/sb10-0.0.1-SNAPSHOT.jar`. Espera la línea `Started Sb10Application`.

#### Paso 2 · Publica el recorrido de tres guías
Ejecuta `./demo-tema1.sh`. Anota la partición de cada respuesta y compárala con la tabla de `CalcularParticion`.

#### Paso 3 · Reparte la carga
Publica con `./publicar-evento.sh` eventos de `EN-4474`, `EN-4477` y `EN-4479`. Comprueba en el registro que cada
partición la procesa un hilo distinto.

#### Paso 4 · Provoca el mensaje ilegible
Detén la aplicación y vuelve a arrancarla con
`--spring.kafka.consumer.properties.spring.json.trusted.packages=com.academia.envios.dominio`. Publica un evento y
busca `DLT seguimiento` en el registro. Luego cambia `value-deserializer` por `JacksonJsonDeserializer` directo y
repite: verás el bucle de `Consumer exception`. Deja la configuración como estaba.

#### Resumen
- Un **tópico** se divide en **particiones**; cada registro tiene un **offset** dentro de su partición.
- La **clave del mensaje** elige la partición con `murmur2(clave) % particiones`; misma clave, misma partición, mismo orden.
- Un **productor** junta registros en lotes; `KafkaTemplate.send` devuelve un `CompletableFuture` con partición y offset.
- Un **consumidor** de un **grupo de consumidores** recibe particiones exclusivas; `concurrency` mayor que las particiones no sirve.
- `@KafkaListener` crea contenedores que hacen `poll`, llaman a tu método y confirman offsets por lote.
- Sin **ErrorHandlingDeserializer**, un mensaje ilegible bloquea su partición con un error que se repite sin fin.

#### Ejercicio verificable 1
Básico. Con 3 particiones, ¿en qué partición caen `EN-4475` y `EN-4480`? Compruébalo con `CalcularParticion`.

Respuesta esperada: las dos en la partición 0 (`EN-4475 -> partición 0`, `EN-4480 -> partición 0`).

#### Ejercicio verificable 2
Intermedio. Ejecuta `CalcularParticion` con argumento `6`. ¿Qué guías de `EN-4471` a `EN-4480` cambian de partición
respecto a 3 particiones, y qué riesgo trae eso para `EN-4472`?

Respuesta esperada: cambian `EN-4472` (2 → 5), `EN-4476` (0 → 3) y `EN-4480` (0 → 3). Los eventos viejos de
`EN-4472` siguen en la partición 2 y los nuevos van a la 5: dos hilos distintos pueden procesarlos fuera de orden.

#### Ejercicio verificable 3
Reto. Cambia `concurrency = "3"` por `concurrency = "5"` y reinicia. ¿Cuántos hilos reciben registros?

Respuesta esperada: como máximo 3, uno por partición. Los otros dos consumidores se unen al grupo sin partición
asignada y no reciben nada.

#### En el trabajo
En una transportadora real, `envios.eventos` alimenta el rastreo público, la facturación, el centro de llamadas y
el lago de datos. Cada equipo tiene su grupo y su ritmo. Los equipos de plataforma fijan el número de particiones al
crear el tópico (24 o 48 es común) y vigilan el *lag* por grupo: un *lag* que crece indica un consumidor lento o
caído antes de que el cliente lo note.

</details>

### Tema 2: Idempotencia, reintentos y DLT · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- explicar qué garantiza el productor idempotente de Kafka y qué no garantiza;
- configurar `DefaultErrorHandler` con espera exponencial y un número máximo de reintentos;
- separar errores transitorios de permanentes con `addNotRetryableExceptions`;
- enviar los registros irrecuperables a una DLT con `DeadLetterPublishingRecoverer` y leer sus cabeceras de diagnóstico.

**Conceptos clave:** productor idempotente, entrega al menos una vez, DefaultErrorHandler, BackOff, error transitorio, error permanente, DLT, DeadLetterPublishingRecoverer

#### El problema
Cuando una guía se entrega, el servicio de notificaciones envía un SMS al destinatario. La pasarela de SMS falla a
veces: en Leticia responde a la tercera, en Mitú no responde nunca. Además llegan guías sin teléfono válido. Si el
listener lanza una excepción, ¿se pierde el SMS?, ¿se reintenta para siempre?, ¿se bloquean las demás guías?

#### Glosario del tema

**productor idempotente**
- **Definición técnica:** modo del productor (`enable.idempotence=true`, por defecto desde Kafka 3.0) en el que el broker descarta reenvíos del mismo lote usando un id de productor y un número de secuencia por partición.
- **En palabras sencillas:** si el cartero entrega dos veces la misma carta por un reenvío, la oficina reconoce el sello y guarda solo una.
- **Dónde se rompe la comparación:** solo cubre los reintentos internos del cliente; si tu código llama `send` dos veces, son dos cartas distintas.
- **Ejemplo:** en `kafka-clients` 4.4.0, `ProducerConfig` define `enable.idempotence` en `true`, `acks` en `all` y `retries` en `Integer.MAX_VALUE`.
- **Error típico:** creer que el productor idempotente vuelve idempotente al consumidor: no lo hace.

**entrega al menos una vez**
- **Definición técnica:** garantía en la que cada registro se procesa una o más veces; surge al confirmar el offset después de procesar.
- **En palabras sencillas:** prefieres mandar un SMS repetido antes que no mandarlo.
- **Dónde se rompe la comparación:** «una o más» incluye «dos»: el consumidor debe tolerar duplicados.
- **Ejemplo:** si el contenedor muere después de enviar el SMS y antes del commit, al volver relee y reenvía.
- **Error típico:** confirmar el offset antes de procesar: si el proceso falla, el registro se pierde.

**DefaultErrorHandler**
- **Definición técnica:** implementación de `CommonErrorHandler` de Spring for Apache Kafka que, ante una excepción del listener, reposiciona (*seek*) el consumidor y reintenta según un `BackOff`; al agotarlo llama a un recuperador.
- **En palabras sencillas:** el supervisor que dice «inténtalo otra vez en un segundo» y, si sigue fallando, «aparta este caso».
- **Dónde se rompe la comparación:** mientras reintenta, la partición entera espera; los demás registros de esa partición no avanzan.
- **Ejemplo:** `new DefaultErrorHandler(recuperador, espera)` en `ManejoErroresConfig`.
- **Error típico:** usar el constructor sin argumentos y no saber que reintenta 9 veces sin espera y luego solo registra el error.

**BackOff**
- **Definición técnica:** interfaz de Spring (`org.springframework.util.backoff.BackOff`) que calcula cuánto esperar antes de cada reintento y cuándo parar.
- **En palabras sencillas:** la regla de paciencia: cuánto esperas entre intentos y cuántas veces lo intentas.
- **Dónde se rompe la comparación:** la espera bloquea el hilo del contenedor, no es un recordatorio en segundo plano.
- **Ejemplo:** `ExponentialBackOffWithMaxRetries(3)` con 1 s inicial y multiplicador 2: espera 1 s, 2 s y 4 s.
- **Error típico:** esperas largas que superan `max.poll.interval.ms` (300 000 ms) y sacan al consumidor del grupo.

**error transitorio**
- **Definición técnica:** fallo causado por una condición temporal externa (red, servicio caído, bloqueo) que puede desaparecer en un nuevo intento.
- **En palabras sencillas:** el teléfono sonó ocupado; vuelve a llamar en un rato.
- **Dónde se rompe la comparación:** no sabes cuándo se desocupa; por eso los reintentos tienen límite.
- **Ejemplo:** `PasarelaSmsCaidaException`.
- **Error típico:** tratar todos los errores como transitorios y reintentar datos que nunca van a ser válidos.

**error permanente**
- **Definición técnica:** fallo causado por el contenido del registro; repetir el procesamiento produce el mismo error.
- **En palabras sencillas:** el número de teléfono no existe; llamar otra vez no sirve.
- **Dónde se rompe la comparación:** a veces un dato «permanente» se corrige a mano y el registro se reprocesa desde la DLT.
- **Ejemplo:** `TelefonoInvalidoException`, registrada con `addNotRetryableExceptions`.
- **Error típico:** no clasificarlo y gastar 7 segundos de reintentos que bloquean la partición.

**DLT**
- **Definición técnica:** *dead letter topic*, tópico donde se publican los registros que no se pudieron procesar, con cabeceras que describen la falla.
- **En palabras sencillas:** la bandeja de «cartas devueltas» que alguien revisa a mano.
- **Dónde se rompe la comparación:** una bandeja que nadie revisa es una pérdida de datos con otro nombre.
- **Ejemplo:** `envios.notificaciones-dlt`.
- **Error típico:** asumir el sufijo `.DLT` de versiones viejas: desde Spring for Apache Kafka 3.3 el sufijo por defecto es `-dlt`.

**DeadLetterPublishingRecoverer**
- **Definición técnica:** recuperador que publica el registro fallido en `<tópico>-dlt`, en la misma partición, agregando cabeceras `kafka_dlt-*` con excepción, causa, tópico, partición y offset originales.
- **En palabras sencillas:** el empleado que lleva la carta devuelta a la bandeja y le pega una nota con el motivo.
- **Dónde se rompe la comparación:** necesita que la DLT tenga al menos tantas particiones como el tópico original.
- **Ejemplo:** `new DeadLetterPublishingRecoverer(plantilla)`.
- **Error típico:** crear la DLT con menos particiones: la publicación falla porque la partición destino no existe.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo

Un mensajero intenta entregar un paquete y nadie abre. No lo bota a la basura ni se queda en la puerta para
siempre. Vuelve un rato después, luego más tarde, y si a la tercera no hay nadie lo devuelve a la bodega con una nota.
Esa nota dice qué pasó, para que alguien decida.

Si la dirección no existe, el mensajero no vuelve tres veces: la devuelve de inmediato. Saber distinguir «nadie
abrió» de «la dirección no existe» ahorra viajes inútiles.

El consumidor de notificaciones hace lo mismo. Si la pasarela de SMS no responde, espera y reintenta. Si el teléfono
es inválido, aparta el registro de una vez. Lo apartado va a un tópico especial, la DLT, con las cabeceras que
explican el motivo.

Hay una segunda parte del problema: los duplicados. Para no perder SMS, Kafka y Spring prefieren procesar de más que
de menos. El productor idempotente evita duplicados en el camino al broker, pero no en el consumidor.

##### 2. Definición formal y vocabulario

Kafka ofrece tres garantías según cuándo confirmas el offset. «Como máximo una vez» confirma antes de procesar.
«Al menos una vez» confirma después. «Exactamente una vez» requiere transacciones de Kafka y solo cubre flujos de
Kafka a Kafka. Spring for Apache Kafka confirma después de procesar: tu consumidor recibe **entrega al menos una
vez**.

El **productor idempotente** asigna a cada productor un id (PID) y numera los lotes por partición. Si un lote llega
dos veces por un reintento de red, el broker descarta el repetido. Con `max.in.flight.requests.per.connection` en 5
(su valor por defecto) el orden se conserva. Lo comprobaste en `ProducerConfig` de `kafka-clients` 4.4.0.

En Spring, cuando el método `@KafkaListener` lanza una excepción, el contenedor la entrega a su
`CommonErrorHandler`. Spring Boot conecta automáticamente cualquier bean `CommonErrorHandler` a la fábrica de
contenedores: lo hace `KafkaAnnotationDrivenConfiguration` en `spring-boot-kafka` 4.2.0.

El **`DefaultErrorHandler`** combina tres piezas. Un **`BackOff`** dice cuánto esperar y cuándo rendirse. Un
clasificador de excepciones decide qué se reintenta. Un recuperador decide qué hacer con el registro al final. El
**`DeadLetterPublishingRecoverer`** es el recuperador estándar: publica en la **DLT**.

##### 3. Cómo funciona por dentro, paso a paso

```mermaid
flowchart TD
  P["poll() trae offsets 1, 2, 3"] --> L["listener procesa offset 1"]
  L -->|lanza excepción| H["DefaultErrorHandler"]
  H --> C{"¿excepción no reintentable?"}
  C -->|sí| R["DeadLetterPublishingRecoverer"]
  C -->|no| B{"¿BackOff devuelve STOP?"}
  B -->|no| E["espera 1 s, 2 s, 4 s…"] --> S["seek a offset 1 y descarta 2, 3"] --> P
  B -->|sí| R
  R --> D["publica en envios.notificaciones-dlt con cabeceras kafka_dlt-*"]
  D --> K["confirma offset 1 y sigue con 2"]
```

Primero, el contenedor llama al listener con el registro del offset 1. El listener lanza
`PasarelaSmsCaidaException`. Spring la envuelve en `ListenerExecutionFailedException` y llama al manejador.

Segundo, el manejador consulta su clasificador. `addNotRetryableExceptions(TelefonoInvalidoException.class)` marca
esa clase como permanente. El clasificador mira también la causa, por eso encuentra la excepción original dentro de
la envoltura de Spring.

Tercero, si es reintentable, el manejador consulta el `BackOff`. En `ManejoErroresConfig` es exponencial:

```java
var espera = new ExponentialBackOffWithMaxRetries(3);
espera.setInitialInterval(1_000);
espera.setMultiplier(2.0);
```

Cuarto, el manejador hace *seek*: mueve la posición del consumidor de vuelta al offset fallido y descarta los
registros siguientes del lote. Después espera, en el mismo hilo, y el próximo `poll` trae otra vez el offset 1. Por
eso los demás registros de la partición esperan.

Quinto, cuando el `BackOff` devuelve `STOP`, o cuando la excepción es no reintentable, actúa el recuperador. El
`DeadLetterPublishingRecoverer` usa un `KafkaTemplate` para publicar en `envios.notificaciones-dlt`, misma
partición. Agrega cabeceras como `kafka_dlt-exception-cause-fqcn`, `kafka_dlt-exception-message` y
`kafka_dlt-original-offset`. Luego el contenedor confirma el offset y sigue.

Sexto, si el valor no se pudo deserializar (Tema 1), el `ErrorHandlingDeserializer` entrega un
`DeserializationException`. El `DefaultErrorHandler` la trata como no reintentable por defecto y la envía a la DLT
con los bytes originales.

##### 4. Reglas, variantes y casos límite

El constructor `new DefaultErrorHandler()` usa `SeekUtils.DEFAULT_BACK_OFF`: `FixedBackOff(0, 9)`. Son 9 reintentos
sin espera, 10 intentos en total, y luego solo registra el error. Para un SMS eso son diez golpes seguidos a una
pasarela caída.

La espera entre reintentos bloquea el hilo del consumidor. La suma de esperas de un registro debe quedar muy por
debajo de `max.poll.interval.ms` (300 000 ms por defecto). Si la supera, el broker expulsa al consumidor del grupo y
hay rebalanceo.

El orden de la partición se respeta durante los reintentos: nada pasa al offset 2 mientras el 1 no termina. Es una
ventaja para el orden y una desventaja para la latencia. Si necesitas que los demás registros sigan, existen los
reintentos no bloqueantes con `@RetryableTopic`. Usan tópicos `-retry` intermedios y pierden el orden por clave.

La DLT debe existir con al menos tantas particiones como el tópico original. El recuperador elige la misma partición
del registro fallido. Por eso `TopicosConfig` crea `envios.notificaciones-dlt` y `envios.eventos-dlt` con las mismas
particiones.

El sufijo cambió: desde Spring for Apache Kafka 3.3 es `-dlt` y no `.DLT`. En 4.2.0 lo confirman
`RetryTopicConstants.DEFAULT_DLT_SUFFIX` y el resolutor de destino de `DeadLetterPublishingRecoverer`. Si migras
desde 3.2 o anterior, los consumidores de la DLT vieja dejan de recibir.

El manejador de errores también aplica a los listeners de la propia DLT. Si el listener de la DLT falla, reintenta
y publica en `…-dlt-dlt`. Por eso el listener de la DLT debe ser simple: registrar y alertar.

##### 5. Relación con lo que ya sabes y lo que viene

En el Módulo 9, Tema 4, usaste `@Retryable` de Spring Framework 7 alrededor de un método. Aquí no lo necesitas: el
`DefaultErrorHandler` reintenta a nivel de registro. Mezclar los dos multiplica los intentos: cada uno de los 4 intentos del manejador
ejecutaría todos los reintentos de `@Retryable` contra la pasarela.

La entrega al menos una vez deja abierta la puerta al duplicado. Este tema la tolera porque un SMS repetido es
molesto pero inofensivo. Una factura repetida no lo es. El Tema 3 cierra esa puerta con una inbox en la base de
datos, y además resuelve el otro extremo: publicar desde una transacción sin perder eventos.

#### Problema resuelto 2.1
Construye el consumidor de notificaciones con reintentos exponenciales, sin reintentos para teléfonos inválidos y
con DLT. Pruébalo con cuatro ciudades: Bogotá (funciona), Leticia (falla dos veces), un teléfono inválido y Mitú
(falla siempre).

**Razonamiento:**
1. Dos excepciones propias separan lo transitorio (`PasarelaSmsCaidaException`) de lo permanente (`TelefonoInvalidoException`).
2. Un solo bean `DefaultErrorHandler` basta: Spring Boot lo conecta a todos los `@KafkaListener`.
3. El recuperador publica en `envios.notificaciones-dlt`; un segundo listener la lee y registra el motivo.
4. Un escuchador de reintentos (`setRetryListeners`) deja huella de cada intento fallido.

```java
package com.academia.envios.reintentos;

/** Fallo transitorio: la pasarela de SMS no responde. Reintentar tiene sentido. */
public class PasarelaSmsCaidaException extends RuntimeException {
    public PasarelaSmsCaidaException(String mensaje) {
        super(mensaje);
    }
}
```

```java
package com.academia.envios.reintentos;

/** Fallo permanente: el dato está mal. Reintentar nunca lo arregla. */
public class TelefonoInvalidoException extends RuntimeException {
    public TelefonoInvalidoException(String mensaje) {
        super(mensaje);
    }
}
```

```java
package com.academia.envios.reintentos;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.listener.DeadLetterPublishingRecoverer;
import org.springframework.kafka.listener.DefaultErrorHandler;
import org.springframework.kafka.support.ExponentialBackOffWithMaxRetries;

/**
 * Spring Boot conecta este CommonErrorHandler a la fábrica de contenedores de @KafkaListener.
 * 3 reintentos con espera exponencial (1 s, 2 s, 4 s) y, si siguen fallando, el registro va al tópico «-dlt».
 */
@Configuration
public class ManejoErroresConfig {

    private static final Logger log = LoggerFactory.getLogger(ManejoErroresConfig.class);

    @Bean
    DefaultErrorHandler manejadorErrores(KafkaTemplate<Object, Object> plantilla) {
        var recuperador = new DeadLetterPublishingRecoverer(plantilla);   // destino: <tópico>-dlt, misma partición
        var espera = new ExponentialBackOffWithMaxRetries(3);
        espera.setInitialInterval(1_000);
        espera.setMultiplier(2.0);
        var manejador = new DefaultErrorHandler(recuperador, espera);
        manejador.addNotRetryableExceptions(TelefonoInvalidoException.class);  // directo a la DLT
        manejador.setRetryListeners((registro, error, intento) ->
                log.warn("intento {} falló para offset {}: {}", intento, registro.offset(), error.getCause().getMessage()));
        return manejador;
    }
}
```

```java
package com.academia.envios.reintentos;

import com.academia.envios.eventos.EventoEnvio;
import com.academia.envios.eventos.TopicosConfig;
import java.util.concurrent.atomic.AtomicInteger;
import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.support.KafkaHeaders;
import org.springframework.messaging.handler.annotation.Header;
import org.springframework.stereotype.Component;

/** Envía un SMS al destinatario. Simula una pasarela que falla en Leticia las dos primeras veces. */
@Component
public class ConsumidorNotificaciones {

    private static final Logger log = LoggerFactory.getLogger(ConsumidorNotificaciones.class);
    private final AtomicInteger fallosLeticia = new AtomicInteger();

    @KafkaListener(topics = TopicosConfig.NOTIFICACIONES, groupId = "notificaciones")
    public void notificar(ConsumerRecord<String, EventoEnvio> registro) {
        EventoEnvio e = registro.value();
        if (e.ciudad().isBlank() || e.ciudad().equals("SIN-TELEFONO")) {
            throw new TelefonoInvalidoException("la guía " + e.guia() + " no tiene teléfono válido");
        }
        if (e.ciudad().equals("Leticia") && fallosLeticia.incrementAndGet() <= 2) {
            throw new PasarelaSmsCaidaException("pasarela SMS sin respuesta (fallo " + fallosLeticia.get() + ")");
        }
        if (e.ciudad().equals("Mitú")) {
            throw new PasarelaSmsCaidaException("pasarela SMS sin cobertura en Mitú");
        }
        log.info("SMS enviado para {} ({}) offset {}", e.guia(), e.ciudad(), registro.offset());
    }

    @KafkaListener(topics = TopicosConfig.NOTIFICACIONES + "-dlt", groupId = "notificaciones-dlt")
    public void revisarDlt(ConsumerRecord<String, EventoEnvio> registro,
                           @Header(KafkaHeaders.DLT_EXCEPTION_CAUSE_FQCN) String causa,
                           @Header(KafkaHeaders.DLT_EXCEPTION_MESSAGE) String mensaje,
                           @Header(KafkaHeaders.DLT_ORIGINAL_OFFSET) long offsetOriginal) {
        // el mensaje completo empieza con «Listener method ... threw exception;»: se guarda solo la causa
        log.error("DLT: {} ({}) offset original {} -> {}:{}", registro.value().guia(), registro.value().ciudad(),
                offsetOriginal, causa.substring(causa.lastIndexOf('.') + 1),
                mensaje.substring(mensaje.lastIndexOf(';') + 1));
    }
}
```

```java
package com.academia.envios.reintentos;

import com.academia.envios.eventos.EventoEnvio;
import com.academia.envios.eventos.TopicosConfig;
import java.util.Map;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class NotificacionesController {

    private final KafkaTemplate<String, EventoEnvio> kafka;

    public NotificacionesController(KafkaTemplate<String, EventoEnvio> kafka) {
        this.kafka = kafka;
    }

    @PostMapping("/api/notificaciones")
    public Map<String, Object> encolar(@RequestParam String guia, @RequestParam String ciudad) throws Exception {
        var r = kafka.send(TopicosConfig.NOTIFICACIONES, guia, EventoEnvio.nuevo(guia, "ENTREGADO", ciudad)).get();
        return Map.of("guia", guia, "offset", r.getRecordMetadata().offset());
    }
}
```

```bash
#!/bin/bash
# notificar.sh GUIA CIUDAD — encola un SMS de «entregado»; --data-urlencode codifica tildes y espacios
curl -s -X POST localhost:8300/api/notificaciones -G \
     --data-urlencode "guia=$1" --data-urlencode "ciudad=$2" -X POST; echo
```

```text
$ ./notificar.sh EN-4481 Bogotá && ./notificar.sh EN-4482 Leticia && ./notificar.sh EN-4483 SIN-TELEFONO && ./notificar.sh EN-4484 Mitú
{"offset":0,"guia":"EN-4481"}
{"offset":1,"guia":"EN-4482"}
{"offset":2,"guia":"EN-4483"}
{"offset":3,"guia":"EN-4484"}
```

```text
21:24:56.604 INFO [ntainer#4-0-C-1] c.a.e.r.ConsumidorNotificaciones: SMS enviado para EN-4481 (Bogotá) offset 0
21:24:56.662 WARN [ntainer#4-0-C-1] c.a.e.reintentos.ManejoErroresConfig: intento 1 falló para offset 1: pasarela SMS sin respuesta (fallo 1)
21:24:57.674 WARN [ntainer#4-0-C-1] c.a.e.reintentos.ManejoErroresConfig: intento 2 falló para offset 1: pasarela SMS sin respuesta (fallo 2)
21:24:59.729 INFO [ntainer#4-0-C-1] c.a.e.r.ConsumidorNotificaciones: SMS enviado para EN-4482 (Leticia) offset 1
21:24:59.735 WARN [ntainer#4-0-C-1] c.a.e.reintentos.ManejoErroresConfig: intento 1 falló para offset 2: la guía EN-4483 no tiene teléfono válido
21:25:00.270 WARN [ntainer#4-0-C-1] c.a.e.reintentos.ManejoErroresConfig: intento 1 falló para offset 3: pasarela SMS sin cobertura en Mitú
21:25:00.292 ERROR [ntainer#5-0-C-1] c.a.e.r.ConsumidorNotificaciones: DLT: EN-4483 (SIN-TELEFONO) offset original 2 -> TelefonoInvalidoException: la guía EN-4483 no tiene teléfono válido
21:25:01.291 WARN [ntainer#4-0-C-1] c.a.e.reintentos.ManejoErroresConfig: intento 2 falló para offset 3: pasarela SMS sin cobertura en Mitú
21:25:03.306 WARN [ntainer#4-0-C-1] c.a.e.reintentos.ManejoErroresConfig: intento 3 falló para offset 3: pasarela SMS sin cobertura en Mitú
21:25:07.374 WARN [ntainer#4-0-C-1] c.a.e.reintentos.ManejoErroresConfig: intento 4 falló para offset 3: pasarela SMS sin cobertura en Mitú
21:25:07.890 ERROR [ntainer#5-0-C-1] c.a.e.r.ConsumidorNotificaciones: DLT: EN-4484 (Mitú) offset original 3 -> PasarelaSmsCaidaException: pasarela SMS sin cobertura en Mitú
```

**Explicación por partes.**
- Offset 0 (Bogotá): éxito al primer intento.
- Offset 1 (Leticia): falla a las 21:24:56.662 y a las 21:24:57.674, un segundo después. El tercer intento, dos
  segundos más tarde, envía el SMS. El registro no llega a la DLT.
- Offset 2 (teléfono inválido): un solo intento. Como es no reintentable, va a la DLT de inmediato.
- Offset 3 (Mitú): intentos a las :00.270, :01.291, :03.306 y :07.374. Las esperas son 1 s, 2 s y 4 s, unos 7 s
  en total. Al cuarto intento el `BackOff` se agota y el registro va a la DLT.
- El listener de la DLT corre en otro contenedor (`#5`) y lee la causa real desde las cabeceras.

Las pruebas comprueban lo mismo contra un Kafka de Testcontainers. `ReintentosDltIT` publica un teléfono inválido y
lee la DLT con un consumidor propio:

```java
package com.academia.envios;

import static org.assertj.core.api.Assertions.assertThat;

import com.academia.envios.eventos.EventoEnvio;
import com.academia.envios.eventos.TopicosConfig;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import org.apache.kafka.clients.consumer.ConsumerConfig;
import org.apache.kafka.clients.consumer.KafkaConsumer;
import org.apache.kafka.common.serialization.StringDeserializer;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.kafka.autoconfigure.KafkaConnectionDetails;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.kafka.core.KafkaTemplate;

/** Un teléfono inválido no se reintenta: llega a «envios.notificaciones-dlt» con sus cabeceras de diagnóstico. */
@SpringBootTest(properties = "server.port=0")
@Import(TestcontainersConfiguration.class)
class ReintentosDltIT {

    @Autowired KafkaTemplate<String, EventoEnvio> kafka;
    // NO uses @Value("${spring.kafka.bootstrap-servers}"): @ServiceConnection no toca esa propiedad
    @Autowired KafkaConnectionDetails conexion;

    @Test
    void errorPermanenteVaDirectoALaDlt() throws Exception {
        kafka.send(TopicosConfig.NOTIFICACIONES, "EN-4490", EventoEnvio.nuevo("EN-4490", "ENTREGADO", "SIN-TELEFONO")).get();

        try (var consumidor = new KafkaConsumer<String, String>(Map.of(
                ConsumerConfig.BOOTSTRAP_SERVERS_CONFIG, conexion.getBootstrapServers(),
                ConsumerConfig.GROUP_ID_CONFIG, "prueba-dlt",
                ConsumerConfig.AUTO_OFFSET_RESET_CONFIG, "earliest"),
                new StringDeserializer(), new StringDeserializer())) {
            consumidor.subscribe(List.of(TopicosConfig.NOTIFICACIONES + "-dlt"));
            // el primer poll puede volver vacío mientras el grupo se une: se acumula hasta 20 s
            var recibidos = new java.util.ArrayList<org.apache.kafka.clients.consumer.ConsumerRecord<String, String>>();
            long limite = System.currentTimeMillis() + 20_000;
            while (System.currentTimeMillis() < limite) {
                consumidor.poll(Duration.ofMillis(500)).forEach(recibidos::add);
                if (!recibidos.isEmpty()) {
                    consumidor.poll(Duration.ofSeconds(3)).forEach(recibidos::add);   // ¿llega un segundo?
                    break;
                }
            }
            assertThat(recibidos).hasSize(1);
            var r = recibidos.getFirst();
            String causa = new String(r.headers().lastHeader("kafka_dlt-exception-cause-fqcn").value());
            System.out.println("DLT clave=" + r.key() + " causa=" + causa);
            assertThat(causa).endsWith("TelefonoInvalidoException");
        }
    }
}
```

```text
$ ./gradlew --no-daemon test
EvolucionEsquemasTest > compatibilidadSegunAvro() PASSED
EvolucionEsquemasTest > lectorV2LeeDatosV1UsandoElValorPorDefecto() PASSED
OutboxInboxIT > unDuplicadoDelRelayNoGeneraDosFacturas() PASSED
ReintentosDltIT > errorPermanenteVaDirectoALaDlt() PASSED
BUILD SUCCESSFUL in 50s
4 actionable tasks: 2 executed, 2 up-to-date
```

> **Error común.** Leer la dirección del broker en una prueba con `@Value("${spring.kafka.bootstrap-servers}")`. Con
> `@ServiceConnection`, Spring Boot conecta la aplicación al contenedor mediante un bean `KafkaConnectionDetails`
> y no cambia esa propiedad. La prueba se conectó al broker de desarrollo (`localhost:54300`), donde ya había dos
> registros de corridas manuales:
>
> ```text
> $ ./gradlew --no-daemon test
> ReintentosDltIT > errorPermanenteVaDirectoALaDlt() FAILED
>     org.opentest4j.AssertionFailedError at ReintentosDltIT.java:39
>
> org.opentest4j.AssertionFailedError:
> expected: 1
>  but was: 2
> 	at com.academia.envios.ReintentosDltIT.errorPermanenteVaDirectoALaDlt(ReintentosDltIT.java:39)
> ```
>
> La prueba falla, pero por un motivo engañoso: leyó otro Kafka. Inyecta `KafkaConnectionDetails` y usa
> `getBootstrapServers()`, como en la versión final.

> **Error común.** Escribir una tilde sin codificar en la URL. `curl -X POST 'localhost:8300/api/notificaciones?guia=EN-4485&ciudad=Mitú'`
> manda los bytes UTF-8 crudos y Tomcat rechaza la petición antes de llegar a Spring:
>
> ```text
> $ curl -s -o /dev/null -w '%{http_code}\n' -X POST 'localhost:8300/api/notificaciones?guia=EN-4485&ciudad=Mitú'
> 400
> ```
>
> `notificar.sh` usa `--data-urlencode`, que envía `Mit%C3%BA`.

> **Buena práctica.** Clasifica las excepciones por su naturaleza, no por su clase técnica. Un `HttpClientErrorException`
> 400 de la pasarela es permanente; un 503 es transitorio. Crea excepciones de dominio y registra las permanentes
> con `addNotRetryableExceptions`.

> **Prevenir errores.** Todo tópico DLT necesita un dueño y una alerta. El listener de la DLT de este tema registra
> en nivel `ERROR`; en producción, ese nivel dispara una alerta y alguien decide si reprocesa o descarta.

> **Ingeniería de software.** Un solo `DefaultErrorHandler` para toda la aplicación es simple, pero aplica la misma
> paciencia a todos. Si facturación necesita otra política, crea una fábrica de contenedores propia con
> `ConcurrentKafkaListenerContainerFactory` y úsala con `containerFactory` en ese listener.

#### Checkpoint 2.1
Mientras se reintenta el offset 3 (Mitú), alguien publica una notificación para Bogotá en el offset 4. ¿Cuándo se envía?

Respuesta: unos 7 segundos después, cuando el offset 3 termina en la DLT. Los reintentos bloquean la partición: el offset 4 espera su turno.

#### Checkpoint 2.2
¿Por qué el teléfono inválido muestra `intento 1 falló` si es no reintentable?

Respuesta: el escuchador de reintentos se llama en cada entrega fallida, incluida la primera. Después de ese intento el clasificador lo manda directo al recuperador.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Agrega el manejador de errores
Crea `ManejoErroresConfig` y las dos excepciones. Comprueba que los tópicos `envios.notificaciones` y su `-dlt`
están en `TopicosConfig` con una partición cada uno.

#### Paso 2 · Prueba las cuatro ciudades
Arranca la aplicación y ejecuta `./notificar.sh` con Bogotá, Leticia, `SIN-TELEFONO` y Mitú. Mide en el registro
las esperas entre intentos.

#### Paso 3 · Ejecuta las pruebas
Ejecuta `./gradlew --no-daemon test --tests "*ReintentosDltIT"`. Cambia la prueba para usar `@Value` y observa el
fallo engañoso; vuelve a `KafkaConnectionDetails`.

#### Resumen
- El **productor idempotente** evita duplicados por reintentos de red entre productor y broker; no cubre al consumidor.
- Spring confirma offsets después de procesar: tienes **entrega al menos una vez**.
- **DefaultErrorHandler** reintenta con un **BackOff**, reposicionando el consumidor; la partición espera mientras tanto.
- Un **error transitorio** se reintenta; un **error permanente** se marca con `addNotRetryableExceptions`.
- **DeadLetterPublishingRecoverer** publica en la **DLT** (`<tópico>-dlt`) con cabeceras `kafka_dlt-*`.
- Con `@ServiceConnection`, la conexión real está en `KafkaConnectionDetails`, no en `spring.kafka.bootstrap-servers`.

#### Ejercicio verificable 1
Básico. ¿Cuántas veces se llamó a `notificar` para la guía de Mitú y cuántas para el teléfono inválido?

Respuesta esperada: 4 para Mitú (1 intento original y 3 reintentos, `intento 4 falló`) y 1 para el teléfono inválido.

#### Ejercicio verificable 2
Intermedio. Con `ExponentialBackOffWithMaxRetries(3)`, intervalo inicial de 1 s y multiplicador 2, ¿cuánto tarda un
registro de Mitú desde el primer fallo hasta la DLT? Compáralo con el registro real.

Respuesta esperada: unos 7 s (1 + 2 + 4). En la corrida, el primer fallo fue a las 21:25:00.270 y la publicación en
la DLT se leyó a las 21:25:07.890.

#### Ejercicio verificable 3
Reto. ¿Qué cabecera de la DLT te dice la clase de la excepción de tu código, y por qué no sirve `kafka_dlt-exception-fqcn`?

Respuesta esperada: `kafka_dlt-exception-cause-fqcn` trae `…TelefonoInvalidoException`. `kafka_dlt-exception-fqcn`
trae la envoltura de Spring, `ListenerExecutionFailedException`, igual para todos los fallos.

#### En el trabajo
Los equipos de plataforma publican una política por tipo de consumidor: reintentos cortos y DLT para notificaciones,
reintentos largos con `@RetryableTopic` para integraciones lentas. Cada DLT tiene un tablero con su volumen y un
procedimiento para reprocesar: corregir el dato y volver a publicar el registro en el tópico original.

</details>

### Tema 3: Outbox, inbox y duplicados reales · Avanzado · 55 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- explicar el problema de la doble escritura entre PostgreSQL y Kafka;
- implementar una outbox transaccional y un relay que publica con `FOR UPDATE SKIP LOCKED`;
- provocar un duplicado real entre «publicar» y «marcar» y absorberlo con una inbox;
- medir el daño de un duplicado sin inbox: dos facturas para la misma guía.

**Conceptos clave:** doble escritura, patrón outbox, relay, SKIP LOCKED, patrón inbox, consumidor idempotente

#### El problema
Al registrar `EN-4504`, la API guarda el envío en PostgreSQL y debe avisar a facturación por Kafka. Si guarda y
luego publica, una caída entre los dos pasos deja un envío sin factura. Si publica y luego guarda, una falla de la
base de datos deja una factura sin envío. ¿Cómo escribes en los dos sistemas sin perder ni inventar eventos, y qué
haces con el duplicado que inevitablemente llegará?

#### Glosario del tema

**doble escritura**
- **Definición técnica:** operación que modifica dos sistemas sin una transacción común, de modo que una falla parcial deja uno actualizado y el otro no.
- **En palabras sencillas:** anotar una venta en el cuaderno y en la caja; si te interrumpen en medio, uno queda mal.
- **Dónde se rompe la comparación:** en software la interrupción puede ser un timeout del que no sabes si el otro lado terminó.
- **Ejemplo:** `jdbc.update(...)` seguido de `kafka.send(...)` dentro del mismo método.
- **Error típico:** confiar en que `@Transactional` cubre a Kafka: la transacción de JDBC no incluye al broker.

**patrón outbox**
- **Definición técnica:** técnica que guarda el evento en una tabla `outbox` de la misma base de datos y en la misma transacción que el cambio de negocio; otro proceso lo publica después.
- **En palabras sencillas:** en vez de salir corriendo al correo, dejas la carta en la bandeja de salida de la oficina, junto con el expediente.
- **Dónde se rompe la comparación:** la bandeja no se vacía sola; necesitas al mensajero (el relay).
- **Ejemplo:** `ServicioEnvios.registrar` inserta en `envio` y en `outbox` con un solo `@Transactional`.
- **Error típico:** escribir la outbox en otra base de datos o en otra transacción: vuelve la doble escritura.

**relay**
- **Definición técnica:** proceso que lee las filas pendientes de la outbox, las publica en el broker y las marca como publicadas.
- **En palabras sencillas:** el mensajero que vacía la bandeja de salida y sella cada carta como enviada.
- **Dónde se rompe la comparación:** si se cae después de entregar y antes de sellar, la próxima vez entrega la misma carta.
- **Ejemplo:** `RelayOutbox.publicarPendientes` corre cada 500 ms con `@Scheduled(fixedDelay = 500)`.
- **Error típico:** marcar antes de publicar: una caída pierde el evento para siempre.

**SKIP LOCKED**
- **Definición técnica:** cláusula de PostgreSQL (`SELECT … FOR UPDATE SKIP LOCKED`) que bloquea las filas leídas y salta las que otra transacción ya bloqueó, sin esperar.
- **En palabras sencillas:** dos mensajeros toman cartas de la misma bandeja; cada uno se lleva las que nadie está tocando.
- **Dónde se rompe la comparación:** el orden global entre mensajeros se pierde; cada uno publica su lote.
- **Ejemplo:** `… WHERE publicado_en IS NULL ORDER BY creado_en LIMIT 50 FOR UPDATE SKIP LOCKED`.
- **Error típico:** usar `FOR UPDATE` sin `SKIP LOCKED`: la segunda instancia se queda esperando a la primera.

**patrón inbox**
- **Definición técnica:** tabla del consumidor que guarda el identificador de cada evento procesado; registrar el id y aplicar el efecto ocurren en la misma transacción.
- **En palabras sencillas:** un sello de «recibido» con el número de carta; si llega otra con el mismo número, se archiva sin abrir.
- **Dónde se rompe la comparación:** solo funciona si cada evento trae un identificador estable y único.
- **Ejemplo:** `INSERT INTO inbox (evento_id) VALUES (?) ON CONFLICT DO NOTHING`.
- **Error típico:** usar como id el offset de Kafka: un reenvío del relay produce un offset nuevo.

**consumidor idempotente**
- **Definición técnica:** consumidor cuyo efecto es el mismo si procesa un registro una o varias veces.
- **En palabras sencillas:** pulsar dos veces el botón del ascensor no trae dos ascensores.
- **Dónde se rompe la comparación:** algunos efectos no se pueden deshacer ni repetir sin daño (un SMS, un cobro); por eso se deduplican antes.
- **Ejemplo:** `ConsumidorFacturacion` crea una factura por evento, aunque el evento llegue dos veces.
- **Error típico:** deduplicar en memoria con un `Set`: se pierde al reiniciar y no se comparte entre instancias.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo

Imagina la recepción de una transportadora. Cuando llega un paquete, el recepcionista lo registra en el sistema y
también debe avisar a contabilidad. Si avisa primero y el sistema se cae al registrar, contabilidad cobra un paquete
que no existe. Si registra primero y el teléfono no funciona, el paquete existe pero nadie lo cobra.

La solución de la vida real es la bandeja de salida. El recepcionista registra el paquete y, en el mismo formulario,
deja la nota para contabilidad. Un mensajero pasa cada rato, lleva las notas y las sella como entregadas. Si el
mensajero se cae a mitad de camino, la nota sigue en la bandeja.

Ese mensajero puede entregar dos veces la misma nota: la llevó, pero no alcanzó a sellarla. Por eso contabilidad
lleva un libro de notas recibidas. Si una nota con el mismo número ya está anotada, la archiva sin cobrar otra vez.

La bandeja es la **outbox**, el mensajero es el **relay** y el libro de contabilidad es la **inbox**. Juntas dan un
resultado que ninguna da sola: ningún evento se pierde y ningún efecto se repite.

##### 2. Definición formal y vocabulario

La **doble escritura** ocurre porque PostgreSQL y Kafka no comparten un coordinador de transacciones. Un
`@Transactional` de Spring sobre `DataSourceTransactionManager` controla una conexión JDBC. Un `KafkaTemplate`
fuera de una transacción de Kafka publica de inmediato. Si la transacción JDBC hace *rollback*, el mensaje ya salió.

El **patrón outbox** reduce el problema a una sola escritura atómica: la base de datos guarda el cambio y el evento.
El **relay** convierte esa fila en un mensaje con entrega al menos una vez: publica, espera el `ack` y marca la fila.
Si falla en medio, la fila sigue pendiente y se vuelve a publicar.

El **patrón inbox** cierra el ciclo del lado del consumidor. Cada evento trae un identificador (`evento-id` en una
cabecera de Kafka). El consumidor inserta ese id en una tabla con llave primaria. Si la inserción no afecta filas,
el evento ya se procesó.

Un consumidor con inbox es un **consumidor idempotente**: su efecto no depende de cuántas veces llegue el mismo
evento. La entrega sigue siendo al menos una vez; el efecto es exactamente una vez.

##### 3. Cómo funciona por dentro, paso a paso

```mermaid
sequenceDiagram
  participant API as ServicioEnvios
  participant DB as PostgreSQL
  participant R as RelayOutbox
  participant K as Kafka (envios.registrados)
  participant F as ConsumidorFacturacion
  API->>DB: BEGIN; INSERT envio; INSERT outbox; COMMIT
  R->>DB: SELECT … FOR UPDATE SKIP LOCKED
  R->>K: send(clave=guía, cabecera evento-id)
  K-->>R: ack, offset 1
  Note over R: caída simulada: no marca la fila
  R->>DB: ROLLBACK (la fila sigue pendiente)
  R->>DB: SELECT … (500 ms después, la misma fila)
  R->>K: send otra vez → offset 2
  R->>DB: UPDATE outbox SET publicado_en; COMMIT
  K-->>F: offset 1: INSERT inbox → 1 fila → crea factura
  K-->>F: offset 2: INSERT inbox → 0 filas → duplicado ignorado
```

Primero, `ServicioEnvios.registrar` abre una transacción con `@Transactional`. El proxy de Spring toma una conexión
de HikariCP, desactiva el *autocommit* y ejecuta los dos `INSERT`. Si el primero falla por guía repetida, Spring
hace *rollback* y la outbox queda intacta.

```java
jdbc.sql("INSERT INTO outbox (id, agregado_id, tipo, carga) VALUES (?, ?, 'EnvioRegistrado', ?::jsonb)")
        .params(eventoId, envio.guia(), json.writeValueAsString(envio))
        .update();
```

La carga se serializa con el `JsonMapper` de Jackson 3 que autoconfigura Spring Boot 4. `?::jsonb` convierte el
texto en `jsonb` dentro de PostgreSQL.

Segundo, `RelayOutbox.publicarPendientes` corre en el hilo `scheduling-1` cada 500 ms tras terminar la corrida
anterior. Abre su propia transacción y bloquea hasta 50 filas pendientes con `FOR UPDATE SKIP LOCKED`.

Tercero, por cada fila crea un `ProducerRecord` con la guía como clave y el id del evento en la cabecera
`evento-id`. Llama `send(...).get(10, SECONDS)`: no marca la fila hasta tener el `ack` del broker.

Cuarto, si todo va bien, `UPDATE outbox SET publicado_en = now()` y el *commit* liberan las filas. Si algo falla
después del `send`, la excepción provoca *rollback*. La fila sigue con `publicado_en` nulo y la próxima corrida la
publica otra vez. Ese es el duplicado real del laboratorio.

Quinto, `ConsumidorFacturacion.facturar` es `@Transactional`. Inserta el id en `inbox` con `ON CONFLICT DO NOTHING`.
Si `update()` devuelve 0, sale. Si devuelve 1, crea la factura en la misma transacción. Si la factura falla, el
*rollback* borra también la fila de la inbox y el reintento del Tema 2 vuelve a intentarlo.

##### 4. Reglas, variantes y casos límite

La outbox garantiza entrega al menos una vez, nunca exactamente una vez. El hueco entre `send` y `UPDATE` no se
puede cerrar sin un coordinador común. Por eso la inbox no es opcional cuando el efecto cuesta dinero.

El identificador de deduplicación debe nacer con el evento, no con el mensaje. El relay reenvía el mismo `id` de la
outbox en cada intento. El offset de Kafka cambia con cada reenvío: en el laboratorio el mismo evento tuvo offsets 1 y 2.

El orden por guía se conserva si el relay publica en orden de `creado_en` y usa la guía como clave. Con varias
instancias y `SKIP LOCKED`, dos eventos de la misma guía podrían salir en lotes distintos. Si el orden importa, toma
el lote por clave o usa una sola instancia del relay.

La tabla `outbox` crece sin fin. Necesita limpieza: borrar filas publicadas hace más de unos días. El índice parcial
`outbox_pendientes … WHERE publicado_en IS NULL` mantiene rápida la consulta del relay aunque haya millones de filas.

La inbox también crece. Puedes borrar ids viejos si el productor no reenvía eventos de más de cierto tiempo.

Existe una variante sin relay propio: leer el *write-ahead log* de PostgreSQL con Debezium. No exige `@Scheduled`,
pero agrega infraestructura. El principio es el mismo: la base de datos es la única escritura atómica.

Kafka ofrece transacciones (`transactional.id`). Hacen atómico «consumir de Kafka y producir en Kafka», pero no
incluyen tu base de datos. No reemplazan la outbox.

##### 5. Relación con lo que ya sabes y lo que viene

En el Módulo 8, Tema 2, usaste `@TransactionalEventListener(phase = AFTER_COMMIT)` para actuar después del
*commit*. Parece resolver la doble escritura, pero no: si la JVM muere después del *commit* y antes de publicar, el
evento se pierde. La outbox guarda el evento dentro del *commit*.

`@Transactional`, `JdbcClient` y Flyway vienen de los Módulos 3 y 4. El reintento del consumidor es el
`DefaultErrorHandler` del Tema 2: si la inserción de la factura falla, la inbox también se revierte y el registro se
reintenta.

El Tema 4 cambia el formato de la carga. Hoy la outbox guarda JSON sin contrato; un campo renombrado rompe a
facturación sin aviso. Un registro de esquemas detecta ese cambio antes de publicar.

#### Problema resuelto 3.1
Registra envíos con outbox, publícalos con un relay y factura con inbox. Luego simula una caída del relay entre
«publicar» y «marcar» y comprueba que solo hay una factura.

**Razonamiento:**
1. La migración crea `envio`, `outbox`, `inbox` y `factura`; la llave primaria de `inbox` hace el trabajo de deduplicar.
2. El servicio escribe envío y outbox en una transacción; no conoce Kafka.
3. El relay publica con la fábrica de productores de Spring Boot, pero con `StringSerializer` para el valor: la carga ya es JSON.
4. Una propiedad, `academia.outbox.fallar-antes-de-marcar`, lanza una excepción después del primer `send`.
5. Otra propiedad, `academia.inbox.activa`, apaga la inbox para medir el daño.

```sql
-- Envíos: el estado propio del servicio
CREATE TABLE envio (
    guia            VARCHAR(10) PRIMARY KEY,
    ciudad_destino  VARCHAR(60) NOT NULL,
    peso_gramos     INTEGER     NOT NULL CHECK (peso_gramos > 0),
    creado_en       TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Outbox: eventos pendientes de publicar, escritos en la MISMA transacción que el envío
CREATE TABLE outbox (
    id            UUID PRIMARY KEY,
    agregado_id   VARCHAR(10) NOT NULL,          -- será la clave del mensaje en Kafka
    tipo          VARCHAR(40) NOT NULL,
    carga         JSONB       NOT NULL,
    creado_en     TIMESTAMPTZ NOT NULL DEFAULT now(),
    publicado_en  TIMESTAMPTZ                    -- NULL = pendiente
);
CREATE INDEX outbox_pendientes ON outbox (creado_en) WHERE publicado_en IS NULL;

-- Inbox: eventos ya procesados por el consumidor de facturación (la PK impide duplicados)
CREATE TABLE inbox (
    evento_id      UUID PRIMARY KEY,
    procesado_en   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Efecto de negocio del consumidor: una factura por guía
CREATE TABLE factura (
    id          BIGSERIAL PRIMARY KEY,
    guia        VARCHAR(10) NOT NULL,
    valor_cop   INTEGER     NOT NULL
);
```

```java
package com.academia.envios.outbox;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;

public record NuevoEnvio(@NotBlank @Pattern(regexp = "EN-\\d{4}") String guia,
                         @NotBlank String ciudadDestino,
                         @Positive int pesoGramos) {}
```

```java
package com.academia.envios.outbox;

import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.json.JsonMapper;

@Service
public class ServicioEnvios {

    private final JdbcClient jdbc;
    private final JsonMapper json;

    public ServicioEnvios(JdbcClient jdbc, JsonMapper json) {
        this.jdbc = jdbc;
        this.json = json;
    }

    /** Una sola transacción local: o quedan el envío y su evento, o no queda ninguno. */
    @Transactional
    public UUID registrar(NuevoEnvio envio) {
        jdbc.sql("INSERT INTO envio (guia, ciudad_destino, peso_gramos) VALUES (?, ?, ?)")
                .params(envio.guia(), envio.ciudadDestino(), envio.pesoGramos())
                .update();
        UUID eventoId = UUID.randomUUID();
        jdbc.sql("INSERT INTO outbox (id, agregado_id, tipo, carga) VALUES (?, ?, 'EnvioRegistrado', ?::jsonb)")
                .params(eventoId, envio.guia(), json.writeValueAsString(envio))
                .update();
        return eventoId;   // nada se envía a Kafka aquí
    }
}
```

```java
package com.academia.envios.outbox;

import com.academia.envios.eventos.TopicosConfig;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.TimeUnit;
import org.apache.kafka.clients.producer.ProducerConfig;
import org.apache.kafka.clients.producer.ProducerRecord;
import org.apache.kafka.common.serialization.StringSerializer;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.core.ProducerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/** Lee la outbox y publica en Kafka. Entrega «al menos una vez»: puede repetir, nunca perder. */
@Component
public class RelayOutbox {

    private static final Logger log = LoggerFactory.getLogger(RelayOutbox.class);
    public static final String TOPICO = TopicosConfig.REGISTRADOS;

    record Pendiente(UUID id, String agregadoId, String tipo, String carga) {}

    private final JdbcClient jdbc;
    private final KafkaTemplate<String, String> kafka;
    private final boolean fallarAntesDeMarcar;
    private boolean yaFallo;

    public RelayOutbox(JdbcClient jdbc, ProducerFactory<String, String> fabrica,
                       @Value("${academia.outbox.fallar-antes-de-marcar}") boolean fallarAntesDeMarcar) {
        this.jdbc = jdbc;
        // la carga ya es JSON en texto: se reutiliza la fábrica de Boot cambiando solo el serializador del valor
        this.kafka = new KafkaTemplate<>(fabrica,
                Map.of(ProducerConfig.VALUE_SERIALIZER_CLASS_CONFIG, StringSerializer.class));
        this.fallarAntesDeMarcar = fallarAntesDeMarcar;
    }

    @Scheduled(fixedDelay = 500)
    @Transactional
    public void publicarPendientes() throws Exception {
        // SKIP LOCKED: si hay dos instancias del servicio, cada fila la toma solo una
        List<Pendiente> lote = jdbc.sql("""
                SELECT id, agregado_id, tipo, carga::text FROM outbox
                WHERE publicado_en IS NULL ORDER BY creado_en LIMIT 50 FOR UPDATE SKIP LOCKED""")
                .query(Pendiente.class).list();
        for (Pendiente p : lote) {
            var registro = new ProducerRecord<>(TOPICO, p.agregadoId(), p.carga());
            registro.headers().add("evento-id", p.id().toString().getBytes());
            registro.headers().add("tipo", p.tipo().getBytes());
            var meta = kafka.send(registro).get(10, TimeUnit.SECONDS).getRecordMetadata();
            log.info("relay publicó {} {} -> offset {}", p.agregadoId(), p.id(), meta.offset());
            if (fallarAntesDeMarcar && !yaFallo) {
                yaFallo = true;   // simula una caída entre «publicar» y «marcar»
                throw new IllegalStateException("caída simulada después de publicar y antes de marcar");
            }
            jdbc.sql("UPDATE outbox SET publicado_en = now() WHERE id = ?").param(p.id()).update();
        }
    }
}
```

```java
package com.academia.envios.outbox;

import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.messaging.handler.annotation.Header;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.json.JsonMapper;

/** Inbox: registrar el evento_id y facturar ocurren en la misma transacción. */
@Component
public class ConsumidorFacturacion {

    private static final Logger log = LoggerFactory.getLogger(ConsumidorFacturacion.class);
    private final JdbcClient jdbc;
    private final JsonMapper json;

    private final boolean inboxActiva;

    public ConsumidorFacturacion(JdbcClient jdbc, JsonMapper json,
                                 @Value("${academia.inbox.activa:true}") boolean inboxActiva) {
        this.jdbc = jdbc;
        this.json = json;
        this.inboxActiva = inboxActiva;   // en false se ve el daño que causa un duplicado
    }

    @KafkaListener(topics = RelayOutbox.TOPICO, groupId = "facturacion",
            properties = "value.deserializer=org.apache.kafka.common.serialization.StringDeserializer")
    @Transactional
    public void facturar(@Payload String carga, @Header("evento-id") String eventoId) {
        int nuevas = !inboxActiva ? 1 : jdbc.sql("INSERT INTO inbox (evento_id) VALUES (?) ON CONFLICT DO NOTHING")
                .param(UUID.fromString(eventoId)).update();
        if (nuevas == 0) {
            log.warn("duplicado ignorado: evento {} ya estaba en la inbox", eventoId);
            return;
        }
        NuevoEnvio envio = json.readValue(carga, NuevoEnvio.class);
        int valor = 8_000 + envio.pesoGramos() * 3;          // tarifa: base + 3 COP por gramo
        jdbc.sql("INSERT INTO factura (guia, valor_cop) VALUES (?, ?)").params(envio.guia(), valor).update();
        log.info("factura creada para {} por {} COP (evento {})", envio.guia(), valor, eventoId);
    }
}
```

```java
package com.academia.envios.outbox;

import jakarta.validation.Valid;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class EnviosController {

    private final ServicioEnvios servicio;
    private final JdbcClient jdbc;

    public EnviosController(ServicioEnvios servicio, JdbcClient jdbc) {
        this.servicio = servicio;
        this.jdbc = jdbc;
    }

    @PostMapping("/api/envios")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, UUID> registrar(@Valid @RequestBody NuevoEnvio envio) {
        return Map.of("eventoId", servicio.registrar(envio));
    }

    /** Cuenta filas para ver de un vistazo si hubo pérdidas o duplicados. */
    @GetMapping("/api/conteos")
    public Map<String, Long> conteos() {
        return Map.of(
                "envios", jdbc.sql("SELECT count(*) FROM envio").query(Long.class).single(),
                "outboxPendientes", jdbc.sql("SELECT count(*) FROM outbox WHERE publicado_en IS NULL").query(Long.class).single(),
                "inbox", jdbc.sql("SELECT count(*) FROM inbox").query(Long.class).single(),
                "facturas", jdbc.sql("SELECT count(*) FROM factura").query(Long.class).single());
    }
}
```

```java
package com.academia.envios.outbox;

import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/** Una guía repetida es un conflicto del cliente (409), no un fallo del servidor (500). */
@RestControllerAdvice
public class ErroresHttp {

    @ExceptionHandler(DuplicateKeyException.class)
    ProblemDetail guiaRepetida(DuplicateKeyException e) {
        var problema = ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, "La guía ya está registrada");
        problema.setTitle("Guía duplicada");
        return problema;
    }
}
```

```bash
#!/bin/bash
# registrar-envio.sh GUIA CIUDAD PESO_GRAMOS — crea un envío (y su evento en la outbox)
curl -s -i -X POST localhost:8300/api/envios -H 'Content-Type: application/json' \
     -d "{\"guia\":\"$1\",\"ciudadDestino\":\"$2\",\"pesoGramos\":$3}" | sed -n '1p;$p'; echo
```

Corrida normal: dos envíos, una guía repetida y un peso inválido.

```text
$ ./registrar-envio.sh EN-4501 Pasto 1200 && ./registrar-envio.sh EN-4502 Tunja 800 && ./registrar-envio.sh EN-4501 Pasto 1200 && ./registrar-envio.sh EN-4503 Ibagué 0
HTTP/1.1 201 
{"eventoId":"25deddf6-db96-42c3-ad66-46ac0d00dd05"}
HTTP/1.1 201 
{"eventoId":"fb91ff33-db50-4f59-a5ab-34b189cedeb7"}
HTTP/1.1 409 
{"detail":"La guía ya está registrada","status":409,"title":"Guía duplicada"}
HTTP/1.1 400 
{"detail":"Invalid request content.","status":400,"title":"Bad Request"}
```

```text
21:25:17.709 INFO [scheduling-1] com.academia.envios.outbox.RelayOutbox: relay publicó EN-4501 25deddf6-db96-42c3-ad66-46ac0d00dd05 -> offset 0
21:25:17.715 INFO [ntainer#3-0-C-1] c.a.envios.outbox.ConsumidorFacturacion: factura creada para EN-4501 por 11600 COP (evento 25deddf6-db96-42c3-ad66-46ac0d00dd05)
21:25:17.718 INFO [scheduling-1] com.academia.envios.outbox.RelayOutbox: relay publicó EN-4502 fb91ff33-db50-4f59-a5ab-34b189cedeb7 -> offset 0
21:25:17.724 INFO [ntainer#3-0-C-1] c.a.envios.outbox.ConsumidorFacturacion: factura creada para EN-4502 por 10400 COP (evento fb91ff33-db50-4f59-a5ab-34b189cedeb7)
```

```text
$ curl -s localhost:8300/api/conteos
{"envios":2,"inbox":2,"facturas":2,"outboxPendientes":0}
```

```text
$ docker exec sb10-pg psql -U envios -c 'SELECT agregado_id, tipo, carga, publicado_en IS NOT NULL AS publicado FROM outbox ORDER BY creado_en'
 agregado_id |      tipo       |                               carga                               | publicado 
-------------+-----------------+-------------------------------------------------------------------+-----------
 EN-4501     | EnvioRegistrado | {"guia": "EN-4501", "pesoGramos": 1200, "ciudadDestino": "Pasto"} | t
 EN-4502     | EnvioRegistrado | {"guia": "EN-4502", "pesoGramos": 800, "ciudadDestino": "Tunja"}  | t
(2 rows)
```

Corrida con caída simulada (`--academia.outbox.fallar-antes-de-marcar=true`):

```text
$ ./registrar-envio.sh EN-4504 Popayán 2500
HTTP/1.1 201 
{"eventoId":"ab2e7999-2950-44c2-97ba-871b9c4d9fae"}
```

```text
21:25:56.650 INFO [scheduling-1] com.academia.envios.outbox.RelayOutbox: relay publicó EN-4504 ab2e7999-2950-44c2-97ba-871b9c4d9fae -> offset 1
21:25:56.665 INFO [ntainer#3-0-C-1] c.a.envios.outbox.ConsumidorFacturacion: factura creada para EN-4504 por 15500 COP (evento ab2e7999-2950-44c2-97ba-871b9c4d9fae)
21:25:56.662 ERROR [scheduling-1] o.s.s.s.TaskUtils$LoggingErrorHandler: Unexpected error occurred in scheduled task
java.lang.IllegalStateException: caída simulada después de publicar y antes de marcar
	at com.academia.envios.outbox.RelayOutbox.publicarPendientes(RelayOutbox.java:60) ~[!/:0.0.1-SNAPSHOT]
21:25:57.248 INFO [scheduling-1] com.academia.envios.outbox.RelayOutbox: relay publicó EN-4504 ab2e7999-2950-44c2-97ba-871b9c4d9fae -> offset 2
21:25:57.255 WARN [ntainer#3-0-C-1] c.a.envios.outbox.ConsumidorFacturacion: duplicado ignorado: evento ab2e7999-2950-44c2-97ba-871b9c4d9fae ya estaba en la inbox
```

```text
$ curl -s localhost:8300/api/conteos
{"outboxPendientes":0,"facturas":3,"inbox":3,"envios":3}
```

**Explicación por partes.**
- Corrida normal: el `409` de `EN-4501` sale del `@RestControllerAdvice`. El *rollback* deja la outbox sin evento
  huérfano: hay 2 envíos y 2 filas en la outbox.
- El `400` del peso 0 lo produce `@Positive` antes de tocar la base de datos.
- Corrida con caída: el relay publica `EN-4504` en el offset 1 y lanza la excepción. Facturación ya recibió el
  offset 1 y creó la factura.
- 598 ms después el relay vuelve a leer la misma fila, que seguía pendiente, y la publica en el offset 2. La inbox
  reconoce el mismo `evento-id` y descarta el duplicado.
- Los conteos cuadran: 3 envíos, 3 eventos en la inbox, 3 facturas y 0 pendientes.

La prueba `OutboxInboxIT` repite el escenario con contenedores nuevos:

```java
package com.academia.envios;

import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;

import java.time.Duration;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.simple.JdbcClient;
import com.academia.envios.outbox.NuevoEnvio;
import com.academia.envios.outbox.ServicioEnvios;

/** Kafka y PostgreSQL reales (Testcontainers). El relay falla una vez después de publicar. */
@SpringBootTest(properties = {"academia.outbox.fallar-antes-de-marcar=true", "server.port=0"})
@Import(TestcontainersConfiguration.class)
class OutboxInboxIT {

    @Autowired ServicioEnvios servicio;
    @Autowired JdbcClient jdbc;

    long contar(String sql) {
        return jdbc.sql(sql).query(Long.class).single();
    }

    @Test
    void unDuplicadoDelRelayNoGeneraDosFacturas() {
        servicio.registrar(new NuevoEnvio("EN-4471", "Bogotá", 1200));
        servicio.registrar(new NuevoEnvio("EN-4472", "Medellín", 800));

        await().atMost(Duration.ofSeconds(30)).untilAsserted(() -> {
            assertThat(contar("SELECT count(*) FROM outbox WHERE publicado_en IS NULL")).isZero();
            assertThat(contar("SELECT count(*) FROM inbox")).isEqualTo(2);
        });
        assertThat(contar("SELECT count(*) FROM factura")).isEqualTo(2);
        assertThat(contar("SELECT count(*) FROM factura WHERE guia = 'EN-4471'")).isEqualTo(1);
    }
}
```

> **Error común.** Consumir sin inbox. Con `--academia.inbox.activa=false` y la misma caída simulada:
>
> ```text
> $ ./registrar-envio.sh EN-4505 Montería 1000
> HTTP/1.1 201
> {"eventoId":"ca00e54f-562f-4577-8aad-03cd02cd6385"}
> ```
>
> ```text
> 21:26:32.227 INFO [scheduling-1] com.academia.envios.outbox.RelayOutbox: relay publicó EN-4505 ca00e54f-562f-4577-8aad-03cd02cd6385 -> offset 3
> 21:26:32.248 INFO [ntainer#3-0-C-1] c.a.envios.outbox.ConsumidorFacturacion: factura creada para EN-4505 por 11000 COP (evento ca00e54f-562f-4577-8aad-03cd02cd6385)
> java.lang.IllegalStateException: caída simulada después de publicar y antes de marcar
> 	at com.academia.envios.outbox.RelayOutbox.publicarPendientes(RelayOutbox.java:60) ~[!/:0.0.1-SNAPSHOT]
> 21:26:32.767 INFO [scheduling-1] com.academia.envios.outbox.RelayOutbox: relay publicó EN-4505 ca00e54f-562f-4577-8aad-03cd02cd6385 -> offset 4
> 21:26:32.773 INFO [ntainer#3-0-C-1] c.a.envios.outbox.ConsumidorFacturacion: factura creada para EN-4505 por 11000 COP (evento ca00e54f-562f-4577-8aad-03cd02cd6385)
> ```
>
> ```text
> $ docker exec sb10-pg psql -U envios -c "SELECT guia, valor_cop FROM factura WHERE guia = 'EN-4505'"
>   guia   | valor_cop
> ---------+-----------
>  EN-4505 |     11000
>  EN-4505 |     11000
> (2 rows)
> ```
>
> Dos facturas de 11 000 COP para una sola guía. Nada falló de forma visible: no hay excepción del consumidor ni
> alerta. El duplicado solo se nota cuando el cliente reclama.

> **Error común.** Escuchar un tópico que nadie creó. Antes de agregar el `NewTopic` de `envios.registrados`, el
> consumidor de facturación arrancó con esta advertencia:
>
> ```text
> 21:05:40.580 WARN [ntainer#1-0-C-1] org.apache.kafka.clients.NetworkClient: [Consumer clientId=consumer-facturacion-6, groupId=facturacion] The metadata response from the cluster reported a recoverable issue with correlation id 3 : {envios.registrados=UNKNOWN_TOPIC_OR_PARTITION}
> ```
>
> El broker de desarrollo crea el tópico al primer envío, con una partición. En producción la creación automática
> suele estar apagada y el consumidor espera para siempre. Declara cada tópico con `NewTopic`.

> **Buena práctica.** Guarda en la outbox el evento ya serializado y con su id. El relay no debe reconstruir el
> evento desde las tablas de negocio: si el envío cambia después, publicaría un estado que nunca existió.

> **Prevenir errores.** Prueba la caída. La propiedad `fallar-antes-de-marcar` existe solo para demostrar el hueco
> entre publicar y marcar; `OutboxInboxIT` la activa y exige una sola factura por guía.

> **Rendimiento.** El relay hace una consulta cada 500 ms aunque no haya nada. Con el índice parcial cuesta menos de
> un milisegundo. Si necesitas menos latencia, baja el intervalo; si necesitas menos carga, súbelo.

#### Checkpoint 3.1
El relay publica `EN-4504`, marca la fila y la JVM muere antes del *commit*. ¿Qué pasa en la siguiente corrida?

Respuesta: sin *commit*, el `UPDATE` no quedó. La fila sigue pendiente, el relay la publica otra vez y la inbox descarta el duplicado.

#### Checkpoint 3.2
¿Por qué la inbox usa el `evento-id` de la cabecera y no la pareja partición-offset?

Respuesta: el reenvío del relay es un mensaje nuevo con otro offset (1 y 2 en la corrida). Solo el id de la outbox es igual en los dos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Migra la base de datos
Arranca la aplicación: Flyway aplica `V1__envios_outbox_inbox.sql`. Comprueba las tablas con
`docker exec sb10-pg psql -U envios -c '\dt'`.

#### Paso 2 · Registra envíos
Ejecuta `./registrar-envio.sh EN-4501 Pasto 1200` y `./registrar-envio.sh EN-4502 Tunja 800`. Repite la primera y
comprueba el `409`. Consulta `curl -s localhost:8300/api/conteos`.

#### Paso 3 · Simula la caída
Reinicia con `--academia.outbox.fallar-antes-de-marcar=true`, registra `EN-4504` y busca `duplicado ignorado` en el
registro.

#### Paso 4 · Mide el daño sin inbox
Reinicia con `--academia.outbox.fallar-antes-de-marcar=true --academia.inbox.activa=false`, registra `EN-4505` y
cuenta sus facturas con `psql`.

#### Resumen
- La **doble escritura** entre base de datos y Kafka no se resuelve con `@Transactional`.
- El **patrón outbox** guarda el evento en la misma transacción que el cambio de negocio.
- El **relay** publica, espera el `ack` y marca; entre esos pasos puede duplicar, nunca perder.
- **SKIP LOCKED** deja trabajar varias instancias del relay sin esperar unas a otras.
- El **patrón inbox** guarda el id del evento con llave primaria en la misma transacción del efecto.
- Un **consumidor idempotente** produce el mismo efecto aunque el evento llegue dos veces.

#### Ejercicio verificable 1
Básico. La tarifa es 8 000 COP más 3 COP por gramo. ¿Cuánto factura `EN-4504` (2 500 g)? Compáralo con el registro.

Respuesta esperada: 15 500 COP (`factura creada para EN-4504 por 15500 COP`).

#### Ejercicio verificable 2
Intermedio. Después de la corrida con caída e inbox activa, ¿qué devuelve `/api/conteos`?

Respuesta esperada: `{"outboxPendientes":0,"facturas":3,"inbox":3,"envios":3}` (el orden de las claves puede variar).

#### Ejercicio verificable 3
Reto. Con la inbox apagada y la caída simulada, ¿cuántas filas devuelve
`SELECT guia, valor_cop FROM factura WHERE guia = 'EN-4505'` y qué offsets tuvieron los dos mensajes?

Respuesta esperada: 2 filas de 11 000 COP. Los mensajes fueron los offsets 3 y 4 de la partición de `EN-4505`.

#### En el trabajo
En pagos, logística y comercio electrónico la outbox es el patrón por defecto para publicar eventos de dominio. Los
equipos agregan una métrica de filas pendientes y su antigüedad: si crece, el relay está caído. Del lado consumidor,
la inbox (o una restricción única sobre el id del evento) es requisito de revisión de código en todo lo que mueve
dinero.

</details>

### Tema 4: Evolución de esquemas y Schema Registry · Avanzado · 55 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- describir un evento con un esquema Avro y publicarlo con el serializador de Apicurio;
- explicar cómo el mensaje lleva solo el id del esquema y cómo el consumidor lo resuelve;
- aplicar una regla de compatibilidad `BACKWARD` y decidir qué cambios de esquema la cumplen;
- detectar un cambio incompatible antes de desplegar, con la librería Avro y con la API del registro.

**Conceptos clave:** esquema Avro, registro de esquemas, compatibilidad BACKWARD, compatibilidad FORWARD, valor por defecto, esquema del escritor y del lector

#### El problema
La bodega consume `EnvioRegistrado` para planear el cargue. Facturación quiere agregar la franja de entrega y, más
adelante, el teléfono del destinatario. Hay consumidores desplegados con la versión vieja y mensajes viejos en el
tópico. Con JSON libre, un campo nuevo o renombrado rompe a alguien en producción sin aviso. ¿Cómo cambias el
contrato del evento y te enteras del daño antes de desplegar?

#### Glosario del tema

**esquema Avro**
- **Definición técnica:** documento JSON que describe un registro de Apache Avro: nombre, espacio de nombres y campos con tipo y, opcionalmente, valor por defecto; los datos binarios no llevan nombres de campo.
- **En palabras sencillas:** el formulario impreso; el mensaje solo trae lo que se escribió en las casillas, en orden.
- **Dónde se rompe la comparación:** sin el formulario no puedes leer las respuestas: los bytes no dicen qué casilla es cuál.
- **Ejemplo:** `envio-registrado-v1.avsc` con `guia`, `ciudadDestino` y `pesoGramos`.
- **Error típico:** asignar un campo que no está en el esquema: `GenericData.Record.put` lanza `AvroRuntimeException`.

**registro de esquemas**
- **Definición técnica:** servicio HTTP que guarda versiones de esquemas por artefacto (o *subject*), les asigna ids y aplica reglas de compatibilidad al registrar versiones nuevas.
- **En palabras sencillas:** el archivo central de formularios, que se niega a aceptar uno nuevo si los lectores viejos no lo pueden leer.
- **Dónde se rompe la comparación:** solo protege si las reglas están activas; sin regla, acepta cualquier cosa.
- **Ejemplo:** Apicurio Registry 3.3.5 en `localhost:54302`, con el artefacto `envios.registrados.avro-value`.
- **Error típico:** asumir que la compatibilidad viene activada: en Apicurio la configuración global es `NONE`.

**compatibilidad BACKWARD**
- **Definición técnica:** regla según la cual un consumidor con el esquema nuevo puede leer datos escritos con el esquema anterior.
- **En palabras sencillas:** el formulario nuevo entiende los formularios viejos que ya están archivados.
- **Dónde se rompe la comparación:** no garantiza lo contrario: un consumidor viejo quizá no entienda datos nuevos.
- **Ejemplo:** v2 agrega `franjaEntrega` con `"default": "CUALQUIERA"` y es compatible hacia atrás.
- **Error típico:** agregar un campo sin valor por defecto: el lector nuevo no sabe qué poner al leer datos viejos.

**compatibilidad FORWARD**
- **Definición técnica:** regla según la cual un consumidor con el esquema anterior puede leer datos escritos con el esquema nuevo.
- **En palabras sencillas:** los lectores viejos entienden los formularios nuevos.
- **Dónde se rompe la comparación:** protege a los consumidores viejos, no a los nuevos.
- **Ejemplo:** quitar `pesoGramos` es compatible `BACKWARD` pero no `FORWARD`.
- **Error típico:** elegir la regla sin saber quién se despliega primero, productor o consumidores.

**valor por defecto**
- **Definición técnica:** valor declarado con `default` en un campo Avro; el lector lo usa cuando el esquema del escritor no tiene ese campo.
- **En palabras sencillas:** lo que se escribe en la casilla cuando el formulario viejo no la tenía.
- **Dónde se rompe la comparación:** el valor por defecto no se guarda en los bytes viejos; lo pone el lector al leer.
- **Ejemplo:** un mensaje v1 leído con v2 trae `"franjaEntrega": "CUALQUIERA"`.
- **Error típico:** usar `null` como defecto sin declarar el tipo como unión `["null", "string"]`.

**esquema del escritor y del lector**
- **Definición técnica:** en Avro, el escritor serializa con su esquema y el lector deserializa con el suyo; la resolución de esquemas casa campos por nombre y aplica defectos y promociones.
- **En palabras sencillas:** quien llenó el formulario y quien lo lee pueden tener ediciones distintas; Avro traduce entre ellas.
- **Dónde se rompe la comparación:** para traducir, el lector necesita el esquema exacto del escritor; por eso el mensaje trae su id.
- **Ejemplo:** `new GenericDatumReader<>(v1, v2)` lee bytes v1 con el esquema v2.
- **Error típico:** deserializar con un solo esquema distinto del escritor: Avro lee bytes desalineados y falla o produce basura.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo

Piensa en el formulario de recepción de paquetes. La primera edición tenía guía, ciudad y peso. La segunda agrega
«franja de entrega». En la bodega hay cajas llenas de formularios viejos, y unos operarios tienen la edición nueva y
otros la vieja.

Para que nadie se enrede, hay dos reglas. La edición nueva dice qué poner en la franja cuando el formulario viejo no
la trae: «CUALQUIERA». Y un archivo central revisa cada edición nueva antes de imprimirla: si los formularios viejos
no se pueden leer con ella, la rechaza.

Con eventos pasa igual. El esquema Avro es el formulario; el registro de esquemas es el archivo central. El
productor no envía el formulario completo en cada mensaje: envía el número de edición. El consumidor pide esa
edición al registro una vez y la guarda en caché.

El resultado es un contrato explícito. Un cambio que rompe consumidores se descubre al registrar el esquema, no
cuando la bodega deja de cargar camiones.

##### 2. Definición formal y vocabulario

Un **esquema Avro** de tipo `record` lista campos con nombre, tipo y, opcionalmente, `default`. La codificación
binaria escribe los valores en el orden del esquema, sin nombres: los 3 campos de v1 del laboratorio ocupan 18 bytes.
Por eso, sin el esquema del escritor, los bytes no se pueden interpretar.

La especificación de Avro define la **resolución de esquemas** entre el **esquema del escritor y del lector**. Los
campos se casan por nombre. Si el lector tiene un campo que el escritor no tiene, usa su **valor por defecto**. Si no
hay defecto, es un error. Si el escritor tiene un campo que el lector no tiene, se ignora.

Un **registro de esquemas** guarda versiones por artefacto. Apicurio 3.3.5 asigna a cada contenido un `contentId` y
a cada versión un `globalId`. Con la estrategia por defecto (`TopicIdStrategy`), el artefacto del valor del tópico
`envios.registrados.avro` se llama `envios.registrados.avro-value`.

La **compatibilidad BACKWARD** exige que el esquema nuevo lea datos del anterior. La **compatibilidad FORWARD** exige
lo contrario. `FULL` exige ambas, y las variantes `_TRANSITIVE` comparan contra todas las versiones, no solo la
última. El registro aplica la regla al registrar una versión nueva y rechaza la que no cumple.

##### 3. Cómo funciona por dentro, paso a paso

```mermaid
sequenceDiagram
  participant P as PublicadorAvro
  participant S as AvroKafkaSerializer
  participant R as Apicurio Registry
  participant K as Kafka
  participant D as AvroKafkaDeserializer
  participant C as ConsumidorAvro
  P->>S: GenericRecord (esquema v2)
  S->>R: ¿existe este contenido en envios.registrados.avro-value?
  R->>R: regla COMPATIBILITY=BACKWARD contra v1
  R-->>S: versión 2, contentId 2
  S->>K: bytes = 0x00 + contentId (4 bytes) + datos Avro
  K-->>D: mismos bytes
  D->>R: esquema del contentId 2 (una vez, luego caché)
  D-->>C: GenericRecord con el esquema del escritor
```

Primero, `PublicadorAvro` lee el `.avsc` del *classpath* con `Schema.Parser` y crea un `GenericData.Record`. No hay
clases generadas: el registro funciona como un mapa con tipos validados por el esquema.

Segundo, el `KafkaTemplate` del publicador usa la fábrica de productores de Spring Boot con dos cambios: el
serializador de valor `AvroKafkaSerializer` y la URL del registro.

```java
this.kafka = new KafkaTemplate<>(fabrica, Map.of(
        ProducerConfig.VALUE_SERIALIZER_CLASS_CONFIG, AvroKafkaSerializer.class,
        "apicurio.registry.url", urlRegistro,
        "apicurio.registry.auto-register", "true"));
```

Tercero, al serializar, el serializador busca el esquema en el registro. Con `auto-register` en `true` registra la
versión si no existe. El registro aplica las reglas del artefacto: si la versión rompe la regla, responde 400 con
`RuleViolationException`.

Cuarto, el serializador escribe el byte mágico `0x00`, el id en 4 bytes y los datos Avro. Lo confirman las fuentes de
3.3.5: `AbstractSerDe.MAGIC_BYTE = 0x0`, `Default4ByteIdHandler` y la opción `contentId` por defecto. Las cabeceras de
Kafka no se usan por defecto (`apicurio.registry.headers.enabled` es `false`).

Quinto, el consumidor configura `AvroKafkaDeserializer` en las `properties` de su `@KafkaListener`. Lee el id, pide el
esquema al registro una vez y lo guarda en caché. Devuelve un `GenericRecord` con el esquema del escritor. Por eso
`ConsumidorAvro` pregunta `hasField("franjaEntrega")`: en los mensajes v1 ese campo no existe.

Sexto, si quieres que el consumidor vea siempre un mismo esquema, aplicas la resolución de Avro con tu esquema
lector. Lo hace la prueba `EvolucionEsquemasTest` con `new GenericDatumReader<>(v1, v2)`.

##### 4. Reglas, variantes y casos límite

Con `BACKWARD`, agregar un campo con valor por defecto está permitido. Quitar un campo también: el lector nuevo
ignora el campo que sobra en los datos viejos. Agregar un campo sin defecto está prohibido: el lector nuevo no sabría
qué poner. Cambiar un `int` por `long` está permitido por las promociones de Avro; lo contrario no.

Con `FORWARD`, quitar un campo sin defecto está prohibido: el lector viejo lo exige y los datos nuevos no lo traen.
En el laboratorio, quitar `pesoGramos` dio `is_compatible: true` con `BACKWARD` y `false` con `FORWARD`.

El orden de despliegue decide la regla. `BACKWARD` sirve cuando actualizas primero a los consumidores: ellos leen
datos viejos y nuevos. `FORWARD` sirve cuando actualizas primero al productor. `FULL` te libera del orden a cambio
de permitir menos cambios.

Renombrar un campo es quitar uno y agregar otro. Avro admite `aliases` en el lector para casar el nombre viejo, pero
el registro evalúa la compatibilidad igual que cualquier otro cambio.

En Apicurio 3.3.5 la configuración global de compatibilidad es `NONE`; la API compatible con Confluent la muestra
como `{"compatibilityLevel":"NONE"}`. Sin una regla, el registro acepta cualquier versión nueva. Activa la regla
por artefacto o de forma global antes del primer cambio.

Apicurio responde 400 a una violación de regla. Confluent Schema Registry responde 409 al registrar una versión
incompatible. Si cambias de registro, revisa el manejo de errores de tu pipeline.

`auto-register=true` es cómodo en desarrollo y peligroso en producción: cualquier productor desplegado registra
versiones. Lo habitual es registrar desde CI y dejar a los productores solo buscar.

##### 5. Relación con lo que ya sabes y lo que viene

En el Tema 1, el JSON llevaba el nombre de cada campo y el deserializador confiaba en paquetes Java. No había
contrato: un renombre en el productor rompía al consumidor en tiempo de ejecución. Avro con registro mueve ese fallo
al momento de registrar.

El versionado de API del Módulo 2, Tema 8, resolvía el mismo dilema para HTTP: varias versiones vivas a la vez. En
eventos no puedes elegir versión al leer, porque los mensajes viejos ya están escritos. Por eso las reglas de
compatibilidad pesan más que en HTTP.

La outbox del Tema 3 puede guardar la carga en Avro en lugar de JSON. Spring Cloud Stream (Módulo 11) y la
documentación de contratos con C4 y ADR (Módulo 15) retoman estas decisiones.

#### Problema resuelto 4.1
Publica `EnvioRegistrado` en Avro con tres esquemas: v1, v2 compatible y v3 incompatible. Activa la regla
`BACKWARD` después de v1 y observa qué acepta el registro y qué recibe la bodega.

**Razonamiento:**
1. Los tres `.avsc` viven en `src/main/resources/avro`; v2 agrega un campo con defecto y v3 uno sin defecto.
2. El publicador elige la versión por la URL: `POST /api/avro/{version}`.
3. El consumidor se escribió pensando en v1 y tolera la ausencia de `franjaEntrega`.
4. La regla se activa con la API REST del registro; el chequeo de compatibilidad se hace con `curl` y con la librería Avro.

```text
{
  "type": "record",
  "name": "EnvioRegistrado",
  "namespace": "com.academia.envios.avro",
  "doc": "Versión 1: lo mínimo para facturar un envío",
  "fields": [
    {"name": "guia", "type": "string"},
    {"name": "ciudadDestino", "type": "string"},
    {"name": "pesoGramos", "type": "int"}
  ]
}
```

```text
{
  "type": "record",
  "name": "EnvioRegistrado",
  "namespace": "com.academia.envios.avro",
  "doc": "Versión 2: agrega la franja de entrega CON valor por defecto (cambio compatible)",
  "fields": [
    {"name": "guia", "type": "string"},
    {"name": "ciudadDestino", "type": "string"},
    {"name": "pesoGramos", "type": "int"},
    {"name": "franjaEntrega", "type": "string", "default": "CUALQUIERA"}
  ]
}
```

```text
{
  "type": "record",
  "name": "EnvioRegistrado",
  "namespace": "com.academia.envios.avro",
  "doc": "Versión 3 ROTA: agrega un campo obligatorio SIN valor por defecto",
  "fields": [
    {"name": "guia", "type": "string"},
    {"name": "ciudadDestino", "type": "string"},
    {"name": "pesoGramos", "type": "int"},
    {"name": "franjaEntrega", "type": "string", "default": "CUALQUIERA"},
    {"name": "telefonoDestinatario", "type": "string"}
  ]
}
```

```java
package com.academia.envios.esquemas;

import io.apicurio.registry.serde.avro.AvroKafkaSerializer;
import java.io.IOException;
import java.io.InputStream;
import java.util.Map;
import java.util.concurrent.TimeUnit;
import org.apache.avro.Schema;
import org.apache.avro.generic.GenericData;
import org.apache.avro.generic.GenericRecord;
import org.apache.kafka.clients.producer.ProducerConfig;
import org.apache.kafka.clients.producer.RecordMetadata;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ClassPathResource;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.core.ProducerFactory;
import org.springframework.stereotype.Component;

/** Publica EnvioRegistrado en Avro. El serializador registra el esquema y escribe solo su id en el mensaje. */
@Component
public class PublicadorAvro {

    public static final String TOPICO = "envios.registrados.avro";
    private final KafkaTemplate<String, GenericRecord> kafka;

    public PublicadorAvro(ProducerFactory<String, GenericRecord> fabrica,
                          @Value("${academia.registro.url}") String urlRegistro) {
        this.kafka = new KafkaTemplate<>(fabrica, Map.of(
                ProducerConfig.VALUE_SERIALIZER_CLASS_CONFIG, AvroKafkaSerializer.class,
                "apicurio.registry.url", urlRegistro,
                "apicurio.registry.auto-register", "true"));       // el productor registra versiones nuevas
    }

    public RecordMetadata publicar(String version, Map<String, Object> campos) throws Exception {
        Schema esquema = leerEsquema(version);
        GenericRecord registro = new GenericData.Record(esquema);
        campos.forEach(registro::put);                             // un campo desconocido lanza AvroRuntimeException
        return kafka.send(TOPICO, (String) campos.get("guia"), registro).get(10, TimeUnit.SECONDS).getRecordMetadata();
    }

    static Schema leerEsquema(String version) throws IOException {
        var recurso = new ClassPathResource("avro/envio-registrado-" + version + ".avsc");
        try (InputStream entrada = recurso.getInputStream()) {
            return new Schema.Parser().parse(entrada);
        }
    }
}
```

```java
package com.academia.envios.esquemas;

import org.apache.avro.generic.GenericRecord;
import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

/** Consumidor escrito cuando solo existía la v1. Lee cada mensaje con el esquema con que se escribió. */
@Component
public class ConsumidorAvro {

    private static final Logger log = LoggerFactory.getLogger(ConsumidorAvro.class);

    @KafkaListener(topics = PublicadorAvro.TOPICO, groupId = "bodega", properties = {
            "value.deserializer=io.apicurio.registry.serde.avro.AvroKafkaDeserializer",
            "apicurio.registry.url=${academia.registro.url}"})
    public void recibir(ConsumerRecord<String, GenericRecord> registro) {
        GenericRecord r = registro.value();
        // la franja solo existe en mensajes v2; en los v1 el campo no está en el esquema del escritor
        Object franja = r.hasField("franjaEntrega") ? r.get("franjaEntrega") : "(no viene: mensaje v1)";
        log.info("bodega offset {}: {} a {} ({} g), franja={}, campos={}", registro.offset(), r.get("guia"),
                r.get("ciudadDestino"), r.get("pesoGramos"), franja, r.getSchema().getFields().size());
    }
}
```

```java
package com.academia.envios.esquemas;

import java.util.Map;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class AvroController {

    private final PublicadorAvro publicador;

    public AvroController(PublicadorAvro publicador) {
        this.publicador = publicador;
    }

    @PostMapping("/api/avro/{version}")
    public Map<String, Object> publicar(@PathVariable String version, @RequestBody Map<String, Object> campos)
            throws Exception {
        var meta = publicador.publicar(version, campos);
        return Map.of("version", version, "particion", meta.partition(), "offset", meta.offset());
    }
}
```

Estado inicial del registro:

```text
$ curl -s localhost:54302/apis/registry/v3/system/info
{"name":"Apicurio Registry (SQL)","description":"High performance, runtime registry for schemas and API designs.","version":"3.3.5","builtOn":"2026-11-19T21:16:55Z"}
```

```text
$ curl -s localhost:54302/apis/ccompat/v7/config
{"compatibilityLevel":"NONE"}
```

Publica v1 y mira lo que registró el serializador:

```text
$ curl -s -X POST localhost:8300/api/avro/v1 -H 'Content-Type: application/json' -d '{"guia":"EN-4601","ciudadDestino":"Manizales","pesoGramos":900}'
{"particion":1,"version":"v1","offset":0}
```

```text
$ curl -s localhost:54302/apis/registry/v3/groups/default/artifacts/envios.registrados.avro-value/versions
{"count":1,"versions":[{"createdOn":"2026-11-26T02:27:08Z","owner":"","artifactType":"AVRO","state":"ENABLED","globalId":1,"version":"1","contentId":1,"artifactId":"envios.registrados.avro-value","modifiedBy":"","modifiedOn":"2026-11-26T02:27:08Z"}]}
```

Activa la regla y publica v2 y v3:

```text
$ curl -s -i -X POST localhost:54302/apis/registry/v3/groups/default/artifacts/envios.registrados.avro-value/rules -H 'Content-Type: application/json' -d '{"ruleType":"COMPATIBILITY","config":"BACKWARD"}' | head -1
HTTP/1.1 204 No Content
```

```text
$ curl -s -X POST localhost:8300/api/avro/v2 -H 'Content-Type: application/json' -d '{"guia":"EN-4602","ciudadDestino":"Pereira","pesoGramos":1500,"franjaEntrega":"MAÑANA"}'
{"particion":2,"version":"v2","offset":0}
```

```text
$ curl -s -X POST localhost:8300/api/avro/v3-rota -H 'Content-Type: application/json' -d '{"guia":"EN-4603","ciudadDestino":"Armenia","pesoGramos":700,"franjaEntrega":"TARDE","telefonoDestinatario":"3001234567"}'
{"timestamp":"2026-11-26T02:27:12.821Z","status":500,"error":"Internal Server Error","path":"/api/avro/v3-rota"}
```

```text
21:27:09.157 INFO [ntainer#0-0-C-1] c.a.envios.esquemas.ConsumidorAvro: bodega offset 0: EN-4601 a Manizales (900 g), franja=(no viene: mensaje v1), campos=3
21:27:12.566 INFO [ntainer#0-0-C-1] c.a.envios.esquemas.ConsumidorAvro: bodega offset 0: EN-4602 a Pereira (1500 g), franja=MAÑANA, campos=4
21:27:12.785 ERROR [nio-8300-exec-5] i.a.registry.resolver.cache.ERCache: Cache load failed after 0 retries
io.apicurio.registry.rest.client.models.RuleViolationProblemDetails
21:27:12.801 ERROR [nio-8300-exec-5] o.a.c.c.C.[.[.[/].[dispatcherServlet]: Servlet.service() for servlet [dispatcherServlet] in context with path [] threw exception [Request processing failed: java.lang.RuntimeException: io.apicurio.registry.rest.client.models.RuleViolationProblemDetails] with root cause
io.apicurio.registry.rest.client.models.RuleViolationProblemDetails
```

```text
$ curl -s localhost:54302/apis/registry/v3/groups/default/artifacts/envios.registrados.avro-value/versions | jq -c '.versions[] | {version, globalId, contentId}'
{"version":"1","globalId":1,"contentId":1}
{"version":"2","globalId":2,"contentId":2}
```

**Explicación por partes.**
- La configuración global `NONE` confirma que, sin regla, el registro no protege nada.
- v1 se registró sola (`auto-register`) como versión 1, `contentId` 1. La bodega la leyó con 3 campos y sin franja.
- La regla `COMPATIBILITY=BACKWARD` se creó con `204 No Content`.
- v2 pasó la regla y quedó como versión 2. La bodega, sin cambiar su código, leyó `franja=MAÑANA` con 4 campos.
- v3 violó la regla. El registro la rechazó y el productor no envió nada a Kafka: la bodega no recibió basura.
- Al final solo hay dos versiones: la v3 nunca existió para nadie.

La misma conclusión, sin broker ni registro, con la librería Avro:

```java
package com.academia.envios;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import org.apache.avro.Schema;
import org.apache.avro.SchemaCompatibility;
import org.apache.avro.SchemaCompatibility.SchemaCompatibilityType;
import org.apache.avro.generic.GenericData;
import org.apache.avro.generic.GenericDatumReader;
import org.apache.avro.generic.GenericDatumWriter;
import org.apache.avro.generic.GenericRecord;
import org.apache.avro.io.DecoderFactory;
import org.apache.avro.io.EncoderFactory;
import org.junit.jupiter.api.Test;

/** Reglas de evolución comprobadas con la propia librería Avro, sin broker ni registro. */
class EvolucionEsquemasTest {

    static Schema esquema(String version) throws Exception {
        try (InputStream in = EvolucionEsquemasTest.class.getResourceAsStream("/avro/envio-registrado-" + version + ".avsc")) {
            return new Schema.Parser().parse(in);
        }
    }

    @Test
    void lectorV2LeeDatosV1UsandoElValorPorDefecto() throws Exception {
        Schema v1 = esquema("v1"), v2 = esquema("v2");
        // 1. un productor viejo escribe con v1
        GenericRecord viejo = new GenericData.Record(v1);
        viejo.put("guia", "EN-4471");
        viejo.put("ciudadDestino", "Bogotá");
        viejo.put("pesoGramos", 1200);
        var bytes = new ByteArrayOutputStream();
        var codificador = EncoderFactory.get().binaryEncoder(bytes, null);
        new GenericDatumWriter<GenericRecord>(v1).write(viejo, codificador);
        codificador.flush();
        // 2. un consumidor nuevo lee con v2: Avro resuelve escritor (v1) contra lector (v2)
        var lector = new GenericDatumReader<GenericRecord>(v1, v2);
        GenericRecord leido = lector.read(null, DecoderFactory.get().binaryDecoder(bytes.toByteArray(), null));
        System.out.println("bytes v1=" + bytes.size() + " leído con v2=" + leido);
        assertThat(leido.get("franjaEntrega")).hasToString("CUALQUIERA");
    }

    @Test
    void compatibilidadSegunAvro() throws Exception {
        Schema v1 = esquema("v1"), v2 = esquema("v2"), v3 = esquema("v3-rota");
        var v2LeeV1 = SchemaCompatibility.checkReaderWriterCompatibility(v2, v1);
        var v3LeeV2 = SchemaCompatibility.checkReaderWriterCompatibility(v3, v2);
        System.out.println("v2 lee v1: " + v2LeeV1.getType());
        System.out.println("v3 lee v2: " + v3LeeV2.getType() + " " + v3LeeV2.getResult().getIncompatibilities());
        assertThat(v2LeeV1.getType()).isEqualTo(SchemaCompatibilityType.COMPATIBLE);
        assertThat(v3LeeV2.getType()).isEqualTo(SchemaCompatibilityType.INCOMPATIBLE);
    }
}
```

```text
v2 lee v1: COMPATIBLE
v3 lee v2: INCOMPATIBLE
bytes v1=18 leído con v2={"guia": "EN-4471", "ciudadDestino": "Bogotá", "pesoGramos": 1200, "franjaEntrega": "CUALQUIERA"}
DLT clave=EN-4490 causa=com.academia.envios.reintentos.TelefonoInvalidoException
```

> **Error común.** Leer solo la excepción de Java. El serializador de Apicurio 3.3.5 informó así el rechazo de v3:
>
> ```text
> io.apicurio.registry.rest.client.models.RuleViolationProblemDetails
> ```
>
> No dice qué campo falló ni qué regla. La respuesta HTTP del registro sí lo dice. Pide el chequeo y el registro
> directo con `curl`:
>
> ```text
> $ jq -n --rawfile s src/main/resources/avro/envio-registrado-v3-rota.avsc '{schema: $s}' | curl -s -X POST localhost:54302/apis/ccompat/v7/compatibility/subjects/envios.registrados.avro-value/versions/latest -H 'Content-Type: application/json' -d @-
> {"is_compatible":false}
> ```
>
> ```text
> $ jq -n --rawfile s src/main/resources/avro/envio-registrado-v3-rota.avsc '{content: {content: $s, contentType: "application/json"}}' | curl -s -w '\nHTTP %{http_code}\n' -X POST localhost:54302/apis/registry/v3/groups/default/artifacts/envios.registrados.avro-value/versions -H 'Content-Type: application/json' -d @-
> {"causes":[{"description":"telefonoDestinatario","context":"/fields/4"}],"detail":"Incompatible artifact: envios.registrados.avro-value [AVRO], num of incompatible diffs: {1}, list of diff types: [telefonoDestinatario at /fields/4] Causes: telefonoDestinatario at /fields/4","title":"Incompatible artifact: envios.registrados.avro-value [AVRO], num of incompatible diffs: {1}, list of diff types: [telefonoDestinatario at /fields/4]","status":400,"name":"RuleViolationException"}
> HTTP 400
> ```
>
> La causa es `telefonoDestinatario at /fields/4`: un campo sin defecto. Corrige con `"default": ""` o con una unión
> `["null", "string"]` y `"default": null`.

> **Buena práctica.** Haz el chequeo de compatibilidad en CI, antes de desplegar, con el mismo `curl` a
> `/apis/ccompat/v7/compatibility/subjects/{subject}/versions/latest`. Si responde `false`, el pipeline se detiene.

> **Prevenir errores.** Activa la regla de compatibilidad el mismo día que creas el artefacto. En Apicurio el valor
> global es `NONE`; con él, la v3 rota se habría registrado sin queja.

> **Ingeniería de software.** Avro sin clases generadas (`GenericRecord`) es flexible pero débil en compilación. En
> un servicio grande se generan clases desde los `.avsc` con un plugin de Gradle; el `.avsc` sigue siendo el contrato.

#### Checkpoint 4.1
¿Por qué el mensaje Avro de v1 ocupa 18 bytes y no incluye los nombres `guia` ni `ciudadDestino`?

Respuesta: la codificación binaria escribe solo los valores en el orden del esquema. Los nombres están en el esquema, que el consumidor obtiene del registro con el id.

#### Checkpoint 4.2
Con la regla `BACKWARD`, ¿puedes quitar el campo `pesoGramos` en una versión nueva?

Respuesta: sí. El lector nuevo ignora ese campo en los datos viejos. El registro respondió `{"is_compatible":true}`; con `FORWARD` respondió `false`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Revisa el registro
Con los servicios arriba, consulta `curl -s localhost:54302/apis/registry/v3/system/info` y
`curl -s localhost:54302/apis/ccompat/v7/config`.

#### Paso 2 · Publica las tres versiones
Publica v1, crea la regla `BACKWARD` y publica v2 y v3 con los `curl` del problema resuelto. Busca `bodega` en el
registro de la aplicación.

#### Paso 3 · Chequea antes de registrar
Ejecuta el chequeo de compatibilidad con `jq` y `curl` contra la v3 rota. Agrégale `"default": ""` al campo
`telefonoDestinatario` y repite.

#### Paso 4 · Corre la prueba de Avro
Ejecuta `./gradlew --no-daemon test --tests "*EvolucionEsquemasTest"` y lee la salida en
`build/test-results/test`.

#### Resumen
- Un **esquema Avro** describe los campos; los datos binarios no llevan nombres.
- El **registro de esquemas** guarda versiones, asigna ids y aplica reglas al registrar.
- El mensaje lleva `0x00` y el id del esquema en 4 bytes; el consumidor resuelve el esquema y lo guarda en caché.
- **Compatibilidad BACKWARD**: el lector nuevo lee datos viejos. **Compatibilidad FORWARD**: el lector viejo lee datos nuevos.
- Un campo nuevo necesita **valor por defecto** para ser compatible hacia atrás.
- Avro resuelve el **esquema del escritor y del lector** por nombre de campo.

#### Ejercicio verificable 1
Básico. Lee bytes v1 con el esquema v2. ¿Qué valor tiene `franjaEntrega`?

Respuesta esperada: `CUALQUIERA`, el defecto de v2. La prueba imprimió
`{"guia": "EN-4471", "ciudadDestino": "Bogotá", "pesoGramos": 1200, "franjaEntrega": "CUALQUIERA"}`.

#### Ejercicio verificable 2
Intermedio. Agrega `"default": ""` a `telefonoDestinatario` en la v3 y chequea la compatibilidad con la regla `BACKWARD`.

Respuesta esperada: `{"is_compatible":true}`.

#### Ejercicio verificable 3
Reto. Cambia la regla del artefacto a `FORWARD` con
`curl -X PUT …/apis/ccompat/v7/config/envios.registrados.avro-value -d '{"compatibility":"FORWARD"}'` y chequea una
v2 sin `pesoGramos`. ¿Qué responde y por qué?

Respuesta esperada: `{"is_compatible":false}`. Con `FORWARD`, un consumidor con v2 debe leer datos nuevos, y
`pesoGramos` no tiene defecto en v2. Con `BACKWARD` la misma versión da `true`.

#### En el trabajo
En empresas con muchos equipos sobre Kafka, el registro de esquemas es infraestructura compartida y los `.avsc` viven
en un repositorio de contratos. Un pull request que cambia un esquema dispara el chequeo de compatibilidad; si falla,
no se fusiona. Los productores en producción solo buscan esquemas, nunca los registran.

</details>

### Proyecto 10: Flujo de eventos de envíos confiable de punta a punta

Integra los cuatro temas en un solo servicio, el del laboratorio `sb10`. El servicio registra envíos, publica su
historial de estados, notifica al destinatario, factura una sola vez por guía y publica un contrato Avro para la
bodega.

**Qué debe cumplir:**
1. Los eventos de una misma guía se publican con la guía como clave y se consumen en orden.
2. Un mensaje ilegible no bloquea su partición: termina en `<tópico>-dlt` con su causa en las cabeceras.
3. Los errores transitorios se reintentan con espera exponencial y límite; los permanentes van directo a la DLT.
4. Registrar un envío y su evento es una sola transacción; una guía repetida responde `409` sin dejar eventos huérfanos.
5. Un duplicado del relay no genera una segunda factura.
6. El esquema Avro del evento tiene regla `BACKWARD` y un cambio incompatible se rechaza antes de llegar a Kafka.
7. Las pruebas automáticas corren contra Kafka y PostgreSQL reales con Testcontainers.

**Pruebas y evidencia real:**

| Requisito | Cómo se comprobó | Evidencia de la corrida |
|---|---|---|
| 1 | `./demo-tema1.sh` y registro del grupo `seguimiento` | `EN-4471`: o0 `REGISTRADO`, o3 `EN_RUTA`, o5 `ENTREGADO`, todos en la partición 2 |
| 2 | Arranque con paquetes de confianza erróneos | `DLT seguimiento: clave=EN-4475 offset original 2 (206 bytes) por DeserializationException` |
| 3 | `./notificar.sh` con Leticia, `SIN-TELEFONO` y Mitú | Leticia entregado al tercer intento; Mitú a la DLT tras `intento 4 falló`; teléfono inválido a la DLT al primer intento |
| 4 | `./registrar-envio.sh EN-4501 …` dos veces | `HTTP/1.1 409` con `"title":"Guía duplicada"`; outbox con 2 filas para 2 envíos |
| 5 | Caída simulada del relay, con y sin inbox | Con inbox: `duplicado ignorado`, 3 facturas para 3 envíos. Sin inbox: 2 facturas para `EN-4505` |
| 6 | `curl` a Apicurio y `POST /api/avro/v3-rota` | `"status":400,"name":"RuleViolationException"`; solo existen las versiones 1 y 2 |
| 7 | `./gradlew --no-daemon test` | 4 pruebas `PASSED`, `BUILD SUCCESSFUL in 50s` |

```text
$ ./gradlew --no-daemon test
EvolucionEsquemasTest > compatibilidadSegunAvro() PASSED
EvolucionEsquemasTest > lectorV2LeeDatosV1UsandoElValorPorDefecto() PASSED
OutboxInboxIT > unDuplicadoDelRelayNoGeneraDosFacturas() PASSED
ReintentosDltIT > errorPermanenteVaDirectoALaDlt() PASSED
BUILD SUCCESSFUL in 50s
4 actionable tasks: 2 executed, 2 up-to-date
```

**Entregables:**
- el proyecto Gradle con el código de los cuatro temas y `servicios.sh`;
- la migración `V1__envios_outbox_inbox.sql`;
- los tres esquemas `.avsc` y el comando de chequeo de compatibilidad listo para CI;
- las pruebas `EvolucionEsquemasTest`, `OutboxInboxIT` y `ReintentosDltIT` en verde;
- una nota corta que explique qué garantía de entrega tiene cada consumidor y por qué.

**Para ir más lejos:** agrega una métrica de Micrometer con las filas pendientes de la outbox (Módulo 7, Tema 6) y un
health check que falle si la más antigua tiene más de un minuto.
