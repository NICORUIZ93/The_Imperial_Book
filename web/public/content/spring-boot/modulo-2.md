# Módulo 2: APIs REST profesionales con Spring MVC

Una API REST en producción es mucho más que anotar clases con `@RestController`. Es un contrato explícito y evolutivo entre servicios o clientes: DTOs inmutables desacoplados del modelo de base de datos, validación declarativa en la frontera, errores estandarizados con RFC 9457 (`ProblemDetail`) o cuerpo uniforme, paginación acotada contra abusos, serialización JSON determinista con Jackson 3 (`JsonMapper`) y versionado compatible.

## Objetivos del módulo

- Diseñar contratos HTTP seguros usando Java `record` DTOs y mapeo explícito (MapStruct) sin filtrar entidades JPA.
- Validar peticiones en frontera con Bean Validation (`@Valid`, `@Validated`) y capturar fallos centralizadamente con `@RestControllerAdvice`.
- Implementar paginación acotada (`Pageable` con tope máximo) para proteger memoria y base de datos.
- Configurar OpenAPI con `springdoc`, Jackson `JsonMapper` y versionado nativo en Spring Framework 7 / Boot 4.

## Aprende construyendo

### Tema 1: DTOs inmutables vs entidades expuestas · Intermedio · 35 min

> **Problema real:** Al devolver directamente tu `@Entity` JPA desde un controlador, alguien añade un campo `costoInterno` o `passwordHash` meses después y la API empieza a filtrarlo en producción — o un cliente envía `"role":"ADMIN"` en un `POST` y lo persiste por mass assignment.

> **Modelo mental:** La entidad JPA es la trastienda del almacén (optimizada para tablas y relaciones); el DTO es el formulario y el ticket que entregas al cliente en mostrador. Cambiar la trastienda nunca debe romper el mostrador.

<details>
<summary>Capa 1: Versión esencial — Request y Response como Java records</summary>

```java
package com.aurora.aurora_sb2;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record GuiaRequest(
    @NotBlank(message = "destino es obligatorio")
    @Size(max = 100, message = "destino no puede exceder 100 caracteres")
    String destino
) {}

public record GuiaResponse(Long id, String destino) {}
```

Los `record` son inmutables, expresivos, compatibles con Jackson y con Bean Validation desde la declaración de sus componentes.

</details>

<details>
<summary>Capa 2: Profundización profesional — Seguridad de contrato y status HTTP</summary>

Al crear un recurso (`POST /guias`), el código semántico HTTP correcto cuando devuelves URI del nuevo recurso es `201 Created` con cabecera `Location`, usando `ServletUriComponentsBuilder`:

```java
@PostMapping("/guias")
public ResponseEntity<GuiaResponse> crear(@Valid @RequestBody GuiaRequest request) {
  GuiaResponse response = new GuiaResponse(secuencial.getAndIncrement(), request.destino());
  guias.add(response);
  URI location = ServletUriComponentsBuilder.fromCurrentRequest()
      .path("/{id}")
      .buildAndExpand(response.id())
      .toUri();
  return ResponseEntity.created(location).body(response);
}
```

</details>

> **Trampa común:** Reutilizar la entidad `@Entity` en `@RequestBody` ahorrando cinco líneas. Produce cargas perezosas inesperadas (`LazyInitializationException`), ciclos infinitos JSON (`@OneToMany`/`@ManyToOne`) y vulnerabilidades de mass assignment.

#### Glosario del tema

- **DTO (Data Transfer Object)**: objeto plano que define exactamente qué entra y qué sale por un endpoint sin lógica de persistencia.
- **Mass Assignment**: vulnerabilidad donde campos internos del dominio se sobrescriben porque el binder JSON acepta la entidad directa.

#### Ejercicio verificable

Escribe un record `CrearClienteRequest` que valide `email` válido y `nombre` no vacío, y un `ClienteResponse` que excluya `documentoFiscal` o cualquier dato interno.

<details>
<summary>Ver solución comentada</summary>

```java
public record CrearClienteRequest(
    @NotBlank String nombre,
    @NotBlank @Email String email,
    @NotBlank String documentoFiscal
) {}

public record ClienteResponse(Long id, String nombre, String email) {}
```

