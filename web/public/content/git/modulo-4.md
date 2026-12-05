# Módulo 4: Reescribir historia limpia: `rebase`, `cherry-pick` y `stash`

> **Tu punto de partida real:** Ya colaboras con remotos y Pull Requests. Ahora dominas las herramientas que mantienen un historial legible y te permiten cambiar de tarea sin perder código a medias: `git rebase` lineal, `git rebase -i` para limpiar borradores locales, `git stash` y `git cherry-pick`.

> **De dónde venimos:** En el [Módulo 3: Remotos y Pull Requests](/curso/git/3) cerraste *Flujo completo remoto simulado con sincronización limpia y commits atómicos por bloques*. Ahora abres `~/labs/git/m4` dentro del proyecto **Historial de un equipo** para dar el siguiente paso lógico: **Reescribir historia limpia: rebase, cherry-pick y stash**.

## Aprende construyendo

### Tema 1: Rebase lineal frente a merge y la regla de oro en ramas compartidas · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar qué hace exactamente `git rebase main` debajo de la superficie (re-crear commits con nuevos hashes);
- distinguir cuándo elegir **rebase** (mantener tu rama privada al día) frente a **merge** (integrar trabajo compartido);
- aplicar la **regla de oro del rebase** para jamás destruir el historial de tus compañeros.

> **Antes de seguir:** Hacer `rebase` no "mueve" tus commits viejos por arte de magia: crea **commits completamente nuevos** (con nuevo padre y nuevo hash) reproduciendo tus cambios uno por uno encima de la base actualizada.

> **Problema real:** Llevas tres días trabajando en `feat/carrito` mientras `main` recibió cinco arreglos importantes. Si haces varios `git merge main` dentro de tu rama cada tarde, tu historial termina lleno de nodos de mezcla cruzados que hacen ilegible qué aportó realmente tu rama.

> **Modelo mental:** Hacer **merge** de `main` a tu rama es coser un puente entre dos caminos paralelos conservando ambos trazos históricos. Hacer **rebase** es desenganchar tus vagones de un riel viejo, moverlos a la punta del riel nuevo de `main` y volver a engancharlos como si hubieras empezado hoy sobre código fresco.

#### Cómo funciona

```mermaid
flowchart LR
  subgraph Antes["Antes del rebase"]
    M1["C1"] --> M2["C2 (main)"]
    M1 --> F1["F1 (feat)"] --> F2["F2 (feat)"]
  end
  subgraph Despues["Tras git rebase main en feat"]
    N1["C1"] --> N2["C2 (main)"] --> NF1["F1'"] --> NF2["F2' (feat)"]
  end
```

1. **Búsqueda de base:** Git identifica los commits exclusivos de tu rama actual desde que se separó de `main`.
2. **Reaplicación uno a uno:** Temporalmente retrocede tu rama al extremo de `main` y vuelve a aplicar cada commit tuyo en orden (`F1'`, `F2'`), pausando solo si surge algún conflicto.
3. **La regla de oro:** Nunca hagas `rebase` sobre commits que ya subiste a una rama compartida con otras personas (`main` o una rama en revisión activa en equipo), porque cambiar los hashes obliga a todos los demás a reconciliar historias divergentes.

#### Glosario del tema
- **`git rebase`:** Operación que reescribe una serie de commits locales reproduciéndolos encima de otro commit base para lograr una historia lineal.
- **Regla de oro del rebase:** Principio fundamental que prohíbe reescribir commits ya publicados en ramas usadas por otros desarrolladores.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Historial de un equipo** · Carpeta `~/labs/git/m4` · Archivo/entorno terminal en `~/labs/git/m4` · Estado previo: arrancas limpio en `~/labs/git/m4` tras completar la preparación inicial del capítulo · Ejecución: `mkdir lab-git-m4 && cd lab-git-m4 && git init`.

Crea una rama de feature desde un commit antiguo, haz avanzar `main` y actualiza la feature con `git rebase main` para observar el historial lineal resultante:

```bash
mkdir lab-git-m4 && cd lab-git-m4 && git init
printf "base\n" > app.txt && git add app.txt && git commit -m "Commit base"
git switch -c feat/buscador
printf "buscador 1\n" > search.txt && git add search.txt && git commit -m "Agrega índice de búsqueda"
printf "buscador 2\n" >> search.txt && git add search.txt && git commit -m "Agrega filtro de búsqueda"
git switch main
printf "hotfix\n" > hotfix.txt && git add hotfix.txt && git commit -m "Corrige bug en producción"
git switch feat/buscador
git rebase main
git log --oneline --graph --all
```

