# Módulo 28 · Anti-patrones arquitectónicos y evolución en Tienda Aurora

Migrar a microservicios es fácil de anunciar y muy difícil de sostener sin erosión progresiva. Este módulo diagnostica los fallos organizativos y técnicos más destructivos tras la extracción: caer en un **monolito distribuido** (20 repositorios acoplados en esquema y releases), usar **Sagas pesadas donde basta una transacción ACID local**, ejecutar reescrituras "big bang" en vez de **Strangler Fig con coexistencia de datos**, y medir evolución real mediante el tablero equilibrado de las **métricas DORA** junto a un pago constante de deuda técnica.

## Objetivos del módulo

- Detectar tempranamente señales cuantitativas de **monolito distribuido** y saber cuándo consolidar servicios en vez de seguir partiendo.
- Evitar **sagas innecesarias** dentro de una misma base de datos y romper cadenas síncronas largas con acoplamiento temporal.
- Ejecutar migraciones **Strangler Fig** paso a paso con backfill, reconciliación por checksums y reversión rápida garantizada.
- Evaluar mejoras reales equilibrando las cuatro **métricas DORA** (frecuencia y lead time junto con tasa de fallos y MTTR).

## Proyecto base: `tienda-aurora-evolution`

```text
tienda-aurora-evolution/
├── build.gradle.kts        # Java 25, Spring Boot 3.5.0
├── docs/adr/0010-migration-strategy.md
└── src/main/java/com/aurora/evolution/analysis/
    ├── SmellDetector.java
    └── DoraMetrics.java
```

## Aprende construyendo

### Tema 1: Monolito distribuido y sobre-descomposición · Avanzado · 120 min

> **Problema real:** Un sistema presume de tener "20 microservicios", pero cualquier cambio menor exige coordinar PRs en 8 repositorios a la vez, comparten tablas en PostgreSQL y una compra atraviesa 7 saltos HTTP en cadena con latencia impredecible.

> **Modelo mental:** Un **monolito distribuido** suma todos los inconvenientes de la distribución (red, timeouts, trazas complejas) manteniendo el acoplamiento rígido de un monolito mal estructurado. El éxito no se mide en cantidad de repositorios ni servicios, sino en **autonomía real de despliegue con coste operativo acotado**.

<details>
<summary>Capa 1: Versión esencial — Detector objetivo de anti-patrones</summary>

```java
public class DistributedMonolithExample {
  static int countSmells(boolean sharedDb, boolean lockstepDeploy, int syncChainHops, boolean diffuseOwnership) {
    int smells = 0;
    if (sharedDb) smells++;
    if (lockstepDeploy) smells++;
    if (syncChainHops > 3) smells++;
    if (diffuseOwnership) smells++;
    return smells;
  }

  public static void main(String[] args) {
    System.out.println("critical=" + countSmells(true, true, 5, true));
    System.out.println("clean=" + countSmells(false, false, 1, false));
  }
}
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Fusionar servicios como señal de madurez</summary>

Si dos microservicios (`orders-validator` y `orders-core`) se despliegan casi siempre en pareja, leen entidades mutuamente y pertenecen al mismo equipo de 5 personas, **recombinarlos** dentro de un mismo despliegue modular (con fronteras Spring Modulith claras) reduce latencia de red, simplifica debugging y dispara productividad en semanas.

</details>

> **Trampa común:** Negarse a consolidar dos servicios mal trazados por "miedo a retroceder al monolito", perpetuando latencias multiplicativas y despliegues bloqueados (*lockstep deployments*).

#### Glosario del tema

- **Sobre-descomposición**: fraccionamiento artificial por entidad o capa técnica generando demasiados microservicios diminutos con alta sobrecarga de red y coordinación.
- **Lockstep Deploy**: necesidad recurrente de desplegar simultáneamente múltiples servicios para evitar roturas por contratos frágiles o tablas compartidas.

#### Ejercicio verificable

¿Cuál es la causa raíz habitual cuando un cambio en una sola regla fiscal exige abrir Pull Requests simultáneos en 4 microservicios?

<details>
<summary>Ver solución comentada</summary>

O bien los límites se trazaron por capa técnica en vez de Bounded Context de negocio, o existe fuga de lógica de dominio compartida/tablas comunes obligando acoplamiento en cadena entre servicios.

</details>

---

### Tema 2: Sagas innecesarias y acoplamiento temporal · Avanzado · 120 min

> **Problema real:** Un equipo implementa una Saga asíncrona con compensaciones, cola y estados intermedios para actualizar `orders` y `order_audit` que ya residen en la misma base de datos del mismo microservicio, multiplicando complejidad y bugs sin necesidad alguna.

> **Modelo mental:** Una Saga compleja con compensaciones solo existe para resolver consistencia entre **fronteras independientes con bases separadas**. Si ambas tablas viven bajo la propiedad de un único servicio y motor SQL, usa **una transacción ACID local** simple y veloz; reserva las Sagas para procesos genuinamente distribuidos.

<details>
<summary>Capa 1: Versión esencial — Criterio de necesidad Saga vs ACID local</summary>

```java
public class SagaNecessityExample {
  static String choose(boolean crossesServiceBoundary, boolean singleDatabase) {
    if (singleDatabase && !crossesServiceBoundary) return "local-acid-transaction";
    if (crossesServiceBoundary) return "evaluate-outbox-or-saga";
    return "local-acid-transaction";
  }

