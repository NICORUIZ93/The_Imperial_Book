# Módulo 6 · Arquitectura y límites de servicio en Tienda Aurora

Dividir un sistema en microservicios antes de tener claros sus límites de negocio produce un **monolito distribuido**: más latencia de red, trazas fragmentadas, fallos parciales y despliegues bloqueados entre equipos. Este módulo enseña a decidir cuándo empezar como **monolito modular**, cómo trazar **Bounded Contexts** y **Aggregates** con DDD, validar límites en código con **Spring Modulith**, migrar gradualmente sistemas legados con **Strangler Fig** y blindar la autonomía mediante **database-per-service**.

## Objetivos del módulo

- Evaluar objetivamente con evidencia operativa cuándo quedarse en monolito modular vs extraer un microservicio.
- Modelar **Bounded Contexts**, **Aggregates** pequeños y **Domain Events** en Java sin filtrar estado interno.
- Proteger fronteras internas en un monolito modular mediante verificación automatizada en CI (**Spring Modulith**).
- Planificar migraciones incrementales reversibles (**Strangler Fig**) y aislar datos bajo **database-per-service**.

## Aprende construyendo

### Tema 1: Monolito modular vs microservicios con evidencia · Intermedio · 120 min

> **Problema real:** Un equipo de 6 desarrolladores separa un producto joven en 9 microservicios por moda; tres meses después cualquier feature simple exige coordinar PRs en 4 repositorios a la vez y el tiempo de entrega cae a la mitad.

> **Modelo mental:** Un **monolito modular** es un único edificio con oficinas independientes bien insonorizadas y puertas controladas; los microservicios son campus separados con autovías y peajes entre edificios. No construyas autovías de red si todavía trabajáis seis personas en una sola planta sin cuello de botella de despliegue.

<details>
<summary>Capa 1: Versión esencial — Las 5 señales de extracción justificada</summary>

```java
package com.aurora.architecture.decision;

public class ArchitectureDecision {
  record Signals(boolean clearBoundary, boolean independentDeploy, boolean teamReady,
                 boolean differentScaling, int coordinationPain) {}

  static String choose(Signals s) {
    int score = 0;
    if (s.clearBoundary()) score++;
    if (s.independentDeploy()) score++;
    if (s.teamReady()) score++;
    if (s.differentScaling()) score++;
    if (s.coordinationPain() >= 7) score++;
    return score >= 4 ? "microservice-candidate" : "modular-monolith";
  }

  public static void main(String[] args) {
    System.out.println("case-1=" + choose(new Signals(true, true, true, true, 8)));
    System.out.println("case-2=" + choose(new Signals(true, false, true, false, 3)));
  }
}
```

Extrae un microservicio solo cuando existan límites estables, equipos con ownership end-to-end, necesidades reales de escalado independiente o aislamiento regulatorio (como `billing`), no por inercia tecnológica.

</details>

<details>
<summary>Capa 2: Profundización profesional — Costes ocultos de la distribución temprana</summary>

Al pasar una llamada en memoria (`nanosegundos`) a HTTP/Kafka (`milisegundos`), adquieres automáticamente: contratos versionados, reintentos, idempotencia, distributed tracing, serialización backward-compatible, outbox y monitorización por servicio. Si tus límites de dominio aún cambian cada semana, refactorizar entre repositorios distribuidos cuesta 10x más que dentro de un monolito modular.

</details>

> **Trampa común:** Elegir microservicios en fase inicial "para escalar algún día" mientras los equipos despliegan juntos en releases coordinados cada viernes.

#### Glosario del tema

- **Monolito modular**: arquitectura de despliegue único estructurada internamente en módulos aislados con APIs públicas estrictas y sin ciclos entre ellos.
- **Regla de los 4/5**: umbral de evidencia práctica (límite claro, despliegue autónomo, equipo listo, escalado distinto y dolor real de coordinación) antes de dividir procesos.

#### Ejercicio verificable

¿Por qué Tienda Aurora extrae `billing` como servicio independiente antes que dividir `catalogo` y `pedidos`?

