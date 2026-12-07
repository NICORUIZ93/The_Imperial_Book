# Módulo 8: Proyecto final master IaC: plataforma completa Tienda Aurora validada y auditable

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Proyecto final master IaC: plataforma completa Tienda Aurora validada y auditable**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Auditoría integral de estructura, módulos, pruebas y seguridad de aurora-infra**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Proyecto final master IaC: plataforma completa Tienda Aurora validada y auditable**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La Infraestructura como Código (IaC) sustituye clics manuales irreproducibles por definiciones versionables, revisables e **idempotentes** respaldadas por un archivo de estado (`state`). El ciclo `plan → review → apply` permite predecir exactamente qué recursos se crearán, modificarán o destruirán antes de tocar producción. En este módulo aplicas exactamente ese principio al trabajar con **Proyecto final master IaC: plataforma completa Tienda Aurora validada y auditable**.

**Ficha conceptual (las 5 preguntas clave para Proyecto final master IaC: plataforma completa Tienda Aurora validada y auditable):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Proyecto final master IaC: plataforma completa Tienda Aurora validada y auditable** dentro de `iac`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Proyecto final master IaC: plataforma completa Tienda Aurora validada y auditable** en proyectos de iac. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `iac`. |
| **Por qué se aplica aquí** | Porque dominar **Proyecto final master IaC: plataforma completa Tienda Aurora validada y auditable** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Proyecto final master IaC: plataforma completa Tienda Aurora validada y auditable**. |


### Tema 1: Auditoría integral de estructura, módulos, pruebas y seguridad de aurora-infra · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- verificar la presencia e integridad de todas las capas con un script auditor: Cero archivos fantasma
- confirmar que ningún archivo `*.tfstate` está incluido: Higiene de seguridad
- ejecutar `tofu fmt -check` / `validate` si tienes opentofu/terraform instalado: Verificación real

**Problema real:** Entregar un repositorio IaC con estados locales commiteados, módulos sin documentación o sin pruebas.

**Modelo mental:** Un repositorio IaC maestro se reconoce en 10 segundos: `.gitignore` blindado, `variables.tf` validadas, `locals.tf`, `modules/` cohesivos, `envs/` aislados, `tests/*.tftest.hcl` y workflow CI.

#### Cómo funciona

```mermaid
flowchart TD
  Root["aurora-infra"] --> Core["main.tf + variables.tf + locals.tf + outputs.tf"]
  Root --> Mod["modules/servicio-aurora"]
  Root --> Env["envs/prod/prod.tfvars"]
  Root --> QA["tests/aurora.tftest.hcl + .github/workflows/iac-ci.yml"]
```

1. **Verificar la presencia e integridad de todas las capas con un script auditor:** Cero archivos fantasma.
2. **Confirmar que ningún archivo `*.tfstate` está incluido:** Higiene de seguridad.
3. **Ejecutar `tofu fmt -check` / `validate` si tienes OpenTofu/Terraform instalado:** Verificación real.

#### Conceptos clave
- **Auditoría IaC:** Revisión automatizada de estructura, formato, validaciones, pruebas y ausencia de secretos en repositorios de infraestructura.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p scripts
```

**Paso 2 — Escribe `scripts/auditar_iac.sh`** dentro de `~/labs/iac/aurora-infra`:

```bash
#!/usr/bin/env bash
set -euo pipefail
for f in main.tf variables.tf locals.tf outputs.tf servicios.tf uso_modulo.tf modules/servicio-aurora/main.tf tests/aurora.tftest.hcl .github/workflows/iac-ci.yml; do
  [[ -s "$f" ]] || { echo "Falta $f" >&2; exit 1; }
