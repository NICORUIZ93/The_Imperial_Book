# Módulo 1: Inspeccionar cambios e historial: status, diff, log y show

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Inspeccionar cambios e historial: status, diff, log y show**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Leer cambios línea por línea con git diff y git diff --staged**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Inspeccionar cambios e historial: status, diff, log y show**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Git no guarda diferencias entre archivos como parches sueltos: guarda **instantáneas completas (snapshots)** enlazadas mediante hashes SHA-1/SHA-256 en un grafo acíclico dirigido (DAG). Una rama no es una carpeta copiada, sino un **puntero móvil** hacia un commit concreto, lo que explica por qué crear ramas o moverse entre ellas es instantáneo. En este módulo aplicas exactamente ese principio al trabajar con **Inspeccionar cambios e historial: status, diff, log y show**.

**Ficha conceptual (las 5 preguntas clave para Inspeccionar cambios e historial: status, diff, log y show):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Inspeccionar cambios e historial: status, diff, log y show** dentro de `git`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Inspeccionar cambios e historial: status, diff, log y show** en proyectos de git. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `git`. |
| **Por qué se aplica aquí** | Porque dominar **Inspeccionar cambios e historial: status, diff, log y show** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Inspeccionar cambios e historial: status, diff, log y show**. |


### Tema 1: Leer cambios línea por línea con git diff y git diff --staged · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- agregar un tercer producto a `catalogo.txt`: Modificamos un archivo ya rastreado
- ver la diferencia antes y después de `git add`: Comprueba `git diff` vs `git diff --staged`
- confirmar el commit limpio: Tu historial suma un segundo cambio verificable

**Problema real:** Un desarrollador hace commit de un `console.log` de depuración olvidado porque nunca revisó su `git diff`.

#### Cómo funciona

```mermaid
flowchart LR
  WD["Escritorio"] -->|"git diff"| ST["Staging"] -->|"git diff --staged"| HEAD["Último commit (HEAD)"]
```

1. **Agregar un tercer producto a `catalogo.txt`:** Modificamos un archivo ya rastreado.
2. **Ver la diferencia antes y después de `git add`:** Comprueba `git diff` vs `git diff --staged`.
3. **Confirmar el commit limpio:** Tu historial suma un segundo cambio verificable.

#### Conceptos clave
- **`git diff`:** Muestra diferencias línea por línea entre tu directorio de trabajo y el área de staging.
- **`HEAD`:** Puntero que indica en qué commit o rama estás parado ahora mismo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `02_actualizar_catalogo.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
echo "TEC-003 | Teclado Mecanico | 89.90" >> catalogo.txt
git diff catalogo.txt
git add catalogo.txt
git diff --staged catalogo.txt
git commit -m "feat: agregar teclado mecanico al catalogo"
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
bash 02_actualizar_catalogo.sh
```

Observa el símbolo `+` delante de `TEC-003` tanto en `git diff` como en `git diff --staged`.

**Salida esperada:**
```text
+TEC-003 | Teclado Mecanico | 89.90
[main ...] feat: agregar teclado mecanico al catalogo
```

> **Trampa común:** Correr `git diff` después de `git add` y asustarte porque no muestra nada: ya está en staging, debes usar `git diff --staged`.

**Si algo falla:**
- **El paginador se queda esperando `:`:** Pulsa la tecla `q` para salir de la vista de `diff` o `log`.

#### Ejercicio verificable 1
¿Qué comando muestra las diferencias de los cambios que YA agregaste con `git add`?

**Respuesta esperada:** git diff --staged

</details>

### Tema 2: Explorar la historia con git log --oneline --graph y git show · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- listar el árbol compacto con `--oneline --graph`: Ves toda la evolución de `aurora-repo` de un vistazo
- inspeccionar el último commit con `git show head`: Muestra autor, mensaje y diff completo
- buscar commits por texto o archivo (`git log -s "teclado"`): Encuentra al instante cuándo se introdujo una línea

**Problema real:** Usar `git log` sin opciones llena la pantalla de texto largo difícil de escanear.

#### Cómo funciona

```mermaid
flowchart LR
  Log["git log --oneline --graph"] --> Hash["SHA corto (ej. a1b2c3d)"] --> Show["git show a1b2c3d"]
```

1. **Listar el árbol compacto con `--oneline --graph`:** Ves toda la evolución de `aurora-repo` de un vistazo.
2. **Inspeccionar el último commit con `git show HEAD`:** Muestra autor, mensaje y diff completo.
3. **Buscar commits por texto o archivo (`git log -S "Teclado"`):** Encuentra al instante cuándo se introdujo una línea.

