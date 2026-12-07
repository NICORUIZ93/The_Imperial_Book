# Módulo 5: Estado remoto cifrado, bloqueo (locking) y colaboración en equipo

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Estado remoto cifrado, bloqueo (locking) y colaboración en equipo**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Backend remoto cifrado + versionado + State Locking**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Estado remoto cifrado, bloqueo (locking) y colaboración en equipo**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La Infraestructura como Código (IaC) sustituye clics manuales irreproducibles por definiciones versionables, revisables e **idempotentes** respaldadas por un archivo de estado (`state`). El ciclo `plan → review → apply` permite predecir exactamente qué recursos se crearán, modificarán o destruirán antes de tocar producción. En este módulo aplicas exactamente ese principio al trabajar con **Estado remoto cifrado, bloqueo (locking) y colaboración en equipo**.

**Ficha conceptual (las 5 preguntas clave para Estado remoto cifrado, bloqueo (locking) y colaboración en equipo):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Estado remoto cifrado, bloqueo (locking) y colaboración en equipo** dentro de `iac`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Estado remoto cifrado, bloqueo (locking) y colaboración en equipo** en proyectos de iac. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `iac`. |
| **Por qué se aplica aquí** | Porque dominar **Estado remoto cifrado, bloqueo (locking) y colaboración en equipo** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Estado remoto cifrado, bloqueo (locking) y colaboración en equipo**. |


### Tema 1: Backend remoto cifrado + versionado + State Locking · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- activar cifrado en reposo (`encrypt = true`) y versionado de objetos en el bucket de estado: Permite restaurar el estado si algo falla
- activar state locking (`use_lockfile = true` en terraform 1.10+ o tabla dynamodb): Impide ejecuciones concurrentes destructivas
- separar la clave del estado por entorno y capa (`prod/red/terraform.tfstate`): Aislamiento limpio

**Problema real:** Dos pipelines de CI ejecutan `terraform apply` en paralelo y corrompen el estado dejando recursos duplicados huérfanos.

**Modelo mental:** Un **backend remoto con locking** (ej. S3 con cifrado KMS, versionado y `use_lockfile = true` / DynamoDB) guarda el estado en una caja fuerte compartida con un candado que solo deja pasar un `apply` a la vez.

#### Cómo funciona

```mermaid
flowchart LR
  Dev1["Pipeline A"] -->|"Adquiere Lock"| S3["Backend remoto cifrado + versionado"]
  Dev2["Pipeline B"] -.->|"Espera: State Locked"| S3
```

1. **Activar cifrado en reposo (`encrypt = true`) y versionado de objetos en el bucket de estado:** Permite restaurar el estado si algo falla.
2. **Activar State Locking (`use_lockfile = true` en Terraform 1.10+ o tabla DynamoDB):** Impide ejecuciones concurrentes destructivas.
3. **Separar la clave del estado por entorno y capa (`prod/red/terraform.tfstate`):** Aislamiento limpio.

