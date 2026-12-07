# Módulo 6: Repositorios remotos: origin, fetch, pull, push y sincronización en equipo

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Repositorios remotos: origin, fetch, pull, push y sincronización en equipo**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Cómo funciona un remoto: practicar con un repositorio bare local real**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Repositorios remotos: origin, fetch, pull, push y sincronización en equipo**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Git no guarda diferencias entre archivos como parches sueltos: guarda **instantáneas completas (snapshots)** enlazadas mediante hashes SHA-1/SHA-256 en un grafo acíclico dirigido (DAG). Una rama no es una carpeta copiada, sino un **puntero móvil** hacia un commit concreto, lo que explica por qué crear ramas o moverse entre ellas es instantáneo. En este módulo aplicas exactamente ese principio al trabajar con **Repositorios remotos: origin, fetch, pull, push y sincronización en equipo**.

**Ficha conceptual (las 5 preguntas clave para Repositorios remotos: origin, fetch, pull, push y sincronización en equipo):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Repositorios remotos: origin, fetch, pull, push y sincronización en equipo** dentro de `git`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Repositorios remotos: origin, fetch, pull, push y sincronización en equipo** en proyectos de git. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `git`. |
| **Por qué se aplica aquí** | Porque dominar **Repositorios remotos: origin, fetch, pull, push y sincronización en equipo** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Repositorios remotos: origin, fetch, pull, push y sincronización en equipo**. |


### Tema 1: Cómo funciona un remoto: practicar con un repositorio bare local real · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear un remoto bare en `../aurora-remote.git` y enlazarlo como `origin`: Simula exactamente a GitHub/GitLab en tu portátil
- subir `main` con `git push -u origin main`: `-u` guarda la relación de seguimiento (*upstream*) para futuros `git push` cortos
- verificar con `git remote -v` y `git branch -a`: Ves tanto `main` como `remotes/origin/main`

**Problema real:** Muchos aprenden a teclear `git push origin main` de memoria sin entender qué es `origin` ni `origin/main`.

**Modelo mental:** `origin` es solo un apodo para la dirección del servidor remoto, y `origin/main` es tu marcador local de «dónde estaba `main` en el servidor la última vez que pregunté».

#### Cómo funciona

```mermaid
flowchart LR
  Loc["aurora-repo (tu máquina)"] <-->|"git push / git fetch (origin)"| Rem["aurora-remote.git (servidor bare)"]
```

1. **Crear un remoto bare en `../aurora-remote.git` y enlazarlo como `origin`:** Simula exactamente a GitHub/GitLab en tu portátil.
2. **Subir `main` con `git push -u origin main`:** `-u` guarda la relación de seguimiento (*upstream*) para futuros `git push` cortos.
3. **Verificar con `git remote -v` y `git branch -a`:** Ves tanto `main` como `remotes/origin/main`.

#### Conceptos clave
- **`origin`:** Nombre convencional por defecto del primer repositorio remoto configurado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
origin  ../aurora-remote.git (fetch)
origin  ../aurora-remote.git (push)
```

> **Trampa común:** Confundir `origin/main` con el servidor en vivo: `origin/main` solo se actualiza cuando corres `git fetch` o `git pull`.

**Si algo falla:**
- **En GitHub real:** La URL será `git@github.com:usuario/repo.git` (SSH recomendado) o `https://github.com/usuario/repo.git`.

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

**Problema real:** Hacer `git pull` a ciegas en medio de una tarea trae cambios inesperados que rompen tu compilación local.

**Modelo mental:** `git fetch` es recoger el correo del buzón y leer el sobre; `git pull` es abrirlo y mezclarlo directamente en tu escritorio.

#### Cómo funciona

```mermaid
flowchart LR
  F["git fetch origin"] --> Diff["git log HEAD..origin/main"] --> Merge["Integrar cuando estés listo"]
```

