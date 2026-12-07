# Módulo 3: Artefactos reproducibles, versionado SemVer y empaquetado de contenedores

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Artefactos reproducibles, versionado SemVer y empaquetado de contenedores**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Empaquetar artefactos deterministas con huella SHA-256**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Artefactos reproducibles, versionado SemVer y empaquetado de contenedores**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Integración Continua (CI) y Entrega/Despliegue Continuo (CD) automatizan compilación, pruebas y empaquetado de artefactos **inmutables** ante cada cambio de código. El principio clave es «construir una sola vez, promover el mismo artefacto» entre entornos cambiando únicamente configuración externa e inyectando secretos de forma segura. En este módulo aplicas exactamente ese principio al trabajar con **Artefactos reproducibles, versionado SemVer y empaquetado de contenedores**.

**Ficha conceptual (las 5 preguntas clave para Artefactos reproducibles, versionado SemVer y empaquetado de contenedores):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Artefactos reproducibles, versionado SemVer y empaquetado de contenedores** dentro de `cicd`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Artefactos reproducibles, versionado SemVer y empaquetado de contenedores** en proyectos de cicd. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `cicd`. |
| **Por qué se aplica aquí** | Porque dominar **Artefactos reproducibles, versionado SemVer y empaquetado de contenedores** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Artefactos reproducibles, versionado SemVer y empaquetado de contenedores**. |


### Tema 1: Empaquetar artefactos deterministas con huella SHA-256 · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear `scripts/empaquetar.sh` produciendo `dist/aurora-ci.tar.gz` y su checksum: Reproducible localmente y en CI
- usar siempre `npm ci` / lockfiles bloqueados: Mismo árbol de dependencias siempre
- limpiar `dist/` en `.gitignore`: Los artefactos compilados viven en Releases/Registry, nunca en Git

**Problema real:** Recompilar en producción descarga una versión menor distinta de una librería y rompe el despliegue.

**Modelo mental:** Generar un paquete `.tar.gz` (o imagen Docker) + archivo `.sha256` te da una huella matemática exacta de qué se probó y qué se desplegó.

#### Cómo funciona

```mermaid
flowchart LR
  Src["app/ + package.json"] -->|"Empaquetar"| Dist["dist/aurora-ci.tar.gz + .sha256"] --> Prom["Mismo artefacto a Staging y Prod"]
```

1. **Crear `scripts/empaquetar.sh` produciendo `dist/aurora-ci.tar.gz` y su checksum:** Reproducible localmente y en CI.
2. **Usar siempre `npm ci` / lockfiles bloqueados:** Mismo árbol de dependencias siempre.
3. **Limpiar `dist/` en `.gitignore`:** Los artefactos compilados viven en Releases/Registry, nunca en Git.

#### Conceptos clave
- **Artefacto inmutable:** Paquete o imagen construida una sola vez por commit y promovida sin cambios a través de entornos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/cicd/aurora-ci` y crea o actualiza `scripts/empaquetar.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
mkdir -p dist
tar -czf dist/aurora-ci.tar.gz app package.json
if command -v sha256sum >/dev/null 2>&1; then sha256sum dist/aurora-ci.tar.gz > dist/aurora-ci.tar.gz.sha256; else shasum -a 256 dist/aurora-ci.tar.gz > dist/aurora-ci.tar.gz.sha256; fi
cat dist/aurora-ci.tar.gz.sha256
```

Ejecuta en tu terminal dentro de `~/labs/cicd/aurora-ci`:

```bash
bash scripts/empaquetar.sh
```

Acabas de empaquetar tu app real y calcular su huella criptográfica SHA-256 lista para publicar.

**Salida esperada:**
```text
<hash-sha256>  dist/aurora-ci.tar.gz
```

> **Trampa común:** Subir carpetas `dist/` o binarios compilados a Git en lugar de publicarlos como artefactos de CI/Releases.

**Si algo falla:**
- **En GitHub Actions:** Usa `actions/upload-artifact@v4` entre jobs y `gh release create` para versiones finales.

#### Ejercicio verificable 1
¿Qué garantiza el principio «build once, promote everywhere» en un pipeline de CI/CD?

**Respuesta esperada:** Que el artefacto exacto verificado en staging es idéntico bit a bit al que se despliega en producción sin recompilaciones intermedias

</details>

### Tema 2: Publicar imágenes Docker en GHCR con tags SHA + SemVer y caché BuildKit · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- construir en prs con `push: false` (solo valida que compila): Publicar con `push: true` únicamente en `main` o tags `v*`
- activar `cache-from: type=gha` y `cache-to: type=gha,mode=max`: Compilaciones en segundos
- exportar el `digest` (`sha256:...`) como output del job para el deploy: Máxima inmutabilidad

**Problema real:** Etiquetar imágenes solo con `:latest` impide saber qué commit corre en producción y rompe rollbacks.

**Modelo mental:** Etiqueta SIEMPRE por commit (`:sha-abc1234`) y opcionalmente por tag SemVer (`:1.2.0`), y usa `GITHUB_TOKEN` con `packages: write` solo en el job de publicación.

#### Cómo funciona

```mermaid
flowchart LR
  Build["docker/build-push-action (BuildKit cache)"] -->|"push solo en main/tags"| GHCR["ghcr.io/aurora/app:sha-abc1234"]
