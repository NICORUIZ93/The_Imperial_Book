# Módulo 6: GitOps, entregas progresivas y métricas DORA

> **Tu punto de partida real:** Ya despliegas código con estrategias Blue-Green, Canary y Feature Flags. El siguiente salto arquitectónico es **desacoplar CI de CD** mediante **GitOps Pull-based**, automatizar la promoción o reversión de canarios leyendo métricas en tiempo real con **Argo Rollouts**, y medir si todo tu sistema de entrega mejora objetivamente usando las **4 métricas DORA**.

> **De dónde venimos:** En el [Módulo 5: Despliegues y Flags](/curso/cicd/5) cerraste *Estrategia de entrega gradual documentada con Canary, Blue-Green y feature flag operativo*. Ahora abres `~/labs/cicd/m6` dentro del proyecto **Pipeline de la API** para dar el siguiente paso lógico: **GitOps, entregas progresivas y métricas DORA**.

## Aprende construyendo

### Tema 1: Separar CI (artefacto) de CD (reconciliación GitOps Pull) · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- trazar la frontera exacta de responsabilidades entre **CI** (compilar, probar, escanear, publicar imagen y actualizar tag en repo GitOps) y **CD** (reconciliar en el clúster vía Argo CD o Flux);
- explicar por qué eliminar credenciales `kubeconfig` de GitHub Actions/Jenkins reduce drásticamente el riesgo de seguridad;
- diseñar una estructura de repositorios separada (`app-repo` vs `gitops-repo`) evitando bucles infinitos de CI.

> **Antes de seguir:** Que el mismo script de GitHub Actions que corre `npm test` tenga además permisos de administrador para modificar todo tu clúster Kubernetes de producción viola la separación de privilegios.

> **Problema real:** Un repositorio mezcla código fuente y despliegue en un solo workflow `push -> kubectl apply`. Si alguien compromete una dependencia `npm` durante `npm test` en un runner de CI, el atacante lee las variables de entorno del runner, roba el `kubeconfig` de producción y toma control total del clúster. Además, si quieres auditar qué corría ayer en producción a las 14:00, el historial de logs de CI ya caducó.

> **Modelo mental:** Divide tu plataforma en dos carriles independientes comunicados únicamente por un **contrato en Git**:
> - **Carril CI (Fábrica):** Toma el código fuente, corre pruebas/SBOM, publica la imagen inmutable `@sha256:...` en el registro OCI y abre un commit (o PR) actualizando únicamente esa referencia en el **repositorio GitOps**.
> - **Carril CD (Operador interno):** **Argo CD** o **Flux**, viviendo *dentro* del clúster con acceso solo-lectura al repositorio GitOps, detecta ese commit nuevo y actualiza los Pods dentro del clúster. Todo cambio en producción queda registrado como un commit auditable en Git (`git revert` = rollback total).

#### Cómo funciona

```mermaid
flowchart LR
  AppRepo["Repo App (código)"] -->|"CI: Test + Build OCI @sha256"| Reg["Registry OCI"]
  AppRepo -->|"CI: Actualiza tag en GitOps"| GitOpsRepo["Repo GitOps (overlays/prod)"]
  Argo["Argo CD dentro del clúster"] -->|"Pull continuo (sin kubeconfig en CI)"| GitOpsRepo
  Argo -->|"Reconcilia"| K8s["Clúster Producción"]
```

1. **Dos repositorios (o ramas claramente aisladas):** Mantener `app-repo` separado de `infra-gitops` evita que un commit en `infra-gitops` vuelva a disparar innecesariamente la compilación de toda la app (evitando bucles infinitos de CI).
2. **Actualización limpia por commit SHA/digest:** En lugar de usar `:latest`, el job final de CI ejecuta `kustomize edit set image mi-api=ghcr.io/org/api@sha256:...` y hace push o abre PR sobre `infra-gitops`.
3. **Auditoría instantánea:** `git log overlays/prod/` en el repo GitOps responde exactamente quién, cuándo y qué digest `@sha256` pasó a producción durante los últimos doce meses.

