# Módulo 5: Deshacer errores sin miedo: restore, reset, revert y la red de seguridad reflog

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Deshacer errores sin miedo: restore, reset, revert y la red de seguridad reflog**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Descartar cambios locales con git restore (sin tocar commits)**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Deshacer errores sin miedo: restore, reset, revert y la red de seguridad reflog**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Git no guarda diferencias entre archivos como parches sueltos: guarda **instantáneas completas (snapshots)** enlazadas mediante hashes SHA-1/SHA-256 en un grafo acíclico dirigido (DAG). Una rama no es una carpeta copiada, sino un **puntero móvil** hacia un commit concreto, lo que explica por qué crear ramas o moverse entre ellas es instantáneo. En este módulo aplicas exactamente ese principio al trabajar con **Deshacer errores sin miedo: restore, reset, revert y la red de seguridad reflog**.

**Ficha conceptual (las 5 preguntas clave para Deshacer errores sin miedo: restore, reset, revert y la red de seguridad reflog):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Deshacer errores sin miedo: restore, reset, revert y la red de seguridad reflog** dentro de `git`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Deshacer errores sin miedo: restore, reset, revert y la red de seguridad reflog** en proyectos de git. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `git`. |
| **Por qué se aplica aquí** | Porque dominar **Deshacer errores sin miedo: restore, reset, revert y la red de seguridad reflog** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Deshacer errores sin miedo: restore, reset, revert y la red de seguridad reflog**. |


### Tema 1: Descartar cambios locales con git restore (sin tocar commits) · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- probar una edición accidental en `catalogo.txt`: Simulación segura
- deshacerla al instante con `git restore catalogo.txt`: Solo toca ese archivo
- diferenciar `restore` (descarta ediciones) de `restore --staged` (solo quita del staging): Precisión quirúrgica

**Problema real:** Un principiante corre `git reset --hard` para deshacer un solo archivo y borra sin querer cambios valiosos en otros 4 archivos.

**Modelo mental:** `git restore catalogo.txt` descarta únicamente los cambios sin guardar de ese archivo; `git restore --staged catalogo.txt` solo lo saca de la caja (Staging) sin borrar tu código.

#### Cómo funciona

```mermaid
flowchart LR
  Edit["Cambio roto en catalogo.txt"] -->|"git restore catalogo.txt"| Clean["Vuelve al último commit"]
```

1. **Probar una edición accidental en `catalogo.txt`:** Simulación segura.
2. **Deshacerla al instante con `git restore catalogo.txt`:** Solo toca ese archivo.
3. **Diferenciar `restore` (descarta ediciones) de `restore --staged` (solo quita del staging):** Precisión quirúrgica.

#### Conceptos clave
- **`git restore <archivo>`:** Restaura un archivo en tu carpeta de trabajo al estado del índice o último commit.
- **`git restore --staged <archivo>`:** Saca un archivo del Staging Area conservando intactas tus ediciones en disco.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `13_practica_restore.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
echo "LINEA ROTA TEMPORAL" >> catalogo.txt
git restore catalogo.txt
git status -s catalogo.txt
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
bash 13_practica_restore.sh
```

La línea rota desaparece al instante y `git status -s catalogo.txt` vuelve vacío (limpio).

**Salida esperada:**
```text
(salida vacía: catalogo.txt restaurado intacto)
```

> **Trampa común:** Correr `git restore .` sobre todo el proyecto: los cambios no commiteados que descartes con `restore` NO están en `reflog` y no se pueden recuperar.

**Si algo falla:**
- **Quieres recuperar un archivo de un commit antiguo específico:** `git restore --source HEAD~2 catalogo.txt`.

#### Ejercicio verificable 1
¿Qué hace `git restore --staged archivo.txt` sin borrar las modificaciones que escribiste en el disco?

**Respuesta esperada:** Saca el archivo del área de preparación (Staging) manteniendo tus cambios intactos en la carpeta de trabajo

</details>

### Tema 2: git reset (--soft, --mixed, --hard) vs git revert en ramas compartidas · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear un commit con un error simulado y deshacerlo con `git revert --no-edit head`: Observa cómo ambos commits quedan trazables en el historial
- conocer los 3 modos de `reset` (`--soft`, `--mixed`, `--hard`): Elige siempre el menos destructivo
- verificar el historial con `git log --oneline -n 3`: Confirmas la reversión segura

**Problema real:** Alguien hace `git reset --hard HEAD~1` en `main` ya publicado y rompe el repo de todo el equipo.

**Modelo mental:** `reset --soft` mueve la rama atrás dejando tus cambios listos en Staging; `--mixed` (defecto) los deja en tu escritorio; `--hard` los borra. En cambio, `git revert` crea un **commit nuevo inverso** que anula el error sin reescribir la historia compartida.

#### Cómo funciona

```mermaid
flowchart LR
  Local["Commit solo local"] --> Res["git reset --soft HEAD~1"]
  Pub["Commit ya publicado en main"] --> Rev["git revert <sha> (crea commit inverso seguro)"]
```

