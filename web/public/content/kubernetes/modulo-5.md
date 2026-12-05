# Módulo 5: Seguridad del clúster: RBAC, `NetworkPolicy` y Pod Security

> **Tu punto de partida real:** Ya controlas cómo y dónde se ejecutan tus Pods con alta disponibilidad. Por defecto, sin embargo, todo Pod en Kubernetes puede intentar conectarse por red a cualquier base de datos de cualquier Namespace y correr con privilegios amplios si la imagen trae usuario `root`. Aquí aplicas seguridad por capas: identidades acotadas con **RBAC**, aislamiento de red Zero Trust mediante **`NetworkPolicy`**, y ejecución restringida con **Pod Security Standards** y secretos externos.

> **De dónde venimos:** En el [Módulo 4: Scheduling y QoS](/curso/kubernetes/4) cerraste *Cargas clase Guaranteed con afinidad, tolerations y PodDisruptionBudget validado*. Ahora abres `~/labs/kubernetes/m5` dentro del proyecto **Tienda Aurora en Kubernetes** para dar el siguiente paso lógico: **Seguridad del clúster: RBAC, NetworkPolicy y Pod Security**.

## Aprende construyendo

### Tema 1: Identidad y mínimo privilegio con `ServiceAccount`, `Role` y `RoleBinding` · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir los cuatro bloques de **RBAC** (*Role-Based Access Control*): **`ServiceAccount`**, **`Role`** vs **`ClusterRole`**, y **`RoleBinding`** vs **`ClusterRoleBinding`**;
- explicar por qué nunca se debe conceder `cluster-admin` ni montar el `ServiceAccount` `default` con permisos innecesarios;
- comprobar exactamente qué puede o no puede hacer una identidad antes de desplegar usando `kubectl auth can-i`.

> **Antes de seguir:** Cada Pod que corre en Kubernetes recibe automáticamente una identidad de máquina llamada `ServiceAccount` (`default` si no especificas otro); si un script dentro del Pod llama a `kube-apiserver`, lo hace autenticándose con el token de ese `ServiceAccount`.

> **Problema real:** Necesitas que un operador o herramienta de monitoreo consulte Pods de un Namespace. Por comodidad alguien le asigna `ClusterRoleBinding` hacia `cluster-admin` al `ServiceAccount` `default`. Si cualquier aplicación comprometida cae en ese Namespace, el atacante puede leer todos los `Secret` de toda la empresa y borrar el clúster entero.

> **Modelo mental:** RBAC responde siempre a tres preguntas simples:
> 1. **¿Quién eres?** (`Subject`: un `User`, `Group` o **`ServiceAccount`** específico como `lector-pods`).
> 2. **¿Qué acciones puedes hacer sobre qué objetos?** (`Role` dentro de un único Namespace o `ClusterRole` para todo el clúster — por ejemplo `verbs: ["get", "list"]` sobre `resources: ["pods"]`).
> 3. **¿Dónde se unen persona y permiso?** (`RoleBinding` ata ese `Role` con ese `ServiceAccount` dentro de un Namespace concreto; `ClusterRoleBinding` lo abre a todo el clúster).

#### Cómo funciona

```mermaid
flowchart LR
  Pod["Pod con serviceAccountName: lector-sa"] -->|"Presenta token JWT"| API["kube-apiserver (RBAC)"]
  RB["RoleBinding (en ns: lab-rbac)"] -->|"Une"| SA["ServiceAccount: lector-sa"]
  RB -->|"Concede"| Role["Role: solo-leer-pods (get, list)"]
  API -->|"Verifica can-i"| Allow["Permite GET pods / Rechaza DELETE o Secrets"]
```

