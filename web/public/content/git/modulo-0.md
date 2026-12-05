# Módulo 0: Qué es Git y tu primer repositorio local

> **Tu punto de partida real:** Empiezas desde cero absoluto sin experiencia previa con sistemas de versiones. Aquí entiendes qué problema resuelve Git frente a copiar carpetas (`proyecto_final_v2`), cómo organiza tus cambios en tres áreas y registras tus primeros commits locales con seguridad.

> **De dónde venimos:** Empiezas desde cero absoluto en el proyecto **Historial de un equipo**. Crea tu espacio de trabajo con `mkdir -p ~/labs/git/m0 && cd ~/labs/git/m0` (herramientas base: Git, Git CLI); cada tema siguiente evoluciona paso a paso sobre este mismo laboratorio.

## Aprende construyendo

### Tema 1: Qué es un control de versiones y cómo piensa Git · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar por qué guardar copias manuales como `tesis_final_final2.zip` falla en proyectos reales;
- distinguir entre un sistema basado en **diferencias (deltas)** y el modelo de **instantáneas (snapshots)** que usa Git;
- verificar tu instalación de Git y configurar tu identidad (`user.name` y `user.email`) correctamente.

> **Antes de seguir:** Cada vez que guardas un archivo en tu editor (`Ctrl+S`), el sistema operativo sobrescribe la versión anterior en disco. Sin un historial, deshacer cambios de hace tres días resulta imposible.

> **Problema real:** Modificas una función que funcionaba ayer, pruebas algo nuevo, borras por accidente veinte líneas clave y cierras el editor; al día siguiente nadie sabe qué cambió ni cómo volver al estado estable de la semana pasada.

> **Modelo mental:** Git funciona como una cámara fotográfica de tu carpeta completa. Cada **commit** no es un simple parche suelto: es una **fotografía inmutable (snapshot)** del estado exacto de tus archivos en ese momento, enlazada al commit anterior para formar una línea temporal rastreable.

#### Cómo funciona

```mermaid
flowchart LR
  C1["Commit 1 (Foto inicial)"] --> C2["Commit 2 (Agrega login)"]
  C2 --> C3["Commit 3 (Corrige bug)"]
```

1. **Instantáneas completas:** Cuando registras una versión, Git guarda referencias a todos los archivos del proyecto; si un archivo no cambió desde la foto anterior, apunta al contenido existente sin duplicarlo en disco.
2. **Operación local primero:** Todo el historial completo vive dentro de la carpeta oculta `.git` en tu equipo, por lo que consultar cambios o crear versiones ocurre en milisegundos sin conexión a internet.
3. **Integridad por hash:** Cada versión recibe un identificador criptográfico único (`SHA-1`/`SHA-256`) calculado sobre su contenido, autor, fecha y padre; nadie puede alterar el pasado silenciosamente.

#### Glosario del tema
- **Repositorio:** Carpeta de proyecto supervisada por Git que contiene tanto tus archivos visibles como el subdirectorio oculto `.git` con todo su historial.
- **Commit:** Instantánea inmutable del proyecto acompañada de autor, fecha, mensaje descriptivo y enlace al commit previo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Historial de un equipo** · Carpeta `~/labs/git/m0` · Archivo/entorno terminal en `~/labs/git/m0` · Estado previo: arrancas limpio en `~/labs/git/m0` tras completar la preparación inicial del capítulo · Ejecución: `git --version`.

Comprueba la versión de Git instalada en tu equipo y configura tu identidad global para que cada commit quede firmado con tu nombre y correo:

```bash
git --version
git config --global user.name "Tu Nombre"
git config --global user.email "tu@correo.com"
git config --global init.defaultBranch main
git config --list --show-origin
```

> **Salida esperada:** Imprime la versión instalada (`git version 2.x.x`) y muestra tus líneas `user.name`, `user.email` e `init.defaultbranch=main` indicando en qué archivo de configuración quedaron guardadas.

> **Trampa común:** Olvidar configurar `user.name` y `user.email` antes del primer commit; Git bloqueará la operación con `Author identity unknown` hasta que definas ambos valores.

> **Si algo falla:**
> - **`git: command not found`:** En macOS ejecuta `xcode-select --install` o `brew install git`; en Ubuntu/Debian usa `sudo apt update && sudo apt install -y git`; en Windows instala Git for Windows.
> - **Aparece un editor bloqueado al listar:** Pulsa `q` si Git abre el paginador `less` en terminal.

> **Dudas frecuentes:**
> - *¿Necesito una cuenta en GitHub para usar Git?* No. Git es la herramienta local en tu computadora; GitHub, GitLab o Bitbucket son servidores remotos donde luego subes copias de respaldo.

