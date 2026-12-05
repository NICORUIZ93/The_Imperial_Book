# Módulo 0: CI — pipelines automatizados

> **Requisitos de este curso:** [Git](/curso/git), [Docker](/curso/docker). Lo que esos cursos enseñan aquí se usa sin volver a explicarlo; si algo no te suena, vuelve a su capítulo antes de seguir.


## Aprende construyendo


### Tema 1: Jobs, steps y matrices de build · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Escribir un workflow de GitHub Actions con un job matricial que ejecute las mismas pruebas contra varias versiones de runtime en paralelo.
- Configurar `strategy.matrix` y verificar la sintaxis del pipeline y la ejecución por versión localmente con contenedores.

> **Problema real:** Un equipo validaba su API únicamente en Node 22 dentro de CI mientras producción corría en Node 24; un cambio menor en `node:http` rompió el arranque en producción tras el despliegue porque nadie probó ambas versiones en paralelo.

> **Modelo mental:** Una matriz de build multiplica un mismo job cambiando solo los parámetros declarados (`matrix.node-version`), aislando cada combinación en un runner limpio para detectar incompatibilidades de runtime antes del merge.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    W["Workflow CI"]
    W --> L["Job &quot;lint&quot; (paralelo con &quot;test&quot;)"]
    L --> LS["steps: checkout, deps, linter"]
    W --> T["Job &quot;test&quot; (matriz: node 22, node 24)"]
    T --> T20["instancia node-20: checkout, deps, test"]
    T --> T22["instancia node-22: checkout, deps, test"]
```

Cuando se abre un `pull_request`, el workflow de CI dispara en paralelo dos jobs aislados: `lint` ejecuta sus `steps` de `actions/checkout`, instalación de dependencias y linter, mientras `test` expande `strategy.matrix` con `node-version: [22, 24]`. Cada instancia matricial arranca en su propio runner limpio con `actions/setup-node` y corre `npm test` sin compartir estado. Así verificas múltiples runtimes a la vez y detectas incompatibilidades de Node antes de llegar a producción.

#### Glosario del tema
- **Job**: Unidad de ejecución aislada dentro de un workflow que corre en su propio runner y sistema de archivos temporal.
- **Step**: Paso secuencial dentro de un job (acción reutilizable con `uses` o comando shell con `run`).
- **Matrix (`strategy.matrix`)**: Mecanismo declarativo para expandir un job en múltiples ejecuciones paralelas variando versiones, sistemas operativos o configuraciones.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p academia-devops/src/modulo4/ci-matriz/.github/workflows
cd academia-devops/src/modulo4/ci-matriz
```

Crea el archivo `.github/workflows/ci.yml`:

```yaml
name: CI
on: [pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        node-version: [22, 24]
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: actions/setup-node@949feb2413d6458794dcd2491c4babbbce0c15c1 # v7.1.0
        with:
          node-version: ${{ matrix.node-version }}
      - run: npm test
```

```bash
echo '{"scripts":{"test":"node -e \"console.log(process.version)\""}}' > package.json
```

```bash
docker run --rm -v "$(pwd)":/workdir mikefarah/yq '.' .github/workflows/ci.yml > /dev/null && echo "YAML valido"
for version in 22 24; do
  echo "--- instancia matriz node-version=$version ---"
  docker run --rm -v "$(pwd)":/app -w /app "node:$version-alpine" npm test
done
```

> **Trampa común:** Olvidar `fail-fast: false` cuando quieres ver qué versiones fallaron; por defecto, si una instancia de la matriz falla, GitHub Actions cancela las demás en curso y oculta fallos simultáneos en otros runtimes.

#### Ejercicio verificable 1
Si defines `matrix.node-version: [22, 24]` y `matrix.os: [ubuntu-latest, alpine]` en un mismo job sin `exclude`, ¿cuántos runners paralelos intenta lanzar el workflow y qué ocurre si falla la combinación `22 + alpine` con la configuración por defecto?

**Respuesta esperada:** Lanza 4 runners (`2 × 2` combinaciones). Con `fail-fast: true` (el valor por defecto), en cuanto falla `22 + alpine`, GitHub Actions cancela automáticamente las otras combinaciones que sigan ejecutándose.

</details>

### Tema 2: Caché de dependencias en CI · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Configurar la caché de dependencias en CI derivada del hash del lockfile.
- Evitar reinstalaciones innecesarias en cada ejecución del pipeline sin reutilizar dependencias obsoletas.

> **Problema real:** Un pipeline tardaba 9 minutos por PR descargando `node_modules` desde cero en cada commit; al activar una caché con clave fija (`npm-cache`) sin incluir el hash del lockfile, los jobs siguieron instalando versiones viejas después de actualizar una librería crítica de seguridad.