1. **Ámbito acotado (`Role` + `RoleBinding`):** Siempre que un permiso pertenezca a un Namespace (leer Pods, ConfigMaps o Jobs propios), usa `Role` + `RoleBinding`, nunca `ClusterRoleBinding`.
2. **Desactivar montaje automático si no usas la API:** Si una API web normal jamás habla con Kubernetes, pon `automountServiceAccountToken: false` en el Pod o ServiceAccount para reducir la superficie de ataque.
3. **Auditoría instantánea (`auth can-i`):** `kubectl auth can-i delete pods -n lab-rbac --as=system:serviceaccount:lab-rbac:lector-sa` simula exactamente la decisión del API server (`yes` o `no`).

#### Glosario del tema
- **RBAC (*Role-Based Access Control*):** Sistema de autorización de la API de Kubernetes que vincula identidades (`ServiceAccount`, usuarios) con conjuntos granulares de verbos (`get`, `list`, `create`, `delete`) y recursos.
- **`ServiceAccount`:** Identidad no humana asociada a Pods dentro de un Namespace para autenticarse frente a `kube-apiserver` o servicios externos (como OIDC en AWS/GCP).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora en Kubernetes** · Carpeta `~/labs/kubernetes/m5` · Archivo/entorno terminal en `~/labs/kubernetes/m5` · Estado previo: arrancas limpio en `~/labs/kubernetes/m5` tras completar la preparación inicial del capítulo · Ejecución: `mkdir -p ~/k8s-lab-m5 && cd ~/k8s-lab-m5`.

Crea un Namespace `lab-rbac`, un `ServiceAccount` propio (`monitor-sa`), un `Role` con permiso exclusivo de lectura sobre `pods` (`get`, `list`, `watch`), su `RoleBinding` y verifica permisos positivos y denegados con `kubectl auth can-i`:

```bash
mkdir -p ~/k8s-lab-m5 && cd ~/k8s-lab-m5
kubectl create namespace lab-rbac

cat <<'EOF' > rbac-demo.yaml
apiVersion: v1
kind: ServiceAccount
metadata:
  name: monitor-sa
  namespace: lab-rbac
automountServiceAccountToken: false
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: lector-pods
  namespace: lab-rbac
rules:
  - apiGroups: [""]
    resources: ["pods"]
    verbs: ["get", "list", "watch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: unir-monitor-lector
  namespace: lab-rbac
subjects:
  - kind: ServiceAccount
    name: monitor-sa
    namespace: lab-rbac
roleRef:
  kind: Role
  name: lector-pods
  apiGroup: rbac.authorization.k8s.io
EOF

kubectl apply -f rbac-demo.yaml

echo -n "Leer pods en lab-rbac: "
kubectl auth can-i list pods -n lab-rbac --as=system:serviceaccount:lab-rbac:monitor-sa
echo -n "Leer secrets en lab-rbac: "
kubectl auth can-i list secrets -n lab-rbac --as=system:serviceaccount:lab-rbac:monitor-sa || true
echo -n "Borrar pods en lab-rbac: "
kubectl auth can-i delete pods -n lab-rbac --as=system:serviceaccount:lab-rbac:monitor-sa || true

kubectl delete namespace lab-rbac
```

> **Salida esperada:** `list pods` imprime `yes`, mientras tanto `list secrets` como `delete pods` imprimen `no`, confirmando mínimo privilegio estricto antes de lanzar ningún Pod.

> **Trampa común:** Crear un `ClusterRole` reutilizable de solo lectura (como `view`) y por descuido conectarlo usando `ClusterRoleBinding` en vez de `RoleBinding`: un `ClusterRole` sí puede ser enlazado por un `RoleBinding` normal para restringir su efecto únicamente a ese Namespace.

> **Si algo falla:**
> - **Error `namespaces "lab-rbac" not found` o el usuario de `--as=` devuelve siempre `no`:** Revisa el prefijo obligatorio completo al probar ServiceAccounts: `system:serviceaccount:<namespace>:<nombre-sa>`.

> **Dudas frecuentes:**
> - *¿Qué indica `apiGroups: [""]` en una regla RBAC?* La cadena vacía `""` representa el grupo core `v1` de Kubernetes (Pods, Services, ConfigMaps, Secrets), mientras `apps` agrupa Deployments y StatefulSets.

