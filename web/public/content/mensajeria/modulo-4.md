# Módulo 4: Sagas avanzadas, CDC con Outbox y observabilidad distribuida

> Coordina transacciones distribuidas de múltiples servicios con Sagas orquestadas o coreografiadas, captura cambios directos del WAL con *Change Data Capture* (Debezium) y propaga trazas W3C de extremo a extremo a través del broker.

## Aprende construyendo

### Tema 1: Sagas orquestadas frente a Sagas coreografiadas · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- comparar coreografía basada en eventos frente a orquestación centralizada según complejidad del flujo;
- diseñar transacciones compensatorias semánticamente seguras (no "borrar el pasado", sino emitir anulación);
- identificar pasos *pivot* que marcan el punto de no retorno hacia adelante (*forward recovery*).

> **Problema real:** implementaste un flujo de compra con 6 microservicios escuchando eventos de forma coreografiada; cuando falla el paso 4 (envío), nadie sabe en qué estado quedó la reserva de inventario ni qué servicio debía disparar la devolución, y el equipo tarda horas leyendo 6 logs aislados.

> **Modelo mental:** la **coreografía** funciona bien cuando tienes 2 o 3 pasos desacoplados que reaccionan a un hecho simple. A partir de 4+ pasos con reglas condicionales, compensaciones y timeouts de negocio, una máquina de estados explícita en un **orquestador** (o motor de workflows) mantiene todo el flujo visible y testeable en un solo lugar.

#### Cómo funciona

```mermaid
flowchart LR
  Orq["Orquestador Saga Orden"] -->|"1. Reservar stock"| Inv["Inventario"]
  Orq -->|"2. Cobrar tarjeta"| Pay["Pagos (Falla)"]
  Orq -->|"3. Compensar stock"| Inv
```

Toda saga distingue tres tipos de transacción: **compensables** (pueden anularse después, como reservar inventario), **pivot** (decisión irreversible, como capturar pago) y **retriables** (pasos posteriores al pivot que siempre deben completarse con reintentos, como emitir factura).

#### Glosario del tema
- **Transacción compensatoria:** operación inversa en el dominio que deshace el efecto comercial de un paso previo (por ejemplo emitir nota de crédito en lugar de hacer `DELETE` contable).
- **Transacción pivot:** punto crítico de una saga; si tiene éxito, la saga avanza obligatoriamente hasta completarse mediante reintentos en vez de retroceder.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Modela las transiciones de una máquina de estados de Saga explícita y persistible:

```ts
export type PasoSaga =
  | 'INICIADA'
  | 'STOCK_RESERVADO'
  | 'PAGO_COBRADO'
  | 'COMPENSANDO_STOCK'
  | 'COMPLETADA'
  | 'ABORTADA';

export function siguienteEstado(actual: PasoSaga, evento: 'STOCK_OK' | 'PAGO_OK' | 'PAGO_FAIL' | 'COMP_OK'): PasoSaga {
  switch (actual) {
    case 'INICIADA':
      return evento === 'STOCK_OK' ? 'STOCK_RESERVADO' : actual;
    case 'STOCK_RESERVADO':
      if (evento === 'PAGO_OK') return 'PAGO_COBRADO';
      if (evento === 'PAGO_FAIL') return 'COMPENSANDO_STOCK';
      return actual;
    case 'COMPENSANDO_STOCK':
      return evento === 'COMP_OK' ? 'ABORTADA' : actual;
    default:
      return actual;
  }
}
```

> **Trampa común:** olvidar que una compensación también puede llegar **antes** o después de un reintento tardío, o fallar temporalmente. Las acciones compensatorias deben ser igualmente **idempotentes** y reintentables.

#### Ejercicio verificable 1
En una saga, ¿cómo se denomina al paso crítico después del cual el proceso ya no se revierte, sino que los pasos siguientes solo pueden reintentarse hasta tener éxito (*forward recovery*)?

**Respuesta esperada:** Transacción pivot|pivot
</details>

### Tema 2: Outbox con Change Data Capture (CDC / Debezium) frente a Polling · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar cómo Debezium captura inserciones de la tabla `outbox` directamente desde el *Write-Ahead Log* (WAL / Binlog);
- comparar latencia, carga en base de datos y complejidad operativa entre *Polling Publisher* y *Log-based CDC*;
- limpiar o particionar la tabla `outbox` para evitar crecimiento ilimitado de disco.

> **Problema real:** tu *Polling Publisher* consulta `SELECT * FROM outbox WHERE published = false` cada 200 ms desde tres réplicas, generando miles de locks y lecturas innecesarias sobre la base transaccional durante las horas pico.

> **Modelo mental:** la base de datos ya escribe secuencialmente cada cambio confirmado en su WAL interno. Un conector CDC como Debezium lee ese flujo continuo de disco de forma asíncrona con impacto mínimo en CPU transaccional y entrega sub-segundo a Kafka.

#### Cómo funciona

```mermaid
flowchart LR
  App["App (TX: INSERT pedidos + INSERT outbox)"] --> PG["PostgreSQL"]
  PG -->|"escribe"| WAL["Write-Ahead Log (WAL)"]
  WAL -->|"stream replication"| Deb["Debezium / Kafka Connect"]
  Deb -->|"EventRouter transform"| Kafka["Tópico dominio.pedidos"]
```

1. La aplicación ejecuta en **PostgreSQL** una sola transacción con `INSERT` en `pedidos` e `INSERT` en `outbox`, y el motor registra secuencialmente ese commit en su **Write-Ahead Log (WAL)**.
2. **Debezium** (en Kafka Connect) consume el flujo del WAL vía replicación lógica sin lanzar `SELECT` repetitivos cada pocos milisegundos, eliminando la contención de CPU y locks del *polling*.
3. La transformación `EventRouter` convierte cada fila capturada en un evento de dominio limpio y lo publica en el tópico `dominio.pedidos` con latencia sub-segundo (acotando retención con `max_slot_wal_keep_size`).

