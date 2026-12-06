# Módulo 2: Testing de microservicios: MockMvc, Testcontainers y Pact

> **De dónde venimos:** En el [Módulo 1: Web y datos propios](/curso/spring-microservices/1) dejaste listo en `~/labs/spring-microservices/aurora-spring-ms`: *Microservicio pedidos-service (:8082) con esquema SQL propio V1__pedidos.sql, DTOs validados y errores RFC 9457*. Seguimos trabajando dentro de **la misma carpeta `~/labs/spring-microservices/aurora-spring-ms`** de **Tienda Aurora Microservicios (aurora-ms)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Ruta Spring · Testing de microservicios: MockMvc, Testcontainers y Pact**.

## Aprende construyendo

### Tema 1: Por qué los entornos E2E compartidos fallan y cómo diseñar la pirámide distribuida · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender por qué levantar 10 microservicios juntos para cada PR vuelve lenta e inestable la entrega
- combinar unitarios + `@WebMvcTest` + Testcontainers local + Contract Testing para desplegar servicios independientemente
- aislar llamadas HTTP hacia `catalogo-service` con WireMock en pruebas de integración

> **Antes de empezar:** Si para probar `pedidos-service` necesitas tener levantados `catalogo`, `pagos`, `envios` y `notificaciones`, perdiste la independencia de despliegue de los microservicios.

> **Problema real:** El entorno compartido `QA` está roto 3 días porque `pagos-service` subió un cambio con bug, bloqueando los despliegues de todos los demás equipos.

> **Modelo mental:** Cada microservicio debe poder demostrarse sano **en solitario**: pruebas su BD real con Testcontainers, simulas servicios vecinos con WireMock y validas que nadie rompió el contrato con Contract Testing.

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

#### Glosario del tema
- **WireMock:** Servidor HTTP simulado programable para probar respuestas exitosas, errores `5xx` y latencias de servicios vecinos en CI.
- **Despliegue independiente:** Capacidad de liberar un microservicio validado sin coordinar despliegues sincronizados con otros equipos.


```anatomy
outbox-transaccional
```

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/spring-microservices/aurora-spring-ms` · Archivo que creas o editas ahora: `pedidos-service/src/test/java/com/aurora/pedidos/PedidoContratoHttpTest.java` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/spring-microservices/aurora-spring-ms`: `catalogo-service/build.gradle.kts` · Comando para probarlo: `./gradlew test --tests com.aurora.pedidos.PedidoContratoHttpTest`.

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

> **Salida esperada:**
> ```text
> PedidoContratoHttpTest > mismaIdempotencyKeyNoDuplicaPedido() PASSED
> ```

> **Trampa común:** Hacer pruebas que solo comprueban respuestas `200 OK` sin ensayar timeouts, `503` ni reintentos duplicados.

> **Si algo falla:**
> - **Pruebas fallan aleatoriamente por compartir estado en memoria:** Usa claves `Idempotency-Key` únicas por método `@Test`.

> **Dudas frecuentes:**
> - *¿WireMock sirve también para simular timeouts lentos?* Sí: `.willReturn(aResponse().withFixedDelay(4000))` valida que tu `RestClient` corta a tiempo.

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

> **Antes de empezar:** Testcontainers garantiza que el motor SQL y el broker que ejecutan tus pruebas en CI son exactamente los mismos que correrán en producción.

> **Problema real:** Una consulta con `ON CONFLICT (idempotency_key) DO NOTHING` funciona en PostgreSQL pero falla en H2, obligando a desactivar pruebas reales.

> **Modelo mental:** Testcontainers levanta una maqueta 1:1 en Docker de las dependencias propias del servicio (su PostgreSQL o su Kafka) y las recicla al finalizar el test.

#### Cómo funciona

```mermaid
flowchart LR
  CI["./gradlew test"] --> PG["PostgreSQLContainer (postgres:16-alpine)"]
  PG -->|"@ServiceConnection"| App["pedidos-service Test"]
```

1. **Declarar `static PostgreSQLContainer<?>`:** Al ser `static`, arranca una sola vez por clase de pruebas.
2. **Anotar con `@ServiceConnection`:** Spring Boot 3.1+ configura `spring.datasource.*` automáticamente.
3. **Verificar constraints SQL reales:** Prueba que un `unidades = 0` o `idempotency_key` repetido es rechazado por PostgreSQL.

#### Glosario del tema
- **Contenedor efímero:** Instancia Docker creada automáticamente al inicio del test y eliminada por Ryuk al terminar.
- **Paridad dev/prod:** Principio de ejecutar pruebas contra el mismo motor de BD y versión que producción.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/spring-microservices/aurora-spring-ms` · Archivo que creas o editas ahora: `pedidos-service/src/test/java/com/aurora/pedidos/PedidosDbIT.java` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/spring-microservices/aurora-spring-ms`: `catalogo-service/build.gradle.kts` · Comando para probarlo: `./gradlew test --tests com.aurora.pedidos.PedidosDbIT`.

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

