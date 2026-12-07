# Módulo 0: Qué es Infraestructura como Código (IaC) y tu primer recurso desde cero

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** Haber completado la capa previa de fundamentos correspondiente en `learning-paths`.
> - **Resultado verificable:** Construir y verificar soluciones prácticas en **iac** con pruebas reproducibles.
> - **Qué NO cubre (Fuente Única de Verdad):** No re-enseña Git (`git`), Linux (`linux`), SQL (`sql`), Seguridad JWT/OAuth2 (`seguridad`), Mensajería Kafka/RabbitMQ (`mensajeria`) ni Observabilidad (`observabilidad`): consulta los cursos dueños.

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Qué es Infraestructura como Código (IaC) y tu primer recurso desde cero**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Por qué dejar de crear infraestructura con clics (ClickOps vs IaC)**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Qué es Infraestructura como Código (IaC) y tu primer recurso desde cero**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La Infraestructura como Código (IaC) sustituye clics manuales irreproducibles por definiciones versionables, revisables e **idempotentes** respaldadas por un archivo de estado (`state`). El ciclo `plan → review → apply` permite predecir exactamente qué recursos se crearán, modificarán o destruirán antes de tocar producción. En este módulo aplicas exactamente ese principio al trabajar con **Qué es Infraestructura como Código (IaC) y tu primer recurso desde cero**.

**Ficha conceptual (las 5 preguntas clave para Qué es Infraestructura como Código (IaC) y tu primer recurso desde cero):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Qué es Infraestructura como Código (IaC) y tu primer recurso desde cero** dentro de `iac`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Qué es Infraestructura como Código (IaC) y tu primer recurso desde cero** en proyectos de iac. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `iac`. |
| **Por qué se aplica aquí** | Porque dominar **Qué es Infraestructura como Código (IaC) y tu primer recurso desde cero** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Qué es Infraestructura como Código (IaC) y tu primer recurso desde cero**. |


### Tema 1: Por qué dejar de crear infraestructura con clics (ClickOps vs IaC) · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- comprobar `terraform -version` o `tofu -version`: Ambas herramientas usan el mismo lenguaje HCL
- usar el provider `local` en los primeros módulos para practicar sin gastar dinero ni necesitar tarjeta en la nube: Aprendes el 100 % del ciclo real sin fricción
- crear `main.tf` en tu carpeta viva `~/labs/iac/aurora-infra`: Todo el curso evolucionará sobre esta carpeta

**Problema real:** Staging funciona distinto a Producción porque alguien cambió una regla de red a mano con un clic hace 3 meses.

#### Cómo funciona

```mermaid
flowchart LR
  Code["main.tf (HCL en Git)"] -->|"init -> plan"| Plan["Vista previa exacta"] -->|"apply"| Infra["Infraestructura reproducible"]
```

1. **Comprobar `terraform -version` o `tofu -version`:** Ambas herramientas usan el mismo lenguaje HCL.
2. **Usar el provider `local` en los primeros módulos para practicar sin gastar dinero ni necesitar tarjeta en la nube:** Aprendes el 100 % del ciclo real sin fricción.
3. **Crear `main.tf` en tu carpeta viva `~/labs/iac/aurora-infra`:** Todo el curso evolucionará sobre esta carpeta.

#### Conceptos clave
- **IaC (Infraestructura como Código):** Práctica de definir y aprovisionar redes, servidores y bases de datos mediante archivos declarativos versionados.
- **HCL:** Lenguaje declarativo legible de Terraform y OpenTofu.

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

**Si la terminal dice "comando no encontrado" (`PATH`):** cierra y abre una terminal nueva tras instalar; en Windows verifica *Variables de entorno → Path*, y en macOS Apple Silicon comprueba que `/opt/homebrew/bin` esté cargado en `~/.zshrc`.

[Laboratorio visual interactivo: Estado deseado declarativo y reconciliación en vivo](/visuals/temas/kubernetes/cluster-replicas-selfheal.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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
  content  = "Infraestructura Tienda Aurora inicializada con IaC
"
}
```

Ejecuta en tu terminal dentro de `~/labs/iac/aurora-infra`:

```bash
test -f main.tf && echo "Primer archivo main.tf listo (ejecuta: terraform init && terraform plan)"
```

Fijar `required_providers` con `version = "~> 2.5"` evita sorpresas por cambios mayores del proveedor.

**Salida esperada:**
```text
Primer archivo main.tf listo (ejecuta: terraform init && terraform plan)
```

> **Trampa común:** Omitir las versiones de `required_providers`: meses después `terraform init` descarga una versión incompatible.

**Si algo falla:**
- **Instalar OpenTofu/Terraform:** `brew install opentofu` (open-source 100 % compatible) o `brew install terraform`.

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

**Problema real:** Ejecutar `apply -auto-approve` sin revisar el `plan` y descubrir tarde que reemplazó la base de datos entera.

#### Cómo funciona

```mermaid
flowchart LR
  I["init"] --> V["fmt + validate"] --> P["plan -out=tfplan"] --> A["apply tfplan"]
