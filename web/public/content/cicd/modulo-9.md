# Módulo 9: Proyecto final master CI/CD: auditoría y verificación integral de aurora-ci

> **De dónde venimos:** En el [Módulo 8: Métricas DORA y Optimización](/curso/cicd/8) dejaste listo en `~/labs/cicd/aurora-ci`: *Análisis de métricas DORA y plan de optimización de pipelines*. Seguimos trabajando dentro de **la misma carpeta `~/labs/cicd/aurora-ci`** de **Pipeline Tienda Aurora (aurora-ci)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Proyecto final master CI/CD: auditoría y verificación integral de aurora-ci**.

## Aprende construyendo

### Tema 1: Ejecutar la tubería local completa de extremo a extremo (calidad -> secretos -> empaquetado -> smoke) · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- encadenar todos tus scripts reales construidos durante el curso: Cero archivos fantasma
- validar controles de seguridad presentes en `ci.yml`, `cd.yml` y `reusable-node.yml`: Auditoría objetiva
- ejecutar y confirmar salida `0` en verde: Evidencia real ejecutable

> **Antes de empezar:** Integramos en un único script maestro `scripts/auditar_cicd_master.sh` todas las etapas reales que creaste paso a paso en `~/labs/cicd/aurora-ci`.

> **Problema real:** Tener scripts y workflows desconectados que nunca se probaron en cadena completa.

> **Modelo mental:** Tu script maestro simula el ciclo completo de CI/CD en segundos: lint + tests -> cobertura -> escaneo de secretos -> empaquetado SHA-256 -> smoke test -> verificación de workflows.

#### Cómo funciona

```mermaid
flowchart LR
  S1["1. Calidad + Cobertura"] --> S2["2. Secretos"] --> S3["3. Empaquetar SHA-256"] --> S4["4. Smoke + Workflows"]
```

1. **Encadenar todos tus scripts reales construidos durante el curso:** Cero archivos fantasma.
2. **Validar controles de seguridad presentes en `ci.yml`, `cd.yml` y `reusable-node.yml`:** Auditoría objetiva.
3. **Ejecutar y confirmar salida `0` en verde:** Evidencia real ejecutable.

#### Glosario del tema
- **Verificación integral:** Ejecución encadenada de todas las puertas de calidad, seguridad, empaquetado y humo de un pipeline.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline Tienda Aurora (aurora-ci)** · Carpeta única `~/labs/cicd/aurora-ci` · Archivo que creas o editas ahora: `scripts/auditar_cicd_master.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/cicd/aurora-ci`: `scripts/puerta_calidad.sh`, `scripts/cobertura.sh`, `scripts/check_secretos.sh`, `scripts/empaquetar.sh`, `scripts/smoke_deploy.sh`, `.github/workflows/ci.yml`, `.github/workflows/cd.yml`, `.github/workflows/reusable-node.yml` · Comando para probarlo: `bash scripts/auditar_cicd_master.sh`.

Asegúrate de estar dentro de `~/labs/cicd/aurora-ci` y crea o actualiza `scripts/auditar_cicd_master.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
bash scripts/puerta_calidad.sh
bash scripts/cobertura.sh
bash scripts/check_secretos.sh
bash scripts/empaquetar.sh
bash scripts/smoke_deploy.sh
grep -q "permissions:" .github/workflows/ci.yml
grep -q "id-token: write" .github/workflows/cd.yml
grep -q "workflow_call:" .github/workflows/reusable-node.yml
echo "=== PROYECTO MASTER CI/CD AURORA-CI: 100% VERDE ==="
```

Ejecuta en tu terminal dentro de `~/labs/cicd/aurora-ci`:

```bash
bash scripts/auditar_cicd_master.sh
```

Acabas de verificar en una sola ejecución real toda la cadena de CI/CD que diseñaste desde el Módulo 0.

> **Salida esperada:**
> ```text
> === PROYECTO MASTER CI/CD AURORA-CI: 100% VERDE ===
> ```

> **Trampa común:** Omitir la verificación de los workflows al final o dejar secretos temporales en `dist/`.

> **Si algo falla:**
> - **Nota:** Añade `dist/` a `.gitignore` si conviertes `aurora-ci` en repositorio Git.

