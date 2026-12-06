# Módulo 3: Bucles declarativos: for_each vs count, expresiones for y bloques dynamic

> **De dónde venimos:** En el [Módulo 2: Estado y grafo IaC](/curso/iac/2) dejaste listo en `~/labs/iac/aurora-infra`: *Comprensión operativa del estado, dependencias implícitas y data sources en aurora-infra*. Seguimos trabajando dentro de **la misma carpeta `~/labs/iac/aurora-infra`** de **Infraestructura Tienda Aurora (aurora-infra)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Bucles declarativos: for_each vs count, expresiones for y bloques dynamic**.

## Aprende construyendo

### Tema 1: Por qué for_each supera a count al gestionar listas de recursos · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar `count = var.habilitar ? 1 : 0` únicamente para recursos condicionales (encendido/apagado): Ese sí es el uso perfecto de `count`
- usar `for_each` (sobre `map` o `toset(...)`) para cualquier colección de 2+ recursos: Direcciones estables en el estado
- crear `servicios.tf` declarando los 3 servicios de tienda aurora con `for_each`: Sin duplicar bloques

> **Antes de empezar:** Si creas 3 microservicios usando `count = length(var.servicios)` (`[0]="catalogo"`, `[1]="pedidos"`, `[2]="pagos"`) y borras `"catalogo"`, los índices se corren y Terraform **destruye y recrea** `pedidos` y `pagos` innecesariamente.

> **Problema real:** Eliminar el primer elemento de una lista con `count` provoca la recreación destructiva de todos los elementos siguientes.

> **Modelo mental:** `count` identifica recursos por posición numérica (`[0]`, `[1]`); **`for_each`** los identifica por clave estable (`["catalogo"]`, `["pedidos"]`), de modo que borrar `"catalogo"` deja intactos a los demás.

#### Cómo funciona

```mermaid
flowchart LR
  FE["for_each = toset(servicios)"] --> S1["catalogo"]
  FE --> S2["pedidos (intacto si borras catalogo)"]
```

1. **Usar `count = var.habilitar ? 1 : 0` únicamente para recursos condicionales (encendido/apagado):** Ese sí es el uso perfecto de `count`.
2. **Usar `for_each` (sobre `map` o `toset(...)`) para cualquier colección de 2+ recursos:** Direcciones estables en el estado.
3. **Crear `servicios.tf` declarando los 3 servicios de Tienda Aurora con `for_each`:** Sin duplicar bloques.

#### Glosario del tema
- **`for_each`:** Meta-argumento que instancia un recurso por cada clave de un mapa o conjunto, con dirección estable `recurso["clave"]`.
- **`count`:** Meta-argumento numérico ideal solo para activar/desactivar (`0` o `1`) un recurso opcional.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura Tienda Aurora (aurora-infra)** · Carpeta única `~/labs/iac/aurora-infra` · Archivo que creas o editas ahora: `servicios.tf` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/iac/aurora-infra`: `locals.tf` · Comando para probarlo: `test -f servicios.tf && echo "servicios.tf con for_each listo"`.

Asegúrate de estar dentro de `~/labs/iac/aurora-infra` y crea o actualiza `servicios.tf`:

```hcl
variable "servicios" {
  type = map(object({
    puerto = number
  }))
  default = {
    catalogo = { puerto = 8081 }
    pedidos  = { puerto = 8082 }
    pagos    = { puerto = 8083 }
  }
}

