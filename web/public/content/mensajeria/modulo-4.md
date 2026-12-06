# Módulo 4: Garantías de entrega e Idempotencia: sobrevivir a mensajes duplicados

> **De dónde venimos:** En el [Módulo 3: Apache Kafka esencial](/curso/mensajeria/3) dejaste listo en `~/labs/mensajeria/aurora-msg`: *Simulador ejecutable de particionado determinista y offsets de Kafka en src/07_kafka_particiones.mjs*. Seguimos trabajando dentro de **la misma carpeta `~/labs/mensajeria/aurora-msg`** de **Tienda Aurora Mensajería (aurora-msg)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Garantías de entrega e Idempotencia: sobrevivir a mensajes duplicados**.

## Aprende construyendo

### Tema 1: At-most-once vs At-least-once vs Exactly-once (la verdad sin mitos) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- asumir siempre que cualquier mensaje puede llegar 2 o más veces: Regla universal de sistemas distribuidos
- diseñar operaciones naturalmente idempotentes (`set estado = "pagado"`) o usar una tabla de mensajes procesados (`inbox`): Dos estrategias complementarias
- implementar deduplicación por `messageid` en `src/08_consumidor_idempotente.mjs`: Verás el segundo envío ignorado limpiamente

> **Antes de empezar:** En redes reales, un consumidor puede cobrar un pedido, guardar en BD y perder la conexión justo antes de enviar `ACK` al broker. El broker reenviará el mismo mensaje.

> **Problema real:** Un cliente recibe un doble cobro porque el consumidor de pagos no estaba preparado para recibir el mismo mensaje dos veces.

> **Modelo mental:** Existen 3 garantías: **At-most-once** (puede perder mensajes, nunca duplica), **At-least-once** (nunca pierde, **puede duplicar**) y **Exactly-once** efectivo (que en la práctica se logra combinando **At-least-once + Consumidor Idempotente**).

#### Cómo funciona

```mermaid
flowchart LR
  ALO["Entrega At-least-once (Broker)"] --> Idemp["+ Consumidor Idempotente (BD)"] --> Eff["= Procesamiento Efectivo Exactamente Una Vez"]
```

1. **Asumir SIEMPRE que cualquier mensaje puede llegar 2 o más veces:** Regla universal de sistemas distribuidos.
2. **Diseñar operaciones naturalmente idempotentes (`SET estado = "PAGADO"`) o usar una tabla de mensajes procesados (`inbox`):** Dos estrategias complementarias.
3. **Implementar deduplicación por `messageId` en `src/08_consumidor_idempotente.mjs`:** Verás el segundo envío ignorado limpiamente.

#### Glosario del tema
- **At-least-once:** Garantía de entrega donde ningún mensaje se pierde, pero ante fallos de red o reinicios un mismo mensaje puede entregarse más de una vez.
- **Idempotencia:** Propiedad de una operación por la cual aplicarla 1 vez o 5 veces con la misma clave produce exactamente el mismo estado final sin efectos duplicados.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Mensajería (aurora-msg)** · Carpeta única `~/labs/mensajeria/aurora-msg` · Archivo que creas o editas ahora: `src/08_consumidor_idempotente.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/mensajeria/aurora-msg`: `src/02_sobre_mensaje.mjs` · Comando para probarlo: `node src/08_consumidor_idempotente.mjs`.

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

> **Salida esperada:**
> ```text
> 1er intento: { aplicado: true, saldo: 70 }
> 2do intento (duplicado): { aplicado: false, motivo: 'DUPLICADO_IGNORADO', saldo: 70 }
> ```

> **Trampa común:** Guardar `procesados` solo en un `Set` de memoria RAM en producción: al reiniciar el contenedor, el `Set` se vacía y el duplicado se cobra dos veces.

> **Si algo falla:**
> - **En producción (Inbox Pattern):** Guarda `message_id PRIMARY KEY` en la **misma transacción SQL** que actualiza `saldos` (`BEGIN; INSERT INTO inbox(message_id)...; UPDATE cuentas...; COMMIT;`).

> **Dudas frecuentes:**
> - *¿Qué hace Kafka Transactions (EOS)?* Garantiza exactamente-una-vez solo **dentro de Kafka** (consume-transform-produce de tópico a tópico); cuando escribes en una BD externa (PostgreSQL, Stripe), sigues necesitando idempotencia.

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

> **Antes de empezar:** A veces dos eventos sobre la misma entidad llegan en orden invertido si provienen de distintas fuentes o reintentos.

> **Problema real:** Un evento atrasado `pedido.pendiente (v1)` sobrescribe a `pedido.pagado (v2)` regresando el pedido hacia atrás.

