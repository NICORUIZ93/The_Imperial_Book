# Módulo 1: Simulación AWS local con Floci, variables y outputs

> **Tu punto de partida real:** Ya ejecutas el ciclo `init`, `plan` y `apply` con archivos locales. Aquí das el salto a infraestructura estilo nube **sin cuenta AWS ni tarjeta de crédito**: conectas Terraform contra **Floci** en `localhost:4566`, compruebas su endpoint `/_floci/health`, parametrizas proyectos con variables tipadas y lees recursos existentes con `data` y `output`.

> **De dónde venimos:** En el [Módulo 0: Fundamentos IaC](/curso/iac/0) cerraste *Primer proyecto HCL inicializado y verificado con plan reproducible sobre proveedor local*. Ahora abres `~/labs/iac/m1` dentro del proyecto **Infraestructura de Tienda Aurora en código** para dar el siguiente paso lógico: **Simulación AWS local con Floci, variables y outputs**.

## Aprende construyendo

### Tema 1: Floci en puerto 4566 y verificación en /_floci/health · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- levantar una nube AWS local reproducible con **Floci** escuchando en el puerto `4566`;
- verificar el estado de los servicios locales consultando `/_floci/health`;
- configurar el bloque `provider "aws"` de Terraform para redirigir sus llamadas hacia `http://localhost:4566` usando path-style para S3.

> **Antes de seguir:** El proveedor oficial `hashicorp/aws` acepta parámetros `endpoints {}` y `skip_*` que permiten apuntar todas sus peticiones API hacia un emulador local en vez de enviarlas a los servidores reales de Amazon en internet.

> **Problema real:** Quieres practicar S3, IAM, SQS o DynamoDB con Terraform pero temes equivocarte con los costos de AWS, quedarte sin internet en el tren o esperar minutos en cada creación de recursos; además necesitas probar tus plantillas en CI sin credenciales reales.

> **Modelo mental:** **Floci** actúa como una maqueta funcional completa de la API de AWS corriendo dentro de un contenedor Docker en tu propia máquina (`localhost:4566`). Terraform habla exactamente el mismo protocolo HTTP que usaría contra AWS real, pero el parámetro `endpoints { s3 = "http://localhost:4566" }` desvía el tráfico hacia tu contenedor local y `s3_use_path_style = true` evita que el cliente intente resolver subdominios `mi-bucket.localhost`.

#### Cómo funciona

```mermaid
flowchart LR
  TF["Terraform provider aws"] -->|"Credenciales dummy + endpoints"| Floci["Floci Container (:4566)"]
  Health["curl http://localhost:4566/_floci/health"] -->|"JSON status healthy"| Ready["Servicios S3/IAM/DynamoDB listos"]
  Floci -->|"Respuesta API compatible AWS"| State["terraform.tfstate local"]
```

1. **Salud previa (`/_floci/health`):** Antes de lanzar `terraform apply`, verificas que el contenedor Floci responde `200 OK` en `/_floci/health`.
2. **Desvío de endpoints:** Dentro de `provider "aws"`, omites validaciones de cuenta real (`skip_credentials_validation = true`, `skip_metadata_api_check = true`, `skip_requesting_account_id = true`) y apuntas `s3`, `iam` o `sts` a `http://localhost:4566`.
3. **Path-style S3:** Con `s3_use_path_style = true`, Terraform pide `http://localhost:4566/mi-bucket` en vez de `http://mi-bucket.localhost:4566`, evitando fallos DNS locales.

#### Glosario del tema
- **Floci:** Simulador local ligero de servicios cloud (AWS en el puerto `4566`) diseñado para desarrollo y pruebas de IaC sin costes ni acceso externo.
- **`s3_use_path_style`:** Opción del proveedor AWS que coloca el nombre del bucket en la ruta de la URL (`/bucket`) en lugar de anteponerlo como subdominio DNS.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura de Tienda Aurora en código** · Carpeta `~/labs/iac/m1` · Archivo/entorno `main.tf` · Estado previo: arrancas limpio en `~/labs/iac/m1` tras completar la preparación inicial del capítulo · Ejecución: `docker run -d --name floci-iac -p 127.0.0.1:4566:4566 floci/floci:latest`.

Arranca Floci en Docker, comprueba su estado en `/_floci/health` y aprovisiona tu primer bucket S3 local con Terraform:

```bash
docker run -d --name floci-iac -p 127.0.0.1:4566:4566 floci/floci:latest
curl -sf http://localhost:4566/_floci/health
```

Ahora crea el proyecto Terraform apuntando a Floci:

```bash
mkdir -p ~/iac-lab-m1/floci-s3 && cd ~/iac-lab-m1/floci-s3
cat <<'EOF' > main.tf
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.70"
    }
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
    s3 = "http://localhost:4566"
  }
}

resource "aws_s3_bucket" "arte" {
  bucket        = "floci-demo-artefactos"
  force_destroy = true
}
EOF

terraform init
terraform apply -auto-approve
```

> **Salida esperada:** `curl -sf http://localhost:4566/_floci/health` devuelve JSON saludable; `terraform apply` muestra `aws_s3_bucket.arte: Creation complete` y `Resources: 1 added`.

> **Trampa común:** Olvidar `s3_use_path_style = true` al apuntar a `localhost:4566`; Terraform intentará resolver `floci-demo-artefactos.localhost`, colgará el timeout de red o fallará con `no such host`.

> **Si algo falla:**
> - **Puerto `4566` ocupado al arrancar Floci:** Comprueba con `docker ps` si ya tienes una instancia anterior corriendo y reutilízala o elimínala con `docker rm -f floci-iac`.
> - **`Error: validating provider credentials`:** Revisa que las tres banderas `skip_credentials_validation`, `skip_metadata_api_check` y `skip_requesting_account_id` estén en `true`.

> **Dudas frecuentes:**
> - *¿Este mismo `main.tf` sirve luego para AWS real?* Sí: basta mover el bloque `endpoints {}` a una configuración separada para desarrollo local o pasar endpoints por variables según el entorno.

#### Ejercicio verificable 1
¿Qué opción booleana dentro de `provider "aws"` obliga a Terraform a usar rutas `http://localhost:4566/mi-bucket` en lugar de subdominios DNS al hablar con Floci?

**Respuesta esperada:** s3_use_path_style
</details>

### Tema 2: Variables de entrada, tipos estrictos y archivos `tfvars` · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- parametrizar nombres, regiones y etiquetas con bloques `variable` tipados (`string`, `number`, `bool`, `map`, `object`);
- separar código de datos mediante archivos `variables.tf` y `dev.tfvars` / `prod.tfvars`;
- aplicar la jerarquía de precedencia de variables en Terraform (`default` < `terraform.tfvars` < `-var-file` < `-var`).

> **Antes de seguir:** Hardcodear valores como `"floci-demo-artefactos"` dentro de `main.tf` obliga a copiar y editar el archivo cada vez que alguien quiere levantar un entorno distinto.

> **Problema real:** Un desarrollador copia la carpeta de desarrollo para crear `staging` y cambia a mano cuatro nombres en `main.tf`, pero olvida cambiar el sufijo de un quinto recurso. Al aplicar en `staging`, modifica sin querer el bucket de desarrollo por compartir el mismo nombre fijo.

> **Modelo mental:** Un archivo `main.tf` bien escrito es como una función reutilizable:
> - **`variables.tf`** declara la firma de entrada (qué parámetros espera recibir, de qué tipo y con qué valor por defecto si es opcional).
> - **`*.tfvars`** son los argumentos concretos que pasas para cada entorno (`dev.tfvars`, `qa.tfvars`), manteniendo intacta la lógica común.

#### Cómo funciona

```mermaid
flowchart LR
  V["variables.tf (contrato y tipos)"] --> M["main.tf (lógica paramétrica)"]
  TFV["dev.tfvars (-var-file=dev.tfvars)"] -->|"Sobrescribe defaults"| M
  CLI["-var 'entorno=qa'"] -->|"Máxima prioridad"| M
```

1. **Tipado explícito:** Declarar `type = string`, `type = map(string)` o `type = object({...})` atrapa errores de forma inmediata durante `plan` antes de llamar a ninguna API.
2. **Carga automática vs explícita:** Terraform carga automáticamente `terraform.tfvars` y `*.auto.tfvars`; para archivos por entorno como `dev.tfvars` usas `terraform plan -var-file=dev.tfvars`.
3. **Precedencia clara:** Un `-var` pasado en línea de comandos o una variable `TF_VAR_nombre` siempre gana sobre `.tfvars`, y este sobre `default`.

