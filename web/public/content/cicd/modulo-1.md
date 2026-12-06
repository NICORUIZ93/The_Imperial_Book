# Módulo 1: Triggers, filtros por ruta, matrices de ejecución y caché rápida

> **De dónde venimos:** En el [Módulo 0: Primeros pasos CI/CD](/curso/cicd/0) dejaste listo en `~/labs/cicd/aurora-ci`: *Carpeta viva ~/labs/cicd/aurora-ci con app/precio.mjs y pruebas verdes locales*. Seguimos trabajando dentro de **la misma carpeta `~/labs/cicd/aurora-ci`** de **Pipeline Tienda Aurora (aurora-ci)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Triggers, filtros por ruta, matrices de ejecución y caché rápida**.

## Aprende construyendo

### Tema 1: Disparadores exactos: push, pull_request, paths, schedule y workflow_dispatch · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar `paths-ignore: ["**/*.md"]` para saltarse builds innecesarios en cambios de docs: ¡Cuidado!: si es un check obligatorio de Branch Protection, asegúrate de no bloquear PRs de docs
- añadir `workflow_dispatch` para ejecuciones manuales bajo demanda: Muy útil para pruebas y despliegues controlados
- usar `schedule: - cron: "0 6 * * *"` para auditorías diarias de dependencias: Detecta nuevos CVEs aunque nadie haga commits

> **Antes de empezar:** Si solo editas un error ortográfico en `README.md`, no hace falta reconstruir 4 contenedores Docker de 5 minutos.

> **Problema real:** Todos los workflows corren completos ante cualquier cambio de documentación, creando colas largas en CI.

> **En palabras sencillas:** Con `paths:` ejecutas el pipeline pesado solo cuando cambian `app/**` o `package.json`; `workflow_dispatch` te da un botón manual y `schedule` corre auditorías nocturnas.

#### Cómo funciona

```mermaid
flowchart LR
  Evt["Eventos"] --> P["pull_request (paths: app/**)"]
  Evt --> S["schedule (cron nocturno)"]
  Evt --> M["workflow_dispatch (botón manual)"]
```

1. **Usar `paths-ignore: ["**/*.md"]` para saltarse builds innecesarios en cambios de docs:** ¡Cuidado!: si es un check obligatorio de Branch Protection, asegúrate de no bloquear PRs de docs.
2. **Añadir `workflow_dispatch` para ejecuciones manuales bajo demanda:** Muy útil para pruebas y despliegues controlados.
3. **Usar `schedule: - cron: "0 6 * * *"` para auditorías diarias de dependencias:** Detecta nuevos CVEs aunque nadie haga commits.

#### Glosario del tema
- **`workflow_dispatch`:** Disparador manual que habilita un botón «Run workflow» con parámetros opcionales en la interfaz.
- **`paths`:** Filtro que dispara un workflow únicamente si los archivos modificados coinciden con los patrones indicados.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline Tienda Aurora (aurora-ci)** · Carpeta única `~/labs/cicd/aurora-ci` · Archivo que creas o editas ahora: `docs/triggers-ci.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/cicd/aurora-ci`: `docs/` · Comando para probarlo: `test -f docs/triggers-ci.md && echo "Guia triggers lista"`.

Asegúrate de estar dentro de `~/labs/cicd/aurora-ci` y crea o actualiza `docs/triggers-ci.md`:

```markdown
# Guía de Triggers en CI
- **PR rápido:** `pull_request` con pruebas unitarias.
- **Integración:** `push` a `main`.
- **Auditoría nocturna:** `schedule: - cron: "0 6 * * *"` (UTC).
- **Manual con inputs:** `workflow_dispatch`.
```

Ejecuta en tu terminal dentro de `~/labs/cicd/aurora-ci`:

```bash
test -f docs/triggers-ci.md && echo "Guia triggers lista"
```

Recuerda que los horarios `cron` en GitHub Actions siempre están en zona horaria **UTC**.

> **Salida esperada:**
> ```text
> Guia triggers lista
> ```

> **Trampa común:** Poner `paths-ignore: ["*.md"]` en un job marcado como *Required Status Check* en GitHub: un PR que solo toca `README.md` quedará bloqueado esperando un check que nunca corrió.

