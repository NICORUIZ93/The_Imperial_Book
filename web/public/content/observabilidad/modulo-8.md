# Módulo 8: Profiling continuo, respuesta a incidentes y cultura SRE

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Continuous Profiling y lectura de Flamegraphs en producción**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Profiling continuo, respuesta a incidentes y cultura SRE**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Monitorear dice si algo está caído; **observar** permite explicar *por qué* ocurre un comportamiento inédito combinando los tres pilares: **métricas** (agregados numéricos y percentiles p95/p99), **logs estructurados** (eventos discretos con contexto JSON) y **trazas distribuidas** (recorrido completo de una petición). En este módulo aplicas exactamente ese principio al trabajar con **Profiling continuo, respuesta a incidentes y cultura SRE**.

**Ficha conceptual (las 5 preguntas clave para Profiling continuo, respuesta a incidentes y cultura SRE):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Profiling continuo, respuesta a incidentes y cultura SRE** dentro de `observabilidad`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Profiling continuo, respuesta a incidentes y cultura SRE** en proyectos de observabilidad. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `observabilidad`. |
| **Por qué se aplica aquí** | Porque dominar **Profiling continuo, respuesta a incidentes y cultura SRE** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Profiling continuo, respuesta a incidentes y cultura SRE**. |


### Tema 1: Continuous Profiling y lectura de Flamegraphs en producción · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- leer el ancho de las barras (no el color ni la altura) en un flamegraph: El ancho representa el % real de CPU o memoria consumida
- comparar flamegraphs antes vs después de un despliegue (*diff flamegraph*): Detecta regresiones de rendimiento al instante
- perfilar siempre bajo carga realista antes de reescribir código a ciegas: Evita optimizaciones prematuras

**Problema real:** La CPU de un microservicio sube al 90 % en producción pero los logs y trazas no muestran ninguna llamada lenta a BD ni red.

**Modelo mental:** Un **Flamegraph** dibuja cada función como una barra horizontal cuyo **ancho** es proporcional al tiempo de CPU (o memoria asignada): busca las mesetas anchas arriba del gráfico y encontrarás el culpable en 5 segundos.

#### Cómo funciona

```mermaid
flowchart LR
  eBPF["Profiler continuo (<1% CPU: Pyroscope)"] --> FG["Flamegraph (ancho = % CPU/RAM)"] --> Fix["Optimización basada en evidencia"]
```

1. **Leer el ancho de las barras (no el color ni la altura) en un Flamegraph:** El ancho representa el % real de CPU o memoria consumida.
2. **Comparar Flamegraphs antes vs después de un despliegue (*diff flamegraph*):** Detecta regresiones de rendimiento al instante.
3. **Perfilar siempre bajo carga realista antes de reescribir código a ciegas:** Evita optimizaciones prematuras.

