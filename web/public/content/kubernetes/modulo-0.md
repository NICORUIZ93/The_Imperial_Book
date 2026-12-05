# Módulo 0: Kubernetes — fundamentos

> **Requisitos de este curso:** [Docker](/curso/docker). Lo que esos cursos enseñan aquí se usa sin volver a explicarlo; si algo no te suena, vuelve a su capítulo antes de seguir.


## Aprende construyendo


### Tema 1: Pod, ReplicaSet, Deployment · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Explicar la jerarquía de propiedad `Deployment -> ReplicaSet -> Pod` y qué responsabilidad tiene cada objeto.
- Ejecutar un despliegue declarativo con `kubectl apply` y observar la creación automática del ReplicaSet y los Pods.
- Realizar un rollout hacia una nueva versión de imagen y verificar cómo Kubernetes conserva el ReplicaSet anterior para permitir un rollback inmediato.

> **Problema real:** Un equipo despliega su API creando Pods sueltos con `kubectl run`. Cuando el nodo donde corría el Pod se reinicia por mantenimiento en la nube, el Pod desaparece definitivamente y el servicio queda caído hasta que alguien interviene manualmente, porque ningún controlador vela por mantener el número de réplicas deseadas.

> **Modelo mental:** Nunca gestiones Pods directamente en producción. El **Deployment** es el gestor de versiones (decide qué imagen desplegar y cómo hacer la transición), el **ReplicaSet** es el vigilante de cantidad de una versión concreta (garantiza que haya exactamente N réplicas vivas) y el **Pod** es la unidad efímera y descartable que envuelve uno o más contenedores.

#### Glosario del tema

- **Pod:** Unidad mínima desplegable en Kubernetes; agrupa uno o más contenedores que comparten red (misma IP) y volúmenes de almacenamiento.
- **ReplicaSet:** Controlador que mantiene un número estable de Pods idénticos en ejecución según un selector de etiquetas (`selector.matchLabels`).
- **Deployment:** Recurso declarativo de más alto nivel que orquesta ReplicaSets para realizar actualizaciones progresivas (*rollouts*) y reversiones (*rollbacks*) sin pérdida de disponibilidad.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```
┌── Deployment "mi-api" (gestiona actualizaciones y rollback) ──┐
│  ├── ReplicaSet "mi-api-v1" (0 réplicas, conservado para rollback) │
│  └── ReplicaSet "mi-api-v2" (3 réplicas activas)                     │
│       ├── Pod (mi-api:1.1)  ├── Pod (mi-api:1.1)  └── Pod (mi-api:1.1) │
└─────────────────────────────────────────┘
```

```bash
mkdir -p academia-devops/src/modulo6/deployment && cd academia-devops/src/modulo6/deployment
kind create cluster --name academia-devops
kubectl get nodes
```

Crea el archivo `deployment.yaml`:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: mi-api
spec:
  replicas: 3
  selector:
    matchLabels: { app: mi-api }
  template:
    metadata:
      labels: { app: mi-api }
    spec:
      containers:
        - name: mi-api
          image: node:22-alpine
          command: ["node", "-e", "require('http').createServer((q,r)=>r.end('v1')).listen(3000)"]
```

```bash
kubectl apply -f deployment.yaml
```

```bash
kubectl get replicasets
kubectl set image deployment/mi-api mi-api=node:24-alpine
kubectl annotate deployment/mi-api kubernetes.io/change-cause="imagen node:24-alpine"
kubectl rollout status deployment/mi-api
kubectl get replicasets
```

> **Trampa común:** Cambiar las etiquetas en `spec.template.metadata.labels` sin que coincidan con `spec.selector.matchLabels`. El API server rechaza el manifiesto de inmediato o, si se edita un selector ya creado, falla porque `spec.selector` en un Deployment es inmutable.

#### Ejercicio verificable 1
Tras ejecutar `kubectl set image deployment/mi-api mi-api=node:24-alpine` y completar el rollout, ¿cuántos ReplicaSets aparecen en `kubectl get replicasets` y cuántas réplicas `DESIRED` tiene cada uno?

**Respuesta esperada:** Aparecen 2 ReplicaSets: el correspondiente a la versión anterior (`node:22-alpine`) queda con `DESIRED=0` (conservado en el historial para `kubectl rollout undo`) y el nuevo (`node:24-alpine`) queda con `DESIRED=3` y los 3 Pods en estado `READY`.

</details>

### Tema 2: Service (ClusterIP, NodePort, LoadBalancer) · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Exponer un Deployment mediante un Service `ClusterIP` desacoplado de las direcciones IP efímeras de los Pods.
- Comprobar cómo los `Endpoints` de un Service se actualizan automáticamente cuando un Pod es eliminado y recreado.
- Distinguir cuándo elegir `ClusterIP`, `NodePort` o `LoadBalancer` según si el tráfico es interno o externo al clúster.

> **Problema real:** Un microservicio de pagos guarda en su configuración la IP directa (`10.244.0.17`) del Pod de facturación. Horas después, Kubernetes reprograma ese Pod en otro nodo y le asigna `10.244.1.42`; todas las llamadas de pago comienzan a fallar con `connection refused` o `timeout`.

> **Modelo mental:** Un **Service** es una fachada de red estable (IP virtual fija + nombre DNS interno) respaldada por una consulta dinámica de etiquetas (`selector`). Cada vez que nace o muere un Pod con la etiqueta que coincide con el selector, Kubernetes actualiza automáticamente la lista de destinos detrás del Service sin tocar a los clientes.

#### Glosario del tema

- **ClusterIP:** Tipo de Service por defecto que expone el servicio solo dentro del clúster mediante una IP virtual interna y resolución DNS por CoreDNS.
- **NodePort:** Tipo de Service que abre un puerto estático (30000–32767) en todos los nodos del clúster para recibir tráfico externo y reenviarlo al Service interno.
- **Endpoints / EndpointSlice:** Objeto gestionado por Kubernetes que mantiene en tiempo real las IPs y puertos de los Pods saludables que coinciden con el `selector` de un Service.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```
┌── Service "mi-api" (selector: app=mi-api) ──────┐
│  enruta automáticamente, sin importar qué Pod exista ahora  │
│    Pod A (v1.1)   Pod B (v1.1)   Pod C (v1.2, nuevo)          │
└─────────────────────────────────────────┘
```

```bash
mkdir -p academia-devops/src/modulo6/service && cd academia-devops/src/modulo6/service
```

Crea el archivo `service.yaml`:

```yaml
apiVersion: v1
kind: Service
metadata:
  name: mi-api-svc
