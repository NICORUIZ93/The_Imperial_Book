# Módulo 11: Flujos de trabajo en equipo: Trunk-Based Development, GitFlow y Monorepos

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Flujos de trabajo en equipo: Trunk-Based Development, GitFlow y Monorepos**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Trunk-Based Development + Feature Flags (el estándar moderno de CI/CD)**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Flujos de trabajo en equipo: Trunk-Based Development, GitFlow y Monorepos**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Git no guarda diferencias entre archivos como parches sueltos: guarda **instantáneas completas (snapshots)** enlazadas mediante hashes SHA-1/SHA-256 en un grafo acíclico dirigido (DAG). Una rama no es una carpeta copiada, sino un **puntero móvil** hacia un commit concreto, lo que explica por qué crear ramas o moverse entre ellas es instantáneo. En este módulo aplicas exactamente ese principio al trabajar con **Flujos de trabajo en equipo: Trunk-Based Development, GitFlow y Monorepos**.

**Ficha conceptual (las 5 preguntas clave para Flujos de trabajo en equipo: Trunk-Based Development, GitFlow y Monorepos):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Flujos de trabajo en equipo: Trunk-Based Development, GitFlow y Monorepos** dentro de `git`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Flujos de trabajo en equipo: Trunk-Based Development, GitFlow y Monorepos** en proyectos de git. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `git`. |
| **Por qué se aplica aquí** | Porque dominar **Flujos de trabajo en equipo: Trunk-Based Development, GitFlow y Monorepos** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Flujos de trabajo en equipo: Trunk-Based Development, GitFlow y Monorepos**. |


### Tema 1: Trunk-Based Development + Feature Flags (el estándar moderno de CI/CD) · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- mantener `main` siempre verde y desplegable: Si algo se rompe en `main`, se revierte o arregla con máxima prioridad
- usar feature flags para trabajos grandes de varias semanas: Integras código probado cada día sin exponer pantallas incompletas
- reservar gitflow clásico solo para software empaquetado con múltiples versiones antiguas soportadas a la vez: En SaaS/APIs modernas, Trunk-Based es mucho más ágil

**Problema real:** Un equipo usa 5 ramas permanentes (`develop`, `qa`, `uat`, `staging`, `main`) y pasa cada viernes peleando con conflictos de fusión.

**Modelo mental:** En **Trunk-Based Development** existe una única fuente de verdad (`main`), ramas cortas revisadas por PR + CI, y las funcionalidades incompletas se ocultan detrás de un interruptor (**Feature Flag**) hasta estar listas.

#### Cómo funciona

```mermaid
flowchart LR
  F1["rama corta (<2 días)"] -->|"PR + CI"| Main["main siempre desplegable"] --> Prod["Despliegue continuo"]
```

1. **Mantener `main` siempre verde y desplegable:** Si algo se rompe en `main`, se revierte o arregla con máxima prioridad.
2. **Usar Feature Flags para trabajos grandes de varias semanas:** Integras código probado cada día sin exponer pantallas incompletas.
3. **Reservar GitFlow clásico solo para software empaquetado con múltiples versiones antiguas soportadas a la vez:** En SaaS/APIs modernas, Trunk-Based es mucho más ágil.

#### Conceptos clave
- **Trunk-Based Development:** Flujo de trabajo donde todos integran ramas de vida muy corta directamente hacia `main` con alta automatización de pruebas.
- **Feature Flag:** Bandera de configuración que permite encender o apagar una funcionalidad nueva en producción sin redesplegar.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `docs/estrategia-ramas.md`:

