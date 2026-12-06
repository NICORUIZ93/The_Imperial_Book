# Módulo 3: Dashboards efectivos en Grafana y correlación con Logs (Loki)

> **De dónde venimos:** En el [Módulo 2: Prometheus y PromQL](/curso/observabilidad/2) dejaste listo en `~/labs/observabilidad/aurora-obs`: *Configuración prom/prometheus.yml y librería de consultas prom/red.promql*. Seguimos trabajando dentro de **la misma carpeta `~/labs/observabilidad/aurora-obs`** de **Plataforma Tienda Aurora Obs (aurora-obs)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Dashboards efectivos en Grafana y correlación con Logs (Loki)**.

## Aprende construyendo

### Tema 1: Diseño de dashboards orientados a decisiones (Jerarquía de 3 filas) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar variables `$entorno` y `$servicio` para un dashboard reutilizable: Evita mantener 15 copias distintas
- añadir líneas de umbral slo en rojo/ámbar: Lectura instantánea sin conocer los números de memoria
- versionar el json en git con grafana provisioning: Dashboards como código

> **Antes de empezar:** Un buen dashboard responde en 5 segundos: ¿los usuarios están sufriendo ahora?, ¿qué servicio o dependencia falla?, ¿es un límite de recursos?

> **Problema real:** Un muro de 40 gráficos sin orden ni unidades confunde en medio de una caída.

> **Modelo mental:** Organiza siempre de arriba hacia abajo: **Fila 1 (Usuario/SLO)**: RPS, Error %, p95/p99 -> **Fila 2 (Dependencias)**: BD, Redis, APIs externas -> **Fila 3 (Infraestructura USE)**: CPU, RAM, disco.

#### Cómo funciona

```mermaid
flowchart TD
  F1["Fila 1: Síntomas Usuario (RED + SLO)"] --> F2["Fila 2: Dependencias (SQL, Colas)"] --> F3["Fila 3: Recursos (USE)"]
```

1. **Usar variables `$entorno` y `$servicio` para un dashboard reutilizable:** Evita mantener 15 copias distintas.
2. **Añadir líneas de umbral SLO en rojo/ámbar:** Lectura instantánea sin conocer los números de memoria.
3. **Versionar el JSON en Git con Grafana Provisioning:** Dashboards como código.

#### Glosario del tema
- **Grafana Provisioning:** Carga automática de datasources y dashboards desde archivos YAML/JSON versionados en Git al iniciar Grafana.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora Obs (aurora-obs)** · Carpeta única `~/labs/observabilidad/aurora-obs` · Archivo que creas o editas ahora: `docs/grafana-dashboard.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/observabilidad/aurora-obs`: `docs/senales-red-use.md` · Comando para probarlo: `test -f docs/grafana-dashboard.md && echo "Estandar Grafana listo"`.

Asegúrate de estar dentro de `~/labs/observabilidad/aurora-obs` y crea o actualiza `docs/grafana-dashboard.md`:

```markdown
# Estándar de Dashboards Grafana — aurora-obs
1. Fila 1: RPS, Error 5xx %, Latencia p95/p99, Error Budget.
2. Fila 2: Latencia PostgreSQL, pool de conexiones, hit-rate caché.
3. Fila 3: RAM vs límite, CPU throttling, reinicios de pods.
```

Ejecuta en tu terminal dentro de `~/labs/observabilidad/aurora-obs`:

```bash
test -f docs/grafana-dashboard.md && echo "Estandar Grafana listo"
```

Cualquier ingeniero nuevo lee la salud del servicio en 5 segundos.

> **Salida esperada:**
> ```text
> Estandar Grafana listo
> ```

> **Trampa común:** Usar gráficos de pastel (*pie charts*) para series temporales o escalas Y sin unidad clara (`ms` vs `s`).

> **Si algo falla:**
> - **Truco:** Activa *Exemplars* en tu panel de latencia p99 para saltar directo a la traza lenta en Tempo.

> **Dudas frecuentes:**
> - *¿Cómo organizo dashboards para gerencia vs SRE?* Gerencia ve 1 panel de SLO y ventas; SRE ve la jerarquía técnica de 3 filas.