spec:
  type: ClusterIP
  selector: { app: mi-api }
  ports:
    - port: 80
      targetPort: 3000
```

```bash
kubectl apply -f service.yaml
kubectl get service mi-api-svc
kubectl describe service mi-api-svc | grep Endpoints
```

```bash
kubectl port-forward service/mi-api-svc 8080:80 &
sleep 2
curl -s http://localhost:8080/
kubectl delete pod $(kubectl get pods -l app=mi-api -o jsonpath='{.items[0].metadata.name}')
sleep 3
curl -s http://localhost:8080/
kill %1
```

> **Trampa común:** Confundir `port` (el puerto que expone el Service a los clientes) con `targetPort` (el puerto donde realmente escucha el proceso dentro del contenedor). Si `targetPort` apunta al puerto equivocado o el `selector` tiene un typo, el Service se crea sin errores pero `Endpoints` queda `<none>` o las peticiones fallan con conexión rechazada.

#### Ejercicio verificable 2
Si ejecutas `kubectl describe service mi-api-svc | grep Endpoints` con el Deployment de 3 réplicas activo, ¿cuántas direcciones IP:puerto debe listar y qué ocurre con `curl http://localhost:8080/` inmediatamente después de borrar uno de los Pods?

**Respuesta esperada:** Debe listar 3 endpoints con puerto `:3000` (uno por cada Pod con `app=mi-api`). Tras borrar un Pod, el Service sigue respondiendo `v1` sin interrupción porque redirige el tráfico a los otros dos Pods sanos mientras el ReplicaSet crea el reemplazo.

</details>

### Tema 3: ConfigMaps y Secrets · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Externalizar parámetros de configuración no sensibles en un `ConfigMap` para reutilizar la misma imagen de contenedor en distintos entornos.
- Almacenar credenciales en un `Secret` e inyectarlas en un Pod sin escribirlas dentro del `Dockerfile` ni de la imagen.
- Explicar por qué la codificación `base64` de un `Secret` no equivale a cifrado y qué controles adicionales requiere producción.

> **Problema real:** Un equipo construye imágenes Docker distintas por entorno porque el nivel de log y la cadena de conexión a base de datos estaban fijos en el código. Además, suben un manifiesto `Secret` en base64 a un repositorio Git compartido asumiendo que está cifrado, exponiendo la contraseña de producción a cualquiera con acceso de lectura al repo.

> **Modelo mental:** La imagen del contenedor debe ser inmutable e idéntica entre desarrollo, staging y producción; lo que varía entre entornos vive fuera, en **ConfigMaps** (configuración en texto plano) y **Secrets** (datos sensibles). Kubernetes codifica los Secrets en base64 solo para transportar datos binarios en YAML/JSON, no para ocultarlos.

#### Glosario del tema

- **ConfigMap:** Recurso de Kubernetes que almacena pares clave-valor de configuración no confidencial, consumibles como variables de entorno o archivos montados en un volumen.
- **Secret:** Recurso diseñado para datos sensibles (contraseñas, tokens, certificados TLS) almacenados en base64; se protegen realmente mediante RBAC estricto y cifrado en reposo en `etcd`.
- **Inyección por entorno vs volumen:** Mecanismos para entregar ConfigMaps/Secrets a un Pod; como variables de entorno quedan fijas al arrancar, mientras que montados como volumen pueden actualizarse sin recrear el Pod.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```
┌── ConfigMap "config-app" ──────┐   ┌── Secret "db-creds" ───────────┐
│ LOG_LEVEL: info                   │   │ password: c2VjcmV0bw==  ← solo base64 │
└─────────────────────────┘   └──────────────────────────┘
                Pod (variables de entorno LOG_LEVEL, password)
```

```bash
mkdir -p academia-devops/src/modulo6/config-secrets && cd academia-devops/src/modulo6/config-secrets
kubectl create configmap config-app --from-literal=LOG_LEVEL=info
kubectl create secret generic db-creds --from-literal=password=secreto123
kubectl get secret db-creds -o jsonpath='{.data.password}'
echo
kubectl get secret db-creds -o jsonpath='{.data.password}' | base64 -d
echo
```

```bash
kubectl run demo-config --image=alpine --restart=Never --command -- sh -c \
  "env | grep -E 'LOG_LEVEL|DB_PASSWORD'; sleep 3" \
  --env="LOG_LEVEL=$(kubectl get configmap config-app -o jsonpath='{.data.LOG_LEVEL}')" \
  --env="DB_PASSWORD=$(kubectl get secret db-creds -o jsonpath='{.data.password}' | base64 -d)"
sleep 4
kubectl logs demo-config
```

> **Trampa común:** Actualizar un `ConfigMap` o `Secret` que un Deployment consume como variables de entorno (`envFrom` o `valueFrom`) y esperar que los Pods ya en ejecución lean el nuevo valor. Las variables de entorno solo se inyectan al iniciar el proceso del contenedor, por lo que hace falta un `kubectl rollout restart deployment/<nombre>` para que el cambio surta efecto.

#### Ejercicio verificable 3
¿Qué salida produce `kubectl get secret db-creds -o jsonpath='{.data.password}'` frente al mismo comando entubado a `base64 -d`, y por qué no es seguro versionar ese YAML sin cifrar en Git?

**Respuesta esperada:** El primer comando devuelve `c2VjcmV0bzEyMw==` y con `base64 -d` devuelve `secreto123` en texto plano. No es seguro subirlo a Git porque base64 es una codificación reversible sin clave, no un algoritmo de cifrado; cualquiera que lea el archivo recupera el secreto al instante.

