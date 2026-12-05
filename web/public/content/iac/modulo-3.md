# Módulo 3: Módulos reutilizables, `for_each` y validaciones

> **Tu punto de partida real:** Ya sabes dividir proyectos por capas con estado remoto. El siguiente obstáculo aparece cuando necesitas diez colas o cinco buckets parecidos entre `dev`, `staging` y `prod`: copiar y pegar bloques `resource` vuelve el código inmantenible. Aquí aprendes a escribir **módulos reutilizables**, dominar **`for_each` frente a `count`** sin destruir recursos por accidente y proteger entradas con **`validation`** y **`lifecycle`**.

> **De dónde venimos:** En el [Módulo 2: Estado y locking](/curso/iac/2) cerraste *Backend S3 remoto sobre Floci con bloqueo activo y estados divididos por capa*. Ahora abres `~/labs/iac/m3` dentro del proyecto **Infraestructura de Tienda Aurora en código** para dar el siguiente paso lógico: **Módulos reutilizables, for_each y validaciones**.

## Aprende construyendo

### Tema 1: Por qué `for_each` evita recreaciones destructivas frente a `count` · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir el direccionamiento por **índice numérico** (`count.index`) del direccionamiento por **clave estable** (`each.key`);
- explicar por qué borrar un elemento intermedio de una lista con `count` destruye y recrea los elementos posteriores;
- transformar cualquier lista en un conjunto (`toset(...)`) o mapa para iterar de forma segura con `for_each`.

> **Antes de seguir:** En Terraform, cada instancia de recurso iterado recibe una dirección única dentro de `terraform.tfstate`; el problema nace cuando esa dirección depende de la posición en una lista en lugar de un nombre propio.

> **Problema real:** Declaras tres buckets S3 con `count = length(var.servicios)` sobre `["pagos", "pedidos", "usuarios"]`. Se quedan en estado como `[0]`, `[1]` y `[2]`. Meses después das de baja `"pagos"`, dejando `["pedidos", "usuarios"]`: Terraform ve que `[0]` ahora se llama `"pedidos"` y `[1]` ahora se llama `"usuarios"`, así que **destruye el bucket real de pedidos y usuarios** y borra `[2]` solo por un desplazamiento de índice.

> **Modelo mental:**
> - **`count`** es numerar taquillas por orden de llegada (`taquilla[0]`, `taquilla[1]`, `taquilla[2]`): si se va el primero, obligas a todos los demás a mudarse de taquilla.
> - **`for_each`** es poner el **nombre propio** en la puerta (`taquilla["pagos"]`, `taquilla["pedidos"]`, `taquilla["usuarios"]`): si borras `"pagos"`, únicamente desaparece esa puerta y las demás ni se inmutan.

#### Cómo funciona

```mermaid
flowchart TD
  L["Lista: pagos, pedidos, usuarios"] -->|"Con count (peligroso)"| C["[0]=pagos, [1]=pedidos, [2]=usuarios"]
  C -->|"Borras pagos"| Shift["[0] cambia a pedidos -> DESTRUYE y recrea"]
  L -->|"Con for_each = toset(...)"| FE["['pagos'], ['pedidos'], ['usuarios']"]
  FE -->|"Borras pagos"| Safe["Solo destruye ['pagos']; los demás intactos"]
```

1. **Cuándo sí usar `count`:** Exclusivamente para interruptores booleanos (`count = var.habilitar_auditoria ? 1 : 0`), nunca para listas que crecen o encogen.
2. **Cuándo usar `for_each`:** Siempre que iteres colecciones de recursos similares; acepta un `map` o un `set` (`toset(var.lista)`).
3. **Acceso dentro del bloque:** Dentro del recurso dispones de `each.key` (la clave del mapa o valor del set) y `each.value` (el objeto asociado).

