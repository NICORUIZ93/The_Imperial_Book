# Módulo 10: Automatización y productividad avanzada: Hooks, Worktrees y .gitattributes

> **De dónde venimos:** En el [Módulo 9: Tags y SemVer](/curso/git/9) dejaste listo en `~/labs/git/aurora-repo`: *Tag anotado v1.0.0 creado y sincronizado con origin en aurora-repo*. Seguimos trabajando dentro de **la misma carpeta `~/labs/git/aurora-repo`** de **Repositorio Tienda Aurora (aurora-repo)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Automatización y productividad avanzada: Hooks, Worktrees y .gitattributes**.

## Aprende construyendo

### Tema 1: Git Hooks versionables con core.hooksPath (pre-commit anti-secretos) · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear `.githooks/pre-commit` con permiso ejecutable (`chmod +x`): Revisa el diff en staging buscando patrones prohibidos (`PRIVATE KEY`, `sk_live_`)
- activar `git config core.hookspath .githooks`: Conecta los hooks versionados al repo
- recordar que los hooks locales son conveniencia; la seguridad obligatoria siempre se duplica en ci: Porque localmente alguien podría usar `--no-verify`

> **Antes de empezar:** Los hooks en `.git/hooks/` no se suben a Git porque `.git` es local. Usando una carpeta `.githooks/` y `git config core.hooksPath .githooks`, todo el equipo comparte el mismo escudo automático.

> **Problema real:** Un desarrollador sube accidentalmente `API_KEY=sk_live_...` a un repositorio público.

> **Modelo mental:** Un hook `pre-commit` es un guardia automático que inspecciona los archivos en Staging justo antes de sellar el commit: si detecta una palabra secreta o error de sintaxis, detiene el commit al instante.

#### Cómo funciona

```mermaid
flowchart LR
  Com["git commit"] --> Hook[".githooks/pre-commit"]
  Hook -->|"0 (OK)"| Save["Commit creado"]
  Hook -->|"1 (Alerta)"| Stop["Commit bloqueado"]
```

1. **Crear `.githooks/pre-commit` con permiso ejecutable (`chmod +x`):** Revisa el diff en staging buscando patrones prohibidos (`PRIVATE KEY`, `sk_live_`).
2. **Activar `git config core.hooksPath .githooks`:** Conecta los hooks versionados al repo.
3. **Recordar que los hooks locales son conveniencia; la seguridad obligatoria SIEMPRE se duplica en CI:** Porque localmente alguien podría usar `--no-verify`.

#### Glosario del tema
- **Git Hook (`pre-commit`):** Script ejecutado automáticamente por Git antes de crear un commit; si devuelve código distinto de 0, cancela el commit.
- **`core.hooksPath`:** Configuración de Git para apuntar los hooks a una carpeta versionada en el repositorio.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Repositorio Tienda Aurora (aurora-repo)** · Carpeta única `~/labs/git/aurora-repo` · Archivo que creas o editas ahora: `.githooks/pre-commit` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/git/aurora-repo`: `.git` · Comando para probarlo: `chmod +x .githooks/pre-commit && git config core.hooksPath .githooks && git add .githooks/pre-commit && git commit -m "chore: agregar hook pre-commit anti-secretos"`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p .githooks
```

**Paso 2 — Escribe `.githooks/pre-commit`** dentro de `~/labs/git/aurora-repo`:

```bash
#!/usr/bin/env bash
set -euo pipefail
if git diff --cached | grep -qE "BEGIN (RSA|OPENSSH) PRIVATE KEY|sk_live_"; then
  echo "BLOQUEADO: se detecto un posible secreto en Staging."
  exit 1
fi
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
chmod +x .githooks/pre-commit && git config core.hooksPath .githooks && git add .githooks/pre-commit && git commit -m "chore: agregar hook pre-commit anti-secretos"
```

El propio commit pasó por tu nuevo hook `pre-commit` y quedó activo para proteger todos los commits futuros.

> **Salida esperada:**
> ```text
> [main ...] chore: agregar hook pre-commit anti-secretos
> ```

> **Trampa común:** Poner una suite de pruebas de 10 minutos dentro de `pre-commit`: todo el equipo terminará usando `--no-verify` para saltárselo.