> **Salida esperada:**
> ```text
> PedidosDbIT > tablaPedidosCreadaPorFlywayAceptaInsercion() PASSED
> ```

> **Trampa común:** Usar `postgres:latest` en Testcontainers: un cambio futuro a PostgreSQL 17/18 puede romper tus tests sin previo aviso; fija siempre `postgres:16-alpine`.

> **Si algo falla:**
> - **Error `Docker not available` en CI:** Habilita Docker-in-Docker o usa runners GitHub Actions `ubuntu-latest` (traen Docker preinstalado).

> **Dudas frecuentes:**
> - *¿También existe `KafkaContainer` y `RabbitMQContainer`?* Sí, ambos soportan `@ServiceConnection` directo en Spring Boot 3.1+.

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

> **Antes de empezar:** Si `pedidos-service` usa WireMock con un JSON inventado a mano, ¿cómo sabes si `catalogo-service` realmente sigue devolviendo `precioCentavos`? Para eso existe **Contract Testing**.

> **Problema real:** El equipo de `catalogo-service` renombra el campo `precioCentavos` a `precio`, sus propios tests pasan, despliegan y `pedidos-service` empieza a leer `0` en producción.

> **Modelo mental:** El contrato Pact es una hoja firmada por el consumidor (`pedidos-service`: «necesito `sku` string y `precioCentavos` entero») que se ejecuta automáticamente dentro del CI del proveedor (`catalogo-service`): si el proveedor rompe lo prometido, SU build falla antes de llegar a producción.

#### Cómo funciona

```mermaid
flowchart LR
  Con["pedidos-service (Consumidor)"] -->|"1. Genera contrato Pact JSON"| Broker["Pact Broker / Repo"]
  Broker -->|"2. Verifica en CI"| Prov["catalogo-service (Proveedor) -> falla si renombra precioCentavos"]
```

1. **Definir expectativas mínimas en el consumidor:** Solo incluye los campos que `pedidos-service` realmente lee (`sku`, `precioCentavos`).
2. **Usar matchers de tipo (`integerType`, `stringType`):** Verifica el esquema sin acoplar al valor exacto `"1490"`.
3. **Ejecutar verificación en CI del proveedor:** Cada PR de `catalogo-service` comprueba todos los contratos de sus consumidores activos.

#### Glosario del tema
- **Consumer-Driven Contract (CDC):** Técnica de testing donde cada consumidor define los campos exactos que necesita y el proveedor verifica esos contratos en su CI.
- **Pact Broker:** Servicio que almacena versiones de contratos Pact y calcula qué versiones de microservicios pueden desplegarse juntas con seguridad (`can-i-deploy`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/spring-microservices/aurora-spring-ms` · Archivo que creas o editas ahora: `contratos/pedidos-catalogo-pact.json` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/spring-microservices/aurora-spring-ms`: `catalogo-service/build.gradle.kts` · Comando para probarlo: `cat contratos/pedidos-catalogo-pact.json`.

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

> **Salida esperada:**
> ```text
> Contrato verificable entre pedidos-service (consumidor) y catalogo-service (proveedor)
> ```

> **Trampa común:** Incluir en el contrato campos que el consumidor ni siquiera usa: acopla innecesariamente al proveedor impidiéndole limpiar campos muertos.

> **Si algo falla:**
> - **El proveedor falla porque no existe `CAF-001` en su test:** Usa `@State("producto CAF-001 existe")` en la verificación del proveedor para sembrar el dato de prueba antes de ejecutar la interacción.

> **Dudas frecuentes:**
> - *¿Contract Testing sustituye las pruebas funcionales?* No: valida el formato del contrato HTTP/eventos entre servicios, complementando los unitarios y Testcontainers.

#### Ejercicio verificable 3
En Consumer-Driven Contract Testing, ¿en el pipeline de qué servicio se verifica el contrato para impedir desplegar un cambio que rompa a los clientes?

**Respuesta esperada:** En el pipeline CI del proveedor (en nuestro caso catalogo-service)

</details>

> **Hacia dónde vamos:** Ya tienes listo *Pruebas de integración Testcontainers en pedidos-service y verificación de contrato HTTP con catalogo-service* dentro de `~/labs/spring-microservices/aurora-spring-ms`. En el [Módulo 3: Caché y locks Redis](/curso/spring-microservices/3) continuaremos sobre estos mismos archivos para avanzar a **Ruta Spring · Caché distribuida y locks con Redis**.
