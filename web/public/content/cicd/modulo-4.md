# Módulo 4: Entornos efímeros, Supply Chain (SLSA/Cosign), monorepos y métricas DORA

> Escala CI/CD para equipos reales: evita pipelines lentos en monorepos ejecutando solo paquetes afectados, despliega entornos temporales automáticos para cada Pull Request, sella tus artefactos con atestación SLSA/Cosign y mide la entrega con métricas DORA.

## Aprende construyendo

### Tema 1: Pipelines incrementales en monorepos y entornos efímeros por PR · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- detectar paquetes modificados en un PR para disparar jobs únicamente donde hubo cambios (`paths-filter` / matriz dinámica);
- levantar entornos efímeros automáticos por rama de PR (`pr-142.preview.dev`) y destruirlos al cerrar el PR;
- diseñar tareas rápidas usando artefactos precompilados y caché remota compartida.

> **Problema real:** un monorepo contiene Frontend, API, Facturación y Docs; cambiar una coma en el README vuelve a compilar imágenes Docker, levantar Postgres y correr la suite E2E de todos los servicios durante 25 minutos, bloqueando todo el equipo.

> **Modelo mental:** un pipeline rápido distingue entre *trabajo proporcional al repositorio completo* y *trabajo proporcional al diff del cambio*. Calculas el grafo de impacto en 3 segundos al arrancar el workflow y construyes una matriz dinámica con únicamente los servicios tocados, mientras creas y limpias entornos temporales ligados al ciclo de vida del PR.

#### Cómo funciona

```mermaid
flowchart LR
  PR["Pull Request abierto / actualizado"] --> Diff["Job 1: Detector de cambios (matriz dinámica)"]
  Diff -->|"solo packages afectados"| Build["Job 2: Test + Preview Image"]
  Build --> Env["Deploy Preview Namespace pr-42"]
  Close["PR cerrado o mergeado"] -->|"Trigger pull_request: closed"| Destroy["Eliminar Namespace pr-42"]
```

Al abrirse o actualizarse un Pull Request, el primer job inspecciona el diff del monorepo y genera una matriz dinámica (`fromJSON`) únicamente con los paquetes modificados, de modo que el segundo job prueba, construye la imagen de vista previa y despliega un **entorno efímero** aislado (`pr-42`). Cuando el PR se fusiona o cierra, el trigger `pull_request: types: [closed]` dispara `cleanup-preview` para eliminar ese namespace. Así reduces los tiempos de CI al alcance real del cambio y evitas acumular recursos cloud huérfanos.

#### Glosario del tema
- **Matriz dinámica (`fromJSON`):** técnica de GitHub Actions / GitLab CI donde un job calcula una lista JSON en runtime y los jobs siguientes expanden runners paralelos solo para esa lista.
- **Entorno efímero (Preview Environment):** despliegue aislado por Pull Request creado automáticamente al abrir el PR y destruido al mergear o cerrar para evitar acumulación de costos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Configura limpieza garantizada de entornos efímeros y ejecución selectiva por ruta modificada en GitHub Actions:

```yaml
on:
  pull_request:
    types: [opened, synchronize, reopened, closed]

jobs:
  preview:
    if: github.event.action != 'closed'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: echo "Desplegando entorno pr-${{ github.event.pull_request.number }}"

  cleanup-preview:
    if: github.event.action == 'closed'
    runs-on: ubuntu-latest
    steps:
      - run: echo "Eliminando namespace pr-${{ github.event.pull_request.number }}"
```

> **Trampa común:** crear entornos efímeros por cada PR sin implementar el job de destrucción en `pull_request: types: [closed]`. En pocas semanas acumulas decenas de bases de datos y pods huérfanos devorando presupuesto cloud.

#### Ejercicio verificable 1
En GitHub Actions, ¿qué evento de webhook debes escuchar obligatoriamente para destruir los recursos cloud temporales apenas un Pull Request se aprueba o se descarta?

**Respuesta esperada:** closed|pull_request: types: [closed]
</details>

