# Módulo 5: Caché distribuida, locks y sesiones stateless con Redis en Node.js

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Caché distribuida, locks y sesiones stateless con Redis en Node.js**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Patrón Cache-Aside con Redis, TTL y jitter en Node.js**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Caché distribuida, locks y sesiones stateless con Redis en Node.js**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
En microservicios con Node.js, la ligereza del proceso facilita escalar horizontalmente, pero exige disciplina estricta en **contratos de API**, correlación distribuida (`trace_id`), propagación de *timeouts* con `AbortController` y manejo elegante de apagado (*graceful shutdown*) para no cortar peticiones en vuelo. En este módulo aplicas exactamente ese principio al trabajar con **Caché distribuida, locks y sesiones stateless con Redis en Node.js**.

**Ficha conceptual (las 5 preguntas clave para Caché distribuida, locks y sesiones stateless con Redis en Node.js):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Caché distribuida, locks y sesiones stateless con Redis en Node.js** dentro de `node-microservices`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Caché distribuida, locks y sesiones stateless con Redis en Node.js** en proyectos de node microservices. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `node-microservices`. |
| **Por qué se aplica aquí** | Porque dominar **Caché distribuida, locks y sesiones stateless con Redis en Node.js** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Caché distribuida, locks y sesiones stateless con Redis en Node.js**. |


### Tema 1: Patrón Cache-Aside con Redis, TTL y jitter en Node.js · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: implementar Cache-Aside sobre Redis en Node.js con TTL aleatorio (*jitter*), invalidación explícita tras escrituras y degradación limpia si Redis no responde.

**Problema real:** Cuando escalas `node-catalogo` a 6 réplicas, un `Map` en memoria de Node genera datos inconsistentes entre réplicas y, tras un reinicio, todas las peticiones golpean PostgreSQL simultáneamente provocando un efecto estampida (*cache stampede*).

**Modelo mental:** Redis actúa como memoria ultrarrápida compartida por todas las réplicas. En **Cache-Aside**, el servicio consulta primero Redis; si hay *miss*, lee de PostgreSQL, guarda el JSON serializado con un TTL + *jitter* aleatorio y devuelve el resultado.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  C["Cliente HTTP"] --> S["node-catalogo (N réplicas)"]
  S -->|"1. GET producto:42"| R["Redis compartido"]
  R -->|"HIT (1 ms)"| S
  S -->|"2. MISS → SELECT"| DB["PostgreSQL"]
  DB --> S
  S -->|"3. SET EX (TTL + jitter)"| R
```

1. **Lectura rápida (HIT):** si la clave existe en Redis, respondes en ~1 ms sin tocar PostgreSQL.
2. **Relleno controlado (MISS):** ante ausencia, consultas la fuente de verdad (PostgreSQL) y guardas en Redis con TTL + variación aleatoria (*jitter*) para evitar expiraciones masivas simultáneas.
3. **Degradación elegante:** si Redis se cae temporalmente, el catch registra el fallo y lee directo de PostgreSQL en vez de tumbar toda la API con `500`.

#### Conceptos clave
- **Cache-Aside:** Estrategia donde la aplicación lee primero de caché y, ante fallo, carga desde la base de datos y repuebla la caché.
- **TTL con jitter:** Tiempo de vida base más un porcentaje aleatorio (ej. 60 s + 0–15 s) que dispersa las expiraciones en el tiempo.
- **Cache Stampede:** Tormenta de consultas idénticas a la base de datos cuando una clave popular expira bajo tráfico alto.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Crea el archivo `node-catalogo/cache-aside.mjs` con un adaptador Cache-Aside desacoplado (funciona con cliente Redis real o en memoria para pruebas rápidas):

```bash
mkdir -p ~/labs/node-microservices/aurora-node-ms/node-catalogo
cd ~/labs/node-microservices/aurora-node-ms
```

```js
// node-catalogo/cache-aside.mjs
export function ttlConJitter(baseSegundos, maxJitter = 15) {
  return baseSegundos + Math.floor(Math.random() * (maxJitter + 1));
}

export async function leerConCache({ cache, clave, ttlBase = 60, cargarDesdeBd }) {
  try {
    const enCache = await cache.get(clave);
    if (enCache) return { fuente: 'redis', dato: JSON.parse(enCache) };
  } catch (err) {
    console.warn('[cache-degradada]', err.message);
  }

  const dato = await cargarDesdeBd();
  if (dato !== null) {
    try {
      await cache.set(clave, JSON.stringify(dato), { EX: ttlConJitter(ttlBase) });
    } catch (err) {
      console.warn('[cache-set-ignorado]', err.message);
    }
  }
  return { fuente: 'postgres', dato };
}

