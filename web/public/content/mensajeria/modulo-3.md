# Módulo 3: Apache Kafka paso a paso: Tópicos, Particiones, Offsets y Consumer Groups

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Apache Kafka paso a paso: Tópicos, Particiones, Offsets y Consumer Groups**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Tópicos, Particiones y Offsets: por qué Kafka escala a millones de eventos/s**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Apache Kafka paso a paso: Tópicos, Particiones, Offsets y Consumer Groups**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Los sistemas de mensajería asíncrona desacoplan productores y consumidores en el tiempo y en capacidad de carga mediante colas o *topics* persistentes. En entornos distribuidos la red falla y reintenta: por eso la garantía realista suele ser **at-least-once**, haciendo obligatoria la **idempotencia** en los consumidores y el uso de *Dead Letter Queues*. En este módulo aplicas exactamente ese principio al trabajar con **Apache Kafka paso a paso: Tópicos, Particiones, Offsets y Consumer Groups**.

**Ficha conceptual (las 5 preguntas clave para Apache Kafka paso a paso: Tópicos, Particiones, Offsets y Consumer Groups):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Apache Kafka paso a paso: Tópicos, Particiones, Offsets y Consumer Groups** dentro de `mensajeria`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Apache Kafka paso a paso: Tópicos, Particiones, Offsets y Consumer Groups** en proyectos de mensajeria. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `mensajeria`. |
| **Por qué se aplica aquí** | Porque dominar **Apache Kafka paso a paso: Tópicos, Particiones, Offsets y Consumer Groups** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Apache Kafka paso a paso: Tópicos, Particiones, Offsets y Consumer Groups**. |


### Tema 1: Tópicos, Particiones y Offsets: por qué Kafka escala a millones de eventos/s · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- elegir bien la **`partitionkey`** (ej. `pedidoid` o `clienteid`): Garantiza que `creado -> pagado -> enviado` del mismo pedido nunca se desordenen
- saber que el paralelismo máximo dentro de un consumer group es igual al **número de particiones**: 3 particiones -> máximo 3 consumidores activos simultáneos en ese grupo
- probar particionado determinista y offsets en `src/07_kafka_particiones.mjs`: Verás el modelo real de Kafka funcionando

**Problema real:** Un equipo crea un tópico Kafka con `1 sola partición` y se pregunta por qué levantar 5 consumidores no aumenta la velocidad (4 quedan ociosos).

**Modelo mental:** Un **Tópico** se divide en **Particiones** (ej. P0, P1, P2). Cada partición es un archivo secuencial numerado por **`offset` (0, 1, 2, 3...)**. **El orden solo se garantiza DENTRO de la misma partición**, por eso usamos `partitionKey = pedidoId` para que todos los eventos del mismo pedido caigan siempre en la misma partición.

#### Cómo funciona

```mermaid
flowchart LR
  Ev["Evento key=PED-42"] -->|"hash(key) % 3"| P1["Partición 1: [off 0] [off 1] [off 2]"]
  T["Tópico: pedidos"] --- P0["Partición 0"]
  T --- P1
  T --- P2["Partición 2"]
```

1. **Elegir bien la **`partitionKey`** (ej. `pedidoId` o `clienteId`):** Garantiza que `creado -> pagado -> enviado` del mismo pedido nunca se desordenen.
2. **Saber que el paralelismo máximo dentro de un Consumer Group es igual al **número de particiones**:** 3 particiones -> máximo 3 consumidores activos simultáneos en ese grupo.
3. **Probar particionado determinista y offsets en `src/07_kafka_particiones.mjs`:** Verás el modelo real de Kafka funcionando.

#### Conceptos clave
- **Partición (Partition):** Sub-log ordenado e inmutable dentro de un tópico Kafka que permite paralelizar lectura y escritura.
- **Offset:** Número entero secuencial único que identifica la posición exacta de cada evento dentro de su partición.