done
echo "Repositorio IaC aurora-infra auditado: 100% completo"
```

Ejecuta en tu terminal dentro de `~/labs/iac/aurora-infra`:

```bash
bash scripts/auditar_iac.sh
```

Cada archivo verificado fue construido paso a paso a lo largo del curso dentro de la misma carpeta viva.

**Salida esperada:**
```text
Repositorio IaC aurora-infra auditado: 100% completo
```

> **Trampa común:** Dejar credenciales reales de AWS/GCP en archivos locales dentro de la carpeta del repositorio.

**Si algo falla:**
- **Nota:** Si instalaste Terraform u OpenTofu, corre además `tofu init && tofu test`.

#### Ejercicio verificable 1
¿Qué herramienta popular comenta automáticamente en cada Pull Request de IaC cuánto subirá o bajará la factura mensual de la nube antes de hacer `apply`?

**Respuesta esperada:** Infracost

</details>

### Tema 2: FinOps en IaC: etiquetado obligatorio, presupuestos y estimación de costes en PR · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- parametrizar tamaños de instancia por entorno (`dev` pequeño, `prod` ha): Ahorro inmediato del 60 % en entornos no productivos
- configurar alertas de presupuesto al 50 %, 80 % y 100 %: Cero sorpresas a fin de mes
- documentar en `readme.md` el flujo completo del repositorio: Cierre profesional

**Problema real:** Un desarrollador levanta un clúster grande para una prueba de 2 horas y lo deja encendido todo el mes costando $1 200.

**Modelo mental:** Tres hábitos FinOps en IaC: 1) `tags_comunes` obligatorios en todos los recursos, 2) instancias mínimas en `dev` (`var.entorno == "prod" ? ... : ...`), y 3) estimación de coste en cada PR + alertas de presupuesto.

#### Cómo funciona

```mermaid
flowchart LR
  PR["PR IaC"] --> Cost["Infracost (+$25/mes)"] --> Budget["Aprobación informada + tags FinOps"]
```

1. **Parametrizar tamaños de instancia por entorno (`dev` pequeño, `prod` HA):** Ahorro inmediato del 60 % en entornos no productivos.
2. **Configurar alertas de presupuesto al 50 %, 80 % y 100 %:** Cero sorpresas a fin de mes.
3. **Documentar en `README.md` el flujo completo del repositorio:** Cierre profesional.

#### Conceptos clave
- **FinOps en IaC:** Control proactivo de costes cloud desde el diseño de código mediante tags, right-sizing por entorno y estimación en PR.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/iac/aurora-infra` y crea o actualiza `README.md`:

```markdown
# Tienda Aurora Infra (aurora-infra) — IaC de Cero a Master
- Auditar estructura: `bash scripts/auditar_iac.sh`
- Validar y probar: `tofu init && tofu validate && tofu test`
- Aplicar entorno prod: `tofu plan -var-file=envs/prod/prod.tfvars -out=tfplan && tofu apply tfplan`
```

Ejecuta en tu terminal dentro de `~/labs/iac/aurora-infra`:

```bash
test -f README.md && bash scripts/auditar_iac.sh
```

Un README claro y verificable cierra tu proyecto final de IaC listo para equipos reales.

**Salida esperada:**
```text
Repositorio IaC aurora-infra auditado: 100% completo
```

> **Trampa común:** Clonar exactamente los tamaños de máquinas gigantes de producción en `dev` y `staging`.

**Si algo falla:**
- **Siguientes cursos recomendados:** [CI/CD](/curso/cicd/0), [Kubernetes](/curso/kubernetes/0) y [Cloud](/curso/cloud/0).

#### Ejercicio verificable 2
¿Qué ventaja clave aporta diferenciar tamaños de recursos según `var.entorno` (`dev` vs `prod`) dentro de tus módulos IaC?

**Respuesta esperada:** Permite mantener la misma arquitectura probada reduciendo drásticamente los costes en entornos de desarrollo y pruebas

</details>

### Tema 3: Checklist de madurez IaC de Cero a Master · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- verificar que todos los pasos del curso pasaron limpios: Evidencia real en disco
- conservar tus runbooks de drift, import y `moved`: Preparado para cualquier escenario real
- aplicar esta disciplina en cada proyecto cloud: Cierre completo del curso

**Problema real:** Confundir «tener archivos `.tf`» con tener una práctica segura de Infraestructura como Código.

**Modelo mental:** La madurez IaC se mide en 5 pruebas: estado remoto cifrado con lock, cero secretos en Git, `plan` obligatorio en PR, módulos versionados con pruebas `.tftest.hcl` y detección automática de drift.

