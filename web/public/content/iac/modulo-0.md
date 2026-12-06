# Módulo 0: Qué es Infraestructura como Código (IaC) y tu primer recurso desde cero

> **De dónde venimos:** Empiezas desde cero absoluto: no necesitas haber programado antes ni conocer palabras técnicas. Trabajaremos todo el curso en una sola carpeta viva `~/labs/iac/aurora-infra` construyendo paso a paso **Infraestructura Tienda Aurora (aurora-infra)**, empezando por algo muy pequeño y creciendo poco a poco hasta nivel profesional.

## Aprende construyendo

### Tema 1: Por qué dejar de crear infraestructura con clics (ClickOps vs IaC) · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- comprobar `terraform -version` o `tofu -version`: Ambas herramientas usan el mismo lenguaje HCL
- usar el provider `local` en los primeros módulos para practicar sin gastar dinero ni necesitar tarjeta en la nube: Aprendes el 100 % del ciclo real sin fricción
- crear `main.tf` en tu carpeta viva `~/labs/iac/aurora-infra`: Todo el curso evolucionará sobre esta carpeta

> **Antes de empezar:** Si creas un servidor, un firewall y una base de datos haciendo 40 clics en la consola web de la nube, nadie recuerda exactamente qué marcó cuando hay que duplicar ese entorno para pruebas o recuperarse de un fallo.

> **Problema real:** Staging funciona distinto a Producción porque alguien cambió una regla de red a mano con un clic hace 3 meses.

> **En palabras sencillas:** IaC es convertir toda tu infraestructura en **planos escritos en código** versionados en Git: revisas cambios en Pull Requests, previsualizas exactamente qué se creará (`plan`) y replicas entornos idénticos en minutos.

#### Cómo funciona

```mermaid
flowchart LR
  Code["main.tf (HCL en Git)"] -->|"init -> plan"| Plan["Vista previa exacta"] -->|"apply"| Infra["Infraestructura reproducible"]
```

1. **Comprobar `terraform -version` o `tofu -version`:** Ambas herramientas usan el mismo lenguaje HCL.
2. **Usar el provider `local` en los primeros módulos para practicar sin gastar dinero ni necesitar tarjeta en la nube:** Aprendes el 100 % del ciclo real sin fricción.
3. **Crear `main.tf` en tu carpeta viva `~/labs/iac/aurora-infra`:** Todo el curso evolucionará sobre esta carpeta.

#### Glosario del tema
- **IaC (Infraestructura como Código):** Práctica de definir y aprovisionar redes, servidores y bases de datos mediante archivos declarativos versionados.
- **HCL:** Lenguaje declarativo legible de Terraform y OpenTofu.


[Laboratorio visual interactivo: Estado deseado declarativo y reconciliación en vivo](/visuals/temas/kubernetes/cluster-replicas-selfheal.html)


> **En 60 segundos:** **Qué resuelve:** definir redes, servidores, bases de datos y permisos como código versionado y reproducible en Git. **Úsalo** para evitar configuración manual («ClickOps») imposible de replicar. **Evita** editar recursos a mano en la consola cloud después de gestionarlos con Terraform/OpenTofu.

> **Sí vs No:**
> - Sí — Ejecuta siempre `plan` antes de `apply`, guarda el `state` en backend remoto cifrado con bloqueo (*locking*) y nunca guardes secretos en texto claro.
> - No — Subir `terraform.tfstate` a Git (contiene secretos sensibles) ni aplicar cambios sin revisar qué recursos dicen `destroy/replace`.

> **Predice antes de ejecutar:** En la salida de `terraform plan`, ¿qué significa el símbolo `-/+` junto a una base de datos RDS?
>
> Respuesta: Significa **destruir y volver a crear desde cero (*replace*)** —lo cual borraría los datos si no tienes protección `prevent_destroy` y snapshot previo!

> **Consejo de comunidad y producción:** Regla de supervivencia en DevOps y **TechWorld with Nana**: separa el estado por entorno (`dev`, `staging`, `prod`) y mantén módulos pequeños; un solo `state` gigante para toda la empresa se vuelve lento y peligroso.

#### Instalación del ambiente desde cero (Windows, macOS y Linux)

No damos por instalada ninguna herramienta en tu equipo. Instala **OpenTofu o Terraform, Docker (para Floci local) y Git** según tu sistema operativo:

| Sistema Operativo | Comando oficial de instalación |
|---|---|
| **Windows 11/10** (PowerShell) | `winget install -e --id OpenTofu.Tofu Hashicorp.Terraform Docker.DockerDesktop` |
| **macOS** (Terminal + Homebrew) | `brew install opentofu terraform && brew install --cask docker` |
| **Linux** (Ubuntu / Debian) | `sudo apt update && sudo apt install -y curl gnupg docker.io   # + OpenTofu/Terraform desde repositorio oficial` |

**Verificación rápida en tu terminal:**
```bash
terraform -version || tofu -version
```

