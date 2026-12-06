# Módulo 0: Qué es Kubernetes y tu primer Pod desde cero

> **De dónde venimos:** Empiezas desde cero absoluto: no necesitas haber programado antes ni conocer palabras técnicas. Trabajaremos todo el curso en una sola carpeta viva `~/labs/kubernetes/aurora-k8s` construyendo paso a paso **Plataforma Tienda Aurora K8s (aurora-k8s)**, empezando por algo muy pequeño y creciendo poco a poco hasta nivel profesional.

## Aprende construyendo

### Tema 1: Qué es Kubernetes explicado simple (el director de orquesta de tus contenedores) · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender el modelo declarativo: Describes qué quieres (YAML) en vez de dar pasos manuales imperativos
- distinguir control plane (cerebro) y worker nodes (músculo): El Control Plane decide dónde va cada contenedor y los Nodos lo ejecutan
- crear tu carpeta viva `~/labs/kubernetes/aurora-k8s`: Todos tus manifiestos vivirán aquí ordenados

> **Antes de empezar:** Si ya sabes que un contenedor corre tu app en una computadora, imagina que ahora necesitas 20 copias repartidas en 5 servidores y que si un servidor se apaga a las 3 AM otro tome su lugar automáticamente.

> **Problema real:** Levantar y vigilar contenedores manualmente por SSH en varios servidores falla en cuanto cae una máquina o llega un pico de tráfico.

> **En palabras sencillas:** Kubernetes es un **piloto automático declarativo**: tú le entregas una hoja YAML diciendo «quiero siempre 3 copias sanas de `aurora-api`», y el Control Plane vigila sin descanso para que la realidad coincida con tu deseo.

#### Cómo funciona

```mermaid
flowchart LR
  YAML["Tu archivo YAML (estado deseado)"] --> CP["Control Plane (API Server)"] --> Node["Nodos ejecutan Pods"]
```

1. **Entender el modelo declarativo:** Describes qué quieres (YAML) en vez de dar pasos manuales imperativos.
2. **Distinguir Control Plane (cerebro) y Worker Nodes (músculo):** El Control Plane decide dónde va cada contenedor y los Nodos lo ejecutan.
3. **Crear tu carpeta viva `~/labs/kubernetes/aurora-k8s`:** Todos tus manifiestos vivirán aquí ordenados.

#### Glosario del tema
- **Control Plane:** Conjunto de componentes maestros (`kube-apiserver`, `etcd`, `scheduler`, `controller-manager`) que gobiernan el clúster.
- **`kubectl`:** Herramienta de línea de comandos para hablar con la API de Kubernetes.


[Laboratorio visual interactivo: Simulador de Clúster Kubernetes, Service y Self-Healing](/visuals/temas/kubernetes/cluster-replicas-selfheal.html)


> **En 60 segundos:** **Qué resuelve:** orquestar contenedores en múltiples nodos con auto-recuperación, despliegues sin caídas y autoescalado declarativo. **Úsalo** cuando operas varios servicios en producción. **Evita** usarlo para un sitio estático o una sola app pequeña donde Docker Compose o Cloud Run bastan.

> **Sí vs No:**
> - Sí — Define siempre `requests` y `limits` de CPU/RAM, `readinessProbe` + `livenessProbe` y diagnostica con `kubectl describe pod` + `kubectl logs --previous`.
> - No — Desplegar Pods sueltos sin `Deployment`, usar `:latest` o correr sin `readinessProbe` (envía tráfico a Pods que aún están arrancando).

> **Predice antes de ejecutar:** Si un Pod entra en `CrashLoopBackOff`, ¿cuál es el comando exacto para ver los logs del intento que acaba de morir antes del reinicio?
>
> Respuesta: `kubectl logs <pod> --previous` (junto con `kubectl describe pod <pod>` para ver si fue `OOMKilled` por falta de memoria).

