# Módulo 12: Eventos a escala con Apache Kafka, idempotencia y Outbox

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Eventos a escala con Apache Kafka, idempotencia y Outbox**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Productor y consumidor Spring Kafka con clave de partición**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Eventos a escala con Apache Kafka, idempotencia y Outbox**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Spring Boot construye un **Contenedor de Inversión de Control (IoC)** que instancia y conecta tus *beans* mediante inyección de dependencias, envueltos por proxies dinámicos (AOP) para manejar transacciones (`@Transactional`), seguridad y persistencia JPA. Entender el ciclo de vida del bean, la frontera transaccional y la separación Controlador → Servicio → Repositorio evita fugas y acoplamiento. En este módulo aplicas exactamente ese principio al trabajar con **Eventos a escala con Apache Kafka, idempotencia y Outbox**.

**Ficha conceptual (las 5 preguntas clave para Eventos a escala con Apache Kafka, idempotencia y Outbox):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Eventos a escala con Apache Kafka, idempotencia y Outbox** dentro de `spring-boot`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Eventos a escala con Apache Kafka, idempotencia y Outbox** en proyectos de spring boot. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `spring-boot`. |
| **Por qué se aplica aquí** | Porque dominar **Eventos a escala con Apache Kafka, idempotencia y Outbox** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Eventos a escala con Apache Kafka, idempotencia y Outbox**. |


### Tema 1: Productor y consumidor Spring Kafka con clave de partición · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- enviar eventos con `KafkaTemplate.send(topic, key, payload)` fijando `pedidoId` como clave para preservar el orden
- entender cómo `groupId` coordina el reparto de particiones entre réplicas del mismo servicio
- configurar serialización JSON tipada segura en `spring.kafka`

**Problema real:** Publicas eventos sin clave (`key = null`): `PedidoCancelado` cae en la partición 0 y se procesa antes que `PedidoCreado` en la partición 1, dejando el estado invertido.

**Modelo mental:** Un tópico Kafka con 4 particiones es una autopista de 4 carriles: usar `pedidoId` como clave obliga a todos los eventos de un mismo pedido a viajar uno detrás de otro por el mismo carril.

#### Cómo funciona

```mermaid
flowchart LR
  Prod["KafkaTemplate.send('aurora.pedidos', pedidoId, evento)"] -->|"hash(pedidoId) % 3"| P1["Partición 1 (orden garantizado)"]
  P1 --> CG["@KafkaListener groupId='facturacion-svc'"]
```

1. **Pasar siempre clave de partición:** `kafkaTemplate.send("aurora.pedidos", evento.pedidoId(), evento)` garantiza orden por entidad.
2. **Asignar un `groupId` único por servicio:** Facturación (`groupId=facturacion`) y Analítica (`groupId=analitica`) leen el mismo tópico de forma independiente.
3. **Usar `acks=all` en el productor:** Evita pérdida de eventos si cae el líder de la partición antes de replicar.

#### Conceptos clave
- **Clave de partición:** Identificador (ej. `pedidoId`) usado por Kafka para asignar consistentemente todos los eventos relacionados a la misma partición.
- **Consumer Group (`groupId`):** Grupo de instancias de un servicio que se reparten las particiones de un tópico para escalar horizontalmente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora/api/kafka
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/kafka/PedidoKafkaProducer.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.kafka;

import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

@Component
public class PedidoKafkaProducer {
    public record PedidoEvento(String eventId, String pedidoId, String tipo, long montoCentavos) {}

    private final KafkaTemplate<String, PedidoEvento> kafkaTemplate;
    public PedidoKafkaProducer(KafkaTemplate<String, PedidoEvento> kafkaTemplate) {
        this.kafkaTemplate = kafkaTemplate;
    }