1. **Crear un commit con un error simulado y deshacerlo con `git revert --no-edit HEAD`:** Observa cómo ambos commits quedan trazables en el historial.
2. **Conocer los 3 modos de `reset` (`--soft`, `--mixed`, `--hard`):** Elige siempre el menos destructivo.
3. **Verificar el historial con `git log --oneline -n 3`:** Confirmas la reversión segura.

#### Conceptos clave
- **`git revert <sha>`:** Crea un nuevo commit que aplica exactamente los cambios inversos de `<sha>`, seguro para ramas públicas.
- **`git reset --soft HEAD~1`:** Retrocede un commit local manteniendo todos los cambios intactos en el Staging Area.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `14_practica_revert.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
echo "ERROR_TEMPORAL=1" >> envios.txt
git commit -am "fix: cambio erroneo a revertir"
git revert --no-edit HEAD
git log --oneline -n 3
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
bash 14_practica_revert.sh
```

La línea errónea desapareció de `envios.txt` sin reescribir la historia, seguro al 100 % para `main` en equipo.

**Salida esperada:**
```text
* ... Revert "fix: cambio erroneo a revertir"
* ... fix: cambio erroneo a revertir
```

> **Trampa común:** Usar `git reset --hard` sobre commits con trabajo único o sobre ramas ya publicadas.

**Si algo falla:**
- **Revertir un merge commit:** Requiere indicar la rama principal padre con `git revert -m 1 <merge-sha>`.

#### Ejercicio verificable 2
¿Por qué debes usar `git revert` en vez de `git reset` para deshacer un commit que ya fue subido a `main`?

**Respuesta esperada:** Porque revert añade un nuevo commit inverso sin reescribir el historial público compartido por el equipo

</details>

### Tema 3: Tu salvavidas definitivo: rescatar cualquier commit con git reflog · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- consultar los últimos movimientos de `head` con `git reflog -n 8`: Ves cada switch, commit, merge, rebase y revert que hiciste
- saber crear una rama sobre cualquier entrada `head@{n}`: `git switch -c rescate HEAD@{2}`
- recordar el único límite de `reflog`: Solo protege trabajo que llegó a ser **commiteado** (no ediciones sin commit descartadas con `restore`)

**Problema real:** Un desarrollador cree que perdió 4 horas de trabajo tras un `reset --hard` equivocado.

**Modelo mental:** `git reflog` es la **caja negra de avión** de tu repositorio local: registra cada movimiento de `HEAD` durante al menos 30 días, permitiéndote saltar de vuelta o crear una rama de rescate en 5 segundos.

#### Cómo funciona

```mermaid
flowchart LR
  Oops["reset --hard equivocado"] --> Ref["git reflog (encuentra SHA perdido)"] --> Save["git switch -c rescate <sha>"]
```

1. **Consultar los últimos movimientos de `HEAD` con `git reflog -n 8`:** Ves cada switch, commit, merge, rebase y revert que hiciste.
2. **Saber crear una rama sobre cualquier entrada `HEAD@{n}`:** `git switch -c rescate HEAD@{2}`.
3. **Recordar el único límite de `reflog`:** Solo protege trabajo que llegó a ser **commiteado** (no ediciones sin commit descartadas con `restore`).

#### Conceptos clave
- **`git reflog`:** Registro local de todos los lugares donde ha apuntado `HEAD` en tu máquina.
- **Garbage Collection (`git gc`):** Limpieza automática de objetos huérfanos tras ~30–90 días; antes de eso todo es recuperable.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `15_ver_reflog.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
git reflog -n 6
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
bash 15_ver_reflog.sh
```

Comprueba con tus propios ojos cómo Git recuerda absolutamente cada paso que diste en `aurora-repo`.

**Salida esperada:**
```text
<sha> HEAD@{0}: revert: ...
<sha> HEAD@{1}: commit: ...
```

**Trampa común:** Ejecutar `git gc --prune=now` cuando estás intentando recuperar algo: eso sí purga los objetos huérfanos.

**Si algo falla:**
- **Nota:** `reflog` es estrictamente local a tu computadora (no se sube a GitHub).

#### Ejercicio verificable 3
¿Qué condición debe haberse cumplido para que un trabajo perdido pueda rescatarse con `git reflog`?

**Respuesta esperada:** Que esos cambios hayan sido guardados previamente en al menos un commit (o stash) local

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Descartar cambios locales con git restore (sin tocar commits)**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Deshacer errores sin miedo: restore, reset, revert y la red de seguridad reflog** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Al resolver un conflicto de merge quedan marcas `<<<<<<< HEAD` dentro del código y se hace commit sin compilar ni correr tests.

#### Procedimiento recomendado antes de programar (Deshacer errores sin miedo: restore, reset, revert y la red de seguridad reflog)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Deshacer errores sin miedo: restore, reset, revert y la red de seguridad reflog** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Deshacer errores sin miedo: restore, reset, revert y la red de seguridad reflog** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Deshacer errores sin miedo: restore, reset, revert y la red de seguridad reflog** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Deshacer errores sin miedo: restore, reset, revert y la red de seguridad reflog** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Deshacer errores sin miedo: restore, reset, revert y la red de seguridad reflog** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Deshacer errores sin miedo: restore, reset, revert y la red de seguridad reflog** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 4](/curso/git/4) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 6](/curso/git/6).
