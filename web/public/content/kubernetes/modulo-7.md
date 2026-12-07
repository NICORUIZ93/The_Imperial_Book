# Módulo 7: Seguridad en Kubernetes: ServiceAccounts, RBAC y Pod Security Standards

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Seguridad en Kubernetes: ServiceAccounts, RBAC y Pod Security Standards**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **ServiceAccounts dedicados y RBAC (Role + RoleBinding) de mínimo privilegio**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Seguridad en Kubernetes: ServiceAccounts, RBAC y Pod Security Standards**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Kubernetes funciona bajo un **bucle de reconciliación declarativo**: tú defines el estado deseado en manifiestos YAML (réplicas, sondas de salud, recursos) y los controladores observan continuamente el estado real del clúster para converger hacia él. Los Pods son efímeros por diseño; la estabilidad reside en Services, Deployments y probes bien configuradas. En este módulo aplicas exactamente ese principio al trabajar con **Seguridad en Kubernetes: ServiceAccounts, RBAC y Pod Security Standards**.

**Ficha conceptual (las 5 preguntas clave para Seguridad en Kubernetes: ServiceAccounts, RBAC y Pod Security Standards):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Seguridad en Kubernetes: ServiceAccounts, RBAC y Pod Security Standards** dentro de `kubernetes`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Seguridad en Kubernetes: ServiceAccounts, RBAC y Pod Security Standards** en proyectos de kubernetes. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `kubernetes`. |
| **Por qué se aplica aquí** | Porque dominar **Seguridad en Kubernetes: ServiceAccounts, RBAC y Pod Security Standards** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Seguridad en Kubernetes: ServiceAccounts, RBAC y Pod Security Standards**. |


### Tema 1: ServiceAccounts dedicados y RBAC (Role + RoleBinding) de mínimo privilegio · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear `serviceaccount` dedicado `aurora-api-sa` con `automountserviceaccounttoken: false` si no usa la api k8s: Elimina tokens innecesarios dentro del Pod
- usar `role` + `rolebinding` (acotado al namespace) en vez de `clusterrole` siempre que sea posible: Mínimo radio de impacto
- verificar permisos exactos con `kubectl auth can-i`: Auditoría objetiva

**Problema real:** Alguien otorga `cluster-admin` a un Pod para «quitar errores de permisos» dejando el clúster entero expuesto ante una vulnerabilidad.

**Modelo mental:** RBAC responde 3 preguntas claras: **Quién** (`ServiceAccount`), **Qué verbos sobre qué recursos** (`Role`: ej. solo `get` en `configmaps`), y **Dónde** (`RoleBinding` dentro del namespace `aurora`).

#### Cómo funciona

```mermaid
flowchart LR
  SA["ServiceAccount aurora-api-sa"] --> RB["RoleBinding (namespace aurora)"] --> Role["Role: solo get en configmaps"]
```

1. **Crear `ServiceAccount` dedicado `aurora-api-sa` con `automountServiceAccountToken: false` si no usa la API K8s:** Elimina tokens innecesarios dentro del Pod.
2. **Usar `Role` + `RoleBinding` (acotado al namespace) en vez de `ClusterRole` siempre que sea posible:** Mínimo radio de impacto.
3. **Verificar permisos exactos con `kubectl auth can-i`:** Auditoría objetiva.

#### Conceptos clave
- **RBAC:** Control de acceso basado en roles de Kubernetes mediante `Role`/`ClusterRole` y `RoleBinding`/`ClusterRoleBinding`.
- **`ServiceAccount`:** Identidad no humana asignada a Pods dentro de un namespace.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
RBAC minimo privilegio listo
```

> **Trampa común:** Usar `verbs: ["*"]` o `resources: ["*"]` en un Role de producción.

**Si algo falla:**
- **Probar qué puede hacer un ServiceAccount:** `kubectl auth can-i delete pods -n aurora --as=system:serviceaccount:aurora:aurora-api-sa`.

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

**Problema real:** Un desarrollador sube un Pod con `privileged: true` o `runAsUser: 0` (root) sin que el clúster lo rechace.

**Modelo mental:** Etiquetar el namespace `aurora` con `pod-security.kubernetes.io/enforce: restricted` obliga automáticamente a que cada Pod corra sin root, sin escalación de privilegios, sin capabilities y con seccomp activo.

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

#### Conceptos clave
- **Pod Security Standards (PSS):** Niveles oficiales de seguridad de Pods de Kubernetes (`privileged`, `baseline`, `restricted`).
- **`seccompProfile`:** Perfil que restringe qué llamadas al sistema del kernel Linux puede invocar el contenedor.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
securityContext Restricted listo
```

