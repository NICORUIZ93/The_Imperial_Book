# Módulo 7: Policy as Code (OPA/`tfsec`), detección de drift y GitOps CI/CD reproducible

> **Tu punto de partida real:** Has recorrido todo el camino desde los primeros bloques HCL hasta módulos probados, estado cifrado, Floci local y seguridad IAM. En este capítulo maestro final cierras la arquitectura de nivel experto: impides despliegues inseguros automáticamente mediante **Policy as Code** con **OPA/Conftest** y **`tfsec`**, detectas cambios manuales en caliente (**drift**) con `-refresh-only`, y construyes un **pipeline GitOps CI/CD reproducible** con `plan` en Pull Request y `apply` tras aprobación.

> **De dónde venimos:** En el [Módulo 6: OpenTofu y seguridad](/curso/iac/6) cerraste *Proyecto OpenTofu con state cifrado, manejo efímero de secretos y rol IAM acotado*. Ahora abres `~/labs/iac/m7` dentro del proyecto **Infraestructura de Tienda Aurora en código** para dar el siguiente paso lógico: **Policy as Code (OPA/tfsec), detección de drift y GitOps CI/CD reproducible**.

## Aprende construyendo

### Tema 1: Policy as Code sobre `terraform plan` con OPA Conftest y `tfsec` · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir el análisis estático sobre código HCL (`tfsec` / Trivy) de la evaluación sobre el plan resuelto (**OPA / Conftest** sobre `tfplan.json`);
- escribir reglas en lenguaje **Rego** que bloqueen automáticamente buckets sin cifrado, etiquetas faltantes o destrucciones masivas antes de aplicar;
- integrar ambas validaciones como puertas automáticas (*quality gates*) que devuelven código de salida distinto de cero al fallar.

> **Antes de seguir:** Revisar un `terraform plan` de 400 líneas a ojo humano en cada Pull Request es lento y propenso a olvidos; las máquinas sí pueden auditar cada recurso calculado en milisegundos sin distraerse.

> **Problema real:** Un equipo confía en revisiones manuales de código para asegurar que todo bucket S3 lleve cifrado y bloqueo público, y que nadie borre bases de datos por error. Un viernes, dentro de un módulo parametrizado por variables complejas, pasa inadvertido un `public_access_block = false`: `tfsec` sobre el archivo suelto no conocía el valor final de la variable de producción y el bucket queda abierto en internet.

> **Modelo mental:**
> - **Análisis estático (`tfsec` / `trivy config`)** es el **corrector ortográfico** que lee tus `.tf` buscando malas prácticas obvias al instante.
> - **OPA / Conftest sobre `tfplan.json`** es el **inspector de aduanas** que abre el paquete ya resuelto (`terraform show -json plan.bin`), donde todas las variables, bucles `for_each` y módulos ya tienen sus valores finales exactos, y aplica tus leyes corporativas escritas en **Rego** (*"ningún plan puede crear un bucket sin etiqueta `entorno`, ni destruir más de 2 recursos a la vez"*).

#### Cómo funciona

```mermaid
flowchart LR
  HCL["Código .tf"] -->|"Escaneo estático rápido"| TFSec["tfsec / trivy config"]
  HCL --> Plan["terraform plan -out=tfplan.bin"]
  Plan -->|"terraform show -json"| JSON["tfplan.json (valores finales resueltos)"]
  JSON -->|"Reglas Rego"| OPA["Conftest / OPA -> deny si incumple política"]
```

1. **Primera barrera (`tfsec` / `trivy config`):** Detecta errores conocidos (puertos `0.0.0.0/0`, falta de cifrado KMS, políticas IAM abiertas) sin necesitar siquiera credenciales ni estado.
2. **Segunda barrera (`terraform show -json` + OPA):** Convierte el plan binario en JSON estándar donde `resource_changes` detalla cada acción (`create`, `update`, `delete`) y atributo real (`change.after`).
3. **Reglas Rego bloqueantes:** Cualquier regla `deny contains msg if { ... }` que coincida hace fallar a `conftest test tfplan.json` con código de salida `1`, deteniendo el merge o despliegue automáticamente.

