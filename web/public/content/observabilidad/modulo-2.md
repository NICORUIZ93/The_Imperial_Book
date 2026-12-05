# Módulo 2: SRE y plataforma — confiabilidad, incidentes y supply chain

Automatizar despliegues es el comienzo, no el final. Un sistema profesional define qué significa estar sano, limita el riesgo de cambio, conserva procedencia de artefactos y aprende de incidentes. Este módulo conecta DevOps, SRE, seguridad de cadena de suministro y platform engineering mediante evidencia operativa.

## Aprende construyendo

### Tema 1: Confiabilidad es una expectativa cuantificada · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Traducir un recorrido crítico de usuario en un SLI medible expresado como proporción de eventos buenos sobre eventos válidos.
- Calcular el presupuesto de error disponible y consumido a partir de un SLO y su ventana temporal para gobernar la velocidad de cambios.

> **Problema real:** Un equipo mantiene un 99.99 % de disponibilidad en `/health`, pero el flujo real de crear envíos falla el 3 % de las veces por timeouts contra la base de datos; mientras las métricas de infraestructura lucen verdes, los clientes sufren fallos y las discusiones entre producto y operaciones se vuelven subjetivas.

> **Modelo mental:** Un **SLI** mide la experiencia real del usuario (buenos / válidos), el **SLO** fija la meta interna de calidad (p. ej. 99.9 % en 30 días), y el complemento ($1 - \text{SLO} = 0.1\%$) define el **presupuesto de error**: una cuenta bancaria de fallos permitidos que se invierte en innovar y desplegar rápido mientras haya saldo, y se congela para estabilizar cuando se agota.

#### Glosario del tema
- **SLI (*Service Level Indicator*):** Métrica cuantitativa de confiabilidad observada desde la perspectiva del cliente (típicamente $\text{eventos buenos} / \text{eventos válidos}$).
- **SLO (*Service Level Objective*):** Meta objetivo interna para un SLI durante una ventana móvil determinada (p. ej., 99.9 % en 30 días).
- **Presupuesto de error (*Error Budget*):** Margen tolerable de incumplimiento ($1 - \text{SLO}$) que alinea a desarrollo y operaciones para equilibrar velocidad de entrega y estabilidad.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    V["viaje de usuario\n(crear envío → confirmado)"] --> SLI["SLI (proporción buenos/válidos)"]
    SLI --> SLO["SLO + ventana (99.9% mensual)"]
    SLO --> P["presupuesto de error"]
    P -->|"sano"| INN["innovar, aceptar más riesgo"]
    P -->|"agotado"| EST["estabilizar, congelar cambios riesgosos"]
