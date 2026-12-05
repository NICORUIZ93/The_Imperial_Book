# Módulo 0 · Web, datos y migraciones en Tienda Aurora

> **Requisitos de este curso:** [Arquitectura y diseño de sistemas](/curso/arquitectura), [Spring Boot](/curso/spring-boot), [Node.js](/curso/node). En la ruta Spring basta con Spring Boot; en la ruta Node, con Node.js. Lo que esos cursos enseñan aquí se utiliza como punto de partida aplicado a microservicios.

Un microservicio Spring en producción expone contratos HTTP seguros, valida entradas en frontera, estandariza fallos con RFC 9457 (`ProblemDetail`), persiste datos evitando transacciones huérfanas y consultas N+1, construye filtros tipados sin SQL concatenado y evoluciona su esquema con migraciones inmutables en PostgreSQL/MySQL.

## Objetivos del módulo

- Configurar un microservicio `tienda-aurora-web` reproducible con Gradle Kotlin DSL, Spring Boot 3.5, Java 25, PostgreSQL 16 y Flyway.
- Separar controladores delgados, DTOs de borde y entidades JPA evitando fugas de datos o lazy serialization.
- Estandarizar errores HTTP mediante `@RestControllerAdvice` + `ProblemDetail` y evitar el problema N+1 en JPA.
- Garantizar migraciones inmutables con Flyway y elegir motor SQL (PostgreSQL vs MySQL) con criterio arquitectónico.

## Proyecto integrador: `tienda-aurora-web`

```bash
java -version    # JDK 25+
gradle --version # Gradle 8.x / 9.x
docker --version # Docker 24+ (PostgreSQL 16)
```

```text
tienda-aurora-web/
├── build.gradle.kts
├── settings.gradle.kts
├── docker-compose.yml
└── src/
    ├── main/
    │   ├── java/com/aurora/web/
    │   │   ├── WebApplication.java
    │   │   ├── controller/OrderController.java
    │   │   ├── dto/{OrderRequest.java,OrderResponse.java}
    │   │   ├── service/OrderService.java
    │   │   ├── repository/OrderRepository.java
    │   │   ├── domain/Order.java
    │   │   └── exception/GlobalExceptionHandler.java
    │   └── resources/
    │       ├── application.yml
    │       └── db/migration/V1__init.sql
    └── test/java/com/aurora/web/OrderControllerTest.java
```

```kotlin
// build.gradle.kts
plugins {
    java
    id("org.springframework.boot") version "3.5.0"
    id("io.spring.dependency-management") version "1.1.7"
}

group = "com.aurora"
version = "1.0.0"

java {
    toolchain {
        languageVersion = JavaLanguageVersion.of(25)
    }
}

repositories { mavenCentral() }

dependencies {
    implementation("org.springframework.boot:spring-boot-starter-web")
    implementation("org.springframework.boot:spring-boot-starter-data-jpa")
    implementation("org.springframework.boot:spring-boot-starter-validation")
    implementation("org.postgresql:postgresql")
    implementation("org.flywaydb:flyway-core")
    implementation("org.flywaydb:flyway-database-postgresql")

    testImplementation("org.springframework.boot:spring-boot-starter-test")
    testImplementation("org.springframework.boot:spring-boot-testcontainers")
    testImplementation("org.testcontainers:postgresql")
}

tasks.test { useJUnitPlatform() }
```

```yaml
# application.yml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/aurora
    username: aurora
    password: aurora
  jpa:
    open-in-view: false
    hibernate:
      ddl-auto: validate
  flyway:
    enabled: true
```

## Aprende construyendo

### Tema 1: Spring MVC, `DispatcherServlet` y validación en frontera · Intermedio · 180 min

> **Problema real:** `POST /orders` confía en la validación del navegador; alguien envía directamente con `curl` el JSON `{"sku":"", "qty":0}`, la orden corrupta se guarda en base de datos y falla horas después en facturación.

> **Modelo mental:** `DispatcherServlet` es el recepcionista del hotel: clasifica cada petición HTTP y la enruta al controlador correcto. `@Valid` + Bean Validation forman el control de identidad en la puerta: ningún dato inválido entra al servicio de negocio.

