# Módulo 2: Módulos reutilizables, variables validadas y `for_each`

> Evita copiar y pegar bloques HCL entre entornos: construye módulos con contratos de entrada validados, iteración estable mediante `for_each` y salidas limpias.

## Aprende construyendo

### Tema 1: Por qué `for_each` supera a `count` al gestionar colecciones · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- diferenciar índices posicionales (`count`) de claves nominales (`for_each`);
- explicar por qué borrar el primer elemento de una lista con `count` destruye y recrea recursos sanos;
- usar `toset()` y mapas estructurados con `for_each`.

> **Problema real:** definiste tres colas SQS con `count = length(var.colas)` para `["alta", "media", "baja"]`. Quitas `"alta"` de la lista; `"media"` pasa al índice `0` y `"baja"` al `1`, así que Terraform destruye o renombra colas en producción sin necesidad.

> **Modelo mental:** `count` identifica tus recursos por asiento numerado (`[0]`, `[1]`, `[2]`): si se va la persona del asiento `0`, todas las demás se corren una silla. `for_each` identifica cada recurso por su nombre propio (`["media"]`, `["baja"]`), de modo que quitar `"alta"` solo retira a `"alta"`.

#### Cómo funciona

```mermaid
flowchart LR
  Count["count sobre ['alta','media','baja'] -> quitas 'alta'"] --> Shift["media cambia de [1] a [0] -> DESTRUYE/RECREA"]
  ForEach["for_each = toset(['alta','media','baja']) -> quitas 'alta'"] --> Safe["'media' y 'baja' conservan clave -> 0 cambios en ellas"]
```

Usar `count` sobre `["alta", "media", "baja"]` vincula cada recurso a una posición numérica (`[0]`, `[1]`, `[2]`). Si quitas `"alta"`, `"media"` pasa de `[1]` a `[0]` y `"baja"` de `[2]` a `[1]`, obligando a Terraform a destruir o recrear colas activas intactas. Al cambiar a `for_each = toset(...)` o a un mapa, cada instancia conserva su clave nominal (`each.key`) y eliminar `"alta"` planifica exactamente `0 to change, 1 to destroy` sin tocar las demás.

#### Glosario del tema
- **`for_each`:** meta-argumento de Terraform que instancia recursos indexados por clave de mapa o elemento único de conjunto (`toset`), preservando identidades al añadir o eliminar elementos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Compara en local la estabilidad de claves con `for_each` sobre un `local_file`:

```hcl
variable "servicios" {
  type    = map(object({ puerto = number }))
  default = {
    pedidos  = { puerto = 8081 }
    pagos    = { puerto = 8082 }
    envios   = { puerto = 8083 }
  }
}

resource "local_file" "servicio_cfg" {
  for_each = var.servicios
  filename = "${path.module}/out/${each.key}.conf"
  content  = "puerto=${each.value.puerto}\n"
}
```

Si quitas `pedidos` de `var.servicios` y corres `terraform plan`, verás exactamente `0 to change, 1 to destroy` sin tocar `pagos` ni `envios`.

> **Trampa común:** pasar una expresión cuyo resultado solo se conoce después de `apply` (por ejemplo, el ARN de un recurso recién creado en la misma ejecución) como clave del `for_each`. Las **claves** del mapa deben conocerse en tiempo de `plan`.

#### Ejercicio verificable 1
¿Qué meta-argumento indexa cada instancia del recurso por su clave nominal en lugar de su posición numérica en una lista?

**Respuesta esperada:** for_each
</details>

### Tema 2: Contratos estrictos con `validation`, `precondition` y módulos · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- rechazar configuraciones peligrosas antes de hablar con la API mediante bloques `validation {}` en variables;
- comprobar supuestos de entorno usando `lifecycle { precondition {} }`;
- empaquetar submódulos locales o versionados con `outputs` explícitos.

> **Problema real:** un desarrollador pasa `"prod-backup-2"` en lugar de `"prod"` o elige retención `0` días para producción; el error solo explota veinte minutos después a mitad de `apply`.

> **Modelo mental:** un módulo Terraform es una función tipada: `variable` con `validation` son los parámetros con aserciones de entrada; `resource` es el efecto controlado; `output` es el valor de retorno documentado.

#### Cómo funciona

```mermaid
flowchart LR
  Var["variable { validation {} }"] -->|"Falla en segundos durante plan"| Stop["Error claro al autor"]
  Var -->|"Válido"| Mod["Submódulo ./modules/cola"]
  Mod --> Out["output arn / url"]
```

Definir bloques `validation { condition = ... }` dentro de `variables.tf` evalúa los parámetros durante `terraform validate` y `terraform plan` antes de llamar a ninguna API. Si alguien pasa `entorno = "invalido"` o una retención fuera de rango, el flujo se detiene en segundos devolviendo `error_message`. Solo con entradas válidas y `precondition` cumplidas se instancia el submódulo `./modules/cola` y se exportan sus `output` (`arn` o `url`), evitando fallos tardíos a mitad de un `apply`.

#### Glosario del tema
- **Bloque `validation`:** regla declarativa dentro de `variable` evaluada durante `terraform validate` y `plan` para impedir valores inválidos antes de provisionar nada.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Agrega validaciones de contrato dentro de `variables.tf`:

```hcl
variable "entorno" {
  type        = string
  description = "Entorno de despliegue permitido"
  validation {
    condition     = contains(["dev", "staging", "prod"], var.entorno)
    error_message = "El entorno debe ser dev, staging o prod."
  }
}

variable "retencion_dias" {
  type    = number
  default = 14
  validation {
    condition     = var.retencion_dias >= 7 && var.retencion_dias <= 365
    error_message = "La retención debe estar entre 7 y 365 días."
  }
}
```

```bash
terraform validate
terraform plan -var="entorno=invalido" || echo "Rechazado por validation"
```

> **Trampa común:** dejar módulos internos apuntando a ramas móviles (`?ref=main`) en producción: cualquier commit en la rama rompe entornos anteriores al re-ejecutar `init -upgrade`. Fija siempre tags semánticos (`?ref=v1.4.0`).

#### Ejercicio verificable 2
¿Qué bloque dentro de la definición de una `variable` permite validar su valor con una expresión booleana `condition` y mensaje personalizado?

**Respuesta esperada:** validation
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Extrae la generación de configuraciones de `for_each` a un submódulo `./modules/config-servicio`, añade una regla `validation` sobre los puertos (`1024..65535`) y comprueba que `terraform validate` y `terraform plan` rechazan puertos privilegiados.