```

Medir la confiabilidad exige traducir un viaje crítico del usuario (`/envios`) en un **SLI** calculado en PromQL como proporción de eventos buenos (`code=~"2.."`) sobre válidos. Al fijar un **SLO** sobre una ventana móvil (99.9 % mensual), el margen `1 - SLO` define el **presupuesto de error** que `sli.sh` cuantifica: mientras haya saldo, el equipo innova y asume riesgo; si se agota, congela cambios riesgosos para estabilizar, eliminando debates subjetivos y la falsa calma de un `/health` en verde.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```promql
sum(rate(http_requests_total{route="/envios",code=~"2.."}[5m]))
/
sum(rate(http_requests_total{route="/envios"}[5m]))
```

```bash
mkdir -p ejemplo-slo && cd ejemplo-slo
```

Crea `sli.sh`. `awk` hace las cuentas con decimales:

```bash
#!/usr/bin/env bash
# sli.sh — SLI, presupuesto de error y cuánto se ha consumido
validos=1000000
buenos=999450
slo=0.999
awk -v v="$validos" -v b="$buenos" -v slo="$slo" 'BEGIN {
  presupuesto = v * (1 - slo); consumido = v - b
  printf "SLI: %.4f%%\n", b / v * 100
  printf "Presupuesto: %.0f eventos\n", presupuesto
  if (consumido > presupuesto) { print "presupuesto de error agotado: congelar cambios riesgosos"; exit 1 }
  printf "Consumido: %.0f (%.1f%% del presupuesto)\n", consumido, consumido / presupuesto * 100
}'
```

```bash
chmod +x sli.sh
./sli.sh
```

```text
SLI: 99.9450%
Presupuesto: 1000 eventos
Consumido: 550 (55.0% del presupuesto)
```

> **Trampa común:** Incluir errores del cliente (`4xx` como `400 Bad Request` o `404`) dentro de los fallos del servidor al calcular el SLI, o excluir el endpoint principal detrás de un `/health` sintético: terminas activando congelamiento de despliegues por culpa de entradas inválidas de usuarios o ignorando caídas reales.

#### Ejercicio verificable 1
En `sli.sh`, con `validos=1000000`, `buenos=999450` y `slo=0.999`, ¿cuántos eventos malos adicionales podría sufrir la API antes de que el script imprima `"presupuesto de error agotado: congelar cambios riesgosos"` y termine con `exit 1`?

**Respuesta esperada:** El presupuesto total es $1{,}000{,}000 \times (1 - 0.999) = 1{,}000$ eventos y ya se consumieron $550$, por lo que quedan $450$ eventos disponibles antes de agotar el presupuesto.

</details>

### Tema 2: Una alerta debe conducir a una acción · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Diseñar alertas basadas en tasa de consumo del presupuesto de error (*burn rate*) en lugar de umbrales arbitrarios de CPU o RAM.
- Estructurar `labels` de baja cardinalidad para enrutamiento y `annotations` descriptivas con enlace obligatorio a un `runbook`.

> **Problema real:** Un ingeniero de guardia recibe 40 alertas nocturnas por "CPU > 80 %" que se resuelven solas y sin impacto real al usuario; tras semanas de fatiga de alertas, ignora una notificación real mientras el servicio quema el 100 % de su presupuesto de error mensual en 2 horas.

> **Modelo mental:** Una alerta paginada (*page*) debe dispararse solo cuando la experiencia del usuario o el presupuesto de error están en riesgo inminente **y** existe una acción humana documentada en un runbook. Separar `labels` (enrutamiento fijo, baja cardinalidad) de `annotations` (texto humano variable y URL del runbook) protege tanto al operador como a Prometheus.

#### Glosario del tema
- **Burn rate (tasa de consumo):** Velocidad a la que se consume el presupuesto de error respecto a una tasa uniforme (un burn rate de `14.4x` agota el presupuesto de 30 días en ~50 horas, o el 2 % en 1 hora).
- **Alta cardinalidad en labels:** Inclusión de valores dinámicos e ilimitados (`user_id`, `request_id`) en etiquetas de métricas o alertas, multiplicando exponencialmente las series temporales en memoria.
- **Runbook:** Guía operativa concisa y accionable vinculada en `annotations` que indica cómo diagnosticar y mitigar esa alerta específica.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    DET[detectar] --> DEC[declarar] --> ROL[roles] --> CON[contener] --> REC[recuperar]
    CON --> TL[timeline] --> AP[aprender] --> ACC[acciones]
```

Una alerta de **burn rate** accionable (`job:slo_errors_per_request:ratio_rate5m > 14.4 * 0.001` con `severity: page` y `annotations.runbook`) activa la cadena de respuesta: primero **detectar**, **declarar** el incidente y asignar **roles** claros para **contener** el impacto y **recuperar** el servicio. En paralelo, desde la contención se construye el `timeline` para **aprender** y derivar **acciones** preventivas. Así cada notificación nocturna conduce a mitigación concreta, evitando la fatiga por alertas de CPU sin runbook.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```yaml
- alert: FastErrorBudgetBurn
  expr: job:slo_errors_per_request:ratio_rate5m > (14.4 * 0.001)
  for: 2m
  labels: { severity: page }
  annotations:
    summary: "La API consume rápidamente su presupuesto de error"
    runbook: "https://runbooks.example/tasks-api/high-burn"
```

```bash
mkdir ejemplo && cd ejemplo
```

```yaml
groups:
  - name: rutaflow-slo
    rules:
      - alert: FastErrorBudgetBurnEnvios
        expr: job:slo_errors_per_request:ratio_rate5m{route="/envios"} > (14.4 * 0.001)
        for: 2m
        labels:
          severity: page
          service: rutaflow-api
        annotations:
          summary: "La API de envíos consume rápidamente su presupuesto de error"
          runbook: "https://runbooks.rutaflow.app/envios-api/high-burn"
```

Crea `verificar_alerta.sh`. `yq` (en un contenedor, sin instalarlo) convierte el YAML a JSON y `jq` revisa cada regla:

```bash
#!/usr/bin/env bash
# verificar_alerta.sh — cada alerta tiene expr, for, severity y runbook, sin labels de alta cardinalidad
set -uo pipefail
doc=$(docker run --rm -v "$PWD":/workdir mikefarah/yq -o=json alerta.yaml)
salida=$(jq -r '
  [.groups[].rules[]] as $reglas
  | "alertas: \($reglas | length)",
    "labels: \([$reglas[].labels // {} | keys[]] | unique | join(", "))",
    "annotations: \([$reglas[].annotations // {} | keys[]] | unique | join(", "))",
    ($reglas[] as $r | ($r.alert // "?") as $n
      | (["alert", "expr", "for"][] | select($r[.] == null) | "fallo: \($n): falta \(.)"),
        (($r.labels // {} | keys) - ["severity", "service", "team"]
          | select(length > 0) | "fallo: \($n): labels de alta cardinalidad \(.)"),
        (select($r.labels.severity == null) | "fallo: \($n): falta labels.severity"),
        (select(($r.annotations.runbook // "") == "") | "fallo: \($n): falta annotations.runbook"),
        (select(($r.expr // "") | contains("ratio_rate5m") | not) | "fallo: \($n): la expresión no mide consumo de presupuesto"))
' <<<"$doc")
echo "$salida"
! grep -q '^fallo:' <<<"$salida"
```

```bash
chmod +x verificar_alerta.sh
./verificar_alerta.sh
```

```text
alertas: 1
labels: service, severity
annotations: runbook, summary
```

Agrega a `labels` un `user_id: "42"` y vuelve a ejecutar: `fallo: FastErrorBudgetBurnEnvios: labels de alta cardinalidad ["user_id"]`.

> **Trampa común:** Colocar detalles variables como la IP de la instancia o el `user_id` dentro de `labels` para que aparezcan en Slack, o crear alertas con `severity: page` sin un `runbook`: generas alertas huérfanas que despiertan a alguien a las 3 AM sin saber qué comprobar ni cómo actuar.

#### Ejercicio verificable 2
En `verificar_alerta.sh`, ¿qué tres condiciones mínimas de calidad operativa exige el script `jq` sobre cada regla de alerta antes de aprobar el YAML?

**Respuesta esperada:** Exige que existan los campos obligatorios `alert`, `expr` y `for`; que `labels` contenga `severity` y únicamente claves permitidas de baja cardinalidad (`severity`, `service`, `team`); que exista `annotations.runbook`; y que `expr` mida consumo de presupuesto (`ratio_rate5m`).

</details>

### Tema 3: Construir una imagen no demuestra de dónde proviene · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Generar un SBOM (*Software Bill of Materials*) con `syft` y verificar firmas *keyless* de imágenes con `cosign`.
- Configurar una política de admisión `ClusterImagePolicy` que restrinja el despliegue únicamente a imágenes firmadas por el workflow OIDC autorizado en GitHub Actions.

> **Problema real:** Un atacante compromete credenciales de Docker Hub o un desarrollador sube manualmente desde su portátil una imagen etiquetada como `:1.0.0` con código sin revisar; el clúster la descarga y ejecuta en producción porque nadie validó su origen criptográfico ni su digest.

> **Modelo mental:** Construir una imagen demuestra que compiló en algún lugar, no quién la construyó ni con qué código. La seguridad de la cadena de suministro (*supply chain*) vincula el **digest inmutable** de la imagen con un **SBOM** (inventario de paquetes), **procedencia** y una **firma criptográfica** emitida por la identidad OIDC del pipeline de CI, verificada en la puerta del clúster antes de admitir el Pod.

#### Glosario del tema
- **SBOM (*Software Bill of Materials*):** Inventario estandarizado (p. ej. CycloneDX o SPDX) de todas las librerías, binarios y dependencias empaquetadas dentro de una imagen o artefacto.
- **Firma *keyless* (Sigstore/Cosign):** Firma de corta duración emitida usando la identidad OIDC del pipeline de CI (Fulcio + Rekor) sin gestionar llaves privadas estáticas de larga vida.
- **`ClusterImagePolicy`:** Recurso de controlador de admisión que rechaza en Kubernetes cualquier imagen cuya firma no coincida con el `issuer` y `subject` autorizados.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    S["source (rutaflow/api)"] --> B["builder confiable\n(GitHub Actions OIDC)"]
    B --> D["digest + SBOM + provenance + signature"]
    D --> POL["policy/admission"]
    POL -->|"firma válida y autorizada"| RT["runtime (deployment.yaml)"]
    POL -->|"firma de origen no autorizado"| REJ["rechazado"]