<details>
<summary>Capa 1: Versión esencial — Controlador delgado con validación declarativa</summary>

```java
@RestController
@RequestMapping("/orders")
public class OrderController {
  private final OrderService service;

  public OrderController(OrderService service) {
    this.service = service;
  }

  @PostMapping
  public ResponseEntity<OrderResponse> create(@Valid @RequestBody OrderRequest req) {
    OrderResponse created = service.create(req);
    return ResponseEntity.status(HttpStatus.CREATED).body(created);
  }
}
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Reglas de frontera sin framework</summary>

Antes incluso de depender de anotaciones de Hibernate Validator, el contrato de frontera debe ser obvio y testeable en milisegundos:

```java
public class MvcValidationExample {
  record OrderReq(String sku, Integer qty) {}

  static int handle(OrderReq r) {
    if (r.sku() == null || r.sku().isBlank()) return 400;
    if (r.qty() == null || r.qty() <= 0) return 400;
    return 201;
  }

  public static void main(String[] args) {
    System.out.println("valid=" + handle(new OrderReq("A1", 1)));
    System.out.println("empty-sku=" + handle(new OrderReq("", 1)));
    System.out.println("zero-qty=" + handle(new OrderReq("A1", 0)));
  }
}
```

```bash
javac MvcValidationExample.java && java MvcValidationExample
```

</details>

> **Trampa común:** Delegar la validación al frontend o meter lógica compleja de negocio y llamadas JPA dentro del `@RestController`.

#### Glosario del tema

- **`DispatcherServlet`**: controlador frontal único de Spring MVC que recibe todas las peticiones HTTP y coordina conversores, validación y controladores.
- **Controlador delgado**: capa HTTP limitada a validar formato, invocar el caso de uso y mapear el resultado al status HTTP apropiado.

#### Ejercicio verificable

Si `OrderRequest` tiene `@NotBlank String sku` y `@Positive int qty`, ¿qué ocurre cuando alguien envía `{"sku": " ", "qty": -3}` con `@Valid` en el parámetro?

<details>
<summary>Ver solución comentada</summary>

Spring MVC intercepta la petición durante el binding antes de entrar al método `create(...)` y lanza `MethodArgumentNotValidException`, traducible por `@RestControllerAdvice` en HTTP `400 Bad Request` detallando ambos campos inválidos.

</details>

---

### Tema 2: DTOs inmutables y Jackson: separar contrato de persistencia · Intermedio · 120 min

> **Problema real:** Un servicio devuelve la `@Entity Order` directa en el endpoint; al añadir una columna interna `internalNotes`, se filtra al cliente externo y además Jackson dispara consultas SQL extra al serializar colecciones lazy.

> **Modelo mental:** La entidad JPA pertenece a la cocina (modelo relacional); el DTO es el plato emplatado en mostrador. Puedes reorganizar la cocina sin romper jamás lo que el cliente recibe en su mesa.

<details>
<summary>Capa 1: Versión esencial — Java `record` DTOs desacoplados</summary>

```java
public class DtoExample {
  record OrderRequest(String sku, int qty) {}
  record OrderResponse(String orderId, String sku, int qty) {}

  static OrderResponse toResponse(String orderId, OrderRequest req) {
    return new OrderResponse(orderId, req.sku(), req.qty());
  }

  public static void main(String[] args) {
    OrderRequest req = new OrderRequest("A1", 2);
    OrderResponse resp = toResponse("o-1", req);
    System.out.println("order-id=" + resp.orderId());
    System.out.println("sku-qty=" + resp.sku() + ":" + resp.qty());
  }
}
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Desactivar Open-Session-In-View (`open-in-view: false`)</summary>

Spring Boot habilita por defecto `spring.jpa.open-in-view=true`, manteniendo abierta la conexión de base de datos durante la serialización JSON del controlador. En microservicios con alto tráfico, desactívalo (`open-in-view: false`) y realiza todas las proyecciones a DTO dentro de la capa `@Service` para evitar conexiones colgadas y lecturas N+1 accidentales durante el renderizado JSON.

