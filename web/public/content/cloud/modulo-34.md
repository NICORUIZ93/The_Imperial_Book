# Módulo 34: Proyecto final — Sistema de Gestión de Tareas

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Proyecto final — Sistema de Gestión de Tareas**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Arquitectura de la aplicación — frontend, backend y base de datos**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Proyecto final — Sistema de Gestión de Tareas**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La arquitectura en la nube se apoya en el modelo de **responsabilidad compartida**, elasticidad bajo demanda, aislamiento de redes (VPC, subredes públicas/privadas) y control de identidad bajo el principio de **mínimo privilegio (IAM)**. Cada decisión técnica impacta directamente en disponibilidad, superficie de ataque y costo operativo. En este módulo aplicas exactamente ese principio al trabajar con **Proyecto final — Sistema de Gestión de Tareas**.

**Ficha conceptual (las 5 preguntas clave para Proyecto final — Sistema de Gestión de Tareas):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Proyecto final — Sistema de Gestión de Tareas** dentro de `cloud`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Proyecto final — Sistema de Gestión de Tareas** en proyectos de cloud. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `cloud`. |
| **Por qué se aplica aquí** | Porque dominar **Proyecto final — Sistema de Gestión de Tareas** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Proyecto final — Sistema de Gestión de Tareas**. |


### Tema 1: Arquitectura de la aplicación — frontend, backend y base de datos · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: crear los tres recursos base de infraestructura del proyecto integrador (tabla DynamoDB, bucket S3 y cola SQS) y justificar por qué los archivos binarios no pertenecen dentro de un ítem de DynamoDB. Prerrequisitos: Módulos 2-7 completos.

**Problema real:** Guardar facturas PDF o fotografías en Base64 dentro de DynamoDB agota rápidamente el límite estricto de 400 KB por ítem, dispara los costos de lectura/escritura (RCU/WCU) y hace lentas las consultas de listados. Separar metadatos estructurados en DynamoDB y binarios en S3 mantiene la base ágil y barata.

**Modelo mental:** Cada servicio en la arquitectura cumple un rol especializado según la naturaleza del dato y el tiempo de respuesta: API Gateway + Lambda resuelven HTTP síncrono, DynamoDB indexa estado y claves de consulta rápida, S3 guarda objetos pesados duraderos y SQS desacopla tareas lentas fuera del hilo de respuesta al usuario.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    C["Cliente (curl/app)"] <-->|HTTP| AG["API Gateway (integración proxy)"]
    AG <-->|invoca| L["Lambda (lógica CRUD de tareas)"]
    L -->|lee/escribe| DDB["DynamoDB (tareas)"]
    L -->|lee/escribe| S3["S3 (adjuntos)"]
    L -->|lee/escribe| SQS["SQS (proceso en segundo plano)"]
```

1. **Entrada HTTP unificada:** El cliente (`curl` o frontend) habla únicamente con API Gateway en modo proxy, que expone la interfaz REST y delega cada solicitud a la función Lambda de lógica CRUD.
2. **Persistencia especializada por tipo de dato:** Lambda guarda los datos estructurados de cada tarea en DynamoDB y almacena los archivos adjuntos binarios en S3, evitando inflar los items NoSQL con archivos pesados.
3. **Desacoplamiento asíncrono con SQS:** Para trabajos lentos sobre los adjuntos, Lambda encola un mensaje en SQS y responde al cliente sin esperar, dejando el procesamiento pesado en segundo plano.

#### Conceptos clave
- **GSI (Global Secondary Index):** Índice secundario en DynamoDB (como `estado-fecha`) con su propia clave de partición y ordenación para consultar atributos distintos a la clave primaria sin hacer `Scan`.
- **Integración proxy (API Gateway):** Modo en que API Gateway reenvía la petición HTTP completa a Lambda y devuelve exactamente el código de estado, headers y cuerpo que la función retorna.
- **Referencia de objeto (`adjunto_key`):** Cadena guardada en base de datos que apunta a la ruta del archivo en S3 en lugar de almacenar el contenido binario directamente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Crear la tabla `Tareas` olvidando definir en `--attribute-definitions` los atributos usados en el GSI (`estado` y `fecha_creacion`), o declarar atributos extra que no forman parte de ninguna clave o índice: DynamoDB rechaza la creación con `ValidationException` si sobran o faltan definiciones de clave.

```bash
aws dynamodb create-table --table-name Tareas \
  --attribute-definitions AttributeName=id,AttributeType=S AttributeName=estado,AttributeType=S AttributeName=fecha_creacion,AttributeType=S \
  --key-schema AttributeName=id,KeyType=HASH --billing-mode PAY_PER_REQUEST \
  --global-secondary-indexes '[{"IndexName":"estado-fecha","KeySchema":[{"AttributeName":"estado","KeyType":"HASH"},{"AttributeName":"fecha_creacion","KeyType":"RANGE"}],"Projection":{"ProjectionType":"ALL"}}]'
