# Módulo 3: Apache Kafka paso a paso: Tópicos, Particiones, Offsets y Consumer Groups

> **De dónde venimos:** En el [Módulo 2: RabbitMQ (AMQP)](/curso/mensajeria/2) dejaste listo en `~/labs/mensajeria/aurora-msg`: *Simulador verificable del enrutador AMQP (direct, fanout, topic) y compose local*. Seguimos trabajando dentro de **la misma carpeta `~/labs/mensajeria/aurora-msg`** de **Tienda Aurora Mensajería (aurora-msg)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Apache Kafka paso a paso: Tópicos, Particiones, Offsets y Consumer Groups**.

## Aprende construyendo

### Tema 1: Tópicos, Particiones y Offsets: por qué Kafka escala a millones de eventos/s · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- elegir bien la **`partitionkey`** (ej. `pedidoid` o `clienteid`): Garantiza que `creado -> pagado -> enviado` del mismo pedido nunca se desordenen
- saber que el paralelismo máximo dentro de un consumer group es igual al **número de particiones**: 3 particiones -> máximo 3 consumidores activos simultáneos en ese grupo
- probar particionado determinista y offsets en `src/07_kafka_particiones.mjs`: Verás el modelo real de Kafka funcionando

> **Antes de empezar:** Una sola fila de supermercado solo atiende a una persona a la vez; abrir 6 cajas en paralelo multiplica por 6 la velocidad.

> **Problema real:** Un equipo crea un tópico Kafka con `1 sola partición` y se pregunta por qué levantar 5 consumidores no aumenta la velocidad (4 quedan ociosos).

> **Modelo mental:** Un **Tópico** se divide en **Particiones** (ej. P0, P1, P2). Cada partición es un archivo secuencial numerado por **`offset` (0, 1, 2, 3...)**. **El orden solo se garantiza DENTRO de la misma partición**, por eso usamos `partitionKey = pedidoId` para que todos los eventos del mismo pedido caigan siempre en la misma partición.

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

#### Glosario del tema
- **Partición (Partition):** Sub-log ordenado e inmutable dentro de un tópico Kafka que permite paralelizar lectura y escritura.
- **Offset:** Número entero secuencial único que identifica la posición exacta de cada evento dentro de su partición.


