# Módulo 13: Procesamiento por lotes con Spring Batch

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Procesamiento por lotes con Spring Batch**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Modelo Job, Step y Chunk Processing (Reader -> Processor -> Writer)**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Procesamiento por lotes con Spring Batch**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Spring Boot construye un **Contenedor de Inversión de Control (IoC)** que instancia y conecta tus *beans* mediante inyección de dependencias, envueltos por proxies dinámicos (AOP) para manejar transacciones (`@Transactional`), seguridad y persistencia JPA. Entender el ciclo de vida del bean, la frontera transaccional y la separación Controlador → Servicio → Repositorio evita fugas y acoplamiento. En este módulo aplicas exactamente ese principio al trabajar con **Procesamiento por lotes con Spring Batch**.

**Ficha conceptual (las 5 preguntas clave para Procesamiento por lotes con Spring Batch):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Procesamiento por lotes con Spring Batch** dentro de `spring-boot`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Procesamiento por lotes con Spring Batch** en proyectos de spring boot. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `spring-boot`. |
| **Por qué se aplica aquí** | Porque dominar **Procesamiento por lotes con Spring Batch** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Procesamiento por lotes con Spring Batch**. |


### Tema 1: Modelo Job, Step y Chunk Processing (Reader -> Processor -> Writer) · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- dividir procesos masivos en lotes (*chunks*) transaccionales pequeños (ej. 100 filas por commit)
- separar responsabilidades en `ItemReader`, `ItemProcessor` e `ItemWriter`
- entender cómo `JobRepository` guarda el progreso para reanudar exactamente donde falló

**Problema real:** Un cierre mensual falla en el registro 850,000 de 1,000,000; sin Spring Batch debes reiniciar desde el registro 1 duplicando los 850,000 previos.

**Modelo mental:** Chunk Processing es mover una mudanza de 1,000 cajas en viajes de 50 cajas: cada viaje (`chunk(50)`) hace su propio commit; si se pincha una rueda en el viaje 18, `JobRepository` recuerda que los 17 viajes previos ya llegaron y reanuda desde el 18.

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

#### Conceptos clave
- **Chunk Processing:** Estrategia de Spring Batch que lee y procesa `N` elementos en memoria y los escribe en una sola transacción por lote.
- **`JobRepository`:** Repositorio de tablas de metadatos donde Spring Batch registra estado, parámetros y puntos de reanudación de cada Job.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora/api/batch
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/batch/CierreBatchConfig.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.batch;

import java.util.List;
import org.springframework.batch.core.job.Job;
import org.springframework.batch.core.job.builder.JobBuilder;
import org.springframework.batch.core.repository.JobRepository;
import org.springframework.batch.core.step.Step;
import org.springframework.batch.core.step.builder.StepBuilder;
import org.springframework.batch.infrastructure.item.ItemProcessor;
import org.springframework.batch.infrastructure.item.ItemWriter;
import org.springframework.batch.infrastructure.item.support.ListItemReader;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.transaction.PlatformTransactionManager;