### Tema 2: Seguridad de Supply Chain: OIDC cloud, SLSA Provenance y Cosign · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- eliminar claves estáticas `AWS_ACCESS_KEY_ID` de GitHub Secrets autenticando workflows vía federación **OIDC** de corta duración;
- fijar acciones de terceros por **commit SHA completo** en lugar de etiquetas mutables como `@v4`;
- generar procedencia verificable (**SLSA Provenance**) y verificarla antes de desplegar a producción.

> **Problema real:** una acción popular de terceros en GitHub Marketplace sufre secuestro de cuenta y los atacantes sobreescriben la etiqueta `@v2` con código que exfiltra todas las variables de entorno `secrets.*`; además, alguien subió manualmente una imagen local al registro saltándose CI y pasó a producción sin tests.

> **Modelo mental:** no basta con probar tu código: debes probar **qué runner, qué commit exacto y qué pipeline sin intervención manual** construyeron ese artefacto. La federación OIDC da tokens de 15 minutos sin guardar secretos permanentes; fijar SHA congela dependencias de CI; la atestación de procedencia demuestra el origen ante el clúster.

#### Cómo funciona

```mermaid
flowchart LR
  GHA["GitHub Runner (OIDC Token + permissions: id-token: write)"] -->|"Asume Role temporal (15m)"| Cloud["AWS / GCP (sin Access Keys estáticas)"]
  GHA -->|"Construye + atesta origen"| Attest["Artifact + SLSA Provenance"]
  Attest --> Gate["Admission Controller verifica firma y procedencia en Deploy"]
```

1. Con `permissions: id-token: write`, el runner de GitHub Actions intercambia un JWT OIDC por un rol temporal de 15 minutos en AWS o GCP (`aws-actions/configure-aws-credentials`), eliminando llaves estáticas `AWS_ACCESS_KEY_ID` de los secretos.
2. Durante la compilación con acciones fijadas por SHA inmutable, el pipeline genera el artefacto junto a su **SLSA Provenance** firmada que atesta commit, repositorio y builder.
3. Al desplegar, el **Admission Controller** valida firma y procedencia, bloqueando imágenes subidas a mano o alteradas fuera de CI.

#### Glosario del tema
- **Federación OIDC en CI:** intercambio de un token JWT firmado por el proveedor de CI por credenciales efímeras cloud sin almacenar llaves estáticas en secretos del repositorio.
- **SLSA Provenance:** metadato verificable firmado criptográficamente que certifica qué código fuente, repositorio y builder generaron exactamente un binario o imagen OCI.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Configura permisos mínimos en GitHub Actions con token OIDC federado y acción fijada por SHA inmutable:

```yaml
permissions:
  contents: read
  id-token: write
  attestations: write

steps:
  - name: Checkout fijado por commit SHA inmutable
    uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2

  - name: Obtener credenciales temporales sin secretos estáticos
    uses: aws-actions/configure-aws-credentials@e3dd6a429d7300a6a4c196c26e07f411e0342ac8 # v4.0.2
    with:
      role-to-assume: arn:aws:iam::123456789012:role/gha-deploy-prod
      aws-region: us-east-1
```

> **Trampa común:** dejar `permissions: write-all` por defecto o referenciar acciones externas únicamente por rama o etiqueta (`@main` o `@v3`). Si el autor externo o un atacante mueve esa etiqueta, todos tus pipelines siguientes ejecutarán el código alterado en la siguiente corrida.

#### Ejercicio verificable 2
Para autenticar GitHub Actions contra AWS o GCP con credenciales efímeras sin guardar Access Keys estáticas en GitHub Secrets, ¿qué permiso OIDC debes habilitar en `permissions:` del workflow?

**Respuesta esperada:** id-token: write
</details>

