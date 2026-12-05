# Módulo 14: Spring GraphQL

**Entorno comprobado para esta edición (2026-11-26):** Linux x86_64 (Ubuntu 24.04, 2 núcleos), OpenJDK 25.0.5.1,
Gradle 9.9.2 con Kotlin DSL, Spring Boot 4.2.0, Spring for GraphQL 2.1.0 sobre graphql-java 26.1 y java-dataloader
6.0.0, Spring Security 7.2.0, Spring MVC y PostgreSQL 17 (`postgres:17-alpine`, puerto 54340; API en 8340). Todo se
ejecutó en una pasada: un `bootJar`, 4 pruebas (2 de rebanada con `@GraphQlTest` y 2 de integración con
Testcontainers), un arranque con un error de esquema a propósito y un arranque normal con todas las operaciones
GraphQL enviadas con `curl`. Límites honestos: no se cubren suscripciones por WebSocket ni federación entre servicios.

Las APIs REST de los módulos anteriores fijan qué datos devuelve cada URL. La aplicación móvil del repartidor quiere
pocos campos; el tablero de la central, muchos y anidados. Con REST terminas con un endpoint por pantalla o con
respuestas gigantes. GraphQL invierte el control: el servidor publica un esquema con tipos y relaciones, y cada
cliente pide exactamente los campos que necesita en una sola petición. Este módulo construye esa API con Spring for
GraphQL y enfrenta sus tres riesgos clásicos: el problema N+1, la paginación y la seguridad.

**Al terminar este módulo podrás:**
- escribir un esquema GraphQL con consultas, mutaciones, tipos de entrada y enumeraciones;
- conectar cada campo con un método `@QueryMapping`, `@MutationMapping`, `@SchemaMapping` o `@BatchMapping`;
- medir el problema N+1 en SQL real y eliminarlo con lotes (DataLoader);
- paginar con cursores siguiendo la especificación Connection;
- proteger mutaciones por rol, limitar la profundidad de las consultas y traducir excepciones a errores GraphQL;
- probar la API con `GraphQlTester`, en rebanada y de punta a punta.

**Esquema del módulo:** Tema 1 (esquema, queries y mutations) → Tema 2 (DataLoader, N+1 y paginación) → Tema 3
(seguridad, errores y testing) → Proyecto 14.

**Qué necesitas saber antes:** **validación con Bean Validation** (Módulo 2, Tema 2); **paginación HTTP** (Módulo 2,
Tema 6); **`JdbcClient`** (Módulo 3, Tema 2); **el problema N+1** (Módulo 4, Tema 2); **Flyway** (Módulo 4, Tema 4);
**`SecurityFilterChain`** (Módulo 5, Tema 1); **pruebas de rebanada y Testcontainers** (Módulo 6, Temas 1 y 5).

**Qué no se repite:** cómo funciona Spring Security por dentro, Bean Validation ni Testcontainers.

**Prepara el proyecto:**

```text
$ curl -s https://start.spring.io/starter.zip -d type=gradle-project-kotlin -d language=java -d bootVersion=4.2.0 -d javaVersion=25 -d groupId=com.academia -d artifactId=sb14 -d packageName=com.academia.envios -d dependencies=graphql,web,security,validation,jdbc,postgresql,flyway,testcontainers -o sb14.zip && unzip -q sb14.zip -d sb14 && grep -E 'implementation|runtimeOnly' sb14/build.gradle.kts
	implementation("org.springframework.boot:spring-boot-starter-flyway")
	implementation("org.springframework.boot:spring-boot-starter-graphql")
	implementation("org.springframework.boot:spring-boot-starter-jdbc")
	implementation("org.springframework.boot:spring-boot-starter-security")
	implementation("org.springframework.boot:spring-boot-starter-validation")
	implementation("org.springframework.boot:spring-boot-starter-webmvc")
	implementation("org.flywaydb:flyway-database-postgresql")
	runtimeOnly("org.postgresql:postgresql")
```

Al proyecto se le agregó `spring-data-commons` (tipos `Window` y `ScrollPosition` para la paginación), `spring-webflux`
solo en pruebas (lo exige `HttpGraphQlTester`, Tema 3) y el registro de cada prueba:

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
	implementation("org.springframework.boot:spring-boot-starter-flyway")
	implementation("org.springframework.boot:spring-boot-starter-graphql")
	implementation("org.springframework.boot:spring-boot-starter-jdbc")
	implementation("org.springframework.data:spring-data-commons")   // Window y ScrollPosition para la paginación
	implementation("org.springframework.boot:spring-boot-starter-security")
	implementation("org.springframework.boot:spring-boot-starter-validation")
	implementation("org.springframework.boot:spring-boot-starter-webmvc")
	implementation("org.flywaydb:flyway-database-postgresql")
	runtimeOnly("org.postgresql:postgresql")
	testImplementation("org.springframework.boot:spring-boot-starter-flyway-test")
	testImplementation("org.springframework.boot:spring-boot-starter-graphql-test")
	testImplementation("org.springframework.boot:spring-boot-starter-jdbc-test")
	testImplementation("org.springframework.boot:spring-boot-starter-security-test")
	testImplementation("org.springframework.boot:spring-boot-starter-validation-test")
	testImplementation("org.springframework.boot:spring-boot-starter-webmvc-test")
	testImplementation("org.springframework.boot:spring-boot-testcontainers")
	testImplementation("org.springframework:spring-webflux")   // WebTestClient para HttpGraphQlTester
	testImplementation("org.testcontainers:testcontainers-junit-jupiter")
	testImplementation("org.testcontainers:testcontainers-postgresql")
	testRuntimeOnly("org.junit.platform:junit-platform-launcher")
}

tasks.withType<Test> {
	useJUnitPlatform()
	testLogging {
		events("passed", "failed")
	}
}
```

```bash
#!/bin/bash
# servicios.sh — PostgreSQL 17 para el Módulo 14
docker run -d --name sb14-pg \
  -p 54340:5432 -e POSTGRES_PASSWORD=envios -e POSTGRES_USER=envios -e POSTGRES_DB=envios \
  postgres:17-alpine
```

```yaml
spring:
  application:
    name: sb14-graphql
  datasource:
    url: jdbc:postgresql://localhost:54340/envios
    username: envios
    password: envios
  graphql:
    graphiql:
      enabled: true            # consola en /graphiql para explorar el esquema
    schema:
      printer:
        enabled: true          # GET /graphql/schema devuelve el esquema completo
server:
  port: 8340
logging:
  level:
    root: warn
    com.academia: info
    org.springframework.boot.graphql.autoconfigure: info     # informe de inspección del esquema
    org.springframework.jdbc.core.JdbcTemplate: debug         # cada SQL ejecutado, para contar consultas
```

`gql.sh` envía una operación GraphQL con usuario y clave; `jq` arma el JSON para no escapar comillas a mano:

```bash
#!/bin/bash
# gql.sh USUARIO:CLAVE 'documento GraphQL' ['{"variable":"valor"}'] — envía una operación a /graphql
jq -n --arg q "$2" --argjson v "${3:-{\}}" '{query: $q, variables: $v}' |
  curl -s -u "$1" -H 'Content-Type: application/json' -d @- localhost:8340/graphql; echo
```

## Aprende construyendo

### Tema 1: Esquema, queries y mutations · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- escribir un esquema con tipos, campos obligatorios, enumeraciones y tipos de entrada;
- resolver consultas y mutaciones con controladores anotados;
- leer el informe de inspección del esquema y detectar campos sin resolver;
- interpretar una respuesta GraphQL con `data` y `errors`.

**Conceptos clave:** esquema GraphQL, query, mutation, resolver, tipo de entrada, inspección del esquema

#### El problema
La aplicación del repartidor necesita la guía y el estado; la central, además, el peso, la tarifa y la ruta. Con REST
tienes dos opciones malas: un endpoint por pantalla o una respuesta con todo. ¿Cómo publicas un solo contrato que
cada cliente consulta a su medida, sin que pida campos que no existen?

#### Glosario del tema

**esquema GraphQL**
- **Definición técnica:** documento en SDL (*Schema Definition Language*) que declara los tipos, sus campos y las operaciones raíz `Query` y `Mutation`; el servidor rechaza cualquier petición que no lo cumpla.
- **En palabras sencillas:** el menú del restaurante: solo puedes pedir lo que está escrito, y combinarlo como quieras.
- **Dónde se rompe la comparación:** el menú también dice qué no puede faltar: `!` marca un campo que nunca es nulo.
- **Ejemplo:** `src/main/resources/graphql/envios.graphqls`.
- **Error típico:** pedir un campo que no está: `Validation error (FieldUndefined…)`.

**query**
- **Definición técnica:** operación de solo lectura; sus campos raíz se resuelven, en principio, en paralelo.
- **En palabras sencillas:** una pregunta.
- **Dónde se rompe la comparación:** una pregunta puede traer datos anidados de varias tablas a la vez.
- **Ejemplo:** `{ envio(guia: "EN-8001") { guia estado } }`.
- **Error típico:** usar una query para cambiar datos.

**mutation**
- **Definición técnica:** operación que modifica datos; sus campos raíz se ejecutan en serie, en el orden escrito.
- **En palabras sencillas:** una orden: «registra», «marca entregado».
- **Dónde se rompe la comparación:** una petición puede llevar varias órdenes, y si una falla las anteriores ya se aplicaron.
- **Ejemplo:** `mutation { marcarEntregado(guia: "EN-8002") { estado } }`.
- **Error típico:** asumir que varias mutaciones en una petición forman una transacción.

**resolver**
- **Definición técnica:** función que obtiene el valor de un campo (en graphql-java, un `DataFetcher`); Spring GraphQL los crea a partir de métodos anotados o de propiedades del objeto padre.
- **En palabras sencillas:** quien va a buscar cada dato del pedido.
- **Dónde se rompe la comparación:** un campo sin resolver explícito se busca como propiedad del objeto (getter o componente de `record`).
- **Ejemplo:** `@QueryMapping public Envio envio(@Argument String guia)`.
- **Error típico:** declarar un campo en el esquema que ninguna clase resuelve: devuelve `null`.

**tipo de entrada**
- **Definición técnica:** tipo `input` del esquema que agrupa los argumentos de una operación; Spring GraphQL lo convierte en el `record` del argumento.
- **En palabras sencillas:** el formulario que llena el cliente para una orden.
- **Dónde se rompe la comparación:** un `input` no puede tener campos que sean tipos de salida.
- **Ejemplo:** `input NuevoEnvio { guia: ID! … rutaId: ID! }`.
- **Error típico:** usar el mismo tipo para entrada y salida.

**inspección del esquema**
- **Definición técnica:** informe que Spring Boot registra al arrancar comparando el esquema con los controladores: campos sin resolver, argumentos sin usar, problemas de nulidad.
- **En palabras sencillas:** el revisor que compara el menú con lo que la cocina sabe hacer.
- **Dónde se rompe la comparación:** avisa, no impide arrancar.
- **Ejemplo:** `Unmapped fields: {Envio=[valorAsegurado]}`.
- **Error típico:** no mirar el registro de arranque y descubrir el campo roto en producción.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo

Piensa en un restaurante con una sola puerta y un menú detallado. El cliente no pide «el plato 3»: escribe qué quiere
y cómo lo quiere, siempre dentro del menú. La cocina revisa el pedido, prepara cada parte y entrega todo junto.

GraphQL funciona así. Hay una sola URL, `/graphql`. El esquema es el menú. La consulta del cliente es el pedido: la
aplicación del repartidor pide guía y estado; la central pide además tarifa y ruta. El servidor responde con la
misma forma de la pregunta.

Si alguien pide algo que no está en el menú, el pedido se rechaza antes de entrar a la cocina. Si un plato no sale,
la respuesta lo dice en una lista de errores, al lado de lo que sí salió.

##### 2. Definición formal y vocabulario

Un **esquema GraphQL** declara tipos objeto (`Envio`, `Ruta`), escalares (`ID`, `String`, `Int`), enumeraciones
(`EstadoEnvio`), **tipos de entrada** (`NuevoEnvio`) y las raíces `Query` y `Mutation`. El signo `!` dice que el
valor nunca será nulo.

Una petición lleva un documento con una operación: **query** o **mutation**. El motor (graphql-java 26.1) la analiza,
la valida contra el esquema y la ejecuta campo por campo. Cada campo tiene un **resolver** (`DataFetcher`).

Spring for GraphQL registra resolvers a partir de anotaciones. `@QueryMapping` y `@MutationMapping` resuelven campos
raíz con el mismo nombre del método. `@SchemaMapping` resuelve un campo de cualquier tipo. `@Argument` enlaza un
argumento del campo. Si un campo no tiene método, se busca como propiedad del objeto padre: `tarifaCop()` del
`record` resuelve `tarifaCop`.

La respuesta siempre es JSON con `data` y, si hubo problemas, `errors`. Cada error lleva mensaje, posición, ruta y
una clasificación en `extensions`.

##### 3. Cómo funciona por dentro, paso a paso

```mermaid
sequenceDiagram
  participant C as Cliente (gql.sh)
  participant H as GraphQlHttpHandler (Spring MVC)
  participant G as graphql-java
  participant Q as EnviosController
  participant R as RepositorioEnvios
  C->>H: POST /graphql {query, variables}
  H->>G: ExecutionInput
  G->>G: análisis y validación contra el esquema
  G->>Q: DataFetcher de Query.envio(guia)
  Q->>R: porGuia("EN-8001")
  R-->>Q: Envio (record)
  G->>G: guia, estado… como propiedades; tarifaCop() calculado
  G-->>H: ExecutionResult {data, errors}
  H-->>C: 200 con el JSON {data, errors}
