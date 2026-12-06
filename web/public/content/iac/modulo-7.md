# Módulo 7: Operación avanzada: Drift Detection, Import, refactor seguro (moved) y testing IaC

> **De dónde venimos:** En el [Módulo 6: Redes VPC en IaC](/curso/iac/6) dejaste listo en `~/labs/iac/aurora-infra`: *Diseño declarativo de topología VPC multi-zona con mínimo privilegio en aurora-infra*. Seguimos trabajando dentro de **la misma carpeta `~/labs/iac/aurora-infra`** de **Infraestructura Tienda Aurora (aurora-infra)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Operación avanzada: Drift Detection, Import, refactor seguro (moved) y testing IaC**.

## Aprende construyendo

### Tema 1: Detectar deriva (Drift) y traer recursos legados con bloques import {} · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- programar detección diaria de drift (`plan -detailed-exitcode`): Exit `0` = limpio, `1` = error, `2` = drift detectado
- usar bloques declarativos `import {}` (terraform 1.5+ / opentofu 1.7+) en vez del comando imperativo viejo: Revisable en Pull Requests
- usar `-generate-config-out=generado.tf` para autogenerar el esqueleto hcl de recursos legados: Ahorra horas de transcripción manual

> **Antes de empezar:** Alguien cambió una regla de firewall a mano en la consola durante una emergencia: ahora la realidad difiere de Git (**Drift**). Y a veces heredas recursos antiguos creados con clics que necesitas traer a IaC sin destruirlos.

> **Problema real:** Ejecutar un `apply` ciego sobrescribe un arreglo de emergencia, o recrear un bucket legado borra datos.

> **Modelo mental:** Un cron diario de `plan -detailed-exitcode` detecta drift automáticamente (código `2` = hay cambios manuales); y el bloque declarativo **`import { to = ...; id = ... }`** adopta un recurso existente en tu código sin recrearlo.

#### Cómo funciona

```mermaid
flowchart LR
  Cron["Plan nocturno (-detailed-exitcode)"] -->|"Exit 2"| Alert["Alerta Drift detectado"]
  Old["Recurso legado"] -->|"import { to, id }"| State["Adoptado en IaC sin downtime"]
```

1. **Programar detección diaria de drift (`plan -detailed-exitcode`):** Exit `0` = limpio, `1` = error, `2` = drift detectado.
2. **Usar bloques declarativos `import {}` (Terraform 1.5+ / OpenTofu 1.7+) en vez del comando imperativo viejo:** Revisable en Pull Requests.
3. **Usar `-generate-config-out=generado.tf` para autogenerar el esqueleto HCL de recursos legados:** Ahorra horas de transcripción manual.

#### Glosario del tema
- **Drift (deriva):** Diferencia entre el estado deseado en Git y la configuración real en la nube causada por cambios manuales externos.
- **Bloque `import {}`:** Bloque declarativo para incorporar recursos cloud ya existentes al estado de IaC sin recrearlos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura Tienda Aurora (aurora-infra)** · Carpeta única `~/labs/iac/aurora-infra` · Archivo que creas o editas ahora: `docs/drift-e-import.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/iac/aurora-infra`: `.github/workflows/iac-ci.yml` · Comando para probarlo: `test -f docs/drift-e-import.md && echo "Guia drift e import lista"`.

Asegúrate de estar dentro de `~/labs/iac/aurora-infra` y crea o actualiza `docs/drift-e-import.md`:

```markdown
# Detección de Drift y adopción segura
- Detección automática: `terraform plan -detailed-exitcode` (0=igual, 1=error, 2=drift).
- Adopción declarativa:
```hcl
# import {
#   to = aws_s3_bucket.legado
#   id = "mi-bucket-existente"
# }
```
```

Ejecuta en tu terminal dentro de `~/labs/iac/aurora-infra`:

```bash
test -f docs/drift-e-import.md && echo "Guia drift e import lista"
```

Después de aplicar un bloque `import {}` y verificar que el siguiente `plan` da `0 changes`, puedes retirar el bloque `import` dejando el `resource` normal.

> **Salida esperada:**
> ```text
> Guia drift e import lista
> ```

> **Trampa común:** Importar un recurso y correr `apply` sin revisar si el `plan` propone reemplazarlo (`-/+`) por alguna diferencia en el HCL.

> **Si algo falla:**
> - **Objetivo al importar:** Ajustar el HCL hasta que `terraform plan` muestre `No changes` (solo importación limpia).

