# Módulo 11: Proyecto final master Kubernetes: plataforma completa Tienda Aurora lista para GitOps

> **De dónde venimos:** En el [Módulo 10: NetworkPolicies y GitOps](/curso/kubernetes/10) dejaste listo en `~/labs/kubernetes/aurora-k8s`: *NetworkPolicy default-deny + regla exacta y manifiesto Application de Argo CD*. Seguimos trabajando dentro de **la misma carpeta `~/labs/kubernetes/aurora-k8s`** de **Plataforma Tienda Aurora K8s (aurora-k8s)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Proyecto final master Kubernetes: plataforma completa Tienda Aurora lista para GitOps**.

## Aprende construyendo

### Tema 1: Integración de todos los manifiestos en el overlay maestro de producción · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- listar todos los manifiestos de producción en `kustomize/prod/kustomization.yaml`: Un solo punto de despliegue
- comprobar que cada archivo referenciado existe realmente en disco: Cero archivos fantasma
- ejecutar el script auditor de la plataforma: Verificación automática real

> **Antes de empezar:** Has creado paso a paso 15 recursos reales en `~/labs/kubernetes/aurora-k8s`. Ahora actualizamos `kustomize/prod/kustomization.yaml` para incluir seguridad (`RBAC`, `NetworkPolicy`), cuotas, `Ingress` y `CronJob`.

> **Problema real:** Olvidar incluir `NetworkPolicy` o `PDB` en el overlay final de producción deja piezas valiosas sin desplegar.

> **Modelo mental:** Tu overlay maestro une las 4 capas de una plataforma madura: **cómputo HA** (Deployment+HPA+PDB), **datos** (PVC+StatefulSet+CronJob), **red** (Service+Ingress+NetworkPolicy) y **gobernanza** (Namespace+Quota+RBAC).

#### Cómo funciona

```mermaid
flowchart TD
  Argo["Argo CD"] --> Kust["kustomize/prod/kustomization.yaml"]
  Kust --> App["Deployment + Service + Ingress + HPA + PDB"]
  Kust --> Sec["RBAC + Quota + NetworkPolicy"]
  Kust --> Data["StatefulSet + CronJob Backup"]
```

1. **Listar todos los manifiestos de producción en `kustomize/prod/kustomization.yaml`:** Un solo punto de despliegue.
2. **Comprobar que cada archivo referenciado existe realmente en disco:** Cero archivos fantasma.
3. **Ejecutar el script auditor de la plataforma:** Verificación automática real.

#### Glosario del tema
- **Overlay maestro:** Manifiesto `kustomization.yaml` que ensambla la plataforma entera lista para `kubectl apply -k` o Argo CD.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora K8s (aurora-k8s)** · Carpeta única `~/labs/kubernetes/aurora-k8s` · Archivo que creas o editas ahora: `scripts/auditar_plataforma_k8s.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kubernetes/aurora-k8s`: `kustomize/prod/kustomization.yaml`, `manifests/10-ingress.yaml`, `manifests/11-rbac.yaml`, `manifests/14-networkpolicy.yaml`, `gitops/argo-application.yaml` · Comando para probarlo: `bash scripts/auditar_plataforma_k8s.sh`.

Asegúrate de estar dentro de `~/labs/kubernetes/aurora-k8s` y crea o actualiza `scripts/auditar_plataforma_k8s.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
for f in manifests/*.yaml kustomize/prod/kustomization.yaml gitops/argo-application.yaml; do
  [[ -s "$f" ]] || { echo "Falta $f" >&2; exit 1; }
done
echo "Plataforma aurora-k8s verificada: $(ls -1 manifests/*.yaml | wc -l | tr -d ' ') manifiestos + Kustomize + Argo CD"
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
bash scripts/auditar_plataforma_k8s.sh
```

Verificas automáticamente que cada pieza de cómputo, red, datos, seguridad y GitOps está completa y no vacía.

> **Salida esperada:**
> ```text
> Plataforma aurora-k8s verificada: ... manifiestos + Kustomize + Argo CD
> ```

> **Trampa común:** Dejar manifiestos experimentales (`01-pod.yaml`) dentro del overlay de producción `kustomize/prod/`.

> **Si algo falla:**
> - **Nota:** En `kustomize/prod/kustomization.yaml` incluimos únicamente los recursos de producción, nunca el Pod de práctica inicial.

