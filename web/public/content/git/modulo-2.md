# Módulo 2: Ramas, merges y resolución real de conflictos

> **Tu punto de partida real:** Trabajar en una única línea `main` se rompe apenas desarrollas dos tareas en paralelo o colaboras con otra persona. Aquí entiendes qué es realmente una rama en Git, cómo se fusionan dos líneas de trabajo y cómo resolver conflictos con contexto completo sin adivinar qué código borrar.

> **De dónde venimos:** En el [Módulo 1: Diff, ignore y deshacer](/curso/git/1) cerraste *Repositorio protegido con .gitignore y práctica verificada de diff, restore, reset y revert*. Ahora abres `~/labs/git/m2` dentro del proyecto **Historial de un equipo** para dar el siguiente paso lógico: **Ramas, merges y resolución real de conflictos**.

## Aprende construyendo

### Tema 1: Qué es una rama en Git (un puntero móvil) y `HEAD` · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar por qué crear una rama en Git es instantáneo y no copia carpetas del proyecto;
- describir la relación exacta entre **rama** y **`HEAD`** al moverte por el historial;
- crear, listar, cambiar y eliminar ramas limpiamente usando `git switch`.

> **Antes de seguir:** En sistemas antiguos crear una rama copiaba gigabytes de archivos a otra carpeta. En Git, una rama cuesta apenas **41 bytes**: un archivo de texto con el hash de un commit.

> **Problema real:** Estás a mitad de una funcionalidad compleja que aún no compila y te piden corregir urgente un texto en producción; si trabajas directo sobre `main`, no puedes entregar la corrección sin arrastrar tu código roto a medias.

> **Modelo mental:** Imagina una cadena de fichas de dominó (commits). Una **rama** (`main`, `feat/login`) es simplemente una **etiqueta móvil** apoyada sobre una ficha concreta; cuando haces un nuevo commit, esa etiqueta avanza automáticamente una ficha hacia adelante. **`HEAD`** es el marcador que indica cuál etiqueta estás usando tú en este momento.

#### Cómo funciona

```mermaid
flowchart LR
  C1["C1"] --> C2["C2 (main)"]
  C2 --> C3["C3 (feat/login - HEAD)"]
```

1. **Punteros livianos:** Crear `feat/login` con `git switch -c feat/login` solo escribe una referencia apuntando al mismo commit donde estabas parado.
2. **Cambio de contexto (`git switch`):** Al saltar a otra rama, `HEAD` pasa a apuntar a esa nueva etiqueta y Git actualiza los archivos del Working Directory para reflejar su instantánea exacta.
3. **Aislamiento total:** Los commits nuevos que hagas en `feat/login` hacen avanzar únicamente a `feat/login`; `main` permanece intacta y lista para emergencias.

#### Glosario del tema
- **Rama (Branch):** Puntero móvil con nombre hacia un commit específico que avanza automáticamente cada vez que confirmas nuevos cambios estando en ella.
- **`HEAD`:** Referencia especial que señala a la rama activa actual (o directamente a un commit en casos especiales).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Historial de un equipo** · Carpeta `~/labs/git/m2` · Archivo/entorno terminal en `~/labs/git/m2` · Estado previo: arrancas limpio en `~/labs/git/m2` tras completar la preparación inicial del capítulo · Ejecución: `mkdir lab-git-m2 && cd lab-git-m2 && git init`.

Crea un repositorio, abre una rama aislada con `git switch -c`, registra un cambio en ella y observa cómo `main` permanece intacta al volver:

```bash
mkdir lab-git-m2 && cd lab-git-m2 && git init
printf "v1\n" > app.txt && git add app.txt && git commit -m "Estado base v1"
git switch -c feat/saludo
printf "hola mundo\n" > saludo.txt && git add saludo.txt && git commit -m "Agrega saludo"
git switch main
ls -la
git log --oneline --graph --all
```

