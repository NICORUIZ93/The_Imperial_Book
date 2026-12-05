# Módulo 1: Historial, diferencias y deshacer cambios sin miedo

> **Tu punto de partida real:** Ya sabes crear repositorios y guardar commits. Ahora aprendes a leer exactamente qué líneas cambiaron antes de confirmar, excluir archivos privados o generados con `.gitignore` y deshacer errores locales o públicos sin entrar en pánico.

> **De dónde venimos:** En el [Módulo 0: Primer repo local](/curso/git/0) cerraste *Repositorio local inicializado con identidad configurada e historial limpio de commits atómicos*. Ahora abres `~/labs/git/m1` dentro del proyecto **Historial de un equipo** para dar el siguiente paso lógico: **Historial, diferencias y deshacer cambios sin miedo**.

## Aprende construyendo

### Tema 1: Leer cambios reales con `git diff` y `git show` · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- comparar tus cambios no preparados contra el último commit usando `git diff`;
- inspeccionar únicamente lo que ya metiste al Staging Area con `git diff --staged`;
- auditar cualquier commit del pasado línea por línea usando `git show <hash>`.

> **Antes de seguir:** Nunca confirmes código a ciegas con `git add . && git commit`. Revisar las diferencias en terminal detecta líneas de depuración olvidadas (`console.log`, credenciales de prueba) antes de que entren al historial.

> **Problema real:** Subes un commit creyendo que solo cambiaste una función, pero sin darte cuenta también incluiste veinte líneas de formato automático y un `TODO` temporal que rompe las pruebas de tus compañeros.

> **Modelo mental:** `git diff` es una lupa de comparación entre dos fotos. Sin banderas compara tu **Working Directory** contra el **Staging Area**; con `--staged` compara tu **Staging Area** contra el **último commit (`HEAD`)**. Las líneas en rojo con `-` fueron retiradas y las líneas en verde con `+` fueron agregadas.

#### Cómo funciona

```mermaid
flowchart LR
  HEAD["Último Commit (HEAD)"] -->|"git diff --staged"| STG["Staging Area"]
  STG -->|"git diff"| WD["Working Directory"]
  HEAD -->|"git diff HEAD"| WD
```

1. **Diferencias en trabajo (`git diff`):** Muestra únicamente lo que editaste en disco después de tu último `git add`, ideal para revisar cambios en curso.
2. **Diferencias listas para commit (`git diff --staged`):** Verifica el contenido exacto de la caja antes de cerrarla con `git commit`.
3. **Radiografía de un commit (`git show <hash>`):** Imprime autor, fecha, mensaje y el parche exacto de un commit histórico específico.

#### Glosario del tema
- **Hunk (bloque de cambio):** Fragmento continuo dentro de un archivo modificado mostrado por `git diff` junto con sus líneas de contexto (`@@ -10,4 +10,5 @@`).
- **`HEAD`:** Puntero especial de Git que señala dónde estás ubicado actualmente en el historial (normalmente la punta de tu rama actual).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Historial de un equipo** · Carpeta `~/labs/git/m1` · Archivo/entorno terminal en `~/labs/git/m1` · Estado previo: arrancas limpio en `~/labs/git/m1` tras completar la preparación inicial del capítulo · Ejecución: `mkdir lab-git-m1 && cd lab-git-m1 && git init`.

Edita un archivo ya guardado, prepara solo una parte en Staging y comprueba cómo cambian las vistas de `git diff`:

```bash
mkdir lab-git-m1 && cd lab-git-m1 && git init
printf "puerto=3000\nmodo=dev\n" > config.env.example
git add config.env.example && git commit -m "Agrega plantilla inicial de configuración"
printf "puerto=8080\nmodo=dev\n" > config.env.example
git diff
git add config.env.example
git diff
git diff --staged
git show HEAD
```

> **Salida esperada:** El primer `git diff` muestra `-puerto=3000` y `+puerto=8080`. Tras `git add`, `git diff` queda vacío porque Working Directory y Staging coinciden, mientras `git diff --staged` sí muestra la diferencia contra `HEAD`.

> **Trampa común:** Pensar que `git diff` no muestra nada porque "Git se rompió" cuando en realidad los cambios ya pasaron al Staging Area (requiere `--staged`) o son archivos nuevos `untracked` (que aún no existen en el índice).

> **Si algo falla:**
> - **Demasiado texto en pantalla:** Pasa `--stat` (`git diff --stat`) para ver solo qué archivos cambiaron y cuántas líneas sumaron o restaron.
> - **Cambios invisibles por espacios o saltos de línea:** Usa `git diff -w` para ignorar diferencias de espacios en blanco al revisar.

> **Dudas frecuentes:**
> - *¿Puedo comparar dos commits cualesquiera del historial?* Sí, ejecuta `git diff <hash-antiguo> <hash-nuevo>` para ver el cambio neto acumulado entre ambos puntos.

#### Ejercicio verificable 1
¿Qué bandera debes agregar a `git diff` para inspeccionar los cambios que ya agregaste al Staging Area con `git add` antes de ejecutar `git commit`?

