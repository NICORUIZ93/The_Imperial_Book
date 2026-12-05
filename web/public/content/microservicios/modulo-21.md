# Módulo 21 · Consistencia distribuida en Tienda Aurora

Cuando un proceso de negocio cruza servicios y bases de datos, no hay transacción ACID global simple. Tienda Aurora necesita crear un pedido que reserve stock, cobre el pago y notifique al cliente. Si el pago falla después de reservar, hay que compensar. Este módulo cubre outbox, CDC, sagas, idempotencia real y por qué 2PC suele ser una mala elección en microservicios.

**Objetivos del módulo:** implementar **Transactional Outbox + Debezium CDC** sin escrituras duales, orquestar **Sagas con compensaciones idempotentes**, distinguir la ilusión del `exactly-once` de broker frente a la idempotencia real en aplicación y entender por qué evitar **2PC/XA** en microservicios.

## Proyecto desde cero: tienda-aurora-consistency

#### Prerrequisitos

```bash
java -version    # JDK 25+
gradle --version # Gradle 9.x
docker --version  # Docker 24+ (para PostgreSQL, Kafka, Debezium)
```

#### Estructura del proyecto

```text
tienda-aurora-consistency/
├── build.gradle.kts
├── settings.gradle.kts
├── docker-compose.yml
├── orders-service/
│   ├── build.gradle.kts
│   └── src/main/java/com/aurora/orders/
│       ├── OrdersApplication.java
│       ├── domain/Order.java
│       ├── domain/OrderCreated.java
│       └── outbox/OutboxEvent.java
├── billing-service/
│   ├── build.gradle.kts
│   └── src/main/java/com/aurora/billing/
│       ├── BillingApplication.java
│       └── consumer/OrderCreatedConsumer.java
└── inventory-service/
    ├── build.gradle.kts
    └── src/main/java/com/aurora/inventory/
        ├── InventoryApplication.java
        └── saga/InventorySaga.java
```

#### build.gradle.kts (raíz)

```kotlin
plugins {
    java
    id("org.springframework.boot") version "4.0.0" apply false
    id("io.spring.dependency-management") version "1.1.7" apply false
}

subprojects {
    apply(plugin = "java")
    java { toolchain { languageVersion = JavaLanguageVersion.of(25) } }
    repositories { mavenCentral() }
    dependencies {
        implementation("org.springframework.boot:spring-boot-starter-web")
        implementation("org.springframework.boot:spring-boot-starter-data-jpa")
        implementation("org.postgresql:postgresql")
        testImplementation("org.springframework.boot:spring-boot-starter-test")
    }
}
```

#### settings.gradle.kts

```kotlin
rootProject.name = "tienda-aurora-consistency"
include("orders-service", "billing-service", "inventory-service")
```

#### docker-compose.yml

```yaml
services:
  postgres:
    image: postgres:16
    environment:
      POSTGRES_DB: aurora
      POSTGRES_USER: aurora
      POSTGRES_PASSWORD: aurora
    ports:
      - "5432:5432"

  kafka:
    image: apache/kafka:3.9.0
    ports:
      - "9092:9092"
    environment:
      KAFKA_NODE_ID: 1
      KAFKA_PROCESS_ROLES: broker,controller
      KAFKA_LISTENERS: PLAINTEXT://:9092,CONTROLLER://:9093
      KAFKA_ADVERTISED_LISTENERS: PLAINTEXT://localhost:9092
      KAFKA_CONTROLLER_LISTENER_NAMES: CONTROLLER
      KAFKA_LISTENER_SECURITY_PROTOCOL_MAP: CONTROLLER:PLAINTEXT,PLAINTEXT:PLAINTEXT
      KAFKA_CONTROLLER_QUORUM_VOTERS: 1@kafka:9093
      KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: 1
```

### Tema 1: Transactional Outbox y CDC con Debezium · Avanzado · 150 min

> **Problema real:** Al crear un pedido, `orders-service` ejecuta `INSERT INTO orders` y justo después llama a `kafka.send(...)`. Si Kafka falla tras el commit SQL, el pedido existe sin evento; si `send` ocurre antes y PostgreSQL hace rollback, propagaste un evento fantasma.

