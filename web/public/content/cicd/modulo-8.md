# Módulo 8: Métricas DORA, auditoría de pipelines y optimización continua

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Métricas DORA, auditoría de pipelines y optimización continua**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Las 4 métricas DORA: velocidad y estabilidad como sistema único**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Métricas DORA, auditoría de pipelines y optimización continua**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Integración Continua (CI) y Entrega/Despliegue Continuo (CD) automatizan compilación, pruebas y empaquetado de artefactos **inmutables** ante cada cambio de código. El principio clave es «construir una sola vez, promover el mismo artefacto» entre entornos cambiando únicamente configuración externa e inyectando secretos de forma segura. En este módulo aplicas exactamente ese principio al trabajar con **Métricas DORA, auditoría de pipelines y optimización continua**.

**Ficha conceptual (las 5 preguntas clave para Métricas DORA, auditoría de pipelines y optimización continua):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Métricas DORA, auditoría de pipelines y optimización continua** dentro de `cicd`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Métricas DORA, auditoría de pipelines y optimización continua** en proyectos de cicd. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `cicd`. |
| **Por qué se aplica aquí** | Porque dominar **Métricas DORA, auditoría de pipelines y optimización continua** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Métricas DORA, auditoría de pipelines y optimización continua**. |


### Tema 1: Las 4 métricas DORA: velocidad y estabilidad como sistema único · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- medir en equipo (nunca como ranking individual de desarrolladores): Mide el sistema, no castigues personas
- atacar primero el mayor cuello de botella del lead time (normalmente espera de code review o qa manual): Mayor impacto real
- combinar dora con bienestar del equipo (marco space): Sostenibilidad a largo plazo

**Problema real:** Un equipo intenta «aumentar calidad» congelando despliegues 3 semanas: acumulan 150 cambios y cada lanzamiento se convierte en un incidente grave.

**Modelo mental:** DORA equilibra 2 métricas de velocidad (**Frecuencia de despliegue**, **Lead Time for Changes**) con 2 de estabilidad (**Change Failure Rate**, **Tiempo de recuperación ante fallos**).

#### Cómo funciona

```mermaid
flowchart LR
  Small["PRs pequeños + CI rápido"] --> Vel["↑ Frecuencia y ↓ Lead Time"]
  Small --> Est["↓ Change Failure Rate y ↓ MTTR"]
```

1. **Medir en equipo (nunca como ranking individual de desarrolladores):** Mide el sistema, no castigues personas.
2. **Atacar primero el mayor cuello de botella del Lead Time (normalmente espera de Code Review o QA manual):** Mayor impacto real.
3. **Combinar DORA con bienestar del equipo (marco SPACE):** Sostenibilidad a largo plazo.

#### Conceptos clave
- **Lead Time for Changes:** Tiempo transcurrido desde el primer commit hasta que el cambio corre en producción.
- **Change Failure Rate:** Porcentaje de despliegues que provocan degradación, rollback o hotfix urgente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Guia DORA lista
```

> **Trampa común:** Exigir a los desarrolladores subir «10 commits al día» para inflar métricas: aplicar la Ley de Goodhart destruye la utilidad de la métrica.

**Si algo falla:**
- **Ley de Goodhart:** «Cuando una medida se convierte en objetivo de control individual, deja de ser una buena medida».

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

**Problema real:** Nadie sabe por qué CI tarda 18 minutos; al perfilarlo descubren que 11 minutos son descargar Docker sin caché y correr tests en serie.

**Modelo mental:** Mide cada paso del workflow: paraleliza jobs independientes, usa *sharding* de tests pesados (dividir en 4 runners), activa caché BuildKit/lockfiles y mantén los PRs por debajo de 5–8 minutos.

#### Cómo funciona

```mermaid
flowchart LR
  Slow["CI 18 min (secuencial sin caché)"] -->|"Caché + Paralelo + Sharding"| Fast["CI 3 min"]
```

1. **Medir la duración de cada step antes de optimizar:** Ataca el paso que consume el 60 % del tiempo.
2. **Dividir suites largas en paralelo (*test sharding* por matriz `[1/4..4/4]`):** Escalado horizontal de pruebas.
3. **Mantener los artefactos pequeños y con retención acotada:** Ahorra tiempo de subida y costes.

#### Conceptos clave
- **Test sharding:** Partición automática de una suite de pruebas grande en N fragmentos que corren en paralelo en N runners.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Guia optimizacion CI lista
```

> **Trampa común:** Sacrificar pruebas importantes para hacer CI más rápido en vez de optimizar caché y paralelismo.

**Si algo falla:**
- **Nota:** Si un job solo ejecuta linter de archivos modificados, tampoco necesita compilar Docker.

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

**Problema real:** Un repositorio acumula 12 archivos en `.github/workflows/` y nadie sabe cuáles siguen activos.

**Modelo mental:** Una revisión trimestral elimina workflows obsoletos, actualiza versiones de Actions/runners (`ubuntu-24.04`) y confirma que cero checks críticos tienen `continue-on-error: true`.

#### Cómo funciona

```mermaid
flowchart LR
  Aud["Auditoría trimestral CI"] --> Clean["0 workflows muertos + Actions al día + 0 permisos excesivos"]
```

1. **Auditar permisos `permissions:` en todos los YAML:** Mínimo privilegio continuo.
2. **Confirmar ausencia de `continue-on-error: true` en pasos obligatorios:** Evita falsos verdes.
3. **Mantener todos los workflows documentados en `README.md`:** Claridad total para el equipo.

#### Conceptos clave
- **Falso verde:** Pipeline que reporta éxito ocultando errores reales (por `continue-on-error`, `|| true` indebido o tests vacíos).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Checklist auditoria CI listo
```

**Trampa común:** Aprobar cambios en `.github/workflows/` sin revisión de `CODEOWNERS` de plataforma/seguridad.

**Si algo falla:**
- **Protección:** Añade `.github/workflows/ @equipo-plataforma` en `.github/CODEOWNERS`.

#### Ejercicio verificable 3
¿Por qué conviene incluir `.github/workflows/` dentro de `.github/CODEOWNERS`?

**Respuesta esperada:** Porque los workflows tienen acceso a secretos, OIDC y publicación, por lo que cualquier cambio en ellos requiere revisión cuidadosa de seguridad

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Las 4 métricas DORA: velocidad y estabilidad como sistema único**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Métricas DORA, auditoría de pipelines y optimización continua** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
El pipeline construye un artefacto distinto para staging y otro para producción, invalidando las pruebas previas.

#### Procedimiento recomendado antes de programar (Métricas DORA, auditoría de pipelines y optimización continua)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Métricas DORA, auditoría de pipelines y optimización continua** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Métricas DORA, auditoría de pipelines y optimización continua** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Métricas DORA, auditoría de pipelines y optimización continua** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Métricas DORA, auditoría de pipelines y optimización continua** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Métricas DORA, auditoría de pipelines y optimización continua** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Métricas DORA, auditoría de pipelines y optimización continua** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 7](/curso/cicd/7) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 9](/curso/cicd/9).
