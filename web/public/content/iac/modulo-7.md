# Módulo 7: Operación avanzada: Drift Detection, Import, refactor seguro (moved) y testing IaC

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Operación avanzada: Drift Detection, Import, refactor seguro (moved) y testing IaC**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Detectar deriva (Drift) y traer recursos legados con bloques import {}**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Operación avanzada: Drift Detection, Import, refactor seguro (moved) y testing IaC**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La Infraestructura como Código (IaC) sustituye clics manuales irreproducibles por definiciones versionables, revisables e **idempotentes** respaldadas por un archivo de estado (`state`). El ciclo `plan → review → apply` permite predecir exactamente qué recursos se crearán, modificarán o destruirán antes de tocar producción. En este módulo aplicas exactamente ese principio al trabajar con **Operación avanzada: Drift Detection, Import, refactor seguro (moved) y testing IaC**.

**Ficha conceptual (las 5 preguntas clave para Operación avanzada: Drift Detection, Import, refactor seguro (moved) y testing IaC):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Operación avanzada: Drift Detection, Import, refactor seguro (moved) y testing IaC** dentro de `iac`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Operación avanzada: Drift Detection, Import, refactor seguro (moved) y testing IaC** en proyectos de iac. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `iac`. |
| **Por qué se aplica aquí** | Porque dominar **Operación avanzada: Drift Detection, Import, refactor seguro (moved) y testing IaC** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Operación avanzada: Drift Detection, Import, refactor seguro (moved) y testing IaC**. |


### Tema 1: Detectar deriva (Drift) y traer recursos legados con bloques import {} · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- programar detección diaria de drift (`plan -detailed-exitcode`): Exit `0` = limpio, `1` = error, `2` = drift detectado
- usar bloques declarativos `import {}` (terraform 1.5+ / opentofu 1.7+) en vez del comando imperativo viejo: Revisable en Pull Requests
- usar `-generate-config-out=generado.tf` para autogenerar el esqueleto hcl de recursos legados: Ahorra horas de transcripción manual

**Problema real:** Ejecutar un `apply` ciego sobrescribe un arreglo de emergencia, o recrear un bucket legado borra datos.

**Modelo mental:** Un cron diario de `plan -detailed-exitcode` detecta drift automáticamente (código `2` = hay cambios manuales); y el bloque declarativo **`import { to = ...; id = ... }`** adopta un recurso existente en tu código sin recrearlo.

#### Cómo funciona

```mermaid
flowchart LR
  Cron["Plan nocturno (-detailed-exitcode)"] -->|"Exit 2"| Alert["Alerta Drift detectado"]
  Old["Recurso legado"] -->|"import { to, id }"| State["Adoptado en IaC sin downtime"]
```

1. **Programar detección diaria de drift (`plan -detailed-exitcode`):** Exit `0` = limpio, `1` = error, `2` = drift detectado.
2. **Usar bloques declarativos `import {}` (Terraform 1.5+ / OpenTofu 1.7+) en vez del comando imperativo viejo:** Revisable en Pull Requests.
3. **Usar `-generate-config-out=generado.tf` para autogenerar el esqueleto HCL de recursos legados:** Ahorra horas de transcripción manual.

#### Conceptos clave
- **Drift (deriva):** Diferencia entre el estado deseado en Git y la configuración real en la nube causada por cambios manuales externos.
- **Bloque `import {}`:** Bloque declarativo para incorporar recursos cloud ya existentes al estado de IaC sin recrearlos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Guia drift e import lista
```

> **Trampa común:** Importar un recurso y correr `apply` sin revisar si el `plan` propone reemplazarlo (`-/+`) por alguna diferencia en el HCL.

**Si algo falla:**
- **Objetivo al importar:** Ajustar el HCL hasta que `terraform plan` muestre `No changes` (solo importación limpia).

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

**Problema real:** Un simple refactor para ordenar carpetas intenta destruir la base de datos de producción.

**Modelo mental:** El bloque **`moved { from = ...; to = ... }`** le avisa declarativamente a Terraform: «es exactamente el mismo recurso físico, solo cambió su dirección en el código; actualiza la etiqueta en el estado sin tocar la nube».

#### Cómo funciona

```mermaid
flowchart LR
  Old["from = local_file.viejo"] -->|"moved {}"| New["to = module.app.local_file.nuevo (0 downtime)"]
```

1. **Usar siempre `moved {}` en Git en lugar de `terraform state mv` manual:** Revisable en PR y automático en CI para dev, staging y prod.
2. **Confirmar en `terraform plan` el mensaje `# ... has moved to ...` con `0 to destroy`:** Refactor 100 % seguro.
3. **Conservar el bloque `moved` hasta que todos los entornos hayan aplicado:** Luego puedes limpiarlo.

