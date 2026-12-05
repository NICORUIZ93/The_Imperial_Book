# Módulo 0: Anatomía del clúster y tu primer Pod desde cero

> **Tu punto de partida real:** Empiezas desde cero absoluto sin asumir experiencia previa orquestando clústeres. Si sabes arrancar un contenedor individual, aquí entiendes por qué un único servidor se queda corto cuando cae o recibe tráfico, cómo funciona la arquitectura interna de **Kubernetes**, levantas un clúster local completo en tu máquina y despliegas e inspeccionas tu primer **Pod**.

> **De dónde venimos:** Empiezas desde cero absoluto en el proyecto **Tienda Aurora en Kubernetes**. Crea tu espacio de trabajo con `mkdir -p ~/labs/kubernetes/m0 && cd ~/labs/kubernetes/m0` (herramientas base: Kubernetes, kubectl, kind); cada tema siguiente evoluciona paso a paso sobre este mismo laboratorio.

## Aprende construyendo

### Tema 1: Plano de control, nodos Worker y bucle de reconciliación · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- identificar los componentes del **Plano de Control (*Control Plane*)** (`kube-apiserver`, `etcd`, `kube-scheduler`, `kube-controller-manager`) y los de cada **Nodo Worker** (`kubelet`, `kube-proxy`, runtime OCI);
- explicar el **bucle de reconciliación declarativo** (estado deseado frente a estado actual);
- describir qué ocurre internamente desde que envías un archivo YAML hasta que arranca un contenedor en un nodo.

> **Antes de seguir:** En Kubernetes nunca ordenas directamente *"arranca un contenedor en el servidor 3"*; en su lugar guardas tu **deseo** en la API del clúster y un conjunto de controladores trabaja continuamente para hacerlo realidad.

> **Problema real:** Mantienes cinco servidores Docker a mano. A las tres de la madrugada uno se queda sin RAM, otro pierde conectividad y dos contenedores de pagos caen: nadie los reinicia ni los mueve a las máquinas sanas hasta que los clientes llaman furiosos por la mañana.

> **Modelo mental:** Imagina un **termostato inteligente** combinado con una torre de control de aeropuerto:
> - El **Plano de Control** es la torre: **`kube-apiserver`** es la única ventanilla de entrada; **`etcd`** es la memoria oficial donde se anota lo que debe existir; **`kube-scheduler`** elige en qué pista (nodo) aterriza cada vuelo nuevo; y **`kube-controller-manager`** vigila constantemente como el termostato: *"pediste 3 réplicas y solo veo 2 vivas -> creo 1 más"*.
> - Cada **Nodo Worker** es la pista física: **`kubelet`** es el capataz del nodo que habla con el runtime de contenedores (`containerd`) para arrancar exactamente lo asignado, y **`kube-proxy`** mantiene las reglas de red para que el tráfico llegue al sitio correcto.

#### Cómo funciona

```mermaid
flowchart LR
  User["kubectl apply -f pod.yaml"] -->|"HTTPS JSON"| API["kube-apiserver"]
  API <-->|"Lee/escribe estado"| ETCD["etcd (única verdad)"]
  API -->|"Asigna nodo libre"| Sched["kube-scheduler"]
  API -->|"Vigila estado deseado"| Ctrl["kube-controller-manager"]
  API -->|"Ordena arrancar Pod"| Kubelet["Nodo Worker: kubelet + containerd"]
```

1. **Única puerta (`kube-apiserver`):** Todo pasa por la API REST de Kubernetes (`kubectl`, controladores internos, dashboards). Ningún componente escribe directo en `etcd`.
2. **Asignación inteligente (`kube-scheduler`):** Cuando aparece un Pod sin nodo asignado, evalúa qué Worker tiene CPU/RAM libre y reglas compatibles y anota el ganador.
3. **Ejecución local (`kubelet`):** El `kubelet` del nodo elegido observa la asignación, pide a `containerd` levantar los contenedores del Pod e informa continuamente del estado real de vuelta a la API.

#### Glosario del tema
- **Control Plane (Plano de control):** Conjunto de procesos maestros (`apiserver`, `etcd`, `scheduler`, `controller-manager`) que toman decisiones globales y mantienen el estado deseado del clúster.
- **Bucle de reconciliación:** Ciclo continuo de observar el estado actual, compararlo con el estado deseado guardado en `etcd` y ejecutar acciones correctivas hasta que coincidan.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora en Kubernetes** · Carpeta `~/labs/kubernetes/m0` · Archivo/entorno terminal en `~/labs/kubernetes/m0` · Estado previo: arrancas limpio en `~/labs/kubernetes/m0` tras completar la preparación inicial del capítulo · Ejecución: `kubectl version --client`.

