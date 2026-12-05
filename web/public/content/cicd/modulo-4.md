# Módulo 4: Empaquetado OCI reproducible y registro de imágenes en CI

> **Tu punto de partida real:** Ya validas código y contratos API. El siguiente eslabón de la cadena es empaquetar tu aplicación como imagen de contenedor **OCI** dentro del propio pipeline CI de forma rápida, segura e inmutable. Aquí configuras **BuildKit** con caché remota (`type=gha`), generas etiquetas por commit SHA y digest `@sha256`, compilas multi-arquitectura con **`buildx`**, y levantas **entornos efímeros por Pull Request** con limpieza garantizada.

> **De dónde venimos:** En el [Módulo 3: QA, Newman y Jenkins](/curso/cicd/3) cerraste *Colección Newman integrada dentro de un Jenkinsfile declarativo con quality gate JUnit*. Ahora abres `~/labs/cicd/m4` dentro del proyecto **Pipeline de la API** para dar el siguiente paso lógico: **Empaquetado OCI reproducible y registro de imágenes en CI**.

## Aprende construyendo

### Tema 1: BuildKit en CI con caché remota y etiquetas semánticas inmutables · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- acelerar builds Docker en runners efímeros de CI mediante caché remota de capas BuildKit (`cache-from` / `cache-to: type=gha`);
- generar metadatos y etiquetas inmutables con `docker/metadata-action` (commit SHA corto, tag SemVer, rama);
- capturar el **digest `@sha256:...`** exacto producido tras hacer `push` para desplegar bytes verificados.

> **Antes de seguir:** Como cada job de CI nace con un demonio Docker vacío, un `docker build` tradicional vuelve a descargar la imagen base y compilar todas las dependencias desde cero en cada commit.

> **Problema real:** Tu `Dockerfile` tarda 9 minutos en CI porque cada runner empieza sin caché de capas, y además etiquetan todo como `:latest` o `:prod`: al desplegar dos nodos en distinto momento o intentar revertir, nadie sabe qué código corría ni se puede volver atrás con certeza.

> **Modelo mental:**
> - **Caché remota de BuildKit (`type=gha` o `type=registry`)** guarda las capas intermedias del `Dockerfile` fuera del runner efímero; al arrancar el siguiente commit, BuildKit descarga únicamente el índice de metadatos y reutiliza las capas intactas igual que en tu portátil.
> - **Etiqueta + Digest (`sha-<commit>` + `@sha256:...`)** es como ponerle **matrícula única** y **huella digital** a cada imagen: la etiqueta `sha-a1b2c3d` dice qué commit la originó, y el digest `@sha256:...` garantiza que nadie pudo sustituir esa etiqueta en el registro.

#### Cómo funciona

```mermaid
flowchart LR
  Checkout["Codigo + Dockerfile"] --> Meta["docker/metadata-action (tags: sha-123, semver)"]
  Cache["Caché remota BuildKit (type=gha)"] <-->|"Lee/escribe capas"| Buildx["docker/build-push-action"]
  Meta --> Buildx
  Buildx -->|"Push + Outputs digest"| Reg["Registry (GHCR / ECR / Docker Hub)"]
```

1. **Setup obligatorio:** Usa `docker/setup-buildx-action` para habilitar el driver `docker-container`, requisito indispensable para caché remota avanzada (`mode=max`) y exportaciones OCI.
2. **Modo de caché `mode=max`:** Por defecto `mode=min` solo exporta la capa final; `mode=max` guarda **todas** las capas intermedias incluidas las etapas `builder` de un Dockerfile multi-stage.
3. **Salida `outputs.digest`:** Captura `${{ steps.build.outputs.digest }}` para inyectar `imagen@sha256:...` en tus manifiestos GitOps o Helm.

#### Glosario del tema
- **`type=gha,mode=max`:** Backend de caché remota de BuildKit que almacena todas las capas intermedias de un Dockerfile (incluidos stages `builder`) directamente en la caché de GitHub Actions.
- **Image Digest (`@sha256:...`):** Resumen criptográfico inmutable del manifiesto de imagen publicado en un registro OCI.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline de la API** · Carpeta `~/labs/cicd/m4` · Archivo/entorno `.github/workflows/build-oci.yml` · Estado previo: arrancas limpio en `~/labs/cicd/m4` tras completar la preparación inicial del capítulo · Ejecución: `mkdir -p ~/cicd-lab-m4/.github/workflows && cd ~/cicd-lab-m4`.