> **Si algo falla:**
> - **Solución para monorepos:** Usa `dorny/paths-filter` dentro de un job siempre ejecutado que decide qué sub-pasos correr.

> **Dudas frecuentes:**
> - *¿Cómo evito que un commit `[skip ci]` rompa checks requeridos?* Úsalo solo en commits de release automatizados fuera de PRs bloqueados.

#### Ejercicio verificable 1
¿Qué trampa ocurre si pones `paths-ignore: ["**/*.md"]` en un workflow marcado como check obligatorio (*Required Status Check*) de `main`?

**Respuesta esperada:** Un PR que solo edite archivos Markdown quedará bloqueado indefinidamente esperando un check que nunca se disparó

</details>

### Tema 2: Matrices de pruebas (strategy.matrix) y fail-fast · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar `fail-fast: false` en matrices de compatibilidad: Muestra todos los resultados a la vez
- usar `exclude` / `include` para ajustar combinaciones puntuales: Sin duplicar bloques
- escribir `.github/workflows/matrix.yml` validando `app/precio.test.mjs`: Listo para multi-versión

> **Antes de empezar:** Si mantienes una librería o servicio compatible con varias versiones (Node 20/22 o Java 21/25), `strategy.matrix` prueba todas en paralelo.

> **Problema real:** Duplicar el mismo job 3 veces cambiando un número de versión.

> **En palabras sencillas:** `matrix` genera automáticamente 1 runner paralelo por cada combinación, y `fail-fast: false` evita cancelar la corrida de Node 22 si falla Node 20 para ver el diagnóstico completo.

#### Cómo funciona

```mermaid
flowchart LR
  M["matrix: node [20, 22]"] --> R1["Job Node 20"]
  M --> R2["Job Node 22"]
```

1. **Usar `fail-fast: false` en matrices de compatibilidad:** Muestra todos los resultados a la vez.
2. **Usar `exclude` / `include` para ajustar combinaciones puntuales:** Sin duplicar bloques.
3. **Escribir `.github/workflows/matrix.yml` validando `app/precio.test.mjs`:** Listo para multi-versión.

#### Glosario del tema
- **`strategy.matrix`:** Expande un único job en múltiples ejecuciones paralelas combinando listas de parámetros.
- **`fail-fast: false`:** Permite que terminen todos los jobs de la matriz aunque uno falle primero.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline Tienda Aurora (aurora-ci)** · Carpeta única `~/labs/cicd/aurora-ci` · Archivo que creas o editas ahora: `.github/workflows/matrix.yml` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/cicd/aurora-ci`: `.github/workflows/ci.yml` · Comando para probarlo: `test -f .github/workflows/matrix.yml && echo "Workflow matriz listo"`.

Asegúrate de estar dentro de `~/labs/cicd/aurora-ci` y crea o actualiza `.github/workflows/matrix.yml`:

```yaml
name: Compatibilidad Matriz
on:
  workflow_dispatch:
permissions:
  contents: read
jobs:
  compat:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    strategy:
      fail-fast: false
      matrix:
        node-version: [20, 22]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: ${{ matrix.node-version }}
      - run: npm test
