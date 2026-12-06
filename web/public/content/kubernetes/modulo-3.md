# Módulo 3: ConfigMaps, Secrets y configuración desacoplada de la imagen

> **De dónde venimos:** En el [Módulo 2: Services y DNS K8s](/curso/kubernetes/2) dejaste listo en `~/labs/kubernetes/aurora-k8s`: *Service ClusterIP manifests/03-service.yaml enrutando tráfico a aurora-api*. Seguimos trabajando dentro de **la misma carpeta `~/labs/kubernetes/aurora-k8s`** de **Plataforma Tienda Aurora K8s (aurora-k8s)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **ConfigMaps, Secrets y configuración desacoplada de la imagen**.

## Aprende construyendo

### Tema 1: ConfigMaps: inyectar parámetros y archivos de configuración en Pods · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear `manifests/04-configmap.yaml` con variables no sensibles (`app_env`, `log_level`): Nunca pongas contraseñas aquí
- elegir `envfrom` para variables planas o `volumemount` para archivos `.yml`/`.conf`: Los archivos montados incluso se actualizan en vivo tras unos segundos
- recordar que cambios en `envfrom` requieren reiniciar el pod (`kubectl rollout restart`): A diferencia de archivos montados

> **Antes de empezar:** Al igual que en Docker, tu imagen `aurora/api` debe ser idéntica en dev, staging y producción. Cambias comportamiento con un `ConfigMap`.

> **Problema real:** Hornear URLs de entorno dentro de la imagen obliga a recompilar para cada ambiente.

> **Modelo mental:** Un `ConfigMap` es un diccionario clave-valor o conjunto de archivos que Kubernetes enchufa al Pod como variables (`envFrom`) o archivos montados en un volumen.

#### Cómo funciona

```mermaid
flowchart LR
  CM["ConfigMap aurora-config"] -->|"envFrom / volumeMount"| Pod["Pod aurora-api"]
```

1. **Crear `manifests/04-configmap.yaml` con variables no sensibles (`APP_ENV`, `LOG_LEVEL`):** Nunca pongas contraseñas aquí.
2. **Elegir `envFrom` para variables planas o `volumeMount` para archivos `.yml`/`.conf`:** Los archivos montados incluso se actualizan en vivo tras unos segundos.
3. **Recordar que cambios en `envFrom` requieren reiniciar el Pod (`kubectl rollout restart`):** A diferencia de archivos montados.

#### Glosario del tema
- **`ConfigMap`:** Recurso de Kubernetes para almacenar configuración no confidencial separada de las imágenes de contenedor.
- **`envFrom`:** Inyecta todas las claves de un ConfigMap o Secret como variables de entorno del contenedor.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora K8s (aurora-k8s)** · Carpeta única `~/labs/kubernetes/aurora-k8s` · Archivo que creas o editas ahora: `manifests/04-configmap.yaml` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kubernetes/aurora-k8s`: `manifests/00-namespace.yaml` · Comando para probarlo: `test -f manifests/04-configmap.yaml && echo "ConfigMap aurora-config listo"`.

Asegúrate de estar dentro de `~/labs/kubernetes/aurora-k8s` y crea o actualiza `manifests/04-configmap.yaml`:

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: aurora-config
  namespace: aurora
data:
  APP_ENV: "production"
  LOG_LEVEL: "info"
  CATALOGO_TIMEOUT_MS: "1500"
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
test -f manifests/04-configmap.yaml && echo "ConfigMap aurora-config listo"
```

Este ConfigMap centraliza toda la configuración pública de `aurora-api` fuera del código.

> **Salida esperada:**
> ```text
> ConfigMap aurora-config listo
> ```

> **Trampa común:** Esperar que una variable inyectada por `envFrom` cambie en caliente dentro de un Pod ya corriendo: las variables de entorno solo se leen al arrancar el proceso.

> **Si algo falla:**
> - **Forzar recarga limpia:** Usa `kubectl -n aurora rollout restart deployment/aurora-api` o un hash del ConfigMap en las anotaciones de Helm/Kustomize.

> **Dudas frecuentes:**
> - *¿Qué hace `immutable: true` en un ConfigMap?* Impide cambios accidentales y reduce carga sobre el API Server en clústeres grandes.

