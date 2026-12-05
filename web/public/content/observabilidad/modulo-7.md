# Módulo 7: `SLO`/`SLI`, *error budgets*, alertas sin fatiga, runbooks y diagnóstico unificado

> **Tu punto de partida real:** Ya dominas las cuatro señales (`MELT + Profiling`) y las prácticas de resiliencia. En este módulo final de maestría SRE conviertes los datos en decisiones de negocio y guardias saludables: cuantificas confiabilidad mediante **SLI, SLO y Error Budgets**, reemplazas alertas ruidosas por **Alertas Multi-Window Burn Rate en Alertmanager**, redactas **Runbooks accionables** y recorres un **diagnóstico integrado extremo a extremo**.

> **De dónde venimos:** En el [Módulo 6: Profiling y Chaos](/curso/observabilidad/6) cerraste *Diseño de experimento Game Day con condiciones de aborto, análisis Flamegraph y postmortem blameless*. Ahora abres `~/labs/observabilidad/m7` dentro del proyecto **Operar Tienda Aurora con SLO** para dar el siguiente paso lógico: **SLO/SLI, error budgets, alertas sin fatiga, runbooks y diagnóstico unificado**.

## Aprende construyendo

### Tema 1: Definición matemática de `SLI`, `SLO` y presupuesto de error (`Error Budget`) · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir con precisión **SLI** (indicador medido), **SLO** (objetivo interno cuantificado), **SLA** (acuerdo contractual con penalización externa) y **Error Budget** (`100 % - SLO`);
- calcular exactamente cuántos minutos o peticiones fallidas permite un **SLO** (`99.9 %` vs `99.95 %` vs `99.99 %`) en una ventana de 30 días;
- explicar por qué buscar el `100 %` de disponibilidad es contraproducente e impide innovar.

> **Antes de seguir:** "El sistema debe estar siempre arriba y rápido" no es una métrica de ingeniería; para tomar decisiones objetivas entre lanzar nuevas funciones o frenar a arreglar estabilidad necesitas números exactos acordados entre Producto e Ingeniería.

> **Problema real:** El equipo de producto quiere lanzar funciones nuevas cada día mientras operaciones exige congelar cambios por miedo a caídas. Como no existe ningún objetivo medible acordado, cada incidente desata discusiones políticas subjetivas, y cuando todo parece estable igualmente saltan alertas por un par de timeouts nocturnos irrelevantes.

> **Modelo mental:**
> - **SLI (*Service Level Indicator*):** La **nota exacta que sacaste** hoy medida desde el punto de vista del usuario (`buenas_peticiones / total_peticiones`, por ejemplo respuestas `< 300ms` y no `5xx`).
> - **SLO (*Service Level Objective*):** La **nota mínima aprobatoria** fijada internamente para un período (por ejemplo `99.9 %` en 30 días).
> - **Error Budget (`100 % - SLO = 0.1 %`):** Es tu **presupuesto de gasto de errores permitidos** en 30 días (`43.2 minutos` de fallo total equivalente o `1.000` fallos por cada `1.000.000` de peticiones). Mientras te quede Error Budget positivo, puedes desplegar rápido y experimentar; si lo agotas antes de fin de mes, congelas lanzamientos de producto y dedicas el 100 % del sprint a fiabilidad.

#### Cómo funciona

```mermaid
flowchart LR
  SLI["SLI: peticiones_buenas / total (en 30 días)"] --> SLO["SLO acordado: 99.9%"]
  SLO --> EB["Error Budget: 0.1% (43.2 min/mes o N errores)"]
  EB -->|"Budget restante > 0%"| Fast["Permite deploys frecuentes + experimentos"]
  EB -->|"Budget agotado (0%)"| Freeze["Freno a features -> Sprint 100% estabilidad"]
```

