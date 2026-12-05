# Módulo 12: Spring Batch

**Entorno comprobado para esta edición (2026-11-26):** Linux x86_64 (Ubuntu 24.04, 2 núcleos), OpenJDK 25.0.5.1,
Gradle 9.9.2 con Kotlin DSL, Spring Boot 4.2.0, Spring Framework 7.1.0, Spring Batch 6.1.0 y PostgreSQL 17
(`postgres:17-alpine` en Docker, puerto 54320; API en 8320). Se ejecutó el trabajo completo desde la línea de
órdenes, desde la API y desde el planificador, con archivos de 1 000 líneas generados por un programa Java del
laboratorio, más una prueba de integración con Testcontainers. Límites honestos: todo corre en una sola JVM y un solo
hilo por paso; no se cubren particionado remoto ni pasos en paralelo. Los tiempos y los números de ejecución cambian
en cada corrida.

Las APIs de los módulos anteriores atienden una petición a la vez. Hay trabajo que no tiene esa forma: cada noche
llegan miles de líneas de liquidación de las transportadoras aliadas, y hay que validarlas, calcular la comisión de
cada repartidor y dejar totales listos antes de las 6 a. m. Ese trabajo es por lotes. Spring Batch lo divide en
trozos con transacción propia, recuerda hasta dónde llegó y sabe retomar después de una caída.

**Al terminar este módulo podrás:**
- construir un trabajo con dos pasos, uno por chunks (leer, procesar, escribir) y otro con un tasklet;
- leer un CSV con `FlatFileItemReader`, transformar con un `ItemProcessor` y escribir en PostgreSQL con `JdbcBatchItemWriter`;
- reintentar fallos pasajeros, saltar líneas malas con un límite y registrar cada salto;
- reiniciar un trabajo fallido desde el último chunk confirmado y hacer idempotente su escritura;
- lanzar el trabajo desde la línea de órdenes, una API y `@Scheduled`, detenerlo y leer sus metadatos.

**Esquema del módulo:** Tema 1 (jobs, steps y chunk processing) → Tema 2 (reintentos, skip e idempotencia) →
Tema 3 (scheduling, parámetros y operación) → Proyecto 12.

**Qué necesitas saber antes:** **`DataSource` y `JdbcTemplate`** (Módulo 3, Tema 1), **`JdbcClient`** (Módulo 3,
Tema 2) y **`@Transactional` y rollback** (Módulo 3, Tema 3); **Flyway** (Módulo 4, Tema 4); **Testcontainers**
(Módulo 6, Tema 5); **`@Scheduled` y expresiones cron** (Módulo 8, Tema 1); **reintentos de Spring Framework 7**
(Módulo 9, Tema 4); **idempotencia** (Módulo 10, Tema 3).

**Qué no se repite:** cómo funciona una transacción JDBC, la sintaxis de cron ni Testcontainers. Tampoco se cubre
Spring Batch con MongoDB ni el particionado en varios nodos.

**Prepara el proyecto:**

```text
$ curl -s https://start.spring.io/starter.zip -d type=gradle-project-kotlin -d language=java -d bootVersion=4.2.0 -d javaVersion=25 -d groupId=com.academia -d artifactId=sb12 -d packageName=com.academia.envios -d dependencies=batch-jdbc,postgresql,flyway,actuator,testcontainers -o sb12.zip && unzip -q sb12.zip -d sb12 && grep -E 'implementation|runtimeOnly' sb12/build.gradle.kts
	implementation("org.springframework.boot:spring-boot-starter-actuator")
	implementation("org.springframework.boot:spring-boot-starter-batch-jdbc")
	implementation("org.springframework.boot:spring-boot-starter-flyway")
	implementation("org.flywaydb:flyway-database-postgresql")
	runtimeOnly("org.postgresql:postgresql")
```

Al `build.gradle.kts` generado se le agregó `spring-boot-starter-webmvc` (la API del Tema 3) y el registro de cada
prueba:

```kotlin
plugins {
	java
	id("org.springframework.boot") version "4.2.0"
	id("io.spring.dependency-management") version "1.1.7"
}

group = "com.academia"
version = "0.0.1-SNAPSHOT"

java {
	toolchain {
		languageVersion = JavaLanguageVersion.of(25)
	}
}

repositories {
	mavenCentral()
}

dependencies {
	implementation("org.springframework.boot:spring-boot-starter-actuator")
	implementation("org.springframework.boot:spring-boot-starter-batch-jdbc")
	implementation("org.springframework.boot:spring-boot-starter-flyway")
	implementation("org.springframework.boot:spring-boot-starter-webmvc")
	implementation("org.flywaydb:flyway-database-postgresql")
	runtimeOnly("org.postgresql:postgresql")
	testImplementation("org.springframework.boot:spring-boot-starter-actuator-test")
	testImplementation("org.springframework.boot:spring-boot-starter-batch-jdbc-test")
	testImplementation("org.springframework.boot:spring-boot-starter-flyway-test")
	testImplementation("org.springframework.boot:spring-boot-starter-webmvc-test")
	testImplementation("org.springframework.boot:spring-boot-testcontainers")
	testImplementation("org.testcontainers:testcontainers-junit-jupiter")
	testImplementation("org.testcontainers:testcontainers-postgresql")
	testRuntimeOnly("org.junit.platform:junit-platform-launcher")
}

tasks.withType<Test> {
	useJUnitPlatform()
	testLogging {
		events("passed", "failed")   // una línea por prueba en la consola
	}
}
```

```bash
#!/bin/bash
# servicios.sh — PostgreSQL 17 para el Módulo 12: datos de la liquidación y metadatos de Spring Batch
docker run -d --name sb12-pg \
  -p 54320:5432 -e POSTGRES_PASSWORD=envios -e POSTGRES_USER=envios -e POSTGRES_DB=envios \
  postgres:17-alpine
```

```yaml
spring:
  application:
    name: sb12-liquidacion
  datasource:
    url: jdbc:postgresql://localhost:54320/envios
    username: envios
    password: envios
  batch:
    job:
      enabled: false          # no lanzar trabajos al arrancar: los lanza el planificador o la API (Tema 3)
    jdbc:
      initialize-schema: never  # el esquema de Spring Batch lo crea Flyway (V1)
server:
  port: 8320
academia:
  liquidacion:
    carpeta: datos
    pausa-ms: 0               # > 0 hace el trabajo lento para poder detenerlo (Tema 3)
    fallar-en: ""             # guía que provoca una caída no saltable la primera vez (Tema 2)
    cron: "-"                 # "-" desactiva el planificador; el Tema 3 lo activa
logging:
  level:
    root: warn
    com.academia: info
    org.springframework.batch.core.job: info
    org.springframework.batch.core.launch: info
    org.springframework.batch.core.step: info
```

Los archivos de prueba los genera un programa Java. Usa una semilla fija por fecha: el mismo día produce siempre el
mismo archivo. Tres líneas están dañadas a propósito.

```java
// GenerarLiquidacion.java — crea el archivo de liquidación diaria que envían las transportadoras aliadas.
// Uso: java herramientas/GenerarLiquidacion.java 2026-11-24 1000 > datos/liquidacion-2026-11-24.csv
import java.util.Random;

public class GenerarLiquidacion {
    public static void main(String[] args) {
        String fecha = args[0];
        int filas = Integer.parseInt(args[1]);
        String[] ciudades = {"Bogotá", "Medellín", "Cali", "Barranquilla", "Bucaramanga", "Pereira"};
        String[] repartidores = {"R-101", "R-102", "R-103", "R-104", "R-105", "R-106", "R-107", "R-108"};
        Random azar = new Random(fecha.hashCode());          // misma fecha, mismo archivo
        System.out.println("guia;repartidor;ciudad;estado;recaudo_cop");
        for (int i = 1; i <= filas; i++) {
            String guia = "EN-%05d".formatted(10000 + i);
            if (i == 137) { System.out.println(guia + ";R-103;Cali;ENTREGADO;12.500,00"); continue; }   // número mal escrito
            if (i == 512) { System.out.println(guia + ";R-105;Pereira;ENTREGADO"); continue; }          // falta una columna
            if (i == 803) { System.out.println(guia + ";R-101;Bogotá;ENTREGADO;-4000"); continue; }     // recaudo negativo
            String estado = azar.nextInt(10) < 9 ? "ENTREGADO" : "DEVUELTO";
            int recaudo = estado.equals("ENTREGADO") ? (azar.nextInt(40) + 1) * 2500 : 0;
            System.out.printf("%s;%s;%s;%s;%d%n", guia, repartidores[azar.nextInt(repartidores.length)],
                    ciudades[azar.nextInt(ciudades.length)], estado, recaudo);
        }
    }
}
```

```text
$ for f in 2026-11-22 2026-11-23 2026-11-24 2026-11-25; do java herramientas/GenerarLiquidacion.java $f 1000 > datos/liquidacion-$f.csv; done && wc -l datos/liquidacion-2026-11-2[2-5].csv && head -4 datos/liquidacion-2026-11-24.csv && sed -n '138p;513p;804p' datos/liquidacion-2026-11-24.csv
  1001 datos/liquidacion-2026-11-22.csv
  1001 datos/liquidacion-2026-11-23.csv
  1001 datos/liquidacion-2026-11-24.csv
  1001 datos/liquidacion-2026-11-25.csv
  4004 total
guia;repartidor;ciudad;estado;recaudo_cop
EN-10001;R-102;Bucaramanga;ENTREGADO;37500
EN-10002;R-105;Bucaramanga;DEVUELTO;0
EN-10003;R-108;Bogotá;ENTREGADO;35000
EN-10137;R-103;Cali;ENTREGADO;12.500,00
EN-10512;R-105;Pereira;ENTREGADO
EN-10803;R-101;Bogotá;ENTREGADO;-4000
```

## Aprende construyendo

### Tema 1: Jobs, steps y chunk processing · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- describir un trabajo de Spring Batch como `Job`, `Step`, `JobInstance` y `JobExecution`;
- construir un paso por chunks con lector, procesador y escritor, y uno con tasklet;
- crear las tablas de metadatos de Spring Batch con Flyway y leer en ellas qué pasó;
- ejecutar el trabajo desde la línea de órdenes y leer su código de salida.

**Conceptos clave:** Job, Step, chunk, ItemReader, ItemProcessor, ItemWriter, tasklet, JobRepository

#### El problema
La transportadora recibe cada noche `liquidacion-AAAA-MM-DD.csv` con 1 000 entregas. Hay que calcular la comisión
de cada una (1 500 COP más el 2 % del recaudo si se entregó, 800 si se devolvió) y luego los totales por repartidor.
Un bucle que lee todo a memoria y lo guarda en una transacción gigante funciona con 1 000 líneas, pero no con un
millón, y si falla en la línea 900 000 pierde todo. ¿Cómo organizas el trabajo para que avance por partes?

#### Glosario del tema

**Job**
- **Definición técnica:** interfaz de Spring Batch (`org.springframework.batch.core.job.Job`) que representa un proceso por lotes completo, formado por uno o más pasos en un orden.
- **En palabras sencillas:** la receta completa: «importar y luego resumir».
- **Dónde se rompe la comparación:** una receta se cocina igual cada vez; un trabajo se ejecuta con parámetros distintos (la fecha).
- **Ejemplo:** `new JobBuilder("liquidacionJob", repositorio).start(importarEntregas).next(resumirPorRepartidor).build()`.
- **Error típico:** cambiar el nombre del job entre versiones: las ejecuciones viejas quedan bajo el nombre anterior.

**Step**
- **Definición técnica:** fase independiente de un trabajo, con su propio estado y contadores en `BATCH_STEP_EXECUTION`.
- **En palabras sencillas:** un paso de la receta, que se puede repetir sin rehacer los anteriores.
- **Dónde se rompe la comparación:** si un paso terminó, al reiniciar el trabajo Spring Batch lo salta.
- **Ejemplo:** `importarEntregas` y `resumirPorRepartidor`.
- **Error típico:** meter todo en un solo paso y perder la posibilidad de reiniciar por fases.

**chunk**
- **Definición técnica:** grupo de N elementos que se leen y procesan de a uno y se escriben juntos dentro de una sola transacción; N es el *commit interval*.
- **En palabras sencillas:** llenar una caja de 100 paquetes y sellarla; si algo falla, se rehace solo esa caja.
- **Dónde se rompe la comparación:** la caja no se sella hasta que el escritor termina; lo leído antes del fallo se vuelve a leer.
- **Ejemplo:** `.<LineaLiquidacion, LiquidacionEntrega>chunk(100)`: 10 commits para 1 000 líneas.
- **Error típico:** chunk de 1 (un commit por línea, lento) o de 100 000 (rollbacks enormes).

**ItemReader**
- **Definición técnica:** interfaz con `read()`, que devuelve el siguiente elemento o `null` cuando no hay más.
- **En palabras sencillas:** quien saca los paquetes de la banda uno por uno.
- **Dónde se rompe la comparación:** un lector con estado (`ItemStream`) guarda su posición para poder reanudar.
- **Ejemplo:** `FlatFileItemReader<LineaLiquidacion>` sobre el CSV, separado por `;`.
- **Error típico:** devolver una lista completa en vez de un elemento por llamada.

