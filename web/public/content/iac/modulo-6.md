# Módulo 6: OpenTofu, cifrado de estado, variables `ephemeral` y secretos

> **Tu punto de partida real:** Ya dominas el ciclo completo de Terraform, módulos, testing, Packer y Ansible. Al pasar a entornos profesionales regulados aparece el problema más peligroso de IaC: **el archivo de estado guarda valores en texto plano**. Aquí aprendes a usar **OpenTofu** con **cifrado nativo de estado**, manejar credenciales sin persistirlas gracias a los bloques **`ephemeral`**, y diseñar roles **IAM de mínimo privilegio** probados sobre Floci.

> **De dónde venimos:** En el [Módulo 5: Packer y Ansible](/curso/iac/5) cerraste *Plantilla Packer HCL y playbook Ansible con roles e inventario conectado a salidas de Terraform*. Ahora abres `~/labs/iac/m6` dentro del proyecto **Infraestructura de Tienda Aurora en código** para dar el siguiente paso lógico: **OpenTofu, cifrado de estado, variables ephemeral y secretos**.

## Aprende construyendo

### Tema 1: OpenTofu frente a Terraform y cifrado nativo del estado · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar el origen, compatibilidad HCL y modelo de licencia de **OpenTofu** frente a Terraform;
- configurar **cifrado de estado en cliente (*client-side state encryption*)** nativo en OpenTofu (`terraform { encryption { ... } }`);
- proteger tanto el archivo `terraform.tfstate` como los archivos binarios `tfplan` antes de escribirlos en disco o S3.

> **Antes de seguir:** Aunque S3 cifre los objetos en reposo en el servidor (SSE-S3), cualquier usuario o proceso con permiso de lectura al bucket descarga el archivo `terraform.tfstate` ya descifrado en claro. El cifrado en cliente cifra los bytes **antes** de que salgan de Terraform/OpenTofu.

> **Problema real:** Un equipo guarda el estado en S3 confiado en el cifrado estándar del bucket. Un error de permisos o una fuga temporal del archivo local `terraform.tfstate` en un runner de CI expone cadenas de conexión, llaves y tokens generados por recursos en claro.

> **Modelo mental:**
> - **Cifrado del proveedor cloud (SSE)** es guardar un sobre abierto dentro de una caja fuerte: quien tenga permiso de abrir la caja lee el papel al instante.
> - **Cifrado nativo de estado en OpenTofu** es meter el papel en un sobre sellado con tu propia llave (**KMS** o **PBKDF2**) *antes* de enviarlo al bucket o al disco. Aunque alguien robe el archivo `.tfstate` de S3, solo verá texto cifrado ilegible sin tu clave de descifrado.

#### Cómo funciona

```mermaid
flowchart LR
  OpenTofu["OpenTofu Engine"] -->|"Aplica encryption { key_provider + method aes_gcm }"| Cipher["Ciphertext AES-GCM"]
  Cipher -->|"Solo bytes cifrados"| DiskOrS3["Disco local o Bucket S3 en Floci"]
  Pass["Passphrase / KMS Key"] -->|"Necesaria para plan y apply"| OpenTofu
```

1. **Compatibilidad directa:** OpenTofu (`tofu`) mantiene compatibilidad directa con la sintaxis HCL, los backends y los módulos del ecosistema Terraform, pero bajo licencia abierta Linux Foundation.
2. **Dos piezas del bloque `encryption {}`:** Declaras un **`key_provider`** (por ejemplo `pbkdf2` con passphrase de entorno o `aws_kms`) y un **`method`** (`aes_gcm`), aplicándolo luego sobre `state {}` y `plan {}`.
3. **Migración progresiva (`fallback`):** Si ya tenías un estado sin cifrar, añades temporalmente `fallback { method = unencrypted {} }` para leer el estado antiguo y cifrarlo automáticamente en la primera escritura.

#### Glosario del tema
- **OpenTofu:** Bifurcación abierta de Terraform gobernada por la Linux Foundation que añade funcionalidades como cifrado nativo de estado y evaluación temprana de variables en backends.
- **Client-side state encryption:** Cifrado criptográfico de `tfstate` y `tfplan` ejecutado localmente por la herramienta IaC antes de escribir en almacenamiento local o remoto.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura de Tienda Aurora en código** · Carpeta `~/labs/iac/m6` · Archivo/entorno `main.tf` · Estado previo: arrancas limpio en `~/labs/iac/m6` tras completar la preparación inicial del capítulo · Ejecución: `mkdir -p ~/iac-lab-m6/tofu-enc && cd ~/iac-lab-m6/tofu-enc`.