<details>
<summary>Ver solución comentada</summary>

Porque facturación tiene requisitos regulatorios, ciclo de auditoría, criticidad de despliegue y ritmo de cambio diferenciados, mientras catálogo y pedidos evolucionan de la mano bajo el mismo equipo de producto.

</details>

---

### Tema 2: DDD táctico: Bounded Contexts, Aggregates y Domain Events · Avanzado · 180 min

> **Problema real:** Una única entidad gigante `Order` concentra cálculos fiscales, stock, pagos y notificaciones; cuando pagos cambia un campo, se rompen las pruebas de logística porque dos equipos leen el mismo modelo con significados opuestos.

> **Modelo mental:** Un **Bounded Context** acota dónde un término significa exactamente lo mismo ("Pedido" en Checkout vs "Envío" en Logística). Dentro, un **Aggregate** protege sus reglas invariantes como una caja fuerte atómica, y emite **Domain Events** para contarle al resto qué ocurrió sin exponer sus tablas.

<details>
<summary>Capa 1: Versión esencial — Aggregate protegiendo invariantes</summary>

```java
package com.aurora.architecture.domain;

import java.util.*;

public class OrderAggregate {
  public record OrderCreated(String orderId) {}
  public record OrderPaid(String orderId) {}

  private final String id;
  private String status = "NEW";
  private final List<Object> events = new ArrayList<>();

  public OrderAggregate(String id) {
    this.id = id;
    events.add(new OrderCreated(id));
  }

  public void pay() {
    if (!"NEW".equals(status)) throw new IllegalStateException("invalid-transition");
    status = "PAID";
    events.add(new OrderPaid(id));
  }

  public String status() { return status; }
  public List<Object> events() { return List.copyOf(events); }
}
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Regla de Aggregates pequeños</summary>

1. Un aggregate debe abarcar **el límite mínimo de datos necesarios para validar una invariante en la misma transacción** (`Order` + sus `OrderLine`, nunca `Order` arrastrando listas enteras de `Reviews` o `CustomerHistory`).
2. Referencia otros aggregates externos siempre por su **ID** (`UUID customerId`) en vez de enlazar objetos JPA entre contextos.

</details>

> **Trampa común:** Diseñar aggregates gigantes ("Dios") con diez colecciones hijas cargadas en bloque: provoca contención de bloqueos optimistas en base de datos y transacciones largas innecesarias.

#### Glosario del tema

- **Bounded Context**: frontera explícita lingüística y de modelo dentro de la cual los términos y reglas de negocio tienen un único significado preciso.
- **Aggregate Root**: entidad puerta de entrada responsable de garantizar todas las reglas invariantes antes de cambiar estado.

#### Ejercicio verificable

En `OrderAggregate`, ¿por qué llamando dos veces seguidas a `order.pay()` debe lanzarse `IllegalStateException("invalid-transition")` en lugar de emitir dos eventos `OrderPaid`?

<details>
<summary>Ver solución comentada</summary>

Porque el aggregate encapsula la máquina de estados del dominio (`NEW -> PAID`) e impide transiciones inválidas o cobros dobles sin depender de que el controlador recuerde comprobar el estado.

</details>

---

### Tema 3: Spring Modulith: validar fronteras antes de extraer · Avanzado · 120 min

> **Problema real:** Un equipo jura tener un "monolito modular", pero al intentar separar el paquete `billing` descubre 47 `import` directos hacia clases internas de `orders` y tablas compartidas en SQL.

> **Modelo mental:** Spring Modulith convierte las carpetas de módulos en oficinas con tarjeta de acceso: solo se puede importar el paquete raíz público (API/eventos) de otro módulo, prohibiendo acceso a `.internal` — y un test JUnit falla al instante si alguien salta esa barrera.

<details>
<summary>Capa 1: Versión esencial — API pública vs paquetes internos</summary>

```java
package com.aurora.architecture;

import java.util.*;

public class ModulithBoundaryExample {
  record Dependency(String from, String to) {}