**ItemProcessor**
- **Definición técnica:** interfaz con `process(I)`, que transforma un elemento en otro, lo filtra devolviendo `null` o lanza una excepción.
- **En palabras sencillas:** la mesa donde se revisa y etiqueta cada paquete.
- **Dónde se rompe la comparación:** puede ejecutarse más de una vez para el mismo elemento si hay reintentos.
- **Ejemplo:** `CalculadorComision`, que valida y calcula la comisión.
- **Error típico:** hacer efectos externos (enviar un SMS) en el procesador: un reintento los repite.

**ItemWriter**
- **Definición técnica:** interfaz con `write(Chunk)`, que recibe todos los elementos de un chunk y los guarda.
- **En palabras sencillas:** quien carga la caja completa en el camión.
- **Dónde se rompe la comparación:** recibe una lista, no un elemento: el lote JDBC se envía de una vez.
- **Ejemplo:** `JdbcBatchItemWriter` con `INSERT … ON CONFLICT`.
- **Error típico:** escribir fila por fila dentro del escritor y perder el envío por lotes.

**tasklet**
- **Definición técnica:** paso de una sola operación (`Tasklet.execute`) que devuelve `RepeatStatus.FINISHED` cuando termina.
- **En palabras sencillas:** una tarea de un solo golpe, como barrer la bodega al cerrar.
- **Dónde se rompe la comparación:** no tiene lector ni chunks: si falla, se repite completa.
- **Ejemplo:** `resumirPorRepartidor`, un `DELETE` y un `INSERT … SELECT … GROUP BY`.
- **Error típico:** usar un tasklet para procesar millones de filas en memoria.

**JobRepository**
- **Definición técnica:** componente que guarda instancias, ejecuciones, parámetros, contadores y contextos en las tablas `BATCH_*`.
- **En palabras sencillas:** la bitácora del supervisor: qué se corrió, con qué fecha, hasta dónde y cómo terminó.
- **Dónde se rompe la comparación:** la bitácora es la que decide si se puede volver a correr; no es solo un registro.
- **Ejemplo:** `JdbcJobRepository` sobre PostgreSQL, con el esquema creado por `V1__esquema_spring_batch.sql`.
- **Error típico:** no crear las tablas en una base que no es embebida: Boot solo las crea solo en bases embebidas.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo

Piensa en la bodega al cierre del día. Llegan mil paquetes que hay que revisar, etiquetar y cargar. Nadie los carga
uno por uno al camión, ni espera a revisar los mil para cargar alguno. Se llenan cajas de cien: se revisa cada
paquete, se sella la caja y se anota en la bitácora «caja 6 cargada».

Si a mitad de la caja 7 se va la luz, al volver no se empieza de cero. La bitácora dice que hay seis cajas cargadas.
Se rehace la caja 7 y se sigue.

Spring Batch es ese método. La caja es un **chunk**. El que saca paquetes es el **lector**; el que revisa, el
**procesador**; el que carga, el **escritor**. La bitácora es el **JobRepository**, en tablas de PostgreSQL.

El cierre del día tiene dos fases: cargar y luego sacar los totales por repartidor. Cada fase es un **paso**; las dos
juntas son el **trabajo**.

##### 2. Definición formal y vocabulario

Un **Job** tiene un nombre y una secuencia de **Steps**. Cada vez que se lanza con unos parámetros identificadores
nace o se reutiliza una **JobInstance**: «la liquidación del 2026-11-24». Cada intento de correr esa instancia es una
**JobExecution**. Una instancia puede tener varias ejecuciones: una fallida y otra exitosa.

Un paso por chunks repite un ciclo. Lee y procesa elementos hasta juntar N; escribe los N; confirma la transacción y
guarda en el **JobRepository** los contadores y el `ExecutionContext` del paso. El contexto lleva la posición del
lector, como `lectorLiquidacion.read.count`.

Spring Batch 6 reescribió este ciclo en `ChunkOrientedStep`, construido con `StepBuilder.chunk(int)`. La forma
anterior, `chunk(int, PlatformTransactionManager)` y `SimpleStepBuilder`, quedó deprecada para eliminarse. Los paquetes
de lectores y escritores se movieron a `org.springframework.batch.infrastructure.item`.

Un **tasklet** es la otra forma de paso: una sola llamada dentro de una transacción. Sirve para operaciones que la base
de datos hace mejor sola, como un `INSERT … SELECT`.

##### 3. Cómo funciona por dentro, paso a paso

```mermaid
sequenceDiagram
  participant O as JobOperator
  participant R as JobRepository
  participant S as ChunkOrientedStep
  participant L as FlatFileItemReader
  participant P as CalculadorComision
  participant W as JdbcBatchItemWriter
  O->>R: crea JobInstance(fecha) y JobExecution
  O->>S: execute(stepExecution)
  S->>L: open(contexto) — vuelve a la posición guardada
  loop cada chunk de 100
    S->>S: BEGIN
    S->>L: read() ×100
    S->>P: process(item) ×100
    S->>W: write(chunk)
    S->>R: guarda contadores y read.count
    S->>S: COMMIT
  end
  S->>R: paso COMPLETED
```

Primero, Spring Boot autoconfigura un `JdbcJobRepository` y un `JobOperator` sobre el `DataSource`. Con
`spring.batch.jdbc.initialize-schema: never`, Boot no toca el esquema; Flyway lo crea con la migración `V1`, copiada
del archivo `schema-postgresql.sql` del propio jar de Spring Batch.

Segundo, el `JobOperator` recibe el trabajo y los parámetros. Busca en `BATCH_JOB_INSTANCE` una instancia con el
mismo nombre y la misma clave de parámetros identificadores. Si no existe, la crea; luego crea la ejecución.

Tercero, el primer paso abre el lector. El lector y el procesador son beans `@StepScope`: se crean de nuevo en cada
ejecución del paso, y así pueden recibir `#{jobParameters['fecha']}`:

```java
@Bean
@StepScope
FlatFileItemReader<LineaLiquidacion> lectorLiquidacion(@Value("#{jobParameters['fecha']}") LocalDate fecha, …)
```

Cuarto, el paso abre una transacción, lee y procesa 100 elementos y pasa el chunk al escritor. `JdbcBatchItemWriter`
arma un lote JDBC con los 100 `INSERT` y lo envía en un solo viaje. `beanMapped()` toma `:fecha`, `:guia` y demás de
los componentes del `record`.

Quinto, antes del *commit*, el paso actualiza `BATCH_STEP_EXECUTION` y `BATCH_STEP_EXECUTION_CONTEXT` dentro de la
misma transacción. Si la base se cae justo después, los datos y la posición quedan coherentes.

Sexto, cuando el lector devuelve `null`, el paso termina. El trabajo pasa al tasklet, que borra y recalcula los
totales del día con SQL.

##### 4. Reglas, variantes y casos límite

Una `JobInstance` completada no se vuelve a ejecutar con los mismos parámetros identificadores. Spring Batch lanza
`JobInstanceAlreadyCompleteException` (Tema 3). Los parámetros no identificadores (`addString(…, false)`) no cuentan
para la identidad.

Un paso `COMPLETED` se salta al reiniciar una ejecución fallida. Si un paso debe repetirse siempre, se marca con
`allowStartIfComplete(true)`.

El nombre del lector (`.name("lectorLiquidacion")`) es el prefijo de sus claves en el contexto. Si dos lectores
comparten nombre en un paso, sus posiciones se mezclan.

El escritor recibe la lista entera. Una excepción en el escritor revierte el chunk completo; con tolerancia a fallos,
Spring Batch reprocesa ese chunk elemento por elemento para encontrar al culpable (Tema 2).

Spring Boot no crea el esquema de Spring Batch en bases que no son embebidas: el valor por defecto de
`spring.batch.jdbc.initialize-schema` es `embedded`. Con PostgreSQL debes elegir `always` o, mejor, versionarlo con
Flyway. Al subir de Spring Batch 5 a 6 hay un script de migración en `org/springframework/batch/core/migration/6.0`.

Desde la línea de órdenes, `JobLauncherApplicationRunner` de Boot lanza el trabajo al arrancar si
`spring.batch.job.enabled` es `true`. Los argumentos `nombre=valor,tipo` se convierten en parámetros. El código de
salida del proceso refleja el estado: 0 si terminó bien.

##### 5. Relación con lo que ya sabes y lo que viene

En el Módulo 3 aprendiste que una transacción agrupa escrituras. Spring Batch abre una por chunk, no una por trabajo:
es la diferencia entre perder 100 líneas y perder 1 000 000 cuando algo falla.

El `JdbcClient` del Módulo 3, Tema 2 aparece en el tasklet y en el registro de rechazos. `JdbcBatchItemWriter` es su
pariente especializado: agrupa en lote los `INSERT` de un chunk.

El Tema 2 agrega tolerancia a fallos: reintentar lo pasajero, saltar lo dañado y retomar después de una caída. El
Tema 3 decide quién lanza el trabajo y cómo se opera en producción.

#### Problema resuelto 1.1
Construye el trabajo de liquidación y ejecútalo desde la línea de órdenes para el 2026-11-24.

**Razonamiento:**
1. La línea del CSV es un `record` de cinco campos; el resultado, otro con la fecha y la comisión.
2. Lector y procesador son `@StepScope` para recibir la fecha del trabajo.
3. El escritor usa `ON CONFLICT` para que repetir una guía actualice en vez de duplicar (se aprovecha en el Tema 2).
4. El resumen por repartidor es un tasklet: lo hace PostgreSQL en una sola sentencia.
5. `main` sale con el código del trabajo cuando se usa como herramienta de línea de órdenes.

```sql
-- Resultado del paso 1: una fila por guía y día. La llave primaria hace idempotente la escritura.
CREATE TABLE liquidacion_entrega (
    fecha         DATE        NOT NULL,
    guia          VARCHAR(10) NOT NULL,
    repartidor    VARCHAR(10) NOT NULL,
    ciudad        VARCHAR(40) NOT NULL,
    estado        VARCHAR(12) NOT NULL,
    recaudo_cop   INTEGER     NOT NULL,
    comision_cop  INTEGER     NOT NULL,
    PRIMARY KEY (fecha, guia)
);

-- Líneas que el paso 1 saltó, con el motivo, para revisarlas a mano
CREATE TABLE rechazo_liquidacion (
    id         BIGSERIAL PRIMARY KEY,
    fecha      DATE         NOT NULL,
    referencia VARCHAR(60)  NOT NULL,
    motivo     VARCHAR(300) NOT NULL
);

-- Resultado del paso 2: totales por repartidor y día
CREATE TABLE resumen_repartidor (
    fecha        DATE        NOT NULL,
    repartidor   VARCHAR(10) NOT NULL,
    entregas     INTEGER     NOT NULL,
    recaudo_cop  BIGINT      NOT NULL,
    comision_cop BIGINT      NOT NULL,
    PRIMARY KEY (fecha, repartidor)
);
```

```java
package com.academia.envios.liquidacion;

/** Una línea del archivo tal como llega: guia;repartidor;ciudad;estado;recaudo_cop. */
public record LineaLiquidacion(String guia, String repartidor, String ciudad, String estado, int recaudoCop) {}
```

```java
package com.academia.envios.liquidacion;

import java.time.LocalDate;

/** Una línea validada y con la comisión calculada, lista para guardar. */
public record LiquidacionEntrega(LocalDate fecha, String guia, String repartidor, String ciudad, String estado,
                                 int recaudoCop, int comisionCop) {}
```

```java
package com.academia.envios.liquidacion;

import java.time.LocalDate;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.batch.infrastructure.item.ItemProcessor;

/**
 * Valida la línea y calcula la comisión del repartidor: 1 500 COP + 2 % del recaudo si se entregó, 800 si se devolvió.
 * Simula un servicio de tarifas que falla una vez con las guías múltiplo de 250.
 */
public class CalculadorComision implements ItemProcessor<LineaLiquidacion, LiquidacionEntrega> {

    private static final Logger log = LoggerFactory.getLogger(CalculadorComision.class);
    private static final Set<String> YA_FALLARON = ConcurrentHashMap.newKeySet();
    private static final Set<String> CAIDAS = ConcurrentHashMap.newKeySet();

    private final LocalDate fecha;
    private final long pausaMs;
    private final String fallarEn;

    public CalculadorComision(LocalDate fecha, long pausaMs, String fallarEn) {
        this.fecha = fecha;
        this.pausaMs = pausaMs;
        this.fallarEn = fallarEn;
    }

    @Override
    public LiquidacionEntrega process(LineaLiquidacion l) throws Exception {
        if (pausaMs > 0) {
            Thread.sleep(pausaMs);
        }
        if (l.guia().equals(fallarEn) && CAIDAS.add(l.guia())) {
            throw new IllegalStateException("corte de energía simulado procesando " + l.guia());
        }
        if (l.recaudoCop() < 0) {
            throw new LiquidacionInvalidaException("recaudo negativo (" + l.recaudoCop() + ") en " + l.guia());
        }
        int numero = Integer.parseInt(l.guia().substring(3));
        if (numero % 250 == 0 && YA_FALLARON.add(l.guia())) {
            log.warn("servicio de tarifas no responde para {}", l.guia());
            throw new TarifaNoDisponibleException("tarifas sin respuesta para " + l.guia());
        }
        int comision = switch (l.estado()) {
            case "ENTREGADO" -> 1_500 + l.recaudoCop() * 2 / 100;
            case "DEVUELTO" -> 800;
            default -> throw new LiquidacionInvalidaException("estado desconocido " + l.estado() + " en " + l.guia());
        };
        return new LiquidacionEntrega(fecha, l.guia(), l.repartidor(), l.ciudad(), l.estado(), l.recaudoCop(), comision);
    }
}
```

