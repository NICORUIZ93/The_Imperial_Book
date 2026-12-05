# Módulo 2: GitHub Actions y GitLab CI en profundidad

> **Tu punto de partida real:** Ya sabes escribir workflows rápidos para un repositorio pequeño. Al crecer a diez o veinte servicios, copiar el mismo YAML de 80 líneas en cada proyecto o ejecutar todo el monorepo tras tocar un solo archivo vuelve insostenible el mantenimiento. Aquí dominas **Composite Actions y Reusable Workflows** en GitHub Actions, **pipelines DAG declarativos (`stages`, `rules`, `needs`)** en GitLab CI, y **filtros inteligentes de rutas para monorepos**.

> **De dónde venimos:** En el [Módulo 1: Caché y artefactos](/curso/cicd/1) cerraste *Pipeline optimizado con caché por hash de lockfile, matriz paralela y artefacto único*. Ahora abres `~/labs/cicd/m2` dentro del proyecto **Pipeline de la API** para dar el siguiente paso lógico: **GitHub Actions y GitLab CI en profundidad**.

## Aprende construyendo

### Tema 1: Reutilización en GitHub Actions: Composite Actions y Reusable Workflows · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir exactamente cuándo crear una **Composite Action** (reutilizar *steps* dentro de un mismo job) frente a un **Reusable Workflow** (`workflow_call`, reutilizar *jobs* completos);
- declarar entradas (`inputs`), salidas (`outputs`) y secretos (`secrets`) de forma limpia en ambos formatos;
- centralizar la lógica común de CI de toda una organización sin duplicar archivos YAML.

> **Antes de seguir:** Copiar y pegar los mismos 15 pasos de setup de Node/Python, caché y escaneo en veinte archivos `.yml` distintos provoca que actualizar una versión implique veinte Pull Requests manuales.

> **Problema real:** Mantienes quince microservicios en GitHub. Un día cambias el formato del linter o actualizas la versión de Node en CI; tienes que editar manualmente los quince repositorios, y tres equipos siguen usando la configuración vieja rota durante meses.

> **Modelo mental:** Piensa en dos niveles de modularización iguales a funciones frente a pipelines enteros:
> - Una **Composite Action** (`action.yml` con `using: "composite"`) empaqueta una secuencia repetitiva de **`steps`** (por ejemplo: *instalar Node + cachear + correr `npm ci`*) para llamarla como un solo paso `uses: ./.github/actions/setup-app` dentro de un job existente.
> - Un **Reusable Workflow** (`on: workflow_call`) empaqueta **uno o varios `jobs` completos** (con sus propios runners, `needs:`, entornos y secretos) para invocarlo desde otro workflow con `jobs: mi_ci: uses: org/repo/.github/workflows/ci-base.yml@v1`.

#### Cómo funciona

```mermaid
flowchart LR
  Caller["Workflow llamador (ci.yml)"] -->|"uses: ./.github/actions/setup-node-cached"| Comp["Composite Action (steps dentro del mismo job)"]
  Caller2["Workflow llamador (deploy.yml)"] -->|"jobs: release: uses: ...@v1"| Reus["Reusable Workflow (on: workflow_call -> jobs completos)"]
```

1. **Regla en Composite Actions:** Todo step `run:` dentro de una Composite Action **exige** especificar `shell: bash` explícitamente (a diferencia de los workflows normales donde es opcional).
2. **Paso de secretos a Reusable Workflows:** Usa `secrets: inherit` (dentro de la misma organización) o pasa secretos nombrados explícitamente; los Reusable Workflows no leen automáticamente los `secrets` del repo llamador si no se los pasas.
3. **Versionado central:** Al colocar tus Reusable Workflows en un repositorio central `mi-org/ci-templates`, cada proyecto apunta a un tag estable `@v1.2.0` o commit SHA.

#### Glosario del tema
- **Composite Action:** Acción personalizada declarada en un archivo `action.yml` que agrupa múltiples pasos shell o `uses` para ejecutarse dentro de un mismo job llamador.
- **Reusable Workflow (`workflow_call`):** Workflow completo parametrizable invocado a nivel de `job` desde otro workflow padre mediante `uses:` y el disparador `on: workflow_call`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline de la API** · Carpeta `~/labs/cicd/m2` · Archivo/entorno `action.yml` · Estado previo: arrancas limpio en `~/labs/cicd/m2` tras completar la preparación inicial del capítulo · Ejecución: `mkdir -p ~/cicd-lab-m2/.github/actions/preparar-node ~/cicd-lab-m2/.github/workflows`.