1. **Ejecutar `git fetch --prune origin`:** `--prune` borra referencias remotas obsoletas de ramas ya eliminadas en el servidor.
2. **Comparar lo remoto contra lo local con `git log HEAD..origin/main`:** Muestra exactamente qué te falta traer.
3. **Comprobar estado de sincronización con `git status -sb`:** Indica si estás `ahead` o `behind`.

#### Conceptos clave
- **`git fetch --prune`:** Actualiza todas las referencias remotas y limpia las que ya fueron borradas en el servidor.
- **Tracking branch:** Rama local vinculada a una rama remota (`origin/main`) que informa cuántos commits adelante o atrás estás.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
## main...origin/main
```

> **Trampa común:** Hacer `git push` sin haber sincronizado cambios nuevos del servidor: Git te responderá `rejected (non-fast-forward)` para proteger el trabajo ajeno.

**Si algo falla:**
- **Error `Updates were rejected`:** Ejecuta `git pull --rebase origin main`, resuelve si hay conflicto y vuelve a hacer `git push`.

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

**Problema real:** Un desarrollador pega un Personal Access Token en texto plano dentro de la URL `.git/config` y lo expone en una captura.

**Modelo mental:** Una llave SSH son dos mitades matemáticas: la **pública** (`id_ed25519.pub`) la pegas en GitHub y la **privada** (`id_ed25519`) jamás sale de tu computadora.

#### Cómo funciona

```mermaid
flowchart LR
  Priv["~/.ssh/id_ed25519 (privada, nunca se comparte)"] <-->|"Desafío criptográfico"| Pub["GitHub (clave pública)"]
```

1. **Generar llave moderna con `ssh-keygen -t ed25519 -C "tu@correo.com"`:** Más rápida y segura que el antiguo RSA.
2. **Probar conexión con `ssh -T git@github.com`:** Confirma autenticación sin clonar nada.
3. **Conocer firma de commits (`git config gpg.format ssh`):** Muestra la insignia **Verified** en GitHub.

#### Conceptos clave
- **Ed25519:** Algoritmo criptográfico moderno de curva elíptica recomendado para llaves SSH y firma de commits.
- **Commit firmado (`-S`):** Commit con firma criptográfica que demuestra que realmente fue creado por el titular de la llave.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
main -> main
```

**Trampa común:** Compartir o subir a Git el archivo privado `id_ed25519` (el que NO termina en `.pub`).

**Si algo falla:**
- **`Permission denied (publickey)`:** Añade tu llave al agente con `ssh-add ~/.ssh/id_ed25519` y comprueba que pegaste la clave `.pub` en tu cuenta.

#### Ejercicio verificable 3
Al configurar SSH en GitHub, ¿cuál de los dos archivos (`id_ed25519` o `id_ed25519.pub`) debes pegar en tu perfil y cuál nunca debe salir de tu máquina?

**Respuesta esperada:** Se sube id_ed25519.pub (pública) y jamás se comparte id_ed25519 (privada)

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Cómo funciona un remoto: practicar con un repositorio bare local real**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Repositorios remotos: origin, fetch, pull, push y sincronización en equipo** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un desarrollador hace `git push --force` sobre `main` compartida tras un `rebase` local y borra los commits de dos compañeros. ¿Cuándo usar `--force-with-lease` y solo en ramas personales?

#### Procedimiento recomendado antes de programar (Repositorios remotos: origin, fetch, pull, push y sincronización en equipo)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Repositorios remotos: origin, fetch, pull, push y sincronización en equipo** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Repositorios remotos: origin, fetch, pull, push y sincronización en equipo** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Repositorios remotos: origin, fetch, pull, push y sincronización en equipo** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Repositorios remotos: origin, fetch, pull, push y sincronización en equipo** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Repositorios remotos: origin, fetch, pull, push y sincronización en equipo** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Repositorios remotos: origin, fetch, pull, push y sincronización en equipo** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 5](/curso/git/5) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 7](/curso/git/7).
