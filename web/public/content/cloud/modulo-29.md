# Módulo 29: Azure y GCP con Floci

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Azure y GCP con Floci**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **floci-az — Blob Storage, Queue Storage, Table Storage, Cosmos DB, Functions**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Azure y GCP con Floci**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La arquitectura en la nube se apoya en el modelo de **responsabilidad compartida**, elasticidad bajo demanda, aislamiento de redes (VPC, subredes públicas/privadas) y control de identidad bajo el principio de **mínimo privilegio (IAM)**. Cada decisión técnica impacta directamente en disponibilidad, superficie de ataque y costo operativo. En este módulo aplicas exactamente ese principio al trabajar con **Azure y GCP con Floci**.

**Ficha conceptual (las 5 preguntas clave para Azure y GCP con Floci):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Azure y GCP con Floci** dentro de `cloud`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Azure y GCP con Floci** en proyectos de cloud. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `cloud`. |
| **Por qué se aplica aquí** | Porque dominar **Azure y GCP con Floci** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Azure y GCP con Floci**. |


### Tema 1: floci-az — Blob Storage, Queue Storage, Table Storage, Cosmos DB, Functions · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: portar la foto de prueba de entrega desde el bucket `pruebas-entrega` (Módulo 2, S3) hacia un contenedor de Azure Blob Storage usando `floci-az`, comparando ambos modelos de almacenamiento de objetos. Prerrequisitos: Módulo 2, `floci-az` corriendo (Módulo 0).

**Problema real:** Equipos que operan en entornos multi-cloud o migran workloads entre AWS y Azure suelen fallar al asumir que los conceptos de S3 se mapean 1:1 sin jerarquía de cuentas: en Azure, antes de crear contenedores o blobs, todo vive dentro de una Storage Account autenticada mediante Connection String o SAS/Entra ID.

**Modelo mental:** Mientras en AWS S3 el bucket es un espacio de nombres plano y global asociado a tu cuenta, en Azure Blob Storage la jerarquía es `Storage Account -> Container -> Blob`. `floci-az` emula localmente esa jerarquía en el puerto `4577` exponiendo `AZURE_STORAGE_CONNECTION_STRING` para que el CLI oficial `az` funcione sin tocar la nube real.

#### Conceptos clave
- **Storage Account:** Recurso raíz en Azure que agrupa servicios de almacenamiento (Blob, Queue, Table y File) y provee el endpoint y clave en la cadena de conexión.
- **Container (Azure Blob):** Unidad lógica equivalente a un bucket de S3 donde se organizan los blobs binarios o de texto.
- **Connection String:** Cadena estructurada (`AccountName`, `AccountKey`, `BlobEndpoint`) utilizada por `az storage` y los SDKs de Azure para autenticar peticiones contra el emulador o servicio real.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Ejecutar `az storage container create` sin haber evaluado `eval "$(floci az env)"` en la terminal actual; sin `AZURE_STORAGE_CONNECTION_STRING` apuntando al puerto `4577`, el CLI intenta autenticarse contra Azure real o falla pidiendo `--account-name` y sesión activa de `az login`.

```
AWS                    Azure (floci-az)
┌──────────────┐      ┌──────────────────┐
│ S3             │ ──▶  │ Blob Storage        │
│ SQS            │ ──▶  │ Queue Storage       │
│ DynamoDB       │ ──▶  │ Cosmos DB           │
│ Lambda         │ ──▶  │ Azure Functions     │
└──────────────┘      └──────────────────┘
```

```bash
mkdir ejemplo && cd ejemplo && floci az start
eval "$(floci az env)"   # exporta AZURE_STORAGE_CONNECTION_STRING (puerto 4577)
printf 'foto de prueba de la entrega 001
' > entrega-001.jpg
```

```bash
az storage container create --name pruebas-entrega --connection-string "$AZURE_STORAGE_CONNECTION_STRING"
az storage blob upload --container-name pruebas-entrega --file entrega-001.jpg --name envio-4471/entrega-001.jpg --connection-string "$AZURE_STORAGE_CONNECTION_STRING"
az storage blob download --container-name pruebas-entrega --name envio-4471/entrega-001.jpg --file descargada-azure.jpg --connection-string "$AZURE_STORAGE_CONNECTION_STRING"
diff entrega-001.jpg descargada-azure.jpg
```

#### Ejercicio verificable 1
Lista los blobs almacenados dentro del contenedor `pruebas-entrega` usando `az storage blob list --container-name pruebas-entrega --connection-string "$AZURE_STORAGE_CONNECTION_STRING" --output table` y verifica la integridad entre `entrega-001.jpg` y `descargada-azure.jpg`.

**Respuesta esperada:** `az storage blob list` muestra el objeto `envio-4471/entrega-001.jpg` con su tamaño en bytes, y `diff entrega-001.jpg descargada-azure.jpg` termina con código de salida `0` (sin diferencias).