Verifica que tienes `kubectl` instalado en tu máquina y revisa su ayuda y versión cliente sin necesitar todavía un clúster encendido:

```bash
kubectl version --client
kubectl api-resources | head -n 15 || echo "Instala kind o minikube en el Tema 2 para listar recursos del clúster"
```

> **Salida esperada:** `kubectl version --client` imprime la versión instalada (por ejemplo `Client Version: v1.31.x`).

> **Trampa común:** Creer que `etcd` corre dentro de cada nodo Worker o que `kubectl` habla directamente con Docker en las máquinas: si `kube-apiserver` cae temporalmente, los Pods que ya corrían siguen vivos en los nodos Worker, pero no puedes consultar ni aplicar cambios nuevos hasta que la API vuelva.

> **Si algo falla:**
> - **`kubectl: command not found`:** Instala `kubectl` desde el gestor de paquetes de tu sistema (`brew install kubectl` en macOS o binario oficial de Kubernetes en Linux).

> **Dudas frecuentes:**
> - *¿Kubernetes usa Docker por debajo hoy en día?* Desde Kubernetes 1.24 usa directamente el runtime estándar CRI como **`containerd`** o **`CRI-O`**, aunque las imágenes OCI construidas con Docker siguen siendo 100 % compatibles sin cambiar nada.

#### Ejercicio verificable 1
¿Qué componente del Plano de Control de Kubernetes es la única pieza autorizada para leer y escribir el estado del clúster dentro de `etcd`?

**Respuesta esperada:** kube-apiserver
</details>

### Tema 2: Tu primer clúster local y exploración básica con `kubectl` · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- levantar un clúster Kubernetes completo en tu portátil usando **`kind`** (*Kubernetes in Docker*) o **`minikube`**;
- gestionar contextos en `~/.kube/config` para evitar ejecutar comandos en el clúster equivocado;
- inspeccionar nodos y pods del sistema en `kube-system` con `kubectl get`, `describe` y `cluster-info`.

> **Antes de seguir:** No necesitas tres servidores en la nube para aprender Kubernetes real; con `kind` o `minikube`, cada nodo del clúster corre dentro de un contenedor Docker local hablando exactamente la misma API que EKS, GKE o AKS.

> **Problema real:** Un desarrollador tiene configurado en su portátil el acceso al clúster de prácticas local y también al clúster de producción de la empresa. Al olvidar comprobar en qué contexto está apuntando `kubectl`, ejecuta un borrado pensando que estaba en local.

> **Modelo mental:** Tu archivo **`kubeconfig`** (`~/.kube/config`) funciona como una agenda de contactos telefónicos con varios **contextos** (`context = clúster + usuario + namespace por defecto`). Antes de tocar nada importante, siempre miras en qué contexto estás (`kubectl config current-context`), igual que miras el remitente antes de enviar un correo delicado.

#### Cómo funciona

```mermaid
flowchart LR
  Kind["kind create cluster --name academia"] -->|"Crea nodo(s) en Docker"| Kube["Clúster local real"]
  Kind -->|"Registra contexto"| Config["~/.kube/config (kind-academia)"]
  Config -->|"kubectl config current-context"| Kubectl["kubectl get nodes / pods -A"]
```

1. **Creación rápida:** `kind create cluster --name academia` arranca un nodo con Plano de Control y Worker integrados en ~30 segundos.
2. **Contexto activo:** `kubectl config current-context` muestra `kind-academia`; si tuvieras varios clústeres, cambias con `kubectl config use-context <nombre>`.
3. **Verificación del sistema (`-A`):** Con `kubectl get pods -n kube-system` ves en persona corriendo como Pods reales al propio `kube-apiserver`, `etcd`, `kube-scheduler`, `kube-controller-manager` y `coredns`.

