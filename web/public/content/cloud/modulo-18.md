# Módulo 18: Orquestación de flujos con Step Functions

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Orquestación de flujos con Step Functions**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **State machine y Task states**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Orquestación de flujos con Step Functions**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La arquitectura en la nube se apoya en el modelo de **responsabilidad compartida**, elasticidad bajo demanda, aislamiento de redes (VPC, subredes públicas/privadas) y control de identidad bajo el principio de **mínimo privilegio (IAM)**. Cada decisión técnica impacta directamente en disponibilidad, superficie de ataque y costo operativo. En este módulo aplicas exactamente ese principio al trabajar con **Orquestación de flujos con Step Functions**.

**Ficha conceptual (las 5 preguntas clave para Orquestación de flujos con Step Functions):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Orquestación de flujos con Step Functions** dentro de `cloud`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Orquestación de flujos con Step Functions** en proyectos de cloud. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `cloud`. |
| **Por qué se aplica aquí** | Porque dominar **Orquestación de flujos con Step Functions** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Orquestación de flujos con Step Functions**. |


### Tema 1: State machine y Task states · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: declarar como una state machine de Step Functions el mismo flujo que `confirmar-entrega` (Módulo 5) ya realiza en código: validar entrada, guardar el evento en DynamoDB mediante integración directa y publicar una notificación en SNS. Prerrequisitos: Módulos 5 y 11 completos.

**Problema real:** Cuando un proceso de negocio de varios pasos (guardar pago, actualizar inventario, enviar factura, notificar por SNS) vive pegado dentro de una sola función Lambda monolítica con `await` secuenciales, cualquier timeout intermedio deja datos a medio escribir, obliga a programar bucles `try/catch` complejos y oculta en qué paso exacto falló una orden. En AWS Step Functions (análogo a Azure Durable Functions o Google Cloud Workflows), extraes la coordinación del código hacia un grafo de estados visual y auditable.

**Modelo mental:** Step Functions separa el "qué se hace en cada paso" (los servicios o Lambdas de trabajo) del "en qué orden y cómo se pasa el JSON de un paso al siguiente" (la máquina de estados en Amazon States Language, ASL). Cada estado recibe un documento JSON de entrada, ejecuta una tarea (`Type: "Task"`, incluso llamando directo a APIs como `dynamodb:putItem` o `sns:publish` sin escribir código Lambda intermedio) y pasa su salida al estado indicado en `Next` hasta alcanzar `End: true`.

#### Conceptos clave
- **State Machine (Máquina de estados):** Definición declarativa en ASL (Amazon States Language, formato JSON) que describe todos los estados, transiciones y puntos de inicio/fin de un flujo de trabajo.
- **Task State:** Estado que representa una unidad concreta de trabajo, ya sea invocando una función Lambda o integrándose directamente con un servicio AWS (`arn:aws:states:::dynamodb:putItem`).
- **SDK / Optimized Integrations:** Capacidad de Step Functions para llamar APIs de AWS (DynamoDB, SNS, SQS, ECS) directamente desde la definición JSON usando la sintaxis `.$` para mapear campos del payload sin escribir código Lambda puente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Olvidar el sufijo `.$` en las claves de `Parameters` cuando el valor debe evaluarse dinámicamente desde el JSON de entrada (por ejemplo escribir `"S": "$.shipmentId"` en vez de `"S.$": "$.shipmentId"`): Step Functions guardará literalmente la cadena `"$.shipmentId"` en DynamoDB en lugar del ID real del envío. También es típico que el rol IAM pasado en `--role-arn` carezca de permisos `dynamodb:PutItem` o `sns:Publish`, provocando fallos en tiempo de ejecución aunque la máquina se cree sin errores.

```bash
aws stepfunctions create-state-machine --name FlujoTareas --definition file://maquina.json --role-arn arn:aws:iam::000000000000:role/sfn-role
aws stepfunctions start-execution --state-machine-arn arn:aws:states:us-east-1:000000000000:stateMachine:FlujoTareas --input '{"tarea":"001"}'
```

```json
{
  "StartAt": "ValidarTarea",
  "States": {
    "ValidarTarea": { "Type": "Task", "Resource": "arn:...", "Next": "GuardarEnDynamoDB" },
    "GuardarEnDynamoDB": { "Type": "Task", "Resource": "arn:...", "Next": "EnviarNotificacion" },
    "EnviarNotificacion": { "Type": "Task", "Resource": "arn:...", "End": true }
  }
}
```