#### Conceptos clave
- **Flamegraph:** Visualización jerárquica de pilas de llamadas donde el ancho de cada bloque representa el porcentaje de CPU o memoria consumido.
- **Continuous Profiling:** Recolección constante de perfiles de CPU y memoria en producción con sobrecarga mínima (<1 %).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/observabilidad/aurora-obs` y crea o actualiza `docs/profiling-flamegraphs.md`:

```markdown
# Cómo leer un Flamegraph en 30 segundos
- **Eje vertical:** profundidad de la pila de llamadas (abajo: entrada; arriba: función hoja ejecutándose).
- **Eje horizontal (ANCHO):** proporción de CPU o memoria consumida.
- **Objetivo:** atacar primero las barras superiores más anchas (mesetas).
```

Ejecuta en tu terminal dentro de `~/labs/observabilidad/aurora-obs`:

```bash
test -f docs/profiling-flamegraphs.md && echo "Guia Flamegraphs lista"
```

El profiling continuo es considerado el «cuarto pilar» moderno de la observabilidad.

**Salida esperada:**
```text
Guia Flamegraphs lista
```

> **Trampa común:** Interpretar el eje horizontal de un Flamegraph como una línea de tiempo cronológica: NO es tiempo, está ordenado alfabéticamente para agrupar llamadas iguales.

**Si algo falla:**
- **Herramienta open-source:** Grafana Pyroscope (compatible con Java, Go, Node, Python y eBPF).

#### Ejercicio verificable 1
En un *Flamegraph* de CPU, ¿qué representa el **ancho** de una barra horizontal (y qué NO representa el eje horizontal)?

**Respuesta esperada:** El ancho representa el porcentaje de tiempo de CPU consumido por esa función, y el eje horizontal NO es una línea cronológica de tiempo

</details>

### Tema 2: Gestión ordenada de incidentes: roles, comunicación y mitigación primero · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- priorizar **mitigación** (rollback, apagar flag, escalar) antes que investigar la causa raíz en profundidad: Reduce el impacto al usuario al mínimo
- mantener un canal dedicado por incidente para registrar línea temporal: Base directa del postmortem
- mantener comunicación transparente y periódica con los afectados: Protege la confianza de los clientes

**Problema real:** Durante un incidente nadie actualiza a soporte ni coordina qué pruebas ya se intentaron.

**Modelo mental:** Asigna 3 roles claros en incidentes mayores: **Incident Commander** (coordina y decide, NO teclea), **Operaciones/Responders** (diagnostican y mitigan) y **Comunicaciones** (actualiza la página de estado cada 15–30 min).

#### Cómo funciona

```mermaid
flowchart LR
  IC["Incident Commander (coordina)"] --> Ops["Responders (mitigan primero)"]
  IC --> Com["Comunicaciones (status page / soporte)"]
```

1. **Priorizar **mitigación** (rollback, apagar flag, escalar) antes que investigar la causa raíz en profundidad:** Reduce el impacto al usuario al mínimo.
2. **Mantener un canal dedicado por incidente para registrar línea temporal:** Base directa del postmortem.
3. **Mantener comunicación transparente y periódica con los afectados:** Protege la confianza de los clientes.

#### Conceptos clave
- **Incident Commander (IC):** Persona responsable de coordinar decisiones, roles y tiempos durante un incidente mayor sin quedar absorbida en la terminal.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/observabilidad/aurora-obs` y crea o actualiza `docs/gestion-incidentes.md`:

```markdown
# Protocolo rápido de Incidentes (SEV1 / SEV2)
1. Declarar incidente y nombrar **Incident Commander**.
2. Capturar evidencia rápida (logs/trazas) y **mitigar primero** (rollback / feature flag).
3. Comunicar estado cada 20 min hasta confirmar recuperación estable en métricas SLO.
```

Ejecuta en tu terminal dentro de `~/labs/observabilidad/aurora-obs`:

```bash
test -f docs/gestion-incidentes.md && echo "Protocolo incidentes listo"
```

Tener un protocolo claro convierte situaciones de alta presión en respuestas serenas y rápidas.

**Salida esperada:**
```text
Protocolo incidentes listo
```

> **Trampa común:** Dejar al mismo ingeniero que está depurando la base de datos contestando mensajes de gerencia y soporte cada 2 minutos.

**Si algo falla:**
- **Nota:** Define niveles claros (`SEV1` = servicio caído crítico; `SEV2` = degradado parcial; `SEV3` = menor en horario laboral).

#### Ejercicio verificable 2
¿Por qué durante un incidente grave es fundamental separar el rol de Incident Commander/Comunicaciones del ingeniero que ejecuta la mitigación técnica?

**Respuesta esperada:** Para evitar interrupciones y distracciones al equipo técnico mientras alguien coordina decisiones, tiempos y actualizaciones claras

</details>

### Tema 3: Postmortems blameless y acciones preventivas verificables · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir el postmortem dentro de las primeras 48 horas mientras la memoria está fresca: Datos precisos
- evaluar los 3 tiempos: ttd (detección), ttm (mitigación) y ttr (resolución): Identifica dónde invertir mejoras
- convertir cada hallazgo en un cambio real de sistema (alerta, test, límite, guardarraíl): Nunca «tener más cuidado»

**Problema real:** Tras un fallo se reprende a un desarrollador, se escribe «tener más cuidado» y el mismo error vuelve a suceder con otra persona 3 meses después.

**Modelo mental:** Un buen postmortem blameless documenta: resumen de impacto, línea temporal real, causa raíz, qué funcionó bien, qué falló en detección y **2–4 acciones técnicas concretas** con dueño y fecha.

