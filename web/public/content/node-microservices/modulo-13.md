# Módulo 13: Rendimiento y escalabilidad: Event Loop, fugas de memoria y caché

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Rendimiento y escalabilidad: Event Loop, fugas de memoria y caché**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Medir el Event Loop Delay con perf_hooks antes de optimizar**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Rendimiento y escalabilidad: Event Loop, fugas de memoria y caché**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
En microservicios con Node.js, la ligereza del proceso facilita escalar horizontalmente, pero exige disciplina estricta en **contratos de API**, correlación distribuida (`trace_id`), propagación de *timeouts* con `AbortController` y manejo elegante de apagado (*graceful shutdown*) para no cortar peticiones en vuelo. En este módulo aplicas exactamente ese principio al trabajar con **Rendimiento y escalabilidad: Event Loop, fugas de memoria y caché**.

**Ficha conceptual (las 5 preguntas clave para Rendimiento y escalabilidad: Event Loop, fugas de memoria y caché):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Rendimiento y escalabilidad: Event Loop, fugas de memoria y caché** dentro de `node-microservices`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Rendimiento y escalabilidad: Event Loop, fugas de memoria y caché** en proyectos de node microservices. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `node-microservices`. |
| **Por qué se aplica aquí** | Porque dominar **Rendimiento y escalabilidad: Event Loop, fugas de memoria y caché** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Rendimiento y escalabilidad: Event Loop, fugas de memoria y caché**. |


### Tema 1: Medir el Event Loop Delay con perf_hooks antes de optimizar · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- medir siempre con `monitoreventloopdelay` de `node:perf_hooks`: Optimiza con datos, nunca a ciegas
- evitar cualquier método `*sync` en rutas http: Usa siempre versiones asíncronas (`fs/promises`, `crypto.scrypt` async)
- mover trabajo intensivo de cpu a `worker_threads`: Mantiene el hilo HTTP libre para responder peticiones

**Problema real:** Un servicio tiene latencia p99 de 2 segundos aunque la base de datos responde en 5 ms.

**Modelo mental:** El Event Loop es un único cajero rapidísimo: si alguien lo entretiene 5 minutos contando monedas (`JSON.parse` de 50 MB o `crypto.pbkdf2Sync`), se forma una fila enorme detrás.

#### Cómo funciona

```mermaid
flowchart LR
  Mon["monitorEventLoopDelay()"] --> P99["p99 delay > 50ms -> Alerta bloqueo CPU"]
```

1. **Medir siempre con `monitorEventLoopDelay` de `node:perf_hooks`:** Optimiza con datos, nunca a ciegas.
2. **Evitar cualquier método `*Sync` en rutas HTTP:** Usa siempre versiones asíncronas (`fs/promises`, `crypto.scrypt` async).
3. **Mover trabajo intensivo de CPU a `worker_threads`:** Mantiene el hilo HTTP libre para responder peticiones.

#### Conceptos clave
- **Event Loop Lag:** Retraso entre el momento en que una tarea asíncrona estaba lista y el momento en que el Event Loop pudo ejecutarla.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Sintaxis válida en monitor-event-loop.mjs
```

> **Trampa común:** Usar `fs.readFileSync` o hashing síncrono dentro de un controlador HTTP: bloquea todas las peticiones concurrentes.

**Si algo falla:**
- **¿Cómo perfilar CPU en local?** Ejecuta `node --cpu-prof server.mjs` y abre el `.cpuprofile` generado en Chrome DevTools.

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

**Problema real:** El servicio funciona bien al arrancar pero se reinicia cada 6 horas con `Exit Code 137`.

**Modelo mental:** Una fuga de memoria en Node suele ser una caja donde guardas recuerdos (`Map`, listeners sin quitar, cierres globales) y nunca tiras nada.

#### Cómo funciona

```mermaid
flowchart LR
  Heap["heapUsed sube en sierra sin bajar tras GC"] --> Leak["Fuga: Map sin límite o listener huérfano"]
```

1. **Poner siempre tamaño máximo y TTL a cualquier caché en memoria:** O mejor aún: usar Redis para estado compartido.
2. **Vigilar `process.memoryUsage().heapUsed` en métricas:** Una línea creciente que nunca vuelve a su base tras GC delata fuga.
3. **Comparar dos Heap Snapshots en DevTools:** Muestra exactamente qué tipo de objeto crece sin liberarse.

#### Conceptos clave
- **OOMKilled:** Terminación forzosa del contenedor por el kernel al superar su límite de RAM.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Sintaxis válida en cache-acotada.mjs
```

> **Trampa común:** Guardar sesiones de usuario o tokens en un `Map` infinito en memoria sin límite ni limpieza.

**Si algo falla:**
- **Advertencia `MaxListenersExceededWarning`:** Indica que estás registrando listeners `.on(...)` repetidamente sin eliminarlos.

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

**Problema real:** Un usuario inicia sesión en la réplica 1 y al siguiente clic el balanceador lo envía a la réplica 2 donde aparece desconectado.

**Modelo mental:** Un servicio **stateless** deja toda memoria duradera fuera (PostgreSQL, Redis, S3), así cualquier réplica nueva puede reemplazar a otra al instante.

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

#### Conceptos clave
- **Stateless:** Diseño donde las instancias no guardan estado de sesión ni datos persistentes localmente, permitiendo escalado horizontal libre.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Sintaxis válida en estado-instancia.mjs
```

**Trampa común:** Guardar PDFs o imágenes de usuarios dentro de `./uploads` en el contenedor: desaparecen en el siguiente despliegue.

**Si algo falla:**
- **¿`cluster` de Node o réplicas en Kubernetes?** En contenedores es preferible 1 proceso Node por contenedor y escalar réplicas con Kubernetes HPA.

#### Ejercicio verificable 3
¿Qué requisito debe cumplir un microservicio Node para poder escalar horizontalmente de 2 a 10 réplicas sin romper sesiones?

**Respuesta esperada:** Debe ser stateless, guardando sesiones, caché y archivos en almacenes externos compartidos como Redis, PostgreSQL o S3

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Medir el Event Loop Delay con perf_hooks antes de optimizar**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Rendimiento y escalabilidad: Event Loop, fugas de memoria y caché** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Dos servicios validan contratos JSON de memoria sin esquemas compartidos ni pruebas de contrato; un cambio de campo rompe al consumidor en producción.

#### Procedimiento recomendado antes de programar (Rendimiento y escalabilidad: Event Loop, fugas de memoria y caché)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Rendimiento y escalabilidad: Event Loop, fugas de memoria y caché** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Rendimiento y escalabilidad: Event Loop, fugas de memoria y caché** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Rendimiento y escalabilidad: Event Loop, fugas de memoria y caché** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Rendimiento y escalabilidad: Event Loop, fugas de memoria y caché** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Rendimiento y escalabilidad: Event Loop, fugas de memoria y caché** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Rendimiento y escalabilidad: Event Loop, fugas de memoria y caché** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 12](/curso/node-microservices/12) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 14](/curso/node-microservices/14).
