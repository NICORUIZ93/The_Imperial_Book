# Módulo 18: Proyecto integrador final: aurora-api lista para producción

> **De dónde venimos:** En el [Módulo 17: Modulith y despliegue](/curso/spring-boot/17) dejaste listo en `~/labs/spring-boot/aurora-api`: *Monolito modular verificado con ApplicationModules.verify() y Dockerfile multi-stage por capas*. Seguimos trabajando dentro de **la misma carpeta `~/labs/spring-boot/aurora-api`** de **Tienda Aurora API (aurora-api)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Proyecto integrador final: aurora-api lista para producción**.

## Aprende construyendo

### Tema 1: Integración de dominio, API REST validada y persistencia Flyway · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- conectar los paquetes `catalogo`, `pedidos` y `security` de `aurora-api` con fronteras limpias
- verificar la creación de pedidos con descuento atómico de stock, `ProblemDetail` y `201 Created`
- confirmar que `open-in-view: false` y `ddl-auto: validate` están activos

> **Antes de empezar:** Este proyecto integrador sintetiza los Módulos 0–17 en un solo servicio real verificable de extremo a extremo dentro de `~/labs/spring-boot/aurora-api`.

> **Problema real:** Tener piezas sueltas que funcionan por separado suele ocultar fallos de integración real (seguridad bloqueando `/actuator/health`, `open-in-view` ocultando un `LAZY`, o `Flyway` fallando en PostgreSQL).

> **Modelo mental:** El proyecto integrador es la prueba de vuelo completo: todas las capas —HTTP, validación, seguridad, transacción SQL, eventos y métricas— trabajan juntas en una sola orden `./gradlew clean check`.

#### Cómo funciona

```mermaid
flowchart LR
  Http["POST /api/pedidos (JWT + @Valid)"] --> Sec["SecurityFilterChain"]
  Sec --> Ctrl["PedidoController"]
  Ctrl --> Svc["@Transactional PedidoService"]
  Svc --> DB["PostgreSQL + Flyway + Outbox"]
  Svc --> Met["Micrometer + Logs JSON"]
```

1. **Definir `compose.yaml` con PostgreSQL 16:** Un solo `docker compose up -d` levanta la base real en local.
2. **Ejecutar migraciones Flyway `V1` y `V2`:** Tablas `productos`, `pedidos` y `outbox_events` con restricciones SQL.
3. **Comprobar contrato con `curl`:** Crear pedido devuelve `201 Created` + `Location`, y stock insuficiente devuelve `409 Conflict` en `ProblemDetail`.

#### Glosario del tema
- **Prueba de integración completa:** Verificación que ejercita HTTP, serialización, seguridad, transacción y base de datos real sin simulaciones frágiles.
- **Contrato `application/problem+json`:** Formato uniforme RFC 9457 para todo error `4xx`/`5xx` de la API.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `src/main/java/com/aurora/api/pedidos/PedidoIntegradorController.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `./gradlew clean check`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora/api/pedidos
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/pedidos/PedidoIntegradorController.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.pedidos;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.net.URI;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/pedidos")
public class PedidoIntegradorController {
    public record CrearPedidoReq(@NotBlank String sku, @Positive int unidades) {}
    public record PedidoCreadoRes(String pedidoId, String sku, int unidades, String estado) {}

    @PostMapping
    public ResponseEntity<PedidoCreadoRes> crear(@Valid @RequestBody CrearPedidoReq req) {
        String id = "PED-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        PedidoCreadoRes res = new PedidoCreadoRes(id, req.sku().trim().toUpperCase(), req.unidades(), "CONFIRMADO");
        return ResponseEntity.created(URI.create("/api/pedidos/" + id)).body(res);
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew clean check
```

El controlador se mantiene limpio y declarativo: valida en frontera, genera un identificador único y responde `201 Created` con `Location`.

> **Salida esperada:**
> ```text
> BUILD SUCCESSFUL (todas las pruebas unitarias, @WebMvcTest y Testcontainers en verde)
> ```

> **Trampa común:** Dar por terminado el proyecto sin ejecutar `./gradlew clean check` desde un entorno limpio (sin caché previa de BD).

