# Módulo 5: Entornos protegidos, aprobaciones y autenticación OIDC sin llaves estáticas

> **De dónde venimos:** En el [Módulo 4: DevSecOps en CI](/curso/cicd/4) dejaste listo en `~/labs/cicd/aurora-ci`: *Checklist y escaneo automatizado de seguridad integrado en aurora-ci*. Seguimos trabajando dentro de **la misma carpeta `~/labs/cicd/aurora-ci`** de **Pipeline Tienda Aurora (aurora-ci)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Entornos protegidos, aprobaciones y autenticación OIDC sin llaves estáticas**.

## Aprende construyendo

### Tema 1: GitHub Environments: secretos por entorno, revisores obligatorios y reglas de rama · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- declarar `environment: staging` y `environment: production` en `.github/workflows/cd.yml`: Separa secretos y auditoría por entorno
- restringir `deployment branches` de `production` estrictamente a `main` o tags `v*`: Impide despliegues desde ramas de feature
- encadenar `deploy-prod` con `needs: deploy-staging`: Nada llega a producción sin pasar primero por staging

> **Antes de empezar:** Un PR cualquiera jamás debe poder tocar el entorno `production` ni leer sus secretos.

> **Problema real:** Guardar los secretos de dev y prod mezclados al nivel raíz del repositorio permite que cualquier workflow los lea.

> **Modelo mental:** Un **Environment** (`staging`, `production`) encierra sus propios secretos detrás de reglas: solo la rama `main` puede entrar y `production` exige aprobación manual de un revisor designado.

#### Cómo funciona

```mermaid
flowchart LR
  Main["Rama main únicamente"] --> Stg["Environment: staging (auto)"] --> Gate["Aprobación humana"] --> Prod["Environment: production"]
```

1. **Declarar `environment: staging` y `environment: production` en `.github/workflows/cd.yml`:** Separa secretos y auditoría por entorno.
2. **Restringir `Deployment branches` de `production` estrictamente a `main` o tags `v*`:** Impide despliegues desde ramas de feature.
3. **Encadenar `deploy-prod` con `needs: deploy-staging`:** Nada llega a producción sin pasar primero por staging.

#### Glosario del tema
- **Environment (CI/CD):** Entorno de destino con secretos propios, revisores requeridos, tiempo de espera y registro histórico de despliegues.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline Tienda Aurora (aurora-ci)** · Carpeta única `~/labs/cicd/aurora-ci` · Archivo que creas o editas ahora: `.github/workflows/cd.yml` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/cicd/aurora-ci`: `scripts/puerta_calidad.sh`, `.github/workflows/` · Comando para probarlo: `test -f .github/workflows/cd.yml && echo "Workflow CD con entornos listo"`.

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

> **Salida esperada:**
> ```text
> Workflow CD con entornos listo
> ```

> **Trampa común:** Guardar las credenciales de producción como secretos generales del repositorio en lugar de dentro del Environment `production`.

> **Si algo falla:**
> - **Nota:** Puedes añadir además un *Wait timer* de 5 minutos o reglas personalizadas de verificación antes de liberar producción.

> **Dudas frecuentes:**
> - *¿Se registra quién aprobó cada despliegue?* Sí: GitHub guarda autor, commit, hora y aprobador en el historial de Deployments.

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

> **Antes de empezar:** Guardar Access Keys estáticas en CI es un riesgo constante de filtración y caducidad. Con OIDC, el runner se autentica con un token firmado que muere en minutos.

> **Problema real:** Una Access Key guardada en CI hace 2 años se filtra y permite acceso permanente hasta que alguien la detecta.

> **Modelo mental:** El permiso `id-token: write` pide a GitHub un JWT firmado; AWS STS / GCP Workload Identity comprueban el claim `sub` exacto (`repo:org/aurora-ci:environment:production`) y emiten credenciales temporales solo para ese despliegue.

#### Cómo funciona

```mermaid
flowchart LR
  Runner["GitHub Runner (id-token: write)"] -->|"JWT firmado (sub=repo+env)"| STS["Cloud STS / WIF"] -->|"Token 15 min"| Cloud["Despliegue auditado"]
