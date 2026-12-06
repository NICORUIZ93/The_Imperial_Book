# Módulo 13: Rendimiento y escalabilidad: Event Loop, fugas de memoria y caché

> **De dónde venimos:** En el [Módulo 12: Docker/K8s/CI Node](/curso/node-microservices/12) dejaste listo en `~/labs/node-microservices/aurora-node-ms`: *Dockerfile multi-stage non-root, manifiesto K8s con probes y workflow CI para node-pedidos*. Seguimos trabajando dentro de **la misma carpeta `~/labs/node-microservices/aurora-node-ms`** de **Tienda Aurora Microservicios (aurora-ms)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Ruta Node · Rendimiento y escalabilidad: Event Loop, fugas de memoria y caché**.

## Aprende construyendo

### Tema 1: Medir el Event Loop Delay con perf_hooks antes de optimizar · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- medir siempre con `monitoreventloopdelay` de `node:perf_hooks`: Optimiza con datos, nunca a ciegas
- evitar cualquier método `*sync` en rutas http: Usa siempre versiones asíncronas (`fs/promises`, `crypto.scrypt` async)
- mover trabajo intensivo de cpu a `worker_threads`: Mantiene el hilo HTTP libre para responder peticiones

> **Antes de empezar:** Node.js atiende miles de conexiones en un solo hilo JavaScript. Si una operación pesada (como un regex malicioso o comprimir un archivo síncronamente) bloquea ese hilo 300 ms, TODOS los usuarios se congelan 300 ms.

> **Problema real:** Un servicio tiene latencia p99 de 2 segundos aunque la base de datos responde en 5 ms.

> **Modelo mental:** El Event Loop es un único cajero rapidísimo: si alguien lo entretiene 5 minutos contando monedas (`JSON.parse` de 50 MB o `crypto.pbkdf2Sync`), se forma una fila enorme detrás.

#### Cómo funciona

```mermaid
flowchart LR
  Mon["monitorEventLoopDelay()"] --> P99["p99 delay > 50ms -> Alerta bloqueo CPU"]
```

1. **Medir siempre con `monitorEventLoopDelay` de `node:perf_hooks`:** Optimiza con datos, nunca a ciegas.
2. **Evitar cualquier método `*Sync` en rutas HTTP:** Usa siempre versiones asíncronas (`fs/promises`, `crypto.scrypt` async).
3. **Mover trabajo intensivo de CPU a `worker_threads`:** Mantiene el hilo HTTP libre para responder peticiones.

#### Glosario del tema
- **Event Loop Lag:** Retraso entre el momento en que una tarea asíncrona estaba lista y el momento en que el Event Loop pudo ejecutarla.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/node-microservices/aurora-node-ms` · Archivo que creas o editas ahora: `node-catalogo/monitor-event-loop.mjs` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/node-microservices/aurora-node-ms`: `node-catalogo/package.json` · Comando para probarlo: `node --check node-catalogo/monitor-event-loop.mjs`.

Asegúrate de estar dentro de `~/labs/node-microservices/aurora-node-ms` y crea o actualiza `node-catalogo/monitor-event-loop.mjs`:

```js
import { monitorEventLoopDelay } from 'node:perf_hooks';

export function iniciarMonitorEventLoop() {
  const hist = monitorEventLoopDelay({ resolution: 20 });
  hist.enable();
  return {
    p99Ms: () => Number((hist.percentile(99) / 1e6).toFixed(2)),
    detener: () => hist.disable(),
  };
}
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
node --check node-catalogo/monitor-event-loop.mjs
```

`percentile(99) / 1e6` convierte nanosegundos a milisegundos listos para exponer en `/metrics`.

> **Salida esperada:**
> ```text
> Sintaxis válida en monitor-event-loop.mjs
> ```

> **Trampa común:** Usar `fs.readFileSync` o hashing síncrono dentro de un controlador HTTP: bloquea todas las peticiones concurrentes.

> **Si algo falla:**
> - **¿Cómo perfilar CPU en local?** Ejecuta `node --cpu-prof server.mjs` y abre el `.cpuprofile` generado en Chrome DevTools.

