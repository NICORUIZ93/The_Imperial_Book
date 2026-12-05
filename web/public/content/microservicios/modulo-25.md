# Módulo 25 · Performance, memoria y escalabilidad en Node.js

Escalar un microservicio Node.js exige identificar primero con datos dónde está el cuello de botella real: lecturas repetidas sin caché, bloqueos de CPU dentro del único hilo del Event Loop, fugas silenciosas de memoria hasta `OOMKilled`, o límites arquitectónicos que impiden escalar horizontalmente. Este módulo cubre estrategias prácticas de caching con invalidación real, profiling del Event Loop, diagnóstico de **memory leaks**, clustering multi-núcleo y **load leveling** con colas frente a picos repentinos.

## Objetivos del módulo

- Diseñar capas de caché **Cache-Aside + TTL + invalidación por evento** evitando servir precios o stock obsoletos.
- Medir antes de optimizar localizando código bloqueante del Event Loop mediante **`perf_hooks` (`monitorEventLoopDelay`)** y **Flamegraphs (`--prof` / `0x`)**.
- Identificar y corregir **Memory Leaks** habituales en Node.js (mapas globales sin límite, listeners sin limpiar, closures retenidas).
- Escalar horizontalmente sin estado en memoria local, aprovechar los núcleos del host y suavizar picos de tráfico con colas (**Load Leveling + Backpressure**).

> **De dónde venimos:** En el [Módulo 24: Node · Docker/K8s/CI Node](/curso/microservicios/24) cerraste *Pipeline y despliegue operativo para microservicios Node*. Ahora abres `~/labs/microservicios/m25` dentro del proyecto **Tienda Aurora distribuida** para dar el siguiente paso lógico: **Ruta Node · Performance y escalabilidad en Node**.

## Aprende construyendo

### Tema 1: Capas de caché e invalidación consciente · Intermedio · 120 min

> **Problema real:** Un servicio cachea resultados en un `Map` para acelerar respuestas, pero nunca expira ni invalida entradas; los clientes ven precios antiguos horas después de cambiar en base de datos, y peor: cada réplica tiene un mapa distinto.

> **Modelo mental:** Cachear es fácil; **invalidar a tiempo** es lo difícil. Combina un **TTL corto con jitter** como red de seguridad más invalidación explícita ante cambios (**`@evict` / evento**), compartiendo el estado en **Redis** cuando hay múltiples réplicas y protegiendo la BD ante expiraciones masivas.

<details>
<summary>Capa 1: Versión esencial — Patrón Cache-Aside con TTL en Node</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m25` · Archivo/entorno `cache.mjs` · Estado previo: arrancas limpio en `~/labs/microservicios/m25` tras completar la preparación inicial del capítulo · Ejecución: `node cache.mjs`.

```js
// cache.mjs
const cache = new Map();

function getWithTtl(key, ttlMs, loader, now = Date.now()) {
  const entry = cache.get(key);
  if (entry && now < entry.expiresAt) return { source: 'cache', value: entry.value };
  const value = loader();
  cache.set(key, { value, expiresAt: now + ttlMs });
  return { source: 'load', value };
}

console.log(getWithTtl('p1', 5000, () => 100, 0));
console.log(getWithTtl('p1', 5000, () => 100, 1000));
console.log(getWithTtl('p1', 5000, () => 100, 6000));
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Capas de caché del navegador al backend</summary>

Ordena tus cachés de fuera hacia dentro para máxima eficiencia:
1. **CDN / Edge (`Cache-Control: public, max-age=60, stale-while-revalidate=300`)** para activos estáticos y respuestas públicas idénticas para todos los usuarios.
2. **Redis distribuido** para estado de catálogo compartido entre todas las réplicas Node.
3. **LRU en memoria acotado (`lru-cache`)** solo para configuraciones casi estáticas que toleran segundos de latencia de refresco sin riesgo financiero.

</details>

> **Trampa común:** Guardar datos personalizados de usuario en cachés CDN o en cachés sin incluir `userId`/`tenantId` en la clave, o usar caché local infinita sin `max` ni `ttl`.

#### Glosario del tema

- **Cache-Aside con TTL**: patrón donde la app consulta caché antes de BD y guarda el resultado con caducidad acotada.
- **`stale-while-revalidate`**: directiva HTTP/caché que sirve instantáneamente una copia ligeramente expirada mientras la refresca en segundo plano.

#### Ejercicio verificable

¿Por qué un objeto `const cache = new Map()` en un módulo Node jamás debe usarse sin límite de tamaño ni TTL en un catálogo de 500.000 productos?

<details>
<summary>Ver solución comentada</summary>

Porque crecerá indefinidamente con cada producto consultado hasta llenar la RAM disponible de V8 y tumbar el contenedor por `Out Of Memory`, además de desincronizarse entre distintas réplicas horizontales.

</details>

---

### Tema 2: Profiling y medición de Event Loop Delay · Avanzado · 120 min

> **Problema real:** Un desarrollador sospecha que PostgreSQL es lento y reescribe consultas enteras durante tres días sin mejora alguna; un flamegraph muestra después que el 85% del tiempo se perdía en una función síncrona de regex/crypto en memoria bloqueando todo el Event Loop.