#### Glosario del tema
- **Policy as Code (PaC):** Práctica de expresar reglas de seguridad, cumplimiento y gobernanza en código versionado y ejecutable automáticamente dentro de CI/CD.
- **OPA (Open Policy Agent) y Rego:** Motor de políticas de propósito general y su lenguaje declarativo (`Rego`) utilizado para evaluar estructuras JSON como `tfplan.json` mediante herramientas como `conftest`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura de Tienda Aurora en código** · Carpeta `~/labs/iac/m7` · Archivo/entorno `tfplan.json` · Estado previo: arrancas limpio en `~/labs/iac/m7` tras completar la preparación inicial del capítulo · Ejecución: `docker ps --filter name=floci-iac --format '{{.Names}}' | grep -q floci-iac || \`.

Genera un plan real apuntando a Floci local, expórtalo a JSON y audítalo con una regla Rego real de **Conftest** + análisis estático **`tfsec`** (usando Docker para no depender de instalaciones manuales):

```bash
docker ps --filter name=floci-iac --format '{{.Names}}' | grep -q floci-iac || \
  docker run -d --name floci-iac -p 127.0.0.1:4566:4566 floci/floci:latest

mkdir -p ~/iac-lab-m7/policy-lab/policy && cd ~/iac-lab-m7/policy-lab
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
  endpoints { s3 = "http://localhost:4566" }
}

resource "aws_s3_bucket" "sin_etiqueta" {
  bucket        = "floci-policy-test-bucket"
  force_destroy = true
}
EOF

cat <<'EOF' > policy/s3_rules.rego
package main

import rego.v1

deny contains msg if {
  rc := input.resource_changes[_]
  rc.type == "aws_s3_bucket"
  rc.change.actions[_] != "delete"
  not rc.change.after.tags.entorno
  msg := sprintf("El bucket %s debe incluir la etiqueta obligatoria 'entorno'.", [rc.address])
}
EOF

terraform init
terraform plan -out=tfplan.bin
terraform show -json tfplan.bin > tfplan.json

docker run --rm -v "$PWD":/project openpolicyagent/conftest test /project/tfplan.json -p /project/policy || echo "Bloqueado por OPA correctamente"
docker run --rm -v "$PWD":/src aquasec/tfsec /src --soft-fail
```

> **Salida esperada:** `conftest` imprime `FAIL - /project/tfplan.json - main - El bucket aws_s3_bucket.sin_etiqueta debe incluir la etiqueta obligatoria 'entorno'.` y devuelve código de error `1`; `tfsec` señala además las alertas estáticas sobre el bucket (como ausencia de `aws_s3_bucket_public_access_block` o versionado). Si añades `tags = { entorno = "prod" }`, regeneras `tfplan.json` y vuelves a correr `conftest`, pasa en verde (`0 failures`).

> **Trampa común:** Analizar únicamente los archivos `.tf` con `tfsec` olvidando auditar `tfplan.json`: los módulos externos o expresiones condicionales complejas solo resuelven sus valores definitivos dentro del plan generado.

> **Si algo falla:**
> - **Error de sintaxis `import rego.v1` en versiones antiguas de Conftest:** Usa una imagen reciente (`openpolicyagent/conftest:v0.56.0` o superior) o sustituye `deny contains msg if` por `deny[msg]`.

> **Dudas frecuentes:**
> - *¿Puedo crear políticas OPA que prohíban destruir recursos sin autorización?* Sí: basta inspeccionar `"delete" in rc.change.actions` en Rego y bloquear cualquier plan que intente eliminar bases de datos o superar un umbral máximo de destrucciones.

#### Ejercicio verificable 1
¿Por qué evaluar reglas Rego de OPA sobre `tfplan.json` (`terraform show -json`) detecta incumplimientos que un escáner estático sobre `.tf` puede pasar por alto?

**Respuesta esperada:** Porque tfplan.json contiene todos los valores ya resueltos de variables, expresiones y módulos antes de aplicar
</details>

### Tema 2: Detección y reconciliación de drift con `plan -refresh-only` · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar qué es el **configuration drift** (deriva entre infraestructura real y el código/estado);
- detectar cambios manuales hechos fuera de Terraform mediante **`terraform plan -refresh-only`**;
- decidir en cada incidente si **revertir** el cambio manual aplicando el código Git o **aceptarlo** actualizando código y estado sin tiempo de caída.

> **Antes de seguir:** Aunque todo el equipo use Terraform, durante un incidente de madrugada alguien suele entrar a la consola web o usar la CLI para abrir un puerto o cambiar una etiqueta rápidamente y luego se olvida de reflejarlo en Git.

> **Problema real:** Un ingeniero cambia manualmente las etiquetas o el bloqueo de un bucket en Floci/AWS durante una emergencia. Semanas después otro compañero despliega una mejora menor y Terraform revierte silenciosamente aquel arreglo de emergencia, reabriendo el incidente original porque nunca nadie detectó el drift a tiempo.

> **Modelo mental:** El **drift** es la diferencia entre el plano oficial del arquitecto (**Git + `tfstate`**) y la obra real construida en el terreno (**AWS / Floci**).
> - **`terraform plan -refresh-only`** recorre el edificio actual y compara qué cambió fuera de los planos sin proponer ninguna demolición ni modificación en la nube: únicamente muestra qué se alteró en el mundo real respecto al `tfstate`.

#### Cómo funciona

```mermaid
flowchart LR
  Manual["Cambio manual externo (CLI / Consola)"] --> Cloud["Realidad en Floci / AWS diverge"]
  Cloud -->|"terraform plan -refresh-only"| Detect["Detecta drift (solo lectura en nube)"]
  Detect -->|"Opción A: fue error humano"| Revert["terraform apply normal (restaura Git)"]
  Detect -->|"Opción B: arreglo válido"| Accept["apply -refresh-only + actualizar .tf en Git"]
