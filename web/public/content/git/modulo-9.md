# Módulo 9: Etiquetas (tags), Versionado Semántico (SemVer) y Releases reproducibles

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Etiquetas (tags), Versionado Semántico (SemVer) y Releases reproducibles**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Tags anotados (-a) vs ligeros y subida explícita al remoto**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Etiquetas (tags), Versionado Semántico (SemVer) y Releases reproducibles**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Git no guarda diferencias entre archivos como parches sueltos: guarda **instantáneas completas (snapshots)** enlazadas mediante hashes SHA-1/SHA-256 en un grafo acíclico dirigido (DAG). Una rama no es una carpeta copiada, sino un **puntero móvil** hacia un commit concreto, lo que explica por qué crear ramas o moverse entre ellas es instantáneo. En este módulo aplicas exactamente ese principio al trabajar con **Etiquetas (tags), Versionado Semántico (SemVer) y Releases reproducibles**.

**Ficha conceptual (las 5 preguntas clave para Etiquetas (tags), Versionado Semántico (SemVer) y Releases reproducibles):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Etiquetas (tags), Versionado Semántico (SemVer) y Releases reproducibles** dentro de `git`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Etiquetas (tags), Versionado Semántico (SemVer) y Releases reproducibles** en proyectos de git. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `git`. |
| **Por qué se aplica aquí** | Porque dominar **Etiquetas (tags), Versionado Semántico (SemVer) y Releases reproducibles** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Etiquetas (tags), Versionado Semántico (SemVer) y Releases reproducibles**. |


### Tema 1: Tags anotados (-a) vs ligeros y subida explícita al remoto · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear tag anotado `v1.0.0`: Recuerda que `git push` normal NO sube tags automáticamente
- subir el tag explícitamente con `git push origin v1.0.0`: Evita empujar tags experimentales con `--tags`
- inspeccionar el tag con `git show v1.0.0 --no-patch`: Muestra metadatos completos de lanzamiento

**Problema real:** Un equipo intenta reconstruir el código exacto que tenía producción hace 2 meses pero nunca etiquetó sus lanzamientos.

**Modelo mental:** Usa siempre **tags anotados** (`git tag -a v1.0.0 -m "..."`) para releases porque guardan autor, fecha, mensaje y admiten firma criptográfica.

#### Cómo funciona

```mermaid
flowchart LR
  Com["Commit estable"] --> Tag["git tag -a v1.0.0"] --> Push["git push origin v1.0.0"]
```

1. **Crear tag anotado `v1.0.0`:** Recuerda que `git push` normal NO sube tags automáticamente.
2. **Subir el tag explícitamente con `git push origin v1.0.0`:** Evita empujar tags experimentales con `--tags`.
3. **Inspeccionar el tag con `git show v1.0.0 --no-patch`:** Muestra metadatos completos de lanzamiento.

