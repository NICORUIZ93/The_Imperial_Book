# Módulo 11: Flujos de trabajo en equipo: Trunk-Based Development, GitFlow y Monorepos

> **De dónde venimos:** En el [Módulo 10: Hooks y Worktrees](/curso/git/10) dejaste listo en `~/labs/git/aurora-repo`: *Hook pre-commit versionado en .githooks/ y manejo de múltiples ramas con git worktree*. Seguimos trabajando dentro de **la misma carpeta `~/labs/git/aurora-repo`** de **Repositorio Tienda Aurora (aurora-repo)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Flujos de trabajo en equipo: Trunk-Based Development, GitFlow y Monorepos**.

## Aprende construyendo

### Tema 1: Trunk-Based Development + Feature Flags (el estándar moderno de CI/CD) · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- mantener `main` siempre verde y desplegable: Si algo se rompe en `main`, se revierte o arregla con máxima prioridad
- usar feature flags para trabajos grandes de varias semanas: Integras código probado cada día sin exponer pantallas incompletas
- reservar gitflow clásico solo para software empaquetado con múltiples versiones antiguas soportadas a la vez: En SaaS/APIs modernas, Trunk-Based es mucho más ágil

> **Antes de empezar:** Los equipos de alto rendimiento (métricas DORA) integran código en `main` todos los días con ramas de 1–2 días en vez de ramas eternas de 3 semanas.

> **Problema real:** Un equipo usa 5 ramas permanentes (`develop`, `qa`, `uat`, `staging`, `main`) y pasa cada viernes peleando con conflictos de fusión.

> **Modelo mental:** En **Trunk-Based Development** existe una única fuente de verdad (`main`), ramas cortas revisadas por PR + CI, y las funcionalidades incompletas se ocultan detrás de un interruptor (**Feature Flag**) hasta estar listas.

#### Cómo funciona

```mermaid
flowchart LR
  F1["rama corta (<2 días)"] -->|"PR + CI"| Main["main siempre desplegable"] --> Prod["Despliegue continuo"]
```

1. **Mantener `main` siempre verde y desplegable:** Si algo se rompe en `main`, se revierte o arregla con máxima prioridad.
2. **Usar Feature Flags para trabajos grandes de varias semanas:** Integras código probado cada día sin exponer pantallas incompletas.
3. **Reservar GitFlow clásico solo para software empaquetado con múltiples versiones antiguas soportadas a la vez:** En SaaS/APIs modernas, Trunk-Based es mucho más ágil.

#### Glosario del tema
- **Trunk-Based Development:** Flujo de trabajo donde todos integran ramas de vida muy corta directamente hacia `main` con alta automatización de pruebas.
- **Feature Flag:** Bandera de configuración que permite encender o apagar una funcionalidad nueva en producción sin redesplegar.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Repositorio Tienda Aurora (aurora-repo)** · Carpeta única `~/labs/git/aurora-repo` · Archivo que creas o editas ahora: `docs/estrategia-ramas.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/git/aurora-repo`: `docs/guia-code-review.md` · Comando para probarlo: `git add docs/estrategia-ramas.md && git commit -m "docs: documentar estrategia Trunk-Based Development"`.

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

> **Salida esperada:**
> ```text
> [main ...] docs: documentar estrategia Trunk-Based Development
> ```

> **Trampa común:** Aplicar GitFlow con `develop` + `release` + `hotfix` en una API web que despliega 3 veces al día: añade burocracia y conflictos sin beneficio.

> **Si algo falla:**
> - **¿Qué hacer con hotfixes en Trunk-Based?** Arregla primero en `main` para no reintroducir el bug en la siguiente entrega.

> **Dudas frecuentes:**
> - *¿Qué son los Stacked PRs?* Dividir una tarea grande en 3 PRs pequeños encadenados (`PR1 -> PR2 -> PR3`) para revisar rápido.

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

> **Antes de empezar:** Cuando una empresa tiene API, Web y App Móvil, surge la pregunta eterna: ¿un repositorio grande (monorepo) o varios repositorios (polyrepo)?

> **Problema real:** Un equipo mete 6 `git submodule` anidados y cada desarrollador nuevo termina con carpetas vacías o commits desincronizados.

> **Modelo mental:** Un **monorepo** facilita cambios atómicos entre servicios y compartir contratos; **polyrepo** aísla permisos y ciclos de release; usa `git submodule` solo cuando necesites fijar un commit exacto de un repo externo independiente.

#### Cómo funciona

```mermaid
flowchart LR
  Mono["Monorepo (1 PR atómico, tooling compartido)"] --- Poly["Polyrepo (repos aislados, contratos versionados)"]
```

