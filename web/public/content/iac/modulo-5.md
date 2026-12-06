# Módulo 5: Estado remoto cifrado, bloqueo (locking) y colaboración en equipo

> **De dónde venimos:** En el [Módulo 4: Módulos IaC](/curso/iac/4) dejaste listo en `~/labs/iac/aurora-infra`: *Módulo reutilizable modules/servicio-aurora consumido desde la raíz de aurora-infra*. Seguimos trabajando dentro de **la misma carpeta `~/labs/iac/aurora-infra`** de **Infraestructura Tienda Aurora (aurora-infra)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Estado remoto cifrado, bloqueo (locking) y colaboración en equipo**.

## Aprende construyendo

### Tema 1: Backend remoto cifrado + versionado + State Locking · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- activar cifrado en reposo (`encrypt = true`) y versionado de objetos en el bucket de estado: Permite restaurar el estado si algo falla
- activar state locking (`use_lockfile = true` en terraform 1.10+ o tabla dynamodb): Impide ejecuciones concurrentes destructivas
- separar la clave del estado por entorno y capa (`prod/red/terraform.tfstate`): Aislamiento limpio

> **Antes de empezar:** Si el `terraform.tfstate` vive en tu portátil, tu compañera no puede correr `apply`; y si ambos corren `apply` al mismo segundo sin bloqueo, corrompen el estado.

> **Problema real:** Dos pipelines de CI ejecutan `terraform apply` en paralelo y corrompen el estado dejando recursos duplicados huérfanos.

> **Modelo mental:** Un **backend remoto con locking** (ej. S3 con cifrado KMS, versionado y `use_lockfile = true` / DynamoDB) guarda el estado en una caja fuerte compartida con un candado que solo deja pasar un `apply` a la vez.

#### Cómo funciona

```mermaid
flowchart LR
  Dev1["Pipeline A"] -->|"Adquiere Lock"| S3["Backend remoto cifrado + versionado"]
  Dev2["Pipeline B"] -.->|"Espera: State Locked"| S3
```

1. **Activar cifrado en reposo (`encrypt = true`) y versionado de objetos en el bucket de estado:** Permite restaurar el estado si algo falla.
2. **Activar State Locking (`use_lockfile = true` en Terraform 1.10+ o tabla DynamoDB):** Impide ejecuciones concurrentes destructivas.
3. **Separar la clave del estado por entorno y capa (`prod/red/terraform.tfstate`):** Aislamiento limpio.

#### Glosario del tema
- **State Locking:** Bloqueo exclusivo automático que impide que dos operaciones de escritura modifiquen el estado simultáneamente.
- **Backend remoto:** Almacén compartido seguro (S3, GCS, Azure Blob, HCP Terraform) donde reside el estado en equipo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura Tienda Aurora (aurora-infra)** · Carpeta única `~/labs/iac/aurora-infra` · Archivo que creas o editas ahora: `docs/backend-s3.tf.example` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/iac/aurora-infra`: `main.tf` · Comando para probarlo: `test -f docs/backend-s3.tf.example && echo "Backend remoto cifrado documentado"`.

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

> **Salida esperada:**
> ```text
> Backend remoto cifrado documentado
> ```

> **Trampa común:** Usar `terraform force-unlock` sin confirmar primero que ningún compañero ni pipeline CI sigue corriendo `apply` en ese instante.

> **Si algo falla:**
> - **Migrar estado local a remoto:** Añade el bloque `backend` y ejecuta `terraform init -migrate-state`.

> **Dudas frecuentes:**
> - *¿Debo activar versionado en el bucket del estado?* Obligatorio: es tu botón de deshacer si el estado se corrompe.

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

> **Antes de empezar:** Un error en `dev` jamás debe poder tocar `prod`. Existen dos formas de separar entornos: directorios independientes (`envs/dev`, `envs/prod`) o `terraform workspace`.

> **Problema real:** Alguien olvida en qué `workspace` estaba parado y ejecuta `terraform destroy` sobre `prod` creyendo estar en `dev`.

> **Modelo mental:** Para entornos críticos (`dev`, `staging`, `prod`), **carpetas separadas** (con backends y cuentas cloud separadas) compartiendo los mismos `modules/` son mucho más seguras y legibles que los workspaces.

#### Cómo funciona

```mermaid
flowchart LR
  Mod["modules/ (código único)"] --> Dev["envs/dev (estado propio)"]
  Mod --> Prod["envs/prod (estado y cuenta propia)"]