Crea una **Composite Action** local reutilizable con un input `node-version` y un **Reusable Workflow** parametrizado por `workflow_call`, e invócalos desde un workflow principal limpio:

```bash
mkdir -p ~/cicd-lab-m2/.github/actions/preparar-node ~/cicd-lab-m2/.github/workflows
cd ~/cicd-lab-m2

cat <<'EOF' > .github/actions/preparar-node/action.yml
name: Preparar Node con Cache
description: Instala Node.js cacheado y dependencias limpias
inputs:
  node-version:
    description: Version de Node.js
    required: false
    default: "22"
runs:
  using: "composite"
  steps:
    - uses: actions/setup-node@v4
      with:
        node-version: ${{ inputs.node-version }}
        cache: "npm"
    - name: Instalar dependencias limpias
      shell: bash
      run: npm ci
EOF

cat <<'EOF' > .github/workflows/reusable-test.yml
name: Plantilla Reusable de Pruebas
on:
  workflow_call:
    inputs:
      node-version:
        type: string
        default: "22"

jobs:
  test-suite:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: ./.github/actions/preparar-node
        with:
          node-version: ${{ inputs.node-version }}
      - run: npm test
EOF

cat <<'EOF' > .github/workflows/ci-principal.yml
name: CI Principal Limpio
on: [pull_request]
permissions:
  contents: read

jobs:
  ci:
    uses: ./.github/workflows/reusable-test.yml
    with:
      node-version: "22"
EOF

grep -nE "using:|shell:|workflow_call:|uses:" .github/actions/preparar-node/action.yml .github/workflows/*.yml
```

> **Salida esperada:** Quedan listos ambos niveles de abstracción: el workflow `ci-principal.yml` mide apenas 12 líneas limpias llamando al Reusable Workflow, el cual a su vez encapsula el setup común dentro de la Composite Action con `shell: bash`.

> **Trampa común:** Olvidar `shell: bash` dentro de un step `run:` en `action.yml` (`using: "composite"`), obteniendo un error de validación inmediato al ejecutarse en GitHub; o intentar definir `needs:` dentro de un step de Composite Action cuando `needs:` solo existe entre `jobs`.

> **Si algo falla:**
> - **El workflow llamador falla al invocar una Composite Action local `./.github/actions/...`:** Asegúrate de haber ejecutado `actions/checkout` primero dentro del job antes de usar cualquier acción relativa con `./`.

> **Dudas frecuentes:**
> - *¿Cómo devuelvo un valor calculado desde una Composite Action al resto del job?* Declara `outputs:` en `action.yml` con `value: ${{ steps.<id>.outputs.<nombre> }}` y escribe al archivo `$GITHUB_OUTPUT` dentro del step bash.

#### Ejercicio verificable 1
Al crear una Composite Action en `action.yml` (`using: "composite"`), ¿qué propiedad obligatoria debes añadir a cada step `run:` que no era obligatoria en un workflow normal?

**Respuesta esperada:** shell
</details>

### Tema 2: GitLab CI declarativo: `stages`, `rules`, `needs` y pipelines DAG · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- leer y escribir un `.gitlab-ci.yml` estándar usando **`stages`**, **`image`**, **`cache`**, **`artifacts`** y **`rules`**;
- acelerar pipelines secuenciales rompiendo barreras artificiales de etapa mediante **`needs:` (Directed Acyclic Graph — DAG)**;
- sustituir la sintaxis heredada `only/except` por reglas modernas **`rules:`** con condiciones claras (`$CI_PIPELINE_SOURCE`, `$CI_COMMIT_BRANCH`).

> **Antes de seguir:** En GitLab CI todo el pipeline vive en un único archivo raíz `.gitlab-ci.yml` y cada job arranca por defecto dentro de la imagen Docker especificada en `image:`.

> **Problema real:** Tienes un pipeline clásico de GitLab con cuatro `stages`: `build -> test -> scan -> deploy`. El frontend tarda 4 minutos en compilar y sus tests dependen solo del frontend; mientras tanto, los tests del backend ya podrían correr desde el minuto 0, pero quedan bloqueados esperando a que termine todo el stage `build` entero del frontend por culpa del modelo rígido por etapas.

