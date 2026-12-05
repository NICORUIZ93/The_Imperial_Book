# Módulo 0: Infraestructura como código con Terraform

> **Requisitos de este curso:** [Linux y terminal](/curso/linux). Lo que esos cursos enseñan aquí se usa sin volver a explicarlo; si algo no te suena, vuelve a su capítulo antes de seguir.


## Aprende construyendo


### Tema 1: Providers, resources y data sources · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Declarar bloques `provider`, `resource` y `data` en HCL especificando restricciones de versión en `required_providers`.
- Distinguir cuándo Terraform debe crear y administrar el ciclo de vida de un recurso (`resource`) frente a solo leer información existente (`data`).
- Inicializar un proyecto con `terraform init` y verificar el resultado de `terraform apply` sobre el proveedor `local`.

> **Problema real:** Un equipo necesitaba consultar una VPC ya creada por el equipo de redes para desplegar una aplicación, pero la declaró como `resource "aws_vpc"` en lugar de `data "aws_vpc"`. Al ejecutar un `terraform destroy` en el entorno de pruebas, Terraform intentó eliminar infraestructura compartida.

> **Modelo mental:** Un `provider` es el traductor entre HCL y la API de destino; un `resource` es un contrato de propiedad ("haz que esto exista y destrúyelo si lo borro del código"); un `data` source es una consulta de solo lectura ("búscame este objeto que ya existe fuera de este módulo").

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    A["provider aws: region us-east-1"] -->|significa| A2["plugin para hablar con AWS"]
    B["resource aws_s3_bucket datos"] -->|significa| B2["debe existir este bucket"]
    C["data aws_ami ubuntu: most_recent true"] -->|significa| C2["consulta, no crees"]
```

1. El bloque `provider` (como `aws` en `us-east-1`, restringido en `required_providers`) indica a `terraform init` qué plugin descargar para traducir HCL a la API destino.
2. Un `resource` (como `aws_s3_bucket.datos`) declara propiedad completa: `terraform apply` crea y modifica el objeto, y `terraform destroy` lo borra si desaparece del código.
3. Un `data` source (como `aws_ami.ubuntu` con `most_recent = true`) consulta atributos existentes en modo solo lectura, impidiendo que un `destroy` elimine infraestructura compartida ajena.

#### Glosario del tema

- **Provider:** Plugin que descarga `terraform init` para traducir bloques HCL en llamadas a la API de un proveedor (AWS, Azure, `local`, etc.).
- **Resource:** Bloque declarativo que representa un componente de infraestructura cuyo ciclo de vida completo (crear, actualizar, destruir) administra Terraform.
- **Data source (`data`):** Bloque de solo lectura que consulta atributos de un recurso existente o externo sin asumir su propiedad ni modificarlo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p academia-devops/src/modulo8/providers-resources
cd academia-devops/src/modulo8/providers-resources
```

Crea el archivo `main.tf`:

```hcl
terraform {
  required_providers {
    local = { source = "hashicorp/local", version = "~> 2.4" }
  }
}
provider "local" {}

resource "local_file" "config" {
  filename = "${path.module}/config-generado.txt"
  content  = "entorno=demo\nversion=1.0"
}

data "local_file" "leido" {
  filename = local_file.config.filename
}
```

```bash
terraform init
```

```bash
terraform apply -auto-approve
cat config-generado.txt
```

> **Trampa común:** Omitir la restricción `version` en `required_providers` (por ejemplo, `~> 2.4`) o confundir `data` con `resource`. Sin versión fijada, un `terraform init` futuro puede descargar una versión mayor incompatible y romper el plan en producción.

#### Ejercicio verificable 1
En el `main.tf` de este tema, ¿por qué `data "local_file" "leido"` referencia `local_file.config.filename` en lugar de una ruta fija escrita a mano, y qué ocurriría si borraras el bloque `data` y aplicaras de nuevo?

**Respuesta esperada:** La referencia crea una dependencia implícita para que Terraform lea el archivo después de que `local_file.config` exista. Si borras el bloque `data` y ejecutas `terraform apply`, el archivo `config-generado.txt` **no** se borra porque `data` es de solo lectura y no gestiona el ciclo de vida del recurso.

</details>

### Tema 2: State remoto y locking · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Explicar cómo `terraform.tfstate` mapea los recursos declarados en HCL con los objetos reales creados en infraestructura.
- Demostrar por qué mantener el estado en archivos locales desincroniza al equipo y provoca sobrescrituras o recreaciones destructivas.
- Justificar el uso obligatorio de un backend remoto compartido con mecanismo de bloqueo (*locking*) antes de trabajar en equipo.