> **Modelo mental:** Guarda la entidad de negocio y una fila `outbox_events` **juntas dentro de la misma transacción ACID local de PostgreSQL**. Un relay o **Debezium CDC** (leyendo el Write-Ahead Log) publica posteriormente hacia Kafka con garantía de entrega al menos una vez.

<details>
<summary>Capa 1: Versión esencial — Flujo atómico Outbox + Relay</summary>

```java
import java.util.*;

public class OutboxExample {
    static class Db {
        final List<String> orders = new ArrayList<>();
        final List<String> outbox = new ArrayList<>();
    }

    static void createOrder(Db db, String orderId) {
        db.orders.add(orderId);
        db.outbox.add("OrderCreated:" + orderId);
    }

    static int relay(Db db, List<String> published) {
        published.addAll(db.outbox);
        int n = db.outbox.size();
        db.outbox.clear();
        return n;
    }

    public static void main(String[] args) {
        Db db = new Db();
        List<String> published = new ArrayList<>();
        createOrder(db, "o1");
        System.out.println("outbox-before-relay=" + db.outbox.size());
        System.out.println("relay-sent=" + relay(db, published));
        System.out.println("outbox-after-relay=" + db.outbox.size());
        System.out.println("published=" + published);
    }
}
```

```bash
javac OutboxExample.java
java OutboxExample
```

Salida esperada:

```text
outbox-before-relay=1
relay-sent=1
outbox-after-relay=0
published=[OrderCreated:o1]
```

El error más común es hacer dual write fuera de transacción o asumir que Outbox elimina duplicados:

</details>

<details>
<summary>Capa 2: Profundización profesional — Debezium CDC vs Polling y limpieza</summary>

- Con **Debezium** leyendo el WAL PostgreSQL (`logical replication`), evitas sobrecargar `outbox_events` con `SELECT` repetidos cada segundo y obtienes latencia de milisegundos.
- Si implementas polling propio, usa `SELECT ... FOR UPDATE SKIP LOCKED` y rota/purga filas antiguas o particiones por fecha para que la tabla outbox no degrade por bloat MVCC.

</details>

> **Trampa común:** Hacer `kafkaTemplate.send(...).get()` bloqueante dentro de un `@Transactional`: retienes conexiones Hikari abiertas mientras la red hacia Kafka puede tardar segundos o fallar tras ya haber hecho commit o antes de completarlo.

#### Glosario del tema

- **CDC (Change Data Capture)**: lectura continua de cambios confirmados directamente desde el log de transacciones de base de datos (WAL en PostgreSQL) mediante Debezium.
- **Dual Write**: escritura paralela no atómica hacia BD y broker capaz de dejar ambos sistemas divergentes ante fallos parciales.

#### Ejercicio verificable

¿Por qué un conector Debezium CDC sobre tabla Outbox sigue requiriendo consumidores idempotentes en Kafka?

<details>
<summary>Ver solución comentada</summary>

Porque ante reinicios de Kafka Connect antes de hacer commit del LSN/offset leído, Debezium reenviará los últimos registros del WAL hacia Kafka (**at-least-once**); cada consumidor necesita deduplicar por `eventId`.

</details>

### Tema 2: Sagas orquestadas y coreografiadas · Avanzado · 120 min

> **Problema real:** Un checkout distribuye pasos en `pedidos`, `inventario` y `pagos`. Al rechazarse la tarjeta después de reservar stock, sin coordinación inversa las unidades quedan bloqueadas eternamente como falsos agotados.

> **Modelo mental:** Una **Saga** sustituye la imposible transacción ACID global entre microservicios por una serie de **transacciones locales** acompañadas de **acciones compensatorias** ejecutadas en orden inverso ante un fallo irrecuperable.

<details>
<summary>Capa 1: Versión esencial — Orquestación vs Coreografía y `SagaPedido.java` completo</summary>

