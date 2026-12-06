# Módulo 7: Seguridad en Contenedores, Cloud e Identidad de Servicios (Zero Trust)

> **De dónde venimos:** En el [Módulo 6: APIs, Secretos y Supply Chain](/curso/seguridad/6) dejaste listo en `~/labs/seguridad/aurora-sec`: *Guías operativas y defensas contra Mass Assignment y abuso en APIs*. Seguimos trabajando dentro de **la misma carpeta `~/labs/seguridad/aurora-sec`** de **Tienda Aurora Seguridad (aurora-sec)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Seguridad en Contenedores, Cloud e Identidad de Servicios (Zero Trust)**.

## Aprende construyendo

### Tema 1: Hardening de contenedores: usuario non-root, sistema de archivos solo lectura y cero capabilities extra · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- ejecutar siempre procesos en contenedores con un usuario sin privilegios (`user 10001`): Bloquea escritura en archivos de sistema
- descartar todas las capabilities de linux (`--cap-drop=all`) y usar filesystem solo lectura: Un atacante no puede instalar binarios maliciosos en tiempo de ejecución
- documentar el perfil de hardening en `docs/hardening-contenedores.md`: Plantilla reutilizable en Docker y Kubernetes

> **Antes de empezar:** Si un atacante logra ejecutar código dentro de un contenedor que corre como `root`, escalar hacia el host o manipular archivos del contenedor es mucho más fácil.

> **Problema real:** Una imagen Docker corre como `root` con herramientas de red (`curl`, `nc`) instaladas, dando al atacante una caja de herramientas completa.

