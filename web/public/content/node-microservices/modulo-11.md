# Módulo 11: Mensajería avanzada: Outbox, consumidores idempotentes, Sagas y CQRS

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Mensajería avanzada: Outbox, consumidores idempotentes, Sagas y CQRS**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Transactional Outbox en Node: eliminar el problema de escritura dual**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Mensajería avanzada: Outbox, consumidores idempotentes, Sagas y CQRS**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
En microservicios con Node.js, la ligereza del proceso facilita escalar horizontalmente, pero exige disciplina estricta en **contratos de API**, correlación distribuida (`trace_id`), propagación de *timeouts* con `AbortController` y manejo elegante de apagado (*graceful shutdown*) para no cortar peticiones en vuelo. En este módulo aplicas exactamente ese principio al trabajar con **Mensajería avanzada: Outbox, consumidores idempotentes, Sagas y CQRS**.

**Ficha conceptual (las 5 preguntas clave para Mensajería avanzada: Outbox, consumidores idempotentes, Sagas y CQRS):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Mensajería avanzada: Outbox, consumidores idempotentes, Sagas y CQRS** dentro de `node-microservices`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Mensajería avanzada: Outbox, consumidores idempotentes, Sagas y CQRS** en proyectos de node microservices. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `node-microservices`. |
| **Por qué se aplica aquí** | Porque dominar **Mensajería avanzada: Outbox, consumidores idempotentes, Sagas y CQRS** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Mensajería avanzada: Outbox, consumidores idempotentes, Sagas y CQRS**. |


### Tema 1: Transactional Outbox en Node: eliminar el problema de escritura dual · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- insertar en `pedidos` y `outbox_eventos` dentro de `entransaccion`: Atomicidad 100 % garantizada por PostgreSQL
- publicar desde un worker asíncrono o cdc (debezium): Si el broker está caído, el evento espera seguro en tu BD
- marcar `publicado_en` tras confirmar `ack` del broker: Asegura entrega *at-least-once*

**Problema real:** El cliente ve su pedido creado pero el servicio de pagos jamás se entera porque Node murió justo antes de publicar en RabbitMQ/Kafka.

**Modelo mental:** Con **Transactional Outbox**, guardas el pedido Y el evento en la **misma transacción SQL** de PostgreSQL; luego un relay o Debezium lee la tabla `outbox` y publica al broker con reintento garantizado.

#### Cómo funciona

```mermaid
flowchart LR
  Tx["BEGIN -> INSERT pedidos + INSERT outbox -> COMMIT"] --> Relay["Outbox Relay / Debezium"]
  Relay --> Broker["Kafka / RabbitMQ"]
```

1. **Insertar en `pedidos` y `outbox_eventos` dentro de `enTransaccion`:** Atomicidad 100 % garantizada por PostgreSQL.
2. **Publicar desde un worker asíncrono o CDC (Debezium):** Si el broker está caído, el evento espera seguro en tu BD.
3. **Marcar `publicado_en` tras confirmar `ack` del broker:** Asegura entrega *at-least-once*.

#### Conceptos clave
- **Escritura dual (Dual Write):** Anti-patrón de escribir en dos sistemas distintos (BD + broker) sin atomicidad compartida.
- **Transactional Outbox:** Patrón que persiste los eventos salientes en una tabla de la misma transacción SQL antes de publicarlos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/node-microservices/aurora-node-ms` y crea o actualiza `node-pedidos/outbox.mjs`:

```js
import { enTransaccion } from './transaccion.mjs';
import { crearEventoPedidoCreado } from './eventos-pedido.mjs';