> **Salida esperada:** Al volver a `main`, `ls -la` muestra que `saludo.txt` desapareció de tu carpeta de trabajo (sigue seguro en la rama `feat/saludo`). `git log --oneline --graph --all` muestra `(HEAD -> main)` en el primer commit y `(feat/saludo)` un paso adelante.

> **Trampa común:** Intentar cambiar de rama con `git switch` cuando tienes cambios sin guardar que chocan con archivos distintos en la rama destino; Git te bloqueará para no sobrescribir tu trabajo en curso.

> **Si algo falla:**
> - **Tu versión antigua de Git no reconoce `git switch`:** Puedes usar `git checkout -b feat/saludo` para crear y cambiar, y `git checkout main` para volver (mismo efecto; `switch` se introdujo en Git 2.23 para mayor claridad).
> - **Borrar una rama ya fusionada:** Usa `git branch -d nombre`; usa `-D` solo si estás seguro de descartar commits que nunca se integraron.

> **Dudas frecuentes:**
> - *¿Qué pasa si borro una rama con `git branch -d`? ¿Se borra el código integrado?* No. Solo se borra la etiqueta de la rama; los commits que ya están en `main` permanecen intactos en el historial.

#### Ejercicio verificable 1
¿Qué comando moderno de Git crea una rama nueva llamada `fix/typo` y cambia automáticamente `HEAD` hacia ella en un solo paso?

**Respuesta esperada:** git switch -c fix/typo
</details>

### Tema 2: Fast-forward frente a merge de tres vías · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir cuándo Git realiza un avance directo (**fast-forward**) y cuándo construye un **merge commit**;
- explicar qué papel juega el **ancestro común** en un merge de tres vías;
- elegir entre conservar historia lineal o registrar explícitamente la integración de una rama (`--no-ff`).

> **Antes de seguir:** Fusionar (`git merge`) siempre integra cambios hacia la rama en la que estás parado actualmente (`HEAD`). Antes de ejecutar `git merge rama`, confirma con `git branch` que estás en la rama receptora (por ejemplo `main`).

> **Problema real:** Esperabas que `git merge feat/pago` creara un nodo visible mostrando dónde se unió la funcionalidad al proyecto, pero Git simplemente adelantó `main` en línea recta y perdiste la marca de qué commits pertenecían juntos a esa entrega.

> **Modelo mental:** Si caminabas solo por un sendero recto y `main` no se movió mientras trabajabas en tu rama, basta con deslizar la etiqueta `main` hacia adelante (**fast-forward**). Si en cambio `main` también avanzó por otro camino mientras tú trabajabas, ambas ramas divergieron desde un cruce pasado (**ancestro común**) y Git necesita unir las tres fotos para crear un nuevo nodo puente (**merge de tres vías**).

#### Cómo funciona

```mermaid
flowchart LR
  subgraph FF["Fast-forward (main no avanzó)"]
    A1["C1"] --> A2["C2"] --> A3["C3 (main, feat)"]
  end
  subgraph M3["Merge 3 vías (ramas divergentes)"]
    B1["Base común"] --> B2["Cambio en main"]
    B1 --> B3["Cambio en feat"]
    B2 --> B4["Merge Commit"]
    B3 --> B4
  end
```

1. **Fast-forward:** Ocurre cuando la rama destino es ancestro directo de la rama entrante. No genera commit de mezcla nuevo; solo mueve el puntero.
2. **Merge de tres vías:** Busca automáticamente el ancestro común más reciente, compara lo que cambió en `main` y lo que cambió en la rama, y genera un **merge commit** con **dos padres**.
3. **Control explícito:** Usa `git merge --no-ff` si quieres forzar un merge commit que documente la agrupación de una feature, o `--ff-only` si deseas abortar en caso de que haya divergencia.

