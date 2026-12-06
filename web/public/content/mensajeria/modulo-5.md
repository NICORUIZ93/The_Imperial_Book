# Módulo 5: Manejo de errores: Retries, Backoff exponencial con Jitter y Dead Letter Queues (DLQ)

> **De dónde venimos:** En el [Módulo 4: Idempotencia real](/curso/mensajeria/4) dejaste listo en `~/labs/mensajeria/aurora-msg`: *Consumidor idempotente con tabla/registro de mensajes procesados en src/08_consumidor_idempotente.mjs*. Seguimos trabajando dentro de **la misma carpeta `~/labs/mensajeria/aurora-msg`** de **Tienda Aurora Mensajería (aurora-msg)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Manejo de errores: Retries, Backoff exponencial con Jitter y Dead Letter Queues (DLQ)**.

## Aprende construyendo

### Tema 1: Errores transitorios vs permanentes y Backoff exponencial con Jitter · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- calcular espera `base * 2^intento + randomjitter` con techo máximo (`cap`): Dispersa la carga y evita estampidas
- definir `maxretries` acotado (ej. 3 a 5 intentos): Nada se reintenta infinitamente
- probar la clasificación + dlq en `src/10_retry_dlq.mjs`: Simulación determinista ejecutable

> **Antes de empezar:** Si una API externa de pagos se cae 10 segundos y tus 1 000 mensajes reintentan todos al mismo milisegundo cada 1 segundo, rematas al proveedor con una estampida (*Thundering Herd*).

> **Problema real:** Reintentar inmediatamente en un bucle `while` satura la CPU y empeora una caída temporal.

> **Modelo mental:** Separa **errores transitorios** (timeout, `503`, bloqueo BD -> reintentar con espera exponencial `1s, 2s, 4s, 8s` + **jitter aleatorio**) de **errores permanentes** (`400 Bad Request`, schema roto -> directo a **DLQ** sin perder tiempo).

#### Cómo funciona

```mermaid
flowchart LR
  Err["Error en consumidor"] --> Tipo{"¿Transitorio?"}
  Tipo -->|"Sí (<= max)"| Ret["Retry con Backoff + Jitter"]
  Tipo -->|"No / Agotados"| DLQ["Dead Letter Queue (DLQ)"]
```

1. **Calcular espera `base * 2^intento + randomJitter` con techo máximo (`cap`):** Dispersa la carga y evita estampidas.
2. **Definir `maxRetries` acotado (ej. 3 a 5 intentos):** Nada se reintenta infinitamente.
3. **Probar la clasificación + DLQ en `src/10_retry_dlq.mjs`:** Simulación determinista ejecutable.

#### Glosario del tema
- **Backoff exponencial con Jitter:** Estrategia que multiplica el tiempo de espera tras cada fallo y suma una variación aleatoria para evitar que miles de clientes reintenten al mismo instante.
- **DLQ (Dead Letter Queue):** Cola separada donde se aparcan los mensajes que no pudieron procesarse tras agotar sus reintentos, para inspección y reprocesamiento posterior.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Mensajería (aurora-msg)** · Carpeta única `~/labs/mensajeria/aurora-msg` · Archivo que creas o editas ahora: `src/10_retry_dlq.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/mensajeria/aurora-msg`: `src/08_consumidor_idempotente.mjs` · Comando para probarlo: `node src/10_retry_dlq.mjs`.

Asegúrate de estar dentro de `~/labs/mensajeria/aurora-msg` y crea o actualiza `src/10_retry_dlq.mjs`:

```js
const dlq = [];
function calcularEsperaMs(intento, base = 100, cap = 5000) {
  const exp = Math.min(cap, base * 2 ** intento);
  return Math.round(exp * (0.8 + Math.random() * 0.4));
}
function procesarConRetry(msg, handler, maxIntentos = 3) {
  for (let i = 0; i < maxIntentos; i++) {
    try {
      return handler(msg, i);
    } catch (e) {
      if (e.permanente || i === maxIntentos - 1) {
        dlq.push({ msg, error: e.message, intentos: i + 1 });
        return 'ENVIADO_A_DLQ';
      }
      calcularEsperaMs(i);
    }
  }
}
const r1 = procesarConRetry({ id: 'M1' }, () => { const e = new Error('JSON invalido'); e.permanente = true; throw e; });
const r2 = procesarConRetry({ id: 'M2' }, () => { throw new Error('503 timeout'); });
console.log('M1:', r1, '| M2:', r2, '| DLQ:', dlq.map(x => `${x.msg.id}(${x.intentos}x)`));
```

Ejecuta en tu terminal dentro de `~/labs/mensajeria/aurora-msg`:

```bash
node src/10_retry_dlq.mjs
```

`M1` (error permanente) va directo a DLQ en 1 intento; `M2` (transitorio) agota los 3 intentos antes de caer en DLQ.

> **Salida esperada:**
> ```text
> M1: ENVIADO_A_DLQ | M2: ENVIADO_A_DLQ | DLQ: [ 'M1(1x)', 'M2(3x)' ]
> ```

