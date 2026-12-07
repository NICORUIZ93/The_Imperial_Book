# Módulo 20: Streaming: Kinesis, MSK (Kafka) y Pub/Sub avanzado

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Streaming: Kinesis, MSK (Kafka) y Pub/Sub avanzado**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Streams vs colas**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Streaming: Kinesis, MSK (Kafka) y Pub/Sub avanzado**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La arquitectura en la nube se apoya en el modelo de **responsabilidad compartida**, elasticidad bajo demanda, aislamiento de redes (VPC, subredes públicas/privadas) y control de identidad bajo el principio de **mínimo privilegio (IAM)**. Cada decisión técnica impacta directamente en disponibilidad, superficie de ataque y costo operativo. En este módulo aplicas exactamente ese principio al trabajar con **Streaming: Kinesis, MSK (Kafka) y Pub/Sub avanzado**.

**Ficha conceptual (las 5 preguntas clave para Streaming: Kinesis, MSK (Kafka) y Pub/Sub avanzado):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Streaming: Kinesis, MSK (Kafka) y Pub/Sub avanzado** dentro de `cloud`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Streaming: Kinesis, MSK (Kafka) y Pub/Sub avanzado** en proyectos de cloud. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `cloud`. |
| **Por qué se aplica aquí** | Porque dominar **Streaming: Kinesis, MSK (Kafka) y Pub/Sub avanzado** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Streaming: Kinesis, MSK (Kafka) y Pub/Sub avanzado**. |


### Tema 1: Streams vs colas · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: transmitir la ubicación GPS real de un conductor de RutaFlow por un stream de Kinesis para que múltiples consumidores independientes la lean a su propio ritmo, distinguiendo cuándo usar un stream frente a una cola SQS. Prerrequisitos: Módulo 4 completo.

**Problema real:** Un sistema de rastreo GPS envía las coordenadas de 2,000 conductores por una cola SQS. En cuanto el servicio del mapa en vivo lee y borra un mensaje, el evento desaparece: cuando el equipo de analítica o el detector de desvíos intenta consumir esas mismas coordenadas, ya no existen; y si un consumidor cae 10 minutos, no puede rebobinar ni recuperar las lecturas recientes. Con un stream (AWS Kinesis Data Streams, Apache Kafka o Google Cloud Pub/Sub con retención), cada evento permanece durante el periodo de retención para ser leído por múltiples aplicaciones de forma independiente y en orden por clave de partición.

**Modelo mental:** Una cola (SQS) es un buzón destructivo de trabajo pendiente (un mensaje -> un worker -> se borra). Un stream (Kinesis) es una cinta de registro inmutable (*append-only log*) dividida en **shards** (particiones de capacidad y ordenamiento): los productores publican con una `partition-key` (ej. `conductor-c891`) para garantizar orden cronológico por conductor dentro de un shard, y cada consumidor avanza su propio cursor (`ShardIterator` / checkpoint) sin borrar los datos para los demás lectores durante las 24 h–365 días de retención.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    S["SQS: mensaje consumido por UN consumidor"] --> S1["eliminado de la cola"]
    K["Kinesis/Kafka: registro persiste durante el retention period"] --> K1["múltiples consumidores leen independientemente, cada uno con su propio offset"]
