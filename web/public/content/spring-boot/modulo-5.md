# Módulo 5: Testing real en Spring Boot: @WebMvcTest, @DataJpaTest y Testcontainers

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Testing real en Spring Boot: @WebMvcTest, @DataJpaTest y Testcontainers**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Probar contratos HTTP sin base de datos usando @WebMvcTest y MockMvc**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Testing real en Spring Boot: @WebMvcTest, @DataJpaTest y Testcontainers**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Spring Boot construye un **Contenedor de Inversión de Control (IoC)** que instancia y conecta tus *beans* mediante inyección de dependencias, envueltos por proxies dinámicos (AOP) para manejar transacciones (`@Transactional`), seguridad y persistencia JPA. Entender el ciclo de vida del bean, la frontera transaccional y la separación Controlador → Servicio → Repositorio evita fugas y acoplamiento. En este módulo aplicas exactamente ese principio al trabajar con **Testing real en Spring Boot: @WebMvcTest, @DataJpaTest y Testcontainers**.

**Ficha conceptual (las 5 preguntas clave para Testing real en Spring Boot: @WebMvcTest, @DataJpaTest y Testcontainers):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Testing real en Spring Boot: @WebMvcTest, @DataJpaTest y Testcontainers** dentro de `spring-boot`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Testing real en Spring Boot: @WebMvcTest, @DataJpaTest y Testcontainers** en proyectos de spring boot. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `spring-boot`. |
| **Por qué se aplica aquí** | Porque dominar **Testing real en Spring Boot: @WebMvcTest, @DataJpaTest y Testcontainers** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Testing real en Spring Boot: @WebMvcTest, @DataJpaTest y Testcontainers**. |


### Tema 1: Probar contratos HTTP sin base de datos usando @WebMvcTest y MockMvc · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- levantar únicamente la capa web (`@WebMvcTest`) para probar rutas, JSON, `@Valid` y `@RestControllerAdvice` en menos de 1 segundo
- simular el servicio con `@MockitoBean` (Spring Boot 3.4+)
- verificar códigos HTTP, cabeceras `Location` y campos JSON con `jsonPath`

**Problema real:** Un equipo escribe 80 pruebas con `@SpringBootTest` que tardan 9 minutos en ejecutarse y termina desactivando los tests en local.

**Modelo mental:** `@WebMvcTest` prueba únicamente la ventanilla HTTP (rutas, serialización JSON, validaciones y errores RFC 9457) conectada a un `@MockitoBean` del servicio.

#### Cómo funciona

```mermaid
flowchart LR
  Test["MockMvc.perform(POST /api/productos)"] --> Ctrl["ProductoController + GlobalExceptionHandler"]
  Ctrl --> Mock["@MockitoBean ProductoService"]
```

1. **Anotar `@WebMvcTest(ProductoController.class)`:** Solo carga ese controlador y tu `@RestControllerAdvice`.
2. **Simular el servicio con `@MockitoBean`:** Aísla el contrato HTTP del acceso a datos.
3. **Validar cuerpo con `jsonPath`:** Comprueba exactamente los campos que tus clientes esperan.

#### Conceptos clave
- **Slice test (`@WebMvcTest`):** Prueba enfocada en una sola capa de Spring (web o datos) mucho más rápida que `@SpringBootTest`.
- **`MockMvc`:** Cliente simulado de Spring MVC que ejecuta peticiones HTTP completas sobre controladores sin abrir puertos reales.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/test/java/com/aurora/api/web
```

**Paso 2 — Escribe `src/test/java/com/aurora/api/web/ProductoControllerTest.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.web;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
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

**Salida esperada:**
```text
ProductoControllerTest > rechazaPrecioNegativoConProblemDetail() PASSED
```

> **Trampa común:** Olvidar incluir `GlobalExceptionHandler` o seguridad cuando pruebas respuestas de error/autenticación en `@WebMvcTest`.

**Si algo falla:**
- **`401 Unauthorized` inesperado en `@WebMvcTest`:** Cuando añadas Spring Security (Módulo 6), agrega `.with(jwt())` o `@WithMockUser` en las peticiones de prueba.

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

**Problema real:** Un test con H2 pasa en verde, despliegas a producción y la migración `V2__indices.sql` falla en PostgreSQL por sintaxis incompatible.

**Modelo mental:** `@ServiceConnection` conecta el PostgreSQL desechable de Docker a tu `DataSource` automáticamente sin escribir URLs ni puertos fijos a mano.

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

#### Conceptos clave
- **Testcontainers:** Librería que gestiona contenedores Docker desechables (PostgreSQL, Redis, Kafka) desde pruebas JUnit.
- **`@ServiceConnection`:** Anotación de Spring Boot 3.1+ que configura automáticamente `spring.datasource.*` a partir de un contenedor de Testcontainers.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Añade las dependencias de test** en `build.gradle.kts` (`testImplementation("org.springframework.boot:spring-boot-starter-jdbc-test")`, `testImplementation("org.springframework.boot:spring-boot-testcontainers")`, `testImplementation("org.testcontainers:testcontainers-postgresql")`, `testImplementation("org.testcontainers:testcontainers-junit-jupiter")`) y crea la carpeta:

```bash
mkdir -p src/test/java/com/aurora/api/catalogo
```