> **Modelo mental:** Jamás optimices por intuición: **mide primero**. Utiliza **`perf_hooks.monitorEventLoopDelay()`** en runtime para detectar latencias ocultas de bloqueo y genera CPU profiles (`node --cpu-prof`) o flamegraphs antes de tocar una línea de código.

<details>
<summary>Capa 1: Versión esencial — Medir duración precisa y monitorizar Event Loop</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m25` · Archivo/entorno `prof.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/microservicios/m25` · Ejecución: `node prof.mjs`.

```js
// prof.mjs
import { performance, monitorEventLoopDelay } from 'node:perf_hooks';

const histogram = monitorEventLoopDelay({ resolution: 10 });
histogram.enable();

const t0 = performance.now();
let sum = 0;
for (let i = 0; i < 5_000_000; i++) sum += i;
const elapsedMs = +(performance.now() - t0).toFixed(2);

histogram.disable();
console.log({ sumPositive: sum > 0, elapsedMs, p99DelayMs: +(histogram.percentile(99) / 1e6).toFixed(2) });
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Liberar el Event Loop (`Worker Threads`)</summary>

Si realmente tienes tareas intensivas de CPU ineludibles (generación PDF, resize de imágenes, parsing CSV masivo, criptografía pesada no nativa), muévelas fuera del hilo principal HTTP hacia un pool de **`node:worker_threads`** (como **Piscina**) o a un servicio/cola worker independiente para no congelar nunca las respuestas de los demás usuarios.

</details>

> **Trampa común:** Ejecutar `JSON.parse`/`JSON.stringify` sobre payloads gigantes (decenas de MB) en el hilo HTTP o usar funciones síncronas (`fs.readFileSync`, `pbkdf2Sync`, regex complejos vulnerables a ReDoS) en handlers Express/Fastify.

#### Glosario del tema

- **Event Loop Delay**: tiempo extra de espera que sufren callbacks listos porque el único hilo de ejecución JS está bloqueado por trabajo síncrono pesado o pausas largas de GC.
- **Flamegraph**: visualización jerárquica donde el ancho de cada bloque representa cuánto tiempo total de CPU consumió cada función y su cadena de llamadas.

#### Ejercicio verificable

En un endpoint HTTP Node.js que responde normalmente en 5 ms, ¿qué le ocurre a otros 50 clientes concurrentes si una sola petición ejecuta un bucle síncrono de cálculo que tarda 800 ms?

<details>
<summary>Ver solución comentada</summary>

Todos los 50 clientes quedan congelados al menos ~800 ms adicionales aunque sus peticiones fueran triviales (`GET /health`), porque el Event Loop de JavaScript es cooperativo y no interrumpe una función síncrona hasta que retorna.

</details>

---

### Tema 3: Diagnóstico de Memory Leaks y gestión del Heap · Avanzado · 120 min

> **Problema real:** Un microservicio Node funciona estable al arrancar con 90 MB RSS, pero su consumo crece en diente de sierra ascendente durante 18 horas hasta estrellarse repetidamente con `FATAL ERROR: Reached heap limit Allocation failed - JavaScript heap out of memory`.

> **Modelo mental:** Un **Memory Leak** ocurre cuando objetos temporales quedan anclados accidentalmente en referencias vivas de larga duración (cachés `Map` sin tope, arrays globales de auditoría, `EventEmitter` / listeners añadidos en cada request sin `.off()`, timers sin `clearInterval`) impidiendo que el recolector de basura V8 los libere.

<details>
<summary>Capa 1: Versión esencial — Patrón típico de retención frente a LRU acotado</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m25` · Archivo/entorno `leak-vs-bounded.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/microservicios/m25` · Ejecución: `node leak-vs-bounded.mjs`.

```js
// leak-vs-bounded.mjs
const unboundedMap = new Map();
for (let i = 0; i < 1000; i++) {
  unboundedMap.set(i, { payload: 'x'.repeat(100) });
}
console.log('unbounded size:', unboundedMap.size);

// Alternativa acotada simple por inserción LRU básica:
const bounded = new Map();
const MAX_ITEMS = 100;
function putBounded(k, v) {
  if (bounded.size >= MAX_ITEMS) bounded.delete(bounded.keys().next().value);
  bounded.set(k, v);
}
for (let i = 0; i < 1000; i++) putBounded(i, i);
console.log('bounded size:', bounded.size);
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Heap Snapshots comparativos</summary>

