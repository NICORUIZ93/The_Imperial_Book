# Módulo 23 · Entrega continua y despliegue en producción de Tienda Aurora

Un microservicio no termina cuando compila en tu portátil: termina cuando se empaqueta en una imagen mínima segura sin privilegios root, sobrevive en Kubernetes con sondas diferenciadas (`startup`, `readiness`, `liveness`), autoescala con métricas claras (**HPA**) junto a rollouts progresivos (**Canary / Helm**), mantiene su estado real sincronizado con Git mediante **GitOps (ArgoCD)** y elige su runtime Java (**JVM + AOT Cache, CRaC o GraalVM Native Image**) respaldado por benchmarks reales.

## Objetivos del módulo

- Construir imágenes Docker **multi-stage** minimalistas (~220 MB, usuario no-root, `.dockerignore`).
- Configurar manifiestos Kubernetes con `requests`/`limits`, **readiness** para tráfico y **liveness** local sin depender de base de datos.
- Escalar con **HPA** y desplegar versiones **Canary** evaluadas mediante gates SLO antes de completar el 100%.
- Eliminar cambios manuales ad-hoc en producción (`drift`) mediante reconciliación **GitOps (ArgoCD)** y elegir el perfil de runtime JVM adecuado.

## Proyecto base: `tienda-aurora-deploy`

```text
tienda-aurora-deploy/
├── build.gradle.kts        # Java 25, Spring Boot 3.5.0, Actuator
├── Dockerfile              # Multi-stage JDK build -> JRE runtime USER 1000
├── .dockerignore           # build/, .git/, .idea/, *.log
└── k8s/
    ├── deployment.yaml
    ├── service.yaml
    └── hpa.yaml
```

## Aprende construyendo

### Tema 1: Dockerfile multi-stage y usuario no-root en Java · Intermedio · 120 min

> **Problema real:** Un servicio empaca el JDK entero, Gradle y el código fuente dentro de la imagen de producción: ocupa 1.2 GB, tarda minutos en desplegar y corre como `root`, exponiendo herramientas de compilación y decenas de CVEs a cualquier intruso.

> **Modelo mental:** En la fase de cocina (**stage 1: JDK + Gradle**) preparas y compilas el JAR; en la fase de servicio (**stage 2: JRE ligero + capas**) solo copias el plato terminado y corres como usuario sin privilegios (`USER 1000`).

<details>
<summary>Capa 1: Versión esencial — Dockerfile multi-stage y `.dockerignore` limpio</summary>

```dockerfile
FROM eclipse-temurin:25-jdk AS build
WORKDIR /app
COPY . .
RUN ./gradlew bootJar -x test

FROM eclipse-temurin:25-jre
WORKDIR /app
COPY --from=build /app/build/libs/*.jar app.jar
RUN useradd -r -u 1000 appuser
USER 1000
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
```

