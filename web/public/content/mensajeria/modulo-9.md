# Módulo 9: Observabilidad, trazas distribuidas y rendimiento en mensajería

> **De dónde venimos:** En el [Módulo 8: Sagas, EDA y CQRS](/curso/mensajeria/8) dejaste listo en `~/labs/mensajeria/aurora-msg`: *Simulador ejecutable de Saga con transacción compensatoria en src/14_saga_compensacion.mjs*. Seguimos trabajando dentro de **la misma carpeta `~/labs/mensajeria/aurora-msg`** de **Tienda Aurora Mensajería (aurora-msg)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Observabilidad, trazas distribuidas y rendimiento en mensajería**.

## Aprende construyendo

### Tema 1: Propagar Trace Context (traceparent) a través de colas y tópicos · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- inyectar siempre `traceparent` y `correlationid` en las cabeceras del mensaje: Trazabilidad completa de punta a punta
- usar **span links** cuando un consumidor procesa un lote de 50 mensajes de distintos usuarios a la vez: Estándar oficial de OpenTelemetry Messaging
- probar la propagación de contexto en `src/16_traza_async.mjs`: Verificación ejecutable directa

> **Antes de empezar:** En HTTP una petición va directo de A a B; en mensajería un mensaje puede esperar 3 segundos en Kafka antes de que el Worker lo lea. Sin propagar cabeceras, tu traza distribuida se corta en pedazos.

> **Problema real:** Un error en el consumidor de Facturación aparece aislado en los logs sin saber qué petición HTTP del usuario lo disparó.

> **Modelo mental:** El productor inyecta la cabecera W3C **`traceparent`** dentro de los headers del mensaje; al consumir, OpenTelemetry extrae ese contexto y crea un Span hijo conectado (o *Span Link* en lotes), uniendo toda la historia en un solo gráfico.

#### Cómo funciona

```mermaid
flowchart LR
  API["Span HTTP (trace=abc)"] -->|"header traceparent=abc"| Q["Cola / Tópico"] --> W["Span Consumer (trace=abc, parent=API)"]
```

1. **Inyectar siempre `traceparent` y `correlationId` en las cabeceras del mensaje:** Trazabilidad completa de punta a punta.
2. **Usar **Span Links** cuando un consumidor procesa un lote de 50 mensajes de distintos usuarios a la vez:** Estándar oficial de OpenTelemetry Messaging.
3. **Probar la propagación de contexto en `src/16_traza_async.mjs`:** Verificación ejecutable directa.

#### Glosario del tema
- **Span Link:** Vínculo en OpenTelemetry que conecta un span consumidor en lote con múltiples spans productores originales sin romper la jerarquía de trazas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Mensajería (aurora-msg)** · Carpeta única `~/labs/mensajeria/aurora-msg` · Archivo que creas o editas ahora: `src/16_traza_async.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/mensajeria/aurora-msg`: `src/02_sobre_mensaje.mjs` · Comando para probarlo: `node src/16_traza_async.mjs`.

Asegúrate de estar dentro de `~/labs/mensajeria/aurora-msg` y crea o actualiza `src/16_traza_async.mjs`:

```js
function producirConTraza(traceId, payload) {
  return { headers: { traceparent: `00-${traceId}-1111111111111111-01` }, payload };
}
function consumirConTraza(msg) {
  const [, traceId] = msg.headers.traceparent.split('-');
  console.log(`[Consumer] Procesando ${msg.payload.id} vinculado a traceId=${traceId}`);
}
consumirConTraza(producirConTraza('4bf92f3577b34da6a3ce929d0e0e4736', { id: 'PED-88' }));
```

Ejecuta en tu terminal dentro de `~/labs/mensajeria/aurora-msg`:

```bash
node src/16_traza_async.mjs
```

El consumidor hereda automáticamente el `traceId` exacto de la solicitud web que originó el evento.

> **Salida esperada:**
> ```text
> [Consumer] Procesando PED-88 vinculado a traceId=4bf92f3577b34da6a3ce929d0e0e4736
> ```

> **Trampa común:** Loguear solo el `messageId` pero olvidar propagar el `traceparent`/`correlationId` entre productor y consumidor.

> **Si algo falla:**
> - **Métrica oro de trazas async:** Mide el *queue wait time* (`consumidoEn - producidoEn`) para distinguir si el problema es lentitud del worker o espera en la cola.

> **Dudas frecuentes:**
> - *¿OpenTelemetry instrumenta KafkaJS, amqplib y Spring Kafka automáticamente?* Sí, sus librerías de auto-instrumentación inyectan y extraen `traceparent` solas.

#### Ejercicio verificable 1
¿Por qué debes propagar `traceparent` (y `correlationId`) en los headers de los mensajes al pasar por RabbitMQ o Kafka?