> **Si algo falla:**
> - **Hook no se ejecuta:** Verifica permisos con `chmod +x .githooks/pre-commit` y confirma `git config --get core.hooksPath`.

> **Dudas frecuentes:**
> - *¿Qué herramientas gestionan hooks en equipos grandes?* `pre-commit` (Python/multilenguaje), `lefthook` (muy rápido en Go) o `husky` (Node).

#### Ejercicio verificable 1
¿Por qué las verificaciones de un hook `pre-commit` también deben ejecutarse obligatoriamente en CI en el servidor?

**Respuesta esperada:** Porque los hooks locales pueden omitirse con --no-verify o no estar activados en la máquina de un desarrollador

</details>

### Tema 2: Trabajar en dos ramas a la vez sin stash ni recompilar: git worktree · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear un worktree temporal con `git worktree add`: Dos ramas abiertas simultáneamente sin duplicar `.git`
- listar worktrees activos con `git worktree list`: Control claro de carpetas abiertas
- eliminar el worktree limpiamente con `git worktree remove`: Nunca lo borres solo con `rm -rf` sin correr `git worktree prune`

> **Antes de empezar:** Estás en una rama grande con 15 archivos editados y necesitas revisar un PR urgente en `main` sin hacer `stash` ni destruir tu caché de compilación.

> **Problema real:** Cambiar de rama con `git switch` obliga a reinstalar dependencias y perder el contexto abierto en tu editor.

> **Modelo mental:** `git worktree add ../aurora-hotfix main` abre una **segunda carpeta física** vinculada al mismo `.git` donde puedes abrir `main` en otra ventana de tu editor en paralelo.

#### Cómo funciona

```mermaid
flowchart LR
  Git[".git compartido"] --> W1["~/labs/git/aurora-repo (rama feature)"]
  Git --> W2["../aurora-wt-check (rama hotfix)"]
```

1. **Crear un worktree temporal con `git worktree add`:** Dos ramas abiertas simultáneamente sin duplicar `.git`.
2. **Listar worktrees activos con `git worktree list`:** Control claro de carpetas abiertas.
3. **Eliminar el worktree limpiamente con `git worktree remove`:** Nunca lo borres solo con `rm -rf` sin correr `git worktree prune`.

#### Glosario del tema
- **`git worktree`:** Permite tener múltiples directorios de trabajo simultáneos en distintas ramas compartiendo el mismo repositorio `.git`.
- **Regla de exclusividad:** Git impide abrir exactamente la misma rama en dos worktrees a la vez para evitar conflictos internos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Repositorio Tienda Aurora (aurora-repo)** · Carpeta única `~/labs/git/aurora-repo` · Archivo que creas o editas ahora: `24_practica_worktree.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/git/aurora-repo`: `.git` · Comando para probarlo: `bash 24_practica_worktree.sh`.

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `24_practica_worktree.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
git worktree remove ../aurora-wt-demo >/dev/null 2>&1 || true
git worktree add -b demo/wt ../aurora-wt-demo HEAD
git worktree list
git worktree remove ../aurora-wt-demo
git branch -d demo/wt
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
bash 24_practica_worktree.sh
```

Creaste una segunda carpeta en otra rama en menos de 1 segundo y la limpiaste sin dejar rastro.

> **Salida esperada:**
> ```text
> Lista con 2 worktrees -> eliminado limpiamente
> ```

> **Trampa común:** Borrar un worktree con `rm -rf` y luego intentar usar esa rama: Git creerá que sigue ocupada hasta que ejecutes `git worktree prune`.

> **Si algo falla:**
> - **Nota:** Al ser carpetas separadas, cada worktree tiene su propio `node_modules`/`build` sin pisarse.

> **Dudas frecuentes:**
> - *¿Cuándo brilla más `worktree`?* Para revisar PRs urgentes o correr pruebas largas en una rama mientras sigues programando en otra.

#### Ejercicio verificable 2
¿Qué ventaja ofrece `git worktree` frente a `git stash` + `git switch` cuando surge una revisión urgente?

**Respuesta esperada:** Permite abrir otra rama en una carpeta paralela sin guardar cambios a medias ni invalidar el estado y cachés de tu carpeta principal