#### Ejercicio verificable 1
¿En qué carpeta oculta dentro de tu proyecto guarda Git toda la historia de commits, ramas y configuración local del repositorio?

**Respuesta esperada:** .git
</details>

### Tema 2: Las tres áreas: Working Directory, Staging y Repositorio · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- identificar los tres estados en los que puede vivir un archivo dentro de Git (**Modified**, **Staged**, **Committed**);
- explicar por qué existe el **Staging Area** (Index) como sala de preparación intermedia;
- decidir qué cambios entran en el siguiente commit y cuáles esperan afuera.

> **Antes de seguir:** No todo cambio que escribes en el disco debe entrar junto en la misma fotografía; muchas veces editas dos cosas distintas a la vez y conviene empaquetarlas en commits separados.

> **Problema real:** Arreglas un error urgente de validación en `auth.js` y, aprovechando el impulso, cambias colores CSS en `theme.css` y dejas notas temporales en `borrador.txt`. Si guardaras todo de golpe, nadie podría revertir el CSS sin deshacer también el arreglo de seguridad.

> **Modelo mental:** Imagina preparar una mudanza con tres zonas claras: tus cosas regadas por la habitación son el **Working Directory** (directorio de trabajo); la caja abierta donde metes únicamente lo que va en el próximo envío es el **Staging Area** (`git add`); y el camión sellado con etiqueta e inventario permanente es el **Repositorio** (`git commit`).

#### Cómo funciona

```mermaid
flowchart LR
  WD["Working Directory (Archivos en disco)"] -->|"git add archivo"| STG["Staging Area (Caja de preparación)"]
  STG -->|"git commit -m ..."| REPO["Repositorio .git (Historial permanente)"]
```

1. **Working Directory:** Contiene los archivos reales que editas con tu IDE. Un archivo nuevo aquí aparece como `untracked` (sin rastrear) hasta que lo presentas a Git.
2. **Staging Area (Index):** Es un borrador preciso de tu próximo commit. Permite incluir solo archivos completos o fragmentos específicos antes de sellar la versión.
3. **Repositorio (`.git`):** Almacena las instantáneas ya confirmadas. Una vez que algo entra aquí mediante `git commit`, queda protegido en el historial local.

#### Glosario del tema
- **Staging Area (Index):** Área intermedia donde ensamblas exactamente qué cambios formarán parte de tu siguiente commit.
- **Untracked file:** Archivo recién creado en tu carpeta de trabajo que Git detecta pero aún no ha incluido en ningún commit ni en el área de preparación.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Historial de un equipo** · Carpeta `~/labs/git/m0` · Archivo/entorno `auth.js` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/git/m0` · Ejecución: `mkdir lab-git-m0 && cd lab-git-m0`.

Crea un directorio de práctica, inicializa Git y observa cómo cambia el estado de dos archivos al pasar del Working Directory al Staging Area:

```bash
mkdir lab-git-m0 && cd lab-git-m0
git init
printf "# Mi App\n" > README.md
printf "console.log('hola');\n" > app.js
git status
git add README.md
git status
```

> **Salida esperada:** El primer `git status` muestra ambos archivos en rojo bajo `Untracked files`. Tras ejecutar `git add README.md`, `README.md` aparece en verde bajo `Changes to be committed`, mientras `app.js` sigue en rojo como `Untracked`.

> **Trampa común:** Usar `git add .` de forma automática en todo momento; con esa costumbre terminas empaquetando archivos temporales, llaves `.env` o cambios sin relación dentro del mismo commit.

> **Si algo falla:**
> - **`fatal: not a git repository`:** Verifica con `pwd` que sigues dentro de `lab-git-m0` donde ejecutaste `git init`.
> - **Añadiste `app.js` por error al Staging:** Sácalo del Staging sin borrar el archivo del disco ejecutando `git restore --staged app.js`.

> **Dudas frecuentes:**
> - *Si ejecuto `git add archivo` y luego vuelvo a editar ese mismo archivo, ¿qué versión se guarda al hacer `git commit`?* Se guarda la versión exacta que existía en el momento del `git add`. Para incluir la segunda edición tendrías que volver a ejecutar `git add`.

#### Ejercicio verificable 2
Si creas un archivo nuevo `notas.txt` y ejecutas `git status` antes de usar `git add`, ¿bajo qué categoría lo muestra Git?

**Respuesta esperada:** Untracked files|untracked|sin rastrear
</details>

### Tema 3: Tu primer ciclo completo: `init`, `status`, `add`, `commit` y `log` · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- completar el ciclo completo de trabajo diario desde la creación de archivos hasta la consulta del historial;
- redactar mensajes de commit en imperativo que expliquen el **porqué** del cambio;
- inspeccionar el historial de manera compacta con `git log --oneline`.

> **Antes de seguir:** El comando más valioso cuando empiezas no es uno avanzado: es `git status`. Ejecutarlo antes y después de cada acción evita el noventa por ciento de los errores en terminal.

> **Problema real:** Entras a un proyecto con veinte commits cuyos mensajes dicen `"cambios"`, `"fix"`, `"ahora si"` y `"asdf"`. Cuando algo falla dos semanas después, el historial no sirve de pista porque nadie describió qué hacía cada versión.

> **Modelo mental:** Un buen commit es un capítulo autocontenido de un libro técnico: reúne un único cambio lógico (por ejemplo, *"Agrega validación de correo"*) y usa un título breve en imperativo (`"Agrega ..."`, `"Corrige ..."`), como si completaras la frase *"Al aplicar este commit, el repositorio..."*.

#### Cómo funciona

```mermaid
flowchart LR
  Edit["1. Editas código"] --> Status["2. Revisas con git status"]
  Status --> Add["3. Preparas con git add"]
  Add --> Commit["4. Sellas con git commit -m"]
  Commit --> Log["5. Verificas en git log --oneline"]