#### Glosario del tema
- **Separación CI / CD en GitOps:** Arquitectura donde CI termina al publicar un artefacto firmado y proponer el cambio de versión en el repositorio GitOps, mientras un controlador Pull dentro del clúster ejecuta el despliegue real.
- **`kustomize edit set image`:** Subcomando CLI automatizable en CI para actualizar únicamente la etiqueta o digest de imagen en `kustomization.yaml` sin tocar manualmente archivos YAML con `sed`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline de la API** · Carpeta `~/labs/cicd/m6` · Archivo/entorno `kustomization.yaml` · Estado previo: arrancas limpio en `~/labs/cicd/m6` tras completar la preparación inicial del capítulo · Ejecución: `mkdir -p ~/cicd-lab-m6/gitops-sim/overlays/prod && cd ~/cicd-lab-m6/gitops-sim`.

Escribe el job final de cierre CI que actualiza de forma segura e idempotente el digest de imagen dentro de un repositorio GitOps usando `kustomize edit set image` sin requerir ningún `kubeconfig` ni acceso de red al clúster:

```bash
mkdir -p ~/cicd-lab-m6/gitops-sim/overlays/prod && cd ~/cicd-lab-m6/gitops-sim
cat <<'EOF' > overlays/prod/kustomization.yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - deployment.yaml
images:
  - name: ghcr.io/org/api
    newTag: "v1.0.0"
EOF

cat <<'EOF' > overlays/prod/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  replicas: 2
  selector:
    matchLabels: { app: api }
  template:
    metadata:
      labels: { app: api }
    spec:
      containers:
        - name: api
          image: ghcr.io/org/api:v1.0.0
EOF

# Simulación del paso CI que fija el nuevo digest sin tocar el clúster
NUEVO_DIGEST="sha256:4b2d9a1c3f8e00112233445566778899aabbccddeeff00112233445566778899"
(cd overlays/prod && kubectl kustomize . | grep image: || true)

# Actualización limpia con kustomize (o yq)
(cd overlays/prod && (command -v kustomize >/dev/null && kustomize edit set image "ghcr.io/org/api@${NUEVO_DIGEST}" || \
  sed -i.bak "s|newTag:.*|digest: \"${NUEVO_DIGEST}\"|" kustomization.yaml))

cat overlays/prod/kustomization.yaml
```

> **Salida esperada:** `kustomization.yaml` queda actualizado limpiamente apuntando al digest exacto `sha256:4b2d9a...`; en cuanto CI hace `git push` (o abre PR) en el repo GitOps, Argo CD sincroniza la actualización dentro del clúster sin que CI conozca ni la IP del clúster.

> **Trampa común:** Guardar en el mismo repositorio y misma rama tanto el código como los manifiestos de despliegue sin filtrar `paths-ignore: ['deploy/**']`: CI actualiza el tag en `deploy/`, hace `git push`, y ese push dispara otro workflow CI que vuelve a compilar y volver a hacer `git push` en bucle infinito.

> **Si algo falla:**
> - **Dos merges seguidos en `main` producen un conflicto `non-fast-forward` al hacer push al repo GitOps:** En el paso de actualización GitOps, añade `concurrency: group: gitops-update` en GitHub Actions o haz `git pull --rebase` antes del `push` (o deja que CI abra un Pull Request automático con `peter-evans/create-pull-request`).

> **Dudas frecuentes:**
> - *¿Argo CD Image Updater puede automatizar este paso sin escribir scripts en CI?* Sí: Argo CD Image Updater observa el registro OCI y actualiza él mismo el repositorio GitOps cuando aparece un nuevo tag SemVer, aunque hacerlo explícito desde CI te da control exacto de qué commit pasó las pruebas antes de actualizar.

#### Ejercicio verificable 1
¿Por qué la arquitectura GitOps Pull-based mejora drásticamente la seguridad de CI respecto a usar `kubectl apply` directo desde GitHub Actions o GitLab CI?