</details>

### Tema 4: kubectl esencial · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Confirmar el contexto activo de `kubectl` antes de ejecutar cambios para evitar operar sobre el clúster equivocado.
- Aplicar el flujo de diagnóstico `get -> describe -> logs -> exec` para aislar por qué un Pod no arranca o se comporta mal.
- Interpretar la sección `Events` de `kubectl describe pod` para distinguir fallos de planificación (*scheduling*) de errores internos de la aplicación.

> **Problema real:** Un ingeniero intenta limpiar Pods fallidos en su clúster local con `kubectl delete`, pero su `kubeconfig` seguía apuntando al contexto de staging tras una depuración previa. Por otro lado, ante un Pod en estado `Pending`, pierde media hora revisando `kubectl logs` (que siempre sale vacío porque el contenedor nunca llegó a iniciarse).

> **Modelo mental:** Diagnosticar en Kubernetes sigue un embudo de lo general a lo particular: **1) contexto** (`current-context`), **2) estado general** (`get`), **3) decisiones del plano de control y eventos** (`describe`), **4) salida del proceso** (`logs`) y solo al final **5) inspección interactiva** (`exec`). Si el Pod está en `Pending`, el problema ocurrió antes de arrancar el contenedor y la pista está en `describe`, nunca en `logs`.

#### Glosario del tema

- **Contexto (`kubeconfig`):** Combinación de clúster, usuario y namespace por defecto contra la que `kubectl` envía cada comando.
- **Events:** Registro cronológico efímero (suele retenerse ~1 hora) donde el scheduler, el kubelet y los controladores reportan por qué un objeto avanzó o falló.
- **`kubectl exec`:** Subcomando que abre un proceso o shell interactiva dentro de un contenedor en ejecución para inspeccionar su entorno, red o sistema de archivos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```
kubectl get pods                ──▶ vista resumida de todos los Pods
kubectl describe pod <x>        ──▶ detalle completo + eventos recientes
kubectl logs <x>                ──▶ salida estándar/error de ese Pod
kubectl exec -it <x> -- sh      ──▶ shell interactiva dentro de ese Pod
kubectl config current-context  ──▶ confirma contra qué clúster operas
```

```bash
mkdir -p academia-devops/src/modulo6/kubectl-esencial && cd academia-devops/src/modulo6/kubectl-esencial
kubectl config current-context
kubectl run diagnostico --image=alpine --restart=Never -- sh -c "echo arrancando; sleep 60"
kubectl get pods
kubectl logs diagnostico
kubectl exec -it diagnostico -- sh -c "echo 'estoy dentro del contenedor'; hostname"
```

```bash
kubectl run imposible --image=alpine --restart=Never --requests=cpu=1000,memory=1000Gi -- sleep 60
kubectl get pods imposible
kubectl describe pod imposible | grep -A5 Events
kubectl delete pod diagnostico imposible
```

> **Trampa común:** Ejecutar `kubectl logs <pod>` sobre un contenedor que ya se reinició por un fallo (`CrashLoopBackOff`) y ver solo el arranque limpio actual o una salida vacía. Para ver el error que causó la caída anterior es necesario añadir la bandera `--previous` (`-p`).

#### Ejercicio verificable 4
Al crear el Pod `imposible` con `--requests=cpu=1000,memory=1000Gi`, ¿qué estado muestra `kubectl get pods imposible` y qué razón aparece en los eventos de `kubectl describe pod imposible`?

**Respuesta esperada:** El Pod queda en estado `Pending` y en la sección `Events` aparece un evento `FailedScheduling` indicando que ningún nodo tiene CPU ni memoria suficiente (`Insufficient cpu`, `Insufficient memory`).

</details>

### Tema 5: Namespaces · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Crear namespaces separados para aislar lógicamente cargas de trabajo de distintos entornos o equipos dentro de un mismo clúster.
- Desplegar y consultar objetos con el mismo nombre en namespaces distintos sin colisiones usando `-n`.
- Configurar el namespace por defecto de tu contexto actual con `kubectl config set-context` y recordar qué recursos son globales al clúster.

> **Problema real:** Dos equipos despliegan sus pruebas en el namespace `default` de un clúster compartido usando el mismo nombre de Deployment (`mi-api`) y de Service. El despliegue del segundo equipo sobrescribe silenciosamente la configuración y las imágenes del primero, rompiendo las pruebas de integración en curso.

> **Modelo mental:** Un **Namespace** es un compartimento lógico (un "directorio" de nombres y políticas) dentro de un clúster físico. Permite repetir nombres de Pods, Services o ConfigMaps entre entornos y aplicar cuotas de recursos o permisos RBAC por separado, aunque por sí solo **no** bloquea el tráfico de red entre namespaces (para eso existen las `NetworkPolicy`).

#### Glosario del tema

- **Namespace:** Partición lógica dentro de un clúster de Kubernetes que proporciona ámbito de nombres, cuotas (`ResourceQuota`) y frontera para permisos RBAC.
- **Recurso con ámbito de namespace vs de clúster:** Objetos como `Pod`, `Deployment` y `Service` viven dentro de un namespace; objetos como `Node`, `PersistentVolume` y `Namespace` son globales al clúster.
- **DNS cualificado por namespace:** Forma completa de resolver un Service desde otro namespace: `<servicio>.<namespace>.svc.cluster.local`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```
┌── Clúster físico único ──────────────────┐
│ namespace "desarrollo"  → Deployment "mi-api" (dev)  │
│ namespace "staging"     → Deployment "mi-api" (staging, sin conflicto) │
│ namespace "default"     → lo que crees sin especificar namespace │
└─────────────────────────────────────┘
```

```bash
mkdir -p academia-devops/src/modulo6/namespaces && cd academia-devops/src/modulo6/namespaces
kubectl create namespace desarrollo
kubectl create namespace staging
kubectl run mi-api --image=alpine --restart=Never -n desarrollo -- sh -c "echo soy-desarrollo; sleep 60"
kubectl run mi-api --image=alpine --restart=Never -n staging -- sh -c "echo soy-staging; sleep 60"
kubectl get pods -n desarrollo
kubectl get pods -n staging
```

