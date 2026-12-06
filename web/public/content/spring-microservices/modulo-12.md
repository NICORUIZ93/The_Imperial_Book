# Módulo 12: Contenedores multi-stage, Kubernetes, Helm y Canary

> **De dónde venimos:** En el [Módulo 11: Sagas y contratos](/curso/spring-microservices/11) dejaste listo en `~/labs/spring-microservices/aurora-spring-ms`: *Máquina de estados de Saga Pedido -> Stock -> Pago con compensación automática ante rechazo de pago*. Seguimos trabajando dentro de **la misma carpeta `~/labs/spring-microservices/aurora-spring-ms`** de **Tienda Aurora Microservicios (aurora-ms)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Ruta Spring · Contenedores multi-stage, Kubernetes, Helm y Canary**.

## Aprende construyendo

### Tema 1: Manifiesto Kubernetes completo para un microservicio Spring Boot · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir un `Deployment` y `Service` real para `pedidos-service` con `readinessProbe`, `livenessProbe` y `startupProbe`
- configurar `resources.requests` y `limits` coherentes con `-XX:MaxRAMPercentage=75.0`
- endurecer el pod con `runAsNonRoot: true` y `readOnlyRootFilesystem: true`

> **Antes de empezar:** Kubernetes gestiona el ciclo de vida de cada microservicio basándose en lo que declares en el YAML: si faltan probes, envía tráfico a un pod Spring Boot que aún está arrancando.

> **Problema real:** Al desplegar una nueva versión de `pedidos-service`, durante 15 segundos los usuarios reciben `502 Bad Gateway` porque Kubernetes envió tráfico antes de que Tomcat terminara de arrancar.

> **Modelo mental:** `startupProbe` espera pacientemente a que Spring Boot arranque; `readinessProbe` avisa cuándo abrir la puerta al tráfico; y `livenessProbe` detecta si el proceso se quedó congelado y necesita reinicio.

#### Cómo funciona

```mermaid
flowchart LR
  Pod["Pod pedidos-service"] --> S["startupProbe -> espera arranque JVM"]
  S --> R["readinessProbe (/actuator/health/readiness) -> recibe tráfico"]
  S --> L["livenessProbe (/actuator/health/liveness) -> reinicia si se cuelga"]
```

1. **Añadir `startupProbe`:** Evita que `livenessProbe` mate pods Spring Boot antes de que acaben de arrancar.
2. **Igualar `requests` y `limits` de memoria:** Otorga calidad de servicio predecible y evita expulsiones inesperadas (`OOMKilled`).
3. **Añadir `preStop` breve + `graceful shutdown`:** Da tiempo a `kube-proxy`/Ingress a sacar el pod de la rotación antes de cerrar conexiones.

#### Glosario del tema
- **`startupProbe`:** Sonda inicial que desactiva `liveness` y `readiness` hasta confirmar que el contenedor arrancó por primera vez.
- **`OOMKilled` (código 137):** Terminación forzada por el kernel cuando el contenedor supera su `limits.memory`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/spring-microservices/aurora-spring-ms` · Archivo que creas o editas ahora: `k8s/pedidos-deployment.yaml` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/spring-microservices/aurora-spring-ms`: `catalogo-service/build.gradle.kts` · Comando para probarlo: `kubectl apply --dry-run=client -f k8s/pedidos-deployment.yaml`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p k8s
```

**Paso 2 — Escribe `k8s/pedidos-deployment.yaml`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: pedidos-service
spec:
  replicas: 2
  selector:
    matchLabels: { app: pedidos-service }
  template:
    metadata:
      labels: { app: pedidos-service }
    spec:
      terminationGracePeriodSeconds: 35
      securityContext:
        runAsNonRoot: true
        runAsUser: 10001
      containers:
        - name: pedidos
          image: aurora-pedidos:1.0.0
          ports: [{ containerPort: 8082 }]
          env:
            - name: JAVA_TOOL_OPTIONS
              value: "-XX:MaxRAMPercentage=75.0"
          resources:
            requests: { cpu: "250m", memory: "512Mi" }
            limits:   { cpu: "1000m", memory: "512Mi" }
          startupProbe:
            httpGet: { path: /actuator/health/liveness, port: 8082 }
            failureThreshold: 30
            periodSeconds: 2
          readinessProbe:
            httpGet: { path: /actuator/health/readiness, port: 8082 }
            periodSeconds: 5
          livenessProbe:
            httpGet: { path: /actuator/health/liveness, port: 8082 }
            periodSeconds: 10
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
kubectl apply --dry-run=client -f k8s/pedidos-deployment.yaml
```

Fíjate en la coherencia: `memory: 512Mi` + `MaxRAMPercentage=75.0` deja ~384 MiB para Heap y ~128 MiB para Metaspace/Stacks, evitando `OOMKilled`; `terminationGracePeriodSeconds: 35` cubre holgadamente el `graceful shutdown` de 30 s.

