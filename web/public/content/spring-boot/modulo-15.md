# Módulo 15: APIs flexibles con Spring for GraphQL y DataLoader

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **APIs flexibles con Spring for GraphQL y DataLoader**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Esquema tipado (.graphqls), @QueryMapping y @MutationMapping**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **APIs flexibles con Spring for GraphQL y DataLoader**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Spring Boot construye un **Contenedor de Inversión de Control (IoC)** que instancia y conecta tus *beans* mediante inyección de dependencias, envueltos por proxies dinámicos (AOP) para manejar transacciones (`@Transactional`), seguridad y persistencia JPA. Entender el ciclo de vida del bean, la frontera transaccional y la separación Controlador → Servicio → Repositorio evita fugas y acoplamiento. En este módulo aplicas exactamente ese principio al trabajar con **APIs flexibles con Spring for GraphQL y DataLoader**.

**Ficha conceptual (las 5 preguntas clave para APIs flexibles con Spring for GraphQL y DataLoader):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **APIs flexibles con Spring for GraphQL y DataLoader** dentro de `spring-boot`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **APIs flexibles con Spring for GraphQL y DataLoader** en proyectos de spring boot. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `spring-boot`. |
| **Por qué se aplica aquí** | Porque dominar **APIs flexibles con Spring for GraphQL y DataLoader** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **APIs flexibles con Spring for GraphQL y DataLoader**. |


### Tema 1: Esquema tipado (.graphqls), @QueryMapping y @MutationMapping · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- definir tipos, consultas y mutaciones en `src/main/resources/graphql/schema.graphqls`
- enlazar resolvers Java limpios con `@QueryMapping` y `@MutationMapping`
- decidir cuándo GraphQL aporta valor real (múltiples clientes móviles/web con vistas distintas) frente a REST

**Problema real:** La app móvil de Tienda Aurora solo necesita `sku` y `precio`, pero el endpoint REST devuelve 35 campos de inventario y reseñas desperdiciando batería y datos móviles (*over-fetching*).

**Modelo mental:** El archivo `schema.graphqls` es el contrato tipado del restaurante: el cliente marca exactamente qué campos quiere en su pedido y Spring for GraphQL llama solo a los `@QueryMapping` necesarios.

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

#### Conceptos clave
- **Over-fetching:** Recibir muchos más campos de los que la pantalla realmente necesita.
- **`@QueryMapping`:** Anotación de Spring for GraphQL que vincula un método Java a un campo del tipo raíz `Query` del esquema.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Esquema GraphQL cargado automáticamente al arrancar
```

> **Trampa común:** Hacer que una `Query` modifique estado en base de datos: las modificaciones deben ir siempre bajo `type Mutation`.

**Si algo falla:**
- **`No matching schema found`:** Confirma que el archivo termina en `.graphqls` y está dentro de `src/main/resources/graphql/`.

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

**Problema real:** Una consulta GraphQL aparentemente inocente de 100 pedidos con cliente y dirección dispara 201 consultas SQL y tumba PostgreSQL.

**Modelo mental:** `@BatchMapping` reúne los 50 pedidos de la respuesta en una sola lista `List<Pedido>`, pide los 50 clientes en **una sola query `WHERE id IN (...)`** y devuelve un `Map<Pedido, Cliente>`.

#### Cómo funciona

```mermaid
flowchart LR
  Peds["50 Pedidos"] --> BM["@BatchMapping Map<Pedido, Cliente> cliente(List<Pedido>)"]
  BM --> Sql["1 sola query SQL: SELECT ... WHERE id IN (...)"]
