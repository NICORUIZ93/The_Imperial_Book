# Módulo 7: Configuración tipada y observabilidad

**Objetivo:** leer la configuración de `reparto-api` en un record tipado y validado, y ver por dentro la aplicación encendida: su salud y su información con Actuator, sus métricas con Micrometer (incluido un contador propio) y sus logs en formato JSON.

**Para practicar:** el proyecto `reparto-api` tal como quedó en el capítulo 6. En cada ejemplo, escribe o reemplaza los archivos que aparecen con su ruta completa, detén la aplicación con Ctrl+C, vuelve a ejecutar `./gradlew bootRun` y, en otra terminal, los `curl` del ejemplo. Los números de pedido y las horas serán otros en tu equipo.

## Aprende construyendo

### Tema 1: Dónde estamos · Básico · 5 min

#### Explicación

Hasta el capítulo 6, `reparto-api` guarda pedidos en PostgreSQL, valida lo que recibe, tiene pruebas y está protegida. Pero los valores del negocio están metidos en el código y, cuando la aplicación está encendida, no sabes si está sana ni cuántos pedidos ha creado. En este capítulo agregas tres cosas: un record con la configuración, los endpoints de Actuator y logs que una máquina puede leer.

```mermaid
flowchart LR
    yml["application.yml"] -->|"reparto.*"| props["RepartoProperties<br/>(nuevo)"]
    props --> tarifa["TarifaController<br/>(nuevo)"]
    app["reparto-api"] --> act["/actuator/health · info · metrics<br/>(nuevo)"]
    app --> logs["logs en JSON<br/>(nuevo)"]
    classDef nuevo fill:#fff3bf,stroke:#e8590c,stroke-width:2px,color:#222
    class props,tarifa,act,logs nuevo
```

#### Ejemplos

```animacion
sb07-donde-estamos
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · El punto de partida**

Arranca el proyecto del capítulo 6 sin cambiar nada y crea un pedido. Este es su `application.yml`:

`src/main/resources/application.yml`

```yaml
spring:
  application:
    name: reparto-api
```

```salida
$ curl -s -X POST localhost:8080/pedidos -H 'Content-Type: application/json' -d '{"cliente":"Ana Gómez","direccion":"Calle 80 # 15-20"}'
{"cliente":"Ana Gómez","direccion":"Calle 80 # 15-20","estado":"CREADO","id":8}
```

La aplicación responde, pero si preguntas por su estado no hay nadie que conteste:

```salida
$ curl -si localhost:8080/actuator | head -1
HTTP/1.1 404
```

`404`: todavía no existe `/actuator`. Lo agregas en el tema 4.

#### Comprueba que funciona

1. Arranca el proyecto del capítulo 6 sin cambiar nada y crea un pedido con el `POST` del Ejemplo 1. Debes ver: un JSON con `"cliente":"Ana Gómez"` y `"estado":"CREADO"`.
2. Ejecuta `curl -si localhost:8080/actuator | head -1`. Debes ver: `HTTP/1.1 404`: todavía no hay tablero.

**Si no ves eso:** responde `401` → tu proyecto tiene la seguridad del capítulo 6 y `curl` no manda usuario; agrega `-u operador:operador123` a cada `curl`. `curl` no muestra nada → la aplicación no está corriendo o no ha terminado de arrancar; espera `Started RepartoApiApplication`.

### Tema 2: @ConfigurationProperties con records · Básico · 15 min

#### Explicación

**Qué es:** en una empresa de domicilios, la tabla de precios está pegada en la pared, no escrita en cada factura. Las **propiedades de configuración tipadas** (`@ConfigurationProperties`) son esa tabla: un record de Java cuyos campos Spring llena con los valores de `application.yml` que empiezan por un prefijo, como `reparto.`.

**Para qué sirve:** si la tarifa base (5000) y el valor por kilómetro (800) están escritos en el código, subirlos exige compilar y desplegar otra vez. En el record, cambias `application.yml` (o una variable de entorno) y reinicias.

**Cómo se hace:** creas el record `RepartoProperties` con `@ConfigurationProperties(prefix = "reparto")`, pones `@ConfigurationPropertiesScan` en la clase principal, escribes los valores en `application.yml` y pides el record por constructor donde lo necesites.

#### Ejemplos

```animacion
sb07-config-props
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · La tarifa sale de application.yml**