> **Salida esperada:**
> ```text
> deployment.apps/pedidos-service configured (dry run)
> ```

> **Trampa común:** Poner `image: aurora-pedidos:latest` en Kubernetes: hace imposible saber qué versión corre o hacer un rollback fiable.

> **Si algo falla:**
> - **Pod entra en `CrashLoopBackOff` por `OOMKilled`:** Sube `limits.memory` o baja `-XX:MaxRAMPercentage` (por ejemplo a `70.0`).

> **Dudas frecuentes:**
> - *¿Por qué `replicas: 2` y un `PodDisruptionBudget` (`minAvailable: 1`)?* Para que un mantenimiento de nodos en Kubernetes nunca tumbe la última réplica viva.

#### Ejercicio verificable 1
¿Por qué es importante incluir `startupProbe` en un `Deployment` de Spring Boot en Kubernetes?

**Respuesta esperada:** Para evitar que livenessProbe reinicie prematuramente el pod mientras Spring Boot aún está arrancando

</details>

### Tema 2: Empaquetado repetible con Helm y separación de entornos · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- evitar copiar y pegar YAML entre `dev`, `staging` y `prod` usando un chart Helm parametrizado
- separar `values.yaml` base de `values-prod.yaml` (réplicas, recursos, hosts)
- validar el YAML generado antes de aplicar con `helm template` y `helm upgrade --atomic`

> **Antes de empezar:** Mantener 12 archivos YAML casi idénticos por cada microservicio y entorno acaba provocando que un cambio de seguridad en `staging` nunca llegue a `prod`.

> **Problema real:** Un ingeniero copia el `Deployment` de `dev` a `prod` y olvida cambiar `replicas: 1` y el nivel de log `DEBUG`.

> **Modelo mental:** Un **Helm Chart** es una plantilla de microservicio (`templates/`) combinada con un archivo corto de parámetros por entorno (`values-prod.yaml`): un solo molde para toda la flota.

#### Cómo funciona

```mermaid
flowchart LR
  Chart["Chart aurora-service (templates/)"] --> Merge["helm upgrade --atomic"]
  Val["values-prod.yaml (replicas=3, tag=1.2.0)"] --> Merge
  Merge --> K8s["Despliegue en Kubernetes (rollback automático si falla)"]
```

1. **Parametrizar tag inmutable:** `--set image.tag=$GIT_SHA` asegura trazabilidad exacta al commit.
2. **Usar `helm upgrade --install --atomic`:** Si los nuevos pods no pasan `readinessProbe`, Helm hace rollback automático a la versión anterior sana.
3. **Auditar con `helm template` en CI:** Permite pasar linters como `kubeconform` o `conftest` antes de tocar el clúster.

#### Glosario del tema
- **Helm Chart:** Paquete de plantillas Kubernetes parametrizables con historial de releases y rollback integrado.
- **`helm upgrade --atomic`:** Despliegue Helm que revierte automáticamente a la release previa si la actualización no llega a estado saludable dentro del timeout.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/spring-microservices/aurora-spring-ms` · Archivo que creas o editas ahora: `helm/pedidos/values-prod.yaml` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/spring-microservices/aurora-spring-ms`: `catalogo-service/build.gradle.kts` · Comando para probarlo: `cat helm/pedidos/values-prod.yaml`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p helm/pedidos
```

**Paso 2 — Escribe `helm/pedidos/values-prod.yaml`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```yaml
replicaCount: 3
image:
  repository: ghcr.io/aurora/pedidos-service
  tag: "1.0.0"
resources:
  requests: { cpu: "500m", memory: "768Mi" }
  limits:   { cpu: "1500m", memory: "768Mi" }
