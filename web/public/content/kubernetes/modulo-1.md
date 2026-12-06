# Módulo 1: ReplicaSets, Deployments y actualizaciones sin tiempo de inactividad

> **De dónde venimos:** En el [Módulo 0: Primeros pasos K8s](/curso/kubernetes/0) dejaste listo en `~/labs/kubernetes/aurora-k8s`: *Carpeta ~/labs/kubernetes/aurora-k8s con tu primer manifiesto Pod validado*. Seguimos trabajando dentro de **la misma carpeta `~/labs/kubernetes/aurora-k8s`** de **Plataforma Tienda Aurora K8s (aurora-k8s)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **ReplicaSets, Deployments y actualizaciones sin tiempo de inactividad**.

## Aprende construyendo

### Tema 1: Cómo un Deployment garantiza réplicas vivas y auto-reparación · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- hacer coincidir `selector.matchlabels` con `template.metadata.labels`: Si no coinciden, Kubernetes rechaza el manifiesto
- configurar `strategy.type: rollingupdate` con `maxunavailable: 0`: Asegura que nunca baja la capacidad durante un despliegue
- guardar `manifests/02-deployment.yaml` en tu proyecto vivo: Será la base de todos los módulos siguientes

> **Antes de empezar:** En lugar de crear Pods a mano, creas un `Deployment` con `replicas: 2`. Si un Pod o un servidor muere, el controlador crea uno nuevo automáticamente.

> **Problema real:** Borrar un Pod suelto deja el servicio caído hasta que alguien lo recrea manualmente.

> **En palabras sencillas:** El `Deployment` es el gerente de turno: gestiona un `ReplicaSet` que vigila constantemente que haya exactamente 2 Pods con la etiqueta `app: aurora-api` encendidos.

#### Cómo funciona

```mermaid
flowchart LR
  Dep["Deployment (replicas: 2)"] --> RS["ReplicaSet"] --> P1["Pod #1"]
  RS --> P2["Pod #2"]
```

1. **Hacer coincidir `selector.matchLabels` con `template.metadata.labels`:** Si no coinciden, Kubernetes rechaza el manifiesto.
2. **Configurar `strategy.type: RollingUpdate` con `maxUnavailable: 0`:** Asegura que nunca baja la capacidad durante un despliegue.
3. **Guardar `manifests/02-deployment.yaml` en tu proyecto vivo:** Será la base de todos los módulos siguientes.

#### Glosario del tema
- **`Deployment`:** Controlador declarativo que gestiona réplicas de Pods stateless, actualizaciones progresivas y rollbacks.
- **`ReplicaSet`:** Objeto gestionado por el Deployment encargado de mantener el número exacto de réplicas vivas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora K8s (aurora-k8s)** · Carpeta única `~/labs/kubernetes/aurora-k8s` · Archivo que creas o editas ahora: `manifests/02-deployment.yaml` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kubernetes/aurora-k8s`: `manifests/00-namespace.yaml` · Comando para probarlo: `test -f manifests/02-deployment.yaml && echo "Deployment aurora-api listo"`.

Asegúrate de estar dentro de `~/labs/kubernetes/aurora-k8s` y crea o actualiza `manifests/02-deployment.yaml`:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: aurora-api
  namespace: aurora
spec:
  replicas: 2
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  selector:
    matchLabels:
      app: aurora-api
  template:
    metadata:
      labels:
        app: aurora-api
    spec:
      containers:
        - name: api
          image: nginx:1.27-alpine
          ports:
            - containerPort: 80
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
test -f manifests/02-deployment.yaml && echo "Deployment aurora-api listo"
```

Con `maxSurge: 1` y `maxUnavailable: 0`, Kubernetes levanta primero un Pod nuevo sano antes de apagar uno viejo.

> **Salida esperada:**
> ```text
> Deployment aurora-api listo
> ```

> **Trampa común:** Usar `image: aurora/api:latest` en un Deployment: Kubernetes no detecta cambio de texto en el YAML al hacer `apply` y no dispara actualización.

