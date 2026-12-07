# Módulo 10: NetworkPolicies (Zero-Trust), observabilidad del clúster y GitOps con Argo CD

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **NetworkPolicies (Zero-Trust), observabilidad del clúster y GitOps con Argo CD**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **NetworkPolicies: firewall por defecto cerrado entre Pods**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **NetworkPolicies (Zero-Trust), observabilidad del clúster y GitOps con Argo CD**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Kubernetes funciona bajo un **bucle de reconciliación declarativo**: tú defines el estado deseado en manifiestos YAML (réplicas, sondas de salud, recursos) y los controladores observan continuamente el estado real del clúster para converger hacia él. Los Pods son efímeros por diseño; la estabilidad reside en Services, Deployments y probes bien configuradas. En este módulo aplicas exactamente ese principio al trabajar con **NetworkPolicies (Zero-Trust), observabilidad del clúster y GitOps con Argo CD**.

**Ficha conceptual (las 5 preguntas clave para NetworkPolicies (Zero-Trust), observabilidad del clúster y GitOps con Argo CD):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **NetworkPolicies (Zero-Trust), observabilidad del clúster y GitOps con Argo CD** dentro de `kubernetes`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **NetworkPolicies (Zero-Trust), observabilidad del clúster y GitOps con Argo CD** en proyectos de kubernetes. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `kubernetes`. |
| **Por qué se aplica aquí** | Porque dominar **NetworkPolicies (Zero-Trust), observabilidad del clúster y GitOps con Argo CD** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **NetworkPolicies (Zero-Trust), observabilidad del clúster y GitOps con Argo CD**. |


### Tema 1: NetworkPolicies: firewall por defecto cerrado entre Pods · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- verificar que tu cni soporta networkpolicies (cilium, calico, antrea): El CNI básico `flannel` las ignora silenciosamente
- permitir siempre salida dns (`udp/tcp 53`) cuando apliques `default-deny-egress`: Sin DNS, tus Pods no resuelven ningún Service
- escribir `manifests/14-networkpolicy.yaml` protegiendo `aurora-db`: Zero-Trust en red interna

**Problema real:** Un contenedor comprometido en el namespace `marketing` accede libremente al puerto `5432` de `aurora-db`.

**Modelo mental:** Una `NetworkPolicy` es un firewall por etiquetas: primero aplicas `default-deny-ingress` en `aurora` y luego abres únicamente la puerta exacta «solo Pods con `app: aurora-api` pueden hablar al puerto `5432` de `app: aurora-db`».

#### Cómo funciona

```mermaid
flowchart LR
  Deny["Default Deny Ingress en namespace aurora"] --> Allow["Solo app=aurora-api -> app=aurora-db :5432"]
```

1. **Verificar que tu CNI soporta NetworkPolicies (Cilium, Calico, Antrea):** El CNI básico `flannel` las ignora silenciosamente.
2. **Permitir siempre salida DNS (`UDP/TCP 53`) cuando apliques `default-deny-egress`:** Sin DNS, tus Pods no resuelven ningún Service.
3. **Escribir `manifests/14-networkpolicy.yaml` protegiendo `aurora-db`:** Zero-Trust en red interna.

#### Conceptos clave
- **`NetworkPolicy`:** Regla de firewall L3/L4 en Kubernetes que restringe tráfico entrante (`Ingress`) y saliente (`Egress`) por etiquetas de Pods y namespaces.
- **CNI:** Plugin de red del clúster (Cilium, Calico) que implementa conectividad y hace cumplir las `NetworkPolicies`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/kubernetes/aurora-k8s` y crea o actualiza `manifests/14-networkpolicy.yaml`:

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: permitir-solo-api-a-db
  namespace: aurora
spec:
  podSelector:
    matchLabels:
      app: aurora-db
  policyTypes: ["Ingress"]
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: aurora-api
      ports:
        - protocol: TCP
          port: 5432
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
test -f manifests/14-networkpolicy.yaml && echo "NetworkPolicy Zero-Trust lista"
```

A partir de aquí ningún Pod fuera de `app: aurora-api` puede tocar el puerto `5432` de `aurora-db`.

**Salida esperada:**
```text
NetworkPolicy Zero-Trust lista
```

> **Trampa común:** Aplicar `policyTypes: ["Egress"]` bloqueando todo el tráfico saliente y olvidar abrir el puerto `53` (UDP/TCP) hacia CoreDNS: toda resolución DNS deja de funcionar.

