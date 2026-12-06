# Módulo 14: ORM con JPA e Hibernate: entidades, relaciones y problema N+1

> **De dónde venimos:** En el [Módulo 13: JDBC, DAO y transacciones](/curso/java/13) dejaste listo en `~/labs/java/tienda-aurora`: *ProductoDao JDBC con PreparedStatement parametrizado y transferencia de stock atómica con commit y rollback*. Seguimos trabajando dentro de **la misma carpeta `~/labs/java/tienda-aurora`** de **Tienda Aurora Java (tienda-aurora)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **ORM con JPA e Hibernate: entidades, relaciones y problema N+1**.

## Aprende construyendo

### Tema 1: Entidades JPA, @Id y ciclo de vida del EntityManager · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- anotar una clase entidad con `@Entity`, `@Table`, `@Id` y `@GeneratedValue`
- distinguir los 4 estados de una entidad: *transient*, *managed*, *detached* y *removed*
- entender cómo el *dirty checking* de Hibernate genera `UPDATE` automáticos al hacer commit

> **Antes de empezar:** JPA (*Jakarta Persistence*) es la especificación estándar de mapeo objeto-relacional (ORM) y **Hibernate** es su implementación más usada. Por debajo, JPA sigue ejecutando SQL sobre JDBC (Módulo 13).

> **Problema real:** Un desarrollador usa `record` para una `@Entity` o confunde cuándo hace falta llamar a `persist()` vs `merge()`, provocando errores de mapeo o actualizaciones perdidas.

> **Modelo mental:** El `EntityManager` es una libreta de seguimiento: mientras una entidad está en estado *managed* dentro de una transacción, Hibernate compara su estado al inicio y al final y genera automáticamente el `UPDATE` SQL solo para los campos que cambiaron (*dirty checking*).

#### Cómo funciona

```mermaid
flowchart LR
  New["new Pedido() (Transient)"] -->|"persist()"| Man["Managed (en EntityManager)"]
  Man -->|"commit / close"| Det["Detached (fuera de sesión)"]
  Man -->|"remove()"| Rem["Removed (DELETE en commit)"]
```

1. **Incluir constructor vacío `protected`:** Hibernate instancia entidades mediante reflexión y requiere un constructor sin argumentos.
2. **Evitar `record` como `@Entity`:** Las entidades tienen identidad mutable y proxies; usa `class` para `@Entity` y `record` para DTOs de lectura.
3. **Configurar `ddl-auto` seguro:** En pruebas locales sirve `create-drop`, pero en producción usa siempre migraciones (Flyway) con `validate`.

#### Glosario del tema
- **Dirty checking:** Detección automática de cambios en entidades *managed* al cerrar la transacción para emitir el `UPDATE` sin código manual.
- **Persistence Context:** Caché de primer nivel dentro de un `EntityManager` que garantiza una sola instancia Java por fila cargada en esa transacción.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `src/main/java/com/aurora/jpa/PedidoEntity.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/java/tienda-aurora`: `build.gradle.kts` · Comando para probarlo: `gradle compileJava`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora/jpa
```

**Paso 2 — Escribe `src/main/java/com/aurora/jpa/PedidoEntity.java`** dentro de `~/labs/java/tienda-aurora`:

```java
package com.aurora.jpa;

import jakarta.persistence.*;

@Entity
@Table(name = "pedidos")
public class PedidoEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 32)
    private String codigo;

    @Column(nullable = false)
    private long totalCentavos;

    protected PedidoEntity() {} // requerido por JPA

    public PedidoEntity(String codigo, long totalCentavos) {
        this.codigo = codigo;
        this.totalCentavos = totalCentavos;
    }

    public Long getId() { return id; }
    public String getCodigo() { return codigo; }
    public long getTotalCentavos() { return totalCentavos; }
    public void actualizarTotal(long nuevoTotal) { this.totalCentavos = nuevoTotal; }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
