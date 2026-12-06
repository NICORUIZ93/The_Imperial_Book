# Módulo 15: APIs flexibles con Spring for GraphQL y DataLoader

> **De dónde venimos:** En el [Módulo 14: Spring WebFlux](/curso/spring-boot/14) dejaste listo en `~/labs/spring-boot/aurora-api`: *Endpoints reactivos con Mono/Flux, Server-Sent Events (SSE) y pruebas con StepVerifier*. Seguimos trabajando dentro de **la misma carpeta `~/labs/spring-boot/aurora-api`** de **Tienda Aurora API (aurora-api)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **APIs flexibles con Spring for GraphQL y DataLoader**.

## Aprende construyendo

### Tema 1: Esquema tipado (.graphqls), @QueryMapping y @MutationMapping · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- definir tipos, consultas y mutaciones en `src/main/resources/graphql/schema.graphqls`
- enlazar resolvers Java limpios con `@QueryMapping` y `@MutationMapping`
- decidir cuándo GraphQL aporta valor real (múltiples clientes móviles/web con vistas distintas) frente a REST

> **Antes de empezar:** En REST cada endpoint devuelve un JSON fijo; en GraphQL el cliente pide exactamente los campos que necesita (`{ sku nombre }`) sobre un único endpoint `/graphql` validado contra un esquema estricto.

> **Problema real:** La app móvil de Tienda Aurora solo necesita `sku` y `precio`, pero el endpoint REST devuelve 35 campos de inventario y reseñas desperdiciando batería y datos móviles (*over-fetching*).

> **Modelo mental:** El archivo `schema.graphqls` es el contrato tipado del restaurante: el cliente marca exactamente qué campos quiere en su pedido y Spring for GraphQL llama solo a los `@QueryMapping` necesarios.

#### Cómo funciona

```mermaid
flowchart LR
  Cli["POST /graphql { producto(sku:'CAF-001') { nombre precioCentavos } }"] --> Val["Validación contra schema.graphqls"]
  Val --> Res["@QueryMapping producto(@Argument String sku)"]
  Res --> Json["Solo los campos solicitados"]
```

1. **Declarar `schema.graphqls`:** Spring Boot carga automáticamente todo archivo `.graphqls` en `src/main/resources/graphql/`.
2. **Usar `!` para campos no nulos:** `sku: ID!` garantiza en contrato que jamás llegará `null`.
3. **Separar lecturas (`Query`) de escrituras (`Mutation`):** Mantiene clara la semántica de consultas frente a comandos.

#### Glosario del tema
- **Over-fetching:** Recibir muchos más campos de los que la pantalla realmente necesita.
- **`@QueryMapping`:** Anotación de Spring for GraphQL que vincula un método Java a un campo del tipo raíz `Query` del esquema.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `src/main/resources/graphql/schema.graphqls` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `./gradlew compileJava`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/resources/graphql
```

**Paso 2 — Escribe `src/main/resources/graphql/schema.graphqls`** dentro de `~/labs/spring-boot/aurora-api`:

```graphql
type Query {
    producto(sku: ID!): Producto
    productos: [Producto!]!
}