```java
package com.academia.envios.liquidacion;

import java.time.LocalDate;
import javax.sql.DataSource;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.batch.core.configuration.annotation.StepScope;
import org.springframework.batch.core.job.Job;
import org.springframework.batch.core.job.builder.JobBuilder;
import org.springframework.batch.core.repository.JobRepository;
import org.springframework.batch.core.step.Step;
import org.springframework.batch.core.step.builder.StepBuilder;
import org.springframework.batch.infrastructure.item.database.JdbcBatchItemWriter;
import org.springframework.batch.infrastructure.item.database.builder.JdbcBatchItemWriterBuilder;
import org.springframework.batch.infrastructure.item.file.FlatFileItemReader;
import org.springframework.batch.infrastructure.item.file.FlatFileParseException;
import org.springframework.batch.infrastructure.item.file.builder.FlatFileItemReaderBuilder;
import org.springframework.batch.infrastructure.repeat.RepeatStatus;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.FileSystemResource;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.transaction.PlatformTransactionManager;

@Configuration
public class LiquidacionJobConfig {

    private static final Logger log = LoggerFactory.getLogger(LiquidacionJobConfig.class);

    /** Trabajo de dos pasos: importar el archivo del día y resumir por repartidor. */
    @Bean
    Job liquidacionJob(JobRepository repositorio, Step importarEntregas, Step resumirPorRepartidor) {
        return new JobBuilder("liquidacionJob", repositorio)
                .start(importarEntregas)
                .next(resumirPorRepartidor)
                .build();
    }

    /** Chunk de 100: leer y procesar de a una línea, escribir y confirmar de a 100. */
    @Bean
    Step importarEntregas(JobRepository repositorio, PlatformTransactionManager tx,
                          FlatFileItemReader<LineaLiquidacion> lector, CalculadorComision calculador,
                          JdbcBatchItemWriter<LiquidacionEntrega> escritor, RegistroRechazos rechazos) {
        return new StepBuilder("importarEntregas", repositorio)
                .<LineaLiquidacion, LiquidacionEntrega>chunk(100)
                .reader(lector)
                .processor(calculador)
                .writer(escritor)
                .transactionManager(tx)
                .faultTolerant()
                .retry(TarifaNoDisponibleException.class)               // pasajero: se reintenta
                .retryLimit(3)
                .skip(FlatFileParseException.class)                     // línea ilegible: se salta
                .skip(LiquidacionInvalidaException.class)               // dato imposible: se salta
                .skipLimit(10)                                          // más de 10 saltos = archivo dañado
                .skipListener(rechazos)
                .build();
    }

    @Bean
    @StepScope   // un lector nuevo por ejecución, con el archivo de la fecha recibida como parámetro
    FlatFileItemReader<LineaLiquidacion> lectorLiquidacion(@Value("#{jobParameters['fecha']}") LocalDate fecha,
                                                           @Value("${academia.liquidacion.carpeta}") String carpeta) {
        return new FlatFileItemReaderBuilder<LineaLiquidacion>()
                .name("lectorLiquidacion")                              // prefijo de las claves de reinicio
                .resource(new FileSystemResource(carpeta + "/liquidacion-" + fecha + ".csv"))
                .linesToSkip(1)
                .delimited().delimiter(";")
                .names("guia", "repartidor", "ciudad", "estado", "recaudoCop")
                .targetType(LineaLiquidacion.class)
                .build();
    }

    @Bean
    @StepScope
    CalculadorComision calculadorComision(@Value("#{jobParameters['fecha']}") LocalDate fecha,
                                          @Value("${academia.liquidacion.pausa-ms}") long pausaMs,
                                          @Value("${academia.liquidacion.fallar-en}") String fallarEn) {
        return new CalculadorComision(fecha, pausaMs, fallarEn);
    }

    @Bean
    @StepScope
    RegistroRechazos registroRechazos(JdbcClient jdbc, @Value("#{jobParameters['fecha']}") LocalDate fecha) {
        return new RegistroRechazos(jdbc, fecha);
    }

    /** ON CONFLICT: volver a escribir la misma guía del mismo día actualiza en vez de duplicar. */
    @Bean
    JdbcBatchItemWriter<LiquidacionEntrega> escritorLiquidacion(DataSource dataSource) {
        return new JdbcBatchItemWriterBuilder<LiquidacionEntrega>()
                .dataSource(dataSource)
                .sql("""
                        INSERT INTO liquidacion_entrega (fecha, guia, repartidor, ciudad, estado, recaudo_cop, comision_cop)
                        VALUES (:fecha, :guia, :repartidor, :ciudad, :estado, :recaudoCop, :comisionCop)
                        ON CONFLICT (fecha, guia) DO UPDATE SET repartidor = EXCLUDED.repartidor,
                            ciudad = EXCLUDED.ciudad, estado = EXCLUDED.estado,
                            recaudo_cop = EXCLUDED.recaudo_cop, comision_cop = EXCLUDED.comision_cop""")
                .beanMapped()                                         // :fecha, :guia… desde los componentes del record
                .build();
    }

    /** Paso tasklet: una sola operación SQL, rehecha completa en cada ejecución. */
    @Bean
    Step resumirPorRepartidor(JobRepository repositorio, PlatformTransactionManager tx, JdbcClient jdbc) {
        return new StepBuilder("resumirPorRepartidor", repositorio)
                .tasklet((contribucion, contexto) -> {
                    LocalDate fecha = (LocalDate) contexto.getStepContext().getJobParameters().get("fecha");
                    jdbc.sql("DELETE FROM resumen_repartidor WHERE fecha = ?").param(fecha).update();
                    int filas = jdbc.sql("""
                            INSERT INTO resumen_repartidor (fecha, repartidor, entregas, recaudo_cop, comision_cop)
                            SELECT fecha, repartidor, count(*), sum(recaudo_cop), sum(comision_cop)
                            FROM liquidacion_entrega WHERE fecha = ? GROUP BY fecha, repartidor""")
                            .param(fecha).update();
                    log.info("resumen de {}: {} repartidores", fecha, filas);
                    return RepeatStatus.FINISHED;
                }, tx)
                .build();
    }
}
```

```java
package com.academia.envios;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class Sb12Application {

    public static void main(String[] args) {
        ConfigurableApplicationContext contexto = SpringApplication.run(Sb12Application.class, args);
        // Modo «línea de órdenes» (spring.batch.job.enabled=true): el trabajo ya corrió; salir con su código.
        // Modo servidor: no salir, para que el planificador y la API sigan vivos.
        if (contexto.getEnvironment().getProperty("spring.batch.job.enabled", Boolean.class, false)) {
            System.exit(SpringApplication.exit(contexto));
        }
    }
}
```

```text
$ java -jar build/libs/sb12-0.0.1-SNAPSHOT.jar --server.port=0 --spring.batch.job.enabled=true fecha=2026-11-24,java.time.LocalDate; echo "código de salida: $?"
02:24:49.832 INFO com.academia.envios.Sb12Application: Started Sb12Application in 4.75 seconds (process running for 5.325)
02:24:50.036 INFO o.s.b.c.l.s.TaskExecutorJobLauncher: Job: [SimpleJob: [name=liquidacionJob]] launched with the following parameters: [{JobParameter{name='fecha', value=2026-11-24, …}] …
02:24:50.067 INFO o.s.batch.core.step.AbstractStep: Executing step: [importarEntregas]
02:24:50.184 WARN c.a.envios.liquidacion.RegistroRechazos: saltada línea 138: no se pudo leer: EN-10137;R-103;Cali;ENTREGADO;12.500,00
02:24:50.264 WARN c.a.e.liquidacion.CalculadorComision: servicio de tarifas no responde para EN-10250
02:24:51.381 WARN c.a.e.liquidacion.CalculadorComision: servicio de tarifas no responde para EN-10500
02:24:52.406 WARN c.a.envios.liquidacion.RegistroRechazos: saltada línea 513: no se pudo leer: EN-10512;R-105;Pereira;ENTREGADO
02:24:52.458 WARN c.a.e.liquidacion.CalculadorComision: servicio de tarifas no responde para EN-10750
02:24:53.494 WARN c.a.envios.liquidacion.RegistroRechazos: saltada EN-10803: recaudo negativo (-4000) en EN-10803
02:24:53.518 WARN c.a.e.liquidacion.CalculadorComision: servicio de tarifas no responde para EN-11000
02:24:54.538 INFO o.s.batch.core.step.AbstractStep: Step: [importarEntregas] executed in 4s473ms
02:24:54.568 INFO o.s.batch.core.step.AbstractStep: Executing step: [resumirPorRepartidor]
02:24:54.579 INFO c.a.e.liquidacion.LiquidacionJobConfig: resumen de 2026-11-24: 8 repartidores
02:24:54.582 INFO o.s.batch.core.step.AbstractStep: Step: [resumirPorRepartidor] executed in 15ms
02:24:54.594 INFO o.s.b.c.l.s.TaskExecutorJobLauncher: Job: [SimpleJob: [name=liquidacionJob]] completed with the following parameters: [{JobParameter{name='fecha', value=2026-11-24, …}] …
código de salida: 0
```

```text
$ docker exec sb12-pg psql -U envios -c "SELECT step_name, status, read_count AS leidas, write_count AS escritas, read_skip_count AS saltos_lectura, process_skip_count AS saltos_proceso, commit_count AS commits FROM batch_step_execution ORDER BY step_execution_id" -c "SELECT count(*) AS filas, sum(recaudo_cop) AS recaudo, sum(comision_cop) AS comision FROM liquidacion_entrega WHERE fecha = '2026-11-24'" -c "SELECT * FROM resumen_repartidor WHERE fecha = '2026-11-24' ORDER BY repartidor LIMIT 3" -c "SELECT referencia, motivo FROM rechazo_liquidacion"
      step_name       |  status   | leidas | escritas | saltos_lectura | saltos_proceso | commits 
----------------------+-----------+--------+----------+----------------+----------------+---------
 importarEntregas     | COMPLETED |    998 |      997 |              2 |              1 |      10
 resumirPorRepartidor | COMPLETED |      0 |        0 |              0 |              0 |       1
(2 rows)

 filas | recaudo  | comision 
-------+----------+----------
   997 | 45152500 |  2329950
(1 row)

   fecha    | repartidor | entregas | recaudo_cop | comision_cop 
------------+------------+----------+-------------+--------------
 2026-11-24 | R-101      |      131 |     6142500 |       312350
 2026-11-24 | R-102      |      137 |     5802500 |       309650
 2026-11-24 | R-103      |      127 |     5825000 |       299300
(3 rows)

 referencia |                          motivo                          
------------+----------------------------------------------------------
 línea 138  | no se pudo leer: EN-10137;R-103;Cali;ENTREGADO;12.500,00
 línea 513  | no se pudo leer: EN-10512;R-105;Pereira;ENTREGADO
 EN-10803   | recaudo negativo (-4000) en EN-10803
(3 rows)
```

**Explicación por partes.**
- La primera línea del trabajo muestra el único parámetro identificador: `fecha`.
- `importarEntregas` tardó 4,5 s, casi todo en los cuatro reintentos del servicio de tarifas (Tema 2).
- La tabla de pasos cuenta 998 lecturas (1 000 líneas menos 2 ilegibles), 997 escrituras y 10 *commits*: uno por
  chunk de 100.
- El tasklet escribió 8 filas, una por repartidor, y el proceso terminó con código 0.

> **Error común.** Envolver `main` en `System.exit(SpringApplication.exit(…))` sin condición. Sirve para la línea de
> órdenes, pero mata el modo servidor:
>
> ```text
> $ java -jar build/libs/sb12-0.0.1-SNAPSHOT.jar; echo "código de salida: $?"
> 02:26:31.852 INFO com.academia.envios.Sb12Application: Started Sb12Application in 7.388 seconds (process running for 7.966)
> código de salida: 0
> ```
>
> La aplicación arrancó y salió con código 0 en el mismo instante: ni la API ni el planificador quedaron vivos. La
> versión final solo llama `System.exit` cuando `spring.batch.job.enabled` es `true`.

> **Buena práctica.** Versiona el esquema de Spring Batch con Flyway, copiado del jar de la versión que usas. Así la
> actualización a una versión nueva es una migración revisada, no una sorpresa al arrancar.

> **Prevenir errores.** Nombra cada lector (`.name(...)`). El nombre es el prefijo de su posición en el contexto. Sin
> él, `ItemStreamSupport` usa el nombre del bean o de la clase, y un cambio de nombre del bean entre versiones deja
> huérfana la posición guardada de una ejecución fallida.

> **Rendimiento.** El chunk de 100 dio 10 *commits* y 10 lotes JDBC para 997 filas. Con chunk 1 serían 997 *commits*.
> Mide con tus datos: 100 a 1 000 es un buen rango de partida.

#### Checkpoint 1.1
Con chunk de 250, ¿cuántos *commits* haría `importarEntregas` para el mismo archivo?

Respuesta: 4. Las 998 líneas leídas caben en cuatro chunks de 250 (el último incompleto).

