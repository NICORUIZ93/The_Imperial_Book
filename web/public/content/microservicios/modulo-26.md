# Módulo 26 · Gobernanza, FinOps y Team Topologies en Tienda Aurora

Un sistema de microservicios rara vez fracasa por falta de sintaxis Java; fracasa cuando se olvidan los motivos detrás de decisiones clave, las facturas de nube y telemetría se disparan sin dueño, o dos equipos comparten un servicio crítico sin ownership claro. Este módulo integra **ADRs + mapas C4**, **Fitness Functions + ATAM ligero**, **FinOps + control del impuesto de observabilidad (Observability Tax)** y alineación organizativa mediante la **Ley de Conway + Team Topologies**.

## Objetivos del módulo

- Preservar memoria arquitectónica con **ADRs inmutables** y diagramas jerárquicos **C4** sin documentar burocracia pesada.
- Convertir reglas arquitectónicas críticas en **Fitness Functions** ejecutables dentro del pipeline CI (**ArchUnit**) y evaluar riesgos con **ATAM ligero**.
- Gobernar costes cloud con **FinOps**, **Right-Sizing** y contención del **Observability Tax** (cardinalidad, sampling y retención).
- Alinear arquitectura con equipos mediante **Team Topologies** (*stream-aligned*, *platform*, *enabling*, *complicated-subsystem*) bajo el principio *You build it, you run it*.

## Proyecto base: `tienda-aurora-governance`

```text
tienda-aurora-governance/
├── build.gradle.kts        # Spring Boot 3.5.0 + ArchUnit 1.3.0
├── docs/adr/
│   ├── 0001-use-kafka-for-events.md
│   └── 0002-use-redis-for-cache.md
├── docs/c4/                # context.mmd, containers.mmd
└── .github/workflows/ci.yml
```

## Aprende construyendo

### Tema 1: ADRs inmutables y modelado C4 · Intermedio · 120 min

> **Problema real:** Hace seis meses elegisteis Kafka aceptando complejidad operativa a cambio de replay de eventos; hoy entra gente nueva, nadie encuentra el motivo y cada trimestre reabrís el mismo debate de "pasar a RabbitMQ".

> **Modelo mental:** Un **ADR** (Architecture Decision Record) es el acta breve (~1 página) junto al código fuente en Git que explica contexto, decisión, alternativas descartadas y consecuencias negativas aceptadas; un ADR aceptado nunca se reescribe en secreto, se reemplaza (*superseded*) por uno nuevo. **C4** mapea la arquitectura en cuatro niveles de zoom (Contexto -> Contenedores -> Componentes -> Código).

<details>
<summary>Capa 1: Versión esencial — Estructura mínima de un ADR</summary>

```java
import java.util.*;

public class AdrExample {
  record Adr(String id, String status, String decision, List<String> consequences) {}

  public static void main(String[] args) {
    Adr adr = new Adr(
        "ADR-001",
        "accepted",
        "Usar Kafka para eventos de dominio de Tienda Aurora",
        List.of("Permite replay por offset", "Exige observabilidad de lag e idempotencia")
    );
    System.out.println(adr.id() + " [" + adr.status() + "]: " + adr.decision());
  }
}
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Enfoque C4 viviente como diagramas como código</summary>

Guarda tus diagramas C4 (Nivel 1 Contexto de negocio y Nivel 2 Contenedores deployables) en **Mermaid o Structurizr DSL** dentro de `docs/c4/` junto a los ADRs. Evita diagramas gigantes de Nivel 4 (clases) en wikis externas que quedan obsoletos a las dos semanas.

</details>

> **Trampa común:** Redactar ADRs omitiendo las **consecuencias negativas y el costo asumido**, haciendo parecer cada tecnología como una bala de plata sin trade-offs.

#### Glosario del tema

- **ADR (Architecture Decision Record)**: documento breve inmutable bajo control de versiones que justifica decisiones clave de diseño.
- **Modelo C4**: sistema de 4 niveles de abstracción visual progresiva (Context, Containers, Components, Code).

#### Ejercicio verificable

Si un equipo decide hoy migrar una caché interna desde Redis a PostgreSQL `UNLOGGED` / Caffeine tras medir costes reales, ¿debería editar y borrar el antiguo `ADR-0002-use-redis-for-cache.md`?

<details>
<summary>Ver solución comentada</summary>

**No.** Crea un nuevo `ADR-0009-replace-redis-with-local-cache.md`, enlázalo marcando `ADR-0002` con estado `Superseded by ADR-0009` y conserva la línea histórica completa del porqué original y qué cambió ahora.

</details>

---

### Tema 2: Fitness Functions y ATAM ligero · Avanzado · 120 min

> **Problema real:** Todo el equipo acordó en diseño que el paquete `domain` jamás importará DTOs HTTP ni entidades `jakarta.servlet`, pero bajo la prisa de una entrega alguien introduce un acoplamiento directo sin que el CI avise.

> **Modelo mental:** Una **Fitness Function** convierte una cualidad arquitectónica en una prueba automatizada objetiva que rompe el build en CI (como ArchUnit para dependencias o k6 para p95 < 300 ms). **ATAM ligero** (Architecture Tradeoff Analysis Method) evalúa escenarios de riesgo críticos en 1–2 horas antes de construir infra costosa.

<details>
<summary>Capa 1: Versión esencial — Regla ejecutable de fronteras</summary>

```java
public class FitnessExample {
  static boolean noDomainToWeb(String fromLayer, String toLayer) {
    return !(fromLayer.equals("domain") && toLayer.equals("web"));
  }