> **Dudas frecuentes:**
> - *¿Y si quiero sacar un recurso del estado SIN destruirlo en la nube?* Usa el bloque declarativo `removed { from = ... lifecycle { destroy = false } }` (Terraform 1.7+).

#### Ejercicio verificable 1
Al ejecutar `terraform plan -detailed-exitcode` en un job nocturno de detección de drift, ¿qué significa el código de salida `2`?

**Respuesta esperada:** Que el plan se ejecutó sin errores pero existen diferencias (drift) entre el código HCL y la infraestructura real

</details>

### Tema 2: Refactorizar código IaC sin destruir producción: bloques moved {} · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar siempre `moved {}` en git en lugar de `terraform state mv` manual: Revisable en PR y automático en CI para dev, staging y prod
- confirmar en `terraform plan` el mensaje `# ... has moved to ...` con `0 to destroy`: Refactor 100 % seguro
- conservar el bloque `moved` hasta que todos los entornos hayan aplicado: Luego puedes limpiarlo

> **Antes de empezar:** Renombraste un recurso (`local_file.bienvenida` -> `local_file.inicio`) o lo moviste dentro de un módulo. Sin avisar a Terraform, su plan será **destruir el viejo y crear el nuevo**.

> **Problema real:** Un simple refactor para ordenar carpetas intenta destruir la base de datos de producción.

> **Modelo mental:** El bloque **`moved { from = ...; to = ... }`** le avisa declarativamente a Terraform: «es exactamente el mismo recurso físico, solo cambió su dirección en el código; actualiza la etiqueta en el estado sin tocar la nube».

#### Cómo funciona

```mermaid
flowchart LR
  Old["from = local_file.viejo"] -->|"moved {}"| New["to = module.app.local_file.nuevo (0 downtime)"]
```

1. **Usar siempre `moved {}` en Git en lugar de `terraform state mv` manual:** Revisable en PR y automático en CI para dev, staging y prod.
2. **Confirmar en `terraform plan` el mensaje `# ... has moved to ...` con `0 to destroy`:** Refactor 100 % seguro.
3. **Conservar el bloque `moved` hasta que todos los entornos hayan aplicado:** Luego puedes limpiarlo.

#### Glosario del tema
- **Bloque `moved {}`:** Declaración que registra un cambio de nombre o traslado a módulo de un recurso en el estado sin destruirlo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura Tienda Aurora (aurora-infra)** · Carpeta única `~/labs/iac/aurora-infra` · Archivo que creas o editas ahora: `docs/refactor-moved.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/iac/aurora-infra`: `docs/drift-e-import.md` · Comando para probarlo: `test -f docs/refactor-moved.md && echo "Guia moved lista"`.

Asegúrate de estar dentro de `~/labs/iac/aurora-infra` y crea o actualiza `docs/refactor-moved.md`:

```markdown
# Refactor sin destrucción con moved {}
```hcl
# moved {
#   from = local_file.config_servicio["catalogo"]
#   to   = module.catalogo.local_file.manifiesto
# }
```
Verificación obligatoria: el plan debe mostrar `0 to destroy`.
```

Ejecuta en tu terminal dentro de `~/labs/iac/aurora-infra`:

```bash
test -f docs/refactor-moved.md && echo "Guia moved lista"
```

Con `moved {}` refactorizar IaC se vuelve tan seguro como refactorizar código de aplicación.

> **Salida esperada:**
> ```text
> Guia moved lista
> ```

> **Trampa común:** Renombrar recursos o moverlos a un módulo nuevo y aprobar el `plan` sin fijarse en `1 to destroy`.

> **Si algo falla:**
> - **Nota:** También funciona para migrar de `count` (`recurso[0]`) hacia `for_each` (`recurso["catalogo"]`) sin caídas.

> **Dudas frecuentes:**
> - *¿Funciona igual en OpenTofu?* Al 100 %.

#### Ejercicio verificable 2
¿Qué bloque declarativo permite mover un recurso existente dentro de un módulo nuevo sin que Terraform/OpenTofu lo destruya y recree?

**Respuesta esperada:** moved { from = ... to = ... }

</details>

