# Módulo 1: Variables, locals, outputs y validación estricta de entradas

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Variables, locals, outputs y validación estricta de entradas**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Declarar variables tipadas con bloques validation {}**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Variables, locals, outputs y validación estricta de entradas**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La Infraestructura como Código (IaC) sustituye clics manuales irreproducibles por definiciones versionables, revisables e **idempotentes** respaldadas por un archivo de estado (`state`). El ciclo `plan → review → apply` permite predecir exactamente qué recursos se crearán, modificarán o destruirán antes de tocar producción. En este módulo aplicas exactamente ese principio al trabajar con **Variables, locals, outputs y validación estricta de entradas**.

**Ficha conceptual (las 5 preguntas clave para Variables, locals, outputs y validación estricta de entradas):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Variables, locals, outputs y validación estricta de entradas** dentro de `iac`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Variables, locals, outputs y validación estricta de entradas** en proyectos de iac. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `iac`. |
| **Por qué se aplica aquí** | Porque dominar **Variables, locals, outputs y validación estricta de entradas** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Variables, locals, outputs y validación estricta de entradas**. |


### Tema 1: Declarar variables tipadas con bloques validation {} · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- tipar cada variable (`string`, `number`, `map(string)`, `object({...})`): Evita `any` innecesario
- añadir `description` y `validation` en variables clave: Documentación viva y fail-fast
- marcar contraseñas o tokens con `sensitive = true`: Evita imprimirlos en logs de terminal y CI

**Problema real:** Alguien pasa `entorno = "produccion_final"` con una errata y crea recursos con nombres inconsistentes.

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

#### Conceptos clave
- **`validation {}`:** Bloque dentro de `variable` que impone reglas de negocio antes de ejecutar el `plan`.
- **`sensitive = true`:** Oculta el valor de la variable u output en la salida de consola (aunque sigue existiendo en el estado).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
variables.tf con validacion listo
```

> **Trampa común:** Pensar que `sensitive = true` cifra el secreto dentro de `terraform.tfstate`: solo lo oculta en pantalla.

**Si algo falla:**
- **Pasar variables sin editar archivos:** Usa `TF_VAR_entorno=prod terraform plan` o `-var-file=env/prod.tfvars`.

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

**Problema real:** A mitad de mes nadie sabe qué equipo o proyecto generó un gasto de $800 en la factura cloud porque faltaban etiquetas (`tags`).

#### Cómo funciona

```mermaid
flowchart LR
  Vars["var.proyecto + var.entorno"] --> Loc["locals { prefijo, tags_comunes }"] --> Res["Todos los recursos etiquetados"]
```

1. **Definir `prefijo = "${var.proyecto}-${var.entorno}"`:** Nomenclatura limpia y sin colisiones entre entornos.
2. **Definir `tags_comunes` con `ManagedBy = "iac"`, `Project`, `Env`:** Crucial para FinOps y auditoría.
3. **Aprovechar `default_tags` en el provider AWS cuando trabajes en AWS:** Etiqueta automáticamente cada recurso.

#### Conceptos clave
- **`locals`:** Bloque para declarar expresiones intermedias con nombre que evitan duplicar fórmulas en tu HCL.
- **Tags FinOps:** Etiquetas obligatorias de proyecto, entorno y propietario para asignar costes cloud.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
locals.tf listo
```

> **Trampa común:** Confundir `var.prefijo` con `local.prefijo`: las variables externas se leen con `var.`, las locales con `local.`.

**Si algo falla:**
- **Nota:** Puedes combinar `merge(local.tags_comunes, { Servicio = "api" })` para añadir etiquetas específicas.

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

**Problema real:** Abrir la consola web de la nube después de `apply` para copiar a mano la dirección IP creada.

#### Cómo funciona

```mermaid
flowchart LR
  Res["Recursos creados"] --> Out["outputs.tf"] --> CI["terraform output -raw prefijo_activo"]
```

1. **Declarar `outputs.tf` con `description` clara:** Facilita integración con pipelines y otros módulos.
2. **Marcar outputs confidenciales con `sensitive = true`:** Impide imprimir secretos en logs de CI.
3. **Leer valores desde scripts con `terraform output -raw <nombre>`:** Automatización limpia.

#### Conceptos clave
- **`output`:** Declaración que exporta atributos calculados de recursos hacia la terminal, CI o módulos padres.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
outputs.tf listo
```

**Trampa común:** Crear `output` con contraseñas sin `sensitive = true`: quedan impresas en los logs públicos del runner CI.

**Si algo falla:**
- **Nota:** Los `outputs` de un módulo hijo son la única forma de que el módulo padre lea sus atributos internos.

#### Ejercicio verificable 3
¿Qué comando extrae un valor individual de `outputs.tf` sin comillas para usarlo dentro de un script Bash o pipeline CI?

**Respuesta esperada:** terraform output -raw <nombre_output>

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Declarar variables tipadas con bloques validation {}**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Variables, locals, outputs y validación estricta de entradas** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
El archivo `terraform.tfstate` se guarda solo en el portátil de un ingeniero o se sube al repositorio Git exponiendo secretos de infraestructura.

#### Procedimiento recomendado antes de programar (Variables, locals, outputs y validación estricta de entradas)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Variables, locals, outputs y validación estricta de entradas** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Variables, locals, outputs y validación estricta de entradas** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La Infraestructura como Código (IaC) mantiene un archivo de estado (`state`) para calcular el *diff* declarativo (`plan` → `apply`), garantizando idempotencia: ejecutar el mismo código múltiples veces converge al mismo estado sin duplicar recursos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta `terraform plan` tras aplicar y confirma `No changes. Infrastructure is up-to-date`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Variables, locals, outputs y validación estricta de entradas** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Variables, locals, outputs y validación estricta de entradas** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La Infraestructura como Código (IaC) mantiene un archivo de estado (`state`) para calcular el *diff* declarativo (`plan` → `apply`), garantizando idempotencia: ejecutar el mismo código múltiples veces converge al mismo estado sin duplicar recursos.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta `terraform plan` tras aplicar y confirma `No changes. Infrastructure is up-to-date`.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Variables, locals, outputs y validación estricta de entradas** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Variables, locals, outputs y validación estricta de entradas** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La Infraestructura como Código (IaC) mantiene un archivo de estado (`state`) para calcular el *diff* declarativo (`plan` → `apply`), garantizando idempotencia: ejecutar el mismo código múltiples veces converge al mismo estado sin duplicar recursos.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta `terraform plan` tras aplicar y confirma `No changes. Infrastructure is up-to-date`.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 0](/curso/iac/0) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 2](/curso/iac/2).
