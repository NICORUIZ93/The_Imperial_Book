# Módulo 6: Flujos a escala: `worktrees`, `sparse-checkout` y monorepos

> **Tu punto de partida real:** Cuando un proyecto crece a decenas de gigabytes o tarda cinco minutos en instalar dependencias y compilar, cambiar de rama con `switch` o `stash` se vuelve lento e incómodo. Aquí aprendes a mantener varias ramas abiertas en carpetas separadas con `git worktree`, clonar repos enormes al instante y mantener limpia la base de datos de Git.

> **De dónde venimos:** En el [Módulo 5: Reflog y bisect](/curso/git/5) cerraste *Bitácora de rescate mediante reflog y script automatizado de detección con git bisect run*. Ahora abres `~/labs/git/m6` dentro del proyecto **Historial de un equipo** para dar el siguiente paso lógico: **Flujos a escala: worktrees, sparse-checkout y monorepos**.

## Aprende construyendo

### Tema 1: Trabajar en dos ramas simultáneas sin `stash` usando `git worktree` · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- abrir múltiples ramas de un mismo repositorio en carpetas hermanas compartiendo un único `.git`;
- atender un hotfix urgente o correr pruebas pesadas en paralelo sin tocar ni recompilar tu rama principal;
- listar, bloquear y eliminar worktrees limpiamente con `git worktree list` y `remove`.

> **Antes de seguir:** Nunca hagas dos `git clone` completos de un repositorio gigante solo para revisar el PR de un compañero; `git worktree` comparte todo el historial ya descargado en disco y crea una carpeta limpia en menos de un segundo.

> **Problema real:** Estás compilando o ejecutando una suite de integración de 8 minutos en tu rama `feat/pagos` con archivos temporales sin commitear y tu editor abierto. Llega una incidencia crítica en `main`: si haces `stash` y `switch`, invalidas toda la caché de compilación y pierdes el estado de tu IDE.

> **Modelo mental:** Un repositorio normal tiene un solo cerebro (`.git`) y un solo escritorio (`Working Directory`). **`git worktree`** conserva **un único cerebro compartido** (mismos objetos, mismos remotos, mismos commits nuevos visibles al instante entre ambos lados), pero conecta un **segundo escritorio físico en una carpeta aparte** apuntando a otra rama distinta.

#### Cómo funciona

```mermaid
flowchart LR
  Git[".git compartido (objetos + historial + remotos)"] --> W1["Carpeta principal/ -> rama feat/pagos"]
  Git --> W2["Carpeta ../repo-hotfix/ -> rama hotfix/urgente"]
```

1. **Creación instantánea:** `git worktree add ../carpeta-hotfix -b hotfix/urgente main` crea la nueva carpeta hermana vinculada al mismo `.git`, lista para editar y hacer commits independientes.
2. **Regla de exclusividad:** Git impide abrir **la misma rama** simultáneamente en dos worktrees distintos para evitar conflictos de escritura en el índice.
3. **Limpieza controlada:** Cuando terminas el hotfix y haces push o merge, eliminas el escritorio temporal con `git worktree remove ../carpeta-hotfix` sin afectar al repositorio principal.

#### Glosario del tema
- **Worktree (árbol de trabajo enlazado):** Carpeta adicional vinculada a tu repositorio principal que mantiene su propio `HEAD`, Staging Area y archivos en disco apuntando a una rama diferente.
- **`git worktree prune`:** Subcomando que limpia metadatos internos de worktrees cuyas carpetas fueron borradas manualmente del disco.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Historial de un equipo** · Carpeta `~/labs/git/m6` · Archivo/entorno terminal en `~/labs/git/m6` · Estado previo: arrancas limpio en `~/labs/git/m6` tras completar la preparación inicial del capítulo · Ejecución: `mkdir -p lab-git-m6 && cd lab-git-m6`.

Crea un repositorio, abre un segundo worktree para trabajar en una rama `hotfix` en paralelo mientras dejas trabajo sucio en el principal, haz un commit en el worktree y comprueba cómo se refleja al instante:

```bash
mkdir -p lab-git-m6 && cd lab-git-m6
git init proyecto && cd proyecto
printf "app v1\n" > app.txt && git add app.txt && git commit -m "Versión inicial v1"
printf "trabajo en progreso\n" >> app.txt
git worktree add ../proyecto-hotfix -b hotfix/rapido
git worktree list
cd ../proyecto-hotfix
printf "parche v1.1\n" > parche.txt && git add parche.txt && git commit -m "Aplica parche urgente"
cd ../proyecto
git log --oneline --all --graph
git status
git worktree remove ../proyecto-hotfix
```

