# Módulo 3 · Testing profesional de microservicios Java en Tienda Aurora

Los microservicios fallan casi siempre en sus fronteras: serialización JSON, dialectos SQL reales, contratos HTTP cambiantes entre equipos, dependencias arquitectónicas rotas o integraciones cloud mal configuradas. El objetivo del testing profesional no es perseguir un "95% de cobertura" con mocks falsos que ocultan fallos, sino combinar tests unitarios ultrarrápidos, slice tests WebMVC, bases de datos reales efímeras con **Testcontainers**, pruebas de contrato (**Pact**), reglas ejecutables (**ArchUnit**), quality gates y emuladores cloud (**Floci**).

## Objetivos del módulo

- Balancear la pirámide de pruebas separando lógica pura (JUnit 5), slice HTTP (`@WebMvcTest` + `MockMvc`) e integración real.
- Reemplazar bases de datos falsas en memoria (H2) por **Testcontainers** con PostgreSQL real.
- Prevenir rupturas silenciosas entre equipos con **Contract Testing (Pact)**.
- Hacer cumplir fronteras limpias en CI con **ArchUnit**, calidad estática y emulación local de servicios AWS mediante **Floci**.

## Proyecto base: `tienda-aurora-testing`

```text
tienda-aurora-testing/
├── build.gradle.kts
├── settings.gradle.kts
├── docker-compose.yml
└── src/
    ├── main/java/com/aurora/testing/TestingApplication.java
    └── test/java/com/aurora/testing/
        ├── unit/TaxServiceTest.java
        ├── slice/OrderControllerTest.java
        ├── integration/OrderRepositoryIT.java
        └── architecture/ArchitectureTest.java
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

java { toolchain { languageVersion = JavaLanguageVersion.of(25) } }
repositories { mavenCentral() }

dependencies {
    implementation("org.springframework.boot:spring-boot-starter-web")
    implementation("org.springframework.boot:spring-boot-starter-data-jpa")
    implementation("org.postgresql:postgresql")

    testImplementation("org.springframework.boot:spring-boot-starter-test")
    testImplementation("org.springframework.boot:spring-boot-testcontainers")
    testImplementation("org.testcontainers:postgresql")
    testImplementation("org.testcontainers:junit-jupiter")
    testImplementation("com.tngtech.archunit:archunit-junit5:1.3.0")
}

tasks.test { useJUnitPlatform() }
```

## Aprende construyendo

### Tema 1: JUnit 5, Mockito y `MockMvc` sin autoengaño · Intermedio · 180 min

> **Problema real:** El equipo presume de un 90% de cobertura en CI, pero un cambio en JSON o una ruta HTTP rompe producción porque cada test mockeó repositorios, validadores y mappers sin ejercitar ni reglas reales ni deserialización HTTP.

> **Modelo mental:** Probar lógica de dominio es revisar el motor sobre el banco de pruebas (rápido, sin levantar Spring ni Tomcat); `@WebMvcTest` + `MockMvc` verifica la carrocería web (rutas, `@Valid`, JSON, códigos HTTP) mockeando únicamente el puerto del servicio; la persistencia se prueba contra BD real.

<details>
<summary>Capa 1: Versión esencial — Tests unitarios rápidos con dobles de frontera</summary>

```java
public class TaxAndPriceExample {
  interface TaxProvider { double rate(); }

  static class PriceService {
    private final TaxProvider tax;
    PriceService(TaxProvider tax) { this.tax = tax; }
    double total(double base) { return base * (1 + tax.rate()); }
  }

  public static void main(String[] args) {
    TaxProvider stub = () -> 0.21;
    PriceService service = new PriceService(stub);
    System.out.println("total-with-tax=" + service.total(100));
  }
}
```

Un test JUnit 5 sin anotaciones `@SpringBootTest` corre en milisegundos. Reserva Mockito para sustituir pasarelas externas o reloj (`Clock`), nunca para simular el propio dominio bajo prueba ni verificaciones acopladas a llamadas internas (`verify(repo, times(1))` excesivo).