```bash
kubectl get pods
kubectl config set-context --current --namespace=desarrollo
kubectl get pods
```

> **Trampa común:** Suponer que separar dos servicios en namespaces distintos impide que un Pod de `desarrollo` se conecte a una base de datos en `staging`. Sin una `NetworkPolicy`, cualquier Pod puede alcanzar Services de otro namespace usando su nombre DNS completo (`<svc>.<namespace>`).

#### Ejercicio verificable 5
Después de ejecutar `kubectl config set-context --current --namespace=desarrollo`, ¿qué devuelve `kubectl get pods` sin banderas y cómo verías los Pods de `staging` o de todos los namespaces a la vez?

**Respuesta esperada:** `kubectl get pods` muestra únicamente el Pod `mi-api` del namespace `desarrollo`. Para ver `staging` debes pasar `-n staging`, y para ver todos los namespaces a la vez debes ejecutar `kubectl get pods -A` (o `--all-namespaces`).

</details>

### Tema 6: StatefulSets, DaemonSets, Jobs y CronJobs · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Seleccionar el controlador de carga de trabajo adecuado (`Deployment`, `StatefulSet`, `DaemonSet`, `Job` o `CronJob`) según el ciclo de vida e identidad que requiere el proceso.
- Crear y verificar un `Job` de ejecución única que termina limpiamente en estado `Completed`.
- Programar una tarea periódica con un `CronJob` y entender el papel de `restartPolicy: Never` u `OnFailure`.

> **Problema real:** Un desarrollador despliega un script de migración de base de datos dentro de un `Deployment`. Cada vez que la migración termina con código de salida `0`, Kubernetes interpreta que el contenedor "se cayó" y lo reinicia en bucle infinito (`CrashLoopBackOff`), re-ejecutando la migración una y otra vez.

> **Modelo mental:** Un **Deployment** asume procesos sin estado que deben correr *para siempre* y son intercambiables. Si cada réplica necesita identidad fija y disco propio, usa **StatefulSet**; si necesitas exactamente una copia por cada nodo físico (logs, monitoreo), usa **DaemonSet**; si el proceso debe hacer un trabajo y *terminar*, usa **Job** (una vez) o **CronJob** (por calendario).

#### Glosario del tema

- **StatefulSet:** Controlador para cargas con estado (bases de datos, colas) que garantiza nombres ordinales estables (`app-0`, `app-1`), orden en arranque/apagado y volúmenes persistentes dedicados por réplica.
- **DaemonSet:** Controlador que asegura que cada nodo del clúster (o los que coincidan con un selector) ejecute exactamente una copia de un Pod, ideal para agentes de red, métricas o logs.
- **Job y CronJob:** Controladores de `batch/v1` para tareas finitas; un `Job` garantiza que uno o más Pods completen con éxito, y un `CronJob` crea `Jobs` siguiendo una expresión cron.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```
┌ Deployment ┐ ┌ StatefulSet ┐ ┌ DaemonSet ┐ ┌ Job / CronJob ┐
│ sin estado,  │ │ con estado,   │ │ uno por     │ │ tarea que        │
│ intercambiable│ │ identidad     │ │ nodo          │ │ termina (o se     │
│              │ │ estable       │ │               │ │ programa)          │
└──────────┘ └───────────┘ └─────────┘ └──────────────┘
```

```bash
mkdir -p academia-devops/src/modulo6/workloads && cd academia-devops/src/modulo6/workloads
```

Crea el archivo `job.yaml`:

```yaml
apiVersion: batch/v1
kind: Job
metadata:
  name: migracion-datos
spec:
  template:
    spec:
      containers:
        - name: migracion
          image: alpine
          command: ["sh", "-c", "echo 'migrando datos...'; sleep 2; echo 'migracion completa'"]
      restartPolicy: Never
```

Crea el archivo `cronjob.yaml`:

```yaml
apiVersion: batch/v1
kind: CronJob
metadata:
  name: respaldo-nocturno
spec:
  schedule: "0 3 * * *"
  jobTemplate:
    spec:
      template:
        spec:
          containers:
            - name: respaldo
              image: alpine
              command: ["sh", "-c", "echo 'respaldo ejecutado'"]
          restartPolicy: Never
```

```bash
kubectl apply -f job.yaml -f cronjob.yaml
kubectl wait --for=condition=complete job/migracion-datos --timeout=30s
kubectl get jobs cronjobs
```

```bash
kubectl get pods -l job-name=migracion-datos
kubectl logs -l job-name=migracion-datos
```

> **Trampa común:** Dejar el `restartPolicy` por defecto (`Always`) dentro de un `Job` o `CronJob` (el API server lo rechaza), o no configurar `concurrencyPolicy: Forbid` en un `CronJob` lento, provocando que se acumulen ejecuciones solapadas si una corrida tarda más que el intervalo programado.

#### Ejercicio verificable 6
En el `job.yaml` anterior, ¿qué estado final muestra el Pod en `kubectl get pods -l job-name=migracion-datos` tras completarse, y por qué `migracion-datos` no debería desplegarse como `Deployment`?

**Respuesta esperada:** El Pod queda en estado `Completed` (con `0/1` en `READY`) y conserva sus logs con `migracion completa`. No debe ser un `Deployment` porque un Deployment espera procesos de larga duración con `restartPolicy: Always` y reiniciaría indefinidamente el contenedor al terminar.

</details>

### Tema 7: Persistent Volumes, PVCs y StorageClasses · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Declarar un `PersistentVolumeClaim` (PVC) para pedir almacenamiento persistente sin acoplar el manifiesto al proveedor de disco subyacente.
- Montar un PVC dentro de un Pod mediante `volumes` y `volumeMounts`, y verificar que los datos sobreviven a la eliminación y recreación del Pod.
- Explicar cómo una `StorageClass` aprovisiona dinámicamente un `PersistentVolume` (PV) cuando un PVC entra en el clúster.

