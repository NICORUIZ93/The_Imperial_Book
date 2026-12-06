# Módulo 5: Testing real en Spring Boot: @WebMvcTest, @DataJpaTest y Testcontainers

> **De dónde venimos:** En el [Módulo 4: Spring Data JPA](/curso/spring-boot/4) dejaste listo en `~/labs/spring-boot/aurora-api`: *PedidoRepository con proyecciones DTO, Pageable y consulta sin N+1 verificada por SQL log*. Seguimos trabajando dentro de **la misma carpeta `~/labs/spring-boot/aurora-api`** de **Tienda Aurora API (aurora-api)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Testing real en Spring Boot: @WebMvcTest, @DataJpaTest y Testcontainers**.

## Aprende construyendo

### Tema 1: Probar contratos HTTP sin base de datos usando @WebMvcTest y MockMvc · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- levantar únicamente la capa web (`@WebMvcTest`) para probar rutas, JSON, `@Valid` y `@RestControllerAdvice` en menos de 1 segundo
- simular el servicio con `@MockitoBean` (Spring Boot 3.4+)
- verificar códigos HTTP, cabeceras `Location` y campos JSON con `jsonPath`

> **Antes de empezar:** Levantar `@SpringBootTest` completo (BD, seguridad, mensajería) para comprobar que `POST /api/productos` devuelve `400` ante un precio negativo es lento e innecesario.

> **Problema real:** Un equipo escribe 80 pruebas con `@SpringBootTest` que tardan 9 minutos en ejecutarse y termina desactivando los tests en local.

> **Modelo mental:** `@WebMvcTest` prueba únicamente la ventanilla HTTP (rutas, serialización JSON, validaciones y errores RFC 9457) conectada a un `@MockitoBean` del servicio.

#### Cómo funciona

```mermaid
flowchart LR
  Test["MockMvc.perform(POST /api/productos)"] --> Ctrl["ProductoController + GlobalExceptionHandler"]
  Ctrl --> Mock["@MockitoBean ProductoService"]
```

1. **Anotar `@WebMvcTest(ProductoController.class)`:** Solo carga ese controlador y tu `@RestControllerAdvice`.
2. **Simular el servicio con `@MockitoBean`:** Aísla el contrato HTTP del acceso a datos.
3. **Validar cuerpo con `jsonPath`:** Comprueba exactamente los campos que tus clientes esperan.

#### Glosario del tema
- **Slice test (`@WebMvcTest`):** Prueba enfocada en una sola capa de Spring (web o datos) mucho más rápida que `@SpringBootTest`.
- **`MockMvc`:** Cliente simulado de Spring MVC que ejecuta peticiones HTTP completas sobre controladores sin abrir puertos reales.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `src/test/java/com/aurora/api/web/ProductoControllerTest.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `./gradlew test --tests com.aurora.api.web.ProductoControllerTest`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/test/java/com/aurora/api/web
```

**Paso 2 — Escribe `src/test/java/com/aurora/api/web/ProductoControllerTest.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.web;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest({ProductoController.class, GlobalExceptionHandler.class})
class ProductoControllerTest {
    @Autowired
    MockMvc mvc;

    @Test
    void rechazaPrecioNegativoConProblemDetail() throws Exception {
        mvc.perform(post("/api/productos")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"sku\":\"CAF-001\",\"nombre\":\"Café\",\"precioCentavos\":-5}"))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.title").value("Validación fallida"))
            .andExpect(jsonPath("$.campos.precioCentavos").exists());
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew test --tests com.aurora.api.web.ProductoControllerTest
```

Sin abrir ningún puerto ni BD, `MockMvc` verifica que `ProductoController` + `GlobalExceptionHandler` rechazan `-5` con `400` y el mapa `campos.precioCentavos`.

> **Salida esperada:**
> ```text
> ProductoControllerTest > rechazaPrecioNegativoConProblemDetail() PASSED
> ```

> **Trampa común:** Olvidar incluir `GlobalExceptionHandler` o seguridad cuando pruebas respuestas de error/autenticación en `@WebMvcTest`.

> **Si algo falla:**
> - **`401 Unauthorized` inesperado en `@WebMvcTest`:** Cuando añadas Spring Security (Módulo 6), agrega `.with(jwt())` o `@WithMockUser` en las peticiones de prueba.

> **Dudas frecuentes:**
> - *¿`@MockitoBean` reemplaza a `@MockBean`?* Sí, desde Spring Boot 3.4 `@MockBean` fue deprecado en favor de `@MockitoBean`.

#### Ejercicio verificable 1
¿Qué ventaja principal ofrece `@WebMvcTest` frente a `@SpringBootTest` para validar rutas, JSON y `@Valid`?

