# Módulo 13: Procesamiento por lotes con Spring Batch

> **De dónde venimos:** En el [Módulo 12: Kafka e idempotencia](/curso/spring-boot/12) dejaste listo en `~/labs/spring-boot/aurora-api`: *Productor Kafka con clave pedidoId, consumidor idempotente con @RetryableTopic/DLT y diseño Outbox*. Seguimos trabajando dentro de **la misma carpeta `~/labs/spring-boot/aurora-api`** de **Tienda Aurora API (aurora-api)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Procesamiento por lotes con Spring Batch**.

## Aprende construyendo

### Tema 1: Modelo Job, Step y Chunk Processing (Reader -> Processor -> Writer) · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- dividir procesos masivos en lotes (*chunks*) transaccionales pequeños (ej. 100 filas por commit)
- separar responsabilidades en `ItemReader`, `ItemProcessor` e `ItemWriter`
- entender cómo `JobRepository` guarda el progreso para reanudar exactamente donde falló

> **Antes de empezar:** Intentar procesar 1 millón de pedidos en un único `@Transactional` gigante bloquea tablas enteras y agota la RAM; Spring Batch procesa en bloques acotados (*chunks*) con commit independiente.

> **Problema real:** Un cierre mensual falla en el registro 850,000 de 1,000,000; sin Spring Batch debes reiniciar desde el registro 1 duplicando los 850,000 previos.

> **Modelo mental:** Chunk Processing es mover una mudanza de 1,000 cajas en viajes de 50 cajas: cada viaje (`chunk(50)`) hace su propio commit; si se pincha una rueda en el viaje 18, `JobRepository` recuerda que los 17 viajes previos ya llegaron y reanuda desde el 18.

#### Cómo funciona

```mermaid
flowchart LR
  Job["Job: cierreMensualJob"] --> Step["Step (chunk = 100)"]
  Step --> R["ItemReader (lee 100)"]
  R --> P["ItemProcessor (transforma)"]
  P --> W["ItemWriter (1 batch commit)"]
```

1. **Configurar `StepBuilder` con `chunk(100, txManager)`:** Cada 100 elementos Spring Batch abre, ejecuta el `ItemWriter` y confirma la transacción.
2. **Usar `ItemProcessor` puro:** Devuelve `null` si deseas filtrar un elemento sin escribirlo.
3. **Persistir metadatos en `JobRepository`:** Registra `JobInstance`, `JobExecution` y progreso de cada `StepExecution`.

#### Glosario del tema
- **Chunk Processing:** Estrategia de Spring Batch que lee y procesa `N` elementos en memoria y los escribe en una sola transacción por lote.
- **`JobRepository`:** Repositorio de tablas de metadatos donde Spring Batch registra estado, parámetros y puntos de reanudación de cada Job.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `src/main/java/com/aurora/api/batch/CierreBatchConfig.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `./gradlew compileJava`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora/api/batch
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/batch/CierreBatchConfig.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.batch;

import java.util.List;
import org.springframework.batch.core.Job;
import org.springframework.batch.core.Step;
import org.springframework.batch.core.job.builder.JobBuilder;
import org.springframework.batch.core.repository.JobRepository;
import org.springframework.batch.core.step.builder.StepBuilder;
import org.springframework.batch.item.ItemProcessor;
import org.springframework.batch.item.ItemWriter;
import org.springframework.batch.item.support.ListItemReader;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.transaction.PlatformTransactionManager;

@Configuration
public class CierreBatchConfig {
    @Bean
    public Step cierreStep(JobRepository repo, PlatformTransactionManager tx) {
        return new StepBuilder("cierreStep", repo)
            .<String, String>chunk(2, tx)
            .reader(new ListItemReader<>(List.of("PED-1", "PED-2", "PED-3")))
            .processor((ItemProcessor<String, String>) id -> id + ":CERRADO")
            .writer((ItemWriter<String>) chunk -> chunk.forEach(System.out::println))
            .build();
    }

    @Bean
    public Job cierreJob(JobRepository repo, Step cierreStep) {
        return new JobBuilder("cierreJob", repo).start(cierreStep).build();
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew compileJava
```

Spring Batch 5 usa `JobBuilder` y `StepBuilder` directamente con `JobRepository` y `PlatformTransactionManager` (sin las fábricas viejas `JobBuilderFactory` eliminadas en Boot 3).

> **Salida esperada:**
> ```text
> BUILD SUCCESSFUL (procesa PED-1, PED-2 en chunk 1 y PED-3 en chunk 2)
> ```

> **Trampa común:** Anotar `@EnableBatchProcessing` en Spring Boot 3+ sin saber que desactiva la autoconfiguración automática de tablas y ejecución de jobs de Spring Boot.

