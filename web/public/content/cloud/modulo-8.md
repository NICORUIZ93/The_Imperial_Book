# Módulo 8: Mensajería Pub/Sub: SNS, EventBridge y Azure Event Hubs

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Mensajería Pub/Sub: SNS, EventBridge y Azure Event Hubs**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **El patrón fan-out con SNS**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Mensajería Pub/Sub: SNS, EventBridge y Azure Event Hubs**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La arquitectura en la nube se apoya en el modelo de **responsabilidad compartida**, elasticidad bajo demanda, aislamiento de redes (VPC, subredes públicas/privadas) y control de identidad bajo el principio de **mínimo privilegio (IAM)**. Cada decisión técnica impacta directamente en disponibilidad, superficie de ataque y costo operativo. En este módulo aplicas exactamente ese principio al trabajar con **Mensajería Pub/Sub: SNS, EventBridge y Azure Event Hubs**.

**Ficha conceptual (las 5 preguntas clave para Mensajería Pub/Sub: SNS, EventBridge y Azure Event Hubs):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Mensajería Pub/Sub: SNS, EventBridge y Azure Event Hubs** dentro de `cloud`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Mensajería Pub/Sub: SNS, EventBridge y Azure Event Hubs** en proyectos de cloud. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `cloud`. |
| **Por qué se aplica aquí** | Porque dominar **Mensajería Pub/Sub: SNS, EventBridge y Azure Event Hubs** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Mensajería Pub/Sub: SNS, EventBridge y Azure Event Hubs**. |


### Tema 1: El patrón fan-out con SNS · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Desacoplar el publicador `confirmar-entrega` de sus consumidores reales en RutaFlow mediante un topic de Amazon SNS.
- Configurar políticas de acceso en colas SQS (`sqs:SendMessage` condicionado por `aws:SourceArn`) para que un topic SNS entregue mensajes de forma segura.
- Verificar la entrega simultánea del evento `"envío entregado"` a múltiples colas independientes (`notificaciones-cliente` y `analitica-entregas`).

*Prerrequisitos: Módulo 5 completo.*

**Problema real:** En RutaFlow, cuando `confirmar-entrega` llamaba directamente por HTTP al servicio de SMS y al servicio de analítica, una caída del panel de métricas bloqueaba la confirmación de entrega al conductor y obligaba a reescribir la Lambda cada vez que nacía un nuevo consumidor (facturación, auditoría, webhooks).

**Modelo mental:** Un topic SNS es un megáfono con lista de suscriptores: el publicador anuncia una sola vez lo que ocurrió (`shipmentId=env-4471, estado=entregado`) y no sabe ni le importa cuántos oyentes hay ni cómo procesa cada uno su copia.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    P["Publicador"] --> T["Topic SNS"]
    T --> S1["Suscriptor 1 (SQS: procesar)"]
    T --> S2["Suscriptor 2 (Lambda: notificar)"]
    T --> S3["Suscriptor 3 (Email: alertar)"]
```

1. **Publicación única hacia el topic:** El publicador emite un solo evento al Topic SNS sin saber cuántos consumidores existen ni qué hace cada uno, evitando acoplar el código productor a cada nuevo requisito.
2. **Distribución paralela (*fan-out*):** SNS replica automáticamente esa copia a todos los suscriptores registrados a la vez: la cola SQS para procesamiento confiable, la Lambda para notificaciones inmediatas y el canal de Email para alertas.
3. **Extensibilidad sin cambios en el origen:** Si mañana necesitas auditar o indexar el mismo evento, basta suscribir un nuevo destino al Topic sin modificar ni redesplegar al publicador.

#### Conceptos clave
- **Fan-out:** Patrón de mensajería en el que un único mensaje publicado en un topic se replica automáticamente hacia múltiples suscriptores independientes en paralelo.
- **Topic SNS:** Canal lógico de publicación/suscripción gestionado que recibe eventos de productores y los empuja (push) a todos los endpoints suscritos.
- **Resource-based policy (en SQS):** Política JSON adjunta a una cola SQS que autoriza explícitamente a un servicio externo (como `sns.amazonaws.com` desde un `aws:SourceArn` concreto) a invocar `sqs:SendMessage`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
aws sns create-topic --name mis-alertas
aws sns subscribe --topic-arn arn:aws:sns:us-east-1:000000000000:mis-alertas --protocol sqs --notification-endpoint arn:aws:sqs:us-east-1:000000000000:mi-cola
aws sns publish --topic-arn ... --message "Alerta importante"
```

