# Módulo 4: Alertas por Burn Rate de SLO, caos controlado y postmortems

> Diseña alertas accionables basadas en consumo real de *Error Budget* (*Multi-Window Burn Rate*), conecta métricas de plataforma con experiencia de usuario, valida la observabilidad durante experimentos de caos y convierte cada incidente en mejoras estructurales sin buscar culpables.

## Aprende construyendo

### Tema 1: Error Budgets y alertas *Multi-Window Multi-Burn-Rate* · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- calcular el **Error Budget** mensual permitido a partir de un SLO (por ejemplo 99.9 % equivale a 0.1 % de margen);
- explicar por qué alertar ante cualquier error aislado o uso alto de CPU genera *fatiga de alertas*;
- escribir reglas PromQL *Burn Rate* en dos ventanas para detectar tanto caídas súbitas como degradaciones lentas.

> **Problema real:** el equipo de guardia recibe 90 alertas de PagerDuty por semana por "CPU > 80 %", picos breves de 10 segundos y errores transitorios auto-reparados; tras dos meses apagando falsas alarmas, cuando ocurre una caída real del 3 % de errores continuos, nadie reacciona a tiempo porque asumieron que era ruido.

> **Modelo mental:** el *Error Budget* es tu saldo bancario de fallos permitidos al mes (con SLO 99.9 % tienes `43.2 minutos` o `0.1 %` de peticiones fallidas en 30 días). El **Burn Rate** mide *a qué velocidad estás quemando ese presupuesto*: burn rate `1x` significa que lo gastarás exacto en 30 días; burn rate `14.4x` significa que quemarás el 2 % del presupuesto entero en apenas **1 hora**, ameritando despertar a alguien inmediatamente.

#### Cómo funciona

```mermaid
flowchart LR
  SLI["SLI: tasa de errores 5m y 1h"] --> Burn{"¿Burn Rate >= 14.4x en ambas ventanas?"}
  Burn -->|"Sí (quema 2 % del mes en 1 h)"| Page["Alerta Pager Urgente (despertar on-call)"]
  Burn -->|"Burn Rate lento (3x en 6h/3d)"| Ticket["Ticket en horario laboral (sin despertar)"]
```

La regla PromQL evalúa simultáneamente la tasa de errores `5xx` en dos ventanas (`5m` y `1h`) frente al umbral `14.4 * 0.001` de un SLO del 99.9 %. Solo cuando **ambas** ventanas confirman un **Burn Rate >= 14.4x** (consumiendo 2 % del presupuesto mensual en una hora) se dispara `ApiPagosErrorBudgetFastBurn` como página urgente; un desgaste lento (`3x` en `6h`/`3d`) genera un ticket en horario laboral. Exigir doble ventana descarta picos breves ya recuperados y frena la fatiga de alertas nocturnas sin impacto real.

#### Glosario del tema
- **Error Budget:** margen cuantificado (`1 - SLO`) de fallos o latencia degradada aceptable antes de congelar despliegues arriesgados y priorizar confiabilidad.
- **Burn Rate:** factor multiplicador que expresa qué tan rápido se está consumiendo el Error Budget respecto a la tasa lineal sostenible sobre la ventana del SLO.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Traduce la fórmula estándar SRE de PromQL para disparar una alerta de página rápida únicamente cuando ambas ventanas (`5m` y `1h`) confirman consumo acelerado (evitando picos pasajeros ya recuperados):

```yaml
groups:
  - name: slo-api-pagos
    rules:
      - alert: ApiPagosErrorBudgetFastBurn
        expr: |
          (
            sum(rate(http_requests_total{job="pagos",status=~"5.."}[5m]))
            /
            sum(rate(http_requests_total{job="pagos"}[5m]))
          ) > (14.4 * 0.001)
          and
          (
            sum(rate(http_requests_total{job="pagos",status=~"5.."}[1h]))
            /
            sum(rate(http_requests_total{job="pagos"}[1h]))
          ) > (14.4 * 0.001)
        labels:
          severity: critical
        annotations:
          summary: "Quemando > 2% del Error Budget mensual (SLO 99.9%) en 1h"
          runbook_url: "https://wiki.interna/runbooks/pagos-5xx"
```