> **Si la terminal dice "comando no encontrado" (`PATH`):** cierra y abre una terminal nueva tras instalar; en Windows verifica *Variables de entorno → Path*, y en macOS Apple Silicon comprueba que `/opt/homebrew/bin` esté cargado en `~/.zshrc`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura Tienda Aurora (aurora-infra)** · Carpeta única `~/labs/iac/aurora-infra` · Archivo que creas o editas ahora: `main.tf` · Qué tienes listo antes de este paso: carpeta nueva `~/labs/iac/aurora-infra` (todavía vacía: la creas ahora mismo en el Paso 1) · Comando para probarlo: `test -f main.tf && echo "Primer archivo main.tf listo (ejecuta: terraform init && terraform plan)"`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p ~/labs/iac/aurora-infra && cd ~/labs/iac/aurora-infra
```

**Paso 2 — Escribe `main.tf`** dentro de `~/labs/iac/aurora-infra`:

```hcl
terraform {
  required_version = ">= 1.6.0"
  required_providers {
    local = {
      source  = "hashicorp/local"
      version = "~> 2.5"
    }
  }
}

resource "local_file" "bienvenida" {
  filename = "${path.module}/salida/bienvenida.txt"
  content  = "Infraestructura Tienda Aurora inicializada con IaC\n"
}
```

Ejecuta en tu terminal dentro de `~/labs/iac/aurora-infra`:

```bash
test -f main.tf && echo "Primer archivo main.tf listo (ejecuta: terraform init && terraform plan)"
```

Fijar `required_providers` con `version = "~> 2.5"` evita sorpresas por cambios mayores del proveedor.

> **Salida esperada:**
> ```text
> Primer archivo main.tf listo (ejecuta: terraform init && terraform plan)
> ```

> **Trampa común:** Omitir las versiones de `required_providers`: meses después `terraform init` descarga una versión incompatible.

> **Si algo falla:**
> - **Instalar OpenTofu/Terraform:** `brew install opentofu` (open-source 100 % compatible) o `brew install terraform`.

> **Dudas frecuentes:**
> - *¿Terraform y OpenTofu usan el mismo código?* Sí: OpenTofu es el fork open-source respaldado por la Linux Foundation con sintaxis HCL idéntica.

#### Ejercicio verificable 1
¿Qué problema grave de los clics manuales (*ClickOps*) resuelve la Infraestructura como Código?

**Respuesta esperada:** Elimina entornos divergentes e irreproducibles permitiendo versionar, revisar en PR y recrear infraestructura idéntica

</details>

### Tema 2: El ciclo vital: init, fmt, validate, plan, apply y destroy · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- guardar siempre el plan en ci (`plan -out=tfplan`) y aplicar ese archivo exacto (`apply tfplan`): Garantiza que nadie cambió nada entre el plan y el apply
- leer con lupa cualquier línea roja `-/+ must be replaced` en el `plan`: Significa destrucción y recreación del recurso
- limpiar entornos de laboratorio con `destroy`: Evita costes en la nube

> **Antes de empezar:** Trabajar con Terraform/OpenTofu sigue siempre una coreografía ordenada de 5 comandos cortos que evitan destruir cosas por error.

> **Problema real:** Ejecutar `apply -auto-approve` sin revisar el `plan` y descubrir tarde que reemplazó la base de datos entera.

> **En palabras sencillas:** `init` descarga plugins; `fmt` y `validate` revisan estilo y sintaxis; **`plan`** muestra el contrato de qué se añade (`+`), cambia (`~`) o destruye (`-`); **`apply`** ejecuta exactamente ese plan.

#### Cómo funciona

```mermaid
flowchart LR
  I["init"] --> V["fmt + validate"] --> P["plan -out=tfplan"] --> A["apply tfplan"]
```

1. **Guardar siempre el plan en CI (`plan -out=tfplan`) y aplicar ese archivo exacto (`apply tfplan`):** Garantiza que nadie cambió nada entre el plan y el apply.
2. **Leer con lupa cualquier línea roja `-/+ must be replaced` en el `plan`:** Significa destrucción y recreación del recurso.
3. **Limpiar entornos de laboratorio con `destroy`:** Evita costes en la nube.

#### Glosario del tema
- **`plan`:** Simulación en seco que compara tu código HCL contra el estado real e imprime el diff exacto (`+`, `~`, `-`).
- **`-/+ replace`:** Indica que cambiar cierto atributo exige destruir el recurso actual y crear uno nuevo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura Tienda Aurora (aurora-infra)** · Carpeta única `~/labs/iac/aurora-infra` · Archivo que creas o editas ahora: `docs/ciclo-iac.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/iac/aurora-infra`: `main.tf` · Comando para probarlo: `test -f docs/ciclo-iac.md && echo "Ciclo seguro IaC documentado"`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p docs
```

**Paso 2 — Escribe `docs/ciclo-iac.md`** dentro de `~/labs/iac/aurora-infra`:

```markdown
# Flujo seguro en Terraform / OpenTofu
1. `terraform fmt -check -recursive`
2. `terraform init`
3. `terraform validate`
4. `terraform plan -out=tfplan`
5. Revisar `+` / `~` / `-` y ejecutar `terraform apply tfplan`
```

Ejecuta en tu terminal dentro de `~/labs/iac/aurora-infra`:

```bash
test -f docs/ciclo-iac.md && echo "Ciclo seguro IaC documentado"
```

Este flujo exacto de 5 pasos es el mismo que correrás en local y en tu pipeline de GitHub Actions.

> **Salida esperada:**
> ```text
> Ciclo seguro IaC documentado
> ```

> **Trampa común:** Subir el archivo binario `tfplan` a Git: puede contener valores sensibles en texto claro (añádelo a `.gitignore`).

> **Si algo falla:**
> - **Error `Provider not installed`:** Ejecuta `terraform init` tras añadir cualquier proveedor o módulo nuevo.

> **Dudas frecuentes:**
> - *¿Qué archivo bloquea versiones exactas de providers?* `.terraform.lock.hcl` — y SÍ debe subirse a Git (a diferencia de la carpeta `.terraform/` que va en `.gitignore`).

#### Ejercicio verificable 2
En el resultado de `terraform plan`, ¿qué significa el símbolo `-/+` junto a un recurso?

**Respuesta esperada:** Que el recurso será destruido y recreado desde cero para aplicar el cambio

</details>

### Tema 3: Higiene del repositorio IaC: .gitignore y .terraform.lock.hcl · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear `.gitignore` específico para iac desde el módulo 0: Cero fugas accidentales
- versionar `.terraform.lock.hcl`: Asegura que todo el equipo y CI usen exactamente los mismos hashes de providers
- nunca guardar contraseñas en `variables.tf` ni `terraform.tfvars` subidos a git: Usa variables de entorno `TF_VAR_*` o gestores de secretos

> **Antes de empezar:** En IaC hay archivos que SIEMPRE deben entrar en Git (`*.tf`, `.terraform.lock.hcl`) y archivos que JAMÁS deben entrar (`*.tfstate`, `.terraform/`, `*.tfvars` con secretos).

> **Problema real:** Subir `terraform.tfstate` a Git expone contraseñas de bases de datos en texto plano y crea conflictos corruptos de estado.

> **En palabras sencillas:** `.gitignore` protege tu repositorio de dos peligros: binarios gigantes de providers (`.terraform/`) y secretos en estado (`*.tfstate`, `tfplan`).

#### Cómo funciona

```mermaid
flowchart LR
  Git["A Git: *.tf + .terraform.lock.hcl"] --- Ign["Ignorar: .terraform/ + *.tfstate + tfplan"]
```

1. **Crear `.gitignore` específico para IaC desde el Módulo 0:** Cero fugas accidentales.
2. **Versionar `.terraform.lock.hcl`:** Asegura que todo el equipo y CI usen exactamente los mismos hashes de providers.
3. **Nunca guardar contraseñas en `variables.tf` ni `terraform.tfvars` subidos a Git:** Usa variables de entorno `TF_VAR_*` o gestores de secretos.

#### Glosario del tema
- **`.terraform.lock.hcl`:** Archivo de bloqueo de versiones y checksums de providers (sí se versiona en Git).
- **`terraform.tfstate`:** Archivo de estado real que mapea tu HCL con los IDs en la nube (nunca va en Git).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura Tienda Aurora (aurora-infra)** · Carpeta única `~/labs/iac/aurora-infra` · Archivo que creas o editas ahora: `.gitignore` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/iac/aurora-infra`: `main.tf` · Comando para probarlo: `test -f .gitignore && echo ".gitignore IaC listo"`.

Asegúrate de estar dentro de `~/labs/iac/aurora-infra` y crea o actualiza `.gitignore`:

```text
.terraform/
*.tfstate
*.tfstate.*
tfplan
*.secret.tfvars
salida/
```

Ejecuta en tu terminal dentro de `~/labs/iac/aurora-infra`:

```bash
test -f .gitignore && echo ".gitignore IaC listo"
```

Con estas 6 líneas blindas tu repositorio desde el primer día.

> **Salida esperada:**
> ```text
> .gitignore IaC listo
> ```

> **Trampa común:** Ignorar `.terraform.lock.hcl` en `.gitignore`: pierdes la verificación criptográfica de los providers.

> **Si algo falla:**
> - **Si usas Linux en CI y macOS en portátil:** Registra ambos hashes en el lockfile con `terraform providers lock -platform=linux_amd64 -platform=darwin_arm64`.

> **Dudas frecuentes:**
> - *¿Dónde se guarda el estado en equipo si no va en Git?* En un backend remoto cifrado con locking (S3, GCS, Azure Blob), que veremos en el Módulo 5.

#### Ejercicio verificable 3
¿Por qué `terraform.tfstate` nunca debe subirse a un repositorio Git?

**Respuesta esperada:** Porque puede contener secretos en texto claro y genera conflictos o corrupción cuando varias personas aplican cambios en equipo

</details>

> **Hacia dónde vamos:** Ya tienes listo *Carpeta viva ~/labs/iac/aurora-infra con tu primer recurso IaC aplicado localmente* dentro de `~/labs/iac/aurora-infra`. En el [Módulo 1: Variables y Outputs](/curso/iac/1) continuaremos sobre estos mismos archivos para avanzar a **Variables, locals, outputs y validación estricta de entradas**.