**Respuesta esperada:** Porque el pipeline de CI no necesita guardar credenciales kubeconfig ni acceso de red de escritura hacia el clúster de producción; solo actualiza el repositorio GitOps
</details>

### Tema 2: Entregas progresivas con `Argo Rollouts` y análisis de métricas · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar qué añade **`Argo Rollouts`** por encima de un `Deployment` nativo de Kubernetes (pasos `setWeight`, `pause`, integración con Ingress/Mesh y análisis automático);
- declarar un objeto **`Rollout`** combinado con una **`AnalysisTemplate`** consultando métricas Prometheus;
- automatizar la **promoción** o el **aborto y reversión** sin intervención humana.

> **Antes de seguir:** Un `Deployment` tradicional de Kubernetes solo conoce dos estados: todo arriba o todo abajo; no sabe detenerse automáticamente en `10 %` de tráfico, esperar 5 minutos, consultar a Prometheus si subieron los errores `500` y decidir por sí mismo si avanza a `50 %` o aborta.

> **Problema real:** Configuras manualmente un Canary con dos archivos Ingress: despliegas `v2` al `10 %`, te pones una alarma en el móvil para mirar Grafana dentro de 10 minutos y subirlo al `50 %`, pero te entra una llamada urgente, te olvidas o miras mal la gráfica de errores y terminas promoviendo una versión defectuosa al `100 %`.

> **Modelo mental:** **`Argo Rollouts`** sustituye el `kind: Deployment` por un **`kind: Rollout`** que actúa como **piloto automático quirúrgico**:
> - Traza un plan por etapas: *"Pon `10 %` en `v2` -> espera 5 minutos analizando el `AnalysisTemplate` -> si la tasa de éxito en Prometheus es `>= 99 %`, sube a `50 %` -> analiza de nuevo -> sube a `100 %`"*.
> - Si en cualquier medición la tasa de éxito cae por debajo del `99 %`, **aborta solo** y devuelve el `100 %` del tráfico a `v1` inmediatamente mientras duermes tranquilo.

#### Cómo funciona

```mermaid
flowchart LR
  Rollout["kind: Rollout (Argo Rollouts)"] -->|"Paso 1: setWeight 10%"| Pause["Pausa 5m + AnalysisRun"]
  Pause -->|"Consulta PromQL cada 1m"| Prom["Prometheus (success_rate >= 0.99?)"]
  Prom -->|"Éxito continuo"| Next["Sube 50% -> 100%"]
  Prom -->|"Falla umbral"| Abort["Abort automático -> 100% estable v1"]
```

1. **Compatibilidad directa:** La estructura `spec.template` de un `Rollout` es idéntica a la de un `Deployment`, añadiendo la sección `spec.strategy.canary.steps`.
2. **`AnalysisTemplate` desacoplado:** Define consultas parametrizadas (Prometheus, Datadog, Webhooks o Jobs de pruebas smoke) reutilizables entre todos los microservicios del equipo.
3. **Interfaz y CLI (`kubectl argo rollouts`):** Con `kubectl argo rollouts get rollout <nombre> --watch` ves en tiempo real el porcentaje actual, las revisiones y el resultado exacto de cada medición.

#### Glosario del tema
- **Argo Rollouts:** Controlador de Kubernetes de código abierto que habilita estrategias avanzadas de entrega progresiva (Canary ponderado, Blue-Green con pre-análisis) mediante el CRD `Rollout`.
- **`AnalysisTemplate`:** Recurso declarativo de Argo Rollouts que define qué métricas o pruebas verificar y qué expresión matemática (`successCondition`) determina si un despliegue progresivo avanza o se revierte.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline de la API** · Carpeta `~/labs/cicd/m6` · Archivo/entorno terminal en `~/labs/cicd/m6` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/cicd/m6` · Ejecución: `mkdir -p ~/cicd-lab-m6/argo-rollouts && cd ~/cicd-lab-m6/argo-rollouts`.

Escribe la pareja completa `AnalysisTemplate` + `Rollout` con etapas `10 % -> pausa 2m -> análisis Prometheus -> 50 % -> 100 %` y verifica sus campos clave:

```bash
mkdir -p ~/cicd-lab-m6/argo-rollouts && cd ~/cicd-lab-m6/argo-rollouts
cat <<'EOF' > rollout-canary.yaml
apiVersion: argoproj.io/v1alpha1
kind: AnalysisTemplate
metadata:
  name: tasa-exito-http
