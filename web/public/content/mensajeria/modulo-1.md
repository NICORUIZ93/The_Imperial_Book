# Módulo 1: Fundamentos de RabbitMQ: Exchanges, Bindings, colas y ACK manual

> **Tu punto de partida real:** Ya sabes por qué existen las colas y qué separa a un comando de un evento. Ahora entras a tu primer broker real de propósito general: **RabbitMQ** (protocolo AMQP 0-9-1), entendiendo su arquitectura de **Exchange -> Binding -> Queue**, sus tipos de enrutamiento y cómo evitar perder mensajes con **ACK manual** y durabilidad.

> **De dónde venimos:** En el [Módulo 0: Colas y asincronía](/curso/mensajeria/0) cerraste *Prototipo productor-cola-consumidor funcionando con separación clara entre comandos y eventos*. Ahora abres `~/labs/mensajeria/m1` dentro del proyecto **Pedidos orientados a eventos (RabbitMQ y Kafka)** para dar el siguiente paso lógico: **Fundamentos de RabbitMQ: Exchanges, Bindings, colas y ACK manual**.

## Aprende construyendo

### Tema 1: Modelo AMQP en RabbitMQ: Productor, Exchange, Binding y Queue · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- describir la regla central de RabbitMQ: **el productor nunca publica directamente a una cola, sino a un Exchange**;
- conectar Exchanges y Colas mediante reglas declarativas llamadas **Bindings**;
- diferenciar papel del **Virtual Host (`vhost`)**, **Channel** y conexión TCP en AMQP.

> **Antes de seguir:** En sistemas sencillos de cola única, productor y consumidor comparten un buzón; en RabbitMQ existe una oficina postal intermedia (**Exchange**) que decide a qué buzones copiar cada sobre.

> **Problema real:** Un servicio de pagos empieza enviando eventos a una cola llamada `facturas`. Luego Marketing y Auditoría también quieren copia. Sin un Exchange, el código de Pagos tiene que editarse cada vez para escribir en tres colas distintas.

> **Modelo mental:** En AMQP, el **Productor** deposita cartas en una mesa de clasificación (**Exchange**) pegándoles una etiqueta (**`routing_key`**). Las **Bindings** son las instrucciones colgadas en la pared que dicen «todo sobre con etiqueta `pago.ok` cópialo hacia la bandeja `facturacion` y hacia la bandeja `auditoria`». Los consumidores únicamente leen de sus bandejas (**Queues**).

#### Cómo funciona

```mermaid
flowchart LR
  P["Productor"] -->|"Publica con routing_key='pedido.pagado'"| Ex["Exchange (ej. pedidos.events)"]
  Ex -->|"Binding: pedido.pagado"| Q1["Queue: facturacion"]
  Ex -->|"Binding: pedido.*"| Q2["Queue: notificaciones"]
  Q1 --> C1["Consumidor Facturación"]
  Q2 --> C2["Consumidor Emails"]
```

1. **Publicación en el Exchange:** El productor solo conoce el nombre del Exchange; si no hay ninguna cola enlazada aún, el mensaje simplemente se descarta salvo que configures rutas alternativas.
2. **Enlazado con Bindings:** Cada consumidor declara su propia cola y la enlaza al Exchange mediante un `binding_key`.
3. **Canales sobre una conexión TCP:** Abrir una conexión TCP por petición HTTP es carísimo; un proceso mantiene 1 conexión TCP AMQP por servicio y abre **Channels** ligeros multiplexados dentro de ella.

#### Glosario del tema
- **Exchange:** Componente de RabbitMQ que recibe mensajes de los productores y los enruta hacia cero o más colas según su tipo y las reglas de *Binding*.
- **Binding:** Vínculo declarativo entre un Exchange y una Queue, opcionalmente filtrado por una `binding_key` o cabeceras.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pedidos orientados a eventos (RabbitMQ y Kafka)** · Carpeta `~/labs/mensajeria/m1` · Archivo/entorno terminal en `~/labs/mensajeria/m1` · Estado previo: arrancas limpio en `~/labs/mensajeria/m1` tras completar la preparación inicial del capítulo · Ejecución: `python3 - << 'EOF'`.

Simula el enrutamiento declarativo Exchange -> Bindings -> Queues y verifica cómo declarar una topología AMQP mediante `rabbitmqadmin` o un script local reproducible:

```bash
python3 - << 'EOF'
# Simulación fiel del modelo AMQP Exchange + Bindings + Queues
bindings = [
    {"exchange": "pedidos.events", "pattern": "pedido.pagado", "queue": "facturacion"},
    {"exchange": "pedidos.events", "pattern": "pedido.pagado", "queue": "auditoria"},
    {"exchange": "pedidos.events", "pattern": "pedido.cancelado", "queue": "reembolsos"},
]
queues = {"facturacion": [], "auditoria": [], "reembolsos": []}

def publish(exchange, routing_key, payload):
    entregados = 0
    for b in bindings:
        if b["exchange"] == exchange and b["pattern"] == routing_key:
            queues[b["queue"]].append(payload)
            entregados += 1
    return entregados

print("Enrutados para pedido.pagado:", publish("pedidos.events", "pedido.pagado", {"id": "P-1"}))
print("Estado de colas:", queues)
EOF
```

> **Salida esperada:** Imprime `Enrutados para pedido.pagado: 2` y coloca el mensaje tanto en `facturacion` como en `auditoria`, sin tocar `reembolsos` y sin que el productor conozca el nombre de ninguna cola.

> **Trampa común:** Abrir y cerrar una conexión TCP nueva hacia RabbitMQ dentro de cada petición HTTP: agotarás descriptores de archivo y saturarás el handshake TLS/TCP del broker en segundos. Reutiliza conexiones largas y usa canales.

> **Si algo falla:**
> - **Al publicar a un Exchange con RabbitMQ en Docker el mensaje desaparece:** Verifica que la cola existe y tiene un `binding` activo hacia ese Exchange **antes** de que el productor publique.

> **Dudas frecuentes:**
> - *¿Qué es el Exchange por defecto `""` (vacío) en RabbitMQ?* Es un Exchange `direct` especial predefinido donde cada cola queda enlazada automáticamente usando como `routing_key` exactamente el nombre de la cola.

#### Ejercicio verificable 1
En el modelo AMQP de RabbitMQ, ¿qué componente recibe los mensajes publicados por el productor y decide hacia qué colas copiarlos?

**Respuesta esperada:** Exchange
</details>

### Tema 2: Tipos de Exchange en acción: Direct, Fanout, Topic y enrutamiento por `routing_key` · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- elegir con criterio entre **Direct**, **Fanout** y **Topic** según el patrón de distribución necesario;
- escribir patrones con comodines **`*`** (exactamente una palabra) y **`#`** (cero o más palabras) en Exchanges `topic`;
- evitar el acoplamiento de enrutar por contenido dentro del Exchange cuando basta una clave limpia.

> **Antes de seguir:** No todos los mensajes necesitan difusión masiva ni filtros complejos; RabbitMQ ofrece distintos tipos de Exchange optimizados para cada caso.

> **Problema real:** Un equipo crea un Exchange `fanout` para todo, obligando a diez microservicios a recibir, parsear y descartar miles de mensajes que no les interesan, desperdiciando CPU y red.

> **Modelo mental:** Los tres tipos de Exchange principales corresponden a tres formas de repartir correo: **`Direct`** entrega solo a quien coincida exactamente en nombre (`pagos.tarjeta`); **`Fanout`** fotocopia la carta para todos los suscriptores sin mirar etiquetas; **`Topic`** usa filtros por patrones jerárquicos con puntos (`pedidos.*.es` o `logs.#`).

#### Cómo funciona

```mermaid
flowchart LR
  Topic["Exchange Topic (routing: pedido.es.pagado)"] -->|"* = 1 palabra: pedido.*.pagado"| Q1["Queue: pagos-global"]
  Topic -->|"# = N palabras: pedido.es.#"| Q2["Queue: espana-todo"]
  Fanout["Exchange Fanout"] -->|"Copia sin filtrar"| Q3["Todas las colas enlazadas"]
```

1. **`Direct`:** Coincidencia exacta `routing_key === binding_key`. Ideal para enrutamiento por comando concreto o colas de trabajo segmentadas.
2. **`Fanout`:** Ignora la `routing_key` y copia el mensaje a todas las colas conectadas. Ideal para eventos de broadcast puro.
3. **`Topic`:** Divide la `routing_key` por puntos (`.`); `*` sustituye exactamente una palabra y `#` sustituye cero o más palabras. Ideal para taxonomías como `<dominio>.<pais>.<accion>`.

#### Glosario del tema
- **Exchange `topic`:** Exchange de RabbitMQ que enruta mensajes comparando la `routing_key` delimitada por puntos contra patrones con comodines `*` y `#`.
- **`routing_key`:** Etiqueta corta adjuntada por el productor al publicar un mensaje para guiar su enrutamiento en el Exchange.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pedidos orientados a eventos (RabbitMQ y Kafka)** · Carpeta `~/labs/mensajeria/m1` · Archivo/entorno terminal en `~/labs/mensajeria/m1` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/mensajeria/m1` · Ejecución: `python3 - << 'EOF'`.

Implementa en Python un evaluador exacto de reglas AMQP `topic` (`*` y `#`) y comprueba qué colas reciben `pedido.mx.pagado` frente a `pedido.es.creado`:

