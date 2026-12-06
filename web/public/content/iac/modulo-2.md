# Módulo 2: El estado (state) por dentro, grafo de dependencias y data sources

> **De dónde venimos:** En el [Módulo 1: Variables y Outputs](/curso/iac/1) dejaste listo en `~/labs/iac/aurora-infra`: *variables.tf con reglas de validación, locals y outputs.tf en aurora-infra*. Seguimos trabajando dentro de **la misma carpeta `~/labs/iac/aurora-infra`** de **Infraestructura Tienda Aurora (aurora-infra)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **El estado (state) por dentro, grafo de dependencias y data sources**.

## Aprende construyendo

### Tema 1: Cómo funciona terraform.tfstate y el grafo de dependencias (DAG) · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- preferir dependencias implícitas (referenciando atributos `recurso.x.id`): Más limpio y seguro que `depends_on`
- reservar `depends_on` solo para dependencias ocultas (ej. un rol iam que debe propagarse antes de crear un recurso): Cero sobreuso
- inspeccionar el estado con `terraform state list` (nunca edites el json a mano): Operación segura siempre vía CLI

> **Antes de empezar:** ¿Cómo sabe Terraform que debe crear la red VPC ANTES que la base de datos y que ambos pueden borrarse en orden inverso?

> **Problema real:** Alguien llena todos sus recursos de `depends_on` innecesarios haciendo el `apply` lento y secuencial.

> **En palabras sencillas:** Cuando el recurso B referencia `recurso_a.id`, Terraform construye automáticamente un **grafo dirigido acíclico (DAG)**, creando lo independiente en paralelo y respetando el orden exacto de cada dependencia.

#### Cómo funciona

```mermaid
flowchart LR
  VPC["1. VPC"] --> Sub["2. Subredes (paralelo)"] --> DB["3. Base de datos"]
```

1. **Preferir dependencias implícitas (referenciando atributos `recurso.x.id`):** Más limpio y seguro que `depends_on`.
2. **Reservar `depends_on` solo para dependencias ocultas (ej. un rol IAM que debe propagarse antes de crear un recurso):** Cero sobreuso.
3. **Inspeccionar el estado con `terraform state list` (nunca edites el JSON a mano):** Operación segura siempre vía CLI.

#### Glosario del tema
- **DAG:** Grafo dirigido acíclico que determina qué recursos pueden crearse en paralelo y cuáles deben esperar a otros.
- **`terraform state list`:** Lista todas las direcciones de recursos actualmente rastreados en el estado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura Tienda Aurora (aurora-infra)** · Carpeta única `~/labs/iac/aurora-infra` · Archivo que creas o editas ahora: `docs/estado-y-dag.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/iac/aurora-infra`: `main.tf` · Comando para probarlo: `test -f docs/estado-y-dag.md && echo "Guia estado y DAG lista"`.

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

> **Salida esperada:**
> ```text
> Guia estado y DAG lista
> ```

> **Trampa común:** Editar a mano el archivo `terraform.tfstate` JSON y corromper la estructura o el número `serial`.

> **Si algo falla:**
> - **Ver visualmente el grafo de tu proyecto:** `terraform graph` genera un diagrama DOT.

> **Dudas frecuentes:**
> - *¿Qué hace `terraform refresh`?* Actualiza el estado consultando la nube (en versiones modernas `plan` y `apply` ya hacen refresh automáticamente).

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

> **Antes de empezar:** A veces la red corporativa o la imagen base de Ubuntu ya fue creada por otro equipo. No debes volver a crearla: la **consultas** en solo lectura con un bloque `data`.

> **Problema real:** Dos proyectos crean dos VPCs o dos zonas DNS duplicadas porque no sabían leer recursos existentes.

> **En palabras sencillas:** `resource` significa «yo soy dueño de crear, actualizar y destruir esto»; **`data`** significa «solo léeme los datos de algo que ya existe afuera».

#### Cómo funciona

```mermaid
flowchart LR
  Ext["Recurso externo existente"] -->|"data tipo nombre"| Read["Solo lectura en tu HCL"]
```

