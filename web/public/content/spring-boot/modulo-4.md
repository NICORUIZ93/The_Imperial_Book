# Módulo 4: JPA e Hibernate con Spring Data

**Entorno comprobado para esta edición (2026-11-26):** Linux x86_64 (Ubuntu 24.04, 2 núcleos, máquina compartida),
OpenJDK 25.0.5.1, Gradle 9.9.2, Spring Boot 4.2.0, Spring Data JPA 4.2.0, Hibernate ORM 7.4.15.Final, Flyway
12.11.0, Spring Data MongoDB 5.2.0 con el controlador Java 5.13.0, PostgreSQL 17.12 (`postgres:17-alpine`,
contenedor `sb4-pg`, puerto 54141) y MongoDB 8.3.17 (`mongo:8`, contenedor `sb4-mongo`, puerto 54142), Testcontainers
2.0.5. Todo el módulo se ejecutó en una sola pasada con `scripts/ejecutar.sh` en `~/labs/spring/sb4`: bases vacías,
migraciones, cinco programas de demostración, tres arranques que fallan a propósito, 4 pruebas y la API con `curl`.
Límite honesto: los conteos de sentencias SQL vienen de las estadísticas de Hibernate y son exactos; los `id`
dependen de cuántas veces se ejecutó la demostración.

En el Módulo 3 escribiste cada consulta SQL a mano. Aquí le entregas ese trabajo a JPA, Hibernate y Spring Data: tú
describes las entidades y los nombres de los métodos, y ellos generan el SQL. Lo que ganas en velocidad lo puedes
perder en rendimiento si no sabes qué SQL se genera. Por eso este módulo cuenta, en cada ejemplo, cuántas sentencias
viajaron a la base de datos.

El módulo cierra con dos temas de infraestructura de datos: migraciones con Flyway, para que el esquema evolucione
con control, y MongoDB, para el caso en que un modelo de documentos encaja mejor que las tablas.

**Al terminar este módulo podrás:**
- mapear entidades con relaciones `@ManyToOne` y `@OneToMany` y escribir repositorios con consultas derivadas;
- medir el problema N+1 con estadísticas de Hibernate y corregirlo con `JOIN FETCH`, `@EntityGraph` o lotes;
- evitar `LazyInitializationException` devolviendo DTO y paginar con proyecciones;
- versionar el esquema con Flyway y leer sus errores de validación;
- guardar documentos en MongoDB con Spring Data y decidir cuándo conviene un modelo de documentos.

**Esquema del módulo:**
1. Entidades y repositorios derivados.
2. El problema N+1 y su corrección.
3. Más allá del N+1: el límite de LAZY y páginas DTO.
4. Migraciones con Flyway.
5. Spring Data MongoDB: documentos, consultas derivadas y cuándo elegir un modelo de documentos.
6. Proyecto 04: envíos con JPA, migraciones y seguimiento en MongoDB.

**Qué necesitas saber antes:** `@Transactional`, *rollback* y `DataSource` (Módulo 3, Temas 1 y 3); DTOs y paginación
(Módulo 2, Temas 1 y 6); perfiles y configuración (Módulo 1); proxies (Módulo 0, Tema 5); entidades, relaciones,
`EntityManager` y N+1 en JPA puro (Java, Módulo 16, Temas 1, 3 y 5); migraciones y Testcontainers (Java, Módulo 16,
Tema 8). Necesitas Docker.

**Qué no se repite:** las anotaciones JPA en detalle, la herencia y las relaciones muchos a muchos (Java, Módulo 16),
el SQL de JDBC (Módulo 3). Aquí se usa lo que trae Spring Boot y se mide su costo.

**Prepara el proyecto:**

```text
$ cd ~/labs/spring
$ curl -s https://start.spring.io/starter.zip -d type=gradle-project-kotlin -d language=java -d bootVersion=4.2.0 -d javaVersion=25 -d groupId=com.academia -d artifactId=sb4 -d name=sb4 -d packageName=com.academia.envios -d dependencies=web,validation,actuator,data-jpa,postgresql,flyway,data-mongodb,testcontainers -o sb4.zip && unzip -q -o sb4.zip -d sb4 && rm sb4.zip && sed -n '/^dependencies/,/^}/p' sb4/build.gradle.kts
dependencies {
	implementation("org.springframework.boot:spring-boot-starter-actuator")
	implementation("org.springframework.boot:spring-boot-starter-data-jpa")
	implementation("org.springframework.boot:spring-boot-starter-data-mongodb")
	implementation("org.springframework.boot:spring-boot-starter-flyway")
	implementation("org.springframework.boot:spring-boot-starter-validation")
	implementation("org.springframework.boot:spring-boot-starter-webmvc")
	implementation("org.flywaydb:flyway-database-postgresql")
	runtimeOnly("org.postgresql:postgresql")
	testImplementation("org.springframework.boot:spring-boot-starter-actuator-test")
	testImplementation("org.springframework.boot:spring-boot-starter-data-jpa-test")
	testImplementation("org.springframework.boot:spring-boot-starter-data-mongodb-test")
	testImplementation("org.springframework.boot:spring-boot-starter-flyway-test")
	testImplementation("org.springframework.boot:spring-boot-starter-validation-test")
	testImplementation("org.springframework.boot:spring-boot-starter-webmvc-test")
	testImplementation("org.springframework.boot:spring-boot-testcontainers")
	testImplementation("org.testcontainers:testcontainers-junit-jupiter")
	testImplementation("org.testcontainers:testcontainers-mongodb")
	testImplementation("org.testcontainers:testcontainers-postgresql")
	testRuntimeOnly("org.junit.platform:junit-platform-launcher")
}
```

Spring Boot 4 trae un *starter* propio para Flyway, y Initializr agrega el módulo de Flyway para PostgreSQL. El
`build.gradle.kts` final del laboratorio, con las tareas `demo` e `imprimirClasspath`:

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
	implementation("org.springframework.boot:spring-boot-starter-data-jpa")
	implementation("org.springframework.boot:spring-boot-starter-data-mongodb")
	implementation("org.springframework.boot:spring-boot-starter-flyway")
	implementation("org.springframework.boot:spring-boot-starter-validation")
	implementation("org.springframework.boot:spring-boot-starter-webmvc")
	implementation("org.flywaydb:flyway-database-postgresql")
	runtimeOnly("org.postgresql:postgresql")
	testImplementation("org.springframework.boot:spring-boot-starter-actuator-test")
	testImplementation("org.springframework.boot:spring-boot-starter-data-jpa-test")
	testImplementation("org.springframework.boot:spring-boot-starter-data-mongodb-test")
	testImplementation("org.springframework.boot:spring-boot-starter-flyway-test")
	testImplementation("org.springframework.boot:spring-boot-starter-validation-test")
	testImplementation("org.springframework.boot:spring-boot-starter-webmvc-test")
	testImplementation("org.springframework.boot:spring-boot-testcontainers")
	testImplementation("org.testcontainers:testcontainers-junit-jupiter")
	testImplementation("org.testcontainers:testcontainers-mongodb")
	testImplementation("org.testcontainers:testcontainers-postgresql")
	testRuntimeOnly("org.junit.platform:junit-platform-launcher")
}

tasks.withType<Test> {
	useJUnitPlatform()
	testLogging { events("passed", "failed") }
}

tasks.register<JavaExec>("demo") {
	group = "aplicación"
	description = "Ejecuta una clase de demostración: -Pclase=<nombre completo>"
	classpath = sourceSets["main"].runtimeClasspath
	mainClass = providers.gradleProperty("clase")
	args = providers.gradleProperty("argumentos").map { it.split(" ") }.getOrElse(emptyList())
}

// Imprime el classpath de ejecución (para lanzar varios main con «java -cp» sin pasar por Gradle)
tasks.register("imprimirClasspath") {
	val cp = sourceSets["main"].runtimeClasspath
	doLast { println(cp.asPath) }
}