```

1. **Detección periódica (`cron` en CI):** Un job nocturno ejecuta `terraform plan -refresh-only -detailed-exitcode` en cada entorno; el código de salida `0` indica cero drift, `1` indica error y **`2`** avisa por Slack/Teams que alguien tocó infraestructura fuera de Git.
2. **Opción A — Revertir a Git:** Si el cambio manual fue indebido, basta correr un `terraform apply` normal para devolver la nube a lo declarado en HCL.
3. **Opción B — Adoptar en código:** Si el cambio manual fue necesario (por ejemplo un ajuste urgente), ejecutas `terraform apply -refresh-only` para sincronizar el `tfstate` y abres inmediatamente un PR actualizando el `.tf` para igualar la realidad.

#### Glosario del tema
- **Configuration Drift:** Desalineación entre el estado declarado en código IaC y el estado real en producción provocada por modificaciones manuales o scripts externos.
- **`-detailed-exitcode`:** Bandera de `terraform plan` que devuelve `0` sin cambios, `1` ante fallo y `2` cuando existen cambios o drift pendientes.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura de Tienda Aurora en código** · Carpeta `~/labs/iac/m7` · Archivo/entorno terminal en `~/labs/iac/m7` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/iac/m7` · Ejecución: `cd ~/iac-lab-m7/policy-lab`.

Aprovisiona un bucket en Floci con Terraform, provoca un cambio manual externo usando AWS CLI contra `localhost:4566` (añadiendo una etiqueta fuera de Terraform) y detecta el drift con `-refresh-only`:

```bash
cd ~/iac-lab-m7/policy-lab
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
  endpoints { s3 = "http://localhost:4566" }
}

resource "aws_s3_bucket" "vigilado" {
  bucket        = "floci-drift-demo"
  force_destroy = true
  tags = {
    entorno = "prod"
  }
}
EOF

terraform init
terraform apply -auto-approve

# Simula cambio manual fuera de Terraform usando AWS CLI contra Floci
AWS_ACCESS_KEY_ID=test AWS_SECRET_ACCESS_KEY=test AWS_DEFAULT_REGION=us-east-1 \
  aws --endpoint-url=http://localhost:4566 s3api put-bucket-tagging \
  --bucket floci-drift-demo \
  --tagging 'TagSet=[{Key=entorno,Value=prod},{Key=parche_manual,Value=si}]'

terraform plan -refresh-only -detailed-exitcode || echo "Código de salida drift detectado: $?"
```

> **Salida esperada:** `terraform plan -refresh-only` muestra `Note: Objects have changed outside of Terraform` señalando la aparición de `parche_manual = "si"`, y devuelve el código de salida `2`. Después puedes revertir el parche manual ejecutando `terraform apply -auto-approve` y limpiar con `terraform destroy -auto-approve`.

> **Trampa común:** Ejecutar `terraform refresh` a secas (comando antiguo desaconsejado) en lugar de `terraform apply -refresh-only`: `terraform refresh` sobrescribe el archivo de estado **sin pedir confirmación ni mostrar el diff antes**, ocultando cambios graves en producción.

> **Si algo falla:**
> - **El comando `aws` CLI no está instalado en tu terminal:** Puedes ejecutarlo dentro del contenedor oficial (`docker run --rm --network host -e AWS_ACCESS_KEY_ID=test -e AWS_SECRET_ACCESS_KEY=test amazon/aws-cli --endpoint-url=http://localhost:4566 ...`) o vía SDK/curl.

> **Dudas frecuentes:**
> - *¿Cada cuánto conviene correr detección de drift en producción?* Muchos equipos programan un workflow diario o cada 6 horas con `-refresh-only -detailed-exitcode` que únicamente notifica alertas sin tocar recursos automáticamente.

