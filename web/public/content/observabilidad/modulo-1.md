# Módulo 1: Métricas esenciales: Counter, Gauge, Histogram y señales RED / USE

> **De dónde venimos:** En el [Módulo 0: Fundamentos Observabilidad](/curso/observabilidad/0) dejaste listo en `~/labs/observabilidad/aurora-obs`: *Carpeta viva ~/labs/observabilidad/aurora-obs con tu primer logger JSON estructurado*. Seguimos trabajando dentro de **la misma carpeta `~/labs/observabilidad/aurora-obs`** de **Plataforma Tienda Aurora Obs (aurora-obs)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Métricas esenciales: Counter, Gauge, Histogram y señales RED / USE**.

## Aprende construyendo

### Tema 1: Counters, Gauges e Histograms: los 3 tipos fundamentales de métricas · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- construir un registro de métricas en `src/metricas.mjs` con formato openmetrics: 100 % compatible con Prometheus
- usar unidades base estándar en el nombre (`_seconds`, `_bytes`, `_total`): Convención oficial de Prometheus
- probar la salida de exposición `/metrics`: Formato limpio verificable

> **Antes de empezar:** Una métrica es una serie de números con etiquetas en el tiempo: liviana, rápida de graficar y base de las alertas.

> **Problema real:** Usar un Gauge para contar peticiones totales o promedios simples para latencia oculta los picos reales.

> **En palabras sencillas:** **Counter**: solo sube (`pedidos_total`); **Gauge**: sube y baja (`conexiones_activas`); **Histogram**: agrupa duraciones en cubetas (`le="0.1"`, `le="0.5"`) para calcular p95 y p99.

#### Cómo funciona

```mermaid
flowchart LR
  M["Métricas"] --> C["Counter (tasa/s)"]
  M --> G["Gauge (valor actual)"]
  M --> H["Histogram (p95/p99)"]
```

1. **Construir un registro de métricas en `src/metricas.mjs` con formato OpenMetrics:** 100 % compatible con Prometheus.
2. **Usar unidades base estándar en el nombre (`_seconds`, `_bytes`, `_total`):** Convención oficial de Prometheus.
3. **Probar la salida de exposición `/metrics`:** Formato limpio verificable.

#### Glosario del tema
- **Histograma:** Métrica que cuenta observaciones dentro de cubetas acumulativas (`_bucket{le=...}`) permitiendo calcular percentiles agregables.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora Obs (aurora-obs)** · Carpeta única `~/labs/observabilidad/aurora-obs` · Archivo que creas o editas ahora: `src/metricas.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/observabilidad/aurora-obs`: `package.json` · Comando para probarlo: `node src/metricas.mjs`.

Asegúrate de estar dentro de `~/labs/observabilidad/aurora-obs` y crea o actualiza `src/metricas.mjs`:

```js
export function crearRegistro() {
  const c = new Map();
  return {
    inc(ruta, status) { const k = `aurora_http_requests_total{ruta="${ruta}",status="${status}"}`; c.set(k, (c.get(k) ?? 0) + 1); },
    texto() { return ['# TYPE aurora_http_requests_total counter', ...[...c.entries()].map(([k, v]) => `${k} ${v}`)].join('\n') + '\n'; },
  };
}
const r = crearRegistro(); r.inc('/api/productos', 200); r.inc('/api/pedidos', 500);
console.log(r.texto());
```

Ejecuta en tu terminal dentro de `~/labs/observabilidad/aurora-obs`:

```bash
node src/metricas.mjs
```

Genera métricas exactas listas para ser raspadas por Prometheus.

> **Salida esperada:**
> ```text
> # TYPE aurora_http_requests_total counter
> aurora_http_requests_total{ruta="/api/productos",status="200"} 1
> ...
> ```

> **Trampa común:** Usar `Summary` en vez de `Histogram` en microservicios con varias réplicas: los percentiles precalculados de un `Summary` no se pueden promediar ni agregar entre pods.

> **Si algo falla:**
> - **Convención de nombres:** Counters terminan en `_total`; duraciones siempre en `_seconds` (no milisegundos).