Un record con dos valores, la clase principal que lo busca y un controlador que calcula la tarifa de un envío: tarifa base más kilómetros por valor del kilómetro.

`src/main/java/co/reparto/api/config/RepartoProperties.java`

```java
package co.reparto.api.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "reparto")
public record RepartoProperties(long tarifaBase, long valorKm) {
}
```

`src/main/java/co/reparto/api/RepartoApiApplication.java`

```java
package co.reparto.api;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class RepartoApiApplication {

	public static void main(String[] args) {
		SpringApplication.run(RepartoApiApplication.class, args);
	}

}
```

`src/main/java/co/reparto/api/tarifa/TarifaController.java`

```java
package co.reparto.api.tarifa;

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

    public record Tarifa(int km, long valor) {
    }

    @GetMapping("/tarifas")
    Tarifa calcular(@RequestParam int km) {
        long valor = propiedades.tarifaBase() + km * propiedades.valorKm();
        return new Tarifa(km, valor);
    }
}
```

`src/main/resources/application.yml` <!-- v2 -->

```yaml
spring:
  application:
    name: reparto-api

reparto:
  tarifa-base: 5000
  valor-km: 800
```

```salida
$ curl -s "localhost:8080/tarifas?km=5"
{"km":5,"valor":9000}
```

5000 + 5 × 800 = 9000. En el YAML las claves van con guiones (`tarifa-base`) y en Java en camelCase (`tarifaBase`): Spring las une solo, y a eso le llama **relaxed binding**.

**Ejemplo 2 · Un valor por defecto con @DefaultValue**

Se agrega un tercer campo, `tiempoMaximo`, de tipo `Duration`, sin escribirlo en `application.yml`. Cambian el record y el controlador.

`src/main/java/co/reparto/api/config/RepartoProperties.java` <!-- v2 -->

```java
package co.reparto.api.config;

import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;

@ConfigurationProperties(prefix = "reparto")
public record RepartoProperties(long tarifaBase, long valorKm,
                                @DefaultValue("45m") Duration tiempoMaximo) {
}
```

`src/main/java/co/reparto/api/tarifa/TarifaController.java` <!-- v2 -->

```java
package co.reparto.api.tarifa;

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

    @GetMapping("/tarifas")
    Tarifa calcular(@RequestParam int km) {
        long valor = propiedades.tarifaBase() + km * propiedades.valorKm();
        return new Tarifa(km, valor, propiedades.tiempoMaximo().toMinutes());
    }
}
```

```salida
$ curl -s "localhost:8080/tarifas?km=5"
{"km":5,"valor":9000,"minutosMaximos":45}
```

Como `application.yml` no dice nada de `tiempo-maximo`, Spring usó `@DefaultValue("45m")` y convirtió el texto `45m` en 45 minutos.

**Ejemplo 3 · El YAML manda sobre el valor por defecto**

Solo cambia `application.yml`: agrega `tiempo-maximo: 1h`.

`src/main/resources/application.yml` <!-- v3 -->

```yaml
spring:
  application:
    name: reparto-api

reparto:
  tarifa-base: 5000
  valor-km: 800
  tiempo-maximo: 1h
```

```salida
$ curl -s "localhost:8080/tarifas?km=5"
{"km":5,"valor":9000,"minutosMaximos":60}
```

Ahora el tiempo máximo es 60 minutos. No compilaste nada distinto: cambió la configuración. Lo mismo lograrías sin tocar el archivo, con la variable de entorno `REPARTO_TIEMPOMAXIMO=1h`.

#### Comprueba que funciona

1. Guarda `RepartoProperties`, pon `@ConfigurationPropertiesScan` en la clase principal, guarda `TarifaController` y el bloque `reparto` en `application.yml`. Reinicia y ejecuta `curl -s "localhost:8080/tarifas?km=5"`. Debes ver: `{"km":5,"valor":9000}`.
2. Agrega `tiempoMaximo` con `@DefaultValue("45m")`, reinicia y repite. Debes ver: `{"km":5,"valor":9000,"minutosMaximos":45}`.
3. Agrega `tiempo-maximo: 1h` en `application.yml`, reinicia y repite. Debes ver: `"minutosMaximos":60`, sin haber cambiado el código.