</details>

### Tema 2: floci-gcp — Cloud Storage, Pub/Sub, Firestore, Cloud Functions · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: modelar el mismo comando "confirmar entrega" de `DeliveryCommands` (Módulo 3, SQS) como un topic y suscripción de Google Cloud Pub/Sub usando `floci-gcp`. Prerrequisitos: Módulo 3, `floci-gcp` corriendo (Módulo 0).

**Problema real:** Al migrar mensajería de AWS SQS hacia GCP Pub/Sub, muchos desarrolladores publican mensajes en el topic esperando que queden guardados para leerlos luego y descubren que se perdieron: en Pub/Sub, si un mensaje se publica antes de crear la suscripción, no se almacena para futuros suscriptores.

**Modelo mental:** A diferencia de SQS (donde produces y consumes directamente sobre una cola), Pub/Sub separa el canal de entrada (**Topic**, donde publican los productores) de los buzones de salida (**Subscriptions**, donde cada consumidor lee una copia independiente del flujo). Solo los mensajes publicados *después* de existir la suscripción se encolan en ella.

#### Conceptos clave
- **Pub/Sub Topic:** Recurso nombrado donde los publicadores envían mensajes sin conocer cuántos ni qué consumidores los leerán.
- **Subscription:** Entidad vinculada a un Topic que retiene y entrega copias de los mensajes publicados a un consumidor específico (modelo Pull o Push).
- **Ack (`--auto-ack`):** Confirmación al broker de que el suscriptor procesó el mensaje correctamente para que no sea reentregado tras vencer el `ackDeadline`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Publicar el mensaje con `gcloud pubsub topics publish` antes de ejecutar `gcloud pubsub subscriptions create`, u olvidar `export PUBSUB_EMULATOR_HOST=localhost:4588`: en el primer caso el mensaje se descarta porque no había suscriptores registrados; en el segundo, `gcloud` intenta conectarse a los servidores reales de Google Cloud y falla por falta de credenciales o proyecto.

```
AWS                    GCP (floci-gcp)
┌──────────────┐      ┌──────────────────┐
│ S3             │ ──▶  │ Cloud Storage       │
│ SQS            │ ~~▶  │ Pub/Sub (más parecido│
│                │      │  a un patrón fan-out) │
│ DynamoDB       │ ──▶  │ Firestore           │
│ Lambda         │ ──▶  │ Cloud Functions     │
└──────────────┘      └──────────────────┘
```

```bash
mkdir ejemplo && cd ejemplo && floci gcp start
export PUBSUB_EMULATOR_HOST=localhost:4588   # Pub/Sub de floci-gcp
```

```bash
gcloud pubsub topics create delivery-commands --project floci-local
gcloud pubsub subscriptions create delivery-commands-sub --topic delivery-commands --project floci-local
gcloud pubsub topics publish delivery-commands --message '{"shipmentId":"env-4471","recipientPin":"837201"}' --project floci-local
gcloud pubsub subscriptions pull delivery-commands-sub --auto-ack --project floci-local
```

#### Ejercicio verificable 2
Crea una segunda suscripción `delivery-commands-audit` sobre el mismo topic `delivery-commands`, publica un nuevo mensaje `{"shipmentId":"env-4472","recipientPin":"119900"}` y ejecuta `pull` en ambas suscripciones (`delivery-commands-sub` y `delivery-commands-audit`).

**Respuesta esperada:** Ambas suscripciones devuelven el mensaje `{"shipmentId":"env-4472","recipientPin":"119900"}` de manera independiente, demostrando la entrega fan-out nativa de Pub/Sub frente al consumo competidor de una cola SQS única.

</details>

### Tema 3: Comparativa AWS vs Azure vs GCP por categoría de servicio · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: comprobar en vivo una diferencia arquitectónica real —no solo de nombres— entre SQS y GCP Pub/Sub usando los mismos flujos de RutaFlow construidos en los Temas 1 y 2. Prerrequisitos: Temas 1-2 de este módulo.

**Problema real:** Las tablas de "equivalencias multi-cloud" suelen inducir errores costosos de diseño: sustituir SQS por Pub/Sub pensando que ambos garantizan cola punto-a-punto o asumir que DynamoDB y Firestore comparten el mismo modelo de particionamiento provoca mensajes duplicados o consultas imposibles al portar un sistema.

**Modelo mental:** La equivalencia entre proveedores es alta en almacenamiento de objetos (S3 / Blob / Cloud Storage) y funciones serverless, pero diverge en mensajería y bases NoSQL: Pub/Sub combina publicación/suscripción con ordenamiento opcional por `ordering-key`, mientras SQS es una cola pura donde un solo consumidor retira cada mensaje (a menos que se combine con SNS).

