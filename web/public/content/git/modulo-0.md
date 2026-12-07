# Módulo 0: Qué es Git y tu primer repositorio desde cero absoluto

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** `foundations`.
> - **Resultado verificable:** Gestionar historial, ramas, merge, rebase, reflog, Pull Requests y flujos de equipo.
> - **Qué NO cubre (Fuente Única de Verdad):** **Es dueño único de Git y control de versiones.**

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Qué es Git y tu primer repositorio desde cero absoluto**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Qué es el control de versiones (como puntos de guardado en un videojuego)**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Qué es Git y tu primer repositorio desde cero absoluto**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Git no guarda diferencias entre archivos como parches sueltos: guarda **instantáneas completas (snapshots)** enlazadas mediante hashes SHA-1/SHA-256 en un grafo acíclico dirigido (DAG). Una rama no es una carpeta copiada, sino un **puntero móvil** hacia un commit concreto, lo que explica por qué crear ramas o moverse entre ellas es instantáneo. En este módulo aplicas exactamente ese principio al trabajar con **Qué es Git y tu primer repositorio desde cero absoluto**.

**Ficha conceptual (las 5 preguntas clave para Qué es Git y tu primer repositorio desde cero absoluto):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Qué es Git y tu primer repositorio desde cero absoluto** dentro de `git`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Qué es Git y tu primer repositorio desde cero absoluto** en proyectos de git. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `git`. |
| **Por qué se aplica aquí** | Porque dominar **Qué es Git y tu primer repositorio desde cero absoluto** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Qué es Git y tu primer repositorio desde cero absoluto**. |


### Tema 1: Qué es el control de versiones (como puntos de guardado en un videojuego) · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- comprobar que git está instalado: Ejecuta `git --version` en tu terminal
- configurar tu nombre y correo: Así cada foto lleva tu firma como autor
- inicializar tu carpeta única `~/labs/git/aurora-repo`: Todo el curso vivirá dentro de este mismo repositorio

**Problema real:** Al borrar algo importante por error o trabajar con otra persona, pierdes horas reconstruyendo qué cambió y cuándo.

#### Cómo funciona

```mermaid
flowchart LR
  Init["git init"] --> W["Carpeta de trabajo"] --> C1["Commit 1: foto segura"]
```

1. **Comprobar que Git está instalado:** Ejecuta `git --version` en tu terminal.
2. **Configurar tu nombre y correo:** Así cada foto lleva tu firma como autor.
3. **Inicializar tu carpeta única `~/labs/git/aurora-repo`:** Todo el curso vivirá dentro de este mismo repositorio.

#### Conceptos clave
- **Repositorio (repo):** Carpeta normal que contiene una subcarpeta oculta `.git` donde Git guarda toda la historia.
- **`git init`:** Comando que convierte una carpeta normal en un repositorio Git nuevo.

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

**Si la terminal dice "comando no encontrado" (`PATH`):** cierra y abre una terminal nueva tras instalar; en Windows verifica *Variables de entorno → Path*, y en macOS Apple Silicon comprueba que `/opt/homebrew/bin` esté cargado en `~/.zshrc`.

[Laboratorio visual interactivo: Grafo Git DAG (commit, ramas, merge y rebase)](/visuals/temas/git/grafo-ramas-rebase.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
On branch main
No commits yet
```

> **Trampa común:** Ejecutar `git init` dentro de tu carpeta personal `~` entera en vez de dentro de `~/labs/git/aurora-repo`.

**Si algo falla:**
- **`git: command not found`:** Instala Git desde git-scm.com (o `xcode-select --install` en macOS / `sudo apt install git` en Ubuntu).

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

**Problema real:** Principiantes hacen `git commit` sin `git add` y se preguntan por qué Git dice «nothing added to commit».

#### Cómo funciona

```mermaid
flowchart LR
  WD["1. Escritorio (editar)"] -->|"git add"| ST["2. Caja (Staging)"] -->|"git commit"| RP["3. Álbum (Commit)"]
```

1. **Crear tu primer archivo real `catalogo.txt`:** Un archivo sencillo de Tienda Aurora.
2. **Pasarlo a la caja con `git add catalogo.txt`:** Prepara el archivo para el commit.
3. **Sellar tu primera foto con `git commit -m "..."`:** Queda guardado permanentemente en el historial.

#### Conceptos clave
- **Staging Area (Index):** Zona intermedia donde eliges exactamente qué cambios entrarán en tu próximo commit.
- **Commit:** Instantánea inmutable del proyecto identificada por un código único (hash SHA).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
[main (root-commit) ...] feat: agregar catalogo inicial de Tienda Aurora
```

> **Trampa común:** Usar `git add .` a ciegas sin mirar `git status`: puedes meter archivos temporales o contraseñas por error.

**Si algo falla:**
- **Git dice `nothing to commit`:** Edita o crea un archivo nuevo y verifica con `git status`.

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

**Problema real:** Un estudiante sube `node_modules/` (30 000 archivos) o `.env` con claves privadas a GitHub.

#### Cómo funciona

```mermaid
flowchart LR
  Files["Archivos en carpeta"] -->|"Filtra .gitignore"| Track["Solo código fuente entra en Git"]
```

1. **Crear `.gitignore` en la raíz del repo:** Incluye `.env`, `*.log`, `node_modules/`, `.DS_Store`.
2. **Probar creando un `debug.log` y corriendo `git status`:** Comprobarás que Git lo ignora completamente.
3. **Guardar `.gitignore` en un commit:** Así todo el equipo comparte las mismas reglas.

#### Conceptos clave
- **`.gitignore`:** Archivo versionado que indica a Git patrones de archivos y carpetas que no debe rastrear.
- **`git check-ignore -v`:** Comando para averiguar qué regla exacta está ignorando un archivo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
[main ...] chore: agregar reglas iniciales en .gitignore
```

**Trampa común:** Añadir `.env` a `.gitignore` DESPUÉS de haberlo commiteado: `.gitignore` solo ignora archivos no rastreados (si ya estaba en Git, debes sacarlo del índice con `git rm --cached .env`).

**Si algo falla:**
- **Un archivo sigue apareciendo en `git status` aunque está en `.gitignore`:** Ya había sido rastreado antes; ejecuta `git rm --cached <archivo>`.

#### Ejercicio verificable 3
Si un archivo `.env` ya fue commiteado antes y luego lo agregas a `.gitignore`, ¿qué comando debes ejecutar para dejar de rastrearlo sin borrarlo de tu disco?

**Respuesta esperada:** git rm --cached .env

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Qué es el control de versiones (como puntos de guardado en un videojuego)**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Qué es Git y tu primer repositorio desde cero absoluto** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un desarrollador hace `git push --force` sobre `main` compartida tras un `rebase` local y borra los commits de dos compañeros. ¿Cuándo usar `--force-with-lease` y solo en ramas personales?

#### Procedimiento recomendado antes de programar (Qué es Git y tu primer repositorio desde cero absoluto)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Qué es Git y tu primer repositorio desde cero absoluto** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Qué es Git y tu primer repositorio desde cero absoluto** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Qué es Git y tu primer repositorio desde cero absoluto** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Qué es Git y tu primer repositorio desde cero absoluto** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Qué es Git y tu primer repositorio desde cero absoluto** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Qué es Git y tu primer repositorio desde cero absoluto** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa el Tema 1 de este módulo para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 1](/curso/git/1).
