# Módulo 7: Autoscaling (`HPA`), observabilidad de clúster, troubleshooting en producción y GitOps

> **Tu punto de partida real:** Ya dominas desde Pods hasta Helm y Kustomize. En este módulo final de nivel experto conectas la operación real de producción: escalado automático ante picos de carga con **`HorizontalPodAutoscaler (HPA)`**, diagnóstico metódico de incidentes (**`Pending`**, **`CrashLoopBackOff`**, **`OOMKilled`**) y despliegue continuo declarativo **GitOps Pull-based con Argo CD** reconciliando Helm y Kustomize.

> **De dónde venimos:** En el [Módulo 6: Helm y Kustomize](/curso/kubernetes/6) cerraste *Helm chart empaquetado con rollback verificado y repositorio equivalente en overlays Kustomize*. Ahora abres `~/labs/kubernetes/m7` dentro del proyecto **Tienda Aurora en Kubernetes** para dar el siguiente paso lógico: **Autoscaling (HPA), observabilidad de clúster, troubleshooting en producción y GitOps**.

## Aprende construyendo

### Tema 1: `HorizontalPodAutoscaler` (HPA) y métricas de CPU/custom · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar cómo el bucle del **HPA** lee el consumo en vivo desde **`metrics-server`** cada 15 segundos y calcula el nuevo número de réplicas;
- configurar `minReplicas`, `maxReplicas`, umbrales de utilización y reglas **`behavior`** (`stabilizationWindowSeconds`) para evitar oscilaciones (*flapping*);
- identificar el error clásico que deja un HPA en estado `<unknown>/70%` por falta de `resources.requests`.

> **Antes de seguir:** El autoscaling horizontal (**HPA**) añade o quita réplicas (Pods) automáticamente; si los nodos del clúster se quedan sin sitio para alojar más Pods, actúa en paralelo el escalador de nodos (*Cluster Autoscaler* o *Karpenter*) para pedir más máquinas.

> **Problema real:** Configuras un HPA apuntando al `70 %` de CPU, pero olvidaste declarar `resources.requests.cpu` en el Deployment (o nadie instaló `metrics-server` en el clúster). Llega una campaña de marketing, la CPU sube al máximo y el HPA permanece quieto marcando `<unknown>/70%` mientras la web se cae.

> **Modelo mental:** El **HPA** hace una regla de tres sencilla cada 15 segundos:
> `réplicas_deseadas = techo( réplicas_actuales * (uso_actual / uso_objetivo) )`
> Por ejemplo, si tienes 2 réplicas usando un `140 %` promedio respecto a su `request` y tu objetivo es `70 %`, calcula `2 * (140 / 70) = 4` réplicas. Y para que no esté subiendo y bajando réplicas como un yoyo en cada micro-pico, `scaleDown.stabilizationWindowSeconds: 300` espera 5 minutos estables antes de empezar a reducir réplicas.

#### Cómo funciona

```mermaid
flowchart LR
  Kubelet["cAdvisor en cada kubelet"] -->|"Expone CPU/RAM real"| MS["metrics-server"]
  MS -->|"Lee cada 15s"| HPA["HorizontalPodAutoscaler (target 70%)"]
  HPA -->|"Escala 2 -> 4 réplicas"| Dep["Deployment (minReplicas..maxReplicas)"]
```

1. **Requisito imprescindible (`requests`):** Para calcular `averageUtilization: 70` (un porcentaje), el HPA **necesita** saber cuál es el `100 %` de cada contenedor: ese valor es exactamente `resources.requests.cpu` (no `limits`).
2. **Estabilidad al reducir (`behavior.scaleDown`):** Escala rápido hacia arriba ante picos, pero usa ventana de estabilización al bajar para no matar cachés calientes ni provocar rebotes.
3. **Métricas externas / custom (`autoscaling/v2`):** Cuando la CPU no refleja la carga real (por ejemplo trabajadores leyendo colas SQS o peticiones por segundo en Prometheus), `autoscaling/v2` escala por profundidad de cola o RPS mediante KEDA o Prometheus Adapter.

#### Glosario del tema
- **HorizontalPodAutoscaler (HPA):** Controlador de Kubernetes que ajusta automáticamente el número de réplicas de un Deployment o StatefulSet en función del consumo de CPU, memoria o métricas personalizadas.
- **`metrics-server`:** Componente ligero del clúster que recolecta métricas de uso actual de CPU y memoria desde los `kubelet` y las expone en la API `metrics.k8s.io` (habilita `kubectl top` y HPA).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora en Kubernetes** · Carpeta `~/labs/kubernetes/m7` · Archivo/entorno terminal en `~/labs/kubernetes/m7` · Estado previo: arrancas limpio en `~/labs/kubernetes/m7` tras completar la preparación inicial del capítulo · Ejecución: `mkdir -p ~/k8s-lab-m7/hpa && cd ~/k8s-lab-m7/hpa`.

