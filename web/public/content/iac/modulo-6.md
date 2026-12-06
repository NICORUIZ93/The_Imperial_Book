# Módulo 6: Redes en la nube como código: VPC, subredes públicas/privadas y Security Groups

> **De dónde venimos:** En el [Módulo 5: Estado remoto y Locking](/curso/iac/5) dejaste listo en `~/labs/iac/aurora-infra`: *Plantilla de backend remoto cifrado con locking y separación de entornos dev/prod*. Seguimos trabajando dentro de **la misma carpeta `~/labs/iac/aurora-infra`** de **Infraestructura Tienda Aurora (aurora-infra)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Redes en la nube como código: VPC, subredes públicas/privadas y Security Groups**.

## Aprende construyendo

### Tema 1: Anatomía de una VPC multi-zona: subredes públicas, privadas y aisladas · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- reservar bloques grandes (ej. `10.0.0.0/16`) sin solapar entre `dev` (`10.1.0.0/16`) y `prod` (`10.0.0.0/16`): Permite conectar redes (*peering*) en el futuro sin conflictos
- repartir cada capa en al menos 2 o 3 zonas de disponibilidad: Alta disponibilidad real
- usar `cidrsubnet` para dividir subredes limpiamente: Cero errores aritméticos

> **Antes de empezar:** Una regla de oro en la nube: **tu API y tu base de datos NUNCA viven en subredes públicas con IP pública**; solo el balanceador de carga (ALB/NLB) vive en la subred pública.

> **Problema real:** Desplegar servidores y bases de datos en la VPC por defecto con IP pública los expone a miles de escaneos por minuto.

> **Modelo mental:** Una VPC en 3 capas es una casa segura: el jardín frontal (**subredes públicas**: balanceador + NAT), el salón cerrado (**subredes privadas**: APIs/Kubernetes) y la caja fuerte sin salida a internet (**subredes aisladas**: PostgreSQL/Redis).

#### Cómo funciona

```mermaid
flowchart LR
  Int["Internet"] --> Pub["Subred Pública (Load Balancer)"] --> Priv["Subred Privada (API / K8s)"] --> Iso["Subred Aislada (PostgreSQL)"]
```

1. **Reservar bloques grandes (ej. `10.0.0.0/16`) sin solapar entre `dev` (`10.1.0.0/16`) y `prod` (`10.0.0.0/16`):** Permite conectar redes (*peering*) en el futuro sin conflictos.
2. **Repartir cada capa en al menos 2 o 3 zonas de disponibilidad:** Alta disponibilidad real.
3. **Usar `cidrsubnet` para dividir subredes limpiamente:** Cero errores aritméticos.

#### Glosario del tema
- **VPC:** Red privada virtual aislada dentro de un proveedor cloud donde controlas rangos IP, rutas y firewalls.
- **NAT Gateway:** Puerta gestionada que permite a instancias en subredes privadas salir a internet (para bajar parches) sin aceptar conexiones entrantes.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura Tienda Aurora (aurora-infra)** · Carpeta única `~/labs/iac/aurora-infra` · Archivo que creas o editas ahora: `docs/vpc-topologia.tf.example` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/iac/aurora-infra`: `docs/funciones-hcl.md` · Comando para probarlo: `test -f docs/vpc-topologia.tf.example && echo "Topologia VPC multi-zona lista"`.

Asegúrate de estar dentro de `~/labs/iac/aurora-infra` y crea o actualiza `docs/vpc-topologia.tf.example`:

```hcl
# Cálculo determinista de subredes multi-zona desde una VPC /16:
# vpc_cidr         = "10.0.0.0/16"
# subredes_publicas = [cidrsubnet("10.0.0.0/16", 8, 1), cidrsubnet("10.0.0.0/16", 8, 2)]
# subredes_privadas = [cidrsubnet("10.0.0.0/16", 8, 11), cidrsubnet("10.0.0.0/16", 8, 12)]
# subredes_datos    = [cidrsubnet("10.0.0.0/16", 8, 21), cidrsubnet("10.0.0.0/16", 8, 22)]
```

Ejecuta en tu terminal dentro de `~/labs/iac/aurora-infra`:

```bash
test -f docs/vpc-topologia.tf.example && echo "Topologia VPC multi-zona lista"
```

Separar los rangos (1–2 públicas, 11–12 privadas, 21–22 datos) hace obvio al instante a qué capa pertenece cualquier IP en un log.

> **Salida esperada:**
> ```text
> Topologia VPC multi-zona lista
> ```

> **Trampa común:** Asignar el mismo rango `10.0.0.0/16` a todas las VPCs de la empresa y descubrir meses después que no puedes unirlas con VPC Peering o VPN.

> **Si algo falla:**
> - **Planificación CIDR:** Reserva `10.0.0.0/16` para prod, `10.1.0.0/16` para staging y `10.2.0.0/16` para dev.

> **Dudas frecuentes:**
> - *¿Necesito un NAT Gateway por cada zona?* En producción crítica sí (evita punto único de fallo y tráfico cross-AZ); en `dev` basta 1 NAT Gateway para ahorrar costes.

#### Ejercicio verificable 1
¿Por qué es importante asignar rangos CIDR distintos a las VPC de `dev`, `staging` y `prod`?

**Respuesta esperada:** Para evitar solapamiento de direcciones IP si alguna vez necesitas interconectarlas mediante VPN, Transit Gateway o VPC Peering

</details>

### Tema 2: Security Groups encadenados por referencia (nunca 0.0.0.0/0 interno) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar recursos independientes de regla (`aws_vpc_security_group_ingress_rule`): Evita conflictos al mezclar reglas inline y separadas
- eliminar por completo el puerto `22` (ssh) abierto a `0.0.0.0/0`: Usa AWS SSM Session Manager / GCP IAP o VPN
- auditar automáticamente reglas `0.0.0.0/0` en ci con checkov/trivy: Cero puertas abiertas por descuido

> **Antes de empezar:** En lugar de abrir el puerto `5432` de PostgreSQL a toda la subred o a `0.0.0.0/0`, un Security Group en la nube permite referenciar el **ID del Security Group de la API**.

> **Problema real:** Reglas de firewall abiertas a `0.0.0.0/0` en puertos `22`, `5432` o `6379`.

> **Modelo mental:** Encadenar Security Groups es pedir gafete en cada puerta: el LB acepta `443` de internet -> la API acepta `8080` **solo desde el SG del LB** -> PostgreSQL acepta `5432` **solo desde el SG de la API**.

#### Cómo funciona

```mermaid
flowchart LR
  SG1["SG Balanceador (:443 internet)"] --> SG2["SG API (:8080 solo desde SG1)"] --> SG3["SG DB (:5432 solo desde SG2)"]
