# Módulo 6: SLIs, SLOs, Error Budgets y alertas accionables sin fatiga

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **SLIs, SLOs, Error Budgets y alertas accionables sin fatiga**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Definir SLIs centrados en el usuario y SLOs realistas (nunca 100 %)**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **SLIs, SLOs, Error Budgets y alertas accionables sin fatiga**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Monitorear dice si algo está caído; **observar** permite explicar *por qué* ocurre un comportamiento inédito combinando los tres pilares: **métricas** (agregados numéricos y percentiles p95/p99), **logs estructurados** (eventos discretos con contexto JSON) y **trazas distribuidas** (recorrido completo de una petición). En este módulo aplicas exactamente ese principio al trabajar con **SLIs, SLOs, Error Budgets y alertas accionables sin fatiga**.

**Ficha conceptual (las 5 preguntas clave para SLIs, SLOs, Error Budgets y alertas accionables sin fatiga):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **SLIs, SLOs, Error Budgets y alertas accionables sin fatiga** dentro de `observabilidad`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **SLIs, SLOs, Error Budgets y alertas accionables sin fatiga** en proyectos de observabilidad. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `observabilidad`. |
| **Por qué se aplica aquí** | Porque dominar **SLIs, SLOs, Error Budgets y alertas accionables sin fatiga** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **SLIs, SLOs, Error Budgets y alertas accionables sin fatiga**. |


### Tema 1: Definir SLIs centrados en el usuario y SLOs realistas (nunca 100 %) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- elegir 2–3 recorridos críticos (catálogo, checkout, pagos): No crees 50 SLOs inmanejables
- acordar la política de error budget con producto: Si se agota el presupuesto, se pausan features y se prioriza estabilidad
- distinguir slo (meta interna exigente) de sla (contrato legal con margen extra): Nunca iguales SLA y SLO

**Problema real:** Un servicio tiene 100 % de uptime en el ping del servidor pero el checkout lleva 40 minutos devolviendo 500.

**Modelo mental:** Un **SLI** mide eventos buenos / eventos totales desde la vista del cliente; el **SLO** fija el objetivo (ej. 99,9 % en 30 días) y el **Error Budget** (0,1 % = ~43 min/mes) marca el margen sano para innovar.

#### Cómo funciona

```mermaid
flowchart LR
  SLI["SLI: % peticiones exitosas < 300ms"] --> SLO["SLO: 99.9% / 30 días"] --> EB["Error Budget: 43 min/mes"]
```

1. **Elegir 2–3 recorridos críticos (Catálogo, Checkout, Pagos):** No crees 50 SLOs inmanejables.
2. **Acordar la política de Error Budget con producto:** Si se agota el presupuesto, se pausan features y se prioriza estabilidad.
3. **Distinguir SLO (meta interna exigente) de SLA (contrato legal con margen extra):** Nunca iguales SLA y SLO.

#### Conceptos clave
- **SLI:** Indicador cuantitativo real de calidad percibida por el usuario (ej. proporción de peticiones no-5xx).
- **Error Budget:** Margen aceptable de fallo (`1 - SLO`) durante una ventana móvil (ej. 30 días).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/observabilidad/aurora-obs` y crea o actualiza `docs/slo-aurora.md`:

```markdown
# Definición formal de SLO — Tienda Aurora
- **Disponibilidad:** 99.9 % de peticiones no-5xx en `/api/pedidos` (ventana móvil 30d · Error Budget: 43.2 min).
- **Latencia:** 95 % de peticiones completadas en < 300 ms.
- **Política:** si el presupuesto restante < 10 %, priorizar estabilidad y deuda técnica.
```

Ejecuta en tu terminal dentro de `~/labs/observabilidad/aurora-obs`:

```bash
test -f docs/slo-aurora.md && echo "SLO formal documentado"
```

Con un SLO acordado se terminan las discusiones subjetivas entre velocidad de producto y estabilidad.

**Salida esperada:**
```text
SLO formal documentado
```

> **Trampa común:** Fijar un SLO de 99,999 % («cinco nueves», solo 5 minutos al año) para una tienda estándar sin presupuesto ni arquitectura multi-región activa-activa.

**Si algo falla:**
- **Nota:** Cada «nueve» extra suele multiplicar por 3x–10x la complejidad y el coste de infraestructura.

#### Ejercicio verificable 1
¿Por qué el SLO interno siempre debe ser más estricto que el SLA legal firmado con los clientes?

**Respuesta esperada:** Para disponer de un margen de alerta temprana y acción correctiva antes de incumplir el contrato legal y pagar penalizaciones

</details>

### Tema 2: Alertas por síntomas (Burn Rate) frente a alertas por causas (CPU) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir `prom/alertas-slo.yaml` con `for: 5m`, severidad clara y `runbook_url`: Toda alerta crítica debe tener acción clara
- usar ventana corta + ventana larga para que la alerta se resuelva rápido al mitigar: Evita alertas pegadas durante horas
- revisar mensualmente las alertas disparadas y podar las ruidosas: Higiene continua de guardia

**Problema real:** Un equipo de guardia sufre fatiga de alertas y tarda 1 hora en notar una caída real escondida entre 80 alertas falsas.

**Modelo mental:** Alerta por **síntoma de usuario** con **Burn Rate** en dos ventanas (corta 5m + larga 1h): si quemas el 2 % del presupuesto mensual en 1 hora -> página urgente con Runbook; si lo quemas lento -> ticket para el día siguiente.

#### Cómo funciona

```mermaid
flowchart LR
  BR{"Burn Rate 1h Y 5m alto?"} -->|"Sí (urgente)"| Page["Pager + Runbook exacto"]
  BR -->|"No"| Quiet["Cero interrupciones nocturnas"]