#### Glosario del tema
- **CDC (Change Data Capture):** patrón que captura cambios confirmados en base de datos leyendo su log de transacciones (WAL/binlog) para propagarlos como eventos.
- **EventRouter SMT:** transformación estándar de Debezium que convierte cada fila insertada en `outbox` en un evento limpio enrutado al tópico de dominio correspondiente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Diseña la tabla `outbox` mínima optimizada para Debezium Outbox Event Router en PostgreSQL:

```sql
CREATE TABLE outbox_events (
  id UUID PRIMARY KEY,
  aggregatetype VARCHAR(120) NOT NULL,
  aggregateid VARCHAR(120) NOT NULL,
  type VARCHAR(120) NOT NULL,
  payload JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

Nota: en modo CDC puedes emitir `INSERT` en `outbox_events` y eliminar la fila en la misma transacción (Debezium captura el evento `c` del WAL del `INSERT` y la tabla se mantiene prácticamente vacía sin acumular basura).

> **Trampa común:** olvidar crear el *replication slot* con límite máximo de tamaño (`max_slot_wal_keep_size` en PostgreSQL). Si Debezium queda apagado varios días, PostgreSQL retendrá archivos WAL indefinidamente hasta llenar por completo el disco del servidor primario.

#### Ejercicio verificable 2
En PostgreSQL usando CDC con Debezium, ¿qué parámetro de configuración acota cuánto WAL puede retener un replication slot si el consumidor CDC se cae durante mucho tiempo, evitando llenar el disco?

**Respuesta esperada:** max_slot_wal_keep_size
</details>

### Tema 3: Trazabilidad distribuida y pruebas de caos en mensajería · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- propagar el contexto OpenTelemetry / W3C (`traceparent`, `baggage`) dentro de las cabeceras del broker;
- diferenciar enlaces (*Span Links*) de relaciones padre-hijo en lotes (*batch consumers*);
- escribir pruebas automatizadas que inyecten duplicación, reordenamiento y caídas de red entre productor y consumidor.

> **Problema real:** un cliente tarda 18 segundos en recibir la confirmación de compra; tu traza HTTP termina en `202 Accepted` a los 40 ms y pierdes por completo el rastro de los cuatro consumidores asíncronos posteriores que tardaron 17.9 segundos.

> **Modelo mental:** el contexto HTTP muere al enviar la respuesta, pero un sistema basado en eventos continúa en background. Inyectar `traceparent` en los headers del mensaje une la petición síncrona original con todos los spans asíncronos posteriores bajo el mismo `trace_id`.

#### Cómo funciona

```mermaid
flowchart LR
  API["API POST /ordenes (trace_id=abc)"] -->|"inject headers: traceparent"| Kafka["Kafka Message"]
  Kafka -->|"extract headers"| C1["Consumer Inventario (trace_id=abc)"]
  C1 -->|"OpenTelemetry Collector"| Trace["Árbol unificado de latencia"]
```

Desde el borde `POST /ordenes` (`trace_id=abc`), la API inyecta la cabecera W3C `traceparent` (`version-traceId-parentSpanId-flags`) en los headers del mensaje publicado a **Kafka** antes de devolver `202 Accepted`. Al leerlo de forma asíncrona, `Consumer Inventario` extrae `traceparent` para continuar bajo el mismo `trace_id=abc` (o enlazando múltiples mensajes con *Span Links* en lotes) y reporta sus spans al **OpenTelemetry Collector**. El resultado es un único árbol de latencia de extremo a extremo que revela qué consumidor asíncrono provocó el retraso oculto tras la respuesta HTTP.

#### Glosario del tema
- **`traceparent`:** cabecera estándar W3C Trace Context que transporta `version-traceId-parentSpanId-flags` a través de HTTP o mensajería.
- **Span Link:** vínculo no estrictamente jerárquico utilizado cuando un consumidor procesa en lote mensajes provenientes de múltiples trazas independientes.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Implementa un adaptador mínimo de inyección y extracción de contexto W3C para cabeceras de mensajería:

```ts
export function validarTraceparent(header?: string): string | null {
  if (!header) return null;
  const formatoW3C = /^00-[0-9a-f]{32}-[0-9a-f]{16}-0[01]$/;
  return formatoW3C.test(header) ? header : null;
}

// Simulación de prueba de caos en memoria: entrega duplicada y fuera de orden
export async function entregarConCaos<T>(items: T[], entregar: (item: T) => Promise<void>) {
  const desordenados = [...items].reverse();
  for (const item of desordenados) {
    await entregar(item); // primera entrega
    await entregar(item); // duplicado forzado para probar idempotencia
  }
}
```

> **Trampa común:** probar consumidores asíncronos solo con "camino feliz" enviando un mensaje limpio una sola vez en tests unitarios. Si no simulas entrega duplicada (`deliver twice`) y desorden parcial en tu suite, descubrirás los bugs de concurrencia directamente en producción.

#### Ejercicio verificable 3
¿Cuál es el nombre exacto de la cabecera estándar W3C usada por OpenTelemetry para transportar el `trace_id` y `span_id` dentro de mensajes o peticiones HTTP?

**Respuesta esperada:** traceparent
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra la vertical completa de mensajería profesional:
- Diseña una tabla `outbox_events` para CDC y una máquina de estados Saga de al menos 4 pasos con compensación idempotente;
- Propaga `traceparent` en las cabeceras de cada evento emitido;
- Ejecuta la batería de prueba `entregarConCaos` demostrando que el estado final converge sin corrupción ante duplicados ni reordenamientos.