#### Conceptos clave
- **State Locking:** Bloqueo exclusivo automático que impide que dos operaciones de escritura modifiquen el estado simultáneamente.
- **Backend remoto:** Almacén compartido seguro (S3, GCS, Azure Blob, HCP Terraform) donde reside el estado en equipo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/iac/aurora-infra` y crea o actualiza `docs/backend-s3.tf.example`:

```hcl
# Configuración estándar de backend remoto seguro:
# terraform {
#   backend "s3" {
#     bucket       = "aurora-tfstate-prod"
#     key          = "aurora/prod/app/terraform.tfstate"
#     region       = "us-east-1"
#     encrypt      = true
#     use_lockfile = true
#   }
# }
```

Ejecuta en tu terminal dentro de `~/labs/iac/aurora-infra`:

```bash
test -f docs/backend-s3.tf.example && echo "Backend remoto cifrado documentado"
```

Recuerda que el bloque `backend {}` no acepta variables `var.*`; en CI se inyecta con `-backend-config=env/prod.hcl`.

**Salida esperada:**
```text
Backend remoto cifrado documentado
```

> **Trampa común:** Usar `terraform force-unlock` sin confirmar primero que ningún compañero ni pipeline CI sigue corriendo `apply` en ese instante.

**Si algo falla:**
- **Migrar estado local a remoto:** Añade el bloque `backend` y ejecuta `terraform init -migrate-state`.

#### Ejercicio verificable 1
¿Qué incidente crítico impide el mecanismo de *State Locking* en un backend remoto?

**Respuesta esperada:** Que dos desarrolladores o pipelines ejecuten terraform apply simultáneamente corrompiendo el archivo de estado

</details>

### Tema 2: Aislar entornos dev, staging y prod: carpetas separadas vs Workspaces · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear carpetas `envs/dev/` y `envs/prod/` con archivos `terraform.tfvars` claros: Imposible confundir el entorno activo
- mantener `prod` idealmente en su propia cuenta cloud aislada: Máximo aislamiento de seguridad y facturación
- reservar `workspaces` solo para entornos efímeros temporales de pr: Cada herramienta en su mejor caso

**Problema real:** Alguien olvida en qué `workspace` estaba parado y ejecuta `terraform destroy` sobre `prod` creyendo estar en `dev`.

**Modelo mental:** Para entornos críticos (`dev`, `staging`, `prod`), **carpetas separadas** (con backends y cuentas cloud separadas) compartiendo los mismos `modules/` son mucho más seguras y legibles que los workspaces.

#### Cómo funciona

```mermaid
flowchart LR
  Mod["modules/ (código único)"] --> Dev["envs/dev (estado propio)"]
  Mod --> Prod["envs/prod (estado y cuenta propia)"]
```

1. **Crear carpetas `envs/dev/` y `envs/prod/` con archivos `terraform.tfvars` claros:** Imposible confundir el entorno activo.
2. **Mantener `prod` idealmente en su propia cuenta cloud aislada:** Máximo aislamiento de seguridad y facturación.
3. **Reservar `workspaces` solo para entornos efímeros temporales de PR:** Cada herramienta en su mejor caso.

#### Conceptos clave
- **Aislamiento por directorio:** Separar cada entorno en su propia carpeta raíz con estado independiente llamando a los mismos módulos versionados.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p envs/dev envs/prod
```

**Paso 2 — Escribe `envs/prod/prod.tfvars`** dentro de `~/labs/iac/aurora-infra`:

```hcl
entorno  = "prod"
proyecto = "aurora"
```

Ejecuta en tu terminal dentro de `~/labs/iac/aurora-infra`:

```bash
test -f envs/prod/prod.tfvars && echo "Variables de entorno prod listas"
```

Mantener un `dev.tfvars` y `prod.tfvars` explícitos hace obvio qué parámetros cambian entre ambientes.

**Salida esperada:**
```text
Variables de entorno prod listas
```

> **Trampa común:** Cambiar de `workspace` en la misma carpeta y correr `destroy` pensando que estabas en `dev`.

**Si algo falla:**
- **Buena práctica adicional:** En `envs/dev/` creas también `dev.tfvars` con `entorno = "dev"`.

#### Ejercicio verificable 2
¿Por qué muchos equipos prefieren carpetas separadas (`envs/dev`, `envs/prod`) con estados independientes frente a usar `terraform workspace` para producción?

**Respuesta esperada:** Porque hacen explícito el entorno activo evitando errores humanos y permiten aislar cuentas cloud, backends y versiones de módulos

</details>

### Tema 3: Revisión de planes en Pull Requests (CI/CD para IaC) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- ejecutar `fmt -check`, `validate` y `plan` en cada pr: Detecta cambios destructivos antes del merge
- usar oidc (github -> aws/gcp) en vez de access keys estáticas: Cero llaves permanentes que rotar
- bloquear merges si hay `-/+ replace` no justificado en bases de datos: Revisión obligatoria

**Problema real:** Un desarrollador aplica cambios locales desde una rama no mergeada y el repo de Git deja de reflejar producción.

**Modelo mental:** PR = `fmt` + `validate` + `plan` (visible para revisores); Merge a `main` = `apply` auditado con credenciales OIDC de vida corta.

#### Cómo funciona