> **Problema real:** Un equipo despliega una instancia de PostgreSQL escribiendo en `/var/lib/postgresql/data` dentro del sistema de archivos efímero del contenedor. Al actualizar la versión menor de la imagen, Kubernetes destruye el Pod viejo y crea uno nuevo: la base de datos arranca vacía y se pierden todos los registros acumulados.

> **Modelo mental:** El sistema de archivos de un contenedor muere con el Pod. Para desacoplar el ciclo de vida de los datos del ciclo de vida del contenedor, Kubernetes separa la **petición** (`PVC`: "necesito 1 Gi de lectura/escritura"), la **fábrica de discos** (`StorageClass`: cómo crear un disco en AWS EBS, GCP PD o almacenamiento local de kind) y el **disco físico asignado** (`PV`).

#### Glosario del tema

- **PersistentVolume (PV):** Recurso de almacenamiento del clúster que representa un volumen físico o de red real, con un ciclo de vida independiente del de cualquier Pod.
- **PersistentVolumeClaim (PVC):** Solicitud de almacenamiento realizada por un usuario o aplicación (tamaño y `accessModes` como `ReadWriteOnce`), que se enlaza (*Bound*) a un PV compatible.
- **StorageClass:** Perfil configurado por el administrador que define el aprovisionador (*provisioner* CSI), el tipo de disco y la política de recuperación (`Delete` o `Retain`) para crear PVs dinámicamente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```
┌── StatefulSet "mi-base" (3 réplicas) ────────────────┐
│ mi-base-0 ──▶ PVC "datos-0" ──▶ (StorageClass) ──▶ PV físico 0 │
│ mi-base-1 ──▶ PVC "datos-1" ──▶ (StorageClass) ──▶ PV físico 1 │
│ mi-base-2 ──▶ PVC "datos-2" ──▶ (StorageClass) ──▶ PV físico 2 │
└─────────────────────────────────────────┘
```

```bash
mkdir -p academia-devops/src/modulo6/almacenamiento && cd academia-devops/src/modulo6/almacenamiento
```

Crea el archivo `pvc.yaml`:

```yaml
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: datos-app
spec:
  accessModes: ["ReadWriteOnce"]
  resources:
    requests:
      storage: 1Gi
```

```bash
kubectl apply -f pvc.yaml
kubectl get pvc datos-app
```

Crea el archivo `pod-con-volumen.yaml`:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: escritor
spec:
  containers:
    - name: escritor
      image: alpine
      command: ["sh", "-c", "echo 'dato persistente' > /datos/registro.txt; sleep 3600"]
      volumeMounts:
        - name: almacenamiento
          mountPath: /datos
  volumes:
    - name: almacenamiento
      persistentVolumeClaim:
        claimName: datos-app
```

```bash
kubectl apply -f pod-con-volumen.yaml
kubectl wait --for=condition=Ready pod/escritor --timeout=30s
kubectl exec escritor -- cat /datos/registro.txt
```

```bash
kubectl delete pod escritor
kubectl apply -f pod-con-volumen.yaml
kubectl wait --for=condition=Ready pod/escritor --timeout=30s
kubectl exec escritor -- cat /datos/registro.txt
```

> **Trampa común:** Ver el PVC en estado `Pending` justo después de aplicarlo y pensar que algo falló. Muchas `StorageClass` modernas (incluyendo la de `kind`) usan `volumeBindingMode: WaitForFirstConsumer`, por lo que el PV no se crea ni se enlaza (`Bound`) hasta que existe un Pod que monta ese PVC y es asignado a un nodo concreto.

#### Ejercicio verificable 7
Si antes de recrear el Pod `escritor` cambiases el comando para que solo lea `/datos/registro.txt` sin volver a escribirlo, ¿seguiría apareciendo `dato persistente`? ¿En qué momento se borraría realmente ese dato?

**Respuesta esperada:** Sí, seguiría apareciendo `dato persistente`, porque el archivo reside en el PV enlazado al PVC `datos-app`, no en la capa efímera del contenedor. Solo se eliminaría al borrar el PVC (si la `StorageClass` tiene `reclaimPolicy: Delete`) o al limpiar manualmente el volumen si tiene `Retain`.

</details>

### Tema 8: Clúster local con Minikube: perfiles, addons e Ingress · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Crear un clúster local aislado con Minikube usando un perfil dedicado (`-p academia`) y recursos explícitos de CPU y memoria.
- Activar el addon `ingress` y exponer el Deployment `mi-api` mediante una regla de Ingress basada en nombre de host (`mi-api.local`).
- Decidir cuándo conviene usar Minikube (addons integrados y perfiles completos) frente a `kind` (arranque rápido, multinodo ligero y CI).

> **Problema real:** Un desarrollador prueba un manifiesto `Ingress` en local aplicando solo el archivo YAML, pero `curl` no responde nada y `kubectl get ingress` nunca muestra dirección IP. Había olvidado que un recurso `Ingress` es solo una regla declarativa: sin un *Ingress Controller* instalado (como el addon `ingress` de Minikube) y sin un túnel de red local, nadie procesa esas reglas.

> **Modelo mental:** Minikube es un laboratorio Kubernetes "todo incluido" con perfiles independientes (como tener varios clústeres locales sin mezclarlos) y addons de un comando (`ingress`, `metrics-server`, `dashboard`). Frente a `kind`, que brilla en pipelines CI y pruebas multinodo rápidas, Minikube facilita experimentar con componentes de red y balanceadores locales mediante `minikube tunnel`.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    DEV["tu máquina (kubectl, navegador)"] -->|"contexto academia"| API["API server del perfil academia"]
    DEV -->|"minikube tunnel"| ING["Ingress controller (addon)"]
    ING --> SVC["Service mi-api"] --> PODS["Pods del Deployment mi-api"]
```

