# Módulo 4: JPA e Hibernate con Spring Data

> Domina el acceso relacional y documental en Spring Boot con criterio de producción: entidades y repositorios derivados sin abusar de nombres gigantes, detección y solución del problema N+1, proyecciones DTO eficientes, migraciones seguras con Flyway y cuándo elegir MongoDB.

## Aprende construyendo

### Tema 1: Entidades y repositorios derivados · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- mapear una tabla relacional con `@Entity` y exponer CRUD/paginación mediante `JpaRepository`;
- entender cómo Spring Data genera proxies en tiempo de arranque a partir del nombre de cada método;
- decidir cuándo sustituir un método derivado largo por `@Query` explícita.

**Conceptos clave:** `@Entity`, `JpaRepository`, `query derivada`, `proxy de repositorio`

> **Problema real:** Un equipo nuevo escribe métodos como `findByEstadoAndClienteNombreContainingIgnoreCaseOrderByFechaDesc(...)` por todos los repositorios hasta que nadie puede leer ni refactorizar las consultas.

> **Modelo mental:** `JpaRepository` es un asistente que sabe leer nombres de métodos bien ordenados y escribir el SQL por ti; sirve excelente para pedidos cortos («busca guía por código»), pero para pedidos complejos es más claro escribir la consulta `@Query` a mano.

#### Glosario del tema

**JpaRepository**
- **Definición técnica:** Interfaz genérica de Spring Data JPA que proporciona operaciones CRUD, paginación y ejecución de consultas derivadas mediante proxies dinámicos creados en arranque.
- **En palabras sencillas:** La caja de herramientas lista para usar con la que lees, guardas y paginas entidades sin escribir cada `INSERT` o `SELECT` básico.
- **Dónde se rompe la comparación:** Un repositorio no es un permiso para exponer `@Entity` directo en tus controladores JSON ni para evitar analizar el SQL generado.
- **Ejemplo:** `Optional<Guia> findByCodigo(String codigo);`.
- **Error típico:** Encadenar seis filtros y ordenamientos dentro del nombre de un método Java en vez de escribir una `@Query` clara.

#### ► CÓMO FUNCIONA

```java
public interface GuiaRepository extends JpaRepository<Guia, Long> {
  Optional<Guia> findByCodigo(String codigo);
}
```

Al arrancar el contexto de Spring, el contenedor valida la firma `findByCodigo` contra las propiedades reales de `Guia` y construye la consulta equivalente.

> **Trampa común:** Si renombras un atributo en `@Entity Guia`, las queries derivadas rompen en el arranque del contexto; es una buena razón para preferir consultas cortas y probadas con `@DataJpaTest`.

#### Checkpoint 1.1
¿Qué ventaja tiene usar `@Query` explícita cuando necesitas filtrar por 4 condiciones combinadas?

Respuesta: Mantiene legible el nombre del método en el dominio Java y hace explícita la consulta JPQL/SQL sin nombres interminables.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Verifica firma derivada básica
Declara `Optional<Guia> findByCodigo(String codigo)` en `GuiaRepository` y pruébalo en tu proyecto Spring Boot con `spring-boot-starter-data-jpa`.

#### Ejercicio verificable 1
Intermedio. ¿Qué anotación de Spring Data JPA utilizas para escribir una consulta JPQL explícita en lugar de depender de un nombre de método derivado largo?

<details>
<summary>Ver solución comentada</summary>

`@Query("select g from ...")` permite definir explícitamente la consulta JPQL o nativa (`nativeQuery = true`) manteniendo corto y expresivo el nombre del método Java.

</details>

**Respuesta esperada:** @Query

</details>

### Tema 2: El problema N+1 y su corrección · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- identificar el antipatrón **N+1** inspeccionando las sentencias SQL ejecutadas por Hibernate;
- resolver N+1 por caso de uso usando `JOIN FETCH`, `@EntityGraph` o proyecciones;
- explicar por qué cambiar asociaciones a `FetchType.EAGER` empeora la base de datos en lugar de arreglar el problema.

**Conceptos clave:** `problema N+1`, `FetchType.LAZY`, `JOIN FETCH`, `EntityGraph`

> **Problema real:** Un listado de 100 guías tarda 4 segundos en responder en producción: por cada guía de la página, Hibernate dispara un `SELECT * FROM cliente WHERE id = ?` extra — 101 consultas para una sola pantalla.

> **Modelo mental:** El N+1 ocurre cuando vas al supermercado 1 vez para traer la lista de 100 pedidos, y luego haces 100 viajes separados en auto (uno por pedido) para preguntar el nombre de cada cliente. `JOIN FETCH` trae todo junto en un solo viaje cuando de verdad lo necesitas.

#### Glosario del tema

