# Módulo 3: Garantías de entrega, idempotencia y control de backpressure

> **Tu punto de partida real:** Ya sabes mover mensajes por RabbitMQ y Kafka. Ahora enfrentas la realidad inevitable de las redes distribuidas: **un mensaje puede llegar dos veces o tarde**, y un productor rápido puede ahogar a un consumidor lento. Aquí aprendes a garantizar **idempotencia** exacta en tus efectos y a controlar el **backpressure**.

> **De dónde venimos:** En el [Módulo 2: Kafka y particiones](/curso/mensajeria/2) cerraste *Diseño de topics particionados, mapa de Consumer Groups y estrategia de partition keys probada*. Ahora abres `~/labs/mensajeria/m3` dentro del proyecto **Pedidos orientados a eventos (RabbitMQ y Kafka)** para dar el siguiente paso lógico: **Garantías de entrega, idempotencia y control de backpressure**.

## Aprende construyendo

### Tema 1: `At-Most-Once`, `At-Least-Once` y por qué los duplicados son inevitables en red · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- contrastar las tres semánticas de entrega: **At-Most-Once**, **At-Least-Once** y la ilusión de **Exactly-Once**;
- explicar el problema de los dos generales por el cual los duplicados son inevitables sobre red real;
- elegir el orden correcto entre **persistir efecto** y **confirmar offset/ACK**.

> **Antes de seguir:** En sistemas distribuidos que tocan bases de datos o APIs externas, confiar en que «el broker nunca manda un mensaje repetido» es garantizar cobros o envíos duplicados en producción.

> **Problema real:** Un consumidor procesa un cargo de `$100` en la base de datos. Justo antes de enviar el `ACK` o `commitOffset` al broker, se corta la conexión de red durante 5 segundos. El broker cree que el mensaje nunca se procesó y se lo vuelve a entregar a otro worker, que cobra otros `$100`.

> **Modelo mental:** Imagina confirmar por walkie-talkie que ya pintaste la puerta: si la batería se apaga justo antes de decir «¡Listo!» (**ACK**), tu jefe asume que no la pintaste y manda a otro pintor a darle una segunda capa. En red, solo puedes elegir entre avisar **antes** de pintar (**At-Most-Once**: puedes perder el trabajo si fallas) o avisar **después** de pintar (**At-Least-Once**: nunca pierdes el trabajo, pero a veces pintarás dos veces si no miras si ya estaba pintada).

#### Cómo funciona

```mermaid
flowchart LR
  Msg["Mensaje recibido (id=M1)"] --> OrderA["Opción A: ACK antes de DB -> At-Most-Once (puede perderse)"]
  Msg --> OrderB["Opción B: DB primero, ACK después -> At-Least-Once (puede repetirse)"]
  OrderB --> Idem["+ Consumidor Idempotente -> Efecto efectivo Exactly-Once"]
```

1. **At-Most-Once (como máximo una vez):** Confirmas primero y procesas después. Si fallas a mitad, el mensaje se pierde. Útil solo para métricas no críticas.
2. **At-Least-Once (al menos una vez):** Procesas primero y confirmas (`ACK` / `commitSync`) únicamente al terminar. Nunca pierdes trabajo, pero tras caídas o timeouts el mensaje volverá a entregarse.
3. **Por qué «Exactly-Once» no es magia del broker:** Incluso Kafka *Exactly-Once Semantics (EOS)* funciona únicamente dentro de transacciones Kafka->Kafka; en cuanto tocas PostgreSQL, Stripe o un correo externo, necesitas **At-Least-Once + Idempotencia en el consumidor**.

#### Glosario del tema
- **At-Least-Once:** Garantía de entrega según la cual todo mensaje se procesa al menos una vez, aceptando posibles entregas duplicadas ante reintentos o caídas de red.
- **Commit de offset / ACK:** Confirmación hacia el broker indicando que el consumidor terminó de procesar de forma segura hasta cierto mensaje.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pedidos orientados a eventos (RabbitMQ y Kafka)** · Carpeta `~/labs/mensajeria/m3` · Archivo/entorno terminal en `~/labs/mensajeria/m3` · Estado previo: arrancas limpio en `~/labs/mensajeria/m3` tras completar la preparación inicial del capítulo · Ejecución: `python3 - << 'EOF'`.