1. **Regla del 100 % imposible:** Subir de `99.9 %` (`43.2 min/mes`) a `99.99 %` (`4.3 min/mes`) multiplica exponencialmente el coste en redundancia multi-región y frena la velocidad de entrega sin aportar valor si tus clientes ni siquiera notan 15 minutos de margen.
2. **SLO basado en eventos vs tiempo:** En servicios HTTP es más exacto medir `good_events / valid_events` (excluyendo errores de cliente `4xx` del numerador malo, ya que un `404` o `401` es comportamiento correcto del servidor).
3. **SLA siempre más holgado que SLO:** Si prometes un **SLA** contractual de `99.5 %` con compensaciones económicas al cliente, fija tu **SLO** interno más estricto (ej. `99.9 %`) para enterarte y actuar mucho antes de incumplir el contrato.

#### Glosario del tema
- **SLI y SLO:** Un *Service Level Indicator* (SLI) es la proporción cuantitativa de eventos exitosos frente al total válidos; un *Service Level Objective* (SLO) es el umbral objetivo de fiabilidad fijado sobre ese SLI durante una ventana móvil (típicamente 28 o 30 días).
- **Error Budget:** Margen de error o indisponibilidad tolerable (`1 - SLO`) utilizado como moneda objetiva de decisión entre velocidad de entrega y trabajo en confiabilidad.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Operar Tienda Aurora con SLO** · Carpeta `~/labs/observabilidad/m7` · Archivo/entorno terminal en `~/labs/observabilidad/m7` · Estado previo: arrancas limpio en `~/labs/observabilidad/m7` tras completar la preparación inicial del capítulo · Ejecución: `mkdir -p ~/obs-lab-m7/sre && cd ~/obs-lab-m7/sre`.

Escribe una calculadora SRE verificable en Node.js que computa el Error Budget en minutos y en peticiones permitidas para distintos SLO (`99.5 %`, `99.9 %`, `99.95 %`, `99.99 %`) y valida el consumo actual de presupuesto dado un volumen real de tráfico y errores:

```bash
mkdir -p ~/obs-lab-m7/sre && cd ~/obs-lab-m7/sre
cat <<'EOF' > error-budget.mjs
const DIAS = 30;
const MINUTOS_MES = DIAS * 24 * 60; // 43,200 minutos

for (const slo of [99.5, 99.9, 99.95, 99.99]) {
  const budgetRatio = (100 - slo) / 100;
  const minutosPermitidos = MINUTOS_MES * budgetRatio;
  console.log(`SLO ${slo}% -> Error Budget=${(budgetRatio * 100).toFixed(2)}% = ${minutosPermitidos.toFixed(2)} min en 30 dias`);
}

// Ejemplo real por eventos: 10 millones de peticiones en 30d, SLO 99.9%
const totalPeticiones = 10_000_000;
const errores5xx = 3_500;
const sloObjetivo = 0.999;
const budgetEventos = totalPeticiones * (1 - sloObjetivo); // 10,000 errores permitidos
const consumidoPct = (errores5xx / budgetEventos) * 100;

console.log(`\nTrafico: ${totalPeticiones} req | Errores 5xx: ${errores5xx} | Budget total: ${budgetEventos}`);
console.log(`Error Budget consumido: ${consumidoPct.toFixed(1)}% (restante: ${(100 - consumidoPct).toFixed(1)}%)`);
EOF

node error-budget.mjs
```

> **Salida esperada:** Imprime exactamente los minutos permitidos en 30 días (`99.5 % -> 216.00 min`, `99.9 % -> 43.20 min`, `99.95 % -> 21.60 min`, `99.99 % -> 4.32 min`) y muestra que con `3.500` errores sobre `10M` peticiones bajo un SLO `99.9 %`, se consumió el `35.0 %` del Error Budget mensual.

> **Trampa común:** Contar los códigos HTTP `4xx` (`400`, `401`, `404`) dentro de los errores del SLI de disponibilidad: un bot enviando 5.000 peticiones `404` por minuto agotaría artificialmente tu Error Budget aunque tu servidor respondió exactamente lo que debía! Filtra en tu SLI únicamente `status=~"5.."` (o errores de servidor + timeouts).

