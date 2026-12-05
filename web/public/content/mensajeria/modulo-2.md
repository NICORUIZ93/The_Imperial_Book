# Módulo 2: Fundamentos de Apache Kafka: Topics, particiones, offsets y Consumer Groups

> **Tu punto de partida real:** Ya dominas RabbitMQ (colas tradicionales donde el mensaje se borra al confirmarse). Ahora das el salto a **Apache Kafka**, cuya filosofía es radicalmente distinta: un **log inmutable distribuido** que retiene los eventos durante días o semanas y permite que múltiples equipos lean el mismo historial a su propio ritmo.

> **De dónde venimos:** En el [Módulo 1: RabbitMQ y AMQP](/curso/mensajeria/1) cerraste *Topología RabbitMQ declarativa con Exchanges Topic/Direct, colas durables y ACK manual*. Ahora abres `~/labs/mensajeria/m2` dentro del proyecto **Pedidos orientados a eventos (RabbitMQ y Kafka)** para dar el siguiente paso lógico: **Fundamentos de Apache Kafka: Topics, particiones, offsets y Consumer Groups**.

## Aprende construyendo

### Tema 1: El log inmutable de Kafka: Topics, particiones y offsets secuenciales · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar por qué un **Topic** de Kafka se divide en **particiones** ordenadas solo de escritura al final (*append-only*);
- distinguir entre **offset de mensaje** (posición inmutable en la partición) y **committed offset** (progreso del lector);
- aprovechar la **retención por tiempo/tamaño** para releer eventos históricos sin volver a pedirlos al productor.

> **Antes de seguir:** En RabbitMQ un mensaje consumido se borra de la cola; en Kafka, leer un evento **no lo borra**. Simplemente avanzas tu marcador de lectura (`offset`).

> **Problema real:** Un servicio de analítica se despliega tres días después de lanzar la tienda online y necesita procesar todas las ventas de la semana, o un consumidor tuvo un bug el martes y necesita reprocesar los eventos del martes sin molestar al equipo de Pagos.

> **Modelo mental:** Una **partición** de Kafka es un cuaderno numerado página por página (`offset 0, 1, 2, 3...`): los productores siempre escriben en la última página en blanco (**append-only**). Varios lectores pueden estar leyendo el mismo cuaderno a la vez poniendo cada uno su propio marcapáginas (**consumer offset**) en una página distinta sin borrarse nada entre ellos.

#### Cómo funciona

```mermaid
flowchart LR
  P["Productor"] -->|"Append"| P0["Partición 0: [0][1][2][3] ->"]
  P -->|"Append"| P1["Partición 1: [0][1][2] ->"]
  P0 -->|"Lee desde offset 2"| G1["Grupo Facturación"]
  P0 -->|"Lee desde offset 0 (replay)"| G2["Grupo Analítica"]
```

1. **Particiones como unidad de escalado:** Un Topic se parte en `N` particiones distribuidas entre distintos brokers del clúster para paralelizar disco y red.
2. **Orden garantizado solo por partición:** Dentro de la Partición 0, el offset `1` siempre ocurrió antes que el `2`; entre Partición 0 y Partición 1 no existe orden relativo garantizado.
3. **Retención configurable:** Kafka conserva los datos según `retention.ms` (ej. 7 días) o tamaño máximo, permitiendo *replay* inmediato cambiando el offset de lectura.

#### Glosario del tema
- **Partición (Kafka):** Subdivisión ordenada e inmutable de un Topic donde los registros se añaden secuencialmente identificados por un número entero creciente (*offset*).
- **Offset:** Número entero secuencial único que identifica la posición exacta de cada mensaje dentro de una partición concreta.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pedidos orientados a eventos (RabbitMQ y Kafka)** · Carpeta `~/labs/mensajeria/m2` · Archivo/entorno terminal en `~/labs/mensajeria/m2` · Estado previo: arrancas limpio en `~/labs/mensajeria/m2` tras completar la preparación inicial del capítulo · Ejecución: `python3 - << 'EOF'`.

Simula en Python el log append-only de Kafka con dos particiones y dos grupos independientes leyendo el mismo topic a distinto ritmo (incluyendo rewind/replay al offset 0):