**Si no ves eso:** sale `"valor":0` → la clave del YAML está mal escrita o fuera de `reparto:` (debe ser `tarifa-base` con dos espacios de sangría). La aplicación no arranca porque no hay un bean de `RepartoProperties` → falta `@ConfigurationPropertiesScan` en `RepartoApiApplication`.

### Tema 3: Validar la configuración con @Validated · Básico · 10 min

#### Explicación

**Qué es:** antes de abrir el local, el administrador revisa que la tabla de precios no tenga un error de digitación. **`@Validated`** sobre el record de propiedades hace esa revisión al arrancar: aplica las mismas anotaciones de Bean Validation del capítulo 2 (`@Min`, `@NotBlank`…) a los valores de la configuración.

**Para qué sirve:** si alguien escribe `tarifa-base: 500` en vez de `5000`, sin validación Reparto cobraría mal cada envío hasta que alguien se diera cuenta. Con validación, la aplicación **no arranca** y te dice qué propiedad está mal, con su línea.

**Cómo se hace:** pones `@Validated` en el record y una anotación en cada campo (`@Min(1000)`, `@Min(1)`), arrancas con un valor malo para ver el error y lo corriges.

#### Ejemplos

```animacion
sb07-validated
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Una tarifa base de 500 no deja arrancar**

El record gana `@Validated` y dos reglas. En `application.yml`, alguien escribió `500`.

`src/main/java/co/reparto/api/config/RepartoProperties.java` <!-- v3 -->

```java
package co.reparto.api.config;

import jakarta.validation.constraints.Min;
import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties(prefix = "reparto")
public record RepartoProperties(@Min(1000) long tarifaBase, @Min(1) long valorKm,
                                @DefaultValue("45m") Duration tiempoMaximo) {
}
```

`src/main/resources/application.yml` <!-- v4 -->

```yaml
spring:
  application:
    name: reparto-api

reparto:
  tarifa-base: 500
  valor-km: 800
  tiempo-maximo: 1h
```

```salida
$ ./gradlew bootRun
APPLICATION FAILED TO START
***************************

Description:

Binding to target co.reparto.api.config.RepartoProperties failed:

    Property: reparto.tarifaBase
    Value: "500"
    Origin: class path resource [application.yml] - 6:16
    Reason: must be greater than or equal to 1000


Action:

Update your application's configuration
```

El mensaje dice la propiedad (`reparto.tarifaBase`), el valor (`"500"`), el archivo y la línea (`6:16`) y la regla rota. El texto de la regla sale en inglés porque viene de Hibernate Validator.

**Ejemplo 2 · Una propiedad que falta**

Ahora `application.yml` tiene la tarifa bien, pero se borró `valor-km`.

`src/main/resources/application.yml` <!-- v5 -->

```yaml
spring:
  application:
    name: reparto-api

reparto:
  tarifa-base: 5000
  tiempo-maximo: 1h
```

```salida
$ ./gradlew bootRun
APPLICATION FAILED TO START
***************************

Description:

Binding to target co.reparto.api.config.RepartoProperties failed:

    Property: reparto.valorKm
    Value: "0"
    Reason: must be greater than or equal to 1


Action:

Update your application's configuration
```

Un `long` que nadie llena vale `0`, y `@Min(1)` lo atrapa. Sin la regla, todos los envíos costarían solo la tarifa base.

**Ejemplo 3 · Con los valores correctos arranca**

`src/main/resources/application.yml` <!-- v6 -->

```yaml
spring:
  application:
    name: reparto-api

reparto:
  tarifa-base: 5000
  valor-km: 800
  tiempo-maximo: 1h
