# Módulo 7: Observabilidad de bases de datos, colas y experiencia real del usuario (RUM)

> **De dónde venimos:** En el [Módulo 6: SLOs y Alertas](/curso/observabilidad/6) dejaste listo en `~/labs/observabilidad/aurora-obs`: *Definición formal de SLO y reglas de alerta prom/alertas-slo.yaml en aurora-obs*. Seguimos trabajando dentro de **la misma carpeta `~/labs/observabilidad/aurora-obs`** de **Plataforma Tienda Aurora Obs (aurora-obs)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Observabilidad de bases de datos, colas y experiencia real del usuario (RUM)**.

## Aprende construyendo

### Tema 1: Observar bases de datos SQL: consultas lentas, conexiones y bloqueos · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- vigilar tiempo total acumulado (`total_exec_time`), no solo la consulta individual más lenta: Una consulta de 20 ms corrida 10 000 veces/s pesa más que una de 2 s corrida una vez al día
- medir tiempo de espera para obtener conexión del pool (`hikaricp_connections_acquire_seconds`): Detecta saturación de pool antes del colapso
- alertar sobre transacciones abiertas *idle in transaction* > 5 min: Bloquean `autovacuum` y retienen locks

> **Antes de empezar:** El 70 % de los problemas de latencia de una API nacen en la base de datos: un índice faltante, un pool agotado o un bloqueo (*lock*).

> **Problema real:** La API muestra p99 de 3 segundos pero nadie mira qué consulta SQL exacta está causando el atasco.

> **Modelo mental:** En PostgreSQL activas **`pg_stat_statements`** (muestra el top 10 de consultas que más tiempo total consumen), mides `active/waiting` del pool, bloqueos y bloat/autovacuum.

#### Cómo funciona

```mermaid
flowchart LR
  PG["PostgreSQL (pg_stat_statements + postgres_exporter)"] --> Met["Top queries lentas + Pool % + Locks"]
```

1. **Vigilar tiempo total acumulado (`total_exec_time`), no solo la consulta individual más lenta:** Una consulta de 20 ms corrida 10 000 veces/s pesa más que una de 2 s corrida una vez al día.
2. **Medir tiempo de espera para obtener conexión del pool (`hikaricp_connections_acquire_seconds`):** Detecta saturación de pool antes del colapso.
3. **Alertar sobre transacciones abiertas *idle in transaction* > 5 min:** Bloquean `autovacuum` y retienen locks.

#### Glosario del tema
- **`pg_stat_statements`:** Extensión oficial de PostgreSQL que registra estadísticas acumuladas de ejecución para todas las consultas SQL normalizadas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora Obs (aurora-obs)** · Carpeta única `~/labs/observabilidad/aurora-obs` · Archivo que creas o editas ahora: `docs/observabilidad-bd.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/observabilidad/aurora-obs`: `docs/` · Comando para probarlo: `test -f docs/observabilidad-bd.md && echo "Guia observabilidad BD lista"`.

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

> **Salida esperada:**
> ```text
> Guia observabilidad BD lista
> ```

> **Trampa común:** Activar `log_statement = all` en producción de alto tráfico: llena el disco en minutos y frena la BD (usa `log_min_duration_statement = 250ms`).

> **Si algo falla:**
> - **Truco:** Incluir `/* traceparent=... */` (SQLCommenter) en las queries conecta consultas lentas directo con la traza OTel.

> **Dudas frecuentes:**
> - *¿Qué exporter usar en Prometheus?* `postgres_exporter`.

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

> **Antes de empezar:** En arquitecturas asíncronas, una API puede responder `202 Accepted` en 10 ms mientras los pedidos se acumulan sin procesarse en Kafka o RabbitMQ.

> **Problema real:** Un consumidor se congela y se acumulan 40 000 pagos sin cobrar durante 3 horas sin ninguna alerta HTTP.

> **Modelo mental:** Las dos métricas reyes de mensajería son el **Consumer Lag** (cuántos mensajes atrasados faltan por leer y si el retraso crece) y la **tasa de entrada a la Dead Letter Queue (DLQ)**.

#### Cómo funciona

```mermaid
flowchart LR
  Q["Kafka / RabbitMQ"] --> Lag["Consumer Lag (¿crece la fila?)"]
  Q --> DLQ["Mensajes en DLQ (>0 -> investigar)"]
```

1. **Alertar sobre *tendencia sostenida* de crecimiento del Consumer Lag (no sobre un pico momentáneo):** Indica que los consumidores no dan abasto o están detenidos.
2. **Alertar de inmediato cuando entran mensajes en la DLQ:** Señal clara de bugs de deserialización o dependencias caídas.
3. **Medir edad del mensaje más antiguo en cola:** Muestra el retraso real que percibe el cliente.