```bash
python3 - << 'EOF'
topic_pedidos = {0: [], 1: []}

def producir(particion, evento):
    offset = len(topic_pedidos[particion])
    topic_pedidos[particion].append({"offset": offset, "evento": evento})

producir(0, "Pedido P-10 creado")
producir(1, "Pedido P-11 creado")
producir(0, "Pedido P-10 pagado")

# Grupo A va al día; Grupo B hace replay desde offset 0
offsets_grupo_a = {0: 2, 1: 1}
offsets_grupo_b = {0: 0, 1: 0}

print("Grupo A lee nuevos en P0:", topic_pedidos[0][offsets_grupo_a[0]:])
print("Grupo B (replay) en P0:   ", topic_pedidos[0][offsets_grupo_b[0]:])
EOF
```

> **Salida esperada:** El Grupo A no tiene mensajes pendientes (`[]`), mientras el Grupo B lee todo el historial desde el offset `0` intacto en la partición 0.

> **Trampa común:** Asumir que un Topic con 6 particiones conserva orden cronológico global entre todos los mensajes. El orden en Kafka existe **únicamente dentro de cada partición individual**.

> **Si algo falla:**
> - **Un consumidor nuevo arranca y «no ve» mensajes publicados hace 5 minutos:** Comprueba la configuración `auto.offset.reset`: por defecto suele ser `latest` (lee solo mensajes nuevos desde que se conecta). Si quieres leer historial inicial de un grupo nuevo, usa `earliest`.

> **Dudas frecuentes:**
> - *¿Puedo reducir el número de particiones de un Topic después de crearlo?* No en caliente; aumentar particiones es posible (aunque rompe el hash de las claves existentes), pero reducirlas requiere crear un topic nuevo y migrar. Planifica particiones con margen desde el inicio.

#### Ejercicio verificable 1
¿Dónde garantiza Apache Kafka el orden estricto de entrega de mensajes: en todo el Topic globalmente o dentro de cada partición individual?

**Respuesta esperada:** Dentro de cada partición individual|por partición
</details>

### Tema 2: Escalado horizontal con Consumer Groups y asignación exclusiva de particiones · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar cómo un **Consumer Group** reparte las particiones de un topic entre varias instancias de tu aplicación;
- distinguir cuándo actúan los consumidores en competencia (*queue* dentro de un mismo `group.id`) frente a difusión (*pub/sub* con distintos `group.id`);
- entender qué ocurre durante un **rebalanceo** cuando entra o sale una instancia.

> **Antes de seguir:** Kafka logra combinar el modelo de cola de trabajo y el modelo pub/sub usando un único mecanismo elegante: el **`group.id`**.

> **Problema real:** Despliegas 10 réplicas de tu microservicio para acelerar un topic que tiene solo 4 particiones. Observas que la CPU no baja de cuello de botella y 6 de tus 10 pods están completamente sin hacer nada.

> **Modelo mental:** Imagina un topic con 4 cajas de supermercado (**particiones**). Un **Consumer Group** es un equipo de cajeros asignado a atender esas 4 cajas: cada caja puede ser atendida **como máximo por un cajero del equipo a la vez** para no leer los mismos productos en desorden. Si contratas 10 cajeros para 4 cajas, **6 cajeros se quedan mirando de brazos cruzados**. Si viene otro equipo distinto (otro `group.id`, por ejemplo Auditoría), puede poner sus propios cajeros leyendo las mismas 4 cajas en paralelo.

#### Cómo funciona

```mermaid
flowchart LR
  T["Topic: 4 Particiones (P0..P3)"] --> G1["Consumer Group: pagos (2 instancias)"]
  G1 --> I1["Instancia 1 -> lee P0, P1"]
  G1 --> I2["Instancia 2 -> lee P2, P3"]
  T --> G2["Consumer Group: analitica (1 instancia)"]
  G2 --> A1["Instancia A -> lee P0, P1, P2, P3"]
```

1. **Regla de exclusividad:** Dentro de un mismo `group.id`, cada partición se asigna exactamente a **un solo consumidor** en ese instante.
2. **Tope de paralelismo:** El paralelismo máximo de un Consumer Group es exactamente igual al número de particiones del Topic (`instancias útiles <= particiones`).
3. **Rebalanceo cooperativo:** Si una instancia muere o se añade otra, el grupo reasigna particiones; configurar *CooperativeStickyAssignor* evita detener todas las lecturas del grupo durante el ajuste.