</details>

> **Trampa común:** Exponer entidades JPA directamente en respuestas HTTP esperando ahorrar mappers: acopla tu contrato público a tus tablas SQL y habilita vulnerabilidades de mass assignment en `POST`/`PUT`.

#### Glosario del tema

- **DTO (`record`)**: objeto de transporte inmutable con el subconjunto exacto de campos del contrato HTTP.
- **`open-in-view`**: ajuste de Spring Boot que conviene desactivar (`false`) en microservicios para exigir carga explícita dentro de la transacción de servicio.

#### Ejercicio verificable

¿Qué falla al serializar una entidad `@Entity Order` con una relación `@OneToMany(fetch = FetchType.LAZY) List<OrderLine> lines` si `spring.jpa.open-in-view=false`?

<details>
<summary>Ver solución comentada</summary>

Jackson intenta acceder a `lines` fuera de la sesión Hibernate ya cerrada en el controlador y lanza `LazyInitializationException`. La solución limpia es proyectar el pedido a un `OrderResponse` completo dentro del método `@Transactional(readOnly = true)` del servicio.

</details>

---

### Tema 3: Manejo global de excepciones con `ProblemDetail` · Intermedio · 120 min

> **Problema real:** Un endpoint responde `{"err":"bad"}`, otro devuelve texto plano con el stack trace de PostgreSQL y otro retorna `200 OK` con `{"ok":false}`, volviendo inmanejable el manejo de errores para clientes y gateways.

> **Modelo mental:** `@RestControllerAdvice` combinado con `ProblemDetail` (RFC 9457) unifica todos los errores de cualquier microservicio bajo un idioma JSON común (`type`, `title`, `status`, `detail`) sin exponer detalles internos.

<details>
<summary>Capa 1: Versión esencial — Traducción uniforme de excepciones a HTTP</summary>

```java
import java.util.*;

public class ProblemDetailExample {
  static Map<String, Object> problem(int status, String title, String detail) {
    return Map.of("status", status, "title", title, "detail", detail);
  }

  static Map<String, Object> mapException(Exception e) {
    if (e instanceof IllegalArgumentException) return problem(400, "Bad Request", e.getMessage());
    if (e instanceof NoSuchElementException) return problem(404, "Not Found", e.getMessage());
    return problem(500, "Internal Server Error", "unexpected error");
  }

  public static void main(String[] args) {
    System.out.println("validation=" + mapException(new IllegalArgumentException("sku is required")).get("status"));
    System.out.println("not-found=" + mapException(new NoSuchElementException("order not found")).get("title"));
  }
}
```

</details>

<details>
<summary>Capa 2: Profundización profesional — `ProblemDetail` nativo y trazabilidad</summary>

En Spring Framework 6+/7 basta devolver `org.springframework.http.ProblemDetail` desde `@ExceptionHandler` para responder con `Content-Type: application/problem+json`, añadiendo propiedades personalizadas seguras como `traceId` o `errorCode` mientras las excepciones inesperadas `5xx` se loguean únicamente en servidor.

</details>

> **Trampa común:** Devolver HTTP `200 OK` con un cuerpo JSON `{"success":false}` o propagar mensajes crudos de `SQLException` hacia el cliente.

#### Glosario del tema

- **RFC 9457 (`application/problem+json`)**: estándar web para describir errores HTTP legibles tanto por máquinas como por humanos.
- **`@RestControllerAdvice`**: componente global que intercepta excepciones lanzadas desde cualquier `@RestController`.

#### Ejercicio verificable

¿Por qué los errores `500 Internal Server Error` no deben incluir `ex.getMessage()` cuando la causa fue un fallo interno de base de datos?

<details>
<summary>Ver solución comentada</summary>

Porque `ex.getMessage()` de JDBC/Hibernate suele revelar nombres de tablas, columnas, IPs internas o sintaxis SQL útiles para un atacante. Regístralo en logs con un identificador `traceId` y devuelve solo un detalle genérico junto al `traceId`.

</details>

---

### Tema 4: Spring Data JPA, `@Transactional` y el problema N+1 · Avanzado · 240 min