Crea el archivo `maquina-confirmar.json`:

```json
{
  "StartAt": "GuardarEvento",
  "States": {
    "GuardarEvento": {
      "Type": "Task",
      "Resource": "arn:aws:states:::dynamodb:putItem",
      "Parameters": {"TableName": "ShipmentEvents", "Item": {"shipmentId": {"S.$": "$.shipmentId"}, "sequence": {"N": "1"}, "estado": {"S": "entregado"}}},
      "Next": "Notificar"
    },
    "Notificar": {
      "Type": "Task",
      "Resource": "arn:aws:states:::sns:publish",
      "Parameters": {"TopicArn": "arn:aws:sns:us-east-1:000000000000:rutaflow-envio-entregado", "Message.$": "$.shipmentId"},
      "End": true
    }
  }
}
```

```bash
aws stepfunctions create-state-machine --name ConfirmarEntregaFlow --definition file://maquina-confirmar.json --role-arn arn:aws:iam::000000000000:role/sfn-role
aws stepfunctions start-execution --state-machine-arn arn:aws:states:us-east-1:000000000000:stateMachine:ConfirmarEntregaFlow --input '{"shipmentId":"env-7001"}'
```

#### Ejercicio verificable 1
Crea la state machine `ConfirmarEntregaFlow` con `maquina-confirmar.json`, inicia una ejecución con `{"shipmentId":"env-7002"}` y consulta tanto el estado de la ejecución con `describe-execution` como su traza paso a paso con `get-execution-history`.

**Respuesta esperada:** `aws stepfunctions describe-execution --execution-arn <arn>` reporta `status: "SUCCEEDED"` (si la tabla `ShipmentEvents` y el topic existen en Floci), y `get-execution-history` muestra los eventos secuenciales `ExecutionStarted`, `TaskStateEntered` (`GuardarEvento`), `TaskStateEntered` (`Notificar`) y `ExecutionSucceeded`.

</details>

### Tema 2: Choice state, Retry y Catch · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: agregarle a `ConfirmarEntregaFlow` (Tema 1) ramificación condicional mediante estados `Choice` y manejo explícito de errores mediante políticas `Retry` con backoff exponencial y bloques `Catch` que preserven el diagnóstico sin ocultar la causa. Prerrequisitos: Tema 1 de este módulo.

**Problema real:** Un pico de tráfico en entregas simultáneas satura temporalmente la capacidad de escritura de DynamoDB (`ProvisionedThroughputExceededException`). Si el flujo falla al primer intento, cientos de confirmaciones de entrega legítimas se pierden; pero si reintenta indefinidamente sin espera creciente (backoff), empeora la saturación (thundering herd), y si captura cualquier excepción en silencio, el equipo de soporte nunca distingue un PIN inválido de una caída de base de datos.

**Modelo mental:** En Step Functions, el flujo normal y la resiliencia se modelan de forma explícita y declarativa: `Choice` actúa como un `if/else` sin cómputo que evalúa campos del JSON antes de ejecutar tareas costosas; `Retry` absorbe fallos transitorios reintentando el mismo estado con espera exponencial (`IntervalSeconds` × `BackoffRate`); y `Catch` captura errores terminales o agotamiento de reintentos preservando el detalle del fallo en `ResultPath` para derivar a un estado `Fail` o de compensación.

#### Conceptos clave
- **Choice State:** Estado de bifurcación declarativa que evalúa expresiones sobre el JSON de entrada (`Choices` y un `Default` obligatorio) sin invocar código Lambda ni consumir tiempo de cómputo adicional.
- **Backoff exponencial (`Retry`):** Estrategia que multiplica el tiempo de espera entre reintentos (`IntervalSeconds * BackoffRate^(intento-1)`) para evitar saturar un servicio degradado.
- **`ResultPath` en `Catch`:** Ruta JSON donde Step Functions inserta el objeto `{Error, Cause}` cuando salta al estado de recuperación, evitando sobrescribir el payload original (`shipmentId`) necesario para diagnosticar o compensar.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Objetivo observable
Al finalizar vas a agregarle a `ConfirmarEntregaFlow` (Tema 1) manejo explícito de errores: reintentar si DynamoDB está ocupado, y una rama de error que no oculte la causa. Prerrequisitos: Tema 1 de este módulo.

#### Implementación paso a paso