> **Si algo falla:**
> - **El build pasa en local pero falla en CI:** Verifica `toolchain` Java 21, que no hay secretos faltantes en `application-test.yml` y que Testcontainers tiene Docker activo.

> **Dudas frecuentes:**
> - *¿Qué sigue después de terminar `aurora-api`?* El curso de [Microservicios con Spring Boot](/curso/spring-microservices/0), donde dividirás Tienda Aurora en servicios independientes con resiliencia, Gateway y Kubernetes.

#### Ejercicio verificable 1
¿Qué comando de Gradle limpia compilaciones previas, compila y ejecuta toda la suite de verificaciones del proyecto?

**Respuesta esperada:** ./gradlew clean check

</details>

### Tema 2: Checklist de seguridad, observabilidad y resiliencia antes de producción · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- verificar la lista de salida a producción: JWT + BOLA, `ProblemDetail`, probes `/health/liveness` y `/readiness`, y métricas Micrometer
- comprobar el apagado ordenado (`server.shutdown: graceful`) sin cortar peticiones activas
- validar que ningún secreto ni stack trace se filtra en logs o respuestas

> **Antes de empezar:** Antes de desplegar cualquier servicio Spring Boot a producción, pasar un checklist objetivo de 8 puntos previene el 90 % de los incidentes nocturnos.

> **Problema real:** Un servicio funcional se despliega sin `readiness` probe ni timeouts en `RestClient`, y en el primer despliegue rodante pierde el 5 % de las peticiones.

> **Modelo mental:** El checklist de producción es la lista del piloto antes de despegar: sin `graceful shutdown`, `readiness`, `timeouts`, `deny-by-default` y `Testcontainers` en verde, no se despega.

#### Cómo funciona

```mermaid
flowchart LR
  C1["1. Security deny-by-default + BOLA"] --> C2["2. Flyway + open-in-view:false"]
  C2 --> C3["3. Timeouts RestClient + Graceful shutdown"]
  C3 --> C4["4. Probes Actuator + Micrometer + Docker non-root"]
```

1. **Comprobar seguridad:** `GET /api/pedidos` sin token -> `401`; token de otro usuario -> `403`/`404`; `/api/health` -> `200`.
2. **Comprobar observabilidad:** `/actuator/health/readiness` responde `UP` y `/actuator/metrics` reporta `aurora.pedidos.total`.
3. **Comprobar imagen Docker:** Ejecutar `docker run --rm --read-only ...` verificando `id` distinto de `root` (`uid=10001`).

#### Glosario del tema
- **Production Readiness Checklist:** Lista verificable de requisitos operativos, de seguridad y resiliencia exigidos antes de publicar un servicio en producción.
- **Graceful shutdown:** Apagado ordenado que deja de aceptar tráfico nuevo y espera a finalizar peticiones en curso antes de cerrar la JVM.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `verificar-produccion.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `curl -sf http://localhost:8080/api/health && curl -sf http://localhost:8080/actuator/health/readiness`.

Asegúrate de estar dentro de `~/labs/spring-boot/aurora-api` y Ejecuta esta verificación rápida sobre `aurora-api` levantado localmente en `:8080`:

```bash
curl -sf http://localhost:8080/api/health && echo ""
curl -sf http://localhost:8080/actuator/health/readiness && echo ""
curl -sf http://localhost:8080/actuator/health/liveness && echo ""
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
curl -sf http://localhost:8080/api/health && curl -sf http://localhost:8080/actuator/health/readiness
```

El flag `-sf` de `curl` falla con código de salida distinto de `0` si el servidor devuelve cualquier `4xx` o `5xx`, ideal para scripts de humo en CI/CD.

> **Salida esperada:**
> ```text
> {"servicio":"aurora-api","estado":"OK",...}
> {"status":"UP"}
> {"status":"UP"}
> ```

> **Trampa común:** Confiar únicamente en que el proceso arrancó (`ps aux`) sin verificar `readiness` ni probar un flujo real con `curl`.

> **Si algo falla:**
> - **`/actuator/health/readiness` devuelve 404:** Activa `management.endpoint.health.probes.enabled: true` en `application.yml`.

> **Dudas frecuentes:**
> - *¿Debo añadir OpenAPI/Swagger?* Sí: añadir `org.springdoc:springdoc-openapi-starter-webmvc-ui` genera documentación interactiva automática de tus endpoints y DTOs.

