# Módulo 4: Trazas distribuidas: TraceId, Spans y propagación W3C traceparent

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Trazas distribuidas: TraceId, Spans y propagación W3C traceparent**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Anatomía de una traza: Trace, Root Span, Child Spans y atributos**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Trazas distribuidas: TraceId, Spans y propagación W3C traceparent**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Monitorear dice si algo está caído; **observar** permite explicar *por qué* ocurre un comportamiento inédito combinando los tres pilares: **métricas** (agregados numéricos y percentiles p95/p99), **logs estructurados** (eventos discretos con contexto JSON) y **trazas distribuidas** (recorrido completo de una petición). En este módulo aplicas exactamente ese principio al trabajar con **Trazas distribuidas: TraceId, Spans y propagación W3C traceparent**.

**Ficha conceptual (las 5 preguntas clave para Trazas distribuidas: TraceId, Spans y propagación W3C traceparent):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Trazas distribuidas: TraceId, Spans y propagación W3C traceparent** dentro de `observabilidad`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Trazas distribuidas: TraceId, Spans y propagación W3C traceparent** en proyectos de observabilidad. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `observabilidad`. |
| **Por qué se aplica aquí** | Porque dominar **Trazas distribuidas: TraceId, Spans y propagación W3C traceparent** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Trazas distribuidas: TraceId, Spans y propagación W3C traceparent**. |


### Tema 1: Anatomía de una traza: Trace, Root Span, Child Spans y atributos · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear `src/traza.mjs` generando `traceid` (32 hex), `spanid` (16 hex) y midiendo duración con `performance.now()`: Implementación real del estándar W3C
- añadir atributos semánticos útiles (`http.route`, `db.system`, `aurora.sku`): Filtra trazas por negocio o error
- marcar spans fallidos con `status: error` y registrar la excepción: Destacan en rojo en la cascada

**Problema real:** Un endpoint tarda 900 ms y el equipo optimiza el código JavaScript (que solo tardaba 4 ms) sin ver que había 12 consultas SQL secuenciales (N+1) de 70 ms cada una.

**Modelo mental:** La vista en cascada (*waterfall*) de una traza revela en 1 segundo problemas N+1, llamadas secuenciales que debían ir en paralelo y timeouts de terceros.

#### Cómo funciona

```mermaid
flowchart LR
  Root["Root Span: POST /pedidos (420ms)"] --> S1["Child 1: validar (5ms)"]
  Root --> S2["Child 2: SQL INSERT (35ms)"]
  Root --> S3["Child 3: HTTP pagos (375ms)"]
```

1. **Crear `src/traza.mjs` generando `traceId` (32 hex), `spanId` (16 hex) y midiendo duración con `performance.now()`:** Implementación real del estándar W3C.
2. **Añadir atributos semánticos útiles (`http.route`, `db.system`, `aurora.sku`):** Filtra trazas por negocio o error.
3. **Marcar spans fallidos con `status: ERROR` y registrar la excepción:** Destacan en rojo en la cascada.

#### Conceptos clave
- **Span:** Unidad individual de trabajo cronometrada dentro de una traza, con `spanId`, `parentSpanId`, inicio, fin y atributos.
- **`traceparent` (W3C):** Cabecera HTTP estándar `00-<32-hex-traceId>-<16-hex-spanId>-01` para continuar la misma traza entre servicios.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/observabilidad/aurora-obs` y crea o actualiza `src/traza.mjs`:

```js
import crypto from 'node:crypto';

export function crearTraceparent(traceIdExistente) {
  const traceId = traceIdExistente ?? crypto.randomBytes(16).toString('hex');
  const spanId = crypto.randomBytes(8).toString('hex');
  return { traceId, spanId, header: `00-${traceId}-${spanId}-01` };
}

export async function medirSpan(nombre, traceId, fn) {
  const inicio = performance.now();
  const res = await fn();
  const duracionMs = Number((performance.now() - inicio).toFixed(2));
  return { nombre, traceId, duracionMs, res };
}

