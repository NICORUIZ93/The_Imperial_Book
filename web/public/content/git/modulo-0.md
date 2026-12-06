# Módulo 0: Qué es Git y tu primer repositorio desde cero absoluto

> **De dónde venimos:** Empiezas desde cero absoluto: no necesitas haber programado antes ni conocer palabras técnicas. Trabajaremos todo el curso en una sola carpeta viva `~/labs/git/aurora-repo` construyendo paso a paso **Repositorio Tienda Aurora (aurora-repo)**, empezando por algo muy pequeño y creciendo poco a poco hasta nivel profesional.

## Aprende construyendo

### Tema 1: Qué es el control de versiones (como puntos de guardado en un videojuego) · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- comprobar que git está instalado: Ejecuta `git --version` en tu terminal
- configurar tu nombre y correo: Así cada foto lleva tu firma como autor
- inicializar tu carpeta única `~/labs/git/aurora-repo`: Todo el curso vivirá dentro de este mismo repositorio

> **Antes de empezar:** ¿Alguna vez guardaste `proyecto_final.txt`, `proyecto_final_v2.txt` y `proyecto_definitivo_ahora_si.txt`? Git existe para que nunca más tengas que hacer eso.

> **Problema real:** Al borrar algo importante por error o trabajar con otra persona, pierdes horas reconstruyendo qué cambió y cuándo.

> **En palabras sencillas:** Git es una máquina del tiempo con **puntos de guardado** (*commits*): cada vez que terminas un avance pequeño, sacas una foto con un mensaje explicando qué hiciste y puedes volver a esa foto cuando quieras.

#### Cómo funciona

```mermaid
flowchart LR
  Init["git init"] --> W["Carpeta de trabajo"] --> C1["Commit 1: foto segura"]
```

1. **Comprobar que Git está instalado:** Ejecuta `git --version` en tu terminal.
2. **Configurar tu nombre y correo:** Así cada foto lleva tu firma como autor.
3. **Inicializar tu carpeta única `~/labs/git/aurora-repo`:** Todo el curso vivirá dentro de este mismo repositorio.

#### Glosario del tema
- **Repositorio (repo):** Carpeta normal que contiene una subcarpeta oculta `.git` donde Git guarda toda la historia.
- **`git init`:** Comando que convierte una carpeta normal en un repositorio Git nuevo.


[Laboratorio visual interactivo: Grafo Git DAG (commit, ramas, merge y rebase)](/visuals/temas/git/grafo-ramas-rebase.html)


> **En 60 segundos:** **Qué resuelve:** guardar el historial verificable de tu proyecto, trabajar en paralelo con ramas y recuperar trabajo tras cualquier accidente. **Úsalo** desde el minuto 1 de cualquier proyecto. **Evita** trabajar directamente sobre `main` o hacer un solo commit gigante «cambios finales».

> **Sí vs No:**
> - Sí — Commits pequeños con mensaje claro del «por qué», ramas cortas por feature y `git reflog` cuando creas que perdiste un commit.
> - No — Ejecutar `git push --force` sobre ramas compartidas (`main`) ni subir archivos `.env` o `node_modules` al repositorio.

> **Predice antes de ejecutar:** Si ejecutas `git reset --hard HEAD~2` por accidente y ves desaparecer tus dos últimos commits en `git log`, ¿están perdidos para siempre?
>
> Respuesta: **No.** Mientras no pase la recolección de basura de Git (semanas), `git reflog` conserva el hash exacto de tus commits anteriores y puedes restaurarlos en 1 comando.