> **Problema real:** Dos ingenieros ejecutaron `terraform apply` casi al mismo tiempo desde sus portátiles usando `terraform.tfstate` local en lugar de un backend remoto con lock. El segundo aplicó cambios sobre una vista obsoleta del estado, duplicó grupos de seguridad y corrompió el inventario de recursos en AWS.

> **Modelo mental:** El archivo de estado es la memoria oficial de Terraform: sin él, Terraform no sabe qué creó antes. Si dos personas tienen copias distintas de esa memoria o escriben en ella a la vez, se pisan mutuamente; el backend remoto centraliza una única fuente de verdad y el *lock* actúa como semáforo exclusivo durante cada `apply`.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    subgraph SR["Sin backend remoto"]
        A1["Estado local A"]
        A2["Estado local B"]
        N1["(pueden estar desactualizados)"]
    end
    subgraph CR["Con backend remoto + locking"]
        S1["Estado remoto compartido (S3)"]
        N2["+ lock activo durante cualquier apply"]
    end
```

Cuando dos personas lanzan `terraform apply` usando archivos `terraform.tfstate` locales independientes, el cambio de A avanza `serial` en su máquina mientras B conserva una foto desactualizada. Si B ejecuta `apply` sobre esa vista vieja, sobrescribe o duplica recursos reales en la nube. Al mover el estado a un backend remoto cifrado (como S3, nunca en Git) y activar **state locking**, una única fuente de verdad bloquea escrituras simultáneas y evita corromper el inventario.

#### Glosario del tema

- **Estado (`terraform.tfstate`):** Archivo JSON donde Terraform registra el mapeo entre identificadores HCL, atributos reales y metadatos de los recursos desplegados.
- **Backend remoto:** Almacenamiento centralizado y cifrado (como S3, GCS o Terraform Cloud) que guarda el estado fuera de las máquinas individuales y nunca en Git.
- **State locking:** Mecanismo de exclusión mutua que bloquea el estado mientras corre un `apply` para impedir ejecuciones concurrentes que lo corrompan.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p academia-devops/src/modulo8/state-local && cd academia-devops/src/modulo8/state-local
```

Crea el archivo `main.tf`:

```hcl
terraform {
  required_providers { local = { source = "hashicorp/local", version = "~> 2.4" } }
}
resource "local_file" "compartido" {
  filename = "${path.module}/recurso-compartido.txt"
  content  = "version-1"
}
```

```bash
terraform init && terraform apply -auto-approve
cp terraform.tfstate estado-copia-persona-b.tfstate
```

```bash
sed -i 's/version-1/version-2-de-A/' main.tf
terraform apply -auto-approve
diff <(cat terraform.tfstate) <(cat estado-copia-persona-b.tfstate) | head -5
```

> **Trampa común:** Subir `terraform.tfstate` a un repositorio Git "para compartirlo con el equipo". Además de no ofrecer bloqueo concurrente, el archivo de estado guarda atributos sensibles (contraseñas iniciales, tokens, claves) en texto plano.

#### Ejercicio verificable 2
Tras ejecutar el `diff` entre `terraform.tfstate` y `estado-copia-persona-b.tfstate`, ¿qué campo principal del estado cambió después del segundo `apply` y qué riesgo corre la persona B si ejecuta `apply` desde su copia local?

**Respuesta esperada:** Cambiaron `serial` y el contenido/hashes del recurso `local_file.compartido`. Si la persona B ejecuta `apply` con su estado desactualizado, Terraform creerá que el recurso aún está en `version-1` y sobrescribirá o chocará con los cambios reales aplicados por A.

</details>

### Tema 3: Módulos reutilizables · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Encapsular recursos repetidos en un módulo de Terraform con `variables.tf`, `main.tf` y `outputs.tf` bien separados.
- Instanciar el mismo módulo varias veces con distintos parámetros (`config_desarrollo`, `config_produccion`) sin duplicar definiciones.
- Exponer valores calculados desde el módulo mediante `output` y consultarlos con `terraform output`.

> **Problema real:** Un equipo copió y pegó el mismo bloque de 120 líneas para crear buckets S3 en 14 microservicios. Cuando seguridad exigió activar el cifrado KMS y el bloqueo de acceso público en todos los buckets, hubo que editar 14 carpetas manualmente y en 3 de ellas se olvidó una regla.

> **Modelo mental:** Un módulo de Terraform es el equivalente a una función parametrizada: recibe entradas (`variable`), encapsula la receta estándar de infraestructura (`resource`) y devuelve solo los valores que el llamador necesita (`output`).

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    M["modulos/archivo/"] --> F1["main.tf (resource local_file)"]
    M --> F2["variables.tf (nombre, contenido)"]
    M --> F3["outputs.tf (ruta_generada)"]
    M --> PA["Proyecto A: modulo archivo, source modulos/archivo, nombre config-a"]
    M --> PB["Proyecto B: modulo archivo, source modulos/archivo, nombre config-b"]