#### Conceptos clave
- **`git show <commit>`:** Muestra los metadatos y cambios exactos de un commit concreto.
- **`git log -S "texto"`:** Búsqueda *pickaxe* que localiza qué commit añadió o eliminó una cadena exacta.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `03_explorar_log.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
git log --oneline --graph --decorate -n 5
git show --stat HEAD
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
bash 03_explorar_log.sh
```

Verás tus commits ordenados del más reciente al más antiguo y el resumen `--stat` del último cambio.

**Salida esperada:**
```text
* <sha> (HEAD -> main) feat: agregar teclado mecanico al catalogo
...
```

> **Trampa común:** Olvidar poner `-n 5` o `q` en repositorios gigantes con miles de commits.

**Si algo falla:**
- **Crear alias rápido:** `git config --global alias.lg "log --oneline --graph --decorate --all"` te permite escribir solo `git lg`.

#### Ejercicio verificable 2
¿Qué opción de `git log` busca qué commit añadió o eliminó una palabra específica en el código?

**Respuesta esperada:** -S (git log -S "texto")

</details>

### Tema 3: Enmendar el último commit y mensajes claros con Conventional Commits · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir prefijos claros (`feat:`, `fix:`, `docs:`, `chore:`): Cualquier persona entiende el impacto del cambio en 2 segundos
- practicar `git commit --amend --no-edit` sobre un archivo nuevo local: Ajusta el último commit sin crear basura
- nunca hacer `--amend` sobre commits ya publicados en `main` compartido: Reescribe el hash del commit

**Problema real:** Un historial lleno de commits `fix`, `ahora si`, `prueba 3` vuelve imposible generar changelogs o entender qué rompió algo.

#### Cómo funciona

```mermaid
flowchart LR
  Msg["feat: nueva funcion | fix: correccion | docs: guia"] --> Clean["Historial legible + changelog automático"]
```

1. **Escribir prefijos claros (`feat:`, `fix:`, `docs:`, `chore:`):** Cualquier persona entiende el impacto del cambio en 2 segundos.
2. **Practicar `git commit --amend --no-edit` sobre un archivo nuevo local:** Ajusta el último commit sin crear basura.
3. **Nunca hacer `--amend` sobre commits ya publicados en `main` compartido:** Reescribe el hash del commit.

#### Conceptos clave
- **Conventional Commits:** Convención de mensajes `tipo(alcance): resumen` para historiales claros y releases automáticos.
- **`git commit --amend`:** Reemplaza el último commit local por uno nuevo con cambios o mensaje corregidos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `README.md`:

```markdown
# Tienda Aurora Repo
Repositorio de practica de Git de cero a master.
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
git add README.md && git commit -m "docs: agregar README inicial del repositorio"
```

Un mensaje con prefijo `docs:` comunica de inmediato que solo cambió documentación sin afectar código.

**Salida esperada:**
```text
[main ...] docs: agregar README inicial del repositorio
```

**Trampa común:** Usar `git commit --amend` en commits que ya subiste a `main` compartido con tu equipo: genera historiales divergentes.

**Si algo falla:**
- **Se abrió el editor Vim al correr `git commit` sin `-m`:** Pulsa `Esc`, escribe `:wq` y `Enter` para guardar y salir (o `:q!` para cancelar).

#### Ejercicio verificable 3
¿Cuándo está prohibido usar `git commit --amend`?

**Respuesta esperada:** Cuando ese commit ya fue subido (push) a una rama compartida con otros miembros del equipo

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Leer cambios línea por línea con git diff y git diff --staged**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Inspeccionar cambios e historial: status, diff, log y show** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Se sube un archivo `.env` con credenciales en un commit y luego se borra en el commit siguiente pensando que desapareció. ¿Por qué sigue visible en el historial de Git?

#### Procedimiento recomendado antes de programar (Inspeccionar cambios e historial: status, diff, log y show)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Inspeccionar cambios e historial: status, diff, log y show** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Inspeccionar cambios e historial: status, diff, log y show** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Inspeccionar cambios e historial: status, diff, log y show** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Inspeccionar cambios e historial: status, diff, log y show** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Inspeccionar cambios e historial: status, diff, log y show** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Inspeccionar cambios e historial: status, diff, log y show** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 0](/curso/git/0) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 2](/curso/git/2).
