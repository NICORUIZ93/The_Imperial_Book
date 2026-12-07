# Módulo 2: El estado (state) por dentro, grafo de dependencias y data sources

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **El estado (state) por dentro, grafo de dependencias y data sources**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Cómo funciona terraform.tfstate y el grafo de dependencias (DAG)**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **El estado (state) por dentro, grafo de dependencias y data sources**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La Infraestructura como Código (IaC) sustituye clics manuales irreproducibles por definiciones versionables, revisables e **idempotentes** respaldadas por un archivo de estado (`state`). El ciclo `plan → review → apply` permite predecir exactamente qué recursos se crearán, modificarán o destruirán antes de tocar producción. En este módulo aplicas exactamente ese principio al trabajar con **El estado (state) por dentro, grafo de dependencias y data sources**.

**Ficha conceptual (las 5 preguntas clave para El estado (state) por dentro, grafo de dependencias y data sources):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **El estado (state) por dentro, grafo de dependencias y data sources** dentro de `iac`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **El estado (state) por dentro, grafo de dependencias y data sources** en proyectos de iac. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `iac`. |
| **Por qué se aplica aquí** | Porque dominar **El estado (state) por dentro, grafo de dependencias y data sources** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **El estado (state) por dentro, grafo de dependencias y data sources**. |


### Tema 1: Cómo funciona terraform.tfstate y el grafo de dependencias (DAG) · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- preferir dependencias implícitas (referenciando atributos `recurso.x.id`): Más limpio y seguro que `depends_on`
- reservar `depends_on` solo para dependencias ocultas (ej. un rol iam que debe propagarse antes de crear un recurso): Cero sobreuso
- inspeccionar el estado con `terraform state list` (nunca edites el json a mano): Operación segura siempre vía CLI

**Problema real:** Alguien llena todos sus recursos de `depends_on` innecesarios haciendo el `apply` lento y secuencial.

#### Cómo funciona

```mermaid
flowchart LR
  VPC["1. VPC"] --> Sub["2. Subredes (paralelo)"] --> DB["3. Base de datos"]
```

1. **Preferir dependencias implícitas (referenciando atributos `recurso.x.id`):** Más limpio y seguro que `depends_on`.
2. **Reservar `depends_on` solo para dependencias ocultas (ej. un rol IAM que debe propagarse antes de crear un recurso):** Cero sobreuso.
3. **Inspeccionar el estado con `terraform state list` (nunca edites el JSON a mano):** Operación segura siempre vía CLI.

#### Conceptos clave
- **DAG:** Grafo dirigido acíclico que determina qué recursos pueden crearse en paralelo y cuáles deben esperar a otros.
- **`terraform state list`:** Lista todas las direcciones de recursos actualmente rastreados en el estado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/iac/aurora-infra` y crea o actualiza `docs/estado-y-dag.md`:

```markdown
# Reglas de oro del State
1. Jamás edites `terraform.tfstate` a mano con un editor de texto.
2. Usa referencias de atributos (`aws_vpc.main.id`) para crear dependencias implícitas en el DAG.
3. Inspecciona con `terraform state list` y `terraform state show <recurso>`.
```

Ejecuta en tu terminal dentro de `~/labs/iac/aurora-infra`:

```bash
test -f docs/estado-y-dag.md && echo "Guia estado y DAG lista"
```

Entender el estado + DAG desbloquea el 80 % del razonamiento avanzado en Terraform/OpenTofu.

**Salida esperada:**
```text
Guia estado y DAG lista
```

> **Trampa común:** Editar a mano el archivo `terraform.tfstate` JSON y corromper la estructura o el número `serial`.

**Si algo falla:**
- **Ver visualmente el grafo de tu proyecto:** `terraform graph` genera un diagrama DOT.

#### Ejercicio verificable 1
¿Por qué es mejor referenciar un atributo como `aws_vpc.main.id` en vez de añadir `depends_on = [aws_vpc.main]` manualmente?

**Respuesta esperada:** Porque crea una dependencia implícita exacta en el grafo DAG sin acoplar innecesariamente cambios ajenos

</details>

### Tema 2: Leer infraestructura existente sin duplicarla con data sources · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- distinguir `resource` (ciclo de vida gestionado aquí) de `data` (solo lectura): Frontera clara de propiedad
- probar un `data "local_file"` leyendo un archivo existente de tu proyecto: Ejecutable localmente sin nube
- evitar demasiados `data` encadenados hacia recursos creados en el mismo stack: Dentro del mismo stack referencia directamente el `resource`

**Problema real:** Dos proyectos crean dos VPCs o dos zonas DNS duplicadas porque no sabían leer recursos existentes.

#### Cómo funciona

```mermaid
flowchart LR
  Ext["Recurso externo existente"] -->|"data tipo nombre"| Read["Solo lectura en tu HCL"]
```

1. **Distinguir `resource` (ciclo de vida gestionado aquí) de `data` (solo lectura):** Frontera clara de propiedad.
2. **Probar un `data "local_file"` leyendo un archivo existente de tu proyecto:** Ejecutable localmente sin nube.
3. **Evitar demasiados `data` encadenados hacia recursos creados en el mismo stack:** Dentro del mismo stack referencia directamente el `resource`.

#### Conceptos clave
- **Data Source (`data`):** Bloque de solo lectura que consulta atributos de infraestructura o información ya existente fuera del stack actual.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/iac/aurora-infra` y crea o actualiza `data_sources.tf`:

```hcl
data "local_file" "gitignore_actual" {
  filename = "${path.module}/.gitignore"
}

output "tamano_gitignore_bytes" {
  value = length(data.local_file.gitignore_actual.content)
}
```