#### Glosario del tema
- **`kubeconfig`:** Archivo YAML de configuración (habitualmente en `~/.kube/config`) que almacena direcciones de clústeres, credenciales y el contexto activo de `kubectl`.
- **`kind` (Kubernetes in Docker):** Herramienta oficial para levantar clústeres Kubernetes locales completos ejecutando los nodos como contenedores Docker.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora en Kubernetes** · Carpeta `~/labs/kubernetes/m0` · Archivo/entorno terminal en `~/labs/kubernetes/m0` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/kubernetes/m0` · Ejecución: `kind create cluster --name academia-k8s`.

Levanta un clúster local con `kind` (o `minikube start` si ya lo tienes), comprueba el contexto activo e inspecciona los Pods internos del Plano de Control en `kube-system`:

```bash
kind create cluster --name academia-k8s
kubectl config current-context
kubectl get nodes -o wide
kubectl get pods -n kube-system
```

> **Salida esperada:** `current-context` devuelve `kind-academia-k8s`; `kubectl get nodes` muestra el nodo `academia-k8s-control-plane` en estado `Ready`; `kubectl get pods -n kube-system` lista `coredns`, `etcd`, `kube-apiserver`, `kube-controller-manager`, `kube-proxy` y `kube-scheduler` en estado `Running`.

> **Trampa común:** Olvidar el parámetro `-n kube-system` o `-A` (`--all-namespaces`) al ejecutar `kubectl get pods` recién creado el clúster y asustarse al ver `No resources found in default namespace.`

> **Si algo falla:**
> - **Error `Cannot connect to the Docker daemon` al crear con `kind`:** Asegúrate de tener Docker Desktop o Colima encendido antes de ejecutar `kind create cluster`.
> - **`kind: command not found`:** Instala `kind` (`brew install kind` o binario oficial) o usa `minikube start -p academia-k8s` como alternativa equivalente.

> **Dudas frecuentes:**
> - *¿Cuánto consume este clúster local si dejo de usarlo?* Si ya no lo necesitas, bórralo en dos segundos con `kind delete cluster --name academia-k8s` para liberar RAM y CPU por completo.

#### Ejercicio verificable 2
¿Qué comando de `kubectl` te muestra inmediatamente a qué clúster y usuario está apuntando tu terminal en este momento antes de aplicar cambios?

**Respuesta esperada:** kubectl config current-context
</details>

### Tema 3: Anatomía de un Pod declarativo en YAML, `logs` y `exec` · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- escribir un manifiesto **Pod** declarativo desde cero identificando sus cuatro campos raíz obligatorios (`apiVersion`, `kind`, `metadata`, `spec`);
- explicar por qué un Pod puede agrupar más de un contenedor compartiendo red (`localhost`) y almacenamiento;
- depurar un Pod vivo con `kubectl describe pod`, `kubectl logs` y `kubectl exec -it`.

> **Antes de seguir:** En Kubernetes la unidad mínima programable no es un contenedor suelto sino un **Pod**: una cápsula lógica que envuelve uno (lo más habitual) o varios contenedores fuertemente acoplados.

> **Problema real:** Escribes un archivo YAML para lanzar Nginx, olvidas un nivel de indentación bajo `spec.containers` o pones una imagen con un error tipográfico (`ngnix:alpine`). El Pod queda bloqueado en `ImagePullBackOff` o `Pending` y no sabes dónde mirar por qué no arranca.

> **Modelo mental:** Un **Pod** es como una **vaina de guisantes** (un apartamento privado): dentro suele vivir un único contenedor principal (tu API o servidor web), pero si hace falta puede convivir un segundo contenedor ayudante (**sidecar**) en la misma red (`127.0.0.1`) y compartiendo la misma carpeta temporal (`emptyDir`). Todos los manifiestos de Kubernetes siguen exactamente el mismo esqueleto de cuatro llaves:
> 1. `apiVersion` (versión de esquema, ej. `v1`)
> 2. `kind` (tipo de objeto, ej. `Pod`)
> 3. `metadata` (`name`, `labels`, `namespace`)
> 4. `spec` (qué deseas que corra dentro).

#### Cómo funciona

```mermaid
flowchart LR
  YAML["pod.yaml (apiVersion, kind, metadata, spec)"] -->|"kubectl apply -f"| Pod["Pod mi-nginx (IP única en clúster)"]
  Pod --> C1["Contenedor app (puerto 80)"]
  Pod -->|"Describe si falla arranque"| Desc["kubectl describe pod"]
  Pod -->|"Salida stdout / shell dentro"| Debug["kubectl logs / kubectl exec -it"]