#### Ejercicio verificable 1
Con `kubectl auth can-i`, ¿qué formato exacto recibe la bandera `--as=` cuando quieres simular los permisos de un `ServiceAccount` llamado `ci-bot` ubicado en el Namespace `deploy`?

**Respuesta esperada:** system:serviceaccount:deploy:ci-bot
</details>

### Tema 2: Microsegmentación Zero Trust con `NetworkPolicy` Default Deny · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar por qué la red por defecto de Kubernetes es completamente plana (todo Pod habla con cualquier Pod de cualquier Namespace);
- escribir una política **`Default Deny All`** que bloquee tanto tráfico entrante (`Ingress`) como saliente (`Egress`) en un Namespace;
- abrir excepciones explícitas por etiquetas (`podSelector`) y puerto, sin olvidar permitir el tráfico **DNS (UDP/TCP 53)** hacia `kube-system`.

> **Antes de seguir:** Una `NetworkPolicy` es un recurso estándar de Kubernetes, pero quien la hace cumplir en los paquetes de red es el **plugin CNI** del clúster (como **Calico**, **Cilium** o **Antrea**; el CNI básico `kindnet` que trae `kind` por defecto ignora las NetworkPolicies salvo que uses un clúster con Cilium/Calico).

> **Problema real:** El Pod de tu blog público sufre una vulnerabilidad. Como la red interna del clúster está abierta por defecto, el atacante salta desde el blog directamente al puerto `5432` del PostgreSQL de facturación en otro Namespace. O bien aplicas una `NetworkPolicy` que bloquea todo el tráfico saliente (`Egress`), y de repente ninguna aplicación logra conectar ni siquiera con servicios vecinos porque olvidaste abrir el puerto `53` de CoreDNS.

> **Modelo mental:** Una **`NetworkPolicy`** funciona como las reglas de cortafuegos (*allowlist*) de una caja fuerte:
> - Mientras **ninguna** NetworkPolicy seleccione a un Pod, todas las puertas están abiertas.
> - En cuanto aplicas una política `podSelector: {}` con `policyTypes: ["Ingress", "Egress"]` sin reglas `ingress:` ni `egress:`, cierras todas las entradas y salidas de ese Namespace (**Zero Trust**).
> - Después añades llaves quirúrgicas: *"permito a `app: api` recibir en puerto `8080` solo desde `app: frontend`"*, y *"permito salida UDP/TCP `53` hacia `kube-dns` para poder traducir nombres"*.

#### Cómo funciona

```mermaid
flowchart LR
  FE["Pod frontend"] -->|"Puerto 8080 permitido"| API["Pod api"]
  Blog["Pod blog (comprometido)"] -->|"Puerto 5432 DENEGADO"| DB["Pod postgres"]
  API -->|"Puerto 5432 permitido"| DB
  API -->|"Egress UDP/TCP 53 obligatorio"| DNS["CoreDNS (kube-system)"]
```

1. **Selector vacío (`podSelector: {}`):** Aplica a **todos** los Pods del Namespace donde se despliega la política.
2. **Reglas aditivas:** Las NetworkPolicies en Kubernetes son únicamente de permiso (*allowlist*) y se suman entre sí; nunca hay reglas `Deny` explícitas, simplemente lo no permitido queda bloqueado.
3. **Regla vital del DNS:** Siempre que restrinjas `policyTypes: ["Egress"]`, incluye una regla permitiendo salida al puerto `53` UDP/TCP (idealmente hacia `namespaceSelector: kubernetes.io/metadata.name: kube-system` y `k8s-app: kube-dns`).