> **Consejo de comunidad y producción:** **TechWorld with Nana** y la comunidad CNCF subrayan que Kubernetes deja de intimidar en el instante en que entiendes el **bucle de reconciliación** (*estado deseado en YAML vs estado actual del clúster*). Referente en YouTube: [TechWorld with Nana](https://www.youtube.com/@TechWorldwithNana).

#### Instalación del ambiente desde cero (Windows, macOS y Linux)

No damos por instalada ninguna herramienta en tu equipo. Instala **Docker, kubectl, kind (clúster local en 1 minuto) y Helm** según tu sistema operativo:

| Sistema Operativo | Comando oficial de instalación |
|---|---|
| **Windows 11/10** (PowerShell) | `winget install -e --id Docker.DockerDesktop Kubernetes.kubectl Kubernetes.kind Helm.Helm` |
| **macOS** (Terminal + Homebrew) | `brew install kubectl kind helm && brew install --cask docker` |
| **Linux** (Ubuntu / Debian) | `sudo apt update && sudo apt install -y docker.io curl && sudo snap install kubectl --classic && sudo snap install helm --classic` |

**Verificación rápida en tu terminal:**
```bash
kubectl version --client && kind --version && helm version
```

> **Si la terminal dice "comando no encontrado" (`PATH`):** cierra y abre una terminal nueva tras instalar; en Windows verifica *Variables de entorno → Path*, y en macOS Apple Silicon comprueba que `/opt/homebrew/bin` esté cargado en `~/.zshrc`.


#### Control Plane a fondo y las 7 estrategias de despliegue en Kubernetes
- **Componentes internos críticos:** el **Controller Manager** reconcilia continuamente el estado deseado vs actual; el **Cloud Controller Manager** integra balanceadores y nodos del proveedor; los **Admission Controllers** validan o mutan manifiestos antes de persistirlos en `etcd`; **CoreDNS** resuelve nombres de `Service` internos; y los **CSI Drivers** conectan volúmenes persistentes estándar.
- **Las 7 estrategias de despliegue que debes distinguir:** 1) *Recreate* (corte breve), 2) *Rolling Update* (por defecto en Deployment), 3) *Blue/Green* (cambio instantáneo de tráfico + rollback inmediato), 4) *Canary* (porcentaje progresivo de usuarios), 5) *A/B Testing* (enrutamiento por cabecera/segmento), 6) *Shadow/Dark Launch* (tráfico espejo sin afectar al usuario) y 7) *Feature Flags* (desacoplar despliegue de activación).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora K8s (aurora-k8s)** · Carpeta única `~/labs/kubernetes/aurora-k8s` · Archivo que creas o editas ahora: `manifests/00-namespace.yaml` · Qué tienes listo antes de este paso: carpeta nueva `~/labs/kubernetes/aurora-k8s` (todavía vacía: la creas ahora mismo en el Paso 1) · Comando para probarlo: `test -f manifests/00-namespace.yaml && echo "Namespace aurora listo"`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p ~/labs/kubernetes/aurora-k8s/manifests && cd ~/labs/kubernetes/aurora-k8s
```

**Paso 2 — Escribe `manifests/00-namespace.yaml`** dentro de `~/labs/kubernetes/aurora-k8s`:

```yaml
apiVersion: v1
kind: Namespace
metadata:
  name: aurora
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
test -f manifests/00-namespace.yaml && echo "Namespace aurora listo"
```

Un `Namespace` crea una sala aislada llamada `aurora` para no mezclar tus recursos con `default` ni con el sistema.

> **Salida esperada:**
> ```text
> Namespace aurora listo
> ```

> **Trampa común:** Desplegar todo mezclado dentro del namespace `default` en clústeres compartidos.

> **Si algo falla:**
> - **Clúster local gratis para practicar:** Instala `kind` o `minikube` y aplica cada archivo con `kubectl apply -f manifests/`.

> **Dudas frecuentes:**
> - *¿Kubernetes reemplaza a Docker?* Kubernetes usa las mismas imágenes OCI que construyes con Docker, ejecutándolas normalmente con `containerd`.

#### Ejercicio verificable 1
¿Qué significa que Kubernetes trabaja bajo un modelo «declarativo»?

**Respuesta esperada:** Que declaras el estado deseado en YAML y los controladores de Kubernetes reconcilian continuamente el clúster para mantenerlo

</details>

### Tema 2: Tu primer Pod: la unidad mínima de ejecución en Kubernetes · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir los 4 campos raíz obligatorios de todo yaml k8s: `apiVersion`, `kind`, `metadata` y `spec`
- asignar etiquetas (`labels: app: aurora-api`): Las etiquetas son el pegamento que usan Services y Deployments para encontrar Pods
- nunca usar pods sueltos en producción: Si un Pod suelto muere, nadie lo recrea; en el Módulo 1 lo envolvemos en un `Deployment`

> **Antes de empezar:** En Kubernetes nunca desplegamos un contenedor suelto directamente: siempre vive envuelto dentro de un **Pod**.

> **Problema real:** Principiantes confunden Pod con contenedor y meten 5 servicios distintos (API + BD + Nginx) dentro de un mismo Pod.

> **En palabras sencillas:** Un **Pod** es una vaina de guisantes: normalmente lleva **1 solo contenedor** (`aurora-api`), con su propia IP interna; solo lleva un segundo contenedor (*sidecar*) cuando deben compartir red o disco íntimamente (como un colector de logs).

#### Cómo funciona

```mermaid
flowchart LR
  Pod["Pod aurora-pod (IP interna)"] --> C["Contenedor nginx:1.27-alpine (:80)"]
