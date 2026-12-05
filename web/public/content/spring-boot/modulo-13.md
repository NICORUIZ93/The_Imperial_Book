# Módulo 13: WebFlux y programación reactiva

**Entorno comprobado para esta edición (2026-11-26):** Linux x86_64 (Ubuntu 24.04, 2 núcleos), OpenJDK 25.0.5.1,
Gradle 9.9.2 con Kotlin DSL, Spring Boot 4.2.0, Spring Framework 7.1.0 (Spring WebFlux), Reactor Core 3.9.0, Reactor
Netty 1.4.0, Spring Data R2DBC 4.2.0 con el driver `r2dbc-postgresql` 1.1.3 y PostgreSQL 17 (`postgres:17-alpine`,
puerto 54330; API reactiva en 8330 y comparación con Spring MVC en 8331). Todo se ejecutó en una sola pasada: un
`bootJar`, 5 pruebas (3 de Reactor con `StepVerifier` y 2 de WebFlux con Testcontainers), dos programas de Reactor,
la aplicación con todas sus peticiones `curl` y las mediciones de carga. Límites honestos: la máquina era compartida
y tuvo una carga media de 10 a 12 durante las mediciones del Tema 4; los tiempos absolutos varían, las proporciones
entre variantes no.

Las aplicaciones de los módulos anteriores usan un hilo por petición: mientras esperan a la base de datos o a otro
servicio, ese hilo no hace nada más. La programación reactiva propone otra cosa: pocos hilos que nunca esperan, y
flujos de datos que avisan cuando llega cada elemento. Spring WebFlux es la versión reactiva de Spring MVC; R2DBC, la
de JDBC. Este módulo te enseña a usarlas bien y, sobre todo, a decidir cuándo no usarlas.

**Al terminar este módulo podrás:**
- construir y combinar `Mono` y `Flux`, y explicar por qué nada ocurre hasta la suscripción;
- controlar la contrapresión con `request(n)`, `limitRate` y estrategias como `onBackpressureDrop`;
- escribir endpoints reactivos anotados y funcionales, incluido un flujo de eventos SSE;
- persistir con Spring Data R2DBC y `DatabaseClient`, con transacciones reactivas;
- medir el costo de bloquear el event loop y comparar WebFlux con Spring MVC y con hilos virtuales.

**Esquema del módulo:** Tema 1 (Mono, Flux y backpressure) → Tema 2 (WebFlux: controladores y endpoints funcionales)
→ Tema 3 (R2DBC y persistencia reactiva) → Tema 4 (cuándo NO usar reactive) → Proyecto 13.

**Qué necesitas saber antes:** **validación con Bean Validation** (Módulo 2, Tema 2) y **manejo centralizado de
errores** (Módulo 2, Tema 3); **`JdbcClient`** y **`@Transactional`** (Módulo 3, Temas 2 y 3); **Flyway** (Módulo 4,
Tema 4); **Testcontainers** (Módulo 6, Tema 5); **hilos virtuales** (Módulo 0, Tema 7, y Java, Módulo 5, Tema 3);
**contrapresión entre productor y consumidor** (Módulo 11, Tema 1).

**Qué no se repite:** cómo funciona HTTP, Bean Validation o una transacción. Tampoco se cubren Kotlin con
corrutinas, RSocket ni el cliente `WebClient` en detalle.

**Prepara el proyecto:**

```text
$ curl -s https://start.spring.io/starter.zip -d type=gradle-project-kotlin -d language=java -d bootVersion=4.2.0 -d javaVersion=25 -d groupId=com.academia -d artifactId=sb13 -d packageName=com.academia.envios -d dependencies=webflux,validation,data-r2dbc,postgresql,flyway,actuator,testcontainers -o sb13.zip && unzip -q sb13.zip -d sb13 && grep -E 'implementation|runtimeOnly' sb13/build.gradle.kts
	implementation("org.springframework.boot:spring-boot-starter-actuator")
	implementation("org.springframework.boot:spring-boot-starter-data-r2dbc")
	implementation("org.springframework.boot:spring-boot-starter-flyway")
	implementation("org.springframework.boot:spring-boot-starter-validation")
	implementation("org.springframework.boot:spring-boot-starter-webflux")
	implementation("org.flywaydb:flyway-database-postgresql")
	implementation("org.springframework:spring-jdbc")
	runtimeOnly("org.postgresql:postgresql")
	runtimeOnly("org.postgresql:r2dbc-postgresql")
```

Al proyecto generado se le agregó `spring-boot-starter-webmvc` (solo para la comparación del Tema 4), la clase
principal explícita y una tarea `ejemplo` para ejecutar los `main` de Reactor con Gradle:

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
	implementation("org.springframework.boot:spring-boot-starter-data-r2dbc")
	implementation("org.springframework.boot:spring-boot-starter-flyway")
	implementation("org.springframework.boot:spring-boot-starter-validation")
	implementation("org.springframework.boot:spring-boot-starter-webflux")
	implementation("org.springframework.boot:spring-boot-starter-webmvc")   // solo para la comparación del Tema 4
	implementation("org.flywaydb:flyway-database-postgresql")
	implementation("org.springframework:spring-jdbc")
	runtimeOnly("org.postgresql:postgresql")
	runtimeOnly("org.postgresql:r2dbc-postgresql")
	testImplementation("org.springframework.boot:spring-boot-starter-actuator-test")
	testImplementation("org.springframework.boot:spring-boot-starter-data-r2dbc-test")
	testImplementation("org.springframework.boot:spring-boot-starter-flyway-test")
	testImplementation("org.springframework.boot:spring-boot-starter-validation-test")
	testImplementation("org.springframework.boot:spring-boot-starter-webflux-test")
	testImplementation("org.springframework.boot:spring-boot-testcontainers")
	testImplementation("org.testcontainers:testcontainers-junit-jupiter")
	testImplementation("org.testcontainers:testcontainers-postgresql")
	testImplementation("org.testcontainers:testcontainers-r2dbc")
	testRuntimeOnly("org.junit.platform:junit-platform-launcher")
}

springBoot {
	mainClass = "com.academia.envios.Sb13Application"   // hay dos main con @SpringBootApplication
}

tasks.withType<Test> {
	useJUnitPlatform()
	testLogging {
		events("passed", "failed")
	}
}

// ./gradlew -q ejemplo -Pclase=com.academia.envios.reactor.MonoFluxBasico  ejecuta un main del proyecto
tasks.register<JavaExec>("ejemplo") {
	classpath = sourceSets["main"].runtimeClasspath
	mainClass = providers.gradleProperty("clase")
}
```

```bash
#!/bin/bash
# servicios.sh — PostgreSQL 17 para el Módulo 13 (R2DBC para la app, JDBC para Flyway)
docker run -d --name sb13-pg \
  -p 54330:5432 -e POSTGRES_PASSWORD=envios -e POSTGRES_USER=envios -e POSTGRES_DB=envios \
  postgres:17-alpine
```

```yaml
spring:
  application:
    name: sb13-reactivo
  main:
    web-application-type: reactive    # spring-webmvc también está en el classpath (Tema 4): sin esto ganaría MVC
  r2dbc:
    url: r2dbc:postgresql://localhost:54330/envios     # driver reactivo: la aplicación
    username: envios
    password: envios
  flyway:
    url: jdbc:postgresql://localhost:54330/envios      # Flyway solo habla JDBC: necesita su propia URL
    user: envios
    password: envios
  webflux:
    problemdetails:
      enabled: true
server:
  port: 8330
logging:
  level:
    root: warn
    com.academia: info
```

```java
package com.academia.envios;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class Sb13Application {

    public static void main(String[] args) {
        SpringApplication.run(Sb13Application.class, args);
    }
}
```

Con `gradle.properties` (`org.gradle.jvmargs=-Xmx768m` y el daemon activo), compila con `./gradlew bootJar` y
arranca con `java -jar build/libs/sb13-0.0.1-SNAPSHOT.jar`.

## Aprende construyendo

### Tema 1: Mono, Flux y backpressure · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- crear `Mono` y `Flux`, encadenar `map`, `filter` y `flatMap`, y suscribirte;
- explicar la pereza: declarar un flujo no ejecuta nada;
- controlar cuánto recibe un consumidor con `request(n)` y `limitRate`;
- elegir una estrategia de contrapresión para un productor que no puede esperar, y probar flujos con `StepVerifier`.

**Conceptos clave:** Publisher, Mono, Flux, suscripción, operador, backpressure, Scheduler, StepVerifier

#### El problema
El servicio de tarifas tarda 100 ms por consulta. Si cotizas cuatro guías una tras otra, esperas 400 ms con un hilo
quieto. Además, los GPS de los camiones envían una posición cada 10 ms, y el módulo que las guarda tarda 100 ms por
posición. ¿Cómo combinas operaciones que tardan sin bloquear hilos, y qué haces cuando un productor es diez veces más
rápido que su consumidor?

#### Glosario del tema

**Publisher**
- **Definición técnica:** interfaz de Reactive Streams (`org.reactivestreams.Publisher`) que entrega una secuencia de elementos a un `Subscriber`, solo cuando este los pide.
- **En palabras sencillas:** una fuente de datos que no empuja nada hasta que alguien dice «mándame».
- **Dónde se rompe la comparación:** algunas fuentes (un reloj, un GPS) siguen produciendo aunque nadie pida.
- **Ejemplo:** `Flux.just(...)` y `Mono.delay(...)` son `Publisher`.
- **Error típico:** tratarlo como una lista ya calculada.

**Mono**
- **Definición técnica:** `Publisher` de Reactor que emite como máximo un elemento y luego termina, o emite un error.
- **En palabras sencillas:** la promesa de una respuesta, o de ninguna.
- **Dónde se rompe la comparación:** un `Mono` vacío no es `null` ni un error: terminó sin valor.
- **Ejemplo:** `Mono<Integer> tarifa(Guia g)`.
- **Error típico:** devolver `null` desde un método que promete un `Mono`.

**Flux**
- **Definición técnica:** `Publisher` de Reactor que emite de 0 a N elementos, posiblemente infinitos, y luego termina o falla.
- **En palabras sencillas:** una banda transportadora de datos.
- **Dónde se rompe la comparación:** la banda puede no terminar nunca (`Flux.interval`).
- **Ejemplo:** `Flux.just(new Guia(...), ...)`.
- **Error típico:** llamar `collectList()` sobre un `Flux` infinito.

**suscripción**
- **Definición técnica:** acto de conectar un `Subscriber` a un `Publisher` (`subscribe`, `block`, o el propio WebFlux); recién entonces la cadena se ejecuta.
- **En palabras sencillas:** encender la máquina después de armarla.
- **Dónde se rompe la comparación:** cada suscripción ejecuta la cadena de nuevo: dos suscriptores, dos llamadas.
- **Ejemplo:** `receta declarada, todavía no se leyó ninguna guía` aparece antes que `[suscripción]`.
- **Error típico:** llamar a `repositorio.save(x)` sin suscribirse y creer que guardó.

**operador**
- **Definición técnica:** método que devuelve un nuevo `Publisher` transformando el anterior (`map`, `filter`, `flatMap`, `onErrorResume`…).
- **En palabras sencillas:** una estación de la banda que transforma lo que pasa.
- **Dónde se rompe la comparación:** el operador no cambia el flujo original; crea otro.
- **Ejemplo:** `flatMap(g -> tarifa(g))` lanza las consultas a la vez.
- **Error típico:** usar `map` con algo que devuelve `Mono`: obtienes `Flux<Mono<Integer>>`.

**backpressure**
- **Definición técnica:** mecanismo de Reactive Streams en el que el suscriptor indica con `request(n)` cuántos elementos puede recibir; el publicador no envía más de lo pedido.
- **En palabras sencillas:** el que recibe dice «mándame dos» y no lo ahogan.
- **Dónde se rompe la comparación:** una fuente por tiempo no puede esperar; hay que decidir qué perder o dónde guardar.
- **Ejemplo:** `request(2)` en un `BaseSubscriber`.
- **Error típico:** ignorarla con `Flux.interval` y recibir `OverflowException`.

**Scheduler**
- **Definición técnica:** abstracción de Reactor sobre hilos (`Schedulers.parallel()`, `boundedElastic()`, `single()`); `publishOn` y `subscribeOn` deciden dónde corre cada parte.
- **En palabras sencillas:** el grupo de trabajadores al que le asignas cada estación.
- **Dónde se rompe la comparación:** cambiar de hilo no hace el trabajo más rápido; solo lo mueve.
- **Ejemplo:** `Mono.delay` emite en `parallel-1`, un hilo del scheduler paralelo.
- **Error típico:** creer que Reactor crea un hilo por elemento.

**StepVerifier**
- **Definición técnica:** herramienta de `reactor-test` que se suscribe a un `Publisher` y verifica en orden sus señales: elementos, error o fin.
- **En palabras sencillas:** un inspector que mira pasar cada elemento y compara con lo esperado.
- **Dónde se rompe la comparación:** con tiempo virtual, el inspector adelanta el reloj en vez de esperar.
- **Ejemplo:** `StepVerifier.withVirtualTime(() -> Flux.interval(Duration.ofMinutes(10)).take(6))`.
- **Error típico:** olvidar `verify()` (o `verifyComplete()`): la prueba no comprueba nada.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo

En una cafetería tradicional, el mesero toma tu pedido y se queda junto a la cocina hasta que el café sale. Si hay
diez clientes, hacen falta diez meseros, casi todos esperando. En una cafetería reactiva, el mesero deja el pedido,
atiende otra mesa y vuelve cuando la cocina avisa. Dos meseros atienden a muchos clientes.

Reactor sigue ese modelo. Un `Mono` es la promesa de un café; un `Flux`, una fila de cafés que irán saliendo. Escribes
qué hacer con cada uno cuando llegue, y no bloqueas a nadie mientras tanto.

Hay una segunda idea: quien recibe manda. Si la cocina hace cafés más rápido de lo que el mesero puede llevarlos, el
mesero dice «solo dos por ahora». Eso es la contrapresión. Cuando la fuente no puede esperar, como un reloj, hay que
decidir qué hacer con lo que sobra.

##### 2. Definición formal y vocabulario

Reactive Streams es una especificación de cuatro interfaces: `Publisher`, `Subscriber`, `Subscription` y
`Processor`. Java la incluye como `java.util.concurrent.Flow`. Reactor la implementa con dos tipos: **Mono** (0 o 1
elemento) y **Flux** (0 a N).

El contrato tiene un orden. El suscriptor recibe `onSubscribe(subscription)`, pide con `request(n)` y luego recibe
hasta n `onNext`. La secuencia termina con un solo `onComplete` u `onError`. Ningún elemento llega sin haber sido
pedido: eso es la **backpressure**.

Un **operador** envuelve al anterior. `map` transforma de forma síncrona; `filter` descarta; `flatMap` convierte cada
elemento en otro `Publisher` y mezcla los resultados a medida que llegan, sin conservar el orden. `concatMap` sí lo
conserva, a costa de hacerlos de a uno.

Los **Schedulers** definen hilos. `parallel` tiene un hilo por núcleo para trabajo de CPU. `boundedElastic` admite
trabajo bloqueante, con un máximo de 10 hilos por núcleo (`Schedulers.DEFAULT_BOUNDED_ELASTIC_SIZE` en 3.9.0).

##### 3. Cómo funciona por dentro, paso a paso

```mermaid
sequenceDiagram
  participant S as Subscriber (block / WebFlux)
  participant F as flatMap
  participant X as filter
  participant J as Flux.just
  S->>F: subscribe()
  F->>X: subscribe()
  X->>J: subscribe()
  J-->>S: onSubscribe (hacia abajo)
  S->>F: request(n)
  F->>X: request(256)
  X->>J: request(256)
  J-->>X: onNext(EN-4471)…
  X-->>F: onNext(EN-4471 Bogotá)
  F->>F: tarifa(g) → Mono.delay en parallel-1
  F-->>S: onNext("EN-4471 -> 11600 COP")
  J-->>S: onComplete al final