1. Desde tu equipo, `kubectl` usa el contexto `academia` contra el `kube-apiserver` del perfil aislado (`minikube start -p academia`) para crear el Deployment, el Service y el recurso `Ingress`.
2. En paralelo, `minikube tunnel -p academia` tiende la ruta local hacia el addon `ingress` (NGINX), que inspecciona la cabecera `Host: mi-api.local` de cada solicitud.
3. El Ingress Controller reenvía el tráfico al Service `mi-api:80` y a sus Pods, evitando el fallo típico en que un `Ingress` sin controlador ni túnel nunca responde o devuelve `404`.

#### Glosario del tema

- **Perfil de Minikube (`-p`):** Instancia completamente aislada de clúster local con su propio contexto en `kubeconfig`, addons y recursos asignados.
- **Addon:** Componente opcional preempaquetado en Minikube (como `ingress` o `metrics-server`) que se habilita con un solo comando sin escribir manifiestos de instalación.
- **`minikube tunnel`:** Proceso en primer plano que crea una ruta de red desde tu máquina host hacia los Services `LoadBalancer` y el Ingress Controller del clúster cuando se usa el driver `docker`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p academia-devops/src/modulo6/minikube && cd academia-devops/src/modulo6/minikube
minikube start -p academia --driver=docker --cpus=2 --memory=4096
kubectl config current-context
minikube addons enable ingress -p academia
kubectl get pods -n ingress-nginx
```

```bash
kubectl create deployment mi-api --image=nginx:1.30-alpine --replicas=2
kubectl expose deployment mi-api --port=80
```

Crea el archivo `ingress.yaml`:

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: mi-api
spec:
  ingressClassName: nginx
  rules:
    - host: mi-api.local
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service: { name: mi-api, port: { number: 80 } }
```

```bash
kubectl apply -f ingress.yaml
kubectl get ingress mi-api
```

```bash
curl -s -H "Host: mi-api.local" http://127.0.0.1/ | head -4
```

> **Trampa común:** Ejecutar `curl http://127.0.0.1/` sin la cabecera `-H "Host: mi-api.local"` (o sin tener `minikube tunnel -p academia` corriendo en otra terminal con el driver Docker en macOS/Windows). Sin la cabecera `Host` exacta definida en la regla, NGINX Ingress responde `404 Not Found` porque no sabe a qué backend enrutar la petición.

#### Ejercicio verificable 8
¿Por qué la prueba final usa `-H "Host: mi-api.local"` contra `http://127.0.0.1/` en lugar de llamar directamente a `http://127.0.0.1/` sin cabeceras?

**Respuesta esperada:** Porque la regla del `Ingress` filtra el tráfico por el dominio `host: mi-api.local`. Al no existir una entrada DNS real para `mi-api.local`, la cabecera `Host` le indica al Ingress Controller de NGINX que coincida la petición con la regla de `mi-api` y la reenvíe al Service `mi-api:80`.

</details>

### Tema 9: Arquitectura de Kubernetes: plano de control, nodos y el ciclo de reconciliación · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Distinguir los componentes del plano de control (`kube-apiserver`, `etcd`, `kube-scheduler`, `kube-controller-manager`) de los que corren en cada nodo worker (`kubelet`, runtime, `kube-proxy`).
- Trazar el ciclo de reconciliación completo desde `kubectl apply` hasta que los contenedores llegan a `Running`.
- Asociar síntomas reales (`Pending`, `ImagePullBackOff`, Service sin respuesta, fallo de DNS) al componente exacto de la arquitectura que lo origina.

> **Problema real:** Un incidente en producción deja varios Pods nuevos atascados en `Pending` mientras los Pods existentes siguen sirviendo tráfico normalmente. Sin conocer la arquitectura interna, el equipo reinicia el contenedor de la aplicación y revisa el código, cuando en realidad el `kube-scheduler` no encuentra nodos con suficiente memoria disponible.

> **Modelo mental:** Kubernetes no ejecuta scripts imperativos cuando aplicas un YAML; funciona como un **termostato distribuido**. Todos los componentes son clientes independientes que observan (`watch`) el estado deseado guardado en `etcd` a través de una única puerta —el `kube-apiserver`— y actúan sin parar hasta que el estado real coincide con el deseado.

#### Motivación

Escribes `kubectl apply -f api.yaml` y, segundos después, hay tres pods corriendo en máquinas que no elegiste. Si un pod muere, aparece otro sin que hagas nada. Para diagnosticar un pod que no arranca o un Service que no responde, tienes que saber qué componente hace cada parte de ese trabajo.

#### Concepto

Un clúster tiene dos zonas:

- **Plano de control (*control plane*):** decide qué debe pasar.
- **Nodos (*workers*):** ejecutan los contenedores.

Todo gira alrededor de una idea: tú declaras el **estado deseado** («quiero 3 réplicas de `api-pedidos`») y unos procesos llamados **controladores** comparan sin parar ese estado con el **estado actual** y actúan para igualarlos. Es el **ciclo de reconciliación**.

**Componentes del plano de control**

| Componente | Qué hace |
|---|---|
| `kube-apiserver` | La única puerta de entrada. `kubectl`, los controladores y los nodos hablan solo con él. Valida, autentica y guarda en etcd. |
| `etcd` | Base de datos clave-valor distribuida con todo el estado del clúster. Si se pierde sin copia, se pierde el clúster. |
| `kube-scheduler` | Elige en qué nodo corre cada pod nuevo según CPU y memoria pedidas, afinidades y *taints*. |
| `kube-controller-manager` | Ejecuta los controladores integrados: Deployment, ReplicaSet, Node, Job, EndpointSlice, etc. |
| `cloud-controller-manager` | Solo en la nube: crea balanceadores para Services `LoadBalancer`, registra nodos y discos del proveedor. |
| *Admission controllers* | Filtros dentro del apiserver que validan o modifican cada objeto antes de guardarlo (cuotas, Pod Security, webhooks). |

**Componentes de cada nodo**

| Componente | Qué hace |
|---|---|
| `kubelet` | Agente del nodo: recibe los pods asignados y pide al runtime que arranque sus contenedores; reporta su estado. |
| *Container runtime* | containerd o CRI-O: descarga imágenes y ejecuta contenedores. |
| `kube-proxy` | Programa las reglas de red (iptables o IPVS) para que la IP de un Service llegue a sus pods. |

