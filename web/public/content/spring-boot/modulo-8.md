# Módulo 8: AOP, eventos y tareas programadas

**Objetivo:** entender el proxy que Spring pone delante de tus beans, escribir un aspecto con `@Around` que mide el tiempo de los métodos, avisar que se creó un pedido con eventos (`@EventListener` y `@TransactionalEventListener`), programar una revisión periódica con `@Scheduled` y reconocer cuándo la autoinvocación salta el proxy.

**Para practicar:** el proyecto `reparto-api` del capítulo 7. En cada ejemplo, escribe o reemplaza los archivos que aparecen con su ruta completa, reinicia con `./gradlew bootRun` y ejecuta los `curl` en otra terminal. De los logs de `bootRun` se muestran solo las líneas que importan.

## Aprende construyendo

### Tema 1: Dónde estamos · Básico · 5 min

#### Explicación

`reparto-api` ya tiene configuración tipada, Actuator, métricas y logs. Ahora le agregas comportamiento que no vive dentro de un método: medir cuánto tarda cada operación (un **aspecto**), avisar al cliente cuando su pedido se guarda (un **evento**) y revisar cada cierto tiempo los pedidos sin asignar (una **tarea programada**). Las tres cosas funcionan gracias al mismo truco de Spring: el **proxy**.

```mermaid
flowchart LR
    ctrl["PedidoController"] --> proxy["proxy de PedidoService<br/>(transacción, aspecto)"]
    proxy --> svc["PedidoService"]
    svc -->|"publishEvent"| ev["PedidoCreado<br/>(nuevo)"]
    ev --> lis["NotificacionListener<br/>(nuevo)"]
    reloj["@Scheduled<br/>(nuevo)"] --> rev["RevisionPedidos"]
    classDef nuevo fill:#fff3bf,stroke:#e8590c,stroke-width:2px,color:#222
    class proxy,ev,lis,reloj,rev nuevo
```

#### Ejemplos

```animacion
sb08-donde-estamos
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · El punto de partida**

Sin cambiar nada del capítulo 7, arranca y crea un pedido:

```salida
$ curl -s -X POST localhost:8080/pedidos -H 'Content-Type: application/json' -d '{"cliente":"Ana Gómez","direccion":"Calle 80 # 15-20"}'
{"cliente":"Ana Gómez","direccion":"Calle 80 # 15-20","estado":"CREADO","id":1}
```

```salida
$ ./gradlew bootRun
2026-12-08T23:07:55.603-05:00  INFO 20013 --- [reparto-api] [utReader-stderr] o.s.boot.docker.compose.core.DockerCli   :  Container sbb-reparto-postgres-1 Started 
2026-12-08T23:08:01.862-05:00  INFO 20013 --- [reparto-api] [           main] co.reparto.api.RepartoApiApplication     : Started RepartoApiApplication in 8.687 seconds (process running for 9.451)
2026-12-08T23:08:03.562-05:00  INFO 20013 --- [reparto-api] [nio-8080-exec-1] co.reparto.api.pedido.PedidoService      : Pedido creado
```

`PedidoService` guarda el pedido y escribe su log. En este capítulo verás qué hay entre el controlador y ese servicio.

#### Comprueba que funciona

1. Arranca el proyecto del capítulo 7 sin cambiar nada y crea un pedido con el `POST` del Ejemplo 1. Debes ver: un JSON con `"cliente":"Ana Gómez"` y `"estado":"CREADO"`.
2. Mira la terminal de `bootRun`. Debes ver: `co.reparto.api.pedido.PedidoService      : Pedido creado`.

**Si no ves eso:** no sale `Pedido creado` → `PedidoService` no tiene el log del capítulo 7, tema 6; agrégalo. Sale en JSON y no en texto → dejaste el bloque `logging` en `application.yml`; quítalo como en el capítulo 7, Ejemplo 4.

### Tema 2: Los proxies de Spring · Intermedio · 15 min

#### Explicación

**Qué es:** cuando llamas a una empresa grande, no hablas directo con el gerente: primero contesta la secretaria, anota la llamada y luego te pasa. Un **proxy** es esa secretaria: un objeto que Spring crea con la misma forma de tu bean, se pone delante de él y hace trabajo extra antes y después de pasarle cada llamada.

**Para qué sirve:** así funciona `@Transactional` en `PedidoService`: el proxy abre la transacción, llama a `crear(...)` y luego confirma (commit) o deshace (rollback). Tu método no escribe ni una línea de transacciones. Los aspectos, `@Async` y `@Cacheable` usan el mismo truco.

**Cómo se hace:** no lo escribes tú. Para verlo, imprimes la clase real del bean (`getClass()`) con un `CommandLineRunner`, y luego activas el log `DEBUG` del administrador de transacciones para ver qué hace el proxy en cada petición.

#### Ejemplos

```animacion
sb08-proxies
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · La clase real de PedidoService**

Un archivo nuevo, solo para mirar. Un `CommandLineRunner` se ejecuta una vez, justo después de arrancar.

`src/main/java/co/reparto/api/config/MostrarProxies.java`

```java
package co.reparto.api.config;

import co.reparto.api.pedido.PedidoService;
import co.reparto.api.tarifa.TarifaController;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.aop.support.AopUtils;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
class MostrarProxies implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(MostrarProxies.class);

    private final PedidoService pedidos;
    private final TarifaController tarifas;

    MostrarProxies(PedidoService pedidos, TarifaController tarifas) {
        this.pedidos = pedidos;
        this.tarifas = tarifas;
    }

    @Override
    public void run(String... args) {
        log.info("PedidoService -> {} (proxy: {})", pedidos.getClass().getName(), AopUtils.isAopProxy(pedidos));
        log.info("TarifaController -> {} (proxy: {})", tarifas.getClass().getName(), AopUtils.isAopProxy(tarifas));
    }
}
```

```salida
$ ./gradlew bootRun
2026-12-08T23:08:24.954-05:00  INFO 21306 --- [reparto-api] [           main] co.reparto.api.config.MostrarProxies     : PedidoService -> co.reparto.api.pedido.PedidoService$$SpringCGLIB$$0 (proxy: true)
2026-12-08T23:08:24.955-05:00  INFO 21306 --- [reparto-api] [           main] co.reparto.api.config.MostrarProxies     : TarifaController -> co.reparto.api.tarifa.TarifaController (proxy: false)
```

