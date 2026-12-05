# Módulo 3: Remotos, SSH y flujo profesional de Pull Requests

> **Tu punto de partida real:** Hasta aquí todo ocurría únicamente en tu computadora. Ahora conectas repositorios locales con servidores remotos de forma segura usando llaves SSH, sincronizas trabajo ajeno con `fetch` y `pull` sin ensuciar el historial y preparas Pull Requests revisables en equipo.

> **De dónde venimos:** En el [Módulo 2: Ramas y conflictos](/curso/git/2) cerraste *Historial multi-rama con conflictos resueltos limpiamente usando contexto base zdiff3*. Ahora abres `~/labs/git/m3` dentro del proyecto **Historial de un equipo** para dar el siguiente paso lógico: **Remotos, SSH y flujo profesional de Pull Requests**.

## Aprende construyendo

### Tema 1: Configurar remotos, llaves SSH y clonar repositorios · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir entre un repositorio local de trabajo y un repositorio remoto (o servidor `--bare`);
- generar un par de llaves **Ed25519** para autenticarte por SSH sin escribir contraseñas en cada push;
- enlazar tu proyecto local con un remoto (`origin`), clonarlo y verificar sus URLs con `git remote -v`.

> **Antes de seguir:** Un **remoto** en Git no es magia ni un servicio propietario: es simplemente otro repositorio alojado en otra ruta o servidor al que pones un apodo corto, casi siempre `origin`.

> **Problema real:** Intentas subir tu código con `git push` usando HTTPS y el servidor te rechaza porque ya no acepta contraseñas de cuenta, o cada cinco minutos te pide tokens expirados interrumpiendo tu flujo.

> **Modelo mental:** La autenticación por **SSH** funciona como un candado y una llave única. Guardas tu **llave privada** bajo llave en tu computadora (`~/.ssh/id_ed25519`, **jamás se comparte**) y subes únicamente tu **llave pública** (`.pub`) al servidor remoto. Cuando haces `push`, el servidor comprueba matemáticamente que posees la pareja privada sin que tu secreto viaje nunca por la red.

#### Cómo funciona

```mermaid
flowchart LR
  Local["Repo local (.git + código)"] -->|"git remote add origin ..."| Alias["Apodo: origin"]
  Alias -->|"SSH (llave privada local vs pública remota)"| Remote["Servidor remoto (GitHub / GitLab / bare repo)"]
```

1. **Generación de llaves (`ssh-keygen`):** El algoritmo moderno `ed25519` crea llaves cortas, rápidas y seguras en segundos.
2. **Enlace explícito (`git remote add`):** Asocia un nombre corto (`origin`) con la dirección remota para no escribir la URL completa en cada comando.
3. **Clonado completo (`git clone`):** Descarga el repositorio remoto entero, configura `origin` automáticamente y deja tu copia local lista en la rama principal.

#### Glosario del tema
- **Remoto (`origin`):** Marcador guardado en `.git/config` que apunta a la dirección de otro repositorio con el que intercambias commits.
- **Repositorio `--bare`:** Repositorio sin Working Directory (solo contiene el equivalente a `.git`), usado en servidores para recibir `git push` sin pisar archivos editables.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Historial de un equipo** · Carpeta `~/labs/git/m3` · Archivo/entorno terminal en `~/labs/git/m3` · Estado previo: arrancas limpio en `~/labs/git/m3` tras completar la preparación inicial del capítulo · Ejecución: `mkdir -p lab-git-m3 && cd lab-git-m3`.

Simula un servidor remoto real en tu máquina usando un repositorio `--bare`, enlaza tu proyecto local a `origin` y prueba clonarlo en una carpeta nueva:

```bash
mkdir -p lab-git-m3 && cd lab-git-m3
git init --bare servidor-remoto.git
git init proyecto-dev && cd proyecto-dev
printf "api_v1\n" > app.txt && git add app.txt && git commit -m "Commit inicial"
git remote add origin ../servidor-remoto.git
git remote -v
git push -u origin main
cd .. && git clone servidor-remoto.git copia-companero
```

Para generar tu llave SSH real cuando conectes a GitHub/GitLab (sin sobrescribir una existente):

