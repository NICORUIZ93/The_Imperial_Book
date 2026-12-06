# Módulo 7: Patrón Transactional Outbox y CDC (Debezium): adiós al Dual-Write Problem

> **De dónde venimos:** En el [Módulo 6: Contratos y Schemas](/curso/mensajeria/6) dejaste listo en `~/labs/mensajeria/aurora-msg`: *Validador de contratos de eventos y prueba de compatibilidad hacia atrás en src/12_contratos.mjs*. Seguimos trabajando dentro de **la misma carpeta `~/labs/mensajeria/aurora-msg`** de **Tienda Aurora Mensajería (aurora-msg)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Patrón Transactional Outbox y CDC (Debezium): adiós al Dual-Write Problem**.

## Aprende construyendo

### Tema 1: El problema del Dual-Write: por qué «guardar en BD y luego publicar» falla · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- reconocer el **dual-write problem** cada vez que un código toca una bd y un broker en pasos separados: Fallo clásico que solo aparece bajo carga o reinicios
- guardar el evento en una tabla `outbox` **dentro de la misma transacción sql** que guarda el pedido: O se guardan ambos, o no se guarda ninguno (atomicidad ACID)
- dejar que un proceso separado (**relay** o **debezium cdc**) publique los registros de `outbox` al broker: Garantiza entrega *at-least-once* sin pérdida

> **Antes de empezar:** Supón que tu código hace: 1) `INSERT INTO pedidos` (éxito) y 2) `broker.publish("pedido.creado")` (falla la red o el contenedor se cae justo entre ambas líneas).

> **Problema real:** El pedido quedó cobrado en la base de datos, pero nunca se publicó el evento: ¡el cliente pagó y jamás le enviaron el producto!

> **Modelo mental:** No existe una transacción mágica rápida que abarque PostgreSQL y Kafka al mismo tiempo (evita 2PC/XA distribuidos por ser lentos y frágiles). La solución industrial estándar es el **Transactional Outbox**.

#### Cómo funciona

```mermaid
flowchart LR
  Bad["1. INSERT BD (OK) -> CRASH -> 2. Publish Broker (PERDIDO!)"] -.-> Good["1 Transacción ACID: INSERT pedidos + INSERT outbox"]
```

1. **Reconocer el **Dual-Write Problem** cada vez que un código toca una BD y un broker en pasos separados:** Fallo clásico que solo aparece bajo carga o reinicios.
2. **Guardar el evento en una tabla `outbox` **dentro de la misma transacción SQL** que guarda el pedido:** O se guardan ambos, o no se guarda ninguno (atomicidad ACID).
3. **Dejar que un proceso separado (**Relay** o **Debezium CDC**) publique los registros de `outbox` al broker:** Garantiza entrega *at-least-once* sin pérdida.

#### Glosario del tema
- **Dual-Write Problem:** Inconsistencia causada al actualizar dos sistemas independientes (como una BD y un broker) sin transacción atómica compartida, donde uno tiene éxito y el otro falla.
- **Transactional Outbox:** Patrón que guarda los eventos pendientes en una tabla de la misma base de datos dentro de la transacción de negocio, para que un publicador asíncrono los envíe al broker con garantía.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Mensajería (aurora-msg)** · Carpeta única `~/labs/mensajeria/aurora-msg` · Archivo que creas o editas ahora: `src/13_outbox.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/mensajeria/aurora-msg`: `src/08_consumidor_idempotente.mjs` · Comando para probarlo: `node src/13_outbox.mjs`.

Asegúrate de estar dentro de `~/labs/mensajeria/aurora-msg` y crea o actualiza `src/13_outbox.mjs`:

```js
const tablaPedidos = [];
const tablaOutbox = [];
const broker = [];

function crearPedidoAtomico(pedido) {
  // Ambos inserts ocurren en la misma transaccion ACID de BD
  tablaPedidos.push(pedido);
  tablaOutbox.push({ id: `out-${pedido.id}`, tipo: 'pedido.creado.v1', payload: pedido, publicado: false });
}

function ejecutarRelayOutbox() {
  for (const fila of tablaOutbox.filter(f => !f.publicado)) {
    broker.push({ messageId: fila.id, tipo: fila.tipo, payload: fila.payload });
    fila.publicado = true;
  }
}

crearPedidoAtomico({ id: 'PED-501', total: 120 });
ejecutarRelayOutbox();
console.log('Pedidos:', tablaPedidos.length, '| Publicados en broker:', broker.length, '| Pendientes outbox:', tablaOutbox.filter(f => !f.publicado).length);
```

Ejecuta en tu terminal dentro de `~/labs/mensajeria/aurora-msg`:

```bash
node src/13_outbox.mjs
```

Si el broker estuviera caído, el registro seguiría seguro en `tablaOutbox` (`publicado: false`) hasta el siguiente ciclo del Relay.

> **Salida esperada:**
> ```text
> Pedidos: 1 | Publicados en broker: 1 | Pendientes outbox: 0
> ```

