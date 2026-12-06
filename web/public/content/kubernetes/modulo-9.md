# Módulo 9: Empaquetado repetible: Helm Charts y overlays declarativos con Kustomize

> **De dónde venimos:** En el [Módulo 8: HPA y Alta Disponibilidad](/curso/kubernetes/8) dejaste listo en `~/labs/kubernetes/aurora-k8s`: *HPA manifests/12-hpa.yaml y PDB manifests/13-pdb.yaml protegiendo aurora-api*. Seguimos trabajando dentro de **la misma carpeta `~/labs/kubernetes/aurora-k8s`** de **Plataforma Tienda Aurora K8s (aurora-k8s)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Empaquetado repetible: Helm Charts y overlays declarativos con Kustomize**.

## Aprende construyendo

### Tema 1: Kustomize (integrado en kubectl): base común + overlays dev y prod sin plantillas · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear `kustomize/overlays/prod/kustomization.yaml` referenciando tus manifiestos reales: Cero duplicación de YAML
- aprovechar `configmapgenerator` (genera hash automático en el nombre para forzar recarga de pods al cambiar config): Superpoder oculto de Kustomize
- previsualizar con `kubectl kustomize` antes de aplicar con `kubectl apply -k`: Verificación transparente

> **Antes de empezar:** Copiar 10 archivos YAML en `dev/`, `staging/` y `prod/` termina con archivos desincronizados. **Kustomize** mantiene una única `base/` y pequeños parches por entorno (`overlays/prod/`).

> **Problema real:** Añades una nueva `readinessProbe` en `staging/` y olvidas copiarla a `prod/`.

> **Modelo mental:** Kustomize trabaja con YAML puro sin llaves `{{ }}`: la carpeta `base/` define la app y `overlays/prod/kustomization.yaml` solo declara las diferencias (tag de imagen, 3 réplicas, dominio de producción).

#### Cómo funciona

```mermaid
flowchart LR
  Base["kustomize/base (YAML limpio)"] --> Dev["overlays/dev (1 réplica)"]
  Base --> Prod["overlays/prod (3 réplicas + tag prod)"]
```

1. **Crear `kustomize/overlays/prod/kustomization.yaml` referenciando tus manifiestos reales:** Cero duplicación de YAML.
2. **Aprovechar `configMapGenerator` (genera hash automático en el nombre para forzar recarga de Pods al cambiar config):** Superpoder oculto de Kustomize.
3. **Previsualizar con `kubectl kustomize` antes de aplicar con `kubectl apply -k`:** Verificación transparente.

#### Glosario del tema
- **Kustomize:** Herramienta nativa integrada en `kubectl` (`-k`) que personaliza manifiestos YAML por entorno mediante overlays y parches.
- **Overlay:** Capa específica de entorno (`dev`, `prod`) que modifica una configuración `base` compartida.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora K8s (aurora-k8s)** · Carpeta única `~/labs/kubernetes/aurora-k8s` · Archivo que creas o editas ahora: `kustomize/prod/kustomization.yaml` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kubernetes/aurora-k8s`: `manifests/05-deployment-probes.yaml`, `manifests/03-service.yaml`, `manifests/12-hpa.yaml`, `manifests/13-pdb.yaml` · Comando para probarlo: `test -f kustomize/prod/kustomization.yaml && echo "Overlay Kustomize prod listo"`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p kustomize/prod
```

**Paso 2 — Escribe `kustomize/prod/kustomization.yaml`** dentro de `~/labs/kubernetes/aurora-k8s`:

```yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: aurora
resources:
  - ../../manifests/00-namespace.yaml
  - ../../manifests/04-configmap.yaml
  - ../../manifests/05-deployment-probes.yaml
  - ../../manifests/03-service.yaml
  - ../../manifests/12-hpa.yaml
  - ../../manifests/13-pdb.yaml
commonLabels:
  managed-by: kustomize
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
test -f kustomize/prod/kustomization.yaml && echo "Overlay Kustomize prod listo"
```

Con un único archivo `kustomization.yaml` compones todos los manifiestos de producción que construiste en los módulos anteriores.

> **Salida esperada:**
> ```text
> Overlay Kustomize prod listo
> ```

