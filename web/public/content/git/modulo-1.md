# Módulo 1: Ramas, conflictos reales y flujo de Pull Requests

> Aprende a mantener tus ramas sincronizadas, resolver conflictos con contexto completo (`zdiff3`) y construir Pull Requests pequeños que el equipo pueda revisar en minutos.

## Aprende construyendo

### Tema 1: Conflictos de fusión con contexto `zdiff3` · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- configurar `merge.conflictStyle = zdiff3` para ver la base común en cada conflicto;
- resolver ediciones simultáneas sin borrar trabajo ajeno por error;
- decidir entre aceptar un lado, combinar ambos o refactorizar la sección.

> **Problema real:** dos personas editan la misma función de cálculo de tarifas; al hacer `merge` aparecen los clásicos bloques `<<<<<<<` y `>>>>>>>`, y al no ver qué decía el código *antes* de que ambos lo tocaran, terminas borrando una regla de negocio recién añadida.

> **Modelo mental:** resolver un conflicto clásico sin ver la base común es como arbitrar dos contratos corregidos sin tener el contrato original delante. Con `zdiff3`, Git muestra el texto original entre `|||||||` y `=======` para que sepas exactamente qué cambió cada persona respecto al punto de partida.

#### Cómo funciona

```mermaid
flowchart LR
  Base["Ancestro común (Base)"] --> Ours["Tu rama (HEAD)"]
  Base --> Theirs["Rama entrante (main)"]
  Ours --> Merge["Conflicto zdiff3: muestra Base + HEAD + main"]
  Theirs --> Merge
```

Activar `merge.conflictStyle = zdiff3` transforma los conflictos de `git merge` o `rebase` al añadir un tercer bloque bajo `|||||||` con el contenido original del **ancestro común (merge base)** entre tu rama (`HEAD`) y la entrante (`main`). Ver exactamente de qué valor partían ambos lados —por ejemplo `tarifa=100` antes de cambiar a `85` y `120`— aclara la intención de cada edición. Así combinas o eliges cambios con certeza y evitas borrar por accidente una regla de negocio reciente.

#### Glosario del tema
- **Ancestro común (merge base):** último commit compartido antes de que las dos ramas divergieran.
- **`zdiff3`:** estilo de conflicto de Git que incluye el bloque original del ancestro común además de las dos versiones en disputa y comprime líneas idénticas de bordes.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Activa `zdiff3` globalmente y reproduce un conflicto controlado para leer las tres secciones:

```bash
mkdir -p lab-git-conflict && cd lab-git-conflict
git init -q -b main
git config user.name "Dev" && git config user.email "dev@ejemplo.dev"
git config merge.conflictStyle zdiff3

printf "tarifa=100\nmoneda=USD\n" > config.env
git add config.env && git commit -qm "base: tarifa inicial"

git checkout -qb feat/descuento
printf "tarifa=85\nmoneda=USD\n" > config.env
git commit -qam "feat: aplica descuento 15%"

git checkout -q main
printf "tarifa=120\nmoneda=USD\n" > config.env
git commit -qam "main: actualiza tarifa base"

git merge feat/descuento || true
cat config.env
```

Verás el marcador `||||||| merged common ancestors` mostrando `tarifa=100` entre ambos cambios.

> **Trampa común:** dejar conflictos sin probar después de borrar los marcadores `<<<<<<<` / `>>>>>>>`. Siempre ejecuta compilación o pruebas tras cada `git add` antes de cerrar el merge o continuar un `git rebase --continue`.

#### Ejercicio verificable 1
¿Qué marcador separa el contenido de tu rama (`HEAD`) del bloque del ancestro común cuando `zdiff3` está activo?

**Respuesta esperada:** |||||||
</details>

### Tema 2: Pull Requests pequeños y preparación atómica con `git add -p` · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- preparar fragmentos individuales (*hunks*) con `git add -p`;
- separar formateo o refactorizaciones de cambios funcionales en commits distintos;
- estructurar PRs claros y reversibles de manera independiente.

> **Problema real:** abres un PR con 42 archivos mezclando una corrección urgente, un renombrado de carpetas y cambios accidentales de formato; nadie quiere revisarlo y si falla en producción, revertirlo deshace también la mejora buena.

> **Modelo mental:** el staging area (`index`) es una caja de empaque selectivo: no tienes que meter toda la mesa de trabajo en la misma caja; `git add -p` te deja elegir línea por línea qué va en este envío y qué espera al siguiente.

#### Cómo funciona

```mermaid
flowchart LR
  WD["Working Tree (2 cambios mezclados)"] -->|"git add -p"| Stage["Staging (solo fix crítico)"]
  Stage --> C1["Commit 1: fix crítico"]
  WD -->|"resto en local"| C2["Commit 2: refactor limpio"]
```

1. Con dos modificaciones mezcladas en el **working tree** (incluso dentro del mismo archivo), `git add -p` divide el diff en bloques independientes (*hunks*) para aceptar (`y`) o dejar fuera (`n`) cada fragmento.
2. Al pasar al staging area únicamente las líneas del arreglo urgente —verificable con `git diff --cached`—, creas el **Commit 1** enfocado solo en el fix crítico.
3. El resto de ediciones permanece en tu directorio de trabajo para formar el **Commit 2** de refactorización, logrando PRs pequeños cuya reversión no tumba mejoras válidas.

#### Glosario del tema
- **Hunk:** bloque contiguo de líneas modificadas dentro de un diff que Git permite incluir (`y`) o omitir (`n`) por separado.
- **Commit atómico:** commit autocontenido que resuelve una sola intención y deja el proyecto compilando y pasando pruebas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Crea dos cambios en el mismo archivo y confirma únicamente el primero usando parche interactivo o split de commits:

```bash
printf "linea1=estable\nlinea2=bug\nlinea3=original\n" > app.cfg
git add app.cfg && git commit -qm "base config"
printf "linea1=estable\nlinea2=corregida\nlinea3=refactorizada\n" > app.cfg
git diff
# Selecciona por hunks en modo interactivo con:
# git add -p app.cfg
git restore --staged . && git status -s
```

> **Trampa común:** ejecutar `git add .` automáticamente antes de cada commit sin revisar `git diff`. Con una sola pasada de `git status` y `git diff --cached` detectas `console.log`, archivos `.env` o cambios accidentales antes de publicarlos.

#### Ejercicio verificable 2
¿Qué comando muestra únicamente los cambios que ya están en el staging area listos para entrar en el próximo commit?

**Respuesta esperada:** git diff --cached|git diff --staged
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Configura `merge.conflictStyle = zdiff3` en tu máquina y resuelve un conflicto entre dos ramas verificando con `git log --oneline --graph` y `git diff --check` que no quedan marcadores residuales.