spec:
  args:
    - name: service-name
  metrics:
    - name: tasa-exito-5xx
      interval: 30s
      count: 4
      successCondition: result[0] >= 0.99
      failureLimit: 1
      provider:
        prometheus:
          address: http://prometheus-operated.monitoring:9090
          query: |
            sum(rate(http_requests_total{service="{{args.service-name}}",status!~"5.."}[2m])) /
            sum(rate(http_requests_total{service="{{args.service-name}}"}[2m]))
---
apiVersion: argoproj.io/v1alpha1
kind: Rollout
metadata:
  name: tienda-api
spec:
  replicas: 4
  revisionHistoryLimit: 3
  selector:
    matchLabels:
      app: tienda-api
  template:
    metadata:
      labels:
        app: tienda-api
    spec:
      containers:
        - name: api
          image: ghcr.io/org/api:1.2.0
          ports:
            - containerPort: 8080
  strategy:
    canary:
      canaryService: tienda-api-canary
      stableService: tienda-api-estable
      steps:
        - setWeight: 10
        - pause: { duration: 2m }
        - analysis:
            templates:
              - templateName: tasa-exito-http
            args:
              - name: service-name
                value: tienda-api-canary
        - setWeight: 50
        - pause: { duration: 2m }
        - setWeight: 100
EOF

grep -nE "kind:|successCondition:|failureLimit:|setWeight:|templateName:" rollout-canary.yaml
```

> **Salida esperada:** `tasa-exito-http` evalúa cada 30s la proporción de respuestas distintas de `5xx` en Prometheus exigiendo `>= 0.99` (`99 %`), tolerando como máximo `failureLimit: 1`; si falla dos veces seguidas en la fase de `10 %`, Argo Rollouts aborta la entrega automáticamente sin llegar jamás al `50 %`.

> **Trampa común:** Escribir una consulta PromQL sin proteger la división entre cero (`0 / 0 = NaN`) cuando el canario `10 %` acaba de arrancar durante la noche sin casi tráfico real: en Prometheus `NaN >= 0.99` evalúa a `false` y aborta injustamente despliegues sanos. En producción protege el filtro con `>= 0.99 or absent(...)` o asegura tráfico mínimo sintético antes de evaluar.

> **Si algo falla:**
> - **Al usar `Argo CD` junto a `Argo Rollouts`, Argo CD muestra el Rollout en progreso como `Progressing` indefinido si pusiste `pause: {}` sin duración:** Es normal: `pause: {}` sin `duration` indica pausa manual esperando aprobación explícita con `kubectl argo rollouts promote tienda-api`.

> **Dudas frecuentes:**
> - *¿Puedo usar Argo Rollouts en modo Blue-Green también?* Sí: sustituyes `strategy.canary` por `strategy.blueGreen` definiendo `activeService`, `previewService` y opcionalmente `prePromotionAnalysis` (para correr Newman o pruebas de humo contra `previewService` antes de conmutar `activeService`).

#### Ejercicio verificable 2
En un `AnalysisTemplate` de Argo Rollouts, ¿qué campo define la expresión booleana que evalúa la métrica obtenida (por ejemplo `result[0] >= 0.99`) para decidir si la medición fue satisfactoria?

**Respuesta esperada:** successCondition
</details>

### Tema 3: Instrumentación real de las 4 métricas DORA sobre tu pipeline · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- definir con precisión matemática las **4 métricas DORA** (*Deployment Frequency*, *Lead Time for Changes*, *Change Failure Rate*, *Mean Time to Restore*);
- explicar por qué las dos métricas de **velocidad** y las dos de **estabilidad** deben medirse juntas para evitar incentivos perversos;
- calcular las cuatro métricas a partir de eventos reales de commits, despliegues e incidentes.

> **Antes de seguir:** Optimizar un pipeline sin medir sus resultados es adivinar a ciegas; las **métricas DORA** (investigación de *DevOps Research and Assessment*) son el estándar empírico de la industria para evaluar el rendimiento real de entrega de software.

> **Problema real:** La dirección exige al equipo "desplegar el doble de veces por semana". El equipo empieza a partir cada pequeña errata en diez despliegues diarios sin correr suficientes pruebas: la frecuencia sube, pero los incidentes en producción se triplican y pasan todo el fin de semana apagando fuegos.

> **Modelo mental:** Las **4 métricas DORA** funcionan como las cuatro ruedas equilibradas de un coche (dos miden **velocidad** y dos miden **estabilidad**):
> 1. **Deployment Frequency (Velocidad):** ¿Con qué frecuencia entregamos código exitosamente a producción? (Élite: múltiples veces al día bajo demanda).
> 2. **Lead Time for Changes (Velocidad):** Tiempo desde que un commit se fusiona (o se escribe) hasta que corre en producción.
> 3. **Change Failure Rate — CFR (Estabilidad):** Porcentaje de despliegues a producción que provocan un fallo degradado o requieren rollback/hotfix inmediato.
> 4. **Time to Restore Service — MTTR (Estabilidad):** Tiempo medio desde que ocurre un incidente en producción hasta que el servicio vuelve a estar sano.

#### Cómo funciona

```mermaid
flowchart LR
  V1["Deployment Frequency (Frecuencia)"] --> Bal["Equilibrio DORA real"]
  V2["Lead Time for Changes (Commit -> Prod)"] --> Bal
  E1["Change Failure Rate (% despliegues fallidos)"] --> Bal
  E2["MTTR (Tiempo medio de recuperación)"] --> Bal