**Si algo falla:**
- **Nota:** En clústeres de producción, **Cilium** (eBPF) ofrece NetworkPolicies ultrarrápidas y observabilidad visual de flujos con Hubble.

#### Ejercicio verificable 1
Si aplicas una `NetworkPolicy` restrictiva de tipo `Egress` en un namespace, ¿qué puerto esencial debes permitir siempre para que los Pods sigan encontrando Services?

**Respuesta esperada:** El puerto 53 (UDP y TCP) hacia CoreDNS para la resolución de nombres

</details>

### Tema 2: GitOps con Argo CD: Git como única fuente de verdad del clúster · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- declarar un objeto `application` de argo cd apuntando a `kustomize/prod`: Despliegue continuo declarativo
- activar `prune: true` (borra recursos eliminados de git) y `selfheal: true` (revierte ediciones manuales): Cero drift en producción
- usar pull requests en git para auditar cada cambio de producción: Rollback = `git revert`

**Problema real:** Nadie sabe si lo que corre en producción coincide con lo que está en Git porque alguien cambió una variable manualmente hace un mes.

**Modelo mental:** Con **GitOps (Argo CD / Flux)**, el controlador corre **dentro** del clúster observando tu repositorio Git: cada commit en `kustomize/prod/` se sincroniza solo, y si alguien modifica algo a mano (`selfHeal: true`), Argo CD lo restaura automáticamente al estado de Git.

#### Cómo funciona

```mermaid
flowchart LR
  Git["Repo Git (kustomize/prod)"] <--|"Argo CD observa y sincroniza (pull)"| Cluster["Clúster Kubernetes (selfHeal)"]
```

1. **Declarar un objeto `Application` de Argo CD apuntando a `kustomize/prod`:** Despliegue continuo declarativo.
2. **Activar `prune: true` (borra recursos eliminados de Git) y `selfHeal: true` (revierte ediciones manuales):** Cero drift en producción.
3. **Usar Pull Requests en Git para auditar cada cambio de producción:** Rollback = `git revert`.

#### Conceptos clave
- **GitOps:** Modelo operativo basado en *pull* donde un agente en el clúster reconcilia continuamente el estado real contra un repositorio Git.
- **`selfHeal`:** Política de Argo CD que corrige automáticamente cualquier cambio manual hecho fuera de Git.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p gitops
```

**Paso 2 — Escribe `gitops/argo-application.yaml`** dentro de `~/labs/kubernetes/aurora-k8s`:

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: aurora-prod
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/aurora/aurora-k8s.git
    targetRevision: main
    path: kustomize/prod
  destination:
    server: https://kubernetes.default.svc
    namespace: aurora
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
test -f gitops/argo-application.yaml && echo "Argo CD Application lista"
```

Tu repositorio `aurora-k8s` ya está listo para conectarse a Argo CD con sincronización automática y auto-reparación de drift.

**Salida esperada:**
```text
Argo CD Application lista
```

> **Trampa común:** Mezclar `kubectl apply` manuales con Argo CD en modo `selfHeal`: Argo CD deshará tu cambio manual en segundos.

**Si algo falla:**
- **Ventaja de seguridad:** Tu CI ya NO necesita acceso de escritura al clúster de producción; CI solo construye la imagen y actualiza el tag en Git.

#### Ejercicio verificable 2
¿Qué ventaja de seguridad y operación aporta el modelo *pull* de GitOps (Argo CD) frente al modelo *push* tradicional (`kubectl apply` desde CI)?

**Respuesta esperada:** Elimina credenciales de clúster fuera del mismo, detecta y repara deriva manual (selfHeal) y audita cada cambio en Git

</details>

### Tema 3: Observabilidad del clúster: kube-state-metrics, logs y alertas clave · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- alertar sobre `crashloopbackoff`, pods `pending > 5m` y `available_replicas == 0`: Alertas de alto valor sin ruido
- recolectar logs de `stdout` con daemonset (fluent bit / promtail / otel collector): Un agente ligero por nodo recoge todos los Pods
- monitorear saturación de `persistentvolumeclaim` (`>85%` lleno): Evita bases de datos detenidas por disco lleno

**Problema real:** Un Deployment queda con `0/2` réplicas disponibles y nadie se entera hasta que fallan las ventas.

**Modelo mental:** El stack estándar (`kube-prometheus-stack` + OpenTelemetry/Loki) combina métricas de contenedores (`cAdvisor`), estado de objetos (`kube-state-metrics`) y logs en un solo panel.