**Respuesta esperada:** Arranca únicamente la capa web en milisegundos sin levantar base de datos ni el resto de beans

</details>

### Tema 2: Pruebas de persistencia real con @DataJpaTest y Testcontainers PostgreSQL · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- evitar falsos positivos de H2 probando migraciones Flyway y SQL real contra PostgreSQL en contenedor
- conectar `PostgreSQLContainer` automáticamente con `@ServiceConnection` (Spring Boot 3.1+)
- comprobar restricciones `UNIQUE`, `CHECK` e índices exactamente como en producción

> **Antes de empezar:** H2 en memoria es cómodo pero tiene diferencias de dialecto SQL con PostgreSQL (por ejemplo `JSONB`, `ON CONFLICT` o tipos exactos). **Testcontainers** levanta un PostgreSQL real en Docker solo mientras corren las pruebas y lo destruye al terminar.

> **Problema real:** Un test con H2 pasa en verde, despliegas a producción y la migración `V2__indices.sql` falla en PostgreSQL por sintaxis incompatible.

> **Modelo mental:** `@ServiceConnection` conecta el PostgreSQL desechable de Docker a tu `DataSource` automáticamente sin escribir URLs ni puertos fijos a mano.

#### Cómo funciona

```mermaid
flowchart LR
  Test["@DataJpaTest + @Testcontainers"] --> TC["PostgreSQLContainer (Docker efímero)"]
  TC -->|"@ServiceConnection"| Fly["Flyway aplica V1..VN"]
  Fly --> Repo["Prueba real de SQL y constraints"]
```

1. **Añadir dependencias de test:** `spring-boot-testcontainers` y `org.testcontainers:postgresql` en `testImplementation`.
2. **Declarar el contenedor con `@ServiceConnection`:** Spring Boot inyecta automáticamente URL, usuario y contraseña del contenedor efímero.
3. **Desactivar reemplazo por H2:** En `@DataJpaTest` añade `@AutoConfigureTestDatabase(replace = Replace.NONE)` para usar el PostgreSQL real.

#### Glosario del tema
- **Testcontainers:** Librería que gestiona contenedores Docker desechables (PostgreSQL, Redis, Kafka) desde pruebas JUnit.
- **`@ServiceConnection`:** Anotación de Spring Boot 3.1+ que configura automáticamente `spring.datasource.*` a partir de un contenedor de Testcontainers.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `src/test/java/com/aurora/api/catalogo/ProductoPostgresIT.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `./gradlew test --tests com.aurora.api.catalogo.ProductoPostgresIT`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/test/java/com/aurora/api/catalogo
```

**Paso 2 — Escribe `src/test/java/com/aurora/api/catalogo/ProductoPostgresIT.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.catalogo;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.jdbc.JdbcTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.context.annotation.Import;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import static org.junit.jupiter.api.Assertions.*;

@JdbcTest
@Testcontainers
@Import(ProductoJdbcRepository.class)
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
class ProductoPostgresIT {
    @Container
    @ServiceConnection
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16-alpine");

    @Autowired
    ProductoJdbcRepository repo;

    @Test
    void aplicaFlywayYDescuentaStockConSeguridad() {
        assertEquals(1, repo.descontarStock("CAF-001", 5));
        assertEquals(20, repo.buscarPorSku("CAF-001").orElseThrow().stock());
        assertEquals(0, repo.descontarStock("CAF-001", 999));
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew test --tests com.aurora.api.catalogo.ProductoPostgresIT
```

Testcontainers arranca `postgres:16-alpine`, Flyway ejecuta `V1__init.sql` (insertando `CAF-001` con 25 unidades), se descuentan 5 (quedan 20) y se confirma que pedir `999` devuelve `0` sin tocar el stock.

> **Salida esperada:**
> ```text
> ProductoPostgresIT > aplicaFlywayYDescuentaStockConSeguridad() PASSED
> ```

> **Trampa común:** Olvidar `@AutoConfigureTestDatabase(replace = Replace.NONE)`: Spring ignora el contenedor PostgreSQL y vuelve a enchufar H2 silenciosamente.

> **Si algo falla:**
> - **`Could not find a valid Docker environment`:** Asegúrate de tener Docker Desktop / Colima / Docker Engine encendido antes de correr pruebas con Testcontainers.

> **Dudas frecuentes:**
> - *¿Es lento levantar PostgreSQL por cada clase de test?* Comparte una sola instancia `static` en una clase base abstracta para que PostgreSQL arranque una única vez en toda la suite (~2 segundos).

#### Ejercicio verificable 2
¿Qué anotación de Spring Boot 3.1+ enlaza automáticamente un `PostgreSQLContainer` de Testcontainers al `DataSource` de pruebas?

