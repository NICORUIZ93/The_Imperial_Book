# Módulo 0: Qué es la mensajería asíncrona desde cero: colas, buzón y desacoplamiento

> **De dónde venimos:** Empiezas desde cero absoluto: no necesitas haber programado antes ni conocer palabras técnicas. Trabajaremos todo el curso en una sola carpeta viva `~/labs/mensajeria/aurora-msg` construyendo paso a paso **Tienda Aurora Mensajería (aurora-msg)**, empezando por algo muy pequeño y creciendo poco a poco hasta nivel profesional.

## Aprende construyendo

### Tema 1: Llamada directa (síncrona) vs buzón de mensajes (asíncrono) explicado como a un niño · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear tu carpeta viva `~/labs/mensajeria/aurora-msg`: Un solo proyecto evolutivo de M00 hasta el proyecto final Master
- escribir una cola fifo mínima en `src/01_cola_basica.mjs`: Verás exactamente cómo un productor encola y un consumidor procesa
- ejecutar con `node src/01_cola_basica.mjs`: Sin instalar nada extra todavía: entiendes el concepto puro primero

> **Antes de empezar:** Imagina pedir una pizza por teléfono: si te quedas pegado a la línea 30 minutos esperando mientras la hornean, no puedes hacer nada más y si se corta la llamada pierdes el pedido.

> **Problema real:** Cuando un usuario pulsa «Pagar» y el servidor espera en vivo a generar la factura PDF, enviar correo y avisar a logística, la pantalla se congela 12 segundos y si el correo falla, ¡se cae la compra!

> **En palabras sencillas:** Con **mensajería asíncrona**, el mesero anota tu pedido en un papelito y lo deja en el riel de la cocina (**cola**). A ti te confirma en 50 ms («¡Pedido recibido!») y la cocina (**consumidor**) procesa los papelitos a su ritmo, uno tras otro, sin perder ninguno.

#### Cómo funciona

```mermaid
flowchart LR
  Prod["Productor (API Pedidos)"] -->|"1. Deja mensaje (50 ms)"| Cola["Cola / Broker (Buzón duradero)"]
  Cola -->|"2. Procesa a su ritmo"| Cons["Consumidor (Correo + Factura)"]
```

1. **Crear tu carpeta viva `~/labs/mensajeria/aurora-msg`:** Un solo proyecto evolutivo de M00 hasta el proyecto final Master.
2. **Escribir una cola FIFO mínima en `src/01_cola_basica.mjs`:** Verás exactamente cómo un productor encola y un consumidor procesa.
3. **Ejecutar con `node src/01_cola_basica.mjs`:** Sin instalar nada extra todavía: entiendes el concepto puro primero.

#### Glosario del tema
- **Productor (Producer):** Aplicación o servicio que crea y envía un mensaje hacia una cola o tópico sin esperar a que termine el trabajo pesado.
- **Consumidor (Consumer):** Trabajador que lee mensajes de la cola y ejecuta la tarea real (enviar correo, cobrar, despachar).
- **Cola (Queue):** Lista ordenada de mensajes esperando ser procesados, normalmente primero en entrar, primero en salir (FIFO).


[Laboratorio visual interactivo: Particiones Kafka por clave, Offsets y Consumer Groups](/visuals/temas/mensajeria/kafka-particiones-lag.html)


> **En 60 segundos:** **Qué resuelve:** desacoplar servicios, absorber picos de tráfico y procesar trabajo asíncrono sin perder pedidos usando colas (RabbitMQ/SQS) o logs de eventos (Kafka). **Úsalo** para trabajos pesados y eventos entre dominios. **Evita** olvidar la idempotencia (en red real los duplicados SIEMPRE ocurren).

> **Sí vs No:**
> - Sí — Usa `Manual ACK`, consumidores idempotentes (Inbox), backoff exponencial con jitter + DLQ y patrón Transactional Outbox.
> - No — Hacer `auto-ack` al recibir el mensaje, reencolar infinitamente mensajes corruptos (*Poison Pill*) ni guardar en BD y publicar al broker sin Outbox.

> **Predice antes de ejecutar:** Si tu consumidor procesa un cobro en PostgreSQL y la red se corta justo antes de enviar `ACK` al broker, ¿qué hará el broker?
>
> Respuesta: Reenviará el mismo mensaje otra vez (*at-least-once*). Si tu consumidor no es **idempotente** (por `messageId`), ¡le cobrarás dos veces al cliente!

