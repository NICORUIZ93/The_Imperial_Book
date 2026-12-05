# Módulo 13 · Resiliencia en Node.js

En sistemas distribuidos los fallos parciales no son excepciones raras: picos de latencia, timeouts TCP, respuestas `503` y dependencias saturadas ocurren todos los días. Resiliencia en Node.js no consiste en evitar que una dependencia caiga, sino en impedir que su degradación derribe al resto de tus microservicios: cortar cascadas con **Circuit Breakers** (`opossum` / `cockatiel`), recuperar fallos transitorios sin amplificar tormentas (**Retry + Jitter**), proteger capacidad con **Rate Limiting en Redis**, acotar esperas con **Timeouts reales** y devolver respuestas degradadas seguras (**Fallback**).

## Objetivos del módulo

- Implementar máquinas de estados de **Circuit Breaker** (`CLOSED`, `OPEN`, `HALF_OPEN`) evitando golpear servicios enfermos.
- Aplicar reintentos únicamente a fallos transitorios idempotentes combinando **Exponential Backoff + Full Jitter**.
- Centralizar contadores de **Rate Limiting** en Redis para escalado horizontal evitando abusos por réplica.
- Diseñar **Timeouts** por salto con `AbortSignal.timeout` y estrategias **Fallback** que jamás falseen datos financieros o críticos.

> **De dónde venimos:** En el [Módulo 12: Spring · Resiliencia](/curso/microservicios/12) cerraste *Degradación controlada ante fallos parciales*. Ahora abres `~/labs/microservicios/m13` dentro del proyecto **Tienda Aurora distribuida** para dar el siguiente paso lógico: **Ruta Node · Resiliencia en Node.js**.

## Aprende construyendo

### Tema 1: Circuit Breaker con `opossum` o `cockatiel` · Avanzado · 120 min

> **Problema real:** El servicio `inventory` entra en degradación tardando 10 s por consulta; `orders` sigue enviándole miles de peticiones concurrentes, agota memoria y tumban todo el comercio a la vez.

> **Modelo mental:** El **Circuit Breaker** actúa como el disyuntor eléctrico de casa: en `CLOSED` deja pasar tráfico; si la tasa de fallos o timeouts supera el umbral, salta a **`OPEN`** devolviendo fallo rápido o **Fallback** al instante durante un enfriamiento; luego entra en **`HALF_OPEN`** dejando pasar unas pocas peticiones sonda para comprobar si el servicio ya sanó.

```mermaid
stateDiagram-v2
  [*] --> Closed
  Closed --> Open: fallos superan umbral
  Open --> HalfOpen: vence cooldown
  HalfOpen --> Closed: sondas exitosas
  HalfOpen --> Open: sonda vuelve a fallar
```

<details>
<summary>Capa 1: Versión esencial — Implementación y máquina de estados en Node 24</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m13` · Archivo/entorno `cb.mjs` · Estado previo: arrancas limpio en `~/labs/microservicios/m13` tras completar la preparación inicial del capítulo · Ejecución: `node cb.mjs`.

```js
// cb.mjs
class CircuitBreaker {
  constructor({ threshold = 2, cooldownMs = 1000 } = {}) {
    this.state = 'CLOSED';
    this.failures = 0;
    this.threshold = threshold;
    this.cooldownMs = cooldownMs;
    this.openedAt = 0;
  }

  async call(fn) {
    if (this.state === 'OPEN' && Date.now() - this.openedAt < this.cooldownMs) {
      throw new Error('circuit_open');
    }
    if (this.state === 'OPEN') this.state = 'HALF_OPEN';

    try {
      const result = await fn();
      this.failures = 0;
      this.state = 'CLOSED';
      return result;
    } catch (err) {
      this.failures++;
      if (this.failures >= this.threshold) {
        this.state = 'OPEN';
        this.openedAt = Date.now();
      }
      throw err;
    }
  }
}

