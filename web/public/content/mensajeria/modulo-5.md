# Módulo 5: Patrones de integración: Pub/Sub fan-out, Request-Reply y Claim Check

> **Tu punto de partida real:** Ya sabes manejar entregas, idempotencia y fallos. Ahora aplicas los tres patrones arquitectónicos más útiles de la mensajería empresarial: difundir un evento a múltiples consumidores (**Pub/Sub fan-out**), obtener respuestas asíncronas sobre colas (**Request-Reply**) y transportar archivos pesados sin saturar el broker (**Claim Check**).

> **De dónde venimos:** En el [Módulo 4: Backoff, Jitter y DLQ](/curso/mensajeria/4) cerraste *Política completa de reintentos acotados, enrutamiento DLQ y script de redrive auditable*. Ahora abres `~/labs/mensajeria/m5` dentro del proyecto **Pedidos orientados a eventos (RabbitMQ y Kafka)** para dar el siguiente paso lógico: **Patrones de integración: Pub/Sub fan-out, Request-Reply y Claim Check**.

## Aprende construyendo

### Tema 1: Fan-out desacoplado: publicar un hecho a múltiples consumidores independientes · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- implementar el patrón **Pub/Sub Fan-Out** donde un único evento dispara múltiples reacciones sin modificar al productor;
- comparar cómo se implementa Fan-Out en RabbitMQ (`fanout`/`topic` Exchange -> N colas) frente a Kafka (1 Topic -> N `group.id`);
- aislar fallos de un suscriptor para que no frenen ni afecten a los demás suscriptores.

> **Antes de seguir:** El mayor poder de los eventos no es la velocidad, sino la extensibilidad: añadir un nuevo servicio consumidor sin tocar ni redesplegar al productor original.

> **Problema real:** Cada vez que un cliente se registra, el backend llama secuencialmente a Email, CRM, Puntos de Fidelidad y Analítica. Cuando el CRM está lento, ni se envía el email de bienvenida ni se registran los puntos.

> **Modelo mental:** **Fan-out** es publicar una noticia en el tablón oficial del campus: el servicio de Registro solo clava el anuncio `UsuarioRegistrado` una vez. El club de Email lee su copia, el club de Fidelidad lee la suya y el club de Analítica lee la suya; si el club de Analítica cierra por mantenimiento una tarde, los demás siguen funcionando con total normalidad.

#### Cómo funciona

```mermaid
flowchart LR
  Prod["Servicio Usuarios"] -->|"Publica 1 vez: UsuarioRegistrado"| Bus["Exchange Fanout / Topic Kafka"]
  Bus -->|"Copia independiente"| S1["Cola / Group: Email"]
  Bus -->|"Copia independiente"| S2["Cola / Group: Fidelidad"]
  Bus -->|"Copia independiente"| S3["Cola / Group: Analítica"]
```

1. **Autonomía total por suscriptor:** Cada suscriptor posee su propia cola en RabbitMQ o su propio `group.id` en Kafka, con su propio ritmo de consumo y su propia DLQ.
2. **Carga útil autocontenida vs mínima (*fat vs thin event*):** Incluye los datos básicos estables del hecho (`userId`, `email`, `plan`, `occurredAt`) evitando obligar a todos los suscriptores a bombardear al productor con llamadas HTTP al mismo instante.
3. **Cero conocimiento inverso:** El productor nunca valida si hay 0, 1 o 20 suscriptores conectados.

#### Glosario del tema
- **Fan-Out (Pub/Sub):** Patrón en el que un mensaje publicado una sola vez es distribuido en paralelo a múltiples consumidores independientes, recibiendo cada uno su propia copia.
- **Fat Event:** Evento que incluye los atributos principales del cambio ocurrido para evitar que cada consumidor deba consultar de vuelta al servicio emisor.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pedidos orientados a eventos (RabbitMQ y Kafka)** · Carpeta `~/labs/mensajeria/m5` · Archivo/entorno terminal en `~/labs/mensajeria/m5` · Estado previo: arrancas limpio en `~/labs/mensajeria/m5` tras completar la preparación inicial del capítulo · Ejecución: `node - << 'EOF'`.

