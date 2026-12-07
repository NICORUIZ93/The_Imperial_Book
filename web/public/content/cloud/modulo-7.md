# Módulo 7: Mensajería asíncrona con SQS

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Mensajería asíncrona con SQS**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Colas, productores y consumidores**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Mensajería asíncrona con SQS**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La arquitectura en la nube se apoya en el modelo de **responsabilidad compartida**, elasticidad bajo demanda, aislamiento de redes (VPC, subredes públicas/privadas) y control de identidad bajo el principio de **mínimo privilegio (IAM)**. Cada decisión técnica impacta directamente en disponibilidad, superficie de ataque y costo operativo. En este módulo aplicas exactamente ese principio al trabajar con **Mensajería asíncrona con SQS**.

**Ficha conceptual (las 5 preguntas clave para Mensajería asíncrona con SQS):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Mensajería asíncrona con SQS** dentro de `cloud`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Mensajería asíncrona con SQS** en proyectos de cloud. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `cloud`. |
| **Por qué se aplica aquí** | Porque dominar **Mensajería asíncrona con SQS** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Mensajería asíncrona con SQS**. |


### Tema 1: Colas, productores y consumidores · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: explicar el desacople entre productores y consumidores mediante colas SQS, crear una cola estándar, enviar un mensaje JSON y recibirlo desde la CLI. Prerrequisitos: Módulo 1 (`floci start`, `eval $(floci env)`).

**Problema real:** Si una API HTTP procesa síncronamente tareas pesadas (como generar PDFs o confirmar entregas en varios servicios) durante la petición del cliente, un pico de tráfico o la caída de un servicio interno satura hilos y provoca errores `504 Gateway Timeout` en cascada.

