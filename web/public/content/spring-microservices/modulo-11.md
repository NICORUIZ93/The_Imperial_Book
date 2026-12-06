# Módulo 11: Sagas, compensaciones y evolución de contratos

> **De dónde venimos:** En el [Módulo 10: Outbox e idempotencia](/curso/spring-microservices/10) dejaste listo en `~/labs/spring-microservices/aurora-spring-ms`: *Flujo completo Outbox en pedidos-service + conector Debezium + consumidor idempotente en pagos-service*. Seguimos trabajando dentro de **la misma carpeta `~/labs/spring-microservices/aurora-spring-ms`** de **Tienda Aurora Microservicios (aurora-ms)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Ruta Spring · Sagas, compensaciones y evolución de contratos**.

## Aprende construyendo

### Tema 1: Sagas: orquestación vs coreografía y diseño de compensaciones · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- coordinar un flujo que cruza `pedidos`, `inventario` y `pagos` mediante transacciones locales encadenadas (Saga)
- implementar la acción compensatoria (`liberarStock` + `cancelarPedido`) cuando el paso de pago falla
- elegir entre coreografía (flujos de 2–3 pasos simples) y orquestación (flujos de 4+ pasos con trazabilidad central)

> **Antes de empezar:** Si `pedidos-service` reserva stock y luego `pagos-service` rechaza la tarjeta, ya hiciste commit del stock en otro servicio: no existe `ROLLBACK` mágico, necesitas una **transacción compensatoria** explícita.

> **Problema real:** Un pago falla tras reservar 5 unidades en inventario; sin compensación el stock queda retenido para siempre y nadie más puede comprar.

> **Modelo mental:** Una **Saga** es reservar un viaje con vuelo y hotel por separado: si el hotel rechaza el pago, no retrocedes el tiempo; ejecutas una **compensación** (cancelar el vuelo ya reservado) para volver a un estado consistente de negocio.

#### Cómo funciona

```mermaid
flowchart LR
  S1["1. Pedido PENDIENTE"] --> S2["2. Reservar Stock"]
  S2 --> S3{"3. Cobrar Pago"}
  S3 -->|"Aprobado"| Ok["4. Pedido CONFIRMADO"]
  S3 -->|"Rechazado"| Comp["Compensación: Liberar Stock + Pedido CANCELADO"]
```

1. **Definir un estado intermedio explícito (`PENDIENTE_PAGO`):** Hace visible la consistencia eventual (el cliente nunca ve «Confirmado» antes de completar la saga).
2. **Diseñar compensación por cada paso reversible:** `reservarStock` <-> `liberarStock`; el pago rechazado dispara la compensación hacia atrás.
3. **Hacer idempotente la compensación:** Si `liberarStock(pedidoId)` llega dos veces, solo libera las unidades una sola vez.

#### Glosario del tema
- **Saga:** Secuencia de transacciones locales en distintos servicios coordinadas por eventos o un orquestador, con transacciones compensatorias ante fallo.
- **Transacción compensatoria:** Operación semántica inversa (`liberarStock`, `reembolsarPago`) que deshace el efecto de un paso previo ya confirmado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/spring-microservices/aurora-spring-ms` · Archivo que creas o editas ahora: `pedidos-service/src/main/java/com/aurora/pedidos/PedidoSagaOrquestador.java` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/spring-microservices/aurora-spring-ms`: `catalogo-service/build.gradle.kts` · Comando para probarlo: `./gradlew compileJava`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p pedidos-service/src/main/java/com/aurora/pedidos
```

**Paso 2 — Escribe `pedidos-service/src/main/java/com/aurora/pedidos/PedidoSagaOrquestador.java`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```java
package com.aurora.pedidos;

import java.util.UUID;

public class PedidoSagaOrquestador {
    public enum EstadoSaga { PENDIENTE_PAGO, STOCK_RESERVADO, CONFIRMADO, CANCELADO }

    public record DecisionSaga(EstadoSaga nuevoEstado, String comandoSiguiente) {}