Implementa un bus Pub/Sub fan-out en Node.js donde `UsuarioRegistrado` entrega copias aisladas a tres colas independientes, demostrando que el fallo del consumidor CRM no bloquea ni afecta al envío de correo ni a fidelización:

```bash
node - << 'EOF'
const suscriptores = {
  email: (ev) => `Email bienvenida enviado a ${ev.email}`,
  fidelidad: (ev) => `+100 puntos abonados a ${ev.userId}`,
  crm: () => { throw new Error('CRM 503 no disponible'); },
};

function publicarFanOut(evento) {
  const resultados = {};
  for (const [nombre, handler] of Object.entries(suscriptores)) {
    try {
      resultados[nombre] = { ok: true, detalle: handler(evento) };
    } catch (e) {
      resultados[nombre] = { ok: false, encoladoEnRetry: true, error: e.message };
    }
  }
  return resultados;
}

console.log(publicarFanOut({ userId: 'U-77', email: 'ana@ejemplo.com' }));
EOF
```

> **Salida esperada:** `email` y `fidelidad` completan con `ok: true` mientras únicamente `crm` marca `ok: false, encoladoEnRetry: true` sin interrumpir a los otros suscriptores.

> **Trampa común:** Conectar dos microservicios distintos a la **misma cola** de RabbitMQ o al **mismo `group.id`** de Kafka creyendo que es Pub/Sub: en realidad estarán compitiendo entre sí y cada uno recibirá solo la mitad de los mensajes!

> **Si algo falla:**
> - **Un suscriptor nuevo se pierde mensajes históricos en RabbitMQ:** A diferencia de Kafka, RabbitMQ no retiene mensajes ya consumidos para suscriptores futuros. Si necesitas historial para futuros consumidores, usa Kafka o rehidrata desde base de datos.

> **Dudas frecuentes:**
> - *¿Cuándo usar thin events (solo ID) vs fat events (datos completos)?* Usa *thin events* si los datos cambian muy rápido o tienen privacidad estricta y solo ciertos servicios autorizados deben consultarlos; usa *fat events* para evitar tormentas de consultas de vuelta hacia el productor.

#### Ejercicio verificable 1
¿Qué error clásico comete un equipo cuando conecta dos microservicios con propósitos distintos (ej. Facturación y Analítica) usando el mismo `group.id` en Kafka o la misma cola en RabbitMQ?

**Respuesta esperada:** Compiten por los mensajes y cada servicio recibe solo una parte en vez de recibir todos|compiten en vez de hacer fan-out
</details>

### Tema 2: Request-Reply asíncrono con `Correlation ID` y colas de respuesta temporales · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- coordinar una petición de ida y vuelta sobre mensajería asíncrona usando **`correlationId`** y **`replyTo`**;
- evitar crear una cola nueva por cada mensaje mediante una única cola de respuesta por cliente (*Direct Reply-to* o cola temporal por instancia);
- aplicar timeouts explícitos para no colgar promesas esperando respuestas perdidas.

> **Antes de seguir:** Aunque la mensajería suele ser *fire-and-forget*, hay flujos (como validar riesgo crediticio en varios motores o lanzar cálculo en un worker aislado) donde el emisor sí necesita recibir un resultado concreto de vuelta por el broker.

> **Problema real:** Un servicio envía 500 solicitudes simultáneas a una cola de cálculo y espera respuestas en una cola compartida `respuestas`. Al llegar la respuesta, no sabe a cuál de las 500 peticiones originales corresponde, o crea 500 colas temporales en RabbitMQ saturando el clúster.