En el servicio, convierte de dominio a `ClienteResponse` omitiendo `documentoFiscal` salvo en endpoints administrativos autorizados.

</details>

---

### Tema 2: Validación en frontera y respuesta controlada · Intermedio · 35 min

> **Problema real:** Un payload con strings vacíos o negativos llega hasta la base de datos y falla con un críptico `PSQLException` traducido en un HTTP `500 Internal Server Error` que el frontend no sabe cómo mostrar.

> **Modelo mental:** `@Valid` en el parámetro del controlador es el guardia de puerta: si el formulario incumple las reglas declaradas, ni siquiera entra al servicio de negocio y responde `400 Bad Request` al instante.

<details>
<summary>Capa 1: Versión esencial — Bean Validation en RequestBody</summary>

Requiere `spring-boot-starter-validation`:

```java
@PostMapping("/guias")
public ResponseEntity<GuiaResponse> crear(@Valid @RequestBody GuiaRequest request) {
  GuiaResponse response = new GuiaResponse(secuencial.getAndIncrement(), request.destino());
  guias.add(response);
  return ResponseEntity.ok(response);
}
```

```bash
curl -s -i -H 'Content-Type: application/json' -d '{"destino":""}' http://localhost:8080/guias
# HTTP/1.1 400
# {"code":"VALIDATION","message":"destino: destino es obligatorio"}
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Path/Query params y validación en cascada</summary>

- `@Valid` valida objetos en `@RequestBody` y se propaga recursivamente a objetos anidados si añades `@Valid` también sobre el campo hijo.
- Para validar `@RequestParam` o `@PathVariable` (`@Min(1) Long id`), anota la clase del controlador con `@Validated`: aquí Spring lanzará `HandlerMethodValidationException` (o `ConstraintViolationException` en capas de servicio).

</details>

> **Trampa común:** Olvidar `@Valid` en campos DTO anidados (`@Valid DireccionRequest direccion`). Las restricciones dentro de `DireccionRequest` jamás se evaluarán si el campo padre no lleva `@Valid`.

#### Glosario del tema

- **Bean Validation (Jakarta Validation)**: especificación estándar (`@NotNull`, `@NotBlank`, `@Positive`, `@Size`) ejecutada por Hibernate Validator.
- **Fail-fast en frontera**: rechazar datos inválidos en la entrada HTTP antes de abrir transacciones de base de datos.

#### Ejercicio verificable

Prueba qué ocurre en Java si validas un input antes de procesarlo versus dejar pasar `""`.

<details>
<summary>Ver solución comentada</summary>

Si olvidas `@Valid` junto a `@RequestBody`, Spring MVC deserializa el JSON normalmente y pasa `destino = ""` al controlador, provocando `200 OK` con basura persistida o fallos posteriores. Con `@Valid` y `spring-boot-starter-validation`, Spring detiene el flujo en el binder y lanza `MethodArgumentNotValidException`.

</details>

---

### Tema 3: Errores centralizados con `@RestControllerAdvice` y `ProblemDetail` · Intermedio · 40 min

> **Problema real:** Cada controlador tiene bloques `try/catch` distintos devolviendo formatos incompatibles (`{error:...}`, `{msg:...}` o HTML por defecto de Whitelabel), obligando a los clientes a programar diez parsers distintos.

> **Modelo mental:** `@RestControllerAdvice` es la oficina central de atención de incidentes: cualquier excepción lanzada desde cualquier controlador cae allí y se traduce a un único formato estándar HTTP con estado claro y sin filtrar stack traces.

<details>
<summary>Capa 1: Versión esencial — Handler unificado de errores de validación</summary>

```java
@RestControllerAdvice
public class ApiExceptionHandler {

  @ExceptionHandler(MethodArgumentNotValidException.class)
  public ResponseEntity<ErrorBody> manejarValidacion(MethodArgumentNotValidException ex) {
    String detalle = ex.getBindingResult().getFieldErrors().stream()
        .map(err -> err.getField() + ": " + err.getDefaultMessage())
        .findFirst()
        .orElse("entrada inválida");
    return ResponseEntity.badRequest().body(new ErrorBody("VALIDATION", detalle));
  }