#### Conceptos clave
- **Bloque `moved {}`:** Declaración que registra un cambio de nombre o traslado a módulo de un recurso en el estado sin destruirlo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Guia moved lista
```

> **Trampa común:** Renombrar recursos o moverlos a un módulo nuevo y aprobar el `plan` sin fijarse en `1 to destroy`.

**Si algo falla:**
- **Nota:** También funciona para migrar de `count` (`recurso[0]`) hacia `for_each` (`recurso["catalogo"]`) sin caídas.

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

**Problema real:** Un PR abre un puerto `0.0.0.0/0` o rompe una expresión `for` y solo se descubre tras aprobar el despliegue.

**Modelo mental:** Tres capas rápidas de calidad en CI: **1. `tflint`** (errores específicos del proveedor), **2. `trivy config` / `checkov`** (políticas de seguridad CIS/OWASP) y **3. `terraform test`** (`tests/*.tftest.hcl`) con `assert {}`.

#### Cómo funciona

```mermaid
flowchart LR
  HCL["*.tf"] --> L["tflint"] --> S["trivy config / checkov"] --> T["tests/aurora.tftest.hcl"]
```

1. **Escribir `tests/aurora.tftest.hcl` verificando `output.prefijo_activo` y validaciones de entrada:** Pruebas nativas en HCL sin librerías externas.
2. **Probar también casos que DEBEN fallar con `expect_failures = [var.entorno]`:** Verifica que tus validaciones protegen de verdad.
3. **Integrar `trivy config .` en el workflow CI:** Bloquea malas configuraciones de seguridad antes del merge.

#### Conceptos clave
- **`terraform test` / `tofu test`:** Framework nativo de pruebas en archivos `.tftest.hcl` con `command = plan|apply` y bloques `assert`.
- **`expect_failures`:** Declara que una prueba debe fallar explícitamente en una validación específica para pasar en verde.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Pruebas nativas IaC listas
```

**Trampa común:** Probar solo en producción sin pruebas de plan ni escáner de seguridad en CI.

**Si algo falla:**
- **En OpenTofu/Terraform:** Ejecuta `tofu test` o `terraform test` dentro de `~/labs/iac/aurora-infra`.

#### Ejercicio verificable 3
En un archivo `.tftest.hcl`, ¿qué atributo usas para verificar que una variable con valor inválido es rechazada correctamente por su bloque `validation`?

**Respuesta esperada:** expect_failures = [var.<nombre>]

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Detectar deriva (Drift) y traer recursos legados con bloques import {}**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Operación avanzada: Drift Detection, Import, refactor seguro (moved) y testing IaC** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
El archivo `terraform.tfstate` se guarda solo en el portátil de un ingeniero o se sube al repositorio Git exponiendo secretos de infraestructura.

#### Procedimiento recomendado antes de programar (Operación avanzada: Drift Detection, Import, refactor seguro (moved) y testing IaC)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Operación avanzada: Drift Detection, Import, refactor seguro (moved) y testing IaC** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Operación avanzada: Drift Detection, Import, refactor seguro (moved) y testing IaC** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La Infraestructura como Código (IaC) mantiene un archivo de estado (`state`) para calcular el *diff* declarativo (`plan` → `apply`), garantizando idempotencia: ejecutar el mismo código múltiples veces converge al mismo estado sin duplicar recursos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta `terraform plan` tras aplicar y confirma `No changes. Infrastructure is up-to-date`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Operación avanzada: Drift Detection, Import, refactor seguro (moved) y testing IaC** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Operación avanzada: Drift Detection, Import, refactor seguro (moved) y testing IaC** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La Infraestructura como Código (IaC) mantiene un archivo de estado (`state`) para calcular el *diff* declarativo (`plan` → `apply`), garantizando idempotencia: ejecutar el mismo código múltiples veces converge al mismo estado sin duplicar recursos.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta `terraform plan` tras aplicar y confirma `No changes. Infrastructure is up-to-date`.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Operación avanzada: Drift Detection, Import, refactor seguro (moved) y testing IaC** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Operación avanzada: Drift Detection, Import, refactor seguro (moved) y testing IaC** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La Infraestructura como Código (IaC) mantiene un archivo de estado (`state`) para calcular el *diff* declarativo (`plan` → `apply`), garantizando idempotencia: ejecutar el mismo código múltiples veces converge al mismo estado sin duplicar recursos.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta `terraform plan` tras aplicar y confirma `No changes. Infrastructure is up-to-date`.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 6](/curso/iac/6) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 8](/curso/iac/8).