> **Modelo mental:** Endurecer un contenedor significa quitarle todo lo que no necesita: imagen mínima (*slim*/*distroless*), usuario **non-root**, `readOnlyRootFilesystem: true`, `allowPrivilegeEscalation: false` y `capabilities: drop: ["ALL"]`.

#### Cómo funciona

```mermaid
flowchart LR
  Img["Imagen mínima + USER non-root"] --> Caps["drop ALL capabilities + readOnlyRootFS"] --> Safe["Superficie mínima de ataque"]
```

1. **Ejecutar siempre procesos en contenedores con un usuario sin privilegios (`USER 10001`):** Bloquea escritura en archivos de sistema.
2. **Descartar todas las capabilities de Linux (`--cap-drop=ALL`) y usar filesystem solo lectura:** Un atacante no puede instalar binarios maliciosos en tiempo de ejecución.
3. **Documentar el perfil de hardening en `docs/hardening-contenedores.md`:** Plantilla reutilizable en Docker y Kubernetes.

#### Glosario del tema
- **Superficie de ataque:** Conjunto total de puntos de entrada, herramientas y privilegios disponibles que un atacante podría aprovechar si compromete un sistema.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Seguridad (aurora-sec)** · Carpeta única `~/labs/seguridad/aurora-sec` · Archivo que creas o editas ahora: `docs/hardening-contenedores.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/seguridad/aurora-sec`: `docs/supply-chain.md` · Comando para probarlo: `test -f docs/hardening-contenedores.md && echo "Perfil hardening contenedores listo"`.

Asegúrate de estar dentro de `~/labs/seguridad/aurora-sec` y crea o actualiza `docs/hardening-contenedores.md`:

```markdown
# Perfil de hardening de contenedores
- Imagen base mínima (`alpine` / `distroless`) sin `curl` ni compiladores en runtime.
- `USER 10001` (non-root) obligatorio.
- `readOnlyRootFilesystem: true`, `allowPrivilegeEscalation: false`, `cap_drop: [ALL]`.
```

Ejecuta en tu terminal dentro de `~/labs/seguridad/aurora-sec`:

```bash
test -f docs/hardening-contenedores.md && echo "Perfil hardening contenedores listo"
```

Estas 3 reglas eliminan la gran mayoría de técnicas post-explotación dentro de contenedores.

> **Salida esperada:**
> ```text
> Perfil hardening contenedores listo
> ```

> **Trampa común:** Montar `/var/run/docker.sock` dentro de un contenedor de aplicación: equivale a darle acceso `root` total sobre todo el servidor físico.

> **Si algo falla:**
> - **En Kubernetes:** Activa *Pod Security Admission* en modo `restricted` en los namespaces productivos.

> **Dudas frecuentes:**
> - *¿Qué es una imagen distroless?* Una imagen que contiene únicamente tu binario/runtime y certificados TLS, sin shell (`/bin/sh`) ni gestor de paquetes.

#### Ejercicio verificable 1
¿Por qué montar `/var/run/docker.sock` dentro de un contenedor de aplicación es un riesgo crítico de seguridad?

**Respuesta esperada:** Porque otorga control total sobre el daemon de Docker del host, permitiendo lanzar contenedores privilegiados y obtener acceso root en el servidor anfitrión

</details>

### Tema 2: Zero Trust, mTLS e identidad federada (OIDC) sin llaves estáticas en Cloud · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- sustituir llaves iam estáticas por identidades federadas efímeras (irsa en aws, workload identity en gcp): Credenciales que rotan solas cada hora
- usar mtls (via service mesh o proxies) para tráfico sensible entre microservicios: Cifrado y autenticación mutua en tránsito interno
- aplicar microsegmentación (`networkpolicies` / security groups) permitiendo solo los puertos exactos necesarios: Detiene movimiento lateral

> **Antes de empezar:** El viejo modelo de «firewall perimetral» confiaba ciegamente en todo lo que ya estaba dentro de la red interna; hoy un solo contenedor comprometido permite movimiento lateral.

> **Problema real:** Un servicio interno acepta llamadas sin autenticación «porque solo viene de la VPC privada», permitiendo a un atacante interno vaciar la base de datos.

> **Modelo mental:** **Zero Trust** significa «nunca confíes por red, verifica siempre identidad criptográfica»: cada servicio demuestra quién es con **mTLS** o **tokens OIDC efímeros** (*Workload Identity / IRSA*), sin llaves estáticas ni confianza implícita por IP.

#### Cómo funciona

```mermaid
flowchart LR
  Old["Red interna = confianza ciega"] -.-> ZT["Zero Trust: verificar identidad criptográfica (mTLS / OIDC) en CADA salto"]
```

1. **Sustituir llaves IAM estáticas por identidades federadas efímeras (IRSA en AWS, Workload Identity en GCP):** Credenciales que rotan solas cada hora.
2. **Usar mTLS (via Service Mesh o proxies) para tráfico sensible entre microservicios:** Cifrado y autenticación mutua en tránsito interno.
3. **Aplicar microsegmentación (`NetworkPolicies` / Security Groups) permitiendo solo los puertos exactos necesarios:** Detiene movimiento lateral.

#### Glosario del tema
- **Zero Trust:** Arquitectura de seguridad que exige autenticación, autorización y cifrado explícitos en cada solicitud independientemente de si proviene de internet o de la red interna.
- **Movimiento lateral:** Técnica mediante la cual un atacante que compromete un equipo o servicio salta hacia otros sistemas dentro de la red privada.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Seguridad (aurora-sec)** · Carpeta única `~/labs/seguridad/aurora-sec` · Archivo que creas o editas ahora: `docs/zero-trust.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/seguridad/aurora-sec`: `docs/hardening-contenedores.md` · Comando para probarlo: `test -f docs/zero-trust.md && echo "Guia Zero Trust lista"`.

Asegúrate de estar dentro de `~/labs/seguridad/aurora-sec` y crea o actualiza `docs/zero-trust.md`:

```markdown
# Principios Zero Trust — Tienda Aurora
1. Ningún servicio confía solo por IP o estar en la misma VPC.
2. Autenticación mutua (mTLS o JWT interno) + mínimo privilegio por identidad.
3. Credenciales cloud efímeras (OIDC/Workload Identity) sin access keys permanentes.
```

Ejecuta en tu terminal dentro de `~/labs/seguridad/aurora-sec`:

```bash
test -f docs/zero-trust.md && echo "Guia Zero Trust lista"
```

Con Zero Trust, incluso si un componente cae, el atacante queda aislado sin poder saltar al resto del sistema.

> **Salida esperada:**
> ```text
> Guia Zero Trust lista
> ```

> **Trampa común:** Crear un rol IAM con `"Action": "*", "Resource": "*"` «para que funcione rápido» y olvidarlo así en producción.

> **Si algo falla:**
> - **Buena práctica Cloud:** Mantén bases de datos y buckets S3/GCS estrictamente privados (*Block Public Access*) sin IP pública.

> **Dudas frecuentes:**
> - *¿Qué es SPIFFE/SPIRE?* El estándar abierto para emitir certificados mTLS efímeros automáticos a cada microservicio.

#### Ejercicio verificable 2
¿Qué cambia fundamentalmente el enfoque *Zero Trust* respecto a la seguridad perimetral tradicional?

**Respuesta esperada:** Elimina la confianza implícita por estar dentro de la red privada y exige verificar criptográficamente identidad y permisos en cada petición

</details>

### Tema 3: Seguridad en almacenamiento cloud, copias cifradas y segmentación de red · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- activar bloqueo global de acceso público en buckets de backups y documentos privados: Previene fugas por error humano
- cifrar discos, snapshots y backups con llaves kms y separar permisos de borrado: Protege incluso frente a ransomware
- exponer a internet únicamente el load balancer / cdn + waf: Nunca el puerto 5432, 3306 o 6379

> **Antes de empezar:** Una de las causas #1 de filtraciones masivas de datos no es un exploit sofisticado, sino un bucket S3/GCS o una base de datos dejados públicos por accidente.

> **Problema real:** Un backup de base de datos se sube a un bucket con lectura pública y aparece indexado horas después.

> **Modelo mental:** Aplica 3 seguros en nube: **Block Public Access** a nivel de cuenta, **cifrado en reposo con KMS** en BD y backups, y **bases de datos exclusivamente en subredes privadas** sin acceso directo desde internet.

#### Cómo funciona

```mermaid
flowchart LR
  Net["Internet"] --> LB["Load Balancer / WAF (público)"] --> App["Subred privada: App"] --> DB["Subred aislada: BD cifrada + KMS"]
```

1. **Activar bloqueo global de acceso público en buckets de backups y documentos privados:** Previene fugas por error humano.
2. **Cifrar discos, snapshots y backups con llaves KMS y separar permisos de borrado:** Protege incluso frente a ransomware.
3. **Exponer a internet únicamente el Load Balancer / CDN + WAF:** Nunca el puerto 5432, 3306 o 6379.

#### Glosario del tema
- **WAF (Web Application Firewall):** Cortafuegos de capa HTTP que filtra bots maliciosos, escaneos masivos e intentos conocidos de inyección antes de que lleguen a tu aplicación.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Seguridad (aurora-sec)** · Carpeta única `~/labs/seguridad/aurora-sec` · Archivo que creas o editas ahora: `docs/cloud-seguridad.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/seguridad/aurora-sec`: `docs/zero-trust.md` · Comando para probarlo: `test -f docs/cloud-seguridad.md && echo "Checklist Cloud segura listo"`.

Asegúrate de estar dentro de `~/labs/seguridad/aurora-sec` y crea o actualiza `docs/cloud-seguridad.md`:

```markdown
# Checklist de infraestructura Cloud segura
- Buckets privados con Block Public Access activado a nivel de cuenta.
- Bases de datos y cachés solo en subredes privadas (cero puertos 5432/6379 públicos).
- Backups cifrados e inmutables (Object Lock) para resistir ransomware.
```

Ejecuta en tu terminal dentro de `~/labs/seguridad/aurora-sec`:

```bash
test -f docs/cloud-seguridad.md && echo "Checklist Cloud segura listo"
```

Cierra las malas configuraciones cloud que protagonizan la mayoría de brechas reales.

> **Salida esperada:**
> ```text
> Checklist Cloud segura listo
> ```

> **Trampa común:** Permitir `0.0.0.0/0` en el Security Group de SSH (puerto 22) o PostgreSQL (puerto 5432) «solo para probar» y dejarlo abierto.

> **Si algo falla:**
> - **Alternativa moderna a SSH público:** Usa AWS SSM Session Manager, GCP IAP o Tailscale sin abrir el puerto 22 a internet.

> **Dudas frecuentes:**
> - *¿Un WAF sustituye corregir SQLi/XSS en el código?* Nunca: el WAF es una capa externa útil contra ruido y ataques genéricos, pero la corrección real vive siempre en tu código.

#### Ejercicio verificable 3
¿Por qué los backups críticos deben almacenarse con cifrado e inmutabilidad (*Object Lock / WORM*) y permisos separados?

**Respuesta esperada:** Para impedir que un atacante o ransomware con acceso a producción pueda cifrar o borrar las copias de seguridad necesarias para recuperar el negocio

</details>

> **Hacia dónde vamos:** Ya tienes listo *Políticas de hardening de contenedores, IAM mínimo privilegio y guía Zero Trust* dentro de `~/labs/seguridad/aurora-sec`. En el [Módulo 8: DevSecOps e Incidentes](/curso/seguridad/8) continuaremos sobre estos mismos archivos para avanzar a **Auditoría de Seguridad, DevSecOps (SAST/DAST) y Respuesta a Incidentes**.