```text
# .dockerignore
build/
.git/
.idea/
*.log
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Separar capas Spring Boot y cachear dependencias</summary>

En proyectos reales copia primero `gradle/`, `gradlew`, `build.gradle.kts` y resuelve dependencias antes de hacer `COPY src/`, y usa `layertools` (`java -Djarmode=tools -jar app.jar extract --layers`) en la etapa JRE final para no re-subir dependencias Maven cada vez que cambia una línea de código Java.

</details>

> **Trampa común:** Olvidar `.dockerignore` (enviando carpetas `.git/` y `build/` al daemon Docker) o correr el contenedor Java como `root` por defecto.

#### Glosario del tema

- **Multi-stage build**: construcción Docker en dos o más etapas `FROM` donde la imagen final descarta compiladores, SDKs y código fuente.
- **Usuario no-root (`USER 1000`)**: restricción de seguridad en contenedor que impide escalar privilegios dentro del filesystem del host si el proceso sufre vulnerabilidad.

#### Ejercicio verificable

¿Por qué copiar primero `build.gradle.kts` / `pom.xml` antes que `src/` mejora dramáticamente los tiempos de build CI en Docker?

<details>
<summary>Ver solución comentada</summary>

Porque Docker reutiliza la caché de capas mientras las entradas de esa instrucción no cambien; descargar dependencias solo se re-ejecuta si cambia el archivo de dependencias, mientras editar código Java únicamente reconstruye las últimas capas ligeras.

</details>

---

### Tema 2: Kubernetes Deployments, Services, ConfigMaps y Probes · Avanzado · 150 min

> **Problema real:** Un servicio tarda 25 segundos en calentar caché e inicializar conexiones al arrancar, Kubernetes le envía peticiones al segundo 5 devolviendo errores `500`, y cuando cae PostgreSQL brevemente la sonda `liveness` depende de BD y reinicia toda la flota en cascada.

> **Modelo mental:** Kubernetes pregunta tres cosas distintas: **`startupProbe`** ("¿ya terminaste de arrancar?"), **`readinessProbe`** ("¿puedes recibir tráfico ahora mismo?") y **`livenessProbe`** ("¿sigue vivo el proceso JVM o hace falta matarlo?"). Nunca metas dependencias externas en `liveness`.

<details>
<summary>Capa 1: Versión esencial — Manifiestos Deployment y Service con probes separadas</summary>

```yaml
# k8s/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata: { name: orders-api }
spec:
  replicas: 2
  selector: { matchLabels: { app: orders-api } }
  template:
    metadata: { labels: { app: orders-api } }
    spec:
      containers:
        - name: api
          image: ghcr.io/acme/orders-api:1.0.0
          ports: [{ containerPort: 8080 }]
          readinessProbe:
            httpGet: { path: /actuator/health/readiness, port: 8080 }
          livenessProbe:
            httpGet: { path: /actuator/health/liveness, port: 8080 }
          resources:
            requests: { cpu: "100m", memory: "256Mi" }
            limits: { cpu: "500m", memory: "512Mi" }
```

```yaml
# k8s/service.yaml
apiVersion: v1
kind: Service
metadata: { name: orders-api }
spec:
  selector: { app: orders-api }
  ports: [{ port: 80, targetPort: 8080 }]
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Memoria JVM vs Limits y Graceful Shutdown</summary>

1. Ajusta `resources.requests` y `limits.memory` alineados con `-XX:MaxRAMPercentage=75.0` dejando margen suficiente para metaspace, threads y direct buffers evitando **`OOMKilled (Exit 137)`**.
2. Configura `server.shutdown: graceful` + `terminationGracePeriodSeconds: 30` para completar peticiones activas antes de apagar el contenedor durante despliegues.

</details>

> **Trampa común:** Apuntar `livenessProbe` y `readinessProbe` al mismo `/actuator/health` global conectado a base de datos o Redis: un microcorte externo provoca reinicios en cadena de todos tus pods.

#### Glosario del tema

- **`requests` vs `limits` (K8s)**: recursos mínimos garantizados por el scheduler (`requests`) frente al techo duro (`limits`) donde el kernel mata el contenedor por OOM o aplica CPU throttling.
- **Liveness vs Readiness**: liveness decide reinicio del pod; readiness decide inclusión o retiro en el balanceador de tráfico del `Service`.

#### Ejercicio verificable

Si tu aplicación Java sufre `Exit Code 137` (`OOMKilled`) recurrentemente al recibir tráfico aunque configuraste `-Xmx512m` dentro de un pod con `limits.memory: 512Mi`, ¿cuál es la causa?

<details>
<summary>Ver solución comentada</summary>

El `-Xmx512m` solo acota el *Heap* Java; la JVM además consume Metaspace, pilas de hilos, código JIT compilado y memoria nativa directa (Netty/off-heap), superando juntos los `512Mi` totales del cgroup y provocando la terminación inmediata por el kernel Linux. Hay que fijar `-Xmx` / `MaxRAMPercentage` alrededor del 70–75% del límite del contenedor.

</details>

---

### Tema 3: HPA, Helm y despliegues progresivos (Canary) · Avanzado · 120 min

> **Problema real:** Durante una campaña promocional 2 réplicas fijas colapsan a los dos minutos, y en la siguiente actualización un deploy "all-at-once" con un fallo sutil afecta al 100% de los compradores antes de que nadie reaccione.

