# Módulo 2: Estado de Terraform, backend S3 en Floci y locking

> **Tu punto de partida real:** Ya parametrizas recursos en Floci local, pero tu archivo `terraform.tfstate` vive únicamente en tu portátil. Si alguien más del equipo o un servidor de CI ejecuta `apply` desde otra máquina, no verá tus cambios y romperá el entorno. Aquí entiendes el archivo de estado por dentro, configuras un **backend S3 remoto sobre Floci** con bloqueo nativo (`use_lockfile`) y divides tu infraestructura por capas para reducir riesgos.

> **De dónde venimos:** En el [Módulo 1: Floci local y HCL](/curso/iac/1) cerraste *Proyecto Terraform conectado a Floci local con variables tipadas, data source y outputs*. Ahora abres `~/labs/iac/m2` dentro del proyecto **Infraestructura de Tienda Aurora en código** para dar el siguiente paso lógico: **Estado de Terraform, backend S3 en Floci y locking**.

## Aprende construyendo

### Tema 1: Qué guarda `terraform.tfstate` y por qué nunca se edita a mano · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar qué información exacta almacena `terraform.tfstate` (mapeo de IDs reales, atributos, dependencias y `serial`);
- utilizar subcomandos seguros de inspección (`terraform state list`, `terraform state show`) en lugar de abrir el JSON manualmente;
- diagnosticar por qué borrar o editar a mano `terraform.tfstate` provoca recursos huérfanos o errores de integridad.

> **Antes de seguir:** Terraform es una herramienta sin servidor propio; su única memoria sobre qué recursos creó la última vez es el archivo JSON `terraform.tfstate`.

> **Problema real:** Un desarrollador ve una errata en una etiqueta dentro de `terraform.tfstate`, abre el archivo en su editor, cambia dos líneas a mano y lo guarda. En el siguiente `apply`, la suma de verificación o el campo `lineage`/`serial` queda inconsistente, o peor aún, borra por accidente un bloque entero dejando una base de datos real viva en la nube que Terraform ya no controla.

> **Modelo mental:** `terraform.tfstate` es el **libro contable oficial** que vincula cada nombre lógico de tu código (`aws_s3_bucket.arte`) con el identificador único real en la nube (`arn:aws:s3:::...`). Nunca modificas un libro contable con lápiz y corrector; usas asientos oficiales (`terraform state mv`, `terraform state rm`, o bloques declarativos `moved`/`import`) para mantener intactos el `serial` y el grafo de dependencias.

#### Cómo funciona

```mermaid
flowchart LR
  HCL["Código HCL (aws_s3_bucket.arte)"] --> Map["terraform.tfstate (serial + lineage)"]
  Map -->|"Mapea ID real"| Cloud["Recurso real en Floci / AWS"]
  CLI["terraform state list / show"] -->|"Lectura segura"| Map
```

1. **Vínculo lógico-real:** Sin el state, Terraform no sabría si `aws_s3_bucket.arte` corresponde al bucket `mi-app-123` existente o si debe intentar crear uno nuevo.
2. **Metadatos de control:** El state guarda `version`, `terraform_version`, un número `serial` que crece en cada escritura y un `lineage` único para impedir mezclar estados de proyectos distintos.
3. **Inspección de solo lectura:** Usa `terraform state list` para enumerar direcciones activas y `terraform state show <direccion>` para inspeccionar todos sus atributos reales sin tocar el archivo.

#### Glosario del tema
- **`terraform.tfstate`:** Archivo JSON donde Terraform registra el mapeo entre bloques HCL y recursos reales aprovisionados, además de sus atributos actuales y dependencias.
- **`lineage` y `serial`:** Identificador único del estado y contador incremental de revisiones que impiden sobrescribir un estado nuevo con uno antiguo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura de Tienda Aurora en código** · Carpeta `~/labs/iac/m2` · Archivo/entorno terminal en `~/labs/iac/m2` · Estado previo: arrancas limpio en `~/labs/iac/m2` tras completar la preparación inicial del capítulo · Ejecución: `mkdir -p ~/iac-lab-m2/state-demo && cd ~/iac-lab-m2/state-demo`.

