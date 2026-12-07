# Módulo 4: Garantías de entrega e Idempotencia: sobrevivir a mensajes duplicados

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Garantías de entrega e Idempotencia: sobrevivir a mensajes duplicados**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **At-most-once vs At-least-once vs Exactly-once (la verdad sin mitos)**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Garantías de entrega e Idempotencia: sobrevivir a mensajes duplicados**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Los sistemas de mensajería asíncrona desacoplan productores y consumidores en el tiempo y en capacidad de carga mediante colas o *topics* persistentes. En entornos distribuidos la red falla y reintenta: por eso la garantía realista suele ser **at-least-once**, haciendo obligatoria la **idempotencia** en los consumidores y el uso de *Dead Letter Queues*. En este módulo aplicas exactamente ese principio al trabajar con **Garantías de entrega e Idempotencia: sobrevivir a mensajes duplicados**.

**Ficha conceptual (las 5 preguntas clave para Garantías de entrega e Idempotencia: sobrevivir a mensajes duplicados):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Garantías de entrega e Idempotencia: sobrevivir a mensajes duplicados** dentro de `mensajeria`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Garantías de entrega e Idempotencia: sobrevivir a mensajes duplicados** en proyectos de mensajeria. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `mensajeria`. |
| **Por qué se aplica aquí** | Porque dominar **Garantías de entrega e Idempotencia: sobrevivir a mensajes duplicados** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Garantías de entrega e Idempotencia: sobrevivir a mensajes duplicados**. |


### Tema 1: At-most-once vs At-least-once vs Exactly-once (la verdad sin mitos) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- asumir siempre que cualquier mensaje puede llegar 2 o más veces: Regla universal de sistemas distribuidos
- diseñar operaciones naturalmente idempotentes (`set estado = "pagado"`) o usar una tabla de mensajes procesados (`inbox`): Dos estrategias complementarias
- implementar deduplicación por `messageid` en `src/08_consumidor_idempotente.mjs`: Verás el segundo envío ignorado limpiamente

**Problema real:** Un cliente recibe un doble cobro porque el consumidor de pagos no estaba preparado para recibir el mismo mensaje dos veces.

**Modelo mental:** Existen 3 garantías: **At-most-once** (puede perder mensajes, nunca duplica), **At-least-once** (nunca pierde, **puede duplicar**) y **Exactly-once** efectivo (que en la práctica se logra combinando **At-least-once + Consumidor Idempotente**).

#### Cómo funciona

```mermaid
flowchart LR
  ALO["Entrega At-least-once (Broker)"] --> Idemp["+ Consumidor Idempotente (BD)"] --> Eff["= Procesamiento Efectivo Exactamente Una Vez"]
```

1. **Asumir SIEMPRE que cualquier mensaje puede llegar 2 o más veces:** Regla universal de sistemas distribuidos.
2. **Diseñar operaciones naturalmente idempotentes (`SET estado = "PAGADO"`) o usar una tabla de mensajes procesados (`inbox`):** Dos estrategias complementarias.
3. **Implementar deduplicación por `messageId` en `src/08_consumidor_idempotente.mjs`:** Verás el segundo envío ignorado limpiamente.

#### Conceptos clave
- **At-least-once:** Garantía de entrega donde ningún mensaje se pierde, pero ante fallos de red o reinicios un mismo mensaje puede entregarse más de una vez.
- **Idempotencia:** Propiedad de una operación por la cual aplicarla 1 vez o 5 veces con la misma clave produce exactamente el mismo estado final sin efectos duplicados.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/mensajeria/aurora-msg` y crea o actualiza `src/08_consumidor_idempotente.mjs`:

```js
const procesados = new Set();
const saldos = { ana: 100 };

export function procesarCargo(msg) {
  if (procesados.has(msg.messageId)) {
    return { aplicado: false, motivo: 'DUPLICADO_IGNORADO', saldo: saldos[msg.cliente] };
  }
  saldos[msg.cliente] -= msg.monto;
  procesados.add(msg.messageId);
  return { aplicado: true, saldo: saldos[msg.cliente] };
}

