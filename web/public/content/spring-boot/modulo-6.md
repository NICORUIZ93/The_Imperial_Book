# Módulo 6: Testing en Spring Boot por niveles de slice

> Aprende a diseñar una pirámide de pruebas rápida y confiable: slice web con `@WebMvcTest`, consultas reales contra PostgreSQL con `@DataJpaTest` y Testcontainers reutilizables, pruebas integradas acotadas con `@SpringBootTest`, clientes HTTP modernos y emulación cloud local con Floci.

## Aprende construyendo

### Tema 1: Probar controladores sin levantar BD con @WebMvcTest · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- levantar únicamente la capa web MVC (controladores, filtros, validaciones, serialización JSON) con `@WebMvcTest`;
- simular servicios colaboradores usando `@MockitoBean` / `@MockBean` sin inicializar JPA ni base de datos;
- verificar códigos de estado HTTP, rutas y validaciones en milisegundos con `MockMvc`.

**Conceptos clave:** `slice test`, `@WebMvcTest`, `MockMvc`, `@MockitoBean`

> **Problema real:** Un proyecto tiene 150 tests y todos llevan `@SpringBootTest`. Cada cambio menor tarda 4 minutos en arrancar el contexto completo y nadie quiere correr pruebas en local antes de subir código.

> **Modelo mental:** Un **slice test (`@WebMvcTest`)** es probar solo los frenos y el volante en un banco de taller en 2 segundos, sin tener que encender el motor V8 ni llenar el tanque de gasolina (`@SpringBootTest`) para comprobar si enciende la luz de freno.

#### Glosario del tema

**slice test**
- **Definición técnica:** Prueba de integración acotada en Spring Boot (`@WebMvcTest`, `@DataJpaTest`, `@JsonTest`) que carga exclusivamente los beans de una capa vertical concreta y deja el resto fuera del contexto.
- **En palabras sencillas:** Probar una sola capa real de Spring (solo HTTP o solo SQL) en pocos segundos sin levantar toda la aplicación entera.
- **Dónde se rompe la comparación:** Un test unitario de controlador pasa la serialización si solo llamas el método Java en directo; `@WebMvcTest` SÍ valida rutas `@GetMapping`, validación `@Valid` y `@RestControllerAdvice`.
- **Ejemplo:** `@WebMvcTest(GuiaController.class)` con `MockMvc`.
- **Error típico:** Anotar cada test de controlador con `@SpringBootTest` y mocks por todas partes.

#### ► CÓMO FUNCIONA

```mermaid
flowchart LR
  T["@WebMvcTest"] --> MVC["Contexto MVC reducido"]
  MVC --> C["Controller + Validación + JSON reales"]
  C --> S["Servicio simulado (Mock)"]
```

```java
@WebMvcTest(GuiaController.class)
class GuiaControllerTest {
  @Autowired MockMvc mvc;
  @MockitoBean GuiaService service;

  @Test
  void devuelve200() throws Exception {
    when(service.buscar("G1")).thenReturn(new GuiaDto("G1"));
    mvc.perform(get("/guias/G1")).andExpect(status().isOk());
  }
}
```

> **Trampa común:** En Spring Boot 3.4+ `@MockBean` fue reemplazado gradualmente por `@MockitoBean`; verifica la anotación disponible según la versión exacta de tu proyecto.

#### Checkpoint 1.1
¿Qué verifica `@WebMvcTest` que no comprobaría llamar simplemente a `controller.buscar("G1")` en un test unitario plano?

Respuesta: Enrutamiento HTTP, parsing de parámetros, validación `@Valid`, conversión JSON/Jackson, filtros de seguridad y manejo global de excepciones.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Prueba tu primer endpoint con MockMvc
En un proyecto Spring Boot con `spring-boot-starter-test`, agrega un `@WebMvcTest` que verifique tanto `200 OK` como `400 Bad Request` ante un payload inválido.

#### Ejercicio verificable 1
Intermedio. ¿Qué anotación de Spring Boot arranca únicamente la capa web MVC para probar controladores con `MockMvc`?

<details>
<summary>Ver solución comentada</summary>

`@WebMvcTest` carga solo controladores, serializadores Jackson, filtros web y `@ControllerAdvice`, manteniendo la suite web muy rápida.

</details>

**Respuesta esperada:** @WebMvcTest

</details>