// Hay otras clases @SpringBootApplication (los errores a propósito): se declara cuál arranca el jar
springBoot {
	mainClass = "com.academia.envios.Sb4Application"
}
```

```yaml
spring:
  application:
    name: sb4
  datasource:
    url: ${ENVIOS_DB_URL:jdbc:postgresql://localhost:54141/envios}
    username: ${ENVIOS_DB_USUARIO:envios}
    password: ${ENVIOS_DB_CLAVE:envios-local}
  jpa:
    # Flyway crea el esquema; Hibernate solo comprueba que las entidades coinciden con las tablas
    hibernate:
      ddl-auto: validate
    # sin sesión abierta durante la vista HTTP: la carga perezosa ocurre en el servicio o no ocurre (Tema 3)
    open-in-view: false
    properties:
      hibernate:
        generate_statistics: true
  mongodb:
    uri: ${ENVIOS_MONGO_URI:mongodb://localhost:54142/seguimiento}
server:
  port: 8140
logging:
  level:
    # Statistics de Hibernate: una línea por sesión con el número de sentencias JDBC
    org.hibernate.engine.internal.StatisticalLoggingSessionEventListener: info
```

Antes de los temas, levanta las dos bases de datos que usa el módulo (imágenes oficiales, vacías):

```bash
docker run -d --name sb4-pg -p 54141:5432 -e POSTGRES_DB=envios -e POSTGRES_USER=envios \
  -e POSTGRES_PASSWORD=envios-local postgres:17-alpine
docker run -d --name sb4-mongo -p 54142:27017 mongo:8
docker exec sb4-pg pg_isready -U envios -d envios
docker exec sb4-mongo mongosh --quiet --eval 'db.runCommand({ping: 1})'
```

Compila una sola vez con `./gradlew bootJar` y ejecuta cada demostración con `java -cp` sobre ese mismo build;
así no esperas a Gradle en cada ejemplo. La salida real de comprobar las bases fue:

```text
$ docker run -d --name sb4-pg -p 54141:5432 -e POSTGRES_DB=envios -e POSTGRES_USER=envios -e POSTGRES_PASSWORD=envios-local postgres:17-alpine > /dev/null && docker run -d --name sb4-mongo -p 54142:27017 mongo:8 > /dev/null && sleep 6 && docker exec sb4-pg pg_isready -U envios -d envios && docker exec sb4-mongo mongosh --quiet --eval 'db.runCommand({ping: 1})'
/run/postgresql:5432 - accepting connections
{ ok: 1 }
```

## Aprende construyendo

### Tema 1: Entidades y repositorios derivados · Intermedio · 60 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- mapear una entidad JPA con identidad, enumeraciones y relaciones perezosas;
- escribir consultas derivadas del nombre del método y leer el SQL que generan;
- guardar y modificar entidades dentro de una transacción sin llamar `save` para los cambios;
- leer el error de arranque de una consulta derivada con una propiedad inexistente.

**Conceptos clave:** entidad JPA, contexto de persistencia, repositorio de Spring Data, consulta derivada, comprobación sucia

#### El problema
El DAO del Módulo 3 tiene cinco métodos y cada uno es SQL escrito a mano, con su mapeo de filas. Al agregar la ruta
de reparto y los eventos, el número de consultas se triplica. Muchas son variaciones triviales: por guía, por ciudad
y estado, contar por estado, los tres más pesados de una ruta. ¿Se puede describir la consulta con el nombre del
método y dejar que alguien genere el SQL, sin perder la posibilidad de ver qué SQL se ejecuta?

#### Glosario del tema

**entidad JPA**
- **Definición técnica:** clase anotada con `@Entity` cuyas instancias representan filas; Hibernate la mapea a una tabla, con `@Id` como clave y anotaciones para columnas y relaciones.
- **En palabras sencillas:** la ficha de un envío que Hibernate sabe guardar y leer de la tabla `envio`.
- **Dónde se rompe la comparación:** una ficha de papel no cambia sola; una entidad administrada se guarda automáticamente al confirmar la transacción.
- **Ejemplo:** `Envio` con `@ManyToOne(fetch = FetchType.LAZY) Ruta ruta` y `@Enumerated(EnumType.STRING) EstadoEnvio estado`.
- **Error típico:** usar `@Enumerated` sin `STRING`: se guarda la posición (0, 1, 2) y reordenar el `enum` corrompe los datos.

**contexto de persistencia**
- **Definición técnica:** caché de primer nivel asociada a la transacción, en la que Hibernate guarda una sola instancia por fila leída y registra sus cambios.
- **En palabras sencillas:** la mesa de trabajo donde están las fichas que ya sacaste del archivo.
- **Dónde se rompe la comparación:** la mesa se limpia al terminar la transacción; las fichas que te llevas quedan «desconectadas».
- **Ejemplo:** 40 envíos de 5 rutas cargan solo 5 objetos `Ruta`; el sexto envío de la misma ruta no vuelve a consultarla.
- **Error típico:** esperar que un cambio en una entidad desconectada se guarde solo.

**repositorio de Spring Data**
- **Definición técnica:** interfaz que extiende `JpaRepository<T, ID>`; Spring Data crea al arrancar un proxy que implementa los métodos heredados (`save`, `findAll`, `count`) y los declarados.
- **En palabras sencillas:** un DAO que no tienes que programar.
- **Dónde se rompe la comparación:** detrás sigue habiendo SQL; si el método está mal pensado, el SQL también.
- **Ejemplo:** la clase en ejecución de `EnvioRepository` es `$Proxy139`, un proxy JDK.
- **Error típico:** declarar el repositorio como interfaz anidada en otra clase: por defecto Spring Data no la detecta.

**consulta derivada**
- **Definición técnica:** método cuyo nombre sigue la gramática de Spring Data (`findBy`, `countBy`, `existsBy`, `Top3`, `And`, `OrderBy…Desc`) y que se traduce a una consulta al arrancar.
- **En palabras sencillas:** escribir la pregunta como nombre de método: «busca por ciudad y estado, ordenado por guía».
- **Dónde se rompe la comparación:** los nombres de propiedades se comprueban al arrancar, no al compilar.
- **Ejemplo:** `findTop3ByRuta_CodigoOrderByPesoKgDesc("R-BOG-02")` produce un `left join ruta` con `fetch first ? rows only`.
- **Error típico:** usar el nombre de la columna (`ciudad`) en vez del de la propiedad (`ciudadDestino`).

**comprobación sucia**
- **Definición técnica:** mecanismo (*dirty checking*) por el que Hibernate compara, al hacer *flush*, cada entidad administrada con su estado original y genera `UPDATE` para las que cambiaron.
- **En palabras sencillas:** el archivista revisa al final qué fichas tocaste y actualiza solo esas.
- **Dónde se rompe la comparación:** por defecto actualiza todas las columnas de la fila, no solo la que cambió.
- **Ejemplo:** `envio.despachar()` dentro de `@Transactional` produce `update envio set ciudad_destino=?, ..., estado=? ...`.
- **Error típico:** llamar `save` después de cada cambio «por si acaso»: no hace daño, pero oculta cómo funciona.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo

Imagina un archivista que conoce el archivo de la empresa. Le dices «tráeme los envíos de Cali entregados, ordenados
por guía» y vuelve con las fichas. No necesitas saber en qué cajón están. Eso hace un **repositorio de Spring Data**
con una **consulta derivada**: el nombre del método es la pregunta.

Las fichas que trae son **entidades JPA**. Mientras trabajas con ellas, quedan sobre una mesa, el **contexto de
persistencia**. Si cambias una ficha y terminas la transacción, el archivista nota el cambio y lo guarda: es la
**comprobación sucia**. No tienes que decirle «guarda esto».

Para la API de envíos esto significa que `EnvioRepository` es una interfaz de nueve líneas útiles, sin una sola
consulta SQL escrita para los casos simples.

La condición es que entiendas qué pregunta hiciste. El archivista no adivina: si preguntas por una propiedad que no
existe, se niega a empezar el turno; si preguntas algo ineficiente, lo hace igual. Por eso este tema muestra el SQL
de cada método.

##### 2. Definición formal y vocabulario

JPA (Jakarta Persistence 3.2) es la especificación; Hibernate ORM 7.4 es la implementación que trae
`spring-boot-starter-data-jpa`. Una **entidad JPA** necesita `@Entity`, un `@Id` y un constructor sin argumentos (puede
ser `protected`).

Las relaciones `@ManyToOne` son `EAGER` por defecto según la especificación; aquí se declaran `LAZY` a propósito. Las
`@OneToMany` son `LAZY` por defecto. `mappedBy` indica que la columna de la relación está en la otra tabla.

El **contexto de persistencia** es el `EntityManager` de la transacción. Spring Boot crea un `EntityManagerFactory` y
un `JpaTransactionManager`, de modo que `@Transactional` del Módulo 3 abre también el contexto.

Un **repositorio de Spring Data** extiende `JpaRepository`. Al arrancar, Spring Data analiza cada método: si tiene
`@Query`, usa esa consulta; si no, aplica la gramática de la **consulta derivada**.

La **comprobación sucia** ocurre en el *flush*, antes del `COMMIT`. Por eso `EnvioService.despachar` solo llama a un
método de la entidad.

##### 3. Cómo funciona por dentro, paso a paso

Al arrancar la aplicación:

1. La autoconfiguración crea el `DataSource` (HikariCP) y ejecuta Flyway (Tema 4).
2. Crea el `EntityManagerFactory`. Hibernate lee las entidades, construye su metamodelo y, con `ddl-auto: validate`,
   comprueba que cada columna exista en la base de datos.
3. Spring Data busca interfaces de repositorio en el paquete de la aplicación. Como también hay MongoDB, entra en
   «modo estricto»: cada repositorio va al módulo según la interfaz que extiende.
4. Por cada método derivado, un analizador parte el nombre: `findBy` | `CiudadDestino` | `And` | `Estado` |
   `OrderBy` | `NumeroGuia`. Valida cada propiedad contra el metamodelo y prepara la consulta.
5. Registra un proxy JDK que implementa la interfaz.

```mermaid
flowchart TD
  M["findByCiudadDestinoAndEstadoOrderByNumeroGuia"] --> A["analizador de Spring Data: sujeto y predicados"]
  A --> V{"¿ciudadDestino y estado existen en Envio?"}
  V -->|"no"| E["QueryCreationException: No property found"]
  V -->|"sí"| C["consulta de criterios JPA"]
  C --> H["Hibernate traduce a SQL"]
  H --> S["select ... where ciudad_destino=? and estado=? order by numero_guia"]
  S --> P["filas a entidades en el contexto de persistencia"]
  P --> D["al hacer commit: comprobación sucia y UPDATE de lo que cambió"]
```

En ejecución, una llamada al proxy pasa por el interceptor de transacciones de Spring Data. Los métodos de lectura
de `JpaRepository` llevan `@Transactional(readOnly = true)`; los de escritura, `@Transactional`. Por eso el `save` de la
demostración funciona aun dentro de un `TransactionTemplate` propio: se une a la transacción existente.

##### 4. Reglas, variantes y casos límite

Una propiedad inexistente detiene el arranque: `Cannot create query for method [EnvioMalRepository.findByCiudad(...)];
No property 'ciudad' found for type 'Envio'`. Es mejor que fallar con el primer cliente, pero no lo detecta el
compilador.

Para propiedades de relaciones se usa el guion bajo como separador explícito: `Ruta_Codigo`. Spring Data genera un
`left join ruta` y filtra por `r1_0.codigo`.

`existsBy` no cuenta filas: genera `select e1_0.id ... fetch first ? rows only` y responde si hubo alguna. `countBy`
genera `select count(e1_0.id) ... where ...`.

Por defecto, Hibernate genera `UPDATE` con todas las columnas. Con `@DynamicUpdate` en la entidad solo incluye las
cambiadas; es útil en tablas anchas.

Los nombres largos son una señal. Si un método derivado no cabe en una línea, escribe `@Query` con JPQL (Tema 2) o
una proyección (Tema 3).

`@GeneratedValue(strategy = IDENTITY)` delega el `id` a la columna `BIGSERIAL`. El precio es que Hibernate tiene que
ejecutar el `INSERT` en el acto para conocer el `id`, sin agruparlo en lotes.

##### 5. Relación con lo que ya sabes y lo que viene

En Java, Módulo 16, Temas 1 y 3 mapeaste entidades y usaste el `EntityManager` sin Spring. Aquí Spring Boot crea ese
`EntityManagerFactory` y Spring Data escribe los DAO. El repositorio es un proxy, como los del Módulo 0, Tema 5.

El `@Transactional` del Módulo 3 sigue siendo el que delimita el trabajo; ahora además define la vida del contexto de
persistencia. Los DTOs del Módulo 2 siguen siendo la cara pública: las entidades no salen de la capa de servicio.

El Tema 2 mide qué pasa al recorrer `envio.getRuta()` en un bucle. El Tema 3 explica por qué `getEventos()` falla
fuera de la transacción. El Tema 4 crea el esquema que `ddl-auto: validate` comprueba.

#### Problema resuelto 1.1
Mapea `Ruta`, `Envio` y `EventoEnvio`, escribe el repositorio con cinco consultas derivadas, guarda un envío nuevo y
despáchalo sin llamar `save`. Muestra el SQL generado.

**Razonamiento:**
1. Las tablas las crea Flyway (Tema 4); las entidades solo las describen.
2. Las dos relaciones hacia el «uno» son `LAZY` para no cargar la ruta y el envío si nadie los usa.
3. Las consultas derivadas cubren igualdad, conjunción, orden, límite, existencia y conteo.
4. `despachar` es un método de la entidad: la regla del negocio vive con el dato.
5. El nivel `debug` de `org.hibernate.SQL` muestra cada sentencia.

```java
package com.academia.envios.dominio;

import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;

// Ruta de reparto: una ruta lleva muchos envíos
@Entity
public class Ruta {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String codigo;
    private String ciudad;
    private String repartidor;

    @OneToMany(mappedBy = "ruta") // LAZY por defecto en @OneToMany
    private List<Envio> envios = new ArrayList<>();

    protected Ruta() { // JPA necesita un constructor sin argumentos
    }

    public Long getId() { return id; }
    public String getCodigo() { return codigo; }
    public String getCiudad() { return ciudad; }
    public String getRepartidor() { return repartidor; }
    public List<Envio> getEnvios() { return envios; }
}
```

```java
package com.academia.envios.dominio;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;

// Entidad JPA: una fila de envio, con su ruta (muchos a uno) y sus eventos (uno a muchos)
@Entity
public class Envio {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY) // la base de datos asigna el id (BIGSERIAL)
    private Long id;

    @Column(name = "numero_guia", nullable = false, unique = true, length = 10)
    private String numeroGuia;

    private String ciudadDestino;   // columna ciudad_destino por la estrategia de nombres de Spring
    private BigDecimal pesoKg;

    @Enumerated(EnumType.STRING)    // guarda «EN_RUTA», no el número de posición
    private EstadoEnvio estado;

    private OffsetDateTime creadoEn;

    @ManyToOne(fetch = FetchType.LAZY) // por defecto sería EAGER: se cambia a propósito
    private Ruta ruta;

    @OneToMany(mappedBy = "envio")
    @OrderBy("ocurridoEn")
    private List<EventoEnvio> eventos = new ArrayList<>();

    protected Envio() {
    }

    public Envio(String numeroGuia, String ciudadDestino, BigDecimal pesoKg, Ruta ruta) {
        this.numeroGuia = numeroGuia;
        this.ciudadDestino = ciudadDestino;
        this.pesoKg = pesoKg;
        this.ruta = ruta;
        this.estado = EstadoEnvio.CREADO;
        this.creadoEn = OffsetDateTime.now();
    }

    public void despachar() {
        if (estado != EstadoEnvio.CREADO) {
            throw new IllegalStateException(numeroGuia + " no se puede despachar desde " + estado);
        }
        estado = EstadoEnvio.EN_RUTA;
    }

    public Long getId() { return id; }
    public String getNumeroGuia() { return numeroGuia; }
    public String getCiudadDestino() { return ciudadDestino; }
    public BigDecimal getPesoKg() { return pesoKg; }
    public EstadoEnvio getEstado() { return estado; }
    public OffsetDateTime getCreadoEn() { return creadoEn; }
    public Ruta getRuta() { return ruta; }
    public List<EventoEnvio> getEventos() { return eventos; }
}
```

```java
package com.academia.envios.dominio;

import java.time.OffsetDateTime;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;

@Entity
public class EventoEnvio {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    private Envio envio;

    private String tipo;
    private OffsetDateTime ocurridoEn;

    protected EventoEnvio() {
    }

    public String getTipo() { return tipo; }
    public OffsetDateTime getOcurridoEn() { return ocurridoEn; }
}
```

```java
package com.academia.envios.repositorio;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.academia.envios.dominio.EstadoEnvio;
import com.academia.envios.dominio.Envio;

// Spring Data genera la implementación al arrancar, a partir del NOMBRE de cada método
public interface EnvioRepository extends JpaRepository<Envio, Long> {

    Optional<Envio> findByNumeroGuia(String numeroGuia);

    List<Envio> findByCiudadDestinoAndEstadoOrderByNumeroGuia(String ciudad, EstadoEnvio estado);

    long countByEstado(EstadoEnvio estado);

    boolean existsByNumeroGuia(String numeroGuia);

    List<Envio> findTop3ByRuta_CodigoOrderByPesoKgDesc(String codigoRuta);

    List<Envio> findByPesoKgGreaterThanEqual(BigDecimal minimo);

    // Tema 2: JOIN FETCH trae la ruta en la misma consulta
    @Query("select e from Envio e join fetch e.ruta where e.ciudadDestino = :ciudad order by e.numeroGuia")
    List<Envio> conRutaPorCiudad(String ciudad);

    // Tema 2: lo mismo, declarado con un grafo de entidad
    @EntityGraph(attributePaths = "ruta")
    List<Envio> findByEstadoOrderByNumeroGuia(EstadoEnvio estado);

    // Tema 3: paginar una colección con JOIN FETCH (lo que NO se debe hacer)
    @Query(value = "select e from Envio e join fetch e.eventos order by e.numeroGuia",
           countQuery = "select count(e) from Envio e")
    Page<Envio> paginaConEventos(Pageable pagina);

    // Tema 3: página de DTO; la consulta de conteo la deriva Spring Data
    @Query("""
            select new com.academia.envios.repositorio.EnvioResumen(
                e.numeroGuia, e.ciudadDestino, e.pesoKg, e.estado, r.codigo, r.repartidor)
            from Envio e join e.ruta r
            where e.ciudadDestino = :ciudad""")
    Page<EnvioResumen> resumenPorCiudad(String ciudad, Pageable pagina);
}
```

```java
package com.academia.envios.servicio;

import java.time.OffsetDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.academia.envios.dominio.Envio;
import com.academia.envios.repositorio.EnvioRepository;

@Service
public class EnvioService {

    public record EventoDto(String tipo, OffsetDateTime ocurridoEn) { }

    public record DetalleEnvio(String numeroGuia, String estado, String codigoRuta, List<EventoDto> eventos) { }

    private final EnvioRepository envios;

    public EnvioService(EnvioRepository envios) {
        this.envios = envios;
    }

    // Devuelve la ENTIDAD: sus relaciones LAZY no se pueden recorrer fuera de esta transacción
    @Transactional(readOnly = true)
    public Envio entidad(String numeroGuia) {
        return envios.findByNumeroGuia(numeroGuia).orElseThrow();
    }

    // Devuelve un DTO armado DENTRO de la transacción: no queda nada perezoso por cargar
    @Transactional(readOnly = true)
    public DetalleEnvio detalle(String numeroGuia) {
        Envio e = envios.findByNumeroGuia(numeroGuia).orElseThrow();
        return new DetalleEnvio(e.getNumeroGuia(), e.getEstado().name(), e.getRuta().getCodigo(),
                e.getEventos().stream().map(v -> new EventoDto(v.getTipo(), v.getOcurridoEn())).toList());
    }

    // Cambio de estado: la entidad está «administrada»; no hace falta llamar a save()
    @Transactional
    public Envio despachar(String numeroGuia) {
        Envio e = envios.findByNumeroGuia(numeroGuia).orElseThrow();
        e.despachar();
        return e;
    }
}
```

```java
package com.academia.demos;

import java.util.ArrayList;
import java.util.List;

import org.hibernate.SessionFactory;
import org.hibernate.stat.Statistics;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.WebApplicationType;
import org.springframework.context.ConfigurableApplicationContext;

import com.academia.envios.Sb4Application;

import jakarta.persistence.EntityManagerFactory;

// Arranque sin servidor web y contador de sentencias SQL de Hibernate
final class Arranque {

    private Arranque() {
    }

    static ConfigurableApplicationContext contexto(String... extra) {
        var app = new SpringApplication(Sb4Application.class);
        app.setWebApplicationType(WebApplicationType.NONE);
        var args = new ArrayList<>(List.of("--spring.main.banner-mode=off", "--logging.level.root=warn"));
        args.addAll(List.of(extra));
        return app.run(args.toArray(String[]::new));
    }

    static Statistics estadisticas(ConfigurableApplicationContext ctx) {
        return ctx.getBean(EntityManagerFactory.class).unwrap(SessionFactory.class).getStatistics();
    }
}
```

```java
package com.academia.demos;

import java.math.BigDecimal;

import org.springframework.transaction.support.TransactionTemplate;

import com.academia.envios.dominio.EstadoEnvio;
import com.academia.envios.dominio.Envio;
import com.academia.envios.repositorio.EnvioRepository;
import com.academia.envios.repositorio.RutaRepository;
import com.academia.envios.servicio.EnvioService;

// Tema 1: consultas derivadas del nombre del método, guardar y cambiar estado sin save()
public class RepositoriosDemo {

    public static void main(String[] args) {
        try (var ctx = Arranque.contexto(args)) {
            var envios = ctx.getBean(EnvioRepository.class);
            var tx = ctx.getBean(TransactionTemplate.class);
            // la demostración se puede repetir: borra la guía que crea más abajo
            tx.executeWithoutResult(s -> envios.findByNumeroGuia("EN-4600").ifPresent(envios::delete));
            System.out.println("clase del repositorio: " + envios.getClass().getSimpleName());
            System.out.println("total: " + envios.count() + " | EN_RUTA: " + envios.countByEstado(EstadoEnvio.EN_RUTA));
            System.out.println("Cali y ENTREGADO: " + envios.findByCiudadDestinoAndEstadoOrderByNumeroGuia("Cali",
                    EstadoEnvio.ENTREGADO).stream().map(Envio::getNumeroGuia).toList());
            System.out.println("3 más pesados de R-BOG-02: " + envios.findTop3ByRuta_CodigoOrderByPesoKgDesc("R-BOG-02")
                    .stream().map(e -> e.getNumeroGuia() + "=" + e.getPesoKg()).toList());
            System.out.println("existe EN-4501: " + envios.existsByNumeroGuia("EN-4501")
                    + " | EN-9999: " + envios.findByNumeroGuia("EN-9999"));

            var rutas = ctx.getBean(RutaRepository.class);
            Envio nuevo = tx.execute(s -> envios.save(new Envio("EN-4600", "Cali", new BigDecimal("2.30"),
                    rutas.findByCodigo("R-CAL-01").orElseThrow())));
            System.out.println("guardado: id=" + nuevo.getId() + " " + nuevo.getNumeroGuia() + " " + nuevo.getEstado());
            var despachado = ctx.getBean(EnvioService.class).despachar("EN-4600");
            System.out.println("despachado: " + despachado.getEstado() + " | en la base: "
                    + envios.findByNumeroGuia("EN-4600").orElseThrow().getEstado());
        }
    }
}
```

```text
$ java -cp $(cat build/cp.txt) com.academia.demos.RepositoriosDemo
clase del repositorio: $Proxy139
total: 40 | EN_RUTA: 10
Cali y ENTREGADO: [EN-4526, EN-4530]
3 más pesados de R-BOG-02: [EN-4513=7.10, EN-4512=6.00, EN-4511=4.90]
existe EN-4501: true | EN-9999: Optional.empty
guardado: id=42 EN-4600 CREADO
despachado: EN_RUTA | en la base: EN_RUTA
```

El SQL de la misma ejecución:

```text
$ java -cp $(cat build/cp.txt) com.academia.demos.RepositoriosDemo --logging.level.org.hibernate.SQL=debug 2>&1 | grep -A3 -E 'org.hibernate.SQL' | grep -v -E '^--$' | sed -E 's/^.*org.hibernate.SQL +: //' | sed -n '1,40p'
select e1_0.id,e1_0.ciudad_destino,e1_0.creado_en,e1_0.estado,e1_0.numero_guia,e1_0.peso_kg,e1_0.ruta_id from envio e1_0 where e1_0.numero_guia=?
delete from envio where id=?
clase del repositorio: $Proxy139
select count(*) from envio e1_0
select count(e1_0.id) from envio e1_0 where e1_0.estado=?
total: 40 | EN_RUTA: 10
select e1_0.id,e1_0.ciudad_destino,e1_0.creado_en,e1_0.estado,e1_0.numero_guia,e1_0.peso_kg,e1_0.ruta_id from envio e1_0 where e1_0.ciudad_destino=? and e1_0.estado=? order by e1_0.numero_guia
Cali y ENTREGADO: [EN-4526, EN-4530]
select e1_0.id,e1_0.ciudad_destino,e1_0.creado_en,e1_0.estado,e1_0.numero_guia,e1_0.peso_kg,e1_0.ruta_id from envio e1_0 left join ruta r1_0 on r1_0.id=e1_0.ruta_id where r1_0.codigo=? order by e1_0.peso_kg desc fetch first ? rows only
3 más pesados de R-BOG-02: [EN-4513=7.10, EN-4512=6.00, EN-4511=4.90]
select e1_0.id from envio e1_0 where e1_0.numero_guia=? fetch first ? rows only
select e1_0.id,e1_0.ciudad_destino,e1_0.creado_en,e1_0.estado,e1_0.numero_guia,e1_0.peso_kg,e1_0.ruta_id from envio e1_0 where e1_0.numero_guia=?
existe EN-4501: true | EN-9999: Optional.empty
select r1_0.id,r1_0.ciudad,r1_0.codigo,r1_0.repartidor from ruta r1_0 where r1_0.codigo=?
insert into envio (ciudad_destino,creado_en,estado,numero_guia,peso_kg,ruta_id) values (?,?,?,?,?,?)
guardado: id=43 EN-4600 CREADO
select e1_0.id,e1_0.ciudad_destino,e1_0.creado_en,e1_0.estado,e1_0.numero_guia,e1_0.peso_kg,e1_0.ruta_id from envio e1_0 where e1_0.numero_guia=?
update envio set ciudad_destino=?,creado_en=?,estado=?,numero_guia=?,peso_kg=?,ruta_id=? where id=?
select e1_0.id,e1_0.ciudad_destino,e1_0.creado_en,e1_0.estado,e1_0.numero_guia,e1_0.peso_kg,e1_0.ruta_id from envio e1_0 where e1_0.numero_guia=?
despachado: EN_RUTA | en la base: EN_RUTA
```

**Explicación por partes.**
- **Proxy:** el repositorio es `$Proxy139`, un proxy JDK que implementa la interfaz.
- **Conteos y filtros:** 40 envíos, 10 en ruta; Cali entregados: `EN-4526` y `EN-4530`.
- **`Top3` con relación:** `left join ruta ... order by e1_0.peso_kg desc fetch first ? rows only`.
- **`existsBy`:** selecciona solo el `id` con límite; no cuenta.
- **Guardar:** un `select` de la ruta por código y un `insert`; el `id` lo asignó PostgreSQL.
- **Despachar:** un `select` por guía y un `update` con todas las columnas, sin ninguna llamada a `save`. Las dos
  primeras sentencias son la limpieza que permite repetir la demostración.

> **Error común.** Nombrar una consulta derivada con el nombre de la columna. Con `findByCiudad` (archivo
> `errores/repositorio/EnvioMalRepository.java`), la aplicación no arranca:

```text
$ java -cp $(cat build/cp.txt) com.academia.errores.repositorio.RepositorioMalApp --spring.main.web-application-type=none --spring.main.banner-mode=off 2>&1 | grep -o -m1 'Cannot create query for method .*' | cut -c1-300
Cannot create query for method [EnvioMalRepository.findByCiudad(java.lang.String)]; No property 'ciudad' found for type 'Envio'
```

> **Error común.** Declarar el repositorio como interfaz anidada dentro de otra clase. La primera versión de ese
> error se escribió así, y la aplicación arrancó sin quejarse: Spring Data no busca repositorios anidados salvo que
> lo pidas con `considerNestedRepositories = true`. Declara cada repositorio en su propio archivo.

> **Buena práctica.** Declara `LAZY` todas las relaciones `@ManyToOne` y `@OneToOne`. El valor por defecto de JPA es
> `EAGER`, y una relación ansiosa se carga aunque nadie la use, en cada consulta.

> **Prevenir errores.** Activa `ddl-auto: validate` y deja que Flyway cree el esquema. Una entidad que no coincide
> con la tabla falla al arrancar, no con una consulta en producción (Tema 4).

#### Checkpoint 1.1
¿Por qué `envio.despachar()` dentro de `EnvioService.despachar` produce un `UPDATE` aunque nadie llamó `save`, y qué
pasaría si llamaras `despachar()` sobre la entidad que devuelve `EnvioService.entidad(...)`?

Respuesta: dentro de la transacción la entidad está administrada; al confirmar, la comprobación sucia detecta el
cambio y genera el `UPDATE`. La entidad que devuelve `entidad(...)` ya está desconectada: el cambio quedaría solo en
memoria y no se guardaría.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Entidades
Escribe `EstadoEnvio`, `Ruta`, `Envio` y `EventoEnvio`. Compila con `./gradlew -q classes`.

#### Paso 2 · Repositorios
Escribe `EnvioRepository` (solo las consultas derivadas por ahora) y `RutaRepository`.

#### Paso 3 · La demostración
Con los contenedores en marcha, ejecuta `java -cp $(cat build/cp.txt) com.academia.demos.RepositoriosDemo`. Repite con
`--logging.level.org.hibernate.SQL=debug` y relaciona cada línea de la salida con su SQL.

#### Paso 4 · Rompe un nombre
Ejecuta `RepositorioMalApp` y lee el error. Corrígelo a `findByCiudadDestino` y vuelve a arrancar.

#### Resumen
- Una **entidad JPA** describe una tabla; las relaciones hacia «uno» se declaran `LAZY`.
- El **contexto de persistencia** guarda una instancia por fila dentro de la transacción.
- Un **repositorio de Spring Data** es un proxy que implementa `JpaRepository` y tus métodos.
- Una **consulta derivada** se valida al arrancar; una propiedad inexistente impide arrancar.
- La **comprobación sucia** genera el `UPDATE` al confirmar, sin llamar `save`.
- El SQL generado se ve con `logging.level.org.hibernate.SQL=debug`.

#### Ejercicio verificable 1
¿Qué SQL genera `existsByNumeroGuia("EN-4501")`?

Respuesta esperada: `select e1_0.id from envio e1_0 where e1_0.numero_guia=? fetch first ? rows only`.

#### Ejercicio verificable 2
¿Cuántos envíos `EN_RUTA` hay en los datos iniciales y qué método los cuenta?

Respuesta esperada: 10, con `countByEstado(EstadoEnvio.EN_RUTA)`, que genera `select count(e1_0.id) from envio e1_0
where e1_0.estado=?`.

#### Ejercicio verificable 3
¿Qué guías devuelve `findTop3ByRuta_CodigoOrderByPesoKgDesc("R-BOG-02")` y con qué pesos?

Respuesta esperada: `EN-4513=7.10`, `EN-4512=6.00` y `EN-4511=4.90`.

#### En el trabajo
En la mayoría de servicios Spring con base de datos relacional, los repositorios de Spring Data cubren el CRUD y las
búsquedas simples. Los equipos activan el registro de SQL en desarrollo y en las pruebas, y revisan en las
solicitudes de cambio cada método derivado nuevo: un nombre inocente puede generar un `join` o un escaneo completo.

</details>

### Tema 2: El problema N+1 y su corrección · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- reconocer el patrón N+1 y medirlo con las estadísticas de Hibernate;
- explicar por qué N fue 5 y no 40 en el ejemplo, gracias al contexto de persistencia;
- corregir el patrón con `JOIN FETCH`, con `@EntityGraph` y con carga por lotes;
- elegir la corrección según el caso de uso.

**Conceptos clave:** problema N+1, proxy perezoso, JOIN FETCH, grafo de entidad, carga por lotes

#### El problema
El reporte diario lista los 40 envíos con el nombre de su repartidor. En desarrollo tarda un instante. En producción,
con 40 000 envíos y la base de datos en otra zona de la nube, tarda minutos. El código es un bucle de tres líneas que
no tiene ninguna consulta escrita. ¿Cuántas sentencias SQL ejecuta ese bucle, de dónde salen y cómo se reducen a una?

#### Glosario del tema

**problema N+1**
- **Definición técnica:** patrón de acceso en el que una consulta trae N filas y luego se ejecuta una consulta adicional por cada fila (o por cada entidad relacionada distinta) al recorrer una relación perezosa.
- **En palabras sencillas:** ir al archivo una vez por la lista y luego una vez más por cada ficha.
- **Dónde se rompe la comparación:** si varias fichas apuntan al mismo cajón, el archivista ya lo tiene en la mesa y no vuelve; N es el número de relacionados distintos.
- **Ejemplo:** 40 envíos de 5 rutas: 1 consulta de envíos + 5 de rutas = 6 sentencias.
- **Error típico:** medir con 10 filas en desarrollo y concluir que «no hay problema».

**proxy perezoso**
- **Definición técnica:** objeto que Hibernate pone en lugar de una entidad relacionada `LAZY`; solo conoce el `id` y ejecuta la consulta al acceder a cualquier otro atributo.
- **En palabras sencillas:** una tarjeta con el número de cajón, que se convierte en la ficha real cuando la lees.
- **Dónde se rompe la comparación:** leer el `id` no dispara la consulta; leer el repartidor sí.
- **Ejemplo:** `e.getRuta().getRepartidor()` en el bucle dispara una consulta por ruta no cargada.
- **Error típico:** comparar el proxy con `getClass()`: es una subclase generada, no `Ruta`.

**JOIN FETCH**
- **Definición técnica:** cláusula de JPQL que une la relación en la misma consulta y llena el atributo, de modo que no queda un proxy por cargar.
- **En palabras sencillas:** pedir la ficha y su cajón en un solo viaje.
- **Dónde se rompe la comparación:** se escribe a mano en cada consulta que la necesite.
- **Ejemplo:** `select e from Envio e join fetch e.ruta where e.ciudadDestino = :ciudad`.
- **Error típico:** hacer `JOIN FETCH` de dos colecciones a la vez: el producto cartesiano multiplica filas.

**grafo de entidad**
- **Definición técnica:** declaración (`@EntityGraph(attributePaths = "ruta")`) de qué atributos cargar junto con la entidad raíz; Spring Data lo aplica a la consulta del método.
- **En palabras sencillas:** una lista adjunta al pedido: «y tráeme también la ruta».
- **Dónde se rompe la comparación:** sirve con métodos derivados, sin escribir JPQL.
- **Ejemplo:** `@EntityGraph(attributePaths = "ruta") List<Envio> findByEstadoOrderByNumeroGuia(...)`.
- **Error típico:** ponerlo en un método genérico como `findAll` y cargar relaciones en todas partes.

**carga por lotes**
- **Definición técnica:** opción de Hibernate (`hibernate.default_batch_fetch_size`) que, al inicializar un proxy, carga también los demás proxies pendientes del mismo tipo con un `where id in (...)`.
- **En palabras sencillas:** cuando el archivista va por un cajón, se trae de una vez los otros cajones que también le van a pedir.
- **Dónde se rompe la comparación:** no elimina el viaje extra: lo reduce a uno por lote.
- **Ejemplo:** con tamaño 16, el caso A pasa de 6 a 2 sentencias.
- **Error típico:** usarla como excusa para no pensar el acceso a datos en los casos críticos.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo

Imagina que le pides al archivista la lista de envíos del día. Te la trae en un viaje. Luego, para cada envío, le
preguntas quién es el repartidor de su ruta. Si cada pregunta es un viaje al archivo, haces uno por la lista y N más:
ese es el **problema N+1**.

El origen es la carga perezosa. Para no traer de más, Hibernate pone en cada envío un **proxy perezoso** de la ruta:
una tarjeta con el número. Cuando lees el repartidor, la tarjeta va al archivo.

Hay un detalle que suaviza el golpe. Si dos envíos son de la misma ruta, el segundo encuentra la ruta ya sobre la
mesa. En el ejemplo, 40 envíos de 5 rutas no hacen 41 viajes, sino 6.

Las correcciones son tres. **JOIN FETCH** pide ficha y cajón en el mismo viaje. Un **grafo de entidad** lo declara
sin escribir la consulta. La **carga por lotes** agrupa los viajes pendientes en uno.

##### 2. Definición formal y vocabulario

El **problema N+1** aparece con relaciones `LAZY` (las del Tema 1) recorridas en un bucle. También aparece con
`EAGER`: Hibernate carga la relación con consultas aparte, aunque nadie la use.

El **proxy perezoso** de una `@ManyToOne` es una subclase de `Ruta` generada por Hibernate. Al llamar a un *getter*
distinto del `id`, el proxy pide la fila al contexto de persistencia y, si no está, a la base de datos.

**JOIN FETCH** es JPQL estándar. En el repositorio se escribe con `@Query`. Para relaciones a uno no cambia el número
de filas; para colecciones sí.

El **grafo de entidad** viene de JPA 2.1 (`@NamedEntityGraph`); Spring Data permite declararlo en el método con
`@EntityGraph(attributePaths = ...)`. Hibernate lo convierte en un `join` en la misma sentencia.

La **carga por lotes** se configura globalmente con `spring.jpa.properties.hibernate.default_batch_fetch_size` o por
relación con `@BatchSize`.

Para medir, `hibernate.generate_statistics=true` activa `Statistics`; `getPrepareStatementCount()` cuenta las
sentencias preparadas desde el último `clear()`.

##### 3. Cómo funciona por dentro, paso a paso

Caso A: `envios.findAll().forEach(e -> e.getRuta().getRepartidor())` dentro de una transacción.

1. `findAll` ejecuta `select ... from envio`. Por cada fila, Hibernate crea un `Envio` y, para `ruta_id`, un proxy de
   `Ruta` con ese `id`. Si ya existe un proxy para ese `id`, reutiliza el mismo.
2. El bucle llama `getRepartidor()` en el proxy de la ruta 1. El proxy no está inicializado: Hibernate ejecuta
   `select ... from ruta where id=?`.
3. La ruta 1 queda en el contexto. Los otros siete envíos de la ruta 1 tienen el **mismo** proxy, ya inicializado.
4. Al llegar a la ruta 2, otra consulta. Así hasta la ruta 5: 1 + 5 = 6 sentencias.

```mermaid
flowchart TD
  F["findAll: 1 select de envio, 40 filas"] --> P["40 envíos con proxies de 5 rutas distintas"]
  P --> B{"bucle: getRuta().getRepartidor()"}
  B -->|"proxy sin cargar"| Q["select de ruta por id: 1 por ruta distinta"]
  B -->|"proxy ya cargado"| C["sin SQL: está en el contexto"]
  Q --> T["total 1 + 5 = 6"]
  J["JOIN FETCH o @EntityGraph"] --> U["1 select con join: ruta ya cargada"]
  L["default_batch_fetch_size=16"] --> M["1 select de envio + 1 select de ruta where id in lote"]
```

Con **carga por lotes**, el paso 2 cambia. Al inicializar el primer proxy, Hibernate busca otros proxies de `Ruta`
pendientes en el contexto y los carga juntos: `where id in (?, ?, ?, ?, ?)`. Total: 2 sentencias.

Con `JOIN FETCH` o `@EntityGraph`, el paso 1 ya trae las columnas de `ruta` en la misma fila. No se crean proxies sin
cargar, y el bucle no ejecuta SQL.

##### 4. Reglas, variantes y casos límite

N es el número de entidades relacionadas **distintas**, no de filas. Con 40 000 envíos de 2 000 rutas, serían 2 001
sentencias. Con 40 000 envíos de 40 000 destinatarios distintos, 40 001.

El caso B es la otra dirección: 5 rutas y `getEnvios().size()` por ruta. Cada colección `@OneToMany` es perezosa y se
carga con su propia consulta: 1 + 5. La carga por lotes también se aplica a colecciones (2 sentencias en el ejemplo).

`JOIN FETCH` sobre una colección multiplica filas: una ruta con 8 envíos sale 8 veces del SQL, y Hibernate deduplica
en memoria. Con paginación esto se complica (Tema 3).

El caso E muestra un error frecuente: traer todo con `findAll` y filtrar en Java. Para 10 envíos `CREADO` se pagaron
6 sentencias y se transfirieron 40 filas. El caso D, con el filtro en la consulta y `@EntityGraph`, pagó 1.

Las estadísticas tienen costo y se activan en desarrollo y pruebas. En producción se observa el mismo dato con las
métricas de la aplicación o con el registro de consultas lentas de PostgreSQL.

##### 5. Relación con lo que ya sabes y lo que viene

En Java, Módulo 16, Tema 5 viste N+1 con `EntityManager`. Aquí Spring Data agrega dos herramientas: `@EntityGraph`
en el método y `@Query` con `JOIN FETCH`. El contexto de persistencia del Tema 1 explica por qué N es el número de
rutas distintas.

En el Módulo 3, Tema 1 el pool limitaba la concurrencia. El N+1 multiplica el uso de cada conexión: 6 viajes en vez
de 1 por petición.

El Tema 3 muestra la otra cara de la carga perezosa: qué pasa cuando el bucle corre **fuera** de la transacción. Y
por qué, para listados, una proyección DTO evita el problema de raíz.

#### Problema resuelto 2.1
Mide cinco formas de recorrer envíos y rutas, cuenta las sentencias con las estadísticas de Hibernate, y compara con
la carga por lotes activada.

**Razonamiento:**
1. `Statistics.clear()` antes de cada caso y `getPrepareStatementCount()` después.
2. Cada caso corre dentro de un `TransactionTemplate`, para que la carga perezosa sea posible.
3. Los casos A y B muestran N+1 en las dos direcciones; C y D, las correcciones; E, el filtro en Java.
4. La misma demostración con `default_batch_fetch_size=16` cuantifica la tercera corrección.

```java
package com.academia.demos;

import org.hibernate.stat.Statistics;
import org.springframework.transaction.support.TransactionTemplate;

import com.academia.envios.dominio.EstadoEnvio;
import com.academia.envios.dominio.Envio;
import com.academia.envios.repositorio.EnvioRepository;
import com.academia.envios.repositorio.RutaRepository;

// Tema 2: cuántas sentencias SQL cuesta recorrer relaciones LAZY, y cómo bajarlas
public class NMasUnoDemo {

    static Statistics est;

    public static void main(String[] args) {
        try (var ctx = Arranque.contexto(args)) {
            est = Arranque.estadisticas(ctx);
            var envios = ctx.getBean(EnvioRepository.class);
            var rutas = ctx.getBean(RutaRepository.class);
            var tx = ctx.getBean(TransactionTemplate.class);

            medir("A. 40 envíos y el repartidor de cada uno", () -> tx.executeWithoutResult(s ->
                    envios.findAll().forEach(e -> e.getRuta().getRepartidor())));
            medir("B. 5 rutas y cuántos envíos tiene cada una", () -> tx.executeWithoutResult(s ->
                    rutas.findAll().forEach(r -> r.getEnvios().size())));
            medir("C. JOIN FETCH (Bogotá, 16 envíos)", () -> tx.executeWithoutResult(s ->
                    envios.conRutaPorCiudad("Bogotá").forEach(e -> e.getRuta().getRepartidor())));
            medir("D. @EntityGraph (CREADO, 10 envíos)", () -> tx.executeWithoutResult(s ->
                    envios.findByEstadoOrderByNumeroGuia(EstadoEnvio.CREADO).forEach(e -> e.getRuta().getRepartidor())));
            medir("E. sin JOIN FETCH (CREADO, 10 envíos)", () -> tx.executeWithoutResult(s ->
                    envios.findAll().stream().filter(e -> e.getEstado() == EstadoEnvio.CREADO)
                            .forEach(e -> e.getRuta().getRepartidor())));
        }
    }

    static void medir(String caso, Runnable trabajo) {
        est.clear();
        trabajo.run();
        System.out.printf("%-46s -> %2d sentencias SQL%n", caso, est.getPrepareStatementCount());
    }
}
```

```text
$ java -cp $(cat build/cp.txt) com.academia.demos.NMasUnoDemo
A. 40 envíos y el repartidor de cada uno       ->  6 sentencias SQL
B. 5 rutas y cuántos envíos tiene cada una     ->  6 sentencias SQL
C. JOIN FETCH (Bogotá, 16 envíos)              ->  1 sentencias SQL
D. @EntityGraph (CREADO, 10 envíos)            ->  1 sentencias SQL
E. sin JOIN FETCH (CREADO, 10 envíos)          ->  6 sentencias SQL
```

Con `--spring.jpa.properties.hibernate.default_batch_fetch_size=16`:

```text
$ java -cp $(cat build/cp.txt) com.academia.demos.NMasUnoDemo --spring.jpa.properties.hibernate.default_batch_fetch_size=16
A. 40 envíos y el repartidor de cada uno       ->  2 sentencias SQL
B. 5 rutas y cuántos envíos tiene cada una     ->  2 sentencias SQL
C. JOIN FETCH (Bogotá, 16 envíos)              ->  1 sentencias SQL
D. @EntityGraph (CREADO, 10 envíos)            ->  1 sentencias SQL
E. sin JOIN FETCH (CREADO, 10 envíos)          ->  2 sentencias SQL
```

**Explicación por partes.**
- **A:** 6 sentencias para 40 envíos: 1 de envíos + 5 rutas distintas.
- **B:** 6 sentencias: 1 de rutas + 5 colecciones de envíos.
- **C y D:** 1 sentencia cada una; la ruta llegó en el mismo `select`.
- **E:** 6 sentencias para 10 envíos útiles: el filtro en Java no ahorra nada.
- **Lotes:** A, B y E bajan a 2 sentencias; C y D siguen en 1.

> **Error común.** Recorrer una relación perezosa en un bucle sin medir. El caso A pagó 6 sentencias con 5 rutas;
> con 2 000 rutas pagaría 2 001, sin que el código cambie ni aparezca ningún error.

> **Error común.** Traer todo y filtrar en Java (caso E). Además del N+1, transfiere filas que no se usan. Pon el
> filtro en la consulta.

> **Buena práctica.** Escribe una prueba que fije el número de sentencias de las consultas críticas, como
> `joinFetchEvitaElNMasUno` (exige 1). Si alguien quita el `JOIN FETCH`, la prueba falla.

> **Rendimiento.** Cada sentencia es un viaje de red. Con 2 ms de latencia hasta la base de datos, 2 001 sentencias
> son 4 s solo en viajes; 1 sentencia, 2 ms.

#### Checkpoint 2.1
Si las 40 filas fueran de 40 rutas distintas, ¿cuántas sentencias haría el caso A sin lotes y cuántas con tamaño 16?

Respuesta: sin lotes, 41 (1 + 40). Con tamaño 16, 1 + 3 = 4: los 40 proxies se cargan en lotes de 16, 16 y 8.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Estadísticas
Activa `spring.jpa.properties.hibernate.generate_statistics: true` y escribe `Arranque.estadisticas`.

#### Paso 2 · Los cinco casos
Escribe `NMasUnoDemo` y la consulta `conRutaPorCiudad` con `JOIN FETCH` y el método con `@EntityGraph`. Ejecuta.

#### Paso 3 · Lotes
Repite con `--spring.jpa.properties.hibernate.default_batch_fetch_size=16`, y luego con `=2` y anota los casos A y B.

#### Resumen
- El **problema N+1** suma una sentencia por entidad relacionada distinta al recorrer relaciones perezosas.
- Un **proxy perezoso** solo consulta al leer un atributo distinto del `id`.
- **JOIN FETCH** y el **grafo de entidad** traen la relación en la misma sentencia.
- La **carga por lotes** agrupa los proxies pendientes en `where id in (...)`.
- Filtrar en Java no corrige el N+1; filtrar en la consulta, sí.
- Las estadísticas de Hibernate dan el conteo exacto de sentencias.

#### Ejercicio verificable 1
¿Cuántas sentencias hace el caso A con `default_batch_fetch_size=16`?

Respuesta esperada: 2.

#### Ejercicio verificable 2
¿Por qué el caso A sin lotes hace 6 sentencias y no 41?

Respuesta esperada: los 40 envíos pertenecen a 5 rutas; cada ruta se carga una vez y queda en el contexto de
persistencia, donde los demás envíos de esa ruta la encuentran.

#### Ejercicio verificable 3
¿Cuántas sentencias hace el caso D (`@EntityGraph`, 10 envíos `CREADO`)?

Respuesta esperada: 1.

#### En el trabajo
El N+1 es la causa más común de lentitud en aplicaciones con JPA. Los equipos lo detectan con pruebas que cuentan
sentencias, con el registro de SQL en desarrollo y con trazas distribuidas en producción, donde un endpoint lento
muestra cientos de consultas idénticas una detrás de otra.

</details>

### Tema 3: Más allá del N+1: el límite de LAZY y páginas DTO · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- explicar y reproducir `LazyInitializationException` fuera de la transacción;
- explicar por qué `spring.jpa.open-in-view` está desactivado en este proyecto;
- leer el SQL que Hibernate 7.4 genera al paginar con `JOIN FETCH` de una colección;
- devolver páginas de DTO con una proyección por constructor y su consulta de conteo.

**Conceptos clave:** LazyInitializationException, open-in-view, proyección DTO, Page, consulta de conteo

#### El problema
El controlador pide al servicio el envío `EN-4501` y quiere devolver sus eventos. El servicio devuelve la entidad, el
controlador llama `getEventos()` y la aplicación responde `500` con `LazyInitializationException`. Un compañero
propone «activar open-in-view» y el error desaparece. Otro propone `JOIN FETCH` con paginación. ¿Qué arregla de
verdad el problema, y qué solo lo esconde?

#### Glosario del tema

**LazyInitializationException**
- **Definición técnica:** excepción de Hibernate al intentar inicializar un proxy o una colección perezosa cuando el contexto de persistencia ya se cerró.
- **En palabras sencillas:** la tarjeta del cajón ya no sirve: el archivo cerró.
- **Dónde se rompe la comparación:** los datos que ya leíste siguen disponibles; solo falla lo que no se cargó.
- **Ejemplo:** `Cannot lazily initialize collection of role 'com.academia.envios.dominio.Envio.eventos' with key '8' (no session)`.
- **Error típico:** «arreglarla» con `FetchType.EAGER`: carga eventos en todas las consultas de envíos.

**open-in-view**
- **Definición técnica:** propiedad `spring.jpa.open-in-view` que registra un interceptor que mantiene abierto el `EntityManager` durante toda la petición HTTP, incluida la serialización de la respuesta.
- **En palabras sencillas:** dejar el archivo abierto hasta que el cliente se vaya.
- **Dónde se rompe la comparación:** mientras está abierto, cada acceso perezoso es una consulta escondida en la vista o en Jackson.
- **Ejemplo:** este proyecto la fija en `false` en `application.yml`.
- **Error típico:** dejarla activa y descubrir el N+1 en la serialización JSON, lejos del servicio.

**proyección DTO**
- **Definición técnica:** consulta que selecciona solo columnas y construye un objeto no administrado, en JPQL con `select new paquete.Clase(...)`.
- **En palabras sencillas:** pedir el resumen ya escrito, no las fichas completas.
- **Dónde se rompe la comparación:** el resultado no es una entidad: no tiene carga perezosa ni comprobación sucia.
- **Ejemplo:** `EnvioResumen(numeroGuia, ciudadDestino, pesoKg, estado, codigoRuta, repartidor)`.
- **Error típico:** escribir mal el nombre completo de la clase en `select new`: falla al arrancar.

**Page**
- **Definición técnica:** interfaz de Spring Data con el contenido de una página y los metadatos (`getTotalElements`, `getTotalPages`); se obtiene pasando un `Pageable` al repositorio.
- **En palabras sencillas:** la hoja del directorio con el «hoja 2 de 4».
- **Dónde se rompe la comparación:** para saber el total hace una segunda consulta.
- **Ejemplo:** `Page<EnvioResumen> resumenPorCiudad(String ciudad, Pageable pagina)`.
- **Error típico:** serializar `PageImpl` directamente; Spring Data recomienda `PagedModel` para un JSON estable.

**consulta de conteo**
- **Definición técnica:** la consulta `count` que Spring Data ejecuta junto a una consulta paginada; la deriva de la principal o la toma de `countQuery`.
- **En palabras sencillas:** contar cuántas fichas hay antes de repartirlas en hojas.
- **Dónde se rompe la comparación:** con `JOIN FETCH` de colecciones no se puede derivar bien; hay que escribirla.
- **Ejemplo:** `countQuery = "select count(e) from Envio e"`.
- **Error típico:** olvidarla en consultas complejas y contar filas del `join`, no entidades.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo

El archivo de la empresa abre a las 8 y cierra a las 5. Si a las 5:01 tienes una tarjeta que dice «cajón 8», ya no
puedes ir a buscarlo. Eso es una **LazyInitializationException**: la tarjeta (el proxy) llegó viva hasta fuera de la
transacción, y el archivo ya cerró.

Hay dos formas de «arreglarlo». La mala es dejar el archivo abierto hasta que se vaya el último cliente:
**open-in-view**. Desaparece el error, pero cada tarjeta leída en el mostrador es un viaje escondido. La buena es
preparar el resumen antes de cerrar: armar el DTO dentro de la transacción.

Para listados existe algo mejor todavía: pedir directamente el resumen. Una **proyección DTO** selecciona solo las
columnas necesarias y devuelve objetos que no tienen nada perezoso.

Por último, las páginas. **Page** reparte el resultado en hojas y hace una **consulta de conteo** para el total. Con
proyecciones, esa pareja de consultas es limpia y predecible.

##### 2. Definición formal y vocabulario

La **LazyInitializationException** ocurre cuando un proxy o una colección `PersistentBag` intenta cargar datos sin
`Session` abierta. El mensaje termina en `(no session)`.

**open-in-view** está activa por defecto en Spring Boot para aplicaciones web, y Spring Boot advierte al arrancar si
no la configuras (la advertencia real aparece en el Problema resuelto). Este proyecto la fija en `false`, de modo que el `EntityManager` vive lo que dura cada
`@Transactional`.

Una **proyección DTO** con `select new` en JPQL llama al constructor del `record`. Spring Data también admite
proyecciones por interfaz y por clase sin `select new`, pero la forma explícita deja claro qué columnas viajan.

**Page** necesita un `Pageable`: número de página, tamaño y orden. Spring Data agrega `order by`, `offset` y `fetch
first` a la consulta principal, y ejecuta la **consulta de conteo** si la página no es la última evidente.

Para HTTP, `PagedModel` envuelve el `Page` con un formato JSON estable (`content` y `page`).

##### 3. Cómo funciona por dentro, paso a paso

`servicio.entidad("EN-4501")` seguido de `getEventos().size()`:

1. El proxy de `EnvioService` abre una transacción de solo lectura y un `EntityManager`.
2. `findByNumeroGuia` carga el envío. `eventos` queda como colección perezosa sin inicializar.
3. El método termina; la transacción confirma y el `EntityManager` se cierra. La entidad queda desconectada.
4. Fuera, `getEventos().size()` pide a la colección que se inicialice. No hay sesión: excepción.

```mermaid
flowchart TD
  S["@Transactional entidad: EntityManager abierto"] --> F["findByNumeroGuia: eventos sin cargar"]
  F --> C["fin de la transacción: EntityManager cerrado"]
  C --> X["getEventos().size() fuera: LazyInitializationException"]
  D["@Transactional detalle: EntityManager abierto"] --> G["getEventos() dentro: se cargan"]
  G --> R["record DetalleEnvio sin proxies"]
  R --> OK["fuera: se usa sin consultas"]
  P["Page de proyección DTO"] --> Q1["select new EnvioResumen ... offset fetch first"]
  P --> Q2["select count ... mismo where"]
```

Con `servicio.detalle(...)`, el paso 2 es distinto: el método recorre los eventos **dentro** de la transacción y los
copia a un `record`. Lo que sale no tiene proxies.

Para la página de DTO, Spring Data ejecuta dos sentencias: la proyección con `offset ? rows fetch first ? rows only`
y un `select count(...)` con el mismo `where`. Ninguna crea entidades ni deja nada perezoso.

##### 4. Reglas, variantes y casos límite

Paginar con `JOIN FETCH` de una colección es problemático: las filas del SQL no son entidades (un envío con 3 eventos
son 3 filas). Hibernate 7.4.15 no pagina en memoria: una subconsulta que pagina los envíos (`offset ... fetch first`) y un
`join` externo con los eventos. Lo comprobó el registro SQL de esta edición.

Esa reescritura tiene una consecuencia: la subconsulta incluye `where exists(select 1 from evento_envio ...)`, así que
un envío sin eventos no aparece en ninguna página, mientras la consulta de conteo sí lo cuenta. `EN-4600` (creado sin
eventos en el Tema 1) hace que el total sea 41 y las páginas 9, pero la página 8 llega vacía.

La consulta de conteo se escribe explícita con `countQuery` cuando la principal tiene `fetch`: contar con `join
fetch` no tiene sentido en JPQL.

Una proyección DTO con `select new` necesita el nombre completo de la clase y un constructor con los tipos exactos.
Un error de tipo o de nombre detiene el arranque, como las consultas derivadas.

Devolver entidades desde el servicio no está prohibido, pero exige saber qué se cargó. En las respuestas HTTP, el DTO
armado dentro de la transacción es la opción predecible.

##### 5. Relación con lo que ya sabes y lo que viene

El Tema 2 midió el costo de la carga perezosa dentro de la transacción; este tema muestra su límite fuera. Las dos
soluciones son las mismas ideas: cargar lo necesario en el lugar correcto.

Los DTOs y la paginación con límite del Módulo 2 vuelven aquí con base de datos real. El `@Transactional` del Módulo 3
define dónde termina el `EntityManager`.

En el Proyecto 04, el controlador devuelve `PagedModel<EnvioResumen>` y `DetalleEnvio`, nunca entidades. En el
Módulo 5, la seguridad podrá filtrar qué envíos ve cada usuario en esas mismas consultas.

#### Problema resuelto 3.1
Reproduce la excepción perezosa, corrígela con un DTO armado en el servicio, observa el SQL de una página con `JOIN
FETCH` de colección y escribe una página de proyección DTO con su conteo.

**Razonamiento:**
1. `entidad` devuelve la entidad; `detalle` devuelve un `record`. El llamador está fuera de la transacción.
2. `paginaConEventos` combina `JOIN FETCH` de una colección con `Pageable` y una consulta de conteo explícita.
3. `resumenPorCiudad` usa `select new` con un `join` normal (no `fetch`): la ruta solo aporta columnas.
4. Las estadísticas cuentan las sentencias de cada página.

```java
package com.academia.envios.repositorio;

import java.math.BigDecimal;

import com.academia.envios.dominio.EstadoEnvio;

// Proyección DTO: solo las columnas que necesita el listado, sin entidades ni carga perezosa
public record EnvioResumen(String numeroGuia, String ciudadDestino, BigDecimal pesoKg, EstadoEnvio estado,
                           String codigoRuta, String repartidor) {
}
```

```java
package com.academia.demos;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;

import com.academia.envios.repositorio.EnvioRepository;
import com.academia.envios.servicio.EnvioService;

// Tema 3: el límite de LAZY fuera de la transacción, la paginación con JOIN FETCH y la página de DTO
public class LazyDemo {

    public static void main(String[] args) {
        try (var ctx = Arranque.contexto(args)) {
            var est = Arranque.estadisticas(ctx);
            var servicio = ctx.getBean(EnvioService.class);
            var envio = servicio.entidad("EN-4501");
            System.out.println("1. entidad fuera de la transacción: " + envio.getNumeroGuia());
            try {
                System.out.println("   eventos: " + envio.getEventos().size());
            } catch (RuntimeException e) {
                System.out.println("   " + e.getClass().getSimpleName() + ": " + e.getMessage());
            }
            System.out.println("2. DTO armado dentro: " + servicio.detalle("EN-4501"));

            var repo = ctx.getBean(EnvioRepository.class);
            est.clear();
            var pagina = repo.paginaConEventos(PageRequest.of(0, 5));
            System.out.println("3. página con JOIN FETCH: " + pagina.getContent().size() + " envíos de "
                    + pagina.getTotalElements() + ", filas leídas de la base: " + est.getQueryExecutionCount() + " consultas");

            var ultima = repo.paginaConEventos(PageRequest.of(8, 5));
            System.out.println("   página 8 con JOIN FETCH: " + ultima.getContent().size() + " envíos (total "
                    + ultima.getTotalElements() + ", " + ultima.getTotalPages() + " páginas)");

            est.clear();
            var resumen = repo.resumenPorCiudad("Bogotá", PageRequest.of(1, 5, Sort.by("numeroGuia")));
            System.out.println("4. página DTO Bogotá #1: " + resumen.getContent().stream().map(r -> r.numeroGuia()).toList()
                    + " de " + resumen.getTotalElements() + " (" + resumen.getTotalPages() + " páginas), "
                    + est.getPrepareStatementCount() + " sentencias SQL");
            System.out.println("   primer elemento: " + resumen.getContent().getFirst());
        }
    }
}
```

```text
$ java -cp $(cat build/cp.txt) com.academia.demos.LazyDemo 2>&1
1. entidad fuera de la transacción: EN-4501
   LazyInitializationException: Cannot lazily initialize collection of role 'com.academia.envios.dominio.Envio.eventos' with key '8' (no session)
2. DTO armado dentro: DetalleEnvio[numeroGuia=EN-4501, estado=EN_RUTA, codigoRuta=R-BOG-01, eventos=[EventoDto[tipo=CREADO, ocurridoEn=2026-11-25T13:01Z], EventoDto[tipo=EN_BODEGA, ocurridoEn=2026-11-25T14:01Z], EventoDto[tipo=DESPACHADO, ocurridoEn=2026-11-25T15:01Z]]]
3. página con JOIN FETCH: 5 envíos de 41, filas leídas de la base: 2 consultas
   página 8 con JOIN FETCH: 0 envíos (total 41, 9 páginas)
4. página DTO Bogotá #1: [EN-4506, EN-4507, EN-4508, EN-4509, EN-4510] de 16 (4 páginas), 2 sentencias SQL
   primer elemento: EnvioResumen[numeroGuia=EN-4506, ciudadDestino=Bogotá, pesoKg=7.10, estado=ENTREGADO, codigoRuta=R-BOG-01, repartidor=Camila Rojas]
```

El SQL que generó Hibernate 7.4.15 para la página con `JOIN FETCH` (capturado con `org.hibernate.SQL` en `debug`):

```sql
select e1_0.id,e1_0.ciudad_destino,e1_0.creado_en,e1_0.estado,e2_0.envio_id,e2_0.id,e2_0.ocurrido_en,e2_0.tipo,
       e1_0.numero_guia,e1_0.peso_kg,e1_0.ruta_id
from (select e1_0.id,e1_0.ciudad_destino,e1_0.creado_en,e1_0.estado,e1_0.numero_guia,e1_0.peso_kg,e1_0.ruta_id
      from envio e1_0
      where exists(select 1 from evento_envio e2_0 where e1_0.id=e2_0.envio_id)
      order by e1_0.numero_guia offset ? rows fetch first ? rows only)
     e1_0(id,ciudad_destino,creado_en,estado,numero_guia,peso_kg,ruta_id)
join evento_envio e2_0 on e1_0.id=e2_0.envio_id
order by e1_0.numero_guia,e2_0.ocurrido_en
```

Con `hibernate.query.fail_on_pagination_over_collection_fetch=true`, la opción de Hibernate que convierte la
paginación en memoria en un error, la salida es la misma: en esta consulta no hubo paginación en memoria que impedir.

```text
$ java -cp $(cat build/cp.txt) com.academia.demos.LazyDemo --spring.jpa.properties.hibernate.query.fail_on_pagination_over_collection_fetch=true 2>&1 | grep -E '^[0-9]\.|Exception|HHH' | cut -c1-300
1. entidad fuera de la transacción: EN-4501
   LazyInitializationException: Cannot lazily initialize collection of role 'com.academia.envios.dominio.Envio.eventos' with key '8' (no session)
2. DTO armado dentro: DetalleEnvio[numeroGuia=EN-4501, estado=EN_RUTA, codigoRuta=R-BOG-01, eventos=[EventoDto[tipo=CREADO, ocurridoEn=2026-11-25T13:01Z], EventoDto[tipo=EN_BODEGA, ocurridoEn=2026-11-25T14:01Z], EventoDto[tipo=DESPACHADO, ocurridoEn=2026-11-25T15:01Z]]]
3. página con JOIN FETCH: 5 envíos de 41, filas leídas de la base: 2 consultas
4. página DTO Bogotá #1: [EN-4506, EN-4507, EN-4508, EN-4509, EN-4510] de 16 (4 páginas), 2 sentencias SQL
```

Si quitas `open-in-view` de `application.yml`, Spring Boot arranca con esta advertencia:

```text
$ java -cp $(cat build/cp.txt) com.academia.envios.Sb4Application --spring.config.location=file:sin-open-in-view.yml
… (application.yml sin la línea open-in-view)
WARN 14309 --- [sb4] [           main] JpaBaseConfiguration$JpaWebConfiguration : spring.jpa.open-in-view is enabled by default. Therefore, database queries may be performed during view rendering. Explicitly configure spring.jpa.open-in-view to disable this warning
```

**Explicación por partes.**
- **1:** la excepción nombra la colección (`Envio.eventos`), la clave (`8`, el `id` de `EN-4501`) y la causa (`no
  session`).
- **2:** el `record` lleva los tres eventos, cargados dentro de la transacción.
- **3:** 5 envíos con eventos en 2 consultas. El total cuenta 41 porque `EN-4600` existe; como no tiene eventos, la
  página 8 (la que debería mostrarlo) llega vacía.
- **4:** página 1 de Bogotá (`EN-4506` a `EN-4510`), 16 en total y 4 páginas, con 2 sentencias.

> **Error común.** Devolver la entidad al controlador y recorrer sus colecciones allí. El resultado es
> `LazyInitializationException: Cannot lazily initialize collection of role 'com.academia.envios.dominio.Envio.eventos'
> with key '8' (no session)`. Arma el DTO dentro del servicio.

> **Error común.** Combinar `JOIN FETCH` de colección con paginación sin leer el SQL. Hibernate 7.4 lo reescribe con
> una subconsulta y un `exists`: los envíos sin eventos desaparecen de las páginas, mientras el conteo los incluye. La
> salida lo muestra: `página 8 con JOIN FETCH: 0 envíos (total 41, 9 páginas)`.

> **Buena práctica.** Para listados paginados, usa proyecciones DTO. Seleccionan solo las columnas necesarias, no
> crean entidades y su costo es siempre el mismo: una consulta de datos y una de conteo.

> **Prevenir errores.** Fija `spring.jpa.open-in-view: false` desde el inicio. Las cargas perezosas fallan en el
> lugar donde ocurren, en vez de convertirse en consultas escondidas durante la serialización.

#### Checkpoint 3.1
¿Por qué `servicio.detalle("EN-4501")` no lanza la excepción, si usa la misma consulta que `servicio.entidad(...)`?

Respuesta: porque recorre `getEventos()` y `getRuta()` **dentro** del método transaccional, cuando el `EntityManager`
sigue abierto, y devuelve un `record` con datos ya copiados. Nada perezoso sale de la transacción.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · El error
Escribe `EnvioService.entidad` y `LazyDemo` (solo el caso 1). Ejecuta y lee la excepción.

#### Paso 2 · El DTO
Escribe `detalle` con sus `record` y agrega el caso 2.

#### Paso 3 · Páginas
Agrega `paginaConEventos` y `resumenPorCiudad` al repositorio y los casos 3 y 4. Ejecuta con
`--logging.level.org.hibernate.SQL=debug` y busca la subconsulta.

#### Resumen
- La **LazyInitializationException** aparece al cargar algo perezoso sin sesión abierta.
- **open-in-view** esconde el error a cambio de consultas durante la vista; aquí está en `false`.
- Un DTO armado dentro de la transacción no tiene nada perezoso.
- Una **proyección DTO** con `select new` trae solo columnas, sin entidades.
- **Page** ejecuta los datos y la **consulta de conteo**; con `fetch` hay que escribir el conteo.
- Hibernate 7.4.15 pagina `JOIN FETCH` de colecciones con una subconsulta y `exists`.

#### Ejercicio verificable 1
¿Qué mensaje completo tiene la excepción del caso 1?

Respuesta esperada: `Cannot lazily initialize collection of role 'com.academia.envios.dominio.Envio.eventos' with key
'8' (no session)`.

#### Ejercicio verificable 2
¿Qué guías trae la página 1 (tamaño 5, orden por guía) de Bogotá y cuántas páginas hay?

Respuesta esperada: `[EN-4506, EN-4507, EN-4508, EN-4509, EN-4510]`, de 16 envíos en 4 páginas.

#### Ejercicio verificable 3
En el SQL de `paginaConEventos`, ¿dónde se aplica el límite de filas y qué condición agrega Hibernate?

Respuesta esperada: dentro de la subconsulta sobre `envio` (`offset ? rows fetch first ? rows only`), y agrega `where
exists(select 1 from evento_envio e2_0 where e1_0.id=e2_0.envio_id)`.

#### En el trabajo
`LazyInitializationException` es uno de los errores más buscados de Hibernate. Los equipos que devuelven DTO desde
los servicios y desactivan open-in-view lo ven en desarrollo, nunca en producción. Para pantallas de listado, las
proyecciones son la norma: menos columnas, menos memoria y un plan de consulta predecible.

</details>

### Tema 4: Migraciones con Flyway · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- versionar el esquema y los datos iniciales con migraciones `V<n>__descripcion.sql`;
- leer la tabla `flyway_schema_history` y explicar qué guarda cada columna;
- reconocer los errores de suma de verificación y de esquema desalineado con las entidades;
- explicar qué cambió en Spring Boot 4 para que Flyway se ejecute.

**Conceptos clave:** migración, Flyway, historial de esquema, suma de verificación, validación de esquema

#### El problema
En el Módulo 3 el esquema se recreaba con `schema.sql` en cada arranque, borrando todo. En producción eso es
impensable: hay millones de envíos. Cuando el equipo agrega un índice o una columna, cada ambiente (desarrollo,
pruebas, producción) debe recibir el cambio una sola vez, en orden, y nadie debe poder alterar un cambio ya aplicado.
¿Cómo se lleva ese control, y qué pasa cuando alguien edita una migración vieja?

#### Glosario del tema

**migración**
- **Definición técnica:** archivo SQL versionado que lleva el esquema de una versión a la siguiente; Flyway lo identifica por su nombre `V<versión>__<descripción>.sql`.
- **En palabras sencillas:** una instrucción de obra numerada: «obra 3: poner un índice».
- **Dónde se rompe la comparación:** una obra terminada no se rehace: editar una migración aplicada es un error.
- **Ejemplo:** `V3__indice_por_estado.sql` crea `envio_ciudad_estado_idx`.
- **Error típico:** usar un solo guion bajo (`V3_indice.sql`): Flyway no lo reconoce como migración.

**Flyway**
- **Definición técnica:** herramienta de migraciones que, al arrancar la aplicación, compara las migraciones del *classpath* con el historial de la base de datos, valida las aplicadas y ejecuta las pendientes en orden.
- **En palabras sencillas:** el maestro de obra que revisa la bitácora y hace solo lo que falta.
- **Dónde se rompe la comparación:** en Spring Boot 4 solo trabaja si está el módulo `spring-boot-flyway` (el *starter*).
- **Ejemplo:** `Successfully applied 3 migrations to schema "public", now at version v3`.
- **Error típico:** agregar solo `flyway-core`: no existe la autoconfiguración y nadie ejecuta las migraciones.

**historial de esquema**
- **Definición técnica:** tabla `flyway_schema_history` con una fila por migración aplicada: versión, descripción, suma de verificación, fecha, duración y éxito.
- **En palabras sencillas:** la bitácora de obra.
- **Dónde se rompe la comparación:** la bitácora no se edita a mano, salvo con el comando `repair` y por una razón documentada.
- **Ejemplo:** tres filas, `1 | esquema inicial | -744566977 | t`.
- **Error típico:** borrar una fila «para que vuelva a correr»: la migración se ejecuta otra vez y falla o duplica datos.

**suma de verificación**
- **Definición técnica:** número (CRC32) que Flyway calcula sobre el contenido de cada migración y guarda al aplicarla; en cada arranque recalcula y compara.
- **En palabras sencillas:** la huella digital de cada instrucción de obra.
- **Dónde se rompe la comparación:** cambia con cualquier modificación, incluso un comentario.
- **Ejemplo:** `Applied to database : -744566977` frente a `Resolved locally : -1359440828`.
- **Error típico:** «arreglar» una errata en una migración aplicada: el siguiente arranque falla en todos los ambientes.

**validación de esquema**
- **Definición técnica:** con `spring.jpa.hibernate.ddl-auto=validate`, Hibernate comprueba al arrancar que cada tabla y columna mapeada existe con un tipo compatible.
- **En palabras sencillas:** el inspector que compara el plano (entidades) con la obra (tablas).
- **Dónde se rompe la comparación:** no sugiere migraciones; solo informa la primera diferencia.
- **Ejemplo:** `Schema validation: missing column [firmado_por] in table [envio]`.
- **Error típico:** usar `ddl-auto=update` en producción: Hibernate altera tablas sin control ni historial.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo

Una obra grande no se hace de memoria. Hay instrucciones numeradas y una bitácora donde el maestro de obra anota
cuáles se hicieron. Cuando llega un equipo nuevo, lee la bitácora y hace solo las instrucciones pendientes, en orden.

Las **migraciones** son esas instrucciones, y **Flyway** es el maestro de obra. El **historial de esquema** es la
bitácora, guardada en la propia base de datos. Así cada ambiente sabe en qué versión está.

Para que nadie altere una instrucción ya ejecutada, cada una tiene una huella: la **suma de verificación**. Si el
archivo cambia, la huella no coincide y Flyway se niega a seguir.

La última pieza es el inspector: la **validación de esquema** de Hibernate. Después de las migraciones, comprueba que
las entidades coincidan con las tablas. Si alguien agregó un campo a una entidad sin su migración, la aplicación no
arranca.

##### 2. Definición formal y vocabulario

Las **migraciones** versionadas siguen el patrón `V<versión>__<descripción>.sql` y se buscan por defecto en
`classpath:db/migration`. La descripción sale del nombre: `V2__datos_de_ejemplo.sql` es «datos de ejemplo».

**Flyway** 12.11 necesita, para PostgreSQL, el módulo `flyway-database-postgresql`. Spring Boot 4 lo integra con el
*starter* `spring-boot-starter-flyway`, que trae el módulo `spring-boot-flyway` con `FlywayAutoConfiguration`. Ese
módulo ya no está dentro de `spring-boot-autoconfigure`.

El **historial de esquema** registra `installed_rank`, `version`, `description`, `checksum`, `installed_on`,
`execution_time` y `success`. Flyway también bloquea la tabla durante la migración, para que dos instancias que
arrancan a la vez no migren dos veces.

La **suma de verificación** se calcula sobre el contenido del archivo. La **validación de esquema** de Hibernate se
activa con `ddl-auto: validate` y se ejecuta al construir el `EntityManagerFactory`, después de Flyway.

##### 3. Cómo funciona por dentro, paso a paso

Primer arranque contra una base vacía:

1. `FlywayAutoConfiguration` crea un bean `Flyway` con el `DataSource` y un inicializador que se ejecuta **antes**
   del `EntityManagerFactory` (Spring Boot ordena esa dependencia).
2. Flyway se conecta y detecta PostgreSQL 17.12. No existe `flyway_schema_history`: la crea.
3. Lee las migraciones del *classpath*, las ordena por versión y valida que las aplicadas coincidan (aún no hay).
4. Ejecuta V1, V2 y V3, cada una en su transacción, y registra una fila por cada una con su suma de verificación.
5. Hibernate construye el `EntityManagerFactory` y valida las entidades contra las tablas recién creadas.

```mermaid
flowchart TD
  A["arranque"] --> F["FlywayAutoConfiguration: antes de JPA"]
  F --> H{"¿existe flyway_schema_history?"}
  H -->|"no"| C["crearla"]
  H -->|"sí"| V["validar sumas de las aplicadas"]
  C --> V
  V -->|"no coinciden"| E1["FlywayValidateException: checksum mismatch"]
  V -->|"coinciden"| P["ejecutar pendientes en orden: V1, V2, V3"]
  P --> R["registrar cada una en el historial"]
  R --> J["Hibernate ddl-auto validate"]
  J -->|"columna faltante"| E2["Schema validation: missing column"]
  J -->|"coincide"| OK["aplicación lista"]
```

En los arranques siguientes, el paso 4 no hace nada: el registro de la aplicación dice `Successfully validated 3
migrations` y `Schema "public" is up to date. No migration necessary`.

##### 4. Reglas, variantes y casos límite

Editar una migración aplicada cambia su suma de verificación. En esta edición se agregó texto solo al comentario de
V1: Flyway detuvo el arranque con `Migration checksum mismatch for migration version 1`. La salida propone revertir
el cambio o ejecutar `repair`, que reescribe la suma guardada; hazlo solo si el cambio es inocuo y está documentado.

La forma correcta de corregir es una migración nueva: `V4__corregir_...sql`. El historial cuenta la verdad completa.

Las migraciones de datos (V2) son legítimas para datos de referencia. Los datos de prueba grandes van mejor en
perfiles o en las propias pruebas.

Por defecto, Flyway rechaza una migración con versión menor que la última aplicada (fuera de orden). Así, dos ramas
que crean V4 en paralelo chocan en la integración y no en producción.

Además de las versionadas, Flyway admite migraciones repetibles con prefijo `R__` (vistas, funciones): no tienen
versión y se vuelven a aplicar cada vez que cambia su suma de verificación. Para tablas y datos se usan siempre las
versionadas, porque su orden importa.

La validación de Hibernate informa una diferencia a la vez. Si faltan varias columnas, verás la primera, corregirás,
y luego verás la siguiente, una por arranque.

`ddl-auto` vale `none` por defecto en Spring Boot para bases no embebidas. Aquí se fija en `validate` a propósito.

##### 5. Relación con lo que ya sabes y lo que viene

En el Módulo 3, `schema.sql` recreaba todo en cada arranque. Flyway reemplaza eso por una historia incremental. En
Java, Módulo 16, Tema 8 viste migraciones con Testcontainers sin Spring; aquí Spring Boot las ejecuta al arrancar.

Los *starters* del Módulo 1 explican por qué Flyway necesita su propio *starter* en Spring Boot 4: la
autoconfiguración vive en el módulo `spring-boot-flyway`.

Las pruebas de este módulo arrancan un PostgreSQL vacío con Testcontainers y Flyway aplica V1 a V3 antes de cada
contexto de prueba. En un *pipeline*, ese es el primer control de que las migraciones funcionan desde cero.

#### Problema resuelto 4.1
Crea el esquema con tres migraciones, observa el primer arranque contra una base vacía, consulta el historial y
provoca los dos errores típicos: suma de verificación y entidad desalineada.

**Razonamiento:**
1. V1 crea tablas; V2 inserta datos de referencia con `generate_series`; V3 agrega un índice.
2. El primer arranque del guion `ejecutar.sh` es contra contenedores recién creados.
3. Para la suma de verificación, el guion edita el comentario de V1, arranca y lo revierte.
4. Para la validación, una aplicación aparte mapea una entidad con una columna que no existe.

```sql
-- V1: rutas, envíos y eventos
CREATE TABLE ruta (
    id          BIGSERIAL PRIMARY KEY,
    codigo      VARCHAR(12) NOT NULL UNIQUE,
    ciudad      VARCHAR(40) NOT NULL,
    repartidor  VARCHAR(60) NOT NULL
);

CREATE TABLE envio (
    id              BIGSERIAL PRIMARY KEY,
    numero_guia     VARCHAR(10)   NOT NULL UNIQUE,
    ciudad_destino  VARCHAR(40)   NOT NULL,
    peso_kg         NUMERIC(6, 2) NOT NULL CHECK (peso_kg > 0),
    estado          VARCHAR(12)   NOT NULL,
    creado_en       TIMESTAMPTZ   NOT NULL DEFAULT now(),
    ruta_id         BIGINT REFERENCES ruta (id)
);

CREATE TABLE evento_envio (
    id          BIGSERIAL PRIMARY KEY,
    envio_id    BIGINT       NOT NULL REFERENCES envio (id),
    tipo        VARCHAR(20)  NOT NULL,
    ocurrido_en TIMESTAMPTZ  NOT NULL
);
```

```sql
-- V2: 5 rutas, 40 envíos (8 por ruta) y 3 eventos por envío
INSERT INTO ruta (codigo, ciudad, repartidor) VALUES
    ('R-BOG-01', 'Bogotá', 'Camila Rojas'), ('R-BOG-02', 'Bogotá', 'Andrés Pérez'),
    ('R-MED-01', 'Medellín', 'Laura Gómez'), ('R-CAL-01', 'Cali', 'Jorge Mina'),
    ('R-BAQ-01', 'Barranquilla', 'Diana Ospino');

INSERT INTO envio (numero_guia, ciudad_destino, peso_kg, estado, creado_en, ruta_id)
SELECT 'EN-' || (4500 + n),
       r.ciudad,
       round((0.5 + (n % 7) * 1.1)::numeric, 2),
       (ARRAY['CREADO', 'EN_RUTA', 'ENTREGADO', 'DEVUELTO'])[1 + n % 4],
       TIMESTAMPTZ '2026-11-25 07:00:00-05' + (n || ' minutes')::interval,
       r.id
FROM generate_series(1, 40) AS n
JOIN ruta r ON r.id = 1 + (n - 1) / 8;

INSERT INTO evento_envio (envio_id, tipo, ocurrido_en)
SELECT e.id, t.tipo, e.creado_en + (t.orden || ' hours')::interval
FROM envio e
CROSS JOIN (VALUES (1, 'CREADO'), (2, 'EN_BODEGA'), (3, 'DESPACHADO')) AS t(orden, tipo);
```

```sql
-- V3: el listado por ciudad y estado es la consulta más frecuente
CREATE INDEX envio_ciudad_estado_idx ON envio (ciudad_destino, estado);
```

```text
$ java -cp $(cat build/cp.txt) com.academia.demos.RepositoriosDemo --logging.level.org.flywaydb=info 2>&1 | grep -E 'o\.f\.|flywaydb' | sed -E 's/^.* : //'
Database: jdbc:postgresql://localhost:54141/envios (PostgreSQL 17.12)
Schema history table "public"."flyway_schema_history" does not exist yet
Successfully validated 3 migrations (execution time 00:00.050s)
Creating Schema History table "public"."flyway_schema_history" ...
Current version of schema "public": << Empty Schema >>
Migrating schema "public" to version "1 - esquema inicial"
Migrating schema "public" to version "2 - datos de ejemplo"
Migrating schema "public" to version "3 - indice por estado"
Successfully applied 3 migrations to schema "public", now at version v3 (execution time 00:00.074s)
```

```text
$ docker exec sb4-pg psql -U envios -d envios -c 'SELECT installed_rank, version, description, checksum, success FROM flyway_schema_history ORDER BY installed_rank'
 installed_rank | version |    description    |  checksum  | success 
----------------+---------+-------------------+------------+---------
              1 | 1       | esquema inicial   | -744566977 | t
              2 | 2       | datos de ejemplo  | -141746766 | t
              3 | 3       | indice por estado | 1537111102 | t
(3 rows)
```

```text
$ docker exec sb4-pg psql -U envios -d envios -c '\dt'
                List of relations
 Schema |         Name          | Type  | Owner  
--------+-----------------------+-------+--------
 public | envio                 | table | envios
 public | evento_envio          | table | envios
 public | flyway_schema_history | table | envios
 public | ruta                  | table | envios
(4 rows)
```

Dónde vive la autoconfiguración de Flyway en Spring Boot 4:

```text
$ unzip -l $(find ~/.gradle/caches/modules-2 -name 'spring-boot-flyway-4.2.0.jar' | head -1) | grep -o 'org/springframework/boot/flyway/autoconfigure/FlywayAutoConfiguration.class'; echo "clases Flyway en spring-boot-autoconfigure: $(unzip -l $(find ~/.gradle/caches/modules-2 -name 'spring-boot-autoconfigure-4.2.0.jar' | head -1) | grep -c -i flyway)"
org/springframework/boot/flyway/autoconfigure/FlywayAutoConfiguration.class
clases Flyway en spring-boot-autoconfigure: 0
```

**Explicación por partes.**
- **Primer arranque:** crea el historial, parte de `<< Empty Schema >>` y aplica las tres migraciones en orden.
- **Historial:** tres filas con su suma de verificación y `success = t`.
- **Tablas:** las tres del dominio más `flyway_schema_history`.
- **Módulo:** `FlywayAutoConfiguration` está en `spring-boot-flyway`; `spring-boot-autoconfigure` no tiene ninguna
  clase de Flyway.

> **Error común.** Editar una migración ya aplicada, aunque sea un comentario. El siguiente arranque falla:

```text
$ java -cp $(cat build/cp.txt) com.academia.demos.RepositoriosDemo 2>&1 | grep -E 'Validate failed|checksum mismatch|Applied to database|Resolved locally|Either revert' | sed -E 's/^.*FlywayValidateException: //' | head -5
Migration checksum mismatch for migration version 1
-> Applied to database : -744566977
-> Resolved locally    : -1359440828
Either revert the changes to the migration, or run repair to update the schema history.
```

> **Error común.** Agregar un campo a una entidad sin su migración. Con `ddl-auto: validate` (aplicación
> `errores/validacion/EsquemaDesalineadoApp`):

```text
$ java -cp $(cat build/cp.txt) com.academia.errores.validacion.EsquemaDesalineadoApp --spring.main.web-application-type=none --spring.main.banner-mode=off 2>&1 | grep -o -m1 'Schema validation: missing column .*'
Schema validation: missing column [firmado_por] in table [envio]
```

> **Buena práctica.** Una migración pequeña por cambio, con un nombre que diga qué hace. Revisa las migraciones en
> la solicitud de cambio con el mismo cuidado que el código: no tienen vuelta atrás automática.

> **Prevenir errores.** Ejecuta las pruebas contra una base vacía con Testcontainers. Si una migración falla desde
> cero, lo sabrás antes de que un ambiente nuevo lo descubra.

#### Checkpoint 4.1
Necesitas renombrar la columna `estado` a `estado_actual`. ¿Editas V1 o creas V4? ¿Qué más debes cambiar?

Respuesta: creas `V4__renombrar_estado.sql` con `ALTER TABLE envio RENAME COLUMN estado TO estado_actual` y cambias
la entidad (`@Column(name = "estado_actual")`). Editar V1 rompería la suma de verificación en todos los ambientes ya
migrados.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Las migraciones
Crea `src/main/resources/db/migration/` con V1, V2 y V3. Confirma que `build.gradle.kts` tiene
`spring-boot-starter-flyway` y `flyway-database-postgresql`.

#### Paso 2 · Primer arranque
Con `sb4-pg` recién creado, arranca y busca las líneas de Flyway. Consulta el historial con `docker exec sb4-pg psql`.

#### Paso 3 · Los dos errores
Edita el comentario de V1, ejecuta `./gradlew -q processResources` y arranca. Revierte. Luego ejecuta
`EsquemaDesalineadoApp`.

#### Resumen
- Una **migración** `V<n>__descripcion.sql` lleva el esquema a la versión siguiente.
- **Flyway** aplica las pendientes en orden al arrancar, antes de JPA; en Spring Boot 4 necesita su *starter*.
- El **historial de esquema** guarda versión, descripción, suma y resultado de cada migración.
- La **suma de verificación** detecta cualquier edición de una migración aplicada.
- La **validación de esquema** (`ddl-auto: validate`) detiene el arranque si una entidad no coincide con las tablas.
- Las correcciones van en migraciones nuevas, nunca editando las viejas.

#### Ejercicio verificable 1
¿Cuántas filas tiene `flyway_schema_history` tras el primer arranque y qué descripción tiene la versión 3?

Respuesta esperada: 3 filas; la versión 3 es `indice por estado`.

#### Ejercicio verificable 2
Tras editar el comentario de V1, ¿qué dos sumas compara Flyway?

Respuesta esperada: `Applied to database : -744566977` y `Resolved locally : -1359440828`.

#### Ejercicio verificable 3
¿Qué mensaje produce una entidad con un campo `firmadoPor` sobre la tabla `envio` sin migración?

Respuesta esperada: `Schema validation: missing column [firmado_por] in table [envio]`.

#### En el trabajo
Las migraciones viajan con el código y se aplican al desplegar. Muchos equipos ejecutan Flyway en un paso separado
del *pipeline*, antes de desplegar las nuevas instancias, para no depender del arranque de la aplicación. La regla
«no se editan migraciones aplicadas» suele estar escrita en la guía del equipo y verificada en las revisiones.

</details>

### Tema 5: Spring Data MongoDB: documentos, consultas derivadas y cuándo elegir un modelo de documentos · Intermedio · 55 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- mapear un `record` como documento de MongoDB con un arreglo de subdocumentos;
- usar consultas derivadas y una consulta JSON con `@Query` en un `MongoRepository`;
- reconocer dos errores silenciosos: campos mal escritos e índices que no se crean;
- decidir con criterios concretos cuándo un modelo de documentos encaja mejor que las tablas.

**Conceptos clave:** documento, colección, MongoRepository, índice, modelo de documentos

#### El problema
Cada repartidor envía la posición GPS de sus guías cada pocos minutos, con etiquetas variables («frágil»,
«refrigerado», «contra entrega»). En PostgreSQL serían una tabla de seguimientos, otra de puntos y otra de
etiquetas, con tres `join` para mostrar un mapa que siempre se lee completo. ¿Hay un modelo que guarde ese seguimiento
como una sola unidad, y qué se pierde al elegirlo?

#### Glosario del tema

**documento**
- **Definición técnica:** registro BSON (JSON binario) con campos, subdocumentos y arreglos; en MongoDB es la unidad de lectura y escritura atómica.
- **En palabras sencillas:** una carpeta completa con todo lo de una guía adentro.
- **Dónde se rompe la comparación:** la carpeta no tiene formulario fijo: dos documentos de la misma colección pueden tener campos distintos.
- **Ejemplo:** `{"numeroGuia": "EN-4517", "puntos": [{"lat": 4.6, ...}], "etiquetas": ["refrigerado", "fragil"]}`.
- **Error típico:** usar documentos como tablas, con referencias entre ellos para todo.

**colección**
- **Definición técnica:** conjunto de documentos dentro de una base de datos MongoDB; se crea al insertar el primero.
- **En palabras sencillas:** el archivador donde van las carpetas del mismo tipo.
- **Dónde se rompe la comparación:** no exige un esquema; las reglas las pones tú (índices, validación).
- **Ejemplo:** `@Document("seguimientos")`.
- **Error típico:** confiar en que el nombre de la colección se deduce como uno espera: decláralo.

**MongoRepository**
- **Definición técnica:** interfaz de Spring Data MongoDB con CRUD y consultas derivadas, traducidas a filtros de MongoDB en vez de SQL.
- **En palabras sencillas:** el mismo archivista del Tema 1, en otro archivo.
- **Dónde se rompe la comparación:** una consulta con `@Query` escrita en JSON no se valida al arrancar.
- **Ejemplo:** `findByEtiquetasContaining("fragil")` busca en un arreglo.
- **Error típico:** escribir mal un campo en `@Query("{ 'cuidad': ?0 }")`: devuelve vacío sin error.

**índice**
- **Definición técnica:** estructura que acelera búsquedas por un campo y puede imponer unicidad; en Spring Data se declara con `@Indexed`, pero Spring Boot no lo crea si `spring.data.mongodb.auto-index-creation` no está en `true`.
- **En palabras sencillas:** el índice alfabético del archivador.
- **Dónde se rompe la comparación:** declarar el índice en el código no lo crea en la base de datos por sí solo.
- **Ejemplo:** sin la propiedad, la colección solo tiene `_id_`; con ella, `[_id_, numeroGuia]`.
- **Error típico:** creer que `@Indexed(unique = true)` impide duplicados sin verificar que el índice existe.

**modelo de documentos**
- **Definición técnica:** diseño en el que los datos que se leen juntos se guardan juntos (incrustados), en lugar de normalizarlos en tablas relacionadas.
- **En palabras sencillas:** guardar el mapa completo de una guía en su carpeta, porque siempre se mira completo.
- **Dónde se rompe la comparación:** lo que se gana en lectura se paga en consultas cruzadas y en integridad referencial.
- **Ejemplo:** el seguimiento GPS con sus puntos adentro.
- **Error típico:** elegir MongoDB «porque no hay que hacer migraciones»: el esquema sigue existiendo, solo que en el código.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo

Hay dos formas de archivar el seguimiento de una guía. La relacional reparte la información en tres archivadores:
uno para la guía, otro para cada punto GPS y otro para cada etiqueta. Para ver el mapa hay que ir a los tres. La
otra forma pone todo en una carpeta: la guía, sus puntos y sus etiquetas. Esa carpeta es un **documento**.

MongoDB guarda documentos en **colecciones**. Spring Data MongoDB ofrece un **MongoRepository** con las mismas
consultas derivadas del Tema 1, traducidas al lenguaje de MongoDB.

Lo que se gana es claro: leer el seguimiento completo es una sola operación. Lo que se pierde también: no hay claves
foráneas, ni `join` sencillos, ni un esquema que la base de datos haga cumplir. Hasta los **índices** hay que pedirlos
explícitamente.

El **modelo de documentos** encaja cuando los datos se leen juntos, cambian juntos y tienen forma variable. El
seguimiento GPS cumple las tres. Los envíos, con sus rutas compartidas y reportes cruzados, no.

##### 2. Definición formal y vocabulario

Un **documento** se guarda en BSON. Spring Data MongoDB convierte el `record` `Seguimiento` en un documento: los
componentes son campos, la lista `puntos` es un arreglo de subdocumentos y `Instant` se guarda como fecha (`$date`).
El `@Id` de tipo `String` se mapea a `_id`, un `ObjectId` generado.

La **colección** se declara con `@Document("seguimientos")`. Spring Data agrega un campo `_class` con el nombre de la
clase, para poder leer jerarquías.

Un **MongoRepository** se detecta igual que uno de JPA. Con los dos módulos presentes, Spring Data entra en modo
estricto: `EnvioRepository` va a JPA porque extiende `JpaRepository`, y `SeguimientoRepository` a MongoDB.

Las consultas derivadas producen filtros: `findByCiudadAndEstado` es `{ciudad: ?, estado: ?}`;
`findByEtiquetasContaining` busca el valor dentro del arreglo. `@Query` acepta el filtro en JSON.

Un **índice** se declara con `@Indexed`. Spring Data lo crea al arrancar solo si `auto-index-creation` está activo.

##### 3. Cómo funciona por dentro, paso a paso

Al guardar y consultar seguimientos:

1. `MongoAutoConfiguration` crea el `MongoClient` con `spring.mongodb.uri`. Spring Data crea el `MongoTemplate` y el
   contexto de mapeo, que lee las anotaciones de `Seguimiento`.
2. Si `auto-index-creation` es `true`, el contexto crea el índice único de `numeroGuia` en la colección.
3. `saveAll` convierte cada `record` con el `MappingMongoConverter` y ejecuta inserciones. MongoDB asigna `_id`.
4. `findByEtiquetasContaining("fragil")` se traduce a `{etiquetas: "fragil"}`. En MongoDB, igualar un arreglo con un
   valor busca ese valor entre sus elementos.
5. `@Query("{ 'puntos.2': { $exists: true } }")` pregunta si existe la posición 2 del arreglo: tres puntos o más.
6. Los documentos encontrados se convierten de nuevo a `record` con su constructor canónico.

```mermaid
flowchart TD
  R["record Seguimiento con List de Punto"] --> C["MappingMongoConverter"]
  C --> D["documento BSON: puntos como arreglo, Instant como date, _class"]
  D --> M["colección seguimientos"]
  Q["findByCiudadAndEstado"] --> F["filtro ciudad y estado"]
  F --> M
  I{"auto-index-creation"} -->|"true"| X["índice único numeroGuia: duplicado rechazado"]
  I -->|"sin configurar"| Y["solo _id: duplicado aceptado"]
  X --> M
  Y --> M
```

Una consulta JSON no se analiza contra el `record`. Si el campo está mal escrito (`cuidad`), MongoDB simplemente no
encuentra documentos con ese campo. No hay error de arranque como en el Tema 1.

##### 4. Reglas, variantes y casos límite

Sin `spring.data.mongodb.auto-index-creation=true`, `@Indexed(unique = true)` no crea nada. En esta edición la
colección quedó con `[_id_]` y un segundo `EN-4501` se guardó sin error: dos documentos con la misma guía. Con la
propiedad activa (y la colección recreada), los índices fueron `[_id_, numeroGuia]` y el duplicado lanzó
`DuplicateKeyException`.

Crear índices al arrancar es cómodo en desarrollo. En producción, muchos equipos los crean con una migración propia
(scripts o herramientas de migración para MongoDB), por la misma razón que Flyway: control y orden.

Un documento tiene un límite de 16 MB. Un seguimiento que crece sin fin (un punto cada minuto durante años) debe
partirse, por ejemplo un documento por guía y día.

Las operaciones sobre **un** documento son atómicas. Las que tocan varios documentos necesitan transacciones de
MongoDB, que exigen un conjunto de réplicas; el contenedor de este laboratorio es un nodo único.

Usa el modelo de documentos cuando: los datos se leen como una unidad, la forma varía entre registros y no hay
relaciones fuertes con otras entidades. Usa tablas cuando necesitas integridad referencial, consultas cruzadas
(reportes por ruta y repartidor) o transacciones entre varias entidades.

##### 5. Relación con lo que ya sabes y lo que viene

Las consultas derivadas del Tema 1 funcionan igual; cambia el lenguaje generado. Los `record` del Módulo 2 se guardan
como documentos sin anotaciones de JPA.

Los errores silenciosos de este tema recuerdan a los del Módulo 1 (claves de mapa sin corchetes): la configuración o
la consulta parecen correctas y no hay excepción. La respuesta es la misma: pruebas que fijen el comportamiento.

En la API del proyecto, el envío vive en PostgreSQL y su seguimiento GPS en MongoDB. Esa división, un almacén por
forma de dato, es la base de la persistencia políglota que retomarán los módulos de microservicios.

#### Problema resuelto 5.1
Guarda seis seguimientos con puntos y etiquetas, consúltalos por ciudad y estado, por etiqueta y por número de
puntos, muestra el documento guardado y comprueba si el índice único existe.

**Razonamiento:**
1. Un `record` con un `record` anidado para los puntos y una lista de etiquetas.
2. Consultas derivadas para los casos comunes y una `@Query` JSON para la posición del arreglo.
3. Una consulta con un campo mal escrito, a propósito, para ver el error silencioso.
4. El documento crudo y la lista de índices se leen con `MongoTemplate`, sin pasar por el mapeo.
5. Dos corridas: sin la propiedad de índices y con ella.

```java
package com.academia.envios.seguimiento;

import java.time.Instant;
import java.util.List;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

// Documento: el seguimiento GPS de una guía, con sus puntos ADENTRO (no en otra tabla)
@Document("seguimientos")
public record Seguimiento(
        @Id String id,
        @Indexed(unique = true) String numeroGuia,
        String ciudad,
        String estado,
        String repartidor,
        List<Punto> puntos,
        List<String> etiquetas) {

    public record Punto(double lat, double lon, Instant registradoEn) { }
}
```

```java
package com.academia.envios.seguimiento;

import java.util.List;
import java.util.Optional;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;

// Las mismas consultas derivadas del Tema 1, ahora traducidas a consultas de MongoDB
public interface SeguimientoRepository extends MongoRepository<Seguimiento, String> {

    Optional<Seguimiento> findByNumeroGuia(String numeroGuia);

    List<Seguimiento> findByCiudadAndEstadoOrderByNumeroGuia(String ciudad, String estado);

    List<Seguimiento> findByEtiquetasContaining(String etiqueta);

    long countByCiudad(String ciudad);

    // consulta en JSON: documentos con al menos 3 puntos (existe la posición 2 del arreglo)
    @Query("{ 'puntos.2': { $exists: true } }")
    List<Seguimiento> conTresPuntosOMas();

    // ERROR A PROPÓSITO: «cuidad» no existe en los documentos; MongoDB no se queja
    @Query("{ 'cuidad': ?0 }")
    List<Seguimiento> porCiudadMalEscrita(String ciudad);
}
```

```java
package com.academia.demos;

import java.time.Instant;
import java.util.List;

import org.bson.Document;
import org.springframework.data.mongodb.core.MongoTemplate;

import com.academia.envios.seguimiento.Seguimiento;
import com.academia.envios.seguimiento.Seguimiento.Punto;
import com.academia.envios.seguimiento.SeguimientoRepository;

// Tema 5: documentos con arreglos anidados, consultas derivadas y los índices que NO se crean solos
public class MongoDemo {

    public static void main(String[] args) {
        try (var ctx = Arranque.contexto(args)) {
            var repo = ctx.getBean(SeguimientoRepository.class);
            var mongo = ctx.getBean(MongoTemplate.class);
            repo.deleteAll();
            var t = Instant.parse("2026-11-26T13:00:00Z");
            repo.saveAll(List.of(
                    seg("EN-4501", "Bogotá", "EN_RUTA", "Camila Rojas", 3, t, "fragil"),
                    seg("EN-4502", "Bogotá", "ENTREGADO", "Camila Rojas", 5, t),
                    seg("EN-4517", "Medellín", "EN_RUTA", "Laura Gómez", 1, t, "refrigerado", "fragil"),
                    seg("EN-4525", "Cali", "EN_RUTA", "Jorge Mina", 2, t),
                    seg("EN-4526", "Cali", "EN_RUTA", "Jorge Mina", 4, t, "contra-entrega"),
                    seg("EN-4533", "Barranquilla", "CREADO", "Diana Ospino", 0, t)));

            System.out.println("documentos: " + repo.count() + " | Cali: " + repo.countByCiudad("Cali"));
            System.out.println("Cali EN_RUTA: " + repo.findByCiudadAndEstadoOrderByNumeroGuia("Cali", "EN_RUTA")
                    .stream().map(Seguimiento::numeroGuia).toList());
            System.out.println("etiqueta fragil: " + repo.findByEtiquetasContaining("fragil").stream()
                    .map(Seguimiento::numeroGuia).toList());
            System.out.println("3 puntos o más: " + repo.conTresPuntosOMas().stream().map(Seguimiento::numeroGuia).toList());
            System.out.println("consulta con campo mal escrito: " + repo.porCiudadMalEscrita("Cali"));

            Document crudo = mongo.getCollection("seguimientos").find(new Document("numeroGuia", "EN-4517")).first();
            System.out.println("documento guardado: " + crudo.toJson());
            System.out.println("índices de la colección: " + mongo.getCollection("seguimientos").listIndexes()
                    .map(i -> i.get("name")).into(new java.util.ArrayList<>()));
            try {
                repo.save(seg("EN-4501", "Bogotá", "CREADO", "Otro", 0, t));
                System.out.println("segundo EN-4501 guardado sin error: " + repo.findAll().stream()
                        .filter(s -> s.numeroGuia().equals("EN-4501")).count() + " documentos con esa guía");
            } catch (RuntimeException e) {
                System.out.println("segundo EN-4501 -> " + e.getClass().getSimpleName());
            }
        }
    }

    static Seguimiento seg(String guia, String ciudad, String estado, String repartidor, int puntos, Instant t,
                           String... etiquetas) {
        var lista = java.util.stream.IntStream.range(0, puntos)
                .mapToObj(i -> new Punto(4.60 + i * 0.01, -74.08 + i * 0.01, t.plusSeconds(600L * i))).toList();
        return new Seguimiento(null, guia, ciudad, estado, repartidor, lista, List.of(etiquetas));
    }
}
```

```text
$ java -cp $(cat build/cp.txt) com.academia.demos.MongoDemo
documentos: 6 | Cali: 2
Cali EN_RUTA: [EN-4525, EN-4526]
etiqueta fragil: [EN-4501, EN-4517]
3 puntos o más: [EN-4501, EN-4502, EN-4526]
consulta con campo mal escrito: []
documento guardado: {"_id": {"$oid": "6b07e729b47902890b87af51"}, "numeroGuia": "EN-4517", "ciudad": "Medellín", "estado": "EN_RUTA", "repartidor": "Laura Gómez", "puntos": [{"lat": 4.6, "lon": -74.08, "registradoEn": {"$date": "2026-11-26T13:00:00Z"}}], "etiquetas": ["refrigerado", "fragil"], "_class": "com.academia.envios.seguimiento.Seguimiento"}
índices de la colección: [_id_]
segundo EN-4501 guardado sin error: 2 documentos con esa guía
```

Con `--spring.data.mongodb.auto-index-creation=true`, después de borrar la colección (solo las dos últimas líneas):

```text
$ docker exec sb4-mongo mongosh seguimiento --quiet --eval 'db.seguimientos.drop()' && java -cp $(cat build/cp.txt) com.academia.demos.MongoDemo --spring.data.mongodb.auto-index-creation=true | tail -2
true
índices de la colección: [_id_, numeroGuia]
segundo EN-4501 -> DuplicateKeyException
```

```java
package com.academia.envios;

import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.context.annotation.Bean;
import org.testcontainers.mongodb.MongoDBContainer;
import org.testcontainers.utility.DockerImageName;

@TestConfiguration(proxyBeanMethods = false)
public class MongoContenedor {

    @Bean
    @ServiceConnection
    MongoDBContainer mongoContenedor() { // no «mongo»: así se llama el MongoClient de Spring Boot
        return new MongoDBContainer(DockerImageName.parse("mongo:8"));
    }
}
```

```java
package com.academia.envios.seguimiento;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.mongodb.test.autoconfigure.DataMongoTest;
import org.springframework.context.annotation.Import;

import com.academia.envios.MongoContenedor;

@DataMongoTest
@Import(MongoContenedor.class)
class SeguimientoRepositoryTest {

    @Autowired
    SeguimientoRepository repo;

    @Test
    void consultaDerivadaYArregloAnidado() {
        repo.deleteAll();
        repo.save(new Seguimiento(null, "EN-4525", "Cali", "EN_RUTA", "Jorge Mina",
                List.of(new Seguimiento.Punto(3.45, -76.53, java.time.Instant.parse("2026-11-26T13:00:00Z"))),
                List.of("fragil")));
        assertThat(repo.findByCiudadAndEstadoOrderByNumeroGuia("Cali", "EN_RUTA")).hasSize(1);
        assertThat(repo.findByEtiquetasContaining("fragil")).extracting(Seguimiento::numeroGuia).containsExactly("EN-4525");
        assertThat(repo.porCiudadMalEscrita("Cali")).isEmpty(); // el error silencioso, fijado en una prueba
    }
}
```

**Explicación por partes.**
- **Consultas:** 6 documentos, 2 de Cali; por etiqueta `fragil`, `EN-4501` y `EN-4517`; con tres puntos o más,
  `EN-4501`, `EN-4502` y `EN-4526`.
- **Campo mal escrito:** `[]`, sin error.
- **Documento:** `puntos` es un arreglo de subdocumentos, `registradoEn` es `$date`, y al final está `_class`.
- **Índices:** sin la propiedad, solo `_id_`, y el duplicado se guardó; con ella, `numeroGuia` existe y el duplicado
  falla con `DuplicateKeyException`.

> **Error común.** Confiar en `@Indexed(unique = true)` sin activar la creación de índices. La salida muestra
> `índices de la colección: [_id_]` y `segundo EN-4501 guardado sin error: 2 documentos con esa guía`. Activa
> `spring.data.mongodb.auto-index-creation` o crea el índice con una migración.

> **Error común.** Escribir mal un campo en una `@Query` JSON. `porCiudadMalEscrita("Cali")` devolvió `[]`: MongoDB
> no conoce un esquema que le diga que `cuidad` no existe. Prueba cada consulta escrita a mano.

> **Error común.** Llamar `mongo` a un bean de prueba. La primera versión de `MongoContenedor` lo hizo, y el contexto
> de prueba falló con `BeanDefinitionOverrideException: Invalid bean definition with name 'mongo'`: ese nombre ya lo
> usa el `MongoClient` de Spring Boot (Módulo 0, Tema 1: la sobrescritura está prohibida).

> **Buena práctica.** Incrusta lo que se lee junto (los puntos de un seguimiento) y referencia lo que se comparte
> (el número de guía, que también está en PostgreSQL).

> **Ingeniería de software.** Elegir MongoDB no elimina el esquema: lo mueve al código. El `record` `Seguimiento` es
> el esquema, y cambiarlo exige pensar en los documentos ya guardados.

#### Checkpoint 5.1
Si mañana cada seguimiento debe mostrar también el nombre y el teléfono actualizados del repartidor, que cambian a
menudo, ¿los incrustarías en el documento o los referenciarías?

Respuesta: los referenciaría (por ejemplo, el código de la ruta) y los leería de PostgreSQL. Incrustarlos obligaría
a actualizar miles de documentos cada vez que el repartidor cambie de teléfono.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · El contenedor
Con `sb4-mongo` en marcha (lo crea `ejecutar.sh`), prueba `docker exec sb4-mongo mongosh --quiet --eval
'db.runCommand({ping: 1})'`.

#### Paso 2 · Documento y repositorio
Escribe `Seguimiento` y `SeguimientoRepository`. Ejecuta `MongoDemo`.

#### Paso 3 · Índices
Borra la colección con `mongosh` y ejecuta `MongoDemo` con `--spring.data.mongodb.auto-index-creation=true`.

#### Paso 4 · La prueba
Escribe `SeguimientoRepositoryTest` con `@DataMongoTest` y un contenedor de MongoDB, y ejecuta `./gradlew test`.

#### Resumen
- Un **documento** guarda junto lo que se lee junto, con subdocumentos y arreglos.
- Una **colección** no impone esquema; el esquema es tu `record`.
- Un **MongoRepository** traduce consultas derivadas a filtros; las `@Query` JSON no se validan.
- Un **índice** declarado con `@Indexed` solo se crea con `auto-index-creation=true`.
- El **modelo de documentos** encaja con datos leídos como unidad y de forma variable; las relaciones fuertes piden
  tablas.

#### Ejercicio verificable 1
¿Qué devuelve `porCiudadMalEscrita("Cali")` y por qué no hay error?

Respuesta esperada: `[]`. El filtro `{'cuidad': 'Cali'}` es válido para MongoDB; simplemente ningún documento tiene
ese campo.

#### Ejercicio verificable 2
¿Qué índices tiene la colección sin la propiedad de creación automática, y cuáles con ella?

Respuesta esperada: `[_id_]` sin la propiedad; `[_id_, numeroGuia]` con ella.

#### Ejercicio verificable 3
¿Qué guías devuelve `findByEtiquetasContaining("fragil")` con los seis seguimientos de la demostración?

Respuesta esperada: `[EN-4501, EN-4517]`.

#### En el trabajo
Las empresas de logística suelen usar una base de documentos para eventos de alta frecuencia y forma variable
(posiciones, lecturas de sensores, historial de estados) y una relacional para el núcleo transaccional (envíos,
facturación). La decisión se toma por forma de acceso a los datos, no por moda, y los índices de MongoDB se versionan
igual que las migraciones de Flyway.

</details>

### Proyecto 04: envíos con JPA, migraciones y seguimiento en MongoDB

El proyecto une los cinco temas en una API: los envíos y sus rutas viven en PostgreSQL con JPA y un esquema versionado
por Flyway; el seguimiento GPS vive en MongoDB. Ningún endpoint devuelve entidades, y las consultas críticas tienen
fijado su número de sentencias en una prueba.

**Qué debe cumplir:**
1. El esquema lo crean las migraciones V1 a V3; Hibernate solo lo valida (`ddl-auto: validate`).
2. `open-in-view` está desactivado; las respuestas son DTO armados en el servicio o proyecciones.
3. `GET /api/envios/{guia}` devuelve el detalle con ruta y eventos; `GET /api/envios?ciudad=...` devuelve una página
   de `EnvioResumen` con `PagedModel`, tamaño máximo 50.
4. `POST /api/envios/{guia}/despacho` cambia el estado por comprobación sucia; repetirlo responde `409`.
5. `GET /api/seguimientos/{guia}` lee el documento de MongoDB.
6. La consulta con `JOIN FETCH` hace exactamente 1 sentencia; la prueba lo exige.
7. Las pruebas corren contra PostgreSQL y MongoDB de Testcontainers: `./gradlew test` en verde.

**La capa web:**

```java
package com.academia.envios.web;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PagedModel;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.academia.envios.repositorio.EnvioRepository;
import com.academia.envios.repositorio.EnvioResumen;
import com.academia.envios.seguimiento.Seguimiento;
import com.academia.envios.seguimiento.SeguimientoRepository;
import com.academia.envios.servicio.EnvioService;

@RestController
@RequestMapping("/api")
public class EnvioController {

    private final EnvioService servicio;
    private final EnvioRepository envios;
    private final SeguimientoRepository seguimientos;

    public EnvioController(EnvioService servicio, EnvioRepository envios, SeguimientoRepository seguimientos) {
        this.servicio = servicio;
        this.envios = envios;
        this.seguimientos = seguimientos;
    }

    // DTO armado dentro de la transacción del servicio (Tema 3)
    @GetMapping("/envios/{numeroGuia}")
    EnvioService.DetalleEnvio detalle(@PathVariable String numeroGuia) {
        return servicio.detalle(numeroGuia);
    }

    // página de DTO; PagedModel es el formato JSON estable de Spring Data para páginas
    @GetMapping("/envios")
    PagedModel<EnvioResumen> porCiudad(@RequestParam String ciudad,
                                       @RequestParam(defaultValue = "0") @Min(0) int pagina,
                                       @RequestParam(defaultValue = "10") @Min(1) @Max(50) int tamano) {
        return new PagedModel<>(envios.resumenPorCiudad(ciudad, PageRequest.of(pagina, tamano, Sort.by("numeroGuia"))));
    }

    @PostMapping("/envios/{numeroGuia}/despacho")
    EnvioService.DetalleEnvio despachar(@PathVariable String numeroGuia) {
        servicio.despachar(numeroGuia);
        return servicio.detalle(numeroGuia);
    }

    // el seguimiento GPS sale de MongoDB, no de PostgreSQL (Tema 5)
    @GetMapping("/seguimientos/{numeroGuia}")
    ResponseEntity<Seguimiento> seguimiento(@PathVariable String numeroGuia) {
        return ResponseEntity.of(seguimientos.findByNumeroGuia(numeroGuia));
    }

    // regla del dominio (Envio.despachar): solo se despacha desde CREADO
    @ExceptionHandler(IllegalStateException.class)
    ProblemDetail transicionInvalida(IllegalStateException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, e.getMessage());
    }
}
```

```java
package com.academia.envios.repositorio;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.academia.envios.dominio.Ruta;

