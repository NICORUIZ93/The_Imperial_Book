# Módulo 12: Recuperación ante desastres y proyecto final master de Git

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Recuperación ante desastres y proyecto final master de Git**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Protocolo de emergencia ante fuga de secretos o borrado accidental**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Recuperación ante desastres y proyecto final master de Git**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Git no guarda diferencias entre archivos como parches sueltos: guarda **instantáneas completas (snapshots)** enlazadas mediante hashes SHA-1/SHA-256 en un grafo acíclico dirigido (DAG). Una rama no es una carpeta copiada, sino un **puntero móvil** hacia un commit concreto, lo que explica por qué crear ramas o moverse entre ellas es instantáneo. En este módulo aplicas exactamente ese principio al trabajar con **Recuperación ante desastres y proyecto final master de Git**.

**Ficha conceptual (las 5 preguntas clave para Recuperación ante desastres y proyecto final master de Git):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Recuperación ante desastres y proyecto final master de Git** dentro de `git`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Recuperación ante desastres y proyecto final master de Git** en proyectos de git. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `git`. |
| **Por qué se aplica aquí** | Porque dominar **Recuperación ante desastres y proyecto final master de Git** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Recuperación ante desastres y proyecto final master de Git**. |


### Tema 1: Protocolo de emergencia ante fuga de secretos o borrado accidental · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- documentar el runbook de emergencias en `docs/emergencias-git.md`: Cubre secreto filtrado, rama borrada (`reflog`) y commit erróneo en `main` (`revert`)
- practicar que tu hook `.githooks/pre-commit` bloquea secretos: Prevención activa
- comprobar que `git status` está 100 % limpio: Cero cambios sin control

**Problema real:** Un equipo pasa 2 horas intentando reescribir Git para borrar una API key sin rotarla primero: en 30 segundos los bots ya la habían robado.

**Modelo mental:** Regla #1 ante secreto filtrado: **primero rotar/revocar la clave en el proveedor**, y **segundo** limpiar el historial con `git-filter-repo` y avisar al equipo para reclonar.

#### Cómo funciona

```mermaid
flowchart LR
  Leak["Secreto en Git"] --> P1["1. REVOCAR y ROTAR clave YA"] --> P2["2. Limpiar con git-filter-repo"] --> P3["3. Activar scanner en CI"]
```

1. **Documentar el runbook de emergencias en `docs/emergencias-git.md`:** Cubre secreto filtrado, rama borrada (`reflog`) y commit erróneo en `main` (`revert`).
2. **Practicar que tu hook `.githooks/pre-commit` bloquea secretos:** Prevención activa.
3. **Comprobar que `git status` está 100 % limpio:** Cero cambios sin control.

#### Conceptos clave
- **`git-filter-repo`:** Herramienta oficial recomendada para purgar archivos o secretos de todo el historial Git de forma rápida y segura.
- **Secret Scanning:** Detección automatizada (GitHub Secret Scanning / Gitleaks / TruffleHog) que alerta en segundos ante tokens expuestos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `docs/emergencias-git.md`:

```markdown
# Runbook de Emergencias Git
1. **Secreto subido a Git:** (a) Revocar/rotar clave inmediatamente; (b) purgar historial con `git-filter-repo`; (c) activar Gitleaks en CI.
2. **Rama borrada o `reset --hard` local:** buscar SHA en `git reflog` y recuperar con `git switch -c rescate <sha>`.
3. **Commit roto ya en `main`:** usar `git revert <sha>`, nunca `reset --hard`.
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
git add docs/emergencias-git.md && git commit -m "docs: agregar runbook de emergencias Git"
```

Este runbook de 3 puntos resume las 3 emergencias reales que todo equipo enfrenta alguna vez.

**Salida esperada:**
```text
[main ...] docs: agregar runbook de emergencias Git
```

> **Trampa común:** Pensar que hacer un segundo commit borrando la contraseña (`git rm .env`) la elimina del repositorio: sigue visible para siempre en el commit anterior.

**Si algo falla:**
- **Activa prevención:** En GitHub habilita *Push Protection* para bloquear automáticamente secretos antes de que entren al servidor.

#### Ejercicio verificable 1
Si subes por accidente una contraseña real a GitHub, ¿cuál es el PRIMER paso obligatorio antes incluso de limpiar el historial de Git?

**Respuesta esperada:** Revocar y rotar inmediatamente la contraseña o clave en el servicio afectado

</details>

### Tema 2: Lanzar versión final v1.1.0 y sincronizar completamente con origin · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- actualizar `changelog.md` con las mejoras desde `v1.0.0`: Trazabilidad completa
- crear tag anotado `v1.1.0` y subirlo a `origin`: Sin sobreescribir `v1.0.0`
- verificar historial completo con `git log --oneline --decorate -n 10`: Verás ambos tags (`v1.0.0` y `v1.1.0`) y `origin/main` alineados

**Problema real:** Dejar commits y tags locales sin sincronizar hace que tu trabajo no sea visible para CI ni para el equipo.

**Modelo mental:** Una entrega completa termina con árbol limpio, tag anotado `v1.1.0` y sincronización confirmada contra `origin`.

#### Cómo funciona

```mermaid
flowchart LR
  Main["main limpia"] --> Tag["git tag -a v1.1.0"] --> Push["git push && git push origin v1.1.0"]
```