> **Dudas frecuentes:**
> - *¿Puedo conectar esto a un repo real de GitHub hoy mismo?* Sí: haz `git init`, sube a GitHub y verás `Aurora CI` corriendo en verde al instante.

#### Ejercicio verificable 1
¿Qué 5 etapas encadena `scripts/auditar_cicd_master.sh` para simular un pipeline profesional completo?

**Respuesta esperada:** Puerta de calidad (lint+tests), cobertura, escaneo de secretos, empaquetado con SHA-256 y smoke test + auditoría de workflows

</details>

### Tema 2: Documentación de portafolio README.md y mapa de workflows · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir `readme.md` resumiendo `ci.yml`, `cd.yml`, `matrix.yml` y `reusable-node.yml`: Mapa limpio
- ejecutar `bash scripts/auditar_cicd_master.sh` tras redactar la doc: Verificación final limpia
- cerrar con criterios claros de promoción a producción: Listo para cualquier equipo

> **Antes de empezar:** Documenta claramente en `README.md` el propósito de cada workflow y cómo cualquier ingeniero puede validar cambios antes de abrir un PR.

> **Problema real:** Un proyecto con buenos pipelines pero sin explicación dificulta el onboarding de nuevos miembros.

> **Modelo mental:** Un `README.md` claro muestra la arquitectura CI/CD, los comandos locales y los enlaces a tus guías de OIDC, Canary y DORA.

#### Cómo funciona

```mermaid
flowchart LR
  Repo["~/labs/cicd/aurora-ci"] --> Doc["README.md + Workflows + Docs"]
```

1. **Escribir `README.md` resumiendo `ci.yml`, `cd.yml`, `matrix.yml` y `reusable-node.yml`:** Mapa limpio.
2. **Ejecutar `bash scripts/auditar_cicd_master.sh` tras redactar la doc:** Verificación final limpia.
3. **Cerrar con criterios claros de promoción a producción:** Listo para cualquier equipo.

#### Glosario del tema
- **Onboarding técnico:** Documentación concisa que permite a una persona nueva entender y ejecutar las puertas de calidad en minutos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline Tienda Aurora (aurora-ci)** · Carpeta única `~/labs/cicd/aurora-ci` · Archivo que creas o editas ahora: `README.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/cicd/aurora-ci`: `scripts/auditar_cicd_master.sh` · Comando para probarlo: `test -f README.md && bash scripts/auditar_cicd_master.sh`.

Asegúrate de estar dentro de `~/labs/cicd/aurora-ci` y crea o actualiza `README.md`:

```markdown
# Tienda Aurora CI/CD (aurora-ci)
- **Verificación integral local:** `bash scripts/auditar_cicd_master.sh`
- **Workflows:** `ci.yml` (PR rápido), `matrix.yml` (Node 20/22), `reusable-node.yml` (plantilla), `cd.yml` (Staging + Prod con OIDC).
- **Guías de operación:** carpeta `docs/` (DevSecOps, OIDC, Canary, Feature Flags, DORA).
```

Ejecuta en tu terminal dentro de `~/labs/cicd/aurora-ci`:

```bash
test -f README.md && bash scripts/auditar_cicd_master.sh
```

Todo verificado en verde y documentado con claridad profesional.

> **Salida esperada:**
> ```text
> === PROYECTO MASTER CI/CD AURORA-CI: 100% VERDE ===
> ```

> **Trampa común:** Dejar instrucciones desactualizadas en el README que ya no coinciden con los scripts reales.

> **Si algo falla:**
> - **Siguientes cursos recomendados:** [Observabilidad](/curso/observabilidad/0), [Kubernetes](/curso/kubernetes/0) y [Seguridad](/curso/seguridad/0).

> **Dudas frecuentes:**
> - *¿Ya dominas CI/CD de cero a master?* Sí: desde tu primera prueba hasta DevSecOps, OIDC, Canary, workflows reutilizables, monorepos y métricas DORA.

#### Ejercicio verificable 2
¿Qué hace que el pipeline de `aurora-ci` sea fácil de mantener y auditar a largo plazo?

**Respuesta esperada:** Permisos mínimos, lógica en scripts probables localmente, workflows reutilizables versionados, OIDC sin llaves y documentación ejecutable

</details>