> **Salida esperada:** `git log --oneline --graph --all` muestra una sola línea vertical recta: `Commit base` -> `Corrige bug en producción (main)` -> `Agrega índice de búsqueda` -> `Agrega filtro de búsqueda (HEAD -> feat/buscador)`.

> **Trampa común:** Si ya habías subido `feat/buscador` solo para respaldo personal antes de hacer rebase y luego ejecutas `git push --force`, puedes pisar commits si alguien colaboró ahí; usa siempre `git push --force-with-lease`, que aborta automáticamente si el remoto tiene commits que aún no conoces.

> **Si algo falla:**
> - **Aparece un conflicto en medio del rebase:** Resuelve el archivo marcado, ejecuta `git add <archivo>` y continúa con `git rebase --continue` (nunca uses `git commit` durante un rebase salvo que sea tu intención).
> - **Quieres cancelar todo el rebase a mitad de camino:** Ejecuta `git rebase --abort` y volverás al estado exacto anterior.

> **Dudas frecuentes:**
> - *Si mi rama tiene 5 commits y hago rebase, ¿resuelvo conflictos una sola vez o hasta 5 veces?* Hasta 5 veces, porque Git aplica cada commit secuencialmente sobre el anterior. Si es muy largo, a veces un `merge` único resulta más cómodo.

#### Ejercicio verificable 1
Si hiciste rebase sobre tu propia rama privada de Pull Request que ya habías respaldado en tu remoto, ¿qué variante segura de push debes usar en lugar de `--force` a secas para no sobrescribir trabajo remoto inesperado?

**Respuesta esperada:** git push --force-with-lease|--force-with-lease
</details>

### Tema 2: Rebase interactivo: `squash`, `fixup`, `reword` y reordenar commits · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- abrir el editor interactivo `git rebase -i HEAD~N` para limpiar borradores locales antes de abrir un PR;
- combinar varios commits pequeños usando `squash` (fusionar mensajes) y `fixup` (descartar mensaje redundante);
- corregir mensajes pasados (`reword`), reordenar commits o dividir uno grande (`edit`).

> **Antes de seguir:** Tus commits mientras programas pueden ser caóticos (`"wip"`, `"typo"`, `"ahora sí"`), y eso está perfecto en local; el rebase interactivo es la limpieza profesional que aplicas **antes** de pedir revisión al equipo.

> **Problema real:** Abres un Pull Request con 9 commits donde 6 dicen `"fix lint"`, `"olvide importar"`, `"otra prueba"` y `"ups"`. Quien revisa pierde tiempo mirando parches que se anulan entre sí en lugar de ver dos commits claros.

> **Modelo mental:** `git rebase -i` te entrega la lista de tus últimos commits como fichas en una mesa de edición. Al lado de cada ficha cambias la palabra **`pick`** (dejar igual) por **`reword`** (editar mensaje), **`squash`** (fundir con el anterior conservando ambos mensajes), **`fixup`** (fundir con el anterior tirando su mensaje), **`drop`** (eliminar) o simplemente mueves la línea hacia arriba o abajo para cambiar su orden.

#### Cómo funciona

```mermaid
flowchart LR
  Raw["4 commits: feat + wip + fix lint + typo"] -->|"git rebase -i HEAD~4"| Plan["Plan: pick / fixup / fixup / reword"]
  Plan --> Clean["1 commit limpio y autoexplicativo"]
```

1. **Selección del rango (`HEAD~N`):** Especificas cuántos commits recientes hacia atrás deseas editar (siempre commits aún no compartidos).
2. **Acciones por línea:** El primer commit suele quedar en `pick` y los siguientes arreglos rápidos pasan a `fixup` (o `squash` si deseas resumir sus notas).
3. **Ejecución secuencial:** Al guardar y cerrar la lista, Git reconstruye los nuevos commits limpios de arriba hacia abajo.

