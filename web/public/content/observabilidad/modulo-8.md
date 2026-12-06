# Módulo 8: Profiling continuo, respuesta a incidentes y cultura SRE

> **De dónde venimos:** En el [Módulo 7: BD, Colas y Frontend RUM](/curso/observabilidad/7) dejaste listo en `~/labs/observabilidad/aurora-obs`: *Guía operativa integral de señales en BD, brokers y frontend RUM*. Seguimos trabajando dentro de **la misma carpeta `~/labs/observabilidad/aurora-obs`** de **Plataforma Tienda Aurora Obs (aurora-obs)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Profiling continuo, respuesta a incidentes y cultura SRE**.

## Aprende construyendo

### Tema 1: Continuous Profiling y lectura de Flamegraphs en producción · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- leer el ancho de las barras (no el color ni la altura) en un flamegraph: El ancho representa el % real de CPU o memoria consumida
- comparar flamegraphs antes vs después de un despliegue (*diff flamegraph*): Detecta regresiones de rendimiento al instante
- perfilar siempre bajo carga realista antes de reescribir código a ciegas: Evita optimizaciones prematuras

> **Antes de empezar:** Una traza te dice qué servicio tardó 400 ms de CPU; un **Flamegraph** de Continuous Profiling te señala exactamente qué línea y función quemó el 75 % de ese tiempo.

> **Problema real:** La CPU de un microservicio sube al 90 % en producción pero los logs y trazas no muestran ninguna llamada lenta a BD ni red.

> **Modelo mental:** Un **Flamegraph** dibuja cada función como una barra horizontal cuyo **ancho** es proporcional al tiempo de CPU (o memoria asignada): busca las mesetas anchas arriba del gráfico y encontrarás el culpable en 5 segundos.

#### Cómo funciona

```mermaid
flowchart LR
  eBPF["Profiler continuo (<1% CPU: Pyroscope)"] --> FG["Flamegraph (ancho = % CPU/RAM)"] --> Fix["Optimización basada en evidencia"]
```

1. **Leer el ancho de las barras (no el color ni la altura) en un Flamegraph:** El ancho representa el % real de CPU o memoria consumida.
2. **Comparar Flamegraphs antes vs después de un despliegue (*diff flamegraph*):** Detecta regresiones de rendimiento al instante.
3. **Perfilar siempre bajo carga realista antes de reescribir código a ciegas:** Evita optimizaciones prematuras.

#### Glosario del tema
- **Flamegraph:** Visualización jerárquica de pilas de llamadas donde el ancho de cada bloque representa el porcentaje de CPU o memoria consumido.
- **Continuous Profiling:** Recolección constante de perfiles de CPU y memoria en producción con sobrecarga mínima (<1 %).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora Obs (aurora-obs)** · Carpeta única `~/labs/observabilidad/aurora-obs` · Archivo que creas o editas ahora: `docs/profiling-flamegraphs.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/observabilidad/aurora-obs`: `docs/` · Comando para probarlo: `test -f docs/profiling-flamegraphs.md && echo "Guia Flamegraphs lista"`.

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

> **Salida esperada:**
> ```text
> Guia Flamegraphs lista
> ```

> **Trampa común:** Interpretar el eje horizontal de un Flamegraph como una línea de tiempo cronológica: NO es tiempo, está ordenado alfabéticamente para agrupar llamadas iguales.

> **Si algo falla:**
> - **Herramienta open-source:** Grafana Pyroscope (compatible con Java, Go, Node, Python y eBPF).

> **Dudas frecuentes:**
> - *¿Puedo enlazar un Span lento a su perfil de CPU?* Sí: OpenTelemetry + Pyroscope soportan *Span Profiles*.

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

> **Antes de empezar:** Cuando producción cae, el caos y tener a 10 personas tocando comandos al mismo tiempo prolongan la caída.

> **Problema real:** Durante un incidente nadie actualiza a soporte ni coordina qué pruebas ya se intentaron.

> **Modelo mental:** Asigna 3 roles claros en incidentes mayores: **Incident Commander** (coordina y decide, NO teclea), **Operaciones/Responders** (diagnostican y mitigan) y **Comunicaciones** (actualiza la página de estado cada 15–30 min).

#### Cómo funciona

```mermaid
flowchart LR
  IC["Incident Commander (coordina)"] --> Ops["Responders (mitigan primero)"]
  IC --> Com["Comunicaciones (status page / soporte)"]
```

