# Módulo 0: Qué es Kubernetes y tu primer Pod desde cero

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** Haber completado la capa previa de fundamentos correspondiente en `learning-paths`.
> - **Resultado verificable:** Construir y verificar soluciones prácticas en **kubernetes** con pruebas reproducibles.
> - **Qué NO cubre (Fuente Única de Verdad):** No re-enseña Git (`git`), Linux (`linux`), SQL (`sql`), Seguridad JWT/OAuth2 (`seguridad`), Mensajería Kafka/RabbitMQ (`mensajeria`) ni Observabilidad (`observabilidad`): consulta los cursos dueños.

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Qué es Kubernetes y tu primer Pod desde cero**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Qué es Kubernetes explicado simple (el director de orquesta de tus contenedores)**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Qué es Kubernetes y tu primer Pod desde cero**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Kubernetes funciona bajo un **bucle de reconciliación declarativo**: tú defines el estado deseado en manifiestos YAML (réplicas, sondas de salud, recursos) y los controladores observan continuamente el estado real del clúster para converger hacia él. Los Pods son efímeros por diseño; la estabilidad reside en Services, Deployments y probes bien configuradas. En este módulo aplicas exactamente ese principio al trabajar con **Qué es Kubernetes y tu primer Pod desde cero**.

**Ficha conceptual (las 5 preguntas clave para Qué es Kubernetes y tu primer Pod desde cero):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Qué es Kubernetes y tu primer Pod desde cero** dentro de `kubernetes`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Qué es Kubernetes y tu primer Pod desde cero** en proyectos de kubernetes. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `kubernetes`. |
| **Por qué se aplica aquí** | Porque dominar **Qué es Kubernetes y tu primer Pod desde cero** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Qué es Kubernetes y tu primer Pod desde cero**. |


### Tema 1: Qué es Kubernetes explicado simple (el director de orquesta de tus contenedores) · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender el modelo declarativo: Describes qué quieres (YAML) en vez de dar pasos manuales imperativos
- distinguir control plane (cerebro) y worker nodes (músculo): El Control Plane decide dónde va cada contenedor y los Nodos lo ejecutan
- crear tu carpeta viva `~/labs/kubernetes/aurora-k8s`: Todos tus manifiestos vivirán aquí ordenados

**Problema real:** Levantar y vigilar contenedores manualmente por SSH en varios servidores falla en cuanto cae una máquina o llega un pico de tráfico.

#### Cómo funciona

```mermaid
flowchart LR
  YAML["Tu archivo YAML (estado deseado)"] --> CP["Control Plane (API Server)"] --> Node["Nodos ejecutan Pods"]
```

1. **Entender el modelo declarativo:** Describes qué quieres (YAML) en vez de dar pasos manuales imperativos.
2. **Distinguir Control Plane (cerebro) y Worker Nodes (músculo):** El Control Plane decide dónde va cada contenedor y los Nodos lo ejecutan.
3. **Crear tu carpeta viva `~/labs/kubernetes/aurora-k8s`:** Todos tus manifiestos vivirán aquí ordenados.

#### Conceptos clave
- **Control Plane:** Conjunto de componentes maestros (`kube-apiserver`, `etcd`, `scheduler`, `controller-manager`) que gobiernan el clúster.
- **`kubectl`:** Herramienta de línea de comandos para hablar con la API de Kubernetes.

#### Instalación del ambiente desde cero (Windows, macOS y Linux)