```

1. **Anotar `id-token: write` solo en los jobs que despliegan:** Nunca globalmente en jobs de PR.
2. **Restringir el `sub` en el proveedor cloud a repositorio + entorno exacto:** Bloquea asumición desde otras ramas o repos.
3. **Retirar todas las llaves IAM estáticas antiguas:** Cero rotación manual de secretos.

#### Glosario del tema
- **Claim `sub` en OIDC:** Campo del JWT que identifica exactamente el origen (`repo:<org>/<repo>:environment:<env>`) validado por la nube.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline Tienda Aurora (aurora-ci)** · Carpeta única `~/labs/cicd/aurora-ci` · Archivo que creas o editas ahora: `docs/oidc-cloud.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/cicd/aurora-ci`: `.github/workflows/cd.yml` · Comando para probarlo: `test -f docs/oidc-cloud.md && echo "Guia OIDC cloud lista"`.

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

> **Salida esperada:**
> ```text
> Guia OIDC cloud lista
> ```

> **Trampa común:** Usar comodines amplios como `repo:mi-org/*` en el rol de producción: cualquier repositorio menor de la organización podría desplegar a producción.

> **Si algo falla:**
> - **Nota:** En AWS se usa `aws-actions/configure-aws-credentials@v4`; en GCP `google-github-actions/auth@v2`.

> **Dudas frecuentes:**
> - *¿OIDC tiene coste adicional en AWS/GCP/GitHub?* Ninguno: es completamente gratuito.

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

> **Antes de empezar:** Incluso con OIDC, tu aplicación necesita secretos en tiempo de ejecución (claves de pasarela de pago, URLs privadas). Nunca los pases sin cuidado por argumentos de línea de comandos.

> **Problema real:** Un comando `echo "TOKEN=$MI_SECRETO"` o un error de shell imprime un secreto en los logs de CI.

> **Modelo mental:** Los secretos de despliegue se sincronizan directo desde el Secret Manager de la nube (no desde el runner CI), y cualquier valor dinámico sensible en un script se enmascara con `::add-mask::`.

#### Cómo funciona

```mermaid
flowchart LR
  SM["Cloud Secret Manager"] -->|"Lectura directa en runtime"| App["App en Producción (CI ni siquiera ve el secreto)"]
```

1. **Dejar que la app/Kubernetes lea secretos directamente del Secret Manager cloud:** Así el pipeline CI ni siquiera necesita conocer las contraseñas de BD.
2. **Nunca pasar secretos como argumentos CLI visibles en `ps aux`:** Usa variables de entorno o stdin/archivos `600`.
3. **Usar `::add-mask::$VALOR` si un script genera un token temporal en CI:** GitHub oculta automáticamente ese valor en todo el log.

#### Glosario del tema
- **`::add-mask::`:** Comando de workflow de GitHub Actions que registra un valor dinámico para ocultarlo (`***`) en los logs del runner.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline Tienda Aurora (aurora-ci)** · Carpeta única `~/labs/cicd/aurora-ci` · Archivo que creas o editas ahora: `docs/secretos-cd.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/cicd/aurora-ci`: `docs/oidc-cloud.md` · Comando para probarlo: `test -f docs/secretos-cd.md && echo "Guia secretos CD lista"`.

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

> **Salida esperada:**
> ```text
> Guia secretos CD lista
> ```

> **Trampa común:** Codificar un secreto en `base64` e imprimirlo en CI para depurarlo: el enmascarador automático no detecta el texto codificado en base64 y queda visible.

> **Si algo falla:**
> - **Auditoría:** Si un secreto aparece en un log de CI, bórralo y **rótalo** inmediatamente.

> **Dudas frecuentes:**
> - *¿Puedo rotar secretos sin redesplegar CI?* Sí, si la app o External Secrets Operator los leen del Secret Manager.

#### Ejercicio verificable 3
¿Por qué es mejor que la aplicación (o Kubernetes External Secrets) lea las contraseñas directo del Secret Manager en vez de inyectarlas desde GitHub Actions?

**Respuesta esperada:** Porque el pipeline CI nunca necesita tener acceso a las contraseñas reales de producción, reduciendo la superficie de ataque

</details>

> **Hacia dónde vamos:** Ya tienes listo *Workflow .github/workflows/cd.yml con staging, aprobación de producción y OIDC* dentro de `~/labs/cicd/aurora-ci`. En el [Módulo 6: Estrategias de despliegue](/curso/cicd/6) continuaremos sobre estos mismos archivos para avanzar a **Despliegues sin caídas: Rolling, Blue-Green, Canary y rollback automático**.