> **Si algo falla:**
> - **Un servicio interno con muy bajo tráfico (ej. 50 peticiones al día) dispara falsas alertas por 1 solo error:** Con poquísimas muestras cada error único dispara ratios altos; en servicios de tráfico muy bajo combina pruebas sintéticas periódicas (*blackbox probes*) o agranda las ventanas de evaluación.

> **Dudas frecuentes:**
> - *¿Qué se considera una petición buena en un SLI combinado de disponibilidad y latencia?* Aquella que **no** fue `5xx` **y** respondió por debajo del umbral de latencia acordado (ej. `<= 300ms`, leído directamente desde el bucket `le="0.3"` del Histograma Prometheus!).

#### Ejercicio verificable 1
Para un servicio con SLO del `99.9 %` en una ventana de 30 días (`43.200` minutos totales), ¿cuántos minutos totales de indisponibilidad equivalente constituyen su Error Budget mensual completo?

**Respuesta esperada:** 43.2 minutos
</details>

### Tema 2: Alertas Multi-Window Multi-Burn-Rate en `Alertmanager` sin fatiga · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- diagnosticar por qué las alertas clásicas basadas en síntomas locales (*"CPU > 80 %"*, *"error > 1 % durante 2 minutos"*) generan **fatiga de alertas** y despiertan a la guardia en falso;
- formular reglas **PromQL Multi-Window Multi-Burn-Rate** sobre el consumo acelerado del Error Budget;
- configurar **Alertmanager** (`route`, `group_by`, `inhibit_rules`, `repeat_interval`) para evitar tormentas de mensajes durante una caída.

> **Antes de seguir:** Cada vez que una alerta despierta a alguien a las 3 AM y resulta no requerir acción urgente (era solo un batch nocturno o un micro-pico resuelto en 90 segundos), destruyes la moral del equipo y haces que la próxima alerta crítica real sea ignorada (*Efecto Pedro y el Lobo*).

> **Problema real:** Un equipo configura una alerta de página al móvil: `CPU > 85% for 2m` y otra `http_5xx > 1% for 2m`. Cada noche a las 02:00 AM un job de compresión sube la CPU al 90 % durante 5 minutos sin afectar a ningún usuario, despertando al ingeniero de guardia cuatro veces por semana. Cuando ocurre un corte real en el checkout, el ingeniero tarda 25 minutos en mirar el móvil pensando que es otro falso positivo nocturno.

> **Modelo mental:** En SRE moderno **alertas sobre el impacto al usuario (consumo de Error Budget), nunca sobre causas internas que no rompen el SLO**:
> - El **Burn Rate (*tasa de quemado*)** mide a qué velocidad estás gastando tu presupuesto mensual de `43.2 minutos`:
>   - `Burn Rate = 1x` significa que a este ritmo agotarás el 100 % del presupuesto justo en 30 días (normal, no requiere despertar a nadie).
>   - **`Burn Rate = 14.4x`** significa que en solo **1 hora** estás quemando el `2 %` del presupuesto mensual entero (agotarías el mes completo en 50 horas): **Página urgente (`severity: page`)**.
> - Con **Multi-Window (`5m` AND `1h`)**, exiges que la tasa esté quemando rápido tanto en la ventana larga (`1h`) como **todavía ahora mismo** en la ventana corta (`5m`). Si el incidente se resolvió hace 4 minutos, la ventana `5m` cae a cero y la alerta se apaga limpia evitando falsos despertares!

#### Cómo funciona

```mermaid
flowchart LR
  SLI["Métrica errores 5xx / total"] --> W1["Ventana larga [1h] > 14.4 * budget"]
  SLI --> W2["Ventana corta [5m] > 14.4 * budget"]
  W1 -->|"AND"| Fire["Dispara Alerta Page (solo si sigue activo ahora!)"]
  W2 -->|"AND"| Fire
  Fire --> AM["Alertmanager: agrupa + inhibe + enlaza Runbook"]
```

