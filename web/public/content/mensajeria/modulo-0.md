# Módulo 0: Eventos de dominio y consistencia eventual

> **Requisitos de este curso:** [Arquitectura y diseño de sistemas](/curso/arquitectura). Lo que esos cursos enseñan aquí se usa sin volver a explicarlo; si algo no te suena, vuelve a su capítulo antes de seguir.

## Aprende construyendo

Un evento no es una notificación decorativa ni un log con nombre bonito: es un **hecho ocurrido** que otro componente puede usar para decidir sin volver a preguntar. En este módulo vas a separar eventos de dominio de eventos de integración, persistir un hecho y su mensaje en la misma transacción con el patrón **outbox**, consumir mensajes duplicados sin repetir efectos y coordinar un proceso largo con **compensaciones** en lugar de una transacción distribuida.

El laboratorio usa Floci para SQS y DynamoDB local. Puedes completar los temas 1 y 4 sin Docker; los temas 2 y 3 incluyen una parte pura que se prueba con `node --test` y una integración opcional contra `http://localhost:4566`. **Conocimiento previo:** Módulo 19 (agregados y eventos de dominio), Node.js, JSON y Docker. Si trabajas en Java, el Módulo 15 de Spring Boot muestra la misma saga con transacciones y compensación; aquí el foco está en el contrato y en la evidencia reproducible.


### Tema 1: Eventos de dominio e integración: hechos, no comandos · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Definir un evento de integración con identidad estable, versión de esquema y carga mínima orientada a hechos.
- Validar el contrato de un evento en la frontera del consumidor antes de procesarlo.
- Distinguir un evento de dominio/integración (hecho pasado inmutable) de un comando (intención que puede fallar) mediante pruebas automatizadas con `node --test`.

> **Problema real:** Un servicio de entregas publicaba su objeto interno completo de base de datos bajo el nombre `ConfirmarEntrega`. Cuando el equipo renombró una columna interna y añadió campos de auditoría, el servicio de facturación empezó a emitir facturas duplicadas y falló al intentar interpretar un comando como si fuera un hecho confirmado.

> **Modelo mental:** Un comando es una petición en imperativo dirigida a un único responsable que puede ser rechazada (`ConfirmarEntrega`); un evento es un hecho en pasado que ya ocurrió (`EntregaConfirmada`) y se difunde a cualquier consumidor interesado bajo un contrato público versionado e inmutable.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  D["Dominio<br/>EntregaConfirmada"] --> I["Evento de integración<br/>contrato público v1"]
  I --> F["Facturación"]
  I --> N["Notificaciones"]
  I --> A["Analítica"]
  C["Comando ConfirmarEntrega"] -.-> D
  C -. "puede rechazarse" .-> X["Error de negocio"]
```

El comando imperativo `ConfirmarEntrega` entra con una intención dirigida al servicio dueño del dominio y todavía puede rechazarse con un error de negocio si incumple una invariante. Solo cuando la operación queda confirmada nace el hecho inmutable `EntregaConfirmada`, que se traduce a un **evento de integración** con contrato público versionado (`schemaVersion: 1`, `eventId` estable y carga mínima). Ese contrato se difunde en abanico hacia Facturación, Notificaciones y Analítica sin acoplarlos al esquema interno de la base de datos ni exponerlos a comandos fallidos.

#### Glosario del tema

- **Evento de dominio:** Registro inmutable en tiempo pasado de algo que ya ocurrió dentro de un contexto acotado (por ejemplo, `EntregaConfirmada`).
- **Evento de integración:** Contrato público y versionado derivado de un evento de dominio que expone únicamente los datos mínimos necesarios para otros servicios.
- **Identidad del evento (`eventId`):** Clave determinista o única que identifica de forma inequívoca una ocurrencia del hecho y permite deduplicar entregas repetidas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p arquitectura-moderna/modulo-20/tema-1-eventos/{src,test}
cd arquitectura-moderna/modulo-20/tema-1-eventos
npm init -y
```