Escribe el workflow reproducible `.github/workflows/build-oci.yml` integrando `setup-buildx-action`, `metadata-action`, caché remota `type=gha,mode=max` y exportación limpia del digest:

```bash
mkdir -p ~/cicd-lab-m4/.github/workflows && cd ~/cicd-lab-m4
cat <<'EOF' > .github/workflows/build-oci.yml
name: Build OCI con BuildKit Cache
on:
  push:
    branches: [main]
    tags: ["v*.*.*"]
  pull_request:
    branches: [main]

permissions:
  contents: read
  packages: write

jobs:
  docker:
    runs-on: ubuntu-latest
    outputs:
      image_digest: ${{ steps.build.outputs.digest }}
    steps:
      - uses: actions/checkout@v4

      - uses: docker/setup-buildx-action@v3

      - name: Login en GHCR solo fuera de PR de forks
        if: github.event_name != 'pull_request'
        uses: docker/login-action@v3
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}

      - id: meta
        uses: docker/metadata-action@v5
        with:
          images: ghcr.io/${{ github.repository }}
          tags: |
            type=sha,prefix=sha-
            type=semver,pattern={{version}}

      - id: build
        uses: docker/build-push-action@v6
        with:
          context: .
          push: ${{ github.event_name != 'pull_request' }}
          tags: ${{ steps.meta.outputs.tags }}
          labels: ${{ steps.meta.outputs.labels }}
          cache-from: type=gha
          cache-to: type=gha,mode=max

      - name: Mostrar digest inmutable generado
        if: github.event_name != 'pull_request'
        run: echo "Imagen publicada: ghcr.io/${{ github.repository }}@${{ steps.build.outputs.digest }}"
EOF

grep -nE "setup-buildx|metadata-action|cache-to:|outputs.digest" .github/workflows/build-oci.yml
```

> **Salida esperada:** En Pull Requests compila y verifica el `Dockerfile` con caché rápida sin hacer `push` contaminante (`push: false`); al entrar a `main` o tag `v*`, publica en GHCR con tag `sha-<commit>` y expone `outputs.digest` (`sha256:...`).

> **Trampa común:** Permitir `push: true` también en `pull_request` desde un fork o rama sin revisar: además de fallar por permisos en forks, cualquiera que abra un PR podría sobrescribir tags en tu registro antes de aprobar el código.

> **Si algo falla:**
> - **Error `denied: permission_denied` al hacer push a `ghcr.io`:** Verifica que incluiste `packages: write` dentro de `permissions:` del workflow o del job.

> **Dudas frecuentes:**
> - *¿Puedo usar este mismo patrón contra AWS ECR local en Floci o ECR real?* Sí: sustituyes el paso `docker/login-action` por `aws-actions/amazon-ecr-login` (o en Floci local apuntas al registry local en puerto correspondiente).

#### Ejercicio verificable 1
En `docker/build-push-action` con `cache-to: type=gha`, ¿qué opción debes añadir (`mode=min` vs `mode=max`) si tu `Dockerfile` es multi-stage y quieres cachear también las etapas intermedias `builder`?

**Respuesta esperada:** mode=max
</details>

### Tema 2: Publicación multi-arquitectura con `buildx` hacia registros privados · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- compilar imágenes duales **`linux/amd64,linux/arm64`** en CI utilizando `platforms:` en `build-push-action`;
- comparar cuándo usar **emulación QEMU** frente a **runners nativos separados + `docker buildx imagetools create`** en proyectos pesados;
- inspeccionar un manifiesto multi-arch publicado mediante `docker buildx imagetools inspect`.

> **Antes de seguir:** Muchos servidores cloud modernos (AWS Graviton, Ampere) y portátiles Apple Silicon usan `arm64`, mientras la mayoría de runners CI gratuitos usan `amd64`.

> **Problema real:** Tu equipo compila en CI solo para `linux/amd64`. Meses después migran el clúster Kubernetes a nodos ARM64 Graviton para ahorrar un 30 % en factura cloud y todos los Pods fallan al arrancar con `exec format error`. Cuando añaden `linux/arm64` bajo QEMU para compilar una app Rust o C++ pesada, el build pasa de 3 minutos a 45 minutos por la emulación de CPU.