1. **Priorizar **mitigación** (rollback, apagar flag, escalar) antes que investigar la causa raíz en profundidad:** Reduce el impacto al usuario al mínimo.
2. **Mantener un canal dedicado por incidente para registrar línea temporal:** Base directa del postmortem.
3. **Mantener comunicación transparente y periódica con los afectados:** Protege la confianza de los clientes.

#### Glosario del tema
- **Incident Commander (IC):** Persona responsable de coordinar decisiones, roles y tiempos durante un incidente mayor sin quedar absorbida en la terminal.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora Obs (aurora-obs)** · Carpeta única `~/labs/observabilidad/aurora-obs` · Archivo que creas o editas ahora: `docs/gestion-incidentes.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/observabilidad/aurora-obs`: `docs/profiling-flamegraphs.md` · Comando para probarlo: `test -f docs/gestion-incidentes.md && echo "Protocolo incidentes listo"`.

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

> **Salida esperada:**
> ```text
> Protocolo incidentes listo
> ```

> **Trampa común:** Dejar al mismo ingeniero que está depurando la base de datos contestando mensajes de gerencia y soporte cada 2 minutos.

> **Si algo falla:**
> - **Nota:** Define niveles claros (`SEV1` = servicio caído crítico; `SEV2` = degradado parcial; `SEV3` = menor en horario laboral).

> **Dudas frecuentes:**
> - *¿Cuándo cerrar un incidente?* Solo cuando las métricas SLO vuelven estables y el cliente confirma recuperación.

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

> **Antes de empezar:** Un incidente sin postmortem es una factura pagada dos veces. El objetivo del postmortem NO es buscar culpables, sino blindar el sistema contra errores humanos inevitables.

> **Problema real:** Tras un fallo se reprende a un desarrollador, se escribe «tener más cuidado» y el mismo error vuelve a suceder con otra persona 3 meses después.

> **Modelo mental:** Un buen postmortem blameless documenta: resumen de impacto, línea temporal real, causa raíz, qué funcionó bien, qué falló en detección y **2–4 acciones técnicas concretas** con dueño y fecha.

#### Cómo funciona

```mermaid
flowchart LR
  Inc["Incidente resuelto"] --> PM["Postmortem Blameless (<48h)"] --> Act["Acciones técnicas en CI/Alertas/Arquitectura"]
```

1. **Escribir el postmortem dentro de las primeras 48 horas mientras la memoria está fresca:** Datos precisos.
2. **Evaluar los 3 tiempos: TTD (detección), TTM (mitigación) y TTR (resolución):** Identifica dónde invertir mejoras.
3. **Convertir cada hallazgo en un cambio real de sistema (alerta, test, límite, guardarraíl):** Nunca «tener más cuidado».

#### Glosario del tema
- **TTD / TTM:** Time To Detect (cuánto tardó la alerta en avisar) y Time To Mitigate (cuánto tardó en restaurarse el servicio).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora Obs (aurora-obs)** · Carpeta única `~/labs/observabilidad/aurora-obs` · Archivo que creas o editas ahora: `docs/postmortem-template.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/observabilidad/aurora-obs`: `docs/gestion-incidentes.md` · Comando para probarlo: `test -f docs/postmortem-template.md && echo "Plantilla postmortem lista"`.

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

> **Salida esperada:**
> ```text
> Plantilla postmortem lista
> ```

> **Trampa común:** Escribir un postmortem lleno de acciones sin prioridad ni dueño que jamás se completan.

> **Si algo falla:**
> - **Regla de oro:** Si un humano pudo cometer un error con un solo comando o clic, es un defecto de diseño del sistema que merece un guardarraíl técnico.

> **Dudas frecuentes:**
> - *¿Deben compartirse los postmortems abiertamente dentro de la empresa?* Sí: multiplica el aprendizaje en todos los equipos.

#### Ejercicio verificable 3
¿Por qué «el desarrollador debe tener más cuidado la próxima vez» NO es una acción válida en un postmortem blameless?

**Respuesta esperada:** Porque no cambia el sistema; las acciones efectivas añaden guardarraíles técnicos (tests, alertas, validaciones, permisos o automatización)

</details>

> **Hacia dónde vamos:** Ya tienes listo *Runbook de incidentes y plantilla de Postmortem blameless en aurora-obs* dentro de `~/labs/observabilidad/aurora-obs`. En el [Módulo 9: Proyecto final Observabilidad](/curso/observabilidad/9) continuaremos sobre estos mismos archivos para avanzar a **Proyecto final master Observabilidad: auditoría integral de aurora-obs**.