1. **Regla de los dos niveles (Fast Burn vs Slow Burn):**
   - **Página urgente (`page`):** Burn rate `14.4x` sostenido en `1h` **y** `5m` (quema `2 %` del presupuesto mensual en 1 hora).
   - **Ticket / Slack sin despertar (`ticket`):** Burn rate `1x–3x` sostenido en `3d` **y** `6h` (degradación lenta que terminará agotando el budget si no se atiende en horario laboral).
2. **Agrupación e Inhibición en Alertmanager:** `group_by: [alertname, service]` junta 50 réplicas caídas en **1 único aviso**; `inhibit_rules` silencia alertas secundarias de advertencia (`warning`) cuando ya saltó la alerta crítica (`critical`) sobre ese mismo servicio.
3. **Toda alerta urgente exige acción humana:** Si una alerta no tiene un paso claro en un Runbook para un humano a las 3 AM, **bórrala o pásala a panel informativo**.

#### Glosario del tema
- **Burn Rate (Tasa de quemado):** Velocidad relativa a la que un servicio consume su Error Budget en comparación con el ritmo constante que agotaría exactamente el 100 % al final de la ventana del SLO.
- **Alertmanager:** Componente del ecosistema Prometheus encargado de deduplicar, agrupar, silenciar, inhibir y enrutar alertas hacia Slack, PagerDuty, correo o webhooks.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Operar Tienda Aurora con SLO** · Carpeta `~/labs/observabilidad/m7` · Archivo/entorno `alertmanager.yml` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/observabilidad/m7` · Ejecución: `cd ~/obs-lab-m7/sre`.

Escribe el conjunto validable con `promtool` de reglas **Multi-Window Multi-Burn-Rate** (Fast Burn `1h + 5m` -> `page`, Slow Burn `3d + 6h` -> `ticket`) más una configuración limpia de `alertmanager.yml` con `group_by` e `inhibit_rules`:

```bash
cd ~/obs-lab-m7/sre
cat <<'EOF' > slo-burn-alerts.yml
groups:
  - name: slo_checkout_burn_rate
    rules:
      - record: service:http_error_ratio:rate5m
        expr: |
          sum(rate(http_requests_total{service="checkout",status=~"5.."}[5m]))
          /
          sum(rate(http_requests_total{service="checkout"}[5m]))

      - alert: CheckoutErrorBudgetFastBurn
        expr: |
          (
            sum(rate(http_requests_total{service="checkout",status=~"5.."}[1h]))
            /
            sum(rate(http_requests_total{service="checkout"}[1h]))
          ) > (14.4 * 0.001)
          and
          (
            sum(rate(http_requests_total{service="checkout",status=~"5.."}[5m]))
            /
            sum(rate(http_requests_total{service="checkout"}[5m]))
          ) > (14.4 * 0.001)
        labels:
          severity: page
          service: checkout
        annotations:
          summary: "Quema rapida de Error Budget en checkout (14.4x sobre SLO 99.9%)"
          runbook_url: "https://runbooks.internos.ejemplo/checkout-fast-burn"

      - alert: CheckoutErrorBudgetSlowBurn
        expr: |
          (
            sum(rate(http_requests_total{service="checkout",status=~"5.."}[3d]))
            /
            sum(rate(http_requests_total{service="checkout"}[3d]))
          ) > (1.0 * 0.001)
          and
          (
            sum(rate(http_requests_total{service="checkout",status=~"5.."}[6h]))
            /
            sum(rate(http_requests_total{service="checkout"}[6h]))
          ) > (1.0 * 0.001)
        labels:
          severity: ticket
          service: checkout
        annotations:
          summary: "Degradacion lenta de Error Budget en checkout (atender en horario laboral)"
EOF

cat <<'EOF' > alertmanager.yml
route:
  receiver: slack-horario-laboral
  group_by: [alertname, service]
  group_wait: 30s
  group_interval: 5m
  repeat_interval: 4h
  routes:
    - matchers: [severity="page"]
      receiver: pagerduty-guardia-24x7

inhibit_rules:
  - source_matchers: [severity="page"]
    target_matchers: [severity="ticket"]
    equal: [service]

receivers:
  - name: slack-horario-laboral
  - name: pagerduty-guardia-24x7
