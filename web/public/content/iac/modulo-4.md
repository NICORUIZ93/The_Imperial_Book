# Módulo 4: Workspaces, refactor seguro (`moved`/`import`) y `terraform test`

> **Tu punto de partida real:** Ya creas módulos sólidos con `for_each` y `validation`. Al mantener código en producción aparecen tres retos diarios: manejar múltiples entornos con **workspaces** (y saber cuándo evitarlos), mover o adoptar recursos reales sin destruirlos mediante **`moved {}` e `import {}`**, y probar tu infraestructura antes de desplegar usando **`terraform test`**.

> **De dónde venimos:** En el [Módulo 3: Módulos y for_each](/curso/iac/3) cerraste *Módulo versionado reutilizable con for_each, validaciones estrictas y reglas lifecycle*. Ahora abres `~/labs/iac/m4` dentro del proyecto **Infraestructura de Tienda Aurora en código** para dar el siguiente paso lógico: **Workspaces, refactor seguro (moved/import) y terraform test**.

## Aprende construyendo

### Tema 1: Workspaces para aislar estado frente a carpetas por entorno · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- crear, listar y cambiar de espacio de trabajo usando `terraform workspace` (`new`, `list`, `select`, `show`);
- aprovechar `terraform.workspace` dentro de nombres o mapas de configuración;
- decidir con criterio profesional cuándo convienen los **workspaces** (entornos efímeros/PR) y cuándo convienen **carpetas separadas** (`envs/dev`, `envs/prod`).

> **Antes de seguir:** Cada proyecto Terraform arranca por defecto en un único espacio de trabajo llamado `default`; crear un workspace adicional crea un archivo de estado paralelo usando exactamente el mismo código HCL.

> **Problema real:** Un equipo usa workspaces para separar `dev` y `prod` bajo el mismo código y la misma cuenta AWS. Un viernes, un desarrollador cree estar en `dev`, cambia una variable destructiva y corre `terraform apply` sin mirar `terraform workspace show`: estaba en `prod` y destruye datos de clientes.

> **Modelo mental:** Los **workspaces** son como tener varias partidas guardadas de un mismo videojuego usando exactamente los mismos niveles (`main.tf`): geniales para levantar un entorno efímero por Pull Request (`pr-412`, `pr-413`) y borrarlo después. En cambio, para entornos permanentes críticos (`dev`, `staging`, `prod`) que requieren credenciales IAM distintas o cambios graduales de versión de módulo, es mucho más seguro separarlos en **directorios distintos** (`envs/dev/`, `envs/prod/`) donde cada carpeta referencia la versión del módulo que corresponde.

#### Cómo funciona

```mermaid
flowchart LR
  Code["Mismo código HCL (main.tf)"] --> WS1["workspace: default / dev -> env:/dev/terraform.tfstate"]
  Code --> WS2["workspace: pr-42 -> env:/pr-42/terraform.tfstate"]
  Folder["Alternativa entornos críticos: envs/prod/"] -->|"Cuentas IAM + versión fijada distintas"| ProdState["Estado aislado físicamente"]
```

1. **Aislamiento de estado automático:** Al cambiar a `terraform workspace new qa`, Terraform guarda el nuevo estado bajo `terraform.tfstate.d/qa/` en local o `env:/qa/<key>` en S3 sin mezclar recursos.
2. **Parametrización con `terraform.workspace`:** Puedes usar `locals { env = terraform.workspace }` para prefijar nombres o buscar tamaños de instancia en un mapa por entorno.
3. **Cuándo elegir carpetas frente a workspaces:** Usa workspaces para copias idénticas temporales (sandboxes, previews por PR) y directorios separados cuando `prod` y `dev` necesiten cuentas distintas, aprobaciones diferentes o versiones distintas de módulos.

