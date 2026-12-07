# Módulo 14: ORM con JPA e Hibernate: entidades, relaciones y problema N+1

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **ORM con JPA e Hibernate: entidades, relaciones y problema N+1**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Entidades JPA, @Id y ciclo de vida del EntityManager**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **ORM con JPA e Hibernate: entidades, relaciones y problema N+1**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Java combina tipado estático fuerte con compilación a bytecode ejecutado sobre la **JVM** (gestión automática de memoria Heap/Stack y recolección de basura). Los tipos primitivos viven por valor, mientras que las variables de objeto almacenan referencias; diseñar con interfaces, inmutabilidad y manejo explícito de excepciones previene fallos en tiempo de ejecución. En este módulo aplicas exactamente ese principio al trabajar con **ORM con JPA e Hibernate: entidades, relaciones y problema N+1**.

**Ficha conceptual (las 5 preguntas clave para ORM con JPA e Hibernate: entidades, relaciones y problema N+1):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **ORM con JPA e Hibernate: entidades, relaciones y problema N+1** dentro de `java`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **ORM con JPA e Hibernate: entidades, relaciones y problema N+1** en proyectos de java. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `java`. |
| **Por qué se aplica aquí** | Porque dominar **ORM con JPA e Hibernate: entidades, relaciones y problema N+1** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **ORM con JPA e Hibernate: entidades, relaciones y problema N+1**. |


### Tema 1: Entidades JPA, @Id y ciclo de vida del EntityManager · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- anotar una clase entidad con `@Entity`, `@Table`, `@Id` y `@GeneratedValue`
- distinguir los 4 estados de una entidad: *transient*, *managed*, *detached* y *removed*
- entender cómo el *dirty checking* de Hibernate genera `UPDATE` automáticos al hacer commit

**Problema real:** Un desarrollador usa `record` para una `@Entity` o confunde cuándo hace falta llamar a `persist()` vs `merge()`, provocando errores de mapeo o actualizaciones perdidas.

**Modelo mental:** El `EntityManager` es una libreta de seguimiento: mientras una entidad está en estado *managed* dentro de una transacción, Hibernate compara su estado al inicio y al final y genera automáticamente el `UPDATE` SQL solo para los campos que cambiaron (*dirty checking*).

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

#### Conceptos clave
- **Dirty checking:** Detección automática de cambios en entidades *managed* al cerrar la transacción para emitir el `UPDATE` sin código manual.
- **Persistence Context:** Caché de primer nivel dentro de un `EntityManager` que garantiza una sola instancia Java por fila cargada en esa transacción.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Agrega Jakarta Persistence API en `build.gradle.kts`** dentro de `dependencies {}`:

```kotlin
implementation("jakarta.persistence:jakarta.persistence-api:3.1.0")
```

Y crea la carpeta del paquete JPA:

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

**Salida esperada:**
```text
BUILD SUCCESSFUL (PedidoEntity válida para Hibernate 6 / Jakarta Persistence 3.1)
```

> **Trampa común:** Usar `equals`/`hashCode` basados en el campo `@Id` autogenerado sin cuidado: antes de `persist()`, `id` es `null` y después cambia, rompiendo `HashSet`.

**Si algo falla:**
- **`No default constructor for entity`:** Añade `protected PedidoEntity() {}` a tu clase `@Entity`.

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

**Problema real:** Al cargar una lista de 500 líneas de pedido, JPA dispara 500 consultas extra innecesarias a la tabla `pedidos` porque `@ManyToOne` quedó en modo `EAGER`.

**Modelo mental:** `LAZY` significa «trae los hijos solo si te los pido explícitamente en esta consulta»; `EAGER` significa «trae siempre todo el árbol relacionado aunque solo quieras contar filas».

#### Cómo funciona

```mermaid
flowchart LR
  Ped["PedidoEntity (1)"] -->|"OneToMany(mappedBy='pedido', LAZY)"| Lin["LineaEntity (N)"]
  Lin -->|"@ManyToOne(fetch = FetchType.LAZY)"| Ped
```

1. **Fijar `FetchType.LAZY` en todo `@ManyToOne`:** Es una regla de oro en cualquier proyecto Hibernate profesional.
2. **Proyectar a DTO dentro de la transacción:** Mapea las entidades a un `record` DTO antes de cerrar el `EntityManager` para evitar `LazyInitializationException`.
3. **Evitar `CascadeType.ALL` en `@ManyToOne`:** Borrar una línea jamás debe borrar el pedido padre; `cascade` solo va del padre hacia sus hijos dependientes.