```

Ejecuta en tu terminal dentro de `~/labs/cicd/aurora-ci`:

```bash
test -f .github/workflows/matrix.yml && echo "Workflow matriz listo"
```

Una sola definición de 15 líneas valida automáticamente múltiples runtimes en paralelo.

> **Salida esperada:**
> ```text
> Workflow matriz listo
> ```

> **Trampa común:** Crear matrices enormes de 5×4×3 = 60 jobs en cada PR: agota la concurrencia de runners y retrasa a todo el equipo.

> **Si algo falla:**
> - **Tip:** Corre la matriz completa por la noche (`schedule`) o en `main`, y en PRs solo la versión principal de producción.

> **Dudas frecuentes:**
> - *¿Puedo limitar cuántos jobs de la matriz corren a la vez?* Sí, con `max-parallel: 2`.

#### Ejercicio verificable 2
¿Qué cambia al configurar `fail-fast: false` dentro de `strategy.matrix`?

**Respuesta esperada:** Permite que todas las combinaciones de la matriz completen su ejecución aunque una de ellas falle primero

</details>

### Tema 3: Caché de dependencias (hashFiles) para bajar pipelines de 8 min a 45 s · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar siempre el hash del lockfile como clave de caché: Invalida automáticamente al actualizar librerías
- aprovechar la caché integrada en `setup-node`, `setup-java` y `gradle/actions/setup-gradle`: Menos código y mejor mantenimiento
- recordar no cachear carpetas de salida compiladas si corrompen builds incrementales: Cachea solo dependencias descargadas

> **Antes de empezar:** Como cada runner nace vacío, volver a descargar cientos de megabytes de npm/Gradle/pub en cada PR desperdicia tiempo y dinero.

> **Problema real:** Un pipeline pasa 5 minutos bajando librerías y solo 15 segundos ejecutando pruebas.

> **En palabras sencillas:** Una clave de caché basada en el hash del lockfile (`hashFiles("**/package-lock.json")`) reutiliza al instante las dependencias mientras no cambie el lockfile.

#### Cómo funciona

```mermaid
flowchart LR
  Lock["hashFiles('package-lock.json')"] -->|"Hit"| Fast["Restaura en 4s"]
  Lock -->|"Miss"| Down["Descarga y guarda nueva caché"]
```

1. **Usar siempre el hash del lockfile como clave de caché:** Invalida automáticamente al actualizar librerías.
2. **Aprovechar la caché integrada en `setup-node`, `setup-java` y `gradle/actions/setup-gradle`:** Menos código y mejor mantenimiento.
3. **Recordar no cachear carpetas de salida compiladas si corrompen builds incrementales:** Cachea solo dependencias descargadas.

#### Glosario del tema
- **`hashFiles(...)`:** Función de GitHub Actions que genera un hash SHA-256 del contenido de los archivos indicados para usar como clave de caché.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline Tienda Aurora (aurora-ci)** · Carpeta única `~/labs/cicd/aurora-ci` · Archivo que creas o editas ahora: `docs/cache-ci.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/cicd/aurora-ci`: `docs/triggers-ci.md` · Comando para probarlo: `test -f docs/cache-ci.md && echo "Guia cache CI lista"`.

Asegúrate de estar dentro de `~/labs/cicd/aurora-ci` y crea o actualiza `docs/cache-ci.md`:

```markdown
# Claves de caché efectivas en CI
- Node: `setup-node@v4` con `cache: npm` (usa `package-lock.json`).
- Gradle: `gradle/actions/setup-gradle@v4` (cachea `~/.gradle/caches`).
- Docker: BuildKit `cache-from: type=gha` + `cache-to: type=gha,mode=max`.
```

Ejecuta en tu terminal dentro de `~/labs/cicd/aurora-ci`:

```bash
test -f docs/cache-ci.md && echo "Guia cache CI lista"
```

Estas 3 configuraciones reducen habitualmente el tiempo de CI entre un 60 % y un 80 %.

> **Salida esperada:**
> ```text
> Guia cache CI lista
> ```

> **Trampa común:** Usar una clave de caché fija sin `hashFiles`: nunca se actualiza cuando cambias dependencias.

> **Si algo falla:**
> - **Límite de caché en GitHub Actions:** 10 GB por repositorio; las entradas sin uso durante 7 días se purgan solas.

> **Dudas frecuentes:**
> - *¿Una caché de un PR puede ser leída por otro PR?* Por seguridad, las cachés de PRs están aisladas por rama y solo heredan de la rama base (`main`).

#### Ejercicio verificable 3
¿Por qué la clave de caché en CI debe incluir `hashFiles("**/package-lock.json")` (o el lockfile correspondiente)?

**Respuesta esperada:** Para invalidar y regenerar la caché automáticamente cada vez que cambian las dependencias del proyecto

</details>

> **Hacia dónde vamos:** Ya tienes listo *Workflow con matriz Node 20/22, filtro por rutas y guía de caché rápida* dentro de `~/labs/cicd/aurora-ci`. En el [Módulo 2: Puertas de calidad](/curso/cicd/2) continuaremos sobre estos mismos archivos para avanzar a **Puertas automáticas de calidad: formato, linter, tipos y tests rápidos**.