Configura un proyecto **OpenTofu** con cifrado AES-GCM basado en `pbkdf2` alimentado por variable de entorno y comprueba que el archivo `terraform.tfstate` en disco ya no contiene JSON legible:

```bash
mkdir -p ~/iac-lab-m6/tofu-enc && cd ~/iac-lab-m6/tofu-enc
cat <<'EOF' > main.tf
terraform {
  required_providers {
    local = { source = "hashicorp/local", version = "~> 2.5" }
  }

  encryption {
    key_provider "pbkdf2" "clave_maestra" {
      passphrase = var.state_passphrase
    }

    method "aes_gcm" "aes256" {
      keys = key_provider.pbkdf2.clave_maestra
    }

    state {
      method = method.aes_gcm.aes256
    }

    plan {
      method = method.aes_gcm.aes256
    }
  }
}

variable "state_passphrase" {
  type      = string
  sensitive = true
}

provider "local" {}

resource "local_file" "secreto_simulado" {
  filename = "${path.module}/salida.txt"
  content  = "contenido-protegido-por-cifrado\n"
}
EOF

export TF_VAR_state_passphrase="frase-muy-larga-de-prueba-para-lab-m6"
tofu init
tofu apply -auto-approve
cat terraform.tfstate && echo ""
tofu destroy -auto-approve
```

> **Salida esperada:** `tofu apply` funciona normalmente, pero `cat terraform.tfstate` muestra un objeto cifrado (`"encrypted_data": "..."`, `"meta": {"key_provider.pbkdf2.clave_maestra": ...}`) sin rastro alguno del texto `"contenido-protegido-por-cifrado"`.

> **Trampa común:** Guardar `passphrase = "mi-clave"` escrita literalmente dentro de `main.tf` en Git: cualquier persona con acceso de lectura al repositorio descifraría al instante el estado. Pásala siempre mediante variable de entorno (`TF_VAR_...`) o usa `key_provider "aws_kms"`.

> **Si algo falla:**
> - **`tofu: command not found`:** Instala OpenTofu (`brew install opentofu` o `docker run --rm -v "$PWD":/work -w /work ghcr.io/opentofu/opentofu:1.9`).
> - **`Invalid passphrase` o error al descifrar:** Asegúrate de exportar exactamente la misma `TF_VAR_state_passphrase` usada al crear el estado.

> **Dudas frecuentes:**
> - *¿Puedo perder todo mi estado si olvido la passphrase o borro la clave KMS?* Sí; sin la clave o passphrase correcta el estado es matemáticamente irrecuperable, igual que cualquier disco cifrado.

#### Ejercicio verificable 1
¿Qué bloque opcional dentro de `state {}` en `encryption` de OpenTofu permite migrar gradualmente leyendo primero un estado previo que estaba en texto plano?

**Respuesta esperada:** fallback
</details>

### Tema 2: Variables `sensitive`, bloques `ephemeral` y cero secretos en state · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir qué protege **`sensitive = true`** (solo oculta en pantalla) frente a lo que sigue exponiendo en `terraform.tfstate`;
- utilizar recursos **`ephemeral {}`** y atributos **write-only** (`*_wo` en Terraform 1.10+ / 1.11+) para no almacenar nunca contraseñas ni tokens en el estado;
- diseñar el flujo correcto usando **Secrets Manager** o **SSM Parameter Store** en lugar de inyectar secretos en claro en HCL.

> **Antes de seguir:** Uno de los mitos más peligrosos entre principiantes de Terraform es creer que poner `sensitive = true` cifra o evita guardar el secreto en `terraform.tfstate`. **Falso**: `sensitive = true` únicamente sustituye el texto por `(sensitive value)` en la terminal.

> **Problema real:** Configuras una contraseña de administrador en un recurso de base de datos o secreto usando una variable `sensitive = true`. Meses después descubres que la contraseña completa sigue escrita en texto plano dentro de `terraform.tfstate` y cualquier desarrollador con permiso de lectura al bucket S3 del estado puede leer la clave de producción.

