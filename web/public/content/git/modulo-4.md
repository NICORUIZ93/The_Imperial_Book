# Módulo 4: Rebase limpio, rebase interactivo y la regla de oro de no reescribir historia pública

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Rebase limpio, rebase interactivo y la regla de oro de no reescribir historia pública**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Rebase vs Merge: cuándo preferir historia lineal**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Rebase limpio, rebase interactivo y la regla de oro de no reescribir historia pública**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Git no guarda diferencias entre archivos como parches sueltos: guarda **instantáneas completas (snapshots)** enlazadas mediante hashes SHA-1/SHA-256 en un grafo acíclico dirigido (DAG). Una rama no es una carpeta copiada, sino un **puntero móvil** hacia un commit concreto, lo que explica por qué crear ramas o moverse entre ellas es instantáneo. En este módulo aplicas exactamente ese principio al trabajar con **Rebase limpio, rebase interactivo y la regla de oro de no reescribir historia pública**.

**Ficha conceptual (las 5 preguntas clave para Rebase limpio, rebase interactivo y la regla de oro de no reescribir historia pública):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Rebase limpio, rebase interactivo y la regla de oro de no reescribir historia pública** dentro de `git`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Rebase limpio, rebase interactivo y la regla de oro de no reescribir historia pública** en proyectos de git. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `git`. |
| **Por qué se aplica aquí** | Porque dominar **Rebase limpio, rebase interactivo y la regla de oro de no reescribir historia pública** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Rebase limpio, rebase interactivo y la regla de oro de no reescribir historia pública**. |


### Tema 1: Rebase vs Merge: cuándo preferir historia lineal · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear `feature/envios` y avanzar `main` en paralelo: Escenario real de equipo
- ejecutar `git rebase main` estando en `feature/envios`: Reproduce el commit limpio encima de `main`
- integrar en `main` con fast-forward limpio: Historial 100 % lineal

**Problema real:** Un grafo con 40 cruces de «Merge branch main into feature» vuelve ilegible el historial.

**Modelo mental:** **Rebase** despega tus commits locales de la rama privada y los vuelve a pegar ordenadamente encima del último commit de `main`, como si acabaras de empezar hoy.

#### Cómo funciona

```mermaid
flowchart LR
  M1((M1)) --> M2((M2 · main)) --> F1((F1' · feature rebased))
```

1. **Crear `feature/envios` y avanzar `main` en paralelo:** Escenario real de equipo.
2. **Ejecutar `git rebase main` estando en `feature/envios`:** Reproduce el commit limpio encima de `main`.
3. **Integrar en `main` con Fast-Forward limpio:** Historial 100 % lineal.