Ejecuta una simulación en Python comparando la pérdida de mensajes con `commit` temprano (*At-Most-Once*) frente a la duplicación controlable con `commit` tardío (*At-Least-Once*):

```bash
python3 - << 'EOF'
def procesar(msg, fallar_en_db=False, fallar_en_ack=False):
    if fallar_en_db:
        raise RuntimeError("Fallo temporal en DB")
    return f"Efecto aplicado para {msg}"

# At-Most-Once: ACK primero, luego DB -> pierde el mensaje
def at_most_once(cola):
    msg = cola.pop(0)  # ACK inmediato
    try:
        print(procesar(msg, fallar_en_db=True))
    except Exception as e:
        print("At-Most-Once:", e, "| Quedan en cola:", len(cola), "(MENSAJE PERDIDO)")

# At-Least-Once: DB primero, ACK al final -> posible duplicado tras fallo de ACK
def at_least_once(cola):
    msg = cola[0]
    print("At-Least-Once paso 1:", procesar(msg))
    # Falla red antes de hacer pop(0) (ACK) -> el mensaje permanece y reintenta
    print("Fallo ACK -> mensaje sigue en cola:", len(cola))
    print("At-Least-Once reintento:", procesar(cola[0]))
    cola.pop(0)

at_most_once(["pago-1"])
at_least_once(["pago-2"])
EOF
```

> **Salida esperada:** Muestra cómo *At-Most-Once* pierde `"pago-1"` al fallar la DB (`Quedan en cola: 0`), mientras *At-Least-Once* conserva `"pago-2"` ante un corte de ACK ejecutándolo dos veces (lo que resolveremos en el Tema 2 con idempotencia).

> **Trampa común:** En Kafka de alto volumen, dejar activado `enable.auto.commit=true` mientras procesas mensajes en un hilo asíncrono de fondo: el cliente hace commit automático cada 5 segundos de mensajes que tus hilos todavía ni terminaron de procesar.

> **Si algo falla:**
> - **Duplicados masivos en cada rebalanceo de Kafka:** Verifica que el commit síncrono o de lote ocurra al final del procesamiento y ajusta el tiempo de `max.poll.interval.ms` si tu proceso legítimo tarda más de lo esperado.

> **Dudas frecuentes:**
> - *¿Existe alguna forma de que la red nunca duplique mensajes?* No; matemáticamente (problema de los dos generales) ningún protocolo puede garantizar simultáneamente cero pérdidas y cero duplicados sobre una red con fallos parciales.

#### Ejercicio verificable 1
Si haces commit del offset (o ACK) **después** de guardar en base de datos, ¿qué ocurre si el worker se desconecta justo antes de enviar ese ACK?

**Respuesta esperada:** El broker reentrega el mensaje y el consumidor lo recibe por segunda vez|At-Least-Once con posible duplicado
</details>

### Tema 2: Consumidor idempotente: tabla de claves procesadas y operaciones seguras ante reintentos · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- definir la **idempotencia** matemática aplicada a mensajes (`f(f(x)) = f(x)`);
- diseñar una tabla `processed_messages` en la **misma transacción ACID** que el cambio de negocio;
- distinguir entre operaciones naturalmente idempotentes (`SET estado = 'PAGADO'`) y acumulativas peligrosas (`saldo += 100`).

> **Antes de seguir:** Tu mejor defensa contra duplicados no es rezar para que no lleguen, sino diseñar cada consumidor de forma que procesar el mismo `message_id` diez veces produzca exactamente el mismo resultado que procesarlo una sola vez.

> **Problema real:** Un consumidor hace `UPDATE cuentas SET saldo = saldo + :monto` cada vez que recibe un evento de depósito sin registrar el `event_id`. Ante un reintento de Kafka por rebalanceo, la cuenta recibe el depósito dos veces.

