# Módulo 7: Sagas, Outbox con CDC Debezium, replay e idempotencia en producción

> **Tu punto de partida real:** Llegas a la cima operativa de la mensajería distribuida. Aquí resuelves tres retos críticos de arquitectura real: coordinar transacciones de negocio entre múltiples servicios sin bloqueos distribuidos (**Sagas**), eliminar el fallo de escritura dual mediante **Transactional Outbox + Debezium CDC**, y ejecutar **replay** con trazabilidad **W3C `traceparent`** sin duplicar efectos.

> **De dónde venimos:** En el [Módulo 6: Schema Registry y Avro](/curso/mensajeria/6) cerraste *Registro local de esquemas con verificador automático de compatibilidad BACKWARD/FORWARD/FULL*. Ahora abres `~/labs/mensajeria/m7` dentro del proyecto **Pedidos orientados a eventos (RabbitMQ y Kafka)** para dar el siguiente paso lógico: **Sagas, Outbox con CDC Debezium, replay e idempotencia en producción**.

## Aprende construyendo

### Tema 1: Transacciones distribuidas sin 2PC: Sagas coreografiadas vs orquestadas y compensación · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar por qué el protocolo clásico **Two-Phase Commit (2PC)** no escala entre microservicios heterogéneos y APIs externas;
- diseñar una **Saga** separando pasos **compensables**, el paso **pivot** (punto de no retorno) y pasos **reintentables**;
- decidir con criterio entre una Saga **coreografiada** (eventos) y una **orquestada** (máquina de estados central).

> **Antes de seguir:** En un sistema distribuido no puedes abrir una transacción SQL única que abarque el servicio de Inventario, el servicio de Pagos y una pasarela externa como Stripe.

> **Problema real:** Un proceso de reserva descuenta stock en Inventario, cobra en Pagos y luego falla al emitir el billete en Aerolínea. Sin transacciones compensatorias, el cliente queda con el dinero cobrado y el stock bloqueado sin haber recibido su billete.

> **Modelo mental:** Una **Saga** es organizar una boda por pasos locales independientes en lugar de congelar a todos los proveedores a la vez: reservas salón (`T1`), reservas catering (`T2`) y pagas el depósito irreversible (**paso pivot `T3`**). Si `T2` falla después de `T1`, ejecutas la **acción compensatoria `C1`** (cancelar salón, no borrar el pasado sino crear una nueva transacción inversa). Tras cruzar el **pivot `T3`**, ya no se cancela: los pasos siguientes (`T4` enviar invitaciones) son **reintentables** hasta completarse.

#### Cómo funciona

```mermaid
flowchart LR
  T1["1. ReservarStock (Compensable)"] -->|"OK"| T2["2. CobrarTarjeta (Pivot)"]
  T2 -->|"Fallo"| C1["Compensar: LiberarStock"]
  T2 -->|"OK (Punto de no retorno)"| T3["3. ConfirmarEnvio (Reintentable hasta éxito)"]
```

1. **Coreografía vs Orquestación:** En **coreografía** cada servicio reacciona a eventos sin coordinador central (simple para 2–3 pasos); en **orquestación**, un coordinador explícito guarda el estado de la Saga y envía comandos secuenciales (mucho más legible y depurable cuando hay 4+ pasos y compensaciones).
2. **Compensación idempotente:** Toda acción compensatoria (`LiberarStock`, `ReembolsarPago`) debe ser también idempotente ante duplicados y contemplar qué pasa si llega antes de tiempo o repetida.
3. **Aislamiento sin bloqueo (*ACD sin I*):** Mientras corre una Saga, otros usuarios pueden ver estados intermedios (`PENDIENTE_PAGO`); usa estados explícitos en tus entidades para evitar lecturas inconsistentes.

#### Glosario del tema
- **Saga:** Secuencia de transacciones locales coordinadas por eventos o comandos donde cada paso anterior al punto pivot posee una transacción compensatoria para revertir su efecto en caso de fallo.
- **Paso Pivot:** Transacción local dentro de una Saga cuyo éxito marca el punto de no retorno: si falla se compensa hacia atrás, si triunfa se reintenta hacia adelante hasta finalizar.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pedidos orientados a eventos (RabbitMQ y Kafka)** · Carpeta `~/labs/mensajeria/m7` · Archivo/entorno terminal en `~/labs/mensajeria/m7` · Estado previo: arrancas limpio en `~/labs/mensajeria/m7` tras completar la preparación inicial del capítulo · Ejecución: `node - << 'EOF'`.

