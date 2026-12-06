# Módulo 6: Repositorios remotos: origin, fetch, pull, push y sincronización en equipo

> **De dónde venimos:** En el [Módulo 5: Deshacer y reflog](/curso/git/5) dejaste listo en `~/labs/git/aurora-repo`: *Práctica real de restore, revert seguro y rescate con reflog en aurora-repo*. Seguimos trabajando dentro de **la misma carpeta `~/labs/git/aurora-repo`** de **Repositorio Tienda Aurora (aurora-repo)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Repositorios remotos: origin, fetch, pull, push y sincronización en equipo**.

## Aprende construyendo

### Tema 1: Cómo funciona un remoto: practicar con un repositorio bare local real · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear un remoto bare en `../aurora-remote.git` y enlazarlo como `origin`: Simula exactamente a GitHub/GitLab en tu portátil
- subir `main` con `git push -u origin main`: `-u` guarda la relación de seguimiento (*upstream*) para futuros `git push` cortos
- verificar con `git remote -v` y `git branch -a`: Ves tanto `main` como `remotes/origin/main`

> **Antes de empezar:** No necesitas depender de internet ni crear 10 repos de prueba en GitHub para entender remotos: puedes crear un remoto real tipo servidor (`git init --bare`) en una carpeta vecina y practicar `remote`, `push` y `fetch`.

> **Problema real:** Muchos aprenden a teclear `git push origin main` de memoria sin entender qué es `origin` ni `origin/main`.

> **Modelo mental:** `origin` es solo un apodo para la dirección del servidor remoto, y `origin/main` es tu marcador local de «dónde estaba `main` en el servidor la última vez que pregunté».

#### Cómo funciona

```mermaid
flowchart LR
  Loc["aurora-repo (tu máquina)"] <-->|"git push / git fetch (origin)"| Rem["aurora-remote.git (servidor bare)"]
```

1. **Crear un remoto bare en `../aurora-remote.git` y enlazarlo como `origin`:** Simula exactamente a GitHub/GitLab en tu portátil.
2. **Subir `main` con `git push -u origin main`:** `-u` guarda la relación de seguimiento (*upstream*) para futuros `git push` cortos.
3. **Verificar con `git remote -v` y `git branch -a`:** Ves tanto `main` como `remotes/origin/main`.

#### Glosario del tema
- **Repositorio *bare*:** Repositorio Git sin carpeta de trabajo (solo contenido de `.git`), formato que usan GitHub y GitLab en sus servidores.
- **`origin`:** Nombre convencional por defecto del primer repositorio remoto configurado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Repositorio Tienda Aurora (aurora-repo)** · Carpeta única `~/labs/git/aurora-repo` · Archivo que creas o editas ahora: `16_remoto_real.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/git/aurora-repo`: `15_ver_reflog.sh` · Comando para probarlo: `bash 16_remoto_real.sh`.

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `16_remoto_real.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
rm -rf ../aurora-remote.git
git init --bare ../aurora-remote.git >/dev/null
git remote remove origin >/dev/null 2>&1 || true
git remote add origin ../aurora-remote.git
git push -u origin main
git remote -v
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
bash 16_remoto_real.sh
```

Acabas de hacer un `git push -u origin main` real contra un servidor bare local sin depender de red.

> **Salida esperada:**
> ```text
> origin  ../aurora-remote.git (fetch)
> origin  ../aurora-remote.git (push)
> ```

> **Trampa común:** Confundir `origin/main` con el servidor en vivo: `origin/main` solo se actualiza cuando corres `git fetch` o `git pull`.

> **Si algo falla:**
> - **En GitHub real:** La URL será `git@github.com:usuario/repo.git` (SSH recomendado) o `https://github.com/usuario/repo.git`.

> **Dudas frecuentes:**
> - *¿Puedo tener más de un remoto?* Sí: es muy común tener `origin` (tu fork) y `upstream` (el repositorio original).

#### Ejercicio verificable 1
¿Para qué sirve la bandera `-u` en `git push -u origin main` la primera vez que subes una rama?

**Respuesta esperada:** Configura la rama remota como upstream de seguimiento para poder ejecutar luego git push y git pull sin argumentos

</details>

### Tema 2: git fetch vs git pull: por qué los seniors prefieren inspeccionar antes de integrar · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- ejecutar `git fetch --prune origin`: `--prune` borra referencias remotas obsoletas de ramas ya eliminadas en el servidor
- comparar lo remoto contra lo local con `git log head..origin/main`: Muestra exactamente qué te falta traer
- comprobar estado de sincronización con `git status -sb`: Indica si estás `ahead` o `behind`

> **Antes de empezar:** `git pull` son dos comandos pegados: `git fetch` + `git merge` (o `rebase`). Usar `git fetch` primero te deja ver qué subió el equipo antes de tocar tu código.

> **Problema real:** Hacer `git pull` a ciegas en medio de una tarea trae cambios inesperados que rompen tu compilación local.

> **Modelo mental:** `git fetch` es recoger el correo del buzón y leer el sobre; `git pull` es abrirlo y mezclarlo directamente en tu escritorio.

#### Cómo funciona

```mermaid
flowchart LR
  F["git fetch origin"] --> Diff["git log HEAD..origin/main"] --> Merge["Integrar cuando estés listo"]
```

1. **Ejecutar `git fetch --prune origin`:** `--prune` borra referencias remotas obsoletas de ramas ya eliminadas en el servidor.
2. **Comparar lo remoto contra lo local con `git log HEAD..origin/main`:** Muestra exactamente qué te falta traer.
3. **Comprobar estado de sincronización con `git status -sb`:** Indica si estás `ahead` o `behind`.

