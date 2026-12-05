# Módulo 6: Empaquetado y personalización con Helm y Kustomize

> **Tu punto de partida real:** Ya despliegas aplicaciones seguras usando archivos YAML individuales, pero copiar cinco YAMLs por cada entorno (`dev`, `staging`, `prod`) y actualizar etiquetas a mano escala fatal. Aquí dominas los dos estándares reales de gestión de manifiestos en Kubernetes: **Helm** (charts parametrizables, dependencias, hooks y rollback de releases) y **Kustomize** (personalización declarativa por capas `base` + `overlays` sin plantillas).

> **De dónde venimos:** En el [Módulo 5: RBAC y Zero Trust](/curso/kubernetes/5) cerraste *Namespace blindado con ServiceAccount acotado, NetworkPolicy Zero Trust y securityContext no-root*. Ahora abres `~/labs/kubernetes/m6` dentro del proyecto **Tienda Aurora en Kubernetes** para dar el siguiente paso lógico: **Empaquetado y personalización con Helm y Kustomize**.

## Aprende construyendo

### Tema 1: Helm charts desde cero: `Chart.yaml`, `templates` y `values.yaml` · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar qué resuelve **Helm** como gestor de paquetes y plantillas Go para Kubernetes;
- crear un **Helm Chart** limpio desde cero identificando `Chart.yaml`, `values.yaml` y `templates/`;
- renderizar manifiestos localmente sin tocar ningún clúster usando `helm template` y `helm lint`.

> **Antes de seguir:** Igual que `npm` o `pip` empaquetan librerías de código con versiones, **Helm** empaqueta conjuntos completos de manifiestos Kubernetes (Deployment + Service + Ingress + PDB) bajo una única unidad versionada llamada **Chart**.

> **Problema real:** Mantienes doce microservicios casi idénticos donde cada uno tiene sus propios archivos `deployment.yaml`, `service.yaml` y `hpa.yaml` copiados y pegados. Cuando seguridad pide añadir un bloque `securityContext` estándar en toda la empresa, tienes que editar cuarenta archivos a mano en doce repositorios distintos.

> **Modelo mental:** Un **Helm Chart** es una **receta parametrizada** con tres ingredientes:
> - **`Chart.yaml`** es la portada con el nombre del paquete y su versión (`version: 0.1.0`, `appVersion: "1.26"`).
> - **`templates/`** son los esqueletos YAML con huecos (`{{ .Values.replicaCount }}`) que se rellenan dinámicamente.
> - **`values.yaml`** trae los valores por defecto; luego, al instalar o actualizar, pasas un archivo concreto por entorno (`-f values-prod.yaml`) o `--set` puntual para adaptar el mismo chart a `dev`, `staging` o `prod`.

#### Cómo funciona

```mermaid
flowchart LR
  Tpl["templates/*.yaml (plantillas Go)"] --> Engine["Motor Helm (helm template / install)"]
  Val["values.yaml + -f values-prod.yaml"] -->|"Inyecta valores"| Engine
  Engine -->|"Genera YAML final"| K8s["Clúster Kubernetes (Release v1)"]
```

1. **Validación sin clúster (`helm lint` y `helm template`):** `helm lint` detecta errores de estructura y `helm template` imprime exactamente el YAML final que recibirá Kubernetes.
2. **Release con nombre:** Al instalar (`helm install mi-api ./mi-chart`), Helm crea un objeto **Release** versionado dentro del Namespace para recordar exactamente qué recursos desplegó juntos.
3. **Helper `_helpers.tpl`:** Centraliza nombres seguros (`fullname`) y etiquetas estándar compartidas entre todos los recursos del chart.

#### Glosario del tema
- **Helm Chart:** Paquete estándar de Kubernetes que agrupa plantillas YAML parametrizables (`templates/`), valores por defecto (`values.yaml`) y metadatos (`Chart.yaml`).
- **Release (Helm):** Instancia concreta de un Chart desplegada en un Namespace de Kubernetes con su propio historial de revisiones.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora en Kubernetes** · Carpeta `~/labs/kubernetes/m6` · Archivo/entorno `Chart.yaml` · Estado previo: arrancas limpio en `~/labs/kubernetes/m6` tras completar la preparación inicial del capítulo · Ejecución: `mkdir -p ~/k8s-lab-m6/mi-app-chart/templates && cd ~/k8s-lab-m6/mi-app-chart`.

