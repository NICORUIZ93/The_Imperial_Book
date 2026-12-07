# Módulo 7: Patrón Transactional Outbox y CDC (Debezium): adiós al Dual-Write Problem

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Patrón Transactional Outbox y CDC (Debezium): adiós al Dual-Write Problem**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **El problema del Dual-Write: por qué «guardar en BD y luego publicar» falla**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Patrón Transactional Outbox y CDC (Debezium): adiós al Dual-Write Problem**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Los sistemas de mensajería asíncrona desacoplan productores y consumidores en el tiempo y en capacidad de carga mediante colas o *topics* persistentes. En entornos distribuidos la red falla y reintenta: por eso la garantía realista suele ser **at-least-once**, haciendo obligatoria la **idempotencia** en los consumidores y el uso de *Dead Letter Queues*. En este módulo aplicas exactamente ese principio al trabajar con **Patrón Transactional Outbox y CDC (Debezium): adiós al Dual-Write Problem**.

**Ficha conceptual (las 5 preguntas clave para Patrón Transactional Outbox y CDC (Debezium): adiós al Dual-Write Problem):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Patrón Transactional Outbox y CDC (Debezium): adiós al Dual-Write Problem** dentro de `mensajeria`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Patrón Transactional Outbox y CDC (Debezium): adiós al Dual-Write Problem** en proyectos de mensajeria. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `mensajeria`. |
| **Por qué se aplica aquí** | Porque dominar **Patrón Transactional Outbox y CDC (Debezium): adiós al Dual-Write Problem** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Patrón Transactional Outbox y CDC (Debezium): adiós al Dual-Write Problem**. |


### Tema 1: El problema del Dual-Write: por qué «guardar en BD y luego publicar» falla · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- reconocer el **dual-write problem** cada vez que un código toca una bd y un broker en pasos separados: Fallo clásico que solo aparece bajo carga o reinicios
- guardar el evento en una tabla `outbox` **dentro de la misma transacción sql** que guarda el pedido: O se guardan ambos, o no se guarda ninguno (atomicidad ACID)
- dejar que un proceso separado (**relay** o **debezium cdc**) publique los registros de `outbox` al broker: Garantiza entrega *at-least-once* sin pérdida

**Problema real:** El pedido quedó cobrado en la base de datos, pero nunca se publicó el evento: ¡el cliente pagó y jamás le enviaron el producto!

**Modelo mental:** No existe una transacción mágica rápida que abarque PostgreSQL y Kafka al mismo tiempo (evita 2PC/XA distribuidos por ser lentos y frágiles). La solución industrial estándar es el **Transactional Outbox**.

#### Cómo funciona

```mermaid
flowchart LR
  Bad["1. INSERT BD (OK) -> CRASH -> 2. Publish Broker (PERDIDO!)"] -.-> Good["1 Transacción ACID: INSERT pedidos + INSERT outbox"]
```

1. **Reconocer el **Dual-Write Problem** cada vez que un código toca una BD y un broker en pasos separados:** Fallo clásico que solo aparece bajo carga o reinicios.
2. **Guardar el evento en una tabla `outbox` **dentro de la misma transacción SQL** que guarda el pedido:** O se guardan ambos, o no se guarda ninguno (atomicidad ACID).
3. **Dejar que un proceso separado (**Relay** o **Debezium CDC**) publique los registros de `outbox` al broker:** Garantiza entrega *at-least-once* sin pérdida.

#### Conceptos clave
- **Dual-Write Problem:** Inconsistencia causada al actualizar dos sistemas independientes (como una BD y un broker) sin transacción atómica compartida, donde uno tiene éxito y el otro falla.
- **Transactional Outbox:** Patrón que guarda los eventos pendientes en una tabla de la misma base de datos dentro de la transacción de negocio, para que un publicador asíncrono los envíe al broker con garantía.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Pedidos: 1 | Publicados en broker: 1 | Pendientes outbox: 0
```

> **Trampa común:** Olvidar que el Outbox Relay puede publicar un mensaje 2 veces si cae justo después de enviar al broker y antes de marcar `publicado = true`: tus consumidores SIEMPRE deben ser idempotentes.

**Si algo falla:**
- **Recuerda:** Transactional Outbox (emisor) + Idempotent Consumer / Inbox (receptor) = consistencia de extremo a extremo a prueba de balas.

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

**Problema real:** Un polling agresivo cada 10 ms con 20 instancias carga innecesariamente la CPU de PostgreSQL.

**Modelo mental:** **Polling Publisher** (`FOR UPDATE SKIP LOCKED` cada 500 ms) es facilísimo de empezar sin nueva infraestructura. **CDC con Debezium** lee el WAL de PostgreSQL (o binlog de MySQL) en milisegundos con casi cero impacto en consultas SQL y sin escribir código de polling.

#### Cómo funciona

```mermaid
flowchart LR
  PG["PostgreSQL (tabla outbox -> WAL)"] -->|"Debezium CDC (latencia ms)"| KFK["Kafka / Redpanda"]