```mermaid
flowchart LR
  PR["Pull Request"] --> Plan["CI comenta terraform plan"] --> Approve["Revisión humana"] --> Merge["Merge main -> CI ejecuta apply"]
```

1. **Ejecutar `fmt -check`, `validate` y `plan` en cada PR:** Detecta cambios destructivos antes del merge.
2. **Usar OIDC (GitHub -> AWS/GCP) en vez de Access Keys estáticas:** Cero llaves permanentes que rotar.
3. **Bloquear merges si hay `-/+ replace` no justificado en bases de datos:** Revisión obligatoria.

#### Conceptos clave
- **OIDC en CI:** Autenticación federada con tokens efímeros de minutos entre GitHub Actions y tu proveedor cloud sin guardar claves estáticas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p .github/workflows
```

**Paso 2 — Escribe `.github/workflows/iac-ci.yml`** dentro de `~/labs/iac/aurora-infra`:

```yaml
name: Aurora IaC CI
on: [pull_request]
jobs:
  validar:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: opentofu/setup-opentofu@v1
      - run: tofu fmt -check -recursive
      - run: tofu init -backend=false
      - run: tofu validate
```

Ejecuta en tu terminal dentro de `~/labs/iac/aurora-infra`:

```bash
test -f .github/workflows/iac-ci.yml && echo "Workflow IaC CI listo"
```

`init -backend=false` + `validate` valida toda la sintaxis y tipos de tus archivos `.tf` en segundos sin credenciales cloud.

**Salida esperada:**
```text
Workflow IaC CI listo
```

**Trampa común:** Aplicar cambios a producción desde portátiles personales saltándose los PRs.

**Si algo falla:**
- **Herramientas dedicadas de GitOps para IaC:** Atlantis, Spacelift o Terraform Cloud automatizan comentarios de `plan` y locks por PR.

#### Ejercicio verificable 3
¿Por qué es mejor ejecutar `terraform apply` a producción desde un pipeline CI tras aprobar un PR en lugar de hacerlo desde el portátil de un desarrollador?

**Respuesta esperada:** Garantiza que todo cambio fue revisado en Git, evita conflictos de estado y usa credenciales auditadas de vida corta

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Backend remoto cifrado + versionado + State Locking**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Estado remoto cifrado, bloqueo (locking) y colaboración en equipo** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Se ejecuta `terraform apply` en producción sin revisar primero el `terraform plan` y se destruye y recrea la base de datos por un cambio de nombre.

#### Procedimiento recomendado antes de programar (Estado remoto cifrado, bloqueo (locking) y colaboración en equipo)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Estado remoto cifrado, bloqueo (locking) y colaboración en equipo** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Estado remoto cifrado, bloqueo (locking) y colaboración en equipo** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La Infraestructura como Código (IaC) mantiene un archivo de estado (`state`) para calcular el *diff* declarativo (`plan` → `apply`), garantizando idempotencia: ejecutar el mismo código múltiples veces converge al mismo estado sin duplicar recursos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta `terraform plan` tras aplicar y confirma `No changes. Infrastructure is up-to-date`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Estado remoto cifrado, bloqueo (locking) y colaboración en equipo** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Estado remoto cifrado, bloqueo (locking) y colaboración en equipo** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La Infraestructura como Código (IaC) mantiene un archivo de estado (`state`) para calcular el *diff* declarativo (`plan` → `apply`), garantizando idempotencia: ejecutar el mismo código múltiples veces converge al mismo estado sin duplicar recursos.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta `terraform plan` tras aplicar y confirma `No changes. Infrastructure is up-to-date`.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Estado remoto cifrado, bloqueo (locking) y colaboración en equipo** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Estado remoto cifrado, bloqueo (locking) y colaboración en equipo** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La Infraestructura como Código (IaC) mantiene un archivo de estado (`state`) para calcular el *diff* declarativo (`plan` → `apply`), garantizando idempotencia: ejecutar el mismo código múltiples veces converge al mismo estado sin duplicar recursos.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta `terraform plan` tras aplicar y confirma `No changes. Infrastructure is up-to-date`.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 4](/curso/iac/4) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 6](/curso/iac/6).