  @ExceptionHandler(ConstraintViolationException.class)
  public ResponseEntity<ErrorBody> manejarConstraints(ConstraintViolationException ex) {
    String detalle = ex.getConstraintViolations().stream()
        .map(v -> v.getPropertyPath() + ": " + v.getMessage())
        .collect(Collectors.joining(", "));
    return ResponseEntity.badRequest().body(new ErrorBody("VALIDATION", detalle));
  }

  public record ErrorBody(String code, String message) {}
}
```

</details>

<details>
<summary>Capa 2: Profundización profesional — RFC 9457 `ProblemDetail` nativo en Spring</summary>

Spring Boot soporta nativamente el estándar **RFC 9457 (`application/problem+json`)** mediante `ProblemDetail` (activable además con `spring.mvc.problemdetails.enabled=true`):

```java
@ExceptionHandler(RecursoNoEncontradoException.class)
public ProblemDetail manejarNoEncontrado(RecursoNoEncontradoException ex) {
  ProblemDetail pd = ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, ex.getMessage());
  pd.setTitle("Recurso no encontrado");
  pd.setProperty("code", "NOT_FOUND");
  return pd;
}
```

Regla de seguridad: los `5xx` internos nunca deben devolver mensajes de excepción SQL, rutas de servidor ni stack traces al cliente; loguéalos con `traceId` en servidor y responde un mensaje neutro con el mismo `traceId`.

</details>

> **Trampa común:** Capturar `Exception.class` devolviendo siempre `500` sin dejar pasar o extender `ResponseEntityExceptionHandler`, ocultando así errores `404`, `405 Method Not Allowed` o `415 Unsupported Media Type` como falsos `500`.

#### Glosario del tema

- **`@RestControllerAdvice`**: interceptor transversal que agrupa `@ExceptionHandler` para todos los controladores REST.
- **`ProblemDetail` (RFC 9457)**: formato JSON estándar para errores HTTP (`type`, `title`, `status`, `detail`, `instance`).

#### Ejercicio verificable

Añade un handler para `IllegalArgumentException` o una excepción de dominio `SaldoInsuficienteException` mapeándola a `409 Conflict` con `ProblemDetail`.

<details>
<summary>Ver solución comentada</summary>

```java
@ExceptionHandler(SaldoInsuficienteException.class)
public ProblemDetail saldoInsuficiente(SaldoInsuficienteException ex) {
  ProblemDetail pd = ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, ex.getMessage());
  pd.setTitle("Conflicto de negocio");
  pd.setProperty("errorCode", "INSUFFICIENT_BALANCE");
  return pd;
}
```

</details>

---

### Tema 4: Mapeo limpio y Lombok / MapStruct sin riesgos · Intermedio · 35 min

> **Problema real:** Un desarrollador anota una `@Entity` JPA con `@Data` de Lombok; en un `Set` o log de depuración, `equals()` y `toString()` recorren relaciones bidireccionales y provocan `StackOverflowError` o decenas de consultas N+1 ocultas.

> **Modelo mental:** Usa MapStruct para generar código de copia plano y verificable en compilación (cero reflexión lenta) y usa Lombok con bisturí (nunca `@Data` en entidades JPA).

<details>
<summary>Capa 1: Versión esencial — MapStruct como traductor en compilación</summary>

```java
@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.ERROR)
public interface GuiaMapper {
  GuiaResponse toResponse(GuiaEntity entity);
}
```

Con `unmappedTargetPolicy = ReportingPolicy.ERROR`, si alguien añade un campo nuevo a `GuiaResponse` y olvida mapearlo, el proyecto ni siquiera compila. Eso convierte olvidos en errores tempranos de build.

</details>

<details>
<summary>Capa 2: Profundización profesional — Lombok seguro frente a Java moderno</summary>

- En DTOs de entrada/salida modernos usa **Java `record`** antes que `@Data` de Lombok.
- En entidades JPA, si usas Lombok usa `@Getter` / `@Setter` específicos y excluye relaciones lazy en `@ToString(onlyExplicitlyIncluded = true)`. Implementa `equals`/`hashCode` sobre identidad estable de negocio (o ID cuando corresponda en JPA) y nunca con `@EqualsAndHashCode` automático sobre colecciones.

</details>

> **Trampa común:** `@Data` sobre clases `@Entity` con `@OneToMany`. Invocar `log.info("Entity {}", entity)` dispara carga perezosa de listas enteras o recursión infinita entre padre e hijo.

#### Glosario del tema

- **MapStruct**: procesador de anotaciones Java que genera implementaciones concretas de mappers en tiempo de compilación.
- **Contrato de `ReportingPolicy.ERROR`**: política que falla la compilación si un atributo destino queda sin asignar.

#### Ejercicio verificable

¿Cómo evitas que MapStruct mapee silenciosamente a `null` un campo renombrado en un DTO?

<details>
<summary>Ver solución comentada</summary>

Configurando `unmappedTargetPolicy = ReportingPolicy.ERROR` en `@Mapper` (o globalmente vía `-Amapstruct.unmappedTargetPolicy=ERROR` en `pom.xml`) y definiendo `@Mapping(source = "campoOrigen", target = "campoDestino")` cuando los nombres difieren.

</details>

---

### Tema 5: OpenAPI con `springdoc`: contrato como prueba · Avanzado · 40 min

> **Problema real:** La documentación del API en Wiki lleva seis meses desactualizada y los clientes móviles rompen en producción porque un campo pasó de opcional a obligatorio sin aviso.

> **Modelo mental:** La especificación OpenAPI generada desde el propio código compilado convierte a la documentación en un artefacto vivo verificable automáticamente en CI.

<details>
<summary>Capa 1: Versión esencial — Activación rápida con springdoc-openapi</summary>

Añadiendo `springdoc-openapi-starter-webmvc-ui`, la aplicación expone automáticamente `/v3/api-docs` (JSON) y `/swagger-ui.html`.

```java
@Operation(summary = "Crear guía de envío", responses = {
    @ApiResponse(responseCode = "201", description = "Guía creada"),
    @ApiResponse(responseCode = "400", description = "Payload inválido")
})
@PostMapping("/guias")
public ResponseEntity<GuiaResponse> crear(@Valid @RequestBody GuiaRequest request) { ... }
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Contract diff en CI</summary>

