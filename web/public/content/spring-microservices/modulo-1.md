# Módulo 1: Contratos HTTP, DTOs y base de datos propia en pedidos-service

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Contratos HTTP, DTOs y base de datos propia en pedidos-service**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Crear pedidos-service (:8082) con esquema PostgreSQL exclusivo y Flyway**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Contratos HTTP, DTOs y base de datos propia en pedidos-service**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Pasar de un monolito a microservicios intercambia llamadas en memoria por **llamadas de red no confiables** con latencia variable y fallos parciales. Por ello cada servicio debe ser dueño exclusivo de sus datos, protegerse con *timeouts*, *circuit breakers* y consistencia eventual (Sagas/Outbox) en lugar de transacciones distribuidas bloqueantes. En este módulo aplicas exactamente ese principio al trabajar con **Contratos HTTP, DTOs y base de datos propia en pedidos-service**.

**Ficha conceptual (las 5 preguntas clave para Contratos HTTP, DTOs y base de datos propia en pedidos-service):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Contratos HTTP, DTOs y base de datos propia en pedidos-service** dentro de `spring-microservices`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Contratos HTTP, DTOs y base de datos propia en pedidos-service** en proyectos de spring microservices. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `spring-microservices`. |
| **Por qué se aplica aquí** | Porque dominar **Contratos HTTP, DTOs y base de datos propia en pedidos-service** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Contratos HTTP, DTOs y base de datos propia en pedidos-service**. |


### Tema 1: Crear pedidos-service (:8082) con esquema PostgreSQL exclusivo y Flyway · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- levantar una base PostgreSQL aislada para `pedidos-service` (`aurora_pedidos`) separada de `catalogo-service`
- aplicar migraciones inmutables con Flyway (`V1__pedidos.sql`) y `ddl-auto: validate`
- evitar fugas de entidades JPA separando `PedidoEntity` de `CrearPedidoReq` y `PedidoRes`

**Problema real:** Dos microservicios apuntan al mismo usuario y esquema PostgreSQL; una migración Flyway del servicio A borra una columna usada por el servicio B.

**Modelo mental:** En `aurora-ms`, `pedidos-service` tiene su propia caja fuerte (`aurora_pedidos`) con su propia llave (`pedidos_user`): nadie más conoce su estructura interna de tablas.

#### Cómo funciona

```mermaid
flowchart LR
  Ped["pedidos-service :8082"] --> Fly["Flyway V1__pedidos.sql"]
  Fly --> DB["PostgreSQL DB: aurora_pedidos (exclusiva)"]
```

1. **Definir `V1__pedidos.sql`:** Crea la tabla `pedidos` con `id UUID PK`, `sku`, `unidades`, `precio_unitario_centavos`, `estado` y `creado_en`.
2. **Usar `open-in-view: false` y `ddl-auto: validate`:** Protege conexiones HikariCP y evita modificaciones implícitas de esquema.
3. **Separar DTO de borde y entidad:** Permite refactorizar columnas SQL sin romper a los clientes JSON.