```

1. Encapsular la receta en `modulos/archivo/` separa el contrato de entrada (`variables.tf` con `nombre` y `contenido`), los recursos internos (`main.tf` con `local_file`) y los valores expuestos (`outputs.tf` con `ruta_generada`).
2. Cada bloque `module` en Proyecto A o Proyecto B referencia `source = "./modulos/archivo"` pasando sus propios parámetros sin duplicar bloques HCL.
3. Al correr `terraform apply`, cada instancia crea archivos aislados (`config-a`, `config-b`) y cualquier ajuste futuro de seguridad o formato se propaga a todos los consumidores editando una sola carpeta.

#### Glosario del tema

- **Módulo raíz (*root module*):** Directorio principal desde donde ejecutas `terraform init` y `terraform apply`.
- **Módulo hijo (*child module*):** Carpeta o paquete versionado invocado con un bloque `module` que encapsula recursos reutilizables.
- **Interfaz del módulo (`variables.tf` y `outputs.tf`):** Contrato de entradas y salidas que permite cambiar la implementación interna sin romper a quienes consumen el módulo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p academia-devops/src/modulo8/modulos-demo/modulos/archivo-config
cd academia-devops/src/modulo8/modulos-demo
```

Crea el archivo `modulos/archivo-config/variables.tf`:

```hcl
variable "nombre" { type = string }
variable "contenido" { type = string }
```

Crea el archivo `modulos/archivo-config/main.tf`:

```hcl
resource "local_file" "este" {
  filename = "${path.root}/${var.nombre}.txt"
  content  = var.contenido
}
```

Crea el archivo `modulos/archivo-config/outputs.tf`:

```hcl
output "ruta_generada" { value = local_file.este.filename }
```

Crea el archivo `main.tf`:

```hcl
terraform {
  required_providers { local = { source = "hashicorp/local", version = "~> 2.4" } }
}
module "config_desarrollo" {
  source    = "./modulos/archivo-config"
  nombre    = "config-desarrollo"
  contenido = "entorno=desarrollo"
}
module "config_produccion" {
  source    = "./modulos/archivo-config"
  nombre    = "config-produccion"
  contenido = "entorno=produccion"
}
```

```bash
terraform init && terraform apply -auto-approve
```

```bash
cat config-desarrollo.txt
cat config-produccion.txt
terraform output
```

> **Trampa común:** Confundir `path.module` con `path.root` dentro de un módulo hijo, o olvidar declarar un `output` en el módulo raíz cuando quieres que aparezca al ejecutar `terraform output` (los outputs de módulos hijos no se muestran en la raíz si no se reexportan).

#### Ejercicio verificable 3
Si ejecutas `terraform output` en este laboratorio sin añadir bloques `output` en el `main.tf` raíz, ¿se mostrará `ruta_generada` directamente? ¿Cómo deberías exponer `module.config_produccion.ruta_generada` en la raíz?

**Respuesta esperada:** No se mostrará automáticamente porque `ruta_generada` solo está definida dentro del módulo hijo. Para verla con `terraform output`, debes añadir en el módulo raíz: `output "ruta_produccion" { value = module.config_produccion.ruta_generada }`.

</details>

### Tema 4: terraform plan vs apply · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Interpretar los símbolos de un plan de Terraform (`+` crear, `~` modificar en sitio, `-` destruir y `-/+` reemplazar) antes de tocar la infraestructura.
- Separar la fase de inspección (`terraform plan`) de la fase de ejecución (`terraform apply`) para aprobar cambios de forma segura.
- Detectar destrucciones o reemplazos inesperados causados por ediciones de atributos inmutables o eliminación de bloques.

> **Problema real:** Un desarrollador cambió el nombre de un recurso `aws_db_instance` en HCL pensando que solo renombraba una etiqueta. Al correr `terraform apply -auto-approve` sin revisar el plan, Terraform interpretó un reemplazo (`-/+`): destruyó la base de datos de producción y creó una vacía.

> **Modelo mental:** `terraform plan` es una simulación de diferencias entre tres cosas: tu código HCL (deseo), el estado guardado y la realidad. Nunca se ejecuta un cambio en producción sin leer antes esa lista de operaciones exactamente como revisarías un `git diff` antes de hacer merge.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    C["Configuración HCL + Estado actual conocido"] --> P["terraform plan"]
    P --> R["muestra: + crear (2), ~ modificar (1), - destruir (0)"]
    R -->|"revisión humana, o aprobación de PR"| A["terraform apply"]
    A --> E["ejecuta exactamente esos cambios, actualiza el estado"]