```javascript
// Contrato público v1: solo hechos y campos que otros contextos necesitan.
const VERSION = 1;

function crearEntregaConfirmada({ envioId, clienteId, pesoKg, ocurridoEn, correlationId }) {
  if (!envioId || !clienteId) throw new Error('Faltan identificadores del hecho');
  if (typeof pesoKg !== 'number' || pesoKg <= 0) throw new Error('pesoKg debe ser positivo');

  return {
    eventId: `${envioId}:EntregaConfirmada:${ocurridoEn}`,
    eventType: 'EntregaConfirmada',
    schemaVersion: VERSION,
    occurredAt: ocurridoEn,
    correlationId: correlationId ?? null,
    payload: { envioId, clienteId, pesoKg },
  };
}

function validarEvento(evento) {
  // El consumidor rechaza lo que no entiende; no adivina.
  if (evento.eventType !== 'EntregaConfirmada') throw new Error('Tipo de evento inesperado');
  if (evento.schemaVersion !== VERSION) throw new Error(`Versión no soportada: ${evento.schemaVersion}`);
  if (!evento.eventId || !evento.occurredAt) throw new Error('Evento sin identidad o fecha');
  if (evento.payload?.pesoKg <= 0) throw new Error('Payload inválido');
  return true;
}

module.exports = { crearEntregaConfirmada, validarEvento, VERSION };
```

```javascript
const test = require('node:test');
const assert = require('node:assert/strict');
const { crearEntregaConfirmada, validarEvento } = require('../src/evento-entrega');

test('el hecho publicado se puede validar y tiene identidad estable', () => {
  const evento = crearEntregaConfirmada({
    envioId: 'RF-10',
    clienteId: 'C-4',
    pesoKg: 8.5,
    ocurridoEn: '2026-10-31T09:00:00Z',
    correlationId: 'req-77',
  });

  assert.equal(validarEvento(evento), true);
  assert.equal(evento.eventType, 'EntregaConfirmada');
  assert.equal(evento.eventId, 'RF-10:EntregaConfirmada:2026-10-31T09:00:00Z');
});

test('un comando no pasa la validación de evento', () => {
  const comando = { eventType: 'ConfirmarEntrega', schemaVersion: 1, eventId: 'x', occurredAt: 'x' };
  assert.throws(() => validarEvento(comando), /Tipo de evento inesperado/);
});
```

```bash
node --test
```

> **Trampa común:** Reutilizar el modelo de base de datos interno directamente como `payload` del evento o usar `eventType` en imperativo (`ConfirmarEntrega`). Acopla a todos los consumidores al esquema privado del productor y genera ambigüedad sobre si el hecho ya se confirmó.

#### Ejercicio verificable 1
Si un consumidor recibe un mensaje con `eventType: 'EntregaConfirmada'`, `schemaVersion: 2` y `payload: { envioId: 'RF-10', clienteId: 'C-4', pesoKg: 8.5 }`, ¿qué resultado produce `validarEvento(evento)` y por qué es preferible ese comportamiento frente a ignorar la versión?

**Respuesta esperada:** Lanza `Error: Versión no soportada: 2`. Fallar explícitamente evita interpretar mal campos nuevos o renombrados de un contrato posterior y permite redirigir el mensaje a una cola de revisión o actualizar el consumidor de forma controlada.

</details>

### Tema 2: Outbox transaccional: guardar el hecho y el mensaje juntos · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Persistir el cambio de estado de un agregado y su evento pendiente dentro de una misma transacción atómica en DynamoDB (`TransactWriteCommand`).
- Implementar un proceso *relay* que lee los registros pendientes del outbox, los publica en SQS y actualiza su estado de forma segura.
- Demostrar que una caída entre el commit de la base de datos y la publicación en la cola no pierde el evento.

> **Problema real:** Un microservicio guardaba la entrega como `entregado` en la base de datos y en la línea siguiente llamaba a `sqs.send()`. Durante un pico de red la llamada a SQS devolvió timeout después de hacer commit en BD: el envío figuraba entregado para el cliente, pero nunca se disparó el cobro ni la factura.

> **Modelo mental:** La base de datos y el broker de mensajes son dos sistemas distintos sin transacción distribuida barata. El patrón *outbox* convierte la publicación en una escritura local en la misma transacción que el agregado; luego un *relay* independiente reintenta la entrega al broker hasta lograrla.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  A["Agregado: entrega"] --> T["Transacción local"]
  O["Outbox pendiente"] --> T
  T --> D[("DynamoDB")]
  R["Relay"] --> D
  R --> Q["SQS"]
  Q --> C["Consumidor idempotente"]
  C --> E["Efecto externo"]