> **Problema real:** Al crear un pedido con 5 líneas, falla la línea 3 y quedan 2 huérfanas guardadas sin cabecera; al listar 50 pedidos, Hibernate ejecuta 51 queries por cada relación y dispara la latencia a 4 segundos.

> **Modelo mental:** `@Transactional` dibuja un círculo atómico "todo o nada" alrededor de las escrituras en base de datos, y `@EntityGraph` / `JOIN FETCH` sustituyen cientos de micro-consultas repetitivas (N+1) por una única lectura eficiente.

<details>
<summary>Capa 1: Versión esencial — Atomicidad y rollback ante `RuntimeException`</summary>

```java
import java.util.*;

public class TransactionExample {
  static class Db {
    final List<String> orders = new ArrayList<>();
    final List<String> lines = new ArrayList<>();
  }

  static void createOrder(Db db, boolean fail) {
    db.orders.add("order-1");
    db.lines.add("line-1");
    if (fail) throw new RuntimeException("boom");
    db.lines.add("line-2");
  }

  static int withoutTransaction(Db db) {
    try { createOrder(db, true); } catch (Exception ignored) {}
    return db.orders.size() + db.lines.size();
  }

  public static void main(String[] args) {
    Db db = new Db();
    System.out.println("orphan-state=" + withoutTransaction(db));
    System.out.println("use-@Transactional");
  }
}
```

Sin `@Transactional` quedan filas huérfanas (`orphan-state=2`). En Spring, `@Transactional` revierte toda la operación automáticamente cuando escapa una `RuntimeException` o `Error`.

</details>

<details>
<summary>Capa 2: Profundización profesional — Eliminar N+1 sin destrozar la paginación</summary>

1. Para cargar padre + hijos sin paginar, usa `@EntityGraph(attributePaths = "lines")` o `SELECT DISTINCT o FROM Order o JOIN FETCH o.lines`.
2. **Cuando hay paginación (`Pageable`)**: hacer `JOIN FETCH` con `@OneToMany` obliga a Hibernate a paginar **en memoria (`HHH90003004: firstResult/maxResults specified with collection fetch`)**. En ese caso usa `@BatchSize(size = 50)` o primero pagina solo IDs y luego carga hijos con `IN (:ids)`.
3. En operaciones solo de lectura usa `@Transactional(readOnly = true)` para omitir snapshots de dirty-checking en Hibernate y permitir enrutamiento a réplicas de lectura.

</details>

> **Trampa común:** Combinar `JOIN FETCH` sobre una colección `@OneToMany` junto con `Pageable`: Hibernate carga la tabla entera a memoria RAM en producción para cortar la página allí.

#### Glosario del tema

- **Problema N+1**: anti-patrón donde tras 1 query principal de N filas el ORM dispara N queries extra dentro de un bucle al acceder a asociaciones lazy.
- **Dirty checking**: mecanismo de Hibernate que rastrea cambios en entidades gestionadas y emite `UPDATE` automático en flush.

#### Ejercicio verificable

¿Cómo detectas automáticamente regresiones de consultas N+1 durante las pruebas de integración en CI?

<details>
<summary>Ver solución comentada</summary>

Activando logging SQL en tests o integrando un detector como `datasource-proxy` / `hibernate-statistics` con aserción de conteo máximo de queries (`assertQueryCount(1)`).

</details>

---

### Tema 5: Criteria API y Specifications contra SQL Injection · Avanzado · 180 min

> **Problema real:** Para implementar una búsqueda avanzada con 6 filtros opcionales, alguien concatena strings SQL (`"WHERE status = '" + status + "'"`), permitiendo que una comilla simple o payload malicioso extraiga toda la base de datos.

> **Modelo mental:** Las `Specification<Order>` de Spring Data JPA funcionan como piezas tipadas de Lego (`where(hasStatus(s)).and(belongsTo(c))`): añades predicados dinámicos en Java mientras Hibernate siempre vincula valores mediante `PreparedStatement` parametrizados (`?`).

<details>
<summary>Capa 1: Versión esencial — Composición segura de predicados</summary>

