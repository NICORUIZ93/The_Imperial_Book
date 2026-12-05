# Módulo 0: Qué es Infraestructura como Código y primeros recursos declarativos

> **Tu punto de partida real:** Empiezas desde cero absoluto sin asumir experiencia previa en la nube ni en automatización. Aquí entiendes por qué configurar servidores a golpe de clic o scripts sueltos rompe la repetibilidad, lees la sintaxis básica de **HCL** (*HashiCorp Configuration Language*) y ejecutas tu primer ciclo `init`, `plan` y `apply` sin gastar un centavo.

> **De dónde venimos:** Empiezas desde cero absoluto en el proyecto **Infraestructura de Tienda Aurora en código**. Crea tu espacio de trabajo con `mkdir -p ~/labs/iac/m0 && cd ~/labs/iac/m0` (herramientas base: Terraform, HCL); cada tema siguiente evoluciona paso a paso sobre este mismo laboratorio.

## Aprende construyendo

### Tema 1: Por qué declarativo supera a los scripts imperativos · Básico · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir el enfoque **imperativo** (dar órdenes paso a paso) del enfoque **declarativo** (describir el estado final deseado);
- explicar el concepto de **idempotencia** al ejecutar un mismo cambio varias veces seguidas;
- identificar los riesgos de la infraestructura creada manualmente (*ClickOps*).

> **Antes de seguir:** En informática llamamos **estado deseado** a la fotografía exacta de qué recursos quieres que existan (redes, archivos, cubos de almacenamiento), sin importar qué pasos hagan falta para llegar hasta ella.

> **Problema real:** Configuras un servidor de pruebas haciendo veinte clics en la consola web y ejecutando un script Bash (`mkdir`, `aws s3 mb`, `cp`). Dos semanas después necesitas replicar el entorno exacto para producción: el script falla a mitad porque una carpeta ya existía, olvidaste dos casillas que marcaste a mano y ambos entornos quedan distintos (*snowflake servers*).

> **Modelo mental:** Un script **imperativo** es como dictar indicaciones giro a giro (*"camina 3 calles, gira a la derecha, abre la puerta"*): si ya estabas a mitad de camino, te pierdes. La **Infraestructura como Código declarativa** es como entregar la dirección de destino al GPS: el motor inspecciona primero dónde estás hoy (**estado actual**), calcula únicamente la diferencia respecto a adónde quieres ir (**plan**) y ejecuta solo lo necesario para llegar ahí.

#### Cómo funciona

```mermaid
flowchart LR
  HCL["Código HCL (estado deseado)"] --> Engine["Motor Terraform / OpenTofu"]
  Actual["Estado actual conocido"] --> Engine
  Engine -->|"Calcula diferencia"| Plan["Plan de cambios exacto"]
  Plan -->|"Aplica solo el delta"| Result["Infraestructura convergente"]
```

1. **Lectura del objetivo:** Escribes en archivos `.tf` qué quieres que exista al final, nunca los comandos de creación paso a paso.
2. **Comparación con la realidad:** El motor lee el estado actual y compara cada atributo contra tu archivo `.tf`.
3. **Convergencia idempotente:** Si el recurso no existe lo crea; si ya coincide con el código no hace nada (`No changes`); si cambiaste un valor actualiza solo ese cambio.

#### Glosario del tema
- **Infraestructura como Código (IaC):** Práctica de definir redes, servidores, permisos y servicios en archivos de texto versionados en Git en lugar de configurarlos manualmente.
- **Enfoque declarativo:** Paradigma en el que especificas el resultado final esperado y la herramienta deduce qué crear, modificar o borrar para alcanzarlo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura de Tienda Aurora en código** · Carpeta `~/labs/iac/m0` · Archivo/entorno terminal en `~/labs/iac/m0` · Estado previo: arrancas limpio en `~/labs/iac/m0` tras completar la preparación inicial del capítulo · Ejecución: `terraform version`.

Comprueba tu binario de Terraform (o OpenTofu) en terminal antes de escribir código:

```bash
terraform version
```

Si prefieres comprobar la lógica declarativa frente a un script imperativo en tu propio directorio temporal:

