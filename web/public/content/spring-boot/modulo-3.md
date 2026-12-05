# Módulo 3: Acceso a datos con JDBC

**Entorno comprobado para esta edición (2026-11-26):** Linux x86_64 (Ubuntu 24.04, 2 núcleos, máquina compartida),
OpenJDK 25.0.5.1, Gradle 9.9.2, Spring Boot 4.2.0, Spring Framework 7.1.0, HikariCP 7.1.0, controlador JDBC de
PostgreSQL 42.7.14, PostgreSQL 17.12 en Docker (imagen oficial `postgres:17-alpine`, contenedor `sb3-pg` en el puerto
54130) y Testcontainers 2.0.5 para las pruebas. Todo se ejecutó en `~/labs/spring/sb3`: cinco programas de
demostración contra PostgreSQL real, un pool agotado a propósito, seis escenarios de transacciones con el registro
del gestor de transacciones, 7 pruebas contra un PostgreSQL desechable y la API con `curl`. Límite honesto: los
tiempos del pool (1 000 ms, 2 000 ms) dependen de la carga de la máquina; los identificadores (`id=7`) se repiten
porque el esquema se recrea en cada arranque.

Hasta ahora los envíos vivían en memoria y desaparecían al apagar la aplicación. Este módulo los guarda en
PostgreSQL con SQL escrito por ti: sin ORM, sin magia. Verás cómo Spring abre y presta conexiones, cómo convierte
filas en objetos, cómo traduce los errores de la base de datos y, lo más importante, cómo agrupa varias escrituras
en una transacción que se confirma completa o no se confirma.

**Al terminar este módulo podrás:**
- configurar un `DataSource` con HikariCP y explicar qué pasa cuando el pool se agota;
- escribir un DAO con `JdbcTemplate` y otro con `JdbcClient`, con parámetros enlazados y mapeo de filas;
- leer las excepciones `DataAccessException` que Spring obtiene de los códigos de error de PostgreSQL;
- delimitar transacciones con `@Transactional`, predecir cuándo hay *rollback* y cuándo no;
- probar el acceso a datos contra un PostgreSQL real con Testcontainers.

**Esquema del módulo:**
1. `DataSource`, `JdbcTemplate` y DAO.
2. `JdbcClient`: la API fluida de Spring para SQL explícito.
3. `@Transactional`, *rollback* y límites de transacción.
4. Proyecto 03: envíos persistentes con eventos en una sola transacción.

**Qué necesitas saber antes:** proxies y autoinvocación (Módulo 0, Tema 5); hilos virtuales (Módulo 0, Tema 7);
`application.yml` y variables de entorno (Módulo 1, Tema 2); capas (Módulo 1, Tema 3); `ProblemDetail` (Módulo 2,
Tema 3); JDBC, `PreparedStatement` y DAO en Java puro (Java, Módulo 17, Tema 1); transacciones, ACID y aislamiento
(Java, Módulo 17, Tema 2); `BigDecimal` (Java, Módulo 19, Tema 3). Necesitas Docker para PostgreSQL y SQL básico
(`SELECT`, `INSERT`, `UPDATE`, `GROUP BY`).

**Qué no se repite:** la API JDBC en sí (`Connection`, `ResultSet`), ACID y niveles de aislamiento (Java, Módulo 17);
DTOs y validación (Módulo 2). Tampoco hay ORM: JPA e Hibernate llegan en el Módulo 4, y Flyway también.

**Prepara el proyecto:** crea el proyecto con JDBC, PostgreSQL y Testcontainers, y arranca PostgreSQL 17:

```text
$ cd ~/labs/spring
$ curl -s https://start.spring.io/starter.zip -d type=gradle-project-kotlin -d language=java -d bootVersion=4.2.0 -d javaVersion=25 -d groupId=com.academia -d artifactId=sb3 -d name=sb3 -d packageName=com.academia.envios -d dependencies=web,validation,actuator,jdbc,postgresql,testcontainers -o sb3.zip && unzip -q -o sb3.zip -d sb3 && rm sb3.zip && sed -n '/^dependencies/,/^}/p' sb3/build.gradle.kts
dependencies {
	implementation("org.springframework.boot:spring-boot-starter-actuator")
	implementation("org.springframework.boot:spring-boot-starter-jdbc")
	implementation("org.springframework.boot:spring-boot-starter-validation")
	implementation("org.springframework.boot:spring-boot-starter-webmvc")
	runtimeOnly("org.postgresql:postgresql")
	testImplementation("org.springframework.boot:spring-boot-starter-actuator-test")
	testImplementation("org.springframework.boot:spring-boot-starter-jdbc-test")
	testImplementation("org.springframework.boot:spring-boot-starter-validation-test")
	testImplementation("org.springframework.boot:spring-boot-starter-webmvc-test")
	testImplementation("org.springframework.boot:spring-boot-testcontainers")
	testImplementation("org.testcontainers:testcontainers-junit-jupiter")
	testImplementation("org.testcontainers:testcontainers-postgresql")
	testRuntimeOnly("org.junit.platform:junit-platform-launcher")
}
```

```text
$ docker run -d --name sb3-pg -p 54130:5432 -e POSTGRES_DB=envios -e POSTGRES_USER=envios -e POSTGRES_PASSWORD=envios-local postgres:17-alpine && sleep 4 && docker exec sb3-pg pg_isready -U envios -d envios && docker exec sb3-pg psql -U envios -d envios -tAc 'select version()'
e684c247519c95260cc0e0fd3a412c90a50488a766c349c70fa63c91421fc8a8
/run/postgresql:5432 - accepting connections
PostgreSQL 17.12 on x86_64-pc-linux-musl, compiled by gcc (Alpine 15.2.0) 15.2.0, 64-bit
```

