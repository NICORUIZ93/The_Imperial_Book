# Módulo 3: Operación resiliente: NetworkPolicies, PDBs y depuración de Pods

> Diagnostica pods atascados (`CrashLoopBackOff`, `Pending`, `OOMKilled`) con método sistemático, protege la disponibilidad ante mantenimiento de nodos con *PodDisruptionBudgets* y aplica microsegmentación Zero Trust mediante `NetworkPolicy`.

## Aprende construyendo

### Tema 1: Diagnóstico sistemático de Pods (`Pending`, `CrashLoop`, `OOMKilled`) · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- seguir el árbol exacto de decisión entre fallo de *scheduling*, arranque de imagen y caída de contenedor;
- leer los logs de la ejecución caída anterior con `kubectl logs --previous`;
- diferenciar `requests` vs `limits` de CPU/RAM y entender las clases QoS (`Guaranteed`, `Burstable`, `BestEffort`).

> **Problema real:** un Deployment en Kubernetes queda atascado con pods en estado `CrashLoopBackOff` o `Pending`; alguien ejecuta `kubectl delete pod` tres veces pensando que es un error pasajero, pero los nuevos pods nacen exactamente igual porque nadie leyó `Events` en `kubectl describe pod` ni el log previo al reinicio.

> **Modelo mental:** un Pod recorre tres etapas: **Programación** (el *scheduler* busca un nodo con espacio suficiente para tus `requests`), **Inicialización** (descarga imagen y corre `initContainers`), y **Ejecución** (el kubelet vigila código de salida, `limits` de RAM y *probes*). Cada estado en `kubectl get pods` delata exactamente en cuál de las tres etapas se atascó.

#### Cómo funciona

```mermaid
flowchart LR
  Status{"Estado del Pod"} -->|"Pending"| Desc["kubectl describe pod: falta CPU/RAM o PVC sin bound"]
  Status -->|"ImagePullBackOff"| Img["Tag inexistente o falta imagePullSecret"]
  Status -->|"CrashLoopBackOff"| Logs["kubectl logs pod --previous + Last State (Exit 1 / OOMKilled 137)"]
```

Inspeccionar el estado devuelto por `kubectl get pods` dirige el diagnóstico sin borrar Pods a ciegas: `Pending` revela un fallo del *scheduler* (falta de CPU/RAM para `requests` o PVC sin bound, visible con `kubectl describe pod`), `ImagePullBackOff` señala tag inexistente o falta de `imagePullSecret`, y `CrashLoopBackOff` indica que el contenedor cayó tras arrancar. En este último caso, cruzar `kubectl logs pod --previous` con `Last State` separa un error de aplicación (`Exit 1`) de un desbordamiento de RAM (`OOMKilled`, código `137`).

#### Glosario del tema
- **`--previous` (`-p`):** bandera de `kubectl logs` que muestra la salida estándar del contenedor justo antes de su último reinicio; esencial en `CrashLoopBackOff`.
- **Clases QoS:** prioridad de desalojo asignada por Kubernetes (`Guaranteed` cuando `requests == limits` en todos los contenedores; `Burstable` si difieren; `BestEffort` si no se declaran).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Ejecuta la secuencia estándar de triage sobre cualquier Pod con anomalías:

```bash
# 1. Ver estado, reinicios y nodo asignado
kubectl get pods -o wide

# 2. Inspeccionar Events, condiciones y razón del último reinicio (Last State)
kubectl describe pod <nombre-pod>

# 3. Leer logs de la instancia anterior que ya crasheó
kubectl logs <nombre-pod> --previous --tail=80

# 4. Eventos recientes del namespace ordenados cronológicamente
kubectl get events --sort-by='.lastTimestamp' | tail -n 20
```

> **Trampa común:** omitir `resources.requests` y `limits` o asignar un `limit` de CPU demasiado bajo (`50m`) para ahorrar dinero. En Linux, el límite de CPU aplica *throttling* agresivo por cuotas CFS: la aplicación parece congelarse cada 100 ms aunque el nodo entero tenga CPU sobrante.