#### Checkpoint 1.2
¿Por qué el lector necesita `@StepScope` y el escritor no?

Respuesta: el lector depende de la fecha del trabajo (`jobParameters['fecha']`); el escritor usa la misma SQL para cualquier fecha.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Prepara datos y base
Ejecuta `./servicios.sh` y genera los archivos con `GenerarLiquidacion.java`.

#### Paso 2 · Ejecuta el trabajo
Compila con `./gradlew bootJar -x test` y ejecuta
`java -jar build/libs/sb12-0.0.1-SNAPSHOT.jar --spring.batch.job.enabled=true fecha=2026-11-24,java.time.LocalDate`.

#### Paso 3 · Lee la bitácora
Consulta `batch_step_execution`, `liquidacion_entrega` y `resumen_repartidor` con `psql`.

#### Resumen
- Un **Job** es la secuencia de **Steps**; cada ejecución queda en el **JobRepository**.
- Un paso por **chunk** lee y procesa de a uno y escribe y confirma de a N.
- **ItemReader**, **ItemProcessor** e **ItemWriter** separan leer, transformar y guardar.
- Un **tasklet** es un paso de una sola operación.
- En Spring Batch 6, `StepBuilder.chunk(int)` crea un `ChunkOrientedStep`; la forma con `PlatformTransactionManager` está deprecada.
- Con PostgreSQL, el esquema `BATCH_*` lo creas tú: Boot solo lo crea en bases embebidas.

#### Ejercicio verificable 1
Básico. ¿Cuántas filas tiene `liquidacion_entrega` para el 2026-11-24 y cuánto suma la comisión?

Respuesta esperada: 997 filas y 2 329 950 COP (`SELECT count(*), sum(comision_cop) …`).

#### Ejercicio verificable 2
Intermedio. Calcula a mano la comisión de `EN-10001` (entregada, 37 500 COP de recaudo).

Respuesta esperada: 1 500 + 2 % de 37 500 = 2 250 COP.

#### Ejercicio verificable 3
Reto. ¿Cuántas entregas, recaudo y comisión tiene el repartidor `R-101` el 2026-11-24?

Respuesta esperada: 131 entregas, 6 142 500 COP de recaudo y 312 350 COP de comisión.

#### En el trabajo
Bancos, aseguradoras y operadores logísticos corren cada noche decenas de trabajos como este: conciliaciones,
facturación, cargue de archivos de aliados. El equipo de operación mira la tabla `BATCH_JOB_EXECUTION` cada mañana;
un `FAILED` dispara el procedimiento de reinicio del Tema 2.

</details>

### Tema 2: Reintentos, skip e idempotencia en batch · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- volver tolerante a fallos un paso por chunks con `faultTolerant()`, `retry` y `skip`;
- registrar cada elemento saltado con un `SkipListener` y entender cuándo se pierde ese registro;
- reiniciar un trabajo fallido y comprobar en los metadatos que retomó desde el último chunk confirmado;
- diseñar una escritura idempotente que tolere reprocesar un chunk completo.

**Conceptos clave:** tolerancia a fallos, retry, skip, límite de saltos, SkipListener, reinicio, escritura idempotente

#### El problema
El archivo del 2026-11-22 tiene una cifra con formato europeo (`12.500,00`), una línea con una columna menos y un
recaudo negativo. Además, el servicio de tarifas falla a veces por un segundo, y a medianoche hubo un corte de energía
mientras se procesaba la guía `EN-10650`. ¿El trabajo debe morir con la primera línea mala? ¿Debe empezar de cero
después del corte? ¿Qué impide que una línea quede dos veces?

#### Glosario del tema

**tolerancia a fallos**
- **Definición técnica:** modo de `ChunkOrientedStep` (`faultTolerant()`) que aplica una política de reintentos y una de saltos a las excepciones de lectura, proceso y escritura.
- **En palabras sencillas:** el paso deja de rendirse al primer problema y decide qué hacer según el tipo de problema.
- **Dónde se rompe la comparación:** solo actúa sobre las excepciones que declares; las demás siguen tumbando el paso.
- **Ejemplo:** `.faultTolerant().retry(TarifaNoDisponibleException.class).skip(FlatFileParseException.class)`.
- **Error típico:** declarar `retry` o `skip` sin `faultTolerant()`.

**retry**
- **Definición técnica:** volver a ejecutar la operación que falló, hasta `retryLimit` veces, para las excepciones declaradas; Spring Batch 6 usa la `RetryPolicy` de Spring Framework 7.
- **En palabras sencillas:** volver a marcar cuando la línea está ocupada.
- **Dónde se rompe la comparación:** cada intento espera; por defecto, 1 000 ms entre intentos (`RetryPolicy.Builder.DEFAULT_DELAY`).
- **Ejemplo:** `.retry(TarifaNoDisponibleException.class).retryLimit(3)`.
- **Error típico:** reintentar errores de datos: el resultado es el mismo, tres veces más lento.

**skip**
- **Definición técnica:** descartar el elemento que causó una excepción declarada como saltable y continuar con el resto del chunk.
- **En palabras sencillas:** apartar el paquete roto y seguir cargando la caja.
- **Dónde se rompe la comparación:** el paquete apartado no desaparece del negocio: alguien debe revisarlo.
- **Ejemplo:** `.skip(LiquidacionInvalidaException.class)`.
- **Error típico:** saltar `Exception.class`: el trabajo «termina bien» aunque haya perdido la mitad de los datos.

**límite de saltos**
- **Definición técnica:** número máximo de elementos saltados en un paso (`skipLimit`, 10 por defecto); al superarlo se lanza `SkipLimitExceededException` y el paso falla.
- **En palabras sencillas:** si llegan demasiados paquetes rotos, el problema es el camión, no los paquetes.
- **Dónde se rompe la comparación:** cuenta saltos del paso entero, no por chunk.
- **Ejemplo:** `.skipLimit(10)`: un archivo con 12 cifras con coma falla en la línea 12.
- **Error típico:** subirlo a un millón para «que no falle» y procesar un archivo con otro formato.

**SkipListener**
- **Definición técnica:** oyente con `onSkipInRead`, `onSkipInProcess` y `onSkipInWrite`, llamado por cada elemento saltado dentro de la transacción del chunk.
- **En palabras sencillas:** la planilla donde se anota cada paquete apartado y el motivo.
- **Dónde se rompe la comparación:** si el chunk hace *rollback*, la anotación en la base también se borra.
- **Ejemplo:** `RegistroRechazos`, que inserta en `rechazo_liquidacion`.
- **Error típico:** confiar en el registro de la aplicación y no en la tabla: el log dice «saltada» aunque el chunk se haya revertido.

**reinicio**
- **Definición técnica:** nueva ejecución de una `JobInstance` cuyo último intento terminó `FAILED` o `STOPPED`; los pasos completados se saltan y los lectores retoman desde la posición guardada en su `ExecutionContext`.
- **En palabras sencillas:** volver a la bodega y seguir desde la última caja sellada.
- **Dónde se rompe la comparación:** se retoma desde el último *commit*, no desde la línea exacta del fallo.
- **Ejemplo:** el segundo arranque del 2026-11-22 leyó 400 líneas, no 1 000.
- **Error típico:** lanzar con parámetros distintos (otra hora en un parámetro identificador): nace una instancia nueva y no hay reinicio.

**escritura idempotente**
- **Definición técnica:** escritura cuyo resultado es el mismo si se aplica una o varias veces, por ejemplo `INSERT … ON CONFLICT DO UPDATE` sobre una llave natural.
- **En palabras sencillas:** cargar dos veces el mismo paquete deja un solo paquete en el camión.
- **Dónde se rompe la comparación:** solo protege si la llave identifica de verdad el elemento (`fecha` + `guia`).
- **Ejemplo:** `PRIMARY KEY (fecha, guia)` en `liquidacion_entrega`.
- **Error típico:** usar una llave artificial (`BIGSERIAL`) y duplicar todo al reprocesar.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo

Un supervisor de bodega tiene tres reglas. Si la báscula se traba, espera un segundo y vuelve a pesar: eso es un
reintento. Si un paquete llega roto, lo aparta, anota por qué y sigue: eso es un salto. Si llegan más de diez
paquetes rotos, para todo y llama al proveedor: eso es el límite.

Hay una cuarta regla para los apagones. Cuando vuelve la luz, el supervisor no descarga el camión: mira la bitácora,
ve que se sellaron seis cajas y sigue con la séptima. Y como cada paquete tiene una guía única, si por error se carga
dos veces, el sistema lo reconoce.

El trabajo de liquidación sigue las mismas reglas. El servicio de tarifas se reintenta. Las líneas ilegibles o
imposibles se saltan y quedan en `rechazo_liquidacion`. El corte de energía hace fallar el paso, y el siguiente
arranque retoma desde el último chunk.

##### 2. Definición formal y vocabulario

Un paso con **tolerancia a fallos** clasifica cada excepción. Si es reintentable, el paso vuelve a llamar a la
operación según la `RetryPolicy`. Si es saltable, descarta el elemento, incrementa el contador de saltos y avisa al
**SkipListener**. Si no es ninguna de las dos, el chunk hace *rollback* y el paso falla.

En Spring Batch 6.1, `retry(…)` y `retryLimit(3)` construyen `RetryPolicy.builder().maxRetries(3)` de Spring
Framework 7. Su espera por defecto es de 1 000 ms. El **límite de saltos** por defecto es 10.

Los saltos se cuentan por origen: `READ_SKIP_COUNT` para el lector y `PROCESS_SKIP_COUNT` para el procesador. Una
línea con formato malo falla al leer (`FlatFileParseException`). Un recaudo negativo falla al procesar.

El **reinicio** depende del `ExecutionContext`. Después de cada *commit*, el paso guarda
`lectorLiquidacion.read.count`. Al reiniciar, `FlatFileItemReader.open` lee ese número y salta esas líneas. La
**escritura idempotente** cubre lo que el reinicio no cubre: un chunk que se escribió pero cuyo contexto no alcanzó a
guardarse, o una ejecución nueva sobre datos ya cargados.

##### 3. Cómo funciona por dentro, paso a paso

```mermaid
flowchart TD
  L["read()"] -->|FlatFileParseException| SR["skip en lectura<br/>onSkipInRead"]
  L --> P["process()"]
  P -->|TarifaNoDisponibleException| RT{"¿quedan reintentos?"}
  RT -->|sí, espera 1 s| P
  RT -->|no| F
  P -->|LiquidacionInvalidaException| SP["skip en proceso<br/>onSkipInProcess"]
  P -->|otra excepción| F["rollback del chunk<br/>paso FAILED"]
  P --> W["write(chunk)"]
  W --> C["guarda read.count y COMMIT"]
  SR --> L
  SP --> L
```

Primero, el lector intenta convertir la línea 138 (`12.500,00`) en `int`. La conversión falla dentro del lector y
llega como `FlatFileParseException`, que declaraste saltable. El paso llama a `onSkipInRead` y sigue con la línea 139.

Segundo, el procesador recibe `EN-10250` y lanza `TarifaNoDisponibleException`. El paso espera 1 s y vuelve a
procesar el mismo elemento; la segunda vez funciona. En la corrida, cada reintento sumó cerca de un segundo.

Tercero, `EN-10803` trae un recaudo negativo. El procesador lanza `LiquidacionInvalidaException`, el paso la salta y
llama a `onSkipInProcess`, que inserta el motivo en `rechazo_liquidacion` dentro de la transacción del chunk.

Cuarto, `EN-10650` lanza `IllegalStateException`, que no es saltable ni reintentable. El paso registra
`NonSkippableProcessException`, revierte el chunk 7 y termina `FAILED`. Los seis chunks anteriores ya están
confirmados, con `read.count = 600` en el contexto.

Quinto, el segundo arranque con la misma fecha encuentra la instancia fallida. Crea una ejecución nueva, salta los
pasos completos y abre el lector con `read.count = 600`. Lee de la 601 a la 1 000.

##### 4. Reglas, variantes y casos límite

Reintenta solo lo pasajero y salta solo lo determinista. La propia documentación del constructor lo recomienda:
reservar los reintentos para condiciones transitorias y llevar los errores de formato a la política de saltos.

El `SkipListener` corre dentro de la transacción del chunk. Si el chunk se revierte, su `INSERT` también. En la
corrida del archivo dañado, el registro mostró diez «saltada», pero la tabla quedó con 0 rechazos del día.

Un fallo en el escritor es distinto: el chunk entero se revierte. Con tolerancia a fallos, el paso lo reprocesa
elemento por elemento para aislar al culpable. Por eso el procesador puede ejecutarse dos veces por elemento: no le
pongas efectos externos.

El reinicio retoma desde el último *commit*, nunca desde la línea exacta. Lo que estaba en el chunk fallido se vuelve
a leer y a procesar. Si el procesador consulta un servicio externo, esas consultas se repiten.

La posición guardada depende de que el contexto se escriba bien. El Tema 3 muestra un caso real en el que una
detención guardó `read.count = 0` y el reinicio empezó desde la línea 1. Solo la escritura idempotente evitó
duplicados. Por eso las dos defensas van juntas.

Los parámetros identificadores definen la instancia. Si cada lanzamiento lleva la hora como parámetro identificador,
nunca hay reinicio: cada intento es una instancia nueva que empieza de cero.