> **Modelo mental:**
> - Un pipeline clásico por **`stages:`** es una **carrera de relevos rígida**: nadie del equipo `test` puede salir hasta que **todos** los corredores de `build` hayan cruzado la meta.
> - Añadir **`needs: ["build_backend"]`** transforma el pipeline en un **Grafo Acíclico Dirigido (DAG)**: en el segundo exacto en que termina `build_backend`, `test_backend` arranca de inmediato sin esperar a `build_frontend`, recortando drásticamente la duración total del pipeline.

#### Cómo funciona

```mermaid
flowchart LR
  BF["build_frontend (4 min)"] -->|"needs: [build_frontend]"| TF["test_frontend"]
  BB["build_backend (30 s)"] -->|"needs: [build_backend]"| TB["test_backend (arranca al seg 30)"]
  TF --> Dep["deploy_staging (needs: [test_frontend, test_backend])"]
  TB --> Dep
```

1. **Imágenes nativas por job:** En GitLab CI especificas `image: node:22-alpine` globalmente o por job, corriendo directamente tus comandos en ese contenedor.
2. **`rules:` en lugar de `only/except`:** Te permite decidir exactamente cuándo corre un job (por ejemplo en Merge Requests, en `main` o con `when: manual` para aprobación humana).
3. **`needs:` + `artifacts:`:** Al usar `needs: ["build_backend"]`, el job consumidor descarga automáticamente los `artifacts:` declarados por los jobs que necesita.

#### Glosario del tema
- **DAG (*Directed Acyclic Graph*) con `needs:`:** Modo de ejecución en GitLab CI donde un job inicia tan pronto terminan sus dependencias directas declaradas en `needs:`, saltando la espera estricta por `stages`.
- **`rules:`:** Bloque condicional moderno en `.gitlab-ci.yml` que evalúa expresiones (`if:`, `changes:`, `exists:`, `when:`) de arriba abajo para incluir o excluir cada job.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline de la API** · Carpeta `~/labs/cicd/m2` · Archivo/entorno `.gitlab-ci.yml` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/cicd/m2` · Ejecución: `cd ~/cicd-lab-m2`.

Escribe un `.gitlab-ci.yml` profesional aplicando pipeline DAG (`needs:`), caché por `package-lock.json`, artefactos con `expire_in` y aprobación manual en producción mediante `rules:`:

```bash
cd ~/cicd-lab-m2
cat <<'EOF' > .gitlab-ci.yml
stages:
  - build
  - test
  - deploy

default:
  image: node:22-alpine

variables:
  NPM_CONFIG_CACHE: "$CI_PROJECT_DIR/.npm"

cache:
  key:
    files:
      - package-lock.json
  paths:
    - .npm/

build_backend:
  stage: build
  script:
    - mkdir -p build-api && echo "api-ok" > build-api/bin.txt
  artifacts:
    paths:
      - build-api/
    expire_in: 1 day

build_frontend:
  stage: build
  script:
    - mkdir -p build-web && echo "web-ok" > build-web/bundle.txt
  artifacts:
    paths:
      - build-web/
    expire_in: 1 day

test_backend:
  stage: test
  needs: ["build_backend"]
  script:
    - cat build-api/bin.txt

test_frontend:
  stage: test
  needs: ["build_frontend"]
  script:
    - cat build-web/bundle.txt

deploy_produccion:
  stage: deploy
  needs: ["test_backend", "test_frontend"]
  script:
    - echo "Desplegando commit $CI_COMMIT_SHORT_SHA"
  rules:
    - if: '$CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH'
      when: manual
EOF

