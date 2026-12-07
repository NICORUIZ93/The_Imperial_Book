# Módulo 7: Workflows reutilizables, runners seguros y CI en monorepos

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Workflows reutilizables, runners seguros y CI en monorepos**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Workflows reutilizables (workflow_call) y Composite Actions**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Workflows reutilizables, runners seguros y CI en monorepos**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Integración Continua (CI) y Entrega/Despliegue Continuo (CD) automatizan compilación, pruebas y empaquetado de artefactos **inmutables** ante cada cambio de código. El principio clave es «construir una sola vez, promover el mismo artefacto» entre entornos cambiando únicamente configuración externa e inyectando secretos de forma segura. En este módulo aplicas exactamente ese principio al trabajar con **Workflows reutilizables, runners seguros y CI en monorepos**.

**Ficha conceptual (las 5 preguntas clave para Workflows reutilizables, runners seguros y CI en monorepos):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Workflows reutilizables, runners seguros y CI en monorepos** dentro de `cicd`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Workflows reutilizables, runners seguros y CI en monorepos** en proyectos de cicd. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `cicd`. |
| **Por qué se aplica aquí** | Porque dominar **Workflows reutilizables, runners seguros y CI en monorepos** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Workflows reutilizables, runners seguros y CI en monorepos**. |


### Tema 1: Workflows reutilizables (workflow_call) y Composite Actions · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear `.github/workflows/reusable-node.yml` aceptando `inputs.node-version`: Reutilizable en cualquier proyecto Node
- versionar tus workflows reutilizables con tags semver (`@v1`): Evita romper 15 repositorios de golpe al editar la plantilla
- usar composite actions cuando solo quieras compartir un grupo de `steps` dentro de un job: Menos sobrecarga que un job entero

**Problema real:** Cada microservicio tiene un `ci.yml` distinto, algunos sin escaneo de secretos ni timeout.

**Modelo mental:** Un **Reusable Workflow** (`on: workflow_call`) centraliza la plantilla estándar en un solo lugar versionado (`@v1`); cada microservicio la invoca en 6 líneas.

#### Cómo funciona

```mermaid
flowchart LR
  R1["catalogo-service"] -->|"uses: reusable-node.yml@v1"| Tpl["Plantilla central CI"]
  R2["pedidos-service"] -->|"uses: reusable-node.yml@v1"| Tpl
```

1. **Crear `.github/workflows/reusable-node.yml` aceptando `inputs.node-version`:** Reutilizable en cualquier proyecto Node.
2. **Versionar tus workflows reutilizables con tags SemVer (`@v1`):** Evita romper 15 repositorios de golpe al editar la plantilla.
3. **Usar Composite Actions cuando solo quieras compartir un grupo de `steps` dentro de un job:** Menos sobrecarga que un job entero.

#### Conceptos clave
- **Reusable Workflow (`workflow_call`):** Workflow centralizado invocable desde otros workflows mediante `uses:`.
- **Composite Action:** Secuencia reutilizable de pasos (`steps`) empaquetada en un `action.yml`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/cicd/aurora-ci` y crea o actualiza `.github/workflows/reusable-node.yml`:

```yaml
name: Reusable Node Quality
on:
  workflow_call:
    inputs:
      node-version:
        required: false
        type: string
        default: "22"
jobs:
  calidad:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: ${{ inputs.node-version }}
      - run: bash scripts/puerta_calidad.sh