> **Modelo mental:** Existen dos estrategias según el peso de compilación:
> 1. **QEMU (`setup-qemu-action` + `platforms: linux/amd64,linux/arm64`):** Ideal para aplicaciones interpretadas (Node, Python) o compiladores con *cross-compilation* nativa (Go `GOARCH=$TARGETARCH`): un único job genera ambos manifiestos y el OCI Index de golpe.
> 2. **Runners nativos paralelos + `imagetools create`:** Para C++/Rust/Java nativo pesado, un runner `ubuntu-latest` (`amd64`) compila su digest `@sha256:aaa`, un runner `arm64` nativo compila su digest `@sha256:bbb`, y un tercer paso ligero los une bajo un solo tag multi-arquitectura con `docker buildx imagetools create -t repo/app:1.0 repo/app@sha256:aaa repo/app@sha256:bbb`.

#### Cómo funciona

```mermaid
flowchart LR
  subgraph S1["Opción A: Ligero / Cross-Compile"]
    QEMU["setup-qemu-action + buildx"] -->|"Push dual"| IndexA["OCI Index (:1.0 -> amd64 + arm64)"]
  end
  subgraph S2["Opción B: Pesado nativo (Rust / C++)"]
    R1["Runner amd64 -> push by-digest"] --> Merge["imagetools create"]
    R2["Runner arm64 -> push by-digest"] --> Merge
    Merge --> IndexB["OCI Index (:1.0 -> amd64 + arm64)"]
  end
```

1. **Cross-compilation en `Dockerfile`:** Aprovecha los argumentos automáticos de BuildKit `BUILDPLATFORM` y `TARGETARCH` (`FROM --platform=$BUILDPLATFORM golang:1.23`) para compilar en CPU nativa sin emular.
2. **Push por digest antes de unir:** En la estrategia multi-runner, cada job sube por digest (`--output type=image,push-by-digest=true,name-canonical=true`) sin pisarse el tag.
3. **Verificación del índice:** `docker buildx imagetools inspect ghcr.io/org/app:1.0` confirma las dos plataformas dentro del manifiesto único.

#### Glosario del tema
- **OCI Image Index (Manifest List):** Manifiesto padre bajo una sola etiqueta (`:1.0`) que apunta a múltiples digests específicos por arquitectura (`amd64`, `arm64`), permitiendo a Docker/Kubernetes descargar automáticamente el correcto.
- **`imagetools create`:** Comando de `docker buildx` que ensambla múltiples imágenes ya publicadas por digest en un único OCI Image Index multi-arquitectura.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline de la API** · Carpeta `~/labs/cicd/m4` · Archivo/entorno `Dockerfile` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/cicd/m4` · Ejecución: `cd ~/cicd-lab-m4`.

Escribe un `Dockerfile` con cross-compilation limpia usando `$BUILDPLATFORM` y `$TARGETARCH` y su bloque de workflow con `docker/setup-qemu-action`:

```bash
cd ~/cicd-lab-m4
cat <<'EOF' > Dockerfile.multi
# syntax=docker/dockerfile:1
FROM --platform=$BUILDPLATFORM alpine:3.20 AS prep
ARG TARGETARCH
RUN echo "Preparando artefacto para arquitectura destino: $TARGETARCH" > /target.txt

FROM alpine:3.20
COPY --from=prep /target.txt /etc/target.txt
CMD ["cat", "/etc/target.txt"]
EOF

cat <<'EOF' > .github/workflows/multiarch-snippet.yml
name: Multi-Arch OCI
on: [workflow_dispatch]
permissions:
  contents: read
  packages: write

jobs:
  multiarch:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: docker/setup-qemu-action@v3
      - uses: docker/setup-buildx-action@v3
      - uses: docker/build-push-action@v6
        with:
          context: .
          file: Dockerfile.multi
          platforms: linux/amd64,linux/arm64
          push: false
          outputs: type=oci,dest=/tmp/multi-oci.tar
EOF

