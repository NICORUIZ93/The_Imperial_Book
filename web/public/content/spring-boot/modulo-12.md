# Módulo 12: Spring Batch para procesamiento masivo confiable

> Aprende a procesar millones de registros de forma reanudable, transaccional y observable sin agotar la memoria: arquitectura `Job` / `Step` / `Chunk`, manejo resiliente con `Retry` + `Skip` + idempotencia y operación limpia mediante `JobParameters` y locks de ejecución.

## Aprende construyendo

### Tema 1: Jobs, steps y procesamiento por chunks · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- diferenciar **Job**, **Step**, `ItemReader`, `ItemProcessor` e `ItemWriter`;
- explicar cómo el procesamiento por bloques (**chunks**) equilibra memoria, tamaño de transacción y puntos de reanudación (*checkpoints*);
- verificar la partición en chunks con Java puro y planificar pruebas `JobLauncherTestUtils`.

**Conceptos clave:** `Job`, `Step`, `chunk processing`, `ItemReader/Processor/Writer`, `checkpoint`

> **Problema real:** Un proceso nocturno carga 1 millón de filas de un CSV en una `List` entera en memoria y falla en la fila 850.000 por `OutOfMemoryError` — o deja la mitad insertada sin saber desde qué registro retomar.

> **Modelo mental:** Procesar por **chunks** es descargar un barco contenedor de mil cajas en palets de 100: lees caja por caja, validas cada una, y solo al completar un palet entero firmas el recibo (`commit` / checkpoint). Si se va la luz en la caja 340, solo repites desde la 301.

#### Glosario del tema

**chunk processing**
- **Definición técnica:** Modelo de ejecución por pasos donde Spring Batch lee elementos uno a uno (`ItemReader`), los transforma (`ItemProcessor`) y acumula hasta `chunkSize` elementos antes de invocar a `ItemWriter` dentro de una única transacción con checkpoint persistido.
- **En palabras sencillas:** Agrupar registros de N en N para procesarlos en streaming y guardar progreso confirmado tras cada lote.
- **Dónde se rompe la comparación:** Elegir un chunk gigante (50.000) bloquea tablas mucho tiempo y sube la memoria; uno diminuto (1) multiplica commits lentos.
- **Ejemplo:** `Chunk<PagoCsv, PagoEntity>` de tamaño `500` para importar pagos nocturnos.
- **Error típico:** Hacer `SELECT *` completo a memoria en el reader en vez de usar streaming (`JdbcCursorItemReader` o paginación ordenada).

#### ► CÓMO FUNCIONA

```mermaid
flowchart LR
  R["ItemReader (1 a 1)"] --> P["ItemProcessor (filtra o transforma)"]
  P --> W["ItemWriter (lote de N ítems)"]
  W --> C["Commit + Checkpoint por chunk"]
  C --> R
```

```java
import java.util.*;

public class ChunkSmoke {
  public static void main(String[] args) {
    List<Integer> input = List.of(1, 2, 3, 4, 5);
    int chunkSize = 2;
    List<List<Integer>> chunks = new ArrayList<>();
    for (int i = 0; i < input.size(); i += chunkSize) {
      chunks.add(input.subList(i, Math.min(i + chunkSize, input.size())));
    }
    System.out.println(chunks.size());
    System.out.println(chunks.get(0));
    System.out.println(chunks.get(2));
  }
}
```

> **Trampa común:** En `ItemProcessor`, devolver `null` NO significa error: le indica a Spring Batch que ese registro se filtra intencionadamente y no debe llegar al `ItemWriter`.

#### Checkpoint 1.1
Si un `Step` con `chunkSize = 500` falla en el ítem `1.230`, ¿hasta qué punto confirmó ya el progreso en base de datos?

Respuesta: Hasta el ítem `1.000` (el segundo commit completo); al reanudar, el `Step` retoma desde el último checkpoint exitoso.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Ejecuta el cálculo de chunks en Java
```bash
javac ChunkSmoke.java
java ChunkSmoke
```

```text
3
[1, 2]
[5]
```

**Requisito del entorno:** Para probar un `Job` Spring Batch completo en contexto real usa `spring-boot-starter-batch` + `@SpringBatchTest` (`JobLauncherTestUtils`).

#### Ejercicio verificable 1
Avanzado. En un `Step` orientado a chunks de Spring Batch, ¿qué valor debe devolver `ItemProcessor.process(item)` para descartar un registro válido sin lanzar excepción?

<details>
<summary>Ver solución comentada</summary>

Devolver `null` en `ItemProcessor` filtra ese registro para que no pase al `ItemWriter`, aumentando el contador de elementos filtrados sin fallar el paso.

</details>

**Respuesta esperada:** null

</details>

### Tema 2: Reintentos, skip e idempotencia en batch · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- combinar **retry** para fallos transitorios (timeout/lock) con **skip** auditado para datos malformados;
- fijar un umbral `skipLimit` para detener el job si todo el archivo vino corrupto;
- garantizar que reejecutar o reanudar el batch sea **idempotente** mediante claves naturales o *UPSERT*.

**Conceptos clave:** `faultTolerant`, `retryLimit`, `skipLimit`, `escritura idempotente`

> **Problema real:** Un archivo CSV de 100.000 facturas trae la línea 500 con una fecha corrupta y cae todo el lote nocturno; o peor aún, al relanzarlo manualmente al día siguiente duplica las 499 facturas ya insertadas antes del fallo.