```bash
python3 - << 'EOF'
def match_topic(pattern, routing_key):
    p_parts = pattern.split(".")
    k_parts = routing_key.split(".")
    def dp(i, j):
        if i == len(p_parts) and j == len(k_parts): return True
        if i == len(p_parts): return False
        if p_parts[i] == "#":
            return dp(i + 1, j) or (j < len(k_parts) and dp(i, j + 1))
        if j < len(k_parts) and (p_parts[i] == "*" or p_parts[i] == k_parts[j]):
            return dp(i + 1, j + 1)
        return False
    return dp(0, 0)

bindings = {"pagos_all": "pedido.*.pagado", "solo_mx": "pedido.mx.#", "audit": "#"}
for rk in ["pedido.mx.pagado", "pedido.es.creado"]:
    destinos = [q for q, pat in bindings.items() if match_topic(pat, rk)]
    print(f"{rk:18} -> {destinos}")
EOF
```

> **Salida esperada:** `pedido.mx.pagado -> ['pagos_all', 'solo_mx', 'audit']` y `pedido.es.creado -> ['audit']`, verificando la semántica exacta de `*` y `#`.

> **Trampa común:** Confundir `*` con `#` en `topic`: el patrón `pedido.*` **no** coincide con `pedido.es.pagado` porque tiene dos palabras tras `pedido.`; para múltiples niveles debes usar `pedido.#`.

> **Si algo falla:**
> - **Un mensaje no llega a una cola `topic`:** Verifica que no haya espacios ni mayúsculas inconsistentes y que usaste `.` (punto) como separador de segmentos en vez de `/` o `:`.

> **Dudas frecuentes:**
> - *¿Existe un Exchange `headers`?* Sí, enruta según cabeceras clave-valor, pero `topic` suele ser mucho más rápido, claro y suficiente para el 95 % de arquitecturas.

#### Ejercicio verificable 2
En un Exchange `topic` de RabbitMQ, ¿cuál de los patrones `logs.*` o `logs.#` coincide con la clave `logs.api.error`?

**Respuesta esperada:** logs.#
</details>

### Tema 3: Confirmación manual (`basic_ack` / `basic_nack`), durabilidad de mensajes y prefetch · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- desactivar `autoAck` y usar **confirmación manual (`basic_ack`)** únicamente tras completar el trabajo;
- distinguir entre **`basic_nack(requeue=true)`** y descartar hacia DLQ (`requeue=false`) para evitar bucles infinitos;
- configurar colas **`durable: true`**, mensajes **`persistent` (`deliveryMode: 2`)** y **`prefetch` (`basic_qos`)**.

> **Antes de seguir:** Si activas `autoAck: true`, RabbitMQ borra el mensaje de su memoria en el instante exacto en que lo empuja por el socket TCP hacia tu consumidor, aunque tu consumidor explote un milisegundo después.

> **Problema real:** Un worker toma un mensaje de pago con `autoAck: true`. Justo antes de guardar en PostgreSQL, Kubernetes reinicia el pod por falta de memoria. Para RabbitMQ el mensaje ya estaba completado y el pago desaparece para siempre.

> **Modelo mental:** **`autoAck`** es firmar la entrega de un paquete antes de abrir la puerta: si el repartidor tropieza en la escalera y rompe la caja, ya consta como entregado. Con **ACK manual**, firmas (`basic_ack`) **después** de guardar el resultado en tu base de datos; y con **`durable` + `deliveryMode: 2`**, el paquete se anota en el disco del almacén para sobrevivir si el propio RabbitMQ se reinicia.

#### Cómo funciona

```mermaid
flowchart LR
  Q["Queue durable (deliveryMode=2)"] -->|"Entrega hasta N mensajes (prefetch=10)"| W["Worker (noAck=false)"]
  W -->|"1. Procesa + guarda DB"| OK{"¿Éxito?"}
  OK -->|"Sí"| Ack["basic_ack -> RabbitMQ borra mensaje"]
  OK -->|"Fallo temporal"| Nack["basic_nack -> Reintento / DLQ"]
```

