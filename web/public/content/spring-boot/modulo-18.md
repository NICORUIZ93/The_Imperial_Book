# Módulo 18: Proyecto integrador final: aurora-api lista para producción

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Proyecto integrador final: aurora-api lista para producción**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Integración de dominio, API REST validada y persistencia Flyway**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Proyecto integrador final: aurora-api lista para producción**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Spring Boot construye un **Contenedor de Inversión de Control (IoC)** que instancia y conecta tus *beans* mediante inyección de dependencias, envueltos por proxies dinámicos (AOP) para manejar transacciones (`@Transactional`), seguridad y persistencia JPA. Entender el ciclo de vida del bean, la frontera transaccional y la separación Controlador → Servicio → Repositorio evita fugas y acoplamiento. En este módulo aplicas exactamente ese principio al trabajar con **Proyecto integrador final: aurora-api lista para producción**.

**Ficha conceptual (las 5 preguntas clave para Proyecto integrador final: aurora-api lista para producción):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Proyecto integrador final: aurora-api lista para producción** dentro de `spring-boot`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Proyecto integrador final: aurora-api lista para producción** en proyectos de spring boot. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `spring-boot`. |
| **Por qué se aplica aquí** | Porque dominar **Proyecto integrador final: aurora-api lista para producción** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Proyecto integrador final: aurora-api lista para producción**. |


### Tema 1: Integración de dominio, API REST validada y persistencia Flyway · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- conectar los paquetes `catalogo`, `pedidos` y `security` de `aurora-api` con fronteras limpias
- verificar la creación de pedidos con descuento atómico de stock, `ProblemDetail` y `201 Created`
- confirmar que `open-in-view: false` y `ddl-auto: validate` están activos

**Problema real:** Tener piezas sueltas que funcionan por separado suele ocultar fallos de integración real (seguridad bloqueando `/actuator/health`, `open-in-view` ocultando un `LAZY`, o `Flyway` fallando en PostgreSQL).

**Modelo mental:** El proyecto integrador es la prueba de vuelo completo: todas las capas —HTTP, validación, seguridad, transacción SQL, eventos y métricas— trabajan juntas en una sola orden `./gradlew clean check`.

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

#### Conceptos clave
- **Prueba de integración completa:** Verificación que ejercita HTTP, serialización, seguridad, transacción y base de datos real sin simulaciones frágiles.
- **Contrato `application/problem+json`:** Formato uniforme RFC 9457 para todo error `4xx`/`5xx` de la API.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
BUILD SUCCESSFUL (todas las pruebas unitarias, @WebMvcTest y Testcontainers en verde)
```

> **Trampa común:** Dar por terminado el proyecto sin ejecutar `./gradlew clean check` desde un entorno limpio (sin caché previa de BD).

**Si algo falla:**
- **El build pasa en local pero falla en CI:** Verifica `toolchain` Java 21, que no hay secretos faltantes en `application-test.yml` y que Testcontainers tiene Docker activo.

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

**Problema real:** Un servicio funcional se despliega sin `readiness` probe ni timeouts en `RestClient`, y en el primer despliegue rodante pierde el 5 % de las peticiones.

**Modelo mental:** El checklist de producción es la lista del piloto antes de despegar: sin `graceful shutdown`, `readiness`, `timeouts`, `deny-by-default` y `Testcontainers` en verde, no se despega.

#### Cómo funciona

```mermaid
flowchart LR
  C1["1. Security deny-by-default + BOLA"] --> C2["2. Flyway + open-in-view:false"]
  C2 --> C3["3. Timeouts RestClient + Graceful shutdown"]
  C3 --> C4["4. Probes Actuator + Micrometer + Docker non-root"]
```

1. **Comprobar seguridad:** `GET /api/pedidos` sin token -> `401`; token de otro usuario -> `403`/`404`; `/actuator/health` y `/api/hola` -> `200`.
2. **Comprobar observabilidad:** `/actuator/health/readiness` responde `UP` y `/actuator/metrics` reporta `aurora.pedidos.total`.
3. **Comprobar imagen Docker:** Ejecutar `docker run --rm --read-only ...` verificando `id` distinto de `root` (`uid=10001`).

#### Conceptos clave
- **Production Readiness Checklist:** Lista verificable de requisitos operativos, de seguridad y resiliencia exigidos antes de publicar un servicio en producción.
- **Graceful shutdown:** Apagado ordenado que deja de aceptar tráfico nuevo y espera a finalizar peticiones en curso antes de cerrar la JVM.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/spring-boot/aurora-api` y Ejecuta esta verificación rápida sobre `aurora-api` levantado localmente en `:8080`:

```bash
curl -sf http://localhost:8080/api/hola && echo ""
curl -sf http://localhost:8080/actuator/health/readiness && echo ""
curl -sf http://localhost:8080/actuator/health/liveness && echo ""
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
curl -sf http://localhost:8080/api/hola && curl -sf http://localhost:8080/actuator/health/readiness
```

El flag `-sf` de `curl` falla con código de salida distinto de `0` si el servidor devuelve cualquier `4xx` o `5xx`, ideal para scripts de humo en CI/CD.

**Salida esperada:**
```text
{"tienda":"Tienda Aurora","estado":"abierta"}
{"status":"UP"}
{"status":"UP"}
```

> **Trampa común:** Confiar únicamente en que el proceso arrancó (`ps aux`) sin verificar `readiness` ni probar un flujo real con `curl`.

**Si algo falla:**
- **`/actuator/health/readiness` devuelve 404:** Activa `management.endpoint.health.probes.enabled: true` en `application.yml`.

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

**Problema real:** Muchos equipos dividen en 10 microservicios antes de dominar transacciones, Testing, Security y observabilidad en un solo servicio Spring Boot, multiplicando sus fallos por diez.

**Modelo mental:** Un microservicio bien hecho es una aplicación Spring Boot pequeña y enfocada: ahora que dominas cómo construir una sola API sólida, estás listo para coordinar varias sin caos.

#### Cómo funciona

```mermaid
flowchart LR
  Mono["aurora-api (Monolito modular Spring Boot sólido)"] -->|"Solo cuando escala equipo/carga"| MS["aurora-ms: catalogo + pedidos + pagos + gateway"]
```

1. **Documentar en `README.md`:** Comandos de arranque (`docker compose up -d`, `./gradlew clean check`, `./gradlew bootRun`) y arquitectura.
2. **Evaluar si realmente necesitas dividir:** Si un solo equipo mantiene todo y escala bien vertical/horizontalmente, quédate en monolito modular.
3. **Dar el paso a Microservicios cuando aplica:** Continúa en [Microservicios con Spring Boot](/curso/spring-microservices/0) para diseñar `aurora-ms` con resiliencia y trazas distribuidas.

#### Conceptos clave
- **ADR (Architecture Decision Record):** Documento breve que registra el contexto, la decisión técnica tomada y sus compromisos (*trade-offs*).
- **Escalado asimétrico:** Necesidad de escalar un componente específico (ej. catálogo con 100x lecturas) independientemente de otro (ej. pagos).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

**Trampa común:** Dejar el repositorio sin instrucciones de arranque ni variables de entorno documentadas (`.env.example`).

**Si algo falla:**
- **Un tercero no logra levantar el proyecto:** Prueba clonarlo en una carpeta temporal nueva y seguir únicamente tus propios pasos del `README.md`.

#### Ejercicio verificable 3
¿Qué documento corto registra el contexto, la decisión arquitectónica y sus compromisos (*trade-offs*) dentro del repositorio?

**Respuesta esperada:** ADR (Architecture Decision Record)

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Integración de dominio, API REST validada y persistencia Flyway**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Proyecto integrador final: aurora-api lista para producción** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Una entidad JPA carga una relación `@OneToMany` en un bucle fuera de transacción y falla con `LazyInitializationException` o dispara consultas N+1. ¿Cómo lo resuelves con `JOIN FETCH` o DTO?

#### Procedimiento recomendado antes de programar (Proyecto integrador final: aurora-api lista para producción)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Proyecto integrador final: aurora-api lista para producción** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Proyecto integrador final: aurora-api lista para producción** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Una API REST robusta valida esquemas de entrada en el borde (DTOs), separa controladores HTTP de la lógica de dominio/servicios, mapea errores a códigos HTTP semánticos (`400`, `404`, `409`, `500`) y evita filtrar detalles internos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Envía peticiones de prueba (válida e inválida) verificando código de estado HTTP, *payload* JSON y cabeceras.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Proyecto integrador final: aurora-api lista para producción** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Proyecto integrador final: aurora-api lista para producción** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Una API REST robusta valida esquemas de entrada en el borde (DTOs), separa controladores HTTP de la lógica de dominio/servicios, mapea errores a códigos HTTP semánticos (`400`, `404`, `409`, `500`) y evita filtrar detalles internos.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Envía peticiones de prueba (válida e inválida) verificando código de estado HTTP, *payload* JSON y cabeceras.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Proyecto integrador final: aurora-api lista para producción** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Proyecto integrador final: aurora-api lista para producción** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 17](/curso/spring-boot/17) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Completaste todos los módulos de **spring-boot**.