> **Trampa común:** Olvidar que el Outbox Relay puede publicar un mensaje 2 veces si cae justo después de enviar al broker y antes de marcar `publicado = true`: tus consumidores SIEMPRE deben ser idempotentes.

> **Si algo falla:**
> - **Recuerda:** Transactional Outbox (emisor) + Idempotent Consumer / Inbox (receptor) = consistencia de extremo a extremo a prueba de balas.

> **Dudas frecuentes:**
> - *¿Cómo evito que dos instancias del Relay lean la misma fila del Outbox?* En PostgreSQL usa `SELECT ... FROM outbox WHERE publicado = false ORDER BY id LIMIT 50 FOR UPDATE SKIP LOCKED`.

#### Ejercicio verificable 1
¿Por qué el patrón *Transactional Outbox* garantiza que nunca se pierda un evento cuando el broker está temporalmente caído?

**Respuesta esperada:** Porque el evento se inserta en la tabla outbox dentro de la misma transacción ACID que el dato de negocio, quedando persistido en disco hasta que el Relay o CDC lo publique con éxito

</details>

### Tema 2: Polling Publisher vs CDC (Change Data Capture con Debezium) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- empezar con polling publisher simple si tu tráfico es bajo/moderado y no operas kafka connect: Menos piezas móviles
- adoptar **debezium + outbox event router** cuando necesitas latencia de milisegundos y alto caudal: Estándar de la industria con PostgreSQL/MySQL + Kafka
- mantener la tabla `outbox` pequeña limpiando/particionando filas ya publicadas: Evita bloat en PostgreSQL

> **Antes de empezar:** Hay dos formas de sacar los eventos desde tu tabla `outbox` hacia Kafka/RabbitMQ: consultar la tabla periódicamente (**Polling**) o leer directamente el log de transacciones de la BD (**CDC**).

> **Problema real:** Un polling agresivo cada 10 ms con 20 instancias carga innecesariamente la CPU de PostgreSQL.

> **Modelo mental:** **Polling Publisher** (`FOR UPDATE SKIP LOCKED` cada 500 ms) es facilísimo de empezar sin nueva infraestructura. **CDC con Debezium** lee el WAL de PostgreSQL (o binlog de MySQL) en milisegundos con casi cero impacto en consultas SQL y sin escribir código de polling.

#### Cómo funciona

```mermaid
flowchart LR
  PG["PostgreSQL (tabla outbox -> WAL)"] -->|"Debezium CDC (latencia ms)"| KFK["Kafka / Redpanda"]
```

1. **Empezar con Polling Publisher simple si tu tráfico es bajo/moderado y no operas Kafka Connect:** Menos piezas móviles.
2. **Adoptar **Debezium + Outbox Event Router** cuando necesitas latencia de milisegundos y alto caudal:** Estándar de la industria con PostgreSQL/MySQL + Kafka.
3. **Mantener la tabla `outbox` pequeña limpiando/particionando filas ya publicadas:** Evita bloat en PostgreSQL.

#### Glosario del tema
- **CDC (Change Data Capture):** Técnica que captura cambios en tiempo real leyendo el log de transacciones interno de la base de datos (como el WAL de PostgreSQL) sin consultar tablas con `SELECT`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Mensajería (aurora-msg)** · Carpeta única `~/labs/mensajeria/aurora-msg` · Archivo que creas o editas ahora: `docs/outbox-polling-vs-cdc.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/mensajeria/aurora-msg`: `src/13_outbox.mjs` · Comando para probarlo: `test -f docs/outbox-polling-vs-cdc.md && echo "Comparativa Outbox CDC lista"`.

Asegúrate de estar dentro de `~/labs/mensajeria/aurora-msg` y crea o actualiza `docs/outbox-polling-vs-cdc.md`:

```markdown
# Polling Publisher vs Debezium CDC
- **Polling (`SKIP LOCKED`):** cero infraestructura extra, latencia 200ms-1s, ideal para empezar.
- **Debezium CDC:** lee el WAL directamente, latencia ~10ms, escala a miles de eventos/s sin sobrecargar SQL.
```

Ejecuta en tu terminal dentro de `~/labs/mensajeria/aurora-msg`:

```bash
test -f docs/outbox-polling-vs-cdc.md && echo "Comparativa Outbox CDC lista"
```

Tienes criterio claro para elegir entre polling simple o Debezium según tu escala.

> **Salida esperada:**
> ```text
> Comparativa Outbox CDC lista
> ```

> **Trampa común:** Usar CDC directamente sobre tus tablas internas de negocio (sin tabla `outbox`) y exponer cada columna interna a otros equipos: acopla tu esquema SQL a toda la empresa.

> **Si algo falla:**
> - **Combinación ideal:** Tabla `outbox` con contrato limpio + Debezium leyendo **únicamente** la tabla `outbox`.

> **Dudas frecuentes:**
> - *¿Qué significa `FOR UPDATE SKIP LOCKED`?* Permite a varios workers leer lotes distintos de la tabla `outbox` en paralelo sin bloquearse entre sí ni tomar las mismas filas.

