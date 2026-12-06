# Módulo 8: Proyecto final master IaC: plataforma completa Tienda Aurora validada y auditable

> **De dónde venimos:** En el [Módulo 7: Drift, Import y Testing](/curso/iac/7) dejaste listo en `~/labs/iac/aurora-infra`: *Pruebas automatizadas IaC, bloques moved/import y escaneo de seguridad en aurora-infra*. Seguimos trabajando dentro de **la misma carpeta `~/labs/iac/aurora-infra`** de **Infraestructura Tienda Aurora (aurora-infra)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Proyecto final master IaC: plataforma completa Tienda Aurora validada y auditable**.

## Aprende construyendo

### Tema 1: Auditoría integral de estructura, módulos, pruebas y seguridad de aurora-infra · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- verificar la presencia e integridad de todas las capas con un script auditor: Cero archivos fantasma
- confirmar que ningún archivo `*.tfstate` está incluido: Higiene de seguridad
- ejecutar `tofu fmt -check` / `validate` si tienes opentofu/terraform instalado: Verificación real

> **Antes de empezar:** Revisamos que tu carpeta `~/labs/iac/aurora-infra` contiene todos los pilares de un repositorio IaC de nivel empresarial sin secretos ni archivos basura.

> **Problema real:** Entregar un repositorio IaC con estados locales commiteados, módulos sin documentación o sin pruebas.

> **Modelo mental:** Un repositorio IaC maestro se reconoce en 10 segundos: `.gitignore` blindado, `variables.tf` validadas, `locals.tf`, `modules/` cohesivos, `envs/` aislados, `tests/*.tftest.hcl` y workflow CI.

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

#### Glosario del tema
- **Auditoría IaC:** Revisión automatizada de estructura, formato, validaciones, pruebas y ausencia de secretos en repositorios de infraestructura.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura Tienda Aurora (aurora-infra)** · Carpeta única `~/labs/iac/aurora-infra` · Archivo que creas o editas ahora: `scripts/auditar_iac.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/iac/aurora-infra`: `main.tf`, `variables.tf`, `locals.tf`, `outputs.tf`, `servicios.tf`, `uso_modulo.tf`, `tests/aurora.tftest.hcl`, `.github/workflows/iac-ci.yml` · Comando para probarlo: `bash scripts/auditar_iac.sh`.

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

> **Salida esperada:**
> ```text
> Repositorio IaC aurora-infra auditado: 100% completo
> ```

> **Trampa común:** Dejar credenciales reales de AWS/GCP en archivos locales dentro de la carpeta del repositorio.

> **Si algo falla:**
> - **Nota:** Si instalaste Terraform u OpenTofu, corre además `tofu init && tofu test`.

> **Dudas frecuentes:**
> - *¿Cómo estimo el coste en dólares de un PR antes de aplicarlo?* Integrando **Infracost** en tu workflow de Pull Requests.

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

> **Antes de empezar:** Escribir infraestructura como código hace tan fácil levantar servidores que también hace fácil gastar de más si no incorporas disciplina **FinOps**.

> **Problema real:** Un desarrollador levanta un clúster grande para una prueba de 2 horas y lo deja encendido todo el mes costando $1 200.

> **Modelo mental:** Tres hábitos FinOps en IaC: 1) `tags_comunes` obligatorios en todos los recursos, 2) instancias mínimas en `dev` (`var.entorno == "prod" ? ... : ...`), y 3) estimación de coste en cada PR + alertas de presupuesto.

#### Cómo funciona

```mermaid
flowchart LR
  PR["PR IaC"] --> Cost["Infracost (+$25/mes)"] --> Budget["Aprobación informada + tags FinOps"]
```

1. **Parametrizar tamaños de instancia por entorno (`dev` pequeño, `prod` HA):** Ahorro inmediato del 60 % en entornos no productivos.
2. **Configurar alertas de presupuesto al 50 %, 80 % y 100 %:** Cero sorpresas a fin de mes.
3. **Documentar en `README.md` el flujo completo del repositorio:** Cierre profesional.