```

Primero, al arrancar, Spring Boot lee los archivos `.graphqls` de `classpath:graphql/`, arma el esquema y busca beans
`@Controller` con métodos anotados. Con eso registra los resolvers.

Segundo, la inspección compara ambos lados y registra el informe. Con todo resuelto, las listas salen vacías.

Tercero, una petición llega por Spring MVC a `GraphQlHttpHandler`. El documento se analiza y se valida: un campo
inexistente se rechaza aquí, sin tocar la base de datos.

Cuarto, el motor recorre el árbol de la consulta. Para `envio(guia:)` llama al método `@QueryMapping`:

```java
@QueryMapping
public Envio envio(@Argument String guia) {
    return repositorio.porGuia(guia).orElse(null);
}
```

Quinto, para cada subcampo del `Envio` usa la propiedad del `record`. El enum `EstadoEnvio` se serializa desde el
texto de la columna. Al final arma `data` con la forma exacta de la consulta.

##### 4. Reglas, variantes y casos límite

Un campo que admite nulo puede devolver `null` sin error: `envio(guia: "EN-0000")` respondió `{"envio":null}`. Un
campo `!` que recibe `null` produce un error, y el nulo sube al padre más cercano que lo admita.

Las mutaciones de una misma petición se ejecutan en serie y cada una es independiente. Si la segunda falla, la
primera ya se aplicó, aunque la respuesta final muestre `data: null` por la propagación de nulos (Tema 3).

`@Argument` convierte un `input` en un `record` por nombre de campo. Con `@Valid` y `@Validated` en el controlador,
Bean Validation se aplica antes de ejecutar el método.

GraphQL sobre HTTP responde `200` aunque haya errores de ejecución; los errores van en el cuerpo. Solo los problemas
de transporte (autenticación, JSON roto) cambian el código HTTP.

Las rutas de los archivos de esquema son configurables (`spring.graphql.schema.locations`) y se pueden agregar
archivos extra (`additional-files`). El esquema completo se puede publicar con `spring.graphql.schema.printer.enabled`.

Las variables evitan armar documentos concatenando texto. El cliente envía `query` con marcadores (`$e`) y un objeto
`variables` aparte; el motor valida el tipo de cada variable contra el esquema. `gql.sh` usa ese mecanismo para la
mutación del ejemplo.

Un `ID` del esquema viaja siempre como texto en JSON, aunque en Java sea un `long`: por eso `rutas` devolvió
`"id":"1"`. Spring GraphQL convierte el argumento al tipo del parámetro del método.

Cambiar el esquema es cambiar un contrato público. Agregar campos opcionales no rompe a nadie; quitar o renombrar sí.
La convención es marcar el campo viejo con `@deprecated(reason: "...")` y retirarlo cuando ningún cliente lo pida.

##### 5. Relación con lo que ya sabes y lo que viene

Los DTO del Módulo 2 cumplían el papel del esquema: decidían qué se exponía. En GraphQL ese contrato es explícito y
lo consulta el cliente. La validación del Módulo 2, Tema 2 se aplica igual a los argumentos.

La flexibilidad tiene un costo: el cliente decide cuántos datos anidados pide, y cada nivel puede ser una consulta a
la base. El Tema 2 lo mide y lo corrige. El Tema 3 limita lo que cada cliente puede hacer.

#### Problema resuelto 1.1
Publica rutas y envíos de reparto con consultas y una mutación protegida, y consúltalos con distintos niveles de
detalle.

**Razonamiento:**
1. El esquema declara tres consultas, dos mutaciones y los tipos `Ruta` y `Envio`.
2. Los datos viven en PostgreSQL; Flyway crea 5 rutas y 40 envíos.
3. El controlador solo resuelve lo que no es una propiedad simple; `tarifaCop` es un método del `record`.
4. Las mutaciones exigen el rol `OPERADOR` (se explica en el Tema 3).

```graphql
# Contrato público de la API de envíos. El servidor solo responde lo que aquí se declara.
type Query {
    "Un envío por su número de guía; null si no existe"
    envio(guia: ID!): Envio
    "Rutas de reparto, opcionalmente filtradas por ciudad"
    rutas(ciudad: String): [Ruta!]!
    "Envíos de una ciudad, paginados con cursores (especificación Connection de Relay)"
    envios(ciudad: String!, first: Int, after: String, last: Int, before: String): EnvioConnection!
}

type Mutation {
    registrarEnvio(entrada: NuevoEnvio!): Envio!
    marcarEntregado(guia: ID!): Envio!
}

type Ruta {
    id: ID!
    ciudad: String!
    repartidor: String!
    "Resuelto por lotes con @BatchMapping"
    envios: [Envio!]!
    "Mismo dato resuelto uno por uno con @SchemaMapping: existe para medir el problema N+1"
    enviosSinLote: [Envio!]!
}

type Envio {
    guia: ID!
    ciudadDestino: String!
    pesoGramos: Int!
    estado: EstadoEnvio!
    "Calculado: 8 000 COP más 3 COP por gramo"
    tarifaCop: Int!
    "La ruta del envío: crea un ciclo Ruta -> Envio -> Ruta en el grafo"
    ruta: Ruta!
}

enum EstadoEnvio {
    REGISTRADO
    EN_RUTA
    ENTREGADO
}

input NuevoEnvio {
    guia: ID!
    ciudadDestino: String!
    pesoGramos: Int!
    rutaId: ID!
}
```

```sql
CREATE TABLE ruta (
    id          BIGINT      PRIMARY KEY,
    ciudad      VARCHAR(60) NOT NULL,
    repartidor  VARCHAR(10) NOT NULL
);

CREATE TABLE envio (
    guia            VARCHAR(10) PRIMARY KEY,
    ciudad_destino  VARCHAR(60) NOT NULL,
    peso_gramos     INTEGER     NOT NULL CHECK (peso_gramos > 0),
    estado          VARCHAR(12) NOT NULL DEFAULT 'REGISTRADO',
    ruta_id         BIGINT      NOT NULL REFERENCES ruta (id)
);
CREATE INDEX envio_ruta ON envio (ruta_id);

-- 5 rutas (3 en Bogotá) y 40 envíos repartidos entre ellas
INSERT INTO ruta VALUES (1, 'Bogotá', 'R-101'), (2, 'Bogotá', 'R-102'), (3, 'Bogotá', 'R-103'),
                        (4, 'Medellín', 'R-201'), (5, 'Cali', 'R-301');
INSERT INTO envio (guia, ciudad_destino, peso_gramos, estado, ruta_id)
SELECT 'EN-' || (8000 + n),
       r.ciudad,
       300 + (n * 137) % 2700,
       CASE WHEN n % 4 = 0 THEN 'ENTREGADO' WHEN n % 4 = 1 THEN 'EN_RUTA' ELSE 'REGISTRADO' END,
       r.id
FROM generate_series(1, 40) AS n JOIN ruta r ON r.id = 1 + (n % 5);
```

```java
package com.academia.envios.dominio;

public record Ruta(long id, String ciudad, String repartidor) {}
```

```java
package com.academia.envios.dominio;

public record Envio(String guia, String ciudadDestino, int pesoGramos, String estado, long rutaId) {

    /** Campo calculado: no existe en la tabla, lo pide el esquema. */
    public int tarifaCop() {
        return 8_000 + pesoGramos * 3;
    }
}
```

```java
package com.academia.envios.dominio;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

/** SQL explícito con JdbcClient: así se ve en el registro cuántas consultas provoca cada operación GraphQL. */
@Repository
public class RepositorioEnvios {

    private static final String COLUMNAS = "guia, ciudad_destino, peso_gramos, estado, ruta_id";
    private final JdbcClient jdbc;