aws s3 mb s3://adjuntos-tareas
aws sqs create-queue --queue-name procesar-adjunto
```

#### Ejercicio verificable 1
Verifica que los tres recursos base existen y están listos ejecutando `aws dynamodb describe-table --table-name Tareas --query 'Table.[TableStatus,GlobalSecondaryIndexes[0].IndexName]' --output text`, `aws s3 ls` y `aws sqs list-queues`.

**Respuesta esperada:** `describe-table` devuelve `ACTIVE	estado-fecha`, `aws s3 ls` incluye `adjuntos-tareas` y `aws sqs list-queues` lista la URL terminada en `/procesar-adjunto`.

</details>

### Tema 2: CRUD de tareas sobre DynamoDB expuesto por Lambda · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: ejecutar el ciclo CRUD completo sobre la tabla `Tareas` en DynamoDB, validando transiciones de estado y consultas indexadas sin recurrir a escaneos completos. Prerrequisitos: Tema 1 de este módulo.

**Problema real:** Muchas APIs construidas sobre DynamoDB usan `Scan` para listar tareas por estado (`pendiente`, `en_progreso`); en producción con cientos de miles de filas, `Scan` lee toda la tabla, consume cuota masiva y degrada la latencia. Usar `Query` sobre el GSI `estado-fecha` mantiene la lectura constante y predecible.

**Modelo mental:** En DynamoDB no diseñas consultas SQL libres sino patrones de acceso precalculados: `GetItem` va directo a la partición por clave primaria `id`, mientras `Query` sobre el GSI `estado-fecha` agrupa todos los ítems de un estado ordenados cronológicamente por `fecha_creacion`.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    subgraph Crear["Crear tarea"]
        A1["POST /tareas"] --> A2["put_item"]
    end
    subgraph Leer["Leer una tarea"]
        B1["GET /tareas/{id}"] --> B2["get_item"]
    end
    subgraph Listar["Listar tareas"]
        C1["GET /tareas?estado=pendiente"] --> C2["query sobre el GSI estado-fecha (nunca scan)"]
    end
    subgraph Actualizar["Actualizar tarea"]
        D1["PUT /tareas/{id}"] --> D2["update_item"]
    end
    subgraph Eliminar["Eliminar tarea"]
        E1["DELETE /tareas/{id}"] --> E2["delete_item"]
    end
```

1. **Operaciones directas por clave primaria:** `POST /tareas` invoca `put_item`, `GET /tareas/{id}` usa `get_item`, `PUT /tareas/{id}` modifica atributos con `update_item` y `DELETE /tareas/{id}` borra con `delete_item`, todas en tiempo constante sobre la clave `id`.
2. **Listado filtrado eficiente:** `GET /tareas?estado=pendiente` no recorre toda la tabla con `Scan`, sino que ejecuta una `query` sobre el índice secundario global `estado-fecha`, leyendo únicamente las tareas pendientes ordenadas por fecha.
3. **Causa y efecto en diseño serverless:** Alinear cada verbo HTTP con su operación exacta de DynamoDB garantiza respuestas rápidas y consumo mínimo de capacidad incluso al crecer la tabla.

#### Conceptos clave
- **Operación `Query` vs `Scan`:** `Query` lee únicamente los ítems que coinciden con una clave de partición específica; `Scan` recorre cada ítem de toda la tabla.
- **UpdateExpression:** Cláusula declarativa (`SET estado = :e`) que modifica atributos concretos de un ítem sin sobrescribir ni reenviar el documento completo.
- **ExpressionAttributeValues:** Mapa de marcadores (`:e`) que separa valores dinámicos de la expresión de actualización para evitar conflictos con palabras reservadas de DynamoDB.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Usar `put-item` para actualizar solo el `estado` de una tarea o usar palabras reservadas como `status` o `date` sin alias en `--expression-attribute-names`: `put-item` reemplaza el ítem completo borrando campos previos como `titulo` o `adjunto_key`, y las palabras reservadas sin `#alias` lanzan `ValidationException`.