```

Al cruzar tu código HCL con el `terraform.tfstate` actual, `terraform plan` calcula de forma determinista qué operaciones harán falta (`+` crear, `~` modificar, `-` destruir o `-/+` reemplazar) sin alterar la infraestructura. Esa vista previa permite revisar y aprobar el cambio en un PR antes de ejecutar `terraform apply` (idealmente sobre un archivo fijado con `-out=plan.out`). Así el estado refleja exactamente lo aprobado y frenas reemplazos destructivos accidentales en recursos con datos.

#### REGLA PRÁCTICA
Nunca corras `terraform apply` directo en un pipeline sin que un `terraform plan` haya mostrado primero exactamente qué se va a crear, modificar o destruir: es la única forma de detectar, antes de ejecutar, un recurso que el plan marque para destrucción por error (por ejemplo, un cambio que fuerza el reemplazo de un recurso con estado).

#### Glosario del tema

- **Plan de ejecución (`terraform plan`):** Cálculo determinista de las acciones necesarias (`create`, `update`, `destroy`, `replace`) para llevar el estado actual al estado deseado en HCL.
- **Reemplazo (`-/+`):** Operación en la que un cambio de atributo inmutable obliga a destruir el recurso existente y crear uno nuevo, con riesgo de pérdida de datos o indisponibilidad.
- **Archivo de plan guardado (`-out=plan.out`):** Instantánea binaria del plan revisado que se pasa a `terraform apply plan.out` para garantizar que se aplica exactamente lo aprobado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p academia-devops/src/modulo8/plan-apply && cd academia-devops/src/modulo8/plan-apply
```

Crea el archivo `main.tf`:

```hcl
terraform {
  required_providers { local = { source = "hashicorp/local", version = "~> 2.4" } }
}
resource "local_file" "a" { filename = "${path.module}/a.txt"; content = "version-1" }
resource "local_file" "b" { filename = "${path.module}/b.txt"; content = "se-eliminara" }
```

```bash
terraform init && terraform apply -auto-approve
```

Crea el archivo `main.tf`:

```hcl
terraform {
  required_providers { local = { source = "hashicorp/local", version = "~> 2.4" } }
}
resource "local_file" "a" { filename = "${path.module}/a.txt"; content = "version-2-modificado" }
resource "local_file" "c" { filename = "${path.module}/c.txt"; content = "nuevo" }
```

```bash
terraform plan
```

> **Trampa común:** Usar `terraform apply -auto-approve` en pipelines de producción o asumir que modificar un atributo siempre hace un cambio en sitio (`~`). Muchos proveedores (incluyendo `local_file` al cambiar `content`) marcan el recurso para reemplazo (`-/+`), no actualización en sitio.

#### Ejercicio verificable 4
En el segundo `main.tf` de este tema (donde `a` cambia de `content`, `b` desaparece y aparece `c`), ¿qué acciones exactas reporta `terraform plan` para `a`, `b` y `c`?

**Respuesta esperada:** Marca `local_file.b` para destrucción (`-`), `local_file.c` para creación (`+`), y `local_file.a` para reemplazo (`-/+`, destruir y volver a crear porque `content` fuerza reemplazo en `local_file`).

</details>

### Tema 5: Workspaces para múltiples entornos · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Crear, listar y alternar workspaces de Terraform (`workspace new`, `list`, `select`) manteniendo archivos de estado independientes para el mismo código HCL.
- Parametrizar nombres y valores de recursos usando la variable integrada `terraform.workspace`.
- Evaluar cuándo conviene usar workspaces frente a directorios o repositorios separados para aislar entornos críticos.

> **Problema real:** Un ingeniero olvidó comprobar en qué workspace estaba activo antes de lanzar una prueba de limpieza con `terraform destroy`. Creyó estar en `staging`, pero el workspace activo era `default` (donde vivía producción), eliminando los recursos activos del entorno equivocado.

> **Modelo mental:** Los workspaces son "cajones de estado" separados bajo la misma carpeta de código HCL: el código es idéntico, pero cada workspace apunta a su propio archivo de estado y expone su nombre en `terraform.workspace`.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    H["Mismo código HCL"] --> W1["workspace desarrollo (estado propio)"]
    H --> W2["workspace staging (estado propio)"]
    H --> W3["workspace produccion (estado propio)"]