  static boolean hasTemporalCoupling(int syncHops) { return syncHops > 3; }

  public static void main(String[] args) {
    System.out.println("same-service=" + choose(false, true));
    System.out.println("cross-boundary=" + choose(true, false));
    System.out.println("high-sync-hops=" + hasTemporalCoupling(5));
  }
}
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Romper el acoplamiento temporal síncrono</summary>

Si al confirmar compra necesitas avisar a 4 servicios distintos síncronamente vía HTTP (`temporal coupling`), tu disponibilidad conjunta cae en picado. Pasa los pasos diferibles a **eventos Outbox** tras el commit local y deja en línea síncrona únicamente aquello sin lo cual el usuario no puede recibir respuesta segura.

</details>

> **Trampa común:** Copiar plantillas complejas de Saga/CQRS/Event Sourcing para flujos simples que caben en una única transacción `@Transactional`.

#### Glosario del tema

- **Acoplamiento temporal**: dependencia crítica donde la indisponibilidad instantánea de un receptor hace fallar al instante la transacción del emisor.
- **Sobrecarga de Saga**: coste operativo en compensaciones, idempotencia y ausencia de aislamiento intermedio aceptable únicamente cuando cruza múltiples servicios.

#### Ejercicio verificable

¿Cuándo conviene reemplazar una llamada REST síncrona interna por una proyección local alimentada por eventos?

<details>
<summary>Ver solución comentada</summary>

Cuando el servicio llamador consulta repetidamente datos de catálogo/clientes de otro dominio tolerando cientos de milisegundos de eventualidad: proyectar una copia de lectura local elimina por completo el acoplamiento temporal y protege el servicio ante caídas del dueño original.

</details>

---

### Tema 3: Strangler Fig y coexistencia segura de datos · Avanzado · 120 min

> **Problema real:** Un equipo lanza un reemplazo completo tras 6 meses aislado para sustituir un módulo legado de facturación; al activar tráfico fallan casos fiscales ocultos que el monolito manejaba hace años y no hay marcha atrás porque la base ya divergió.

> **Modelo mental:** **Strangler Fig** evita reescrituras "big bang" migrando **una sola capacidad por iteración** en paralelo detrás de una pasarela (**Feature Flag + Backfill + Reconciliación CDC + Rollback instantáneo**), apagando el módulo heredado únicamente tras validar paridad al 100% en producción real.

<details>
<summary>Capa 1: Versión esencial — Control de enrutamiento y criterios de cutover</summary>