Para encontrar la raíz exacta de un leak real: captura dos o tres **Heap Snapshots** espaciados bajo carga sintética (`kill -USR2` / `--heapsnapshot-signal` / Chrome DevTools Inspector -> Comparison view) y ordena por **Delta positivo (# New / Retained Size)**. La pestaña de **Retainers** muestra exactamente qué variable global o closure sujeta los objetos en memoria.

</details>

> **Trampa común:** Registrar listeners (`emitter.on('data', ...)`) dentro de handlers de peticiones HTTP sin eliminarlos al cerrar la conexión (provocando además el aviso clásico `MaxListenersExceededWarning`).

#### Glosario del tema

- **Retainer Path**: cadena exacta de referencias desde la raíz de GC (`global`, módulos activos, stack activo) que mantiene vivo un objeto en el Heap impidiendo liberarlo.
- **Heap Snapshot**: fotografía completa de todos los objetos alojados en memoria V8 y sus referencias para comparar crecimiento entre dos instantes `t1` y `t2`.

#### Ejercicio verificable

¿Por qué un solo Heap Snapshot casi nunca basta para probar un Memory Leak, y por qué siempre debes comparar al menos dos o tres bajo carga?

<details>
<summary>Ver solución comentada</summary>

Un único snapshot solo muestra memoria en uso legítimo en ese instante (cachés calientes, objetos pendientes de próximo GC menor). Comparando snapshots tras ejecuciones repetidas del mismo endpoint ves qué tipo de objetos aumenta monotónicamente sin liberarse jamás después de forzar GC.

</details>

---

### Tema 4: Escalado horizontal, Load Leveling y Backpressure · Avanzado · 120 min

> **Problema real:** Un evento promocional envía 5.000 webhooks por segundo a tu API Node; aunque agregues 20 réplicas HTTP, todas atacan a la vez la misma base PostgreSQL provocando una caída total en segundos.

> **Modelo mental:** Escalar horizontalmente exige que los nodos HTTP sean **stateless** (estado de sesión/rate-limit en Redis/BD) y que las cargas pesadas pasen por un embudo amortiguador (**Load Leveling mediante colas BullMQ/SQS/Kafka** + control de **Backpressure** en streams): aceptas el evento rápido (`202 Accepted`), lo encolas de forma durable y tus workers drenan al ritmo constante que PostgreSQL soporta sano.

<details>
<summary>Capa 1: Versión esencial — Cola amortiguadora de picos (Load Leveling)</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m25` · Archivo/entorno `load-leveling.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 3** dentro de `~/labs/microservicios/m25` · Ejecución: `node load-leveling.mjs`.

```js
// load-leveling.mjs
const bufferQueue = [];

function acceptWebhook(job) {
  bufferQueue.push(job);
  return { status: 202, queued: bufferQueue.length };
}

function drainBatch(workerCapacity) {
  return bufferQueue.splice(0, workerCapacity);
}

acceptWebhook('evt-1');
acceptWebhook('evt-2');
acceptWebhook('evt-3');
console.log('processed-batch:', drainBatch(2));
console.log('remaining:', bufferQueue.length);
```

</details>

<details>
<summary>Capa 2: Profundización profesional — `stream.pipeline` contra fugas de memoria y Clustering</summary>

1. **Backpressure en Streams**: nunca leas ni reenvíes archivos/respuestas grandes cargándolos enteros con `Buffer` ni ignorando `.write() === false`. Usa siempre **`stream/promises.pipeline(source, transform, dest)`**, que pausa automáticamente la lectura rápida cuando la escritura lenta se satura.
2. **En contenedores Kubernetes**: prefiere correr **1 proceso Node por pod pequeño (1 vCPU)** y dejar el escalado a Kubernetes HPA antes que meter procesos maestros pesados `node:cluster` dentro de contenedores grandes, simplificando monitoreo, memoria y recuperación ante fallos.

</details>

> **Trampa común:** Escalar réplicas horizontales de una app Node que guarda sesiones de usuario, contadores de rate limit o colas `Bull` locales en RAM, rompiendo el servicio aleatoriamente según qué pod atienda la petición.

#### Glosario del tema

- **Load Leveling (Queue-based)**: desacoplar picos instantáneos de entrada mediante una cola duradera para que trabajadores secundarios consuman a una tasa constante digerible por la BD.
- **`stream.pipeline`**: utilidad estándar de Node.js que conecta streams gestionando automáticamente *backpressure*, cierre ante errores y limpieza de file descriptors.

#### Ejercicio verificable

¿Por qué ante un pico de 3.000 notificaciones/segundo hacia envío de emails o procesamiento pesado es mejor responder `202 Accepted` con cola que aumentar `maxReplicas` de PostgreSQL?

<details>
<summary>Ver solución comentada</summary>

Porque las conexiones concurrentes y escrituras masivas en PostgreSQL escalan mal por contención de bloqueos y IOPS; aplanar la curva con una cola durable protege la base de datos y te permite procesar el pico completo en segundos sin tirar el sistema transaccional principal.

</details>

---

## Cierre del módulo

Rendimiento y escalabilidad en Node.js significan medir antes de optimizar: cachés acotados con TTL e invalidación en Redis, vigilancia constante del Event Loop (`perf_hooks` + offloading a Workers cuando toca CPU), prevención de memory leaks comparando snapshots, streams seguros con `pipeline()` y load leveling frente a picos repentinos.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Performance basada en evidencia* en `~/labs/microservicios/m25`. En el [Módulo 26: Spring · Gobernanza y FinOps](/curso/microservicios/26) tomarás exactamente esta base para construir **Ruta Spring · Gobernanza, FinOps y organización**.
