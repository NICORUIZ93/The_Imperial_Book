# Módulo 1: Estado remoto compartido, locking y recuperación de drift

> Protege la infraestructura compartida en equipo: saca `terraform.tfstate` del portátil hacia almacenamiento remoto bloqueable, acota el radio de fallo (*blast radius*) y detecta cambios hechos a mano fuera de código.

## Aprende construyendo

### Tema 1: Backend remoto, locking nativo y *blast radius* · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- configurar un backend S3 remoto con bloqueo (`use_lockfile = true`) compatible con Terraform 1.10+ y OpenTofu;
- explicar por qué separar estados (`networking`, `data`, `apps`) limita daños frente a un solo monolito;
- evitar corrupción concurrente del archivo `terraform.tfstate`.

> **Problema real:** dos ingenieros ejecutan `terraform apply` desde sus ordenadores con copias locales desincronizadas del `.tfstate`; el segundo borra por accidente recursos que el primero acababa de crear cinco minutos antes.

> **Modelo mental:** el estado (`tfstate`) es la única memoria de qué recursos reales controla cada bloque HCL. Compartirlo con un candado (*lock*) asegura que solo un escritor opere a la vez; dividirlo por capas evita que un fallo editando reglas de red ponga en riesgo la base de datos.

#### Cómo funciona

```mermaid
flowchart LR
  Dev1["Ingeniero / CI A"] -->|"Solicita lock en S3"| Lock["Lock activo sobre .tflock"]
  Dev2["Ingeniero / CI B (simultáneo)"] -->|"Rechazado hasta liberar lock"| Lock
  Lock --> State["Actualiza estado remoto en S3"]
```

Con `backend "s3"` y `use_lockfile = true` (Terraform 1.10+ / OpenTofu), el primer ejecutor (Ingeniero o CI A) crea un archivo `.tflock` nativo en S3 sin necesitar DynamoDB antes de actualizar `terraform.tfstate`. Si CI B intenta aplicar cambios al mismo tiempo, el backend lo rechaza de inmediato hasta que A termine y libere el bloqueo. Separar además las claves del estado por capa (`networking`, `data`, `apps`) evita corrupción concurrente y limita el **blast radius** ante cualquier fallo.

#### Glosario del tema
- **State locking:** mecanismo de exclusión mutua que impide ejecutar dos modificaciones (`apply`/`destroy`) simultáneas sobre el mismo archivo de estado.
- **Blast radius:** conjunto máximo de recursos reales que podrían verse afectados o bloqueados si un cambio o estado fallara.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Declara un backend S3 moderno (usable tanto en AWS como contra Floci local usando endpoints explícitos):

```hcl
terraform {
  required_version = ">= 1.10.0"
  backend "s3" {
    bucket                      = "rutaflow-tfstate"
    key                         = "prod/datos/terraform.tfstate"
    region                      = "us-east-1"
    encrypt                     = true
    use_lockfile                = true
    skip_credentials_validation = true
    skip_requesting_account_id  = true
  }
}
```

```bash
terraform init -reconfigure
```

> **Trampa común:** guardar el estado de `dev`, `staging` y `prod` dentro de un único `terraform.tfstate` enorme con la esperanza de simplificar despliegues: un solo error de sintaxis o lock colgado bloquea a todos los equipos y multiplica el tiempo de `plan`.

#### Ejercicio verificable 1
¿Qué parámetro del backend `"s3"` en Terraform 1.10+ habilita el bloqueo de estado directamente en S3 sin depender de crear una tabla adicional en DynamoDB?

**Respuesta esperada:** use_lockfile|use_lockfile = true
</details>

### Tema 2: Detección y reconciliación de *drift* (`-refresh-only`) · Intermedio · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- detectar cuándo alguien cambió un recurso manualmente desde la consola web (*drift*);
- usar `terraform apply -refresh-only` para sincronizar el estado sin revertir cambios urgentes antes de revisarlos;
- decidir si revertir el cambio manual mediante HCL o incorporarlo al código.

> **Problema real:** durante una emergencia nocturna alguien amplió manualmente la retención de un bucket o abrió un puerto temporal en la consola; a la mañana siguiente ejecutas `terraform apply` sin leer el plan y deshaces el arreglo provocando otra caída.

> **Modelo mental:** `-refresh-only` compara la realidad en la nube con tu mapa `tfstate` y solo actualiza tu mapa sin tocar la ciudad; después tú decides si modificas el código HCL para aceptar la nueva realidad o aplicas el plan normal para volver atrás.

#### Cómo funciona

```mermaid
flowchart LR
  Real["Nube real (modificada manual)"] -->|"terraform plan -refresh-only"| Diff["Muestra qué divergió respecto al estado"]
  Diff --> Choice{"¿Conservar cambio?"}
  Choice -->|"Sí"| Update["Actualiza HCL + apply -refresh-only"]
  Choice -->|"No"| Revert["terraform apply revierte al código HCL"]
```

1. Tras un cambio manual hecho en la consola durante una incidencia, `terraform plan -refresh-only` consulta la API real y compara cada atributo contra `terraform.tfstate` sin proponer cambios sobre la infraestructura.
2. Con esa divergencia visible en pantalla, decides si el ajuste de emergencia debe quedarse o revertirse.
3. Si lo conservas, reflejas el valor en tu código HCL y sincronizas el estado con `terraform apply -refresh-only`; si fue indebido, un `terraform apply` normal restaura lo declarado en HCL sin pisar arreglos legítimos a ciegas.

#### Glosario del tema
- **Infrastructure Drift:** discrepancia entre el estado real de los recursos en el proveedor cloud y lo declarado en los archivos HCL + `terraform.tfstate`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Reproduce en local un cambio externo sobre un archivo gestionado y obsérvalo con `-refresh-only`:

```hcl
terraform {
  required_providers { local = { source = "hashicorp/local", version = "~> 2.5" } }
}
resource "local_file" "param" {
  filename = "${path.module}/param.txt"
  content  = "modo=seguro"
}
```

```bash
terraform init -input=false && terraform apply -auto-approve
# Alguien edita a mano fuera de Terraform:
echo "modo=manual-emergencia" > param.txt
terraform plan -refresh-only
```

> **Trampa común:** usar `terraform apply -auto-approve` localmente sin revisar primero qué se va a destruir (`-/+` o `-`). En producción, solo CI aplica planes revisados y guardados (`terraform plan -out=tfplan`).

#### Ejercicio verificable 2
¿Qué flag permite inspeccionar divergencias entre el proveedor real y `tfstate` actualizando únicamente el archivo de estado sin modificar recursos?

**Respuesta esperada:** -refresh-only|refresh-only
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Configura el backend remoto de prueba sobre Floci (`s3://rutaflow-tfstate`), inicialízalo con `terraform init` y verifica con `terraform plan -refresh-only` un cambio externo controlado.