resource "local_file" "config_servicio" {
  for_each = var.servicios
  filename = "${path.module}/salida/${local.prefijo}-${each.key}.env"
  content  = "SERVICE=${each.key}\nPORT=${each.value.puerto}\n"
}
```

Ejecuta en tu terminal dentro de `~/labs/iac/aurora-infra`:

```bash
test -f servicios.tf && echo "servicios.tf con for_each listo"
```

Si mañana eliminas `catalogo`, `local_file.config_servicio["pedidos"]` y `["pagos"]` no sufren ni un cambio.

> **Salida esperada:**
> ```text
> servicios.tf con for_each listo
> ```

> **Trampa común:** Pasar un valor que no se conoce hasta el `apply` (como un ID recién creado en la nube) como clave de `for_each`: las claves deben conocerse durante `plan`.

> **Si algo falla:**
> - **Clave estable:** Usa nombres lógicos conocidos en `plan` (ej. `"catalogo"`, `"us-east-1a"`) como claves del mapa de `for_each`.

> **Dudas frecuentes:**
> - *¿Cómo transformo una lista en mapa para `for_each`?* Con `{ for s in var.lista : s.nombre => s }`.

#### Ejercicio verificable 1
¿Qué ocurre si eliminas el primer elemento de una lista cuando los recursos fueron creados con `count` en lugar de `for_each`?

**Respuesta esperada:** Todos los elementos posteriores cambian de índice numérico provocando destrucciones y recreaciones innecesarias

</details>

### Tema 2: Expresiones for, filtros condicionales y bloques dynamic · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- proyectar urls internas con `{ for k, v in var.servicios : k => "http://${k}:${v.puerto}" }`: Una sola fuente de verdad
- usar bloques `dynamic` solo cuando realmente haya reglas variables: No ofusques un bloque de 3 líneas fijas
- exponer el mapa resultante como `output`: Consumible por otros módulos

> **Antes de empezar:** Las expresiones `for` en HCL transforman listas y mapas limpiamente, y los bloques `dynamic` generan reglas repetidas (como puertos de un Security Group) desde una variable.

> **Problema real:** Escribir 12 bloques `ingress { ... }` casi idénticos a mano dentro de un firewall.

> **Modelo mental:** `[for k, v in var.servicios : ... if v.puerto > 8080]` es exactamente el `.filter().map()` de HCL; y `dynamic "ingress"` repite sub-bloques limpios a partir de una lista de puertos.

#### Cómo funciona

```mermaid
flowchart LR
  Map["var.servicios"] -->|"for k, v"| Out["Mapa de URLs calculadas"]
```

1. **Proyectar URLs internas con `{ for k, v in var.servicios : k => "http://${k}:${v.puerto}" }`:** Una sola fuente de verdad.
2. **Usar bloques `dynamic` solo cuando realmente haya reglas variables:** No ofusques un bloque de 3 líneas fijas.
3. **Exponer el mapa resultante como `output`:** Consumible por otros módulos.

#### Glosario del tema
- **Expresión `for`:** Comprensión de lista (`[...]`) o mapa (`{...}`) en HCL con soporte de filtro `if`.
- **Bloque `dynamic`:** Genera múltiples sub-bloques anidados repetitivos (como `ingress` en firewalls) desde una colección.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura Tienda Aurora (aurora-infra)** · Carpeta única `~/labs/iac/aurora-infra` · Archivo que creas o editas ahora: `outputs_servicios.tf` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/iac/aurora-infra`: `servicios.tf` · Comando para probarlo: `test -f outputs_servicios.tf && echo "Expresion for en output lista"`.

Asegúrate de estar dentro de `~/labs/iac/aurora-infra` y crea o actualiza `outputs_servicios.tf`:

```hcl
output "urls_internas" {
  description = "Mapa de URLs internas generadas con expresion for"
  value = {
    for nombre, cfg in var.servicios :
    nombre => "http://${nombre}:${cfg.puerto}"
  }
}
```

Ejecuta en tu terminal dentro de `~/labs/iac/aurora-infra`:

```bash
test -f outputs_servicios.tf && echo "Expresion for en output lista"
```

Si añades un cuarto servicio en `var.servicios`, automáticamente aparece su archivo `.env` y su URL en `urls_internas`.

> **Salida esperada:**
> ```text
> Expresion for en output lista
> ```

> **Trampa común:** Anidar 3 bloques `dynamic` uno dentro de otro volviendo el código imposible de auditar en un PR.

> **Si algo falla:**
> - **Nota:** Usa `terraform console` para probar cualquier expresión `for`, `merge` o `cidrsubnet` interactivamente.

> **Dudas frecuentes:**
> - *¿Cómo uno dos listas o mapas en HCL?* `concat(a, b)` para listas y `merge(a, b)` para mapas.

#### Ejercicio verificable 2
¿Qué comando interactivo de Terraform/OpenTofu te permite probar expresiones `for`, `merge` o `cidrsubnet` al instante sin correr `apply`?

**Respuesta esperada:** terraform console

</details>