```

1. **Cómo medir Lead Time sin mentir:** Toma la marca de tiempo de `git log` del último commit incluido en el release (o fecha de merge del PR) y réstala de la marca de tiempo en que el job de despliegue a producción finalizó con éxito.
2. **Cómo medir CFR correctamente:** Divide `(despliegues que generaron incidente/rollback/hotfix) / (total de despliegues a producción)` en el mismo período (por ejemplo últimos 30 días).
3. **Objetivo real de la automatización:** Reducir el tamaño de cada cambio acelera el *Lead Time* y baja el *CFR* (cambios pequeños tienen menos bugs), mientras los rollbacks automáticos desploman el *MTTR* de horas a minutos.

#### Glosario del tema
- **Métricas DORA:** Conjunto de cuatro indicadores empíricos (*Deployment Frequency*, *Lead Time for Changes*, *Change Failure Rate* y *MTTR*) que miden simultáneamente rapidez y confiabilidad de entrega de software.
- **Change Failure Rate (CFR):** Proporción de despliegues a producción que causan fallos visibles para el usuario o requieren reversión/parche de emergencia.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline de la API** · Carpeta `~/labs/cicd/m6` · Archivo/entorno `kustomization.yaml` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/cicd/m6` · Ejecución: `mkdir -p ~/cicd-lab-m6/dora && cd ~/cicd-lab-m6/dora`.

Escribe un calculador automático de las 4 métricas DORA en Node.js leyendo un registro JSON de eventos reales de despliegue e incidentes (como los que emitiría tu webhook de GitHub Actions / Argo CD):

