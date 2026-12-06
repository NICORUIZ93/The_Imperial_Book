# Módulo 9: Proyecto final master Observabilidad: auditoría integral de aurora-obs

> **De dónde venimos:** En el [Módulo 8: Profiling e Incidentes](/curso/observabilidad/8) dejaste listo en `~/labs/observabilidad/aurora-obs`: *Runbook de incidentes y plantilla de Postmortem blameless en aurora-obs*. Seguimos trabajando dentro de **la misma carpeta `~/labs/observabilidad/aurora-obs`** de **Plataforma Tienda Aurora Obs (aurora-obs)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Proyecto final master Observabilidad: auditoría integral de aurora-obs**.

## Aprende construyendo

### Tema 1: Ensamblar y ejecutar la verificación integral de los 3 pilares en aurora-obs · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- ejecutar cada script real creado durante el curso verificando su salida exacta: Cero archivos fantasma
- confirmar que todos los archivos de configuración prometheus, alertmanager y otel existen y no están vacíos: Integridad verificada
- confirmar salida `0` en verde: Evidencia ejecutable real

> **Antes de empezar:** Probamos en una sola ejecución real todos los componentes construidos en `~/labs/observabilidad/aurora-obs`.

> **Problema real:** Configurar logs, métricas y trazas en módulos separados sin confirmar que todos funcionan y cumplen estándares juntos.

> **Modelo mental:** Tu auditoría ejecuta el logger JSON, el wide event, la redacción PII, el exportador Prometheus, el normalizador de rutas, el generador W3C `traceparent` y comprueba tus archivos Prometheus/Alertmanager/OTel.

#### Cómo funciona

```mermaid
flowchart LR
  Aud["scripts/auditar_obs_master.sh"] --> P1["Logs + PII OK"] --> P2["Métricas + PromQL + SLO OK"] --> P3["Trazas W3C + OTel OK"]
```

1. **Ejecutar cada script real creado durante el curso verificando su salida exacta:** Cero archivos fantasma.
2. **Confirmar que todos los archivos de configuración Prometheus, Alertmanager y OTel existen y no están vacíos:** Integridad verificada.
3. **Confirmar salida `0` en verde:** Evidencia ejecutable real.

#### Glosario del tema
- **Auditoría de observabilidad:** Verificación automatizada de que los tres pilares, la privacidad PII y las reglas de alerta funcionan en conjunto.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora Obs (aurora-obs)** · Carpeta única `~/labs/observabilidad/aurora-obs` · Archivo que creas o editas ahora: `scripts/auditar_obs_master.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/observabilidad/aurora-obs`: `src/logger.mjs`, `src/wide-event.mjs`, `src/redactar.mjs`, `src/metricas.mjs`, `src/normalizar-ruta.mjs`, `src/traza.mjs`, `prom/prometheus.yml`, `prom/red.promql`, `prom/alertas-slo.yaml`, `prom/alertmanager.yaml`, `otel/collector-config.yaml` · Comando para probarlo: `bash scripts/auditar_obs_master.sh`.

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

> **Salida esperada:**
> ```text
> === PROYECTO MASTER OBSERVABILIDAD AURORA-OBS: 100% VERDE ===
> ```

> **Trampa común:** Olvidar probar la redacción PII tras añadir nuevos campos a tus logs.

> **Si algo falla:**
> - **Nota:** Puedes conectar este mismo script dentro de tu pipeline de CI para garantizar que ninguna regresión rompa la telemetría.

> **Dudas frecuentes:**
> - *¿Qué es Observability-Driven Development?* Diseñar logs, métricas y trazas mientras escribes la feature, no después del primer incidente.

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

> **Antes de empezar:** Cierra tu carpeta `~/labs/observabilidad/aurora-obs` documentando la arquitectura completa y cómo verificarla en un solo comando.

> **Problema real:** Instrumentación excelente pero sin un mapa claro de qué dashboards, SLOs y alertas existen.

> **Modelo mental:** El `README.md` resume la arquitectura de telemetría, el comando único de auditoría y las guías de SLOs, incidentes y costes.

#### Cómo funciona

```mermaid
flowchart LR
  Obs["~/labs/observabilidad/aurora-obs"] --> Doc["README.md + prom/ + otel/ + docs/"]
```

