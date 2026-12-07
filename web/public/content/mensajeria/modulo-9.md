# Módulo 9: Observabilidad, trazas distribuidas y rendimiento en mensajería

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Observabilidad, trazas distribuidas y rendimiento en mensajería**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Propagar Trace Context (traceparent) a través de colas y tópicos**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Observabilidad, trazas distribuidas y rendimiento en mensajería**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Los sistemas de mensajería asíncrona desacoplan productores y consumidores en el tiempo y en capacidad de carga mediante colas o *topics* persistentes. En entornos distribuidos la red falla y reintenta: por eso la garantía realista suele ser **at-least-once**, haciendo obligatoria la **idempotencia** en los consumidores y el uso de *Dead Letter Queues*. En este módulo aplicas exactamente ese principio al trabajar con **Observabilidad, trazas distribuidas y rendimiento en mensajería**.

**Ficha conceptual (las 5 preguntas clave para Observabilidad, trazas distribuidas y rendimiento en mensajería):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Observabilidad, trazas distribuidas y rendimiento en mensajería** dentro de `mensajeria`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Observabilidad, trazas distribuidas y rendimiento en mensajería** en proyectos de mensajeria. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `mensajeria`. |
| **Por qué se aplica aquí** | Porque dominar **Observabilidad, trazas distribuidas y rendimiento en mensajería** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Observabilidad, trazas distribuidas y rendimiento en mensajería**. |


### Tema 1: Propagar Trace Context (traceparent) a través de colas y tópicos · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- inyectar siempre `traceparent` y `correlationid` en las cabeceras del mensaje: Trazabilidad completa de punta a punta
- usar **span links** cuando un consumidor procesa un lote de 50 mensajes de distintos usuarios a la vez: Estándar oficial de OpenTelemetry Messaging
- probar la propagación de contexto en `src/16_traza_async.mjs`: Verificación ejecutable directa

**Problema real:** Un error en el consumidor de Facturación aparece aislado en los logs sin saber qué petición HTTP del usuario lo disparó.

**Modelo mental:** El productor inyecta la cabecera W3C **`traceparent`** dentro de los headers del mensaje; al consumir, OpenTelemetry extrae ese contexto y crea un Span hijo conectado (o *Span Link* en lotes), uniendo toda la historia en un solo gráfico.

#### Cómo funciona

```mermaid
flowchart LR
  API["Span HTTP (trace=abc)"] -->|"header traceparent=abc"| Q["Cola / Tópico"] --> W["Span Consumer (trace=abc, parent=API)"]
```

1. **Inyectar siempre `traceparent` y `correlationId` en las cabeceras del mensaje:** Trazabilidad completa de punta a punta.
2. **Usar **Span Links** cuando un consumidor procesa un lote de 50 mensajes de distintos usuarios a la vez:** Estándar oficial de OpenTelemetry Messaging.
3. **Probar la propagación de contexto en `src/16_traza_async.mjs`:** Verificación ejecutable directa.

#### Conceptos clave
- **Span Link:** Vínculo en OpenTelemetry que conecta un span consumidor en lote con múltiples spans productores originales sin romper la jerarquía de trazas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
[Consumer] Procesando PED-88 vinculado a traceId=4bf92f3577b34da6a3ce929d0e0e4736
```

> **Trampa común:** Loguear solo el `messageId` pero olvidar propagar el `traceparent`/`correlationId` entre productor y consumidor.

**Si algo falla:**
- **Métrica oro de trazas async:** Mide el *queue wait time* (`consumidoEn - producidoEn`) para distinguir si el problema es lentitud del worker o espera en la cola.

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

**Problema real:** El HPA de Kubernetes escala por CPU y nunca añade workers aunque la cola lleve 40 minutos de retraso.

**Modelo mental:** Las 4 métricas maestras de mensajería son: **1) Consumer Lag / Queue Depth**, **2) Edad del mensaje más viejo** (la más fiel al usuario), **3) Tasa de entrada vs salida (in/out rate)** y **4) Entradas a DLQ**. Con **KEDA** en Kubernetes escalas pods directamente por lag de Kafka/RabbitMQ/SQS.

#### Cómo funciona

```mermaid
flowchart LR
  Lag["Consumer Lag / Edad > SLA"] --> KEDA["KEDA Autoscaler"] --> Pods["Escala réplicas de consumidores (hasta N particiones)"]