grep -nE "^stages:|needs:|rules:|expire_in:" .gitlab-ci.yml
```

> **Salida esperada:** `test_backend` corre inmediatamente tras `build_backend` sin esperar a `build_frontend`, hereda únicamente `build-api/` gracias a `needs:`, y `deploy_produccion` solo aparece en la rama por defecto esperando confirmación manual (`when: manual`).

> **Trampa común:** Mezclar reglas `if:` en `rules:` pensando que añadir un job con `rules:` hace que siga corriendo en Merge Requests si no incluiste una regla para `$CI_PIPELINE_SOURCE == "merge_request_event"`: cuando añades un bloque `rules:`, reemplazas el comportamiento por defecto de GitLab y todo lo que no coincida con ninguna regla se omite silenciosamente.

> **Si algo falla:**
> - **El job de GitLab falla intentando escribir caché fuera de `$CI_PROJECT_DIR`:** GitLab Runner por seguridad solo puede cachear directorios que vivan **dentro** de `$CI_PROJECT_DIR` (por eso reubicamos la caché de npm con `NPM_CONFIG_CACHE: "$CI_PROJECT_DIR/.npm"`).

> **Dudas frecuentes:**
> - *¿Puedo validar un `.gitlab-ci.yml` antes de hacer push?* Sí, la propia interfaz de GitLab incluye **Pipeline Editor -> Validate (CI Lint)** o vía API `POST /api/v4/ci/lint`.

#### Ejercicio verificable 2
En GitLab CI, ¿qué palabra clave añades dentro de un job para convertir el pipeline en un grafo DAG y hacer que arranque en cuanto terminen sus dependencias directas sin esperar al resto del `stage` anterior?

**Respuesta esperada:** needs
</details>

### Tema 3: Monorepos inteligentes con `path filters` y detección de cambios · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- detectar qué carpetas de un monorepo cambiaron en un Pull Request o Push usando filtros de ruta (`paths:` o `dorny/paths-filter` / `rules: changes:`);
- generar trabajos condicionales por servicio para no compilar ni desplegar servicios intactos;
- evitar el peligro de bloquear un PR cuando **Required Status Checks** espera un check que fue saltado por un filtro.

> **Antes de seguir:** Un monorepo reúne múltiples servicios (`apps/api`, `apps/web`, `packages/shared`) en un único repositorio Git. Si cada cambio de documentación dispara diez builds completos, el CI se atasca en colas interminables.

> **Problema real:** Un desarrollador corrige un error ortográfico dentro de `docs/README.md` en un monorepo con 12 microservicios. El pipeline compila los 12 servicios Docker durante 25 minutos sin necesidad. Para arreglarlo añaden `on: pull_request: paths: ['apps/api/**']`, y de repente todos los PRs que no tocan `apps/api` quedan bloqueados para siempre porque `main` exige el check `test-api` que nunca arrancó.

> **Modelo mental:** Para acelerar un monorepo **sin romper las protecciones de rama**, necesitas una **garita de entrada (job detector)** + un **resumen final obligatorio**:
> 1. **Job `detectar`:** Se ejecuta *siempre* en cada PR, inspecciona qué rutas cambiaron (`api: true`, `web: false`, `shared: false`).
> 2. **Jobs por servicio:** Cada job incluye `if: needs.detectar.outputs.api == 'true'` (si no cambió ni él ni `packages/shared`, se marca `Skipped`).
> 3. **Job `ci-ok` final (`if: always()`):** Este único check es el que pones como obligatorio en GitHub Branch Protection; comprueba que ningún job anterior haya fallado (`failure`/`cancelled`), aceptando tanto `success` como `skipped`.

#### Cómo funciona

```mermaid
flowchart LR
  Det["Job 1: detectar cambios (siempre corre)"] -->|"api=true"| API["Job api (corre tests)"]
  Det -->|"web=false"| Web["Job web (Skipped rápido)"]
  API --> Gate["Job final ci-ok (if: always() -> único check obligatorio en main)"]
  Web --> Gate
```

1. **Dependencias compartidas (`packages/shared`):** Si cambia una librería compartida `packages/shared/**`, el detector debe marcar `true` tanto en `api` como en `web` para probar ambos consumidores.
2. **GitLab `rules: changes:`:** En GitLab CI puedes declarar directamente `rules: - changes: ["apps/api/**/*", "packages/shared/**/*"]` por job.
3. **Patrón Aggregator Gate (`ci-ok`):** En GitHub Actions, evita poner diez checks individuales saltables como requeridos en `main`; protege `main` con un único job agregador que valida `!(contains(needs.*.result, 'failure')) && !(contains(needs.*.result, 'cancelled'))`.

#### Glosario del tema
- **Monorepo:** Estrategia de control de versiones donde múltiples servicios, librerías y aplicaciones coexisten en un único repositorio Git compartiendo herramientas y contratos.
- **Job agregador (Merge Gate):** Job final ligero en CI que evalúa los resultados de múltiples jobs condicionales (`success` o `skipped`) para exponer un único Status Check estable hacia la protección de rama.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline de la API** · Carpeta `~/labs/cicd/m2` · Archivo/entorno `docs/README.md` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/cicd/m2` · Ejecución: `cd ~/cicd-lab-m2`.

Construye un workflow completo de monorepo en GitHub Actions con detección de cambios por servicio + dependencia compartida y job agregador `merge-gate` seguro para *Branch Protection*:

```bash
cd ~/cicd-lab-m2
cat <<'EOF' > .github/workflows/monorepo-ci.yml
name: Monorepo Inteligente
on:
  pull_request:
    branches: [main]