Crea un Helm chart mínimo limpio desde cero (sin código innecesario), valídalo con `helm lint` y previsualiza el resultado para dos entornos con `helm template`:

```bash
mkdir -p ~/k8s-lab-m6/mi-app-chart/templates && cd ~/k8s-lab-m6/mi-app-chart
cat <<'EOF' > Chart.yaml
apiVersion: v2
name: mi-app
description: Chart didactico minimo para despliegue web
type: application
version: 0.1.0
appVersion: "1.26-alpine"
EOF

cat <<'EOF' > values.yaml
replicaCount: 1
image:
  repository: nginx
  tag: "1.26-alpine"
service:
  port: 80
EOF

cat <<'EOF' > values-prod.yaml
replicaCount: 3
image:
  repository: nginx
  tag: "1.27-alpine"
EOF

cat <<'EOF' > templates/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ .Release.Name }}-web
  labels:
    app.kubernetes.io/name: {{ .Chart.Name }}
    app.kubernetes.io/instance: {{ .Release.Name }}
spec:
  replicas: {{ .Values.replicaCount }}
  selector:
    matchLabels:
      app.kubernetes.io/instance: {{ .Release.Name }}
  template:
    metadata:
      labels:
        app.kubernetes.io/instance: {{ .Release.Name }}
    spec:
      containers:
        - name: web
          image: "{{ .Values.image.repository }}:{{ .Values.image.tag }}"
          ports:
            - containerPort: {{ .Values.service.port }}
EOF

cd ~/k8s-lab-m6
helm lint ./mi-app-chart
helm template demo-prod ./mi-app-chart -f ./mi-app-chart/values-prod.yaml
```

> **Salida esperada:** `helm lint` devuelve `1 chart(s) linted, 0 chart(s) failed`, y `helm template` imprime el Deployment con `name: demo-prod-web`, `replicas: 3` e imagen `nginx:1.27-alpine`.

> **Trampa común:** Pasar valores numéricos o versiones como `tag: 1.26` sin comillas en `values.yaml` o intentar meter lógica de programación compleja dentro de plantillas Go (`if`/`range` anidados 5 niveles): el YAML pierde legibilidad y `helm template` puede interpretar números flotantes erróneos. Mantén las plantillas simples y siempre pon las etiquetas de imagen entre comillas.

> **Si algo falla:**
> - **`helm: command not found`:** Instala Helm v3 (`brew install helm` o script oficial `get-helm-3`).
> - **Error `parse error` en plantilla YAML por indentación:** Revisa que las expresiones `{{ ... }}` que insertan bloques multilínea usen `| nindent N` exacto.

> **Dudas frecuentes:**
> - *¿Dónde guarda Helm el historial de releases en Helm v3?* Directamente dentro del clúster como objetos `Secret` (tipo `helm.sh/release.v1`) en el mismo Namespace del release, sin ningún componente servidor (`Tiller` desapareció en v3).

#### Ejercicio verificable 1
¿Qué comando de Helm te permite renderizar localmente todas las plantillas de un chart con un archivo `values-prod.yaml` para revisar el YAML exacto generado antes de instalar nada en el clúster?

**Respuesta esperada:** helm template
</details>

### Tema 2: Dependencias, hooks, `helm diff` y rollback de releases · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- instalar, actualizar idempotente con **`helm upgrade --install`** y revertir una entrega completa en un solo comando (`helm rollback`);
- declarar dependencias externas en `Chart.yaml` y actualizar `Chart.lock` con `helm dependency update`;
- previsualizar cambios antes de aplicarlos con `--dry-run` (o el plugin `helm diff`) y entender para qué sirven los **Helm Hooks** (como migraciones `pre-upgrade`).