Compensar no es retroceder el tiempo. Cancelar un pedido no lo borra: lo deja en estado `CANCELADO`, y durante la saga otros pueden ver estados intermedios (un pedido `PENDIENTE` con stock reservado). Por eso una saga ofrece **consistencia eventual**, no la atomicidad de una transacción ACID.

Hay dos formas de coordinar los pasos:

| | Orquestación | Coreografía |
|---|---|---|
| Quién decide el siguiente paso | Un orquestador central que guarda el estado de la saga | Cada servicio, al escuchar el evento del anterior |
| Dónde se ve el flujo | En un solo lugar (el orquestador) | Repartido entre los servicios |
| Ventaja | Fácil de seguir, probar y cambiar | Sin punto central; servicios más desacoplados |
| Riesgo | El orquestador concentra lógica | Con muchos pasos, nadie ve el flujo completo y aparecen ciclos de eventos |
| Cuándo | Flujos de 3+ pasos con compensaciones | Flujos cortos, de 2–3 pasos |

## Ejemplo mínimo

Un orquestador en Java puro: cada `Paso` une una acción con su compensación, y el orquestador apila los pasos completados para deshacerlos en orden inverso si alguno falla.

**Archivo:** `SagaPedido.java`

```java
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class SagaPedido {

    /** Un paso de la saga: una transacción local y la acción que la compensa. */
    record Paso(String nombre, Runnable accion, Runnable compensacion) {}

    static class Pedidos {
        final Map<String, String> estado = new HashMap<>();
        void crear(String id)    { estado.put(id, "PENDIENTE"); }
        void confirmar(String id) { estado.put(id, "CONFIRMADO"); }
        void cancelar(String id)  { estado.put(id, "CANCELADO"); }
    }

    static class Inventario {
        private final Map<String, Integer> stock = new HashMap<>(Map.of("TEC-1042", 5));
        private final Map<String, String> reservas = new HashMap<>();

        void reservar(String pedido, String sku) {
            int disponible = stock.get(sku);
            if (disponible == 0) throw new IllegalStateException("sin stock de " + sku);
            stock.put(sku, disponible - 1);
            reservas.put(pedido, sku);
        }

        /** Idempotente: liberar dos veces la misma reserva devuelve una sola unidad. */
        void liberar(String pedido) {
            String sku = reservas.remove(pedido);
            if (sku != null) stock.merge(sku, 1, Integer::sum);
        }

        int disponible(String sku) { return stock.get(sku); }
    }

    static class Pagos {
        private final boolean tarjetaRechazada;
        Pagos(boolean tarjetaRechazada) { this.tarjetaRechazada = tarjetaRechazada; }
        void cobrar(String pedido) {
            if (tarjetaRechazada) throw new IllegalStateException("pago rechazado");
        }
        void reembolsar(String pedido) { }
    }

    static class Orquestador {
        final List<String> registro = new ArrayList<>();

        boolean ejecutar(List<Paso> pasos) {
            Deque<Paso> hechos = new ArrayDeque<>();
            for (Paso paso : pasos) {
                try {
                    paso.accion().run();
                    hechos.push(paso);
                    registro.add("ok          " + paso.nombre());
                } catch (RuntimeException e) {
                    registro.add("falla       " + paso.nombre() + " (" + e.getMessage() + ")");
                    while (!hechos.isEmpty()) {           // orden inverso
                        Paso hecho = hechos.pop();
                        hecho.compensacion().run();
                        registro.add("compensado  " + hecho.nombre());
                    }
                    return false;
                }
            }
            return true;
        }
    }

    static void comprar(String pedido, boolean tarjetaRechazada) {
        var pedidos = new Pedidos();
        var inventario = new Inventario();
        var pagos = new Pagos(tarjetaRechazada);
        var saga = new Orquestador();

        boolean exito = saga.ejecutar(List.of(
            new Paso("crear pedido",   () -> pedidos.crear(pedido),                  () -> pedidos.cancelar(pedido)),
            new Paso("reservar stock", () -> inventario.reservar(pedido, "TEC-1042"), () -> inventario.liberar(pedido)),
            new Paso("cobrar pago",    () -> pagos.cobrar(pedido),                   () -> pagos.reembolsar(pedido))
        ));
        if (exito) pedidos.confirmar(pedido);

        System.out.println("== " + pedido + (tarjetaRechazada ? " (tarjeta rechazada)" : ""));
        saga.registro.forEach(linea -> System.out.println("  " + linea));
        System.out.println("  pedido: " + pedidos.estado.get(pedido)
                + " | stock TEC-1042: " + inventario.disponible("TEC-1042"));

        if (!exito) {
            inventario.liberar(pedido);   // llega un reintento duplicado de la compensación
            System.out.println("  compensación repetida, stock: " + inventario.disponible("TEC-1042"));
        }
    }

    public static void main(String[] args) {
        comprar("P-1", false);
        comprar("P-2", true);
    }
}
```

