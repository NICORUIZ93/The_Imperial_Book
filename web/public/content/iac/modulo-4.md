# Módulo 4: Módulos reutilizables y diseño limpio de componentes IaC

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Módulos reutilizables y diseño limpio de componentes IaC**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Crear tu primer módulo reutilizable (variables, recursos y outputs)**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Módulos reutilizables y diseño limpio de componentes IaC**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La Infraestructura como Código (IaC) sustituye clics manuales irreproducibles por definiciones versionables, revisables e **idempotentes** respaldadas por un archivo de estado (`state`). El ciclo `plan → review → apply` permite predecir exactamente qué recursos se crearán, modificarán o destruirán antes de tocar producción. En este módulo aplicas exactamente ese principio al trabajar con **Módulos reutilizables y diseño limpio de componentes IaC**.

**Ficha conceptual (las 5 preguntas clave para Módulos reutilizables y diseño limpio de componentes IaC):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Módulos reutilizables y diseño limpio de componentes IaC** dentro de `iac`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Módulos reutilizables y diseño limpio de componentes IaC** en proyectos de iac. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `iac`. |
| **Por qué se aplica aquí** | Porque dominar **Módulos reutilizables y diseño limpio de componentes IaC** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Módulos reutilizables y diseño limpio de componentes IaC**. |


### Tema 1: Crear tu primer módulo reutilizable (variables, recursos y outputs) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear `modules/servicio-aurora/main.tf` con contrato mínimo claro: No expongas 40 variables inútiles: pon buenos valores por defecto
- nunca configurar bloques `provider {}` con credenciales dentro de un módulo hijo: El módulo raíz pasa los providers
- versionar módulos compartidos con tags git (`?ref=v1.2.0`): Actualizaciones controladas por equipo

**Problema real:** Copiar 300 líneas de red, firewall y permisos cada vez que nace un nuevo microservicio.

**Modelo mental:** Un módulo IaC es como una función bien diseñada: recibe parámetros validados (`variables.tf`), oculta los detalles repetitivos adentro (`main.tf`) y devuelve solo lo que el llamador necesita (`outputs.tf`).

#### Cómo funciona

```mermaid
flowchart LR
  Root["Raíz aurora-infra"] -->|"module api"| Mod["modules/servicio-aurora"] --> Out["output: ruta_config"]
```

1. **Crear `modules/servicio-aurora/main.tf` con contrato mínimo claro:** No expongas 40 variables inútiles: pon buenos valores por defecto.
2. **Nunca configurar bloques `provider {}` con credenciales dentro de un módulo hijo:** El módulo raíz pasa los providers.
3. **Versionar módulos compartidos con tags Git (`?ref=v1.2.0`):** Actualizaciones controladas por equipo.

#### Conceptos clave
- **Módulo hijo:** Carpeta o repositorio invocado mediante `module "<nombre>" { source = ... }` para reutilizar infraestructura estándar.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p modules/servicio-aurora
```

**Paso 2 — Escribe `modules/servicio-aurora/main.tf`** dentro de `~/labs/iac/aurora-infra`:

```hcl
variable "nombre" { type = string }
variable "puerto" { type = number }
variable "carpeta_salida" { type = string }

resource "local_file" "manifiesto" {
  filename = "${var.carpeta_salida}/${var.nombre}.json"
  content  = jsonencode({ servicio = var.nombre, puerto = var.puerto })
}

