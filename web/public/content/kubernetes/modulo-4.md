# Módulo 4: Probes (startup, liveness, readiness) y gestión de recursos (requests/limits)

> **De dónde venimos:** En el [Módulo 3: ConfigMaps y Secrets](/curso/kubernetes/3) dejaste listo en `~/labs/kubernetes/aurora-k8s`: *ConfigMap manifests/04-configmap.yaml y estrategia segura de Secrets en aurora-k8s*. Seguimos trabajando dentro de **la misma carpeta `~/labs/kubernetes/aurora-k8s`** de **Plataforma Tienda Aurora K8s (aurora-k8s)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Probes (startup, liveness, readiness) y gestión de recursos (requests/limits)**.

## Aprende construyendo

### Tema 1: startupProbe, readinessProbe y livenessProbe: qué hace exactamente cada una · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar `startupprobe` para apps con arranque lento (ej. jvm/spring): Evita que `liveness` mate la app antes de terminar de encender
- mantener `livenessprobe` ligera y sin dependencias externas: Nunca compruebes servicios vecinos en `liveness`
- configurar `manifests/05-deployment-probes.yaml` con las 3 probes y recursos: Estándar de producción

> **Antes de empezar:** Sin probes, Kubernetes asume que tu app está lista el milisegundo que arranca el proceso —y manda usuarios a recibir errores `502` mientras todavía está inicializando.

> **Problema real:** Confundir `liveness` con `readiness` provoca reinicios masivos en bucle cuando una base de datos tiene 2 segundos de lentitud.

> **Modelo mental:** **`startupProbe`**: «¿ya terminó de arrancar la primera vez?»; **`readinessProbe`**: «¿puedo enviarte tráfico de clientes ahora?» (si falla, solo te saca del Service, NO te mata); **`livenessProbe`**: «¿sigues vivo o estás colgado en deadlock?» (si falla, reinicia el contenedor).

#### Cómo funciona

```mermaid
flowchart LR
  S["1. startupProbe OK"] --> R["2. readinessProbe -> Entra al Service"]
  S --> L["3. livenessProbe -> Si falla reinicia"]
```

1. **Usar `startupProbe` para apps con arranque lento (ej. JVM/Spring):** Evita que `liveness` mate la app antes de terminar de encender.
2. **Mantener `livenessProbe` ligera y SIN dependencias externas:** Nunca compruebes servicios vecinos en `liveness`.
3. **Configurar `manifests/05-deployment-probes.yaml` con las 3 probes y recursos:** Estándar de producción.

#### Glosario del tema
- **`readinessProbe`:** Controla si el Pod se incluye en los Endpoints del Service para recibir tráfico.
- **`livenessProbe`:** Controla si el kubelet debe reiniciar el contenedor por bloqueo irrecuperable.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora K8s (aurora-k8s)** · Carpeta única `~/labs/kubernetes/aurora-k8s` · Archivo que creas o editas ahora: `manifests/05-deployment-probes.yaml` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kubernetes/aurora-k8s`: `manifests/04-configmap.yaml` · Comando para probarlo: `test -f manifests/05-deployment-probes.yaml && echo "Deployment con probes y cuotas listo"`.

Asegúrate de estar dentro de `~/labs/kubernetes/aurora-k8s` y crea o actualiza `manifests/05-deployment-probes.yaml`:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: aurora-api
  namespace: aurora
spec:
  replicas: 2
  selector:
    matchLabels: { app: aurora-api }
  template:
    metadata:
      labels: { app: aurora-api }
    spec:
      containers:
        - name: api
          image: nginx:1.27-alpine
          ports: [{ containerPort: 80 }]
          envFrom:
            - configMapRef: { name: aurora-config }
          resources:
            requests: { cpu: "100m", memory: "128Mi" }
            limits: { cpu: "500m", memory: "256Mi" }
          startupProbe:
            httpGet: { path: /, port: 80 }
            failureThreshold: 12
            periodSeconds: 5
          readinessProbe:
            httpGet: { path: /, port: 80 }
            periodSeconds: 5
          livenessProbe:
            httpGet: { path: /, port: 80 }
            periodSeconds: 15
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
test -f manifests/05-deployment-probes.yaml && echo "Deployment con probes y cuotas listo"
```

Este Deployment ya es apto para producción: `startupProbe` protege el arranque, `readiness` controla tráfico y `requests/limits` permiten HPA y planificación limpia.

> **Salida esperada:**
> ```text
> Deployment con probes y cuotas listo
> ```

> **Trampa común:** Poner la misma URL que revisa PostgreSQL y Redis dentro de `livenessProbe`: si Redis cae 5 segundos, Kubernetes mata todos tus Pods a la vez.

