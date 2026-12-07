# Módulo 2: Ramas (branches): trabajar en paralelo sin romper main

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Ramas (branches): trabajar en paralelo sin romper main**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Qué es una rama por dentro (solo una etiqueta ligera hacia un commit)**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Ramas (branches): trabajar en paralelo sin romper main**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Git no guarda diferencias entre archivos como parches sueltos: guarda **instantáneas completas (snapshots)** enlazadas mediante hashes SHA-1/SHA-256 en un grafo acíclico dirigido (DAG). Una rama no es una carpeta copiada, sino un **puntero móvil** hacia un commit concreto, lo que explica por qué crear ramas o moverse entre ellas es instantáneo. En este módulo aplicas exactamente ese principio al trabajar con **Ramas (branches): trabajar en paralelo sin romper main**.

**Ficha conceptual (las 5 preguntas clave para Ramas (branches): trabajar en paralelo sin romper main):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Ramas (branches): trabajar en paralelo sin romper main** dentro de `git`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Ramas (branches): trabajar en paralelo sin romper main** en proyectos de git. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `git`. |
| **Por qué se aplica aquí** | Porque dominar **Ramas (branches): trabajar en paralelo sin romper main** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Ramas (branches): trabajar en paralelo sin romper main**. |


### Tema 1: Qué es una rama por dentro (solo una etiqueta ligera hacia un commit) · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear y cambiar de rama en un paso con `git switch -c feature/ofertas`: Sintaxis moderna más clara que el antiguo `checkout`
- crear `ofertas.txt` y hacer commit en la rama: Verifica que `main` no tiene ese archivo todavía
- volver a `main` con `git switch main`: Comprueba cómo tu carpeta vuelve exactamente al estado de `main`

**Problema real:** Trabajar directo sobre `main` mientras desarrollas una funcionalidad incompleta bloquea despliegues urgentes.

#### Cómo funciona

```mermaid
flowchart LR
  C1((C1)) --> C2((C2 · main))
  C2 --> C3((C3 · feature/ofertas))
```

1. **Crear y cambiar de rama en un paso con `git switch -c feature/ofertas`:** Sintaxis moderna más clara que el antiguo `checkout`.
2. **Crear `ofertas.txt` y hacer commit en la rama:** Verifica que `main` no tiene ese archivo todavía.
3. **Volver a `main` con `git switch main`:** Comprueba cómo tu carpeta vuelve exactamente al estado de `main`.

#### Conceptos clave
- **Rama (Branch):** Puntero móvil hacia un commit concreto que avanza automáticamente con cada commit nuevo.
- **`git switch -c <rama>`:** Comando moderno para crear una rama nueva y cambiarte a ella inmediatamente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `04_crear_rama.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
git switch -c feature/ofertas
echo "CAF-001 | 15% descuento" > ofertas.txt
git add ofertas.txt
git commit -m "feat: agregar archivo de ofertas"
git switch main
git branch -v
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
bash 04_crear_rama.sh
```

Ahora tienes `main` intacta y `feature/ofertas` un commit adelante con `ofertas.txt`.

**Salida esperada:**
```text
* main ... docs: agregar README...
  feature/ofertas ... feat: agregar archivo de ofertas
```

> **Trampa común:** Intentar cambiar de rama con cambios sin guardar que chocan con la rama destino.

**Si algo falla:**
- **Ya existe la rama `feature/ofertas`:** Cambia a ella sin `-c` (`git switch feature/ofertas`) o bórrala si ya se integró (`git branch -d`).

#### Ejercicio verificable 1
En el fondo, ¿qué es una rama en Git?

**Respuesta esperada:** Un puntero ligero y móvil que referencia el hash de un commit específico

</details>

### Tema 2: Cómo almacena Git blobs, trees y commits (modelo mental interno) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- inspeccionar el contenido interno del último commit con `git cat-file -p head`: Ves el `tree`, `parent`, `author` y mensaje reales
- comprobar que `head` apunta a `refs/heads/main`: Entiendes qué significa *detached HEAD*
- comprender por qué nada se pierde fácilmente en git: Los objetos siguen en `.git/objects` hasta la recolección de basura

**Problema real:** Alguien piensa que borrar una rama borra los commits inmediatamente y entra en pánico.

#### Cómo funciona

```mermaid
flowchart TD
  Com["Commit"] --> Tree["Tree (carpeta raíz)"]
  Tree --> B1["Blob: catalogo.txt"]
  Tree --> B2["Blob: README.md"]
```

