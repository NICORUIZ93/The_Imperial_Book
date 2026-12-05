# Módulo 4: GitOps declarativo con Kustomize, Argo CD y gestión externa de secretos

> Convierte un repositorio Git en la única fuente de verdad del clúster: gestiona diferencias entre entornos con Kustomize (*base + overlays*), sincroniza cambios automáticamente con Argo CD sin darle credenciales de producción a CI, e inyecta secretos reales mediante External Secrets Operator.

## Aprende construyendo

### Tema 1: Kustomize limpio (`base` y `overlays`) frente a duplicación YAML · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- estructurar manifiestos sin templating textual frágil usando `base/` y `overlays/{dev,prod}/`;
- aplicar parches estratégicos (*Strategic Merge Patch*) para cambiar únicamente réplicas, recursos o imagen por entorno;
- validar la salida renderizada exacta con `kubectl kustomize` antes de hacer merge.

> **Problema real:** mantienes tres copias completas de `deployment.yaml` (`dev/`, `staging/`, `prod/`); alguien añade una variable de entorno crítica en `prod`, olvida copiarla a `staging` y el despliegue falla en producción al no probarse nunca en un entorno equivalente.

> **Modelo mental:** Kustomize funciona por **herencia y parcheo sobre YAML válido**, a diferencia de Helm que interpola texto `{{ }}`. Todo lo común vive una sola vez en `base/`, y cada entorno en `overlays/` declara únicamente su pequeña diferencia (por ejemplo `replicas: 3` e imagen exacta por digest).

#### Cómo funciona

```mermaid
flowchart LR
  Base["base/ (Deployment + Service comunes)"] --> Dev["overlays/dev (1 réplica, debug=true)"]
  Base --> Prod["overlays/prod (3 réplicas, digest sha256)"]
  Dev --> RenderD["kubectl apply -k overlays/dev"]
  Prod --> RenderP["kubectl apply -k overlays/prod"]
```

Desde un único directorio `base/` con el `Deployment` y `Service` comunes en YAML válido, cada entorno en `overlays/dev` y `overlays/prod` declara únicamente sus diferencias en `kustomization.yaml` mediante `patches` e `images`: 1 réplica con `debug=true` en desarrollo frente a 3 réplicas e imagen fijada por digest `sha256` en producción. Al ejecutar `kubectl kustomize` o `kubectl apply -k`, Kustomize compone el manifiesto final sin templating frágil, eliminando copias divergentes entre staging y producción.

#### Glosario del tema
- **Base y Overlay:** patrón de Kustomize donde `base/` contiene los recursos canónicos compartidos y cada directorio `overlays/<entorno>` aplica parches, prefijos o etiquetas específicas.
- **`images` transformer:** directiva nativa de `kustomization.yaml` que permite actualizar la etiqueta o digest de una imagen sin editar el Deployment base.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Organiza la estructura declarativa `base/` + `overlays/prod/` y verifica el YAML final generado en consola:

```yaml
# overlays/prod/kustomization.yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: pagos-prod
resources:
  - ../../base
patches:
  - target:
      kind: Deployment
      name: api
    patch: |-
      - op: replace
        path: /spec/replicas
        value: 3
images:
  - name: ghcr.io/org/api
    newTag: v1.4.2
```

Renderiza localmente antes de commitear:

```bash
kubectl kustomize overlays/prod | less
```

> **Trampa común:** mezclar archivos sueltos con `kubectl apply -f` y Kustomize sin especificar `resources:` explícitos en `kustomization.yaml`, o mutar recursos en vivo con `kubectl edit` rompiendo la paridad con Git.

#### Ejercicio verificable 1
¿Qué comando de `kubectl` renderiza por consola todos los manifiestos resultantes de combinar una base y un overlay Kustomize sin aplicarlos aún al clúster?

**Respuesta esperada:** kubectl kustomize
</details>

### Tema 2: Operación GitOps Pull-based con Argo CD · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- comparar despliegue *Push* desde CI frente a reconciliación *Pull* desde dentro del clúster (Argo CD / Flux);
- definir un recurso `Application` declarando `repoURL`, `targetRevision`, `path` y políticas de `selfHeal`/`prune`;
- ordenar migraciones previas al rollout mediante *Sync Hooks* (`PreSync`) y *Sync Waves*.

> **Problema real:** tu pipeline de GitHub Actions tiene un `kubeconfig` con permisos de administrador del clúster de producción para correr `kubectl apply`; si un PR malicioso o una acción de terceros comprometida corre en CI, tiene llaves totales del clúster desde fuera.

> **Modelo mental:** en GitOps *Pull*, CI solo compila la imagen, ejecuta tests, actualiza el tag en el repositorio de manifiestos y termina. Un controlador **dentro** del propio clúster (Argo CD) observa Git cada minuto, compara estado deseado vs estado real en el API server, aplica cambios y corrige cualquier desviación manual (`drift`).

#### Cómo funciona

```mermaid
flowchart LR
  CI["CI Pipeline (compila y actualiza tag en GitOps repo)"] --> Git["Git Repo (estado deseado)"]
  Argo["Argo CD (dentro del clúster)"] -->|"1. Pull & Diff"| Git
  Argo -->|"2. PreSync Job -> Deployment -> Health"| K8s["Kubernetes API Server"]
```

1. En GitOps *pull-based*, el pipeline de CI compila la imagen, pasa tests y actualiza solo el tag en el repositorio GitOps, sin guardar jamás un `kubeconfig` de producción ni hacer *push* al clúster.
2. **Argo CD**, corriendo dentro del clúster, ejecuta `Pull & Diff` contra Git para detectar diferencias respecto al `kube-apiserver`.
3. Al sincronizar, aplica en orden `PreSync Job -> Deployment -> Health` y corrige *drift* con `selfHeal`/`prune`, eliminando credenciales críticas expuestas en CI y despliegues sin migraciones previas.