> **Modelo mental:** **HPA (Horizontal Pod Autoscaler)** ajusta el número de réplicas según consumo real (`requests` CPU/RPS); **Helm** parametriza manifiestos repetitivos por entorno; y un despliegue **Canary** expone la nueva versión primero al 5–10% del tráfico midiendo errores/p99 antes de promocionar o revertir automáticamente.

<details>
<summary>Capa 1: Versión esencial — HPA v2 declarativo</summary>

```yaml
# k8s/hpa.yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata: { name: orders-api }
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: orders-api
  minReplicas: 2
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Rollouts Canary guiados por SLO</summary>

Un Canary real con Argo Rollouts o Flagger mide automáticamente métricas Prometheus (`errorRate < 1%`, `p99 < 300ms`) comparando el grupo canary frente a la línea base estable (`v1`). Si los KPIs se degradan, el controlador revierte pesos de inmediato hacia la versión sana sin esperar intervención manual humana.

</details>

> **Trampa común:** Configurar un HPA basado en CPU (`averageUtilization: 70`) sin haber definido `resources.requests.cpu` en el Deployment: el HPA mostrará `<unknown>` y jamás escalará.

#### Glosario del tema

- **HPA (`autoscaling/v2`)**: controlador de Kubernetes que observa utilización CPU/RAM o métricas custom Prometheus para ajustar réplicas automáticamente dentro de `minReplicas..maxReplicas`.
- **Canary Release**: estrategia de despliegue progresivo que desvía un porcentaje pequeño inicial hacia la nueva versión validando métricas antes de generalizarla.

#### Ejercicio verificable

¿Por qué un HPA puede ser insuficiente ante un pico masivo repentino por llamada a un servicio I/O lento si solo escala por CPU?

<details>
<summary>Ver solución comentada</summary>

Porque un microservicio esperando respuestas HTTP externas o queries lentas puede agotar todos sus hilos de Tomcat con apenas 15% de CPU. En cargas intensivas en I/O conviene escalar también por latencia, peticiones activas (KEDA / Prometheus adapter) o concurrencia en vuelo.

</details>

---

### Tema 4: GitOps y reconciliación continua con ArgoCD · Avanzado · 120 min

> **Problema real:** Un ingeniero arregla de urgencia un bug editando una réplica o variable en vivo mediante `kubectl edit deployment`; dos semanas después el siguiente despliegue pisa el cambio manual y el incidente reaparece sin que nadie sepa por qué.

> **Modelo mental:** En **GitOps**, un repositorio Git declarado es la **única fuente de verdad** del estado deseado en producción. Un agente dentro del clúster (**ArgoCD / Flux**) compara continuamente Git vs clúster (`desired` vs `actual`), detectando o revirtiendo automáticamente cualquier *configuration drift* manual.

<details>
<summary>Capa 1: Versión esencial — Detección automática de Drift</summary>

```java
import java.util.*;

public class GitOpsDriftExample {
  public static void main(String[] args) {
    Map<String, Object> desiredGit = Map.of("image", "orders:1.0.0", "replicas", 2);
    Map<String, Object> actualCluster = Map.of("image", "orders:0.9.0", "replicas", 2);
    boolean drift = !desiredGit.equals(actualCluster);
    System.out.println("drift-detected=" + drift);
  }
}
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Repositorio de código vs repositorio de configuración</summary>

Separa el repo de código fuente de la app (CI genera y etiqueta imagen immutable `sha-a1b2c3`) del repo GitOps de manifiestos Kustomize/Helm (`gitops-infra`): así los rollbacks consisten en hacer un simple `git revert` con pista completa de auditoría sin recompilar artefactos Java.

</details>

> **Trampa común:** Referenciar etiquetas mutables como `image: orders-api:latest` dentro de manifiestos GitOps: Git no registra qué binario concreto corre ni puede garantizar rollbacks deterministas.

#### Glosario del tema