const tp = crearTraceparent();
console.log(tp.header, await medirSpan('consulta_catalogo', tp.traceId, async () => 'OK'));
```

Ejecuta en tu terminal dentro de `~/labs/observabilidad/aurora-obs`:

```bash
node src/traza.mjs
```

Acabas de construir una cabecera `traceparent` 100 % conforme al estándar W3C y medir un span real.

**Salida esperada:**
```text
00-<32hex>-<16hex>-01 { nombre: consulta_catalogo, ... }
```

> **Trampa común:** Crear un span por cada iteración de un bucle de 50 000 elementos en memoria: destruye CPU y genera trazas gigantes ilegibles.

**Si algo falla:**
- **Regla:** Crea spans en fronteras de red, BD, colas y casos de uso principales (5–30 spans por traza típica).

#### Ejercicio verificable 1
¿Cuál es el formato estándar de la cabecera HTTP W3C `traceparent`?

**Respuesta esperada:** 00-<traceId de 32 hex>-<spanId de 16 hex>-<flags de 2 hex>

</details>

### Tema 2: Propagación de contexto en asíncrono (AsyncLocalStorage) y colas de mensajes · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- inyectar `traceparent` en cada cliente http saliente y cada mensaje de broker: Trazabilidad sin cortes
- extraer `traceparent` entrante en el middleware/consumidor: Continúa el mismo `traceId`
- usar *span links* en procesos batch que agrupan varios pedidos: Relaciona sin crear árboles gigantes

**Problema real:** La traza se corta en `pedidos-service` y `pagos-service` abre una traza nueva desconectada al leer Kafka.

**Modelo mental:** En Node usa `AsyncLocalStorage` (en Java MDC/Observation, en Go `context.Context`) para mantener el contexto activo automáticamente, y usa **Span Links** cuando un consumidor por lotes procesa eventos de múltiples trazas.

#### Cómo funciona

```mermaid
flowchart LR
  P["Productor inyecta traceparent en header Kafka"] --> K["Kafka"] --> C["Consumidor extrae traceparent -> Span hijo/link"]
```

1. **Inyectar `traceparent` en cada cliente HTTP saliente y cada mensaje de broker:** Trazabilidad sin cortes.
2. **Extraer `traceparent` entrante en el middleware/consumidor:** Continúa el mismo `traceId`.
3. **Usar *Span Links* en procesos batch que agrupan varios pedidos:** Relaciona sin crear árboles gigantes.

#### Conceptos clave
- **Span Link:** Enlace en OpenTelemetry que conecta un span con una o más trazas relacionadas sin relación estricta padre-hijo (ideal para batches y colas).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/observabilidad/aurora-obs` y crea o actualiza `docs/propagacion-contexto.md`:

```markdown
# Propagación de contexto sin cortes
- **HTTP:** cabecera `traceparent` en middleware entrante y cliente saliente.
- **Kafka / RabbitMQ:** inyectar `traceparent` en headers del mensaje al publicar y extraerlo en el consumidor.
- **Batches:** usar Span Links para unir múltiples trazas productoras.
```

Ejecuta en tu terminal dentro de `~/labs/observabilidad/aurora-obs`:

```bash
test -f docs/propagacion-contexto.md && echo "Guia propagacion lista"
```

Con esto tus trazas atraviesan tanto llamadas HTTP síncronas como eventos asíncronos.

**Salida esperada:**
```text
Guia propagacion lista
```

> **Trampa común:** Crear un cliente HTTP nuevo a mano saltándose el wrapper/SDK instrumentado: corta el `traceparent` silenciosamente.

**Si algo falla:**
- **Nota:** Las librerías de auto-instrumentación de OpenTelemetry ya inyectan y extraen `traceparent` automáticamente en HTTP, Express, Spring, pg y Kafka.

#### Ejercicio verificable 2
¿Qué mecanismo de OpenTelemetry se recomienda cuando un worker procesa un lote de 20 eventos provenientes de 20 trazas distintas?

**Respuesta esperada:** Span Links

</details>

### Tema 3: Atributos semánticos de OpenTelemetry y detección de N+1 en trazas · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- seguir las convenciones semánticas oficiales de otel para http, bd y mensajería: Interoperabilidad total
- añadir atributos propios de negocio con prefijo de tu empresa (`aurora.sku`, `aurora.tier`): Sin colisionar con el estándar
- usar las trazas en staging para cazar consultas sql n+1 antes de producción: Optimización visual instantánea

**Problema real:** Un equipo llama `ruta`, otro `endpoint` y otro `path`, rompiendo los mapas automáticos de servicios.

