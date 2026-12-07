# Módulo 14: Balanceo de carga, CDN y DNS — ELB, CloudFront, Route53 y ACM

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Balanceo de carga, CDN y DNS — ELB, CloudFront, Route53 y ACM**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **ELB v2 — balanceadores, grupos objetivo y reglas**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Balanceo de carga, CDN y DNS — ELB, CloudFront, Route53 y ACM**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La arquitectura en la nube se apoya en el modelo de **responsabilidad compartida**, elasticidad bajo demanda, aislamiento de redes (VPC, subredes públicas/privadas) y control de identidad bajo el principio de **mínimo privilegio (IAM)**. Cada decisión técnica impacta directamente en disponibilidad, superficie de ataque y costo operativo. En este módulo aplicas exactamente ese principio al trabajar con **Balanceo de carga, CDN y DNS — ELB, CloudFront, Route53 y ACM**.

**Ficha conceptual (las 5 preguntas clave para Balanceo de carga, CDN y DNS — ELB, CloudFront, Route53 y ACM):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Balanceo de carga, CDN y DNS — ELB, CloudFront, Route53 y ACM** dentro de `cloud`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Balanceo de carga, CDN y DNS — ELB, CloudFront, Route53 y ACM** en proyectos de cloud. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `cloud`. |
| **Por qué se aplica aquí** | Porque dominar **Balanceo de carga, CDN y DNS — ELB, CloudFront, Route53 y ACM** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Balanceo de carga, CDN y DNS — ELB, CloudFront, Route53 y ACM**. |


### Tema 1: ELB v2 — balanceadores, grupos objetivo y reglas · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Declarar un Application Load Balancer (`demo-alb`), un grupo objetivo (`demo-objetivos`), un listener HTTP y reglas de enrutamiento por ruta (`/api/*`).
- Explicar el orden de evaluación por prioridad entre reglas explícitas y la regla por defecto inmutable de un listener.
- Diferenciar lo que valida el plano de control de ELB v2 en Floci (Fase 1) del reenvío real de tráfico HTTP y health checks activos (Fase 2).

Prerrequisitos: Módulo 21 completo.

**Problema real:** Un equipo añade una regla `/api/*` con prioridad `100` detrás de una regla más amplia `/*` con prioridad `10`; todo el tráfico de la API termina cayendo en el grupo objetivo equivocado devolviendo `404` en producción.

**Modelo mental:** Un ALB separa tres responsabilidades encadenadas: el **listener** escucha en protocolo y puerto, las **reglas ordenadas por prioridad numérica ascendente** deciden el destino según ruta o host, y el **target group** agrupa las instancias reales que recibirán las peticiones saludables.

#### LA ANALOGÍA
Un ALB es una central que escucha, decide según reglas (ruta, host) y envía al grupo objetivo correspondiente, retirando de la rotación cualquier objetivo que falle el healthcheck.

**Conceptos clave:** Application Load Balancer (ALB), grupo objetivo (target group), listener, regla de enrutamiento, Fase 1 vs Fase 2.

Elastic Load Balancing v2 gestiona balanceadores de carga de aplicaciones (ALB) y de red (NLB) a través de una API de plano de gestión completa: puedes crear balanceadores, grupos objetivo, listeners y reglas de enrutamiento por ruta o por host, exactamente como en AWS real, y todos esos recursos se almacenan y se devuelven correctamente vía SDK, CLI o Terraform. Lo que Floci todavía no hace —está planeado como Fase 2— es abrir puertos de escucha TCP reales que reenvíen tráfico HTTP de verdad a los objetivos registrados; por ahora, `DescribeTargetHealth` siempre devuelve el estado `initial`, y no hay tráfico real fluyendo a través del balanceador.

Esto significa que en este módulo vas a practicar el ciclo de vida completo del plano de control —crear el balanceador, el grupo objetivo, registrar objetivos, crear listeners con reglas de enrutamiento por ruta (`/api/*` hacia un grupo, el resto hacia otro)— que es exactamente la misma superficie de API que usarías con Terraform o el SDK contra un ALB real, aunque el tráfico HTTP en sí no se enruta todavía dentro de Floci. Cada `CreateListener` crea automáticamente una regla por defecto inmutable, y las prioridades de reglas se validan de forma atómica para evitar conflictos.

**Analogía:** el ALB en Floci en este momento es como el plano arquitectónico completo de un edificio de oficinas con los ascensores, pasillos y señalización ya diseñados y aprobados, pero donde todavía no se ha instalado la electricidad que los haría funcionar de verdad: la estructura de decisiones (a dónde va cada solicitud) ya está correctamente definida y es consultable.

**¿Por qué es importante?** Practicar el plano de control de ELB v2 te prepara para el mismo flujo de trabajo con Terraform/CDK que usarías contra AWS real: definir grupos objetivo, listeners y reglas es idéntico: solo cambia que en Floci el tráfico real todavía no atraviesa el balanceador.

**Practícalo tú:**

```bash

# archivo: src/labs/modulo-22/tema-1-alb.sh — ejecutar con: bash tema-1-alb.sh
LB_ARN=$(aws elbv2 create-load-balancer --name demo-alb --type application --scheme internet-facing \
  --query 'LoadBalancers[0].LoadBalancerArn' --output text)
TG_ARN=$(aws elbv2 create-target-group --name demo-objetivos --protocol HTTP --port 80 --target-type instance \
  --query 'TargetGroups[0].TargetGroupArn' --output text)
LISTENER_ARN=$(aws elbv2 create-listener --load-balancer-arn "$LB_ARN" --protocol HTTP --port 80 \
  --default-actions Type=forward,TargetGroupArn="$TG_ARN" --query 'Listeners[0].ListenerArn' --output text)
aws elbv2 create-rule --listener-arn "$LISTENER_ARN" --priority 10 \
  --conditions Field=path-pattern,Values='/api/*' --actions Type=forward,TargetGroupArn="$TG_ARN"
```