#### Glosario del tema
- **Consumer Lag:** Diferencia entre el último mensaje publicado en una partición/cola y el último mensaje confirmado por el grupo de consumidores.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora Obs (aurora-obs)** · Carpeta única `~/labs/observabilidad/aurora-obs` · Archivo que creas o editas ahora: `docs/observabilidad-colas.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/observabilidad/aurora-obs`: `docs/observabilidad-bd.md` · Comando para probarlo: `test -f docs/observabilidad-colas.md && echo "Guia observabilidad colas lista"`.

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

> **Salida esperada:**
> ```text
> Guia observabilidad colas lista
> ```

> **Trampa común:** Alertar solo cuando el servidor del broker cae sin medir si los consumidores siguen avanzando el offset.

> **Si algo falla:**
> - **Nota:** Usa `kafka_exporter` o métricas nativas de RabbitMQ Prometheus plugin.

> **Dudas frecuentes:**
> - *¿Qué es la edad del mensaje más antiguo?* Muchas veces más útil que el conteo bruto de mensajes, porque refleja directamente el retraso real en minutos.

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

> **Antes de empezar:** Tus servidores en Virginia pueden estar 100 % en verde mientras usuarios en Colombia no pueden cargar tu web porque falló el CDN o un script JavaScript.

> **Problema real:** El backend marca 99,99 % de éxito, pero un error de JavaScript en Safari impide pulsar el botón «Pagar».

> **Modelo mental:** **Monitoreo sintético** ejecuta un robot cada minuto desde varias regiones probando flujos clave aunque nadie visite la web; **RUM** (Sentry / Grafana Faro) mide Core Web Vitals (`LCP`, `INP`, `CLS`) y crashes reales en los navegadores y teléfonos de tus usuarios.

#### Cómo funciona

```mermaid
flowchart LR
  Syn["Sintético (robot cada 1 min global)"] --> Full["Visibilidad desde el ojo del cliente"]
  RUM["RUM (navegadores y apps reales: LCP/INP/errores)"] --> Full
```

1. **Medir Core Web Vitals reales (`LCP < 2.5s`, `INP < 200ms`, `CLS < 0.1`):** Impactan directamente conversión y SEO.
2. **Correlacionar peticiones `fetch` del frontend enviando `traceparent` hacia el backend:** Traza completa del clic al SQL.
3. **Usar chequeos sintéticos para disponibilidad externa, DNS y expiración TLS:** Detecta fallos de CDN/DNS invisibles desde adentro.

#### Glosario del tema
- **RUM (Real User Monitoring):** Recolección pasiva de rendimiento real y errores directamente desde los navegadores o apps móviles de los usuarios.
- **Monitoreo sintético:** Pruebas activas periódicas automatizadas desde ubicaciones externas que simulan recorridos críticos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora Obs (aurora-obs)** · Carpeta única `~/labs/observabilidad/aurora-obs` · Archivo que creas o editas ahora: `docs/rum-y-sintetico.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/observabilidad/aurora-obs`: `docs/observabilidad-colas.md` · Comando para probarlo: `test -f docs/rum-y-sintetico.md && echo "Guia RUM y sinteticos lista"`.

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

> **Salida esperada:**
> ```text
> Guia RUM y sinteticos lista
> ```

> **Trampa común:** Cargar un SDK RUM pesado que bloquea el renderizado inicial o captura texto escrito en inputs de contraseñas/tarjetas.

> **Si algo falla:**
> - **Privacidad en RUM:** Desactiva grabación de campos sensibles y enmascara inputs por defecto.

> **Dudas frecuentes:**
> - *¿Qué herramienta open-source de Grafana hace RUM?* **Grafana Faro**, integrado con Loki y Tempo.

#### Ejercicio verificable 3
¿Qué problema detecta el monitoreo sintético y RUM que las métricas internas del backend nunca ven?

**Respuesta esperada:** Fallos de DNS, CDN, certificados externos, errores de JavaScript/móvil en clientes reales y lentitud de renderizado (Core Web Vitals)

</details>

> **Hacia dónde vamos:** Ya tienes listo *Guía operativa integral de señales en BD, brokers y frontend RUM* dentro de `~/labs/observabilidad/aurora-obs`. En el [Módulo 8: Profiling e Incidentes](/curso/observabilidad/8) continuaremos sobre estos mismos archivos para avanzar a **Profiling continuo, respuesta a incidentes y cultura SRE**.
