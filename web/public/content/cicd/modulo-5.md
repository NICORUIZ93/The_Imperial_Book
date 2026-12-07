# Módulo 5: Entornos protegidos, aprobaciones y autenticación OIDC sin llaves estáticas

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Entornos protegidos, aprobaciones y autenticación OIDC sin llaves estáticas**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **GitHub Environments: secretos por entorno, revisores obligatorios y reglas de rama**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Entornos protegidos, aprobaciones y autenticación OIDC sin llaves estáticas**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Integración Continua (CI) y Entrega/Despliegue Continuo (CD) automatizan compilación, pruebas y empaquetado de artefactos **inmutables** ante cada cambio de código. El principio clave es «construir una sola vez, promover el mismo artefacto» entre entornos cambiando únicamente configuración externa e inyectando secretos de forma segura. En este módulo aplicas exactamente ese principio al trabajar con **Entornos protegidos, aprobaciones y autenticación OIDC sin llaves estáticas**.

**Ficha conceptual (las 5 preguntas clave para Entornos protegidos, aprobaciones y autenticación OIDC sin llaves estáticas):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Entornos protegidos, aprobaciones y autenticación OIDC sin llaves estáticas** dentro de `cicd`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Entornos protegidos, aprobaciones y autenticación OIDC sin llaves estáticas** en proyectos de cicd. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `cicd`. |
| **Por qué se aplica aquí** | Porque dominar **Entornos protegidos, aprobaciones y autenticación OIDC sin llaves estáticas** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Entornos protegidos, aprobaciones y autenticación OIDC sin llaves estáticas**. |


### Tema 1: GitHub Environments: secretos por entorno, revisores obligatorios y reglas de rama · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- declarar `environment: staging` y `environment: production` en `.github/workflows/cd.yml`: Separa secretos y auditoría por entorno
- restringir `deployment branches` de `production` estrictamente a `main` o tags `v*`: Impide despliegues desde ramas de feature
- encadenar `deploy-prod` con `needs: deploy-staging`: Nada llega a producción sin pasar primero por staging

**Problema real:** Guardar los secretos de dev y prod mezclados al nivel raíz del repositorio permite que cualquier workflow los lea.

**Modelo mental:** Un **Environment** (`staging`, `production`) encierra sus propios secretos detrás de reglas: solo la rama `main` puede entrar y `production` exige aprobación manual de un revisor designado.

#### Cómo funciona

```mermaid
flowchart LR
  Main["Rama main únicamente"] --> Stg["Environment: staging (auto)"] --> Gate["Aprobación humana"] --> Prod["Environment: production"]
```

1. **Declarar `environment: staging` y `environment: production` en `.github/workflows/cd.yml`:** Separa secretos y auditoría por entorno.
2. **Restringir `Deployment branches` de `production` estrictamente a `main` o tags `v*`:** Impide despliegues desde ramas de feature.
3. **Encadenar `deploy-prod` con `needs: deploy-staging`:** Nada llega a producción sin pasar primero por staging.

#### Conceptos clave
- **Environment (CI/CD):** Entorno de destino con secretos propios, revisores requeridos, tiempo de espera y registro histórico de despliegues.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/cicd/aurora-ci` y crea o actualiza `.github/workflows/cd.yml`:

```yaml
name: Aurora CD
on:
  workflow_dispatch:
permissions:
  id-token: write
  contents: read
jobs:
  deploy-staging:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    environment: staging
    steps:
      - uses: actions/checkout@v4
      - run: bash scripts/puerta_calidad.sh
      - run: echo "Desplegado y verificado en staging"
  deploy-prod:
    needs: deploy-staging
    runs-on: ubuntu-latest
    timeout-minutes: 10
    environment: production
    steps:
      - uses: actions/checkout@v4
      - run: echo "Despliegue aprobado en production"