1. **Redactar `README.md` limpio y reproducible:** Mapa inmediato del stack.
2. **Re-ejecutar `bash scripts/auditar_obs_master.sh`:** Verificación final en verde.
3. **Preparado para integrar con Docker Compose y Kubernetes:** Listo para producción real.

#### Glosario del tema
- **Telemetría documentada:** Catálogo claro de métricas, SLOs, alertas y runbooks que cualquier ingeniero puede operar desde el primer día.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora Obs (aurora-obs)** · Carpeta única `~/labs/observabilidad/aurora-obs` · Archivo que creas o editas ahora: `README.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/observabilidad/aurora-obs`: `scripts/auditar_obs_master.sh` · Comando para probarlo: `test -f README.md && bash scripts/auditar_obs_master.sh`.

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

> **Salida esperada:**
> ```text
> === PROYECTO MASTER OBSERVABILIDAD AURORA-OBS: 100% VERDE ===
> ```

> **Trampa común:** Mantener runbooks desactualizados cuyos enlaces de alerta dan `404`.

> **Si algo falla:**
> - **Siguientes cursos recomendados:** [Kubernetes](/curso/kubernetes/0), [Microservicios Spring](/curso/spring-microservices/0), [Microservicios Node](/curso/node-microservices/0) y [Seguridad](/curso/seguridad/0).

> **Dudas frecuentes:**
> - *¿Ya puedes diseñar el stack de observabilidad de una empresa real?* Sí: dominas los 3 pilares, PromQL, Loki, Grafana, OpenTelemetry, Tail Sampling, SLOs, Burn Rate, Flamegraphs e Incidentes.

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

> **Antes de empezar:** La observabilidad no solo sirve para apagar incendios: sus datos guían qué optimizar, cuánto escalar y dónde invertir el presupuesto de ingeniería.

> **Problema real:** Equipos toman decisiones de arquitectura basadas en opiniones en lugar de latencias reales, trazas y consumo de Error Budget.

> **Modelo mental:** Conectar observabilidad con decisiones de negocio convierte a la ingeniería en una disciplina basada en evidencia objetiva.

#### Cómo funciona

```mermaid
flowchart LR
  Data["Datos reales (SLOs + Trazas + Flamegraphs)"] --> Dec["Decisiones de arquitectura y negocio con evidencia"]
```

1. **Revisar tus SLOs y top consultas lentas cada sprint:** Mejora proactiva antes de que haya incidentes.
2. **Equilibrar siempre valor diagnóstico contra Observability Tax:** Observabilidad sostenible.
3. **Confirmar cierre exitoso del curso:** Nivel Master completado.

#### Glosario del tema
- **Ingeniería basada en evidencia:** Priorizar optimizaciones, refactors y estabilidad apoyándose en métricas p99, trazas y Error Budgets reales.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora Obs (aurora-obs)** · Carpeta única `~/labs/observabilidad/aurora-obs` · Archivo que creas o editas ahora: `docs/checklist-master-obs.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/observabilidad/aurora-obs`: `README.md` · Comando para probarlo: `test -f docs/checklist-master-obs.md && echo "Curso Observabilidad Master completado"`.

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

> **Salida esperada:**
> ```text
> Curso Observabilidad Master completado
> ```

> **Trampa común:** Instalar herramientas caras de observabilidad sin cultura de SLOs, runbooks ni postmortems blameless.

> **Si algo falla:**
> - **Recuerda:** Las herramientas amplifican la cultura; la claridad de SLOs y la disciplina sin culpa son el verdadero motor.

> **Dudas frecuentes:**
> - *¿Cómo empiezo hoy en un proyecto real?* Empieza por 1 wide event JSON + 3 métricas RED + 1 alerta Burn Rate.

#### Ejercicio verificable 3
¿Cuál es la forma más pragmática de iniciar la observabilidad en un servicio existente sin abrumar al equipo?

**Respuesta esperada:** Empezar con logs JSON estructurados (wide events sin PII), las 3 métricas RED (Rate, Errors, Duration p95/p99) y alertas basadas en síntomas de usuario

</details>

> **Hacia dónde vamos:** Completaste el recorrido de cero a master de **Plataforma Tienda Aurora Obs (aurora-obs)** dentro de `~/labs/observabilidad/aurora-obs` con *Suite verificadora scripts/auditar_obs_master.sh + documentación completa README.md* verificado y listo para portafolio o producción.