```text
$ java SagaPedido.java
== P-1
  ok          crear pedido
  ok          reservar stock
  ok          cobrar pago
  pedido: CONFIRMADO | stock TEC-1042: 4
== P-2 (tarjeta rechazada)
  ok          crear pedido
  ok          reservar stock
  falla       cobrar pago (pago rechazado)
  compensado  reservar stock
  compensado  crear pedido
  pedido: CANCELADO | stock TEC-1042: 5
  compensación repetida, stock: 5
```

En P-2 el pago falla. El orquestador compensa primero la reserva y después el pedido, en orden inverso, y el stock vuelve a 5. La última línea simula que la compensación llega dos veces: el stock sigue en 5 porque `liberar` es idempotente.

## Cómo funciona por dentro

En producción el orquestador no llama métodos: publica **comandos** y escucha **eventos** en un broker como Kafka, y guarda el estado de cada saga en su propia tabla para retomarla si se reinicia. Una transferencia bancaria con orquestador se ve así:

```mermaid
sequenceDiagram
  participant C as Cliente
  participant O as Orquestador
  participant K as Kafka
  participant Cu as Cuentas
  participant Op as Operaciones
  C->>O: transferir 200 €
  O->>O: guarda saga (INICIADA)
  O->>K: transferencia.iniciada
  K->>Cu: debitar origen
  Cu->>K: cuenta.origen.debitada
  K->>Op: acreditar destino
  Op--xK: transferencia.fallida
  K->>O: fallo en acreditación
  O->>K: compensar: devolver importe
  K->>Cu: reembolsar origen
  Cu->>K: compensacion.ejecutada
  O->>C: transferencia fallida, dinero devuelto
```

La tabla de la saga es lo que permite sobrevivir a caídas: si el orquestador se reinicia a mitad, lee el último estado guardado y continúa o compensa.

</details>

<details>
<summary>Capa 2: Profundización profesional — Reglas críticas y casos límite de Sagas</summary>

- **Aislamiento ausente (`lack of isolation`)**: mientras una saga está en curso, otros clientes leen cambios ya confirmados localmente (`PENDIENTE` / stock descontado). Maneja estados explícitos (`RESERVADO_PENDIENTE_PAGO`) o reservas temporales con TTL (leases).
- **Pasos no compensables**: envía emails o notificaciones al final después de cruzar el punto de no retorno (*pivot transaction*).

</details>

> **Trampa común:** Programar compensaciones que no toleran reintentos idempotentes o guardar la máquina de estados de la saga solo en variables en RAM del orquestador sin persistencia SQL.

#### Glosario del tema

- **Orquestación vs Coreografía**: modelo con coordinador central con estado propio frente a modelo descentralizado donde cada servicio escucha y reacciona a eventos.
- **Compensación en orden inverso**: ejecución semántica contraria ($T_n^{-1} \dots T_1^{-1}$) cuando falla un paso intermedio antes de alcanzar el punto pivote.

#### Ejercicio verificable

¿Cuál es la respuesta en el bloque siguiente si falla la reserva de stock en lugar del pago dentro de `SagaPedido.java`?

<details>
<summary>Ver solución comentada</summary>

Solo se compensa el paso previo ejecutado (`cancelar(pedido)` en orden inverso). Como ni el cobro ni la reserva llegaron a confirmarse exitosamente en `hechos`, no se ejecuta `reembolsar` ni `liberar`.