```

Ejecuta en tu terminal dentro de `~/labs/cicd/aurora-ci`:

```bash
test -f .github/workflows/cd.yml && echo "Workflow CD con entornos listo"
```

Este workflow separa claramente staging y producción con permisos mínimos y puerta de aprobación.

**Salida esperada:**
```text
Workflow CD con entornos listo
```

> **Trampa común:** Guardar las credenciales de producción como secretos generales del repositorio en lugar de dentro del Environment `production`.

**Si algo falla:**
- **Nota:** Puedes añadir además un *Wait timer* de 5 minutos o reglas personalizadas de verificación antes de liberar producción.

#### Ejercicio verificable 1
¿Qué ventaja ofrece colocar los secretos de producción dentro de un Environment `production` restringido a `main` frente a guardarlos como secretos globales del repositorio?

**Respuesta esperada:** Impide que ramas de feature o workflows ajenos lean esos secretos y exige cumplir reglas de aprobación antes de acceder a ellos

</details>

### Tema 2: OIDC (OpenID Connect) con AWS, GCP y Azure: cero llaves permanentes · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- anotar `id-token: write` solo en los jobs que despliegan: Nunca globalmente en jobs de PR
- restringir el `sub` en el proveedor cloud a repositorio + entorno exacto: Bloquea asumición desde otras ramas o repos
- retirar todas las llaves iam estáticas antiguas: Cero rotación manual de secretos

**Problema real:** Una Access Key guardada en CI hace 2 años se filtra y permite acceso permanente hasta que alguien la detecta.

**Modelo mental:** El permiso `id-token: write` pide a GitHub un JWT firmado; AWS STS / GCP Workload Identity comprueban el claim `sub` exacto (`repo:org/aurora-ci:environment:production`) y emiten credenciales temporales solo para ese despliegue.

#### Cómo funciona

```mermaid
flowchart LR
  Runner["GitHub Runner (id-token: write)"] -->|"JWT firmado (sub=repo+env)"| STS["Cloud STS / WIF"] -->|"Token 15 min"| Cloud["Despliegue auditado"]
```

1. **Anotar `id-token: write` solo en los jobs que despliegan:** Nunca globalmente en jobs de PR.
2. **Restringir el `sub` en el proveedor cloud a repositorio + entorno exacto:** Bloquea asumición desde otras ramas o repos.
3. **Retirar todas las llaves IAM estáticas antiguas:** Cero rotación manual de secretos.

#### Conceptos clave
- **Claim `sub` en OIDC:** Campo del JWT que identifica exactamente el origen (`repo:<org>/<repo>:environment:<env>`) validado por la nube.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/cicd/aurora-ci` y crea o actualiza `docs/oidc-cloud.md`:

```markdown
# Política de confianza OIDC estricta
- Claim requerido para producción: `sub == "repo:mi-org/aurora-ci:environment:production"`.
- Duración de sesión temporal: 15 minutos (`role-duration-seconds: 900`).
- Cero `AWS_SECRET_ACCESS_KEY` almacenadas en GitHub Secrets.
```

Ejecuta en tu terminal dentro de `~/labs/cicd/aurora-ci`:

```bash
test -f docs/oidc-cloud.md && echo "Guia OIDC cloud lista"
```

OIDC es hoy el estándar obligatorio en auditorías SOC 2 e ISO 27001 para pipelines cloud.

**Salida esperada:**
```text
Guia OIDC cloud lista
```

> **Trampa común:** Usar comodines amplios como `repo:mi-org/*` en el rol de producción: cualquier repositorio menor de la organización podría desplegar a producción.

**Si algo falla:**
- **Nota:** En AWS se usa `aws-actions/configure-aws-credentials@v4`; en GCP `google-github-actions/auth@v2`.

#### Ejercicio verificable 2
En una política de confianza OIDC en AWS/GCP, ¿por qué debes restringir el claim `sub` al repositorio y entorno exacto (`environment:production`)?

**Respuesta esperada:** Para impedir que Pull Requests o repositorios no autorizados de la misma organización asuman el rol de producción

</details>