1. **Distinguir `resource` (ciclo de vida gestionado aquí) de `data` (solo lectura):** Frontera clara de propiedad.
2. **Probar un `data "local_file"` leyendo un archivo existente de tu proyecto:** Ejecutable localmente sin nube.
3. **Evitar demasiados `data` encadenados hacia recursos creados en el mismo stack:** Dentro del mismo stack referencia directamente el `resource`.

#### Glosario del tema
- **Data Source (`data`):** Bloque de solo lectura que consulta atributos de infraestructura o información ya existente fuera del stack actual.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura Tienda Aurora (aurora-infra)** · Carpeta única `~/labs/iac/aurora-infra` · Archivo que creas o editas ahora: `data_sources.tf` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/iac/aurora-infra`: `main.tf` · Comando para probarlo: `test -f data_sources.tf && echo "Data source listo"`.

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

> **Salida esperada:**
> ```text
> Data source listo
> ```

> **Trampa común:** Usar `data` para leer un recurso que el propio stack acaba de crear en el mismo `apply` sin dependencia explícita: fallará en el primer `plan`.

> **Si algo falla:**
> - **Regla:** Si el recurso vive en tu mismo stack, lee sus atributos directamente (`local_file.bienvenida.filename`).

> **Dudas frecuentes:**
> - *¿Cómo consulto la última AMI oficial de Ubuntu en AWS?* Con `data "aws_ami" "ubuntu" { most_recent = true ... }`.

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

> **Antes de empezar:** ¿Cómo impides que un error humano destruya la base de datos de producción o que reemplazar un balanceador corte el tráfico durante 2 minutos?

> **Problema real:** Un cambio menor de parámetro dispara un `-/+ replace` y borra el certificado TLS activo antes de crear el nuevo.

> **En palabras sencillas:** El bloque `lifecycle` pone cinturones de seguridad a recursos críticos: `prevent_destroy = true` bloquea cualquier borrado accidental, `create_before_destroy = true` levanta el reemplazo ANTES de apagar el viejo, e `ignore_changes` ignora campos gestionados fuera (como réplicas del HPA).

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

#### Glosario del tema
- **`prevent_destroy`:** Meta-argumento de `lifecycle` que hace fallar cualquier plan que intente destruir ese recurso.
- **`create_before_destroy`:** Invierte el orden de reemplazo para crear el nuevo recurso antes de eliminar el antiguo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura Tienda Aurora (aurora-infra)** · Carpeta única `~/labs/iac/aurora-infra` · Archivo que creas o editas ahora: `docs/lifecycle-seguro.tf.example` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/iac/aurora-infra`: `main.tf` · Comando para probarlo: `test -f docs/lifecycle-seguro.tf.example && echo "Patrones lifecycle listos"`.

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

> **Salida esperada:**
> ```text
> Patrones lifecycle listos
> ```

> **Trampa común:** Creer que `prevent_destroy = true` protege si alguien borra todo el bloque `resource` entero del archivo `.tf`: si eliminas el bloque del código, también desaparece la regla (usa además `deletion_protection = true` en el propio recurso cloud como RDS).

> **Si algo falla:**
> - **Doble protección en BD:** `deletion_protection = true` en el proveedor cloud + `prevent_destroy = true` en HCL.

> **Dudas frecuentes:**
> - *¿Qué hace `replace_triggered_by`?* Fuerza recrear un recurso cuando cambia otro recurso o valor específico.

#### Ejercicio verificable 3
¿Por qué `lifecycle { prevent_destroy = true }` debe complementarse con `deletion_protection = true` del proveedor cloud en bases de datos de producción?

**Respuesta esperada:** Porque si alguien borra todo el bloque resource del archivo .tf, prevent_destroy desaparece con él, mientras deletion_protection sigue bloqueando el borrado en la nube

</details>

> **Hacia dónde vamos:** Ya tienes listo *Comprensión operativa del estado, dependencias implícitas y data sources en aurora-infra* dentro de `~/labs/iac/aurora-infra`. En el [Módulo 3: for_each y dinámicos](/curso/iac/3) continuaremos sobre estos mismos archivos para avanzar a **Bucles declarativos: for_each vs count, expresiones for y bloques dynamic**.