```

1. **Escribir `prom/alertas-slo.yaml` con `for: 5m`, severidad clara y `runbook_url`:** Toda alerta crítica debe tener acción clara.
2. **Usar ventana corta + ventana larga para que la alerta se resuelva rápido al mitigar:** Evita alertas pegadas durante horas.
3. **Revisar mensualmente las alertas disparadas y podar las ruidosas:** Higiene continua de guardia.

#### Conceptos clave
- **Multi-Window Burn Rate:** Técnica de alerta SRE que evalúa la velocidad de consumo del Error Budget simultáneamente en una ventana larga y una corta para máxima precisión.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/observabilidad/aurora-obs` y crea o actualiza `prom/alertas-slo.yaml`:

```yaml
groups:
  - name: aurora-slo
    rules:
      - alert: AuroraBurnRateCritico
        expr: |
          (sum(rate(aurora_http_requests_total{status=~"5.."}[1h])) / clamp_min(sum(rate(aurora_http_requests_total[1h])), 1e-9) > 0.0144)
          and
          (sum(rate(aurora_http_requests_total{status=~"5.."}[5m])) / clamp_min(sum(rate(aurora_http_requests_total[5m])), 1e-9) > 0.0144)
        for: 2m
        labels: { severity: page }
        annotations:
          summary: "Quemado acelerado del Error Budget (>14.4x) en aurora-obs"
          runbook_url: "https://docs.aurora.local/runbooks/burn-rate"
```

Ejecuta en tu terminal dentro de `~/labs/observabilidad/aurora-obs`:

```bash
test -f prom/alertas-slo.yaml && echo "Alertas Multi-Window Burn Rate listas"
```

Esta fórmula (14.4× sobre un SLO 99.9 % = 1.44 % de errores) es literalmente la recomendada en el Google SRE Workbook.

**Salida esperada:**
```text
Alertas Multi-Window Burn Rate listas
```

> **Trampa común:** Enviar todas las alertas al mismo canal de Slack donde nadie mira: separa páginas urgentes (PagerDuty/Opsgenie) de tickets informativos.

**Si algo falla:**
- **Prueba de fuego:** Si una alerta se disparó 5 veces este mes y nadie hizo nada, bórrala o arréglala.

#### Ejercicio verificable 2
¿Por qué las alertas de *Multi-Window Burn Rate* combinan una condición sobre 1 hora (`[1h]`) con otra sobre 5 minutos (`[5m]`)?

**Respuesta esperada:** Para detectar incidentes reales con rapidez y asegurar que la alerta se apague en minutos apenas se mitiga el fallo en vez de quedarse sonando una hora más

</details>

### Tema 3: Alertmanager: agrupación, inhibición y silencios programados · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- agrupar por `servicio` y `severity` con `group_wait: 30s`: Consolida tormentas de alertas
- enrutar `severity: page` a guardia y `severity: ticket` a tablero: Separa urgente de importante
- configurar *dead man's switch* (`watchdog`) hacia un monitor externo: Te avisa si el propio sistema de alertas se cayó