> **Modelo mental:** **Request-Reply** sobre colas es pedir una pizza por teléfono cuando hay 100 pedidos a la vez: en tu nota pones tu dirección de vuelta (**`replyTo`**) y un número de ticket único (**`correlationId`**). Tu servicio mantiene una única mesa receptora (`replyTo`), y cuando llega una caja con el ticket `#8831`, la entrega exactamente a la promesa que estaba esperando `#8831` (o cancela si vence el reloj).

#### Cómo funciona

```mermaid
flowchart LR
  Req["Productor (genera corrId='abc', replyTo='resp.inst1')"] -->|"1. Publica solicitud"| QReq["Cola Solicitudes"]
  QReq -->|"2. Procesa"| W["Worker"]
  W -->|"3. Responde a replyTo conservando corrId='abc'"| QResp["Cola Respuestas (resp.inst1)"]
  QResp -->|"4. Empareja Map.get('abc')"| Req
```

1. **Mapa de pendientes en el emisor:** El emisor genera `correlationId = randomUUID()`, registra un `Promise` con timeout en un `Map<correlationId, resolver>` y publica la solicitud incluyendo `replyTo` y `correlationId`.
2. **Eco fiel en el worker:** El worker procesa el trabajo y publica la respuesta exactamente hacia la cola indicada en `replyTo` copiando sin alterar el `correlationId`.
3. **Cola única por instancia:** En lugar de crear y destruir una cola por cada petición, cada instancia receptora usa una única cola exclusiva/autodelete (o *Direct Reply-to* en RabbitMQ) multiplexada por `correlationId`.

#### Glosario del tema
- **`Correlation ID`:** Identificador único adjuntado a una petición para correlacionar de forma inequívoca su mensaje de respuesta posterior.
- **`Reply-To`:** Metadato de cabecera que indica al consumidor hacia qué cola o topic debe enviar el mensaje de resultado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pedidos orientados a eventos (RabbitMQ y Kafka)** · Carpeta `~/labs/mensajeria/m5` · Archivo/entorno terminal en `~/labs/mensajeria/m5` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/mensajeria/m5` · Ejecución: `node - << 'EOF'`.

Implementa un ciclo completo Request-Reply en Node.js con `correlationId`, `replyTo`, multiplexación en una sola cola de respuestas y limpieza automática por timeout:

```bash
node - << 'EOF'
const crypto = require('node:crypto');

const colaReq = [];
const colaResp = [];
const pendientes = new Map();

function enviarRequest(payload, timeoutMs = 200) {
  const correlationId = crypto.randomUUID();
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      pendientes.delete(correlationId);
      reject(new Error('Timeout esperando respuesta'));
    }, timeoutMs);
    pendientes.set(correlationId, (res) => { clearTimeout(timer); resolve(res); });
    colaReq.push({ correlationId, replyTo: 'resp.api-1', payload });
  });
}

// Worker procesa y responde conservando correlationId
function ejecutarWorker() {
  while (colaReq.length) {
    const req = colaReq.shift();
    colaResp.push({ to: req.replyTo, correlationId: req.correlationId, data: { aprobado: req.payload.monto <= 500 } });
  }
  while (colaResp.length) {
    const resp = colaResp.shift();
    const cb = pendientes.get(resp.correlationId);
    if (cb) { pendientes.delete(resp.correlationId); cb(resp.data); }
  }
}

