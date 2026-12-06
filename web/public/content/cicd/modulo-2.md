# Módulo 2: Puertas automáticas de calidad: formato, linter, tipos y tests rápidos

> **De dónde venimos:** En el [Módulo 1: Triggers, Matrices y Caché](/curso/cicd/1) dejaste listo en `~/labs/cicd/aurora-ci`: *Workflow con matriz Node 20/22, filtro por rutas y guía de caché rápida*. Seguimos trabajando dentro de **la misma carpeta `~/labs/cicd/aurora-ci`** de **Pipeline Tienda Aurora (aurora-ci)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Puertas automáticas de calidad: formato, linter, tipos y tests rápidos**.

## Aprende construyendo

### Tema 1: Fail-Fast: ordenar los checks de más rápido a más lento · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- unificar la puerta local en `scripts/puerta_calidad.sh`: Ejecutable antes de cada push
- fijar `--set-exit-if-changed` / `--check` en formateadores en ci: CI nunca debe modificar archivos silenciosamente, solo reportar
- correr la puerta completa localmente ahora mismo: Confirmación verde real

> **Antes de empezar:** No tiene sentido correr pruebas de integración con Docker durante 6 minutos si el código tiene un error de sintaxis que tarda 2 segundos en detectarse.

> **Problema real:** Un desarrollador espera 10 minutos por un fallo de linter que corrió al final del pipeline.

> **En palabras sencillas:** Coloca formato, linter y verificación de tipos al principio (o en jobs paralelos livianos) para dar feedback inmediato en <30 segundos.

#### Cómo funciona

```mermaid
flowchart LR
  F["1. Formato + Lint (10s)"] --> U["2. Unit Tests (20s)"] --> I["3. Integración + Build (2m)"]
```

1. **Unificar la puerta local en `scripts/puerta_calidad.sh`:** Ejecutable antes de cada push.
2. **Fijar `--set-exit-if-changed` / `--check` en formateadores en CI:** CI nunca debe modificar archivos silenciosamente, solo reportar.
3. **Correr la puerta completa localmente ahora mismo:** Confirmación verde real.

#### Glosario del tema
- **Fail-Fast:** Ordenar validaciones baratas y rápidas al inicio del pipeline para detectar fallos en segundos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline Tienda Aurora (aurora-ci)** · Carpeta única `~/labs/cicd/aurora-ci` · Archivo que creas o editas ahora: `scripts/puerta_calidad.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/cicd/aurora-ci`: `app/precio.test.mjs`, `scripts/` · Comando para probarlo: `bash scripts/puerta_calidad.sh`.

Asegúrate de estar dentro de `~/labs/cicd/aurora-ci` y crea o actualiza `scripts/puerta_calidad.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
npm run lint
npm test
echo "Puerta de calidad local/CI: VERDE"
```

Ejecuta en tu terminal dentro de `~/labs/cicd/aurora-ci`:

```bash
bash scripts/puerta_calidad.sh
```

Tanto tu portátil como el runner de CI ejecutan exactamente esta misma puerta de calidad.

> **Salida esperada:**
> ```text
> Puerta de calidad local/CI: VERDE
> ```

> **Trampa común:** Permitir warnings de linter ilimitados en CI: en un mes habrá 400 advertencias y nadie volverá a leerlas.

> **Si algo falla:**
> - **Buena práctica:** Activa `--max-warnings 0` (ESLint) o `--fatal-infos` (Dart) en proyectos nuevos.

> **Dudas frecuentes:**
> - *¿Debo auto-formatear en el editor al guardar?* Sí: así el check de formato en CI siempre pasa a la primera.

#### Ejercicio verificable 1
¿Por qué en CI los formateadores deben ejecutarse en modo verificación (`--check`) en vez de modificar archivos?

**Respuesta esperada:** Porque CI debe reportar y bloquear código sin formatear para que el autor lo corrija en su rama de forma transparente

</details>

### Tema 2: Pirámide de pruebas en CI: unitarias, integración y E2E equilibradas · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- tratar un test *flaky* (falla al azar) como un bug prioritario: Si el equipo se acostumbra a pulsar «Re-run jobs», pierde la confianza en CI
- publicar resúmenes de pruebas y cobertura visibles en el pr: Feedback inmediato para revisores
- aislar dependencias con testcontainers o dobles deterministas: Cero dependencia de entornos compartidos inestables

> **Antes de empezar:** Un pipeline sano ejecuta muchas pruebas unitarias rápidas en cada PR, pruebas de integración con contenedores efímeros y solo unos pocos flujos E2E críticos.

> **Problema real:** Un equipo depende de 200 pruebas E2E de navegador en cada PR que tardan 40 minutos y fallan aleatoriamente (*flaky tests*).

> **En palabras sencillas:** Cada nivel tiene su momento: **Unitarias** (cada PR, segundos), **Integración/Contrato** (cada PR o merge, 1–3 min) y **E2E** (post-deploy en staging o nocturno).

#### Cómo funciona

```mermaid
flowchart TD
  E2E["E2E (3-5 flujos críticos · staging)"] --> Int["Integración / Contratos (PR)"] --> Unit["Unitarias (PR · milisegundos)"]
```

1. **Tratar un test *flaky* (falla al azar) como un bug prioritario:** Si el equipo se acostumbra a pulsar «Re-run jobs», pierde la confianza en CI.
2. **Publicar resúmenes de pruebas y cobertura visibles en el PR:** Feedback inmediato para revisores.
3. **Aislar dependencias con Testcontainers o dobles deterministas:** Cero dependencia de entornos compartidos inestables.