> **Trampa común:** Bloquear el hilo principal del consumidor haciendo `sleep(30_000)` dentro del worker: detiene el procesamiento de todos los mensajes sanos que venían detrás (*Head-of-Line Blocking*).

> **Si algo falla:**
> - **Patrón Retry Topics / Delay Queues:** Publica el fallo en un tópico/cola de retraso (`pedidos.retry.30s`) y haz `ACK` inmediato en la cola principal para no bloquear a los demás.

> **Dudas frecuentes:**
> - *¿Cuántos niveles de retry topics suelen usarse en Kafka?* Normalmente 2 o 3 (ej. `retry-1m`, `retry-10m`, `dlt` — Dead Letter Topic).

#### Ejercicio verificable 1
¿Por qué se añade *Jitter* (aleatoriedad) al tiempo de espera del backoff exponencial en sistemas distribuidos?

**Respuesta esperada:** Para evitar que miles de consumidores o clientes reintenten exactamente al mismo milisegundo creando una estampida (Thundering Herd) que vuelva a tumbar el servicio

</details>

### Tema 2: Operar la Dead Letter Queue: alertas, diagnóstico y reprocesamiento (Redrive) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- alertar cuando la tasa de entrada a la dlq supere el umbral (idealmente `> 0` en pagos): Visibilidad inmediata
- adjuntar motivo del fallo y stack resumido en headers del mensaje enviado a dlq: Diagnóstico en segundos sin rebuscar logs viejos
- asegurar que el *redrive* funciona de forma segura gracias a la idempotencia: Puedes reinyectar sin miedo a duplicar efectos

> **Antes de empezar:** Una DLQ sin alertas es un cementerio silencioso: los pedidos fallidos se acumulan meses sin que nadie se entere.

> **Problema real:** Un bug en producción manda 400 pedidos a la DLQ; nadie tiene alerta sobre `dlq_messages > 0` y los clientes llaman reclamando días después.

> **Modelo mental:** Una DLQ profesional tiene 3 elementos: **1) Alerta inmediata** si entran mensajes, **2) Cabeceras de diagnóstico** (`errorReason`, `originalTopic`, `failedAt`) y **3) Herramienta de Redrive** (reinyectar los mensajes a la cola original una vez desplegado el fix).

#### Cómo funciona

```mermaid
flowchart LR
  DLQ["DLQ (>0 -> Alerta!)"] --> Fix["1. Corregir bug en consumidor"] --> Redrive["2. Redrive seguro (idempotente)"] --> Main["Cola principal"]
```

1. **Alertar cuando la tasa de entrada a la DLQ supere el umbral (idealmente `> 0` en pagos):** Visibilidad inmediata.
2. **Adjuntar motivo del fallo y stack resumido en headers del mensaje enviado a DLQ:** Diagnóstico en segundos sin rebuscar logs viejos.
3. **Asegurar que el *redrive* funciona de forma segura gracias a la idempotencia:** Puedes reinyectar sin miedo a duplicar efectos.

#### Glosario del tema
- **Redrive (Reprocesamiento):** Acción controlada de mover mensajes desde la Dead Letter Queue de vuelta a la cola principal tras haber corregido el fallo que impidió procesarlos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Mensajería (aurora-msg)** · Carpeta única `~/labs/mensajeria/aurora-msg` · Archivo que creas o editas ahora: `src/11_dlq_redrive.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/mensajeria/aurora-msg`: `src/10_retry_dlq.mjs` · Comando para probarlo: `node src/11_dlq_redrive.mjs`.

Asegúrate de estar dentro de `~/labs/mensajeria/aurora-msg` y crea o actualiza `src/11_dlq_redrive.mjs`:

```js
const dlq = [{ id: 'PED-9', intentos: 3, motivo: 'BD_CAIDA' }];
const colaPrincipal = [];
export function redriveDlq() {
  while (dlq.length > 0) {
    const item = dlq.shift();
    colaPrincipal.push({ id: item.id, reinyectadoEn: new Date().toISOString() });
  }
}
redriveDlq();
console.log('DLQ restante:', dlq.length, '| Cola principal:', colaPrincipal.map(x => x.id));
```

Ejecuta en tu terminal dentro de `~/labs/mensajeria/aurora-msg`:

```bash
node src/11_dlq_redrive.mjs
```

Tras corregir la causa raíz, el redrive devuelve el pedido a procesamiento limpio.

> **Salida esperada:**
> ```text
> DLQ restante: 0 | Cola principal: [ 'PED-9' ]
> ```

> **Trampa común:** Hacer redrive de 50 000 mensajes de golpe a la cola principal sin limitar velocidad: puede provocar otro incidente.

> **Si algo falla:**
> - **Truco:** Prueba primero redrive con **1 solo mensaje** para verificar que el fix realmente lo procesa antes de reinyectar todo el lote.

> **Dudas frecuentes:**
> - *¿Cómo funciona DLX en RabbitMQ?* Configuras `x-dead-letter-exchange` en la cola principal; cualquier mensaje rechazado (`NACK(requeue=false)`) o expirado por TTL cae automáticamente allí.