```

1. **Construir en PRs con `push: false` (solo valida que compila):** Publicar con `push: true` únicamente en `main` o tags `v*`.
2. **Activar `cache-from: type=gha` y `cache-to: type=gha,mode=max`:** Compilaciones en segundos.
3. **Exportar el `digest` (`sha256:...`) como output del job para el deploy:** Máxima inmutabilidad.

#### Conceptos clave
- **`packages: write`:** Permiso granular de GitHub Actions que autoriza al `GITHUB_TOKEN` efímero a subir imágenes a `ghcr.io`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/cicd/aurora-ci` y crea o actualiza `docs/ghcr-publicacion.md`:

```markdown
# Publicación segura a GHCR
- PR: `push: false` + smoke test local.
- `main` / tag `v*`: `permissions: packages: write` -> `push: true` con tags `:sha-<commit>` y `:<semver>`.
```

Ejecuta en tu terminal dentro de `~/labs/cicd/aurora-ci`:

```bash
test -f docs/ghcr-publicacion.md && echo "Guia GHCR lista"
```

Así jamás publicas imágenes de ramas experimentales ni usas contraseñas manuales de Docker Hub.

**Salida esperada:**
```text
Guia GHCR lista
```

> **Trampa común:** Hacer `push: true` sobre eventos `pull_request` (sobrescribe tags o falla en forks).

**Si algo falla:**
- **Nota:** Usa `docker/metadata-action@v5` para generar tags SemVer, SHA y etiquetas OCI automáticamente.

#### Ejercicio verificable 2
¿Por qué el paso `docker/build-push-action` debe tener `push: false` en Pull Requests y `push: true` solo en `main` o tags?

**Respuesta esperada:** Para validar el Dockerfile en cada PR sin contaminar el registro de producción con artefactos no aprobados

</details>

### Tema 3: Versionado SemVer y Releases automáticos desde Conventional Commits · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- mantener disciplina de conventional commits en títulos de pr (squash merge): Garantiza un changelog limpio y legible
- revisar el pr de release antes de publicar: Control humano sobre el momento exacto del lanzamiento
- disparar el workflow de publicación final al crearse el tag `v*`: Cadena 100 % trazable

**Problema real:** Un equipo publica releases sin notas de cambio y nadie sabe qué entró en producción esta semana.

**Modelo mental:** Herramientas como **Release Please** o **Semantic Release** leen tus commits (`fix:`, `feat:`, `feat!:`), abren un PR de release con `CHANGELOG.md` actualizado y al aprobar crean el tag SemVer y GitHub Release automáticamente.

#### Cómo funciona

```mermaid
flowchart LR
  CC["Commits feat:/fix: en main"] --> RP["Release Please"] --> Rel["Tag v1.1.0 + CHANGELOG + GitHub Release"]
```

1. **Mantener disciplina de Conventional Commits en títulos de PR (Squash Merge):** Garantiza un changelog limpio y legible.
2. **Revisar el PR de release antes de publicar:** Control humano sobre el momento exacto del lanzamiento.
3. **Disparar el workflow de publicación final al crearse el tag `v*`:** Cadena 100 % trazable.

#### Conceptos clave
- **Release Please:** Acción open-source de Google que automatiza versiones SemVer, `CHANGELOG.md` y GitHub Releases mediante PRs desde Conventional Commits.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/cicd/aurora-ci` y crea o actualiza `docs/releases-automaticos.md`:

```markdown
# Releases automáticos con Conventional Commits
- `fix:` -> incrementa PATCH (`1.0.1`)
- `feat:` -> incrementa MINOR (`1.1.0`)
- `feat!:` / `BREAKING CHANGE` -> incrementa MAJOR (`2.0.0`)
```

Ejecuta en tu terminal dentro de `~/labs/cicd/aurora-ci`:

```bash
test -f docs/releases-automaticos.md && echo "Guia releases lista"
```

Unir Squash Merge + Conventional Commits + Release Please convierte los releases en algo sin esfuerzo.

**Salida esperada:**
```text
Guia releases lista
```

**Trampa común:** Dar permisos al bot para empujar directo a `main` saltándose reglas de protección en lugar de abrir un Release PR.

**Si algo falla:**
- **Nota:** Si el workflow que crea el tag usa `GITHUB_TOKEN`, por seguridad GitHub no dispara otro workflow `on: push: tags` (usa un paso en el mismo workflow o GitHub App token).

#### Ejercicio verificable 3
¿Cómo sabe Release Please si la próxima versión debe subir MAJOR, MINOR o PATCH?

**Respuesta esperada:** Analizando los prefijos de Conventional Commits (BREAKING CHANGE/!, feat:, fix:) desde la última etiqueta

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Empaquetar artefactos deterministas con huella SHA-256**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Artefactos reproducibles, versionado SemVer y empaquetado de contenedores** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
El pipeline ejecuta el despliegue a producción incluso cuando la etapa de tests unitarios falla o se omite con `continue-on-error: true`.

#### Procedimiento recomendado antes de programar (Artefactos reproducibles, versionado SemVer y empaquetado de contenedores)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Artefactos reproducibles, versionado SemVer y empaquetado de contenedores** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Artefactos reproducibles, versionado SemVer y empaquetado de contenedores** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Artefactos reproducibles, versionado SemVer y empaquetado de contenedores** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Artefactos reproducibles, versionado SemVer y empaquetado de contenedores** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Artefactos reproducibles, versionado SemVer y empaquetado de contenedores** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Artefactos reproducibles, versionado SemVer y empaquetado de contenedores** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 2](/curso/cicd/2) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 4](/curso/cicd/4).
