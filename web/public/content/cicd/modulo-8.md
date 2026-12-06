# Módulo 8: Métricas DORA, auditoría de pipelines y optimización continua

> **De dónde venimos:** En el [Módulo 7: Escala en CI/CD](/curso/cicd/7) dejaste listo en `~/labs/cicd/aurora-ci`: *Workflow reutilizable .github/workflows/reusable-node.yml y guía de escala*. Seguimos trabajando dentro de **la misma carpeta `~/labs/cicd/aurora-ci`** de **Pipeline Tienda Aurora (aurora-ci)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Métricas DORA, auditoría de pipelines y optimización continua**.

## Aprende construyendo

### Tema 1: Las 4 métricas DORA: velocidad y estabilidad como sistema único · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- medir en equipo (nunca como ranking individual de desarrolladores): Mide el sistema, no castigues personas
- atacar primero el mayor cuello de botella del lead time (normalmente espera de code review o qa manual): Mayor impacto real
- combinar dora con bienestar del equipo (marco space): Sostenibilidad a largo plazo

> **Antes de empezar:** La evidencia de miles de equipos analizados por DORA demuestra que los equipos que despliegan lotes pequeños con frecuencia tienen **menos** fallos y se recuperan muchísimo más rápido.

> **Problema real:** Un equipo intenta «aumentar calidad» congelando despliegues 3 semanas: acumulan 150 cambios y cada lanzamiento se convierte en un incidente grave.

> **Modelo mental:** DORA equilibra 2 métricas de velocidad (**Frecuencia de despliegue**, **Lead Time for Changes**) con 2 de estabilidad (**Change Failure Rate**, **Tiempo de recuperación ante fallos**).

#### Cómo funciona

```mermaid
flowchart LR
  Small["PRs pequeños + CI rápido"] --> Vel["↑ Frecuencia y ↓ Lead Time"]
  Small --> Est["↓ Change Failure Rate y ↓ MTTR"]
```

1. **Medir en equipo (nunca como ranking individual de desarrolladores):** Mide el sistema, no castigues personas.
2. **Atacar primero el mayor cuello de botella del Lead Time (normalmente espera de Code Review o QA manual):** Mayor impacto real.
3. **Combinar DORA con bienestar del equipo (marco SPACE):** Sostenibilidad a largo plazo.

#### Glosario del tema
- **Lead Time for Changes:** Tiempo transcurrido desde el primer commit hasta que el cambio corre en producción.
- **Change Failure Rate:** Porcentaje de despliegues que provocan degradación, rollback o hotfix urgente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline Tienda Aurora (aurora-ci)** · Carpeta única `~/labs/cicd/aurora-ci` · Archivo que creas o editas ahora: `docs/metricas-dora.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/cicd/aurora-ci`: `docs/migraciones-y-flags.md` · Comando para probarlo: `test -f docs/metricas-dora.md && echo "Guia DORA lista"`.

Asegúrate de estar dentro de `~/labs/cicd/aurora-ci` y crea o actualiza `docs/metricas-dora.md`:

```markdown
# Referencia de Métricas DORA
1. **Deployment Frequency:** diaria o bajo demanda.
2. **Lead Time for Changes:** < 24 horas.
3. **Change Failure Rate:** < 15 %.
4. **Failed Deployment Recovery Time:** < 1 hora.
```

Ejecuta en tu terminal dentro de `~/labs/cicd/aurora-ci`:

```bash
test -f docs/metricas-dora.md && echo "Guia DORA lista"
```

Tienes un marco objetivo y respaldado por datos para justificar inversión en pruebas, automatización y observabilidad.

> **Salida esperada:**
> ```text
> Guia DORA lista
> ```

> **Trampa común:** Exigir a los desarrolladores subir «10 commits al día» para inflar métricas: aplicar la Ley de Goodhart destruye la utilidad de la métrica.

> **Si algo falla:**
> - **Ley de Goodhart:** «Cuando una medida se convierte en objetivo de control individual, deja de ser una buena medida».