type Producto {
    sku: ID!
    nombre: String!
    precioCentavos: Int!
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew compileJava
```

`[Producto!]!` significa «lista no nula cuyos elementos tampoco pueden ser nulos», ofreciendo contratos precisos para clientes Android, iOS y Web.

> **Salida esperada:**
> ```text
> Esquema GraphQL cargado automáticamente al arrancar
> ```

> **Trampa común:** Hacer que una `Query` modifique estado en base de datos: las modificaciones deben ir siempre bajo `type Mutation`.

> **Si algo falla:**
> - **`No matching schema found`:** Confirma que el archivo termina en `.graphqls` y está dentro de `src/main/resources/graphql/`.

> **Dudas frecuentes:**
> - *¿Cómo exploro mi esquema en local?* Activa `spring.graphql.graphiql.enabled: true` solo en perfil `dev` y abre `http://localhost:8080/graphiql`.

#### Ejercicio verificable 1
¿Qué diferencia a `type Query` de `type Mutation` en un esquema GraphQL?

**Respuesta esperada:** Query se usa exclusivamente para lecturas y Mutation para operaciones que modifican estado

</details>

### Tema 2: Evitar el problema N+1 en GraphQL con @BatchMapping (DataLoader) · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- detectar cómo `@SchemaMapping` sobre relaciones anidadas dispara N+1 consultas por cada nodo padre
- agrupar todas las claves en una sola consulta usando `@BatchMapping` de Spring for GraphQL
- proteger el endpoint GraphQL limitando profundidad máxima de consultas anidadas

> **Antes de empezar:** Si un cliente pide `{ pedidos { codigo cliente { nombre } } }` sobre 50 pedidos, un `@SchemaMapping` ingenuo llama a `clienteRepo.findById` **50 veces**.

> **Problema real:** Una consulta GraphQL aparentemente inocente de 100 pedidos con cliente y dirección dispara 201 consultas SQL y tumba PostgreSQL.

> **Modelo mental:** `@BatchMapping` reúne los 50 pedidos de la respuesta en una sola lista `List<Pedido>`, pide los 50 clientes en **una sola query `WHERE id IN (...)`** y devuelve un `Map<Pedido, Cliente>`.

#### Cómo funciona

```mermaid
flowchart LR
  Peds["50 Pedidos"] --> BM["@BatchMapping Map<Pedido, Cliente> cliente(List<Pedido>)"]
  BM --> Sql["1 sola query SQL: SELECT ... WHERE id IN (...)"]
```

1. **Reemplazar `@SchemaMapping` por `@BatchMapping` en relaciones:** Spring registra automáticamente un `DataLoader` subyacente.
2. **Devolver `Map<Padre, Hijo>` completo:** Asegura correspondencia exacta para cada elemento del lote.
3. **Limitar profundidad y complejidad:** Configura `MaxQueryDepthInstrumentation` para evitar ataques de consultas anidadas infinitas (`pedido { cliente { pedidos { cliente ... } } }`).

#### Glosario del tema
- **`@BatchMapping`:** Anotación de Spring for GraphQL que agrupa resoluciones de un campo hijo en una sola llamada por lote (patrón DataLoader).
- **Query Depth Attack:** Ataque DoS en GraphQL que anida relaciones cíclicas decenas de niveles para agotar CPU y BD.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `src/main/java/com/aurora/api/graphql/ProductoGraphQlController.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `./gradlew compileJava`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora/api/graphql
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/graphql/ProductoGraphQlController.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.graphql;

import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.graphql.data.method.annotation.*;
import org.springframework.stereotype.Controller;

@Controller
public class ProductoGraphQlController {
    public record ProductoGql(String sku, String nombre, int precioCentavos) {}

    private final List<ProductoGql> catalogo = List.of(
        new ProductoGql("CAF-001", "Café Aurora", 1490),
        new ProductoGql("TAZ-002", "Taza Cerámica", 2990)
    );

    @QueryMapping
    public List<ProductoGql> productos() { return catalogo; }

    @QueryMapping
    public ProductoGql producto(@Argument String sku) {
        return catalogo.stream().filter(p -> p.sku().equals(sku)).findFirst().orElse(null);
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew compileJava
```

Observa que en GraphQL se usa `@Controller` (no `@RestController`) y `@Argument` para extraer argumentos declarados en el esquema.

> **Salida esperada:**
> ```text
> BUILD SUCCESSFUL
> ```

> **Trampa común:** Devolver un `Map` en `@BatchMapping` al que le falte alguna clave si la relación es obligatoria (`!`): provoca error de resolución en GraphQL.

> **Si algo falla:**
> - **El campo devuelve `null` inesperadamente:** Confirma que el nombre del método Java (`productos`) o el atributo `field` coincide exactamente con `schema.graphqls`.

> **Dudas frecuentes:**
> - *¿Cómo manejo errores de negocio en GraphQL?* Mediante un `@Component` que extienda `DataFetcherExceptionResolverAdapter` devolviendo `GraphqlErrorBuilder` con `ErrorType.NOT_FOUND` o `BAD_REQUEST` sin exponer stack traces.

#### Ejercicio verificable 2
¿Qué anotación de Spring for GraphQL agrupa la carga de una relación para múltiples padres en una sola consulta (evitando N+1)?

**Respuesta esperada:** @BatchMapping

</details>

### Tema 3: Seguridad por campo y pruebas rápidas con @GraphQlTest · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- proteger consultas y mutaciones GraphQL con `@PreAuthorize` a nivel de método
- probar resolvers sin levantar Tomcat usando `@GraphQlTest` y `GraphQlTester`
- entender por qué en GraphQL HTTP suele devolver `200 OK` incluso cuando hay errores en el arreglo `errors`

> **Antes de empezar:** Como todo GraphQL entra por una sola URL (`POST /graphql`), las reglas de seguridad por ruta de URL ya no bastan: la autorización vive en cada resolver (`@PreAuthorize`).

> **Problema real:** Un equipo protege solo `/api/admin/**` en `SecurityFilterChain`, olvidando que la mutación `eliminarProducto` entra por `POST /graphql` accesible para cualquier usuario autenticado.

> **Modelo mental:** En REST proteges puertas distintas (`/api/admin`, `/api/pedidos`); en GraphQL todos entran por la misma puerta (`/graphql`), así que colocas cerraduras (`@PreAuthorize`) en cada operación interna.

#### Cómo funciona

```mermaid
flowchart LR
  Post["POST /graphql"] --> Auth["Autenticado"]
  Auth --> M1["@QueryMapping productos() -> público"]
  Auth --> M2["@MutationMapping @PreAuthorize('hasRole(ADMIN)') eliminar()"]
```

1. **Habilitar `@EnableMethodSecurity`:** Permite aplicar `@PreAuthorize` directamente sobre `@QueryMapping` y `@MutationMapping`.
2. **Testear con `@GraphQlTest`:** `graphQlTester.document("{ productos { sku } }").execute().path("productos[0].sku").entity(String.class).isEqualTo("CAF-001");`
3. **Ocultar introspección en producción si aplica:** Evalúa restringir la introspección GraphQL si tu API es privada.

#### Glosario del tema
- **`@GraphQlTest`:** Slice test de Spring Boot que carga solo controladores GraphQL y el esquema `.graphqls` para probar con `GraphQlTester`.
- **`GraphQlTester`:** Cliente fluido de pruebas para ejecutar documentos GraphQL y validar rutas JSON y errores.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `src/test/java/com/aurora/api/graphql/ProductoGraphQlTest.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `./gradlew test --tests com.aurora.api.graphql.ProductoGraphQlTest`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/test/java/com/aurora/api/graphql
```

**Paso 2 — Escribe `src/test/java/com/aurora/api/graphql/ProductoGraphQlTest.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.graphql;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.graphql.GraphQlTest;
import org.springframework.graphql.test.tester.GraphQlTester;

@GraphQlTest(ProductoGraphQlController.class)
class ProductoGraphQlTest {
    @Autowired
    GraphQlTester graphQlTester;

    @Test
    void consultaListaDeProductosSolicitandoSoloSku() {
        graphQlTester.document("{ productos { sku } }")
            .execute()
            .path("productos[0].sku").entity(String.class).isEqualTo("CAF-001");
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew test --tests com.aurora.api.graphql.ProductoGraphQlTest
```

`@GraphQlTest` valida el esquema `.graphqls`, ejecuta el resolver `productos()` y confirma que el primer elemento tiene `sku == "CAF-001"`.

> **Salida esperada:**
> ```text
> ProductoGraphQlTest > consultaListaDeProductosSolicitandoSoloSku() PASSED
> ```

> **Trampa común:** Asumir que porque `/graphql` devuelve HTTP `200`, no hubo errores: siempre debes inspeccionar el campo `errors` de la respuesta GraphQL.

> **Si algo falla:**
> - **`GraphQlTester` no disponible:** Añade `testImplementation("org.springframework.graphql:spring-graphql-test")` en `build.gradle.kts`.

> **Dudas frecuentes:**
> - *¿Pueden convivir REST y GraphQL en la misma app Spring Boot?* Sí: puedes exponer REST en `/api/**` y GraphQL en `/graphql` compartiendo los mismos `@Service`.

#### Ejercicio verificable 3
¿Por qué la seguridad en GraphQL se aplica con `@PreAuthorize` por método/resolver y no solo por URL en `SecurityFilterChain`?

**Respuesta esperada:** Porque todas las consultas y mutaciones entran por un único endpoint (/graphql)

</details>

> **Hacia dónde vamos:** Ya tienes listo *Esquema schema.graphqls de Tienda Aurora con @QueryMapping, @BatchMapping sin N+1 y GraphQlTester* dentro de `~/labs/spring-boot/aurora-api`. En el [Módulo 16: Spring Security II](/curso/spring-boot/16) continuaremos sobre estos mismos archivos para avanzar a **Spring Security II: OAuth2/OIDC, @PreAuthorize por recurso y secretos**.