#### Conceptos clave
- **`FetchType.LAZY`:** Estrategia que retrasa la carga de asociaciones hasta que la consulta o código las solicita explícitamente.
- **`LazyInitializationException`:** Excepción lanzada cuando accedes a una relación `LAZY` después de que se cerró la sesión/`EntityManager`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Agrega Jakarta Persistence API en `build.gradle.kts`** dentro de `dependencies {}`:

```kotlin
implementation("jakarta.persistence:jakarta.persistence-api:3.1.0")
```

Y crea la carpeta del paquete JPA:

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

**Salida esperada:**
```text
BUILD SUCCESSFUL (relación ManyToOne configurada en modo LAZY)
```

> **Trampa común:** Activar `open-in-view=true` para esconder `LazyInitializationException`: mantiene conexiones de base de datos abiertas mientras se renderiza la respuesta HTTP, agotando el pool en producción.

**Si algo falla:**
- **`LazyInitializationException`:** Carga la asociación explícitamente en la consulta JPQL con `JOIN FETCH` dentro de la transacción.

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

**Problema real:** Una pantalla que en tu portátil con 5 pedidos tardaba 12 ms pasa a tardar 4 segundos en producción con 800 pedidos por ejecutar 801 queries secuenciales.

**Modelo mental:** El problema N+1 es ir al supermercado a comprar una lista de 50 ingredientes haciendo 50 viajes en coche de uno en uno; `JOIN FETCH` mete todos los ingredientes en un solo viaje.

#### Cómo funciona

```mermaid
flowchart LR
  Bad["Sin JOIN FETCH: 1 query pedidos + 100 queries líneas = 101 viajes"] -.-> Slow["Latencia alta"]
  Good["Con JOIN FETCH: 1 sola query SQL con JOIN"] --> Fast["Latencia mínima"]
```

1. **Medir siempre el número de queries:** Habilita estadísticas SQL en tests para detectar regresiones N+1 antes de desplegar.
2. **Aplicar `JOIN FETCH` para grafos pequeños:** `SELECT DISTINCT p FROM PedidoEntity p JOIN FETCH p.lineas WHERE p.codigo = :cod` carga todo en 1 SQL.
3. **Usar proyección DTO para listados paginados:** `SELECT new com.aurora.jpa.PedidoResumen(p.codigo, p.totalCentavos) FROM PedidoEntity p` evita cargar entidades pesadas y el *dirty checking*.

#### Conceptos clave
- **Problema N+1:** Antipatrón ORM donde 1 consulta inicial trae N filas y luego se ejecutan N consultas adicionales para cargar una relación de cada fila.
- **Proyección DTO (`SELECT new`):** Consulta JPQL que instancia directamente un `record` liviano sin registrar entidades en el Persistence Context.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Agrega Jakarta Persistence API en `build.gradle.kts`** dentro de `dependencies {}`:

```kotlin
implementation("jakarta.persistence:jakarta.persistence-api:3.1.0")
```

Y crea la carpeta del paquete JPA:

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

**Salida esperada:**
```text
BUILD SUCCESSFUL (proyección JPQL sin N+1 lista)
```

**Trampa común:** Combinar `JOIN FETCH` sobre una colección `@OneToMany` junto con `.setMaxResults(20)`: Hibernate avisa `HHH90003004: firstResult/maxResults specified with collection fetch; applying in memory` y trae TODA la tabla a RAM.

**Si algo falla:**
- **`Unable to locate appropriate constructor` en `SELECT new`:** Verifica que el nombre completo del `record` (con `$` si es anidado) y el orden exacto de tipos coincidan con la cláusula `SELECT`.

#### Ejercicio verificable 3
Si una consulta carga 50 pedidos y luego un bucle dispara 1 consulta por cada pedido para leer sus líneas, ¿cuántas consultas SQL en total se ejecutaron?

**Respuesta esperada:** 51 consultas (1 inicial + 50 adicionales: problema N+1)

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Entidades JPA, @Id y ciclo de vida del EntityManager**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **ORM con JPA e Hibernate: entidades, relaciones y problema N+1** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Mientras recorres una `List<Pedido>` con `for (Pedido p : pedidos)` llamas `pedidos.remove(p)` y salta `ConcurrentModificationException`. ¿Cómo eliminas de forma segura?

#### Procedimiento recomendado antes de programar (ORM con JPA e Hibernate: entidades, relaciones y problema N+1)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **ORM con JPA e Hibernate: entidades, relaciones y problema N+1** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **ORM con JPA e Hibernate: entidades, relaciones y problema N+1** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **ORM con JPA e Hibernate: entidades, relaciones y problema N+1** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **ORM con JPA e Hibernate: entidades, relaciones y problema N+1** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **ORM con JPA e Hibernate: entidades, relaciones y problema N+1** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **ORM con JPA e Hibernate: entidades, relaciones y problema N+1** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 13](/curso/java/13) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 15](/curso/java/15).