  public static void main(String[] args) {
    System.out.println("domain->app=" + noDomainToWeb("domain", "app")); // true
    System.out.println("domain->web=" + noDomainToWeb("domain", "web")); // false
  }
}
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Qué medir en Fitness Functions además de capas</summary>

- **Acoplamiento y ciclos**: ArchUnit sobre bytecode compilado Java.
- **Regresión de rendimiento**: smoke de latencia p95 en CI sobre flujos calientes y presupuesto de queries SQL máximas por endpoint (`datasource-proxy`).
- **Seguridad y tamaño**: peso máximo de imagen Docker (`< 280 MB`) y cero CVEs críticos bloqueantes.

</details>

> **Trampa común:** Guardar reglas arquitectónicas exclusivamente en presentaciones de bienvenida que nadie recuerda tres sprints después.

#### Glosario del tema

- **Fitness Function**: evaluación automatizada continua que mide y protege características clave no funcionales (acoplamiento, latencia, tamaño, seguridad).
- **ATAM ligero**: taller breve estructurado sobre escenarios reales de fallo/carga para descubrir puntos sensibles (*sensitivity points*) y trade-offs antes de codificar.

#### Ejercicio verificable

¿Por qué combinar **ATAM ligero** (revisión humana de escenarios de fallo/escala) con **Fitness Functions en CI** evita tanta deuda técnica temprana?

<details>
<summary>Ver solución comentada</summary>

ATAM detecta defectos estructurales baratos de cambiar antes de escribir código (por ejemplo, dependencia circular crítica en checkout), mientras las Fitness Functions impiden que el día a día erosione esas decisiones durante meses después.

</details>

---

### Tema 3: FinOps, Right-Sizing y Observability Tax · Intermedio · 120 min

> **Problema real:** El gasto cloud crece 45% en un trimestre tras activar logs `DEBUG`, muestreo 100% de trazas y peticiones de 2 vCPU para servicios ociosos: la factura de logs y series Prometheus acaba costando más que los servidores que ejecutan el negocio.

> **Modelo mental:** **FinOps** convierte el gasto cloud en una métrica de ingeniería cotidiana (**"¿cuánto cuesta procesar un pedido?"**). **Right-Sizing** ajusta `requests`/`limits` según uso real medido (p95 CPU/RAM); controlar el **Observability Tax** evita pagar facturas gigantes por cardinalidad alta, retenciones absurdas o trazas triviales repetidas.

<details>
<summary>Capa 1: Versión esencial — Control de presupuesto y ajuste de recursos</summary>