> **Dudas frecuentes:**
> - *¿Qué librería oficial usar en producción?* `prom-client` (Node), Micrometer (Spring) o OpenTelemetry SDK.

#### Ejercicio verificable 1
¿Por qué las convenciones de Prometheus recomiendan medir duraciones con `Histogram` en segundos (`_seconds`) en vez de `Summary`?

**Respuesta esperada:** Porque las cubetas de un Histogram sí pueden sumarse entre múltiples réplicas para calcular percentiles globales p95/p99 reales

</details>

### Tema 2: Señales RED (para APIs), USE (para recursos) y las 4 Golden Signals · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- instrumentar red en todos tus endpoints http/grpc: Cubre el 100 % de la experiencia de cliente
- medir use en cpu, memoria, pools de bd y colas: Detecta saturación antes de que caiga el servicio
- documentar el catálogo mínimo de métricas de tienda aurora: Estándar común para todos los servicios

> **Antes de empezar:** Ante cientos de métricas posibles, necesitas un mapa claro de qué medir primero.

> **Problema real:** Equipos instrumentan 200 métricas internas irrelevantes pero olvidan medir la latencia p99 del checkout.

> **En palabras sencillas:** **RED** mide cada servicio desde el usuario (**R**ate, **E**rrors, **D**uration); **USE** mide cada recurso físico (**U**tilization, **S**aturation, **E**rrors); **Golden Signals** une ambos añadiendo Saturación.

#### Cómo funciona

```mermaid
flowchart LR
  RED["Servicios: Rate + Errors + Duration"] --- USE["Infra: Utilization + Saturation + Errors"]
```

1. **Instrumentar RED en todos tus endpoints HTTP/gRPC:** Cubre el 100 % de la experiencia de cliente.
2. **Medir USE en CPU, memoria, pools de BD y colas:** Detecta saturación antes de que caiga el servicio.
3. **Documentar el catálogo mínimo de métricas de Tienda Aurora:** Estándar común para todos los servicios.

#### Glosario del tema
- **Saturación:** Cantidad de trabajo en cola esperando un recurso (ej. conexiones esperando un slot del pool SQL o CPU throttling).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora Obs (aurora-obs)** · Carpeta única `~/labs/observabilidad/aurora-obs` · Archivo que creas o editas ahora: `docs/senales-red-use.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/observabilidad/aurora-obs`: `docs/` · Comando para probarlo: `test -f docs/senales-red-use.md && echo "Catalogo RED/USE listo"`.

Asegúrate de estar dentro de `~/labs/observabilidad/aurora-obs` y crea o actualiza `docs/senales-red-use.md`:

```markdown
# Catálogo mínimo de señales — aurora-obs
- **RED (API):** RPS, % de 5xx, latencia p95/p99 por ruta normalizada.
- **USE (Infra/BD):** % uso pool conexiones, hilos en espera (saturación), RAM vs límite.
```

Ejecuta en tu terminal dentro de `~/labs/observabilidad/aurora-obs`:

```bash
test -f docs/senales-red-use.md && echo "Catalogo RED/USE listo"
```

Este catálogo mínimo da máxima visibilidad con menos de 10 métricas clave.

> **Salida esperada:**
> ```text
> Catalogo RED/USE listo
> ```

> **Trampa común:** Medir solo utilización de CPU ignorando saturación del pool de conexiones a PostgreSQL.

> **Si algo falla:**
> - **Pista:** Un pool al 100 % con CPU al 10 % dispara la latencia p99 aunque el servidor parezca ocioso.

> **Dudas frecuentes:**
> - *¿Qué es una métrica de negocio?* Ejemplo: `aurora_pedidos_completados_total` (si cae a 0 en hora pico, algo crítico falla aunque los HTTP respondan 200).

#### Ejercicio verificable 2
¿Qué significa el indicador de **Saturación** en el método USE y las Golden Signals?

**Respuesta esperada:** La acumulación de trabajo en cola esperando por un recurso lleno (como peticiones esperando conexión en el pool de BD)

</details>