Ejecuta en tu terminal dentro de `~/labs/iac/aurora-infra`:

```bash
test -f data_sources.tf && echo "Data source listo"
```

El bloque `data` lee `.gitignore` sin jamás modificarlo ni borrarlo cuando ejecutes `destroy`.

**Salida esperada:**
```text
Data source listo
```

> **Trampa común:** Usar `data` para leer un recurso que el propio stack acaba de crear en el mismo `apply` sin dependencia explícita: fallará en el primer `plan`.

**Si algo falla:**
- **Regla:** Si el recurso vive en tu mismo stack, lee sus atributos directamente (`local_file.bienvenida.filename`).

#### Ejercicio verificable 2
¿Qué diferencia fundamental hay entre declarar un bloque `resource` y declarar un bloque `data` en Terraform/OpenTofu?

**Respuesta esperada:** resource crea, modifica y destruye el recurso como propietario; data solo consulta en modo lectura información de algo que ya existe

</details>

### Tema 3: Reglas lifecycle: prevent_destroy, create_before_destroy e ignore_changes · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- proteger bases de datos y buckets críticos con `prevent_destroy = true`: Última línea de defensa en `plan`
- usar `create_before_destroy = true` en certificados tls y launch templates: Reemplazos sin interrupción
- usar `ignore_changes` con moderación y documentando el motivo: Evita ocultar drift real

**Problema real:** Un cambio menor de parámetro dispara un `-/+ replace` y borra el certificado TLS activo antes de crear el nuevo.

#### Cómo funciona

```mermaid
flowchart LR
  LC["lifecycle {}"] --> P["prevent_destroy (BD)"]
  LC --> C["create_before_destroy (cero cortes)"]
  LC --> I["ignore_changes (tags/HPA)"]
```

1. **Proteger bases de datos y buckets críticos con `prevent_destroy = true`:** Última línea de defensa en `plan`.
2. **Usar `create_before_destroy = true` en certificados TLS y Launch Templates:** Reemplazos sin interrupción.
3. **Usar `ignore_changes` con moderación y documentando el motivo:** Evita ocultar drift real.

#### Conceptos clave
- **`prevent_destroy`:** Meta-argumento de `lifecycle` que hace fallar cualquier plan que intente destruir ese recurso.
- **`create_before_destroy`:** Invierte el orden de reemplazo para crear el nuevo recurso antes de eliminar el antiguo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/iac/aurora-infra` y crea o actualiza `docs/lifecycle-seguro.tf.example`:

```hcl
# Ejemplo de protección de recursos críticos:
# lifecycle {
#   prevent_destroy       = true
#   create_before_destroy = true
#   ignore_changes        = [tags["LastBackup"]]
# }
```

Ejecuta en tu terminal dentro de `~/labs/iac/aurora-infra`:

```bash
test -f docs/lifecycle-seguro.tf.example && echo "Patrones lifecycle listos"
```

Combinar `prevent_destroy` con políticas de backup en la nube hace prácticamente imposible perder datos por un PR erróneo.

**Salida esperada:**
```text
Patrones lifecycle listos
```

**Trampa común:** Creer que `prevent_destroy = true` protege si alguien borra todo el bloque `resource` entero del archivo `.tf`: si eliminas el bloque del código, también desaparece la regla (usa además `deletion_protection = true` en el propio recurso cloud como RDS).

**Si algo falla:**
- **Doble protección en BD:** `deletion_protection = true` en el proveedor cloud + `prevent_destroy = true` en HCL.

#### Ejercicio verificable 3
¿Por qué `lifecycle { prevent_destroy = true }` debe complementarse con `deletion_protection = true` del proveedor cloud en bases de datos de producción?

**Respuesta esperada:** Porque si alguien borra todo el bloque resource del archivo .tf, prevent_destroy desaparece con él, mientras deletion_protection sigue bloqueando el borrado en la nube

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Cómo funciona terraform.tfstate y el grafo de dependencias (DAG)**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **El estado (state) por dentro, grafo de dependencias y data sources** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Se ejecuta `terraform apply` en producción sin revisar primero el `terraform plan` y se destruye y recrea la base de datos por un cambio de nombre.

#### Procedimiento recomendado antes de programar (El estado (state) por dentro, grafo de dependencias y data sources)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **El estado (state) por dentro, grafo de dependencias y data sources** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **El estado (state) por dentro, grafo de dependencias y data sources** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La Infraestructura como Código (IaC) mantiene un archivo de estado (`state`) para calcular el *diff* declarativo (`plan` → `apply`), garantizando idempotencia: ejecutar el mismo código múltiples veces converge al mismo estado sin duplicar recursos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta `terraform plan` tras aplicar y confirma `No changes. Infrastructure is up-to-date`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **El estado (state) por dentro, grafo de dependencias y data sources** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **El estado (state) por dentro, grafo de dependencias y data sources** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La Infraestructura como Código (IaC) mantiene un archivo de estado (`state`) para calcular el *diff* declarativo (`plan` → `apply`), garantizando idempotencia: ejecutar el mismo código múltiples veces converge al mismo estado sin duplicar recursos.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta `terraform plan` tras aplicar y confirma `No changes. Infrastructure is up-to-date`.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **El estado (state) por dentro, grafo de dependencias y data sources** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **El estado (state) por dentro, grafo de dependencias y data sources** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La Infraestructura como Código (IaC) mantiene un archivo de estado (`state`) para calcular el *diff* declarativo (`plan` → `apply`), garantizando idempotencia: ejecutar el mismo código múltiples veces converge al mismo estado sin duplicar recursos.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta `terraform plan` tras aplicar y confirma `No changes. Infrastructure is up-to-date`.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 1](/curso/iac/1) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 3](/curso/iac/3).
