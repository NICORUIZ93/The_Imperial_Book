# Módulo 2: Spring Web MVC desde cero: rutas, DTOs, validación y errores RFC 9457

> **De dónde venimos:** En el [Módulo 1: IoC, beans y configuración](/curso/spring-boot/1) dejaste listo en `~/labs/spring-boot/aurora-api`: *Servicio de catálogo inyectado por constructor con estereotipos claros y perfiles dev/prod en application.yml*. Seguimos trabajando dentro de **la misma carpeta `~/labs/spring-boot/aurora-api`** de **Tienda Aurora API (aurora-api)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Spring Web MVC desde cero: rutas, DTOs, validación y errores RFC 9457**.

## Aprende construyendo

### Tema 1: Controladores REST completos: @GetMapping, @PostMapping, @PathVariable y ResponseEntity · Básico · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- mapear operaciones HTTP semánticas (`GET`, `POST`, `DELETE`) con códigos de estado exactos (`200`, `201 Created`, `204`)
- extraer parámetros de ruta (`@PathVariable`), consulta (`@RequestParam`) y cuerpo JSON (`@RequestBody`)
- incluir cabecera `Location` al crear recursos nuevos con `ResponseEntity.created(uri)`

> **Antes de empezar:** En una API REST el verbo HTTP indica la acción (`GET` lee, `POST` crea, `DELETE` elimina) y el código numérico comunica el resultado sin ambigüedades.

> **Problema real:** Una API devuelve siempre `200 OK` incluso cuando falla una validación o crea un recurso, obligando a cada cliente móvil y web a adivinar leyendo cadenas de texto.

> **En palabras sencillas:** Tu controlador es la frontera HTTP delgada: traduce HTTP a tipos Java limpios, delega la lógica a un `@Service` y responde con el código HTTP exacto (`201 Created` al crear, `404 Not Found` si no existe).

#### Cómo funciona

```mermaid
flowchart LR
  Post["POST /api/productos + JSON"] --> Ctrl["ProductoController"]
  Ctrl --> Svc["ProductoService"]
  Svc --> Res["201 Created + Location: /api/productos/CAF-001"]
```

1. **Recibir JSON con `@RequestBody`:** Jackson deserializa el JSON directo a tu `record CrearProductoReq`.
2. **Responder `201 Created` al crear:** `ResponseEntity.created(URI.create("/api/productos/" + creado.sku())).body(creado)`.
3. **Mantener controladores delgados:** Cero lógica de negocio ni SQL dentro de `@RestController`.

#### Glosario del tema
- **`ResponseEntity<T>`:** Contenedor de Spring MVC que permite controlar código HTTP, cabeceras (`Location`) y cuerpo de respuesta.
- **`@PathVariable`:** Anotación que vincula un segmento dinámico de la URL (`/api/productos/{sku}`) a un parámetro Java.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `src/main/java/com/aurora/api/web/ProductoController.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `curl -i -X POST http://localhost:8080/api/productos -H "Content-Type: application/json" -d '{"sku":"CAF-001","nombre":"Café Aurora","precioCentavos":1490}'`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora/api/web
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/web/ProductoController.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.web;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.net.URI;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/productos")
public class ProductoController {
    public record CrearProductoReq(
        @NotBlank String sku,
        @NotBlank @Size(max = 80) String nombre,
        @Positive long precioCentavos
    ) {}
    public record ProductoRes(String sku, String nombre, long precioCentavos) {}

    private final Map<String, ProductoRes> store = new ConcurrentHashMap<>();

    @PostMapping
    public ResponseEntity<ProductoRes> crear(@Valid @RequestBody CrearProductoReq req) {
        String sku = req.sku().trim().toUpperCase();
        ProductoRes res = new ProductoRes(sku, req.nombre().trim(), req.precioCentavos());
        store.put(sku, res);
        return ResponseEntity.created(URI.create("/api/productos/" + sku)).body(res);
    }

