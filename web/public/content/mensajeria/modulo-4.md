# Módulo 4: Reintentos, Exponential Backoff con Jitter y Dead Letter Queues (DLQ)

> **Tu punto de partida real:** Ya garantizas idempotencia y controlas el flujo normal. Ahora resuelves qué ocurre cuando un mensaje **falla**: aprenderás a distinguir fallos temporales de mensajes corruptos (*poison pills*), reintentar con **Exponential Backoff + Jitter** sin provocar avalanchas y aislar fallos permanentes en una **Dead Letter Queue (DLQ)** con redrive seguro.

> **De dónde venimos:** En el [Módulo 3: Idempotencia y backpressure](/curso/mensajeria/3) cerraste *Consumidor idempotente probado contra entregas duplicadas y configuración de backpressure acotado*. Ahora abres `~/labs/mensajeria/m4` dentro del proyecto **Pedidos orientados a eventos (RabbitMQ y Kafka)** para dar el siguiente paso lógico: **Reintentos, Exponential Backoff con Jitter y Dead Letter Queues (DLQ)**.

## Aprende construyendo

### Tema 1: Fallos transitorios vs permanentes (`poison pills`) en el procesamiento de mensajes · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- clasificar excepciones de un consumidor en **transitorias** (*timeout*, `503`, *deadlock*) y **permanentes** (JSON inválido, esquema corrupto, regla de negocio imposible);
- evitar bucles infinitos de reencolado inmediato (*hot loop*) que queman CPU y bloquean toda la cola;
- limitar el número máximo de reintentos (`retryCount`) antes de apartar un mensaje.

> **Antes de seguir:** No todos los errores se arreglan reintentando: si un mensaje trae `monto: -50` o JSON roto, puedes reintentarlo diez millones de veces y seguirá fallando exactamente igual.

> **Problema real:** Un usuario envía un carácter corrupto que rompe el parser del consumidor. El consumidor responde `basic_nack(requeue=true)` sin contador de reintentos. El mensaje vuelve al principio de la cola y se ejecuta 2.000 veces por segundo consumiendo el 100 % de CPU mientras los mensajes sanos detrás quedan atascados.

> **Modelo mental:** Un **fallo transitorio** es encontrar una puerta temporalmente cerrada porque el encargado fue al baño: tiene sentido esperar un minuto y volver a tocar. Una **poison pill (píldora venenosa)** es un sobre dirigido a un código postal inexistente: volver a meterlo al buzón de salida solo atasca la oficina postal para todos los demás vecinos; hay que apartarlo de inmediato a una bandeja de incidencias.

#### Cómo funciona

```mermaid
flowchart LR
  Msg["Mensaje entrante"] --> Try["Procesar mensaje"]
  Try -->|"Éxito"| Ack["ACK limpio"]
  Try -->|"Error permanente (400 / JSON roto)"| DLQ["Enviar directo a DLQ (sin reintentar)"]
  Try -->|"Error transitorio (503 / Timeout)"| Cnt{"¿intentos < max?"}
  Cnt -->|"Sí"| Retry["Cola de espera / Backoff"]
  Cnt -->|"No"| DLQ
```

1. **Clasificación explícita:** Captura errores de parseo o validación como **no recuperables** y envíalos directo a DLQ sin gastar reintentos inútiles.
2. **Contador persistente:** Lleva la cuenta de reintentos en cabeceras (`x-retry-count` o metadatos del broker), nunca en una variable local en RAM que se pierde si el worker reinicia.
3. **Respeto al presupuesto de tiempo:** Nunca bloquees el bucle principal de Kafka haciendo `sleep(30s)` dentro del consumidor si eso supera `max.poll.interval.ms`.

#### Glosario del tema
- **Poison Pill:** Mensaje malformado o lógicamente inválido que provoca el fallo determinista de cualquier consumidor que intenta procesarlo.
- **Requeue Loop:** Bucle infinito destructivo en el que un mensaje fallido es reencolado y reentregado instantáneamente sin espera ni límite de intentos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pedidos orientados a eventos (RabbitMQ y Kafka)** · Carpeta `~/labs/mensajeria/m4` · Archivo/entorno terminal en `~/labs/mensajeria/m4` · Estado previo: arrancas limpio en `~/labs/mensajeria/m4` tras completar la preparación inicial del capítulo · Ejecución: `node - << 'EOF'`.

Implementa en Node.js un clasificador de errores con enrutamiento hacia ACK, cola de reintento (con tope `maxRetries = 3`) o DLQ directa ante poison pills:

```bash
node - << 'EOF'
class PermanentError extends Error {}
class TransientError extends Error {}

function enrutarFallo(msg, err, maxRetries = 3) {
  if (err instanceof PermanentError) {
    return { destino: 'DLQ', razon: 'Poison pill: ' + err.message };
  }
  const intentoActual = (msg.headers.retryCount || 0) + 1;
  if (intentoActual > maxRetries) {
    return { destino: 'DLQ', razon: `Agotados ${maxRetries} reintentos: ${err.message}` };
  }
  return { destino: 'RETRY', nextRetryCount: intentoActual };
}

console.log('JSON roto:', enrutarFallo({ headers: {} }, new PermanentError('JSON invalido')));
console.log('DB timeout #1:', enrutarFallo({ headers: {} }, new TransientError('503')));
console.log('DB timeout #4:', enrutarFallo({ headers: { retryCount: 3 } }, new TransientError('503')));
EOF
```

> **Salida esperada:** Envía el JSON roto directo a `DLQ`, el primer timeout a `RETRY` (`nextRetryCount: 1`) y el cuarto timeout a `DLQ` tras agotar `3` reintentos.

> **Trampa común:** Envolver todo el consumidor en `catch (err) { nack(requeue=true) }` tratando por igual un `SyntaxError` del JSON que un `ECONNREFUSED` temporal de PostgreSQL.

> **Si algo falla:**
> - **Un consumidor Kafka se expulsa del grupo durante los reintentos:** En lugar de dormir `60 s` en memoria dentro del handler de Kafka, publica el mensaje fallido a un *retry topic* (`pagos.retry.1m`) y confirma el offset original inmediatamente.

> **Dudas frecuentes:**
> - *¿Si muevo un mensaje fallido a un retry topic, no pierdo el orden estricto de esa clave?* Sí; en sistemas estrictamente ordenados (ej. eventos de saldo bancario), o pausas la partición afectada (`pause()`) hasta recuperar el destino o aplicas versionado/secuencia en el agregado.

#### Ejercicio verificable 1
¿Qué debes hacer cuando un consumidor detecta un error determinista de formato (como un JSON sintácticamente corrupto) en un mensaje?

**Respuesta esperada:** Enviarlo directo a la Dead Letter Queue (DLQ) sin reintentar|DLQ directa
</details>

### Tema 2: Reintentos con Exponential Backoff y Jitter para evitar tormentas de tráfico · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- calcular esperas crecientes mediante **Exponential Backoff** (`base * 2^attempt`);
- añadir aleatoriedad (**Full Jitter**) para dispersar miles de reintentos sincronizados;
- evitar el efecto **Thundering Herd** cuando una base de datos o API externa acaba de recuperarse.

> **Antes de seguir:** Si 5.000 mensajes fallan a la vez a las `12:00:00` porque el servicio de envíos cayó 10 segundos y todos esperan exactamente `5 segundos`, a las `12:00:05` volverán a golpear todos juntos exactamente en el mismo milisegundo y volverán a tumbarlo.

> **Problema real:** Tras un microcorte de red de 30 segundos, todos los workers aplican un backoff determinista (`2s`, `4s`, `8s`, `16s`). Cuando la base de datos vuelve a arrancar, recibe oleadas sincronizadas masivas que prolongan la caída durante 40 minutos adicionales.

> **Modelo mental:** Imagina que se dispara la alarma de incendios en un estadio y todos salen por la misma puerta: si el altavoz dice «todos vuelvan a intentar entrar exactamente en 10 segundos», volverán a atascar la puerta a la vez (**Thundering Herd**). Añadir **Jitter** es decirle a cada persona «espera un tiempo aleatorio entre 0 y 10 segundos»; la multitud fluye repartida y el servicio se recupera suavemente.

#### Cómo funciona

```mermaid
flowchart LR
  Fail["5.000 fallos simultáneos"] --> NoJitter["Backoff fijo: todos a t=8s -> Nuevo colapso"]
  Fail --> FullJitter["Full Jitter: random(0, min(cap, base * 2^attempt)) -> Carga distribuida"]
```

1. **Crecimiento exponencial acotado (`cap`):** Duplica la ventana en cada intento (`1s -> 2s -> 4s -> 8s...`), pero aplica siempre un techo máximo (`cap`, por ejemplo `60s`) para no esperar horas.
2. **Full Jitter:** En cada intento `i`, calcula `techo = min(cap, base * 2^i)` y elige un valor uniforme aleatorio en `[0, techo]`.
3. **Implementación sin bloquear:** En RabbitMQ implementa colas de retardo por niveles usando **TTL por cola + Dead Letter Exchange** (`retry.5s`, `retry.30s`) o el plugin `rabbitmq_delayed_message_exchange`; en Kafka usa *retry topics* por escalón.