```

```salida
$ curl -s "localhost:8080/tarifas?km=5"
{"km":5,"valor":9000,"minutosMaximos":60}
```

Las reglas siguen ahí; simplemente se cumplen.

#### Comprueba que funciona

1. Pon `@Validated` y las reglas `@Min` en el record, escribe `tarifa-base: 500` y arranca. Debes ver: `APPLICATION FAILED TO START`, `Property: reparto.tarifaBase`, `Value: "500"` y `Reason: must be greater than or equal to 1000`.
2. Corrige la tarifa, borra `valor-km` y arranca. Debes ver: `Property: reparto.valorKm` y `Value: "0"`.
3. Escribe los valores correctos del Ejemplo 3, arranca y ejecuta `curl -s "localhost:8080/tarifas?km=5"`. Debes ver: `{"km":5,"valor":9000,"minutosMaximos":60}`.

**Si no ves eso:** arranca con `500` sin quejarse → falta `@Validated` en el record, o el `import` de `@Min` no es de `jakarta.validation.constraints`. El error dice otro número de línea → es normal si tu `application.yml` tiene más o menos líneas; lo que importa es la propiedad y el valor.

### Tema 4: Spring Boot Actuator: /actuator/health e /actuator/info · Básico · 15 min

#### Explicación

**Qué es:** un carro tiene tablero: velocidad, gasolina y luces de alerta, sin abrir el motor. **Spring Boot Actuator** le pone ese tablero a la aplicación: endpoints HTTP bajo `/actuator` que dicen si está sana (`/actuator/health`), qué es (`/actuator/info`) y mucho más.

**Para qué sirve:** cuando `reparto-api` corre en un servidor, el sistema que la vigila (Docker, Kubernetes o un balanceador) pregunta cada pocos segundos a `/actuator/health`. Si PostgreSQL se cae, la respuesta pasa a `DOWN` y el vigilante deja de mandarle pedidos.

**Cómo se hace:** agregas `spring-boot-starter-actuator`, pruebas `/actuator/health`, pides los detalles con `management.endpoint.health.show-details`, y expones `/actuator/info` con `management.endpoints.web.exposure.include`.

#### Ejemplos

```animacion
sb07-actuator
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Agregar Actuator**

Solo cambia `build.gradle.kts`: una línea nueva en `dependencies`.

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

tasks.withType<Test> {
	useJUnitPlatform()
}
```

```salida
$ curl -s localhost:8080/actuator
{"_links":{"self":{"href":"http://localhost:8080/actuator","templated":false},"health":{"href":"http://localhost:8080/actuator/health","templated":false},"health-path":{"href":"http://localhost:8080/actuator/health/{*path}","templated":true}}}
$ curl -s localhost:8080/actuator/health
{"groups":["liveness","readiness"],"status":"UP"}
$ curl -si localhost:8080/actuator/info
HTTP/1.1 404 
Content-Type: application/json
Transfer-Encoding: chunked
Date: Wed, 09 Dec 2026 04:03:34 GMT

{"timestamp":"2026-12-09T04:03:34.260Z","status":404,"error":"Not Found","path":"/actuator/info"}
```

`/actuator` lista lo que está expuesto por HTTP: solo `health`. Por eso `/actuator/info` responde `404`, aunque Actuator ya lo tiene: por seguridad, Spring Boot expone en la web solo la salud.

**Ejemplo 2 · Los detalles de la salud**

Solo cambia `application.yml`: se agrega el bloque `management`.

`src/main/resources/application.yml` <!-- v7 -->

```yaml
spring:
  application:
    name: reparto-api

reparto:
  tarifa-base: 5000
  valor-km: 800
  tiempo-maximo: 1h

management:
  endpoint:
    health:
      show-details: always
```

```salida
$ curl -s localhost:8080/actuator/health
{"components":{"db":{"details":{"database":"PostgreSQL","validationQuery":"isValid()"},"status":"UP"},"diskSpace":{"details":{"total":270553174016,"free":6015442944,"threshold":10485760,"path":"~/reparto-api/.","exists":true},"status":"UP"},"livenessState":{"status":"UP"},"ping":{"status":"UP"},"readinessState":{"status":"UP"},"ssl":{"details":{"expiringChains":[],"invalidChains":[],"validChains":[]},"status":"UP"}},"groups":["liveness","readiness"],"status":"UP"}
```

Ahora ves cada pieza que Spring revisa: `db` (PostgreSQL contesta), `diskSpace` (queda disco), `ping` y los estados `livenessState` y `readinessState`. Si una sola está `DOWN`, el `status` general es `DOWN`.

**Ejemplo 3 · /actuator/info con datos de la aplicación y del build**

Cambian dos archivos. En `application.yml`, el bloque `info.app` y la exposición de `info`; en `build.gradle.kts`, el bloque `springBoot { buildInfo() }`, que genera la versión y la hora del build.

`src/main/resources/application.yml` <!-- v8 -->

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
        include: health,info
  info:
    env:
      enabled: true
```

`build.gradle.kts` <!-- v2 -->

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