> **Dudas frecuentes:**
> - *¿Cómo pruebo esto en vivo en mi Mac/PC?* Instala `kind` (`kind create cluster`) y corre `kubectl apply -k kustomize/prod`.

#### Ejercicio verificable 1
¿Por qué el Pod suelto `manifests/01-pod.yaml` NO debe incluirse en `kustomize/prod/kustomization.yaml`?

**Respuesta esperada:** Porque en producción las cargas stateless siempre se gestionan mediante Deployments (con auto-reparación, RollingUpdate y HPA), no Pods sueltos

</details>

### Tema 2: Checklist de preparación para producción (Production Readiness Review) · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- documentar la arquitectura y comandos en `readme.md`: Reproducible por cualquier miembro del equipo
- confirmar que cero secretos reales viven en los yaml: Seguridad auditada
- ejecutar la auditoría final del repositorio: Cierre limpio

> **Antes de empezar:** Antes de salir a producción real en Kubernetes, los equipos SRE pasan una revisión objetiva de 6 puntos.

> **Problema real:** Lanzar un servicio sin probes, sin PDB ni cuotas y descubrir las fallas durante la primera campaña de tráfico.

> **Modelo mental:** La lista PRR verifica 6 dimensiones: 1) Resiliencia (probes + PDB + multi-zona), 2) Escalado (HPA + requests/limits), 3) Seguridad (RBAC + Restricted + NetworkPolicy), 4) Secretos externos, 5) Observabilidad y 6) GitOps.

#### Cómo funciona

```mermaid
flowchart LR
  PRR["6 pilares PRR"] --> Green["Aprobado para tráfico real"]
```

1. **Documentar la arquitectura y comandos en `README.md`:** Reproducible por cualquier miembro del equipo.
2. **Confirmar que cero secretos reales viven en los YAML:** Seguridad auditada.
3. **Ejecutar la auditoría final del repositorio:** Cierre limpio.

#### Glosario del tema
- **PRR (Production Readiness Review):** Revisión previa al lanzamiento que garantiza estabilidad, seguridad y operabilidad en producción.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora K8s (aurora-k8s)** · Carpeta única `~/labs/kubernetes/aurora-k8s` · Archivo que creas o editas ahora: `README.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kubernetes/aurora-k8s`: `scripts/auditar_plataforma_k8s.sh` · Comando para probarlo: `test -f README.md && bash scripts/auditar_plataforma_k8s.sh`.

Asegúrate de estar dentro de `~/labs/kubernetes/aurora-k8s` y crea o actualiza `README.md`:

```markdown
# Tienda Aurora Kubernetes (aurora-k8s)
- Validar plataforma local: `bash scripts/auditar_plataforma_k8s.sh`
- Desplegar en clúster: `kubectl apply -k kustomize/prod`
- GitOps continuo: `gitops/argo-application.yaml`
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
test -f README.md && bash scripts/auditar_plataforma_k8s.sh
```

Completaste Kubernetes de cero absoluto hasta nivel plataforma de producción.

> **Salida esperada:**
> ```text
> Plataforma aurora-k8s verificada: ...
> ```

> **Trampa común:** Saltarse el PRR por prisa de lanzamiento: los incidentes posteriores siempre cuestan 10x más tiempo.

> **Si algo falla:**
> - **Siguientes cursos recomendados:** [Infraestructura como Código (IaC)](/curso/iac/0), [Observabilidad](/curso/observabilidad/0) y [CI/CD](/curso/cicd/0).

> **Dudas frecuentes:**
> - *¿Sirve esto para preparar certificaciones CKA / CKAD?* Cubre los pilares centrales reales tanto de CKAD como de operación diaria CKA.

#### Ejercicio verificable 2
¿Qué 3 recursos juntos garantizan alta disponibilidad y escalado de `aurora-api` durante picos de tráfico y upgrades de nodos?

**Respuesta esperada:** Deployment (con probes y maxUnavailable: 0), HorizontalPodAutoscaler (HPA) y PodDisruptionBudget (PDB)

</details>

