# Módulo 2: Spring Web MVC desde cero: rutas, DTOs, validación y errores RFC 9457

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Spring Web MVC desde cero: rutas, DTOs, validación y errores RFC 9457**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Controladores REST completos: @GetMapping, @PostMapping, @PathVariable y ResponseEntity**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Spring Web MVC desde cero: rutas, DTOs, validación y errores RFC 9457**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Spring Boot construye un **Contenedor de Inversión de Control (IoC)** que instancia y conecta tus *beans* mediante inyección de dependencias, envueltos por proxies dinámicos (AOP) para manejar transacciones (`@Transactional`), seguridad y persistencia JPA. Entender el ciclo de vida del bean, la frontera transaccional y la separación Controlador → Servicio → Repositorio evita fugas y acoplamiento. En este módulo aplicas exactamente ese principio al trabajar con **Spring Web MVC desde cero: rutas, DTOs, validación y errores RFC 9457**.

**Ficha conceptual (las 5 preguntas clave para Spring Web MVC desde cero: rutas, DTOs, validación y errores RFC 9457):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Spring Web MVC desde cero: rutas, DTOs, validación y errores RFC 9457** dentro de `spring-boot`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Spring Web MVC desde cero: rutas, DTOs, validación y errores RFC 9457** en proyectos de spring boot. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `spring-boot`. |
| **Por qué se aplica aquí** | Porque dominar **Spring Web MVC desde cero: rutas, DTOs, validación y errores RFC 9457** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Spring Web MVC desde cero: rutas, DTOs, validación y errores RFC 9457**. |


### Tema 1: Controladores REST completos: @GetMapping, @PostMapping, @PathVariable y ResponseEntity · Básico · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- mapear operaciones HTTP semánticas (`GET`, `POST`, `DELETE`) con códigos de estado exactos (`200`, `201 Created`, `204`)
- extraer parámetros de ruta (`@PathVariable`), consulta (`@RequestParam`) y cuerpo JSON (`@RequestBody`)
- incluir cabecera `Location` al crear recursos nuevos con `ResponseEntity.created(uri)`

**Problema real:** Una API devuelve siempre `200 OK` incluso cuando falla una validación o crea un recurso, obligando a cada cliente móvil y web a adivinar leyendo cadenas de texto.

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

#### Conceptos clave
- **`ResponseEntity<T>`:** Contenedor de Spring MVC que permite controlar código HTTP, cabeceras (`Location`) y cuerpo de respuesta.
- **`@PathVariable`:** Anotación que vincula un segmento dinámico de la URL (`/api/productos/{sku}`) a un parámetro Java.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
HTTP/1.1 201
Location: /api/productos/CAF-001
{"sku":"CAF-001","nombre":"Café Aurora","precioCentavos":1490}
```

> **Trampa común:** Olvidar `@RequestBody` en el parámetro del `POST`: Spring intenta leer los campos desde query params y recibe todo en `null`.

**Si algo falla:**
- **`415 Unsupported Media Type`:** Añade `-H "Content-Type: application/json"` en tu petición `curl`.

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

**Problema real:** Un cliente envía `{"sku":"", "precioCentavos":-500}` saltándose el formulario del navegador y corrompe tu base de datos.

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

#### Conceptos clave
- **Bean Validation (Jakarta Validation):** Estándar de anotaciones (`@NotBlank`, `@Positive`, `@Min`, `@Email`) que valida objetos automáticamente en la frontera HTTP.
- **Mass Assignment:** Vulnerabilidad donde el cliente envía campos extra que se enlazan directamente a una entidad interna del servidor.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
HTTP/1.1 400 Bad Request (rechazado antes de tocar store)
```

> **Trampa común:** Usar `@NotNull` en un `String` esperando rechazar cadenas vacías `"   "`: `@NotNull` acepta `""` y espacios; para texto obligatorio usa siempre `@NotBlank`.