> **Trampa común:** Omitir `"ResultPath": "$.errorInfo"` dentro de un bloque `Catch`: por defecto (`ResultPath` = `$`), Step Functions reemplaza todo el payload de entrada con el error, borrando `$.shipmentId` y dejando al estado de compensación o fallo sin saber qué envío falló. Otra trampa frecuente es colocar `States.ALL` al principio de la lista `Retry` o `Catch` antes de errores específicos, impidiendo que reglas especializadas se evalúen alguna vez.

```json
{
  "StartAt": "ValidarPin",
  "States": {
    "ValidarPin": {
      "Type": "Choice",
      "Choices": [
        { "Variable": "$.pinValido", "BooleanEquals": true, "Next": "GuardarEvento" }
      ],
      "Default": "PinInvalido"
    },
    "GuardarEvento": {
      "Type": "Task",
      "Resource": "arn:aws:states:::dynamodb:putItem",
      "Parameters": {
        "TableName": "ShipmentEvents",
        "Item": { "shipmentId": { "S.$": "$.shipmentId" }, "estado": { "S": "entregado" } }
      },
      "Retry": [
        {
          "ErrorEquals": ["DynamoDB.ProvisionedThroughputExceededException", "States.Timeout"],
          "IntervalSeconds": 2,
          "MaxAttempts": 3,
          "BackoffRate": 2.0
        }
      ],
      "Catch": [
        {
          "ErrorEquals": ["States.ALL"],
          "ResultPath": "$.errorInfo",
          "Next": "RegistrarFalloEntrega"
        }
      ],
      "End": true
    },
    "PinInvalido": {
      "Type": "Fail",
      "Error": "InvalidRecipientPin",
      "Cause": "El PIN proporcionado no coincide"
    },
    "RegistrarFalloEntrega": {
      "Type": "Fail",
      "Error": "DeliveryPersistenceFailed",
      "Cause": "Fallo al guardar evento tras agotarse los reintentos"
    }
  }
}
```

```bash
aws stepfunctions update-state-machine \
  --state-machine-arn arn:aws:states:us-east-1:000000000000:stateMachine:ConfirmarEntregaFlow \
  --definition file://maquina-confirmar-resiliente.json

aws stepfunctions start-execution \
  --state-machine-arn arn:aws:states:us-east-1:000000000000:stateMachine:ConfirmarEntregaFlow \
  --input '{"shipmentId":"env-7001","pinValido":false}'
```

#### Ejercicio verificable 2
Actualiza `ConfirmarEntregaFlow` con `maquina-confirmar-resiliente.json`, ejecuta primero la máquina con `{"shipmentId":"env-7001","pinValido":false}` y luego con `{"shipmentId":"env-7003","pinValido":true}`; inspecciona el historial de la primera ejecución con `describe-execution` para verificar la causa exacta del fallo.

**Respuesta esperada:** La ejecución con `"pinValido": false` termina en `status: "FAILED"` con `error: "InvalidRecipientPin"` y `cause: "El PIN proporcionado no coincide"` sin llegar a invocar `GuardarEvento`, mientras que la ejecución con `"pinValido": true` entra al estado `GuardarEvento` y aplica la política `Retry` ante fallos transitorios.

</details>

### Tema 3: Express vs Standard, y cuándo EventBridge Pipes es suficiente · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: decidir, con números reales de duración, volumen y garantías de ejecución, si `ConfirmarEntregaFlow` debe ejecutarse como Step Functions Standard o Express — y cuándo `EventBridge Pipes` basta para conectar dos servicios sin orquestación compleja. Prerrequisitos: Módulo 14, Temas 1-2 de este módulo.

**Problema real:** Un equipo elige Step Functions Standard para procesar 5 millones de eventos de telemetría diarios (3 pasos por evento = 15 millones de transiciones de estado al día): a \$0.025 por cada 1,000 transiciones en Standard, la factura se dispara a más de \$11,000 al mes por pura orquestación. En el caso opuesto, otro equipo elige Express para un flujo de cobro bancario de 10 minutos que exige ejecución exactamente una vez y trazabilidad de cada paso en consola, encontrando que Express tiene un límite de 5 minutos y semántica at-least-once.

