# Módulo 9: Observabilidad en Node.js: logs JSON, OpenTelemetry y Prometheus

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Observabilidad en Node.js: logs JSON, OpenTelemetry y Prometheus**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Logs estructurados JSON con correlación (estilo Pino)**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Observabilidad en Node.js: logs JSON, OpenTelemetry y Prometheus**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
En microservicios con Node.js, la ligereza del proceso facilita escalar horizontalmente, pero exige disciplina estricta en **contratos de API**, correlación distribuida (`trace_id`), propagación de *timeouts* con `AbortController` y manejo elegante de apagado (*graceful shutdown*) para no cortar peticiones en vuelo. En este módulo aplicas exactamente ese principio al trabajar con **Observabilidad en Node.js: logs JSON, OpenTelemetry y Prometheus**.

**Ficha conceptual (las 5 preguntas clave para Observabilidad en Node.js: logs JSON, OpenTelemetry y Prometheus):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Observabilidad en Node.js: logs JSON, OpenTelemetry y Prometheus** dentro de `node-microservices`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Observabilidad en Node.js: logs JSON, OpenTelemetry y Prometheus** en proyectos de node microservices. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `node-microservices`. |
| **Por qué se aplica aquí** | Porque dominar **Observabilidad en Node.js: logs JSON, OpenTelemetry y Prometheus** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Observabilidad en Node.js: logs JSON, OpenTelemetry y Prometheus**. |


### Tema 1: Logs estructurados JSON con correlación (estilo Pino) · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir siempre 1 objeto json por línea a `stdout`: Nunca guardes archivos `.log` locales dentro de contenedores efímeros
- incluir `servicio`, `nivel`, `traceid` y `timestamp` iso: Permite cruzar logs de Spring y Node del mismo pedido
- usar `pino` en producción por su bajísima sobrecarga en el event loop: Evita serializaciones pesadas bloqueantes

**Problema real:** Un cliente reporta un error en checkout y tardas 2 horas leyendo texto mezclado de 4 contenedores.

**Modelo mental:** Un log JSON estructurado es una ficha ordenable (`servicio`, `nivel`, `traceId`, `pedidoId`, `duracionMs`) que Loki o Elasticsearch filtran en milisegundos.

#### Cómo funciona

```mermaid
flowchart LR
  App["node-pedidos"] -->|"1 línea JSON"| Out["stdout -> Loki / ELK"]
```

1. **Escribir siempre 1 objeto JSON por línea a `stdout`:** Nunca guardes archivos `.log` locales dentro de contenedores efímeros.
2. **Incluir `servicio`, `nivel`, `traceId` y `timestamp` ISO:** Permite cruzar logs de Spring y Node del mismo pedido.
3. **Usar `pino` en producción por su bajísima sobrecarga en el Event Loop:** Evita serializaciones pesadas bloqueantes.