#### Glosario del tema
- **Consumer Group:** Conjunto de instancias consumidoras con el mismo `group.id` que colaboran repartiéndose las particiones de uno o más topics.
- **Rebalanceo:** Proceso coordinado por el broker mediante el cual se redistribuye la propiedad de las particiones cuando cambia el número de miembros o particiones de un Consumer Group.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pedidos orientados a eventos (RabbitMQ y Kafka)** · Carpeta `~/labs/mensajeria/m2` · Archivo/entorno terminal en `~/labs/mensajeria/m2` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/mensajeria/m2` · Ejecución: `node - << 'EOF'`.

Escribe una función en Node.js que simule el repartidor de particiones de un Consumer Group y demuestre qué ocurre cuando hay más consumidores que particiones o cuando cae una instancia:

```bash
node - << 'EOF'
function asignarParticiones(numParticiones, consumidores) {
  const mapa = Object.fromEntries(consumidores.map((c) => [c, []]));
  for (let p = 0; p < numParticiones; p++) {
    const elegido = consumidores[p % consumidores.length];
    mapa[elegido].push(`P${p}`);
  }
  return mapa;
}

console.log('4 particiones, 2 pods:', asignarParticiones(4, ['pod-1', 'pod-2']));
console.log('4 particiones, 6 pods:', asignarParticiones(4, ['pod-1', 'pod-2', 'pod-3', 'pod-4', 'pod-5', 'pod-6']));
EOF
```

> **Salida esperada:** Con 2 pods cada uno procesa 2 particiones (`P0,P2` y `P1,P3`); con 6 pods, `pod-5` y `pod-6` quedan vacíos (`[]`) sin trabajo asignado.

> **Trampa común:** Bloquear el bucle principal del consumidor procesando llamadas lentas que superan `max.poll.interval.ms`: el coordinador de Kafka cree que el consumidor murió, lo expulsa y dispara rebalanceos continuos (*rebalance storm*).

> **Si algo falla:**
> - **Rebalanceos constantes en producción:** Revisa los logs por `max.poll.interval.ms exceeded`, reduce `max.poll.records` o mueve procesamiento pesado fuera del hilo de polling.

> **Dudas frecuentes:**
> - *¿Cómo hago que dos aplicaciones distintas reciban TODOS los mensajes del topic?* Simplemente asigna un `group.id` diferente a cada aplicación (ej. `facturacion-cg` y `analitica-cg`).

#### Ejercicio verificable 2
Si un topic de Kafka tiene 6 particiones y levantas 10 instancias dentro del mismo Consumer Group, ¿cuántas instancias quedarán ociosas sin particiones asignadas?

**Respuesta esperada:** 4|4 instancias
</details>

### Tema 3: Llaves de partición (`partition key`), orden local por entidad y riesgo de hot partitions · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- utilizar una **`partition key`** para enviar todos los eventos de una misma entidad a la misma partición;
- evitar inversiones de estado (`PedidoCancelado` procesado antes que `PedidoCreado`);
- identificar y mitigar **hot partitions** cuando una única clave concentra el 80 % del tráfico.

> **Antes de seguir:** Si envías mensajes sin clave (`key = null`), Kafka los reparte en *round-robin/sticky* entre particiones; esto maximiza el reparto uniforme, pero rompe el orden entre eventos de un mismo pedido.

> **Problema real:** Un usuario crea el pedido `P-500` y 200 ms después lo cancela. Sin `partition key`, `PedidoCreado` cae en P0 y `PedidoCancelado` cae en P1. Como P1 va más rápido, tu consumidor procesa primero la cancelación y luego la creación, dejando un pedido fantasma activo para siempre.

> **Modelo mental:** La **`partition key`** es el número de carpeta de un expediente: Kafka aplica un hash matemático fijo (`murmur2(key) % numParticiones`) para que todas las hojas de la carpeta `P-500` caigan siempre en el mismo archivador y salgan en orden exacto. Pero si el 90 % de los clientes pertenecen a un único cliente gigante (`tenant_id = "megacorp"`), usar solo `tenant_id` como clave crea una **hot partition**: un archivador desbordado mientras los otros siete están vacíos.

#### Cómo funciona

```mermaid
flowchart LR
  E1["PedidoCreated (key=P-500)"] -->|"hash('P-500') % 3 = 1"| P1["Partición 1 (Orden garantizado para P-500)"]
  E2["PedidoCanceled (key=P-500)"] -->|"hash('P-500') % 3 = 1"| P1
  E3["PedidoCreated (key=P-501)"] -->|"hash('P-501') % 3 = 0"| P0["Partición 0 (En paralelo)"]