1. En producción, restringe o desactiva Swagger UI pública (`springdoc.swagger-ui.enabled=false`) si el API es interna.
2. En CI, descarga o valida `/v3/api-docs` en un test `MockMvc` para detectar cambios rupturistas antes de fusionar PRs (por ejemplo con herramientas de diff como `oasdiff`).

</details>

> **Trampa común:** Dejar Swagger UI expuesto sin autenticación en un servicio de producción que maneja endpoints administrativos sensibles.

#### Glosario del tema

- **OpenAPI Specification**: formato YAML/JSON estándar independiente del lenguaje para describir endpoints, esquemas y códigos HTTP.
- **`springdoc-openapi`**: librería que inspecciona anotaciones Spring MVC y Bean Validation para emitir OpenAPI 3 sin código duplicado.

#### Ejercicio verificable

¿Qué test mínimo de `MockMvc` garantiza que tu esquema OpenAPI sigue siendo válido y accesible en desarrollo/test?

<details>
<summary>Ver solución comentada</summary>

Un test `@WebMvcTest` o `@SpringBootTest` + `MockMvc` que haga `mockMvc.perform(get("/v3/api-docs")).andExpect(status().isOk()).andExpect(jsonPath("$.paths['/guias']").exists())`.

</details>

---

### Tema 6: Paginación HTTP acotada contra abusos · Avanzado · 40 min

> **Problema real:** Un cliente pide `GET /guias?page=0&size=1000000` y tira el servicio con un `OutOfMemoryError` al intentar serializar un millón de filas en una sola respuesta JSON.

> **Modelo mental:** Paginar no es solo aceptar `page` y `size`; es fijar un tope máximo duro en servidor (`MAX_PAGE_SIZE`) y devolver metadatos claros de página para evitar escaneos ilimitados.

<details>
<summary>Capa 1: Versión esencial — Normalización explícita de Pageable</summary>

