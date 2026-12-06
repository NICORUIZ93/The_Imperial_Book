# Módulo 7: Seguridad en Kubernetes: ServiceAccounts, RBAC y Pod Security Standards

> **De dónde venimos:** En el [Módulo 6: Ingress y Gateway API](/curso/kubernetes/6) dejaste listo en `~/labs/kubernetes/aurora-k8s`: *Manifiesto manifests/10-ingress.yaml enrutando tienda.aurora.local con TLS hacia aurora-api*. Seguimos trabajando dentro de **la misma carpeta `~/labs/kubernetes/aurora-k8s`** de **Plataforma Tienda Aurora K8s (aurora-k8s)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Seguridad en Kubernetes: ServiceAccounts, RBAC y Pod Security Standards**.

## Aprende construyendo

### Tema 1: ServiceAccounts dedicados y RBAC (Role + RoleBinding) de mínimo privilegio · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear `serviceaccount` dedicado `aurora-api-sa` con `automountserviceaccounttoken: false` si no usa la api k8s: Elimina tokens innecesarios dentro del Pod
- usar `role` + `rolebinding` (acotado al namespace) en vez de `clusterrole` siempre que sea posible: Mínimo radio de impacto
- verificar permisos exactos con `kubectl auth can-i`: Auditoría objetiva

> **Antes de empezar:** Cada Pod recibe por defecto el `ServiceAccount default` con un token montado. Si una app no habla con la API de Kubernetes, ni siquiera debería montar ese token.

> **Problema real:** Alguien otorga `cluster-admin` a un Pod para «quitar errores de permisos» dejando el clúster entero expuesto ante una vulnerabilidad.

> **Modelo mental:** RBAC responde 3 preguntas claras: **Quién** (`ServiceAccount`), **Qué verbos sobre qué recursos** (`Role`: ej. solo `get` en `configmaps`), y **Dónde** (`RoleBinding` dentro del namespace `aurora`).

#### Cómo funciona

```mermaid
flowchart LR
  SA["ServiceAccount aurora-api-sa"] --> RB["RoleBinding (namespace aurora)"] --> Role["Role: solo get en configmaps"]
```

1. **Crear `ServiceAccount` dedicado `aurora-api-sa` con `automountServiceAccountToken: false` si no usa la API K8s:** Elimina tokens innecesarios dentro del Pod.
2. **Usar `Role` + `RoleBinding` (acotado al namespace) en vez de `ClusterRole` siempre que sea posible:** Mínimo radio de impacto.
3. **Verificar permisos exactos con `kubectl auth can-i`:** Auditoría objetiva.

#### Glosario del tema
- **RBAC:** Control de acceso basado en roles de Kubernetes mediante `Role`/`ClusterRole` y `RoleBinding`/`ClusterRoleBinding`.
- **`ServiceAccount`:** Identidad no humana asignada a Pods dentro de un namespace.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora K8s (aurora-k8s)** · Carpeta única `~/labs/kubernetes/aurora-k8s` · Archivo que creas o editas ahora: `manifests/11-rbac.yaml` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kubernetes/aurora-k8s`: `manifests/00-namespace.yaml` · Comando para probarlo: `test -f manifests/11-rbac.yaml && echo "RBAC minimo privilegio listo"`.

Asegúrate de estar dentro de `~/labs/kubernetes/aurora-k8s` y crea o actualiza `manifests/11-rbac.yaml`:

```yaml
apiVersion: v1
kind: ServiceAccount
metadata:
  name: aurora-api-sa
  namespace: aurora
automountServiceAccountToken: false
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: leer-config-aurora
  namespace: aurora