```

1. **Elección de clave granular:** Usa el identificador de la entidad cuyo orden importa (ej. `pedido_id` o `cuenta_id`), no una categoría demasiado gruesa como `pais` o `tipo_evento`.
2. **Clave compuesta contra hot partitions:** Si una entidad gigante genera demasiado volumen para una sola partición y no exige orden estricto global sobre todo el tenant, combina `tenant_id + "#" + pedido_id` o añade sufijo de shard (`tenant#0..3`).
3. **Nulos con cuidado:** `key = null` solo sirve cuando los eventos son completamente independientes entre sí (por ejemplo métricas o logs).

#### Glosario del tema
- **Partition Key:** Clave proporcionada al productor cuyo hash determinista decide en qué partición aterrizará el mensaje, garantizando orden para esa clave.
- **Hot Partition:** Desequilibrio grave donde una sola partición recibe muchísimo más tráfico que las demás debido a una clave poco distribuida, limitando el rendimiento de todo el clúster.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pedidos orientados a eventos (RabbitMQ y Kafka)** · Carpeta `~/labs/mensajeria/m2` · Archivo/entorno terminal en `~/labs/mensajeria/m2` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/mensajeria/m2` · Ejecución: `node - << 'EOF'`.

Implementa un particionador determinista en Node.js comparando una clave gruesa sesgada (`tenant_id`) frente a una clave compuesta (`tenant_id:pedido_id`) en 4 particiones:

```bash
node - << 'EOF'
const crypto = require('node:crypto');

function particion(key, total) {
  const hash = crypto.createHash('md5').update(String(key)).digest().readUInt32BE(0);
  return hash % total;
}

const eventos = Array.from({ length: 12 }, (_, i) => ({ tenant: 'megacorp', pedido: `P-${i}` }));

const conteoGrueso = [0, 0, 0, 0];
const conteoFino = [0, 0, 0, 0];
for (const e of eventos) {
  conteoGrueso[particion(e.tenant, 4)]++;
  conteoFino[particion(`${e.tenant}:${e.pedido}`, 4)]++;
}
console.log('Por tenant (hot partition):', conteoGrueso);
console.log('Por tenant:pedido (reparto):', conteoFino);
EOF
```

> **Salida esperada:** `Por tenant` concentra los 12 eventos en una única partición (ej. `[0, 12, 0, 0]`), mientras `Por tenant:pedido` los distribuye equilibradamente entre las 4 particiones conservando juntos los eventos de cada pedido.

> **Trampa común:** Aumentar el número de particiones de un topic existente cuando ya confías en el orden estricto por clave: al cambiar `numParticiones` de `4` a `8`, los mensajes nuevos de `P-500` caen en otra partición y pueden adelantarse a mensajes viejos de `P-500` aún pendientes en la partición antigua.

> **Si algo falla:**
> - **Una partición tiene lag creciente mientras otras están en 0:** Revisa qué valores de `partition key` aparecen más en esa partición; seguramente tienes una clave caliente o estás enviando la mayoría de mensajes con la misma constante.

> **Dudas frecuentes:**
> - *¿Si uso `pedido_id` como clave, cada pedido tiene su propia partición?* No; miles de pedidos distintos comparten la misma partición (por módulo `% N`), pero todos los eventos de un mismo `pedido_id` siempre van a la misma partición.

#### Ejercicio verificable 3
¿Qué problema operacional aparece si usas `pais = "ES"` como `partition key` en una plataforma cuyo 90 % de usuarios está en España y el topic tiene 12 particiones?

**Respuesta esperada:** Hot partition|una partición saturada y once infrautilizadas
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Valida tu diseño de Apache Kafka comprobando:
1. Que el número de particiones de cada topic coincide con el paralelismo máximo deseado de tu Consumer Group.
2. Que cada evento que requiere orden causal especifica una `partition key` granular (`entidad_id`) probada contra riesgo de *hot partition*.
3. Que los equipos con propósitos distintos (ej. Facturación y Analítica) leen bajo `group.id` separados.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Diseño de topics particionados, mapa de Consumer Groups y estrategia de partition keys probada* en `~/labs/mensajeria/m2`. En el [Módulo 3: Idempotencia y backpressure](/curso/mensajeria/3) tomarás exactamente esta base para construir **Garantías de entrega, idempotencia y control de backpressure**.