@Configuration
public class CierreBatchConfig {
    @Bean
    public Step cierreStep(JobRepository repo, PlatformTransactionManager tx) {
        return new StepBuilder("cierreStep", repo)
            .<String, String>chunk(2)
            .transactionManager(tx)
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

**Salida esperada:**
```text
BUILD SUCCESSFUL (procesa PED-1, PED-2 en chunk 1 y PED-3 en chunk 2)
```

> **Trampa común:** Anotar `@EnableBatchProcessing` en Spring Boot 3+ sin saber que desactiva la autoconfiguración automática de tablas y ejecución de jobs de Spring Boot.

**Si algo falla:**
- **`JobBuilderFactory cannot be resolved`:** En Spring Batch 5 / Boot 3 se construyen directamente `new JobBuilder(nombre, jobRepository)` y `new StepBuilder(nombre, jobRepository)`.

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

**Problema real:** La línea 48,312 tiene un precio `"N/A"` y el job nocturno muere completo sin procesar los 50,000 pedidos válidos restantes.

**Modelo mental:** `skip` es el cesto de revisión lateral: si una fila trae formato inválido, el `SkipListener` anota el número de línea para soporte y el job continúa hasta el tope `skipLimit` (si fallan más del límite, sí aborta porque el archivo completo está roto).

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

#### Conceptos clave
- **`skipLimit`:** Número máximo de elementos inválidos que un Step puede omitir antes de marcar el Job como fallido.
- **`SkipListener`:** Escuchador invocado por Spring Batch cada vez que un registro es omitido en lectura, proceso o escritura.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora/api/batch
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/batch/PoliticaTolerancia.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.batch;

import org.springframework.batch.core.repository.JobRepository;
import org.springframework.batch.core.step.Step;
import org.springframework.batch.core.step.builder.StepBuilder;
import org.springframework.batch.infrastructure.item.support.ListItemReader;
import org.springframework.dao.TransientDataAccessException;
import org.springframework.transaction.PlatformTransactionManager;
import java.util.List;

public final class PoliticaTolerancia {
    public static Step crearStepResiliente(JobRepository repo, PlatformTransactionManager tx) {
        return new StepBuilder("importarCatalogo", repo)
            .<String, Long>chunk(100)
            .transactionManager(tx)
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

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

> **Trampa común:** Poner `skip(Exception.class)` genérico: oculta fallos graves como desconexión de base de datos o `NullPointerException` de programación.

**Si algo falla:**
- **Un chunk entero se repite al hacer skip:** Cuando ocurre un skip en el `ItemWriter`, Spring Batch escanea el chunk elemento por elemento (tamaño 1) para identificar exactamente la fila culpable.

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

**Problema real:** Un operador dispara dos veces el job de cobro mensual y factura dos veces a toda la base de clientes.

**Modelo mental:** `JobParameters` es la llave única de la corrida (`fecha=2026-12`): si ya se completó con éxito, `JobRepository` bloquea cualquier re-ejecución accidental; si falló a medias, te permite reanudarla exactamente donde quedó.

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

#### Conceptos clave
- **`JobInstance`:** Ejecución lógica única definida por el nombre del Job y sus `JobParameters` identificadores.
- **`JobParameters`:** Mapa inmutable de parámetros tipados (`String`, `Long`, `LocalDate`) que distinguen cada ejecución del Job.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora/api/batch
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/batch/LanzadorCierre.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.batch;

import java.time.LocalDate;
import org.springframework.batch.core.BatchStatus;
import org.springframework.batch.core.job.Job;
import org.springframework.batch.core.job.parameters.JobParameters;
import org.springframework.batch.core.job.parameters.JobParametersBuilder;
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

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

**Trampa común:** Añadir `System.currentTimeMillis()` como parámetro en cada llamada solo para «poder volver a correrlo»: destruyes la protección anti-duplicados de Spring Batch.

**Si algo falla:**
- **El job arranca solo al correr `./gradlew bootRun`:** Añade `spring.batch.job.enabled: false` en `application.yml`.

#### Ejercicio verificable 3
¿Qué protección automática rompe un desarrollador si agrega `timestamp=System.currentTimeMillis()` a `JobParameters` en un cierre diario?

**Respuesta esperada:** Rompe la prevención de ejecuciones duplicadas de la misma JobInstance para esa fecha

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Modelo Job, Step y Chunk Processing (Reader -> Processor -> Writer)**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Procesamiento por lotes con Spring Batch** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un método `@Transactional` captura la excepción `RuntimeException` con `try/catch` sin relanzarla ni marcar rollback, y los cambios parciales quedan guardados. Explica por qué.

#### Procedimiento recomendado antes de programar (Procesamiento por lotes con Spring Batch)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Procesamiento por lotes con Spring Batch** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Procesamiento por lotes con Spring Batch** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Una API REST robusta valida esquemas de entrada en el borde (DTOs), separa controladores HTTP de la lógica de dominio/servicios, mapea errores a códigos HTTP semánticos (`400`, `404`, `409`, `500`) y evita filtrar detalles internos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Envía peticiones de prueba (válida e inválida) verificando código de estado HTTP, *payload* JSON y cabeceras.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Procesamiento por lotes con Spring Batch** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Procesamiento por lotes con Spring Batch** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Una API REST robusta valida esquemas de entrada en el borde (DTOs), separa controladores HTTP de la lógica de dominio/servicios, mapea errores a códigos HTTP semánticos (`400`, `404`, `409`, `500`) y evita filtrar detalles internos.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Envía peticiones de prueba (válida e inválida) verificando código de estado HTTP, *payload* JSON y cabeceras.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Procesamiento por lotes con Spring Batch** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Procesamiento por lotes con Spring Batch** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 12](/curso/spring-boot/12) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 14](/curso/spring-boot/14).