Crea un recurso rápido en Floci o local e inspecciona su representación en el estado mediante los comandos oficiales de `terraform state`:

```bash
mkdir -p ~/iac-lab-m2/state-demo && cd ~/iac-lab-m2/state-demo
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

resource "local_file" "registro" {
  filename = "${path.module}/registro.txt"
  content  = "v1"
}
EOF

terraform init
terraform apply -auto-approve
terraform state list
terraform state show local_file.registro
grep -E '"serial"|"lineage"' terraform.tfstate
```

> **Salida esperada:** `terraform state list` imprime `local_file.registro`; `state show` detalla `filename`, `content` y `content_sha256`; `grep` muestra `"serial": 1` y un UUID en `"lineage"`.

> **Trampa común:** Subir `terraform.tfstate` (y `terraform.tfstate.backup`) a un repositorio Git público o compartido: además de causar conflictos de merge constantes, el state guarda valores en texto plano incluidos muchos atributos sensibles.

> **Si algo falla:**
> - **`terraform state list` devuelve vacío:** Aún no has ejecutado `terraform apply` en ese directorio o estás en una carpeta distinta a la que contiene el state.

> **Dudas frecuentes:**
> - *¿Para qué sirve `terraform state rm`?* Saca un recurso del seguimiento de Terraform **sin destruirlo en la nube**; es útil cuando transfieres un recurso a otro proyecto antes de reimportarlo allí.

#### Ejercicio verificable 1
¿Qué par de campos dentro de `terraform.tfstate` identifican de forma única la historia del estado y el número de versión de cada escritura para evitar sobrescrituras antiguas?

**Respuesta esperada:** lineage y serial
</details>

### Tema 2: Backend remoto S3 contra Floci con `use_lockfile` · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar qué resuelve un **backend remoto** frente al archivo local y cómo funciona el **state locking**;
- configurar un `backend "s3"` apuntando a un bucket en **Floci** usando bloqueo nativo por lockfile (`use_lockfile = true`, disponible desde Terraform 1.10+ / OpenTofu 1.10+);
- migrar un estado local existente hacia el backend remoto mediante `terraform init -migrate-state`.

> **Antes de seguir:** Hasta Terraform 1.9, el backend S3 necesitaba crear aparte una tabla DynamoDB para gestionar el bloqueo; desde Terraform 1.10+, S3 soporta bloqueo nativo con `use_lockfile = true` aprovechando escrituras condicionales atómicas del propio bucket.

> **Problema real:** Dos pipelines de CI arrancan casi a la vez tras dos merges seguidos. Sin bloqueo (*locking*), ambos leen la misma versión `serial: 4` de S3, ambos aplican cambios paralelos y el segundo sobrescribe el estado del primero dejando infraestructura fantasma en AWS.

> **Modelo mental:** Un **backend remoto S3** traslada el libro contable desde tu disco duro hacia un archivo central compartido (`key = "dev/app.tfstate"`). Activar **`use_lockfile = true`** coloca un cartel automático de *"Ocupado — escribiendo cambios"* (`app.tfstate.tflock`) dentro del mismo bucket mientras dura un `plan` o `apply`, obligando a cualquier otra ejecución simultánea a esperar o abortar limpia sin corromper nada.

#### Cómo funciona

```mermaid
sequenceDiagram
  CI1->>FlociS3: Adquiere app.tfstate.tflock (use_lockfile=true)
  CI2->>FlociS3: Intenta lock paralelo -> BLOQUEADO (Error acquiring state lock)
  CI1->>FlociS3: Lee serial N -> Aplica cambios -> Sube serial N+1
  CI1->>FlociS3: Libera app.tfstate.tflock
```