```

Primero, declarar `Flux.just(...).filter(...).flatMap(...)` solo arma objetos. Cada operador guarda una referencia al
anterior. Por eso la salida muestra `receta declarada` antes de `[suscripción]`.

Segundo, `block()` (o `subscribe`, o WebFlux al escribir la respuesta) se suscribe al último operador. La suscripción
viaja hacia arriba hasta la fuente; luego `onSubscribe` baja.

Tercero, las peticiones suben. `flatMap` pide 256 elementos a la vez a su fuente (su concurrencia por defecto en
Reactor 3.9) y se suscribe a los `Mono` internos en paralelo. Las dos tarifas de Bogotá se calcularon a la vez: las
dos esperas de 100 ms se solaparon.

Cuarto, `Mono.delay` programa la emisión en el scheduler `parallel`. El elemento llega en `parallel-1` o `parallel-2`
y los operadores siguientes corren en ese hilo. Reactor no cambia de hilo salvo que lo pidas.

Quinto, con un `BaseSubscriber` controlas `request` a mano:

```java
protected void hookOnSubscribe(Subscription s) {
    request(2);
}
```

La fuente entrega dos y espera la siguiente petición.

##### 4. Reglas, variantes y casos límite

Nada ocurre sin suscripción. Y cada suscripción repite la cadena: si dos suscriptores se conectan a un `Flux` que
consulta la base de datos, hay dos consultas. `cache()` o `share()` cambian eso.

Un error termina la secuencia. Después de `onError` no llegan más elementos. `onErrorResume`, `onErrorReturn` y
`retry` deciden qué hacer.

`flatMap` no conserva el orden: en la corrida, `EN-4473` llegó antes que `EN-4471`. Si el orden importa, usa
`concatMap` o `flatMapSequential`.

Una fuente por tiempo como `Flux.interval` no puede frenar el reloj. Si el consumidor no pidió, `interval` falla con
`OverflowException`. Las estrategias son descartar (`onBackpressureDrop`), guardar lo último (`onBackpressureLatest`)
o acumular (`onBackpressureBuffer`, con un límite).

`limitRate(n)` cambia cómo pide el consumidor: en lugar de pedir todo de una, pide n y luego repone el 75 %. En la
corrida pidió 4 y después de a 3.

`block()` está permitido en un `main` o en una prueba, nunca en un hilo del servidor reactivo (Tema 2).

`publishOn` y `subscribeOn` no son lo mismo. `publishOn(s)` cambia de hilo para todos los operadores que vienen
después. `subscribeOn(s)` cambia el hilo donde arranca la suscripción y la fuente, sin importar dónde lo pongas en la
cadena. El Tema 4 usa `subscribeOn` para sacar un trabajo bloqueante del event loop.

##### 5. Relación con lo que ya sabes y lo que viene

`CompletableFuture` (Java, Módulo 5, Tema 2) es un `Mono` sin pereza ni contrapresión: empieza a ejecutarse al
crearse. Un `Flux` agrega lo que `CompletableFuture` no tiene: muchos elementos en el tiempo.

La contrapresión ya apareció con el `prefetch` de RabbitMQ (Módulo 11, Tema 1). Reactive Streams la lleva a cada
operador dentro de la aplicación y, con WebFlux, hasta el socket TCP.

El Tema 2 usa `Mono` y `Flux` como tipos de retorno de controladores. El Tema 3 los obtiene de la base de datos. El
Tema 4 mide qué pasa cuando alguien rompe la regla de no bloquear.

#### Problema resuelto 1.1
Cotiza las guías de Bogotá con un servicio que tarda 100 ms, muestra la pereza, maneja un error y distingue un `Mono`
vacío.

**Razonamiento:**
1. El servicio devuelve un `Mono` que emite después de 100 ms: `Mono.delay(...).map(...)`.
2. `flatMap` lanza las consultas a la vez; `count().block()` espera el total porque esto es un `main`.
3. `doOnSubscribe` deja ver el momento exacto en que la cadena se activa.

```java
package com.academia.envios.reactor;

import java.time.Duration;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

/** Mono y Flux sin Spring: pereza, operadores, flatMap y errores. */
public class MonoFluxBasico {

    record Guia(String numero, String ciudad, int pesoGramos) {}

    static Mono<Integer> tarifa(Guia g) {            // simula un servicio remoto que tarda 100 ms
        return Mono.delay(Duration.ofMillis(100)).map(t -> 8_000 + g.pesoGramos() * 3);
    }

    public static void main(String[] args) {
        // 1. Declarar no ejecuta nada: el Flux es una receta
        Flux<Guia> guias = Flux.just(
                new Guia("EN-4471", "Bogotá", 1200), new Guia("EN-4472", "Cali", 300),
                new Guia("EN-4473", "Bogotá", 2500), new Guia("EN-4474", "Pasto", 800))
            .doOnSubscribe(s -> System.out.println("[suscripción] alguien pidió los datos"));
        System.out.println("receta declarada, todavía no se leyó ninguna guía");

        // 2. Operadores: filter y map son síncronos; flatMap combina llamadas asíncronas
        long inicio = System.nanoTime();
        var total = guias
            .filter(g -> g.ciudad().equals("Bogotá"))
            .flatMap(g -> tarifa(g).map(t -> g.numero() + " -> " + t + " COP en " + Thread.currentThread().getName()))
            .doOnNext(System.out::println)
            .count()
            .block();                                   // aquí, en un main, sí se permite bloquear
        System.out.printf("%d tarifas en %d ms%n", total, (System.nanoTime() - inicio) / 1_000_000);

        // 3. Un error termina la secuencia; onErrorResume la reemplaza por un valor de respaldo
        Mono.<Integer>error(new IllegalStateException("servicio de tarifas caído"))
            .onErrorResume(e -> {
                System.out.println("error capturado: " + e.getMessage());
                return Mono.just(9_000);
            })
            .subscribe(t -> System.out.println("tarifa de respaldo: " + t));

        // 4. Mono vacío: no es null ni error; defaultIfEmpty lo distingue
        Mono.justOrEmpty((String) null).defaultIfEmpty("sin guía").subscribe(System.out::println);
    }
}
```

```text
$ ./gradlew -q ejemplo -Pclase=com.academia.envios.reactor.MonoFluxBasico
receta declarada, todavía no se leyó ninguna guía
[suscripción] alguien pidió los datos
EN-4473 -> 15500 COP en parallel-2
EN-4471 -> 11600 COP en parallel-1
2 tarifas en 472 ms
error capturado: servicio de tarifas caído
tarifa de respaldo: 9000
sin guía
```

**Explicación por partes.**
- La primera línea aparece antes que `[suscripción]`: declarar no ejecutó nada.
- Las dos tarifas llegaron en hilos `parallel-*` y en orden inverso: `flatMap` mezcla según llegan.
- Los 281 ms incluyen el arranque de Reactor (crear los schedulers); las dos esperas de 100 ms se solaparon.
- `onErrorResume` cambió el error por 9 000 y `defaultIfEmpty` distinguió el vacío.

#### Problema resuelto 1.2
Controla la demanda a mano, observa `limitRate` y enfrenta un GPS que emite cada 10 ms con un consumidor de 100 ms.

**Razonamiento:**
1. Un `BaseSubscriber` pide de a 2.
2. `doOnRequest` muestra cada petición que sube.
3. `publishOn(Schedulers.single(), 8)` pone una cola de 8 entre el reloj y el consumidor lento.
4. Primero sin estrategia; después con `onBackpressureDrop`.

```java
package com.academia.envios.reactor;

import java.time.Duration;
import org.reactivestreams.Subscription;
import reactor.core.publisher.BaseSubscriber;
import reactor.core.publisher.Flux;
import reactor.core.scheduler.Schedulers;

/** Backpressure: el consumidor decide cuántos elementos pide; un productor por tiempo no puede esperar. */
public class Contrapresion {

    public static void main(String[] args) throws Exception {
        // 1. El suscriptor pide de a 2: el productor nunca le manda más de lo pedido
        Flux.range(1, 6)
            .map(i -> "EN-%04d".formatted(4470 + i))
            .doOnRequest(n -> System.out.println("  pedido: request(" + n + ")"))
            .subscribe(new BaseSubscriber<String>() {
                @Override
                protected void hookOnSubscribe(Subscription s) {
                    request(2);
                }

                @Override
                protected void hookOnNext(String guia) {
                    System.out.println("procesada " + guia);
                    if (guia.endsWith("2") || guia.endsWith("4")) {
                        request(2);                       // terminó el par: pide los dos siguientes
                    }
                }
            });

        // 2. limitRate: un consumidor normal pide en tandas de 4 en lugar de Long.MAX_VALUE
        Flux.range(1, 10)
            .doOnRequest(n -> System.out.println("limitRate pidió " + n))
            .limitRate(4)
            .blockLast();

        // 3. Un productor por tiempo (un GPS que emite cada 10 ms) contra un consumidor de 100 ms
        try {
            Flux.interval(Duration.ofMillis(10))
                .publishOn(Schedulers.single(), 8)       // cola de 8 entre productor y consumidor
                .doOnNext(Contrapresion::lento)
                .take(30)
                .blockLast();
        } catch (Exception e) {
            System.out.println("sin estrategia: " + e.getClass().getSimpleName() + ": " + e.getMessage());
        }

        // 4. Misma carrera con onBackpressureDrop: se descartan posiciones viejas y el flujo sigue
        var descartadas = new java.util.concurrent.atomic.AtomicInteger();
        var ultimas = Flux.interval(Duration.ofMillis(10))
            .onBackpressureDrop(x -> descartadas.incrementAndGet())
            .publishOn(Schedulers.single(), 8)
            .doOnNext(Contrapresion::lento)
            .take(12)
            .collectList()
            .block();
        System.out.println("con onBackpressureDrop: procesadas " + ultimas + ", descartadas " + descartadas.get());
    }