> **Modelo mental:** La caché de CI funciona como un mapa clave-valor inmutable: si el hash criptográfico del lockfile coincide con una ejecución previa, restauras los artefactos descargados en segundos; si cambia aunque sea un byte, la clave cambia y fuerza una instalación limpia.

#### Glosario del tema
- **Lockfile (`package-lock.json`)**: Archivo que fija las versiones exactas y hashes de integridad de todo el árbol de dependencias.
- **Cache key**: Identificador único calculado (por ejemplo, con `hashFiles('**/package-lock.json')`) para guardar y recuperar una caché exacta.
- **`restore-keys`**: Prefijos de respaldo que permiten recuperar una caché parcial más cercana cuando no hay coincidencia exacta de clave.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```
┌── Ejecución 1 (lockfile hash-A) ──┐   ┌── Ejecución 2 (mismo hash-A) ──┐
│ npm ci (instalación completa)        │   │ restaura caché con clave "hash-A"  │
│ guarda caché con clave "hash-A"       │   │ salta la instalación (rápido)        │
└─────────────────────┘   └───────────────────────┘
Ejecución 3 (lockfile hash-B, cambió) ──▶ clave no existe ──▶ npm ci de nuevo
```

```bash
mkdir -p academia-devops/src/modulo4/cache-ci && cd academia-devops/src/modulo4/cache-ci
echo '{"name":"demo","dependencies":{"left-pad":"1.3.0"}}' > package.json
docker volume create npm-cache-demo
HASH1=$(sha256sum package.json | cut -d" " -f1)
echo "clave de cache derivada del lockfile: $HASH1"
time docker run --rm -v "$(pwd)":/app -v npm-cache-demo:/root/.npm -w /app node:22-alpine npm install --prefer-offline
```

```bash
time docker run --rm -v "$(pwd)":/app -v npm-cache-demo:/root/.npm -w /app node:22-alpine npm install --prefer-offline
```

> **Trampa común:** Cachear `node_modules` directamente entre distintos sistemas operativos o versiones de Node rompe binarios nativos compilados; es mucho más seguro cachear la store de paquetes (`~/.npm` o el cache de `pnpm`) y ejecutar `npm ci`.

#### Ejercicio verificable 2
¿Por qué la clave de caché en CI debe incluir `hashFiles('**/package-lock.json')` en lugar de usar simplemente el nombre de la rama?

**Respuesta esperada:** Porque si la clave depende solo de la rama, al añadir o actualizar una dependencia en `package-lock.json` el pipeline seguiría restaurando la caché antigua en vez de invalidarla y descargar los paquetes actualizados.

</details>

### Tema 3: Artifacts y reportes de cobertura · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Publicar un reporte de cobertura o un binario compilado como artifact descargable desde una ejecución de CI.
- Transferir resultados verificados entre jobs independientes que no comparten sistema de archivos.

> **Problema real:** Un job de `build` compilaba el proyecto correctamente y otro job de `deploy` volvía a compilar desde cero con variables distintas; un fallo silencioso generó un paquete diferente en producción al que había pasado los tests de integración.

> **Modelo mental:** Cada job de CI nace en un contenedor o máquina efímera aislada; un artifact es el buzón temporal de solo lectura gestionado por el orquestador para pasar salidas concretas (`dist/`, `coverage/`) de un job productor a un job consumidor posterior.

#### Glosario del tema
- **Artifact**: Conjunto de archivos producido por un job y almacenado temporalmente por la plataforma de CI para descarga humana o consumo en jobs dependientes.
- **Retención (`retention-days`)**: Tiempo máximo durante el cual la plataforma conserva el artifact antes de eliminarlo automáticamente.
- **Aislamiento de runner**: Garantía de que dos jobs no comparten disco local ni memoria, requiriendo transferencia explícita mediante artifacts o registros.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```
┌── Job "test" ────────────────┐       ┌── Job "deploy" (posterior) ──┐
│ ejecuta tests con --coverage      │  ───▶ │ descarga el artifact              │
│ sube "coverage/" como artifact      │       │ "binario-compilado" del job "build" │
└────────────────────────┘       └─────────────────────────┘
```

```bash
mkdir -p academia-devops/src/modulo4/artifacts && cd academia-devops/src/modulo4/artifacts
docker volume create artifacts-demo
docker run --rm -v artifacts-demo:/artifacts alpine sh -c \
  "mkdir -p /artifacts/coverage && echo 'lineas cubiertas: 87%' > /artifacts/coverage/resumen.txt && echo 'job build: artifact generado'"
docker run --rm -v artifacts-demo:/artifacts alpine sh -c \
  "echo 'job deploy: leyendo artifact del job anterior'; cat /artifacts/coverage/resumen.txt"
```

