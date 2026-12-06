# Módulo 3: Persistencia SQL con JdbcClient, Flyway y @Transactional

> **De dónde venimos:** En el [Módulo 2: Spring Web MVC y DTOs](/curso/spring-boot/2) dejaste listo en `~/labs/spring-boot/aurora-api`: *API REST CRUD de productos (/api/productos) validada con @Valid y manejo global de errores ProblemDetail*. Seguimos trabajando dentro de **la misma carpeta `~/labs/spring-boot/aurora-api`** de **Tienda Aurora API (aurora-api)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Persistencia SQL con JdbcClient, Flyway y @Transactional**.

## Aprende construyendo

### Tema 1: Migraciones versionadas e inmutables con Flyway · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- versionar el esquema SQL en `src/main/resources/db/migration/V1__init.sql`
- comprender por qué nunca debes editar una migración ya aplicada en producción (checksum de Flyway)
- evolucionar tablas con scripts incrementales `V2__...sql` reproducibles en cualquier entorno

> **Antes de empezar:** Crear tablas a mano en pgAdmin hace imposible reproducir el esquema en otro equipo o en pruebas automáticas. **Flyway** aplica scripts SQL versionados automáticamente al arrancar Spring Boot.

> **Problema real:** Un desarrollador añade una columna a mano en el servidor de pruebas, olvida avisar y el despliegue a producción falla porque la columna no existe.

> **Modelo mental:** Flyway es Git para tu base de datos: lleva un registro interno (`flyway_schema_history`) con el checksum de cada script `V1`, `V2`, `V3` y aplica únicamente los que faltan en orden estricto.

#### Cómo funciona

```mermaid
flowchart LR
  App["Arranque Spring Boot"] --> Fly["Flyway lee db/migration/V1__init.sql"]
  Fly --> Hist{"¿Ya en flyway_schema_history?"}
  Hist -->|"No"| Exec["Ejecuta SQL + guarda checksum"]
  Hist -->|"Sí"| Check["Valida checksum y continúa"]
```

1. **Añadir dependencias:** `spring-boot-starter-jdbc`, `flyway-core` y el driver (`h2` para pruebas rápidas o `postgresql`).
2. **Seguir la convención de nombres:** `V1__crear_tabla_productos.sql` (con **doble guion bajo `__`** entre versión y descripción).
3. **Tratar migraciones aplicadas como inmutables:** Para corregir un error en `V1` ya desplegado, crea siempre `V2__corregir_columna.sql`.

#### Glosario del tema
- **Migración Flyway:** Script SQL versionado (`V<num>__<desc>.sql`) ejecutado exactamente una vez en orden por Flyway.
- **Checksum:** Huella criptográfica del archivo SQL que Flyway verifica para detectar ediciones indebidas a scripts históricos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `src/main/resources/db/migration/V1__init.sql` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `./gradlew bootRun`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/resources/db/migration
```

**Paso 2 — Escribe `src/main/resources/db/migration/V1__init.sql`** dentro de `~/labs/spring-boot/aurora-api`:

```sql
CREATE TABLE productos (
    sku VARCHAR(32) PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    precio_centavos BIGINT NOT NULL CHECK (precio_centavos > 0),
    stock INT NOT NULL CHECK (stock >= 0)
);