```

1. En vez de hacer una escritura dual propensa a fallos de red, la transacción local (`TransactWriteCommand`) persiste en **DynamoDB** el cambio del agregado `entrega` y el registro `pendiente` en `outbox` de manera atómica: o se guardan ambos o ninguno.
2. Un proceso **Relay** independiente lee los ítems pendientes del outbox, los publica en **SQS** y los marca como publicados; si SQS falla, el registro sigue pendiente para reintentarse sin perder el hecho.
3. Como el relay puede reenviar en caso de caída tras publicar, el consumidor recibe desde SQS con lógica **idempotente** antes de disparar el efecto externo.

#### Glosario del tema

- **Patrón Outbox transaccional:** Técnica que guarda el cambio del agregado y el evento por publicar en la misma transacción local para garantizar atomicidad sin dos fases distribuidas.
- **Relay (publicador):** Proceso en segundo plano que consulta los eventos pendientes en la tabla outbox, los envía al broker (SQS) y los marca como publicados.
- **Escritura dual (dual write):** Antipatrón de actualizar la base de datos y publicar en un broker en dos operaciones independientes, expuesto a pérdidas silenciosas de mensajes si falla la segunda.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p arquitectura-moderna/modulo-20/tema-2-outbox/{src,scripts,test}
cd arquitectura-moderna/modulo-20/tema-2-outbox
npm init -y
npm pkg set type=module
npm install @aws-sdk/client-dynamodb @aws-sdk/lib-dynamodb @aws-sdk/client-sqs
```

```anatomy
outbox-transaccional
```

```javascript
// Una sola transacción escribe el agregado y el mensaje pendiente.
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, TransactWriteCommand } from '@aws-sdk/lib-dynamodb';

const cliente = DynamoDBDocumentClient.from(new DynamoDBClient({
  region: 'us-east-1',
  endpoint: 'http://localhost:4566',
  credentials: { accessKeyId: 'test', secretAccessKey: 'test' },
}));

export async function confirmarConOutbox({ envioId, ocurridoEn, evento }) {
  await cliente.send(new TransactWriteCommand({
    TransactItems: [
      {
        Put: {
          TableName: 'rutaflow_envios',
          Item: { pk: `ENVIO#${envioId}`, estado: 'entregado', ocurridoEn },
          ConditionExpression: 'attribute_exists(pk)',
        },
      },
      {
        Put: {
          TableName: 'rutaflow_outbox',
          Item: {
            pk: `OUTBOX#${evento.eventId}`,
            eventId: evento.eventId,
            payload: evento,
            estado: 'pendiente',
            intentos: 0,
          },
          ConditionExpression: 'attribute_not_exists(pk)',
        },
      },
    ],
  }));
}
```

```javascript
// Registra la confirmación de RF-1 y su evento en una sola transacción.
import { randomUUID } from 'node:crypto';
import { confirmarConOutbox } from '../src/outbox.js';

const ocurridoEn = new Date().toISOString();
const evento = { eventId: randomUUID(), tipo: 'EntregaConfirmada', envioId: 'RF-1', ocurridoEn };

await confirmarConOutbox({ envioId: 'RF-1', ocurridoEn, evento });
console.log(`registrado ${evento.eventId} como pendiente`);
```

```javascript
// El relay publica después del commit; si falla, el mensaje sigue pendiente.
import { pathToFileURL } from 'node:url';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, ScanCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { SQSClient, SendMessageCommand } from '@aws-sdk/client-sqs';

