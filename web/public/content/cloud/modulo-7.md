# Módulo 7: Azure y GCP con Floci

## Aprende construyendo

### Tema 1: floci-az — Blob Storage, Queue Storage, Table Storage, Cosmos DB, Functions · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### ► DE QUÉ TRATA
Al finalizar vas a portar la foto de prueba de entrega del bucket pruebas-entrega (Módulo 2, S3) a un contenedor Blob Storage, para comparar el mismo caso real en otro proveedor. Prerrequisitos: Módulo 2, floci-az corriendo (Módulo 0).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Código y verificación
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
printf 'foto de prueba de la entrega 001\n' > entrega-001.jpg
```

```bash
az storage container create --name pruebas-entrega --connection-string "$AZURE_STORAGE_CONNECTION_STRING"
az storage blob upload --container-name pruebas-entrega --file entrega-001.jpg --name envio-4471/entrega-001.jpg --connection-string "$AZURE_STORAGE_CONNECTION_STRING"
az storage blob download --container-name pruebas-entrega --name envio-4471/entrega-001.jpg --file descargada-azure.jpg --connection-string "$AZURE_STORAGE_CONNECTION_STRING"
diff entrega-001.jpg descargada-azure.jpg
```

</details>

### Tema 2: floci-gcp — Cloud Storage, Pub/Sub, Firestore, Cloud Functions · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### ► DE QUÉ TRATA
Al finalizar vas a modelar el mismo "confirmar entrega" de DeliveryCommands (Módulo 3, SQS) como un topic Pub/Sub real en GCP. Prerrequisitos: Módulo 3, floci-gcp corriendo (Módulo 0).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Código y verificación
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

</details>

### Tema 3: Comparativa AWS vs Azure vs GCP por categoría de servicio · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### ► DE QUÉ TRATA
Al finalizar vas a comprobar en vivo una diferencia real (no solo de nombre) entre SQS y Pub/Sub, usando el mismo comando de RutaFlow de los Temas 1-2. Prerrequisitos: Temas 1-2 de este módulo.

#### ► REGLA PRÁCTICA
No asumas que un servicio "equivalente" en otra nube se comporta igual: S3/Blob Storage/Cloud Storage son casi intercambiables, pero SQS es una cola simple mientras que Pub/Sub hace fan-out nativo a varios suscriptores — verifica siempre el comportamiento real, no solo el nombre de la categoría.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Código y verificación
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
