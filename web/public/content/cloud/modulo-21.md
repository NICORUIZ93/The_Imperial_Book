# Módulo 21: Streaming e integración avanzada — Firehose y EventBridge Pipes

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Streaming e integración avanzada — Firehose y EventBridge Pipes**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Amazon Data Firehose — entrega gestionada sin consumidores propios**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Streaming e integración avanzada — Firehose y EventBridge Pipes**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La arquitectura en la nube se apoya en el modelo de **responsabilidad compartida**, elasticidad bajo demanda, aislamiento de redes (VPC, subredes públicas/privadas) y control de identidad bajo el principio de **mínimo privilegio (IAM)**. Cada decisión técnica impacta directamente en disponibilidad, superficie de ataque y costo operativo. En este módulo aplicas exactamente ese principio al trabajar con **Streaming e integración avanzada — Firehose y EventBridge Pipes**.

**Ficha conceptual (las 5 preguntas clave para Streaming e integración avanzada — Firehose y EventBridge Pipes):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Streaming e integración avanzada — Firehose y EventBridge Pipes** dentro de `cloud`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Streaming e integración avanzada — Firehose y EventBridge Pipes** en proyectos de cloud. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `cloud`. |
| **Por qué se aplica aquí** | Porque dominar **Streaming e integración avanzada — Firehose y EventBridge Pipes** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Streaming e integración avanzada — Firehose y EventBridge Pipes**. |


### Tema 1: Amazon Data Firehose — entrega gestionada sin consumidores propios · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: acumular eventos reales de `"entregado"` en un stream de Amazon Data Firehose que los deposita automáticamente en S3 sin escribir ni operar ningún consumidor propio. Prerrequisitos: Módulo 19 completo.

**Problema real:** En pipelines de auditoría y telemetría en AWS/Floci, mantener procesos consumidores propios (EC2, ECS o Lambda) solo para agrupar eventos por tamaño o intervalo, comprimirlos y escribir objetos en S3 genera costos de cómputo continuos, riesgo de pérdida en reinicios y miles de archivos minúsculos que degradan consultas posteriores en Athena.

**Modelo mental:** Amazon Data Firehose funciona como una tubería de entrega gestionada sin shards visibles ni código consumidor: los productores envían registros mediante `PutRecord` o `PutRecordBatch`, el servicio los retiene en un búfer temporal definido por tamaño (MB) o tiempo (segundos) y los vuelca en bloques consolidados hacia el destino configurado (como S3).

#### Conceptos clave
- **Delivery Stream:** Recurso gestionado de Firehose que recibe registros entrantes, los agrupa en búfer y los entrega automáticamente a un destino final.
- **Buffering (`SizeInMBs` / `IntervalInSeconds`):** Ventana dual que determina cuándo Firehose vacía sus registros acumulados hacia S3 (lo que ocurra primero: alcanzar el tamaño límite o vencer el tiempo).
- **PutRecord / PutRecordBatch:** Operaciones de API de plano de datos usadas por los productores para inyectar uno o hasta 500 registros en un delivery stream.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Esperar que cada `put-record` aparezca al instante como un objeto en S3 en producción sin considerar el intervalo de búfer (por defecto 60–300 s en AWS real), o configurar un rol IAM sin permisos `s3:PutObject`, `s3:GetBucketLocation` y `s3:AbortMultipartUpload` sobre el bucket destino.
```bash
# archivo: src/labs/modulo-26/tema-1-firehose.sh — ejecutar con: bash tema-1-firehose.sh
aws firehose create-delivery-stream --delivery-stream-name demo-eventos
for i in 1 2 3 4 5; do
  aws firehose put-record --delivery-stream-name demo-eventos \
    --record "{\"Data\": \"{\\\"guia\\\": \\\"RF-00$i\\\", \\\"evento\\\": \\\"entregado\\\"}\"}"
done
aws s3 ls s3://floci-firehose-results/ --recursive
```

```bash
aws firehose create-delivery-stream --delivery-stream-name demo-eventos
for i in 1 2 3 4 5; do
  aws firehose put-record --delivery-stream-name demo-eventos \
    --record "{\"Data\": \"{\\\"guia\\\": \\\"RF-00$i\\\", \\\"evento\\\": \\\"entregado\\\"}\"}"
done
aws s3 ls s3://floci-firehose-results/ --recursive
```

#### Ejercicio verificable 1
Inspecciona la configuración del stream `demo-eventos`, envía un sexto registro con la guía `RF-006` y verifica que `PutRecord` devuelve un `RecordId` válido y el stream permanece en estado `ACTIVE`.