#### Glosario del tema
- **Workspace (`terraform.workspace`):** Instancia de estado independiente asociada a un mismo directorio raíz HCL, útil para replicar entornos paralelos idénticos.
- **Entorno efímero:** Despliegue temporal creado para validar una rama o Pull Request y destruido automáticamente al cerrarse.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura de Tienda Aurora en código** · Carpeta `~/labs/iac/m4` · Archivo/entorno `main.tf` · Estado previo: arrancas limpio en `~/labs/iac/m4` tras completar la preparación inicial del capítulo · Ejecución: `mkdir -p ~/iac-lab-m4/workspaces-demo && cd ~/iac-lab-m4/workspaces-demo`.

Crea dos workspaces independientes sobre el mismo código HCL y comprueba que sus estados y archivos generados no colisionan:

```bash
mkdir -p ~/iac-lab-m4/workspaces-demo && cd ~/iac-lab-m4/workspaces-demo
cat <<'EOF' > main.tf
terraform {
  required_providers {
    local = { source = "hashicorp/local", version = "~> 2.5" }
  }
}
provider "local" {}

locals {
  tamanio = lookup({
    default = "mini"
    qa      = "medio"
    pr-101  = "efimero"
  }, terraform.workspace, "efimero")
}

resource "local_file" "perfil" {
  filename = "${path.module}/salida-${terraform.workspace}.txt"
  content  = "workspace=${terraform.workspace}\ntamanio=${local.tamanio}\n"
}
EOF

terraform init
terraform workspace new qa
terraform apply -auto-approve
terraform workspace new pr-101
terraform apply -auto-approve
terraform workspace list
cat salida-qa.txt salida-pr-101.txt
```

Limpia los dos workspaces de prueba volviendo primero a `default`:

```bash
terraform destroy -auto-approve
terraform workspace select qa && terraform destroy -auto-approve
terraform workspace select default
terraform workspace delete qa && terraform workspace delete pr-101
```

> **Salida esperada:** `terraform workspace list` muestra `default`, `qa` y `* pr-101`; cada workspace genera su propio archivo y su propio estado en `terraform.tfstate.d/` sin pisar al vecino.

> **Trampa común:** Intentar borrar el workspace en el que estás situado en ese instante: `terraform workspace delete` falla hasta que cambies a otro con `terraform workspace select default` y destruyas primero sus recursos para no dejar huérfanos.

> **Si algo falla:**
> - **Error `Workspace "qa" is currently tracking the following resources` al intentar borrarlo:** Ejecuta primero `terraform workspace select qa && terraform destroy` antes de volver a `default` y borrarlo.

> **Dudas frecuentes:**
> - *¿Puedo evitar errores de memoria al ver en qué workspace estoy?* Muchos equipos muestran `terraform.workspace` en el prompt del shell o exigen que los comandos en producción corran únicamente desde CI/CD con directorios dedicados `envs/prod/`.

#### Ejercicio verificable 1
¿Qué variable incorporada de Terraform devuelve en tiempo de ejecución el nombre del workspace activo actualmente?

**Respuesta esperada:** terraform.workspace
</details>

### Tema 2: Refactorización sin recreación con `moved` e `import` declarativo · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- renombrar recursos o moverlos dentro de un módulo sin destruir ni recrear nada usando bloques declarativos `moved {}`;
- adoptar infraestructura creada previamente a mano hacia código HCL mediante bloques `import {}` (y `terraform plan -generate-config-out`);
- explicar por qué `moved {}` e `import {}` en Git superan a los comandos imperativos sueltos `terraform state mv` y `terraform import`.

> **Antes de seguir:** Si cambias el nombre lógico de un recurso en HCL (de `aws_s3_bucket.viejo` a `aws_s3_bucket.nuevo`), Terraform interpreta que borraste el viejo y quieres crear otro distinto, **destruyendo el bucket existente**.

