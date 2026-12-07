# Módulo 9: Proyecto final master Observabilidad: auditoría integral de aurora-obs

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Proyecto final master Observabilidad: auditoría integral de aurora-obs**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Ensamblar y ejecutar la verificación integral de los 3 pilares en aurora-obs**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Proyecto final master Observabilidad: auditoría integral de aurora-obs**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Monitorear dice si algo está caído; **observar** permite explicar *por qué* ocurre un comportamiento inédito combinando los tres pilares: **métricas** (agregados numéricos y percentiles p95/p99), **logs estructurados** (eventos discretos con contexto JSON) y **trazas distribuidas** (recorrido completo de una petición). En este módulo aplicas exactamente ese principio al trabajar con **Proyecto final master Observabilidad: auditoría integral de aurora-obs**.

**Ficha conceptual (las 5 preguntas clave para Proyecto final master Observabilidad: auditoría integral de aurora-obs):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Proyecto final master Observabilidad: auditoría integral de aurora-obs** dentro de `observabilidad`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Proyecto final master Observabilidad: auditoría integral de aurora-obs** en proyectos de observabilidad. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `observabilidad`. |
| **Por qué se aplica aquí** | Porque dominar **Proyecto final master Observabilidad: auditoría integral de aurora-obs** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Proyecto final master Observabilidad: auditoría integral de aurora-obs**. |


### Tema 1: Ensamblar y ejecutar la verificación integral de los 3 pilares en aurora-obs · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- ejecutar cada script real creado durante el curso verificando su salida exacta: Cero archivos fantasma
- confirmar que todos los archivos de configuración prometheus, alertmanager y otel existen y no están vacíos: Integridad verificada
- confirmar salida `0` en verde: Evidencia ejecutable real

**Problema real:** Configurar logs, métricas y trazas en módulos separados sin confirmar que todos funcionan y cumplen estándares juntos.

**Modelo mental:** Tu auditoría ejecuta el logger JSON, el wide event, la redacción PII, el exportador Prometheus, el normalizador de rutas, el generador W3C `traceparent` y comprueba tus archivos Prometheus/Alertmanager/OTel.

#### Cómo funciona

```mermaid
flowchart LR
  Aud["scripts/auditar_obs_master.sh"] --> P1["Logs + PII OK"] --> P2["Métricas + PromQL + SLO OK"] --> P3["Trazas W3C + OTel OK"]
```

1. **Ejecutar cada script real creado durante el curso verificando su salida exacta:** Cero archivos fantasma.
2. **Confirmar que todos los archivos de configuración Prometheus, Alertmanager y OTel existen y no están vacíos:** Integridad verificada.
3. **Confirmar salida `0` en verde:** Evidencia ejecutable real.

#### Conceptos clave
- **Auditoría de observabilidad:** Verificación automatizada de que los tres pilares, la privacidad PII y las reglas de alerta funcionan en conjunto.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/observabilidad/aurora-obs` y crea o actualiza `scripts/auditar_obs_master.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
node src/logger.mjs | grep -q '"servicio":"aurora-obs"'
node src/wide-event.mjs | grep -q '"traceId":"tr-001"'
node src/redactar.mjs | grep -q '\[REDACTADO\]'
node src/metricas.mjs | grep -q 'aurora_http_requests_total'
node src/normalizar-ruta.mjs | grep -q '/api/pedidos/:id'
node src/traza.mjs | grep -q '^00-'
for f in prom/prometheus.yml prom/red.promql prom/alertas-slo.yaml prom/alertmanager.yaml otel/collector-config.yaml; do
  [[ -s "$f" ]] || { echo "Falta $f" >&2; exit 1; }
