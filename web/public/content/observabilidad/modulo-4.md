# Módulo 4: Trazas distribuidas: TraceId, Spans y propagación W3C traceparent

> **De dónde venimos:** En el [Módulo 3: Grafana y Loki](/curso/observabilidad/3) dejaste listo en `~/labs/observabilidad/aurora-obs`: *Diseño de dashboard JSON/guía y consultas LogQL para aurora-obs*. Seguimos trabajando dentro de **la misma carpeta `~/labs/observabilidad/aurora-obs`** de **Plataforma Tienda Aurora Obs (aurora-obs)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Trazas distribuidas: TraceId, Spans y propagación W3C traceparent**.

## Aprende construyendo

### Tema 1: Anatomía de una traza: Trace, Root Span, Child Spans y atributos · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear `src/traza.mjs` generando `traceid` (32 hex), `spanid` (16 hex) y midiendo duración con `performance.now()`: Implementación real del estándar W3C
- añadir atributos semánticos útiles (`http.route`, `db.system`, `aurora.sku`): Filtra trazas por negocio o error
- marcar spans fallidos con `status: error` y registrar la excepción: Destacan en rojo en la cascada

> **Antes de empezar:** Una traza es un árbol de bloques cronometrados (*spans*) que muestran exactamente cuánto duró cada operación y cuáles corrieron en paralelo o en serie.

> **Problema real:** Un endpoint tarda 900 ms y el equipo optimiza el código JavaScript (que solo tardaba 4 ms) sin ver que había 12 consultas SQL secuenciales (N+1) de 70 ms cada una.

> **Modelo mental:** La vista en cascada (*waterfall*) de una traza revela en 1 segundo problemas N+1, llamadas secuenciales que debían ir en paralelo y timeouts de terceros.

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

#### Glosario del tema
- **Span:** Unidad individual de trabajo cronometrada dentro de una traza, con `spanId`, `parentSpanId`, inicio, fin y atributos.
- **`traceparent` (W3C):** Cabecera HTTP estándar `00-<32-hex-traceId>-<16-hex-spanId>-01` para continuar la misma traza entre servicios.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora Obs (aurora-obs)** · Carpeta única `~/labs/observabilidad/aurora-obs` · Archivo que creas o editas ahora: `src/traza.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/observabilidad/aurora-obs`: `package.json` · Comando para probarlo: `node src/traza.mjs`.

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

> **Salida esperada:**
> ```text
> 00-<32hex>-<16hex>-01 { nombre: consulta_catalogo, ... }
> ```

> **Trampa común:** Crear un span por cada iteración de un bucle de 50 000 elementos en memoria: destruye CPU y genera trazas gigantes ilegibles.

> **Si algo falla:**
> - **Regla:** Crea spans en fronteras de red, BD, colas y casos de uso principales (5–30 spans por traza típica).

> **Dudas frecuentes:**
> - *¿Cómo se propaga en Kafka o RabbitMQ?* Exactamente igual: poniendo `traceparent` en los headers del mensaje.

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

> **Antes de empezar:** En un servicio real no quieres pasar `traceId` como argumento a 15 funciones internas ni perder la traza cuando un evento pasa por Kafka.

> **Problema real:** La traza se corta en `pedidos-service` y `pagos-service` abre una traza nueva desconectada al leer Kafka.

> **Modelo mental:** En Node usa `AsyncLocalStorage` (en Java MDC/Observation, en Go `context.Context`) para mantener el contexto activo automáticamente, y usa **Span Links** cuando un consumidor por lotes procesa eventos de múltiples trazas.

#### Cómo funciona

```mermaid
flowchart LR
  P["Productor inyecta traceparent en header Kafka"] --> K["Kafka"] --> C["Consumidor extrae traceparent -> Span hijo/link"]
```

1. **Inyectar `traceparent` en cada cliente HTTP saliente y cada mensaje de broker:** Trazabilidad sin cortes.
2. **Extraer `traceparent` entrante en el middleware/consumidor:** Continúa el mismo `traceId`.
3. **Usar *Span Links* en procesos batch que agrupan varios pedidos:** Relaciona sin crear árboles gigantes.

