# Módulo 9: Proyecto final master CI/CD: auditoría y verificación integral de aurora-ci

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Proyecto final master CI/CD: auditoría y verificación integral de aurora-ci**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Ejecutar la tubería local completa de extremo a extremo (calidad -> secretos -> empaquetado -> smoke)**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Proyecto final master CI/CD: auditoría y verificación integral de aurora-ci**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Integración Continua (CI) y Entrega/Despliegue Continuo (CD) automatizan compilación, pruebas y empaquetado de artefactos **inmutables** ante cada cambio de código. El principio clave es «construir una sola vez, promover el mismo artefacto» entre entornos cambiando únicamente configuración externa e inyectando secretos de forma segura. En este módulo aplicas exactamente ese principio al trabajar con **Proyecto final master CI/CD: auditoría y verificación integral de aurora-ci**.

**Ficha conceptual (las 5 preguntas clave para Proyecto final master CI/CD: auditoría y verificación integral de aurora-ci):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Proyecto final master CI/CD: auditoría y verificación integral de aurora-ci** dentro de `cicd`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Proyecto final master CI/CD: auditoría y verificación integral de aurora-ci** en proyectos de cicd. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `cicd`. |
| **Por qué se aplica aquí** | Porque dominar **Proyecto final master CI/CD: auditoría y verificación integral de aurora-ci** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Proyecto final master CI/CD: auditoría y verificación integral de aurora-ci**. |


### Tema 1: Ejecutar la tubería local completa de extremo a extremo (calidad -> secretos -> empaquetado -> smoke) · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- encadenar todos tus scripts reales construidos durante el curso: Cero archivos fantasma
- validar controles de seguridad presentes en `ci.yml`, `cd.yml` y `reusable-node.yml`: Auditoría objetiva
- ejecutar y confirmar salida `0` en verde: Evidencia real ejecutable

**Problema real:** Tener scripts y workflows desconectados que nunca se probaron en cadena completa.

**Modelo mental:** Tu script maestro simula el ciclo completo de CI/CD en segundos: lint + tests -> cobertura -> escaneo de secretos -> empaquetado SHA-256 -> smoke test -> verificación de workflows.

#### Cómo funciona

```mermaid
flowchart LR
  S1["1. Calidad + Cobertura"] --> S2["2. Secretos"] --> S3["3. Empaquetar SHA-256"] --> S4["4. Smoke + Workflows"]
```

1. **Encadenar todos tus scripts reales construidos durante el curso:** Cero archivos fantasma.
2. **Validar controles de seguridad presentes en `ci.yml`, `cd.yml` y `reusable-node.yml`:** Auditoría objetiva.
3. **Ejecutar y confirmar salida `0` en verde:** Evidencia real ejecutable.

#### Conceptos clave
- **Verificación integral:** Ejecución encadenada de todas las puertas de calidad, seguridad, empaquetado y humo de un pipeline.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
=== PROYECTO MASTER CI/CD AURORA-CI: 100% VERDE ===
```

> **Trampa común:** Omitir la verificación de los workflows al final o dejar secretos temporales en `dist/`.

**Si algo falla:**
- **Nota:** Añade `dist/` a `.gitignore` si conviertes `aurora-ci` en repositorio Git.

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

**Problema real:** Un proyecto con buenos pipelines pero sin explicación dificulta el onboarding de nuevos miembros.

**Modelo mental:** Un `README.md` claro muestra la arquitectura CI/CD, los comandos locales y los enlaces a tus guías de OIDC, Canary y DORA.

#### Cómo funciona

```mermaid
flowchart LR
  Repo["~/labs/cicd/aurora-ci"] --> Doc["README.md + Workflows + Docs"]
```

1. **Escribir `README.md` resumiendo `ci.yml`, `cd.yml`, `matrix.yml` y `reusable-node.yml`:** Mapa limpio.
2. **Ejecutar `bash scripts/auditar_cicd_master.sh` tras redactar la doc:** Verificación final limpia.
3. **Cerrar con criterios claros de promoción a producción:** Listo para cualquier equipo.

#### Conceptos clave
- **Onboarding técnico:** Documentación concisa que permite a una persona nueva entender y ejecutar las puertas de calidad en minutos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
=== PROYECTO MASTER CI/CD AURORA-CI: 100% VERDE ===
```

