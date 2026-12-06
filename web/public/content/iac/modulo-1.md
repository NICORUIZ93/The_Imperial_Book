# Módulo 1: Variables, locals, outputs y validación estricta de entradas

> **De dónde venimos:** En el [Módulo 0: Primeros pasos IaC](/curso/iac/0) dejaste listo en `~/labs/iac/aurora-infra`: *Carpeta viva ~/labs/iac/aurora-infra con tu primer recurso IaC aplicado localmente*. Seguimos trabajando dentro de **la misma carpeta `~/labs/iac/aurora-infra`** de **Infraestructura Tienda Aurora (aurora-infra)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Variables, locals, outputs y validación estricta de entradas**.

## Aprende construyendo

### Tema 1: Declarar variables tipadas con bloques validation {} · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- tipar cada variable (`string`, `number`, `map(string)`, `object({...})`): Evita `any` innecesario
- añadir `description` y `validation` en variables clave: Documentación viva y fail-fast
- marcar contraseñas o tokens con `sensitive = true`: Evita imprimirlos en logs de terminal y CI

> **Antes de empezar:** Para reutilizar el mismo código en `dev`, `staging` y `prod`, nunca escribas nombres fijos dentro de `main.tf`: usa `variables.tf`.

> **Problema real:** Alguien pasa `entorno = "produccion_final"` con una errata y crea recursos con nombres inconsistentes.

> **En palabras sencillas:** Un bloque `validation { condition = contains(["dev","staging","prod"], var.entorno) }` rechaza valores inválidos en 1 segundo durante `plan` antes de llamar a la nube.

#### Cómo funciona

```mermaid
flowchart LR
  In["var.entorno"] --> Val{"validation { contains(...) }"}
  Val -->|"OK"| Plan["Plan continúa"]
  Val -->|"Error"| Stop["Fallo claro inmediato"]
```

1. **Tipar cada variable (`string`, `number`, `map(string)`, `object({...})`):** Evita `any` innecesario.
2. **Añadir `description` y `validation` en variables clave:** Documentación viva y fail-fast.
3. **Marcar contraseñas o tokens con `sensitive = true`:** Evita imprimirlos en logs de terminal y CI.

#### Glosario del tema
- **`validation {}`:** Bloque dentro de `variable` que impone reglas de negocio antes de ejecutar el `plan`.
- **`sensitive = true`:** Oculta el valor de la variable u output en la salida de consola (aunque sigue existiendo en el estado).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura Tienda Aurora (aurora-infra)** · Carpeta única `~/labs/iac/aurora-infra` · Archivo que creas o editas ahora: `variables.tf` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/iac/aurora-infra`: `main.tf` · Comando para probarlo: `test -f variables.tf && echo "variables.tf con validacion listo"`.

Asegúrate de estar dentro de `~/labs/iac/aurora-infra` y crea o actualiza `variables.tf`:

```hcl
variable "entorno" {
  type        = string
  description = "Entorno de despliegue (dev, staging o prod)"
  default     = "dev"
  validation {
    condition     = contains(["dev", "staging", "prod"], var.entorno)
    error_message = "entorno debe ser dev, staging o prod."
  }
}