#### Ejercicio verificable 2
Cuando ejecutas `terraform plan -refresh-only -detailed-exitcode` en un pipeline nocturno de vigilancia de drift, ¿qué código de salida exacto indica que hay cambios detectados fuera de Terraform?

**Respuesta esperada:** 2
</details>

### Tema 3: Pipeline GitOps CI/CD reproducible con `plan` en PR y `apply` en `main` · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- diseñar el flujo estándar de **GitOps para IaC**: calidad estática + `plan` + OPA en Pull Request, y `apply` único tras aprobación en `main`;
- explicar por qué guardar y verificar el **artefacto de plan** (o revalidar con locking en `main`) evita carreras entre la revisión y el despliegue;
- ensamblar un workflow completo reproducible de GitHub Actions con caché, OIDC sin claves fijas, `tfsec`, Conftest y verificación final contra Floci.

> **Antes de seguir:** Ejecutar `terraform apply` desde el portátil del desarrollador destruye la trazabilidad: nadie sabe qué versión exacta de código se aplicó ni si pasó las pruebas. Todo cambio en producción debe nacer de un Pull Request auditado y ejecutarse exclusivamente desde el pipeline CI/CD.

> **Problema real:** Dos desarrolladores abren Pull Requests distintos al mismo tiempo. Ambos corren `plan` en sus portátiles; el segundo mergea sus cambios sin volver a calcular el plan tras el merge del primero y sobrescribe recursos recién creados, o aplica código que no pasó ni `fmt` ni políticas OPA.

> **Modelo mental:** En un pipeline GitOps profesional de IaC nadie toca la nube desde su ordenador:
> 1. **En el Pull Request:** CI corre `fmt -check`, `validate`, `terraform test`, `tfsec`, genera `tfplan.bin`, lo convierte a `tfplan.json`, corre `conftest` (OPA) y publica el resumen legible del plan como comentario en el PR para revisión humana.
> 2. **Tras el merge a `main`:** CI autentica vía **OIDC** temporal (cero llaves estáticas en GitHub Secrets), vuelve a planificar con state locking activo y aplica únicamente tras cumplir todas las puertas.

#### Cómo funciona

```mermaid
flowchart LR
  PR["Pull Request"] --> Checks["fmt -check + validate + test + tfsec"]
  Checks --> PlanPR["terraform plan -out=tfplan.bin"]
  PlanPR --> OPA["conftest test tfplan.json (OPA)"]
  OPA -->|"Revisión humana + aprobación"| Merge["Merge a rama main"]
  Merge -->|"OIDC + Lock S3"| Apply["terraform apply limpio en main"]
```

1. **Puertas baratas primero:** `fmt -check`, `validate` y `terraform test` corren en segundos antes de contactar ninguna nube.
2. **Comentario del plan en el PR:** Los revisores ven exactamente `+ 1, ~ 0, - 0` junto al resultado de OPA antes de pulsar *Approve*.
3. **Aplicación exclusiva en `main`:** Con `concurrency: group: iac-prod` en GitHub Actions + `use_lockfile = true` en S3, garantizas ejecuciones estrictamente secuenciales y reproducibles.

#### Glosario del tema
- **GitOps para IaC:** Modelo operativo donde el repositorio Git es la única fuente de verdad aprobada por Pull Request y un pipeline automatizado reconcilia los cambios en la nube sin ejecuciones manuales locales.
- **Concurrencia serializada (`concurrency`):** Regla del pipeline CI que encola ejecuciones paralelas sobre un mismo entorno para impedir colisiones al aplicar infraestructura.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura de Tienda Aurora en código** · Carpeta `~/labs/iac/m7` · Archivo/entorno `tfplan.json` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/iac/m7` · Ejecución: `mkdir -p ~/iac-lab-m7/gitops-repo/.github/workflows && cd ~/iac-lab-m7/gitops-repo`.

Escribe el workflow reproducible `.github/workflows/iac-gitops.yml` integrando pruebas, `tfsec`, OPA/Conftest, detección de drift programada y prueba contra Floci en PR:

```bash
mkdir -p ~/iac-lab-m7/gitops-repo/.github/workflows && cd ~/iac-lab-m7/gitops-repo
cat <<'EOF' > .github/workflows/iac-gitops.yml
name: IaC GitOps Reproducible

on:
  pull_request:
    branches: [main]
  push:
    branches: [main]
  schedule:
    - cron: "0 6 * * *"

permissions:
  id-token: write
  contents: read
  pull-requests: write

concurrency:
  group: iac-${{ github.ref }}
  cancel-in-progress: false