**Respuesta esperada:** Para mantener conectada la traza distribuida entre la petición HTTP original del productor y el procesamiento asíncrono posterior en los consumidores

</details>

### Tema 2: Métricas vitales de brokers: Consumer Lag, Edad del mensaje y Autoescalado (KEDA) · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- alertar sobre **lag sostenido / edad del mensaje**, no solo sobre un pico instantáneo de 5 segundos: Evita falsas alarmas durante ráfagas normales
- escalar consumidores en kubernetes usando **keda** basado en profundidad de cola o lag: Reacciona al trabajo real pendiente
- recordar en kafka no escalar más pods que el número de particiones del tópico: Pods extra quedarían inactivos

> **Antes de empezar:** El uso de CPU de tu consumidor puede estar en 15 % mientras tienes 500 000 mensajes atrasados esperando por culpa de una consulta SQL lenta.

> **Problema real:** El HPA de Kubernetes escala por CPU y nunca añade workers aunque la cola lleve 40 minutos de retraso.

> **Modelo mental:** Las 4 métricas maestras de mensajería son: **1) Consumer Lag / Queue Depth**, **2) Edad del mensaje más viejo** (la más fiel al usuario), **3) Tasa de entrada vs salida (in/out rate)** y **4) Entradas a DLQ**. Con **KEDA** en Kubernetes escalas pods directamente por lag de Kafka/RabbitMQ/SQS.

#### Cómo funciona

```mermaid
flowchart LR
  Lag["Consumer Lag / Edad > SLA"] --> KEDA["KEDA Autoscaler"] --> Pods["Escala réplicas de consumidores (hasta N particiones)"]
```

1. **Alertar sobre **lag sostenido / edad del mensaje**, no solo sobre un pico instantáneo de 5 segundos:** Evita falsas alarmas durante ráfagas normales.
2. **Escalar consumidores en Kubernetes usando **KEDA** basado en profundidad de cola o lag:** Reacciona al trabajo real pendiente.
3. **Recordar en Kafka no escalar más pods que el número de particiones del tópico:** Pods extra quedarían inactivos.

#### Glosario del tema
- **KEDA (Kubernetes Event-driven Autoscaling):** Componente CNCF que permite autoescalar Deployments de Kubernetes (incluso desde 0) según métricas externas como el lag de Kafka, colas de RabbitMQ o SQS.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Mensajería (aurora-msg)** · Carpeta única `~/labs/mensajeria/aurora-msg` · Archivo que creas o editas ahora: `docs/metricas-y-keda.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/mensajeria/aurora-msg`: `docs/` · Comando para probarlo: `test -f docs/metricas-y-keda.md && echo "Guia metricas y KEDA lista"`.

Asegúrate de estar dentro de `~/labs/mensajeria/aurora-msg` y crea o actualiza `docs/metricas-y-keda.md`:

```markdown
# Dashboard mínimo de Mensajería
1. `consumer_lag` y edad del mensaje más antiguo.
2. Tasa de publicación vs tasa de consumo (detecta saturación).
3. Tasa de errores / entradas a DLQ (>0 alerta).
4. Autoescalado dirigido por cola con KEDA.
```

Ejecuta en tu terminal dentro de `~/labs/mensajeria/aurora-msg`:

```bash
test -f docs/metricas-y-keda.md && echo "Guia metricas y KEDA lista"
```

Ahora puedes diagnosticar y escalar sistemas asíncronos por métricas reales de negocio.

> **Salida esperada:**
> ```text
> Guia metricas y KEDA lista
> ```

> **Trampa común:** Configurar KEDA para escalar un consumidor Kafka a `maxReplicaCount: 20` cuando el tópico solo tiene 4 particiones: desperdicia 16 pods ociosos.

> **Si algo falla:**
> - **Nota:** Si las 4 particiones ya están al 100 % y cada mensaje tarda en I/O (HTTP/BD), puedes aumentar concurrencia interna por pod respetando el orden por clave o aumentar particiones planificadamente.

> **Dudas frecuentes:**
> - *¿Qué indica si `publish_rate > consume_rate` de forma constante?* El sistema está entrando en saturación; necesitas optimizar el consumidor o escalar paralelismo.

#### Ejercicio verificable 2
¿Por qué escalar consumidores usando CPU (HPA clásico) suele fallar en aplicaciones I/O-bound que leen de una cola, y qué herramienta CNCF lo resuelve?

**Respuesta esperada:** Porque los workers pueden estar esperando red o BD con CPU baja mientras el lag se dispara; KEDA resuelve esto escalando directamente según el lag o tamaño de la cola

</details>