##### 5. Relación con lo que ya sabes y lo que viene

El reintento del Módulo 9, Tema 4 y el del Módulo 10, Tema 2 envolvían un método o un mensaje. Aquí envuelve un
elemento dentro de un chunk, y el reintento no deshace los demás elementos del chunk.

La escritura idempotente es la misma idea que la inbox del Módulo 10, Tema 3: una llave que hace inofensivo el
duplicado. En batch la llave es natural (fecha y guía), no un id de evento.

El Tema 3 lleva esto a operación: lanzar con parámetros, detener a mano y reiniciar desde una API.

#### Problema resuelto 2.1
Procesa el archivo del 2026-11-22 con un corte de energía simulado en `EN-10650`, reinícialo y comprueba que no hay
pérdidas ni duplicados. Luego procesa un archivo con 12 cifras mal escritas.

**Razonamiento:**
1. Dos excepciones de dominio distinguen lo pasajero (`TarifaNoDisponibleException`) de lo imposible (`LiquidacionInvalidaException`).
2. `FlatFileParseException` también es saltable: una línea ilegible no debe tumbar el archivo.
3. `RegistroRechazos` guarda cada salto con su referencia.
4. `--academia.liquidacion.fallar-en=EN-10650` lanza una excepción no saltable una sola vez por JVM.

```java
package com.academia.envios.liquidacion;

/** Fallo pasajero del servicio de tarifas: tiene sentido reintentar. */
public class TarifaNoDisponibleException extends RuntimeException {
    public TarifaNoDisponibleException(String mensaje) {
        super(mensaje);
    }
}
```

```java
package com.academia.envios.liquidacion;

/** Dato imposible en una línea: se salta y se registra; reintentar no lo arregla. */
public class LiquidacionInvalidaException extends RuntimeException {
    public LiquidacionInvalidaException(String mensaje) {
        super(mensaje);
    }
}
```

```java
package com.academia.envios.liquidacion;

import java.time.LocalDate;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.batch.core.listener.SkipListener;
import org.springframework.batch.infrastructure.item.file.FlatFileParseException;
import org.springframework.jdbc.core.simple.JdbcClient;

/** Guarda cada línea saltada con su motivo. Spring Batch lo llama justo antes del commit del chunk. */
public class RegistroRechazos implements SkipListener<LineaLiquidacion, LiquidacionEntrega> {

    private static final Logger log = LoggerFactory.getLogger(RegistroRechazos.class);
    private final JdbcClient jdbc;
    private final LocalDate fecha;

    public RegistroRechazos(JdbcClient jdbc, LocalDate fecha) {
        this.jdbc = jdbc;
        this.fecha = fecha;
    }

    @Override
    public void onSkipInRead(Throwable error) {
        if (error instanceof FlatFileParseException e) {
            guardar("línea " + e.getLineNumber(), "no se pudo leer: " + e.getInput());
        }
    }

    @Override
    public void onSkipInProcess(LineaLiquidacion linea, Throwable error) {
        guardar(linea.guia(), error.getMessage());
    }

    private void guardar(String referencia, String motivo) {
        log.warn("saltada {}: {}", referencia, motivo);
        jdbc.sql("INSERT INTO rechazo_liquidacion (fecha, referencia, motivo) VALUES (?, ?, ?)")
                .params(fecha, referencia, motivo).update();
    }
}
```

La configuración de tolerancia está en `importarEntregas` de `LiquidacionJobConfig` (Tema 1): `retry`,
`retryLimit(3)`, dos `skip`, `skipLimit(10)` y el oyente.

Primera ejecución, con el corte:

```text
$ java -jar build/libs/sb12-0.0.1-SNAPSHOT.jar --server.port=0 --spring.batch.job.enabled=true --academia.liquidacion.fallar-en=EN-10650 fecha=2026-11-22,java.time.LocalDate; echo "código d
02:25:20.474 INFO com.academia.envios.Sb12Application: Started Sb12Application in 7.231 seconds (process running for 8.216)
02:25:20.860 INFO o.s.b.c.l.s.TaskExecutorJobLauncher: Job: [SimpleJob: [name=liquidacionJob]] launched with the following parameters: [{JobParameter{name='fecha', value=2026-11-22, …}] …
02:25:20.898 INFO o.s.batch.core.step.AbstractStep: Executing step: [importarEntregas]
02:25:21.068 WARN c.a.envios.liquidacion.RegistroRechazos: saltada línea 138: no se pudo leer: EN-10137;R-103;Cali;ENTREGADO;12.500,00
02:25:21.174 WARN c.a.e.liquidacion.CalculadorComision: servicio de tarifas no responde para EN-10250
02:25:22.306 WARN c.a.e.liquidacion.CalculadorComision: servicio de tarifas no responde para EN-10500
02:25:23.344 WARN c.a.envios.liquidacion.RegistroRechazos: saltada línea 513: no se pudo leer: EN-10512;R-105;Pereira;ENTREGADO
02:25:23.488 ERROR o.s.b.core.step.item.ChunkOrientedStep: Rolling back chunk transaction
org.springframework.batch.core.step.skip.NonSkippableProcessException: Skip policy rejected skipping item
Caused by: java.lang.IllegalStateException: corte de energía simulado procesando EN-10650
02:25:23.513 ERROR o.s.batch.core.step.AbstractStep: Encountered an error executing step importarEntregas in job liquidacionJob
org.springframework.batch.core.step.FatalStepExecutionException: Unable to process chunk
Caused by: org.springframework.batch.core.step.skip.NonSkippableProcessException: Skip policy rejected skipping item
Caused by: java.lang.IllegalStateException: corte de energía simulado procesando EN-10650
02:25:23.515 INFO o.s.batch.core.step.AbstractStep: Step: [importarEntregas] executed in 2s621ms
02:25:23.613 INFO o.s.b.c.l.s.TaskExecutorJobLauncher: Job: [SimpleJob: [name=liquidacionJob]] completed with the following parameters: [{JobParameter{name='fecha', value=2026-11-22, …}] …
código de salida: 5
```

```text
$ docker exec sb12-pg psql -U envios -c "SELECT e.job_execution_id AS ejec, s.step_name, s.status, s.read_count AS leidas, s.write_count AS escritas, s.commit_count AS commits, s.rollback_count AS rollbacks FROM batch_step_execution s JOIN batch_job_execution_params p USING (job_execution_id) JOIN batch_job_execution e USING (job_execution_id) WHERE p.parameter_name='fecha' AND p.parameter_value='2026-11-22' ORDER BY s.step_execution_id" -c "SELECT count(*) AS filas FROM liquidacion_entrega WHERE fecha='2026-11-22'"
 ejec |    step_name     | status | leidas | escritas | commits | rollbacks 
------+------------------+--------+--------+----------+---------+-----------
    2 | importarEntregas | FAILED |    698 |      598 |       6 |         1
(1 row)

 filas 
-------
   598
(1 row)
```

Lo que guardó el paso fallido en su contexto, leído con una herramienta del laboratorio:

```java
// LeerContextoPaso.java — muestra el ExecutionContext que Spring Batch guardó para un paso.
// Lee de la entrada estándar la columna SHORT_CONTEXT (Base64 de un HashMap serializado con Java).
import java.io.ByteArrayInputStream;
import java.io.ObjectInputStream;
import java.util.Base64;
import java.util.Map;
import java.util.TreeMap;

public class LeerContextoPaso {
    public static void main(String[] args) throws Exception {
        String base64 = new String(System.in.readAllBytes()).trim();
        try (var entrada = new ObjectInputStream(new ByteArrayInputStream(Base64.getDecoder().decode(base64)))) {
            @SuppressWarnings("unchecked")
            Map<String, Object> contexto = (Map<String, Object>) entrada.readObject();
            new TreeMap<>(contexto).forEach((clave, valor) -> System.out.println(clave + " = " + valor));
        }
    }
}
```

```text
$ docker exec sb12-pg psql -U envios -At -c 'SELECT short_context FROM batch_step_execution_context WHERE step_execution_id = 3' | java herramientas/LeerContextoPaso.java
batch.stepType = org.springframework.batch.core.step.item.ChunkOrientedStep
batch.version = 6.1.0
lectorLiquidacion.read.count = 600
```

Segunda ejecución, misma fecha, sin el corte:

```text
$ java -jar build/libs/sb12-0.0.1-SNAPSHOT.jar --server.port=0 --spring.batch.job.enabled=true fecha=2026-11-22,java.time.LocalDate; echo "código de salida: $?"
02:25:31.947 INFO com.academia.envios.Sb12Application: Started Sb12Application in 7.307 seconds (process running for 7.985)
02:25:32.159 INFO o.s.b.c.l.s.TaskExecutorJobLauncher: Job: [SimpleJob: [name=liquidacionJob]] launched with the following parameters: [{JobParameter{name='fecha', value=2026-11-22, …}] …
02:25:32.217 INFO o.s.batch.core.step.AbstractStep: Executing step: [importarEntregas]
02:25:32.483 WARN c.a.e.liquidacion.CalculadorComision: servicio de tarifas no responde para EN-10750
02:25:33.567 WARN c.a.envios.liquidacion.RegistroRechazos: saltada EN-10803: recaudo negativo (-4000) en EN-10803
02:25:33.620 WARN c.a.e.liquidacion.CalculadorComision: servicio de tarifas no responde para EN-11000
02:25:34.651 INFO o.s.batch.core.step.AbstractStep: Step: [importarEntregas] executed in 2s445ms
02:25:34.689 INFO o.s.batch.core.step.AbstractStep: Executing step: [resumirPorRepartidor]
02:25:34.700 INFO c.a.e.liquidacion.LiquidacionJobConfig: resumen de 2026-11-22: 8 repartidores
02:25:34.707 INFO o.s.batch.core.step.AbstractStep: Step: [resumirPorRepartidor] executed in 21ms
02:25:34.731 INFO o.s.b.c.l.s.TaskExecutorJobLauncher: Job: [SimpleJob: [name=liquidacionJob]] completed with the following parameters: [{JobParameter{name='fecha', value=2026-11-22, …}] …
código de salida: 0
```

```text
$ docker exec sb12-pg psql -U envios -c "SELECT e.job_execution_id AS ejec, s.step_name, s.status, s.read_count AS leidas, s.write_count AS escritas, s.commit_count AS commits, s.rollback_count AS rollbacks FROM batch_step_execution s JOIN batch_job_execution_params p USING (job_execution_id) JOIN batch_job_execution e USING (job_execution_id) WHERE p.parameter_name='fecha' AND p.parameter_value='2026-11-22' ORDER BY s.step_execution_id" -c "SELECT count(*) AS filas FROM liquidacion_entrega WHERE fecha='2026-11-22'" -c "SELECT referencia FROM rechazo_liquidacion WHERE fecha='2026-11-22'"
 ejec |      step_name       |  status   | leidas | escritas | commits | rollbacks 
------+----------------------+-----------+--------+----------+---------+-----------
    2 | importarEntregas     | FAILED    |    698 |      598 |       6 |         1
    3 | importarEntregas     | COMPLETED |    400 |      399 |       4 |         0
    3 | resumirPorRepartidor | COMPLETED |      0 |        0 |       1 |         0
(3 rows)

 filas 
-------
   997
(1 row)

 referencia 
------------
 línea 138
 línea 513
 EN-10803
(3 rows)
```

**Explicación por partes.**
- La ejecución 2 confirmó 6 chunks (598 filas escritas, porque la 138 y la 513 se saltaron) y falló en el séptimo.
  El código de salida 5 lo pone `JobExecutionExitCodeGenerator` de Boot para un trabajo `FAILED`.
- El contexto del paso fallido guardó `read.count = 600`: seis chunks de 100 elementos entregados.
- La ejecución 3 leyó 400 líneas (601 a 1 000), escribió 399 y saltó `EN-10803`. Los saltos de las líneas 138 y 513
  no se repitieron.
- Total: 997 filas, igual que un día sin cortes, y tres rechazos, cada uno una vez.

