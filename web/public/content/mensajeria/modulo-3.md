# Módulo 3: Contratos de eventos, Schema Registry y Dead Letter Queues

> Evoluciona esquemas de eventos entre productores y consumidores desplegados de forma independiente sin romper deserializadores, y diseña rutas de reintentos acotados, *Dead Letter Queues* e inspección de *poison pills*.

## Aprende construyendo

### Tema 1: Evolución de esquemas con Schema Registry y reglas de compatibilidad · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- diferenciar compatibilidad `BACKWARD`, `FORWARD` y `FULL`;
- elegir qué cambios de esquema rompen consumidores antiguos (renombrar campos, cambiar tipos, añadir obligatorios sin `default`);
- usar un Schema Registry con Avro, Protobuf o JSON Schema para rechazar cambios incompatibles antes de publicar.

> **Problema real:** el equipo de Pagos renombra `monto` a `totalCents` y cambia `moneda` de texto a objeto; el servicio pasa todas sus pruebas locales, pero al desplegar en producción los 6 microservicios consumidores lanzan `SerializationException` y detienen la facturación completa.

> **Modelo mental:** en mensajería asíncrona los mensajes antiguos viven en el log mientras despliegas código nuevo. Un evento es un contrato público inmutable hacia el pasado: añadir un campo *opcional con valor por defecto* es seguro; renombrar o eliminar un campo obligatorio equivale a romper un puente mientras aún hay vehículos cruzando.

#### Cómo funciona

```mermaid
flowchart LR
  Prod["Productor v2"] -->|"Valida contra"| Reg["Schema Registry (BACKWARD/FULL)"]
  Reg -->|"Rechaza si rompe"| CI["Falla en CI / publish"]
  Reg -->|"ID=102 válido"| Topic["Tópico + prefijo Magic Byte + Schema ID"]
  Topic --> Cons["Consumidor v1 (lee con v2 compatible)"]
```

- `BACKWARD`: consumidores nuevos leen datos escritos por productores viejos (actualiza consumidores primero).
- `FORWARD`: consumidores viejos leen datos escritos por productores nuevos (actualiza productores primero).
- `FULL`: ambas direcciones a la vez (campos nuevos siempre opcionales con valor por defecto).

#### Glosario del tema
- **Compatibilidad `FULL`:** garantía bidireccional donde código antiguo lee mensajes nuevos y código nuevo lee mensajes históricos sin fallos de esquema.
- **Envelope / Metadata:** cabecera uniforme del evento (`eventId`, `eventVersion`, `occurredAt`, `traceId`) separada del `payload` específico de negocio.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Define un contrato de evento versionado con Avro válido para compatibilidad `FULL`:

```json
{
  "type": "record",
  "name": "FacturaEmitida",
  "namespace": "com.floci.facturacion.eventos",
  "fields": [
    { "name": "eventId", "type": "string" },
    { "name": "facturaId", "type": "string" },
    { "name": "totalCentavos", "type": "long" },
    { "name": "codigoPromocional", "type": ["null", "string"], "default": null }
  ]
}
```

> **Trampa común:** agregar un nuevo campo en Avro o JSON Schema sin `"default"` y marcarlo requerido esperando que funcione en `BACKWARD`. Cuando el consumidor nuevo lea mensajes históricos escritos con v1, no encontrará ese campo y fallará.

#### Ejercicio verificable 1
Para lograr compatibilidad `FULL` en Avro al añadir un campo nuevo a un esquema existente, ¿qué propiedad debe incluir obligatoriamente ese campo además de aceptar `null` si es opcional?

**Respuesta esperada:** default
</details>

### Tema 2: Clasificación de fallos, *Backoff* exponencial con *Jitter* y DLQ · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir errores transitorios (red, deadlock, HTTP 503) de errores permanentes (*poison pill*: JSON inválido, regla de dominio rota);
- configurar reintentos con *exponential backoff* + *jitter* mediante tópicos de retraso o políticas del broker;
- enrutar *poison pills* a una *Dead Letter Queue* preservando contexto original de fallo.

> **Problema real:** un único mensaje con fecha corrupta cae en bucle infinito de `nack(requeue=true)`; el consumidor lo reintenta 50 veces por segundo saturando CPU y bloqueando los 40 000 mensajes legítimos que esperan detrás en la misma partición.

> **Modelo mental:** reintentar de inmediato un error de parseo no va a repararlo jamás. En mensajería separas tres carriles: éxito normal (`ACK`), fallo temporal con espera creciente (`Retry Topic` 10s → 1m → 5m) y fallo permanente o límite excedido (`DLQ` para inspección humana y replay controlado).

#### Cómo funciona

```mermaid
flowchart LR
  Main["Cola Principal"] --> Cons["Consumidor"]
  Cons -->|"Fallo transitorio <= 3"| Retry["Retry Topic + Backoff + Jitter"]
  Retry --> Main
  Cons -->|"Poison pill o retries > 3"| DLQ["Dead Letter Queue (headers de error)"]
```

1. Al recibir un mensaje de la **Cola Principal**, el consumidor clasifica cualquier excepción en lugar de reencolar ciegamente en bucle infinito.
2. Si es un fallo transitorio (red, `HTTP 503`, *deadlock*) dentro del límite (`<= 3` intentos), deriva el mensaje al **Retry Topic** con *exponential backoff* + *jitter* aleatorio, dispersando la carga para evitar *thundering herd* al volver a la cola.
3. Si detecta un **poison pill** (payload corrupto) o supera los `3` reintentos, lo aparta en la **Dead Letter Queue (DLQ)** con cabeceras `x-dlq-*` de diagnóstico para inspección y *replay* sin bloquear la partición.