> **Si algo falla:**
> - **`JobBuilderFactory cannot be resolved`:** En Spring Batch 5 / Boot 3 se construyen directamente `new JobBuilder(nombre, jobRepository)` y `new StepBuilder(nombre, jobRepository)`.

> **Dudas frecuentes:**
> - *¿Qué tamaño de `chunk` elegir en producción?* Típicamente entre `100` y `1000` según el tamaño de cada fila y el costo de escritura en BD.

#### Ejercicio verificable 1
¿Qué tres componentes forman el ciclo de un Step orientado a chunks en Spring Batch?

**Respuesta esperada:** ItemReader, ItemProcessor e ItemWriter

</details>

### Tema 2: Tolerancia a fallos: faultTolerant, skipLimit y retryLimit · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- configurar `.faultTolerant().skip(...).skipLimit(50)` para no abortar un lote de 100,000 filas por 1 fila mal formada
- reintentar errores transitorios de red/BD con `.retry(TransientDataAccessException.class).retryLimit(3)`
- auditar cada fila saltada mediante un `SkipListener`

> **Antes de empezar:** En un archivo CSV enviado por un proveedor siempre puede venir una línea corrupta; abortar todo el lote por 1 fila desperdicia horas de proceso.

> **Problema real:** La línea 48,312 tiene un precio `"N/A"` y el job nocturno muere completo sin procesar los 50,000 pedidos válidos restantes.

> **Modelo mental:** `skip` es el cesto de revisión lateral: si una fila trae formato inválido, el `SkipListener` anota el número de línea para soporte y el job continúa hasta el tope `skipLimit` (si fallan más del límite, sí aborta porque el archivo completo está roto).

#### Cómo funciona

```mermaid
flowchart LR
  Item["Fila CSV"] --> Err{"¿Error de formato?"}
  Err -->|"<= skipLimit"| Skip["SkipListener registra error y sigue"]
  Err -->|"> skipLimit"| Abort["Job FAILED (archivo corrupto)"]
```

1. **Separar errores de datos vs transitorios:** Errores de parseo -> `skip`; timeouts de BD -> `retry`.
2. **Fijar `skipLimit` realista:** Nunca pongas `Integer.MAX_VALUE`: si falla el 80 % del archivo debes enterarte y detener el proceso.
3. **Registrar `SkipListener`:** Guarda el ID/línea fallida en una tabla o reporte para corrección posterior.

#### Glosario del tema
- **`skipLimit`:** Número máximo de elementos inválidos que un Step puede omitir antes de marcar el Job como fallido.
- **`SkipListener`:** Escuchador invocado por Spring Batch cada vez que un registro es omitido en lectura, proceso o escritura.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `src/main/java/com/aurora/api/batch/PoliticaTolerancia.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `./gradlew compileJava`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora/api/batch
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/batch/PoliticaTolerancia.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.batch;

import org.springframework.batch.core.Step;
import org.springframework.batch.core.repository.JobRepository;
import org.springframework.batch.core.step.builder.StepBuilder;
import org.springframework.batch.item.support.ListItemReader;
import org.springframework.dao.TransientDataAccessException;
import org.springframework.transaction.PlatformTransactionManager;
import java.util.List;

public final class PoliticaTolerancia {
    public static Step crearStepResiliente(JobRepository repo, PlatformTransactionManager tx) {
        return new StepBuilder("importarCatalogo", repo)
            .<String, Long>chunk(100, tx)
            .reader(new ListItemReader<>(List.of("1490", "INVALIDO", "2990")))
            .processor(Long::parseLong)
            .writer(chunk -> {})
            .faultTolerant()
            .skip(NumberFormatException.class).skipLimit(10)
            .retry(TransientDataAccessException.class).retryLimit(3)
            .build();
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew compileJava
```

`"INVALIDO"` dispara `NumberFormatException`, se contabiliza contra `skipLimit(10)`, y `"1490"` y `"2990"` se procesan sin problema.

> **Salida esperada:**
> ```text
> BUILD SUCCESSFUL
> ```

> **Trampa común:** Poner `skip(Exception.class)` genérico: oculta fallos graves como desconexión de base de datos o `NullPointerException` de programación.

> **Si algo falla:**
> - **Un chunk entero se repite al hacer skip:** Cuando ocurre un skip en el `ItemWriter`, Spring Batch escanea el chunk elemento por elemento (tamaño 1) para identificar exactamente la fila culpable.

> **Dudas frecuentes:**
> - *¿Cómo hago idempotente el `ItemWriter` si un Step se reanuda?* Usa `INSERT ... ON CONFLICT DO UPDATE` (upsert) o verifica el estado antes de escribir.

#### Ejercicio verificable 2
¿Por qué es mala práctica configurar `.skip(Exception.class).skipLimit(Integer.MAX_VALUE)` en un Step de Spring Batch?