output "archivo" { value = local_file.manifiesto.filename }
```

Ejecuta en tu terminal dentro de `~/labs/iac/aurora-infra`:

```bash
test -f modules/servicio-aurora/main.tf && echo "Modulo servicio-aurora listo"
```

Acabas de crear un módulo limpio, cohesivo y con salida tipada usando `jsonencode`.

**Salida esperada:**
```text
Modulo servicio-aurora listo
```

> **Trampa común:** Envolver un único recurso simple (`aws_s3_bucket`) en un módulo que solo repite sus 20 argumentos sin aportar políticas de seguridad ni valor real.

**Si algo falla:**
- **Cuándo crear un módulo:** Cuando agrupes varios recursos con políticas de la empresa (ej. bucket + cifrado + bloqueo público + versionado).

#### Ejercicio verificable 1
¿Por qué un módulo hijo reutilizable NO debe declarar configuraciones fijas de `provider` con regiones o credenciales dentro de sí mismo?

**Respuesta esperada:** Porque impediría reutilizar el mismo módulo en distintas regiones o cuentas cloud y rompería su composición desde el módulo raíz

</details>

### Tema 2: Composición de módulos planos vs herencia profunda · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- mantener la profundidad de módulos en 1 o máximo 2 niveles: Máxima claridad
- inyectar dependencias por variables (inversión de dependencias): Cada módulo se prueba de forma aislada
- invocar `modules/servicio-aurora` desde `uso_modulo.tf`: Verificación directa en `aurora-infra`

**Problema real:** Un módulo «todo-en-uno» intenta crear VPC + EKS + RDS + DNS juntos, y actualizar un pequeño tag bloquea todo.

**Modelo mental:** Prefiere **módulos planos y pequeños** compuestos desde la raíz: pasas el `output.vpc_id` del módulo `red` como entrada `var.vpc_id` al módulo `base_datos`.

#### Cómo funciona

```mermaid
flowchart LR
  M1["module red"] -->|"vpc_id"| M2["module base_datos"]
  M1 -->|"subnet_ids"| M3["module servicios"]
```

1. **Mantener la profundidad de módulos en 1 o máximo 2 niveles:** Máxima claridad.
2. **Inyectar dependencias por variables (inversión de dependencias):** Cada módulo se prueba de forma aislada.
3. **Invocar `modules/servicio-aurora` desde `uso_modulo.tf`:** Verificación directa en `aurora-infra`.

#### Conceptos clave
- **Composición plana:** Conectar módulos independientes en la raíz pasando outputs de uno como inputs del siguiente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/iac/aurora-infra` y crea o actualiza `uso_modulo.tf`:

```hcl
module "gateway_aurora" {
  source         = "./modules/servicio-aurora"
  nombre         = "${local.prefijo}-gateway"
  puerto         = 8080
  carpeta_salida = "${path.module}/salida"
}

output "gateway_archivo" {
  value = module.gateway_aurora.archivo
}
```

Ejecuta en tu terminal dentro de `~/labs/iac/aurora-infra`:

```bash
test -f uso_modulo.tf && echo "Composicion de modulo lista"
```

La raíz compone `gateway_aurora` en 6 líneas sin repetir el detalle de `jsonencode` ni nombres de archivo.

**Salida esperada:**
```text
Composicion de modulo lista
```

> **Trampa común:** Meter toda la infraestructura de la empresa (red, clústeres, 15 bases de datos) en un único estado gigante: un `plan` tardará 15 minutos y el radio de fallo será total.

**Si algo falla:**
- **Regla de radio de impacto (*blast radius*):** Separa estados independientes para red base, bases de datos y aplicaciones.

#### Ejercicio verificable 2
¿Por qué es mejor separar tu infraestructura en varios stacks/estados pequeños (red, datos, apps) en vez de meter toda la empresa en un solo estado gigante?

**Respuesta esperada:** Reduce el radio de impacto (blast radius), acelera terraform plan y permite permisos e iteraciones independientes por equipo

</details>

### Tema 3: Módulos comunitarios auditados vs módulos propios · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- fijar versiones exactas o `~>` estrictas en módulos externos: Cero actualizaciones sorpresa
- revisar permisos iam y recursos creados antes de adoptar un módulo público: Seguridad de cadena de suministro
- documentar cada módulo interno con `readme.md` (inputs, outputs, ejemplo): Adopción rápida en el equipo

**Problema real:** Apuntar un módulo a `main` de un repo de GitHub externo introduce cambios inesperados en producción.