> **Consejo de comunidad y producción:** La fórmula más recomendada por arquitectos backend en foros y producción: **Transactional Outbox + Consumidor Idempotente + Alertas en DLQ** resuelve el 95 % de fallos distribuidos.

#### Instalación del ambiente desde cero (Windows, macOS y Linux)

No damos por instalada ninguna herramienta en tu equipo. Instala **Docker + Docker Compose, Node.js 22 LTS (o Python 3) y curl** según tu sistema operativo:

| Sistema Operativo | Comando oficial de instalación |
|---|---|
| **Windows 11/10** (PowerShell) | `winget install -e --id Docker.DockerDesktop OpenJS.NodeJS.LTS` |
| **macOS** (Terminal + Homebrew) | `brew install node && brew install --cask docker` |
| **Linux** (Ubuntu / Debian) | `sudo apt update && sudo apt install -y docker.io docker-compose-v2 nodejs npm` |

**Verificación rápida en tu terminal:**
```bash
docker --version && docker compose version
```

> **Si la terminal dice "comando no encontrado" (`PATH`):** cierra y abre una terminal nueva tras instalar; en Windows verifica *Variables de entorno → Path*, y en macOS Apple Silicon comprueba que `/opt/homebrew/bin` esté cargado en `~/.zshrc`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Mensajería (aurora-msg)** · Carpeta única `~/labs/mensajeria/aurora-msg` · Archivo que creas o editas ahora: `src/01_cola_basica.mjs` · Qué tienes listo antes de este paso: carpeta nueva `~/labs/mensajeria/aurora-msg` (todavía vacía: la creas ahora mismo en el Paso 1) · Comando para probarlo: `node src/01_cola_basica.mjs`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p ~/labs/mensajeria/aurora-msg/src ~/labs/mensajeria/aurora-msg/docs ~/labs/mensajeria/aurora-msg/scripts && cd ~/labs/mensajeria/aurora-msg && echo '{"name":"aurora-msg","type":"module"}' > package.json
```

**Paso 2 — Escribe `src/01_cola_basica.mjs`** dentro de `~/labs/mensajeria/aurora-msg`:

```js
const cola = [];

function publicar(mensaje) {
  cola.push(mensaje);
  console.log('[Productor] Encolado:', mensaje.id);
}

function procesarSiguiente() {
  const msg = cola.shift();
  if (!msg) return;
  console.log('[Consumidor] Enviando correo del pedido:', msg.id);
}

publicar({ id: 'PED-1', email: 'ana@aurora.com' });
publicar({ id: 'PED-2', email: 'luis@aurora.com' });
while (cola.length > 0) procesarSiguiente();
```

Ejecuta en tu terminal dentro de `~/labs/mensajeria/aurora-msg`:

```bash
node src/01_cola_basica.mjs
```

El productor encola los dos pedidos en milisegundos y el consumidor los vacía en orden FIFO.

> **Salida esperada:**
> ```text
> [Productor] Encolado: PED-1
> [Productor] Encolado: PED-2
> [Consumidor] Enviando correo del pedido: PED-1
> [Consumidor] Enviando correo del pedido: PED-2
> ```

> **Trampa común:** Usar mensajería asíncrona para algo que el usuario necesita ver instantáneamente en la misma pantalla (como «¿esta contraseña es correcta?»).

> **Si algo falla:**
> - **Regla simple:** Si necesitas respuesta inmediata para continuar -> HTTP síncrono. Si es trabajo en segundo plano, pico de tráfico o notificación a varios sistemas -> Mensajería.

> **Dudas frecuentes:**
> - *¿Una cola en un array de JavaScript sirve para producción?* No: si el proceso se reinicia, el array se borra. Para eso existen brokers duraderos como RabbitMQ o Kafka (Módulo 2).

#### Ejercicio verificable 1
¿Cuál es la ventaja principal de poner una cola entre la API de Pedidos y el servicio de envío de correos?

**Respuesta esperada:** La API responde rápido al cliente y sigue funcionando aunque el servicio de correos sea lento o esté temporalmente caído

</details>

### Tema 2: Anatomía de un mensaje: cabecera (headers), clave y carga útil (payload) · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- incluir siempre un `messageid` único en cada mensaje: Es la base para evitar procesar dos veces el mismo pago (idempotencia)
- versionar explícitamente el tipo de evento (`pedido.creado.v1`): Permite evolucionar campos sin romper consumidores antiguos
- probar la fábrica de mensajes en `src/02_sobre_mensaje.mjs`: Verás el sobre JSON completo

> **Antes de empezar:** Un buen mensaje no es solo un texto suelto como `"ped-1"`; se parece a un sobre postal con remitente, fecha, número de seguimiento y contenido bien estructurado.

> **Problema real:** Un servicio publica `{"id": 5}` sin fecha, sin versión ni `correlationId`; 3 meses después nadie sabe qué servicio lo envió ni qué formato tiene.

> **En palabras sencillas:** Todo mensaje profesional tiene **envelope (sobre)**: `messageId` único (UUID), `type` (`pedido.creado.v1`), `occurredAt` (ISO-8601), `correlationId` (para seguir la traza), `partitionKey` y `payload` con los datos del negocio.

#### Cómo funciona

```mermaid
flowchart LR
  Sobre["Sobre (Metadata): messageId + type + occurredAt + correlationId"] --- Body["Payload: { pedidoId, total }"]