```

1. **Usar recursos independientes de regla (`aws_vpc_security_group_ingress_rule`):** Evita conflictos al mezclar reglas inline y separadas.
2. **Eliminar por completo el puerto `22` (SSH) abierto a `0.0.0.0/0`:** Usa AWS SSM Session Manager / GCP IAP o VPN.
3. **Auditar automáticamente reglas `0.0.0.0/0` en CI con Checkov/Trivy:** Cero puertas abiertas por descuido.

#### Glosario del tema
- **Security Group:** Firewall virtual stateful adherido a interfaces de red que filtra tráfico entrante y saliente por puerto y origen.
- **Stateful firewall:** Permite automáticamente el tráfico de respuesta de una conexión ya autorizada.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura Tienda Aurora (aurora-infra)** · Carpeta única `~/labs/iac/aurora-infra` · Archivo que creas o editas ahora: `docs/security-groups-patron.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/iac/aurora-infra`: `docs/vpc-topologia.tf.example` · Comando para probarlo: `test -f docs/security-groups-patron.md && echo "Patron Security Groups listo"`.

Asegúrate de estar dentro de `~/labs/iac/aurora-infra` y crea o actualiza `docs/security-groups-patron.md`:

```markdown
# Cadena de confianza en Security Groups
1. `sg_alb`: permite TCP 443 desde `0.0.0.0/0`.
2. `sg_api`: permite TCP 8080 únicamente desde `source_security_group_id = sg_alb.id`.
3. `sg_db`: permite TCP 5432 únicamente desde `source_security_group_id = sg_api.id`.
```

Ejecuta en tu terminal dentro de `~/labs/iac/aurora-infra`:

```bash
test -f docs/security-groups-patron.md && echo "Patron Security Groups listo"
```

Aunque la IP de una instancia de la API cambie al escalar, sigue teniendo el gafete `sg_api` y accede limpiamente a la BD.

> **Salida esperada:**
> ```text
> Patron Security Groups listo
> ```

> **Trampa común:** Mezclar bloques `ingress {}` inline dentro de `aws_security_group` con recursos `aws_security_group_rule` externos: Terraform borra y vuelve a crear las reglas en bucle en cada `apply`.

> **Si algo falla:**
> - **Regla:** Elige siempre recursos de regla independientes (`aws_vpc_security_group_ingress_rule`).

> **Dudas frecuentes:**
> - *¿Qué son VPC Endpoints?* Permiten hablar con S3/Secrets Manager por la red privada de la nube sin salir por NAT Gateway (más seguro y más barato).

#### Ejercicio verificable 2
¿Qué ventaja tiene permitir en `sg_db` tráfico al puerto `5432` desde `sg_api` en lugar de usar direcciones IP fijas?

**Respuesta esperada:** Funciona automáticamente al escalar o reemplazar servidores de la API sin exponer la base de datos a otros recursos de la red

</details>

### Tema 3: Bases de datos, almacenamiento cifrado e IAM de mínimo privilegio como código · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- exigir `publicly_accessible = false` y `storage_encrypted = true` en bases de datos: Innegociable en producción
- activar `block_public_acls` / `public_access_prevention = enforced` en buckets: Cero filtraciones accidentales de archivos
- definir políticas iam en código con `data "aws_iam_policy_document"` especificando acciones y arns exactos: Validado en sintaxis y revisable en PR

> **Antes de empezar:** Todo recurso de datos (RDS/Cloud SQL, S3/GCS) y todo permiso IAM deben nacer cifrados, privados y con permisos mínimos desde el primer `apply`.

> **Problema real:** Crear un bucket S3 público por error o una política IAM con `"Action": "*", "Resource": "*"`.

> **Modelo mental:** En IaC el «seguro por defecto» se escribe una sola vez en tu módulo: todo bucket nace con bloqueo público total + cifrado + versionado; toda base de datos nace sin acceso público + Multi-AZ en prod + backups automáticos.

#### Cómo funciona

```mermaid
flowchart LR
  ModDB["Módulo BD seguro"] --> D1["publicly_accessible = false"]
  ModDB --> D2["storage_encrypted = true + backups + deletion_protection"]