```

1. **Empezar con Polling Publisher simple si tu tráfico es bajo/moderado y no operas Kafka Connect:** Menos piezas móviles.
2. **Adoptar **Debezium + Outbox Event Router** cuando necesitas latencia de milisegundos y alto caudal:** Estándar de la industria con PostgreSQL/MySQL + Kafka.
3. **Mantener la tabla `outbox` pequeña limpiando/particionando filas ya publicadas:** Evita bloat en PostgreSQL.

#### Conceptos clave
- **CDC (Change Data Capture):** Técnica que captura cambios en tiempo real leyendo el log de transacciones interno de la base de datos (como el WAL de PostgreSQL) sin consultar tablas con `SELECT`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Comparativa Outbox CDC lista
```

> **Trampa común:** Usar CDC directamente sobre tus tablas internas de negocio (sin tabla `outbox`) y exponer cada columna interna a otros equipos: acopla tu esquema SQL a toda la empresa.

**Si algo falla:**
- **Combinación ideal:** Tabla `outbox` con contrato limpio + Debezium leyendo **únicamente** la tabla `outbox`.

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

**Problema real:** La tabla `outbox` acumula 40 GB de eventos ya enviados de hace 2 años y degrada PostgreSQL.

**Modelo mental:** Define un índice parcial solo sobre pendientes (`WHERE publicado = false`), borra o archiva filas publicadas con más de 7 días (o usa particiones diarias con `DROP TABLE`) y alerta si `outbox_pending_age > 30s`.

#### Cómo funciona

```mermaid
flowchart LR
  Idx["Índice parcial: WHERE publicado = false"] --> Fast["Relay siempre < 5 ms"]
  Purge["Job nocturno / partición diaria"] --> Small["Tabla siempre ligera"]
```

1. **Crear índice parcial `WHERE publicado = false` en PostgreSQL:** Mantiene la consulta del Relay instantánea.
2. **Purgar filas publicadas tras una ventana de auditoría corta (ej. 7 días):** Mantiene el disco limpio.
3. **Medir la edad del evento pendiente más antiguo (`outbox_lag_seconds`):** Detecta en segundos si el Relay se detuvo.

#### Conceptos clave
- **Índice parcial:** Índice SQL que solo indexa las filas que cumplen una condición (como `WHERE publicado = false`), ocupando una fracción mínima de espacio.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Checklist Outbox listo
```

**Trampa común:** Hacer `DELETE FROM outbox WHERE publicado = true` de 10 millones de filas en una sola transacción gigante: bloquea la BD; borra siempre en lotes pequeños o con particiones.

**Si algo falla:**
- **Nota:** Con Debezium en PostgreSQL incluso puedes hacer `INSERT` y `DELETE` inmediato en la misma transacción: el evento queda grabado en el WAL para Debezium y la tabla `outbox` permanece con 0 filas en disco!

#### Ejercicio verificable 3
¿Qué métrica te avisa de inmediato si el Relay de tu tabla `outbox` dejó de publicar eventos al broker?

**Respuesta esperada:** La edad del evento pendiente más antiguo (outbox_lag_seconds) o el crecimiento sostenido de filas con publicado = false

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **El problema del Dual-Write: por qué «guardar en BD y luego publicar» falla**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Patrón Transactional Outbox y CDC (Debezium): adiós al Dual-Write Problem** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un productor reintenta enviar el mismo evento por timeout sin clave de idempotencia y el consumidor cobra dos veces al cliente.

#### Procedimiento recomendado antes de programar (Patrón Transactional Outbox y CDC (Debezium): adiós al Dual-Write Problem)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Patrón Transactional Outbox y CDC (Debezium): adiós al Dual-Write Problem** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Patrón Transactional Outbox y CDC (Debezium): adiós al Dual-Write Problem** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Patrón Transactional Outbox y CDC (Debezium): adiós al Dual-Write Problem** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Patrón Transactional Outbox y CDC (Debezium): adiós al Dual-Write Problem** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Patrón Transactional Outbox y CDC (Debezium): adiós al Dual-Write Problem** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Patrón Transactional Outbox y CDC (Debezium): adiós al Dual-Write Problem** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 6](/curso/mensajeria/6) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 8](/curso/mensajeria/8).
