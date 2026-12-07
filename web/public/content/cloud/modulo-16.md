# Módulo 16: Contenedores: ECR, ECS y comparación con Cloud Run

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Contenedores: ECR, ECS y comparación con Cloud Run**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **ECR y por qué no basta con Docker Hub**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Contenedores: ECR, ECS y comparación con Cloud Run**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La arquitectura en la nube se apoya en el modelo de **responsabilidad compartida**, elasticidad bajo demanda, aislamiento de redes (VPC, subredes públicas/privadas) y control de identidad bajo el principio de **mínimo privilegio (IAM)**. Cada decisión técnica impacta directamente en disponibilidad, superficie de ataque y costo operativo. En este módulo aplicas exactamente ese principio al trabajar con **Contenedores: ECR, ECS y comparación con Cloud Run**.

**Ficha conceptual (las 5 preguntas clave para Contenedores: ECR, ECS y comparación con Cloud Run):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Contenedores: ECR, ECS y comparación con Cloud Run** dentro de `cloud`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Contenedores: ECR, ECS y comparación con Cloud Run** en proyectos de cloud. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `cloud`. |
| **Por qué se aplica aquí** | Porque dominar **Contenedores: ECR, ECS y comparación con Cloud Run** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Contenedores: ECR, ECS y comparación con Cloud Run**. |


### Tema 1: ECR y por qué no basta con Docker Hub · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: publicar en un repositorio ECR privado la imagen del planificador de rutas de RutaFlow, un proceso propietario que no debería vivir en un registro público, y autenticar Docker contra el registro mediante credenciales temporales. Prerrequisitos: Módulo 0 (Docker).

**Problema real:** Un equipo de logística sube su imagen del optimizador de rutas a Docker Hub sin marcar el repositorio como privado o depende de los límites de descarga anónimos (rate limits) de Docker Hub durante un autoescalado en producción: los nodos nuevos fallan con `toomanyrequests` o el código propietario queda expuesto. En AWS (ECR), Azure (ACR) o GCP (Artifact Registry), el registro vive dentro de la misma cuenta y región que el cómputo, controlado por IAM y sin latencia de salida a internet.

**Modelo mental:** Un repositorio de ECR no es una máquina donde corren contenedores, sino un almacén versionado de capas de imagen identificadas por etiqueta y digest SHA-256. `aws ecr get-login-password` obtiene un token efímero (válido 12 horas) para que el demonio local de Docker haga `push` sin guardar contraseñas estáticas, igual que en Floci sobre `localhost:4566`.

#### Conceptos clave
- **Registro privado (ECR / ACR / Artifact Registry):** Servicio gestionado de almacenamiento de imágenes OCI dentro de tu cuenta cloud, con acceso gobernado por políticas IAM en lugar de cuentas públicas externas.
- **Token de autorización efímero:** Credencial temporal generada por `get-login-password` que autentica al cliente Docker contra el endpoint del registro sin exponer secretos permanentes.
- **URI del repositorio:** Dirección completa (`<cuenta>.dkr.ecr.<region>.amazonaws.com/<nombre>` o `localhost:4566/<nombre>` en Floci) usada al etiquetar (`docker tag`) y subir (`docker push`) una imagen.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Olvidar re-etiquetar la imagen con el prefijo del registro (`localhost:4566/rutaflow-planificador:latest` o `<account>.dkr.ecr...`) antes de ejecutar `docker push`, lo que provoca que Docker intente subirla a `docker.io/library/...` y falle con `requested access to the resource is denied`. También es frecuente intentar `docker push` sin haber ejecutado `aws ecr create-repository` previamente, porque ECR no crea repositorios automáticamente al hacer push.

```bash
docker build -t mi-api:latest .
aws ecr create-repository --repository-name mi-api
aws ecr get-login-password | docker login --username AWS --password-stdin localhost:4566
docker tag mi-api:latest localhost:4566/mi-api:latest && docker push localhost:4566/mi-api:latest
```

```bash
docker build -t mi-api:latest .
aws ecr create-repository --repository-name mi-api
docker push localhost:4566/mi-api:latest
```

```bash
echo -e "FROM node:20-alpine\nCOPY . .\nCMD [\"node\",\"planificador.js\"]" > Dockerfile
docker build -t rutaflow-planificador:latest .
aws ecr create-repository --repository-name rutaflow-planificador
aws ecr get-login-password | docker login --username AWS --password-stdin localhost:4566
docker tag rutaflow-planificador:latest localhost:4566/rutaflow-planificador:latest
docker push localhost:4566/rutaflow-planificador:latest
```