```

1. El código fuente (`rutaflow/api`) entra a un builder confiable de GitHub Actions autenticado vía OIDC, que publica la imagen por digest `@sha256:...` junto a su **SBOM** (`syft`), procedencia y firma *keyless* con `cosign` (Fulcio).
2. Antes de crear el Pod de `deployment.yaml`, la política `ClusterImagePolicy` comprueba tanto el `issuer` OIDC como el `subject` exacto del workflow autorizado.
3. Solo las imágenes firmadas por ese pipeline llegan a runtime; cualquier imagen subida manualmente desde un portátil o repositorio ajeno se rechaza en admisión.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```bash
syft packages registry.example/tasks@sha256:ABC -o cyclonedx-json > sbom.json
cosign verify \
  --certificate-identity-regexp='github.com/example/tasks/' \
  --certificate-oidc-issuer='https://token.actions.githubusercontent.com' \
  registry.example/tasks@sha256:ABC
```

```bash
mkdir ejemplo && cd ejemplo
```

```yaml
apiVersion: policy.sigstore.dev/v1beta1
kind: ClusterImagePolicy
metadata:
  name: rutaflow-api
spec:
  images:
    - glob: "registry.rutaflow.app/api:*"
  authorities:
    - keyless:
        url: https://fulcio.sigstore.dev
        identities:
          - issuer: https://token.actions.githubusercontent.com
            subject: https://github.com/rutaflow/api/.github/workflows/release.yml@refs/heads/main
