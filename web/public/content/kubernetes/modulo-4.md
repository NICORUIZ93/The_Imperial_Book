# Módulo 4: Scheduling, `requests`/`limits`, calidad de servicio y afinidad

> **Tu punto de partida real:** Ya sabes desplegar cargas con estado y configuración separada. Sin embargo, si no declaras recursos en tus Pods, el planificador (`kube-scheduler`) los coloca a ciegas y una sola aplicación con fuga de memoria puede expulsar al resto en el mismo nodo. Aquí dominas **`requests` y `limits`**, las tres **clases QoS**, el control fino de ubicación (**afinidad, `taints` y `tolerations`**) y la alta disponibilidad real durante mantenimientos (**`PodDisruptionBudget`**).

> **De dónde venimos:** En el [Módulo 3: Config y persistencia](/curso/kubernetes/3) cerraste *Aplicación desacoplada por Namespace con ConfigMap, Secret, almacenamiento PVC persistente y Job*. Ahora abres `~/labs/kubernetes/m4` dentro del proyecto **Tienda Aurora en Kubernetes** para dar el siguiente paso lógico: **Scheduling, requests/limits, calidad de servicio y afinidad**.

## Aprende construyendo

### Tema 1: Requests, limits y clases QoS (Guaranteed, Burstable, BestEffort) · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir exactamente qué decide **`resources.requests`** (reserva garantizada para el scheduler) frente a **`resources.limits`** (techo máximo en cgroups);
- explicar por qué superar el límite de **CPU** produce ralentización (*throttling*), mientras superar el límite de **memoria** mata el contenedor con **`OOMKilled` (Exit 137)**;
- clasificar cualquier Pod en **`Guaranteed`**, **`Burstable`** o **`BestEffort`** para predecir qué Pod sobrevive cuando un nodo se queda sin RAM.

> **Antes de seguir:** El `kube-scheduler` no mira cuánta RAM está usando un Pod en vivo para decidir si cabe en un nodo: mira exclusivamente la suma de `requests` declarados en los Pods ya asignados allí.

> **Problema real:** Despliegas diez microservicios sin `requests` ni `limits` (`BestEffort`). Uno de ellos tiene una fuga de memoria y crece hasta ocupar el 95 % del nodo. El kernel Linux entra en pánico por falta de RAM y el `kubelet` empieza a desalojar (*evict*) Pods al azar, tumbando primero tu pasarela de pagos crítica mientras el culpable sigue corriendo.

> **Modelo mental:**
> - **`requests`** es el **asiento reservado** que compras al subir al avión: Kubernetes te garantiza al menos `250m` de CPU y `256Mi` de RAM, y nunca sienta en ese nodo a más Pods si ya no quedan asientos libres.
> - **`limits`** es el **tope máximo del bufé**: si un contenedor intenta pedir más CPU de su `limit`, el kernel simplemente lo frena unos milisegundos (*CPU throttling*); si intenta consumir más RAM de su `limit`, el kernel no puede "desacelerar" la memoria y ejecuta un **`OOMKilled` (`Exit Code 137`)**.
> - **Orden de desalojo (QoS):** Cuando falta memoria real en el nodo, Kubernetes expulsa primero a **`BestEffort`** (sin requests ni limits), luego a **`Burstable`** (requests < limits) y protege hasta el último suspiro a **`Guaranteed`** (`requests == limits` en CPU y memoria para todos los contenedores).

#### Cómo funciona

```mermaid
flowchart LR
  Req["requests (CPU + Mem)"] -->|"Usa kube-scheduler para ubicar"| Node["Reserva garantizada en Nodo"]
  Lim["limits (CPU + Mem)"] -->|"Aplica cgroups Linux"| Kern["CPU > limit -> Throttle | RAM > limit -> OOMKilled 137"]
  Req --> QoS["Clase QoS: Guaranteed (req == lim) > Burstable > BestEffort"]
```

1. **Unidad de CPU (`m`):** `1000m` equivale a `1` vCPU completo; `250m` equivale a un cuarto de núcleo.
2. **Unidad de memoria (`Mi` vs `M`):** Usa potencias binarias (`Mi`, `Gi`: mebibytes/gibibytes) para coincidir con el sistema operativo y cgroups.
3. **Regla práctica de límites de CPU:** Muchos equipos expertos fijan `requests.memory == limits.memory` (para evitar sorpresas OOM en el nodo), pero dejan `limits.cpu` amplio o sin tope estricto en cargas sensibles a latencia para evitar micro-pausas por *CPU throttling* innecesario (aunque para lograr QoS `Guaranteed` estricta sí debes igualar CPU y memoria).