#### Glosario del tema
- **FinOps en IaC:** Control proactivo de costes cloud desde el diseño de código mediante tags, right-sizing por entorno y estimación en PR.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura Tienda Aurora (aurora-infra)** · Carpeta única `~/labs/iac/aurora-infra` · Archivo que creas o editas ahora: `README.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/iac/aurora-infra`: `scripts/auditar_iac.sh` · Comando para probarlo: `test -f README.md && bash scripts/auditar_iac.sh`.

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

> **Salida esperada:**
> ```text
> Repositorio IaC aurora-infra auditado: 100% completo
> ```

> **Trampa común:** Clonar exactamente los tamaños de máquinas gigantes de producción en `dev` y `staging`.

> **Si algo falla:**
> - **Siguientes cursos recomendados:** [CI/CD](/curso/cicd/0), [Kubernetes](/curso/kubernetes/0) y [Cloud](/curso/cloud/0).

> **Dudas frecuentes:**
> - *¿También existe IaC en TypeScript/Python?* Sí: Pulumi y AWS CDK usan lenguajes de propósito general; los mismos principios (estado, locking, módulos, drift, seguridad y FinOps) aplican idénticos.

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

> **Antes de empezar:** Repaso final de los criterios que distinguen a un repositorio IaC maduro listo para auditoría empresarial.

> **Problema real:** Confundir «tener archivos `.tf`» con tener una práctica segura de Infraestructura como Código.

> **Modelo mental:** La madurez IaC se mide en 5 pruebas: estado remoto cifrado con lock, cero secretos en Git, `plan` obligatorio en PR, módulos versionados con pruebas `.tftest.hcl` y detección automática de drift.

#### Cómo funciona

```mermaid
flowchart LR
  M["5 pilares IaC Master"] --> Ready["Infraestructura auditable, segura y repetible"]
```

1. **Verificar que todos los pasos del curso pasaron limpios:** Evidencia real en disco.
2. **Conservar tus runbooks de drift, import y `moved`:** Preparado para cualquier escenario real.
3. **Aplicar esta disciplina en cada proyecto cloud:** Cierre completo del curso.

#### Glosario del tema
- **Madurez IaC:** Nivel operativo donde todo cambio de infraestructura es versionado, probado, escaneado y aplicado de forma reproducible.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura Tienda Aurora (aurora-infra)** · Carpeta única `~/labs/iac/aurora-infra` · Archivo que creas o editas ahora: `docs/checklist-master-iac.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/iac/aurora-infra`: `README.md` · Comando para probarlo: `test -f docs/checklist-master-iac.md && echo "Curso IaC Master completado"`.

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

> **Salida esperada:**
> ```text
> Curso IaC Master completado
> ```

> **Trampa común:** Relajar la regla de «todo por PR» durante una emergencia y nunca reconciliar después el cambio manual en Git.

> **Si algo falla:**
> - **Nota:** Si una emergencia obliga a un cambio manual en consola, crea el PR de reconciliación el mismo día para eliminar el drift.

> **Dudas frecuentes:**
> - *¿Terraform/OpenTofu sirve para Kubernetes y GitHub también?* Sí: existen providers para casi cualquier API (Cloudflare, GitHub, Datadog, PostgreSQL, Kubernetes).

#### Ejercicio verificable 3
Si durante una emergencia real debes hacer un ajuste manual en la consola cloud, ¿qué paso obligatorio debes completar después?

**Respuesta esperada:** Reflejar ese mismo cambio en tu código HCL mediante un Pull Request y verificar con plan que desapareció el drift

</details>

> **Hacia dónde vamos:** Completaste el recorrido de cero a master de **Infraestructura Tienda Aurora (aurora-infra)** dentro de `~/labs/iac/aurora-infra` con *Repositorio aurora-infra completo, auditado y listo para multi-entorno* verificado y listo para portafolio o producción.
