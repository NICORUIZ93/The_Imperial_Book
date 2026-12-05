# Módulo 29 · Capstone: Tienda Aurora en producción (Java / Spring Boot)

Este capstone consolida todo el recorrido de microservicios Java sobre **Tienda Aurora**: pasar de decisiones aisladas a un sistema coherente, verificable y defendible ante un **Architecture Review Board (ARB)**. Trabajarás cuatro ejes integrados bajo restricciones productivas reales: trazar límites con **Bounded Contexts** y **database-per-service**, proteger consistencia multi-servicio mediante **Outbox + Sagas + Idempotencia**, operar producción con **observabilidad, seguridad y despliegue declarativo**, y defender recortes de coste (**-30%**) protegiendo **SLOs (`p95 < 300 ms`, `error < 1%`)** con evidencia cuantitativa.

## Objetivos del módulo

- Diseñar el mapa de servicios (`catalog`, `orders`, `billing`, `notifications`) con propiedad de datos exclusiva y cero dependencias compartidas.
- Blindar flujos críticos frente a reintentos y entregas repetidas mediante **Transactional Outbox**, **Inbox idempotente** y **Sagas compensables**.
- Integrar controles productivos transversales: **readiness/liveness**, trazas W3C **`traceparent`**, seguridad JWT + RBAC/Ownership y rollouts seguros.
- Sustentar decisiones y respuestas ante restricciones sobrevenidas frente al comité **ARB** apoyado en **ADRs**, pruebas de carga y métricas concretas.

## Arquitectura base del Capstone (`tienda-aurora-capstone`)

```text
tienda-aurora-capstone/
├── settings.gradle.kts        # catalog-service, orders-service, billing-service, notifications-service
├── build.gradle.kts           # Java 25, Spring Boot 3.5.0, Actuator
└── docker-compose.yml         # postgres:16, redis:7-alpine, apache/kafka:3.9.0 (KRaft)
```

```yaml
# Extracto docker-compose.yml (Kafka KRaft sin ZooKeeper)
services:
  postgres:
    image: postgres:16
    environment: { POSTGRES_DB: aurora, POSTGRES_USER: aurora, POSTGRES_PASSWORD: aurora }
    ports: ["5432:5432"]
  redis:
    image: redis:7-alpine
    ports: ["6379:6379"]
  kafka:
    image: apache/kafka:3.9.0
    ports: ["9092:9092"]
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

## Aprende construyendo

### Tema 1: Diseño de límites y propiedad de datos (`database-per-service`) · Experto · 360 min

> **Problema real:** El proyecto arranca creando 10 repositorios y pipelines CI antes de validar límites de negocio; a las tres semanas cualquier funcionalidad cruza 4 servicios y dos equipos compiten modificando la misma tabla SQL compartida.

> **Modelo mental:** Traza primero los **Bounded Contexts** mínimos necesarios (`catalog`, `orders`, `billing`, `notifications`) con regla inquebrantable de **un esquema/BD privado por servicio** y un equipo responsable end-to-end de cada código, despliegue y guardia (*Stream-Aligned Ownership*).

<details>
<summary>Capa 1: Versión esencial — Verificación programática del diseño de servicios</summary>

```java
import java.util.*;

public class CapstoneDesignExample {
  record ServiceSpec(String name, String ownerTeam, String dbSchema) {}

  static boolean validDesign(List<ServiceSpec> services) {
    Set<String> dbs = new HashSet<>();
    for (ServiceSpec s : services) {
      if (s.ownerTeam().isBlank() || !dbs.add(s.dbSchema())) return false;
    }
    return true;
  }

  public static void main(String[] args) {
    List<ServiceSpec> specs = List.of(
        new ServiceSpec("orders-service", "team-orders", "orders_db"),
        new ServiceSpec("catalog-service", "team-catalog", "catalog_db"),
        new ServiceSpec("billing-service", "team-billing", "billing_db"),
        new ServiceSpec("notifications-service", "team-notifications", "notifications_db")
    );
    System.out.println("services=" + specs.size() + ", valid-design=" + validDesign(specs));
  }
}
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Qué queda fuera para no sobre-fragmentar</summary>

En Tienda Aurora justificamos los 4 servicios por ritmos distintos de escala/criticidad: `catalog` escala en lecturas con Redis; `orders` coordina ciclo del pedido y outbox; `billing` aísla cumplimiento financiero y PCI/auditoría; `notifications` absorbe reintentos SMTP/push lentos sin frenar ventas. No agregues microservicios menores ("email-template-service") sin frontera ni carga real.

</details>

> **Trampa común:** Crear servicios diminutos sin ownership claro o compartir una base PostgreSQL única sin aislamiento de esquemas ni credenciales independientes.

#### Glosario del tema

- **Mapa de Contextos (Context Map)**: representación explícita de qué servicio publica eventos, qué APIs síncronas ofrece y qué datos posee de forma exclusiva.
- **Sobre-fragmentación**: división prematura que multiplica latencias y coordinación superando las ganancias de autonomía.

#### Ejercicio verificable