> **Modelo mental:** **Idempotencia** es el botón de planta en un ascensor: puedes pulsarlo una vez o cinco veces seguidas mientras estás nervioso y el ascensor solo registra una parada en esa planta. En base de datos, tu «botón inteligente» es insertar el `message_id` en una tabla con **`PRIMARY KEY` única dentro de la misma transacción** que suma el saldo: si el `INSERT` falla por clave duplicada, sabes al instante que ya lo procesaste y haces `ACK` sin volver a sumar.

#### Cómo funciona

```mermaid
flowchart LR
  Msg["Mensaje (event_id=E-99, +100)"] --> Tx["BEGIN TRANSACTION"]
  Tx --> Ins["INSERT INTO processed_events(id) VALUES ('E-99')"]
  Ins -->|"OK (nuevo)"| Biz["UPDATE saldo = saldo + 100 -> COMMIT -> ACK"]
  Ins -->|"Error UNIQUE VIOLATION (duplicado)"| Skip["ROLLBACK -> Ignorar efecto -> ACK limpio"]
```

1. **ID determinista desde el origen:** Cada evento o comando nace en el productor con un `event_id` único inmutable que sobrevive a todos los reintentos (nunca generes un UUID nuevo dentro del consumidor).
2. **Atomicidad DB + registro:** El `INSERT` en `processed_events` y el `UPDATE` del negocio deben ir en la **misma transacción**; si usas Redis aparte para deduplicar y la app cae entre Redis y PostgreSQL, vuelves a quedar inconsistente.
3. **Limpieza periódica:** Mantén una política TTL / particionado por fecha sobre `processed_events` (ej. borrar registros > 30 días) para que la tabla no crezca sin límite.

#### Glosario del tema
- **Consumidor idempotente:** Receptor capaz de procesar repetidamente el mismo identificador de mensaje sin duplicar efectos secundarios ni corromper el estado del sistema.
- **Deduplicación transaccional:** Uso de una restricción `UNIQUE` / `PRIMARY KEY` sobre el `message_id` dentro de la misma transacción que modifica los datos de negocio.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pedidos orientados a eventos (RabbitMQ y Kafka)** · Carpeta `~/labs/mensajeria/m3` · Archivo/entorno terminal en `~/labs/mensajeria/m3` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/mensajeria/m3` · Ejecución: `python3 - << 'EOF'`.

Implementa un consumidor idempotente real con Python + SQLite en la misma transacción atómica y comprueba que enviar el mismo `event_id` tres veces mantiene el saldo exacto:

```bash
python3 - << 'EOF'
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE cuentas (id TEXT PRIMARY KEY, saldo INTEGER)")
db.execute("CREATE TABLE processed_events (event_id TEXT PRIMARY KEY)")
db.execute("INSERT INTO cuentas VALUES ('C-1', 0)")

def procesar_deposito(event_id, cuenta_id, monto):
    try:
        with db:
            db.execute("INSERT INTO processed_events(event_id) VALUES (?)", (event_id,))
            db.execute("UPDATE cuentas SET saldo = saldo + ? WHERE id = ?", (monto, cuenta_id))
        return "Aplicado"
    except sqlite3.IntegrityError:
        return "Duplicado ignorado (idempotente)"

for intento in range(1, 4):
    print(f"Entrega #{intento}:", procesar_deposito("evt-abc-123", "C-1", 100))