    @GetMapping("/{sku}")
    public ResponseEntity<ProductoRes> obtener(@PathVariable String sku) {
        ProductoRes encontrado = store.get(sku.trim().toUpperCase());
        return encontrado != null ? ResponseEntity.ok(encontrado) : ResponseEntity.notFound().build();
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
curl -i -X POST http://localhost:8080/api/productos -H "Content-Type: application/json" -d '{"sku":"CAF-001","nombre":"Café Aurora","precioCentavos":1490}'
```

Al enviar el JSON válido, Spring devuelve `201 Created`, la cabecera `Location: /api/productos/CAF-001` y el objeto creado; al consultar un SKU inexistente devuelve `404 Not Found`.

> **Salida esperada:**
> ```text
> HTTP/1.1 201
> Location: /api/productos/CAF-001
> {"sku":"CAF-001","nombre":"Café Aurora","precioCentavos":1490}
> ```

> **Trampa común:** Olvidar `@RequestBody` en el parámetro del `POST`: Spring intenta leer los campos desde query params y recibe todo en `null`.

> **Si algo falla:**
> - **`415 Unsupported Media Type`:** Añade `-H "Content-Type: application/json"` en tu petición `curl`.

> **Dudas frecuentes:**
> - *¿Por qué `ConcurrentHashMap` aquí?* Porque múltiples peticiones HTTP llegan concurrentemente; en el Módulo 3 sustituiremos este almacén en memoria por PostgreSQL real.

#### Ejercicio verificable 1
¿Qué código HTTP y cabecera estándar conviene devolver al crear exitosamente un recurso con `POST /api/productos`?

**Respuesta esperada:** 201 Created junto con la cabecera Location apuntando a la URI del nuevo recurso

</details>

### Tema 2: Validación declarativa en frontera con Bean Validation (@Valid) · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- validar entradas automáticamente con `@NotBlank`, `@Positive`, `@Size` y `@Email`
- activar la validación colocando `@Valid` junto a `@RequestBody`
- separar DTOs de entrada (`CrearProductoReq`) de DTOs de salida (`ProductoRes`) para evitar *mass assignment*

> **Antes de empezar:** Con `spring-boot-starter-validation`, Spring valida tu `record` DTO antes siquiera de entrar al cuerpo del método del controlador.

> **Problema real:** Un cliente envía `{"sku":"", "precioCentavos":-500}` saltándose el formulario del navegador y corrompe tu base de datos.

> **En palabras sencillas:** `@Valid` es el guardia de seguridad en la puerta del edificio: revisa cada campo contra sus anotaciones (`@NotBlank`, `@Positive`) y devuelve `400 Bad Request` antes de que ningún dato inválido toque tu servicio.

#### Cómo funciona

```mermaid
flowchart LR
  Req["JSON con precioCentavos = -10"] --> Val{"@Valid Bean Validation"}
  Val -->|"Inválido"| Bad["400 Bad Request (MethodArgumentNotValidException)"]
  Val -->|"Válido"| Svc["Entra al controlador y servicio"]
```

1. **Anotar el `record` de entrada:** Cada restricción vive declarada junto al campo (`@Positive long precioCentavos`).
2. **Colocar `@Valid` en el controlador:** Sin `@Valid`, las anotaciones del DTO son ignoradas por completo.
3. **Usar DTOs dedicados (nunca `@Entity`):** Impide que un atacante inyecte campos internos como `"rol":"ADMIN"` o `"id":1`.

#### Glosario del tema
- **Bean Validation (Jakarta Validation):** Estándar de anotaciones (`@NotBlank`, `@Positive`, `@Min`, `@Email`) que valida objetos automáticamente en la frontera HTTP.
- **Mass Assignment:** Vulnerabilidad donde el cliente envía campos extra que se enlazan directamente a una entidad interna del servidor.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `src/main/java/com/aurora/api/web/ProductoController.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `curl -i -X POST http://localhost:8080/api/productos -H "Content-Type: application/json" -d '{"sku":"","nombre":"Café","precioCentavos":-10}'`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora/api/web
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/web/ProductoController.java`** dentro de `~/labs/spring-boot/aurora-api`:

```bash
curl -i -X POST http://localhost:8080/api/productos \
  -H "Content-Type: application/json" \
  -d '{"sku":"","nombre":"Café","precioCentavos":-10}'
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
curl -i -X POST http://localhost:8080/api/productos -H "Content-Type: application/json" -d '{"sku":"","nombre":"Café","precioCentavos":-10}'
```

Spring intercepta la petición antes de entrar a `crear(...)` y responde `400 Bad Request` automáticamente.

> **Salida esperada:**
> ```text
> HTTP/1.1 400 Bad Request (rechazado antes de tocar store)
> ```

> **Trampa común:** Usar `@NotNull` en un `String` esperando rechazar cadenas vacías `"   "`: `@NotNull` acepta `""` y espacios; para texto obligatorio usa siempre `@NotBlank`.

> **Si algo falla:**
> - **`@Valid` no valida nada:** Confirma que `spring-boot-starter-validation` está en `build.gradle.kts` y que importaste `jakarta.validation.Valid`.

> **Dudas frecuentes:**
> - *¿Qué diferencia hay entre `@NotEmpty` y `@NotBlank`?* `@NotEmpty` sirve para colecciones y acepta `"   "`; `@NotBlank` es solo para `String` y exige al menos un carácter visible.

#### Ejercicio verificable 2
¿Qué anotación de Jakarta Validation debes usar sobre un `String` para rechazar `null`, `""` y `"   "`?

**Respuesta esperada:** @NotBlank

</details>

### Tema 3: Errores estandarizados RFC 9457 con @RestControllerAdvice y ProblemDetail · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- centralizar el manejo de excepciones HTTP en una sola clase `@RestControllerAdvice`
- devolver respuestas estructuradas estándar RFC 9457 con `ProblemDetail` (Spring 6 / Boot 3+)
- no filtrar nunca stack traces internos hacia el cliente en producción

> **Antes de empezar:** Cada excepción lanzada desde tu dominio (`NoSuchElementException`, `MethodArgumentNotValidException`) debe traducirse consistentemente a un JSON predecible con `status`, `title`, `detail` y `errors`.

> **Problema real:** Un endpoint devuelve `{"error":"mal"}`, otro devuelve texto plano y otro filtra el stack trace de SQL al navegador.

> **En palabras sencillas:** `@RestControllerAdvice` es la oficina central de atención al cliente: captura cualquier excepción que escape de los controladores y entrega una tarjeta estándar `ProblemDetail` con el código HTTP correcto y el detalle por campo.

#### Cómo funciona

```mermaid
flowchart LR
  Ex["MethodArgumentNotValidException / Excepción dominio"] --> Adv["@RestControllerAdvice"]
  Adv --> PD["ProblemDetail RFC 9457 (status, title, detail, fields)"]
```

1. **Crear clase `@RestControllerAdvice`:** Intercepta excepciones de todos los controladores automáticamente.
2. **Construir `ProblemDetail.forStatusAndDetail(...)`:** Cumple el estándar `application/problem+json` (RFC 9457).
3. **Adjuntar mapa de campos inválidos:** Extrae `fieldError.getField() -> fieldError.getDefaultMessage()` para que el frontend muestre exactamente qué input falló.

#### Glosario del tema
- **`ProblemDetail` (RFC 9457):** Formato estándar JSON (`type`, `title`, `status`, `detail`) soportado nativamente por Spring Boot 3+ para reportar errores HTTP.
- **`@RestControllerAdvice`:** Interceptor global de controladores que traduce excepciones en respuestas HTTP uniformes.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `src/main/java/com/aurora/api/web/GlobalExceptionHandler.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `./gradlew compileJava`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora/api/web
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/web/GlobalExceptionHandler.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.web;

import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ProblemDetail handleValidation(MethodArgumentNotValidException ex) {
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(
            HttpStatus.BAD_REQUEST, "Revisa los campos enviados en la solicitud."
        );
        pd.setTitle("Validación fallida");
        Map<String, String> campos = ex.getBindingResult().getFieldErrors().stream()
            .collect(Collectors.toMap(e -> e.getField(), e -> String.valueOf(e.getDefaultMessage()), (a, b) -> a));
        pd.setProperty("campos", campos);
        return pd;
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ProblemDetail handleNotFoundOrBadArg(IllegalArgumentException ex) {
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, ex.getMessage());
        pd.setTitle("Regla de negocio");
        return pd;
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew compileJava
```

Si ahora repites el `curl` con `sku: ""` y `precioCentavos: -10`, recibirás un JSON estándar con `title`, `status: 400` y el mapa `campos` indicando exactamente qué falló.

> **Salida esperada:**
> ```text
> {"title":"Validación fallida","status":400,"detail":"Revisa los campos...","campos":{"sku":"...","precioCentavos":"..."}}
> ```

> **Trampa común:** Devolver `ex.getMessage()` en un `@ExceptionHandler(Exception.class)` genérico para errores `500`: puede exponer nombres de tablas SQL o rutas internas al atacante.

> **Si algo falla:**
> - **El handler no captura una excepción:** Verifica que la clase esté anotada con `@RestControllerAdvice` dentro de `com.aurora.api`.

> **Dudas frecuentes:**
> - *¿Puedo activar ProblemDetail automáticamente para errores internos de Spring MVC?* Sí, añade `spring.mvc.problemdetails.enabled: true` en `application.yml`.

#### Ejercicio verificable 3
¿Qué estándar RFC implementa la clase `ProblemDetail` de Spring Boot 3+ para estructurar respuestas de error HTTP?

**Respuesta esperada:** RFC 9457 (antes RFC 7807)

</details>

> **Hacia dónde vamos:** Ya tienes listo *API REST CRUD de productos (/api/productos) validada con @Valid y manejo global de errores ProblemDetail* dentro de `~/labs/spring-boot/aurora-api`. En el [Módulo 3: JDBC, Flyway y transacciones](/curso/spring-boot/3) continuaremos sobre estos mismos archivos para avanzar a **Persistencia SQL con JdbcClient, Flyway y @Transactional**.