#### Ejercicio verificable 2
¿Qué combinación de flags en `curl` hace que el comando falle con código distinto de cero ante respuestas HTTP 4xx o 5xx?

**Respuesta esperada:** -f (o -sf para salida silenciosa con fallo estricto)

</details>

### Tema 3: Evaluación final y transición natural a Microservicios con Spring Boot · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- resumir las decisiones arquitectónicas de `aurora-api` en un `README.md` y ADR corto
- identificar qué señales justifican evolucionar de monolito modular a microservicios (equipos independientes, escalado asimétrico, ciclos de despliegue distintos)
- preparar el salto ordenado al curso de Microservicios Spring Boot

> **Antes de empezar:** Dominar Spring Boot te da el 80 % de las herramientas necesarias para sistemas distribuidos; el 20 % restante son los retos de red, consistencia eventual y operación multi-servicio.

> **Problema real:** Muchos equipos dividen en 10 microservicios antes de dominar transacciones, Testing, Security y observabilidad en un solo servicio Spring Boot, multiplicando sus fallos por diez.

> **Modelo mental:** Un microservicio bien hecho es una aplicación Spring Boot pequeña y enfocada: ahora que dominas cómo construir una sola API sólida, estás listo para coordinar varias sin caos.

#### Cómo funciona

```mermaid
flowchart LR
  Mono["aurora-api (Monolito modular Spring Boot sólido)"] -->|"Solo cuando escala equipo/carga"| MS["aurora-ms: catalogo + pedidos + pagos + gateway"]
```

1. **Documentar en `README.md`:** Comandos de arranque (`docker compose up -d`, `./gradlew clean check`, `./gradlew bootRun`) y arquitectura.
2. **Evaluar si realmente necesitas dividir:** Si un solo equipo mantiene todo y escala bien vertical/horizontalmente, quédate en monolito modular.
3. **Dar el paso a Microservicios cuando aplica:** Continúa en [Microservicios con Spring Boot](/curso/spring-microservices/0) para diseñar `aurora-ms` con resiliencia y trazas distribuidas.

#### Glosario del tema
- **ADR (Architecture Decision Record):** Documento breve que registra el contexto, la decisión técnica tomada y sus compromisos (*trade-offs*).
- **Escalado asimétrico:** Necesidad de escalar un componente específico (ej. catálogo con 100x lecturas) independientemente de otro (ej. pagos).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `README.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `./gradlew clean check`.

Asegúrate de estar dentro de `~/labs/spring-boot/aurora-api` y Estructura mínima recomendada para `README.md` en `~/labs/spring-boot/aurora-api`:

```markdown
# Tienda Aurora API (aurora-api)

## Requisitos
- JDK 21+ y Docker

## Verificación rápida
```bash
./gradlew clean check
docker build -t aurora-api:1.0 .
```
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew clean check
```

Un `README.md` reproducible con exactamente 2 comandos demuestra madurez de ingeniería frente a cualquier revisor técnico.

> **Salida esperada:**
> ```text
> BUILD SUCCESSFUL
> ```

> **Trampa común:** Dejar el repositorio sin instrucciones de arranque ni variables de entorno documentadas (`.env.example`).

> **Si algo falla:**
> - **Un tercero no logra levantar el proyecto:** Prueba clonarlo en una carpeta temporal nueva y seguir únicamente tus propios pasos del `README.md`.

> **Dudas frecuentes:**
> - *¿Qué sigue ahora?* Puedes continuar con [Microservicios con Spring Boot](/curso/spring-microservices/0) o profundizar en [Docker](/curso/docker/0) y [Kubernetes](/curso/kubernetes/0).

#### Ejercicio verificable 3
¿Qué documento corto registra el contexto, la decisión arquitectónica y sus compromisos (*trade-offs*) dentro del repositorio?

**Respuesta esperada:** ADR (Architecture Decision Record)

</details>

> **Hacia dónde vamos:** Completaste el recorrido de cero a master de **Tienda Aurora API (aurora-api)** dentro de `~/labs/spring-boot/aurora-api` con *API completa aurora-api verificada con ./gradlew check, pruebas Testcontainers, health probes y Dockerfile sin root* verificado y listo para portafolio o producción.