> **Problema real:** Limpias tu código moviendo una base de datos RDS a un submódulo `module.datos`. Sin avisarle a Terraform, el `plan` marca `- aws_db_instance.principal` (destruir base de datos con clientes) y `+ module.datos.aws_db_instance.este`. Si alguien corre `terraform state mv` en su portátil sobre una copia desactualizada o sin quedar registrado en el PR, otros compañeros y pipelines no saben qué ocurrió.

> **Modelo mental:**
> - **`moved { from = ...; to = ... }`** es una nota oficial de mudanza en el propio código Git: le dice a Terraform *"no tires el sofá viejo y compres uno nuevo; simplemente cambia su etiqueta de ubicación en el inventario"*.
> - **`import { to = ...; id = ... }`** es el acta de adopción: toma un recurso real que alguien creó manualmente antes y lo incorpora bajo gestión declarativa de Terraform.

#### Cómo funciona

```mermaid
flowchart LR
  Old["Recurso previo: local_file.antiguo"] -->|"moved { from = ... to = ... }"| New["module.archivo.local_file.este"]
  New -->|"terraform plan"| Zero["0 added, 0 changed, 0 destroyed"]
  Manual["Recurso creado a mano (ID real)"] -->|"import { to = ... id = ... }"| Adopted["Adoptado en terraform.tfstate"]
```

1. **Bloques `moved`:** Se escriben directamente en `.tf`, pasan por revisión en Pull Request y pueden eliminarse una vez que todos los entornos hayan aplicado esa migración.
2. **Bloques `import`:** Desde Terraform 1.5+, declaras `import { to = aws_s3_bucket.legacy; id = "nombre-bucket" }` e incluso puedes generar el HCL inicial con `terraform plan -generate-config-out=generado.tf`.
3. **Verificación obligatoria:** El éxito de un `moved` o `import` siempre se mide viendo `0 destroyed` en la salida de `terraform plan`.

#### Glosario del tema
- **Bloque `moved`:** Declaración HCL que instruye a Terraform para actualizar la dirección de un recurso o módulo en el estado sin destruirlo ni recrearlo.
- **Bloque `import`:** Declaración HCL que vincula un recurso preexistente en la infraestructura real con una dirección declarada en tu código durante `terraform apply`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura de Tienda Aurora en código** · Carpeta `~/labs/iac/m4` · Archivo/entorno terminal en `~/labs/iac/m4` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/iac/m4` · Ejecución: `mkdir -p ~/iac-lab-m4/refactor-demo/modules/doc && cd ~/iac-lab-m4/refactor-demo`.

Crea un recurso, luego muévelo dentro de un submódulo con `moved {}` comprobando `0 destroyed`, y por último adopta un recurso externo con `import {}`:

```bash
mkdir -p ~/iac-lab-m4/refactor-demo/modules/doc && cd ~/iac-lab-m4/refactor-demo
cat <<'EOF' > main.tf
terraform {
  required_providers {
    local = { source = "hashicorp/local", version = "~> 2.5" }
  }
}
provider "local" {}

resource "local_file" "antiguo" {
  filename = "${path.module}/documento.txt"
  content  = "datos-valiosos-en-produccion\n"
}
EOF

terraform init
terraform apply -auto-approve
```

Ahora encapsula ese recurso dentro de `modules/doc` y añade `moved {}`:

```bash
cat <<'EOF' > modules/doc/main.tf
resource "local_file" "este" {
  filename = "${path.root}/documento.txt"
  content  = "datos-valiosos-en-produccion\n"
}
EOF

cat <<'EOF' > main.tf
terraform {
  required_providers {
    local = { source = "hashicorp/local", version = "~> 2.5" }
  }
}
provider "local" {}

module "doc" {
  source = "./modules/doc"
}

moved {
  from = local_file.antiguo
  to   = module.doc.local_file.este
}
EOF