print("Saldo final:", db.execute("SELECT saldo FROM cuentas WHERE id='C-1'").fetchone()[0])
EOF
```

> **Salida esperada:** La entrega #1 imprime `Aplicado`, las entregas #2 y #3 imprimen `Duplicado ignorado (idempotente)`, y el saldo final es exactamente `100`.

> **Trampa común:** Hacer primero un `SELECT * FROM processed_events WHERE id = ?` y después el `INSERT`: si dos workers reciben el mismo duplicado en paralelo en ese milisegundo, ambos leen `0 filas` y ambos aplican el efecto (*race condition*). Confía siempre en la restricción `PRIMARY KEY` / `ON CONFLICT DO NOTHING` atómica de la base de datos.

> **Si algo falla:**
> - **La base de datos lanza `IntegrityError` pero también falló otro campo:** Captura únicamente la violación de clave primaria sobre `processed_events` (o usa `INSERT ... ON CONFLICT DO NOTHING RETURNING id`) para no tragar errores reales de negocio.

> **Dudas frecuentes:**
> - *¿Qué pasa si llamo a una API externa de pagos que no comparte transacción con mi DB?* Envía también una `Idempotency-Key: <event_id>` en la cabecera HTTP hacia la pasarela de pagos para que ellos tampoco dupliquen el cobro ante reintentos.

#### Ejercicio verificable 2
¿Por qué hacer `SELECT` para comprobar si un `event_id` ya existe antes de hacer `INSERT` sigue siendo vulnerable si llegan dos duplicados simultáneos?

**Respuesta esperada:** Por condición de carrera|race condition entre el SELECT y el INSERT
</details>

### Tema 3: Backpressure y control de flujo: QoS `prefetch` en RabbitMQ y `max.poll.records` en Kafka · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar qué ocurre cuando un productor inserta mensajes más rápido de lo que el consumidor puede procesar;
- aplicar **backpressure** en modelos *push* (RabbitMQ `basic_qos` / `prefetch`) y modelos *pull* (Kafka `max.poll.records`);
- evitar el agotamiento de memoria RAM (`OOMKilled`) y los falsos timeouts de sesión en brokers.

> **Antes de seguir:** Tener millones de mensajes en el broker es saludable (para eso están las colas); el peligro real ocurre cuando el broker descarga miles de mensajes sin procesar dentro de la memoria RAM de tus workers.

> **Problema real:** RabbitMQ dispara una ráfaga de 20.000 mensajes hacia un worker Node.js con `prefetch` sin límite (`0`). El worker carga todos en RAM en promesas concurrentes, satura la memoria del contenedor y cae con `OOMKilled` en un bucle infinito de reinicios.

> **Modelo mental:** **Backpressure** es una válvula de paso en una línea de embotellado: si la máquina que pega etiquetas solo procesa 10 botellas por segundo, no sueltas 5.000 botellas de golpe sobre la cinta porque caerán al suelo. En RabbitMQ (*push*), pones la válvula diciendo «no me empujes más de `prefetch = 10` sin mi ACK»; en Kafka (*pull*), tu propio consumidor pide explícitamente «dame de 50 en 50 (`max.poll.records = 50`) cuando yo esté listo».

#### Cómo funciona

```mermaid
flowchart LR
  Broker["Broker (100k mensajes acumulados a salvo en disco)"] -->|"RabbitMQ Push: máx prefetch=10 en vuelo"| W1["Worker RabbitMQ (RAM estable)"]
  Broker -->|"Kafka Pull: pide max.poll.records=50"| W2["Worker Kafka (termina lote antes del siguiente poll)"]
```

1. **Modelo Push con `prefetch` (RabbitMQ):** Configura `prefetch` acotado y procesa con concurrencia limitada; el broker detiene nuevos envíos a ese consumidor hasta recibir sus `ack`.
2. **Modelo Pull controlado (Kafka):** Ajusta `max.poll.records` (por ejemplo de `500` por defecto a `20` o `50` si cada mensaje llama a una API lenta) para garantizar que el lote completo termine muy por debajo de `max.poll.interval.ms`.
3. **Escalado guiado por *Consumer Lag*:** Mide la diferencia entre el último offset producido y el último confirmado (*lag*); si el lag crece de forma sostenida, añade consumidores (hasta el tope de particiones) o acelera el cuello de botella en DB.

#### Glosario del tema
- **Backpressure:** Mecanismo mediante el cual un consumidor lento regula o frena la tasa a la que recibe trabajo para no saturar su memoria ni colapsar el sistema.
- **Consumer Lag:** Diferencia numérica entre el último mensaje publicado en una partición y el último offset confirmado por un Consumer Group.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pedidos orientados a eventos (RabbitMQ y Kafka)** · Carpeta `~/labs/mensajeria/m3` · Archivo/entorno terminal en `~/labs/mensajeria/m3` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/mensajeria/m3` · Ejecución: `node - << 'EOF'`.