#### Glosario del tema
- **QoS Class (`Guaranteed`, `Burstable`, `BestEffort`):** Clasificación asignada automáticamente por Kubernetes según la relación entre `requests` y `limits` que determina la prioridad de supervivencia ante presión de memoria en un nodo.
- **`OOMKilled` (código 137):** Terminación forzosa de un contenedor por el gestor *Out-Of-Memory* del kernel al intentar superar su `limits.memory`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora en Kubernetes** · Carpeta `~/labs/kubernetes/m4` · Archivo/entorno terminal en `~/labs/kubernetes/m4` · Estado previo: arrancas limpio en `~/labs/kubernetes/m4` tras completar la preparación inicial del capítulo · Ejecución: `mkdir -p ~/k8s-lab-m4 && cd ~/k8s-lab-m4`.

Despliega dos Pods lado a lado —uno sin recursos (`BestEffort`) y otro con `requests == limits` (`Guaranteed`)— y verifica la propiedad `status.qosClass` asignada automáticamente por Kubernetes:

```bash
mkdir -p ~/k8s-lab-m4 && cd ~/k8s-lab-m4
cat <<'EOF' > qos-demo.yaml
apiVersion: v1
kind: Pod
metadata:
  name: pod-besteffort
spec:
  containers:
    - name: app
      image: alpine:3.20
      command: ["sleep", "120"]
---
apiVersion: v1
kind: Pod
metadata:
  name: pod-guaranteed
spec:
  containers:
    - name: app
      image: alpine:3.20
      command: ["sleep", "120"]
      resources:
        requests:
          cpu: "100m"
          memory: "64Mi"
        limits:
          cpu: "100m"
          memory: "64Mi"
EOF

kubectl apply -f qos-demo.yaml
kubectl wait --for=condition=Ready pod/pod-besteffort pod/pod-guaranteed --timeout=45s
kubectl get pod pod-besteffort -o jsonpath='{.metadata.name} -> {.status.qosClass}{"\n"}'
kubectl get pod pod-guaranteed -o jsonpath='{.metadata.name} -> {.status.qosClass}{"\n"}'
kubectl delete -f qos-demo.yaml
```

> **Salida esperada:** `pod-besteffort -> BestEffort` y `pod-guaranteed -> Guaranteed`.

> **Trampa común:** Declarar únicamente `limits:` en el YAML pensando que dejaste `requests` opcional: Kubernetes copia automáticamente el valor de `limits` hacia `requests` por detrás cuando omites `requests`, convirtiéndolo en `Guaranteed` y quizás reservando mucho más espacio del que pensabas en el scheduler.

> **Si algo falla:**
> - **El Pod queda en `Pending` con `Insufficient cpu` o `Insufficient memory`:** Tu `requests` supera la capacidad disponible en los nodos actuales del clúster; reduce el `request` o añade un nodo.

> **Dudas frecuentes:**
> - *¿Qué ocurre cuando un Pod muere por `OOMKilled`?* En `kubectl get pods` verás el estado `OOMKilled` o `CrashLoopBackOff`, y en `kubectl describe pod` aparecerá `Last State: Terminated, Reason: OOMKilled, Exit Code: 137`.

#### Ejercicio verificable 1
¿Qué clase de calidad de servicio (`qosClass`) asigna Kubernetes a un Pod cuyos contenedores definen exactamente iguales `requests` y `limits` tanto de CPU como de memoria?

**Respuesta esperada:** Guaranteed
</details>

### Tema 2: NodeSelector, afinidad, taints y tolerations en el scheduler · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- dirigir Pods hacia nodos con hardware específico (SSD, GPU, zona) usando **`nodeSelector`** o **`nodeAffinity`**;
- evitar que dos réplicas de un mismo servicio aterricen en el mismo nodo mediante **`podAntiAffinity`**;
- reservar nodos dedicados repeliendo Pods comunes mediante **`taints`** en el nodo y **`tolerations`** en el Pod.

> **Antes de seguir:** Por defecto el `kube-scheduler` reparte Pods buscando solo equilibrio de recursos; no sabe que ciertos nodos tienen GPU costosa o que dos réplicas tuyas jamás deberían convivir en una misma máquina física.