</details>

<details>
<summary>Capa 2: Profundización profesional — `@WebMvcTest` + `MockMvcTester`</summary>

En Spring Boot 3.4+, `MockMvcTester` ofrece aserciones fluidas integradas con AssertJ sobre respuestas HTTP (`assertThat(mvc.post().uri("/orders")...).hasStatus(400)`) verificando `@Valid`, `@RestControllerAdvice` y Jackson sin arrancar JPA ni Tomcat completo.

</details>

> **Trampa común:** Usar `@SpringBootTest` + `@MockitoBean` en 80 pruebas unitarias simples: la suite tarda 10 minutos, reinicia contextos múltiples veces y sigue sin probar consultas SQL reales.

#### Glosario del tema

- **Slice Test (`@WebMvcTest` / `@DataJpaTest`)**: test de Spring Boot que carga exclusivamente una capa técnica concreta para equilibrar velocidad y realismo.
- **Stub vs Mock**: un stub devuelve datos fijos preparados para probar estado resultante; un mock verifica interacciones específicas hacia dependencias externas.

#### Ejercicio verificable

¿Por qué un test de controlador debe probar tanto el camino `201 Created` como el rechazo `400 Bad Request` con JSON inválido?

<details>
<summary>Ver solución comentada</summary>

Porque gran parte de los bugs web ocurren en deserialización Jackson (`Instant`, enums), anotaciones Bean Validation faltantes (`@Valid`) y formato `ProblemDetail` emitido por `@RestControllerAdvice`.

</details>

---

### Tema 2: Integración realista con Testcontainers · Intermedio · 180 min

> **Problema real:** Todo pasa sobre base H2 en memoria durante el pipeline CI; al desplegar en producción contra PostgreSQL, falla una migración Flyway por sintaxis `JSONB` / `ILIKE` / `FOR UPDATE SKIP LOCKED`.

> **Modelo mental:** Testcontainers levanta una instancia real y efímera de PostgreSQL o Redis en Docker durante las pruebas de integración (`@ServiceConnection`), validando tus SQL, índices y migraciones Flyway contra el motor exacto de producción.

<details>
<summary>Capa 1: Versión esencial — Estrategia de contenedores por riesgo</summary>

```java
public class TestcontainersDecisionExample {
  static String strategy(String dependency) {
    return switch (dependency) {
      case "unit-pure-logic" -> "NO_CONTAINER";
      case "postgres-repository" -> "TESTCONTAINERS_POSTGRES";
      case "redis-cache" -> "TESTCONTAINERS_REDIS";
      case "cloud-s3" -> "FLOCI_EMULATOR";
      default -> "EVALUATE";
    };
  }

  public static void main(String[] args) {
    System.out.println("postgres=" + strategy("postgres-repository"));
    System.out.println("pure-logic=" + strategy("unit-pure-logic"));
  }
}
```

</details>

<details>
<summary>Capa 2: Profundización profesional — `@ServiceConnection` y contenedor compartido</summary>

Desde Spring Boot 3.1+ ya no necesitas boilerplate `@DynamicPropertySource` para registrar URL/usuario/contraseña de Testcontainers: basta anotar el campo `@Container @ServiceConnection static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16-alpine");`. Decláralo como singleton o clase base compartida si tienes múltiples tests `IT` para arrancarlo una sola vez por build en vez de reiniciar Postgres 20 veces.

</details>

> **Trampa común:** Enmascarar incompatibilidades SQL configurando `MODE=PostgreSQL` en H2 y creer que ya equivale al motor de producción.

#### Glosario del tema

- **Testcontainers**: librería que gestiona contenedores Docker desechables directamente desde el ciclo de vida de JUnit 5.
- **`@ServiceConnection`**: anotación de Spring Boot que inyecta automáticamente host, puerto y credenciales del contenedor en los starters correspondientes.

#### Ejercicio verificable

¿Cómo evitas que levantar contenedores Testcontainers ralentice los builds locales en cada guardado?