1. **Inspeccionar el contenido interno del último commit con `git cat-file -p HEAD`:** Ves el `tree`, `parent`, `author` y mensaje reales.
2. **Comprobar que `HEAD` apunta a `refs/heads/main`:** Entiendes qué significa *detached HEAD*.
3. **Comprender por qué nada se pierde fácilmente en Git:** Los objetos siguen en `.git/objects` hasta la recolección de basura.

#### Conceptos clave
- **Detached HEAD:** Estado donde `HEAD` apunta directamente a un commit en vez de a una rama; si commiteas ahí, crea una rama antes de salir (`git switch -c rescate`).
- **`git cat-file -p`:** Comando de inspección interna que muestra el contenido real de cualquier objeto Git.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `05_inspeccionar_objetos.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
cat .git/HEAD
git cat-file -p HEAD
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
bash 05_inspeccionar_objetos.sh
```

Confirmas con tus propios ojos que `.git/HEAD` es simplemente una línea de texto: `ref: refs/heads/main`.

**Salida esperada:**
```text
ref: refs/heads/main
tree ...
parent ...
```

> **Trampa común:** Hacer commits en estado *detached HEAD* y luego volver a `main` sin crear una rama: esos commits quedan huérfanos.

**Si algo falla:**
- **Caíste en detached HEAD:** Si hiciste trabajo valioso ahí, corre `git switch -c mi-rescate` antes de volver a `main`.

#### Ejercicio verificable 2
¿Qué contiene literalmente el archivo `.git/HEAD` cuando estás trabajando normalmente en la rama `main`?

**Respuesta esperada:** ref: refs/heads/main

</details>

### Tema 3: Convenciones de nombres de ramas y limpieza tras integrar · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar prefijos claros (`feature/`, `fix/`, `hotfix/`, `docs/`): Fácil de filtrar y automatizar en CI
- distinguir `git branch -d` (seguro: solo si ya se fusionó) de `-d` (forzado): Protege tu trabajo no fusionado
- listar ramas fusionadas con `git branch --merged`: Limpieza segura en segundos

**Problema real:** Un repositorio tiene ramas llamadas `test`, `juan2`, `nueva-copia` y nadie sabe cuáles ya están en producción.

#### Cómo funciona

```mermaid
flowchart LR
  B["feature/cupones (corta vida)"] -->|"Integrada en main"| Del["git branch -d feature/cupones"]
```

1. **Usar prefijos claros (`feature/`, `fix/`, `hotfix/`, `docs/`):** Fácil de filtrar y automatizar en CI.
2. **Distinguir `git branch -d` (seguro: solo si ya se fusionó) de `-D` (forzado):** Protege tu trabajo no fusionado.
3. **Listar ramas fusionadas con `git branch --merged`:** Limpieza segura en segundos.

#### Conceptos clave
- **`git branch -d` vs `-D`:** `-d` rechaza borrar una rama con commits no integrados; `-D` fuerza el borrado.
- **Rama de vida corta:** Rama creada para un cambio concreto que se integra a `main` en 1–2 días para minimizar conflictos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `06_listar_ramas.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
git branch -vv
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
bash 06_listar_ramas.sh
```

Ves todas las ramas locales, su último commit y si tienen rama remota asociada.

**Salida esperada:**
```text
* main ...
  feature/ofertas ...
```

**Trampa común:** Mantener una rama abierta 3 semanas sin sincronizarla con `main`: acumula conflictos enormes.

**Si algo falla:**
- **Error `is not fully merged` al borrar:** Git te está protegiendo; integra la rama primero o usa `-D` solo si quieres descartarla.

#### Ejercicio verificable 3
¿Por qué `git branch -d` es más seguro que `git branch -D` al limpiar ramas antiguas?

**Respuesta esperada:** Porque -d impide borrar accidentalmente una rama que contiene commits que todavía no fueron integrados

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Qué es una rama por dentro (solo una etiqueta ligera hacia un commit)**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Ramas (branches): trabajar en paralelo sin romper main** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Al resolver un conflicto de merge quedan marcas `<<<<<<< HEAD` dentro del código y se hace commit sin compilar ni correr tests.

#### Procedimiento recomendado antes de programar (Ramas (branches): trabajar en paralelo sin romper main)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Ramas (branches): trabajar en paralelo sin romper main** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Ramas (branches): trabajar en paralelo sin romper main** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Ramas (branches): trabajar en paralelo sin romper main** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Ramas (branches): trabajar en paralelo sin romper main** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Ramas (branches): trabajar en paralelo sin romper main** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Ramas (branches): trabajar en paralelo sin romper main** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 1](/curso/git/1) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 3](/curso/git/3).