**Paso 2 — Escribe `src/test/java/com/aurora/api/catalogo/ProductoPostgresIT.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.catalogo;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.boot.jdbc.test.autoconfigure.JdbcTest;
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

**Salida esperada:**
```text
ProductoPostgresIT > aplicaFlywayYDescuentaStockConSeguridad() PASSED
```

> **Trampa común:** Olvidar `@AutoConfigureTestDatabase(replace = Replace.NONE)`: Spring ignora el contenedor PostgreSQL y vuelve a enchufar H2 silenciosamente.

**Si algo falla:**
- **`Could not find a valid Docker environment`:** Asegúrate de tener Docker Desktop / Colima / Docker Engine encendido antes de correr pruebas con Testcontainers.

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
- invocar endpoints reales con `RestTestClient` o `RestClient` sobre el puerto aleatorio asignado
- mantener el contexto de pruebas reutilizable evitando ensuciarlo con `@DirtiesContext` innecesarios

**Problema real:** Un equipo abusa de `@DirtiesContext` en cada prueba, obligando a Spring a reiniciar toda la aplicación 50 veces y multiplicando por 10 el tiempo de CI.

**Modelo mental:** La pirámide sana tiene muchos unitarios rápidos en la base, varios slice tests en medio y unos pocos `@SpringBootTest(RANDOM_PORT)` en la cima comprobando los flujos críticos de negocio.

#### Cómo funciona

```mermaid
flowchart TD
  Top["Pocos @SpringBootTest(RANDOM_PORT)"] --> Mid["Slice tests (@WebMvcTest + @JdbcTest/Testcontainers)"]
  Mid --> Base["Muchos tests unitarios puros (milisegundos)"]
```

1. **Usar `RANDOM_PORT`:** Evita choques con el puerto `8080` ocupado en tu portátil o CI.
2. **Limpiar datos sin reiniciar contexto:** En vez de `@DirtiesContext`, limpia tus tablas o usa IDs únicos por test para reutilizar el mismo `ApplicationContext`.
3. **Probar flujos de negocio reales:** Por ejemplo: `POST /api/productos` -> `GET /api/productos/{sku}` -> `200 OK`.

#### Conceptos clave
- **`WebEnvironment.RANDOM_PORT`:** Modo de `@SpringBootTest` que levanta Tomcat real en un puerto libre aleatorio.
- **Context Caching:** Reutilización del `ApplicationContext` entre clases de test con la misma configuración para mantener la suite rápida.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/test/java/com/aurora/api
```

**Paso 2 — Escribe `src/test/java/com/aurora/api/AuroraApiIT.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.resttestclient.autoconfigure.AutoConfigureRestTestClient;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.client.RestTestClient;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@AutoConfigureRestTestClient
class AuroraApiIT {
    @Autowired
    RestTestClient http;

    @Test
    void healthResponde200EnServidorReal() {
        http.get().uri("/actuator/health")
            .exchange()
            .expectStatus().isOk()
            .expectBody().jsonPath("$.status").isEqualTo("UP");
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew test --tests com.aurora.api.AuroraApiIT
```

`RestTestClient` apunta automáticamente al puerto aleatorio donde levantó Tomcat, confirmando que todo el ensamblado real de `aurora-api` responde `200 OK` con `{"status":"UP"}`.

**Salida esperada:**
```text
AuroraApiIT > healthResponde200EnServidorReal() PASSED
```

**Trampa común:** Usar `DEFINED_PORT` (`8080`) en pruebas automatizadas: falla apenas tienes `./gradlew bootRun` abierto en otra pestaña.

**Si algo falla:**
- **Las pruebas se vuelven muy lentas:** Revisa que no tengas `@DirtiesContext` ni configuraciones `@TestPropertySource` distintas en cada clase rompiendo la caché de contexto.

#### Ejercicio verificable 3
¿Por qué es preferible `WebEnvironment.RANDOM_PORT` frente a `DEFINED_PORT` en `@SpringBootTest`?

**Respuesta esperada:** Para evitar colisiones de puertos si ya hay otro proceso o suite usando el puerto 8080

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Probar contratos HTTP sin base de datos usando @WebMvcTest y MockMvc**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Testing real en Spring Boot: @WebMvcTest, @DataJpaTest y Testcontainers** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un `@RestController` recibe un DTO sin `@Valid` y guarda registros con campos vacíos en base de datos. ¿Qué anotación activa la validación automática?

#### Procedimiento recomendado antes de programar (Testing real en Spring Boot: @WebMvcTest, @DataJpaTest y Testcontainers)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Testing real en Spring Boot: @WebMvcTest, @DataJpaTest y Testcontainers** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Testing real en Spring Boot: @WebMvcTest, @DataJpaTest y Testcontainers** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Testing real en Spring Boot: @WebMvcTest, @DataJpaTest y Testcontainers** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Testing real en Spring Boot: @WebMvcTest, @DataJpaTest y Testcontainers** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Testing real en Spring Boot: @WebMvcTest, @DataJpaTest y Testcontainers** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Testing real en Spring Boot: @WebMvcTest, @DataJpaTest y Testcontainers** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 4](/curso/spring-boot/4) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 6](/curso/spring-boot/6).