> **Problema real:** Tienes un nodo especial con GPU cara para entrenamiento de IA y tres nodos normales de CPU. Sin configurar nada, el scheduler coloca allí Pods web comunes y llena la RAM del nodo con GPU; cuando llega tu tarea de IA, queda atascada en `Pending` sin poder entrar.

> **Modelo mental:** La ubicación en Kubernetes combina atracción y repulsión:
> - **Afinidad (`nodeAffinity` / `podAntiAffinity`)** es la **preferencia magnética del pasajero** (*"quiero sentarme en ventana con GPU"*, o *"no me sientes junto a otro clon mío en la misma fila por si falla esa máquina"*).
> - **Taints y Tolerations** son el **derecho de admisión del nodo**: el nodo lleva una mancha (*taint* como `gpu=true:NoSchedule`) que **repele** a todo el mundo por defecto; únicamente los Pods que traen el permiso exacto (*toleration*) pueden aterrizar allí.

#### Cómo funciona

```mermaid
flowchart LR
  Pod["Pod IA (nodeAffinity: gpu=true + toleration)"] --> Sched["kube-scheduler"]
  Normal["Pod Web normal (sin toleration)"] --> Sched
  Sched -->|"Rechazado por Taint"| N_GPU["Nodo GPU (taint gpu=true:NoSchedule)"]
  Sched -->|"Acepta Pod IA"| N_GPU
  Sched -->|"Coloca Pod Web"| N_CPU["Nodo CPU estándar"]
```

1. **Reglas duras vs blandas:** `requiredDuringSchedulingIgnoredDuringExecution` bloquea el despliegue si no hay nodo que cumpla; `preferredDuringScheduling...` intenta cumplirlo pero coloca el Pod igual si no queda más remedio.
2. **`Taint` ≠ Atraer:** Un `toleration` únicamente *permite* al Pod entrar al nodo manchado, no lo *obliga* a ir allí; para forzarlo a ir solo a ese nodo, combina `toleration` + `nodeAffinity` (o `nodeSelector`).
3. **Efectos de Taint:** `NoSchedule` impide programar Pods nuevos; `NoExecute` además **expulsa** Pods que ya estaban corriendo allí si el nodo adquiere el taint después.

#### Glosario del tema
- **Taint y Toleration:** Propiedad aplicada a un nodo (`taint`) para repeler Pods que no declaren la excepción correspondiente (`toleration`) en su especificación.
- **PodAntiAffinity:** Regla del scheduler que evita colocar Pods con etiquetas coincidentes dentro de un mismo nodo o zona de disponibilidad.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora en Kubernetes** · Carpeta `~/labs/kubernetes/m4` · Archivo/entorno terminal en `~/labs/kubernetes/m4` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/kubernetes/m4` · Ejecución: `cd ~/k8s-lab-m4`.

Etiqueta tu nodo local, aplica un `taint` temporal para ver cómo un Pod normal queda `Pending`, luego despliega otro con `toleration` + `nodeSelector` comprobando que sí entra, y limpia la etiqueta y el taint al terminar:

```bash
cd ~/k8s-lab-m4
NODO=$(kubectl get nodes -o jsonpath='{.items[0].metadata.name}')
kubectl label node "$NODO" tipo=dedicado --overwrite
kubectl taint node "$NODO" dedicado=si:NoSchedule --overwrite

# 1. Pod sin toleration -> queda Pending
kubectl run sin-permiso --image=alpine:3.20 --restart=Never -- sleep 30
sleep 3
kubectl get pod sin-permiso
kubectl describe pod sin-permiso | tail -n 5

# 2. Pod con toleration + nodeSelector -> corre Normal
cat <<'EOF' > pod-tolerante.yaml
apiVersion: v1
kind: Pod
metadata:
  name: con-permiso
spec:
  nodeSelector:
    tipo: dedicado
  tolerations:
    - key: "dedicado"
      operator: "Equal"
      value: "si"
      effect: "NoSchedule"
  containers:
    - name: app
      image: alpine:3.20
      command: ["sleep", "60"]
EOF

kubectl apply -f pod-tolerante.yaml
kubectl wait --for=condition=Ready pod/con-permiso --timeout=30s
kubectl get pod con-permiso