const evento = { messageId: 'msg-900', cliente: 'ana', monto: 30 };
console.log('1er intento:', procesarCargo(evento));
console.log('2do intento (duplicado):', procesarCargo(evento));
```

Ejecuta en tu terminal dentro de `~/labs/mensajeria/aurora-msg`:

```bash
node src/08_consumidor_idempotente.mjs
```

El primer intento descuenta 30 (saldo 70); el duplicado detecta `msg-900` y deja el saldo intacto en 70.

**Salida esperada:**
```text
1er intento: { aplicado: true, saldo: 70 }
2do intento (duplicado): { aplicado: false, motivo: 'DUPLICADO_IGNORADO', saldo: 70 }
```

> **Trampa común:** Guardar `procesados` solo en un `Set` de memoria RAM en producción: al reiniciar el contenedor, el `Set` se vacía y el duplicado se cobra dos veces.

**Si algo falla:**
- **En producción (Inbox Pattern):** Guarda `message_id PRIMARY KEY` en la **misma transacción SQL** que actualiza `saldos` (`BEGIN; INSERT INTO inbox(message_id)...; UPDATE cuentas...; COMMIT;`).

#### Ejercicio verificable 1
¿Cómo logras un efecto «exactamente una vez» al consumir un mensaje y actualizar una base de datos SQL externa?

**Respuesta esperada:** Combinando entrega at-least-once del broker con una tabla de deduplicación (Inbox con message_id UNIQUE) actualizada dentro de la misma transacción SQL que el cambio de negocio

</details>

### Tema 2: Patrón Inbox y manejo de eventos fuera de orden (versionado optimista) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- añadir `version` o `updatedat` monotónico a eventos de estado: Protege contra regresiones de estado
- combinar `inbox(message_id)` + comprobación `version > actual`: Resiste duplicados Y reordenamientos
- probar la guarda de versión en `src/09_orden_versiones.mjs`: Verificación ejecutable directa

**Problema real:** Un evento atrasado `pedido.pendiente (v1)` sobrescribe a `pedido.pagado (v2)` regresando el pedido hacia atrás.

**Modelo mental:** Incluye un número de secuencia o versión (`version: 2`) en el evento y actualiza tu tabla solo si la nueva versión es estrictamente mayor: `UPDATE pedidos SET estado=$1, version=$2 WHERE id=$3 AND version < $2`.

#### Cómo funciona

```mermaid
flowchart LR
  E2["Evento v2 (pagado)"] --> BD["BD guarda version=2"]
  E1["Evento atrasado v1 (pendiente)"] --> Chk{"¿1 > 2?"} -->|"No"| Ign["Descartado sin corromper estado"]
```

1. **Añadir `version` o `updatedAt` monotónico a eventos de estado:** Protege contra regresiones de estado.
2. **Combinar `inbox(message_id)` + comprobación `version > actual`:** Resiste duplicados Y reordenamientos.
3. **Probar la guarda de versión en `src/09_orden_versiones.mjs`:** Verificación ejecutable directa.

#### Conceptos clave
- **Inbox Pattern:** Patrón que persiste los `messageId` recibidos en una tabla transaccional de la propia BD del consumidor para garantizar procesamiento idempotente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/mensajeria/aurora-msg` y crea o actualiza `src/09_orden_versiones.mjs`:

```js
const estado = { id: 'PED-1', status: 'NUEVO', version: 0 };
function aplicarEvento(ev) {
  if (ev.version <= estado.version) return 'IGNORADO_OBSOLETO';
  estado.status = ev.status;
  estado.version = ev.version;
  return 'APLICADO';
}
console.log('v2:', aplicarEvento({ version: 2, status: 'PAGADO' }), estado);
console.log('v1 atrasado:', aplicarEvento({ version: 1, status: 'PENDIENTE' }), estado);
```

Ejecuta en tu terminal dentro de `~/labs/mensajeria/aurora-msg`:

```bash
node src/09_orden_versiones.mjs
```

Aunque el evento `v1` llegó tarde, no logra degradar el estado `PAGADO (v2)`.

**Salida esperada:**
```text
v2: APLICADO { id: 'PED-1', status: 'PAGADO', version: 2 }
v1 atrasado: IGNORADO_OBSOLETO { id: 'PED-1', status: 'PAGADO', version: 2 }
```

> **Trampa común:** Sobrescribir el registro ciegamente con cada mensaje recibido sin comprobar su versión o transición válida de máquina de estados.

**Si algo falla:**
- **Nota:** Además valida transiciones válidas (ej. un pedido `ENTREGADO` nunca puede volver a `PENDIENTE`).

#### Ejercicio verificable 2
¿Cómo proteges a un consumidor frente a un evento atrasado (versión 1) que llega después de haber procesado la versión 2 de la misma entidad?