#### Ejercicio verificable 1
¿Qué bandera de `kubectl logs` debes pasar para ver el error que imprimió un contenedor justo antes de reiniciarse dentro de un `CrashLoopBackOff`?

**Respuesta esperada:** --previous|-p
</details>

### Tema 2: Alta disponibilidad real con `PodDisruptionBudget` y Topología · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- evitar caídas totales durante actualizaciones de nodos o *node drain* configurando un `PodDisruptionBudget` (PDB);
- distribuir réplicas entre distintas zonas físicas (`topologySpreadConstraints`) en vez de concentrar todas en el mismo nodo;
- combinar `preStop` hook y `terminationGracePeriodSeconds` para cero errores 502 durante despliegues.

> **Problema real:** tienes 3 réplicas de la API corriendo felizmente, pero el *scheduler* las colocó todas en el mismo nodo de EKS; cuando el autoscaler o un parche del kernel drena ese nodo, los 3 pods caen simultáneamente y dejan el servicio totalmente caído durante 90 segundos.

> **Modelo mental:** tener 3 réplicas no da alta disponibilidad si todas comparten el mismo punto de fallo (mismo nodo o misma zona) o si el administrador puede drenarlas todas a la vez. Un PDB firma un contrato con el clúster: *"nunca bajes de N pods listos simultáneamente por mantenimiento voluntario"*.

#### Cómo funciona

```mermaid
flowchart LR
  Drain["kubectl drain node-1 (mantenimiento)"] --> Check{"¿Cumple PDB minAvailable: 2?"}
  Check -->|"Solo queda 1 disponible si drena"| Wait["Bloquea drain hasta crear reemplazo Ready en node-2"]
  Check -->|"Hay réplicas suficientes en otros nodos"| Evict["Desalojo seguro con zero downtime"]
```

1. Ejecutar `kubectl drain node-1` durante un mantenimiento dispara la comprobación del `PodDisruptionBudget` (`minAvailable: 2`) vinculado a `app: api`.
2. Si desalojar `node-1` dejara solo 1 réplica disponible, Kubernetes bloquea el `drain` hasta que el `Deployment` levante un reemplazo `Ready` en `node-2` (repartido gracias a `topologySpreadConstraints`).
3. Únicamente cuando hay réplicas sanas suficientes en otros nodos procede el desalojo, logrando **zero downtime** en actualizaciones de nodos y evitando caídas totales al drenar un host.

