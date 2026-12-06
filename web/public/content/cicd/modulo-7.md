# Módulo 7: Workflows reutilizables, runners seguros y CI en monorepos

> **De dónde venimos:** En el [Módulo 6: Estrategias de despliegue](/curso/cicd/6) dejaste listo en `~/labs/cicd/aurora-ci`: *Diseño y verificación de humo post-despliegue con rollback automático*. Seguimos trabajando dentro de **la misma carpeta `~/labs/cicd/aurora-ci`** de **Pipeline Tienda Aurora (aurora-ci)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Workflows reutilizables, runners seguros y CI en monorepos**.

## Aprende construyendo

### Tema 1: Workflows reutilizables (workflow_call) y Composite Actions · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear `.github/workflows/reusable-node.yml` aceptando `inputs.node-version`: Reutilizable en cualquier proyecto Node
- versionar tus workflows reutilizables con tags semver (`@v1`): Evita romper 15 repositorios de golpe al editar la plantilla
- usar composite actions cuando solo quieras compartir un grupo de `steps` dentro de un job: Menos sobrecarga que un job entero

> **Antes de empezar:** Cuando tu empresa tiene 15 microservicios, copiar el mismo archivo `ci.yml` en 15 repos significa editar 15 archivos cada vez que actualizas Node o Trivy.

> **Problema real:** Cada microservicio tiene un `ci.yml` distinto, algunos sin escaneo de secretos ni timeout.

> **Modelo mental:** Un **Reusable Workflow** (`on: workflow_call`) centraliza la plantilla estándar en un solo lugar versionado (`@v1`); cada microservicio la invoca en 6 líneas.

#### Cómo funciona

```mermaid
flowchart LR
  R1["catalogo-service"] -->|"uses: reusable-node.yml@v1"| Tpl["Plantilla central CI"]
  R2["pedidos-service"] -->|"uses: reusable-node.yml@v1"| Tpl
```

1. **Crear `.github/workflows/reusable-node.yml` aceptando `inputs.node-version`:** Reutilizable en cualquier proyecto Node.
2. **Versionar tus workflows reutilizables con tags SemVer (`@v1`):** Evita romper 15 repositorios de golpe al editar la plantilla.
3. **Usar Composite Actions cuando solo quieras compartir un grupo de `steps` dentro de un job:** Menos sobrecarga que un job entero.

#### Glosario del tema
- **Reusable Workflow (`workflow_call`):** Workflow centralizado invocable desde otros workflows mediante `uses:`.
- **Composite Action:** Secuencia reutilizable de pasos (`steps`) empaquetada en un `action.yml`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline Tienda Aurora (aurora-ci)** · Carpeta única `~/labs/cicd/aurora-ci` · Archivo que creas o editas ahora: `.github/workflows/reusable-node.yml` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/cicd/aurora-ci`: `scripts/puerta_calidad.sh`, `.github/workflows/` · Comando para probarlo: `test -f .github/workflows/reusable-node.yml && echo "Workflow reutilizable listo"`.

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

> **Salida esperada:**
> ```text
> Workflow reutilizable listo
> ```

> **Trampa común:** Usar `secrets: inherit` indiscriminadamente al invocar workflows reutilizables de terceros: pasa solo los secretos exactos necesarios.

> **Si algo falla:**
> - **Nota:** Los inputs tipados (`type: string|boolean|number`) validan las llamadas automáticamente.

> **Dudas frecuentes:**
> - *¿Dónde viven las plantillas en una organización?* Normalmente en un repo dedicado `.github` o `platform-workflows` con tags `@v1`, `@v2`.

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

> **Antes de empezar:** En un monorepo con 10 proyectos, correr los tests de los 10 proyectos cuando solo editaste `web/` desperdicia el 90 % del tiempo.

> **Problema real:** El tiempo de CI en un monorepo escala linealmente hasta tardar 40 minutos por PR.

> **Modelo mental:** Filtrar por rutas afectadas (`git diff --name-only origin/main...HEAD`) o usar gestores con grafo de tareas (Nx, Turborepo, Bazel, Gradle Build Cache) corre solo lo afectado y restaura lo demás de caché remota.

#### Cómo funciona

```mermaid
flowchart LR
  Diff["Solo cambió web/"] --> Graph["Grafo de dependencias"] --> Run["Corre solo web/ (salta api/ y mobile/)"]