#### Conceptos clave
- **Esquema exclusivo:** Base de datos o esquema con credenciales propias asignado únicamente a un microservicio.
- **DTO de frontera:** Registro inmutable (`record`) que define exactamente el payload HTTP de entrada o salida.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p pedidos-service/src/main/resources/db/migration
```

**Paso 2 — Escribe `pedidos-service/src/main/resources/db/migration/V1__pedidos.sql`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```sql
CREATE TABLE pedidos (
    id UUID PRIMARY KEY,
    sku VARCHAR(32) NOT NULL,
    unidades INT NOT NULL CHECK (unidades > 0),
    precio_unitario_centavos BIGINT NOT NULL CHECK (precio_unitario_centavos > 0),
    estado VARCHAR(24) NOT NULL,
    creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_pedidos_estado_fecha ON pedidos (estado, creado_en DESC);
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
docker run -d --name aurora-pedidos-db -e POSTGRES_DB=aurora_pedidos -e POSTGRES_USER=pedidos -e POSTGRES_PASSWORD=pedidos -p 5433:5432 postgres:16-alpine
```

Usamos `UUID` como clave primaria (seguro en sistemas distribuidos y sin exponer secuencias predecibles) e indexamos `(estado, creado_en DESC)` para consultas paginadas.

**Salida esperada:**
```text
Contenedor PostgreSQL aurora-pedidos-db corriendo en puerto 5433
```

> **Trampa común:** Usar `BIGSERIAL` autoincremental como ID público en URLs (`/pedidos/1`, `/pedidos/2`): revela el volumen de ventas y facilita ataques de enumeración.

**Si algo falla:**
- **`port 5433 already in use`:** Cambia el puerto del host o reutiliza tu instancia Docker existente.

#### Ejercicio verificable 1
¿Por qué usar `UUID` en vez de enteros secuenciales `1, 2, 3` suele preferirse para IDs públicos de microservicios?

**Respuesta esperada:** Porque evita colisiones en sistemas distribuidos y no expone el volumen de registros ni facilita enumeración

</details>

### Tema 2: Validación estricta en frontera e idempotencia HTTP con Idempotency-Key · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- validar el payload entrante con `@Valid`, `@NotBlank` y `@Positive` antes de tocar BD
- aceptar la cabecera `Idempotency-Key` en `POST /api/v1/pedidos` para absorber reintentos de red sin duplicar órdenes
- devolver la respuesta original si el cliente reenvía la misma `Idempotency-Key`

**Problema real:** Un usuario en 4G pulsa «Comprar», la red se corta justo al regresar el `201 Created`, la app reintenta y crea 2 pedidos idénticos.

**Modelo mental:** La cabecera `Idempotency-Key` (un UUID generado por el cliente) funciona como número de folio único de la orden: si llega dos veces el mismo folio, devuelves el pedido ya creado en vez de crear otro.

#### Cómo funciona

```mermaid
flowchart LR
  Req["POST /api/v1/pedidos + Idempotency-Key: k1"] --> Check{"¿k1 ya existe en BD?"}
  Check -->|"No"| Create["INSERT pedido + k1 -> 201 Created"]
  Check -->|"Sí"| Replay["Retorna pedido previo -> 200 OK (cero duplicados)"]
```

1. **Leer `@RequestHeader("Idempotency-Key")`:** Exige o acepta un UUID por operación de creación.
2. **Imponer restricción `UNIQUE` en BD sobre `idempotency_key`:** Protege incluso si dos reintentos llegan en el mismo milisegundo.
3. **Devolver el recurso ya creado:** Garantiza reintentos 100 % seguros desde móviles y gateways.

#### Conceptos clave
- **`Idempotency-Key`:** Cabecera HTTP con identificador único generado por el cliente para evitar duplicar mutaciones `POST` ante reintentos de red.
- **Reintento seguro:** Repetición automática de una petición tras un timeout sin generar efectos secundarios duplicados.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p pedidos-service/src/main/java/com/aurora/pedidos
```

**Paso 2 — Escribe `pedidos-service/src/main/java/com/aurora/pedidos/PedidoController.java`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```java
package com.aurora.pedidos;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.net.URI;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/pedidos")
public class PedidoController {
    public record CrearPedidoReq(@NotBlank String sku, @Positive int unidades, @Positive long precioUnitarioCentavos) {}
    public record PedidoRes(UUID id, String sku, int unidades, long totalCentavos, String estado) {}

    private final Map<String, PedidoRes> porClaveIdempotente = new ConcurrentHashMap<>();

    @PostMapping
    public ResponseEntity<PedidoRes> crear(
            @RequestHeader(value = "Idempotency-Key", required = false) String idemKey,
            @Valid @RequestBody CrearPedidoReq req) {
        if (idemKey != null && porClaveIdempotente.containsKey(idemKey)) {
            return ResponseEntity.ok(porClaveIdempotente.get(idemKey));
        }
        PedidoRes creado = new PedidoRes(
            UUID.randomUUID(), req.sku().trim().toUpperCase(), req.unidades(),
            req.unidades() * req.precioUnitarioCentavos(), "CREADO"
        );
        if (idemKey != null) porClaveIdempotente.putIfAbsent(idemKey, creado);
        return ResponseEntity.created(URI.create("/api/v1/pedidos/" + creado.id())).body(creado);
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
curl -i -X POST http://localhost:8082/api/v1/pedidos -H "Content-Type: application/json" -H "Idempotency-Key: k-101" -d '{"sku":"CAF-001","unidades":2,"precioUnitarioCentavos":1490}'
```

Enviar la misma petición dos veces con `Idempotency-Key: k-101` devuelve exactamente el mismo `UUID` sin crear un segundo pedido. En producción el mapa vive en la tabla PostgreSQL con índice `UNIQUE`.

**Salida esperada:**
```text
Primera llamada: 201 Created {id: ..., totalCentavos: 2980}
Segunda llamada con misma k-101: 200 OK con el mismo id
```

> **Trampa común:** Guardar claves de idempotencia únicamente en memoria de la JVM cuando corres 3 réplicas detrás de un balanceador: el segundo intento caerá en otra réplica y duplicará el pedido.

**Si algo falla:**
- **Dos intentos simultáneos con la misma clave:** Usa `UNIQUE (idempotency_key)` en PostgreSQL para que la base de datos arbitre atómicamente.

#### Ejercicio verificable 2
¿Por qué la tabla de `Idempotency-Key` debe vivir en una base compartida (PostgreSQL/Redis) con restricción `UNIQUE` en microservicios multi-réplica?

**Respuesta esperada:** Porque el reintento puede llegar a otra instancia réplica diferente o al mismo milisegundo que la primera petición

</details>

### Tema 3: Errores uniformes entre microservicios con ProblemDetail RFC 9457 · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- unificar el formato de error (`type`, `title`, `status`, `detail`, `service`) en todos los servicios de `aurora-ms`
- incluir `traceId` en `ProblemDetail` para rastrear fallos entre `gateway`, `pedidos` y `catalogo`
- mapear errores de negocio (`404`, `409 Conflict`, `422`) con semántica consistente

**Problema real:** `pedidos-service` devuelve `{"msg":"error"}` y `pagos-service` devuelve `{"code":500,"err":"fail"}`; soporte no puede correlacionar qué servicio falló ni con qué `traceId`.

**Modelo mental:** `ProblemDetail` RFC 9457 es el parte médico estandarizado de toda la flota: sin importar qué microservicio falló, siempre informa `status`, `title`, `detail` y `service`.

#### Cómo funciona

```mermaid
flowchart LR
  Cat["catalogo-service"] --> PD["ProblemDetail RFC 9457 (status, title, detail, service)"]
  Ped["pedidos-service"] --> PD
  Pag["pagos-service"] --> PD
```

1. **Activar `spring.mvc.problemdetails.enabled: true`:** Spring Boot estandariza errores del framework automáticamente.
2. **Adjuntar propiedad `service`:** `pd.setProperty("service", "pedidos-service")` identifica de inmediato el origen del fallo.
3. **Usar códigos HTTP exactos:** `400` sintaxis/validación, `404` recurso ausente, `409` conflicto de estado/stock, `503` dependencia no disponible.

#### Conceptos clave
- **`409 Conflict`:** Código HTTP ideal cuando una operación choca con el estado actual del recurso (ej. stock insuficiente o pedido ya cancelado).
- **Contrato de error uniforme:** Convención compartida (RFC 9457) que todos los microservicios cumplen al reportar fallos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p pedidos-service/src/main/java/com/aurora/pedidos
```

**Paso 2 — Escribe `pedidos-service/src/main/java/com/aurora/pedidos/PedidosExceptionHandler.java`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```java
package com.aurora.pedidos;

import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class PedidosExceptionHandler {
    @ExceptionHandler(IllegalStateException.class)
    public ProblemDetail handleConflict(IllegalStateException ex) {
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, ex.getMessage());
        pd.setTitle("Conflicto de estado en pedido");
        pd.setProperty("service", "pedidos-service");
        return pd;
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
./gradlew compileJava
```

Cualquier conflicto de negocio retorna `409 Conflict` con `service: "pedidos-service"`, facilitando el diagnóstico inmediato desde el cliente o Gateway.

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

**Trampa común:** Devolver `500 Internal Server Error` para errores de validación o falta de stock: dispara alertas falsas de disponibilidad en observabilidad.

**Si algo falla:**
- **El Gateway sobrescribe el `ProblemDetail`:** Configura el Gateway para propagar los cuerpos `application/problem+json` de respuestas `4xx` aguas abajo.

#### Ejercicio verificable 3
¿Qué código HTTP es el más adecuado cuando `POST /api/v1/pedidos` tiene formato válido pero choca por falta de stock disponible?

**Respuesta esperada:** 409 Conflict

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Crear pedidos-service (:8082) con esquema PostgreSQL exclusivo y Flyway**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Contratos HTTP, DTOs y base de datos propia en pedidos-service** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Dos microservicios comparten las mismas tablas en una sola base de datos acoplando despliegues y esquemas.

#### Procedimiento recomendado antes de programar (Contratos HTTP, DTOs y base de datos propia en pedidos-service)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Contratos HTTP, DTOs y base de datos propia en pedidos-service** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Contratos HTTP, DTOs y base de datos propia en pedidos-service** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Contratos HTTP, DTOs y base de datos propia en pedidos-service** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Contratos HTTP, DTOs y base de datos propia en pedidos-service** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Contratos HTTP, DTOs y base de datos propia en pedidos-service** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Contratos HTTP, DTOs y base de datos propia en pedidos-service** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 0](/curso/spring-microservices/0) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 2](/curso/spring-microservices/2).