```

1. **Incluir siempre un `messageId` único en cada mensaje:** Es la base para evitar procesar dos veces el mismo pago (idempotencia).
2. **Versionar explícitamente el tipo de evento (`pedido.creado.v1`):** Permite evolucionar campos sin romper consumidores antiguos.
3. **Probar la fábrica de mensajes en `src/02_sobre_mensaje.mjs`:** Verás el sobre JSON completo.

#### Glosario del tema
- **Payload:** Cuerpo con los datos reales de negocio del mensaje (por ejemplo `pedidoId`, `clienteId`, `total`).
- **Correlation ID:** Identificador que viaja en la cabecera del mensaje para conectar logs entre el servicio productor y todos los consumidores.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Mensajería (aurora-msg)** · Carpeta única `~/labs/mensajeria/aurora-msg` · Archivo que creas o editas ahora: `src/02_sobre_mensaje.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/mensajeria/aurora-msg`: `src/01_cola_basica.mjs` · Comando para probarlo: `node src/02_sobre_mensaje.mjs`.

Asegúrate de estar dentro de `~/labs/mensajeria/aurora-msg` y crea o actualiza `src/02_sobre_mensaje.mjs`:

```js
import crypto from 'node:crypto';

export function crearMensaje(type, key, payload, correlationId = crypto.randomUUID()) {
  return {
    messageId: crypto.randomUUID(),
    type,
    key,
    occurredAt: new Date().toISOString(),
    correlationId,
    payload,
  };
}

console.log(JSON.stringify(crearMensaje('pedido.creado.v1', 'PED-10', { pedidoId: 'PED-10', total: 49.9 })));
```

Ejecuta en tu terminal dentro de `~/labs/mensajeria/aurora-msg`:

```bash
node src/02_sobre_mensaje.mjs
```

Cada mensaje nace autodescriptivo, trazable y con identificador único listo para deduplicación.

> **Salida esperada:**
> ```text
> {"messageId":"...","type":"pedido.creado.v1","key":"PED-10",...}
> ```

> **Trampa común:** Meter una imagen de 15 MB o un PDF completo dentro de un mensaje del broker: bloquea la red y satura la RAM del broker.

> **Si algo falla:**
> - **Patrón Claim Check:** Guarda el archivo grande en S3/GCS y envía en el mensaje únicamente la referencia (`s3://bucket/factura-10.pdf`).

> **Dudas frecuentes:**
> - *¿Qué diferencia hay entre un Comando y un Evento?* Un **Comando** es una orden en imperativo para un destinatario (`procesar.pago`); un **Evento** es un hecho del pasado anunciado a quien le interese (`pago.aprobado`).

#### Ejercicio verificable 2
¿Por qué no debes enviar archivos pesados (como PDFs o videos de varios megabytes) directamente dentro del payload de un broker de mensajería?

**Respuesta esperada:** Porque saturan el ancho de banda y la memoria del broker; en su lugar se usa el patrón Claim Check guardando el archivo en object storage y enviando solo su referencia

</details>

### Tema 3: Picos de tráfico (Load Leveling) y contrapresión (Backpressure) · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- configurar límite de concurrencia (`prefetch` / `maxinflight`) en cada consumidor: Evita que un consumidor trague 10 000 mensajes y explote por falta de RAM
- simular absorción de pico con `src/03_amortiguador.mjs`: Verás el procesamiento por lotes controlados
- monitorear siempre la profundidad de cola (*queue depth* / *consumer lag*): Si crece sin parar, escalas más consumidores

