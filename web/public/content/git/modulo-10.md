# Módulo 10: Automatización y productividad avanzada: Hooks, Worktrees y .gitattributes

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Automatización y productividad avanzada: Hooks, Worktrees y .gitattributes**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Git Hooks versionables con core.hooksPath (pre-commit anti-secretos)**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Automatización y productividad avanzada: Hooks, Worktrees y .gitattributes**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Git no guarda diferencias entre archivos como parches sueltos: guarda **instantáneas completas (snapshots)** enlazadas mediante hashes SHA-1/SHA-256 en un grafo acíclico dirigido (DAG). Una rama no es una carpeta copiada, sino un **puntero móvil** hacia un commit concreto, lo que explica por qué crear ramas o moverse entre ellas es instantáneo. En este módulo aplicas exactamente ese principio al trabajar con **Automatización y productividad avanzada: Hooks, Worktrees y .gitattributes**.

**Ficha conceptual (las 5 preguntas clave para Automatización y productividad avanzada: Hooks, Worktrees y .gitattributes):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Automatización y productividad avanzada: Hooks, Worktrees y .gitattributes** dentro de `git`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Automatización y productividad avanzada: Hooks, Worktrees y .gitattributes** en proyectos de git. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `git`. |
| **Por qué se aplica aquí** | Porque dominar **Automatización y productividad avanzada: Hooks, Worktrees y .gitattributes** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Automatización y productividad avanzada: Hooks, Worktrees y .gitattributes**. |


### Tema 1: Git Hooks versionables con core.hooksPath (pre-commit anti-secretos) · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear `.githooks/pre-commit` con permiso ejecutable (`chmod +x`): Revisa el diff en staging buscando patrones prohibidos (`PRIVATE KEY`, `sk_live_`)
- activar `git config core.hookspath .githooks`: Conecta los hooks versionados al repo
- recordar que los hooks locales son conveniencia; la seguridad obligatoria siempre se duplica en ci: Porque localmente alguien podría usar `--no-verify`

**Problema real:** Un desarrollador sube accidentalmente `API_KEY=sk_live_...` a un repositorio público.

**Modelo mental:** Un hook `pre-commit` es un guardia automático que inspecciona los archivos en Staging justo antes de sellar el commit: si detecta una palabra secreta o error de sintaxis, detiene el commit al instante.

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

#### Conceptos clave
- **Git Hook (`pre-commit`):** Script ejecutado automáticamente por Git antes de crear un commit; si devuelve código distinto de 0, cancela el commit.
- **`core.hooksPath`:** Configuración de Git para apuntar los hooks a una carpeta versionada en el repositorio.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
[main ...] chore: agregar hook pre-commit anti-secretos
```

> **Trampa común:** Poner una suite de pruebas de 10 minutos dentro de `pre-commit`: todo el equipo terminará usando `--no-verify` para saltárselo.

**Si algo falla:**
- **Hook no se ejecuta:** Verifica permisos con `chmod +x .githooks/pre-commit` y confirma `git config --get core.hooksPath`.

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

**Problema real:** Cambiar de rama con `git switch` obliga a reinstalar dependencias y perder el contexto abierto en tu editor.

**Modelo mental:** `git worktree add ../aurora-hotfix main` abre una **segunda carpeta física** vinculada al mismo `.git` donde puedes abrir `main` en otra ventana de tu editor en paralelo.

#### Cómo funciona

```mermaid
flowchart LR
  Git[".git compartido"] --> W1["~/labs/git/aurora-repo (rama feature)"]
  Git --> W2["../aurora-wt-check (rama hotfix)"]
```

1. **Crear un worktree temporal con `git worktree add`:** Dos ramas abiertas simultáneamente sin duplicar `.git`.
2. **Listar worktrees activos con `git worktree list`:** Control claro de carpetas abiertas.
3. **Eliminar el worktree limpiamente con `git worktree remove`:** Nunca lo borres solo con `rm -rf` sin correr `git worktree prune`.

#### Conceptos clave
- **`git worktree`:** Permite tener múltiples directorios de trabajo simultáneos en distintas ramas compartiendo el mismo repositorio `.git`.
- **Regla de exclusividad:** Git impide abrir exactamente la misma rama en dos worktrees a la vez para evitar conflictos internos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Lista con 2 worktrees -> eliminado limpiamente
```

> **Trampa común:** Borrar un worktree con `rm -rf` y luego intentar usar esa rama: Git creerá que sigue ocupada hasta que ejecutes `git worktree prune`.

**Si algo falla:**
- **Nota:** Al ser carpetas separadas, cada worktree tiene su propio `node_modules`/`build` sin pisarse.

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

**Problema real:** Diffs gigantes falsos por culpa de `CRLF` vs `LF`, o un repositorio que pesa 4 GB porque alguien subió videos/PSD binarios a Git.

**Modelo mental:** `.gitattributes` fija saltos de línea `LF` uniformes para todos los sistemas operativos, y **Git LFS** sustituye archivos binarios pesados por punteros livianos en Git.

#### Cómo funciona

```mermaid
flowchart LR
  Attr[".gitattributes (* text=auto eol=lf)"] --> Clean["Cero diffs falsos Windows/Mac/Linux"]
```

1. **Crear `.gitattributes` fijando `eol=lf` en código y scripts `.sh`:** Evita el clásico error `^M: bad interpreter` en scripts Bash creados en Windows.
2. **Conocer Git LFS para activos binarios >10 MB (modelos 3D, datasets, videos):** Mantiene rápido `git clone`.
3. **Guardar `.gitattributes` en el repositorio:** Aplica automáticamente a todo el equipo.

#### Conceptos clave
- **`.gitattributes`:** Archivo versionado que define políticas por extensión (saltos de línea, diff personalizado, Git LFS).
- **Git LFS:** Extensión de Git que guarda archivos binarios grandes fuera del historial de objetos dejando pequeños punteros de texto.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
[main ...] chore: normalizar saltos de linea LF en .gitattributes
```

**Trampa común:** Subir videos, backups `.sql` de 500 MB o binarios `.jar` al historial normal de Git: aunque luego los borres con `git rm`, siguen pesando 500 MB en el historial para siempre.

**Si algo falla:**
- **Limpiar un archivo gigante ya metido en historial antiguo:** Usa la herramienta `git-filter-repo` (sucesora oficial del lento `filter-branch`).

#### Ejercicio verificable 3
¿Qué problema clásico entre Windows y macOS/Linux elimina declarar `*.sh text eol=lf` en `.gitattributes`?

**Respuesta esperada:** Evita saltos de línea CRLF que generan diffs falsos masivos y rompen la ejecución de scripts Bash en Linux/macOS

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Git Hooks versionables con core.hooksPath (pre-commit anti-secretos)**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Automatización y productividad avanzada: Hooks, Worktrees y .gitattributes** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Se sube un archivo `.env` con credenciales en un commit y luego se borra en el commit siguiente pensando que desapareció. ¿Por qué sigue visible en el historial de Git?

#### Procedimiento recomendado antes de programar (Automatización y productividad avanzada: Hooks, Worktrees y .gitattributes)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Automatización y productividad avanzada: Hooks, Worktrees y .gitattributes** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Automatización y productividad avanzada: Hooks, Worktrees y .gitattributes** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Automatización y productividad avanzada: Hooks, Worktrees y .gitattributes** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Automatización y productividad avanzada: Hooks, Worktrees y .gitattributes** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Automatización y productividad avanzada: Hooks, Worktrees y .gitattributes** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Automatización y productividad avanzada: Hooks, Worktrees y .gitattributes** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 9](/curso/git/9) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 11](/curso/git/11).