```

1. **Crear carpetas `envs/dev/` y `envs/prod/` con archivos `terraform.tfvars` claros:** Imposible confundir el entorno activo.
2. **Mantener `prod` idealmente en su propia cuenta cloud aislada:** Máximo aislamiento de seguridad y facturación.
3. **Reservar `workspaces` solo para entornos efímeros temporales de PR:** Cada herramienta en su mejor caso.

#### Glosario del tema
- **Aislamiento por directorio:** Separar cada entorno en su propia carpeta raíz con estado independiente llamando a los mismos módulos versionados.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura Tienda Aurora (aurora-infra)** · Carpeta única `~/labs/iac/aurora-infra` · Archivo que creas o editas ahora: `envs/prod/prod.tfvars` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/iac/aurora-infra`: `variables.tf` · Comando para probarlo: `test -f envs/prod/prod.tfvars && echo "Variables de entorno prod listas"`.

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

> **Salida esperada:**
> ```text
> Variables de entorno prod listas
> ```

> **Trampa común:** Cambiar de `workspace` en la misma carpeta y correr `destroy` pensando que estabas en `dev`.

> **Si algo falla:**
> - **Buena práctica adicional:** En `envs/dev/` creas también `dev.tfvars` con `entorno = "dev"`.

> **Dudas frecuentes:**
> - *¿Qué hace Terragrunt?* Es un wrapper popular que reduce repetición de configuración de backends entre muchas carpetas de entornos.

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

> **Antes de empezar:** En IaC profesional, nadie corre `terraform apply` a producción desde su portátil: el PR ejecuta `terraform plan` y pega el resumen en el comentario del PR; solo al aprobar y hacer merge a `main`, CI ejecuta `apply`.

> **Problema real:** Un desarrollador aplica cambios locales desde una rama no mergeada y el repo de Git deja de reflejar producción.

> **Modelo mental:** PR = `fmt` + `validate` + `plan` (visible para revisores); Merge a `main` = `apply` auditado con credenciales OIDC de vida corta.

#### Cómo funciona

```mermaid
flowchart LR
  PR["Pull Request"] --> Plan["CI comenta terraform plan"] --> Approve["Revisión humana"] --> Merge["Merge main -> CI ejecuta apply"]
```

1. **Ejecutar `fmt -check`, `validate` y `plan` en cada PR:** Detecta cambios destructivos antes del merge.
2. **Usar OIDC (GitHub -> AWS/GCP) en vez de Access Keys estáticas:** Cero llaves permanentes que rotar.
3. **Bloquear merges si hay `-/+ replace` no justificado en bases de datos:** Revisión obligatoria.

#### Glosario del tema
- **OIDC en CI:** Autenticación federada con tokens efímeros de minutos entre GitHub Actions y tu proveedor cloud sin guardar claves estáticas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura Tienda Aurora (aurora-infra)** · Carpeta única `~/labs/iac/aurora-infra` · Archivo que creas o editas ahora: `.github/workflows/iac-ci.yml` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/iac/aurora-infra`: `main.tf` · Comando para probarlo: `test -f .github/workflows/iac-ci.yml && echo "Workflow IaC CI listo"`.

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

> **Salida esperada:**
> ```text
> Workflow IaC CI listo
> ```

> **Trampa común:** Aplicar cambios a producción desde portátiles personales saltándose los PRs.

> **Si algo falla:**
> - **Herramientas dedicadas de GitOps para IaC:** Atlantis, Spacelift o Terraform Cloud automatizan comentarios de `plan` y locks por PR.

> **Dudas frecuentes:**
> - *¿Debo correr `apply` automático en `dev` y con aprobación manual en `prod`?* Exactamente: es el equilibrio ideal entre velocidad y seguridad.

#### Ejercicio verificable 3
¿Por qué es mejor ejecutar `terraform apply` a producción desde un pipeline CI tras aprobar un PR en lugar de hacerlo desde el portátil de un desarrollador?

**Respuesta esperada:** Garantiza que todo cambio fue revisado en Git, evita conflictos de estado y usa credenciales auditadas de vida corta

</details>

> **Hacia dónde vamos:** Ya tienes listo *Plantilla de backend remoto cifrado con locking y separación de entornos dev/prod* dentro de `~/labs/iac/aurora-infra`. En el [Módulo 6: Redes VPC en IaC](/curso/iac/6) continuaremos sobre estos mismos archivos para avanzar a **Redes en la nube como código: VPC, subredes públicas/privadas y Security Groups**.