#### Glosario del tema
- **Archivo `.tfvars`:** Archivo de asignación de valores concretos para las variables declaradas en un módulo raíz, separado del código HCL estructural.
- **`TF_VAR_<nombre>`:** Convención de variables de entorno que Terraform lee automáticamente para rellenar la variable `<nombre>` sin pasar `-var`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura de Tienda Aurora en código** · Carpeta `~/labs/iac/m1` · Archivo/entorno `variables.tf` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/iac/m1` · Ejecución: `cd ~/iac-lab-m1/floci-s3`.

Refactoriza el proyecto de Floci extrayendo el entorno, prefijo y etiquetas hacia `variables.tf` y un archivo `dev.tfvars`:

```bash
cd ~/iac-lab-m1/floci-s3
cat <<'EOF' > variables.tf
variable "proyecto" {
  description = "Nombre corto del proyecto para prefijos de recursos"
  type        = string
}

variable "entorno" {
  description = "Entorno de despliegue"
  type        = string
  default     = "dev"
}

variable "etiquetas" {
  description = "Etiquetas comunes aplicadas a todos los recursos"
  type        = map(string)
  default = {
    managed_by = "terraform"
  }
}
EOF

cat <<'EOF' > dev.tfvars
proyecto = "academia-floci"
entorno  = "dev"
etiquetas = {
  managed_by = "terraform"
  equipo     = "plataforma"
}
EOF
```

Actualiza `resource "aws_s3_bucket" "arte"` en `main.tf` para consumir esas variables y prueba distintos valores con `-var-file`:

```bash
cat <<'EOF' > main.tf
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.70"
    }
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
    s3 = "http://localhost:4566"
  }
}

resource "aws_s3_bucket" "arte" {
  bucket        = "${var.proyecto}-${var.entorno}-artefactos"
  force_destroy = true
  tags          = merge(var.etiquetas, { env = var.entorno })
}
EOF

terraform plan -var-file=dev.tfvars
terraform apply -var-file=dev.tfvars -auto-approve
```

> **Salida esperada:** El plan propone reemplazar el bucket anterior por `academia-floci-dev-artefactos` con las etiquetas combinadas mediante `merge(...)`.

> **Trampa común:** Declarar una variable sin `default` esperando que Terraform la invente, o colocar archivos `secrets.tfvars` con claves reales dentro de Git sin incluirlos en `.gitignore`.

> **Si algo falla:**
> - **Terraform pregunta valores interactivamente en pantalla (`var.proyecto`):** Olvidaste pasar `-var-file=dev.tfvars` al comando `plan` o `apply`.

> **Dudas frecuentes:**
> - *¿Qué hace la función `merge(mapaA, mapaB)`?* Combina ambos mapas en uno solo; si una clave aparece en ambos, prevalece el valor del último mapa (`{ env = var.entorno }`).

#### Ejercicio verificable 2
Si tienes `entorno = "dev"` en `default`, `entorno = "staging"` en `terraform.tfvars` y ejecutas `terraform plan -var="entorno=qa"`, ¿qué valor usará Terraform?

**Respuesta esperada:** qa
</details>

### Tema 3: Data sources de solo lectura y outputs útiles · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- consultar atributos de recursos ya existentes fuera de tu módulo usando bloques `data`;
- exponer valores calculados (ARNs, URLs, nombres) mediante `outputs.tf` y leerlos en formato legible o JSON;
- combinar `resource`, `data` y `output` en un flujo automatizable por otros scripts o módulos.

> **Antes de seguir:** En plataformas reales casi nunca creas todo en un único archivo gigante; el equipo de redes crea la VPC y tu aplicación únicamente la **consulta** con un `data` source para saber dónde desplegar.

> **Problema real:** Un equipo declara un bucket compartido de auditoría con `resource "aws_s3_bucket"` dentro de un servicio de pruebas. Cuando terminan la demo y ejecutan `terraform destroy`, borran el bucket compartido de toda la empresa.

> **Modelo mental:** Un **`resource`** equivale a ser propietario de la casa (la construyes, la pintas y si la quitas de la lista, la demueles). Un **`data` source** equivale a consultar el registro público municipal (lees la dirección oficial y sus medidas, pero jamás puedes demolerla). Por su parte, un **`output`** es la tarjeta de presentación que el proyecto imprime al terminar para que el siguiente script o módulo sepa qué se creó.

#### Cómo funciona

```mermaid
flowchart LR
  Data["data aws_s3_bucket existente"] -->|"Solo lectura (nunca destruye)"| Ref["Atributos: arn, bucket_domain_name"]
  Res["resource aws_s3_bucket arte"] -->|"Propiedad total"| Out["outputs.tf (bucket_arn, endpoint_local)"]
  Out -->|"terraform output -raw / -json"| Script["Script o módulo consumidor"]
