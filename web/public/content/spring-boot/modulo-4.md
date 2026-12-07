# Módulo 4: Spring Data JPA: repositorios, paginación y solución al problema N+1

## Aprende construyendo

### Tema 1: JpaRepository, consultas derivadas y open-in-view: false · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- declarar interfaces `JpaRepository<Entidad, Long>` sin escribir implementaciones repetitivas
- desactivar `spring.jpa.open-in-view: false` desde el día uno para evitar conexiones colgadas
- combinar `@Query` explícito con nombres claros cuando el nombre derivado se vuelve ilegible

**Problema real:** Un desarrollador deja `open-in-view: true` (el defecto histórico de Spring Boot) y la aplicación mantiene conexiones a PostgreSQL abiertas durante todo el envío de JSON al navegador.

**Modelo mental:** Spring Data JPA es un asistente que escribe por ti el código repetitivo de `EntityManager`, pero tú sigues siendo el capitán responsable del SQL que sale hacia la base de datos.

#### Cómo funciona

```mermaid
flowchart LR
  Int["interface PedidoRepository extends JpaRepository"] --> Proxy["Spring Data genera implementación"]
  Proxy --> EM["EntityManager / Hibernate"]
  EM --> DB["PostgreSQL / H2"]
```

1. **Fijar `open-in-view: false` y `ddl-auto: validate`:** Protege el pool de conexiones y delega el esquema a Flyway.
2. **Escribir métodos derivados cortos:** `Optional<Pedido> findByCodigo(String codigo);` es claro; si pasas de 2 condiciones usa `@Query`.
3. **Usar `@Query` con parámetros nombrados:** Hace evidente qué SQL/JPQL se ejecutará.

#### Conceptos clave
- **`JpaRepository`:** Interfaz de Spring Data que provee CRUD, ordenación y paginación sobre una entidad JPA.
- **`open-in-view`:** Filtro de Spring que mantiene la sesión Hibernate abierta durante toda la petición HTTP; debe desactivarse (`false`) en APIs serias.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Añade Spring Data JPA** en `build.gradle.kts` (`implementation("org.springframework.boot:spring-boot-starter-data-jpa")`), crea la carpeta y escribe la entidad `src/main/java/com/aurora/api/pedidos/Pedido.java`:

```bash
mkdir -p src/main/java/com/aurora/api/pedidos
```

```java
package com.aurora.api.pedidos;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "pedidos")
public class Pedido {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 32)
    private String codigo;

    @Column(nullable = false, length = 24)
    private String estado;

    @Column(name = "total_centavos", nullable = false)
    private long totalCentavos;

    @ElementCollection
    @CollectionTable(name = "lineas_pedido", joinColumns = @JoinColumn(name = "pedido_id"))
    @Column(name = "sku")
    private List<String> lineas = new ArrayList<>();

    protected Pedido() {}

    public Pedido(String codigo, String estado, long totalCentavos) {
        this.codigo = codigo;
        this.estado = estado;
        this.totalCentavos = totalCentavos;
    }

    public Long getId() { return id; }
    public String getCodigo() { return codigo; }
    public String getEstado() { return estado; }
    public long getTotalCentavos() { return totalCentavos; }
    public List<String> getLineas() { return lineas; }
}
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/pedidos/PedidoRepository.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.pedidos;

import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface PedidoRepository extends JpaRepository<Pedido, Long> {
    record ResumenPedido(String codigo, String estado, long totalCentavos) {}

    Optional<Pedido> findByCodigo(String codigo);

    @Query("""
        SELECT new com.aurora.api.pedidos.PedidoRepository$ResumenPedido(p.codigo, p.estado, p.totalCentavos)
        FROM Pedido p WHERE p.estado = :estado
        """)
    Page<ResumenPedido> listarPorEstado(String estado, Pageable pageable);
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew compileJava
```

`listarPorEstado` devuelve una `Page<ResumenPedido>` trayendo solo 3 columnas en vez de entidades enteras y sin abrir relaciones perezosas innecesarias.

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

> **Trampa común:** Usar nombres derivados monstruosos como `findByEstadoAndClienteEmailContainingIgnoreCaseOrderByCreadoEnDesc`: reemplázalo siempre por un `@Query` claro.

**Si algo falla:**
- **`PropertyReferenceException` al arrancar:** El nombre del método derivado no coincide con ningún campo Java de la clase `Pedido`.

#### Ejercicio verificable 1
¿Por qué es buena práctica configurar `spring.jpa.open-in-view: false` en APIs Spring Boot?