```

Ejecuta en tu terminal dentro de `~/labs/cicd/aurora-ci`:

```bash
test -f .github/workflows/reusable-node.yml && echo "Workflow reutilizable listo"
```

Una sola plantilla mantenida por plataforma eleva la calidad de decenas de servicios a la vez.

**Salida esperada:**
```text
Workflow reutilizable listo
```

> **Trampa común:** Usar `secrets: inherit` indiscriminadamente al invocar workflows reutilizables de terceros: pasa solo los secretos exactos necesarios.

**Si algo falla:**
- **Nota:** Los inputs tipados (`type: string|boolean|number`) validan las llamadas automáticamente.

#### Ejercicio verificable 1
¿Por qué debes versionar un workflow reutilizable corporativo con tags (`@v1`) en lugar de que 20 repos apunten a `@main`?

**Respuesta esperada:** Para poder evolucionar o hacer cambios importantes en el pipeline sin romper simultáneamente los 20 repositorios consumidores

</details>

### Tema 2: CI rápido en Monorepos: pruebas afectadas (affected) y caché compartida · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- detectar carpetas afectadas comparando contra `origin/main`: Ahorra minutos valiosos en cada PR
- ejecutar todo el monorepo cuando cambia una librería compartida (`packages/core`) o configuración raíz: Garantiza cero regresiones ocultas
- usar caché remota de compilación cuando el equipo supere 10 personas: Lo que compiló un compañero se reutiliza en CI

**Problema real:** El tiempo de CI en un monorepo escala linealmente hasta tardar 40 minutos por PR.

**Modelo mental:** Filtrar por rutas afectadas (`git diff --name-only origin/main...HEAD`) o usar gestores con grafo de tareas (Nx, Turborepo, Bazel, Gradle Build Cache) corre solo lo afectado y restaura lo demás de caché remota.

#### Cómo funciona

```mermaid
flowchart LR
  Diff["Solo cambió web/"] --> Graph["Grafo de dependencias"] --> Run["Corre solo web/ (salta api/ y mobile/)"]
```

1. **Detectar carpetas afectadas comparando contra `origin/main`:** Ahorra minutos valiosos en cada PR.
2. **Ejecutar todo el monorepo cuando cambia una librería compartida (`packages/core`) o configuración raíz:** Garantiza cero regresiones ocultas.
3. **Usar caché remota de compilación cuando el equipo supere 10 personas:** Lo que compiló un compañero se reutiliza en CI.

#### Conceptos clave
- **Affected testing:** Ejecución selectiva en CI únicamente de los paquetes modificados y aquellos que dependen de ellos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/cicd/aurora-ci` y crea o actualiza `docs/monorepo-ci.md`:

```markdown
# Reglas de CI eficiente en Monorepos
1. Si cambia un archivo raíz o librería compartida -> ejecutar toda la suite.
2. Si cambia un solo servicio -> ejecutar solo ese servicio y sus dependientes.
3. Usar caché remota (Turborepo/Nx/Gradle Cache) para evitar trabajo duplicado.
```

Ejecuta en tu terminal dentro de `~/labs/cicd/aurora-ci`:

```bash
test -f docs/monorepo-ci.md && echo "Guia monorepo CI lista"
```

Así un monorepo grande conserva tiempos de PR por debajo de 5 minutos.

**Salida esperada:**
```text
Guia monorepo CI lista
```

> **Trampa común:** Omitir las pruebas de los servicios dependientes cuando cambia un contrato compartido en `packages/contracts/`.

**Si algo falla:**
- **Recuerda:** Para calcular `git diff` contra `main` en GitHub Actions necesitas `fetch-depth: 0` en `actions/checkout`.

#### Ejercicio verificable 2
En un monorepo, si un PR modifica una librería compartida `packages/contracts`, ¿qué proyectos debe probar el pipeline de CI?

**Respuesta esperada:** Tanto packages/contracts como todos los servicios y aplicaciones que dependen de ella

</details>

### Tema 3: Runners gestionados vs Self-Hosted Runners seguros (efímeros) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- preferir runners gestionados en la nube por defecto: Cero mantenimiento y aislamiento limpio por VM
- si necesitas red privada, usar runners efímeros autoescalados en kubernetes (arc) o vms efímeras: Nunca servidores persistentes compartidos
- prohibir estrictamente self-hosted runners en repositorios públicos: Regla oficial de seguridad de GitHub

**Problema real:** Un runner self-hosted persistente conserva archivos, cachés y tokens de un job anterior que lee el siguiente job.

**Modelo mental:** Reglas de seguridad para self-hosted runners: **1) Efímeros** (`--ephemeral`: se destruyen tras 1 solo job, ej. Actions Runner Controller en K8s), **2) JAMÁS en repositorios públicos** (cualquiera con un fork podría correr código en tu red privada).