**Respuesta esperada:** --staged|--cached
</details>

### Tema 2: Proteger tu repo con `.gitignore` y limpiar archivos rastreados · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- redactar reglas claras en `.gitignore` para excluir dependencias, compilados, archivos del sistema operativo y secretos locales;
- entender por qué `.gitignore` no oculta archivos que ya fueron confirmados en commits previos;
- dejar de rastrear un archivo subido por error sin borrarlo de tu computadora usando `git rm --cached`.

> **Antes de seguir:** Un repositorio limpio guarda **código fuente y configuración de plantilla**, jamás carpetas gigantes de dependencias (`node_modules/`, `target/`, `build/`) ni archivos con contraseñas reales (`.env`).

> **Problema real:** Añades `.env` al proyecto el primer día y haces commit. Dos días después escribes `.env` en `.gitignore`, editas una contraseña adentro y notas con sorpresa que `git status` sigue detectando cambios en `.env` y listos para subirse al servidor.

> **Modelo mental:** `.gitignore` actúa como un filtro en la puerta de entrada para archivos **no rastreados (untracked)**. Si un archivo ya consiguió entrar al club en un commit pasado, el portero lo reconoce como miembro antiguo y sigue vigilando sus cambios hasta que le quitas el pase explícitamente con `git rm --cached`.

#### Cómo funciona

```mermaid
flowchart LR
  File["Archivo nuevo en disco"] --> Check{"¿Coincide con .gitignore?"}
  Check -->|"Sí (y nunca fue rastreado)"| Ignored["Ignorado en git status"]
  Check -->|"No"| Untracked["Marcado como Untracked"]
  Tracked["Ya rastreado antes"] -->|"git rm --cached archivo"| Ignored
```

1. **Patrones por línea:** Cada línea de `.gitignore` define un patrón (`*.log`, `dist/`, `.env`, `.DS_Store`); el símbolo `!` permite crear excepciones puntuales (`!.env.example`).
2. **Alcance de la regla:** Añadir `.gitignore` solo protege hacia adelante archivos aún no rastreados.
3. **Desvincular sin borrar (`--cached`):** `git rm --cached <archivo>` elimina la referencia del archivo del Staging y del próximo commit, conservando intacto tu archivo local en el disco.

#### Glosario del tema
- **`.gitignore`:** Archivo de texto versionado en la raíz del proyecto que indica a Git qué rutas o extensiones debe ignorar como archivos no rastreados.
- **`git rm --cached`:** Comando que saca un archivo del control de Git manteniendo su copia física en el Working Directory.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Historial de un equipo** · Carpeta `~/labs/git/m1` · Archivo/entorno terminal en `~/labs/git/m1` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/git/m1` · Ejecución: `printf "SECRET=12345\n" > .env`.

Crea un archivo `.gitignore`, simula que rastreaste por accidente un archivo de log y retíralo limpiamente del control de Git sin perderlo en disco:

```bash
printf "SECRET=12345\n" > .env
printf "debug line\n" > app.log
git add app.log && git commit -m "Commit accidental con archivo de log"
printf ".env\n*.log\nnode_modules/\n" > .gitignore
git status
git rm --cached app.log
git add .gitignore
git commit -m "Agrega .gitignore y deja de rastrear app.log"
ls -la app.log
```

> **Salida esperada:** Antes de `git rm --cached`, `.env` desaparece de `Untracked files` gracias a `.gitignore`, pero `app.log` sigue rastreado. Después del segundo commit, `git status` queda limpio y `ls -la app.log` confirma que el archivo físico sigue existiendo en tu disco.

> **Trampa común:** Ejecutar `git rm app.log` sin `--cached`: además de quitarlo de Git, borrará el archivo real de tu carpeta de trabajo.

> **Si algo falla:**
> - **Olvidaste ignorar una carpeta gigante ya rastreada:** Usa `git rm -r --cached nombre_carpeta/` antes de confirmar el `.gitignore`.
> - **No sabes qué regla de `.gitignore` está bloqueando un archivo:** Ejecuta `git check-ignore -v ruta/archivo` y Git te señalará la línea exacta responsable.

> **Dudas frecuentes:**
> - *¿`git rm --cached .env` borra una contraseña filtrada del historial pasado?* No; solo la quita del commit nuevo en adelante, pero el secreto sigue vivo en commits antiguos. Si una clave real se subió a un remoto, debes **rotar la contraseña inmediatamente**.

#### Ejercicio verificable 2
¿Qué comando deja de rastrear un archivo llamado `secrets.txt` que ya estaba en Git, pero conservando el archivo físico intacto en tu carpeta local?

**Respuesta esperada:** git rm --cached secrets.txt
</details>

### Tema 3: Deshacer con criterio: `restore`, `reset` (`soft`/`mixed`/`hard`) y `revert` · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- descartar modificaciones locales no confirmadas con `git restore` antes de hacer commit;
- distinguir los tres modos de `git reset` (`--soft`, `--mixed`, `--hard`) sobre commits locales;
- deshacer cambios ya publicados en ramas compartidas de forma segura mediante `git revert`.

> **Antes de seguir:** En Git casi nada se pierde una vez confirmado en un commit, pero **los cambios sin commit** borrados con `restore` o `reset --hard` sí desaparecen del disco para siempre. Verifica con `git status` antes de descartar trabajo.

> **Problema real:** Dos personas ya descargaron tu commit con un error desde la rama compartida; intentas corregirlo moviendo la historia hacia atrás con `git reset` y forzando la subida, dejando el historial de todo tu equipo desincronizado y con commits duplicados.

> **Modelo mental:** Deshacer depende de si la fotografía sigue privada en tu taller o ya se publicó en el periódico. Para retoques locales privados puedes mover la aguja del reloj hacia atrás (`reset`); si ya la vio el equipo entero, debes publicar una **fe de erratas oficial** hacia adelante (`revert`) que compense el cambio sin borrar el pasado.

#### Cómo funciona

```mermaid
flowchart LR
  A["¿El cambio ya se publicó en rama compartida?"] -->|"No (trabajo sin commit)"| B["git restore archivo"]
  A -->|"No (commit solo local)"| C["git reset --soft / --mixed / --hard"]
  A -->|"Sí (otros ya lo descargaron)"| D["git revert hash (crea commit inverso seguro)"]
