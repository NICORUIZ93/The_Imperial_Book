# Módulo 1: Patrones base de comunicación: Point-to-Point, Pub/Sub y Competing Consumers

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Patrones base de comunicación: Point-to-Point, Pub/Sub y Competing Consumers**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Point-to-Point (Cola de tareas) y Competing Consumers para escalar trabajo**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Patrones base de comunicación: Point-to-Point, Pub/Sub y Competing Consumers**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Los sistemas de mensajería asíncrona desacoplan productores y consumidores en el tiempo y en capacidad de carga mediante colas o *topics* persistentes. En entornos distribuidos la red falla y reintenta: por eso la garantía realista suele ser **at-least-once**, haciendo obligatoria la **idempotencia** en los consumidores y el uso de *Dead Letter Queues*. En este módulo aplicas exactamente ese principio al trabajar con **Patrones base de comunicación: Point-to-Point, Pub/Sub y Competing Consumers**.

**Ficha conceptual (las 5 preguntas clave para Patrones base de comunicación: Point-to-Point, Pub/Sub y Competing Consumers):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Patrones base de comunicación: Point-to-Point, Pub/Sub y Competing Consumers** dentro de `mensajeria`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Patrones base de comunicación: Point-to-Point, Pub/Sub y Competing Consumers** en proyectos de mensajeria. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `mensajeria`. |
| **Por qué se aplica aquí** | Porque dominar **Patrones base de comunicación: Point-to-Point, Pub/Sub y Competing Consumers** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Patrones base de comunicación: Point-to-Point, Pub/Sub y Competing Consumers**. |


### Tema 1: Point-to-Point (Cola de tareas) y Competing Consumers para escalar trabajo · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar **cola (point-to-point)** para repartir trabajo entre réplicas del mismo servicio: Escalado horizontal puro
- confirmar con `ack` solo después de completar la tarea: Si el Worker 2 cae a mitad de camino, el broker reentrega Msg 2 al Worker 1
- distinguir cuándo quieres «uno de ellos» vs «todos ellos»: Decisión arquitectónica #1 en mensajería

**Problema real:** Un equipo escala de 1 a 4 instancias de un worker usando Pub/Sub por error, ¡y envía 4 correos duplicados por cada compra!

#### Cómo funciona

```mermaid
flowchart LR
  Q["Cola: facturas"] -->|"Msg 1"| W1["Worker 1"]
  Q -->|"Msg 2"| W2["Worker 2"]
  Q -->|"Msg 3"| W3["Worker 3"]
```

1. **Usar **Cola (Point-to-Point)** para repartir trabajo entre réplicas del mismo servicio:** Escalado horizontal puro.
2. **Confirmar con `ACK` solo después de completar la tarea:** Si el Worker 2 cae a mitad de camino, el broker reentrega Msg 2 al Worker 1.
3. **Distinguir cuándo quieres «uno de ellos» vs «todos ellos»:** Decisión arquitectónica #1 en mensajería.

#### Conceptos clave
- **Competing Consumers:** Patrón donde múltiples instancias del mismo servicio leen de una misma cola para repartirse la carga en paralelo.
- **ACK (Acknowledgement):** Confirmación que envía el consumidor al broker indicando que ya procesó el mensaje y puede eliminarse o avanzar el puntero.