Crea un Deployment con `requests.cpu` definido explícitamente y un manifiesto `HorizontalPodAutoscaler` `autoscaling/v2` con `behavior` de estabilización, aplícalos y verifica con `kubectl get hpa` y `kubectl describe hpa`:

```bash
mkdir -p ~/k8s-lab-m7/hpa && cd ~/k8s-lab-m7/hpa
cat <<'EOF' > app-con-hpa.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: php-apache-sim
spec:
  replicas: 1
  selector:
    matchLabels:
      app: php-apache-sim
  template:
    metadata:
      labels:
        app: php-apache-sim
    spec:
      containers:
        - name: web
          image: nginx:1.26-alpine
          ports:
            - containerPort: 80
          resources:
            requests:
              cpu: "100m"
              memory: "64Mi"
            limits:
              cpu: "250m"
              memory: "128Mi"
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: php-apache-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: php-apache-sim
  minReplicas: 1
  maxReplicas: 5
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
  behavior:
    scaleDown:
      stabilizationWindowSeconds: 180
EOF

kubectl apply -f app-con-hpa.yaml
kubectl get hpa php-apache-hpa
kubectl describe hpa php-apache-hpa | tail -n 10
kubectl delete -f app-con-hpa.yaml
```

> **Salida esperada:** El HPA se enlaza correctamente a `Deployment/php-apache-sim` con `MINPODS 1`, `MAXPODS 5` y objetivo `70%`. Si tu clúster tiene `metrics-server` activo (`minikube addons enable metrics-server` o instalado en `kind`), verás el porcentaje real; si no, `describe hpa` informará claramente `failed to get cpu utilization: unable to get metrics` señalando qué componente falta.

> **Trampa común:** Mezclar un HPA modificando `replicas` en vivo con herramientas de GitOps o `kubectl apply` sin cuidado: si el archivo YAML en Git mantiene `replicas: 1`, algunas configuraciones sin `ignoreDifferences` o quitando `replicas:` del Deployment pelearán contra el HPA devolviéndolo a `1`. Cuando un Deployment usa HPA, omite el campo fijo `spec.replicas` en el YAML base o configúralo ignorado en Argo CD.

> **Si algo falla:**
> - **El HPA muestra `<unknown>/70%` teniendo `metrics-server` sano (`kubectl top pods` funciona):** Comprueba todos los contenedores (incluidos sidecars) dentro del Pod: **todos** los contenedores del Pod deben tener `resources.requests.cpu` definido para que el HPA calcule el porcentaje total.

> **Dudas frecuentes:**
> - *¿Puedo tener a la vez un HPA y un VPA (Vertical Pod Autoscaler) sobre CPU/RAM de un mismo Deployment?* No sobre la misma métrica en modo automático porque competirían: el VPA subiría `requests` mientras el HPA bajaría réplicas. Si combinas ambos, deja al VPA en modo `Off` (solo recomendaciones) o sobre memoria mientras HPA escala por peticiones/cola.

#### Ejercicio verificable 1
Si tu Deployment define `limits.cpu: 500m` pero omite `requests.cpu`, ¿por qué el HorizontalPodAutoscaler (`averageUtilization: 70`) sigue sin poder calcular el porcentaje de uso si no se copia el request, o qué valor usa realmente Kubernetes como denominador?

**Respuesta esperada:** El HPA utiliza resources.requests.cpu como denominador del 100 %; si un contenedor carece de requests.cpu explícito (y no tiene LimitRange o copia automática), el HPA no puede calcular el porcentaje y queda en unknown
</details>

### Tema 2: Observabilidad del clúster y troubleshooting de `Pending`, `CrashLoopBackOff` y `OOMKilled` · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- diagnosticar metódicamente los tres fallos más frecuentes en producción: **`Pending`**, **`CrashLoopBackOff`** y **`OOMKilled` (`Exit 137`)**;
- extraer pistas críticas que desaparecen en reinicios usando `kubectl logs --previous` y `kubectl get events --sort-by=.lastTimestamp`;
- inspeccionar consumo en vivo del clúster con `kubectl top nodes` / `kubectl top pods` y contenedores efímeros `kubectl debug`.

> **Antes de seguir:** En un incidente real de producción, reiniciar el Pod a ciegas (`kubectl delete pod`) borra las pruebas del delito antes de leer qué ocurrió. Primero diagnostica y recoge evidencia; después remedia.