### Tema 2: Repositorios contra PostgreSQL real con @DataJpaTest y Testcontainers · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- aislar pruebas de persistencia con `@DataJpaTest` (entidades, `EntityManager` y rollback automático por test);
- evitar falsos verdes causados por H2 probando SQL real sobre **Testcontainers** (`PostgreSQLContainer`);
- validar migraciones Flyway junto con consultas nativas en el mismo motor de producción.

**Conceptos clave:** `@DataJpaTest`, `Testcontainers`, `PostgreSQLContainer`, `paridad de dialecto`

> **Problema real:** Una query SQL nativa o índice JSONB pasa todas las pruebas sobre H2 en memoria y falla en producción sobre PostgreSQL el día del lanzamiento por sintaxis incompatible.

> **Modelo mental:** Probar SQL complejo de PostgreSQL dentro de H2 es practicar fútbol sala para un partido oficial en césped natural bajo lluvia: sirve para calentar, pero los comportamientos de dialecto reales exigen el motor real dentro de Testcontainers.

#### ► CÓMO FUNCIONA

```java
@Testcontainers
@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
class GuiaRepoTest {
  @Container
  static PostgreSQLContainer<?> pg = new PostgreSQLContainer<>("postgres:16");
}
```

> **Trampa común:** Olvidar `@AutoConfigureTestDatabase(replace = NONE)` hace que `@DataJpaTest` ignore tu contenedor de PostgreSQL e inyecte H2 silenciosamente si H2 está en el classpath de pruebas.

#### Checkpoint 2.1
¿Por qué `@DataJpaTest` revierte automáticamente la transacción al terminar cada método `@Test`?

Respuesta: Para que cada prueba de repositorio empiece con la base limpia sin contaminar los datos de las siguientes pruebas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Verifica la conexión a Postgres real con Docker
Con Docker activo, ejecuta un `@DataJpaTest` respaldado por `PostgreSQLContainer<>("postgres:16")` (usando `@ServiceConnection` si estás en Spring Boot 3.1+).

#### Ejercicio verificable 2
Avanzado. ¿Qué anotación debes agregar (o desactivar reemplazo) en `@DataJpaTest` si tienes H2 en classpath y quieres que use tu contenedor real de PostgreSQL en vez de reemplazarlo?

<details>
<summary>Ver solución comentada</summary>

`@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)` evita que Spring sustituya tu `DataSource` real de Testcontainers por una base en memoria H2.

</details>

**Respuesta esperada:** @AutoConfigureTestDatabase

</details>

### Tema 3: Integración completa con @SpringBootTest y clientes HTTP modernos · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- reservar `@SpringBootTest(webEnvironment = RANDOM_PORT)` para pocos flujos integrales críticos de extremo a extremo;
- elegir el cliente HTTP adecuado según tu versión (`MockMvc`, `WebTestClient` / `TestRestTemplate` en Boot 3.x vs `RestTestClient` introducido en líneas Boot 4+);
- reutilizar contenedores Testcontainers entre clases mediante `@ServiceConnection` o contenedor compartido singleton para mantener la suite rápida.

**Conceptos clave:** `@SpringBootTest`, `RANDOM_PORT`, `@ServiceConnection`, `pirámide de pruebas`

> **Problema real:** Diez clases `@SpringBootTest` declaran cada una su propio `@Container` sin reutilización: la suite levanta y destruye diez contenedores PostgreSQL distintos en cada corrida de CI.

> **Modelo mental:** Reserva el ensayo general completo (`@SpringBootTest` + puerto aleatorio) para 2 o 3 recorridos críticos de negocio, compartiendo un mismo contenedor limpio entre pruebas.

#### ► CÓMO FUNCIONA

```java
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class FlujoIT {
  @Test
  void smoke() {
    // Ejecuta petición real contra el puerto aleatorio y verifica persistencia real
  }
}
```

**Nota de versión:** En Spring Boot 3.5.x usa `MockMvc`, `WebTestClient` o `TestRestTemplate`; `RestTestClient` corresponde a generaciones posteriores (Spring Framework 7 / Boot 4). Confirma siempre tu versión en `pom.xml` antes de elegir cliente.

> **Trampa común:** Reutilizar un contenedor entre tests exige limpiar filas o usar IDs aislados por test para que el orden de ejecución no provoque fallos intermitentes (*flaky tests*).