> **Consejo de comunidad y producción:** En `r/learnprogramming` y los talleres de **Midudev** y **MoureDev**, aprender `git status`, `git diff`, `git switch` y `git reflog` quita el 100 % del miedo a Git. Nunca entres en pánico: en Git casi todo lo que ya fue commiteado es recuperable. Referente en YouTube: [MoureDev (Git y GitHub)](https://www.youtube.com/@mouredev).

#### Instalación del ambiente desde cero (Windows, macOS y Linux)

No damos por instalada ninguna herramienta en tu equipo. Instala **Git y editor de texto (VS Code)** según tu sistema operativo:

| Sistema Operativo | Comando oficial de instalación |
|---|---|
| **Windows 11/10** (PowerShell) | `winget install -e --id Git.Git Microsoft.VisualStudioCode` |
| **macOS** (Terminal + Homebrew) | `brew install git && brew install --cask visual-studio-code` |
| **Linux** (Ubuntu / Debian) | `sudo apt update && sudo apt install -y git` |

**Verificación rápida en tu terminal:**
```bash
git --version && git config --global user.name "Tu Nombre"
```

> **Si la terminal dice "comando no encontrado" (`PATH`):** cierra y abre una terminal nueva tras instalar; en Windows verifica *Variables de entorno → Path*, y en macOS Apple Silicon comprueba que `/opt/homebrew/bin` esté cargado en `~/.zshrc`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Repositorio Tienda Aurora (aurora-repo)** · Carpeta única `~/labs/git/aurora-repo` · Archivo que creas o editas ahora: `01_init.sh` · Qué tienes listo antes de este paso: carpeta nueva `~/labs/git/aurora-repo` (todavía vacía: la creas ahora mismo en el Paso 1) · Comando para probarlo: `bash 01_init.sh`.

**Paso 1 — Crea la carpeta del proyecto** (solo la primera vez):

```bash
mkdir -p ~/labs/git/aurora-repo && cd ~/labs/git/aurora-repo
```

**Paso 2 — Crea el archivo `01_init.sh`** dentro de `~/labs/git/aurora-repo`:

```bash
#!/usr/bin/env bash
set -euo pipefail
git init -b main
git config user.name "Estudiante Aurora"
git config user.email "estudiante@aurora.local"
git status
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
bash 01_init.sh
```

Acabas de crear el repositorio real con rama principal `main` y tu identidad local configurada dentro de `~/labs/git/aurora-repo`.

> **Salida esperada:**
> ```text
> On branch main
> No commits yet
> ```

> **Trampa común:** Ejecutar `git init` dentro de tu carpeta personal `~` entera en vez de dentro de `~/labs/git/aurora-repo`.

> **Si algo falla:**
> - **`git: command not found`:** Instala Git desde git-scm.com (o `xcode-select --install` en macOS / `sudo apt install git` en Ubuntu).

> **Dudas frecuentes:**
> - *¿Puedo usar `git config --global`?* Sí, para configurar tu nombre y correo una sola vez para todos tus proyectos.

#### Ejercicio verificable 1
¿Qué comando crea un repositorio Git nuevo con la rama principal llamada `main`?

**Respuesta esperada:** git init -b main

</details>

### Tema 2: Las tres zonas de Git: carpeta de trabajo, área de preparación y commit · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear tu primer archivo real `catalogo.txt`: Un archivo sencillo de Tienda Aurora
- pasarlo a la caja con `git add catalogo.txt`: Prepara el archivo para el commit
- sellar tu primera foto con `git commit -m "..."`: Queda guardado permanentemente en el historial

> **Antes de empezar:** Para entender Git sin memorizar comandos a ciegas, solo necesitas imaginar 3 mesas seguidas.

> **Problema real:** Principiantes hacen `git commit` sin `git add` y se preguntan por qué Git dice «nothing added to commit».

> **En palabras sencillas:** Mesa 1 (**Working Directory**): tu escritorio donde escribes archivos. Mesa 2 (**Staging Area** con `git add`): la caja donde pones solo lo que quieres enviar hoy. Mesa 3 (**Repository** con `git commit`): el álbum permanente donde queda sellada la foto.

#### Cómo funciona

```mermaid
flowchart LR
  WD["1. Escritorio (editar)"] -->|"git add"| ST["2. Caja (Staging)"] -->|"git commit"| RP["3. Álbum (Commit)"]
```

1. **Crear tu primer archivo real `catalogo.txt`:** Un archivo sencillo de Tienda Aurora.
2. **Pasarlo a la caja con `git add catalogo.txt`:** Prepara el archivo para el commit.
3. **Sellar tu primera foto con `git commit -m "..."`:** Queda guardado permanentemente en el historial.

#### Glosario del tema
- **Staging Area (Index):** Zona intermedia donde eliges exactamente qué cambios entrarán en tu próximo commit.
- **Commit:** Instantánea inmutable del proyecto identificada por un código único (hash SHA).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Repositorio Tienda Aurora (aurora-repo)** · Carpeta única `~/labs/git/aurora-repo` · Archivo que creas o editas ahora: `catalogo.txt` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/git/aurora-repo`: `.git` · Comando para probarlo: `git add catalogo.txt && git commit -m "feat: agregar catalogo inicial de Tienda Aurora"`.

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `catalogo.txt`:

```text
CAF-001 | Cafe Origen | 14.90
TAZ-002 | Taza Ceramica | 29.90
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
git add catalogo.txt && git commit -m "feat: agregar catalogo inicial de Tienda Aurora"
```

Acabas de crear tu primer commit real en la historia de `aurora-repo`.

> **Salida esperada:**
> ```text
> [main (root-commit) ...] feat: agregar catalogo inicial de Tienda Aurora
> ```

> **Trampa común:** Usar `git add .` a ciegas sin mirar `git status`: puedes meter archivos temporales o contraseñas por error.

> **Si algo falla:**
> - **Git dice `nothing to commit`:** Edita o crea un archivo nuevo y verifica con `git status`.

> **Dudas frecuentes:**
> - *¿Qué tamaño debe tener un commit?* Pequeño y enfocado en una sola idea lógica.

#### Ejercicio verificable 2
¿Qué comando mueve un archivo modificado desde tu carpeta de trabajo hacia el Staging Area?

**Respuesta esperada:** git add

</details>

### Tema 3: Ignorar basura y secretos desde el día 1 con .gitignore · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear `.gitignore` en la raíz del repo: Incluye `.env`, `*.log`, `node_modules/`, `.DS_Store`
- probar creando un `debug.log` y corriendo `git status`: Comprobarás que Git lo ignora completamente
- guardar `.gitignore` en un commit: Así todo el equipo comparte las mismas reglas

> **Antes de empezar:** En todo proyecto hay archivos que NUNCA deben guardarse en Git: contraseñas (`.env`), carpetas compiladas (`node_modules/`, `build/`) y archivos del sistema (`.DS_Store`).

> **Problema real:** Un estudiante sube `node_modules/` (30 000 archivos) o `.env` con claves privadas a GitHub.

> **En palabras sencillas:** `.gitignore` es la lista de «no fotografiar»: Git finge que esos archivos no existen para mantener el historial limpio y seguro.

#### Cómo funciona

```mermaid
flowchart LR
  Files["Archivos en carpeta"] -->|"Filtra .gitignore"| Track["Solo código fuente entra en Git"]
```

1. **Crear `.gitignore` en la raíz del repo:** Incluye `.env`, `*.log`, `node_modules/`, `.DS_Store`.
2. **Probar creando un `debug.log` y corriendo `git status`:** Comprobarás que Git lo ignora completamente.
3. **Guardar `.gitignore` en un commit:** Así todo el equipo comparte las mismas reglas.

#### Glosario del tema
- **`.gitignore`:** Archivo versionado que indica a Git patrones de archivos y carpetas que no debe rastrear.
- **`git check-ignore -v`:** Comando para averiguar qué regla exacta está ignorando un archivo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Repositorio Tienda Aurora (aurora-repo)** · Carpeta única `~/labs/git/aurora-repo` · Archivo que creas o editas ahora: `.gitignore` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/git/aurora-repo`: `.git` · Comando para probarlo: `git add .gitignore && git commit -m "chore: agregar reglas iniciales en .gitignore"`.

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `.gitignore`:

```text
.env
.env.*
*.log
node_modules/
.DS_Store
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
git add .gitignore && git commit -m "chore: agregar reglas iniciales en .gitignore"
```

Ahora cualquier archivo `.log` o `.env` que aparezca en tu carpeta queda protegido de subirse por accidente.

> **Salida esperada:**
> ```text
> [main ...] chore: agregar reglas iniciales en .gitignore
> ```

> **Trampa común:** Añadir `.env` a `.gitignore` DESPUÉS de haberlo commiteado: `.gitignore` solo ignora archivos no rastreados (si ya estaba en Git, debes sacarlo del índice con `git rm --cached .env`).

> **Si algo falla:**
> - **Un archivo sigue apareciendo en `git status` aunque está en `.gitignore`:** Ya había sido rastreado antes; ejecuta `git rm --cached <archivo>`.

> **Dudas frecuentes:**
> - *¿Existe un `.gitignore` global para mi computadora?* Sí, útil para `.DS_Store` o configuraciones de tu editor personal.

#### Ejercicio verificable 3
Si un archivo `.env` ya fue commiteado antes y luego lo agregas a `.gitignore`, ¿qué comando debes ejecutar para dejar de rastrearlo sin borrarlo de tu disco?

**Respuesta esperada:** git rm --cached .env

</details>

> **Hacia dónde vamos:** Ya tienes listo *Repositorio Git vivo ~/labs/git/aurora-repo con identidad configurada y tu primer archivo guardado* dentro de `~/labs/git/aurora-repo`. En el [Módulo 1: Historial y diff](/curso/git/1) continuaremos sobre estos mismos archivos para avanzar a **Inspeccionar cambios e historial: status, diff, log y show**.