public interface RutaRepository extends JpaRepository<Ruta, Long> {

    Optional<Ruta> findByCodigo(String codigo);
}
```

**Las pruebas JPA:**

```java
package com.academia.envios;

import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.context.annotation.Bean;
import org.testcontainers.postgresql.PostgreSQLContainer;
import org.testcontainers.utility.DockerImageName;

// PostgreSQL 17 desechable para las pruebas; Flyway aplica V1, V2 y V3 al arrancar el contexto
@TestConfiguration(proxyBeanMethods = false)
public class PostgresContenedor {

    @Bean
    @ServiceConnection
    PostgreSQLContainer postgres() {
        return new PostgreSQLContainer(DockerImageName.parse("postgres:17-alpine"));
    }
}
```

```java
package com.academia.envios.repositorio;

import static org.assertj.core.api.Assertions.assertThat;

import org.hibernate.SessionFactory;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.context.annotation.Import;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;

import com.academia.envios.PostgresContenedor;
import com.academia.envios.dominio.EstadoEnvio;
import com.academia.envios.dominio.Envio;

import jakarta.persistence.EntityManagerFactory;

// @DataJpaTest: solo JPA, Flyway y los repositorios; cada prueba termina en rollback
@DataJpaTest
@Import(PostgresContenedor.class)
class EnvioRepositoryTest {