```java
public class FinOpsExample {
  static boolean withinBudget(double cost, double budget) { return cost <= budget; }

  static int rightSize(int actualP95CpuMillicores, int requestedMillicores) {
    if (actualP95CpuMillicores < requestedMillicores / 2) {
      return Math.max(100, requestedMillicores / 2);
    }
    return requestedMillicores;
  }

  public static void main(String[] args) {
    System.out.println("budget-ok=" + withinBudget(80, 100));
    System.out.println("right-sized-cpu=" + rightSize(200, 1000) + "m");
  }
}
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Cuatro palancas rápidas para reducir el Observability Tax</summary>

1. Eliminar logs `INFO`/`DEBUG` verbosos dentro de rutas de healthcheck (`/actuator/health`) o bucles internos.
2. Filtrar métricas y spans con etiquetas de alta cardinalidad antes de enviar al almacenamiento central.
3. Aplicar **Tail Sampling** (100% errores y lentas + 2% éxitos rápidos) en OTel Collector.
4. Ajustar retención escalonada (7 días logs calientes, 30–90 días agregados/fríos en S3).

</details>

> **Trampa común:** Pedir `2 vCPU / 4 GB RAM` "por si acaso" en 20 microservicios internos de baja carga cuyo uso real medio no supera el 8%.

#### Glosario del tema

- **Right-Sizing**: ajuste periódico de capacidad asignada (CPU, RAM, instancias SQL) al consumo real observado p95/p99 más margen seguro de ráfagas.
- **Observability Tax**: porcentaje creciente del presupuesto de nube consumido en ingestar, indexar y almacenar logs, métricas y trazas.

#### Ejercicio verificable

Si activas `sampling = 100%` en OpenTelemetry sobre un endpoint de catálogo con 3.000 req/s (`99.9%` exitosas en 10 ms), ¿qué impacto económico y técnico generas?

<details>
<summary>Ver solución comentada</summary>

Generas terabytes de trazas redundantes idénticas disparando costes de red e indexación (**Observability Tax**) sin aportar señal diagnóstica nueva; aplicando Tail Sampling conservas el 100% de errores/lentas con < 5% del coste.

</details>

---

### Tema 4: Ley de Conway y Team Topologies · Intermedio · 90 min

> **Problema real:** Dos equipos distintos comparten la responsabilidad de un mismo servicio de pedidos ("backend hace código, ops hace guardias y despliegue"); cuando cae producción los tickets rebotan durante horas porque nadie tiene ownership completo (**MTTR disparado**).

> **Modelo mental:** La **Ley de Conway** recuerda que la arquitectura del software termina copiando la comunicación de tu organización. **Team Topologies** estructura cuatro tipos claros de equipos (**Stream-Aligned** dueños end-to-end de una capacidad de negocio, **Platform** que ofrece autoservicio interno, **Enabling** mentores temporales y **Complicated-Subsystem** especialistas puntuales) bajo la máxima **"You build it, you run it"**.

<details>
<summary>Capa 1: Versión esencial — Regla operativa de Ownership End-to-End</summary>

```java
public class TeamTopologyExample {
  static boolean healthyOwnership(boolean ownsCode, boolean ownsOnCall, boolean ownsSlo) {
    return ownsCode && ownsOnCall && ownsSlo;
  }

  public static void main(String[] args) {
    System.out.println("stream-aligned-ok=" + healthyOwnership(true, true, true));
    System.out.println("silo-handoff-broken=" + healthyOwnership(true, false, false));
  }
}
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Carga cognitiva (Cognitive Load)</summary>

Si entregas demasiados microservicios diminutos a un único equipo Stream-Aligned de 5 personas, su **carga cognitiva** colapsará entre pipelines, dashboards y despliegues. Un equipo plataforma interno reduce esa carga ofreciendo "Golden Paths" (plantillas CI/Helm/observabilidad listas para usar) mientras los equipos stream-aligned se enfocan en el negocio dentro de un número manejable de servicios.

</details>

> **Trampa común:** Mantener un equipo "DBA / Deploy" separado que actúa como cuello de botella de tickets para aprobar cada migración o despliegue de todos los demás equipos.

#### Glosario del tema

- **Stream-Aligned Team**: equipo autónomo multidisciplinar dueño de principio a fin de un flujo de valor de negocio (código, despliegue, SLO y operación).
- **Golden Path (Platform Engineering)**: plantilla opinada e infra de autoservicio ofrecida por el equipo plataforma para acelerar equipos de producto sin fricción.

#### Ejercicio verificable

¿Cómo reduce un **Platform Team** el riesgo de errores en seguridad y observabilidad sin convertirse en cuello de botella que despliega código por otros?

<details>
<summary>Ver solución comentada</summary>

Proveyendo plantillas base reutilizables, GitHub Actions estandarizados, módulos Terraform/Helm pre-asegurados y sidecars de telemetría listos en autoservicio (*Platform as a Product*), en vez de exigir tickets manuales para cada cambio de producto.

</details>

---

## Cierre del módulo

La gobernanza moderna no burocratiza: acelera decisiones sostenibles combinando memoria clara en Git (ADRs y C4), reglas arquitectónicas automáticas (Fitness Functions + ATAM), control financiero técnico (FinOps y Observability Tax) y equipos con ownership completo apoyados por plataformas de autoservicio.