#### Ejercicio verificable 1
Crea un repositorio privado llamado `rutaflow-validador` en Floci, construye o etiqueta una imagen local mínima con el tag `v1.0.0`, autentica Docker contra `localhost:4566`, súbela al repositorio y verifica con la AWS CLI que la imagen quedó registrada junto con su digest.

**Respuesta esperada:** El comando `aws ecr list-images --repository-name rutaflow-validador` devuelve JSON con `imageIds` conteniendo `{"imageTag": "v1.0.0", "imageDigest": "sha256:..."}` y `aws ecr describe-repositories --repository-names rutaflow-validador` muestra el `repositoryUri` apuntando al repositorio creado.

</details>

### Tema 2: Task Definition y ECS Cluster · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: correr `rutaflow-planificador` (Tema 1) como una tarea real de ECS, describiendo en una Task Definition cuánta memoria y CPU necesita, y desplegarla en un cluster de ECS. Prerrequisitos: Tema 1 de este módulo.

**Problema real:** Lanzar contenedores manualmente con `docker run` en instancias EC2 funciona para una sola máquina, pero cuando un proceso muere a las 3 a. m., consume toda la RAM de otro servicio o requiere repartirse entre varias zonas de disponibilidad, no hay quien lo reinicie ni reserve capacidad. En AWS ECS (o Cloud Run / Azure Container Apps), separas la receta del contenedor (Task Definition) de la capacidad de cómputo (Cluster en modo Fargate o EC2) para garantizar aislamiento de recursos y ciclo de vida gestionado.

**Modelo mental:** Una Task Definition es un plano inmutable (versionado como `:1`, `:2`) que declara qué imagen usar, sus límites de CPU/memoria y puertos; un Cluster de ECS es la agrupación lógica donde corren tareas instanciadas a partir de ese plano. Con Fargate no administras servidores Linux ni parches del SO: pagas por la vCPU y RAM reservadas para cada tarea; en modo EC2 tú aprovisionas las instancias donde el agente ECS coloca las tareas.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    TD["Task Definition (qué correr, cuánta memoria/CPU)"] --> C["ECS Cluster"]
    C --> F["Fargate → AWS gestiona los servidores subyacentes (serverless)"]
    C --> E["EC2 mode → tú gestionas las instancias EC2 subyacentes (más control)"]
```

1. **Plano de la tarea (`Task Definition`):** Declara qué imagen de contenedor ejecutar, qué puertos expone, sus variables de entorno y cuánta CPU y memoria reserva antes de enviarla al `ECS Cluster`.
2. **Modo Fargate (serverless para contenedores):** AWS aprovisiona y parchea la infraestructura subyacente por ti; solo pagas por la CPU y RAM consumidas por cada tarea activa.
3. **Modo EC2 (control del host):** Las tareas corren sobre tus propias instancias EC2 registradas en el clúster, dando control sobre hardware especializado o costos con instancias reservadas a cambio de gestionar el sistema operativo y su escalado.

#### Conceptos clave
- **Task Definition:** Especificación JSON versionada e inmutable que define uno o más contenedores, su imagen, límites de CPU/memoria, variables de entorno, puertos y rol IAM de ejecución.
- **ECS Cluster:** Espacio lógico de ejecución que agrupa tareas y servicios; puede respaldarse con capacidad serverless (AWS Fargate) o con un pool de instancias EC2 gestionadas por el usuario.
- **Task vs Service:** Una Task es una ejecución puntual (ideal para jobs o pruebas); un Service mantiene continuamente un número deseado (`desiredCount`) de tareas sanas detrás de un balanceador.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Asignar combinaciones inválidas de CPU y memoria en Fargate (por ejemplo, `cpu: 256` con `memory: 300`, cuando Fargate exige pares válidos como 256 CPU con 512/1024/2048 MB) u omitir el `executionRoleArn` en AWS real, sin el cual el agente de Fargate no tiene permisos `ecr:GetAuthorizationToken` para descargar la imagen privada y la tarea queda atascada en `STOPPED` con `CannotPullContainerError`.

```bash
aws ecs register-task-definition --family mi-api-task --container-definitions '[{"name":"mi-api","image":"localhost:4566/mi-api:latest","portMappings":[{"containerPort":3000}]}]'
aws ecs create-cluster --cluster-name mi-cluster
aws ecs run-task --cluster mi-cluster --task-definition mi-api-task
```

```bash
aws ecs register-task-definition --family rutaflow-planificador-task \
  --container-definitions '[{"name":"planificador","image":"localhost:4566/rutaflow-planificador:latest","memory":512,"cpu":256}]'