export async function crearPedidoConOutbox(pool, { pedidoId, clienteId, sku, cantidad, totalCentavos }) {
  const evento = crearEventoPedidoCreado({ pedidoId, sku, totalCentavos });
  return enTransaccion(pool, async (client) => {
    await client.query(
      'INSERT INTO pedidos (id, cliente_id, sku, cantidad, total_centavos) VALUES ($1,$2,$3,$4,$5)',
      [pedidoId, clienteId, sku, cantidad, totalCentavos]
    );
    await client.query(
      'INSERT INTO outbox_eventos (id, tipo, payload) VALUES ($1,$2,$3)',
      [evento.eventId, evento.tipo, JSON.stringify(evento)]
    );
    return evento;
  });
}
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
node --check node-pedidos/outbox.mjs
```

Observa cómo reutiliza exactamente `enTransaccion` (Módulo 4) y `crearEventoPedidoCreado` (Módulo 10) de tu carpeta viva.

**Salida esperada:**
```text
Sintaxis válida en outbox.mjs
```

> **Trampa común:** Publicar al broker dentro de la transacción SQL esperando confirmación: si luego la transacción hace `ROLLBACK`, emitiste un evento fantasma.

**Si algo falla:**
- **Tabla `outbox_eventos` crece demasiado:** Purga periódicamente filas ya publicadas con más de 7 días.

#### Ejercicio verificable 1
¿Cómo elimina el patrón Transactional Outbox el riesgo de perder eventos entre PostgreSQL y Kafka/RabbitMQ?

**Respuesta esperada:** Guardando el cambio de negocio y el evento saliente en una sola transacción atómica de PostgreSQL antes de publicarlo al broker

</details>

### Tema 2: Consumidores idempotentes y Dead Letter Queues (DLQ) · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- guardar `eventid` como clave primaria única: La base de datos impide duplicados incluso bajo concurrencia
- enviar a una dlq tras n fallos no recuperables: Un mensaje corrupto (*poison pill*) jamás debe bloquear infinitamente la cola
- solo confirmar `ack` después de completar la escritura: Evita perder mensajes si el proceso muere a mitad

**Problema real:** Un reintento de RabbitMQ procesa dos veces `PedidoCreado` y descuenta el doble de stock.

**Modelo mental:** Un consumidor idempotente anota cada `eventId` en una tabla `eventos_procesados (event_id PRIMARY KEY)` dentro de su propia transacción: si vuelve a llegar el mismo ID, lo ignora con calma y envía `ack`.

#### Cómo funciona

```mermaid
flowchart LR
  Msg["Evento (eventId)"] --> Dup{"¿Ya existe eventId?"}
  Dup -->|"Sí"| Ack["Ignorar y enviar ACK"]
  Dup -->|"No"| Run["Procesar + guardar eventId + ACK"]
```

1. **Guardar `eventId` como clave primaria única:** La base de datos impide duplicados incluso bajo concurrencia.
2. **Enviar a una DLQ tras N fallos no recuperables:** Un mensaje corrupto (*poison pill*) jamás debe bloquear infinitamente la cola.
3. **Solo confirmar `ack` después de completar la escritura:** Evita perder mensajes si el proceso muere a mitad.

#### Conceptos clave
- **Idempotencia:** Propiedad donde procesar el mismo mensaje 1 o N veces deja el sistema exactamente en el mismo estado final.
- **DLQ (Dead Letter Queue):** Cola aparte donde terminan los mensajes fallidos repetidamente para inspección y reproceso controlado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/node-microservices/aurora-node-ms` y crea o actualiza `node-pedidos/consumidor-idempotente.mjs`:

```js
export function crearConsumidorIdempotente(procesados = new Set()) {
  return async function manejar(evento, aplicar) {
    if (procesados.has(evento.eventId)) {
      return { estado: 'DUPLICADO_IGNORADO', eventId: evento.eventId };
    }
    await aplicar(evento);
    procesados.add(evento.eventId);
    return { estado: 'PROCESADO', eventId: evento.eventId };
  };
}
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
node --check node-pedidos/consumidor-idempotente.mjs
```

En producción respaldas `procesados` con la tabla SQL `eventos_procesados` dentro de la misma transacción que `aplicar(evento)`.

**Salida esperada:**
```text
Sintaxis válida en consumidor-idempotente.mjs
```

> **Trampa común:** Hacer `ack` automático al recibir el mensaje antes de procesarlo: si el proceso cae a mitad, el mensaje se pierde para siempre.

**Si algo falla:**
- **Cola detenida por un mensaje malformado:** Configura reintentos acotados (ej. 3) y enrutamiento automático a `pedidos.dlq`.

#### Ejercicio verificable 2
¿Qué ocurre si un consumidor no tiene Dead Letter Queue (DLQ) y recibe un mensaje corrupto que siempre lanza excepción?

**Respuesta esperada:** El mensaje se reintenta infinitamente bloqueando la partición o saturando el consumidor (poison pill)

</details>