EOF

docker run --rm --entrypoint promtool -v "$PWD":/work -w /work prom/prometheus:v2.55.0 check rules slo-burn-alerts.yml
docker run --rm --entrypoint amtool -v "$PWD":/work -w /work prom/alertmanager:v0.27.0 check-config alertmanager.yml
```

> **Salida esperada:** Ambos validadores oficiales responden `SUCCESS`: `promtool` aprueba las reglas Multi-Window Burn Rate sobre SLO `99.9 %` (`0.001`) y `amtool` valida `alertmanager.yml` con separación de rutas `page` vs `ticket`, `group_by` e `inhibit_rules`.

> **Trampa común:** Crear una alerta con una única ventana larga `[1h]` sin cruzarla con `and (...[5m])`: si hubo un pico corto fuerte a las 03:00 AM que duró 4 minutos y ya se recuperó solo a las 03:04, la media de `[1h]` sigue por encima del umbral durante 55 minutos manteniendo la alarma encendida y despertando innecesariamente al ingeniero cuando el problema ya desapareció.

> **Si algo falla:**
> - **`amtool` rechaza `matchers:`:** Usa Alertmanager v0.22+ donde el formato moderno es `matchers: [severity="page"]` en vez del obsoleto `match:`.

> **Dudas frecuentes:**
> - *¿De dónde sale el número `14.4`?* Para consumir el `2 %` de un presupuesto mensual (30 días = `720 horas`) en `1 hora`, necesitas quemar `(0.02 × 720h) / 1h = 14.4` veces el ritmo normal base! Es matemática estándar del libro *Google SRE Workbook*.

#### Ejercicio verificable 2
En una regla PromQL Multi-Window Burn Rate `(tasa[1h] > umbral) and (tasa[5m] > umbral)`, ¿qué evita exactamente la segunda condición corta `[5m]`?

**Respuesta esperada:** Que la alerta siga disparada o despierte a alguien después de que el pico de errores ya haya terminado y el servicio se haya recuperado en los últimos 5 minutos
</details>

### Tema 3: Runbooks accionables y diagnóstico integrado por trazas, métricas y perfiles · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- redactar un **Runbook operativo** claro vinculado directamente dentro de `annotations.runbook_url` de cada alerta;
- ejecutar el flujo maestro de diagnóstico unificado **MELT + Profiling** (**Burn Rate Alert -> Tablero RED -> Exemplar -> Traza Tempo -> Log Loki -> Flamegraph Pyroscope**);
- cerrar con criterio experto la relación entre observabilidad, despliegues CI/CD, Kubernetes e Infraestructura como Código.

> **Antes de seguir:** Recibir una alerta a las 3 AM que solo dice `"CheckoutErrorBudgetFastBurn"` sin ningún enlace a qué mirar ni cómo mitigar obliga al ingeniero somnoliento a improvisar desde cero.

> **Problema real:** Salta una alerta urgente en producción. El ingeniero de turno abre Grafana, no sabe qué tablero corresponde a ese servicio, prueba cinco consultas manuales distintas en Loki mientras los minutos pasan y finalmente reinicia todo el Deployment a ciegas, borrando los síntomas y dejando que el fallo reaparezca diez minutos después porque nunca encontró la causa real.

> **Modelo mental:** Un **Runbook excelente** es la **lista de verificación de cabina de un piloto de avión** en caso de emergencia: corto, con comandos exactos listos para copiar y pegar, separado en **Mitigar primero** y **Diagnosticar causa raíz después**:
> 1. **Enlace directo desde la alerta:** La propia notificación en Slack/PagerDuty trae el enlace al Runbook y al tablero RED de ese servicio.
> 2. **Triaje rápido (60 seg):** ¿El error coincide con un despliegue reciente (revisar anotación/repo GitOps)? -> **Si sí, mitiga primero revirtiendo** (`helm rollback`, `argo rollouts abort` o `git revert`).
> 3. **Diagnóstico unificado (MELT+P):** Si no fue un deploy, salta de la curva roja **RED** -> clic en **Exemplar** -> mira el span rojo/lento en **Tempo** -> abre sus **Logs en Loki** por `trace_id` -> y si es saturación de CPU/RAM interna, abre el **Flamegraph en Pyroscope** para ver la línea exacta de código.

#### Cómo funciona

```mermaid
flowchart LR
  Alert["Alerta Burn Rate (con runbook_url)"] --> CheckDeploy{"¿Hubo deploy o cambio IaC reciente?"}
  CheckDeploy -->|"Sí"| Mitigate["Mitigación inmediata: Rollback / Kill Switch"]
  CheckDeploy -->|"No o tras mitigar"| MELT["Diagnóstico MELT+P: RED -> Exemplar -> Tempo -> Loki trace_id -> Flamegraph"]
  MELT --> Root["Causa raíz exacta -> Postmortem blameless + Fix permanente"]