```bash
aws dynamodb put-item --table-name Tareas --item \
  '{"id":{"S":"t-001"},"titulo":{"S":"Revisar factura"},"estado":{"S":"pendiente"},"fecha_creacion":{"S":"2026-10-05"}}'
aws dynamodb update-item --table-name Tareas --key '{"id":{"S":"t-001"}}' \
  --update-expression "SET estado = :e" --expression-attribute-values '{":e":{"S":"en_progreso"}}'
aws dynamodb get-item --table-name Tareas --key '{"id":{"S":"t-001"}}'
```

#### Ejercicio verificable 2
Consulta las tareas en estado `en_progreso` usando `aws dynamodb query --table-name Tareas --index-name estado-fecha --key-condition-expression "estado = :e" --expression-attribute-values '{":e":{"S":"en_progreso"}}'` y luego prueba actualizar una tarea inexistente con `--condition-expression "attribute_exists(id)"`.

**Respuesta esperada:** El comando `query` sobre el GSI `estado-fecha` retorna `Count: 1` con el ítem `t-001` en `en_progreso` sin hacer `Scan`; y ejecutar `update-item` con `attribute_exists(id)` sobre un `id` inexistente (`t-999`) falla con `ConditionalCheckFailedException`, validando la regla de negocio.

</details>

### Tema 3: Archivos adjuntos en S3 y procesamiento en segundo plano con SQS · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: adjuntar un archivo real en S3 vinculado a la tarea `t-001` y encolar su procesamiento en segundo plano mediante SQS, manteniendo la respuesta HTTP síncrona rápida y desacoplada. Prerrequisitos: Temas 1-2 de este módulo.

**Problema real:** Si el endpoint `POST /tareas` espera a generar miniaturas, extraer texto OCR de un PDF o escanear virus antes de responder al cliente, las peticiones superan el timeout de 29 segundos de API Gateway y el usuario reintenta creando registros duplicados.

**Modelo mental:** El flujo se divide en dos tiempos: un *camino crítico síncrono* que persiste el registro, guarda el binario en S3, deja un ticket liviano en SQS y responde `201 Created` en milisegundos; y un *camino asíncrono* donde un worker toma el ticket de SQS, procesa el archivo pesado y actualiza el estado en DynamoDB.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    P["POST /tareas (con archivo adjunto)"] --> L["Lambda #quot;crear-tarea#quot;"]
    L --> D1["put_item en DynamoDB (tarea + referencia S3)"]
    L --> D2["sube el archivo a S3"]
    L --> D3["send-message a SQS: {#quot;tarea_id#quot;:#quot;t-001#quot;,#quot;accion#quot;:#quot;procesar_adjunto#quot;}"]
    L --> D4["responde 201 Created AL INSTANTE (no espera el procesamiento)"]
    D3 -.-> L2["Lambda #quot;procesar-adjunto#quot; (disparada por el mensaje SQS)"]
    L2 --> D5["procesa el adjunto, actualiza el item en DynamoDB"]
```

1. **Camino rápido síncrono (`crear-tarea`):** Al recibir `POST /tareas` con adjunto, la primera Lambda guarda la tarea y la referencia en DynamoDB, sube el binario a S3, publica en SQS el mensaje con `tarea_id` y devuelve `201 Created` de inmediato.
2. **Activación asíncrona desacoplada:** El mensaje en SQS dispara independientemente a la Lambda `procesar-adjunto` sin bloquear la conexión HTTP del usuario.
3. **Actualización diferida de estado:** La segunda Lambda procesa el archivo (por ejemplo genera miniatura o extrae metadatos) y actualiza el item en DynamoDB; si falla, SQS reintenta automáticamente sin obligar al cliente a reenviar la subida.

#### Conceptos clave
- **Desacoplamiento asíncrono:** Patrón donde el productor publica un trabajo en una cola y responde al usuario de inmediato sin esperar a que el consumidor termine el procesamiento.
- **Event Source Mapping:** Integración mediante la cual AWS Lambda sondea continuamente una cola SQS e invoca la función worker cuando llegan lotes de mensajes.
- **Idempotencia en workers:** Propiedad por la cual procesar el mismo mensaje SQS más de una vez (por entrega at-least-once) produce el mismo resultado final sin duplicar efectos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Guardar en el mensaje SQS el archivo completo codificado en Base64 en vez de su referencia (`tarea_id` y clave S3), o enviar el mensaje a SQS antes de confirmar que el objeto S3 y el ítem DynamoDB existen: los mensajes SQS tienen un límite de 256 KB y el worker fallaría con `NoSuchKey` si lee antes de que termine la subida.

```bash
aws s3 cp entrega-001.jpg s3://adjuntos-tareas/t-001/factura.jpg
aws dynamodb update-item --table-name Tareas --key '{"id":{"S":"t-001"}}' \
  --update-expression "SET adjunto_key = :k" --expression-attribute-values '{":k":{"S":"t-001/factura.jpg"}}'