variable "proyecto" {
  type    = string
  default = "aurora"
}
```

Ejecuta en tu terminal dentro de `~/labs/iac/aurora-infra`:

```bash
test -f variables.tf && echo "variables.tf con validacion listo"
```

Cualquier valor fuera de `dev`, `staging` o `prod` fallará inmediatamente con un mensaje claro en español.

> **Salida esperada:**
> ```text
> variables.tf con validacion listo
> ```

> **Trampa común:** Pensar que `sensitive = true` cifra el secreto dentro de `terraform.tfstate`: solo lo oculta en pantalla.

> **Si algo falla:**
> - **Pasar variables sin editar archivos:** Usa `TF_VAR_entorno=prod terraform plan` o `-var-file=env/prod.tfvars`.

> **Dudas frecuentes:**
> - *¿Cuál es el orden de precedencia de variables?* `-var` / `-var-file` en CLI gana sobre `*.auto.tfvars`, que gana sobre `TF_VAR_*`, que gana sobre `default`.

#### Ejercicio verificable 1
¿Qué ventaja ofrece agregar un bloque `validation { ... }` dentro de una `variable` en Terraform/OpenTofu?

**Respuesta esperada:** Valida las entradas al inicio del plan y rechaza valores inválidos con un mensaje claro antes de crear recursos en la nube

</details>

### Tema 2: Valores calculados en locals y etiquetas (tags) estándar · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- definir `prefijo = "${var.proyecto}-${var.entorno}"`: Nomenclatura limpia y sin colisiones entre entornos
- definir `tags_comunes` con `managedby = "iac"`, `project`, `env`: Crucial para FinOps y auditoría
- aprovechar `default_tags` en el provider aws cuando trabajes en aws: Etiqueta automáticamente cada recurso

> **Antes de empezar:** Repetir `"${var.proyecto}-${var.entorno}-api"` en 20 recursos distintos es propenso a erratas. Con `locals` defines esa convención una sola vez.

> **Problema real:** A mitad de mes nadie sabe qué equipo o proyecto generó un gasto de $800 en la factura cloud porque faltaban etiquetas (`tags`).

> **En palabras sencillas:** `locals` son constantes internas calculadas (`prefijo`, `etiquetas_comunes`) que garantizan nombres uniformes y etiquetado FinOps en el 100 % de tus recursos.

#### Cómo funciona

```mermaid
flowchart LR
  Vars["var.proyecto + var.entorno"] --> Loc["locals { prefijo, tags_comunes }"] --> Res["Todos los recursos etiquetados"]
```

1. **Definir `prefijo = "${var.proyecto}-${var.entorno}"`:** Nomenclatura limpia y sin colisiones entre entornos.
2. **Definir `tags_comunes` con `ManagedBy = "iac"`, `Project`, `Env`:** Crucial para FinOps y auditoría.
3. **Aprovechar `default_tags` en el provider AWS cuando trabajes en AWS:** Etiqueta automáticamente cada recurso.

#### Glosario del tema
- **`locals`:** Bloque para declarar expresiones intermedias con nombre que evitan duplicar fórmulas en tu HCL.
- **Tags FinOps:** Etiquetas obligatorias de proyecto, entorno y propietario para asignar costes cloud.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura Tienda Aurora (aurora-infra)** · Carpeta única `~/labs/iac/aurora-infra` · Archivo que creas o editas ahora: `locals.tf` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/iac/aurora-infra`: `variables.tf` · Comando para probarlo: `test -f locals.tf && echo "locals.tf listo"`.

Asegúrate de estar dentro de `~/labs/iac/aurora-infra` y crea o actualiza `locals.tf`:

```hcl
locals {
  prefijo = "${var.proyecto}-${var.entorno}"
  tags_comunes = {
    Proyecto  = var.proyecto
    Entorno   = var.entorno
    ManagedBy = "iac"
  }
}
```

Ejecuta en tu terminal dentro de `~/labs/iac/aurora-infra`:

```bash
test -f locals.tf && echo "locals.tf listo"
```

Ahora cualquier recurso o módulo usa `local.prefijo` y `local.tags_comunes` de forma consistente.

> **Salida esperada:**
> ```text
> locals.tf listo
> ```

> **Trampa común:** Confundir `var.prefijo` con `local.prefijo`: las variables externas se leen con `var.`, las locales con `local.`.

> **Si algo falla:**
> - **Nota:** Puedes combinar `merge(local.tags_comunes, { Servicio = "api" })` para añadir etiquetas específicas.

> **Dudas frecuentes:**
> - *¿Se pueden sobreescribir `locals` desde CLI?* No: para valores externos usa `variable`; para cálculos internos usa `locals`.

