# Módulo 2: RabbitMQ (AMQP) paso a paso: Exchanges, Bindings, Colas y durabilidad

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **RabbitMQ (AMQP) paso a paso: Exchanges, Bindings, Colas y durabilidad**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Cómo enruta RabbitMQ: Producer -> Exchange -> Binding -> Queue**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **RabbitMQ (AMQP) paso a paso: Exchanges, Bindings, Colas y durabilidad**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Los sistemas de mensajería asíncrona desacoplan productores y consumidores en el tiempo y en capacidad de carga mediante colas o *topics* persistentes. En entornos distribuidos la red falla y reintenta: por eso la garantía realista suele ser **at-least-once**, haciendo obligatoria la **idempotencia** en los consumidores y el uso de *Dead Letter Queues*. En este módulo aplicas exactamente ese principio al trabajar con **RabbitMQ (AMQP) paso a paso: Exchanges, Bindings, Colas y durabilidad**.

**Ficha conceptual (las 5 preguntas clave para RabbitMQ (AMQP) paso a paso: Exchanges, Bindings, Colas y durabilidad):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **RabbitMQ (AMQP) paso a paso: Exchanges, Bindings, Colas y durabilidad** dentro de `mensajeria`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **RabbitMQ (AMQP) paso a paso: Exchanges, Bindings, Colas y durabilidad** en proyectos de mensajeria. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `mensajeria`. |
| **Por qué se aplica aquí** | Porque dominar **RabbitMQ (AMQP) paso a paso: Exchanges, Bindings, Colas y durabilidad** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **RabbitMQ (AMQP) paso a paso: Exchanges, Bindings, Colas y durabilidad**. |


### Tema 1: Cómo enruta RabbitMQ: Producer -> Exchange -> Binding -> Queue · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender `direct`, `fanout` y `topic` exchanges: Con esos 3 cubres el 99 % de topologías AMQP
- implementar un enrutador `topic` real en `src/06_rabbitmq_router.mjs`: Verás cómo funcionan `*` y `#` en código puro
- declarar colas con `durable: true` y mensajes con `deliverymode: 2` (persistentes): Sobreviven a reinicios del broker

**Problema real:** Un desarrollador intenta hardcodear nombres de colas dentro del servicio productor, rompiendo el desacoplamiento.

#### Cómo funciona

```mermaid
flowchart LR
  P["Productor (key: pedido.pagado.co)"] --> EX["Topic Exchange"]
  EX -->|"pedido.#"| Q1["Cola Auditoría"]
  EX -->|"pedido.pagado.*"| Q2["Cola Logística"]
```

1. **Entender `direct`, `fanout` y `topic` exchanges:** Con esos 3 cubres el 99 % de topologías AMQP.
2. **Implementar un enrutador `topic` real en `src/06_rabbitmq_router.mjs`:** Verás cómo funcionan `*` y `#` en código puro.
3. **Declarar colas con `durable: true` y mensajes con `deliveryMode: 2` (persistentes):** Sobreviven a reinicios del broker.