aws ecs create-cluster --cluster-name rutaflow-cluster
aws ecs run-task --cluster rutaflow-cluster --task-definition rutaflow-planificador-task
```

#### Ejercicio verificable 2
Registra una nueva revisión de `rutaflow-planificador-task` elevando la memoria a `1024` MB y la CPU a `512` unidades, ejecútala en `rutaflow-cluster` y comprueba desde la CLI qué revisión quedó registrada y el estado de las tareas en el cluster.

**Respuesta esperada:** `aws ecs register-task-definition` devuelve `revision: 2` (incrementando la revisión sin sobrescribir la `:1`), y `aws ecs list-tasks --cluster rutaflow-cluster` junto con `aws ecs describe-tasks` reportan el ARN de la tarea ejecutada asociada a `rutaflow-planificador-task:2`.

</details>

### Tema 3: Contenedores vs Lambda, y EKS · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: justificar, con el límite real de Lambda del Módulo 5, por qué el planificador de rutas tiene que ser un contenedor (ECS o EKS) y `confirmar-entrega` tiene que ser una función serverless, y distinguir cuándo usar ECS frente a EKS o Cloud Run. Prerrequisitos: Módulo 5 completo, Temas 1-2 de este módulo.

**Problema real:** Un equipo intenta migrar su motor de optimización de rutas (que tarda 22 minutos en calcular matrices de distancia y carga 4 GB de grafos en memoria) a AWS Lambda aumentando el timeout al máximo: todas las ejecuciones mueren cortadas a los 15 minutos con pérdida de progreso y sobrecostos por reintentos. En el extremo opuesto, otro equipo levanta un cluster completo de EKS con nodos siempre encendidos para un webhook de confirmación de entrega que recibe 5 peticiones por minuto, pagando plano de control y máquinas ociosas las 24 horas.

**Modelo mental:** Elegir cómputo en la nube consiste en alinear tres restricciones: duración máxima de ejecución, patrón de tráfico (esporádico vs continuo) y nivel de control operativo deseado. Lambda corta cualquier invocación síncrona o asíncrona a los 900 segundos (15 min) y escala a cero; ECS/Fargate y Cloud Run ejecutan contenedores sin límite rígido de 15 minutos (en Cloud Run los requests HTTP llegan hasta 60 min y los Jobs hasta 24 h); EKS te entrega Kubernetes estándar cuando requieres portabilidad multi-nube o ecosistema K8s, a cambio de operar nodos, upgrades y RBAC.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    A["Lambda"] --> A1["cargas cortas orientadas a eventos, escala a cero automáticamente"]
    B["ECS"] --> B1["contenedores, orquestación propietaria de AWS, más simple"]
    C["EKS"] --> C1["contenedores, Kubernetes estándar, portable multi-nube"]
```

1. **Lambda para eventos breves y elásticos:** Ejecuta funciones sin gestionar servidores ni contenedores persistentes, escalando automáticamente a cero cuando no hay peticiones.
2. **ECS para contenedores simples en AWS:** Ideal para servicios de larga duración, WebSockets o cargas constantes cuando quieres orquestación nativa integrada con IAM y ALB sin la curva operativa de Kubernetes.
3. **EKS para portabilidad Kubernetes:** Usa el plano de control estándar de Kubernetes, conveniente si tu equipo ya opera el ecosistema CNCF o necesita portar manifiestos entre AWS, Azure y GCP.

#### REGLA PRÁCTICA
Si la carga es corta, orientada a eventos y puede escalar a cero, usa Lambda; si necesita correr continuamente o supera el límite de duración/recursos de Lambda, usa un contenedor en ECS (más simple) o EKS (si ya necesitas Kubernetes estándar y portabilidad multi-nube).

#### Conceptos clave
- **Timeout duro de Lambda (900 s):** Límite máximo absoluto de 15 minutos por invocación en AWS Lambda; cualquier cálculo continuo superior requiere contenedores o fragmentación.
- **ECS (Elastic Container Service):** Orquestador de contenedores nativo de AWS, con baja fricción operativa e integración directa con IAM, ALB y Fargate.
- **EKS (Elastic Kubernetes Service):** Plano de control gestionado de Kubernetes en AWS (análogo a GKE en GCP o AKS en Azure), ideal para portabilidad multi-nube y workloads estándar K8s, pero con mayor complejidad y costo base de control plane.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Configurar `--timeout 1800` al crear una función Lambda esperando que corra 30 minutos: la API rechaza el parámetro porque el máximo permitido en AWS Lambda es `900` segundos (15 minutos). Otra trampa frecuente en EKS es asumir que `aws eks create-cluster` crea automáticamente los nodos de cómputo: sin un Managed Node Group o perfil Fargate asociado, los pods quedan indefinidamente en estado `Pending`.