> **Si algo falla:**
> - **Disparar siempre con tag inmutable:** Usa `:1.0.1` o `:sha-90cf765` para despliegues deterministas.

> **Dudas frecuentes:**
> - *¿Para qué sirve `revisionHistoryLimit: 5`?* Limita cuántos ReplicaSets antiguos conserva el Deployment para rollbacks.

#### Ejercicio verificable 1
En un `RollingUpdate`, ¿qué garantiza fijar `maxUnavailable: 0` y `maxSurge: 1`?

**Respuesta esperada:** Que Kubernetes crea y verifica un Pod nuevo antes de terminar uno viejo, evitando reducir la capacidad durante el despliegue

</details>

### Tema 2: Rollout status y rollback instantáneo ante una versión defectuosa · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- vigilar cada despliegue en ci con `kubectl rollout status deployment/aurora-api --timeout=120s`: Falla el pipeline si el despliegue se atasca
- consultar historial con `kubectl rollout history`: Muestra revisiones previas disponibles
- revertir en emergencia con `kubectl rollout undo deployment/aurora-api`: Recuperación inmediata

> **Antes de empezar:** Despliegas la versión `2.0.0`, sube la tasa de errores y necesitas volver a `1.9.0` en 5 segundos.

> **Problema real:** Intentar revertir reconstruyendo desde Git bajo presión de un incidente toma 15 minutos con el sitio caído.

> **En palabras sencillas:** Como el `Deployment` conserva el `ReplicaSet` anterior en espera, `kubectl rollout undo` vuelve a escalar la versión previa en segundos.

#### Cómo funciona

```mermaid
flowchart LR
  V2["Rollout v2 falla"] -->|"kubectl rollout undo"| V1["Vuelve a v1 en segundos"]
```

1. **Vigilar cada despliegue en CI con `kubectl rollout status deployment/aurora-api --timeout=120s`:** Falla el pipeline si el despliegue se atasca.
2. **Consultar historial con `kubectl rollout history`:** Muestra revisiones previas disponibles.
3. **Revertir en emergencia con `kubectl rollout undo deployment/aurora-api`:** Recuperación inmediata.

