# Módulo 7: Observabilidad de bases de datos, colas y experiencia real del usuario (RUM)

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Observabilidad de bases de datos, colas y experiencia real del usuario (RUM)**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Observar bases de datos SQL: consultas lentas, conexiones y bloqueos**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Observabilidad de bases de datos, colas y experiencia real del usuario (RUM)**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Monitorear dice si algo está caído; **observar** permite explicar *por qué* ocurre un comportamiento inédito combinando los tres pilares: **métricas** (agregados numéricos y percentiles p95/p99), **logs estructurados** (eventos discretos con contexto JSON) y **trazas distribuidas** (recorrido completo de una petición). En este módulo aplicas exactamente ese principio al trabajar con **Observabilidad de bases de datos, colas y experiencia real del usuario (RUM)**.

**Ficha conceptual (las 5 preguntas clave para Observabilidad de bases de datos, colas y experiencia real del usuario (RUM)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Observabilidad de bases de datos, colas y experiencia real del usuario (RUM)** dentro de `observabilidad`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Observabilidad de bases de datos, colas y experiencia real del usuario (RUM)** en proyectos de observabilidad. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `observabilidad`. |
| **Por qué se aplica aquí** | Porque dominar **Observabilidad de bases de datos, colas y experiencia real del usuario (RUM)** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Observabilidad de bases de datos, colas y experiencia real del usuario (RUM)**. |


### Tema 1: Observar bases de datos SQL: consultas lentas, conexiones y bloqueos · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- vigilar tiempo total acumulado (`total_exec_time`), no solo la consulta individual más lenta: Una consulta de 20 ms corrida 10 000 veces/s pesa más que una de 2 s corrida una vez al día
- medir tiempo de espera para obtener conexión del pool (`hikaricp_connections_acquire_seconds`): Detecta saturación de pool antes del colapso
- alertar sobre transacciones abiertas *idle in transaction* > 5 min: Bloquean `autovacuum` y retienen locks

**Problema real:** La API muestra p99 de 3 segundos pero nadie mira qué consulta SQL exacta está causando el atasco.

**Modelo mental:** En PostgreSQL activas **`pg_stat_statements`** (muestra el top 10 de consultas que más tiempo total consumen), mides `active/waiting` del pool, bloqueos y bloat/autovacuum.

#### Cómo funciona

```mermaid
flowchart LR
  PG["PostgreSQL (pg_stat_statements + postgres_exporter)"] --> Met["Top queries lentas + Pool % + Locks"]
```

1. **Vigilar tiempo total acumulado (`total_exec_time`), no solo la consulta individual más lenta:** Una consulta de 20 ms corrida 10 000 veces/s pesa más que una de 2 s corrida una vez al día.
2. **Medir tiempo de espera para obtener conexión del pool (`hikaricp_connections_acquire_seconds`):** Detecta saturación de pool antes del colapso.
3. **Alertar sobre transacciones abiertas *idle in transaction* > 5 min:** Bloquean `autovacuum` y retienen locks.

#### Conceptos clave
- **`pg_stat_statements`:** Extensión oficial de PostgreSQL que registra estadísticas acumuladas de ejecución para todas las consultas SQL normalizadas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/observabilidad/aurora-obs` y crea o actualiza `docs/observabilidad-bd.md`:

```markdown
# 4 señales críticas en Bases de Datos SQL
1. Top consultas por tiempo total (`pg_stat_statements`).
2. Saturación del pool de conexiones (espera > 50 ms).
3. Bloqueos activos y sesiones `idle in transaction`.
4. Uso de disco, IOPS y retraso de replicación (replication lag).
```

Ejecuta en tu terminal dentro de `~/labs/observabilidad/aurora-obs`:

```bash
test -f docs/observabilidad-bd.md && echo "Guia observabilidad BD lista"
```

Estas 4 señales atrapan los cuellos de botella de datos antes de que tumben la API.

**Salida esperada:**
```text
Guia observabilidad BD lista
```

> **Trampa común:** Activar `log_statement = all` en producción de alto tráfico: llena el disco en minutos y frena la BD (usa `log_min_duration_statement = 250ms`).

**Si algo falla:**
- **Truco:** Incluir `/* traceparent=... */` (SQLCommenter) en las queries conecta consultas lentas directo con la traza OTel.

#### Ejercicio verificable 1
¿Por qué en `pg_stat_statements` suele ser más importante ordenar por tiempo total acumulado (`total_exec_time`) que solo por duración máxima individual?

**Respuesta esperada:** Porque una consulta moderadamente lenta ejecutada miles de veces por segundo consume mucha más CPU e I/O que un reporte puntual

</details>

### Tema 2: Observar colas y mensajería: Consumer Lag y crecimiento de DLQ · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- alertar sobre *tendencia sostenida* de crecimiento del consumer lag (no sobre un pico momentáneo): Indica que los consumidores no dan abasto o están detenidos
- alertar de inmediato cuando entran mensajes en la dlq: Señal clara de bugs de deserialización o dependencias caídas
- medir edad del mensaje más antiguo en cola: Muestra el retraso real que percibe el cliente

**Problema real:** Un consumidor se congela y se acumulan 40 000 pagos sin cobrar durante 3 horas sin ninguna alerta HTTP.

**Modelo mental:** Las dos métricas reyes de mensajería son el **Consumer Lag** (cuántos mensajes atrasados faltan por leer y si el retraso crece) y la **tasa de entrada a la Dead Letter Queue (DLQ)**.

#### Cómo funciona

```mermaid
flowchart LR
  Q["Kafka / RabbitMQ"] --> Lag["Consumer Lag (¿crece la fila?)"]
  Q --> DLQ["Mensajes en DLQ (>0 -> investigar)"]
```

1. **Alertar sobre *tendencia sostenida* de crecimiento del Consumer Lag (no sobre un pico momentáneo):** Indica que los consumidores no dan abasto o están detenidos.
2. **Alertar de inmediato cuando entran mensajes en la DLQ:** Señal clara de bugs de deserialización o dependencias caídas.
3. **Medir edad del mensaje más antiguo en cola:** Muestra el retraso real que percibe el cliente.

#### Conceptos clave
- **Consumer Lag:** Diferencia entre el último mensaje publicado en una partición/cola y el último mensaje confirmado por el grupo de consumidores.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/observabilidad/aurora-obs` y crea o actualiza `docs/observabilidad-colas.md`:

```markdown
# Señales obligatorias en Mensajería
1. **Consumer Lag sostenido** y edad del mensaje más viejo.
2. **Tasa de mensajes enviados a DLQ** (alerta temprana de *poison pills*).
3. **Tasa de reintentos** por consumidor.
```

Ejecuta en tu terminal dentro de `~/labs/observabilidad/aurora-obs`:

```bash
test -f docs/observabilidad-colas.md && echo "Guia observabilidad colas lista"
```

Vigilar Lag + DLQ cierra el punto ciego más común en microservicios dirigidos por eventos.

**Salida esperada:**
```text
Guia observabilidad colas lista
```

> **Trampa común:** Alertar solo cuando el servidor del broker cae sin medir si los consumidores siguen avanzando el offset.

**Si algo falla:**
- **Nota:** Usa `kafka_exporter` o métricas nativas de RabbitMQ Prometheus plugin.

#### Ejercicio verificable 2
¿Qué dos métricas son esenciales para detectar problemas en sistemas basados en colas como Kafka o RabbitMQ aunque las APIs HTTP respondan 200?

**Respuesta esperada:** El crecimiento sostenido del Consumer Lag (o edad del mensaje más antiguo) y la entrada de mensajes en la Dead Letter Queue (DLQ)

</details>

### Tema 3: Monitoreo Sintético y Real User Monitoring (RUM / Core Web Vitals) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- medir core web vitals reales (`lcp < 2.5s`, `inp < 200ms`, `cls < 0.1`): Impactan directamente conversión y SEO
- correlacionar peticiones `fetch` del frontend enviando `traceparent` hacia el backend: Traza completa del clic al SQL
- usar chequeos sintéticos para disponibilidad externa, dns y expiración tls: Detecta fallos de CDN/DNS invisibles desde adentro

**Problema real:** El backend marca 99,99 % de éxito, pero un error de JavaScript en Safari impide pulsar el botón «Pagar».

**Modelo mental:** **Monitoreo sintético** ejecuta un robot cada minuto desde varias regiones probando flujos clave aunque nadie visite la web; **RUM** (Sentry / Grafana Faro) mide Core Web Vitals (`LCP`, `INP`, `CLS`) y crashes reales en los navegadores y teléfonos de tus usuarios.

#### Cómo funciona

```mermaid
flowchart LR
  Syn["Sintético (robot cada 1 min global)"] --> Full["Visibilidad desde el ojo del cliente"]
  RUM["RUM (navegadores y apps reales: LCP/INP/errores)"] --> Full
```

1. **Medir Core Web Vitals reales (`LCP < 2.5s`, `INP < 200ms`, `CLS < 0.1`):** Impactan directamente conversión y SEO.
2. **Correlacionar peticiones `fetch` del frontend enviando `traceparent` hacia el backend:** Traza completa del clic al SQL.
3. **Usar chequeos sintéticos para disponibilidad externa, DNS y expiración TLS:** Detecta fallos de CDN/DNS invisibles desde adentro.

#### Conceptos clave
- **RUM (Real User Monitoring):** Recolección pasiva de rendimiento real y errores directamente desde los navegadores o apps móviles de los usuarios.
- **Monitoreo sintético:** Pruebas activas periódicas automatizadas desde ubicaciones externas que simulan recorridos críticos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/observabilidad/aurora-obs` y crea o actualiza `docs/rum-y-sintetico.md`:

```markdown
# Observabilidad de extremo a extremo (Frontend + Sintéticos)
- **Sintéticos:** comprobar disponibilidad HTTPS, DNS, TLS y flujo de lectura cada 1–5 min.
- **RUM:** capturar errores JS/móvil + Core Web Vitals (`LCP`, `INP`, `CLS`) con muestreo responsable.
```

Ejecuta en tu terminal dentro de `~/labs/observabilidad/aurora-obs`:

```bash
test -f docs/rum-y-sintetico.md && echo "Guia RUM y sinteticos lista"
```

Cierra la brecha entre «el servidor está verde» y «el cliente realmente puede comprar».

**Salida esperada:**
```text
Guia RUM y sinteticos lista
```

**Trampa común:** Cargar un SDK RUM pesado que bloquea el renderizado inicial o captura texto escrito en inputs de contraseñas/tarjetas.

**Si algo falla:**
- **Privacidad en RUM:** Desactiva grabación de campos sensibles y enmascara inputs por defecto.

#### Ejercicio verificable 3
¿Qué problema detecta el monitoreo sintético y RUM que las métricas internas del backend nunca ven?

**Respuesta esperada:** Fallos de DNS, CDN, certificados externos, errores de JavaScript/móvil en clientes reales y lentitud de renderizado (Core Web Vitals)

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Observar bases de datos SQL: consultas lentas, conexiones y bloqueos**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Observabilidad de bases de datos, colas y experiencia real del usuario (RUM)** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Los logs no incluyen nivel (`ERROR`/`WARN`), timestamp estructurado ni `trace_id`, obligando a buscar errores a mano entre miles de líneas.

#### Procedimiento recomendado antes de programar (Observabilidad de bases de datos, colas y experiencia real del usuario (RUM))

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Observabilidad de bases de datos, colas y experiencia real del usuario (RUM)** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Observabilidad de bases de datos, colas y experiencia real del usuario (RUM)** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La observabilidad correlaciona métricas (series temporales agregadas para SLIs/SLOs), logs estructurados (JSON con `trace_id`) y trazas distribuidas para localizar cuellos de botella en microservicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica que la métrica o traza aparezca etiquetada correctamente sin explosión de cardinalidad.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Observabilidad de bases de datos, colas y experiencia real del usuario (RUM)** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Observabilidad de bases de datos, colas y experiencia real del usuario (RUM)** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La observabilidad correlaciona métricas (series temporales agregadas para SLIs/SLOs), logs estructurados (JSON con `trace_id`) y trazas distribuidas para localizar cuellos de botella en microservicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica que la métrica o traza aparezca etiquetada correctamente sin explosión de cardinalidad.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Observabilidad de bases de datos, colas y experiencia real del usuario (RUM)** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Observabilidad de bases de datos, colas y experiencia real del usuario (RUM)** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La observabilidad correlaciona métricas (series temporales agregadas para SLIs/SLOs), logs estructurados (JSON con `trace_id`) y trazas distribuidas para localizar cuellos de botella en microservicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica que la métrica o traza aparezca etiquetada correctamente sin explosión de cardinalidad.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 6](/curso/observabilidad/6) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 8](/curso/observabilidad/8).