```salida
$ curl -s localhost:8080/actuator/info
{"app":{"nombre":"Reparto API","descripcion":"Pedidos de la empresa de domicilios"},"build":{"artifact":"reparto-api","name":"reparto-api","time":"2026-12-09T04:03:56.271Z","version":"0.0.1-SNAPSHOT","group":"co.reparto"}}
```

`app` sale de `application.yml` (por `management.info.env.enabled`), y `build` sale del archivo que generó `buildInfo()`. Así sabes qué versión exacta está corriendo en cada servidor.

#### Comprueba que funciona

1. Agrega `spring-boot-starter-actuator`, reinicia y ejecuta `curl -s localhost:8080/actuator/health`. Debes ver: `{"groups":["liveness","readiness"],"status":"UP"}`.
2. Ejecuta `curl -si localhost:8080/actuator/info`. Debes ver: `HTTP/1.1 404`, porque solo `health` está expuesto.
3. Agrega el bloque `management` con `show-details`, reinicia y repite el `health`. Debes ver: `"db":{"details":{"database":"PostgreSQL"` y `"status":"UP"`.
4. Agrega `info.app`, la exposición de `info` y `springBoot { buildInfo() }`, reinicia y ejecuta `curl -s localhost:8080/actuator/info`. Debes ver: `{"app":{"nombre":"Reparto API",…}` y `"build":{"artifact":"reparto-api"`.

**Si no ves eso:** `health` responde `"status":"DOWN"` → mira qué componente está `DOWN`; casi siempre es `db` porque Docker está cerrado. `info` no trae `app` → falta `management.info.env.enabled: true`.

### Tema 5: Métricas con Micrometer · Intermedio · 15 min

#### Explicación

**Qué es:** el contador de un torniquete del TransMilenio dice cuántas personas han pasado, sin que nadie las cuente a mano. **Micrometer** es la librería de métricas de Spring Boot: mide solo cuántas peticiones llegan, cuánto tardan y cuánta memoria se usa, y te deja crear tus propios contadores (`Counter`).

**Para qué sirve:** a la gerencia de Reparto le importa cuántos pedidos se crean por hora. Con un contador `reparto.pedidos.creados`, ese número queda en `/actuator/metrics` (y de ahí en un tablero como Grafana), sin escribir consultas a la base de datos.

**Cómo se hace:** expones `metrics`, consultas `/actuator/metrics/http.server.requests` filtrando con `tag`, y en `PedidoService` registras un `Counter` con el `MeterRegistry` que Spring te inyecta y lo incrementas al crear.

#### Ejemplos

```animacion
sb07-metricas
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Las métricas que ya existen**

Solo cambia `application.yml`: `metrics` se suma a la lista de `include`.

`src/main/resources/application.yml` <!-- v9 -->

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
        include: health,info,metrics
  info:
    env:
      enabled: true
```

```salida
$ curl -s -X POST localhost:8080/pedidos -H 'Content-Type: application/json' -d '{"cliente":"Ana Gómez","direccion":"Calle 80 # 15-20"}'
{"cliente":"Ana Gómez","direccion":"Calle 80 # 15-20","estado":"CREADO","id":9}
$ curl -s localhost:8080/actuator/metrics | head -c 300; echo
{"names":["application.ready.time","application.started.time","disk.free","disk.total","executor.active","executor.completed","executor.pool.core","executor.pool.max","executor.pool.size","executor.queue.remaining","executor.queued","hikaricp.connections","hikaricp.connections.acquire","hikaricp.con
$ curl -s "localhost:8080/actuator/metrics/http.server.requests?tag=uri:/pedidos&tag=method:POST"
{"availableTags":[{"tag":"exception","values":["none"]},{"tag":"error","values":["none"]},{"tag":"outcome","values":["SUCCESS"]},{"tag":"status","values":["201"]}],"baseUnit":"seconds","measurements":[{"statistic":"COUNT","value":1.0},{"statistic":"TOTAL_TIME","value":0.131310177},{"statistic":"MAX","value":0.131310177}],"name":"http.server.requests"}
```

`/actuator/metrics` lista los nombres (aquí cortados a 300 caracteres con `head -c`). `http.server.requests`, con los filtros `tag=uri:/pedidos` y `tag=method:POST`, dice que hubo 1 petición, que respondió `201` y cuántos segundos tardó (`TOTAL_TIME`).

**Ejemplo 2 · Un contador propio: reparto.pedidos.creados**