Si `notifications-service` necesita mostrar el nombre del producto en el email de confirmación, ¿debe abrir conexión JDBC contra `catalog_db`?

<details>
<summary>Ver solución comentada</summary>

**Jamás.** El evento `OrderCreated` / `OrderConfirmed` emitido desde `orders` lleva un snapshot con los ítems y títulos comprados en ese momento (además captura el nombre histórico exacto en la fecha de compra aunque mañana se edite en el catálogo).

</details>

---

### Tema 2: Contratos, Idempotencia, Outbox y Sagas en Checkout · Experto · 360 min

> **Problema real:** Bajo un microcorte de red durante el checkout, el cliente móvil reintenta `POST /orders` y Kafka entrega dos veces `OrderCreated` tras un rebalanceo: el usuario recibe dos cobros y dos correos de bienvenida.

> **Modelo mental:** Garantiza cero duplicados combinando tres eslabones: **`Idempotency-Key`** en la puerta HTTP `POST /orders`, **Transactional Outbox** para emitir eventos atómicamente con el pedido en `orders_db`, y **consumidores idempotentes (Inbox SQL)** más **compensaciones idempotentes de Saga** en `billing` y stock.

<details>
<summary>Capa 1: Versión esencial — Flujo idempotente multi-paso</summary>

```java
import java.util.*;

public class CapstoneFlowExample {
  record Event(String eventId, String orderId) {}

  static class IdempotentProcessor {
    private final Set<String> inbox = new HashSet<>();
    private final List<String> effects = new ArrayList<>();

    String process(Event e, String action) {
      if (!inbox.add(e.eventId())) return "duplicate-ignored";
      effects.add(action + ":" + e.orderId());
      return "processed";
    }

    int effectCount() { return effects.size(); }
  }

  public static void main(String[] args) {
    IdempotentProcessor p = new IdempotentProcessor();
    Event e = new Event("evt-101", "ord-55");
    System.out.println("first=" + p.process(e, "charge"));
    System.out.println("retry=" + p.process(e, "charge"));
    System.out.println("effects=" + p.effectCount());
  }
}
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Compatibilidad de contratos en evolución</summary>

Protege todos los eventos Kafka/HTTP de Tienda Aurora con **Pact / Schema Registry (`BACKWARD` o `FULL`)**, manteniendo las notificaciones y envío de recibo **siempre después del punto pivote de pago confirmado** (nunca envíes emails si aún puede fallar el cobro y revertirse la orden).

</details>

> **Trampa común:** Confiar en "no habrá duplicados en pruebas locales" y diferir idempotencia, Outbox y DLQ para después del lanzamiento.

#### Glosario del tema

- **Punto Pivote (Saga)**: paso irreversible o decisivo (p. ej. captura de pago confirmada) tras el cual las acciones restantes solo se reintentan hasta completarse.
- **Snapshot en Evento**: incluir los atributos clave necesarios dentro del payload del evento para evitar consultas síncronas de regreso al servicio emisor.

#### Ejercicio verificable

¿Por qué un cambio aditivo en `OrderCreated` (añadir campo opcional `discountCode` con default) mantiene funcionando sin caídas tanto a `billing-service` v1 como a `notifications-service` v2 durante un rollout?

<details>
<summary>Ver solución comentada</summary>

Porque los consumidores antiguos ignoran campos extra desconocidos (Tolerant Reader / backward-forward compatible), permitiendo despliegues independientes entre servicios sin *lockstep deployment*.

</details>

---

### Tema 3: Operabilidad productiva: Observabilidad, Seguridad y Entrega · Experto · 240 min

> **Problema real:** Una aplicación pasa los tests locales, pero en producción un deploy produce errores `503`, una caída no puede rastrearse entre 4 servicios porque faltan `traceId`, y un endpoint interno acepta modificaciones sin validar propiedad del usuario.

> **Modelo mental:** Un servicio no está "terminado" hasta superar la lista de operabilidad en producción: **`readiness`/`liveness` separadas + Graceful Shutdown**, **OAuth2/JWT + comprobación de ownership contra BOLA**, **W3C `traceparent` + logs JSON + métricas RED p99**, **Circuit Breaker con fallback en llamadas síncronas a catálogo** y despliegue progresivo vía **GitOps**.

<details>
<summary>Capa 1: Versión esencial — Puerta mínima de readiness y autorización</summary>

```java
public class CapstoneOpsExample {
  static boolean isReady(boolean dbUp, boolean brokerUp) { return dbUp && brokerUp; }
  static boolean isAlive(boolean processHealthy) { return processHealthy; } // sin depender de externos

  static boolean authorized(String role, String resourceOwner, String currentUser, String action) {
    if ("ADMIN".equals(role)) return true;
    return "USER".equals(role) && resourceOwner.equals(currentUser) && "read".equals(action);
  }

  public static void main(String[] args) {
    System.out.println("alive=" + isAlive(true) + ", ready=" + isReady(true, false));
    System.out.println("idor-blocked=" + authorized("USER", "u1", "u2", "read"));
  }
}
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Drenaje sin 502 en rollouts</summary>