done
echo "=== PROYECTO MASTER OBSERVABILIDAD AURORA-OBS: 100% VERDE ==="
```

Ejecuta en tu terminal dentro de `~/labs/observabilidad/aurora-obs`:

```bash
bash scripts/auditar_obs_master.sh
```

Acabas de probar de extremo a extremo todo tu stack real de observabilidad.

**Salida esperada:**
```text
=== PROYECTO MASTER OBSERVABILIDAD AURORA-OBS: 100% VERDE ===
```

> **Trampa común:** Olvidar probar la redacción PII tras añadir nuevos campos a tus logs.

**Si algo falla:**
- **Nota:** Puedes conectar este mismo script dentro de tu pipeline de CI para garantizar que ninguna regresión rompa la telemetría.

#### Ejercicio verificable 1
¿Qué 6 comprobaciones ejecutables realiza `scripts/auditar_obs_master.sh` sobre los scripts de `src/`?

**Respuesta esperada:** Logger JSON, wide event con traceId, redacción PII, exportador Prometheus, normalizador de rutas de baja cardinalidad y generador W3C traceparent

</details>

### Tema 2: Documentación operativa completa README.md y runbook de arranque · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- redactar `readme.md` limpio y reproducible: Mapa inmediato del stack
- re-ejecutar `bash scripts/auditar_obs_master.sh`: Verificación final en verde
- preparado para integrar con docker compose y kubernetes: Listo para producción real

**Problema real:** Instrumentación excelente pero sin un mapa claro de qué dashboards, SLOs y alertas existen.

**Modelo mental:** El `README.md` resume la arquitectura de telemetría, el comando único de auditoría y las guías de SLOs, incidentes y costes.

#### Cómo funciona

```mermaid
flowchart LR
  Obs["~/labs/observabilidad/aurora-obs"] --> Doc["README.md + prom/ + otel/ + docs/"]
```

1. **Redactar `README.md` limpio y reproducible:** Mapa inmediato del stack.
2. **Re-ejecutar `bash scripts/auditar_obs_master.sh`:** Verificación final en verde.
3. **Preparado para integrar con Docker Compose y Kubernetes:** Listo para producción real.

#### Conceptos clave
- **Telemetría documentada:** Catálogo claro de métricas, SLOs, alertas y runbooks que cualquier ingeniero puede operar desde el primer día.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/observabilidad/aurora-obs` y crea o actualiza `README.md`:

```markdown
# Tienda Aurora Observabilidad (aurora-obs)
- **Verificación integral:** `bash scripts/auditar_obs_master.sh`
- **Código instrumentado:** `src/` (logs JSON, wide events, redacción PII, métricas RED, trazas W3C).
- **Infraestructura:** `prom/` (Prometheus, PromQL, alertas Burn Rate, Alertmanager) y `otel/` (OTel Collector).
```

Ejecuta en tu terminal dentro de `~/labs/observabilidad/aurora-obs`:

```bash
test -f README.md && bash scripts/auditar_obs_master.sh
```

Todo tu proyecto final de observabilidad está verificado y documentado.

**Salida esperada:**
```text
=== PROYECTO MASTER OBSERVABILIDAD AURORA-OBS: 100% VERDE ===
```

> **Trampa común:** Mantener runbooks desactualizados cuyos enlaces de alerta dan `404`.

**Si algo falla:**
- **Siguientes cursos recomendados:** [Kubernetes](/curso/kubernetes/0), [Microservicios Spring](/curso/spring-microservices/0), [Microservicios Node](/curso/node-microservices/0) y [Seguridad](/curso/seguridad/0).

#### Ejercicio verificable 2
¿Por qué es clave definir las métricas y trazas mientras construyes una funcionalidad (*Observability-Driven Development*) y no después de un incidente?

**Respuesta esperada:** Porque te permite validar rendimiento, errores y comportamiento real desde staging y detectar fallos en minutos al lanzar a producción

</details>

### Tema 3: Cierre Master: de observar síntomas a evolucionar arquitecturas · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- revisar tus slos y top consultas lentas cada sprint: Mejora proactiva antes de que haya incidentes
- equilibrar siempre valor diagnóstico contra observability tax: Observabilidad sostenible
- confirmar cierre exitoso del curso: Nivel Master completado

**Problema real:** Equipos toman decisiones de arquitectura basadas en opiniones en lugar de latencias reales, trazas y consumo de Error Budget.

**Modelo mental:** Conectar observabilidad con decisiones de negocio convierte a la ingeniería en una disciplina basada en evidencia objetiva.