#### Glosario del tema
- **Poison pill:** mensaje malformado o semánticamente inválido que falla siempre que se intenta procesar; si se reencola indefinidamente congela el consumidor.
- **Jitter:** variación aleatoria sumada al intervalo de espera entre reintentos para evitar que miles de clientes golpeen a la vez el mismo servicio recuperándose (*thundering herd*).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Calcula espera con backoff exponencial acotado + full jitter y enruta a DLQ con trazabilidad completa en cabeceras:

```ts
export function calcularBackoffConJitterMs(intento: number, baseMs = 500, maxMs = 30_000): number {
  const exponencial = Math.min(maxMs, baseMs * 2 ** intento);
  return Math.floor(Math.random() * exponencial);
}

export function construirHeadersDlq(error: Error, intentos: number, topicoOrigen: string) {
  return {
    'x-dlq-origin-topic': topicoOrigen,
    'x-dlq-attempts': String(intentos),
    'x-dlq-error-name': error.name,
    'x-dlq-error-message': error.message.slice(0, 500),
    'x-dlq-failed-at': new Date().toISOString(),
  };
}
```

> **Trampa común:** enviar un mensaje a DLQ tirando únicamente el `payload` crudo sin cabeceras (`x-dlq-error-message`, tópico y partición de origen, número de intento). Semanas después nadie sabe por qué cayó allí ni si es seguro re-inyectarlo.

#### Ejercicio verificable 2
¿Por qué se añade *jitter* aleatorio al algoritmo de *exponential backoff* al reintentar mensajes masivos tras una caída de base de datos?

**Respuesta esperada:** Para evitar que todos los reintentos ocurran al mismo tiempo|evitar thundering herd
</details>

### Tema 3: Operación y reprocesamiento (*Replay*) seguro desde DLQ · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- inspeccionar mensajes estancados en una DLQ filtrando por tipo de error y rango temporal;
- evitar bucles infinitos o reprocesamientos duplicados al devolver mensajes desde la DLQ (*redrive*);
- decidir cuándo usar *Claim Check* para payloads pesados en lugar de saturar el broker.

> **Problema real:** tras corregir un bug en producción, alguien re-inyecta los 12 000 mensajes de la DLQ directo al tópico principal; 300 de ellos pertenecían a pedidos que ya se habían cancelado manualmente hace días, provocando envíos duplicados y reembolsos indebidos.

> **Modelo mental:** la DLQ no es un basurero ni un simple botón de "reintentar todo". Antes del *redrive*, filtras por error corregido, verificas que los consumidores sean idempotentes respecto al estado actual del agregado y aplicas límites de tasa (*rate limit*) para no tumbar el entorno en recuperación.

#### Cómo funciona

```mermaid
flowchart LR
  DLQ["Dead Letter Queue"] --> Inspect["1. Agrupar por x-dlq-error-name"]
  Inspect --> Fix["2. Desplegar fix + verificar idempotencia"]
  Fix --> Redrive["3. Replay selectivo con rate limit"]
```

Si los payloads superan unos pocos cientos de KB (ej. PDFs, facturas XML grandes), aplica el patrón **Claim Check**: sube el archivo a S3/Object Storage y envía por el broker únicamente la referencia (`s3://bucket/objeto`) + checksum SHA-256.

#### Glosario del tema
- **Redrive / Replay:** proceso controlado de tomar mensajes corregidos o recuperables de la DLQ y volver a publicarlos al flujo principal tras verificar idempotencia.
- **Patrón Claim Check:** técnica que almacena payloads pesados fuera del broker (S3/Blob) y transmite por la cola únicamente el identificador y hash para obtenerlos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Implementa un filtro seguro previo al replay desde DLQ que descarta mensajes expirados o ya procesados:

```ts
export interface EntradaDlq {
  eventId: string;
  occurredAt: string;
  errorName: string;
}

export function esAptoParaReplay(
  entrada: EntradaDlq,
  erroresCorregidos: Set<string>,
  antiguedadMaximaDias = 14,
): boolean {
  if (!erroresCorregidos.has(entrada.errorName)) return false;
  const edadMs = Date.now() - Date.parse(entrada.occurredAt);
  return edadMs <= antiguedadMaximaDias * 86_400_000;
}
```

> **Trampa común:** configurar el tamaño máximo de mensaje del broker a 50 MB para enviar archivos binarios adjuntos por Kafka o RabbitMQ. Eso destruye la caché de páginas del SO, dispara latencias de replicación y bloquea al resto de tópicos.

#### Ejercicio verificable 3
¿Cómo se llama el patrón mediante el cual se guarda un payload muy pesado en almacenamiento de objetos (como S3) y se envía solo una referencia ligera a través del broker?

**Respuesta esperada:** Claim Check
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Implementa en un módulo de pruebas:
- Dos versiones v1 y v2 de un contrato de evento verificando compatibilidad `FULL` (el consumidor v1 lee mensajes v2 sin lanzar excepción);
- Un enrutador de errores que reintente 3 veces con *exponential backoff + jitter* los errores de red y envíe de inmediato a DLQ con cabeceras de diagnóstico un payload inválido.