No damos por instalada ninguna herramienta en tu equipo. Instala **Docker, kubectl, Minikube (clúster local oficial según [minikube.sigs.k8s.io/docs](https://minikube.sigs.k8s.io/docs/)), kind y Helm** según tu sistema operativo:

| Sistema Operativo | Comando oficial de instalación |
|---|---|
| **Windows 11/10** (PowerShell) | `winget install -e --id Docker.DockerDesktop Kubernetes.kubectl Kubernetes.minikube Kubernetes.kind Helm.Helm` |
| **macOS** (Terminal + Homebrew) | `brew install kubectl minikube kind helm && brew install --cask docker` |
| **Linux (x86_64 / ARM64)** | `sudo apt update && sudo apt install -y docker.io curl && curl -LO https://storage.googleapis.com/minikube/releases/latest/minikube-linux-$(dpkg --print-architecture) && sudo install minikube-linux-$(dpkg --print-architecture) /usr/local/bin/minikube` |

**Arranque y flujo oficial de Minikube (`--driver=docker`):**
```bash
# 1. Iniciar clúster local con Docker driver y verificar nodos
minikube start --driver=docker
minikube status
kubectl get nodes

# 2. Habilitar addons oficiales (Ingress NGINX, métricas para HPA y Dashboard)
minikube addons enable ingress
minikube addons enable metrics-server
minikube addons list

# 3. Cargar una imagen local sin subirla a Docker Hub y exponer el Service
minikube image load imperial-web:local
kubectl apply -f infra/k8s/
minikube service imperial-web -n imperial-book --url
# (O en otra terminal `minikube tunnel` para exponer LoadBalancer / Ingress en localhost)
```

**Verificación rápida en tu terminal:**
```bash
kubectl version --client && minikube version && helm version
```

**Si la terminal dice "comando no encontrado" (`PATH`):** cierra y abre una terminal nueva tras instalar; en Windows verifica *Variables de entorno → Path*, y en macOS Apple Silicon comprueba que `/opt/homebrew/bin` esté cargado en `~/.zshrc`.

#### Control Plane a fondo y las 7 estrategias de despliegue en Kubernetes
- **Componentes internos críticos:** el **Controller Manager** reconcilia continuamente el estado deseado vs actual; el **Cloud Controller Manager** integra balanceadores y nodos del proveedor; los **Admission Controllers** validan o mutan manifiestos antes de persistirlos en `etcd`; **CoreDNS** resuelve nombres de `Service` internos; y los **CSI Drivers** conectan volúmenes persistentes estándar.
- **Las 7 estrategias de despliegue que debes distinguir:** 1) *Recreate* (corte breve), 2) *Rolling Update* (por defecto en Deployment), 3) *Blue/Green* (cambio instantáneo de tráfico + rollback inmediato), 4) *Canary* (porcentaje progresivo de usuarios), 5) *A/B Testing* (enrutamiento por cabecera/segmento), 6) *Shadow/Dark Launch* (tráfico espejo sin afectar al usuario) y 7) *Feature Flags* (desacoplar despliegue de activación).