```bash
aws firehose describe-delivery-stream --delivery-stream-name demo-eventos \
  --query 'DeliveryStreamDescription.{Nombre:DeliveryStreamName,Estado:DeliveryStreamStatus}'
aws firehose put-record --delivery-stream-name demo-eventos \
  --record '{"Data":"{\"guia\":\"RF-006\",\"evento\":\"entregado\"}"}'
```

**Respuesta esperada:** `describe-delivery-stream` devuelve `"Nombre": "demo-eventos"` y `"Estado": "ACTIVE"`, y `put-record` responde con un objeto JSON que contiene `"RecordId": "..."` junto a la aparición de los objetos acumulados al listar `s3://floci-firehose-results/`.

</details>

### Tema 2: Firehose vs Kinesis Data Streams — quién consume los datos · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: comparar, con comandos reales, el stream de ubicaciones particionado del Módulo 17 (que tú consumes con código propio) contra `demo-eventos` del Tema 1 (que Firehose consume y entrega por ti). Prerrequisitos: Módulo 17 completo, Tema 1 de este módulo.

**Problema real:** Equipos de arquitectura suelen elegir Kinesis Data Streams cuando solo necesitaban archivar eventos en S3 —pagando por capacidad aprovisionada de shards y manteniendo consumidores con manejo de checkpoints— o adoptan Firehose cuando varios microservicios necesitaban leer el mismo flujo en tiempo real con latencia subsegundo y reprocesamiento histórico (replay).

**Modelo mental:** La diferencia estructural está en la propiedad del cursor de lectura: Kinesis Data Streams expone shards, números de secuencia e iteradores de shard con retención de 24 horas a 365 días para múltiples consumidores en paralelo (fan-out); Firehose oculta los shards y actúa como consumidor único gestionado orientado a entrega en lotes hacia almacenamiento o analítica.

#### LA ANALOGÍA
Operar un consumidor propio es conducir el camión tú mismo; delegar en Firehose es contratar una empresa de logística que entrega sin que manejes nada en el camino.

**Conceptos clave:** consumidor propio vs entrega gestionada, latencia de entrega, transformación en tránsito.

Ya viste Kinesis Data Streams en el Módulo 17: streams particionados con shards, donde tú escribes consumidores que leen registros con iteradores de shard y decides qué hacer con cada uno. Firehose, en cambio, no expone shards ni iteradores: no hay un "consumidor" que tú operes, porque el propio servicio actúa como consumidor gestionado que entrega hacia el destino configurado. Esta es la decisión de diseño que debes usar para elegir entre ambos: si necesitas procesamiento personalizado en tiempo real con múltiples consumidores independientes leyendo el mismo stream (fan-out), usas Kinesis Data Streams; si solo necesitas que los datos terminen de forma confiable en un destino de almacenamiento sin lógica intermedia compleja, usas Firehose.

En arquitecturas reales, ambos conviven con frecuencia: un productor escribe a un stream de Kinesis Data Streams, y Firehose se suscribe a ese mismo stream como uno de sus consumidores para garantizar que, además del procesamiento en tiempo real que hagan otros consumidores, siempre exista una copia completa y ordenada en S3 para análisis histórico.

**Analogía:** Kinesis Data Streams es una cinta transportadora donde varios trabajadores (consumidores) pueden inspeccionar cada paquete mientras pasa; Firehose es una cinta transportadora que termina automáticamente en un almacén (S3), sin trabajadores intermedios que decidan nada sobre cada paquete individual.

**¿Por qué es importante?** Esta distinción —¿necesito lógica de procesamiento en tránsito o solo entrega confiable?— es la misma pregunta de diseño que ya aplicaste al elegir entre SQS y SNS, o entre EventBridge y Step Functions: reconocer el patrón general de "¿cuánto control necesito realmente?" te ahorra sobre-ingeniería.

**Regla práctica:** si necesitas procesamiento personalizado en tiempo real con varios consumidores independientes leyendo el mismo stream, usa Kinesis Data Streams; si solo necesitas que los datos terminen de forma confiable en un destino sin lógica intermedia, usa Firehose.

**Practícalo tú:**

```bash

# archivo: src/labs/modulo-26/tema-2-comparar-firehose-kinesis.sh — ejecutar con: bash tema-2-comparar-firehose-kinesis.sh
aws firehose describe-delivery-stream --delivery-stream-name demo-eventos \
  --query 'DeliveryStreamDescription.DeliveryStreamStatus'
aws kinesis describe-stream --stream-name demo-stream --query 'StreamDescription.Shards' 2>&1 | head -5
```