**Modelo mental:** Fija siempre versión exacta (`version = "5.13.0"`) o tag/SHA inmutable en módulos externos, y crea módulos propios cuando necesites estándares internos específicos.

#### Cómo funciona

```mermaid
flowchart LR
  Reg["Registry / Git tag v1.2.0 fijo"] --> Audit["Revisión + versión pineada"] --> Prod["Seguro"]
```

1. **Fijar versiones exactas o `~>` estrictas en módulos externos:** Cero actualizaciones sorpresa.
2. **Revisar permisos IAM y recursos creados antes de adoptar un módulo público:** Seguridad de cadena de suministro.
3. **Documentar cada módulo interno con `README.md` (inputs, outputs, ejemplo):** Adopción rápida en el equipo.

#### Conceptos clave
- **Version pinning:** Fijar versiones exactas o acotadas de providers y módulos para garantizar builds repetibles.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/iac/aurora-infra` y crea o actualiza `modules/servicio-aurora/README.md`:

```markdown
# Módulo servicio-aurora
Genera la configuración JSON estandarizada de un microservicio de Tienda Aurora.
- **Inputs:** `nombre`, `puerto`, `carpeta_salida`.
- **Outputs:** `archivo`.
```

Ejecuta en tu terminal dentro de `~/labs/iac/aurora-infra`:

```bash
test -f modules/servicio-aurora/README.md && echo "Documentacion modulo lista"
```

Herramientas como `terraform-docs` incluso generan automáticamente estas tablas de inputs y outputs en cada PR.

**Salida esperada:**
```text
Documentacion modulo lista
```

**Trampa común:** Referenciar módulos Git por rama (`?ref=main`) en producción.

**Si algo falla:**
- **Usa siempre tags inmutables:** `?ref=v1.0.0` o commit SHA completo.

#### Ejercicio verificable 3
¿Por qué nunca debes referenciar un módulo externo de Git usando `?ref=main` en infraestructura de producción?

**Respuesta esperada:** Porque main es móvil y cualquier commit futuro externo cambiaría tu infraestructura sin previo aviso ni revisión

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Crear tu primer módulo reutilizable (variables, recursos y outputs)**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Módulos reutilizables y diseño limpio de componentes IaC** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
El archivo `terraform.tfstate` se guarda solo en el portátil de un ingeniero o se sube al repositorio Git exponiendo secretos de infraestructura.

#### Procedimiento recomendado antes de programar (Módulos reutilizables y diseño limpio de componentes IaC)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Módulos reutilizables y diseño limpio de componentes IaC** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Módulos reutilizables y diseño limpio de componentes IaC** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La Infraestructura como Código (IaC) mantiene un archivo de estado (`state`) para calcular el *diff* declarativo (`plan` → `apply`), garantizando idempotencia: ejecutar el mismo código múltiples veces converge al mismo estado sin duplicar recursos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta `terraform plan` tras aplicar y confirma `No changes. Infrastructure is up-to-date`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Módulos reutilizables y diseño limpio de componentes IaC** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Módulos reutilizables y diseño limpio de componentes IaC** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La Infraestructura como Código (IaC) mantiene un archivo de estado (`state`) para calcular el *diff* declarativo (`plan` → `apply`), garantizando idempotencia: ejecutar el mismo código múltiples veces converge al mismo estado sin duplicar recursos.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta `terraform plan` tras aplicar y confirma `No changes. Infrastructure is up-to-date`.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Módulos reutilizables y diseño limpio de componentes IaC** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Módulos reutilizables y diseño limpio de componentes IaC** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La Infraestructura como Código (IaC) mantiene un archivo de estado (`state`) para calcular el *diff* declarativo (`plan` → `apply`), garantizando idempotencia: ejecutar el mismo código múltiples veces converge al mismo estado sin duplicar recursos.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta `terraform plan` tras aplicar y confirma `No changes. Infrastructure is up-to-date`.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 3](/curso/iac/3) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 5](/curso/iac/5).
