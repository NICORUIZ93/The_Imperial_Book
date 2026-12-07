# Módulo 7: Pull Requests, Code Review profesional y ramas protegidas

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Pull Requests, Code Review profesional y ramas protegidas**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Pull Requests pequeños, enfocados y fáciles de revisar**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Pull Requests, Code Review profesional y ramas protegidas**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Git no guarda diferencias entre archivos como parches sueltos: guarda **instantáneas completas (snapshots)** enlazadas mediante hashes SHA-1/SHA-256 en un grafo acíclico dirigido (DAG). Una rama no es una carpeta copiada, sino un **puntero móvil** hacia un commit concreto, lo que explica por qué crear ramas o moverse entre ellas es instantáneo. En este módulo aplicas exactamente ese principio al trabajar con **Pull Requests, Code Review profesional y ramas protegidas**.

**Ficha conceptual (las 5 preguntas clave para Pull Requests, Code Review profesional y ramas protegidas):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Pull Requests, Code Review profesional y ramas protegidas** dentro de `git`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Pull Requests, Code Review profesional y ramas protegidas** en proyectos de git. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `git`. |
| **Por qué se aplica aquí** | Porque dominar **Pull Requests, Code Review profesional y ramas protegidas** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Pull Requests, Code Review profesional y ramas protegidas**. |


### Tema 1: Pull Requests pequeños, enfocados y fáciles de revisar · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear `.github/pull_request_template.md`: GitHub la rellena automáticamente en cada PR nuevo
- separar refactors mecánicos de cambios de lógica: Multiplica la calidad de la revisión
- autorevisar tu propio diff antes de pedir revisión: Atrapa el 50 % de descuidos antes de molestar a nadie

**Problema real:** Un equipo abre PRs gigantes cada viernes que tardan 4 días en revisarse y arrastran 20 conflictos.

**Modelo mental:** Un buen Pull Request cuenta una historia clara en 3 bloques: **Qué cambia**, **Por qué** y **Cómo se verificó**.

#### Cómo funciona

```mermaid
flowchart LR
  Branch["Rama corta (<300 líneas)"] --> PR["PR con plantilla + CI verde"] --> Rev["Review rápido"] --> Main["Merge a main"]
```

1. **Crear `.github/pull_request_template.md`:** GitHub la rellena automáticamente en cada PR nuevo.
2. **Separar refactors mecánicos de cambios de lógica:** Multiplica la calidad de la revisión.
3. **Autorevisar tu propio diff antes de pedir revisión:** Atrapa el 50 % de descuidos antes de molestar a nadie.

#### Conceptos clave
- **Pull Request (PR / MR):** Solicitud formal para revisar, probar en CI e integrar los cambios de una rama en `main`.
- **PR atómico:** PR acotado a un solo objetivo claro y fácil de revertir si algo falla.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p .github
```

**Paso 2 — Escribe `.github/pull_request_template.md`** dentro de `~/labs/git/aurora-repo`:

```markdown
## Qué cambia
-

## Por qué
-

## Cómo se probó
- [ ] Pruebas automatizadas en verde
- [ ] Revisé mi propio diff sin archivos temporales
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
git add .github/pull_request_template.md && git commit -m "chore: agregar plantilla de Pull Request"
```

A partir de ahora cada PR del proyecto tendrá contexto y evidencia de pruebas desde el minuto uno.

**Salida esperada:**
```text
[main ...] chore: agregar plantilla de Pull Request
```

> **Trampa común:** Mezclar un formateo masivo de 40 archivos junto con un arreglo de 5 líneas en el mismo PR.

**Si algo falla:**
- **Tu PR creció demasiado:** Divide la base en un primer PR pequeño (ej. modelos/migración) y construye el resto encima.

#### Ejercicio verificable 1
¿Por qué los Pull Requests pequeños (<300 líneas) producen menos bugs en producción que los PRs gigantes?

**Respuesta esperada:** Porque permiten una revisión humana profunda, generan menos conflictos y son mucho más fáciles de probar y revertir

</details>

### Tema 2: Protección de ramas y asignación automática con CODEOWNERS · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- definir `.github/codeowners` por rutas críticas: Ejemplo: pagos, seguridad e infraestructura
- exigir checks de ci obligatorios en `main`: Cero código rojo en la rama principal
- habilitar borrado automático de ramas tras merge: Mantiene GitHub limpio sin esfuerzo

**Problema real:** Un push directo a `main` rompe el despliegue automático para todo el equipo.

**Modelo mental:** Las **Branch Protection Rules** bloquean el push directo a `main`, exigen CI verde y al menos 1 aprobación; y `.github/CODEOWNERS` asigna automáticamente al dueño experto de cada carpeta.

#### Cómo funciona

```mermaid
flowchart LR
  PR["PR toca sql/ o seguridad/"] --> CO["CODEOWNERS asigna revisor"] --> CI["CI Verde + 1 aprobación"] --> Main["main protegida"]