```

1. **Reemplazar `@SchemaMapping` por `@BatchMapping` en relaciones:** Spring registra automáticamente un `DataLoader` subyacente.
2. **Devolver `Map<Padre, Hijo>` completo:** Asegura correspondencia exacta para cada elemento del lote.
3. **Limitar profundidad y complejidad:** Configura `MaxQueryDepthInstrumentation` para evitar ataques de consultas anidadas infinitas (`pedido { cliente { pedidos { cliente ... } } }`).

#### Conceptos clave
- **`@BatchMapping`:** Anotación de Spring for GraphQL que agrupa resoluciones de un campo hijo en una sola llamada por lote (patrón DataLoader).
- **Query Depth Attack:** Ataque DoS en GraphQL que anida relaciones cíclicas decenas de niveles para agotar CPU y BD.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

> **Trampa común:** Devolver un `Map` en `@BatchMapping` al que le falte alguna clave si la relación es obligatoria (`!`): provoca error de resolución en GraphQL.

**Si algo falla:**
- **El campo devuelve `null` inesperadamente:** Confirma que el nombre del método Java (`productos`) o el atributo `field` coincide exactamente con `schema.graphqls`.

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

**Problema real:** Un equipo protege solo `/api/admin/**` en `SecurityFilterChain`, olvidando que la mutación `eliminarProducto` entra por `POST /graphql` accesible para cualquier usuario autenticado.

**Modelo mental:** En REST proteges puertas distintas (`/api/admin`, `/api/pedidos`); en GraphQL todos entran por la misma puerta (`/graphql`), así que colocas cerraduras (`@PreAuthorize`) en cada operación interna.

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

#### Conceptos clave
- **`@GraphQlTest`:** Slice test de Spring Boot que carga solo controladores GraphQL y el esquema `.graphqls` para probar con `GraphQlTester`.
- **`GraphQlTester`:** Cliente fluido de pruebas para ejecutar documentos GraphQL y validar rutas JSON y errores.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/test/java/com/aurora/api/graphql
```

**Paso 2 — Escribe `src/test/java/com/aurora/api/graphql/ProductoGraphQlTest.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.graphql;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.graphql.test.autoconfigure.GraphQlTest;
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

**Salida esperada:**
```text
ProductoGraphQlTest > consultaListaDeProductosSolicitandoSoloSku() PASSED
```

**Trampa común:** Asumir que porque `/graphql` devuelve HTTP `200`, no hubo errores: siempre debes inspeccionar el campo `errors` de la respuesta GraphQL.

**Si algo falla:**
- **`GraphQlTester` no disponible:** Añade `testImplementation("org.springframework.boot:spring-boot-starter-graphql-test")` en `build.gradle.kts`.

#### Ejercicio verificable 3
¿Por qué la seguridad en GraphQL se aplica con `@PreAuthorize` por método/resolver y no solo por URL en `SecurityFilterChain`?

**Respuesta esperada:** Porque todas las consultas y mutaciones entran por un único endpoint (/graphql)

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Esquema tipado (.graphqls), @QueryMapping y @MutationMapping**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **APIs flexibles con Spring for GraphQL y DataLoader** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Una entidad JPA carga una relación `@OneToMany` en un bucle fuera de transacción y falla con `LazyInitializationException` o dispara consultas N+1. ¿Cómo lo resuelves con `JOIN FETCH` o DTO?

#### Procedimiento recomendado antes de programar (APIs flexibles con Spring for GraphQL y DataLoader)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **APIs flexibles con Spring for GraphQL y DataLoader** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **APIs flexibles con Spring for GraphQL y DataLoader** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Una API REST robusta valida esquemas de entrada en el borde (DTOs), separa controladores HTTP de la lógica de dominio/servicios, mapea errores a códigos HTTP semánticos (`400`, `404`, `409`, `500`) y evita filtrar detalles internos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Envía peticiones de prueba (válida e inválida) verificando código de estado HTTP, *payload* JSON y cabeceras.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **APIs flexibles con Spring for GraphQL y DataLoader** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **APIs flexibles con Spring for GraphQL y DataLoader** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Una API REST robusta valida esquemas de entrada en el borde (DTOs), separa controladores HTTP de la lógica de dominio/servicios, mapea errores a códigos HTTP semánticos (`400`, `404`, `409`, `500`) y evita filtrar detalles internos.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Envía peticiones de prueba (válida e inválida) verificando código de estado HTTP, *payload* JSON y cabeceras.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **APIs flexibles con Spring for GraphQL y DataLoader** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **APIs flexibles con Spring for GraphQL y DataLoader** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 14](/curso/spring-boot/14) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 16](/curso/spring-boot/16).