> **Trampa común:** Usar `commonLabels:` con cuidado sobre un Deployment ya desplegado: cambiar los `selector.matchLabels` de un Deployment existente es inmutable en Kubernetes (usa `labels:` con `includeSelectors: false` en Kustomize moderno).

> **Si algo falla:**
> - **Aplicar en clúster:** `kubectl apply -k kustomize/prod`.

> **Dudas frecuentes:**
> - *¿Kustomize o Helm?* Helm brilla para instalar software de terceros (Prometheus, cert-manager, Ingress) o distribuir un paquete versionado; Kustomize brilla para personalizar tus propios manifiestos por entorno.

#### Ejercicio verificable 1
¿Qué comando de `kubectl` aplica directamente un directorio que contiene un archivo `kustomization.yaml`?

**Respuesta esperada:** kubectl apply -k <directorio>

</details>

### Tema 2: Helm 3: Charts, values.yaml y gestión de releases de terceros · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- guardar siempre tu configuración en un archivo `values-prod.yaml` en git: Evita `--set` manuales irreproducibles
- usar `helm upgrade --install --atomic`: `--atomic` revierte automáticamente si los Pods no quedan sanos
- auditar el yaml generado antes de aplicar con `helm template`: Cero cajas negras

> **Antes de empezar:** Instalar Prometheus + Grafana o `cert-manager` escribiendo 40 archivos YAML a mano sería imposible. Con **Helm** los instalas en 1 comando parametrizado con tu `values.yaml`.

> **Problema real:** Instalar un chart de terceros pasando 15 flags `--set a=1 --set b=2` por terminal sin dejarlo guardado en Git.

> **Modelo mental:** Helm es el gestor de paquetes de Kubernetes (como `apt` o `npm`): un **Chart** es el paquete con plantillas y tu archivo `values-prod.yaml` (guardado en Git) define tus ajustes exactos.

#### Cómo funciona

```mermaid
flowchart LR
  Chart["Helm Chart (templates/)"] -->|"helm upgrade --install -f values.yaml"| Rel["Release versionado en K8s"]
```

1. **Guardar SIEMPRE tu configuración en un archivo `values-prod.yaml` en Git:** Evita `--set` manuales irreproducibles.
2. **Usar `helm upgrade --install --atomic`:** `--atomic` revierte automáticamente si los Pods no quedan sanos.
3. **Auditar el YAML generado antes de aplicar con `helm template`:** Cero cajas negras.

#### Glosario del tema
- **Helm Chart:** Paquete versionado de plantillas Kubernetes y valores por defecto (`Chart.yaml`, `values.yaml`, `templates/`).
- **`helm upgrade --install --atomic`:** Instala o actualiza un release de forma idempotente haciendo rollback automático si falla.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora K8s (aurora-k8s)** · Carpeta única `~/labs/kubernetes/aurora-k8s` · Archivo que creas o editas ahora: `helm/aurora-values.yaml` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kubernetes/aurora-k8s`: `kustomize/prod/kustomization.yaml` · Comando para probarlo: `test -f helm/aurora-values.yaml && echo "Helm values.yaml listo"`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p helm
```

**Paso 2 — Escribe `helm/aurora-values.yaml`** dentro de `~/labs/kubernetes/aurora-k8s`:

```yaml
# Valores declarativos para un Chart de Tienda Aurora
replicaCount: 2
image:
  repository: ghcr.io/aurora/api
  tag: "2.1.0"
resources:
  requests: { cpu: "100m", memory: "128Mi" }
  limits: { cpu: "500m", memory: "256Mi" }
autoscaling:
  enabled: true
  minReplicas: 2
  maxReplicas: 10
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
test -f helm/aurora-values.yaml && echo "Helm values.yaml listo"
```

Fijar `tag: "2.1.0"` y recursos explícitos dentro de `values.yaml` hace repetibles tus instalaciones Helm.

> **Salida esperada:**
> ```text
> Helm values.yaml listo
> ```

> **Trampa común:** Instalar un chart de terceros sin fijar `--version x.y.z`: una actualización mayor del chart puede romper tu `values.yaml`.

> **Si algo falla:**
> - **Previsualizar cambios antes de tocar producción:** Instala el plugin `helm-diff` o corre `helm template`.

> **Dudas frecuentes:**
> - *¿Puedo combinar Helm + Kustomize?* Sí: Kustomize incluso tiene `helmCharts:` para inflar un chart y aplicarle parches encima.