```

1. **Definir `.github/CODEOWNERS` por rutas críticas:** Ejemplo: pagos, seguridad e infraestructura.
2. **Exigir checks de CI obligatorios en `main`:** Cero código rojo en la rama principal.
3. **Habilitar borrado automático de ramas tras merge:** Mantiene GitHub limpio sin esfuerzo.

#### Conceptos clave
- **`CODEOWNERS`:** Archivo que asigna automáticamente revisores obligatorios según los archivos modificados en un PR.
- **Branch Protection:** Política del servidor Git que exige PR, revisiones y CI en verde antes de permitir cambios en `main`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `.github/CODEOWNERS`:

```text
* @equipo-aurora
.github/ @equipo-devops
catalogo.txt @equipo-producto
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
git add .github/CODEOWNERS && git commit -m "chore: definir CODEOWNERS por area"
```

Cualquier cambio en `.github/` o `catalogo.txt` pedirá revisión automática al equipo responsable.

**Salida esperada:**
```text
[main ...] chore: definir CODEOWNERS por area
```

> **Trampa común:** Poner a una sola persona como único `CODEOWNER` de todo el repo: crea un cuello de botella cuando sale de vacaciones (usa `@org/equipo`).

**Si algo falla:**
- **Nota de formato:** Las reglas más abajo en `CODEOWNERS` tienen prioridad sobre las de arriba.

#### Ejercicio verificable 2
¿Por qué en `CODEOWNERS` conviene asignar un `@org/equipo` en lugar de un único usuario individual?

**Respuesta esperada:** Para evitar cuellos de botella o bloqueos cuando esa única persona está ausente o de vacaciones

</details>

### Tema 3: Etiqueta de Code Review: revisar código con respeto y criterio técnico · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- prefijar comentarios con intención (`[bloqueante]`, `[sugerencia]`, `[pregunta]`): Elimina malentendidos de tono en texto escrito
- delegar estilo al linter automático: Reserva energía humana para bugs, seguridad y diseño
- reconocer también buenas soluciones en el pr: Fomenta una cultura técnica saludable

**Problema real:** Un revisor bloquea un PR durante 2 días discutiendo si poner espacios o comillas simples (cosas que debe resolver un formateador automático).

**Modelo mental:** Automatiza estilo y formato en CI (`prettier`/`eslint`/`dart format`), comenta sobre el **código** (nunca sobre la persona) y distingue claramente entre bloqueantes (`[bloqueante]`) y sugerencias opcionales (`[nit]`).

#### Cómo funciona

```mermaid
flowchart LR
  Auto["Linter/Formatter (estilo)"] --- Human["Humano (arquitectura, bordes, seguridad, claridad)"]
```

1. **Prefijar comentarios con intención (`[bloqueante]`, `[sugerencia]`, `[pregunta]`):** Elimina malentendidos de tono en texto escrito.
2. **Delegar estilo al linter automático:** Reserva energía humana para bugs, seguridad y diseño.
3. **Reconocer también buenas soluciones en el PR:** Fomenta una cultura técnica saludable.

#### Conceptos clave
- **Conventional Comments:** Formato ligero (`suggestion:`, `issue:`, `nitpick:`, `praise:`) para hacer los code reviews claros y accionables.
- **Nitpick (`nit`):** Observación menor no bloqueante que el autor puede aplicar o ignorar sin retrasar el merge.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p docs
```

**Paso 2 — Escribe `docs/guia-code-review.md`** dentro de `~/labs/git/aurora-repo`:

```markdown
# Guía de Code Review — Tienda Aurora
- El formato lo revisa CI; los humanos revisamos corrección, seguridad, tests y claridad.
- Usa etiquetas: `[bloqueante]`, `[sugerencia]`, `[pregunta]`, `[nit]`.
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
git add docs/guia-code-review.md && git commit -m "docs: agregar guia de Code Review del equipo"
```

Estableces un estándar claro que cualquier equipo profesional valora enormemente.

**Salida esperada:**
```text
[main ...] docs: agregar guia de Code Review del equipo
```

**Trampa común:** Escribir comentarios vagos como «esto está mal» sin explicar el riesgo ni proponer una alternativa.

**Si algo falla:**
- **Discusión larga en comentarios de PR:** Después de 3 respuestas ida y vuelta, haz una llamada de 5 minutos y documenta el acuerdo.

#### Ejercicio verificable 3
¿Qué tipo de observaciones deberían delegarse a herramientas automáticas en CI en lugar de discutirse manualmente en Code Review?

**Respuesta esperada:** Reglas mecánicas de estilo, indentación, formato y lints básicos

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Pull Requests pequeños, enfocados y fáciles de revisar**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Pull Requests, Code Review profesional y ramas protegidas** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Se sube un archivo `.env` con credenciales en un commit y luego se borra en el commit siguiente pensando que desapareció. ¿Por qué sigue visible en el historial de Git?

#### Procedimiento recomendado antes de programar (Pull Requests, Code Review profesional y ramas protegidas)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Pull Requests, Code Review profesional y ramas protegidas** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Pull Requests, Code Review profesional y ramas protegidas** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Pull Requests, Code Review profesional y ramas protegidas** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Pull Requests, Code Review profesional y ramas protegidas** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Pull Requests, Code Review profesional y ramas protegidas** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Pull Requests, Code Review profesional y ramas protegidas** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 6](/curso/git/6) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 8](/curso/git/8).