```bash
TOPIC_ARN=$(aws sns create-topic --name rutaflow-envio-entregado --query TopicArn --output text)
NOTIF_Q=$(aws sqs create-queue --queue-name notificaciones-cliente --query QueueUrl --output text)
ANALYTICS_Q=$(aws sqs create-queue --queue-name analitica-entregas --query QueueUrl --output text)
# Cada cola debe autorizar al tema a escribir en ella; sin esta política, en AWS real el mensaje no llega.
permitir_sns() {
  QUEUE_ARN=$(aws sqs get-queue-attributes --queue-url "$1" --attribute-names QueueArn --query Attributes.QueueArn --output text)
  jq -n --arg q "$QUEUE_ARN" --arg t "$TOPIC_ARN" '{Policy: ({Version: "2012-10-17", Statement: [{Effect: "Allow",
    Principal: {Service: "sns.amazonaws.com"}, Action: "sqs:SendMessage", Resource: $q,
    Condition: {ArnEquals: {"aws:SourceArn": $t}}}]} | tojson)}' > atributos.json
  aws sqs set-queue-attributes --queue-url "$1" --attributes file://atributos.json
}
permitir_sns "$NOTIF_Q"
permitir_sns "$ANALYTICS_Q"
aws sns subscribe --topic-arn "$TOPIC_ARN" --protocol sqs --notification-endpoint "$(aws sqs get-queue-attributes --queue-url "$NOTIF_Q" --attribute-names QueueArn --query Attributes.QueueArn --output text)"
aws sns subscribe --topic-arn "$TOPIC_ARN" --protocol sqs --notification-endpoint "$(aws sqs get-queue-attributes --queue-url "$ANALYTICS_Q" --attribute-names QueueArn --query Attributes.QueueArn --output text)"
aws sns publish --topic-arn "$TOPIC_ARN" --message '{"shipmentId":"env-4471","estado":"entregado"}'
aws sqs receive-message --queue-url "$NOTIF_Q"
aws sqs receive-message --queue-url "$ANALYTICS_Q"
```

> **Trampa común:** Suscribir una cola SQS a un topic SNS sin configurar la política de acceso (`set-queue-attributes`) en la cola. En local puede parecer que funciona si el emulador omite permisos, pero en AWS real SNS falla silenciosamente al entregar y la cola permanece vacía.

#### Ejercicio verificable 1

Si necesitas agregar un tercer consumidor (`facturacion-entregas`) al flujo de `rutaflow-envio-entregado`, ¿qué cambios debes hacer en el código de `confirmar-entrega` y qué pasos debes ejecutar en infraestructura?

**Respuesta esperada:** En el código de `confirmar-entrega` no se realiza ningún cambio porque solo publica al `TOPIC_ARN`. En infraestructura debes crear la cola `facturacion-entregas`, aplicarle la política `sqs:SendMessage` restringida por `aws:SourceArn` igual al `TOPIC_ARN`, y ejecutar `aws sns subscribe` con `--protocol sqs` apuntando al ARN de la nueva cola.

</details>

### Tema 2: EventBridge: bus de eventos con filtrado declarativo · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Crear un bus de eventos personalizado (`rutaflow-eventos`) en Amazon EventBridge para centralizar eventos de dominio.
- Escribir reglas declarativas con `--event-pattern` que enruten únicamente los eventos con `detail.estado = "entregado"` y descarten otros estados sin escribir código de filtrado.
- Emitir eventos estructurados con `Source`, `DetailType` y `Detail` y validar qué eventos coinciden con la regla `SoloEntregados`.

*Prerrequisitos: Tema 1 de este módulo.*

**Problema real:** Si todos los cambios de estado de `ShipmentEvents` (`creado`, `en_ruta`, `reprogramado`, `entregado`) se envían a una Lambda notificadora y el filtro vive dentro del código, la Lambda se invoca innecesariamente en cada transición, generando costes extra, ruido en logs y riesgo de enviar SMS duplicados o erróneos al cliente.