**Respuesta esperada:** @ServiceConnection

</details>

### Tema 3: Integración extremo a extremo con @SpringBootTest(RANDOM_PORT) · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- elegir cuándo usar `@SpringBootTest(webEnvironment = RANDOM_PORT)` frente a slice tests
- invocar endpoints reales con `TestRestTemplate` o `RestClient` sobre el puerto aleatorio asignado
- mantener el contexto de pruebas reutilizable evitando ensuciarlo con `@DirtiesContext` innecesarios

> **Antes de empezar:** Una vez probadas las reglas (unitarios), la capa HTTP (`@WebMvcTest`) y las consultas SQL (`@JdbcTest`/`@DataJpaTest`), basta un puñado de pruebas `@SpringBootTest` que verifiquen el cableado completo de extremo a extremo.

> **Problema real:** Un equipo abusa de `@DirtiesContext` en cada prueba, obligando a Spring a reiniciar toda la aplicación 50 veces y multiplicando por 10 el tiempo de CI.

> **Modelo mental:** La pirámide sana tiene muchos unitarios rápidos en la base, varios slice tests en medio y unos pocos `@SpringBootTest(RANDOM_PORT)` en la cima comprobando los flujos críticos de negocio.

#### Cómo funciona

```mermaid
flowchart TD
  Top["Pocos @SpringBootTest(RANDOM_PORT)"] --> Mid["Slice tests (@WebMvcTest + @JdbcTest/Testcontainers)"]
  Mid --> Base["Muchos tests unitarios puros (milisegundos)"]
```

1. **Usar `RANDOM_PORT`:** Evita choques con el puerto `8080` ocupado en tu portátil o CI.
2. **Limpiar datos sin reiniciar contexto:** En vez de `@DirtiesContext`, limpia tus tablas o usa IDs únicos por test para reutilizar el mismo `ApplicationContext`.
3. **Probar flujos de negocio reales:** Por ejemplo: `POST /api/productos` -> `GET /api/productos/{sku}` -> `200 OK`.

#### Glosario del tema
- **`WebEnvironment.RANDOM_PORT`:** Modo de `@SpringBootTest` que levanta Tomcat real en un puerto libre aleatorio.
- **Context Caching:** Reutilización del `ApplicationContext` entre clases de test con la misma configuración para mantener la suite rápida.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `src/test/java/com/aurora/api/AuroraApiIT.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `./gradlew test --tests com.aurora.api.AuroraApiIT`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/test/java/com/aurora/api
```

**Paso 2 — Escribe `src/test/java/com/aurora/api/AuroraApiIT.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.http.HttpStatus;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class AuroraApiIT {
    @Autowired
    TestRestTemplate http;

    @Test
    void healthResponde200EnServidorReal() {
        var resp = http.getForEntity("/api/health", String.class);
        assertEquals(HttpStatus.OK, resp.getStatusCode());
        assertTrue(resp.getBody() != null && resp.getBody().contains("aurora-api"));
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew test --tests com.aurora.api.AuroraApiIT
```

`TestRestTemplate` apunta automáticamente al puerto aleatorio donde levantó Tomcat, confirmando que todo el ensamblado real de `aurora-api` responde `200 OK`.

> **Salida esperada:**
> ```text
> AuroraApiIT > healthResponde200EnServidorReal() PASSED
> ```

> **Trampa común:** Usar `DEFINED_PORT` (`8080`) en pruebas automatizadas: falla apenas tienes `./gradlew bootRun` abierto en otra pestaña.

> **Si algo falla:**
> - **Las pruebas se vuelven muy lentas:** Revisa que no tengas `@DirtiesContext` ni configuraciones `@TestPropertySource` distintas en cada clase rompiendo la caché de contexto.

> **Dudas frecuentes:**
> - *¿Por qué `AuroraApiIT` termina en `IT`?* Es convención estándar para distinguir pruebas de integración (`*IT.java`) de pruebas unitarias rápidas (`*Test.java`).

#### Ejercicio verificable 3
¿Por qué es preferible `WebEnvironment.RANDOM_PORT` frente a `DEFINED_PORT` en `@SpringBootTest`?

**Respuesta esperada:** Para evitar colisiones de puertos si ya hay otro proceso o suite usando el puerto 8080

</details>

> **Hacia dónde vamos:** Ya tienes listo *Suite de pruebas por capas (@WebMvcTest, @DataJpaTest y Testcontainers PostgreSQL) ejecutándose en verde* dentro de `~/labs/spring-boot/aurora-api`. En el [Módulo 6: Spring Security I](/curso/spring-boot/6) continuaremos sobre estos mismos archivos para avanzar a **Spring Security I: SecurityFilterChain, BCrypt, JWT, CORS y CSRF**.