#### Glosario del tema
- **`for_each`:** Meta-argumento de HCL que crea una instancia por cada elemento de un mapa o conjunto, identificando cada recurso en el estado por su clave (`each.key`).
- **`count`:** Meta-argumento numérico que crea N copias indexadas `[0]..[N-1]`; útil como interruptor `0`/`1`, riesgoso sobre listas mutables.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura de Tienda Aurora en código** · Carpeta `~/labs/iac/m3` · Archivo/entorno terminal en `~/labs/iac/m3` · Estado previo: arrancas limpio en `~/labs/iac/m3` tras completar la preparación inicial del capítulo · Ejecución: `mkdir -p ~/iac-lab-m3/foreach-demo && cd ~/iac-lab-m3/foreach-demo`.

Comprueba en vivo cómo `for_each` elimina únicamente el elemento borrado sin tocar a sus vecinos:

```bash
mkdir -p ~/iac-lab-m3/foreach-demo && cd ~/iac-lab-m3/foreach-demo
cat <<'EOF' > main.tf
terraform {
  required_providers {
    local = {
      source  = "hashicorp/local"
      version = "~> 2.5"
    }
  }
}
provider "local" {}

variable "servicios" {
  type    = set(string)
  default = ["pagos", "pedidos", "usuarios"]
}

resource "local_file" "config_servicio" {
  for_each = var.servicios
  filename = "${path.module}/svc-${each.key}.conf"
  content  = "servicio=${each.key}\n"
}

output "archivos_creados" {
  value = { for k, r in local_file.config_servicio : k => r.filename }
}
EOF

terraform init
terraform apply -auto-approve
terraform state list
```

Ahora borra `"pagos"` y mira en `plan` que Terraform destruye **exactamente 1** recurso sin tocar `"pedidos"` ni `"usuarios"`:

```bash
terraform plan -var='servicios=["pedidos","usuarios"]'
terraform destroy -auto-approve
```

> **Salida esperada:** `terraform state list` muestra direcciones por nombre `local_file.config_servicio["pagos"]`, `["pedidos"]`, `["usuarios"]`. El `plan` tras quitar `"pagos"` imprime `Plan: 0 to add, 0 to change, 1 to destroy.`

> **Trampa común:** Pasar una expresión que depende de un ID aún desconocido durante `plan` (como un atributo generado tras `apply`) directamente a `for_each`: Terraform necesita conocer todas las claves de `for_each` en tiempo de planificación antes de crear nada.

> **Si algo falla:**
> - **`Invalid for_each argument` diciendo que recibió una `list`:** `for_each` solo acepta `map` o `set`; envuelve tu lista con `toset(var.mi_lista)`.

> **Dudas frecuentes:**
> - *¿Cómo convierto los resultados de un recurso con `for_each` en un `output` legible?* Mediante expresiones `for` como `{ for k, r in local_file.config_servicio : k => r.filename }` vista arriba.

#### Ejercicio verificable 1
¿En qué único caso cotidiano sigue siendo idiomático y seguro usar `count` en Terraform moderno?

**Respuesta esperada:** Para interruptores booleanos (0 o 1), como count = var.habilitado ? 1 : 0
</details>

### Tema 2: Diseño de módulos propios con variables validadas y outputs · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- estructurar un **módulo hijo** limpio (`main.tf`, `variables.tf`, `outputs.tf`) dentro de `modules/<nombre>`;
- proteger los contratos del módulo añadiendo bloques `validation {}` con reglas claras sobre `variable`;
- invocar un módulo desde el módulo raíz pasando argumentos y consumiendo sus `outputs`.

> **Antes de seguir:** En Terraform cualquier carpeta con archivos `.tf` es un módulo; cuando ejecutas comandos directamente en ella actúa como **módulo raíz**, y cuando la invocas desde un bloque `module "nombre" { source = ... }` actúa como **módulo hijo**.

> **Problema real:** Cada equipo escribe su propio bloque `aws_s3_bucket` con nombres inconsistentes, olvidando bloquear el acceso público o poniendo prefijos en mayúsculas que hacen fallar la creación a mitad del `apply` en la nube.

> **Modelo mental:** Un **módulo** es exactamente igual que una librería o función en programación:
> - Su **`variables.tf`** define la API pública (con reglas `validation` que rechazan entradas inválidas antes siquiera de llamar a AWS o Floci).
> - Su **`main.tf`** encapsula los detalles repetitivos internos (bucket + bloqueo público + cifrado).
> - Su **`outputs.tf`** devuelve únicamente el nombre y ARN final para que quien llame al módulo no tenga que adivinar su implementación interna.

