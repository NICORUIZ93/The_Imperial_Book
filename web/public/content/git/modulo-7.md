# Módulo 7: Internals de Git: DAG, blobs, firma y workflows profesionales

> **Tu punto de partida real:** Ya usas Git a nivel avanzado en tu trabajo diario. Ahora abres el capó para ver qué guarda realmente `.git/objects` (blobs, trees, commits en un grafo DAG), firmas criptográficamente tus commits con SSH/GPG y diseñas reglas automáticas y flujos de equipo (`Trunk-Based` vs `GitFlow`) reproducibles.

> **De dónde venimos:** En el [Módulo 6: Worktrees y escala](/curso/git/6) cerraste *Espacio de trabajo multi-rama con worktrees y configuración parcial para repositorios a escala*. Ahora abres `~/labs/git/m7` dentro del proyecto **Historial de un equipo** para dar el siguiente paso lógico: **Internals de Git: DAG, blobs, firma y workflows profesionales**.

## Aprende construyendo

### Tema 1: Objetos internos de Git: `blob`, `tree`, `commit` y el grafo DAG · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- inspeccionar la base de datos interna de Git por contenido (*content-addressable filesystem*);
- distinguir con exactitud qué almacena un **`blob`**, un **`tree`** y un **`commit`** usando `git cat-file`;
- explicar por qué la historia de Git forma un **DAG** (Grafo Acíclico Dirigido) inmutable.

> **Antes de seguir:** Si entiendes los 3 objetos básicos de `.git/objects`, ningún mensaje de error ni comando de Git (`reset`, `rebase`, `cherry-pick`, `merge`) vuelve a parecer magia negra: todo se reduce a punteros sobre nodos inmutables.

> **Problema real:** Te preguntas por qué cambiar el nombre de un archivo no duplica megabytes en el historial, o por qué modificar la fecha o el mensaje de un commit cambia necesariamente su hash y el de todos los commits posteriores.

> **Modelo mental:** Git es un almacén clave-valor donde la clave es el **hash SHA-1/SHA-256 del contenido**. Un **`blob`** guarda únicamente los bytes crudos de un archivo (sin siquiera su nombre). Un **`tree`** actúa como una carpeta: asocia nombres de archivo y permisos a hashes de blobs o de otros trees. Y un **`commit`** envuelve al `tree` raíz del proyecto junto con autor, fecha, mensaje y el hash de su(s) commit(s) padre(s), formando un **DAG** que apunta hacia atrás en el tiempo sin ciclos posibles.

#### Cómo funciona

```mermaid
flowchart LR
  Commit["Commit (autor, mensaje, padre)"] --> Tree["Tree raíz (carpeta)"]
  Tree -->|"README.md (100644)"| Blob1["Blob (bytes del README)"]
  Tree -->|"src/"| SubTree["Sub-Tree (src)"]
  SubTree -->|"app.ts"| Blob2["Blob (bytes de app.ts)"]
```

1. **Inmutabilidad por hash:** Si dos archivos tienen exactamente el mismo contenido, aunque estén en carpetas o commits distintos, comparten **el mismo blob** en disco.
2. **Estructura recursiva (`tree`):** Cada commit apunta a un único `tree` raíz que reconstruye todo el árbol de directorios del proyecto en ese instante.
3. **Grafo Acíclico Dirigido (DAG):** Cada commit conoce a su padre (`parent`), pero ningún padre puede apuntar hacia un hijo futuro; por eso al hacer `rebase` nunca se edita un commit viejo, sino que se crean nodos nuevos hacia adelante.

#### Glosario del tema
- **Objeto `blob`:** Objeto de Git que almacena únicamente el contenido comprimido de un archivo, sin metadatos ni nombre de ruta.
- **DAG (Grafo Acíclico Dirigido):** Estructura matemática en la que cada commit apunta unidireccionalmente hacia su(s) ancestro(s) sin poder formar bucles cerrados.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Historial de un equipo** · Carpeta `~/labs/git/m7` · Archivo/entorno terminal en `~/labs/git/m7` · Estado previo: arrancas limpio en `~/labs/git/m7` tras completar la preparación inicial del capítulo · Ejecución: `mkdir -p lab-git-m7 && cd lab-git-m7 && git init`.

Crea un repositorio mínimo, registra un commit e inspecciona desde adentro el objeto `commit`, su `tree` y su `blob` usando comandos internos (*plumbing*):