**Respuesta esperada:** Guardando la versión actual de la entidad en BD y aplicando actualizaciones solo cuando la versión del evento sea estrictamente mayor que la almacenada

</details>

### Tema 3: Consistencia eventual explicada con claridad a negocio y frontend · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- responder `202 accepted` cuando un flujo continúa de forma asíncrona: Contrato HTTP honesto con el cliente
- diseñar estados explícitos de negocio (`recibido -> pagando -> confirmado`): El usuario siempre ve progreso real
- documentar la guía ux de consistencia eventual en `docs/consistencia-eventual.md`: Alinea producto, frontend y backend

**Problema real:** El frontend recarga de inmediato `/facturas/PED-1` tras el `POST /pedidos`, recibe `404` y muestra una pantalla roja de error.

**Modelo mental:** **Consistencia eventual** significa que todos los servicios convergen al mismo estado en milisegundos/segundos. El frontend debe acompañarla devolviendo `202 Accepted`, mostrando estado «Procesando factura...» y actualizando por polling/WebSocket/SSE.

#### Cómo funciona

```mermaid
flowchart LR
  UI["Frontend"] -->|"POST /pedidos"| API["202 Accepted (id=PED-1, estado=PROCESANDO)"]
  API -.->|"Async 200ms"| Worker["Factura lista"]
  UI -->|"SSE / Polling"| Ready["Muestra botón Descargar PDF"]
```

1. **Responder `202 Accepted` cuando un flujo continúa de forma asíncrona:** Contrato HTTP honesto con el cliente.
2. **Diseñar estados explícitos de negocio (`RECIBIDO -> PAGANDO -> CONFIRMADO`):** El usuario siempre ve progreso real.
3. **Documentar la guía UX de consistencia eventual en `docs/consistencia-eventual.md`:** Alinea producto, frontend y backend.

#### Conceptos clave
- **Consistencia eventual:** Modelo en el que los cambios en un sistema distribuido se propagan de forma asíncrona y todas las réplicas/servicios convergen al estado final tras un breve lapso.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/mensajeria/aurora-msg` y crea o actualiza `docs/consistencia-eventual.md`:

```markdown
# Guía de Consistencia Eventual — Tienda Aurora
1. Retornar `202 Accepted` con identificador de seguimiento y estado inicial.
2. Mostrar estados intermedios amigables en UI («Confirmando pago...»).
3. Notificar finalización con SSE, WebSockets o polling con backoff.
```

Ejecuta en tu terminal dentro de `~/labs/mensajeria/aurora-msg`:

```bash
test -f docs/consistencia-eventual.md && echo "Guia consistencia eventual lista"
```

Evitas el 90 % de frustraciones de usuarios en aplicaciones orientadas a eventos.

**Salida esperada:**
```text
Guia consistencia eventual lista
```

**Trampa común:** Asumir que porque publicaste un evento en la línea 10, en la línea 11 la base de datos del otro microservicio ya se actualizó.

**Si algo falla:**
- **Cuándo NO usar consistencia eventual:** Para reservar el último asiento de un avión o comprobar saldo disponible inmediato dentro del mismo servicio propietario (ahí usas consistencia fuerte ACID local).

#### Ejercicio verificable 3
¿Qué código de estado HTTP representa correctamente que una API aceptó una petición para procesarla de forma asíncrona en segundo plano?

**Respuesta esperada:** 202 Accepted

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **At-most-once vs At-least-once vs Exactly-once (la verdad sin mitos)**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Garantías de entrega e Idempotencia: sobrevivir a mensajes duplicados** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un productor reintenta enviar el mismo evento por timeout sin clave de idempotencia y el consumidor cobra dos veces al cliente.

#### Procedimiento recomendado antes de programar (Garantías de entrega e Idempotencia: sobrevivir a mensajes duplicados)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Garantías de entrega e Idempotencia: sobrevivir a mensajes duplicados** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Garantías de entrega e Idempotencia: sobrevivir a mensajes duplicados** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Garantías de entrega e Idempotencia: sobrevivir a mensajes duplicados** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Garantías de entrega e Idempotencia: sobrevivir a mensajes duplicados** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Garantías de entrega e Idempotencia: sobrevivir a mensajes duplicados** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Garantías de entrega e Idempotencia: sobrevivir a mensajes duplicados** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 3](/curso/mensajeria/3) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 5](/curso/mensajeria/5).