> **Antes de empezar:** El día de Black Friday entran 5 000 pedidos por segundo, pero tu base de datos de facturación solo aguanta 200 por segundo.

> **Problema real:** Sin una cola en medio, las 5 000 peticiones golpean juntas a la base de datos y la tumban por completo.

> **En palabras sencillas:** La cola actúa como un **embalse de agua** (*Load Leveling*): absorbe la ola gigante en segundos y deja pasar un chorro constante de 200 mensajes/s hacia los consumidores (*prefetch / concurrency limit*).

#### Cómo funciona

```mermaid
flowchart LR
  Pico["5000 req/s (Black Friday)"] --> Emb["Cola (Amortigua pico)"] -->|"200 msg/s estables"| Worker["Consumidores protegidos"]
```

1. **Configurar límite de concurrencia (`prefetch` / `maxInFlight`) en cada consumidor:** Evita que un consumidor trague 10 000 mensajes y explote por falta de RAM.
2. **Simular absorción de pico con `src/03_amortiguador.mjs`:** Verás el procesamiento por lotes controlados.
3. **Monitorear siempre la profundidad de cola (*queue depth* / *consumer lag*):** Si crece sin parar, escalas más consumidores.

#### Glosario del tema
- **Load Leveling:** Patrón donde una cola absorbe picos bruscos de entrada para que los consumidores procesen a una velocidad segura y constante.
- **Backpressure (Contrapresión):** Mecanismo por el cual un consumidor limita cuántos mensajes acepta a la vez para no desbordarse.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Mensajería (aurora-msg)** · Carpeta única `~/labs/mensajeria/aurora-msg` · Archivo que creas o editas ahora: `src/03_amortiguador.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/mensajeria/aurora-msg`: `src/02_sobre_mensaje.mjs` · Comando para probarlo: `node src/03_amortiguador.mjs`.

Asegúrate de estar dentro de `~/labs/mensajeria/aurora-msg` y crea o actualiza `src/03_amortiguador.mjs`:

```js
const cola = Array.from({ length: 10 }, (_, i) => `PED-${i + 1}`);
const PREFETCH = 3;
let lote = 1;
while (cola.length > 0) {
  const bloque = cola.splice(0, PREFETCH);
  console.log(`Lote ${lote++} (max ${PREFETCH}):`, bloque.join(', '));
}
```

Ejecuta en tu terminal dentro de `~/labs/mensajeria/aurora-msg`:

```bash
node src/03_amortiguador.mjs
```

Aunque llegaron 10 pedidos de golpe, el consumidor toma como máximo 3 a la vez manteniendo la memoria bajo control.

> **Salida esperada:**
> ```text
> Lote 1 (max 3): PED-1, PED-2, PED-3
> Lote 2 (max 3): PED-4, PED-5, PED-6
> Lote 3 (max 3): PED-7, PED-8, PED-9
> Lote 4 (max 3): PED-10
> ```

> **Trampa común:** Dejar `prefetch = ilimitado` (el defecto de algunos clientes AMQP): un consumidor recibe miles de mensajes en RAM, muere por OOM y retrasa a los demás.

> **Si algo falla:**
> - **Nota:** Empieza con `prefetch` moderado (ej. 10–50) y mide latencia y uso de CPU antes de subirlo.

> **Dudas frecuentes:**
> - *¿Qué es el Consumer Lag?* Cuántos mensajes hay pendientes en la cola/partición que el consumidor aún no ha alcanzado a procesar.

#### Ejercicio verificable 3
¿Qué problema previene configurar un límite `prefetch` (o `maxInFlight`) en los consumidores de una cola?

**Respuesta esperada:** Evita que un solo consumidor absorba demasiados mensajes en memoria a la vez, preveniendo caídas por falta de RAM y repartiendo el trabajo de forma justa

</details>

> **Hacia dónde vamos:** Ya tienes listo *Carpeta viva ~/labs/mensajeria/aurora-msg con simulador de cola FIFO ejecutable* dentro de `~/labs/mensajeria/aurora-msg`. En el [Módulo 1: Colas vs Pub/Sub](/curso/mensajeria/1) continuaremos sobre estos mismos archivos para avanzar a **Patrones base de comunicación: Point-to-Point, Pub/Sub y Competing Consumers**.