### Tema 3: La regla de oro de cardinalidad en etiquetas (labels) · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- normalizar rutas con parámetros (`:id`) antes de etiquetar métricas: Mantiene cardinalidad baja (<50 rutas)
- prohibir `userid`, `email`, `ip` o `pedidoid` en etiquetas de métricas: Protege Prometheus y tu presupuesto
- verificar la normalización con un helper en `src/normalizar-ruta.mjs`: Práctico y reutilizable

> **Antes de empezar:** Cada combinación distinta de etiquetas crea una serie temporal nueva en memoria de Prometheus.

> **Problema real:** Alguien añade `label: { userId }` a una métrica HTTP con 500 000 usuarios y explota la RAM de Prometheus tumbando todo el monitoreo.

> **En palabras sencillas:** Las etiquetas de métricas son solo para **pocas categorías fijas** (`metodo`, `ruta="/api/pedidos/:id"`, `status_clase="5xx"`). Los valores únicos (`userId`, `pedidoId`, `traceId`) viven en **logs y trazas**.

#### Cómo funciona

```mermaid
flowchart LR
  Good["ruta='/api/pedidos/:id' (1 serie)"] --- Bad["ruta='/api/pedidos/uuid-123' (1,000,000 series -> OOM!)"]
```

1. **Normalizar rutas con parámetros (`:id`) antes de etiquetar métricas:** Mantiene cardinalidad baja (<50 rutas).
2. **Prohibir `userId`, `email`, `ip` o `pedidoId` en etiquetas de métricas:** Protege Prometheus y tu presupuesto.
3. **Verificar la normalización con un helper en `src/normalizar-ruta.mjs`:** Práctico y reutilizable.

#### Glosario del tema
- **Alta cardinalidad:** Explosión de series temporales causada por etiquetas con miles o millones de valores únicos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora Obs (aurora-obs)** · Carpeta única `~/labs/observabilidad/aurora-obs` · Archivo que creas o editas ahora: `src/normalizar-ruta.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/observabilidad/aurora-obs`: `src/metricas.mjs` · Comando para probarlo: `node src/normalizar-ruta.mjs`.

Asegúrate de estar dentro de `~/labs/observabilidad/aurora-obs` y crea o actualiza `src/normalizar-ruta.mjs`:

```js
export function normalizarRuta(url) {
  return url.split('?')[0].replace(/\/[0-9a-f-]{8,}|\/\d+/gi, '/:id');
}
console.log(normalizarRuta('/api/pedidos/98765?debug=1'));
```

Ejecuta en tu terminal dentro de `~/labs/observabilidad/aurora-obs`:

```bash
node src/normalizar-ruta.mjs
```

Tanto `/api/pedidos/1` como `/api/pedidos/98765` se agrupan en una sola serie `/api/pedidos/:id`.

> **Salida esperada:**
> ```text
> /api/pedidos/:id
> ```

> **Trampa común:** Etiquetar métricas usando `req.url` crudo incluyendo query strings e IDs numéricos.

> **Si algo falla:**
> - **Multiplicación de series:** 100 rutas × 5 status × 20 pods = 10 000 series (sano); añadir `userId` lo multiplica por 100 000.

> **Dudas frecuentes:**
> - *¿Cómo audito cardinalidad en Prometheus?* En la página `/tsdb-status` de Prometheus verás los nombres de etiquetas con más valores.

#### Ejercicio verificable 3
¿Por qué debes normalizar `/api/pedidos/98765` a `/api/pedidos/:id` antes de usarlo como etiqueta de una métrica?

**Respuesta esperada:** Para evitar una explosión de cardinalidad de millones de series temporales que agota la memoria de Prometheus

</details>

> **Hacia dónde vamos:** Ya tienes listo *Exportador local de métricas RED en formato Prometheus en src/metricas.mjs* dentro de `~/labs/observabilidad/aurora-obs`. En el [Módulo 2: Prometheus y PromQL](/curso/observabilidad/2) continuaremos sobre estos mismos archivos para avanzar a **Prometheus y PromQL paso a paso desde cero**.