    public RepositorioEnvios(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public Optional<Envio> porGuia(String guia) {
        return jdbc.sql("SELECT " + COLUMNAS + " FROM envio WHERE guia = ?").param(guia).query(Envio.class).optional();
    }

    public List<Ruta> rutas(String ciudad) {
        return ciudad == null
                ? jdbc.sql("SELECT id, ciudad, repartidor FROM ruta ORDER BY id").query(Ruta.class).list()
                : jdbc.sql("SELECT id, ciudad, repartidor FROM ruta WHERE ciudad = ? ORDER BY id").param(ciudad)
                        .query(Ruta.class).list();
    }

    public java.util.Map<Long, Ruta> rutasPorId(Collection<Long> ids) {
        return jdbc.sql("SELECT id, ciudad, repartidor FROM ruta WHERE id IN (:ids)").param("ids", ids)
                .query(Ruta.class).stream().collect(java.util.stream.Collectors.toMap(Ruta::id, r -> r));
    }

    /** Una consulta por ruta: la causa del problema N+1. */
    public List<Envio> deRuta(long rutaId) {
        return jdbc.sql("SELECT " + COLUMNAS + " FROM envio WHERE ruta_id = ? ORDER BY guia").param(rutaId)
                .query(Envio.class).list();
    }

    /** Una sola consulta para muchas rutas: la cura. */
    public List<Envio> deRutas(Collection<Long> rutaIds) {
        return jdbc.sql("SELECT " + COLUMNAS + " FROM envio WHERE ruta_id IN (:ids) ORDER BY guia")
                .param("ids", rutaIds).query(Envio.class).list();
    }

    /** Paginación por llave (keyset): «los siguientes N después de esta guía». Pide uno de más para saber si hay más. */
    public List<Envio> paginaPorCiudad(String ciudad, String despuesDe, int cuantos) {
        return jdbc.sql("SELECT " + COLUMNAS + " FROM envio WHERE ciudad_destino = :ciudad AND guia > :despues "
                        + "ORDER BY guia LIMIT :limite")
                .param("ciudad", ciudad).param("despues", despuesDe).param("limite", cuantos + 1)
                .query(Envio.class).list();
    }

    public Envio insertar(Envio e) {
        jdbc.sql("INSERT INTO envio (" + COLUMNAS + ") VALUES (?, ?, ?, ?, ?)")
                .params(e.guia(), e.ciudadDestino(), e.pesoGramos(), e.estado(), e.rutaId()).update();
        return e;
    }

    public Envio marcarEntregado(String guia) {
        int filas = jdbc.sql("UPDATE envio SET estado = 'ENTREGADO' WHERE guia = ?").param(guia).update();
        if (filas == 0) {
            throw new EnvioNoEncontradoException(guia);
        }
        return porGuia(guia).orElseThrow();
    }
}
```

```java
package com.academia.envios.graphql;

import com.academia.envios.dominio.Envio;
import com.academia.envios.dominio.RepositorioEnvios;
import com.academia.envios.dominio.Ruta;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.data.domain.KeysetScrollPosition;
import org.springframework.data.domain.ScrollPosition;
import org.springframework.data.domain.Window;
import org.springframework.graphql.data.method.annotation.Argument;
import org.springframework.graphql.data.method.annotation.BatchMapping;
import org.springframework.graphql.data.method.annotation.MutationMapping;
import org.springframework.graphql.data.method.annotation.QueryMapping;
import org.springframework.graphql.data.method.annotation.SchemaMapping;
import org.springframework.graphql.data.query.ScrollSubrange;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Controller;
import org.springframework.validation.annotation.Validated;

/** Cada método resuelve un campo del esquema; el nombre del método coincide con el del campo. */
@Controller
@Validated
public class EnviosController {

    public record NuevoEnvio(@NotBlank @Pattern(regexp = "EN-\\d{4}") String guia, @NotBlank String ciudadDestino,
                             @Positive @Max(50_000) int pesoGramos, long rutaId) {}

    private final RepositorioEnvios repositorio;

    public EnviosController(RepositorioEnvios repositorio) {
        this.repositorio = repositorio;
    }

    @QueryMapping
    public Envio envio(@Argument String guia) {
        return repositorio.porGuia(guia).orElse(null);           // null es válido: el campo admite null
    }

    @QueryMapping
    public List<Ruta> rutas(@Argument String ciudad) {
        return repositorio.rutas(ciudad);
    }

    /** N+1: GraphQL llama a este método una vez por cada ruta de la respuesta. */
    @SchemaMapping(typeName = "Ruta", field = "enviosSinLote")
    public List<Envio> enviosSinLote(Ruta ruta) {
        return repositorio.deRuta(ruta.id());
    }

    /** Lote: recibe todas las rutas de la respuesta y devuelve un mapa ruta -> envíos. Un DataLoader por debajo. */
    @BatchMapping(typeName = "Ruta", field = "envios")
    public Map<Ruta, List<Envio>> envios(List<Ruta> rutas) {
        Map<Long, List<Envio>> porRuta = repositorio.deRutas(rutas.stream().map(Ruta::id).toList())
                .stream().collect(Collectors.groupingBy(Envio::rutaId));
        return rutas.stream().collect(Collectors.toMap(r -> r, r -> porRuta.getOrDefault(r.id(), List.of())));
    }

    /** El ciclo inverso, también por lotes: una consulta para todas las rutas de los envíos de la respuesta. */
    @BatchMapping(typeName = "Envio", field = "ruta")
    public Map<Envio, Ruta> ruta(List<Envio> envios) {
        Map<Long, Ruta> rutas = repositorio.rutasPorId(envios.stream().map(Envio::rutaId).distinct().toList());
        return envios.stream().collect(Collectors.toMap(e -> e, e -> rutas.get(e.rutaId())));
    }

    /** Paginación: Spring GraphQL convierte el Window en EnvioConnection (edges, cursor, pageInfo). */
    @QueryMapping
    public Window<Envio> envios(@Argument String ciudad, ScrollSubrange subrango) {
        int cuantos = subrango.count().orElse(5);
        String despues = subrango.position()
                .map(p -> (String) ((KeysetScrollPosition) p).getKeys().get("guia"))
                .orElse("");
        List<Envio> filas = repositorio.paginaPorCiudad(ciudad, despues, cuantos);
        boolean hayMas = filas.size() > cuantos;
        List<Envio> pagina = hayMas ? filas.subList(0, cuantos) : filas;
        return Window.from(pagina, i -> ScrollPosition.forward(Map.of("guia", pagina.get(i).guia())), hayMas);
    }

    @MutationMapping
    @PreAuthorize("hasRole('OPERADOR')")
    public Envio registrarEnvio(@Argument @Valid NuevoEnvio entrada) {
        return repositorio.insertar(new Envio(entrada.guia(), entrada.ciudadDestino(), entrada.pesoGramos(),
                "REGISTRADO", entrada.rutaId()));
    }