**Modelo mental:** La elección depende de cuatro variables concretas: (1) si no hay bifurcaciones ni múltiples pasos sino solo conectar un origen (SQS/Kinesis/DynamoDB Streams) con un destino filtrando o enriqueciendo en medio, usa `EventBridge Pipes` y ahorra toda máquina de estados; (2) si sí orquestas varios pasos, Standard cobra por transición de estado, dura hasta 1 año, guarda historial completo y garantiza ejecución exactamente una vez; (3) Express dura máximo 5 minutos, cobra por número de ejecuciones y duración/memoria, soporta miles de ejecuciones por segundo y ofrece semántica al menos una vez (asíncrono) o a lo sumo una vez (síncrono).

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    A["Standard workflow"] --> A1["larga duración, ejecución exactamente una vez, trazabilidad completa"]
    B["Express workflow"] --> B1["alto volumen, corta duración, al menos una vez, económico"]
    C["EventBridge Pipes"] --> C1["conexión directa simple entre dos servicios, sin orquestación compleja"]
```

1. **Standard workflow (Step Functions):** Diseñado para procesos largos (hasta un año), garantiza ejecución exactamente una vez y guarda historial auditable de cada transición, ideal para pagos o aprobaciones.
2. **Express workflow:** Pensado para miles de eventos por segundo de corta duración (máximo 5 minutos) con entrega al menos una vez y costo mucho menor por volumen.
3. **EventBridge Pipes:** Cuando solo necesitas conectar un origen (como SQS o DynamoDB Streams) con un destino aplicando un filtro o enriquecimiento puntual, evita el costo y la complejidad de una máquina de estados completa.

#### REGLA PRÁCTICA
Si solo necesitas conectar dos servicios sin pasos intermedios, usa EventBridge Pipes y ahórrate Step Functions. Si sí necesitas orquestar varios pasos, elige Standard cuando el flujo sea largo y deba ejecutarse exactamente una vez con trazabilidad completa, y Express cuando sea de alto volumen, corta duración y tolere al menos una vez.

#### Conceptos clave
- **Standard Workflow:** Modalidad de Step Functions con duración máxima de 1 año, semántica *exactly-once*, auditoría paso a paso persistida por 90 días y facturación por transición de estado.
- **Express Workflow:** Modalidad de alto rendimiento (hasta 5 minutos de duración máxima), facturada por cantidad y duración de ejecuciones, diseñada para volúmenes masivos de micro-orquestaciones idempotentes.
- **EventBridge Pipes:** Conector punto a punto gestionado (Source -> Filter -> Enrichment -> Target) que evita escribir código Lambda puente o máquinas de estado cuando solo integras dos servicios.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Objetivo observable
Al finalizar vas a decidir, con números reales, si `ConfirmarEntregaFlow` debería ser Standard o Express — y si el planificador de rutas (Módulo 14) necesita Step Functions en absoluto. Prerrequisitos: Módulo 14, Temas 1-2 de este módulo.

#### Implementación paso a paso

**Trampa común:** Seleccionar Express Workflows para flujos que ejecutan mutaciones no idempotentes (como cobrar una tarjeta o emitir un reembolso sin clave de idempotencia): al tener garantía *at-least-once* en modo asíncrono, un reintento interno puede duplicar la operación. Igualmente erróneo es usar Step Functions para coordinar un único proceso largo monolítico como el planificador de rutas (que corre como un solo Job en ECS/Batch): ahí Step Functions no aporta ramificación y solo añade latencia o complejidad innecesaria.

Para contrastar los modos de ejecución desde la CLI, puedes crear una variante `EXPRESS` de la máquina de estados y verificar los metadatos de tipo en Floci/AWS CLI:

```bash
aws stepfunctions create-state-machine \
  --name ConfirmarEntregaExpress \
  --type EXPRESS \
  --definition file://maquina-confirmar.json \
  --role-arn arn:aws:iam::000000000000:role/sfn-role

aws stepfunctions describe-state-machine \
  --state-machine-arn arn:aws:states:us-east-1:000000000000:stateMachine:ConfirmarEntregaExpress \
  --query '{Name:name,Type:type,Status:status}'