> **Modelo mental:**
> - **`sensitive = true`** es solo poner una cortina delante de la pantalla de tu terminal para que quien pase por detrás no lea el valor mientras corres `plan` o `apply`. El valor sigue anotándose íntegro en el libro contable (`tfstate`).
> - **`ephemeral` y atributos write-only (`password_wo`)** son como un **mensajero con tinta invisible**: entrega la contraseña o lee un token temporal en memoria durante `apply`, pero ese valor **jamás se escribe ni en `tfplan` ni en `tfstate`**.

#### Cómo funciona

```mermaid
flowchart LR
  VarS["variable sensitive = true"] -->|"Oculta en consola"| PlanOut["Terminal: (sensitive value)"]
  VarS -->|"Se guarda en claro en JSON"| State["terraform.tfstate (RIESGO si no cifras)"]
  Eph["ephemeral resource / variable"] -->|"Solo existe en memoria durante apply"| API["API destino (nunca entra al tfstate)"]
```

1. **Alcance real de `sensitive`:** Úsalo siempre para evitar filtrar claves en los logs públicos de GitHub Actions / GitLab CI, sabiendo que el state aún los contiene si el recurso guarda ese atributo.
2. **Variables y recursos `ephemeral`:** Disponibles desde Terraform 1.10+, permiten abrir sesiones cortas, leer secretos en vuelo o pasar tokens sin dejar rastro en `plan` ni `state`.
3. **Atributos `*_wo` + `*_wo_version`:** Permiten escribir un secreto una vez en el proveedor incrementando `version = 1` -> `version = 2` para rotarlo sin que Terraform necesite almacenar la contraseña actual dentro de `tfstate`.

#### Glosario del tema
- **`sensitive = true`:** Bandera de variable u output que oculta su valor en la salida estándar CLI/CI, pero no impide su almacenamiento en `terraform.tfstate`.
- **Recurso / variable `ephemeral`:** Construcción de Terraform 1.10+ cuyo ciclo de vida existe exclusivamente en memoria durante la ejecución, prohibiendo su persistencia en archivos de plan o estado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura de Tienda Aurora en código** · Carpeta `~/labs/iac/m6` · Archivo/entorno terminal en `~/labs/iac/m6` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/iac/m6` · Ejecución: `mkdir -p ~/iac-lab-m6/secretos-demo && cd ~/iac-lab-m6/secretos-demo`.

Comprueba primero por ti mismo que `sensitive = true` sigue guardando el valor en `terraform.tfstate`, y luego declara una variable `ephemeral = true` demostrando que Terraform impide guardarla accidentalmente en un output o recurso persistente:

```bash
mkdir -p ~/iac-lab-m6/secretos-demo && cd ~/iac-lab-m6/secretos-demo
cat <<'EOF' > main.tf
terraform {
  required_version = ">= 1.10"
  required_providers {
    local = { source = "hashicorp/local", version = "~> 2.5" }
  }
}
provider "local" {}

variable "clave_clasica" {
  type      = string
  sensitive = true
  default   = "NO-DEBERIA-ESTAR-EN-STATE-123"
}

variable "token_efimero" {
  type      = string
  ephemeral = true
  default   = "solo-memoria-temporal"
}

resource "local_sensitive_file" "ejemplo" {
  filename = "${path.module}/demo.txt"
  content  = var.clave_clasica
}
EOF

