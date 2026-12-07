# Módulo 5: Manejo de errores: Retries, Backoff exponencial con Jitter y Dead Letter Queues (DLQ)

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Manejo de errores: Retries, Backoff exponencial con Jitter y Dead Letter Queues (DLQ)**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Errores transitorios vs permanentes y Backoff exponencial con Jitter**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Manejo de errores: Retries, Backoff exponencial con Jitter y Dead Letter Queues (DLQ)**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Los sistemas de mensajería asíncrona desacoplan productores y consumidores en el tiempo y en capacidad de carga mediante colas o *topics* persistentes. En entornos distribuidos la red falla y reintenta: por eso la garantía realista suele ser **at-least-once**, haciendo obligatoria la **idempotencia** en los consumidores y el uso de *Dead Letter Queues*. En este módulo aplicas exactamente ese principio al trabajar con **Manejo de errores: Retries, Backoff exponencial con Jitter y Dead Letter Queues (DLQ)**.

**Ficha conceptual (las 5 preguntas clave para Manejo de errores: Retries, Backoff exponencial con Jitter y Dead Letter Queues (DLQ)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Manejo de errores: Retries, Backoff exponencial con Jitter y Dead Letter Queues (DLQ)** dentro de `mensajeria`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Manejo de errores: Retries, Backoff exponencial con Jitter y Dead Letter Queues (DLQ)** en proyectos de mensajeria. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `mensajeria`. |
| **Por qué se aplica aquí** | Porque dominar **Manejo de errores: Retries, Backoff exponencial con Jitter y Dead Letter Queues (DLQ)** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Manejo de errores: Retries, Backoff exponencial con Jitter y Dead Letter Queues (DLQ)**. |


### Tema 1: Errores transitorios vs permanentes y Backoff exponencial con Jitter · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- calcular espera `base * 2^intento + randomjitter` con techo máximo (`cap`): Dispersa la carga y evita estampidas
- definir `maxretries` acotado (ej. 3 a 5 intentos): Nada se reintenta infinitamente
- probar la clasificación + dlq en `src/10_retry_dlq.mjs`: Simulación determinista ejecutable

**Problema real:** Reintentar inmediatamente en un bucle `while` satura la CPU y empeora una caída temporal.

**Modelo mental:** Separa **errores transitorios** (timeout, `503`, bloqueo BD -> reintentar con espera exponencial `1s, 2s, 4s, 8s` + **jitter aleatorio**) de **errores permanentes** (`400 Bad Request`, schema roto -> directo a **DLQ** sin perder tiempo).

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

#### Conceptos clave
- **Backoff exponencial con Jitter:** Estrategia que multiplica el tiempo de espera tras cada fallo y suma una variación aleatoria para evitar que miles de clientes reintenten al mismo instante.
- **DLQ (Dead Letter Queue):** Cola separada donde se aparcan los mensajes que no pudieron procesarse tras agotar sus reintentos, para inspección y reprocesamiento posterior.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
M1: ENVIADO_A_DLQ | M2: ENVIADO_A_DLQ | DLQ: [ 'M1(1x)', 'M2(3x)' ]
```

> **Trampa común:** Bloquear el hilo principal del consumidor haciendo `sleep(30_000)` dentro del worker: detiene el procesamiento de todos los mensajes sanos que venían detrás (*Head-of-Line Blocking*).

**Si algo falla:**
- **Patrón Retry Topics / Delay Queues:** Publica el fallo en un tópico/cola de retraso (`pedidos.retry.30s`) y haz `ACK` inmediato en la cola principal para no bloquear a los demás.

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

**Problema real:** Un bug en producción manda 400 pedidos a la DLQ; nadie tiene alerta sobre `dlq_messages > 0` y los clientes llaman reclamando días después.

**Modelo mental:** Una DLQ profesional tiene 3 elementos: **1) Alerta inmediata** si entran mensajes, **2) Cabeceras de diagnóstico** (`errorReason`, `originalTopic`, `failedAt`) y **3) Herramienta de Redrive** (reinyectar los mensajes a la cola original una vez desplegado el fix).

#### Cómo funciona

```mermaid
flowchart LR
  DLQ["DLQ (>0 -> Alerta!)"] --> Fix["1. Corregir bug en consumidor"] --> Redrive["2. Redrive seguro (idempotente)"] --> Main["Cola principal"]
```

1. **Alertar cuando la tasa de entrada a la DLQ supere el umbral (idealmente `> 0` en pagos):** Visibilidad inmediata.
2. **Adjuntar motivo del fallo y stack resumido en headers del mensaje enviado a DLQ:** Diagnóstico en segundos sin rebuscar logs viejos.
3. **Asegurar que el *redrive* funciona de forma segura gracias a la idempotencia:** Puedes reinyectar sin miedo a duplicar efectos.

#### Conceptos clave
- **Redrive (Reprocesamiento):** Acción controlada de mover mensajes desde la Dead Letter Queue de vuelta a la cola principal tras haber corregido el fallo que impidió procesarlos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
DLQ restante: 0 | Cola principal: [ 'PED-9' ]
```

> **Trampa común:** Hacer redrive de 50 000 mensajes de golpe a la cola principal sin limitar velocidad: puede provocar otro incidente.

**Si algo falla:**
- **Truco:** Prueba primero redrive con **1 solo mensaje** para verificar que el fix realmente lo procesa antes de reinyectar todo el lote.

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

**Problema real:** Una caída de 15 minutos de un proveedor externo vacía 5 000 pedidos válidos directo a la DLQ.

**Modelo mental:** Con un **Circuit Breaker** en el consumidor, cuando el porcentaje de fallos hacia la dependencia externa supera el umbral (ej. 50 %), el consumidor **pausa temporalmente la lectura (`pause()`)** dejando los mensajes a salvo en la cola y reanuda automáticamente cuando la dependencia vuelve.

#### Cómo funciona

```mermaid
flowchart LR
  Q["Cola intacta"] -.->|"Consumidor PAUSADO (Circuito Abierto)"| CB["Espera recuperación API externa"] -->|"Recuperada"| Run["Reanuda lectura sin ensuciar DLQ"]
```

1. **Pausar el consumo (`consumer.pause()`) ante fallos sistémicos del destino:** Mantiene los mensajes en el broker en lugar de volcarlos todos a la DLQ.
2. **Sondear periódicamente (*Half-Open*) para reanudar automáticamente al volver el servicio:** Auto-recuperación sin intervención manual.
3. **Distinguir fallo de 1 mensaje (DLQ) vs fallo total de la BD/API (Pausar consumo):** Criterio clave de resiliencia.

#### Conceptos clave
- **Circuit Breaker en consumidores:** Mecanismo que pausa temporalmente la lectura de mensajes cuando una dependencia externa falla de forma generalizada, evitando contaminar la DLQ.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Guia Circuit Breaker lista
```

**Trampa común:** Confundir un fallo general de base de datos con mensajes corruptos y mandar toda la cola de producción a la DLQ.

**Si algo falla:**
- **Nota:** En Kafka, incluso pausado (`consumer.pause`), recuerda seguir llamando a `poll()` para enviar heartbeats y evitar expulsión del Consumer Group.

#### Ejercicio verificable 3
¿Por qué es mejor pausar un consumidor (Circuit Breaker) cuando la base de datos destino está caída, en lugar de enviar miles de mensajes sanos a la DLQ?

**Respuesta esperada:** Porque los mensajes no están corruptos; pausar los mantiene seguros y ordenados en la cola principal hasta que la base de datos vuelva, evitando un redrive masivo innecesario

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Errores transitorios vs permanentes y Backoff exponencial con Jitter**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Manejo de errores: Retries, Backoff exponencial con Jitter y Dead Letter Queues (DLQ)** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un mensaje malformado falla infinitamente y bloquea la cola en bucle en lugar de derivarse a una *Dead Letter Queue* (DLQ) tras N reintentos.

#### Procedimiento recomendado antes de programar (Manejo de errores: Retries, Backoff exponencial con Jitter y Dead Letter Queues (DLQ))

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Manejo de errores: Retries, Backoff exponencial con Jitter y Dead Letter Queues (DLQ)** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Manejo de errores: Retries, Backoff exponencial con Jitter y Dead Letter Queues (DLQ)** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Manejo de errores: Retries, Backoff exponencial con Jitter y Dead Letter Queues (DLQ)** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Manejo de errores: Retries, Backoff exponencial con Jitter y Dead Letter Queues (DLQ)** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Manejo de errores: Retries, Backoff exponencial con Jitter y Dead Letter Queues (DLQ)** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Manejo de errores: Retries, Backoff exponencial con Jitter y Dead Letter Queues (DLQ)** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 4](/curso/mensajeria/4) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 6](/curso/mensajeria/6).