`--scheme internet-facing` hace que el balanceador tenga una IP pública (la alternativa, `internal`, solo es alcanzable dentro de tu red privada); `--target-type instance` dice que el grupo objetivo apunta a instancias EC2 (existen otros tipos, como `ip` o `lambda`). `--load-balancer-arn` y `--listener-arn` identifican, respectivamente, a qué balanceador y a qué listener referirte en cada comando siguiente. `--default-actions` (con `Type=forward,TargetGroupArn=...`) define qué hacer con el tráfico que no matchea ninguna regla específica — reenviarlo al grupo objetivo indicado. Al crear una regla, `--priority` decide el orden de evaluación cuando hay varias reglas (menor número, mayor prioridad), `--conditions` es el criterio que debe cumplir la petición (acá, que la ruta empiece con `/api/`), y `--actions` es qué hacer si se cumple esa condición. En resumen: `--target-type` es la bandera que fija a qué tipo de recurso apunta el grupo objetivo, `--load-balancer-arn` y `--listener-arn` son las banderas que identifican el balanceador y el listener, `--default-actions` es la bandera que define la acción por defecto del listener, y `--priority` es la bandera que fija el orden de evaluación de la regla.

**Resultado esperado:** cada comando devuelve su ARN (`LoadBalancerArn`, `TargetGroupArn`, `ListenerArn`, `RuleArn`); `aws elbv2 describe-target-health --target-group-arn $TG_ARN` siempre devuelve estado `initial` — recuerda que Floci aún no enruta tráfico real (Fase 2 pendiente).

**Modifica esto:** registra una instancia real del Módulo 21 con `register-targets` y confirma con `describe-target-groups` que aparece asociada, aunque su salud siga `initial`.

**Cuándo no usarlo:** no uses `describe-target-health` de Floci para validar que tu aplicación responde de verdad; eso solo lo confirmas contra un ALB real o probando la instancia directamente.

**Cómo crece tu proyecto:** este ALB es el punto de entrada que balanceará tráfico hacia los nodos de reparto en cuanto tengas más de una instancia activa.

**Transferencia al proyecto integrador «Cloud local multi-nube»:** Enruta seguimiento y operaciones a grupos objetivo distintos. Retira una instancia del grupo de prueba y confirma mediante peticiones que el tráfico se dirige únicamente a destinos saludables.

#### Conceptos clave
- **Application Load Balancer (ALB):** Balanceador de carga de capa 7 (HTTP/HTTPS) que inspecciona rutas, encabezados y hosts para enrutar peticiones hacia distintos grupos objetivo.
- **Target Group (Grupo objetivo):** Conjunto lógico de destinos (`instance`, `ip` o `lambda`) hacia el que el ALB reenvía tráfico y sobre el que evalúa comprobaciones de estado.
- **Listener y regla por prioridad:** Punto de escucha en un puerto/protocolo con una acción por defecto inmutable y reglas evaluadas de menor a mayor número de prioridad.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
# archivo: src/labs/modulo-22/tema-1-alb.sh — ejecutar con: bash tema-1-alb.sh
LB_ARN=$(aws elbv2 create-load-balancer --name demo-alb --type application --scheme internet-facing \
  --query 'LoadBalancers[0].LoadBalancerArn' --output text)
TG_ARN=$(aws elbv2 create-target-group --name demo-objetivos --protocol HTTP --port 80 --target-type instance \
  --query 'TargetGroups[0].TargetGroupArn' --output text)
LISTENER_ARN=$(aws elbv2 create-listener --load-balancer-arn "$LB_ARN" --protocol HTTP --port 80 \
  --default-actions Type=forward,TargetGroupArn="$TG_ARN" --query 'Listeners[0].ListenerArn' --output text)
aws elbv2 create-rule --listener-arn "$LISTENER_ARN" --priority 10 \
  --conditions Field=path-pattern,Values='/api/*' --actions Type=forward,TargetGroupArn="$TG_ARN"
```

```bash
LB_ARN=$(aws elbv2 create-load-balancer --name demo-alb --type application --scheme internet-facing \
  --query 'LoadBalancers[0].LoadBalancerArn' --output text)
TG_ARN=$(aws elbv2 create-target-group --name demo-objetivos --protocol HTTP --port 80 --target-type instance \
  --query 'TargetGroups[0].TargetGroupArn' --output text)
LISTENER_ARN=$(aws elbv2 create-listener --load-balancer-arn "$LB_ARN" --protocol HTTP --port 80 \
  --default-actions Type=forward,TargetGroupArn="$TG_ARN" --query 'Listeners[0].ListenerArn' --output text)