### Tema 3: Funciones útiles integradas: cidrsubnet, templatefile y try · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- calcular subredes con `cidrsubnet` en vez de escribir cidrs a mano: Cero solapamientos
- usar `templatefile("${path.module}/tpl/cfg.tftpl", { ... })` para plantillas limpias: Separa plantillas largas de tu HCL
- usar `coalesce` y `try` para valores de respaldo seguros: Código resistente a opcionales

> **Antes de empezar:** HCL incluye funciones integradas muy prácticas para calcular subredes IP sin errores humanos (`cidrsubnet`) y renderizar plantillas externas (`templatefile`).

> **Problema real:** Calcular rangos CIDR a mano y provocar solapamientos de IPs entre subredes.

> **Modelo mental:** `cidrsubnet("10.0.0.0/16", 8, 1)` calcula matemáticamente `"10.0.1.0/24"` sin equivocarse jamás; `try(a.b, "defecto")` lee atributos opcionales sin explotar.

#### Cómo funciona

```mermaid
flowchart LR
  VPC["10.0.0.0/16"] -->|"cidrsubnet(..., 8, 1..3)"| Subs["10.0.1.0/24, 10.0.2.0/24, 10.0.3.0/24"]
```

1. **Calcular subredes con `cidrsubnet` en vez de escribir CIDRs a mano:** Cero solapamientos.
2. **Usar `templatefile("${path.module}/tpl/cfg.tftpl", { ... })` para plantillas limpias:** Separa plantillas largas de tu HCL.
3. **Usar `coalesce` y `try` para valores de respaldo seguros:** Código resistente a opcionales.

#### Glosario del tema
- **`cidrsubnet`:** Función HCL que calcula automáticamente rangos de subredes IP válidas dentro de un bloque VPC padre.
- **`templatefile`:** Renderiza un archivo plantilla externo inyectando variables HCL.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura Tienda Aurora (aurora-infra)** · Carpeta única `~/labs/iac/aurora-infra` · Archivo que creas o editas ahora: `docs/funciones-hcl.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/iac/aurora-infra`: `outputs_servicios.tf` · Comando para probarlo: `test -f docs/funciones-hcl.md && echo "Funciones HCL documentadas"`.

Asegúrate de estar dentro de `~/labs/iac/aurora-infra` y crea o actualiza `docs/funciones-hcl.md`:

```markdown
# Funciones HCL más útiles en producción
- Subredes exactas: `cidrsubnet("10.0.0.0/16", 8, 1)` -> `10.0.1.0/24`
- Valor seguro: `try(var.cfg.timeout, 30)`
- Plantillas externas: `templatefile("${path.module}/init.tftpl", { env = var.entorno })`
```

Ejecuta en tu terminal dentro de `~/labs/iac/aurora-infra`:

```bash
test -f docs/funciones-hcl.md && echo "Funciones HCL documentadas"
```

Estas 3 funciones cubren la mayoría de transformaciones que necesitarás en redes y despliegues reales.

> **Salida esperada:**
> ```text
> Funciones HCL documentadas
> ```

> **Trampa común:** Hardcodear rutas relativas sin `${path.module}/...`: al llamar desde un módulo distinto, la ruta relativa falla.

> **Si algo falla:**
> - **Regla:** Prefija siempre archivos dentro de tu módulo con `${path.module}/`.

> **Dudas frecuentes:**
> - *¿Existen funciones JSON/YAML en HCL?* Sí: `jsonencode(...)`, `jsondecode(...)`, `yamlencode(...)` y `yamldecode(...)`.

#### Ejercicio verificable 3
¿Por qué debes usar `${path.module}/archivo.tftpl` en vez de `./archivo.tftpl` dentro de un módulo reutilizable de Terraform?

**Respuesta esperada:** Porque path.module apunta siempre a la carpeta real de ese módulo sin importar desde qué directorio raíz se invoque Terraform

</details>

> **Hacia dónde vamos:** Ya tienes listo *Generación declarativa de configuraciones para los 3 servicios de Tienda Aurora con for_each* dentro de `~/labs/iac/aurora-infra`. En el [Módulo 4: Módulos IaC](/curso/iac/4) continuaremos sobre estos mismos archivos para avanzar a **Módulos reutilizables y diseño limpio de componentes IaC**.