const cb = new CircuitBreaker({ threshold: 2, cooldownMs: 10_000 });
for (let i = 0; i < 2; i++) {
  try { await cb.call(async () => { throw new Error('down'); }); } catch {}
}
try { await cb.call(async () => 'ok'); } catch (e) { console.log(e.message, cb.state); }
```

</details>

<details>
<summary>Capa 2: Profundización profesional — No cuentes `400 Bad Request` como fallo de circuito</summary>

1. En librerías reales como **`opossum`** o **`cockatiel`**, excluye del contador del disyuntor los errores de cliente (`400`, `404`, `422`): que los clientes manden JSON inválido no significa que el backend esté caído; abrir el circuito por errores `4xx` convierte errores de usuario en una caída masiva para todos.
2. Emite métricas Prometheus/OpenTelemetry (`circuit_breaker_state`) para alertar cuando un circuito lleva abierto más de 1 minuto.

</details>

> **Trampa común:** Abrir el circuito (`OPEN`) sin definir **Fallback** útil ni métricas, o reiniciar `failures` con errores `400` de validación del usuario.

#### Glosario del tema

- **`CLOSED` / `OPEN` / `HALF_OPEN`**: los tres estados clásicos del disyuntor según permita tráfico normal, corte inmediato o envíe sondas de recuperación.
- **`opossum` / `cockatiel`**: librerías maduras de resiliencia en Node.js/TypeScript con métricas, bulkheads y timeouts componibles.

#### Ejercicio verificable

¿Por qué cuando el circuito está `OPEN` las peticiones se rechazan en menos de 1 milisegundo sin tocar la red?

<details>
<summary>Ver solución comentada</summary>

Porque el Circuit Breaker cortocircuita antes de abrir socket hacia el servicio remoto: devuelve inmediatamente el Fallback configurado o lanza `circuit_open`, protegiendo tanto los hilos/RAM propios como dando respiro de recuperación al servicio sobrecargado.

</details>

---

### Tema 2: Retry con Exponential Backoff y Full Jitter · Avanzado · 120 min

> **Problema real:** Un pico breve de CPU hace fallar 1.000 peticiones a la vez; los 1.000 clientes reintentan exactamente al segundo +1, +2 y +4 de forma sincronizada, provocando olas DDOS auto-infligidas (*thundering herd*) que impiden recuperarse al servidor.

> **Modelo mental:** Reintentar a ciegas echa gasolina al fuego. Dos principios mandan: (1) reintenta **solo fallos transitorios en llamadas idempotentes** (jamás `400`/`404`), y (2) separa cada reintento exponencialmente añadiendo **Jitter aleatorio** (`random(0, cap)`), repartiendo la carga suavemente en el tiempo.

<details>
<summary>Capa 1: Versión esencial — Backoff exponencial con Full Jitter</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m13` · Archivo/entorno `retry.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/microservicios/m13` · Ejecución: `node retry.mjs`.