`PedidoService` no es tu clase: es `PedidoService$$SpringCGLIB$$0`, una subclase que Spring generó al arrancar (con la librería CGLIB) porque tiene `@Transactional`. `TarifaController` no necesita nada extra, así que es tu clase tal cual.

**Ejemplo 2 · Lo que hace el proxy en cada llamada**

Borra `MostrarProxies.java` (ya cumplió) y agrega al final de `application.yml` el log del administrador de transacciones:

`src/main/resources/application.yml`

```yaml
spring:
  application:
    name: reparto-api

reparto:
  tarifa-base: 5000
  valor-km: 800
  tiempo-maximo: 1h

info:
  app:
    nombre: Reparto API
    descripcion: Pedidos de la empresa de domicilios

management:
  endpoint:
    health:
      show-details: always
  endpoints:
    web:
      exposure:
        include: health,info,metrics,loggers
  info:
    env:
      enabled: true

logging:
  level:
    org.springframework.orm.jpa.JpaTransactionManager: debug
```

```salida
$ curl -s -X POST localhost:8080/pedidos -H 'Content-Type: application/json' -d '{"cliente":"Ana Gómez","direccion":"Calle 80 # 15-20"}'
{"cliente":"Ana Gómez","direccion":"Calle 80 # 15-20","estado":"CREADO","id":2}
```

```salida
$ ./gradlew bootRun
2026-12-08T23:08:42.606-05:00 DEBUG 22820 --- [reparto-api] [nio-8080-exec-1] o.s.orm.jpa.JpaTransactionManager        : Creating new transaction with name [co.reparto.api.pedido.PedidoService.crear]: PROPAGATION_REQUIRED,ISOLATION_DEFAULT
2026-12-08T23:08:42.677-05:00 DEBUG 22820 --- [reparto-api] [nio-8080-exec-1] o.s.orm.jpa.JpaTransactionManager        : Initiating transaction commit
2026-12-08T23:08:42.678-05:00 DEBUG 22820 --- [reparto-api] [nio-8080-exec-1] o.s.orm.jpa.JpaTransactionManager        : Committing JPA transaction on EntityManager [SessionImpl(633255926<open>)]
```

Antes de entrar a `PedidoService.crear`, el proxy crea la transacción; cuando el método termina, la confirma. Todo eso pasa sin que `crear` lo sepa.

#### Comprueba que funciona

1. Guarda `MostrarProxies.java` en el paquete `config` y arranca. Debes ver: `PedidoService -> co.reparto.api.pedido.PedidoService$$SpringCGLIB$$0 (proxy: true)` y `TarifaController -> co.reparto.api.tarifa.TarifaController (proxy: false)`.
2. Borra `MostrarProxies.java`, agrega el log `DEBUG` de `JpaTransactionManager` a `application.yml`, reinicia y crea un pedido. Debes ver: `Creating new transaction with name [co.reparto.api.pedido.PedidoService.crear]` y luego `Initiating transaction commit`.

**Si no ves eso:** `PedidoService` sale con `proxy: false` → al servicio le falta `@Transactional`; revisa el capítulo 3, tema 6. No aparecen las líneas `DEBUG` → el nombre del paquete en `logging.level` está mal escrito; debe ser `org.springframework.orm.jpa.JpaTransactionManager`, como en el ejemplo.

### Tema 3: @Aspect y @Around · Intermedio · 20 min

#### Explicación

**Qué es:** en un edificio, el celador anota la hora de entrada y de salida de todos, sin importar a qué oficina van. Un **aspecto** (`@Aspect`) es ese celador: código que se ejecuta alrededor de muchos métodos a la vez. Un **consejo** `@Around` envuelve la llamada: hace algo antes, la deja seguir con `proceed()` y hace algo después.

**Para qué sirve:** medir cuánto tarda cada método de `PedidoService` escribiendo el cronómetro dentro de cada uno sería repetir el mismo código muchas veces. Con un aspecto, la medición está en un solo lugar y los métodos de Reparto siguen limpios.

**Cómo se hace:** agregas `spring-boot-starter-aspectj`, creas `MedirTiempoAspect` con `@Aspect` y `@Component`, y escribes un método `@Around` con una **expresión de corte** (pointcut) que dice a qué métodos aplica. Luego lo afinas con una anotación propia, `@Medido`.

#### Ejemplos

```animacion
sb08-aspecto
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Medir todos los métodos de PedidoService**

En `build.gradle.kts` se agrega una línea en `dependencies`, y `application.yml` vuelve a como estaba en el capítulo 7 (sin el log `DEBUG`). El aspecto es un archivo nuevo.

`build.gradle.kts`

```kotlin
plugins {
	java
	id("org.springframework.boot") version "4.2.0"
	id("io.spring.dependency-management") version "1.1.7"
}

group = "co.reparto"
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
	implementation("org.springframework.boot:spring-boot-starter-aspectj")
	implementation("org.springframework.boot:spring-boot-starter-validation")
	implementation("org.springframework.boot:spring-boot-starter-webmvc")
	implementation("org.springframework.boot:spring-boot-starter-data-jpa")
	implementation("org.springframework.boot:spring-boot-starter-flyway")
	implementation("org.flywaydb:flyway-database-postgresql")
	runtimeOnly("org.postgresql:postgresql")
	developmentOnly("org.springframework.boot:spring-boot-docker-compose")
	testImplementation("org.springframework.boot:spring-boot-starter-webmvc-test")
	testRuntimeOnly("org.junit.platform:junit-platform-launcher")
}

springBoot {
	buildInfo()
}

tasks.withType<Test> {
	useJUnitPlatform()
}
```

`src/main/java/co/reparto/api/aop/MedirTiempoAspect.java`

```java
package co.reparto.api.aop;

import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

@Aspect
@Component
public class MedirTiempoAspect {

    private static final Logger log = LoggerFactory.getLogger(MedirTiempoAspect.class);