> **Si algo falla:**
> - **En Spring Boot:** Apunta `liveness` a `/actuator/health/liveness` y `readiness` a `/actuator/health/readiness`.

> **Dudas frecuentes:**
> - *¿Qué significa `100m` de CPU?* 100 milicores = 0,1 núcleos de CPU (`1000m` = 1 núcleo completo).

#### Ejercicio verificable 1
¿Qué acción toma Kubernetes cuando falla `readinessProbe` frente a cuando falla `livenessProbe`?

**Respuesta esperada:** Si falla readiness saca el Pod del tráfico del Service sin reiniciarlo; si falla liveness reinicia el contenedor

</details>

### Tema 2: Requests, Limits y clases QoS (Guaranteed, Burstable, BestEffort) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- definir siempre `requests.cpu`, `requests.memory` y `limits.memory`: Obligatorio para planificación sana y HPA
- evitar límites de cpu demasiado bajos que disparen *cpu throttling*: Mide uso real en Prometheus antes de apretar `limits.cpu`
- usar `limitrange` y `resourcequota` en el namespace `aurora`: Impide que un Deployment olvide declarar recursos

> **Antes de empezar:** `requests` es lo que Kubernetes **reserva** para colocar tu Pod en un nodo; `limits` es el **techo** máximo que puede consumir.

> **Problema real:** Desplegar Pods sin `requests` ni `limits` (clase `BestEffort`): si falta memoria en el nodo, son los primeros que Kubernetes desaloja.

> **Modelo mental:** Piensa en `requests` como la mesa reservada en un restaurante y `limits` como el consumo máximo permitido: si `requests == limits` en CPU y RAM obtienes clase **Guaranteed** (últimos en ser desalojados bajo presión).

#### Cómo funciona

```mermaid
flowchart LR
  Q1["Guaranteed (req==lim)"] --> Q2["Burstable (req<lim)"] --> Q3["BestEffort (sin cuotas · 1ros en caer)"]
```

1. **Definir siempre `requests.cpu`, `requests.memory` y `limits.memory`:** Obligatorio para planificación sana y HPA.
2. **Evitar límites de CPU demasiado bajos que disparen *CPU throttling*:** Mide uso real en Prometheus antes de apretar `limits.cpu`.
3. **Usar `LimitRange` y `ResourceQuota` en el namespace `aurora`:** Impide que un Deployment olvide declarar recursos.

#### Glosario del tema
- **`requests` vs `limits`:** `requests` garantiza capacidad mínima para el scheduler; `limits` fija el techo en cgroups (si excede memoria -> OOMKilled).
- **QoS (Quality of Service):** Prioridad de supervivencia del Pod (`Guaranteed`, `Burstable`, `BestEffort`) cuando un nodo se queda sin memoria.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora K8s (aurora-k8s)** · Carpeta única `~/labs/kubernetes/aurora-k8s` · Archivo que creas o editas ahora: `manifests/06-resource-quota.yaml` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kubernetes/aurora-k8s`: `manifests/00-namespace.yaml` · Comando para probarlo: `test -f manifests/06-resource-quota.yaml && echo "ResourceQuota lista"`.

Asegúrate de estar dentro de `~/labs/kubernetes/aurora-k8s` y crea o actualiza `manifests/06-resource-quota.yaml`:

```yaml
apiVersion: v1
kind: ResourceQuota
metadata:
  name: cuota-aurora
  namespace: aurora