Solo cambia `PedidoService.java`: recibe el `MeterRegistry`, crea el contador en el constructor y lo incrementa después de guardar.

`src/main/java/co/reparto/api/pedido/PedidoService.java`

```java
package co.reparto.api.pedido;

import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.MeterRegistry;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PedidoService {

    private final PedidoRepository repositorio;
    private final Counter pedidosCreados;

    public PedidoService(PedidoRepository repositorio, MeterRegistry registro) {
        this.repositorio = repositorio;
        this.pedidosCreados = Counter.builder("reparto.pedidos.creados")
                .description("Pedidos creados desde que arrancó la aplicación")
                .register(registro);
    }

    @Transactional
    public Pedido crear(String cliente, String direccion) {
        Pedido pedido = repositorio.save(new Pedido(cliente, direccion));
        pedidosCreados.increment();
        return pedido;
    }

    @Transactional(readOnly = true)
    public List<Pedido> listar() {
        return repositorio.findAll();
    }
}
```

```salida
$ curl -s -X POST localhost:8080/pedidos -H 'Content-Type: application/json' -d '{"cliente":"Ana Gómez","direccion":"Calle 80 # 15-20"}'
{"cliente":"Ana Gómez","direccion":"Calle 80 # 15-20","estado":"CREADO","id":10}
$ curl -s -X POST localhost:8080/pedidos -H 'Content-Type: application/json' -d '{"cliente":"Luis Rojas","direccion":"Carrera 7 # 45-10"}'
{"cliente":"Luis Rojas","direccion":"Carrera 7 # 45-10","estado":"CREADO","id":11}
$ curl -s localhost:8080/actuator/metrics/reparto.pedidos.creados
{"availableTags":[],"description":"Pedidos creados desde que arrancó la aplicación","measurements":[{"statistic":"COUNT","value":2.0}],"name":"reparto.pedidos.creados"}
```

Dos pedidos, `COUNT` 2.0. El contador vive en memoria: al reiniciar la aplicación vuelve a cero. Guardar la historia es trabajo del sistema que lee las métricas, no de la aplicación.

#### Comprueba que funciona

1. Agrega `metrics` a `include`, reinicia, crea un pedido y ejecuta `curl -s "localhost:8080/actuator/metrics/http.server.requests?tag=uri:/pedidos&tag=method:POST"`. Debes ver: `{"tag":"status","values":["201"]}` y `{"statistic":"COUNT","value":1.0}`.
2. Cambia `PedidoService` para registrar el contador, reinicia y crea dos pedidos. Ejecuta `curl -s localhost:8080/actuator/metrics/reparto.pedidos.creados`. Debes ver: `{"statistic":"COUNT","value":2.0}` y `"name":"reparto.pedidos.creados"`.

**Si no ves eso:** `/actuator/metrics/reparto.pedidos.creados` da `404` → no reiniciaste después de cambiar `PedidoService`, o el nombre en `Counter.builder(...)` no es exactamente `reparto.pedidos.creados`. `http.server.requests` da `404` con los filtros → falta la comilla doble alrededor de la URL.

### Tema 6: Logs estructurados (logging.structured.format.console) · Intermedio · 10 min

#### Explicación

**Qué es:** una nota escrita a mano la entiende una persona; un formulario con casillas lo entiende también una máquina. Un **log estructurado** es el formulario: cada línea del log es un objeto JSON con campos fijos (`@timestamp`, `log.level`, `message`…) en vez de una frase.

**Para qué sirve:** cuando `reparto-api` corre en varios servidores, los logs se juntan en una herramienta (Elasticsearch, Loki) que busca por campos: «todos los logs del pedido 7». Con texto libre esa búsqueda falla; con JSON es exacta.

**Cómo se hace:** escribes un log normal con SLF4J, cambias el formato con `logging.structured.format.console: ecs` y agregas campos propios con `log.atInfo().addKeyValue(...)`.

#### Ejemplos