```

1. **Detectar carpetas afectadas comparando contra `origin/main`:** Ahorra minutos valiosos en cada PR.
2. **Ejecutar todo el monorepo cuando cambia una librería compartida (`packages/core`) o configuración raíz:** Garantiza cero regresiones ocultas.
3. **Usar caché remota de compilación cuando el equipo supere 10 personas:** Lo que compiló un compañero se reutiliza en CI.

#### Glosario del tema
- **Affected testing:** Ejecución selectiva en CI únicamente de los paquetes modificados y aquellos que dependen de ellos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline Tienda Aurora (aurora-ci)** · Carpeta única `~/labs/cicd/aurora-ci` · Archivo que creas o editas ahora: `docs/monorepo-ci.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/cicd/aurora-ci`: `docs/cache-ci.md` · Comando para probarlo: `test -f docs/monorepo-ci.md && echo "Guia monorepo CI lista"`.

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

> **Salida esperada:**
> ```text
> Guia monorepo CI lista
> ```

> **Trampa común:** Omitir las pruebas de los servicios dependientes cuando cambia un contrato compartido en `packages/contracts/`.

> **Si algo falla:**
> - **Recuerda:** Para calcular `git diff` contra `main` en GitHub Actions necesitas `fetch-depth: 0` en `actions/checkout`.

> **Dudas frecuentes:**
> - *¿Qué herramientas lideran monorepos JS/TS y JVM?* Turborepo/Nx para JS/TS; Gradle Build Cache / Bazel para JVM y políglota.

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

> **Antes de empezar:** A veces necesitas acceder a una red privada o usar GPUs/hardware propio mediante *self-hosted runners*. Pero operarlos mal abre un agujero enorme de seguridad.

> **Problema real:** Un runner self-hosted persistente conserva archivos, cachés y tokens de un job anterior que lee el siguiente job.

> **Modelo mental:** Reglas de seguridad para self-hosted runners: **1) Efímeros** (`--ephemeral`: se destruyen tras 1 solo job, ej. Actions Runner Controller en K8s), **2) JAMÁS en repositorios públicos** (cualquiera con un fork podría correr código en tu red privada).

#### Cómo funciona

```mermaid
flowchart LR
  Job["1 Job CI"] --> Pod["Runner efímero K8s (ARC)"] --> Del["Pod destruido al terminar (0 residuos)"]
```

1. **Preferir runners gestionados en la nube por defecto:** Cero mantenimiento y aislamiento limpio por VM.
2. **Si necesitas red privada, usar runners efímeros autoescalados en Kubernetes (ARC) o VMs efímeras:** Nunca servidores persistentes compartidos.
3. **Prohibir estrictamente self-hosted runners en repositorios públicos:** Regla oficial de seguridad de GitHub.

#### Glosario del tema
- **Runner efímero:** Runner CI que ejecuta exactamente un job y se destruye por completo para evitar persistencia de código malicioso o secretos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline Tienda Aurora (aurora-ci)** · Carpeta única `~/labs/cicd/aurora-ci` · Archivo que creas o editas ahora: `docs/runners-seguros.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/cicd/aurora-ci`: `docs/hardening-workflows.md` · Comando para probarlo: `test -f docs/runners-seguros.md && echo "Guia runners seguros lista"`.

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

> **Salida esperada:**
> ```text
> Guia runners seguros lista
> ```

> **Trampa común:** Conectar un servidor de oficina con acceso a tu base de datos interna como self-hosted runner de un repositorio público.

> **Si algo falla:**
> - **Alternativa más simple:** En GitOps (Argo CD), el runner público de GitHub solo sube la imagen a GHCR y NO necesita entrar jamás a tu red privada.

> **Dudas frecuentes:**
> - *¿Qué es ARC?* *Actions Runner Controller*, el operador oficial de GitHub para correr runners efímeros escalables en Kubernetes.

#### Ejercicio verificable 3
¿Por qué nunca debes conectar un *self-hosted runner* con acceso a tu red privada a un repositorio público de GitHub?

**Respuesta esperada:** Porque cualquier persona externa podría abrir un Pull Request y ejecutar código arbitrario dentro de tu red privada

</details>

> **Hacia dónde vamos:** Ya tienes listo *Workflow reutilizable .github/workflows/reusable-node.yml y guía de escala* dentro de `~/labs/cicd/aurora-ci`. En el [Módulo 8: Métricas DORA y Optimización](/curso/cicd/8) continuaremos sobre estos mismos archivos para avanzar a **Métricas DORA, auditoría de pipelines y optimización continua**.