```

1. **Alertar sobre **lag sostenido / edad del mensaje**, no solo sobre un pico instantáneo de 5 segundos:** Evita falsas alarmas durante ráfagas normales.
2. **Escalar consumidores en Kubernetes usando **KEDA** basado en profundidad de cola o lag:** Reacciona al trabajo real pendiente.
3. **Recordar en Kafka no escalar más pods que el número de particiones del tópico:** Pods extra quedarían inactivos.

#### Conceptos clave
- **KEDA (Kubernetes Event-driven Autoscaling):** Componente CNCF que permite autoescalar Deployments de Kubernetes (incluso desde 0) según métricas externas como el lag de Kafka, colas de RabbitMQ o SQS.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Guia metricas y KEDA lista
```

> **Trampa común:** Configurar KEDA para escalar un consumidor Kafka a `maxReplicaCount: 20` cuando el tópico solo tiene 4 particiones: desperdicia 16 pods ociosos.

**Si algo falla:**
- **Nota:** Si las 4 particiones ya están al 100 % y cada mensaje tarda en I/O (HTTP/BD), puedes aumentar concurrencia interna por pod respetando el orden por clave o aumentar particiones planificadamente.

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

**Problema real:** Un productor Kafka espera respuesta sincrónica por cada evento individual y apenas alcanza 300 eventos/s.

**Modelo mental:** Agrupa envíos en **lotes (`linger.ms` + `batch.size`)**, activa compresión ligera (**`lz4`** o **`zstd`** que reduce tráfico de red y disco 3–5×) y protege el broker con **TLS + ACLs por tópico** (mínimo privilegio: cada servicio solo escribe en SUS tópicos).

#### Cómo funciona

```mermaid
flowchart LR
  E["Eventos"] --> Batch["Batching (linger.ms) + Compresión LZ4/Zstd"] -->|"TLS + ACLs"| Broker["Alto throughput + Seguro"]
```

1. **Activar compresión `lz4` o `zstd` en productores Kafka de alto volumen:** Ahorra ancho de banda, disco y mejora latencia efectiva.
2. **Configurar `linger.ms` breve (ej. 5–20 ms) para agrupar lotes sin perjudicar latencia:** Multiplica el throughput x10.
3. **Aplicar ACLs / permisos por servicio en RabbitMQ (`vhost`/permisos) y Kafka (ACLs):** Impide que un servicio lea o escriba en tópicos ajenos.

#### Conceptos clave
- **Batching (Agrupamiento en lotes):** Acumular brevemente múltiples mensajes en un solo paquete de red y escritura en disco para multiplicar el rendimiento.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Guia tuning y seguridad lista
```

**Trampa común:** Dejar un broker Kafka o RabbitMQ en la nube sin autenticación ni TLS «porque está en la red privada»: viola Zero Trust.

**Si algo falla:**
- **Nota:** Usa siempre `compression.type=lz4` o `zstd` en lugar de `gzip` para cargas de tiempo real (`gzip` consume demasiada CPU).

#### Ejercicio verificable 3
¿Qué combinación de ajustes en un productor Kafka multiplica drásticamente el rendimiento de red y disco con mínima sobrecarga de CPU?

**Respuesta esperada:** Activar batching moderado (linger.ms + batch.size) junto con compresión rápida como LZ4 o Zstd

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Propagar Trace Context (traceparent) a través de colas y tópicos**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Observabilidad, trazas distribuidas y rendimiento en mensajería** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un consumidor de Kafka/RabbitMQ confirma el mensaje (*ack*) antes de procesarlo en base de datos; si el proceso cae a mitad, el mensaje se pierde para siempre.

#### Procedimiento recomendado antes de programar (Observabilidad, trazas distribuidas y rendimiento en mensajería)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Observabilidad, trazas distribuidas y rendimiento en mensajería** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Observabilidad, trazas distribuidas y rendimiento en mensajería** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Observabilidad, trazas distribuidas y rendimiento en mensajería** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Observabilidad, trazas distribuidas y rendimiento en mensajería** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Observabilidad, trazas distribuidas y rendimiento en mensajería** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Observabilidad, trazas distribuidas y rendimiento en mensajería** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 8](/curso/mensajeria/8) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 10](/curso/mensajeria/10).