```markdown
# Estrategia de ramas — Tienda Aurora (Trunk-Based)
1. `main` es siempre desplegable y protegida por CI + 1 aprobación.
2. Ramas cortas (`feature/*`, `fix/*`) con vida máxima de 1–2 días.
3. Funcionalidades grandes se integran detrás de Feature Flags.
4. Hotfixes entran primero a `main` y (si hay versión empaquetada previa) se llevan con `cherry-pick -x`.
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
git add docs/estrategia-ramas.md && git commit -m "docs: documentar estrategia Trunk-Based Development"
```

Una estrategia clara de 4 reglas elimina el 90 % del caos de ramas en equipos reales.

**Salida esperada:**
```text
[main ...] docs: documentar estrategia Trunk-Based Development
```

> **Trampa común:** Aplicar GitFlow con `develop` + `release` + `hotfix` en una API web que despliega 3 veces al día: añade burocracia y conflictos sin beneficio.

**Si algo falla:**
- **¿Qué hacer con hotfixes en Trunk-Based?** Arregla primero en `main` para no reintroducir el bug en la siguiente entrega.

#### Ejercicio verificable 1
¿Cómo permite Trunk-Based Development integrar a diario código de una funcionalidad que tomará 3 semanas sin mostrarla incompleta a los usuarios?

**Respuesta esperada:** Integrándola en pequeños PRs protegidos detrás de un Feature Flag apagado hasta que esté terminada

</details>

### Tema 2: Submodules vs Subtree vs Monorepo: gestionar proyectos relacionados · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- conocer `--recurse-submodules` si clonas un repo que usa submodules: Evita carpetas vacías al clonar
- usar `sparse-checkout` en monorepos gigantes: Descarga únicamente las carpetas en las que tú trabajas
- evaluar el costo de tooling antes de elegir monorepo: Requiere CI inteligente que solo ejecute tests de las carpetas afectadas

**Problema real:** Un equipo mete 6 `git submodule` anidados y cada desarrollador nuevo termina con carpetas vacías o commits desincronizados.

**Modelo mental:** Un **monorepo** facilita cambios atómicos entre servicios y compartir contratos; **polyrepo** aísla permisos y ciclos de release; usa `git submodule` solo cuando necesites fijar un commit exacto de un repo externo independiente.

#### Cómo funciona

```mermaid
flowchart LR
  Mono["Monorepo (1 PR atómico, tooling compartido)"] --- Poly["Polyrepo (repos aislados, contratos versionados)"]
```

1. **Conocer `--recurse-submodules` si clonas un repo que usa submodules:** Evita carpetas vacías al clonar.
2. **Usar `sparse-checkout` en monorepos gigantes:** Descarga únicamente las carpetas en las que tú trabajas.
3. **Evaluar el costo de tooling antes de elegir monorepo:** Requiere CI inteligente que solo ejecute tests de las carpetas afectadas.

#### Conceptos clave
- **Monorepo:** Repositorio único que aloja múltiples servicios o paquetes con historial y PRs atómicos compartidos.
- **`git sparse-checkout`:** Permite trabajar solo con un subconjunto de directorios dentro de un monorepo muy grande.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `docs/monorepo-vs-polyrepo.md`:

```markdown
# Criterio Monorepo vs Polyrepo
- **Monorepo:** ideal cuando servicios comparten contratos/librerías y se benefician de PRs atómicos + CI filtrado por rutas.
- **Polyrepo:** ideal cuando equipos tienen permisos separados o ciclos de release completamente independientes.
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
git add docs/monorepo-vs-polyrepo.md && git commit -m "docs: criterios de arquitectura de repositorios"
```

Tienes criterios claros y sin dogmas para decidir la estructura de repositorios en cualquier empresa.

**Salida esperada:**
```text
[main ...] docs: criterios de arquitectura de repositorios
```

> **Trampa común:** Adoptar submodules para código que cambia cada día en el mismo equipo: genera fricción constante.

**Si algo falla:**
- **Nota de rendimiento en repos enormes:** Activa `git maintenance start` para optimizar índices y prefetch automáticamente en segundo plano.

#### Ejercicio verificable 2
¿Qué ventaja principal ofrece un monorepo frente a múltiples repositorios cuando un cambio afecta simultáneamente a un contrato compartido y a dos servicios?

**Respuesta esperada:** Permite realizar el cambio de forma atómica en un único Pull Request y probar ambas partes juntas en CI

</details>

### Tema 3: Mantenimiento y velocidad en repositorios grandes (partial clone, commit-graph) · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar `git count-objects -vh` para medir tamaño real de `.git`: Diagnóstico rápido de peso del repo
- habilitar `core.fsmonitor=true` en proyectos con decenas de miles de archivos: Acelera `git status` de segundos a milisegundos
- usar `--depth=1` en ci (o `--depth=0` solo cuando necesites historial para semver/sonar): Ahorra ancho de banda y tiempo

**Problema real:** Un pipeline de CI tarda 6 minutos solo descargando todo el historial de 8 GB del repositorio en cada build.

**Modelo mental:** Combinar `git clone --depth=1` en CI, `core.fsmonitor=true` en local y `git maintenance` mantiene repos enormes tan rápidos como un repo recién creado.

#### Cómo funciona

```mermaid
flowchart LR
  Big["Repo gigante"] --> CI["CI: --depth=1 (segundos)"]
  Big --> Loc["Local: --filter=blob:none + fsmonitor"]
```

1. **Usar `git count-objects -vH` para medir tamaño real de `.git`:** Diagnóstico rápido de peso del repo.
2. **Habilitar `core.fsmonitor=true` en proyectos con decenas de miles de archivos:** Acelera `git status` de segundos a milisegundos.
3. **Usar `--depth=1` en CI (o `--depth=0` solo cuando necesites historial para SemVer/Sonar):** Ahorra ancho de banda y tiempo.

#### Conceptos clave
- **Shallow clone (`--depth=1`):** Clonado que descarga solo la punta reciente del historial, ideal para builds de CI rápidos.
- **`core.fsmonitor`:** Demonio nativo de Git que vigila cambios del sistema de archivos para acelerar `git status`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `25_salud_repo.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
git count-objects -vH
git fsck --no-progress
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
bash 25_salud_repo.sh
```

`git fsck` verifica la integridad criptográfica de cada blob, tree y commit de tu repositorio.

**Salida esperada:**
```text
count / size / in-pack + verificación fsck limpia
```

**Trampa común:** Olvidar que `actions/checkout@v4` hace `--depth=1` por defecto cuando un paso de CI intenta calcular diferencias contra `main` (`fetch-depth: 0` lo resuelve).

**Si algo falla:**
- **Nota:** `git gc` comprime automáticamente objetos sueltos en packfiles eficientes.

#### Ejercicio verificable 3
¿Por qué `actions/checkout@v4` en GitHub Actions usa `fetch-depth: 1` por defecto y cuándo debes cambiarlo a `0`?

**Respuesta esperada:** Usa 1 para clonar mucho más rápido sin historial antiguo; debes usar 0 cuando un paso necesita historial completo (como changelogs, SemVer o SonarQube)

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Trunk-Based Development + Feature Flags (el estándar moderno de CI/CD)**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Flujos de trabajo en equipo: Trunk-Based Development, GitFlow y Monorepos** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Al resolver un conflicto de merge quedan marcas `<<<<<<< HEAD` dentro del código y se hace commit sin compilar ni correr tests.

#### Procedimiento recomendado antes de programar (Flujos de trabajo en equipo: Trunk-Based Development, GitFlow y Monorepos)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Flujos de trabajo en equipo: Trunk-Based Development, GitFlow y Monorepos** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Flujos de trabajo en equipo: Trunk-Based Development, GitFlow y Monorepos** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Flujos de trabajo en equipo: Trunk-Based Development, GitFlow y Monorepos** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Flujos de trabajo en equipo: Trunk-Based Development, GitFlow y Monorepos** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Flujos de trabajo en equipo: Trunk-Based Development, GitFlow y Monorepos** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Flujos de trabajo en equipo: Trunk-Based Development, GitFlow y Monorepos** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 10](/curso/git/10) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 12](/curso/git/12).