  static boolean allowed(Dependency dep) {
    if (dep.from().equals("orders") && dep.to().contains(".internal")) return false;
    return true;
  }

  public static void main(String[] args) {
    System.out.println("api=" + allowed(new Dependency("orders", "billing.api")));
    System.out.println("internal=" + allowed(new Dependency("orders", "billing.internal")));
  }
}
```

En tu suite de test Spring Boot basta añadir:
`ApplicationModules.of(AuroraApplication.class).verify();`

</details>

<details>
<summary>Capa 2: Profundización profesional — Eventos internos con outbox integrado en Spring Modulith</summary>

Spring Modulith incluye además un **Event Publication Registry** persistente en tabla SQL: cuando `orders` emite `OrderPaidEvent` dentro de su transacción y `billing` tiene un `@ApplicationModuleListener`, Modulith guarda el evento atómicamente y reintenta si falla el listener — preparándote para extraer ese módulo a un microservicio externo con esfuerzo mínimo el día que haga falta.

</details>

> **Trampa común:** Declarar "módulos independientes" por carpeta visual dejando todas las clases `public` sin `verify()` automático en CI.

#### Glosario del tema

- **Spring Modulith**: proyecto oficial de Spring para estructurar, verificar y documentar módulos de dominio dentro de una sola aplicación Boot.
- **Contrato de paquete interno (`.internal`)**: subpaquetes ocultos cuyas clases solo pueden usarse dentro de su propio módulo.

#### Ejercicio verificable

¿Qué paso previo hace que extraer un módulo a microservicio separado sea trivial cuando usas Spring Modulith?

<details>
<summary>Ver solución comentada</summary>

Tener verificado en CI que los módulos solo interactúan mediante APIs explícitas y eventos (`@ApplicationModuleListener`) sin joins ni llamadas a subpaquetes `.internal`: basta cambiar el bus de eventos interno por Kafka/RabbitMQ y el adaptador HTTP en frontera.

</details>

---

### Tema 4: Strangler Fig: migración sin Big Bang · Intermedio · 120 min

> **Problema real:** El equipo decide congelar funcionalidades durante 8 meses para reescribir un monolito heredado entero desde cero; a mitad de camino las reglas de negocio cambiaron tanto que el nuevo sistema sale incompleto, falla en datos reales y nadie sabe cómo volver atrás.

> **Modelo mental:** El patrón **Strangler Fig** (higuera estranguladora) reemplaza un edificio piso por piso mientras los inquilinos siguen trabajando en él: un proxy o API Gateway desvía ruta a ruta (`catalog`, luego `search`, luego `checkout`) hacia los nuevos servicios tras reconciliar datos, manteniendo rollback instantáneo por feature flag.

<details>
<summary>Capa 1: Versión esencial — Desvío por capacidad y criterios de cutover seguro</summary>

```java
import java.util.*;

public class StranglerExample {
  static String route(String capability, Set<String> migrated) {
    return migrated.contains(capability) ? "new" : "legacy";
  }

  static boolean safeCutover(boolean backfillDone, boolean checksumsMatch, boolean rollbackReady) {
    return backfillDone && checksumsMatch && rollbackReady;
  }

  public static void main(String[] args) {
    Set<String> migrated = Set.of("catalog");
    System.out.println("catalog=" + route("catalog", migrated));
    System.out.println("billing=" + route("billing", migrated));
    System.out.println("safe=" + safeCutover(true, true, true));
  }
}
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Shadow reads, dual writes controlados y rollback</summary>

1. **Backfill + CDC**: sincroniza primero los datos históricos y eventos nuevos hacia la nueva BD antes de mover el tráfico real.
2. **Shadow Traffic / Canary**: envía copias en lectura al nuevo servicio y compara resultados sin exponerlos al cliente (reconciliación silenciosa).
3. **Cutover reversible**: sube tráfico gradualmente (5% -> 25% -> 100%) por gateway/feature flag manteniendo la capacidad de revertir al monolito si suben errores `5xx`.

</details>