> **Salida esperada:** `git worktree list` muestra dos rutas activas (`proyecto` en `[main]` y `proyecto-hotfix` en `[hotfix/rapido]`). Desde `proyecto`, `git log --all` ya ve el commit `Aplica parche urgente` creado en el otro directorio, mientras `git status` confirma que tu edición pendiente en `app.txt` ni se movió.

> **Trampa común:** Borrar la carpeta del worktree con `rm -rf ../proyecto-hotfix` en lugar de usar `git worktree remove`: la rama seguirá marcada como bloqueada en Git hasta que ejecutes `git worktree prune`.

> **Si algo falla:**
> - **`fatal: 'main' is already checked out at ...`:** No puedes hacer checkout de la misma rama que ya está activa en otro worktree; usa otra rama o crea una nueva con `-b`.
> - **`contains modified or untracked files, use --force to delete it`:** Revisa si dejaste cambios sin guardar dentro del worktree antes de forzar con `git worktree remove --force`.

> **Dudas frecuentes:**
> - *¿Se comparten las carpetas ignoradas como `node_modules/` entre worktrees?* No; cada worktree tiene sus propios archivos en disco (incluidos sus propios compilados e ignorados), justamente por eso no pisan las cachés del otro.

#### Ejercicio verificable 1
¿Por qué Git bloquea abrir exactamente la misma rama (por ejemplo `main`) en dos worktrees activos al mismo tiempo?

**Respuesta esperada:** Para evitar conflictos de escritura en el índice o en la referencia|porque dos carpetas no pueden hacer checkout de la misma rama simultáneamente
</details>

### Tema 2: Clones parciales (`--filter=blob:none`) y `sparse-checkout` en repos gigantes · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- acelerar clones de repositorios masivos evitando descargar gigabytes de archivos históricos mediante **clones parciales** (`--filter=blob:none`);
- distinguir claramente entre clon superficial (`--depth=1`) y clon parcial (`--filter=blob:none`);
- materializar únicamente las carpetas que necesitas de un monorepo con `git sparse-checkout` en modo `cone`.

> **Antes de seguir:** En un monorepo con 10 años de historia y cientos de servicios, un `git clone` tradicional descarga **cada versión histórica de cada archivo** que existió jamás, incluso de 40 servicios que nunca vas a abrir.

> **Problema real:** Te unes a un equipo que trabaja en un monorepo de 8 GB; clonar tarda veinte minutos, llena tu SSD y ralentiza `git status` porque tiene que vigilar 150.000 archivos cuando tú solo editas `apps/facturacion`.

> **Modelo mental:** Un **clon superficial (`--depth=1`)** recorta el **tiempo** (trae solo el último commit, perdiendo la historia para `blame` o `bisect`). Un **clon parcial (`--filter=blob:none`)** conserva todo el **mapa histórico completo** (commits y árboles de carpetas), pero **descarga el contenido real de los archivos bajo demanda** únicamente de lo que abres. Combinado con **`sparse-checkout`**, ni siquiera escribes en tu disco los directorios de otros equipos.

#### Cómo funciona

```mermaid
flowchart LR
  Repo["Monorepo remoto (10 años, 100 servicios)"] -->|"git clone --filter=blob:none --sparse"| Local["Clon ligero (commits + árboles, 0 blobs extra)"]
  Local -->|"git sparse-checkout set servicios/pagos"| Disk["En disco solo: raíz + servicios/pagos/"]
```

1. **`--filter=blob:none`:** Descarga los objetos `commit` y `tree` al instante, dejando la descarga de contenidos (`blob`) únicamente para los archivos de la versión actual que necesites.
2. **Modo `--sparse` + `cone`:** Por defecto `sparse-checkout` en modo `cone` optimiza el rendimiento por directorios: materializa los archivos raíz del repo y únicamente las carpetas que elijas con `set`.
3. **Expansión instantánea:** Si mañana necesitas otra carpeta (`libs/comun`), ejecutas `git sparse-checkout add libs/comun` y Git la descarga en segundos.