#### Glosario del tema
- **NetworkPolicy:** Recurso de red L3/L4 en Kubernetes que restringe qué Pods, Namespaces o bloques IP (`ipBlock`) pueden enviar (`Ingress`) o recibir (`Egress`) tráfico hacia los Pods seleccionados.
- **CNI (*Container Network Interface*):** Plugin de red del clúster (ej. Cilium, Calico) encargado de asignar IPs a Pods y aplicar en el kernel las reglas declaradas en `NetworkPolicy`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora en Kubernetes** · Carpeta `~/labs/kubernetes/m5` · Archivo/entorno `default-deny.yaml` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/kubernetes/m5` · Ejecución: `mkdir -p ~/k8s-lab-m5/netpol && cd ~/k8s-lab-m5/netpol`.

Escribe el conjunto completo Zero Trust (`default-deny.yaml` + `allow-api-y-dns.yaml`) protegiendo una arquitectura `frontend -> api -> postgres` más salida DNS puerto 53, y valida los manifiestos con `--dry-run=server` (o aplícalos en un clúster con Calico/Cilium):

```bash
mkdir -p ~/k8s-lab-m5/netpol && cd ~/k8s-lab-m5/netpol
kubectl create namespace tienda-segura || true

cat <<'EOF' > default-deny.yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny-all
  namespace: tienda-segura
spec:
  podSelector: {}
  policyTypes:
    - Ingress
    - Egress
EOF

cat <<'EOF' > allow-api-y-dns.yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: permitir-api-y-dns
  namespace: tienda-segura
spec:
  podSelector:
    matchLabels:
      app: api
  policyTypes:
    - Ingress
    - Egress
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: frontend
      ports:
        - protocol: TCP
          port: 8080
  egress:
    - to:
        - podSelector:
            matchLabels:
              app: postgres
      ports:
        - protocol: TCP
          port: 5432
    - to:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: kube-system
          podSelector:
            matchLabels:
              k8s-app: kube-dns
      ports:
        - protocol: UDP
          port: 53
        - protocol: TCP
          port: 53
EOF