grep -nE "BUILDPLATFORM|TARGETARCH|setup-qemu|platforms:" Dockerfile.multi .github/workflows/multiarch-snippet.yml
```

> **Salida esperada:** `Dockerfile.multi` ejecuta la fase de preparación directamente en la CPU nativa del runner (`$BUILDPLATFORM`) usando el parámetro `$TARGETARCH`, evitando lentitud de emulación, y `build-push-action` genera el paquete OCI multi-plataforma completo sin fallar por `--load`.

> **Trampa común:** Añadir `load: true` junto a `platforms: linux/amd64,linux/arm64` en `docker/build-push-action`: falla siempre porque el cargador clásico local `docker load` no admite índices multi-arquitectura (usa `push: true` hacia registro o `outputs: type=oci,dest=...` en pruebas).

> **Si algo falla:**
> - **El contenedor falla con `exec /bin/sh: exec format error` en un runner:** Falta ejecutar `docker/setup-qemu-action` antes del build cuando una etapa `RUN` corre binarios de la arquitectura emulada.

> **Dudas frecuentes:**
> - *¿Cuánto pesa un OCI Image Index en el registro?* El índice en sí es apenas unos cientos de bytes JSON apuntando a los digests reales de cada arquitectura; el cliente Docker/Kubernetes descarga **únicamente** las capas de su propia arquitectura.

#### Ejercicio verificable 2
En un `Dockerfile` multi-stage pensado para compilación cruzada rápida en BuildKit, ¿qué argumento automático de `FROM --platform=...` indica la arquitectura nativa del runner donde está compilando?

**Respuesta esperada:** $BUILDPLATFORM
</details>

### Tema 3: Entornos efímeros por Pull Request y limpieza automática al cerrar · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- automatizar **Preview Environments** (entornos efímeros por PR como `pr-42.preview.ejemplo.com`) en eventos `pull_request: types: [opened, synchronize, reopened]`;
- garantizar la destrucción automática de recursos y costes cuando el PR se cierra o se fusiona (`pull_request: types: [closed]`);
- evitar colisiones de nombres y fugas de recursos mediante prefijos deterministas ligados al número de PR.

> **Antes de seguir:** Esperar a que diez desarrolladores mezclen sus ramas en un único entorno compartido `staging` para que QA o diseño prueben cambios provoca cuellos de botella constantes y datos mezclados.

> **Problema real:** Un equipo crea un workflow que despliega automáticamente un Namespace Kubernetes (o stack Compose/Floci) llamado `pr-${{ github.event.pull_request.number }}` cada vez que se abre o actualiza un PR. Al cabo de tres meses hay 80 Namespaces viejos abandonados consumiendo RAM y dinero porque nadie automatizó su destrucción al cerrar los PRs.

> **Modelo mental:** Un **entorno efímero** es como una **habitación de hotel con reserva automática**:
> - **Check-in (`opened`, `synchronize`, `reopened`):** Creas el Namespace/workspace `pr-42`, despliegas exactamente la imagen compilada para ese PR y publicas la URL en un comentario automático del PR.
> - **Check-out obligatorio (`closed`):** En el instante en que el PR se fusiona o se cierra, un segundo job escucha `types: [closed]` y ejecuta `kubectl delete namespace pr-42` (o `terraform destroy` del workspace `pr-42`), dejando **cero huella y cero coste** tras el cierre.

#### Cómo funciona

```mermaid
flowchart LR
  Open["PR opened / synchronize"] --> Deploy["Despliega namespace pr-42 + comenta URL en PR"]
  Close["PR closed (merged o descartado)"] -->|"Disparador obligatorio"| Cleanup["kubectl delete ns pr-42 / destroy workspace"]
```

1. **Disparadores separados:** `opened, synchronize, reopened` despliegan o actualizan; `closed` exclusivamente destruye.
2. **Idempotencia en la limpieza:** Usa `--ignore-not-found` en `kubectl delete` (o `terraform destroy`) por si el entorno no llegó a crearse porque fallaron los tests previos.
3. **Seguridad en PRs de forks:** Nunca despliegues un entorno efímero ni expongas secretos de despliegue en PRs provenientes de forks externos no confiables (`if: github.event.pull_request.head.repo.full_name == github.repository`).

#### Glosario del tema
- **Entorno efímero (Preview Environment):** Despliegue aislado temporal creado automáticamente para validar un Pull Request y destruido automáticamente al cerrarse.
- **`types: [closed]`:** Filtro del evento `pull_request` en GitHub Actions que se dispara tanto cuando un PR es mergeado como cuando es cerrado sin merge.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline de la API** · Carpeta `~/labs/cicd/m4` · Archivo/entorno `preview-up.yml` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/cicd/m4` · Ejecución: `cd ~/cicd-lab-m4`.

