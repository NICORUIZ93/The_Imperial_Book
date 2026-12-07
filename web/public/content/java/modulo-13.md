# Módulo 13: Persistencia SQL con JDBC, PreparedStatement, DAO y transacciones

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Persistencia SQL con JDBC, PreparedStatement, DAO y transacciones**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Conexión JDBC, PreparedStatement y prevención real de SQL Injection**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Persistencia SQL con JDBC, PreparedStatement, DAO y transacciones**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Java combina tipado estático fuerte con compilación a bytecode ejecutado sobre la **JVM** (gestión automática de memoria Heap/Stack y recolección de basura). Los tipos primitivos viven por valor, mientras que las variables de objeto almacenan referencias; diseñar con interfaces, inmutabilidad y manejo explícito de excepciones previene fallos en tiempo de ejecución. En este módulo aplicas exactamente ese principio al trabajar con **Persistencia SQL con JDBC, PreparedStatement, DAO y transacciones**.

**Ficha conceptual (las 5 preguntas clave para Persistencia SQL con JDBC, PreparedStatement, DAO y transacciones):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Persistencia SQL con JDBC, PreparedStatement, DAO y transacciones** dentro de `java`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Persistencia SQL con JDBC, PreparedStatement, DAO y transacciones** en proyectos de java. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `java`. |
| **Por qué se aplica aquí** | Porque dominar **Persistencia SQL con JDBC, PreparedStatement, DAO y transacciones** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Persistencia SQL con JDBC, PreparedStatement, DAO y transacciones**. |


### Tema 1: Conexión JDBC, PreparedStatement y prevención real de SQL Injection · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- abrir conexiones JDBC cerrándolas siempre con `try-with-resources`
- ejecutar `INSERT` y `SELECT` usando `PreparedStatement` con marcadores `?`
- explicar por qué `PreparedStatement` bloquea la inyección SQL frente a `Statement` concatenado

**Problema real:** Una consulta construida con `"SELECT * FROM productos WHERE sku = '" + sku + "'"` permite que un atacante envíe `' OR '1'='1` y extraiga toda la base de datos.

**Modelo mental:** `PreparedStatement` envía primero el plano de la consulta (`WHERE sku = ?`) al motor SQL y después entrega el parámetro por un canal separado de datos: el motor jamás interpreta el texto del usuario como comandos SQL.

#### Cómo funciona

```mermaid
flowchart LR
  App["Java PreparedStatement"] -->|"1. SQL fijo: WHERE sku = ?"| DB["Motor SQL (H2/PostgreSQL)"]
  App -->|"2. Dato puro: 'CAF-001'"| DB
  DB -->|"ResultSet tipado"| Rec["record ProductoFila"]
```

1. **Declarar dependencia H2 en Gradle:** `implementation("com.h2database:h2:2.3.232")` te da una BD SQL embebida en memoria lista sin instalar servidores.
2. **Usar `?` y `setString`/`setLong`:** Nunca concatenes variables dentro del SQL.
3. **Cerrar `Connection`, `PreparedStatement` y `ResultSet`:** Todos implementan `AutoCloseable` y deben vivir dentro de `try (...)`.

#### Conceptos clave
- **`PreparedStatement`:** Sentencia SQL precompilada que separa la estructura del comando de los valores de entrada, previniendo SQL Injection.
- **`ResultSet`:** Cursor que recorre fila por fila los resultados devueltos por una consulta `SELECT`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Agrega el driver H2 en `build.gradle.kts`** dentro de `dependencies {}`:

```kotlin
implementation("com.h2database:h2:2.3.232")
```

Y crea la carpeta del paquete JDBC:

```bash
mkdir -p src/main/java/com/aurora/jdbc
```

**Paso 2 — Escribe `src/main/java/com/aurora/jdbc/DemoJdbc.java`** dentro de `~/labs/java/tienda-aurora`:

```java
package com.aurora.jdbc;

import java.sql.*;

public class DemoJdbc {
    public static void main(String[] args) throws SQLException {
        String url = "jdbc:h2:mem:aurora;DB_CLOSE_DELAY=-1";
        try (Connection conn = DriverManager.getConnection(url, "sa", "")) {
            try (Statement st = conn.createStatement()) {
                st.execute("CREATE TABLE productos (sku VARCHAR(20) PRIMARY KEY, precio BIGINT NOT NULL)");
            }
            try (PreparedStatement ins = conn.prepareStatement("INSERT INTO productos (sku, precio) VALUES (?, ?)")) {
                ins.setString(1, "CAF-001");
                ins.setLong(2, 1490L);
                ins.executeUpdate();
            }
            String ataque = "' OR '1'='1";
            try (PreparedStatement sel = conn.prepareStatement("SELECT sku, precio FROM productos WHERE sku = ?")) {
                sel.setString(1, ataque);
                try (ResultSet rs = sel.executeQuery()) {
                    System.out.println("¿El ataque devolvió filas?: " + rs.next());
                }
            }
        }
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
gradle run -q -PmainClass=com.aurora.jdbc.DemoJdbc
```

El parámetro `ataque` se trata como texto literal `' OR '1'='1`, no coincide con `"CAF-001"`, y `rs.next()` devuelve `false` demostrando la inmunidad ante SQL Injection.

**Salida esperada:**
```text
¿El ataque devolvió filas?: false
```

> **Trampa común:** Recordar que en JDBC los índices de parámetros `?` y columnas de `ResultSet` empiezan en **`1`**, no en `0`.

**Si algo falla:**
- **`No suitable driver found for jdbc:h2`:** Agrega `implementation("com.h2database:h2:2.3.232")` a `build.gradle.kts`.

#### Ejercicio verificable 1
¿Por qué `PreparedStatement` con `?` impide la inyección SQL incluso si el usuario envía comillas y `OR 1=1`?

**Respuesta esperada:** Porque separa la estructura SQL de los datos y el motor trata los parámetros estrictamente como valores literales

</details>

### Tema 2: El patrón DAO: aislar el SQL del resto de tu aplicación · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- encapsular todas las consultas SQL de una tabla dentro de una clase DAO (*Data Access Object*)
- mapear filas de `ResultSet` a `record`s inmutables de dominio
- recibir un `DataSource` (pool de conexiones) en lugar de llamar a `DriverManager` en cada método

**Problema real:** Doce clases distintas tienen copiado el mismo `SELECT sku, precio FROM productos`; cuando renombras una columna, rompes doce archivos.

**Modelo mental:** Un **DAO** es la ventanilla única de archivos: tu lógica de negocio solo pide `dao.buscarPorSku("CAF-001")` y recibe `Optional<ProductoFila>` sin saber nada de SQL ni `ResultSet`.

#### Cómo funciona

```mermaid
flowchart LR
  Svc["Servicio de dominio"] -->|"Optional<ProductoFila>"| Dao["ProductoDao"]
  Dao -->|"PreparedStatement"| DS["DataSource / BD"]
```

1. **Definir el `record` de retorno:** `record ProductoFila(String sku, long precio)` desacopla el dominio del `ResultSet`.
2. **Inyectar `DataSource`:** En producción un pool como HikariCP implementa `DataSource` y reutiliza conexiones sin abrir TCP en cada consulta.
3. **Traducir `ResultSet` dentro del DAO:** Nunca devuelvas un `ResultSet` abierto fuera del método DAO porque su conexión se cerrará al salir del `try`.

#### Conceptos clave
- **DAO (Data Access Object):** Objeto que abstrae el acceso SQL a una tabla exponiendo métodos de dominio (`guardar`, `buscarPorSku`).
- **`DataSource`:** Fábrica estándar de conexiones JDBC respaldada normalmente por un pool de conexiones como HikariCP.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Agrega el driver H2 en `build.gradle.kts`** dentro de `dependencies {}`:

```kotlin
implementation("com.h2database:h2:2.3.232")
```

Y crea la carpeta del paquete JDBC:

```bash
mkdir -p src/main/java/com/aurora/jdbc
```

**Paso 2 — Escribe `src/main/java/com/aurora/jdbc/ProductoDao.java`** dentro de `~/labs/java/tienda-aurora`:

```java
package com.aurora.jdbc;

import java.sql.*;
import java.util.Optional;
import javax.sql.DataSource;

public class ProductoDao {
    public record ProductoFila(String sku, long precioCentavos) {}

    private final DataSource dataSource;
    public ProductoDao(DataSource dataSource) { this.dataSource = dataSource; }

    public Optional<ProductoFila> buscarPorSku(String sku) throws SQLException {
        String sql = "SELECT sku, precio FROM productos WHERE sku = ?";
        try (Connection c = dataSource.getConnection();
             PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setString(1, sku);
            try (ResultSet rs = ps.executeQuery()) {
                if (!rs.next()) return Optional.empty();
                return Optional.of(new ProductoFila(rs.getString("sku"), rs.getLong("precio")));
            }
        }
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
gradle compileJava
```

Si la fila existe, `buscarPorSku` la convierte en `ProductoFila` y cierra `ResultSet`, `PreparedStatement` y `Connection` en orden inverso antes de retornar.

**Salida esperada:**
```text
BUILD SUCCESSFUL (ProductoDao compilado limpio y listo para pruebas)
```

> **Trampa común:** Devolver el `ResultSet` directo desde el DAO: provoca `SQLException: ResultSet is closed` o fugas permanentes de conexiones del pool.

**Si algo falla:**
- **Pool agotado bajo carga:** Verifica que TODA llamada `dataSource.getConnection()` esté dentro de un bloque `try (...)`.

#### Ejercicio verificable 2
¿Por qué un método DAO debe mapear el `ResultSet` a un `record` antes de salir del bloque `try-with-resources`?

**Respuesta esperada:** Porque al salir del try-with-resources el ResultSet y la conexión se cierran y ya no pueden leerse

</details>

### Tema 3: Transacciones ACID en JDBC: autoCommit(false), commit y rollback · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- desactivar `autoCommit` para agrupar múltiples escrituras en una unidad atómica
- hacer `commit()` solo si todos los pasos tienen éxito y `rollback()` ante cualquier error
- entender cómo `READ COMMITTED` protege contra lecturas sucias

**Problema real:** Se descuenta el stock de la bodega central, la red falla antes de registrar el pedido y las unidades desaparecen del inventario para siempre.

**Modelo mental:** Una transacción es un carrito de supermercado: puedes meter o sacar cambios mientras `autoCommit` está apagado; nada se vuelve visible ni definitivo hasta que pasas por caja (`commit()`), y si cancelas (`rollback()`), todo vuelve intacto a los estantes.

#### Cómo funciona

```mermaid
flowchart TD
  Beg["conn.setAutoCommit(false)"] --> U1["1. Descontar stock bodega A"]
  U1 --> U2["2. Insertar pedido"]
  U2 -->|"OK"| Com["conn.commit()"]
  U2 -->|"Error"| Rol["conn.rollback() -> todo intacto"]
```

1. **Apagar `autoCommit`:** `conn.setAutoCommit(false);` abre la transacción en la misma conexión `conn`.
2. **Ejecutar todos los pasos sobre la misma `Connection`:** Dos conexiones distintas nunca comparten transacción local.
3. **Confirmar o revertir siempre:** `conn.commit();` al final del `try` y `conn.rollback();` dentro del `catch`, restaurando `autoCommit(true)` en `finally`.

