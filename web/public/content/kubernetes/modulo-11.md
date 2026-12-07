# Módulo 11: Proyecto final master Kubernetes: plataforma completa Tienda Aurora lista para GitOps

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Proyecto final master Kubernetes: plataforma completa Tienda Aurora lista para GitOps**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Integración de todos los manifiestos en el overlay maestro de producción**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Proyecto final master Kubernetes: plataforma completa Tienda Aurora lista para GitOps**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Kubernetes funciona bajo un **bucle de reconciliación declarativo**: tú defines el estado deseado en manifiestos YAML (réplicas, sondas de salud, recursos) y los controladores observan continuamente el estado real del clúster para converger hacia él. Los Pods son efímeros por diseño; la estabilidad reside en Services, Deployments y probes bien configuradas. En este módulo aplicas exactamente ese principio al trabajar con **Proyecto final master Kubernetes: plataforma completa Tienda Aurora lista para GitOps**.

**Ficha conceptual (las 5 preguntas clave para Proyecto final master Kubernetes: plataforma completa Tienda Aurora lista para GitOps):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Proyecto final master Kubernetes: plataforma completa Tienda Aurora lista para GitOps** dentro de `kubernetes`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Proyecto final master Kubernetes: plataforma completa Tienda Aurora lista para GitOps** en proyectos de kubernetes. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `kubernetes`. |
| **Por qué se aplica aquí** | Porque dominar **Proyecto final master Kubernetes: plataforma completa Tienda Aurora lista para GitOps** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Proyecto final master Kubernetes: plataforma completa Tienda Aurora lista para GitOps**. |


### Tema 1: Integración de todos los manifiestos en el overlay maestro de producción · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- listar todos los manifiestos de producción en `kustomize/prod/kustomization.yaml`: Un solo punto de despliegue
- comprobar que cada archivo referenciado existe realmente en disco: Cero archivos fantasma
- ejecutar el script auditor de la plataforma: Verificación automática real

**Problema real:** Olvidar incluir `NetworkPolicy` o `PDB` en el overlay final de producción deja piezas valiosas sin desplegar.

**Modelo mental:** Tu overlay maestro une las 4 capas de una plataforma madura: **cómputo HA** (Deployment+HPA+PDB), **datos** (PVC+StatefulSet+CronJob), **red** (Service+Ingress+NetworkPolicy) y **gobernanza** (Namespace+Quota+RBAC).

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

#### Conceptos clave
- **Overlay maestro:** Manifiesto `kustomization.yaml` que ensambla la plataforma entera lista para `kubectl apply -k` o Argo CD.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Plataforma aurora-k8s verificada: ... manifiestos + Kustomize + Argo CD
```

> **Trampa común:** Dejar manifiestos experimentales (`01-pod.yaml`) dentro del overlay de producción `kustomize/prod/`.

**Si algo falla:**
- **Nota:** En `kustomize/prod/kustomization.yaml` incluimos únicamente los recursos de producción, nunca el Pod de práctica inicial.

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

**Problema real:** Lanzar un servicio sin probes, sin PDB ni cuotas y descubrir las fallas durante la primera campaña de tráfico.

**Modelo mental:** La lista PRR verifica 6 dimensiones: 1) Resiliencia (probes + PDB + multi-zona), 2) Escalado (HPA + requests/limits), 3) Seguridad (RBAC + Restricted + NetworkPolicy), 4) Secretos externos, 5) Observabilidad y 6) GitOps.

#### Cómo funciona

```mermaid
flowchart LR
  PRR["6 pilares PRR"] --> Green["Aprobado para tráfico real"]
```

1. **Documentar la arquitectura y comandos en `README.md`:** Reproducible por cualquier miembro del equipo.
2. **Confirmar que cero secretos reales viven en los YAML:** Seguridad auditada.
3. **Ejecutar la auditoría final del repositorio:** Cierre limpio.

#### Conceptos clave
- **PRR (Production Readiness Review):** Revisión previa al lanzamiento que garantiza estabilidad, seguridad y operabilidad en producción.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Plataforma aurora-k8s verificada: ...
```