    public void emitir(PedidoEvento evento) {
        // Clave = pedidoId para garantizar orden estricto por pedido dentro de su partición
        kafkaTemplate.send("aurora.pedidos", evento.pedidoId(), evento);
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew compileJava
```

Incluir tanto `eventId` (UUID único por evento para idempotencia) como `pedidoId` (clave de partición para orden) es el patrón estándar en producción.

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

> **Trampa común:** Tener más instancias consumidoras en el mismo `groupId` que particiones en el tópico: las instancias sobrantes quedan ociosas sin recibir ni un solo mensaje.

**Si algo falla:**
- **`Trusted packages` error al deserializar JSON en Spring Kafka:** Configura `spring.kafka.consumer.properties.spring.json.trusted.packages: "com.aurora.api.*"` (nunca `*` abierto si recibes eventos externos).

#### Ejercicio verificable 1
¿Por qué debemos pasar `pedidoId` como clave (`key`) al enviar eventos de un pedido a Kafka?

**Respuesta esperada:** Para que todos los eventos de ese mismo pedido vayan a la misma partición y se procesen en orden estricto

</details>

### Tema 2: Consumidor idempotente, reintentos no bloqueantes (@RetryableTopic) y DLT · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- hacer idempotente un `@KafkaListener` registrando `eventId` en una tabla SQL con restricción `PRIMARY KEY`
- configurar reintentos sin bloquear la partición usando `@RetryableTopic` y tópico de descarte (DLT)
- entender por qué `enable.idempotence` del productor NO hace idempotente a tu consumidor de negocio

**Problema real:** Un evento `PedidoPagado` llega dos veces por un rebalanceo de consumidores y el servicio emite dos facturas al mismo cliente.

**Modelo mental:** La tabla `eventos_procesados (event_id PRIMARY KEY)` es la lista de boletos ya perforados en la entrada: si el mismo `eventId` vuelve a llegar, el `INSERT` detecta el duplicado dentro de la misma transacción SQL y lo ignora limpiamente.

#### Cómo funciona

```mermaid
flowchart LR
  Ev["Evento (eventId=E-77)"] --> Tx["@Transactional: INSERT eventos_procesados + lógica negocio"]
  Tx -->|"Clave duplicada"| Skip["Ignorar (idempotente)"]
  Tx -->|"Fallo transitorio"| Ret["@RetryableTopic -> backoff -> DLT"]
```

1. **Guardar `eventId` y efecto de negocio en la MISMA transacción:** Si el efecto falla, el `eventId` también hace rollback y podrá reintentarse; si ambos confirman, un duplicado futuro será absorbido.
2. **Usar `@RetryableTopic(attempts = "3")`:** Spring Kafka crea tópicos de reintento (`-retry-0`, `-retry-1`, `-dlt`) evitando frenar el resto de mensajes de la partición.
3. **Monitorizar el tópico `-dlt`:** Una alerta sobre mensajes en DLT te permite diagnosticar y reprocesar tras corregir el bug.

#### Conceptos clave
- **DLT (Dead Letter Topic):** Tópico Kafka destino donde `@RetryableTopic` deposita los eventos que agotaron sus intentos de procesamiento.
- **Deduplicación transaccional:** Registro atómico de `eventId` en la misma transacción de BD que aplica el cambio de negocio.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora/api/kafka
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/kafka/PedidoKafkaConsumer.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.kafka;

import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.BackOff;
import org.springframework.kafka.annotation.DltHandler;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.annotation.RetryableTopic;
import org.springframework.stereotype.Component;

@Component
public class PedidoKafkaConsumer {
    private static final Logger log = LoggerFactory.getLogger(PedidoKafkaConsumer.class);
    // En producción sustituir por tabla SQL eventos_procesados(event_id PRIMARY KEY) dentro de @Transactional
    private final Set<String> procesados = ConcurrentHashMap.newKeySet();

    @RetryableTopic(attempts = "3", backOff = @BackOff(delay = 1000, multiplier = 2.0))
    @KafkaListener(topics = "aurora.pedidos", groupId = "aurora-facturacion")
    public void consumir(PedidoKafkaProducer.PedidoEvento evento) {
        if (!procesados.add(evento.eventId())) {
            log.info("Evento duplicado ignorado idempotente eventId={}", evento.eventId());
            return;
        }
        log.info("Facturando pedido={} monto={}", evento.pedidoId(), evento.montoCentavos());
    }

    @DltHandler
    public void manejarDlt(PedidoKafkaProducer.PedidoEvento evento) {
        log.error("Evento movido a DLT para revisión manual eventId={}", evento.eventId());
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew compileJava
```

`procesados.add(evento.eventId())` ilustra la lógica exacta de deduplicación que en PostgreSQL se implementa mediante `INSERT INTO eventos_procesados(event_id) VALUES (?) ON CONFLICT DO NOTHING`.

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

> **Trampa común:** Guardar `eventId` solo en un `HashSet` en RAM en producción: si reinicias el pod o corres 2 réplicas, el duplicado se procesará igual; persístelo en PostgreSQL.

**Si algo falla:**
- **Los reintentos bloquean otros mensajes:** Usa `@RetryableTopic` (tópicos separados) o reduce el tiempo de backoff si el orden estricto por partición es obligatorio.

#### Ejercicio verificable 2
¿Por qué la tabla `eventos_procesados` debe actualizarse dentro de la MISMA transacción SQL que el cambio de negocio?

**Respuesta esperada:** Para que si el negocio falla se revierta el registro del eventId y pueda reintentarse, y si confirma ningún duplicado vuelva a aplicarse

</details>

### Tema 3: Transactional Outbox: eliminar la escritura dual entre PostgreSQL y Kafka · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- reemplazar la escritura dual (`BD + Kafka`) por una sola transacción local que inserta en `pedidos` y en `outbox_events`
- publicar desde `outbox_events` hacia Kafka mediante un relay o CDC (Debezium) garantizando cero pérdida
- combinar Outbox en el productor + tabla idempotente en el consumidor para consistencia confiable

**Problema real:** Se cobra un pedido en PostgreSQL pero la red hacia Kafka falla por 3 segundos; el pedido queda pagado pero el almacén jamás recibe el evento de despacho.

**Modelo mental:** La tabla `outbox_events` es la bandeja de salida en tu misma base de datos: guardas el pedido Y el evento en la misma transacción ACID local, y un proceso independiente despacha la bandeja hacia Kafka hasta recibir confirmación.

#### Cómo funciona

```mermaid
flowchart LR
  Tx["@Transactional único"] --> T1["INSERT pedidos"]
  Tx --> T2["INSERT outbox_events (PENDIENTE)"]
  T2 --> Relay["Relay / Debezium CDC"]
  Relay --> Kafka["Kafka aurora.pedidos"]
```

1. **Crear tabla `outbox_events` con Flyway:** Columnas: `id UUID PK`, `aggregate_id`, `tipo`, `payload_json`, `publicado_en`.
2. **Insertar pedido + outbox en el mismo `@Transactional`:** O se guardan ambos o ninguno.
3. **Despachar con `FOR UPDATE SKIP LOCKED` o Debezium CDC:** Evita que dos réplicas del relay lean la misma fila pendiente a la vez.

#### Conceptos clave
- **Transactional Outbox:** Patrón que persiste los eventos salientes en una tabla dentro de la misma transacción de base de datos del dominio para publicarlos de forma garantizada.
- **`FOR UPDATE SKIP LOCKED`:** Cláusula SQL que permite a múltiples workers tomar filas pendientes distintas sin bloquearse entre sí.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/resources/db/migration
```

**Paso 2 — Escribe `src/main/resources/db/migration/V2__outbox.sql`** dentro de `~/labs/spring-boot/aurora-api`:

```sql
CREATE TABLE outbox_events (
    id UUID PRIMARY KEY,
    aggregate_id VARCHAR(64) NOT NULL,
    event_type VARCHAR(80) NOT NULL,
    payload TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    published_at TIMESTAMP NULL
);

CREATE INDEX idx_outbox_pending ON outbox_events (created_at) WHERE published_at IS NULL;
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew compileJava
```

El índice parcial (`WHERE published_at IS NULL` en PostgreSQL) mantiene ultrarrápida la consulta de eventos pendientes aunque el histórico crezca a millones de filas.

**Salida esperada:**
```text
Migración V2__outbox.sql lista para aplicar con Flyway
```

**Trampa común:** Olvidar limpiar o archivar filas viejas ya publicadas (`published_at IS NOT NULL`): la tabla `outbox_events` crecerá sin fin ocupando disco.

**Si algo falla:**
- **Índice parcial `WHERE` falla en H2:** Los índices parciales son nativos de PostgreSQL; usa Testcontainers PostgreSQL (Módulo 5) para validar esta migración.

#### Ejercicio verificable 3
¿Qué problema clásico resuelve insertar en `pedidos` y en `outbox_events` dentro de la misma transacción SQL?

**Respuesta esperada:** Elimina la escritura dual inconsistente entre base de datos y broker (Kafka/RabbitMQ)

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Productor y consumidor Spring Kafka con clave de partición**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Eventos a escala con Apache Kafka, idempotencia y Outbox** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Una entidad JPA carga una relación `@OneToMany` en un bucle fuera de transacción y falla con `LazyInitializationException` o dispara consultas N+1. ¿Cómo lo resuelves con `JOIN FETCH` o DTO?

#### Procedimiento recomendado antes de programar (Eventos a escala con Apache Kafka, idempotencia y Outbox)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Eventos a escala con Apache Kafka, idempotencia y Outbox** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Eventos a escala con Apache Kafka, idempotencia y Outbox** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Una API REST robusta valida esquemas de entrada en el borde (DTOs), separa controladores HTTP de la lógica de dominio/servicios, mapea errores a códigos HTTP semánticos (`400`, `404`, `409`, `500`) y evita filtrar detalles internos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Envía peticiones de prueba (válida e inválida) verificando código de estado HTTP, *payload* JSON y cabeceras.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Eventos a escala con Apache Kafka, idempotencia y Outbox** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Eventos a escala con Apache Kafka, idempotencia y Outbox** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Una API REST robusta valida esquemas de entrada en el borde (DTOs), separa controladores HTTP de la lógica de dominio/servicios, mapea errores a códigos HTTP semánticos (`400`, `404`, `409`, `500`) y evita filtrar detalles internos.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Envía peticiones de prueba (válida e inválida) verificando código de estado HTTP, *payload* JSON y cabeceras.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Eventos a escala con Apache Kafka, idempotencia y Outbox** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Eventos a escala con Apache Kafka, idempotencia y Outbox** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 11](/curso/spring-boot/11) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 13](/curso/spring-boot/13).