> **Dudas frecuentes:**
> - *¿Cuándo escalar horizontalmente con réplicas?* Cuando el servicio es stateless y la CPU promedio supera el 60–70 % de forma sostenida.

#### Ejercicio verificable 1
¿Por qué nunca debes llamar funciones síncronas pesadas (`readFileSync`, `pbkdf2Sync`) dentro de una ruta HTTP en Node.js?

**Respuesta esperada:** Porque bloquean el único hilo del Event Loop y retrasan todas las demás peticiones concurrentes

</details>

### Tema 2: Detectar fugas de memoria (Memory Leaks) y límites de caché local · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- poner siempre tamaño máximo y ttl a cualquier caché en memoria: O mejor aún: usar Redis para estado compartido
- vigilar `process.memoryusage().heapused` en métricas: Una línea creciente que nunca vuelve a su base tras GC delata fuga
- comparar dos heap snapshots en devtools: Muestra exactamente qué tipo de objeto crece sin liberarse

> **Antes de empezar:** Un `Map` global al que solo le insertas datos sin expiración ni límite crece poco a poco hasta que Kubernetes mata el contenedor por falta de memoria (OOMKilled).

> **Problema real:** El servicio funciona bien al arrancar pero se reinicia cada 6 horas con `Exit Code 137`.

> **Modelo mental:** Una fuga de memoria en Node suele ser una caja donde guardas recuerdos (`Map`, listeners sin quitar, cierres globales) y nunca tiras nada.

#### Cómo funciona

```mermaid
flowchart LR
  Heap["heapUsed sube en sierra sin bajar tras GC"] --> Leak["Fuga: Map sin límite o listener huérfano"]
```

1. **Poner siempre tamaño máximo y TTL a cualquier caché en memoria:** O mejor aún: usar Redis para estado compartido.
2. **Vigilar `process.memoryUsage().heapUsed` en métricas:** Una línea creciente que nunca vuelve a su base tras GC delata fuga.
3. **Comparar dos Heap Snapshots en DevTools:** Muestra exactamente qué tipo de objeto crece sin liberarse.

#### Glosario del tema
- **OOMKilled:** Terminación forzosa del contenedor por el kernel al superar su límite de RAM.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/node-microservices/aurora-node-ms` · Archivo que creas o editas ahora: `node-catalogo/cache-acotada.mjs` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/node-microservices/aurora-node-ms`: `node-catalogo/package.json` · Comando para probarlo: `node --check node-catalogo/cache-acotada.mjs`.

Asegúrate de estar dentro de `~/labs/node-microservices/aurora-node-ms` y crea o actualiza `node-catalogo/cache-acotada.mjs`:

```js
export class CacheLruSimple {
  constructor(maxEntradas = 500, ttlMs = 30_000) {
    this.maxEntradas = maxEntradas;
    this.ttlMs = ttlMs;
    this.datos = new Map();
  }
  obtener(clave) {
    const item = this.datos.get(clave);
    if (!item || Date.now() > item.expira) { this.datos.delete(clave); return null; }
    return item.valor;
  }
  guardar(clave, valor) {
    if (this.datos.size >= this.maxEntradas) this.datos.delete(this.datos.keys().next().value);
    this.datos.set(clave, { valor, expira: Date.now() + this.ttlMs });
  }
}
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
node --check node-catalogo/cache-acotada.mjs
```

Al tener techo (`maxEntradas`) y expiración (`ttlMs`), la memoria consumida queda estrictamente acotada para siempre.

> **Salida esperada:**
> ```text
> Sintaxis válida en cache-acotada.mjs
> ```

> **Trampa común:** Guardar sesiones de usuario o tokens en un `Map` infinito en memoria sin límite ni limpieza.

> **Si algo falla:**
> - **Advertencia `MaxListenersExceededWarning`:** Indica que estás registrando listeners `.on(...)` repetidamente sin eliminarlos.

> **Dudas frecuentes:**
> - *¿Caché local o Redis?* Redis es la regla en múltiples réplicas; una caché local mínima de 5 segundos solo se añade encima para datos calientes de lectura extrema.

#### Ejercicio verificable 2
¿Qué señal en las métricas de memoria indica una fuga de memoria (*memory leak*) en un servicio Node?