```bash
mkdir -p lab-git-m7 && cd lab-git-m7 && git init
mkdir src && printf "hola internals\n" > src/main.txt
git add src/main.txt && git commit -m "Commit inicial internals"
git cat-file -t HEAD
git cat-file -p HEAD
TREE_HASH=$(git rev-parse HEAD^{tree})
git cat-file -p "$TREE_HASH"
git ls-tree -r HEAD
BLOB_HASH=$(git rev-parse HEAD:src/main.txt)
git cat-file -p "$BLOB_HASH"
```

> **Salida esperada:** `git cat-file -t HEAD` responde `commit`. `git cat-file -p HEAD` imprime la línea `tree <hash>`, `author`, `committer` y el mensaje. `git ls-tree -r HEAD` lista `100644 blob <hash> src/main.txt`, y `git cat-file -p "$BLOB_HASH"` imprime directamente `hola internals`.

> **Trampa común:** Editar manualmente archivos dentro de `.git/objects/` o copiar carpetas `.git` con herramientas que alteren permisos/enlaces simbólicos; si un hash ya no coincide con su contenido descomprimido, `git fsck` reportará corrupción en el repositorio.

> **Si algo falla:**
> - **`fatal: Not a valid object name HEAD^{tree}` en zsh/bash:** Algunas shells expanden `{` si se combinan; envuelve `"HEAD^{tree}"` entre comillas dobles.
> - **Quieres comprobar la salud física de todos los objetos y enlaces del repo:** Ejecuta `git fsck --full`.

> **Dudas frecuentes:**
> - *¿Por qué cambiar un mensaje de commit con `--amend` cambia el hash de todos los commits hijos si alguien ya los tenía?* Porque el hash de cada commit hijo incluye literalmente el hash de su `parent` en el cálculo criptográfico; cambia un padre y cambian todos sus descendientes en cascada.

#### Ejercicio verificable 1
Dentro de la base de datos interna de Git, ¿qué tipo de objeto almacena la lista de nombres de archivos, permisos y referencias hacia blobs o subcarpetas?

**Respuesta esperada:** tree
</details>

### Tema 2: Firma criptográfica de commits y tags con llaves SSH y GPG · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- entender por qué `user.name` y `user.email` en Git son auto-declarados y cualquiera puede suplantarlos;
- configurar la firma nativa de commits y tags mediante tu **llave SSH** (`gpg.format ssh`) o GPG;
- verificar firmas criptográficas localmente con `git log --show-signature` y un archivo `allowed_signers`.

> **Antes de seguir:** En Git estándar, cualquiera puede ejecutar `git config user.email "cto@empresa.com"` y hacer un commit haciéndose pasar por otra persona. La firma criptográfica convierte tu identidad en una prueba matemática verificable.

> **Problema real:** Un repositorio crítico de producción recibe commits o tags de release (`v2.0.0`), pero sin firma verificada ni el equipo ni los pipelines de CI/CD pueden demostrar criptográficamente que ese commit fue creado realmente por la llave privada del desarrollador autorizado.

> **Modelo mental:** Escribir `user.name` es escribir tu nombre al pie de una carta con lápiz: cualquiera puede imitarlo. **Firmar un commit** con SSH o GPG es estampar un sello criptográfico calculado con tu **llave privada** sobre todo el objeto commit; cualquier servidor o compañero con tu **llave pública** puede verificar matemáticamente que fuiste tú y que nadie alteró ni una coma desde que lo firmaste.

#### Cómo funciona

```mermaid
flowchart LR
  Commit["Objeto Commit (tree + padre + autor)"] -->|"Firmado con llave privada SSH/GPG"| Sig["Bloque gpgsig incrustado en el commit"]
  Sig -->|"Verificado con llave pública (allowed_signers)"| Ok["Good 'git' signature (Verified)"]
```

1. **Formato moderno con SSH:** Desde Git 2.34 no necesitas configurar complejos llaveros GPG si ya usas llaves SSH: basta activar `gpg.format ssh` y señalar tu llave pública en `user.signingkey`.
2. **Firma automática:** Con `commit.gpgsign true` y `tag.gpgsign true`, cada commit y etiqueta queda firmado automáticamente sin recordar la bandera `-S`.
3. **Verificación local:** Git comprueba firmas SSH contra un archivo `gpg.ssh.allowedSignersFile` que mapea `correo llave-publica`, devolviendo `Good "git" signature` en `git log --show-signature`.