#### Conceptos clave
- **Tag anotado:** Objeto Git completo con autor, fecha, mensaje y soporte de firma, recomendado para releases.
- **`git describe --tags`:** Devuelve una etiqueta legible relativa al último tag (ej. `v1.0.0-3-g9a1b2c`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `22_crear_tag.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
git tag -d v1.0.0 >/dev/null 2>&1 || true
git tag -a v1.0.0 -m "Release v1.0.0 de Tienda Aurora"
git push origin v1.0.0 --force
git show v1.0.0 --no-patch
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
bash 22_crear_tag.sh
```

Etiquetaste oficialmente la versión `v1.0.0` y la sincronizaste con tu remoto `origin`.

**Salida esperada:**
```text
tag v1.0.0
Release v1.0.0 de Tienda Aurora
```

> **Trampa común:** Mover un tag ya publicado en producción (`v1.0.0`) a otro commit distinto: confunde a gestores de paquetes y cachés de CI (mejor publica `v1.0.1`).

**Si algo falla:**
- **El tag no aparece en GitHub tras `git push`:** Sube el tag explícitamente con `git push origin v1.0.0`.

#### Ejercicio verificable 1
¿Por qué debes preferir tags anotados (`git tag -a`) en lugar de tags ligeros para marcar versiones oficiales?

**Respuesta esperada:** Porque almacenan autor, fecha, mensaje de release y permiten firma criptográfica

</details>

### Tema 2: Versionado Semántico (MAJOR.MINOR.PATCH) sin ambigüedades · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- aplicar semver alineado con conventional commits: `fix:` -> PATCH, `feat:` -> MINOR, `BREAKING CHANGE:` / `feat!:` -> MAJOR
- usar pre-releases (`v2.0.0-rc.1`) antes de romper contratos: Permite a los clientes probar antes del salto
- generar lista de cambios entre tags (`git log v1.0.0..head --oneline`): Base de todo changelog automatizado

**Problema real:** Una librería rompe la firma de una función pública en una actualización `1.2.3 -> 1.2.4` y tumba a cientos de clientes.

**Modelo mental:** **MAJOR** (`2.0.0`): cambio incompatible que rompe contratos previos. **MINOR** (`1.5.0`): nueva funcionalidad compatible hacia atrás. **PATCH** (`1.4.2`): solo corrección de errores compatible.

#### Cómo funciona

```mermaid
flowchart LR
  M["MAJOR (rompe compatibilidad)"] --- m["MINOR (feature compatible)"] --- P["PATCH (solo fix)"]
```

1. **Aplicar SemVer alineado con Conventional Commits:** `fix:` -> PATCH, `feat:` -> MINOR, `BREAKING CHANGE:` / `feat!:` -> MAJOR.
2. **Usar pre-releases (`v2.0.0-rc.1`) antes de romper contratos:** Permite a los clientes probar antes del salto.
3. **Generar lista de cambios entre tags (`git log v1.0.0..HEAD --oneline`):** Base de todo changelog automatizado.

#### Conceptos clave
- **SemVer:** Estándar `MAJOR.MINOR.PATCH` que comunica compatibilidad de contratos en cada versión.
- **`BREAKING CHANGE`:** Marca en Conventional Commits que dispara automáticamente incremento de versión MAJOR.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `CHANGELOG.md`:

```markdown
# Changelog
## v1.0.0
- feat: catalogo inicial, ofertas, tarifas de envio y tasa IVA 19%
- docs: guias de Code Review, SSH y rebase interactivo
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
git add CHANGELOG.md && git commit -m "docs: iniciar CHANGELOG de versiones"
```

Unir SemVer + Conventional Commits permite herramientas como `release-please` o `semantic-release` que automatizan tags y changelogs.

**Salida esperada:**
```text
[main ...] docs: iniciar CHANGELOG de versiones
```

> **Trampa común:** Quedarse eternamente en `0.x.y` para producción crítica cuando clientes reales ya dependen de tu API.

**Si algo falla:**
- **Nota:** En `0.y.z`, SemVer advierte que cualquier versión menor puede cambiar la API pública; al llegar a estabilidad real publica `1.0.0`.

#### Ejercicio verificable 2
Según SemVer y Conventional Commits, ¿qué dígito de `1.4.2` incrementa un commit `feat:` compatible hacia atrás y cuál incrementa un `fix:`?

**Respuesta esperada:** feat: incrementa MINOR (1.5.0) y fix: incrementa PATCH (1.4.3)

</details>

### Tema 3: Empaquetar archivos de un release limpio con git archive · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- generar paquete reproducible desde `v1.0.0`: Excluye automáticamente todo lo ignorado y `.git`
- verificar su contenido con `tar -tzf`: Cero fugas de archivos locales
- añadir `*.tar.gz` a `.gitignore` si guardas entregas locales: Evita subir artefactos compilados a Git

**Problema real:** Alguien comprime la carpeta del proyecto entera con `zip -r` incluyendo `.git` (500 MB) y `.env` local.

**Modelo mental:** `git archive` empaqueta estrictamente los archivos rastreados de un tag exacto en `.tar.gz` o `.zip`.

#### Cómo funciona

```mermaid
flowchart LR
  Tag["v1.0.0"] -->|"git archive"| Tar["aurora-v1.0.0.tar.gz (sin .git ni .env)"]
```

1. **Generar paquete reproducible desde `v1.0.0`:** Excluye automáticamente todo lo ignorado y `.git`.
2. **Verificar su contenido con `tar -tzf`:** Cero fugas de archivos locales.
3. **Añadir `*.tar.gz` a `.gitignore` si guardas entregas locales:** Evita subir artefactos compilados a Git.

#### Conceptos clave
- **`git archive`:** Crea un archivo comprimido limpio a partir de cualquier commit, rama o tag sin incluir `.git`.
- **Artefacto reproducible:** Paquete generado desde una etiqueta inmutable verificable por checksum.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `23_empaquetar_release.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
git archive --format=tar.gz --prefix=aurora-v1.0.0/ v1.0.0 -o /tmp/aurora-v1.0.0.tar.gz
tar -tzf /tmp/aurora-v1.0.0.tar.gz | head -n 6
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
bash 23_empaquetar_release.sh
```

Empaquetaste limpiamente tu release `v1.0.0` en `/tmp` sin ensuciar el repositorio.

**Salida esperada:**
```text
aurora-v1.0.0/
aurora-v1.0.0/.gitignore
...
```

**Trampa común:** Comprimir la carpeta de trabajo en vez de usar `git archive`: arriesgas incluir `.env` o borradores locales.

**Si algo falla:**
- **Excluir carpetas de tests del archive:** Añade `tests/ export-ignore` en un archivo `.gitattributes`.

#### Ejercicio verificable 3
¿Qué ventaja tiene `git archive v1.0.0` frente a comprimir manualmente la carpeta del repositorio con `zip`?

**Respuesta esperada:** Exporta exclusivamente los archivos rastreados del tag v1.0.0 sin incluir la carpeta .git ni archivos locales ignorados como .env

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Tags anotados (-a) vs ligeros y subida explícita al remoto**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Etiquetas (tags), Versionado Semántico (SemVer) y Releases reproducibles** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un desarrollador hace `git push --force` sobre `main` compartida tras un `rebase` local y borra los commits de dos compañeros. ¿Cuándo usar `--force-with-lease` y solo en ramas personales?

#### Procedimiento recomendado antes de programar (Etiquetas (tags), Versionado Semántico (SemVer) y Releases reproducibles)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Etiquetas (tags), Versionado Semántico (SemVer) y Releases reproducibles** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Etiquetas (tags), Versionado Semántico (SemVer) y Releases reproducibles** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Etiquetas (tags), Versionado Semántico (SemVer) y Releases reproducibles** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Etiquetas (tags), Versionado Semántico (SemVer) y Releases reproducibles** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Etiquetas (tags), Versionado Semántico (SemVer) y Releases reproducibles** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Etiquetas (tags), Versionado Semántico (SemVer) y Releases reproducibles** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 8](/curso/git/8) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 10](/curso/git/10).