#### Cómo funciona

```mermaid
flowchart LR
  Job["1 Job CI"] --> Pod["Runner efímero K8s (ARC)"] --> Del["Pod destruido al terminar (0 residuos)"]
```

1. **Preferir runners gestionados en la nube por defecto:** Cero mantenimiento y aislamiento limpio por VM.
2. **Si necesitas red privada, usar runners efímeros autoescalados en Kubernetes (ARC) o VMs efímeras:** Nunca servidores persistentes compartidos.
3. **Prohibir estrictamente self-hosted runners en repositorios públicos:** Regla oficial de seguridad de GitHub.

#### Conceptos clave
- **Runner efímero:** Runner CI que ejecuta exactamente un job y se destruye por completo para evitar persistencia de código malicioso o secretos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/cicd/aurora-ci` y crea o actualiza `docs/runners-seguros.md`:

```markdown
# Seguridad de Runners CI/CD
- Usar runners gestionados siempre que sea posible.
- Self-hosted: estrictamente **efímeros** (ARC en K8s) y **solo en repositorios privados**.
- Restringir salida de red (egress) desde runners con acceso a producción.
```

Ejecuta en tu terminal dentro de `~/labs/cicd/aurora-ci`:

```bash
test -f docs/runners-seguros.md && echo "Guia runners seguros lista"
```

Conocer los riesgos de self-hosted runners te evita uno de los errores más graves en infraestructura CI.

**Salida esperada:**
```text
Guia runners seguros lista
```

**Trampa común:** Conectar un servidor de oficina con acceso a tu base de datos interna como self-hosted runner de un repositorio público.

**Si algo falla:**
- **Alternativa más simple:** En GitOps (Argo CD), el runner público de GitHub solo sube la imagen a GHCR y NO necesita entrar jamás a tu red privada.

#### Ejercicio verificable 3
¿Por qué nunca debes conectar un *self-hosted runner* con acceso a tu red privada a un repositorio público de GitHub?

**Respuesta esperada:** Porque cualquier persona externa podría abrir un Pull Request y ejecutar código arbitrario dentro de tu red privada

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Workflows reutilizables (workflow_call) y Composite Actions**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Workflows reutilizables, runners seguros y CI en monorepos** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un secreto de despliegue (API key o token SSH) aparece escrito en texto plano dentro del archivo `.github/workflows/*.yml` en lugar de `secrets.*`.

#### Procedimiento recomendado antes de programar (Workflows reutilizables, runners seguros y CI en monorepos)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Workflows reutilizables, runners seguros y CI en monorepos** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Workflows reutilizables, runners seguros y CI en monorepos** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Un pipeline CI/CD confiable ejecuta etapas rápidas primero (*lint* → unit tests → build → integración → despliegue), cachea dependencias deterministas y usa estrategias *blue-green* o *canary* para revertir en segundos ante degradación.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Comprueba que el pipeline falle en rojo si un test o chequeo falla y que el artefacto generado sea reproducible.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Workflows reutilizables, runners seguros y CI en monorepos** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Workflows reutilizables, runners seguros y CI en monorepos** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Un pipeline CI/CD confiable ejecuta etapas rápidas primero (*lint* → unit tests → build → integración → despliegue), cachea dependencias deterministas y usa estrategias *blue-green* o *canary* para revertir en segundos ante degradación.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba que el pipeline falle en rojo si un test o chequeo falla y que el artefacto generado sea reproducible.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Workflows reutilizables, runners seguros y CI en monorepos** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Workflows reutilizables, runners seguros y CI en monorepos** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Un pipeline CI/CD confiable ejecuta etapas rápidas primero (*lint* → unit tests → build → integración → despliegue), cachea dependencias deterministas y usa estrategias *blue-green* o *canary* para revertir en segundos ante degradación.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Comprueba que el pipeline falle en rojo si un test o chequeo falla y que el artefacto generado sea reproducible.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 6](/curso/cicd/6) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 8](/curso/cicd/8).