**problema N+1**
- **Definición técnica:** Patrón de acceso ineficiente en ORMs donde una consulta principal que retorna N registros provoca N consultas adicionales para cargar una relación asociada de forma perezosa o secundaria.
- **En palabras sencillas:** Hacer 1 consulta para traer N filas y luego repetir N consultas extra una por una para completar un dato relacionado.
- **Dónde se rompe la comparación:** Poner `@ManyToOne(fetch = FetchType.EAGER)` no evita siempre N+1 en consultas JPQL y obliga a traer siempre esa tabla incluso en pantallas donde nunca la muestras.
- **Ejemplo:** `@Query("select g from Guia g join fetch g.cliente")`.
- **Error típico:** Cambiar relaciones globales a `EAGER` en las entidades en vez de definir planes de carga por consulta.

#### ► CÓMO FUNCIONA

```mermaid
sequenceDiagram
  participant App
  participant DB
  App->>DB: SELECT * FROM guia (1 consulta)
  loop N veces (una por guía)
    App->>DB: SELECT * FROM cliente WHERE id=?
  end
```

```java
@Query("select g from Guia g join fetch g.cliente")
List<Guia> findAllConCliente();
```

> **Trampa común:** Usa `FetchType.LAZY` por defecto y activa `spring.jpa.show-sql=true` (o logging de SQL) en desarrollo para auditar cuántas consultas dispara cada endpoint real.

#### Checkpoint 2.1
Si necesitas cargar `Guia` junto con su `cliente` únicamente en el endpoint de detalle, ¿qué estrategia prefieres: `FetchType.EAGER` en la entidad o `JOIN FETCH` en esa query específica?

Respuesta: `JOIN FETCH` (o `@EntityGraph`) exclusivamente en esa consulta, manteniendo `LAZY` en la entidad.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Audita tus consultas en local
En un proyecto Spring Data JPA, habilita `spring.jpa.show-sql=true` en desarrollo, llama al listado y comprueba que con `join fetch` Hibernate emite una única sentencia `SELECT ... JOIN ...`.

#### Ejercicio verificable 2
Intermedio. ¿Qué palabra clave JPQL dentro de `@Query` fuerza la carga conjunta de la asociación `g.cliente` en una sola consulta SQL?

<details>
<summary>Ver solución comentada</summary>

`join fetch` carga la entidad raíz y su relación asociada en una sola consulta sin disparar consultas adicionales por cada elemento.

</details>

**Respuesta esperada:** join fetch

</details>

### Tema 3: Proyecciones DTO y paginación limpia · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- consultar únicamente las columnas requeridas usando **DTO projections** basadas en Java `record`;
- evitar la paginación en memoria de Hibernate (`HHH90003004: firstResult/maxResults specified with collection fetch`);
- separar modelos de lectura ligera de entidades transaccionales completas.

**Conceptos clave:** `DTO projection`, `Pageable`, `constructor expression`, `read model`

> **Problema real:** Un listado paginado hace `JOIN FETCH` sobre una colección `@OneToMany`. Hibernate no puede aplicar `LIMIT/OFFSET` en SQL de forma segura, descarga **toda la tabla completa** en RAM y recorta en memoria, tumbando el contenedor por `OutOfMemoryError`.

> **Modelo mental:** Si solo necesitas el código y destino de mil envíos para una tabla resumida, no cargues el expediente entero ni su grafo en memoria de Hibernate: pide una proyección directa de esas dos columnas en un `record`.

#### ► CÓMO FUNCIONA

```java
public record GuiaResumen(String codigo, String destino) {}

@Query("select new com.academia.GuiaResumen(g.codigo, g.destino) from Guia g")
Page<GuiaResumen> resumen(Pageable pageable);
```

> **Trampa común:** Nunca combines `JOIN FETCH` de colecciones `@OneToMany` con `Pageable`; pagina por IDs primero o usa una proyección DTO directa.

#### Checkpoint 3.1
¿Qué beneficio operativo directo aporta una proyección DTO (`select new ...`) frente a traer la `@Entity` completa en endpoints de solo lectura?

Respuesta: Evita hidratar proxies JPA innecesarios, reduce ancho de banda/memoria y permite paginación SQL nativa exacta.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Usa `record` en consultas paginadas
Declara un Java `record` plano y proyecta directamente con `select new paquete.Record(...)` recibiendo `Pageable`.

#### Ejercicio verificable 3
Intermedio. ¿Qué interfaz de Spring Data se pasa como parámetro a métodos de repositorio para devolver resultados paginados en bloques (`Page<T>`)?

<details>
<summary>Ver solución comentada</summary>

`Pageable` encapsula el número de página, tamaño y ordenamiento (`Sort`) para generar cláusulas `LIMIT`/`OFFSET` en la consulta.

</details>

**Respuesta esperada:** Pageable

</details>

### Tema 4: Migraciones versionadas con Flyway · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- organizar scripts SQL versionados en `src/main/resources/db/migration/`;
- respetar la inmutabilidad de migraciones ya aplicadas en otros entornos;
- integrar validación estricta de esquema al arrancar Spring Boot (`ddl-auto=validate`).

**Conceptos clave:** `Flyway`, `V1__`, `checksum`, `ddl-auto=validate`

> **Problema real:** Un desarrollador edita directamente `V1__create_guia.sql` después de haberse desplegado en staging. Al siguiente arranque, Flyway detecta mismatch de checksum y bloquea la aplicación en producción.

