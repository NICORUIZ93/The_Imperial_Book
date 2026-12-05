# Módulo 7: Seguridad de supply chain (SBOM, OIDC sin secretos estáticos, canary/blue-green y rollback automático)

> **Tu punto de partida real:** Ya construyes pipelines rápidos, pruebas de contrato, builds OCI multi-arch, entregas progresivas y métricas DORA. En este capítulo maestro final blinda tu cadena de entrega de punta a punta: **elimina llaves cloud estáticas usando OIDC y SHA pinning**, genera inventarios **SBOM CycloneDX + firma criptográfica SLSA/Cosign**, y cierra un despliegue **Canary/Blue-Green con verificación automática y rollback ante caída de tasa de éxito**.

> **De dónde venimos:** En el [Módulo 6: GitOps y DORA](/curso/cicd/6) cerraste *Flujo CI->GitOps desacoplado con Argo Rollouts y cálculo automatizado de métricas DORA*. Ahora abres `~/labs/cicd/m7` dentro del proyecto **Pipeline de la API** para dar el siguiente paso lógico: **Seguridad de supply chain (SBOM, OIDC sin secretos estáticos, canary/blue-green y rollback automático)**.

## Aprende construyendo

### Tema 1: Federación OIDC sin secretos estáticos y Actions fijadas por SHA · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- sustituir claves largas estáticas (`AWS_ACCESS_KEY_ID` / `AZURE_CLIENT_SECRET`) en secretos de CI por **federación OIDC (*OpenID Connect*)** temporal de corta duración (`id-token: write`);
- proteger tus workflows frente a secuestros de etiquetas fijando toda GitHub Action externa por su **commit SHA completo de 40 caracteres**;
- configurar reglas mínimas de confianza (*Trust Policy*) restringiendo qué repositorio y qué rama exacta (`repo:org/app:ref:refs/heads/main`) pueden asumir el rol cloud.

> **Antes de seguir:** En los últimos años los mayores incidentes de seguridad en CI/CD no atacaron la aplicación web sino al propio pipeline (*Supply Chain Attacks*), robando llaves cloud fijas guardadas en `Secrets` o modificando etiquetas móviles como `@v4` de acciones populares de terceros.

> **Problema real:** Guardas unas credenciales IAM estáticas `AWS_ACCESS_KEY_ID` y `AWS_SECRET_ACCESS_KEY` de un usuario administrador en GitHub Secrets porque "es cómodo". Meses después, una GitHub Action de terceros (`@v4`) sufre un ataque en el que los atacantes reescriben la etiqueta móvil `@v4` para inyectar 5 líneas que vuelcan todas las variables de entorno hacia un servidor externo: el pipeline envía tus llaves perpetuas de AWS y compromete toda la cuenta cloud.

> **Modelo mental:**
> - **OIDC sin secretos estáticos:** En lugar de guardar una llave física eterna debajo del felpudo (`Secrets`), GitHub/GitLab emite un **pase temporal criptográfico firmado** (`JWT OIDC`) válido solo durante los 10 minutos de ese job concreto y diciendo *"soy exactamente el repo `mi-org/api` corriendo en la rama `main`"*. AWS/GCP/Azure verifica la firma y entrega credenciales temporales efímeras (y rechaza automáticamente si el token viene de un PR o rama distinta).
> - **Pinning por SHA (`uses: actions/checkout@b4ffde65... # v4.1.1`):** Aunque alguien piratee la etiqueta móvil `@v4` en el futuro, el commit SHA exacto en Git es criptográficamente inmutable.

#### Cómo funciona

```mermaid
flowchart LR
  Job["Job CI con permissions: id-token: write"] -->|"Solicita JWT OIDC firmado"| GH["GitHub OIDC Provider"]
  GH -->|"Token JWT con sub=repo:org/api:ref:refs/heads/main"| Cloud["AWS STS / GCP / Azure"]
  Cloud -->|"Valida Trust Policy estricta"| Temp["Credenciales STS temporales (~15m) sin secretos guardados"]
```

