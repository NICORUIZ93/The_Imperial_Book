# Módulo 3: Bucles declarativos: for_each vs count, expresiones for y bloques dynamic

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Bucles declarativos: for_each vs count, expresiones for y bloques dynamic**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Por qué for_each supera a count al gestionar listas de recursos**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Bucles declarativos: for_each vs count, expresiones for y bloques dynamic**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La Infraestructura como Código (IaC) sustituye clics manuales irreproducibles por definiciones versionables, revisables e **idempotentes** respaldadas por un archivo de estado (`state`). El ciclo `plan → review → apply` permite predecir exactamente qué recursos se crearán, modificarán o destruirán antes de tocar producción. En este módulo aplicas exactamente ese principio al trabajar con **Bucles declarativos: for_each vs count, expresiones for y bloques dynamic**.

**Ficha conceptual (las 5 preguntas clave para Bucles declarativos: for_each vs count, expresiones for y bloques dynamic):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Bucles declarativos: for_each vs count, expresiones for y bloques dynamic** dentro de `iac`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Bucles declarativos: for_each vs count, expresiones for y bloques dynamic** en proyectos de iac. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `iac`. |
| **Por qué se aplica aquí** | Porque dominar **Bucles declarativos: for_each vs count, expresiones for y bloques dynamic** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Bucles declarativos: for_each vs count, expresiones for y bloques dynamic**. |


### Tema 1: Por qué for_each supera a count al gestionar listas de recursos · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar `count = var.habilitar ? 1 : 0` únicamente para recursos condicionales (encendido/apagado): Ese sí es el uso perfecto de `count`
- usar `for_each` (sobre `map` o `toset(...)`) para cualquier colección de 2+ recursos: Direcciones estables en el estado
- crear `servicios.tf` declarando los 3 servicios de tienda aurora con `for_each`: Sin duplicar bloques

**Problema real:** Eliminar el primer elemento de una lista con `count` provoca la recreación destructiva de todos los elementos siguientes.

**Modelo mental:** `count` identifica recursos por posición numérica (`[0]`, `[1]`); **`for_each`** los identifica por clave estable (`["catalogo"]`, `["pedidos"]`), de modo que borrar `"catalogo"` deja intactos a los demás.

#### Cómo funciona

```mermaid
flowchart LR
  FE["for_each = toset(servicios)"] --> S1["catalogo"]
  FE --> S2["pedidos (intacto si borras catalogo)"]
```

1. **Usar `count = var.habilitar ? 1 : 0` únicamente para recursos condicionales (encendido/apagado):** Ese sí es el uso perfecto de `count`.
2. **Usar `for_each` (sobre `map` o `toset(...)`) para cualquier colección de 2+ recursos:** Direcciones estables en el estado.
3. **Crear `servicios.tf` declarando los 3 servicios de Tienda Aurora con `for_each`:** Sin duplicar bloques.

#### Conceptos clave
- **`for_each`:** Meta-argumento que instancia un recurso por cada clave de un mapa o conjunto, con dirección estable `recurso["clave"]`.
- **`count`:** Meta-argumento numérico ideal solo para activar/desactivar (`0` o `1`) un recurso opcional.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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
  content  = "SERVICE=${each.key}\nPORT=${each.value.puerto}
"
}
```

Ejecuta en tu terminal dentro de `~/labs/iac/aurora-infra`:

```bash
test -f servicios.tf && echo "servicios.tf con for_each listo"
```

Si mañana eliminas `catalogo`, `local_file.config_servicio["pedidos"]` y `["pagos"]` no sufren ni un cambio.

**Salida esperada:**
```text
servicios.tf con for_each listo
```

> **Trampa común:** Pasar un valor que no se conoce hasta el `apply` (como un ID recién creado en la nube) como clave de `for_each`: las claves deben conocerse durante `plan`.

**Si algo falla:**
- **Clave estable:** Usa nombres lógicos conocidos en `plan` (ej. `"catalogo"`, `"us-east-1a"`) como claves del mapa de `for_each`.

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

**Problema real:** Escribir 12 bloques `ingress { ... }` casi idénticos a mano dentro de un firewall.

**Modelo mental:** `[for k, v in var.servicios : ... if v.puerto > 8080]` es exactamente el `.filter().map()` de HCL; y `dynamic "ingress"` repite sub-bloques limpios a partir de una lista de puertos.

#### Cómo funciona

```mermaid
flowchart LR
  Map["var.servicios"] -->|"for k, v"| Out["Mapa de URLs calculadas"]