#### Glosario del tema
- **Fast-forward:** Fusión sin commit nuevo que simplemente adelanta el puntero de la rama destino cuando no existieron commits intermedios en ella.
- **Ancestro común (Merge Base):** El commit compartido más reciente desde el cual divergieron dos ramas antes de seguir caminos separados.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Historial de un equipo** · Carpeta `~/labs/git/m2` · Archivo/entorno terminal en `~/labs/git/m2` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/git/m2` · Ejecución: `git merge feat/saludo`.

Observa primero un fast-forward y luego provoca dos ramas divergentes para generar un merge commit real de tres vías:

```bash
git merge feat/saludo
git switch -c feat/pie
printf "footer\n" > footer.txt && git add footer.txt && git commit -m "Agrega pie de página"
git switch main
printf "header\n" > header.txt && git add header.txt && git commit -m "Agrega cabecera"
git merge --no-edit feat/pie
git log --oneline --graph --all
```

> **Salida esperada:** El primer `merge feat/saludo` indica `Fast-forward`. Tras divergir creando `header.txt` en `main` y `footer.txt` en `feat/pie`, el segundo `merge` imprime `Merge made by the 'ort' strategy.` y `git log --graph` dibuja el rombo con dos ramas uniéndose en el merge commit.

> **Trampa común:** Ejecutar `git merge main` estando en `main` y preguntarse por qué dice `Already up to date` cuando los cambios estaban en la otra rama; siempre sitúate en la rama que **recibe** los cambios.

> **Si algo falla:**
> - **Ejecutaste `git merge` sin `--no-edit` y se abrió un editor:** Guarda y cierra el editor para aceptar el mensaje automático `Merge branch '...'`.
> - **Quieres ver qué commit es el ancestro común entre dos ramas:** Ejecuta `git merge-base main feat/pie`.

> **Dudas frecuentes:**
> - *Si dos ramas editaron archivos distintos (`header.txt` y `footer.txt`), ¿hay conflicto?* No. Git combina ambos archivos automáticamente durante el merge de tres vías porque sus ediciones no se superponen.

#### Ejercicio verificable 2
En un merge de tres vías entre dos ramas que divergieron, ¿cuántos commits padre tiene el merge commit resultante?

**Respuesta esperada:** 2|dos
</details>

### Tema 3: Resolver conflictos paso a paso con `zdiff3` sin romper código · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- entender exactamente cuándo ocurre un conflicto y por qué **no es un error de Git**, sino una pregunta de negocio;
- activar `merge.conflictStyle = zdiff3` para ver la **versión original común** además de las dos versiones en disputa;
- resolver un conflicto, comprobar el resultado y completar (o abortar con `--abort`) el merge limpiamente.

> **Antes de seguir:** Un conflicto nunca significa que perdiste trabajo. Significa que Git pausó el merge porque dos personas tocaron **las mismas líneas del mismo archivo** de formas incompatibles y necesita tu criterio humano para decidir qué conservar.

> **Problema real:** Con los marcadores clásicos (`<<<<<<<`, `=======`, `>>>>>>>`) ves que una rama cambió el timeout a `5000` y la otra a `10000`, pero no sabes cuál era el valor original antes del cambio ni si una rama simplemente formateó la línea mientras la otra cambió lógica real.

> **Modelo mental:** Imagina que dos editores corrigen el mismo párrafo de un libro por separado. Para decidir el texto final sin errores, no basta con ver las dos propuestas finales: necesitas ver también el **párrafo original** del que partieron ambos (`|||||||`). Eso es exactamente lo que agrega `zdiff3`.

#### Cómo funciona

```mermaid
flowchart LR
  B["Base común (|||||||)"] --> L["Tu rama (<<<<<<< HEAD)"]
  B --> R["Rama entrante (>>>>>>> feat)"]
  L --> Res["Edición limpia + git add + git commit"]
  R --> Res