terraform init
terraform apply -auto-approve
grep -o "NO-DEBERIA-ESTAR-EN-STATE-123" terraform.tfstate
terraform destroy -auto-approve
```

> **Salida esperada:** Aunque `terraform plan` mostró `(sensitive value)` y usó `local_sensitive_file`, el `grep` encuentra `NO-DEBERIA-ESTAR-EN-STATE-123` en texto plano dentro de `terraform.tfstate`. En cambio, si intentas pasar `var.token_efimero` a un recurso persistente tradicional, Terraform rechaza el plan protegiendo tu estado.

> **Trampa común:** Generar contraseñas aleatorias con `random_password` pensando que son seguras sin cifrar el estado: `random_password` guarda la contraseña resultante en claro dentro de `terraform.tfstate` (usa `ephemeral "random_password"` desde Terraform 1.10+ combinado con argumentos `*_wo` para evitarlo).

> **Si algo falla:**
> - **Error `Ephemeral values are not valid for "content"`:** Significa exactamente que la protección está funcionando: un atributo tradicional que se guarda en el estado no puede recibir un valor `ephemeral`. Solo los bloques `ephemeral`, otros `locals` efímeros o atributos write-only (`*_wo`) los aceptan.

> **Dudas frecuentes:**
> - *Si ya tengo una app que necesita credenciales de base de datos, ¿cómo se las paso?* Terraform crea el secreto vacío o la referencia en AWS Secrets Manager / Floci, y la rotación real o los valores iniciales pasan fuera del estado (vía atributos write-only `secret_string_wo` o pipeline seguro tras el aprovisionamiento).

#### Ejercicio verificable 2
¿Por qué marcar una variable o un output con `sensitive = true` NO garantiza por sí solo la confidencialidad de una contraseña en tu proyecto Terraform?

**Respuesta esperada:** Porque sensitive solo oculta el valor en la consola, pero se sigue guardando en texto plano dentro de terraform.tfstate
</details>

### Tema 3: Mínimo privilegio IAM para despliegues IaC en AWS y Floci · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- aplicar el principio de **mínimo privilegio** evitando `AdministratorAccess` en roles de despliegue;
- construir políticas IAM limpias y legibles en HCL utilizando el data source **`aws_iam_policy_document`**;
- probar creación de roles y políticas IAM localmente contra **Floci** (`localhost:4566`).

> **Antes de seguir:** La forma más común de sufrir un desastre grave en IaC es darle al pipeline de CI permisos `Action: "*"` y `Resource: "*"`: un solo bug o una librería comprometida en un PR puede borrar toda la cuenta AWS.

> **Problema real:** El rol que ejecuta Terraform en CI tiene `AdministratorAccess`. Al probar una refactorización mal escrita, o peor, tras comprometerse una dependencia en un Pull Request, el pipeline borra usuarios IAM, registros DNS y bases de datos que nada tenían que ver con el repositorio de esa aplicación.

> **Modelo mental:** En lugar de entregar la llave maestra de todo el edificio (`*`), entregas un pase magnético por cada equipo:
> - El **rol de solo `plan`** (para Pull Requests) solo puede hacer acciones `Describe*`, `Get*`, `List*` sobre los servicios necesarios más acceso de lectura al estado remoto (y bloqueo).
> - El **rol de `apply`** (solo para rama `main`) puede crear/modificar únicamente prefijos concretos (`Resource = "arn:aws:s3:::mi-app-*"`) y nunca tocar cuentas raíz ni IAM administrativo salvo que sea el repositorio dedicado de identidad.

#### Cómo funciona

```mermaid
flowchart LR
  PR["Pull Request -> Role Plan (ReadOnly + Lock)"] -->|"Solo Describe/Get/List"| AWS["AWS / Floci (:4566)"]
  Main["Merge a main -> Role Deploy"] -->|"Permisos acotados por ARN y prefijo"| AWS
  Doc["data aws_iam_policy_document"] -->|"Valida sintaxis JSON en HCL"| Role["aws_iam_role + aws_iam_role_policy"]
```

1. **`aws_iam_policy_document` mejor que JSON crudo:** Permite referencias tipadas, listas de acciones y chequeos sintácticos sin pelearte con comillas escapadas en `jsonencode`.
2. **Acotar por recurso y condición:** Nunca pongas `Resource = "*"` cuando una acción acepta prefijos de ARN concretos (`arn:aws:s3:::app-datos-*`).
3. **Separación de roles `plan` vs `apply`:** Si un PR externo corre `terraform plan` con un rol de solo lectura, aunque un atacante inyecte un `local-exec` o intente cambiar el código, el rol de la nube **rechaza** cualquier escritura.

#### Glosario del tema
- **Principio de mínimo privilegio:** Práctica de seguridad que concede a cada usuario, rol o pipeline exclusivamente las acciones y recursos estrictamente necesarios para su tarea.
- **`aws_iam_policy_document`:** Data source nativo de HCL que genera documentos de políticas IAM JSON válidos y tipados en tiempo de planificación.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura de Tienda Aurora en código** · Carpeta `~/labs/iac/m6` · Archivo/entorno terminal en `~/labs/iac/m6` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/iac/m6` · Ejecución: `docker ps --filter name=floci-iac --format '{{.Names}}' | grep -q floci-iac || \`.

Asegúrate de tener Floci activo en `localhost:4566` y crea un rol IAM acotado únicamente a operaciones S3 sobre un prefijo específico usando `aws_iam_policy_document`:

```bash
docker ps --filter name=floci-iac --format '{{.Names}}' | grep -q floci-iac || \
  docker run -d --name floci-iac -p 127.0.0.1:4566:4566 floci/floci:latest
