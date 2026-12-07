# Módulo 2: Testing de microservicios: MockMvc, Testcontainers y Pact

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Testing de microservicios: MockMvc, Testcontainers y Pact**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Por qué los entornos E2E compartidos fallan y cómo diseñar la pirámide distribuida**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Testing de microservicios: MockMvc, Testcontainers y Pact**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Pasar de un monolito a microservicios intercambia llamadas en memoria por **llamadas de red no confiables** con latencia variable y fallos parciales. Por ello cada servicio debe ser dueño exclusivo de sus datos, protegerse con *timeouts*, *circuit breakers* y consistencia eventual (Sagas/Outbox) en lugar de transacciones distribuidas bloqueantes. En este módulo aplicas exactamente ese principio al trabajar con **Testing de microservicios: MockMvc, Testcontainers y Pact**.

**Ficha conceptual (las 5 preguntas clave para Testing de microservicios: MockMvc, Testcontainers y Pact):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Testing de microservicios: MockMvc, Testcontainers y Pact** dentro de `spring-microservices`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Testing de microservicios: MockMvc, Testcontainers y Pact** en proyectos de spring microservices. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `spring-microservices`. |
| **Por qué se aplica aquí** | Porque dominar **Testing de microservicios: MockMvc, Testcontainers y Pact** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Testing de microservicios: MockMvc, Testcontainers y Pact**. |


### Tema 1: Por qué los entornos E2E compartidos fallan y cómo diseñar la pirámide distribuida · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender por qué levantar 10 microservicios juntos para cada PR vuelve lenta e inestable la entrega
- combinar unitarios + `@WebMvcTest` + Testcontainers local + Contract Testing para desplegar servicios independientemente
- aislar llamadas HTTP hacia `catalogo-service` con WireMock en pruebas de integración

**Problema real:** El entorno compartido `QA` está roto 3 días porque `pagos-service` subió un cambio con bug, bloqueando los despliegues de todos los demás equipos.

**Modelo mental:** Cada microservicio debe poder demostrarse sano **en solitario**: pruebas su BD real con Testcontainers, simulas servicios vecinos con WireMock y validas que nadie rompió el contrato con Contract Testing.

#### Cómo funciona

```mermaid
flowchart LR
  Ped["pedidos-service en CI"] --> TC["Testcontainers PostgreSQL real"]
  Ped --> WM["WireMock simula catalogo-service :8081"]
  Ped --> Pact["Contrato Pact verificado por catalogo-service"]
```

1. **Probar límites reales del servicio:** BD propia -> Testcontainers; vecinos HTTP -> WireMock/stubs de contrato.
2. **Simular fallos de red en WireMock:** Prueba qué hace `pedidos-service` cuando `catalogo-service` responde `503` o tarda 5 segundos.
3. **Reservar E2E completos solo para humo:** Un puñado de pruebas smoke sobre staging en vez de cientos de E2E frágiles.

#### Conceptos clave
- **WireMock:** Servidor HTTP simulado programable para probar respuestas exitosas, errores `5xx` y latencias de servicios vecinos en CI.
- **Despliegue independiente:** Capacidad de liberar un microservicio validado sin coordinar despliegues sincronizados con otros equipos.

```anatomy
outbox-transaccional
```

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p pedidos-service/src/test/java/com/aurora/pedidos
```

**Paso 2 — Escribe `pedidos-service/src/test/java/com/aurora/pedidos/PedidoContratoHttpTest.java`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```java
package com.aurora.pedidos;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(PedidoController.class)
class PedidoContratoHttpTest {
    @Autowired MockMvc mvc;