1. **Durabilidad en tres piezas:** Para que un mensaje sobreviva a un reinicio del broker necesitas **Exchange durable**, **Queue durable (`durable: true`)** y **mensaje persistente (`deliveryMode: 2` / `persistent: true`)**.
2. **ACK manual al final:** Ejecuta `channel.ack(msg)` solo cuando tu transacción en base de datos haya hecho `COMMIT`.
3. **Control de flujo (`basic_qos`):** Fija `channel.prefetch(10)` para que RabbitMQ no inunde a un solo worker con 50.000 mensajes en RAM mientras otros workers están libres.

#### Glosario del tema
- **ACK manual (`basic_ack`):** Señal explícita del consumidor confirmando al broker que procesó con éxito el mensaje y puede eliminarlo de la cola.
- **Prefetch (`basic_qos`):** Límite máximo de mensajes sin confirmar que RabbitMQ envía simultáneamente a un consumidor o canal.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pedidos orientados a eventos (RabbitMQ y Kafka)** · Carpeta `~/labs/mensajeria/m1` · Archivo/entorno terminal en `~/labs/mensajeria/m1` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/mensajeria/m1` · Ejecución: `node - << 'EOF'`.

Escribe y verifica una máquina de ciclo de vida de entrega RabbitMQ en Node.js simulando caída del worker sin ACK vs confirmación exitosa con ACK manual:

```bash
node - << 'EOF'
class ColaRabbitSim {
  constructor() { this.pendientes = [{ id: 1, body: 'Cobro #10', persistent: true }]; this.enVuelo = []; }
  entregar(autoAck) {
    const msg = this.pendientes.shift();
    if (!msg) return null;
    if (!autoAck) this.enVuelo.push(msg);
    return msg;
  }
  ack(id) { this.enVuelo = this.enVuelo.filter((m) => m.id !== id); }
  simularCaidaWorker() {
    // Los mensajes sin ACK regresan a la cola
    this.pendientes.unshift(...this.enVuelo);
    this.enVuelo = [];
  }
}

const colaAuto = new ColaRabbitSim();
colaAuto.entregar(true); // autoAck=true -> borrado antes de procesar
colaAuto.simularCaidaWorker();
console.log('Tras caída con autoAck=true (perdido!):', colaAuto.pendientes.length);

const colaManual = new ColaRabbitSim();
const m = colaManual.entregar(false); // manual ACK
colaManual.simularCaidaWorker(); // Muere antes de ack()
console.log('Tras caída con ACK manual (recuperado!):', colaManual.pendientes.length);
const m2 = colaManual.entregar(false);
colaManual.ack(m2.id);
console.log('Tras procesar y ack():', colaManual.pendientes.length + colaManual.enVuelo.length);
EOF
```

> **Salida esperada:** Muestra `Tras caída con autoAck=true (perdido!): 0`, `Tras caída con ACK manual (recuperado!): 1` y `Tras procesar y ack(): 0`.

> **Trampa común:** Configurar `durable: true` en la cola, pero olvidar `persistent: true` (`deliveryMode: 2`) en el mensaje al publicar: la definición de la cola sobrevive a un reinicio del broker, pero los mensajes dentro de ella desaparecen.

> **Si algo falla:**
> - **RabbitMQ cierra el canal con `PRECONDITION_FAILED: inequivalent arg 'durable'`:** Intentaste redeclarar una cola existente cambiando `durable: false` a `true`. Borra la cola de pruebas vacía o crea una con nuevo nombre.

> **Dudas frecuentes:**
> - *¿Qué valor de `prefetch` debo usar?* Empieza con valores pequeños (`1` a `20`) si cada mensaje tarda cientos de milisegundos (PDFs, llamadas API), o `50–200` para tareas muy rápidas en base de datos, midiendo latencia y memoria.

#### Ejercicio verificable 3
Si marcas una cola como `durable: true`, ¿qué propiedad adicional debe incluir el productor en cada mensaje para que sobreviva a un reinicio del servidor RabbitMQ?

**Respuesta esperada:** deliveryMode: 2|persistent: true|persistente
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Revisa tu diseño RabbitMQ comprobando estos tres puntos:
1. Que los productores publican hacia un **Exchange** (`direct`, `fanout` o `topic`) con `routing_key` clara y nunca conocen colas concretas.
2. Que tus colas críticas son `durable: true` y los mensajes se publican como persistentes (`deliveryMode: 2`).
3. Que todos los consumidores usan ACK manual (`noAck: false`) y `prefetch` acotado.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Topología RabbitMQ declarativa con Exchanges Topic/Direct, colas durables y ACK manual* en `~/labs/mensajeria/m1`. En el [Módulo 2: Kafka y particiones](/curso/mensajeria/2) tomarás exactamente esta base para construir **Fundamentos de Apache Kafka: Topics, particiones, offsets y Consumer Groups**.
