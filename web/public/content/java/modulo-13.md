# Módulo 13: Persistencia SQL con JDBC, PreparedStatement, DAO y transacciones

> **De dónde venimos:** En el [Módulo 12: Testing con JUnit y Mockito](/curso/java/12) dejaste listo en `~/labs/java/tienda-aurora`: *Batería de pruebas JUnit 5 + Mockito + @ParameterizedTest sobre el servicio de pedidos de aurora-java*. Seguimos trabajando dentro de **la misma carpeta `~/labs/java/tienda-aurora`** de **Tienda Aurora Java (tienda-aurora)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Persistencia SQL con JDBC, PreparedStatement, DAO y transacciones**.

## Aprende construyendo

### Tema 1: Conexión JDBC, PreparedStatement y prevención real de SQL Injection · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- abrir conexiones JDBC cerrándolas siempre con `try-with-resources`
- ejecutar `INSERT` y `SELECT` usando `PreparedStatement` con marcadores `?`
- explicar por qué `PreparedStatement` bloquea la inyección SQL frente a `Statement` concatenado

> **Antes de empezar:** JDBC (`java.sql`) es la API estándar de Java sobre la que se construyen Spring JDBC, Hibernate y JPA. Entenderla primero te quita toda la magia cuando uses frameworks.

> **Problema real:** Una consulta construida con `"SELECT * FROM productos WHERE sku = '" + sku + "'"` permite que un atacante envíe `' OR '1'='1` y extraiga toda la base de datos.

> **Modelo mental:** `PreparedStatement` envía primero el plano de la consulta (`WHERE sku = ?`) al motor SQL y después entrega el parámetro por un canal separado de datos: el motor jamás interpreta el texto del usuario como comandos SQL.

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

#### Glosario del tema
- **`PreparedStatement`:** Sentencia SQL precompilada que separa la estructura del comando de los valores de entrada, previniendo SQL Injection.
- **`ResultSet`:** Cursor que recorre fila por fila los resultados devueltos por una consulta `SELECT`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `src/main/java/com/aurora/jdbc/DemoJdbc.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/java/tienda-aurora`: `build.gradle.kts` · Comando para probarlo: `gradle run -q`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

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
gradle run -q
```

El parámetro `ataque` se trata como texto literal `' OR '1'='1`, no coincide con `"CAF-001"`, y `rs.next()` devuelve `false` demostrando la inmunidad ante SQL Injection.

> **Salida esperada:**
> ```text
> ¿El ataque devolvió filas?: false
> ```

> **Trampa común:** Recordar que en JDBC los índices de parámetros `?` y columnas de `ResultSet` empiezan en **`1`**, no en `0`.

> **Si algo falla:**
> - **`No suitable driver found for jdbc:h2`:** Agrega `implementation("com.h2database:h2:2.3.232")` a `build.gradle.kts`.

> **Dudas frecuentes:**
> - *¿Qué cambia al pasar de H2 a PostgreSQL?* Solo la dependencia del driver (`org.postgresql:postgresql`) y la URL (`jdbc:postgresql://localhost:5432/aurora`); todo tu código `java.sql` es idéntico.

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

> **Antes de empezar:** Mezclar `SELECT` e `INSERT` dentro de tu lógica de negocio hace imposible probar las reglas sin levantar base de datos.

> **Problema real:** Doce clases distintas tienen copiado el mismo `SELECT sku, precio FROM productos`; cuando renombras una columna, rompes doce archivos.

> **Modelo mental:** Un **DAO** es la ventanilla única de archivos: tu lógica de negocio solo pide `dao.buscarPorSku("CAF-001")` y recibe `Optional<ProductoFila>` sin saber nada de SQL ni `ResultSet`.

#### Cómo funciona

```mermaid
flowchart LR
  Svc["Servicio de dominio"] -->|"Optional<ProductoFila>"| Dao["ProductoDao"]
  Dao -->|"PreparedStatement"| DS["DataSource / BD"]
```