<details>
<summary>Ver solución comentada</summary>

Separando sufijos (`*Test.java` unitarios instantáneos vs `*IT.java` de integración), compartiendo una instancia singleton de contenedor entre clases `IT` y/o activando reutilización en desarrollo local si procede.

</details>

---

### Tema 3: Contract Testing consumer-driven con Pact · Avanzado · 180 min

> **Problema real:** `catalog-service` renombra `price` a `unitPrice`. Todas las pruebas unitarias de catálogo (con su mock) y todas las pruebas de pedidos (con su mock de catálogo) pasan en verde... pero los clientes dejan de ver precios en producción.

> **Modelo mental:** Pact invierte la carga de pruebas sin requerir entornos end-to-end frágiles: el consumidor escribe expectativas mínimas ("necesito `id` y `price` numérico"), las publica en un **Pact Broker**, y el CI del proveedor verifica esas expectativas reales contra su controlador antes de poder desplegar.

```mermaid
flowchart LR
  C[Consumer Test] -->|Genera contrato| PACT[Pact JSON / Broker]
  PACT -->|Verifica en CI| P[Provider Test]
```

<details>
<summary>Capa 1: Versión esencial — Validación de contrato mínimo evolutivo</summary>

```java
import java.util.*;

public class ContractShapeExample {
  static boolean providerSatisfiesConsumer(Map<String, Object> providerResponse) {
    return providerResponse.containsKey("id")
        && providerResponse.containsKey("price")
        && providerResponse.get("price") instanceof Number;
  }

  public static void main(String[] args) {
    System.out.println("valid=" + providerSatisfiesConsumer(Map.of("id", "p1", "price", 10, "currency", "USD")));
    System.out.println("broken=" + providerSatisfiesConsumer(Map.of("id", "p1", "unitPrice", 10)));
  }
}
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Regla `can-i-deploy` y contratos mínimos</summary>

- El consumidor **solo debe asertar los campos y tipos que realmente usa** (e ignorar campos adicionales), permitiendo que el proveedor evolucione de forma aditiva sin romper falsamente contratos.
- En el pipeline de despliegue consulta al Pact Broker (`can-i-deploy`) para garantizar que la versión que quieres desplegar es compatible con las versiones actualmente vivas en producción de todos sus consumidores.

</details>

> **Trampa común:** Validar igualdad exacta del cuerpo JSON completo en un contract test o exigir que el proveedor devuelva datos literales en lugar de coincidencias por tipo (`like(10.5)`).

#### Glosario del tema

- **Consumer-Driven Contract (CDC)**: práctica donde cada consumidor define explícitamente el subconjunto de respuestas/eventos que exige al proveedor.
- **Pact Broker**: repositorio centralizado que versiona contratos pact y evalúa matrices de compatibilidad (`can-i-deploy`).

#### Ejercicio verificable

¿Por qué Pact reemplaza gran parte de los tests E2E entre docenas de microservicios?

<details>
<summary>Ver solución comentada</summary>

Porque verifica compatibilidad de contratos HTTP y eventos de mensajería ejecutando cada servicio de forma aislada y determinista en segundos contra el Pact file, eliminando entornos compartidos inestables y lentos.

</details>

---

### Tema 4: Reglas de arquitectura ejecutables con ArchUnit · Intermedio · 120 min

> **Problema real:** El documento de arquitectura prohíbe que `domain` dependa de `spring-web` o `jakarta.persistence`, pero bajo la presión de una entrega alguien añade `@RestController` o un DTO HTTP dentro de una entidad de dominio y nadie lo detecta en code review.

> **Modelo mental:** ArchUnit convierte las reglas arquitectónicas de tu Wiki en pruebas JUnit normales: si alguien cruza una frontera prohibida o crea ciclos entre paquetes, el build falla en rojo automáticamente en 500 milisegundos.

<details>
<summary>Capa 1: Versión esencial — Reglas de capas y dependencias</summary>

```java
public class ArchRuleExample {
  static boolean allowed(String fromPackage, String toPackage) {
    if (fromPackage.contains("domain") && toPackage.startsWith("org.springframework")) return false;
    return true;
  }