**Respuesta esperada:** Que heapUsed crece continuamente con el tiempo sin regresar a su línea base después de las recolecciones de basura (GC)

</details>

### Tema 3: Escalado horizontal stateless, backpressure y load leveling · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- externalizar sesiones, caché y colas fuera del proceso: Cada réplica es intercambiable
- nivelar picos de escritura con colas (*load leveling*): Absorbe campañas tipo Black Friday sin ahogar PostgreSQL
- aplicar backpressure en streams (`pipeline`): Nunca leas archivos gigantes en RAM de una sola vez

> **Antes de empezar:** Para escalar de 1 a 20 réplicas detrás de un balanceador, tu servicio no puede guardar sesiones ni archivos subidos en su disco local.

> **Problema real:** Un usuario inicia sesión en la réplica 1 y al siguiente clic el balanceador lo envía a la réplica 2 donde aparece desconectado.

> **Modelo mental:** Un servicio **stateless** deja toda memoria duradera fuera (PostgreSQL, Redis, S3), así cualquier réplica nueva puede reemplazar a otra al instante.

#### Cómo funciona

```mermaid
flowchart LR
  LB["Balanceador"] --> R1["node-pedidos #1"]
  LB --> R2["node-pedidos #2"]
  R1 --> Redis["Redis + PostgreSQL + Cola"]
  R2 --> Redis
```

1. **Externalizar sesiones, caché y colas fuera del proceso:** Cada réplica es intercambiable.
2. **Nivelar picos de escritura con colas (*load leveling*):** Absorbe campañas tipo Black Friday sin ahogar PostgreSQL.
3. **Aplicar backpressure en streams (`pipeline`):** Nunca leas archivos gigantes en RAM de una sola vez.

#### Glosario del tema
- **Stateless:** Diseño donde las instancias no guardan estado de sesión ni datos persistentes localmente, permitiendo escalado horizontal libre.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/node-microservices/aurora-node-ms` · Archivo que creas o editas ahora: `node-pedidos/estado-instancia.mjs` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/node-microservices/aurora-node-ms`: `node-pedidos/package.json` · Comando para probarlo: `node --check node-pedidos/estado-instancia.mjs`.

Asegúrate de estar dentro de `~/labs/node-microservices/aurora-node-ms` y crea o actualiza `node-pedidos/estado-instancia.mjs`:

```js
import os from 'node:os';

export function infoInstancia() {
  return {
    servicio: 'node-pedidos',
    host: os.hostname(),
    uptimeSegundos: Math.floor(process.uptime()),
  };
}
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
node --check node-pedidos/estado-instancia.mjs
```

Exponer el `hostname` en diagnósticos internos ayuda a verificar que el balanceador reparte tráfico entre tus réplicas.

> **Salida esperada:**
> ```text
> Sintaxis válida en estado-instancia.mjs
> ```

> **Trampa común:** Guardar PDFs o imágenes de usuarios dentro de `./uploads` en el contenedor: desaparecen en el siguiente despliegue.

> **Si algo falla:**
> - **¿`cluster` de Node o réplicas en Kubernetes?** En contenedores es preferible 1 proceso Node por contenedor y escalar réplicas con Kubernetes HPA.

> **Dudas frecuentes:**
> - *¿Qué hace `stream.pipeline`?* Conecta streams aplicando backpressure y cerrando recursos automáticamente si hay error.

#### Ejercicio verificable 3
¿Qué requisito debe cumplir un microservicio Node para poder escalar horizontalmente de 2 a 10 réplicas sin romper sesiones?

**Respuesta esperada:** Debe ser stateless, guardando sesiones, caché y archivos en almacenes externos compartidos como Redis, PostgreSQL o S3

</details>

> **Hacia dónde vamos:** Ya tienes listo *Monitor de Event Loop delay en perf_hooks y estrategia Cache-Aside segura para node-catalogo* dentro de `~/labs/node-microservices/aurora-node-ms`. En el [Módulo 14: Gobernanza Node](/curso/node-microservices/14) continuaremos sobre estos mismos archivos para avanzar a **Ruta Node · Gobernanza, DDD, Strangler Fig y operación sostenible**.