    public DecisionSaga alRecibirResultadoPago(UUID pedidoId, boolean pagoAprobado) {
        if (pagoAprobado) {
            return new DecisionSaga(EstadoSaga.CONFIRMADO, "EMITIR_GUIA_ENVIO:" + pedidoId);
        }
        return new DecisionSaga(EstadoSaga.CANCELADO, "COMPENSAR_LIBERAR_STOCK:" + pedidoId);
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
./gradlew compileJava
```

La lógica de decisión de la Saga es una función pura 100 % testeable: si `pagoAprobado` es `false`, transiciona a `CANCELADO` y emite el comando compensatorio `COMPENSAR_LIBERAR_STOCK`.

> **Salida esperada:**
> ```text
> BUILD SUCCESSFUL
> ```

> **Trampa común:** Creer que la compensación borra el registro de la base de datos: en auditoría y contabilidad jamás borras el pedido; transicionas su estado a `CANCELADO` con motivo.

> **Si algo falla:**
> - **¿Coreografía u orquestación?** Si tienes más de 3 servicios implicados y reglas condicionales, un orquestador explícito evita el «pinball de eventos» imposible de rastrear.

> **Dudas frecuentes:**
> - *¿Qué pasa si la compensación misma falla temporalmente?* Los pasos compensatorios deben ser idempotentes y reintentables hasta tener éxito (respaldados por Outbox + DLT).

#### Ejercicio verificable 1
En una Saga `Pedido -> Reservar Stock -> Cobrar Pago`, ¿qué acción compensatoria debe dispararse si falla el cobro?

**Respuesta esperada:** Liberar el stock previamente reservado y marcar el pedido como CANCELADO

</details>

### Tema 2: Evolución de contratos sin caídas: Expand & Contract en HTTP y eventos · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- aplicar el patrón **Expand & Contract** en 3 fases para renombrar campos en APIs o eventos Kafka sin despliegues coordinados
- garantizar compatibilidad hacia atrás (*backward*) y hacia adelante (*forward*) durante rolling updates
- configurar `DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES = false` para tolerar nuevos campos opcionales

> **Antes de empezar:** En microservicios dos versiones distintas de `pedidos-service` y `pagos-service` SIEMPRE conviven en producción durante un despliegue rodante.

> **Problema real:** Renombras `montoCentavos` a `importeCentavos` en `PedidoCreadoEvent` en un solo commit: `pagos-service` falla al deserializar los eventos nuevos y pierde cobros.

> **Modelo mental:** **Expand & Contract** es construir el puente nuevo al lado del viejo: (1) **Expand** — emites ambos campos (`montoCentavos` y `importeCentavos`), (2) migras todos los consumidores al campo nuevo, (3) **Contract** — retiras el campo viejo cuando ya nadie lo lee.

#### Cómo funciona

```mermaid
flowchart LR
  F1["1. Expand: emitir montoCentavos + importeCentavos"] --> F2["2. Migrar todos los consumidores a importeCentavos"]
  F2 --> F3["3. Contract: retirar montoCentavos con seguridad"]
```

1. **Tolerar propiedades desconocidas:** Configura Jackson para ignorar campos nuevos que un consumidor antiguo aún no conoce.
2. **Nunca cambiar el tipo de un campo existente:** Si `precio` era `long`, no lo conviertas en `String`; añade un campo nuevo.
3. **Medir tráfico viejo antes de retirar:** Verifica en métricas que ningún cliente consume la versión antigua antes de la fase Contract.

#### Glosario del tema
- **Expand & Contract:** Estrategia de migración en tres pasos (añadir nuevo junto al viejo -> migrar consumidores -> borrar viejo) para evolucionar contratos y esquemas sin tiempo de inactividad.
- **Compatibilidad *backward*:** Un consumidor nuevo puede leer mensajes/datos producidos por una versión anterior del productor.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/spring-microservices/aurora-spring-ms` · Archivo que creas o editas ahora: `pedidos-service/src/main/java/com/aurora/pedidos/PedidoEventoV2.java` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/spring-microservices/aurora-spring-ms`: `catalogo-service/build.gradle.kts` · Comando para probarlo: `./gradlew compileJava`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p pedidos-service/src/main/java/com/aurora/pedidos
```

**Paso 2 — Escribe `pedidos-service/src/main/java/com/aurora/pedidos/PedidoEventoV2.java`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```java
package com.aurora.pedidos;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.util.UUID;

@JsonIgnoreProperties(ignoreUnknown = true)
public record PedidoEventoV2(
    UUID eventId,
    UUID pedidoId,
    long montoCentavos,   // campo v1 mantenido durante fase Expand
    long importeCentavos, // campo v2 nuevo
    String moneda         // nuevo campo opcional con valor por defecto "USD"
) {
    public static PedidoEventoV2 crear(UUID eventId, UUID pedidoId, long centavos, String moneda) {
        return new PedidoEventoV2(eventId, pedidoId, centavos, centavos, moneda != null ? moneda : "USD");
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
./gradlew compileJava
```

Durante toda la fase Expand, los consumidores viejos leen `montoCentavos` y los nuevos leen `importeCentavos` y `moneda` sin fallos ni despliegues sincronizados.

> **Salida esperada:**
> ```text
> BUILD SUCCESSFUL
> ```

> **Trampa común:** Hacer despliegues *big-bang* coordinados donde 4 equipos tienen que desplegar al mismo minuto para que un cambio de campo no rompa el sistema.

> **Si algo falla:**
> - **`UnrecognizedPropertyException` en consumidor viejo:** Añade `@JsonIgnoreProperties(ignoreUnknown = true)` en los DTOs de entrada/eventos.

> **Dudas frecuentes:**
> - *¿Cómo automatizo la verificación de compatibilidad en Kafka?* Usando Schema Registry (Avro/Protobuf/JSON Schema) con modo `BACKWARD` o `FULL`.

#### Ejercicio verificable 2
¿Cuáles son las 3 fases del patrón Expand & Contract para renombrar un campo en un evento de microservicios sin caídas?

**Respuesta esperada:** 1. Expand (emitir campo nuevo junto al viejo), 2. Migrar todos los consumidores al nuevo, 3. Contract (eliminar el viejo)

</details>

### Tema 3: Reproceso seguro (Replay) desde DLT y prevención de efectos duplicados · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- diseñar un procedimiento operativo seguro para reprocesar eventos fallidos desde un Dead Letter Topic (DLT)
- evitar que un replay reenvíe correos masivos o cobre dos veces apoyándote en el patrón Inbox
- separar errores transitorios reprocesables de errores permanentes de negocio

> **Antes de empezar:** Tener un Dead Letter Topic (DLT) no sirve de nada si nadie sabe cómo inspeccionarlo y reprocesar los eventos una vez corregido el bug.

> **Problema real:** Se corrige un bug en `pagos-service`, se reprocesan los últimos 1,000 eventos de Kafka y se envían 900 correos duplicados a pedidos que ya habían funcionado bien.

> **Modelo mental:** El replay seguro combina dos cinturones de seguridad: (1) solo re-inyectas desde la DLT los eventos que realmente fallaron (no el tópico completo salvo proyecciones de lectura), y (2) el patrón Inbox descarta automáticamente cualquier `eventId` ya completado.

#### Cómo funciona

```mermaid
flowchart LR
  Dlt["aurora.pedidos.dlt"] --> Fix["1. Desplegar fix en pagos-service"]
  Fix --> Redrive["2. Redrive controlado a tópico principal"]
  Redrive --> Inbox["3. Inbox absorbe duplicados y procesa solo pendientes"]
```

1. **Inspeccionar headers de error en DLT:** Spring Kafka añade `kafka_dlt-exception-message` y `kafka_dlt-original-topic` a cada evento en DLT.
2. **Corregir primero la causa raíz:** Nunca reproceses la DLT antes de desplegar el fix, o volverán todos a caer en DLT.
3. **Acelerar de forma acotada (*rate-limited redrive*):** Reinyectar 50,000 mensajes de golpe puede tumbar la base de datos; hazlo por lotes controlados.

#### Glosario del tema
- **Redrive / Replay:** Re-inyección controlada de eventos fallidos desde la DLT o el log histórico para completar su procesamiento tras corregir un defecto.
- **Proyección de lectura:** Tabla desnormalizada construida a partir de eventos que puede reconstruirse desde cero mediante replay sin efectos externos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/spring-microservices/aurora-spring-ms` · Archivo que creas o editas ahora: `pagos-service/src/main/java/com/aurora/pagos/DltAuditor.java` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/spring-microservices/aurora-spring-ms`: `catalogo-service/build.gradle.kts` · Comando para probarlo: `./gradlew compileJava`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p pagos-service/src/main/java/com/aurora/pagos
```

**Paso 2 — Escribe `pagos-service/src/main/java/com/aurora/pagos/DltAuditor.java`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```java
package com.aurora.pagos;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.support.KafkaHeaders;
import org.springframework.messaging.handler.annotation.Header;
import org.springframework.stereotype.Component;

@Component
public class DltAuditor {
    private static final Logger log = LoggerFactory.getLogger(DltAuditor.class);

    public void registrarFalloDlt(
            String payload,
            @Header(name = KafkaHeaders.DLT_ORIGINAL_TOPIC, required = false) String topicoOrigen,
            @Header(name = KafkaHeaders.DLT_EXCEPTION_MESSAGE, required = false) String motivo) {
        log.error("Evento en DLT origen={} motivo={} payloadSize={}", topicoOrigen, motivo, payload.length());
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
./gradlew compileJava
```

Capturar `DLT_ORIGINAL_TOPIC` y `DLT_EXCEPTION_MESSAGE` te dice al instante qué falló sin volcar datos sensibles del payload entero.

> **Salida esperada:**
> ```text
> BUILD SUCCESSFUL
> ```

> **Trampa común:** Reprocesar a ciegas sin comprobar si el evento tiene efectos secundarios externos (emails/SMS/pagos) no protegidos por idempotencia.

> **Si algo falla:**
> - **Un evento en DLT nunca podrá procesarse (datos corruptos irreparables):** Archívalo fuera de la DLT con ticket de auditoría para mantener la DLT en `0`.

> **Dudas frecuentes:**
> - *¿Qué alerta debo poner sobre mis DLT?* Cualquier incremento (`messages > 0`) en un Dead Letter Topic debe generar una alerta de revisión operativa.

#### Ejercicio verificable 3
¿Por qué nunca debes ejecutar un *redrive* de la DLT antes de desplegar la corrección del bug en el consumidor?

**Respuesta esperada:** Porque todos los mensajes volverían a fallar de inmediato generando ruido y regresando a la DLT

</details>

> **Hacia dónde vamos:** Ya tienes listo *Máquina de estados de Saga Pedido -> Stock -> Pago con compensación automática ante rechazo de pago* dentro de `~/labs/spring-microservices/aurora-spring-ms`. En el [Módulo 12: K8s y entrega](/curso/spring-microservices/12) continuaremos sobre estos mismos archivos para avanzar a **Ruta Spring · Contenedores multi-stage, Kubernetes, Helm y Canary**.