curl -sf http://localhost:4566/_floci/health

mkdir -p ~/iac-lab-m6/iam-floci && cd ~/iac-lab-m6/iam-floci
cat <<'EOF' > main.tf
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
  endpoints {
    s3  = "http://localhost:4566"
    iam = "http://localhost:4566"
  }
}

data "aws_iam_policy_document" "confianza_ci" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["ec2.amazonaws.com"]
    }
  }
}

data "aws_iam_policy_document" "solo_bucket_app" {
  statement {
    sid     = "PermitirSoloBucketsApp"
    actions = ["s3:GetObject", "s3:PutObject", "s3:ListBucket"]
    resources = [
      "arn:aws:s3:::app-floci-*",
      "arn:aws:s3:::app-floci-*/*"
    ]
  }
}

resource "aws_iam_role" "despliegue_app" {
  name               = "rol-iac-app-acotado"
  assume_role_policy = data.aws_iam_policy_document.confianza_ci.json
}

resource "aws_iam_role_policy" "permisos_app" {
  name   = "politica-s3-acotada"
  role   = aws_iam_role.despliegue_app.id
  policy = data.aws_iam_policy_document.solo_bucket_app.json
}

output "politica_generada" {
  value = data.aws_iam_policy_document.solo_bucket_app.json
}
EOF

terraform init
terraform apply -auto-approve
terraform destroy -auto-approve
```

> **Salida esperada:** Crea el rol `rol-iac-app-acotado` y su política en Floci IAM e imprime el JSON limpio sin acciones `*` ni recursos abiertos globales.

> **Trampa común:** Olvidar incluir **ambos** ARNs en políticas S3: los permisos de nivel bucket (`s3:ListBucket`) aplican al ARN del bucket (`arn:aws:s3:::mi-bucket`), mientras los de objetos (`s3:GetObject`, `s3:PutObject`) exigen el sufijo `/*`.

> **Si algo falla:**
> - **Error conectando con IAM en Floci:** Revisa que hayas declarado tanto `s3` como `iam = "http://localhost:4566"` dentro del bloque `endpoints {}` del `provider "aws"`.

> **Dudas frecuentes:**
> - *¿Por qué es mejor usar dos roles (`plan` solo lectura y `apply` escritura) en CI?* Porque evita que un Pull Request todavía sin aprobar de un colaborador externo pueda modificar infraestructura real aunque manipule el código de la rama.

#### Ejercicio verificable 3
¿Por qué es más seguro generar políticas IAM en Terraform con `data "aws_iam_policy_document"` frente a pegar cadenas JSON escritas a mano?

**Respuesta esperada:** Porque valida la estructura y sintaxis de la política en tiempo de plan y permite referenciar recursos dinámicamente sin errores de formato
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Verifica los controles de seguridad avanzados:
1. Comprueba con `tofu apply` y `cat terraform.tfstate` que tu archivo de estado cifrado no expone valores de recursos en texto claro.
2. Verifica que tu política IAM de Floci limita explícitamente las acciones y los prefijos ARN sin utilizar `Action = "*"` ni `Resource = "*"`.
3. Mantén el hábito de limpiar tus pruebas (`tofu destroy` / `terraform destroy`).

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Proyecto OpenTofu con state cifrado, manejo efímero de secretos y rol IAM acotado* en `~/labs/iac/m6`. En el [Módulo 7: Policy as Code y GitOps](/curso/iac/7) tomarás exactamente esta base para construir **Policy as Code (OPA/tfsec), detección de drift y GitOps CI/CD reproducible**.