1. **Definir el `record` de retorno:** `record ProductoFila(String sku, long precio)` desacopla el dominio del `ResultSet`.
2. **Inyectar `DataSource`:** En producción un pool como HikariCP implementa `DataSource` y reutiliza conexiones sin abrir TCP en cada consulta.
3. **Traducir `ResultSet` dentro del DAO:** Nunca devuelvas un `ResultSet` abierto fuera del método DAO porque su conexión se cerrará al salir del `try`.

#### Glosario del tema
- **DAO (Data Access Object):** Objeto que abstrae el acceso SQL a una tabla exponiendo métodos de dominio (`guardar`, `buscarPorSku`).
- **`DataSource`:** Fábrica estándar de conexiones JDBC respaldada normalmente por un pool de conexiones como HikariCP.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `src/main/java/com/aurora/jdbc/ProductoDao.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/java/tienda-aurora`: `build.gradle.kts` · Comando para probarlo: `gradle compileJava`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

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

> **Salida esperada:**
> ```text
> BUILD SUCCESSFUL (ProductoDao compilado limpio y listo para pruebas)
> ```

> **Trampa común:** Devolver el `ResultSet` directo desde el DAO: provoca `SQLException: ResultSet is closed` o fugas permanentes de conexiones del pool.

> **Si algo falla:**
> - **Pool agotado bajo carga:** Verifica que TODA llamada `dataSource.getConnection()` esté dentro de un bloque `try (...)`.

> **Dudas frecuentes:**
> - *¿`c.close()` en un pool cierra la conexión TCP real?* No: un pool como HikariCP intercepta `close()` y devuelve la conexión sana al pool para que otro hilo la reutilice.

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

> **Antes de empezar:** Por defecto en JDBC cada sentencia SQL se confirma al instante (`autoCommit = true`). Si una operación necesita dos `UPDATE` (descontar almacén A y sumar almacén B), un fallo en medio deja datos corruptos.

> **Problema real:** Se descuenta el stock de la bodega central, la red falla antes de registrar el pedido y las unidades desaparecen del inventario para siempre.

> **Modelo mental:** Una transacción es un carrito de supermercado: puedes meter o sacar cambios mientras `autoCommit` está apagado; nada se vuelve visible ni definitivo hasta que pasas por caja (`commit()`), y si cancelas (`rollback()`), todo vuelve intacto a los estantes.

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

#### Glosario del tema
- **Atomicidad (A de ACID):** Garantía de que todas las operaciones de una transacción se confirman juntas o ninguna surte efecto.
- **`rollback()`:** Instrucción que deshace todos los cambios pendientes de la transacción actual ante un fallo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `src/main/java/com/aurora/jdbc/DemoTransaccion.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/java/tienda-aurora`: `build.gradle.kts` · Comando para probarlo: `gradle run -q -PmainClass=com.aurora.jdbc.DemoTransaccion`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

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

> **Salida esperada:**
> ```text
> Rollback aplicado por: Fallo en pasarela de pago
> Stock conservado tras rollback: 5
> ```

> **Trampa común:** Abrir una segunda `Connection` para el segundo `UPDATE`: cada conexión tiene su propia transacción y el `rollback()` de la primera no deshace lo confirmado en la segunda.

> **Si algo falla:**
> - **Cambios guardados a pesar del error:** Verifica que llamaste a `conn.setAutoCommit(false)` ANTES del primer `executeUpdate()`.

> **Dudas frecuentes:**
> - *¿Qué hace `@Transactional` en Spring Boot?* Automatiza exactamente este patrón (`setAutoCommit(false)`, `commit`, `rollback`) usando un proxy alrededor de tu método.

#### Ejercicio verificable 3
¿Qué método de `java.sql.Connection` debes llamar antes de varias escrituras para que no se confirmen individualmente?

**Respuesta esperada:** setAutoCommit(false)

</details>

> **Hacia dónde vamos:** Ya tienes listo *ProductoDao JDBC con PreparedStatement parametrizado y transferencia de stock atómica con commit y rollback* dentro de `~/labs/java/tienda-aurora`. En el [Módulo 14: JPA e Hibernate](/curso/java/14) continuaremos sobre estos mismos archivos para avanzar a **ORM con JPA e Hibernate: entidades, relaciones y problema N+1**.