> **Modelo mental:** Incluye un número de secuencia o versión (`version: 2`) en el evento y actualiza tu tabla solo si la nueva versión es estrictamente mayor: `UPDATE pedidos SET estado=$1, version=$2 WHERE id=$3 AND version < $2`.

#### Cómo funciona

```mermaid
flowchart LR
  E2["Evento v2 (pagado)"] --> BD["BD guarda version=2"]
  E1["Evento atrasado v1 (pendiente)"] --> Chk{"¿1 > 2?"} -->|"No"| Ign["Descartado sin corromper estado"]
```

1. **Añadir `version` o `updatedAt` monotónico a eventos de estado:** Protege contra regresiones de estado.
2. **Combinar `inbox(message_id)` + comprobación `version > actual`:** Resiste duplicados Y reordenamientos.
3. **Probar la guarda de versión en `src/09_orden_versiones.mjs`:** Verificación ejecutable directa.

#### Glosario del tema
- **Inbox Pattern:** Patrón que persiste los `messageId` recibidos en una tabla transaccional de la propia BD del consumidor para garantizar procesamiento idempotente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Mensajería (aurora-msg)** · Carpeta única `~/labs/mensajeria/aurora-msg` · Archivo que creas o editas ahora: `src/09_orden_versiones.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/mensajeria/aurora-msg`: `src/08_consumidor_idempotente.mjs` · Comando para probarlo: `node src/09_orden_versiones.mjs`.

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

> **Salida esperada:**
> ```text
> v2: APLICADO { id: 'PED-1', status: 'PAGADO', version: 2 }
> v1 atrasado: IGNORADO_OBSOLETO { id: 'PED-1', status: 'PAGADO', version: 2 }
> ```

> **Trampa común:** Sobrescribir el registro ciegamente con cada mensaje recibido sin comprobar su versión o transición válida de máquina de estados.

> **Si algo falla:**
> - **Nota:** Además valida transiciones válidas (ej. un pedido `ENTREGADO` nunca puede volver a `PENDIENTE`).

> **Dudas frecuentes:**
> - *¿Debo guardar los registros de la tabla `inbox` para siempre?* No: basta con una política de limpieza (TTL de 7 a 30 días, mayor que la retención del broker/reintentos).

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

> **Antes de empezar:** En un sistema asíncrono, durante 150 milisegundos después de crear un pedido, el historial del cliente puede todavía no mostrar la factura generada.

> **Problema real:** El frontend recarga de inmediato `/facturas/PED-1` tras el `POST /pedidos`, recibe `404` y muestra una pantalla roja de error.

> **Modelo mental:** **Consistencia eventual** significa que todos los servicios convergen al mismo estado en milisegundos/segundos. El frontend debe acompañarla devolviendo `202 Accepted`, mostrando estado «Procesando factura...» y actualizando por polling/WebSocket/SSE.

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

#### Glosario del tema
- **Consistencia eventual:** Modelo en el que los cambios en un sistema distribuido se propagan de forma asíncrona y todas las réplicas/servicios convergen al estado final tras un breve lapso.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Mensajería (aurora-msg)** · Carpeta única `~/labs/mensajeria/aurora-msg` · Archivo que creas o editas ahora: `docs/consistencia-eventual.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/mensajeria/aurora-msg`: `docs/` · Comando para probarlo: `test -f docs/consistencia-eventual.md && echo "Guia consistencia eventual lista"`.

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

> **Salida esperada:**
> ```text
> Guia consistencia eventual lista
> ```

> **Trampa común:** Asumir que porque publicaste un evento en la línea 10, en la línea 11 la base de datos del otro microservicio ya se actualizó.

> **Si algo falla:**
> - **Cuándo NO usar consistencia eventual:** Para reservar el último asiento de un avión o comprobar saldo disponible inmediato dentro del mismo servicio propietario (ahí usas consistencia fuerte ACID local).

> **Dudas frecuentes:**
> - *¿Qué es Read-Your-Own-Writes?* Mostrar al usuario el dato que acaba de crear desde la respuesta o caché local mientras las vistas secundarias terminan de sincronizarse.

#### Ejercicio verificable 3
¿Qué código de estado HTTP representa correctamente que una API aceptó una petición para procesarla de forma asíncrona en segundo plano?

**Respuesta esperada:** 202 Accepted

</details>

> **Hacia dónde vamos:** Ya tienes listo *Consumidor idempotente con tabla/registro de mensajes procesados en src/08_consumidor_idempotente.mjs* dentro de `~/labs/mensajeria/aurora-msg`. En el [Módulo 5: Retries y DLQ](/curso/mensajeria/5) continuaremos sobre estos mismos archivos para avanzar a **Manejo de errores: Retries, Backoff exponencial con Jitter y Dead Letter Queues (DLQ)**.