kubectl apply -f default-deny.yaml -f allow-api-y-dns.yaml
kubectl get networkpolicy -n tienda-segura
kubectl describe networkpolicy permitir-api-y-dns -n tienda-segura
kubectl delete namespace tienda-segura
```

> **Salida esperada:** Ambas políticas quedan validadas y registradas mostrando aislamiento total por defecto más apertura únicamente del puerto `8080` desde `frontend`, `5432` hacia `postgres` y `53` UDP/TCP hacia `kube-dns`.

> **Trampa común:** Un error sutil de indentación YAML dentro de `from:` o `to:`: colocar `- namespaceSelector:` y `- podSelector:` como **dos elementos de lista separados** (con dos guiones `-`) crea una condición **OR** (*"cualquier Pod en kube-system O cualquier Pod con etiqueta kube-dns en mi propio namespace"*), mientras un **único** elemento `- namespaceSelector: ... podSelector: ...` (sin segundo guion) crea la condición **AND** estricta deseada.

> **Si algo falla:**
> - **En `kind` estándar los Pods siguen comunicándose aunque apliques `default-deny-all`:** `kindnet` (el CNI simple por defecto de `kind`) no implementa `NetworkPolicy`. Para probar bloqueo real de paquetes en local, crea el clúster `kind` desactivando el CNI por defecto e instalando Cilium o Calico.

> **Dudas frecuentes:**
> - *¿Si la política `default-deny-all` bloquea todo, también corta el tráfico del `kubelet` haciendo `readinessProbe`?* No en la mayoría de CNIs estándar porque el tráfico del nodo host hacia el Pod para probes suele quedar exento, pero siempre pruébalo en tu CNI al activar `Ingress` estricto.

#### Ejercicio verificable 2
Si aplicas una `NetworkPolicy` con `policyTypes: ["Egress"]` en un Namespace sin incluir una regla de salida hacia el puerto `53`, ¿qué deja de funcionar de inmediato aunque hayas abierto las IPs o puertos hacia tu base de datos?

**Respuesta esperada:** La resolución DNS interna (CoreDNS) por nombre de Service
</details>

### Tema 3: Pod Security Standards, `non-root` y gestión externa de secretos · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- endurecer contenedores en Kubernetes mediante `securityContext` (`runAsNonRoot: true`, `allowPrivilegeEscalation: false`, `readOnlyRootFilesystem: true`, `capabilities: { drop: ["ALL"] }`);
- aplicar **Pod Security Admission (PSA)** a nivel de Namespace con etiquetas `pod-security.kubernetes.io/enforce: restricted`;
- explicar cómo el patrón **External Secrets Operator (ESO)** evita guardar manifiestos `Secret` Base64 en Git.

> **Antes de seguir:** Aunque un contenedor corra aislado en un Pod, si su proceso interno corre como UID `0` (`root`), tiene el sistema de archivos raíz escribible o mantiene capacidades Linux de kernel, un fallo en la aplicación facilita escapar hacia el nodo anfitrión.

> **Problema real:** Un equipo despliega una imagen pública con `privileged: true` o como `root` dentro de un clúster compartido, y además guarda sus manifiestos `kind: Secret` codificados en Base64 en el repositorio Git porque no quiere crearlos a mano en cada entorno.

> **Modelo mental:**
> - **`Pod Security Standards (restricted)`** es el **guardia de seguridad del edificio** instalado nativamente en Kubernetes: pones una etiqueta en el Namespace (`enforce: restricted`) y el API Server rechaza automáticamente cualquier Pod que intente entrar como `root`, con `privileged: true` o con capacidades peligrosas.
> - **External Secrets Operator (ESO)** es el **mensajero autorizado**: tú subes a Git únicamente un plano inofensivo (`kind: ExternalSecret`) que apunta al nombre del secreto guardado en AWS Secrets Manager (o Floci/Vault); el operador dentro del clúster lo lee de forma segura y materializa el `Secret` real en memoria dentro del clúster.

#### Cómo funciona

```mermaid
flowchart LR
  NS["Namespace con label enforce=restricted"] -->|"Valida Pod Security Admission"| Pod["Pod endurecido (non-root, drop ALL, readOnlyRoot)"]
  Git["Git: kind ExternalSecret (sin credenciales)"] --> ESO["External Secrets Operator"]
  Vault["AWS Secrets Manager / Vault / Floci"] -->|"Lee valor real"| ESO
  ESO -->|"Crea en clúster"| K8sSec["kind: Secret consumido por Pod"]
```

1. **Tres perfiles oficiales de PSA:** `privileged` (sin restricciones), `baseline` (bloquea escaladas obvias como `hostNetwork` o `privileged`) y `restricted` (exige `runAsNonRoot`, `allowPrivilegeEscalation: false`, `drop: ["ALL"]` y `seccompProfile: RuntimeDefault`).
2. **Modos `enforce`, `audit`, `warn`:** Antes de activar `enforce: restricted` en un Namespace existente, usa `warn: restricted` para detectar qué Deployments fallarían sin bloquear todavía los despliegues.
3. **Cero secretos en Git:** Combina `ExternalSecret` (ESO) o `SealedSecrets` para que Git nunca contenga datos sensibles ni siquiera en Base64.

#### Glosario del tema
- **Pod Security Admission (PSA):** Controlador nativo de Kubernetes que aplica los niveles `privileged`, `baseline` o `restricted` mediante etiquetas directamente sobre los Namespaces.
- **`securityContext`:** Bloque de configuración de seguridad a nivel de Pod o contenedor para forzar usuario no-root, solo lectura en raíz, perfil Seccomp y eliminación de capabilities Linux.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora en Kubernetes** · Carpeta `~/labs/kubernetes/m5` · Archivo/entorno terminal en `~/labs/kubernetes/m5` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/kubernetes/m5` · Ejecución: `mkdir -p ~/k8s-lab-m5/psa && cd ~/k8s-lab-m5/psa`.

Crea un Namespace con **`pod-security.kubernetes.io/enforce: restricted`**, observa cómo rechaza un Pod inseguro estándar y cómo sí acepta un Pod completamente endurecido (y limpia el Namespace al terminar):