#### Conceptos clave
- **Exchange:** Componente de RabbitMQ que recibe mensajes de productores y los distribuye a cero, una o varias colas según su tipo y sus bindings.
- **Binding:** Regla que conecta un Exchange con una Queue mediante un patrón de `routingKey`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/mensajeria/aurora-msg` y crea o actualiza `src/06_rabbitmq_router.mjs`:

```js
function coincideTopic(patron, clave) {
  const regex = new RegExp('^' + patron.replace(/\./g, '\\.').replace(/\*/g, '[^.]+').replace(/#/g, '.*') + '$');
  return regex.test(clave);
}
const bindings = [
  { cola: 'q.auditoria', patron: 'pedido.#' },
  { cola: 'q.envios_co', patron: 'pedido.pagado.co' },
  { cola: 'q.pagos_todos', patron: 'pedido.pagado.*' },
];
const routingKey = 'pedido.pagado.co';
console.log('Destino para', routingKey, '->', bindings.filter(b => coincideTopic(b.patron, routingKey)).map(b => b.cola));
```

Ejecuta en tu terminal dentro de `~/labs/mensajeria/aurora-msg`:

```bash
node src/06_rabbitmq_router.mjs
```

El Topic Exchange entrega el evento automáticamente a las 3 colas cuyos patrones coinciden.

**Salida esperada:**
```text
Destino para pedido.pagado.co -> [ 'q.auditoria', 'q.envios_co', 'q.pagos_todos' ]
```

> **Trampa común:** Crear una cola `durable: true` pero olvidar enviar los mensajes con `persistent: true` (`deliveryMode: 2`): al reiniciar RabbitMQ, la cola sobrevive pero **vacía**.

**Si algo falla:**
- **En producción (RabbitMQ moderno):** Usa **Quorum Queues** (`x-queue-type: quorum`, basadas en consenso Raft) en vez de las antiguas classic mirrored queues para alta disponibilidad real.

#### Ejercicio verificable 1
En un `topic` exchange de RabbitMQ, ¿qué diferencia hay entre los comodines `*` y `#` en un binding?

**Respuesta esperada:** * coincide exactamente con una palabra separada por puntos, mientras que # coincide con cero o más palabras

</details>

### Tema 2: Levantar RabbitMQ en local con Docker Compose y panel de administración · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- guardar `docker-compose.rabbitmq.yml` en `~/labs/mensajeria/aurora-msg`: Entorno reproducible en 1 comando (`docker compose -f docker-compose.rabbitmq.yml up -d`)
- usar `healthcheck` real con `rabbitmq-diagnostics ping`: Evita que tus apps arranquen antes de que el broker esté listo
- validar la existencia y estructura del archivo: Listo para practicar

**Problema real:** Aprender AMQP solo en teoría sin ver las colas, tasas de entrega y mensajes sin confirmar en tiempo real.

#### Cómo funciona

```mermaid
flowchart LR
  App["Tus apps (Node/Spring)"] -->|":5672 AMQP"| RMQ["RabbitMQ Container"]
  Nav["Navegador"] -->|":15672 UI"| RMQ
```

1. **Guardar `docker-compose.rabbitmq.yml` en `~/labs/mensajeria/aurora-msg`:** Entorno reproducible en 1 comando (`docker compose -f docker-compose.rabbitmq.yml up -d`).
2. **Usar `healthcheck` real con `rabbitmq-diagnostics ping`:** Evita que tus apps arranquen antes de que el broker esté listo.
3. **Validar la existencia y estructura del archivo:** Listo para practicar.

#### Conceptos clave
- **AMQP 0-9-1:** Protocolo binario estándar que hablan clientes de Java, Node, Go, Python y .NET con RabbitMQ.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/mensajeria/aurora-msg` y crea o actualiza `docker-compose.rabbitmq.yml`:

```yaml
services:
  rabbitmq:
    image: rabbitmq:3.13-management-alpine
    ports:
      - "5672:5672"
      - "15672:15672"
    environment:
      RABBITMQ_DEFAULT_USER: aurora
      RABBITMQ_DEFAULT_PASS: aurora_dev_123
    healthcheck:
      test: ["CMD", "rabbitmq-diagnostics", "-q", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5
```

Ejecuta en tu terminal dentro de `~/labs/mensajeria/aurora-msg`:

```bash
test -f docker-compose.rabbitmq.yml && grep -q "rabbitmq-diagnostics" docker-compose.rabbitmq.yml && echo "Compose RabbitMQ listo"
```

Tienes RabbitMQ con UI de gestión y healthcheck listo para levantar en cualquier momento.

**Salida esperada:**
```text
Compose RabbitMQ listo
```

> **Trampa común:** Usar `guest/guest` en producción o exponer el puerto `15672` abierto a internet.

**Si algo falla:**
- **Nota:** En producción define credenciales rotadas en Secret Manager y habilita TLS (`amqps://`, puerto `5671`).

#### Ejercicio verificable 2
¿Qué garantiza habilitar *Publisher Confirms* en el productor de RabbitMQ?

**Respuesta esperada:** Que el broker confirme al productor que el mensaje fue recibido y persistido de forma segura, evitando pérdidas silenciosas por cortes de red

</details>

### Tema 3: ACK, NACK, Reject y Prefetch (QoS) en consumidores AMQP · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- jamás hacer `nack(requeue=true)` infinito sobre el mismo mensaje fallido: Previene bucles *Poison Pill*
- separar errores transitorios (bd ocupada -> reintento con retraso) de errores permanentes (json inválido -> dlq directa): Resiliencia limpia
- documentar la política amqp en `docs/rabbitmq-ack-qos.md`: Guía de producción

**Problema real:** Un mensaje malformado (`JSON corrupto`) recibe `NACK` con `requeue: true`, vuelve inmediatamente al frente de la cola y entra en un bucle infinito quemando el 100 % de CPU (*Poison Pill*).

#### Cómo funciona

```mermaid
flowchart LR
  Msg["Mensaje"] --> Proc{"¿Procesado OK?"}
  Proc -->|"Sí"| Ack["ACK (listo)"]
  Proc -->|"Error fatal"| Nack["NACK requeue=false -> DLX / DLQ"]
```

1. **Jamás hacer `NACK(requeue=true)` infinito sobre el mismo mensaje fallido:** Previene bucles *Poison Pill*.
2. **Separar errores transitorios (BD ocupada -> reintento con retraso) de errores permanentes (JSON inválido -> DLQ directa):** Resiliencia limpia.
3. **Documentar la política AMQP en `docs/rabbitmq-ack-qos.md`:** Guía de producción.

#### Conceptos clave
- **Poison Pill (Píldora venenosa):** Mensaje corrupto o inválido que hace fallar repetidamente a cualquier consumidor que intenta procesarlo, atascando la cola si se reencola sin límite.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/mensajeria/aurora-msg` y crea o actualiza `docs/rabbitmq-ack-qos.md`:

```markdown
# Política de consumo RabbitMQ
1. Manual ACK obligatorio tras persistir el resultado.
2. `prefetch` acotado (ej. 20) según capacidad de BD/CPU.
3. Errores permanentes -> `NACK(requeue=false)` hacia Dead Letter Exchange (DLX).
4. Quorum Queues en producción con `delivery-limit` configurado.
```

Ejecuta en tu terminal dentro de `~/labs/mensajeria/aurora-msg`:

```bash
test -f docs/rabbitmq-ack-qos.md && echo "Politica AMQP lista"
```

Con `delivery-limit` en Quorum Queues, RabbitMQ corta automáticamente cualquier bucle infinito de reintentos.

**Salida esperada:**
```text
Politica AMQP lista
```

**Trampa común:** Olvidar configurar un límite de entregas (`x-delivery-limit`) cuando permites `requeue: true`.

**Si algo falla:**
- **Dato experto:** En RabbitMQ existe un *consumer timeout* (30 min por defecto): si un consumidor retiene un mensaje sin ACK más de 30 min, el broker cierra el canal para liberar mensajes colgados.

#### Ejercicio verificable 3
¿Qué ocurre si un consumidor responde `NACK` con `requeue=true` ante un mensaje con JSON corrupto sin límite de reintentos?

**Respuesta esperada:** Se crea un bucle infinito (Poison Pill) que consume CPU y bloquea el procesamiento al volver a entregar el mismo mensaje roto una y otra vez

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Cómo enruta RabbitMQ: Producer -> Exchange -> Binding -> Queue**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **RabbitMQ (AMQP) paso a paso: Exchanges, Bindings, Colas y durabilidad** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un mensaje malformado falla infinitamente y bloquea la cola en bucle en lugar de derivarse a una *Dead Letter Queue* (DLQ) tras N reintentos.

#### Procedimiento recomendado antes de programar (RabbitMQ (AMQP) paso a paso: Exchanges, Bindings, Colas y durabilidad)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **RabbitMQ (AMQP) paso a paso: Exchanges, Bindings, Colas y durabilidad** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **RabbitMQ (AMQP) paso a paso: Exchanges, Bindings, Colas y durabilidad** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **RabbitMQ (AMQP) paso a paso: Exchanges, Bindings, Colas y durabilidad** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **RabbitMQ (AMQP) paso a paso: Exchanges, Bindings, Colas y durabilidad** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **RabbitMQ (AMQP) paso a paso: Exchanges, Bindings, Colas y durabilidad** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **RabbitMQ (AMQP) paso a paso: Exchanges, Bindings, Colas y durabilidad** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 1](/curso/mensajeria/1) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 3](/curso/mensajeria/3).