```

Crea `verificar_politica.sh`:

```bash
#!/usr/bin/env bash
# verificar_politica.sh — la política limita imágenes y exige identidad keyless del builder autorizado
set -uo pipefail
doc=$(docker run --rm -v "$PWD":/workdir mikefarah/yq -o=json politica.yaml)
salida=$(jq -r '
  (.spec.images // []) as $imagenes
  | [.spec.authorities[]?.keyless.identities[]?] as $ids
  | "imágenes limitadas: \($imagenes | length)",
    "identidades verificadas: \($ids | length)",
    ($ids[] | "issuer: \(.issuer)", "subject: \(.subject // "<sin restricción>")"),
    (select($imagenes | length == 0) | "fallo: la política no limita ninguna imagen"),
    ($ids[] | select(.issuer != "https://token.actions.githubusercontent.com")
      | "fallo: emisor OIDC no es el builder autorizado"),
    ($ids[] | select((.subject // "") | contains("/rutaflow/api/") | not)
      | "fallo: sin subject que limite el repositorio firmante"),
    (select($ids | length == 0) | "fallo: no exige identidad keyless")
' <<<"$doc")
echo "$salida"
! grep -q '^fallo:' <<<"$salida"
```

```bash
chmod +x verificar_politica.sh
./verificar_politica.sh
```

```text
imágenes limitadas: 1
identidades verificadas: 1
issuer: https://token.actions.githubusercontent.com
subject: https://github.com/rutaflow/api/.github/workflows/release.yml@refs/heads/main
```

Borra la línea `subject:` y vuelve a ejecutar: la política aceptaría firmas de cualquier repositorio y el script
termina con `fallo: sin subject que limite el repositorio firmante`.

> **Trampa común:** Validar únicamente `issuer: https://token.actions.githubusercontent.com` sin restringir `subject` al repositorio y workflow exacto: cualquier usuario de GitHub en el mundo podría ejecutar un workflow público en su propia cuenta, firmar una imagen maliciosa con OIDC de GitHub y pasar la validación de admisión.

#### Ejercicio verificable 3
Observa `politica.yaml` y `verificar_politica.sh`: ¿por qué es crítico especificar tanto `issuer` como `subject` en la sección `keyless.identities`, y por qué en `syft` y `cosign verify` se referencia la imagen por `@sha256:ABC` en lugar de por tag?

**Respuesta esperada:** `issuer` identifica al proveedor OIDC (GitHub Actions) mientras que `subject` restringe la autorización al repositorio y workflow específicos (`rutaflow/api/.github/workflows/release.yml@refs/heads/main`); referenciar por `@sha256:` evita ataques *TOCTOU* donde alguien sustituya un tag mutable después de la verificación.

</details>

### Tema 4: Una plataforma interna es un producto con límites · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Implementar políticas declarativas en Rego (OPA) para bloquear despliegues inseguros (como contenedores ejecutándose como `root`) antes de llegar al clúster.
- Comprender el rol de una plataforma interna (*Internal Developer Platform*) que ofrece *golden paths* autoservicio con barandas de seguridad integradas.

> **Problema real:** Un equipo de seguridad revisa manualmente cada Pull Request de Kubernetes durante días buscando contenedores privilegiados o sin límites de recursos, creando cuellos de botella para desarrollo mientras los manifiestos urgentes terminan saltándose la revisión.

> **Modelo mental:** Una plataforma interna es un **producto para desarrolladores** cuyo camino dorado (*golden path*) hace que lo seguro sea también lo más rápido. Las políticas como código (OPA/Rego o Pod Security Admission) actúan como barandas automáticas en CI y en el API server: dejan autonomía total al equipo de producto dentro de límites no negociables.

#### Glosario del tema
- **Golden path:** Plantilla o flujo estándar curado y autoservicio que permite a un desarrollador desplegar un servicio en producción cumpliendo seguridad, observabilidad y CI/CD por defecto.
- **OPA / Rego:** Motor de políticas de propósito general (*Open Policy Agent*) cuyo lenguaje declarativo Rego evalúa documentos JSON/YAML (como manifiestos de Kubernetes) para emitir decisiones de denegación o aprobación.
- **`runAsNonRoot: true`:** Directiva de `securityContext` en Kubernetes que obliga al kubelet a verificar que el proceso del contenedor no arranque con UID `0` (root).

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    EQ["equipo"] --> GP["API/golden path"] --> GIT["Git"] --> REC["reconciler"] --> CL["cluster"]
    GP -.->|"políticas/tests"| CL
    CL -.->|"drift"| REC
    CL -.->|"métricas/feedback"| GP
```

Un equipo de producto despliega cambios entrando por el **golden path** de la plataforma interna, que guarda manifiestos estándar en Git para que el **reconciler** los sincronice con el clúster y corrija cualquier `drift`. En paralelo, políticas declarativas en OPA/Rego (`opa eval` exigiendo `runAsNonRoot: true`) operan como barandas automáticas antes y dentro del clúster, mientras las métricas devuelven feedback al golden path. Esto da autoservicio rápido sin cuellos de botella de revisión manual ni contenedores privilegiados.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p ejemplo-politica && cd ejemplo-politica
```

```rego
package kubernetes.admission

deny[msg] {
  input.kind.kind == "Pod"
  c := input.spec.containers[_]
  not c.securityContext.runAsNonRoot
  msg := sprintf("%s debe ejecutar como non-root", [c.name])
}
```

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: pod-root
spec:
  containers:
    - name: app
      image: nginx:1.30
```

```bash
opa eval -d policy.rego -i pod-root.yaml 'data.kubernetes.admission.deny'
kubectl apply --dry-run=client -f pod-root.yaml
```

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: rutaflow-delivery-api
spec:
  containers:
    - name: app
      image: registry.rutaflow.app/api:1.0.0
      securityContext:
        runAsNonRoot: true
```

> **Trampa común:** Validar solo `c.securityContext.runAsNonRoot` a nivel de contenedor en Rego sin considerar el `spec.securityContext` a nivel de Pod o sin validar `allowPrivilegeEscalation: false`; o esperar a descubrir la violación de política en producción en vez de correr `opa eval` / `conftest` en el pipeline de CI.

#### Ejercicio verificable 4
Observa los dos manifiestos del laboratorio (`pod-root.yaml` y `rutaflow-delivery-api`) frente a la regla `deny[msg]` de `policy.rego`. ¿Qué devuelve `opa eval` para `pod-root.yaml` y qué bloque concreto permite que `rutaflow-delivery-api` pase la evaluación?

**Respuesta esperada:** Para `pod-root.yaml`, `opa eval` devuelve `["app debe ejecutar como non-root"]` porque `c.securityContext.runAsNonRoot` no está definido como verdadero; `rutaflow-delivery-api` pasa la política porque declara explícitamente `securityContext: { runAsNonRoot: true }` dentro del contenedor `app`.

</details>

#### Verificación de versiones y trazabilidad (Kubernetes + OpenTelemetry)

Antes de desplegar un pipeline de observabilidad en equipo, comprueba las versiones activas y la compatibilidad del collector y los manifiestos de seguridad:

```bash
kubectl version --client
kubectl auth can-i get pods -n observabilidad
otelcol-contrib --version
```

Checklist de cierre del módulo:
1. Cada servicio define al menos un SLI cuantificable (latencia p95, tasa de error 5xx) vinculado a un presupuesto de error.
2. Ninguna alerta despierta al equipo de guardia sin enlazar a un runbook ejecutable y verificable.
3. Toda imagen desplegada incluye su digest SHA-256 y bloque `securityContext` con `runAsNonRoot: true`.

#### Proyecto de ampliación recomendado

Instrumenta un microservicio HTTP + cola de mensajes con trazas W3C (`traceparent`), exporta métricas RED hacia OpenTelemetry Collector y valida con una prueba de fallo simulado (inyección de latencia o caída de dependencia) que la alerta se dispara dentro de la ventana esperada sin generar falsos positivos al recuperarse.