    @Autowired
    EnvioRepository envios;

    @Autowired
    EntityManagerFactory emf;

    long sentencias(Runnable r) {
        var est = emf.unwrap(SessionFactory.class).getStatistics();
        est.setStatisticsEnabled(true);
        est.clear();
        r.run();
        return est.getPrepareStatementCount();
    }

    @Test
    void consultasDerivadas() {
        assertThat(envios.count()).isEqualTo(40);
        assertThat(envios.countByEstado(EstadoEnvio.EN_RUTA)).isEqualTo(10);
        assertThat(envios.findByCiudadDestinoAndEstadoOrderByNumeroGuia("Cali", EstadoEnvio.ENTREGADO))
                .extracting(Envio::getNumeroGuia).containsExactly("EN-4526", "EN-4530");
    }

    @Test
    void joinFetchEvitaElNMasUno() {
        assertThat(sentencias(() -> envios.conRutaPorCiudad("Bogotá").forEach(e -> e.getRuta().getRepartidor())))
                .isEqualTo(1);
    }

    @Test
    void paginaDeDtoConConteo() {
        var pagina = envios.resumenPorCiudad("Bogotá", PageRequest.of(0, 5, Sort.by("numeroGuia")));
        assertThat(pagina.getTotalElements()).isEqualTo(16);
        assertThat(pagina.getContent().getFirst().codigoRuta()).isEqualTo("R-BOG-01");
    }
}
```

```text
$ ./gradlew test 2>&1 | grep -E 'PASSED|FAILED|BUILD'
EnvioRepositoryTest > paginaDeDtoConConteo() PASSED
EnvioRepositoryTest > joinFetchEvitaElNMasUno() PASSED
EnvioRepositoryTest > consultasDerivadas() PASSED
SeguimientoRepositoryTest > consultaDerivadaYArregloAnidado() PASSED
BUILD SUCCESSFUL in 36s
```

**La API en marcha** (paso 7 de `ejecutar.sh`):

```text
$ curl -s localhost:8140/api/envios/EN-4504 | jq -c . && curl -s 'localhost:8140/api/envios?ciudad=Cali&tamano=3&pagina=1' | jq -c . && curl -s -X POST localhost:8140/api/envios/EN-4504/despacho | jq -c '{numeroGuia, estado}' && curl -s -X POST localhost:8140/api/envios/EN-4504/despacho | jq -c '{status, detail}' && curl -s localhost:8140/api/seguimientos/EN-4517 | jq -c '{numeroGuia, ciudad, puntos: (.puntos|length), etiquetas}'
{"numeroGuia":"EN-4504","estado":"CREADO","codigoRuta":"R-BOG-01","eventos":[{"tipo":"CREADO","ocurridoEn":"2026-11-25T13:04:00Z"},{"tipo":"EN_BODEGA","ocurridoEn":"2026-11-25T14:04:00Z"},{"tipo":"DESPACHADO","ocurridoEn":"2026-11-25T15:04:00Z"}]}
{"content":[{"numeroGuia":"EN-4528","ciudadDestino":"Cali","pesoKg":0.50,"estado":"CREADO","codigoRuta":"R-CAL-01","repartidor":"Jorge Mina"},{"numeroGuia":"EN-4529","ciudadDestino":"Cali","pesoKg":1.60,"estado":"EN_RUTA","codigoRuta":"R-CAL-01","repartidor":"Jorge Mina"},{"numeroGuia":"EN-4530","ciudadDestino":"Cali","pesoKg":2.70,"estado":"ENTREGADO","codigoRuta":"R-CAL-01","repartidor":"Jorge Mina"}],"page":{"size":3,"number":1,"totalElements":9,"totalPages":3}}
{"numeroGuia":"EN-4504","estado":"EN_RUTA"}
{"status":409,"detail":"EN-4504 no se puede despachar desde EN_RUTA"}
{"numeroGuia":"EN-4517","ciudad":"Medellín","puntos":1,"etiquetas":["refrigerado","fragil"]}
```

Lo que escribió la aplicación al arrancar (sin fecha ni hilo):

```text
$ grep -E 'Hibernate ORM core|HikariPool|Successfully validated|Schema .* is up to date|Multiple Spring Data|repository interfaces|open-in-view' build/app.log | sed -E 's/^.*(INFO|WARN) [0-9]+ --- \[sb4\] \[ *[a-z]*\] //' | cut -c1-220
.s.d.r.c.RepositoryConfigurationDelegate : Multiple Spring Data modules found, entering strict repository configuration mode
.s.d.r.c.RepositoryConfigurationDelegate : Finished Spring Data repository scanning in 180 ms. Found 2 JPA repository interfaces.
.s.d.r.c.RepositoryConfigurationDelegate : Multiple Spring Data modules found, entering strict repository configuration mode
com.zaxxer.hikari.HikariDataSource       : HikariPool-1 - Starting...
com.zaxxer.hikari.pool.HikariPool        : HikariPool-1 - Added connection org.postgresql.jdbc.PgConnection@75ad30c1
com.zaxxer.hikari.HikariDataSource       : HikariPool-1 - Start completed.
o.f.core.internal.command.DbValidate     : Successfully validated 3 migrations (execution time 00:00.237s)
o.f.core.internal.command.DbMigrate      : Schema "public" is up to date. No migration necessary.
org.hibernate.orm.core                   : HHH000001: Hibernate ORM core version 7.4.15.Final
2026-11-26T03:02:27.042-05:00  INFO 31382 --- [sb4] [ionShutdownHook] com.zaxxer.hikari.HikariDataSource       : HikariPool-1 - Shutdown initiated...
2026-11-26T03:02:27.061-05:00  INFO 31382 --- [sb4] [ionShutdownHook] com.zaxxer.hikari.HikariDataSource       : HikariPool-1 - Shutdown completed.
```

**Tabla de pruebas con evidencia real:**

| # | Requisito | Cómo se comprobó | Resultado |
|---|---|---|---|
| 1 | Esquema por Flyway | `t4-flyway`, `t4-historial`, registro de arranque | 3 migraciones aplicadas; luego `Schema "public" is up to date` |
| 2 | Sin entidades en HTTP | `GET /api/envios/EN-4504` | `DetalleEnvio` con ruta `R-BOG-01` y 3 eventos |
| 3 | Página de DTO | `GET /api/envios?ciudad=Cali&tamano=3&pagina=1` | `EN-4528`, `EN-4529`, `EN-4530` con `codigoRuta` y `repartidor` |
| 4 | Despacho y `409` | dos `POST .../EN-4504/despacho` | `EN_RUTA`; luego `409` `EN-4504 no se puede despachar desde EN_RUTA` |
| 5 | Seguimiento en MongoDB | `GET /api/seguimientos/EN-4517` | `Medellín`, 1 punto, etiquetas `refrigerado` y `fragil` |
| 6 | `JOIN FETCH` = 1 | `joinFetchEvitaElNMasUno` | `PASSED` |
| 7 | Pruebas | `./gradlew test` | 4 `PASSED`, `BUILD SUCCESSFUL` |

El registro muestra también `Multiple Spring Data modules found, entering strict repository configuration mode`: con
JPA y MongoDB en el mismo proyecto, Spring Data asigna cada repositorio según la interfaz que extiende.

**Entregables:**
- El proyecto `sb4` con `scripts/ejecutar.sh` ejecutado completo y `./gradlew test` en verde.
- Una migración `V4__firma_de_entrega.sql` que agregue `firmado_por` a `envio`, el campo en la entidad y la prueba de
  que `EsquemaDesalineadoApp` ya no falla con esa columna.
- Un endpoint `GET /api/rutas/{codigo}/envios` paginado con proyección DTO y una prueba que fije su número de
  sentencias en 2.
- `spring.data.mongodb.auto-index-creation: true` en `application.yml` y una prueba que demuestre que un segundo
  seguimiento con la misma guía lanza `DuplicateKeyException`.
- Al terminar: `docker rm -f sb4-pg sb4-mongo`.
