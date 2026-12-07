# Módulo 8: Herramientas de precisión: stash, cherry-pick y búsqueda binaria con bisect

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Herramientas de precisión: stash, cherry-pick y búsqueda binaria con bisect**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Guardar trabajo a medias limpiamente con git stash push -m**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Herramientas de precisión: stash, cherry-pick y búsqueda binaria con bisect**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Git no guarda diferencias entre archivos como parches sueltos: guarda **instantáneas completas (snapshots)** enlazadas mediante hashes SHA-1/SHA-256 en un grafo acíclico dirigido (DAG). Una rama no es una carpeta copiada, sino un **puntero móvil** hacia un commit concreto, lo que explica por qué crear ramas o moverse entre ellas es instantáneo. En este módulo aplicas exactamente ese principio al trabajar con **Herramientas de precisión: stash, cherry-pick y búsqueda binaria con bisect**.

**Ficha conceptual (las 5 preguntas clave para Herramientas de precisión: stash, cherry-pick y búsqueda binaria con bisect):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Herramientas de precisión: stash, cherry-pick y búsqueda binaria con bisect** dentro de `git`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Herramientas de precisión: stash, cherry-pick y búsqueda binaria con bisect** en proyectos de git. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `git`. |
| **Por qué se aplica aquí** | Porque dominar **Herramientas de precisión: stash, cherry-pick y búsqueda binaria con bisect** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Herramientas de precisión: stash, cherry-pick y búsqueda binaria con bisect**. |


### Tema 1: Guardar trabajo a medias limpiamente con git stash push -m · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- guardar con etiqueta descriptiva (`push -m`): Nunca apiles stashes anónimos
- incluir archivos nuevos con `-u` (`--include-untracked`): Sin `-u`, los archivos nuevos quedan sueltos afuera
- restaurar con `pop` (aplica y borra) o `apply` (aplica y conserva copia): Elige según quieras mantener respaldo

**Problema real:** Haces `git stash` sin mensaje 5 veces en la semana y luego no sabes qué había en `stash@{3}`.

**Modelo mental:** `git stash push -u -m "wip: calculo cupon"` mete tus ediciones (y archivos nuevos con `-u`) en un cajón etiquetado y deja tu escritorio limpio para atender la emergencia.

#### Cómo funciona

```mermaid
flowchart LR
  Work["Trabajo a medias"] -->|"git stash push -u -m '...'"| Drawer["Cajón etiquetado"] -->|"git stash pop"| Work
```

1. **Guardar con etiqueta descriptiva (`push -m`):** Nunca apiles stashes anónimos.
2. **Incluir archivos nuevos con `-u` (`--include-untracked`):** Sin `-u`, los archivos nuevos quedan sueltos afuera.
3. **Restaurar con `pop` (aplica y borra) o `apply` (aplica y conserva copia):** Elige según quieras mantener respaldo.

#### Conceptos clave
- **`git stash`:** Almacén temporal tipo pila para guardar cambios no commiteados sin ensuciar el historial.
- **`pop` vs `apply`:** `pop` recupera y elimina el stash; `apply` lo recupera manteniendo la copia en el stash.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `19_practica_stash.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
echo "BORRADOR TEMPORAL" >> envios.txt
git stash push -m "wip: borrador tarifa express"
git stash list
git stash pop
git restore envios.txt
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
bash 19_practica_stash.sh
```

Guardaste un cambio temporal etiquetado, lo listaste, lo recuperaste y dejaste el archivo limpio.

**Salida esperada:**
```text
stash@{0}: On main: wip: borrador tarifa express
```

> **Trampa común:** Usar `git stash` como almacén a largo plazo durante semanas: si necesitas guardar trabajo varios días, mejor crea una rama WIP real.

**Si algo falla:**
- **Conflicto al hacer `git stash pop`:** El stash NO se borra cuando hay conflicto; resuelve, haz `git add` y borra manualmente con `git stash drop`.

#### Ejercicio verificable 1
¿Qué diferencia hay entre `git stash pop` y `git stash apply`?

**Respuesta esperada:** pop aplica los cambios y elimina esa entrada de la pila de stash, mientras apply los aplica conservando la copia en el stash

</details>

### Tema 2: Traer un único arreglo puntual a otra rama con git cherry-pick · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear rama `release/1.0` y aplicar un fix concreto con `git cherry-pick`: Trae solo el arreglo necesario
- añadir `-x` en `cherry-pick -x <sha>`: Deja anotado en el mensaje de qué commit original proviene
- no abusar de `cherry-pick` para trabajo diario: Para integración habitual usa `merge` o `rebase`

**Problema real:** Alguien hace `git merge main` sobre `release/1.0` metiendo código incompleto a producción.

**Modelo mental:** `git cherry-pick <sha>` copia quirúrgicamente las diferencias de un solo commit y lo aplica como un commit nuevo en tu rama actual.

#### Cómo funciona

```mermaid
flowchart LR
  M["main: C1 -> C2 (fix crítico) -> C3"] -->|"git cherry-pick C2"| R["release/1.0: ... -> C2'"]
```

1. **Crear rama `release/1.0` y aplicar un fix concreto con `git cherry-pick`:** Trae solo el arreglo necesario.
2. **Añadir `-x` en `cherry-pick -x <sha>`:** Deja anotado en el mensaje de qué commit original proviene.
3. **No abusar de `cherry-pick` para trabajo diario:** Para integración habitual usa `merge` o `rebase`.

