# Módulo 1: Métricas esenciales: Counter, Gauge, Histogram y señales RED / USE

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Métricas esenciales: Counter, Gauge, Histogram y señales RED / USE**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Counters, Gauges e Histograms: los 3 tipos fundamentales de métricas**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Métricas esenciales: Counter, Gauge, Histogram y señales RED / USE**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Monitorear dice si algo está caído; **observar** permite explicar *por qué* ocurre un comportamiento inédito combinando los tres pilares: **métricas** (agregados numéricos y percentiles p95/p99), **logs estructurados** (eventos discretos con contexto JSON) y **trazas distribuidas** (recorrido completo de una petición). En este módulo aplicas exactamente ese principio al trabajar con **Métricas esenciales: Counter, Gauge, Histogram y señales RED / USE**.

**Ficha conceptual (las 5 preguntas clave para Métricas esenciales: Counter, Gauge, Histogram y señales RED / USE):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Métricas esenciales: Counter, Gauge, Histogram y señales RED / USE** dentro de `observabilidad`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Métricas esenciales: Counter, Gauge, Histogram y señales RED / USE** en proyectos de observabilidad. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `observabilidad`. |
| **Por qué se aplica aquí** | Porque dominar **Métricas esenciales: Counter, Gauge, Histogram y señales RED / USE** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Métricas esenciales: Counter, Gauge, Histogram y señales RED / USE**. |


### Tema 1: Counters, Gauges e Histograms: los 3 tipos fundamentales de métricas · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- construir un registro de métricas en `src/metricas.mjs` con formato openmetrics: 100 % compatible con Prometheus
- usar unidades base estándar en el nombre (`_seconds`, `_bytes`, `_total`): Convención oficial de Prometheus
- probar la salida de exposición `/metrics`: Formato limpio verificable

**Problema real:** Usar un Gauge para contar peticiones totales o promedios simples para latencia oculta los picos reales.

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

#### Conceptos clave
- **Histograma:** Métrica que cuenta observaciones dentro de cubetas acumulativas (`_bucket{le=...}`) permitiendo calcular percentiles agregables.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/observabilidad/aurora-obs` y crea o actualiza `src/metricas.mjs`:

```js
export function crearRegistro() {
  const c = new Map();
  return {
    inc(ruta, status) { const k = `aurora_http_requests_total{ruta="${ruta}",status="${status}"}`; c.set(k, (c.get(k) ?? 0) + 1); },
    texto() { return ['# TYPE aurora_http_requests_total counter', ...[...c.entries()].map(([k, v]) => `${k} ${v}`)].join('
') + '
'; },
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

**Salida esperada:**
```text
# TYPE aurora_http_requests_total counter
aurora_http_requests_total{ruta="/api/productos",status="200"} 1
...
```

> **Trampa común:** Usar `Summary` en vez de `Histogram` en microservicios con varias réplicas: los percentiles precalculados de un `Summary` no se pueden promediar ni agregar entre pods.

**Si algo falla:**
- **Convención de nombres:** Counters terminan en `_total`; duraciones siempre en `_seconds` (no milisegundos).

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

**Problema real:** Equipos instrumentan 200 métricas internas irrelevantes pero olvidan medir la latencia p99 del checkout.

#### Cómo funciona

```mermaid
flowchart LR
  RED["Servicios: Rate + Errors + Duration"] --- USE["Infra: Utilization + Saturation + Errors"]
```

1. **Instrumentar RED en todos tus endpoints HTTP/gRPC:** Cubre el 100 % de la experiencia de cliente.
2. **Medir USE en CPU, memoria, pools de BD y colas:** Detecta saturación antes de que caiga el servicio.
3. **Documentar el catálogo mínimo de métricas de Tienda Aurora:** Estándar común para todos los servicios.

#### Conceptos clave
- **Saturación:** Cantidad de trabajo en cola esperando un recurso (ej. conexiones esperando un slot del pool SQL o CPU throttling).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Catalogo RED/USE listo
```

> **Trampa común:** Medir solo utilización de CPU ignorando saturación del pool de conexiones a PostgreSQL.

**Si algo falla:**
- **Pista:** Un pool al 100 % con CPU al 10 % dispara la latencia p99 aunque el servidor parezca ocioso.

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

**Problema real:** Alguien añade `label: { userId }` a una métrica HTTP con 500 000 usuarios y explota la RAM de Prometheus tumbando todo el monitoreo.

#### Cómo funciona

```mermaid
flowchart LR
  Good["ruta='/api/pedidos/:id' (1 serie)"] --- Bad["ruta='/api/pedidos/uuid-123' (1,000,000 series -> OOM!)"]
```

1. **Normalizar rutas con parámetros (`:id`) antes de etiquetar métricas:** Mantiene cardinalidad baja (<50 rutas).
2. **Prohibir `userId`, `email`, `ip` o `pedidoId` en etiquetas de métricas:** Protege Prometheus y tu presupuesto.
3. **Verificar la normalización con un helper en `src/normalizar-ruta.mjs`:** Práctico y reutilizable.

#### Conceptos clave
- **Alta cardinalidad:** Explosión de series temporales causada por etiquetas con miles o millones de valores únicos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
/api/pedidos/:id
```

**Trampa común:** Etiquetar métricas usando `req.url` crudo incluyendo query strings e IDs numéricos.

**Si algo falla:**
- **Multiplicación de series:** 100 rutas × 5 status × 20 pods = 10 000 series (sano); añadir `userId` lo multiplica por 100 000.

#### Ejercicio verificable 3
¿Por qué debes normalizar `/api/pedidos/98765` a `/api/pedidos/:id` antes de usarlo como etiqueta de una métrica?

**Respuesta esperada:** Para evitar una explosión de cardinalidad de millones de series temporales que agota la memoria de Prometheus

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Counters, Gauges e Histograms: los 3 tipos fundamentales de métricas**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Métricas esenciales: Counter, Gauge, Histogram y señales RED / USE** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Los logs no incluyen nivel (`ERROR`/`WARN`), timestamp estructurado ni `trace_id`, obligando a buscar errores a mano entre miles de líneas.

#### Procedimiento recomendado antes de programar (Métricas esenciales: Counter, Gauge, Histogram y señales RED / USE)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Métricas esenciales: Counter, Gauge, Histogram y señales RED / USE** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Métricas esenciales: Counter, Gauge, Histogram y señales RED / USE** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La observabilidad correlaciona métricas (series temporales agregadas para SLIs/SLOs), logs estructurados (JSON con `trace_id`) y trazas distribuidas para localizar cuellos de botella en microservicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica que la métrica o traza aparezca etiquetada correctamente sin explosión de cardinalidad.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Métricas esenciales: Counter, Gauge, Histogram y señales RED / USE** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Métricas esenciales: Counter, Gauge, Histogram y señales RED / USE** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La observabilidad correlaciona métricas (series temporales agregadas para SLIs/SLOs), logs estructurados (JSON con `trace_id`) y trazas distribuidas para localizar cuellos de botella en microservicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica que la métrica o traza aparezca etiquetada correctamente sin explosión de cardinalidad.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Métricas esenciales: Counter, Gauge, Histogram y señales RED / USE** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Métricas esenciales: Counter, Gauge, Histogram y señales RED / USE** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La observabilidad correlaciona métricas (series temporales agregadas para SLIs/SLOs), logs estructurados (JSON con `trace_id`) y trazas distribuidas para localizar cuellos de botella en microservicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica que la métrica o traza aparezca etiquetada correctamente sin explosión de cardinalidad.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 0](/curso/observabilidad/0) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 2](/curso/observabilidad/2).