**Complementos (*add-ons*) imprescindibles**

| Complemento | Qué hace |
|---|---|
| CoreDNS | Resuelve nombres como `inventario.default.svc.cluster.local` a la IP del Service. |
| CNI (Calico, Cilium, Flannel) | Da IP a cada pod y conecta pods entre nodos. |
| CSI (*Container Storage Interface*) | Drivers que crean y montan discos para los PersistentVolumes. |
| Metrics Server | Recoge CPU y memoria de los pods; lo necesitan `kubectl top` y el HPA. |

#### Cómo funciona por dentro

```mermaid
sequenceDiagram
  participant U as kubectl
  participant A as kube-apiserver
  participant E as etcd
  participant D as Controlador Deployment
  participant R as Controlador ReplicaSet
  participant S as Scheduler
  participant K as kubelet
  U->>A: apply Deployment (replicas: 3)
  A->>E: guarda el estado deseado
  D->>A: ve el Deployment nuevo → crea ReplicaSet
  R->>A: ve el ReplicaSet con 0 pods → crea 3 pods
  S->>A: ve 3 pods sin nodo → asigna nodos
  K->>A: ve pods asignados a su nodo → arranca contenedores
  K->>A: reporta estado Running
```

Ningún componente llama a otro directamente: todos **observan** el apiserver (*watch*) y escriben en él. Por eso el sistema se autorrepara. Si borras un pod, el controlador de ReplicaSet ve 2 en lugar de 3 y crea otro; no hay un «script» que lo haga, sino un ciclo que nunca termina.

#### Reglas y casos límite

- **Un pod en `Pending` es casi siempre un problema del scheduler:** no hay nodo con los recursos pedidos o ninguno tolera sus *taints*. Mira `kubectl describe pod`, sección *Events*.
- **`ImagePullBackOff` es del kubelet y el runtime**, no del plano de control: nombre de imagen mal escrito o registro privado sin credenciales.
- **Un Service sin respuesta suele ser de selectores:** `kubectl get endpointslices -l kubernetes.io/service-name=<servicio>` muestra si tiene pods detrás.
- **En la nube, el plano de control lo gestiona el proveedor** (EKS, AKS, GKE): no ves etcd, pero los mismos conceptos explican cada error.

#### Glosario del tema

- **Ciclo de reconciliación:** Bucle continuo en el que un controlador compara el estado deseado almacenado en `etcd` con el estado actual observado y ejecuta acciones correctivas hasta igualarlos.
- **`kube-apiserver`:** Componente central del plano de control que expone la API REST de Kubernetes; único componente que lee y escribe directamente en `etcd`.
- **`kubelet`:** Agente que corre en cada nodo worker, vigila qué Pods han sido asignados a su nodo y coordina con el *container runtime* para arrancarlos y reportar su salud.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Ejemplo mínimo

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api-pedidos
spec:
  replicas: 3
  selector:
    matchLabels: { app: api-pedidos }
  template:
    metadata:
      labels: { app: api-pedidos }
    spec:
      containers:
        - name: api
          image: nginx:1.27
          resources:
            requests: { cpu: 100m, memory: 64Mi }
```

```bash
kubectl get pods -n kube-system        # componentes del plano de control en minikube o kind
kubectl apply -f api-pedidos.yaml
kubectl get events --sort-by=.lastTimestamp | tail -12
```

En los eventos aparece cada componente, en este orden:
1. `ScalingReplicaSet`: el controlador de Deployment crea el ReplicaSet.
2. `SuccessfulCreate`: el controlador de ReplicaSet crea los pods.
3. `Scheduled`: el scheduler les asigna nodo.
4. `Pulling`, `Pulled`, `Created`, `Started`: el kubelet arranca los contenedores.

> **Trampa común:** Pensar que si se cae el plano de control (`kube-apiserver`), todos los Pods que ya estaban corriendo mueren al instante. En realidad, los contenedores siguen ejecutándose en los nodos worker bajo el `kubelet` y el runtime, pero el clúster pierde la capacidad de aceptar cambios, escalar o reemplazar Pods caídos hasta que el plano de control se recupere.

#### Compruébalo

1. Borra uno de los tres pods con `kubectl delete pod`. ¿Qué controlador crea el reemplazo y en qué evento lo ves?
2. Pide `cpu: 64` en `requests` y aplica. ¿En qué estado queda el pod y qué componente lo explica?
3. ¿Qué componente falla si `nslookup inventario` no resuelve desde un pod?

#### Ejercicio verificable 9
Al aplicar `api-pedidos.yaml` y revisar `kubectl get events --sort-by=.lastTimestamp`, ¿qué tres componentes actúan en secuencia entre que `etcd` guarda el Deployment y el contenedor pasa a `Started`, y qué ocurre si `nslookup inventario` falla dentro de un Pod?

**Respuesta esperada:** Actúan en orden: el controlador de Deployment y el de ReplicaSet (dentro de `kube-controller-manager`), luego el `kube-scheduler` (`Scheduled`) y finalmente el `kubelet` junto con el runtime (`Pulling`, `Pulled`, `Created`, `Started`). Si `nslookup inventario` no resuelve, el complemento afectado es **CoreDNS** (o la conectividad CNI hacia él).

</details>

### Tema 10: Scheduling en Kubernetes: requests, limits, afinidad, taints y tolerations · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Configurar `requests` y `limits` de CPU y memoria para controlar cómo el `kube-scheduler` ubica Pods y qué ocurre si exceden su techo.
- Distribuir réplicas de un mismo servicio en nodos distintos usando `podAntiAffinity` con `topologyKey`.
- Reservar nodos dedicados para cargas específicas (como procesos batch o GPUs) combinando `taints`, `tolerations` y `nodeSelector`.

> **Problema real:** Un servicio crítico con 3 réplicas termina con las 3 copias planificadas en el mismo nodo worker. Cuando ese nodo falla por un problema de hardware, las 3 réplicas caen a la vez y el servicio sufre una caída total pese a tener redundancia configurada. Mientras tanto, un proceso batch sin límites de memoria consume toda la RAM de otro nodo y provoca desalojos en cascada.

> **Modelo mental:** El `kube-scheduler` decide dónde va cada Pod en dos fases: **filtrado** (descarta nodos sin `requests` disponibles, que violan afinidades obligatorias o tienen `taints` que el Pod no tolera) y **puntuación** (elige el mejor nodo entre los sobrevivientes). Recuerda siempre la asimetría de los `limits`: exceder CPU frena (*throttling*), pero exceder memoria mata el proceso (`OOMKilled`).

#### LA ANALOGÍA
**Conceptos clave:** request, limit, clase de QoS, `podAntiAffinity`, `topologyKey`, `topologySpreadConstraints`, taint, toleration, `nodeSelector`.

- **requests:** lo que el pod reserva; el scheduler solo lo pone en nodos con ese espacio libre.
- **limits:** el máximo. Si supera el límite de memoria, el contenedor se mata (`OOMKilled`); si supera el de CPU, se frena.
- **Anti-afinidad** (`podAntiAffinity`) evita poner pods iguales juntos según una `topologyKey` (por ejemplo, el nombre del nodo o la zona).
- **Taint** en un nodo: «aquí no entra nadie, salvo quien tolere esto». **Toleration** en un pod: «yo sí puedo entrar». Se usa para nodos especiales (GPU, procesos batch).

Las reglas pueden ser **obligatorias** (`required...`) o **preferidas** (`preferred...`). Las obligatorias pueden dejar pods en `Pending` si no hay dónde cumplirlas.

**Analogía:** requests son reservas de mesa en un restaurante; limits, el máximo que alguien puede pedir; anti-afinidad es «no sienten a toda la familia en la misma mesa»; un taint es un cartel «mesa reservada para grupos» que solo respetan quienes traen la reserva (toleration). La analogía falla en que el restaurante no echa al cliente que se pasa del límite; Kubernetes sí.

**Límite de uso:** la anti-afinidad obligatoria con más réplicas que nodos deja pods sin programar: usa `topologySpreadConstraints` o la versión preferida. Requests muy altas desperdician capacidad; mídelas con el uso real.

```mermaid
flowchart TB
    S["scheduler"] --> N1["worker 1: api-1"]
    S --> N2["worker 2: api-2"]
    S --> N3["worker 3 (taint batch): reporte"]
    S -. "api no tolera batch" .-> N3