1. **Conocer `--recurse-submodules` si clonas un repo que usa submodules:** Evita carpetas vacías al clonar.
2. **Usar `sparse-checkout` en monorepos gigantes:** Descarga únicamente las carpetas en las que tú trabajas.
3. **Evaluar el costo de tooling antes de elegir monorepo:** Requiere CI inteligente que solo ejecute tests de las carpetas afectadas.

#### Glosario del tema
- **Monorepo:** Repositorio único que aloja múltiples servicios o paquetes con historial y PRs atómicos compartidos.
- **`git sparse-checkout`:** Permite trabajar solo con un subconjunto de directorios dentro de un monorepo muy grande.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Repositorio Tienda Aurora (aurora-repo)** · Carpeta única `~/labs/git/aurora-repo` · Archivo que creas o editas ahora: `docs/monorepo-vs-polyrepo.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/git/aurora-repo`: `docs/estrategia-ramas.md` · Comando para probarlo: `git add docs/monorepo-vs-polyrepo.md && git commit -m "docs: criterios de arquitectura de repositorios"`.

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

> **Salida esperada:**
> ```text
> [main ...] docs: criterios de arquitectura de repositorios
> ```

> **Trampa común:** Adoptar submodules para código que cambia cada día en el mismo equipo: genera fricción constante.

> **Si algo falla:**
> - **Nota de rendimiento en repos enormes:** Activa `git maintenance start` para optimizar índices y prefetch automáticamente en segundo plano.

> **Dudas frecuentes:**
> - *¿Qué hace `git clone --filter=blob:none`?* Clonado parcial (*blobless clone*) que descarga el historial al instante y baja contenidos de archivos antiguos solo si los pides.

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

> **Antes de empezar:** En empresas con 10 años de historia y 200 000 commits, `git status` y `git log` pueden volverse lentos si no conoces las optimizaciones nativas de Git moderno.

> **Problema real:** Un pipeline de CI tarda 6 minutos solo descargando todo el historial de 8 GB del repositorio en cada build.

> **Modelo mental:** Combinar `git clone --depth=1` en CI, `core.fsmonitor=true` en local y `git maintenance` mantiene repos enormes tan rápidos como un repo recién creado.

#### Cómo funciona

```mermaid
flowchart LR
  Big["Repo gigante"] --> CI["CI: --depth=1 (segundos)"]
  Big --> Loc["Local: --filter=blob:none + fsmonitor"]
```

1. **Usar `git count-objects -vH` para medir tamaño real de `.git`:** Diagnóstico rápido de peso del repo.
2. **Habilitar `core.fsmonitor=true` en proyectos con decenas de miles de archivos:** Acelera `git status` de segundos a milisegundos.
3. **Usar `--depth=1` en CI (o `--depth=0` solo cuando necesites historial para SemVer/Sonar):** Ahorra ancho de banda y tiempo.

#### Glosario del tema
- **Shallow clone (`--depth=1`):** Clonado que descarga solo la punta reciente del historial, ideal para builds de CI rápidos.
- **`core.fsmonitor`:** Demonio nativo de Git que vigila cambios del sistema de archivos para acelerar `git status`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Repositorio Tienda Aurora (aurora-repo)** · Carpeta única `~/labs/git/aurora-repo` · Archivo que creas o editas ahora: `25_salud_repo.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/git/aurora-repo`: `.git` · Comando para probarlo: `bash 25_salud_repo.sh`.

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

> **Salida esperada:**
> ```text
> count / size / in-pack + verificación fsck limpia
> ```

> **Trampa común:** Olvidar que `actions/checkout@v4` hace `--depth=1` por defecto cuando un paso de CI intenta calcular diferencias contra `main` (`fetch-depth: 0` lo resuelve).

> **Si algo falla:**
> - **Nota:** `git gc` comprime automáticamente objetos sueltos en packfiles eficientes.

> **Dudas frecuentes:**
> - *¿Cómo encuentro los 5 archivos más pesados en toda la historia de un repo?* Con `git rev-list --objects --all` ordenado por tamaño de blob.

#### Ejercicio verificable 3
¿Por qué `actions/checkout@v4` en GitHub Actions usa `fetch-depth: 1` por defecto y cuándo debes cambiarlo a `0`?

**Respuesta esperada:** Usa 1 para clonar mucho más rápido sin historial antiguo; debes usar 0 cuando un paso necesita historial completo (como changelogs, SemVer o SonarQube)

</details>

> **Hacia dónde vamos:** Ya tienes listo *Documento de estrategia de ramas y flujo de entrega continua en aurora-repo* dentro de `~/labs/git/aurora-repo`. En el [Módulo 12: Proyecto final Git](/curso/git/12) continuaremos sobre estos mismos archivos para avanzar a **Recuperación ante desastres y proyecto final master de Git**.