Implementa un orquestador de Saga determinista en Node.js con máquina de estados, paso pivot y compensación automática inversa cuando falla el cobro:

```bash
node - << 'EOF'
async function ejecutarSaga(pasos, simularFalloEn) {
  const ejecutados = [];
  for (const paso of pasos) {
    try {
      if (paso.nombre === simularFalloEn) throw new Error(`Fallo en ${paso.nombre}`);
      console.log(` -> Ejecutando ${paso.nombre}`);
      ejecutados.push(paso);
    } catch (err) {
      console.log(` !! ${err.message}. Iniciando compensación inversa...`);
      for (const p of [...ejecutados].reverse()) {
        if (p.compensar) console.log(` <- Compensando: ${p.compensar}`);
      }
      return 'SAGA_COMPENSADA';
    }
  }
  return 'SAGA_COMPLETADA';
}

const pasos = [
  { nombre: 'ReservarStock', compensar: 'LiberarStock' },
  { nombre: 'ReservarCupon', compensar: 'DevolverCupon' },
  { nombre: 'CobrarPago', compensar: null }, // Pivot
];

(async () => {
  console.log('Resultado caso fallo:', await ejecutarSaga(pasos, 'CobrarPago'));
  console.log('Resultado caso éxito:', await ejecutarSaga(pasos, null));
})();
EOF
```

> **Salida esperada:** Cuando falla `CobrarPago`, revierte en orden inverso exacto `DevolverCupon` y luego `LiberarStock` retornando `SAGA_COMPENSADA`; sin fallo retorna `SAGA_COMPLETADA`.

> **Trampa común:** Diseñar la compensación intentando hacer `DELETE` físico de la fila original o asumir que el paso compensatorio nunca falla: las compensaciones también pueden sufrir fallos transitorios y deben ejecutarse mediante cola reintentable e idempotente.

> **Si algo falla:**
> - **En coreografía nadie sabe en qué paso murió un pedido largo:** Migra a un **orquestador de Saga** con tabla `saga_instances(saga_id, state, updated_at)` para tener visibilidad inmediata de cada flujo en curso.

> **Dudas frecuentes:**
> - *¿Cómo evito que la compensación `LiberarStock` llegue antes de que se cree la reserva por desorden de mensajes?* Guarda un marcador de «reserva abortada/cancelada» si el `Liberar` llega primero, de modo que cuando llegue el `Reservar` retrasado se cancele inmediatamente (*Semantic Lock / Countermeasure*).

#### Ejercicio verificable 1
Dentro de una Saga, ¿qué nombre recibe el paso cuyo resultado decide si el flujo avanza definitivamente (solo reintentos hacia adelante) o dispara compensaciones hacia atrás?

**Respuesta esperada:** Paso pivot|transacción pivot|pivot
</details>

### Tema 2: Patrón Transactional Outbox y Change Data Capture (CDC) con Debezium sobre PostgreSQL WAL · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- demostrar por qué escribir en PostgreSQL y luego publicar a Kafka/RabbitMQ sufre el problema de **escritura dual (*Dual Write*)**;
- eliminar el Dual Write guardando el evento en una tabla **`outbox`** dentro de la **misma transacción ACID** del negocio;
- comparar publicación por *polling* frente a **Change Data Capture (CDC)** con **Debezium** leyendo el **WAL** de PostgreSQL.

> **Antes de seguir:** Hacer `await db.save(pedido); await kafka.send(evento);` parece funcionar el 99,9 % de las veces, hasta el día en que el proceso cae justo entre esas dos líneas dejando pedidos guardados sin eventos publicados (o eventos publicados cuya transacción SQL hizo `ROLLBACK`).

> **Problema real:** Un servicio guarda el pedido y lanza `kafka.send()` antes del `COMMIT`; el `COMMIT` falla por un deadlock. El resto de la empresa ya facturó y envió un pedido que no existe en tu base de datos.

> **Modelo mental:** El **Transactional Outbox** es meter la carta de aviso (`INSERT INTO outbox`) dentro del mismo sobre sellado (`BEGIN ... COMMIT`) que la actualización de tu negocio: o se guardan ambos en disco a la vez, o ninguno. Luego, **Debezium CDC** no bombardea tu tabla con `SELECT` cada 100 ms; lee directamente el **WAL (*Write-Ahead Log*)** de PostgreSQL como un lector silencioso del diario interno del motor y empuja cada fila nueva de `outbox` hacia Kafka con latencia de milisegundos.