**Modelo mental:** SQS actúa como un búfer duradero e intermediario: el productor entrega el mensaje a la cola y continúa de inmediato sin conocer quién lo procesará; el consumidor extrae mensajes a su propio ritmo mediante *polling*, absorbiendo picos de carga.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    P["Productor
(API, servicio)\nNo sabe nada del consumidor,\nno espera respuesta directa"] -->|"envía mensaje"| Q["Cola SQS
(almacena hasta que se procese)\nPersiste el mensaje de forma duradera"]
    C["Consumidor
(Lambda, proceso, etc.)\nNo sabe nada del productor"] -->|"recibe mensaje"| Q
```

1. **Envío desacoplado por el productor:** La API o servicio publica un mensaje en la cola SQS y responde de inmediato al cliente; no conoce quién lo procesará ni se queda esperando a que el trabajo termine.
2. **Persistencia duradera en la cola:** SQS almacena el mensaje de forma redundante hasta que un consumidor lo procese y lo borre, absorbiendo picos de tráfico incluso si el consumidor está lento o temporalmente caído.
3. **Lectura autónoma por el consumidor:** Una Lambda o worker consulta la cola a su propio ritmo (`receive-message`), procesando cada tarea sin acoplar su disponibilidad ni su escala a la del productor.

#### Conceptos clave
- **Productor:** Servicio o función que publica mensajes en la cola mediante `SendMessage` sin esperar el resultado del procesamiento posterior.
- **Consumidor:** Worker o función que consulta (`ReceiveMessage`) la cola, ejecuta la lógica de negocio y confirma el borrado del mensaje.
- **Cola Standard:** Tipo de cola SQS con altísimo rendimiento y entrega *al menos una vez* (at-least-once) donde el orden es de mejor esfuerzo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Usar el nombre de la cola en lugar de su `QueueUrl` completa al invocar `send-message` o `receive-message`, o asumir que `receive-message` borra automáticamente el mensaje de la cola tras leerlo.

```bash
QUEUE_URL=$(aws sqs create-queue --queue-name delivery-commands --query QueueUrl --output text)
aws sqs send-message --queue-url "$QUEUE_URL" --message-body '{"shipmentId":"env-4471","accion":"confirmar-entrega"}'
aws sqs receive-message --queue-url "$QUEUE_URL"
```

#### Ejercicio verificable 1
Crea una segunda cola llamada `notificaciones-envio`, envía el mensaje `{"shipmentId":"env-5002","canal":"sms"}` y recíbelo imprimiendo únicamente el cuerpo (`Messages[0].Body`) con `--query`.

**Respuesta esperada:** `aws sqs receive-message --queue-url ... --query 'Messages[0].Body' --output text` imprime `{"shipmentId":"env-5002","canal":"sms"}` junto con el registro en la cola creada.

</details>

### Tema 2: Ciclo de vida de un mensaje · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: controlar el ciclo de vida de un mensaje SQS entendiendo el `VisibilityTimeout` y eliminando explícitamente el mensaje con su `ReceiptHandle` para evitar reprocesamientos duplicados. Prerrequisitos: Tema 1 completo (cola `delivery-commands` con al menos un mensaje).

**Problema real:** Si un consumidor tarda 45 segundos en procesar una orden pero el `VisibilityTimeout` de la cola es de 30 segundos, SQS vuelve a hacer visible el mensaje antes de terminar y un segundo worker cobra o procesa la misma entrega dos veces.

**Modelo mental:** Leer un mensaje en SQS equivale a pedirlo prestado con un temporizador (`VisibilityTimeout`): mientras corre el reloj, otros consumidores no lo ven; si completas el trabajo y llamas a `delete-message` con el `ReceiptHandle` vigente, desaparece para siempre; si el reloj expira, regresa a la cola.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    SM["send-message"] --> MV["Mensaje en cola, visible"]
    MV --> RM["receive-message"]
    RM --> INV["Mensaje invisible durante el visibility timeout
(el consumidor recibe el ReceiptHandle)"]
    INV --> DEL["delete-message a tiempo"]
    INV --> TO["Timeout expira sin borrado"]
    DEL --> ELIM["Mensaje eliminado definitivamente"]
    TO --> VIS["Mensaje vuelve a ser visible
(posible entrega duplicada)"]
```

1. **Publicación y reserva temporal:** `send-message` deja el mensaje visible en la cola; cuando un consumidor ejecuta `receive-message`, SQS le entrega un `ReceiptHandle` y vuelve el mensaje invisible durante el *visibility timeout* para que otro worker no lo tome a la vez.
2. **Camino exitoso (`delete-message`):** Si el consumidor termina el trabajo antes de que venza ese plazo y llama a `delete-message` con el `ReceiptHandle`, SQS elimina el mensaje definitivamente.
3. **Camino de fallo o lentitud (timeout):** Si el proceso cae o tarda más que el *visibility timeout*, el mensaje reaparece como visible y otro consumidor lo procesará, razón por la cual tus consumidores deben ser idempotentes frente a entregas duplicadas.

#### Conceptos clave
- **`VisibilityTimeout`:** Ventana de tiempo (por defecto 30 s) durante la cual SQS oculta un mensaje recién recibido para que otros consumidores no lo tomen en paralelo.
- **`ReceiptHandle`:** Token temporal único generado cada vez que se recibe un mensaje; es obligatorio enviarlo a `delete-message` para confirmar su borrado.
- **Idempotencia:** Propiedad del consumidor que garantiza que procesar el mismo mensaje más de una vez produce exactamente el mismo estado final sin efectos duplicados.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Reutilizar un `ReceiptHandle` viejo después de que expiró el `VisibilityTimeout` o confundir `MessageId` con `ReceiptHandle`; `delete-message` falla o no borra el intento actual si no usas el `ReceiptHandle` de la recepción más reciente.

```bash
mkdir ejemplo && cd ejemplo && floci start
```

```bash
QUEUE_URL=$(aws sqs create-queue --queue-name delivery-commands --query QueueUrl --output text)
aws sqs send-message --queue-url "$QUEUE_URL" --message-body '{"shipmentId":"env-4471"}'
RECEIPT=$(aws sqs receive-message --queue-url "$QUEUE_URL" --query 'Messages[0].ReceiptHandle' --output text)
aws sqs delete-message --queue-url "$QUEUE_URL" --receipt-handle "$RECEIPT"
aws sqs receive-message --queue-url "$QUEUE_URL"
```

#### Ejercicio verificable 2
Envía un mensaje a `delivery-commands`, recíbelo pasando `--visibility-timeout 5` sin borrarlo, verifica inmediatamente con otro `receive-message` que no aparece, espera 6 segundos y vuelve a llamar a `receive-message`.

**Respuesta esperada:** La segunda llamada inmediata devuelve vacío (`{}`), y tras esperar 6 segundos la tercera llamada vuelve a entregar el mismo mensaje con un nuevo `ReceiptHandle`.

</details>

### Tema 3: Dead Letter Queues (DLQ) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: configurar una Dead Letter Queue (DLQ) mediante `RedrivePolicy` y comprobar cómo un mensaje que falla repetidamente se aísla automáticamente tras superar `maxReceiveCount`. Prerrequisitos: Tema 2 completo.

**Problema real:** Un mensaje con JSON corrupto ("poison pill") que hace fallar siempre al consumidor entra en un bucle infinito de reintentos, consumiendo CPU, generando miles de logs de error y retrasando el procesamiento de todos los mensajes válidos detrás de él.

**Modelo mental:** La DLQ funciona como una zona de cuarentena conectada por una regla `RedrivePolicy`: SQS cuenta cuántas veces fue entregado un mensaje sin ser borrado (`ApproximateReceiveCount`); al alcanzar `maxReceiveCount`, lo mueve fuera de la cola principal para análisis manual o reproceso posterior.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    ME["Mensaje enviado"] --> CP["Cola principal"]
    CP -->|"recibido, falla, vuelve a ser visible
(se repite hasta maxReceiveCount)"| Q{"¿Se alcanzó maxReceiveCount?"}
    Q -->|"No — reintento normal"| CP
    Q -->|"Sí"| DLQ["Dead Letter Queue
(para inspección manual)"]
```

1. **Reintentos controlados en la cola principal:** Cuando un mensaje entra a la cola principal y el consumidor falla sin borrarlo, SQS lo vuelve visible al vencer el *visibility timeout* e incrementa internamente su contador de recepciones.
2. **Evaluación de `maxReceiveCount`:** Si todavía no alcanza el límite configurado, el mensaje se reintenta normalmente para superar fallos transitorios (como un microcorte de red).
3. **Aislamiento en la Dead Letter Queue:** Al alcanzar `maxReceiveCount`, SQS mueve automáticamente el mensaje venenoso a la DLQ, evitando que bloquee infinitamente a los workers y conservando su carga intacta para inspección manual y reprocesamiento.

#### Conceptos clave
- **Dead Letter Queue (DLQ):** Cola secundaria destinada exclusivamente a recibir mensajes que no pudieron procesarse con éxito tras el número máximo de intentos.
- **`RedrivePolicy`:** Atributo JSON de la cola origen que define el ARN de destino (`deadLetterTargetArn`) y el umbral de reintentos (`maxReceiveCount`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Intentar conectar una cola Standard como DLQ de una cola FIFO (o viceversa); en AWS SQS tanto la cola principal como su DLQ deben ser exactamente del mismo tipo (ambas Standard o ambas `.fifo`).

```bash
DLQ_URL=$(aws sqs create-queue --queue-name delivery-commands-dlq --query QueueUrl --output text)
DLQ_ARN=$(aws sqs get-queue-attributes --queue-url "$DLQ_URL" --attribute-names QueueArn --query Attributes.QueueArn --output text)
aws sqs set-queue-attributes --queue-url "$QUEUE_URL" --attributes "RedrivePolicy={\"deadLetterTargetArn\":\"$DLQ_ARN\",\"maxReceiveCount\":\"2\"}"
aws sqs send-message --queue-url "$QUEUE_URL" --message-body '{"shipmentId":"env-9999","accion":"comando-malformado"}'
```

```bash
aws sqs receive-message --queue-url "$DLQ_URL"
```

#### Ejercicio verificable 3
Configura `VisibilityTimeout=1` en `$QUEUE_URL`, recibe el mensaje fallido dos veces sin borrarlo esperando 2 segundos entre recepciones, y luego consulta `$DLQ_URL` con `receive-message`.

**Respuesta esperada:** Tras superar `maxReceiveCount=2`, una tercera recepción en `$QUEUE_URL` ya no devuelve el mensaje, mientras que `aws sqs receive-message --queue-url "$DLQ_URL"` entrega el cuerpo `{"shipmentId":"env-9999","accion":"comando-malformado"}`.

</details>

### Tema 4: Colas FIFO vs Standard · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: comparar colas Standard y FIFO, decidir cuándo una carga requiere orden estricto y probar una cola `.fifo` con `MessageGroupId` y deduplicación en Floci. Prerrequisitos: Tema 1 completo.

**Problema real:** Si los eventos de estado de un envío (`creado`, `asignado`, `entregado`) viajan por una cola Standard, un reordenamiento de red puede procesar `entregado` antes que `asignado` y dejar la base de datos en un estado inconsistente.

**Modelo mental:** Una cola Standard maximiza el paralelismo aceptando reordenamientos y posibles duplicados ocasionales; una cola FIFO serializa estrictamente la entrega por `MessageGroupId` (carriles independientes ordenados) y descarta duplicados dentro de una ventana de 5 minutos usando `MessageDeduplicationId`.

#### LA ANALOGÍA
FIFO es una fila única con turnos; Standard prioriza velocidad y no promete orden.

**Conceptos clave:** cola Standard, cola FIFO, orden garantizado, deduplicación, `MessageGroupId`, `MessageDeduplicationId`.

Una cola Standard prioriza el rendimiento y la disponibilidad por encima del orden estricto: puede entregar mensajes en un orden distinto al que se enviaron, y como viste en el Tema 2, puede entregar el mismo mensaje más de una vez en casos poco frecuentes. A cambio, ofrece un rendimiento prácticamente ilimitado en cuanto a mensajes por segundo, lo que la hace adecuada para la gran mayoría de los casos de uso donde el orden exacto de procesamiento no es crítico para la corrección del sistema (por ejemplo, procesar imágenes subidas por distintos usuarios: no importa si la imagen del usuario A se procesa antes o después que la del usuario B).

Una cola FIFO (First In, First Out, identificada porque su nombre debe terminar en `.fifo`) garantiza dos propiedades que Standard no garantiza: el orden estricto de entrega dentro de un mismo grupo de mensajes, y una deduplicación automática de mensajes idénticos enviados en una ventana corta de tiempo. Para lograr esto, una cola FIFO introduce dos conceptos nuevos: el `MessageGroupId`, que agrupa mensajes que deben procesarse en orden entre sí (mensajes de grupos distintos sí pueden procesarse en paralelo, sin orden relativo entre ellos), y el `MessageDeduplicationId`, que SQS usa para descartar automáticamente mensajes duplicados enviados dentro de una ventana de deduplicación (por defecto, cinco minutos).

El precio de estas garantías es un límite de rendimiento notablemente menor que el de una cola Standard (aunque las colas FIFO con procesamiento por lotes de alto rendimiento pueden alcanzar cifras mucho más altas que las FIFO clásicas, siguen estando por debajo del rendimiento prácticamente ilimitado de Standard), y la necesidad de pensar explícitamente en cómo agrupar tus mensajes mediante el `MessageGroupId` para no perder el paralelismo que sí necesitas entre grupos independientes.

La decisión entre FIFO y Standard depende enteramente de si tu caso de uso requiere orden estricto o tolera reordenamiento. Ejemplos típicos que sí necesitan FIFO: procesar las transacciones de una misma cuenta bancaria en el orden exacto en que ocurrieron (aplicar un cargo antes que un reembolso importa), o aplicar actualizaciones de estado de un mismo pedido en secuencia (no puedes marcar un pedido como "entregado" antes de procesar el evento de "enviado"). Ejemplos típicos que toleran Standard: procesar notificaciones push independientes a distintos usuarios, o encolar tareas de procesamiento de imágenes sin relación de orden entre sí.

**Analogía:** una cola Standard es como una fila de autoservicio en una tienda con varias cajas abiertas: es rápida y eficiente, pero no hay garantía de que quien llegó primero a la tienda sea necesariamente el primero en pagar si eligió una caja más lenta. Una cola FIFO es como una única fila estricta de un solo carril, donde el orden de llegada se respeta exactamente, a costa de que todo el mundo avanza a la velocidad de una sola caja (o de un carril concreto, si divides la fila en varios `MessageGroupId` independientes).

**¿Por qué es importante?** Elegir el tipo de cola equivocado tiene consecuencias distintas según el error: usar Standard cuando se necesitaba orden estricto puede introducir bugs sutiles y difíciles de reproducir (que dependen del orden de llegada, algo que rara vez se prueba explícitamente); usar FIFO cuando no se necesitaba puede introducir un cuello de botella de rendimiento innecesario. Entender esta disyuntiva desde el diseño inicial evita ambos problemas.

**Regla práctica:** si procesar un mensaje antes que otro del mismo grupo cambiaría el resultado correcto (cargos de una misma cuenta, estados de un mismo pedido), usa FIFO; si los mensajes son independientes entre sí, usa Standard y gana rendimiento prácticamente ilimitado.

**Diagrama:**

```mermaid
flowchart LR
    subgraph STD["Cola Standard — orden no garantizado, posible duplicado"]
        S1["Msg 3"]
        S2["Msg 1"]
        S3["Msg 2"]
    end
    subgraph FA["Cola FIFO (grupo A) — orden garantizado dentro del grupo A"]
        direction LR
        A1["Msg 1"] --> A2["Msg 2"] --> A3["Msg 3"]
    end
    subgraph FB["Cola FIFO (grupo B) — orden garantizado dentro del grupo B"]
        direction LR
        B1["Msg 1"] --> B2["Msg 2"] --> B3["Msg 3"]
    end
```

A y B se procesan en paralelo entre sí.

En el proyecto integrador RutaFlow, la tabla DynamoDB `ShipmentEvents` depende de que los
eventos `creado → asignado → en camino → entregado` de un mismo envío lleguen en orden — por eso
una futura cola de eventos de estado de ese mismo sistema debería declararse `.fifo` con
`MessageGroupId=shipmentId`, no Standard.

---

#### CÓMO FUNCIONA

1. **Cola Standard (máximo rendimiento sin orden estricto):** Distribuye mensajes entre múltiples particiones internas, por lo que `Msg 1`, `Msg 2` y `Msg 3` pueden llegar desordenados (`Msg 3`, `Msg 1`, `Msg 2`) o incluso entregarse más de una vez.
2. **Cola FIFO particionada por `MessageGroupId`:** Garantiza entrega exactamente una vez y orden estricto dentro de cada grupo (`Msg 1 → Msg 2 → Msg 3` en el grupo A, y lo mismo en el grupo B), impidiendo que un estado `entregado` se procese antes de `creado`.
3. **Paralelismo entre grupos distintos:** Mientras los mensajes de un mismo envío (`grupo A`) esperan en fila ordenada, otro envío (`grupo B`) avanza en paralelo, combinando consistencia de estado con escalabilidad horizontal.

#### Conceptos clave
- **Sufijo `.fifo`:** Terminación obligatoria en el nombre de toda cola FIFO al momento de crearla (no se puede convertir una cola Standard existente a FIFO).
- **`MessageGroupId`:** Etiqueta que agrupa mensajes que deben respetarse en orden estricto entre sí; grupos diferentes se procesan en paralelo.
- **`MessageDeduplicationId`:** Clave (explícita o derivada del contenido vía `ContentBasedDeduplication`) que evita duplicar un mismo mensaje enviado dos veces en 5 minutos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Usar un único `MessageGroupId` estático (como `"default"`) para todos los mensajes de la aplicación, lo que elimina todo el paralelismo de la cola FIFO; además, omitir `--message-deduplication-id` cuando `ContentBasedDeduplication` no está activado provoca un error de validación.

```bash
FIFO_URL=$(aws sqs create-queue --queue-name shipment-events.fifo --attributes FifoQueue=true --query QueueUrl --output text)
aws sqs send-message --queue-url "$FIFO_URL" --message-body "asignado" --message-group-id env-4471 --message-deduplication-id d1
aws sqs send-message --queue-url "$FIFO_URL" --message-body "en-camino" --message-group-id env-4471 --message-deduplication-id d2
aws sqs send-message --queue-url "$FIFO_URL" --message-body "entregado" --message-group-id env-4471 --message-deduplication-id d3
aws sqs receive-message --queue-url "$FIFO_URL" --max-number-of-messages 3
```

#### Ejercicio verificable 4
Sobre `shipment-events.fifo`, envía nuevamente el mensaje `"asignado"` reutilizando exactamente `--message-group-id env-4471 --message-deduplication-id d1`, y envía otro mensaje con `--message-group-id env-4472 --message-deduplication-id d4`. Verifica qué mensajes entrega `receive-message`.

**Respuesta esperada:** El envío repetido con `d1` es deduplicado (no genera un duplicado en la cola), mientras que el mensaje del grupo `env-4472` con `d4` sí se entrega normalmente.

</details>

#### Laboratorio 3.1 — Cola Standard y Dead Letter Queue (DLQ)

Crea la DLQ, adjúntala con `maxReceiveCount=2` en `RedrivePolicy` y verifica cómo un mensaje fallido termina en la DLQ:

```bash
DLQ_URL=$(aws sqs create-queue --queue-name entregas-dlq --query 'QueueUrl' --output text)
DLQ_ARN=$(aws sqs get-queue-attributes --queue-url "$DLQ_URL" --attribute-names QueueArn --query 'Attributes.QueueArn' --output text)
MAIN_URL=$(aws sqs create-queue --queue-name entregas-pendientes \
  --attributes "{\"RedrivePolicy\":\"{\\\"deadLetterTargetArn\\\":\\\"$DLQ_ARN\\\",\\\"maxReceiveCount\\\":2}\",\"VisibilityTimeout\":\"1\"}" \
  --query 'QueueUrl' --output text)

aws sqs send-message --queue-url "$MAIN_URL" --message-body '{"envio":"ENV-101"}'
aws sqs receive-message --queue-url "$MAIN_URL" >/dev/null && sleep 2
aws sqs receive-message --queue-url "$MAIN_URL" >/dev/null && sleep 2
aws sqs receive-message --queue-url "$DLQ_URL"
```

#### Laboratorio 3.2 — Cola FIFO con `MessageGroupId`

Crea una cola `.fifo`, envía dos mensajes en el mismo grupo y confirma que se reciben exactamente en el orden enviado:

```bash
FIFO_URL=$(aws sqs create-queue --queue-name pedidos-ordenados.fifo \
  --attributes FifoQueue=true,ContentBasedDeduplication=true --query 'QueueUrl' --output text)
aws sqs send-message --queue-url "$FIFO_URL" --message-group-id "ruta-norte" --message-body "parada-1"
aws sqs send-message --queue-url "$FIFO_URL" --message-group-id "ruta-norte" --message-body "parada-2"
aws sqs receive-message --queue-url "$FIFO_URL" --max-number-of-messages 2
```

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Colas, productores y consumidores**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Mensajería asíncrona con SQS** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Se otorga permiso `AdministratorAccess` (`*:*`) a una función o instancia cuando solo necesitaba leer un bucket concreto (violando mínimo privilegio).

#### Procedimiento recomendado antes de programar (Mensajería asíncrona con SQS)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Mensajería asíncrona con SQS** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Mensajería asíncrona con SQS** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Mensajería asíncrona con SQS** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Mensajería asíncrona con SQS** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Mensajería asíncrona con SQS** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Mensajería asíncrona con SQS** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 6](/curso/cloud/6) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 8](/curso/cloud/8).