### Tema 3: Sagas con compensaciones y cuándo aplicar CQRS · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- definir la compensación de cada paso antes de programar: Toda acción reversible necesita su opuesto idempotente
- elegir orquestación para flujos complejos de 3+ pasos: Hace visible en un solo lugar el estado exacto de cada compra
- adoptar cqrs solo cuando el modelo de lectura difiere drásticamente del de escritura: Evita complejidad prematura en CRUD simples

**Problema real:** Se reserva el stock, falla el pago con tarjeta y el stock queda retenido para siempre.

**Modelo mental:** Una **Saga** es un viaje con reservas separadas (vuelo + hotel): si cancelan el vuelo, ejecutas la acción compensatoria de cancelar el hotel. Y **CQRS** separa las consultas complejas en una vista optimizada cuando lectura y escritura escalan distinto.

#### Cómo funciona

```mermaid
flowchart LR
  S1["1. Crear Pedido"] --> S2["2. Reservar Stock"]
  S2 --> S3["3. Cobrar Pago"]
  S3 -->|"Pago rechazado"| Comp["Compensar: Liberar Stock + Cancelar Pedido"]
```

1. **Definir la compensación de cada paso antes de programar:** Toda acción reversible necesita su opuesto idempotente.
2. **Elegir orquestación para flujos complejos de 3+ pasos:** Hace visible en un solo lugar el estado exacto de cada compra.
3. **Adoptar CQRS solo cuando el modelo de lectura difiere drásticamente del de escritura:** Evita complejidad prematura en CRUD simples.

#### Conceptos clave
- **Saga:** Secuencia de transacciones locales coordinadas por eventos o un orquestador, con compensaciones ante fallos.
- **CQRS:** Separación del modelo de escritura (comandos) y el modelo de lectura (proyecciones optimizadas).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/node-microservices/aurora-node-ms` y crea o actualiza `node-pedidos/saga-pedido.mjs`:

```js
export function siguientePasoSaga(estado, evento) {
  const transiciones = {
    CREADO: { STOCK_RESERVADO: 'STOCK_OK', STOCK_FALLIDO: 'CANCELADO' },
    STOCK_OK: { PAGO_APROBADO: 'COMPLETADO', PAGO_RECHAZADO: 'COMPENSANDO_STOCK' },
    COMPENSANDO_STOCK: { STOCK_LIBERADO: 'CANCELADO' },
  };
  return transiciones[estado]?.[evento] ?? estado;
}
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
node --check node-pedidos/saga-pedido.mjs
```

Modelar la Saga como máquina de estados explícita hace imposible quedar en estados inválidos y trivial de probar con `node:test`.

**Salida esperada:**
```text
Sintaxis válida en saga-pedido.mjs
```

**Trampa común:** Implementar Event Sourcing + CQRS completo en todos los servicios por moda cuando una tabla normal con índices bastaba.

**Si algo falla:**
- **Compensación falla temporalmente:** Las compensaciones deben ser reintentables e idempotentes hasta completarse.

#### Ejercicio verificable 3
En una Saga `Pedido -> Reservar Stock -> Cobrar Pago`, ¿qué debe ocurrir si el pago es rechazado?

**Respuesta esperada:** Ejecutar la acción compensatoria de liberar el stock reservado y pasar el pedido a estado CANCELADO

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Transactional Outbox en Node: eliminar el problema de escritura dual**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Mensajería avanzada: Outbox, consumidores idempotentes, Sagas y CQRS** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Los logs se escriben en texto plano sin `correlationId`, haciendo imposible rastrear una petición a través de 4 servicios.

#### Procedimiento recomendado antes de programar (Mensajería avanzada: Outbox, consumidores idempotentes, Sagas y CQRS)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Mensajería avanzada: Outbox, consumidores idempotentes, Sagas y CQRS** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Mensajería avanzada: Outbox, consumidores idempotentes, Sagas y CQRS** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Mensajería avanzada: Outbox, consumidores idempotentes, Sagas y CQRS** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Mensajería avanzada: Outbox, consumidores idempotentes, Sagas y CQRS** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Mensajería avanzada: Outbox, consumidores idempotentes, Sagas y CQRS** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Mensajería avanzada: Outbox, consumidores idempotentes, Sagas y CQRS** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 10](/curso/node-microservices/10) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 12](/curso/node-microservices/12).