[Laboratorio visual interactivo: Publica claves y prueba Consumer Groups en vivo](/visuals/temas/mensajeria/kafka-particiones-lag.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Mensajería (aurora-msg)** · Carpeta única `~/labs/mensajeria/aurora-msg` · Archivo que creas o editas ahora: `src/07_kafka_particiones.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/mensajeria/aurora-msg`: `src/06_rabbitmq_router.mjs` · Comando para probarlo: `node src/07_kafka_particiones.mjs`.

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

> **Salida esperada:**
> ```text
> [P1 @ offset 0] key=PED-10 -> creado
> [P2 @ offset 0] key=PED-25 -> creado
> [P1 @ offset 1] key=PED-10 -> pagado
> [P1 @ offset 2] key=PED-10 -> enviado
> ```

> **Trampa común:** Elegir una clave con muy pocos valores (ej. `pais = "CO"` con el 95 % del tráfico): crea una **partición caliente (*hot partition*)** saturada mientras las otras están vacías.

> **Si algo falla:**
> - **Nota:** Si no pasas clave (`key = null`), Kafka reparte eventos en lotes (*sticky partitioner*) para máximo throughput sin garantizar orden por entidad.

> **Dudas frecuentes:**
> - *¿Puedo reducir el número de particiones de un tópico Kafka después de crearlo?* No (solo puedes aumentarlo, y cambiar el número altera el hash de nuevas claves); por eso planifica particiones razonables desde el inicio (ej. 6 o 12).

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

> **Antes de empezar:** En Kafka cada servicio tiene su propio **`group.id`**: el grupo `inventario` y el grupo `facturacion` leen el mismo tópico **independientemente**, cada uno guardando su propio marcador (`committed offset`).

> **Problema real:** Un consumidor usa `enable.auto.commit=true`, falla al insertar en BD y al reiniciarse se salta el mensaje perdido.

> **Modelo mental:** Desactiva el autocommit en cargas críticas, haz **`commitSync`/commit explícito tras procesar**, y configura `max.poll.interval.ms` acorde al tiempo real de trabajo para evitar **rebalanceos infinitos**.

#### Cómo funciona

```mermaid
flowchart LR
  Top["Tópico pedidos (P0, P1)"] --> G1["Group: inventario (C1->P0, C2->P1)"]
  Top --> G2["Group: analitica (A1->P0+P1)"]
```

1. **Usar un `group.id` distinto por cada microservicio/propósito:** Mismo `group.id` = reparten carga; distinto `group.id` = cada uno recibe todo.
2. **Confirmar el offset (`commit`) solo cuando el efecto en BD ya se guardó:** Garantía *at-least-once*.
3. **Mantener corto el procesamiento de cada lote `poll()` para evitar expulsión del grupo:** Previene rebalanceos constantes.

#### Glosario del tema
- **Consumer Group:** Conjunto de instancias consumidoras que comparten un mismo `group.id` para repartirse las particiones de un tópico.
- **Rebalanceo (Rebalance):** Proceso por el cual Kafka reasigna particiones entre los consumidores vivos de un grupo cuando una instancia entra, sale o deja de responder.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Mensajería (aurora-msg)** · Carpeta única `~/labs/mensajeria/aurora-msg` · Archivo que creas o editas ahora: `docs/kafka-grupos.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/mensajeria/aurora-msg`: `src/07_kafka_particiones.mjs` · Comando para probarlo: `test -f docs/kafka-grupos.md && echo "Guia Consumer Groups lista"`.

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

> **Salida esperada:**
> ```text
> Guia Consumer Groups lista
> ```

> **Trampa común:** Poner el mismo `group.id` («app-group») en dos microservicios distintos (Facturación e Inventario): ¡se roban los mensajes entre sí y cada uno solo ve la mitad!

> **Si algo falla:**
> - **Dato experto:** Usa `partition.assignment.strategy = CooperativeStickyAssignor` para que los rebalanceos no detengan a todo el mundo (*stop-the-world*).

> **Dudas frecuentes:**
> - *¿Cómo hago un replay en Kafka?* Detienes el grupo consumidor y ejecutas `kafka-consumer-groups --reset-offsets --to-earliest` (o `--to-datetime`).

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

> **Antes de empezar:** Que `producer.send()` no lance error en tu código no garantiza durabilidad si `acks=0` o `acks=1` y el broker líder cae 1 milisegundo después antes de replicar.

> **Problema real:** Un reinicio de un nodo Kafka provoca pérdida de pedidos recién confirmados porque se usaba `acks=1`.

> **Modelo mental:** Para cero pérdida de datos en Kafka usa la tríada productiva: **`acks=all`** (espera confirmación de todas las réplicas sincronizadas), **`replication.factor=3`**, **`min.insync.replicas=2`** y **`enable.idempotence=true`** (evita duplicados por reintentos de red del productor).

#### Cómo funciona

```mermaid
flowchart LR
  Prod["Productor (acks=all + idempotence=true)"] --> L["Broker Líder"] -->|"Replica a ISR (>=2)"| R["Seguidores"] -->|"OK"| Prod
```

1. **Activar `acks=all` y `enable.idempotence=true` en productores de negocio:** Desde Kafka 3.0 ya son el valor recomendado por defecto.
2. **Configurar `replication.factor=3` y `min.insync.replicas=2` en tópicos críticos:** Resiste la caída de 1 broker sin perder un solo mensaje ni detener escrituras.
3. **Entender Kafka moderno con **KRaft** (sin ZooKeeper):** Menos piezas operativas y recuperación mucho más rápida.

#### Glosario del tema
- **ISR (In-Sync Replicas):** Conjunto de réplicas de una partición que están completamente al día con el broker líder.
- **KRaft:** Protocolo de consenso Raft integrado en Kafka moderno que elimina la antigua dependencia de Apache ZooKeeper.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Mensajería (aurora-msg)** · Carpeta única `~/labs/mensajeria/aurora-msg` · Archivo que creas o editas ahora: `docker-compose.kafka.yml` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/mensajeria/aurora-msg`: `docs/kafka-grupos.md` · Comando para probarlo: `test -f docker-compose.kafka.yml && grep -q "9092" docker-compose.kafka.yml && echo "Compose Kafka/Redpanda listo"`.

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

> **Salida esperada:**
> ```text
> Compose Kafka/Redpanda listo
> ```

> **Trampa común:** Poner `min.insync.replicas=3` con `replication.factor=3`: en cuanto se reinicie 1 solo broker para mantenimiento, ¡se bloquean todas las escrituras!

> **Si algo falla:**
> - **Fórmula segura:** `replication.factor = 3`, `min.insync.replicas = 2`, `acks = all`.

> **Dudas frecuentes:**
> - *¿Qué hace `enable.idempotence=true` en el productor?* Asigna un `ProducerID` y número de secuencia a cada lote para que, si un reintento de red reenvía el mismo paquete, el broker lo descarte sin duplicarlo en la partición.

#### Ejercicio verificable 3
Con `replication.factor=3`, ¿por qué se recomienda `min.insync.replicas=2` junto con `acks=all` en lugar de `min.insync.replicas=3`?

**Respuesta esperada:** Porque tolera la caída o mantenimiento de 1 broker sin detener escrituras, manteniendo siempre al menos 2 copias sincronizadas contra pérdida de datos

</details>

> **Hacia dónde vamos:** Ya tienes listo *Simulador ejecutable de particionado determinista y offsets de Kafka en src/07_kafka_particiones.mjs* dentro de `~/labs/mensajeria/aurora-msg`. En el [Módulo 4: Idempotencia real](/curso/mensajeria/4) continuaremos sobre estos mismos archivos para avanzar a **Garantías de entrega e Idempotencia: sobrevivir a mensajes duplicados**.