#### Conceptos clave
- **Log estructurado:** Registro emitido en formato JSON con campos consultables por máquina.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/node-microservices/aurora-node-ms` y crea o actualiza `node-pedidos/logger.mjs`:

```js
export function logJson(nivel, mensaje, contexto = {}) {
  const linea = {
    ts: new Date().toISOString(),
    nivel,
    servicio: 'node-pedidos',
    mensaje,
    ...contexto,
  };
  process.stdout.write(JSON.stringify(linea) + '
');
}
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
node --check node-pedidos/logger.mjs
```

Un solo helper consistente te asegura que cada evento emitido por `node-pedidos` es filtrable por `traceId` y `pedidoId`.

**Salida esperada:**
```text
Sintaxis válida en logger.mjs
```

> **Trampa común:** Usar `console.log` con saltos de línea multilínea que rompen los recolectores de logs de Kubernetes.

**Si algo falla:**
- **Demasiado volumen de logs `debug` en producción:** Configura nivel `info` por defecto en producción y reserva `debug` para desarrollo.

#### Ejercicio verificable 1
¿Por qué los microservicios en contenedores escriben logs JSON a `stdout` en vez de guardar archivos `.log` en disco?

**Respuesta esperada:** Porque los contenedores son efímeros y el orquestador recolecta y centraliza automáticamente todo lo que sale por stdout

</details>

### Tema 2: Propagación de trazas OpenTelemetry (traceparent W3C) en HTTP y eventos · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- propagar `traceparent` en cada `fetch` y en headers de mensajes kafka/rabbitmq: Une el flujo síncrono y asíncrono en un mismo árbol
- inicializar `@opentelemetry/sdk-node` antes de importar http/express: Permite auto-instrumentación sin ensuciar la lógica de negocio
- usar `asynclocalstorage` para mantener el contexto de traza: Evita pasar `traceId` manualmente por 10 funciones

**Problema real:** Sabes que la compra tardó 4 segundos, pero no sabes cuál de los 4 servicios causó la demora.

**Modelo mental:** Una traza distribuida es el número de seguimiento de un paquete: cada servicio añade su tramo (*span*) bajo el mismo `traceId` pasando la cabecera estándar `traceparent`.

#### Cómo funciona

```mermaid
flowchart LR
  GW["Gateway"] -->|"traceparent"| NP["node-pedidos (span 2)"]
  NP -->|"traceparent"| NC["node-catalogo (span 3)"]
```

1. **Propagar `traceparent` en cada `fetch` y en headers de mensajes Kafka/RabbitMQ:** Une el flujo síncrono y asíncrono en un mismo árbol.
2. **Inicializar `@opentelemetry/sdk-node` antes de importar HTTP/Express:** Permite auto-instrumentación sin ensuciar la lógica de negocio.
3. **Usar `AsyncLocalStorage` para mantener el contexto de traza:** Evita pasar `traceId` manualmente por 10 funciones.

#### Conceptos clave
- **`traceparent`:** Cabecera estándar W3C (`00-<traceId>-<spanId>-01`) para propagar trazas distribuidas entre servicios de cualquier lenguaje.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/node-microservices/aurora-node-ms` y crea o actualiza `node-pedidos/traza-contexto.mjs`:

```js
import { AsyncLocalStorage } from 'node:async_hooks';
import crypto from 'node:crypto';

export const contextoTraza = new AsyncLocalStorage();

export function ejecutarConTraza(traceIdEntrada, fn) {
  const traceId = traceIdEntrada || crypto.randomBytes(16).toString('hex');
  return contextoTraza.run({ traceId }, fn);
}

export function traceIdActual() {
  return contextoTraza.getStore()?.traceId ?? 'sin-traza';
}
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
node --check node-pedidos/traza-contexto.mjs
```

`AsyncLocalStorage` es la pieza nativa de Node.js que usa OpenTelemetry por debajo para recordar el `traceId` a través de promesas `async/await`.

**Salida esperada:**
```text
Sintaxis válida en traza-contexto.mjs
```

> **Trampa común:** Importar Express o `http` antes de inicializar el SDK de OpenTelemetry: la auto-instrumentación no logra envolver los módulos.

**Si algo falla:**
- **Trazas rotas al pasar por Kafka/RabbitMQ:** Inyecta `traceparent` en los headers del mensaje al publicar y extráelo en el consumidor.

#### Ejercicio verificable 2
¿Qué API nativa de Node.js permite mantener el `traceId` disponible a lo largo de llamadas `async/await` sin pasarlo como parámetro a cada función?

**Respuesta esperada:** AsyncLocalStorage

</details>

### Tema 3: Métricas RED (Rate, Errors, Duration) y endpoint /metrics para Prometheus · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- medir duración con `process.hrtime.bigint()` o `performance.now()`: Alta precisión sin depender del reloj del sistema
- evitar alta cardinalidad en etiquetas: Nunca pongas `pedidoId` ni `usuarioId` como label en Prometheus (explota la RAM)
- exponer ruta normalizada (`/api/v1/pedidos/:id`) como label: Agrupa todas las llamadas del mismo endpoint limpiamente

**Problema real:** El servicio se degrada poco a poco de 50 ms a 2 000 ms y nadie lo nota hasta que los clientes llaman a soporte.

**Modelo mental:** Las métricas **RED** son el tablero del auto: velocidad (**R**ate), luz de falla (**E**rrors) y temperatura (**D**uration).

#### Cómo funciona

```mermaid
flowchart LR
  NP["node-pedidos /metrics"] -->|"scrape cada 15s"| Prom["Prometheus"]
  Prom --> Graf["Grafana Dashboard + Alertas SLO"]
```

1. **Medir duración con `process.hrtime.bigint()` o `performance.now()`:** Alta precisión sin depender del reloj del sistema.
2. **Evitar alta cardinalidad en etiquetas:** Nunca pongas `pedidoId` ni `usuarioId` como label en Prometheus (explota la RAM).
3. **Exponer ruta normalizada (`/api/v1/pedidos/:id`) como label:** Agrupa todas las llamadas del mismo endpoint limpiamente.

#### Conceptos clave
- **Métricas RED:** Rate (peticiones/s), Errors (tasa de error) y Duration (latencia en percentiles p95/p99).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/node-microservices/aurora-node-ms` y crea o actualiza `node-pedidos/metricas-red.mjs`:

```js
export function crearRegistroMetricas() {
  const contadores = new Map();
  return {
    registrar(ruta, status) {
      const clave = `http_requests_total{ruta="${ruta}",status="${status}"}`;
      contadores.set(clave, (contadores.get(clave) ?? 0) + 1);
    },
    formatoPrometheus() {
      return [...contadores.entries()].map(([k, v]) => `${k} ${v}`).join('
') + '
';
    },
  };
}
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
node --check node-pedidos/metricas-red.mjs
```

El texto generado sigue exactamente el formato de exposición que Prometheus recolecta periódicamente (en producción usarás `prom-client`).

**Salida esperada:**
```text
Sintaxis válida en metricas-red.mjs
```

**Trampa común:** Usar la URL cruda `/api/v1/pedidos/uuid-123` como etiqueta de Prometheus: crea millones de series temporales y tumba Prometheus.

**Si algo falla:**
- **¿Medias o percentiles?** El promedio oculta lentitud; vigila siempre p95 y p99 con histogramas.

#### Ejercicio verificable 3
¿Por qué nunca debes usar un identificador único como `pedidoId` o `userId` como etiqueta (*label*) en una métrica de Prometheus?

**Respuesta esperada:** Porque genera alta cardinalidad (millones de series temporales) que agota la memoria de Prometheus

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Logs estructurados JSON con correlación (estilo Pino)**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Observabilidad en Node.js: logs JSON, OpenTelemetry y Prometheus** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un microservicio Node hace llamadas HTTP encadenadas sin `AbortController` / timeout, acumulando sockets abiertos hasta agotar descriptores.

#### Procedimiento recomendado antes de programar (Observabilidad en Node.js: logs JSON, OpenTelemetry y Prometheus)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Observabilidad en Node.js: logs JSON, OpenTelemetry y Prometheus** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Observabilidad en Node.js: logs JSON, OpenTelemetry y Prometheus** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La observabilidad correlaciona métricas (series temporales agregadas para SLIs/SLOs), logs estructurados (JSON con `trace_id`) y trazas distribuidas para localizar cuellos de botella en microservicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica que la métrica o traza aparezca etiquetada correctamente sin explosión de cardinalidad.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Observabilidad en Node.js: logs JSON, OpenTelemetry y Prometheus** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Observabilidad en Node.js: logs JSON, OpenTelemetry y Prometheus** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Observabilidad en Node.js: logs JSON, OpenTelemetry y Prometheus** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Observabilidad en Node.js: logs JSON, OpenTelemetry y Prometheus** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La observabilidad correlaciona métricas (series temporales agregadas para SLIs/SLOs), logs estructurados (JSON con `trace_id`) y trazas distribuidas para localizar cuellos de botella en microservicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica que la métrica o traza aparezca etiquetada correctamente sin explosión de cardinalidad.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 8](/curso/node-microservices/8) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 10](/curso/node-microservices/10).