```bash
mkdir -p ~/k8s-lab-m5/psa && cd ~/k8s-lab-m5/psa
cat <<'EOF' > ns-restricted.yaml
apiVersion: v1
kind: Namespace
metadata:
  name: prod-seguro
  labels:
    pod-security.kubernetes.io/enforce: restricted
    pod-security.kubernetes.io/enforce-version: latest
EOF

kubectl apply -f ns-restricted.yaml

# 1. Intento inseguro (root por defecto) -> rechazado por PSA
kubectl run inseguro -n prod-seguro --image=nginx:alpine --restart=Never || echo "Rechazado por Pod Security restricted"

# 2. Pod endurecido conforme a perfil restricted
cat <<'EOF' > pod-seguro.yaml
apiVersion: v1
kind: Pod
metadata:
  name: app-endurecida
  namespace: prod-seguro
spec:
  securityContext:
    runAsNonRoot: true
    runAsUser: 10001
    seccompProfile:
      type: RuntimeDefault
  containers:
    - name: app
      image: alpine:3.20
      command: ["sh", "-c", "id; sleep 60"]
      securityContext:
        allowPrivilegeEscalation: false
        readOnlyRootFilesystem: true
        capabilities:
          drop: ["ALL"]
EOF

kubectl apply -f pod-seguro.yaml
kubectl wait -n prod-seguro --for=condition=Ready pod/app-endurecida --timeout=45s
kubectl logs -n prod-seguro app-endurecida
kubectl delete namespace prod-seguro
```

> **Salida esperada:** El intento `inseguro` es bloqueado inmediatamente por `violates PodSecurity "restricted:latest"`, mientras `app-endurecida` arranca en `Running` e imprime `uid=10001 gid=0(root)` confirmando usuario no-root con raíz solo lectura y `drop: ALL`.

> **Trampa común:** Activar `readOnlyRootFilesystem: true` en un servidor web como NGINX tradicional sin añadir un `emptyDir` montado en `/var/cache/nginx` y `/var/run`: la imagen intentará escribir archivos PID o temporales al arrancar y fallará con `Read-only file system`.

> **Si algo falla:**
> - **El Pod endurecido falla con `container has runAsNonRoot and image will run as root`:** La imagen base no tenía `USER` numérico en su Dockerfile y olvidaste indicar `runAsUser: 10001` en el `securityContext`.

> **Dudas frecuentes:**
> - *¿Puedo aplicar `warn: restricted` antes de `enforce: restricted` en un Namespace activo?* Sí: es la forma recomendada de migrar equipos sin romper despliegues actuales, mostrando advertencias claras en cada `kubectl apply`.

#### Ejercicio verificable 3
Si quieres proteger un Namespace exigiendo `runAsNonRoot`, `allowPrivilegeEscalation: false`, `seccompProfile: RuntimeDefault` y `capabilities.drop: ["ALL"]` de forma nativa sin instalar herramientas externas, ¿qué etiqueta de Pod Security Admission debes poner en el Namespace?

**Respuesta esperada:** pod-security.kubernetes.io/enforce: restricted
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Verifica las tres barreras de seguridad del clúster:
1. Comprueba con `kubectl auth can-i` que tu `ServiceAccount` solo puede listar Pods y no Secrets ni borrar recursos.
2. Verifica la sintaxis AND correcta en `NetworkPolicy` combinando `namespaceSelector` + `podSelector` para CoreDNS en puerto `53`.
3. Comprueba en un Namespace `enforce: restricted` que los Pods `root` son rechazados y los Pods no-root con `readOnlyRootFilesystem: true` arrancan limpios.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Namespace blindado con ServiceAccount acotado, NetworkPolicy Zero Trust y securityContext no-root* en `~/labs/kubernetes/m5`. En el [Módulo 6: Helm y Kustomize](/curso/kubernetes/6) tomarás exactamente esta base para construir **Empaquetado y personalización con Helm y Kustomize**.