> **Error común.** Creer que el registro de saltos es la verdad. Con un archivo de 12 cifras con coma:
>
> ```text
> $ sed -E '2,13s/;([0-9]+)$/;\1,00/' datos/liquidacion-2026-11-24.csv > datos/liquidacion-2026-11-26.csv && sed -n '2,4p' datos/liquidacion-2026-11-26.csv
> EN-10001;R-102;Bucaramanga;ENTREGADO;37500,00
> EN-10002;R-105;Bucaramanga;DEVUELTO;0,00
> EN-10003;R-108;Bogotá;ENTREGADO;35000,00
> ```
>
> ```text
> $ java -jar build/libs/sb12-0.0.1-SNAPSHOT.jar --server.port=0 --spring.batch.job.enabled=true fecha=2026-11-26,java.time.LocalDate; echo "código de salida: $?"
> 02:25:40.416 INFO com.academia.envios.Sb12Application: Started Sb12Application in 4.864 seconds (process running for 5.429)
> 02:25:40.641 INFO o.s.b.c.l.s.TaskExecutorJobLauncher: Job: [SimpleJob: [name=liquidacionJob]] launched with the following parameters: [{JobParameter{name='fecha', value=2026-11-26, …}] …
> 02:25:40.703 INFO o.s.batch.core.step.AbstractStep: Executing step: [importarEntregas]
> 02:25:40.754 WARN c.a.envios.liquidacion.RegistroRechazos: saltada línea 2: no se pudo leer: EN-10001;R-102;Bucaramanga;ENTREGADO;37500,00
> 02:25:40.759 WARN c.a.envios.liquidacion.RegistroRechazos: saltada línea 3: no se pudo leer: EN-10002;R-105;Bucaramanga;DEVUELTO;0,00
> 02:25:40.762 WARN c.a.envios.liquidacion.RegistroRechazos: saltada línea 4: no se pudo leer: EN-10003;R-108;Bogotá;ENTREGADO;35000,00
> 02:25:40.763 WARN c.a.envios.liquidacion.RegistroRechazos: saltada línea 5: no se pudo leer: EN-10004;R-105;Medellín;ENTREGADO;37500,00
> 02:25:40.766 WARN c.a.envios.liquidacion.RegistroRechazos: saltada línea 6: no se pudo leer: EN-10005;R-103;Bogotá;ENTREGADO;72500,00
> 02:25:40.768 WARN c.a.envios.liquidacion.RegistroRechazos: saltada línea 7: no se pudo leer: EN-10006;R-101;Barranquilla;ENTREGADO;60000,00
> 02:25:40.771 WARN c.a.envios.liquidacion.RegistroRechazos: saltada línea 8: no se pudo leer: EN-10007;R-107;Barranquilla;DEVUELTO;0,00
> 02:25:40.772 WARN c.a.envios.liquidacion.RegistroRechazos: saltada línea 9: no se pudo leer: EN-10008;R-104;Bucaramanga;DEVUELTO;0,00
> 02:25:40.774 WARN c.a.envios.liquidacion.RegistroRechazos: saltada línea 10: no se pudo leer: EN-10009;R-103;Medellín;ENTREGADO;22500,00
> 02:25:40.775 WARN c.a.envios.liquidacion.RegistroRechazos: saltada línea 11: no se pudo leer: EN-10010;R-101;Medellín;ENTREGADO;2500,00
> 02:25:40.778 ERROR o.s.b.core.step.item.ChunkOrientedStep: Rolling back chunk transaction
> org.springframework.batch.core.step.skip.SkipLimitExceededException: Skip limit of '10' exceeded
> Caused by: org.springframework.batch.infrastructure.item.file.FlatFileParseException: Parsing error at line: 12 in resource=[file [~/labs/spring/sb12/datos/liquidacion-2026-11-26.csv]], input=[EN-10011;R-104;Cali;EN
> Caused by: org.springframework.beans.TypeMismatchException: Failed to convert value of type 'java.lang.String' to required type 'int'; For input string: "30000,00"
> Caused by: java.lang.NumberFormatException: For input string: "30000,00"
> 02:25:40.791 ERROR o.s.batch.core.step.AbstractStep: Encountered an error executing step importarEntregas in job liquidacionJob
> org.springframework.batch.core.step.FatalStepExecutionException: Unable to process chunk
> Caused by: org.springframework.batch.core.step.skip.SkipLimitExceededException: Skip limit of '10' exceeded
> Caused by: org.springframework.batch.infrastructure.item.file.FlatFileParseException: Parsing error at line: 12 in resource=[file [~/labs/spring/sb12/datos/liquidacion-2026-11-26.csv]], input=[EN-10011;R-104;Cali;EN
> Caused by: org.springframework.beans.TypeMismatchException: Failed to convert value of type 'java.lang.String' to required type 'int'; For input string: "30000,00"
> Caused by: java.lang.NumberFormatException: For input string: "30000,00"
> 02:25:40.794 INFO o.s.batch.core.step.AbstractStep: Step: [importarEntregas] executed in 97ms
> 02:25:40.820 INFO o.s.b.c.l.s.TaskExecutorJobLauncher: Job: [SimpleJob: [name=liquidacionJob]] completed with the following parameters: [{JobParameter{name='fecha', value=2026-11-26, …}] …
> código de salida: 5
> ```
>
> ```text
> $ docker exec sb12-pg psql -U envios -c "SELECT count(*) AS rechazos_26 FROM rechazo_liquidacion WHERE fecha='2026-11-26'" -c "SELECT count(*) AS filas_26 FROM liquidacion_entrega WHERE fecha='2026-11-26'"
>  rechazos_26
> -------------
>            0
> (1 row)
>
>  filas_26
> ----------
>         0
> (1 row)
> ```
>
> El registro dice «saltada» diez veces, pero la tabla tiene 0 rechazos: el `SkipListener` escribe dentro del chunk,
> y el chunk se revirtió al pasar el límite. Revisa `BATCH_STEP_EXECUTION` y la tabla, no solo el log.

> **Buena práctica.** Clasifica las excepciones por naturaleza: formato y reglas de negocio se saltan, red y
> servicios caídos se reintentan, todo lo demás falla. Usa excepciones de dominio, no `Exception`.

> **Prevenir errores.** Haz idempotente todo escritor de batch: llave natural y `ON CONFLICT DO UPDATE`. El reinicio
> te protege en el caso normal; la idempotencia, en todos.

> **Rendimiento.** Cada reintento esperó un segundo: cuatro reintentos sumaron unos 4 s a un paso de 4,5 s. Con
> miles de fallos pasajeros, ajusta la espera con una `RetryPolicy` propia en `retryPolicy(...)`.

#### Checkpoint 2.1
Si el corte hubiera ocurrido en `EN-10150`, ¿desde qué línea leería el reinicio?

Respuesta: desde la 101. Solo el primer chunk (líneas 1 a 100) estaría confirmado, con `read.count = 100`.

#### Checkpoint 2.2
¿Por qué `EN-10250` no aparece en `rechazo_liquidacion`?

Respuesta: su excepción es reintentable, no saltable. El segundo intento funcionó y la guía se escribió normalmente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Provoca el corte
Ejecuta el trabajo para el 2026-11-22 con `--academia.liquidacion.fallar-en=EN-10650` y lee el código de salida.

#### Paso 2 · Mira los metadatos
Consulta `batch_step_execution` y lee el contexto con `LeerContextoPaso.java`.

#### Paso 3 · Reinicia
Ejecuta la misma orden sin `fallar-en` y comprueba las 400 lecturas y las 997 filas.

#### Paso 4 · Supera el límite
Crea el archivo dañado con `sed`, ejecútalo y compara el log con la tabla de rechazos.

#### Resumen
- La **tolerancia a fallos** se activa con `faultTolerant()` y actúa solo sobre las excepciones declaradas.
- **Retry** repite lo pasajero con espera (1 s por defecto); **skip** descarta lo determinista.
- El **límite de saltos** (10 por defecto) convierte un archivo dañado en un fallo visible.
- El **SkipListener** escribe dentro del chunk: si el chunk se revierte, su registro también.
- El **reinicio** retoma desde el último *commit* gracias al `read.count` guardado.
- La **escritura idempotente** (`ON CONFLICT`) hace inofensivo cualquier reproceso.

#### Ejercicio verificable 1
Básico. ¿Cuántas lecturas, escrituras y *commits* tuvo la ejecución 3 del 2026-11-22?

Respuesta esperada: 400 lecturas, 399 escrituras y 4 *commits*.

#### Ejercicio verificable 2
Intermedio. ¿Qué código de salida devolvió el proceso en la corrida fallida y en la exitosa?

Respuesta esperada: 5 en la fallida y 0 en la exitosa.

#### Ejercicio verificable 3
Reto. En el archivo dañado, ¿en qué línea se superó el límite y por qué esa y no la 11?

Respuesta esperada: en la línea 12. Las líneas 2 a 11 son los 10 saltos permitidos; la 12 es el undécimo
(`Skip limit of '10' exceeded`, `Parsing error at line: 12`).

#### En el trabajo
En conciliaciones bancarias y facturación, el manual de operación dice qué hacer con cada `FAILED`: revisar la causa
en `EXIT_MESSAGE`, corregir y relanzar con los mismos parámetros. Los rechazos se exportan cada mañana al área de
negocio. Un trabajo que «terminó bien» con 40 % de saltos es una alerta, no un éxito.

</details>

### Tema 3: Scheduling, parámetros y operación · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- distinguir parámetros identificadores y no identificadores y predecir cuándo nace una instancia nueva;
- lanzar el trabajo con `JobOperator` desde una API y desde `@Scheduled`, y tratar `JobInstanceAlreadyCompleteException`;
- detener una ejecución en curso y reiniciarla desde la API;
- leer el estado de las ejecuciones en las tablas `BATCH_*` y explicar por qué la idempotencia sigue siendo necesaria.

**Conceptos clave:** JobParameters, parámetro identificador, JobInstance, JobExecution, JobOperator, detención de una ejecución

#### El problema
La liquidación debe correr sola cada madrugada con la fecha del día anterior. El operador del turno necesita
relanzar una fecha atrasada, detener un trabajo que va a pasar de la hora límite y retomarlo después. Y si dos
servidores con el planificador activo intentan liquidar la misma fecha, nadie debe pagar comisiones dobles.

#### Glosario del tema

**JobParameters**
- **Definición técnica:** conjunto inmutable de parámetros con nombre, tipo e indicador de identidad con que se lanza un trabajo; se guardan en `BATCH_JOB_EXECUTION_PARAMS`.
- **En palabras sencillas:** la orden de trabajo: «liquida el 2026-11-23, lo pidió la API».
- **Dónde se rompe la comparación:** no todo lo que va en la orden cambia el trabajo; algunos datos son solo informativos.
- **Ejemplo:** `addLocalDate("fecha", fecha)` y `addString("solicitadoPor", "api", false)`.
- **Error típico:** pasar la fecha como `String` en un lanzamiento y como `LocalDate` en otro: son instancias distintas.

**parámetro identificador**
- **Definición técnica:** parámetro que entra en la clave (`JOB_KEY`) de la `JobInstance`; los no identificadores se guardan pero no cuentan para la identidad.
- **En palabras sencillas:** el dato que dice «qué» se procesa, no «quién» ni «cuándo» lo pidió.
- **Dónde se rompe la comparación:** cambiar un no identificador no permite repetir una instancia completada.
- **Ejemplo:** `fecha` identifica; `solicitadoEn` no.
- **Error típico:** marcar la hora del lanzamiento como identificadora y perder la protección contra dobles ejecuciones.

**JobInstance**
- **Definición técnica:** ejecución lógica de un trabajo para un conjunto de parámetros identificadores; una vez `COMPLETED`, Spring Batch no permite otra ejecución de ella.
- **En palabras sencillas:** «la liquidación del 23», haya hecho falta uno o tres intentos.
- **Dónde se rompe la comparación:** no se puede «deshacer» una instancia completada; para repetir hay que cambiar un identificador.
- **Ejemplo:** una fila en `BATCH_JOB_INSTANCE` con `JOB_NAME = liquidacionJob`.
- **Error típico:** borrar filas de `BATCH_*` a mano para poder repetir y romper la historia.

**JobExecution**
- **Definición técnica:** un intento concreto de ejecutar una `JobInstance`, con estado (`STARTED`, `STOPPED`, `FAILED`, `COMPLETED`), tiempos y pasos.
- **En palabras sencillas:** cada vez que el camión salió a hacer la ruta.
- **Dónde se rompe la comparación:** un reinicio no continúa la misma ejecución: crea una nueva para la misma instancia.
- **Ejemplo:** la ejecución 5 quedó `STOPPED` y la 6 completó la misma instancia.
- **Error típico:** buscar el resultado por instancia y leer el estado de un intento viejo.

**JobOperator**
- **Definición técnica:** interfaz de Spring Batch 6 para lanzar (`start`), detener (`stop`), reiniciar (`restart`) y abandonar ejecuciones; reemplaza a `JobLauncher`, deprecado desde 6.0.
- **En palabras sencillas:** el tablero del operador: arrancar, parar y retomar.
- **Dónde se rompe la comparación:** el `JobOperator` que configura Boot ejecuta en el mismo hilo: `start` no vuelve hasta que el trabajo termina.
- **Ejemplo:** `operador.start(liquidacionJob, parametros)`.
- **Error típico:** usar `JobLauncher` y `stop(long)`: están deprecados para eliminarse.

**detención de una ejecución**
- **Definición técnica:** `JobOperator.stop` marca la ejecución `STOPPING`; el paso lo nota en el siguiente límite de chunk, termina `STOPPED` y la ejecución puede reiniciarse.
- **En palabras sencillas:** pedirle al camión que vuelva al terminar la caja que está cargando.
- **Dónde se rompe la comparación:** no es inmediata: la caja en curso se termina.
- **Ejemplo:** `POST /api/liquidaciones/ejecuciones/5/detener`.
- **Error típico:** matar el proceso con `kill -9`: la ejecución queda `STARTED` para siempre y hay que abandonarla.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo

Toda bodega tiene órdenes de trabajo. La orden dice qué hacer («liquidar el 23») y quién la pidió. Si alguien trae
otra orden para el 23 y esa liquidación ya se hizo, el jefe la rechaza: no se pagan comisiones dos veces. Si la
liquidación del 23 quedó a medias, la nueva orden la retoma.

Spring Batch lleva ese control en sus tablas. La fecha es el dato que identifica la orden. Quién la pidió y a qué
hora se anotan, pero no cambian la identidad. Así, el planificador de las 2 a. m. y un operador que relanza a las
7 a. m. hablan de la misma liquidación.