```bash
aws eks create-cluster --name dev-cluster --role-arn arn:aws:iam::000000000000:role/eks-role
aws eks update-kubeconfig --name dev-cluster
kubectl run nginx --image=nginx:alpine
```

```bash
aws lambda create-function --function-name planificador-fallido --runtime nodejs24.x \
  --handler index.handler --zip-file fileb://funcion.zip --timeout 1800 \
  --role arn:aws:iam::000000000000:role/lambda-role
```

#### Ejercicio verificable 3
Intenta crear la función `planificador-fallido` con `--timeout 1800` y observa el rechazo por exceder el límite de 900 segundos; luego corrige a `--timeout 900` (o compara creando un servicio contenedor en ECS) y documenta en una tabla de decisión por qué `rutaflow-planificador` requiere contenedor mientras `confirmar-entrega` encaja en Lambda.

**Respuesta esperada:** La creación con `--timeout 1800` falla con error de validación indicando que el `Timeout` debe ser menor o igual a `900` segundos (en AWS real `InvalidParameterValueException`). La justificación confirma que `confirmar-entrega` (< 1 s, orientada a eventos, escala a cero) pertenece a Lambda, mientras `rutaflow-planificador` (> 15 min o estado pesado en memoria) requiere ECS/Fargate o Cloud Run Jobs.

</details>

### Tema 4: Cadena de suministro en la nube: escaneo, firma y verificación de imágenes en ECR · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: blindar la cadena de suministro de contenedores en ECR mediante etiquetas inmutables, escaneo automático de vulnerabilidades al hacer push (`scanOnPush`), cifrado KMS y firma/verificación criptográfica por digest (`@sha256:...`) con `cosign` o Notation. Prerrequisitos: AWS CLI, Docker y una herramienta de firma (`cosign` o Notation). Las firmas y la verificación se prueban en una cuenta real; el emulador local permite practicar la creación del repositorio y las etiquetas inmutables.

**Problema real:** Un pipeline despliega en ECS usando la etiqueta mutable `:latest` o `:1.4.0`. Si un atacante compromete credenciales de CI o un desarrollador sobreescribe `:1.4.0` con una imagen sin revisar que incluye una librería vulnerable o código malicioso, los despliegues siguientes descargan silenciosamente el binario alterado sin que el cluster note la diferencia. En entornos regulados, sin inmutabilidad ni verificación de firma por digest SHA-256, no puedes demostrar qué artefacto exacto está corriendo en producción.

**Modelo mental:** La seguridad de imágenes se construye como una cadena de custodia en tres candados: (1) `IMMUTABLE` impide reescribir una etiqueta ya publicada; (2) `scanOnPush` inspecciona las capas en busca de CVEs conocidos antes de promover la imagen; y (3) la firma asimétrica con KMS vincula criptográficamente el digest inmutable `@sha256:...` a tu identidad de CI, de modo que el entorno de despliegue verifica la firma antes de arrancar el contenedor.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    B["CI: build"] --> P["push a ECR<br/>scanOnPush + inmutable"]
    P --> F["firma con KMS / Signer"]
    F --> V{"despliegue: ¿firma válida?"}
    V -->|sí| D["ECS usa @sha256:..."]
    V -->|no| X["rechazado"]