1. **Bootstrap del bucket:** Primero creas el bucket que guardará los estados (por ejemplo `tf-state-floci`), normalmente con versionado activado para poder recuperar estados anteriores.
2. **Bloque `terraform { backend "s3" { ... } }`:** Declaras `bucket`, `key`, `region`, `use_lockfile = true` y, al usar Floci local, `endpoints = { s3 = "http://localhost:4566" }` más `use_path_style = true`.
3. **Migración segura:** Al correr `terraform init -migrate-state`, Terraform detecta el estado local previo y te pide confirmación para copiarlo íntegramente al bucket remoto.

#### Glosario del tema
- **Backend remoto:** Ubicación centralizada (como S3, GCS o Azure Blob) donde Terraform guarda y lee su estado compartido en lugar del disco local.
- **State Locking (`use_lockfile`):** Mecanismo de exclusión mutua que impide que dos operaciones `apply` modifiquen simultáneamente el mismo archivo de estado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura de Tienda Aurora en código** · Carpeta `~/labs/iac/m2` · Archivo/entorno terminal en `~/labs/iac/m2` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/iac/m2` · Ejecución: `docker ps --filter name=floci-iac --format '{{.Names}}' | grep -q floci-iac || \`.

Asegúrate de tener Floci corriendo en `localhost:4566`, crea un bucket dedicado para estados y configura el backend S3 remoto con `use_lockfile = true`:

```bash
docker ps --filter name=floci-iac --format '{{.Names}}' | grep -q floci-iac || \
  docker run -d --name floci-iac -p 127.0.0.1:4566:4566 floci/floci:latest
curl -sf http://localhost:4566/_floci/health

# Paso 1: Crear el bucket para almacenar estados usando AWS CLI apuntando a Floci (o con un módulo bootstrap)
AWS_ACCESS_KEY_ID=test AWS_SECRET_ACCESS_KEY=test AWS_DEFAULT_REGION=us-east-1 \
  aws --endpoint-url=http://localhost:4566 s3 mb s3://floci-tfstate-remoto || true