```animacion
sb07-logs
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Un log de texto normal**

`PedidoService.java` gana un `Logger` y una línea después de incrementar el contador.

`src/main/java/co/reparto/api/pedido/PedidoService.java` <!-- v2 -->

```java
package co.reparto.api.pedido;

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

    @Transactional
    public Pedido crear(String cliente, String direccion) {
        Pedido pedido = repositorio.save(new Pedido(cliente, direccion));
        pedidosCreados.increment();
        log.info("Pedido {} creado para {}", pedido.getId(), cliente);
        return pedido;
    }

    @Transactional(readOnly = true)
    public List<Pedido> listar() {
        return repositorio.findAll();
    }
}
```

```salida
$ ./gradlew bootRun
2026-12-08T23:05:03.389-05:00  INFO 12154 --- [reparto-api] [nio-8080-exec-1] co.reparto.api.pedido.PedidoService      : Pedido 12 creado para Ana Gómez
```

Una línea de texto: fecha, nivel, PID, nombre de la aplicación, hilo, clase y el mensaje.

**Ejemplo 2 · El mismo log en JSON (formato ECS)**

Solo cambia `application.yml`: al final, el bloque `logging`.

`src/main/resources/application.yml` <!-- v10 -->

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
        include: health,info,metrics
  info:
    env:
      enabled: true

logging:
  structured:
    format:
      console: ecs
```

```salida
$ ./gradlew bootRun
{"@timestamp":"2026-12-09T04:05:26.168258196Z","log":{"level":"INFO","logger":"co.reparto.api.pedido.PedidoService"},"process":{"pid":13274,"thread":{"name":"http-nio-8080-exec-1"}},"service":{"name":"reparto-api"},"message":"Pedido 13 creado para Ana Gómez","ecs":{"version":"8.11"}}
```

Ahora cada log es un objeto JSON en el formato **ECS** (Elastic Common Schema). Spring Boot trae también `logstash` y `gelf`. El mensaje sigue igual; lo que cambió es la forma.

**Ejemplo 3 · Campos propios con addKeyValue**

Solo cambia el log en `PedidoService.java`: en vez de meter el id dentro del texto, lo manda como campo.

`src/main/java/co/reparto/api/pedido/PedidoService.java` <!-- v3 -->

```java
package co.reparto.api.pedido;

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

```salida
$ ./gradlew bootRun
{"@timestamp":"2026-12-09T04:05:45.039168905Z","log":{"level":"INFO","logger":"co.reparto.api.pedido.PedidoService"},"process":{"pid":14241,"thread":{"name":"http-nio-8080-exec-1"}},"service":{"name":"reparto-api"},"message":"Pedido creado","pedidoId":14,"cliente":"Ana Gómez","ecs":{"version":"8.11"}}
```

`"pedidoId"` y `"cliente"` son campos del JSON. Una herramienta de logs ya puede filtrar por `pedidoId` sin adivinar dónde está el número dentro de la frase.

**Ejemplo 4 · El formato se elige al arrancar**

En tu computador, el texto se lee mejor; en el servidor conviene el JSON. Saca el bloque `logging` de `application.yml` (vuelve el texto) y pide el JSON solo cuando lo necesites, con una variable de entorno.

`src/main/resources/application.yml` <!-- v11 -->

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
        include: health,info,metrics
  info:
    env:
      enabled: true
```

```salida
$ ./gradlew bootRun
2026-12-08T23:06:02.318-05:00  INFO 15340 --- [reparto-api] [nio-8080-exec-1] co.reparto.api.pedido.PedidoService      : Pedido creado
```

```salida
$ LOGGING_STRUCTURED_FORMAT_CONSOLE=ecs ./gradlew bootRun
{"@timestamp":"2026-12-09T04:06:19.993778674Z","log":{"level":"INFO","logger":"co.reparto.api.pedido.PedidoService"},"process":{"pid":16420,"thread":{"name":"http-nio-8080-exec-1"}},"service":{"name":"reparto-api"},"message":"Pedido creado","pedidoId":16,"cliente":"Ana Gómez","ecs":{"version":"8.11"}}
```

Sin la variable, el log es texto y dice solo `Pedido creado`: los campos de `addKeyValue` no salen en el formato de texto, solo en los formatos estructurados. Con `LOGGING_STRUCTURED_FORMAT_CONSOLE=ecs`, el mismo código escribe JSON con `pedidoId` y `cliente`. En el resto del curso los logs se muestran en texto.

#### Comprueba que funciona