### Tema 3: Rendimiento en alto caudal: Batching, Compresión (LZ4/Zstd) y seguridad TLS/ACL · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- activar compresión `lz4` o `zstd` en productores kafka de alto volumen: Ahorra ancho de banda, disco y mejora latencia efectiva
- configurar `linger.ms` breve (ej. 5–20 ms) para agrupar lotes sin perjudicar latencia: Multiplica el throughput x10
- aplicar acls / permisos por servicio en rabbitmq (`vhost`/permisos) y kafka (acls): Impide que un servicio lea o escriba en tópicos ajenos

> **Antes de empezar:** Enviar 10 000 mensajes de uno en uno haciendo 10 000 viajes de red desaprovecha el 95 % de la capacidad del broker.

> **Problema real:** Un productor Kafka espera respuesta sincrónica por cada evento individual y apenas alcanza 300 eventos/s.

> **Modelo mental:** Agrupa envíos en **lotes (`linger.ms` + `batch.size`)**, activa compresión ligera (**`lz4`** o **`zstd`** que reduce tráfico de red y disco 3–5×) y protege el broker con **TLS + ACLs por tópico** (mínimo privilegio: cada servicio solo escribe en SUS tópicos).

#### Cómo funciona

```mermaid
flowchart LR
  E["Eventos"] --> Batch["Batching (linger.ms) + Compresión LZ4/Zstd"] -->|"TLS + ACLs"| Broker["Alto throughput + Seguro"]
```

1. **Activar compresión `lz4` o `zstd` en productores Kafka de alto volumen:** Ahorra ancho de banda, disco y mejora latencia efectiva.
2. **Configurar `linger.ms` breve (ej. 5–20 ms) para agrupar lotes sin perjudicar latencia:** Multiplica el throughput x10.
3. **Aplicar ACLs / permisos por servicio en RabbitMQ (`vhost`/permisos) y Kafka (ACLs):** Impide que un servicio lea o escriba en tópicos ajenos.

#### Glosario del tema
- **Batching (Agrupamiento en lotes):** Acumular brevemente múltiples mensajes en un solo paquete de red y escritura en disco para multiplicar el rendimiento.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Mensajería (aurora-msg)** · Carpeta única `~/labs/mensajeria/aurora-msg` · Archivo que creas o editas ahora: `docs/rendimiento-y-seguridad-msg.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/mensajeria/aurora-msg`: `docs/metricas-y-keda.md` · Comando para probarlo: `test -f docs/rendimiento-y-seguridad-msg.md && echo "Guia tuning y seguridad lista"`.

Asegúrate de estar dentro de `~/labs/mensajeria/aurora-msg` y crea o actualiza `docs/rendimiento-y-seguridad-msg.md`:

```markdown
# Tuning y Seguridad en Mensajería
- **Throughput:** `linger.ms=10`, `batch.size=64KB`, `compression.type=zstd` (o `lz4`).
- **Seguridad:** TLS en tránsito, autenticación SASL/mTLS y ACLs de mínimo privilegio por tópico/vhost.
```

Ejecuta en tu terminal dentro de `~/labs/mensajeria/aurora-msg`:

```bash
test -f docs/rendimiento-y-seguridad-msg.md && echo "Guia tuning y seguridad lista"
```

Dominas tanto el rendimiento extremo como el blindaje de seguridad de tus brokers.

> **Salida esperada:**
> ```text
> Guia tuning y seguridad lista
> ```

> **Trampa común:** Dejar un broker Kafka o RabbitMQ en la nube sin autenticación ni TLS «porque está en la red privada»: viola Zero Trust.

> **Si algo falla:**
> - **Nota:** Usa siempre `compression.type=lz4` o `zstd` en lugar de `gzip` para cargas de tiempo real (`gzip` consume demasiada CPU).

> **Dudas frecuentes:**
> - *¿Qué son los `vhosts` en RabbitMQ?* Espacios lógicos aislados dentro del mismo servidor RabbitMQ para separar entornos o equipos con usuarios y permisos propios.

#### Ejercicio verificable 3
¿Qué combinación de ajustes en un productor Kafka multiplica drásticamente el rendimiento de red y disco con mínima sobrecarga de CPU?

**Respuesta esperada:** Activar batching moderado (linger.ms + batch.size) junto con compresión rápida como LZ4 o Zstd

</details>

> **Hacia dónde vamos:** Ya tienes listo *Simulador de propagación de trazas asíncronas y checklist de métricas críticas de brokers* dentro de `~/labs/mensajeria/aurora-msg`. En el [Módulo 10: Proyecto final Master](/curso/mensajeria/10) continuaremos sobre estos mismos archivos para avanzar a **Proyecto final Master: Bus de Eventos End-to-End de Tienda Aurora**.
