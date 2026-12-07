# Módulo 3: Dashboards efectivos en Grafana y correlación con Logs (Loki)

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Dashboards efectivos en Grafana y correlación con Logs (Loki)**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Diseño de dashboards orientados a decisiones (Jerarquía de 3 filas)**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Dashboards efectivos en Grafana y correlación con Logs (Loki)**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Monitorear dice si algo está caído; **observar** permite explicar *por qué* ocurre un comportamiento inédito combinando los tres pilares: **métricas** (agregados numéricos y percentiles p95/p99), **logs estructurados** (eventos discretos con contexto JSON) y **trazas distribuidas** (recorrido completo de una petición). En este módulo aplicas exactamente ese principio al trabajar con **Dashboards efectivos en Grafana y correlación con Logs (Loki)**.

**Ficha conceptual (las 5 preguntas clave para Dashboards efectivos en Grafana y correlación con Logs (Loki)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Dashboards efectivos en Grafana y correlación con Logs (Loki)** dentro de `observabilidad`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Dashboards efectivos en Grafana y correlación con Logs (Loki)** en proyectos de observabilidad. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `observabilidad`. |
| **Por qué se aplica aquí** | Porque dominar **Dashboards efectivos en Grafana y correlación con Logs (Loki)** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Dashboards efectivos en Grafana y correlación con Logs (Loki)**. |


### Tema 1: Diseño de dashboards orientados a decisiones (Jerarquía de 3 filas) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar variables `$entorno` y `$servicio` para un dashboard reutilizable: Evita mantener 15 copias distintas
- añadir líneas de umbral slo en rojo/ámbar: Lectura instantánea sin conocer los números de memoria
- versionar el json en git con grafana provisioning: Dashboards como código

**Problema real:** Un muro de 40 gráficos sin orden ni unidades confunde en medio de una caída.

**Modelo mental:** Organiza siempre de arriba hacia abajo: **Fila 1 (Usuario/SLO)**: RPS, Error %, p95/p99 -> **Fila 2 (Dependencias)**: BD, Redis, APIs externas -> **Fila 3 (Infraestructura USE)**: CPU, RAM, disco.

#### Cómo funciona

```mermaid
flowchart TD
  F1["Fila 1: Síntomas Usuario (RED + SLO)"] --> F2["Fila 2: Dependencias (SQL, Colas)"] --> F3["Fila 3: Recursos (USE)"]
```

1. **Usar variables `$entorno` y `$servicio` para un dashboard reutilizable:** Evita mantener 15 copias distintas.
2. **Añadir líneas de umbral SLO en rojo/ámbar:** Lectura instantánea sin conocer los números de memoria.
3. **Versionar el JSON en Git con Grafana Provisioning:** Dashboards como código.

#### Conceptos clave
- **Grafana Provisioning:** Carga automática de datasources y dashboards desde archivos YAML/JSON versionados en Git al iniciar Grafana.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Estandar Grafana listo
```

> **Trampa común:** Usar gráficos de pastel (*pie charts*) para series temporales o escalas Y sin unidad clara (`ms` vs `s`).

**Si algo falla:**
- **Truco:** Activa *Exemplars* en tu panel de latencia p99 para saltar directo a la traza lenta en Tempo.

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

**Problema real:** Indexar cada campo de log multiplica la factura de almacenamiento por 10x.

**Modelo mental:** En Loki aplicas la misma regla de baja cardinalidad en etiquetas (`{servicio="aurora-obs"}`) y luego parseas JSON en la consulta: `{servicio="aurora-obs"} | json | nivel="error" | duracionMs > 500`.

#### Cómo funciona

```mermaid
flowchart LR
  Stream["{servicio='aurora-obs'}"] -->|"| json"| Filter["| nivel='error' | duracionMs > 500"]
```

1. **Seleccionar por etiquetas de baja cardinalidad (`servicio`, `namespace`):** Rápido y económico.
2. **Parsear el JSON estructurado al vuelo con `| json`:** Extrae `traceId`, `status`, `duracionMs` sin indexarlos.
3. **Calcular métricas temporales desde logs puntuales con `count_over_time(...)`:** Potencia tipo PromQL sobre logs.

#### Conceptos clave
- **LogQL:** Lenguaje de consulta de Grafana Loki inspirado en PromQL para filtrar logs y generar métricas desde flujos de texto/JSON.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Consultas LogQL listas
```

> **Trampa común:** Poner `traceId` o `requestId` como etiqueta indexada de Loki (en vez de dejarlo dentro del cuerpo JSON): destruye el rendimiento de Loki por alta cardinalidad.

**Si algo falla:**
- **Nota:** En Grafana puedes configurar *Derived Fields* en el datasource de Loki para que `traceId` sea un enlace clicable directo hacia Grafana Tempo.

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

**Problema real:** Tienes métricas en una herramienta, logs en otra y trazas en una tercera sin ningún identificador común.

**Modelo mental:** Unir los 3 pilares en Grafana requiere un solo ingrediente común: el **`traceId`** presente en el Exemplar de la métrica, en los Spans de la traza y en el campo JSON `traceId` de cada log.

#### Cómo funciona

```mermaid
flowchart LR
  Met["1. Pico p99 (Exemplar traceId)"] -->|"Clic"| Tr["2. Traza en Tempo (Span lento)"] -->|"Clic"| Log["3. Logs filtrados por traceId en Loki"]
```

1. **Incluir siempre `traceId` y `spanId` en tu logger estructurado:** Puente automático entre logs y trazas.
2. **Activar Exemplars en Prometheus (`--enable-feature=exemplar-storage`):** Conecta histogramas con trazas.
3. **Configurar enlaces cruzados en Grafana datasources:** Diagnóstico en menos de 60 segundos.

#### Conceptos clave
- **Correlación de telemetría:** Navegación directa entre métricas, trazas y logs compartiendo contexto común (`traceId`, `servicio`, `entorno`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Flujo correlacion listo
```

**Trampa común:** Generar un `requestId` inventado distinto en cada servicio en lugar de propagar el mismo `traceId` W3C de extremo a extremo.

**Si algo falla:**
- **Estándar universal:** Usa siempre la cabecera W3C `traceparent`.

#### Ejercicio verificable 3
¿Qué identificador compartido actúa como el pegamento indispensable para saltar en un clic entre métricas (Exemplars), trazas y logs?

**Respuesta esperada:** traceId

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Diseño de dashboards orientados a decisiones (Jerarquía de 3 filas)**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Dashboards efectivos en Grafana y correlación con Logs (Loki)** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un dashboard muestra solo el promedio de latencia (p50 = 40 ms) y oculta que el 5% más lento (p95/p99) tarda 6 segundos por bloqueos de BD.

#### Procedimiento recomendado antes de programar (Dashboards efectivos en Grafana y correlación con Logs (Loki))

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Dashboards efectivos en Grafana y correlación con Logs (Loki)** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Dashboards efectivos en Grafana y correlación con Logs (Loki)** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La observabilidad correlaciona métricas (series temporales agregadas para SLIs/SLOs), logs estructurados (JSON con `trace_id`) y trazas distribuidas para localizar cuellos de botella en microservicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica que la métrica o traza aparezca etiquetada correctamente sin explosión de cardinalidad.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Dashboards efectivos en Grafana y correlación con Logs (Loki)** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Dashboards efectivos en Grafana y correlación con Logs (Loki)** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La observabilidad correlaciona métricas (series temporales agregadas para SLIs/SLOs), logs estructurados (JSON con `trace_id`) y trazas distribuidas para localizar cuellos de botella en microservicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica que la métrica o traza aparezca etiquetada correctamente sin explosión de cardinalidad.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Dashboards efectivos en Grafana y correlación con Logs (Loki)** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Dashboards efectivos en Grafana y correlación con Logs (Loki)** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La observabilidad correlaciona métricas (series temporales agregadas para SLIs/SLOs), logs estructurados (JSON con `trace_id`) y trazas distribuidas para localizar cuellos de botella en microservicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica que la métrica o traza aparezca etiquetada correctamente sin explosión de cardinalidad.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 2](/curso/observabilidad/2) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 4](/curso/observabilidad/4).