#### Ejercicio verificable 1
¿En qué orden vertical recomiendan las buenas prácticas de Grafana organizar las 3 filas de un dashboard operativo?

**Respuesta esperada:** Arriba síntomas de usuario (RED/SLO), en medio dependencias (BD/colas) y abajo recursos de infraestructura (USE)

</details>

### Tema 2: Grafana Loki y LogQL: consultar logs JSON a bajo coste · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- seleccionar por etiquetas de baja cardinalidad (`servicio`, `namespace`): Rápido y económico
- parsear el json estructurado al vuelo con `| json`: Extrae `traceId`, `status`, `duracionMs` sin indexarlos
- calcular métricas temporales desde logs puntuales con `count_over_time(...)`: Potencia tipo PromQL sobre logs

> **Antes de empezar:** Elasticsearch indexa cada palabra de cada log (muy caro en RAM/disco). **Loki** indexa únicamente unas pocas etiquetas (como `servicio`, `entorno`) y filtra el contenido JSON en paralelo.

> **Problema real:** Indexar cada campo de log multiplica la factura de almacenamiento por 10x.

> **Modelo mental:** En Loki aplicas la misma regla de baja cardinalidad en etiquetas (`{servicio="aurora-obs"}`) y luego parseas JSON en la consulta: `{servicio="aurora-obs"} | json | nivel="error" | duracionMs > 500`.

#### Cómo funciona

```mermaid
flowchart LR
  Stream["{servicio='aurora-obs'}"] -->|"| json"| Filter["| nivel='error' | duracionMs > 500"]
```

1. **Seleccionar por etiquetas de baja cardinalidad (`servicio`, `namespace`):** Rápido y económico.
2. **Parsear el JSON estructurado al vuelo con `| json`:** Extrae `traceId`, `status`, `duracionMs` sin indexarlos.
3. **Calcular métricas temporales desde logs puntuales con `count_over_time(...)`:** Potencia tipo PromQL sobre logs.

#### Glosario del tema
- **LogQL:** Lenguaje de consulta de Grafana Loki inspirado en PromQL para filtrar logs y generar métricas desde flujos de texto/JSON.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora Obs (aurora-obs)** · Carpeta única `~/labs/observabilidad/aurora-obs` · Archivo que creas o editas ahora: `docs/consultas-loki.logql` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/observabilidad/aurora-obs`: `src/wide-event.mjs` · Comando para probarlo: `test -f docs/consultas-loki.logql && echo "Consultas LogQL listas"`.

Asegúrate de estar dentro de `~/labs/observabilidad/aurora-obs` y crea o actualiza `docs/consultas-loki.logql`:

```text
# Errores 5xx lentos en aurora-obs:
{servicio="aurora-obs"} | json | status >= 500 | duracionMs > 100
# Buscar una traza exacta en todos los servicios:
{env="prod"} | json | traceId="tr-001"
```

Ejecuta en tu terminal dentro de `~/labs/observabilidad/aurora-obs`:

```bash
test -f docs/consultas-loki.logql && echo "Consultas LogQL listas"
```

Con `| json | traceId="..."` sigues la historia completa de una compra a través de todos tus servicios.

> **Salida esperada:**
> ```text
> Consultas LogQL listas
> ```

> **Trampa común:** Poner `traceId` o `requestId` como etiqueta indexada de Loki (en vez de dejarlo dentro del cuerpo JSON): destruye el rendimiento de Loki por alta cardinalidad.

> **Si algo falla:**
> - **Nota:** En Grafana puedes configurar *Derived Fields* en el datasource de Loki para que `traceId` sea un enlace clicable directo hacia Grafana Tempo.

> **Dudas frecuentes:**
> - *¿Loki o Elasticsearch?* Loki es más ligero y económico para logs de microservicios/K8s; Elasticsearch/OpenSearch brilla cuando necesitas búsqueda full-text compleja masiva.

#### Ejercicio verificable 2
En Grafana Loki, ¿por qué `traceId` debe ir dentro del cuerpo JSON del log y NO como una etiqueta indexada (*label*) del stream?

**Respuesta esperada:** Porque cada petición tiene un traceId distinto y ponerlo como label crearía millones de streams (alta cardinalidad) degradando Loki

</details>

### Tema 3: Correlación total en 1 clic: Métrica (Exemplar) -> Traza (Tempo) -> Logs (Loki) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- incluir siempre `traceid` y `spanid` en tu logger estructurado: Puente automático entre logs y trazas
- activar exemplars en prometheus (`--enable-feature=exemplar-storage`): Conecta histogramas con trazas
- configurar enlaces cruzados en grafana datasources: Diagnóstico en menos de 60 segundos

> **Antes de empezar:** El verdadero salto a nivel maestro es no perder 10 minutos copiando timestamps entre herramientas distintas: saltas en 1 clic del pico rojo al error exacto.

> **Problema real:** Tienes métricas en una herramienta, logs en otra y trazas en una tercera sin ningún identificador común.

> **Modelo mental:** Unir los 3 pilares en Grafana requiere un solo ingrediente común: el **`traceId`** presente en el Exemplar de la métrica, en los Spans de la traza y en el campo JSON `traceId` de cada log.

#### Cómo funciona

```mermaid
flowchart LR
  Met["1. Pico p99 (Exemplar traceId)"] -->|"Clic"| Tr["2. Traza en Tempo (Span lento)"] -->|"Clic"| Log["3. Logs filtrados por traceId en Loki"]