#### Ejercicio verificable 2
¿Qué garantiza añadir la bandera `--atomic` al ejecutar `helm upgrade --install`?

**Respuesta esperada:** Revierte automáticamente el release a la versión anterior si la actualización falla o supera el timeout sin quedar sana

</details>

### Tema 3: Validación estática de manifiestos en CI (kubeconform y kustomize build) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- validar esquemas en ci con `kubeconform -strict -summary manifests/`: Detecta campos inventados y tipos incorrectos
- comprobar políticas de seguridad con `trivy config manifests/`: Detecta Pods root o sin límites antes del merge
- mantener scripts de validación en el repo: Calidad verificable desde el portátil

> **Antes de empezar:** No esperes a aplicar un YAML en producción para descubrir una clave mal escrita (`repicas: 2` en vez de `replicas: 2`).

> **Problema real:** Un error tipográfico de indentación en YAML rompe el despliegue en plena ventana de entrega.

> **Modelo mental:** `kubeconform` valida en milisegundos tus YAML contra el esquema oficial de Kubernetes sin necesitar ningún clúster encendido.

#### Cómo funciona

```mermaid
flowchart LR
  YAML["manifests/ + kustomize/"] --> KC["kubeconform -strict"] --> CI["CI bloquea YAML inválido"]
```

1. **Validar esquemas en CI con `kubeconform -strict -summary manifests/`:** Detecta campos inventados y tipos incorrectos.
2. **Comprobar políticas de seguridad con `trivy config manifests/`:** Detecta Pods root o sin límites antes del merge.
3. **Mantener scripts de validación en el repo:** Calidad verificable desde el portátil.

#### Glosario del tema
- **`kubeconform`:** Validador rápido de esquemas YAML de Kubernetes sin conexión a un clúster.
- **`trivy config`:** Escáner de malas configuraciones de seguridad en manifiestos Kubernetes, Dockerfiles y Terraform.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora K8s (aurora-k8s)** · Carpeta única `~/labs/kubernetes/aurora-k8s` · Archivo que creas o editas ahora: `docs/ci-k8s-validacion.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kubernetes/aurora-k8s`: `kustomize/prod/kustomization.yaml` · Comando para probarlo: `test -f docs/ci-k8s-validacion.md && echo "Puerta CI K8s lista"`.

Asegúrate de estar dentro de `~/labs/kubernetes/aurora-k8s` y crea o actualiza `docs/ci-k8s-validacion.md`:

```markdown
# Puerta de validación de manifiestos K8s en CI
1. `kubectl kustomize kustomize/prod | kubeconform -strict -summary -`
2. `trivy config --severity HIGH,CRITICAL manifests/`
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
test -f docs/ci-k8s-validacion.md && echo "Puerta CI K8s lista"
```

Validar sintaxis + esquema + seguridad estática en CI atrapa casi todos los errores de Kubernetes en 5 segundos.

> **Salida esperada:**
> ```text
> Puerta CI K8s lista
> ```

> **Trampa común:** Probar cambios de manifiestos únicamente aplicando directo sobre producción.

> **Si algo falla:**
> - **Nota:** En CI también puedes levantar un clúster `kind` efímero en 25 segundos para una prueba de integración real.

> **Dudas frecuentes:**
> - *¿`kubeconform` soporta CRDs como Argo CD o Gateway API?* Sí, indicando `-schema-location` hacia el catálogo de CRDs.

#### Ejercicio verificable 3
¿Qué detecta `kubeconform -strict` en CI sin necesitar conexión a un clúster Kubernetes real?

**Respuesta esperada:** Valida tus archivos YAML contra los esquemas oficiales de la API de Kubernetes, atrapando campos mal escritos o tipos inválidos

</details>

> **Hacia dónde vamos:** Ya tienes listo *Estructura Kustomize base + overlay prod y guía de Helm Charts en aurora-k8s* dentro de `~/labs/kubernetes/aurora-k8s`. En el [Módulo 10: NetworkPolicies y GitOps](/curso/kubernetes/10) continuaremos sobre estos mismos archivos para avanzar a **NetworkPolicies (Zero-Trust), observabilidad del clúster y GitOps con Argo CD**.