### Tema 3: Gestión de secretos en despliegues y enmascaramiento automático · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- dejar que la app/kubernetes lea secretos directamente del secret manager cloud: Así el pipeline CI ni siquiera necesita conocer las contraseñas de BD
- nunca pasar secretos como argumentos cli visibles en `ps aux`: Usa variables de entorno o stdin/archivos `600`
- usar `::add-mask::$valor` si un script genera un token temporal en ci: GitHub oculta automáticamente ese valor en todo el log

**Problema real:** Un comando `echo "TOKEN=$MI_SECRETO"` o un error de shell imprime un secreto en los logs de CI.

**Modelo mental:** Los secretos de despliegue se sincronizan directo desde el Secret Manager de la nube (no desde el runner CI), y cualquier valor dinámico sensible en un script se enmascara con `::add-mask::`.

#### Cómo funciona

```mermaid
flowchart LR
  SM["Cloud Secret Manager"] -->|"Lectura directa en runtime"| App["App en Producción (CI ni siquiera ve el secreto)"]
```

1. **Dejar que la app/Kubernetes lea secretos directamente del Secret Manager cloud:** Así el pipeline CI ni siquiera necesita conocer las contraseñas de BD.
2. **Nunca pasar secretos como argumentos CLI visibles en `ps aux`:** Usa variables de entorno o stdin/archivos `600`.
3. **Usar `::add-mask::$VALOR` si un script genera un token temporal en CI:** GitHub oculta automáticamente ese valor en todo el log.

#### Conceptos clave
- **`::add-mask::`:** Comando de workflow de GitHub Actions que registra un valor dinámico para ocultarlo (`***`) en los logs del runner.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/cicd/aurora-ci` y crea o actualiza `docs/secretos-cd.md`:

```markdown
# Reglas de secretos en CD
1. Preferir que producción lea secretos directo de Vault/Secrets Manager (CI solo despliega código/referencias).
2. Nunca imprimir `env` completo en logs de CI.
3. Enmascarar tokens generados dinámicamente con `::add-mask::`.
```

Ejecuta en tu terminal dentro de `~/labs/cicd/aurora-ci`:

```bash
test -f docs/secretos-cd.md && echo "Guia secretos CD lista"
```

Separar el despliegue de código de la custodia de secretos reduce enormemente el impacto si un pipeline es comprometido.

**Salida esperada:**
```text
Guia secretos CD lista
```

**Trampa común:** Codificar un secreto en `base64` e imprimirlo en CI para depurarlo: el enmascarador automático no detecta el texto codificado en base64 y queda visible.

**Si algo falla:**
- **Auditoría:** Si un secreto aparece en un log de CI, bórralo y **rótalo** inmediatamente.

#### Ejercicio verificable 3
¿Por qué es mejor que la aplicación (o Kubernetes External Secrets) lea las contraseñas directo del Secret Manager en vez de inyectarlas desde GitHub Actions?

**Respuesta esperada:** Porque el pipeline CI nunca necesita tener acceso a las contraseñas reales de producción, reduciendo la superficie de ataque

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **GitHub Environments: secretos por entorno, revisores obligatorios y reglas de rama**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Entornos protegidos, aprobaciones y autenticación OIDC sin llaves estáticas** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
El pipeline construye un artefacto distinto para staging y otro para producción, invalidando las pruebas previas.

#### Procedimiento recomendado antes de programar (Entornos protegidos, aprobaciones y autenticación OIDC sin llaves estáticas)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Entornos protegidos, aprobaciones y autenticación OIDC sin llaves estáticas** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Entornos protegidos, aprobaciones y autenticación OIDC sin llaves estáticas** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Entornos protegidos, aprobaciones y autenticación OIDC sin llaves estáticas** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Entornos protegidos, aprobaciones y autenticación OIDC sin llaves estáticas** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Entornos protegidos, aprobaciones y autenticación OIDC sin llaves estáticas** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Entornos protegidos, aprobaciones y autenticación OIDC sin llaves estáticas** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 4](/curso/cicd/4) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 6](/curso/cicd/6).