export async function relay({ documentos, sqs, queueUrl }) {
  let publicados = 0;
  let desde; // clave donde continúa el Scan en la página siguiente
  do {
    const pagina = await documentos.send(new ScanCommand({
      TableName: 'rutaflow_outbox',
      FilterExpression: 'estado = :pendiente',
      ExpressionAttributeValues: { ':pendiente': 'pendiente' },
      ConsistentRead: true,
      ExclusiveStartKey: desde,
    }));

    for (const item of pagina.Items ?? []) {
      await sqs.send(new SendMessageCommand({
        QueueUrl: queueUrl,
        MessageBody: JSON.stringify(item.payload),
      }));

      await documentos.send(new UpdateCommand({
        TableName: 'rutaflow_outbox',
        Key: { pk: item.pk },
        UpdateExpression: 'SET estado = :publicado, intentos = intentos + :uno',
        ExpressionAttributeValues: { ':publicado': 'publicado', ':uno': 1 },
      }));
      publicados += 1;
    }
    desde = pagina.LastEvaluatedKey;
  } while (desde);
  return publicados;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const queueUrl = process.env.SQS_QUEUE_URL;
  if (!queueUrl) throw new Error('Define SQS_QUEUE_URL antes de ejecutar el relay');
  const conexion = {
    region: 'us-east-1',
    endpoint: 'http://localhost:4566',
    credentials: { accessKeyId: 'test', secretAccessKey: 'test' },
  };
  const documentos = DynamoDBDocumentClient.from(new DynamoDBClient(conexion));
  const sqs = new SQSClient(conexion);
  console.log(`publicados: ${await relay({ documentos, sqs, queueUrl })}`);
}
```

> **Trampa común:** Marcar el registro del outbox como `publicado` antes de confirmar la respuesta de `sqs.send()`, o suponer que el *relay* nunca publicará el mismo evento dos veces si falla justo entre `sqs.send()` y `UpdateCommand`. El outbox garantiza entrega *al menos una vez*, no *exactamente una vez*.

#### Ejercicio verificable 2
En la función `relay`, ¿qué ocurre si el proceso se cae inmediatamente después de `sqs.send(...)` y antes de ejecutar `UpdateCommand` para cambiar `estado` a `'publicado'`? ¿Cómo debe estar diseñado el consumidor para tolerarlo?

**Respuesta esperada:** El ítem permanece con `estado = 'pendiente'` en `rutaflow_outbox`, por lo que la siguiente ejecución del relay volverá a enviarlo a SQS. El consumidor debe ser idempotente usando `eventId` para no aplicar el efecto dos veces.

</details>

### Tema 3: Idempotencia y orden: consumidores que sobreviven a reintentos · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Diseñar un consumidor idempotente que reserva el `eventId` antes de ejecutar un efecto externo y descarta entregas duplicadas sin repetir acciones.
- Distinguir en código y pruebas entre un mensaje duplicado (que se confirma sin reejecutar) y un fallo transitorio del efecto (que libera la reserva para permitir reintento).
- Comprender el papel de una escritura condicional (`attribute_not_exists`) como mecanismo de exclusión atómica en un inbox compartido.

> **Problema real:** Al aumentar la latencia de la pasarela de pagos, el tiempo de procesamiento superó el *visibility timeout* de SQS. La cola volvió a entregar el mismo evento `EntregaConfirmada` a otra réplica del consumidor y se generaron dos cobros idénticos al cliente por el mismo envío.

> **Modelo mental:** En mensajería distribuida, los duplicados y el desorden son normales, no excepciones. La idempotencia funciona como un registro de cheques cobrados (inbox): antes de pagar se anota el identificador de forma atómica; si ya figuraba, se responde éxito sin volver a pagar, y si el pago falla antes de completarse, se revierte la anotación para reintentar.

#### CÓMO FUNCIONA
```mermaid
sequenceDiagram
  participant Q as SQS
  participant C as Consumidor
  participant I as Inbox
  participant E as Efecto
  Q->>C: EntregaConfirmada (eventId)
  C->>I: Put condicional attribute_not_exists
  alt reserva exitosa
    C->>E: ejecutar efecto
    C->>I: completar
  else ya existe
    C-->>Q: ack sin repetir
  end
```

Ante una entrega *at-least-once* de `EntregaConfirmada` desde **SQS**, el consumidor extrae el `eventId` e intenta reservarlo en la tabla **Inbox** con un `Put` condicional `attribute_not_exists`, evitando carreras entre réplicas concurrentes. Si la reserva tiene éxito, ejecuta el efecto externo y marca la clave como completada (o la libera en el `catch` si hubo un fallo transitorio para habilitar el reintento). Si el `eventId` ya existía en el Inbox, devuelve `ack` a la cola sin reejecutar el efecto, impidiendo cobros o acciones duplicadas por *visibility timeout*.

#### Glosario del tema

- **Idempotencia:** Propiedad por la cual procesar el mismo mensaje una o varias veces produce exactamente el mismo estado final y el mismo efecto externo que procesarlo una sola vez.
- **Inbox (tabla de deduplicación):** Almacén donde el consumidor registra atómicamente cada `eventId` recibido antes de ejecutar el efecto secundario.
- **Entrega al menos una vez (*at-least-once*):** Garantía estándar de colas como SQS que asegura no perder mensajes a cambio de poder entregar copias repetidas ante timeouts o reintentos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p arquitectura-moderna/modulo-20/tema-3-idempotencia/{src,test}
cd arquitectura-moderna/modulo-20/tema-3-idempotencia
npm init -y
npm pkg set type=module
```

