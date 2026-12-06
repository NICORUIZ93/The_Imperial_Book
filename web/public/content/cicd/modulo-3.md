# Módulo 3: Artefactos reproducibles, versionado SemVer y empaquetado de contenedores

> **De dónde venimos:** En el [Módulo 2: Puertas de calidad](/curso/cicd/2) dejaste listo en `~/labs/cicd/aurora-ci`: *Script scripts/puerta_calidad.sh verificando formato, sintaxis y pruebas*. Seguimos trabajando dentro de **la misma carpeta `~/labs/cicd/aurora-ci`** de **Pipeline Tienda Aurora (aurora-ci)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Artefactos reproducibles, versionado SemVer y empaquetado de contenedores**.

## Aprende construyendo

### Tema 1: Empaquetar artefactos deterministas con huella SHA-256 · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear `scripts/empaquetar.sh` produciendo `dist/aurora-ci.tar.gz` y su checksum: Reproducible localmente y en CI
- usar siempre `npm ci` / lockfiles bloqueados: Mismo árbol de dependencias siempre
- limpiar `dist/` en `.gitignore`: Los artefactos compilados viven en Releases/Registry, nunca en Git

> **Antes de empezar:** Cada commit en `main` debe producir un paquete inmutable verificable por checksum para nunca recompilar al pasar de staging a producción.

> **Problema real:** Recompilar en producción descarga una versión menor distinta de una librería y rompe el despliegue.

> **Modelo mental:** Generar un paquete `.tar.gz` (o imagen Docker) + archivo `.sha256` te da una huella matemática exacta de qué se probó y qué se desplegó.

#### Cómo funciona

```mermaid
flowchart LR
  Src["app/ + package.json"] -->|"Empaquetar"| Dist["dist/aurora-ci.tar.gz + .sha256"] --> Prom["Mismo artefacto a Staging y Prod"]
```

1. **Crear `scripts/empaquetar.sh` produciendo `dist/aurora-ci.tar.gz` y su checksum:** Reproducible localmente y en CI.
2. **Usar siempre `npm ci` / lockfiles bloqueados:** Mismo árbol de dependencias siempre.
3. **Limpiar `dist/` en `.gitignore`:** Los artefactos compilados viven en Releases/Registry, nunca en Git.

#### Glosario del tema
- **Artefacto inmutable:** Paquete o imagen construida una sola vez por commit y promovida sin cambios a través de entornos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline Tienda Aurora (aurora-ci)** · Carpeta única `~/labs/cicd/aurora-ci` · Archivo que creas o editas ahora: `scripts/empaquetar.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/cicd/aurora-ci`: `scripts/puerta_calidad.sh` · Comando para probarlo: `bash scripts/empaquetar.sh`.

Asegúrate de estar dentro de `~/labs/cicd/aurora-ci` y crea o actualiza `scripts/empaquetar.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
mkdir -p dist
tar -czf dist/aurora-ci.tar.gz app package.json
if command -v sha256sum >/dev/null 2>&1; then sha256sum dist/aurora-ci.tar.gz > dist/aurora-ci.tar.gz.sha256; else shasum -a 256 dist/aurora-ci.tar.gz > dist/aurora-ci.tar.gz.sha256; fi
cat dist/aurora-ci.tar.gz.sha256
```

Ejecuta en tu terminal dentro de `~/labs/cicd/aurora-ci`:

```bash
bash scripts/empaquetar.sh
```

Acabas de empaquetar tu app real y calcular su huella criptográfica SHA-256 lista para publicar.

> **Salida esperada:**
> ```text
> <hash-sha256>  dist/aurora-ci.tar.gz
> ```

> **Trampa común:** Subir carpetas `dist/` o binarios compilados a Git en lugar de publicarlos como artefactos de CI/Releases.

> **Si algo falla:**
> - **En GitHub Actions:** Usa `actions/upload-artifact@v4` entre jobs y `gh release create` para versiones finales.

> **Dudas frecuentes:**
> - *¿Cómo verifico el paquete antes de desplegar?* Con `sha256sum -c dist/aurora-ci.tar.gz.sha256`.