QUEUE_URL=$(aws sqs get-queue-url --queue-name procesar-adjunto --query QueueUrl --output text)
aws sqs send-message --queue-url "$QUEUE_URL" --message-body '{"tarea_id":"t-001","accion":"procesar_adjunto"}'
```

#### Ejercicio verificable 3
Verifica el estado completo del flujo asíncrono antes de que el worker lo consuma: inspecciona `adjunto_key` en DynamoDB (`get-item`), confirma la presencia del objeto en `s3://adjuntos-tareas/t-001/factura.jpg` con `aws s3 ls` y lee el mensaje de `procesar-adjunto` con `aws sqs receive-message --queue-url "$QUEUE_URL"`.

**Respuesta esperada:** `get-item` incluye `"adjunto_key":{"S":"t-001/factura.jpg"}`, `aws s3 ls s3://adjuntos-tareas/t-001/` lista `factura.jpg`, y `receive-message` entrega exactamente el JSON `{"tarea_id":"t-001","accion":"procesar_adjunto"}` junto a su `ReceiptHandle`.

</details>

### Tema 4: API Gateway e IAM de mínimo privilegio para el proyecto · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: definir las dos políticas IAM de mínimo privilegio exactas para el proyecto —una para la Lambda CRUD y otra para el worker de adjuntos— y demostrar con el simulador que sus responsabilidades no se cruzan. Prerrequisitos: Módulo 7, Temas 1-3 de este módulo.

**Problema real:** Reutilizar un mismo rol IAM "para todas las Lambdas del proyecto" rompe la segregación de funciones: si la API pública sufre una vulnerabilidad, el atacante no solo crea tareas sino que también lee archivos adjuntos confidenciales de S3 o drena mensajes de la cola interna de procesamiento.

**Modelo mental:** Cada función Lambda representa un microservicio con superficie de ataque distinta: el rol CRUD escribe/lee tareas, sube objetos nuevos (`s3:PutObject`) y envía tickets (`sqs:SendMessage`), mientras el rol worker solo descarga el adjunto (`s3:GetObject`), lee/borra de la cola y actualiza el resultado en DynamoDB.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    subgraph R1["Rol #quot;lambda-crud-tareas#quot;"]
        P1["dynamodb:PutItem/GetItem/UpdateItem/DeleteItem/Query"]
        P2["s3:PutObject"]
        P3["sqs:SendMessage"]
    end
    subgraph R2["Rol #quot;lambda-procesar-adjunto#quot;"]
        Q1["s3:GetObject"]
        Q2["dynamodb:UpdateItem"]
        Q3["sqs:ReceiveMessage/DeleteMessage"]
    end