#### Glosario del tema
- **Blobless clone (`--filter=blob:none`):** Clon parcial que descarga toda la historia de commits y estructura de carpetas, posponiendo la descarga del contenido histórico de los archivos hasta que se consulte.
- **`git sparse-checkout`:** Mecanismo de Git que limita qué subdirectorios del repositorio se escriben físicamente en el Working Directory.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Historial de un equipo** · Carpeta `~/labs/git/m6` · Archivo/entorno `README.md` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/git/m6` · Ejecución: `cd lab-git-m6`.

Simula un monorepo con varios servicios locales y realiza un clon parcial junto a `sparse-checkout` observando cómo en disco aparece únicamente la carpeta seleccionada:

```bash
cd lab-git-m6
git init --bare monorepo-srv.git
git clone monorepo-srv.git seed-mono && cd seed-mono
mkdir -p apps/pagos apps/envios libs/auth
printf "pagos\n" > apps/pagos/index.ts
printf "envios\n" > apps/envios/index.ts
printf "auth\n" > libs/auth/index.ts
printf "readme\n" > README.md
git add . && git commit -m "Estructura inicial monorepo" && git push -u origin main
cd ..
git clone --filter=blob:none --sparse monorepo-srv.git clon-ligero
cd clon-ligero
git sparse-checkout set apps/pagos
ls -la apps
```

> **Salida esperada:** `ls -la apps` dentro de `clon-ligero` muestra únicamente el directorio `pagos` (y el `README.md` raíz), omitiendo por completo `apps/envios` y `libs/auth` de tu disco de trabajo.

> **Trampa común:** Usar `--depth=1` esperando poder hacer luego `git log` o `git bisect` completo o hacer `push` limpio tras rebases complejos; los clones superficiales mutilan el grafo histórico, mientras que `--filter=blob:none` conserva el grafo completo sin descargar gigabytes innecesarios.

> **Si algo falla:**
> - **Necesitas volver a ver todos los archivos del monorepo:** Ejecuta `git sparse-checkout disable`.
> - **El servidor remoto muy antiguo no soporta `--filter=blob:none`:** GitHub, GitLab, Bitbucket y Git >= 2.22 sí lo soportan; si usas un servidor legacy en local, aplica solo `git clone --no-checkout` seguido de `git sparse-checkout init --cone`.

> **Dudas frecuentes:**
> - *Si solo veo `apps/pagos` en disco y hago commit, ¿se borran `apps/envios` y `libs/auth` del servidor?* No! Git sabe que esos archivos simplemente están ocultos de tu Working Directory y mantiene el resto del árbol intacto en cada commit.

#### Ejercicio verificable 2
¿Qué opción de `git clone` descarga el grafo completo de commits y árboles de carpetas pero evita bajar todos los contenidos históricos de archivos hasta que sean necesarios?

**Respuesta esperada:** --filter=blob:none
</details>

### Tema 3: Submódulos, `subtree` y mantenimiento del repo con `git maintenance` · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir cuándo evitar **submódulos** (preferir paquetes versionados npm/Maven/Gradle) y cómo inicializarlos si un repo los usa;
- comparar **Git Submodules** (puntero a un commit exacto externo) frente a **Git Subtree** (código incrustado en tu historial);
- optimizar periódicamente la base de datos `.git` en repos grandes mediante `git maintenance`.

> **Antes de seguir:** Antes de agregar un submódulo Git, pregúntate: *¿no sería mejor publicar esa librería en un registro de paquetes (npm, PyPI, Maven) y fijar su versión en `package.json` o `build.gradle.kts`?* Casi siempre sí; reserva los submódulos para casos donde debas editar código fuente compartido en sincronía exacta por commit.

> **Problema real:** Clonas un proyecto con submódulos y ves que la carpeta `vendor/lib` está completamente vacía; además, después de meses de uso, `git status` y `git log` tardan segundos extra en un repo muy activo porque hay miles de archivos sueltos sin empaquetar dentro de `.git/objects`.

> **Modelo mental:** Un **submódulo** no copia el código de otro repositorio: guarda únicamente una ficha con **la URL y el hash exacto del commit** que necesita de ese otro repo (por eso al clonar la carpeta nace vacía hasta que ejecutas `submodule update --init`). Por su parte, **`git maintenance`** es el conserje automático nocturno de Git: empaqueta objetos dispersos, actualiza el grafo de commits (`commit-graph`) y pre-descarga cambios en segundo plano.

#### Cómo funciona

```mermaid
flowchart LR
  Main["Repo principal (commit M)"] -->|"gitlink -> commit exacto S3"| Sub["Submódulo externo/"]
  Maint["git maintenance start"] -->|"Background: gc + commit-graph"| Fast["git log / git status mucho más rápidos"]