#### Cómo funciona

```mermaid
flowchart LR
  Root["Módulo raíz (module almacenamiento)"] -->|"Pasa nombre + entorno"| Val["validation {} en variables.tf"]
  Val -->|"Falla temprano si hay mayúsculas"| Err["Error claro en terraform plan"]
  Val -->|"Válido"| Child["Módulo hijo (resource bucket + public_access_block)"]
  Child -->|"Expone outputs"| Root
```

1. **Encapsulación cohesiva:** Agrupa recursos que siempre van juntos (por ejemplo un bucket S3 + su configuración de `aws_s3_bucket_public_access_block`) en un único módulo pequeño.
2. **Fail-fast con `validation`:** Usa `condition = can(regex("^[a-z0-9-]+$", var.nombre))` para detectar nombres ilegales en el segundo cero del `plan`.
3. **Regla de oro de proveedores:** Nunca pongas un bloque `provider "aws" {}` configurado con credenciales dentro de un módulo reutilizable; los módulos hijos heredan el proveedor del módulo raíz.

#### Glosario del tema
- **Módulo hijo (`module`):** Subdirectorio o paquete reutilizable invocado mediante `module "<nombre>" { source = "..." }` para estandarizar patrones de infraestructura.
- **Bloque `validation`:** Regla dentro de `variable` que evalúa una `condition` booleana y aborta con `error_message` personalizado si no se cumple.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura de Tienda Aurora en código** · Carpeta `~/labs/iac/m3` · Archivo/entorno `main.tf` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/iac/m3` · Ejecución: `mkdir -p ~/iac-lab-m3/modulos-lab/modules/bucket_seguro`.

Crea un módulo `modules/bucket_seguro` con validación estricta de nombre en minúsculas y consúmelo apuntando a Floci local:

```bash
mkdir -p ~/iac-lab-m3/modulos-lab/modules/bucket_seguro
cat <<'EOF' > ~/iac-lab-m3/modulos-lab/modules/bucket_seguro/variables.tf
variable "nombre" {
  description = "Nombre del bucket en minúsculas, números y guiones"
  type        = string
  validation {
    condition     = can(regex("^[a-z0-9-]{3,40}$", var.nombre))
    error_message = "El nombre del bucket debe medir entre 3 y 40 caracteres usando solo minúsculas, dígitos y guiones."
  }
}

variable "entorno" {
  description = "Entorno permitido: dev, staging o prod"
  type        = string
  validation {
    condition     = contains(["dev", "staging", "prod"], var.entorno)
    error_message = "entorno debe ser exactamente dev, staging o prod."
  }
}
EOF

cat <<'EOF' > ~/iac-lab-m3/modulos-lab/modules/bucket_seguro/main.tf
resource "aws_s3_bucket" "este" {
  bucket        = "${var.nombre}-${var.entorno}"
  force_destroy = var.entorno != "prod"
  tags = {
    entorno   = var.entorno
    protegido = "true"
  }
}

resource "aws_s3_bucket_public_access_block" "este" {
  bucket                  = aws_s3_bucket.este.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}
EOF

cat <<'EOF' > ~/iac-lab-m3/modulos-lab/modules/bucket_seguro/outputs.tf
output "bucket_id" {
  value = aws_s3_bucket.este.id
}
output "bucket_arn" {
  value = aws_s3_bucket.este.arn
}
EOF
```

Ahora crea el módulo raíz que invoca `bucket_seguro` contra Floci y prueba primero una entrada inválida:

```bash
cat <<'EOF' > ~/iac-lab-m3/modulos-lab/main.tf
terraform {
  required_providers {
    aws = { source = "hashicorp/aws", version = "~> 5.70" }
  }
}

provider "aws" {
  region                      = "us-east-1"
  access_key                  = "test"
  secret_key                  = "test"
  skip_credentials_validation = true
  skip_metadata_api_check     = true
  skip_requesting_account_id  = true
  s3_use_path_style           = true
  endpoints { s3 = "http://localhost:4566" }
}