> **Problema real:** Un servicio crítico lleva 20 minutos reiniciándose en `CrashLoopBackOff`. Corres `kubectl logs <pod>` justo en el segundo en que acaba de arrancar y te imprime vacío o solo `"Starting server..."`, ocultando la traza de error que lo tumbó medio segundo después en el intento anterior.

> **Modelo mental:** Cada estado anómalo apunta directamente a un sospechoso distinto:
> - **`Pending`:** El Pod **ni siquiera arrancó** en ningún nodo -> el culpable está en el **`kube-scheduler`** o recursos (falta CPU/RAM, PVC sin enlazar, taints sin tolerar). Respuesta inmediata: **`kubectl describe pod <nombre>`** y mirar la tabla `Events`.
> - **`ImagePullBackOff` / `ErrImagePull`:** El nodo intentó descargar la imagen y falló -> tag inexistente, registry privado sin `imagePullSecret` o bloqueo de red. Respuesta: `kubectl describe pod`.
> - **`CrashLoopBackOff`:** El contenedor sí arrancó, pero murió enseguida y Kubernetes espera cada vez más (10s, 20s, 40s...) entre reintentos -> error de aplicación, variable faltante, o `OOMKilled` (`Exit 137`). Respuesta inmediata: **`kubectl logs <pod> --previous`** + revisar `Last State` en `describe`.

#### Cómo funciona

```mermaid
flowchart TD
  Fail["Pod no está Running 1/1"] --> Q1{"¿Qué dice STATUS?"}
  Q1 -->|"Pending"| Ev["kubectl describe pod -> Events (CPU/PVC/Taints)"]
  Q1 -->|"ImagePullBackOff"| Img["describe pod -> Nombre imagen o imagePullSecret"]
  Q1 -->|"CrashLoopBackOff"| Crash["kubectl logs --previous + describe Last State (Exit 137 OOM?)"]
```

1. **Línea de tiempo global (`events`):** `kubectl get events -A --sort-by=.lastTimestamp | tail -n 20` muestra de un vistazo los últimos avisos de todo el clúster en orden cronológico.
2. **`--previous` salva incidentes:** Muestra la salida estándar exacta del contenedor que **acaba de morir** antes del reinicio actual.
3. **Imágenes mínimas sin shell (`kubectl debug`):** Si corres contenedores `distroless` o `scratch` sin `sh` ni `curl`, usa `kubectl debug -it <pod> --image=busybox:1.36 --target=<contenedor>` para adjuntar un contenedor efímero de diagnóstico compartiendo red y procesos.

#### Glosario del tema
- **`CrashLoopBackOff`:** Estado de espera exponencial (backoff) en el que entra un Pod cuando su contenedor arranca y termina repetidamente con fallo o falla su `livenessProbe`.
- **`kubectl logs --previous` (`-p`):** Bandera que recupera los registros de la instancia anterior caída de un contenedor que ya se reinició.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora en Kubernetes** · Carpeta `~/labs/kubernetes/m7` · Archivo/entorno terminal en `~/labs/kubernetes/m7` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/kubernetes/m7` · Ejecución: `mkdir -p ~/k8s-lab-m7/troubleshoot && cd ~/k8s-lab-m7/troubleshoot`.

Provoca deliberadamente un fallo silencioso en un Pod (`CrashLoopBackOff`), recoge su causa raíz exacta usando `kubectl logs --previous` y `kubectl get events --sort-by=.lastTimestamp`, y limpia todo:

```bash
mkdir -p ~/k8s-lab-m7/troubleshoot && cd ~/k8s-lab-m7/troubleshoot
cat <<'EOF' > pod-fallando.yaml
apiVersion: v1
kind: Pod
metadata:
  name: diagnostico-crash
spec:
  containers:
    - name: api
      image: alpine:3.20
      command: ["sh", "-c", "echo 'FATAL: falta DATABASE_URL en entorno' >&2; exit 2"]
EOF