**Resultado esperado:** Firehose responde con un estado simple (`ACTIVE`) y ningún concepto de shard; Kinesis Data Streams responde con una lista de shards que tú tendrías que iterar manualmente para leer registros — la diferencia estructural entre "entrega gestionada" y "stream que tú consumes".

**Modifica esto:** crea un stream Kinesis (`aws kinesis create-stream --stream-name demo-stream --shard-count 1`) y repite la comparación para verla con datos reales en vez de un stream inexistente.

**Cuándo no usarlo:** no migres un consumidor Kinesis existente a Firehose solo por simplicidad si ese consumidor depende de leer registros en tiempo real con múltiples lectores independientes (fan-out); perderías esa capacidad.

**Cómo crece tu proyecto:** El proyecto usa Kinesis Data Streams para el tracking GPS en tiempo real (Módulo 17) y Firehose en paralelo para el histórico de entregas — la misma combinación que describe este tema.

**Transferencia al proyecto integrador «Cloud local multi-nube»:** Compara el consumo interactivo de posiciones con su archivo analítico. Justifica quién controla lectura, reintentos y retención en cada alternativa y comprueba un lote de eventos con identificadores conocidos.

#### Conceptos clave
- **Shard:** Unidad base de capacidad e ingestión en Kinesis Data Streams (hasta 1 MB/s o 1 000 registros/s de entrada y 2 MB/s de salida).
- **Shard Iterator:** Puntero temporal de lectura (`TRIM_HORIZON`, `LATEST`, `AT_SEQUENCE_NUMBER`) que un consumidor propio necesita para leer registros de Kinesis.
- **Fan-out:** Patrón en el que dos o más consumidores independientes leen simultáneamente el mismo stream de datos sin interferir entre sí.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Intentar llamar operaciones de Kinesis (`get-shard-iterator` o `get-records`) sobre un delivery stream de Firehose, o crear un stream Kinesis con un único shard y superar su cuota de escritura de 1 MB/s o 1 000 registros/s provocando errores `ProvisionedThroughputExceededException`.
```bash
# archivo: src/labs/modulo-26/tema-2-comparar-firehose-kinesis.sh — ejecutar con: bash tema-2-comparar-firehose-kinesis.sh
aws firehose describe-delivery-stream --delivery-stream-name demo-eventos \
  --query 'DeliveryStreamDescription.DeliveryStreamStatus'
aws kinesis describe-stream --stream-name demo-stream --query 'StreamDescription.Shards' 2>&1 | head -5
```

```bash
aws firehose describe-delivery-stream --delivery-stream-name demo-eventos \
  --query 'DeliveryStreamDescription.DeliveryStreamStatus'
aws kinesis create-stream --stream-name rutaflow-ubicacion-conductores --shard-count 1 2>/dev/null
aws kinesis describe-stream --stream-name rutaflow-ubicacion-conductores --query 'StreamDescription.Shards'
```

#### Ejercicio verificable 2
Lista los shards del stream `rutaflow-ubicacion-conductores` con `aws kinesis list-shards` y compáralo con la salida de `aws firehose list-delivery-streams` para evidenciar qué servicio expone particiones de lectura y cuál solo nombres de entrega.

```bash
aws kinesis list-shards --stream-name rutaflow-ubicacion-conductores --query 'Shards[].ShardId'
aws firehose list-delivery-streams --query 'DeliveryStreamNames'
```

**Respuesta esperada:** `list-shards` devuelve al menos un identificador como `["shardId-000000000000"]` (indicando que el consumidor debe iterar shards), mientras que `list-delivery-streams` devuelve únicamente el arreglo de nombres como `["demo-eventos"]` sin ningún shard asociado.

</details>

### Tema 3: EventBridge Pipes — conectar origen y destino sin código de pegamento · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: conectar una cola SQS de notificaciones directamente a una función Lambda mediante un EventBridge Pipe, sin escribir ni mantener ninguna función intermedia que haga polling. Prerrequisitos: Módulo 11 completo.

**Problema real:** Escribir y mantener funciones Lambda o microservicios cuyo único propósito es hacer polling continuo de una cola SQS, leer un stream de DynamoDB o consumir Kinesis solo para filtrar unos pocos campos y reenviar mensajes a un destino genera código "pegamento" repetitivo, latencia extra y fallos silenciosos en la gestión de lotes y reintentos.