    static void lento(long posicion) {
        try {
            Thread.sleep(100);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}
```

```text
$ ./gradlew -q ejemplo -Pclase=com.academia.envios.reactor.Contrapresion
  pedido: request(2)
procesada EN-4471
procesada EN-4472
  pedido: request(2)
procesada EN-4473
procesada EN-4474
  pedido: request(2)
procesada EN-4475
procesada EN-4476
limitRate pidió 4
limitRate pidió 3
limitRate pidió 3
limitRate pidió 3
sin estrategia: OverflowException: Could not emit tick 8 due to lack of requests (interval doesn't support small downstream requests that replenish slower than the ticks)
con onBackpressureDrop: procesadas [0, 1, 2, 3, 4, 5, 6, 7, 62, 63, 64, 65], descartadas 109
```

**Explicación por partes.**
- `request(2)` aparece antes de cada par de guías: la fuente nunca envió más de lo pedido.
- `limitRate(4)` pidió 4 y luego de a 3 (75 % de 4).
- Sin estrategia, el reloj llenó la cola de 8 y falló en el tic 8 con `OverflowException`.
- Con `onBackpressureDrop`, el flujo siguió: procesó 0 a 7, descartó 107 posiciones viejas y continuó con 61 a 64.

Las pruebas usan `StepVerifier`; la segunda simula una hora en milisegundos:

```java
package com.academia.envios;

import java.time.Duration;
import org.junit.jupiter.api.Test;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;
import reactor.test.StepVerifier;

/** StepVerifier se suscribe y comprueba cada señal; el tiempo virtual evita esperar de verdad. */
class ReactorTest {

    @Test
    void flatMapCalculaTarifasDeBogota() {
        Flux<Integer> tarifas = Flux.just(1200, 300, 2500)
                .flatMap(peso -> Mono.delay(Duration.ofMillis(100)).map(t -> 8_000 + peso * 3));
        StepVerifier.create(tarifas.sort())
                .expectNext(8_900, 11_600, 15_500)
                .verifyComplete();
    }

    @Test
    void unaHoraDeSeguimientoSeVerificaEnMilisegundos() {
        // cada 10 minutos, durante una hora: 6 posiciones
        StepVerifier.withVirtualTime(() -> Flux.interval(Duration.ofMinutes(10)).take(6))
                .expectSubscription()
                .thenAwait(Duration.ofHours(1))
                .expectNextCount(6)
                .verifyComplete();
    }

    @Test
    void unErrorTerminaLaSecuencia() {
        StepVerifier.create(Flux.just("EN-4471").concatWith(Mono.error(new IllegalStateException("caído"))))
                .expectNext("EN-4471")
                .expectErrorMessage("caído")
                .verify();
    }
}
```

```text
$ ./gradlew test
ReactorTest > flatMapCalculaTarifasDeBogota() PASSED
ReactorTest > unaHoraDeSeguimientoSeVerificaEnMilisegundos() PASSED
ReactorTest > unErrorTerminaLaSecuencia() PASSED
WebFluxIT > cotizaYResponde404SinCobertura() PASSED
WebFluxIT > registraCambiaEstadoYRevierteSiFallaElEvento() PASSED
BUILD SUCCESSFUL in 32s
```

> **Error común.** Usar `Flux.interval` con un consumidor lento sin estrategia. El mensaje real de Reactor 3.9.0 es
> `OverflowException: Could not emit tick 8 due to lack of requests (interval doesn't support small downstream
> requests that replenish slower than the ticks)`. Decide qué posición perder: para un GPS, la más vieja
> (`onBackpressureDrop` o `onBackpressureLatest`).

> **Buena práctica.** Prueba los flujos con `StepVerifier` y tiempo virtual. Una prueba de «una hora de seguimiento»
> no debe tardar una hora.

> **Prevenir errores.** Si una lambda devuelve `Mono` o `Flux`, el operador correcto es `flatMap` (o `concatMap`),
> nunca `map`.

#### Checkpoint 1.1
Te suscribes dos veces al mismo `Flux` que llama a `tarifa(g)` para dos guías. ¿Cuántas llamadas hay?

Respuesta: cuatro. Cada suscripción ejecuta la cadena completa.

#### Checkpoint 1.2
¿Por qué `limitRate(4)` pidió 3 después del primer 4?

Respuesta: repone cuando se consumió el 75 % de lo pedido; el 75 % de 4 es 3.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Ejecuta los ejemplos
`./gradlew -q ejemplo -Pclase=com.academia.envios.reactor.MonoFluxBasico` y luego `…Contrapresion`.

#### Paso 2 · Cambia flatMap por concatMap
En `MonoFluxBasico`, usa `concatMap`. Comprueba el orden y el tiempo.

#### Paso 3 · Prueba con tiempo virtual
Ejecuta `./gradlew test --tests "*ReactorTest"`.

#### Resumen
- Un **Publisher** entrega solo lo pedido; **Mono** emite 0 o 1 elemento, **Flux** de 0 a N.
- Sin **suscripción** no pasa nada, y cada suscripción repite la cadena.
- Cada **operador** crea un flujo nuevo; `flatMap` combina llamadas asíncronas sin conservar el orden.
- La **backpressure** viaja con `request(n)`; una fuente por tiempo necesita una estrategia.
- Un **Scheduler** decide en qué hilos corre cada parte.
- **StepVerifier** verifica señales y adelanta el tiempo.

#### Ejercicio verificable 1
Básico. ¿Qué tarifa calcula `MonoFluxBasico` para `EN-4473` (2 500 g)?

Respuesta esperada: 15 500 COP (8 000 + 2 500 × 3).

#### Ejercicio verificable 2
Intermedio. En la corrida con `onBackpressureDrop`, ¿cuántas posiciones se procesaron y cuántas se descartaron?

Respuesta esperada: 12 procesadas (`[0 … 7, 61, 62, 63, 64]`) y 107 descartadas.

#### Ejercicio verificable 3
Reto. ¿Qué espera `flatMapCalculaTarifasDeBogota` para los pesos 1 200, 300 y 2 500, y por qué se ordena antes?

Respuesta esperada: `8 900, 11 600, 15 500`. Se ordena con `sort()` porque `flatMap` entrega en el orden de llegada.

#### En el trabajo
Reactor aparece en gateways (Spring Cloud Gateway), clientes HTTP que llaman a muchos servicios a la vez y
procesadores de flujos de eventos como posiciones GPS. Los equipos lo prueban siempre con `StepVerifier`; los errores
de concurrencia de Reactor rara vez se ven a ojo.

</details>

### Tema 2: WebFlux, controladores y endpoints funcionales · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- escribir controladores `@RestController` que devuelven `Mono` y `Flux`, con validación y errores `ProblemDetail`;
- exponer un flujo de eventos con Server-Sent Events;
- declarar rutas funcionales con `RouterFunction` y manejadores;
- reconocer el error de llamar `block()` en un hilo del event loop.

**Conceptos clave:** Spring WebFlux, event loop, controlador reactivo, Server-Sent Events, RouterFunction, HandlerFunction

#### El problema
La aplicación de clientes cotiza varios destinos a la vez y muestra el avance de una guía en tiempo real, sin
refrescar la pantalla. El servicio de tarifas tarda 50 ms por ciudad. Con un hilo por petición, cotizar tres
ciudades en secuencia tarda 150 ms y mantener 5 000 pantallas de seguimiento abiertas requiere 5 000 hilos. ¿Cómo
expones esto con pocos hilos?

#### Glosario del tema

**Spring WebFlux**
- **Definición técnica:** módulo web reactivo de Spring Framework, construido sobre Reactive Streams y Reactor; por defecto corre sobre Reactor Netty.
- **En palabras sencillas:** la versión de Spring MVC donde los métodos devuelven promesas en vez de resultados.
- **Dónde se rompe la comparación:** se parece en las anotaciones, pero bloquear dentro de él es mucho más grave que en MVC.
- **Ejemplo:** `spring-boot-starter-webflux` en el `build.gradle.kts`.
- **Error típico:** tener también `spring-boot-starter-webmvc` en el classpath sin decir cuál usar: gana MVC.

**event loop**
- **Definición técnica:** hilo que atiende eventos de E/S de muchas conexiones a la vez sin bloquearse; Reactor Netty crea `max(núcleos, 4)` (`LoopResources.DEFAULT_IO_WORKER_COUNT`).
- **En palabras sencillas:** el mesero que va de mesa en mesa y nunca se queda esperando.
- **Dónde se rompe la comparación:** si el mesero se sienta a esperar, todas sus mesas quedan sin atender.
- **Ejemplo:** los hilos `reactor-http-epoll-1` a `reactor-http-epoll-4` en esta máquina de 2 núcleos.
- **Error típico:** llamar `Thread.sleep` o `block()` dentro de él.

**controlador reactivo**
- **Definición técnica:** `@RestController` cuyos métodos devuelven `Mono<T>` o `Flux<T>`; WebFlux se suscribe y escribe la respuesta cuando llegan los datos.
- **En palabras sencillas:** el método entrega la receta; WebFlux la cocina y sirve.
- **Dónde se rompe la comparación:** si devuelves un tipo normal, el método corre en el event loop y debe ser instantáneo.
- **Ejemplo:** `public Mono<Tarifa> tarifa(...)`.
- **Error típico:** suscribirte tú dentro del método: WebFlux ya lo hace.

**Server-Sent Events**
- **Definición técnica:** formato HTTP `text/event-stream` en el que el servidor envía eventos `data: …` por una conexión abierta.
- **En palabras sencillas:** una radio: el cliente sintoniza y el servidor transmite cuando hay noticias.
- **Dónde se rompe la comparación:** la comunicación va en una sola dirección; para ida y vuelta existen los WebSockets.
- **Ejemplo:** `produces = MediaType.TEXT_EVENT_STREAM_VALUE` con un `Flux<String>`.
- **Error típico:** usar `curl` sin `-N`: el búfer del cliente esconde los eventos hasta el final.

**RouterFunction**
- **Definición técnica:** bean que asocia predicados de petición con funciones manejadoras; es la alternativa funcional a las anotaciones.
- **En palabras sencillas:** una tabla de rutas escrita en código, en un solo lugar.
- **Dónde se rompe la comparación:** no hay validación ni conversión automática del cuerpo: el manejador lo hace.
- **Ejemplo:** `RouterFunctions.route().GET("/api/rutas/{ciudad}", this::paradas).build()`.
- **Error típico:** registrar la misma ruta en un controlador y en una `RouterFunction`.

**HandlerFunction**
- **Definición técnica:** función `ServerRequest -> Mono<ServerResponse>` que atiende una ruta funcional.
- **En palabras sencillas:** la ventanilla que atiende lo que la tabla de rutas le envía.
- **Dónde se rompe la comparación:** construye la respuesta completa a mano: estado, cabeceras y cuerpo.
- **Ejemplo:** `Mono<ServerResponse> paradas(ServerRequest pedido)`.
- **Error típico:** devolver `null` en vez de `ServerResponse.notFound().build()`.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo

Imagina una central de llamadas con cuatro operadores. Cada llamada se pone en espera mientras se consulta el
sistema, y el operador atiende otra. Cuando el sistema responde, cualquier operador libre retoma la llamada. Cuatro
operadores atienden cientos de llamadas.

WebFlux funciona así. Los operadores son los hilos del event loop. Cuando tu método devuelve un `Mono` de una tarifa
que tardará 50 ms, el hilo no espera: atiende otras conexiones. Cuando la tarifa llega, se escribe la respuesta.

La regla de oro es no poner nunca a un operador a esperar con la llamada en la mano. Si uno lo hace, todas sus
llamadas se congelan. Por eso WebFlux prohíbe `block()` en esos hilos.

##### 2. Definición formal y vocabulario

**Spring WebFlux** procesa peticiones con `DispatcherHandler`, el equivalente reactivo de `DispatcherServlet`. Busca
un manejador: un método de **controlador reactivo** o una **RouterFunction**. Lo invoca, obtiene un `Mono` o `Flux` y
se suscribe para escribir la respuesta.

El servidor por defecto es Reactor Netty. Netty usa un **event loop** por hilo; cada conexión queda asignada a un
hilo durante toda su vida. En Linux usa *epoll* nativo, por eso los hilos se llaman `reactor-http-epoll-N`.

Spring Boot elige el tipo de aplicación por el classpath. Si están Spring MVC y WebFlux, gana MVC. Se fuerza con
`spring.main.web-application-type: reactive`.

El modelo funcional separa rutas (**RouterFunction**) de manejadores (**HandlerFunction**). Ambos modelos conviven en
la misma aplicación. **Server-Sent Events** se obtiene devolviendo un `Flux` con `text/event-stream`.

Antes del `DispatcherHandler` hay una cadena de `WebFilter`, el equivalente reactivo de los filtros de Servlet. Ahí
viven la seguridad reactiva, la correlación de peticiones y la compresión. Cada filtro recibe el intercambio y
devuelve un `Mono<Void>`: tampoco puede bloquear.

##### 3. Cómo funciona por dentro, paso a paso

```mermaid
sequenceDiagram
  participant C as Cliente
  participant N as event loop (reactor-http-epoll-2)
  participant D as DispatcherHandler
  participant T as TarifasController
  participant S as ServicioTarifas
  C->>N: POST /api/cotizaciones
  N->>D: handle(exchange)
  D->>D: decodifica JSON y valida (@Valid)
  D->>T: cotizarVarias(pedidos)
  T-->>D: Flux<Tarifa> (todavía vacío)
  D->>S: suscripción → 3 cotizaciones a la vez
  Note over N: el hilo queda libre para otras conexiones
  S-->>D: tarifas a los 50 ms (hilo parallel)
  D-->>C: JSON con las 3 tarifas
```

Primero, Netty recibe los bytes en un hilo del event loop y crea un `ServerWebExchange`. El `DispatcherHandler`
encuentra el método por anotaciones.

Segundo, el cuerpo se lee como flujo de bytes y se decodifica con Jackson 3. `@Valid` valida la lista; si falla, el
resultado es un error `WebExchangeBindException`, que Boot convierte en `ProblemDetail` con
`spring.webflux.problemdetails.enabled`.

Tercero, el método devuelve un `Flux<Tarifa>` armado con `flatMap`. No calculó nada todavía.

Cuarto, el `DispatcherHandler` elige un codificador según el `Accept` y se suscribe. Las tres cotizaciones empiezan
a la vez; cada una espera 50 ms en el scheduler `parallel`. El hilo del event loop sigue libre.

Quinto, con `text/event-stream`, cada elemento del `Flux` se escribe y se envía apenas llega, con el formato
`data: …` y una línea en blanco. La conexión se cierra cuando el `Flux` termina.

Sexto, una ruta funcional entra por el mismo `DispatcherHandler`. El manejador arma la respuesta con
`ServerResponse.ok().body(flux, String.class)`.

##### 4. Reglas, variantes y casos límite

Un método que devuelve un tipo no reactivo corre en el event loop. Si hace E/S bloqueante, congela a ese hilo y a
todas sus conexiones. `block()` en esos hilos lanza `IllegalStateException` de forma explícita.

Un `Mono` vacío produce `200` con cuerpo vacío. Para responder 404, conviértelo en error con `switchIfEmpty`.

`flatMap` no conserva el orden: Leticia y Medellín pueden salir en cualquier orden. Si el cliente espera el orden de
la petición, usa `flatMapSequential`.

Un `Flux` infinito en SSE mantiene la conexión abierta. El cliente puede cortar y WebFlux cancela la suscripción:
el `Flux.interval` se detiene.

En el modelo funcional no hay `@Valid`. Inyecta un `Validator` y valida en el manejador.

Las anotaciones de MVC que dependen de la API Servlet (`HttpServletRequest`) no existen en WebFlux. El equivalente es
`ServerWebExchange`.

Lo que en MVC vivía en un `ThreadLocal` (el usuario autenticado, el id de correlación del registro) no sirve en
WebFlux, porque una petición pasa por varios hilos. Reactor ofrece un `Context` que viaja con la suscripción; Spring
Security reactivo y Micrometer lo usan para propagar esos datos.

Para llamar a otros servicios desde WebFlux usa `WebClient`, no `RestClient`. `RestClient` bloquea el hilo hasta que
llega la respuesta; `WebClient` devuelve un `Mono`. Ponle siempre un `timeout`: un servicio lento sin límite deja
conexiones abiertas aunque no ocupe hilos.

Un error dentro del flujo no recorre la pila como una excepción normal. Viaja como señal `onError` hasta el
`DispatcherHandler`, que busca un `@ExceptionHandler` o usa el manejador global de Boot. Por eso el registro del
`block()` mostró `AbstractErrorWebExceptionHandler` y no el nombre de tu controlador.

##### 5. Relación con lo que ya sabes y lo que viene

Los controladores son casi idénticos a los del Módulo 2. La validación y `ProblemDetail` funcionan igual. Lo que
cambia es el contrato: no devuelves datos, devuelves cuándo estarán.

El Tema 3 conecta estos controladores con PostgreSQL sin bloquear, usando R2DBC. El Tema 4 mide cuánto cuesta romper
la regla del event loop.

#### Problema resuelto 2.1
Expón cotizaciones, una lista de cotizaciones simultáneas, el seguimiento por SSE y las rutas por ciudad en estilo
funcional.

**Razonamiento:**
1. El servicio devuelve `Mono<Tarifa>`; un `Mono` vacío significa «sin cobertura».
2. El controlador convierte el vacío en 404 y valida el cuerpo con `@Valid`.
3. El seguimiento es un `Flux.interval` de 300 ms limitado a cuatro estados.
4. Las rutas usan `RouterFunction` para comparar estilos.

```java
package com.academia.envios.web;

/** Tarifa de un envío a una ciudad: base más un valor por cada 100 g. */
public record Tarifa(String ciudad, int pesoGramos, int valorCop, int diasHabiles) {}
```

```java
package com.academia.envios.web;

import java.time.Duration;
import java.util.Map;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Mono;

/** Simula un servicio remoto de tarifas que responde en 50 ms sin bloquear ningún hilo. */
@Service
public class ServicioTarifas {

    record Base(int baseCop, int porCienGramos, int dias) {}

    private static final Map<String, Base> CIUDADES = Map.of(
            "Bogotá", new Base(7_000, 300, 1), "Medellín", new Base(8_000, 320, 2),
            "Cali", new Base(8_000, 320, 2), "Leticia", new Base(25_000, 900, 6));

    public Mono<Tarifa> cotizar(String ciudad, int pesoGramos) {
        return Mono.justOrEmpty(CIUDADES.get(ciudad))                       // vacío si no hay cobertura
                .delayElement(Duration.ofMillis(50))
                .map(b -> new Tarifa(ciudad, pesoGramos,
                        b.baseCop() + (int) Math.ceil(pesoGramos / 100.0) * b.porCienGramos(), b.dias()));
    }
}
```

```java
package com.academia.envios.web;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import java.time.Duration;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

/** Controlador anotado: el mismo estilo de Spring MVC, pero devuelve Mono y Flux. */
@RestController
public class TarifasController {

    public record PedidoCotizacion(@NotBlank String ciudad, @Positive @Max(50_000) int pesoGramos) {}

    private final ServicioTarifas tarifas;

    public TarifasController(ServicioTarifas tarifas) {
        this.tarifas = tarifas;
    }

    @GetMapping("/api/tarifas/{ciudad}")
    public Mono<Tarifa> tarifa(@PathVariable String ciudad, @RequestParam int pesoGramos) {
        return tarifas.cotizar(ciudad, pesoGramos)
                .switchIfEmpty(Mono.error(new ResponseStatusException(HttpStatus.NOT_FOUND, "sin cobertura en " + ciudad)));
    }

    /** El cuerpo llega como Mono: se valida y se cotiza sin bloquear. */
    @PostMapping("/api/cotizaciones")
    public Flux<Tarifa> cotizarVarias(@Valid @RequestBody List<PedidoCotizacion> pedidos) {
        return Flux.fromIterable(pedidos)
                .flatMap(p -> tarifas.cotizar(p.ciudad(), p.pesoGramos()));   // las cotizaciones corren a la vez
    }

    /** Server-Sent Events: el cliente recibe cada estado apenas ocurre, por la misma conexión. */
    @GetMapping(path = "/api/seguimiento/{guia}", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public Flux<String> seguimiento(@PathVariable String guia) {
        List<String> estados = List.of("REGISTRADO", "EN_BODEGA", "EN_RUTA", "ENTREGADO");
        return Flux.interval(Duration.ofMillis(300))
                .take(estados.size())
                .map(i -> guia + " " + estados.get(i.intValue()));
    }
}
```

```java
package com.academia.envios.web;

import static org.springframework.web.reactive.function.server.RequestPredicates.GET;

import java.util.List;
import java.util.Map;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.reactive.function.server.RouterFunction;
import org.springframework.web.reactive.function.server.RouterFunctions;
import org.springframework.web.reactive.function.server.ServerRequest;
import org.springframework.web.reactive.function.server.ServerResponse;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

/** Endpoint funcional: las rutas son un bean; los manejadores, funciones request -> Mono<ServerResponse>. */
@Configuration
public class RutasRouter {

    private static final Map<String, List<String>> PARADAS = Map.of(
            "Bogotá", List.of("Centro de acopio Fontibón", "Chapinero", "Usaquén"),
            "Cali", List.of("Centro de acopio Acopi", "San Fernando"));

    @Bean
    RouterFunction<ServerResponse> rutas() {
        return RouterFunctions.route()
                .GET("/api/rutas/{ciudad}", this::paradas)
                .GET("/api/rutas", r -> ServerResponse.ok().bodyValue(PARADAS.keySet()))
                .build();
    }

    Mono<ServerResponse> paradas(ServerRequest pedido) {
        String ciudad = pedido.pathVariable("ciudad");
        List<String> paradas = PARADAS.get(ciudad);
        if (paradas == null) {
            return ServerResponse.notFound().build();
        }
        return ServerResponse.ok().body(Flux.fromIterable(paradas), String.class);
    }
}
```

```text
$ curl -s 'localhost:8330/api/tarifas/Cali?pesoGramos=1200'; echo; curl -s -i 'localhost:8330/api/tarifas/Mit%C3%BA?pesoGramos=1200' | sed -n '1p;$p'; echo
{"ciudad":"Cali","pesoGramos":1200,"valorCop":11840,"diasHabiles":2}
HTTP/1.1 404 Not Found
{"detail":"sin cobertura en Mitú","status":404,"title":"Not Found"}
```

```text
$ curl -s -w '\n(%{time_total} s)\n' -X POST localhost:8330/api/cotizaciones -H 'Content-Type: application/json' -d '[{"ciudad":"Bogotá","pesoGramos":800},{"ciudad":"Leticia","pesoGramos":2500},{"ciudad":"Medellín","pesoGramos":300}]'
[{"ciudad":"Bogotá","pesoGramos":800,"valorCop":9400,"diasHabiles":1},{"ciudad":"Medellín","pesoGramos":300,"valorCop":8960,"diasHabiles":2},{"ciudad":"Leticia","pesoGramos":2500,"valorCop":47500,"diasHabiles":6}]
(0.105972 s)
```

```text
$ curl -s -X POST localhost:8330/api/cotizaciones -H 'Content-Type: application/json' -d '[{"ciudad":"","pesoGramos":-5}]'; echo
{"detail":"Validation failure","status":400,"title":"Bad Request"}
```

```text
$ curl -s -N localhost:8330/api/seguimiento/EN-4471
data: EN-4471 REGISTRADO

data: EN-4471 EN_BODEGA

data: EN-4471 EN_RUTA

data: EN-4471 ENTREGADO
```

```text
$ curl -s localhost:8330/api/rutas; echo; curl -s localhost:8330/api/rutas/Bogot%C3%A1; echo; curl -s -o /dev/null -w '%{http_code}\n' localhost:8330/api/rutas/Pasto
["Bogotá","Cali"]
Centro de acopio FontibónChapineroUsaquén
404
```

**Explicación por partes.**
- Cali con 1 200 g: 8 000 + 12 × 320 = 11 840. Mitú no tiene cobertura: el `Mono` vacío se volvió 404 con `ProblemDetail`.
- Las tres cotizaciones tardaron 0,106 s en total: corrieron a la vez. Medellín salió antes que Leticia.
- La validación rechazó la lista con 400 antes de llamar al servicio.
- SSE entregó cuatro eventos `data:` a lo largo de 1,2 s por la misma conexión.
- La ruta funcional devolvió las paradas y 404 para Pasto. `body(Flux<String>)` concatena los textos sin
  separadores: para una lista JSON, usa un tipo como `List<String>` o un `record`.

> **Error común.** Bloquear en un hilo del event loop. Este controlador está mal a propósito:
>
> ```java
> @GetMapping("/api/demo/tarifa-bloqueante/{ciudad}")
> public Tarifa tarifaBloqueante(@PathVariable String ciudad) {
>     return tarifas.cotizar(ciudad, 1000).block();
> }
> ```
>
> ```text
> $ curl -s localhost:8330/api/demo/tarifa-bloqueante/Cali; echo
> {"timestamp":"2026-11-26T07:52:12.549Z","path":"/api/demo/tarifa-bloqueante/Cali","status":500,"error":"Internal Server Error","requestId":"01b19236-10"}
> ```
>
> ```text
> 02:52:12.568 ERROR [or-http-epoll-3] b.w.a.e.AbstractErrorWebExceptionHandler: [01b19236-10]  500 Server Error for HTTP GET "/api/demo/tarifa-bloqueante/Cali"
> java.lang.IllegalStateException: block()/blockFirst()/blockLast() are blocking, which is not supported in thread reactor-http-epoll-3
> ```
>
> Devuelve el `Mono` y deja que WebFlux se suscriba.

> **Error común.** Tener Spring MVC y WebFlux en el classpath sin fijar el tipo. Antes de agregar
> `spring.main.web-application-type: reactive`, la prueba `WebFluxIT` arrancó en Tomcat con `DispatcherServlet`:
>
> ```text
> 02:42:17.347 ERROR [o-auto-1-exec-9] o.a.c.c.C.[.[.[/].[dispatcherServlet]: Servlet.service() for servlet [dispatcherServlet] threw exception
> ```
>
> El `main` forzaba el modo reactivo con `SpringApplicationBuilder`, pero `@SpringBootTest` no usa tu `main`: decide
> por el classpath. La propiedad en `application.yml` vale para los dos.

> **Buena práctica.** Usa SSE para seguimiento en tiempo real de una sola vía. Es HTTP normal: pasa por proxies y
> balanceadores sin configuración especial.

> **Prevenir errores.** Prueba con `curl -N`, que desactiva el búfer del cliente, para ver los eventos llegar uno a uno.

#### Checkpoint 2.1
¿Qué responde `GET /api/tarifas/Mitú` si quitas `switchIfEmpty`?

Respuesta: `200` con cuerpo vacío. Un `Mono` vacío no es un error.

#### Checkpoint 2.2
¿En qué hilo se ejecutó el `block()` del controlador de demostración?

Respuesta: en `reactor-http-epoll-2`, un hilo del event loop de Netty, como dice el mensaje de la excepción.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Arranca y cotiza
`./servicios.sh`, `java -jar build/libs/sb13-0.0.1-SNAPSHOT.jar` y los `curl` del problema resuelto.

#### Paso 2 · Abre el seguimiento
`curl -N localhost:8330/api/seguimiento/EN-4471` y observa los eventos.

#### Paso 3 · Provoca el bloqueo
`curl localhost:8330/api/demo/tarifa-bloqueante/Cali` y busca la excepción en el registro.

#### Resumen
- **Spring WebFlux** atiende muchas conexiones con pocos hilos de **event loop**.
- Un **controlador reactivo** devuelve `Mono` o `Flux`; WebFlux se suscribe.
- **Server-Sent Events** envía cada elemento de un `Flux` apenas llega.
- **RouterFunction** y **HandlerFunction** son la alternativa funcional a las anotaciones.
- `block()` en un hilo del event loop lanza `IllegalStateException`.
- Con MVC y WebFlux juntos, fija `spring.main.web-application-type`.

#### Ejercicio verificable 1
Básico. ¿Cuánto cuesta enviar 800 g a Bogotá?

Respuesta esperada: 9 400 COP (7 000 + 8 × 300), un día hábil.

#### Ejercicio verificable 2
Intermedio. ¿Cuánto tardó la cotización simultánea de tres ciudades y por qué no 150 ms?

Respuesta esperada: 0,106 s. `flatMap` lanzó las tres esperas de 50 ms a la vez.

#### Ejercicio verificable 3
Reto. ¿Cuántos hilos del event loop tenía la aplicación y de dónde sale ese número?

Respuesta esperada: 4 (`reactor-http-epoll-1` a `-4`), por `max(núcleos, 4)` con 2 núcleos.

#### En el trabajo
WebFlux brilla en servicios que agregan respuestas de muchos otros (BFF, gateways) y en conexiones largas: SSE,
WebSockets, notificaciones. Los equipos fijan una regla de revisión: ningún método de un controlador reactivo hace
E/S bloqueante.

</details>

### Tema 3: R2DBC y persistencia reactiva · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- configurar R2DBC con PostgreSQL y Flyway en la misma aplicación;
- mapear una tabla a un `record` y usar `ReactiveCrudRepository` con consultas derivadas;
- escribir SQL explícito con `DatabaseClient`;
- hacer transacciones reactivas con `@Transactional` y comprobar su *rollback*.

**Conceptos clave:** R2DBC, ConnectionFactory, ReactiveCrudRepository, DatabaseClient, transacción reactiva

#### El problema
Los controladores del Tema 2 no bloquean, pero los datos de envíos están en PostgreSQL. JDBC es bloqueante: cada
consulta ocupa un hilo hasta que la base responde. Si la usas dentro de WebFlux, vuelves al problema del event loop.
¿Cómo guardas y consultas envíos sin bloquear, y cómo garantizas que el cambio de estado y su evento se guarden
juntos?

#### Glosario del tema

**R2DBC**
- **Definición técnica:** *Reactive Relational Database Connectivity*, especificación de una API no bloqueante para bases relacionales basada en Reactive Streams.
- **En palabras sencillas:** el JDBC que no deja a nadie esperando.
- **Dónde se rompe la comparación:** no reemplaza todo JDBC: Flyway, por ejemplo, sigue necesitando JDBC.
- **Ejemplo:** `spring.r2dbc.url: r2dbc:postgresql://localhost:54330/envios`.
- **Error típico:** configurar solo la URL R2DBC y ver que Flyway no encuentra una URL JDBC.

**ConnectionFactory**
- **Definición técnica:** punto de entrada de R2DBC que crea conexiones como `Publisher<Connection>`; Spring Boot la autoconfigura con un pool (`r2dbc-pool`).
- **En palabras sencillas:** la taquilla que entrega conexiones a medida que las pides.
- **Dónde se rompe la comparación:** la conexión llega como promesa, no como objeto inmediato.
- **Ejemplo:** la crea `R2dbcAutoConfiguration` a partir de `spring.r2dbc.*`.
- **Error típico:** mezclar `DataSource` y `ConnectionFactory` en el mismo servicio sin saber cuál usa cada componente.

**ReactiveCrudRepository**
- **Definición técnica:** interfaz de Spring Data con `save`, `findById`, `findAll`, `deleteById`… que devuelven `Mono` o `Flux`; admite consultas derivadas por nombre.
- **En palabras sencillas:** el repositorio de siempre, pero que promete los datos.
- **Dónde se rompe la comparación:** Spring Data R2DBC no tiene relaciones, carga perezosa ni caché de primer nivel.
- **Ejemplo:** `Flux<Envio> findByCiudadDestinoOrderByGuia(String ciudadDestino)`.
- **Error típico:** llamar a `save` y no suscribirse: no se guarda nada.

**DatabaseClient**
- **Definición técnica:** cliente de `spring-r2dbc` para SQL explícito con parámetros nombrados; `sql(...).bind(...).map(...).all()`.
- **En palabras sencillas:** el `JdbcClient` del mundo reactivo.
- **Dónde se rompe la comparación:** el resultado es un `Flux` que se lee por filas a medida que llegan.
- **Ejemplo:** el conteo por ciudad con `GROUP BY`.
- **Error típico:** concatenar valores en el SQL en vez de usar `bind`.

**transacción reactiva**
- **Definición técnica:** transacción gestionada por `R2dbcTransactionManager` que viaja en el contexto de Reactor, no en un `ThreadLocal`; `@Transactional` funciona en métodos que devuelven `Mono` o `Flux`.
- **En palabras sencillas:** la etiqueta «todo o nada» viaja pegada al flujo, no al hilo.
- **Dónde se rompe la comparación:** si sales del flujo (te suscribes aparte), sales de la transacción.
- **Ejemplo:** `cambiarEstado` actualiza el envío e inserta el evento juntos.
- **Error típico:** suscribirse dentro del método transaccional a otra operación: esa operación queda fuera.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo

Con JDBC, pedirle algo a la base de datos es como llamar por teléfono y quedarse en la línea hasta que respondan. Con
R2DBC es como dejar un mensaje: la base responde cuando termina y alguien atiende la respuesta.

Esto encaja con WebFlux. El controlador devuelve un `Flux` que nace en la consulta a PostgreSQL. Ningún hilo espera:
cuando llegan filas, se convierten en `Envio` y se escriben en la respuesta.

Lo que no cambia es la necesidad de agrupar escrituras. Cambiar el estado de una guía y registrar el evento deben ser
una sola operación. La transacción reactiva lo logra sin atar la transacción a un hilo.

##### 2. Definición formal y vocabulario

**R2DBC** define `ConnectionFactory`, `Connection`, `Statement` y `Result`, todos con tipos de Reactive Streams. El
driver `r2dbc-postgresql` habla el protocolo de PostgreSQL directamente sobre Netty.

Spring Boot autoconfigura una **ConnectionFactory** con pool, un `DatabaseClient`, un `R2dbcEntityTemplate` y un
`R2dbcTransactionManager`. Spring Data R2DBC agrega los repositorios.

Un `record` con `@Table` se mapea por nombre: `ciudadDestino` va a `ciudad_destino`. Con `@Id` en nulo, `save` hace
`INSERT`; con valor, `UPDATE`.

`@Transactional` en un método que devuelve `Mono` abre la transacción al suscribirse y la confirma al completar. Si el
`Mono` termina en error, hace *rollback*. La conexión viaja en el `Context` de Reactor.

Flyway solo habla JDBC. Por eso la aplicación tiene dos URL: `spring.r2dbc.url` para la aplicación y
`spring.flyway.url` para las migraciones, que corren al arrancar con el driver JDBC.

##### 3. Cómo funciona por dentro, paso a paso

```mermaid
sequenceDiagram
  participant C as EnviosController
  participant T as proxy @Transactional
  participant R as EnvioRepositorio
  participant D as DatabaseClient
  participant P as PostgreSQL (r2dbc)
  C->>T: cambiarEstado("EN-7001", "PERDIDO")
  T->>P: BEGIN (al suscribirse)
  T->>R: findByGuia → SELECT
  R->>P: UPDATE envio SET estado='PERDIDO'
  T->>D: INSERT INTO evento_envio
  P-->>D: error 23514: viola el CHECK de estado
  D-->>T: onError(DataIntegrityViolationException)
  T->>P: ROLLBACK
  T-->>C: error → 422
```

Primero, al arrancar, Flyway aplica `V1__envios.sql` por JDBC. La tabla `evento_envio` solo acepta cinco estados.

Segundo, el controlador llama al servicio y devuelve su `Mono`. El proxy de `@Transactional` envuelve ese `Mono`.

Tercero, cuando WebFlux se suscribe, el proxy pide una conexión al pool, ejecuta `BEGIN` y guarda la conexión en el
contexto de Reactor. Todas las operaciones de la cadena la encuentran ahí.

Cuarto, `findByGuia` y `save` producen el `SELECT` y el `UPDATE`. Luego `DatabaseClient` ejecuta el `INSERT`:

```java
db.sql("INSERT INTO evento_envio (guia, estado) VALUES (:guia, :estado)")
        .bind("guia", guia).bind("estado", estado)
        .then()
```

Quinto, si PostgreSQL rechaza el `INSERT`, la señal de error sube por la cadena. El proxy hace `ROLLBACK` y el
`UPDATE` desaparece. Spring traduce el error de PostgreSQL a `DataIntegrityViolationException`.

##### 4. Reglas, variantes y casos límite

No hay relaciones. Si un envío tiene eventos, los consultas aparte o con SQL. Es una limitación deliberada: sin carga
perezosa no hay N+1 escondido.

Cada llamada al repositorio es un `Publisher`. Si no lo devuelves ni lo encadenas, no se ejecuta. Es el error más
común al pasar de JPA a R2DBC.

Un `UNIQUE` violado llega como `DuplicateKeyException`, subclase de `DataIntegrityViolationException`. Atrapa la más
específica primero para dar mensajes distintos.

`@Transactional` reactivo solo funciona si todo está en la misma cadena. Un `subscribe()` interno arranca otra
cadena, sin transacción.

Los tipos de fecha se mapean a `Instant` u `OffsetDateTime` según la columna. `TIMESTAMPTZ` se leyó como `Instant`.

El pool R2DBC tiene un tamaño máximo: 10 por defecto en `r2dbc-pool` 1.0.2 (`DEFAULT_SIZE`). Con muchas consultas lentas, las demás esperan
una conexión, aunque ningún hilo se bloquee.

Para consultas que el nombre del método no expresa, `@Query("SELECT … WHERE …")` en el repositorio acepta SQL
nativo con parámetros `:nombre`. Para operaciones dinámicas (filtros opcionales, ordenamientos elegidos por el
usuario) existe `R2dbcEntityTemplate` con su API de criterios.

La concurrencia optimista funciona igual que en JPA: una columna con `@Version` hace que un `UPDATE` sobre una
versión vieja falle con `OptimisticLockingFailureException`. Sin ella, dos cambios de estado simultáneos sobre la
misma guía se pisan sin aviso: el último gana.

La paginación no devuelve `Page`, porque contar el total exige otra consulta. Los métodos aceptan un `Pageable` y
devuelven un `Flux` con esa página; el total, si lo necesitas, sale de un `countBy…` aparte.

El orden de arranque importa. Flyway corre con JDBC durante el arranque de Spring Boot, antes de que la aplicación
acepte peticiones. Si la base no está lista, el arranque falla rápido, que es lo deseable.

##### 5. Relación con lo que ya sabes y lo que viene

`DatabaseClient` es el `JdbcClient` del Módulo 3, Tema 2, con resultados reactivos. `@Transactional` funciona igual
que en el Módulo 3, Tema 3, pero sin `ThreadLocal`. La falta de relaciones evita el problema N+1 del Módulo 4,
Tema 2, a cambio de escribir más SQL.

Para las pruebas, Testcontainers y `@ServiceConnection` configuran a la vez la `ConnectionFactory` de R2DBC y la URL
JDBC de Flyway desde un solo contenedor: no necesitas escribir ninguna de las dos URL en la prueba. Así se escribió
`WebFluxIT`.

El Tema 4 discute si todo esto vale la pena frente a JDBC con hilos virtuales.

#### Problema resuelto 3.1
Registra envíos, consulta por ciudad, cuenta con SQL explícito y cambia el estado en una transacción que se revierte
si el evento no se puede guardar.

**Razonamiento:**
1. La migración pone un `CHECK` en `evento_envio`, no en `envio`: así el `UPDATE` funciona y el `INSERT` falla.
2. El `record` `Envio` tiene `@Id Long id`; nulo al crear.
3. El servicio usa el repositorio para lo simple y `DatabaseClient` para el conteo y el evento.
4. Los errores de la base se traducen a 409, 404 y 422.

```sql
CREATE TABLE envio (
    id              BIGSERIAL   PRIMARY KEY,
    guia            VARCHAR(10) NOT NULL UNIQUE,
    ciudad_destino  VARCHAR(60) NOT NULL,
    peso_gramos     INTEGER     NOT NULL CHECK (peso_gramos > 0),
    estado          VARCHAR(12) NOT NULL DEFAULT 'REGISTRADO',
    creado_en       TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Historial: cada cambio de estado deja una fila. Se escribe en la misma transacción que el envío.
CREATE TABLE evento_envio (
    id        BIGSERIAL   PRIMARY KEY,
    guia      VARCHAR(10) NOT NULL REFERENCES envio (guia),
    estado    VARCHAR(12) NOT NULL CHECK (estado IN ('REGISTRADO', 'EN_BODEGA', 'EN_RUTA', 'ENTREGADO', 'DEVUELTO')),
    ocurrido  TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

```java
package com.academia.envios.datos;

import java.time.Instant;
import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Table;

/** Fila de la tabla envio. Spring Data R2DBC no tiene relaciones ni carga perezosa: solo columnas. */
@Table("envio")
public record Envio(@Id Long id, String guia, String ciudadDestino, int pesoGramos, String estado, Instant creadoEn) {

    public static Envio nuevo(String guia, String ciudad, int pesoGramos) {
        return new Envio(null, guia, ciudad, pesoGramos, "REGISTRADO", Instant.now());   // id null = INSERT
    }

    public Envio conEstado(String nuevo) {
        return new Envio(id, guia, ciudadDestino, pesoGramos, nuevo, creadoEn);
    }
}
```

```java
package com.academia.envios.datos;

import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

/** Las consultas derivadas devuelven Mono y Flux: nada se ejecuta hasta que alguien se suscribe. */
public interface EnvioRepositorio extends ReactiveCrudRepository<Envio, Long> {

    Mono<Envio> findByGuia(String guia);

    Flux<Envio> findByCiudadDestinoOrderByGuia(String ciudadDestino);
}
```

```java
package com.academia.envios.datos;

import org.springframework.r2dbc.core.DatabaseClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Service
public class ServicioEnvios {

    public record ConteoCiudad(String ciudad, long envios, long gramos) {}

    private final EnvioRepositorio repositorio;
    private final DatabaseClient db;

    public ServicioEnvios(EnvioRepositorio repositorio, DatabaseClient db) {
        this.repositorio = repositorio;
        this.db = db;
    }

    public Mono<Envio> registrar(String guia, String ciudad, int pesoGramos) {
        return repositorio.save(Envio.nuevo(guia, ciudad, pesoGramos));
    }

    /**
     * Cambiar el estado y registrar el evento: una transacción reactiva. Si el INSERT del evento falla
     * (la tabla evento_envio solo acepta estados conocidos), el UPDATE del envío se revierte.
     * La transacción viaja en el contexto de Reactor, no en un ThreadLocal.
     */
    @Transactional
    public Mono<Envio> cambiarEstado(String guia, String estado) {
        return repositorio.findByGuia(guia)
                .switchIfEmpty(Mono.error(new EnvioNoEncontradoException(guia)))
                .flatMap(e -> repositorio.save(e.conEstado(estado)))
                .flatMap(e -> db.sql("INSERT INTO evento_envio (guia, estado) VALUES (:guia, :estado)")
                        .bind("guia", guia).bind("estado", estado)
                        .then()
                        .thenReturn(e));
    }

    /** SQL explícito con DatabaseClient: agregaciones que un repositorio derivado no expresa. */
    public Flux<ConteoCiudad> conteoPorCiudad() {
        return db.sql("SELECT ciudad_destino, count(*) AS n, sum(peso_gramos) AS g FROM envio "
                        + "GROUP BY ciudad_destino ORDER BY n DESC, ciudad_destino")
                .map(f -> new ConteoCiudad(f.get("ciudad_destino", String.class), f.get("n", Long.class),
                        f.get("g", Long.class)))
                .all();
    }

    public Flux<Envio> porCiudad(String ciudad) {
        return repositorio.findByCiudadDestinoOrderByGuia(ciudad);
    }

    public Flux<String> historial(String guia) {
        return db.sql("SELECT estado FROM evento_envio WHERE guia = :guia ORDER BY id").bind("guia", guia)
                .map(f -> f.get("estado", String.class)).all();
    }
}
```

```java
package com.academia.envios.datos;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@RestController
public class EnviosController {

    public record NuevoEnvio(@NotBlank @Pattern(regexp = "EN-\\d{4}") String guia, @NotBlank String ciudadDestino,
                             @Positive int pesoGramos) {}

    private final ServicioEnvios servicio;

    public EnviosController(ServicioEnvios servicio) {
        this.servicio = servicio;
    }

    @PostMapping("/api/envios")
    @ResponseStatus(HttpStatus.CREATED)
    public Mono<Envio> registrar(@Valid @RequestBody NuevoEnvio n) {
        return servicio.registrar(n.guia(), n.ciudadDestino(), n.pesoGramos());
    }

    @GetMapping("/api/envios")
    public Flux<Envio> porCiudad(@RequestParam String ciudad) {
        return servicio.porCiudad(ciudad);
    }

    @PutMapping("/api/envios/{guia}/estado")
    public Mono<Envio> cambiarEstado(@PathVariable String guia, @RequestParam String estado) {
        return servicio.cambiarEstado(guia, estado);
    }

    @GetMapping("/api/envios/{guia}/historial")
    public Flux<String> historial(@PathVariable String guia) {
        return servicio.historial(guia);
    }

    @GetMapping("/api/envios/conteo")
    public Flux<ServicioEnvios.ConteoCiudad> conteo() {
        return servicio.conteoPorCiudad();
    }

    @ExceptionHandler(DuplicateKeyException.class)
    ProblemDetail guiaRepetida(DuplicateKeyException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, "la guía ya está registrada");
    }

    /** Otra restricción de la base (por ejemplo, un estado que evento_envio no acepta). */
    @ExceptionHandler(DataIntegrityViolationException.class)
    ProblemDetail restriccion(DataIntegrityViolationException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.UNPROCESSABLE_CONTENT, "dato rechazado por la base de datos");
    }

    @ExceptionHandler(EnvioNoEncontradoException.class)
    ProblemDetail noEncontrado(EnvioNoEncontradoException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage());
    }

}
```

```text
$ for e in 'EN-7001 Bogotá 900' 'EN-7002 Bogotá 1500' 'EN-7003 Cali 400' 'EN-7001 Bogotá 900' 'EN-70 Cali 0'; do set -- $e; curl -s -w ' [%{http_code}]\n' -X POST localhost:8330/api/envios -H 'Content-Type: application/json' -d "{\"guia\":\"$1\",\"ciudadDestino\":\"$2\",\"pesoGramos\":$3}"; done
{"id":1,"guia":"EN-7001","ciudadDestino":"Bogotá","pesoGramos":900,"estado":"REGISTRADO","creadoEn":"2026-11-26T07:52:13.794733423Z"} [201]
{"id":2,"guia":"EN-7002","ciudadDestino":"Bogotá","pesoGramos":1500,"estado":"REGISTRADO","creadoEn":"2026-11-26T07:52:15.551974348Z"} [201]
{"id":3,"guia":"EN-7003","ciudadDestino":"Cali","pesoGramos":400,"estado":"REGISTRADO","creadoEn":"2026-11-26T07:52:15.606534489Z"} [201]
{"detail":"la guía ya está registrada","status":409,"title":"Conflict"} [409]
{"detail":"Invalid request content.","status":400,"title":"Bad Request"} [400]
```

```text
$ curl -s 'localhost:8330/api/envios?ciudad=Bogot%C3%A1'; echo; curl -s localhost:8330/api/envios/conteo; echo
[{"id":1,"guia":"EN-7001","ciudadDestino":"Bogotá","pesoGramos":900,"estado":"REGISTRADO","creadoEn":"2026-11-26T07:52:13.794733Z"},{"id":2,"guia":"EN-7002","ciudadDestino":"Bogotá","pesoGramos":1500,"estado":"REGISTRADO","creadoEn":"2026-11-26T07:52:15.551974Z"}]
[{"ciudad":"Bogotá","envios":2,"gramos":2400},{"ciudad":"Cali","envios":1,"gramos":400}]
```

```text
$ curl -s -X PUT 'localhost:8330/api/envios/EN-7001/estado?estado=EN_RUTA'; echo; curl -s -X PUT 'localhost:8330/api/envios/EN-7001/estado?estado=PERDIDO'; echo; curl -s -X PUT 'localhost:8330/api/envios/EN-7999/estado?estado=EN_RUTA'; echo; curl -s localhost:8330/api/envios/EN-7001/historial; echo; docker exec sb13-pg psql -U envios -c "SELECT guia, estado FROM envio WHERE guia = 'EN-7001'"
{"id":1,"guia":"EN-7001","ciudadDestino":"Bogotá","pesoGramos":900,"estado":"EN_RUTA","creadoEn":"2026-11-26T07:52:13.794733Z"}
{"detail":"dato rechazado por la base de datos","status":422,"title":"Unprocessable Content"}
{"detail":"no existe la guía EN-7999","status":404,"title":"Not Found"}
EN_RUTA
  guia   | estado  
---------+---------
 EN-7001 | EN_RUTA
(1 row)
```

**Explicación por partes.**
- Tres envíos se crearon con ids 1, 2 y 3. La guía repetida dio 409 (`DuplicateKeyException`); `EN-70` con peso 0 no pasó la validación.
- La consulta derivada devolvió los dos envíos de Bogotá en orden de guía; el conteo con SQL sumó 2 400 g para Bogotá.
- `EN_RUTA` se guardó con su evento. `PERDIDO` dio 422: el `UPDATE` ocurrió, el `INSERT` falló y la transacción se
  revirtió. La tabla sigue en `EN_RUTA` y el historial tiene un solo evento.

La prueba `WebFluxIT` comprueba lo mismo con un PostgreSQL de Testcontainers:

```java
package com.academia.envios;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webtestclient.autoconfigure.AutoConfigureWebTestClient;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.reactive.server.WebTestClient;
import com.academia.envios.datos.Envio;
import com.academia.envios.web.Tarifa;

/** WebTestClient contra la aplicación completa, con PostgreSQL real (Testcontainers) y R2DBC. */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@AutoConfigureWebTestClient
@Import(TestcontainersConfiguration.class)
class WebFluxIT {

    @Autowired WebTestClient cliente;

    @Test
    void cotizaYResponde404SinCobertura() {
        cliente.get().uri("/api/tarifas/Cali?pesoGramos=1200").exchange()
                .expectStatus().isOk()
                .expectBody(Tarifa.class).isEqualTo(new Tarifa("Cali", 1200, 11_840, 2));
        cliente.get().uri("/api/tarifas/Mitú?pesoGramos=1200").exchange()
                .expectStatus().isNotFound();
    }

    @Test
    void registraCambiaEstadoYRevierteSiFallaElEvento() {
        cliente.post().uri("/api/envios").contentType(MediaType.APPLICATION_JSON)
                .bodyValue("{\"guia\":\"EN-7001\",\"ciudadDestino\":\"Bogotá\",\"pesoGramos\":900}")
                .exchange().expectStatus().isCreated();
        cliente.put().uri("/api/envios/EN-7001/estado?estado=EN_RUTA").exchange().expectStatus().isOk();
        // PERDIDO cabe en envio.estado, pero evento_envio no lo acepta: el UPDATE ya ocurrió y se revierte
        cliente.put().uri("/api/envios/EN-7001/estado?estado=PERDIDO").exchange().expectStatus().isEqualTo(422);
        cliente.get().uri("/api/envios?ciudad=Bogotá").exchange()
                .expectBodyList(Envio.class).value(l -> org.assertj.core.api.Assertions
                        .assertThat(l).extracting(Envio::estado).containsExactly("EN_RUTA"));
        cliente.get().uri("/api/envios/EN-7001/historial").exchange()
                .expectBodyList(String.class).isEqualTo(java.util.List.of("EN_RUTA"));
    }
}
```

> **Error común.** Llamar al repositorio sin suscribirse. Este controlador está mal a propósito:
>
> ```java
> repositorio.save(Envio.nuevo(guia, "Neiva", 500));      // el Mono devuelto se descarta
> return Mono.just("registrada " + guia);
> ```
>
> ```text
> $ curl -s -X POST localhost:8330/api/demo/registrar-sin-suscribir/EN-7100; echo; docker exec sb13-pg psql -U envios -c "SELECT count(*) FROM envio WHERE guia = 'EN-7100'"
> registrada EN-7100
>  count
> -------
>      0
> (1 row)
> ```
>
> La API dice «registrada» y la tabla no tiene la fila. No hay error ni advertencia. Encadena:
> `return repositorio.save(...).thenReturn("registrada " + guia);`.

> **Buena práctica.** Usa el repositorio para operaciones por id y consultas derivadas simples, y `DatabaseClient`
> para agregaciones y SQL que quieres leer tal cual.

> **Prevenir errores.** Pon reglas de integridad en la base (`UNIQUE`, `CHECK`, llaves foráneas). La transacción
> reactiva revierte de forma correcta cuando la base dice no.

#### Checkpoint 3.1
Si quitas `@Transactional` de `cambiarEstado`, ¿qué estado queda en `EN-7001` después del 422?

Respuesta: `PERDIDO`. El `UPDATE` se confirma solo y el `INSERT` falla aparte: el envío y su historial quedan desalineados.

#### Checkpoint 3.2
¿Por qué la aplicación necesita `spring.flyway.url` si ya tiene `spring.r2dbc.url`?

Respuesta: Flyway usa JDBC; no sabe leer una URL `r2dbc:`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Registra envíos
Ejecuta los cinco `POST` del problema resuelto y consulta por ciudad.

#### Paso 2 · Prueba la transacción
Cambia `EN-7001` a `EN_RUTA` y luego a `PERDIDO`. Consulta la tabla y el historial.

#### Paso 3 · Provoca el error sin suscripción
`curl -X POST localhost:8330/api/demo/registrar-sin-suscribir/EN-7100` y cuenta las filas.

#### Resumen
- **R2DBC** es acceso relacional no bloqueante; Flyway sigue usando JDBC.
- La **ConnectionFactory** entrega conexiones como promesas, desde un pool.
- **ReactiveCrudRepository** devuelve `Mono` y `Flux`; no tiene relaciones ni carga perezosa.
- **DatabaseClient** ejecuta SQL explícito con parámetros nombrados.
- Una **transacción reactiva** viaja en el contexto de Reactor y se revierte si el flujo termina en error.
- Un `save` sin suscripción no guarda nada y no avisa.

#### Ejercicio verificable 1
Básico. ¿Qué devuelve `GET /api/envios/conteo` después de registrar los tres envíos?

Respuesta esperada: `[{"ciudad":"Bogotá","envios":2,"gramos":2400},{"ciudad":"Cali","envios":1,"gramos":400}]`.

#### Ejercicio verificable 2
Intermedio. ¿Qué código HTTP y qué detalle devuelve cambiar `EN-7999` a `EN_RUTA`?

Respuesta esperada: 404 con `"detail":"no existe la guía EN-7999"`.

#### Ejercicio verificable 3
Reto. ¿Qué historial tiene `EN-7001` después de `EN_RUTA` y `PERDIDO`, y por qué?

Respuesta esperada: solo `EN_RUTA`. El evento `PERDIDO` violó el `CHECK` y la transacción revirtió también el `UPDATE`.

#### En el trabajo
R2DBC se elige cuando todo el servicio es reactivo de punta a punta. Los equipos que lo usan dejan las relaciones
fuera del modelo y escriben el SQL a la vista. Las migraciones siguen corriendo con JDBC, a veces en un trabajo
aparte antes del despliegue.

</details>

### Tema 4: Cuándo NO usar reactive · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- medir el efecto de bloquear el event loop y el de mover el bloqueo a `boundedElastic`;
- comparar WebFlux con Spring MVC con hilos de plataforma y con hilos virtuales bajo la misma carga;
- separar en una medición lo que limita el servidor de lo que limita el cliente o la máquina;
- decidir con criterios concretos entre WebFlux y Spring MVC.

**Conceptos clave:** código bloqueante, boundedElastic, hilos virtuales en Spring MVC, límite de la medición, costo de la complejidad

#### El problema
El equipo quiere migrar la API de envíos a WebFlux «para que escale». La API llama a una aseguradora que tarda 200 ms
y usa una librería de PDF bloqueante. Desde Java 21, Spring MVC puede atender cada petición en un hilo virtual. ¿La
migración mejora algo medible o solo agrega complejidad? ¿Qué pasa si alguien deja una llamada bloqueante dentro del
código reactivo?

#### Glosario del tema

**código bloqueante**
- **Definición técnica:** código que detiene el hilo que lo ejecuta hasta que termina una operación de E/S o una espera: JDBC, `Thread.sleep`, `InputStream.read`, muchas librerías de clientes.
- **En palabras sencillas:** el mesero que se sienta junto a la cocina hasta que sale el plato.
- **Dónde se rompe la comparación:** en un hilo virtual, bloquear es barato; en el event loop, carísimo.
- **Ejemplo:** `Thread.sleep(200)` dentro de `Mono.fromCallable`.
- **Error típico:** envolver código bloqueante en un `Mono` y creer que ya es reactivo.

**boundedElastic**
- **Definición técnica:** scheduler de Reactor para trabajo bloqueante: crea hilos bajo demanda hasta 10 por núcleo y encola el resto (hasta 100 000 tareas).
- **En palabras sencillas:** un cuarto de espera con sillas contadas para los que tienen que esperar.
- **Dónde se rompe la comparación:** cuando las sillas se llenan, la fila crece: no escala sin límite.
- **Ejemplo:** `.subscribeOn(Schedulers.boundedElastic())`: 20 hilos en 2 núcleos.
- **Error típico:** usarlo para todo y terminar con un servidor de hilos por petición más complicado.

**hilos virtuales en Spring MVC**
- **Definición técnica:** con `spring.threads.virtual.enabled=true`, Spring Boot configura Tomcat para atender cada petición en un hilo virtual de Java 21+; bloquear libera el hilo portador.
- **En palabras sencillas:** un mesero desechable por cliente, que cuesta casi nada mientras espera.
- **Dónde se rompe la comparación:** los recursos de abajo (conexiones a la base, al proveedor) siguen siendo limitados.
- **Ejemplo:** `ComparacionMvc` arrancado con `--spring.threads.virtual.enabled=true`.
- **Error típico:** creer que los hilos virtuales hacen más rápido el trabajo de CPU.

**límite de la medición**
- **Definición técnica:** cota inferior del tiempo medido impuesta por el cliente de carga, la red o la máquina, no por el servidor que se quiere evaluar.
- **En palabras sencillas:** si el cronómetro tarda dos segundos en arrancar, no puedes medir cosas de un segundo.
- **Dónde se rompe la comparación:** el límite cambia con la carga de la máquina; hay que medirlo en cada corrida.
- **Ejemplo:** 400 peticiones a `/api/rutas`, que responde al instante, tardaron entre 2,3 y 4,4 s.
- **Error típico:** comparar dos servidores que están ambos por debajo del límite y declarar un ganador.

**costo de la complejidad**
- **Definición técnica:** esfuerzo adicional de desarrollo, depuración y operación que impone un modelo de programación: trazas de pila fragmentadas, contexto en vez de `ThreadLocal`, librerías incompatibles.
- **En palabras sencillas:** lo que pagas cada día por usar una herramienta más difícil.
- **Dónde se rompe la comparación:** no aparece en una prueba de carga; aparece en los incidentes.
- **Ejemplo:** el `save` sin suscripción del Tema 3, que no da error.
- **Error típico:** elegir WebFlux por moda en un equipo que no lo conoce.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo

WebFlux resolvió un problema real: con hilos de sistema operativo, atender diez mil esperas a la vez costaba diez mil
hilos caros. La solución reactiva fue no esperar nunca. Funciona, pero obliga a escribir todo como promesas, y
castiga mucho a quien bloquea por error.

Java 21 trajo otra solución al mismo problema: hilos virtuales, tan baratos que puedes tener uno por petición aunque
esté esperando. El código sigue siendo imperativo, fácil de leer y de depurar.

Este tema mide las dos ideas con la misma espera de 200 ms. La conclusión no es «reactivo malo» ni «reactivo bueno»:
es saber qué gana cada uno y cuánto cuesta equivocarse.

##### 2. Definición formal y vocabulario

En WebFlux, la escalabilidad depende de que el **event loop** nunca se detenga. Con 4 hilos de event loop, un solo
`Thread.sleep(200)` en cada petición reduce la capacidad a 4 peticiones cada 200 ms: 20 por segundo.

El remedio para **código bloqueante** inevitable es `subscribeOn(Schedulers.boundedElastic())`. La espera ocurre en
un hilo de ese pool; el event loop queda libre. La capacidad pasa a 20 hilos cada 200 ms: 100 por segundo.

En Spring MVC con hilos de plataforma, Tomcat tiene un pool de 200 hilos por defecto
(`server.tomcat.threads.max`). Con **hilos virtuales en Spring MVC**, cada petición tiene su hilo virtual y la espera
no ocupa un hilo del sistema.

Una medición honesta incluye el **límite de la medición**: el mismo cliente contra un endpoint que no espera. Si una
variante tarda lo mismo que ese límite, la diferencia entre variantes no se puede leer.

##### 3. Cómo funciona por dentro, paso a paso

```mermaid
flowchart LR
  subgraph WebFlux
    A["4 hilos event loop"] -->|Mono.delay| B["espera sin hilo"]
    A -->|Thread.sleep| C["hilo congelado:<br/>4 a la vez"]
    A -->|subscribeOn boundedElastic| D["20 hilos esperando"]
  end
  subgraph MVC
    E["Tomcat: 200 hilos"] -->|Thread.sleep| F["200 a la vez"]
    G["Tomcat + hilos virtuales"] -->|Thread.sleep| H["un hilo virtual por petición"]
  end
```

Primero, `Carga.java` lanza 400 peticiones a la vez, una por hilo virtual, con el cliente HTTP de Java. Mide el
tiempo hasta la última respuesta. Antes de cada medición corre 50 peticiones de calentamiento.

Segundo, `/api/lento/reactivo` usa `Mono.delay(200 ms)`. Ningún hilo espera: el temporizador del scheduler emite a
los 200 ms. En teoría, 400 peticiones tardan poco más de 200 ms.

Tercero, `/api/lento/bloqueante` hace `Thread.sleep(200)` dentro de `Mono.fromCallable`, sin cambiar de hilo. El
sueño ocurre en el event loop. Cuatro peticiones avanzan a la vez: 400 × 200 ms / 4 = 20 s como mínimo.

Cuarto, `/api/lento/elastico` hace lo mismo con `subscribeOn(Schedulers.boundedElastic())`. Veinte esperas a la
vez: 400 × 200 / 20 = 4 s como mínimo.

Quinto, `ComparacionMvc` es una segunda aplicación en el mismo proyecto, en modo servlet. Con 200 hilos de Tomcat, el
mínimo teórico es 400 × 200 / 200 = 0,4 s; con hilos virtuales, unos 200 ms.

##### 4. Reglas, variantes y casos límite

El bloqueo en el event loop es el error más caro de WebFlux. En la medición multiplicó por diez el tiempo frente a la
variante correcta. No da error: solo vuelve lento todo el servidor, incluidas las peticiones que no bloquean.

`boundedElastic` es un parche para una librería bloqueante concreta, no una estrategia general. Si todo el servicio
bloquea, estás pagando la complejidad reactiva para tener un pool de hilos.

Con hilos virtuales, Spring MVC atiende esperas largas con código imperativo. La ventaja de WebFlux en este escenario
desaparece; queda en la contrapresión de extremo a extremo, el *streaming* y la composición de muchas llamadas.

Las mediciones se hicieron en una máquina con carga media de 10 a 12 sobre 2 núcleos. El límite del cliente fue de 2,3
a 4,4 s. La variante reactiva, MVC con 200 hilos y MVC con hilos virtuales quedaron todas dentro de ese margen: no
se puede decir cuál de las tres es más rápida. Las variantes con bloqueo sí quedaron muy por encima.

Algunas cosas no son reactivas: JDBC, JPA, la mayoría de SDK de proveedores. En WebFlux necesitan `boundedElastic`.
Las trazas de pila de Reactor muestran operadores, no tu código; `checkpoint()` y `Hooks.onOperatorDebug()` ayudan con
un costo.

Criterio práctico: usa WebFlux si el servicio es una cadena de llamadas no bloqueantes, si necesitas *streaming* o
SSE masivo, o si ya usas un gateway reactivo. Usa Spring MVC con hilos virtuales para el resto, incluido casi todo
CRUD sobre JDBC o JPA.

##### 5. Relación con lo que ya sabes y lo que viene

Los hilos virtuales del Módulo 0, Tema 7 y de Java, Módulo 5, Tema 3 son la otra respuesta al problema que resolvió
WebFlux. El *pinning* que viste allí (bloqueo dentro de `synchronized` en Java 21) se corrigió en Java 24; en Java 25
no limita a Tomcat con hilos virtuales.

R2DBC (Tema 3) solo tiene sentido si todo el servicio es reactivo. Si eliges Spring MVC, JDBC con hilos virtuales es
más simple y más maduro.

El Módulo 14 (GraphQL) y el Módulo 15 (arquitectura) vuelven a esta decisión: el modelo de ejecución es una decisión
de arquitectura que se documenta en un ADR.

#### Problema resuelto 4.1
Mide la misma espera de 200 ms en cinco variantes con 400 peticiones simultáneas, y mide también el límite del
cliente.

**Razonamiento:**
1. Tres endpoints reactivos: espera sin hilo, espera bloqueando el event loop y espera en `boundedElastic`.
2. Una aplicación Spring MVC con el mismo `Thread.sleep(200)`, con hilos de plataforma y con hilos virtuales.
3. Un cliente de carga en Java con hilos virtuales; 50 peticiones de calentamiento antes de cada medición.
4. El límite del cliente se mide contra `/api/rutas`, que responde sin esperar.

```java
package com.academia.envios.carga;

import java.time.Duration;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import reactor.core.publisher.Mono;
import reactor.core.scheduler.Schedulers;

/** Tres formas de esperar 200 ms a un servicio externo lento (por ejemplo, la consulta a una aseguradora). */
@RestController
public class LentoController {

    /** Correcta en WebFlux: la espera no ocupa ningún hilo. */
    @GetMapping("/api/lento/reactivo")
    public Mono<String> reactivo() {
        return Mono.delay(Duration.ofMillis(200)).thenReturn("ok");
    }

    /** Incorrecta: Thread.sleep dentro del event loop congela ese hilo y a todas sus conexiones. */
    @GetMapping("/api/lento/bloqueante")
    public Mono<String> bloqueante() {
        return Mono.fromCallable(() -> {
            Thread.sleep(200);
            return "ok";
        });
    }

    /** Remedio para una librería bloqueante: moverla a boundedElastic (10 hilos por núcleo como máximo). */
    @GetMapping("/api/lento/elastico")
    public Mono<String> elastico() {
        return Mono.fromCallable(() -> {
            Thread.sleep(200);
            return "ok";
        }).subscribeOn(Schedulers.boundedElastic());
    }
}
```

```java
package com.academia.comparacion;

import java.util.Map;
import org.springframework.boot.WebApplicationType;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * La misma espera de 200 ms en Spring MVC, código imperativo y bloqueante.
 * Se ejecuta con hilos de plataforma (Tomcat, 200 por defecto) o con hilos virtuales.
 */
@SpringBootApplication
@RestController
public class ComparacionMvc {

    @GetMapping("/api/lento")
    public String lento() throws InterruptedException {
        Thread.sleep(200);
        return "ok";
    }

    public static void main(String[] args) {
        new SpringApplicationBuilder(ComparacionMvc.class)
                .web(WebApplicationType.SERVLET)
                .properties(Map.of("server.port", "8331", "spring.config.name", "comparacion",
                        // esta comparación no usa base de datos
                        "spring.autoconfigure.exclude", "org.springframework.boot.r2dbc.autoconfigure.R2dbcAutoConfiguration,"
                                + "org.springframework.boot.flyway.autoconfigure.FlywayAutoConfiguration,"
                                + "org.springframework.boot.jdbc.autoconfigure.DataSourceAutoConfiguration"))
                .run(args);
    }
}
```

```java
// Carga.java — lanza N peticiones GET a la vez (un hilo virtual por petición) y mide el tiempo total.
// Uso: java herramientas/Carga.java <url> <peticiones>
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicInteger;

public class Carga {
    public static void main(String[] args) throws Exception {
        URI url = URI.create(args[0]);
        int n = Integer.parseInt(args[1]);
        HttpClient cliente = HttpClient.newBuilder().version(HttpClient.Version.HTTP_1_1)
                .connectTimeout(Duration.ofSeconds(5)).build();
        AtomicInteger ok = new AtomicInteger(), fallos = new AtomicInteger();
        long inicio = System.nanoTime();
        try (var hilos = Executors.newVirtualThreadPerTaskExecutor()) {
            for (int i = 0; i < n; i++) {
                hilos.submit(() -> {
                    try {
                        var r = cliente.send(HttpRequest.newBuilder(url).timeout(Duration.ofSeconds(60)).build(),
                                HttpResponse.BodyHandlers.ofString());
                        (r.statusCode() == 200 ? ok : fallos).incrementAndGet();
                    } catch (Exception e) {
                        fallos.incrementAndGet();
                    }
                });
            }
        }
        long ms = (System.nanoTime() - inicio) / 1_000_000;
        System.out.printf("%s: %d ok, %d fallos, %d ms, %.0f peticiones/s%n", url.getPath(), ok.get(), fallos.get(),
                ms, ok.get() * 1000.0 / ms);
    }
}
```

Hilos del event loop de la aplicación reactiva:

```text
$ jcmd $(pgrep -u estudiante -f 'java -Xmx384m -jar build/libs/sb13' | head -1) Thread.print | grep -o '"reactor-http-epoll-[0-9]*"\|"reactor-http-nio-[0-9]*"' | sort -u
"reactor-http-epoll-1"
"reactor-http-epoll-2"
"reactor-http-epoll-3"
"reactor-http-epoll-4"
```

WebFlux:

```text
$ java herramientas/Carga.java http://localhost:8330/api/lento/reactivo 400
/api/lento/reactivo: 400 ok, 0 fallos, 2178 ms, 184 peticiones/s
```

```text
$ java herramientas/Carga.java http://localhost:8330/api/lento/bloqueante 400
/api/lento/bloqueante: 400 ok, 0 fallos, 21242 ms, 19 peticiones/s
```

```text
$ java herramientas/Carga.java http://localhost:8330/api/lento/elastico 400
/api/lento/elastico: 400 ok, 0 fallos, 4884 ms, 82 peticiones/s
```

Spring MVC (`java -cp build/libs/sb13-0.0.1-SNAPSHOT.jar -Dloader.main=com.academia.comparacion.ComparacionMvc
org.springframework.boot.loader.launch.PropertiesLauncher`, sin y con `--spring.threads.virtual.enabled=true`):

```text
$ java herramientas/Carga.java http://localhost:8331/api/lento 400
/api/lento: 400 ok, 0 fallos, 2104 ms, 190 peticiones/s
```

```text
$ java herramientas/Carga.java http://localhost:8331/api/lento 400
/api/lento: 400 ok, 0 fallos, 2351 ms, 170 peticiones/s
```

Límite del cliente y repeticiones en la misma sesión:

```text
$ java herramientas/Carga.java http://localhost:8330/api/rutas 400
/api/rutas: 400 ok, 0 fallos, 4449 ms, 90 peticiones/s
```

```text
$ for i in 1 2 3; do java herramientas/Carga.java http://localhost:8330/api/rutas 400; java herramientas/Carga.java http://localhost:8330/api/lento/reactivo 400; done
/api/rutas: 400 ok, 0 fallos, 3345 ms, 120 peticiones/s
/api/lento/reactivo: 400 ok, 0 fallos, 2542 ms, 157 peticiones/s
/api/rutas: 400 ok, 0 fallos, 3554 ms, 113 peticiones/s
/api/lento/reactivo: 400 ok, 0 fallos, 2622 ms, 153 peticiones/s
/api/rutas: 400 ok, 0 fallos, 2348 ms, 170 peticiones/s
/api/lento/reactivo: 400 ok, 0 fallos, 2142 ms, 187 peticiones/s
```

**Explicación por partes.**
- `bloqueante`: 21,2 s, cerca del mínimo teórico de 20 s con 4 hilos de event loop. 19 peticiones por segundo.
- `elastico`: 4,9 s, cerca del mínimo de 4 s con 20 hilos de `boundedElastic`.
- `reactivo` (2,1–2,6 s), MVC con plataforma (2,1 s) y MVC con hilos virtuales (2,4 s) quedaron dentro del límite
  del cliente (2,3–4,4 s). Con esta máquina no se puede declarar un ganador entre ellos.
- Lo que sí se puede afirmar: un solo `Thread.sleep` en el event loop vuelve a WebFlux diez veces más lento que
  Spring MVC con el mismo código bloqueante.

> **Error común.** Envolver código bloqueante en un `Mono` y creer que ya es reactivo. `Mono.fromCallable(() -> {
> Thread.sleep(200); … })` sin `subscribeOn` corre en el event loop: 400 peticiones tardaron 21 242 ms. No aparece
> ningún error en el registro.

> **Error común.** Tener dos clases con `main` y `@SpringBootApplication` sin decirle a Gradle cuál es la principal.
> La primera compilación falló así:
>
> ```text
> $ ./gradlew bootJar
> > Task :resolveMainClassName FAILED
> * What went wrong:
> Execution failed for task ':resolveMainClassName' (registered by plugin 'org.springframework.boot').
> > Unable to find a single main class from the following candidates [com.academia.envios.Sb13Application, com.academia.comparacion.ComparacionMvc]
> BUILD FAILED in 2s
> ```
>
> La solución es `springBoot { mainClass = "com.academia.envios.Sb13Application" }` en `build.gradle.kts`.

> **Buena práctica.** Antes de comparar modelos, mide el límite de tu medición con un endpoint que no hace nada.
> Repite cada medición y reporta un rango, no un número.

> **Ingeniería de software.** Registra la elección de modelo (WebFlux o MVC) en un ADR con la medición que la
> justifica. Cambiarla después es reescribir el servicio.

#### Checkpoint 4.1
Con 8 núcleos, ¿cuántos hilos tendrían el event loop y `boundedElastic` por defecto?

Respuesta: 8 de event loop (`max(8, 4)`) y hasta 80 de `boundedElastic` (10 por núcleo).

#### Checkpoint 4.2
¿Por qué no se puede afirmar con estas mediciones que WebFlux es más rápido que Spring MVC con hilos virtuales?

Respuesta: los dos quedaron dentro del límite del cliente (2,3–4,4 s); la diferencia es menor que el ruido de la máquina.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Mide el límite
Arranca la aplicación reactiva y ejecuta `java herramientas/Carga.java http://localhost:8330/api/rutas 400` tres veces.

#### Paso 2 · Mide las variantes reactivas
Ejecuta `Carga.java` contra `/api/lento/reactivo`, `/bloqueante` y `/elastico`, con 50 peticiones de calentamiento antes.

#### Paso 3 · Mide Spring MVC
Arranca `ComparacionMvc` sin y con hilos virtuales y mide `http://localhost:8331/api/lento`.

#### Resumen
- El **código bloqueante** en el event loop reduce la capacidad al número de hilos del event loop.
- **boundedElastic** contiene el daño con un límite de 10 hilos por núcleo.
- Los **hilos virtuales en Spring MVC** atienden esperas largas con código imperativo.
- Toda comparación necesita conocer el **límite de la medición**.
- El **costo de la complejidad** de WebFlux se paga en desarrollo y depuración, no en la prueba de carga.
- Elige WebFlux por *streaming*, composición no bloqueante o un entorno ya reactivo; si no, Spring MVC con hilos virtuales.

#### Ejercicio verificable 1
Básico. ¿Cuántas peticiones por segundo dio `/api/lento/bloqueante` y cuál es el máximo teórico con 4 hilos?

Respuesta esperada: 19 por segundo; el máximo teórico es 4 / 0,2 s = 20 por segundo.

#### Ejercicio verificable 2
Intermedio. Calcula el mínimo teórico de `/api/lento/elastico` para 400 peticiones y compáralo con la medición.

Respuesta esperada: 400 × 0,2 s / 20 hilos = 4 s; se midieron 4 884 ms.

#### Ejercicio verificable 3
Reto. ¿Entre qué valores estuvo el límite del cliente y qué variantes quedaron dentro de él?

Respuesta esperada: entre 2 348 y 4 449 ms. Quedaron dentro `reactivo` (2 142–2 622 ms), MVC con plataforma
(2 104 ms) y MVC con hilos virtuales (2 351 ms).

#### En el trabajo
Muchos equipos que migraron a WebFlux entre 2018 y 2022 están volviendo a Spring MVC con hilos virtuales para
servicios CRUD, y conservan WebFlux en gateways y servicios de *streaming*. La conversación seria en una empresa
empieza con una medición propia y termina en un ADR.

</details>

### Proyecto 13: API reactiva de seguimiento de envíos, con evidencia para decidir

Integra los cuatro temas en el laboratorio `sb13`.

**Qué debe cumplir:**
1. Cotiza varias ciudades a la vez y responde 404 con `ProblemDetail` sin cobertura.
2. Transmite el seguimiento de una guía por SSE.
3. Registra y consulta envíos con R2DBC; la guía repetida da 409.
4. Cambia el estado y registra el evento en una transacción que se revierte completa.
5. No bloquea el event loop en ningún endpoint productivo.
6. Trae una medición propia que justifique (o descarte) WebFlux para este servicio.

**Pruebas y evidencia real:**

| Requisito | Cómo se comprobó | Evidencia de la corrida |
|---|---|---|
| 1 | `POST /api/cotizaciones` y `GET /api/tarifas/Mitú` | 3 tarifas en 0,106 s; `404` con `sin cobertura en Mitú` |
| 2 | `curl -N /api/seguimiento/EN-4471` | 4 eventos `data:` |
| 3 | 5 `POST /api/envios` | 3 × `201`, `409`, `400` |
| 4 | `EN_RUTA` y luego `PERDIDO` | `422`; tabla y historial siguen en `EN_RUTA` |
| 5 | Carga sobre `/api/lento/*` | `reactivo` dentro del límite; `bloqueante` 21 242 ms |
| 6 | Cinco variantes y el límite del cliente | Tabla de tiempos del Tema 4 |
| — | `./gradlew test` | 5 pruebas `PASSED` |

```text
$ ./gradlew test
ReactorTest > flatMapCalculaTarifasDeBogota() PASSED
ReactorTest > unaHoraDeSeguimientoSeVerificaEnMilisegundos() PASSED
ReactorTest > unErrorTerminaLaSecuencia() PASSED
WebFluxIT > cotizaYResponde404SinCobertura() PASSED
WebFluxIT > registraCambiaEstadoYRevierteSiFallaElEvento() PASSED
BUILD SUCCESSFUL in 32s
```

**Entregables:**
- el proyecto `sb13` con `servicios.sh` y `Carga.java`;
- las pruebas `ReactorTest` y `WebFluxIT` en verde;
- un ADR de una página: «WebFlux o Spring MVC con hilos virtuales para la API de envíos», con tus mediciones.

**Para ir más lejos:** reemplaza `ServicioTarifas` por un cliente `WebClient` contra un servidor de pruebas y agrega
`timeout(Duration.ofMillis(300))` con una respuesta de respaldo.