kubectl apply -f pod-fallando.yaml
sleep 8
kubectl get pod diagnostico-crash
kubectl logs diagnostico-crash --previous || kubectl logs diagnostico-crash
kubectl describe pod diagnostico-crash | grep -A 6 "Last State:" || true
kubectl get events --sort-by=.lastTimestamp | tail -n 6
kubectl delete -f pod-fallando.yaml
```

> **Salida esperada:** `kubectl get pod` muestra `CrashLoopBackOff` o `Error`; `kubectl logs --previous` rescata el mensaje `FATAL: falta DATABASE_URL en entorno`; `describe` indica `Exit Code: 2`; y `events` muestra `Back-off restarting failed container`.

> **Trampa común:** Asumir que todo `CrashLoopBackOff` es culpa de código roto de la app: a menudo es un `Exit Code 137` (`OOMKilled`) por un `limits.memory` demasiado apretado o una `livenessProbe` con `initialDelaySeconds` demasiado corto que mata al proceso mientras aún arrancaba. Revisa siempre el `Exit Code` y `Reason` en `describe pod` antes de culpar al código.

> **Si algo falla:**
> - **Si `kubectl logs --previous` devuelve `previous terminated container ... not found`:** El Pod murió en su primer intento y todavía no inició el segundo; corre `kubectl logs <pod>` sin `--previous`.

> **Dudas frecuentes:**
> - *¿Qué significan los códigos de salida más habituales al inspeccionar un Pod fallido?* `0` = salida normal; `1` o `2` = error de aplicación o comando; `137` = `SIGKILL` (`128 + 9`), casi siempre `OOMKilled` o muerte forzada tras vencer el tiempo de gracia; `143` = `SIGTERM` (`128 + 15`) por apagado ordenado.

#### Ejercicio verificable 2
Un Pod entra en `CrashLoopBackOff` y al revisar `kubectl describe pod` ves `Last State: Terminated, Reason: OOMKilled, Exit Code: 137`. ¿Qué debes investigar y ajustar para resolverlo?

**Respuesta esperada:** El contenedor superó su limits.memory (fuga de memoria o límite insuficiente); debes revisar el uso de memoria y ajustar limits.memory o corregir el consumo de la app
</details>

### Tema 3: GitOps Pull-based con Argo CD reconciliando Helm y Kustomize · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir el despliegue tradicional **Push desde CI** (CI guarda `kubeconfig` con permisos globales) del modelo **GitOps Pull** (Argo CD o Flux dentro del clúster sincronizando desde Git);
- declarar una `Application` de **Argo CD** apuntando tanto a overlays de **Kustomize** como a charts de **Helm** con `automated: { prune: true, selfHeal: true }`;
- describir la arquitectura completa de una plataforma Kubernetes lista para producción.

> **Antes de seguir:** Hasta ahora usabas `kubectl apply` o `helm upgrade` desde fuera del clúster. En **GitOps**, el repositorio Git de manifiestos es la única fuente de verdad y un operador dentro del clúster reconcilia continuamente la realidad contra ese repositorio.

> **Problema real:** Para que GitHub Actions despliegue a tu clúster EKS/GKE privado, abres el puerto de `kube-apiserver` al exterior y guardas un token `kubeconfig` con amplios permisos dentro de los secretos de CI. Meses después, alguien modifica a mano un parámetro con `kubectl edit` durante una incidencia y el clúster queda desincronizado respecto a Git sin que nadie lo note.

> **Modelo mental:**
> - **Modelo Push (CI tradicional):** El mensajero externo tiene la llave maestra del clúster y entra empujando cambios solo cuando corre un workflow.
> - **Modelo Pull GitOps (Argo CD / Flux):** Ningún CI externo tiene credenciales de escritura al clúster. En su lugar, **Argo CD vive dentro del clúster**, lee periódicamente tu repositorio Git (solo permiso de lectura), compara lo que hay en Git contra lo que corre en vivo y aplica las diferencias. Si alguien hace un `kubectl edit` manual en caliente, **`selfHeal: true`** lo detecta y lo revierte automáticamente a lo declarado en Git; si borras un YAML de Git, **`prune: true`** limpia el recurso huérfano del clúster.

#### Cómo funciona

```mermaid
flowchart LR
  Dev["CI construye imagen + actualiza tag en Git"] --> Repo["Repositorio GitOps (Kustomize / Helm)"]
  Argo["Argo CD dentro del clúster (Pull solo lectura)"] -->|"Observa diff OutOfSync"| Repo
  Argo -->|"Reconcilia prune + selfHeal"| Clus["Clúster Kubernetes (Synced + Healthy)"]
