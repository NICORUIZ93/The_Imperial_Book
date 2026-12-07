# Módulo 3: Persistencia SQL con JdbcClient, Flyway y @Transactional

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Persistencia SQL con JdbcClient, Flyway y @Transactional**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Migraciones versionadas e inmutables con Flyway**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Persistencia SQL con JdbcClient, Flyway y @Transactional**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Spring Boot construye un **Contenedor de Inversión de Control (IoC)** que instancia y conecta tus *beans* mediante inyección de dependencias, envueltos por proxies dinámicos (AOP) para manejar transacciones (`@Transactional`), seguridad y persistencia JPA. Entender el ciclo de vida del bean, la frontera transaccional y la separación Controlador → Servicio → Repositorio evita fugas y acoplamiento. En este módulo aplicas exactamente ese principio al trabajar con **Persistencia SQL con JdbcClient, Flyway y @Transactional**.

**Ficha conceptual (las 5 preguntas clave para Persistencia SQL con JdbcClient, Flyway y @Transactional):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Persistencia SQL con JdbcClient, Flyway y @Transactional** dentro de `spring-boot`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Persistencia SQL con JdbcClient, Flyway y @Transactional** en proyectos de spring boot. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `spring-boot`. |
| **Por qué se aplica aquí** | Porque dominar **Persistencia SQL con JdbcClient, Flyway y @Transactional** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Persistencia SQL con JdbcClient, Flyway y @Transactional**. |


### Tema 1: Migraciones versionadas e inmutables con Flyway · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- versionar el esquema SQL en `src/main/resources/db/migration/V1__init.sql`
- comprender por qué nunca debes editar una migración ya aplicada en producción (checksum de Flyway)
- evolucionar tablas con scripts incrementales `V2__...sql` reproducibles en cualquier entorno

**Problema real:** Un desarrollador añade una columna a mano en el servidor de pruebas, olvida avisar y el despliegue a producción falla porque la columna no existe.

**Modelo mental:** Flyway es Git para tu base de datos: lleva un registro interno (`flyway_schema_history`) con el checksum de cada script `V1`, `V2`, `V3` y aplica únicamente los que faltan en orden estricto.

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

#### Conceptos clave
- **Migración Flyway:** Script SQL versionado (`V<num>__<desc>.sql`) ejecutado exactamente una vez en orden por Flyway.
- **Checksum:** Huella criptográfica del archivo SQL que Flyway verifica para detectar ediciones indebidas a scripts históricos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Añade las dependencias JDBC, Flyway y drivers** en el bloque `dependencies { ... }` de `build.gradle.kts` y crea la carpeta de migraciones:

```kotlin
implementation("org.springframework.boot:spring-boot-starter-jdbc")
implementation("org.springframework.boot:spring-boot-starter-flyway")
runtimeOnly("com.h2database:h2")
runtimeOnly("org.postgresql:postgresql")
```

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

**Salida esperada:**
```text
Successfully applied 1 migration to schema "PUBLIC", now at version v1
```

> **Trampa común:** Poner un solo guion bajo (`V1_init.sql`) en vez de doble guion bajo (`V1__init.sql`): Flyway ignora el archivo silenciosamente.

**Si algo falla:**
- **`Validate failed: Migration checksum mismatch for migration version 1`:** Editaste `V1__init.sql` después de que ya se había aplicado; revierte `V1` y crea `V2__...sql`.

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

**Problema real:** Escribir `JdbcTemplate` clásico con `RowMapper` anónimos para cada tabla produce código denso y propenso a desajustes de índices.

**Modelo mental:** `JdbcClient` combina la claridad de SQL puro con la ergonomía de Streams: `.sql(...).param(...).query(Producto.class).optional()`.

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

#### Conceptos clave
- **`JdbcClient`:** Interfaz fluida de Spring Framework 6.1+ para ejecutar SQL parametrizado y mapear resultados a `record`s o POJOs.
- **Parámetro nombrado (`:nombre`):** Marcador SQL vinculado por nombre con `.param("nombre", valor)` que evita confundir posiciones.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

> **Trampa común:** Leer el stock con un `SELECT`, validarlo en Java y luego hacer `UPDATE SET stock = ?` sin condición `AND stock >= :u`: dos peticiones simultáneas pueden sobrevender.

**Si algo falla:**
- **Columna no mapeada al `record`:** Asegúrate de que los alias SQL en *snake_case* coincidan con los nombres *camelCase* del `record`.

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

**Problema real:** Un método de servicio llama internamente a `this.guardarDetalle()` anotado con `@Transactional`; la transacción jamás se abre porque la llamada `this.` se salta el proxy de Spring.

**Modelo mental:** `@Transactional` es un portero parado en la entrada del bean: solo actúa cuando alguien llama **desde fuera** del objeto pasando por el proxy; si te llamas a ti mismo por dentro (`this.`), el portero nunca se entera.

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

#### Conceptos clave
- **Proxy transaccional:** Objeto envoltorio generado por Spring alrededor de tu `@Service` para abrir, confirmar o revertir transacciones.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

**Trampa común:** Llamar a un proveedor externo con `RestClient` dentro de un método `@Transactional`: si la red tarda 10 segundos, bloqueas una conexión valiosa de PostgreSQL durante 10 segundos.

**Si algo falla:**
- **`@Transactional` no hace rollback:** Revisa que el método sea `public`, llamado desde otro bean (sin `this.`), y que la excepción lanzada sea `RuntimeException` o esté en `rollbackFor`.

#### Ejercicio verificable 3
¿Por qué no se activa `@Transactional` cuando un método de un `@Service` llama a otro método de la misma clase usando `this.`?

**Respuesta esperada:** Porque la llamada interna evita el proxy de Spring encargado de abrir y gestionar la transacción

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Migraciones versionadas e inmutables con Flyway**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Persistencia SQL con JdbcClient, Flyway y @Transactional** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un método `@Transactional` captura una `RuntimeException` con `try/catch` sin relanzarla ni marcar rollback, y los cambios parciales quedan guardados en PostgreSQL. ¿Por qué ocurrió el `COMMIT`?

#### Procedimiento recomendado antes de programar (Persistencia SQL con JdbcClient, Flyway y @Transactional)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Persistencia SQL con JdbcClient, Flyway y @Transactional** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Persistencia SQL con JdbcClient, Flyway y @Transactional** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Persistencia SQL con JdbcClient, Flyway y @Transactional** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Persistencia SQL con JdbcClient, Flyway y @Transactional** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Persistencia SQL con JdbcClient, Flyway y @Transactional** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Persistencia SQL con JdbcClient, Flyway y @Transactional** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 2](/curso/spring-boot/2) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 4](/curso/spring-boot/4).