Combina `readinessProbe` (`/actuator/health/readiness`), `server.shutdown=graceful` (`25s`), límites de memoria JVM (`-XX:MaxRAMPercentage=75`) e imagen multi-stage `USER 1000` sin root para lograr cero errores `502`/`503` durante escalados HPA o despliegues Canary diarios.

</details>

> **Trampa común:** Acoplar `livenessProbe` al broker Kafka o Redis, provocando que toda la flota entre en `CrashLoopBackOff` durante cualquier mantenimiento breve del broker.

#### Glosario del tema

- **Production Readiness Review (PRR)**: auditoría técnica previa a producción que valida sondas, observabilidad, runbooks, seguridad, límites de recursos y rollback.
- **Tolerant Reader**: patrón donde los consumidores extraen solo campos necesarios tolerando adiciones futuras sin fallar deserialización.

#### Ejercicio verificable

¿Por qué en `CapstoneOpsExample` cuando falla el broker (`brokerUp = false`) `isAlive` sigue devolviendo `true` mientras `isReady` devuelve `false`?

<details>
<summary>Ver solución comentada</summary>

Para que Kubernetes saque temporalmente al pod del balanceador sin enviarle nuevas peticiones (`readiness=false`), pero **no lo mate ni reinicie en bucle (`liveness=true`)**, permitiéndole recuperarse al instante en cuanto vuelva Kafka.

</details>

---

### Tema 4: Prueba de carga, restricción sobrevenida y defensa ARB · Experto · 240 min

> **Problema real:** El comité de arquitectura (**ARB**) impone dos semanas antes de lanzar: *"Recorta el gasto mensual un 30% y soporta pico 5x sin romper `p95 < 300 ms` ni `error rate < 1%`"*. Un equipo sin cifras ni ADRs improvisa opiniones y su arquitectura es rechazada.

> **Modelo mental:** Una defensa **ARB** ganadora presenta **datos reproducibles y trade-offs honestos**: baseline de k6/Gatling, palancas concretas para bajar el 30% de gasto (p. ej. **Right-Sizing de réplicas/BD, Redis caché para absorber lecturas 5x de catálogo, Tail Sampling de trazas para bajar el Observability Tax**), impacto medido y plan de rollback.

<details>
<summary>Capa 1: Versión esencial — Evaluador automático de cumplimiento ARB</summary>

```java
public class CapstoneArbExample {
  record Constraints(int p95Ms, double errorRate, double costDelta) {}

  static String evaluateArb(Constraints c) {
    if (c.p95Ms() >= 300) return "FAIL: p95 exceeded";
    if (c.errorRate() >= 0.01) return "FAIL: error budget exceeded";
    if (c.costDelta() > -0.30) return "FAIL: cost target (-30%) not met";
    return "APPROVED";
  }

  public static void main(String[] args) {
    System.out.println(evaluateArb(new Constraints(185, 0.002, -0.32)));
    System.out.println(evaluateArb(new Constraints(420, 0.002, -0.35)));
  }
}
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Cómo recortar 30% sin sacrificar disponibilidad</summary>

1. **Redis Cache-Aside en `catalog`** evita multiplicar instancias caras de PostgreSQL ante lecturas 5x.
2. **Tail-Based Sampling (OTel Collector) + baja cardinalidad**: recorta 60–75% del coste de almacenamiento de telemetría conservando el 100% de errores.
3. **Right-Sizing + Consolidación pragmática**: fusionar `notifications` como worker ligero o ajustar CPU/RAM al consumo real p95 elimina recursos ociosos.
4. Todo cambio crítico queda registrado en un **ADR** explícito indicando riesgos remanentes y métricas de seguimiento.

</details>

> **Trampa común:** Reducir costes apagando pruebas, eliminando logs de errores o reduciendo réplicas de bases críticas a punto único de fallo para presentar un Excel bonito sin prueba de carga k6/Gatling detrás.

#### Glosario del tema

- **ARB (Architecture Review Board)**: foro técnico encargado de revisar decisiones sistémicas de alto impacto validando riesgos, costes, seguridad y operabilidad.
- **Restricción sobrevenida**: cambio realista en requisitos de negocio (presupuesto, residencia de datos EU/GDPR, picos 10x) usado para validar la adaptabilidad del diseño.

#### Ejercicio verificable

Ante la restricción sobrevenida *"los datos personales de facturación deben permanecer físicamente en la región UE mientras el catálogo es global"*, ¿qué cambio te facilita esa adaptación en Tienda Aurora?

<details>
<summary>Ver solución comentada</summary>

Gracias a **`database-per-service`**, `billing-service` y `billing_db` ya están aislados y pueden desplegarse exclusivamente en un clúster/región EU (con sus backups y Vault locales), mientras `catalog` replica catálogos públicos globales sin PII con impacto mínimo en el resto de servicios.

</details>

---

## Cierre del módulo

El capstone de Tienda Aurora en Java demuestra ingeniería integral de microservicios: límites por Bounded Context, consistencia fiable por Outbox/Sagas/Idempotencia, observabilidad y seguridad de extremo a extremo, entrega declarativa reproducible y decisiones económicas y técnicas defendibles con números reales ante cualquier ARB.