1. **Permiso obligatorio `id-token: write`:** Sin este permiso explícito, el runner no puede pedir el token OIDC; combina siempre con `contents: read` (mínimo privilegio).
2. **Condición estricta en Trust Policy:** Nunca pongas `repo:mi-org/*` abierto; acota exactamente el repositorio y la rama o entorno (`repo:mi-org/api:environment:production`) para que una rama de desarrollo no asuma el rol de producción.
3. **Renovación de SHAs automática:** Mantén actualizados los commit SHAs fijados usando **Dependabot** (`package-ecosystem: "github-actions"`) o **Renovate** para recibir PRs automáticos auditables ante parches de seguridad.

#### Glosario del tema
- **Federación OIDC en CI:** Protocolo estándar donde el proveedor de CI emite tokens JWT de identidad verificables por AWS, Azure o GCP para intercambiarlos por credenciales temporales sin almacenar secretos estáticos.
- **SHA Pinning:** Práctica de referenciar acciones o imágenes externas en CI usando su hash de commit Git completo (40 hexadecimales) o digest `@sha256` en lugar de tags mutables (`@v4`, `:latest`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline de la API** · Carpeta `~/labs/cicd/m7` · Archivo/entorno `.gitlab-ci.yml` · Estado previo: arrancas limpio en `~/labs/cicd/m7` tras completar la preparación inicial del capítulo · Ejecución: `mkdir -p ~/cicd-lab-m7/oidc/.github/workflows && cd ~/cicd-lab-m7/oidc`.

Escribe una Trust Policy estricta de AWS IAM para OIDC (aplicable tanto en AWS real como en pruebas de políticas) y un workflow GitHub Actions endurecido con `id-token: write`, mínimo privilegio y acciones fijadas por SHA completo:

```bash
mkdir -p ~/cicd-lab-m7/oidc/.github/workflows && cd ~/cicd-lab-m7/oidc
cat <<'EOF' > trust-policy-oidc.json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Federated": "arn:aws:iam::123456789012:oidc-provider/token.actions.githubusercontent.com"
      },
      "Action": "sts:AssumeRoleWithWebIdentity",
      "Condition": {
        "StringEquals": {
          "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
          "token.actions.githubusercontent.com:sub": "repo:mi-org/mi-api:environment:production"
        }
      }
    }
  ]
}
EOF

cat <<'EOF' > .github/workflows/oidc-secure.yml
name: Deploy Seguro con OIDC y SHA Pinning
on:
  push:
    branches: [main]

permissions: {}

jobs:
  deploy_prod:
    runs-on: ubuntu-latest
    environment: production
    permissions:
      id-token: write
      contents: read
    steps:
      - uses: actions/checkout@b4ffde65f46336ab88eb53be808477a3936bae11 # v4.1.1

      - name: Obtener credenciales temporales via OIDC (sin static keys)
        uses: aws-actions/configure-aws-credentials@e3dd6a429d7300a6a4c196126e0e55bf63833e12 # v4.0.2
        with:
          role-to-assume: arn:aws:iam::123456789012:role/ci-deploy-prod
          aws-region: us-east-1
EOF

grep -nE "permissions:|id-token:|@[0-9a-f]{40}" .github/workflows/oidc-secure.yml
```

> **Salida esperada:** El workflow arranca con `permissions: {}` global vacío (bloqueando permisos heredados), concede `id-token: write` + `contents: read` únicamente al job `deploy_prod` ligado al entorno protegido `production`, y fija todas las acciones externas por hash SHA de 40 caracteres dejando comentarios humanos con la versión legible.

> **Trampa común:** Escribir en la Trust Policy `"StringLike": { "...:sub": "repo:mi-org/mi-api:*" }` con comodín `*`: cualquier desarrollador con permiso de abrir un Pull Request o crear una rama `prueba-hack` podrá asumir el rol de producción. Restringe siempre a `:environment:production` o `:ref:refs/heads/main`.

> **Si algo falla:**
> - **`Error: Could not assume role with OIDC: Not authorized to perform sts:AssumeRoleWithWebIdentity`:** Compara exactamente el campo `sub` enviado por GitHub (cuando usas `environment: production`, el `sub` cambia de `ref:refs/heads/main` a `environment:production`!).

> **Dudas frecuentes:**
> - *¿Funciona el mismo patrón en GitLab CI?* Sí: GitLab CI emite `id_tokens: { AWS_OIDC_TOKEN: { aud: https://sts.amazonaws.com } }` directamente en `.gitlab-ci.yml` sin usar secretos estáticos.

#### Ejercicio verificable 1
Cuando configuras un job de GitHub Actions con `environment: production` para asumir un rol cloud mediante OIDC, ¿qué valor exacto debes exigir en la condición `sub` de tu política de confianza para impedir que otras ramas o Pull Requests asuman ese rol?

**Respuesta esperada:** repo:<org>/<repo>:environment:production
</details>

### Tema 2: SBOM CycloneDX, escaneo de vulnerabilidades y firma SLSA con `Cosign` · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- generar un **SBOM** (*Software Bill of Materials*) en formato estándar **CycloneDX** o **SPDX** detallando cada paquete dentro de tu imagen;
- bloquear imágenes con CVEs corregibles críticos mediante **Trivy** antes de llegar al registro o clúster;
- firmar el digest `@sha256` exacto con **Sigstore Cosign** (y generar atestación **SLSA Provenance**) demostrando quién compiló esa imagen y desde qué repositorio.

> **Antes de seguir:** Cuando aparece una vulnerabilidad masiva mundial (como Log4Shell o XZ Utils), si no tienes un **SBOM** guardado de cada imagen en producción, pierdes días abriendo contenedores uno por uno para averiguar qué versión exacta de cada librería llevan dentro.

> **Problema real:** Despliegas una imagen compilada en otro servidor o alguien sube un tag manual desde su portátil saltándose las pruebas de seguridad del pipeline. Además, un auditor pregunta qué versión de `openssl` corre dentro de producción y nadie tiene inventario verificable.

> **Modelo mental:** Tres piezas blindan tu artefacto publicado:
> 1. **SBOM (Lista de ingredientes):** Archivo JSON **CycloneDX** generado con `trivy` o `syft` que enumera cada paquete SO y dependencia Node/Python/Java contenida en esa imagen.
> 2. **Escáner CVE (`trivy` / `grype`):** Inspecciona los ingredientes contra bases de vulnerabilidades; usando `--ignore-unfixed --severity CRITICAL,HIGH --exit-code 1` bloquea únicamente fallos graves que **sí** tienen actualización disponible.
> 3. **Firma `Cosign` + Atestación SLSA:** Sella criptográficamente el **digest `@sha256`** usando el token OIDC del propio workflow (`cosign sign --yes repo/app@sha256:...`), permitiendo luego que Kubernetes (vía **Kyverno** o **OPA Gatekeeper**) rechace cualquier imagen no firmada por tu CI oficial.

#### Cómo funciona

```mermaid
flowchart LR
  Img["Imagen OCI @sha256"] -->|"trivy image --format cyclonedx"| SBOM["sbom.cdx.json (ingredientes)"]
  Img -->|"trivy --ignore-unfixed --exit-code 1"| Gate["Quality Gate CVE"]
  Gate -->|"Pasa sin críticos"| Sign["cosign sign (keyless OIDC -> Rekor log)"]
  Sign -->|"Verifica antes de arrancar"| K8s["Admission Controller en Clúster"]
```

1. **Firmar por digest, nunca por tag:** `cosign sign ghcr.io/org/app@sha256:...` vincula la firma a esos bytes exactos, nunca a un `:latest` mutable.
2. **Firma Keyless con Sigstore (Fulcio + Rekor):** Gracias al token OIDC del Tema 1, Cosign obtiene un certificado efímero vinculado al workflow exacto (`certificate-identity` + `certificate-oidc-issuer`) sin gestionar llaves privadas en disco ni en Secrets.
3. **Verificación previa al despliegue:** Cualquier consumidor (o Kyverno en el clúster) verifica con `cosign verify --certificate-identity=... --certificate-oidc-issuer=https://token.actions.githubusercontent.com ghcr.io/org/app@sha256:...`.

#### Glosario del tema
- **SBOM (*Software Bill of Materials*):** Inventario legible por máquina (en formato **CycloneDX** o **SPDX**) de todos los componentes, librerías y dependencias de software incluidos en un artefacto o imagen OCI.
- **Sigstore Cosign y SLSA:** `Cosign` firma y verifica criptográficamente imágenes y SBOMs OCI (soportando modo *keyless* con OIDC); **SLSA** es el marco de niveles que garantiza la procedencia verificable del artefacto compilado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline de la API** · Carpeta `~/labs/cicd/m7` · Archivo/entorno `sbom-alpine.cdx.json` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/cicd/m7` · Ejecución: `mkdir -p ~/cicd-lab-m7/supply-chain && cd ~/cicd-lab-m7/supply-chain`.

Genera localmente un SBOM CycloneDX real de una imagen `alpine:3.20` usando `aquasec/trivy` en Docker, ejecuta un escaneo estricto ignorando CVEs sin parche (`--ignore-unfixed`) y revisa los comandos exactos de firma y verificación `cosign`:

```bash
mkdir -p ~/cicd-lab-m7/supply-chain && cd ~/cicd-lab-m7/supply-chain
docker pull alpine:3.20

# 1. Generar inventario SBOM CycloneDX JSON
docker run --rm -v /var/run/docker.sock:/var/run/docker.sock \
  aquasec/trivy:0.57.1 image --format cyclonedx --output - alpine:3.20 > sbom-alpine.cdx.json

head -n 15 sbom-alpine.cdx.json
echo "Componentes detectados en SBOM:"
grep -c '"bom-ref"' sbom-alpine.cdx.json || true

# 2. Gate de vulnerabilidades con parche disponible
docker run --rm -v /var/run/docker.sock:/var/run/docker.sock \
  aquasec/trivy:0.57.1 image --severity CRITICAL,HIGH --ignore-unfixed --exit-code 1 alpine:3.20
```

> **Salida esperada:** Crea `sbom-alpine.cdx.json` con `"bomFormat": "CycloneDX"`, lista decenas de componentes (`busybox`, `musl`, `openssl`, etc.) y el escaneo con `--ignore-unfixed` pasa con código `0` si no existen CVEs graves pendientes con parche. En CI, tras publicar y obtener `${{ steps.build.outputs.digest }}`, firmas con `cosign sign --yes "ghcr.io/${{ github.repository }}@${{ steps.build.outputs.digest }}"`.

> **Trampa común:** Activar `--exit-code 1` en Trivy sin `--ignore-unfixed` sobre imágenes base oficiales: cuando aparece una vulnerabilidad nueva de Linux que ni siquiera Debian ni Alpine han parcheado aún aguas arriba, bloqueas el 100 % de tus despliegues de emergencia durante días sin que el desarrollador tenga solución posible. Usa `--ignore-unfixed` para la puerta bloqueante diaria y monitoriza los *unfixed* en un tablero informativo aparte.

> **Si algo falla:**
> - **Al ejecutar `cosign verify` falla por diferencia de identidad:** Asegúrate de pasar exactamente la URL completa del workflow firmante en `--certificate-identity-regexp` (ej. `^https://github\.com/mi-org/mi-api/\.github/workflows/release\.yml@refs/heads/main$`) y `--certificate-oidc-issuer=https://token.actions.githubusercontent.com`.

> **Dudas frecuentes:**
> - *¿Puedo adjuntar el archivo `sbom-alpine.cdx.json` directamente al manifiesto de la imagen en el registro?* Sí: con `cosign attest --yes --predicate sbom-alpine.cdx.json --type cyclonedx repo/app@sha256:...` la lista de ingredientes firmada viaja pegada a la imagen en el propio registro OCI.

#### Ejercicio verificable 2
Al configurar una puerta de seguridad bloqueante con `trivy image --severity CRITICAL,HIGH --exit-code 1`, ¿qué bandera adicional evita bloquear despliegues urgentes por vulnerabilidades que todavía no tienen ninguna versión parcheada disponible en el proveedor?

**Respuesta esperada:** --ignore-unfixed
</details>

### Tema 3: Canary/Blue-Green verificado con rollback automático por tasa de error · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- conectar todo el ciclo de entrega desde el commit hasta un despliegue **Canary o Blue-Green** con verificación automática de salud y tasa de error;
- implementar un **bucle de verificación post-despliegue** que dispara **rollback automático** si la tasa de error HTTP `5xx` supera un umbral (ej. `> 2 %`);
- verificar que la versión anterior sigue siendo compatible y ensayar el rollback regularmente.

> **Antes de seguir:** Un despliegue automatizado que nunca verifica qué pasó durante los primeros minutos tras recibir tráfico real deja al usuario como tester involuntario; y un botón de rollback que nunca se ensaya suele fallar el día de la crisis real.

> **Problema real:** Un pipeline CI/CD despliega `v2.4.0` a las 17:55 del viernes. El script dice `"Deploy completed!"` y todo el equipo apaga el ordenador. Tres minutos después un bug silencioso en la caché provoca un `8 %` de errores `500` para usuarios autenticados; nadie lo ve hasta el sábado por la mañana, causando 14 horas de caída.

> **Modelo mental:** El cierre maestro de CI/CD conecta el **despliegue progresivo** con un **guardián automático en la puerta de salida**:
> 1. Despliega `v2` al `10 %` (Canary) o al slot de vista previa (Blue-Green + smoke test Newman).
> 2. Durante una ventana de observación (por ejemplo 3 minutos en pipeline o en `Argo Rollouts`), consulta métricas reales de tasa de error y latencia.
> 3. Si `error_rate > 2 %` (o falla el chequeo de salud/contrato), **ejecuta automáticamente el rollback** a la revisión anterior sana y notifica el incidente con evidencia antes de terminar el job con fallo.

#### Cómo funciona

```mermaid
flowchart LR
  Build["CI: Test + Trivy + SBOM + Cosign"] -->|"OIDC sin secretos"| Canary["Canary 10% / Blue-Green Preview"]
  Canary --> Check{"Error rate <= 2% y Newman OK?"}
  Check -->|"Sí"| Full["Promueve 100% + Marca DORA Éxito"]
  Check -->|"No (> 2% errores)"| Rollback["Rollback automático a versión previa + Alerta"]
```

1. **Verificación activa + pasiva:** Combina pruebas activas contra el slot previo (*smoke test* con Newman sobre `preview`) con observación pasiva de métricas reales en el porcentaje canario (`error_rate <= 2 %`).
2. **Rollback ensayado y compatibilidad:** El rollback automático solo funciona si mantienes el artefacto anterior disponible en el registro/clúster y aplicaste cambios de base de datos compatibles hacia atrás (Expand-Contract).
3. **Cierre limpio de observabilidad:** Marca el despliegue con una anotación en Grafana/Prometheus y registra si hubo rollback para alimentar el *Change Failure Rate* de DORA.

#### Glosario del tema
- **Rollback automático por métricas:** Mecanismo dentro de CD (Argo Rollouts, Flagger o script verificador post-deploy) que revierte automáticamente a la última versión estable cuando la tasa de error o latencia excede el umbral definido.
- **Smoke Test post-despliegue:** Conjunto corto y rápido de comprobaciones críticas ejecutadas inmediatamente tras desplegar sobre el nuevo entorno antes de darle el 100 % del tráfico.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline de la API** · Carpeta `~/labs/cicd/m7` · Archivo/entorno `verify-and-rollback.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/cicd/m7` · Ejecución: `mkdir -p ~/cicd-lab-m7/auto-rollback && cd ~/cicd-lab-m7/auto-rollback`.

Escribe y ejecuta un script verificador de entrega continua (`verify-and-rollback.mjs`) que simula la comprobación en ventana de un Canary/Blue-Green contra un endpoint de métricas y dispara automáticamente el comando de rollback cuando `errorRate > 0.02`:

```bash
mkdir -p ~/cicd-lab-m7/auto-rollback && cd ~/cicd-lab-m7/auto-rollback
cat <<'EOF' > verify-and-rollback.mjs
// Simula lectura de métricas reales (ej. Prometheus / ALB) tras desplegar Canary 10%
const muestrasCanary = [
  { minuto: 1, totalRequests: 500, errors5xx: 3 },   // 0.6% OK
  { minuto: 2, totalRequests: 600, errors5xx: 24 },  // 4.0% > umbral 2.0%!
];

const UMBRAL_ERROR = 0.02;
let rollbackEjecutado = false;

for (const m of muestrasCanary) {
  const errorRate = m.errors5xx / m.totalRequests;
  console.log(`[Minuto ${m.minuto}] Requests=${m.totalRequests}, 5xx=${m.errors5xx}, ErrorRate=${(errorRate * 100).toFixed(2)}%`);

  if (errorRate > UMBRAL_ERROR) {
    console.error(`ALERTA: ErrorRate ${(errorRate * 100).toFixed(2)}% supera el umbral ${(UMBRAL_ERROR * 100)}%.`);
    console.error('Ejecutando rollback automatico -> kubectl argo rollouts abort / helm rollback / patch selector blue');
    rollbackEjecutado = true;
    break;
  }
}

if (rollbackEjecutado) {
  console.log('Trafico devuelto al 100% hacia version estable anterior.');
  process.exit(1); // Marca el pipeline como fallido para alertar al equipo y registrar CFR en DORA
}
console.log('Canary verificado limpio: promoviendo al 100%.');
EOF

node verify-and-rollback.mjs || echo "Rollback disparado y pipeline marcado para revision (exit=$?)"
```

> **Salida esperada:** En el minuto 1 (`0.60 %`) sigue adelante; en el minuto 2 (`4.00 % > 2 %`) dispara inmediatamente el mensaje de rollback automático y termina con código `1` para notificar fallo y contabilizar la incidencia en DORA.

> **Trampa común:** Hacer que el paso de rollback automático devuelva código `0` al final del job de GitHub Actions: aunque haya revertido el despliegue a salvo, si el workflow termina en verde nadie se entera de que su commit fue rechazado en producción y tus métricas DORA marcarán falsamente `0 %` de fallos. El pipeline debe revertir **y luego salir con código distinto de `0`**.

> **Si algo falla:**
> - **El rollback automático falla porque borraron las imágenes antiguas del registro ECR/GHCR:** Configura políticas de retención en tu registro para conservar siempre al menos las últimas `N` imágenes desplegadas o etiquetadas en producción.

> **Dudas frecuentes:**
> - *¿En producción escribo este bucle en Node.js o lo delego a una herramienta?* En Kubernetes usa **`Argo Rollouts`** o **`Flagger`**, y en AWS CodeDeploy / ECS usa **CloudWatch Alarms configuradas como `rollbackConfiguration`**: el principio lógico es exactamente el mismo que acabas de verificar.

#### Ejercicio verificable 3
Si un paso de verificación Canary en CI detecta una tasa de error del `4 %` (superando el umbral del `2 %`) y ejecuta con éxito el rollback a la versión estable anterior, ¿qué código de salida debe devolver el job final del pipeline y por qué?

**Respuesta esperada:** Código distinto de cero (1) para alertar al equipo de que el cambio nuevo fue revertido y registrar correctamente el incidente en Change Failure Rate (DORA)
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra la ruta completa de CI/CD de cero a experto revisando la cadena completa:
1. Comprueba tus workflows con `permissions: {}` global, `id-token: write` acotado por `environment: production` y acciones externas fijadas por SHA completo de 40 caracteres.
2. Verifica la generación de `sbom-alpine.cdx.json` en formato CycloneDX y el escaneo Trivy con `--ignore-unfixed`.
3. Ejecuta `node verify-and-rollback.mjs` confirmando que al superar el `2 %` de error dispara el rollback y termina con código `1`.

> **Hacia dónde vamos:** ¡Ruta completada de cero a experto! Con *Pipeline de producción endurecido con OIDC, SHA pinning, SBOM CycloneDX, Cosign y rollback automático* cierras el proyecto integral **Pipeline de la API** en `~/labs/cicd`, listo para demostrarlo con pruebas reproducibles y portafolio profesional.