```

1. **Modelo de cola (SQS):** Cada mensaje se entrega a un único consumidor y desaparece de la cola al borrarse, porque está diseñado para repartir trabajo puntual entre workers.
2. **Modelo de stream (Kinesis/Kafka):** Los registros permanecen inmutables en un log ordenado durante todo el *retention period*, sin borrarse cuando alguien los lee.
3. **Lectura múltiple por offset:** Gracias a esa persistencia, varios sistemas independientes (analítica, auditoría, alertas) pueden leer el mismo flujo a su propio ritmo o rebobinar su *offset* para reprocesar eventos pasados.

#### REGLA PRÁCTICA
Si solo un consumidor debe procesar cada mensaje y luego puede descartarse, usa una cola (SQS). Si varios consumidores independientes necesitan leer el mismo evento (cada uno a su propio ritmo), usa un stream (Kinesis/Kafka).

#### Conceptos clave
- **Shard (Kinesis):** Unidad básica de capacidad y ordenamiento en Kinesis Data Streams (hasta 1 MB/s o 1,000 registros/s de entrada y 2 MB/s de salida por shard en modo provisionado).
- **Partition Key:** Clave proporcionada por el productor (ej. `conductor-c891`) cuyo hash determina a qué shard va el registro, preservando el orden estricto de todos los eventos de esa entidad.
- **Shard Iterator:** Puntero temporal que indica desde qué posición del shard leer (`TRIM_HORIZON` desde lo más antiguo retenido, `LATEST` desde lo nuevo, o `AT_SEQUENCE_NUMBER`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Usar una `partition-key` constante o de muy baja cardinalidad (como `"todos"` o `"ruta-unica"`) cuando el stream tiene varios shards: todo el tráfico caerá en un único shard causando *hot partition* y errores `ProvisionedThroughputExceededException`, mientras los demás shards quedan ociosos. Además, usar `LATEST` al iniciar una prueba CLI después de haber ejecutado `put-record` devolverá cero registros; para leer eventos ya escritos, debes usar `TRIM_HORIZON`.

```bash
aws kinesis create-stream --stream-name mi-stream --shard-count 2
aws kinesis put-record --stream-name mi-stream --partition-key user-001 --data $(echo -n "evento-1" | base64)
```

```bash
aws kinesis create-stream --stream-name rutaflow-ubicacion-conductores --shard-count 1
aws kinesis put-record --stream-name rutaflow-ubicacion-conductores --partition-key conductor-c891 --data $(echo -n '{"conductorId":"c-891","lat":4.6097,"lon":-74.0817}' | base64)
SHARD_ID=$(aws kinesis describe-stream --stream-name rutaflow-ubicacion-conductores --query 'StreamDescription.Shards[0].ShardId' --output text)
ITERATOR=$(aws kinesis get-shard-iterator --stream-name rutaflow-ubicacion-conductores --shard-id "$SHARD_ID" --shard-iterator-type TRIM_HORIZON --query ShardIterator --output text)
aws kinesis get-records --shard-iterator "$ITERATOR"
```

#### Ejercicio verificable 1
Publica dos registros en `rutaflow-ubicacion-conductores` usando dos `partition-key` distintas (`conductor-c891` y `conductor-c902`), obtén un nuevo `ShardIterator` con `--shard-iterator-type TRIM_HORIZON` y lee los registros dos veces seguidas (simulando dos consumidores independientes).

**Respuesta esperada:** Ambas lecturas desde `TRIM_HORIZON` devuelven los dos eventos intactos con su `SequenceNumber` y `PartitionKey` originales (decodificando `Data` desde Base64 se recuperan los JSON de ambos conductores), comprobando que leer de un stream no elimina los registros para el segundo consumidor.

</details>

### Tema 2: MSK (Kafka gestionado) y consumer groups · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: modelar el mismo topic de ubicaciones del Tema 1 sobre Amazon MSK (Kafka gestionado), configurar particiones y coordinar dos **consumer groups** independientes (`mapa-en-vivo` y `alertas-desvio`) sin interferencia ni pérdida de paralelismo. Prerrequisitos: Tema 1 de este módulo.

**Problema real:** Al crecer el volumen de eventos GPS, un único consumidor del servicio de mapas ya no alcanza a procesar los mensajes al ritmo al que llegan y su retraso (*consumer lag*) sube a varios minutos, mostrando conductores en ubicaciones viejas. Si simplemente levantas dos instancias del mismo consumidor sin consumer groups ni múltiples particiones, o bien ambas procesan los mismos mensajes duplicados o una instancia queda completamente ociosa sin recibir particiones.

**Modelo mental:** En Apache Kafka (y MSK / Azure Event Hubs for Kafka), un **Topic** se divide en **Particiones** que permiten paralelismo horizontal, y los lectores se organizan en **Consumer Groups**: (1) *dentro* de un mismo grupo (`mapa-en-vivo`), Kafka reparte las particiones equitativamente entre los consumidores activos (como máximo tantos consumidores activos como particiones tenga el topic); (2) *entre* grupos distintos (`mapa-en-vivo` vs `alertas-desvio`), cada grupo mantiene sus propios offsets independientes y recibe una copia lógica completa del stream sin bloquear ni retrasar al otro.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    T["Topic con 3 particiones"]
    subgraph GA["Consumer Group A"]
        C1["Consumidor 1 (partición 0)"]
        C2["Consumidor 2 (partición 1,2)"]
    end
    subgraph GB["Consumer Group B (independiente)"]
        C3["lee las mismas particiones con su propio offset, sin afectar al Group A"]
    end
    T --> GA
    T --> GB
```

1. **Paralelismo dentro de un Consumer Group:** El topic se divide en 3 particiones; dentro del `Consumer Group A`, `Consumidor 1` procesa la partición `0` y `Consumidor 2` procesa las particiones `1` y `2`, repartiendo la carga sin procesar dos veces el mismo mensaje dentro del grupo.
2. **Independencia entre grupos distintos:** `Consumer Group B` se suscribe al mismo topic y lee las mismas 3 particiones manteniendo su propio puntero (*offset*), sin avanzar ni retrasar lo que ve el `Group A`.
3. **Regla de escalado:** Dentro de un mismo grupo no sirve agregar más consumidores que particiones (sobrarían inactivos), pero puedes sumar tantos *consumer groups* independientes como casos de uso necesiten los mismos eventos.