**Problema real:** Una caída de base de datos dispara 35 alertas simultáneas inundando el teléfono del ingeniero de guardia.

**Modelo mental:** **Alertmanager** agrupa alertas relacionadas (`group_by: [alertname, servicio]`), silencia alertas hijas cuando ya disparó la causa padre (*inhibition*) y permite *silences* temporales durante mantenimientos.

#### Cómo funciona

```mermaid
flowchart LR
  Raw["12 alertas simultáneas"] --> AM["Alertmanager (group_by + inhibit)"] --> One["1 notificación clara con Runbook"]
```

1. **Agrupar por `servicio` y `severity` con `group_wait: 30s`:** Consolida tormentas de alertas.
2. **Enrutar `severity: page` a guardia y `severity: ticket` a tablero:** Separa urgente de importante.
3. **Configurar *Dead Man's Switch* (`Watchdog`) hacia un monitor externo:** Te avisa si el propio sistema de alertas se cayó.

#### Conceptos clave
- **Inhibición de alertas:** Regla de Alertmanager que suprime alertas secundarias menos severas mientras una alerta crítica padre está activa.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/observabilidad/aurora-obs` y crea o actualiza `prom/alertmanager.yaml`:

```yaml
route:
  group_by: [servicio, alertname]
  group_wait: 30s
  group_interval: 5m
  repeat_interval: 4h
  receiver: equipo-ticket
  routes:
    - matchers: ['severity="page"']
      receiver: guardia-urgente
receivers:
  - name: equipo-ticket
  - name: guardia-urgente
```

Ejecuta en tu terminal dentro de `~/labs/observabilidad/aurora-obs`:

```bash
test -f prom/alertmanager.yaml && echo "Alertmanager configurado"
```

Separas al instante las páginas urgentes de los tickets rutinarios y agrupas tormentas en una sola alerta.

**Salida esperada:**
```text
Alertmanager configurado
```

**Trampa común:** No configurar un monitor externo para el propio Alertmanager: si cae tu clúster entero, nadie te avisa.

**Si algo falla:**
- **Nota:** `repeat_interval: 4h` evita recibir el mismo aviso cada 5 minutos mientras ya estás trabajando en resolverlo.

#### Ejercicio verificable 3
¿Qué problema operativo resuelve `group_by` + `group_wait` en Alertmanager durante una caída de red o de un nodo?

**Respuesta esperada:** Consolida decenas de alertas simultáneas relacionadas en una única notificación clara en lugar de inundar al ingeniero de guardia

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Definir SLIs centrados en el usuario y SLOs realistas (nunca 100 %)**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **SLIs, SLOs, Error Budgets y alertas accionables sin fatiga** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un dashboard muestra solo el promedio de latencia (p50 = 40 ms) y oculta que el 5% más lento (p95/p99) tarda 6 segundos por bloqueos de BD.

#### Procedimiento recomendado antes de programar (SLIs, SLOs, Error Budgets y alertas accionables sin fatiga)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **SLIs, SLOs, Error Budgets y alertas accionables sin fatiga** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **SLIs, SLOs, Error Budgets y alertas accionables sin fatiga** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La observabilidad correlaciona métricas (series temporales agregadas para SLIs/SLOs), logs estructurados (JSON con `trace_id`) y trazas distribuidas para localizar cuellos de botella en microservicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica que la métrica o traza aparezca etiquetada correctamente sin explosión de cardinalidad.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **SLIs, SLOs, Error Budgets y alertas accionables sin fatiga** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **SLIs, SLOs, Error Budgets y alertas accionables sin fatiga** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La observabilidad correlaciona métricas (series temporales agregadas para SLIs/SLOs), logs estructurados (JSON con `trace_id`) y trazas distribuidas para localizar cuellos de botella en microservicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica que la métrica o traza aparezca etiquetada correctamente sin explosión de cardinalidad.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **SLIs, SLOs, Error Budgets y alertas accionables sin fatiga** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **SLIs, SLOs, Error Budgets y alertas accionables sin fatiga** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La observabilidad correlaciona métricas (series temporales agregadas para SLIs/SLOs), logs estructurados (JSON con `trace_id`) y trazas distribuidas para localizar cuellos de botella en microservicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica que la métrica o traza aparezca etiquetada correctamente sin explosión de cardinalidad.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 5](/curso/observabilidad/5) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 7](/curso/observabilidad/7).