#### Glosario del tema
- **Drift (desviación):** diferencia entre el estado declarado en Git y el estado real corriendo en Kubernetes (por ejemplo tras un `kubectl scale` urgente manual).
- **PreSync Hook / Sync Wave:** mecanismo de Argo CD para ejecutar jobs (como migraciones de base de datos) y esperar a que finalicen con éxito antes de desplegar los nuevos Pods de aplicación.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Declara una `Application` de Argo CD con poda (`prune`) y auto-curación ante drift (`selfHeal`):

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: pagos-prod
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/org/infra-gitops.git
    targetRevision: main
    path: apps/pagos/overlays/prod
  destination:
    server: https://kubernetes.default.svc
    namespace: pagos-prod
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
```

> **Trampa común:** usar la misma rama o el mismo commit en GitOps con `targetRevision: HEAD` sin protección de rama ni revisión en producción, o no marcar `prune: true` cuando borras archivos YAML obsoletos dejando servicios huérfanos vivos indefinidamente.

#### Ejercicio verificable 2
En la política `syncPolicy.automated` de una `Application` de Argo CD, ¿qué dos propiedades booleanas garantizan borrar recursos eliminados de Git y revertir cambios manuales hechos por error directo con `kubectl`?

**Respuesta esperada:** prune y selfHeal
</details>

### Tema 3: Secretos seguros en GitOps con External Secrets Operator (ESO) · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar por qué guardar objetos `kind: Secret` codificados en Base64 dentro de Git equivale a guardar contraseñas en texto plano;
- sincronizar credenciales automáticamente desde AWS Secrets Manager, GCP Secret Manager o Vault hacia `Secret` nativos mediante `ExternalSecret`;
- rotar secretos en el proveedor cloud con actualización automática en el clúster (`refreshInterval`).

> **Problema real:** un desarrollador codifica las llaves de Stripe en base64 y las sube como `secret.yaml` al repo privado GitOps; aunque es Base64 y parece opaco en YAML, cualquier copia local del repo permite decodificar `echo ... | base64 -d` al instante y los logs de historial Git las conservan para siempre.

> **Modelo mental:** Git solo guarda un **puntero simbólico** (`ExternalSecret`) que dice: *"trae la clave `/prod/pagos/db_password` desde AWS Secrets Manager cada 1 hora y créala como `Secret` en memoria en el namespace `pagos-prod`"*. Los valores reales nunca pisan el historial de Git.

#### Cómo funciona

```mermaid
flowchart LR
  Git["Git: ExternalSecret (solo nombre de clave, 0 valores)"] --> ESO["External Secrets Operator"]
  Vault["AWS Secrets Manager / Vault"] -->|"Lee credenciales via IAM/IRSA"| ESO
  ESO -->|"Crea y rota"| K8sSec["Kubernetes Secret (en memoria etcd)"]
  K8sSec --> Pod["Pods pagos"]
```

1. Git guarda únicamente un manifiesto `ExternalSecret` con la ruta de la clave (como `prod/pagos/database`) y `refreshInterval`, sin almacenar ningún valor real ni Base64.
2. **External Secrets Operator (ESO)** lee el recurso, se autentica vía IAM/IRSA contra AWS Secrets Manager o Vault mediante `ClusterSecretStore` y obtiene las credenciales vigentes.
3. ESO crea y rota automáticamente el `Secret` nativo en `etcd` para los Pods de `pagos`, evitando filtrar contraseñas trivialmente reversibles en el historial de Git.

#### Glosario del tema
- **Base64:** codificación reversible sin clave secreta pensada para transportar datos binarios en texto, **no** cifrado.
- **`ExternalSecret`:** CRD declarativo que referencia claves almacenadas en un gestor externo (Vault/KMS/Cloud Secrets) para materializar un `Secret` nativo de Kubernetes con rotación periódica.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Escribe el manifiesto `ExternalSecret` que referencia un `SecretStore` conectado vía identidad federada del clúster:

```yaml
apiVersion: external-secrets.io/v1beta1
kind: ExternalSecret
metadata:
  name: pagos-db-credentials
  namespace: pagos-prod
spec:
  refreshInterval: 1h
  secretStoreRef:
    name: aws-secretsmanager
    kind: ClusterSecretStore
  target:
    name: pagos-db-secret
    creationPolicy: Owner
  dataFrom:
    - extract:
        key: prod/pagos/database
```

> **Trampa común:** pensar que un `Secret` estándar de Kubernetes en Base64 está cifrado o olvidar activar *Encryption at Rest* sobre etcd y restricciones RBAC mínimas (`get`/`list` de Secrets solo para los ServiceAccounts que realmente los consumen).

#### Ejercicio verificable 3
Si alguien sube un manifiesto `kind: Secret` con `data.API_KEY: c2VjcmV0bw==` a un repositorio Git, ¿por qué se considera una filtración en texto plano?

**Respuesta esperada:** Porque Base64 no cifra, solo codifica de forma trivialmente reversible|Base64 es reversible sin clave
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Completa la entrega declarativa de producción en tu repositorio GitOps:
- Separa manifiestos comunes en `base/` con parches específicos en `overlays/staging/` y `overlays/prod/` validados con `kubectl kustomize`;
- Define el recurso `Application` con `prune: true` y `selfHeal: true`;
- Reemplaza cualquier `kind: Secret` estático por un manifiesto `ExternalSecret` con `refreshInterval`.