#### Conceptos clave
- **Consumer Group:** Conjunto de instancias consumidoras que comparten un `group.id` para repartirse las particiones de un topic y hacer seguimiento independiente de su progreso (offsets).
- **Consumer Lag:** Diferencia entre el último offset producido en una partición (`LOG-END-OFFSET`) y el último offset confirmado por un consumer group (`CURRENT-OFFSET`).
- **Rebalanceo de particiones:** Proceso automático mediante el cual Kafka reasigna particiones entre los miembros de un consumer group cuando un consumidor entra, cae o se escala.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Crear un topic con 1 sola partición (`--partitions 1`, el valor por defecto en muchos setups) y luego desplegar 4 réplicas del microservicio en el mismo consumer group esperando multiplicar por 4 el rendimiento: 3 de las 4 instancias permanecerán completamente inactivas porque una partición solo puede asignarse a un único consumidor dentro del mismo grupo. Otra trampa en AWS MSK real es olvidar configurar subredes privadas y Security Groups para el puerto `9092`/`9094` (TLS), dejando a los productores sin conectividad al bootstrap broker.

```bash
aws kafka create-cluster --cluster-name mi-kafka --broker-node-group-info '{"InstanceType":"kafka.m5.large", ...}' --number-of-broker-nodes 1 --kafka-version "3.5.1"
```

```bash
aws kafka create-cluster --cluster-name rutaflow-ubicacion-kafka \
  --broker-node-group-info '{"InstanceType":"kafka.m5.large","ClientSubnets":["subnet-local"]}' \
  --number-of-broker-nodes 1 --kafka-version "3.5.1"
kafka-topics.sh --create --topic ubicacion-conductores --bootstrap-server localhost:9092
kafka-console-consumer.sh --topic ubicacion-conductores --group mapa-en-vivo --bootstrap-server localhost:9092 --from-beginning --max-messages 1
kafka-consumer-groups.sh --describe --group mapa-en-vivo --bootstrap-server localhost:9092
```

#### Ejercicio verificable 2
Crea el topic `ubicacion-conductores` con `--partitions 3`, produce 3 mensajes con claves distintas y léeelos usando un segundo consumer group llamado `alertas-desvio`; luego inspecciona ambos grupos con `kafka-consumer-groups.sh --describe`.

**Respuesta esperada:** La salida de `kafka-consumer-groups.sh --describe --group mapa-en-vivo` y `--group alertas-desvio` muestra columnas `TOPIC`, `PARTITION` (0, 1, 2), `CURRENT-OFFSET`, `LOG-END-OFFSET` y `LAG` independientes para cada grupo (`LAG = 0` tras consumir todos los mensajes), demostrando que el progreso de `alertas-desvio` no altera los offsets de `mapa-en-vivo`.

</details>

### Tema 3: Kinesis Data Streams vs Firehose, y GCP Managed Kafka · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: decidir qué parte del flujo de ubicaciones de RutaFlow necesita Kinesis Data Streams (procesamiento en tiempo real) y cuál se resuelve con Amazon Data Firehose (entrega serverless a S3/warehouse sin consumidores propios), comparando además con alternativas gestionadas como Google Cloud Managed Service for Apache Kafka y Pub/Sub. Prerrequisitos: Tema 1 de este módulo.

**Problema real:** Un equipo mantiene un cluster ECS de trabajadores Python 24/7 leyendo Kinesis Data Streams únicamente para agrupar eventos JSON y volcarlos cada 5 minutos en un bucket S3 de histórico para analítica posterior. Pagan cómputo continuo, gestionan checkpoints en DynamoDB y sufren caídas cuando sube el volumen, cuando un delivery stream de Kinesis Data Firehose hace exactamente esa agrupación (buffering por tamaño/tiempo), compresión y escritura en S3 sin una sola línea de código consumidor ni servidores que administrar.

**Modelo mental:** La pregunta clave es **"¿necesito reaccionar en milisegundos con lógica propia o solo entregar datos a un almacén?"**: **Kinesis Data Streams** (o GCP Managed Kafka / Pub/Sub con suscriptores) te da control de lectura en tiempo real (< 1 s), múltiples consumidores con replay y procesamiento por código propio; **Kinesis Data Firehose** es un ducto totalmente gestionado (*zero-admin*) con entrega casi en tiempo real (buffer configurable de 60–900 s o 1–128 MB) directo a S3, Redshift, OpenSearch o Snowflake, opcionalmente transformando registros al vuelo con Lambda o convirtiendo a Parquet.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    A["Kinesis Data Streams"] --> A1["control fino, procesamiento personalizado en tiempo real"]
    B["Kinesis Data Firehose"] --> B1["entrega automatizada gestionada hacia S3/warehouse, sin código de consumidor propio"]
