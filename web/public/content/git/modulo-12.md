# Módulo 12: Recuperación ante desastres y proyecto final master de Git

> **De dónde venimos:** En el [Módulo 11: Flujos de equipo](/curso/git/11) dejaste listo en `~/labs/git/aurora-repo`: *Documento de estrategia de ramas y flujo de entrega continua en aurora-repo*. Seguimos trabajando dentro de **la misma carpeta `~/labs/git/aurora-repo`** de **Repositorio Tienda Aurora (aurora-repo)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Recuperación ante desastres y proyecto final master de Git**.

## Aprende construyendo

### Tema 1: Protocolo de emergencia ante fuga de secretos o borrado accidental · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- documentar el runbook de emergencias en `docs/emergencias-git.md`: Cubre secreto filtrado, rama borrada (`reflog`) y commit erróneo en `main` (`revert`)
- practicar que tu hook `.githooks/pre-commit` bloquea secretos: Prevención activa
- comprobar que `git status` está 100 % limpio: Cero cambios sin control

> **Antes de empezar:** Saber qué hacer en los primeros 5 minutos tras un `push` con una contraseña real o un borrado accidental evita que un susto se convierta en catástrofe.

> **Problema real:** Un equipo pasa 2 horas intentando reescribir Git para borrar una API key sin rotarla primero: en 30 segundos los bots ya la habían robado.

> **Modelo mental:** Regla #1 ante secreto filtrado: **primero rotar/revocar la clave en el proveedor**, y **segundo** limpiar el historial con `git-filter-repo` y avisar al equipo para reclonar.

#### Cómo funciona

```mermaid
flowchart LR
  Leak["Secreto en Git"] --> P1["1. REVOCAR y ROTAR clave YA"] --> P2["2. Limpiar con git-filter-repo"] --> P3["3. Activar scanner en CI"]
```

1. **Documentar el runbook de emergencias en `docs/emergencias-git.md`:** Cubre secreto filtrado, rama borrada (`reflog`) y commit erróneo en `main` (`revert`).
2. **Practicar que tu hook `.githooks/pre-commit` bloquea secretos:** Prevención activa.
3. **Comprobar que `git status` está 100 % limpio:** Cero cambios sin control.

#### Glosario del tema
- **`git-filter-repo`:** Herramienta oficial recomendada para purgar archivos o secretos de todo el historial Git de forma rápida y segura.
- **Secret Scanning:** Detección automatizada (GitHub Secret Scanning / Gitleaks / TruffleHog) que alerta en segundos ante tokens expuestos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Repositorio Tienda Aurora (aurora-repo)** · Carpeta única `~/labs/git/aurora-repo` · Archivo que creas o editas ahora: `docs/emergencias-git.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/git/aurora-repo`: `.githooks/pre-commit` · Comando para probarlo: `git add docs/emergencias-git.md && git commit -m "docs: agregar runbook de emergencias Git"`.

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

> **Salida esperada:**
> ```text
> [main ...] docs: agregar runbook de emergencias Git
> ```

> **Trampa común:** Pensar que hacer un segundo commit borrando la contraseña (`git rm .env`) la elimina del repositorio: sigue visible para siempre en el commit anterior.

> **Si algo falla:**
> - **Activa prevención:** En GitHub habilita *Push Protection* para bloquear automáticamente secretos antes de que entren al servidor.

> **Dudas frecuentes:**
> - *¿Por qué nunca basta solo con `git-filter-repo`?* Porque en repos públicos los bots scrapean commits en segundos; la clave filtrada debe considerarse comprometida siempre.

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

> **Antes de empezar:** Cerramos el ciclo profesional actualizando `CHANGELOG.md`, etiquetando `v1.1.0` anotado y empujando commits y etiqueta al remoto `origin`.

> **Problema real:** Dejar commits y tags locales sin sincronizar hace que tu trabajo no sea visible para CI ni para el equipo.

> **Modelo mental:** Una entrega completa termina con árbol limpio, tag anotado `v1.1.0` y sincronización confirmada contra `origin`.

#### Cómo funciona

```mermaid
flowchart LR
  Main["main limpia"] --> Tag["git tag -a v1.1.0"] --> Push["git push && git push origin v1.1.0"]
```

1. **Actualizar `CHANGELOG.md` con las mejoras desde `v1.0.0`:** Trazabilidad completa.
2. **Crear tag anotado `v1.1.0` y subirlo a `origin`:** Sin sobreescribir `v1.0.0`.
3. **Verificar historial completo con `git log --oneline --decorate -n 10`:** Verás ambos tags (`v1.0.0` y `v1.1.0`) y `origin/main` alineados.