> **Trampa común:** Apagar el sistema antiguo antes de validar paridad de datos (checksums) y sin mecanismo de reversión inmediata en la pasarela.

#### Glosario del tema

- **Strangler Fig**: estrategia de reemplazo progresivo interceptando tráfico en borde para migrar capacidad por capacidad sin reescrituras "big bang".
- **Backfill**: carga y verificación inicial de datos históricos hacia el almacenamiento de un servicio nuevo antes de asumir tráfico activo.

#### Ejercicio verificable

¿Por qué `safeCutover` debe verificar siempre `rollbackReady` antes de dirigir tráfico al nuevo servicio?

<details>
<summary>Ver solución comentada</summary>

Porque ante errores no detectados en producción real (latencia, casos límite de datos viejos) debes poder devolver el 100% del enrutamiento al sistema legado en segundos con un simple cambio de bandera o ruta, evitando horas de caída.

</details>

---

### Tema 5: Database-per-service: autonomía real · Avanzado · 120 min

> **Problema real:** Dos microservicios distintos hacen `JOIN` sobre la misma tabla SQL; cada vez que uno quiere desplegar una migración de columna, bloquea al otro servicio y obliga a coordinar despliegues nocturnos conjuntos.

> **Modelo mental:** Cada microservicio posee su propia base de datos privada. Si `billing` necesita datos de `orders`, los recibe por API síncrona (con caché/timeout) o los replica de forma eventualmente consistente mediante eventos de dominio (`OrderCreated`), nunca conectándose a la base de datos de `orders`.

<details>
<summary>Capa 1: Versión esencial — Regla de escritura exclusiva y estrategia de lectura</summary>

```java
public class DatabaseOwnershipExample {
  static boolean canWrite(String service, String tableOwner) {
    return service.equals(tableOwner);
  }

  static String readStrategy(String consumer, String owner) {
    return consumer.equals(owner) ? "LOCAL_QUERY" : "API_OR_EVENT_PROJECTION";
  }

  public static void main(String[] args) {
    System.out.println("orders-writes=" + canWrite("orders", "orders"));
    System.out.println("billing-writes-orders=" + canWrite("billing", "orders"));
    System.out.println("billing-reads-orders=" + readStrategy("billing", "orders"));
  }
}
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Trade-off real: adiós joins y ACID cross-service</summary>

Adoptar `database-per-service` tiene un precio explícito que debes aceptar conscientemente: desaparecen los joins SQL globales y las llaves foráneas entre dominios. Los reemplazas por:
- **Proyecciones locales / CQRS** alimentadas por eventos idempotentes.
- **API Composition** en el BFF / Gateway para agregaciones de lectura ligera.
- **Sagas + Outbox** cuando una operación requiere consistencia entre múltiples servicios.

</details>

> **Trampa común:** Dividir el código en 5 repositorios manteniendo una única instancia PostgreSQL donde todos leen las mismas tablas: creaste un **monolito distribuido**.

#### Glosario del tema

- **Eventual Consistency**: garantía de que tras propagarse eventos asíncronos entre servicios sus vistas locales convergen al mismo estado aunque no sean atómicas al milisegundo.
- **Read Model (Proyección)**: tabla local optimizada en un servicio consumidor construida a partir de eventos emitidos por el servicio dueño.

#### Ejercicio verificable

¿Por qué un microservicio dueño de la tabla `orders` jamás debe conceder credenciales SQL de escritura ni lectura a otro microservicio?

<details>
<summary>Ver solución comentada</summary>

Porque expone detalles internos de implementación (esquema, índices, ciclos de migración) convirtiéndolos en contrato implícito irrompible y destruyendo la capacidad de desplegar y escalar cada servicio con independencia.

</details>

---

## Cierre del módulo

Elegir la arquitectura de Tienda Aurora es gestionar trade-offs con disciplina: empieza modular salvo evidencia clara de extracción, traza agregados pequeños en bounded contexts claros, blinda fronteras en CI con Spring Modulith, migra sistemas heredados paso a paso vía Strangler Fig y protege la independencia operativa con `database-per-service`.