#### Cómo funciona

```mermaid
flowchart LR
  App["App Backend"] -->|"1. BEGIN: UPDATE pedidos + INSERT INTO outbox -> COMMIT"| PG["PostgreSQL + WAL"]
  PG -->|"2. Lee stream WAL (sin carga extra de SELECT)"| Deb["Debezium Connector (EventRouter)"]
  Deb -->|"3. Publica evento hacia Kafka Topic"| Kafka["Kafka (At-Least-Once garantizado)"]
```

1. **Tabla `outbox` minimalista:** Columnas típicas: `id` (UUID = `eventId`), `aggregatetype` (ej. `Pedido`), `aggregateid` (clave de partición!), `type` (`PedidoPagado`), `payload` (JSONB) y `created_at`.
2. **Debezium `Outbox Event Router`:** Transforma automáticamente cada `INSERT` en `outbox` en un evento limpio enviado al topic `outbox.event.<aggregatetype>` usando `aggregateid` como `partition key` de Kafka.
3. **Protección crítica del disco (`max_slot_wal_keep_size`):** Un *replication slot* de PostgreSQL retiene segmentos WAL hasta que Debezium confirma lectura; si Debezium cae días y no limitas `max_slot_wal_keep_size`, **el WAL llenará el 100 % del disco de PostgreSQL y tumbará la base de datos**.

#### Glosario del tema
- **Dual Write:** Antipatrones donde una operación intenta modificar dos sistemas independientes sin transacción atómica compartida (ej. PostgreSQL + Kafka), arriesgando inconsistencia parcial.
- **Change Data Capture (CDC):** Técnica que captura en tiempo real inserciones/actualizaciones desde el log de transacciones de la base de datos (WAL en PostgreSQL) para emitir eventos hacia un broker.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pedidos orientados a eventos (RabbitMQ y Kafka)** · Carpeta `~/labs/mensajeria/m7` · Archivo/entorno terminal en `~/labs/mensajeria/m7` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/mensajeria/m7` · Ejecución: `python3 - << 'EOF'`.

Implementa el patrón Transactional Outbox en SQLite/SQL atómico demostrando que un fallo antes del `COMMIT` revierte simultáneamente el pedido y su evento outbox (cero eventos fantasma):

```bash
python3 - << 'EOF'
import json, sqlite3, uuid

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE pedidos (id TEXT PRIMARY KEY, estado TEXT)")
db.execute("CREATE TABLE outbox (id TEXT PRIMARY KEY, aggregate_id TEXT, event_type TEXT, payload TEXT)")

def crear_pedido_con_outbox(pedido_id, forzar_error=False):
    with db:
        db.execute("INSERT INTO pedidos VALUES (?, 'PAGADO')", (pedido_id,))
        db.execute(
            "INSERT INTO outbox VALUES (?, ?, ?, ?)",
            (str(uuid.uuid4()), pedido_id, "PedidoPagado", json.dumps({"pedidoId": pedido_id})),
        )
        if forzar_error:
            raise RuntimeError("Error antes de COMMIT")

try:
    crear_pedido_con_outbox("P-ROLLBACK", forzar_error=True)
except RuntimeError as e:
    print("Fallo capturado:", e)