    @Around("execution(* co.reparto.api.pedido.PedidoService.*(..))")
    public Object medir(ProceedingJoinPoint punto) throws Throwable {
        long inicio = System.nanoTime();
        try {
            return punto.proceed();
        } finally {
            long ms = (System.nanoTime() - inicio) / 1_000_000;
            log.info("{} tardó {} ms", punto.getSignature().toShortString(), ms);
        }
    }
}
```

```salida
$ curl -s -X POST localhost:8080/pedidos -H 'Content-Type: application/json' -d '{"cliente":"Ana Gómez","direccion":"Calle 80 # 15-20"}'
{"cliente":"Ana Gómez","direccion":"Calle 80 # 15-20","estado":"CREADO","id":3}
$ curl -s localhost:8080/pedidos | head -c 120; echo
[{"cliente":"Ana Gómez","direccion":"Calle 80 # 15-20","estado":"CREADO","id":1},{"cliente":"Ana Gómez","direccion":"C
```

```salida
$ ./gradlew bootRun
2026-12-08T23:09:13.263-05:00  INFO 24509 --- [reparto-api] [nio-8080-exec-3] co.reparto.api.aop.MedirTiempoAspect     : PedidoService.crear(..) tardó 61 ms
2026-12-08T23:09:13.469-05:00  INFO 24509 --- [reparto-api] [nio-8080-exec-5] co.reparto.api.aop.MedirTiempoAspect     : PedidoService.listar() tardó 161 ms
```

`execution(* co.reparto.api.pedido.PedidoService.*(..))` significa «cualquier método de `PedidoService`, devuelva lo que devuelva y reciba lo que reciba». Por eso se midieron `crear` y `listar`.

**Ejemplo 2 · Solo los métodos marcados con @Medido**

Una anotación nueva, `@Medido`. El aspecto cambia su expresión a `@annotation(...)`, y se marcan dos métodos: `crear` en `PedidoService` y `calcular` en `TarifaController`.

`src/main/java/co/reparto/api/aop/Medido.java`

```java
package co.reparto.api.aop;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/** Marca un método para que MedirTiempoAspect registre cuánto tardó. */
@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
public @interface Medido {
}
```

`src/main/java/co/reparto/api/aop/MedirTiempoAspect.java` <!-- v2 -->

```java
package co.reparto.api.aop;

import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

@Aspect
@Component
public class MedirTiempoAspect {

    private static final Logger log = LoggerFactory.getLogger(MedirTiempoAspect.class);

    @Around("@annotation(co.reparto.api.aop.Medido)")
    public Object medir(ProceedingJoinPoint punto) throws Throwable {
        long inicio = System.nanoTime();
        try {
            return punto.proceed();
        } finally {
            long ms = (System.nanoTime() - inicio) / 1_000_000;
            log.info("{} tardó {} ms", punto.getSignature().toShortString(), ms);
        }
    }
}
```

`src/main/java/co/reparto/api/pedido/PedidoService.java`

```java
package co.reparto.api.pedido;

import co.reparto.api.aop.Medido;
import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.MeterRegistry;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PedidoService {

    private static final Logger log = LoggerFactory.getLogger(PedidoService.class);

    private final PedidoRepository repositorio;
    private final Counter pedidosCreados;

    public PedidoService(PedidoRepository repositorio, MeterRegistry registro) {
        this.repositorio = repositorio;
        this.pedidosCreados = Counter.builder("reparto.pedidos.creados")
                .description("Pedidos creados desde que arrancó la aplicación")
                .register(registro);
    }

    @Medido
    @Transactional
    public Pedido crear(String cliente, String direccion) {
        Pedido pedido = repositorio.save(new Pedido(cliente, direccion));
        pedidosCreados.increment();
        log.atInfo()
                .addKeyValue("pedidoId", pedido.getId())
                .addKeyValue("cliente", cliente)
                .log("Pedido creado");
        return pedido;
    }

    @Transactional(readOnly = true)
    public List<Pedido> listar() {
        return repositorio.findAll();
    }
}
```

`src/main/java/co/reparto/api/tarifa/TarifaController.java`

```java
package co.reparto.api.tarifa;

import co.reparto.api.aop.Medido;
import co.reparto.api.config.RepartoProperties;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class TarifaController {

    private final RepartoProperties propiedades;

    public TarifaController(RepartoProperties propiedades) {
        this.propiedades = propiedades;
    }

    public record Tarifa(int km, long valor, long minutosMaximos) {
    }

    @Medido
    @GetMapping("/tarifas")
    Tarifa calcular(@RequestParam int km) {
        long valor = propiedades.tarifaBase() + km * propiedades.valorKm();
        return new Tarifa(km, valor, propiedades.tiempoMaximo().toMinutes());
    }
}
```

```salida
$ curl -s -X POST localhost:8080/pedidos -H 'Content-Type: application/json' -d '{"cliente":"Ana Gómez","direccion":"Calle 80 # 15-20"}'
{"cliente":"Ana Gómez","direccion":"Calle 80 # 15-20","estado":"CREADO","id":4}
$ curl -s localhost:8080/pedidos | head -c 120; echo
[{"cliente":"Ana Gómez","direccion":"Calle 80 # 15-20","estado":"CREADO","id":1},{"cliente":"Ana Gómez","direccion":"C
$ curl -s "localhost:8080/tarifas?km=5"
{"km":5,"valor":9000,"minutosMaximos":60}
```

```salida
$ ./gradlew bootRun
2026-12-08T23:09:31.261-05:00  INFO 25876 --- [reparto-api] [nio-8080-exec-1] co.reparto.api.aop.MedirTiempoAspect     : PedidoService.crear(..) tardó 47 ms
2026-12-08T23:09:31.460-05:00  INFO 25876 --- [reparto-api] [nio-8080-exec-4] co.reparto.api.aop.MedirTiempoAspect     : TarifaController.calcular(..) tardó 0 ms
```

Hubo tres peticiones y dos mediciones: `listar` ya no se mide porque no tiene `@Medido`. Ahora el aspecto aplica a lo que tú marcas, en cualquier clase.

#### Comprueba que funciona

1. Agrega `spring-boot-starter-aspectj`, guarda `MedirTiempoAspect`, quita el log `DEBUG`, reinicia, crea un pedido y lista los pedidos. Debes ver: `PedidoService.crear(..) tardó` y `PedidoService.listar() tardó`, cada uno con sus milisegundos.
2. Guarda `@Medido`, cambia el aspecto a `@annotation(...)`, marca `crear` y `calcular`, reinicia y repite las tres peticiones del Ejemplo 2. Debes ver: `PedidoService.crear(..) tardó …` y `TarifaController.calcular(..) tardó …`, y ninguna línea de `listar()`.

**Si no ves eso:** no aparece ninguna línea `tardó` → falta `@Component` en el aspecto o no reiniciaste después de agregar el starter. Sigue midiendo `listar()` → el aspecto todavía usa `execution(...)`; cambia la expresión a la del Ejemplo 2.

### Tema 4: Eventos con ApplicationEventPublisher y @EventListener · Intermedio · 20 min

#### Explicación

**Qué es:** en el restaurante, el cocinero toca la campana cuando un plato está listo; no sabe quién lo va a llevar. Un **evento** de Spring es esa campana: un objeto (aquí, el record `PedidoCreado`) que un bean publica con `ApplicationEventPublisher`, y que reciben los métodos marcados con `@EventListener`.

**Para qué sirve:** si `PedidoService` llamara directo al correo, a las estadísticas y a la facturación, cada cosa nueva lo obligaría a cambiar. Con el evento, `PedidoService` solo avisa «se creó el pedido 9»; quien quiera enterarse escucha, sin que el servicio lo conozca.

**Cómo se hace:** creas el record `PedidoCreado`, lo publicas en `crear(...)` con `eventos.publishEvent(...)` y escribes `NotificacionListener` con un método `@EventListener` que recibe `PedidoCreado`.

#### Ejemplos

```animacion
sb08-eventos
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Publicar y escuchar PedidoCreado**

Dos archivos nuevos y `PedidoService.java` que recibe el `ApplicationEventPublisher` y publica después de guardar.

`src/main/java/co/reparto/api/pedido/PedidoCreado.java`

```java
package co.reparto.api.pedido;

/** Evento: se creó un pedido. Es un record: solo datos, sin lógica. */
public record PedidoCreado(Long pedidoId, String cliente) {
}
```

`src/main/java/co/reparto/api/pedido/PedidoService.java` <!-- v2 -->

```java
package co.reparto.api.pedido;

import co.reparto.api.aop.Medido;
import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.MeterRegistry;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PedidoService {

    private static final Logger log = LoggerFactory.getLogger(PedidoService.class);

    private final PedidoRepository repositorio;
    private final ApplicationEventPublisher eventos;
    private final Counter pedidosCreados;

    public PedidoService(PedidoRepository repositorio, ApplicationEventPublisher eventos,
                         MeterRegistry registro) {
        this.repositorio = repositorio;
        this.eventos = eventos;
        this.pedidosCreados = Counter.builder("reparto.pedidos.creados")
                .description("Pedidos creados desde que arrancó la aplicación")
                .register(registro);
    }

    @Medido
    @Transactional
    public Pedido crear(String cliente, String direccion) {
        Pedido pedido = repositorio.save(new Pedido(cliente, direccion));
        pedidosCreados.increment();
        log.atInfo()
                .addKeyValue("pedidoId", pedido.getId())
                .addKeyValue("cliente", cliente)
                .log("Pedido creado");
        eventos.publishEvent(new PedidoCreado(pedido.getId(), cliente));
        return pedido;
    }

    @Transactional(readOnly = true)
    public List<Pedido> listar() {
        return repositorio.findAll();
    }
}
```

`src/main/java/co/reparto/api/notificacion/NotificacionListener.java`

```java
package co.reparto.api.notificacion;

import co.reparto.api.pedido.PedidoCreado;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

@Component
public class NotificacionListener {

    private static final Logger log = LoggerFactory.getLogger(NotificacionListener.class);

    @EventListener
    public void alCrear(PedidoCreado evento) {
        log.info("Notificar a {}: su pedido {} fue recibido", evento.cliente(), evento.pedidoId());
    }
}
```

```salida
$ curl -s -X POST localhost:8080/pedidos -H 'Content-Type: application/json' -d '{"cliente":"Ana Gómez","direccion":"Calle 80 # 15-20"}'
{"cliente":"Ana Gómez","direccion":"Calle 80 # 15-20","estado":"CREADO","id":5}
```

```salida
$ ./gradlew bootRun
2026-12-08T23:09:47.346-05:00  INFO 27483 --- [reparto-api] [nio-8080-exec-1] co.reparto.api.pedido.PedidoService      : Pedido creado
2026-12-08T23:09:47.346-05:00  INFO 27483 --- [reparto-api] [nio-8080-exec-1] c.r.a.notificacion.NotificacionListener  : Notificar a Ana Gómez: su pedido 5 fue recibido
```

El listener se enteró del pedido sin que `PedidoService` sepa que existe. Mira el hilo: los dos logs dicen el mismo (`nio-8080-exec-…`). `@EventListener` se ejecuta **dentro** de la misma llamada, antes de que `crear` termine.

**Ejemplo 2 · El problema: avisar de un pedido que no se guardó**

Reparto recibe pedidos por lotes. `PedidoService` gana `crearLote(...)` y una regla (el cliente no puede ir vacío), y el controlador, `POST /pedidos/lote`. El segundo pedido del lote viene sin cliente.

`src/main/java/co/reparto/api/pedido/PedidoService.java` <!-- v3 -->

```java
package co.reparto.api.pedido;

import co.reparto.api.aop.Medido;
import co.reparto.api.pedido.PedidoController.CrearPedidoRequest;
import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.MeterRegistry;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PedidoService {

    private static final Logger log = LoggerFactory.getLogger(PedidoService.class);

    private final PedidoRepository repositorio;
    private final ApplicationEventPublisher eventos;
    private final Counter pedidosCreados;

    public PedidoService(PedidoRepository repositorio, ApplicationEventPublisher eventos,
                         MeterRegistry registro) {
        this.repositorio = repositorio;
        this.eventos = eventos;
        this.pedidosCreados = Counter.builder("reparto.pedidos.creados")
                .description("Pedidos creados desde que arrancó la aplicación")
                .register(registro);
    }

    @Medido
    @Transactional
    public Pedido crear(String cliente, String direccion) {
        if (cliente.isBlank()) {
            throw new IllegalArgumentException("El cliente es obligatorio");
        }
        Pedido pedido = repositorio.save(new Pedido(cliente, direccion));
        pedidosCreados.increment();
        log.atInfo()
                .addKeyValue("pedidoId", pedido.getId())
                .addKeyValue("cliente", cliente)
                .log("Pedido creado");
        eventos.publishEvent(new PedidoCreado(pedido.getId(), cliente));
        return pedido;
    }

    @Transactional
    public List<Pedido> crearLote(List<CrearPedidoRequest> solicitudes) {
        return solicitudes.stream()
                .map(s -> crear(s.cliente(), s.direccion()))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<Pedido> listar() {
        return repositorio.findAll();
    }
}
```

`src/main/java/co/reparto/api/pedido/PedidoController.java`

```java
package co.reparto.api.pedido;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/pedidos")
public class PedidoController {

    private final PedidoService servicio;

    public PedidoController(PedidoService servicio) {
        this.servicio = servicio;
    }

    public record CrearPedidoRequest(@NotBlank String cliente, @NotBlank String direccion) {
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    Pedido crear(@Valid @RequestBody CrearPedidoRequest request) {
        return servicio.crear(request.cliente(), request.direccion());
    }

    @PostMapping("/lote")
    @ResponseStatus(HttpStatus.CREATED)
    List<Pedido> crearLote(@RequestBody List<CrearPedidoRequest> solicitudes) {
        return servicio.crearLote(solicitudes);
    }

    @GetMapping
    List<Pedido> listar() {
        return servicio.listar();
    }
}
```

```salida
$ curl -s -X POST localhost:8080/pedidos/lote -H 'Content-Type: application/json' -d '[{"cliente":"Marta Díaz","direccion":"Calle 26 # 68-35"},{"cliente":"","direccion":"Carrera 15 # 93-60"}]'
{"timestamp":"2026-12-09T04:10:04.245Z","status":500,"error":"Internal Server Error","path":"/pedidos/lote"}
$ curl -s localhost:8080/pedidos | grep -o 'Marta Díaz' | wc -l
0
```

```salida
$ ./gradlew bootRun
2026-12-08T23:10:04.218-05:00  INFO 28778 --- [reparto-api] [nio-8080-exec-1] c.r.a.notificacion.NotificacionListener  : Notificar a Marta Díaz: su pedido 6 fue recibido
2026-12-08T23:10:04.235-05:00 ERROR 28778 --- [reparto-api] [nio-8080-exec-1] o.a.c.c.C.[.[.[/].[dispatcherServlet]    : Servlet.service() for servlet [dispatcherServlet] in context with path [] threw exception [Request processing failed: java.lang.IllegalArgumentException: El cliente es obligatorio] with root cause
java.lang.IllegalArgumentException: El cliente es obligatorio
```

El lote falló y la transacción se deshizo: Marta Díaz no quedó guardada (`0`). Pero el listener ya le había avisado que su pedido fue recibido. El tema 5 lo arregla.

#### Comprueba que funciona

1. Guarda `PedidoCreado`, el nuevo `PedidoService` y `NotificacionListener`, reinicia y crea un pedido. Debes ver: `Pedido creado` y justo después `Notificar a Ana Gómez: su pedido 5 fue recibido` (con tu número).
2. Agrega `crearLote` y `POST /pedidos/lote`, reinicia y manda el lote con el segundo cliente vacío. Debes ver: `"status":500` y en el log `Notificar a Marta Díaz: su pedido 6 fue recibido` (con tu número).
3. Ejecuta `curl -s localhost:8080/pedidos | grep -o 'Marta Díaz' | wc -l`. Debes ver: `0`: Marta no quedó guardada, pero ya fue notificada. Ese es el problema que arregla el tema 5.

**Si no ves eso:** no aparece `Notificar` → el listener no tiene `@Component`, o el parámetro del método no es de tipo `PedidoCreado`. Marta sale `1` vez en el paso 3 → `crearLote` no tiene `@Transactional`.

### Tema 5: @TransactionalEventListener · Intermedio · 15 min

#### Explicación

**Qué es:** el mensajero no sale a entregar hasta que la caja confirma el pago. **`@TransactionalEventListener`** es un listener que espera: el evento se guarda y el método se ejecuta solo cuando la transacción termina bien (fase `AFTER_COMMIT`, la de por defecto). Si hay rollback, el evento se descarta.

**Para qué sirve:** en Reparto no se debe avisar a un cliente de un pedido que no existe. Con este listener, el correo sale solo si el pedido de verdad quedó en PostgreSQL.

**Cómo se hace:** en `NotificacionListener` cambias `@EventListener` por `@TransactionalEventListener`. Repites el lote que falla (nadie es notificado) y luego un lote bueno, con el log `DEBUG` de transacciones para ver que el aviso llega después del commit.

#### Ejemplos

```animacion
sb08-tx-listener
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · El lote que falla ya no avisa**

Solo cambia `NotificacionListener.java`: la anotación y su `import`.

`src/main/java/co/reparto/api/notificacion/NotificacionListener.java` <!-- v2 -->

```java
package co.reparto.api.notificacion;

import co.reparto.api.pedido.PedidoCreado;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
public class NotificacionListener {

    private static final Logger log = LoggerFactory.getLogger(NotificacionListener.class);

    @TransactionalEventListener
    public void alCrear(PedidoCreado evento) {
        log.info("Notificar a {}: su pedido {} fue recibido", evento.cliente(), evento.pedidoId());
    }
}
```

```salida
$ curl -s -X POST localhost:8080/pedidos/lote -H 'Content-Type: application/json' -d '[{"cliente":"Marta Díaz","direccion":"Calle 26 # 68-35"},{"cliente":"","direccion":"Carrera 15 # 93-60"}]'
{"timestamp":"2026-12-09T04:10:19.376Z","status":500,"error":"Internal Server Error","path":"/pedidos/lote"}
$ curl -s localhost:8080/pedidos | grep -o 'Marta Díaz' | wc -l
0
```

```salida
$ ./gradlew bootRun
2026-12-08T23:10:19.355-05:00 ERROR 30153 --- [reparto-api] [nio-8080-exec-1] o.a.c.c.C.[.[.[/].[dispatcherServlet]    : Servlet.service() for servlet [dispatcherServlet] in context with path [] threw exception [Request processing failed: java.lang.IllegalArgumentException: El cliente es obligatorio] with root cause
java.lang.IllegalArgumentException: El cliente es obligatorio
```

La misma falla, pero ninguna línea `Notificar`: el evento de Marta Díaz se descartó con el rollback.

**Ejemplo 2 · El lote bueno avisa después del commit**

Vuelve a poner en `application.yml` el log `DEBUG` del tema 2 y manda un lote con los dos clientes.

`src/main/resources/application.yml` <!-- v2 -->

```yaml
spring:
  application:
    name: reparto-api

reparto:
  tarifa-base: 5000
  valor-km: 800
  tiempo-maximo: 1h

info:
  app:
    nombre: Reparto API
    descripcion: Pedidos de la empresa de domicilios

management:
  endpoint:
    health:
      show-details: always
  endpoints:
    web:
      exposure:
        include: health,info,metrics,loggers
  info:
    env:
      enabled: true

logging:
  level:
    org.springframework.orm.jpa.JpaTransactionManager: debug
```

```salida
$ curl -s -X POST localhost:8080/pedidos/lote -H 'Content-Type: application/json' -d '[{"cliente":"Marta Díaz","direccion":"Calle 26 # 68-35"},{"cliente":"Pedro Ruiz","direccion":"Carrera 15 # 93-60"}]'
[{"cliente":"Marta Díaz","direccion":"Calle 26 # 68-35","estado":"CREADO","id":8},{"cliente":"Pedro Ruiz","direccion":"Carrera 15 # 93-60","estado":"CREADO","id":9}]
```

```salida
$ ./gradlew bootRun
2026-12-08T23:10:37.030-05:00 DEBUG 31561 --- [reparto-api] [nio-8080-exec-1] o.s.orm.jpa.JpaTransactionManager        : Creating new transaction with name [co.reparto.api.pedido.PedidoService.crearLote]: PROPAGATION_REQUIRED,ISOLATION_DEFAULT
2026-12-08T23:10:37.089-05:00 DEBUG 31561 --- [reparto-api] [nio-8080-exec-1] o.s.orm.jpa.JpaTransactionManager        : Committing JPA transaction on EntityManager [SessionImpl(1104966213<open>)]
2026-12-08T23:10:37.102-05:00  INFO 31561 --- [reparto-api] [nio-8080-exec-1] c.r.a.notificacion.NotificacionListener  : Notificar a Marta Díaz: su pedido 8 fue recibido
2026-12-08T23:10:37.103-05:00  INFO 31561 --- [reparto-api] [nio-8080-exec-1] c.r.a.notificacion.NotificacionListener  : Notificar a Pedro Ruiz: su pedido 9 fue recibido
```

Primero `Committing JPA transaction` y después los dos `Notificar`. El listener esperó a que los dos pedidos estuvieran guardados de verdad.

#### Comprueba que funciona

1. Cambia `@EventListener` por `@TransactionalEventListener`, reinicia y manda el mismo lote que falla. Debes ver: `"status":500`, `El cliente es obligatorio` en el log y ninguna línea `Notificar`.
2. Agrega otra vez el log `DEBUG` de transacciones, reinicia y manda el lote bueno de Marta Díaz y Pedro Ruiz. Debes ver: primero `Committing JPA transaction` y después `Notificar a Marta Díaz` y `Notificar a Pedro Ruiz`.

**Si no ves eso:** sigue saliendo `Notificar a Marta Díaz` en el lote que falla → no guardaste el cambio de anotación o el `import` quedó de `@EventListener`. Con el lote bueno no sale ningún `Notificar` → el evento se publica fuera de una transacción; publícalo dentro de `crear`, que tiene `@Transactional`.

### Tema 6: Tareas programadas con @Scheduled · Básico · 15 min

#### Explicación

**Qué es:** la alarma del celular suena cada mañana sin que la actives a mano. **`@Scheduled`** es esa alarma para un método: Spring lo ejecuta solo, cada cierto tiempo (`fixedRate`, `fixedDelay`) o a ciertas horas (`cron`), en un hilo aparte.

**Para qué sirve:** el jefe de despacho de Reparto quiere saber cada pocos segundos cuántos pedidos siguen sin conductor. En vez de que alguien llame a la API, la aplicación lo revisa y lo deja en el log.

**Cómo se hace:** pones `@EnableScheduling` en la clase principal, agregas `countByEstado` a `PedidoRepository` y creas `RevisionPedidos` con un método `@Scheduled`. Después sacas el intervalo a `application.yml`.

#### Ejemplos

```animacion
sb08-scheduled
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Cada 10 segundos**

`application.yml` vuelve a estar sin el log `DEBUG`. Cambian la clase principal y el repositorio; `RevisionPedidos` es nueva.

`src/main/java/co/reparto/api/RepartoApiApplication.java`

```java
package co.reparto.api;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@ConfigurationPropertiesScan
@EnableScheduling
public class RepartoApiApplication {

	public static void main(String[] args) {
		SpringApplication.run(RepartoApiApplication.class, args);
	}

}
```

`src/main/java/co/reparto/api/pedido/PedidoRepository.java`

```java
package co.reparto.api.pedido;

import org.springframework.data.jpa.repository.JpaRepository;

public interface PedidoRepository extends JpaRepository<Pedido, Long> {

    long countByEstado(EstadoPedido estado);
}
```

`src/main/java/co/reparto/api/pedido/RevisionPedidos.java`

```java
package co.reparto.api.pedido;

import java.util.concurrent.TimeUnit;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
class RevisionPedidos {

    private static final Logger log = LoggerFactory.getLogger(RevisionPedidos.class);

    private final PedidoRepository repositorio;

    RevisionPedidos(PedidoRepository repositorio) {
        this.repositorio = repositorio;
    }

    @Scheduled(fixedRate = 10, timeUnit = TimeUnit.SECONDS)
    void revisar() {
        long sinAsignar = repositorio.countByEstado(EstadoPedido.CREADO);
        log.info("Pedidos sin asignar: {}", sinAsignar);
    }
}
```

```salida
$ ./gradlew bootRun
2026-12-08T23:10:49.829-05:00  INFO 544 --- [reparto-api] [           main] co.reparto.api.RepartoApiApplication     : Started RepartoApiApplication in 6.137 seconds (process running for 6.476)
2026-12-08T23:10:50.211-05:00  INFO 544 --- [reparto-api] [   scheduling-1] co.reparto.api.pedido.RevisionPedidos    : Pedidos sin asignar: 7
2026-12-08T23:10:59.829-05:00  INFO 544 --- [reparto-api] [   scheduling-1] co.reparto.api.pedido.RevisionPedidos    : Pedidos sin asignar: 7
2026-12-08T23:11:09.833-05:00  INFO 544 --- [reparto-api] [   scheduling-1] co.reparto.api.pedido.RevisionPedidos    : Pedidos sin asignar: 7
```

La primera revisión sale apenas arranca y las demás cada 10 segundos (mira los segundos de la hora). El hilo se llama `scheduling-1`: no es el de ninguna petición.

**Ejemplo 2 · El intervalo en application.yml**

`fixedRateString` acepta un texto con `${...}`. Cambian `RevisionPedidos.java` y `application.yml` (`revision-cada: 5s`).

`src/main/java/co/reparto/api/pedido/RevisionPedidos.java` <!-- v2 -->

```java
package co.reparto.api.pedido;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
class RevisionPedidos {

    private static final Logger log = LoggerFactory.getLogger(RevisionPedidos.class);

    private final PedidoRepository repositorio;

    RevisionPedidos(PedidoRepository repositorio) {
        this.repositorio = repositorio;
    }

    @Scheduled(fixedRateString = "${reparto.revision-cada}")
    void revisar() {
        long sinAsignar = repositorio.countByEstado(EstadoPedido.CREADO);
        log.info("Pedidos sin asignar: {}", sinAsignar);
    }
}
```

`src/main/resources/application.yml` <!-- v3 -->

```yaml
spring:
  application:
    name: reparto-api

reparto:
  tarifa-base: 5000
  valor-km: 800
  tiempo-maximo: 1h
  revision-cada: 5s

info:
  app:
    nombre: Reparto API
    descripcion: Pedidos de la empresa de domicilios

management:
  endpoint:
    health:
      show-details: always
  endpoints:
    web:
      exposure:
        include: health,info,metrics,loggers
  info:
    env:
      enabled: true
```

```salida
$ curl -s -X POST localhost:8080/pedidos -H 'Content-Type: application/json' -d '{"cliente":"Luis Rojas","direccion":"Carrera 7 # 45-10"}'
{"cliente":"Luis Rojas","direccion":"Carrera 7 # 45-10","estado":"CREADO","id":10}
```

```salida
$ ./gradlew bootRun
2026-12-08T23:11:29.381-05:00  INFO 2086 --- [reparto-api] [   scheduling-1] co.reparto.api.pedido.RevisionPedidos    : Pedidos sin asignar: 7
2026-12-08T23:11:33.865-05:00  INFO 2086 --- [reparto-api] [   scheduling-1] co.reparto.api.pedido.RevisionPedidos    : Pedidos sin asignar: 7
2026-12-08T23:11:38.866-05:00  INFO 2086 --- [reparto-api] [   scheduling-1] co.reparto.api.pedido.RevisionPedidos    : Pedidos sin asignar: 8
2026-12-08T23:11:43.869-05:00  INFO 2086 --- [reparto-api] [   scheduling-1] co.reparto.api.pedido.RevisionPedidos    : Pedidos sin asignar: 8
```

Ahora revisa cada 5 segundos, y después del pedido de Luis Rojas el número sube en uno. Cambiar el intervalo ya no exige compilar.

#### Comprueba que funciona

1. Pon `@EnableScheduling` en la clase principal, agrega `countByEstado` y guarda `RevisionPedidos`. Arranca y espera medio minuto. Debes ver: varias líneas `RevisionPedidos    : Pedidos sin asignar:` con tu número, separadas por 10 segundos.
2. Cambia a `fixedRateString` con `revision-cada: 5s`, reinicia y crea el pedido de Luis Rojas. Debes ver: las líneas cada 5 segundos y el número subir en uno (en el ejemplo, de `7` a `8`).

**Si no ves eso:** no sale ninguna línea → falta `@EnableScheduling` en `RepartoApiApplication` o `@Component` en `RevisionPedidos`. La aplicación no arranca por `${...}` → la clave de `application.yml` no coincide con la que escribiste en `fixedRateString`.

### Tema 7: El error más común: la autoinvocación salta el proxy · Intermedio · 15 min

#### Explicación

**Qué es:** si el gerente se llama a sí mismo por la línea interna, la secretaria no se entera y no anota nada. Cuando un método de un bean llama a otro método **del mismo bean** (`this.crear(...)`), la llamada no pasa por el proxy: es una **autoinvocación** (self-invocation). Ni aspectos, ni `@Async`, ni `@Cacheable` se aplican.

**Para qué sirve:** reconocerlo te ahorra horas de pensar que una anotación «no funciona». En Reparto, `crearLote` llama a `crear` dentro de `PedidoService`, y por eso `@Medido` no mide nada en los lotes.

**Cómo se hace:** compara el log de un pedido suelto con el de un lote. El arreglo es llamar a través de otro bean: mueves `crearLote` a `PedidoLoteService`, que recibe `PedidoService` por constructor y así llama al proxy.

#### Ejemplos

```animacion
sb08-autoinvocacion
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · El lote no se mide**

Con el código del tema 6, crea un pedido suelto y luego un lote de dos:

```salida
$ curl -s -X POST localhost:8080/pedidos -H 'Content-Type: application/json' -d '{"cliente":"Ana Gómez","direccion":"Calle 80 # 15-20"}'
{"cliente":"Ana Gómez","direccion":"Calle 80 # 15-20","estado":"CREADO","id":11}
$ curl -s -X POST localhost:8080/pedidos/lote -H 'Content-Type: application/json' -d '[{"cliente":"Marta Díaz","direccion":"Calle 26 # 68-35"},{"cliente":"Pedro Ruiz","direccion":"Carrera 15 # 93-60"}]'
[{"cliente":"Marta Díaz","direccion":"Calle 26 # 68-35","estado":"CREADO","id":12},{"cliente":"Pedro Ruiz","direccion":"Carrera 15 # 93-60","estado":"CREADO","id":13}]
```

```salida
$ ./gradlew bootRun
2026-12-08T23:12:08.525-05:00  INFO 3555 --- [reparto-api] [nio-8080-exec-2] co.reparto.api.aop.MedirTiempoAspect     : PedidoService.crear(..) tardó 34 ms
2026-12-08T23:12:08.535-05:00  INFO 3555 --- [reparto-api] [nio-8080-exec-2] c.r.a.notificacion.NotificacionListener  : Notificar a Ana Gómez: su pedido 11 fue recibido
2026-12-08T23:12:08.579-05:00  INFO 3555 --- [reparto-api] [nio-8080-exec-3] c.r.a.notificacion.NotificacionListener  : Notificar a Marta Díaz: su pedido 12 fue recibido
2026-12-08T23:12:08.579-05:00  INFO 3555 --- [reparto-api] [nio-8080-exec-3] c.r.a.notificacion.NotificacionListener  : Notificar a Pedro Ruiz: su pedido 13 fue recibido
```

Tres pedidos creados y solo una medición: la del pedido suelto, que llegó desde el controlador a través del proxy. Las dos llamadas a `crear` dentro de `crearLote` usan `this` y saltan el proxy.

**Ejemplo 2 · El lote en otro bean**

`crearLote` sale de `PedidoService` y pasa a `PedidoLoteService`, un bean nuevo. El controlador lo recibe por constructor.

`src/main/java/co/reparto/api/pedido/PedidoService.java` <!-- v4 -->

```java
package co.reparto.api.pedido;

import co.reparto.api.aop.Medido;
import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.MeterRegistry;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PedidoService {

    private static final Logger log = LoggerFactory.getLogger(PedidoService.class);

    private final PedidoRepository repositorio;
    private final ApplicationEventPublisher eventos;
    private final Counter pedidosCreados;

    public PedidoService(PedidoRepository repositorio, ApplicationEventPublisher eventos,
                         MeterRegistry registro) {
        this.repositorio = repositorio;
        this.eventos = eventos;
        this.pedidosCreados = Counter.builder("reparto.pedidos.creados")
                .description("Pedidos creados desde que arrancó la aplicación")
                .register(registro);
    }

    @Medido
    @Transactional
    public Pedido crear(String cliente, String direccion) {
        if (cliente.isBlank()) {
            throw new IllegalArgumentException("El cliente es obligatorio");
        }
        Pedido pedido = repositorio.save(new Pedido(cliente, direccion));
        pedidosCreados.increment();
        log.atInfo()
                .addKeyValue("pedidoId", pedido.getId())
                .addKeyValue("cliente", cliente)
                .log("Pedido creado");
        eventos.publishEvent(new PedidoCreado(pedido.getId(), cliente));
        return pedido;
    }

    @Transactional(readOnly = true)
    public List<Pedido> listar() {
        return repositorio.findAll();
    }
}
```

`src/main/java/co/reparto/api/pedido/PedidoLoteService.java`

```java
package co.reparto.api.pedido;

import co.reparto.api.pedido.PedidoController.CrearPedidoRequest;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PedidoLoteService {

    private final PedidoService pedidos;

    public PedidoLoteService(PedidoService pedidos) {
        this.pedidos = pedidos;
    }

    @Transactional
    public List<Pedido> crearLote(List<CrearPedidoRequest> solicitudes) {
        return solicitudes.stream()
                .map(s -> pedidos.crear(s.cliente(), s.direccion()))
                .toList();
    }
}
```

`src/main/java/co/reparto/api/pedido/PedidoController.java` <!-- v2 -->

```java
package co.reparto.api.pedido;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/pedidos")
public class PedidoController {

    private final PedidoService servicio;
    private final PedidoLoteService lotes;

    public PedidoController(PedidoService servicio, PedidoLoteService lotes) {
        this.servicio = servicio;
        this.lotes = lotes;
    }

    public record CrearPedidoRequest(@NotBlank String cliente, @NotBlank String direccion) {
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    Pedido crear(@Valid @RequestBody CrearPedidoRequest request) {
        return servicio.crear(request.cliente(), request.direccion());
    }

    @PostMapping("/lote")
    @ResponseStatus(HttpStatus.CREATED)
    List<Pedido> crearLote(@RequestBody List<CrearPedidoRequest> solicitudes) {
        return lotes.crearLote(solicitudes);
    }

    @GetMapping
    List<Pedido> listar() {
        return servicio.listar();
    }
}
```

```salida
$ curl -s -X POST localhost:8080/pedidos/lote -H 'Content-Type: application/json' -d '[{"cliente":"Marta Díaz","direccion":"Calle 26 # 68-35"},{"cliente":"Pedro Ruiz","direccion":"Carrera 15 # 93-60"}]'
[{"cliente":"Marta Díaz","direccion":"Calle 26 # 68-35","estado":"CREADO","id":14},{"cliente":"Pedro Ruiz","direccion":"Carrera 15 # 93-60","estado":"CREADO","id":15}]
```

```salida
$ ./gradlew bootRun
2026-12-08T23:12:26.226-05:00  INFO 5094 --- [reparto-api] [nio-8080-exec-2] co.reparto.api.aop.MedirTiempoAspect     : PedidoService.crear(..) tardó 35 ms
2026-12-08T23:12:26.229-05:00  INFO 5094 --- [reparto-api] [nio-8080-exec-2] co.reparto.api.aop.MedirTiempoAspect     : PedidoService.crear(..) tardó 2 ms
2026-12-08T23:12:26.239-05:00  INFO 5094 --- [reparto-api] [nio-8080-exec-2] c.r.a.notificacion.NotificacionListener  : Notificar a Marta Díaz: su pedido 14 fue recibido
2026-12-08T23:12:26.240-05:00  INFO 5094 --- [reparto-api] [nio-8080-exec-2] c.r.a.notificacion.NotificacionListener  : Notificar a Pedro Ruiz: su pedido 15 fue recibido
```

Ahora cada `crear` del lote pasa por el proxy: dos líneas `tardó`, una por pedido. El `@Transactional` de `crearLote` sigue envolviendo los dos pedidos en una sola transacción: `crear` se une a ella.

#### Comprueba que funciona

1. Con el código del tema 6, crea un pedido suelto y luego el lote de Marta Díaz y Pedro Ruiz. Debes ver: una sola línea `PedidoService.crear(..) tardó` y tres líneas `Notificar`.
2. Mueve `crearLote` a `PedidoLoteService`, cambia el controlador, reinicia y manda el mismo lote. Debes ver: dos líneas `PedidoService.crear(..) tardó`, una por pedido, y luego `Notificar a Marta Díaz` y `Notificar a Pedro Ruiz`.

**Si no ves eso:** sigue saliendo una sola medición → el controlador todavía llama a `crearLote` de `PedidoService`; cámbialo para que use `PedidoLoteService`. La aplicación no arranca con un error de dependencia circular → `PedidoService` recibe `PedidoLoteService` en su constructor; quítalo: solo `PedidoLoteService` recibe a `PedidoService`.