#### Glosario del tema
- **PodDisruptionBudget (PDB):** recurso declarativo (`minAvailable` o `maxUnavailable`) que protege la disponibilidad mínima ante interrupciones voluntarias (upgrades, drenado, escalado descendente).
- **`topologySpreadConstraints`:** regla de programación que obliga a repartir Pods equilibradamente entre nodos (`kubernetes.io/hostname`) o zonas de disponibilidad (`topology.kubernetes.io/zone`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Añade un `PodDisruptionBudget` y dispersión por nodos para un Deployment de 3 réplicas:

```yaml
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: api-pdb
spec:
  minAvailable: 2
  selector:
    matchLabels:
      app: api
```

Dentro del `spec.template.spec` del Deployment, exige reparto equilibrado entre zonas/nodos y drenado limpio:

```yaml
      topologySpreadConstraints:
        - maxSkew: 1
          topologyKey: kubernetes.io/hostname
          whenUnsatisfiable: ScheduleAnyway
          labelSelector:
            matchLabels:
              app: api
      containers:
        - name: api
          lifecycle:
            preStop:
              exec:
                command: ["/bin/sh", "-c", "sleep 5"]
```

> **Trampa común:** configurar `minAvailable: 100%` (o `maxUnavailable: 0`) en un PDB y olvidarlo. Cuando ese nodo necesite un parche urgente de seguridad o escalado, Kubernetes bloqueará para siempre cualquier `kubectl drain` hasta borrar manualmente el PDB.

#### Ejercicio verificable 2
Para una aplicación con 3 réplicas en un clúster, ¿qué recurso de Kubernetes garantiza que un `kubectl drain` o actualización de nodos nunca desaloje más pods de la cuenta manteniendo al menos 2 disponibles en todo momento?

**Respuesta esperada:** PodDisruptionBudget|PDB
</details>

### Tema 3: Microsegmentación de red con `NetworkPolicy` Zero Trust · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar por qué por defecto en Kubernetes todo Pod puede hablar libremente con todo otro Pod en cualquier namespace;
- aplicar una regla base *Default Deny All* tanto para tráfico entrante (`Ingress`) como saliente (`Egress`);
- abrir flujos precisos por etiquetas de Pod y puerto permitiendo siempre resolución DNS (`kube-dns` puerto 53).

> **Problema real:** un contenedor de marketing expuesto a internet sufre una intrusión menor; como la red de pods es completamente plana sin `NetworkPolicy`, el atacante escanea `10.96.0.0/16` y se conecta directo al PostgreSQL de facturación en el namespace `payments`.

> **Modelo mental:** las `NetworkPolicy` son aditivas (por defecto todo permitido; al aplicar la primera política que selecciona un Pod, todo lo no listado queda bloqueado). La receta segura es: cierra primero todo (`podSelector: {}`), abre el DNS del clúster, y autoriza exclusivamente de `app: api` hacia `app: db` en el puerto `5432`.

#### Cómo funciona

```mermaid
flowchart LR
  Web["Pod Web (marketing)"] -->|"Bloqueado por Default Deny"| DB["Pod PostgreSQL (5432)"]
  API["Pod API (role: backend)"] -->|"Permitido por NetworkPolicy Ingress"| DB
  API -->|"Permitido por Egress"| DNS["kube-dns UDP/TCP 53"]
```

Aplicar una `NetworkPolicy` base *Default Deny* (`podSelector: {}`) sobre un CNI compatible como Cilium o Calico cierra la conectividad plana por defecto: el `Pod Web (marketing)` queda bloqueado al intentar conectar al puerto `5432` de `PostgreSQL`. Sobre ese cierre se abren dos excepciones exactas: `Ingress` desde `role: backend` hacia `5432` y `Egress` al puerto UDP/TCP `53` de `kube-dns`. Así frenas el movimiento lateral si comprometen el frontend sin dejar sin resolución DNS a los servicios internos.

#### Glosario del tema
- **Default Deny NetworkPolicy:** política vacía con `podSelector: {}` sin reglas `ingress`/`egress` que rechaza todo tráfico hacia/desde el namespace como punto de partida seguro.
- **CNI compatible con políticas:** plugin de red (Cilium, Calico) requerido en el clúster para aplicar `NetworkPolicy`; un CNI básico como Flannel sin controlador ignora las reglas silenciosamente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Define cierre total por defecto y permite únicamente tráfico desde la API al puerto 5432 de PostgreSQL:

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: deny-all-ingress
spec:
  podSelector: {}
  policyTypes:
    - Ingress
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-api-to-postgres
spec:
  podSelector:
    matchLabels:
      app: postgres
  policyTypes:
    - Ingress
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: api
      ports:
        - protocol: TCP
          port: 5432
```

> **Trampa común:** aplicar una política restrictiva de `Egress` (`policyTypes: ["Egress"]`) olvidando permitir el tráfico UDP/TCP al puerto `53` hacia `kube-system` (`k8s-app: kube-dns`). Inmediatamente todos los servicios dejan de resolver nombres DNS internos (`db.prod.svc.cluster.local`).

#### Ejercicio verificable 3
Si aplicas una `NetworkPolicy` restringiendo el tráfico `Egress` en un namespace y todos tus servicios empiezan a fallar con errores de resolución de nombres, ¿qué puerto fundamental olvidaste autorizar hacia `kube-dns`?

**Respuesta esperada:** 53
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Configura sobre un clúster local (`kind` con Calico/Cilium o `minikube --cni=calico`):
- Un Deployment de 3 réplicas con `requests == limits` (clase `Guaranteed`), `topologySpreadConstraints` y un `PodDisruptionBudget` (`minAvailable: 2`);
- Una `NetworkPolicy` de cierre total y regla específica que permita acceso únicamente desde `app: api` hacia `app: db:5432`, verificado intentando un `nc -zv` desde un pod ajeno que falle por timeout.