```js
// retry.mjs
function fullJitterDelayMs(attempt, baseMs = 100, maxMs = 2000) {
  const cap = Math.min(maxMs, baseMs * 2 ** attempt);
  return Math.floor(Math.random() * cap);
}

let calls = 0;
async function flaky() {
  calls++;
  if (calls < 3) throw new Error('503_transient');
  return 'ok';
}

async function retry(fn, attempts = 4) {
  let err;
  for (let i = 0; i < attempts; i++) {
    try {
      return await fn();
    } catch (e) {
      err = e;
      await new Promise(r => setTimeout(r, Math.min(5, fullJitterDelayMs(i))));
    }
  }
  throw err;
}

console.log(await retry(flaky), 'attempts:', calls);
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Amplificación de reintentos entre capas</summary>

**Peligro oculto (`retry amplification`)**: si Gateway reintenta 3 veces, `Orders` reintenta 3 veces y `Payments` reintenta 3 veces hacia el gateway bancario, 1 petición fallida se multiplica en **$3 \times 3 \times 3 = 27$ golpes reales**. Aplica políticas de reintento **únicamente en el borde o último llamador con visibilidad de budget**, o combina con **Token Bucket de reintentos** (máximo 10% del tráfico en retries).

</details>

> **Trampa común:** Reintentar sin límite `while(true)`, reintentar errores de validación `400`, o reintentar `POST /charges` sin `Idempotency-Key`.

#### Glosario del tema

- **Exponential Backoff**: incremento multiplicativo del tiempo de espera tras cada fallo consecutivo (`100 ms, 200 ms, 400 ms...`).
- **Full Jitter**: componente aleatorio uniforme aplicado sobre la espera calculada para evitar sincronización de clientes (**thundering herd**).

#### Ejercicio verificable

Si la pasarela externa de pagos devuelve `HTTP 402 Payment Required` (tarjeta sin fondos), ¿cuántas veces debería reintentar el backend?

<details>
<summary>Ver solución comentada</summary>

**Cero veces.** Es un error definitivo de negocio (`4xx`), no una caída transitoria de red; reintentar tres veces solo empeora la latencia del usuario y desperdicia cuota con la pasarela.

</details>

---

### Tema 3: Rate Limiting distribuido con Redis · Intermedio · 120 min

> **Problema real:** Configuras un contador en memoria JavaScript `Map` en tu API Node limitando a 60 req/min por IP en `/login`; al escalar a 6 pods detrás del balanceador, un bot envía 360 peticiones/minuto sin disparar ni un `429`.

> **Modelo mental:** Un límite en memoria RAM local aplica por pod, no para el servicio entero. Al centralizar el contador atómico en **Redis** (script Lua o `rate-limiter-flexible`), todas las réplicas comparten el mismo presupuesto global por IP, `userId` o API key y responden `429 Too Many Requests` con cabecera `Retry-After`.

<details>
<summary>Capa 1: Versión esencial — Ventana fija en memoria vs patrón atómico en Redis</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m13` · Archivo/entorno `rate.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/microservicios/m13` · Ejecución: `node rate.mjs`.

```js
// rate.mjs
class FixedWindow {
  constructor(limit, windowMs) {
    this.limit = limit;
    this.windowMs = windowMs;
    this.buckets = new Map();
  }
  allow(key, now = Date.now()) {
    const bucket = Math.floor(now / this.windowMs);
    const k = `${key}:${bucket}`;
    const count = (this.buckets.get(k) || 0) + 1;
    this.buckets.set(k, count);
    return count <= this.limit;
  }
}

const rl = new FixedWindow(2, 1000);
console.log(rl.allow('ip1', 0), rl.allow('ip1', 1), rl.allow('ip1', 2)); // true, true, false
```

En Redis con múltiples réplicas usa **Lua atómico** (`INCR key` + `PEXPIRE key windowMs` si es 1, o algoritmo **Sliding Window / Token Bucket** mediante `rate-limiter-flexible`) para evitar race conditions entre `INCR` y `EXPIRE` por separado.

</details>

<details>
<summary>Capa 2: Profundización profesional — Qué clave usar y política Fail-Open vs Fail-Closed</summary>

- **Identificador**: limita por `userId` / `apiKey` cuando el usuario ya está autenticado (en oficinas corporativas o universidades miles de usuarios comparten la misma IP NAT).
- **Si cae Redis**: decide por criticidad si el rate limiter aplica **fail-open** (deja pasar tráfico normal para no tirar la tienda entera por caída de Redis en catálogo) o **fail-closed** / límite local de emergencia (endpoint crítico `/otp/send` para evitar fraude SMS).

</details>

> **Trampa común:** Ejecutar `INCR` y después `EXPIRE` como dos comandos Redis independientes sin transacción Lua: si cae la red justo tras `INCR`, la clave queda bloqueando a esa IP **para siempre** sin TTL.

#### Glosario del tema