terraform init
terraform plan
terraform apply -auto-approve
terraform state list
terraform destroy -auto-approve
```

> **Salida esperada:** `terraform plan` indica `local_file.antiguo has moved to module.doc.local_file.este` y **`No changes.` (`0 destroyed`)**. En `state list` aparece ya la nueva dirección `module.doc.local_file.este`.

> **Trampa común:** Cambiar **a la vez** la dirección del recurso y un atributo que fuerza reemplazo (como el nombre del bucket) en el mismo commit: el `moved` sí funciona, pero el cambio de atributo igualmente destruirá el recurso. Haz primero el refactor con `moved` (`0 changes`) y modifica atributos en un commit posterior.

> **Si algo falla:**
> - **`Error: Invalid moved block` diciendo que `from` o `to` no existen:** Comprueba que no hayas borrado aún el recurso destino (`to`) del HCL ni cometido errores tipográficos en la ruta `module.<nombre>.<tipo>.<id>`.

> **Dudas frecuentes:**
> - *¿Cuánto tiempo debo dejar el bloque `moved` en el repositorio?* Hasta confirmar que todos los entornos (`dev`, `staging`, `prod`) han ejecutado `apply` con ese cambio; después puedes borrarlo limpiamente.

#### Ejercicio verificable 2
Si mueves un recurso existente en producción hacia un nuevo submódulo `module.red`, ¿qué bloque declarativo debes incluir en HCL para garantizar `0 destroyed` durante el siguiente `terraform plan`?

**Respuesta esperada:** moved
</details>

### Tema 3: Pruebas automatizadas con `terraform test` y `mock_provider` · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- escribir archivos de pruebas nativos `.tftest.hcl` dentro de la carpeta `tests/` de cualquier módulo;
- distinguir entre pruebas unitarias rápidas en modo `command = plan` con **`mock_provider`** y pruebas de integración en modo `command = apply` contra Floci;
- validar invariantes de seguridad y nombres usando bloques `run` y `assert`.

> **Antes de seguir:** Desde Terraform 1.6+, ya no hace falta instalar frameworks externos en Ruby o Go para probar módulos HCL simples: el propio binario incluye **`terraform test`**.

> **Problema real:** Modificas una expresión regular en un módulo compartido que usan quince proyectos, corres `terraform validate` (que solo revisa sintaxis, no lógica) y subes el tag. Al día siguiente, diez equipos fallan porque un `for` interno cambió el formato de los nombres generados.

> **Modelo mental:** `terraform test` funciona igual que una suite de tests unitarios (`pytest` o `vitest`), pero escrita en el mismo lenguaje HCL:
> - Cada archivo `tests/*.tftest.hcl` contiene bloques **`run "nombre_caso"`**.
> - Con **`command = plan`** y **`mock_provider "aws" {}`** verificas en segundos, sin red ni nube, qué recursos y atributos produciría tu módulo.
> - Con **`expect_failures = [var.entorno]`** confirmas incluso que tus reglas `validation` realmente rechazan datos erróneos.

#### Cómo funciona

```mermaid
flowchart LR
  TestFile["tests/contrato.tftest.hcl"] --> Mock["mock_provider aws {} (sin nube)"]
  Mock --> Run1["run valido { command = plan -> assert }"]
  Mock --> Run2["run invalido { expect_failures = [var.entorno] }"]
  Run1 --> Pass["terraform test -> Success!"]
  Run2 --> Pass
```

1. **Descubrimiento automático:** `terraform test` busca automáticamente archivos `*.tftest.hcl` en el directorio actual o bajo `tests/`.
2. **Aserciones reales (`assert`):** Compruebas condiciones concretas (`condition = aws_s3_bucket.este.bucket == "app-dev"`) y mensajes claros en `error_message`.
3. **Pruebas negativas (`expect_failures`):** Garantizas que tus `validation`, `precondition` o `check` realmente fallan cuando reciben entradas prohibidas.

#### Glosario del tema
- **`terraform test`:** Subcomando nativo que ejecuta escenarios `run` declarados en archivos `*.tftest.hcl` y limpia automáticamente cualquier recurso temporal creado al terminar.
- **`mock_provider`:** Bloque disponible desde Terraform 1.7+ dentro de `.tftest.hcl` que simula respuestas de proveedores sin conectarse a la API real de la nube.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura de Tienda Aurora en código** · Carpeta `~/labs/iac/m4` · Archivo/entorno `.tftest.hcl` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/iac/m4` · Ejecución: `mkdir -p ~/iac-lab-m4/test-demo/tests && cd ~/iac-lab-m4/test-demo`.

Crea una suite de pruebas completa con caso positivo y caso negativo usando `mock_provider "aws"` para ejecutar en menos de 2 segundos sin necesitar acceso a internet:

```bash
mkdir -p ~/iac-lab-m4/test-demo/tests && cd ~/iac-lab-m4/test-demo
cat <<'EOF' > main.tf
terraform {
  required_version = ">= 1.7"
  required_providers {
    aws = { source = "hashicorp/aws", version = "~> 5.70" }
  }
}

variable "entorno" {
  type = string
  validation {
    condition     = contains(["dev", "prod"], var.entorno)
    error_message = "Solo se permite dev o prod."
  }
}

resource "aws_s3_bucket" "app" {
  bucket = "mi-app-${var.entorno}"
}
EOF

cat <<'EOF' > tests/contrato.tftest.hcl
mock_provider "aws" {}

run "nombre_correcto_en_dev" {
  command = plan
  variables {
    entorno = "dev"
  }
  assert {
    condition     = aws_s3_bucket.app.bucket == "mi-app-dev"
    error_message = "El nombre del bucket no coincide con el prefijo esperado."
  }
}

run "rechaza_entorno_invalido" {
  command = plan
  variables {
    entorno = "qa-no-valido"
  }
  expect_failures = [
    var.entorno,
  ]
}
EOF

terraform init
terraform test
```

> **Salida esperada:** `tests/contrato.tftest.hcl... in progress` seguido de `Success! 2 passed, 0 failed.` en pocos segundos y sin credenciales AWS.

> **Trampa común:** Olvidar `command = plan` en un test que solo valida atributos conocidos antes de aplicar o usar `mock_provider` sin declarar `mock_data` cuando un `data` source exige atributos específicos en una condición.

> **Si algo falla:**
> - **Error `Unsupported block type "mock_provider"`:** Verifica con `terraform version` que tienes Terraform `>= 1.7` (o OpenTofu `>= 1.7`); si usas una versión anterior, apunta `provider "aws"` hacia Floci local en `localhost:4566` con `command = apply`.

> **Dudas frecuentes:**
> - *¿Puedo combinar `terraform test` con Floci real en `command = apply`?* Sí: omites `mock_provider` y configuras un `provider "aws"` apuntando a `http://localhost:4566`; `terraform test` creará el recurso en Floci, evaluará tus `assert` sobre valores reales y ejecutará `destroy` automáticamente al acabar.

#### Ejercicio verificable 3
Dentro de un bloque `run` en `terraform test`, ¿qué argumento permite comprobar que una variable o regla `validation` falla intencionalmente ante un dato prohibido?

**Respuesta esperada:** expect_failures
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Consolida tus habilidades de mantenimiento y calidad en IaC:
1. Confirma con `terraform test` que tus casos positivos y de `expect_failures` pasan al 100 %.
2. Verifica en un repo de prueba que `moved {}` traslada un recurso a un módulo con `0 destroyed`.
3. Asegúrate de que no quedan workspaces huérfanos en tus carpetas de práctica.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Refactorización segura con moved/import y suite de pruebas .tftest.hcl ejecutada en limpio* en `~/labs/iac/m4`. En el [Módulo 5: Packer y Ansible](/curso/iac/5) tomarás exactamente esta base para construir **Packer para imágenes inmutables y Ansible para configuración**.