```java
import java.util.*;

public class StranglerExample {
  static String route(String capability, Set<String> migrated) {
    return migrated.contains(capability) ? "new-service" : "legacy-monolith";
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
<summary>Capa 2: Profundización profesional — Estrategia de lectura en sombra (*Dark Launching*)</summary>

Antes de servir respuestas de la nueva implementación a clientes reales, duplica peticiones idempotentes de lectura (*shadow reads* o *scientist pattern*), compara automáticamente diffs entre respuesta legada y nueva en logs sin impactar al usuario, y corrige discrepancias sutiles hasta lograr paridad del 99.99%.

</details>

> **Trampa común:** Migrar tráfico escribiendo datos nuevos únicamente en el servicio nuevo sin sincronización inversa hacia el legado antes de estar listos para retirar definitivamente la tabla heredada (impide volver atrás si hay fallo).

#### Glosario del tema

- **Dark Launching / Shadow Reads**: técnica de validación silenciosa en producción enviando copias de peticiones reales al nuevo servicio para comparar paridad sin afectar respuestas del usuario.
- **Reconciliación por Checksum**: verificación automática que compara sumas/conteos críticos entre tabla origen legada y nueva proyección migrada.

#### Ejercicio verificable

¿Por qué el patrón Strangler Fig prohíbe apagar el sistema legado antes de demostrar paridad de datos (`checksumsMatch`) y plan probado de rollback?

<details>
<summary>Ver solución comentada</summary>

Porque en sistemas con años de reglas históricas siempre existen casos borde documentados solo en comportamiento vivo; conservar rollback instantáneo mientras validas paridad real convierte un potencial desastre de negocio en un ajuste reversible sin downtime.

</details>

---

### Tema 4: Métricas DORA y gestión real de Deuda Técnica · Intermedio · 90 min

> **Problema real:** Tras pasar a microservicios el equipo despliega más veces a la semana (*Deployment Frequency* sube), pero los incidentes con clientes (**Change Failure Rate**) pasan del 5% al 28% y resolver cada caída (**MTTR**) tarda 4 veces más.

> **Modelo mental:** Las **cuatro métricas DORA** forman dos parejas inseparables: **Velocidad** (*Deployment Frequency* + *Lead Time for Changes*) y **Estabilidad** (*Change Failure Rate* + *MTTR*). Mejorar velocidad destrozando estabilidad empeora la entrega; medir ambas antes y después demuestra si cada cambio arquitectónico realmente ayudó.

<details>
<summary>Capa 1: Versión esencial — Evaluación equilibrada DORA antes/después</summary>

```java
public class DoraExample {
  record DoraMetrics(double changeFailRate, int mttrHours, double deployFreqPerWeek) {}

  static boolean healthy(DoraMetrics m) {
    return m.changeFailRate() < 0.15 && m.mttrHours() < 24;
  }

  static String assessment(DoraMetrics before, DoraMetrics after) {
    if (after.deployFreqPerWeek() > before.deployFreqPerWeek()
        && after.changeFailRate() < before.changeFailRate()
        && after.mttrHours() < before.mttrHours()) return "improved";
    if (after.deployFreqPerWeek() > before.deployFreqPerWeek()
        && (after.changeFailRate() >= before.changeFailRate()
            || after.mttrHours() >= before.mttrHours())) return "degraded-stability";
    return "neutral";
  }

  public static void main(String[] args) {
    var before = new DoraMetrics(0.20, 12, 2);
    var after = new DoraMetrics(0.08, 4, 8);
    System.out.println("healthy=" + healthy(after) + ", assessment=" + assessment(before, after));
  }
}
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Pagar deuda técnica con presupuesto fijo</summary>

Asigna de forma explícita capacidad continua por ciclo/sprint (p. ej. 15–20% del esfuerzo de ingeniería) a reducir deuda con mayor fricción DORA (tests lentos, acoplamientos de despliegue, actualizaciones de Spring/JDK) en vez de esperar míticos "sprints exclusivos de refactorización" que siempre se cancelan ante urgencias comerciales.

</details>

> **Trampa común:** Usar las métricas DORA para evaluar o sancionar rendimiento individual de desarrolladores en lugar de diagnosticar cuellos de botella del sistema y pipeline CI/CD del equipo.

#### Glosario del tema

- **Lead Time for Changes**: tiempo transcurrido desde el commit aprobado hasta que el cambio opera sano en producción.
- **Change Failure Rate (CFR)**: porcentaje de despliegues en producción que provocan degradación y requieren rollback o hotfix inmediato.

#### Ejercicio verificable

Si tu `Lead Time` cayó a 2 horas tras automatizar CI/CD pero tu `Change Failure Rate` subió de 4% a 25%, ¿qué prioridad técnica debería tomar el equipo antes de añadir nuevas features?

<details>
<summary>Ver solución comentada</summary>

Invertir en calidad automatizada de integración: contract tests (Pact), slices WebMVC, migraciones retrocompatibles y Canary con rollback automático para recuperar estabilidad (`< 10–15%`) sin sacrificar velocidad lograda.

</details>

---

## Cierre del módulo

Evolucionar arquitecturas en producción requiere pragmatismo medible: detecta monolitos distribuidos y consolida límites mal partidos, reserva Sagas para fronteras reales entre bases separadas, migra sistemas heredados paso a paso vía Strangler Fig y valida cada transformación equilibrando velocidad y estabilidad en el tablero DORA.