> **Trampa común:** Confundir `cache` con `artifact`: la caché es un atajo optimista que puede ser purgado en cualquier momento (no garantiza existencia), mientras que los artifacts son salidas contractuales necesarias para inspeccionar fallos o continuar el pipeline.

#### Ejercicio verificable 3
Si el job `deploy` tiene `needs: test` y necesita leer `coverage/resumen.txt` generado en `test`, ¿por qué falla si intenta abrir `./coverage/resumen.txt` directamente sin `download-artifact`?

**Respuesta esperada:** Porque `test` y `deploy` se ejecutan en runners aislados con sistemas de archivos independientes; `test` debe subir `coverage/` con `upload-artifact` y `deploy` debe descargarlo explícitamente con `download-artifact`.

</details>

### Tema 4: Pipelines como código (GitHub Actions/GitLab CI) · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Explicar las ventajas operativas de versionar el pipeline de CI/CD en YAML dentro del mismo repositorio que el código.
- Auditar, revisar por pull request y revertir cambios en la definición de un pipeline usando el historial de Git.

> **Problema real:** Un ingeniero modificó manualmente la configuración de un job en la interfaz web de Jenkins para saltar los tests durante una emergencia y olvidó restaurarla; durante tres semanas llegaron bugs a producción sin rastro en Git de quién cambió el pipeline ni cuándo.

> **Modelo mental:** Tratar el pipeline como código (`.github/workflows/ci.yml` o `.gitlab-ci.yml`) somete la automatización de entregas a las mismas garantías que la aplicación: revisión por pares, diffs auditables, pruebas en ramas y `git revert` instantáneo.

#### Glosario del tema
- **Pipeline as Code**: Definición declarativa de etapas, triggers y jobs en archivos versionados dentro del repositorio de código fuente.
- **Trigger (`on:`)**: Evento de Git o programación temporal (`push`, `pull_request`, `schedule`) que dispara la ejecución automática del workflow.
- **Trazabilidad**: Capacidad de vincular exactamente qué versión del pipeline ejecutó y validó cada commit concreto.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```
┌── .github/workflows/ci.yml (versionado junto al código) ──┐
│ cambios pasan por pull request, revisión, historial de Git   │
│ on: [pull_request]  ──▶ dispara el workflow en cada PR         │
│ on: schedule (cron) ──▶ dispara en horario programado           │
└─────────────────────────────────────────────┘
```

```bash
mkdir -p academia-devops/src/modulo4/pipeline-como-codigo/.github/workflows
cd academia-devops/src/modulo4/pipeline-como-codigo
docker run --rm -u "$(id -u):$(id -g)" -v "$(pwd)":/repo -w /repo --entrypoint sh alpine/git -c '
  git init -q && git config user.email demo@academia.dev && git config user.name demo
  echo "name: CI
on: [push]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - run: echo solo un paso" > .github/workflows/ci.yml
  git add . && git commit -qm "pipeline v1: solo un paso"
  echo "name: CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - run: echo paso 1
      - run: echo paso 2 nuevo" > .github/workflows/ci.yml
  git add . && git commit -qm "pipeline v2: agrega pull_request y un paso nuevo"
  git log --oneline
  git show HEAD~1:.github/workflows/ci.yml'
```

> **Trampa común:** Permitir que un workflow disparado por `pull_request` desde un fork acceda a secretos de producción, o usar acciones de terceros por etiqueta mutable (`@v4`) en lugar de fijarlas por SHA de commit completo.

#### Ejercicio verificable 4
¿Qué ventaja concreta ofrece `git show HEAD~1:.github/workflows/ci.yml` frente a configurar los pasos de build únicamente desde la interfaz web del servidor de CI?

**Respuesta esperada:** Permite inspeccionar y restaurar exactamente qué reglas y comandos ejecutaba el pipeline en cualquier commit pasado, y obliga a que cualquier modificación pase por pull request y revisión antes de afectar a `main`.

</details>

### Tema 5: Promoción entre entornos con quality gates: el mismo artefacto de pruebas a producción · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Implementar un pipeline de promoción entre `staging` y `produccion` con quality gates bloqueantes (pruebas, cobertura mínima y escaneo de vulnerabilidades).
- Promover exactamente el mismo artefacto inmutable (`@sha256:...`) validado en pruebas hacia producción tras aprobación humana.

> **Problema real:** Un pipeline recompilaba la imagen Docker en el job de producción usando `npm install` sin lockfile estricto; entre la prueba en staging y el deploy a producción se publicó una versión menor rota de una librería transitiva, tumbando el servicio pese a que staging había pasado en verde.