#### Glosario del tema
- **`squash` vs `fixup`:** Ambos fusionan un commit con su predecesor; `squash` abre el editor para combinar ambos mensajes, mientras `fixup` descarta automáticamente el mensaje del commit fusionado.
- **`reword`:** Acción del rebase interactivo que conserva intactos los cambios de código de un commit pero te permite reescribir su mensaje.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Historial de un equipo** · Carpeta `~/labs/git/m4` · Archivo/entorno terminal en `~/labs/git/m4` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/git/m4` · Ejecución: `git switch -c feat/limpieza`.

Crea tres commits sucios en una rama local y compáctalos en un único commit limpio de forma reproducible:

```bash
git switch -c feat/limpieza
printf "v1\n" > modulo.txt && git add modulo.txt && git commit -m "Agrega modulo base"
printf "v2\n" >> modulo.txt && git add modulo.txt && git commit -m "wip olvido linea"
printf "v3\n" >> modulo.txt && git add modulo.txt && git commit -m "fix typo"
git log --oneline -n 3
# En uso normal abrirías tu editor con: git rebase -i HEAD~3
# Aquí automatizamos la edición cambiando los 2 últimos 'pick' por 'fixup' (f):
GIT_SEQUENCE_EDITOR="sed -i.bak '2,3s/^pick/fixup/'" git rebase -i HEAD~3
rm -f .git/rebase-merge/git-rebase-todo.bak 2>/dev/null || true
git log --oneline -n 3
```

> **Salida esperada:** Antes del rebase ves 3 commits (`fix typo`, `wip olvido linea`, `Agrega modulo base`). Tras el rebase interactivo con `fixup`, los tres cambios (`v1`, `v2`, `v3`) quedan consolidados bajo el único commit limpio `Agrega modulo base`.

> **Trampa común:** Borrar una línea del editor de `rebase -i` pensando que solo quitas el commit de la vista: en `rebase -i`, borrar la línea (o marcar `drop`) **elimina ese commit y sus cambios de código** del resultado final.

> **Si algo falla:**
> - **El editor abrió Vim y no sabes guardar tras cambiar `pick` por `f`:** Pulsa `Esc`, escribe `:wq` y pulsa `Enter`. Para abortar sin aplicar cambios, pulsa `Esc`, escribe `:cq` y pulsa `Enter`.
> - **Cometiste un error al compactar commits:** Consulta `git reflog` para recuperar el hash previo al rebase y restaurarlo con `git reset --hard <hash>`.

> **Dudas frecuentes:**
> - *¿Existe un atajo para crear commits destinados a fusionarse luego automáticamente?* Sí: `git commit --fixup <hash>` y luego `git rebase -i --autosquash <base>` coloca cada `fixup!` en su sitio automáticamente.

#### Ejercicio verificable 2
Dentro de `git rebase -i`, ¿qué palabra clave (o abreviatura) fusiona un commit con el anterior descartando su mensaje redundante como `"fix typo"`?

**Respuesta esperada:** fixup|f
</details>

### Tema 3: Guardar trabajo temporal con `stash` y rescatar commits con `cherry-pick` · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- apartar cambios a medio hacer en una pila segura usando `git stash push -u -m "..."`;
- recuperar y limpiar stashes selectivamente con `apply`, `pop`, `list` y `drop`;
- copiar un commit específico de una rama hacia otra sin fusionar toda la rama mediante `git cherry-pick`.

> **Antes de seguir:** `git stash` es un almacén temporal cómodo para interrupciones breves de minutos u horas; si un trabajo va a esperar días, es mucho mejor hacer un commit temporal en una rama que acumular diez stashes anónimos.

> **Problema real:** Estás editando tres archivos cuando llega un error urgente en `main`; no quieres hacer commit de código incompleto, pero tampoco puedes cambiar de rama sin limpiar el Working Directory. Otras veces un compañero arregló un bug en su rama experimental y necesitas **solo ese commit** ya mismo en `main`.

> **Modelo mental:** **`git stash`** es una repisa lateral donde guardas temporalmente las hojas sueltas de tu escritorio (modificaciones y, con `-u`, archivos nuevos sin rastrear) para dejar la mesa limpia, atender la urgencia y volver después con `pop`. **`git cherry-pick`** es tomar una sola cereza madura (un commit concreto) de otro árbol y copiarla en tu rama actual.

#### Cómo funciona

```mermaid
flowchart LR
  Dirty["Trabajo sin terminar"] -->|"git stash push -u -m 'nota'"| Shelf["Pila Stash@{0}"]
  Shelf -->|"git stash pop"| Dirty
  Other["Rama feat (commit B)"] -->|"git cherry-pick B"| Target["Rama main (copia B')"]