```bash
mkdir -p iac-lab-m0 && cd iac-lab-m0
cat <<'EOF' > imperativo-fragil.sh
#!/usr/bin/env bash
set -euo pipefail
mkdir salida-manual
echo "listo" > salida-manual/estado.txt
EOF
chmod +x imperativo-fragil.sh
./imperativo-fragil.sh
./imperativo-fragil.sh || echo "Falló en la segunda ejecución por no ser idempotente"
```

> **Salida esperada:** La primera corrida funciona, pero la segunda imprime `mkdir: salida-manual: File exists` y aborta. Con IaC declarativa, ejecutar la aplicación diez veces seguidas converge limpio sin errores.

> **Trampa común:** Pensar que guardar un script Bash enorme en Git equivale a tener IaC declarativa: los scripts imperativos no rastrean qué eliminaste del archivo ni calculan un diff previo antes de tocar producción.

> **Si algo falla:**
> - **`terraform: command not found`:** Instala Terraform desde tu gestor de paquetes (`brew install terraform` en macOS o paquete oficial en Linux) o usa `tofu` si instalaste OpenTofu.

> **Dudas frecuentes:**
> - *¿Si borro una línea de un archivo declarativo qué pasa?* Al detectar que el recurso sigue existiendo en el estado pero ya no figura en el código, el plan propone destruirlo de forma explícita antes de ejecutar nada.

#### Ejercicio verificable 1
¿Cómo se llama la propiedad por la cual aplicar la misma configuración diez veces seguidas produce exactamente el mismo estado final sin errores ni duplicados?

**Respuesta esperada:** idempotencia
</details>

### Tema 2: Anatomía HCL: bloques `terraform`, `provider` y `resource` · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- leer e identificar los tres bloques fundamentales de **HCL**: `terraform {}`, `provider {}` y `resource {}`;
- fijar versiones seguras de proveedores mediante `required_providers` y restricciones `~>`;
- explicar qué significan el tipo de recurso y el nombre lógico local dentro de un archivo `.tf`.

> **Antes de seguir:** **HCL** es un lenguaje de configuración legible diseñado para humanos; sus archivos terminan en `.tf` y no requieren ordenar las declaraciones de arriba hacia abajo porque el motor construye automáticamente un grafo de dependencias.

> **Problema real:** Un equipo copia un ejemplo de internet sin bloque `required_providers` ni restricción de versión. Meses después un compañero ejecuta `terraform init` en un ordenador nuevo, descarga una versión mayor distinta del proveedor con sintaxis incompatible y todo el proyecto deja de compilar justo antes de un despliegue urgente.

> **Modelo mental:** Imagina una receta de cocina estructurada en tres apartados:
> - **`terraform { required_providers { ... } }`** indica qué marcas exactas de ingredientes necesitas y en qué versión compatible (`~> 2.5`).
> - **`provider "nombre" {}`** es el traductor o enchufe que sabe hablar con una API concreta (local, AWS, Docker o Floci).
> - **`resource "tipo" "nombre_logico" {}`** es cada objeto concreto que mandas fabricar, identificable por su dirección única `tipo.nombre_logico`.

#### Cómo funciona

```mermaid
flowchart TD
  TF["terraform { required_providers }"] -->|"Descarga plugin fijado"| P["provider local {}"]
  P -->|"Traduce atributos HCL"| R["resource local_file config"]
  R -->|"Dirección única en grafo"| Addr["local_file.config"]
```

1. **Bloque `terraform`:** Fija restricciones de versión del CLI (`required_version`) y de cada plugin en `required_providers`.
2. **Bloque `provider`:** Configura las opciones globales del conector (como región o URL del endpoint local).
3. **Bloque `resource`:** Lleva dos etiquetas entre comillas: la primera (`local_file`) la define el proveedor y determina qué se crea; la segunda (`config`) la eliges tú para referenciarlo dentro del proyecto.