gradle compileJava
```

El constructor `protected PedidoEntity()` permite que Hibernate cree proxies sin exponer un constructor sin validar a otros paquetes. `actualizarTotal` disparará un `UPDATE` automático en una transacción activa.

> **Salida esperada:**
> ```text
> BUILD SUCCESSFUL (PedidoEntity válida para Hibernate 6 / Jakarta Persistence 3.1)
> ```

> **Trampa común:** Usar `equals`/`hashCode` basados en el campo `@Id` autogenerado sin cuidado: antes de `persist()`, `id` es `null` y después cambia, rompiendo `HashSet`.

> **Si algo falla:**
> - **`No default constructor for entity`:** Añade `protected PedidoEntity() {}` a tu clase `@Entity`.

> **Dudas frecuentes:**
> - *¿Cuándo conviene JDBC puro frente a JPA?* JDBC es ideal para reportes analíticos masivos o SQL muy específico; JPA brilla en CRUD de grafos de entidades con reglas transaccionales.

#### Ejercicio verificable 1
¿Por qué JPA no permite usar un `record` de Java como clase `@Entity`?

**Respuesta esperada:** Porque las entidades JPA requieren constructor sin argumentos y campos mutables/proxies para su ciclo de vida

</details>

### Tema 2: Relaciones (@ManyToOne / @OneToMany) y FetchType.LAZY por defecto · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- marcar siempre `@ManyToOne(fetch = FetchType.LAZY)` porque JPA lo deja `EAGER` por defecto
- mantener sincronizados ambos lados de una relación bidireccional con métodos auxiliares
- comprender qué causa `LazyInitializationException` y cómo evitarla con diseño limpio

> **Antes de empezar:** En JPA `@OneToMany` es `LAZY` por defecto, pero `@ManyToOne` y `@OneToOne` son **`EAGER`** por defecto: cargan tablas relacionadas aunque nunca las uses.

> **Problema real:** Al cargar una lista de 500 líneas de pedido, JPA dispara 500 consultas extra innecesarias a la tabla `pedidos` porque `@ManyToOne` quedó en modo `EAGER`.

> **Modelo mental:** `LAZY` significa «trae los hijos solo si te los pido explícitamente en esta consulta»; `EAGER` significa «trae siempre todo el árbol relacionado aunque solo quieras contar filas».

#### Cómo funciona

```mermaid
flowchart LR
  Ped["PedidoEntity (1)"] -->|"OneToMany(mappedBy='pedido', LAZY)"| Lin["LineaEntity (N)"]
  Lin -->|"@ManyToOne(fetch = FetchType.LAZY)"| Ped
```

1. **Fijar `FetchType.LAZY` en todo `@ManyToOne`:** Es una regla de oro en cualquier proyecto Hibernate profesional.
2. **Proyectar a DTO dentro de la transacción:** Mapea las entidades a un `record` DTO antes de cerrar el `EntityManager` para evitar `LazyInitializationException`.
3. **Evitar `CascadeType.ALL` en `@ManyToOne`:** Borrar una línea jamás debe borrar el pedido padre; `cascade` solo va del padre hacia sus hijos dependientes.

#### Glosario del tema
- **`FetchType.LAZY`:** Estrategia que retrasa la carga de asociaciones hasta que la consulta o código las solicita explícitamente.
- **`LazyInitializationException`:** Excepción lanzada cuando accedes a una relación `LAZY` después de que se cerró la sesión/`EntityManager`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `src/main/java/com/aurora/jpa/LineaEntity.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/java/tienda-aurora`: `build.gradle.kts` · Comando para probarlo: `gradle compileJava`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora/jpa
```

**Paso 2 — Escribe `src/main/java/com/aurora/jpa/LineaEntity.java`** dentro de `~/labs/java/tienda-aurora`:

```java
package com.aurora.jpa;

import jakarta.persistence.*;

@Entity
@Table(name = "lineas_pedido")
public class LineaEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "pedido_id", nullable = false)
    private PedidoEntity pedido;

    @Column(nullable = false, length = 20)
    private String sku;

    @Column(nullable = false)
    private int cantidad;

    protected LineaEntity() {}

    public LineaEntity(PedidoEntity pedido, String sku, int cantidad) {
        this.pedido = pedido;
        this.sku = sku;
        this.cantidad = cantidad;
    }

    public String getSku() { return sku; }
    public int getCantidad() { return cantidad; }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
gradle compileJava
```

`@ManyToOne(fetch = FetchType.LAZY, optional = false)` evita consultas ocultas y declara que toda línea pertenece obligatoriamente a un `pedido_id` no nulo.

> **Salida esperada:**
> ```text
> BUILD SUCCESSFUL (relación ManyToOne configurada en modo LAZY)
> ```

> **Trampa común:** Activar `open-in-view=true` para esconder `LazyInitializationException`: mantiene conexiones de base de datos abiertas mientras se renderiza la respuesta HTTP, agotando el pool en producción.

> **Si algo falla:**
> - **`LazyInitializationException`:** Carga la asociación explícitamente en la consulta JPQL con `JOIN FETCH` dentro de la transacción.

> **Dudas frecuentes:**
> - *¿Siempre necesito relaciones bidireccionales?* No: muchas veces una relación unidireccional `@ManyToOne` en el lado hijo es más simple y eficiente.

#### Ejercicio verificable 2
¿Cuál es el modo de carga (`FetchType`) por defecto de `@ManyToOne` en JPA y a cuál debemos cambiarlo siempre?

**Respuesta esperada:** Por defecto es EAGER y debemos cambiarlo explícitamente a FetchType.LAZY

</details>

### Tema 3: El problema N+1 y su solución con JOIN FETCH y proyecciones DTO · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- identificar el problema N+1 activando el log SQL de Hibernate
- resolverlo en una sola consulta usando `JOIN FETCH` en JPQL o `@EntityGraph`
- usar proyecciones directas a `record` DTO (`SELECT new ...`) para listados de solo lectura