- **Token Bucket / Sliding Window**: algoritmos de rate limiting que suavizan picos de borde evitando el salto brusco de doble ráfaga al cambiar el minuto de reloj (*Fixed Window boundary spike*).
- **Cabecera `Retry-After`**: cabecera estándar devuelta junto a HTTP `429` o `503` indicando cuántos segundos esperar antes del próximo intento.

#### Ejercicio verificable

¿Por qué limitar únicamente por dirección IP (`req.ip`) provoca falsos positivos bloqueando usuarios inocentes en aplicaciones móviles o redes empresariales?

<details>
<summary>Ver solución comentada</summary>

Porque operadoras móviles (CGNAT), oficinas y Wi-Fi públicas enrutan a cientos o miles de personas distintas detrás de la misma IP pública; conviene combinar límites generosos por IP en anónimo con cuotas precisas por `userId`/`tenantId` tras autenticar.

</details>

---

### Tema 4: Timeouts reales en Node.js y limpieza de trabajo · Intermedio · 90 min

> **Problema real:** Un desarrollador usa `Promise.race([fetchSlow(), timeout(500)])`; la función responde "timeout" a los 500 ms, pero la petición TCP subyacente sigue viva en segundo plano consumiendo sockets, memoria y ancho de banda hasta completar.

> **Modelo mental:** Un timeout real no solo deja de escuchar el resultado: **envía una señal de cancelación real (`AbortController` / `AbortSignal.timeout`)** hacia la operación IO (`fetch`, driver Postgres `statement_timeout`, stream) para abortar trabajo y liberar sockets inmediatamente.

<details>
<summary>Capa 1: Versión esencial — Cancelación limpia con `AbortSignal`</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m13` · Archivo/entorno `timeout.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 3** dentro de `~/labs/microservicios/m13` · Ejecución: `node timeout.mjs`.

```js
// timeout.mjs
async function runWithTimeout(taskFn, ms) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new Error('timeout')), ms);
  try {
    return await taskFn(controller.signal);
  } finally {
    clearTimeout(timer);
  }
}

const slowTask = (signal) => new Promise((resolve, reject) => {
  const id = setTimeout(() => resolve('ok'), 200);
  signal.addEventListener('abort', () => {
    clearTimeout(id);
    reject(signal.reason);
  }, { once: true });
});

try {
  await runWithTimeout(slowTask, 20);
} catch (e) {
  console.log('aborted:', e.message);
}
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Tres timeouts complementarios en Node</summary>

Configura timeouts en todas las capas, nunca en una sola:
1. **HTTP saliente**: `AbortSignal.timeout(800)` en `fetch`.
2. **Base de datos**: `statement_timeout = 3000` en PostgreSQL y `connectionTimeoutMillis` en `pg.Pool`.
3. **HTTP entrante servidor**: ajusta `server.requestTimeout` y `server.headersTimeout` (protección contra ataques Slowloris).

</details>

> **Trampa común:** Usar `setTimeout` dentro de `Promise.race` olvidando `clearTimeout(timer)` en el bloque `finally`, dejando timers vivos durante segundos/minutos tras peticiones rápidas exitosas (fuga de handles).

#### Glosario del tema

- **`AbortController` / `AbortSignal`**: API estándar Web/Node para propagar señales de cancelación cooperativa a `fetch`, streams, timers y consultas cancelables.
- **`statement_timeout`**: límite máximo en PostgreSQL para abortar en el motor cualquier query lenta evitando que siga quemando CPU tras expirar el cliente Node.

#### Ejercicio verificable

Si el API Gateway corta una petición del usuario al cabo de 2 segundos (`504`), pero PostgreSQL no tiene `statement_timeout` configurado en una query pesada de reporte de 40 segundos, ¿qué sucede en el servidor SQL?

<details>
<summary>Ver solución comentada</summary>

PostgreSQL ignora que el navegador o Gateway colgaron la llamada HTTP y sigue ejecutando los 40 segundos de consulta consumiendo CPU y I/O de disco en balde. Pasar señales/timeouts hasta SQL evita que usuarios impacientes que pulsan F5 cinco veces saturen la base de datos.

</details>

---

### Tema 5: Estrategias de Fallback seguras · Intermedio · 90 min

> **Problema real:** Un servicio aplica fallback ciego devolviendo `balance = 0` o `"pago aprobado"` simulado cuando el servicio real de cuentas o fraude sufre un timeout, provocando fraudes o saldo falso visible en UI.

> **Modelo mental:** Degradar con elegancia significa saber qué **puede relajarse** y qué **debe fallar cerrado (Fail-Closed)**. Recomendaciones de productos -> array vacío o lista popular cacheada (`degraded: true`); verificar saldo o permiso de seguridad -> error explícito `503 Service Unavailable`, nunca mentir al negocio.

<details>
<summary>Capa 1: Versión esencial — Degradación segura en lecturas secundarias</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m13` · Archivo/entorno `fallback.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 4** dentro de `~/labs/microservicios/m13` · Ejecución: `node fallback.mjs`.

```js
// fallback.mjs
async function getRecommendations() {
  throw new Error('recommendations-down');
}