#### Ejercicio verificable 1
Si modificas una clave de un `ConfigMap` que fue inyectado mediante `envFrom` en tus Pods, ¿se actualiza automáticamente dentro de los procesos ya en ejecución?

**Respuesta esperada:** No: las variables de entorno no cambian en caliente y requieren reiniciar/reemplazar los Pods

</details>

### Tema 2: Secrets en Kubernetes: por qué base64 NO es cifrado y gestión segura · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- nunca commitear manifiestos `secret` reales en git: Sube solo plantillas `.example` o definiciones `ExternalSecret`
- activar cifrado en reposo (*encryptionconfiguration*) en `etcd`: Sin ello, cualquiera con copia de `etcd` lee los secretos
- montar secretos como archivos de solo lectura cuando sea posible: Reduce exposición frente a volcados de `env`

> **Antes de empezar:** Kubernetes tiene el recurso `Secret`, pero un error muy común es creer que porque sus valores están en `base64` ya son seguros para subir a Git.

> **Problema real:** Alguien sube `04-secret.yaml` con `base64` a GitHub y cualquiera ejecuta `base64 -d` en 1 segundo leyendo la contraseña de producción.

> **Modelo mental:** **Base64 es solo codificación, NO cifrado.** En producción los Secrets nunca entran en texto plano a Git: se sincronizan desde Vault / AWS Secrets Manager / GCP Secret Manager con **External Secrets Operator** o se cifran con **Sealed Secrets / SOPS** y se activa *Encryption at Rest* en `etcd`.

#### Cómo funciona

```mermaid
flowchart LR
  Vault["Secret Manager / Vault"] -->|"External Secrets Operator"| K8sSec["Secret K8s (cifrado en etcd)"] --> Pod["Montado :ro en Pod"]
```

1. **Nunca commitear manifiestos `Secret` reales en Git:** Sube solo plantillas `.example` o definiciones `ExternalSecret`.
2. **Activar cifrado en reposo (*EncryptionConfiguration*) en `etcd`:** Sin ello, cualquiera con copia de `etcd` lee los secretos.
3. **Montar secretos como archivos de solo lectura cuando sea posible:** Reduce exposición frente a volcados de `env`.

#### Glosario del tema
- **`Secret`:** Recurso de Kubernetes destinado a datos confidenciales (tokens, contraseñas, certificados TLS).
- **External Secrets Operator:** Controlador estándar que sincroniza secretos desde Vault/AWS/GCP hacia Secrets nativos de Kubernetes sin guardarlos en Git.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora K8s (aurora-k8s)** · Carpeta única `~/labs/kubernetes/aurora-k8s` · Archivo que creas o editas ahora: `docs/gestion-secretos-k8s.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kubernetes/aurora-k8s`: `manifests/04-configmap.yaml` · Comando para probarlo: `test -f docs/gestion-secretos-k8s.md && echo "Guia Secrets K8s lista"`.

Asegúrate de estar dentro de `~/labs/kubernetes/aurora-k8s` y crea o actualiza `docs/gestion-secretos-k8s.md`:

```markdown
# Buenas prácticas de Secrets en Kubernetes
1. Jamás subir `kind: Secret` con valores reales a Git (`base64` se decodifica al instante).
2. Usar **External Secrets Operator** (AWS/GCP/Azure/Vault) o **Sealed Secrets / SOPS**.
3. Restringir lectura de Secrets por RBAC solo al namespace y ServiceAccount exacto.
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
test -f docs/gestion-secretos-k8s.md && echo "Guia Secrets K8s lista"
```

Aplicar External Secrets + RBAC estricto es el estándar de auditoría en empresas reales.

> **Salida esperada:**
> ```text
> Guia Secrets K8s lista
> ```

> **Trampa común:** Dar permiso `get/list secrets` a nivel de clúster (`ClusterRole`) a un ServiceAccount de aplicación.

> **Si algo falla:**
> - **Crear un Secret temporal en local sin guardarlo en archivo:** `kubectl -n aurora create secret generic db-creds --from-literal=password=...`.

> **Dudas frecuentes:**
> - *¿Cómo inyecto secretos sin crear un Secret K8s?* Con el **Secrets Store CSI Driver**, montándolos directo en RAM (`tmpfs`) del Pod.