// Prueba local inmediata sin dependencias externas
const fakeRedis = new Map();
const adaptador = {
  get: async (k) => fakeRedis.get(k) ?? null,
  set: async (k, v) => { fakeRedis.set(k, v); },
};

const r1 = await leerConCache({
  cache: adaptador,
  clave: 'catalogo:v1:producto:sku-10',
  cargarDesdeBd: async () => ({ sku: 'sku-10', precioCentavos: 49900 }),
});
const r2 = await leerConCache({
  cache: adaptador,
  clave: 'catalogo:v1:producto:sku-10',
  cargarDesdeBd: async () => { throw new Error('No debería consultar BD en HIT'); },
});
console.log({ primera: r1.fuente, segunda: r2.fuente });
```

```bash
node node-catalogo/cache-aside.mjs
```

> **Trampa común:** Olvidar `try/catch` alrededor de `cache.get` y `cache.set`; si Redis reinicia durante 2 segundos, un error no capturado convierte un caché opcional en una caída total del microservicio.

#### Ejercicio verificable 1
Ejecuta `node node-catalogo/cache-aside.mjs` y comprueba qué valor imprime para `primera` y `segunda`.

**Respuesta esperada:** `{ primera: 'postgres', segunda: 'redis' }`

</details>

### Tema 2: Locks distribuidos seguros (SET NX PX + token de propiedad) · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: prevenir condiciones de carrera entre réplicas Node (como doble descuento de inventario o doble ejecución de un cron) usando locks distribuidos con `SET NX PX` y liberación verificada por token.

**Problema real:** Si dos instancias de `node-pedidos` ejecutan al mismo tiempo el cobro del pedido `P-900` o un job de cierre diario, ambos procesos leen saldo suficiente y cobran dos veces al cliente.

**Modelo mental:** Un lock distribuido es un testigo atómico con fecha de caducidad (`SET lock:P-900 <token> NX PX 5000`). Solo quien posee el token exacto puede borrar la clave al terminar, evitando liberar el lock de otro trabajador si la pausa del proceso superó el TTL.

#### CÓMO FUNCIONA
```mermaid
sequenceDiagram
  participant W1 as Worker Node 1
  participant R as Redis
  participant W2 as Worker Node 2
  W1->>R: SET lock:P-900 token-A NX PX 5000
  R-->>W1: OK (adquirido)
  W2->>R: SET lock:P-900 token-B NX PX 5000
  R-->>W2: nil (ocupado)
  W1->>R: Lua: if GET == token-A then DEL
  R-->>W1: 1 (liberado de forma segura)
```

1. **Adquisición atómica:** `NX` (solo si no existe) + `PX` (expiración en milisegundos) en un solo comando evita locks eternos si el proceso muere.
2. **Token único (UUID):** identifica inequívocamente al dueño actual del lock.
3. **Liberación condicional atómica:** un script Lua compara el token antes de hacer `DEL` para nunca borrar el lock adquirido por otro worker.

#### Conceptos clave
- **`SET NX PX`:** Comando atómico de Redis que crea una clave solo si no existe y fija su expiración en milisegundos.
- **Token de propiedad:** UUID generado por cada intento de lock para verificar quién tiene permiso de liberarlo.
- **Fencing Token:** Número monótono creciente enviado al almacén final (PostgreSQL) para rechazar escrituras tardías de un worker congelado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```js
// node-pedidos/lock-distribuido.mjs
import { randomUUID } from 'node:crypto';

export const LUA_RELEASE = `
if redis.call("GET", KEYS[1]) == ARGV[1] then
  return redis.call("DEL", KEYS[1])
else
  return 0
end`;

export async function ejecutarConLock(redis, recurso, ttlMs, tarea) {
  const token = randomUUID();
  const clave = `lock:${recurso}`;
  const ok = await redis.set(clave, token, { NX: true, PX: ttlMs });
  if (!ok) return { ejecutado: false, motivo: 'LOCK_OCUPADO' };
  try {
    const resultado = await tarea();
    return { ejecutado: true, resultado };
  } finally {
    await redis.eval(LUA_RELEASE, { keys: [clave], arguments: [token] });
  }
}

// Simulación determinista de contención entre 2 réplicas
const store = new Map();
const fakeRedis = {
  set: async (k, v, opts) => {
    if (opts?.NX && store.has(k)) return null;
    store.set(k, v);
    return 'OK';
  },
  eval: async (_lua, { keys: [k], arguments: [tok] }) => {
    if (store.get(k) === tok) { store.delete(k); return 1; }
    return 0;
  },
};