#### Glosario del tema
- **Exponential Backoff:** Estrategia de reintento que multiplica exponencialmente el tiempo de espera tras cada fallo consecutivo para dar respiro al sistema degradado.
- **Jitter (Full Jitter):** Variación aleatoria añadida a los tiempos de espera para desincronizar clientes y prevenir tormentas de reintentos (*Thundering Herd*).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pedidos orientados a eventos (RabbitMQ y Kafka)** · Carpeta `~/labs/mensajeria/m4` · Archivo/entorno terminal en `~/labs/mensajeria/m4` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/mensajeria/m4` · Ejecución: `python3 - << 'EOF'`.

Implementa en Python la función estándar de **Exponential Backoff con Full Jitter** y observa cómo 5 workers simultáneos en el intento #3 quedan repartidos en instantes distintos:

```bash
python3 - << 'EOF'
import random

random.seed(42)

def backoff_full_jitter(attempt, base_ms=500, cap_ms=30000):
    techo = min(cap_ms, base_ms * (2 ** attempt))
    return round(random.uniform(0, techo))

for attempt in range(1, 5):
    esperas = [backoff_full_jitter(attempt) for _ in range(5)]
    print(f"Intento {attempt} (esperas ms entre 5 workers):", esperas)
EOF
```

> **Salida esperada:** Cada intento muestra valores dispersos (por ejemplo `[197, 945, 736, 223, 868]` en el intento 1, creciendo hasta rangos mayores en el intento 4), eliminando los picos sincronizados.

> **Trampa común:** Usar en RabbitMQ una sola cola de espera con TTL distinto por mensaje (`expiration` variable por mensaje): RabbitMQ solo inspecciona la expiración de la **cabeza de la cola**, por lo que un mensaje de `60s` bloquea detrás a un mensaje de `5s` (*head-of-line blocking*). Crea colas separadas con TTL fijo (`retry-5s`, `retry-30s`).

> **Si algo falla:**
> - **Los mensajes en cola de espera TTL nunca regresan a la cola principal:** Comprueba que la cola `retry-5s` tiene configurados `x-dead-letter-exchange` y `x-dead-letter-routing-key` apuntando de vuelta al Exchange de trabajo principal.

> **Dudas frecuentes:**
> - *¿Full Jitter es mejor que añadir solo +-10 % de ruido?* Sí; simulaciones reales de arquitectura muestran que *Full Jitter* (`random(0, ceiling)`) reduce drásticamente el total de trabajo desperdiciado frente a *Equal Jitter* bajo alta contención.

#### Ejercicio verificable 2
¿Por qué en RabbitMQ debes evitar mezclar mensajes con TTL de `5s` y `60s` dentro de una única cola de espera para reintentos?

**Respuesta esperada:** Porque RabbitMQ solo expira mensajes en la cabeza de la cola causando bloqueo head-of-line
</details>

### Tema 3: Dead Letter Exchanges (DLX/DLQ) en RabbitMQ/Kafka y redrive seguro tras corregir bugs · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- configurar una **Dead Letter Queue (DLQ)** con contexto completo del fallo (excepción, timestamp, topic/cola origen);
- distinguir la semántica de DLQ en RabbitMQ (`x-dead-letter-exchange`) frente a Kafka (publicar a un topic `.dlq`);
- ejecutar un **redrive seguro** (reinyectar mensajes corregidos) filtrando mensajes caducados o duplicados.

> **Antes de seguir:** Una DLQ sin alertas ni proceso de inspección es simplemente una alfombra debajo de la cual barres mensajes perdidos en silencio.

> **Problema real:** Un bug de formato envía 1.200 eventos a `pedidos.dlq` durante la madrugada. El equipo corrige el código al día siguiente, pero al no guardar la causa del error ni filtrar mensajes expirados de hace 48 horas, reinyectan todo a ciegas y cobran pedidos que ya habían sido cancelados por el cliente.

> **Modelo mental:** La **DLQ** es la sala de cuarentena de un hospital: allí llegan los casos que no pudieron curarse automáticamente, **etiquetados con su diagnóstico completo** (qué falló, cuántas veces y cuándo entró). Cuando el médico arregla el problema, no suelta a todos los pacientes sin mirar: revisa las etiquetas, descarta los que ya caducaron y reincorpora (**redrive**) únicamente los válidos de forma controlada.

#### Cómo funciona

```mermaid
flowchart LR
  Work["Cola / Topic Principal"] -->|"Agota reintentos / Poison pill"| DLQ["DLQ con cabeceras de error (x-error, failedAt)"]
  DLQ -->|"1. Alerta + diagnóstico"| Fix["2. Desplegar fix en consumidor"]
  Fix -->|"3. Redrive filtrado + límite de tasa"| Work