```

#### Ejercicio verificable 3
Evalúa estos dos escenarios de RutaFlow aplicando los límites reales (5 min máximo en Express vs 1 año en Standard, y modelo punto a punto en EventBridge Pipes): (a) `ConfirmarEntregaFlow` ejecuta ~20,000 confirmaciones/día en < 2 segundos, con escritura idempotente en DynamoDB; (b) mover mensajes filtrados de una cola SQS directamente a un topic SNS sin pasos adicionales. Crea la state machine `ConfirmarEntregaExpress` con `--type EXPRESS` y documenta tu decisión justificada para ambos casos.

**Respuesta esperada:** `aws stepfunctions describe-state-machine` devuelve `"Type": "EXPRESS"` para `ConfirmarEntregaExpress`. En la justificación: (a) `ConfirmarEntregaFlow` encaja en **Express** (o Standard si auditoría legal individual y *exactly-once* estricto pesan más que el costo) porque dura < 5 min y la escritura es idempotente; (b) SQS -> filtro -> SNS se resuelve directamente con **EventBridge Pipes** sin necesidad de Step Functions, y el planificador de rutas no requiere orquestar pasos internos en Step Functions si es un único trabajo de ECS/Batch.

</details>

### Tema 4: Procesamiento por lotes: trabajos independientes, reintentos e idempotencia · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: diseñar e implementar procesamiento por lotes dividido en fragmentos independientes con reintentos acotados, manejo de fallos hacia una cola de revisión (DLQ) e idempotencia por archivo procesado, comprendiendo cómo este patrón se traslada a AWS Batch o Step Functions `Map`. Prerrequisitos: JDK 21 o superior (`java Lote.java` compila y ejecuta en un paso); crea la carpeta `academia-labs/cloud/lotes` (la demostración corre en tu máquina y sigue la misma arquitectura usada en AWS Batch o Step Functions).

**Problema real:** Un cierre nocturno procesa 10,000 guías de despacho en un único bucle monolítico sin checkpoints. Cuando el archivo 8,400 sufre un timeout de red, todo el proceso aborta; al relanzarlo desde cero, los primeros 8,399 registros se vuelven a facturar o duplicar en la base de datos, y un solo archivo corrupto bloquea indefinidamente toda la corrida nocturna.

**Modelo mental:** Todo procesamiento por lotes resiliente en la nube (como los *Array Jobs* de AWS Batch o el estado *Distributed Map* de Step Functions) se apoya en tres pilares: (1) **particionamiento en lotes pequeños** para aislar fallos; (2) **idempotencia** (verificar si el marcador `.ok` o registro ya existe antes de actuar, permitiendo re-ejecutar sin duplicar efectos); y (3) **reintentos acotados con derivación a revisión**, de modo que un fallo persistente tras N intentos no detenga los lotes sanos restantes.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    E["10 archivos"] --> L1["lote 1"] & L2["lote 2"] & L3["lote 3"]
    L2 -->|"timeout"| R["reintento (máx. 3)"]
    R --> L2
    L1 & L2 & L3 --> S["procesados/*.ok<br/>idempotente"]
    R -->|"3 fallos"| Q["cola de revisión"]
```

1. **División en lotes paralelos:** Los 10 archivos de entrada se reparten en lotes independientes (`lote 1`, `lote 2`, `lote 3`) para procesarlos en paralelo y aislar fallos sin repetir todo el trabajo.
2. **Reintentos acotados y cola de revisión:** Si `lote 2` sufre un `timeout`, se reintenta hasta un máximo de 3 veces; si agota los intentos, pasa a una cola de revisión manual mientras los demás lotes completan normalmente.
3. **Escritura idempotente de resultados:** Cada lote exitoso genera su marca `procesados/*.ok` de forma idempotente, garantizando que reintentar un lote parcialmente ejecutado nunca duplique efectos ni corrompa el resultado final.

#### Conceptos clave
- **Idempotencia:** Propiedad por la que ejecutar la misma operación múltiples veces produce exactamente el mismo estado final que ejecutarla una sola vez, indispensable ante reintentos automáticos.
- **Array Job (AWS Batch):** Modelo de ejecución que lanza cientos o miles de copias paralelas de un mismo trabajo parametrizadas por índice de lote, permitiendo reintentar solo los fragmentos fallidos.
- **Cola de revisión / Dead Letter Queue (DLQ):** Destino donde se aíslan los elementos o lotes que agotaron su máximo de reintentos para investigación manual sin bloquear el resto del pipeline.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Implementar la comprobación de idempotencia únicamente en memoria dentro del proceso (`Set<String> yaProcesados`) en lugar de persistir el estado en disco, S3 o DynamoDB: cuando un contenedor muere o Step Functions lanza un reintento en otro worker, la memoria se pierde y los elementos ya completados vuelven a procesarse de forma duplicada. Otro error clásico es fijar reintentos infinitos sin umbral de salida, convirtiendo un dato malformado ("poison pill") en un bucle eterno que consume cómputo y cuota.

