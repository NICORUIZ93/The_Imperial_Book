# Módulo 0: Qué es la mensajería asíncrona desde cero: colas, buzón y desacoplamiento

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** `arquitectura`.
> - **Resultado verificable:** Implementar **RabbitMQ (AMQP), Apache Kafka**, idempotencia, DLQ, Transactional Outbox y Sagas.
> - **Qué NO cubre (Fuente Única de Verdad):** **Es dueño único de Kafka y RabbitMQ.** Los cursos de microservicios y `spring-boot` referencian aquí.

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Qué es la mensajería asíncrona desde cero: colas, buzón y desacoplamiento**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Llamada directa (síncrona) vs buzón de mensajes (asíncrono) explicado como a un niño**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Qué es la mensajería asíncrona desde cero: colas, buzón y desacoplamiento**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Los sistemas de mensajería asíncrona desacoplan productores y consumidores en el tiempo y en capacidad de carga mediante colas o *topics* persistentes. En entornos distribuidos la red falla y reintenta: por eso la garantía realista suele ser **at-least-once**, haciendo obligatoria la **idempotencia** en los consumidores y el uso de *Dead Letter Queues*. En este módulo aplicas exactamente ese principio al trabajar con **Qué es la mensajería asíncrona desde cero: colas, buzón y desacoplamiento**.

**Ficha conceptual (las 5 preguntas clave para Qué es la mensajería asíncrona desde cero: colas, buzón y desacoplamiento):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Qué es la mensajería asíncrona desde cero: colas, buzón y desacoplamiento** dentro de `mensajeria`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Qué es la mensajería asíncrona desde cero: colas, buzón y desacoplamiento** en proyectos de mensajeria. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `mensajeria`. |
| **Por qué se aplica aquí** | Porque dominar **Qué es la mensajería asíncrona desde cero: colas, buzón y desacoplamiento** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Qué es la mensajería asíncrona desde cero: colas, buzón y desacoplamiento**. |


### Tema 1: Llamada directa (síncrona) vs buzón de mensajes (asíncrono) explicado como a un niño · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear tu carpeta viva `~/labs/mensajeria/aurora-msg`: Un solo proyecto evolutivo de M00 hasta el proyecto final Master
- escribir una cola fifo mínima en `src/01_cola_basica.mjs`: Verás exactamente cómo un productor encola y un consumidor procesa
- ejecutar con `node src/01_cola_basica.mjs`: Sin instalar nada extra todavía: entiendes el concepto puro primero

**Problema real:** Cuando un usuario pulsa «Pagar» y el servidor espera en vivo a generar la factura PDF, enviar correo y avisar a logística, la pantalla se congela 12 segundos y si el correo falla, ¡se cae la compra!

#### Cómo funciona

```mermaid
flowchart LR
  Prod["Productor (API Pedidos)"] -->|"1. Deja mensaje (50 ms)"| Cola["Cola / Broker (Buzón duradero)"]
  Cola -->|"2. Procesa a su ritmo"| Cons["Consumidor (Correo + Factura)"]
```

1. **Crear tu carpeta viva `~/labs/mensajeria/aurora-msg`:** Un solo proyecto evolutivo de M00 hasta el proyecto final Master.
2. **Escribir una cola FIFO mínima en `src/01_cola_basica.mjs`:** Verás exactamente cómo un productor encola y un consumidor procesa.
3. **Ejecutar con `node src/01_cola_basica.mjs`:** Sin instalar nada extra todavía: entiendes el concepto puro primero.

#### Conceptos clave
- **Productor (Producer):** Aplicación o servicio que crea y envía un mensaje hacia una cola o tópico sin esperar a que termine el trabajo pesado.
- **Consumidor (Consumer):** Trabajador que lee mensajes de la cola y ejecuta la tarea real (enviar correo, cobrar, despachar).
- **Cola (Queue):** Lista ordenada de mensajes esperando ser procesados, normalmente primero en entrar, primero en salir (FIFO).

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

**Si la terminal dice "comando no encontrado" (`PATH`):** cierra y abre una terminal nueva tras instalar; en Windows verifica *Variables de entorno → Path*, y en macOS Apple Silicon comprueba que `/opt/homebrew/bin` esté cargado en `~/.zshrc`.