> **Modelo mental:** `Retry` es volver a tocar la puerta cuando no contestaron por ruido momentáneo; `Skip` es apartar una ficha ilegible a la bandeja de incidencias con nota explicativa (si hay más de 100 fichas malas, paras la línea); e `Idempotencia` asegura que volver a pasar la misma factura nunca cobre dos veces.

#### ► CÓMO FUNCIONA

```java
import java.util.*;

public class BatchRetrySkip {
  enum Kind { OK, TRANSIENT, INVALID }
  record Item(String id, Kind kind) {}
  record Result(int written, int skipped) {}

  static Result run(List<Item> items) {
    int written = 0, skipped = 0;
    for (Item i : items) {
      int attempts = 0;
      boolean done = false;
      while (!done && attempts < 3) {
        attempts++;
        if (i.kind == Kind.OK) { written++; done = true; }
        else if (i.kind == Kind.TRANSIENT && attempts == 2) { written++; done = true; }
        else if (i.kind != Kind.TRANSIENT) { skipped++; done = true; }
      }
      if (!done) skipped++;
    }
    return new Result(written, skipped);
  }

  public static void main(String[] args) {
    var r = run(List.of(
      new Item("A", Kind.OK),
      new Item("B", Kind.TRANSIENT),
      new Item("C", Kind.INVALID)
    ));
    System.out.println(r.written());
    System.out.println(r.skipped());
  }
}
```

> **Trampa común:** Nunca uses `skip` silencioso sin un `SkipListener` que guarde el ID del registro y el motivo del rechazo en tabla o log auditado.

#### Checkpoint 2.1
¿Para qué tipo de error usas `retry` frente a `skip`?

Respuesta: `retry` para errores recuperables/transitorios (timeout, deadlocks breves); `skip` para errores permanentes de datos en un ítem específico (formato inválido), siempre bajo límite y auditoría.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Ejecuta la simulación de retry y skip
```bash
javac BatchRetrySkip.java
java BatchRetrySkip
```

```text
2
1
```

#### Ejercicio verificable 2
Avanzado. ¿Qué componente de Spring Batch registras para auditar el ítem exacto y la excepción cada vez que un registro es omitido (`skip`)?

<details>
<summary>Ver solución comentada</summary>

`SkipListener` permite capturar exactamente qué registro falló en lectura, procesamiento o escritura para enviarlo a una tabla de rechazos o alerta operativa.

</details>

**Respuesta esperada:** SkipListener

</details>

### Tema 3: Scheduling, JobParameters e instancias reanudables · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- distinguir **JobInstance** (identificada por nombre + parámetros identificadores) de **JobExecution** (cada intento de corrida);
- entender por qué relanzar los mismos `JobParameters` sobre un job ya `COMPLETED` es rechazado y cómo usar `run.id` o `JobParametersIncrementer`;
- evitar ejecuciones cron duplicadas en clústeres multi-réplica mediante locks distribuidos (`ShedLock`).

**Conceptos clave:** `JobInstance`, `JobExecution`, `JobParameters`, `ShedLock`

> **Problema real:** Despliegas 3 réplicas de tu servicio con `@Scheduled(cron = "0 0 2 * * *")`. A las 2:00 AM, las tres réplicas arrancan el batch de facturación al mismo tiempo o lanzan excepciones de `JobInstanceAlreadyCompleteException`.

> **Modelo mental:** `JobInstance` es «Conciliación del 2026-05-22»; cada vez que intentas correrla creas una `JobExecution` (intento 1 fallido, intento 2 completado). Una vez completada esa instancia, Spring Batch protege los datos prohibiendo repetir exactamente los mismos parámetros salvo que explícitamente cambies `run.id`.

#### ► CÓMO FUNCIONA

```java
public class JobParams {
  static String jobKey(String date, String runId) {
    return "reconcile|" + date + "|" + runId;
  }

  public static void main(String[] args) {
    System.out.println(jobKey("2026-05-22", "1"));
    System.out.println(jobKey("2026-05-22", "2"));
  }
}
```

> **Trampa común:** Usar `@Scheduled` en múltiples contenedores sin bloqueo distribuido (como **ShedLock**) provoca carreras simultáneas entre nodos intentando ejecutar el mismo trabajo al mismo segundo.

#### Checkpoint 3.1
Si un `Job` falló a mitad (`FAILED`) y corriges el archivo o bug externo, ¿debes cambiar los parámetros identificadores para que retome desde el último checkpoint?

Respuesta: No; debes pasar **los mismos** `JobParameters` identificadores para que Spring Batch recupere la misma `JobInstance` y reanude desde su último checkpoint.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Prueba llaves únicas por ejecución en Java
```bash
javac JobParams.java
java JobParams
```

```text
reconcile|2026-05-22|1
reconcile|2026-05-22|2
```

#### Resumen
- Procesamiento por chunks da transacciones acotadas y checkpoints reanudables.
- Combina retry (transitorios) + skip auditado (inválidos) + escritura idempotente.
- Controla identidad con `JobParameters` y protege crons en clúster con locks tipo ShedLock.

#### Ejercicio verificable 3
Avanzado. ¿Qué librería ligera habitual en Spring protege métodos `@Scheduled` para que solo una réplica ejecute un job cron a la vez mediante lock en base de datos?

<details>
<summary>Ver solución comentada</summary>

**ShedLock** asegura ejecución exclusiva en clúster guardando un registro temporal de bloqueo en SQL, Redis o MongoDB.

</details>

**Respuesta esperada:** ShedLock

#### En el trabajo
Un pipeline batch operable combina chunks calibrados, tablas de rechazos auditadas, escrituras idempotentes y métricas claras de duración, leídos, escritos y omitidos en cada ejecución.

</details>