#### Ejercicio verificable 2
¿Por qué una Dead Letter Queue (DLQ) es inútil si no tiene alertas ni un mecanismo probado de *Redrive*?

**Respuesta esperada:** Porque los mensajes fallidos se acumularían en silencio sin que el equipo se entere ni pueda reprocesarlos de forma segura una vez corregido el error

</details>

### Tema 3: Circuit Breaker en consumidores: pausar la lectura cuando el destino está caído · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- pausar el consumo (`consumer.pause()`) ante fallos sistémicos del destino: Mantiene los mensajes en el broker en lugar de volcarlos todos a la DLQ
- sondear periódicamente (*half-open*) para reanudar automáticamente al volver el servicio: Auto-recuperación sin intervención manual
- distinguir fallo de 1 mensaje (dlq) vs fallo total de la bd/api (pausar consumo): Criterio clave de resiliencia

> **Antes de empezar:** Si tu consumidor llama a una API de envíos externa que está 100 % caída durante 20 minutos, leer mensajes solo para mandarlos todos a DLQ genera trabajo manual innecesario.

> **Problema real:** Una caída de 15 minutos de un proveedor externo vacía 5 000 pedidos válidos directo a la DLQ.

> **Modelo mental:** Con un **Circuit Breaker** en el consumidor, cuando el porcentaje de fallos hacia la dependencia externa supera el umbral (ej. 50 %), el consumidor **pausa temporalmente la lectura (`pause()`)** dejando los mensajes a salvo en la cola y reanuda automáticamente cuando la dependencia vuelve.

#### Cómo funciona

```mermaid
flowchart LR
  Q["Cola intacta"] -.->|"Consumidor PAUSADO (Circuito Abierto)"| CB["Espera recuperación API externa"] -->|"Recuperada"| Run["Reanuda lectura sin ensuciar DLQ"]
```

1. **Pausar el consumo (`consumer.pause()`) ante fallos sistémicos del destino:** Mantiene los mensajes en el broker en lugar de volcarlos todos a la DLQ.
2. **Sondear periódicamente (*Half-Open*) para reanudar automáticamente al volver el servicio:** Auto-recuperación sin intervención manual.
3. **Distinguir fallo de 1 mensaje (DLQ) vs fallo total de la BD/API (Pausar consumo):** Criterio clave de resiliencia.

#### Glosario del tema
- **Circuit Breaker en consumidores:** Mecanismo que pausa temporalmente la lectura de mensajes cuando una dependencia externa falla de forma generalizada, evitando contaminar la DLQ.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Mensajería (aurora-msg)** · Carpeta única `~/labs/mensajeria/aurora-msg` · Archivo que creas o editas ahora: `docs/circuit-breaker-consumidor.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/mensajeria/aurora-msg`: `src/11_dlq_redrive.mjs` · Comando para probarlo: `test -f docs/circuit-breaker-consumidor.md && echo "Guia Circuit Breaker lista"`.

Asegúrate de estar dentro de `~/labs/mensajeria/aurora-msg` y crea o actualiza `docs/circuit-breaker-consumidor.md`:

```markdown
# Cuándo mandar a DLQ vs Pausar consumidor
- **Falla 1 mensaje aislado (datos inválidos / bug puntual):** mandar a DLQ para no bloquear a los demás.
- **Fallan todos los mensajes (BD caída / proveedor 503):** abrir Circuit Breaker y pausar lectura hasta recuperación.
```

Ejecuta en tu terminal dentro de `~/labs/mensajeria/aurora-msg`:

```bash
test -f docs/circuit-breaker-consumidor.md && echo "Guia Circuit Breaker lista"
```

Sabes exactamente cuándo aislar un mensaje y cuándo frenar la cinta transportadora entera.

> **Salida esperada:**
> ```text
> Guia Circuit Breaker lista
> ```

> **Trampa común:** Confundir un fallo general de base de datos con mensajes corruptos y mandar toda la cola de producción a la DLQ.

> **Si algo falla:**
> - **Nota:** En Kafka, incluso pausado (`consumer.pause`), recuerda seguir llamando a `poll()` para enviar heartbeats y evitar expulsión del Consumer Group.

> **Dudas frecuentes:**
> - *¿Qué métrica te avisa si un consumidor se quedó pausado?* `consumer_lag` creciendo + estado del circuit breaker en `OPEN`.

#### Ejercicio verificable 3
¿Por qué es mejor pausar un consumidor (Circuit Breaker) cuando la base de datos destino está caída, en lugar de enviar miles de mensajes sanos a la DLQ?

**Respuesta esperada:** Porque los mensajes no están corruptos; pausar los mantiene seguros y ordenados en la cola principal hasta que la base de datos vuelva, evitando un redrive masivo innecesario

</details>

> **Hacia dónde vamos:** Ya tienes listo *Motor ejecutable de reintentos con backoff + jitter y enrutamiento a DLQ en src/10_retry_dlq.mjs* dentro de `~/labs/mensajeria/aurora-msg`. En el [Módulo 6: Contratos y Schemas](/curso/mensajeria/6) continuaremos sobre estos mismos archivos para avanzar a **Contratos de eventos, Schema Registry y evolución sin romper consumidores**.