# Limpieza obligatoria del taint y pods de prueba
kubectl delete pod sin-permiso con-permiso
kubectl taint node "$NODO" dedicado=si:NoSchedule-
kubectl label node "$NODO" tipo-
```

> **Salida esperada:** `sin-permiso` permanece en `Pending` indicando `0/1 nodes are available: 1 node(s) had untolerated taint {dedicado: si}`, mientras `con-permiso` pasa a `Running` al declarar la `toleration` y `nodeSelector` correctos.

> **Trampa común:** Olvidar quitar el taint de prueba o confundir el guion final `-` al retirarlo (`dedicado=si:NoSchedule-`): si dejas el taint puesto en tu único nodo local, ningún Pod futuro sin tolerations podrá arrancar en tu clúster.

> **Si algo falla:**
> - **Al borrar un Pod que quedó `Pending` o en otro estado, queda el taint activo:** Verifica siempre con `kubectl describe node "$NODO" | grep Taints` que no quedaron taints inesperados tras la práctica.

> **Dudas frecuentes:**
> - *¿Por qué los nodos del Plano de Control en clústeres multi-nodo suelen traer `node-role.kubernetes.io/control-plane:NoSchedule`?* Para impedir que cargas de usuario consuman la CPU y RAM reservadas a `etcd` y `kube-apiserver` (excepto DaemonSets críticos que sí llevan su toleration).

#### Ejercicio verificable 2
¿Cuál es la diferencia práctica entre poner un `taint` con efecto `NoSchedule` frente a `NoExecute` sobre un nodo que ya tiene Pods en ejecución?

**Respuesta esperada:** NoSchedule solo impide programar Pods nuevos sin toleration, mientras NoExecute además expulsa los Pods ya en ejecución que no la tengan
</details>

### Tema 3: Alta disponibilidad real con `PodDisruptionBudget` y `topologySpread` · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- proteger la disponibilidad durante drenados de nodos (`kubectl drain`) o upgrades mediante **`PodDisruptionBudget (PDB)`**;
- distribuir réplicas de manera uniforme entre zonas de disponibilidad o nodos usando **`topologySpreadConstraints`**;
- evitar que una política PDB mal diseñada (`minAvailable: 100%`) bloquee para siempre el mantenimiento del clúster.

> **Antes de seguir:** Tener `replicas: 3` en un Deployment no te salva si los tres Pods aterrizaron en el mismo nodo físico o si un comando `kubectl drain` desaloja los tres al mismo tiempo durante una actualización de clúster.

> **Problema real:** El equipo de plataforma actualiza los nodos EKS/GKE ejecutando `kubectl drain` en secuencia. Como tu API de pagos tenía las 3 réplicas concentradas en un nodo o no tenía `PodDisruptionBudget`, Kubernetes expulsa todas las réplicas de golpe y el servicio cae varios minutos mientras reprograma. O peor: alguien pone `minAvailable: 3` sobre un Deployment de 3 réplicas y bloquea la actualización de seguridad de los nodos durante semanas.

> **Modelo mental:**
> - **`topologySpreadConstraints`** funciona como repartir pasajeros en botes salvavidas: si tienes 3 botes (zonas `a`, `b`, `c`) y 3 réplicas, obliga a que haya como máximo 1 persona de diferencia entre botes (`maxSkew: 1`) en vez de subir a los 3 al mismo bote.
> - **`PodDisruptionBudget (PDB)`** es el acuerdo sindical para mantenimientos planificados (*voluntary disruptions*): dice *"puedes vaciar nodos para actualizarlos, pero **garantízame que al menos 2 réplicas sigan vivas** (`minAvailable: 2` o `maxUnavailable: 1`) antes de expulsar la siguiente"*.

#### Cómo funciona

```mermaid
flowchart LR
  Dep["Deployment (replicas: 3)"] -->|"topologySpreadConstraints maxSkew: 1"| Z["Reparto: Zona A (1), Zona B (1), Zona C (1)"]
  Drain["Mantenimiento: kubectl drain nodo"] -->|"Consulta PDB"| PDB["PodDisruptionBudget (minAvailable: 2)"]
  PDB -->|"Permite expulsar 1 a la vez"| Safe["Siempre >= 2 réplicas sirviendo tráfico"]