### Tema 3: Pruebas automatizadas (terraform test), tflint y seguridad estática (Checkov/Trivy) · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir `tests/aurora.tftest.hcl` verificando `output.prefijo_activo` y validaciones de entrada: Pruebas nativas en HCL sin librerías externas
- probar también casos que deben fallar con `expect_failures = [var.entorno]`: Verifica que tus validaciones protegen de verdad
- integrar `trivy config .` en el workflow ci: Bloquea malas configuraciones de seguridad antes del merge

> **Antes de empezar:** Igual que el código de aplicación, tu Infraestructura como Código debe tener pruebas automatizadas y análisis de seguridad estático antes de tocar la nube.

> **Problema real:** Un PR abre un puerto `0.0.0.0/0` o rompe una expresión `for` y solo se descubre tras aprobar el despliegue.

> **Modelo mental:** Tres capas rápidas de calidad en CI: **1. `tflint`** (errores específicos del proveedor), **2. `trivy config` / `checkov`** (políticas de seguridad CIS/OWASP) y **3. `terraform test`** (`tests/*.tftest.hcl`) con `assert {}`.

#### Cómo funciona

```mermaid
flowchart LR
  HCL["*.tf"] --> L["tflint"] --> S["trivy config / checkov"] --> T["tests/aurora.tftest.hcl"]
```

1. **Escribir `tests/aurora.tftest.hcl` verificando `output.prefijo_activo` y validaciones de entrada:** Pruebas nativas en HCL sin librerías externas.
2. **Probar también casos que DEBEN fallar con `expect_failures = [var.entorno]`:** Verifica que tus validaciones protegen de verdad.
3. **Integrar `trivy config .` en el workflow CI:** Bloquea malas configuraciones de seguridad antes del merge.

#### Glosario del tema
- **`terraform test` / `tofu test`:** Framework nativo de pruebas en archivos `.tftest.hcl` con `command = plan|apply` y bloques `assert`.
- **`expect_failures`:** Declara que una prueba debe fallar explícitamente en una validación específica para pasar en verde.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura Tienda Aurora (aurora-infra)** · Carpeta única `~/labs/iac/aurora-infra` · Archivo que creas o editas ahora: `tests/aurora.tftest.hcl` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/iac/aurora-infra`: `variables.tf`, `outputs.tf` · Comando para probarlo: `test -f tests/aurora.tftest.hcl && echo "Pruebas nativas IaC listas"`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p tests
```

**Paso 2 — Escribe `tests/aurora.tftest.hcl`** dentro de `~/labs/iac/aurora-infra`:

```hcl
run "prefijo_por_defecto_es_aurora_dev" {
  command = plan
  assert {
    condition     = output.prefijo_activo == "aurora-dev"
    error_message = "El prefijo esperado era aurora-dev"
  }
}

run "rechaza_entorno_invalido" {
  command = plan
  variables {
    entorno = "invalido"
  }
  expect_failures = [var.entorno]
}
```

Ejecuta en tu terminal dentro de `~/labs/iac/aurora-infra`:

```bash
test -f tests/aurora.tftest.hcl && echo "Pruebas nativas IaC listas"
```

Con `command = plan`, estas pruebas corren en milisegundos verificando tanto el camino feliz como el rechazo de entornos inválidos.

> **Salida esperada:**
> ```text
> Pruebas nativas IaC listas
> ```

> **Trampa común:** Probar solo en producción sin pruebas de plan ni escáner de seguridad en CI.

> **Si algo falla:**
> - **En OpenTofu/Terraform:** Ejecuta `tofu test` o `terraform test` dentro de `~/labs/iac/aurora-infra`.

> **Dudas frecuentes:**
> - *¿Qué es Policy as Code (OPA / Sentinel)?* Reglas corporativas ejecutadas sobre el `tfplan.json` (ej. «ningún recurso en `dev` puede costar más de $100/mes»).

#### Ejercicio verificable 3
En un archivo `.tftest.hcl`, ¿qué atributo usas para verificar que una variable con valor inválido es rechazada correctamente por su bloque `validation`?

**Respuesta esperada:** expect_failures = [var.<nombre>]

</details>

> **Hacia dónde vamos:** Ya tienes listo *Pruebas automatizadas IaC, bloques moved/import y escaneo de seguridad en aurora-infra* dentro de `~/labs/iac/aurora-infra`. En el [Módulo 8: Proyecto final IaC](/curso/iac/8) continuaremos sobre estos mismos archivos para avanzar a **Proyecto final master IaC: plataforma completa Tienda Aurora validada y auditable**.
