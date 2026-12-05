# Módulo 3: Refactor seguro (`moved`, `import`) y pruebas con `terraform test`

> Refactoriza nombres y módulos de infraestructura en producción sin destruir bases de datos ni buckets, adopta recursos creados a mano en HCL y verifica contratos con pruebas automatizadas nativas.

## Aprende construyendo

### Tema 1: Refactorización no destructiva (`moved {}`) e `import {}` declarativo · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- mover un recurso existente al interior de un submódulo o cambiar su nombre lógico sin destruirlo mediante `moved {}`;
- adoptar recursos ya existentes en la nube escribiendo un bloque declarativo `import {}`;
- verificar que el `plan` reporta `0 to destroy` tras refactorizar HCL.

> **Problema real:** cambias `resource "aws_s3_bucket" "data"` por `module.almacen.aws_s3_bucket.principal`; sin aviso previo, Terraform planea **destruir el bucket real con todos sus datos** y crear uno vacío nuevo.

> **Modelo mental:** para Terraform, la dirección `tipo.nombre` es la cédula de identidad del recurso en el `tfstate`. El bloque `moved { from = ... to = ... }` actúa como acta de cambio de dirección para conservar intacto el recurso físico mientras reorganizas tu código.

#### Cómo funciona

```mermaid
flowchart LR
  Old["Dirección vieja en state: local_file.a"] -->|"moved { from = local_file.a to = module.cfg.local_file.a }"| New["Dirección nueva en módulo"]
  New --> Plan["Plan: 0 added, 0 changed, 0 destroyed"]
```

Renombrar un recurso o trasladarlo a un submódulo altera su dirección lógica en `terraform.tfstate`, pasando por ejemplo de `local_file.a` a `module.cfg.local_file.a`. Sin aviso, Terraform interpretaría que el objeto viejo murió y planificaría destruirlo con sus datos para crear otro vacío. Declarar `moved { from = ... to = ... }` en HCL reasigna la ruta en el estado dejando intacta la infraestructura real, reporta `0 added, 0 changed, 0 destroyed` y viaja en Git hacia todos los entornos.

#### Glosario del tema
- **Bloque `moved`:** instrucción declarativa versionable que instruye a Terraform a reasignar la ruta en el estado sin recrear la infraestructura física.
- **Bloque `import`:** sintaxis HCL (Terraform 1.5+ / OpenTofu) para vincular un recurso externo existente con un bloque HCL como parte de un `plan`/`apply` revisado en PR.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Renombra un recurso existente usando `moved {}` y comprueba cero destrucciones en el plan:

```hcl
resource "local_file" "archivo_v2" {
  filename = "${path.module}/datos.txt"
  content  = "v1 estable"
}

moved {
  from = local_file.archivo_v1
  to   = local_file.archivo_v2
}
```

```bash
terraform plan
# Debe indicar el traslado en el state y 0 recursos destruidos
```

> **Trampa común:** usar `terraform state mv` manualmente desde un portátil sin dejar rastro en Git cuando otros entornos (`staging`, `prod`) aún están por desplegar. `moved {}` viaja en Git y aplica automáticamente en cada entorno en orden.

#### Ejercicio verificable 1
¿Qué bloque declarativo en HCL evita que renombrar un recurso o moverlo a un submódulo provoque su destrucción y recreación?

**Respuesta esperada:** moved
</details>

### Tema 2: Pruebas automatizadas de infraestructura con `terraform test` · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- escribir suites `.tftest.hcl` con `command = plan` y proveedores simulados (`mock_provider`);
- validar reglas de seguridad, etiquetas y salidas sin crear recursos pagos reales;
- verificar casos negativos esperados con `expect_failures`.

> **Problema real:** refactorizas un módulo compartido usado por diez microservicios; `terraform validate` pasa, pero al hacer `apply` en `staging` un cambio en un `output` o condición rompe el despliegue real.

> **Modelo mental:** `.tftest.hcl` aplica las mismas pruebas unitarias de software a tu HCL: verificas entradas inválidas (`expect_failures`), nombres generados y reglas de políticas en segundos sin gastar un centavo ni tocar la nube real.

#### Cómo funciona

```mermaid
flowchart LR
  Test["tests/modulo.tftest.hcl"] --> Mock["mock_provider + run plan"]
  Mock --> Assert["assert { condition = ... }"]
  Mock --> Neg["expect_failures = [var.entorno]"]
```

1. Ejecutar `terraform test` carga la suite `tests/modulo.tftest.hcl` y levanta un `mock_provider` junto a bloques `run` con `command = plan`, evaluando el módulo en segundos sin crear recursos pagos ni requerir credenciales cloud.
2. Los casos positivos usan `assert { condition = ... }` para verificar outputs, nombres o políticas obligatorias (como retención mínima en `prod`).
3. Los casos negativos con `expect_failures = [var.entorno]` garantizan que las reglas `validation` realmente rechacen entradas rotas, evitando que un refactor futuro borre validaciones en silencio.

#### Glosario del tema
- **`.tftest.hcl`:** formato oficial de pruebas de Terraform/OpenTofu compuesto por bloques `run` con aserciones y `expect_failures`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Crea un archivo `tests/contrato.tftest.hcl` dentro de tu módulo y ejecútalo sin aprovisionar infraestructura real:

```hcl
mock_provider "local" {}

run "acepta_entorno_prod" {
  command = plan
  variables {
    entorno        = "prod"
    retencion_dias = 30
  }
  assert {
    condition     = var.retencion_dias >= 30
    error_message = "Producción requiere al menos 30 días de retención."
  }
}

run "rechaza_entorno_desconocido" {
  command = plan
  variables {
    entorno = "prueba_rota"
  }
  expect_failures = [var.entorno]
}
```

```bash
terraform test
```

> **Trampa común:** olvidar `expect_failures` cuando refactorizas reglas `validation`: sin pruebas negativas, alguien podría borrar una validación crítica en un refactor futuro sin que el pipeline lo note.

#### Ejercicio verificable 2
¿Qué comando nativo de Terraform/OpenTofu ejecuta los archivos `*.tftest.hcl` de un módulo para verificar aserciones y fallos esperados?

**Respuesta esperada:** terraform test
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Mueve un recurso existente hacia un submódulo declarando un bloque `moved {}`, confirma `0 destroyed` con `terraform plan` y ejecuta `terraform test` con al menos una prueba positiva y una negativa (`expect_failures`).