```

Partiendo del mismo código HCL, crear entornos con `terraform workspace new` y alternarlos con `terraform workspace select` asigna a cada uno un `.tfstate` separado (`terraform.tfstate` para `default` y `terraform.tfstate.d/<nombre>/` para el resto). La expresión `terraform.workspace` inyecta el nombre activo en archivos o mapas de configuración, aislando `desarrollo`, `staging` y `produccion` en `terraform state list`. Antes de destruir, conviene verificar siempre `terraform workspace show` para no borrar el entorno equivocado.

#### Glosario del tema

- **Workspace de Terraform:** Instancia aislada del archivo de estado asociada a una misma configuración HCL, empezando siempre con el workspace `default`.
- **`terraform.workspace`:** Expresión integrada que devuelve el nombre del workspace activo para diferenciar nombres de recursos o consultar mapas de configuración por entorno.
- **Aislamiento de blast radius:** Separación física o lógica de estados y credenciales entre entornos para que un error en desarrollo o staging no pueda afectar a producción.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p academia-devops/src/modulo8/workspaces && cd academia-devops/src/modulo8/workspaces
```

Crea el archivo `main.tf`:

```hcl
terraform {
  required_providers { local = { source = "hashicorp/local", version = "~> 2.4" } }
}
resource "local_file" "entorno" {
  filename = "${path.module}/entorno-${terraform.workspace}.txt"
  content  = "estoy corriendo en el workspace: ${terraform.workspace}"
}
```

```bash
terraform init
terraform workspace list
terraform apply -auto-approve
cat entorno-default.txt
```

```bash
terraform workspace new staging
terraform apply -auto-approve
cat entorno-staging.txt
terraform workspace list
terraform workspace select default
terraform state list
terraform workspace select staging
terraform state list
```

> **Trampa común:** Usar workspaces para separar producción de desarrollo cuando ambos entornos requieren cuentas cloud, credenciales o arquitecturas distintas, o lanzar `apply`/`destroy` sin confirmar primero `terraform workspace show`.

#### Ejercicio verificable 5
Tras aplicar en `default` y luego en `staging`, ¿por qué `terraform state list` devuelve únicamente `local_file.entorno` en cada workspace sin mostrar el archivo creado en el otro?

**Respuesta esperada:** Porque cada workspace almacena un archivo de estado completamente independiente (en `terraform.tfstate.d/staging/` para `staging` y `terraform.tfstate` para `default`), aunque ambos ejecuten exactamente el mismo `main.tf`.

</details>

### Tema 6: Ansible — playbooks, roles, inventory y módulos · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Diferenciar el aprovisionamiento declarativo de infraestructura (Terraform) de la gestión de configuración dentro del sistema operativo (Ansible).
- Escribir un inventario (`inventory.ini`) y un playbook YAML con módulos idempotentes (`apk`, `copy`) ejecutables sobre un contenedor objetivo.
- Verificar la idempotencia de Ansible comparando el contador `changed` entre la primera y la segunda ejecución del mismo playbook.

> **Problema real:** Un equipo mantenía un script Bash de 400 líneas para configurar servidores nuevos. Cuando falló a la mitad por una caída de red y lo reejecutaron, duplicó líneas en `/etc/hosts` y sobrescribió configuraciones de NGINX, dejando el nodo inutilizable.

> **Modelo mental:** Terraform construye la casa (máquinas, redes, discos); Ansible amuebla el interior (paquetes, archivos de configuración, servicios). Su superpoder es la idempotencia: describes el estado final deseado de cada tarea y, si ya se cumple, Ansible reporta `ok` sin volver a tocar nada.

#### Glosario del tema

- **Inventory:** Archivo (INI, YAML o dinámico) que lista los hosts objetivo agrupados lógicamente (como `[web]`) y sus parámetros de conexión.
- **Playbook:** Documento YAML que mapea grupos de hosts con una lista ordenada de tareas (*tasks*) invocando módulos de Ansible.
- **Idempotencia en Ansible:** Propiedad de los módulos bien diseñados que aplican un cambio solo cuando el estado actual difiere del deseado (`changed=1` la primera vez, `changed=0` en ejecuciones posteriores).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```
┌── Terraform (aprovisiona) ──────┐   ┌── Ansible (configura después) ──────┐
│ crea la máquina virtual, la red     │──▶│ instala paquetes, copia configuración, │
│ y el disco                            │   │ aplica hardening, etc.                    │
└─────────────────────────┘   └─────────────────────────┘
```

```bash
mkdir -p academia-devops/src/modulo8/ansible-demo && cd academia-devops/src/modulo8/ansible-demo
docker run -d --name maquina-objetivo alpine sleep 3600
```

Crea el archivo `inventory.ini`:

```text
[web]
maquina-objetivo ansible_connection=docker
```

Crea el archivo `playbook.yml`:

```yaml
- hosts: web
  tasks:
    - name: instalar curl
      community.general.apk:
        name: curl
        state: present
        update_cache: true
    - name: crear archivo de configuracion
      ansible.builtin.copy:
        content: "entorno=demo\n"
        dest: /etc/mi-app.conf
```

```bash
ansible-playbook -i inventory.ini playbook.yml
```

```bash
ansible-playbook -i inventory.ini playbook.yml
```

> **Trampa común:** Usar `ansible.builtin.shell` o `command` para todo en lugar de módulos declarativos (`copy`, `apt`, `apk`, `template`). Los comandos crudos rompen la idempotencia y reportan `changed` en cada ejecución salvo que añadas guardas explícitas (`creates`, `changed_when`).

#### Ejercicio verificable 6
Cuando ejecutas `ansible-playbook -i inventory.ini playbook.yml` por segunda vez consecutiva sobre `maquina-objetivo`, ¿qué diferencia clave ves en el resumen `PLAY RECAP` respecto a la primera ejecución?

**Respuesta esperada:** En la primera ejecución las tareas reportan `changed=2` (instalar `curl` y crear `/etc/mi-app.conf`); en la segunda reportan `ok=2` y `changed=0` porque el paquete ya está instalado y el archivo ya tiene el contenido exacto.

</details>

### Tema 7: Pulumi como alternativa a HCL · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Comparar la declaración de infraestructura repetitiva en HCL (`for_each`, `toset`) frente a un lenguaje de propósito general como TypeScript/JavaScript (modelo Pulumi).
- Evaluar las ventajas (tipado estático, pruebas unitarias nativas, abstracciones del lenguaje) y los riesgos (exceso de lógica imperativa) de usar código general para IaC.
- Elegir de forma fundamentada entre Terraform/OpenTofu y Pulumi según el perfil del equipo y la complejidad de las abstracciones.

> **Problema real:** Un equipo de plataforma necesitaba generar políticas IAM y rutas dinámicas a partir de reglas complejas con herencia; al forzarlo en HCL terminaron con expresiones anidadas de `for`, `flatten` y `merge` ilegibles que nadie se atrevía a tocar. Otro equipo con Pulumi cayó en el extremo opuesto: metió llamadas HTTP y lógica condicional arbitraria que hacía impredecible cada despliegue.

> **Modelo mental:** HCL restringe deliberadamente lo que puedes expresar para mantener la infraestructura predecible y uniforme; Pulumi te entrega un lenguaje completo (TypeScript, Python, Go) con su IDE, tipos y tests, a cambio de exigir disciplina para mantener el programa declarativo y determinista.

#### Glosario del tema

