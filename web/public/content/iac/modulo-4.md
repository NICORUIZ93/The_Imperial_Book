# Módulo 4: Módulos reutilizables y diseño limpio de componentes IaC

> **De dónde venimos:** En el [Módulo 3: for_each y dinámicos](/curso/iac/3) dejaste listo en `~/labs/iac/aurora-infra`: *Generación declarativa de configuraciones para los 3 servicios de Tienda Aurora con for_each*. Seguimos trabajando dentro de **la misma carpeta `~/labs/iac/aurora-infra`** de **Infraestructura Tienda Aurora (aurora-infra)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Módulos reutilizables y diseño limpio de componentes IaC**.

## Aprende construyendo

### Tema 1: Crear tu primer módulo reutilizable (variables, recursos y outputs) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear `modules/servicio-aurora/main.tf` con contrato mínimo claro: No expongas 40 variables inútiles: pon buenos valores por defecto
- nunca configurar bloques `provider {}` con credenciales dentro de un módulo hijo: El módulo raíz pasa los providers
- versionar módulos compartidos con tags git (`?ref=v1.2.0`): Actualizaciones controladas por equipo

> **Antes de empezar:** Un módulo en Terraform es simplemente una carpeta con `main.tf`, `variables.tf` y `outputs.tf` que encapsula una pieza cohesiva de infraestructura.

> **Problema real:** Copiar 300 líneas de red, firewall y permisos cada vez que nace un nuevo microservicio.

> **Modelo mental:** Un módulo IaC es como una función bien diseñada: recibe parámetros validados (`variables.tf`), oculta los detalles repetitivos adentro (`main.tf`) y devuelve solo lo que el llamador necesita (`outputs.tf`).

#### Cómo funciona

```mermaid
flowchart LR
  Root["Raíz aurora-infra"] -->|"module api"| Mod["modules/servicio-aurora"] --> Out["output: ruta_config"]
```

1. **Crear `modules/servicio-aurora/main.tf` con contrato mínimo claro:** No expongas 40 variables inútiles: pon buenos valores por defecto.
2. **Nunca configurar bloques `provider {}` con credenciales dentro de un módulo hijo:** El módulo raíz pasa los providers.
3. **Versionar módulos compartidos con tags Git (`?ref=v1.2.0`):** Actualizaciones controladas por equipo.

#### Glosario del tema
- **Módulo hijo:** Carpeta o repositorio invocado mediante `module "<nombre>" { source = ... }` para reutilizar infraestructura estándar.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura Tienda Aurora (aurora-infra)** · Carpeta única `~/labs/iac/aurora-infra` · Archivo que creas o editas ahora: `modules/servicio-aurora/main.tf` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/iac/aurora-infra`: `locals.tf` · Comando para probarlo: `test -f modules/servicio-aurora/main.tf && echo "Modulo servicio-aurora listo"`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p modules/servicio-aurora
```

**Paso 2 — Escribe `modules/servicio-aurora/main.tf`** dentro de `~/labs/iac/aurora-infra`:

```hcl
variable "nombre" { type = string }
variable "puerto" { type = number }
variable "carpeta_salida" { type = string }

resource "local_file" "manifiesto" {
  filename = "${var.carpeta_salida}/${var.nombre}.json"
  content  = jsonencode({ servicio = var.nombre, puerto = var.puerto })
}

output "archivo" { value = local_file.manifiesto.filename }
```

Ejecuta en tu terminal dentro de `~/labs/iac/aurora-infra`:

```bash
test -f modules/servicio-aurora/main.tf && echo "Modulo servicio-aurora listo"
```

Acabas de crear un módulo limpio, cohesivo y con salida tipada usando `jsonencode`.

> **Salida esperada:**
> ```text
> Modulo servicio-aurora listo
> ```

> **Trampa común:** Envolver un único recurso simple (`aws_s3_bucket`) en un módulo que solo repite sus 20 argumentos sin aportar políticas de seguridad ni valor real.