**Modelo mental:** EventBridge Pipes es un conducto declarativo punto a punto de 4 etapas (`Source → Filtering → Enrichment → Target`) que gestiona automáticamente el polling, la agrupación en lotes y la conservación de orden entre un único origen con eventos y un único destino, descartando mensajes no deseados antes de invocar enriquecimiento o destino.

#### Conceptos clave
- **EventBridge Pipe:** Recurso de integración 1:1 gestionado que lee de un origen compatible (SQS, Kinesis, DynamoDB Streams, Kafka/MQ) y entrega a un destino sin código de polling.
- **FilterCriteria:** Regla JSON declarativa evaluada en la etapa de filtrado del pipe para descartar eventos irrelevantes sin generar invocaciones ni costos de destino.
- **Enrichment:** Etapa opcional del pipe que transforma o complementa cada lote de eventos mediante Lambda, Step Functions, API Gateway o API Destinations antes de enviarlo al destino.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Configurar un `--role-arn` en el pipe sin permisos duales (`sqs:ReceiveMessage`/`sqs:DeleteMessage`/`sqs:GetQueueAttributes` en el origen y `lambda:InvokeFunction` en el destino), o definir el patrón de `FilterCriteria` buscando campos en la raíz del evento cuando en mensajes SQS el JSON del usuario llega encapsulado dentro de la propiedad `"body"`.

```bash
# archivo: src/labs/modulo-26/tema-3-pipe.sh — ejecutar con: bash tema-3-pipe.sh
# Crea la cola aquí mismo: el ejercicio no depende de haber corrido nada antes.
aws sqs create-queue --queue-name demo-cola
COLA_URL=$(aws sqs get-queue-url --queue-name demo-cola --query QueueUrl --output text)

aws pipes create-pipe --name demo-pipe \
  --source arn:aws:sqs:us-east-1:000000000000:demo-cola \
  --target arn:aws:lambda:us-east-1:000000000000:function:demo-notificar \
  --role-arn arn:aws:iam::000000000000:role/pipe-role
aws sqs send-message --queue-url "$COLA_URL" --message-body '{"tarea":"notificar-entrega"}'
aws logs tail /aws/lambda/demo-notificar --since 1m
```

```bash
aws sqs create-queue --queue-name demo-cola
COLA_URL=$(aws sqs get-queue-url --queue-name demo-cola --query QueueUrl --output text)
aws pipes create-pipe --name demo-pipe \
  --source arn:aws:sqs:us-east-1:000000000000:demo-cola \
  --target arn:aws:lambda:us-east-1:000000000000:function:demo-notificar \
  --role-arn arn:aws:iam::000000000000:role/pipe-role
aws sqs send-message --queue-url "$COLA_URL" --message-body '{"tarea":"notificar-entrega"}'
aws logs tail /aws/lambda/demo-notificar --since 1m
```

#### Ejercicio verificable 3
Verifica el estado y los extremos configurados de `demo-pipe` mediante `describe-pipe` y confirma en una sola consulta JSON que su `Source` apunta a `demo-cola` y su `Target` apunta a `demo-notificar`.

```bash
aws pipes describe-pipe --name demo-pipe \
  --query '{Nombre:Name,Estado:CurrentState,Origen:Source,Destino:Target}'
```

**Respuesta esperada:** La salida JSON muestra `"Nombre": "demo-pipe"`, `"Estado": "RUNNING"` (o estado activo del pipe en tu entorno local), `"Origen": "arn:aws:sqs:us-east-1:000000000000:demo-cola"` y `"Destino": "arn:aws:lambda:us-east-1:000000000000:function:demo-notificar"`.

</details>

### Tema 4: Cuándo usar Pipes frente a reglas EventBridge o Step Functions · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: confirmar, consultando las tres APIs reales, cuándo RutaFlow debe usar EventBridge Pipes, reglas de EventBridge Event Bus o máquinas de estado de Step Functions según la topología de integración. Prerrequisitos: Módulos 11 y 16, Tema 3 de este módulo.

**Problema real:** Sin criterios claros de topología, los equipos terminan orquestando simples reenvíos 1:1 con Step Functions (pagando transiciones de estado por cada mensaje) o intentando forzar lógica multi-paso con compensaciones y esperas largas dentro de reglas de EventBridge o Pipes sin estado persistente.

**Modelo mental:** Las tres herramientas cubren ejes ortogonales: **EventBridge Pipes** resuelve integración **1:1** desde orígenes con polling/orden hacia un destino; **EventBridge Event Bus** resuelve enrutamiento **N:M** desacoplado por reglas de contenido hacia múltiples suscriptores; **Step Functions** resuelve **orquestación con estado**, bifurcaciones, reintentos por paso y manejo de fallos (Saga).