```bash
ls -la ~/.ssh
# Si no tienes id_ed25519:
# ssh-keygen -t ed25519 -C "tu@correo.com"
```

> **Salida esperada:** `git remote -v` lista `origin ../servidor-remoto.git` tanto para `(fetch)` como para `(push)`. El `push -u` sube la rama `main` al servidor bare, y `git clone` crea `copia-companero` con `app.txt` y el historial idéntico.

> **Trampa común:** Subir o copiar el archivo `id_ed25519` (sin `.pub`) a un servidor, chat o repositorio; esa es tu **llave privada**. Solo se comparte el archivo terminado en `.pub`.

> **Si algo falla:**
> - **`Permission denied (publickey)` al conectar con GitHub/GitLab:** Añade tu llave al agente con `ssh-add ~/.ssh/id_ed25519` y verifica que pegaste el contenido completo de `~/.ssh/id_ed25519.pub` en tu perfil remoto, probando luego con `ssh -T git@github.com`.
> - **`fatal: remote origin already exists`:** Cambia la URL existente en lugar de añadir otro remoto ejecutando `git remote set-url origin <nueva-url>`.

> **Dudas frecuentes:**
> - *¿Para qué sirve la bandera `-u` (`--set-upstream`) en el primer `git push -u origin main`?* Enlaza tu rama local `main` con `origin/main` para que en adelante baste escribir `git push` o `git pull` sin repetir el remoto ni la rama.

#### Ejercicio verificable 1
¿Qué archivo de tu carpeta `~/.ssh` debes copiar y registrar en GitHub o GitLab para autenticarte: la llave privada `id_ed25519` o la llave pública `id_ed25519.pub`?

**Respuesta esperada:** id_ed25519.pub|la llave pública
</details>

### Tema 2: Sincronizar sin sorpresas: `fetch`, `pull`, `pull --rebase` y `push` · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- diferenciar **descargar sin tocar tu código** (`git fetch`) de **descargar y fusionar** (`git pull`);
- interpretar las ramas de seguimiento remoto como `origin/main` dentro de `git status` y `git log`;
- evitar commits vacíos de mezcla al bajar cambios usando `git pull --rebase`.

> **Antes de seguir:** Nunca intentes adivinar qué subieron tus compañeros ejecutando `git pull` a ciegas en medio de trabajo sensible. `git fetch` siempre es 100% seguro: actualiza tu conocimiento del remoto sin modificar ni un archivo de tu carpeta.

> **Problema real:** Dos desarrolladores hacen commits en paralelo sobre `main`. El segundo ejecuta `git pull` por defecto y Git crea automáticamente un molesto commit `"Merge branch 'main' of ..."` ensuciando el historial con bucles innecesarios cada tarde.

> **Modelo mental:** Tu repositorio local guarda una copia congelada de cómo estaba el servidor la última vez que hablaste con él, llamada `origin/main`. **`git fetch`** solo actualiza esa foto `origin/main` para que puedas compararla (`git log main..origin/main`). **`git pull`** equivale a hacer `git fetch` seguido inmediatamente de `git merge` (o `git rebase` si usas `--rebase`).

#### Cómo funciona

```mermaid
flowchart LR
  Rem["Servidor: origin"] -->|"git fetch (solo descarga metadatos)"| Track["Puntero local origin/main"]
  Track -->|"git merge"| Merge["git pull (por defecto: merge commit)"]
  Track -->|"git rebase"| Rebase["git pull --rebase (historial lineal limpio)"]
```

1. **Observación segura (`git fetch`):** Trae todos los commits nuevos desde `origin` a tu `.git`, moviendo `origin/main`, sin tocar tu rama `main` ni tu Working Directory.
2. **Pull clásico vs Pull con rebase:** `git pull` fusiona la rama remota creando un merge commit si divergieron; `git pull --rebase` recoloca tus commits locales encima de lo último del servidor manteniendo una línea recta.
3. **Subida rechazada (`rejected - fetch first`):** Cuando alguien subió antes que tú, el servidor protege el historial rechazando tu `git push`; primero sincronizas con `git pull --rebase` y luego vuelves a empujar.