#### Conceptos clave
- **Fan-out nativo:** Capacidad de un servicio de mensajería para replicar cada mensaje entrante hacia múltiples suscripciones independientes sin componente intermedio adicional.
- **Ordering key:** Clave en GCP Pub/Sub (`--ordering-key`) que garantiza entrega en orden para mensajes que comparten el mismo identificador (como un `shipmentId`).
- **Modelo multi-modelo vs clave-valor:** Diferencia entre bases NoSQL como Cosmos DB (múltiples APIs/modelos), DynamoDB (clave de partición/orden explícita) y Firestore (colecciones y documentos jerárquicos).

#### REGLA PRÁCTICA
No asumas que un servicio "equivalente" en otra nube se comporta igual: S3/Blob Storage/Cloud Storage son casi intercambiables, pero SQS es una cola simple mientras que Pub/Sub hace fan-out nativo a varios suscriptores — verifica siempre el comportamiento real, no solo el nombre de la categoría.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Usar `--ordering-key` al publicar en una suscripción creada sin ordenamiento habilitado (`--enable-message-ordering`), o asumir que `ordering-key` ordena globalmente todo el topic: el orden se garantiza únicamente por clave y requiere que la suscripción esté configurada explícitamente para respetarlo.

```
Categoría          AWS              Azure               GCP
────────────────────────────────────────────────────────────────
Almacenamiento      S3               Blob Storage         Cloud Storage
                     (equivalencia funcional muy directa entre los tres)

Mensajería           SQS              Queue Storage        Pub/Sub
                     (cola simple)    (más básico)          (fan-out nativo,
                                                              distinto de SQS)

Base de datos        DynamoDB         Cosmos DB            Firestore
NoSQL                (esquema de      (multi-modelo,       (sin esquema de
                      clave explícito) más flexible)        clave, más simple)

Serverless           Lambda           Azure Functions      Cloud Functions
                     (muy similares entre los tres en propuesta de valor central)
```

```bash
mkdir ejemplo && cd ejemplo && floci gcp start
export PUBSUB_EMULATOR_HOST=localhost:4588
```

```bash
gcloud pubsub topics publish delivery-commands --message '{"shipmentId":"env-5002","sequence":1}' --ordering-key env-5002 --project floci-local
```

#### Ejercicio verificable 3
Publica dos mensajes consecutivos con `--ordering-key env-5002` (`sequence:1` y `sequence:2`) en `delivery-commands`, y haz `pull` sobre `delivery-commands-sub` para verificar cómo llegan los mensajes y si contienen el atributo `ORDERING_KEY`.

**Respuesta esperada:** `gcloud pubsub subscriptions pull delivery-commands-sub --auto-ack --project floci-local --limit=2` muestra ambos mensajes preservando el valor `env-5002` en la columna `ORDERING_KEY` y los payloads con `sequence:1` y `sequence:2`.

</details>

#### Laboratorio 8.1 — Azure: Blob Storage y Queue Storage (equivalente a S3 + SQS)

Prueba localmente con **Azurite** en Docker los comandos homólogos en Azure CLI (`az`):

```bash
docker run -d --name azurite-local -p 10000:10000 -p 10001:10001 mcr.microsoft.com/azure-storage/azurite
export AZURE_STORAGE_CONNECTION_STRING="DefaultEndpointsProtocol=http;AccountName=devstoreaccount1;AccountKey=Eby8vdM02xNOcqFlqUwJPLlmEtlCDXJ1OUzFT50uSRZ6IFsuFq2UVErCz4I6tq/K1SZFPTOtr/KBHBeksoGMGw==;BlobEndpoint=http://127.0.0.1:10000/devstoreaccount1;QueueEndpoint=http://127.0.0.1:10001/devstoreaccount1;"
az storage container create --name evidencias
az storage queue create --name entregas-pendientes
```

#### Laboratorio 8.2 — GCP: Cloud Storage y Pub/Sub (equivalente a S3 + SNS/SQS)

Comprueba el flujo publicar/suscribir con el emulador oficial de Pub/Sub en Docker:

```bash
gcloud config configurations list
gcloud pubsub topics create entregas-creadas
gcloud pubsub subscriptions create sub-notificaciones --topic=entregas-creadas
gcloud pubsub topics publish entregas-creadas --message='{"envioId":"RF-801"}'
gcloud pubsub subscriptions pull sub-notificaciones --auto-ack
```

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **floci-az — Blob Storage, Queue Storage, Table Storage, Cosmos DB, Functions**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Azure y GCP con Floci** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
No se configuran presupuestos ni alertas de facturación, y un bucle o recurso olvidado multiplica la factura mensual.

#### Procedimiento recomendado antes de programar (Azure y GCP con Floci)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Azure y GCP con Floci** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Azure y GCP con Floci** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Azure y GCP con Floci** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Azure y GCP con Floci** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Azure y GCP con Floci** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Azure y GCP con Floci** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 28](/curso/cloud/28) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 30](/curso/cloud/30).