- **HCL (HashiCorp Configuration Language):** Lenguaje declarativo específico de dominio usado por Terraform y OpenTofu, diseñado para ser legible y limitar la complejidad algorítmica.
- **Pulumi:** Herramienta de IaC que construye el mismo grafo de recursos y estado que Terraform, pero declarando los recursos desde lenguajes de programación generales (TypeScript, Python, Go, C#).
- **Grafo de recursos:** Representación interna de dependencias entre recursos que tanto Terraform como Pulumi calculan para determinar el orden de creación y destrucción.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```
┌── Terraform (HCL) ──────────┐     ┌── Pulumi (TypeScript, Python, Go) ──┐
│ resource "aws_s3_bucket" "datos" {│     │ new aws.s3.Bucket("datos", {           │
│  bucket = "mi-app-datos"           │     │   bucket: "mi-app-datos"                 │
│ }                                     │     │ }); (tipado estático, bucles reales)      │
└─────────────────────────┘     └─────────────────────────────┘
```

```bash
mkdir -p academia-devops/src/modulo8/pulumi-vs-hcl && cd academia-devops/src/modulo8/pulumi-vs-hcl
mkdir -p hcl
```

Crea el archivo `hcl/main.tf`:

```hcl
terraform {
  required_providers { local = { source = "hashicorp/local", version = "~> 2.4" } }
}
variable "entornos" { type = list(string); default = ["dev", "staging", "prod"] }
resource "local_file" "config" {
  for_each = toset(var.entornos)
  filename = "${path.module}/${each.key}.txt"
  content  = "entorno=${each.key}"
}
```

```bash
mkdir -p pulumi-style
```

Crea el archivo `pulumi-style/generar.js`:

```js
// Equivalente conceptual en un lenguaje real (simulando lo que Pulumi haría con TypeScript)
const fs = require('node:fs');
const entornos = ["dev", "staging", "prod"]; // bucle real del lenguaje, no una construcción HCL específica
for (const entorno of entornos) {
  fs.writeFileSync(`${__dirname}/${entorno}.txt`, `entorno=${entorno}`);
  console.log(`generado: ${entorno}.txt`); // explica cada iteración mientras ocurre
}
```

```bash
(cd hcl && terraform init && terraform apply -auto-approve)
node pulumi-style/generar.js
```

> **Trampa común:** Pensar que Pulumi es "un script imperativo como `generar.js` sin estado". En realidad Pulumi también mantiene un estado y calcula un `preview` antes de `up`; el peligro real es mezclar efectos secundarios (como `Date.now()` o `Math.random()`) dentro del código de infraestructura, rompiendo el determinismo del plan.

#### Ejercicio verificable 7
Si eliminas `"staging"` de la lista `entornos` y vuelves a ejecutar ambos enfoques (`terraform apply` en `hcl/` y `node pulumi-style/generar.js`), ¿qué diferencia crítica ocurre con el archivo `staging.txt` y por qué?

**Respuesta esperada:** Terraform detecta en su estado que `local_file.config["staging"]` ya no existe en el código y **elimina** `hcl/staging.txt` automáticamente; el script imperativo `generar.js` no tiene estado, por lo que deja un archivo huérfano `pulumi-style/staging.txt` en disco.

</details>

### Tema 8: OpenTofu, plan y estado sin recursos cloud · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Ejecutar el ciclo completo de OpenTofu (`init`, `fmt -check`, `validate`, `plan -out`, `apply`, `output`) usando el recurso nativo `terraform_data` sin cuentas ni costos cloud.
- Comprobar la compatibilidad de flujo y sintaxis HCL de OpenTofu como alternativa abierta gobernada por la Linux Foundation.
- Aplicar un plan guardado (`plan-local`) para garantizar que solo se ejecuta el cambio previamente validado.

> **Problema real:** Tras el cambio de licencia de Terraform a BSL, una empresa que ofrecía automatización de infraestructura como servicio necesitó migrar a una alternativa open-source (OpenTofu) y validar en CI su flujo de formateo, validación y aplicación de planes sin tocar cuentas cloud de producción.

> **Modelo mental:** OpenTofu es un fork compatible con HCL y el ecosistema de providers de Terraform: conserva el mismo ciclo declarativo (`init → fmt → validate → plan → apply`) y recursos integrados como `terraform_data` permiten practicar estado, dependencias y salidas en local al 100 %.

#### Glosario del tema

- **OpenTofu:** Implementación open-source (licencia MPL 2.0, Linux Foundation) compatible con configuraciones HCL y proveedores de Terraform.
- **`terraform_data`:** Recurso integrado en el núcleo (sin descargar proveedores externos) útil para almacenar valores en el estado, probar ciclos declarativos o disparar reemplazos.
- **Plan guardado (`-out=plan-local`):** Archivo que congela el diff exacto calculado por `tofu plan` para que `tofu apply plan-local` no aplique cambios inesperados ocurridos entre medias.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```hcl
resource "terraform_data" "sensor" {
  # Solo información didáctica almacenada en el estado local.
  input = { nombre = "sensor-rutaflow", periodo_ms = 1000 }
}
output "sensor" {
  value = terraform_data.sensor.output
}
```

```bash
mkdir -p academia-tofu
cd academia-tofu
# Guarda main.tf aquí antes de inicializar.
tofu init
tofu fmt -check
tofu validate
tofu plan -out=plan-local
tofu apply plan-local
tofu output sensor
```

> **Trampa común:** Ejecutar `tofu apply` sin pasar el archivo `plan-local` generado previamente, o saltarse `tofu fmt -check` y `tofu validate` en CI, permitiendo que entren archivos desformateados o con referencias rotas a la rama principal.

#### Ejercicio verificable 8
Si cambias `periodo_ms = 1000` por `periodo_ms = 500` en `main.tf` y ejecutas `tofu apply plan-local` sin volver a correr `tofu plan -out=plan-local`, ¿qué valor quedará almacenado en el estado?

**Respuesta esperada:** Seguirá aplicándose `periodo_ms = 1000`, porque `tofu apply plan-local` ejecuta exactamente la instantánea congelada en `plan-local` e ignora ediciones posteriores en `main.tf` hasta generar un nuevo plan.

</details>

### Tema 9: terraform import y policy as code: adoptar recursos existentes y revisar planes con reglas · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Adoptar un recurso preexistente creado manualmente en el estado de Terraform mediante bloques declarativos `import` y generación automática de HCL (`-generate-config-out`).
- Exportar un plan binario a JSON (`terraform show -json`) para inspeccionarlo programáticamente antes de aplicar cambios.
- Escribir y ejecutar políticas *Policy as Code* en Rego con Conftest para bloquear en CI configuraciones inseguras (como desactivar el bloqueo público de S3).

> **Problema real:** Un bucket S3 con fotos de entregas se creó a mano desde la consola AWS durante un incidente y nadie lo controlaba en IaC. Meses después, un cambio en un PR desactivó `block_public_acls` en un recurso S3 y pasó la revisión humana por cansancio, exponiendo archivos privados a Internet.

> **Modelo mental:** Adoptar infraestructura existente (`import`) cierra la brecha del "clickOps" metiendo el recurso bajo control de Terraform sin recrearlo; *Policy as Code* (Conftest + Rego) actúa como un revisor automático incansable que audita el JSON del plan antes de que `apply` pueda tocar la nube.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    M["bucket creado a mano"] -->|"bloque import"| P["terraform plan -generate-config-out"]
    P --> S["estado: recurso adoptado"]
    C["cambio en PR"] --> J["terraform show -json plan"]
    J --> R["conftest + reglas Rego"]
    R -->|deny| X["CI falla"]
    R -->|ok| A["apply"]
```

1. Ante un bucket S3 creado a mano fuera de IaC, un bloque declarativo `import` junto a `terraform plan -generate-config-out=generado.tf` escribe su HCL y adopta el recurso en el estado sin recrearlo ni borrar datos.
2. En cada PR posterior, `terraform plan -out plan.out` seguido de `terraform show -json plan.out` serializa el plan ya resuelto con variables y módulos evaluados.
3. `conftest` aplica las reglas Rego sobre ese JSON: si alguna regla `deny` detecta `block_public_acls == false`, CI falla antes de llegar a `terraform apply`; solo si todas pasan se autoriza el despliegue.

#### Glosario del tema

- **Bloque `import` declarativo:** Sintaxis de Terraform ≥ 1.5 que permite incorporar un recurso ya existente al estado de forma reproducible y revisable en PR, opcionalmente generando su código HCL con `-generate-config-out`.
- **Policy as Code (PaC):** Práctica de codificar reglas de seguridad y cumplimiento (como prohibir buckets públicos) en archivos versionados evaluados automáticamente en CI.
- **Rego / Conftest:** Lenguaje de políticas de Open Policy Agent (Rego) y CLI (Conftest) que evalúa reglas `deny` sobre datos estructurados como el JSON de un plan de Terraform.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```hcl
import {
  to = aws_s3_bucket.fotos
  id = "rutaflow-fotos"
}
```

```hcl
provider "aws" {
  region                      = "us-east-1"
  access_key                  = "test"
  secret_key                  = "test"
  skip_credentials_validation = true
  skip_requesting_account_id  = true
  s3_use_path_style           = true
  endpoints { s3 = "http://localhost:4566" } # emulador local
}
```

```rego
package main

import rego.v1

# Ningún bucket puede desactivar el bloqueo de acceso público.
deny contains mensaje if {
  some cambio in input.resource_changes
  cambio.type == "aws_s3_bucket_public_access_block"
  cambio.change.after.block_public_acls == false
  mensaje := sprintf("%s permite ACL públicas", [cambio.address])
}
```

```bash
aws --endpoint-url http://localhost:4566 s3 mb s3://rutaflow-fotos   # el recurso «creado a mano»
cd infra
terraform init
terraform plan -generate-config-out=generado.tf
terraform apply -auto-approve
terraform plan -out plan.out && terraform show -json plan.out > plan.json
conftest test plan.json --policy politicas
```

```text
terraform plan: «Plan: 1 to import, 0 to add, 0 to change, 0 to destroy.» y se crea generado.tf con resource "aws_s3_bucket" "fotos".
terraform apply: «Apply complete! Resources: 1 imported, 0 added, 0 changed, 0 destroyed.»
conftest test plan.json: «1 test, 1 passed, 0 warnings, 0 failures, 0 exceptions» mientras nadie desactive el bloqueo.
```

> **Trampa común:** Ejecutar `terraform import` sin generar ni revisar el bloque `resource` correspondiente (lo que hace que el siguiente `apply` intente modificar o destruir atributos no declarados), o evaluar las políticas Rego sobre archivos `.tf` crudos en lugar del `plan.json` resuelto (donde ya están evaluadas variables y módulos).

#### Ejercicio verificable 9
Si un desarrollador añade un recurso `aws_s3_bucket_public_access_block` con `block_public_acls = false` y ejecuta `conftest test plan.json --policy politicas`, ¿qué resultado produce la regla `deny` en Rego y qué efecto tiene en un pipeline de CI?

**Respuesta esperada:** La regla `deny` coincide y falla con el mensaje `"<address> permite ACL públicas"`, devolviendo un código de salida distinto de cero que detiene el pipeline de CI antes de llegar a `terraform apply`.

</details>