```

1. **Exigir `publicly_accessible = false` y `storage_encrypted = true` en bases de datos:** Innegociable en producción.
2. **Activar `block_public_acls` / `public_access_prevention = enforced` en buckets:** Cero filtraciones accidentales de archivos.
3. **Definir políticas IAM en código con `data "aws_iam_policy_document"` especificando acciones y ARNs exactos:** Validado en sintaxis y revisable en PR.

#### Glosario del tema
- **`public_access_prevention`:** Bloqueo a nivel de bucket/cuenta que impide hacer público un bucket de almacenamiento por error.
- **Mínimo privilegio IAM:** Conceder a cada servicio solo las acciones y recursos exactos que necesita (nunca `*`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura Tienda Aurora (aurora-infra)** · Carpeta única `~/labs/iac/aurora-infra` · Archivo que creas o editas ahora: `docs/datos-iam-seguros.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/iac/aurora-infra`: `docs/security-groups-patron.md` · Comando para probarlo: `test -f docs/datos-iam-seguros.md && echo "Checklist datos e IAM listo"`.

Asegúrate de estar dentro de `~/labs/iac/aurora-infra` y crea o actualiza `docs/datos-iam-seguros.md`:

```markdown
# Checklist de seguridad en módulos de datos e IAM
- **BD:** `publicly_accessible = false`, cifrado KMS, backups automáticos y `deletion_protection = true`.
- **Buckets:** bloqueo público activo, cifrado por defecto, versionado y reglas de ciclo de vida.
- **IAM:** acciones y ARNs específicos; cero `"*"` en permisos de aplicación.
```

Ejecuta en tu terminal dentro de `~/labs/iac/aurora-infra`:

```bash
test -f docs/datos-iam-seguros.md && echo "Checklist datos e IAM listo"
```

Incrustar estos 3 controles en tus módulos hace que sea más fácil hacer las cosas bien que hacerlas inseguras.

> **Salida esperada:**
> ```text
> Checklist datos e IAM listo
> ```

> **Trampa común:** Generar contraseñas de BD y guardarlas fijas en `variables.tf`: usa `manage_master_user_password = true` (AWS RDS/Secrets Manager) o un gestor externo.

> **Si algo falla:**
> - **Nota:** Habilitar `deletion_protection = true` únicamente cuando `var.entorno == "prod"` te permite destruir `dev` sin fricción.

> **Dudas frecuentes:**
> - *¿Cómo evito costes olvidados en `dev`?* Etiquetando todos los recursos con `Env = dev` y apagando instancias de desarrollo fuera de horario laboral.

#### Ejercicio verificable 3
¿Qué tres parámetros mínimos de seguridad debe fijar siempre un módulo IaC de base de datos relacional en producción?

**Respuesta esperada:** publicly_accessible = false, cifrado de almacenamiento (storage_encrypted = true) y deletion_protection = true con backups automáticos

</details>

> **Hacia dónde vamos:** Ya tienes listo *Diseño declarativo de topología VPC multi-zona con mínimo privilegio en aurora-infra* dentro de `~/labs/iac/aurora-infra`. En el [Módulo 7: Drift, Import y Testing](/curso/iac/7) continuaremos sobre estos mismos archivos para avanzar a **Operación avanzada: Drift Detection, Import, refactor seguro (moved) y testing IaC**.