> **Dudas frecuentes:**
> - *¿Cuál es el cambio que mejora las 4 métricas a la vez?* Reducir el tamaño de cada PR + automatizar CI rápido + Feature Flags.

#### Ejercicio verificable 1
¿Por qué desplegar cambios pequeños con frecuencia suele reducir el *Change Failure Rate* y el *MTTR* en comparación con despliegues mensuales gigantes?

**Respuesta esperada:** Porque cada cambio introduce menos riesgo aislado, es más fácil de revisar y probar, y si algo falla se identifica y revierte en minutos

</details>

### Tema 2: Identificar cuellos de botella y optimizar tiempos de ejecución de CI · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- medir la duración de cada step antes de optimizar: Ataca el paso que consume el 60 % del tiempo
- dividir suites largas en paralelo (*test sharding* por matriz `[1/4..4/4]`): Escalado horizontal de pruebas
- mantener los artefactos pequeños y con retención acotada: Ahorra tiempo de subida y costes

> **Antes de empezar:** Un pipeline lento de 25 minutos hace que la gente abra 3 ramas a la vez cambiando de contexto constantemente.

> **Problema real:** Nadie sabe por qué CI tarda 18 minutos; al perfilarlo descubren que 11 minutos son descargar Docker sin caché y correr tests en serie.

> **Modelo mental:** Mide cada paso del workflow: paraleliza jobs independientes, usa *sharding* de tests pesados (dividir en 4 runners), activa caché BuildKit/lockfiles y mantén los PRs por debajo de 5–8 minutos.

#### Cómo funciona

```mermaid
flowchart LR
  Slow["CI 18 min (secuencial sin caché)"] -->|"Caché + Paralelo + Sharding"| Fast["CI 3 min"]
```

1. **Medir la duración de cada step antes de optimizar:** Ataca el paso que consume el 60 % del tiempo.
2. **Dividir suites largas en paralelo (*test sharding* por matriz `[1/4..4/4]`):** Escalado horizontal de pruebas.
3. **Mantener los artefactos pequeños y con retención acotada:** Ahorra tiempo de subida y costes.

#### Glosario del tema
- **Test sharding:** Partición automática de una suite de pruebas grande en N fragmentos que corren en paralelo en N runners.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline Tienda Aurora (aurora-ci)** · Carpeta única `~/labs/cicd/aurora-ci` · Archivo que creas o editas ahora: `docs/optimizacion-ci.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/cicd/aurora-ci`: `docs/metricas-dora.md` · Comando para probarlo: `test -f docs/optimizacion-ci.md && echo "Guia optimizacion CI lista"`.

Asegúrate de estar dentro de `~/labs/cicd/aurora-ci` y crea o actualiza `docs/optimizacion-ci.md`:

```markdown
# Palancas para acelerar CI
1. Caché por `hashFiles` de lockfiles + BuildKit `mode=max`.
2. Jobs en paralelo (`lint`, `typecheck`, `unit`).
3. Test sharding en matrices para suites > 5 min.
4. Shallow clone (`fetch-depth: 1`) por defecto.
```

Ejecuta en tu terminal dentro de `~/labs/cicd/aurora-ci`:

```bash
test -f docs/optimizacion-ci.md && echo "Guia optimizacion CI lista"
```

Aplicando estas 4 palancas reduces fácilmente un pipeline lento en 3x a 5x.

> **Salida esperada:**
> ```text
> Guia optimizacion CI lista
> ```

> **Trampa común:** Sacrificar pruebas importantes para hacer CI más rápido en vez de optimizar caché y paralelismo.

> **Si algo falla:**
> - **Nota:** Si un job solo ejecuta linter de archivos modificados, tampoco necesita compilar Docker.

> **Dudas frecuentes:**
> - *¿Cuál es un buen presupuesto de tiempo para un PR?* Menos de 5 minutos para unitarias/lint y menos de 10 minutos para suite completa de PR.

#### Ejercicio verificable 2
¿Qué es el *test sharding* en CI y cuándo conviene aplicarlo?