```

1. **Proyectar URLs internas con `{ for k, v in var.servicios : k => "http://${k}:${v.puerto}" }`:** Una sola fuente de verdad.
2. **Usar bloques `dynamic` solo cuando realmente haya reglas variables:** No ofusques un bloque de 3 líneas fijas.
3. **Exponer el mapa resultante como `output`:** Consumible por otros módulos.

#### Conceptos clave
- **Expresión `for`:** Comprensión de lista (`[...]`) o mapa (`{...}`) en HCL con soporte de filtro `if`.
- **Bloque `dynamic`:** Genera múltiples sub-bloques anidados repetitivos (como `ingress` en firewalls) desde una colección.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Expresion for en output lista
```

> **Trampa común:** Anidar 3 bloques `dynamic` uno dentro de otro volviendo el código imposible de auditar en un PR.

**Si algo falla:**
- **Nota:** Usa `terraform console` para probar cualquier expresión `for`, `merge` o `cidrsubnet` interactivamente.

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

**Problema real:** Calcular rangos CIDR a mano y provocar solapamientos de IPs entre subredes.

**Modelo mental:** `cidrsubnet("10.0.0.0/16", 8, 1)` calcula matemáticamente `"10.0.1.0/24"` sin equivocarse jamás; `try(a.b, "defecto")` lee atributos opcionales sin explotar.

#### Cómo funciona

```mermaid
flowchart LR
  VPC["10.0.0.0/16"] -->|"cidrsubnet(..., 8, 1..3)"| Subs["10.0.1.0/24, 10.0.2.0/24, 10.0.3.0/24"]
```

1. **Calcular subredes con `cidrsubnet` en vez de escribir CIDRs a mano:** Cero solapamientos.
2. **Usar `templatefile("${path.module}/tpl/cfg.tftpl", { ... })` para plantillas limpias:** Separa plantillas largas de tu HCL.
3. **Usar `coalesce` y `try` para valores de respaldo seguros:** Código resistente a opcionales.

#### Conceptos clave
- **`cidrsubnet`:** Función HCL que calcula automáticamente rangos de subredes IP válidas dentro de un bloque VPC padre.
- **`templatefile`:** Renderiza un archivo plantilla externo inyectando variables HCL.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Funciones HCL documentadas
```

**Trampa común:** Hardcodear rutas relativas sin `${path.module}/...`: al llamar desde un módulo distinto, la ruta relativa falla.

**Si algo falla:**
- **Regla:** Prefija siempre archivos dentro de tu módulo con `${path.module}/`.

#### Ejercicio verificable 3
¿Por qué debes usar `${path.module}/archivo.tftpl` en vez de `./archivo.tftpl` dentro de un módulo reutilizable de Terraform?

**Respuesta esperada:** Porque path.module apunta siempre a la carpeta real de ese módulo sin importar desde qué directorio raíz se invoque Terraform

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Por qué for_each supera a count al gestionar listas de recursos**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Bucles declarativos: for_each vs count, expresiones for y bloques dynamic** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Se crean servidores manualmente en la consola web después de aplicar Terraform, generando *configuration drift* que se sobrescribe en el siguiente `apply`.

#### Procedimiento recomendado antes de programar (Bucles declarativos: for_each vs count, expresiones for y bloques dynamic)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Bucles declarativos: for_each vs count, expresiones for y bloques dynamic** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Bucles declarativos: for_each vs count, expresiones for y bloques dynamic** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La Infraestructura como Código (IaC) mantiene un archivo de estado (`state`) para calcular el *diff* declarativo (`plan` → `apply`), garantizando idempotencia: ejecutar el mismo código múltiples veces converge al mismo estado sin duplicar recursos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta `terraform plan` tras aplicar y confirma `No changes. Infrastructure is up-to-date`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Bucles declarativos: for_each vs count, expresiones for y bloques dynamic** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Bucles declarativos: for_each vs count, expresiones for y bloques dynamic** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La Infraestructura como Código (IaC) mantiene un archivo de estado (`state`) para calcular el *diff* declarativo (`plan` → `apply`), garantizando idempotencia: ejecutar el mismo código múltiples veces converge al mismo estado sin duplicar recursos.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta `terraform plan` tras aplicar y confirma `No changes. Infrastructure is up-to-date`.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Bucles declarativos: for_each vs count, expresiones for y bloques dynamic** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Bucles declarativos: for_each vs count, expresiones for y bloques dynamic** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La Infraestructura como Código (IaC) mantiene un archivo de estado (`state`) para calcular el *diff* declarativo (`plan` → `apply`), garantizando idempotencia: ejecutar el mismo código múltiples veces converge al mismo estado sin duplicar recursos.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta `terraform plan` tras aplicar y confirma `No changes. Infrastructure is up-to-date`.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 2](/curso/iac/2) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 4](/curso/iac/4).
