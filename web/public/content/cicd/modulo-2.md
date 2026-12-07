# Módulo 2: Puertas automáticas de calidad: formato, linter, tipos y tests rápidos

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Puertas automáticas de calidad: formato, linter, tipos y tests rápidos**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Fail-Fast: ordenar los checks de más rápido a más lento**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Puertas automáticas de calidad: formato, linter, tipos y tests rápidos**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Integración Continua (CI) y Entrega/Despliegue Continuo (CD) automatizan compilación, pruebas y empaquetado de artefactos **inmutables** ante cada cambio de código. El principio clave es «construir una sola vez, promover el mismo artefacto» entre entornos cambiando únicamente configuración externa e inyectando secretos de forma segura. En este módulo aplicas exactamente ese principio al trabajar con **Puertas automáticas de calidad: formato, linter, tipos y tests rápidos**.

**Ficha conceptual (las 5 preguntas clave para Puertas automáticas de calidad: formato, linter, tipos y tests rápidos):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Puertas automáticas de calidad: formato, linter, tipos y tests rápidos** dentro de `cicd`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Puertas automáticas de calidad: formato, linter, tipos y tests rápidos** en proyectos de cicd. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `cicd`. |
| **Por qué se aplica aquí** | Porque dominar **Puertas automáticas de calidad: formato, linter, tipos y tests rápidos** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Puertas automáticas de calidad: formato, linter, tipos y tests rápidos**. |


### Tema 1: Fail-Fast: ordenar los checks de más rápido a más lento · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- unificar la puerta local en `scripts/puerta_calidad.sh`: Ejecutable antes de cada push
- fijar `--set-exit-if-changed` / `--check` en formateadores en ci: CI nunca debe modificar archivos silenciosamente, solo reportar
- correr la puerta completa localmente ahora mismo: Confirmación verde real

**Problema real:** Un desarrollador espera 10 minutos por un fallo de linter que corrió al final del pipeline.

#### Cómo funciona

```mermaid
flowchart LR
  F["1. Formato + Lint (10s)"] --> U["2. Unit Tests (20s)"] --> I["3. Integración + Build (2m)"]
```

1. **Unificar la puerta local en `scripts/puerta_calidad.sh`:** Ejecutable antes de cada push.
2. **Fijar `--set-exit-if-changed` / `--check` en formateadores en CI:** CI nunca debe modificar archivos silenciosamente, solo reportar.
3. **Correr la puerta completa localmente ahora mismo:** Confirmación verde real.

#### Conceptos clave
- **Fail-Fast:** Ordenar validaciones baratas y rápidas al inicio del pipeline para detectar fallos en segundos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Puerta de calidad local/CI: VERDE
```

> **Trampa común:** Permitir warnings de linter ilimitados en CI: en un mes habrá 400 advertencias y nadie volverá a leerlas.

**Si algo falla:**
- **Buena práctica:** Activa `--max-warnings 0` (ESLint) o `--fatal-infos` (Dart) en proyectos nuevos.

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

**Problema real:** Un equipo depende de 200 pruebas E2E de navegador en cada PR que tardan 40 minutos y fallan aleatoriamente (*flaky tests*).

#### Cómo funciona

```mermaid
flowchart TD
  E2E["E2E (3-5 flujos críticos · staging)"] --> Int["Integración / Contratos (PR)"] --> Unit["Unitarias (PR · milisegundos)"]
```

1. **Tratar un test *flaky* (falla al azar) como un bug prioritario:** Si el equipo se acostumbra a pulsar «Re-run jobs», pierde la confianza en CI.
2. **Publicar resúmenes de pruebas y cobertura visibles en el PR:** Feedback inmediato para revisores.
3. **Aislar dependencias con Testcontainers o dobles deterministas:** Cero dependencia de entornos compartidos inestables.

#### Conceptos clave
- **Flaky test:** Prueba no determinista que a veces pasa y a veces falla sin cambios en el código, destruyendo la confianza en CI.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Piramide CI documentada
```

> **Trampa común:** Añadir `retry: 5` a ciegas para esconder tests *flaky* sin arreglar su causa (timers, orden de BD o red real).

**Si algo falla:**
- **Causa #1 de tests flaky:** Depender de `sleep()`, puertos fijos o estado compartido entre pruebas.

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

**Problema real:** Un equipo logra 95 % de cobertura escribiendo tests sin aserciones que solo invocan getters.

#### Cómo funciona

```mermaid
flowchart LR
  Run["node --test --experimental-test-coverage"] --> Rep["Tabla real de líneas y ramas cubiertas"]
```

1. **Ejecutar cobertura nativa sobre `app/precio.mjs`:** Ves al instante % de líneas, ramas y funciones.
2. **Revisar cobertura de **código nuevo del PR** (diff coverage):** Más útil que exigir subir de golpe todo el código legado.
3. **Guardar reportes solo con retención corta (`retention-days: 7`):** Ahorra espacio de artefactos.

#### Conceptos clave
- **Diff coverage:** Porcentaje de líneas nuevas o modificadas en un Pull Request que están cubiertas por pruebas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
all files | line % | branch % | funcs % (tests 2 pass)
```

**Trampa común:** Medir solo cobertura de líneas ignorando cobertura de ramas (`if`/`else` y casos de error).

**Si algo falla:**
- **Nota:** En Vitest/Jest/JaCoCo/Flutter se usa `--coverage` de forma equivalente.

#### Ejercicio verificable 3
¿Por qué la métrica *diff coverage* (cobertura del código nuevo en un PR) suele ser más práctica que exigir 90 % global en un proyecto legado?

**Respuesta esperada:** Porque garantiza calidad en cada cambio nuevo sin bloquear al equipo obligándolo a reescribir todo el código antiguo de una sola vez

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Fail-Fast: ordenar los checks de más rápido a más lento**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Puertas automáticas de calidad: formato, linter, tipos y tests rápidos** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
El pipeline construye un artefacto distinto para staging y otro para producción, invalidando las pruebas previas.

#### Procedimiento recomendado antes de programar (Puertas automáticas de calidad: formato, linter, tipos y tests rápidos)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Puertas automáticas de calidad: formato, linter, tipos y tests rápidos** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Puertas automáticas de calidad: formato, linter, tipos y tests rápidos** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Puertas automáticas de calidad: formato, linter, tipos y tests rápidos** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Puertas automáticas de calidad: formato, linter, tipos y tests rápidos** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Puertas automáticas de calidad: formato, linter, tipos y tests rápidos** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Puertas automáticas de calidad: formato, linter, tipos y tests rápidos** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 1](/curso/cicd/1) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 3](/curso/cicd/3).