Escribe el par de workflows complementarios (`preview-up.yml` y `preview-cleanup.yml`) demostrando el ciclo completo de vida del entorno `pr-<numero>` con guarda contra forks externos y borrado idempotente:

```bash
cd ~/cicd-lab-m4
cat <<'EOF' > .github/workflows/preview-up.yml
name: Preview Environment Up
on:
  pull_request:
    types: [opened, synchronize, reopened]

permissions:
  contents: read
  pull-requests: write

concurrency:
  group: preview-pr-${{ github.event.pull_request.number }}
  cancel-in-progress: true

jobs:
  deploy-preview:
    if: github.event.pull_request.head.repo.full_name == github.repository
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Simular despliegue en namespace efimero
        run: |
          NS="pr-${{ github.event.pull_request.number }}"
          echo "Desplegando commit ${{ github.sha }} en namespace $NS"
EOF

cat <<'EOF' > .github/workflows/preview-cleanup.yml
name: Preview Environment Cleanup
on:
  pull_request:
    types: [closed]

permissions:
  contents: read

concurrency:
  group: preview-pr-${{ github.event.pull_request.number }}
  cancel-in-progress: false

jobs:
  teardown-preview:
    if: github.event.pull_request.head.repo.full_name == github.repository
    runs-on: ubuntu-latest
    steps:
      - name: Destruir namespace efimero de forma idempotente
        run: |
          NS="pr-${{ github.event.pull_request.number }}"
          echo "Ejecutando: kubectl delete namespace $NS --ignore-not-found"
EOF

grep -nE "types:|concurrency:|cancel-in-progress:|--ignore-not-found" .github/workflows/preview-*.yml
```

> **Salida esperada:** `preview-up.yml` usa `cancel-in-progress: true` (si empujas dos commits rápidos al PR, cancela el despliegue viejo y aplica solo el último), mientras `preview-cleanup.yml` usa `cancel-in-progress: false` al cerrarse el PR para no abortar nunca la limpieza final.

> **Trampa común:** Usar `types: [opened, synchronize]` en el workflow de creación por defecto, y olvidar crear el workflow (o job) de `types: [closed]`: cada PR cerrado deja infraestructura huérfana indefinidamente consumiendo CPU, RAM e IPs públicas.

> **Si algo falla:**
> - **El workflow `preview-cleanup.yml` falla cuando el PR falló en el build y nunca llegó a crear el entorno:** Añade siempre `--ignore-not-found` en `kubectl delete` o maneja la ausencia previa sin error para que el cierre del PR termine en verde.

> **Dudas frecuentes:**
> - *¿Por qué añadimos `head.repo.full_name == github.repository`?* Porque un colaborador externo desde un fork podría abrir un PR modificando el código de la app que correrá en tu clúster de preview; en repositorios públicos, los entornos efímeros automáticos solo deben desplegar ramas internas o requerir etiqueta aprobada por un mantenedor.

#### Ejercicio verificable 3
Cuando creas un workflow de limpieza automática de entornos efímeros al cerrarse o mergearse un Pull Request, ¿qué valor exacto de `types:` debes escuchar en `on: pull_request:` y qué propiedad `cancel-in-progress` conviene usar en `concurrency`?

**Respuesta esperada:** types: [closed] y cancel-in-progress: false
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra el módulo verificando tus workflows OCI y efímeros:
1. Confirma el uso de `cache-to: type=gha,mode=max` y captura de `outputs.digest` sin `push` en PRs.
2. Verifica tu `Dockerfile.multi` usando `$BUILDPLATFORM` y `$TARGETARCH` sin usar `load: true` junto a múltiples plataformas.
3. Revisa la pareja `preview-up.yml` + `preview-cleanup.yml` asegurando `types: [closed]` y bloqueo contra forks no confiables.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Workflow de build OCI multi-arch con caché remota, digest inmutable y preview environments* en `~/labs/cicd/m4`. En el [Módulo 5: Despliegues y Flags](/curso/cicd/5) tomarás exactamente esta base para construir **Estrategias de despliegue continuo y Feature Flags**.