(async () => {
  const p1 = enviarRequest({ monto: 300 });
  const p2 = enviarRequest({ monto: 900 });
  ejecutarWorker();
  console.log('Respuestas:', await Promise.all([p1, p2]));
})();
EOF
```

> **Salida esperada:** Resuelve ambas promesas en paralelo correctamente (`[{ aprobado: true }, { aprobado: false }]`) sin mezclar respuestas y limpiando el mapa `pendientes`.

> **Trampa común:** Crear y borrar una cola RabbitMQ dedicada por cada petición HTTP individual: en picos de 500 req/s provoca una sobrecarga enorme de metadatos Erlang en el broker y fugas si el cliente muere antes de borrarla.

> **Si algo falla:**
> - **Fuga de memoria en `pendientes` con el paso de las horas:** Asegúrate de que el `setTimeout` siempre elimine la entrada de `pendientes.delete(correlationId)` al vencer o al recibir respuesta.

> **Dudas frecuentes:**
> - *¿Conviene Request-Reply sobre Kafka?* Generalmente no es ideal para peticiones síncronas de usuario (< 200 ms) porque Kafka está optimizado para lotes y streaming; para ese caso suele ser más directo HTTP/gRPC o RabbitMQ RPC, reservando Kafka para flujos orientados a eventos.

#### Ejercicio verificable 2
En el patrón Request-Reply sobre colas, ¿para qué dos propósitos exactos sirven las propiedades `replyTo` y `correlationId`?

**Respuesta esperada:** replyTo indica la cola destino de la respuesta y correlationId identifica a qué solicitud pertenece
</details>

### Tema 3: Patrón Claim Check para payloads pesados combinando almacenamiento de objetos y broker · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar por qué enviar archivos binarios o JSON de varios megabytes rompe el rendimiento de Kafka y RabbitMQ;
- aplicar el patrón **Claim Check** guardando el payload pesado en almacenamiento de objetos (S3/MinIO) y enviando solo la referencia por el broker;
- gestionar el ciclo de vida, integridad (hash SHA-256) y expiración de los archivos referenciados.

> **Antes de seguir:** Los brokers de mensajería están diseñados para mover mensajes pequeños de metadatos a altísima velocidad, no para actuar como servidor de archivos multimedia.

> **Problema real:** Un servicio empieza metiendo imágenes Base64 y facturas PDF de 12 MB dentro de eventos Kafka (`message.max.bytes` por defecto es 1 MB). El equipo sube el límite a 20 MB, pero los consumidores quedan lentos, las réplicas sufren *timeouts* de replicación y el disco de Kafka se llena en dos días.

> **Modelo mental:** **Claim Check** es la consigna de maletas del aeropuerto: no subes una maleta de 30 kilos por la cinta estrecha de documentos internos; dejas la maleta en la consigna (**S3 / Object Storage**), recibes un resguardo ligero de papel con el código de taquilla (**URI + hash SHA-256**) y envías únicamente ese resguardo de 200 bytes por la cola de mensajes. El trabajador que lo necesita va a la consigna y recoge la maleta.

#### Cómo funciona

```mermaid
flowchart LR
  P["Productor"] -->|"1. Sube PDF/Blob (15 MB) + SHA-256"| S3["Object Storage (S3 / Blob)"]
  P -->|"2. Publica evento ligero (~300 bytes) con s3://bucket/key + sha256"| Broker["Kafka / RabbitMQ"]
  Broker -->|"3. Consume referencia"| C["Consumidor"]
  C -->|"4. Descarga objeto y verifica SHA-256"| S3
```

1. **Subir primero, publicar después:** Sube primero el archivo a almacenamiento de objetos y solo cuando confirmes que existe y tienes su URI + checksum, publica el mensaje en la cola.
2. **Verificación de integridad:** Incluye `sizeBytes` y `sha256` en el evento para que el consumidor verifique que descargó el objeto íntegro.
3. **Política de expiración (Lifecycle):** Configura reglas de expiración automática (ej. borrar blobs temporales a los 7 días) o limpieza controlada tras procesar, evitando acumular archivos huérfanos si falla el envío.

#### Glosario del tema
- **Patrón Claim Check:** Patrón de mensajería que separa un payload grande del mensaje almacenándolo en un repositorio externo (S3/Blob) y enviando solo su puntero o clave de referencia por el broker.
- **Object Storage:** Sistema de almacenamiento optimizado para archivos binarios grandes identificados por clave dentro de un bucket (ej. S3, MinIO, GCS, Azure Blob).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pedidos orientados a eventos (RabbitMQ y Kafka)** · Carpeta `~/labs/mensajeria/m5` · Archivo/entorno terminal en `~/labs/mensajeria/m5` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/mensajeria/m5` · Ejecución: `node - << 'EOF'`.