jobs:
  calidad-y-plan:
    runs-on: ubuntu-latest
    services:
      floci:
        image: floci/floci:latest
        ports:
          - 4566:4566
    steps:
      - uses: actions/checkout@b4ffde65f46336ab88eb53be808477a3936bae11 # v4.1.1

      - name: Verificar Floci local para pruebas
        run: |
          for i in $(seq 1 20); do
            curl -sf http://localhost:4566/_floci/health && break
            sleep 1
          done

      - uses: hashicorp/setup-terraform@b9cd54a3c349d3f38e8881555d616ced269862dd # v3.1.2
        with:
          terraform_version: "1.10.5"
          terraform_wrapper: false

      - name: Formato, validacion y pruebas unitarias
        run: |
          terraform init -backend=false
          terraform fmt -check -recursive
          terraform validate
          terraform test

      - name: Analisis estatico con tfsec
        uses: aquasecurity/tfsec-action@26a40b7157fb4b47e251908f90f5be3552d50819
        with:
          soft_fail: false

      - name: Plan y auditoria OPA en Pull Request
        if: github.event_name == 'pull_request'
        run: |
          terraform init
          terraform plan -no-color -out=tfplan.bin
          terraform show -json tfplan.bin > tfplan.json
          docker run --rm -v "$PWD":/project openpolicyagent/conftest:v0.56.0 \
            test /project/tfplan.json -p /project/policy

      - name: Chequeo nocturno de drift
        if: github.event_name == 'schedule'
        run: |
          terraform init
          terraform plan -refresh-only -detailed-exitcode

      - name: Apply reproducible solo en main
        if: github.event_name == 'push' && github.ref == 'refs/heads/main'
        run: |
          terraform init
          terraform plan -out=tfplan.bin
          terraform show -json tfplan.bin > tfplan.json
          docker run --rm -v "$PWD":/project openpolicyagent/conftest:v0.56.0 \
            test /project/tfplan.json -p /project/policy
          terraform apply -auto-approve tfplan.bin
EOF
```

> **Salida esperada:** El workflow fija todas las Actions por SHA inmutable, levanta Floci en el runner y verifica `/_floci/health`, corre `fmt -check`, `validate`, `terraform test`, `tfsec` y **Conftest/OPA** antes de permitir jamás un `apply` en `main`, además de vigilar drift cada madrugada a las 06:00 UTC.

> **Trampa común:** Poner `cancel-in-progress: true` en el grupo `concurrency` del job de `apply`: cancelar un `terraform apply` a mitad de ejecución deja recursos creados a medias y bloquea el lock remoto hasta intervención manual. En `apply`, usa siempre `cancel-in-progress: false`.

> **Si algo falla:**
> - **Error `terraform show -json` en GitHub Actions cuando usas `hashicorp/setup-terraform`:** El wrapper por defecto añade líneas de diagnóstico que corrompen la salida JSON de `show -json`; asegúrate siempre de incluir `terraform_wrapper: false` como en el ejemplo.

> **Dudas frecuentes:**
> - *¿Por qué en el bloque `apply` volvemos a generar `tfplan.bin` y evaluarlo con OPA en `main` en lugar de aplicar ciegamente el binario subido hace horas en el PR?* Porque entre la apertura del PR y el merge pudo entrar otro commit en `main`; regenerar el plan bajo el lock de `main` y revalidar OPA garantiza consistencia absoluta.

#### Ejercicio verificable 3
Cuando usas `hashicorp/setup-terraform` en GitHub Actions y ejecutas `terraform show -json tfplan.bin > tfplan.json`, ¿qué opción del step debes desactivar (`false`) para que el wrapper no contamine el JSON?

**Respuesta esperada:** terraform_wrapper
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra tu ruta completa de Infraestructura como Código validando el ciclo de punta a punta:
1. Comprueba con `conftest` y `tfsec` sobre un plan de Floci que una política Rego bloquea recursos mal etiquetados y pasa al corregirlos.
2. Verifica detección de drift (`-refresh-only -detailed-exitcode`) simulando un cambio con `aws --endpoint-url=http://localhost:4566`.
3. Revisa tu `.github/workflows/iac-gitops.yml` asegurando `cancel-in-progress: false`, `terraform_wrapper: false`, `id-token: write` y puertas OPA + `tfsec` completas.

> **Hacia dónde vamos:** ¡Ruta completada de cero a experto! Con *Pipeline GitOps completo con puertas OPA/tfsec, detección de drift y despliegue verificado sobre Floci* cierras el proyecto integral **Infraestructura de Tienda Aurora en código** en `~/labs/iac`, listo para demostrarlo con pruebas reproducibles y portafolio profesional.