[Laboratorio visual interactivo: Simulador de Clúster Kubernetes, Service y Self-Healing](/visuals/temas/kubernetes/cluster-replicas-selfheal.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Namespace aurora listo
```

> **Trampa común:** Desplegar todo mezclado dentro del namespace `default` en clústeres compartidos.

**Si algo falla:**
- **Clúster local gratis para practicar:** Instala `kind` o `minikube` y aplica cada archivo con `kubectl apply -f manifests/`.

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

**Problema real:** Principiantes confunden Pod con contenedor y meten 5 servicios distintos (API + BD + Nginx) dentro de un mismo Pod.

#### Cómo funciona

```mermaid
flowchart LR
  Pod["Pod aurora-pod (IP interna)"] --> C["Contenedor nginx:1.27-alpine (:80)"]
```

1. **Escribir los 4 campos raíz obligatorios de todo YAML K8s:** `apiVersion`, `kind`, `metadata` y `spec`.
2. **Asignar etiquetas (`labels: app: aurora-api`):** Las etiquetas son el pegamento que usan Services y Deployments para encontrar Pods.
3. **Nunca usar Pods sueltos en producción:** Si un Pod suelto muere, nadie lo recrea; en el Módulo 1 lo envolvemos en un `Deployment`.

#### Conceptos clave
- **Pod:** Unidad mínima desplegable en Kubernetes que envuelve uno o más contenedores compartiendo red y almacenamiento.
- **Labels:** Pares clave-valor (`app: aurora-api`) usados por selectores para agrupar recursos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Manifiesto Pod listo
```

> **Trampa común:** Crear Pods sueltos en producción en vez de usar `Deployment`: si el nodo falla, el Pod desaparece para siempre.

**Si algo falla:**
- **Inspeccionar un Pod fallido en clúster real:** `kubectl -n aurora describe pod aurora-demo` y `kubectl -n aurora logs aurora-demo`.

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

**Problema real:** Alguien ve `CrashLoopBackOff` y borra el Pod 10 veces esperando que se arregle solo.

#### Cómo funciona

```mermaid
flowchart LR
  Pend["Pending (sin nodo)"] --> Pull["ImagePullBackOff (imagen)"] --> Run["Running"] --> Crash["CrashLoopBackOff (app falla)"]
```

1. **Revisar `Events` al final de `kubectl describe pod`:** Explica por qué no se pudo programar o descargar la imagen.
2. **Leer logs del intento anterior con `kubectl logs --previous`:** Crucial cuando el contenedor muere al segundo de arrancar.
3. **Entrar a depurar solo en emergencias con `kubectl exec -it`:** Nunca edites código a mano dentro de un Pod.

#### Conceptos clave
- **`CrashLoopBackOff`:** Estado en el que un contenedor falla repetidamente y Kubernetes espera intervalos crecientes antes de reiniciarlo.
- **`kubectl describe`:** Muestra estado detallado y eventos recientes de un objeto Kubernetes.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Guia diagnostico K8s lista
```

**Trampa común:** Mirar solo `kubectl get pods` sin correr `kubectl describe pod` ni `kubectl logs --previous`.

**Si algo falla:**
- **Contenedor muere con `OOMKilled`:** Sube `resources.limits.memory` en tu manifiesto.

#### Ejercicio verificable 3
Si un Pod entra en `CrashLoopBackOff`, ¿qué comando te muestra la salida de error del intento que acaba de morir?

**Respuesta esperada:** kubectl logs <pod> --previous

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Qué es Kubernetes explicado simple (el director de orquesta de tus contenedores)**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Qué es Kubernetes y tu primer Pod desde cero** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un `Deployment` no define `readinessProbe` y recibe tráfico HTTP antes de que la aplicación termine de conectar a la base de datos, devolviendo errores 502/503 al usuario.

#### Procedimiento recomendado antes de programar (Qué es Kubernetes y tu primer Pod desde cero)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

#### Ciclo de vida y depuración básica en Minikube (de cero a productivo)

Una vez iniciado el clúster con `minikube start --driver=docker`, domina los comandos esenciales de [minikube.sigs.k8s.io/docs](https://minikube.sigs.k8s.io/docs/) para operar y depurar sin perder tu trabajo:

```bash
minikube status                       # Ver estado de host, kubelet, apiserver y kubeconfig
minikube kubectl -- get pods -A       # Usar el kubectl integrado si no instalaste uno global
minikube dashboard                    # Abrir la interfaz web oficial de Kubernetes
minikube logs --problems              # Ver únicamente errores recientes del clúster
minikube ssh                          # Entrar por SSH al nodo de Minikube para inspeccionar
minikube pause && minikube unpause    # Congelar el clúster sin perder Pods (ahorra CPU/RAM)
minikube stop                         # Apagar conservando estado; `minikube delete` borra todo
```

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Qué es Kubernetes y tu primer Pod desde cero** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Qué es Kubernetes y tu primer Pod desde cero** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Qué es Kubernetes y tu primer Pod desde cero** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Qué es Kubernetes y tu primer Pod desde cero** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Qué es Kubernetes y tu primer Pod desde cero** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Qué es Kubernetes y tu primer Pod desde cero** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa el Tema 1 de este módulo para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 1](/curso/kubernetes/1).
