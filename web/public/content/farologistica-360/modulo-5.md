# Módulo 5: Evidencias y procesamiento con S3, SQS y Floci

Los archivos se almacenan fuera de PostgreSQL y el procesamiento ocurre en segundo plano. Floci permite probar
el flujo AWS-compatible en local sin crear recursos ni incurrir en costos.

### Tema 1: Carga autorizada de evidencia en S3 · Integración · 45 min

#### Explicación

La API verifica que la persona pueda adjuntar evidencia al pedido y genera una autorización limitada para la carga.
La base de datos conserva la clave del objeto; la foto no se envía en el cuerpo de un mensaje SQS.

#### Ejemplos

```mermaid
sequenceDiagram
    participant App as Cliente móvil
    participant API as Pedidos API
    participant S3 as S3 en Floci
    participant DB as PostgreSQL
    App->>API: solicita carga para pedido propio
    API->>API: valida acceso y tipo permitido
    API-->>App: autorización temporal y clave
    App->>S3: carga evidencia
    S3-->>App: carga confirmada
    App->>API: confirma clave del objeto
    API->>DB: guarda referencia asociada al pedido
```

#### Comprueba que funciona

Sube un archivo de prueba usando el endpoint local y confirma que la base guarda solo su clave. Comprueba que
otro usuario no puede obtener autorización para el mismo pedido.

### Tema 2: Mensajes mínimos en SQS · Integración · 35 min

#### Explicación

La cola desacopla la respuesta al conductor del trabajo posterior. Un mensaje contiene los identificadores
necesarios para encontrar el pedido y el objeto; no transporta fotos, tokens ni datos personales innecesarios.

#### Ejemplos

```mermaid
sequenceDiagram
    participant API as Pedidos API
    participant DB as PostgreSQL
    participant SQS as Cola local en Floci
    participant Worker
    API->>DB: confirma pedido y clave del objeto
    API->>SQS: publica identificadores mínimos
    SQS-->>Worker: entrega mensaje
    Worker->>DB: consulta datos autorizados del pedido
```

#### Comprueba que funciona

Inspecciona un mensaje de prueba y confirma que solo contiene identificadores requeridos. Detén el worker y
verifica que la API puede confirmar la entrega sin esperar el procesamiento asíncrono.

### Tema 3: Worker idempotente, reintentos y cola de fallos · Integración · 45 min

#### Explicación

SQS puede entregar un mensaje más de una vez. El worker debe reconocer una operación procesada y no duplicar
notificaciones o cambios. Los fallos persistentes se aíslan en una cola de mensajes fallidos para diagnóstico.

#### Ejemplos

```mermaid
stateDiagram-v2
    [*] --> Pendiente
    Pendiente --> Procesando: worker recibe
    Procesando --> Completado: operación idempotente
    Procesando --> Reintento: fallo transitorio
    Reintento --> Procesando: vuelve a entregar
    Reintento --> DLQ: límite alcanzado
    DLQ --> Revisado: operador investiga
```

#### Comprueba que funciona

Entrega dos veces el mismo identificador y verifica un solo resultado de negocio. Fuerza un fallo de prueba,
observa los reintentos y confirma que el mensaje termina en la cola DLQ al agotar el límite.
