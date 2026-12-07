# Módulo 11: Sagas, compensaciones y evolución de contratos

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Sagas, compensaciones y evolución de contratos**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Sagas: orquestación vs coreografía y diseño de compensaciones**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Sagas, compensaciones y evolución de contratos**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Pasar de un monolito a microservicios intercambia llamadas en memoria por **llamadas de red no confiables** con latencia variable y fallos parciales. Por ello cada servicio debe ser dueño exclusivo de sus datos, protegerse con *timeouts*, *circuit breakers* y consistencia eventual (Sagas/Outbox) en lugar de transacciones distribuidas bloqueantes. En este módulo aplicas exactamente ese principio al trabajar con **Sagas, compensaciones y evolución de contratos**.

**Ficha conceptual (las 5 preguntas clave para Sagas, compensaciones y evolución de contratos):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Sagas, compensaciones y evolución de contratos** dentro de `spring-microservices`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Sagas, compensaciones y evolución de contratos** en proyectos de spring microservices. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `spring-microservices`. |
| **Por qué se aplica aquí** | Porque dominar **Sagas, compensaciones y evolución de contratos** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Sagas, compensaciones y evolución de contratos**. |


### Tema 1: Sagas: orquestación vs coreografía y diseño de compensaciones · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- coordinar un flujo que cruza `pedidos`, `inventario` y `pagos` mediante transacciones locales encadenadas (Saga)
- implementar la acción compensatoria (`liberarStock` + `cancelarPedido`) cuando el paso de pago falla
- elegir entre coreografía (flujos de 2–3 pasos simples) y orquestación (flujos de 4+ pasos con trazabilidad central)

**Problema real:** Un pago falla tras reservar 5 unidades en inventario; sin compensación el stock queda retenido para siempre y nadie más puede comprar.

**Modelo mental:** Una **Saga** es reservar un viaje con vuelo y hotel por separado: si el hotel rechaza el pago, no retrocedes el tiempo; ejecutas una **compensación** (cancelar el vuelo ya reservado) para volver a un estado consistente de negocio.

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

#### Conceptos clave
- **Saga:** Secuencia de transacciones locales en distintos servicios coordinadas por eventos o un orquestador, con transacciones compensatorias ante fallo.
- **Transacción compensatoria:** Operación semántica inversa (`liberarStock`, `reembolsarPago`) que deshace el efecto de un paso previo ya confirmado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

> **Trampa común:** Creer que la compensación borra el registro de la base de datos: en auditoría y contabilidad jamás borras el pedido; transicionas su estado a `CANCELADO` con motivo.

**Si algo falla:**
- **¿Coreografía u orquestación?** Si tienes más de 3 servicios implicados y reglas condicionales, un orquestador explícito evita el «pinball de eventos» imposible de rastrear.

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

**Problema real:** Renombras `montoCentavos` a `importeCentavos` en `PedidoCreadoEvent` en un solo commit: `pagos-service` falla al deserializar los eventos nuevos y pierde cobros.

**Modelo mental:** **Expand & Contract** es construir el puente nuevo al lado del viejo: (1) **Expand** — emites ambos campos (`montoCentavos` y `importeCentavos`), (2) migras todos los consumidores al campo nuevo, (3) **Contract** — retiras el campo viejo cuando ya nadie lo lee.

#### Cómo funciona

```mermaid
flowchart LR
  F1["1. Expand: emitir montoCentavos + importeCentavos"] --> F2["2. Migrar todos los consumidores a importeCentavos"]
  F2 --> F3["3. Contract: retirar montoCentavos con seguridad"]
```

1. **Tolerar propiedades desconocidas:** Configura Jackson para ignorar campos nuevos que un consumidor antiguo aún no conoce.
2. **Nunca cambiar el tipo de un campo existente:** Si `precio` era `long`, no lo conviertas en `String`; añade un campo nuevo.
3. **Medir tráfico viejo antes de retirar:** Verifica en métricas que ningún cliente consume la versión antigua antes de la fase Contract.

#### Conceptos clave
- **Expand & Contract:** Estrategia de migración en tres pasos (añadir nuevo junto al viejo -> migrar consumidores -> borrar viejo) para evolucionar contratos y esquemas sin tiempo de inactividad.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

> **Trampa común:** Hacer despliegues *big-bang* coordinados donde 4 equipos tienen que desplegar al mismo minuto para que un cambio de campo no rompa el sistema.

**Si algo falla:**
- **`UnrecognizedPropertyException` en consumidor viejo:** Añade `@JsonIgnoreProperties(ignoreUnknown = true)` en los DTOs de entrada/eventos.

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

**Problema real:** Se corrige un bug en `pagos-service`, se reprocesan los últimos 1,000 eventos de Kafka y se envían 900 correos duplicados a pedidos que ya habían funcionado bien.

**Modelo mental:** El replay seguro combina dos cinturones de seguridad: (1) solo re-inyectas desde la DLT los eventos que realmente fallaron (no el tópico completo salvo proyecciones de lectura), y (2) el patrón Inbox descarta automáticamente cualquier `eventId` ya completado.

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

#### Conceptos clave
- **Redrive / Replay:** Re-inyección controlada de eventos fallidos desde la DLT o el log histórico para completar su procesamiento tras corregir un defecto.
- **Proyección de lectura:** Tabla desnormalizada construida a partir de eventos que puede reconstruirse desde cero mediante replay sin efectos externos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

**Trampa común:** Reprocesar a ciegas sin comprobar si el evento tiene efectos secundarios externos (emails/SMS/pagos) no protegidos por idempotencia.

**Si algo falla:**
- **Un evento en DLT nunca podrá procesarse (datos corruptos irreparables):** Archívalo fuera de la DLT con ticket de auditoría para mantener la DLT en `0`.

#### Ejercicio verificable 3
¿Por qué nunca debes ejecutar un *redrive* de la DLT antes de desplegar la corrección del bug en el consumidor?

**Respuesta esperada:** Porque todos los mensajes volverían a fallar de inmediato generando ruido y regresando a la DLT

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Sagas: orquestación vs coreografía y diseño de compensaciones**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Sagas, compensaciones y evolución de contratos** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un evento de dominio se publica en Kafka fuera de la transacción de base de datos sin patrón *Outbox*, quedando inconsistente si falla el broker.

#### Procedimiento recomendado antes de programar (Sagas, compensaciones y evolución de contratos)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Sagas, compensaciones y evolución de contratos** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Sagas, compensaciones y evolución de contratos** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Una API REST robusta valida esquemas de entrada en el borde (DTOs), separa controladores HTTP de la lógica de dominio/servicios, mapea errores a códigos HTTP semánticos (`400`, `404`, `409`, `500`) y evita filtrar detalles internos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Envía peticiones de prueba (válida e inválida) verificando código de estado HTTP, *payload* JSON y cabeceras.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Sagas, compensaciones y evolución de contratos** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Sagas, compensaciones y evolución de contratos** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Sagas, compensaciones y evolución de contratos** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Sagas, compensaciones y evolución de contratos** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 10](/curso/spring-microservices/10) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 12](/curso/spring-microservices/12).