**Si algo falla:**
- **`@Valid` no valida nada:** Confirma que `spring-boot-starter-validation` está en `build.gradle.kts` y que importaste `jakarta.validation.Valid`.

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

**Problema real:** Un endpoint devuelve `{"error":"mal"}`, otro devuelve texto plano y otro filtra el stack trace de SQL al navegador.

#### Cómo funciona

```mermaid
flowchart LR
  Ex["MethodArgumentNotValidException / Excepción dominio"] --> Adv["@RestControllerAdvice"]
  Adv --> PD["ProblemDetail RFC 9457 (status, title, detail, fields)"]
```

1. **Crear clase `@RestControllerAdvice`:** Intercepta excepciones de todos los controladores automáticamente.
2. **Construir `ProblemDetail.forStatusAndDetail(...)`:** Cumple el estándar `application/problem+json` (RFC 9457).
3. **Adjuntar mapa de campos inválidos:** Extrae `fieldError.getField() -> fieldError.getDefaultMessage()` para que el frontend muestre exactamente qué input falló.

#### Conceptos clave
- **`ProblemDetail` (RFC 9457):** Formato estándar JSON (`type`, `title`, `status`, `detail`) soportado nativamente por Spring Boot 3+ para reportar errores HTTP.
- **`@RestControllerAdvice`:** Interceptor global de controladores que traduce excepciones en respuestas HTTP uniformes.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
{"title":"Validación fallida","status":400,"detail":"Revisa los campos...","campos":{"sku":"...","precioCentavos":"..."}}
```

**Trampa común:** Devolver `ex.getMessage()` en un `@ExceptionHandler(Exception.class)` genérico para errores `500`: puede exponer nombres de tablas SQL o rutas internas al atacante.

**Si algo falla:**
- **El handler no captura una excepción:** Verifica que la clase esté anotada con `@RestControllerAdvice` dentro de `com.aurora.api`.

#### Ejercicio verificable 3
¿Qué estándar RFC implementa la clase `ProblemDetail` de Spring Boot 3+ para estructurar respuestas de error HTTP?

**Respuesta esperada:** RFC 9457 (antes RFC 7807)

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Controladores REST completos: @GetMapping, @PostMapping, @PathVariable y ResponseEntity**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Spring Web MVC desde cero: rutas, DTOs, validación y errores RFC 9457** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un `@RestController` recibe un DTO sin `@Valid` y guarda registros con campos vacíos en base de datos. ¿Qué anotación activa la validación automática?

#### Procedimiento recomendado antes de programar (Spring Web MVC desde cero: rutas, DTOs, validación y errores RFC 9457)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Spring Web MVC desde cero: rutas, DTOs, validación y errores RFC 9457** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Spring Web MVC desde cero: rutas, DTOs, validación y errores RFC 9457** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Una API REST robusta valida esquemas de entrada en el borde (DTOs), separa controladores HTTP de la lógica de dominio/servicios, mapea errores a códigos HTTP semánticos (`400`, `404`, `409`, `500`) y evita filtrar detalles internos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Envía peticiones de prueba (válida e inválida) verificando código de estado HTTP, *payload* JSON y cabeceras.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Spring Web MVC desde cero: rutas, DTOs, validación y errores RFC 9457** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Spring Web MVC desde cero: rutas, DTOs, validación y errores RFC 9457** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Una API REST robusta valida esquemas de entrada en el borde (DTOs), separa controladores HTTP de la lógica de dominio/servicios, mapea errores a códigos HTTP semánticos (`400`, `404`, `409`, `500`) y evita filtrar detalles internos.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Envía peticiones de prueba (válida e inválida) verificando código de estado HTTP, *payload* JSON y cabeceras.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Spring Web MVC desde cero: rutas, DTOs, validación y errores RFC 9457** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Spring Web MVC desde cero: rutas, DTOs, validación y errores RFC 9457** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 1](/curso/spring-boot/1) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 3](/curso/spring-boot/3).