```

1. **`git restore`:** Descarta cambios en el Working Directory devolviendo el archivo al estado del último commit, o con `--staged` lo saca de la zona de preparación sin perder tus ediciones.
2. **`git reset` (tres niveles):** Mueve el puntero de la rama actual atrás: `--soft` conserva los cambios listos en Staging; `--mixed` (por defecto) los deja editados en tu carpeta sin preparar; `--hard` borra los cambios de Staging y de tu disco por igual.
3. **`git revert <hash>`:** Crea un **commit nuevo** cuyo contenido aplica exactamente el efecto inverso del commit erróneo, preservando intacta la historia compartida.

#### Glosario del tema
- **`git restore`:** Comando moderno dedicado a restaurar archivos en el Working Directory o retirarlos del Staging Area.
- **`git revert`:** Operación segura que genera un nuevo commit anulando los cambios introducidos por un commit pasado sin reescribir la historia.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Historial de un equipo** · Carpeta `~/labs/git/m1` · Archivo/entorno `app.js` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/git/m1` · Ejecución: `printf "linea rota\n" >> app.js`.

Practica los tres mecanismos en orden seguro: primero descarta una edición local con `restore`, luego deshaz un commit local conservando el código con `reset --soft` y finalmente revierte un commit hacia adelante con `revert`:

```bash
printf "linea rota\n" >> app.js
git restore app.js
printf "feature ok\n" > app.js
git add app.js && git commit -m "Agrega función experimental"
git reset --soft HEAD~1
git status
git commit -m "Agrega función experimental revisada"
git revert --no-edit HEAD
git log --oneline
```

> **Salida esperada:** `git restore app.js` deja limpio el archivo. Tras `git reset --soft HEAD~1`, `git status` muestra `app.js` en verde listo en Staging. Al finalizar con `git revert`, `git log --oneline` lista tanto el commit original como el commit `Revert "..."` encima.

> **Trampa común:** Usar `git reset --hard` pensando que equivale a "deshacer el último paso" cuando tienes cambios nuevos sin guardar en otros archivos; `--hard` arrasa también con ediciones que nunca pasaron por commit.

> **Si algo falla:**
> - **El comando `git revert` abrió un editor pidiendo mensaje:** Añade `--no-edit` para aceptar el mensaje estándar `Revert "..."` automáticamente, o guarda y cierra el editor.
> - **Ejecutaste `git reset --hard` sobre un commit que ya habías guardado:** No cierres la terminal; podrás rescatarlo consultando `git reflog` (lo practicaremos a fondo en el Módulo 5).

> **Dudas frecuentes:**
> - *¿Qué significa `HEAD~1`?* Significa "un commit antes del commit actual `HEAD`". `HEAD~2` apunta dos commits atrás, y así sucesivamente.

#### Ejercicio verificable 3
Si ya publicaste un commit en `main` y tus compañeros ya lo descargaron, ¿qué comando debes usar para anular sus cambios creando un nuevo commit inverso sin reescribir la historia compartida?

**Respuesta esperada:** git revert
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Verifica tu dominio de inspección y retroceso seguro:
1. Modifica un archivo versionado, prepáralo con `git add` e inspecciona el cambio con `git diff --staged`.
2. Crea un archivo temporal `prueba.tmp`, añádelo a `.gitignore` y confirma que `git status` lo ignora sin borrarlo del disco.
3. Registra un commit de prueba y anúlalo con `git revert --no-edit HEAD`, verificando ambos registros en `git log --oneline`.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Repositorio protegido con .gitignore y práctica verificada de diff, restore, reset y revert* en `~/labs/git/m1`. En el [Módulo 2: Ramas y conflictos](/curso/git/2) tomarás exactamente esta base para construir **Ramas, merges y resolución real de conflictos**.