#### Glosario del tema
- **Flaky test:** Prueba no determinista que a veces pasa y a veces falla sin cambios en el código, destruyendo la confianza en CI.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline Tienda Aurora (aurora-ci)** · Carpeta única `~/labs/cicd/aurora-ci` · Archivo que creas o editas ahora: `docs/piramide-ci.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/cicd/aurora-ci`: `scripts/puerta_calidad.sh` · Comando para probarlo: `test -f docs/piramide-ci.md && echo "Piramide CI documentada"`.

Asegúrate de estar dentro de `~/labs/cicd/aurora-ci` y crea o actualiza `docs/piramide-ci.md`:

```markdown
# Pirámide de pruebas en CI
- **PR (<3 min):** formato + lint + tipos + unitarias + contratos.
- **Merge a main (<8 min):** integración (Testcontainers) + empaquetado + smoke test.
- **Staging:** 3–5 flujos E2E críticos y pruebas de carga periódicas.
```

Ejecuta en tu terminal dentro de `~/labs/cicd/aurora-ci`:

```bash
test -f docs/piramide-ci.md && echo "Piramide CI documentada"
```

Esta distribución mantiene PRs ultrarrápidos sin sacrificar confianza real antes de producción.

> **Salida esperada:**
> ```text
> Piramide CI documentada
> ```

> **Trampa común:** Añadir `retry: 5` a ciegas para esconder tests *flaky* sin arreglar su causa (timers, orden de BD o red real).

> **Si algo falla:**
> - **Causa #1 de tests flaky:** Depender de `sleep()`, puertos fijos o estado compartido entre pruebas.

> **Dudas frecuentes:**
> - *¿Qué porcentaje de cobertura debo exigir?* Mejor exigir pruebas obligatorias sobre toda lógica crítica y nueva feature que obsesionarse con un 100 % artificial.

#### Ejercicio verificable 2
¿Por qué los *flaky tests* (pruebas intermitentes) son tan dañinos para la cultura de CI/CD?

**Respuesta esperada:** Porque entrenan al equipo a ignorar fallos y re-ejecutar pipelines a ciegas, dejando pasar bugs reales

</details>

### Tema 3: Cobertura de código y reportes trazables sin burocracia · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- ejecutar cobertura nativa sobre `app/precio.mjs`: Ves al instante % de líneas, ramas y funciones
- revisar cobertura de **código nuevo del pr** (diff coverage): Más útil que exigir subir de golpe todo el código legado
- guardar reportes solo con retención corta (`retention-days: 7`): Ahorra espacio de artefactos

> **Antes de empezar:** Medir cobertura te ayuda a descubrir ramas críticas sin probar (como manejo de errores de pago), sin convertirla en una métrica vanidosa.

> **Problema real:** Un equipo logra 95 % de cobertura escribiendo tests sin aserciones que solo invocan getters.

> **En palabras sencillas:** Node 22 incluye cobertura nativa (`node --test --experimental-test-coverage`), y en cualquier lenguaje puedes generar `lcov.info` para revisar qué líneas nuevas de tu PR quedaron sin probar.

#### Cómo funciona

```mermaid
flowchart LR
  Run["node --test --experimental-test-coverage"] --> Rep["Tabla real de líneas y ramas cubiertas"]
```

1. **Ejecutar cobertura nativa sobre `app/precio.mjs`:** Ves al instante % de líneas, ramas y funciones.
2. **Revisar cobertura de **código nuevo del PR** (diff coverage):** Más útil que exigir subir de golpe todo el código legado.
3. **Guardar reportes solo con retención corta (`retention-days: 7`):** Ahorra espacio de artefactos.

#### Glosario del tema
- **Diff coverage:** Porcentaje de líneas nuevas o modificadas en un Pull Request que están cubiertas por pruebas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline Tienda Aurora (aurora-ci)** · Carpeta única `~/labs/cicd/aurora-ci` · Archivo que creas o editas ahora: `scripts/cobertura.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/cicd/aurora-ci`: `app/precio.test.mjs` · Comando para probarlo: `bash scripts/cobertura.sh`.

Asegúrate de estar dentro de `~/labs/cicd/aurora-ci` y crea o actualiza `scripts/cobertura.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
node --test --experimental-test-coverage app/*.test.mjs
```

Ejecuta en tu terminal dentro de `~/labs/cicd/aurora-ci`:

```bash
bash scripts/cobertura.sh
```

Verificas la cobertura real de `app/precio.mjs` sin instalar una sola dependencia externa.

> **Salida esperada:**
> ```text
> all files | line % | branch % | funcs % (tests 2 pass)
> ```

> **Trampa común:** Medir solo cobertura de líneas ignorando cobertura de ramas (`if`/`else` y casos de error).

> **Si algo falla:**
> - **Nota:** En Vitest/Jest/JaCoCo/Flutter se usa `--coverage` de forma equivalente.

> **Dudas frecuentes:**
> - *¿Puedo subir cobertura a comentarios de PR?* Sí, usando `$GITHUB_STEP_SUMMARY` en Markdown directo desde el workflow.

#### Ejercicio verificable 3
¿Por qué la métrica *diff coverage* (cobertura del código nuevo en un PR) suele ser más práctica que exigir 90 % global en un proyecto legado?

**Respuesta esperada:** Porque garantiza calidad en cada cambio nuevo sin bloquear al equipo obligándolo a reescribir todo el código antiguo de una sola vez

</details>

> **Hacia dónde vamos:** Ya tienes listo *Script scripts/puerta_calidad.sh verificando formato, sintaxis y pruebas* dentro de `~/labs/cicd/aurora-ci`. En el [Módulo 3: Artefactos y Contenedores](/curso/cicd/3) continuaremos sobre estos mismos archivos para avanzar a **Artefactos reproducibles, versionado SemVer y empaquetado de contenedores**.