> **Si algo falla:**
> - **Cuándo crear un módulo:** Cuando agrupes varios recursos con políticas de la empresa (ej. bucket + cifrado + bloqueo público + versionado).

> **Dudas frecuentes:**
> - *¿Un módulo soporta `for_each`?* Sí: `module "servicios" { for_each = var.servicios; source = "./modules/servicio-aurora" ... }`.

#### Ejercicio verificable 1
¿Por qué un módulo hijo reutilizable NO debe declarar configuraciones fijas de `provider` con regiones o credenciales dentro de sí mismo?

**Respuesta esperada:** Porque impediría reutilizar el mismo módulo en distintas regiones o cuentas cloud y rompería su composición desde el módulo raíz

</details>

### Tema 2: Composición de módulos planos vs herencia profunda · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- mantener la profundidad de módulos en 1 o máximo 2 niveles: Máxima claridad
- inyectar dependencias por variables (inversión de dependencias): Cada módulo se prueba de forma aislada
- invocar `modules/servicio-aurora` desde `uso_modulo.tf`: Verificación directa en `aurora-infra`

> **Antes de empezar:** Al igual que en programación, anidar módulos dentro de módulos 4 niveles hacia abajo crea un monstruo rígido imposible de depurar.

> **Problema real:** Un módulo «todo-en-uno» intenta crear VPC + EKS + RDS + DNS juntos, y actualizar un pequeño tag bloquea todo.

> **Modelo mental:** Prefiere **módulos planos y pequeños** compuestos desde la raíz: pasas el `output.vpc_id` del módulo `red` como entrada `var.vpc_id` al módulo `base_datos`.

#### Cómo funciona

```mermaid
flowchart LR
  M1["module red"] -->|"vpc_id"| M2["module base_datos"]
  M1 -->|"subnet_ids"| M3["module servicios"]
```

1. **Mantener la profundidad de módulos en 1 o máximo 2 niveles:** Máxima claridad.
2. **Inyectar dependencias por variables (inversión de dependencias):** Cada módulo se prueba de forma aislada.
3. **Invocar `modules/servicio-aurora` desde `uso_modulo.tf`:** Verificación directa en `aurora-infra`.

#### Glosario del tema
- **Composición plana:** Conectar módulos independientes en la raíz pasando outputs de uno como inputs del siguiente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura Tienda Aurora (aurora-infra)** · Carpeta única `~/labs/iac/aurora-infra` · Archivo que creas o editas ahora: `uso_modulo.tf` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/iac/aurora-infra`: `modules/servicio-aurora/main.tf` · Comando para probarlo: `test -f uso_modulo.tf && echo "Composicion de modulo lista"`.

Asegúrate de estar dentro de `~/labs/iac/aurora-infra` y crea o actualiza `uso_modulo.tf`:

```hcl
module "gateway_aurora" {
  source         = "./modules/servicio-aurora"
  nombre         = "${local.prefijo}-gateway"
  puerto         = 8080
  carpeta_salida = "${path.module}/salida"
}