```java
import java.util.*;
import java.util.function.*;

public class CriteriaExample {
  record Order(String status, String customer) {}

  public static void main(String[] args) {
    var orders = List.of(new Order("NEW", "a"), new Order("PAID", "a"), new Order("NEW", "b"));
    Predicate<Order> statusNew = o -> "NEW".equals(o.status());
    Predicate<Order> customerA = o -> "a".equals(o.customer());
    var result = orders.stream().filter(statusNew.and(customerA)).toList();
    System.out.println("filtered-count=" + result.size());
    System.out.println("first=" + result.get(0).status() + ":" + result.get(0).customer());
  }
}
```

</details>

<details>
<summary>Capa 2: Profundización profesional — `JpaSpecificationExecutor` e índices</summary>

Haz que tu `OrderRepository extends JpaRepository<Order, UUID>, JpaSpecificationExecutor<Order>`, crea factorías de especificaciones ignorando parámetros `null` (`status == null ? null : (root, q, cb) -> cb.equal(...)`) y recuerda **añadir índices compuestos en migraciones** para las combinaciones frecuentes de filtros para evitar `Seq Scan`.

</details>

> **Trampa común:** Concatenar nombres de columna dinámicos en `Sort.by(userInput)` sin validar contra una lista blanca de campos permitidos: aunque el `WHERE` esté parametrizado, una columna arbitraria permite errores `500` o ataques boolean-based en `ORDER BY`.

#### Glosario del tema

- **`Specification<T>`**: abstracción componible sobre JPA Criteria API en Spring Data JPA para construir filtros dinámicos seguros.
- **Allowlist de ordenamiento**: validación previa de parámetros `sort=` contra campos permitidos de respuesta antes de construir `Sort`.

#### Ejercicio verificable

¿Por qué `Specification` protege frente a SQL Injection en filtros dinámicos frente a concatenar JPQL con `+`?

<details>
<summary>Ver solución comentada</summary>

Porque los valores de filtro nunca forman parte de la sintaxis SQL; Criteria genera placeholders JDBC parametrizados (`?`) separados del árbol sintáctico de la consulta.

</details>

---

### Tema 6: Migraciones inmutables con Flyway / Liquibase · Intermedio · 120 min

> **Problema real:** Un compañero edita un archivo `V1__init.sql` ya ejecutado para cambiar el tamaño de una columna; al desplegar en staging/producción, Flyway detecta discrepancia de checksum (`Validate failed`) y bloquea el arranque del microservicio.

> **Modelo mental:** Las migraciones SQL son un libro contable en tinta: nunca tachas ni reescribes una página pasada ya auditada en otros entornos; añades un nuevo asiento `V2__extend_sku_length.sql` con el `ALTER TABLE`.

<details>
<summary>Capa 1: Versión esencial — Checksums inmutables y avance incremental</summary>

