# Módulo 6: Redes en la nube como código: VPC, subredes públicas/privadas y Security Groups

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Redes en la nube como código: VPC, subredes públicas/privadas y Security Groups**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Anatomía de una VPC multi-zona: subredes públicas, privadas y aisladas**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Redes en la nube como código: VPC, subredes públicas/privadas y Security Groups**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La Infraestructura como Código (IaC) sustituye clics manuales irreproducibles por definiciones versionables, revisables e **idempotentes** respaldadas por un archivo de estado (`state`). El ciclo `plan → review → apply` permite predecir exactamente qué recursos se crearán, modificarán o destruirán antes de tocar producción. En este módulo aplicas exactamente ese principio al trabajar con **Redes en la nube como código: VPC, subredes públicas/privadas y Security Groups**.

**Ficha conceptual (las 5 preguntas clave para Redes en la nube como código: VPC, subredes públicas/privadas y Security Groups):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Redes en la nube como código: VPC, subredes públicas/privadas y Security Groups** dentro de `iac`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Redes en la nube como código: VPC, subredes públicas/privadas y Security Groups** en proyectos de iac. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `iac`. |
| **Por qué se aplica aquí** | Porque dominar **Redes en la nube como código: VPC, subredes públicas/privadas y Security Groups** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Redes en la nube como código: VPC, subredes públicas/privadas y Security Groups**. |


### Tema 1: Anatomía de una VPC multi-zona: subredes públicas, privadas y aisladas · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- reservar bloques grandes (ej. `10.0.0.0/16`) sin solapar entre `dev` (`10.1.0.0/16`) y `prod` (`10.0.0.0/16`): Permite conectar redes (*peering*) en el futuro sin conflictos
- repartir cada capa en al menos 2 o 3 zonas de disponibilidad: Alta disponibilidad real
- usar `cidrsubnet` para dividir subredes limpiamente: Cero errores aritméticos

**Problema real:** Desplegar servidores y bases de datos en la VPC por defecto con IP pública los expone a miles de escaneos por minuto.

**Modelo mental:** Una VPC en 3 capas es una casa segura: el jardín frontal (**subredes públicas**: balanceador + NAT), el salón cerrado (**subredes privadas**: APIs/Kubernetes) y la caja fuerte sin salida a internet (**subredes aisladas**: PostgreSQL/Redis).

#### Cómo funciona

```mermaid
flowchart LR
  Int["Internet"] --> Pub["Subred Pública (Load Balancer)"] --> Priv["Subred Privada (API / K8s)"] --> Iso["Subred Aislada (PostgreSQL)"]
```

1. **Reservar bloques grandes (ej. `10.0.0.0/16`) sin solapar entre `dev` (`10.1.0.0/16`) y `prod` (`10.0.0.0/16`):** Permite conectar redes (*peering*) en el futuro sin conflictos.
2. **Repartir cada capa en al menos 2 o 3 zonas de disponibilidad:** Alta disponibilidad real.
3. **Usar `cidrsubnet` para dividir subredes limpiamente:** Cero errores aritméticos.

#### Conceptos clave
- **VPC:** Red privada virtual aislada dentro de un proveedor cloud donde controlas rangos IP, rutas y firewalls.
- **NAT Gateway:** Puerta gestionada que permite a instancias en subredes privadas salir a internet (para bajar parches) sin aceptar conexiones entrantes.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Topologia VPC multi-zona lista
```

> **Trampa común:** Asignar el mismo rango `10.0.0.0/16` a todas las VPCs de la empresa y descubrir meses después que no puedes unirlas con VPC Peering o VPN.

**Si algo falla:**
- **Planificación CIDR:** Reserva `10.0.0.0/16` para prod, `10.1.0.0/16` para staging y `10.2.0.0/16` para dev.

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

**Problema real:** Reglas de firewall abiertas a `0.0.0.0/0` en puertos `22`, `5432` o `6379`.

**Modelo mental:** Encadenar Security Groups es pedir gafete en cada puerta: el LB acepta `443` de internet -> la API acepta `8080` **solo desde el SG del LB** -> PostgreSQL acepta `5432` **solo desde el SG de la API**.

#### Cómo funciona

```mermaid
flowchart LR
  SG1["SG Balanceador (:443 internet)"] --> SG2["SG API (:8080 solo desde SG1)"] --> SG3["SG DB (:5432 solo desde SG2)"]
```

1. **Usar recursos independientes de regla (`aws_vpc_security_group_ingress_rule`):** Evita conflictos al mezclar reglas inline y separadas.
2. **Eliminar por completo el puerto `22` (SSH) abierto a `0.0.0.0/0`:** Usa AWS SSM Session Manager / GCP IAP o VPN.
3. **Auditar automáticamente reglas `0.0.0.0/0` en CI con Checkov/Trivy:** Cero puertas abiertas por descuido.

#### Conceptos clave
- **Security Group:** Firewall virtual stateful adherido a interfaces de red que filtra tráfico entrante y saliente por puerto y origen.
- **Stateful firewall:** Permite automáticamente el tráfico de respuesta de una conexión ya autorizada.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Patron Security Groups listo
```