#### Glosario del tema
- **HCL (*HashiCorp Configuration Language*):** Lenguaje declarativo basado en bloques y argumentos clave-valor utilizado por Terraform, OpenTofu y Packer.
- **`required_providers`:** Bloque dentro de `terraform {}` que declara origen (`source`) y versión permitida (`version`) de cada plugin proveedor.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura de Tienda Aurora en código** · Carpeta `~/labs/iac/m0` · Archivo/entorno `main.tf` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/iac/m0` · Ejecución: `mkdir -p ~/iac-lab-m0/hcl-basico && cd ~/iac-lab-m0/hcl-basico`.

Escribe tu primer archivo `main.tf` declarando versión fijada del proveedor `hashicorp/local` y dos archivos relacionados por referencia:

```bash
mkdir -p ~/iac-lab-m0/hcl-basico && cd ~/iac-lab-m0/hcl-basico
cat <<'EOF' > main.tf
terraform {
  required_version = ">= 1.6"
  required_providers {
    local = {
      source  = "hashicorp/local"
      version = "~> 2.5"
    }
  }
}

provider "local" {}

resource "local_file" "bienvenida" {
  filename = "${path.module}/bienvenida.txt"
  content  = "Infraestructura declarativa lista\n"
}

resource "local_file" "resumen" {
  filename = "${path.module}/resumen.txt"
  content  = "Archivo origen: ${local_file.bienvenida.filename}\n"
}
EOF
terraform fmt -check || terraform fmt
```

> **Salida esperada:** `terraform fmt` formatea la indentación estándar de `main.tf` sin errores de sintaxis (todavía no hemos descargado el plugin ni creado los archivos).

> **Trampa común:** Confundir el **tipo** del recurso con su **nombre lógico** o usar un guion donde no toca; `local_file` viene dado por el proveedor `hashicorp/local` y no se puede inventar, mientras `"bienvenida"` es tu alias libre dentro del módulo.

> **Si algo falla:**
> - **Error `Unsupported block type` o llaves desbalanceadas:** Ejecuta `terraform fmt` para detectar líneas mal cerradas y revisa que cada `{` tenga su `}` correspondiente.

> **Dudas frecuentes:**
> - *¿Importa si pongo `resumen` antes que `bienvenida` en `main.tf`?* No; como `resumen` referencia `local_file.bienvenida.filename`, Terraform detecta esa dependencia implícita y siempre crea `bienvenida` primero.

#### Ejercicio verificable 2
En la declaración `resource "local_file" "bienvenida" { ... }`, ¿cuál es la dirección única con la que otros recursos de tu código referencian sus atributos?

**Respuesta esperada:** local_file.bienvenida
</details>

### Tema 3: Ciclo `init`, `plan` y `apply` sobre proveedor local · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- inicializar un directorio de trabajo descargando plugins y generando `.terraform.lock.hcl` con `terraform init`;
- leer el código de colores y símbolos (`+`, `~`, `-`, `-/+`) de `terraform plan`;
- aplicar cambios de forma controlada con `terraform apply` y limpiar recursos con `terraform destroy`.

> **Antes de seguir:** Nunca saltes directamente a aplicar cambios a ciegas en un entorno compartido; el superpoder real de Terraform está en revisar el **plan** antes de tocar nada real.

> **Problema real:** Un desarrollador edita un parámetro que fuerza reemplazo de un recurso crítico y corre `terraform apply -auto-approve` sin revisar primero. El comando destruye y vuelve a crear el componente en producción borrando datos en segundos.

> **Modelo mental:** El ciclo diario sigue siempre el mismo orden que una cirugía médica:
> 1. **`terraform init`** prepara el quirófano (descarga los proveedores al directorio oculto `.terraform/` y sella las versiones exactas en `.terraform.lock.hcl`).
> 2. **`terraform plan`** saca la radiografía previa (`+` crear, `~` modificar en sitio, `-` destruir, `-/+` destruir y recrear).
> 3. **`terraform apply`** ejecuta únicamente el plan confirmado.

#### Cómo funciona

```mermaid
flowchart LR
  Init["terraform init"] -->|"Descarga plugins + lockfile"| Validate["terraform validate"]
  Validate -->|"Chequeo sintáctico"| Plan["terraform plan -out=tfplan"]
  Plan -->|"Inspección humana + - +/~"| Apply["terraform apply tfplan"]
  Apply -->|"Actualiza realidad y tfstate"| Clean["terraform destroy (al limpiar lab)"]