```

#### Glosario del tema

- **Requests y Limits:** `requests` es la capacidad mínima garantizada que usa el scheduler para ubicar el Pod; `limits` es el techo máximo en ejecución (CPU throttled, memoria `OOMKilled`).
- **`podAntiAffinity`:** Regla de planificación que evita colocar Pods con etiquetas coincidentes en el mismo dominio de fallo definido por `topologyKey` (como `kubernetes.io/hostname` o zona de disponibilidad).
- **Taint y Toleration:** Mecanismo complementario donde un nodo repele Pods mediante un *taint* (`NoSchedule`, `PreferNoSchedule`, `NoExecute`) y solo los Pods con una *toleration* coincidente pueden ser planificados allí.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Usa `kind` con varios nodos: crea `kind-3nodos.yaml` con un plano de control y tres workers, y ejecuta `kind create cluster --config kind-3nodos.yaml`.

```yaml
kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
nodes:
  - role: control-plane
  - role: worker
  - role: worker
  - role: worker
```

```yaml
apiVersion: apps/v1
kind: Deployment
metadata: { name: api }
spec:
  replicas: 2
  selector: { matchLabels: { app: api } }
  template:
    metadata: { labels: { app: api } }
    spec:
      affinity:
        podAntiAffinity:
          requiredDuringSchedulingIgnoredDuringExecution:
            - labelSelector: { matchLabels: { app: api } }
              topologyKey: kubernetes.io/hostname   # una réplica por nodo
      containers:
        - name: api
          image: nginx:1.30
          resources:
            requests: { cpu: 100m, memory: 64Mi }
            limits: { memory: 128Mi }
```

```yaml
apiVersion: batch/v1
kind: Job
metadata: { name: reporte-nocturno }
spec:
  template:
    spec:
      restartPolicy: Never
      nodeSelector: { carga: batch }
      tolerations:
        - { key: carga, operator: Equal, value: batch, effect: NoSchedule }
      containers:
        - name: reporte
          image: busybox:1.36
          command: ["sh", "-c", "echo reporte listo"]
```

```bash
cd academia-labs/devops/scheduling
kind create cluster --config kind-3nodos.yaml
kubectl taint nodes kind-worker3 carga=batch:NoSchedule
kubectl label nodes kind-worker3 carga=batch
kubectl apply -f api.yaml -f reporte.yaml
kubectl get pods -o wide
```

```text
NAME                     READY   STATUS      NODE
api-xxxx-aaaaa           1/1     Running     kind-worker
api-xxxx-bbbbb           1/1     Running     kind-worker2
reporte-nocturno-ccccc   0/1     Completed   kind-worker3
```

> **Trampa común:** Añadir solo una `toleration` al Job `reporte-nocturno` sin añadir `nodeSelector` (o `nodeAffinity`). Una toleration *permite* entrar al nodo con taint, pero no *obliga* al Pod a ir ahí: el scheduler podría colocar el reporte igualmente en `kind-worker` o `kind-worker2`.

#### Ejercicio verificable 10
En este clúster de 3 workers (donde `kind-worker3` tiene el taint `carga=batch:NoSchedule`), ¿qué ocurre si escalas el Deployment `api` de `replicas: 2` a `replicas: 3` manteniendo su `podAntiAffinity` obligatoria?

**Respuesta esperada:** La tercera réplica queda en estado `Pending`: `kind-worker` y `kind-worker2` ya tienen una réplica de `api` (bloqueados por la anti-afinidad `requiredDuringSchedulingIgnoredDuringExecution`), y `kind-worker3` rechaza el Pod porque `api` no tiene una `toleration` para `carga=batch:NoSchedule`.

</details>