const [a, b] = await Promise.all([
  ejecutarConLock(fakeRedis, 'pedido-900', 5000, async () => 'COBRADO'),
  ejecutarConLock(fakeRedis, 'pedido-900', 5000, async () => 'DUPLICADO'),
]);
console.log({ a, b, lockLimpio: store.size === 0 });
```

```bash
node node-pedidos/lock-distribuido.mjs
```

> **Trampa común:** Liberar con un simple `await redis.del(clave)` sin verificar el token; si tu proceso se pausó más allá del TTL y otra réplica tomó el lock, tu `DEL` borraría el lock ajeno y permitiría ejecución paralela corrupta.

#### Ejercicio verificable 2
Ejecuta `node node-pedidos/lock-distribuido.mjs` y comprueba qué ocurre con las dos réplicas simultáneas (`a` y `b`) y si el lock queda limpio al terminar.

**Respuesta esperada:** `a.ejecutado` es `true` (`COBRADO`), `b.ejecutado` es `false` (`LOCK_OCUPADO`) y `lockLimpio` es `true`.

</details>

### Tema 3: Escalado horizontal stateless e invalidación segura · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: diseñar servicios Node 100 % *stateless* (sin sesiones ni archivos temporales locales) y combinar invalidación por evento con TTL corto para mantener coherencia entre réplicas.

**Problema real:** Guardar carritos de compra o sesiones de usuario en memoria del proceso Node rompe el login en cuanto el balanceador de carga envía la siguiente petición a otra réplica.

**Modelo mental:** Un microservicio escalable trata cada contenedor como desechable (*cattle, not pets*): el estado efímero compartido vive en Redis, el estado durable vive en PostgreSQL y los archivos binarios viven en Object Storage (S3/Floci).

#### CÓMO FUNCIONA
```mermaid
flowchart TB
  LB["Load Balancer / Gateway"] --> N1["node-pedidos #1 (stateless)"]
  LB --> N2["node-pedidos #2 (stateless)"]
  N1 --> R["Redis (sesiones + caché + rate-limit)"]
  N2 --> R
  N1 --> PG["PostgreSQL propio"]
  N2 --> PG
```

1. **Cero estado en RAM:** cualquier réplica puede atender cualquier petición HTTP sin afinidad de sesión (*sticky sessions*).
2. **Invalidación explícita:** cuando `catalogo` actualiza un precio, borra `catalogo:v1:producto:<id>` y emite un evento para otros consumidores.
3. **Límite de memoria (`maxmemory-policy`):** configura `allkeys-lru` en instancias exclusivas de caché, pero **nunca** mezcles caché evictable con colas o locks críticos en el mismo Redis sin aislar políticas.

#### Conceptos clave
- **Stateless:** Servicio que no guarda estado de sesión en la memoria del proceso, permitiendo agregar o destruir réplicas libremente.
- **`allkeys-lru`:** Política de Redis que expulsa las claves menos usadas recientemente cuando se alcanza el límite de memoria.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Crea `node-catalogo/compose-redis.yaml` para levantar Redis 7 con límite de memoria explícito y política LRU segura para caché:

```yaml
services:
  redis-cache:
    image: redis:7.4-alpine
    command: ["redis-server", "--maxmemory", "128mb", "--maxmemory-policy", "allkeys-lru"]
    ports:
      - "6379:6379"
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 3s
      retries: 5
```

```bash
docker compose -f node-catalogo/compose-redis.yaml config --services
```

**Trampa común:** Usar la misma instancia de Redis con `allkeys-lru` para guardar sesiones activas, rate limits y locks distribuidos; bajo presión de memoria, Redis puede expulsar tu lock activo antes de que expire su TTL.

#### Ejercicio verificable 3
Valida el archivo con `docker compose -f node-catalogo/compose-redis.yaml config --services` y verifica qué política de expulsión de memoria se configuró para el caché.

**Respuesta esperada:** El comando devuelve `redis-cache` y la política configurada es `allkeys-lru`.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Patrón Cache-Aside con Redis, TTL y jitter en Node.js**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Caché distribuida, locks y sesiones stateless con Redis en Node.js** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Los logs se escriben en texto plano sin `correlationId`, haciendo imposible rastrear una petición a través de 4 servicios.

#### Procedimiento recomendado antes de programar (Caché distribuida, locks y sesiones stateless con Redis en Node.js)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Caché distribuida, locks y sesiones stateless con Redis en Node.js** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Caché distribuida, locks y sesiones stateless con Redis en Node.js** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Caché distribuida, locks y sesiones stateless con Redis en Node.js** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Caché distribuida, locks y sesiones stateless con Redis en Node.js** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Caché distribuida, locks y sesiones stateless con Redis en Node.js** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Caché distribuida, locks y sesiones stateless con Redis en Node.js** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 4](/curso/node-microservices/4) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 6](/curso/node-microservices/6).