```

1. **Kinesis Data Streams (control en tiempo real):** Exige definir capacidad o modo bajo demanda y escribir tu propio consumidor (Lambda, Flink o aplicación), a cambio de latencia de milisegundos, múltiples lectores simultáneos y lógica de negocio personalizada.
2. **Kinesis Data Firehose (entrega gestionada sin código):** Recibe los eventos, los agrupa por tamaño o ventana de tiempo, opcionalmente los comprime o convierte a Parquet y los deposita automáticamente en S3 o un data warehouse sin mantener servidores ni consumers.
3. **Criterio de elección:** Usa Streams cuando necesitas reaccionar en tiempo real con código propio, y Firehose cuando tu objetivo principal es ingestar datos masivos de forma confiable hacia analítica.

#### REGLA PRÁCTICA
Si solo necesitas entregar los datos a un destino fijo (S3, un warehouse) sin procesarlos tú mismo, usa Firehose y evita escribir un consumidor. Si necesitas lógica de procesamiento personalizada en tiempo real sobre cada registro, usa Kinesis Data Streams.

#### Conceptos clave
- **Amazon Data Firehose:** Servicio *serverless* de ingesta y entrega continua que agrupa, comprime o convierte datos en streaming y los deposita automáticamente en S3, Redshift u otros destinos analíticos sin código consumidor.
- **Buffering Hints (Tamaño / Intervalo):** Parámetros de Firehose (`SizeInMBs` y `IntervalInSeconds`) que determinan cuánto acumula antes de escribir un archivo en S3; equilibra latencia de llegada frente a evitar miles de archivos diminutos.
- **GCP Managed Service for Apache Kafka / Pub/Sub:** Equivalentes en Google Cloud para streaming gestionado compatible con Kafka o mensajería global pub/sub con suscripciones push/pull y entrega directa a BigQuery/Cloud Storage.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Esperar visibilidad instantánea en S3 tras ejecutar `aws firehose put-record` y asumir que falló cuando el bucket aparece vacío a los 5 segundos: Firehose retiene los datos en memoria hasta alcanzar el umbral de buffer configurado (por defecto 5 MB o 300 segundos, mínimo 60 s en AWS real). Otra trampa frecuente es olvidar el rol IAM con permisos `s3:PutObject` y `s3:AbortMultipartUpload` sobre el bucket destino, haciendo que los registros queden atascados en el buffer y reintenten indefinidamente.

```bash
aws s3 mb s3://rutaflow-ubicaciones-historico
aws firehose create-delivery-stream --delivery-stream-name ubicaciones-a-s3 \
  --s3-destination-configuration RoleARN=arn:aws:iam::000000000000:role/firehose-role,BucketARN=arn:aws:s3:::rutaflow-ubicaciones-historico
aws firehose put-record --delivery-stream-name ubicaciones-a-s3 --record Data=$(echo -n '{"conductorId":"c-891","lat":4.6097,"lon":-74.0817}' | base64)
```

#### Ejercicio verificable 3
Envía tres ubicaciones distintas mediante `aws firehose put-record` hacia `ubicaciones-a-s3` y verifica en `s3://rutaflow-ubicaciones-historico/` que los archivos depositados aparecen sin haber escrito ni ejecutado ningún script consumidor. Además, redacta qué parte de RutaFlow (alertas de desvío en < 2 s vs archivo histórico en S3) va a Data Streams y cuál a Firehose.

**Respuesta esperada:** `aws firehose put-record` devuelve un `RecordId` por cada evento enviado y `aws s3 ls s3://rutaflow-ubicaciones-historico/ --recursive` lista los objetos entregados automáticamente en S3. En la decisión arquitectónica: **alertas de desvío en < 2 s** requieren **Kinesis Data Streams** (procesamiento continuo propio y baja latencia), mientras el **respaldo histórico en S3/Athena** encaja en **Firehose** sin servidores consumidores.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Streams vs colas**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Streaming: Kinesis, MSK (Kafka) y Pub/Sub avanzado** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
No se configuran presupuestos ni alertas de facturación, y un bucle o recurso olvidado multiplica la factura mensual.

#### Procedimiento recomendado antes de programar (Streaming: Kinesis, MSK (Kafka) y Pub/Sub avanzado)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Streaming: Kinesis, MSK (Kafka) y Pub/Sub avanzado** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Streaming: Kinesis, MSK (Kafka) y Pub/Sub avanzado** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Streaming: Kinesis, MSK (Kafka) y Pub/Sub avanzado** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Streaming: Kinesis, MSK (Kafka) y Pub/Sub avanzado** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Streaming: Kinesis, MSK (Kafka) y Pub/Sub avanzado** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Streaming: Kinesis, MSK (Kafka) y Pub/Sub avanzado** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 19](/curso/cloud/19) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 21](/curso/cloud/21).