#### Glosario del tema
- **`gpg.format ssh`:** Opción de Git (>= 2.34) que utiliza llaves SSH estándar (`Ed25519` / `RSA`) para firmar y verificar commits y etiquetas en lugar de GnuPG.
- **`allowedSignersFile`:** Archivo local o versionado que relaciona direcciones de correo con sus llaves públicas SSH de confianza para validar firmas localmente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Historial de un equipo** · Carpeta `~/labs/git/m7` · Archivo/entorno terminal en `~/labs/git/m7` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/git/m7` · Ejecución: `cd lab-git-m7`.

Genera un par de llaves SSH de prueba aislado dentro del laboratorio (sin tocar tus llaves reales `~/.ssh`), firma un commit y verifícalo localmente con `allowed_signers`:

```bash
cd lab-git-m7
ssh-keygen -t ed25519 -N "" -C "dev@academia.local" -f ./test_signing_key
git config --local user.name "Dev Verificado"
git config --local user.email "dev@academia.local"
git config --local gpg.format ssh
git config --local user.signingkey "$(pwd)/test_signing_key.pub"
printf "dev@academia.local %s\n" "$(cat test_signing_key.pub)" > allowed_signers
git config --local gpg.ssh.allowedSignersFile "$(pwd)/allowed_signers"
printf "test_signing_key*\nallowed_signers\n" >> .gitignore
printf "release=1.0\n" > release.txt && git add .gitignore release.txt
git commit -S -m "Commit firmado criptográficamente con SSH"
git log -n 1 --show-signature
```

> **Salida esperada:** `git log -n 1 --show-signature` muestra `Good "git" signature for dev@academia.local with ED25519 key SHA256:...` junto al commit recién creado.

> **Trampa común:** Subir tu llave privada (`test_signing_key` sin `.pub`) dentro del repositorio olvidando añadirla a `.gitignore`; mantén siempre tus llaves privadas fuera de la carpeta del proyecto (por ejemplo en `~/.ssh/`).

> **Si algo falla:**
> - **`error: unsupported ssh key format` o tu Git es anterior a 2.34:** Actualiza Git (`brew upgrade git` / PPA oficial) o utiliza firma clásica con `gpg --full-generate-key` sin cambiar `gpg.format`.
> - **`No principal matched` al verificar:** Comprueba que el correo escrito en `allowed_signers` coincide exactamente con el `user.email` del commit.

> **Dudas frecuentes:**
> - *¿Si uso firma SSH en GitHub, dónde registro mi llave?* En GitHub Settings -> SSH and GPG keys -> Add new SSH key, eligiendo tipo **Signing Key** (puedes usar la misma llave que para autenticación o una dedicada).

#### Ejercicio verificable 2
¿Qué valor debes asignar a la opción `gpg.format` en Git para firmar commits utilizando tu llave SSH en lugar de GnuPG?

**Respuesta esperada:** ssh
</details>

### Tema 3: Hooks versionados (`.githooks`) y estrategias Trunk-Based vs GitFlow · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- automatizar validaciones locales antes de cada commit mediante **Git Hooks** (`pre-commit`, `commit-msg`);
- compartir hooks con todo tu equipo de forma versionada cambiando `core.hooksPath` a `.githooks`;
- elegir con criterio profesional entre **Trunk-Based Development** y **GitFlow** según la cadencia de tu proyecto.

> **Antes de seguir:** Por defecto `.git/hooks` **no se sube al repositorio remoto**, así que cualquier script puesto ahí muere en tu computadora. Versionarlos en `.githooks/` y apuntar `core.hooksPath` convierte las reglas en parte reproducible del proyecto.

> **Problema real:** Un desarrollador sube por error un `.env` o código que no pasa el linter al repositorio remoto y rompe el build para todo el equipo; mientras tanto, otra empresa usa GitFlow con ramas de 4 semanas para un servicio SaaS que despliega diez veces al día, sufriendo conflictos interminables cada viernes.

> **Modelo mental:** Los **Git Hooks** son guardianes automáticos en momentos clave del ciclo (`pre-commit` inspecciona lo preparado en Staging antes de crear el commit; `commit-msg` valida el formato del mensaje). Y sobre organización de ramas: **Trunk-Based Development** integra ramas muy cortas (< 1-2 días) directo en `main` usando *feature flags* para despliegues continuos; **GitFlow** reserva ramas de release paralelas (`main`, `develop`, `release/*`) solo cuando mantienes múltiples versiones empaquetadas en paralelo (como software instalado por clientes o apps móviles con ciclos largos).

#### Cómo funciona

```mermaid
flowchart LR
  Cmd["git commit"] --> Hook["Hook .githooks/pre-commit"]
  Hook -->|"Exit 0 (limpio)"| Ok["Commit creado en rama corta"]
  Hook -->|"Exit != 0 (detecta secreto)"| Block["Commit bloqueado antes de entrar al historial"]
  Ok -->|"Integración diaria (<24h)"| Trunk["Trunk-Based en main"]
```

1. **Hooks versionados (`core.hooksPath`):** Guardas tus scripts ejecutables (`chmod +x`) dentro de `.githooks/` en la raíz del proyecto y configuras `git config core.hooksPath .githooks`.
2. **Validación sobre Staging (`--cached`):** Un buen `pre-commit` inspecciona únicamente lo que va a entrar al commit (`git diff --cached --name-only`), no archivos sueltos sin preparar.
3. **Flujo adecuado al producto:** Para APIs, web y SaaS modernos, **Trunk-Based + Pull Requests pequeños + CI** minimiza conflictos y acelera entregas; usa **GitFlow** únicamente si debes sostener varias versiones mayores en producción simultáneamente.

#### Glosario del tema
- **`core.hooksPath`:** Parámetro de configuración de Git que redirige la carpeta de hooks desde `.git/hooks` hacia un directorio rastreado en el repositorio (como `.githooks`).
- **Trunk-Based Development:** Estrategia de ramificación donde todos los desarrolladores integran cambios pequeños frecuentemente sobre una única rama principal (`main`), manteniendo el producto siempre desplegable.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Historial de un equipo** · Carpeta `~/labs/git/m7` · Archivo/entorno terminal en `~/labs/git/m7` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/git/m7` · Ejecución: `cd lab-git-m7`.

Crea una carpeta `.githooks` versionada con un hook `pre-commit` que bloquee cualquier intento de incluir un archivo `.env` o una clave privada en el commit, y pruébalo en vivo:

```bash
cd lab-git-m7
mkdir -p .githooks
cat << 'EOF' > .githooks/pre-commit
#!/usr/bin/env sh
if git diff --cached --name-only | grep -qE '(^|/)\.env(\.|$)|_key$'; then
  echo "ERROR: Intentaste commitear un archivo .env o llave privada. Usa .env.example."
  exit 1
fi
EOF
chmod +x .githooks/pre-commit
git config --local core.hooksPath .githooks
git add .githooks/pre-commit && git commit -m "Agrega hook pre-commit anti-secretos"
printf "API_KEY=secreto\n" > .env.local
git add -f .env.local
git commit -m "Intento accidental de subir secreto" || echo "Bloqueado correctamente por el hook"
git restore --staged .env.local && rm -f .env.local
```

> **Salida esperada:** El hook `pre-commit` se guarda versionado en el primer commit; al intentar confirmar `.env.local`, el hook imprime `ERROR: Intentaste commitear un archivo .env...` y aborta el commit antes de que contamine la historia.

> **Trampa común:** Olvidar dar permiso de ejecución (`chmod +x .githooks/pre-commit`): Git ignorará silenciosamente un archivo de hook que no sea ejecutable. Y recuerda: si un secreto real **ya entró** al remoto en commits pasados, `git rm` no basta — debes **rotar inmediatamente la credencial** y limpiar la historia con `git filter-repo`.

> **Si algo falla:**
> - **Necesitas hacer un commit excepcional de emergencia saltando hooks locales (solo si es indispensable):** Añade `--no-verify`, sabiendo que las comprobaciones del servidor CI seguirán ejecutándose al subir.
> - **En equipo, ¿cómo se activa `core.hooksPath` automáticamente al clonar?** Añade un script de setup (`"prepare": "git config core.hooksPath .githooks"` en proyectos Node o un `Makefile`/Gradle task).

> **Dudas frecuentes:**
> - *¿Puedo confiar únicamente en los hooks locales para la seguridad de mi repositorio?* Nunca. Los hooks cliente son una ayuda rápida para el desarrollador, pero cualquier persona puede desactivarlos con `--no-verify`; toda regla crítica debe validarse también en el servidor (CI / branch protection).

#### Ejercicio verificable 3
¿Qué opción de configuración de Git permite apuntar a una carpeta versionada como `.githooks` para compartir scripts `pre-commit` con todo el equipo?

**Respuesta esperada:** core.hooksPath
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra el recorrido completo de Git verificando tu dominio interno y operativo:
1. Usa `git cat-file -p HEAD` y `git ls-tree -r HEAD` sobre un repositorio real para trazar la cadena `commit -> tree -> blob`.
2. Configura firma con llave SSH (`gpg.format ssh`) en un repo local de prueba, firma un commit con `-S` y valida la firma con `git log --show-signature`.
3. Activa un hook `pre-commit` versionado en `.githooks/` usando `core.hooksPath` y comprueba que bloquea archivos `.env` antes del commit.

> **Hacia dónde vamos:** ¡Ruta completada de cero a experto! Con *Repositorio con hooks reproducibles, commits firmados y diagnóstico completo de objetos DAG* cierras el proyecto integral **Historial de un equipo** en `~/labs/git`, listo para demostrarlo con pruebas reproducibles y portafolio profesional.