    @MutationMapping
    @PreAuthorize("hasRole('OPERADOR')")
    public Envio marcarEntregado(@Argument String guia) {
        return repositorio.marcarEntregado(guia);
    }
}
```

Informe de inspección del arranque normal:

```text
03:12:18.939 INFO o.s.b.g.a.GraphQlAutoConfiguration: GraphQL schema inspection:
	Unmapped fields: {}
	Unmapped registrations: {}
	Unmapped arguments: {}
	Field nullness errors: {}
	Argument nullness errors: {}
	Skipped types: []
```

```text
$ ./gql.sh cliente:cliente123 '{ envio(guia: "EN-8001") { guia ciudadDestino pesoGramos estado tarifaCop } }' && ./gql.sh cliente:cliente123 '{ envio(guia: "EN-0000") { guia } }' && ./gql.sh cliente:cliente123 '{ rutas(ciudad: "Bogotá") { id repartidor } }'
{"data":{"envio":{"guia":"EN-8001","ciudadDestino":"Bogotá","pesoGramos":437,"estado":"EN_RUTA","tarifaCop":9311}}}
{"data":{"envio":null}}
{"data":{"rutas":[{"id":"1","repartidor":"R-101"},{"id":"2","repartidor":"R-102"},{"id":"3","repartidor":"R-103"}]}}
```

```text
$ ./gql.sh operador:operador123 'mutation($e: NuevoEnvio!) { registrarEnvio(entrada: $e) { guia estado tarifaCop } }' '{"e":{"guia":"EN-9001","ciudadDestino":"Cali","pesoGramos":1000,"rutaId":5}}'
{"data":{"registrarEnvio":{"guia":"EN-9001","estado":"REGISTRADO","tarifaCop":11000}}}
```

```text
$ ./gql.sh cliente:cliente123 '{ envio(guia: "EN-8001") { guia remitente } }'
{"errors":[{"message":"Validation error (FieldUndefined@[envio/remitente]) : Field 'remitente' in type 'Envio' is undefined","locations":[{"line":1,"column":33}],"extensions":{"classification":"ValidationError"}}]}
```

```text
$ curl -s -u cliente:cliente123 localhost:8340/graphql/schema | sed -n '1,12p'
"This directive allows results to be deferred during execution"
directive @defer(
    "Deferred behaviour is controlled by this argument"
    if: Boolean! = true,
    "A unique label that represents the fragment being deferred"
    label: String
  ) on FRAGMENT_SPREAD | INLINE_FRAGMENT

"Marks the field, argument, input field or enum value as deprecated"
directive @deprecated(
    "The reason for the deprecation"
    reason: String! = "No longer supported"
```

**Explicación por partes.**
- `EN-8001` pesa 437 g: 8 000 + 437 × 3 = 9 311 COP, calculado por `tarifaCop()` del `record`.
- La guía inexistente devolvió `null` sin error: el campo `envio` admite nulo.
- La mutación del operador devolvió solo los tres campos pedidos.
- `remitente` no existe en el esquema: la petición se rechazó en la validación, con clasificación `ValidationError`.
- El esquema impreso en `/graphql/schema` empieza por las directivas estándar de GraphQL (`@defer`, `@deprecated`); tus tipos vienen después.

> **Error común.** Agregar un campo al esquema sin resolverlo. Con un archivo extra que declara
> `valorAsegurado: Int!` en `Envio`:
>
> ```graphql
> # ERROR A PROPÓSITO: un campo en el esquema que ningún controlador ni propiedad del record resuelve
> extend type Envio {
>     valorAsegurado: Int!
> }
> ```
>
> El arranque lo avisó:
>
> ```text
> 03:12:05.454 INFO o.s.b.g.a.GraphQlAutoConfiguration: GraphQL schema inspection:
> 	Unmapped fields: {Envio=[valorAsegurado]}
> 	Unmapped registrations: {}
> 	Unmapped arguments: {}
> 	Field nullness errors: {}
> 	Argument nullness errors: {}
> 	Skipped types: []
> ```
>
> Y la primera consulta que lo pidió falló:
>
> ```text
> $ ./gql.sh cliente:cliente123 '{ envio(guia: "EN-8001") { guia valorAsegurado } }'
> {"errors":[{"message":"The field at path '/envio/valorAsegurado' was declared as a non null type, but the code involved in retrieving data has wrongly returned a null value.  The graphql specification requires that the parent field be set to null, or if that is non nullable that it bubble up null to its parent and so on. The non-nullable type is 'Int' within parent type 'Envio'","path":["envio","valorAsegurado"],"extensions":{"classification":"NullValueInNonNullableField"}}],"data":{"envio":null}}
> ```
>
> El informe aparece en el registro con nivel INFO de `org.springframework.boot.graphql.autoconfigure`: súbelo a INFO
> en tu configuración o lo pierdes.

> **Buena práctica.** Haz obligatorios (`!`) solo los campos que de verdad nunca faltan. Un `!` de más convierte un
> dato ausente en un error que anula al padre.

> **Prevenir errores.** Revisa el informe de inspección en cada arranque de desarrollo y en las pruebas. Todas sus
> listas deben salir vacías.

#### Checkpoint 1.1
¿Qué responde `{ envio(guia: "EN-0000") { guia } }` y por qué no es un error?

Respuesta: `{"data":{"envio":null}}`. El campo `envio` admite nulo; no encontrar la guía es un resultado válido.

#### Checkpoint 1.2
¿Por qué `tarifaCop` no necesita un método en el controlador?

Respuesta: Spring GraphQL busca una propiedad con ese nombre en el objeto padre; el `record` `Envio` tiene el método `tarifaCop()`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Levanta y arranca
`./servicios.sh`, `./gradlew bootJar` y `java -jar build/libs/sb14-0.0.1-SNAPSHOT.jar`. Lee el informe de inspección.

#### Paso 2 · Consulta a tu medida
Ejecuta `./gql.sh cliente:cliente123 '{ envio(guia: "EN-8001") { guia estado } }'` y luego pide más campos.

#### Paso 3 · Rompe el esquema
Arranca con `--spring.graphql.schema.additional-files=file:errores/campo-sin-mapear.graphqls` y consulta `valorAsegurado`.

#### Resumen
- El **esquema GraphQL** es el contrato: tipos, campos, nulidad y operaciones.
- Una **query** lee; una **mutation** cambia datos y sus campos raíz corren en serie.
- Cada campo tiene un **resolver**: un método anotado o una propiedad del objeto.
- Un **tipo de entrada** agrupa los argumentos y se convierte en un `record`.
- La **inspección del esquema** lista al arrancar lo que no tiene resolver.
- Un campo inexistente se rechaza en la validación, antes de ejecutar nada.

#### Ejercicio verificable 1
Básico. ¿Qué repartidores tienen rutas en Bogotá?

Respuesta esperada: `R-101`, `R-102` y `R-103` (ids 1, 2 y 3).

#### Ejercicio verificable 2
Intermedio. Registra `EN-9001` a Cali con 1 000 g en la ruta 5. ¿Qué tarifa devuelve?

Respuesta esperada: 11 000 COP (8 000 + 1 000 × 3), con estado `REGISTRADO`.

#### Ejercicio verificable 3
Reto. ¿Qué clasificación y qué mensaje recibes al pedir `remitente` en un `Envio`?

Respuesta esperada: `ValidationError` con `Validation error (FieldUndefined@[envio/remitente]) : Field 'remitente' in type 'Envio' is undefined`.

#### En el trabajo
GraphQL aparece cuando muchos clientes distintos consumen los mismos datos: aplicaciones móviles, tableros y socios.
El esquema se versiona como un contrato público; los equipos agregan campos y marcan los viejos con `@deprecated`
en lugar de romperlos.

</details>

### Tema 2: DataLoader, N+1 y paginación · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- medir en el registro de SQL el problema N+1 de un campo anidado;
- resolver un campo por lotes con `@BatchMapping` y explicar el DataLoader que usa por debajo;
- paginar con cursores (`first`, `after`, `pageInfo`) devolviendo un `Window` de Spring Data;
- leer un cursor y saber qué riesgos tiene publicarlo.

**Conceptos clave:** problema N+1 en GraphQL, DataLoader, BatchMapping, paginación con cursores, Connection, ScrollSubrange

#### El problema
La central pide `{ rutas { repartidor envios { guia } } }`. Con 5 rutas, la consulta parece barata. Pero cada ruta
resuelve sus envíos por separado: una consulta para las rutas y otra por cada ruta. Con 500 rutas serían 501
consultas en una sola petición. Además, Bogotá tiene cientos de envíos y la pantalla los muestra de a 4. ¿Cómo
resuelves los campos anidados en lote y cómo paginas sin que una inserción haga repetir o saltar filas?

#### Glosario del tema

**problema N+1 en GraphQL**
- **Definición técnica:** patrón en el que resolver un campo de lista hijo ejecuta una consulta por cada elemento padre, además de la consulta de los padres.
- **En palabras sencillas:** ir a la bodega una vez por cada pedido, en vez de llevar la lista completa en un viaje.
- **Dónde se rompe la comparación:** no se ve en el código del resolver: aparece al combinarlo con la consulta del cliente.
- **Ejemplo:** `enviosSinLote` produjo 1 consulta de rutas y 5 de envíos.
- **Error típico:** probar con 3 filas y descubrir el problema con 3 000.

**DataLoader**
- **Definición técnica:** utilidad de `java-dataloader` que acumula las claves pedidas durante un nivel de la ejecución y las resuelve juntas con una función de lote; también evita pedir dos veces la misma clave.
- **En palabras sencillas:** el ayudante que junta todos los pedidos de la ronda y va a la bodega una sola vez.
- **Dónde se rompe la comparación:** el lote solo junta lo pedido en el mismo nivel de la consulta; niveles distintos son lotes distintos.
- **Ejemplo:** Spring GraphQL registra uno por cada `@BatchMapping`.
- **Error típico:** devolver la lista del lote en otro orden o sin las claves que no tienen datos.

**BatchMapping**
- **Definición técnica:** anotación de Spring for GraphQL que registra un método que recibe la lista de objetos padre y devuelve un `Map<Padre, Valor>`; por debajo crea el `DataLoader`.
- **En palabras sencillas:** escribes «dame todas las rutas y te devuelvo los envíos de cada una».
- **Dónde se rompe la comparación:** el mapa debe tener una entrada por cada padre, aunque sea una lista vacía.
- **Ejemplo:** `@BatchMapping(typeName = "Ruta", field = "envios")`.
- **Error típico:** usar como clave un objeto sin `equals` correcto; con `record`, `equals` viene incluido.

**paginación con cursores**
- **Definición técnica:** paginación en la que cada elemento trae un marcador opaco (cursor) y el cliente pide «los N siguientes después de este cursor»; en SQL se implementa con `WHERE clave > :ultima ORDER BY clave LIMIT N`.
- **En palabras sencillas:** un separador en el libro, en vez de «página 7».
- **Dónde se rompe la comparación:** el separador no sabe cuántas páginas hay; no permite saltar a la página 50.
- **Ejemplo:** `envios(ciudad: "Bogotá", first: 4, after: $c)`.
- **Error típico:** paginar con `OFFSET`: si alguien inserta mientras navegas, se repiten o se saltan filas.

**Connection**
- **Definición técnica:** convención de paginación (especificación de Relay) con tipos `XConnection { edges { cursor node } pageInfo { hasNextPage endCursor … } }`; Spring GraphQL genera esos tipos para cualquier tipo del esquema que termine en `Connection`.
- **En palabras sencillas:** un sobre estándar para mandar una página: los elementos, sus separadores y si hay más.
- **Dónde se rompe la comparación:** no trae el total; contarlo es otra consulta.
- **Ejemplo:** `EnvioConnection!` en el esquema, sin declarar sus tipos a mano.
- **Error típico:** declarar a mano `EnvioConnection` y que choque con el generado.

**ScrollSubrange**
- **Definición técnica:** argumento de controlador de Spring for GraphQL que reúne `first`/`after` o `last`/`before` en una posición (`ScrollPosition`) y una cantidad.
- **En palabras sencillas:** la petición «dame 4 después de este separador», ya traducida a Java.
- **Dónde se rompe la comparación:** trae la posición decodificada; validar que tenga sentido es tu trabajo.
- **Ejemplo:** `subrango.count().orElse(5)` y `subrango.position()`.
- **Error típico:** no poner un tamaño máximo: un cliente pide `first: 1000000`.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo

Un auxiliar de bodega recibe una lista de cinco rutas y debe traer los paquetes de cada una. Si va a la estantería
una vez por ruta, hace cinco viajes. Si lee la lista entera y trae todo en un viaje, hace uno. Con quinientas rutas,
la diferencia es enorme.

GraphQL, por diseño, resuelve campo por campo: para cada ruta pregunta «¿cuáles son tus envíos?». Esa es la causa
del problema N+1. El DataLoader es el auxiliar que espera a juntar todas las preguntas del mismo nivel y las
responde con un solo viaje.

Paginar es otro viaje bien planeado. En vez de «dame la página 3», el cliente dice «dame cuatro después de
`EN-8006`». Si mientras tanto llega un envío nuevo, la siguiente página no se corre ni repite.

##### 2. Definición formal y vocabulario

En graphql-java, cada campo tiene un `DataFetcher`. Con `@SchemaMapping`, el `DataFetcher` de `Ruta.enviosSinLote`
se llama una vez por ruta: es el **problema N+1 en GraphQL**.

Un **DataLoader** cambia el contrato. El `DataFetcher` no devuelve el valor, sino una promesa: «cuando se resuelva
la clave R». Cuando el motor terminó de despachar el nivel, llama a la función de lote con todas las claves. Spring
for GraphQL lo arma solo con **BatchMapping**: el método recibe la lista de padres y devuelve el mapa.

La **paginación con cursores** sigue la especificación **Connection**. El esquema declara `EnvioConnection!` y
Spring GraphQL genera `EnvioConnection`, `EnvioEdge` y `PageInfo` (con `ConnectionTypeDefinitionConfigurer`, que
Spring Boot registra). El controlador devuelve un `Window<Envio>` de Spring Data; un adaptador lo convierte en
`edges` y `pageInfo`.

Los cursores salen de un `CursorStrategy`. Para posiciones por llave, Spring GraphQL 2.1 usa
`ScrollPositionCursorStrategy` con prefijo `K_` y la llave en JSON, codificada en Base64. **ScrollSubrange**
entrega esa posición ya decodificada.

##### 3. Cómo funciona por dentro, paso a paso

```mermaid
sequenceDiagram
  participant G as graphql-java
  participant Q as rutas()
  participant D as DataLoader de Ruta.envios
  participant B as envios(List<Ruta>)
  participant P as PostgreSQL
  G->>Q: Query.rutas
  Q->>P: SELECT … FROM ruta (1 consulta)
  loop por cada una de las 5 rutas
    G->>D: load(ruta) → promesa
  end
  G->>D: dispatch al terminar el nivel
  D->>B: envios([5 rutas])
  B->>P: SELECT … WHERE ruta_id IN (?, ?, ?, ?, ?) (1 consulta)
  B-->>D: Map<Ruta, List<Envio>>
  D-->>G: completa las 5 promesas
```

Primero, al arrancar, Spring GraphQL encuentra el método `@BatchMapping` y registra un `DataLoader` con clave
`Ruta` en el `DataLoaderRegistry` de cada petición. También registra un `DataFetcher` para `Ruta.envios` que, en vez
de buscar, llama a `dataLoader.load(ruta)`.

Segundo, el motor resuelve `rutas` con una consulta. Luego, para cada una de las 5 rutas, llama al `DataFetcher` de
`envios`, que solo encola la ruta y devuelve una promesa.

Tercero, cuando no quedan campos por despachar en ese nivel, el motor ejecuta el lote. Tu método recibe las 5 rutas
y hace una sola consulta con `IN`:

```java
@BatchMapping(typeName = "Ruta", field = "envios")
public Map<Ruta, List<Envio>> envios(List<Ruta> rutas) { … }
```

Cuarto, el mapa completa las promesas y el motor sigue con los campos de cada envío.

Quinto, para la paginación, `ScrollSubrange` llega con `count` (de `first`) y `position` (de `after`, decodificado).
El controlador consulta `cuantos + 1` filas: si llegan más de las pedidas, hay página siguiente. `Window.from` arma la
ventana con una posición por elemento, de la que salen los cursores.

##### 4. Reglas, variantes y casos límite

El lote se arma por nivel. Si la consulta pide `rutas { envios { ruta { … } } }`, hay un lote por cada nivel: en el
laboratorio, tres consultas para tres niveles, sin importar cuántas filas haya en cada uno.

El mapa del lote debe tener entrada para cada padre. Una ruta sin envíos necesita una lista vacía, no la ausencia de
la clave; por eso el código usa `getOrDefault(r.id(), List.of())`.

La paginación por llave necesita un orden total y estable. `ORDER BY guia` funciona porque la guía es única. Ordenar
por fecha sola no basta si dos filas comparten fecha: agrega la llave como desempate.

El cursor es Base64, no cifrado. En el laboratorio, `endCursor` decodificado mostró
`K_["java.util.Collections$UnmodifiableMap",{"guia":"EN-8006"}]`: deja ver el nombre de una clase Java y la llave. Un
cliente puede fabricar cursores; trata su contenido como entrada no confiable.

`last`/`before` pagina hacia atrás; el `ScrollSubrange` lo indica con `forward() == false`. Este laboratorio solo
implementa la dirección hacia adelante.

Limita `first`. Sin un máximo, un cliente puede pedir un millón de filas en una página.

##### 5. Relación con lo que ya sabes y lo que viene

El N+1 del Módulo 4, Tema 2 venía de la carga perezosa de JPA. Aquí viene de la forma de ejecutar GraphQL, y la cura
es la misma idea: pedir todo junto.

La paginación HTTP del Módulo 2, Tema 6 usaba páginas numeradas con un límite. Los cursores resuelven el problema de
las inserciones concurrentes, a cambio de no poder saltar a una página arbitraria.

El Tema 3 limita la profundidad de las consultas: con un ciclo `Ruta → Envio → Ruta`, un cliente podría encadenar
niveles sin fin, y cada nivel es al menos un lote.

#### Problema resuelto 2.1
Mide las consultas SQL de `rutas { envios }` con y sin lote, recorre el ciclo `Envio.ruta` y pagina los envíos de
Bogotá de a 4.

**Razonamiento:**
1. El mismo dato se expone en dos campos: `enviosSinLote` con `@SchemaMapping` y `envios` con `@BatchMapping`.
2. El registro de `JdbcTemplate` en DEBUG muestra cada SQL; se cuentan.
3. `Envio.ruta` también es un lote, para que el ciclo no reintroduzca el N+1.
4. La paginación consulta un elemento de más para calcular `hasNextPage`.

Los métodos relevantes están en `EnviosController` (Tema 1): `enviosSinLote`, `envios`, `ruta` y `envios(ciudad,
subrango)`.

Sin lote:

```text
$ ./gql.sh cliente:cliente123 '{ rutas { repartidor enviosSinLote { guia } } }' | jq -c '[.data.rutas[] | {repartidor, envios: (.enviosSinLote | length)}]'
[{"repartidor":"R-101","envios":8},{"repartidor":"R-102","envios":8},{"repartidor":"R-103","envios":8},{"repartidor":"R-201","envios":8},{"repartidor":"R-301","envios":9}]
```

```text
03:12:23.249 SQL [SELECT id, ciudad, repartidor FROM ruta ORDER BY id]
03:12:23.263 SQL [SELECT guia, ciudad_destino, peso_gramos, estado, ruta_id FROM envio WHERE ruta_id = ? ORDER BY guia]
03:12:23.274 SQL [SELECT guia, ciudad_destino, peso_gramos, estado, ruta_id FROM envio WHERE ruta_id = ? ORDER BY guia]
03:12:23.285 SQL [SELECT guia, ciudad_destino, peso_gramos, estado, ruta_id FROM envio WHERE ruta_id = ? ORDER BY guia]
03:12:23.291 SQL [SELECT guia, ciudad_destino, peso_gramos, estado, ruta_id FROM envio WHERE ruta_id = ? ORDER BY guia]
03:12:23.295 SQL [SELECT guia, ciudad_destino, peso_gramos, estado, ruta_id FROM envio WHERE ruta_id = ? ORDER BY guia]
```

Con `@BatchMapping`:

```text
$ ./gql.sh cliente:cliente123 '{ rutas { repartidor envios { guia } } }' | jq -c '[.data.rutas[] | {repartidor, envios: (.envios | length)}]'
[{"repartidor":"R-101","envios":8},{"repartidor":"R-102","envios":8},{"repartidor":"R-103","envios":8},{"repartidor":"R-201","envios":8},{"repartidor":"R-301","envios":9}]
```

```text
03:12:24.496 SQL [SELECT id, ciudad, repartidor FROM ruta ORDER BY id]
03:12:24.580 SQL [SELECT guia, ciudad_destino, peso_gramos, estado, ruta_id FROM envio WHERE ruta_id IN (?, ?, ?, ?, ?) ORDER BY guia]
```

Tres niveles con el ciclo:

```text
$ ./gql.sh cliente:cliente123 '{ rutas(ciudad: "Cali") { envios { guia ruta { repartidor } } } }' | jq -c '.data.rutas[0].envios[0:3]'
[{"guia":"EN-8004","ruta":{"repartidor":"R-301"}},{"guia":"EN-8009","ruta":{"repartidor":"R-301"}},{"guia":"EN-8014","ruta":{"repartidor":"R-301"}}]
```

```text
03:12:25.854 SQL [SELECT id, ciudad, repartidor FROM ruta WHERE ciudad = ? ORDER BY id]
03:12:25.860 SQL [SELECT guia, ciudad_destino, peso_gramos, estado, ruta_id FROM envio WHERE ruta_id IN (?) ORDER BY guia]
03:12:25.875 SQL [SELECT id, ciudad, repartidor FROM ruta WHERE id IN (?)]
```

Paginación:

```text
$ ./gql.sh cliente:cliente123 'query($c: String) { envios(ciudad: "Bogotá", first: 4, after: $c) { edges { cursor node { guia } } pageInfo { hasNextPage endCursor } } }' '{"c":null}' | jq -c '.data.envios | {guias: [.edges[].node.guia], pageInfo}'
{"guias":["EN-8001","EN-8002","EN-8005","EN-8006"],"pageInfo":{"hasNextPage":true,"endCursor":"S19bImphdmEudXRpbC5Db2xsZWN0aW9ucyRVbm1vZGlmaWFibGVNYXAiLHsiZ3VpYSI6IkVOLTgwMDYifV0="}}
```

```text
$ ./gql.sh cliente:cliente123 'query($c: String) { envios(ciudad: "Bogotá", first: 4, after: $c) { edges { node { guia } } pageInfo { hasNextPage endCursor } } }' '{"c":"S19bImphdmEudXRpbC5Db2xsZWN0aW9ucyRVbm1vZGlmaWFibGVNYXAiLHsiZ3VpYSI6IkVOLTgwMDYifV0="}' | jq -c '.data.envios | {guias: [.edges[].node.guia], pageInfo}'
{"guias":["EN-8007","EN-8010","EN-8011","EN-8012"],"pageInfo":{"hasNextPage":true,"endCursor":"S19bImphdmEudXRpbC5Db2xsZWN0aW9ucyRVbm1vZGlmaWFibGVNYXAiLHsiZ3VpYSI6IkVOLTgwMTIifV0="}}
```

```text
$ echo 'S19bImphdmEudXRpbC5Db2xsZWN0aW9ucyRVbm1vZGlmaWFibGVNYXAiLHsiZ3VpYSI6IkVOLTgwMDYifV0=' | base64 -d; echo
K_["java.util.Collections$UnmodifiableMap",{"guia":"EN-8006"}]
```

**Explicación por partes.**
- Sin lote: 1 consulta de rutas y 5 de envíos, una por ruta (`WHERE ruta_id = ?`). Seis en total.
- Con lote: 2 consultas, la segunda con `IN (?, ?, ?, ?, ?)`. Con 500 rutas seguirían siendo 2.
- El ciclo `rutas → envios → ruta` hizo 3 consultas, una por nivel.
- R-301 tiene 9 envíos: los 8 iniciales más `EN-9001`, registrado en el Tema 1.
- La segunda página empieza en `EN-8007`, justo después del cursor `EN-8006`, sin repetir ni saltar.

> **Error común.** Resolver una lista anidada con `@SchemaMapping` sin pensar en el lote. El resultado es correcto y
> el código se ve limpio; el costo aparece en el registro de SQL: 6 consultas para 5 rutas. Busca siempre el patrón
> repetido `WHERE … = ?` en el registro.

> **Buena práctica.** Usa `@BatchMapping` para todo campo anidado que vaya a la base de datos o a otro servicio, y
> mide con el registro de SQL en desarrollo.

> **Prevenir errores.** Valida el contenido de un cursor antes de usarlo en SQL y fija un máximo para `first`. El
> cursor viaja en claro (Base64) y el cliente lo puede cambiar.

> **Rendimiento.** La paginación por llave usa el índice de la llave y cuesta lo mismo en la página 1 que en la 1 000.
> `OFFSET` recorre y descarta todas las filas anteriores.

#### Checkpoint 2.1
Con 50 rutas, ¿cuántas consultas hacen `enviosSinLote` y `envios`?

Respuesta: 51 y 2. El lote no depende del número de rutas.

#### Checkpoint 2.2
¿Por qué la consulta de paginación pide `LIMIT cuantos + 1`?

Respuesta: si llegan más filas de las pedidas, hay página siguiente; así se calcula `hasNextPage` sin contar el total.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Mide el N+1
Pide `{ rutas { repartidor enviosSinLote { guia } } }` y cuenta las líneas `Executing prepared SQL statement`.

#### Paso 2 · Compara con el lote
Pide lo mismo con `envios` y vuelve a contar.

#### Paso 3 · Pagina
Pide la primera página de Bogotá con `first: 4`, copia `endCursor` y pide la siguiente. Decodifica el cursor con `base64 -d`.

#### Resumen
- El **problema N+1 en GraphQL** aparece al resolver una lista hija por cada padre.
- Un **DataLoader** junta las claves de un nivel y las resuelve en un lote.
- **BatchMapping** crea ese DataLoader: recibe la lista de padres y devuelve un mapa.
- La **paginación con cursores** usa una llave estable, no un número de página.
- **Connection** es el formato estándar de la página; Spring GraphQL genera sus tipos.
- **ScrollSubrange** entrega la posición y la cantidad pedidas; el cursor es Base64, no un secreto.

#### Ejercicio verificable 1
Básico. ¿Cuántas sentencias SQL ejecutó `{ rutas { repartidor enviosSinLote { guia } } }`?

Respuesta esperada: 6 (1 de rutas y 5 de envíos).

#### Ejercicio verificable 2
Intermedio. ¿Qué guías trae la segunda página de Bogotá con `first: 4` y hay más páginas?

Respuesta esperada: `EN-8007`, `EN-8010`, `EN-8011` y `EN-8012`, con `hasNextPage: true`.

#### Ejercicio verificable 3
Reto. ¿Qué contiene el cursor de `EN-8006` al decodificarlo y qué dos cosas deja ver?

Respuesta esperada: `K_["java.util.Collections$UnmodifiableMap",{"guia":"EN-8006"}]`. Deja ver una clase Java de la
implementación y la llave de paginación.

#### En el trabajo
Todo servidor GraphQL en producción tiene una regla: ningún campo anidado sin lote. Los equipos revisan el número de
consultas por operación con trazas (Micrometer y OpenTelemetry) y paginan con cursores todas las listas que pueden
crecer.

</details>

### Tema 3: Seguridad, errores y testing · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- exigir autenticación en `/graphql` y un rol en cada mutación con `@PreAuthorize`;
- limitar la profundidad de las consultas con una `Instrumentation` de graphql-java;
- traducir excepciones del dominio a errores GraphQL clasificados y ocultar los inesperados;
- probar la capa GraphQL en rebanada (`@GraphQlTest`) y de punta a punta (`HttpGraphQlTester`).

**Conceptos clave:** autorización por campo, profundidad de consulta, clasificación de errores, DataFetcherExceptionResolver, GraphQlTester

#### El problema
La API tiene una sola URL. Un cliente de la aplicación pública no debe poder marcar envíos como entregados. Un
atacante puede escribir una consulta que recorre `rutas → envios → ruta → envios…` diez niveles y tumba la base de
datos. Y cuando algo falla, el cliente necesita saber si fue «no existe», «no tienes permiso» o «error nuestro», sin
ver trazas internas. ¿Cómo proteges y pruebas todo eso si no hay una URL por operación?

#### Glosario del tema

**autorización por campo**
- **Definición técnica:** control de acceso aplicado al resolver de cada campo u operación, típicamente con `@PreAuthorize` de Spring Security sobre el método del controlador.
- **En palabras sencillas:** el portero no está en la puerta del edificio sino en la puerta de cada oficina.
- **Dónde se rompe la comparación:** la puerta del edificio también existe: `/graphql` exige autenticación HTTP.
- **Ejemplo:** `@PreAuthorize("hasRole('OPERADOR')")` en `marcarEntregado`.
- **Error típico:** proteger solo por URL: en GraphQL todas las operaciones comparten `/graphql`.

**profundidad de consulta**
- **Definición técnica:** número de niveles anidados de una operación; `MaxQueryDepthInstrumentation` de graphql-java la rechaza antes de ejecutar si supera un máximo.
- **En palabras sencillas:** un límite a cuántas cajas dentro de cajas puede pedir un cliente.
- **Dónde se rompe la comparación:** limita la forma, no el costo total; una consulta ancha y poco profunda también pesa.
- **Ejemplo:** `maximum query depth exceeded 7 > 5`.
- **Error típico:** crear ciclos en el esquema sin ningún límite.

**clasificación de errores**
- **Definición técnica:** valor de `extensions.classification` de cada error GraphQL; Spring GraphQL define `ErrorType` con `BAD_REQUEST`, `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND` e `INTERNAL_ERROR`.
- **En palabras sencillas:** la etiqueta que le dice al cliente qué clase de problema hubo.
- **Dónde se rompe la comparación:** el código HTTP sigue siendo 200; la etiqueta va dentro del cuerpo.
- **Ejemplo:** `"classification":"NOT_FOUND"`.
- **Error típico:** que el cliente decida por el texto del mensaje en vez de por la clasificación.

**DataFetcherExceptionResolver**
- **Definición técnica:** interfaz de Spring GraphQL que convierte una excepción de un resolver en errores GraphQL; `DataFetcherExceptionResolverAdapter` simplifica escribir uno.
- **En palabras sencillas:** el traductor de excepciones Java a mensajes para el cliente.
- **Dónde se rompe la comparación:** si ningún resolver la reconoce, Spring GraphQL devuelve `INTERNAL_ERROR` con un id, sin el mensaje.
- **Ejemplo:** `ErroresGraphQl` traduce `EnvioNoEncontradoException` a `NOT_FOUND`.
- **Error típico:** devolver el mensaje de cualquier excepción y filtrar SQL o nombres de tablas.

**GraphQlTester**
- **Definición técnica:** cliente de pruebas de Spring GraphQL que envía documentos y verifica `data` por rutas JSON y `errors`; existen variantes sin HTTP (`@GraphQlTest`) y por HTTP (`HttpGraphQlTester`).
- **En palabras sencillas:** un cliente de mentira que además revisa las respuestas.
- **Dónde se rompe la comparación:** en rebanada no hay filtros HTTP ni base de datos: solo la capa GraphQL.
- **Ejemplo:** `graphQl.document("mutation { … }").execute().errors().expect(…)`.
- **Error típico:** olvidar verificar los errores: `GraphQlTester` falla si hay errores inesperados, salvo que los revises.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo

En un edificio de oficinas con una sola entrada, el vigilante de la puerta revisa que tengas carné. Pero eso no
basta: la oficina de tesorería tiene su propia cerradura. GraphQL es ese edificio: `/graphql` es la entrada y cada
mutación es una oficina con su cerradura.

También hay que limitar lo que se puede pedir de una vez. Si el esquema permite ir de una ruta a sus envíos y de cada
envío otra vez a su ruta, alguien puede pedir cajas dentro de cajas sin fin. Un límite de profundidad corta esa
consulta antes de que llegue a la base de datos.

Por último, los errores. El cliente necesita una etiqueta clara («no existe», «sin permiso») y nunca el detalle
interno. Lo que la aplicación no reconoce se reporta como error interno con un número para buscarlo en el registro.

##### 2. Definición formal y vocabulario

La primera capa es HTTP: un `SecurityFilterChain` exige autenticación básica para `/graphql`. Sin credenciales, el
filtro responde 401 antes de llegar al motor GraphQL.

La segunda capa es la **autorización por campo** con `@EnableMethodSecurity` y `@PreAuthorize`. Spring Security crea
un proxy del controlador; si el rol no alcanza, lanza `AccessDeniedException`. El `SecurityDataFetcherExceptionResolver`
de Spring GraphQL la convierte en `FORBIDDEN`.

La **profundidad de consulta** se controla con una `Instrumentation`: Spring Boot agrega al motor cualquier bean de
ese tipo. `MaxQueryDepthInstrumentation(5)` analiza el documento antes de ejecutarlo.

Los errores pasan por la cadena de **DataFetcherExceptionResolver**. Cada uno devuelve errores o `null` para que
siga el siguiente. Al final, lo no resuelto se registra como `Unresolved … for executionId …` y el cliente recibe
`INTERNAL_ERROR` con ese id. La **clasificación de errores** va en `extensions.classification`.

Para probar, **GraphQlTester** tiene dos sabores. `@GraphQlTest` arma solo la capa GraphQL con los controladores
indicados. `HttpGraphQlTester` envía peticiones HTTP reales a la aplicación completa.

##### 3. Cómo funciona por dentro, paso a paso

```mermaid
flowchart TD
  A["POST /graphql"] --> B{"SecurityFilterChain:<br/>¿autenticado?"}
  B -->|no| B1["401"]
  B -->|sí| C["análisis y validación"]
  C --> D{"MaxQueryDepthInstrumentation:<br/>¿profundidad ≤ 5?"}
  D -->|no| D1["error ExecutionAborted"]
  D -->|sí| E["resolver con @PreAuthorize"]
  E -->|AccessDeniedException| F["SecurityDataFetcherExceptionResolver → FORBIDDEN"]
  E -->|EnvioNoEncontradoException| G["ErroresGraphQl → NOT_FOUND"]
  E -->|DataIntegrityViolationException| H["sin resolver → INTERNAL_ERROR + id en el log"]
  E --> I["data"]
```

Primero, el filtro de seguridad valida usuario y clave contra `InMemoryUserDetailsManager`. Sin ellos, 401.

Segundo, el motor analiza el documento y aplica la instrumentación. La consulta de siete niveles se corta aquí, sin
ejecutar ningún resolver.

Tercero, al ejecutar `marcarEntregado`, el proxy de seguridad revisa el rol. Un `cliente` recibe
`AccessDeniedException`, que se convierte en `FORBIDDEN`.

Cuarto, una excepción de dominio pasa por `ErroresGraphQl`:

```java
ErrorType tipo = switch (ex) {
    case EnvioNoEncontradoException e -> ErrorType.NOT_FOUND;
    case ConstraintViolationException e -> ErrorType.BAD_REQUEST;
    case DuplicateKeyException e -> ErrorType.BAD_REQUEST;
    default -> null;
};
```

Quinto, una excepción que nadie reconoce, como la violación de llave foránea con `rutaId: 99`, se registra en el
servidor con un id y llega al cliente como `INTERNAL_ERROR for <id>`, sin el SQL.

##### 4. Reglas, variantes y casos límite

`SecurityDataFetcherExceptionResolver` lo crea Spring Boot solo si existe el manejador HTTP de GraphQL. En una prueba
`@GraphQlTest` no existe: el `AccessDeniedException` sale como `INTERNAL_ERROR`. La solución del laboratorio es
declararlo como bean en `SeguridadGraphQl`.

Una prueba de rebanada no tiene `HttpSecurity`. Si importas la configuración que define el `SecurityFilterChain`, el
contexto no arranca. Separa la seguridad HTTP de la seguridad de métodos en dos clases.

Varias mutaciones en una petición se ejecutan en orden. Si la segunda falla y su campo es obligatorio, el nulo sube
hasta `data`, que queda en `null`. La primera ya se aplicó: la respuesta no lo muestra.

`HttpGraphQlTester` en Spring for GraphQL 2.1.0 se construye solo sobre `WebTestClient`, aunque la aplicación sea
Spring MVC. Necesitas `spring-webflux` en las dependencias de prueba.

La profundidad no es el único límite. graphql-java ofrece también `MaxQueryComplexityInstrumentation`, que suma un
costo por campo. Combínalas con un tamaño máximo de página (Tema 2).

La introspección (`__schema`) está activa por defecto (`spring.graphql.schema.introspection.enabled`). En APIs
públicas algunos equipos la apagan; no es seguridad real, solo menos ayuda para un atacante.

Los mensajes de error son parte del contrato. El de Bean Validation trae la ruta completa del argumento
(`registrarEnvio.entrada.pesoGramos`), útil para que el cliente marque el campo del formulario; un mensaje de SQL nunca
debe llegar al cliente.

##### 5. Relación con lo que ya sabes y lo que viene

El `SecurityFilterChain` es el del Módulo 5, Tema 1. Lo nuevo es que la URL no distingue operaciones, así que la
decisión fina baja al método. Las pruebas de rebanada son el equivalente de `@WebMvcTest` (Módulo 6, Tema 1).

El manejo de errores sigue la idea de `@ControllerAdvice` (Módulo 2, Tema 3): traducir excepciones a respuestas
estables. Cambia el formato: en vez de `ProblemDetail`, errores GraphQL con clasificación.

El Módulo 15 vuelve a estos límites como decisiones de arquitectura: qué expone el esquema y quién es dueño de cada
tipo.

#### Problema resuelto 3.1
Protege la API, limita la profundidad, traduce los errores y pruébalo todo en rebanada y por HTTP.

**Razonamiento:**
1. `SeguridadConfig` cubre HTTP; `SeguridadGraphQl` cubre roles, profundidad y el traductor de errores de seguridad.
2. `ErroresGraphQl` traduce tres excepciones conocidas y deja pasar las demás.
3. `ErroresGraphQlTest` prueba la capa GraphQL con el repositorio simulado.
4. `GraphQlIT` prueba por HTTP con la base real.

```java
package com.academia.envios.seguridad;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;

/** Seguridad HTTP: /graphql exige autenticación básica; los roles se revisan en SeguridadGraphQl. */
@Configuration
public class SeguridadConfig {

    @Bean
    SecurityFilterChain filtros(HttpSecurity http) throws Exception {
        return http
                .csrf(c -> c.disable())                      // API sin sesión ni formularios
                .authorizeHttpRequests(a -> a.requestMatchers("/graphiql/**").permitAll().anyRequest().authenticated())
                .httpBasic(Customizer.withDefaults())
                .build();
    }

    @Bean
    InMemoryUserDetailsManager usuarios() {
        return new InMemoryUserDetailsManager(
                User.withUsername("cliente").password("{noop}cliente123").roles("CLIENTE").build(),
                User.withUsername("operador").password("{noop}operador123").roles("OPERADOR").build());
    }
}
```

```java
package com.academia.envios.seguridad;

import graphql.analysis.MaxQueryDepthInstrumentation;
import org.springframework.context.annotation.Bean;
import org.springframework.graphql.execution.SecurityDataFetcherExceptionResolver;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;

/**
 * Lo que protege a la capa GraphQL, separado de la seguridad HTTP: así una prueba @GraphQlTest
 * puede importarlo sin necesitar HttpSecurity.
 */
@Configuration
@EnableMethodSecurity
public class SeguridadGraphQl {

    /**
     * Convierte AccessDeniedException en FORBIDDEN y AuthenticationException en UNAUTHORIZED.
     * Boot lo crea solo si existe el manejador HTTP de GraphQL; declararlo aquí lo trae también a @GraphQlTest.
     */
    @Bean
    SecurityDataFetcherExceptionResolver erroresDeSeguridad() {
        return new SecurityDataFetcherExceptionResolver();
    }

    /** Spring Boot agrega cualquier Instrumentation al motor: consultas de más de 5 niveles se rechazan. */
    @Bean
    MaxQueryDepthInstrumentation profundidadMaxima() {
        return new MaxQueryDepthInstrumentation(5);
    }
}
```

```java
package com.academia.envios.graphql;

import com.academia.envios.dominio.EnvioNoEncontradoException;
import graphql.GraphQLError;
import graphql.GraphqlErrorBuilder;
import graphql.schema.DataFetchingEnvironment;
import jakarta.validation.ConstraintViolationException;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.graphql.execution.DataFetcherExceptionResolverAdapter;
import org.springframework.graphql.execution.ErrorType;
import org.springframework.stereotype.Component;

/**
 * Traduce excepciones del dominio a errores GraphQL con una clasificación estable.
 * Lo que no se reconoce queda como INTERNAL_ERROR sin detalles (Spring GraphQL oculta el mensaje).
 */
@Component
public class ErroresGraphQl extends DataFetcherExceptionResolverAdapter {

    @Override
    protected GraphQLError resolveToSingleError(Throwable ex, DataFetchingEnvironment env) {
        ErrorType tipo = switch (ex) {
            case EnvioNoEncontradoException e -> ErrorType.NOT_FOUND;
            case ConstraintViolationException e -> ErrorType.BAD_REQUEST;
            case DuplicateKeyException e -> ErrorType.BAD_REQUEST;
            default -> null;
        };
        if (tipo == null) {
            return null;                                      // que lo resuelva el siguiente
        }
        String mensaje = ex instanceof DuplicateKeyException ? "la guía ya está registrada" : ex.getMessage();
        return GraphqlErrorBuilder.newError(env).errorType(tipo).message(mensaje).build();
    }
}
```

```java
package com.academia.envios;

import static org.mockito.BDDMockito.given;

import com.academia.envios.dominio.EnvioNoEncontradoException;
import com.academia.envios.dominio.RepositorioEnvios;
import com.academia.envios.graphql.EnviosController;
import com.academia.envios.graphql.ErroresGraphQl;
import com.academia.envios.seguridad.SeguridadGraphQl;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.graphql.test.autoconfigure.GraphQlTest;
import org.springframework.context.annotation.Import;
import org.springframework.graphql.execution.ErrorType;
import org.springframework.graphql.test.tester.GraphQlTester;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

/** Prueba de rebanada: solo la capa GraphQL, sin HTTP ni base de datos; el repositorio es un doble. */
@GraphQlTest(EnviosController.class)
@Import({ErroresGraphQl.class, SeguridadGraphQl.class})   // sin SeguridadConfig: la rebanada no tiene HttpSecurity
class ErroresGraphQlTest {

    @Autowired GraphQlTester graphQl;
    @MockitoBean RepositorioEnvios repositorio;

    @Test
    @WithMockUser(roles = "OPERADOR")
    void guiaInexistenteDaNotFound() {
        given(repositorio.marcarEntregado("EN-9999")).willThrow(new EnvioNoEncontradoException("EN-9999"));
        graphQl.document("mutation { marcarEntregado(guia: \"EN-9999\") { guia } }")
                .execute()
                .errors().expect(e -> e.getErrorType() == ErrorType.NOT_FOUND
                        && e.getMessage().equals("no existe la guía EN-9999"));
    }

    @Test
    @WithMockUser(roles = "CLIENTE")
    void unClienteNoPuedeMutar() {
        graphQl.document("mutation { marcarEntregado(guia: \"EN-8001\") { guia } }")
                .execute()
                .errors().expect(e -> e.getErrorType() == ErrorType.FORBIDDEN);
    }
}
```

```java
package com.academia.envios;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Import;
import org.springframework.graphql.test.tester.HttpGraphQlTester;
import org.springframework.test.web.reactive.server.WebTestClient;

/** Aplicación completa por HTTP, con seguridad y PostgreSQL real (Testcontainers). */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@Import(TestcontainersConfiguration.class)
class GraphQlIT {

    @LocalServerPort int puerto;

    HttpGraphQlTester como(String usuario, String clave) {
        // HttpGraphQlTester solo acepta WebTestClient (spring-webflux en pruebas), aunque la app sea Spring MVC
        var cliente = WebTestClient.bindToServer().baseUrl("http://localhost:" + puerto + "/graphql")
                .defaultHeaders(h -> h.setBasicAuth(usuario, clave)).build();
        return HttpGraphQlTester.create(cliente);
    }

    @Test
    void paginaConCursoresSinRepetirNiSaltar() {
        var cliente = como("cliente", "cliente123");
        String doc = "query($c: String) { envios(ciudad: \"Bogotá\", first: 10, after: $c) "
                + "{ edges { cursor node { guia } } pageInfo { hasNextPage endCursor } } }";
        List<String> p1 = cliente.document(doc).variable("c", null).execute()
                .path("envios.edges[*].node.guia").entityList(String.class).get();
        String cursor = cliente.document(doc).variable("c", null).execute()
                .path("envios.pageInfo.endCursor").entity(String.class).get();
        List<String> p2 = cliente.document(doc).variable("c", cursor).execute()
                .path("envios.edges[*].node.guia").entityList(String.class).get();
        assertThat(p1).hasSize(10);
        assertThat(p2).hasSize(10).doesNotContainAnyElementsOf(p1);
        assertThat(p2.getFirst()).isGreaterThan(p1.getLast());
    }

    @Test
    void elOperadorRegistraYElValidadorRechazaPesosImposibles() {
        var operador = como("operador", "operador123");
        operador.document("mutation { registrarEnvio(entrada: {guia: \"EN-9001\", ciudadDestino: \"Cali\", "
                        + "pesoGramos: 1000, rutaId: 5}) { guia tarifaCop } }")
                .execute().path("registrarEnvio.tarifaCop").entity(Integer.class).isEqualTo(11_000);
        operador.document("mutation { registrarEnvio(entrada: {guia: \"EN-9002\", ciudadDestino: \"Cali\", "
                        + "pesoGramos: -3, rutaId: 5}) { guia } }")
                .execute().errors().expect(e -> e.getErrorType().toString().equals("BAD_REQUEST"));
    }
}
```

```text
$ ./gradlew test
ErroresGraphQlTest > unClienteNoPuedeMutar() PASSED
ErroresGraphQlTest > guiaInexistenteDaNotFound() PASSED
GraphQlIT > paginaConCursoresSinRepetirNiSaltar() PASSED
GraphQlIT > elOperadorRegistraYElValidadorRechazaPesosImposibles() PASSED
BUILD SUCCESSFUL in 38s
```

Por HTTP contra la aplicación:

```text
$ curl -s -i -H 'Content-Type: application/json' -d '{"query":"{ rutas { id } }"}' localhost:8340/graphql | sed -n '1p'
HTTP/1.1 401 
```

```text
$ ./gql.sh cliente:cliente123 'mutation { marcarEntregado(guia: "EN-8002") { guia estado } }'
{"errors":[{"message":"Forbidden","locations":[{"line":1,"column":12}],"path":["marcarEntregado"],"extensions":{"classification":"FORBIDDEN"}}],"data":null}
```

```text
$ ./gql.sh operador:operador123 'mutation { marcarEntregado(guia: "EN-0000") { guia } }' && ./gql.sh operador:operador123 'mutation { registrarEnvio(entrada: {guia: "EN-9001", ciudadDestino: "Cali", pesoGramos: 1000, rutaId: 5}) { guia } }' && ./gql.sh operador:operador123 'mutation { registrarEnvio(entrada: {guia: "EN-9003", ciudadDestino: "Cali", pesoGramos: -3, rutaId: 5}) { guia } }'
{"errors":[{"message":"no existe la guía EN-0000","locations":[{"line":1,"column":12}],"path":["marcarEntregado"],"extensions":{"classification":"NOT_FOUND"}}],"data":null}
{"errors":[{"message":"la guía ya está registrada","locations":[{"line":1,"column":12}],"path":["registrarEnvio"],"extensions":{"classification":"BAD_REQUEST"}}],"data":null}
{"errors":[{"message":"registrarEnvio.entrada.pesoGramos: must be greater than 0","locations":[{"line":1,"column":12}],"path":["registrarEnvio"],"extensions":{"classification":"BAD_REQUEST"}}],"data":null}
```

```text
$ ./gql.sh cliente:cliente123 '{ rutas { envios { ruta { envios { ruta { envios { guia } } } } } } }'
{"errors":[{"message":"maximum query depth exceeded 7 > 5","extensions":{"classification":"ExecutionAborted"}}]}
```

```text
$ ./gql.sh operador:operador123 'mutation { registrarEnvio(entrada: {guia: "EN-9004", ciudadDestino: "Pasto", pesoGramos: 500, rutaId: 99}) { guia } }'
{"errors":[{"message":"INTERNAL_ERROR for dff3b5b8-7f60-caa8-b049-fa17922382b2","locations":[{"line":1,"column":12}],"path":["registrarEnvio"],"extensions":{"classification":"INTERNAL_ERROR"}}],"data":null}
```

```text
03:12:28.590 ERROR [nio-8340-exec-9] s.g.e.ExceptionResolversExceptionHandler: Unresolved DataIntegrityViolationException for executionId dff3b5b8-7f60-caa8-b049-fa17922382b2
org.springframework.dao.DataIntegrityViolationException: PreparedStatementCallback; SQL [INSERT INTO envio (guia, ciudad_destino, peso_gramos, estado, ruta_id) VALUES (?, ?, ?, ?, ?)]; ERROR: insert or update on table "envio" violates foreign key constraint "envio_ruta_id_fkey"
Caused by: org.postgresql.util.PSQLException: ERROR: insert or update on table "envio" violates foreign key constraint "envio_ruta_id_fkey"
```

```text
$ ./gql.sh operador:operador123 'mutation { a: marcarEntregado(guia: "EN-8003") { guia estado } b: marcarEntregado(guia: "EN-0000") { guia } }'
{"errors":[{"message":"no existe la guía EN-0000","locations":[{"line":1,"column":64}],"path":["b"],"extensions":{"classification":"NOT_FOUND"}}],"data":null}
```

**Explicación por partes.**
- Sin credenciales, 401 del filtro HTTP; el motor GraphQL ni se enteró.
- El cliente intentó una mutación y recibió `FORBIDDEN`.
- Guía inexistente: `NOT_FOUND`. Guía repetida: `BAD_REQUEST` con un mensaje propio. Peso negativo: `BAD_REQUEST` con
  el mensaje de Bean Validation (`registrarEnvio.entrada.pesoGramos: must be greater than 0`).
- La consulta de 7 niveles se rechazó con `maximum query depth exceeded 7 > 5`.
- `rutaId: 99` violó una llave foránea que nadie traduce: el cliente recibió `INTERNAL_ERROR for dff3b5b8-…` y el
  detalle quedó solo en el registro del servidor, con el mismo id.
- En la petición con dos mutaciones, `b` falló y `data` quedó en `null`; `a` se ejecutó antes, porque las mutaciones
  corren en serie.

> **Error común.** Importar la configuración HTTP en una prueba `@GraphQlTest`. Con
> `@Import({ErroresGraphQl.class, SeguridadConfig.class})` el contexto no arrancó:
>
> ```text
> Caused by: org.springframework.beans.factory.NoSuchBeanDefinitionException: No qualifying bean of type 'org.springframework.security.config.annotation.web.builders.HttpSecurity' available: expected at least 1 bean which qualifies as autowire candidate. Dependency annotations: {}
> ```
>
> Y con la seguridad de métodos importada, pero sin el traductor de seguridad, la prueba del cliente sin permiso
> recibió esto en lugar de `FORBIDDEN`:
>
> ```text
> ERRORES EN LA REBANADA: [INTERNAL_ERROR for 9683d087-742f-d62f-d343-cae429240b48]
> ```
>
> La solución: separar `SeguridadGraphQl` y declarar ahí `SecurityDataFetcherExceptionResolver`.

> **Error común.** Construir `HttpGraphQlTester` con `RestTestClient` en una aplicación Spring MVC:
>
> ```text
> $ ./gradlew -q compileTestJava
> ~/labs/spring/sb14/src/test/java/com/academia/envios/GraphQlIT.java:24: error: incompatible types: RestTestClient cannot be converted to WebTestClient
>                                         ^
> 1 error
> ```
>
> En Spring for GraphQL 2.1.0 solo acepta `WebTestClient`. Agrega `testImplementation("org.springframework:spring-webflux")`.

> **Buena práctica.** Traduce cada excepción de dominio a una clasificación estable y deja que lo desconocido salga
> como `INTERNAL_ERROR` con id. El cliente programa contra la clasificación; el equipo busca el id en el registro.

> **Prevenir errores.** Pon un límite de profundidad desde el primer día si el esquema tiene ciclos, y un máximo de
> elementos por página.

#### Checkpoint 3.1
¿Qué código HTTP recibe un cliente sin permiso que intenta una mutación, y dónde va la información del rechazo?

Respuesta: 200; el rechazo va en `errors` con `"classification":"FORBIDDEN"`. Solo la falta de credenciales da 401.

#### Checkpoint 3.2
¿Por qué el cliente no vio el mensaje de la llave foránea?

Respuesta: ningún resolver reconoció `DataIntegrityViolationException`; Spring GraphQL la reporta como `INTERNAL_ERROR` con un id y deja el detalle en el registro.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Prueba los permisos
Ejecuta la misma mutación con `cliente:cliente123` y con `operador:operador123`.

#### Paso 2 · Ataca la profundidad
Envía la consulta de 7 niveles y luego súbele el límite a 8 y repite.

#### Paso 3 · Corre las pruebas
`./gradlew test`. Quita `SecurityDataFetcherExceptionResolver` de `SeguridadGraphQl` y observa qué prueba falla.

#### Resumen
- La **autorización por campo** se hace con `@PreAuthorize` en cada resolver; la URL única no basta.
- La **profundidad de consulta** se limita con `MaxQueryDepthInstrumentation`.
- La **clasificación de errores** (`NOT_FOUND`, `FORBIDDEN`…) va en `extensions`, con HTTP 200.
- Un **DataFetcherExceptionResolver** traduce excepciones; lo no resuelto sale como `INTERNAL_ERROR` con id.
- **GraphQlTester** prueba en rebanada sin HTTP y, con `HttpGraphQlTester`, de punta a punta.
- En `@GraphQlTest` faltan piezas de seguridad que Boot solo crea con HTTP: decláralas tú.

#### Ejercicio verificable 1
Básico. ¿Qué devuelve la consulta de 7 niveles con el límite en 5?

Respuesta esperada: `{"errors":[{"message":"maximum query depth exceeded 7 > 5","extensions":{"classification":"ExecutionAborted"}}]}`.

#### Ejercicio verificable 2
Intermedio. ¿Qué mensaje y clasificación da registrar un envío con `pesoGramos: -3`?

Respuesta esperada: `registrarEnvio.entrada.pesoGramos: must be greater than 0`, con `BAD_REQUEST`.

#### Ejercicio verificable 3
Reto. ¿Qué recibió la prueba de rebanada cuando faltaba `SecurityDataFetcherExceptionResolver`?

Respuesta esperada: `[INTERNAL_ERROR for 9683d087-…]` en lugar de `FORBIDDEN`.

#### En el trabajo
Los equipos que exponen GraphQL al público combinan autenticación por token, `@PreAuthorize` por operación, límites
de profundidad y complejidad, y a veces listas de consultas permitidas (*persisted queries*). Las pruebas de
rebanada cubren cada error del contrato; las de integración, los permisos reales.

</details>

### Proyecto 14: API GraphQL de rutas y envíos, eficiente y protegida

Integra los tres temas en el laboratorio `sb14`.

**Qué debe cumplir:**
1. Publica un esquema con consultas de envíos y rutas y dos mutaciones; el informe de inspección sale vacío.
2. Ningún campo anidado produce N+1: el número de consultas depende de los niveles, no de las filas.
3. Pagina los envíos por ciudad con cursores, sin repetir ni saltar filas.
4. Exige credenciales; solo el rol `OPERADOR` muta; la profundidad máxima es 5.
5. Clasifica los errores (`NOT_FOUND`, `BAD_REQUEST`, `FORBIDDEN`) y oculta los inesperados.
6. Tiene pruebas de rebanada y de integración en verde.

**Pruebas y evidencia real:**

| Requisito | Cómo se comprobó | Evidencia de la corrida |
|---|---|---|
| 1 | Informe de arranque | `Unmapped fields: {}` y las demás listas vacías |
| 2 | Registro de SQL | 6 consultas sin lote, 2 con `@BatchMapping`, 3 con el ciclo de 3 niveles |
| 3 | Dos páginas de Bogotá con `first: 4` | `EN-8001…8006` y `EN-8007…8012`, `hasNextPage: true` |
| 4 | Sin credenciales, como cliente y consulta profunda | `401`, `FORBIDDEN`, `maximum query depth exceeded 7 > 5` |
| 5 | Guía inexistente, repetida, peso negativo y llave foránea | `NOT_FOUND`, `BAD_REQUEST`, `BAD_REQUEST`, `INTERNAL_ERROR for …` |
| 6 | `./gradlew test` | 4 pruebas `PASSED` |

```text
$ ./gradlew test
ErroresGraphQlTest > unClienteNoPuedeMutar() PASSED
ErroresGraphQlTest > guiaInexistenteDaNotFound() PASSED
GraphQlIT > paginaConCursoresSinRepetirNiSaltar() PASSED
GraphQlIT > elOperadorRegistraYElValidadorRechazaPesosImposibles() PASSED
BUILD SUCCESSFUL in 38s
```

**Entregables:**
- el proyecto `sb14` con `servicios.sh` y `gql.sh`;
- el esquema `envios.graphqls` y la migración con datos de ejemplo;
- las pruebas `ErroresGraphQlTest` y `GraphQlIT`;
- una tabla de errores del contrato: excepción, clasificación y mensaje que ve el cliente.

**Para ir más lejos:** agrega `MaxQueryComplexityInstrumentation`, un máximo de 50 para `first` y una suscripción
`seguimiento(guia)` por WebSocket.