INSERT INTO productos (sku, nombre, precio_centavos, stock)
VALUES ('CAF-001', 'Café Aurora', 1490, 25);
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew bootRun
```

Las restricciones `PRIMARY KEY` y `CHECK (stock >= 0)` protegen la integridad directamente dentro del motor SQL incluso si alguien accede fuera de la API.

> **Salida esperada:**
> ```text
> Successfully applied 1 migration to schema "PUBLIC", now at version v1
> ```

> **Trampa común:** Poner un solo guion bajo (`V1_init.sql`) en vez de doble guion bajo (`V1__init.sql`): Flyway ignora el archivo silenciosamente.

> **Si algo falla:**
> - **`Validate failed: Migration checksum mismatch for migration version 1`:** Editaste `V1__init.sql` después de que ya se había aplicado; revierte `V1` y crea `V2__...sql`.

> **Dudas frecuentes:**
> - *¿Debo usar `ddl-auto: update` de Hibernate junto con Flyway?* No: en producción con Flyway usa siempre `spring.jpa.hibernate.ddl-auto: validate` para que Hibernate solo verifique que las entidades coinciden con tus migraciones.

#### Ejercicio verificable 1
¿Qué carácter separador obligatorio exige Flyway entre el número de versión `V1` y la descripción en el nombre del archivo?

**Respuesta esperada:** Doble guion bajo (__), por ejemplo V1__init.sql

</details>

### Tema 2: Consultas SQL fluidas y seguras con Spring JdbcClient · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir consultas parametrizadas limpias con `JdbcClient` (Spring Boot 3.2+)
- mapear filas directamente a `record` Java usando `.query(Producto.class).optional()`
- reemplazar `JdbcTemplate` verboso manteniendo 100 % control del SQL ejecutado

> **Antes de empezar:** En Spring Boot 3.2+, `JdbcClient` ofrece una API fluida sobre `JdbcTemplate` que elimina `RowMapper` repetitivos al mapear columnas *snake_case* (`precio_centavos`) directamente a `record`s *camelCase* (`precioCentavos`).

> **Problema real:** Escribir `JdbcTemplate` clásico con `RowMapper` anónimos para cada tabla produce código denso y propenso a desajustes de índices.

> **Modelo mental:** `JdbcClient` combina la claridad de SQL puro con la ergonomía de Streams: `.sql(...).param(...).query(Producto.class).optional()`.

#### Cómo funciona

```mermaid
flowchart LR
  Cli["JdbcClient"] --> Sql[".sql('SELECT ... WHERE sku = :sku')"]
  Sql --> Par[".param('sku', sku)"]
  Par --> Map[".query(Producto.class).optional()"]
```

1. **Inyectar `JdbcClient` por constructor:** Spring Boot lo autoconfigura automáticamente al tener `spring-boot-starter-jdbc`.
2. **Usar parámetros con nombre (`:sku`):** Más legible y seguro contra SQL Injection que `?` posicionales.
3. **Mapear directo a `record`:** `query(Producto.class)` vincula `precio_centavos` con `precioCentavos` automáticamente.

#### Glosario del tema
- **`JdbcClient`:** Interfaz fluida de Spring Framework 6.1+ para ejecutar SQL parametrizado y mapear resultados a `record`s o POJOs.
- **Parámetro nombrado (`:nombre`):** Marcador SQL vinculado por nombre con `.param("nombre", valor)` que evita confundir posiciones.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `src/main/java/com/aurora/api/catalogo/ProductoJdbcRepository.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `./gradlew compileJava`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora/api/catalogo
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/catalogo/ProductoJdbcRepository.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.catalogo;

import java.util.Optional;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
public class ProductoJdbcRepository {
    public record Producto(String sku, String nombre, long precioCentavos, int stock) {}

    private final JdbcClient jdbc;
    public ProductoJdbcRepository(JdbcClient jdbc) { this.jdbc = jdbc; }

    public Optional<Producto> buscarPorSku(String sku) {
        return jdbc.sql("SELECT sku, nombre, precio_centavos, stock FROM productos WHERE sku = :sku")
            .param("sku", sku)
            .query(Producto.class)
            .optional();
    }

