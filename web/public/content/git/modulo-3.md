# Módulo 3: Fusionar cambios (merge) y resolver conflictos sin miedo

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Fusionar cambios (merge) y resolver conflictos sin miedo**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Fast-Forward vs Merge Commit (--no-ff)**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Fusionar cambios (merge) y resolver conflictos sin miedo**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Git no guarda diferencias entre archivos como parches sueltos: guarda **instantáneas completas (snapshots)** enlazadas mediante hashes SHA-1/SHA-256 en un grafo acíclico dirigido (DAG). Una rama no es una carpeta copiada, sino un **puntero móvil** hacia un commit concreto, lo que explica por qué crear ramas o moverse entre ellas es instantáneo. En este módulo aplicas exactamente ese principio al trabajar con **Fusionar cambios (merge) y resolver conflictos sin miedo**.

**Ficha conceptual (las 5 preguntas clave para Fusionar cambios (merge) y resolver conflictos sin miedo):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Fusionar cambios (merge) y resolver conflictos sin miedo** dentro de `git`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Fusionar cambios (merge) y resolver conflictos sin miedo** en proyectos de git. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `git`. |
| **Por qué se aplica aquí** | Porque dominar **Fusionar cambios (merge) y resolver conflictos sin miedo** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Fusionar cambios (merge) y resolver conflictos sin miedo**. |


### Tema 1: Fast-Forward vs Merge Commit (--no-ff) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- fusionar `feature/ofertas` dentro de `main`: Trae `ofertas.txt` a `main`
- eliminar la rama ya integrada con `git branch -d feature/ofertas`: Mantiene limpio el repo
- conocer `git merge --no-ff` cuando quieras preservar un commit explícito de agrupación: Útil en algunos flujos de auditoría

**Problema real:** Dos personas no entienden por qué a veces `git merge` crea un commit de fusión y otras veces no.

**Modelo mental:** Fast-Forward es avanzar el marcador sobre una carretera recta; un Merge Commit (3-way merge) une dos carriles distintos que avanzaron a la vez.

#### Cómo funciona

```mermaid
flowchart LR
  M["main"] -->|"git merge feature/ofertas"| FF["Fast-Forward: main apunta al commit de ofertas"]
```

1. **Fusionar `feature/ofertas` dentro de `main`:** Trae `ofertas.txt` a `main`.
2. **Eliminar la rama ya integrada con `git branch -d feature/ofertas`:** Mantiene limpio el repo.
3. **Conocer `git merge --no-ff` cuando quieras preservar un commit explícito de agrupación:** Útil en algunos flujos de auditoría.

#### Conceptos clave
- **Fast-Forward:** Fusión sin commit extra cuando la rama destino no tiene commits nuevos desde que nació la rama fuente.
- **3-way Merge:** Fusión que combina dos ramas divergentes usando su ancestro común y genera un nuevo merge commit.