El operador también necesita frenar. Pedir que se detenga es como avisar al conductor por radio: termina la caja que
carga y vuelve. Después se le puede mandar a seguir desde donde quedó.

##### 2. Definición formal y vocabulario

Un `JobOperator` recibe un trabajo y unos **JobParameters**. Con los **parámetros identificadores** calcula una clave
y busca la **JobInstance** en `BATCH_JOB_INSTANCE`. Si la instancia no existe, la crea. Si existe y su última
ejecución está `COMPLETED`, lanza `JobInstanceAlreadyCompleteException`. Si su última ejecución está `FAILED` o
`STOPPED`, crea una **JobExecution** nueva que retoma.

`JobParametersBuilder` ofrece métodos tipados: `addLocalDate`, `addLocalDateTime`, `addString`, `addLong`. El último
argumento booleano indica si el parámetro es identificador; por defecto lo es.

En Spring Batch 6, el **JobOperator** reúne lo que antes hacía `JobLauncher`. Spring Boot autoconfigura uno síncrono:
`start` devuelve la ejecución ya terminada. La **detención de una ejecución** se pide con `stop(JobExecution)` y el
reinicio con `restart(JobExecution)`.

Para lanzar por horario, `@Scheduled(cron = …, zone = "America/Bogota")` llama al lanzador. La zona importa: «ayer»
en Bogotá no es «ayer» en UTC entre las 7 p. m. y la medianoche.

##### 3. Cómo funciona por dentro, paso a paso

```mermaid
sequenceDiagram
  participant H as hilo HTTP 1 (lanzar)
  participant H2 as hilo HTTP 2 (detener)
  participant O as JobOperator
  participant R as JobRepository
  participant S as paso importarEntregas
  H->>O: start(job, fecha=2026-11-23)
  O->>R: nueva JobInstance + JobExecution 5
  O->>S: ejecuta chunks 1, 2, 3, 4…
  H2->>O: stop(ejecución 5)
  O->>R: estado STOPPING + actualiza paso y contexto
  S->>R: al cerrar el chunk ve STOPPING → paso STOPPED
  O-->>H: ejecución 5 STOPPED (399 escritas)
  H2->>O: restart(ejecución 5)
  O->>R: JobExecution 6 de la misma instancia
```

Primero, `LanzadorLiquidacion.lanzar` arma los parámetros: `fecha` identificadora y dos informativos. Llama a
`JobOperator.start`, que corre el trabajo en el hilo de la petición.

```java
JobParameters parametros = new JobParametersBuilder()
        .addLocalDate("fecha", fecha)
        .addString("solicitadoPor", solicitadoPor, false)
        .addLocalDateTime("solicitadoEn", LocalDateTime.now(), false)
        .toJobParameters();
```

Segundo, el controlador de detención carga la ejecución con `JobRepository.getJobExecution(id)` y llama
`operador.stop(ejecucion)`. El código de `SimpleJobOperator.stop` en 6.1.0 marca `STOPPING`, guarda la ejecución y,
para el paso en curso, llama `jobRepository.update(stepExecution)` y `updateExecutionContext(stepExecution)` con el
objeto que cargó ese hilo.

Tercero, el paso, en su propio hilo, revisa el estado entre chunks. Al ver `STOPPING`, lanza una interrupción,
termina `STOPPED` y la petición original responde con lo que alcanzó a escribir.

Cuarto, `restart` crea una ejecución nueva de la misma instancia. Lo que retoma depende del `read.count` guardado. En
este laboratorio, ese valor no siempre fue el correcto (caso límite siguiente).

Quinto, el planificador usa el mismo lanzador. Si la instancia ya está completa, la versión final atrapa
`JobInstanceAlreadyCompleteException` y lo registra como información.

##### 4. Reglas, variantes y casos límite

En la corrida, cuatro detenciones dieron este `read.count` guardado: 0, 800, 0 y 0. Los pasos habían confirmado 4, 8,
6 y 8 chunks. En tres de cuatro casos, el reinicio empezó desde la línea 1 y reprocesó todo. La explicación más
probable está en el código citado: `stop` escribe el contexto del paso desde otro hilo, con un objeto cargado de la
base, y compite con el guardado del propio paso. Gracias a `ON CONFLICT`, el reproceso no duplicó filas.

Esto no cambia la regla, la refuerza: el reinicio es una optimización; la idempotencia es la garantía. Si tu escritor
no fuera idempotente, cada detención te costaría duplicados.

Una ejecución que muere con `kill -9` queda `STARTED`. Spring Batch no puede reiniciarla porque cree que sigue viva.
`JobOperator.abandon` la marca `ABANDONED`, y `recover` existe para recuperar ejecuciones huérfanas.

El `JobOperator` síncrono de Boot ocupa un hilo de Tomcat durante todo el trabajo. Para trabajos de minutos, define un
`TaskExecutor` con `@BatchTaskExecutor` y responde `202` con el id de la ejecución.

Con varias instancias del servicio, el planificador corre en todas. La clave única de `BATCH_JOB_INSTANCE` hace que
solo una cree la instancia; las demás reciben la excepción. Para evitar el ruido, usa un candado distribuido
(ShedLock) o un solo programador externo.

##### 5. Relación con lo que ya sabes y lo que viene

`@Scheduled` y cron vienen del Módulo 8, Tema 1. Allí el método hacía el trabajo; aquí solo lo lanza, y la historia
queda en las tablas de Spring Batch.

`ProblemDetail` para el `409` es lo mismo que el manejo de errores del Módulo 2, Tema 3. La idempotencia del Tema 2
es la red de seguridad de todo este tema.

El Proyecto 12 junta los tres temas en una liquidación que se puede operar sin miedo a duplicar.

#### Problema resuelto 3.1
Expón la liquidación por API, detén una ejecución a mitad de camino, reiníciala y deja el planificador liquidando
«ayer» cada minuto para verlo actuar.

**Razonamiento:**
1. El lanzador centraliza los parámetros: el planificador y la API usan el mismo método.
2. La API devuelve el estado y los contadores del paso de importación.
3. Detener y reiniciar usan el id de la ejecución, que el operador ve en `BATCH_JOB_EXECUTION`.
4. Para tener tiempo de detener, el procesador hace una pausa de 4 ms por elemento (`--academia.liquidacion.pausa-ms=4`).

```java
package com.academia.envios.liquidacion;

import java.time.LocalDate;
import java.time.LocalDateTime;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.batch.core.job.Job;
import org.springframework.batch.core.job.JobExecution;
import org.springframework.batch.core.job.parameters.JobParameters;
import org.springframework.batch.core.job.parameters.JobParametersBuilder;
import org.springframework.batch.core.launch.JobInstanceAlreadyCompleteException;
import org.springframework.batch.core.launch.JobOperator;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/** Lanza la liquidación: desde el planificador (cada noche, la del día anterior) o desde la API. */
@Component
public class LanzadorLiquidacion {

    private static final Logger log = LoggerFactory.getLogger(LanzadorLiquidacion.class);
    private final JobOperator operador;
    private final Job liquidacionJob;

    public LanzadorLiquidacion(JobOperator operador, Job liquidacionJob) {
        this.operador = operador;
        this.liquidacionJob = liquidacionJob;
    }

    /** «fecha» identifica la instancia; «solicitadoPor» y «solicitadoEn» solo informan (no identificadores). */
    public JobExecution lanzar(LocalDate fecha, String solicitadoPor) throws Exception {
        JobParameters parametros = new JobParametersBuilder()
                .addLocalDate("fecha", fecha)
                .addString("solicitadoPor", solicitadoPor, false)
                .addLocalDateTime("solicitadoEn", LocalDateTime.now(), false)
                .toJobParameters();
        return operador.start(liquidacionJob, parametros);
    }

    /** Cron de Spring: segundo minuto hora día mes día-semana. «-» lo desactiva. */
    @Scheduled(cron = "${academia.liquidacion.cron}", zone = "America/Bogota")
    public void liquidarAyer() throws Exception {
        LocalDate ayer = LocalDate.now().minusDays(1);
        log.info("planificador: liquidando {}", ayer);
        try {
            JobExecution ejecucion = lanzar(ayer, "planificador");
            log.info("planificador: ejecución {} terminó en {}", ejecucion.getId(), ejecucion.getStatus());
        } catch (JobInstanceAlreadyCompleteException e) {
            // otra instancia del servicio, o un operador, ya la liquidó: no es un error
            log.info("planificador: {} ya estaba liquidada", ayer);
        }
    }
}
```

```java
package com.academia.envios.liquidacion;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import org.springframework.batch.core.job.JobExecution;
import org.springframework.batch.core.launch.JobInstanceAlreadyCompleteException;
import org.springframework.batch.core.launch.JobOperator;
import org.springframework.batch.core.repository.JobRepository;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class LiquidacionController {

    private final LanzadorLiquidacion lanzador;
    private final JobOperator operador;
    private final JobRepository repositorio;
    private final JdbcClient jdbc;

    public LiquidacionController(LanzadorLiquidacion lanzador, JobOperator operador, JobRepository repositorio,
                                 JdbcClient jdbc) {
        this.lanzador = lanzador;
        this.operador = operador;
        this.repositorio = repositorio;
        this.jdbc = jdbc;
    }

    /** Lanza y espera (el JobOperator de Boot es síncrono): responde con el resultado de la ejecución. */
    @PostMapping("/api/liquidaciones")
    public Map<String, Object> lanzar(@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fecha)
            throws Exception {
        return resumen(lanzador.lanzar(fecha, "api"));
    }

    /** Pide detener una ejecución en curso: el paso se detiene al terminar el chunk actual. */
    @PostMapping("/api/liquidaciones/ejecuciones/{id}/detener")
    public Map<String, Object> detener(@PathVariable long id) throws Exception {
        JobExecution ejecucion = repositorio.getJobExecution(id);
        return Map.of("ejecucion", id, "detenida", operador.stop(ejecucion));
    }

    /** Reinicia una ejecución fallida o detenida: retoma desde el último chunk confirmado. */
    @PostMapping("/api/liquidaciones/ejecuciones/{id}/reiniciar")
    public Map<String, Object> reiniciar(@PathVariable long id) throws Exception {
        return resumen(operador.restart(repositorio.getJobExecution(id)));
    }

    @GetMapping("/api/liquidaciones/{fecha}/resumen")
    public List<Map<String, Object>> resumenDelDia(@PathVariable LocalDate fecha) {
        return jdbc.sql("SELECT repartidor, entregas, recaudo_cop, comision_cop FROM resumen_repartidor "
                + "WHERE fecha = ? ORDER BY repartidor").param(fecha).query().listOfRows();
    }

    @ExceptionHandler(JobInstanceAlreadyCompleteException.class)
    ProblemDetail yaLiquidada(JobInstanceAlreadyCompleteException e) {
        var problema = ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, e.getMessage());
        problema.setTitle("La liquidación de esa fecha ya terminó");
        return problema;
    }

    private static Map<String, Object> resumen(JobExecution e) {
        var paso = e.getStepExecutions().stream().filter(s -> s.getStepName().equals("importarEntregas")).findFirst();
        return Map.of("ejecucion", e.getId(), "estado", e.getStatus().toString(),
                "leidas", paso.map(s -> s.getReadCount()).orElse(0L),
                "escritas", paso.map(s -> s.getWriteCount()).orElse(0L),
                "saltadas", paso.map(s -> s.getSkipCount()).orElse(0L),
                "commits", paso.map(s -> s.getCommitCount()).orElse(0L));
    }
}
```

La aplicación arrancó en modo servidor con `--academia.liquidacion.cron='0 * * * * *'` y
`--academia.liquidacion.pausa-ms=4`. Relanzar una fecha completada:

```text
$ curl -s -i -X POST 'localhost:8320/api/liquidaciones?fecha=2026-11-24' | sed -n '1p;$p'
HTTP/1.1 409 
{"detail":"A job instance already exists and is complete for identifying parameters={JobParameter{name='fecha', value=2026-11-24, type=class java.time.LocalDate, identifying=true}}.  If you want to run this job again, change the parameters.","status":409,"title":"La liquidación de esa fecha ya terminó"}
```

Lanzar el 2026-11-23 y, tres segundos después, detenerlo desde otra terminal:

```text
$ curl -s -X POST localhost:8320/api/liquidaciones/ejecuciones/5/detener
{"detenida":true,"ejecucion":5}
```

```text
$ curl -s -X POST 'localhost:8320/api/liquidaciones?fecha=2026-11-23'   # en otra terminal
{"escritas":399,"estado":"STOPPED","ejecucion":5,"saltadas":1,"commits":4,"leidas":399}
```

```text
$ curl -s -X POST localhost:8320/api/liquidaciones/ejecuciones/5/reiniciar
{"escritas":997,"estado":"COMPLETED","ejecucion":6,"saltadas":3,"commits":10,"leidas":998}
```