```java
// Lote.java — procesa archivos en lotes independientes, con reintentos e idempotencia
import java.io.IOException;
import java.nio.file.*;
import java.util.*;
import java.util.concurrent.TimeoutException;
import java.util.stream.IntStream;

public class Lote {
    static final List<String> ENTRADA = IntStream.rangeClosed(1, 10)
            .mapToObj(dia -> "guias-%02d.csv".formatted(dia)).toList();   // 10 archivos del mes
    static final int TAMANO_LOTE = 4;
    static final int INTENTOS = 3;
    static final Path SALIDA = Path.of("procesados");
    static final Map<String, Integer> FALLOS_SIMULADOS = new HashMap<>(Map.of("guias-06.csv", 1)); // un timeout de red

    static void procesar(String archivo) throws IOException, TimeoutException {
        Path destino = SALIDA.resolve(archivo + ".ok");
        if (Files.exists(destino)) return;                  // idempotente: si ya se hizo, no se repite
        if (FALLOS_SIMULADOS.getOrDefault(archivo, 0) > 0) {
            FALLOS_SIMULADOS.merge(archivo, -1, Integer::sum);
            throw new TimeoutException(archivo + ": tiempo agotado");
        }
        Files.writeString(destino, "{\"archivo\":\"" + archivo + "\",\"filas\":1000}");
    }

    public static void main(String[] args) throws IOException {
        Files.createDirectories(SALIDA);
        // Cada lote es como un trabajo de un array job: independiente y reintentable.
        for (int inicio = 0, n = 1; inicio < ENTRADA.size(); inicio += TAMANO_LOTE, n++) {
            List<String> lote = ENTRADA.subList(inicio, Math.min(inicio + TAMANO_LOTE, ENTRADA.size()));
            boolean listo = false;
            for (int intento = 1; intento <= INTENTOS && !listo; intento++) {
                try {
                    for (String archivo : lote) procesar(archivo);
                    System.out.printf("lote %d (%d archivos): ok en el intento %d%n", n, lote.size(), intento);
                    listo = true;
                } catch (TimeoutException error) {
                    System.out.printf("lote %d: %s, reintentando%n", n, error.getMessage());
                }
            }
            if (!listo) System.out.printf("lote %d: falló %d veces, va a la cola de revisión%n", n, INTENTOS);
        }
        try (var archivos = Files.list(SALIDA)) {
            long hechos = archivos.filter(p -> p.toString().endsWith(".ok")).count();
            System.out.printf("procesados: %d de %d%n", hechos, ENTRADA.size());
        }
    }
}
```

```bash
cd academia-labs/cloud/lotes
java Lote.java
java Lote.java   # segunda vez: idempotente
```

```text
lote 1 (4 archivos): ok en el intento 1
lote 2: guias-06.csv: tiempo agotado, reintentando
lote 2 (4 archivos): ok en el intento 2
lote 3 (2 archivos): ok en el intento 1
procesados: 10 de 10
```

#### Ejercicio verificable 4
Modifica temporalmente `FALLOS_SIMULADOS` en `Lote.java` para que `"guias-06.csv"` falle 5 veces (`Map.of("guias-06.csv", 5)`), borra la carpeta `procesados/` y ejecuta `java Lote.java`; luego inspecciona qué ocurre con el lote 2 frente a los lotes 1 y 3.

**Respuesta esperada:** La salida muestra `lote 2: falló 3 veces, va a la cola de revisión`, mientras que `lote 1` y `lote 3` completan correctamente (`procesados: 6 de 10` o `7 de 10` según el archivo donde falló dentro del lote), demostrando aislamiento de fallos sin detener los demás lotes ni exceder `INTENTOS = 3`.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **State machine y Task states**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Orquestación de flujos con Step Functions** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un bucket de almacenamiento o base de datos se crea con acceso público (`0.0.0.0/0`) durante pruebas y nunca se restringe a la subred privada.

#### Procedimiento recomendado antes de programar (Orquestación de flujos con Step Functions)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Orquestación de flujos con Step Functions** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Orquestación de flujos con Step Functions** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Orquestación de flujos con Step Functions** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Orquestación de flujos con Step Functions** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Orquestación de flujos con Step Functions** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Orquestación de flujos con Step Functions** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 17](/curso/cloud/17) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 19](/curso/cloud/19).