> **Antes de seguir:** Hacer `kubectl rollout undo` revierte únicamente los Pods de un solo Deployment; si una actualización cambió a la vez el ConfigMap, el Ingress, un Service y dos Deployments, solo **`helm rollback`** revierte el paquete completo coordinadamente.

> **Problema real:** Actualizas un chart de terceros en producción con nuevos valores y un ConfigMap modificado. La nueva versión falla en runtime y si corres `kubectl rollout undo` sobre el Deployment, este vuelve al código viejo pero sigue leyendo el ConfigMap nuevo incompatible, agravando la caída.

> **Modelo mental:** Un **Release de Helm** funciona como una **cápsula temporal de transacciones**:
> - La revisión `1` contiene el mapa completo de objetos (Deployment + ConfigMap + Service) de ayer.
> - **`helm upgrade --install mi-api ./chart --atomic --timeout 3m`** despliega la revisión `2`; si algún Pod no llega a `Ready` antes de los 3 minutos, **`--atomic`** deshace automáticamente toda la actualización volviendo a la revisión `1` intacta.
> - Y con **`helm rollback mi-api 1`** puedes volver manualmente en cualquier momento a cualquier revisión pasada del paquete entero.

#### Cómo funciona

```mermaid
flowchart LR
  Up["helm upgrade --install --atomic"] -->|"Pre-upgrade hook (Job)"| Hook["Migración previa"]
  Hook -->|"Aplica revisión 2"| NewRel["Deployment + ConfigMap v2"]
  NewRel -->|"Listo en timeout"| OK["Release v2 DEPLOYED"]
  NewRel -->|"Falla readiness"| Roll["Rollback automático a Release v1"]
```

1. **Comando estándar en CI (`upgrade --install`):** Crea el release si no existe o lo actualiza si ya existe, evitando tener que decidir entre `install` y `upgrade`.
2. **Dependencias fijadas (`Chart.lock`):** Cuando un chart usa un subchart (como Redis), `dependencies:` en `Chart.yaml` y `helm dependency update` fijan las versiones descargadas en `charts/` y `Chart.lock`.
3. **Hooks (`helm.sh/hook`):** Anotaciones en Jobs temporales (por ejemplo `pre-upgrade` o `test`) que corren en momentos exactos del ciclo de vida y luego se limpian con `hook-delete-policy`.

#### Glosario del tema
- **`helm upgrade --install --atomic`:** Comando idempotente que instala o actualiza un release y ejecuta rollback automático completo si los recursos no alcanzan estado sano dentro del `--timeout`.
- **Helm Hook:** Recurso anotado (`"helm.sh/hook": pre-upgrade`) que Helm ejecuta fuera del flujo normal en un instante preciso del ciclo de instalación o actualización.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora en Kubernetes** · Carpeta `~/labs/kubernetes/m6` · Archivo/entorno `Chart.yaml` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/kubernetes/m6` · Ejecución: `cd ~/k8s-lab-m6`.

Instala tu chart `mi-app-chart` en tu clúster local con `helm upgrade --install`, actualiza a `replicaCount=2`, revisa `helm history` y ejecuta un `helm rollback` limpio antes de desinstalar:

```bash
cd ~/k8s-lab-m6
helm upgrade --install mi-web ./mi-app-chart --wait --timeout 60s
helm list
helm upgrade --install mi-web ./mi-app-chart -f ./mi-app-chart/values-prod.yaml --set replicaCount=2 --wait --timeout 60s
helm history mi-web