```

Configura el proyecto con `backend "s3"` sobre Floci y comprueba la migración:

```bash
mkdir -p ~/iac-lab-m2/backend-s3 && cd ~/iac-lab-m2/backend-s3
cat <<'EOF' > main.tf
terraform {
  required_version = ">= 1.10"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.70"
    }
  }
  backend "s3" {
    bucket                      = "floci-tfstate-remoto"
    key                         = "apps/demo/terraform.tfstate"
    region                      = "us-east-1"
    access_key                  = "test"
    secret_key                  = "test"
    skip_credentials_validation = true
    skip_metadata_api_check     = true
    skip_requesting_account_id  = true
    skip_s3_checksum            = true
    use_path_style              = true
    use_lockfile                = true
    endpoints = {
      s3 = "http://localhost:4566"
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

resource "aws_s3_bucket" "app_datos" {
  bucket        = "floci-app-datos-m2"
  force_destroy = true
}
EOF

terraform init -migrate-state
terraform apply -auto-approve
```

> **Salida esperada:** `Successfully configured the backend "s3"!`, crea `floci-app-datos-m2` y el archivo `terraform.tfstate` ya no aparece en tu carpeta local (reside en `s3://floci-tfstate-remoto/apps/demo/terraform.tfstate`).

> **Trampa común:** Intentar usar variables (`var.bucket_name`) dentro del bloque `terraform { backend "s3" { ... } }`: Terraform inicializa el backend **antes** de evaluar variables ni expresiones HCL, así que exige valores literales o archivos `-backend-config=backend.hcl`.

> **Si algo falla:**
> - **Error `Backend configuration changed` tras editar una línea del bloque `backend`:** Ejecuta `terraform init -reconfigure` (si quieres empezar limpio) o `terraform init -migrate-state` (para trasladar el estado anterior).
> - **Un proceso abortado dejó el lock huérfano:** Confirma primero que ningún compañero ni pipeline esté corriendo y libera el lock con `terraform force-unlock <LOCK_ID>`.

> **Dudas frecuentes:**
> - *¿Es buena práctica poner `access_key` y `secret_key` fijas dentro de `backend "s3"`?* Solo en prácticas locales contra Floci; en producción esos valores nunca se escriben en HCL, sino que llegan por credenciales temporales OIDC o perfil AWS del entorno.

#### Ejercicio verificable 2
¿Qué atributo del bloque `backend "s3"` activa el bloqueo nativo de estado mediante archivo `.tflock` en Terraform 1.10+ sin necesidad de crear una tabla DynamoDB?

**Respuesta esperada:** use_lockfile
</details>

### Tema 3: Separación de estados por entorno y capa (blast radius) · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar qué es el **radio de impacto (*blast radius*)** en un único estado monolítico;
- estructurar un repositorio real separando capas (`01-red`, `02-datos`, `03-app`) y entornos (`dev`, `prod`);
- compartir salidas entre estados independientes usando el data source `terraform_remote_state` o parámetros SSM.

> **Antes de seguir:** Cuantos más recursos metas en un mismo archivo `terraform.tfstate`, más lento será cada `terraform plan` y mayor será el daño potencial si un cambio o permiso erróneo sale mal.

> **Problema real:** Un repositorio mete la VPC, las bases de datos de producción, los buckets de clientes y treinta microservicios dentro de un único `terraform.tfstate`. Un ingeniero modifica una regla menor en un microservicio, comete un error con una variable y bloquea el estado de toda la empresa durante una hora o arriesga tocar la capa de red al desplegar la app.

> **Modelo mental:** Piensa en los compartimentos estancos de un barco: si entra agua en el camarote de proa (**capa `app`**), cierras la compuerta y el resto del barco (**capa `red`** y **capa `datos`**) ni se entera ni se hunde. Dividir los estados por entorno (`dev` vs `prod`) y por frecuencia de cambio (`red` cambia cada meses; `app` cambia cada día) hace cada `plan` instantáneo y seguro.

#### Cómo funciona

```mermaid
flowchart LR
  Capa1["Capa 01-base (state: base/terraform.tfstate)"] -->|"Publica output nombre_bucket"| SSM["terraform_remote_state / SSM Parameter"]
  SSM -->|"Solo lectura"| Capa2["Capa 02-app (state: app/terraform.tfstate)"]
```

1. **Aislamiento por entorno:** `dev` y `prod` nunca comparten archivo de estado; usan rutas distintas (`key = "dev/app.tfstate"` y `key = "prod/app.tfstate"`).
2. **Aislamiento por ritmo de cambio:** Separa recursos fundacionales (redes, registros, KMS) de recursos frecuentes (servicios, colas SQS).
3. **Puente limpio entre capas:** La capa superior lee únicamente los outputs públicos de la capa inferior con `data "terraform_remote_state"` (o mejor aún, leyendo parámetros publicados en SSM Parameter Store para evitar permisos de lectura sobre el state completo).

#### Glosario del tema
- **Blast radius (radio de impacto):** Cantidad máxima de infraestructura y servicios que pueden verse afectados por un fallo, error humano o corrupción de un archivo de estado.
- **`terraform_remote_state`:** Data source integrado que lee los `outputs` de otro estado remoto en modo solo lectura para conectar capas independientes.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura de Tienda Aurora en código** · Carpeta `~/labs/iac/m2` · Archivo/entorno terminal en `~/labs/iac/m2` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/iac/m2` · Ejecución: `mkdir -p ~/iac-lab-m2/capas/01-base ~/iac-lab-m2/capas/02-consumidor`.

Crea dos capas separadas (`01-base` y `02-consumidor`) donde la segunda lee por `terraform_remote_state` el output publicado por la primera en tu bucket de Floci:

```bash
mkdir -p ~/iac-lab-m2/capas/01-base ~/iac-lab-m2/capas/02-consumidor

cat <<'EOF' > ~/iac-lab-m2/capas/01-base/main.tf
terraform {
  backend "s3" {
    bucket                      = "floci-tfstate-remoto"
    key                         = "capas/01-base/terraform.tfstate"
    region                      = "us-east-1"
    access_key                  = "test"
    secret_key                  = "test"
    skip_credentials_validation = true
    skip_metadata_api_check     = true
    skip_requesting_account_id  = true
    skip_s3_checksum            = true
    use_path_style              = true
    use_lockfile                = true
    endpoints                   = { s3 = "http://localhost:4566" }
  }
}

output "prefijo_plataforma" {
  value = "floci-plat-v1"
}
EOF

cat <<'EOF' > ~/iac-lab-m2/capas/02-consumidor/main.tf
data "terraform_remote_state" "base" {
  backend = "s3"
  config = {
    bucket                      = "floci-tfstate-remoto"
    key                         = "capas/01-base/terraform.tfstate"
    region                      = "us-east-1"
    access_key                  = "test"
    secret_key                  = "test"
    skip_credentials_validation = true
    skip_metadata_api_check     = true
    skip_requesting_account_id  = true
    skip_s3_checksum            = true
    use_path_style              = true
    endpoints                   = { s3 = "http://localhost:4566" }
  }
}

output "prefijo_heredado" {
  value = "${data.terraform_remote_state.base.outputs.prefijo_plataforma}-servicio"
}
EOF

(cd ~/iac-lab-m2/capas/01-base && terraform init && terraform apply -auto-approve)
(cd ~/iac-lab-m2/capas/02-consumidor && terraform init && terraform apply -auto-approve)
```

> **Salida esperada:** `02-consumidor` imprime `prefijo_heredado = "floci-plat-v1-servicio"` consultando directamente el estado remoto de `01-base` sin acoplar sus recursos ni sus bloqueos.

> **Trampa común:** Crear referencias circulares donde la capa A lee un output de la capa B y la capa B lee un output de la capa A: el grafo de despliegue se vuelve imposible de aplicar desde cero.

> **Si algo falla:**
> - **Error `Unable to find remote state` en `02-consumidor`:** Debes ejecutar `terraform apply` en `01-base` antes para que exista el archivo `.tfstate` en el bucket S3.

> **Dudas frecuentes:**
> - *¿Existe una alternativa más desacoplada que `terraform_remote_state`?* Sí: la capa `01-base` escribe sus valores en SSM Parameter Store (`aws_ssm_parameter`) y `02-consumidor` los lee con `data "aws_ssm_parameter"`, así ni siquiera necesita permiso S3 sobre el estado de red.

#### Ejercicio verificable 3
¿Qué ventaja principal ofrece dividir un proyecto grande en capas con estados remotos separados (`01-red`, `02-datos`, `03-app`) frente a mantener todo en un solo `terraform.tfstate`?

**Respuesta esperada:** Reducir el blast radius (radio de impacto) y acelerar cada plan/apply aislando fallos por capa
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Verifica tu arquitectura de estado remoto sobre Floci:
1. Comprueba con `aws --endpoint-url=http://localhost:4566 s3 ls s3://floci-tfstate-remoto --recursive` que tus archivos `.tfstate` remotos viven organizados por capa en Floci.
2. Verifica que `terraform state list` en `backend-s3` responde consultando el estado remoto sin guardar `terraform.tfstate` en tu directorio local.
3. Ejecuta `terraform destroy -auto-approve` en los laboratorios creados si deseas limpiar el bucket de pruebas.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Backend S3 remoto sobre Floci con bloqueo activo y estados divididos por capa* en `~/labs/iac/m2`. En el [Módulo 3: Módulos y for_each](/curso/iac/3) tomarás exactamente esta base para construir **Módulos reutilizables, for_each y validaciones**.