#### Conceptos clave
- **Atomicidad (A de ACID):** Garantía de que todas las operaciones de una transacción se confirman juntas o ninguna surte efecto.
- **`rollback()`:** Instrucción que deshace todos los cambios pendientes de la transacción actual ante un fallo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Agrega el driver H2 en `build.gradle.kts`** dentro de `dependencies {}`:

```kotlin
implementation("com.h2database:h2:2.3.232")
```

Y crea la carpeta del paquete JDBC:

```bash
mkdir -p src/main/java/com/aurora/jdbc
```

**Paso 2 — Escribe `src/main/java/com/aurora/jdbc/DemoTransaccion.java`** dentro de `~/labs/java/tienda-aurora`:

```java
package com.aurora.jdbc;

import java.sql.*;

public class DemoTransaccion {
    public static void main(String[] args) throws SQLException {
        try (Connection c = DriverManager.getConnection("jdbc:h2:mem:txdemo", "sa", "")) {
            try (Statement st = c.createStatement()) {
                st.execute("CREATE TABLE stock (sku VARCHAR(20) PRIMARY KEY, qty INT CHECK (qty >= 0))");
                st.execute("INSERT INTO stock VALUES ('CAF-001', 5)");
            }
            c.setAutoCommit(false);
            try (PreparedStatement ps = c.prepareStatement("UPDATE stock SET qty = qty - ? WHERE sku = ?")) {
                ps.setInt(1, 3); ps.setString(2, "CAF-001"); ps.executeUpdate();
                // Simulamos un segundo paso que falla por regla de negocio
                throw new IllegalStateException("Fallo en pasarela de pago");
            } catch (RuntimeException ex) {
                c.rollback();
                System.out.println("Rollback aplicado por: " + ex.getMessage());
            } finally {
                c.setAutoCommit(true);
            }
            try (Statement st = c.createStatement(); ResultSet rs = st.executeQuery("SELECT qty FROM stock WHERE sku='CAF-001'")) {
                rs.next();
                System.out.println("Stock conservado tras rollback: " + rs.getInt(1));
            }
        }
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
gradle run -q -PmainClass=com.aurora.jdbc.DemoTransaccion
```

El primer `UPDATE` descontó 3 unidades dentro de la transacción, pero al fallar el pago `c.rollback()` devolvió el stock exactamente a `5`.

**Salida esperada:**
```text
Rollback aplicado por: Fallo en pasarela de pago
Stock conservado tras rollback: 5
```

**Trampa común:** Abrir una segunda `Connection` para el segundo `UPDATE`: cada conexión tiene su propia transacción y el `rollback()` de la primera no deshace lo confirmado en la segunda.

**Si algo falla:**
- **Cambios guardados a pesar del error:** Verifica que llamaste a `conn.setAutoCommit(false)` ANTES del primer `executeUpdate()`.

#### Ejercicio verificable 3
¿Qué método de `java.sql.Connection` debes llamar antes de varias escrituras para que no se confirmen individualmente?

**Respuesta esperada:** setAutoCommit(false)

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Conexión JDBC, PreparedStatement y prevención real de SQL Injection**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Persistencia SQL con JDBC, PreparedStatement, DAO y transacciones** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un método llama `optionalUsuario.get().getEmail()` sin verificar `isPresent()` ni usar `orElseThrow()`. ¿Qué excepción rompe la petición cuando no existe el registro?

#### Procedimiento recomendado antes de programar (Persistencia SQL con JDBC, PreparedStatement, DAO y transacciones)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Persistencia SQL con JDBC, PreparedStatement, DAO y transacciones** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Persistencia SQL con JDBC, PreparedStatement, DAO y transacciones** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Persistencia SQL con JDBC, PreparedStatement, DAO y transacciones** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Persistencia SQL con JDBC, PreparedStatement, DAO y transacciones** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Persistencia SQL con JDBC, PreparedStatement, DAO y transacciones** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Persistencia SQL con JDBC, PreparedStatement, DAO y transacciones** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 12](/curso/java/12) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 14](/curso/java/14).