```

1. **Consulta segura (`data`):** Busca un objeto existente por nombre o filtros sin asumir propiedad sobre su ciclo de vida.
2. **Contratos de salida (`output`):** Expón solo los datos que otros necesitan (`arn`, `id`, URL local), evitando volcar configuraciones internas innecesarias.
3. **Consumo automático (`-raw` / `-json`):** `terraform output -raw nombre` entrega la cadena limpia sin comillas, ideal para pasársela a `aws` CLI o scripts CI.

#### Glosario del tema
- **Data source (`data`):** Bloque HCL de solo lectura que consulta información de recursos existentes o externos durante la fase de planificación.
- **Output (`output`):** Valor de retorno declarado por un módulo Terraform, visible tras `apply` o consultable con `terraform output`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura de Tienda Aurora en código** · Carpeta `~/labs/iac/m1` · Archivo/entorno `outputs.tf` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/iac/m1` · Ejecución: `cd ~/iac-lab-m1/floci-s3`.

Añade un `data` source que lea el bucket ya creado en Floci y expón sus atributos en `outputs.tf`:

```bash
cd ~/iac-lab-m1/floci-s3
cat <<'EOF' > outputs.tf
output "bucket_nombre" {
  description = "Nombre del bucket S3 creado en Floci"
  value       = aws_s3_bucket.arte.bucket
}

output "bucket_arn_consultado" {
  description = "ARN leído mediante data source de solo lectura"
  value       = data.aws_s3_bucket.verificado.arn
}

output "url_floci" {
  description = "Endpoint path-style local en Floci"
  value       = "http://localhost:4566/${aws_s3_bucket.arte.bucket}"
}
EOF

cat <<'EOF' >> main.tf

data "aws_s3_bucket" "verificado" {
  bucket = aws_s3_bucket.arte.bucket
}
EOF

terraform apply -var-file=dev.tfvars -auto-approve
terraform output
terraform output -raw bucket_arn_consultado && echo ""
```

> **Salida esperada:** `terraform output` lista los tres valores (`bucket_nombre`, `bucket_arn_consultado` con `arn:aws:s3:::academia-floci-dev-artefactos`, y `url_floci`), y `terraform output -raw` imprime el ARN sin comillas.

> **Trampa común:** Intentar leer un `data` source que apunta a un recurso que aún no existe sin referenciarlo mediante dependencia (escribir una cadena fija en vez de `aws_s3_bucket.arte.bucket`): durante el primer `plan` Terraform intenta consultar el `data` antes de crear el bucket y falla con `NotFound`.

> **Si algo falla:**
> - **`terraform output` imprime vacío o advierte que no hay outputs:** Recuerda que los outputs recién añadidos solo aparecen en el estado tras ejecutar `terraform apply` (o `terraform refresh`).

> **Dudas frecuentes:**
> - *¿Puedo ocultar un output que contiene una contraseña o token?* Sí, añade `sensitive = true` dentro del bloque `output`, aunque recuerda que eso solo oculta el texto en pantalla y no en el estado (lo resolveremos a fondo en el Módulo 6).

#### Ejercicio verificable 3
¿Qué bandera de `terraform output` debes usar en un script Bash para obtener el valor de texto limpio sin comillas alrededor?

**Respuesta esperada:** -raw
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Valida la integración completa contra Floci local:
1. Comprueba con `curl -sf http://localhost:4566/_floci/health` que tu instancia Floci sigue sana.
2. Ejecuta `terraform plan -var-file=dev.tfvars` y confirma `No changes.` sobre el bucket aprovisionado en Floci.
3. Limpia el laboratorio cuando termines con `terraform destroy -var-file=dev.tfvars -auto-approve` y `docker rm -f floci-iac`.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Proyecto Terraform conectado a Floci local con variables tipadas, data source y outputs* en `~/labs/iac/m1`. En el [Módulo 2: Estado y locking](/curso/iac/2) tomarás exactamente esta base para construir **Estado de Terraform, backend S3 en Floci y locking**.