#### Ejercicio verificable 1
¿Qué garantiza el principio «build once, promote everywhere» en un pipeline de CI/CD?

**Respuesta esperada:** Que el artefacto exacto verificado en staging es idéntico bit a bit al que se despliega en producción sin recompilaciones intermedias

</details>

### Tema 2: Publicar imágenes Docker en GHCR con tags SHA + SemVer y caché BuildKit · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- construir en prs con `push: false` (solo valida que compila): Publicar con `push: true` únicamente en `main` o tags `v*`
- activar `cache-from: type=gha` y `cache-to: type=gha,mode=max`: Compilaciones en segundos
- exportar el `digest` (`sha256:...`) como output del job para el deploy: Máxima inmutabilidad

> **Antes de empezar:** En proyectos modernos el artefacto estándar es una imagen OCI publicada en GHCR (`ghcr.io`), ECR o Artifact Registry.

> **Problema real:** Etiquetar imágenes solo con `:latest` impide saber qué commit corre en producción y rompe rollbacks.

> **Modelo mental:** Etiqueta SIEMPRE por commit (`:sha-abc1234`) y opcionalmente por tag SemVer (`:1.2.0`), y usa `GITHUB_TOKEN` con `packages: write` solo en el job de publicación.

#### Cómo funciona

```mermaid
flowchart LR
  Build["docker/build-push-action (BuildKit cache)"] -->|"push solo en main/tags"| GHCR["ghcr.io/aurora/app:sha-abc1234"]
```

1. **Construir en PRs con `push: false` (solo valida que compila):** Publicar con `push: true` únicamente en `main` o tags `v*`.
2. **Activar `cache-from: type=gha` y `cache-to: type=gha,mode=max`:** Compilaciones en segundos.
3. **Exportar el `digest` (`sha256:...`) como output del job para el deploy:** Máxima inmutabilidad.

#### Glosario del tema
- **`packages: write`:** Permiso granular de GitHub Actions que autoriza al `GITHUB_TOKEN` efímero a subir imágenes a `ghcr.io`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline Tienda Aurora (aurora-ci)** · Carpeta única `~/labs/cicd/aurora-ci` · Archivo que creas o editas ahora: `docs/ghcr-publicacion.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/cicd/aurora-ci`: `scripts/empaquetar.sh` · Comando para probarlo: `test -f docs/ghcr-publicacion.md && echo "Guia GHCR lista"`.

Asegúrate de estar dentro de `~/labs/cicd/aurora-ci` y crea o actualiza `docs/ghcr-publicacion.md`:

```markdown
# Publicación segura a GHCR
- PR: `push: false` + smoke test local.
- `main` / tag `v*`: `permissions: packages: write` -> `push: true` con tags `:sha-<commit>` y `:<semver>`.
```

Ejecuta en tu terminal dentro de `~/labs/cicd/aurora-ci`:

```bash
test -f docs/ghcr-publicacion.md && echo "Guia GHCR lista"
```

Así jamás publicas imágenes de ramas experimentales ni usas contraseñas manuales de Docker Hub.

> **Salida esperada:**
> ```text
> Guia GHCR lista
> ```

> **Trampa común:** Hacer `push: true` sobre eventos `pull_request` (sobrescribe tags o falla en forks).

> **Si algo falla:**
> - **Nota:** Usa `docker/metadata-action@v5` para generar tags SemVer, SHA y etiquetas OCI automáticamente.

> **Dudas frecuentes:**
> - *¿Cómo firmo la imagen publicada?* Con `sigstore/cosign-installer` + `cosign sign` usando OIDC (sin llaves privadas).

#### Ejercicio verificable 2
¿Por qué el paso `docker/build-push-action` debe tener `push: false` en Pull Requests y `push: true` solo en `main` o tags?

**Respuesta esperada:** Para validar el Dockerfile en cada PR sin contaminar el registro de producción con artefactos no aprobados

</details>