```bash
mkdir -p ~/cicd-lab-m6/dora && cd ~/cicd-lab-m6/dora
cat <<'EOF' > eventos-deploy.json
[
  { "id": "d1", "commitAt": "2026-10-01T09:00:00Z", "deployedAt": "2026-10-01T09:20:00Z", "failed": false, "restoredAt": null },
  { "id": "d2", "commitAt": "2026-10-01T14:00:00Z", "deployedAt": "2026-10-01T14:35:00Z", "failed": true,  "restoredAt": "2026-10-01T14:50:00Z" },
  { "id": "d3", "commitAt": "2026-10-02T10:00:00Z", "deployedAt": "2026-10-02T10:15:00Z", "failed": false, "restoredAt": null },
  { "id": "d4", "commitAt": "2026-10-03T11:00:00Z", "deployedAt": "2026-10-03T11:30:00Z", "failed": false, "restoredAt": null }
]
EOF

cat <<'EOF' > calcular-dora.mjs
import fs from 'node:fs';

const events = JSON.parse(fs.readFileSync('eventos-deploy.json', 'utf8'));
const total = events.length;
const failedEvents = events.filter(e => e.failed);

const leadTimesMin = events.map(e => (new Date(e.deployedAt) - new Date(e.commitAt)) / 60000);
const avgLeadMin = leadTimesMin.reduce((a, b) => a + b, 0) / total;

const cfrPercent = (failedEvents.length / total) * 100;

const restoreMins = failedEvents.map(e => (new Date(e.restoredAt) - new Date(e.deployedAt)) / 60000);
const avgMttrMin = restoreMins.length ? restoreMins.reduce((a, b) => a + b, 0) / restoreMins.length : 0;

console.log(`Deployment Frequency (en ventana de 3 dias): ${(total / 3).toFixed(2)} deploys/dia`);
console.log(`Lead Time for Changes promedio: ${avgLeadMin.toFixed(1)} min`);
console.log(`Change Failure Rate (CFR): ${cfrPercent.toFixed(1)}%`);
console.log(`MTTR promedio: ${avgMttrMin.toFixed(1)} min`);
EOF

node calcular-dora.mjs
```

> **Salida esperada:** Calcula exactamente `1.33 deploys/dia`, `Lead Time promedio: 25.0 min`, `CFR: 25.0%` y `MTTR promedio: 15.0 min` a partir de marcas de tiempo reales sin suposiciones manuales.

> **Trampa común:** Medir "líneas de código por desarrollador" o "cantidad de commits" disfrazándolo de métricas de productividad: solo incentiva código verboso y commits fragmentados sin valor real. Las métricas DORA miden el rendimiento del **sistema socio-técnico completo**, nunca para rankear individuos.

> **Si algo falla:**
> - **El *Lead Time* resulta artificialmente de 2 minutos porque solo mediste desde que arrancó el workflow de deploy hasta que terminó:** Asegúrate de iniciar el cronómetro desde el timestamp del commit o PR abierto/mergeado hasta que el código está sirviendo en producción.

> **Dudas frecuentes:**
> - *¿Qué herramientas open-source capturan métricas DORA automáticamente desde GitHub, GitLab, Jenkins y Jira?* Proyectos como **Apache DevLake** o **Four Keys** recolectan webhooks directamente hacia Grafana/PostgreSQL sin escribir scripts manuales.

#### Ejercicio verificable 3
Si en un mes realizaste 20 despliegues a producción y 2 de ellos provocaron un incidente que requirió rollback o hotfix de emergencia, ¿cuál es exactamente tu *Change Failure Rate (CFR)* en porcentaje?

**Respuesta esperada:** 10%
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra el módulo verificando tu arquitectura GitOps y observabilidad de entrega:
1. Comprueba el flujo CI que actualiza el digest en `kustomization.yaml` sin requerir credenciales del clúster.
2. Revisa tu `Rollout` + `AnalysisTemplate` verificando pasos `setWeight`, `pause` y `successCondition` en Prometheus.
3. Ejecuta `node calcular-dora.mjs` para verificar el cálculo matemático de frecuencia, Lead Time, CFR y MTTR.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Flujo CI->GitOps desacoplado con Argo Rollouts y cálculo automatizado de métricas DORA* en `~/labs/cicd/m6`. En el [Módulo 7: Supply Chain y Rollback](/curso/cicd/7) tomarás exactamente esta base para construir **Seguridad de supply chain (SBOM, OIDC sin secretos estáticos, canary/blue-green y rollback automático)**.
