# Módulo 10: Consistencia distribuida: Transactional Outbox, CDC e idempotencia

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Consistencia distribuida: Transactional Outbox, CDC e idempotencia**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Transactional Outbox en pedidos-service: atomicidad local sin 2PC**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Consistencia distribuida: Transactional Outbox, CDC e idempotencia**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Pasar de un monolito a microservicios intercambia llamadas en memoria por **llamadas de red no confiables** con latencia variable y fallos parciales. Por ello cada servicio debe ser dueño exclusivo de sus datos, protegerse con *timeouts*, *circuit breakers* y consistencia eventual (Sagas/Outbox) en lugar de transacciones distribuidas bloqueantes. En este módulo aplicas exactamente ese principio al trabajar con **Consistencia distribuida: Transactional Outbox, CDC e idempotencia**.

**Ficha conceptual (las 5 preguntas clave para Consistencia distribuida: Transactional Outbox, CDC e idempotencia):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Consistencia distribuida: Transactional Outbox, CDC e idempotencia** dentro de `spring-microservices`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Consistencia distribuida: Transactional Outbox, CDC e idempotencia** en proyectos de spring microservices. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `spring-microservices`. |
| **Por qué se aplica aquí** | Porque dominar **Consistencia distribuida: Transactional Outbox, CDC e idempotencia** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Consistencia distribuida: Transactional Outbox, CDC e idempotencia**. |


### Tema 1: Transactional Outbox en pedidos-service: atomicidad local sin 2PC · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender por qué las transacciones distribuidas 2PC/XA bloquean recursos y destruyen disponibilidad en microservicios
- persistir `Pedido` y `OutboxEvent` dentro de una única transacción `@Transactional` en `pedidos-service`
- garantizar que ningún pedido confirmado se quede jamás sin evento emitido

**Problema real:** Alguien intenta usar 2PC/XA entre dos bases y Kafka; un corte de red deja las tablas bloqueadas hasta intervención manual del DBA.

**Modelo mental:** En vez de intentar congelar dos bancos a la vez (2PC), `pedidos-service` anota el pedido y el aviso de cobro en el mismo libro contable atómico (`pedidos` + `outbox_events`), y un mensajero garantizado entrega el aviso a Kafka.

#### Cómo funciona

```mermaid
flowchart LR
  Tx["@Transactional pedidos-service"] --> P["INSERT pedidos"]
  Tx --> O["INSERT outbox_events"]
  O -->|"WAL PostgreSQL"| Deb["Debezium CDC"]
  Deb --> K["Kafka aurora.pedidos"]
```

1. **Guardar ambos registros en la misma transacción:** `pedidoRepo.save(pedido)` + `outboxRepo.save(outboxEvent)`.
2. **Serializar payload estable en JSON:** Guarda el evento listo con `eventId`, `aggregateId` y `payload`.
3. **Dejar la publicación fuera de la transacción HTTP:** La API responde rápido sin esperar latencia de Kafka.

#### Conceptos clave
- **2PC (Two-Phase Commit):** Protocolo bloqueante de transacción distribuida que coordina múltiples gestores de recursos pero reduce disponibilidad y escalabilidad en microservicios.
- **WAL (Write-Ahead Log):** Registro secuencial de cambios de PostgreSQL que Debezium lee en tiempo real para emitir eventos sin sobrecargar con polling.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p pedidos-service/src/main/java/com/aurora/pedidos
```

**Paso 2 — Escribe `pedidos-service/src/main/java/com/aurora/pedidos/CrearPedidoOutboxService.java`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```java
package com.aurora.pedidos;