El laboratorio agrega a `build.gradle.kts` la tarea `demo` de los módulos anteriores:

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
	implementation("org.springframework.boot:spring-boot-starter-jdbc")
	implementation("org.springframework.boot:spring-boot-starter-validation")
	implementation("org.springframework.boot:spring-boot-starter-webmvc")
	runtimeOnly("org.postgresql:postgresql")
	testImplementation("org.springframework.boot:spring-boot-starter-actuator-test")
	testImplementation("org.springframework.boot:spring-boot-starter-jdbc-test")
	testImplementation("org.springframework.boot:spring-boot-starter-validation-test")
	testImplementation("org.springframework.boot:spring-boot-starter-webmvc-test")
	testImplementation("org.springframework.boot:spring-boot-testcontainers")
	testImplementation("org.testcontainers:testcontainers-junit-jupiter")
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
```

```properties
# memoria acotada para el daemon de Gradle (máquina compartida: 2 CPU y 7 GB)
org.gradle.jvmargs=-Xmx768m
org.gradle.daemon.idletimeout=600000
```

```yaml
spring:
  application:
    name: sb3
  datasource:
    # PostgreSQL 17 en Docker (contenedor sb3-pg); en producción, todo esto llega por variables de entorno
    url: ${ENVIOS_DB_URL:jdbc:postgresql://localhost:54130/envios}
    username: ${ENVIOS_DB_USUARIO:envios}
    password: ${ENVIOS_DB_CLAVE:envios-local}
    hikari:
      pool-name: envios-pool
      maximum-pool-size: 10
      # milisegundos como número: Hikari no entiende «3s» (ver Error común del Tema 1)
      connection-timeout: 3000
  mvc:
    problemdetails:
      enabled: true
  sql:
    init:
      # ejecuta schema.sql y data.sql en cada arranque (en el Módulo 4 esto lo hará Flyway)
      mode: always
server:
  port: 8130
```

El esquema se recrea en cada arranque con `schema.sql` y `data.sql` (seis envíos de ejemplo):

```sql
-- Esquema del módulo: se recrea en cada arranque para que los ejemplos den siempre lo mismo
DROP TABLE IF EXISTS evento_envio;
DROP TABLE IF EXISTS envio;

CREATE TABLE envio (
    id              BIGSERIAL PRIMARY KEY,
    numero_guia     VARCHAR(10)   NOT NULL UNIQUE,
    ciudad_destino  VARCHAR(40)   NOT NULL,
    peso_kg         NUMERIC(6, 2) NOT NULL CHECK (peso_kg > 0),
    valor_declarado NUMERIC(12, 0) NOT NULL CHECK (valor_declarado >= 0),
    estado          VARCHAR(12)   NOT NULL DEFAULT 'CREADO',
    creado_en       TIMESTAMPTZ   NOT NULL DEFAULT now()
);

CREATE TABLE evento_envio (
    id          BIGSERIAL PRIMARY KEY,
    envio_id    BIGINT       NOT NULL REFERENCES envio (id),
    tipo        VARCHAR(20)  NOT NULL,
    detalle     VARCHAR(200) NOT NULL,
    ocurrido_en TIMESTAMPTZ  NOT NULL DEFAULT now()
);
```

```sql
INSERT INTO envio (numero_guia, ciudad_destino, peso_kg, valor_declarado, estado, creado_en) VALUES
    ('EN-4471', 'Bogotá',       2.50, 180000, 'CREADO',    '2026-11-25 08:10:00-05'),
    ('EN-4472', 'Cali',         1.00,  90000, 'EN_RUTA',   '2026-11-25 08:40:00-05'),
    ('EN-4473', 'Medellín',     4.20, 250000, 'CREADO',    '2026-11-25 09:05:00-05'),
    ('EN-4474', 'Cali',         0.80,  45000, 'ENTREGADO', '2026-11-25 09:30:00-05'),
    ('EN-4475', 'Barranquilla', 6.00, 320000, 'CREADO',    '2026-11-25 10:15:00-05'),
    ('EN-4476', 'Bogotá',       1.30,  70000, 'EN_RUTA',   '2026-11-25 11:00:00-05');
```

## Aprende construyendo

### Tema 1: DataSource, JdbcTemplate y DAO · Intermedio · 60 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- explicar qué es un `DataSource`, qué hace el pool HikariCP y cómo lo configura Spring Boot;
- escribir un DAO con `JdbcTemplate`, `RowMapper` y parámetros `?`;
- demostrar por qué concatenar texto en SQL permite inyección;
- leer `DuplicateKeyException`, `DataIntegrityViolationException`, `EmptyResultDataAccessException` y el error de pool
  agotado.

**Conceptos clave:** DataSource, pool de conexiones, JdbcTemplate, RowMapper, DAO, DataAccessException

#### El problema
Cada vez que la API registra un envío necesita hablar con PostgreSQL. Abrir una conexión nueva por petición cuesta
decenas de milisegundos (red, autenticación, sesión) y, con cien repartidores a la vez, la base de datos rechaza
conexiones. Además, el código JDBC puro repite en cada método el mismo ritual: abrir, preparar, recorrer, cerrar y
traducir `SQLException`. ¿Quién administra las conexiones, quién hace el ritual y cómo se escribe el SQL sin abrir
la puerta a una inyección?

#### Glosario del tema

**DataSource**
- **Definición técnica:** interfaz de `javax.sql` que entrega conexiones (`getConnection()`); Spring Boot crea una implementación a partir de `spring.datasource.*`, por defecto `HikariDataSource`.
- **En palabras sencillas:** la ventanilla donde pides una línea telefónica hacia la base de datos.
- **Dónde se rompe la comparación:** la «línea» que recibes casi nunca es nueva: es prestada y la devuelves al cerrarla.
- **Ejemplo:** `DataSource: com.zaxxer.hikari.HikariDataSource (pool envios-pool, máximo 10 conexiones ...)`.
- **Error típico:** crear un `DriverManager.getConnection(...)` a mano dentro de un servicio: no usa el pool ni las transacciones de Spring.

**pool de conexiones**
- **Definición técnica:** conjunto de conexiones físicas abiertas de antemano que se prestan y devuelven; HikariCP 7.1 limita su tamaño (`maximum-pool-size`, 10 por defecto) y el tiempo de espera de un préstamo (`connection-timeout`).
- **En palabras sencillas:** un parqueadero con diez motos: el repartidor toma una, la usa y la devuelve.
- **Dónde se rompe la comparación:** si las diez están ocupadas, el siguiente espera; pasado el límite, se va con un error.
- **Ejemplo:** `conexión: HikariProxyConnection`: un envoltorio que al `close()` devuelve la conexión al pool.
- **Error típico:** escribir `connection-timeout: 3s`: Hikari espera un número de milisegundos y el arranque falla.

**JdbcTemplate**
- **Definición técnica:** clase central de Spring JDBC que ejecuta SQL con `PreparedStatement`, enlaza parámetros, recorre el `ResultSet`, cierra los recursos y traduce `SQLException` a `DataAccessException`.
- **En palabras sencillas:** un ayudante que hace el ritual de JDBC; tú solo le das el SQL y qué hacer con cada fila.
- **Dónde se rompe la comparación:** el ayudante no escribe el SQL; si el SQL está mal, falla igual.
- **Ejemplo:** `jdbc.query("SELECT * FROM envio WHERE ciudad_destino = ?", FILA_A_ENVIO, ciudad)`.
- **Error típico:** usar `queryForObject` para una búsqueda que puede no encontrar nada: lanza `EmptyResultDataAccessException`.

**RowMapper**
- **Definición técnica:** interfaz funcional `RowMapper<T>` con `mapRow(ResultSet, int)`, que convierte la fila actual en un objeto.
- **En palabras sencillas:** la plantilla que dice qué columna va en qué casilla del objeto.
- **Dónde se rompe la comparación:** se llama una vez por fila; no debe mover el cursor del `ResultSet`.
- **Ejemplo:** `FILA_A_ENVIO` arma un `Envio` con `rs.getString("numero_guia")` y `rs.getObject("creado_en", OffsetDateTime.class)`.
- **Error típico:** leer `NUMERIC` con `getDouble`: un valor como `0.1` deja de ser exacto; usa `getBigDecimal`.

**DAO**
- **Definición técnica:** *Data Access Object*: objeto que encapsula el acceso a una tabla o agregado detrás de una interfaz, de modo que la capa de servicio no ve SQL.
- **En palabras sencillas:** el archivista: tú pides «el envío EN-4473» y él sabe en qué cajón buscar.
- **Dónde se rompe la comparación:** el archivista no decide reglas del negocio; solo guarda y entrega.
- **Ejemplo:** `EnvioDao` con dos implementaciones: `EnvioDaoJdbcTemplate` y `EnvioDaoJdbcClient`.
- **Error típico:** poner reglas («si está entregado no se puede cambiar») dentro del DAO.

**DataAccessException**
- **Definición técnica:** raíz de la jerarquía no comprobada de excepciones de acceso a datos de Spring; las subclases (`DuplicateKeyException`, `DataIntegrityViolationException`, `BadSqlGrammarException`…) se eligen a partir del código SQLSTATE del error.
- **En palabras sencillas:** un idioma común para los errores de cualquier base de datos.
- **Dónde se rompe la comparación:** el mensaje original sigue siendo el de PostgreSQL; se lee con `getMostSpecificCause()`.
- **Ejemplo:** una guía repetida produce `DuplicateKeyException` con la causa `duplicate key value violates unique constraint "envio_numero_guia_key"`.
- **Error típico:** atrapar `SQLException` en el servicio: Spring ya la convirtió y nunca llega con ese tipo.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo

Piensa en una flota de motos para hablar con la bodega central. Comprar una moto por cada entrega sería carísimo y
lento. La empresa mantiene un parqueadero con diez motos: el repartidor toma una, hace su viaje y la devuelve. Eso
es un **pool de conexiones**, y la ventanilla donde pides la moto es el **DataSource**.

Con la moto en la mano todavía hay un ritual: preparar el pedido, recorrer la respuesta, devolver la moto aunque algo
salga mal. **JdbcTemplate** hace ese ritual por ti. Tú le das el SQL y un **RowMapper**, la plantilla que convierte
cada fila en un objeto.

El **DAO** es el archivista de la bodega. La capa de servicio le pide envíos por guía o por ciudad, y él sabe el SQL.
Si mañana el SQL cambia, el servicio no se entera.

Cuando la base de datos protesta (guía repetida, peso cero), Spring traduce la queja a una
**DataAccessException** con nombre propio. Y si el SQL se arma pegando textos, cualquiera puede escribir su propia
consulta: por eso los valores viajan como parámetros.

##### 2. Definición formal y vocabulario

Spring Boot crea el **DataSource** con la autoconfiguración de `spring-boot-jdbc`. Lee `spring.datasource.url`,
`username` y `password`, y como HikariCP está en el *classpath*, crea un `HikariDataSource`. Las propiedades
`spring.datasource.hikari.*` se aplican directamente al objeto de Hikari.

El **pool de conexiones** de HikariCP abre conexiones físicas al arrancar. `getConnection()` entrega un
`HikariProxyConnection`, y su `close()` devuelve la física al pool en vez de cerrarla.

**JdbcTemplate** también lo crea Spring Boot, con ese `DataSource`. Sus métodos principales son `query` (varias
filas), `queryForObject` (exactamente una), `update` (escrituras) y `batchUpdate`.

Un **RowMapper** recibe el `ResultSet` ya posicionado en una fila. El **DAO** es un `@Repository` que usa
`JdbcTemplate` y expone métodos del dominio.

Las **DataAccessException** salen de un `SQLExceptionTranslator`. Para PostgreSQL, Spring usa el código SQLSTATE:
`23505` es violación de unicidad, `23514` violación de `CHECK`, `42703` columna inexistente.

##### 3. Cómo funciona por dentro, paso a paso

Así se ejecuta `dao.porCiudad("Cali")` con `JdbcTemplate`:

1. `JdbcTemplate` pide una conexión con `DataSourceUtils.getConnection`. Si hay una transacción activa en el hilo
   (Tema 3), usa la de la transacción; si no, pide una al pool.
2. HikariCP entrega una conexión libre. Si no hay y el pool no llegó al máximo, abre otra. Si llegó al máximo, el hilo
   espera hasta `connection-timeout`.
3. Prepara `SELECT * FROM envio WHERE ciudad_destino = ? ORDER BY numero_guia` como `PreparedStatement` y enlaza el
   parámetro con `setString(1, "Cali")`.
4. PostgreSQL ejecuta la consulta y devuelve filas. El valor del parámetro nunca se interpreta como SQL.
5. `JdbcTemplate` recorre el `ResultSet` y llama al `RowMapper` por cada fila.
6. En un bloque `finally` cierra el `ResultSet`, el `PreparedStatement` y la conexión; esto último la devuelve al
   pool.
7. Si algo falla, toma la `SQLException`, lee su SQLSTATE y lanza la `DataAccessException` correspondiente.

```mermaid
flowchart TD
  D["EnvioDaoJdbcTemplate.porCiudad"] --> T["JdbcTemplate.query"]
  T --> P{"¿conexión libre en envios-pool?"}
  P -->|"sí"| C["HikariProxyConnection"]
  P -->|"no, pool lleno"| W["esperar hasta connection-timeout"]
  W -->|"se liberó una"| C
  W -->|"se agotó la espera"| E1["SQLTransientConnectionException"]
  C --> S["PreparedStatement con ? enlazado"]
  S --> R["ResultSet: RowMapper por fila"]
  R --> F["finally: cerrar y devolver la conexión"]
  S -->|"SQLException con SQLSTATE"| X["traducción a DataAccessException"]
```

El `GeneratedKeyHolder` del método `insertar` merece una nota. Con `RETURN_GENERATED_KEYS`, el controlador de
PostgreSQL devuelve **todas** las columnas de la fila insertada. Por eso el código busca la clave `"id"` en el mapa y
no usa `getKey()`, que espera una sola columna.

##### 4. Reglas, variantes y casos límite

`spring.datasource.hikari.connection-timeout` es un `long` de milisegundos. A diferencia de muchas propiedades de
Spring Boot, no acepta `3s`: el *setter* de Hikari recibe un número y el enlace falla. El valor por defecto de Hikari
es 30 000 ms.

El pool tiene un tamaño fijo. Con `maximum-pool-size=2` y tres consultas simultáneas de 2 s, la tercera espera; con
una espera máxima de 1 000 ms, falla con `Connection is not available, request timed out after 1002ms (total=2,
active=2, idle=0, waiting=0)`. Los hilos virtuales del Módulo 0 no cambian esto: el límite es el pool.

`queryForObject` exige exactamente una fila. Con cero lanza `EmptyResultDataAccessException: Incorrect result size:
expected 1, actual 0`. Para búsquedas que pueden fallar, usa `query` y toma el primero, como `buscarPorGuia`.

Los tipos importan. `NUMERIC(6,2)` se lee con `getBigDecimal` y conserva `4.20`. `TIMESTAMPTZ` se lee con
`getObject(..., OffsetDateTime.class)`; el controlador lo devuelve en UTC (`2026-11-25T14:05Z` para las 09:05 de
Bogotá).

Concatenar valores en el SQL convierte datos en código. El texto `x' OR '1'='1` hace que la condición sea siempre
verdadera. Con `?`, el mismo texto es solo un valor que no coincide con ninguna ciudad.

`@Repository` agrega un proxy de traducción de excepciones (`PersistenceExceptionTranslationPostProcessor`). Por eso
el DAO aparece como `EnvioDaoJdbcClient$$SpringCGLIB$$0` en el Tema 2.

##### 5. Relación con lo que ya sabes y lo que viene

En Java, Módulo 17, Tema 1 escribiste un DAO con `PreparedStatement` y *try-with-resources*. `JdbcTemplate` es ese
mismo código, escrito una vez dentro de Spring. En el Módulo 0, Checkpoint 7.1, se anticipó que un pool de 10
conexiones limita a 100 hilos virtuales: aquí lo ves con números.

La configuración del `DataSource` sigue las reglas del Módulo 1: en producción, URL, usuario y clave llegan por
variables de entorno (`ENVIOS_DB_URL`…). Las `DataAccessException` se traducen a HTTP con un `@ExceptionHandler`, como
en el Módulo 2.

El Tema 2 escribe el mismo DAO con `JdbcClient`. El Tema 3 muestra cómo `JdbcTemplate` comparte la conexión de una
transacción, el paso 1 de esta sección.

#### Problema resuelto 1.1
Escribe el DAO de envíos con `JdbcTemplate`, inspecciona el `DataSource` que creó Spring Boot y provoca los errores
más comunes: inyección, guía repetida, restricción `CHECK`, columna inexistente y pool agotado.

**Razonamiento:**
1. La interfaz `EnvioDao` define lo que el servicio necesita; la implementación usa `?` en cada consulta.
2. Un `RowMapper` estático reutilizable convierte filas en el `record` `Envio`, con los tipos exactos.
3. Para el error de inyección hace falta un método inseguro, marcado como tal, para comparar.
4. Las restricciones `UNIQUE` y `CHECK` del esquema son las que dispararán los errores traducidos.
5. El pool agotado se provoca con `pg_sleep(2)` en tres hilos y un pool de dos conexiones.

```java
package com.academia.envios.dominio;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

// Una fila de la tabla envio, tal como la leemos de PostgreSQL
public record Envio(Long id, String numeroGuia, String ciudadDestino, BigDecimal pesoKg, BigDecimal valorDeclarado,
                    String estado, OffsetDateTime creadoEn) {
}
```

```java
package com.academia.envios.dominio;

import java.math.BigDecimal;

// Datos para insertar: sin id ni fecha, que los pone la base de datos
public record NuevoEnvio(String numeroGuia, String ciudadDestino, BigDecimal pesoKg, BigDecimal valorDeclarado) {
}
```

```java
package com.academia.envios.dao;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import com.academia.envios.dominio.Envio;
import com.academia.envios.dominio.NuevoEnvio;

// DAO: el contrato de acceso a la tabla envio. El servicio no ve SQL.
public interface EnvioDao {

    Envio insertar(NuevoEnvio nuevo);

    Optional<Envio> buscarPorGuia(String numeroGuia);

    List<Envio> porCiudad(String ciudad);

    Map<String, Long> contarPorEstado();

    int cambiarEstado(String numeroGuia, String estadoNuevo);
}
```

```java
package com.academia.envios.dao;

import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.time.OffsetDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.stereotype.Repository;

import com.academia.envios.dominio.Envio;
import com.academia.envios.dominio.NuevoEnvio;

// DAO con JdbcTemplate: SQL explícito, parámetros con «?» y un RowMapper escrito a mano
@Repository("envioDaoJdbcTemplate")
public class EnvioDaoJdbcTemplate implements EnvioDao {

    // convierte la fila actual del ResultSet en un Envio
    static final RowMapper<Envio> FILA_A_ENVIO = (ResultSet rs, int n) -> new Envio(
            rs.getLong("id"), rs.getString("numero_guia"), rs.getString("ciudad_destino"),
            rs.getBigDecimal("peso_kg"), rs.getBigDecimal("valor_declarado"), rs.getString("estado"),
            rs.getObject("creado_en", OffsetDateTime.class));

    private final JdbcTemplate jdbc;

    public EnvioDaoJdbcTemplate(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    public Envio insertar(NuevoEnvio nuevo) {
        var llaves = new GeneratedKeyHolder();
        jdbc.update(conexion -> {
            PreparedStatement ps = conexion.prepareStatement("""
                    INSERT INTO envio (numero_guia, ciudad_destino, peso_kg, valor_declarado)
                    VALUES (?, ?, ?, ?)""", Statement.RETURN_GENERATED_KEYS);
            ps.setString(1, nuevo.numeroGuia());
            ps.setString(2, nuevo.ciudadDestino());
            ps.setBigDecimal(3, nuevo.pesoKg());
            ps.setBigDecimal(4, nuevo.valorDeclarado());
            return ps;
        }, llaves);
        // PostgreSQL devuelve TODAS las columnas de la fila insertada; tomamos el id
        long id = ((Number) llaves.getKeys().get("id")).longValue();
        return jdbc.queryForObject("SELECT * FROM envio WHERE id = ?", FILA_A_ENVIO, id);
    }

    @Override
    public Optional<Envio> buscarPorGuia(String numeroGuia) {
        List<Envio> filas = jdbc.query("SELECT * FROM envio WHERE numero_guia = ?", FILA_A_ENVIO, numeroGuia);
        return filas.stream().findFirst();
    }

    @Override
    public List<Envio> porCiudad(String ciudad) {
        return jdbc.query("SELECT * FROM envio WHERE ciudad_destino = ? ORDER BY numero_guia", FILA_A_ENVIO, ciudad);
    }

    @Override
    public Map<String, Long> contarPorEstado() {
        Map<String, Long> conteo = new LinkedHashMap<>();
        jdbc.query("SELECT estado, count(*) AS n FROM envio GROUP BY estado ORDER BY estado",
                (ResultSet rs) -> { conteo.put(rs.getString("estado"), rs.getLong("n")); });
        return conteo;
    }

    @Override
    public int cambiarEstado(String numeroGuia, String estadoNuevo) {
        return jdbc.update("UPDATE envio SET estado = ? WHERE numero_guia = ?", estadoNuevo, numeroGuia);
    }

    // SOLO para el Tema 1: concatenar texto en el SQL. Nunca hagas esto.
    public List<Envio> porCiudadInseguro(String ciudad) {
        return jdbc.query("SELECT * FROM envio WHERE ciudad_destino = '" + ciudad + "' ORDER BY numero_guia",
                FILA_A_ENVIO);
    }

    static Envio leer(ResultSet rs) throws SQLException {
        return FILA_A_ENVIO.mapRow(rs, 0);
    }
}
```

```java
package com.academia.demos;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.WebApplicationType;
import org.springframework.context.ConfigurableApplicationContext;

import com.academia.envios.Sb3Application;

// Arranca el contexto de la aplicación sin servidor web, con poco ruido en la consola
final class Arranque {

    private Arranque() {
    }

    static ConfigurableApplicationContext contexto(String... extra) {
        var app = new SpringApplication(Sb3Application.class);
        app.setWebApplicationType(WebApplicationType.NONE);
        var args = new java.util.ArrayList<>(java.util.List.of("--spring.main.banner-mode=off", "--logging.level.root=warn"));
        args.addAll(java.util.List.of(extra));
        return app.run(args.toArray(String[]::new));
    }
}
```

```java
package com.academia.demos;

import java.math.BigDecimal;

import javax.sql.DataSource;

import org.springframework.jdbc.core.JdbcTemplate;

import com.academia.envios.dao.EnvioDaoJdbcTemplate;
import com.academia.envios.dominio.NuevoEnvio;
import com.zaxxer.hikari.HikariDataSource;

// Tema 1: DataSource, pool de conexiones, JdbcTemplate y DAO
public class JdbcTemplateDemo {

    public static void main(String[] args) throws Exception {
        try (var ctx = Arranque.contexto()) {
            DataSource ds = ctx.getBean(DataSource.class);
            if (ds instanceof HikariDataSource hikari) {
                System.out.println("DataSource: " + ds.getClass().getName() + " (pool " + hikari.getPoolName()
                        + ", máximo " + hikari.getMaximumPoolSize() + " conexiones, espera máx. "
                        + hikari.getConnectionTimeout() + " ms)");
            }
            try (var conexion = ds.getConnection()) {
                System.out.println("conexión: " + conexion.getClass().getSimpleName() + " -> "
                        + conexion.getMetaData().getDatabaseProductName() + " "
                        + conexion.getMetaData().getDatabaseProductVersion());
            }
            var dao = ctx.getBean(EnvioDaoJdbcTemplate.class);
            System.out.println("Cali: " + dao.porCiudad("Cali").stream().map(e -> e.numeroGuia() + "/" + e.estado()).toList());
            System.out.println("EN-4473: " + dao.buscarPorGuia("EN-4473").orElseThrow());
            System.out.println("por estado: " + dao.contarPorEstado());
            var nuevo = dao.insertar(new NuevoEnvio("EN-4477", "Medellín", new BigDecimal("3.10"), new BigDecimal("150000")));
            System.out.println("insertado: id=" + nuevo.id() + " " + nuevo.numeroGuia() + " estado=" + nuevo.estado()
                    + " creadoEn=" + nuevo.creadoEn());
            System.out.println("filas cambiadas: " + dao.cambiarEstado("EN-4477", "EN_RUTA"));
            var jdbc = ctx.getBean(JdbcTemplate.class);
            System.out.println("total en la tabla: " + jdbc.queryForObject("SELECT count(*) FROM envio", Long.class));
        }
    }
}
```

```text
$ ./gradlew -q demo -Pclase=com.academia.demos.JdbcTemplateDemo
DataSource: com.zaxxer.hikari.HikariDataSource (pool envios-pool, máximo 10 conexiones, espera máx. 3000 ms)
conexión: HikariProxyConnection -> PostgreSQL 17.12
Cali: [EN-4472/EN_RUTA, EN-4474/ENTREGADO]
EN-4473: Envio[id=3, numeroGuia=EN-4473, ciudadDestino=Medellín, pesoKg=4.20, valorDeclarado=250000, estado=CREADO, creadoEn=2026-11-25T14:05Z]
por estado: {CREADO=3, ENTREGADO=1, EN_RUTA=2}
insertado: id=7 EN-4477 estado=CREADO creadoEn=2026-11-26T07:32:05.076350Z
filas cambiadas: 1
total en la tabla: 7
```

```java
package com.academia.demos;

import java.math.BigDecimal;

import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;

import com.academia.envios.dao.EnvioDaoJdbcTemplate;
import com.academia.envios.dominio.NuevoEnvio;

// Tema 1: inyección SQL y la traducción de errores de PostgreSQL a DataAccessException
public class ErroresJdbcDemo {

    public static void main(String[] args) {
        try (var ctx = Arranque.contexto()) {
            var dao = ctx.getBean(EnvioDaoJdbcTemplate.class);
            String ataque = "x' OR '1'='1";
            System.out.println("con parámetro ?   : " + dao.porCiudad(ataque).size() + " filas");
            System.out.println("concatenando texto: " + dao.porCiudadInseguro(ataque).size() + " filas");

            var jdbc = ctx.getBean(JdbcTemplate.class);
            probar("guía inexistente", () -> jdbc.queryForObject(
                    "SELECT numero_guia FROM envio WHERE numero_guia = ?", String.class, "EN-9999"));
            probar("guía repetida", () -> dao.insertar(
                    new NuevoEnvio("EN-4471", "Cali", BigDecimal.ONE, BigDecimal.TEN)));
            probar("peso cero", () -> dao.insertar(
                    new NuevoEnvio("EN-4478", "Cali", BigDecimal.ZERO, BigDecimal.TEN)));
            probar("columna mal escrita", () -> jdbc.queryForList("SELECT numero_guia, ciudad FROM envio"));
        }
    }

    static void probar(String caso, Runnable accion) {
        try {
            accion.run();
        } catch (DataAccessException e) {
            String causa = e.getMostSpecificCause().getMessage().lines().findFirst().orElse("");
            System.out.println(caso + " -> " + e.getClass().getSimpleName() + "\n    causa: " + causa);
        }
    }
}
```

```text
$ ./gradlew -q demo -Pclase=com.academia.demos.ErroresJdbcDemo
con parámetro ?   : 0 filas
concatenando texto: 6 filas
guía inexistente -> EmptyResultDataAccessException
    causa: Incorrect result size: expected 1, actual 0
guía repetida -> DuplicateKeyException
    causa: ERROR: duplicate key value violates unique constraint "envio_numero_guia_key"
peso cero -> DataIntegrityViolationException
    causa: ERROR: new row for relation "envio" violates check constraint "envio_peso_kg_check"
columna mal escrita -> BadSqlGrammarException
    causa: ERROR: column "ciudad" does not exist
```

```java
package com.academia.demos;

import java.util.concurrent.Executors;

import org.springframework.jdbc.core.JdbcTemplate;

// Tema 1: un pool de 2 conexiones, 3 consultas de 2 s a la vez y una espera máxima de 1 s
public class AgotamientoPoolDemo {

    public static void main(String[] args) throws Exception {
        try (var ctx = Arranque.contexto("--spring.datasource.hikari.maximum-pool-size=2",
                "--spring.datasource.hikari.connection-timeout=1000")) {
            var jdbc = ctx.getBean(JdbcTemplate.class);
            long inicio = System.nanoTime();
            try (var hilos = Executors.newVirtualThreadPerTaskExecutor()) {
                for (int i = 1; i <= 3; i++) {
                    int n = i;
                    hilos.submit(() -> {
                        try {
                            jdbc.queryForObject("SELECT pg_sleep(2)::text", String.class);
                            System.out.printf("consulta %d terminó a los %d ms%n", n, (System.nanoTime() - inicio) / 1_000_000);
                        } catch (org.springframework.dao.DataAccessException e) {
                            System.out.printf("consulta %d falló a los %d ms: %s%n    causa: %s%n", n,
                                    (System.nanoTime() - inicio) / 1_000_000, e.getMessage(),
                                    e.getMostSpecificCause().getMessage());
                        }
                    });
                }
            }
        }
    }
}
```

```text
$ ./gradlew -q demo -Pclase=com.academia.demos.AgotamientoPoolDemo
consulta 3 falló a los 1112 ms: Failed to obtain JDBC Connection
    causa: envios-pool - Connection is not available, request timed out after 1002ms (total=2, active=2, idle=0, waiting=0)
consulta 2 terminó a los 2091 ms
consulta 1 terminó a los 2131 ms
```

**Explicación por partes.**
- **`DataSource`:** Spring Boot eligió `HikariDataSource`, con el nombre, el tamaño y la espera de `application.yml`.
  La conexión prestada es un `HikariProxyConnection` hacia PostgreSQL 17.12.
- **Consultas:** Cali tiene `EN-4472` y `EN-4474`; el conteo agrupado da 3, 1 y 2. El insertado recibe `id=7`,
  estado `CREADO` y fecha de la base de datos, en UTC.
- **Inyección:** con `?`, 0 filas; concatenando, las 6 filas de la tabla.
- **Errores traducidos:** cuatro subclases distintas de `DataAccessException`, cada una con el mensaje original de
  PostgreSQL como causa, incluido el nombre de la restricción.
- **Pool agotado:** la consulta 3 falla al segundo (1 002 ms de espera); las otras dos terminan cerca de los 2 000 ms.

> **Error común.** Escribir la espera del pool como duración, `connection-timeout: 3s`, como se hace con otras
> propiedades de Spring Boot. La aplicación no arranca:

```text
$ ./gradlew -q demo -Pclase=com.academia.demos.JdbcTemplateDemo   # con connection-timeout: 3s
Description:

Failed to bind properties under 'spring.datasource.hikari.connection-timeout' to long:

    Property: spring.datasource.hikari.connection-timeout
    Value: "3s"
    Origin: class path resource [application.yml] - 12:27
    Reason: failed to convert java.lang.String to long (caused by java.lang.NumberFormatException: For input string: "3s")

Action:

Update your application's configuration
```

> Las propiedades `spring.datasource.hikari.*` se pasan tal cual a HikariCP, que recibe milisegundos como número.

> **Error común.** Armar el SQL con `+`. `porCiudadInseguro("x' OR '1'='1")` devolvió las 6 filas de la tabla. No hay
> excepción que te avise: la consulta es válida, solo que no es la que escribiste.

> **Buena práctica.** Nombra las restricciones o deja que PostgreSQL lo haga de forma predecible
> (`envio_numero_guia_key`, `envio_peso_kg_check`). El nombre aparece en el error y dice exactamente qué regla falló.

> **Prevenir errores.** Usa `query(...).stream().findFirst()` o `JdbcClient...optional()` para búsquedas que pueden
> no encontrar nada, y reserva `queryForObject` para consultas que siempre devuelven una fila, como un `count(*)`.

> **Rendimiento.** El pool es el límite real de concurrencia de la base de datos. Súbelo con cuidado: PostgreSQL
> también tiene un máximo de conexiones (`max_connections`), compartido por todas las instancias de tu aplicación.

#### Checkpoint 1.1
En `AgotamientoPoolDemo`, ¿por qué la consulta que falla es la que pidió conexión de tercera y no cualquiera?

Respuesta: las dos primeras obtuvieron las dos conexiones del pool y las retienen durante `pg_sleep(2)`. La tercera
quedó esperando; al pasar 1 000 ms sin que se liberara ninguna, Hikari se rindió. En la salida es la `consulta 3`
porque fue la que llegó tarde al pool, no por su número.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · PostgreSQL y el esquema
Arranca el contenedor `sb3-pg` con la orden de «Prepara el proyecto». Crea `schema.sql`, `data.sql` y
`application.yml`.

#### Paso 2 · El DAO
Escribe `Envio`, `NuevoEnvio`, `EnvioDao` y `EnvioDaoJdbcTemplate`. Ejecuta
`./gradlew -q demo -Pclase=com.academia.demos.JdbcTemplateDemo`.

#### Paso 3 · Los errores
Ejecuta `ErroresJdbcDemo` y busca en cada causa el nombre de la restricción o de la columna.

#### Paso 4 · El pool
Ejecuta `AgotamientoPoolDemo`. Cámbialo a `maximum-pool-size=3` y compara.

#### Resumen
- El **DataSource** de Spring Boot es un `HikariDataSource`; las conexiones prestadas vuelven al pool al cerrarse.
- El **pool de conexiones** limita la concurrencia; al agotarse, se espera `connection-timeout` milisegundos.
- **JdbcTemplate** ejecuta el ritual de JDBC y enlaza parámetros `?`.
- Un **RowMapper** convierte cada fila; `NUMERIC` con `BigDecimal`, `TIMESTAMPTZ` con `OffsetDateTime`.
- El **DAO** esconde el SQL detrás de una interfaz.
- Cada **DataAccessException** viene de un SQLSTATE; la causa conserva el mensaje de PostgreSQL.

#### Ejercicio verificable 1
¿Cuántas filas devuelve `porCiudadInseguro("Bogotá' OR ciudad_destino = 'Cali")` con los datos iniciales?

Respuesta esperada: 4 (las dos de Bogotá y las dos de Cali). Comprobado con `demos/Ejercicios.java`.

#### Ejercicio verificable 2
Repite `AgotamientoPoolDemo` con `maximum-pool-size=3`. ¿Falla alguna consulta y cuánto tarda el conjunto?

Respuesta esperada: ninguna falla; las tres terminan juntas en unos 2 000 ms (2 086 ms en la corrida de esta edición).

#### Ejercicio verificable 3
Inserta un envío con valor declarado `-1`. ¿Qué excepción y qué restricción aparecen?

Respuesta esperada: `DataIntegrityViolationException`, causa `new row for relation "envio" violates check constraint
"envio_valor_declarado_check"`.

#### En el trabajo
En sistemas de reparto, el pool de conexiones es el ajuste más consultado en los incidentes de lentitud: «la base de
datos está bien, pero la API espera». El primer dato que se mira es `active` y `waiting` de Hikari, que Actuator
publica como métricas. Y los escáneres de seguridad buscan concatenación en SQL antes que cualquier otra cosa.

</details>

### Tema 2: JdbcClient: la API fluida de Spring para SQL explícito · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- reescribir el DAO con `JdbcClient` usando parámetros con nombre y `paramSource`;
- mapear filas a un `record` sin escribir un `RowMapper`;
- elegir entre `list()`, `single()`, `optional()` y `stream()` según el número de filas esperado;
- leer los errores de parámetros y columnas que faltan.

**Conceptos clave:** JdbcClient, parámetro con nombre, mapeo automático, paramSource, resultado único

#### El problema
El DAO del Tema 1 funciona, pero cada consulta repite índices de parámetros (`ps.setString(1, ...)`) y el
`RowMapper` repite el nombre de cada columna. Al agregar una columna, hay que tocar tres lugares y es fácil
desalinear un `?`. ¿Existe una forma más corta de escribir el mismo SQL explícito, con nombres en lugar de
posiciones y sin escribir el mapeo de cada columna?

#### Glosario del tema

**JdbcClient**
- **Definición técnica:** interfaz fluida de Spring Framework (desde 6.1) que envuelve `JdbcTemplate` y `NamedParameterJdbcTemplate`; Spring Boot crea un bean listo para inyectar.
- **En palabras sencillas:** el mismo ayudante del Tema 1, con un formulario más cómodo.
- **Dónde se rompe la comparación:** por dentro sigue siendo `JdbcTemplate`: mismas conexiones, mismas transacciones, mismas excepciones.
- **Ejemplo:** `jdbc.sql("SELECT * FROM envio WHERE numero_guia = :guia").param("guia", g).query(Envio.class).optional()`.
- **Error típico:** creer que es un ORM: no genera SQL ni sigue relaciones.

**parámetro con nombre**
- **Definición técnica:** marcador `:nombre` en el SQL que se enlaza por nombre con `.param("nombre", valor)`; Spring lo convierte en `?` antes de ejecutar.
- **En palabras sencillas:** etiquetas en vez de posiciones: «la ciudad va aquí».
- **Dónde se rompe la comparación:** el nombre no se comprueba al compilar; un error de escritura aparece al ejecutar.
- **Ejemplo:** `:ciudad` con `.param("ciudad", "Cali")`.
- **Error típico:** escribir `.param("guias", ...)` para `:guia`: `No value supplied for the SQL parameter 'guia'`.

**mapeo automático**
- **Definición técnica:** con `.query(Clase.class)`, `JdbcClient` usa un mapeador por propiedades (para `record`, por el constructor canónico) que relaciona `numero_guia` con `numeroGuia`.
- **En palabras sencillas:** Spring adivina qué columna va en qué casilla, siguiendo la convención de nombres.
- **Dónde se rompe la comparación:** necesita todas las columnas del constructor; si falta una, falla.
- **Ejemplo:** `.query(Envio.class)` llena los siete componentes del `record`.
- **Error típico:** hacer `SELECT numero_guia` y mapear a `Envio`: `The column name id was not found in this ResultSet`.

**paramSource**
- **Definición técnica:** método que toma los parámetros con nombre de las propiedades de un objeto (componentes de un `record` o *getters*).
- **En palabras sencillas:** entregar el formulario lleno en vez de dictar casilla por casilla.
- **Dónde se rompe la comparación:** solo funciona si cada `:nombre` del SQL existe como propiedad.
- **Ejemplo:** `.paramSource(nuevo)` con `:numeroGuia, :ciudadDestino, :pesoKg, :valorDeclarado`.
- **Error típico:** usar `:estado` con un `NuevoEnvio`, que no tiene ese componente.

**resultado único**
- **Definición técnica:** terminaciones `single()` (exactamente una fila, si no lanza excepción) y `optional()` (cero o una, si hay más lanza excepción).
- **En palabras sencillas:** decir de antemano cuántas respuestas esperas.
- **Dónde se rompe la comparación:** `optional()` no es «la primera de varias»: dos filas son un error.
- **Ejemplo:** `buscarPorGuia` usa `optional()` porque la guía es única.
- **Error típico:** `single()` para una búsqueda que puede no encontrar: `Incorrect result size: expected 1, actual 0`.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo

En el Tema 1, el ayudante recibía instrucciones por posición: «el primer hueco es la guía, el segundo la ciudad». Si
alguien inserta un hueco en medio, todo se corre. **JdbcClient** cambia las posiciones por etiquetas: cada valor va
donde dice su nombre. Son los **parámetros con nombre**.

Además, ya no hace falta dictar cada casilla. Con **paramSource** le entregas el `record` completo y el ayudante toma
cada valor del componente con el mismo nombre.

A la salida pasa algo parecido. El **mapeo automático** relaciona `numero_guia` con `numeroGuia` siguiendo la
convención de nombres. Tú solo dices qué tipo quieres.

Lo único que sigue siendo tuyo es el SQL y una decisión importante: cuántas filas esperas. Con **resultado único**
(`single`, `optional`) lo dices explícitamente, y Spring te avisa si la base de datos no está de acuerdo.

##### 2. Definición formal y vocabulario

**JdbcClient** se obtiene por inyección: Spring Boot lo crea a partir del `JdbcTemplate`. Una llamada empieza con
`sql(...)`, sigue con parámetros y termina con `query(...)` o `update(...)`.

Los **parámetros con nombre** usan la sintaxis `:nombre` de `NamedParameterJdbcTemplate`. También existen parámetros
posicionales (`?` con `.param(valor)`), pero no conviene mezclarlos.

El **mapeo automático** con `.query(Clase.class)` usa `SimplePropertyRowMapper`, que para un `record` llama al
constructor canónico. Para tipos simples (`Long.class`, `BigDecimal.class`) lee la primera columna. Con una lambda
`(rs, n) -> ...` usas tu propio mapeo, como en el Tema 1.

**paramSource** acepta un objeto, un `Map` o un `SqlParameterSource`. Para un `record` usa sus métodos de acceso.

Las terminaciones de consulta son `list()`, `set()`, `stream()`, `optional()` y `single()`. Las de escritura,
`update()` y `update(KeyHolder, "columnas")`.

##### 3. Cómo funciona por dentro, paso a paso

Para `dao.insertar(nuevo)` con `JdbcClient`:

1. `sql(...)` guarda el texto con `:numeroGuia, :ciudadDestino, :pesoKg, :valorDeclarado`.
2. `paramSource(nuevo)` registra el `record` como fuente de valores.
3. `update(llaves, "id")` analiza el SQL: encuentra cuatro nombres y los reemplaza por `?`.
4. Por cada nombre pide el valor a la fuente: llama `nuevo.numeroGuia()`, `nuevo.ciudadDestino()`… Si un nombre no
   existe, lanza `InvalidDataAccessApiUsageException` antes de tocar la base de datos.
5. Ejecuta con `JdbcTemplate` y pide al controlador solo la columna `id` como clave generada.
6. La segunda llamada, `query(Envio.class).single()`, recorre el `ResultSet`. Para cada componente del `record`
   busca la columna con el mismo nombre en `snake_case` y convierte el tipo.

```mermaid
flowchart LR
  S["sql con :numeroGuia :ciudadDestino :pesoKg :valorDeclarado"] --> P["paramSource: record NuevoEnvio"]
  P --> R["reemplazar nombres por ? y leer cada componente"]
  R --> J["JdbcTemplate: PreparedStatement"]
  J --> K["update con KeyHolder: solo la columna id"]
  K --> Q["sql SELECT por id"]
  Q --> M["query Envio.class: numero_guia a numeroGuia"]
  M --> U{"single"}
  U -->|"1 fila"| O["Envio"]
  U -->|"0 o más de 1"| E["IncorrectResultSizeDataAccessException"]
```

La diferencia con el Tema 1 es de forma, no de fondo. `JdbcClient` no abre otra conexión ni otra transacción: delega
en el mismo `JdbcTemplate`. Por eso las dos implementaciones del DAO pasan la misma batería de pruebas.

##### 4. Reglas, variantes y casos límite

`update(llaves, "id")` pide solo la columna `id`. Así `llaves.getKey()` funciona; sin la lista de columnas,
PostgreSQL devolvería todas, como en el Tema 1.

El mapeo automático de un `record` exige todas sus columnas. `SELECT numero_guia` mapeado a `Envio` falla con
`BadSqlGrammarException` y la causa `The column name id was not found in this ResultSet`. Selecciona las columnas
del `record` o crea un `record` más pequeño para esa consulta.

`optional()` con dos filas no devuelve la primera: lanza `IncorrectResultSizeDataAccessException: Incorrect result
size: expected 1, actual 2`. `single()` con cero filas lanza `EmptyResultDataAccessException`.

`stream()` deja abierta la conexión mientras recorres. Ciérralo con *try-with-resources* o recórrelo completo, como
`contarPorEstado`, que lo termina con `collect`.

Las listas se enlazan con un solo parámetro: `WHERE ciudad_destino IN (:ciudades)` con `.param("ciudades",
List.of("Cali", "Bogotá"))` se expande a tantos `?` como elementos tenga la lista. Con Cali y Bogotá, el conteo dio 4. Una lista
vacía produce SQL inválido: PostgreSQL respondió `syntax error at or near ")"`. Trata ese caso antes de consultar.

Un parámetro mal escrito falla al ejecutar, no al compilar: `No value supplied for the SQL parameter 'guia'`. Con
`paramSource`, el mensaje es otro: `neither a getter method nor a raw field found`. Las pruebas del DAO son las que
atrapan estos errores.

##### 5. Relación con lo que ya sabes y lo que viene

El Tema 1 explicó la conexión, el pool y la traducción de errores: todo eso sigue igual. `JdbcClient` solo cambia
cómo escribes los parámetros y el mapeo. Los `record` de dominio del Módulo 2 encajan con el mapeo automático.

Las dos implementaciones del mismo DAO aplican lo del Módulo 0, Tema 6: `@Primary` en la de `JdbcClient` y nombres
explícitos para pedir la otra.

En el Tema 3, las dos escrituras de `DespachoService` (envío y evento) usan `JdbcClient` dentro de una transacción.
En el Módulo 4, Spring Data JDBC y JPA generan este SQL; conocer el SQL explícito te permite leer lo que generan.

#### Problema resuelto 2.1
Reescribe el DAO con `JdbcClient`, con el mismo contrato `EnvioDao`, y comprueba sus terminaciones y sus errores.

**Razonamiento:**
1. La misma interfaz y los mismos métodos; solo cambia el cuerpo de cada uno.
2. `paramSource` en el `INSERT` evita dictar cuatro parámetros.
3. `query(Envio.class)` sustituye al `RowMapper`; el conteo agrupado conserva una lambda propia.
4. `@Primary` hace que el servicio reciba esta implementación sin cambiar nada más.

```java
package com.academia.envios.dao;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.context.annotation.Primary;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.stereotype.Repository;

import com.academia.envios.dominio.Envio;
import com.academia.envios.dominio.NuevoEnvio;

// El mismo DAO con JdbcClient: API fluida, parámetros con nombre y mapeo automático a record
@Primary
@Repository("envioDaoJdbcClient")
public class EnvioDaoJdbcClient implements EnvioDao {

    private final JdbcClient jdbc;

    public EnvioDaoJdbcClient(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    public Envio insertar(NuevoEnvio nuevo) {
        var llaves = new GeneratedKeyHolder();
        jdbc.sql("""
                INSERT INTO envio (numero_guia, ciudad_destino, peso_kg, valor_declarado)
                VALUES (:numeroGuia, :ciudadDestino, :pesoKg, :valorDeclarado)""")
                .paramSource(nuevo)               // toma los parámetros de los componentes del record
                .update(llaves, "id");            // pide SOLO la columna id
        return jdbc.sql("SELECT * FROM envio WHERE id = :id")
                .param("id", llaves.getKey())
                .query(Envio.class)               // numero_guia -> numeroGuia, creado_en -> creadoEn
                .single();
    }

    @Override
    public Optional<Envio> buscarPorGuia(String numeroGuia) {
        return jdbc.sql("SELECT * FROM envio WHERE numero_guia = :guia")
                .param("guia", numeroGuia)
                .query(Envio.class)
                .optional();
    }

    @Override
    public List<Envio> porCiudad(String ciudad) {
        return jdbc.sql("SELECT * FROM envio WHERE ciudad_destino = :ciudad ORDER BY numero_guia")
                .param("ciudad", ciudad)
                .query(Envio.class)
                .list();
    }

    @Override
    public Map<String, Long> contarPorEstado() {
        return jdbc.sql("SELECT estado, count(*) AS n FROM envio GROUP BY estado ORDER BY estado")
                .query((rs, n) -> Map.entry(rs.getString("estado"), rs.getLong("n")))
                .stream()
                .collect(Collectors.toMap(Map.Entry::getKey, Map.Entry::getValue, (a, b) -> a,
                        java.util.LinkedHashMap::new));
    }

    @Override
    public int cambiarEstado(String numeroGuia, String estadoNuevo) {
        return jdbc.sql("UPDATE envio SET estado = :estado WHERE numero_guia = :guia")
                .param("estado", estadoNuevo)
                .param("guia", numeroGuia)
                .update();
    }
}
```

```java
package com.academia.demos;

import java.math.BigDecimal;

import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.simple.JdbcClient;

import com.academia.envios.dao.EnvioDao;
import com.academia.envios.dominio.Envio;
import com.academia.envios.dominio.NuevoEnvio;

// Tema 2: el mismo DAO con JdbcClient, y los errores típicos de la API fluida
public class JdbcClientDemo {

    public static void main(String[] args) {
        try (var ctx = Arranque.contexto()) {
            EnvioDao dao = ctx.getBean(EnvioDao.class); // el @Primary: EnvioDaoJdbcClient
            System.out.println("implementación: " + dao.getClass().getSimpleName());
            System.out.println("Bogotá: " + dao.porCiudad("Bogotá").stream().map(Envio::numeroGuia).toList());
            System.out.println("EN-4475: " + dao.buscarPorGuia("EN-4475").orElseThrow());
            System.out.println("EN-9999: " + dao.buscarPorGuia("EN-9999"));
            var nuevo = dao.insertar(new NuevoEnvio("EN-4478", "Cali", new BigDecimal("0.75"), new BigDecimal("60000")));
            System.out.println("insertado: id=" + nuevo.id() + " " + nuevo.numeroGuia() + " " + nuevo.pesoKg() + " kg");
            System.out.println("por estado: " + dao.contarPorEstado());

            var jdbc = ctx.getBean(JdbcClient.class);
            System.out.println("peso total en Cali: " + jdbc.sql("SELECT sum(peso_kg) FROM envio WHERE ciudad_destino = :c")
                    .param("c", "Cali").query(BigDecimal.class).single());
            // columnas incompletas: el record necesita TODAS sus columnas
            probar("faltan columnas", () -> jdbc.sql("SELECT numero_guia FROM envio WHERE id = 1")
                    .query(Envio.class).single());
            probar("parámetro mal escrito", () -> jdbc.sql("SELECT * FROM envio WHERE numero_guia = :guia")
                    .param("guias", "EN-4471").query(Envio.class).list());
            probar("single() sin filas", () -> jdbc.sql("SELECT * FROM envio WHERE numero_guia = 'EN-9999'")
                    .query(Envio.class).single());
        }
    }

    static void probar(String caso, Runnable accion) {
        try {
            accion.run();
        } catch (DataAccessException | IllegalArgumentException e) {
            System.out.println(caso + " -> " + e.getClass().getSimpleName() + ": " + e.getMessage());
            if (e instanceof DataAccessException d && d.getMostSpecificCause() != d) {
                System.out.println("    causa: " + d.getMostSpecificCause().getMessage());
            }
        }
    }
}
```

```text
$ ./gradlew -q demo -Pclase=com.academia.demos.JdbcClientDemo
implementación: EnvioDaoJdbcClient$$SpringCGLIB$$0
Bogotá: [EN-4471, EN-4476]
EN-4475: Envio[id=5, numeroGuia=EN-4475, ciudadDestino=Barranquilla, pesoKg=6.00, valorDeclarado=320000, estado=CREADO, creadoEn=2026-11-25T15:15Z]
EN-9999: Optional.empty
insertado: id=7 EN-4478 0.75 kg
por estado: {CREADO=4, ENTREGADO=1, EN_RUTA=2}
peso total en Cali: 2.55
faltan columnas -> BadSqlGrammarException: PreparedStatementCallback; bad SQL grammar [SELECT numero_guia FROM envio WHERE id = 1]
    causa: The column name id was not found in this ResultSet.
parámetro mal escrito -> InvalidDataAccessApiUsageException: No value supplied for the SQL parameter 'guia': No value registered for key 'guia'
single() sin filas -> EmptyResultDataAccessException: Incorrect result size: expected 1, actual 0
```

Las dos implementaciones, con la misma prueba parametrizada contra PostgreSQL en Testcontainers:

```java
package com.academia.envios;

import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.context.annotation.Bean;
import org.testcontainers.postgresql.PostgreSQLContainer;
import org.testcontainers.utility.DockerImageName;

// PostgreSQL 17 en un contenedor desechable; @ServiceConnection le pasa URL, usuario y clave a Spring Boot
@TestConfiguration(proxyBeanMethods = false)
public class TestcontainersConfiguration {

	@Bean
	@ServiceConnection
	PostgreSQLContainer postgresContainer() {
		return new PostgreSQLContainer(DockerImageName.parse("postgres:17-alpine"));
	}

}
```

```java
package com.academia.envios.dao;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.math.BigDecimal;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.jdbc.test.autoconfigure.JdbcTest;
import org.springframework.context.ApplicationContext;
import org.springframework.context.annotation.Import;
import org.springframework.dao.DuplicateKeyException;

import com.academia.envios.TestcontainersConfiguration;
import com.academia.envios.dominio.NuevoEnvio;

// @JdbcTest: solo DataSource, JdbcTemplate, JdbcClient y transacciones; cada prueba termina en rollback.
// PostgreSQL real en un contenedor de Testcontainers (no H2).
@JdbcTest
@Import({TestcontainersConfiguration.class, EnvioDaoJdbcTemplate.class, EnvioDaoJdbcClient.class})
class EnvioDaoTest {

    @Autowired
    ApplicationContext ctx;

    // la misma batería contra las dos implementaciones
    @ParameterizedTest
    @ValueSource(strings = {"envioDaoJdbcTemplate", "envioDaoJdbcClient"})
    void insertaConsultaYCuenta(String nombreBean) {
        EnvioDao dao = ctx.getBean(nombreBean, EnvioDao.class);
        var nuevo = dao.insertar(new NuevoEnvio("EN-4490", "Cali", new BigDecimal("1.25"), new BigDecimal("70000")));
        assertThat(nuevo.id()).isPositive();
        assertThat(nuevo.estado()).isEqualTo("CREADO");
        assertThat(dao.porCiudad("Cali")).extracting("numeroGuia").containsExactly("EN-4472", "EN-4474", "EN-4490");
        assertThat(dao.contarPorEstado()).containsEntry("CREADO", 4L);
        assertThat(dao.buscarPorGuia("EN-9999")).isEmpty();
        assertThat(dao.cambiarEstado("EN-4490", "EN_RUTA")).isEqualTo(1);
    }

    @ParameterizedTest
    @ValueSource(strings = {"envioDaoJdbcTemplate", "envioDaoJdbcClient"})
    void guiaRepetidaEsDuplicateKey(String nombreBean) {
        EnvioDao dao = ctx.getBean(nombreBean, EnvioDao.class);
        assertThatThrownBy(() -> dao.insertar(new NuevoEnvio("EN-4471", "Cali", BigDecimal.ONE, BigDecimal.TEN)))
                .isInstanceOf(DuplicateKeyException.class);
    }
}
```

**Explicación por partes.**
- **Implementación:** `EnvioDaoJdbcClient$$SpringCGLIB$$0`, un proxy: `@Repository` agrega traducción de excepciones.
- **`optional()`:** `EN-9999` devuelve `Optional.empty`, sin excepción.
- **Inserción:** `EN-4478` recibe `id=7` y su peso `0.75` llega exacto como `BigDecimal`.
- **Tipo simple:** la suma de pesos de Cali es `2.55` (1.00 + 0.80 + 0.75).
- **Errores:** columnas incompletas, parámetro mal escrito y `single()` sin filas, cada uno con su excepción.

> **Error común.** Mapear a un `record` una consulta que no trae todas sus columnas. `SELECT numero_guia ...
> .query(Envio.class)` produjo `BadSqlGrammarException` con la causa `The column name id was not found in this
> ResultSet.` Usa `SELECT *` o las columnas exactas del `record`.

> **Error común.** Escribir distinto el nombre del parámetro en el SQL y en `.param`. El resultado es
> `InvalidDataAccessApiUsageException: No value supplied for the SQL parameter 'guia': No value registered for key
> 'guia'`. Copia el nombre del SQL, no lo escribas de memoria.

> **Buena práctica.** Llama a los parámetros como los componentes del `record` (`:numeroGuia`). Así `paramSource`
> funciona sin traducción y el SQL se lee como el dominio.

> **Prevenir errores.** Ejecuta la misma prueba contra todas las implementaciones de un DAO
> (`@ParameterizedTest` con los nombres de los beans). Si cambias una, la otra te dice si el comportamiento cambió.

#### Checkpoint 2.1
¿Qué terminación usarías para «la última posición GPS de la guía EN-4472», que puede no existir, y por qué no
`single()`?

Respuesta: `optional()`. La guía puede no tener posiciones todavía; `single()` lanzaría
`EmptyResultDataAccessException` en un caso normal del negocio.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · El DAO nuevo
Escribe `EnvioDaoJdbcClient` con `@Primary` y nombra explícitamente los dos beans en `@Repository("...")`.

#### Paso 2 · La demostración
Ejecuta `./gradlew -q demo -Pclase=com.academia.demos.JdbcClientDemo`.

#### Paso 3 · Las pruebas
Haz pública `TestcontainersConfiguration`, cambia la imagen a `postgres:17-alpine` y ejecuta
`./gradlew test --tests '*EnvioDaoTest'`. La primera vez Testcontainers arranca su propio contenedor; tarda unos
segundos más.

#### Resumen
- **JdbcClient** es una fachada fluida sobre `JdbcTemplate`: mismas conexiones, transacciones y excepciones.
- Un **parámetro con nombre** (`:guia`) se enlaza con `.param("guia", ...)`; un nombre mal escrito falla al ejecutar.
- El **mapeo automático** a `record` exige todas sus columnas en el `SELECT`.
- **paramSource** toma los parámetros de los componentes de un objeto.
- El **resultado único** se pide con `single()` (exactamente una) u `optional()` (cero o una).

#### Ejercicio verificable 1
¿Qué pasa con `jdbc.sql("SELECT numero_guia FROM envio WHERE ciudad_destino = 'Cali'").query(String.class).optional()`?

Respuesta esperada: `IncorrectResultSizeDataAccessException: Incorrect result size: expected 1, actual 2`.

#### Ejercicio verificable 2
¿Qué lista devuelve `SELECT id FROM envio WHERE ciudad_destino = :c ORDER BY id` con `c = Bogotá` y
`.query(Long.class).list()`?

Respuesta esperada: `[1, 6]`.

#### Ejercicio verificable 3
Ejecuta `UPDATE envio SET estado = :estado WHERE numero_guia = :numeroGuia` con `.paramSource(nuevoEnvio)`. ¿Qué
error aparece?

Respuesta esperada: `InvalidDataAccessApiUsageException: No value supplied for the SQL parameter 'estado': Cannot
retrieve value for parameter 'estado' - neither a getter method nor a raw field found`.

#### En el trabajo
`JdbcClient` se usa en servicios donde el SQL importa más que el modelo: reportes, conciliaciones, consultas con
funciones de PostgreSQL o cargas masivas. Muchos equipos combinan JPA para el CRUD y `JdbcClient` para las
consultas de lectura más exigentes.

</details>

### Tema 3: @Transactional, rollback y límites de transacción · Avanzado · 60 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- agrupar varias escrituras en una transacción con `@Transactional` y comprobar el *rollback*;
- predecir qué excepciones provocan *rollback* por defecto y cambiarlo con `rollbackFor`;
- reconocer los dos límites del proxy: autoinvocación y métodos no públicos;
- leer el registro de `JdbcTransactionManager` y usar `TransactionTemplate` y `readOnly`.

**Conceptos clave:** transacción, @Transactional, rollback, gestor de transacciones, regla de rollback, TransactionTemplate

#### El problema
Registrar un envío son dos escrituras: la fila en `envio` y el evento «CREADO» en `evento_envio`. Si la segunda
falla, queda un envío sin historial que el rastreo no puede mostrar. Y un día, al notificar por SMS después de
guardar, el operador no respondió: el método lanzó una excepción, pero el envío quedó guardado igual. ¿Cómo se
consigue que las dos escrituras se confirmen juntas o ninguna, y por qué a veces Spring confirma aunque hubo
excepción?

#### Glosario del tema

**transacción**
- **Definición técnica:** unidad de trabajo de la base de datos con propiedades ACID; todas sus escrituras se confirman con `COMMIT` o se descartan con `ROLLBACK`.
- **En palabras sencillas:** un paquete de cambios que se acepta completo o se devuelve completo.
- **Dónde se rompe la comparación:** dentro de la transacción ves tus propios cambios antes de confirmarlos; los demás no.
- **Ejemplo:** dentro de `TransactionTemplate` se cuentan 9 envíos; afuera, después del *rollback*, 8.
- **Error típico:** creer que cada `update` de `JdbcTemplate` es parte de una transacción por sí solo: sin transacción, cada sentencia se confirma sola.

**@Transactional**
- **Definición técnica:** anotación de Spring que, a través de un proxy, abre una transacción antes del método y la confirma o deshace al salir, según el resultado.
- **En palabras sencillas:** «todo lo que pase aquí adentro es un solo paquete».
- **Dónde se rompe la comparación:** solo actúa si la llamada pasa por el proxy (Módulo 0, Tema 5).
- **Ejemplo:** `@Transactional public Envio registrar(NuevoEnvio nuevo, String detalleEvento)`.
- **Error típico:** ponerla en un método llamado desde otro método de la misma clase.

**rollback**
- **Definición técnica:** operación que descarta todos los cambios de la transacción en curso.
- **En palabras sencillas:** deshacer el paquete completo, como si nunca hubiera pasado.
- **Dónde se rompe la comparación:** no deshace lo que salió de la base de datos: un SMS enviado no se «desenvía».
- **Ejemplo:** el escenario 1 deja `envíos=6 eventos=0`, igual que al inicio.
- **Error típico:** atrapar la excepción dentro del método transaccional y no relanzarla: Spring ve un final normal y confirma.

**gestor de transacciones**
- **Definición técnica:** implementación de `PlatformTransactionManager`; para JDBC, Spring Boot crea un `JdbcTransactionManager` que liga una conexión al hilo durante la transacción.
- **En palabras sencillas:** el empleado que abre el paquete, lo guarda en su mesa mientras trabajas y al final lo envía o lo tira.
- **Dónde se rompe la comparación:** la «mesa» es el hilo: otro hilo no ve la transacción.
- **Ejemplo:** `Creating new transaction with name [...registrar]: PROPAGATION_REQUIRED,ISOLATION_DEFAULT`.
- **Error típico:** lanzar trabajo en otro hilo dentro de un método transaccional y esperar que comparta la transacción.

**regla de rollback**
- **Definición técnica:** criterio que decide si una excepción provoca *rollback*; por defecto, sí para `RuntimeException` y `Error`, no para excepciones comprobadas; se cambia con `rollbackFor` y `noRollbackFor`.
- **En palabras sencillas:** la lista de problemas que obligan a devolver el paquete.
- **Dónde se rompe la comparación:** la regla mira la excepción que **sale** del método, no las que se atraparon adentro.
- **Ejemplo:** `@Transactional(rollbackFor = NotificacionFallida.class)` aparece en el registro como `-com.academia...NotificacionFallida`.
- **Error típico:** declarar una excepción comprobada de negocio y suponer que deshace la transacción.

**TransactionTemplate**
- **Definición técnica:** clase de Spring para delimitar transacciones por código, con `execute` o `executeWithoutResult` y un `TransactionStatus` que permite `setRollbackOnly()`.
- **En palabras sencillas:** abrir y cerrar el paquete a mano, en un bloque.
- **Dónde se rompe la comparación:** no necesita proxy, así que funciona también dentro de la misma clase.
- **Ejemplo:** el escenario 6 inserta `EN-4484` y marca *rollback* al final.
- **Error típico:** mezclar `TransactionTemplate` y `@Transactional` sin saber que se unen a la misma transacción por la propagación `REQUIRED`.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo

En una ventanilla de envíos, registrar un paquete es llenar dos libros: el de guías y el de eventos. Si el empleado
llena el primero y se cae el sistema antes del segundo, queda una guía sin historia. La solución es trabajar en
borrador y pasar a limpio los dos libros a la vez, o tirar el borrador completo.

Eso es una **transacción**. **@Transactional** le dice a Spring: «este método es un borrador». Si el método termina
bien, se pasa a limpio (`COMMIT`). Si sale una excepción, se tira (**rollback**). El **gestor de transacciones** es el
empleado que guarda el borrador mientras trabajas.

Hay una sorpresa. No toda excepción tira el borrador. La **regla de rollback** de Spring dice que las excepciones
comprobadas (las que el compilador obliga a declarar) **confirman**. Es una herencia de cómo se usaban en Java EE, y
es la causa del envío guardado sin SMS.

La otra sorpresa es el proxy. Si el método se llama desde la misma clase, no pasa por el empleado, y no hay borrador.
Para esos casos, **TransactionTemplate** abre el paquete a mano.

##### 2. Definición formal y vocabulario

**@Transactional** se procesa con la AOP del Módulo 0: un `TransactionInterceptor` rodea el método. La clase del
servicio aparece como `DespachoService$$SpringCGLIB$$0`.

El **gestor de transacciones** para JDBC es `JdbcTransactionManager`, que Spring Boot crea con el `DataSource`.
Toma una conexión del pool, ejecuta `setAutoCommit(false)` y la liga al hilo con `TransactionSynchronizationManager`.

`JdbcTemplate` y `JdbcClient` piden la conexión con `DataSourceUtils.getConnection`, que primero mira si el hilo ya
tiene una conexión de transacción. Así, el `INSERT` del envío y el del evento usan la **misma** conexión.

La **regla de rollback** por defecto es `RuntimeException` o `Error`. `rollbackFor` agrega tipos;
`noRollbackFor` los quita. La propagación por defecto, `REQUIRED`, se une a una transacción existente o crea una.

`readOnly = true` es una pista para el gestor; con PostgreSQL, el controlador marca la sesión como de solo lectura y
la base de datos rechaza escrituras. **TransactionTemplate** ofrece la misma semántica sin anotaciones.

##### 3. Cómo funciona por dentro, paso a paso

Para `despacho.registrar(nuevo, detalleLargo)` (escenario 1):

1. El controlador o la demostración llama al proxy. `TransactionInterceptor` lee los atributos: `REQUIRED`, sin
   transacción previa.
2. `JdbcTransactionManager` toma una conexión, desactiva el *autocommit* y la liga al hilo. El registro dice
   `Creating new transaction with name [...DespachoService.registrar]`.
3. El método real inserta el envío: `JdbcClient` encuentra la conexión ligada y la usa.
4. Inserta el evento con un detalle de 201 caracteres. PostgreSQL responde `value too long for type character
   varying(200)`; Spring lanza `DataIntegrityViolationException`, que es `RuntimeException`.
5. La excepción sale del método. El interceptor aplica la regla: *rollback*. El registro dice `Rolling back JDBC
   transaction on Connection [...]`.
6. La conexión vuelve al pool con el *autocommit* restaurado, y la excepción sigue hacia el llamador.

```mermaid
sequenceDiagram
  participant L as Llamador
  participant P as Proxy de DespachoService
  participant G as JdbcTransactionManager
  participant S as DespachoService real
  participant B as PostgreSQL
  L->>P: registrar(nuevo, detalle de 201 caracteres)
  P->>G: getTransaction REQUIRED
  G->>B: autocommit false en una conexión ligada al hilo
  P->>S: registrar
  S->>B: INSERT envio con la conexión ligada
  S->>B: INSERT evento_envio
  B-->>S: value too long for type character varying 200
  S-->>P: DataIntegrityViolationException
  P->>G: RuntimeException: rollback
  G->>B: ROLLBACK
  P-->>L: la excepción continúa
```

En el escenario 2, `registrarLote` no tiene `@Transactional` y llama `this.registrar(...)`. La llamada no pasa por el
proxy: no hay ninguna línea `Creating new transaction`. Cada `INSERT` se confirma solo. El envío quedó; el evento
falló: justo lo que se quería evitar.

En el escenario 3, la excepción es `NotificacionFallida`, comprobada. El interceptor aplica la regla por defecto y
**confirma**: `Initiating transaction commit`. El envío y su evento quedan guardados aunque el llamador vio una
excepción.

##### 4. Reglas, variantes y casos límite

`@Transactional` actúa solo en llamadas que atraviesan el proxy. La autoinvocación, los métodos `private` y los
`final` quedan fuera, por las mismas razones del Módulo 0, Tema 5. Desde Spring Framework 6, los métodos
`protected` y de paquete sí pueden ser transaccionales con proxies CGLIB.

Si atrapas la excepción dentro del método y no la relanzas, el método termina normalmente y Spring confirma. Si
necesitas atraparla y aun así deshacer, llama a
`TransactionAspectSupport.currentTransactionStatus().setRollbackOnly()` o relanza.

`rollbackFor = Exception.class` es una opción común para que toda excepción deshaga. Escribe la regla en el código,
no la supongas: el registro la muestra al final de los atributos (`-com.academia...NotificacionFallida`).

Con `readOnly = true`, PostgreSQL rechaza el `UPDATE` con `cannot execute UPDATE in a read-only transaction`. Spring lo
traduce como `UncategorizedSQLException`, porque ese SQLSTATE no tiene una subclase propia.

Una transacción no debe incluir llamadas lentas a sistemas externos. Mientras el SMS tarda, la conexión sigue fuera
del pool y los bloqueos de la base de datos siguen tomados. Lo habitual es confirmar primero y notificar después.

La transacción vive en un hilo. Si dentro de un método transaccional lanzas trabajo en otro hilo (por ejemplo, con
hilos virtuales), ese trabajo usa otra conexión y no participa del *rollback*.

##### 5. Relación con lo que ya sabes y lo que viene

ACID y aislamiento vienen de Java, Módulo 17, Tema 2, donde llamabas `setAutoCommit(false)`, `commit()` y
`rollback()` a mano. `@Transactional` hace esas tres llamadas por ti. El proxy y la autoinvocación son los del Módulo
0, Tema 5.

Los Temas 1 y 2 explicaron que `JdbcTemplate` y `JdbcClient` toman la conexión ligada al hilo. Por eso no hay que
pasar la conexión de un DAO a otro: la transacción la comparte.

En el Módulo 4, JPA usa el mismo `@Transactional` con otro gestor (`JpaTransactionManager`), y la transacción además
define cuándo Hibernate puede cargar relaciones perezosas: el origen del error `LazyInitializationException`.

#### Problema resuelto 3.1
Registra un envío y su evento en una transacción, y ejecuta seis escenarios: fallo en el evento, autoinvocación,
excepción comprobada, `rollbackFor`, escritura en `readOnly` y `TransactionTemplate` con *rollback* manual. Cuenta
las filas después de cada uno y confirma con el registro del gestor.

**Razonamiento:**
1. La columna `detalle` admite 200 caracteres; uno de 201 garantiza que la segunda escritura falle.
2. Cada escenario es un método del servicio con una configuración distinta de `@Transactional`.
3. Contar filas de las dos tablas después de cada escenario muestra qué se confirmó.
4. El nivel `debug` de `JdbcTransactionManager` muestra qué transacciones se crearon y cómo terminaron.

```java
package com.academia.envios.dao;

import java.util.List;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

import com.academia.envios.dominio.EventoEnvio;

@Repository
public class EventoDao {

    private final JdbcClient jdbc;

    public EventoDao(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public void registrar(long envioId, String tipo, String detalle) {
        jdbc.sql("INSERT INTO evento_envio (envio_id, tipo, detalle) VALUES (:envio, :tipo, :detalle)")
                .param("envio", envioId).param("tipo", tipo).param("detalle", detalle)
                .update();
    }

    public List<EventoEnvio> deEnvio(long envioId) {
        return jdbc.sql("SELECT * FROM evento_envio WHERE envio_id = :id ORDER BY id")
                .param("id", envioId).query(EventoEnvio.class).list();
    }

    public long total() {
        return jdbc.sql("SELECT count(*) FROM evento_envio").query(Long.class).single();
    }
}
```

```java
package com.academia.envios.servicio;

// Excepción COMPROBADA: el operador de SMS no respondió
public class NotificacionFallida extends Exception {

    public NotificacionFallida(String mensaje) {
        super(mensaje);
    }
}
```

```java
package com.academia.envios.servicio;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.academia.envios.dao.EnvioDao;
import com.academia.envios.dao.EventoDao;
import com.academia.envios.dominio.Envio;
import com.academia.envios.dominio.NuevoEnvio;

// Caso de uso: registrar un envío y su evento «CREADO». Las dos escrituras van juntas o no va ninguna.
@Service
public class DespachoService {

    private final EnvioDao envios;
    private final EventoDao eventos;

    public DespachoService(EnvioDao envios, EventoDao eventos) {
        this.envios = envios;
        this.eventos = eventos;
    }

    @Transactional
    public Envio registrar(NuevoEnvio nuevo, String detalleEvento) {
        Envio envio = envios.insertar(nuevo);
        eventos.registrar(envio.id(), "CREADO", detalleEvento); // falla si el detalle supera 200 caracteres
        return envio;
    }

    // Excepción comprobada: por defecto NO provoca rollback
    @Transactional
    public Envio registrarYNotificar(NuevoEnvio nuevo) throws NotificacionFallida {
        Envio envio = envios.insertar(nuevo);
        eventos.registrar(envio.id(), "CREADO", "registrado por ventanilla");
        throw new NotificacionFallida("el operador de SMS no respondió para " + envio.numeroGuia());
    }

    // Con rollbackFor, la comprobada también deshace todo
    @Transactional(rollbackFor = NotificacionFallida.class)
    public Envio registrarYNotificarConRollback(NuevoEnvio nuevo) throws NotificacionFallida {
        Envio envio = envios.insertar(nuevo);
        eventos.registrar(envio.id(), "CREADO", "registrado por ventanilla");
        throw new NotificacionFallida("el operador de SMS no respondió para " + envio.numeroGuia());
    }

    // Autoinvocación: «this.registrar» NO pasa por el proxy, así que no hay transacción
    public void registrarLote(List<NuevoEnvio> lote, String detalleEvento) {
        for (NuevoEnvio nuevo : lote) {
            this.registrar(nuevo, detalleEvento);
        }
    }

    // readOnly: PostgreSQL rechaza cualquier escritura dentro de esta transacción
    @Transactional(readOnly = true)
    public int marcarEntregadoPorError(String numeroGuia) {
        return envios.cambiarEstado(numeroGuia, "ENTREGADO");
    }
}
```

```java
package com.academia.demos;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.transaction.support.TransactionTemplate;

import com.academia.envios.dao.EnvioDao;
import com.academia.envios.dao.EventoDao;
import com.academia.envios.dominio.NuevoEnvio;
import com.academia.envios.servicio.DespachoService;
import com.academia.envios.servicio.NotificacionFallida;

// Tema 3: cinco escenarios de @Transactional, con el conteo de filas después de cada uno
public class TransaccionesDemo {

    static JdbcClient jdbc;

    public static void main(String[] args) {
        try (var ctx = Arranque.contexto(args)) {
            jdbc = ctx.getBean(JdbcClient.class);
            var despacho = ctx.getBean(DespachoService.class);
            String largo = "x".repeat(201); // la columna detalle admite 200
            System.out.println("clase del servicio: " + despacho.getClass().getSimpleName());
            conteo("inicio");

            intentar("1. @Transactional, falla el evento", () -> despacho.registrar(nuevo("EN-4480"), largo));
            conteo("después de 1");

            intentar("2. autoinvocación en un lote", () -> despacho.registrarLote(List.of(nuevo("EN-4481")), largo));
            conteo("después de 2");

            intentar("3. excepción comprobada", () -> { try { despacho.registrarYNotificar(nuevo("EN-4482")); }
                    catch (NotificacionFallida e) { throw new IllegalStateException(e.getMessage()); } });
            conteo("después de 3");

            intentar("4. comprobada con rollbackFor", () -> { try { despacho.registrarYNotificarConRollback(nuevo("EN-4483")); }
                    catch (NotificacionFallida e) { throw new IllegalStateException(e.getMessage()); } });
            conteo("después de 4");

            intentar("5. escritura en readOnly", () -> despacho.marcarEntregadoPorError("EN-4471"));

            // 6. transacción programática: el bloque completo se deshace con setRollbackOnly
            var plantilla = ctx.getBean(TransactionTemplate.class);
            var dao = ctx.getBean(EnvioDao.class);
            plantilla.executeWithoutResult(estado -> {
                dao.insertar(nuevo("EN-4484"));
                System.out.println("6. dentro de TransactionTemplate: " + filas("envio") + " envíos (visible solo aquí)");
                estado.setRollbackOnly();
            });
            conteo("después de 6");
            System.out.println("EN-4482 existe: " + dao.buscarPorGuia("EN-4482").isPresent()
                    + ", eventos de EN-4482: " + ctx.getBean(EventoDao.class).total());
        }
    }

    static NuevoEnvio nuevo(String guia) {
        return new NuevoEnvio(guia, "Cali", new BigDecimal("1.00"), new BigDecimal("50000"));
    }

    static void intentar(String caso, Runnable accion) {
        try {
            accion.run();
            System.out.println(caso + " -> sin excepción");
        } catch (DataAccessException e) {
            System.out.println(caso + " -> " + e.getClass().getSimpleName() + ": "
                    + e.getMostSpecificCause().getMessage().lines().findFirst().orElse(""));
        } catch (RuntimeException e) {
            System.out.println(caso + " -> " + e.getClass().getSimpleName() + ": " + e.getMessage());
        }
    }

    static long filas(String tabla) {
        return jdbc.sql("SELECT count(*) FROM " + tabla).query(Long.class).single();
    }

    static void conteo(String momento) {
        System.out.println("   [" + momento + "] envíos=" + filas("envio") + " eventos=" + filas("evento_envio"));
    }
}
```

```text
$ ./gradlew -q demo -Pclase=com.academia.demos.TransaccionesDemo
clase del servicio: DespachoService$$SpringCGLIB$$0
   [inicio] envíos=6 eventos=0
1. @Transactional, falla el evento -> DataIntegrityViolationException: ERROR: value too long for type character varying(200)
   [después de 1] envíos=6 eventos=0
2. autoinvocación en un lote -> DataIntegrityViolationException: ERROR: value too long for type character varying(200)
   [después de 2] envíos=7 eventos=0
3. excepción comprobada -> IllegalStateException: el operador de SMS no respondió para EN-4482
   [después de 3] envíos=8 eventos=1
4. comprobada con rollbackFor -> IllegalStateException: el operador de SMS no respondió para EN-4483
   [después de 4] envíos=8 eventos=1
5. escritura en readOnly -> UncategorizedSQLException: ERROR: cannot execute UPDATE in a read-only transaction
6. dentro de TransactionTemplate: 9 envíos (visible solo aquí)
   [después de 6] envíos=8 eventos=1
EN-4482 existe: true, eventos de EN-4482: 1
```

La misma ejecución con `JdbcTransactionManager` en `debug` (se muestran solo sus líneas y las del programa):

```text
$ ./gradlew -q demo -Pclase=com.academia.demos.TransaccionesDemo -Pargumentos=--logging.level.org.springframework.jdbc.support.JdbcTransactionManager=debug 2>&1 | grep -E 'Creating new transaction|Initiating transaction (rollback|commit)|Rolling back JDBC|Committing JDBC|^[0-9]\. |^   \[' | sed -E 's/^.*JdbcTransactionManager +: /  [tx] /' | head -30
   [inicio] envíos=6 eventos=0
  [tx] Creating new transaction with name [com.academia.envios.servicio.DespachoService.registrar]: PROPAGATION_REQUIRED,ISOLATION_DEFAULT
  [tx] Initiating transaction rollback
  [tx] Rolling back JDBC transaction on Connection [HikariProxyConnection@1694102613 wrapping org.postgresql.jdbc.PgConnection@5d5a51b1]
1. @Transactional, falla el evento -> DataIntegrityViolationException: ERROR: value too long for type character varying(200)
   [después de 1] envíos=6 eventos=0
2. autoinvocación en un lote -> DataIntegrityViolationException: ERROR: value too long for type character varying(200)
   [después de 2] envíos=7 eventos=0
  [tx] Creating new transaction with name [com.academia.envios.servicio.DespachoService.registrarYNotificar]: PROPAGATION_REQUIRED,ISOLATION_DEFAULT
  [tx] Initiating transaction commit
  [tx] Committing JDBC transaction on Connection [HikariProxyConnection@970890202 wrapping org.postgresql.jdbc.PgConnection@5d5a51b1]
3. excepción comprobada -> IllegalStateException: el operador de SMS no respondió para EN-4482
   [después de 3] envíos=8 eventos=1
  [tx] Creating new transaction with name [com.academia.envios.servicio.DespachoService.registrarYNotificarConRollback]: PROPAGATION_REQUIRED,ISOLATION_DEFAULT,-com.academia.envios.servicio.NotificacionFallida
  [tx] Initiating transaction rollback
  [tx] Rolling back JDBC transaction on Connection [HikariProxyConnection@1526090976 wrapping org.postgresql.jdbc.PgConnection@5d5a51b1]
4. comprobada con rollbackFor -> IllegalStateException: el operador de SMS no respondió para EN-4483
   [después de 4] envíos=8 eventos=1
  [tx] Creating new transaction with name [com.academia.envios.servicio.DespachoService.marcarEntregadoPorError]: PROPAGATION_REQUIRED,ISOLATION_DEFAULT,readOnly
  [tx] Initiating transaction rollback
  [tx] Rolling back JDBC transaction on Connection [HikariProxyConnection@1727743461 wrapping org.postgresql.jdbc.PgConnection@5d5a51b1]
5. escritura en readOnly -> UncategorizedSQLException: ERROR: cannot execute UPDATE in a read-only transaction
  [tx] Creating new transaction with name [null]: PROPAGATION_REQUIRED,ISOLATION_DEFAULT
6. dentro de TransactionTemplate: 9 envíos (visible solo aquí)
  [tx] Initiating transaction rollback
  [tx] Rolling back JDBC transaction on Connection [HikariProxyConnection@1375503918 wrapping org.postgresql.jdbc.PgConnection@5d5a51b1]
   [después de 6] envíos=8 eventos=1
```

**Explicación por partes.**
- **1:** *rollback* real; el conteo sigue en 6 y 0.
- **2:** el envío `EN-4481` quedó (7 envíos) sin evento. En el registro no hay ninguna transacción para este caso.
- **3:** la excepción comprobada llegó al llamador, pero el registro dice `Initiating transaction commit`: quedan
  `EN-4482` y su evento.
- **4:** con `rollbackFor`, el atributo aparece en el registro y el resultado es *rollback*.
- **5:** PostgreSQL rechazó el `UPDATE` en la transacción de solo lectura.
- **6:** dentro del bloque se ven 9 envíos; después del *rollback* manual vuelven a ser 8.

> **Error común.** Llamar un método `@Transactional` desde otro método de la misma clase. En el escenario 2 el
> registro no muestra ninguna línea `Creating new transaction`, y el conteo pasa a `envíos=7 eventos=0`: el envío sin
> evento que la transacción debía evitar.

> **Error común.** Esperar *rollback* con una excepción comprobada. El escenario 3 lanzó `NotificacionFallida`, y el
> gestor escribió `Initiating transaction commit`. Usa `rollbackFor` o convierte la excepción en no comprobada.

> **Buena práctica.** Pon `@Transactional` en el servicio (el caso de uso), no en el DAO. El servicio sabe qué
> escrituras van juntas; el DAO solo sabe escribir una tabla.

> **Prevenir errores.** Prueba el *rollback* sin `@Transactional` en la clase de prueba, como `DespachoServiceTest`.
> Si la prueba es transaccional, todo se deshace al final y no puedes distinguir un *rollback* del servicio.

> **Ingeniería de software.** No metas llamadas a servicios externos dentro de la transacción. Confirma primero y
> notifica después (o publica un evento que se procese tras el `COMMIT`); así un SMS lento no retiene conexiones ni
> bloqueos.

#### Checkpoint 3.1
Si en el escenario 1 atrapas la `DataIntegrityViolationException` dentro de `registrar` y solo la registras en el
log, ¿qué queda en la base de datos?

Respuesta: el envío sin evento. El método termina normalmente, la regla de *rollback* no se aplica y el gestor
confirma el `INSERT` del envío. La excepción atrapada ya no existe para Spring.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · El servicio
Escribe `EventoDao`, `NotificacionFallida` y `DespachoService` con sus cinco métodos.

#### Paso 2 · Los escenarios
Ejecuta `./gradlew -q demo -Pclase=com.academia.demos.TransaccionesDemo` y anota los conteos.

#### Paso 3 · El registro
Repite con `-Pargumentos=--logging.level.org.springframework.jdbc.support.JdbcTransactionManager=debug` y relaciona
cada escenario con sus líneas `Creating`, `commit` o `rollback`.

#### Paso 4 · Las pruebas
Escribe `DespachoServiceTest` (sin `@Transactional` en la clase) y ejecuta `./gradlew test`.

#### Resumen
- Una **transacción** confirma o deshace un grupo de escrituras como una unidad.
- **@Transactional** funciona por proxy; la autoinvocación y los métodos `private` o `final` quedan fuera.
- Por defecto hay **rollback** con `RuntimeException` y `Error`; las comprobadas confirman.
- La **regla de rollback** se ajusta con `rollbackFor` y `noRollbackFor`.
- El **gestor de transacciones** liga la conexión al hilo; los DAO la comparten sin pasarla.
- **TransactionTemplate** delimita transacciones por código; `readOnly` hace que PostgreSQL rechace escrituras.

#### Ejercicio verificable 1
En el registro de `debug`, ¿qué líneas del gestor aparecen para el escenario 2 (lote con autoinvocación)?

Respuesta esperada: ninguna. Entre `[después de 1]` y `[después de 2]` no hay líneas `[tx]`: no se creó transacción.

#### Ejercicio verificable 2
Después del escenario 3, ¿cuántos eventos hay en la base de datos y de qué guía son?

Respuesta esperada: 1, de `EN-4482` (la última línea de la salida: `EN-4482 existe: true, eventos de EN-4482: 1`).

#### Ejercicio verificable 3
En el escenario 6, ¿cuántos envíos se ven dentro del bloque y cuántos después?

Respuesta esperada: 9 dentro (`visible solo aquí`) y 8 después (`[después de 6] envíos=8`).

#### En el trabajo
Los incidentes de datos a medias («la guía existe pero no aparece en el rastreo») casi siempre se explican con este
tema: un método transaccional llamado por autoinvocación, una excepción atrapada sin relanzar o una comprobada sin
`rollbackFor`. Los equipos activan el nivel `debug` del gestor de transacciones en ambientes de prueba para ver,
línea por línea, qué se confirmó.

</details>

### Proyecto 03: envíos persistentes con eventos en una sola transacción

El proyecto lleva la API de envíos a PostgreSQL. Cada envío nuevo se guarda junto con su evento «CREADO» en una
transacción; una guía repetida responde `409` gracias a la traducción de errores; y las pruebas corren contra un
PostgreSQL real que Testcontainers crea y destruye.

**Qué debe cumplir:**
1. URL, usuario y clave de la base de datos se leen de variables de entorno con valores por defecto para desarrollo.
2. El pool se llama `envios-pool`, con 10 conexiones y 3 000 ms de espera máxima.
3. Ningún SQL concatena valores; todos usan `?` o `:nombre`.
4. `POST /api/envios` registra envío y evento en una transacción y responde `201` con `Location`.
5. Una guía repetida responde `409` con `ProblemDetail`; una guía inexistente, `404`.
6. Las dos implementaciones del DAO pasan la misma prueba contra PostgreSQL 17.
7. Una prueba demuestra el *rollback* real (sin transacción de prueba).
8. `./gradlew test` pasa con 7 pruebas.

**La capa web:**

```java
package com.academia.envios.web;

import java.math.BigDecimal;
import java.net.URI;
import java.util.List;
import java.util.Map;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.academia.envios.dao.EnvioDao;
import com.academia.envios.dominio.Envio;
import com.academia.envios.dominio.NuevoEnvio;
import com.academia.envios.servicio.DespachoService;

@RestController
@RequestMapping("/api/envios")
public class EnvioController {

    public record CrearEnvio(@NotBlank @Pattern(regexp = "EN-\\d{4}") String numeroGuia, @NotBlank String ciudadDestino,
                             @NotNull @DecimalMin("0.01") @DecimalMax("150") BigDecimal pesoKg,
                             @NotNull @DecimalMin("0") BigDecimal valorDeclarado) { }

    private final DespachoService despacho;
    private final EnvioDao envios;

    public EnvioController(DespachoService despacho, EnvioDao envios) {
        this.despacho = despacho;
        this.envios = envios;
    }

    @PostMapping
    ResponseEntity<Envio> crear(@Valid @RequestBody CrearEnvio c) {
        Envio envio = despacho.registrar(new NuevoEnvio(c.numeroGuia(), c.ciudadDestino(), c.pesoKg(), c.valorDeclarado()),
                "registrado por API");
        return ResponseEntity.created(URI.create("/api/envios/" + envio.numeroGuia())).body(envio);
    }

    @GetMapping("/{numeroGuia}")
    ResponseEntity<Envio> consultar(@PathVariable String numeroGuia) {
        return ResponseEntity.of(envios.buscarPorGuia(numeroGuia));
    }

    @GetMapping
    List<Envio> porCiudad(@RequestParam String ciudad) {
        return envios.porCiudad(ciudad);
    }

    @GetMapping("/estadisticas")
    Map<String, Long> estadisticas() {
        return envios.contarPorEstado();
    }

    // La restricción UNIQUE de PostgreSQL, traducida por Spring a DuplicateKeyException, se vuelve un 409
    @ExceptionHandler(DuplicateKeyException.class)
    ProblemDetail duplicada(DuplicateKeyException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, "La guía ya existe");
    }
}
```

```java
package com.academia.envios.dominio;

import java.time.OffsetDateTime;

public record EventoEnvio(Long id, Long envioId, String tipo, String detalle, OffsetDateTime ocurridoEn) {
}
```

**Las pruebas de servicio:**

```java
package com.academia.envios.servicio;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.math.BigDecimal;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.simple.JdbcClient;

import com.academia.envios.TestcontainersConfiguration;
import com.academia.envios.dominio.NuevoEnvio;

// Sin @Transactional en la prueba: queremos ver el commit o el rollback REAL del servicio
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.NONE)
@Import(TestcontainersConfiguration.class)
class DespachoServiceTest {

    @Autowired
    DespachoService despacho;

    @Autowired
    JdbcClient jdbc;

    long envios(String guia) {
        return jdbc.sql("SELECT count(*) FROM envio WHERE numero_guia = :g").param("g", guia).query(Long.class).single();
    }

    @Test
    void siFallaElEventoNoQuedaElEnvio() {
        assertThatThrownBy(() -> despacho.registrar(
                new NuevoEnvio("EN-4491", "Cali", BigDecimal.ONE, BigDecimal.TEN), "x".repeat(201)));
        assertThat(envios("EN-4491")).isZero();
    }

    @Test
    void conExitoQuedanEnvioYEvento() {
        var envio = despacho.registrar(new NuevoEnvio("EN-4492", "Bogotá", BigDecimal.ONE, BigDecimal.TEN), "ventanilla");
        assertThat(envios("EN-4492")).isEqualTo(1);
        assertThat(jdbc.sql("SELECT count(*) FROM evento_envio WHERE envio_id = :id").param("id", envio.id())
                .query(Long.class).single()).isEqualTo(1);
    }

    @Test
    void laComprobadaSinRollbackForConfirma() {
        assertThatThrownBy(() -> despacho.registrarYNotificar(
                new NuevoEnvio("EN-4493", "Cali", BigDecimal.ONE, BigDecimal.TEN))).isInstanceOf(NotificacionFallida.class);
        assertThat(envios("EN-4493")).isEqualTo(1);
    }
}
```

```text
$ ./gradlew test 2>&1 | grep -E 'PASSED|FAILED|BUILD|tests completed'
EnvioDaoTest > guiaRepetidaEsDuplicateKey(String) > [1] nombreBean = "envioDaoJdbcTemplate" PASSED
EnvioDaoTest > guiaRepetidaEsDuplicateKey(String) > [2] nombreBean = "envioDaoJdbcClient" PASSED
EnvioDaoTest > insertaConsultaYCuenta(String) > [1] nombreBean = "envioDaoJdbcTemplate" PASSED
EnvioDaoTest > insertaConsultaYCuenta(String) > [2] nombreBean = "envioDaoJdbcClient" PASSED
DespachoServiceTest > laComprobadaSinRollbackForConfirma() PASSED
DespachoServiceTest > conExitoQuedanEnvioYEvento() PASSED
DespachoServiceTest > siFallaElEventoNoQuedaElEnvio() PASSED
BUILD SUCCESSFUL in 22s
```

**La API en marcha** (`java -jar build/libs/sb3-0.0.1-SNAPSHOT.jar`, contenedor `sb3-pg` activo):

```bash
#!/bin/bash
# peticiones.sh: con la aplicación en marcha (puerto 8130), crea, consulta y provoca los errores del módulo
B=localhost:8130/api/envios
echo "--- crear EN-4479"
curl -s -i -X POST $B -H 'Content-Type: application/json' \
     -d '{"numeroGuia":"EN-4479","ciudadDestino":"Cali","pesoKg":2.40,"valorDeclarado":130000}' | grep -E '^HTTP|^Location|^\{'
echo; echo "--- repetir EN-4479"
curl -s -X POST $B -H 'Content-Type: application/json' \
     -d '{"numeroGuia":"EN-4479","ciudadDestino":"Cali","pesoKg":2.40,"valorDeclarado":130000}' -w ' HTTP %{http_code}\n'
echo "--- Cali"
curl -s "$B?ciudad=Cali" | jq -c '[.[] | {numeroGuia, pesoKg, estado}]'
echo "--- estadísticas"
curl -s $B/estadisticas; echo
echo "--- EN-9999"
curl -s -o /dev/null -w 'HTTP %{http_code}\n' $B/EN-9999
echo "--- eventos en la base"
docker exec sb3-pg psql -U envios -d envios -c "SELECT e.numero_guia, v.tipo, v.detalle FROM evento_envio v JOIN envio e ON e.id = v.envio_id"
```

```text
$ scripts/peticiones.sh
--- crear EN-4479
HTTP/1.1 201 
Location: /api/envios/EN-4479
{"id":7,"numeroGuia":"EN-4479","ciudadDestino":"Cali","pesoKg":2.40,"valorDeclarado":130000,"estado":"CREADO","creadoEn":"2026-11-26T07:36:38.607366Z"}

--- repetir EN-4479
{"detail":"La guía ya existe","status":409,"title":"Conflict"} HTTP 409
--- Cali
[{"numeroGuia":"EN-4472","pesoKg":1.00,"estado":"EN_RUTA"},{"numeroGuia":"EN-4474","pesoKg":0.80,"estado":"ENTREGADO"},{"numeroGuia":"EN-4479","pesoKg":2.40,"estado":"CREADO"}]
--- estadísticas
{"CREADO":4,"ENTREGADO":1,"EN_RUTA":2}
--- EN-9999
HTTP 404
--- eventos en la base
 numero_guia |  tipo  |      detalle       
-------------+--------+--------------------
 EN-4479     | CREADO | registrado por API
(1 row)
```

Arranque del pool en el registro de la aplicación:

```text
2026-11-26T02:36:36.411-05:00  INFO 1383 --- [sb3] [           main] com.zaxxer.hikari.HikariDataSource       : envios-pool - Starting...
2026-11-26T02:36:36.646-05:00  INFO 1383 --- [sb3] [           main] com.zaxxer.hikari.pool.HikariPool        : envios-pool - Added connection org.postgresql.jdbc.PgConnection@5ae15
2026-11-26T02:36:36.647-05:00  INFO 1383 --- [sb3] [           main] com.zaxxer.hikari.HikariDataSource       : envios-pool - Start completed.
```

**Tabla de pruebas con evidencia real:**

| # | Requisito | Cómo se comprobó | Resultado |
|---|---|---|---|
| 1 | Configuración por entorno | `application.yml` | `${ENVIOS_DB_URL:jdbc:postgresql://localhost:54130/envios}` y dos más |
| 2 | Pool | `JdbcTemplateDemo`, registro de arranque | `envios-pool`, máximo 10, 3000 ms; `Start completed` |
| 3 | Sin concatenación | `ErroresJdbcDemo` | con parámetro 0 filas; el método inseguro existe solo como contraejemplo |
| 4 | Transacción en el `POST` | `peticiones.sh`, `conExitoQuedanEnvioYEvento` | `201`, `Location: /api/envios/EN-4479`; un evento `registrado por API` |
| 5 | `409` y `404` | `peticiones.sh` | `{"detail":"La guía ya existe","status":409,...}`; `HTTP 404` |
| 6 | Dos DAO, misma prueba | `EnvioDaoTest` | 4 casos `PASSED` (2 por implementación) |
| 7 | *Rollback* real | `siFallaElEventoNoQuedaElEnvio` | `PASSED`: la guía `EN-4491` no existe tras el fallo |
| 8 | Pruebas | `./gradlew test` | 7 `PASSED`, `BUILD SUCCESSFUL` |

**Entregables:**
- El proyecto `sb3` con `./gradlew test` en verde.
- Un método `DespachoService.cambiarEstado(guia, nuevo)` transaccional que actualice el estado y registre el evento
  correspondiente, con su prueba de *rollback*.
- La salida de `AgotamientoPoolDemo` en tu equipo con 2 y con 3 conexiones, y una frase que explique la diferencia.
- Un `@ExceptionHandler` que traduzca `DataIntegrityViolationException` a `422` con el nombre de la restricción en una
  propiedad del `ProblemDetail`.
- Al terminar: `docker rm -f sb3-pg`.