> **Antes de empezar:** Con relaciones `LAZY`, si haces `SELECT p FROM PedidoEntity p` (1 consulta que trae 100 pedidos) y luego en un bucle lees `p.getLineas()`, Hibernate dispara **100 consultas extra** (1 + N = 101 viajes a la BD).

> **Problema real:** Una pantalla que en tu portátil con 5 pedidos tardaba 12 ms pasa a tardar 4 segundos en producción con 800 pedidos por ejecutar 801 queries secuenciales.

> **Modelo mental:** El problema N+1 es ir al supermercado a comprar una lista de 50 ingredientes haciendo 50 viajes en coche de uno en uno; `JOIN FETCH` mete todos los ingredientes en un solo viaje.

#### Cómo funciona

```mermaid
flowchart LR
  Bad["Sin JOIN FETCH: 1 query pedidos + 100 queries líneas = 101 viajes"] -.-> Slow["Latencia alta"]
  Good["Con JOIN FETCH: 1 sola query SQL con JOIN"] --> Fast["Latencia mínima"]
```

1. **Medir siempre el número de queries:** Habilita estadísticas SQL en tests para detectar regresiones N+1 antes de desplegar.
2. **Aplicar `JOIN FETCH` para grafos pequeños:** `SELECT DISTINCT p FROM PedidoEntity p JOIN FETCH p.lineas WHERE p.codigo = :cod` carga todo en 1 SQL.
3. **Usar proyección DTO para listados paginados:** `SELECT new com.aurora.jpa.PedidoResumen(p.codigo, p.totalCentavos) FROM PedidoEntity p` evita cargar entidades pesadas y el *dirty checking*.

#### Glosario del tema
- **Problema N+1:** Antipatrón ORM donde 1 consulta inicial trae N filas y luego se ejecutan N consultas adicionales para cargar una relación de cada fila.
- **Proyección DTO (`SELECT new`):** Consulta JPQL que instancia directamente un `record` liviano sin registrar entidades en el Persistence Context.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `src/main/java/com/aurora/jpa/ConsultasPedido.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/java/tienda-aurora`: `build.gradle.kts` · Comando para probarlo: `gradle compileJava`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora/jpa
```

**Paso 2 — Escribe `src/main/java/com/aurora/jpa/ConsultasPedido.java`** dentro de `~/labs/java/tienda-aurora`:

```java
package com.aurora.jpa;

import jakarta.persistence.EntityManager;
import java.util.List;

public class ConsultasPedido {
    public record PedidoResumen(String codigo, long totalCentavos) {}

    public List<PedidoResumen> listarResumenes(EntityManager em, int limite) {
        return em.createQuery(
            "SELECT new com.aurora.jpa.ConsultasPedido$PedidoResumen(p.codigo, p.totalCentavos) " +
            "FROM PedidoEntity p ORDER BY p.id DESC",
            PedidoResumen.class
        ).setMaxResults(limite).getResultList();
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
gradle compileJava
```

`SELECT new ...` pide a PostgreSQL/H2 únicamente las dos columnas `codigo` y `total_centavos`, saltándose el *dirty checking* de Hibernate y devolviendo `record`s inmutables.

> **Salida esperada:**
> ```text
> BUILD SUCCESSFUL (proyección JPQL sin N+1 lista)
> ```

> **Trampa común:** Combinar `JOIN FETCH` sobre una colección `@OneToMany` junto con `.setMaxResults(20)`: Hibernate avisa `HHH90003004: firstResult/maxResults specified with collection fetch; applying in memory` y trae TODA la tabla a RAM.

> **Si algo falla:**
> - **`Unable to locate appropriate constructor` en `SELECT new`:** Verifica que el nombre completo del `record` (con `$` si es anidado) y el orden exacto de tipos coincidan con la cláusula `SELECT`.

> **Dudas frecuentes:**
> - *¿Cómo pagino un pedido con líneas sin paginar en memoria?* Haz 2 consultas limpias: primero pagina solo los IDs de `Pedido`, y segundo haz `WHERE p.id IN (:ids)` con `JOIN FETCH`.

#### Ejercicio verificable 3
Si una consulta carga 50 pedidos y luego un bucle dispara 1 consulta por cada pedido para leer sus líneas, ¿cuántas consultas SQL en total se ejecutaron?

**Respuesta esperada:** 51 consultas (1 inicial + 50 adicionales: problema N+1)

</details>

> **Hacia dónde vamos:** Ya tienes listo *Entidades Pedido y LineaPedidoEntity con FetchType.LAZY y consulta JPQL con JOIN FETCH sin N+1* dentro de `~/labs/java/tienda-aurora`. En el [Módulo 15: Patrones de diseño](/curso/java/15) continuaremos sobre estos mismos archivos para avanzar a **Patrones de diseño en Java moderno**.