```

1. **Escribir los 4 campos raíz obligatorios de todo YAML K8s:** `apiVersion`, `kind`, `metadata` y `spec`.
2. **Asignar etiquetas (`labels: app: aurora-api`):** Las etiquetas son el pegamento que usan Services y Deployments para encontrar Pods.
3. **Nunca usar Pods sueltos en producción:** Si un Pod suelto muere, nadie lo recrea; en el Módulo 1 lo envolvemos en un `Deployment`.

#### Glosario del tema
- **Pod:** Unidad mínima desplegable en Kubernetes que envuelve uno o más contenedores compartiendo red y almacenamiento.
- **Labels:** Pares clave-valor (`app: aurora-api`) usados por selectores para agrupar recursos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora K8s (aurora-k8s)** · Carpeta única `~/labs/kubernetes/aurora-k8s` · Archivo que creas o editas ahora: `manifests/01-pod.yaml` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kubernetes/aurora-k8s`: `manifests/00-namespace.yaml` · Comando para probarlo: `test -f manifests/01-pod.yaml && echo "Manifiesto Pod listo"`.

Asegúrate de estar dentro de `~/labs/kubernetes/aurora-k8s` y crea o actualiza `manifests/01-pod.yaml`:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: aurora-demo
  namespace: aurora
  labels:
    app: aurora-demo
spec:
  containers:
    - name: web
      image: nginx:1.27-alpine
      ports:
        - containerPort: 80
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
test -f manifests/01-pod.yaml && echo "Manifiesto Pod listo"
```

Fíjate en la estructura limpia: `apiVersion`, `kind: Pod`, `metadata` (nombre, namespace, labels) y `spec.containers`.

> **Salida esperada:**
> ```text
> Manifiesto Pod listo
> ```

> **Trampa común:** Crear Pods sueltos en producción en vez de usar `Deployment`: si el nodo falla, el Pod desaparece para siempre.

> **Si algo falla:**
> - **Inspeccionar un Pod fallido en clúster real:** `kubectl -n aurora describe pod aurora-demo` y `kubectl -n aurora logs aurora-demo`.

> **Dudas frecuentes:**
> - *¿La IP de un Pod es permanente?* No: es efímera y cambia cada vez que el Pod se recrea; por eso existen los `Service`.

#### Ejercicio verificable 2
¿Cuáles son los 4 campos raíz obligatorios en prácticamente todo manifiesto YAML de Kubernetes?

**Respuesta esperada:** apiVersion, kind, metadata y spec

</details>

### Tema 3: Ciclo de vida de un Pod y diagnóstico con describe y logs · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- revisar `events` al final de `kubectl describe pod`: Explica por qué no se pudo programar o descargar la imagen
- leer logs del intento anterior con `kubectl logs --previous`: Crucial cuando el contenedor muere al segundo de arrancar
- entrar a depurar solo en emergencias con `kubectl exec -it`: Nunca edites código a mano dentro de un Pod

> **Antes de empezar:** Cuando un Pod no arranca (`Pending`, `ImagePullBackOff`, `CrashLoopBackOff`), saber leer su estado te da la respuesta en 10 segundos.

> **Problema real:** Alguien ve `CrashLoopBackOff` y borra el Pod 10 veces esperando que se arregle solo.

> **En palabras sencillas:** `Pending` = falta CPU/RAM para colocarlo; `ImagePullBackOff` = nombre de imagen o credenciales erróneas; `CrashLoopBackOff` = tu app arranca y se cierra con error (mira `logs --previous`).

#### Cómo funciona

```mermaid
flowchart LR
  Pend["Pending (sin nodo)"] --> Pull["ImagePullBackOff (imagen)"] --> Run["Running"] --> Crash["CrashLoopBackOff (app falla)"]