# Revierte al release completo número 1
helm rollback mi-web 1 --wait
helm get values mi-web
helm uninstall mi-web
```

> **Salida esperada:** `helm history mi-web` muestra revisiones `1`, `2` y `3` (el rollback genera una nueva revisión `3` con el contenido exacto de la `1`), y `helm uninstall mi-web` borra todos los recursos creados por el chart.

> **Trampa común:** Usar `--reuse-values` sin cuidado en `helm upgrade` cuando cambias la versión del chart y el chart nuevo añadió nuevas claves obligatorias en `values.yaml`: puedes conservar valores obsoletos o omitir nuevos defaults. Prefiere pasar explícitamente tus archivos `-f values-<env>.yaml` completos versionados en Git.

> **Si algo falla:**
> - **Un release fallido queda en estado `pending-upgrade` bloqueando futuros intentos:** Usa `helm rollback mi-web <ultima-revision-sana>` o añade `--cleanup-on-fail` en tu próximo `helm upgrade`.

> **Dudas frecuentes:**
> - *¿Para qué sirve el plugin `helm diff upgrade`?* Muestra línea por línea qué atributos concretos de qué objetos Kubernetes van a cambiar antes de ejecutar el `helm upgrade` real (muy usado junto a Helmfile o Argo CD).

#### Ejercicio verificable 2
¿Qué bandera de `helm upgrade` ordena revertir automáticamente el release completo a la revisión anterior sana si los nuevos Pods no quedan listos antes del `--timeout`?

**Respuesta esperada:** --atomic
</details>

### Tema 3: Kustomize sin plantillas: `base`, `overlays` y `kustomization.yaml` · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar la filosofía **sin plantillas** de **Kustomize** (integrado nativamente en `kubectl apply -k` y `kubectl kustomize`);
- estructurar un repositorio limpio con **`base/`** común y **`overlays/dev`**, **`overlays/prod`** mediante parches declarativos;
- generar `ConfigMap` con sufijo hash automático (`configMapGenerator`) para forzar reinicio limpio de Deployments al cambiar configuraciones.

> **Antes de seguir:** No siempre quieres llenar archivos YAML de llaves `{{ if ... }}` difíciles de validar en tu editor; cuando tú mismo eres autor de los manifiestos de tu aplicación, existe un camino más limpio.

> **Problema real:** Un equipo mantiene tres carpetas `dev/`, `staging/` y `prod/` con los mismos 200 líneas de `deployment.yaml` copiadas, cambiando únicamente `replicas: 1` -> `3` y el tag de imagen. Si intentan usar Helm solo para su propia app interna, acaban escribiendo plantillas Go llenas de `nindent` donde el linter YAML ya no entiende el archivo.

> **Modelo mental:** **Kustomize** funciona como **capas transparentes de acetato**:
> - La carpeta **`base/`** contiene YAML 100 % puro y válido de Kubernetes (Deployment + Service comunes).
> - La carpeta **`overlays/prod/`** no copia ese YAML; solo declara un archivo `kustomization.yaml` que dice: *"toma `../../base`, súmale el prefijo `prod-`, sube `replicas` a `3` con este pequeño parche y genera un `ConfigMap` nuevo con hash único"*.

#### Cómo funciona

```mermaid
flowchart LR
  Base["base/ (YAML puro: deployment.yaml + service.yaml)"] --> KDev["overlays/dev/kustomization.yaml (1 réplica)"]
  Base --> KProd["overlays/prod/kustomization.yaml (3 réplicas + patch)"]
  KProd -->|"kubectl kustomize / apply -k"| Out["YAML final válido sin llaves {{ }}"]
```

1. **Integrado en `kubectl`:** No necesitas instalar nada adicional: `kubectl kustomize <dir>` imprime el YAML final y `kubectl apply -k <dir>` lo aplica.
2. **Parches mínimos (*Strategic Merge* / JSON6902):** Un parche de Kustomize para producción suele medir apenas 8 líneas indicando solo lo que cambia (`replicas: 3`, límites de CPU/RAM).
3. **`configMapGenerator` con hash:** Cada vez que cambias una clave en el archivo `.env` del overlay, Kustomize crea un `ConfigMap` con nuevo hash (`app-cfg-7f9b2c`) y actualiza automáticamente el nombre en el Deployment, disparando un `RollingUpdate` limpio sin tener que correr `rollout restart` a mano.

#### Glosario del tema
- **Kustomize:** Herramienta integrada en `kubectl` (`-k`) que personaliza manifiestos YAML puros de Kubernetes por composición de capas (`base` y `overlays`) sin usar sintaxis de plantillas.
- **`configMapGenerator`:** Directiva de `kustomization.yaml` que genera un ConfigMap añadiendo un sufijo hash de contenido para desencadenar despliegues automáticos cuando cambia la configuración.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora en Kubernetes** · Carpeta `~/labs/kubernetes/m6` · Archivo/entorno `kustomization.yaml` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/kubernetes/m6` · Ejecución: `cd ~/k8s-lab-m6/kustomize-lab`.