![Flujo animado de procesamiento asíncrono con colas](content/figures/animados/procesamiento-asincrono.svg)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/mensajeria/aurora-msg` y crea o actualiza `src/04_competing_consumers.mjs`:

```js
const cola = ['FAC-1', 'FAC-2', 'FAC-3', 'FAC-4', 'FAC-5', 'FAC-6'];
const workers = ['Worker-A', 'Worker-B'];
let idx = 0;
while (cola.length > 0) {
  const tarea = cola.shift();
  const w = workers[idx++ % workers.length];
  console.log(`${w} procesó y confirmó ACK de ${tarea}`);
}
```

Ejecuta en tu terminal dentro de `~/labs/mensajeria/aurora-msg`:

```bash
node src/04_competing_consumers.mjs
```

Cada factura es atendida por un único worker y la carga se reparte equitativamente.

**Salida esperada:**
```text
Worker-A procesó y confirmó ACK de FAC-1
Worker-B procesó y confirmó ACK de FAC-2
...
```

> **Trampa común:** Enviar `ACK` automático nada más recibir el mensaje (*auto-ack*) antes de guardar en BD: si el proceso falla 2 ms después, el mensaje desaparece para siempre.

**Si algo falla:**
- **Regla de oro:** Siempre **Manual ACK** después de completar y persistir el trabajo.

#### Ejercicio verificable 1
¿Por qué nunca debes usar `auto-ack` en tareas críticas como cobros o generación de facturas?

**Respuesta esperada:** Porque el broker borra el mensaje antes de que el worker termine; si el proceso cae a mitad del trabajo, el mensaje se pierde para siempre

</details>

### Tema 2: Publish/Subscribe (Pub/Sub): un mismo hecho interesa a muchos servicios · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- desacoplar emisor de receptores: el productor nunca sabe cuántos suscriptores hay: Puedes añadir «Puntos de Lealtad» mañana sin tocar 1 línea de Pedidos
- combinar pub/sub + competing consumers en sistemas reales: Cada servicio suscrito tiene su propio *Consumer Group* (Kafka) o su propia cola enlazada al Exchange (RabbitMQ)
- ejecutar el bus pub/sub en `src/05_pubsub_bus.mjs`: Verás un solo evento entregándose a 3 servicios independientes

**Problema real:** El servicio de Pedidos tiene que llamar por HTTP a 6 servicios distintos y conocer las URLs de todos; cada vez que nace un nuevo consumidor hay que modificar Pedidos.

#### Cómo funciona

```mermaid
flowchart LR
  Ped["Pedidos"] -->|"Publica 1 vez"| Top["Tópico: pedido.pagado"]
  Top --> S1["Suscriptor: Inventario"]
  Top --> S2["Suscriptor: Facturación"]
  Top --> S3["Suscriptor: Analítica"]
```

1. **Desacoplar emisor de receptores: el productor nunca sabe cuántos suscriptores hay:** Puedes añadir «Puntos de Lealtad» mañana sin tocar 1 línea de Pedidos.
2. **Combinar Pub/Sub + Competing Consumers en sistemas reales:** Cada servicio suscrito tiene su propio *Consumer Group* (Kafka) o su propia cola enlazada al Exchange (RabbitMQ).
3. **Ejecutar el bus Pub/Sub en `src/05_pubsub_bus.mjs`:** Verás un solo evento entregándose a 3 servicios independientes.

#### Conceptos clave
- **Pub/Sub (Publish/Subscribe):** Modelo donde un productor publica un evento en un tópico/exchange y múltiples suscriptores independientes reciben cada uno su copia.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/mensajeria/aurora-msg` y crea o actualiza `src/05_pubsub_bus.mjs`:

```js
const suscriptores = new Map();
function suscribir(evento, nombre, fn) {
  const lista = suscriptores.get(evento) ?? [];
  lista.push({ nombre, fn });
  suscriptores.set(evento, lista);
}
function publicar(evento, data) {
  for (const s of suscriptores.get(evento) ?? []) s.fn(data);
}
suscribir('pedido.pagado', 'Inventario', (d) => console.log('[Inventario] Descontando stock de', d.id));
suscribir('pedido.pagado', 'Facturacion', (d) => console.log('[Facturacion] Emitiendo PDF de', d.id));
suscribir('pedido.pagado', 'Email', (d) => console.log('[Email] Enviando recibo de', d.id));
publicar('pedido.pagado', { id: 'PED-77', total: 89 });
```

Ejecuta en tu terminal dentro de `~/labs/mensajeria/aurora-msg`:

```bash
node src/05_pubsub_bus.mjs
```

Un único `publicar(...)` dispara los 3 módulos independientes con cero acoplamiento directo.

**Salida esperada:**
```text
[Inventario] Descontando stock de PED-77
[Facturacion] Emitiendo PDF de PED-77
[Email] Enviando recibo de PED-77
```

> **Trampa común:** Que un fallo del consumidor de Email bloquee al consumidor de Inventario: cada suscriptor debe leer su propia cola/grupo aislado.

**Si algo falla:**
- **Combinación ganadora:** Pub/Sub entre **servicios distintos** (Inventario vs Email) + Competing Consumers entre **réplicas del mismo servicio** (Email-1 vs Email-2).

#### Ejercicio verificable 2
En una arquitectura con Inventario (3 réplicas) y Facturación (2 réplicas) escuchando `pedido.pagado`, ¿cuántas veces debe procesarse el evento en total?

**Respuesta esperada:** Exactamente una vez en una de las 3 réplicas de Inventario y exactamente una vez en una de las 2 réplicas de Facturación

</details>