```

1. **Separar código de app y código de despliegue:** El pipeline de CI de la aplicación compila la imagen, corre tests/SBOM y abre un commit actualizando el tag de imagen en el repo GitOps (`overlays/prod/kustomization.yaml` o `values-prod.yaml`).
2. **`prune: true` y `selfHeal: true`:** Garantizan eliminación de recursos retirados de Git y reversión automática de cambios manuales (*drift*), logrando cero *ClickOps* en producción.
3. **Nativo para Helm y Kustomize:** Argo CD detecta automáticamente `Chart.yaml` o `kustomization.yaml` (y permite pasar `helm.valueFiles` directamente en la `Application`).

#### Glosario del tema
- **GitOps Pull-based:** Paradigma operativo donde un agente dentro del clúster (Argo CD o Flux) consulta de forma continua un repositorio Git y reconcilia automáticamente el estado vivo sin exponer credenciales de clúster hacia sistemas CI externos.
- **`prune` y `selfHeal`:** Opciones de `syncPolicy.automated` en Argo CD para borrar recursos eliminados de Git (`prune`) y revertir alteraciones manuales hechas fuera de Git (`selfHeal`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora en Kubernetes** · Carpeta `~/labs/kubernetes/m7` · Archivo/entorno `overlays/prod/kustomization.yaml` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/kubernetes/m7` · Ejecución: `mkdir -p ~/k8s-lab-m7/gitops && cd ~/k8s-lab-m7/gitops`.

Escribe una definición declarativa completa `Application` de **Argo CD** (una apuntando a Kustomize y otra a Helm) con sincronización automática `prune` + `selfHeal`, creando el Namespace destino automáticamente (`CreateNamespace=true`):

```bash
mkdir -p ~/k8s-lab-m7/gitops && cd ~/k8s-lab-m7/gitops
cat <<'EOF' > argocd-apps.yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: tienda-api-prod
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/mi-org/infra-gitops.git
    targetRevision: main
    path: apps/tienda-api/overlays/prod
  destination:
    server: https://kubernetes.default.svc
    namespace: tienda-prod
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
    syncOptions:
      - CreateNamespace=true
      - PruneLast=true
---
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: tienda-web-helm
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/mi-org/infra-gitops.git
    targetRevision: main
    path: charts/tienda-web
    helm:
      valueFiles:
        - values-prod.yaml
  destination:
    server: https://kubernetes.default.svc
    namespace: tienda-prod
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
    syncOptions:
      - CreateNamespace=true
EOF

grep -nE "kind:|prune:|selfHeal:|valueFiles:" argocd-apps.yaml
```

> **Salida esperada:** `grep` confirma los dos manifiestos `Application` con `prune: true`, `selfHeal: true` y soporte tanto para el overlay Kustomize (`overlays/prod`) como para el chart Helm (`valueFiles: [values-prod.yaml]`). Si tienes Argo CD instalado en tu clúster (`kubectl apply -n argocd -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml`), puedes aplicar estos objetos directamente.

> **Trampa común:** Guardar secretos de producción en claro dentro del repositorio GitOps por la comodidad de que Argo CD los sincronice solo: recuerda proteger siempre credenciales con External Secrets Operator o Sealed Secrets, dejando en Git únicamente las referencias `ExternalSecret`.

> **Si algo falla:**
> - **Argo CD marca `OutOfSync` perpetuo sobre un Deployment que usa HPA:** El campo `replicas` cambia por el HPA en vivo y Argo CD intenta devolverlo al valor del YAML si no añades `ignoreDifferences` sobre `/spec/replicas` o si no eliminas `spec.replicas` del manifiesto cuando hay HPA.

> **Dudas frecuentes:**
> - *¿Cómo despliego cientos de microservicios sin aplicar a mano cien `Application` distintas?* Con el patrón **App of Apps** o mejor aún con **`ApplicationSet`** de Argo CD, que descubre automáticamente carpetas en tu repositorio Git y genera una `Application` por cada microservicio o entorno.

#### Ejercicio verificable 3
Dentro de `syncPolicy.automated` de una `Application` de Argo CD, ¿qué dos propiedades booleanas debes activar para que borre recursos retirados de Git y revierta modificaciones manuales realizadas con `kubectl edit`?

**Respuesta esperada:** prune y selfHeal
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra la ruta completa de Kubernetes verificando los aprendizajes clave de producción:
1. Comprueba un Deployment con `resources.requests` explícitos enlazado a un `HorizontalPodAutoscaler` `autoscaling/v2` con `stabilizationWindowSeconds`.
2. Practica el diagnóstico sistemático leyendo `kubectl logs --previous`, `kubectl describe pod` (`Last State`) y `kubectl get events --sort-by=.lastTimestamp`.
3. Revisa tu `Application` GitOps en Argo CD verificando `prune: true`, `selfHeal: true` y soporte para Helm/Kustomize sin secretos en Git.

> **Hacia dónde vamos:** ¡Ruta completada de cero a experto! Con *Clúster autoescalado con HPA, guía de troubleshooting verificada y Application GitOps declarativa* cierras el proyecto integral **Tienda Aurora en Kubernetes** en `~/labs/kubernetes`, listo para demostrarlo con pruebas reproducibles y portafolio profesional.
