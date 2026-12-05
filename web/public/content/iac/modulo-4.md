# Módulo 4: Seguridad en IaC: OIDC sin claves, variables efímeras y CI/CD

> Automatiza despliegues de infraestructura en equipo sin guardar credenciales permanentes en GitHub ni exponer secretos dentro de los planes o del archivo de estado.

## Aprende construyendo

### Tema 1: Protección de secretos (`sensitive` / `ephemeral`) y análisis estático · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir qué oculta `sensitive = true` en consola frente a su persistencia real en `.tfstate`;
- aprovechar variables y recursos `ephemeral` (Terraform 1.10+) para evitar guardar secretos efímeros en el estado;
- ejecutar validación estática (`fmt`, `validate`, `tflint`, `checkov`) antes de abrir un PR.

> **Problema real:** marcas la variable `db_password` como `sensitive = true` pensando que quedó cifrada, pero luego subes o compartes el estado o das lectura amplia en S3 y cualquiera ve la contraseña en texto plano dentro de `terraform.tfstate`.

> **Modelo mental:** `sensitive = true` pone un velo sobre la salida en terminal (`(sensitive value)`), pero `terraform.tfstate` sigue guardando en JSON todo recurso persistido salvo que uses atributos write-only o bloques `ephemeral`. Por eso el bucket del state exige cifrado KMS + acceso mínimo estricto.

#### Cómo funciona

```mermaid
flowchart LR
  Input["variable secret (ephemeral = true)"] -->|"No se escribe en tfstate"| Exec["Usada solo durante apply / sesión"]
  Static["terraform fmt -check + validate + checkov"] -->|"Bloquea buckets públicos / IAM abierto"| PR["Pull Request seguro"]
```

Mientras `sensitive = true` solo oculta el valor en la terminal (`(sensitive value)`) pero sigue guardándolo en texto plano dentro de `terraform.tfstate`, marcar una variable con `ephemeral = true` (Terraform 1.10+) la mantiene solo en memoria durante la ejecución sin persistirla en el plan ni en el estado. En paralelo, ejecutar `terraform fmt -check`, `terraform validate` y `checkov` inspecciona el HCL antes de desplegar. Así el Pull Request bloquea buckets públicos o permisos IAM abiertos antes de tocar producción.

#### Glosario del tema
- **Atributo `ephemeral = true`:** marca valores temporales en Terraform 1.10+ que viven únicamente durante la ejecución en memoria sin persistirse en el plan ni en `terraform.tfstate`.
- **Análisis estático de IaC:** escaneo del código HCL previo al despliegue (con herramientas como `tflint`, `checkov` o `trivy config`) para detectar buckets públicos, cifrado desactivado o permisos `*`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Aplica formato estricto, validación y verificación de políticas locales antes de publicar:

```bash
terraform fmt -check -recursive
terraform validate
terraform test
```

```hcl
variable "token_temporal" {
  type      = string
  ephemeral = true
  sensitive = true
}
```

> **Trampa común:** dejar `skip_credentials` o `access_key` / `secret_key` fijos dentro del bloque `provider` en archivos `.tf`: el pipeline debe asumir un rol temporal por **OIDC** (OpenID Connect) en tiempo de ejecución sin llaves IAM permanentes.

#### Ejercicio verificable 1
¿Por qué habilitar `sensitive = true` en una variable NO basta por sí solo para proteger ese valor si el archivo `terraform.tfstate` es accesible por terceros?

**Respuesta esperada:** porque el estado guarda el valor en claro|porque sensitive solo oculta la salida en terminal|el tfstate almacena los valores
</details>

### Tema 2: Flujo GitOps para IaC (`plan` en PR, `apply` en `main` con OIDC) · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- estructurar el flujo estándar de CI para IaC (`plan` comentado en PR -> revisión humana -> `apply` de ese plan en `main`);
- entender la autenticación OIDC entre GitHub Actions y AWS/cloud sin secretos estáticos;
- prevenir desfases entre lo revisado en el PR y lo aplicado en producción.

> **Problema real:** un compañero revisa el PR viendo que solo cambia una etiqueta; mientras tanto alguien más fusiona otro cambio y CI vuelve a calcular `apply -auto-approve` desde cero sin plan guardado, aplicando cambios distintos a los aprobados.

> **Modelo mental:** el plan guardado (`terraform plan -out=tfplan`) es un cheque firmado por monto exacto: después de que el equipo revisa ese plan en el PR, CI ejecuta exactamente ese plan (`terraform apply tfplan`), o falla si la infraestructura cambió entre medias.

#### Cómo funciona

```mermaid
flowchart LR
  PR["Pull Request"] -->|"OIDC rol solo-lectura + plan -out=tfplan"| Review["Revisión de diff en PR"]
  Review -->|"Merge a main"| Apply["CI asume rol deploy + apply tfplan"]
```

1. Al abrir un Pull Request, el runner de CI intercambia un token **OIDC** de corta vida por un rol cloud de solo lectura (sin llaves IAM estáticas) y genera un plan binario con `terraform plan -out=tfplan`.
2. El equipo revisa exactamente ese diff en el PR antes de aprobar el merge, sin arriesgar permisos de escritura en ramas no fusionadas.
3. Tras fusionar en `main`, CI asume el rol de despliegue y ejecuta `terraform apply tfplan`, aplicando únicamente lo revisado o fallando si la infraestructura cambió entre medias.

#### Glosario del tema
- **OIDC (*OpenID Connect*) en CI:** intercambio de un token firmado de corta vida del runner de CI por credenciales temporales de un rol cloud, eliminando `AWS_ACCESS_KEY_ID` estáticas en los secretos del repo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Estructura de workflow reproducible en `.github/workflows/iac.yml` separando validación y `plan` en PR del despliegue controlado en `main`:

```yaml
jobs:
  plan:
    runs-on: ubuntu-latest
    permissions:
      id-token: write
      contents: read
    steps:
      - uses: actions/checkout@v4
      - uses: hashicorp/setup-terraform@v3
      - run: terraform fmt -check -recursive
      - run: terraform init -input=false
      - run: terraform validate
      - run: terraform test
      - run: terraform plan -no-color -out=tfplan
```

> **Trampa común:** otorgar permisos de administrador global al rol usado en el job de `plan` durante Pull Requests (donde cualquiera con permiso de fork o rama podría ejecutar código en CI). Usa un rol separado de solo lectura para `plan` en PR y restringe el rol de escritura a `main` con aprobación de entorno.

#### Ejercicio verificable 2
¿Qué archivo binario genera `terraform plan -out=tfplan` para garantizar que `terraform apply` ejecute exactamente los cambios aprobados en revisión?

**Respuesta esperada:** tfplan|plan guardado
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Ejecuta en secuencia `terraform fmt -check -recursive && terraform validate && terraform test && terraform plan -out=tfplan` sobre tu módulo HCL completo verificando cero errores y código formateado.