#### Checkpoint 3.1
¿Qué argumento de `@SpringBootTest` levanta el servidor HTTP integrado real escuchando en un puerto libre aleatorio para pruebas end-to-end?

Respuesta: `webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Reutiliza contenedor con `@ServiceConnection`
Declara tu `PostgreSQLContainer` estático compartido en una clase base de integración usando `@ServiceConnection` para evitar repetir propiedades JDBC manualmente.

#### Ejercicio verificable 3
Avanzado. ¿Qué anotación de Spring Boot 3.1+ conecta automáticamente un `@Container` de Testcontainers con la configuración de `DataSource` o broker sin escribir `@DynamicPropertySource` manual?

<details>
<summary>Ver solución comentada</summary>

`@ServiceConnection` detecta el tipo de contenedor Testcontainers y registra automáticamente los detalles de conexión en el entorno de pruebas de Spring Boot.

</details>

**Respuesta esperada:** @ServiceConnection

</details>

### Tema 4: Floci y emulación cloud local determinista · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- conectar el SDK oficial de AWS v2 (`S3Client`, `SqsClient`) contra el emulador local **Floci** (`http://localhost:4566`);
- usar `endpointOverride` y `forcePathStyle(true)` en pruebas locales sin costos ni credenciales cloud reales;
- conocer los límites reales de cualquier emulador local frente a validación selectiva en la nube (IAM real, cuotas y latencia).

**Conceptos clave:** `Floci`, `endpointOverride`, `forcePathStyle`, `límites de emulación`

> **Problema real:** Cada prueba de subida a S3 falla sin internet o ensucia un bucket de desarrollo compartido entre cinco personas, borrándose archivos unos a otros.

> **Modelo mental:** Floci es un simulador de vuelo en cabina local: el SDK de AWS habla exactamente los mismos comandos HTTP de producción contra `localhost:4566`, dejando solo permisos IAM y latencias reales para un smoke selectivo en staging.

#### ► CÓMO FUNCIONA

```java
S3Client s3 = S3Client.builder()
  .endpointOverride(URI.create(floci.getEndpoint()))
  .region(Region.US_EAST_1)
  .credentialsProvider(StaticCredentialsProvider.create(AwsBasicCredentials.create("test", "test")))
  .forcePathStyle(true)
  .build();
```

**Requisito del entorno:** Para ejecutar esta prueba en vivo se necesita Docker en marcha levantando el contenedor local de Floci; los tests validan creación/lectura de recursos en local sin cuenta AWS real.

> **Trampa común:** Asumir paridad del 100% entre un emulador local y AWS real oculta fallos de políticas IAM, límites de cuota o permisos KMS que solo saltan en staging real.

#### Checkpoint 4.1
¿Qué opción de configuración de `S3Client` dirige las llamadas del SDK de AWS hacia Floci (`localhost:4566`) en vez de los servidores reales de Amazon?

Respuesta: `.endpointOverride(URI.create(...))` (acompañado en local de `.forcePathStyle(true)`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Diseña tu pirámide completa
- Lógica pura → JUnit 5 sin Spring (< 10 ms).
- Borde web → `@WebMvcTest` + `MockMvc`.
- SQL/Migraciones → `@DataJpaTest` + Testcontainers Postgres.
- Cloud local → `Floci` con `endpointOverride` + smoke selectivo en staging real.

#### Resumen
- Elige el slice mínimo necesario por capa para mantener feedback en segundos.
- Usa `@DataJpaTest` + Postgres real para SQL complejo, y `@SpringBootTest(RANDOM_PORT)` solo para flujos clave.
- Aísla datos entre pruebas y conoce los límites de cualquier emulador local.

#### Ejercicio verificable 4
Avanzado. ¿Qué método builder de `S3Client` en AWS SDK v2 redirige las peticiones del cliente hacia un endpoint local como Floci (`http://localhost:4566`)?

<details>
<summary>Ver solución comentada</summary>

`.endpointOverride(URI.create(...))` reemplaza el endpoint público estándar de AWS por la URL local del emulador.

</details>

**Respuesta esperada:** endpointOverride

#### En el trabajo
Una suite Spring Boot profesional corre en segundos en local usando slices y Testcontainers compartidos, reservando `@SpringBootTest` para validar el ensamblado real crítico antes de desplegar.

</details>