#### Glosario del tema
- **`kubectl rollout status`:** Espera y reporta si un despliegue progresivo terminó con éxito o falló.
- **`kubectl rollout undo`:** Revierte un Deployment a la revisión anterior (o `--to-revision=N`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora K8s (aurora-k8s)** · Carpeta única `~/labs/kubernetes/aurora-k8s` · Archivo que creas o editas ahora: `docs/rollout-commands.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kubernetes/aurora-k8s`: `manifests/02-deployment.yaml` · Comando para probarlo: `test -f docs/rollout-commands.md && echo "Comandos rollout documentados"`.

Asegúrate de estar dentro de `~/labs/kubernetes/aurora-k8s` y crea o actualiza `docs/rollout-commands.md`:

```markdown
# Ciclo profesional de despliegue y rollback
- Aplicar: `kubectl apply -f manifests/02-deployment.yaml`
- Verificar: `kubectl -n aurora rollout status deployment/aurora-api --timeout=120s`
- Revertir: `kubectl -n aurora rollout undo deployment/aurora-api`
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
test -f docs/rollout-commands.md && echo "Comandos rollout documentados"
```

Combinar `apply` + `rollout status` en CI garantiza que tu despliegue nunca «mienta» diciendo verde cuando los Pods no arrancaron.

> **Salida esperada:**
> ```text
> Comandos rollout documentados
> ```

> **Trampa común:** Cambiar un Deployment sin tener `readinessProbe`: Kubernetes cree que el Pod nuevo está listo al segundo 0 aunque tu app tarde 10 segundos en iniciar.

> **Si algo falla:**
> - **Nota:** En el Módulo 4 añadiremos `readinessProbe` y `startupProbe` reales al Deployment.

> **Dudas frecuentes:**
> - *¿En GitOps (Argo CD) también uso `rollout undo` manual?* En GitOps haces `git revert` del commit de manifiesto para que Git siga siendo la fuente única de verdad.

#### Ejercicio verificable 2
¿Qué comando de `kubectl` espera a que un Deployment termine su RollingUpdate y falla si supera el tiempo límite?

**Respuesta esperada:** kubectl rollout status deployment/<nombre> --timeout=120s

</details>

### Tema 3: Escalado manual y gestión declarativa de múltiples manifiestos · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- aplicar carpetas enteras en orden con `kubectl apply -f manifests/`: Idempotente: solo actualiza lo que cambió
- usar `--dry-run=client` para validar sintaxis antes de tocar el clúster: Cero sorpresas
- conservar toda la infraestructura declarada en git: Base de GitOps

> **Antes de empezar:** Puedes escalar temporalmente con `kubectl scale`, pero en producción profesional el número de réplicas lo gestiona el YAML o un `HorizontalPodAutoscaler` (Módulo 8).

> **Problema real:** Escalar a mano con `kubectl scale --replicas=5` y olvidarlo: en el próximo `kubectl apply`, el YAML vuelve a bajarlo a `2` en pleno pico.

> **En palabras sencillas:** Si usas HPA (autoescalado automático), **omite** el campo `replicas:` del YAML del Deployment para no pelear con el HPA.

#### Cómo funciona

```mermaid
flowchart LR
  Dir["kubectl apply -f manifests/"] --> Cluster["Estado sincronizado desde Git"]
```

1. **Aplicar carpetas enteras en orden con `kubectl apply -f manifests/`:** Idempotente: solo actualiza lo que cambió.
2. **Usar `--dry-run=client` para validar sintaxis antes de tocar el clúster:** Cero sorpresas.
3. **Conservar toda la infraestructura declarada en Git:** Base de GitOps.

#### Glosario del tema
- **`--dry-run=client`:** Valida o genera manifiestos localmente sin modificar el clúster.
- **Idempotencia:** Aplicar el mismo YAML 1 o 10 veces deja exactamente el mismo estado final.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora K8s (aurora-k8s)** · Carpeta única `~/labs/kubernetes/aurora-k8s` · Archivo que creas o editas ahora: `scripts/validar_yaml.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kubernetes/aurora-k8s`: `manifests/02-deployment.yaml` · Comando para probarlo: `bash scripts/validar_yaml.sh`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p scripts
```

**Paso 2 — Escribe `scripts/validar_yaml.sh`** dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
#!/usr/bin/env bash
set -euo pipefail
ls -1 manifests/*.yaml | sort
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
bash scripts/validar_yaml.sh
```

Mantener manifiestos numerados y versionados hace obvio el orden de lectura y aplicación.

> **Salida esperada:**
> ```text
> manifests/00-namespace.yaml
> manifests/01-pod.yaml
> manifests/02-deployment.yaml
> ```

> **Trampa común:** Editar recursos en vivo con `kubectl edit` en producción sin reflejar el cambio en Git.

> **Si algo falla:**
> - **Regla de oro:** Si lo cambiaste en el clúster, cámbialo en Git primero.

> **Dudas frecuentes:**
> - *¿`apply` o `create`?* Siempre `kubectl apply -f`, porque `create` falla si el recurso ya existe.

#### Ejercicio verificable 3
¿Por qué debes omitir el campo `replicas` del YAML de un Deployment cuando gestionas el escalado con un `HorizontalPodAutoscaler`?

**Respuesta esperada:** Para evitar que cada kubectl apply sobrescriba el número actual de réplicas calculado por el HPA

</details>

> **Hacia dónde vamos:** Ya tienes listo *Deployment manifests/02-deployment.yaml con 2 réplicas y RollingUpdate sin caídas* dentro de `~/labs/kubernetes/aurora-k8s`. En el [Módulo 2: Services y DNS K8s](/curso/kubernetes/2) continuaremos sobre estos mismos archivos para avanzar a **Services (ClusterIP, NodePort, LoadBalancer) y DNS interno del clúster**.