**Respuesta esperada:** Porque oculta fallos sistémicos y permite que el job termine como COMPLETED habiendo descartado casi todos los datos

</details>

### Tema 3: Parámetros de ejecución (JobParameters) y pruebas con JobLauncherTestUtils · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- identificar cada corrida de negocio con `JobParameters` (por ejemplo `fechaCierre=2026-12-05`)
- evitar ejecuciones duplicadas del mismo cierre mensual gracias a la unicidad de `JobInstance`
- probar un Job completo en JUnit usando `spring-batch-test`

> **Antes de empezar:** En Spring Batch, `Job + JobParameters` identifican una `JobInstance` única: si el cierre del `2026-12-05` ya terminó `COMPLETED`, Spring Batch impide ejecutarlo dos veces por error.

> **Problema real:** Un operador dispara dos veces el job de cobro mensual y factura dos veces a toda la base de clientes.

> **Modelo mental:** `JobParameters` es la llave única de la corrida (`fecha=2026-12`): si ya se completó con éxito, `JobRepository` bloquea cualquier re-ejecución accidental; si falló a medias, te permite reanudarla exactamente donde quedó.

#### Cómo funciona

```mermaid
flowchart LR
  Par["JobParameters(fecha='2026-12-05')"] --> Repo{"¿JobInstance ya COMPLETED?"}
  Repo -->|"Sí"| Blk["JobInstanceAlreadyCompleteException (protege duplicados)"]
  Repo -->|"FAILED previo"| Res["Reanuda desde último chunk confirmado"]
```

1. **Pasar parámetro de negocio significativo:** `new JobParametersBuilder().addLocalDate("fecha", fecha).toJobParameters()`
2. **Desactivar auto-arranque en APIs web:** `spring.batch.job.enabled: false` evita correr el batch cada vez que reinicias la API.
3. **Probar con `@SpringBatchTest`:** Verifica que `execution.getExitStatus()` sea `ExitStatus.COMPLETED`.

#### Glosario del tema
- **`JobInstance`:** Ejecución lógica única definida por el nombre del Job y sus `JobParameters` identificadores.
- **`JobParameters`:** Mapa inmutable de parámetros tipados (`String`, `Long`, `LocalDate`) que distinguen cada ejecución del Job.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `src/main/java/com/aurora/api/batch/LanzadorCierre.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `./gradlew compileJava`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora/api/batch
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/batch/LanzadorCierre.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.batch;

import java.time.LocalDate;
import org.springframework.batch.core.*;
import org.springframework.batch.core.launch.JobLauncher;
import org.springframework.stereotype.Component;

@Component
public class LanzadorCierre {
    private final JobLauncher launcher;
    private final Job cierreJob;

    public LanzadorCierre(JobLauncher launcher, Job cierreJob) {
        this.launcher = launcher;
        this.cierreJob = cierreJob;
    }

    public BatchStatus ejecutarPara(LocalDate fecha) throws Exception {
        JobParameters params = new JobParametersBuilder()
            .addLocalDate("fechaCierre", fecha)
            .toJobParameters();
        return launcher.run(cierreJob, params).getStatus();
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew compileJava
```

Llamar a `ejecutarPara(LocalDate.of(2026, 12, 5))` una segunda vez después de completar será rechazado automáticamente por `JobRepository`, protegiendo la idempotencia del cierre.

> **Salida esperada:**
> ```text
> BUILD SUCCESSFUL
> ```

> **Trampa común:** Añadir `System.currentTimeMillis()` como parámetro en cada llamada solo para «poder volver a correrlo»: destruyes la protección anti-duplicados de Spring Batch.

> **Si algo falla:**
> - **El job arranca solo al correr `./gradlew bootRun`:** Añade `spring.batch.job.enabled: false` en `application.yml`.

> **Dudas frecuentes:**
> - *¿Conviene correr Batch dentro del mismo servicio que atiende tráfico HTTP?* En producción es mejor empaquetarlo como servicio/CronJob separado para que un lote pesado no afecte la latencia de la API.

#### Ejercicio verificable 3
¿Qué protección automática rompe un desarrollador si agrega `timestamp=System.currentTimeMillis()` a `JobParameters` en un cierre diario?

**Respuesta esperada:** Rompe la prevención de ejecuciones duplicadas de la misma JobInstance para esa fecha

</details>

> **Hacia dónde vamos:** Ya tienes listo *Job nocturno de cierre de facturación por chunks de 100 registros con skip de filas inválidas y reinicio seguro* dentro de `~/labs/spring-boot/aurora-api`. En el [Módulo 14: Spring WebFlux](/curso/spring-boot/14) continuaremos sobre estos mismos archivos para avanzar a **Programación reactiva con Spring WebFlux, Mono, Flux y R2DBC**.