```

1. **Pausa segura:** Cuando dos ramas editan la misma región de un archivo, Git detiene el merge y escribe ambos bloques delimitados por marcadores dentro del archivo afectado.
2. **Contexto `zdiff3`:** Al configurar `git config --global merge.conflictStyle zdiff3`, Git inserta una sección central `||||||| base` mostrando cómo era esa línea antes de que cualquiera la tocara.
3. **Cierre del ciclo:** Editas el archivo dejando únicamente el código final deseado (borrando todos los marcadores `<<<`, `|||`, `===`, `>>>`), ejecutas `git add <archivo>` para marcarlo resuelto y cierras con `git commit`.

#### Glosario del tema
- **Conflicto de merge:** Situación en la que dos ramas modifican la misma sección de un archivo o una borra un archivo que la otra editó, requiriendo decisión manual.
- **`zdiff3`:** Estilo moderno de marcadores de conflicto en Git que muestra el bloque original del ancestro común entre `|||||||` y `=======`, limpiando líneas idénticas comunes.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Historial de un equipo** · Carpeta `~/labs/git/m2` · Archivo/entorno `settings.json` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/git/m2` · Ejecución: `git config --global merge.conflictStyle zdiff3`.

Activa `zdiff3` globalmente, provoca un conflicto intencional sobre una misma línea y resuélvelo inspeccionando las tres versiones:

```bash
git config --global merge.conflictStyle zdiff3
printf "timeout=3000\n" > net.conf && git add net.conf && git commit -m "Define timeout base 3000"
git switch -c feat/timeout-alto
printf "timeout=10000\n" > net.conf && git add net.conf && git commit -m "Sube timeout a 10000"
git switch main
printf "timeout=5000\n" > net.conf && git add net.conf && git commit -m "Ajusta timeout a 5000"
git merge feat/timeout-alto || true
cat net.conf
```

Ahora resuelve el conflicto conservando `timeout=10000` (eliminando los marcadores) y completa el merge:

```bash
printf "timeout=10000\n" > net.conf
git add net.conf
git commit --no-edit
git status
```

> **Salida esperada:** `cat net.conf` durante el conflicto muestra `<<<<<<< HEAD` (`5000`), `|||||||` (`3000`, la base común), `=======` y `>>>>>>> feat/timeout-alto` (`10000`). Tras limpiar el archivo, añadirlo y confirmar, `git status` queda en `nothing to commit, working tree clean`.

> **Trampa común:** Dejar olvidada una línea `>>>>>>> feat/timeout-alto` al editar rápido y hacer `git commit`; tu archivo quedará sintácticamente roto aunque Git acepte el commit. Busca siempre con `git diff --check` antes de confirmar un conflicto resuelto.

> **Si algo falla:**
> - **Te sientes perdido en medio de varios conflictos y quieres volver atrás como antes del merge:** Ejecuta `git merge --abort` y el repositorio regresa al estado exacto previo al intento de fusión.
> - **Tu versión de Git es muy antigua (< 2.35) y no acepta `zdiff3`:** Usa `diff3` (`git config --global merge.conflictStyle diff3`), que ofrece el mismo bloque base sin recorte inteligente.

> **Dudas frecuentes:**
> - *¿Qué significa `--ours` y `--theirs` al resolver rápido?* Durante un `git merge`, `--ours` (`HEAD`) es la rama receptora donde estás parado y `--theirs` es la rama que estás trayendo adentro.

#### Ejercicio verificable 3
Si inicias un `git merge`, aparecen conflictos complejos y decides cancelar la fusión para dejar todo exactamente como estaba antes de empezar, ¿qué comando ejecutas?

**Respuesta esperada:** git merge --abort
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Valida tu control completo de ramas y conflictos:
1. Activa `merge.conflictStyle zdiff3` en tu configuración global y compruébalo con `git config merge.conflictStyle`.
2. Crea dos ramas desde un commit común que modifiquen la misma línea de un archivo `settings.json` con valores distintos.
3. Ejecuta `git merge`, verifica que ves el bloque base `|||||||`, resuelve el conflicto limpio sin marcadores residuales y completa el merge commit.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Historial multi-rama con conflictos resueltos limpiamente usando contexto base zdiff3* en `~/labs/git/m2`. En el [Módulo 3: Remotos y Pull Requests](/curso/git/3) tomarás exactamente esta base para construir **Remotos, SSH y flujo profesional de Pull Requests**.
