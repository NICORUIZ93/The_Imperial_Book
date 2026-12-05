# Módulo 3: Acceso a datos con JDBC y transacciones

> Aprende el acceso relacional explícito con `DataSource`, `JdbcTemplate`, la API fluida moderna `JdbcClient` y el manejo declarativo de transacciones con `@Transactional`, comprendiendo exactamente qué ocurre con las conexiones, parámetros SQL y rollbacks.

## Aprende construyendo

### Tema 1: DataSource, JdbcTemplate y DAO · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- explicar por qué un pool de conexiones (`HikariCP` / `DataSource`) es obligatorio frente a abrir conexiones TCP nuevas por petición;
- ejecutar consultas e inserciones parametrizadas con `JdbcTemplate` sin filtrar recursos ni exponer inyección SQL;
- encapsular consultas relacionales detrás de un DAO (*Data Access Object*).

**Conceptos clave:** `DataSource`, `HikariCP`, `JdbcTemplate`, `inyección SQL`

> **Problema real:** Un servicio abre `DriverManager.getConnection(...)` dentro de cada petición HTTP. Con apenas 80 usuarios concurrentes, agota los descriptores de conexión de PostgreSQL y cada petición paga 50 ms extra negociando TCP/TLS.

> **Modelo mental:** Un **pool de conexiones (`DataSource`)** es una flota de taxis ya encendidos esperando en la puerta del hotel: pides uno (`JdbcTemplate`), haces tu consulta y lo devuelves al instante, en vez de fabricar un automóvil nuevo para cada viaje.

#### Glosario del tema

**DataSource (Pool HikariCP)**
- **Definición técnica:** Fábrica estándar `javax.sql.DataSource` administrada en Spring Boot mediante HikariCP que mantiene un conjunto reutilizable de conexiones JDBC abiertas y sanas.
- **En palabras sencillas:** La cochera compartida de conexiones listas a la base de datos que evita abrir y cerrar sesiones desde cero en cada request.
- **Dónde se rompe la comparación:** Si un proceso acapara una conexión abierta haciendo llamadas HTTP externas dentro de la misma transacción, deja a los demás requests sin taxis disponibles (*pool exhaustion*).
- **Ejemplo:** `jdbcTemplate.update("INSERT INTO guia(id, codigo) VALUES (?, ?)", 1, "G1");`.
- **Error típico:** Concatenar entrada del usuario en el SQL (`"WHERE id = " + id`) en lugar de usar parámetros `?` o nombrados.

#### ► CÓMO FUNCIONA

```mermaid
flowchart LR
  S["Service"] --> D["DAO / Repository"]
  D --> T["JdbcTemplate"]
  T --> DS["DataSource (HikariCP Pool)"]
  DS --> DB[("PostgreSQL / H2")]
```

```java
// Ejemplo mínimo con Spring Boot + H2 en src/main/java/com/academia/Demo.java
package com.academia;
import org.springframework.boot.*;
import org.springframework.boot.autoconfigure.*;
import org.springframework.jdbc.core.JdbcTemplate;

@SpringBootApplication
public class Demo {
  public static void main(String[] args) {
    var ctx = SpringApplication.run(Demo.class, args);
    JdbcTemplate jdbc = ctx.getBean(JdbcTemplate.class);
    jdbc.execute("CREATE TABLE guia(id INT PRIMARY KEY, codigo VARCHAR(20))");
    jdbc.update("INSERT INTO guia(id,codigo) VALUES(?,?)", 1, "G1");
    System.out.println(jdbc.queryForObject("SELECT codigo FROM guia WHERE id=?", String.class, 1));
    ctx.close();
  }
}
```

> **Trampa común:** Nunca concatenes strings de usuario dentro de consultas SQL; `JdbcTemplate` vincula parámetros posicionales `?` usando `PreparedStatement` para neutralizar inyección SQL.

#### Checkpoint 1.1
¿Qué pool de conexiones JDBC configura Spring Boot por defecto cuando detecta `spring-boot-starter-jdbc`?