Crea una estructura limpia `base/` + `overlays/dev` + `overlays/prod`, usa `configMapGenerator` y renderiza ambos entornos con `kubectl kustomize` para comprobar las diferencias sin alterar `base/`:

```bash
mkdir -p ~/k8s-lab-m6/kustomize-lab/base ~/k8s-lab-m6/kustomize-lab/overlays/dev ~/k8s-lab-m6/kustomize-lab/overlays/prod
cd ~/k8s-lab-m6/kustomize-lab

cat <<'EOF' > base/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web-app
spec:
  replicas: 1
  selector:
    matchLabels:
      app: web-app
  template:
    metadata:
      labels:
        app: web-app
    spec:
      containers:
        - name: web
          image: nginx:1.26-alpine
          envFrom:
            - configMapRef:
                name: web-env
EOF

cat <<'EOF' > base/kustomization.yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - deployment.yaml
EOF

cat <<'EOF' > overlays/prod/kustomization.yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namePrefix: prod-
resources:
  - ../../base
configMapGenerator:
  - name: web-env
    literals:
      - APP_ENV=production
      - LOG_LEVEL=warn
patches:
  - target:
      kind: Deployment
      name: web-app
    patch: |-
      - op: replace
        path: /spec/replicas
        value: 3
EOF

kubectl kustomize overlays/prod
```

> **Salida esperada:** `kubectl kustomize overlays/prod` genera un `ConfigMap` llamado `prod-web-env-<hash>` y un `Deployment` llamado `prod-web-app` con `replicas: 3` apuntando exactamente a ese `configMapRef.name` con hash incluido.

> **Trampa común:** Añadir `disableNameSuffixHash: true` en `configMapGenerator` por costumbre: al quitar el hash, pierdes la gran ventaja de Kustomize de forzar un `RollingUpdate` automático cada vez que cambias una variable de configuración.

> **Si algo falla:**
> - **Error `may not add resource with an already registered id`:** Comprueba que no listaste dos veces el mismo archivo o recurso en `resources:` o entre `base` y el `overlay`.

> **Dudas frecuentes:**
> - *¿Cuándo elegir Helm y cuándo elegir Kustomize?* **Helm** brilla para empaquetar software distribuible o instalar terceros (Ingress, Prometheus, Cert-Manager) con versionado de releases; **Kustomize** brilla para gestionar los manifiestos propios de tus microservicios sin mantener plantillas complejas (e incluso puedes combinarlos con `helmCharts` en Kustomize o post-renderers).

#### Ejercicio verificable 3
¿Por qué es tan valioso que `configMapGenerator` de Kustomize añada un sufijo hash aleatorio al nombre del `ConfigMap` generado?

**Respuesta esperada:** Porque al cambiar el contenido del ConfigMap cambia su nombre y actualiza la referencia del Deployment, provocando un RollingUpdate automático para que los Pods reciban la nueva configuración
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra tu práctica de empaquetado verificando:
1. Tu Helm chart pasa `helm lint`, muestra valores por entorno con `helm template` y ejecuta un `helm rollback` limpio.
2. Tu estructura Kustomize `base/` + `overlays/prod` renderiza con `kubectl kustomize overlays/prod` mostrando el `ConfigMap` con hash y `replicas: 3`.
3. No dejas releases de prueba instalados (`helm list` limpio).

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Helm chart empaquetado con rollback verificado y repositorio equivalente en overlays Kustomize* en `~/labs/kubernetes/m6`. En el [Módulo 7: HPA, Ops y GitOps](/curso/kubernetes/7) tomarás exactamente esta base para construir **Autoscaling (HPA), observabilidad de clúster, troubleshooting en producción y GitOps**.