async function safeRecommendations() {
  try {
    return { items: await getRecommendations(), degraded: false };
  } catch {
    return { items: [], degraded: true };
  }
}

console.log(await safeRecommendations());
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Cuatro niveles clásicos de Fallback</summary>

1. **Silenciar bloque opcional**: omitir widgets no críticos en pantalla (`reseñas`, `recomendaciones`).
2. **Caché stale tolerada (`Stale-If-Error`)**: servir última lista de precios/catálogo conocida con marca temporal si el origen cae brevemente.
3. **Valor por defecto seguro**: reglas estáticas conservadoras (ej. tarifa estándar cuando falla el estimador dinámico si el negocio lo aprueba).
4. **Fail-Fast explícito (`503`)**: obligatorio para autenticación, autorización, pagos e inventario autoritativo.

</details>

> **Trampa común:** Ocultar fallos reales devolviendo valores falsos con `200 OK` en mutaciones críticas o dejar sin telemetría cuántas respuestas están sirviéndose en modo degradado.

#### Glosario del tema

- **Fail-Open vs Fail-Closed**: decisión de permitir operación degradada ante caída de dependencia (p. ej. recomendaciones) frente a rechazar explícitamente por seguridad/consistencia (auth, pagos).
- **Stale-If-Error**: patrón donde el cliente o gateway sirve datos cacheados ligeramente vencidos únicamente mientras el servicio origen responde errores `5xx`.

#### Ejercicio verificable

Clasifica si aplicarías *Fallback degradado* o *Fail-Closed (`503`)* ante caída de (a) servicio de productos similares y (b) servicio de validación de permiso RBAC.

<details>
<summary>Ver solución comentada</summary>

(a) Fallback degradado seguro (mostrar página de producto sin módulo de similares); (b) Fail-Closed (`503`/`403`) estricto, ya que autorizar por defecto cuando falla el servicio de permisos abriría brechas graves de seguridad.

</details>

---

## Cierre del módulo

La resiliencia en Node.js protege tanto al usuario como a tu clúster: apaga cascadas de fallos con Circuit Breakers que excluyen errores cliente, reintenta únicamente fallos transitorios idempotentes con backoff + full jitter, comparte contadores de Rate Limit atómicos en Redis, cancela trabajo real con `AbortSignal.timeout` y aplica fallbacks seguros diferenciando funciones opcionales de invariantes críticas.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Patrones de resiliencia con ejemplos y riesgos* en `~/labs/microservicios/m13`. En el [Módulo 14: Spring · Seguridad Spring](/curso/microservicios/14) tomarás exactamente esta base para construir **Ruta Spring · Seguridad en microservicios Spring**.