### Tema 3: Métricas DORA reales y mejora continua de entrega · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- medir exactamente las 4 métricas DORA (**Deployment Frequency**, **Lead Time for Changes**, **Change Failure Rate**, **MTTR**) evitando métricas de vanidad;
- detectar cuellos de botella entre tiempo de revisión manual, pipeline lento y lotes demasiado grandes;
- balancear velocidad (DF/LT) con estabilidad (CFR/MTTR) mediante despliegues pequeños y frecuentes.

> **Problema real:** el equipo mide "líneas de código por semana" y "porcentaje de cobertura 95 %"; mientras tanto, desplegar un bugfix sencillo tarda 6 días entre aprobación manual de comités, merges masivos y fallos cada viernes.

> **Modelo mental:** velocidad y estabilidad no son opuestas: los equipos de élite despliegan cambios **más pequeños** (menos riesgo por cambio), con mayor frecuencia, los verifican automáticamente y tienen rollback instantáneo. Las 4 métricas DORA miden el equilibrio completo de tu sistema de entrega.

#### Cómo funciona

```mermaid
flowchart LR
  Commit["Commit hecho"] -->|"Lead Time for Changes"| Prod["Deploy en Producción (Deployment Frequency)"]
  Prod -->|"¿Requirió hotfix/rollback?"| CFR["Change Failure Rate (%)"]
  CFR -->|"Tiempo hasta restaurar"| MTTR["Mean Time to Restore"]
```

Desde que un commit entra al repositorio hasta que corre en producción se miden **Lead Time for Changes** y la cadencia de entregas (**Deployment Frequency**), calculados sobre eventos `EventoDeploy` reales con `resumirDora`. Cada despliegue que provoca degradación y exige rollback o hotfix alimenta el **Change Failure Rate (CFR)**, mientras el lapso hasta restaurar el servicio define el **MTTR**. Medir las cuatro juntas expone cuellos de botella operativos y evita optimizar velocidad a costa de estabilidad o métricas de vanidad.

#### Glosario del tema
- **Lead Time for Changes:** tiempo transcurrido desde que un commit entra al repositorio hasta que corre con éxito en producción.
- **Change Failure Rate (CFR):** porcentaje de despliegues a producción que provocan una degradación y requieren remediación inmediata (rollback o hotfix).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Calcula las métricas clave sobre eventos reales de despliegue en CI sin inflar artificios:

```ts
export interface EventoDeploy {
  commitTimestampMs: number;
  deployTimestampMs: number;
  falloEnProd: boolean;
  recuperacionTimestampMs?: number;
}

export function resumirDora(eventos: EventoDeploy[]) {
  const leadTimesMin = eventos.map((e) => (e.deployTimestampMs - e.commitTimestampMs) / 60_000);
  const fallidos = eventos.filter((e) => e.falloEnProd);
  const cfr = eventos.length ? (fallidos.length / eventos.length) * 100 : 0;
  return {
    totalDeploys: eventos.length,
    leadTimePromedioMin: Number((leadTimesMin.reduce((a, b) => a + b, 0) / Math.max(1, eventos.length)).toFixed(1)),
    changeFailureRatePct: Number(cfr.toFixed(1)),
  };
}
```

> **Trampa común:** usar métricas DORA para comparar o castigar equipos entre sí (en cuyo caso empiezan a fragmentar commits artificiales para inflar *Deployment Frequency*). Úsalas exclusivamente para detectar tus propios cuellos de botella (por ejemplo PRs que esperan 3 días sin revisión).

#### Ejercicio verificable 3
Si de 20 despliegues realizados en el mes, 3 causaron degradación y obligaron a ejecutar un rollback o hotfix inmediato, ¿cuál es el *Change Failure Rate* (CFR)?

**Respuesta esperada:** 15 %|15%
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Completa la evolución profesional del track CI/CD:
- Configura un workflow de Pull Request con matriz por rutas modificadas, entorno efímero y limpieza obligatoria al `closed`;
- Migra credenciales estáticas a `id-token: write` (OIDC) fijando todas las GitHub Actions externas por SHA completo;
- Registra marcas temporales de `deploy` para calcular *Lead Time* y *CFR* reales de tu proyecto.