    @Test
    void mismaIdempotencyKeyNoDuplicaPedido() throws Exception {
        String body = "{\"sku\":\"CAF-001\",\"unidades\":2,\"precioUnitarioCentavos\":1490}";
        mvc.perform(post("/api/v1/pedidos").header("Idempotency-Key", "k-test-1")
                .contentType(MediaType.APPLICATION_JSON).content(body))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.totalCentavos").value(2980));

        mvc.perform(post("/api/v1/pedidos").header("Idempotency-Key", "k-test-1")
                .contentType(MediaType.APPLICATION_JSON).content(body))
            .andExpect(status().isOk());
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
./gradlew test --tests com.aurora.pedidos.PedidoContratoHttpTest
```

El test demuestra en milisegundos que el segundo envío con `Idempotency-Key: k-test-1` devuelve `200 OK` (el pedido ya existente) en lugar de crear uno duplicado.

**Salida esperada:**
```text
PedidoContratoHttpTest > mismaIdempotencyKeyNoDuplicaPedido() PASSED
```

> **Trampa común:** Hacer pruebas que solo comprueban respuestas `200 OK` sin ensayar timeouts, `503` ni reintentos duplicados.

**Si algo falla:**
- **Pruebas fallan aleatoriamente por compartir estado en memoria:** Usa claves `Idempotency-Key` únicas por método `@Test`.

#### Ejercicio verificable 1
¿Por qué depender de un entorno compartido con todos los microservicios levantados para correr pruebas de PR frena la agilidad del equipo?

**Respuesta esperada:** Porque introduce lentitud, fallos ajenos de otros servicios y rompe la independencia de despliegue

</details>

### Tema 2: Testcontainers contra PostgreSQL y Kafka reales en CI · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- probar migraciones Flyway `V1__pedidos.sql` e índices contra `postgres:16-alpine` real
- reutilizar contenedores efímeros con `@ServiceConnection` sin escribir URLs hardcodeadas
- asegurar limpieza de estado entre pruebas sin `@DirtiesContext`

**Problema real:** Una consulta con `ON CONFLICT (idempotency_key) DO NOTHING` funciona en PostgreSQL pero falla en H2, obligando a desactivar pruebas reales.

**Modelo mental:** Testcontainers levanta una maqueta 1:1 en Docker de las dependencias propias del servicio (su PostgreSQL o su Kafka) y las recicla al finalizar el test.

#### Cómo funciona

```mermaid
flowchart LR
  CI["./gradlew test"] --> PG["PostgreSQLContainer (postgres:16-alpine)"]
  PG -->|"@ServiceConnection"| App["pedidos-service Test"]
```

1. **Declarar `static PostgreSQLContainer<?>`:** Al ser `static`, arranca una sola vez por clase de pruebas.
2. **Anotar con `@ServiceConnection`:** Spring Boot 3.1+ configura `spring.datasource.*` automáticamente.
3. **Verificar constraints SQL reales:** Prueba que un `unidades = 0` o `idempotency_key` repetido es rechazado por PostgreSQL.

#### Conceptos clave
- **Contenedor efímero:** Instancia Docker creada automáticamente al inicio del test y eliminada por Ryuk al terminar.
- **Paridad dev/prod:** Principio de ejecutar pruebas contra el mismo motor de BD y versión que producción.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p pedidos-service/src/test/java/com/aurora/pedidos
```

**Paso 2 — Escribe `pedidos-service/src/test/java/com/aurora/pedidos/PedidosDbIT.java`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```java
package com.aurora.pedidos;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.*;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.*;
import static org.junit.jupiter.api.Assertions.*;

@JdbcTest
@Testcontainers
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
class PedidosDbIT {
    @Container @ServiceConnection
    static PostgreSQLContainer<?> pg = new PostgreSQLContainer<>("postgres:16-alpine");

    @Autowired JdbcClient jdbc;

    @Test
    void tablaPedidosCreadaPorFlywayAceptaInsercion() {
        int filas = jdbc.sql("INSERT INTO pedidos(id, sku, unidades, precio_unitario_centavos, estado) VALUES (gen_random_uuid(), 'CAF-001', 2, 1490, 'CREADO')").update();
        assertEquals(1, filas);
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
./gradlew test --tests com.aurora.pedidos.PedidosDbIT
```

`gen_random_uuid()` es una función nativa de PostgreSQL que jamás funcionaría igual en H2, validando SQL 100 % real.

**Salida esperada:**
```text
PedidosDbIT > tablaPedidosCreadaPorFlywayAceptaInsercion() PASSED
```

> **Trampa común:** Usar `postgres:latest` en Testcontainers: un cambio futuro a PostgreSQL 17/18 puede romper tus tests sin previo aviso; fija siempre `postgres:16-alpine`.

**Si algo falla:**
- **Error `Docker not available` en CI:** Habilita Docker-in-Docker o usa runners GitHub Actions `ubuntu-latest` (traen Docker preinstalado).

#### Ejercicio verificable 2
¿Por qué debemos fijar una versión exacta (`postgres:16-alpine`) en Testcontainers en vez de usar la etiqueta `latest`?

**Respuesta esperada:** Para garantizar pruebas deterministas y reproducibles con la misma versión exacta de producción

</details>

### Tema 3: Consumer-Driven Contract Testing con Pact / Spring Cloud Contract · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender cómo un contrato ejecutable entre consumidor (`pedidos-service`) y proveedor (`catalogo-service`) evita rupturas silenciosas
- detectar en el pipeline de `catalogo-service` si alguien renombra `precioCentavos` a `precio` antes de desplegar
- mantener contratos enfocados en estructura y tipos (matchers) en vez de datos fijos frágiles

**Problema real:** El equipo de `catalogo-service` renombra el campo `precioCentavos` a `precio`, sus propios tests pasan, despliegan y `pedidos-service` empieza a leer `0` en producción.

**Modelo mental:** El contrato Pact es una hoja firmada por el consumidor (`pedidos-service`: «necesito `sku` string y `precioCentavos` entero») que se ejecuta automáticamente dentro del CI del proveedor (`catalogo-service`): si el proveedor rompe lo prometido, SU build falla antes de llegar a producción.

#### Cómo funciona

```mermaid
flowchart LR
  Con["pedidos-service (Consumidor)"] -->|"1. Genera contrato Pact JSON"| Broker["Pact Broker / Repo"]
  Broker -->|"2. Verifica en CI"| Prov["catalogo-service (Proveedor) -> falla si renombra precioCentavos"]
```

1. **Definir expectativas mínimas en el consumidor:** Solo incluye los campos que `pedidos-service` realmente lee (`sku`, `precioCentavos`).
2. **Usar matchers de tipo (`integerType`, `stringType`):** Verifica el esquema sin acoplar al valor exacto `"1490"`.
3. **Ejecutar verificación en CI del proveedor:** Cada PR de `catalogo-service` comprueba todos los contratos de sus consumidores activos.

#### Conceptos clave
- **Consumer-Driven Contract (CDC):** Técnica de testing donde cada consumidor define los campos exactos que necesita y el proveedor verifica esos contratos en su CI.
- **Pact Broker:** Servicio que almacena versiones de contratos Pact y calcula qué versiones de microservicios pueden desplegarse juntas con seguridad (`can-i-deploy`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p contratos
```

**Paso 2 — Escribe `contratos/pedidos-catalogo-pact.json`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```json
{
  "consumer": { "name": "pedidos-service" },
  "provider": { "name": "catalogo-service" },
  "interactions": [
    {
      "description": "Consultar producto CAF-001 existente",
      "request": { "method": "GET", "path": "/api/v1/productos/CAF-001" },
      "response": {
        "status": 200,
        "headers": { "Content-Type": "application/json" },
        "body": { "sku": "CAF-001", "precioCentavos": 1490, "activo": true }
      }
    }
  ]
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
cat contratos/pedidos-catalogo-pact.json
```

Si `catalogo-service` elimina `activo` o renombra `precioCentavos`, la verificación automática del proveedor falla inmediatamente en su Pull Request.

**Salida esperada:**
```text
Contrato verificable entre pedidos-service (consumidor) y catalogo-service (proveedor)
```

**Trampa común:** Incluir en el contrato campos que el consumidor ni siquiera usa: acopla innecesariamente al proveedor impidiéndole limpiar campos muertos.

**Si algo falla:**
- **El proveedor falla porque no existe `CAF-001` en su test:** Usa `@State("producto CAF-001 existe")` en la verificación del proveedor para sembrar el dato de prueba antes de ejecutar la interacción.

#### Ejercicio verificable 3
En Consumer-Driven Contract Testing, ¿en el pipeline de qué servicio se verifica el contrato para impedir desplegar un cambio que rompa a los clientes?

**Respuesta esperada:** En el pipeline CI del proveedor (en nuestro caso catalogo-service)

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Por qué los entornos E2E compartidos fallan y cómo diseñar la pirámide distribuida**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Testing de microservicios: MockMvc, Testcontainers y Pact** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un evento de dominio se publica en Kafka fuera de la transacción de base de datos sin patrón *Outbox*, quedando inconsistente si falla el broker.

#### Procedimiento recomendado antes de programar (Testing de microservicios: MockMvc, Testcontainers y Pact)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Testing de microservicios: MockMvc, Testcontainers y Pact** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Testing de microservicios: MockMvc, Testcontainers y Pact** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Testing de microservicios: MockMvc, Testcontainers y Pact** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Testing de microservicios: MockMvc, Testcontainers y Pact** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Testing de microservicios: MockMvc, Testcontainers y Pact** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Testing de microservicios: MockMvc, Testcontainers y Pact** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 1](/curso/spring-microservices/1) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 3](/curso/spring-microservices/3).