#### Ejercicio verificable 2
¿Por qué es mejor apuntar Debezium CDC a una tabla `outbox` dedicada en lugar de publicar directamente los cambios de tus tablas internas de negocio?

**Respuesta esperada:** Porque la tabla outbox desacopla el contrato público de eventos de tu esquema SQL interno, permitiéndote refactorizar tablas sin romper consumidores

</details>

### Tema 3: Limpieza, particionamiento y monitoreo del Outbox en producción · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear índice parcial `where publicado = false` en postgresql: Mantiene la consulta del Relay instantánea
- purgar filas publicadas tras una ventana de auditoría corta (ej. 7 días): Mantiene el disco limpio
- medir la edad del evento pendiente más antiguo (`outbox_lag_seconds`): Detecta en segundos si el Relay se detuvo

> **Antes de empezar:** Si tu tabla `outbox` crece a 50 millones de filas porque nadie borra los eventos ya publicados, el Relay empieza a tardar segundos y los backups se duplican.

> **Problema real:** La tabla `outbox` acumula 40 GB de eventos ya enviados de hace 2 años y degrada PostgreSQL.

> **Modelo mental:** Define un índice parcial solo sobre pendientes (`WHERE publicado = false`), borra o archiva filas publicadas con más de 7 días (o usa particiones diarias con `DROP TABLE`) y alerta si `outbox_pending_age > 30s`.

#### Cómo funciona

```mermaid
flowchart LR
  Idx["Índice parcial: WHERE publicado = false"] --> Fast["Relay siempre < 5 ms"]
  Purge["Job nocturno / partición diaria"] --> Small["Tabla siempre ligera"]
```

1. **Crear índice parcial `WHERE publicado = false` en PostgreSQL:** Mantiene la consulta del Relay instantánea.
2. **Purgar filas publicadas tras una ventana de auditoría corta (ej. 7 días):** Mantiene el disco limpio.
3. **Medir la edad del evento pendiente más antiguo (`outbox_lag_seconds`):** Detecta en segundos si el Relay se detuvo.

#### Glosario del tema
- **Índice parcial:** Índice SQL que solo indexa las filas que cumplen una condición (como `WHERE publicado = false`), ocupando una fracción mínima de espacio.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Mensajería (aurora-msg)** · Carpeta única `~/labs/mensajeria/aurora-msg` · Archivo que creas o editas ahora: `docs/operacion-outbox.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/mensajeria/aurora-msg`: `docs/outbox-polling-vs-cdc.md` · Comando para probarlo: `test -f docs/operacion-outbox.md && echo "Checklist Outbox listo"`.

Asegúrate de estar dentro de `~/labs/mensajeria/aurora-msg` y crea o actualiza `docs/operacion-outbox.md`:

```markdown
# Checklist operativo del Outbox
1. Índice parcial sobre filas pendientes (`WHERE publicado = false`).
2. Alerta si el evento pendiente más viejo supera 30 segundos.
3. Purga automática o particionado diario de filas ya publicadas.
```

Ejecuta en tu terminal dentro de `~/labs/mensajeria/aurora-msg`:

```bash
test -f docs/operacion-outbox.md && echo "Checklist Outbox listo"
```

Tu Outbox funcionará rápido el día 1 y el día 1000.

> **Salida esperada:**
> ```text
> Checklist Outbox listo
> ```

> **Trampa común:** Hacer `DELETE FROM outbox WHERE publicado = true` de 10 millones de filas en una sola transacción gigante: bloquea la BD; borra siempre en lotes pequeños o con particiones.

> **Si algo falla:**
> - **Nota:** Con Debezium en PostgreSQL incluso puedes hacer `INSERT` y `DELETE` inmediato en la misma transacción: el evento queda grabado en el WAL para Debezium y la tabla `outbox` permanece con 0 filas en disco!

> **Dudas frecuentes:**
> - *¿En serio funciona INSERT + DELETE inmediato con Debezium?* Sí: el WAL registra el `INSERT` antes del `DELETE`, y el *Outbox Event Router* de Debezium ignora los eventos de borrado.

#### Ejercicio verificable 3
¿Qué métrica te avisa de inmediato si el Relay de tu tabla `outbox` dejó de publicar eventos al broker?

**Respuesta esperada:** La edad del evento pendiente más antiguo (outbox_lag_seconds) o el crecimiento sostenido de filas con publicado = false

</details>

> **Hacia dónde vamos:** Ya tienes listo *Simulador ejecutable del Transactional Outbox + Relay en src/13_outbox.mjs* dentro de `~/labs/mensajeria/aurora-msg`. En el [Módulo 8: Sagas, EDA y CQRS](/curso/mensajeria/8) continuaremos sobre estos mismos archivos para avanzar a **Arquitecturas Orientadas a Eventos (EDA): Sagas, Coreografía, Orquestación y CQRS**.