Implementa un procesador de cola con semáforo de concurrencia máxima (backpressure en vuelo) en Node.js y calcula cuándo un lote viola el presupuesto de tiempo `max.poll.interval.ms`:

```bash
node - << 'EOF'
async function procesarConBackpressure(mensajes, maxEnVuelo, msPorMensaje) {
  let activos = 0;
  let picoEnVuelo = 0;
  const cola = [...mensajes];

  await new Promise((resolve) => {
    function lanzar() {
      while (activos < maxEnVuelo && cola.length > 0) {
        const msg = cola.shift();
        activos++;
        picoEnVuelo = Math.max(picoEnVuelo, activos);
        setTimeout(() => {
          activos--;
          if (cola.length === 0 && activos === 0) resolve();
          else lanzar();
        }, msPorMensaje);
      }
    }
    lanzar();
  });
  return picoEnVuelo;
}

(async () => {
  const mensajes = Array.from({ length: 20 }, (_, i) => i + 1);
  const pico = await procesarConBackpressure(mensajes, 4, 15);
  console.log('Mensajes totales:', mensajes.length, '| Pico máximo simultáneo en RAM:', pico);

  const maxPollRecords = 500, msPorRegistro = 800, maxPollIntervalMs = 300000;
  const tiempoLote = maxPollRecords * msPorRegistro;
  console.log(`Lote de ${maxPollRecords} x ${msPorRegistro}ms = ${tiempoLote}ms > límite ${maxPollIntervalMs}ms -> ¡Riesgo de rebalanceo!`);
})();
EOF
```

> **Salida esperada:** Limita el pico simultáneo en RAM exactamente a `4` mensajes y demuestra que procesar un lote de `500` mensajes a `800 ms` cada uno (`400.000 ms`) excede `300.000 ms` provocando rebalanceos si no reduces `max.poll.records`.

> **Trampa común:** Bajar `max.poll.interval.ms` sin reducir `max.poll.records`, o asumir que aumentar `prefetch` a `10000` hace tu sistema más rápido cuando en realidad provoca inanición entre réplicas y picos de memoria.

> **Si algo falla:**
> - **Un consumidor está al 100 % mientras otro está al 0 % en RabbitMQ:** Tenías `prefetch` ilimitado o demasiado alto; bájalo a `1`–`10` para repartir equitativamente entre trabajadores disponibles (*fair dispatch*).

> **Dudas frecuentes:**
> - *¿El Consumer Lag igual a 0 siempre es obligatorio?* No; durante ráfagas de tráfico es normal tener algo de lag temporal. Lo peligroso es el lag **creciente sin converger** durante minutos o un lag que supere la ventana de retención de Kafka.

#### Ejercicio verificable 3
Si cada mensaje tarda `1 segundo` en procesarse en tu consumidor Kafka y `max.poll.interval.ms` vale `300000` ms (5 minutos), ¿por qué dejar `max.poll.records = 500` provoca rebalanceos constantes?

**Respuesta esperada:** Porque procesar 500 mensajes tarda 500 segundos y supera los 300 segundos de max.poll.interval.ms
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Verifica la resiliencia de tus consumidores comprobando:
1. Que todas tus entregas críticas operan bajo **At-Least-Once** haciendo `ACK` / `commit` solo después de persistir en base de datos.
2. Que tus consumidores deduplican por `event_id` mediante clave única en la misma transacción ACID del cambio de negocio.
3. Que definiste `prefetch` acotado (RabbitMQ) o `max.poll.records` acorde al tiempo real por mensaje (Kafka).

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Consumidor idempotente probado contra entregas duplicadas y configuración de backpressure acotado* en `~/labs/mensajeria/m3`. En el [Módulo 4: Backoff, Jitter y DLQ](/curso/mensajeria/4) tomarás exactamente esta base para construir **Reintentos, Exponential Backoff con Jitter y Dead Letter Queues (DLQ)**.