```

1. **Revisar `Events` al final de `kubectl describe pod`:** Explica por qué no se pudo programar o descargar la imagen.
2. **Leer logs del intento anterior con `kubectl logs --previous`:** Crucial cuando el contenedor muere al segundo de arrancar.
3. **Entrar a depurar solo en emergencias con `kubectl exec -it`:** Nunca edites código a mano dentro de un Pod.

#### Glosario del tema
- **`CrashLoopBackOff`:** Estado en el que un contenedor falla repetidamente y Kubernetes espera intervalos crecientes antes de reiniciarlo.
- **`kubectl describe`:** Muestra estado detallado y eventos recientes de un objeto Kubernetes.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora K8s (aurora-k8s)** · Carpeta única `~/labs/kubernetes/aurora-k8s` · Archivo que creas o editas ahora: `docs/diagnostico-pods.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kubernetes/aurora-k8s`: `manifests/01-pod.yaml` · Comando para probarlo: `test -f docs/diagnostico-pods.md && echo "Guia diagnostico K8s lista"`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p docs
```

**Paso 2 — Escribe `docs/diagnostico-pods.md`** dentro de `~/labs/kubernetes/aurora-k8s`:

```markdown
# Triaje rápido de Pods
- `Pending`: revisar `describe pod` (CPU/RAM insuficiente o PVC sin vincular).
- `ImagePullBackOff`: revisar tag de imagen y `imagePullSecrets`.
- `CrashLoopBackOff`: revisar `kubectl -n aurora logs <pod> --previous`.
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
test -f docs/diagnostico-pods.md && echo "Guia diagnostico K8s lista"
```

Estos 3 estados representan el 90 % de los problemas al desplegar en Kubernetes.

> **Salida esperada:**
> ```text
> Guia diagnostico K8s lista
> ```

> **Trampa común:** Mirar solo `kubectl get pods` sin correr `kubectl describe pod` ni `kubectl logs --previous`.

> **Si algo falla:**
> - **Contenedor muere con `OOMKilled`:** Sube `resources.limits.memory` en tu manifiesto.

> **Dudas frecuentes:**
> - *¿Cómo cambio de namespace por defecto en `kubectl`?* `kubectl config set-context --current --namespace=aurora`.

#### Ejercicio verificable 3
Si un Pod entra en `CrashLoopBackOff`, ¿qué comando te muestra la salida de error del intento que acaba de morir?

**Respuesta esperada:** kubectl logs <pod> --previous

</details>

> **Hacia dónde vamos:** Ya tienes listo *Carpeta ~/labs/kubernetes/aurora-k8s con tu primer manifiesto Pod validado* dentro de `~/labs/kubernetes/aurora-k8s`. En el [Módulo 1: Deployments y Rollouts](/curso/kubernetes/1) continuaremos sobre estos mismos archivos para avanzar a **ReplicaSets, Deployments y actualizaciones sin tiempo de inactividad**.