```javascript
// El consumidor reserva la clave antes de ejecutar el efecto.
export async function procesar(mensaje, { almacen, efecto }) {
  const clave = mensaje.eventId;
  if (!clave) throw new Error('Mensaje sin eventId');

  const reservado = await almacen.reservar(clave);
  if (!reservado) {
    return { estado: 'duplicado', eventId: clave };
  }

  try {
    await efecto(mensaje);
    await almacen.completar(clave);
    return { estado: 'procesado', eventId: clave };
  } catch (error) {
    await almacen.liberar(clave);
    throw error;
  }
}
```

```javascript
// Almacén de prueba: la reserva es atómica para el caso de un solo proceso.
export function crearAlmacen() {
  const claves = new Map();
  return {
    async reservar(clave) {
      if (claves.has(clave)) return false;
      claves.set(clave, 'reservado');
      return true;
    },
    async completar(clave) {
      claves.set(clave, 'completado');
    },
    async liberar(clave) {
      claves.delete(clave);
    },
    estado(clave) {
      return claves.get(clave);
    },
  };
}
```

```javascript
import test from 'node:test';
import assert from 'node:assert/strict';
import { procesar } from '../src/consumidor.js';
import { crearAlmacen } from '../src/almacen.js';

test('el mismo eventId no ejecuta el efecto dos veces', async () => {
  const almacen = crearAlmacen();
  let cobros = 0;
  const efecto = async () => { cobros += 1; };
  const mensaje = { eventId: 'RF-10:EntregaConfirmada:2026-10-31T09:00:00Z' };

  const primero = await procesar(mensaje, { almacen, efecto });
  const segundo = await procesar(mensaje, { almacen, efecto });

  assert.equal(primero.estado, 'procesado');
  assert.equal(segundo.estado, 'duplicado');
  assert.equal(cobros, 1);
});

test('si el efecto falla, la clave se libera para reintentar', async () => {
  const almacen = crearAlmacen();
  const mensaje = { eventId: 'RF-11' };

  await assert.rejects(() => procesar(mensaje, {
    almacen,
    efecto: async () => { throw new Error('proveedor caído'); },
  }), /proveedor caído/);

  assert.equal(almacen.estado('RF-11'), undefined);
});
```

```bash
node --test
```

> **Trampa común:** Comprobar si el `eventId` existe con un `GET` y luego insertar con un `PUT` separado sin condición, o no liberar la clave en el bloque `catch` cuando el efecto falla por un error transitorio. Lo primero abre una condición de carrera entre dos réplicas; lo segundo bloquea permanentemente el reintento de un mensaje legítimo.

#### Ejercicio verificable 3
En `procesar(mensaje, { almacen, efecto })`, si `efecto(mensaje)` lanza un error `'proveedor caído'` en el primer intento, ¿qué estado devuelve `almacen.estado(clave)` tras el fallo y qué sucede cuando llega el reintento con el mismo `eventId`?

**Respuesta esperada:** El bloque `catch` invoca `almacen.liberar(clave)`, por lo que `almacen.estado(clave)` devuelve `undefined`. Al llegar el reintento, `almacen.reservar(clave)` vuelve a devolver `true` y el consumidor puede ejecutar el efecto nuevamente.

</details>

### Tema 4: Sagas y compensaciones: procesos largos sin transacción distribuida · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Modelar un flujo distribuido de varios pasos como una saga orquestada donde cada acción declara explícitamente su acción compensatoria.
- Ejecutar las compensaciones en orden inverso cuando falla un paso intermedio, dejando constancia auditable del progreso.
- Verificar mediante pruebas automatizadas que los pasos no ejecutados no se compensan y que el fallo se propaga de forma controlada.

> **Problema real:** Al confirmar una entrega, el servicio marcaba el paquete como entregado, reservaba cupo en bodega y luego emitía la factura. Cuando el servicio de facturación cayó durante una hora, cientos de envíos quedaron con cupo reservado y sin factura, bloqueando el inventario sin posibilidad de hacer un `ROLLBACK` SQL entre tres microservicios.