#### Conceptos clave
- **`git cherry-pick <sha>`:** Aplica sobre la rama actual únicamente los cambios introducidos por un commit específico de otra rama.
- **Bandera `-x`:** Agrega «(cherry picked from commit <sha>)» al mensaje para mantener trazabilidad en auditorías.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `20_practica_cherry_pick.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
git switch -c release/1.0
git switch main
echo "IVA=19" > impuestos.txt
git add impuestos.txt && git commit -m "fix: definir tasa IVA 19%"
FIX_SHA=$(git rev-parse HEAD)
git switch release/1.0
git cherry-pick -x "$FIX_SHA"
git log --oneline -n 2
git switch main && git branch -D release/1.0
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
bash 20_practica_cherry_pick.sh
```

El fix `impuestos.txt` viajó quirúrgicamente a `release/1.0` conservando la referencia `-x` al commit original.

**Salida esperada:**
```text
fix: definir tasa IVA 19% (cherry-picked en release/1.0)
```

> **Trampa común:** Hacer `cherry-pick` de un commit que depende de archivos creados 3 commits antes sin traer esa dependencia.

**Si algo falla:**
- **Conflicto en cherry-pick:** Resuelve el archivo, ejecuta `git add` y luego `git cherry-pick --continue` (o `--abort`).

#### Ejercicio verificable 2
¿Para qué sirve la bandera `-x` cuando ejecutas `git cherry-pick -x <sha>` hacia una rama de release?

**Respuesta esperada:** Agrega automáticamente al mensaje la referencia del commit original para mantener trazabilidad

</details>

### Tema 3: Cazar automáticamente el commit culpable de un bug con git bisect · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- iniciar con `git bisect start`, marcar `bad` y `good`: Git salta automáticamente al punto medio
- automatizar con `git bisect run <script_test>`: Si el script devuelve `0` es bueno; si devuelve `1` es malo
- salir siempre con `git bisect reset`: Devuelve `HEAD` a tu rama normal al terminar

**Problema real:** Un equipo pierde una tarde entera leyendo código reciente sin saber cuándo exactamente entró una regresión.

**Modelo mental:** `git bisect` parte el historial por la mitad una y otra vez preguntando «¿aquí pasa o falla?» — y con `git bisect run <comando>` ¡lo hace 100 % automático sin tocar el teclado!

#### Cómo funciona

```mermaid
flowchart LR
  Start["bisect start (bad=HEAD, good=viejo)"] -->|"Búsqueda binaria O(log n)"| Culprit["Commit exacto culpable"]
```

1. **Iniciar con `git bisect start`, marcar `bad` y `good`:** Git salta automáticamente al punto medio.
2. **Automatizar con `git bisect run <script_test>`:** Si el script devuelve `0` es bueno; si devuelve `1` es malo.
3. **Salir siempre con `git bisect reset`:** Devuelve `HEAD` a tu rama normal al terminar.

#### Conceptos clave
- **`git bisect`:** Herramienta de búsqueda binaria sobre el historial de commits para localizar exactamente qué commit introdujo un fallo.
- **`git bisect run`:** Ejecuta un test automatizado en cada paso de bisect para hallar el commit culpable sin intervención humana.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `21_guia_bisect.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
FIRST=$(git rev-list --max-parents=0 HEAD)
git bisect start HEAD "$FIRST"
git bisect run sh -c 'test ! -f impuestos.txt'
git bisect reset
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
bash 21_guia_bisect.sh
```

Git ejecutó búsqueda binaria automática y señaló en milisegundos el commit exacto donde se introdujo `impuestos.txt`, y luego restauró `HEAD` con `bisect reset`.

**Salida esperada:**
```text
<sha> is the first bad commit
fix: definir tasa IVA 19%
```

**Trampa común:** Olvidar correr `git bisect reset` al terminar: te quedas atrapado en *detached HEAD* en el commit culpable.

**Si algo falla:**
- **Un commit intermedio no compila:** Devuelve código de salida `125` en tu script de test para que `bisect` lo salte automáticamente (`git bisect skip`).

#### Ejercicio verificable 3
¿Cuántos pasos aproximados necesita `git bisect` para localizar un bug escondido en un historial de 1 000 commits?

**Respuesta esperada:** Alrededor de 10 pasos (búsqueda binaria O(log2 n))

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Guardar trabajo a medias limpiamente con git stash push -m**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Herramientas de precisión: stash, cherry-pick y búsqueda binaria con bisect** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Al resolver un conflicto de merge quedan marcas `<<<<<<< HEAD` dentro del código y se hace commit sin compilar ni correr tests.

#### Procedimiento recomendado antes de programar (Herramientas de precisión: stash, cherry-pick y búsqueda binaria con bisect)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Herramientas de precisión: stash, cherry-pick y búsqueda binaria con bisect** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Herramientas de precisión: stash, cherry-pick y búsqueda binaria con bisect** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Herramientas de precisión: stash, cherry-pick y búsqueda binaria con bisect** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Herramientas de precisión: stash, cherry-pick y búsqueda binaria con bisect** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Herramientas de precisión: stash, cherry-pick y búsqueda binaria con bisect** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Herramientas de precisión: stash, cherry-pick y búsqueda binaria con bisect** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 7](/curso/git/7) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 9](/curso/git/9).