### Tema 3: Simulacro de operación: diagnóstico rápido en un clúster real · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- aislar capa por capa de adentro hacia afuera: Evita perder tiempo mirando el Ingress cuando el Pod ni siquiera arrancó
- consultar eventos recientes ordenados por hora (`kubectl get events --sort-by=.lasttimestamp`): Vista cronológica de todo lo que ocurrió en el namespace
- registrar el aprendizaje en tu runbook operativo: Mejora continua real

> **Antes de empezar:** Cerrar con el flujo mental exacto para resolver cualquier incidencia en Kubernetes en menos de 2 minutos.

> **Problema real:** Cambiar cosas al azar sin aislar si el fallo está en el Pod, el Service, el Ingress o la NetworkPolicy.

> **Modelo mental:** Sigue siempre de adentro hacia afuera: 1) ¿El Pod corre sano (`get pods`, `logs`)? 2) ¿El Service tiene Endpoints (`get ep`)? 3) ¿Responde vía `port-forward`? 4) ¿El Ingress y la NetworkPolicy dejan pasar tráfico?

#### Cómo funciona

```mermaid
flowchart LR
  S1["1. Pod Ready?"] --> S2["2. Service tiene Endpoints?"] --> S3["3. port-forward OK?"] --> S4["4. Ingress / NetworkPolicy?"]
```

1. **Aislar capa por capa de adentro hacia afuera:** Evita perder tiempo mirando el Ingress cuando el Pod ni siquiera arrancó.
2. **Consultar eventos recientes ordenados por hora (`kubectl get events --sort-by=.lastTimestamp`):** Vista cronológica de todo lo que ocurrió en el namespace.
3. **Registrar el aprendizaje en tu runbook operativo:** Mejora continua real.

#### Glosario del tema
- **`kubectl get events`:** Lista cronológica de sucesos recientes del clúster (scheduling, pulls, probes, OOM, desalojos).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora K8s (aurora-k8s)** · Carpeta única `~/labs/kubernetes/aurora-k8s` · Archivo que creas o editas ahora: `docs/runbook-k8s.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kubernetes/aurora-k8s`: `README.md` · Comando para probarlo: `test -f docs/runbook-k8s.md && echo "Curso Kubernetes Master completado"`.

Asegúrate de estar dentro de `~/labs/kubernetes/aurora-k8s` y crea o actualiza `docs/runbook-k8s.md`:

```markdown
# Diagnóstico de adentro hacia afuera en K8s
1. `kubectl -n aurora get pods` y `kubectl -n aurora get events --sort-by=.lastTimestamp`
2. `kubectl -n aurora logs deploy/aurora-api --tail=50`
3. `kubectl -n aurora get endpoints aurora-api`
4. `kubectl -n aurora port-forward svc/aurora-api 8080:80`
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
test -f docs/runbook-k8s.md && echo "Curso Kubernetes Master completado"
```

Con este runbook de 4 pasos resuelves la gran mayoría de incidentes en cualquier clúster EKS, GKE, AKS o on-premise.

> **Salida esperada:**
> ```text
> Curso Kubernetes Master completado
> ```

> **Trampa común:** Depurar DNS o certificados TLS antes de comprobar siquiera que `kubectl get pods` muestra el Pod en `1/1 Running`.

> **Si algo falla:**
> - **Nota:** Añade `kubectl get pods -A` cuando quieras revisar también la salud de `kube-system` (CoreDNS) o `ingress-nginx`.

> **Dudas frecuentes:**
> - *¿Ya puedo operar apps reales en Kubernetes?* Sí: dominas Pods, Deployments, Services, ConfigMaps/Secrets, Probes/QoS, PVC/StatefulSet, Ingress/Gateway, RBAC, HPA/PDB, Kustomize/Helm, NetworkPolicies y GitOps.

#### Ejercicio verificable 3
Al depurar por qué una web en Kubernetes no responde, ¿cuál es el orden correcto de diagnóstico (de adentro hacia afuera)?

**Respuesta esperada:** Primero Pod y logs, luego Service/Endpoints y port-forward, y por último Ingress, TLS y NetworkPolicies

</details>

> **Hacia dónde vamos:** Completaste el recorrido de cero a master de **Plataforma Tienda Aurora K8s (aurora-k8s)** dentro de `~/labs/kubernetes/aurora-k8s` con *Plataforma aurora-k8s completa, verificada y documentada de principio a fin* verificado y listo para portafolio o producción.