Respuesta: HikariCP (`HikariDataSource`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Ejecuta una consulta parametrizada en memoria con H2
Crea el proyecto mínimo con `spring-boot-starter-jdbc` + `h2` (`java.version=21`), empaqueta con `mvn -q -DskipTests package` y ejecuta `Demo`; la salida incluirá `G1`.

#### Ejercicio verificable 1
Intermedio. ¿Cuál es la implementación de pool de conexiones `DataSource` que Spring Boot configura automáticamente por defecto?

<details>
<summary>Ver solución comentada</summary>

**HikariCP** es el pool JDBC predeterminado en Spring Boot por su baja sobrecarga y rendimiento predecible.

</details>

**Respuesta esperada:** HikariCP

</details>

### Tema 2: JdbcClient: la API fluida moderna para SQL explícito · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- escribir consultas parametrizadas más legibles usando `JdbcClient` (Spring Framework 6.1+ / Boot 3.2+);
- usar parámetros nombrados (`:id`) y mapeo directo a Java `record` o tipos simples;
- mantener el control total del SQL sin cargar el coste de un ORM cuando no hace falta.

**Conceptos clave:** `JdbcClient`, `binding nombrado`, `API fluida`, `PreparedStatement`

> **Problema real:** Tienes una consulta SQL con 7 parámetros posicionales `?`: al agregar un filtro nuevo en medio, te equivocas de índice y terminas insertando la ciudad en el campo teléfono sin ningún error de compilación.

> **Modelo mental:** `JdbcTemplate` con `?` posicionales es rellenar casillas por número (`campo 1, campo 2, campo 3`); `JdbcClient` con `:nombre` es etiquetar cada casilla por su nombre explícito (`:codigo`, `:estado`) y leer el resultado de forma fluida.

#### ► CÓMO FUNCIONA

```java
String codigo = jdbcClient.sql("SELECT codigo FROM guia WHERE id = :id")
  .param("id", 1)
  .query(String.class)
  .single();
System.out.println(codigo);
```

> **Trampa común:** `JdbcClient` mejora la ergonomía de Java frente a `JdbcTemplate`, pero el diseño de índices SQL, paginación y transacciones sigue siendo tu responsabilidad directa.

#### Checkpoint 2.1
¿Qué ventaja concreta tiene `.param("id", 1)` frente a pasar un arreglo de valores posicionales `?` en consultas largas?

Respuesta: Evita errores de orden al modificar parámetros, haciendo explícita la correspondencia nombre-valor en la consulta.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Migra una consulta de `JdbcTemplate` a `JdbcClient`
Inyecta `JdbcClient` por constructor en tu servicio o repositorio y convierte `SELECT ... WHERE id = ?` a `.sql("... WHERE id = :id").param("id", ...).query(...)`.

#### Ejercicio verificable 2
Intermedio. ¿Qué fachada fluida introducida en Spring Framework 6.1 / Boot 3.2+ simplifica el uso de parámetros nombrados y mapeo de resultados sobre JDBC?

<details>
<summary>Ver solución comentada</summary>

`JdbcClient` unifica la potencia de `JdbcTemplate` y `NamedParameterJdbcTemplate` en una única API fluida moderna.

</details>

**Respuesta esperada:** JdbcClient

</details>

### Tema 3: @Transactional, rollback y límites de transacción · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- explicar cómo el proxy de `@Transactional` abre la transacción, hace `commit` o ejecuta `rollback`;
- distinguir la regla de rollback por defecto (`RuntimeException` / `Error` vs excepciones *checked*);
- evitar los dos fallos clásicos: capturar la excepción sin relanzar y la autoinvocación interna (`this.metodo()`).

**Conceptos clave:** `@Transactional`, `commit`, `rollback`, `self-invocation`

> **Problema real:** Un método `@Transactional` captura una `RuntimeException` en un `try/catch` para registrar un log y retorna normalmente; Spring no ve excepción saliendo del proxy, hace `commit` parcial y deja los datos corruptos en base de datos.

> **Modelo mental:** El proxy transaccional vigila únicamente lo que **sale por la puerta del método**: si sales normal, firma el recibo (`commit`); si sales lanzando una `RuntimeException` sin atrapar, anula toda la operación (`rollback`).

#### ► CÓMO FUNCIONA

```mermaid
flowchart LR
  A["Llamada @Transactional"] --> P["Proxy Spring"]
  P --> B["Begin TX"]
  B --> M["Ejecuta método"]
  M -->|"Retorno normal"| C["Commit"]
  M -->|"RuntimeException no capturada"| R["Rollback"]
```

```java
class Tx {
  static void run(boolean fail) {
    boolean committed = false;
    try {
      System.out.println("begin");
      if (fail) throw new RuntimeException("boom");
      committed = true;
    } catch (RuntimeException e) {
      System.out.println("rollback");
    } finally {
      if (committed) System.out.println("commit");
    }
  }
}

public class DemoTx {
  public static void main(String[] args) {
    Tx.run(false);
    Tx.run(true);
  }
}
```

> **Trampa común:** Dos fallos frecuentes rompen `@Transactional`: llamar al método con `this.metodo()` (bypasea el proxy) y atrapar una excepción dentro del método sin relanzarla ni declarar `rollbackFor`.

#### Checkpoint 3.1
Por defecto en Spring, ¿una excepción verificada (*checked*, como `IOException`) lanzada desde un método `@Transactional` provoca rollback automático?

Respuesta: No; por defecto Spring solo hace rollback ante `RuntimeException` y `Error`, salvo que especifiques `@Transactional(rollbackFor = Exception.class)`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Verifica la lógica del ciclo commit/rollback en Java
```bash
javac DemoTx.java
java DemoTx
```

```text
begin
commit
begin
rollback
```

#### Resumen
- Usa siempre `DataSource` administrado (HikariCP), nunca conexiones manuales por petición.
- Parametriza todo SQL con `JdbcTemplate` o `JdbcClient` (`:param`).
- Vigila fronteras de `@Transactional`: no tragues excepciones ni invoques por `this.`.

#### Ejercicio verificable 3
Avanzado. ¿Qué propiedad agregas a `@Transactional(...)` cuando necesitas que Spring revierta la transacción también ante excepciones *checked* como `IOException`?

<details>
<summary>Ver solución comentada</summary>

`@Transactional(rollbackFor = Exception.class)` (o la excepción concreta) amplía la regla de rollback por defecto para incluir excepciones verificadas.

</details>

**Respuesta esperada:** rollbackFor

#### En el trabajo
Entender el pool HikariCP, el enlace seguro con `JdbcClient` y las fronteras exactas de `@Transactional` te prepara para diagnosticar bloqueos, fugas de conexión y corrupciones silenciosas en cualquier aplicación Spring.

</details>