> **Modelo mental:** Construye y escanea el artefacto una sola vez, captura su digest criptográfico (`sha256`), y pásalo de entorno en entorno (`staging` -> `produccion`) detrás de compuertas automáticas y aprobaciones explícitas para que producción ejecute exactamente los mismos bytes verificados.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    B["build: imagen @sha256:abc"] --> T["pruebas + cobertura >= 80 %"]
    T --> S["escaneo: 0 críticas"]
    S --> ST["deploy staging @sha256:abc"]
    ST --> A{"aprobación"}
    A --> P["deploy producción @sha256:abc"]
```

1. Un push a `main` ejecuta `npm ci`, exige pruebas con `--coverage.thresholds.branches=80`, construye la imagen con `docker/build-push-action` y exporta su digest inmutable `@sha256:...`.
2. El job `escaneo` corre `aquasecurity/trivy-action` con `severity: CRITICAL` y `exit-code: '1'`; solo si pasa con cero críticas, `staging` despliega ese mismo digest.
3. Tras la aprobación manual del **Protected Environment** `produccion`, se promueve exactamente el mismo `@sha256:...`, evitando que una recompilación o tag mutable como `:latest` introduzca dependencias rotas.

#### Glosario del tema
- **Quality gate**: Condición automatizada (cobertura >= 80 %, 0 CVE críticas) que aborta el pipeline si no se cumple.
- **Image digest (`@sha256:...`)**: Identificador criptográfico inmutable del contenido exacto de una imagen OCI, a diferencia de tags mutables como `:latest`.
- **Protected Environment**: Entorno de GitHub Actions con reglas de protección como revisores obligatorios o restricción de ramas antes de desplegar.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```yaml
name: entrega
on: { push: { branches: [main] } }

jobs:
  build:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
    outputs:
      digest: ${{ steps.imagen.outputs.digest }}
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - run: npm ci && npm test -- --coverage --coverage.thresholds.branches=80 # puerta: pruebas y cobertura
      - uses: docker/login-action@8aa5831fb8d48d8f76594c7ddde61ae58019f550 # v4.8.0
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}
      - id: imagen
        uses: docker/build-push-action@c3c9e263c25d99ce0380d002d59b67737d91b0dc # v7.4.0
        with:
          push: true
          tags: ghcr.io/rutaflow/api:${{ github.sha }}

  escaneo:
    needs: build
    runs-on: ubuntu-latest
    permissions:
      packages: read
    steps:
      - uses: aquasecurity/trivy-action@ed142fd0673e97e23eac54620cfb913e5ce36c25 # v0.36.0
        with:
          image-ref: ghcr.io/rutaflow/api@${{ needs.build.outputs.digest }}
          severity: CRITICAL
          exit-code: '1' # puerta: falla si hay críticas
        env:
          TRIVY_USERNAME: ${{ github.actor }} # la imagen de GHCR es privada por defecto
          TRIVY_PASSWORD: ${{ secrets.GITHUB_TOKEN }}

  staging:
    needs: [build, escaneo]
    environment: staging
    runs-on: ubuntu-latest
    steps:
      - run: echo "desplegando ghcr.io/rutaflow/api@${{ needs.build.outputs.digest }} en staging"

  produccion:
    needs: [build, staging]
    environment: produccion # espera la aprobación de un revisor
    runs-on: ubuntu-latest
    steps:
      - run: echo "promoviendo el MISMO digest ${{ needs.build.outputs.digest }} a producción"
```

```bash
git commit -am "cambio" && git push
# en la pestaña Actions: build -> escaneo -> staging -> (aprobación) -> produccion
```

```text
En Actions: build ✓, escaneo ✓, staging ✓ y produccion «Waiting for review».
Tras aprobar, el log de produccion imprime el mismo digest sha256 que el de staging.
```

> **Trampa común:** Desplegar usando un tag mutable (`api:main` o `api:latest`) en el job de `produccion` en lugar del `digest` emitido por `build`; si otro commit termina mientras el revisor aprueba, el deploy termina subiendo una imagen distinta a la probada en `staging`.

#### Ejercicio verificable 5
En el workflow de promoción del tema, ¿por qué el job `produccion` referencia `ghcr.io/rutaflow/api@${{ needs.build.outputs.digest }}` en lugar de volver a ejecutar `docker build`?

**Respuesta esperada:** Para garantizar inmutabilidad binaria: producción despliega exactamente la misma imagen que pasó las pruebas unitarias, el umbral de cobertura, el escaneo de Trivy y la validación en `staging`, sin riesgo de que una recompilación introduzca cambios o dependencias distintas.

</details>