    public int descontarStock(String sku, int unidades) {
        return jdbc.sql("UPDATE productos SET stock = stock - :u WHERE sku = :sku AND stock >= :u")
            .param("u", unidades)
            .param("sku", sku)
            .update();
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew compileJava
```

Observa el truco atómico en `descontarStock`: `WHERE sku = :sku AND stock >= :u` evita sobreventa incluso bajo concurrencia y devuelve `0` filas afectadas si no había suficiente stock.

> **Salida esperada:**
> ```text
> BUILD SUCCESSFUL
> ```

> **Trampa común:** Leer el stock con un `SELECT`, validarlo en Java y luego hacer `UPDATE SET stock = ?` sin condición `AND stock >= :u`: dos peticiones simultáneas pueden sobrevender.

> **Si algo falla:**
> - **Columna no mapeada al `record`:** Asegúrate de que los alias SQL en *snake_case* coincidan con los nombres *camelCase* del `record`.

> **Dudas frecuentes:**
> - *¿`JdbcClient` soporta PostgreSQL y MySQL igual?* Sí, porque delega en JDBC estándar.

#### Ejercicio verificable 2
¿Qué cláusula en el `UPDATE` de `descontarStock` impide que dos peticiones simultáneas dejen el stock negativo?

**Respuesta esperada:** AND stock >= :u (actualización condicional atómica en la BD)

</details>

### Tema 3: Transacciones declarativas con @Transactional y sus trampas reales · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- agrupar múltiples escrituras en una transacción usando `@Transactional` sobre el `@Service`
- marcar consultas de solo lectura con `@Transactional(readOnly = true)`
- entender por qué las excepciones *checked* no hacen rollback por defecto y evitar la autoinvocación (`this.metodo()`)

> **Antes de empezar:** En Java puro (Módulo 13) escribías `setAutoCommit(false)`, `commit()` y `rollback()` manualmente. En Spring, `@Transactional` envuelve tu bean en un **proxy** que gestiona todo eso automáticamente.

> **Problema real:** Un método de servicio llama internamente a `this.guardarDetalle()` anotado con `@Transactional`; la transacción jamás se abre porque la llamada `this.` se salta el proxy de Spring.

> **Modelo mental:** `@Transactional` es un portero parado en la entrada del bean: solo actúa cuando alguien llama **desde fuera** del objeto pasando por el proxy; si te llamas a ti mismo por dentro (`this.`), el portero nunca se entera.

#### Cómo funciona

```mermaid
flowchart LR
  Ctrl["Controller"] --> Proxy["Proxy @Transactional (abre TX)"]
  Proxy --> Svc["InventarioService.reservar()"]
  Svc -->|"RuntimeException"| Rol["Proxy hace ROLLBACK"]
  Svc -->|"Retorno normal"| Com["Proxy hace COMMIT"]
```

1. **Colocar `@Transactional` en métodos `public` del `@Service`:** Nunca en controladores ni en métodos `private`.
2. **Lanzar `RuntimeException` para revertir:** Por defecto Spring hace rollback en `RuntimeException`/`Error`; si usas una excepción *checked* añade `rollbackFor = Exception.class`.
3. **Mantener transacciones cortas:** Nunca hagas llamadas HTTP externas lentas dentro de `@Transactional` porque mantienes ocupada una conexión del pool HikariCP.

#### Glosario del tema
- **Proxy transaccional:** Objeto envoltorio generado por Spring alrededor de tu `@Service` para abrir, confirmar o revertir transacciones.
- **Autoinvocación (*self-invocation*):** Llamada a `this.otroMetodo()` dentro de la misma clase que evita pasar por el proxy y omite `@Transactional`, `@Cacheable` o `@Async`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `src/main/java/com/aurora/api/catalogo/InventarioService.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `./gradlew compileJava`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora/api/catalogo
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/catalogo/InventarioService.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.catalogo;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class InventarioService {
    private final ProductoJdbcRepository repo;
    public InventarioService(ProductoJdbcRepository repo) { this.repo = repo; }

    @Transactional(readOnly = true)
    public ProductoJdbcRepository.Producto consultar(String sku) {
        return repo.buscarPorSku(sku)
            .orElseThrow(() -> new IllegalArgumentException("SKU inexistente: " + sku));
    }

    @Transactional
    public void reservar(String sku, int unidades) {
        int actualizados = repo.descontarStock(sku, unidades);
        if (actualizados == 0) {
            throw new IllegalStateException("Stock insuficiente para " + sku);
        }
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew compileJava
```

Si `reservar` lanza `IllegalStateException` (una `RuntimeException`) después de otras escrituras previas en la misma transacción, Spring revierte todo automáticamente.

> **Salida esperada:**
> ```text
> BUILD SUCCESSFUL
> ```

> **Trampa común:** Llamar a un proveedor externo con `RestClient` dentro de un método `@Transactional`: si la red tarda 10 segundos, bloqueas una conexión valiosa de PostgreSQL durante 10 segundos.

> **Si algo falla:**
> - **`@Transactional` no hace rollback:** Revisa que el método sea `public`, llamado desde otro bean (sin `this.`), y que la excepción lanzada sea `RuntimeException` o esté en `rollbackFor`.

> **Dudas frecuentes:**
> - *¿Qué optimiza `@Transactional(readOnly = true)`?* En Hibernate desactiva *dirty checking* y permite a ciertos drivers/pools dirigir la consulta a réplicas de lectura.

#### Ejercicio verificable 3
¿Por qué no se activa `@Transactional` cuando un método de un `@Service` llama a otro método de la misma clase usando `this.`?

**Respuesta esperada:** Porque la llamada interna evita el proxy de Spring encargado de abrir y gestionar la transacción

</details>

> **Hacia dónde vamos:** Ya tienes listo *Repositorio SQL con migración V1__init.sql en Flyway, JdbcClient parametrizado y servicio transaccional* dentro de `~/labs/spring-boot/aurora-api`. En el [Módulo 4: Spring Data JPA](/curso/spring-boot/4) continuaremos sobre estos mismos archivos para avanzar a **Spring Data JPA: repositorios, paginación y solución al problema N+1**.