```text
$ docker exec sb12-pg psql -U envios -c "SELECT e.job_execution_id AS ejec, e.status AS trabajo, s.status AS paso, s.read_count AS leidas, s.write_count AS escritas, s.commit_count AS commits FROM batch_job_execution e JOIN batch_job_execution_params p USING (job_execution_id) JOIN batch_step_execution s USING (job_execution_id) WHERE p.parameter_name='fecha' AND p.parameter_value='2026-11-23' AND s.step_name='importarEntregas' ORDER BY 1" -c "SELECT count(*) AS filas_23 FROM liquidacion_entrega WHERE fecha='2026-11-23'"
 ejec |  trabajo  |   paso    | leidas | escritas | commits 
------+-----------+-----------+--------+----------+---------
    5 | STOPPED   | STOPPED   |    399 |      399 |       4
    6 | COMPLETED | COMPLETED |    998 |      997 |      10
(2 rows)

 filas_23 
----------
      997
(1 row)
```

Lo que guardó cada detención de la sesión:

```text
$ docker exec sb12-pg psql -U envios -c "SELECT s.step_execution_id AS paso, s.job_execution_id AS ejec, p.parameter_value AS fecha, s.status, s.read_count AS leidas, s.commit_count AS commits FROM batch_step_execution s JOIN batch_job_execution_params p USING (job_execution_id) WHERE p.parameter_name='fecha' AND s.status='STOPPED' ORDER BY 1"
 paso | ejec |   fecha    | status  | leidas | commits 
------+------+------------+---------+--------+---------
    7 |    5 | 2026-11-23 | STOPPED |    399 |       4
   12 |    8 | 2026-11-21 | STOPPED |    798 |       8
   15 |   10 | 2026-11-20 | STOPPED |    598 |       6
   16 |   11 | 2026-11-19 | STOPPED |    798 |       8
(4 rows)
```

```text
$ for paso in 7 12 15 16; do echo -n "paso $paso: "; docker exec sb12-pg psql -U envios -At -c "SELECT short_context FROM batch_step_execution_context WHERE step_execution_id = $paso" | java herramientas/LeerContextoPaso.java | grep read.count; done
paso 7: lectorLiquidacion.read.count = 0
paso 12: lectorLiquidacion.read.count = 800
paso 15: lectorLiquidacion.read.count = 0
paso 16: lectorLiquidacion.read.count = 0
```

El planificador, ya con el `catch`:

```text
02:32:00.008 INFO [scheduling-1] c.a.e.liquidacion.LanzadorLiquidacion: planificador: liquidando 2026-11-25
02:32:00.220 INFO [scheduling-1] c.a.e.liquidacion.LanzadorLiquidacion: planificador: 2026-11-25 ya estaba liquidada
```

**Explicación por partes.**
- El `409` trae el mensaje de Spring Batch: la instancia de la fecha 24 ya existe y está completa.
- La ejecución 5 se detuvo con 4 chunks confirmados (399 escritas).
- El reinicio creó la ejecución 6, que leyó 998 líneas: empezó desde el principio porque el contexto guardó
  `read.count = 0`. Aun así hay 997 filas, no 1 396.
- Solo el paso 12 guardó la posición correcta (800); su reinicio leyó 200 líneas.
- El planificador encontró la fecha 25 ya liquidada y lo informó sin error.

La prueba de integración comprueba la protección de instancia y la idempotencia:

```java
package com.academia.envios;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.LocalDate;
import org.junit.jupiter.api.Test;
import org.springframework.batch.core.BatchStatus;
import org.springframework.batch.core.job.Job;
import org.springframework.batch.core.job.parameters.JobParameters;
import org.springframework.batch.core.job.parameters.JobParametersBuilder;
import org.springframework.batch.core.launch.JobInstanceAlreadyCompleteException;
import org.springframework.batch.core.launch.JobOperator;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.simple.JdbcClient;

/** PostgreSQL real (Testcontainers), Flyway crea el esquema de Spring Batch y el de la liquidación. */
@SpringBootTest(properties = "server.port=0")
@Import(TestcontainersConfiguration.class)
class LiquidacionJobIT {

    @Autowired JobOperator operador;
    @Autowired Job liquidacionJob;
    @Autowired JdbcClient jdbc;

    JobParameters fecha(String dia, String intento) {
        return new JobParametersBuilder()
                .addLocalDate("fecha", LocalDate.parse(dia))
                .addString("intento", intento)              // identificador extra: fuerza una instancia nueva
                .toJobParameters();
    }

    long contar(String sql) {
        return jdbc.sql(sql).query(Long.class).single();
    }

    @Test
    void liquidaElDiaSaltaTresLineasYEsIdempotente() throws Exception {
        var primera = operador.start(liquidacionJob, fecha("2026-11-24", "1"));
        assertThat(primera.getStatus()).isEqualTo(BatchStatus.COMPLETED);
        var paso = primera.getStepExecutions().iterator().next();
        assertThat(paso.getWriteCount()).isEqualTo(997);
        assertThat(paso.getSkipCount()).isEqualTo(3);
        assertThat(contar("SELECT sum(comision_cop) FROM liquidacion_entrega WHERE fecha = '2026-11-24'"))
                .isEqualTo(2_329_950L);

        // misma instancia: Spring Batch se niega a repetirla
        assertThatThrownBy(() -> operador.start(liquidacionJob, fecha("2026-11-24", "1")))
                .isInstanceOf(JobInstanceAlreadyCompleteException.class);

        // instancia nueva sobre los mismos datos: ON CONFLICT evita duplicados
        operador.start(liquidacionJob, fecha("2026-11-24", "2"));
        assertThat(contar("SELECT count(*) FROM liquidacion_entrega WHERE fecha = '2026-11-24'")).isEqualTo(997);
        assertThat(contar("SELECT count(*) FROM resumen_repartidor WHERE fecha = '2026-11-24'")).isEqualTo(8);
    }
}
```

```text
$ ./gradlew --no-daemon test
LiquidacionJobIT > liquidaElDiaSaltaTresLineasYEsIdempotente() PASSED
BUILD SUCCESSFUL in 1m 4s
```

> **Error común.** No tratar `JobInstanceAlreadyCompleteException` en el planificador. La primera versión, sin
> `catch`, liquidó la fecha 25 a las 02:28 y al minuto siguiente registró:
>
> ```text
> 02:28:00.002 INFO [scheduling-1] c.a.e.liquidacion.LanzadorLiquidacion: planificador: liquidando 2026-11-25
> 02:28:00.046 INFO [scheduling-1] o.s.b.c.l.s.TaskExecutorJobLauncher: Job: [SimpleJob: [name=liquidacionJob]] launched with the following parameters: [{JobParameter{name='fecha', value=2026-11-25, …}] …
> 02:28:05.383 INFO [scheduling-1] o.s.b.c.l.s.TaskExecutorJobLauncher: Job: [SimpleJob: [name=liquidacionJob]] completed with the following parameters: [{JobParameter{name='fecha', value=2026-11-25, …}] …
> 02:28:05.383 INFO [scheduling-1] c.a.e.liquidacion.LanzadorLiquidacion: planificador: ejecución 7 terminó en COMPLETED
> 02:29:00.000 INFO [scheduling-1] c.a.e.liquidacion.LanzadorLiquidacion: planificador: liquidando 2026-11-25
> 02:29:00.018 ERROR [scheduling-1] o.s.s.s.TaskUtils$LoggingErrorHandler: Unexpected error occurred in scheduled task
> org.springframework.batch.core.launch.JobInstanceAlreadyCompleteException: A job instance already exists and is complete for identifying parameters={JobParameter{name='fecha', value=2026-11-25, …}}.
> ```
>
> En producción ese `ERROR` se repite cada vez que el planificador corre en un segundo servidor o después de un
> relanzamiento manual. No es un fallo: es la protección de Spring Batch funcionando.

> **Buena práctica.** Pon en los parámetros identificadores solo lo que define el trabajo (la fecha) y deja como no
> identificadores quién lo pidió y cuándo. Así un relanzamiento retoma en vez de duplicar.

> **Prevenir errores.** Después de cada detención, revisa el contexto guardado antes de reiniciar algo que no sea
> idempotente. En este laboratorio, tres de cuatro detenciones perdieron la posición.

> **Ingeniería de software.** Si el trabajo tarda minutos, no lo corras en el hilo HTTP. Define un `TaskExecutor` con
> `@BatchTaskExecutor`, responde `202` con el id y expón un `GET` del estado.

#### Checkpoint 3.1
Lanzas dos veces el 2026-11-24 con `solicitadoPor` distinto. ¿Qué pasa la segunda vez?

Respuesta: `JobInstanceAlreadyCompleteException` (409 en la API). `solicitadoPor` no es identificador; la instancia es la misma.

#### Checkpoint 3.2
¿Por qué la ejecución 6 tiene un id distinto de la 5 si es «la misma liquidación»?

Respuesta: es otro intento de la misma `JobInstance`. Cada reinicio crea una `JobExecution` nueva.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Arranca en modo servidor
Ejecuta `java -jar build/libs/sb12-0.0.1-SNAPSHOT.jar --academia.liquidacion.pausa-ms=4`.

#### Paso 2 · Relanza una fecha completa
Ejecuta `curl -s -i -X POST 'localhost:8320/api/liquidaciones?fecha=2026-11-24'` y lee el `409`.

#### Paso 3 · Detén y reinicia
Lanza una fecha nueva en una terminal y detenla desde otra con el id de `BATCH_JOB_EXECUTION`. Lee el contexto con
`LeerContextoPaso.java` y reinicia.

#### Paso 4 · Activa el planificador
Reinicia con `--academia.liquidacion.cron='0 * * * * *'` y espera dos minutos.

#### Resumen
- Los **JobParameters** se guardan con tipo e indicador de identidad.
- Un **parámetro identificador** define la **JobInstance**; una instancia completada no se repite.
- Cada intento es una **JobExecution**; un reinicio crea una nueva.
- El **JobOperator** de Spring Batch 6 lanza, detiene y reinicia; `JobLauncher` está deprecado.
- La **detención de una ejecución** espera al final del chunk; la posición guardada puede fallar, la idempotencia no.
- El planificador debe tratar `JobInstanceAlreadyCompleteException` como información.

#### Ejercicio verificable 1
Básico. ¿Qué estado y cuántas filas escritas devolvió la ejecución 5 al detenerse?

Respuesta esperada: `STOPPED` con 399 escritas y 4 *commits*.

#### Ejercicio verificable 2
Intermedio. ¿Cuántas líneas leyó el reinicio de la ejecución 8 (paso 12, `read.count = 800`)?

Respuesta esperada: 200 (`{"escritas":199,"estado":"COMPLETED","ejecucion":9,"saltadas":1,"commits":2,"leidas":200}`).

#### Ejercicio verificable 3
Reto. ¿Cuántas filas habría para el 2026-11-23 si el escritor usara un `INSERT` simple y una llave `BIGSERIAL`?

Respuesta esperada: 1 396 (399 de la ejecución 5 más 997 de la 6), porque el reinicio empezó desde la línea 1. Con
`ON CONFLICT` hay 997.

#### En el trabajo
Los equipos de operación usan los mismos tres botones: lanzar con parámetros, detener y reiniciar, sobre un tablero
que lee `BATCH_JOB_EXECUTION`. En producción el horario lo suele dar un orquestador externo (Kubernetes CronJob,
Control-M) que ejecuta el jar en modo línea de órdenes y lee su código de salida.

</details>

### Proyecto 12: Liquidación nocturna de repartidores, operable y sin duplicados

Integra los tres temas en el laboratorio `sb12`.

**Qué debe cumplir:**
1. Importa el archivo del día por chunks de 100 y calcula la comisión de cada entrega.
2. Salta líneas ilegibles y datos imposibles, guarda el motivo y falla si hay más de 10.
3. Reintenta los fallos pasajeros del servicio de tarifas.
4. Retoma después de una caída sin perder ni duplicar filas.
5. Se lanza por línea de órdenes, por API y por planificador; no permite liquidar dos veces la misma fecha.
6. Se puede detener y reiniciar desde la API.

**Pruebas y evidencia real:**

| Requisito | Cómo se comprobó | Evidencia de la corrida |
|---|---|---|
| 1 | Línea de órdenes, 2026-11-24 | 998 leídas, 997 escritas, 10 *commits*, código de salida 0 |
| 2 | Archivo con 3 líneas malas y archivo con 12 | 3 rechazos guardados; `Skip limit of '10' exceeded` en la línea 12, código 5 |
| 3 | Guías múltiplo de 250 | `servicio de tarifas no responde` y la guía escrita en el segundo intento |
| 4 | Corte en `EN-10650` y reinicio | Ejecución 2 `FAILED` con 598 filas; ejecución 3 leyó 400; total 997 |
| 5 | Relanzar 2026-11-24 y planificador | `409` con `JobInstanceAlreadyCompleteException`; `2026-11-25 ya estaba liquidada` |
| 6 | Detener y reiniciar 2026-11-23 | `STOPPED` con 399 escritas; reinicio `COMPLETED`; 997 filas |
| — | `./gradlew test` con Testcontainers | `LiquidacionJobIT … PASSED` |

**Entregables:**
- el proyecto con `servicios.sh`, el generador de archivos y `LeerContextoPaso.java`;
- las migraciones `V1` (esquema de Spring Batch 6.1.0) y `V2`;
- la prueba `LiquidacionJobIT` en verde;
- un procedimiento de operación de una página: cómo relanzar, detener, reiniciar y revisar rechazos.

**Para ir más lejos:** lanza el trabajo en un `TaskExecutor` propio con `@BatchTaskExecutor`, responde `202` y agrega
`GET /api/liquidaciones/ejecuciones/{id}`.