1. Agrega el `Logger` a `PedidoService`, reinicia y crea un pedido. Debes ver: en el log, `INFO … co.reparto.api.pedido.PedidoService      : Pedido 12 creado para Ana Gómez` (con tu número).
2. Agrega `logging.structured.format.console: ecs`, reinicia y crea otro pedido. Debes ver: una línea que empieza con `{"@timestamp":` y contiene `"message":"Pedido 13 creado para An…` (con tu número).
3. Cambia el log por `addKeyValue`, quita el bloque `logging` y arranca con `LOGGING_STRUCTURED_FORMAT_CONSOLE=ecs ./gradlew bootRun`. Debes ver: `"message":"Pedido creado"` y un campo `"pedidoId"`.

**Si no ves eso:** el log sigue en texto después del paso 2 → el bloque `logging` quedó dentro de `spring:`; debe ir al nivel raíz del YAML. En Windows la variable de entorno no funciona así → en PowerShell escribe antes `$env:LOGGING_STRUCTURED_FORMAT_CONSOLE="ecs"`.

### Tema 7: El error más común: el endpoint de Actuator no está expuesto · Básico · 10 min

#### Explicación

**Qué es:** el tablero del carro tiene el indicador, pero si está tapado con cinta no lo ves. Un endpoint de Actuator puede existir y estar **activo** (enabled) pero **no expuesto** (exposed) por HTTP; entonces la respuesta es `404 Not Found`, como si no existiera.

**Para qué sirve:** reconocerlo evita buscar el problema donde no está. El endpoint `loggers`, que cambia el nivel de los logs sin reiniciar, es útil para investigar un error de Reparto en producción, pero no sale en la web hasta que lo expones.

**Cómo se hace:** si `/actuator/<algo>` responde `404`, mira `/actuator` (la lista de lo expuesto) y agrega el nombre en `management.endpoints.web.exposure.include`.

#### Ejemplos

```animacion
sb07-error-expuesto
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · /actuator/loggers responde 404**

Con el código del tema 6, pide el nivel de log del paquete `co.reparto.api`:

```salida
$ curl -si localhost:8080/actuator/loggers/co.reparto.api
HTTP/1.1 404 
Content-Disposition: inline;filename=f.txt
Content-Type: application/json
Transfer-Encoding: chunked
Date: Wed, 09 Dec 2026 04:06:39 GMT

{"timestamp":"2026-12-09T04:06:39.712Z","status":404,"error":"Not Found","path":"/actuator/loggers/co.reparto.api"}
```

`404`, el mismo que para una ruta que no existe. Pero `loggers` sí existe: falta exponerlo.

**Ejemplo 2 · Exponerlo y cambiar el nivel en caliente**

Solo cambia una línea de `application.yml`: `loggers` se suma a `include`.

`src/main/resources/application.yml` <!-- v12 -->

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
```

```salida
$ curl -s localhost:8080/actuator/loggers/co.reparto.api
{"effectiveLevel":"INFO"}
$ curl -si -X POST localhost:8080/actuator/loggers/co.reparto.api -H 'Content-Type: application/json' -d '{"configuredLevel":"DEBUG"}'
HTTP/1.1 204 
Date: Wed, 09 Dec 2026 04:06:55 GMT
$ curl -s localhost:8080/actuator/loggers/co.reparto.api
{"configuredLevel":"DEBUG","effectiveLevel":"DEBUG"}
```

Ahora responde. El primer `curl` dice que el nivel efectivo es `INFO`; el `POST` lo cambia a `DEBUG` (respuesta `204`, sin cuerpo) y el último lo confirma, sin reiniciar. En producción, ese poder de cambiar la aplicación por HTTP se protege con Spring Security, como viste en el capítulo 6.

#### Comprueba que funciona

1. Con el código del tema 6, ejecuta `curl -si localhost:8080/actuator/loggers/co.reparto.api`. Debes ver: `HTTP/1.1 404` y `"path":"/actuator/loggers/co.reparto.api"`.
2. Agrega `loggers` a `include`, reinicia y repite. Debes ver: `{"effectiveLevel":"INFO"}`.
3. Manda el `POST` con `{"configuredLevel":"DEBUG"}` y vuelve a consultar. Debes ver: `HTTP/1.1 204` y luego `{"configuredLevel":"DEBUG","effectiveLevel":"DEBUG"}`, sin reiniciar.

**Si no ves eso:** sigue el `404` → escribiste `logger` en singular o lo agregaste en otra lista; debe ir en `management.endpoints.web.exposure.include`. El `POST` responde `415` → falta `-H 'Content-Type: application/json'`.