[Laboratorio visual interactivo: Particiones Kafka por clave, Offsets y Consumer Groups](/visuals/temas/mensajeria/kafka-particiones-lag.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
[Productor] Encolado: PED-1
[Productor] Encolado: PED-2
[Consumidor] Enviando correo del pedido: PED-1
[Consumidor] Enviando correo del pedido: PED-2
```

> **Trampa común:** Usar mensajería asíncrona para algo que el usuario necesita ver instantáneamente en la misma pantalla (como «¿esta contraseña es correcta?»).

**Si algo falla:**
- **Regla simple:** Si necesitas respuesta inmediata para continuar -> HTTP síncrono. Si es trabajo en segundo plano, pico de tráfico o notificación a varios sistemas -> Mensajería.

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

**Problema real:** Un servicio publica `{"id": 5}` sin fecha, sin versión ni `correlationId`; 3 meses después nadie sabe qué servicio lo envió ni qué formato tiene.

#### Cómo funciona

```mermaid
flowchart LR
  Sobre["Sobre (Metadata): messageId + type + occurredAt + correlationId"] --- Body["Payload: { pedidoId, total }"]
```

1. **Incluir siempre un `messageId` único en cada mensaje:** Es la base para evitar procesar dos veces el mismo pago (idempotencia).
2. **Versionar explícitamente el tipo de evento (`pedido.creado.v1`):** Permite evolucionar campos sin romper consumidores antiguos.
3. **Probar la fábrica de mensajes en `src/02_sobre_mensaje.mjs`:** Verás el sobre JSON completo.

#### Conceptos clave
- **Payload:** Cuerpo con los datos reales de negocio del mensaje (por ejemplo `pedidoId`, `clienteId`, `total`).
- **Correlation ID:** Identificador que viaja en la cabecera del mensaje para conectar logs entre el servicio productor y todos los consumidores.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
{"messageId":"...","type":"pedido.creado.v1","key":"PED-10",...}
```

> **Trampa común:** Meter una imagen de 15 MB o un PDF completo dentro de un mensaje del broker: bloquea la red y satura la RAM del broker.

**Si algo falla:**
- **Patrón Claim Check:** Guarda el archivo grande en S3/GCS y envía en el mensaje únicamente la referencia (`s3://bucket/factura-10.pdf`).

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

**Problema real:** Sin una cola en medio, las 5 000 peticiones golpean juntas a la base de datos y la tumban por completo.

#### Cómo funciona

```mermaid
flowchart LR
  Pico["5000 req/s (Black Friday)"] --> Emb["Cola (Amortigua pico)"] -->|"200 msg/s estables"| Worker["Consumidores protegidos"]
```

1. **Configurar límite de concurrencia (`prefetch` / `maxInFlight`) en cada consumidor:** Evita que un consumidor trague 10 000 mensajes y explote por falta de RAM.
2. **Simular absorción de pico con `src/03_amortiguador.mjs`:** Verás el procesamiento por lotes controlados.
3. **Monitorear siempre la profundidad de cola (*queue depth* / *consumer lag*):** Si crece sin parar, escalas más consumidores.

#### Conceptos clave
- **Load Leveling:** Patrón donde una cola absorbe picos bruscos de entrada para que los consumidores procesen a una velocidad segura y constante.
- **Backpressure (Contrapresión):** Mecanismo por el cual un consumidor limita cuántos mensajes acepta a la vez para no desbordarse.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Lote 1 (max 3): PED-1, PED-2, PED-3
Lote 2 (max 3): PED-4, PED-5, PED-6
Lote 3 (max 3): PED-7, PED-8, PED-9
Lote 4 (max 3): PED-10
```

**Trampa común:** Dejar `prefetch = ilimitado` (el defecto de algunos clientes AMQP): un consumidor recibe miles de mensajes en RAM, muere por OOM y retrasa a los demás.

**Si algo falla:**
- **Nota:** Empieza con `prefetch` moderado (ej. 10–50) y mide latencia y uso de CPU antes de subirlo.

#### Ejercicio verificable 3
¿Qué problema previene configurar un límite `prefetch` (o `maxInFlight`) en los consumidores de una cola?

**Respuesta esperada:** Evita que un solo consumidor absorba demasiados mensajes en memoria a la vez, preveniendo caídas por falta de RAM y repartiendo el trabajo de forma justa

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Llamada directa (síncrona) vs buzón de mensajes (asíncrono) explicado como a un niño**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Qué es la mensajería asíncrona desde cero: colas, buzón y desacoplamiento** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un consumidor de Kafka/RabbitMQ confirma el mensaje (*ack*) antes de procesarlo en base de datos; si el proceso cae a mitad, el mensaje se pierde para siempre.

#### Procedimiento recomendado antes de programar (Qué es la mensajería asíncrona desde cero: colas, buzón y desacoplamiento)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Qué es la mensajería asíncrona desde cero: colas, buzón y desacoplamiento** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Qué es la mensajería asíncrona desde cero: colas, buzón y desacoplamiento** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Qué es la mensajería asíncrona desde cero: colas, buzón y desacoplamiento** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Qué es la mensajería asíncrona desde cero: colas, buzón y desacoplamiento** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Qué es la mensajería asíncrona desde cero: colas, buzón y desacoplamiento** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Qué es la mensajería asíncrona desde cero: colas, buzón y desacoplamiento** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa el Tema 1 de este módulo para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 1](/curso/mensajeria/1).