[Laboratorio visual interactivo: Practica Merge vs Rebase en el grafo DAG](/visuals/temas/git/grafo-ramas-rebase.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `07_merge_ff.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
git switch main
git merge feature/ofertas
git branch -d feature/ofertas
ls -1 ofertas.txt
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
bash 07_merge_ff.sh
```

`ofertas.txt` ya forma parte de `main` y la rama temporal quedó eliminada limpiamente.

**Salida esperada:**
```text
Fast-forward
Deleted branch feature/ofertas
ofertas.txt
```

> **Trampa común:** Hacer `git merge` parado en la rama equivocada: siempre cámbiate primero a la rama que **recibe** los cambios (`main`).

**Si algo falla:**
- **Abortar un merge a medias:** Ejecuta `git merge --abort` para volver al estado limpio anterior.

#### Ejercicio verificable 1
¿En qué situación realiza Git un *Fast-Forward merge* sin crear un nuevo commit de fusión?

**Respuesta esperada:** Cuando la rama destino no recibió ningún commit nuevo desde que se creó la rama que estás fusionando

</details>

### Tema 2: Provocar y resolver un conflicto real paso a paso sin pánico · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear un conflicto controlado en `ofertas.txt` entre `main` y `fix/precio-oferta`: Practicarlo a propósito quita el miedo para siempre
- resolver dejando el valor correcto y sin marcas `<<<`: Verifica con `git diff --check` que no quedaron marcadores olvidados
- completar la fusión con `git add` y `git commit`: Conflicto resuelto como profesional

**Problema real:** Principiantes ven `<<<<<<< HEAD` y borran todo el repositorio para volver a clonar.

**Modelo mental:** Las marcas `<<<<<<< HEAD` (tu rama actual), `=======` (separador) y `>>>>>>> otra-rama` (la rama entrante) son solo corchetes de texto normal: los editas, borras las marcas, haces `git add` y `git commit`.

#### Cómo funciona

```mermaid
flowchart LR
  C["Conflicto en línea 1"] --> Edit["Elegir texto final + borrar <<< === >>>"] --> Add["git add + git commit"]
```

1. **Crear un conflicto controlado en `ofertas.txt` entre `main` y `fix/precio-oferta`:** Practicarlo a propósito quita el miedo para siempre.
2. **Resolver dejando el valor correcto y sin marcas `<<<`:** Verifica con `git diff --check` que no quedaron marcadores olvidados.
3. **Completar la fusión con `git add` y `git commit`:** Conflicto resuelto como profesional.

#### Conceptos clave
- **Marcadores de conflicto:** Líneas `<<<<<<<`, `=======` y `>>>>>>>` que Git inserta para señalar las dos versiones en disputa.
- **`git merge --abort`:** Cancela una fusión en curso y devuelve tu rama al estado exacto previo al conflicto.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `08_resolver_conflicto.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
git switch -c fix/precio-oferta
echo "CAF-001 | 20% descuento VIP" > ofertas.txt
git commit -am "fix: ajustar descuento VIP a 20%"
git switch main
echo "CAF-001 | 18% descuento fin de semana" > ofertas.txt
git commit -am "feat: promo fin de semana 18%"
git merge fix/precio-oferta || true
echo "CAF-001 | 20% VIP / 18% fin de semana" > ofertas.txt
git add ofertas.txt
git commit -m "merge: combinar promo fin de semana y descuento VIP"
git branch -d fix/precio-oferta
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
bash 08_resolver_conflicto.sh
```

Provocaste un conflicto real, combinaste ambas reglas de negocio, limpiaste marcadores y cerraste la fusión.

**Salida esperada:**
```text
[main ...] merge: combinar promo fin de semana y descuento VIP
```

> **Trampa común:** Hacer `git add` dejando una línea `>>>>>>>` olvidada dentro del archivo, rompiendo el compilador.

**Si algo falla:**
- **Revisar que no quedó ningún marcador:** Ejecuta `git diff --check` antes del `commit`.

#### Ejercicio verificable 2
Después de editar el archivo y borrar las marcas `<<<<<<<`, `=======` y `>>>>>>>`, ¿qué dos comandos finalizan la resolución del conflicto de un merge?

**Respuesta esperada:** git add <archivo> y git commit

</details>

### Tema 3: Recordar resoluciones repetidas con git rerere · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- activar `git config rerere.enabled true`: Funcionalidad nativa sin plugins
- revisar siempre el diff antes de commitear: Nunca confíes a ciegas sin mirar
- mantener ramas cortas como mejor prevención real de conflictos: La mejor resolución es evitar conflictos largos

**Problema real:** Un equipo resuelve manualmente el mismo conflicto 6 veces durante pruebas de integración.

**Modelo mental:** `rerere` (*Reuse Recorded Resolution*) es la memoria fotográfica de Git: aprende tu resolución y la reaplica automáticamente si vuelve a aparecer.

#### Cómo funciona

```mermaid
flowchart LR
  R1["1ra vez: resuelves conflicto"] --> DB["Git guarda solución (rerere)"] --> R2["2da vez: aplica automáticamente"]
```

1. **Activar `git config rerere.enabled true`:** Funcionalidad nativa sin plugins.
2. **Revisar siempre el diff antes de commitear:** Nunca confíes a ciegas sin mirar.
3. **Mantener ramas cortas como mejor prevención real de conflictos:** La mejor resolución es evitar conflictos largos.

#### Conceptos clave
- **`git rerere`:** Función integrada que registra y reutiliza resoluciones de conflictos recurrentes.
- **`conflictStyle = zdiff3`:** Configuración recomendada que además muestra el código original común (`|||||||`) para entender mejor qué cambió cada lado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `09_config_pro.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
git config rerere.enabled true
git config merge.conflictStyle zdiff3
git config --list --local | grep -E "rerere|conflictStyle"
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
bash 09_config_pro.sh
```

Activar `merge.conflictStyle zdiff3` es uno de los mejores trucos senior de Git: te muestra la versión base original en medio de cada conflicto.

**Salida esperada:**
```text
rerere.enabled=true
merge.conflictstyle=zdiff3
```

**Trampa común:** Confiar en una resolución automática sin ejecutar tus pruebas unitarias después.

**Si algo falla:**
- **Git antiguo no soporta `zdiff3`:** Usa `diff3` en versiones menores a Git 2.35.

#### Ejercicio verificable 3
¿Qué información adicional muestra `merge.conflictStyle = zdiff3` al aparecer un conflicto?

**Respuesta esperada:** Muestra el contenido original del ancestro común entre ambas ramas para entender qué cambió cada lado

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Fast-Forward vs Merge Commit (--no-ff)**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Fusionar cambios (merge) y resolver conflictos sin miedo** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un desarrollador hace `git push --force` sobre `main` compartida tras un `rebase` local y borra los commits de dos compañeros. ¿Cuándo usar `--force-with-lease` y solo en ramas personales?

#### Procedimiento recomendado antes de programar (Fusionar cambios (merge) y resolver conflictos sin miedo)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Fusionar cambios (merge) y resolver conflictos sin miedo** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Fusionar cambios (merge) y resolver conflictos sin miedo** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Fusionar cambios (merge) y resolver conflictos sin miedo** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Fusionar cambios (merge) y resolver conflictos sin miedo** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Fusionar cambios (merge) y resolver conflictos sin miedo** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Fusionar cambios (merge) y resolver conflictos sin miedo** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 2](/curso/git/2) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 4](/curso/git/4).