autoscaling:
  enabled: true
  minReplicas: 3
  maxReplicas: 10
  targetCPUUtilizationPercentage: 70
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
cat helm/pedidos/values-prod.yaml
```

Todas las diferencias de producción (3 réplicas mínimas, HPA hasta 10, tag inmutable `1.0.0`) viven en 12 líneas limpias.

> **Salida esperada:**
> ```text
> Archivo values-prod.yaml parametrizado y listo para helm upgrade --atomic
> ```

> **Trampa común:** Guardar contraseñas reales en texto plano dentro de `values-prod.yaml` en Git: inyecta referencias a External Secrets Operator / Vault.

> **Si algo falla:**
> - **`helm upgrade` se queda bloqueado:** Usa `--timeout 3m --atomic` y revisa `kubectl describe pod` para ver por qué no pasó `readinessProbe`.

> **Dudas frecuentes:**
> - *¿Helm o Kustomize?* Helm brilla cuando empaquetas muchos microservicios con la misma plantilla; Kustomize brilla cuando prefieres parches YAML puros sin sintaxis Go template.

#### Ejercicio verificable 2
¿Qué efecto tiene pasar la bandera `--atomic` a `helm upgrade` cuando la nueva versión falla su `readinessProbe`?

**Respuesta esperada:** Helm revierte automáticamente el despliegue a la release anterior sana

</details>

### Tema 3: Autoescalado HPA y entregas progresivas Canary sin cortes · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- configurar un `HorizontalPodAutoscaler` (HPA) con `requests` definidos para escalar bajo picos
- reducir el radio de impacto de un bug liberando la v2 primero al 10 % del tráfico (Canary)
- automatizar el rollback si la tasa de errores `5xx` del Canary supera el umbral SLO

> **Antes de empezar:** En un Rolling Update estándar, si v2 tiene un bug sutil de lógica que pasa `readiness`, llega al 100 % de los clientes en un minuto.

> **Problema real:** Se despliega v2 de `pedidos-service` con un bug en descuentos de cupones y afecta al 100 % de las ventas antes de que nadie reaccione.

> **Modelo mental:** Un despliegue **Canary** prueba la v2 primero con el 10 % del tráfico durante 5 minutos mirando Prometheus (`5xx` y `p99`): si todo va bien sube a 50 % y 100 %; si suben errores, regresa a 0 % automáticamente.

#### Cómo funciona

```mermaid
flowchart LR
  Tr["Tráfico entrante"] -->|"90%"| V1["pedidos v1 (estable)"]
  Tr -->|"10%"| V2["pedidos v2 (Canary)"]
  V2 -->|"¿5xx < 0.5% en Prometheus?"| Prom{"Argo Rollouts"}
  Prom -->|"Sí"| Full["Promover 100%"]
  Prom -->|"No"| Back["Rollback automático a v1"]
```

1. **Declarar `resources.requests.cpu`:** Sin `requests`, el HPA no puede calcular el porcentaje de uso y permanece inactivo.
2. **Separar métricas por versión (`version=v1|v2`):** Permite comparar `5xx` y latencia del Canary frente a la versión estable.
3. **Automatizar promoción/rollback:** Herramientas como Argo Rollouts o Flagger evalúan PromQL automáticamente en cada etapa (10 % -> 30 % -> 100 %).

#### Glosario del tema
- **Canary Deployment:** Estrategia de entrega progresiva que desvía un pequeño porcentaje inicial de tráfico a la nueva versión antes de promoverla al 100 %.
- **HPA (HorizontalPodAutoscaler):** Controlador de Kubernetes que ajusta automáticamente el número de réplicas según CPU, memoria o métricas personalizadas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/spring-microservices/aurora-spring-ms` · Archivo que creas o editas ahora: `k8s/pedidos-hpa.yaml` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/spring-microservices/aurora-spring-ms`: `catalogo-service/build.gradle.kts` · Comando para probarlo: `kubectl apply --dry-run=client -f k8s/pedidos-hpa.yaml`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p k8s
```

**Paso 2 — Escribe `k8s/pedidos-hpa.yaml`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: pedidos-service-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: pedidos-service
  minReplicas: 2
  maxReplicas: 8
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
kubectl apply --dry-run=client -f k8s/pedidos-hpa.yaml
```

Cuando el consumo medio de CPU supera el 70 % de los `250m` solicitados en `requests`, Kubernetes añade réplicas hasta un techo seguro de `8`.

> **Salida esperada:**
> ```text
> horizontalpodautoscaler.autoscaling/pedidos-service-hpa configured (dry run)
> ```

> **Trampa común:** Olvidar que el Canary requiere migraciones de base de datos compatibles con v1 y v2 simultáneamente (*Expand & Contract* del Módulo 22).

> **Si algo falla:**
> - **HPA muestra `<unknown>/70%`:** Verifica que el `Deployment` tiene `resources.requests.cpu` definido y que `metrics-server` está instalado en el clúster.

> **Dudas frecuentes:**
> - *¿Qué diferencia hay entre Blue-Green y Canary?* Blue-Green mantiene dos entornos completos al 100 % y cambia el tráfico de golpe; Canary mueve el tráfico gradualmente (10 % -> 50 % -> 100 %) con menos coste de infraestructura.

#### Ejercicio verificable 3
¿Por qué un `HorizontalPodAutoscaler` basado en CPU no puede funcionar si el `Deployment` omite `resources.requests.cpu`?

**Respuesta esperada:** Porque el porcentaje objetivo (ej. 70 %) se calcula respecto al valor declarado en resources.requests.cpu

</details>

> **Hacia dónde vamos:** Ya tienes listo *Manifiestos Kubernetes completos para pedidos-service con probes Actuator, PDB y estrategia Canary* dentro de `~/labs/spring-microservices/aurora-spring-ms`. En el [Módulo 13: Gobernanza y FinOps](/curso/spring-microservices/13) continuaremos sobre estos mismos archivos para avanzar a **Ruta Spring · Gobernanza técnica: ADRs, C4, Spring Modulith y FinOps**.