  public static void main(String[] args) {
    System.out.println("domain->util=" + allowed("com.aurora.domain", "java.util"));
    System.out.println("domain->spring=" + allowed("com.aurora.domain", "org.springframework.web"));
  }
}
```

Ejemplo real con ArchUnit `@AnalyzeClasses(packages = "com.aurora")`:

```java
@ArchTest
static final ArchRule dominioLimpio =
    noClasses().that().resideInAPackage("..domain..")
        .should().dependOnClassesThat().resideInAnyPackage("..controller..", "..infra..", "org.springframework.web..");
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Prevenir ciclos y verificar anotaciones</summary>

Añade reglas para prohibir inyección por campo (`GeneralCodingRules.NO_CLASSES_SHOULD_USE_FIELD_INJECTION`), prevenir dependencias cíclicas entre módulos verticales (`slices().matching("com.aurora.(*)..").should().beFreeOfCycles()`) y exigir que toda clase en `..controller..` termine en `Controller`.

</details>

> **Trampa común:** Dejar la arquitectura limpia únicamente en diagramas estáticos de Confluence que nadie consulta seis meses después.

#### Glosario del tema

- **ArchUnit**: librería Java que analiza bytecode compilado como pruebas unitarias JUnit para verificar capas, dependencias, ciclos y convenciones.
- **Erosión arquitectónica**: degradación progresiva del diseño cuando la presión de entregas introduce acoplamientos atajo no bloqueados en CI.

#### Ejercicio verificable

¿Cómo impides en toda la base de código que nuevos desarrolladores introduzcan `@Autowired` sobre atributos privados?

<details>
<summary>Ver solución comentada</summary>

Agregando una prueba `@ArchTest static final ArchRule noFieldInjection = GeneralCodingRules.NO_CLASSES_SHOULD_USE_FIELD_INJECTION;` en el suite de arquitectura que corre en cada PR.

</details>

---

### Tema 5: Calidad estática y Quality Gates con SonarQube · Intermedio · 120 min

> **Problema real:** Métodos gigantes de 400 líneas, excepciones tragadas (`catch (Exception ignored) {}`) y secretos pegados en código pasan sin alarma hasta que un bug grave aparece meses después en un módulo que nadie se atreve a tocar.

> **Modelo mental:** El análisis estático (SonarQube / SpotBugs / ErrorProne / Checkstyle) automatiza las revisiones mecánicas repetitivas, aplicando el estándar **Clean as You Code** (el Quality Gate exige cero deuda y alta cobertura sobre el *código nuevo* introducido en cada PR).

<details>
<summary>Capa 1: Versión esencial — Quality Gate orientado a código nuevo</summary>