```

1. **Incluir siempre `traceId` y `spanId` en tu logger estructurado:** Puente automático entre logs y trazas.
2. **Activar Exemplars en Prometheus (`--enable-feature=exemplar-storage`):** Conecta histogramas con trazas.
3. **Configurar enlaces cruzados en Grafana datasources:** Diagnóstico en menos de 60 segundos.

#### Glosario del tema
- **Correlación de telemetría:** Navegación directa entre métricas, trazas y logs compartiendo contexto común (`traceId`, `servicio`, `entorno`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora Obs (aurora-obs)** · Carpeta única `~/labs/observabilidad/aurora-obs` · Archivo que creas o editas ahora: `docs/correlacion-3-pilares.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/observabilidad/aurora-obs`: `docs/consultas-loki.logql` · Comando para probarlo: `test -f docs/correlacion-3-pilares.md && echo "Flujo correlacion listo"`.

Asegúrate de estar dentro de `~/labs/observabilidad/aurora-obs` y crea o actualiza `docs/correlacion-3-pilares.md`:

```markdown
# Flujo de diagnóstico en 60 segundos
1. Alerta de SLO abre Dashboard Grafana -> ves pico en p99.
2. Clic en el Exemplar del pico -> abre la traza exacta en Tempo.
3. Ves que el span SQL tardó 1.8 s -> clic en "Logs for this span" -> ves el error exacto en Loki.
```

Ejecuta en tu terminal dentro de `~/labs/observabilidad/aurora-obs`:

```bash
test -f docs/correlacion-3-pilares.md && echo "Flujo correlacion listo"
```

Este flujo de 3 clics transforma incidentes de horas en resoluciones de minutos.

> **Salida esperada:**
> ```text
> Flujo correlacion listo
> ```

> **Trampa común:** Generar un `requestId` inventado distinto en cada servicio en lugar de propagar el mismo `traceId` W3C de extremo a extremo.

> **Si algo falla:**
> - **Estándar universal:** Usa siempre la cabecera W3C `traceparent`.

> **Dudas frecuentes:**
> - *¿Funciona esto con Datadog o Honeycomb?* Sí: el mismo estándar OpenTelemetry funciona en cualquier backend.

#### Ejercicio verificable 3
¿Qué identificador compartido actúa como el pegamento indispensable para saltar en un clic entre métricas (Exemplars), trazas y logs?

**Respuesta esperada:** traceId

</details>

> **Hacia dónde vamos:** Ya tienes listo *Diseño de dashboard JSON/guía y consultas LogQL para aurora-obs* dentro de `~/labs/observabilidad/aurora-obs`. En el [Módulo 4: Trazas distribuidas](/curso/observabilidad/4) continuaremos sobre estos mismos archivos para avanzar a **Trazas distribuidas: TraceId, Spans y propagación W3C traceparent**.