```java
@GetMapping("/guias")
public ResponseEntity<List<GuiaResponse>> listar(Pageable pageable) {
  int size = Math.min(Math.max(pageable.getPageSize(), 1), 100);
  int from = Math.max(pageable.getPageNumber(), 0) * size;
  int safeFrom = Math.min(from, guias.size());
  int safeTo = Math.min(safeFrom + size, guias.size());
  return ResponseEntity.ok(guias.subList(safeFrom, safeTo));
}
```

También puedes configurar el límite global en YAML: `spring.data.web.pageable.max-page-size: 100` y `default-page-size: 20`.

</details>

<details>
<summary>Capa 2: Profundización profesional — `Page<T>` vs `Slice<T>` vs keyset pagination</summary>

- **`Page<T>`**: ejecuta una segunda query `SELECT COUNT(*)`; costoso en tablas de decenas de millones de filas.
- **`Slice<T>`**: pide `size + 1` filas para saber si existe página siguiente sin hacer `COUNT(*)`.
- **Keyset / Cursor pagination** (`?afterId=120&limit=50`): escala en $O(\log n)$ con índice B-tree sin sufrir la degradación de `OFFSET 500000`.
- Configura `spring.data.web.pageable.serialization-mode: VIA_DTO` (Spring Data 3.3+) para estabilizar el JSON de páginas mediante `PagedModel` y evitar warnings de serializar `PageImpl` directo.

</details>

> **Trampa común:** Serializar `PageImpl` directamente sin `PagedModel` (`VIA_DTO`): Spring emite advertencias de estabilidad porque la estructura interna de `PageImpl` puede cambiar entre versiones.

#### Glosario del tema

- **`Pageable`**: contrato de Spring Data que encapsula número de página, tamaño y ordenamiento (`Sort`).
- **Keyset pagination**: paginación basada en el último cursor visto en lugar de `OFFSET`, ideal para grandes volúmenes.

#### Ejercicio verificable

Ejecuta la lógica de acotado con un `page` superior al total de elementos para comprobar que no lanza `IndexOutOfBoundsException`.

```java
public class BoundedSlice {
  public static void main(String[] args) {
    int total = 5, page = 10, size = Math.min(Math.max(500, 1), 100);
    int from = Math.min(Math.max(page, 0) * size, total);
    int to = Math.min(from + size, total);
    System.out.println("from=" + from + ",to=" + to);
  }
}
```

<details>
<summary>Ver solución comentada</summary>

Acotar primero `from = Math.min(..., total)` garantiza que cuando alguien pide una página fuera de rango devuelve lista vacía (`from=5,to=5`) en vez de explotar con `IndexOutOfBoundsException`.

</details>

---

### Tema 7: Serialización JSON determinista y fechas (`Jackson` / `JsonMapper`) · Avanzado · 35 min

> **Problema real:** La API devuelve fechas como array `[2026,12,5,10,30]` o sin zona horaria, rompiendo clientes web cuando cambian defaults o zonas entre servidores.

> **Modelo mental:** El contrato JSON de fechas y nulos debe ser explícito (`ISO-8601` UTC e `Instant`/`OffsetDateTime`), nunca heredado por azar del sistema operativo del contenedor.

<details>
<summary>Capa 1: Versión esencial — Fechas ISO-8601 y configuración explícita</summary>

Usa tipos `java.time.Instant` / `OffsetDateTime` en tus DTOs y configura ISO-8601 legible (nunca timestamps numéricos ni arrays) y rechazo controlado de propiedades desconocidas según la política del endpoint:

```yaml
spring:
  jackson:
    deserialization:
      fail-on-unknown-properties: false
```

En Java moderno con Spring Boot 4 / Jackson 3, `tools.jackson.databind.json.JsonMapper` promueve constructores inmutables (`JsonMapper.builder()`) donde las fechas ya se serializan como ISO-8601 por defecto en vez de timestamps.

</details>

<details>
<summary>Capa 2: Profundización profesional — Test de contrato `@JsonTest`</summary>

Nunca asumas cómo serializa un campo nuevo: protégelo con `@JsonTest` y `JacksonTester<GuiaResponse>` para verificar el formato exacto de fechas, enums e inmutables en 200 milisegundos sin arrancar la aplicación entera.

</details>