#### Glosario del tema
- **`git fetch --prune`:** Actualiza todas las referencias remotas y limpia las que ya fueron borradas en el servidor.
- **Tracking branch:** Rama local vinculada a una rama remota (`origin/main`) que informa cuántos commits adelante o atrás estás.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Repositorio Tienda Aurora (aurora-repo)** · Carpeta única `~/labs/git/aurora-repo` · Archivo que creas o editas ahora: `17_fetch_y_estado.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/git/aurora-repo`: `remote:origin` · Comando para probarlo: `bash 17_fetch_y_estado.sh`.

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `17_fetch_y_estado.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
git fetch --prune origin
git status -sb
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
bash 17_fetch_y_estado.sh
```

Verás `## main...origin/main` confirmando sincronización exacta entre tu repo local y `origin`.

> **Salida esperada:**
> ```text
> ## main...origin/main
> ```

> **Trampa común:** Hacer `git push` sin haber sincronizado cambios nuevos del servidor: Git te responderá `rejected (non-fast-forward)` para proteger el trabajo ajeno.

> **Si algo falla:**
> - **Error `Updates were rejected`:** Ejecuta `git pull --rebase origin main`, resuelve si hay conflicto y vuelve a hacer `git push`.

> **Dudas frecuentes:**
> - *¿Puedo activar prune siempre?* Sí: `git config --global fetch.prune true`.

#### Ejercicio verificable 2
¿Qué hace la bandera `--prune` cuando ejecutas `git fetch --prune origin`?

**Respuesta esperada:** Elimina las referencias locales `origin/<rama>` de ramas que ya fueron borradas en el servidor remoto

</details>

### Tema 3: Autenticación profesional con llaves SSH (Ed25519) y firma de commits · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- generar llave moderna con `ssh-keygen -t ed25519 -c "tu@correo.com"`: Más rápida y segura que el antiguo RSA
- probar conexión con `ssh -t git@github.com`: Confirma autenticación sin clonar nada
- conocer firma de commits (`git config gpg.format ssh`): Muestra la insignia **Verified** en GitHub

> **Antes de empezar:** GitHub ya no acepta contraseñas en `git push`. Usar llaves **SSH Ed25519** es más seguro y te ahorra escribir tokens cada día.

> **Problema real:** Un desarrollador pega un Personal Access Token en texto plano dentro de la URL `.git/config` y lo expone en una captura.

> **Modelo mental:** Una llave SSH son dos mitades matemáticas: la **pública** (`id_ed25519.pub`) la pegas en GitHub y la **privada** (`id_ed25519`) jamás sale de tu computadora.

#### Cómo funciona

```mermaid
flowchart LR
  Priv["~/.ssh/id_ed25519 (privada, nunca se comparte)"] <-->|"Desafío criptográfico"| Pub["GitHub (clave pública)"]
```

1. **Generar llave moderna con `ssh-keygen -t ed25519 -C "tu@correo.com"`:** Más rápida y segura que el antiguo RSA.
2. **Probar conexión con `ssh -T git@github.com`:** Confirma autenticación sin clonar nada.
3. **Conocer firma de commits (`git config gpg.format ssh`):** Muestra la insignia **Verified** en GitHub.

#### Glosario del tema
- **Ed25519:** Algoritmo criptográfico moderno de curva elíptica recomendado para llaves SSH y firma de commits.
- **Commit firmado (`-S`):** Commit con firma criptográfica que demuestra que realmente fue creado por el titular de la llave.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Repositorio Tienda Aurora (aurora-repo)** · Carpeta única `~/labs/git/aurora-repo` · Archivo que creas o editas ahora: `18_guia_ssh.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/git/aurora-repo`: `remote:origin` · Comando para probarlo: `git add 18_guia_ssh.md && git commit -m "docs: agregar checklist de llaves SSH Ed25519" && git push`.

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `18_guia_ssh.md`:

```markdown
# Checklist SSH para GitHub / GitLab
1. Generar par: `ssh-keygen -t ed25519 -C "tu@correo.com"`
2. Subir SOLO `~/.ssh/id_ed25519.pub` a GitHub > Settings > SSH Keys.
3. Verificar: `ssh -T git@github.com`.
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
git add 18_guia_ssh.md && git commit -m "docs: agregar checklist de llaves SSH Ed25519" && git push
```

Guardaste la guía y probaste el push limpio sin argumentos gracias a `-u` configurado antes.

> **Salida esperada:**
> ```text
> main -> main
> ```

> **Trampa común:** Compartir o subir a Git el archivo privado `id_ed25519` (el que NO termina en `.pub`).

> **Si algo falla:**
> - **`Permission denied (publickey)`:** Añade tu llave al agente con `ssh-add ~/.ssh/id_ed25519` y comprueba que pegaste la clave `.pub` en tu cuenta.

> **Dudas frecuentes:**
> - *¿Puedo usar HTTPS con credential helper?* Sí (`gh auth login` con GitHub CLI es otra alternativa muy cómoda).

#### Ejercicio verificable 3
Al configurar SSH en GitHub, ¿cuál de los dos archivos (`id_ed25519` o `id_ed25519.pub`) debes pegar en tu perfil y cuál nunca debe salir de tu máquina?

**Respuesta esperada:** Se sube id_ed25519.pub (pública) y jamás se comparte id_ed25519 (privada)

</details>

> **Hacia dónde vamos:** Ya tienes listo *Remoto bare local sincronizado con aurora-repo practicando push, fetch y ramas remotas* dentro de `~/labs/git/aurora-repo`. En el [Módulo 7: PRs y Code Review](/curso/git/7) continuaremos sobre estos mismos archivos para avanzar a **Pull Requests, Code Review profesional y ramas protegidas**.