**Respuesta esperada:** Consiste en dividir una suite de pruebas grande en varios fragmentos que se ejecutan en paralelo en distintos runners cuando el tiempo de tests supera varios minutos

</details>

### Tema 3: Auditoría continua de pipelines y limpieza de deuda CI · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- auditar permisos `permissions:` en todos los yaml: Mínimo privilegio continuo
- confirmar ausencia de `continue-on-error: true` en pasos obligatorios: Evita falsos verdes
- mantener todos los workflows documentados en `readme.md`: Claridad total para el equipo

> **Antes de empezar:** Los pipelines también acumulan código muerto: workflows viejos, secretos huérfanos y versiones obsoletas de Actions.

> **Problema real:** Un repositorio acumula 12 archivos en `.github/workflows/` y nadie sabe cuáles siguen activos.

> **Modelo mental:** Una revisión trimestral elimina workflows obsoletos, actualiza versiones de Actions/runners (`ubuntu-24.04`) y confirma que cero checks críticos tienen `continue-on-error: true`.

#### Cómo funciona

```mermaid
flowchart LR
  Aud["Auditoría trimestral CI"] --> Clean["0 workflows muertos + Actions al día + 0 permisos excesivos"]
```

1. **Auditar permisos `permissions:` en todos los YAML:** Mínimo privilegio continuo.
2. **Confirmar ausencia de `continue-on-error: true` en pasos obligatorios:** Evita falsos verdes.
3. **Mantener todos los workflows documentados en `README.md`:** Claridad total para el equipo.

#### Glosario del tema
- **Falso verde:** Pipeline que reporta éxito ocultando errores reales (por `continue-on-error`, `|| true` indebido o tests vacíos).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline Tienda Aurora (aurora-ci)** · Carpeta única `~/labs/cicd/aurora-ci` · Archivo que creas o editas ahora: `docs/auditoria-pipelines.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/cicd/aurora-ci`: `docs/optimizacion-ci.md` · Comando para probarlo: `test -f docs/auditoria-pipelines.md && echo "Checklist auditoria CI listo"`.

Asegúrate de estar dentro de `~/labs/cicd/aurora-ci` y crea o actualiza `docs/auditoria-pipelines.md`:

```markdown
# Checklist de auditoría de pipelines CI/CD
- [x] `permissions: contents: read` explícito
- [x] `timeout-minutes` en todos los jobs
- [x] Sin `continue-on-error: true` en checks críticos
- [x] Secretos de producción aislados en Environment + OIDC
```

Ejecuta en tu terminal dentro de `~/labs/cicd/aurora-ci`:

```bash
test -f docs/auditoria-pipelines.md && echo "Checklist auditoria CI listo"
```

Este checklist sirve como guía de revisión para cualquier Pull Request que toque `.github/workflows/`.

> **Salida esperada:**
> ```text
> Checklist auditoria CI listo
> ```

> **Trampa común:** Aprobar cambios en `.github/workflows/` sin revisión de `CODEOWNERS` de plataforma/seguridad.

> **Si algo falla:**
> - **Protección:** Añade `.github/workflows/ @equipo-plataforma` en `.github/CODEOWNERS`.

> **Dudas frecuentes:**
> - *¿Cómo evito que Actions viejas en Node 16 dejen de funcionar?* Renovate/Dependabot actualizan automáticamente tus GitHub Actions.

#### Ejercicio verificable 3
¿Por qué conviene incluir `.github/workflows/` dentro de `.github/CODEOWNERS`?

**Respuesta esperada:** Porque los workflows tienen acceso a secretos, OIDC y publicación, por lo que cualquier cambio en ellos requiere revisión cuidadosa de seguridad

</details>

> **Hacia dónde vamos:** Ya tienes listo *Análisis de métricas DORA y plan de optimización de pipelines* dentro de `~/labs/cicd/aurora-ci`. En el [Módulo 9: Proyecto final CI/CD](/curso/cicd/9) continuaremos sobre estos mismos archivos para avanzar a **Proyecto final master CI/CD: auditoría y verificación integral de aurora-ci**.