#### Cómo funciona

```mermaid
flowchart LR
  KSM["kube-state-metrics + cAdvisor"] --> Prom["Prometheus"] --> Alert["Alertas: CrashLoop, Pending>5m, OOM"]
```

1. **Alertar sobre `CrashLoopBackOff`, Pods `Pending > 5m` y `available_replicas == 0`:** Alertas de alto valor sin ruido.
2. **Recolectar logs de `stdout` con DaemonSet (Fluent Bit / Promtail / OTel Collector):** Un agente ligero por nodo recoge todos los Pods.
3. **Monitorear saturación de `PersistentVolumeClaim` (`>85%` lleno):** Evita bases de datos detenidas por disco lleno.

#### Conceptos clave
- **`kube-state-metrics`:** Componente que expone métricas del estado lógico de Deployments, Pods, Jobs y PVCs para Prometheus.
- **`DaemonSet`:** Controlador que asegura que corra exactamente 1 copia de un Pod agente en cada nodo del clúster.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/kubernetes/aurora-k8s` y crea o actualiza `docs/observabilidad-k8s.md`:

```markdown
# 5 alertas críticas en todo clúster Kubernetes
1. Deployment con `available_replicas < desired_replicas` sostenido.
2. Pod en `CrashLoopBackOff` o `OOMKilled`.
3. Pod en estado `Pending` > 5 minutos.
4. PVC por encima del 85 % de capacidad.
5. Certificado `cert-manager` a menos de 14 días de expirar.
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
test -f docs/observabilidad-k8s.md && echo "Checklist observabilidad K8s listo"
```

Estas 5 alertas cubren la salud completa de cómputo, almacenamiento y certificados del clúster.

**Salida esperada:**
```text
Checklist observabilidad K8s listo
```

**Trampa común:** Instalar dashboards de 60 gráficos y no configurar ni una alerta para discos PVC llenándose o Pods en `CrashLoopBackOff`.

**Si algo falla:**
- **Nota:** Un `DaemonSet` corre 1 instancia por nodo automáticamente incluso cuando el Cluster Autoscaler añade nodos nuevos.

#### Ejercicio verificable 3
¿Qué tipo de controlador de Kubernetes se usa para desplegar exactamente un agente recolector de logs o métricas en cada nodo del clúster?

**Respuesta esperada:** DaemonSet

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **NetworkPolicies: firewall por defecto cerrado entre Pods**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **NetworkPolicies (Zero-Trust), observabilidad del clúster y GitOps con Argo CD** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un contenedor no tiene `resources.limits.memory` y una fuga de memoria termina provocando un `OOMKill` que afecta a otros pods del mismo nodo.

#### Procedimiento recomendado antes de programar (NetworkPolicies (Zero-Trust), observabilidad del clúster y GitOps con Argo CD)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

#### CNI Calico / Cilium en Minikube para aplicar NetworkPolicies reales

**Detalle crítico de producción local:** el plugin de red por defecto de Minikube (`bridge`) **ignora** los objetos `NetworkPolicy` (aunque `kubectl apply` responda `created`). Para probar políticas *Zero-Trust* reales en Minikube debes iniciar el perfil con un CNI compatible:

```bash
# Iniciar un perfil dedicado con Calico (o --cni=cilium)
minikube start -p aurora-sec --driver=docker --cni=calico

# Verificar que los Pods de Calico están sanos en kube-system:
kubectl get pods -n kube-system -l k8s-app=calico-node
```

> **Comprobación:** tras aplicar una `NetworkPolicy` `default-deny`, un `curl` desde un Pod sin etiqueta autorizada debe fallar por *timeout* cuando Calico está activo (mientras que con el CNI por defecto seguiría respondiendo `200 OK`).

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **NetworkPolicies (Zero-Trust), observabilidad del clúster y GitOps con Argo CD** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **NetworkPolicies (Zero-Trust), observabilidad del clúster y GitOps con Argo CD** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **NetworkPolicies (Zero-Trust), observabilidad del clúster y GitOps con Argo CD** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **NetworkPolicies (Zero-Trust), observabilidad del clúster y GitOps con Argo CD** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **NetworkPolicies (Zero-Trust), observabilidad del clúster y GitOps con Argo CD** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **NetworkPolicies (Zero-Trust), observabilidad del clúster y GitOps con Argo CD** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 9](/curso/kubernetes/9) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 11](/curso/kubernetes/11).