### Tema 3: Comparativa clara: RabbitMQ (Message Broker) vs Apache Kafka (Event Log) vs SQS/PubSub · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- elegir **rabbitmq / sqs** para colas de tareas, enrutamiento complejo, prioridades y simplicidad operativa: Cubre el 80 % de apps empresariales
- elegir **kafka / redpanda** cuando necesitas alto volumen (decenas de miles msg/s), replay histórico o streaming de eventos: Ideal para analítica, auditoría y Event-Driven a gran escala
- registrar la matriz de decisión en `docs/elegir-broker.md`: Referencia rápida para entrevistas y diseño

**Problema real:** Un equipo pequeño instala un clúster Kafka complejo solo para enviar 50 correos al día.

#### Cómo funciona

```mermaid
flowchart LR
  RMQ["RabbitMQ / SQS: borra al ACK (tareas + enrutamiento)"]
  KFK["Kafka / Redpanda: log retenido + replay + alto caudal"]
```

1. **Elegir **RabbitMQ / SQS** para colas de tareas, enrutamiento complejo, prioridades y simplicidad operativa:** Cubre el 80 % de apps empresariales.
2. **Elegir **Kafka / Redpanda** cuando necesitas alto volumen (decenas de miles msg/s), replay histórico o streaming de eventos:** Ideal para analítica, auditoría y Event-Driven a gran escala.
3. **Registrar la matriz de decisión en `docs/elegir-broker.md`:** Referencia rápida para entrevistas y diseño.

#### Conceptos clave
- **Log distribuido (Event Log):** Estructura solo de anexado (*append-only*) usada por Kafka donde los eventos permanecen almacenados según una política de retención aunque ya hayan sido leídos.
- **Replay:** Capacidad de rebobinar el offset de un consumidor en Kafka para volver a procesar eventos pasados (por ejemplo, tras corregir un bug o poblar una nueva vista).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/mensajeria/aurora-msg` y crea o actualiza `docs/elegir-broker.md`:

```markdown
# Matriz de decisión de brokers — Tienda Aurora
| Necesidad | Broker recomendado |
|---|---|
| Colas de tareas (emails, PDFs, jobs) con enrutamiento flexible | RabbitMQ / Amazon SQS |
| Streaming masivo, múltiples consumidores independientes y replay histórico | Apache Kafka / Redpanda |
| Mensajería gestionada sin operar servidores en nube | AWS SQS+SNS / GCP Pub/Sub |
```

Ejecuta en tu terminal dentro de `~/labs/mensajeria/aurora-msg`:

```bash
test -f docs/elegir-broker.md && echo "Matriz broker lista"
```

Ya sabes elegir el broker correcto por requisitos técnicos, no por moda.

**Salida esperada:**
```text
Matriz broker lista
```

**Trampa común:** Usar Redis Pub/Sub básico para pagos críticos: Redis Pub/Sub es *fire-and-forget* (si nadie está conectado en ese milisegundo, el mensaje se pierde; para persistencia en Redis existen **Redis Streams**).

**Si algo falla:**
- **Nota:** Si ya usas nube (AWS/GCP), SQS+SNS o Cloud Pub/Sub eliminan casi todo el mantenimiento operativo.

#### Ejercicio verificable 3
¿Qué capacidad clave ofrece el modelo de *Event Log* de Apache Kafka que una cola tradicional de RabbitMQ no ofrece por defecto?

**Respuesta esperada:** Retener los eventos durante un período configurable permitiendo que múltiples consumidores independientes lean el historial o hagan replay rebobinando su offset

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Point-to-Point (Cola de tareas) y Competing Consumers para escalar trabajo**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Patrones base de comunicación: Point-to-Point, Pub/Sub y Competing Consumers** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un productor reintenta enviar el mismo evento por timeout sin clave de idempotencia y el consumidor cobra dos veces al cliente.

#### Procedimiento recomendado antes de programar (Patrones base de comunicación: Point-to-Point, Pub/Sub y Competing Consumers)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Patrones base de comunicación: Point-to-Point, Pub/Sub y Competing Consumers** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Patrones base de comunicación: Point-to-Point, Pub/Sub y Competing Consumers** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Patrones base de comunicación: Point-to-Point, Pub/Sub y Competing Consumers** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Patrones base de comunicación: Point-to-Point, Pub/Sub y Competing Consumers** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Patrones base de comunicación: Point-to-Point, Pub/Sub y Competing Consumers** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Patrones base de comunicación: Point-to-Point, Pub/Sub y Competing Consumers** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 0](/curso/mensajeria/0) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 2](/curso/mensajeria/2).