> **Trampa común:** Usar `LocalDateTime` en eventos públicos o APIs internacionales: carece de offset/zona horaria y genera ambigüedad entre servidores en UTC y clientes en otra zona.

#### Glosario del tema

- **`JsonMapper`**: builder inmutable moderno de Jackson para personalizar módulos, fechas y visibilidad sin mutar estado global.
- **ISO-8601 UTC (`2026-12-05T10:30:00Z`)**: representación textual inequívoca de instantes en tiempo universal.

#### Ejercicio verificable

¿Por qué `Instant` es preferible a `LocalDateTime` en contratos JSON entre microservicios?

<details>
<summary>Ver solución comentada</summary>

`Instant` representa un punto exacto en la línea temporal UTC (`...Z`). `LocalDateTime` solo describe una fecha/hora de reloj de pared sin zona ni offset, lo que provoca desfases de horas cuando productor y consumidor corren en distintas regiones.

</details>

---

### Tema 8: Evolución y versionado de APIs (incl. Spring Framework 7) · Avanzado · 40 min

> **Problema real:** Necesitas cambiar el esquema de respuesta de `GET /guias` y no puedes romper los clientes móviles v1 que tardarán tres meses en actualizarse.

> **Modelo mental:** Versionar una API es abrir una puerta paralela temporal (`v1` sigue viva con fecha de retiro mientras `v2` introduce cambios incompatibles), manteniendo idéntico lo que sea puramente aditivo.

<details>
<summary>Capa 1: Versión esencial — Cambios compatibles vs versionado explícito</summary>

- **Cambios compatibles (sin subir versión)**: añadir un campo nuevo opcional en JSON o agregar un nuevo parámetro query opcional.
- **Cambios rupturistas (requieren nueva versión)**: renombrar o eliminar campos, cambiar el tipo de un atributo o modificar códigos de estado esperados.

Estrategias clásicas en rutas o cabeceras: `/api/v1/guias` vs `/api/v2/guias` (explícita y fácil de enrutar en API Gateways) o cabecera personalizada `API-Version`.

</details>

<details>
<summary>Capa 2: Profundización profesional — Versionado nativo en Spring Framework 7 / Boot 4</summary>

Spring Framework 7 introduce soporte nativo de primera clase para versionado en `@RequestMapping(version = "1.0")` y resolución centralizada vía `ApiVersionConfigurer` / `spring.mvc.apiversion.*` (por cabecera, query param o segmento de path), permitiendo incluso marcar versiones como deprecadas con cabeceras estándar de aviso al cliente (`Deprecation` / `Sunset`).

```java
@GetMapping(path = "/guias", version = "1")
public List<GuiaV1Response> listarV1() { ... }

@GetMapping(path = "/guias", version = "2")
public PagedModel<GuiaV2Response> listarV2(Pageable pageable) { ... }
```

</details>

> **Trampa común:** Multiplicar versiones `v1`, `v2`, `v3` cada sprint por cambios puramente aditivos en vez de reservar el versionado solo para rupturas reales y documentar fechas claras de deprecación (`Sunset`).

#### Glosario del tema

- **Cambio retrocompatible**: evolución aditiva que clientes existentes siguen procesando sin modificar su código.
- **Sunset header**: cabecera HTTP que anuncia la fecha planificada de retiro de una versión antigua de la API.

#### Ejercicio verificable

Clasifica estos tres cambios como *compatible* o *rupturista*: (a) añadir campo `trackingUrl` en `GuiaResponse`, (b) renombrar `destino` a `ciudadDestino`, (c) hacer obligatorio un nuevo campo en `GuiaRequest`.

<details>
<summary>Ver solución comentada</summary>

(a) Es compatible (clientes tolerantes ignoran propiedades extra). (b) Es rupturista (clientes dejan de encontrar `destino`). (c) Es rupturista (peticiones antiguas válidas empiezan a fallar con `400`). (b) y (c) exigen nueva versión o transición dual controlada.

</details>

---

## Cierre del módulo

Una API REST mantenible combina DTOs inmutables, validación temprana en frontera, manejo uniforme de errores con `ProblemDetail`, paginación acotada, contratos OpenAPI verificables y una estrategia clara de versionado evolutivo.