rules:
  - apiGroups: [""]
    resources: ["configmaps"]
    verbs: ["get", "list"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: aurora-api-leer-config
  namespace: aurora
subjects:
  - kind: ServiceAccount
    name: aurora-api-sa
roleRef:
  kind: Role
  name: leer-config-aurora
  apiGroup: rbac.authorization.k8s.io
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
test -f manifests/11-rbac.yaml && echo "RBAC minimo privilegio listo"
```

Este manifiesto crea una identidad dedicada sin token automático y un permiso mínimo acotado únicamente al namespace `aurora`.

> **Salida esperada:**
> ```text
> RBAC minimo privilegio listo
> ```

> **Trampa común:** Usar `verbs: ["*"]` o `resources: ["*"]` en un Role de producción.

> **Si algo falla:**
> - **Probar qué puede hacer un ServiceAccount:** `kubectl auth can-i delete pods -n aurora --as=system:serviceaccount:aurora:aurora-api-sa`.

> **Dudas frecuentes:**
> - *¿Cuál es la diferencia entre `Role` y `ClusterRole`?* `Role` solo concede permisos dentro de un namespace; `ClusterRole` aplica a todo el clúster o recursos no namespaced (como `nodes`).

#### Ejercicio verificable 1
¿Por qué conviene configurar `automountServiceAccountToken: false` en un `ServiceAccount` de una aplicación web normal?

**Respuesta esperada:** Porque si la app no consulta la API de Kubernetes, evita montar innecesariamente un token de autenticación dentro del contenedor

</details>

### Tema 2: Pod Security Standards (perfil Restricted) y securityContext endurecido · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- aplicar `runasnonroot: true`, `allowprivilegeescalation: false`, `readonlyrootfilesystem: true` y `capabilities.drop: [all]`: Perfil Restricted completo
- activar `seccompprofile: { type: runtimedefault }`: Filtra syscalls peligrosas del kernel
- probar primero con `warn: restricted` antes de `enforce: restricted` en namespaces existentes: Transición sin sorpresas

> **Antes de empezar:** Kubernetes incluye **Pod Security Admission** integrado con 3 perfiles: `privileged`, `baseline` y **`restricted`** (el estándar seguro de producción).

> **Problema real:** Un desarrollador sube un Pod con `privileged: true` o `runAsUser: 0` (root) sin que el clúster lo rechace.

> **Modelo mental:** Etiquetar el namespace `aurora` con `pod-security.kubernetes.io/enforce: restricted` obliga automáticamente a que cada Pod corra sin root, sin escalación de privilegios, sin capabilities y con seccomp activo.

#### Cómo funciona

```mermaid
flowchart LR
  NS["Namespace enforce: restricted"] --> Check{"¿Pod cumple securityContext?"}
  Check -->|"Sí"| Ok["Admitido"]
  Check -->|"No (root)"| Deny["Rechazado por API Server"]
```

1. **Aplicar `runAsNonRoot: true`, `allowPrivilegeEscalation: false`, `readOnlyRootFilesystem: true` y `capabilities.drop: [ALL]`:** Perfil Restricted completo.
2. **Activar `seccompProfile: { type: RuntimeDefault }`:** Filtra syscalls peligrosas del kernel.
3. **Probar primero con `warn: restricted` antes de `enforce: restricted` en namespaces existentes:** Transición sin sorpresas.

#### Glosario del tema
- **Pod Security Standards (PSS):** Niveles oficiales de seguridad de Pods de Kubernetes (`privileged`, `baseline`, `restricted`).
- **`seccompProfile`:** Perfil que restringe qué llamadas al sistema del kernel Linux puede invocar el contenedor.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora K8s (aurora-k8s)** · Carpeta única `~/labs/kubernetes/aurora-k8s` · Archivo que creas o editas ahora: `docs/security-context.yaml` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kubernetes/aurora-k8s`: `manifests/11-rbac.yaml` · Comando para probarlo: `test -f docs/security-context.yaml && echo "securityContext Restricted listo"`.

Asegúrate de estar dentro de `~/labs/kubernetes/aurora-k8s` y crea o actualiza `docs/security-context.yaml`:

```yaml
# Bloque securityContext compatible con perfil Restricted:
securityContext:
  runAsNonRoot: true
  runAsUser: 1000
  allowPrivilegeEscalation: false
  readOnlyRootFilesystem: true
  capabilities:
    drop: ["ALL"]
  seccompProfile:
    type: RuntimeDefault
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
test -f docs/security-context.yaml && echo "securityContext Restricted listo"
```

Este bloque de 9 líneas alinea tus Pods con el perfil más estricto oficial de Kubernetes.

> **Salida esperada:**
> ```text
> securityContext Restricted listo
> ```

> **Trampa común:** Usar una imagen oficial de Nginx clásica que intenta escribir en `/var/cache/nginx` y escuchar en puerto `80` con `runAsNonRoot: true` (usa `nginxinc/nginx-unprivileged` escuchando en `8080` + `emptyDir` en `/tmp`).

> **Si algo falla:**
> - **Si el Pod falla con `CreateContainerConfigError: container has runAsNonRoot and image will run as root`:** Define `USER 1000` en tu Dockerfile y `runAsUser: 1000` en `securityContext`.

> **Dudas frecuentes:**
> - *¿Qué es Kyverno o OPA Gatekeeper?* Motores de políticas para reglas adicionales (ej. «solo permitir imágenes desde `ghcr.io/mi-org/*` y firmadas»).

#### Ejercicio verificable 2
¿Qué 4 ajustes clave exige el perfil `restricted` de Pod Security Standards en el `securityContext` de un contenedor?

**Respuesta esperada:** runAsNonRoot: true, allowPrivilegeEscalation: false, capabilities drop ALL y seccompProfile RuntimeDefault

</details>

### Tema 3: Políticas de admisión y seguridad de la cadena de suministro de imágenes · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar `validatingadmissionpolicy` (nativo en kubernetes 1.30+ con expresiones cel) o kyverno: Sin código extra pesado
- bloquear `:latest`, exigir `requests/limits` y registro autorizado: Gobernanza automática en todo el clúster
- combinar con firma `cosign` en ci: Cadena de suministro cerrada de Git al Pod

> **Antes de empezar:** Además del `securityContext`, un clúster profesional verifica DE DÓNDE viene cada imagen antes de permitir que corra.

> **Problema real:** Alguien despliega una imagen pública no verificada de Docker Hub dentro de producción.

> **Modelo mental:** La regla de admisión es el guardia en la puerta del clúster: solo entran imágenes firmadas de tu registro corporativo (`ghcr.io/aurora/*`) sin etiquetas `:latest`.

#### Cómo funciona

```mermaid
flowchart LR
  Img["Imagen ghcr.io/aurora/api:2.1"] --> Pol["Admission Policy (Kyverno / ValidatingAdmissionPolicy)"] --> Run["Pod autorizado"]
```

1. **Usar `ValidatingAdmissionPolicy` (nativo en Kubernetes 1.30+ con expresiones CEL) o Kyverno:** Sin código extra pesado.
2. **Bloquear `:latest`, exigir `requests/limits` y registro autorizado:** Gobernanza automática en todo el clúster.
3. **Combinar con firma `cosign` en CI:** Cadena de suministro cerrada de Git al Pod.

#### Glosario del tema
- **`ValidatingAdmissionPolicy`:** Recurso nativo de Kubernetes que valida manifiestos entrantes usando expresiones CEL antes de guardarlos en `etcd`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora K8s (aurora-k8s)** · Carpeta única `~/labs/kubernetes/aurora-k8s` · Archivo que creas o editas ahora: `docs/politicas-admision.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kubernetes/aurora-k8s`: `docs/security-context.yaml` · Comando para probarlo: `test -f docs/politicas-admision.md && echo "Politicas admision documentadas"`.

Asegúrate de estar dentro de `~/labs/kubernetes/aurora-k8s` y crea o actualiza `docs/politicas-admision.md`:

```markdown
# 4 políticas de admisión obligatorias en producción
1. Bloquear imágenes con tag `:latest`.
2. Permitir solo registros confiables (`ghcr.io/aurora/*`).
3. Exigir `requests` y `limits` en todos los contenedores.
4. Aplicar Pod Security `restricted` en namespaces de aplicación.
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
test -f docs/politicas-admision.md && echo "Politicas admision documentadas"
```

Estas 4 políticas automatizan los estándares de seguridad sin depender de revisiones manuales.

> **Salida esperada:**
> ```text
> Politicas admision documentadas
> ```

> **Trampa común:** Activar políticas en modo `Deny` de golpe sobre un clúster viejo sin probarlas primero en modo `Audit/Warn`.

> **Si algo falla:**
> - **Nota:** Despliega siempre políticas nuevas en modo `Warn` durante una semana para detectar incumplimientos sin romper despliegues.

> **Dudas frecuentes:**
> - *¿Kubernetes reemplaza el escaneo de CVEs?* No: Trivy escanea en CI y las políticas de admisión garantizan que solo imágenes aprobadas entren al clúster.

#### Ejercicio verificable 3
¿Qué recurso nativo de Kubernetes moderno (con expresiones CEL) permite imponer reglas personalizadas como prohibir `:latest` antes de admitir un Pod?

**Respuesta esperada:** ValidatingAdmissionPolicy

</details>

> **Hacia dónde vamos:** Ya tienes listo *ServiceAccount + Role/RoleBinding mínimos y securityContext endurecido en aurora-k8s* dentro de `~/labs/kubernetes/aurora-k8s`. En el [Módulo 8: HPA y Alta Disponibilidad](/curso/kubernetes/8) continuaremos sobre estos mismos archivos para avanzar a **Autoescalado (HPA), PodDisruptionBudget y alta disponibilidad multi-zona**.