</details>

### Tema 3: Normalizar saltos de línea (LF/CRLF) y binarios con .gitattributes y Git LFS · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear `.gitattributes` fijando `eol=lf` en código y scripts `.sh`: Evita el clásico error `^M: bad interpreter` en scripts Bash creados en Windows
- conocer git lfs para activos binarios >10 mb (modelos 3d, datasets, videos): Mantiene rápido `git clone`
- guardar `.gitattributes` en el repositorio: Aplica automáticamente a todo el equipo

> **Antes de empezar:** Un compañero en Windows abre un archivo creado en macOS/Linux y su editor cambia todos los saltos de línea de `LF` a `CRLF`: el `git diff` marca las 500 líneas como cambiadas.

> **Problema real:** Diffs gigantes falsos por culpa de `CRLF` vs `LF`, o un repositorio que pesa 4 GB porque alguien subió videos/PSD binarios a Git.

> **Modelo mental:** `.gitattributes` fija saltos de línea `LF` uniformes para todos los sistemas operativos, y **Git LFS** sustituye archivos binarios pesados por punteros livianos en Git.

#### Cómo funciona

```mermaid
flowchart LR
  Attr[".gitattributes (* text=auto eol=lf)"] --> Clean["Cero diffs falsos Windows/Mac/Linux"]
```

1. **Crear `.gitattributes` fijando `eol=lf` en código y scripts `.sh`:** Evita el clásico error `^M: bad interpreter` en scripts Bash creados en Windows.
2. **Conocer Git LFS para activos binarios >10 MB (modelos 3D, datasets, videos):** Mantiene rápido `git clone`.
3. **Guardar `.gitattributes` en el repositorio:** Aplica automáticamente a todo el equipo.

#### Glosario del tema
- **`.gitattributes`:** Archivo versionado que define políticas por extensión (saltos de línea, diff personalizado, Git LFS).
- **Git LFS:** Extensión de Git que guarda archivos binarios grandes fuera del historial de objetos dejando pequeños punteros de texto.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Repositorio Tienda Aurora (aurora-repo)** · Carpeta única `~/labs/git/aurora-repo` · Archivo que creas o editas ahora: `.gitattributes` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/git/aurora-repo`: `.git` · Comando para probarlo: `git add .gitattributes && git commit -m "chore: normalizar saltos de linea LF en .gitattributes"`.

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `.gitattributes`:

```text
* text=auto eol=lf
*.sh text eol=lf
*.png binary
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
git add .gitattributes && git commit -m "chore: normalizar saltos de linea LF en .gitattributes"
```

Aseguras que ningún script `.sh` de Tienda Aurora se rompa al editarse desde Windows.

> **Salida esperada:**
> ```text
> [main ...] chore: normalizar saltos de linea LF en .gitattributes
> ```

> **Trampa común:** Subir videos, backups `.sql` de 500 MB o binarios `.jar` al historial normal de Git: aunque luego los borres con `git rm`, siguen pesando 500 MB en el historial para siempre.

> **Si algo falla:**
> - **Limpiar un archivo gigante ya metido en historial antiguo:** Usa la herramienta `git-filter-repo` (sucesora oficial del lento `filter-branch`).

> **Dudas frecuentes:**
> - *¿Puedo usar `git clone --depth 1` en CI?* Sí: un *shallow clone* descarga solo el último commit acelerando enormemente pipelines.

#### Ejercicio verificable 3
¿Qué problema clásico entre Windows y macOS/Linux elimina declarar `*.sh text eol=lf` en `.gitattributes`?

**Respuesta esperada:** Evita saltos de línea CRLF que generan diffs falsos masivos y rompen la ejecución de scripts Bash en Linux/macOS

</details>

> **Hacia dónde vamos:** Ya tienes listo *Hook pre-commit versionado en .githooks/ y manejo de múltiples ramas con git worktree* dentro de `~/labs/git/aurora-repo`. En el [Módulo 11: Flujos de equipo](/curso/git/11) continuaremos sobre estos mismos archivos para avanzar a **Flujos de trabajo en equipo: Trunk-Based Development, GitFlow y Monorepos**.