#### Ejercicio verificable 2
¿Por qué NUNCA debes subir un archivo YAML `kind: Secret` real a Git aunque sus valores aparezcan codificados en `base64`?

**Respuesta esperada:** Porque base64 es una codificación reversible trivial (base64 -d), no cifrado criptográfico

</details>

### Tema 3: Inyección segura en el Deployment y prevención de fugas · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- referenciar `aurora-config` con `configmapref`: Limpio y mantenible
- usar `optional: false` (por defecto) para fallar rápido si falta el configmap: Evita arrancar con configuración incompleta
- usar `subpath` con cuidado: Recuerda que `volumeMounts` con `subPath` NO recibe actualizaciones automáticas de ConfigMap

> **Antes de empezar:** Conectamos `aurora-config` a nuestro Deployment de forma limpia y declarativa.

> **Problema real:** Mezclar 25 variables sueltas copiadas y pegadas en cada Deployment dificulta mantener consistencia.

> **Modelo mental:** `envFrom: [{ configMapRef: { name: aurora-config } }]` conecta todo el diccionario de configuración en 3 líneas legibles.

#### Cómo funciona

```mermaid
flowchart LR
  CM["aurora-config"] --> Dep["Deployment aurora-api"]
  Sec["db-creds (externo)"] --> Dep
```

1. **Referenciar `aurora-config` con `configMapRef`:** Limpio y mantenible.
2. **Usar `optional: false` (por defecto) para fallar rápido si falta el ConfigMap:** Evita arrancar con configuración incompleta.
3. **Usar `subPath` con cuidado:** Recuerda que `volumeMounts` con `subPath` NO recibe actualizaciones automáticas de ConfigMap.

#### Glosario del tema
- **`configMapRef`:** Referencia declarativa desde un Pod hacia un ConfigMap existente.
- **`subPath`:** Monta un único archivo de un volumen sin ocultar el directorio completo, pero desactiva actualizaciones automáticas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora K8s (aurora-k8s)** · Carpeta única `~/labs/kubernetes/aurora-k8s` · Archivo que creas o editas ahora: `docs/subpath-y-envfrom.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kubernetes/aurora-k8s`: `manifests/04-configmap.yaml` · Comando para probarlo: `test -f docs/subpath-y-envfrom.md && echo "Guia envFrom lista"`.

Asegúrate de estar dentro de `~/labs/kubernetes/aurora-k8s` y crea o actualiza `docs/subpath-y-envfrom.md`:

```markdown
# Detalle experto de ConfigMaps
- `envFrom`: ideal para variables de entorno (requiere reiniciar Pod al cambiar).
- `volumeMount` sin `subPath`: actualiza archivos automáticamente.
- `volumeMount` con `subPath`: no se actualiza automáticamente en caliente.
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
test -f docs/subpath-y-envfrom.md && echo "Guia envFrom lista"
```

Conocer esa trampa de `subPath` ahorra horas de depuración cuando cambias un archivo de configuración en Kubernetes.

> **Salida esperada:**
> ```text
> Guia envFrom lista
> ```

> **Trampa común:** Esperar recarga en caliente de un archivo montado con `subPath` tras editar el ConfigMap.

> **Si algo falla:**
> - **Solución:** Monta el directorio completo (ej. `/etc/aurora/config/`) sin `subPath` o usa `rollout restart`.

> **Dudas frecuentes:**
> - *¿Cómo paso un único valor del ConfigMap con otro nombre de variable?* Con `env: - name: MI_VAR valueFrom: configMapKeyRef: ...`.

#### Ejercicio verificable 3
¿Qué limitación tiene montar un archivo de ConfigMap usando `subPath` respecto a montarlo como directorio normal?

**Respuesta esperada:** El archivo montado con subPath no recibe actualizaciones automáticas cuando cambia el ConfigMap

</details>

> **Hacia dónde vamos:** Ya tienes listo *ConfigMap manifests/04-configmap.yaml y estrategia segura de Secrets en aurora-k8s* dentro de `~/labs/kubernetes/aurora-k8s`. En el [Módulo 4: Probes y Recursos](/curso/kubernetes/4) continuaremos sobre estos mismos archivos para avanzar a **Probes (startup, liveness, readiness) y gestión de recursos (requests/limits)**.