1. **Actualizar `CHANGELOG.md` con las mejoras desde `v1.0.0`:** Trazabilidad completa.
2. **Crear tag anotado `v1.1.0` y subirlo a `origin`:** Sin sobreescribir `v1.0.0`.
3. **Verificar historial completo con `git log --oneline --decorate -n 10`:** Verás ambos tags (`v1.0.0` y `v1.1.0`) y `origin/main` alineados.

#### Conceptos clave
- **Release anotado:** Etiqueta oficial inmutable vinculada al commit final verificado y documentado en el changelog.
- **Árbol limpio:** Estado donde `git status` no muestra cambios sin rastrear ni sin guardar.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `26_release_final.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
git push origin main
git tag -d v1.1.0 >/dev/null 2>&1 || true
git tag -a v1.1.0 -m "Release v1.1.0: hooks, worktrees, estrategias y runbook"
git push origin v1.1.0 --force
git log --oneline --decorate -n 6
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
bash 26_release_final.sh
```

Ves `HEAD -> main, tag: v1.1.0, origin/main` completamente alineados y sincronizados.

**Salida esperada:**
```text
<sha> (HEAD -> main, tag: v1.1.0, origin/main) ...
```

> **Trampa común:** Olvidar hacer `git push` de los nuevos commits antes de empujar un tag que apunta a ellos.

**Si algo falla:**
- **Comprobar que el remoto tiene exactamente lo mismo:** `git ls-remote --tags origin`.

#### Ejercicio verificable 2
¿Qué indica la decoración `(HEAD -> main, tag: v1.1.0, origin/main)` al lado del último commit en `git log --oneline --decorate`?

**Respuesta esperada:** Que tu rama local main, el servidor remoto origin/main y la etiqueta v1.1.0 apuntan exactamente al mismo commit

</details>

### Tema 3: Auditoría final del repositorio maestro aurora-repo · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- verificar integridad `git fsck` y configuración profesional (`rerere`, `zdiff3`, `pull.rebase`, `hookspath`): Todo activado de verdad en tu repo
- confirmar presencia de tags `v1.0.0` y `v1.1.0`: Historial versionado
- confirmar sincronización exacta con `origin/main`: Cero commits pendientes

**Problema real:** Muchos cursos terminan sin comprobar que todo lo construido sigue íntegro y coherente.

**Modelo mental:** Una auditoría final automatizada confirma en 1 segundo que dominas Git de cero absoluto hasta prácticas de ingeniería senior.

#### Cómo funciona

```mermaid
flowchart LR
  Aud["27_auditoria_final.sh"] --> Ok["fsck + hooks + tags + origin sincronizado = MASTER"]
```

1. **Verificar integridad `git fsck` y configuración profesional (`rerere`, `zdiff3`, `pull.rebase`, `hooksPath`):** Todo activado de verdad en tu repo.
2. **Confirmar presencia de tags `v1.0.0` y `v1.1.0`:** Historial versionado.
3. **Confirmar sincronización exacta con `origin/main`:** Cero commits pendientes.

#### Conceptos clave
- **Auditoría de repositorio:** Comprobación automática de higiene, integridad criptográfica y políticas de colaboración.
- **Higiene Git:** Conjunto de prácticas (commits atómicos, `.gitignore`, hooks, tags y ramas limpias) que hacen mantenible un proyecto a largo plazo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `27_auditoria_final.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
git fsck --no-progress
echo "Tags: $(git tag | tr '
' ' ')"
echo "HooksPath: $(git config --get core.hooksPath)"
echo "Estado: $(git status -sb | head -n 1)"
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
bash 27_auditoria_final.sh
```

Todo en verde: completaste Git de cero a master sobre tu repositorio real `~/labs/git/aurora-repo`.

**Salida esperada:**
```text
Tags: v1.0.0 v1.1.0
HooksPath: .githooks
Estado: ## main...origin/main
```

**Trampa común:** Dejar archivos temporales de práctica sin commitear ni ignorar.

**Si algo falla:**
- **Siguientes cursos recomendados:** [Linux](/curso/linux/0), [Docker](/curso/docker/0) y [CI/CD](/curso/cicd/0).

#### Ejercicio verificable 3
¿Qué tres herramientas de Git aprendidas en este curso te salvan cuando algo sale mal: una para localizar el commit culpable de un bug, otra para anular un commit público y otra para rescatar un `reset --hard` local?

**Respuesta esperada:** git bisect, git revert y git reflog

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Protocolo de emergencia ante fuga de secretos o borrado accidental**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Recuperación ante desastres y proyecto final master de Git** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un desarrollador hace `git push --force` sobre `main` compartida tras un `rebase` local y borra los commits de dos compañeros. ¿Cuándo usar `--force-with-lease` y solo en ramas personales?

#### Procedimiento recomendado antes de programar (Recuperación ante desastres y proyecto final master de Git)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Recuperación ante desastres y proyecto final master de Git** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Recuperación ante desastres y proyecto final master de Git** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Recuperación ante desastres y proyecto final master de Git** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Recuperación ante desastres y proyecto final master de Git** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Recuperación ante desastres y proyecto final master de Git** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Recuperación ante desastres y proyecto final master de Git** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 11](/curso/git/11) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Completaste todos los módulos de **git**.