#### Glosario del tema
- **Rama de seguimiento remoto (`origin/main`):** Referencia de solo lectura en tu `.git` que recuerda en qué commit estaba la rama remota durante tu último `fetch` o `push`.
- **`git pull --rebase`:** Sincronización que descarga lo nuevo del remoto y aplica tus commits locales aún no publicados encima de la nueva punta.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Historial de un equipo** · Carpeta `~/labs/git/m3` · Archivo/entorno terminal en `~/labs/git/m3` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/git/m3` · Ejecución: `cd copia-companero`.

En el laboratorio de la práctica anterior, simula que `copia-companero` sube un commit al servidor y tú sincronizas desde `proyecto-dev` usando `fetch` y `pull --rebase`:

```bash
cd copia-companero
printf "cambio remoto\n" > remoto.txt && git add remoto.txt && git commit -m "Agrega cambio desde compañero"
git push
cd ../proyecto-dev
printf "cambio local\n" > local.txt && git add local.txt && git commit -m "Agrega cambio local"
git fetch origin
git log --oneline --graph --all
git pull --rebase origin main
git push
git log --oneline --graph --all
```

> **Salida esperada:** Tras `git fetch origin`, `git log --all` muestra la bifurcación entre tu commit local y `origin/main`. Tras `git pull --rebase` y `git push`, ambos cambios coexisten en una sola línea recta limpia sin ningún commit de mezcla automático.

> **Trampa común:** Configurar `pull.rebase = true` sin entender qué pasa si aparecen conflictos durante un rebase; si ocurre un conflicto en medio de `pull --rebase`, resuélvelo archivo por archivo, ejecuta `git add` y continúa con `git rebase --continue` (o aborta seguro con `git rebase --abort`).

> **Si algo falla:**
> - **`! [rejected] main -> main (non-fast-forward)`:** Alguien subió commits antes que tú; ejecuta `git pull --rebase` y repite `git push`.
> - **`cannot pull with rebase: You have unstaged changes`:** Guarda o confirma tus ediciones locales antes de sincronizar (`git stash` o `git commit`).

> **Dudas frecuentes:**
> - *¿Cómo hago que `git pull --rebase` sea mi comportamiento por defecto sin teclearlo siempre?* Ejecuta `git config --global pull.rebase true`.

#### Ejercicio verificable 2
¿Qué comando actualiza tus referencias remotas locales (`origin/main`, etc.) para inspeccionar qué subió el equipo **sin** modificar todavía tu rama actual ni tus archivos de trabajo?

**Respuesta esperada:** git fetch
</details>

### Tema 3: Commits atómicos con `git add -p` y Pull Requests revisables · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- dividir cambios mezclados dentro de un mismo archivo usando `git add -p` (*patch mode*);
- estructurar una rama de funcionalidad para que su **Pull Request (PR)** sea fácil y rápido de revisar;
- elegir con criterio entre **Merge commit**, **Squash and merge** y **Rebase and merge** al cerrar un PR.

> **Antes de seguir:** Un Pull Request de 1.500 líneas recibe respuestas superficiales tipo *"LGTM"* porque nadie logra revisarlo bien; un PR de 120 líneas con commits atómicos recibe comentarios valiosos en diez minutos.

> **Problema real:** Mientras arreglas un error de cálculo en `factura.js`, también agregas comentarios de depuración y corriges un error ortográfico 40 líneas más abajo. Si ejecutas `git add factura.js`, ambos cambios quedan pegados en el mismo commit y confunden a quien revisa tu PR.

> **Modelo mental:** **`git add -p`** convierte a Git en un editor de selección quirúrgica. En lugar de meter el archivo entero a la caja del Staging Area, Git te enseña cada cambio bloque por bloque y te pregunta: *¿este fragmento entra (`y`), espera fuera (`n`) o lo partimos en trozos aún más pequeños (`s`)?*

#### Cómo funciona

```mermaid
flowchart LR
  File["Archivo con 2 cambios distintos"] -->|"git add -p"| H1{"Bloque 1: Bugfix"}
  H1 -->|"y (sí)"| C1["Commit 1: Corrige cálculo"]
  File -->|"git add -p"| H2{"Bloque 2: Refactor"}
  H2 -->|"n (luego) -> 2do ciclo"| C2["Commit 2: Limpia nombres"]