#### Glosario del tema
- **Span Link:** Enlace en OpenTelemetry que conecta un span con una o más trazas relacionadas sin relación estricta padre-hijo (ideal para batches y colas).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora Obs (aurora-obs)** · Carpeta única `~/labs/observabilidad/aurora-obs` · Archivo que creas o editas ahora: `docs/propagacion-contexto.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/observabilidad/aurora-obs`: `src/traza.mjs` · Comando para probarlo: `test -f docs/propagacion-contexto.md && echo "Guia propagacion lista"`.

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

> **Salida esperada:**
> ```text
> Guia propagacion lista
> ```

> **Trampa común:** Crear un cliente HTTP nuevo a mano saltándose el wrapper/SDK instrumentado: corta el `traceparent` silenciosamente.

> **Si algo falla:**
> - **Nota:** Las librerías de auto-instrumentación de OpenTelemetry ya inyectan y extraen `traceparent` automáticamente en HTTP, Express, Spring, pg y Kafka.

> **Dudas frecuentes:**
> - *¿Puedo pasar datos de negocio como `tenantId` entre servicios con OTel?* Sí, con **W3C Baggage** (pero nunca metas datos secretos porque viaja en cabeceras HTTP).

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

> **Antes de empezar:** Usar nombres de atributos estándar (`http.request.method`, `db.system`, `url.path`) permite que Grafana, Datadog y Jaeger entiendan automáticamente tus trazas y dibujen mapas de dependencias.

> **Problema real:** Un equipo llama `ruta`, otro `endpoint` y otro `path`, rompiendo los mapas automáticos de servicios.

> **Modelo mental:** Al seguir las **OpenTelemetry Semantic Conventions**, cualquier backend dibuja solo el mapa de arquitectura (`gateway -> pedidos -> postgresql`) y detecta errores y N+1 visualmente.

#### Cómo funciona

```mermaid
flowchart LR
  Sem["Semantic Conventions (http.*, db.*, messaging.*)"] --> Map["Mapa automático de servicios + alertas N+1"]
```

1. **Seguir las convenciones semánticas oficiales de OTel para HTTP, BD y mensajería:** Interoperabilidad total.
2. **Añadir atributos propios de negocio con prefijo de tu empresa (`aurora.sku`, `aurora.tier`):** Sin colisionar con el estándar.
3. **Usar las trazas en staging para cazar consultas SQL N+1 antes de producción:** Optimización visual instantánea.

#### Glosario del tema
- **Semantic Conventions:** Diccionario oficial de nombres estándar de atributos y métricas de OpenTelemetry (`http.*`, `db.*`, `service.name`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora Obs (aurora-obs)** · Carpeta única `~/labs/observabilidad/aurora-obs` · Archivo que creas o editas ahora: `docs/semantica-otel.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/observabilidad/aurora-obs`: `docs/propagacion-contexto.md` · Comando para probarlo: `test -f docs/semantica-otel.md && echo "Semantica OTel lista"`.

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

> **Salida esperada:**
> ```text
> Semantica OTel lista
> ```

> **Trampa común:** Poner consultas SQL completas con datos literales de usuarios sin sanitizar dentro de `db.statement`: expone PII en las trazas.

> **Si algo falla:**
> - **Nota:** Los SDKs de OTel sanitizan parámetros SQL (`SELECT * FROM pedidos WHERE id = ?`) automáticamente si lo mantienes habilitado.

> **Dudas frecuentes:**
> - *¿Para qué sirve `service.version` en OTel?* Permite comparar latencia y errores entre v1 y v2 durante despliegues.

#### Ejercicio verificable 3
¿Por qué debes usar el atributo estándar `service.version` y prefijos propios (`aurora.*`) en tus spans de OpenTelemetry?

**Respuesta esperada:** Porque permite a los backends agrupar y comparar versiones automáticamente sin colisionar con las convenciones estándar de OTel

</details>

> **Hacia dónde vamos:** Ya tienes listo *Propagador real de trazas W3C traceparent y spans cronometrados en src/traza.mjs* dentro de `~/labs/observabilidad/aurora-obs`. En el [Módulo 5: OpenTelemetry y Collector](/curso/observabilidad/5) continuaremos sobre estos mismos archivos para avanzar a **OpenTelemetry SDK y Collector: arquitectura neutral de vendedor**.