permissions:
  contents: read

jobs:
  detectar:
    runs-on: ubuntu-latest
    outputs:
      api: ${{ steps.cambios.outputs.api }}
      web: ${{ steps.cambios.outputs.web }}
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - id: cambios
        run: |
          BASE="origin/${GITHUB_BASE_REF:-main}"
          FILES=$(git diff --name-only "$BASE"...HEAD || true)
          API="false"; WEB="false"
          echo "$FILES" | grep -qE '^(apps/api|packages/shared)/' && API="true"
          echo "$FILES" | grep -qE '^(apps/web|packages/shared)/' && WEB="true"
          echo "api=$API" >> "$GITHUB_OUTPUT"
          echo "web=$WEB" >> "$GITHUB_OUTPUT"

  test_api:
    needs: [detectar]
    if: needs.detectar.outputs.api == 'true'
    runs-on: ubuntu-latest
    steps:
      - run: echo "Probando apps/api"

  test_web:
    needs: [detectar]
    if: needs.detectar.outputs.web == 'true'
    runs-on: ubuntu-latest
    steps:
      - run: echo "Probando apps/web"

  merge_gate:
    needs: [test_api, test_web]
    if: always()
    runs-on: ubuntu-latest
    steps:
      - name: Verificar que ningun servicio requerido fallo
        run: |
          if [[ "${{ contains(needs.*.result, 'failure') }}" == "true" ]] || [[ "${{ contains(needs.*.result, 'cancelled') }}" == "true" ]]; then
            echo "Algun job requerido fallo o fue cancelado"
            exit 1
          fi
          echo "Monorepo Gate OK"
EOF

grep -nE "outputs:|git diff|merge_gate:|contains\\(needs" .github/workflows/monorepo-ci.yml
```

> **Salida esperada:** Si un PR toca únicamente `apps/web/index.html`, `test_web` corre, `test_api` queda `Skipped` y `merge_gate` termina en verde (`exit 0`) desbloqueando el merge; si `test_web` falla, `merge_gate` devuelve `exit 1` bloqueando el PR.

> **Trampa común:** Hacer `actions/checkout@v4` sin `fetch-depth: 0` (por defecto baja solo `1` commit superficial) y correr `git diff origin/main...HEAD`: el comando fallará con `fatal: no merge base` porque no tiene el historial común entre ambas ramas.

> **Si algo falla:**
> - **En un PR que modifica archivos dentro de `packages/shared/`, no corre `test_api`:** Revisa que incluiste la carpeta compartida en la expresión `grep` o en la definición del filtro de cada servicio consumidor.

> **Dudas frecuentes:**
> - *¿Qué ocurre cuando un monorepo escala a cientos de paquetes con dependencias internas complejas?* Herramientas especializadas como **Turborepo**, **Nx** o **Bazel** calculan el grafo de dependencias automáticamente y comparten caché remota de builds entre el equipo y CI.

#### Ejercicio verificable 3
Si usas `git diff origin/main...HEAD` en GitHub Actions para detectar qué carpetas de un monorepo cambiaron en un PR, ¿qué parámetro debes pasar a `actions/checkout` para descargar el historial necesario y evitar `no merge base`?

**Respuesta esperada:** fetch-depth: 0
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra el módulo verificando tus diseños multi-plataforma:
1. Comprueba tu Composite Action con `shell: bash` y el Reusable Workflow invocado vía `workflow_call`.
2. Revisa tu `.gitlab-ci.yml` confirmando el uso de `needs:` (DAG), `rules:` y caché dentro de `$CI_PROJECT_DIR`.
3. Verifica en tu workflow de monorepo el uso de `fetch-depth: 0` y el job agregador `merge_gate` con `if: always()`.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Arquitectura DRY de workflows reutilizables, DAG en GitLab CI y filtros de monorepo* en `~/labs/cicd/m2`. En el [Módulo 3: QA, Newman y Jenkins](/curso/cicd/3) tomarás exactamente esta base para construir **Pruebas automatizadas de API y pipelines en Jenkins**.