> **Trampa común:** configurar reglas únicamente por umbral fijo de infraestructura ("alerta si disco > 75 %" o "alerta si CPU > 85 %") sin vincularlas a impacto en el usuario ni enlazar un *runbook* claro. Una alerta que llega a las 3 a. m. sin impacto al usuario ni acción inmediata documentada está mal diseñada.

#### Ejercicio verificable 1
Para un servicio con SLO de disponibilidad del `99.9 %` sobre una ventana de 30 días, ¿qué porcentaje máximo de peticiones fallidas tolera su *Error Budget*?

**Respuesta esperada:** 0.1 %|0.1%|0.001
</details>

### Tema 2: Instrumentación RED vs USE y diseño de *Dashboards* para incidentes · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- aplicar el método **RED** (Rate, Errors, Duration) a servicios orientados a peticiones HTTP/gRPC/colas;
- aplicar el método **USE** (Utilization, Saturation, Errors) a recursos físicos (CPU, memoria, disco, pools de conexiones);
- calcular percentiles correctamente en PromQL con `histogram_quantile()` sin promediar promedios precalculados.

> **Problema real:** el dashboard muestra "Latencia promedio: 45 ms", así que el equipo cierra el reporte de lentitud; sin embargo, el percentil `p95` es `1.9 s` y el `p99` alcanza `8 s`, arruinando la experiencia de los usuarios más activos con carritos grandes.

> **Modelo mental:** los promedios mienten ocultando las colas largas (*long tail latency*) y jamás pueden sumarse o promediarse entre múltiples pods. En Prometheus, recolectas cubos acumulados (`_bucket`) con un `Histogram` y calculas el percentil global únicamente al final de la consulta PromQL sobre los contadores sumados.

#### Cómo funciona

```mermaid
flowchart LR
  App["App expone http_request_duration_seconds_bucket"] --> Prom["PromQL sum by (le) (rate(...[5m]))"]
  Prom --> Hist["histogram_quantile(0.99, ...) -> p99 real agregado"]
```

1. Cada réplica de la aplicación expone contadores acumulados por intervalo de latencia en `http_request_duration_seconds_bucket` siguiendo el método **RED**.
2. Prometheus calcula la tasa de cambio con `rate(...[5m])` y consolida todas las instancias mediante `sum by (le)` para preservar los límites superiores de cada cubo del histograma.
3. Sobre esos cubos agregados, `histogram_quantile(0.99, ...)` interpola el percentil `p99` global real, evitando el error de promediar percentiles por pod y visibilizando colas lentas que un promedio oculta.

#### Glosario del tema
- **Método RED:** enfoque de dashboards centrado en el cliente: *Rate* (peticiones/s), *Errors* (tasa de fallos), *Duration* (distribución de latencia).
- **Percentil `p99`:** valor de latencia por debajo del cual responde el 99 % de las peticiones más rápidas, revelando el comportamiento de la peor fracción que un promedio oculta.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Escribe la pareja de consultas PromQL correctas usando métricas de histograma (con `sum by (le)` obligatorio):

```promql
# 1. Rate total por estado HTTP (RPS)
sum by (status) (rate(http_requests_total{job="pagos"}[5m]))

# 2. Latencia p99 real agregada entre todos los pods (agrupando por le)
histogram_quantile(
  0.99,
  sum by (le) (rate(http_request_duration_seconds_bucket{job="pagos"}[5m]))
)
```

> **Trampa común:** precalcular `p99` dentro de cada instancia de la aplicación y luego aplicar `avg(p99_pod)` en Grafana. Promediar percentiles entre réplicas es matemáticamente inválido; debes exportar los cubos del histograma y calcular `histogram_quantile` únicamente tras `sum by (le)`.

#### Ejercicio verificable 2
En PromQL, ¿por qué etiqueta especial de los histogramas debes agrupar obligatoriamente con `sum by (...)` antes de pasar el resultado a `histogram_quantile(0.99, ...)`?

**Respuesta esperada:** le
</details>

### Tema 3: Game Days, Chaos Engineering y Postmortems sin culpas · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- formular hipótesis verificables antes de inyectar fallos controlados (*blast radius* acotado);
- ejecutar un *Game Day* para probar no solo que el sistema sobrevive, sino que **disparan las alertas correctas**;
- redactar un *Postmortem* sin culpas (*blameless*) enfocado en causas sistémicas y acciones con responsable y fecha.

