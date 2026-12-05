# Módulo 4: Git a escala: worktrees, sparse-checkout y monorepos

> Domina flujos profesionales en repositorios grandes: trabajar en dos ramas simultáneamente con `git worktree` sin ensuciar builds, clonar solo metadatos bajo demanda con `--filter=blob:none` y mantener sano el almacenamiento de Git.

## Aprende construyendo

### Tema 1: Trabajo paralelo sin stashes con `git worktree` · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- abrir una segunda rama del mismo repositorio en otra carpeta física mediante `git worktree`;
- evitar `git stash` constantes y recompilaciones completas al atender un hotfix;
- listar y limpiar worktrees temporales ordenadamente.

> **Problema real:** estás a mitad de una refactorización grande con archivos sin compilar y te piden revisar un bug urgente en `main`; si haces `stash` + `checkout`, pierdes el caché de compilación y corres riesgo de mezclar cambios sin querer.

> **Modelo mental:** `git worktree` conecta dos escritorios físicos al mismo archivador `.git`: compartes historial y objetos sin duplicar el repositorio, pero cada carpeta tiene su propia rama y working tree aislados.

#### Cómo funciona

```mermaid
flowchart LR
  GitDir[".git compartido (objetos e historia)"] --> W1["Carpeta principal: feat/nueva-api"]
  GitDir --> W2["../hotfix-urgente: main / fix"]
```

Enlazar una segunda carpeta con `git worktree add ../hotfix-urgente main` comparte la misma base de objetos `.git` sin clonar el repositorio, pero separa por completo el **working tree** y la rama activa (sin permitir la misma rama abierta en dos sitios). Así resuelves un parche urgente en `../hotfix-urgente` mientras tu directorio principal preserva archivos sin terminar y cachés de compilación en `feat/nueva-api`. Evitas malabares con `git stash` y al acabar liberas la referencia con `git worktree remove`.

#### Glosario del tema
- **Worktree:** directorio de trabajo enlazado al mismo `.git` principal donde puedes tener otra rama abierta en paralelo (sin poder tener exactamente la misma rama checked out en dos sitios a la vez).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Crea un worktree paralelo en otro directorio, haz un commit allí y verifica que aparece inmediatamente en el historial del repositorio principal:

```bash
mkdir -p lab-worktree && cd lab-worktree
git init -q -b main && git config user.name "Dev" && git config user.email "dev@ejemplo.dev"
echo app > index.js && git add . && git commit -qm "init"
git checkout -qb feat/ui
echo "// en progreso sin terminar" > wip.js

git worktree add ../lab-hotfix main
git -C ../lab-hotfix checkout -b hotfix/typo
echo "// parche rapido" >> ../lab-hotfix/index.js
git -C ../lab-hotfix commit -qam "fix urgente en hotfix"

git worktree list
git log --oneline --all --graph
git worktree remove ../lab-hotfix
```

> **Trampa común:** borrar manualmente la carpeta del worktree con `rm -rf` sin ejecutar `git worktree remove` o `git worktree prune`; Git seguirá creyendo que esa rama está bloqueada en ese directorio.

#### Ejercicio verificable 1
¿Qué restricción impone `git worktree` respecto a la rama que abres en el directorio secundario?

**Respuesta esperada:** no puedes abrir la misma rama que ya está activa en otro worktree|no puede estar en uso en otro worktree|rama única por worktree
</details>

### Tema 2: Clonado parcial (`--filter=blob:none`) y `sparse-checkout` · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- acelerar clones en repositorios enormes descargando árboles sin historial completo de blobs (`--filter=blob:none`);
- limitar los archivos materializados en disco con `git sparse-checkout` (modo cone);
- comparar `--depth=1` (*shallow*) frente a `--filter=blob:none` (*treeless/blobless*).

> **Problema real:** un monorepo empresarial tiene 120 000 commits y 8 GB de historial multimedia; un `git clone` estándar tarda 20 minutos y llena el disco cuando solo trabajas en `services/pagos/`.

> **Modelo mental:** `--filter=blob:none` descarga todo el mapa de calles (commits y árboles) pero solo pide los edificios (archivos pesados) de las versiones que realmente abres; `sparse-checkout` solo amuebla la oficina de tu equipo.

#### Cómo funciona

```mermaid
flowchart LR
  Clone["git clone --filter=blob:none --sparse"] --> Tree["Historial de commits + árboles (~MB)"]
  Tree -->|"git sparse-checkout set apps/api"| Disk["Solo carpeta asignada en disco"]
```

Lanzar `git clone --filter=blob:none --sparse` descarga todo el grafo de commits y árboles en pocos megabytes, pero pospone la descarga de archivos pesados antiguos hasta que realmente los abras. A diferencia de `--depth=1`, que recorta ancestros e inutiliza `git bisect` o `git blame`, el clon *blobless* conserva el historial completo. Después, `git sparse-checkout set apps/api` (en modo `--cone`) materializa en disco solo la carpeta asignada, ahorrando minutos de red y gigabytes en monorepos gigantes.

#### Glosario del tema
- **Clon *blobless* (`--filter=blob:none`):** descarga todos los commits y árboles pero difiere la descarga del contenido de archivos antiguos hasta que hagas checkout o `git show` de ellos.
- **`sparse-checkout`:** mecanismo para mantener visibles en el working tree únicamente subdirectorios específicos de un monorepo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Simula un monorepo con dos servicios y observa cómo `sparse-checkout` en modo cone materializa solo el servicio asignado:

```bash
mkdir -p mono-origin/{apps/api,apps/web,docs} && cd mono-origin
git init -q -b main && git config user.name "Dev" && git config user.email "dev@ejemplo.dev"
echo "api" > apps/api/server.js
echo "web" > apps/web/app.js
echo "manual" > docs/guia.md
git add . && git commit -qm "estructura monorepo"
cd ..

git clone --no-checkout --filter=blob:none "file://$(pwd)/mono-origin" mono-local
cd mono-local
git sparse-checkout init --cone
git sparse-checkout set apps/api
git checkout main
ls apps # solo contiene 'api' en disco
```

> **Trampa común:** usar `--depth=1` para trabajo diario y luego intentar hacer `git bisect` o `git blame`: el clon superficial no tiene ancestros históricos. Si necesitas historial con mínimo tamaño inicial, prefiere `--filter=blob:none`.

#### Ejercicio verificable 2
¿Qué opción de `git clone` evita descargar versiones históricas de archivos pesados manteniendo completo el historial de commits?

**Respuesta esperada:** --filter=blob:none
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Combina un clon parcial `--filter=blob:none` con `git worktree` para verificar en local que puedes aislar dos tareas concurrentes sin duplicar el historial completo en disco.