- **Configuration Drift**: divergencia entre los archivos versionados en Git y la configuración viva desplegada en el clúster tras modificaciones manuales.
- **GitOps**: modelo operativo declarativo donde todo cambio de infraestructura se aprueba por Pull Request y un reconciliador continuo sincroniza el clúster.

#### Ejercicio verificable

¿Por qué en GitOps siempre se despliegan imágenes Docker etiquetadas por versión semántica o SHA inmutable (`1.4.2-a91f3c`) en vez de `:latest`?

<details>
<summary>Ver solución comentada</summary>

Porque `:latest` cambia silenciosamente con cada build sin generar diff en Git: impide auditoría real, vuelve imposible un `git revert` seguro y provoca que distintos nodos ejecuten imágenes distintas según cuándo hicieron pull.

</details>

---

### Tema 5: Runtime Java en contenedores (JVM + AOT Cache, CRaC y Native Image) · Avanzado · 120 min

> **Problema real:** Un servicio escala rápido a 30 pods durante picos; alguien adopta GraalVM Native Image a ciegas por leer que arranca rápido y termina sufriendo excepciones de reflexión en runtime y menor throughput sostenido en procesos largos.

> **Modelo mental:** Cada runtime Java responde a un perfil de carga medido: **JVM + Tuning** para tráfico estable 24/7 con máximo rendimiento JIT; **JVM + AOT Cache (JDK 25 / Leyden)** para acelerar arranque sin restricciones de reflexión; **CRaC** cuando controlas checkpoints de sockets/BD; y **GraalVM Native Image** para funciones *scale-to-zero* o memoria muy acotada.

<details>
<summary>Capa 1: Versión esencial — Decisión por métricas medidas</summary>

```java
public class RuntimeChoiceExample {
  static String choose(int coldStartMs, boolean dynamicReflection, boolean canCheckpoint) {
    if (coldStartMs <= 500) return "JVM_TUNED";
    if (!dynamicReflection) return "NATIVE_IMAGE";
    if (canCheckpoint) return "CRAC";
    return "JVM_TUNED_WITH_AOT_CACHE";
  }

  public static void main(String[] args) {
    System.out.println("low-latency-service=" + choose(200, true, false));
    System.out.println("serverless-zero-to-n=" + choose(8000, false, false));
    System.out.println("checkpoint-ready=" + choose(8000, true, true));
  }
}
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Validar con pruebas en el artefacto final</summary>

Nunca elijas Native Image o CRaC por intuición: mide en staging arranque real hasta HTTP `200`, consumo RSS bajo tráfico constante, latencia p99 tras 5 minutos de calentamiento JIT y pasa la suite completa de tests funcionales ejecutada dentro del binario nativo o restaurado.

</details>

> **Trampa común:** Comparar únicamente el segundo `0.1 s` de "Started Application" sin medir consumo de memoria pico ni latencia p99 bajo carga sostenida en JVM frente a binario nativo.

#### Glosario del tema

- **RSS (Resident Set Size)**: memoria física total real ocupada por el proceso en el contenedor (Heap + Metaspace + memoria nativa).
- **AOT Cache (Project Leyden)**: caché generada en fase de entrenamiento sobre JVM estándar para eliminar trabajo repetitivo de carga de clases al arrancar.

#### Ejercicio verificable

¿Por qué un servicio backend que corre 24 horas al día con tráfico intenso suele rendir igual o mejor sobre JVM estándar + AOT Cache que compilado como binario Native Image sin PGO?

<details>
<summary>Ver solución comentada</summary>

Porque el compilador JIT dinámico (C2) observa los caminos de código calientes reales en producción (desvirtualización especulativa, inlining dinámico) alcanzando mayor throughput y menor latencia p99 sostenida, sin los límites de compilación estática cerrada ni coste de build de Native Image.

</details>

---

## Cierre del módulo

Entregar microservicios Java con madurez operativa consiste en empaquetar imágenes multi-stage seguras sin root, blindar Kubernetes con probes `startup`/`readiness`/`liveness` y `requests`/`limits`, automatizar autoescalado y rollouts Canary con métricas SLO, mantener trazabilidad total mediante GitOps y elegir runtime Java guiado por mediciones reales.