**Respuesta esperada:** Para no retener conexiones de base de datos abiertas durante la serialización HTTP y detectar cargas LAZY accidentales en desarrollo

</details>

### Tema 2: Paginación segura con Pageable y ordenación validada · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- recibir `Pageable` acotando tamaño máximo de página para evitar ataques de `size=1000000`
- validar campos permitidos de ordenación (`sort`) frente a errores o escaneos sin índice
- devolver una respuesta paginada limpia en JSON sin exponer internos de `PageImpl`

**Problema real:** Un cliente envía `?page=0&size=999999` a un endpoint paginado y deja sin memoria a la API.

**Modelo mental:** Paginar con límites es como entregar un libro capítulo por capítulo con un tope máximo de 50 páginas por envío (`max-page-size: 50`), nunca la biblioteca entera de golpe.

#### Cómo funciona

```mermaid
flowchart LR
  Req["GET /api/pedidos?page=0&size=20"] --> Cap["Clamp size <= 50 + Sort validado"]
  Cap --> Repo["pedidoRepo.listarPorEstado(estado, pageable)"]
  Repo --> Res["record PaginaRes(items, page, totalElementos)"]
```

1. **Fijar límite global en `application.yml`:** `spring.data.web.pageable.max-page-size: 50` protege todos los endpoints.
2. **Envolver `Page<T>` en un `record PaginaRes<T>`:** Evita advertencias de serialización inestable de `PageImpl` y entrega un contrato JSON estable.
3. **Incluir índice SQL en las columnas de filtro + orden:** Paginar con `ORDER BY id DESC` respaldado por índice mantiene tiempos constantes.

#### Conceptos clave
- **`Pageable`:** Abstracción de Spring Data que encapsula número de página (`page`), tamaño (`size`) y orden (`Sort`).
- **`Slice<T>`:** Alternativa ligera a `Page<T>` que indica si hay página siguiente (`hasNext()`) sin ejecutar `SELECT COUNT(*)`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p src/main/java/com/aurora/api/pedidos
```

```java
package com.aurora.api.pedidos;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "pedidos")
public class Pedido {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 32)
    private String codigo;

    @Column(nullable = false, length = 24)
    private String estado;

    @Column(name = "total_centavos", nullable = false)
    private long totalCentavos;

    @ElementCollection
    @CollectionTable(name = "lineas_pedido", joinColumns = @JoinColumn(name = "pedido_id"))
    @Column(name = "sku")
    private List<String> lineas = new ArrayList<>();

    protected Pedido() {}

    public Pedido(String codigo, String estado, long totalCentavos) {
        this.codigo = codigo;
        this.estado = estado;
        this.totalCentavos = totalCentavos;
    }

    public Long getId() { return id; }
    public String getCodigo() { return codigo; }
    public String getEstado() { return estado; }
    public long getTotalCentavos() { return totalCentavos; }
    public List<String> getLineas() { return lineas; }
}
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/pedidos/PaginaRes.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.pedidos;

import java.util.List;
import org.springframework.data.domain.Page;

