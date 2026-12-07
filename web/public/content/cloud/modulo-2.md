# Módulo 2: Floci oficial completo — plataforma, servicios y laboratorios

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Floci oficial completo — plataforma, servicios y laboratorios**, comprobando su comportamiento con pruebas reproducibles.

## Qué construirás y por qué importa

Crearás un laboratorio local multi-nube reproducible. Al terminar podrás instalar Floci desde cero, iniciar los tres proveedores, inspeccionarlos visualmente, conservar o aislar estado, ejecutar pruebas automatizadas y explicar con precisión qué valida el emulador y qué todavía debe comprobarse en una cuenta real.

Las fuentes principales son la [portada multi-nube](https://floci.io/), [Floci AWS](https://floci.io/aws/), [Floci Azure](https://floci.io/az/), [Floci GCP](https://floci.io/gcp/) y los [laboratorios 101](https://floci.io/labs/). También se consultan los repositorios mantenidos por `floci`, `floci-az`, `floci-gcp`, `floci-cli` y `floci-ui`. Esta lección no copia sus textos: reorganiza y explica sus capacidades en español con un recorrido educativo propio.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Instalación en macOS, Linux y Windows**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Floci oficial completo — plataforma, servicios y laboratorios**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La arquitectura en la nube se apoya en el modelo de **responsabilidad compartida**, elasticidad bajo demanda, aislamiento de redes (VPC, subredes públicas/privadas) y control de identidad bajo el principio de **mínimo privilegio (IAM)**. Cada decisión técnica impacta directamente en disponibilidad, superficie de ataque y costo operativo. En este módulo aplicas exactamente ese principio al trabajar con **Floci oficial completo — plataforma, servicios y laboratorios**.

**Ficha conceptual (las 5 preguntas clave para Floci oficial completo — plataforma, servicios y laboratorios):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Floci oficial completo — plataforma, servicios y laboratorios** dentro de `cloud`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Floci oficial completo — plataforma, servicios y laboratorios** en proyectos de cloud. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `cloud`. |
| **Por qué se aplica aquí** | Porque dominar **Floci oficial completo — plataforma, servicios y laboratorios** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Floci oficial completo — plataforma, servicios y laboratorios**. |


### Tema 1: Instalación en macOS, Linux y Windows · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: instalar `floci` desde cero en macOS, Linux o Windows, validar la disponibilidad del daemon de Docker y ejecutar el diagnóstico inicial del entorno (`floci doctor`). Prerrequisitos: Docker y terminal; verifica `docker --version`.

**Problema real:** Gran parte del tiempo perdido al montar laboratorios cloud locales se debe a diferencias de arquitectura (ARM64 vs x86_64), sockets de Docker inaccesibles o versiones desactualizadas de la CLI que impiden levantar los contenedores antes de escribir una sola línea de código.

**Modelo mental:** Floci separa el CLI de orquestación (`floci-cli` en el host) del motor de emulación que corre dentro de Docker; `floci doctor` verifica esa frontera host-contenedor (daemon, puertos disponibles y conectividad del socket) antes de arrancar servicios.

#### Conceptos clave
- **Docker Daemon:** Servicio en segundo plano que gestiona la descarga de imágenes, redes locales y ciclo de vida de los contenedores donde corre Floci.
- **`floci doctor`:** Subcomando de pre-vuelo que comprueba requisitos del sistema operativo, permisos sobre el socket de Docker y puertos requeridos antes de iniciar el emulador.
- **Socket de Docker:** Interfaz local (`/var/run/docker.sock` o pipe en Windows) mediante la cual la CLI de Floci solicita al motor de contenedores crear y administrar runtimes.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Instalar `floci` en Windows fuera de WSL2 o ejecutar `floci doctor` cuando Docker Desktop está cerrado, obteniendo errores de conexión al daemon que parecen fallos de instalación de Floci.
```bash
mkdir floci-install && cd floci-install
# guarda aquí el bloque «Practícalo tú» como tema-1-diagnostico.sh
bash tema-1-diagnostico.sh | tee install.md
```

```bash
# archivo: tema-1-diagnostico.sh — ejecutar con: bash tema-1-diagnostico.sh
docker version --format '{{.Server.Version}}'
floci version
floci doctor
```

#### Ejercicio verificable 1
Ejecuta `bash tema-1-diagnostico.sh | tee install.md` y confirma que los tres comandos (`docker version`, `floci version` y `floci doctor`) terminan con código de salida `0` registrando la evidencia en `install.md`.

**Respuesta esperada:** El archivo `install.md` muestra la versión del servidor Docker, la versión instalada de `floci` y un diagnóstico limpio de `floci doctor` sin advertencias bloqueantes de daemon o puertos ocupados.

</details>

### Tema 2: Modelo mental de la plataforma · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: explicar la arquitectura interna de Floci distinguiendo entre el plano de control (gestión de recursos), el plano de datos (mensajería y almacenamiento), el runtime de Lambda y los motores reales en Docker (PostgreSQL, Redis, Kafka, OpenSearch). Prerrequisitos: Docker y terminal; verifica `docker --version`.

**Problema real:** Tratar un emulador cloud como una caja negra monolítica confunde errores de protocolo HTTP/SigV4 con fallos de estado en el motor subyacente o con problemas de red hacia puertos multi-nube (`4566`, `4577`, `4588`).

**Modelo mental:** Floci actúa como un enrutador de protocolos cloud por puerto (`:4566` AWS, `:4577` Azure, `:4588` GCP) que traduce peticiones firmadas (como SigV4) hacia estado local en memoria/disco o hacia motores Docker reales para bases de datos, colas y ejecución de funciones.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  Client["AWS CLI o SDK"] -->|"SigV4 + protocolo AWS"| Floci["Floci :4566"]
  Floci --> Control["Estado del plano de control"]
  Floci --> Runtime["Runtime Lambda"]
  Floci --> SQL["PostgreSQL / MySQL"]
  Floci --> Redis["Redis / Valkey"]
  Floci --> Kafka["Redpanda / Kafka"]
  Floci --> Search["OpenSearch"]
```

1. **Frontera única compatible con AWS:** `AWS CLI` o cualquier SDK firma sus peticiones con `SigV4` usando el protocolo oficial y las envía a `Floci :4566` sin cambiar el código de tu aplicación.
2. **Plano de control y motores reales delegados:** Floci gestiona el estado del plano de control (metadatos de recursos, IAM, colas) y orquesta los motores subyacentes reales según el servicio invocado: contenedores para `Runtime Lambda`, `PostgreSQL / MySQL`, `Redis / Valkey`, `Redpanda / Kafka` y `OpenSearch`.
3. **Por qué importa este modelo mental:** Entender qué vive en el plano de control de Floci y qué corre en motores dedicados te permite diagnosticar puertos, volúmenes y logs en segundos cuando algo falla.

#### Conceptos clave
- **Plano de control:** Conjunto de operaciones de administración que crean, describen o eliminan infraestructura (por ejemplo `sqs:CreateQueue`).
- **Plano de datos:** Operaciones de lectura y escritura sobre los recursos que creas ahora en tiempo de ejecución (como `sqs:SendMessage` y `ReceiveMessage`).
- **Firma SigV4:** Mecanismo criptográfico de autenticación que los SDK y la CLI de AWS adjuntan en cabeceras HTTP para identificar región, servicio y fecha de la petición.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Olvidar cargar `eval "$(floci env)"` en la terminal actual antes de invocar el plano de control o de datos, provocando que `aws sqs create-queue` intente autenticarse contra AWS real con credenciales falsas.

```mermaid
flowchart LR
  U[CLI, SDK, Terraform o tests] --> C[floci-cli]
  C --> A[AWS :4566]
  C --> Z[Azure :4577]
  C --> G[GCP :4588]
  UI[floci-ui] --> A
  UI --> Z
  UI --> G
  A --> D[(Estado local o motores Docker reales)]
  Z --> D
  G --> D
```

```bash
mkdir floci-model && cd floci-model
eval "$(floci env)"
QUEUE_URL=$(aws sqs create-queue --queue-name modelo-mental --query QueueUrl --output text)   # plano de gestión
aws sqs send-message --queue-url "$QUEUE_URL" --message-body "hola desde el plano de datos"  # plano de datos
aws sqs receive-message --queue-url "$QUEUE_URL" --query 'Messages[0].Body' --output text
```

#### Ejercicio verificable 2
Verifica que la cola `modelo-mental` existe en el plano de control ejecutando `aws sqs list-queues --queue-name-prefix modelo-mental` y envía un segundo mensaje comprobando que `ReceiveMessage` devuelve el nuevo cuerpo sin errores de firma.

**Respuesta esperada:** `list-queues` incluye la URL local `http://localhost:4566/.../modelo-mental` y `receive-message` imprime en texto plano `"hola desde el plano de datos"` (y el cuerpo de tu segundo mensaje al consumirlo).

</details>

### Tema 3: AWS CLI y SDK, Azure CLI y SDK, GCP CLI y SDK · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: configurar y verificar en una misma sesión de terminal que las tres CLI oficiales (`aws`, `az` y `gcloud`) redirigen sus peticiones exclusivamente a los puertos locales de Floci (`4566`, `4577`, `4588`) y nunca a la nube pública. Prerrequisitos: Módulo 0 completo.

**Problema real:** Un desarrollador que cambia entre cuentas corporativas y laboratorios locales puede olvidar una variable de perfil (`AWS_PROFILE`) o una configuración activa de `gcloud`, ejecutando comandos destructivos o creando buckets con costo real en producción.

**Modelo mental:** Cada proveedor oficial tiene su propio mecanismo de redirección de endpoint: AWS CLI lee `AWS_ENDPOINT_URL`, Azure CLI usa la cadena de conexión con `BlobEndpoint=...` y GCP usa overrides explícitos (`STORAGE_EMULATOR_HOST` / `CLOUDSDK_API_ENDPOINT_OVERRIDES_*`); `floci env`, `floci az env` y `floci gcp env` emiten esas variables de entorno para la shell actual.

#### Conceptos clave
- **`AWS_ENDPOINT_URL`:** Variable estándar reconocida por AWS CLI v2 y SDKs modernos para desviar todas las llamadas de API desde `amazonaws.com` hacia un emulador local.
- **Connection String (Azure):** Cadena clave-valor que encapsula cuenta, clave y endpoints explícitos (`BlobEndpoint`, `QueueEndpoint`) usados por `az storage` y los SDK de Azure.
- **Override de endpoint (GCP):** Variable de configuración de `gcloud` que reemplaza la URL base de un servicio específico hacia un host de emulación local.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Ejecutar `eval "$(floci env)"` en una pestaña de terminal y luego abrir otra pestaña esperando que siga apuntando a Floci: las variables exportadas solo viven en el proceso de shell donde se ejecutó `eval`.

```bash
mkdir ejemplo && cd ejemplo && floci start
```

```bash
eval "$(floci env)"
echo "AWS -> $AWS_ENDPOINT_URL"
eval "$(floci az env)"
echo "Azure -> $AZURE_STORAGE_CONNECTION_STRING" | grep -o 'BlobEndpoint=[^;]*'
eval "$(floci gcp env)"
echo "GCP storage -> $STORAGE_EMULATOR_HOST"
```

```bash
# archivo: tema-3-tres-clis.sh — ejecutar con: bash tema-3-tres-clis.sh
eval "$(floci env)"
echo "AWS -> $AWS_ENDPOINT_URL"
eval "$(floci az env)"
echo "Azure -> $AZURE_STORAGE_CONNECTION_STRING" | grep -o 'BlobEndpoint=[^;]*'
eval "$(floci gcp env)"
echo "GCP storage -> $STORAGE_EMULATOR_HOST"
```

#### Ejercicio verificable 3
Ejecuta `bash tema-3-tres-clis.sh` y comprueba además con `env | grep -E 'AWS_ENDPOINT_URL|AZURE_STORAGE|STORAGE_EMULATOR_HOST'` que ninguna de las tres salidas apunta a dominios `.amazonaws.com`, `.core.windows.net` o `.googleapis.com`.

**Respuesta esperada:** El script imprime las tres rutas locales (`http://localhost:4566`, `http://localhost:4577/...` en `BlobEndpoint` y `http://localhost:4588` en `STORAGE_EMULATOR_HOST`) confirmando el aislamiento local multi-nube.

</details>

### Tema 4: Configuración avanzada y ciclo de vida · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: administrar la persistencia de datos de Floci entre reinicios mediante `--persist` y capturar o restaurar puntos de estado reproducibles con `floci snapshot save`. Prerrequisitos: Docker y terminal; verifica `docker --version`.

**Problema real:** Por defecto, detener un contenedor emulador borra todo su estado en memoria, obligando a recrear decenas de tablas, colas y secretos en cada arranque o impidiendo reproducir el estado exacto previo a una migración fallida.

**Modelo mental:** `--persist <ruta>` monta almacenamiento durable en el host para sobrevivir a ciclos `stop`/`start`, mientras que `floci snapshot save` congela una fotografía nombrada del estado para restaurar escenarios de prueba deterministas antes o después de un experimento.

#### Conceptos clave
- **Persistencia en host (`--persist`):** Mapeo de un directorio local dentro del contenedor de Floci para conservar metadatos y objetos entre reinicios.
- **Snapshot de estado:** Copia nombrada del estado completo del emulador en un instante dado que permite volver rápidamente a una línea base conocida.
- **Ciclo de vida efímero:** Modo de ejecución sin persistencia ideal para CI/CD donde cada suite de pruebas requiere un entorno limpio desde cero.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Iniciar primero sin `--persist` creando recursos y luego reiniciar esperando encontrarlos en `./data`, o pasar rutas relativas distintas al volver a ejecutar `floci start --persist`, montando un directorio vacío diferente.

```bash
# archivo: tema-4-persistencia.sh — ejecutar con: bash tema-4-persistencia.sh
floci start --persist ./data
aws s3 mb s3://demo-persistente
floci snapshot save antes-de-reiniciar
floci stop && floci start --persist ./data
aws s3 ls | grep demo-persistente
```

```bash
mkdir floci-lifecycle && cd floci-lifecycle
eval "$(floci env)"
# guarda aquí el bloque «Practícalo tú» como tema-4-persistencia.sh
bash tema-4-persistencia.sh | tee lifecycle.md
```

#### Ejercicio verificable 4
Tras ejecutar `tema-4-persistencia.sh`, crea un segundo bucket `s3://demo-temporal`, verifica su presencia con `aws s3 ls` y luego restaura el snapshot `antes-de-reiniciar` (o inspecciona `floci snapshot list`) para confirmar el manejo de instantáneas.

**Respuesta esperada:** El archivo `lifecycle.md` registra `demo-persistente` presente tras el reinicio (`floci stop && floci start --persist ./data`) y `floci snapshot list` lista el snapshot `antes-de-reiniciar` guardado correctamente.

</details>

### Tema 5: Automatización, UI y agentes · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: entregar a un agente de programación un sandbox local aislado con variables `.env` seguras (`test`/`test` apuntando a `http://localhost:4566`) y un contrato de verificación previo que impide tocar infraestructura real. Prerrequisitos: Tema 3 de este módulo.

**Problema real:** Darle a un asistente o agente autónomo acceso a una shell con credenciales AWS reales puede terminar en recursos costosos creados sin control o en borrado accidental de buckets de staging o producción al probar scripts generados.

**Modelo mental:** La seguridad para agentes autónomos no se logra pidiéndoles "por favor no toques producción", sino construyendo un cerco técnico determinista: variables de entorno fijas con credenciales ficticias `test`, validación explícita `test "$AWS_ENDPOINT_URL" = "http://localhost:4566"` y criterios automáticos de éxito/fallo sobre el estado emulado.

#### CÓMO FUNCIONA
```mermaid
sequenceDiagram
  actor Persona as "Estudiante"
  participant Agent as "Agente de programación"
  participant Repo as "Código y pruebas"
  participant Floci as "Floci local"
  Persona->>Agent: Objetivo + límites + criterio verificable
  Agent->>Repo: Modifica código
  Agent->>Floci: Ejecuta CLI, SDK o IaC con claves test
  Floci-->>Agent: Estado y errores reales del contrato
  Agent->>Repo: Ejecuta pruebas y guarda evidencia
  Persona->>Repo: Revisa diff, seguridad y resultado
```

1. **Delegación con contrato verificable:** El estudiante entrega al agente de programación un objetivo claro, límites explícitos y criterios de aceptación comprobables, no una orden ambigua.
2. **Bucle de verificación real contra Floci:** El agente edita el código, ejecuta CLI/SDK o IaC contra `Floci local` con credenciales `test`, recibe errores reales del protocolo si algo está mal y guarda la evidencia al correr las pruebas.
3. **Supervisión humana obligatoria:** El estudiante cierra el ciclo revisando el `diff`, la seguridad (permisos, secretos) y los resultados reales, manteniendo siempre la responsabilidad técnica del cambio.

#### Conceptos clave
- **Sandbox local:** Entorno aislado y desechable donde código o agentes pueden crear, modificar y destruir recursos cloud emulados sin riesgo financiero ni operativo.
- **Aserción de entorno:** Comprobación programática ejecutada al inicio de un script (`test "$AWS_ENDPOINT_URL" = ...`) que aborta la ejecución si el destino no es el emulador esperado.
- **Contrato verificable:** Definición explícita de precondiciones y comandos de validación (`head-bucket`, tests unitarios) que determinan objetivamente si el cambio del agente funcionó.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Guardar archivos `.env` de laboratorio en la raíz sin incluirlos en `.gitignore` o combinar `AWS_PROFILE` de producción en la misma sesión donde se carga `floci env`, provocando ambigüedad en la resolución de credenciales del SDK.

```dotenv
AWS_ENDPOINT_URL=http://localhost:4566
AWS_DEFAULT_REGION=us-east-1
AWS_ACCESS_KEY_ID=test
AWS_SECRET_ACCESS_KEY=test
```

```bash
floci start
eval "$(floci env)"
test "$AWS_ENDPOINT_URL" = "http://localhost:4566"
aws s3 mb s3://agente-seguro
aws s3api head-bucket --bucket agente-seguro
```

```bash
mkdir ejemplo && cd ejemplo && floci start
```

```bash
floci start
eval "$(floci env)"
test "$AWS_ENDPOINT_URL" = "http://localhost:4566"
aws s3 mb s3://agente-seguro
aws s3api head-bucket --bucket agente-seguro
```

#### Ejercicio verificable 5
Guarda el bloque `.env` anterior junto con un script que valide primero que `AWS_ACCESS_KEY_ID=test` y `AWS_ENDPOINT_URL=http://localhost:4566`, y luego ejecute `aws s3api head-bucket --bucket agente-seguro`.

**Respuesta esperada:** La aserción de entorno pasa sin errores y `aws s3api head-bucket --bucket agente-seguro` finaliza con código de salida `0` y sin mensajes de error de acceso o región.

</details>

### Tema 6: Servicios AWS incorporados en la documentación actual · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: operar un servicio AWS adicional soportado por Floci que no fue cubierto en módulos previos (AWS Batch), aplicando el patrón uniforme crear -> describir para validar su ciclo de vida local. Prerrequisitos: Módulo 14 completo.

**Problema real:** Cuando un proyecto necesita incorporar un servicio AWS nuevo (como AWS Batch para trabajos por lotes), los equipos suelen asumir que deben probar todo directamente en una cuenta cloud real, encareciendo y ralentizando las iteraciones tempranas de configuración.

**Modelo mental:** Todos los servicios del catálogo AWS en Floci comparten la misma disciplina de API orientada a recursos: un comando mutador (`create-compute-environment`) registra la definición en el plano de control local y un comando de lectura (`describe-compute-environments`) permite auditar su estado inmediatamente.

#### Conceptos clave
- **AWS Batch:** Servicio gestionado para ejecutar cargas de trabajo por lotes en contenedores escalando entornos de cómputo bajo demanda.
- **Compute Environment:** Definición en AWS Batch que especifica si la capacidad de ejecución es administrada (`MANAGED`) o autogestionada y su estado operativo (`ENABLED`/`DISABLED`).
- **Patrón crear-describir:** Flujo sistemático de verificación en IaC y CLI donde toda creación de recurso se comprueba inmediatamente con una consulta de estado estructurada (`--query`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Asumir que crear un `compute-environment` en estado `ENABLED` basta para lanzar trabajos sin haber creado todavía una `job-queue` ni una `job-definition` asociadas.

```bash
# archivo: tema-6-servicio-nuevo.sh — ejecutar con: bash tema-6-servicio-nuevo.sh
aws batch create-compute-environment --compute-environment-name demo-batch \
  --type MANAGED --state ENABLED
aws batch describe-compute-environments --compute-environments demo-batch \
  --query 'computeEnvironments[0].state'
```

```bash
aws batch create-compute-environment --compute-environment-name demo-batch \
  --type MANAGED --state ENABLED
aws batch describe-compute-environments --compute-environments demo-batch \
  --query 'computeEnvironments[0].state'
```

#### Ejercicio verificable 6
Ejecuta `bash tema-6-servicio-nuevo.sh` y luego consulta el campo `status` además de `state` con `aws batch describe-compute-environments --compute-environments demo-batch --query 'computeEnvironments[0].{Estado:state,Status:status,Tipo:type}'`.

**Respuesta esperada:** La consulta devuelve un objeto JSON con `"Estado": "ENABLED"`, `"Tipo": "MANAGED"` y un `"Status"` válido (`"VALID"`), demostrando la respuesta del plano de control de AWS Batch en Floci.

</details>

### Tema 7: Servicios Azure que completan el recorrido · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: crear contenedores, subir archivos JSON y verificar integridad binaria en Azure Blob Storage emulado localmente en Floci (`:4577`) usando la CLI oficial `az storage`. Prerrequisitos: Módulo 8 completo.

**Problema real:** Desarrollar funcionalidades multi-nube de almacenamiento de evidencias en Azure suele obligar a mantener suscripciones de desarrollo pagas o a usar emuladores separados incompatibles con el resto del stack local de AWS y GCP.

**Modelo mental:** Azure Blob Storage organiza los objetos en jerarquía Cuenta -> Contenedor (`evidencias`) -> Blob (`RF-101.json`); al exportar `floci az env`, la variable `AZURE_STORAGE_CONNECTION_STRING` apunta `az storage` al puerto `4577` de Floci manteniendo exactamente los mismos subcomandos y códigos de integridad que Azure real.

#### Conceptos clave
- **Azure Blob Storage:** Servicio de almacenamiento de objetos de Microsoft Azure optimizado para guardar archivos no estructurados, JSON e imágenes.
- **Contenedor (Azure):** Agrupación lógica dentro de una cuenta de almacenamiento equivalente conceptualmente a un bucket en S3, donde residen los blobs.
- **Integridad byte a byte (`cmp`):** Comprobación determinista que compara el archivo original subido contra el archivo descargado para garantizar que no hubo truncamiento ni alteración de codificación.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Ejecutar `az storage container create` sin pasar `--connection-string "$AZURE_STORAGE_CONNECTION_STRING"` o sin haber cargado `eval "$(floci az env)"`, lo que provoca que Azure CLI exija `az login` interactivo contra Entra ID real.

```bash
mkdir azure-blob
cd azure-blob
printf '{"envio":"RF-101","estado":"recibido"}
' > evidencia.json
az storage container create --name evidencias --connection-string "$AZURE_STORAGE_CONNECTION_STRING"
az storage blob upload --container-name evidencias --name RF-101.json --file evidencia.json --connection-string "$AZURE_STORAGE_CONNECTION_STRING"
az storage blob download --container-name evidencias --name RF-101.json --file recuperada.json --connection-string "$AZURE_STORAGE_CONNECTION_STRING"
cmp evidencia.json recuperada.json
```

```bash
mkdir ejemplo && cd ejemplo && floci start
```

```bash
eval "$(floci az env)"
mkdir azure-blob && cd azure-blob
printf '{"envio":"RF-101","estado":"recibido"}
' > evidencia.json
az storage container create --name evidencias --connection-string "$AZURE_STORAGE_CONNECTION_STRING"
az storage blob upload --container-name evidencias --name RF-101.json --file evidencia.json --connection-string "$AZURE_STORAGE_CONNECTION_STRING"
az storage blob download --container-name evidencias --name RF-101.json --file recuperada.json --connection-string "$AZURE_STORAGE_CONNECTION_STRING"
cmp evidencia.json recuperada.json
```

#### Ejercicio verificable 7
Lista los blobs existentes dentro del contenedor `evidencias` con `az storage blob list --container-name evidencias --connection-string "$AZURE_STORAGE_CONNECTION_STRING" --query '[].name'` y verifica el código de salida de `cmp evidencia.json recuperada.json`.

**Respuesta esperada:** `az storage blob list` incluye `"RF-101.json"` en el arreglo devuelto y `cmp evidencia.json recuperada.json` termina sin salida y con código de retorno `0`.

</details>

### Tema 8: Servicios GCP que completan el recorrido · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: crear buckets y manipular objetos en Google Cloud Storage emulado localmente en Floci (`:4588`) mediante `gcloud storage`, configurando explícitamente el override de endpoint y el token local para evitar autenticaciones reales contra Google Cloud. Prerrequisitos: Módulo 8 completo.

**Problema real:** Aunque muchos SDK de GCP respetan `STORAGE_EMULATOR_HOST`, la CLI moderna `gcloud storage` lo ignora y exige OAuth2 contra Google si no se fijan explícitamente `CLOUDSDK_API_ENDPOINT_OVERRIDES_STORAGE`, `CLOUDSDK_CORE_PROJECT` y `CLOUDSDK_AUTH_ACCESS_TOKEN`.

**Modelo mental:** Al trabajar con GCP emulado en Floci, el cliente SDK y la CLI `gcloud` tienen rutas de configuración distintas: `floci gcp env` prepara `STORAGE_EMULATOR_HOST` para aplicaciones, mientras que `CLOUDSDK_API_ENDPOINT_OVERRIDES_STORAGE=http://localhost:4588/` redirige la CLI `gcloud storage` hacia el mismo puerto local.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  Mobile["Aplicación del repartidor"] -->|"evidencia.json"| Storage["Blob Storage o Cloud Storage"]
  Storage -->|"URI + id del envío"| Event["Service Bus o Pub/Sub"]
  Event --> Worker["Procesador"]
  Worker --> Verify["Hash, metadatos y estado"]
```

1. **Subida de evidencia a almacenamiento de objetos:** La aplicación móvil del repartidor deposita `evidencia.json` en `Blob Storage` (Azure) o `Cloud Storage` (GCP), desacoplando el almacenamiento del archivo del resto del flujo.
2. **Notificación por mensajería ligera:** En lugar de enviar el archivo entero por la cola, se publica un evento liviano con la `URI` y el `id del envío` hacia `Service Bus` o `Pub/Sub`.
3. **Procesamiento y verificación asíncrona:** El procesador consume el evento, recupera la evidencia desde la URI y valida su hash, metadatos y transición de estado, demostrando el mismo patrón cloud con servicios equivalentes en Azure y GCP.

#### Conceptos clave
- **Google Cloud Storage (GCS):** Servicio de almacenamiento de objetos de GCP donde los recursos globales se direccionan mediante URIs `gs://<bucket>/<ruta>`.
- **`CLOUDSDK_API_ENDPOINT_OVERRIDES_STORAGE`:** Variable de entorno de `gcloud` que sobrescribe la URL de API de Cloud Storage para apuntar a un servidor local.
- **Proyecto local (`CLOUDSDK_CORE_PROJECT`):** Identificador lógico requerido por GCP para agrupar buckets y cuotas dentro de la sesión de trabajo emulada.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Exportar únicamente `eval "$(floci gcp env)"` sin `CLOUDSDK_API_ENDPOINT_OVERRIDES_STORAGE` ni `CLOUDSDK_AUTH_ACCESS_TOKEN`, provocando que `gcloud storage buckets create` abra el navegador pidiendo login OAuth de Google o falle por falta de facturación en un proyecto real.

```bash
export CLOUDSDK_API_ENDPOINT_OVERRIDES_STORAGE=http://localhost:4588/   # gcloud ignora STORAGE_EMULATOR_HOST
export CLOUDSDK_CORE_PROJECT=floci-local CLOUDSDK_AUTH_ACCESS_TOKEN=floci
mkdir gcp-storage
cd gcp-storage
printf '{"envio":"RF-102","estado":"en-ruta"}
' > evento.json
gcloud storage buckets create gs://demo-local
gcloud storage cp evento.json gs://demo-local/eventos/RF-102.json
gcloud storage ls gs://demo-local/eventos/
gcloud storage cp gs://demo-local/eventos/RF-102.json recuperado.json
cmp evento.json recuperado.json
```

```bash
eval "$(floci gcp env)"
export CLOUDSDK_API_ENDPOINT_OVERRIDES_STORAGE=http://localhost:4588/   # gcloud ignora STORAGE_EMULATOR_HOST
export CLOUDSDK_CORE_PROJECT=floci-local CLOUDSDK_AUTH_ACCESS_TOKEN=floci
mkdir gcp-storage && cd gcp-storage
printf '{"envio":"RF-102","estado":"en-ruta"}
' > evento.json
gcloud storage buckets create gs://demo-local
gcloud storage cp evento.json gs://demo-local/eventos/RF-102.json
gcloud storage cp gs://demo-local/eventos/RF-102.json recuperado.json
cmp evento.json recuperado.json
```

#### Ejercicio verificable 8
Ejecuta `gcloud storage ls gs://demo-local/eventos/` y `gcloud storage cat gs://demo-local/eventos/RF-102.json` tras completar la subida y descarga en `gcp-storage`.

**Respuesta esperada:** `gcloud storage ls` lista `gs://demo-local/eventos/RF-102.json`, `gcloud storage cat` imprime `{"envio":"RF-102","estado":"en-ruta"}` y `cmp evento.json recuperado.json` retorna código `0`.

</details>

### Tema 9: floci-ui — explorador visual multi-nube · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: desplegar `floci-ui` como interfaz visual complementaria conectada al runtime local de Floci (`4566`/`4577`/`4588`), crear un secreto mediante CLI en Secrets Manager y modificarlo desde el editor JSON clave-valor de la UI verificando que ambos comparten el mismo estado vivo. Prerrequisitos: Temas 1 a 3 de este módulo.

**Problema real:** Depurar pipelines locales únicamente con comandos `aws ... list` y `describe` vuelve lento inspeccionar colas, secretos JSON o ítems DynamoDB cuando varios microservicios escriben datos simultáneamente.

**Modelo mental:** `floci-ui` es un cliente visual desacoplado (sin base de datos propia) que consulta las mismas APIs locales de Floci que usa la CLI, Terraform o tu SDK; cualquier cambio efectuado en la interfaz gráfica modifica el estado real en tiempo real y viceversa.

#### LA IDEA EN UNA FRASE
**Al finalizar vas a conectar floci-ui (el panel oficial, un repositorio separado del propio Floci) al runtime local que ya tenés corriendo, crear un secreto en Secrets Manager desde CLI, y editarlo visualmente con el editor JSON clave-valor de la UI — confirmando que ambas vías operan sobre el mismo estado real, no datos de muestra.**

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  CLI["AWS CLI / SDK / Terraform"] --> F["Floci (puerto 4566)"]
  UI["floci-ui (proyecto aparte)"] --> F
  F --> E["Mismo estado real: buckets, tablas, secretos, colas"]
```

1. **Mismo servidor, dos interfaces de acceso:** Tanto tus comandos de `AWS CLI / SDK / Terraform` como la aplicación visual `floci-ui` (ejecutada como proyecto aparte) apuntan al mismo servidor `Floci` en el puerto `4566`.
2. **Fuente única de verdad:** No existe sincronización ni estado duplicado: cualquier bucket, tabla DynamoDB, secreto o cola SQS que creas por CLI aparece inmediatamente al refrescar `floci-ui`, y viceversa.
3. **Utilidad didáctica y de depuración:** Puedes automatizar la creación con Terraform o scripts mientras inspeccionas visualmente mensajes, items y metadatos sin memorizar decenas de flags de consulta.

#### Conceptos clave
- **`floci-ui`:** Panel web independiente del núcleo de Floci que ofrece exploración visual y edición interactiva sobre los recursos emulados en ejecución.
- **Secrets Manager:** Servicio AWS destinado a almacenar, rotar y auditar credenciales o claves de API en formato de cadena o JSON estructurado.
- **Fuente única de verdad (Single Source of Truth):** Principio por el cual CLI, SDK y UI leen y escriben sobre el mismo almacén de estado sin copias caché divergentes.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Clonar `floci-ui` dentro del mismo directorio de trabajo de otro proyecto Git o levantar `docker compose up` antes de haber iniciado `floci start`, obteniendo una UI vacía incapaz de conectarse al puerto `4566`.

```bash
# en una carpeta aparte, fuera de este repo
git clone https://github.com/floci-io/floci-ui
cd floci-ui
docker compose up
```

```bash
aws secretsmanager create-secret --name rutaflow/api-key --secret-string '{"key":"valor-inicial"}'
```

#### Ejercicio verificable 9
Tras crear el secreto `rutaflow/api-key` por CLI, ábrelo en `floci-ui`, cambia el valor de `"key"` a `"valor-editado-ui"`, guarda y consulta de nuevo desde la terminal con `aws secretsmanager get-secret-value --secret-id rutaflow/api-key --query SecretString --output text`.

**Respuesta esperada:** La CLI imprime `{"key":"valor-editado-ui"}`, confirmando de forma verificable que la edición en `floci-ui` actualizó el mismo estado consultado por AWS CLI.

</details>

### Tema 10: Laboratorios oficiales reconstruidos en español · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: ejecutar un laboratorio práctico completo estilo 101 en español creando un bucket, subiendo un manifiesto, generando una URL prefirmada de S3 con expiración corta (`30` segundos) y validando con `curl` su transición de acceso permitido a expirado, dejando el entorno limpio al finalizar. Prerrequisitos: Docker y terminal; verifica `docker --version`.

**Problema real:** Compartir objetos privados de S3 abriendo el bucket al público expone datos sensibles de clientes; sin embargo, generar URLs prefirmadas sin probar su tiempo real de expiración deja enlaces válidos más tiempo del necesario o falla por desfase de reloj.

**Modelo mental:** Una URL prefirmada (`presign`) delega temporalmente los permisos de quien la firma dentro de parámetros criptográficos en la query string (`X-Amz-Expires`), de modo que S3 permite un `GET` HTTP anónimo únicamente mientras la ventana temporal siga vigente.

#### Conceptos clave
- **URL prefirmada (Presigned URL):** Enlace HTTP temporal firmado con credenciales IAM que otorga acceso acotado de lectura o escritura a un objeto privado de S3 sin hacer público el bucket.
- **`--expires-in`:** Parámetro de `aws s3 presign` que fija en segundos la validez exacta de la firma desde el momento de su generación.
- **Limpieza idempotente (`rb --force`):** Eliminación completa de un bucket junto con todos sus objetos al concluir una prueba para no contaminar laboratorios posteriores.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Envolver un script de prueba sin bloque de limpieza o probar una URL prefirmada con `--expires-in 30` después de más de 30 segundos de pausa en terminal, confundiendo una expiración normal (`403`) con un error de conectividad en Floci.

```bash
mkdir floci-lab && cd floci-lab
eval "$(floci env)"
# guarda aquí el bloque «Practícalo tú» como tema-10-s3-101.sh
bash tema-10-s3-101.sh | tee lab.md
aws s3 rb s3://demo-101 --force   # limpieza
```

```bash
# archivo: tema-10-s3-101.sh — ejecutar con: bash tema-10-s3-101.sh
aws s3 mb s3://demo-101
echo "manifiesto de prueba" > manifiesto.txt
aws s3 cp manifiesto.txt s3://demo-101/
URL=$(aws s3 presign s3://demo-101/manifiesto.txt --expires-in 30)
curl -s -o /dev/null -w "%{http_code}
" "$URL"
sleep 31
curl -s -o /dev/null -w "%{http_code}
" "$URL"
```

#### Ejercicio verificable 10
Ejecuta `bash tema-10-s3-101.sh | tee lab.md`, revisa los dos códigos HTTP registrados en `lab.md` y ejecuta al final `aws s3 rb s3://demo-101 --force` confirmando con `aws s3 ls` que el bucket fue eliminado.

**Respuesta esperada:** El archivo `lab.md` muestra primero código `200` antes de los 30 segundos y código `403` tras el `sleep 31`, y `aws s3 ls` ya no lista `demo-101`.

</details>

### Tema 11: Límites y transferencia a producción · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: construir una matriz técnica de límites para decidir con rigor qué aspectos de una arquitectura se validan por completo en Floci (contratos SDK/CLI) y cuáles exigen validación obligatoria en una cuenta cloud real (latencia multi-región, SCPs organizacionales y facturación). Prerrequisitos: Docker y Node.js; verifica `node --version`.

**Problema real:** Confiar ciegamente en que "todo pasa en el emulador local, así que funcionará igual en producción" oculta fallos graves de permisos IAM reales, límites de cuotas de servicio, propagación DNS multi-región o costos ocultos de transferencia.

**Modelo mental:** Un emulador local valida la **sintaxis, contratos de API e integración funcional** rápida y gratuitamente; la cuenta cloud real valida la **física de red, políticas organizacionales (SCPs), límites de cuota y facturación real**. Ambos niveles se complementan, no se sustituyen.

#### Conceptos clave
- **Paridad funcional:** Grado en que un emulador reproduce exactamente las peticiones, validaciones y respuestas de la API real de un proveedor cloud.
- **SCP (Service Control Policy):** Política organizacional de AWS Organizations que impone límites máximos de permisos sobre cuentas miembro completas, difícil de emular fielmente en local.
- **Matriz de riesgo de transferencia:** Tabla de decisión que clasifica cada capacidad técnica según si queda cubierta localmente o requiere prueba en nube real y el impacto de omitirla.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Promover código a producción sin probar nunca políticas IAM restrictivas reales o límites de tamaño de payload/latencia en nube real, porque el emulador local suele ser más permisivo con credenciales `test` y latencias de `localhost`.

```bash
mkdir floci-limits && cd floci-limits
# guarda aquí el bloque «Practícalo tú» como tema-11-matriz-de-limites.sh
bash tema-11-matriz-de-limites.sh
```

```bash
# archivo: tema-11-matriz-de-limites.sh — ejecutar con: bash tema-11-matriz-de-limites.sh
cat <<'EOF' > matriz-limites.md
| Capacidad | Validado localmente | Requiere nube real | Riesgo si se omite |
|---|---|---|---|
| Contrato SDK/CLI de S3 | Sí | No | Bajo |
| Latencia multi-región | No | Sí | Medio |
| IAM organizacional y SCPs | No | Sí | Alto |
| Facturación real | No | Sí | Alto |
EOF
cat matriz-limites.md
```

#### Ejercicio verificable 11
Amplía `tema-11-matriz-de-limites.sh` añadiendo dos filas propias de tu arquitectura RutaFlow (por ejemplo `Políticas IAM de mínimo privilegio` y `Flujo SQS + Lambda local`) y vuelve a ejecutar el script generando `matriz-limites.md`.

**Respuesta esperada:** `cat matriz-limites.md` imprime la tabla Markdown completa con 6 filas de capacidades, indicando claramente para cada una si se valida localmente, si requiere nube real y su nivel de riesgo asociado.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Instalación en macOS, Linux y Windows**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Floci oficial completo — plataforma, servicios y laboratorios** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
No se configuran presupuestos ni alertas de facturación, y un bucle o recurso olvidado multiplica la factura mensual.

#### Procedimiento recomendado antes de programar (Floci oficial completo — plataforma, servicios y laboratorios)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Floci oficial completo — plataforma, servicios y laboratorios** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Floci oficial completo — plataforma, servicios y laboratorios** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Floci oficial completo — plataforma, servicios y laboratorios** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Floci oficial completo — plataforma, servicios y laboratorios** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Floci oficial completo — plataforma, servicios y laboratorios** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Floci oficial completo — plataforma, servicios y laboratorios** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 1](/curso/cloud/1) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 3](/curso/cloud/3).