spec:
  hard:
    requests.cpu: "4"
    requests.memory: 4Gi
    limits.memory: 8Gi
    pods: "20"
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
test -f manifests/06-resource-quota.yaml && echo "ResourceQuota lista"
```

Un `ResourceQuota` garantiza que ningún error de escalado en el namespace `aurora` pueda agotar el clúster entero.

> **Salida esperada:**
> ```text
> ResourceQuota lista
> ```

> **Trampa común:** Activar un `ResourceQuota` en un namespace sin crear un `LimitRange` por defecto: cualquier Pod que olvide `requests/limits` será rechazado al crearse.

> **Si algo falla:**
> - **Tip:** Combina siempre `ResourceQuota` con un `LimitRange` para asignar valores por defecto seguros.

> **Dudas frecuentes:**
> - *¿Por qué muchos expertos en K8s fijan `requests.memory == limits.memory` pero dejan `limits.cpu` amplio o sin techo?* Porque memoria no es comprimible (OOM mata el Pod), mientras CPU sí es comprimible y límites de CPU muy ajustados causan latencia por throttling.

#### Ejercicio verificable 2
¿Qué clase QoS recibe un Pod cuando no especifica ningún `requests` ni `limits`, y qué consecuencia tiene cuando el nodo se queda sin RAM?

**Respuesta esperada:** BestEffort, lo que lo convierte en el primer candidato en ser desalojado por el kubelet

</details>

### Tema 3: Apagado sin cortes (Zero-Downtime): preStop hook y terminationGracePeriodSeconds · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- añadir `prestop: { exec: { command: ["sh", "-c", "sleep 5"] } }` en apps críticas: Elimina los `502` de carrera de red en despliegues
- ajustar `terminationgraceperiodseconds` (por defecto 30 s) mayor que tu petición más larga + `prestop`: Evita `SIGKILL` prematuro
- confirmar que tu app maneja `sigterm` limpiamente: Cierre completo con cero peticiones caídas

> **Antes de empezar:** Al apagar un Pod en un RollingUpdate pasan dos cosas EN PARALELO: se envía `SIGTERM` al contenedor Y se actualiza el balanceo de red. Durante unos milisegundos todavía pueden llegar peticiones nuevas.

> **Problema real:** Durante cada despliegue aparecen 3 o 4 errores `502 Bad Gateway` aunque tu app ya escucha `SIGTERM`.

> **Modelo mental:** Añadir un `lifecycle.preStop` de 5 segundos le dice al Pod: «espera 5 segundos mientras todos los proxies terminan de quitarte del balanceador, y recién ahí cierra tus conexiones con `SIGTERM`».

#### Cómo funciona

```mermaid
flowchart LR
  Del["Terminar Pod"] -->|"en paralelo"| Net["Saca Pod de Endpoints"]
  Del -->|"1. preStop sleep 5"| Sig["2. SIGTERM -> cierre limpio 0 errores"]
```

1. **Añadir `preStop: { exec: { command: ["sh", "-c", "sleep 5"] } }` en apps críticas:** Elimina los `502` de carrera de red en despliegues.
2. **Ajustar `terminationGracePeriodSeconds` (por defecto 30 s) mayor que tu petición más larga + `preStop`:** Evita `SIGKILL` prematuro.
3. **Confirmar que tu app maneja `SIGTERM` limpiamente:** Cierre completo con cero peticiones caídas.

#### Glosario del tema
- **`preStop` hook:** Acción ejecutada justo antes de enviar `SIGTERM` al contenedor durante su terminación.
- **`terminationGracePeriodSeconds`:** Tiempo máximo que Kubernetes espera tras iniciar la terminación antes de enviar `SIGKILL`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora K8s (aurora-k8s)** · Carpeta única `~/labs/kubernetes/aurora-k8s` · Archivo que creas o editas ahora: `docs/zero-downtime-k8s.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kubernetes/aurora-k8s`: `manifests/05-deployment-probes.yaml` · Comando para probarlo: `test -f docs/zero-downtime-k8s.md && echo "Receta zero-downtime lista"`.

Asegúrate de estar dentro de `~/labs/kubernetes/aurora-k8s` y crea o actualiza `docs/zero-downtime-k8s.md`:

```markdown
# Receta Zero-Downtime en Kubernetes
1. `readinessProbe` configurada.
2. `maxUnavailable: 0` en `RollingUpdate`.
3. `lifecycle.preStop` de 5 s + manejo de `SIGTERM` en la aplicación.
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
test -f docs/zero-downtime-k8s.md && echo "Receta zero-downtime lista"
```

Estas 3 piezas juntas logran despliegues 100 % invisibles para los usuarios incluso bajo miles de peticiones por segundo.

> **Salida esperada:**
> ```text
> Receta zero-downtime lista
> ```

> **Trampa común:** Poner `preStop: sleep 35` dejando `terminationGracePeriodSeconds: 30`: Kubernetes matará el Pod con `SIGKILL` antes siquiera de enviar `SIGTERM`.

> **Si algo falla:**
> - **Regla:** `terminationGracePeriodSeconds` incluye el tiempo de `preStop` + el tiempo de `SIGTERM`.

> **Dudas frecuentes:**
> - *¿Aplica también a `PodDisruptionBudget`?* Sí: en el Módulo 8 protegeremos el mínimo de réplicas vivas durante mantenimientos de nodos.

#### Ejercicio verificable 3
¿Por qué añadir un breve `preStop` (`sleep 5`) reduce errores `502` durante un RollingUpdate en Kubernetes?

**Respuesta esperada:** Porque da tiempo a que kube-proxy e Ingress retiren el Pod de sus tablas de enrutamiento antes de que el proceso cierre conexiones al recibir SIGTERM

</details>

> **Hacia dónde vamos:** Ya tienes listo *Deployment endurecido manifests/05-deployment-probes.yaml con las 3 probes y cuotas CPU/RAM* dentro de `~/labs/kubernetes/aurora-k8s`. En el [Módulo 5: PVC y StatefulSets](/curso/kubernetes/5) continuaremos sobre estos mismos archivos para avanzar a **Almacenamiento persistente: PersistentVolumeClaim (PVC) y StatefulSets**.