```

1. **Interrupciones voluntarias vs involuntarias:** El `PDB` protege contra `kubectl drain`, autoscaler de nodos reduciendo flota y actualizaciones gestionadas (no puede detener un apagón eléctrico físico, para lo que sirve `topologySpreadConstraints`).
2. **`minAvailable` vs `maxUnavailable`:** En Deployments de `3` réplicas, `minAvailable: 2` (o `maxUnavailable: 1`) deja margen de 1 Pod para drenar nodos uno a uno sin bloqueos.
3. **Nunca pongas `maxUnavailable: 0` ni `minAvailable: 100%` en un PDB:** Eso prohíbe al `kubectl drain` desalojar cualquier Pod y atasca las actualizaciones de seguridad del clúster.

#### Glosario del tema
- **PodDisruptionBudget (PDB):** Recurso que fija el número mínimo de réplicas disponibles (`minAvailable`) o máximo de bajas permitidas (`maxUnavailable`) durante interrupciones voluntarias.
- **`topologySpreadConstraints`:** Reglas de planificación que distribuyen Pods uniformemente a través de dominios topológicos (`topologyKey`: nodo o zona) respetando un desfase máximo (`maxSkew`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora en Kubernetes** · Carpeta `~/labs/kubernetes/m4` · Archivo/entorno terminal en `~/labs/kubernetes/m4` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/kubernetes/m4` · Ejecución: `cd ~/k8s-lab-m4`.

Combina un `Deployment` de 3 réplicas con `topologySpreadConstraints` por `kubernetes.io/hostname` y un `PodDisruptionBudget` con `minAvailable: 2`, verificando el contador `ALLOWED DISRUPTIONS`:

```bash
cd ~/k8s-lab-m4
cat <<'EOF' > ha-pdb.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api-ha
spec:
  replicas: 3
  selector:
    matchLabels:
      app: api-ha
  template:
    metadata:
      labels:
        app: api-ha
    spec:
      topologySpreadConstraints:
        - maxSkew: 1
          topologyKey: kubernetes.io/hostname
          whenUnsatisfiable: ScheduleAnyway
          labelSelector:
            matchLabels:
              app: api-ha
      containers:
        - name: nginx
          image: nginx:1.26-alpine
          resources:
            requests:
              cpu: "50m"
              memory: "32Mi"
            limits:
              cpu: "100m"
              memory: "64Mi"
---
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: api-ha-pdb
spec:
  minAvailable: 2
  selector:
    matchLabels:
      app: api-ha
EOF

kubectl apply -f ha-pdb.yaml
kubectl rollout status deployment/api-ha
kubectl get pdb api-ha-pdb
kubectl delete -f ha-pdb.yaml
```

> **Salida esperada:** `kubectl get pdb api-ha-pdb` imprime `MIN AVAILABLE: 2` y `ALLOWED DISRUPTIONS: 1` (confirmando que Kubernetes permite retirar exactamente 1 Pod durante un `drain`, nunca los 3 a la vez).

> **Trampa común:** Configurar `whenUnsatisfiable: DoNotSchedule` sobre `topologyKey: kubernetes.io/hostname` en un clúster local o pequeño de 1 o 2 nodos cuando pides `3` réplicas y `maxSkew: 1`: el tercer Pod quedará eternamente `Pending` si todos los nodos ya tienen 1 copia, salvo que uses `ScheduleAnyway` o tengas >= 3 nodos.

> **Si algo falla:**
> - **El PDB muestra `ALLOWED DISRUPTIONS: 0` aunque tienes 3 réplicas declaradas:** Revisa si alguno de tus 3 Pods todavía no está `Ready` o si el `spec.selector.matchLabels` del PDB no coincide con las etiquetas de los Pods.

> **Dudas frecuentes:**
> - *¿Por qué `whenUnsatisfiable: ScheduleAnyway` es útil en entornos mixtos?* Porque obliga al scheduler a **priorizar** nodos/zonas vacíos primero para repartir la carga, pero no bloquea un escalado de emergencia si una zona entera está temporalmente saturada.

#### Ejercicio verificable 3
Si tienes un Deployment con `replicas: 3` y todas están `Ready`, y creas un `PodDisruptionBudget` con `minAvailable: 2`, ¿qué valor mostrará `ALLOWED DISRUPTIONS` en `kubectl get pdb`?

**Respuesta esperada:** 1
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra tu laboratorio de scheduling y alta disponibilidad confirmando:
1. Dos Pods verificados mostrando `BestEffort` y `Guaranteed` respectivamente en `status.qosClass`.
2. Prueba limpia de `taint` y `toleration` (recordando retirar el taint de prueba del nodo local).
3. Verificación de `ALLOWED DISRUPTIONS: 1` en `kubectl get pdb` junto a `topologySpreadConstraints`.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Cargas clase Guaranteed con afinidad, tolerations y PodDisruptionBudget validado* en `~/labs/kubernetes/m4`. En el [Módulo 5: RBAC y Zero Trust](/curso/kubernetes/5) tomarás exactamente esta base para construir **Seguridad del clúster: RBAC, NetworkPolicy y Pod Security**.