```

1. **Guardar todo incluso nuevos (`-u`):** Por defecto `git stash` ignora archivos nuevos `untracked`; añadir `-u` (`--include-untracked`) y `-m "descripción"` evita perder archivos recién creados o olvidar qué contiene cada entrada.
2. **Aplicar con red (`apply` vs `pop`):** `git stash pop` restaura la cima de la pila y la borra si no hubo conflictos; `git stash apply` la restaura dejándola guardada en la pila por seguridad.
3. **Cirugía con `cherry-pick`:** `git cherry-pick <hash>` toma los cambios introducidos por ese commit específico y crea un nuevo commit equivalente en tu rama actual.

#### Glosario del tema
- **`git stash`:** Pila temporal local donde Git guarda cambios del Working Directory y del Staging Area para limpiar el árbol de trabajo sin crear un commit en la rama.
- **`git cherry-pick`:** Comando que copia y aplica los cambios de uno o varios commits específicos desde otra rama hacia tu rama activa actual.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Historial de un equipo** · Carpeta `~/labs/git/m4` · Archivo/entorno terminal en `~/labs/git/m4` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/git/m4` · Ejecución: `git switch feat/limpieza`.

Guarda un cambio inacabado junto a un archivo nuevo en el stash, aplica un commit puntual de otra rama con `cherry-pick` en `main` y recupera tu trabajo pendiente:

```bash
git switch feat/limpieza
printf "pendiente\n" >> modulo.txt
printf "nuevo borrador\n" > borrador.txt
git stash push -u -m "Avance parcial de modulo y borrador"
git stash list
git switch main
git switch -c feat/parche
printf "fix critico\n" > fix.txt && git add fix.txt && git commit -m "Corrige validación crítica"
FIX_HASH=$(git rev-parse HEAD)
git switch main
git cherry-pick "$FIX_HASH"
git switch feat/limpieza
git stash pop
```

> **Salida esperada:** `git stash list` muestra `stash@{0}: On feat/limpieza: Avance parcial de modulo y borrador`. `main` recibe únicamente el commit de `fix.txt` vía `cherry-pick`, y al volver a `feat/limpieza`, `git stash pop` restaura tanto la edición en `modulo.txt` como el archivo nuevo `borrador.txt`.

> **Trampa común:** Ejecutar `git stash` sin `-u` cuando creaste archivos nuevos importantes y luego cambiar de rama o limpiar el directorio pensando que quedaron guardados; los archivos `untracked` permanecen sueltos afuera a menos que pases `-u`.

> **Si algo falla:**
> - **`git stash pop` produce conflicto al restaurar:** El cambio se queda guardado en la pila por seguridad (no se borra); resuelve el conflicto, verifica todo y luego borra manualmente la entrada con `git stash drop stash@{0}`.
> - **Quieres inspeccionar qué hay dentro de un stash antes de aplicarlo:** Ejecuta `git stash show -p stash@{0}`.

> **Dudas frecuentes:**
> - *¿Puedo crear una rama nueva directamente desde un stash si el código ya divergió demasiado de la rama actual?* Sí: `git stash branch nueva-rama stash@{0}` crea la rama en el commit original del stash, lo aplica y lo elimina.

#### Ejercicio verificable 3
¿Qué bandera debes agregar a `git stash push` para incluir también los archivos nuevos que todavía están sin rastrear (`untracked`)?

**Respuesta esperada:** -u|--include-untracked
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Demuestra control total del historial privado y cambios de contexto:
1. En una rama de trabajo local, crea tres commits de prueba (`feat`, `wip`, `typo`) y únelos en uno solo usando `git rebase -i`.
2. Deja cambios sin confirmar más un archivo nuevo `temp.txt`, guárdalos con `git stash push -u -m "pausa"` y comprueba que `git status` queda limpio.
3. Copia un commit concreto desde otra rama hacia `main` mediante `git cherry-pick <hash>` y restaura tu stash pendiente con `git stash pop`.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Rama local reescrita en commits atómicos limpios con dominio práctico de stash y cherry-pick* en `~/labs/git/m4`. En el [Módulo 5: Reflog y bisect](/curso/git/5) tomarás exactamente esta base para construir **Recuperación de desastres y caza de bugs con bisect**.