[Laboratorio visual interactivo: Publica claves y prueba Consumer Groups en vivo](/visuals/temas/mensajeria/kafka-particiones-lag.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/mensajeria/aurora-msg` y crea o actualiza `src/07_kafka_particiones.mjs`:

```js
const particiones = [[], [], []];
function hashKey(key) {
  return [...key].reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % particiones.length;
}
function producir(key, tipo) {
  const p = hashKey(key);
  const offset = particiones[p].length;
  particiones[p].push({ offset, key, tipo });
  console.log(`[P${p} @ offset ${offset}] key=${key} -> ${tipo}`);
}
producir('PED-10', 'creado');
producir('PED-25', 'creado');
producir('PED-10', 'pagado');
producir('PED-10', 'enviado');
```

Ejecuta en tu terminal dentro de `~/labs/mensajeria/aurora-msg`:

```bash
node src/07_kafka_particiones.mjs
```

Todos los eventos de `PED-10` cayeron en la misma partición y conservaron su orden estricto `creado -> pagado -> enviado`.

**Salida esperada:**
```text
[P1 @ offset 0] key=PED-10 -> creado
[P2 @ offset 0] key=PED-25 -> creado
[P1 @ offset 1] key=PED-10 -> pagado
[P1 @ offset 2] key=PED-10 -> enviado
```

> **Trampa común:** Elegir una clave con muy pocos valores (ej. `pais = "CO"` con el 95 % del tráfico): crea una **partición caliente (*hot partition*)** saturada mientras las otras están vacías.

**Si algo falla:**
- **Nota:** Si no pasas clave (`key = null`), Kafka reparte eventos en lotes (*sticky partitioner*) para máximo throughput sin garantizar orden por entidad.

#### Ejercicio verificable 1
Si un tópico de Kafka tiene 4 particiones y despliegas 6 réplicas dentro del mismo Consumer Group, ¿cuántas réplicas procesarán mensajes activamente?

**Respuesta esperada:** Solo 4 réplicas (una por partición) y las otras 2 quedarán inactivas en reserva hasta que alguna falle

</details>

### Tema 2: Consumer Groups, commit de offsets y Rebalanceo sin sustos · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar un `group.id` distinto por cada microservicio/propósito: Mismo `group.id` = reparten carga; distinto `group.id` = cada uno recibe todo
- confirmar el offset (`commit`) solo cuando el efecto en bd ya se guardó: Garantía *at-least-once*
- mantener corto el procesamiento de cada lote `poll()` para evitar expulsión del grupo: Previene rebalanceos constantes

**Problema real:** Un consumidor usa `enable.auto.commit=true`, falla al insertar en BD y al reiniciarse se salta el mensaje perdido.

**Modelo mental:** Desactiva el autocommit en cargas críticas, haz **`commitSync`/commit explícito tras procesar**, y configura `max.poll.interval.ms` acorde al tiempo real de trabajo para evitar **rebalanceos infinitos**.

#### Cómo funciona

```mermaid
flowchart LR
  Top["Tópico pedidos (P0, P1)"] --> G1["Group: inventario (C1->P0, C2->P1)"]
  Top --> G2["Group: analitica (A1->P0+P1)"]
```

1. **Usar un `group.id` distinto por cada microservicio/propósito:** Mismo `group.id` = reparten carga; distinto `group.id` = cada uno recibe todo.
2. **Confirmar el offset (`commit`) solo cuando el efecto en BD ya se guardó:** Garantía *at-least-once*.
3. **Mantener corto el procesamiento de cada lote `poll()` para evitar expulsión del grupo:** Previene rebalanceos constantes.

#### Conceptos clave
- **Consumer Group:** Conjunto de instancias consumidoras que comparten un mismo `group.id` para repartirse las particiones de un tópico.
- **Rebalanceo (Rebalance):** Proceso por el cual Kafka reasigna particiones entre los consumidores vivos de un grupo cuando una instancia entra, sale o deja de responder.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/mensajeria/aurora-msg` y crea o actualiza `docs/kafka-grupos.md`:

```markdown
# Reglas de oro para Consumer Groups en Kafka
- Mismo `group.id` = escalado horizontal (Competing Consumers).
- Distinto `group.id` = Pub/Sub independiente con su propio offset.
- Commit explícito después de persistir + Cooperative Sticky Assignor para rebalanceos suaves.
```

Ejecuta en tu terminal dentro de `~/labs/mensajeria/aurora-msg`:

```bash
test -f docs/kafka-grupos.md && echo "Guia Consumer Groups lista"
```

Entiendes por qué Kafka unifica Colas y Pub/Sub en una sola abstracción elegante.

**Salida esperada:**
```text
Guia Consumer Groups lista
```

> **Trampa común:** Poner el mismo `group.id` («app-group») en dos microservicios distintos (Facturación e Inventario): ¡se roban los mensajes entre sí y cada uno solo ve la mitad!

**Si algo falla:**
- **Dato experto:** Usa `partition.assignment.strategy = CooperativeStickyAssignor` para que los rebalanceos no detengan a todo el mundo (*stop-the-world*).

#### Ejercicio verificable 2
¿Qué ocurre si dos microservicios diferentes (Inventario y Notificaciones) se conectan al mismo tópico de Kafka usando accidentalmente el mismo `group.id`?

**Respuesta esperada:** Kafka los trata como réplicas del mismo servicio y reparte las particiones entre ellos, haciendo que cada servicio pierda parte de los eventos

</details>

### Tema 3: Productor confiable en Kafka: acks=all, min.insync.replicas e idempotencia · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- activar `acks=all` y `enable.idempotence=true` en productores de negocio: Desde Kafka 3.0 ya son el valor recomendado por defecto
- configurar `replication.factor=3` y `min.insync.replicas=2` en tópicos críticos: Resiste la caída de 1 broker sin perder un solo mensaje ni detener escrituras
- entender kafka moderno con **kraft** (sin zookeeper): Menos piezas operativas y recuperación mucho más rápida

**Problema real:** Un reinicio de un nodo Kafka provoca pérdida de pedidos recién confirmados porque se usaba `acks=1`.

**Modelo mental:** Para cero pérdida de datos en Kafka usa la tríada productiva: **`acks=all`** (espera confirmación de todas las réplicas sincronizadas), **`replication.factor=3`**, **`min.insync.replicas=2`** y **`enable.idempotence=true`** (evita duplicados por reintentos de red del productor).

#### Cómo funciona

```mermaid
flowchart LR
  Prod["Productor (acks=all + idempotence=true)"] --> L["Broker Líder"] -->|"Replica a ISR (>=2)"| R["Seguidores"] -->|"OK"| Prod
```

1. **Activar `acks=all` y `enable.idempotence=true` en productores de negocio:** Desde Kafka 3.0 ya son el valor recomendado por defecto.
2. **Configurar `replication.factor=3` y `min.insync.replicas=2` en tópicos críticos:** Resiste la caída de 1 broker sin perder un solo mensaje ni detener escrituras.
3. **Entender Kafka moderno con **KRaft** (sin ZooKeeper):** Menos piezas operativas y recuperación mucho más rápida.

#### Conceptos clave
- **ISR (In-Sync Replicas):** Conjunto de réplicas de una partición que están completamente al día con el broker líder.
- **KRaft:** Protocolo de consenso Raft integrado en Kafka moderno que elimina la antigua dependencia de Apache ZooKeeper.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/mensajeria/aurora-msg` y crea o actualiza `docker-compose.kafka.yml`:

```yaml
services:
  redpanda:
    image: docker.redpanda.com/redpandadata/redpanda:v24.2.4
    command: ["redpanda", "start", "--smp", "1", "--overprovisioned", "--kafka-addr", "PLAINTEXT://0.0.0.0:9092", "--advertise-kafka-addr", "PLAINTEXT://localhost:9092"]
    ports:
      - "9092:9092"
```

Ejecuta en tu terminal dentro de `~/labs/mensajeria/aurora-msg`:

```bash
test -f docker-compose.kafka.yml && grep -q "9092" docker-compose.kafka.yml && echo "Compose Kafka/Redpanda listo"
```

Tienes un broker compatible con Kafka listo en 1 segundo sin ZooKeeper ni JVM pesada para tus prácticas locales.

**Salida esperada:**
```text
Compose Kafka/Redpanda listo
```

**Trampa común:** Poner `min.insync.replicas=3` con `replication.factor=3`: en cuanto se reinicie 1 solo broker para mantenimiento, ¡se bloquean todas las escrituras!

**Si algo falla:**
- **Fórmula segura:** `replication.factor = 3`, `min.insync.replicas = 2`, `acks = all`.

#### Ejercicio verificable 3
Con `replication.factor=3`, ¿por qué se recomienda `min.insync.replicas=2` junto con `acks=all` en lugar de `min.insync.replicas=3`?

**Respuesta esperada:** Porque tolera la caída o mantenimiento de 1 broker sin detener escrituras, manteniendo siempre al menos 2 copias sincronizadas contra pérdida de datos

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Tópicos, Particiones y Offsets: por qué Kafka escala a millones de eventos/s**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Apache Kafka paso a paso: Tópicos, Particiones, Offsets y Consumer Groups** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un consumidor de Kafka/RabbitMQ confirma el mensaje (*ack*) antes de procesarlo en base de datos; si el proceso cae a mitad, el mensaje se pierde para siempre.

#### Procedimiento recomendado antes de programar (Apache Kafka paso a paso: Tópicos, Particiones, Offsets y Consumer Groups)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Apache Kafka paso a paso: Tópicos, Particiones, Offsets y Consumer Groups** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Apache Kafka paso a paso: Tópicos, Particiones, Offsets y Consumer Groups** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Apache Kafka paso a paso: Tópicos, Particiones, Offsets y Consumer Groups** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Apache Kafka paso a paso: Tópicos, Particiones, Offsets y Consumer Groups** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Apache Kafka paso a paso: Tópicos, Particiones, Offsets y Consumer Groups** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Apache Kafka paso a paso: Tópicos, Particiones, Offsets y Consumer Groups** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 2](/curso/mensajeria/2) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 4](/curso/mensajeria/4).