```

1. **Runbook junto al código:** Guarda `runbooks/<alerta>.md` dentro del mismo repositorio del servicio para que evolucione con los Pull Requests, no perdido en carpetas viejas.
2. **Comandos verificados sin marcadores ambiguos:** Incluye comandos exactos (`kubectl get events -n prod`, consultas PromQL/LogQL concretas y pasos explícitos de rollback o Kill Switch de Feature Flags).
3. **Primero restaura el servicio, luego investiga:** La prioridad número uno en una guardia siempre es parar la hemorragia del usuario (*MTTR* bajo); si tienes sospecha clara de un deploy nuevo, revierte primero y analiza los logs/trazas/perfiles recogidos después con calma.

#### Glosario del tema
- **Runbook operativo:** Documento conciso paso a paso vinculado a una alerta específica que guía al ingeniero de guardia durante la verificación, mitigación rápida y diagnóstico de causa raíz de un incidente.
- **Diagnóstico unificado MELT+P:** Flujo integrado que combina **M**étricas (síntoma/SLO), **E**xemplars/Eventos, **L**ogs estructurados por `trace_id`, **T**razas distribuidas y **P**rofiling continuo para aislar cualquier fallo hasta la línea exacta de código o recurso.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Operar Tienda Aurora con SLO** · Carpeta `~/labs/observabilidad/m7` · Archivo/entorno `runbook-checkout-fast-burn.md` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/observabilidad/m7` · Ejecución: `cd ~/obs-lab-m7/sre`.

Escribe el Runbook completo (`runbook-checkout-fast-burn.md`) vinculado a tu alerta `CheckoutErrorBudgetFastBurn` del Tema 2 cubriendo verificación, mitigación inmediata y recorrido completo de diagnóstico unificado `RED -> Exemplar -> Tempo -> Loki -> Pyroscope`:

```bash
cd ~/obs-lab-m7/sre
cat <<'EOF' > runbook-checkout-fast-burn.md
# Runbook: CheckoutErrorBudgetFastBurn (`severity: page`)

- **Servicio:** `checkout` (`namespace: prod`) | **SLO:** `99.9 %` | **Umbral:** Burn Rate `14.4x` (`1h` + `5m`)

## 1. Verificación inicial (primeros 60 segundos)
1. Abre el tablero **Servicio API - Metodo RED** filtrado por `service=checkout`.
2. Confirma si el aumento de `5xx` o `p99` comenzó justo tras un commit/deploy reciente en Argo CD o un cambio de Feature Flag.

## 2. Mitigación rápida (prioridad: detener impacto a usuarios)
- **Si hubo deploy reciente:** ejecuta rollback inmediato sin esperar diagnóstico profundo:
  ```bash
  kubectl argo rollouts abort tienda-api -n prod || helm rollback checkout-prod -n prod
  ```
- **Si se activó un Feature Flag reciente:** desactiva el Kill Switch en configuración (`enabled: false`).
- **Si un Pod está en `CrashLoopBackOff` / `OOMKilled`:**
  ```bash
  kubectl get pods -n prod -l app=checkout
  kubectl logs -n prod -l app=checkout --previous --tail=50
  ```

## 3. Diagnóstico integrado MELT+P (causa raíz)
1. **Métrica -> Traza:** Haz clic sobre un punto **Exemplar** en el gráfico de `Errors` / `Duration p99` para abrir la traza exacta en **Grafana Tempo**.
2. **Traza -> Log:** En el span marcado con `ERROR` (o mayor duración), pulsa *Logs for this span* (filtra en **Loki** por `trace_id="<id>"`) para ver `order_id`, código de excepción y mensaje exacto.
3. **Traza -> Perfil (si es cuello CPU/RAM interno sin fallo externo):** Abre el panel **Pyroscope Flamegraph** comparando la última hora frente a ayer (`Diff view`) buscando mesetas anchas en el borde superior (*Self Time*).

## 4. Cierre obligatorio
- Confirma recuperación de la ventana corta `[5m]` en el tablero RED.
- Abre borrador de Postmortem *blameless* en menos de 48h si consumió `> 5 %` del Error Budget mensual.
EOF

grep -nE "^#|^##|kubectl|Exemplar|Pyroscope" runbook-checkout-fast-burn.md
```