> **Trampa común:** Saltarse el PRR por prisa de lanzamiento: los incidentes posteriores siempre cuestan 10x más tiempo.

**Si algo falla:**
- **Siguientes cursos recomendados:** [Infraestructura como Código (IaC)](/curso/iac/0), [Observabilidad](/curso/observabilidad/0) y [CI/CD](/curso/cicd/0).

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

**Problema real:** Cambiar cosas al azar sin aislar si el fallo está en el Pod, el Service, el Ingress o la NetworkPolicy.

**Modelo mental:** Sigue siempre de adentro hacia afuera: 1) ¿El Pod corre sano (`get pods`, `logs`)? 2) ¿El Service tiene Endpoints (`get ep`)? 3) ¿Responde vía `port-forward`? 4) ¿El Ingress y la NetworkPolicy dejan pasar tráfico?

#### Cómo funciona

```mermaid
flowchart LR
  S1["1. Pod Ready?"] --> S2["2. Service tiene Endpoints?"] --> S3["3. port-forward OK?"] --> S4["4. Ingress / NetworkPolicy?"]
```

1. **Aislar capa por capa de adentro hacia afuera:** Evita perder tiempo mirando el Ingress cuando el Pod ni siquiera arrancó.
2. **Consultar eventos recientes ordenados por hora (`kubectl get events --sort-by=.lastTimestamp`):** Vista cronológica de todo lo que ocurrió en el namespace.
3. **Registrar el aprendizaje en tu runbook operativo:** Mejora continua real.

#### Conceptos clave
- **`kubectl get events`:** Lista cronológica de sucesos recientes del clúster (scheduling, pulls, probes, OOM, desalojos).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Curso Kubernetes Master completado
```

**Trampa común:** Depurar DNS o certificados TLS antes de comprobar siquiera que `kubectl get pods` muestra el Pod en `1/1 Running`.

**Si algo falla:**
- **Nota:** Añade `kubectl get pods -A` cuando quieras revisar también la salud de `kube-system` (CoreDNS) o `ingress-nginx`.

#### Ejercicio verificable 3
Al depurar por qué una web en Kubernetes no responde, ¿cuál es el orden correcto de diagnóstico (de adentro hacia afuera)?

**Respuesta esperada:** Primero Pod y logs, luego Service/Endpoints y port-forward, y por último Ingress, TLS y NetworkPolicies

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Integración de todos los manifiestos en el overlay maestro de producción**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Proyecto final master Kubernetes: plataforma completa Tienda Aurora lista para GitOps** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Alguien edita manualmente un `Pod` en vivo en lugar de actualizar el manifiesto del `Deployment`. ¿Qué ocurre cuando el pod se reinicia?

#### Procedimiento recomendado antes de programar (Proyecto final master Kubernetes: plataforma completa Tienda Aurora lista para GitOps)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

#### Despliegue integrador en Minikube Multi-Nodo con perfiles

Para validar el proyecto completo en tu equipo o en tu placa ARM64 (como la Orange Pi con `minikube`), levanta un perfil aislado que combine **multi-nodo + Calico + Ingress + Metrics Server**:

```bash
minikube start -p aurora-prod --driver=docker --nodes=2 --cni=calico --cpus=2 --memory=2048
minikube addons enable ingress -p aurora-prod
minikube addons enable metrics-server -p aurora-prod
minikube profile aurora-prod

# Desplegar manifiestos del proyecto y abrir túnel
kubectl apply -f infra/k8s/
minikube tunnel -p aurora-prod
```

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Proyecto final master Kubernetes: plataforma completa Tienda Aurora lista para GitOps** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Proyecto final master Kubernetes: plataforma completa Tienda Aurora lista para GitOps** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Proyecto final master Kubernetes: plataforma completa Tienda Aurora lista para GitOps** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Proyecto final master Kubernetes: plataforma completa Tienda Aurora lista para GitOps** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Proyecto final master Kubernetes: plataforma completa Tienda Aurora lista para GitOps** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Proyecto final master Kubernetes: plataforma completa Tienda Aurora lista para GitOps** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 10](/curso/kubernetes/10) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Completaste todos los módulos de **kubernetes**.