> **Problema real:** tras un incidente de 2 horas el reporte concluye *"error humano: Juan corrió mal el script"*. Juan promete tener más cuidado la próxima vez; seis meses después, una compañera nueva comete exactamente el mismo error porque nunca se agregó una salvaguarda automática ni una confirmación bloqueante.

> **Modelo mental:** el ser humano comete errores por naturaleza; si un único clic equivocado sin revisión puede tirar producción, el fallo pertenece al **diseño del sistema**, no al individuo. Un postmortem *blameless* responde qué falló en la cadena de herramientas, alertas y pruebas, y crea barreras automáticas.

#### Cómo funciona

```mermaid
flowchart LR
  Hip["1. Hipótesis: si cae réplica DB, failover < 15s y alerta BurnRate"] --> Exp["2. Experimento acotado (blast radius mínimo)"]
  Exp --> Obs["3. Observar alertas + SLO durante fallo"]
  Obs --> Post["4. Postmortem blameless + action items concretos"]
```

Un **Game Day** arranca formulando una hipótesis falsable (por ejemplo, que ante la caída de una réplica DB el failover tarde `< 15s` y dispare la alerta de burn rate) antes de inyectar un fallo controlado con **blast radius** mínimo y botón de aborto. Durante la ejecución, el equipo observa si alertas y SLO responden según lo esperado. El ejercicio cierra con un **postmortem blameless** que reconstruye la línea temporal y crea acciones técnicas en CI/CD o runbooks, corrigiendo debilidades del sistema en lugar de culpar personas.

#### Glosario del tema
- **Blast radius (radio de impacto):** límite máximo controlado de usuarios, tráfico o porcentaje de nodos afectados si un experimento de caos sale peor de lo previsto (con botón de abortar inmediato).
- **Postmortem *blameless*:** análisis retrospectivo de un incidente que asume que las personas actuaron de buena fe con la información que tenían en ese momento y corrige fallos de diseño, monitoreo y automatización.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Estructura estándar reutilizable para documentar cualquier experimento *Game Day* o incidente real en tu repositorio (`docs/postmortems/`):

```markdown
# Incidente / Game Day: Degradación de latencia en Pagos (2026-04-12)
- **Impacto:** 1.8 % de peticiones sobre 2s durante 14 min (consumió 18 % del Error Budget mensual).
- **Línea temporal (UTC):**
  - `14:02` Deploy v2.4.1 añade consulta N+1 en detalle de factura.
  - `14:06` Alerta `ApiPagosErrorBudgetFastBurn` notifica al ingeniero on-call.
  - `14:16` Rollback a v2.4.0 restaura `p99 < 180ms`.
- **Causa raíz sistémica:** Sin pruebas de regresión de conteo de queries ni Canary con aborto automático por p99.
- **Acciones correctivas (máx 3 prioritarias):**
  1. [CI] Añadir aserción de conteo máximo de queries en tests de integración.
  2. [CD] Rollout Canary 10 % con análisis automático de `p99 < 400ms` durante 5 min.
```

> **Trampa común:** redactar diez "acciones correctivas" genéricas como *"tener más cuidado"* o *"revisar mejor los PRs"* sin dueño ni automatización. Si una acción no modifica código, pipeline, alerta o runbook verificable, terminará olvidada en una semana.

#### Ejercicio verificable 3
En ingeniería de confiabilidad, ¿qué significa acotar el *blast radius* antes de iniciar un experimento de Chaos Engineering?

**Respuesta esperada:** Limitar el alcance máximo del fallo a un subconjunto mínimo de tráfico o entorno seguro|limitar el impacto máximo del experimento
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra el track de Observabilidad produciendo evidencia operativa real:
- Escribe reglas PromQL de Burn Rate en doble ventana (`5m` y `1h`) vinculadas a un runbook;
- Añade paneles RED + `histogram_quantile(0.99, sum by (le)(...))` en Grafana;
- Ejecuta un simulacro controlado matando una dependencia o inyectando latencia artificial y documenta la línea temporal real de detección y recuperación en formato Postmortem blameless.