```

1. **Inspección previa (`git status`):** Confirma en qué rama estás parado y qué archivos están modificados, preparados o sin rastrear.
2. **Registro con mensaje (`git commit -m "..."`):** Toma el contenido exacto del Staging Area y genera el nuevo nodo de historia apuntado por la rama actual.
3. **Lectura del historial (`git log --oneline`):** Resume cada commit en una sola línea mostrando los primeros siete caracteres de su hash y su título.

#### Glosario del tema
- **Hash de commit:** Identificador hexadecimal único (por ejemplo `a1b2c3d`) asignado a cada instantánea en el historial.
- **Commit atómico:** Commit que agrupa una sola unidad lógica de cambio completa y coherente, fácil de entender y revertir.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Historial de un equipo** · Carpeta `~/labs/git/m0` · Archivo/entorno `index.html` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/git/m0` · Ejecución: `git commit -m "Agrega README inicial del proyecto"`.

Continúa dentro de `lab-git-m0`, registra dos commits separados (uno para la documentación y otro para el código) e inspecciona tu historial:

```bash
git commit -m "Agrega README inicial del proyecto"
git add app.js
git commit -m "Agrega saludo inicial en app.js"
git log --oneline --stat
```

> **Salida esperada:** `git log --oneline --stat` muestra dos commits distintos (el más reciente arriba), cada uno con su identificador corto de 7 caracteres, la etiqueta `(HEAD -> main)` en el último y el detalle de qué archivo tocó cada uno.

> **Trampa común:** Ejecutar `git commit` sin la bandera `-m "..."` cuando aún no sabes salir del editor Vim en terminal; si te pasa, escribe `:q!` y pulsa `Enter` para abortar sin dañar nada, o configura VS Code con `git config --global core.editor "code --wait"`.

> **Si algo falla:**
> - **`nothing to commit, working tree clean`:** No hay cambios pendientes ni en el Working Directory ni en el Staging Area; todo ya está guardado.
> - **Escribiste mal el mensaje del último commit local:** Corrígelo antes de compartirlo con `git commit --amend -m "Nuevo mensaje claro"`.

> **Dudas frecuentes:**
> - *¿Puedo tener una carpeta vacía dentro de Git?* No directamente. Git rastrea contenido de archivos, no directorios vacíos; por convención se coloca dentro un archivo vacío llamado `.gitkeep` si hace falta conservar la estructura.

#### Ejercicio verificable 3
¿Qué comando lista el historial de commits de forma compacta mostrando un commit por línea con su hash corto y mensaje?

**Respuesta esperada:** git log --oneline
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra este primer módulo practicando un ciclo completo desde cero:
1. Crea un repositorio nuevo llamado `mi-primer-repo` con rama inicial `main`.
2. Crea dos archivos (`index.html` y `estilos.css`) y regístralos en **dos commits separados**, no en uno solo.
3. Verifica con `git status` que el árbol queda limpio (`working tree clean`) y confirma tus dos instantáneas con `git log --oneline`.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Repositorio local inicializado con identidad configurada e historial limpio de commits atómicos* en `~/labs/git/m0`. En el [Módulo 1: Diff, ignore y deshacer](/curso/git/1) tomarás exactamente esta base para construir **Historial, diferencias y deshacer cambios sin miedo**.