```

1. **Preparación parcial (`git add -p`):** Te permite seleccionar bloques individuales (*hunks*) de un archivo modificado para dejar el resto en el Working Directory.
2. **Verificación antes de sellar:** Tras usar `-p`, siempre revisa con `git diff --staged` (lo que entra) y `git diff` (lo que quedó fuera).
3. **Integración del PR:** En el repositorio remoto decides si preservar cada commit (`Merge` o `Rebase`) o comprimir toda la rama en una sola entrega limpia (`Squash and merge`) si los commits intermedios eran ruidosos.

#### Glosario del tema
- **Pull Request (PR) / Merge Request:** Solicitud formal para integrar una rama en otra (típicamente `main`), acompañada de revisión de código, pruebas automáticas y discusión.
- **Squash merge:** Estrategia de fusión de Pull Requests que comprime todos los commits de la rama de trabajo en un único commit limpio sobre `main`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Historial de un equipo** · Carpeta `~/labs/git/m3` · Archivo/entorno `factura.js` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/git/m3` · Ejecución: `cd proyecto-dev`.

Edita dos zonas distantes de un mismo archivo y sepáralas en dos commits limpios usando `git add -p` (o revisando por bloques):

```bash
cd proyecto-dev
cat << 'EOF' > calc.txt
linea 1: suma
linea 2: ok
linea 3: ok
linea 4: ok
linea 5: ok
linea 6: ok
linea 7: ok
linea 8: ok
linea 9: texto
EOF
git add calc.txt && git commit -m "Crea archivo calc inicial"
sed -i.bak 's/suma/suma corregida/; s/texto/documentacion/' calc.txt && rm -f calc.txt.bak
git diff
# En sesión interactiva ejecutarías: git add -p calc.txt (y luego y / n)
# Comprueba el modo interactivo con 'git add -p --help' o pruébalo respondiendo y / n:
printf "s\ny\nn\n" | git add -p calc.txt
git diff --staged
git diff
```

> **Salida esperada:** `printf "s\ny\nn\n" | git add -p calc.txt` divide (`s`) las dos líneas alejadas, acepta (`y`) la primera (`suma corregida`) en Staging y deja (`n`) la segunda (`documentacion`) en el Working Directory. `git diff --staged` muestra únicamente la corrección de suma.

> **Trampa común:** No probar tu código antes de confirmar cuando dejas cambios sin preparar en el Working Directory; usa `git stash --keep-index` para probar exactamente lo que está en Staging antes de hacer `git commit`.

> **Si algo falla:**
> - **Los dos cambios están en líneas consecutivas y `s` (split) no puede separarlos:** Pulsa `e` dentro de `git add -p` para editar manualmente qué líneas entran al parche.
> - **Te equivocaste pulsando `y` en un bloque:** Sácalo de Staging con `git restore -p --staged calc.txt`.

> **Dudas frecuentes:**
> - *¿Qué opciones básicas debo recordar dentro de `git add -p`?* `y` (sí, incluir), `n` (no, omitir), `s` (dividir bloque si hay líneas sin cambios en medio), `q` (salir guardando lo ya aceptado) y `?` (ayuda).

#### Ejercicio verificable 3
Si modificaste dos cosas sin relación dentro del mismo archivo, ¿qué bandera de `git add` te permite aceptar o rechazar bloques individuales (`hunks`) de forma interactiva para crear commits atómicos?

**Respuesta esperada:** -p|--patch|git add -p
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Completa el ciclo remoto profesional en tu laboratorio local:
1. Crea un repositorio servidor `--bare` y enlázalo con `origin` en tu proyecto local haciendo `git push -u origin main`.
2. Clona el servidor en una segunda carpeta, sube un cambio desde esa segunda copia y sincronízalo en la primera usando `git fetch` seguido de `git pull --rebase`.
3. Modifica dos bloques separados en un archivo y separa ambos cambios en dos commits usando `git add -p`.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Flujo completo remoto simulado con sincronización limpia y commits atómicos por bloques* en `~/labs/git/m3`. En el [Módulo 4: Rebase, stash y cherry-pick](/curso/git/4) tomarás exactamente esta base para construir **Reescribir historia limpia: rebase, cherry-pick y stash**.