import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CrearPedidoOutboxService {
    private final JdbcClient jdbc;
    public CrearPedidoOutboxService(JdbcClient jdbc) { this.jdbc = jdbc; }

    @Transactional
    public UUID crearConOutbox(String sku, int unidades, long precioUnitario) {
        UUID pedidoId = UUID.randomUUID();
        long total = unidades * precioUnitario;
        jdbc.sql("INSERT INTO pedidos(id, sku, unidades, precio_unitario_centavos, estado) VALUES (:id, :sku, :u, :p, 'PENDIENTE_PAGO')")
            .param("id", pedidoId).param("sku", sku).param("u", unidades).param("p", precioUnitario).update();

        String payload = "{\"pedidoId\":\"" + pedidoId + "\",\"totalCentavos\":" + total + "}";
        jdbc.sql("INSERT INTO outbox_events(id, aggregate_id, event_type, payload) VALUES (:eid, :aid, 'PedidoCreado', :pay)")
            .param("eid", UUID.randomUUID()).param("aid", pedidoId.toString()).param("pay", payload).update();
        return pedidoId;
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
./gradlew compileJava
```

Ambos `INSERT` comparten la misma transacción SQL: si cualquiera falla, ninguno se confirma; si ambos confirman, el evento está garantizado en disco.

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

> **Trampa común:** Publicar directo a Kafka dentro de `@Transactional` sin Outbox: si el commit SQL falla después de `kafkaTemplate.send`, `pagos-service` cobra un pedido inexistente.

**Si algo falla:**
- **Debezium no detecta cambios en PostgreSQL:** Asegúrate de configurar `wal_level=logical` en PostgreSQL y crear un replication slot con `max_slot_wal_keep_size` acotado para no llenar el disco.

#### Ejercicio verificable 1
¿Por qué 2PC/XA suele evitarse entre microservicios independientes y qué patrón lo sustituye en producción?

**Respuesta esperada:** Porque 2PC bloquea recursos y reduce disponibilidad ante fallos de red; se sustituye por Transactional Outbox + consumidores idempotentes

</details>

### Tema 2: Debezium CDC Outbox Router y protección del disco WAL · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- configurar el transformador oficial `EventRouter` de Debezium sobre la tabla `outbox_events`
- entender cómo `aggregate_id` pasa a ser automáticamente la clave de partición en Kafka
- proteger PostgreSQL con `max_slot_wal_keep_size` para evitar llenar el disco si Kafka cae horas

**Problema real:** Un conector Debezium queda pausado durante el fin de semana sin `max_slot_wal_keep_size`; PostgreSQL acumula 200 GB de WAL y tira la base de datos por disco lleno.

**Modelo mental:** Debezium es un lector rápido pegado al diario interno (WAL) de PostgreSQL que copia solo los eventos de `outbox_events` hacia Kafka; `max_slot_wal_keep_size` es el fusible de seguridad que impide que ese diario llene el disco duro.

#### Cómo funciona

```mermaid
flowchart LR
  PG["PostgreSQL WAL (wal_level=logical)"] --> Deb["Debezium EventRouter"]
  Deb -->|"key = aggregate_id"| K["Kafka: outbox.event.PedidoCreado"]
```

1. **Habilitar `wal_level=logical` y `max_slot_wal_keep_size=2GB`:** Protege el almacenamiento de PostgreSQL.
2. **Configurar `transforms.outbox.type: io.debezium.transforms.outbox.EventRouter`:** Enruta cada fila usando `aggregate_id` como clave Kafka y `payload` como valor.
3. **Monitorizar el retraso del slot (`pg_replication_slots`):** Alerta temprana si el conector deja de consumir el WAL.

#### Conceptos clave
- **CDC (Change Data Capture):** Captura en tiempo real de cambios confirmados desde el log interno de la base de datos hacia un stream de eventos.
- **`max_slot_wal_keep_size`:** Parámetro de PostgreSQL que limita cuántos bytes de WAL puede retener un slot de replicación inactivo antes de invalidarse para salvar el disco.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p infra
```

**Paso 2 — Escribe `infra/debezium-outbox-connector.json`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```json
{
  "name": "aurora-pedidos-outbox",
  "config": {
    "connector.class": "io.debezium.connector.postgresql.PostgresConnector",
    "database.hostname": "aurora-pedidos-db",
    "database.port": "5432",
    "database.user": "pedidos",
    "database.dbname": "aurora_pedidos",
    "table.include.list": "public.outbox_events",
    "transforms": "outbox",
    "transforms.outbox.type": "io.debezium.transforms.outbox.EventRouter",
    "transforms.outbox.table.field.event.key": "aggregate_id",
    "transforms.outbox.table.field.event.type": "event_type",
    "transforms.outbox.table.field.event.payload": "payload"
  }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
cat infra/debezium-outbox-connector.json
```

El `EventRouter` extrae el `payload` JSON limpio y usa `aggregate_id` (`pedidoId`) como clave Kafka, ocultando el esquema interno de tablas a `pagos-service`.

**Salida esperada:**
```text
Conector Debezium configurado sobre public.outbox_events
```

> **Trampa común:** Exponer directamente la tabla `pedidos` completa por CDC hacia otros microservicios: acopla a todos los consumidores al esquema interno de tus columnas SQL.

**Si algo falla:**
- **El tópico recibe el sobre crudo de Debezium (`before`/`after`):** Te faltó activar `transforms: "outbox"` con `EventRouter`.

#### Ejercicio verificable 2
¿Qué parámetro de PostgreSQL evita que un conector Debezium detenido llene el disco duro acumulando archivos WAL indefinidamente?

**Respuesta esperada:** max_slot_wal_keep_size

</details>

### Tema 3: El mito del exactly-once e idempotencia real en pagos-service · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender por qué `exactly-once` de Kafka solo aplica Kafka->Kafka y NO cubre efectos en PostgreSQL o bancos externos
- implementar la tabla `inbox_eventos_procesados(event_id PRIMARY KEY)` en `pagos-service`
- demostrar que procesar el mismo `eventId` dos veces produce exactamente 1 cobro

**Problema real:** Un equipo activa `isolation.level=read_committed` en Kafka creyendo tener `exactly-once` hacia su banco; un reintento tras un rebalanceo cobra dos veces la tarjeta.

**Modelo mental:** La tabla `inbox_eventos_procesados` en `pagos-service` es el espejo exacto de `outbox_events`: en la misma transacción SQL donde registras el pago, insertas `event_id`; si ya existía (`ON CONFLICT DO NOTHING` -> 0 filas), sales limpio sin volver a cobrar.

#### Cómo funciona

```mermaid
flowchart LR
  K["Kafka entrega eventId=E-9 (2ª vez)"] --> Tx["@Transactional pagos-service"]
  Tx --> Ins["INSERT INTO inbox_eventos(event_id) ON CONFLICT DO NOTHING"]
  Ins -->|"0 filas (duplicado)"| Skip["Retorna sin volver a cobrar"]
  Ins -->|"1 fila (nuevo)"| Pay["Registra pago único"]
```

1. **Ejecutar `INSERT ... ON CONFLICT DO NOTHING` primero:** Usa el valor de retorno (`1` nuevo vs `0` ya visto) para decidir si continuar.
2. **Mantener el cobro en la misma transacción:** Si el cobro falla, la transacción hace rollback borrando `event_id` para permitir el reintento.
3. **Pasar `eventId` como `Idempotency-Key` a la pasarela bancaria:** Protege también la llamada externa hacia Stripe/banco.

#### Conceptos clave
- **Patrón Inbox:** Tabla de deduplicación en el consumidor que registra `event_id` dentro de la misma transacción del efecto de negocio.
- **At-least-once + Idempotencia:** Combinación práctica estándar que equivale funcionalmente a *effectively-once* de extremo a extremo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p pagos-service/src/main/java/com/aurora/pagos
```

**Paso 2 — Escribe `pagos-service/src/main/java/com/aurora/pagos/PagoIdempotenteService.java`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```java
package com.aurora.pagos;

import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PagoIdempotenteService {
    private final JdbcClient jdbc;
    public PagoIdempotenteService(JdbcClient jdbc) { this.jdbc = jdbc; }

    @Transactional
    public boolean registrarCobroUnaVez(UUID eventId, UUID pedidoId, long montoCentavos) {
        int nuevo = jdbc.sql("INSERT INTO inbox_eventos(event_id) VALUES (:eid) ON CONFLICT DO NOTHING")
            .param("eid", eventId).update();
        if (nuevo == 0) return false; // duplicado absorbido limpiamente

        jdbc.sql("INSERT INTO pagos(id, pedido_id, monto_centavos, estado) VALUES (:id, :pid, :m, 'APROBADO')")
            .param("id", UUID.randomUUID()).param("pid", pedidoId).param("m", montoCentavos).update();
        return true;
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
./gradlew compileJava
```

Si el mismo `eventId` llega 10 veces por reintentos o replay de Kafka, `nuevo == 0` detiene las 9 repeticiones garantizando exactamente un registro en `pagos`.

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

**Trampa común:** Hacer `SELECT count(*)` antes de `INSERT` sin índice `UNIQUE`/`PRIMARY KEY`: dos hilos simultáneos verían `0` al mismo tiempo y duplicarían el pago.

**Si algo falla:**
- **`ON CONFLICT DO NOTHING` falla en H2:** Recuerda probar tus repositorios PostgreSQL con Testcontainers `postgres:16-alpine`.

#### Ejercicio verificable 3
¿Qué combinación práctica en microservicios logra el efecto de procesar cada evento exactamente una vez sin usar 2PC?

**Respuesta esperada:** Entrega at-least-once (Transactional Outbox + Kafka) combinada con consumidores idempotentes (patrón Inbox)

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Transactional Outbox en pedidos-service: atomicidad local sin 2PC**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Consistencia distribuida: Transactional Outbox, CDC e idempotencia** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Dos microservicios comparten las mismas tablas en una sola base de datos acoplando despliegues y esquemas.

#### Procedimiento recomendado antes de programar (Consistencia distribuida: Transactional Outbox, CDC e idempotencia)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Consistencia distribuida: Transactional Outbox, CDC e idempotencia** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Consistencia distribuida: Transactional Outbox, CDC e idempotencia** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Consistencia distribuida: Transactional Outbox, CDC e idempotencia** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Consistencia distribuida: Transactional Outbox, CDC e idempotencia** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Consistencia distribuida: Transactional Outbox, CDC e idempotencia** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Consistencia distribuida: Transactional Outbox, CDC e idempotencia** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 9](/curso/spring-microservices/9) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 11](/curso/spring-microservices/11).