module "datos_app" {
  source  = "./modules/bucket_seguro"
  nombre  = "reportes-floci"
  entorno = "dev"
}

output "bucket_creado" {
  value = module.datos_app.bucket_arn
}
EOF

cd ~/iac-lab-m3/modulos-lab
terraform init
terraform apply -auto-approve
terraform plan -var-file=/dev/null || true
terraform destroy -auto-approve
```

> **Salida esperada:** `terraform init` registra el módulo local `./modules/bucket_seguro`; `apply` crea tanto el bucket como su bloqueo público y devuelve el ARN vía `module.datos_app.bucket_arn`.

> **Trampa común:** Modificar o añadir un bloque `module` en el código y olvidar correr `terraform init` (o `terraform get`): Terraform lanzará `Module not installed` en el siguiente `plan`.

> **Si algo falla:**
> - **Error `Missing required provider` al validar el módulo:** Recuerda que la configuración de `provider "aws"` va en el módulo raíz, mientras en el módulo hijo solo van los `resource` (y opcionalmente un `required_providers` sin bloque `provider`).

> **Dudas frecuentes:**
> - *¿Puedo usar `for_each` también sobre un bloque `module` entero?* Sí: `module "servicios" { for_each = toset(["api", "web"]); source = "./modules/bucket_seguro"; ... }`.

#### Ejercicio verificable 2
¿Por qué nunca debes declarar un bloque `provider "aws" { ... }` con región y credenciales fijas dentro de un módulo hijo reutilizable?

**Respuesta esperada:** Porque el módulo hijo debe heredar el proveedor del módulo raíz para funcionar en múltiples entornos y cuentas
</details>

### Tema 3: Composición, versiones fijadas y bloques `lifecycle` · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- fijar versiones exactas de módulos externos desde registro o Git usando `?ref=v1.2.0` (commit/tag inmutable);
- controlar el orden de reemplazo, proteger recursos críticos y evitar falsos diffs mediante `lifecycle` (`create_before_destroy`, `prevent_destroy`, `ignore_changes`);
- aplicar garantías en tiempo de ejecución con `precondition` y `postcondition`.

> **Antes de seguir:** Cuando usas módulos de terceros o de otro equipo, apuntar a la rama `main` sin etiqueta fija significa que tu infraestructura puede cambiar sola de la noche a la mañana si alguien empuja un commit allí.

> **Problema real:** Un módulo de base de datos o grupo de seguridad se reemplaza por defecto borrando primero el viejo y creando luego el nuevo (`destroy` antes que `create`), causando varios minutos de corte total en producción. O peor aún: alguien borra sin querer una línea del archivo y Terraform procede a destruir la base de datos.

> **Modelo mental:** El bloque **`lifecycle`** es el cinturón de seguridad de un recurso individual:
> - **`create_before_destroy = true`** construye primero el reemplazo nuevo y solo después derriba el antiguo (como construir un puente paralelo antes de demoler el viejo).
> - **`prevent_destroy = true`** bloquea el plan con un error rotundo si cualquier cambio intenta eliminar ese recurso.
> - **`ignore_changes = [tags["LastUpdated"]]`** le dice a Terraform *"no toques ni reviertas este atributo si otro sistema externo lo modifica fuera de aquí"*.

#### Cómo funciona

```mermaid
flowchart LR
  Pin["source = git::...?ref=v1.4.2"] -->|"Versión inmutable"| Mod["Módulo estable en equipo"]
  Mod --> LC["lifecycle { create_before_destroy / prevent_destroy / ignore_changes }"]
  LC --> Cond["precondition / postcondition (validan valores reales)"]