```

1. **Creación declarativa (`apply`):** Usa `kubectl apply -f pod.yaml` en lugar de `kubectl run` en producción para que todo quede versionado en Git.
2. **Inspección de eventos (`describe`):** Si un Pod no pasa a `Running`, `kubectl describe pod <nombre>` muestra al final la sección `Events:` con la razón exacta (imagen inexistente, falta de CPU, error de montaje).
3. **Observación en vivo (`logs` y `exec`):** `kubectl logs` lee la salida estándar del contenedor, y `kubectl exec -it <pod> -- sh` abre una shell interactiva adentro.

#### Glosario del tema
- **Pod:** Unidad mínima desplegable en Kubernetes que encapsula uno o más contenedores con IP, espacio de red y almacenamiento compartidos.
- **Manifiesto YAML (`apiVersion`, `kind`, `metadata`, `spec`):** Declaración estándar de cualquier objeto en la API de Kubernetes.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora en Kubernetes** · Carpeta `~/labs/kubernetes/m0` · Archivo/entorno `pod-nginx.yaml` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/kubernetes/m0` · Ejecución: `mkdir -p ~/k8s-lab-m0 && cd ~/k8s-lab-m0`.

Escribe el manifiesto `pod-nginx.yaml`, aplícalo al clúster, verifica eventos, logs, ejecuta un comando dentro y limpia el recurso:

```bash
mkdir -p ~/k8s-lab-m0 && cd ~/k8s-lab-m0
cat <<'EOF' > pod-nginx.yaml
apiVersion: v1
kind: Pod
metadata:
  name: mi-primer-pod
  labels:
    app: demo-web
spec:
  containers:
    - name: nginx
      image: nginx:alpine
      ports:
        - containerPort: 80
EOF

kubectl apply -f pod-nginx.yaml
kubectl wait --for=condition=Ready pod/mi-primer-pod --timeout=60s
kubectl get pod mi-primer-pod -o wide
kubectl describe pod mi-primer-pod | tail -n 12
kubectl exec mi-primer-pod -- nginx -v
kubectl logs mi-primer-pod
kubectl delete -f pod-nginx.yaml
```

> **Salida esperada:** `kubectl wait` confirma `pod/mi-primer-pod condition met`; `get pod -o wide` muestra su IP interna asignada y el nodo donde aterrizó; `exec` imprime la versión de Nginx y `delete` limpia el Pod.

> **Trampa común:** Usar tabuladores en lugar de espacios en archivos YAML o escribir `containers:` como un mapa en lugar de una lista (`- name: ...`): YAML rechaza tabuladores y `kube-apiserver` devolverá `error validating data`.

> **Si algo falla:**
> - **El Pod queda en `ErrImagePull` o `ImagePullBackOff`:** Comprueba conexión a internet o posibles errores de escritura en el nombre/etiqueta de la imagen dentro de `kubectl describe pod mi-primer-pod`.
> - **`kubectl exec` falla diciendo `container not found`:** Si tu Pod tiene varios contenedores, debes añadir `-c <nombre-contenedor>` antes de `--`.

> **Dudas frecuentes:**
> - *¿Puedo generar un esqueleto YAML rápido sin memorizar todos los campos?* Sí: `kubectl run demo --image=nginx:alpine --dry-run=client -o yaml > pod.yaml` imprime el YAML limpio en tu disco sin crear nada en el clúster.

#### Ejercicio verificable 3
¿Cuáles son los cuatro campos de primer nivel obligatorios en todo manifiesto YAML estándar de Kubernetes?

**Respuesta esperada:** apiVersion, kind, metadata y spec
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Valida tu arranque práctico en Kubernetes:
1. Confirma con `kubectl get nodes` que tu clúster local (`kind-academia-k8s` o `minikube`) está en estado `Ready`.
2. Aplica un manifiesto Pod declarativo, espera `Ready`, inspecciona con `describe`, `logs` y `exec`, y verifica su limpieza con `kubectl delete -f`.
3. Conserva este clúster local encendido si vas a continuar enseguida con el Módulo 1.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Clúster local operativo y primer Pod YAML inspeccionado en vivo con logs y exec* en `~/labs/kubernetes/m0`. En el [Módulo 1: Deployments y rollouts](/curso/kubernetes/1) tomarás exactamente esta base para construir **ReplicaSets, Deployments y actualizaciones sin caída**.