#### Conceptos clave
- **Enrutamiento N:M (Event Bus):** Patrón pub/sub donde múltiples productores publican eventos en un bus central y múltiples reglas independientes los distribuyen a distintos destinos.
- **Orquestación con estado:** Coordinación explícita de pasos secuenciales, paralelos o compensatorios cuyo progreso persiste entre invocaciones (Step Functions).
- **Integración punto a punto (1:1):** Conexión directa entre un único origen de flujo/cola y un único destino con preservación de orden y filtrado previo (Pipes).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Omitir `--event-bus-name` al ejecutar `aws events list-rules` (consultando por defecto el bus `default` en lugar del bus personalizado `rutaflow-eventos` y asumiendo por error que no existen reglas), o asumir que una regla de EventBridge Event Bus puede hacer polling nativo de una cola SQS sin un Pipe intermedio.

```bash
# archivo: src/labs/modulo-26/tema-4-cuando-cada-uno.sh — ejecutar con: bash tema-4-cuando-cada-uno.sh
aws pipes describe-pipe --name demo-pipe --query 'Source'
aws events list-rules --event-bus-name demo-bus --query 'Rules[].Name' 2>&1 | head -5
aws stepfunctions list-state-machines --query 'stateMachines[].name' 2>&1 | head -5
```

```bash
mkdir ejemplo && cd ejemplo && floci start
```

```bash
aws pipes describe-pipe --name demo-pipe --query 'Source'
aws events list-rules --event-bus-name rutaflow-eventos --query 'Rules[].Name'
aws stepfunctions list-state-machines --query 'stateMachines[].name'
```

#### Ejercicio verificable 4
Ejecuta una inspección conjunta en formato tabla de los pipes activos, las reglas del bus `rutaflow-eventos` (o `demo-bus`) y las máquinas de estado disponibles para documentar qué pieza atiende cada patrón en tu entorno.

```bash
aws pipes list-pipes --query 'Pipes[].{Nombre:Name,Estado:CurrentState}' --output table
aws events list-rules --event-bus-name rutaflow-eventos --query 'Rules[].{Regla:Name,Estado:State}' --output table 2>/dev/null || true
aws stepfunctions list-state-machines --query 'stateMachines[].{Maquina:name,Tipo:type}' --output table
```

**Respuesta esperada:** Tres tablas claras donde `list-pipes` muestra `demo-pipe` (integración 1:1), `list-rules` lista las reglas de enrutamiento del bus (si ya fue creado en el laboratorio) y `list-state-machines` lista las máquinas de estado de orquestación registradas en Floci.

</details>

#### Laboratorio 26.1 y 26.2 — Firehose hacia S3 y EventBridge Pipe SQS -> Lambda

Envía un registro de telemetría a Firehose y conecta una cola SQS directamente con Lambda mediante un Pipe con filtro declarativo, sin código pegamento de polling:

```bash
aws firehose put-record --delivery-stream-name rutaflow-eventos \
  --record '{"Data":"eyJldmVudG8iOiJlbnRyZWdhIn0K"}'

aws pipes create-pipe --name pipe-entregas-prioritarias \
  --role-arn arn:aws:iam::000000000000:role/pipe-role \
  --source arn:aws:sqs:us-east-1:000000000000:entregas-pendientes \
  --source-parameters '{"FilterCriteria":{"Filters":[{"Pattern":"{\"body\":{\"prioridad\":[\"ALTA\"]}}"}]}}' \
  --target arn:aws:lambda:us-east-1:000000000000:function:validar-envio
```

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Amazon Data Firehose — entrega gestionada sin consumidores propios**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Streaming e integración avanzada — Firehose y EventBridge Pipes** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un bucket de almacenamiento o base de datos se crea con acceso público (`0.0.0.0/0`) durante pruebas y nunca se restringe a la subred privada.

#### Procedimiento recomendado antes de programar (Streaming e integración avanzada — Firehose y EventBridge Pipes)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Streaming e integración avanzada — Firehose y EventBridge Pipes** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Streaming e integración avanzada — Firehose y EventBridge Pipes** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Streaming e integración avanzada — Firehose y EventBridge Pipes** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Streaming e integración avanzada — Firehose y EventBridge Pipes** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Streaming e integración avanzada — Firehose y EventBridge Pipes** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Streaming e integración avanzada — Firehose y EventBridge Pipes** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 20](/curso/cloud/20) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 22](/curso/cloud/22).