```java
public class QualityGateExample {
  static boolean gate(boolean testsPass, int criticalIssuesInNewCode, double newCodeCoverage) {
    return testsPass && criticalIssuesInNewCode == 0 && newCodeCoverage >= 80.0;
  }

  public static void main(String[] args) {
    System.out.println("ok=" + gate(true, 0, 85.0));
    System.out.println("fail-issue=" + gate(true, 1, 90.0));
  }
}
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Separar estilo vs semántica real</summary>

Combina reglas automáticas de formato en build (Spotless / Checkstyle) para ahorrar discusiones de llaves/espacios en PRs, junto con análisis semántico SAST y detección de secretos (`gitleaks` / SonarQube security hotspots) bloqueantes solo ante hallazgos con valor real, evitando saturar al equipo con falsos positivos triviales.

</details>

> **Trampa común:** Exigir 80% de cobertura global inmediata en un proyecto heredado gigante (bloquea todo) en vez de exigir la puerta de calidad estricta sobre **New Code** en cada Pull Request.

#### Glosario del tema

- **Quality Gate**: conjunto de umbrales binarios (bugs, vulnerabilidades, duplicación, cobertura en código nuevo) que aprueban o bloquean el merge en CI.
- **Clean as You Code**: metodología que enfoca los quality gates en garantizar calidad en todo código nuevo o modificado sin paralizar entregas sobre código legado.

#### Ejercicio verificable

¿Qué riesgo conlleva obligar arbitrariamente un 90% de cobertura por porcentaje puro en un PR sin revisión humana?

<details>
<summary>Ver solución comentada</summary>

Fomenta tests "teatro" que invocan getters/setters y mocks sin aserciones significativas solo para pintar líneas en verde mientras las ramas de error y borde siguen sin probarse.

</details>

---

### Tema 6: Emulación local de nube en CI con Floci · Avanzado · 120 min

> **Problema real:** Tus microservicios suben facturas a S3 o envían mensajes a SQS/SNS de AWS, pero en CI no existe acceso ni credenciales cloud. Al usar mocks simples de SDK en memoria, en producción explota por nombres de cola, serialización o políticas de endpoint mal configuradas.

> **Modelo mental:** Un emulador local compatible con API AWS (como **Floci**) actúa como escenario de pruebas sin coste: te permite validar configuración real de SDK v2 (`endpointOverride`), serialización, creación de buckets/colas y flujos completos sin salir de localhost/Docker, reservando un smoke acotado en entorno sandbox real para IAM y límites cloud reales.

<details>
<summary>Capa 1: Versión esencial — Override explícito de endpoint por entorno</summary>

```java
public class FlociConfigExample {
  record ClientCfg(String endpoint, String creds, String region) {}

  static ClientCfg cfg(boolean useEmulator) {
    if (useEmulator) return new ClientCfg("http://localhost:4566", "test/test", "us-east-1");
    return new ClientCfg("https://s3.amazonaws.com", "iam-role-default-chain", "us-east-1");
  }

  public static void main(String[] args) {
    System.out.println("emulator=" + cfg(true));
    System.out.println("prod=" + cfg(false).creds());
  }
}
```

Nunca metas condicionales `if (local)` dentro del código de dominio: inyecta `aws.endpoint` opcionalmente vía configuración (`application-test.yml` / Spring Cloud AWS) para que en producción use el chain IAM estándar por defecto.

</details>

<details>
<summary>Capa 2: Profundización profesional — Alcance realista del emulador frente a AWS real</summary>

Los emuladores locales validan integración de código cliente, formatos XML/JSON, rutas S3 y mensajería SQS/SNS. **No simulan** cuotas reales de cuenta, políticas IAM granulares de organización ni latencia real entre zonas de disponibilidad: valida esos aspectos con tests de humo controlados en una cuenta sandbox aislada antes de producción.

</details>

> **Trampa común:** Hardcodear credenciales ficticias `"test"/"test"` o `pathStyleAccessEnabled(true)` dentro del bean principal de producción por conveniencia del test local.

#### Glosario del tema

- **`endpointOverride`**: configuración del SDK AWS para apuntar llamadas de clientes S3/SQS hacia un emulador local en vez de AWS público.
- **IAM Role / Default Credentials Chain**: mecanismo recomendado en nube para autenticar aplicaciones sin claves estáticas hardcodeadas.

#### Ejercicio verificable

¿Qué diferencia crítica sigue existiendo aunque tus pruebas pasen al 100% contra Floci u otro emulador local?

<details>
<summary>Ver solución comentada</summary>

Permisos reales IAM (principio de menor privilegio), políticas de bucket/KMS, cuotas concurrentes y tiempos reales de red hacia AWS siguen requiriendo verificación periódica en un entorno staging/sandbox cloud real.

</details>

---

## Cierre del módulo

Testing profesional en microservicios significa invertir cada tipo de prueba donde mayor señal aporta: unitarios instantáneos sobre lógica de dominio, slices WebMVC sobre fronteras HTTP, Testcontainers para motor SQL/cache reales, Pact contra rupturas entre equipos, ArchUnit para proteger límites estructurales y Floci en CI para dependencias cloud.