### Tema 3: Versionado SemVer y Releases automáticos desde Conventional Commits · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- mantener disciplina de conventional commits en títulos de pr (squash merge): Garantiza un changelog limpio y legible
- revisar el pr de release antes de publicar: Control humano sobre el momento exacto del lanzamiento
- disparar el workflow de publicación final al crearse el tag `v*`: Cadena 100 % trazable

> **Antes de empezar:** Escribir changelogs y calcular a mano si toca `1.3.0` o `1.2.4` consume tiempo y produce olvidos.

> **Problema real:** Un equipo publica releases sin notas de cambio y nadie sabe qué entró en producción esta semana.

> **Modelo mental:** Herramientas como **Release Please** o **Semantic Release** leen tus commits (`fix:`, `feat:`, `feat!:`), abren un PR de release con `CHANGELOG.md` actualizado y al aprobar crean el tag SemVer y GitHub Release automáticamente.

#### Cómo funciona

```mermaid
flowchart LR
  CC["Commits feat:/fix: en main"] --> RP["Release Please"] --> Rel["Tag v1.1.0 + CHANGELOG + GitHub Release"]
```

1. **Mantener disciplina de Conventional Commits en títulos de PR (Squash Merge):** Garantiza un changelog limpio y legible.
2. **Revisar el PR de release antes de publicar:** Control humano sobre el momento exacto del lanzamiento.
3. **Disparar el workflow de publicación final al crearse el tag `v*`:** Cadena 100 % trazable.

#### Glosario del tema
- **Release Please:** Acción open-source de Google que automatiza versiones SemVer, `CHANGELOG.md` y GitHub Releases mediante PRs desde Conventional Commits.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline Tienda Aurora (aurora-ci)** · Carpeta única `~/labs/cicd/aurora-ci` · Archivo que creas o editas ahora: `docs/releases-automaticos.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/cicd/aurora-ci`: `docs/ghcr-publicacion.md` · Comando para probarlo: `test -f docs/releases-automaticos.md && echo "Guia releases lista"`.

Asegúrate de estar dentro de `~/labs/cicd/aurora-ci` y crea o actualiza `docs/releases-automaticos.md`:

```markdown
# Releases automáticos con Conventional Commits
- `fix:` -> incrementa PATCH (`1.0.1`)
- `feat:` -> incrementa MINOR (`1.1.0`)
- `feat!:` / `BREAKING CHANGE` -> incrementa MAJOR (`2.0.0`)
```

Ejecuta en tu terminal dentro de `~/labs/cicd/aurora-ci`:

```bash
test -f docs/releases-automaticos.md && echo "Guia releases lista"
```

Unir Squash Merge + Conventional Commits + Release Please convierte los releases en algo sin esfuerzo.

> **Salida esperada:**
> ```text
> Guia releases lista
> ```

> **Trampa común:** Dar permisos al bot para empujar directo a `main` saltándose reglas de protección en lugar de abrir un Release PR.

> **Si algo falla:**
> - **Nota:** Si el workflow que crea el tag usa `GITHUB_TOKEN`, por seguridad GitHub no dispara otro workflow `on: push: tags` (usa un paso en el mismo workflow o GitHub App token).

> **Dudas frecuentes:**
> - *¿Debo publicar una release en cada commit en APIs SaaS?* En APIs SaaS suele bastar tag `sha-...` continuo; SemVer brilla en librerías, SDKs y apps móviles.

#### Ejercicio verificable 3
¿Cómo sabe Release Please si la próxima versión debe subir MAJOR, MINOR o PATCH?

**Respuesta esperada:** Analizando los prefijos de Conventional Commits (BREAKING CHANGE/!, feat:, fix:) desde la última etiqueta

</details>

> **Hacia dónde vamos:** Ya tienes listo *Script de empaquetado con checksum SHA-256 y workflow de publicación* dentro de `~/labs/cicd/aurora-ci`. En el [Módulo 4: DevSecOps en CI](/curso/cicd/4) continuaremos sobre estos mismos archivos para avanzar a **DevSecOps en el pipeline: secretos, SCA, SAST y seguridad de la cadena de suministro**.