> **Modelo mental:** Cada script `V1__`, `V2__` de Flyway es un asiento contable fechado: nunca borras ni reescribes el recibo de ayer; si hoy necesitas una columna nueva, agregas un nuevo script `V2__agregar_destino.sql`.

#### ► CÓMO FUNCIONA

```sql
-- src/main/resources/db/migration/V1__create_guia.sql
CREATE TABLE guia (
  id BIGINT PRIMARY KEY,
  codigo VARCHAR(30) NOT NULL
);
```

Al arrancar Boot con `flyway-core` en el classpath y `spring.jpa.hibernate.ddl-auto=validate`, Flyway aplica scripts pendientes en orden numérico y Hibernate verifica que el esquema final coincide con tus `@Entity`.

> **Trampa común:** Nunca modifiques archivos `V*__.sql` ya ejecutados en un entorno compartido; crea siempre una nueva versión incremental.

#### Checkpoint 4.1
Si ya ejecutaste `V1__create_guia.sql` en el servidor de pruebas y necesitas agregar la columna `destino`, ¿qué debes hacer?

Respuesta: Crear un nuevo archivo `V2__add_destino.sql` con `ALTER TABLE ...` sin modificar `V1`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Estructura incremental de migración
Organiza `V1__create_guia.sql` y añade `V2__add_destino.sql` dejando `ddl-auto=validate` para evitar cambios implícitos de Hibernate.

#### Ejercicio verificable 4
Intermedio. En la convención por defecto de nombres de Flyway para migraciones versionadas (`V1__descripcion.sql`), ¿con qué símbolo doble se separa la versión de la descripción?

<details>
<summary>Ver solución comentada</summary>

Flyway exige doble guion bajo (`__`) entre el prefijo de versión (`V1`) y la descripción (`V1__create_guia.sql`).

</details>

**Respuesta esperada:** __

</details>

### Tema 5: Spring Data MongoDB: documentos vs relacional · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- decidir con criterio técnico cuándo elegir un modelo relacional vs un modelo orientado a documentos (`MongoDB`);
- mapear colecciones con `@Document` y `MongoRepository`;
- evitar el antipatrón de reproducir joins relacionales manuales en bases documentales.

**Conceptos clave:** `MongoDB`, `@Document`, `MongoRepository`, `embedding vs referencing`

> **Problema real:** Un equipo elige MongoDB para facturas e inventario muy relacionales solo «por moda», y termina programando joins lentos a mano en Java sin integridad referencial.

> **Modelo mental:** Relacional organiza información normalizada en tablas enlazadas (ideal para contabilidad, inventario e integridad estricta); documentos guarda una carpeta JSON autocontenida (ideal para catálogos heterogéneos con atributos variables por tipo de producto).

#### ► CÓMO FUNCIONA

```mermaid
flowchart LR
  R["Relacional<br/>esquema estricto, joins, ACID multi-tabla"] --- D["Documento (MongoDB)<br/>esquema flexible, lectura en 1 objeto"]
```

```java
@Document("guias")
class GuiaDoc {
  @Id String id;
  String codigo;
  Map<String, Object> attrs;
}

interface GuiaDocRepo extends MongoRepository<GuiaDoc, String> {
  Optional<GuiaDoc> findByCodigo(String codigo);
}
```

> **Trampa común:** No uses MongoDB como una base SQL sin joins; diseña los documentos según la forma exacta en que tu aplicación los consulta juntos (`embedding`).

#### Checkpoint 5.1
¿Qué tipo de escenario justifica usar un almacén documental (`MongoDB`) frente a una base relacional?

Respuesta: Catálogos o eventos con atributos variables por registro que se leen y escriben completos como una unidad autocontenida.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Compara tu modelo de acceso
Define tus 3 consultas principales: si exigen integridad transaccional multi-tabla y joins complejos, quédate en PostgreSQL/JPA; si son agregados autocontenidos con atributos dinámicos, considera `@Document` + MongoDB.

#### Resumen
- Repositorios derivados simples para CRUD rápido; `@Query` y DTOs `record` para lecturas complejas.
- Evita N+1 con `join fetch` / `@EntityGraph` y nunca uses `EAGER` como parche global.
- Versiona esquemas con Flyway (`ddl-auto=validate`) y elige SQL vs Documentos por patrones de acceso.

#### Ejercicio verificable 5
Intermedio. ¿Qué anotación de Spring Data MongoDB marca una clase Java como documento persistido en una colección?

<details>
<summary>Ver solución comentada</summary>

`@Document("nombre_coleccion")` indica la colección destino de MongoDB de forma análoga a `@Entity` / `@Table` en JPA.

</details>

**Respuesta esperada:** @Document

#### En el trabajo
Revisar los logs SQL en local, proyectar lecturas en DTOs `record` y exigir migraciones Flyway en cada pull request previene el 90% de los problemas de rendimiento y caídas de esquema en aplicaciones Spring Data.

</details>