public record PaginaRes<T>(List<T> items, int pagina, int tamano, long totalElementos, int totalPaginas) {
    public static <T> PaginaRes<T> desde(Page<T> page) {
        return new PaginaRes<>(
            page.getContent(),
            page.getNumber(),
            page.getSize(),
            page.getTotalElements(),
            page.getTotalPages()
        );
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew compileJava
```

`PaginaRes.desde(page)` convierte cualquier `Page<T>` en un JSON limpio, predecible y estable aunque actualices de versión de Spring Data.

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

> **Trampa común:** Devolver `Page<Entidad>` directamente en el controlador exponiendo la estructura interna cambiante de `PageImpl` y las entidades JPA completas.

**Si algo falla:**
- **`InvalidDataAccessApiUsageException` por `sort=campoInexistente`:** Valida los nombres de campo permitidos antes de construir `PageRequest.of(...)`.

#### Ejercicio verificable 2
¿Qué ventaja tiene usar `Slice<T>` en lugar de `Page<T>` cuando solo necesitas saber si existe una página siguiente?

**Respuesta esperada:** Evita ejecutar la consulta adicional SELECT COUNT(*) sobre toda la tabla

</details>

### Tema 3: Erradicar el problema N+1 con @EntityGraph y verificación SQL · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- diagnosticar N+1 activando `spring.jpa.show-sql` o estadísticas de Hibernate en pruebas
- cargar asociaciones necesarias en una sola consulta con `@EntityGraph(attributePaths = ...)`
- decidir entre `@EntityGraph`, `JOIN FETCH` y proyección DTO según el caso de uso

**Problema real:** Al mostrar el detalle de 20 pedidos con sus líneas, el log revela 21 sentencias `SELECT` en lugar de 1.

**Modelo mental:** `@EntityGraph(attributePaths = {"lineas"})` es una nota pegada al método del repositorio: «para esta pantalla concreta, trae los pedidos junto con sus líneas en un solo `LEFT JOIN`».

#### Cómo funciona

```mermaid
flowchart LR
  Meth["@EntityGraph(attributePaths = {'lineas'}) findConLineasByCodigo(...)"] --> Sql["1 sola query LEFT JOIN pedidos + lineas"]
```

1. **Mantener todas las relaciones en `LAZY`:** Nunca pongas `EAGER` en la entidad para "arreglar" una pantalla.
2. **Usar `@EntityGraph` solo donde necesitas el grafo:** Permite que otros métodos del mismo repositorio sigan siendo livianos.
3. **Verificar el conteo de queries en test:** Una aserción en `@DataJpaTest` garantiza que nadie vuelva a introducir N+1.

#### Conceptos clave
- **`@EntityGraph`:** Anotación de Spring Data JPA que instruye a Hibernate a cargar en una sola consulta `JOIN` las asociaciones especificadas.
- **`LEFT JOIN FETCH`:** Cláusula JPQL equivalente para inicializar relaciones `LAZY` en un único viaje a base de datos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p src/main/java/com/aurora/api/pedidos
```

```java
package com.aurora.api.pedidos;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "pedidos")
public class Pedido {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 32)
    private String codigo;

    @Column(nullable = false, length = 24)
    private String estado;

    @Column(name = "total_centavos", nullable = false)
    private long totalCentavos;

    @ElementCollection
    @CollectionTable(name = "lineas_pedido", joinColumns = @JoinColumn(name = "pedido_id"))
    @Column(name = "sku")
    private List<String> lineas = new ArrayList<>();

    protected Pedido() {}

    public Pedido(String codigo, String estado, long totalCentavos) {
        this.codigo = codigo;
        this.estado = estado;
        this.totalCentavos = totalCentavos;
    }

    public Long getId() { return id; }
    public String getCodigo() { return codigo; }
    public String getEstado() { return estado; }
    public long getTotalCentavos() { return totalCentavos; }
    public List<String> getLineas() { return lineas; }
}
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/pedidos/PedidoDetalleRepository.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.pedidos;

import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PedidoDetalleRepository extends JpaRepository<Pedido, Long> {
    @EntityGraph(attributePaths = {"lineas"})
    Optional<Pedido> findDetalladoByCodigo(String codigo);
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew compileJava
```

Al invocar `findDetalladoByCodigo("PED-1")`, Hibernate emite un único `SELECT` con `LEFT JOIN lineas_pedido`, evitando por completo `LazyInitializationException` y el N+1.

**Salida esperada:**
```text
BUILD SUCCESSFUL (1 consulta SQL con LEFT JOIN al invocar findDetalladoByCodigo)
```

**Trampa común:** Poner `@EntityGraph` cargando dos colecciones `@OneToMany` simultáneamente (`{"lineas", "pagos"}`): Hibernate lanza `MultipleBagFetchException` por producto cartesiano.

**Si algo falla:**
- **`MultipleBagFetchException`:** Carga una colección en la primera consulta y la segunda en una consulta separada dentro de la misma transacción.

#### Ejercicio verificable 3
¿Qué anotación de Spring Data JPA permite cargar una relación `LAZY` específica en un solo `JOIN` solo para un método del repositorio?

**Respuesta esperada:** @EntityGraph(attributePaths = ...)

</details>

#### Detecta el error
Un método `@Transactional` captura la excepción `RuntimeException` con `try/catch` sin relanzarla ni marcar rollback, y los cambios parciales quedan guardados. Explica por qué.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Spring Data JPA: repositorios, paginación y solución al problema N+1** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** Acotar `max-page-size` y validar los campos de `Sort` evita consultas sin índice o agotamiento de memoria (`OutOfMemoryError`).
- **Paso 1 · Desarrollo paso a paso:** 1. Envía una petición con `size=999999` o `sort=campoInvalido` y lee el mensaje exacto del error.
2. Añade una lista blanca de campos ordenables antes de construir `PageRequest.of(...)`.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica en los logs SQL que el `LIMIT` aplicado no supera el máximo permitido y que `sort` inválido responde `400 Bad Request`.

</details>