> **Modelo mental:** Cuando un proceso cruza varios servicios independientes no existe un botón global de "deshacer" atómico. Una saga sustituye el rollback técnico por una secuencia de transacciones locales: si el paso k falla, el orquestador aplica acciones de negocio inversas (compensaciones) desde k−1 hasta el inicio, como emitir una nota de crédito en lugar de borrar una factura.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  S["Inicio"] --> A["Confirmar entrega"]
  A --> B["Reservar cupo"]
  B -->|falla| CA["Compensar confirmación"]
  B --> C["Emitir factura"]
  C -->|falla| CB["Compensar reserva"]
  C --> D["Notificar"]
  D --> F["Saga completada"]
```

Sin una transacción distribuida global entre microservicios, el orquestador encadena transacciones locales paso a paso (`Confirmar entrega` → `Reservar cupo` → `Emitir factura` → `Notificar`) registrando cada avance. Si un paso intermedio falla —por ejemplo, al emitir la factura—, no existe un `ROLLBACK` SQL transversal; la saga recorre los pasos ya completados en **orden inverso** ejecutando sus acciones compensatorias (`Compensar reserva` y luego `Compensar confirmación`), sin compensar el paso que falló. De este modo evita dejar cupos bloqueados o estados inconsistentes a mitad del flujo.

#### Glosario del tema

- **Saga:** Secuencia de transacciones locales coordinadas donde cada paso actualiza un servicio y publica un evento o responde a un orquestador para activar el siguiente paso.
- **Acción compensatoria:** Operación semántica inversa que deshace el efecto de negocio de un paso ya confirmado (por ejemplo, liberar una reserva o anular un cobro) cuando un paso posterior falla.
- **Orquestación de saga:** Patrón donde un coordinador central decide qué paso ejecutar, registra el avance y dispara las compensaciones en orden inverso ante un fallo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p arquitectura-moderna/modulo-20/tema-4-sagas/{src,test}
cd arquitectura-moderna/modulo-20/tema-4-sagas
npm init -y
npm pkg set type=module
```

```javascript
// Cada paso declara su compensación; la saga guarda el progreso.
export async function ejecutarSaga({ envioId, pasos, registro }) {
  const completados = [];

  for (const paso of pasos) {
    try {
      await paso.ejecutar(envioId);
      completados.push(paso);
      await registro.guardar(envioId, paso.nombre, 'completado');
    } catch (error) {
      await registro.guardar(envioId, paso.nombre, 'fallido');
      for (const completado of completados.reverse()) {
        await completado.compensar(envioId);
        await registro.guardar(envioId, `${completado.nombre}:compensado`, 'ok');
      }
      throw error;
    }
  }

  return { estado: 'completada', pasos: completados.map((paso) => paso.nombre) };
}
```

```javascript
import test from 'node:test';
import assert from 'node:assert/strict';
import { ejecutarSaga } from '../src/saga.js';

test('si la reserva falla, se compensa la confirmación', async () => {
  const historial = [];
  const registro = { guardar: async (id, paso, estado) => historial.push(`${paso}:${estado}`) };
  const pasos = [
    { nombre: 'confirmar', ejecutar: async () => historial.push('confirmar:hecho'), compensar: async () => historial.push('confirmar:compensado') },
    { nombre: 'reservar', ejecutar: async () => { throw new Error('sin cupo'); }, compensar: async () => historial.push('reservar:compensado') },
  ];

  await assert.rejects(() => ejecutarSaga({ envioId: 'RF-30', pasos, registro }), /sin cupo/);

  assert.ok(historial.includes('confirmar:hecho'));
  assert.ok(historial.includes('confirmar:compensado'));
  assert.equal(historial.includes('reservar:compensado'), false);
});
```

```bash
node --test
```

> **Trampa común:** Compensar también el paso que falló o implementar compensaciones no idempotentes que fallan si el orquestador reintenta tras una caída de red. Además, olvidar persistir el estado de cada paso impide saber qué compensar si el propio orquestador se reinicia a mitad de la saga.

#### Ejercicio verificable 4
En una saga de tres pasos (`confirmar`, `reservar`, `facturar`), si `confirmar` y `reservar` completan correctamente pero `facturar` lanza un error, ¿en qué orden exacto ejecuta `ejecutarSaga` las compensaciones y qué ocurre con `facturar.compensar`?

**Respuesta esperada:** Ejecuta primero `reservar.compensar` y luego `confirmar.compensar` (orden inverso al de `completados`), y nunca invoca `facturar.compensar` porque `facturar` no llegó a añadirse a `completados`.

</details>