> **Salida esperada:** Genera un runbook operativo listo para usar bajo estrés nocturno: incluye mitigación prioritaria en menos de 2 minutos, comandos `kubectl` listos y el recorrido completo **RED -> Exemplar -> Tempo -> Loki -> Pyroscope**.

> **Trampa común:** Escribir un runbook enciclopédico de 10 páginas explicando la historia del servicio, o dejar enlaces rotos a tableros que cambiaron de nombre hace un año: prueba y actualiza los enlaces y comandos de tus runbooks en cada Game Day.

> **Si algo falla:**
> - **Al pulsar `runbook_url` desde una alerta en Alertmanager no hay contexto de qué entorno falló:** Puedes usar plantillas Go en `annotations` de Prometheus (`summary: "Burn rate alto en {{ $labels.service }} ({{ $value | humanizePercentage }})"`), entregando valores reales directamente en el mensaje.

> **Dudas frecuentes:**
> - *¿Cómo sabes cuándo terminó realmente todo tu sistema de observabilidad?* Cuando puedes responder en menos de tres minutos a cualquier caída sabiendo **cuántos usuarios afecta (SLO/RED)**, **dónde falló (Traza Tempo)**, **con qué datos falló (Log JSON por `trace_id` en Loki)** y **qué función exacta quemó recursos (Flamegraph)**, mientras tus alertas solo suenan cuando realmente se amenaza el Error Budget.

#### Ejercicio verificable 3
Durante una alerta urgente de Burn Rate a las 3 AM, si el gráfico RED muestra que la tasa de errores `5xx` comenzó exactamente 2 minutos después de un despliegue de versión nueva en producción, ¿cuál debe ser tu primera acción prioritaria antes de investigar a fondo los logs y flamegraphs?

**Respuesta esperada:** Mitigar primero ejecutando el rollback del despliegue reciente (o desactivar el Feature Flag) para restaurar el servicio al usuario y frenar la quema del Error Budget
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra la ruta completa de Observabilidad y SRE de cero a experto verificando tu paquete final:
1. Validaste con `node error-budget.mjs` el cálculo de Error Budget mensual en minutos y eventos.
2. Validaste con `promtool` y `amtool` las reglas Multi-Window Burn Rate (`1h` + `5m`, `3d` + `6h`) y el enrutamiento `alertmanager.yml` con inhibición.
3. Completaste `runbook-checkout-fast-burn.md` integrando mitigación rápida y flujo diagnóstico `RED -> Exemplar -> Tempo -> Loki -> Pyroscope`.

> **Hacia dónde vamos:** ¡Ruta completada de cero a experto! Con *Paquete SRE completo: definiciones SLI/SLO, reglas Multi-Window Burn Rate, Alertmanager y Runbook verificado* cierras el proyecto integral **Operar Tienda Aurora con SLO** en `~/labs/observabilidad`, listo para demostrarlo con pruebas reproducibles y portafolio profesional.