> **Trampa común:** Mezclar bloques `ingress {}` inline dentro de `aws_security_group` con recursos `aws_security_group_rule` externos: Terraform borra y vuelve a crear las reglas en bucle en cada `apply`.

**Si algo falla:**
- **Regla:** Elige siempre recursos de regla independientes (`aws_vpc_security_group_ingress_rule`).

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

**Problema real:** Crear un bucket S3 público por error o una política IAM con `"Action": "*", "Resource": "*"`.

**Modelo mental:** En IaC el «seguro por defecto» se escribe una sola vez en tu módulo: todo bucket nace con bloqueo público total + cifrado + versionado; toda base de datos nace sin acceso público + Multi-AZ en prod + backups automáticos.

#### Cómo funciona

```mermaid
flowchart LR
  ModDB["Módulo BD seguro"] --> D1["publicly_accessible = false"]
  ModDB --> D2["storage_encrypted = true + backups + deletion_protection"]
```

1. **Exigir `publicly_accessible = false` y `storage_encrypted = true` en bases de datos:** Innegociable en producción.
2. **Activar `block_public_acls` / `public_access_prevention = enforced` en buckets:** Cero filtraciones accidentales de archivos.
3. **Definir políticas IAM en código con `data "aws_iam_policy_document"` especificando acciones y ARNs exactos:** Validado en sintaxis y revisable en PR.

#### Conceptos clave
- **`public_access_prevention`:** Bloqueo a nivel de bucket/cuenta que impide hacer público un bucket de almacenamiento por error.
- **Mínimo privilegio IAM:** Conceder a cada servicio solo las acciones y recursos exactos que necesita (nunca `*`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Checklist datos e IAM listo
```

**Trampa común:** Generar contraseñas de BD y guardarlas fijas en `variables.tf`: usa `manage_master_user_password = true` (AWS RDS/Secrets Manager) o un gestor externo.

**Si algo falla:**
- **Nota:** Habilitar `deletion_protection = true` únicamente cuando `var.entorno == "prod"` te permite destruir `dev` sin fricción.

#### Ejercicio verificable 3
¿Qué tres parámetros mínimos de seguridad debe fijar siempre un módulo IaC de base de datos relacional en producción?

**Respuesta esperada:** publicly_accessible = false, cifrado de almacenamiento (storage_encrypted = true) y deletion_protection = true con backups automáticos

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Anatomía de una VPC multi-zona: subredes públicas, privadas y aisladas**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Redes en la nube como código: VPC, subredes públicas/privadas y Security Groups** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Se crean servidores manualmente en la consola web después de aplicar Terraform, generando *configuration drift* que se sobrescribe en el siguiente `apply`.

#### Procedimiento recomendado antes de programar (Redes en la nube como código: VPC, subredes públicas/privadas y Security Groups)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Redes en la nube como código: VPC, subredes públicas/privadas y Security Groups** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Redes en la nube como código: VPC, subredes públicas/privadas y Security Groups** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La Infraestructura como Código (IaC) mantiene un archivo de estado (`state`) para calcular el *diff* declarativo (`plan` → `apply`), garantizando idempotencia: ejecutar el mismo código múltiples veces converge al mismo estado sin duplicar recursos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta `terraform plan` tras aplicar y confirma `No changes. Infrastructure is up-to-date`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Redes en la nube como código: VPC, subredes públicas/privadas y Security Groups** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Redes en la nube como código: VPC, subredes públicas/privadas y Security Groups** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La Infraestructura como Código (IaC) mantiene un archivo de estado (`state`) para calcular el *diff* declarativo (`plan` → `apply`), garantizando idempotencia: ejecutar el mismo código múltiples veces converge al mismo estado sin duplicar recursos.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta `terraform plan` tras aplicar y confirma `No changes. Infrastructure is up-to-date`.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Redes en la nube como código: VPC, subredes públicas/privadas y Security Groups** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Redes en la nube como código: VPC, subredes públicas/privadas y Security Groups** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La Infraestructura como Código (IaC) mantiene un archivo de estado (`state`) para calcular el *diff* declarativo (`plan` → `apply`), garantizando idempotencia: ejecutar el mismo código múltiples veces converge al mismo estado sin duplicar recursos.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta `terraform plan` tras aplicar y confirma `No changes. Infrastructure is up-to-date`.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 5](/curso/iac/5) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 7](/curso/iac/7).