**Modelo mental:** EventBridge es una central de clasificación postal por reglas JSON: los paquetes entran al bus con etiquetas estructuradas (`Source`, `DetailType`, `Detail`) y cada regla inspecciona el sobre de forma declarativa para reenviar solo lo que coincide con su patrón.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    E1["evento estado=entregado"] --> BUS["Event Bus rutaflow-eventos"]
    E2["evento estado=en_ruta"] --> BUS
    BUS --> RULE{"Regla SoloEntregados\ndetail.estado == entregado"}
    RULE -->|"coincide"| DEST["destino configurado
(ej. notificar SMS)"]
    RULE -->|"no coincide"| DROP["entra al bus, no dispara nada"]
```

1. **Ingesta al bus de eventos:** Tanto el evento `estado=entregado` como `estado=en_ruta` llegan al mismo bus `rutaflow-eventos` en formato JSON estructurado.
2. **Evaluación declarativa de reglas:** La regla `SoloEntregados` inspecciona el patrón `detail.estado == entregado` directamente dentro de EventBridge, sin necesidad de ejecutar una Lambda solo para filtrar.
3. **Enrutamiento selectivo:** El evento que coincide dispara el destino configurado (por ejemplo enviar un SMS), mientras el evento `en_ruta` simplemente se descarta para esa regla, ahorrando invocaciones y manteniendo la lógica limpia.

#### Conceptos clave
- **Event Bus:** Canal centralizado de EventBridge que recibe eventos JSON estructurados de múltiples fuentes (servicios AWS, aplicaciones propias o SaaS) y los evalúa contra sus reglas.
- **Event Pattern:** Documento JSON declarativo asociado a una regla que especifica los valores exactos (en arrays) que deben coincidir en campos como `source`, `detail-type` o `detail` para activar los destinos.
- **Detail / DetailType:** Metadatos estándar de un evento en EventBridge: `DetailType` nombra el tipo de evento (ej. `CambioEstado`) y `Detail` contiene la carga útil JSON serializada como string.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
aws events create-event-bus --name mi-bus
aws events put-rule --name ReglaEjemplo --event-bus-name mi-bus --event-pattern '{"source":["mi.app"]}'
aws events put-events --entries '[{"Source":"mi.app","DetailType":"TareaCreada","Detail":"{\"id\":\"001\"}","EventBusName":"mi-bus"}]'
```

```bash
aws events put-rule --name ReglaEjemplo --event-bus-name mi-bus --event-pattern '{"source":["mi.app"]}'
# Solo eventos con source="mi.app" disparan esta regla, filtrado declarativo sobre el contenido
```

```bash
aws events create-event-bus --name rutaflow-eventos
aws events put-rule --name SoloEntregados --event-bus-name rutaflow-eventos \
  --event-pattern '{"source":["rutaflow.envios"],"detail":{"estado":["entregado"]}}'
aws events put-events --entries '[{"Source":"rutaflow.envios","DetailType":"CambioEstado","Detail":"{\"shipmentId\":\"env-4471\",\"estado\":\"entregado\"}","EventBusName":"rutaflow-eventos"}]'
aws events put-events --entries '[{"Source":"rutaflow.envios","DetailType":"CambioEstado","Detail":"{\"shipmentId\":\"env-4471\",\"estado\":\"en_ruta\"}","EventBusName":"rutaflow-eventos"}]'
```

> **Trampa común:** Pasar `Detail` como un objeto JSON anidado en lugar de un string JSON escapado en `put-events`, o escribir el valor del `--event-pattern` como escalar (`"estado":"entregado"`) en vez de lista (`"estado":["entregado"]`). EventBridge exige que los valores en el patrón sean arrays y que `Detail` sea una cadena JSON válida.

#### Ejercicio verificable 2

Con la regla `SoloEntregados` configurada con `--event-pattern '{"source":["rutaflow.envios"],"detail":{"estado":["entregado"]}}'`, ¿qué ocurre cuando se publica el segundo evento (`estado: "en_ruta"`) en `rutaflow-eventos` y cómo ajustarías el patrón si también quisieras disparar la regla para `estado: "fallido"`?

**Respuesta esperada:** El evento con `estado: "en_ruta"` es aceptado por el bus `rutaflow-eventos`, pero no coincide con la regla y no invoca ningún destino. Para incluir también `fallido`, basta agregar el valor al array del patrón: `'{"source":["rutaflow.envios"],"detail":{"estado":["entregado","fallido"]}}'`.

</details>

### Tema 3: SNS + SQS juntos, y Azure Event Hubs · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Combinar SNS y SQS para obtener distribución fan-out con durabilidad y desacople temporal frente a consumidores lentos o caídos.
- Verificar que `notificaciones-cliente` retiene los mensajes publicados en `rutaflow-envio-entregado` consultando `ApproximateNumberOfMessages` sin que haya un consumidor activo.
- Contrastar el modelo SNS + SQS (mensajería fan-out con colas independientes) con un servicio de streaming de eventos de alto rendimiento como Azure Event Hubs.

*Prerrequisitos: Tema 1 de este módulo.*

**Problema real:** Durante una ventana de mantenimiento de 20 minutos del microservicio de SMS en RutaFlow, una suscripción directa HTTP/Lambda habría agotado reintentos o saturado errores, perdiendo notificaciones de entregas completadas. Con SQS interpuesto entre SNS y el trabajador, los mensajes esperan intactos en la cola hasta que el servicio vuelve a estar sano.

**Modelo mental:** SNS reparte las copias al instante, pero no guarda buzón; SQS es el buzón persistente de cada destinatario. Juntos permiten que cada consumidor procese a su propio ritmo y sobreviva a caídas sin afectar ni al productor ni a los demás suscriptores.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    T["Topic SNS"] --> Q1["Cola SQS (Suscriptor 1)"] --> R1["retiene mensajes si el consumidor está caído"]
    T --> Q2["Cola SQS (Suscriptor 2)"] --> R2["retiene mensajes independientemente"]
```

1. **Difusión desde SNS hacia colas dedicadas:** Cuando el Topic SNS publica un evento, entrega una copia independiente a la Cola SQS del Suscriptor 1 y otra a la Cola SQS del Suscriptor 2.
2. **Resiliencia ante consumidores caídos:** A diferencia de suscribir un endpoint directo a SNS, cada cola SQS retiene los mensajes de forma duradera si su servicio consumidor está apagado o saturado.
3. **Aislamiento de ritmos y fallos:** Si el Suscriptor 1 se retrasa o falla, su cola acumula y reintenta sus mensajes (o los manda a su DLQ) sin frenar ni afectar en nada al Suscriptor 2.

#### Conceptos clave
- **Durabilidad desacoplada (SNS + SQS):** Patrón en el que SNS realiza el fan-out y cada suscriptor posee su propia cola SQS que persiste los mensajes hasta ser consumidos y eliminados explícitamente.
- **ApproximateNumberOfMessages:** Atributo de SQS que indica cuántos mensajes visibles están esperando en la cola para ser procesados por un consumidor.
- **Azure Event Hubs:** Plataforma gestionada de ingesta de streaming de eventos en Azure basada en particiones y grupos de consumidores, orientada a telemetría y flujos continuos de alto volumen con reproducción por offset.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
aws sns publish --topic-arn "$TOPIC_ARN" --message '{"shipmentId":"env-5002","estado":"entregado"}'
aws sns publish --topic-arn "$TOPIC_ARN" --message '{"shipmentId":"env-5003","estado":"entregado"}'
aws sqs get-queue-attributes --queue-url "$NOTIF_Q" --attribute-names ApproximateNumberOfMessages
```

**Trampa común:** Confiar en `receive-message` sin eliminar (`delete-message`) los mensajes tras procesarlos o asumir que `ApproximateNumberOfMessages` refleja mensajes que ya están "en vuelo" (`ApproximateNumberOfMessagesNotVisible`). Si un consumidor lee un mensaje y falla sin borrarlo, reaparecerá tras el `VisibilityTimeout`.

#### Ejercicio verificable 3

Después de publicar los eventos de `env-5002` y `env-5003` en `$TOPIC_ARN` sin ejecutar ningún consumidor sobre `$NOTIF_Q` ni sobre `$ANALYTICS_Q`, ¿qué valor mínimo esperas ver en `ApproximateNumberOfMessages` de `$NOTIF_Q` y qué sucede con `$ANALYTICS_Q` si el consumidor de notificaciones vacía `$NOTIF_Q`?

**Respuesta esperada:** `ApproximateNumberOfMessages` en `$NOTIF_Q` mostrará al menos `2` (más cualquier mensaje previo no eliminado). Si el consumidor de notificaciones vacía `$NOTIF_Q`, `$ANALYTICS_Q` permanece completamente intacta con sus propias copias porque cada cola SQS suscrita retiene y gestiona su estado de forma independiente.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **El patrón fan-out con SNS**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Mensajería Pub/Sub: SNS, EventBridge y Azure Event Hubs** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
No se configuran presupuestos ni alertas de facturación, y un bucle o recurso olvidado multiplica la factura mensual.

#### Procedimiento recomendado antes de programar (Mensajería Pub/Sub: SNS, EventBridge y Azure Event Hubs)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Mensajería Pub/Sub: SNS, EventBridge y Azure Event Hubs** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Mensajería Pub/Sub: SNS, EventBridge y Azure Event Hubs** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Mensajería Pub/Sub: SNS, EventBridge y Azure Event Hubs** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Mensajería Pub/Sub: SNS, EventBridge y Azure Event Hubs** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Mensajería Pub/Sub: SNS, EventBridge y Azure Event Hubs** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Mensajería Pub/Sub: SNS, EventBridge y Azure Event Hubs** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 7](/curso/cloud/7) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 9](/curso/cloud/9).