Implementa un flujo Claim Check local en Node.js usando un directorio temporal como Object Storage simulado, verificando tamaño y SHA-256 entre productor y consumidor:

```bash
node - << 'EOF'
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const bucketDir = '/tmp/claim-check-bucket';
fs.mkdirSync(bucketDir, { recursive: true });

function producirConClaimCheck(contenidoGrande) {
  const key = `lote-${crypto.randomUUID()}.json`;
  const buf = Buffer.from(contenidoGrande, 'utf8');
  const sha256 = crypto.createHash('sha256').update(buf).digest('hex');
  fs.writeFileSync(path.join(bucketDir, key), buf);
  return { eventType: 'LoteDisponible', claimUrl: `local://${key}`, bytes: buf.length, sha256 };
}

function consumirConClaimCheck(evento) {
  const key = evento.claimUrl.replace('local://', '');
  const buf = fs.readFileSync(path.join(bucketDir, key));
  const check = crypto.createHash('sha256').update(buf).digest('hex');
  if (check !== evento.sha256) throw new Error('Objeto corrupto');
  fs.rmSync(bucketDir, { recursive: true, force: true });
  return `Descargado y verificado (${buf.length} bytes)`;
}

const payloadPesado = JSON.stringify({ filas: Array.from({ length: 5000 }, (_, i) => i) });
const evento = producirConClaimCheck(payloadPesado);
console.log('Evento en broker (ligero):', JSON.stringify(evento).length, 'bytes vs payload:', payloadPesado.length, 'bytes');
console.log('Consumidor:', consumirConClaimCheck(evento));
EOF
```

> **Salida esperada:** El mensaje enviado por el broker pesa ~`170 bytes` frente a ~`28.900 bytes` del payload real, y el consumidor verifica el `sha256` antes de procesar y limpiar.

> **Trampa común:** Publicar el evento en la cola antes de terminar la subida al almacenamiento de objetos: el consumidor recibe la notificación al instante, intenta leer `s3://bucket/key` y falla con `404 NoSuchKey` por una carrera de milisegundos.

> **Si algo falla:**
> - **Objetos huérfanos en S3 cuando falla la publicación al broker:** Configura una *Lifecycle Rule* en el bucket de entrada temporal para eliminar archivos no promovidos tras N días automáticamente.

> **Dudas frecuentes:**
> - *¿A partir de qué tamaño conviene aplicar Claim Check?* Como regla práctica, si los mensajes habituales superan los `100–256 KB` (por ejemplo límite de `256 KB` en SQS o `1 MB` por defecto en Kafka), aplica Claim Check desde el diseño.

#### Ejercicio verificable 3
Si publicas el mensaje Claim Check al broker **antes** de confirmar que la subida del archivo a S3 terminó, ¿qué error sufrirá el consumidor?

**Respuesta esperada:** 404 NoSuchKey|objeto no encontrado por condición de carrera
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Evalúa tus flujos de integración verificando:
1. Que en escenarios Fan-Out cada suscriptor posee su propia cola o `group.id` independiente.
2. Que todo flujo Request-Reply sobre mensajería multiplexa respuestas por `correlationId` y aplica timeout explícito.
3. Que ningún mensaje de broker supera el rango de cientos de kilobytes gracias al uso de **Claim Check** con verificación `sha256`.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Suite de tres patrones de integración (Fan-out, Request-Reply y Claim Check) ejecutables* en `~/labs/mensajeria/m5`. En el [Módulo 6: Schema Registry y Avro](/curso/mensajeria/6) tomarás exactamente esta base para construir **Contratos de eventos, Schema Registry y evolución compatible**.