```

1. **Submódulos bajo control:** Al clonar un repo que ya tiene submódulos, usa `git clone --recurse-submodules <url>` o ejecuta después `git submodule update --init --recursive` para poblar sus carpetas.
2. **Submódulo vs Subtree:** El submódulo mantiene dos repos separados unidos por un commit fijo (requiere pasos extra al clonar/actualizar); `git subtree` copia físicamente la carpeta dentro de tu repo para que quien clone no necesite hacer nada especial.
3. **Mantenimiento automático (`git maintenance`):** `git maintenance run` (o `start` para tareas en segundo plano) genera archivos `commit-graph` y reempaqueta objetos sueltos acelerando comandos diarios en repositorios enormes.

#### Glosario del tema
- **Submódulo (`git submodule`):** Referencia incrustada dentro de un repositorio Git que apunta a un commit específico de otro repositorio externo separado.
- **`commit-graph`:** Índice binario mantenido dentro de `.git/objects/info` que acelera drásticamente recorridos de historial como `git log --graph` y `git merge-base`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Historial de un equipo** · Carpeta `~/labs/git/m6` · Archivo/entorno `package.json` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/git/m6` · Ejecución: `cd lab-git-m6/proyecto`.

Mide y ejecuta tareas de mantenimiento sobre un repositorio local, y comprueba cómo se inspeccionan configuraciones de submódulos y el grafo optimizado:

```bash
cd lab-git-m6/proyecto
git count-objects -vH
git maintenance run --task=commit-graph
git maintenance run --task=gc
ls -la .git/objects/info/
git count-objects -vH
```

Y cuando clonas cualquier proyecto externo que incluya archivos `.gitmodules`, la secuencia correcta es:

```bash
# En repos con submódulos externos:
# git clone --recurse-submodules <url-del-repo>
# O si ya lo clonaste sin la bandera:
# git submodule update --init --recursive
git submodule status
```

> **Salida esperada:** `git count-objects -vH` muestra el número de objetos sueltos (`count`) antes del `gc` y cómo tras `git maintenance run` los objetos pasan a paquetes comprimidos (`in-pack`) y aparece `commit-graph` dentro de `.git/objects/info/`.

> **Trampa común:** Editar código dentro de la carpeta de un submódulo, olvidar hacer `commit` y `push` primero **dentro del submódulo**, y solo hacer commit en el repositorio padre: tus compañeros obtendrán un puntero roto hacia un commit privado que nunca subiste al repo del submódulo.

> **Si algo falla:**
> - **Una carpeta de submódulo quedó vacía tras `git pull`:** Alguien actualizó la referencia del submódulo; ejecuta `git submodule update --init --recursive`.
> - **`git maintenance start` en entornos restringidos sin cron/launchd:** Ejecuta manualmente `git maintenance run` cuando notes lentitud en lugar de registrar tareas en segundo plano.

> **Dudas frecuentes:**
> - *¿`git gc` borra mis commits del `reflog` reciente?* No elimina commits recientes protegidos por el periodo de gracia del `reflog` (por defecto 30-90 días), solo comprime objetos y limpia basura realmente expirada.

#### Ejercicio verificable 3
Si acabas de clonar un repositorio sin banderas especiales y notas que la carpeta de un submódulo declarado en `.gitmodules` está vacía, ¿qué comando la inicializa y descarga su commit exacto?

**Respuesta esperada:** git submodule update --init --recursive|git submodule update --init
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Valida técnicas de flujo profesional en repositorios grandes:
1. Abre un worktree paralelo con `git worktree add ../mi-hotfix -b fix/urgente`, confirma un cambio ahí y elimina ese worktree con `git worktree remove`.
2. Clona un repositorio en modo parcial con `git clone --filter=blob:none --sparse` y materializa una única subcarpeta con `git sparse-checkout set`.
3. Ejecuta `git maintenance run --task=commit-graph` y `git count-objects -vH` verificando el empaquetado de objetos.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Espacio de trabajo multi-rama con worktrees y configuración parcial para repositorios a escala* en `~/labs/git/m6`. En el [Módulo 7: Internals y workflows](/curso/git/7) tomarás exactamente esta base para construir **Internals de Git: DAG, blobs, firma y workflows profesionales**.