#### Cómo funciona

```mermaid
flowchart LR
  Data["Datos reales (SLOs + Trazas + Flamegraphs)"] --> Dec["Decisiones de arquitectura y negocio con evidencia"]
```

1. **Revisar tus SLOs y top consultas lentas cada sprint:** Mejora proactiva antes de que haya incidentes.
2. **Equilibrar siempre valor diagnóstico contra Observability Tax:** Observabilidad sostenible.
3. **Confirmar cierre exitoso del curso:** Nivel Master completado.

#### Conceptos clave
- **Ingeniería basada en evidencia:** Priorizar optimizaciones, refactors y estabilidad apoyándose en métricas p99, trazas y Error Budgets reales.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/observabilidad/aurora-obs` y crea o actualiza `docs/checklist-master-obs.md`:

```markdown
# Checklist Master de Observabilidad
- [x] Logs JSON estructurados (wide events) + redacción PII
- [x] Métricas RED/USE de baja cardinalidad + PromQL
- [x] Trazas W3C + OpenTelemetry Collector + Tail Sampling
- [x] SLOs, Multi-Window Burn Rate, Alertmanager, Flamegraphs y Postmortems Blameless
```

Ejecuta en tu terminal dentro de `~/labs/observabilidad/aurora-obs`:

```bash
test -f docs/checklist-master-obs.md && echo "Curso Observabilidad Master completado"
```

Completaste Observabilidad de cero absoluto a nivel SRE/Master.

**Salida esperada:**
```text
Curso Observabilidad Master completado
```

**Trampa común:** Instalar herramientas caras de observabilidad sin cultura de SLOs, runbooks ni postmortems blameless.

**Si algo falla:**
- **Recuerda:** Las herramientas amplifican la cultura; la claridad de SLOs y la disciplina sin culpa son el verdadero motor.

#### Ejercicio verificable 3
¿Cuál es la forma más pragmática de iniciar la observabilidad en un servicio existente sin abrumar al equipo?

**Respuesta esperada:** Empezar con logs JSON estructurados (wide events sin PII), las 3 métricas RED (Rate, Errors, Duration p95/p99) y alertas basadas en síntomas de usuario

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Ensamblar y ejecutar la verificación integral de los 3 pilares en aurora-obs**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Proyecto final master Observabilidad: auditoría integral de aurora-obs** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un dashboard muestra solo el promedio de latencia (p50 = 40 ms) y oculta que el 5% más lento (p95/p99) tarda 6 segundos por bloqueos de BD.

#### Procedimiento recomendado antes de programar (Proyecto final master Observabilidad: auditoría integral de aurora-obs)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Proyecto final master Observabilidad: auditoría integral de aurora-obs** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Proyecto final master Observabilidad: auditoría integral de aurora-obs** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La observabilidad correlaciona métricas (series temporales agregadas para SLIs/SLOs), logs estructurados (JSON con `trace_id`) y trazas distribuidas para localizar cuellos de botella en microservicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica que la métrica o traza aparezca etiquetada correctamente sin explosión de cardinalidad.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Proyecto final master Observabilidad: auditoría integral de aurora-obs** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Proyecto final master Observabilidad: auditoría integral de aurora-obs** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La observabilidad correlaciona métricas (series temporales agregadas para SLIs/SLOs), logs estructurados (JSON con `trace_id`) y trazas distribuidas para localizar cuellos de botella en microservicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica que la métrica o traza aparezca etiquetada correctamente sin explosión de cardinalidad.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Proyecto final master Observabilidad: auditoría integral de aurora-obs** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Proyecto final master Observabilidad: auditoría integral de aurora-obs** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La observabilidad correlaciona métricas (series temporales agregadas para SLIs/SLOs), logs estructurados (JSON con `trace_id`) y trazas distribuidas para localizar cuellos de botella en microservicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica que la métrica o traza aparezca etiquetada correctamente sin explosión de cardinalidad.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 8](/curso/observabilidad/8) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Completaste todos los módulos de **observabilidad**.
