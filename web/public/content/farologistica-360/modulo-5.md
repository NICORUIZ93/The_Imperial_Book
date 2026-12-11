# Módulo 5: Evidencias y procesamiento con S3, SQS y Floci

El API local almacena imágenes en Floci S3 y usa una outbox transaccional para publicarlas en SQS. La DLQ conserva mensajes que agotan los reintentos.

### Tema 1: Carga autorizada de evidencia en S3 · Integración · 45 min

#### Explicación

Floci se enlaza solo a `127.0.0.1:4566`. El bootstrap fuerza credenciales ficticias y crea el bucket `farologistica-evidencias`, la cola principal y su DLQ.

#### Ejemplos

```mermaid
flowchart LR
    Bootstrap --> Floci
    Floci --> Bucket[S3 local]
    Floci --> Queue[SQS local]
    Queue --> DLQ[Cola de fallos]
```

Desde `projects/farologistica-360`:

```bash
docker compose --profile cloud up -d floci
bash scripts/bootstrap-cloud-local.sh
```

```salida
Floci local verificado: http://localhost:4566
S3 bucket: farologistica-evidencias
SQS queue: farologistica-procesamiento-evidencias
SQS DLQ: farologistica-procesamiento-evidencias-dlq
```

#### Comprueba que funciona

El script imprime las URLs locales de S3/SQS. Si el emulador no responde, verifica `docker compose --profile cloud logs floci`.

### Tema 2: Mensajes mínimos en SQS · Integración · 35 min

#### Explicación

La API autoriza al propietario o al conductor asignado, valida firma y MIME JPEG/PNG y guarda la referencia del objeto en PostgreSQL. La foto no se incluye en el mensaje SQS.

#### Ejemplos

```mermaid
sequenceDiagram
    participant App as App móvil
    participant API as Pedidos API
    participant DB as PostgreSQL
    participant S3 as Floci S3
    App->>API: Evidencia + JWT + idempotency key
    API->>S3: Guarda imagen
    API->>DB: Guarda referencia y evento outbox
```

```bash
docker compose --profile app --profile cloud up -d --build
bash scripts/verify-cloud-local.sh
```

```salida
OK: evidencia aceptada por la API
OK: worker marcó evidencia PROCESADA
```

#### Comprueba que funciona

El script crea un pedido, asigna conductor, cambia a `EN_RUTA`, carga una imagen PNG y comprueba un `202 Accepted`.

### Tema 3: Worker idempotente, reintentos y cola de fallos · Integración · 45 min

#### Explicación

El worker toma el identificador de evidencia, verifica que el objeto S3 existe y marca la evidencia `PROCESADA`. La misma entrega puede repetirse sin duplicar el resultado.

#### Ejemplos

```mermaid
flowchart LR
    SQS --> Worker
    Worker -->|comprueba objeto| S3[(Floci S3)]
    Worker -->|éxito| Procesada[PROCESADA]
    Worker -->|reintentos agotados| DLQ[DLQ]
```

`verify-cloud-local.sh` vuelve a cargar la misma evidencia con la misma clave, espera al worker y consulta el objeto por su clave S3.

#### Comprueba que funciona

La salida debe incluir `reintento con la misma clave no duplicó la evidencia` y `worker marcó evidencia PROCESADA`. No se necesita ni se utiliza una cuenta AWS.