```

1. **Permisos mínimos para `lambda-crud-tareas`:** Su rol IAM solo autoriza operaciones CRUD/Query en la tabla de tareas, `s3:PutObject` para subir adjuntos y `sqs:SendMessage` para encolar trabajos, sin permiso para borrar buckets ni consumir mensajes.
2. **Permisos separados para `lambda-procesar-adjunto`:** Este segundo rol únicamente puede leer adjuntos (`s3:GetObject`), actualizar el resultado en DynamoDB (`dynamodb:UpdateItem`) y consumir/borrar mensajes de la cola (`sqs:ReceiveMessage/DeleteMessage`).
3. **Reducción del radio de impacto:** Separar roles por función garantiza que, si una vulnerabilidad compromete la API pública, el atacante no obtiene capacidades exclusivas del worker interno (ni viceversa).

#### Conceptos clave
- **Segregación de roles por función:** Práctica de crear un rol IAM dedicado por cada Lambda en lugar de compartir un rol general entre todo el backend.
- **ARN de índice en DynamoDB:** Recurso adicional (`arn:aws:dynamodb:...:table/Tareas/index/*`) necesario cuando una política autoriza `dynamodb:Query` sobre un GSI.
- **Simulación cruzada:** Prueba con `simulate-custom-policy` donde se verifica explícitamente que las acciones exclusivas de un rol dan `implicitDeny` en el otro.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Autorizar `dynamodb:Query` únicamente sobre `arn:aws:dynamodb:...:table/Tareas` sin añadir `.../table/Tareas/index/*`: en AWS real, consultar el GSI `estado-fecha` falla con `AccessDeniedException` aunque `Query` esté permitido sobre la tabla base.

```bash
mkdir ejemplo && cd ejemplo && floci start
```

Crea el archivo `policy-crud.json`:

```json
{"Version":"2012-10-17","Statement":[
  {"Effect":"Allow","Action":["dynamodb:PutItem","dynamodb:GetItem","dynamodb:UpdateItem","dynamodb:DeleteItem","dynamodb:Query"],"Resource":"arn:aws:dynamodb:us-east-1:000000000000:table/Tareas"},
  {"Effect":"Allow","Action":"s3:PutObject","Resource":"arn:aws:s3:::adjuntos-tareas/*"},
  {"Effect":"Allow","Action":"sqs:SendMessage","Resource":"arn:aws:sqs:us-east-1:000000000000:procesar-adjunto"}
]}
```

```bash
aws iam simulate-custom-policy --policy-input-list file://policy-crud.json \
  --action-names sqs:ReceiveMessage --resource-arns arn:aws:sqs:us-east-1:000000000000:procesar-adjunto
```

#### Ejercicio verificable 4
Crea también `policy-worker.json` con los permisos exactos del rol `lambda-procesar-adjunto` (`s3:GetObject`, `dynamodb:UpdateItem`, `sqs:ReceiveMessage`, `sqs:DeleteMessage`) y simula `s3:PutObject` contra `policy-worker.json` y `s3:GetObject` contra `policy-crud.json`.

**Respuesta esperada:** Ambas simulaciones cruzadas devuelven `EvalDecision: implicitDeny`, comprobando que la Lambda CRUD no puede leer adjuntos ni consumir la cola y el worker no puede sobrescribir objetos nuevos ni borrar ítems.

</details>

### Tema 5: Documentación de la API y guía de despliegue · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: documentar los contratos de la API y automatizar un script de despliegue idempotente con comprobaciones previas y limpieza controlada. Prerrequisitos: Node.js y Docker; verifica `node --version`.

**Problema real:** Un proyecto que "solo corre en la máquina del autor" porque los recursos se crearon con comandos sueltos sin orden ni documentación falla en evaluaciones técnicas, onboarding de nuevos compañeros y pipelines de CI/CD. Automatizar el orden de creación y fallar rápido ante variables faltantes garantiza reproducibilidad.

**Modelo mental:** Un despliegue reproducible tiene tres fases explícitas: **pre-flight** (validar variables de entorno como `AWS_ENDPOINT_URL` y modo estricto `set -euo pipefail`), **aprovisionamiento ordenado** (crear dependencias y esperar estado `ACTIVE` con `wait`) y **verificación + contrato** (comprobar salud final y documentar cómo consumir y limpiar recursos).

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    T["Documentación esperada del proyecto"]
    T --> S1["1. Documentación de la API (por endpoint): método + ruta, propósito, request, response de éxito, códigos de error"]
    T --> S2["2. Guía de despliegue (paso a paso): orden de creación de recursos, comandos exactos, verificación final"]
```

1. **Contrato consumible de la API:** La primera mitad de la documentación detalla cada endpoint (método, ruta, propósito, ejemplo de request, respuesta exitosa y códigos de error) para que cualquier consumidor o frontend integre sin leer el código fuente.
2. **Guía de despliegue reproducible:** La segunda mitad fija el orden exacto de creación de recursos (tabla, bucket, cola, roles, funciones y API Gateway), los comandos concretos y una prueba de verificación final.
3. **Causa y efecto operativo:** Seguir el orden correcto evita fallos por dependencias inexistentes (como enlazar una Lambda a una cola que aún no existe) y permite reconstruir todo el entorno desde cero en minutos.

#### Conceptos clave
- **Modo estricto Bash (`set -euo pipefail`):** Conjunto de opciones que detiene el script ante cualquier error de comando (`-e`), variable indefinida (`-u`) o fallo en tuberías (`-o pipefail`).
- **Expansión con guardia (`:?`):** Sintaxis `${VAR:?mensaje}` que aborta inmediatamente el script con un mensaje claro si una variable crítica como `AWS_ENDPOINT_URL` no está definida.
- **Comando `wait` del CLI:** Subcomando bloqueante (`aws dynamodb wait table-exists`) que sondea el recurso hasta que alcanza estado operativo antes de continuar con el siguiente paso.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Ejecutar comandos dependientes justo después de `create-table` sin usar `aws dynamodb wait table-exists`, o ejecutar el script sin `eval "$(floci env)"`: en el primer caso, insertar ítems falla porque la tabla sigue en estado `CREATING`; en el segundo, los comandos intentan apuntar a AWS real sin credenciales.

```bash
mkdir -p ejemplo-documentado/scripts && cd ejemplo-documentado
```

Crea el archivo `scripts/desplegar.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
: "${AWS_ENDPOINT_URL:?define el endpoint con eval \"\$(floci env)\" antes de desplegar}"
echo "1/3 preparación: endpoint $AWS_ENDPOINT_URL"
aws dynamodb create-table --table-name Tareas \
  --attribute-definitions AttributeName=id,AttributeType=S \
  --key-schema AttributeName=id,KeyType=HASH --billing-mode PAY_PER_REQUEST > /dev/null
aws dynamodb wait table-exists --table-name Tareas
echo "2/3 creación: tabla Tareas"
echo "3/3 comprobación: $(aws dynamodb describe-table --table-name Tareas --query 'Table.TableStatus' --output text)"
```

Crea el archivo `README.md`:

```markdown
# Tareas RutaFlow
## Despliegue local
1. Preparación: `floci start` y `eval "$(floci env)"`.
2. Creación y comprobación: `bash scripts/desplegar.sh`.
3. Limpieza: `aws dynamodb delete-table --table-name Tareas`.
```

```bash
bash scripts/desplegar.sh
```

#### Ejercicio verificable 5
Ejecuta `scripts/desplegar.sh` primero en una subshell limpia sin `AWS_ENDPOINT_URL` (`env -u AWS_ENDPOINT_URL bash scripts/desplegar.sh`) para validar la guardia de pre-flight, y luego ejecútalo tras `eval "$(floci env)"` verificando la salida completa.

**Respuesta esperada:** Sin `AWS_ENDPOINT_URL`, el script aborta en la línea 3 con el mensaje `define el endpoint con eval "$(floci env)" antes de desplegar`; con el entorno cargado, imprime los tres pasos `1/3 preparación`, `2/3 creación: tabla Tareas` y `3/3 comprobación: ACTIVE`.

</details>

#### Especificación y criterios de verificación del proyecto integrador

1. **Requisitos funcionales:** crear pedido (`POST /pedidos`) validando esquema JSON, subir comprobante firmado a S3, publicar evento en SQS y procesar transición de estado en DynamoDB mediante Lambda disparada por el mapping SQS.
2. **Requisitos técnicos:** todo recurso reproducible mediante script o Compose sin secretos hardcodeados, manejo idempotente de mensajes duplicados (`ConditionExpression`) y DLQ configurada en SQS.
3. **Checklist de entregables y verificación por servicio:**
   - **Docker:** `docker compose up -d` levanta Floci saludable en `:4566`.
   - **S3:** bucket `rutaflow-comprobantes` creado con bloqueo público y política de ciclo de vida.
   - **SQS:** cola principal + `RedrivePolicy` hacia `rutaflow-dlq`.
   - **DynamoDB:** tabla `Pedidos` con PK `pedidoId` y GSI por `estado`.
   - **Lambda:** handler empaquetado sin `node_modules` redundantes, probado con `aws lambda invoke` y evento SQS.
   - **API Gateway:** endpoints `POST /pedidos` y `GET /pedidos/{id}` devolviendo `201`, `400` y `404`.
   - **IAM:** rol mínimo con `s3:PutObject`, `dynamodb:PutItem/GetItem` y `sqs:ReceiveMessage` únicamente sobre los ARN del proyecto (`No *` en producción).

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Arquitectura de la aplicación — frontend, backend y base de datos**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Proyecto final — Sistema de Gestión de Tareas** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Se otorga permiso `AdministratorAccess` (`*:*`) a una función o instancia cuando solo necesitaba leer un bucket concreto (violando mínimo privilegio).

#### Procedimiento recomendado antes de programar (Proyecto final — Sistema de Gestión de Tareas)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Proyecto final — Sistema de Gestión de Tareas** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Proyecto final — Sistema de Gestión de Tareas** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Proyecto final — Sistema de Gestión de Tareas** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Proyecto final — Sistema de Gestión de Tareas** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Proyecto final — Sistema de Gestión de Tareas** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Proyecto final — Sistema de Gestión de Tareas** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 33](/curso/cloud/33) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 35](/curso/cloud/35).