```

1. **Pinning de módulos:** En fuentes externas usa `version = "~> 5.1"` (en Terraform Registry) o `?ref=<tag-o-sha>` en Git; nunca dejes fuentes sin versión.
2. **Protección con `lifecycle`:** Úsalo con criterio; recuerda que `prevent_destroy = true` exige retirar esa regla intencionalmente antes de poder desmantelar un entorno.
3. **Asserts en vivo (`precondition` / `postcondition`):** A diferencia de `validation` (que solo mira la variable de entrada), `precondition` y `postcondition` pueden inspeccionar resultados de `data` sources y atributos del propio recurso creado.

#### Glosario del tema
- **`create_before_destroy`:** Meta-argumento `lifecycle` que invierte el orden por defecto de reemplazo para crear el recurso nuevo antes de destruir el antiguo, reduciendo cortes de servicio.
- **`ignore_changes`:** Lista de atributos dentro de `lifecycle` cuyas diferencias externas Terraform debe ignorar al calcular el `plan`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura de Tienda Aurora en código** · Carpeta `~/labs/iac/m3` · Archivo/entorno `main.tf` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/iac/m3` · Ejecución: `mkdir -p ~/iac-lab-m3/lifecycle-demo && cd ~/iac-lab-m3/lifecycle-demo`.

Prueba `lifecycle` combinando `create_before_destroy`, `ignore_changes` y una `postcondition` verificable sobre un recurso local:

```bash
mkdir -p ~/iac-lab-m3/lifecycle-demo && cd ~/iac-lab-m3/lifecycle-demo
cat <<'EOF' > main.tf
terraform {
  required_providers {
    local = { source = "hashicorp/local", version = "~> 2.5" }
  }
}
provider "local" {}

variable "modo" {
  type    = string
  default = "prod"
}

resource "local_file" "config_critica" {
  filename = "${path.module}/config-${var.modo}.txt"
  content  = "entorno=${var.modo}\n"

  lifecycle {
    create_before_destroy = true
    ignore_changes        = [file_permission]
    postcondition {
      condition     = length(self.content) > 5
      error_message = "El archivo generado no puede quedar vacío."
    }
  }
}
EOF

terraform init
terraform apply -auto-approve
chmod 0600 config-prod.txt
terraform plan
terraform destroy -auto-approve
```

> **Salida esperada:** Incluso después de cambiar manualmente los permisos del archivo con `chmod 0600`, `terraform plan` informa `No changes.` gracias a `ignore_changes = [file_permission]`, y la `postcondition` garantiza que el contenido nunca sea trivial.

> **Trampa común:** Usar `ignore_changes = all` de forma perezosa en todos los recursos: desactivas el control declarativo de Terraform y te quedas ciego ante cambios manuales o errores de configuración.

> **Si algo falla:**
> - **Error `Resource instance managed by Terraform` al intentar `destroy` con `prevent_destroy = true`:** Es el comportamiento esperado; para destruirlo intencionalmente debes cambiar primero `prevent_destroy = false` o quitar el recurso tras retirar la protección.

> **Dudas frecuentes:**
> - *¿Si uso `prevent_destroy = true` y borro el bloque `resource` completo del `.tf` me protege igual?* Ojo: si eliminas el bloque entero de `main.tf`, el bloque `lifecycle` también desaparece del código y ya no protege. Para proteger bases de datos críticas frente a borrados accidentales del bloque, combina políticas IAM restrictivas con backups y revisiones en Pull Request.

#### Ejercicio verificable 3
¿Qué meta-argumento dentro del bloque `lifecycle` ordena a Terraform construir la nueva instancia de reemplazo antes de eliminar la anterior?

**Respuesta esperada:** create_before_destroy
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra el módulo verificando los tres pilares:
1. Comprueba en `modules/bucket_seguro` que pasar `nombre = "MAYUSCULAS"` provoca un rechazo inmediato con tu mensaje claro del bloque `validation`.
2. Comprueba que un `for_each` sobre un mapa o `toset(...)` elimina solo la clave retirada sin tocar a las demás.
3. Deja todos los directorios de laboratorio destruidos con `terraform destroy -auto-approve`.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Módulo versionado reutilizable con for_each, validaciones estrictas y reglas lifecycle* en `~/labs/iac/m3`. En el [Módulo 4: Workspaces y testing](/curso/iac/4) tomarás exactamente esta base para construir **Workspaces, refactor seguro (moved/import) y terraform test**.
