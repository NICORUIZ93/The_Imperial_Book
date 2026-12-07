# Módulo 1: Triggers, filtros por ruta, matrices de ejecución y caché rápida

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Triggers, filtros por ruta, matrices de ejecución y caché rápida**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Disparadores exactos: push, pull_request, paths, schedule y workflow_dispatch**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Triggers, filtros por ruta, matrices de ejecución y caché rápida**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Integración Continua (CI) y Entrega/Despliegue Continuo (CD) automatizan compilación, pruebas y empaquetado de artefactos **inmutables** ante cada cambio de código. El principio clave es «construir una sola vez, promover el mismo artefacto» entre entornos cambiando únicamente configuración externa e inyectando secretos de forma segura. En este módulo aplicas exactamente ese principio al trabajar con **Triggers, filtros por ruta, matrices de ejecución y caché rápida**.

**Ficha conceptual (las 5 preguntas clave para Triggers, filtros por ruta, matrices de ejecución y caché rápida):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Triggers, filtros por ruta, matrices de ejecución y caché rápida** dentro de `cicd`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Triggers, filtros por ruta, matrices de ejecución y caché rápida** en proyectos de cicd. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `cicd`. |
| **Por qué se aplica aquí** | Porque dominar **Triggers, filtros por ruta, matrices de ejecución y caché rápida** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Triggers, filtros por ruta, matrices de ejecución y caché rápida**. |


### Tema 1: Disparadores exactos: push, pull_request, paths, schedule y workflow_dispatch · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar `paths-ignore: ["**/*.md"]` para saltarse builds innecesarios en cambios de docs: ¡Cuidado!: si es un check obligatorio de Branch Protection, asegúrate de no bloquear PRs de docs
- añadir `workflow_dispatch` para ejecuciones manuales bajo demanda: Muy útil para pruebas y despliegues controlados
- usar `schedule: - cron: "0 6 * * *"` para auditorías diarias de dependencias: Detecta nuevos CVEs aunque nadie haga commits

**Problema real:** Todos los workflows corren completos ante cualquier cambio de documentación, creando colas largas en CI.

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

#### Conceptos clave
- **`workflow_dispatch`:** Disparador manual que habilita un botón «Run workflow» con parámetros opcionales en la interfaz.
- **`paths`:** Filtro que dispara un workflow únicamente si los archivos modificados coinciden con los patrones indicados.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Guia triggers lista
```

> **Trampa común:** Poner `paths-ignore: ["*.md"]` en un job marcado como *Required Status Check* en GitHub: un PR que solo toca `README.md` quedará bloqueado esperando un check que nunca corrió.

**Si algo falla:**
- **Solución para monorepos:** Usa `dorny/paths-filter` dentro de un job siempre ejecutado que decide qué sub-pasos correr.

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

**Problema real:** Duplicar el mismo job 3 veces cambiando un número de versión.

#### Cómo funciona

```mermaid
flowchart LR
  M["matrix: node [20, 22]"] --> R1["Job Node 20"]
  M --> R2["Job Node 22"]
```

1. **Usar `fail-fast: false` en matrices de compatibilidad:** Muestra todos los resultados a la vez.
2. **Usar `exclude` / `include` para ajustar combinaciones puntuales:** Sin duplicar bloques.
3. **Escribir `.github/workflows/matrix.yml` validando `app/precio.test.mjs`:** Listo para multi-versión.

#### Conceptos clave
- **`strategy.matrix`:** Expande un único job en múltiples ejecuciones paralelas combinando listas de parámetros.
- **`fail-fast: false`:** Permite que terminen todos los jobs de la matriz aunque uno falle primero.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Workflow matriz listo
```

> **Trampa común:** Crear matrices enormes de 5×4×3 = 60 jobs en cada PR: agota la concurrencia de runners y retrasa a todo el equipo.

**Si algo falla:**
- **Tip:** Corre la matriz completa por la noche (`schedule`) o en `main`, y en PRs solo la versión principal de producción.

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

**Problema real:** Un pipeline pasa 5 minutos bajando librerías y solo 15 segundos ejecutando pruebas.

#### Cómo funciona

```mermaid
flowchart LR
  Lock["hashFiles('package-lock.json')"] -->|"Hit"| Fast["Restaura en 4s"]
  Lock -->|"Miss"| Down["Descarga y guarda nueva caché"]
```

1. **Usar siempre el hash del lockfile como clave de caché:** Invalida automáticamente al actualizar librerías.
2. **Aprovechar la caché integrada en `setup-node`, `setup-java` y `gradle/actions/setup-gradle`:** Menos código y mejor mantenimiento.
3. **Recordar no cachear carpetas de salida compiladas si corrompen builds incrementales:** Cachea solo dependencias descargadas.

#### Conceptos clave
- **`hashFiles(...)`:** Función de GitHub Actions que genera un hash SHA-256 del contenido de los archivos indicados para usar como clave de caché.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Guia cache CI lista
```

**Trampa común:** Usar una clave de caché fija sin `hashFiles`: nunca se actualiza cuando cambias dependencias.

**Si algo falla:**
- **Límite de caché en GitHub Actions:** 10 GB por repositorio; las entradas sin uso durante 7 días se purgan solas.

#### Ejercicio verificable 3
¿Por qué la clave de caché en CI debe incluir `hashFiles("**/package-lock.json")` (o el lockfile correspondiente)?

**Respuesta esperada:** Para invalidar y regenerar la caché automáticamente cada vez que cambian las dependencias del proyecto

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Disparadores exactos: push, pull_request, paths, schedule y workflow_dispatch**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Triggers, filtros por ruta, matrices de ejecución y caché rápida** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un secreto de despliegue (API key o token SSH) aparece escrito en texto plano dentro del archivo `.github/workflows/*.yml` en lugar de `secrets.*`.

#### Procedimiento recomendado antes de programar (Triggers, filtros por ruta, matrices de ejecución y caché rápida)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Triggers, filtros por ruta, matrices de ejecución y caché rápida** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Triggers, filtros por ruta, matrices de ejecución y caché rápida** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Triggers, filtros por ruta, matrices de ejecución y caché rápida** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Triggers, filtros por ruta, matrices de ejecución y caché rápida** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Triggers, filtros por ruta, matrices de ejecución y caché rápida** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Triggers, filtros por ruta, matrices de ejecución y caché rápida** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 0](/curso/cicd/0) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 2](/curso/cicd/2).