> **Trampa común:** Dejar instrucciones desactualizadas en el README que ya no coinciden con los scripts reales.

**Si algo falla:**
- **Siguientes cursos recomendados:** [Observabilidad](/curso/observabilidad/0), [Kubernetes](/curso/kubernetes/0) y [Seguridad](/curso/seguridad/0).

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

**Problema real:** Ante un fallo post-despliegue se pierde tiempo buscando culpables o improvisando parches en caliente en el servidor.

**Modelo mental:** Flujo maestro: 1) Alerta SLO/smoke detecta -> 2) Apagar Feature Flag o Rollback al digest SHA anterior -> 3) Añadir el test de regresión que faltaba en `ci.yml` -> 4) Desplegar la corrección por la vía normal.

#### Cómo funciona

```mermaid
flowchart LR
  F["Fallo en prod"] --> Mit["1. Flag OFF / Rollback SHA"] --> Test["2. Agregar test en ci.yml"] --> Fix["3. Nuevo despliegue normal"]
```

1. **Priorizar siempre restaurar el servicio (rollback/flag) antes de investigar la causa:** Reduce el MTTR a minutos.
2. **Convertir cada incidente en una nueva prueba o regla automática en CI:** El pipeline se vuelve más fuerte tras cada fallo.
3. **Confirmar estado final limpio de `aurora-ci`:** Curso completado al 100 %.

#### Conceptos clave
- **Hotfix disciplinado:** Arreglo urgente que igualmente pasa por CI rápido (sin saltarse pruebas) después de haber mitigado el impacto con rollback o flag.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Curso CI/CD Master completado
```

**Trampa común:** Saltarse el pipeline de CI «porque es un hotfix urgente» y meter un segundo bug encima del primero.

**Si algo falla:**
- **Nota:** Si tu CI tarda <3 minutos, nunca tendrás la tentación de saltártelo durante una emergencia.

#### Ejercicio verificable 3
Después de mitigar un fallo en producción haciendo rollback al tag SHA anterior, ¿cuál es el paso más valioso para tu pipeline CI?

**Respuesta esperada:** Agregar la prueba automatizada que reproduce ese bug para garantizar que el pipeline bloquee esa regresión para siempre

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Ejecutar la tubería local completa de extremo a extremo (calidad -> secretos -> empaquetado -> smoke)**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Proyecto final master CI/CD: auditoría y verificación integral de aurora-ci** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
El pipeline ejecuta el despliegue a producción incluso cuando la etapa de tests unitarios falla o se omite con `continue-on-error: true`.

#### Procedimiento recomendado antes de programar (Proyecto final master CI/CD: auditoría y verificación integral de aurora-ci)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Proyecto final master CI/CD: auditoría y verificación integral de aurora-ci** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Proyecto final master CI/CD: auditoría y verificación integral de aurora-ci** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Un pipeline CI/CD confiable ejecuta etapas rápidas primero (*lint* → unit tests → build → integración → despliegue), cachea dependencias deterministas y usa estrategias *blue-green* o *canary* para revertir en segundos ante degradación.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Comprueba que el pipeline falle en rojo si un test o chequeo falla y que el artefacto generado sea reproducible.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Proyecto final master CI/CD: auditoría y verificación integral de aurora-ci** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Proyecto final master CI/CD: auditoría y verificación integral de aurora-ci** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Un pipeline CI/CD confiable ejecuta etapas rápidas primero (*lint* → unit tests → build → integración → despliegue), cachea dependencias deterministas y usa estrategias *blue-green* o *canary* para revertir en segundos ante degradación.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba que el pipeline falle en rojo si un test o chequeo falla y que el artefacto generado sea reproducible.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Proyecto final master CI/CD: auditoría y verificación integral de aurora-ci** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Proyecto final master CI/CD: auditoría y verificación integral de aurora-ci** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Un pipeline CI/CD confiable ejecuta etapas rápidas primero (*lint* → unit tests → build → integración → despliegue), cachea dependencias deterministas y usa estrategias *blue-green* o *canary* para revertir en segundos ante degradación.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Comprueba que el pipeline falle en rojo si un test o chequeo falla y que el artefacto generado sea reproducible.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 8](/curso/cicd/8) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Completaste todos los módulos de **cicd**.