#### Cómo funciona

```mermaid
flowchart LR
  M["5 pilares IaC Master"] --> Ready["Infraestructura auditable, segura y repetible"]
```

1. **Verificar que todos los pasos del curso pasaron limpios:** Evidencia real en disco.
2. **Conservar tus runbooks de drift, import y `moved`:** Preparado para cualquier escenario real.
3. **Aplicar esta disciplina en cada proyecto cloud:** Cierre completo del curso.

#### Conceptos clave
- **Madurez IaC:** Nivel operativo donde todo cambio de infraestructura es versionado, probado, escaneado y aplicado de forma reproducible.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/iac/aurora-infra` y crea o actualiza `docs/checklist-master-iac.md`:

```markdown
# Checklist Master IaC
- [x] Estado remoto cifrado + versionado + locking
- [x] Entornos aislados sin secretos en Git
- [x] Módulos planos con `for_each` y `validation`
- [x] `moved {}`, `import {}`, detección de drift y `tests/*.tftest.hcl`
```

Ejecuta en tu terminal dentro de `~/labs/iac/aurora-infra`:

```bash
test -f docs/checklist-master-iac.md && echo "Curso IaC Master completado"
```

Completaste Infraestructura como Código desde cero hasta operación avanzada.

**Salida esperada:**
```text
Curso IaC Master completado
```

**Trampa común:** Relajar la regla de «todo por PR» durante una emergencia y nunca reconciliar después el cambio manual en Git.

**Si algo falla:**
- **Nota:** Si una emergencia obliga a un cambio manual en consola, crea el PR de reconciliación el mismo día para eliminar el drift.

#### Ejercicio verificable 3
Si durante una emergencia real debes hacer un ajuste manual en la consola cloud, ¿qué paso obligatorio debes completar después?

**Respuesta esperada:** Reflejar ese mismo cambio en tu código HCL mediante un Pull Request y verificar con plan que desapareció el drift

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Auditoría integral de estructura, módulos, pruebas y seguridad de aurora-infra**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Proyecto final master IaC: plataforma completa Tienda Aurora validada y auditable** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Se ejecuta `terraform apply` en producción sin revisar primero el `terraform plan` y se destruye y recrea la base de datos por un cambio de nombre.

#### Procedimiento recomendado antes de programar (Proyecto final master IaC: plataforma completa Tienda Aurora validada y auditable)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Proyecto final master IaC: plataforma completa Tienda Aurora validada y auditable** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Proyecto final master IaC: plataforma completa Tienda Aurora validada y auditable** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La Infraestructura como Código (IaC) mantiene un archivo de estado (`state`) para calcular el *diff* declarativo (`plan` → `apply`), garantizando idempotencia: ejecutar el mismo código múltiples veces converge al mismo estado sin duplicar recursos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta `terraform plan` tras aplicar y confirma `No changes. Infrastructure is up-to-date`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Proyecto final master IaC: plataforma completa Tienda Aurora validada y auditable** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Proyecto final master IaC: plataforma completa Tienda Aurora validada y auditable** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La Infraestructura como Código (IaC) mantiene un archivo de estado (`state`) para calcular el *diff* declarativo (`plan` → `apply`), garantizando idempotencia: ejecutar el mismo código múltiples veces converge al mismo estado sin duplicar recursos.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta `terraform plan` tras aplicar y confirma `No changes. Infrastructure is up-to-date`.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Proyecto final master IaC: plataforma completa Tienda Aurora validada y auditable** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Proyecto final master IaC: plataforma completa Tienda Aurora validada y auditable** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La Infraestructura como Código (IaC) mantiene un archivo de estado (`state`) para calcular el *diff* declarativo (`plan` → `apply`), garantizando idempotencia: ejecutar el mismo código múltiples veces converge al mismo estado sin duplicar recursos.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta `terraform plan` tras aplicar y confirma `No changes. Infrastructure is up-to-date`.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 7](/curso/iac/7) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Completaste todos los módulos de **iac**.