```

1. **Construcción, escaneo e inmutabilidad en ECR:** El pipeline de CI compila la imagen y la sube a ECR con `scanOnPush` (detectando CVEs conocidas) y etiquetas inmutables (impidiendo que alguien sobrescriba silenciosamente una versión ya publicada).
2. **Firma criptográfica del artefacto:** Tras pasar el escaneo, el artefacto se firma con KMS o AWS Signer vinculando la aprobación al digest criptográfico exacto.
3. **Verificación obligatoria al desplegar:** Antes de arrancar, la puerta de despliegue valida la firma: si es auténtica, ECS despliega fijando `@sha256:...`; si falta o fue manipulada, el despliegue se rechaza automáticamente.

#### Conceptos clave
- **Inmutabilidad de etiquetas (`IMMUTABLE`):** Política del repositorio ECR que bloquea cualquier `docker push` que intente reutilizar un tag existente, evitando sustituciones silenciosas.
- **Image Digest (`@sha256:...`):** Identificador criptográfico único e inalterable del manifiesto de una imagen; referenciar por digest garantiza que siempre se ejecute exactamente el mismo contenido binario.
- **Firma de artefactos (Cosign + KMS):** Mecanismo que genera una firma verificable asociada al digest de la imagen usando una llave privada custodiada en AWS KMS que nunca abandona el HSM.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Firmar una imagen usando la etiqueta mutable (`$IMAGEN:1.4.0`) en vez del digest (`$IMAGEN@$DIGEST`), o permitir que la Task Definition de ECS despliegue por `:tag` sin verificación previa: si el tag es mutable, la verificación pierde su garantía sobre el contenido exacto. Además, activar el escaneo mejorado (`ENHANCED` con Amazon Inspector) sin controlar políticas de retención genera costos mensuales continuos por cada imagen almacenada en ECR.

```hcl
resource "aws_ecr_repository" "api" {
  name                 = "rutaflow/api"
  image_tag_mutability = "IMMUTABLE" # nadie sobrescribe una etiqueta existente

  image_scanning_configuration {
    scan_on_push = true
  }

  encryption_configuration {
    encryption_type = "KMS"
  }
}
```

```bash
set -euo pipefail
IMAGEN="$CUENTA.dkr.ecr.us-east-1.amazonaws.com/rutaflow/api"
DIGEST=$(aws ecr describe-images --repository-name rutaflow/api --image-ids imageTag="$VERSION" \
  --query 'imageDetails[0].imageDigest' --output text)

# Revisa el escaneo antes de firmar.
CRITICAS=$(aws ecr describe-image-scan-findings --repository-name rutaflow/api --image-id imageDigest="$DIGEST" \
  --query 'imageScanFindings.findingSeverityCounts.CRITICAL' --output text)
[ "$CRITICAS" = "None" ] || { echo "hay $CRITICAS vulnerabilidades críticas"; exit 1; }

# Firma por digest con una clave de KMS (la clave nunca sale de KMS).
cosign sign --key "awskms:///alias/rutaflow-firma" "$IMAGEN@$DIGEST"

# En el despliegue: verifica antes de usar.
cosign verify --key "awskms:///alias/rutaflow-firma" "$IMAGEN@$DIGEST" > /dev/null && echo "firma válida: $DIGEST"
```

```bash
terraform -chdir=infra apply
VERSION=1.4.0 CUENTA=111122223333 bash ci/firmar-y-verificar.sh
# IMAGEN solo existe dentro del script; defínela también en esta terminal.
IMAGEN="111122223333.dkr.ecr.us-east-1.amazonaws.com/rutaflow/api"
docker push "$IMAGEN:1.4.0"   # segundo intento con la misma etiqueta
```

```text
firma válida: sha256:3f1c...
El segundo push con la etiqueta 1.4.0 falla con: tag invalid: The image tag '1.4.0' already exists in the 'rutaflow/api' repository and cannot be overwritten because the repository is immutable.
```

#### Ejercicio verificable 4
Crea un repositorio ECR en Floci con `--image-tag-mutability IMMUTABLE` y `--image-scanning-configuration scanOnPush=true`, sube una imagen etiquetada como `1.0.0`, y luego intenta subir otra imagen diferente usando exactamente el mismo tag `1.0.0`.

**Respuesta esperada:** `aws ecr describe-repositories --repository-names <repo>` muestra `"imageTagMutability": "IMMUTABLE"` y `"scanOnPush": true`, y el segundo `docker push` con el tag `1.0.0` es rechazado con un error indicando que la etiqueta ya existe y no puede sobrescribirse porque el repositorio es inmutable (`ImageTagAlreadyExistsException`).

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **ECR y por qué no basta con Docker Hub**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Contenedores: ECR, ECS y comparación con Cloud Run** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Se otorga permiso `AdministratorAccess` (`*:*`) a una función o instancia cuando solo necesitaba leer un bucket concreto (violando mínimo privilegio).

#### Procedimiento recomendado antes de programar (Contenedores: ECR, ECS y comparación con Cloud Run)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Contenedores: ECR, ECS y comparación con Cloud Run** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Contenedores: ECR, ECS y comparación con Cloud Run** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Contenedores: ECR, ECS y comparación con Cloud Run** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Contenedores: ECR, ECS y comparación con Cloud Run** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Contenedores: ECR, ECS y comparación con Cloud Run** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Contenedores: ECR, ECS y comparación con Cloud Run** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 15](/curso/cloud/15) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 17](/curso/cloud/17).