output "gateway_archivo" {
  value = module.gateway_aurora.archivo
}
```

Ejecuta en tu terminal dentro de `~/labs/iac/aurora-infra`:

```bash
test -f uso_modulo.tf && echo "Composicion de modulo lista"
```

La raíz compone `gateway_aurora` en 6 líneas sin repetir el detalle de `jsonencode` ni nombres de archivo.

> **Salida esperada:**
> ```text
> Composicion de modulo lista
> ```

> **Trampa común:** Meter toda la infraestructura de la empresa (red, clústeres, 15 bases de datos) en un único estado gigante: un `plan` tardará 15 minutos y el radio de fallo será total.

> **Si algo falla:**
> - **Regla de radio de impacto (*blast radius*):** Separa estados independientes para red base, bases de datos y aplicaciones.

> **Dudas frecuentes:**
> - *¿Cómo actualizo el módulo cuando añado uno nuevo?* Ejecutando `terraform init` (descarga o registra la referencia del módulo).

#### Ejercicio verificable 2
¿Por qué es mejor separar tu infraestructura en varios stacks/estados pequeños (red, datos, apps) en vez de meter toda la empresa en un solo estado gigante?

**Respuesta esperada:** Reduce el radio de impacto (blast radius), acelera terraform plan y permite permisos e iteraciones independientes por equipo

</details>

### Tema 3: Módulos comunitarios auditados vs módulos propios · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- fijar versiones exactas o `~>` estrictas en módulos externos: Cero actualizaciones sorpresa
- revisar permisos iam y recursos creados antes de adoptar un módulo público: Seguridad de cadena de suministro
- documentar cada módulo interno con `readme.md` (inputs, outputs, ejemplo): Adopción rápida en el equipo

> **Antes de empezar:** En el Registro oficial (ej. `terraform-aws-modules/vpc/aws`) existen módulos muy maduros, pero jamás debes usar un módulo externo sin fijar versión y revisar su código.

> **Problema real:** Apuntar un módulo a `main` de un repo de GitHub externo introduce cambios inesperados en producción.

> **Modelo mental:** Fija siempre versión exacta (`version = "5.13.0"`) o tag/SHA inmutable en módulos externos, y crea módulos propios cuando necesites estándares internos específicos.

#### Cómo funciona

```mermaid
flowchart LR
  Reg["Registry / Git tag v1.2.0 fijo"] --> Audit["Revisión + versión pineada"] --> Prod["Seguro"]
```

1. **Fijar versiones exactas o `~>` estrictas en módulos externos:** Cero actualizaciones sorpresa.
2. **Revisar permisos IAM y recursos creados antes de adoptar un módulo público:** Seguridad de cadena de suministro.
3. **Documentar cada módulo interno con `README.md` (inputs, outputs, ejemplo):** Adopción rápida en el equipo.

#### Glosario del tema
- **Version pinning:** Fijar versiones exactas o acotadas de providers y módulos para garantizar builds repetibles.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura Tienda Aurora (aurora-infra)** · Carpeta única `~/labs/iac/aurora-infra` · Archivo que creas o editas ahora: `modules/servicio-aurora/README.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/iac/aurora-infra`: `modules/servicio-aurora/main.tf` · Comando para probarlo: `test -f modules/servicio-aurora/README.md && echo "Documentacion modulo lista"`.

Asegúrate de estar dentro de `~/labs/iac/aurora-infra` y crea o actualiza `modules/servicio-aurora/README.md`:

```markdown
# Módulo servicio-aurora
Genera la configuración JSON estandarizada de un microservicio de Tienda Aurora.
- **Inputs:** `nombre`, `puerto`, `carpeta_salida`.
- **Outputs:** `archivo`.
```

Ejecuta en tu terminal dentro de `~/labs/iac/aurora-infra`:

```bash
test -f modules/servicio-aurora/README.md && echo "Documentacion modulo lista"
```

Herramientas como `terraform-docs` incluso generan automáticamente estas tablas de inputs y outputs en cada PR.

> **Salida esperada:**
> ```text
> Documentacion modulo lista
> ```

> **Trampa común:** Referenciar módulos Git por rama (`?ref=main`) en producción.

> **Si algo falla:**
> - **Usa siempre tags inmutables:** `?ref=v1.0.0` o commit SHA completo.

> **Dudas frecuentes:**
> - *¿OpenTofu tiene registro propio?* Sí: `registry.opentofu.org`, compatible con la misma sintaxis.

#### Ejercicio verificable 3
¿Por qué nunca debes referenciar un módulo externo de Git usando `?ref=main` en infraestructura de producción?

**Respuesta esperada:** Porque main es móvil y cualquier commit futuro externo cambiaría tu infraestructura sin previo aviso ni revisión

</details>

> **Hacia dónde vamos:** Ya tienes listo *Módulo reutilizable modules/servicio-aurora consumido desde la raíz de aurora-infra* dentro de `~/labs/iac/aurora-infra`. En el [Módulo 5: Estado remoto y Locking](/curso/iac/5) continuaremos sobre estos mismos archivos para avanzar a **Estado remoto cifrado, bloqueo (locking) y colaboración en equipo**.