crear_pedido_con_outbox("P-OK", forzar_error=False)
print("Pedidos guardados:", db.execute("SELECT * FROM pedidos").fetchall())
print("Outbox listo para CDC:", db.execute("SELECT aggregate_id, event_type FROM outbox").fetchall())
EOF
```

> **Salida esperada:** `P-ROLLBACK` desaparece tanto de `pedidos` como de `outbox`, mientras `P-OK` queda persistido atómicamente en ambas tablas listo para que Debezium CDC lo emita.

> **Trampa común:** Olvidar limpiar la tabla `outbox` (en polling) u olvidar configurar `max_slot_wal_keep_size` en PostgreSQL cuando usas Debezium CDC: en CDC puedes incluso borrar filas de `outbox` inmediatamente después de insertarlas (o particionar por día) porque Debezium ya capturó el `INSERT` en el WAL!

> **Si algo falla:**
> - **El disco de PostgreSQL crece sin parar aunque las tablas ocupan poco:** Revisa `SELECT slot_name, active, pg_wal_lsn_diff(pg_current_wal_lsn(), restart_lsn) FROM pg_replication_slots;` para detectar un conector Debezium caído reteniendo WAL.

> **Dudas frecuentes:**
> - *¿Cuándo usar un worker de polling sobre `outbox` frente a Debezium CDC?* El *polling* simple (cada 200–500 ms con `FOR UPDATE SKIP LOCKED`) es excelente para arrancar sin infraestructura Kafka Connect; Debezium brilla a alta escala al ofrecer latencia de milisegundos sin consultar tablas con `SELECT`.

#### Ejercicio verificable 2
¿Qué parámetro de configuración de PostgreSQL debes acotar para evitar que un conector Debezium caído retenga segmentos WAL indefinidamente hasta llenar el disco del servidor?

**Respuesta esperada:** max_slot_wal_keep_size
</details>

### Tema 3: Replay controlado de offsets en Kafka, observabilidad W3C `traceparent` y pruebas de caos · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- ejecutar un **replay controlado** de eventos en Kafka por fecha o offset sin duplicar efectos ni despertar alertas falsas;
- propagar el contexto de trazabilidad distribuida **W3C `traceparent`** a través de cabeceras del broker;
- diseñar una prueba básica de **caos en mensajería** (duplicados, reordenamiento y caída antes del ACK).

> **Antes de seguir:** En arquitectura asíncrona, la petición HTTP original terminó hace segundos; si no propagas el identificador de traza dentro de las cabeceras del mensaje, tus logs quedan partidos en islas incomunicables.

> **Problema real:** Un consumidor tuvo un bug silencioso durante 3 horas y necesita hacer *replay* de los eventos desde las `09:00`. Al reiniciar offsets hacia atrás, envía 10.000 correos repetidos a clientes que ya recibieron el primero, y además nadie logra rastrear qué petición HTTP original disparó cada error en el worker.

> **Modelo mental:** Propagar **`traceparent`** en las cabeceras del mensaje es ponerle un código de seguimiento GPS a cada caja que viaja entre almacenes: aunque pase por PostgreSQL -> Outbox -> Debezium -> Kafka -> 3 Workers, en Grafana/Jaeger ves la línea temporal completa unida. Y hacer **replay seguro** exige tener consumidores idempotentes (o activar un modo *dry-run / proyección* cuando reconstruyes vistas de lectura sin disparar efectos externos).

#### Cómo funciona

```mermaid
flowchart LR
  HTTP["API (traceparent: 00-4bf9...-01)"] -->|"Guarda en Outbox con header"| Kafka["Kafka Topic (header traceparent)"]
  Kafka -->|"Extrae contexto W3C y crea Span hijo"| Worker["Worker (Logs + Trazas unidas)"]
  Admin["Replay por timestamp (kafka-consumer-groups --reset-offsets)"] -->|"Reprocesa ventana exacta"| Worker
```

1. **Trazabilidad W3C `traceparent`:** Extrae `traceparent` (formato `00-<traceId>-<spanId>-01`) al recibir HTTP, guárdalo en la tabla `outbox` y emítelo como cabecera en Kafka/RabbitMQ; el consumidor lo restaura como padre de su propio *Span*.
2. **Replay quirúrgico en Kafka:** Detén primero el Consumer Group, verifica `--dry-run` con `kafka-consumer-groups --reset-offsets --to-datetime ...` y reactiva los workers controlando efectos secundarios externos (correos/pagos) con idempotencia o bandera de reconstrucción.
3. **Pruebas de caos antes de producción:** Verifica automáticamente tu flujo inyectando 3 fallos reales: entrega duplicada del mismo `eventId`, mensajes desordenados y muerte del proceso justo entre el `COMMIT` y el `ACK`.

#### Glosario del tema
- **W3C `traceparent`:** Estándar de cabecera (`00-traceId-parentId-flags`) que propaga el identificador único de una traza distribuida entre procesos síncronos y asíncronos.
- **Replay de offsets:** Operación administrativa en Kafka que retrocede el puntero de lectura de un Consumer Group hacia un offset o marca temporal pasada para reprocesar eventos retenidos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pedidos orientados a eventos (RabbitMQ y Kafka)** · Carpeta `~/labs/mensajeria/m7` · Archivo/entorno terminal en `~/labs/mensajeria/m7` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/mensajeria/m7` · Ejecución: `node - << 'EOF'`.

Ejecuta en Node.js una suite de verificación de caos + propagación W3C `traceparent` que comprueba la trazabilidad de punta a punta y la supervivencia ante duplicados y reordenamiento:

```bash
node - << 'EOF'
const crypto = require('node:crypto');

function nuevoTraceparent() {
  const traceId = crypto.randomBytes(16).toString('hex');
  const spanId = crypto.randomBytes(8).toString('hex');
  return `00-${traceId}-${spanId}-01`;
}

function spanHijo(parentHeader) {
  const [, traceId, parentSpanId] = parentHeader.split('-');
  const childSpanId = crypto.randomBytes(8).toString('hex');
  return { traceId, parentSpanId, spanId: childSpanId, header: `00-${traceId}-${childSpanId}-01` };
}

// Prueba de caos: duplicado + entrega fuera de orden por versión de agregado
const estadoPedido = new Map();
const procesados = new Set();

function consumirConCaos(msg) {
  if (procesados.has(msg.eventId)) return 'IGNORADO_DUPLICADO';
  const actual = estadoPedido.get(msg.pedidoId) || { version: 0, estado: 'NUEVO' };
  if (msg.version <= actual.version) {
    procesados.add(msg.eventId);
    return 'IGNORADO_OBSOLETO';
  }
  procesados.add(msg.eventId);
  estadoPedido.set(msg.pedidoId, { version: msg.version, estado: msg.estado });
  return `APLICADO_v${msg.version}`;
}

const tpApi = nuevoTraceparent();
const trazaWorker = spanHijo(tpApi);
console.log('Mismo traceId propagado:', tpApi.split('-')[1] === trazaWorker.traceId);

const eventosCaos = [
  { eventId: 'e2', pedidoId: 'P-9', version: 2, estado: 'ENVIADO' },
  { eventId: 'e2', pedidoId: 'P-9', version: 2, estado: 'ENVIADO' }, // Duplicado
  { eventId: 'e1', pedidoId: 'P-9', version: 1, estado: 'PAGADO' },  // Llegó tarde (desordenado)
];
console.log('Caos:', eventosCaos.map(consumirConCaos), '| Estado final:', estadoPedido.get('P-9'));
EOF
```

> **Salida esperada:** Confirma `Mismo traceId propagado: true`, procesa `APLICADO_v2`, ignora el duplicado (`IGNORADO_DUPLICADO`), ignora el evento retrasado (`IGNORADO_OBSOLETO`) y conserva intacto el estado más reciente `{ version: 2, estado: 'ENVIADO' }`.

> **Trampa común:** Ejecutar `kafka-consumer-groups --reset-offsets --to-earliest --execute` mientras las instancias consumidoras siguen encendidas: Kafka rechaza el cambio (o peor, el grupo activo vuelve a hacer commit de los offsets viejos encima). Detén primero el Consumer Group.

> **Si algo falla:**
> - **Los spans en OpenTelemetry aparecen desconectados entre productor y consumidor:** Verifica que inyectaste `traceparent` dentro de los `headers` del mensaje en Outbox/Kafka y que el consumidor extrae esos headers en vez de iniciar una traza raíz nueva.

> **Dudas frecuentes:**
> - *¿Puedo reintentar un replay de Kafka solo para recalcular estadísticas sin volver a enviar correos?* Sí: usa un `group.id` nuevo temporal para la proyección de datos o separa el consumidor de analítica del consumidor de notificaciones en grupos distintos.

#### Ejercicio verificable 3
Antes de ejecutar `kafka-consumer-groups --reset-offsets --execute` sobre un Consumer Group de producción, ¿qué condición operativa es obligatoria respecto a las instancias consumidoras de ese grupo?

**Respuesta esperada:** Que estén detenidas|detener todos los consumidores del grupo
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra la ruta completa de mensajería y eventos verificando:
1. Que tus flujos multi-servicio largos usan Sagas explícitas con paso pivot y compensaciones idempotentes.
2. Que eliminaste escrituras duales aplicando **Transactional Outbox + Debezium CDC** con cota `max_slot_wal_keep_size` en PostgreSQL.
3. Que propagas cabeceras `traceparent` en cada mensaje y tus consumidores superan pruebas de duplicados y desorden antes de salir a producción.

> **Hacia dónde vamos:** ¡Ruta completada de cero a experto! Con *Orquestador de Saga compensable, diseño Outbox + CDC acotado y plan de replay observable* cierras el proyecto integral **Pedidos orientados a eventos (RabbitMQ y Kafka)** en `~/labs/mensajeria`, listo para demostrarlo con pruebas reproducibles y portafolio profesional.