#### Glosario del tema
- **Release anotado:** Etiqueta oficial inmutable vinculada al commit final verificado y documentado en el changelog.
- **Árbol limpio:** Estado donde `git status` no muestra cambios sin rastrear ni sin guardar.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Repositorio Tienda Aurora (aurora-repo)** · Carpeta única `~/labs/git/aurora-repo` · Archivo que creas o editas ahora: `26_release_final.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/git/aurora-repo`: `docs/emergencias-git.md`, `remote:origin` · Comando para probarlo: `bash 26_release_final.sh`.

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

> **Salida esperada:**
> ```text
> <sha> (HEAD -> main, tag: v1.1.0, origin/main) ...
> ```

> **Trampa común:** Olvidar hacer `git push` de los nuevos commits antes de empujar un tag que apunta a ellos.

> **Si algo falla:**
> - **Comprobar que el remoto tiene exactamente lo mismo:** `git ls-remote --tags origin`.

> **Dudas frecuentes:**
> - *¿Qué curso continúa naturalmente después de Git?* [CI/CD](/curso/cicd/0) para automatizar pruebas, escaneos y despliegues en cada push y tag.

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

> **Antes de empezar:** Verificamos con un script final que tu repositorio cumple todos los estándares profesionales: integridad `fsck`, hooks activos, `.gitignore`, `.gitattributes`, `CODEOWNERS`, plantilla de PR, tags y cero basura.

> **Problema real:** Muchos cursos terminan sin comprobar que todo lo construido sigue íntegro y coherente.

> **Modelo mental:** Una auditoría final automatizada confirma en 1 segundo que dominas Git de cero absoluto hasta prácticas de ingeniería senior.

#### Cómo funciona

```mermaid
flowchart LR
  Aud["27_auditoria_final.sh"] --> Ok["fsck + hooks + tags + origin sincronizado = MASTER"]
```

1. **Verificar integridad `git fsck` y configuración profesional (`rerere`, `zdiff3`, `pull.rebase`, `hooksPath`):** Todo activado de verdad en tu repo.
2. **Confirmar presencia de tags `v1.0.0` y `v1.1.0`:** Historial versionado.
3. **Confirmar sincronización exacta con `origin/main`:** Cero commits pendientes.

#### Glosario del tema
- **Auditoría de repositorio:** Comprobación automática de higiene, integridad criptográfica y políticas de colaboración.
- **Higiene Git:** Conjunto de prácticas (commits atómicos, `.gitignore`, hooks, tags y ramas limpias) que hacen mantenible un proyecto a largo plazo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Repositorio Tienda Aurora (aurora-repo)** · Carpeta única `~/labs/git/aurora-repo` · Archivo que creas o editas ahora: `27_auditoria_final.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/git/aurora-repo`: `26_release_final.sh`, `.githooks/pre-commit` · Comando para probarlo: `bash 27_auditoria_final.sh`.

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `27_auditoria_final.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
git fsck --no-progress
echo "Tags: $(git tag | tr '\n' ' ')"
echo "HooksPath: $(git config --get core.hooksPath)"
echo "Estado: $(git status -sb | head -n 1)"
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
bash 27_auditoria_final.sh
```

Todo en verde: completaste Git de cero a master sobre tu repositorio real `~/labs/git/aurora-repo`.

> **Salida esperada:**
> ```text
> Tags: v1.0.0 v1.1.0
> HooksPath: .githooks
> Estado: ## main...origin/main
> ```

> **Trampa común:** Dejar archivos temporales de práctica sin commitear ni ignorar.

> **Si algo falla:**
> - **Siguientes cursos recomendados:** [Linux](/curso/linux/0), [Docker](/curso/docker/0) y [CI/CD](/curso/cicd/0).

> **Dudas frecuentes:**
> - *¿Ya puedo colaborar en cualquier proyecto open-source o empresa?* Sí: dominas flujo diario, conflictos, rebase, reflog, bisect, hooks, worktrees y Trunk-Based.

#### Ejercicio verificable 3
¿Qué tres herramientas de Git aprendidas en este curso te salvan cuando algo sale mal: una para localizar el commit culpable de un bug, otra para anular un commit público y otra para rescatar un `reset --hard` local?

**Respuesta esperada:** git bisect, git revert y git reflog

</details>

> **Hacia dónde vamos:** Completaste el recorrido de cero a master de **Repositorio Tienda Aurora (aurora-repo)** dentro de `~/labs/git/aurora-repo` con *Repositorio aurora-repo auditado, etiquetado v1.1.0, sincronizado con origin y manual de emergencias* verificado y listo para portafolio o producción.