#### Cómo funciona

```mermaid
flowchart LR
  Inc["Incidente resuelto"] --> PM["Postmortem Blameless (<48h)"] --> Act["Acciones técnicas en CI/Alertas/Arquitectura"]
```

1. **Escribir el postmortem dentro de las primeras 48 horas mientras la memoria está fresca:** Datos precisos.
2. **Evaluar los 3 tiempos: TTD (detección), TTM (mitigación) y TTR (resolución):** Identifica dónde invertir mejoras.
3. **Convertir cada hallazgo en un cambio real de sistema (alerta, test, límite, guardarraíl):** Nunca «tener más cuidado».

#### Conceptos clave
- **TTD / TTM:** Time To Detect (cuánto tardó la alerta en avisar) y Time To Mitigate (cuánto tardó en restaurarse el servicio).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/observabilidad/aurora-obs` y crea o actualiza `docs/postmortem-template.md`:

```markdown
# Plantilla Postmortem Blameless — Tienda Aurora
- **Impacto:** duración, % usuarios afectados, Error Budget consumido.
- **Línea temporal (UTC):** detección -> mitigación -> cierre.
- **Causa raíz y factores contribuyentes:** qué permitió el fallo.
- **Qué fue bien / Qué mejorar (TTD, TTM):**
- **Acciones técnicas con dueño y fecha:** (ej. añadir prueba en CI + alerta de saturación).
```

Ejecuta en tu terminal dentro de `~/labs/observabilidad/aurora-obs`:

```bash
test -f docs/postmortem-template.md && echo "Plantilla postmortem lista"
```

Esta plantilla de 5 secciones es exactamente la usada por equipos SRE de clase mundial.

**Salida esperada:**
```text
Plantilla postmortem lista
```

**Trampa común:** Escribir un postmortem lleno de acciones sin prioridad ni dueño que jamás se completan.

**Si algo falla:**
- **Regla de oro:** Si un humano pudo cometer un error con un solo comando o clic, es un defecto de diseño del sistema que merece un guardarraíl técnico.

#### Ejercicio verificable 3
¿Por qué «el desarrollador debe tener más cuidado la próxima vez» NO es una acción válida en un postmortem blameless?

**Respuesta esperada:** Porque no cambia el sistema; las acciones efectivas añaden guardarraíles técnicos (tests, alertas, validaciones, permisos o automatización)

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Continuous Profiling y lectura de Flamegraphs en producción**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Profiling continuo, respuesta a incidentes y cultura SRE** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Se configuran alertas por cada pico momentáneo de CPU al 80% en lugar de alertar sobre síntomas de usuario (tasa de error 5xx y latencia SLO).

#### Procedimiento recomendado antes de programar (Profiling continuo, respuesta a incidentes y cultura SRE)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Profiling continuo, respuesta a incidentes y cultura SRE** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Profiling continuo, respuesta a incidentes y cultura SRE** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La observabilidad correlaciona métricas (series temporales agregadas para SLIs/SLOs), logs estructurados (JSON con `trace_id`) y trazas distribuidas para localizar cuellos de botella en microservicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica que la métrica o traza aparezca etiquetada correctamente sin explosión de cardinalidad.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Profiling continuo, respuesta a incidentes y cultura SRE** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Profiling continuo, respuesta a incidentes y cultura SRE** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La observabilidad correlaciona métricas (series temporales agregadas para SLIs/SLOs), logs estructurados (JSON con `trace_id`) y trazas distribuidas para localizar cuellos de botella en microservicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica que la métrica o traza aparezca etiquetada correctamente sin explosión de cardinalidad.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Profiling continuo, respuesta a incidentes y cultura SRE** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Profiling continuo, respuesta a incidentes y cultura SRE** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La observabilidad correlaciona métricas (series temporales agregadas para SLIs/SLOs), logs estructurados (JSON con `trace_id`) y trazas distribuidas para localizar cuellos de botella en microservicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica que la métrica o traza aparezca etiquetada correctamente sin explosión de cardinalidad.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 7](/curso/observabilidad/7) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 9](/curso/observabilidad/9).