</details>

## Reglas y casos límite

- **Toda compensación debe ser idempotente.** Con mensajería «al menos una vez», el mismo comando puede llegar dos veces. Usa el id del pedido como clave, como hace `liberar`.
- **Una compensación también puede fallar.** Se reintenta con backoff; si se agotan los reintentos, la saga queda en un estado que requiere intervención humana, con alerta. Nunca se ignora en silencio.
- **Hay pasos que no se compensan.** Un correo enviado no se «des-envía». Esos pasos van al final, después del último que puede fallar; en el ejemplo, la confirmación al cliente se envía solo si el pago pasó.
- **Publica eventos con Outbox (Tema 1).** Si el servicio guarda en su base de datos y luego cae antes de publicar el evento, la saga se queda colgada.

> **Advertencia.** Una saga no aísla: entre la reserva y el pago, otro proceso puede leer el stock ya descontado. Si eso importa al negocio, se añade un estado explícito (`RESERVADO_PENDIENTE_PAGO`) que los demás procesos sepan interpretar.

## Compruébalo

1. En `SagaPedido`, haz que falle la reserva de stock en lugar del pago. ¿Qué pasos se compensan? Predícelo y ejecútalo.
2. Quita la comprobación `if (sku != null)` de `liberar` y repite la compensación duplicada. ¿Qué número muestra el stock y por qué es un error de negocio?
3. ¿Coreografía u orquestación para una transferencia con débito, crédito, antifraude y notificación? Justifícalo con la tabla del Concepto.

### Tema 3: Idempotencia real y el mito del `exactly-once` · Avanzado · 120 min

> **Problema real:** Un equipo activa transacciones `exactly-once` en su consumidor Kafka asumiendo cero cobros duplicados, pero ante un reinicio parcial entre escritura PostgreSQL y pasarela HTTP el usuario sufre dos cargos en su tarjeta.

> **Modelo mental:** En arquitecturas heterogéneas (Kafka + PostgreSQL + Stripe/SMTP), la entrega efectiva siempre es **at-least-once**. Solo logras **efecto efectivo único** combinando idempotencia por clave estable (`eventId` en tabla `inbox_events`) en el consumidor dentro de la transacción SQL local.

<details>
<summary>Capa 1: Versión esencial — Patrón Dedup / Inbox Ledger en Java</summary>