```

1. **Enriquecer antes de aparcar:** Añade cabeceras claras (`x-original-topic`, `x-error-class`, `x-error-message`, `x-failed-at`, `x-retry-count`) para diagnosticar sin bucear en logs viejos.
2. **Monitoreo de profundidad:** Todo mensaje nuevo en una DLQ de negocio debe disparar alerta o métrica visible (`dlq_messages_total`).
3. **Redrive controlado:** Antes de reenviar mensajes desde la DLQ hacia el flujo principal, filtra mensajes expirados por ventana de negocio, aplica *rate limit* para no inundar producción y confía en la idempotencia del consumidor.

#### Glosario del tema
- **Dead Letter Queue (DLQ):** Cola o topic secundario dedicado a almacenar mensajes que no pudieron procesarse tras agotar reintentos o por fallo permanente.
- **Redrive:** Operación controlada mediante la cual se inspeccionan, filtran y reenvían mensajes desde una DLQ hacia la cola principal tras resolver la causa raíz.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pedidos orientados a eventos (RabbitMQ y Kafka)** · Carpeta `~/labs/mensajeria/m4` · Archivo/entorno terminal en `~/labs/mensajeria/m4` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/mensajeria/m4` · Ejecución: `node - << 'EOF'`.

Implementa un script de redrive seguro en Node.js que lee mensajes de una DLQ simulada, filtra los expirados (> 24h) o aún corruptos y reinyecta los recuperables con trazabilidad:

```bash
node - << 'EOF'
const dlq = [
  { id: 'M-1', failedAt: Date.now() - 2 * 3600_000, error: 'DB_TIMEOUT', payload: { pedidoId: 'P-10' } },
  { id: 'M-2', failedAt: Date.now() - 48 * 3600_000, error: 'DB_TIMEOUT', payload: { pedidoId: 'P-01' } },
  { id: 'M-3', failedAt: Date.now() - 1 * 3600_000, error: 'INVALID_JSON', payload: null },
];

const ahora = Date.now();
const maxEdadMs = 24 * 3600_000;
const reinyectados = [];
const archivados = [];

for (const msg of dlq) {
  const expirado = (ahora - msg.failedAt) > maxEdadMs;
  if (!expirado && msg.payload && msg.error !== 'INVALID_JSON') {
    reinyectados.push({ ...msg, redrivenAt: ahora });
  } else {
    archivados.push({ id: msg.id, motivo: expirado ? 'EXPIRADO' : 'PAYLOAD_INVALIDO' });
  }
}

console.log('Reinyectados al flujo:', reinyectados.map((m) => m.id));
console.log('Descartados / auditados:', archivados);
EOF
```

> **Salida esperada:** Reinyecta únicamente `['M-1']` y archiva `M-2` (`EXPIRADO`) y `M-3` (`PAYLOAD_INVALIDO`).

> **Trampa común:** En RabbitMQ, si dejas que el mismo `x-dead-letter-exchange` apunte de regreso a la cola original sin modificar la `routing_key` ni contar intentos, creas un bucle infinito entre cola principal y DLX.

> **Si algo falla:**
> - **Un mensaje en DLQ tenía errores en solo una parte de su esquema:** Puedes aplicar una función de transformación/saneamiento aprobada durante el redrive antes de reencolar, registrando en auditoría que fue reparado.

> **Dudas frecuentes:**
> - *¿Kafka crea DLQs automáticamente?* No; a diferencia de RabbitMQ (`x-dead-letter-exchange`), en Kafka el propio código del consumidor (o frameworks como Kafka Connect / Spring Kafka) debe producir explícitamente el mensaje fallido hacia un topic `<topic>.dlq` antes de avanzar el offset principal.

#### Ejercicio verificable 3
¿Qué tres metadatos mínimos conviene adjuntar como cabeceras cuando envías un mensaje fallido hacia una Dead Letter Queue?

**Respuesta esperada:** Causa/mensaje de error, origen (cola o topic) y fecha/número de intentos
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Audita tu manejo de errores en mensajería comprobando:
1. Que separas errores permanentes (directo a DLQ) de fallos transitorios (reintento limitado).
2. Que tus reintentos aplican **Exponential Backoff + Full Jitter** sin bloquear el hilo de heartbeat/polling del broker.
3. Que cuentas con alertas sobre la DLQ y una estrategia de **redrive** que filtra mensajes expirados antes de reinyectar.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Política completa de reintentos acotados, enrutamiento DLQ y script de redrive auditable* en `~/labs/mensajeria/m4`. En el [Módulo 5: Patrones de integración](/curso/mensajeria/5) tomarás exactamente esta base para construir **Patrones de integración: Pub/Sub fan-out, Request-Reply y Claim Check**.