**Modelo mental:** Al seguir las **OpenTelemetry Semantic Conventions**, cualquier backend dibuja solo el mapa de arquitectura (`gateway -> pedidos -> postgresql`) y detecta errores y N+1 visualmente.

#### Cómo funciona

```mermaid
flowchart LR
  Sem["Semantic Conventions (http.*, db.*, messaging.*)"] --> Map["Mapa automático de servicios + alertas N+1"]
```

1. **Seguir las convenciones semánticas oficiales de OTel para HTTP, BD y mensajería:** Interoperabilidad total.
2. **Añadir atributos propios de negocio con prefijo de tu empresa (`aurora.sku`, `aurora.tier`):** Sin colisionar con el estándar.
3. **Usar las trazas en staging para cazar consultas SQL N+1 antes de producción:** Optimización visual instantánea.

#### Conceptos clave
- **Semantic Conventions:** Diccionario oficial de nombres estándar de atributos y métricas de OpenTelemetry (`http.*`, `db.*`, `service.name`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/observabilidad/aurora-obs` y crea o actualiza `docs/semantica-otel.md`:

```markdown
# Atributos estándar recomendados (OTel Semantic Conventions)
- Recurso: `service.name`, `service.version`, `deployment.environment.name`.
- Negocio propio: `aurora.sku`, `aurora.cliente_tier` (sin PII).
```

Ejecuta en tu terminal dentro de `~/labs/observabilidad/aurora-obs`:

```bash
test -f docs/semantica-otel.md && echo "Semantica OTel lista"
```

Etiquetar `service.version` permite ver inmediatamente tras un despliegue Canary si la nueva versión empeoró la latencia.

**Salida esperada:**
```text
Semantica OTel lista
```

**Trampa común:** Poner consultas SQL completas con datos literales de usuarios sin sanitizar dentro de `db.statement`: expone PII en las trazas.

**Si algo falla:**
- **Nota:** Los SDKs de OTel sanitizan parámetros SQL (`SELECT * FROM pedidos WHERE id = ?`) automáticamente si lo mantienes habilitado.

#### Ejercicio verificable 3
¿Por qué debes usar el atributo estándar `service.version` y prefijos propios (`aurora.*`) en tus spans de OpenTelemetry?

**Respuesta esperada:** Porque permite a los backends agrupar y comparar versiones automáticamente sin colisionar con las convenciones estándar de OTel

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Anatomía de una traza: Trace, Root Span, Child Spans y atributos**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Trazas distribuidas: TraceId, Spans y propagación W3C traceparent** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Los logs no incluyen nivel (`ERROR`/`WARN`), timestamp estructurado ni `trace_id`, obligando a buscar errores a mano entre miles de líneas.

#### Procedimiento recomendado antes de programar (Trazas distribuidas: TraceId, Spans y propagación W3C traceparent)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Trazas distribuidas: TraceId, Spans y propagación W3C traceparent** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Trazas distribuidas: TraceId, Spans y propagación W3C traceparent** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La observabilidad correlaciona métricas (series temporales agregadas para SLIs/SLOs), logs estructurados (JSON con `trace_id`) y trazas distribuidas para localizar cuellos de botella en microservicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica que la métrica o traza aparezca etiquetada correctamente sin explosión de cardinalidad.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Trazas distribuidas: TraceId, Spans y propagación W3C traceparent** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Trazas distribuidas: TraceId, Spans y propagación W3C traceparent** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La observabilidad correlaciona métricas (series temporales agregadas para SLIs/SLOs), logs estructurados (JSON con `trace_id`) y trazas distribuidas para localizar cuellos de botella en microservicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica que la métrica o traza aparezca etiquetada correctamente sin explosión de cardinalidad.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Trazas distribuidas: TraceId, Spans y propagación W3C traceparent** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Trazas distribuidas: TraceId, Spans y propagación W3C traceparent** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La observabilidad correlaciona métricas (series temporales agregadas para SLIs/SLOs), logs estructurados (JSON con `trace_id`) y trazas distribuidas para localizar cuellos de botella en microservicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica que la métrica o traza aparezca etiquetada correctamente sin explosión de cardinalidad.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 3](/curso/observabilidad/3) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 5](/curso/observabilidad/5).