```java
import java.util.*;

public class ExactlyOnceExample {
  record PaymentEvent(String eventId, String orderId, int amount) {}

  static class PaymentProcessor {
    private final Set<String> dedup = new HashSet<>();
    private final List<String> ledger = new ArrayList<>();

    String process(PaymentEvent e) {
      if (!dedup.add(e.eventId())) return "duplicate-ignored";
      ledger.add("charge:" + e.orderId() + ":" + e.amount());
      return "applied";
    }

    int ledgerSize() { return ledger.size(); }
  }

  public static void main(String[] args) {
    PaymentProcessor p = new PaymentProcessor();
    PaymentEvent e = new PaymentEvent("evt-1", "ord-1", 100);
    System.out.println("first=" + p.process(e));
    System.out.println("retry=" + p.process(e));
    System.out.println("ledger-size=" + p.ledgerSize());
  }
}
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Por qué el Inbox vive en la misma BD del negocio</summary>

Si la tabla `inbox_events(event_id PRIMARY KEY)` reside en el **mismo esquema PostgreSQL** que `ledger`/`orders`, insertar `event_id` y aplicar la mutación comparten una única transacción ACID atómica: nunca hay ventana donde aplicas el cobro pero fallas al registrar deduplicación.

</details>

> **Trampa común:** Deshabilitar deduplicación en código tras leer en blogs que Kafka soporta `isolation.level=read_committed`: el broker solo garantiza atomicidad Kafka->Kafka, no Kafka->Postgres/REST.

#### Glosario del tema

- **Inbox Table**: tabla relacional en el servicio consumidor con clave única sobre `eventId` que descarta mensajes reentregados en la misma transacción de actualización.
- **Effectively-once**: resultado percibido equivalente a "una sola vez" obtenido sumando entrega *at-least-once* + consumidor idempotente.

#### Ejercicio verificable

¿Por qué insertar el `eventId` en `inbox_events` dentro de la misma `@Transactional` del cambio de negocio es superior a marcar un booleano `Set` en memoria RAM?

<details>
<summary>Ver solución comentada</summary>

Primero, sobrevive a reinicios y escala horizontal entre múltiples pods compartiendo PostgreSQL; segundo, si la actualización de negocio hace rollback por cualquier excepción SQL, la inserción en `inbox_events` también revierte permitiendo un reintento válido posterior.

</details>

### Tema 4: Por qué evitar 2PC (Two-Phase Commit) en microservicios · Avanzado · 90 min

> **Problema real:** Para mantener consistencia síncrona estricta entre tres microservicios remotos, un equipo configura transacciones distribuidas XA / 2PC: la latencia p99 se triplica por locks largos de red y cuando el coordinador cae todos los servicios quedan bloqueados esperando sin poder procesar nuevas ventas.

> **Modelo mental:** **2PC** es una votación unánime donde cada participante mantiene bloqueadas sus filas de base de datos durante el tráfico de red del protocolo (`prepare -> commit`). Escala fatal en sistemas distribuidos modernos y reduce drásticamente la disponibilidad; sustitúyelo por **transacciones locales ACID** dentro de cada servicio unidas por **Outbox + Sagas**.

<details>
<summary>Capa 1: Versión esencial — Árbol de decisión 2PC vs Outbox/Saga</summary>

```java
public class TwoPcDecisionExample {
  static String choose(boolean sameDatabase, boolean strictSynchronousLockNeeded) {
    if (sameDatabase) return "local-acid-transaction";
    if (strictSynchronousLockNeeded) return "evaluate-2pc-with-caution";
    return "outbox-or-saga";
  }

  public static void main(String[] args) {
    System.out.println("same-db=" + choose(true, true));
    System.out.println("cross-service=" + choose(false, false));
  }
}
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Coste CAP y bloqueos en XA</summary>

Por el teorema CAP / PACELC, 2PC sacrifica disponibilidad y latencia bloqueando recursos locales ante particiones o lentitud de red, además de ser incompatible con múltiples sistemas heterogéneos modernos (APIs REST externas, Redis, Kafka). Reservar transacciones ACID al alcance de **un único Bounded Context / PostgreSQL** y enlazar contextos por eventos asíncronos es el estándar industrial.

</details>

> **Trampa común:** Buscar atomicidad distribuida instantánea "gratis" sobre múltiples microservicios en vez de modelar consistencia eventual, estados intermedios explícitos y compensaciones claras.

#### Glosario del tema

- **2PC (Two-Phase Commit / XA)**: protocolo distribuido bloqueante de confirmación en dos fases (*prepare* y *commit*) gestionado por un coordinador central de transacciones.
- **Coordinador Único de Fallo**: vulnerabilidad de 2PC si el coordinador cae tras responder *prepare*, dejando locks retenidos indeterminadamente hasta recuperación manual.

#### Ejercicio verificable

En Tienda Aurora, si `Order` y `OrderOutboxEvent` viven en la misma instancia PostgreSQL de `orders-service`, ¿necesitas 2PC para guardar ambos atómicamente?

<details>
<summary>Ver solución comentada</summary>

**No.** Al estar ambas tablas dentro de la misma base de datos PostgreSQL de `orders-service`, una única **transacción local ACID estándar** (`@Transactional`) guarda pedido y evento en un solo `COMMIT` rápido sin coordinador XA externo.

</details>

## Cierre del módulo

La consistencia distribuida profesional en microservicios evita la fragilidad de bloqueos globales 2PC: usa transacciones ACID locales dentro de cada servicio, enlaza eventos entre servicios mediante **Transactional Outbox + Debezium CDC**, coordina flujos multi-paso mediante **Sagas persistentes** e impide efectos duplicados combinando entrega *at-least-once* con consumidores idempotentes (**Inbox**).