```java
import java.util.*;

public class MigrationExample {
  record Migration(String version, String checksum) {}

  static boolean apply(List<Migration> applied, Migration next) {
    for (Migration m : applied) {
      if (m.version().equals(next.version())) {
        return m.checksum().equals(next.checksum());
      }
    }
    applied.add(next);
    return true;
  }

  public static void main(String[] args) {
    List<Migration> applied = new ArrayList<>();
    System.out.println("first-apply=" + apply(applied, new Migration("V1", "abc")));
    System.out.println("retry-same=" + apply(applied, new Migration("V1", "abc")));
    System.out.println("tampered=" + apply(applied, new Migration("V1", "xyz")));
    System.out.println("new-migration=" + apply(applied, new Migration("V2", "def")));
  }
}
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Despliegues zero-downtime (Expand & Contract)</summary>

1. Mantén `spring.jpa.hibernate.ddl-auto: validate` para que Hibernate compruebe que tus `@Entity` coinciden con las tablas creadas por Flyway, nunca `update` en producción.
2. En deploys rolling update (v1 y v2 corriendo a la vez contra la misma BD), usa **Expand & Contract**: primero añade columna nullable o nueva tabla compatible con v1 y v2; migra datos y actualiza código; solo en un release posterior elimina columnas antiguas.

</details>

> **Trampa común:** Usar `spring.jpa.hibernate.ddl-auto=update` en producción o editar migraciones `V*__*.sql` ya fusionadas en `main`.

#### Glosario del tema

- **Flyway / `flyway_schema_history`**: herramienta y tabla de auditoría que registra versiones y checksums SHA/CRC de cada migración aplicada.
- **Expand & Contract**: patrón de evolución de esquema retrocompatible para despliegues sin tiempo de inactividad.

#### Ejercicio verificable

¿Cómo corriges el error si olvidaste un índice en `V1__init.sql` después de que `V1` ya se aplicó en staging?

<details>
<summary>Ver solución comentada</summary>

Creas una migración nueva `V2__add_orders_customer_idx.sql` (idealmente con `CREATE INDEX CONCURRENTLY` en PostgreSQL sin transacción bloqueante) dejando `V1__init.sql` intacto.

</details>

---

### Tema 7: PostgreSQL vs MySQL en microservicios · Intermedio · 120 min

> **Problema real:** El equipo elige MySQL por costumbre, y seis meses después descubre que necesita `JSONB` indexado (GIN), búsquedas geoespaciales avanzadas o `SKIP LOCKED` maduro con DDL transaccional, afrontando una migración costosa en caliente.

> **Modelo mental:** Seleccionar motor SQL no es cuestión de preferencias personales sino de carga y requisitos técnicos documentados en un ADR (PostgreSQL destaca en riqueza relacional, JSONB, DDL transaccional y extensiones; MySQL brilla en entornos replicados clásicos simples donde ya domina la plataforma).

<details>
<summary>Capa 1: Versión esencial — Criterios objetivos de decisión</summary>

```java
public class DbChoiceExample {
  static String pick(boolean needsJsonb, boolean needsExtensions, boolean teamMysqlExpertise) {
    if (needsJsonb || needsExtensions) return "postgres";
    if (teamMysqlExpertise && !needsJsonb) return "mysql-or-postgres";
    return "evaluate-with-poc";
  }

  public static void main(String[] args) {
    System.out.println("needs-jsonb=" + pick(true, false, false));
    System.out.println("mysql-expert=" + pick(false, false, true));
  }
}
```

</details>

<details>
<summary>Capa 2: Profundización profesional — DDL transaccional y `SKIP LOCKED`</summary>

PostgreSQL ejecuta migraciones DDL dentro de transacciones reales (si falla la sentencia 4 de `V5`, las 3 primeras hacen rollback limpio y no dejan el esquema a medias, algo que MySQL no soporta en varias sentencias DDL por commit implícito). Además combina perfectamente `JSONB` con columnas relacionales e índices parciales para patrones Outbox.

</details>

> **Trampa común:** Asumir portabilidad mágica de JPA/Hibernate y descubrir que las consultas nativas o comportamientos de bloqueos y timezone difieren gravemente cuando cambias de H2 a PostgreSQL.

#### Glosario del tema

- **ADR (Architecture Decision Record)**: documento breve que registra contexto, alternativas evaluadas y consecuencias de elegir tecnología clave.
- **DDL Transaccional**: capacidad del motor SQL para revertir cambios estructurales (`CREATE`/`ALTER`) ante fallo en mitad de una migración.

#### Ejercicio verificable

¿Por qué una migración Flyway fallida a mitad suele ser mucho más fácil de recuperar en PostgreSQL que en MySQL?

<details>
<summary>Ver solución comentada</summary>

Porque PostgreSQL ejecuta muchas operaciones DDL dentro de una transacción atómica: si el paso 3 falla, revierte los pasos 1 y 2 automáticamente sin dejar tablas parcialmente alteradas esperando reparación manual.

</details>

---

## Cierre del módulo

La frontera HTTP y la capa de datos sostienen la fiabilidad de `tienda-aurora-web`: controladores delgados con validación temprana, DTOs desacoplados, errores homogéneos con `ProblemDetail`, transacciones atómicas sin consultas N+1, filtros seguros con Criteria/Specifications y migraciones Flyway inmutables sobre el motor SQL adecuado.