#### Ejercicio verificable 2
¿Qué diferencia existe entre `variable` y `locals` en HCL?

**Respuesta esperada:** variable recibe parámetros configurables desde fuera, mientras locals define expresiones calculadas internas no sobrescribibles desde CLI

</details>

### Tema 3: Outputs: exponer URLs, IPs y contratos entre capas · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- declarar `outputs.tf` con `description` clara: Facilita integración con pipelines y otros módulos
- marcar outputs confidenciales con `sensitive = true`: Impide imprimir secretos en logs de CI
- leer valores desde scripts con `terraform output -raw <nombre>`: Automatización limpia

> **Antes de empezar:** Al terminar `apply`, quieres ver al instante la URL del balanceador, el endpoint de la base de datos o pasar un ID hacia otro módulo o script CI.

> **Problema real:** Abrir la consola web de la nube después de `apply` para copiar a mano la dirección IP creada.

> **En palabras sencillas:** Los `output` son el valor de retorno de tu configuración o módulo, consultables incluso en JSON con `terraform output -json` desde CI.

#### Cómo funciona

```mermaid
flowchart LR
  Res["Recursos creados"] --> Out["outputs.tf"] --> CI["terraform output -raw prefijo_activo"]
```

1. **Declarar `outputs.tf` con `description` clara:** Facilita integración con pipelines y otros módulos.
2. **Marcar outputs confidenciales con `sensitive = true`:** Impide imprimir secretos en logs de CI.
3. **Leer valores desde scripts con `terraform output -raw <nombre>`:** Automatización limpia.

#### Glosario del tema
- **`output`:** Declaración que exporta atributos calculados de recursos hacia la terminal, CI o módulos padres.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura Tienda Aurora (aurora-infra)** · Carpeta única `~/labs/iac/aurora-infra` · Archivo que creas o editas ahora: `outputs.tf` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/iac/aurora-infra`: `locals.tf`, `main.tf` · Comando para probarlo: `test -f outputs.tf && echo "outputs.tf listo"`.

Asegúrate de estar dentro de `~/labs/iac/aurora-infra` y crea o actualiza `outputs.tf`:

```hcl
output "prefijo_activo" {
  description = "Prefijo estandar generado para todos los recursos"
  value       = local.prefijo
}

output "archivo_bienvenida" {
  description = "Ruta del archivo generado por IaC"
  value       = local_file.bienvenida.filename
}
```

Ejecuta en tu terminal dentro de `~/labs/iac/aurora-infra`:

```bash
test -f outputs.tf && echo "outputs.tf listo"
```

Referenciar `local_file.bienvenida.filename` crea además una dependencia implícita limpia.

> **Salida esperada:**
> ```text
> outputs.tf listo
> ```

> **Trampa común:** Crear `output` con contraseñas sin `sensitive = true`: quedan impresas en los logs públicos del runner CI.

> **Si algo falla:**
> - **Nota:** Los `outputs` de un módulo hijo son la única forma de que el módulo padre lea sus atributos internos.

> **Dudas frecuentes:**
> - *¿Puedo leer outputs de otro stack IaC?* Sí, usando el `data "terraform_remote_state"` (con cuidado de no acoplar demasiado) o leyendo parámetros desde SSM Parameter Store.

#### Ejercicio verificable 3
¿Qué comando extrae un valor individual de `outputs.tf` sin comillas para usarlo dentro de un script Bash o pipeline CI?

**Respuesta esperada:** terraform output -raw <nombre_output>

</details>

> **Hacia dónde vamos:** Ya tienes listo *variables.tf con reglas de validación, locals y outputs.tf en aurora-infra* dentro de `~/labs/iac/aurora-infra`. En el [Módulo 2: Estado y grafo IaC](/curso/iac/2) continuaremos sobre estos mismos archivos para avanzar a **El estado (state) por dentro, grafo de dependencias y data sources**.