```

1. **Guardar siempre el plan en CI (`plan -out=tfplan`) y aplicar ese archivo exacto (`apply tfplan`):** Garantiza que nadie cambió nada entre el plan y el apply.
2. **Leer con lupa cualquier línea roja `-/+ must be replaced` en el `plan`:** Significa destrucción y recreación del recurso.
3. **Limpiar entornos de laboratorio con `destroy`:** Evita costes en la nube.

#### Conceptos clave
- **`plan`:** Simulación en seco que compara tu código HCL contra el estado real e imprime el diff exacto (`+`, `~`, `-`).
- **`-/+ replace`:** Indica que cambiar cierto atributo exige destruir el recurso actual y crear uno nuevo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Ciclo seguro IaC documentado
```

> **Trampa común:** Subir el archivo binario `tfplan` a Git: puede contener valores sensibles en texto claro (añádelo a `.gitignore`).

**Si algo falla:**
- **Error `Provider not installed`:** Ejecuta `terraform init` tras añadir cualquier proveedor o módulo nuevo.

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

**Problema real:** Subir `terraform.tfstate` a Git expone contraseñas de bases de datos en texto plano y crea conflictos corruptos de estado.

#### Cómo funciona

```mermaid
flowchart LR
  Git["A Git: *.tf + .terraform.lock.hcl"] --- Ign["Ignorar: .terraform/ + *.tfstate + tfplan"]
```

1. **Crear `.gitignore` específico para IaC desde el Módulo 0:** Cero fugas accidentales.
2. **Versionar `.terraform.lock.hcl`:** Asegura que todo el equipo y CI usen exactamente los mismos hashes de providers.
3. **Nunca guardar contraseñas en `variables.tf` ni `terraform.tfvars` subidos a Git:** Usa variables de entorno `TF_VAR_*` o gestores de secretos.

#### Conceptos clave
- **`.terraform.lock.hcl`:** Archivo de bloqueo de versiones y checksums de providers (sí se versiona en Git).
- **`terraform.tfstate`:** Archivo de estado real que mapea tu HCL con los IDs en la nube (nunca va en Git).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
.gitignore IaC listo
```

**Trampa común:** Ignorar `.terraform.lock.hcl` en `.gitignore`: pierdes la verificación criptográfica de los providers.

**Si algo falla:**
- **Si usas Linux en CI y macOS en portátil:** Registra ambos hashes en el lockfile con `terraform providers lock -platform=linux_amd64 -platform=darwin_arm64`.

#### Ejercicio verificable 3
¿Por qué `terraform.tfstate` nunca debe subirse a un repositorio Git?

**Respuesta esperada:** Porque puede contener secretos en texto claro y genera conflictos o corrupción cuando varias personas aplican cambios en equipo

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Por qué dejar de crear infraestructura con clics (ClickOps vs IaC)**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Qué es Infraestructura como Código (IaC) y tu primer recurso desde cero** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Se crean servidores manualmente en la consola web después de aplicar Terraform, generando *configuration drift* que se sobrescribe en el siguiente `apply`.

#### Procedimiento recomendado antes de programar (Qué es Infraestructura como Código (IaC) y tu primer recurso desde cero)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Qué es Infraestructura como Código (IaC) y tu primer recurso desde cero** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Qué es Infraestructura como Código (IaC) y tu primer recurso desde cero** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La Infraestructura como Código (IaC) mantiene un archivo de estado (`state`) para calcular el *diff* declarativo (`plan` → `apply`), garantizando idempotencia: ejecutar el mismo código múltiples veces converge al mismo estado sin duplicar recursos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta `terraform plan` tras aplicar y confirma `No changes. Infrastructure is up-to-date`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Qué es Infraestructura como Código (IaC) y tu primer recurso desde cero** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Qué es Infraestructura como Código (IaC) y tu primer recurso desde cero** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La Infraestructura como Código (IaC) mantiene un archivo de estado (`state`) para calcular el *diff* declarativo (`plan` → `apply`), garantizando idempotencia: ejecutar el mismo código múltiples veces converge al mismo estado sin duplicar recursos.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta `terraform plan` tras aplicar y confirma `No changes. Infrastructure is up-to-date`.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Qué es Infraestructura como Código (IaC) y tu primer recurso desde cero** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Qué es Infraestructura como Código (IaC) y tu primer recurso desde cero** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La Infraestructura como Código (IaC) mantiene un archivo de estado (`state`) para calcular el *diff* declarativo (`plan` → `apply`), garantizando idempotencia: ejecutar el mismo código múltiples veces converge al mismo estado sin duplicar recursos.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta `terraform plan` tras aplicar y confirma `No changes. Infrastructure is up-to-date`.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa el Tema 1 de este módulo para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 1](/curso/iac/1).
