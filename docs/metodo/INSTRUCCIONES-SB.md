# Migración del curso Spring Boot al formato nuevo

Nicolás pidió migrar Spring Boot (y después Microservicios y Flutter) al formato nuevo, y dijo: «todos los temas deben ser reales, comprobables». El curso actual (`/home/claude/wt/web/public/content/spring-boot/modulo-0..18.md`) tiene formato viejo (capas, ejercicios, preguntas, solo 3 temas por capítulo). **Se reescribe completo**.

Sigue `/tmp/stage/INSTRUCCIONES.md`, `/tmp/stage/INSTRUCCIONES-EJEMPLOS.md` (incluida su «Nota (segunda ronda)») y `/tmp/stage/INSTRUCCIONES-HEXAGONAL.md` (la forma de la explicación en tres párrafos: **Qué es**, **Para qué sirve**, **Cómo se hace**). Mira como modelo `public/content/clean-code/modulo-12.md` y `modulo-13.md` (ya publicados) y `public/content/angular/modulo-10.md`. Lo que cambia está aquí.

## Reglas clave (resumen)

- Cada tema: `#### Explicación` (tres párrafos cortos, ≤90 palabras cada uno) y `#### Ejemplos` (2–4 ejemplos del más básico al más completo, cada uno con los archivos completos con su ruta como título y su ```salida real; para respuestas HTTP, el `curl` y lo que respondió). Una animación ```animacion por tema (código vivo con `output` de terminal). NO ejercicios, preguntas ni retos.
- Nombres oficiales de los temas (los de la documentación de Spring).
- **Todo se ejecuta de verdad** en esta máquina: Java 25, Spring Boot 4.2.0, Gradle (wrapper). Docker: si no corre, `nohup dockerd >/tmp/dockerd.log 2>&1 &`; imágenes desde `mirror.gcr.io/library/...` (Docker Hub da 429). Maven Central a veces da 429: usa el init script con el espejo de Google como en `/tmp/stage/cc-lab-2/reparto` (`mirror.gradle`). Si algo de verdad no se puede ejecutar aquí, cambia el tema por uno que sí se pueda probar y dilo en el reporte.
- Las salidas no muestran rutas del laboratorio (`/tmp/...`, `/home/estudiante/...`): usa `~/reparto-api/...`. El validador rechaza `/home/estudiante/`.
- Un solo proyecto que crece en todo el curso: **`reparto-api`** (paquete `co.reparto.api`), la API de pedidos de una empresa de domicilios. El capítulo 0 lo crea con start.spring.io (muestra el `curl` real o el ZIP); los siguientes le agregan piezas. El curso Clean Code (que viene después) usa el mismo dominio, así que mantén nombres sencillos: `Pedido`, `Cliente`, `Conductor`.
- Cada capítulo termina con un tema «El error más común: …» con el error real provocado y su arreglo.
- No ejecutes `./gradlew --stop` (hay otros agentes). Usa tu propia carpeta de laboratorio (`/tmp/stage/sb-<tu parte>`). Al terminar borra `build/`, `.gradle/` de tus labs y los contenedores/volúmenes que creaste; deja las imágenes que ya estaban. El disco es corto: revisa `df -h /` antes de bajar imágenes grandes.

## Temario (capítulos 0 a 18)

- **0 · Spring Boot desde cero:** qué es un servidor web y una API (el mesero), instalar JDK 25 y comprobar `java -version`, Spring Initializr (start.spring.io), la estructura del proyecto y `build.gradle.kts`, `@SpringBootApplication` y `./gradlew bootRun`, el primer `@RestController` con `@GetMapping`, El error más común: el puerto 8080 ya está en uso.
- **1 · Inversión de control (IoC) y beans:** el contenedor de Spring (ApplicationContext), `@Component` y `@Service`, inyección de dependencias por constructor, `@Configuration` y `@Bean`, `@Primary` y `@Qualifier`, `application.yml` y perfiles (`@Profile`, `spring.profiles.active`), El error más común: NoSuchBeanDefinitionException.
- **2 · Spring Web MVC:** `@RestController` y `@RequestMapping`, `@PathVariable` y `@RequestParam`, `@RequestBody` con records, `ResponseEntity` y códigos de estado, Bean Validation con `@Valid`, `@RestControllerAdvice` y `ProblemDetail` (RFC 9457), El error más común: 400 por JSON mal formado.
- **3 · Persistencia SQL con JdbcClient:** PostgreSQL con Docker Compose y el soporte `spring-boot-docker-compose`, `DataSource` y `JdbcClient`, migraciones con Flyway, `@Transactional` y el rollback, El error más común: Flyway «checksum mismatch».
- **4 · Spring Data JPA:** `@Entity` e `@Id`, `JpaRepository`, consultas derivadas y `@Query`, paginación con `Pageable`, relaciones `@ManyToOne`/`@OneToMany`, el problema N+1 y `@EntityGraph`/`JOIN FETCH` (contando las consultas en el log), El error más común: LazyInitializationException.
- **5 · Pruebas en Spring Boot:** JUnit 6 y AssertJ, `@SpringBootTest`, `@WebMvcTest` con `MockMvcTester`, `@MockitoBean`, `@DataJpaTest`, Testcontainers con `@ServiceConnection`, El error más común: el contexto de pruebas no arranca.
- **6 · Spring Security I:** `SecurityFilterChain`, usuarios y `PasswordEncoder` (BCrypt), HTTP Basic, JWT con `spring-boot-starter-oauth2-resource-server` (firmado por la misma app), CORS, CSRF, El error más común: 401 frente a 403.
- **7 · Configuración tipada y observabilidad:** `@ConfigurationProperties` con records y validación, Spring Boot Actuator (`/actuator/health`, `/actuator/info`), métricas con Micrometer (`/actuator/metrics`, contador propio), logs estructurados (`logging.structured.format.console`), El error más común: el endpoint de Actuator no está expuesto.
- **8 · AOP, eventos y tareas programadas:** proxies de Spring, `@Aspect` y `@Around`, eventos con `ApplicationEventPublisher` y `@EventListener`, `@TransactionalEventListener`, `@Scheduled`, El error más común: la autoinvocación salta el proxy.
- **9 · Clientes HTTP y caché:** `RestClient`, timeouts, reintentos con `@Retryable` de Spring Framework 7 (o el mecanismo que exista de verdad en 7.x; compruébalo), `@Cacheable` y `@CacheEvict`, caché con Redis en Docker, El error más común: el timeout por defecto.
- **10 · Concurrencia:** `@Async` y `@EnableAsync`, hilos virtuales (`spring.threads.virtual.enabled`), `CompletableFuture`, propagar el MDC entre hilos, El error más común: @Async en el mismo bean.
- **11 · Mensajería con RabbitMQ:** colas, exchanges y bindings, `RabbitTemplate`, `@RabbitListener`, mensajes JSON, cola de mensajes muertos (DLQ), El error más común: el mensaje que se reintenta sin fin.
- **12 · Eventos con Apache Kafka:** tópicos y particiones, `KafkaTemplate`, `@KafkaListener` y grupos de consumidores, consumidor idempotente, patrón Transactional Outbox, El error más común: el error de deserialización.
- **13 · Spring Batch:** `Job` y `Step`, procesamiento por chunks, `ItemReader`/`ItemProcessor`/`ItemWriter` (CSV a base de datos), reiniciar un job fallido, El error más común: el job ya se completó con esos parámetros.
- **14 · Spring WebFlux:** `Mono` y `Flux`, controladores reactivos, `WebClient`, R2DBC, El error más común: bloquear dentro del flujo reactivo.
- **15 · Spring for GraphQL:** el esquema `.graphqls`, `@QueryMapping`, `@SchemaMapping`, `@MutationMapping`, `@BatchMapping` contra el N+1, El error más común: el campo no está en el esquema.
- **16 · Spring Security II:** OAuth2 y OpenID Connect explicados, Spring Authorization Server (en un proyecto aparte, ejecutado), la API como resource server que valida sus tokens, `@PreAuthorize` y seguridad por método, secretos fuera del código (variables de entorno), El error más común: el `issuer-uri` no coincide.
- **17 · Spring Modulith y despliegue:** Spring Modulith (módulos por paquete, `ApplicationModules.verify()` y su falla real), eventos entre módulos, imagen Docker por capas (`java -Djarmode=tools`), arranque más rápido con CDS, El error más común: un módulo usa una clase interna de otro. **Nada de arquitectura hexagonal aquí** (eso vive en el curso Clean Code; puedes nombrarlo en una frase).
- **18 · Proyecto final:** reparto-api completo: crear, listar, asignar y entregar pedidos con seguridad, persistencia, evento y prueba de punta a punta; `./gradlew test` en verde, `bootRun` + `curl` de todo el flujo y la imagen Docker corriendo.

Cada capítulo empieza con «Dónde estamos» (un párrafo + mermaid pequeño de qué se agrega). Usa 5–8 temas por capítulo según lo de arriba.

## Entrega

- `/tmp/stage/out-sb/modulo-N.md` (tus capítulos) con la cabecera `# Módulo N: <título>` y la estructura de los capítulos modelo (incluida la línea **Fuente** con la documentación oficial).
- Animaciones: `/tmp/stage/out-sb/spring-boot-NN.ts` (nombres de clave `sbNN-...`, constantes `SBNN_...`) con `/tmp/stage/out-sb/spring-boot-NN.json` (lista `[clave, título, CONSTANTE]`). Compílalas con el tsc de INSTRUCCIONES.md.
- `/tmp/stage/out-sb/track-<tu parte>.txt`: por capítulo «Capítulo N / Título: / Título corto: / Descripción: / Temas:» igual que `/tmp/stage/out3/track-parte2a.txt`.
- Pasa cada md por `quality-rules` (como dice INSTRUCCIONES.md) hasta `[]`.
- Reporte final breve: qué se probó de verdad, qué se cambió y por qué.