### Tema 3: Cierre y prueba mental de incidente en producción (Rollback + Postmortem) · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- priorizar siempre restaurar el servicio (rollback/flag) antes de investigar la causa: Reduce el MTTR a minutos
- convertir cada incidente en una nueva prueba o regla automática en ci: El pipeline se vuelve más fuerte tras cada fallo
- confirmar estado final limpio de `aurora-ci`: Curso completado al 100 %

> **Antes de empezar:** El toque final de un ingeniero master de CI/CD es mantener la calma cuando un despliegue falla: detectar, mitigar rápido y mejorar el pipeline para que nunca vuelva a ocurrir.

> **Problema real:** Ante un fallo post-despliegue se pierde tiempo buscando culpables o improvisando parches en caliente en el servidor.

> **Modelo mental:** Flujo maestro: 1) Alerta SLO/smoke detecta -> 2) Apagar Feature Flag o Rollback al digest SHA anterior -> 3) Añadir el test de regresión que faltaba en `ci.yml` -> 4) Desplegar la corrección por la vía normal.

#### Cómo funciona

```mermaid
flowchart LR
  F["Fallo en prod"] --> Mit["1. Flag OFF / Rollback SHA"] --> Test["2. Agregar test en ci.yml"] --> Fix["3. Nuevo despliegue normal"]
```

1. **Priorizar siempre restaurar el servicio (rollback/flag) antes de investigar la causa:** Reduce el MTTR a minutos.
2. **Convertir cada incidente en una nueva prueba o regla automática en CI:** El pipeline se vuelve más fuerte tras cada fallo.
3. **Confirmar estado final limpio de `aurora-ci`:** Curso completado al 100 %.

#### Glosario del tema
- **Hotfix disciplinado:** Arreglo urgente que igualmente pasa por CI rápido (sin saltarse pruebas) después de haber mitigado el impacto con rollback o flag.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline Tienda Aurora (aurora-ci)** · Carpeta única `~/labs/cicd/aurora-ci` · Archivo que creas o editas ahora: `docs/runbook-incidente-cd.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/cicd/aurora-ci`: `README.md` · Comando para probarlo: `test -f docs/runbook-incidente-cd.md && echo "Curso CI/CD Master completado"`.

Asegúrate de estar dentro de `~/labs/cicd/aurora-ci` y crea o actualiza `docs/runbook-incidente-cd.md`:

```markdown
# Runbook ante despliegue fallido
1. Mitigar de inmediato: apagar Feature Flag o revertir al tag `sha-...` anterior.
2. Capturar logs/trazas del fallo antes de limpiar.
3. Escribir la prueba unitaria/contrato que reproduzca el bug y pasarla por `ci.yml`.
4. Desplegar la corrección por el flujo estándar de CD.
```

Ejecuta en tu terminal dentro de `~/labs/cicd/aurora-ci`:

```bash
test -f docs/runbook-incidente-cd.md && echo "Curso CI/CD Master completado"
```

Cierras con dominio técnico y criterio operativo completo de entrega continua moderna.

> **Salida esperada:**
> ```text
> Curso CI/CD Master completado
> ```

> **Trampa común:** Saltarse el pipeline de CI «porque es un hotfix urgente» y meter un segundo bug encima del primero.

> **Si algo falla:**
> - **Nota:** Si tu CI tarda <3 minutos, nunca tendrás la tentación de saltártelo durante una emergencia.

> **Dudas frecuentes:**
> - *¿Por qué CI rápido es una medida de seguridad?* Porque permite aplicar hotfixes verificados en minutos sin atajos peligrosos.

#### Ejercicio verificable 3
Después de mitigar un fallo en producción haciendo rollback al tag SHA anterior, ¿cuál es el paso más valioso para tu pipeline CI?

**Respuesta esperada:** Agregar la prueba automatizada que reproduce ese bug para garantizar que el pipeline bloquee esa regresión para siempre

</details>

> **Hacia dónde vamos:** Completaste el recorrido de cero a master de **Pipeline Tienda Aurora (aurora-ci)** dentro de `~/labs/cicd/aurora-ci` con *Suite maestra scripts/auditar_cicd_master.sh verificando todo el ciclo CI/CD en aurora-ci* verificado y listo para portafolio o producción.