```

> **Trampa común:** Interpretar `State: initial` en `describe-target-health` dentro de Floci como si la aplicación estuviera rota, o asignar dos reglas con el mismo número de `--priority` en el mismo listener, lo que falla de forma atómica.

#### Ejercicio verificable 1

Si un listener tiene una regla de prioridad `10` para `/api/*`, una de prioridad `20` para `/api/v2/*` y la regla por defecto, ¿qué regla atrapará una petición a `/api/v2/envios` y qué estado reporta `describe-target-health` en Floci?

**Respuesta esperada:** La atrapa la regla de prioridad `10` (`/api/*`), porque el ALB evalúa las reglas en orden numérico ascendente y se detiene en la primera coincidencia (para distinguir `/api/v2/*` debería tener prioridad menor que `10`). En Floci, `describe-target-health` siempre reporta `initial` porque solo emula el plano de control (Fase 1).

</details>

### Tema 2: ACM — certificados TLS con criptografía real · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Solicitar un certificado TLS en ACM para `api.demo.example.com` usando validación por DNS.
- Consultar el estado de emisión (`Status`) y recuperar el certificado X.509 real en formato PEM con `get-certificate`.
- Comprender la diferencia entre la emisión inmediata en Floci y el flujo de validación DNS/renovación automática en AWS real.

Prerrequisitos: Tema 1 de este módulo.

**Problema real:** Un equipo olvida publicar el registro CNAME de validación de ACM en su zona DNS antes de lanzar un despliegue; el certificado permanece en estado `PENDING_VALIDATION` durante horas y el listener HTTPS del ALB no puede aceptar tráfico cifrado.

**Modelo mental:** ACM actúa como una autoridad certificadora integrada con tu infraestructura: emite y gestiona certificados TLS X.509 vinculados a un dominio exacto para que servicios de borde como ALB o CloudFront terminen conexiones HTTPS sin que tengas que rotar archivos `.pem` a mano.

#### Conceptos clave
- **ACM (AWS Certificate Manager):** Servicio administrado que aprovisiona, valida y renueva certificados TLS/SSL para servicios integrados como ALB y CloudFront.
- **Validación DNS (`--validation-method DNS`):** Método que demuestra la propiedad del dominio mediante un registro CNAME específico en DNS y habilita la renovación automática en AWS real.
- **Certificado X.509 / PEM:** Documento criptográfico codificado en texto Base64 que vincula un nombre de dominio con su clave pública para establecer sesiones TLS.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
# archivo: src/labs/modulo-22/tema-2-acm.sh — ejecutar con: bash tema-2-acm.sh
CERT_ARN=$(aws acm request-certificate --domain-name api.demo.example.com --validation-method DNS \
  --query 'CertificateArn' --output text)
aws acm describe-certificate --certificate-arn "$CERT_ARN" --query 'Certificate.Status' --output text
aws acm get-certificate --certificate-arn "$CERT_ARN"
```

```bash
mkdir ejemplo && cd ejemplo && floci start
```

```bash
CERT_ARN=$(aws acm request-certificate --domain-name api.demo.example.com --validation-method DNS \
  --query 'CertificateArn' --output text)
aws acm describe-certificate --certificate-arn "$CERT_ARN" --query 'Certificate.Status' --output text
```

> **Trampa común:** Solicitar el certificado en una región distinta a la del ALB (o fuera de `us-east-1` cuando se va a asociar a CloudFront en AWS real), provocando que el balanceador o la distribución rechacen el ARN por desajuste de región.

#### Ejercicio verificable 2

¿Qué estado devuelve `aws acm describe-certificate` para `api.demo.example.com` en Floci tras ejecutar `request-certificate`, y qué paso adicional exige AWS real antes de alcanzar ese mismo estado cuando usas `--validation-method DNS`?

**Respuesta esperada:** En Floci devuelve `ISSUED` de inmediato con criptografía real disponible vía `get-certificate`. En AWS real nace en `PENDING_VALIDATION` y solo pasa a `ISSUED` cuando creas en tu DNS el registro CNAME de validación que ACM indica.

</details>

### Tema 3: CloudFront — distribución de contenido y control de acceso al origen · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Crear una distribución CloudFront apuntando a un bucket S3 de origen con redirección obligatoria a HTTPS (`redirect-to-https`).
- Lanzar una invalidación de caché (`create-invalidation`) y entender el control de concurrencia optimista mediante `ETag` e `If-Match`.
- Distinguir cómo OAC protege el origen S3 y qué requisitos adicionales exige un dominio propio en AWS real.

Prerrequisitos: Módulo 2 completo.

**Problema real:** Tras publicar una corrección crítica en un archivo estático de S3, los clientes siguen recibiendo la versión vieja durante 24 horas porque la distribución CloudFront mantiene la respuesta en caché sin invalidación ni versionado en el nombre de archivo.

**Modelo mental:** CloudFront separa el almacenamiento autoritativo (el origen S3) de la capa de distribución cacheada: cada distribución es un documento versionado por `ETag` que define qué se cachea, durante cuánto tiempo (TTL) y quién puede leer el origen (OAC).

#### LA ANALOGÍA
CloudFront es una red de sucursales: la caché evita que cada petición tenga que viajar hasta el almacén central (el bucket S3 de origen).

**Conceptos clave:** distribución, política de caché, invalidación, control de acceso de origen (OAC).

**Dominio propio en AWS real:** además del registro DNS, `fotos.demo.example.com` debe añadirse como nombre alternativo de la distribución y quedar cubierto por su certificado TLS. Este laboratorio crea una distribución básica y no configura esos dos requisitos; Floci tampoco entrega el contenido. Fuente oficial: https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/CNAMEs.html.

CloudFront en Floci emula el plano de gestión completo: puedes crear una distribución apuntando a un origen (por ejemplo, un bucket S3), definir políticas de caché con sus TTLs mínimo/por defecto/máximo, configurar políticas de encabezados de respuesta, crear invalidaciones de caché, y proteger el acceso al origen con Control de Acceso de Origen (OAC) o la identidad heredada (OAI). Todas las distribuciones pasan inmediatamente al estado `Deployed` —sin la demora de propagación global que existe en AWS real—, y las invalidaciones se marcan como `Completed` de inmediato. Lo que no está emulado es la entrega real de contenido: no hay una red de distribución sirviendo tus archivos desde ubicaciones cercanas al usuario, esto es una implementación de plano de gestión únicamente.

Un detalle de comportamiento importante: todas las operaciones de mutación (`PUT`, `DELETE`) exigen un encabezado `If-Match` con el `ETag` actual de la distribución — si no lo incluyes o es incorrecto, la petición falla con `InvalidIfMatchVersion`. Este patrón de actualización optimista (leer el ETag, luego escribir con ese ETag) es el mismo que usan muchas APIs REST maduras para evitar que dos actualizaciones concurrentes se pisen entre sí.

**Analogía:** una distribución CloudFront en Floci es como el contrato firmado con una empresa de mensajería para que distribuya tus paquetes desde bodegas cercanas a cada cliente: el contrato (la configuración) es completamente real y consultable, pero en este momento el laboratorio no simula los camiones moviéndose de verdad.

**¿Por qué es importante?** Practicar la configuración de políticas de caché, orígenes y control de acceso es la parte que más se diseña con cuidado en una arquitectura CDN real; el volumen de tráfico que efectivamente sirve CloudFront es una preocupación operativa distinta que se valida contra AWS real.

**Practícalo tú:**

```bash

# archivo: src/labs/modulo-22/tema-3-cloudfront.sh — ejecutar con: bash tema-3-cloudfront.sh
DIST_ID=$(aws cloudfront create-distribution --distribution-config \
  '{"CallerReference":"demo-1","Enabled":true,"Origins":{"Quantity":1,"Items":[{"Id":"origen-s3","DomainName":"curso-cloud-local.s3.amazonaws.com","S3OriginConfig":{"OriginAccessIdentity":""}}]},"DefaultCacheBehavior":{"TargetOriginId":"origen-s3","ViewerProtocolPolicy":"redirect-to-https","CachePolicyId":"658327ea-f89d-4fab-a63d-7e88639e58f6"}}' \
  --query 'Distribution.Id' --output text)
aws cloudfront create-invalidation --distribution-id "$DIST_ID" \
  --invalidation-batch '{"Paths":{"Quantity":1,"Items":["/*"]},"CallerReference":"inv-1"}'
```

`--distribution-config` es el JSON completo que describe la distribución (de dónde sirve el contenido, cómo cachearlo); `--distribution-id` (usado en la invalidación y en modificaciones posteriores) identifica cuál distribución afectar; `--invalidation-batch` lista qué rutas de caché forzar a refrescar (acá, `/*`, es decir todo). En resumen: `--distribution-id` es la bandera que identifica la distribución afectada, e `--invalidation-batch` es la bandera que fija las rutas a invalidar.

**Resultado esperado:** `create-distribution` devuelve estado `Deployed` de inmediato y un `DomainName` tipo `{id}.cloudfront.net`; la invalidación se marca `Completed` sin esperar propagación real.

**Modifica esto:** intenta borrar la distribución directamente con `aws cloudfront delete-distribution --id $DIST_ID --if-match <etag>` sin deshabilitarla antes, y observa el error `DistributionNotDisabled` — corrígelo llamando primero a `update-distribution` con `Enabled=false`.

**Cuándo no usarlo:** no midas aquí latencia de entrega de contenido ni comportamiento de caché de borde real; Floci solo emula el plano de gestión, no la red de distribución física.

**Cómo crece tu proyecto:** esta distribución serviría los assets estáticos del panel de seguimiento, reusando el mismo origen S3 de módulos anteriores.

**Transferencia al proyecto integrador «Cloud local multi-nube»:** Distribuye solo recursos públicos del seguimiento mediante el borde. Comprueba que una evidencia privada no se vuelve accesible al reutilizar la misma política de caché o de origen.

#### Conceptos clave
- **Distribución CloudFront:** Recurso que vincula uno o más orígenes (como S3 o ALB) con comportamientos de caché, políticas TLS y reglas de entrega en el borde.
- **Invalidación de caché:** Operación que fuerza la expiración anticipada de rutas específicas (por ejemplo `/*`) antes de que venza su TTL.
- **Control de concurrencia optimista (`ETag` / `If-Match`):** Mecanismo que exige enviar el `ETag` vigente en cada `PUT` o `DELETE` para impedir que dos cambios concurrentes se sobrescriban.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
# archivo: src/labs/modulo-22/tema-3-cloudfront.sh — ejecutar con: bash tema-3-cloudfront.sh
DIST_ID=$(aws cloudfront create-distribution --distribution-config \
  '{"CallerReference":"demo-1","Enabled":true,"Origins":{"Quantity":1,"Items":[{"Id":"origen-s3","DomainName":"curso-cloud-local.s3.amazonaws.com","S3OriginConfig":{"OriginAccessIdentity":""}}]},"DefaultCacheBehavior":{"TargetOriginId":"origen-s3","ViewerProtocolPolicy":"redirect-to-https","CachePolicyId":"658327ea-f89d-4fab-a63d-7e88639e58f6"}}' \
  --query 'Distribution.Id' --output text)
aws cloudfront create-invalidation --distribution-id "$DIST_ID" \
  --invalidation-batch '{"Paths":{"Quantity":1,"Items":["/*"]},"CallerReference":"inv-1"}'
```

```bash
DIST_ID=$(aws cloudfront create-distribution --distribution-config \
  '{"CallerReference":"pruebas-entrega-1","Enabled":true,"Origins":{"Quantity":1,"Items":[{"Id":"origen-pruebas-entrega","DomainName":"pruebas-entrega.s3.amazonaws.com","S3OriginConfig":{"OriginAccessIdentity":""}}]},"DefaultCacheBehavior":{"TargetOriginId":"origen-pruebas-entrega","ViewerProtocolPolicy":"redirect-to-https","CachePolicyId":"658327ea-f89d-4fab-a63d-7e88639e58f6"}}' \
  --query 'Distribution.Id' --output text)
```

**Trampa común:** Intentar borrar una distribución habilitada sin deshabilitarla primero (`DistributionNotDisabled`), u omitir `--if-match` con el `ETag` actualizado (`InvalidIfMatchVersion`) tras una modificación previa.

#### Ejercicio verificable 3

¿Qué dos errores específicos evita el ciclo `get-distribution-config -> update-distribution (Enabled=false) -> delete-distribution` con `--if-match`, y por qué no basta un CNAME en DNS para usar `fotos.demo.example.com` en AWS real?

**Respuesta esperada:** Pasar el `ETag` vigente en `--if-match` evita `InvalidIfMatchVersion` (sobrescrituras concurrentes) y deshabilitar antes de borrar evita `DistributionNotDisabled`. En AWS real, además del registro DNS, `fotos.demo.example.com` debe declararse como nombre alternativo (CNAME/alias) en la distribución y estar cubierto por su certificado TLS.

</details>

### Tema 4: Route53 — zonas alojadas y registros de recursos · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Crear una zona alojada en Route53 para `demo.example.com` usando un `--caller-reference` idempotente.
- Publicar un registro `CNAME` para `fotos.demo.example.com.` mediante un lote atómico en `change-resource-record-sets`.
- Explicar por qué los registros `SOA` y `NS` del vértice no se pueden eliminar y por qué un `CNAME` no puede vivir en el vértice de la zona.

Prerrequisitos: Tema 3 de este módulo.

**Problema real:** Al migrar un dominio de producción, un ingeniero publica un registro `CNAME` con un TTL de 86 400 segundos apuntando a un nombre mal escrito; aunque corrige el error dos minutos después, los clientes con caché DNS siguen fallando durante todo el día.

**Modelo mental:** Una zona alojada es una tabla transaccional de registros DNS para un dominio raíz: cada lote de `ChangeResourceRecordSets` se valida de forma atómica (todo o nada) y protege la integridad del vértice manteniendo intactos los registros `SOA` y `NS`.

#### LA ANALOGÍA
DNS es una agenda jerárquica que traduce un nombre legible a un destino real, y una zona alojada es la página de esa agenda que le corresponde a tu dominio.

**Conceptos clave:** zona alojada, registro SOA/NS, `ChangeResourceRecordSets`, comprobación de estado (health check).

Route53 en Floci emula el plano de gestión de DNS: puedes crear una zona alojada, que automáticamente recibe registros SOA y NS en el vértice —no eliminables—, y luego añadir, actualizar o eliminar registros de recursos (A, CNAME, MX, etc.) con `ChangeResourceRecordSets`, validando todos los cambios de forma atómica antes de aplicar cualquiera. Cada cambio devuelve inmediatamente el estado `INSYNC` (sin la propagación asíncrona real de Route53), y puedes crear comprobaciones de estado HTTP/HTTPS que Route53 usaría en producción para enrutamiento basado en salud. Lo que no está emulado es la resolución DNS real: si intentas resolver un dominio que configuraste aquí desde tu navegador, no funcionará — esto es, otra vez, plano de gestión únicamente.

Un detalle útil para depurar: los IDs de zona alojada se devuelven con el prefijo `/hostedzone/` en las respuestas XML crudas, pero el AWS SDK lo elimina automáticamente del lado del cliente, así que normalmente solo verás el ID limpio (por ejemplo `Z1PA6795UKMFR9`).

**Analogía:** una zona alojada en Route53 es como el directorio interno de un edificio de oficinas: dice exactamente en qué piso y oficina está cada empresa (registro), y ese directorio es cien por ciento preciso y consultable, pero no es el sistema de señalización física que efectivamente guía a un visitante hasta la puerta — la resolución DNS real.

**¿Por qué es importante?** El plano de gestión de DNS es donde se cometen la mayoría de los errores de configuración reales (registros mal apuntados, TTLs incorrectos, zonas huérfanas); practicarlo aquí sin miedo a romper resolución de producción es exactamente el tipo de práctica segura que justifica un emulador local.

**Practícalo tú:**

```bash

# archivo: src/labs/modulo-22/tema-4-route53.sh — ejecutar con: bash tema-4-route53.sh
ZONE_ID=$(aws route53 create-hosted-zone --name demo.example.com --caller-reference "$(date +%s)" \
  --query 'HostedZone.Id' --output text)
aws route53 change-resource-record-sets --hosted-zone-id "$ZONE_ID" --change-batch \
  '{"Changes":[{"Action":"CREATE","ResourceRecordSet":{"Name":"fotos.demo.example.com.","Type":"CNAME","TTL":300,"ResourceRecords":[{"Value":"d111111abcdef8.cloudfront.net"}]}}]}'
aws route53 list-resource-record-sets --hosted-zone-id "$ZONE_ID"
```

`--caller-reference` es un valor único que evita que, si reenviás la misma petición por error (por ejemplo, tras un timeout de red), Route53 cree la zona duplicada — de ahí que el ejemplo use la hora actual (`$(date +%s)`), siempre distinta. `--hosted-zone-id` identifica en qué zona aplicar cambios; `--change-batch` es el JSON con la lista de cambios a aplicar (acá, crear un registro CNAME para un subdominio; un CNAME no puede ocupar el vértice de la zona).

**Resultado esperado:** la zona nace con registros `SOA` y `NS` automáticos en el vértice; el cambio del `CNAME` devuelve estado `INSYNC` de inmediato; `list-resource-record-sets` muestra los tres registros juntos.

**Modifica esto:** intenta borrar el registro `SOA` del vértice con `Action: DELETE` y confirma que Route53 lo rechaza — esos registros los gestiona el servicio automáticamente, no tú.

**Cuándo no usarlo:** no resuelvas el dominio desde tu navegador esperando que funcione; Floci guarda y valida la configuración, pero no ejecuta resolución DNS real.

**Cómo crece tu proyecto:** la zona raíz `demo.example.com` contiene nombres separados: `fotos.demo.example.com` apunta a CloudFront y `api.demo.example.com` al ALB. Un CNAME no puede ocupar el vértice de la zona.

**Transferencia al proyecto integrador «Cloud local multi-nube»:** Crea la zona alojada del seguimiento y publica los subdominios de sus servicios como registros separados. Intenta borrar el `SOA` del vértice y conserva el rechazo como prueba de que ese registro lo gestiona el servicio, no tú.

#### Conceptos clave
- **Zona alojada (Hosted Zone):** Contenedor de registros DNS que define cómo enrutar el tráfico para un dominio y sus subdominios.
- **Registros `SOA` y `NS`:** Registros autoritativos creados automáticamente en el vértice de la zona para identificar los servidores de nombres y los parámetros de sincronización; no pueden borrarse manualmente.
- **`ChangeResourceRecordSets`:** Operación atómica que aplica creaciones, actualizaciones (`UPSERT`) o eliminaciones de registros devolviendo el estado `INSYNC`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
# archivo: src/labs/modulo-22/tema-4-route53.sh — ejecutar con: bash tema-4-route53.sh
ZONE_ID=$(aws route53 create-hosted-zone --name demo.example.com --caller-reference "$(date +%s)" \
  --query 'HostedZone.Id' --output text)
aws route53 change-resource-record-sets --hosted-zone-id "$ZONE_ID" --change-batch \
  '{"Changes":[{"Action":"CREATE","ResourceRecordSet":{"Name":"fotos.demo.example.com.","Type":"CNAME","TTL":300,"ResourceRecords":[{"Value":"d111111abcdef8.cloudfront.net"}]}}]}'
aws route53 list-resource-record-sets --hosted-zone-id "$ZONE_ID"
```

```bash
ZONE_ID=$(aws route53 create-hosted-zone --name demo.example.com --caller-reference "$(date +%s)" \
  --query 'HostedZone.Id' --output text)
aws route53 change-resource-record-sets --hosted-zone-id "$ZONE_ID" --change-batch \
  '{"Changes":[{"Action":"CREATE","ResourceRecordSet":{"Name":"fotos.demo.example.com.","Type":"CNAME","TTL":300,"ResourceRecords":[{"Value":"d111111abcdef8.cloudfront.net"}]}}]}'
```

**Trampa común:** Intentar crear un registro `CNAME` en el vértice (`demo.example.com.`) en lugar de un subdominio (`fotos.demo.example.com.`), o reutilizar el mismo `--caller-reference` con parámetros distintos esperando crear una segunda zona.

#### Ejercicio verificable 4

Al listar `list-resource-record-sets` tras ejecutar el script del tema, ¿cuántos registros aparecen en total y qué sucede si intentas eliminar el registro `SOA` del vértice con `Action: DELETE`?

**Respuesta esperada:** Aparecen 3 registros: los dos automáticos del vértice (`SOA` y `NS`) más el `CNAME` de `fotos.demo.example.com.`. Intentar borrar el `SOA` es rechazado por Route53 porque los registros de autoridad del vértice los gestiona el servicio.

</details>

### Tema 5: Cómo se integran los cuatro servicios en una arquitectura de borde real · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Recuperar por nombre los ARNs e IDs de ALB, listener, certificado ACM y zona Route53 sin depender de variables de sesiones previas.
- Migrar el listener de `demo-alb` a `HTTPS/443` adjuntando el certificado de `api.demo.example.com`.
- Verificar que Route53 mantiene separadas las dos rutas de borde: `api.demo.example.com` hacia el ALB y `fotos.demo.example.com` hacia CloudFront.

Prerrequisitos: Temas 1-4 de este módulo.

**Problema real:** Al migrar un dominio de HTTP a HTTPS, un equipo actualiza el `CNAME` de `api.demo.example.com` hacia el ALB pero olvida adjuntar el certificado correcto al listener `443`; todos los clientes móviles rechazan la conexión por error de handshake TLS aunque la API de backend esté sana.

**Modelo mental:** El borde web funciona como una cadena de tres eslabones independientes que deben coincidir en nombre: Route53 resuelve el subdominio hacia el punto de entrada correcto (ALB o CloudFront), y ese punto de entrada presenta un certificado ACM cuyo dominio coincide exactamente con el nombre que pidió el cliente.

#### LA ANALOGÍA
ACM es la identidad criptográfica; el ALB es la recepción que termina esa conexión TLS; Route53 es el directorio que le dice al cliente a qué recepción ir.

**Conceptos clave:** cadena ACM → listener ALB → Route53, dos nombres DNS para dos servicios, terminación TLS.

**Diagrama interactivo:** [Dos rutas de borde: fotos por CloudFront y API por ALB](/visuals/temas/cloud/modulo-22-tema-5-edge-routes.html)

En una arquitectura AWS real, estos cuatro servicios casi nunca se usan de forma aislada: el flujo típico es solicitar un certificado con ACM para tu dominio, adjuntarlo a un listener HTTPS de un ALB (o a una distribución CloudFront) para terminación TLS, y finalmente crear un registro DNS que apunte cada nombre al punto de entrada correcto. El resultado es que Route53 dirige `fotos.demo.example.com` a CloudFront y `api.demo.example.com` al ALB. Para que el nombre propio de fotos funcione, también debe estar configurado como nombre alternativo en CloudFront y cubierto por un certificado válido; el Tema 3 no hace esa configuración. CloudFront distribuye los archivos de S3 y el ALB enruta la API hacia las instancias EC2 o contenedores reales del Módulo 21.

Reconocer esta cadena de dependencias —certificado, punto de entrada de tráfico, resolución de nombre— es más importante que memorizar los comandos de cada servicio por separado: es el patrón que vas a ver una y otra vez en cualquier arquitectura web en la nube, sea en AWS, Azure o GCP.

**Analogía:** ACM es la credencial de identidad verificada de tu negocio, el ALB o CloudFront es la puerta de entrada física con esa credencial exhibida, y Route53 es la dirección postal que le dice a los clientes hacia dónde caminar para llegar a esa puerta.

**¿Por qué es importante?** Diseñar pensando en esta cadena completa —no solo en un servicio aislado— es lo que separa a alguien que sabe usar comandos de AWS de alguien que sabe diseñar arquitecturas de borde coherentes y seguras.

**Practícalo tú:**

```bash

# archivo: src/labs/modulo-22/tema-5-cadena-completa.sh — ejecutar con: bash tema-5-cadena-completa.sh
# Cada ARN se recupera por nombre: este bloque no depende de variables de
# los Temas 1, 2 y 4 — puedes correrlo en una terminal nueva.
LB_ARN=$(aws elbv2 describe-load-balancers --names demo-alb --query 'LoadBalancers[0].LoadBalancerArn' --output text)
LISTENER_ARN=$(aws elbv2 describe-listeners --load-balancer-arn "$LB_ARN" --query 'Listeners[0].ListenerArn' --output text)
CERT_ARN=$(aws acm list-certificates --query "CertificateSummaryList[?DomainName=='api.demo.example.com'].CertificateArn | [0]" --output text)
ZONE_ID=$(aws route53 list-hosted-zones-by-name --dns-name demo.example.com --query 'HostedZones[0].Id' --output text)

aws acm describe-certificate --certificate-arn "$CERT_ARN" --query 'Certificate.Status'
aws elbv2 modify-listener --listener-arn "$LISTENER_ARN" --protocol HTTPS --port 443 \
  --certificates CertificateArn="$CERT_ARN"
aws route53 list-resource-record-sets --hosted-zone-id "$ZONE_ID" --query "ResourceRecordSets[?Type=='CNAME']"
```

`--names` filtra `describe-load-balancers` por nombre (en vez de traer todos los balanceadores de la cuenta); `--dns-name` filtra `list-hosted-zones-by-name` de la misma forma, por el dominio exacto que buscás; `--certificates` en `modify-listener` es la lista de certificados a adjuntar al listener HTTPS (acá, el ARN que acabás de recuperar de ACM). En resumen: `--names` es la bandera que filtra por nombre, y `--dns-name` es la bandera que filtra por dominio exacto.

**Resultado esperado:** el certificado `api.demo.example.com` sigue `ISSUED`; el listener queda en `HTTPS`/443 con ese certificado adjunto; Route53 conserva los dos registros: `api.demo.example.com` al ALB y `fotos.demo.example.com` a CloudFront.

**Modifica esto:** cambia temporalmente el `CNAME` de `api.demo.example.com` para que apunte al `DomainName` de CloudFront, y confirma que `list-resource-record-sets` refleja el destino equivocado; no cambies el registro de fotos.

**Cuándo no usarlo:** no repliques esta cadena completa por cada microservicio de un sistema grande; en arquitecturas reales normalmente compartes un ALB/CloudFront y un certificado wildcard entre varios servicios para reducir piezas a coordinar.

**Cómo crece tu proyecto:** esta es exactamente la cadena (certificado → punto de entrada → DNS) que El proyecto necesita para exponer su API de seguimiento de forma segura al cierre del track.

---

**Transferencia al proyecto integrador «Cloud local multi-nube»:** Dibuja el recorrido DNS, TLS, distribución y balanceador del seguimiento. Provoca un fallo en una capa y conserva la prueba que lo distingue de un error de aplicación.

#### Conceptos clave
- **Terminación TLS:** Descifrado de la conexión HTTPS en el borde (ALB o CloudFront) usando el certificado de ACM antes de reenviar la petición al origen o backend.
- **Cadena de borde (DNS → TLS → Entrada):** Dependencia ordenada donde Route53 apunta al punto de entrada y este presenta un certificado válido para ese mismo nombre DNS.
- **`UPSERT` en Route53:** Acción idempotente en `change-resource-record-sets` que crea el registro si no existe o actualiza su destino si ya existe.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
# archivo: src/labs/modulo-22/tema-5-cadena-completa.sh — ejecutar con: bash tema-5-cadena-completa.sh
# Cada ARN se recupera por nombre: este bloque no depende de variables de
# los Temas 1, 2 y 4 — puedes correrlo en una terminal nueva.
LB_ARN=$(aws elbv2 describe-load-balancers --names demo-alb --query 'LoadBalancers[0].LoadBalancerArn' --output text)
LISTENER_ARN=$(aws elbv2 describe-listeners --load-balancer-arn "$LB_ARN" --query 'Listeners[0].ListenerArn' --output text)
CERT_ARN=$(aws acm list-certificates --query "CertificateSummaryList[?DomainName=='api.demo.example.com'].CertificateArn | [0]" --output text)
ZONE_ID=$(aws route53 list-hosted-zones-by-name --dns-name demo.example.com --query 'HostedZones[0].Id' --output text)

aws acm describe-certificate --certificate-arn "$CERT_ARN" --query 'Certificate.Status'
aws elbv2 modify-listener --listener-arn "$LISTENER_ARN" --protocol HTTPS --port 443 \
  --certificates CertificateArn="$CERT_ARN"
aws route53 list-resource-record-sets --hosted-zone-id "$ZONE_ID" --query "ResourceRecordSets[?Type=='CNAME']"
```

```bash
mkdir ejemplo && cd ejemplo && floci start
```

```bash
aws elbv2 add-listener-certificates --listener-arn "$LISTENER_ARN" --certificates CertificateArn="$CERT_ARN"
aws route53 change-resource-record-sets --hosted-zone-id "$ZONE_ID" --change-batch \
  '{"Changes":[{"Action":"UPSERT","ResourceRecordSet":{"Name":"api.demo.example.com.","Type":"CNAME","TTL":300,"ResourceRecords":[{"Value":"demo-alb-123456.us-east-1.elb.amazonaws.com"}]}}]}'
```

**Trampa común:** Apuntar `api.demo.example.com` al dominio de CloudFront o reutilizar un certificado emitido para otro subdominio sin cubrir `api.demo.example.com`, rompiendo la validación de identidad TLS en el cliente.

#### Ejercicio verificable 5

Si un cliente solicita `https://api.demo.example.com/seguimiento` y recibe un error de certificado sin llegar nunca al backend, ¿qué dos capas de la cadena debes auditar primero antes de revisar el código de la aplicación?

**Respuesta esperada:** Debes verificar primero que el `CNAME` de `api.demo.example.com` en Route53 apunte al ALB correcto (y no a CloudFront u otro destino), y luego confirmar que el listener `HTTPS/443` de ese ALB tenga adjunto un certificado ACM `ISSUED` que cubra `api.demo.example.com`.

</details>

### Tema 6: WAF y protección DDoS: limitar peticiones y bloquear ataques comunes en el borde · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Declarar un Web ACL de AWS WAF v2 en Terraform con reglas administradas (`AWSManagedRulesCommonRuleSet`) y limitación por tasa de peticiones por IP.
- Asociar el Web ACL a un ALB (`scope = "REGIONAL"`) y diferenciarlo del ámbito `CLOUDFRONT`.
- Planificar un despliegue seguro empezando en modo `count` antes de activar `block` y validar el rechazo `403` bajo carga.

Usa Terraform con el proveedor AWS. Puedes practicar el plan contra el emulador local; el bloqueo real se prueba en una cuenta con CloudFront o un balanceador.

**Problema real:** Un bot de scraping bombardea el endpoint público `/seguimiento/{id}` con miles de peticiones por minuto desde pocas IPs, saturando la base de datos y disparando la factura de cómputo porque no existe filtrado en el borde delante del ALB.

**Modelo mental:** Shield absorbe ataques volumétricos de red en capas 3/4, mientras WAF inspecciona peticiones HTTP en capa 7 con reglas por prioridad y devuelve `403` en el borde antes de que el tráfico malicioso consuma CPU de tu aplicación.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    I["Internet"] --> S["Shield: capas 3/4"]
    S --> W["WAF: reglas administradas + límite por IP"]
    W -->|permitido| C["CloudFront / ALB"]
    W -->|bloqueado| X["403"]
    C --> A["API RutaFlow"]
```

1. **Absorción volumétrica en capas 3 y 4 (Shield):** Antes de inspeccionar HTTP, AWS Shield mitiga inundaciones de red y transporte (como SYN floods o amplificación UDP) en el borde.
2. **Inspección HTTP en capa 7 (WAF):** El tráfico que supera Shield pasa por AWS WAF, donde reglas administradas (SQLi, XSS, bots) y límites de tasa por IP deciden si permitir la petición o rechazarla de inmediato con `403`.
3. **Protección del origen:** Únicamente el tráfico legítimo alcanza `CloudFront / ALB` y finalmente la `API RutaFlow`, evitando que un ataque sature tu cómputo o dispare el autoescalado y la factura.

#### Conceptos clave
- **Web ACL (WAF v2):** Conjunto ordenado de reglas HTTP que inspeccionan cabeceras, cuerpo o tasa de peticiones y deciden permitir (`allow`), contar (`count`) o bloquear (`block`, HTTP `403`).
- **Regla basada en tasa (`rate_based_statement`):** Regla que bloquea temporalmente las IPs que superan un umbral de peticiones dentro de una ventana de evaluación (por ejemplo 600 en 300 s).
- **AWS Shield:** Servicio de mitigación DDoS en capas 3 y 4 (red y transporte) que opera delante de CloudFront y ALB antes de las reglas de capa 7 de WAF.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```hcl
resource "aws_wafv2_web_acl" "api" {
  name  = "rutaflow-api"
  scope = "REGIONAL" # "CLOUDFRONT" si va delante de una distribución

  default_action {
    allow {}
  }

  rule {
    name     = "reglas-comunes"
    priority = 1
    override_action {
      none {}
    }
    statement {
      managed_rule_group_statement {
        vendor_name = "AWS"
        name        = "AWSManagedRulesCommonRuleSet"
      }
    }
    visibility_config {
      cloudwatch_metrics_enabled = true
      metric_name                = "reglas-comunes"
      sampled_requests_enabled   = true
    }
  }

  rule {
    name     = "limite-por-ip"
    priority = 2
    action {
      block {} # empieza con count {} una semana y revisa las métricas
    }
    statement {
      rate_based_statement {
        limit              = 600 # peticiones por IP en la ventana
        aggregate_key_type = "IP"
        evaluation_window_sec = 300
      }
    }
    visibility_config {
      cloudwatch_metrics_enabled = true
      metric_name                = "limite-por-ip"
      sampled_requests_enabled   = true
    }
  }

  visibility_config {
    cloudwatch_metrics_enabled = true
    metric_name                = "rutaflow-api"
    sampled_requests_enabled   = true
  }
}

resource "aws_wafv2_web_acl_association" "alb" {
  resource_arn = aws_lb.api.arn
  web_acl_arn  = aws_wafv2_web_acl.api.arn
}
```

```bash
cd infra
terraform plan
# con el WAF activo, prueba el límite desde una sola IP:
hey -n 2000 -c 50 https://api.rutaflow.co/seguimiento/ENV-42
```

```text
terraform plan: «Plan: 2 to add» con aws_wafv2_web_acl.api y su asociación.
En la prueba de carga desde una IP: las primeras peticiones responden 200 y, al superar el límite, el resto responde 403.
En CloudWatch, la métrica limite-por-ip muestra las peticiones bloqueadas.
```

**Trampa común:** Activar `block {}` directamente en producción sin pasar primero por `count {}` para medir falsos positivos (por ejemplo, usuarios corporativos detrás de un mismo NAT que superan el límite por IP), o usar `scope = "REGIONAL"` para un Web ACL destinado a CloudFront.

#### Ejercicio verificable 6

En la configuración de `aws_wafv2_web_acl.api`, ¿qué código HTTP reciben las peticiones que superan 600 solicitudes en 300 segundos desde una misma IP y por qué conviene desplegar la regla inicialmente con `count {}` en lugar de `block {}`?

**Respuesta esperada:** Reciben HTTP `403` directamente desde el borde sin llegar a la API. Conviene iniciar con `count {}` y revisar las métricas de CloudWatch durante unos días para detectar falsos positivos (como oficinas detrás de una IP NAT compartida) antes de bloquear tráfico legítimo.

</details>

#### Laboratorio 22.1 — Application Load Balancer con enrutamiento por ruta

Crea dos Target Groups (`/api/*` y `/static/*`), un listener en el puerto 80 con regla por path y verifica el código de respuesta de los target health checks:

```bash
TG_API=$(aws elbv2 create-target-group --name tg-api --protocol HTTP --port 8080 --vpc-id vpc-12345678 \
  --health-check-path /health --query 'TargetGroups[0].TargetGroupArn' --output text)
aws elbv2 describe-target-health --target-group-arn "$TG_API"
```

#### Laboratorio 22.2 — Certificado ACM, distribución CloudFront y registro DNS

Emite un certificado TLS local/ACM, asígnalo a una distribución CloudFront con origen S3/ALB y crea el alias DNS en Route 53 validando la resolución:

```bash
aws acm request-certificate --domain-name api.rutaflow.local --validation-method DNS
aws route53 list-hosted-zones --query 'HostedZones[].{Nombre:Name,Id:Id}'
```

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **ELB v2 — balanceadores, grupos objetivo y reglas**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Balanceo de carga, CDN y DNS — ELB, CloudFront, Route53 y ACM** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
No se configuran presupuestos ni alertas de facturación, y un bucle o recurso olvidado multiplica la factura mensual.

#### Procedimiento recomendado antes de programar (Balanceo de carga, CDN y DNS — ELB, CloudFront, Route53 y ACM)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Balanceo de carga, CDN y DNS — ELB, CloudFront, Route53 y ACM** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Balanceo de carga, CDN y DNS — ELB, CloudFront, Route53 y ACM** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Balanceo de carga, CDN y DNS — ELB, CloudFront, Route53 y ACM** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Balanceo de carga, CDN y DNS — ELB, CloudFront, Route53 y ACM** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Balanceo de carga, CDN y DNS — ELB, CloudFront, Route53 y ACM** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Balanceo de carga, CDN y DNS — ELB, CloudFront, Route53 y ACM** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 13](/curso/cloud/13) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 15](/curso/cloud/15).