```

1. **Inicialización (`init`):** Lee `required_providers`, descarga el binario del plugin y crea `.terraform.lock.hcl` (que sí debes versionar en Git para que todo el equipo use hashes idénticos).
2. **Validación y Plan (`validate` y `plan`):** Verifica tipos de argumentos y calcula el diff exacto; guardar `plan -out=tfplan` congela ese plan para aplicarlo sin sorpresas.
3. **Aplicación y limpieza (`apply` y `destroy`):** Escribe los recursos reales y sincroniza `terraform.tfstate`; al terminar prácticas puedes borrarlo todo limpio con `terraform destroy`.

#### Glosario del tema
- **`.terraform.lock.hcl`:** Archivo de bloqueo de dependencias que registra las versiones exactas y checksums criptográficos de los proveedores descargados.
- **Reemplazo (`-/+`):** Operación en la que un atributo no puede actualizarse en caliente, obligando a destruir el recurso existente y crear uno nuevo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura de Tienda Aurora en código** · Carpeta `~/labs/iac/m0` · Archivo/entorno `.terraform.lock.hcl` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/iac/m0` · Ejecución: `cd ~/iac-lab-m0/hcl-basico`.

Ejecuta el flujo completo sobre tu proyecto `hcl-basico`, observa la creación, modifica el texto para ver una actualización `-/+` y destruye todo al cerrar:

```bash
cd ~/iac-lab-m0/hcl-basico
terraform init
terraform validate
terraform plan -out=plan.bin
terraform apply plan.bin
cat bienvenida.txt resumen.txt
```

Ahora modifica `bienvenida.txt` y observa cómo reacciona `plan`:

```bash
sed -i.bak 's/lista/actualizada/' main.tf
terraform plan
terraform apply -auto-approve
cat bienvenida.txt
terraform destroy -auto-approve
```

> **Salida esperada:** `init` muestra `Terraform has been successfully initialized!`; el primer `apply` indica `Apply complete! Resources: 2 added, 0 changed, 0 destroyed.`; tras editar `main.tf`, `plan` avisa `-/+` porque `local_file` reemplaza archivos cuando cambia `content`; finalmente `destroy` imprime `2 destroyed`.

> **Trampa común:** Subir la carpeta pesada `.terraform/` a Git por error en lugar de ignorarla en `.gitignore`, mientras se olvida subir `.terraform.lock.hcl` que sí es ligero y obligatorio para reproducibilidad.

> **Si algo falla:**
> - **Error `Inconsistent dependency lock file`:** Alguien actualizó la restricción de versión en `main.tf` sin refrescar el lockfile; ejecuta `terraform init -upgrade` para recalcular `.terraform.lock.hcl`.

> **Dudas frecuentes:**
> - *¿Puedo inspeccionar el archivo binario `plan.bin`?* Sí, ejecuta `terraform show plan.bin` o `terraform show -json plan.bin` (base de las auditorías automáticas que verás más adelante).

#### Ejercicio verificable 3
En la salida de `terraform plan`, ¿qué símbolo compuesto indica que un recurso debe ser destruido y vuelto a crear porque el cambio no puede hacerse en sitio?

**Respuesta esperada:** -/+
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra este primer módulo asegurando tu entorno limpio:
1. Confirma en un proyecto temporal con `hashicorp/local` que `terraform fmt -check` y `terraform validate` pasan sin advertencias.
2. Ejecuta `terraform plan -out=lab.tfplan` seguido de `terraform apply lab.tfplan` verificando la creación real del archivo en disco.
3. Limpia los archivos generados mediante `terraform destroy -auto-approve` dejando `0` recursos vivos.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Primer proyecto HCL inicializado y verificado con plan reproducible sobre proveedor local* en `~/labs/iac/m0`. En el [Módulo 1: Floci local y HCL](/curso/iac/1) tomarás exactamente esta base para construir **Simulación AWS local con Floci, variables y outputs**.