> **Trampa común:** Usar una imagen oficial de Nginx clásica que intenta escribir en `/var/cache/nginx` y escuchar en puerto `80` con `runAsNonRoot: true` (usa `nginxinc/nginx-unprivileged` escuchando en `8080` + `emptyDir` en `/tmp`).

**Si algo falla:**
- **Si el Pod falla con `CreateContainerConfigError: container has runAsNonRoot and image will run as root`:** Define `USER 1000` en tu Dockerfile y `runAsUser: 1000` en `securityContext`.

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

**Problema real:** Alguien despliega una imagen pública no verificada de Docker Hub dentro de producción.

**Modelo mental:** La regla de admisión es el guardia en la puerta del clúster: solo entran imágenes firmadas de tu registro corporativo (`ghcr.io/aurora/*`) sin etiquetas `:latest`.

#### Cómo funciona

```mermaid
flowchart LR
  Img["Imagen ghcr.io/aurora/api:2.1"] --> Pol["Admission Policy (Kyverno / ValidatingAdmissionPolicy)"] --> Run["Pod autorizado"]
```

1. **Usar `ValidatingAdmissionPolicy` (nativo en Kubernetes 1.30+ con expresiones CEL) o Kyverno:** Sin código extra pesado.
2. **Bloquear `:latest`, exigir `requests/limits` y registro autorizado:** Gobernanza automática en todo el clúster.
3. **Combinar con firma `cosign` en CI:** Cadena de suministro cerrada de Git al Pod.

#### Conceptos clave
- **`ValidatingAdmissionPolicy`:** Recurso nativo de Kubernetes que valida manifiestos entrantes usando expresiones CEL antes de guardarlos en `etcd`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Politicas admision documentadas
```

**Trampa común:** Activar políticas en modo `Deny` de golpe sobre un clúster viejo sin probarlas primero en modo `Audit/Warn`.

**Si algo falla:**
- **Nota:** Despliega siempre políticas nuevas en modo `Warn` durante una semana para detectar incumplimientos sin romper despliegues.

#### Ejercicio verificable 3
¿Qué recurso nativo de Kubernetes moderno (con expresiones CEL) permite imponer reglas personalizadas como prohibir `:latest` antes de admitir un Pod?

**Respuesta esperada:** ValidatingAdmissionPolicy

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **ServiceAccounts dedicados y RBAC (Role + RoleBinding) de mínimo privilegio**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Seguridad en Kubernetes: ServiceAccounts, RBAC y Pod Security Standards** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un contenedor no tiene `resources.limits.memory` y una fuga de memoria termina provocando un `OOMKill` que afecta a otros pods del mismo nodo.

#### Procedimiento recomendado antes de programar (Seguridad en Kubernetes: ServiceAccounts, RBAC y Pod Security Standards)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Seguridad en Kubernetes: ServiceAccounts, RBAC y Pod Security Standards** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Seguridad en Kubernetes: ServiceAccounts, RBAC y Pod Security Standards** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Seguridad en Kubernetes: ServiceAccounts, RBAC y Pod Security Standards** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Seguridad en Kubernetes: ServiceAccounts, RBAC y Pod Security Standards** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Seguridad en Kubernetes: ServiceAccounts, RBAC y Pod Security Standards** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Seguridad en Kubernetes: ServiceAccounts, RBAC y Pod Security Standards** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 6](/curso/kubernetes/6) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 8](/curso/kubernetes/8).