#### Conceptos clave
- **`git rebase`:** Reaplica los commits de tu rama actual encima de otra base generando nuevos hashes lineales.
- **Regla de oro del rebase:** Nunca hagas rebase sobre commits que ya existen en una rama compartida por otras personas (como `main`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `10_rebase_lineal.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
git switch -c feature/envios
echo "Envio estandar: 5.00" > envios.txt
git add envios.txt && git commit -m "feat: agregar tarifa envio estandar"
git switch main
echo "TAZ-002 | 10% combo" >> ofertas.txt
git commit -am "feat: agregar combo taza en ofertas"
git switch feature/envios
git rebase main
git switch main && git merge feature/envios && git branch -d feature/envios
git log --oneline -n 4
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
bash 10_rebase_lineal.sh
```

El commit de `envios.txt` quedó pegado limpiamente encima del último commit de `main` sin merge commit innecesario.

**Salida esperada:**
```text
Historial lineal con envios.txt encima del combo taza
```

> **Trampa común:** Hacer `git rebase` sobre `main` después de haber hecho `git push` y luego forzar con `git push --force`: destruyes el trabajo de tus compañeros.

**Si algo falla:**
- **Conflicto durante un rebase:** Edita el archivo, haz `git add <archivo>` y continúa con `git rebase --continue` (o cancela con `git rebase --abort`).

#### Ejercicio verificable 1
¿Por qué debes usar `git push --force-with-lease` en vez de `git push --force` tras rebasar tu propia rama de PR?

**Respuesta esperada:** Porque --force-with-lease verifica que nadie haya subido commits nuevos a esa rama remota antes de sobrescribirla

</details>

### Tema 2: Rebase interactivo (-i): reword, squash, fixup y autosquash · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- conocer las 4 órdenes clave: `pick`, `reword`, `squash`/`fixup`, `drop`: Domina la limpieza de PRs
- usar `git commit --fixup <sha>` + `git rebase -i --autosquash`: Flujo ultrarrápido de desarrolladores senior
- ejecutar siempre tus tests después de reordenar commits: Garantiza que cada commit compila sano

**Problema real:** Un revisor recibe un PR con 18 commits desordenados («wip 1», «wip 2», «ups») imposibles de revisar paso a paso.

**Modelo mental:** `git rebase -i HEAD~3` te abre la lista de tus últimos 3 commits para renombrar (`reword`), unir (`squash`/`fixup`), reordenar o eliminar (`drop`) antes de compartirlos.

#### Cómo funciona

```mermaid
flowchart LR
  Mess["wip + typo + fix"] -->|"rebase -i (fixup/squash)"| Clean["1 commit limpio: feat: calcular envio"]
```

1. **Conocer las 4 órdenes clave: `pick`, `reword`, `squash`/`fixup`, `drop`:** Domina la limpieza de PRs.
2. **Usar `git commit --fixup <sha>` + `git rebase -i --autosquash`:** Flujo ultrarrápido de desarrolladores senior.
3. **Ejecutar siempre tus tests después de reordenar commits:** Garantiza que cada commit compila sano.

#### Conceptos clave
- **`fixup` vs `squash`:** Ambos fusionan con el commit anterior; `fixup` descarta el mensaje temporal y `squash` te deja combinar mensajes.
- **`--autosquash`:** Reordena automáticamente commits creados con `--fixup` junto a su commit objetivo durante el rebase interactivo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `11_guia_rebase_i.md`:

```markdown
# Comandos de git rebase -i
- `pick`: conservar commit tal cual.
- `reword`: cambiar solo el mensaje.
- `squash`: unir con el commit anterior combinando mensajes.
- `fixup`: unir con el commit anterior descartando el mensaje temporal.
- `drop`: eliminar el commit.
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
git add 11_guia_rebase_i.md && git commit -m "docs: guia de comandos de rebase interactivo"
```

Tener esta referencia en tu repo te da control total antes de cada Pull Request.

**Salida esperada:**
```text
[main ...] docs: guia de comandos de rebase interactivo
```

> **Trampa común:** Rebasar interactivamente commits antiguos que ya están en `main`: hazlo solo sobre tus commits locales de la rama de trabajo.

**Si algo falla:**
- **Te equivocaste en medio de un rebase interactivo:** Ejecuta `git rebase --abort`, o incluso si ya terminó, recupéralo con `git reflog` (Módulo 5).

#### Ejercicio verificable 2
En `git rebase -i`, ¿qué diferencia hay entre `squash` y `fixup`?

**Respuesta esperada:** Ambos combinan el commit con el anterior, pero fixup descarta automáticamente el mensaje temporal del commit fusionado

</details>

### Tema 3: Actualizar ramas con git pull --rebase y evitar merges basura · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- activar `git config pull.rebase true`: Historial limpio automáticamente
- preferir `git fetch` + inspección antes de integrar cambios grandes: Control total sin sorpresas
- comprobar tu configuración local: Verificación inmediata

**Problema real:** El historial de `main` se llena de docenas de commits de merge innecesarios por cada `git pull`.

**Modelo mental:** Configurar `git config pull.rebase true` hace que `git pull` traiga los cambios remotos y coloque tus commits locales ordenadamente encima sin crear nudos.

#### Cómo funciona

```mermaid
flowchart LR
  Pull["git pull --rebase"] --> Fetch["1. git fetch"] --> Reb["2. git rebase origin/main"]
```

1. **Activar `git config pull.rebase true`:** Historial limpio automáticamente.
2. **Preferir `git fetch` + inspección antes de integrar cambios grandes:** Control total sin sorpresas.
3. **Comprobar tu configuración local:** Verificación inmediata.

#### Conceptos clave
- **`git pull --rebase`:** Descarga cambios remotos y reaplica tus commits locales encima en lugar de crear un merge commit.
- **`git fetch`:** Descarga novedades del remoto sin tocar todavía tu carpeta de trabajo ni tu rama local.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `12_pull_rebase.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
git config pull.rebase true
git config --get pull.rebase
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
bash 12_pull_rebase.sh
```

Tu repositorio ya queda configurado para evitar merges innecesarios al sincronizar.

**Salida esperada:**
```text
true
```

**Trampa común:** Correr `git pull` con cambios sin guardar en el mismo archivo: guarda primero o usa `--autostash`.

**Si algo falla:**
- **Truco adicional:** `git config rebase.autoStash true` guarda y restaura automáticamente tus cambios sin commitear durante un rebase.

#### Ejercicio verificable 3
¿Qué ventaja tiene activar `pull.rebase = true` al traer cambios del repositorio remoto?

**Respuesta esperada:** Evita crear merge commits automáticos innecesarios manteniendo tus commits locales en una línea limpia encima de los remotos

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Rebase vs Merge: cuándo preferir historia lineal**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Rebase limpio, rebase interactivo y la regla de oro de no reescribir historia pública** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Se sube un archivo `.env` con credenciales en un commit y luego se borra en el commit siguiente pensando que desapareció. ¿Por qué sigue visible en el historial de Git?

#### Procedimiento recomendado antes de programar (Rebase limpio, rebase interactivo y la regla de oro de no reescribir historia pública)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Rebase limpio, rebase interactivo y la regla de oro de no reescribir historia pública** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Rebase limpio, rebase interactivo y la regla de oro de no reescribir historia pública** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Rebase limpio, rebase interactivo y la regla de oro de no reescribir historia pública** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Rebase limpio, rebase interactivo y la regla de oro de no reescribir historia pública** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Rebase limpio, rebase interactivo y la regla de oro de no reescribir historia pública** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Rebase limpio, rebase interactivo y la regla de oro de no reescribir historia pública** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 3](/curso/git/3) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 5](/curso/git/5).
