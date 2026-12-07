# Módulo 13: Cómputo elástico con EC2 y Auto Scaling

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Cómputo elástico con EC2 y Auto Scaling**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **El modelo de ejecución de EC2 — instancias que son contenedores Docker reales**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Cómputo elástico con EC2 y Auto Scaling**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La arquitectura en la nube se apoya en el modelo de **responsabilidad compartida**, elasticidad bajo demanda, aislamiento de redes (VPC, subredes públicas/privadas) y control de identidad bajo el principio de **mínimo privilegio (IAM)**. Cada decisión técnica impacta directamente en disponibilidad, superficie de ataque y costo operativo. En este módulo aplicas exactamente ese principio al trabajar con **Cómputo elástico con EC2 y Auto Scaling**.

**Ficha conceptual (las 5 preguntas clave para Cómputo elástico con EC2 y Auto Scaling):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Cómputo elástico con EC2 y Auto Scaling** dentro de `cloud`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Cómputo elástico con EC2 y Auto Scaling** en proyectos de cloud. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `cloud`. |
| **Por qué se aplica aquí** | Porque dominar **Cómputo elástico con EC2 y Auto Scaling** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Cómputo elástico con EC2 y Auto Scaling**. |


### Tema 1: El modelo de ejecución de EC2 — instancias que son contenedores Docker reales · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Lanzar, detener y terminar instancias EC2 en Floci verificando su correspondencia directa con contenedores Docker reales.
- Interpretar el ciclo de vida de una instancia (`pending`, `running`, `stopping`, `stopped`, `shutting_down`, `terminated`) y su traducción a comandos Docker.
- Auditar el estado de tus instancias desde AWS CLI y correlacionarlo con `docker ps` y `docker ps -a`.

Prerrequisitos: Docker y Node.js; verifica `node --version`.

**Problema real:** Un equipo de plataforma automatiza el apagado nocturno de entornos de staging usando `TerminateInstances` por error en lugar de `StopInstances`. Al día siguiente, los volúmenes efímeros y la configuración instalada en las instancias desaparecen por completo, dejando sin entorno de pruebas a todo el sprint.

**Modelo mental:** En Floci, una instancia EC2 no es un registro ficticio en memoria: cada `RunInstances` crea y arranca un contenedor Docker real cuyo ciclo de vida (`stop`, `start`, `rm -f`) se refleja 1:1 en los estados que reporta la API de EC2.

#### CÓMO FUNCIONA
```mermaid
stateDiagram-v2
 [*] --> pending: RunInstances (docker create + start)
 pending --> running
 running --> stopping: StopInstances (docker stop)
 stopping --> stopped
 stopped --> pending: StartInstances (docker start)
 running --> shutting_down: TerminateInstances (docker rm -f)
 shutting_down --> terminated
 terminated --> [*]: consultable 1h, luego se elimina
```

1. **Arranque y detención reversibles:** `RunInstances` crea e inicia un contenedor Docker real pasando de `pending` a `running`; `StopInstances` lo detiene (`docker stop`) llevándolo a `stopping → stopped`, pero conserva su configuración y disco para poder reanudarlo con `StartInstances` (`docker start`).
2. **Terminación definitiva:** `TerminateInstances` ejecuta `docker rm -f` y transiciona de `running` a `shutting_down → terminated`, destruyendo definitivamente la instancia y su estado efímero.
3. **Ventana de consulta posterior:** Aunque ya no consume cómputo, la instancia `terminated` permanece consultable en el historial durante una hora antes de desaparecer, replicando el ciclo de vida oficial de AWS EC2.

#### Conceptos clave
- **Instancia EC2:** Unidad de cómputo virtual bajo demanda que en Floci se materializa como un contenedor Docker real gestionado por la API de EC2.
- **Estado `stopped` vs `terminated`:** `stopped` detiene el contenedor conservándolo en disco para reiniciarlo con `StartInstances`, mientras que `terminated` ejecuta `docker rm -f` y destruye el contenedor de forma irreversible.
- **Periodo de retención de metadatos:** Ventana aproximada de 1 hora durante la cual una instancia `terminated` sigue siendo consultable en `DescribeInstances` antes de desaparecer del listado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
# archivo: src/labs/modulo-21/tema-1-ciclo-de-vida.sh — ejecutar con: bash tema-1-ciclo-de-vida.sh
ID=$(aws ec2 run-instances --image-id ami-amazonlinux2023 --instance-type t2.micro \
  --query 'Instances[0].InstanceId' --output text)
docker ps | grep "$ID"          # contenedor real, estado "Up"
aws ec2 stop-instances --instance-ids "$ID"
sleep 3
docker ps -a | grep "$ID"       # mismo contenedor, ahora "Exited"
```

```bash
mkdir ejemplo-ec2 && cd ejemplo-ec2
# pega aquí el contenido de tema-1-ciclo-de-vida.sh y guárdalo
bash tema-1-ciclo-de-vida.sh
aws ec2 describe-instances --query 'Reservations[].Instances[].[InstanceId,State.Name]' --output text
```

> **Trampa común:** Ejecutar `docker ps` sin `-a` después de `stop-instances` y asumir que la instancia se borró. Al detenerla, el contenedor pasa a estado `Exited` y solo aparece con `docker ps -a`; únicamente `terminate-instances` lo elimina del host.

#### Ejercicio verificable 1

Si ejecutas `aws ec2 stop-instances` sobre una instancia activa y luego `aws ec2 terminate-instances` sobre otra, ¿qué diferencia verás al correr `docker ps -a` y qué operación permite recuperar la instancia?

**Respuesta esperada:** La instancia detenida con `stop-instances` sigue listada en `docker ps -a` en estado `Exited` y puede reactivarse con `aws ec2 start-instances`; la instancia terminada con `terminate-instances` fue eliminada con `docker rm -f`, ya no existe en `docker ps -a` y no puede reiniciarse.

</details>

### Tema 2: AMIs, grupos de seguridad y claves SSH · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Crear un grupo de seguridad con reglas de entrada TCP y comprender qué parte se valida en Floci frente a AWS real.
- Importar tu clave pública SSH real con `ImportKeyPair` para que Floci la inyecte en `/root/.ssh/authorized_keys`.
- Explicar cómo Floci mapea identificadores AMI conocidos y desconocidos hacia imágenes Docker reales.

Prerrequisitos: Tema 1 de este módulo.

**Problema real:** Un desarrollador prueba un despliegue local en Floci con un grupo de seguridad sin regla de entrada al puerto 8080; en local la API responde igual porque Docker enruta por su red puente, pero al subir la misma plantilla a AWS producción todos los clientes reciben timeout.

**Modelo mental:** La AMI elige la imagen base del contenedor, la clave SSH importada (`ImportKeyPair`) sí se inyecta físicamente en el contenedor para acceso real, y el Security Group funciona en Floci como catálogo declarativo de plano de control que solo aplica filtrado de paquetes en AWS real.

#### LA ANALOGÍA
La AMI es el molde de la instancia; el security group es la portería que declara qué tráfico debería entrar; la key pair es la llave real para entrar por SSH.

**Conceptos clave:** mapeo de AMI a imagen Docker, `CreateSecurityGroup`, `ImportKeyPair`, inyección de clave pública.

**Practícalo tú:**

```bash

# archivo: src/labs/modulo-21/tema-2-security-group-y-clave.sh — ejecutar con: bash tema-2-security-group-y-clave.sh
GROUP_ID=$(aws ec2 create-security-group \
  --group-name demo-nodo --description "SG del primer nodo demo" \
  --query 'GroupId' --output text)
aws ec2 authorize-security-group-ingress --group-id "$GROUP_ID" --protocol tcp --port 22 --cidr 0.0.0.0/0
aws ec2 import-key-pair --key-name demo-key --public-key-material fileb://~/.ssh/id_rsa.pub
```

`--group-name` nombra el grupo de seguridad al crearlo; el ID que devuelve ese comando es lo que después identifica con `--group-id` en el comando de `authorize-security-group-ingress`. Ese comando abre una regla de entrada: `--protocol` y `--port` (acá, TCP puerto 22, el de SSH) definen qué tráfico permitir, y `--cidr` es el rango de IPs de origen autorizado (`0.0.0.0/0` significa "cualquier IP", sin restricción). `--key-name` nombra el par de claves al importarlo; `--public-key-material` es el contenido de tu clave pública SSH real (`fileb://` la lee como archivo binario). En resumen: `--group-name` es la bandera que nombra el grupo al crearlo, y `--group-id` es la bandera que lo identifica en comandos posteriores.

**Resultado esperado:** `create-security-group` devuelve un `GroupId`; `import-key-pair` devuelve un `KeyFingerprint`. Ambos quedan guardados y consultables — pero, como leíste arriba, el `GroupId` no bloquea ni permite tráfico real: la regla vive en el registro de Floci, no en la red puente de Docker.

**Modifica esto:** ejecuta `aws ec2 describe-security-groups --group-ids $GROUP_ID` y confirma que la regla de entrada al puerto 22 aparece en la respuesta aunque, como acabas de leer, no se aplique de verdad.

**Cuándo no usarlo:** no valides reglas de firewall de producción contra este grupo de seguridad; esa prueba solo es válida contra AWS real.

**Cómo crece tu proyecto:** `demo-nodo` y `demo-key` son el grupo y la clave que usarás para lanzar y conectarte por SSH al primer nodo de cómputo de reparto del proyecto integrador.

Floci resuelve identificadores de AMI en imágenes Docker reales mediante una tabla de mapeo incorporada: `ami-amazonlinux2023` apunta a `public.ecr.aws/amazonlinux/amazonlinux:2023`, `ami-ubuntu2204` a `public.ecr.aws/docker/library/ubuntu:22.04`, y así con Debian y Alpine. Cualquier ID de AMI que no reconozca —incluyendo IDs reales de AWS como `ami-0abc12345678`— cae por defecto en Amazon Linux 2023, así que scripts existentes que referencian AMIs reales siguen funcionando sin modificación.

Los grupos de seguridad se crean, almacenan y devuelven correctamente vía `CreateSecurityGroup` y `AuthorizeSecurityGroupIngress`, pero **no se aplican a nivel de red**: es la red puente de Docker la que maneja el enrutamiento real, no las reglas de tu grupo de seguridad. Esto es importante para no asumir aislamiento de red que en Floci no existe. Donde sí hay comportamiento real es en las claves SSH: `CreateKeyPair` genera un PEM ficticio que no sirve para SSH real, pero `ImportKeyPair` acepta una clave pública tuya de verdad, y Floci la copia dentro del contenedor en `/root/.ssh/authorized_keys` al arrancar, exponiendo el puerto 22 del contenedor en un puerto del host (rango por defecto 2200–2299).

**Analogía:** el mapeo de AMI a imagen Docker es como pedir "una copia de Ubuntu 22.04" en un catálogo y que siempre te entreguen exactamente esa versión, sin importar qué código de catálogo internacional escribas si no lo reconocen: por defecto te dan la opción más segura y común.

**¿Por qué es importante?** Saber que los grupos de seguridad no filtran tráfico realmente en Floci evita que confundas "mi laboratorio funcionó a pesar de reglas restrictivas" con "mis reglas de seguridad son correctas": esa validación real solo la obtienes contra AWS de verdad.

#### Conceptos clave
- **AMI (Amazon Machine Image):** Plantilla del sistema operativo y software base de una instancia; en Floci se resuelve contra una tabla de imágenes Docker con respaldo por defecto en Amazon Linux 2023.
- **Security Group:** Firewall virtual con estado asociado a instancias EC2 que declara reglas de tráfico entrante y saliente; en Floci se persiste en el plano de control sin filtrado real de paquetes.
- **Key Pair (`ImportKeyPair`):** Par de claves criptográficas SSH cuya clave pública se inyecta en `/root/.ssh/authorized_keys` del contenedor al arrancar.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
# archivo: src/labs/modulo-21/tema-2-security-group-y-clave.sh — ejecutar con: bash tema-2-security-group-y-clave.sh
GROUP_ID=$(aws ec2 create-security-group \
  --group-name demo-nodo --description "SG del primer nodo demo" \
  --query 'GroupId' --output text)
aws ec2 authorize-security-group-ingress --group-id "$GROUP_ID" --protocol tcp --port 22 --cidr 0.0.0.0/0
aws ec2 import-key-pair --key-name demo-key --public-key-material fileb://~/.ssh/id_rsa.pub
```

```bash
GROUP_ID=$(aws ec2 create-security-group --group-name demo-nodo --description "SG del primer nodo demo" --query 'GroupId' --output text)
aws ec2 authorize-security-group-ingress --group-id "$GROUP_ID" --protocol tcp --port 22 --cidr 0.0.0.0/0
aws ec2 import-key-pair --key-name demo-key --public-key-material fileb://~/.ssh/id_rsa.pub
```

> **Trampa común:** Usar `aws ec2 create-key-pair` en lugar de `import-key-pair` esperando conectarse por SSH real al contenedor, o pasar `--public-key-material` con `file://` en vez de `fileb://`, lo que provoca errores de codificación en AWS CLI v2.

#### Ejercicio verificable 2

¿Por qué un script de automatización que pide `ami-0abc12345678` sigue arrancando en Floci sin error, y por qué debes usar `import-key-pair` en lugar de `create-key-pair` si necesitas iniciar sesión SSH real?

**Respuesta esperada:** Floci mapea cualquier ID de AMI no reconocido a su imagen por defecto de Amazon Linux 2023, evitando que scripts pensados para AWS fallen; además, `create-key-pair` genera un PEM ficticio que no autentica SSH real, mientras que `import-key-pair` inyecta tu clave pública real en `/root/.ssh/authorized_keys`.

</details>

### Tema 3: UserData e IMDS — arranque automatizado y credenciales por instancia · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Inicializar automáticamente una instancia EC2 al arrancar mediante un script en `--user-data`.
- Solicitar un token de sesión IMDSv2 (`PUT /latest/api/token`) y consultar metadatos de la instancia con el encabezado `x-aws-ec2-metadata-token`.
- Verificar que los logs de arranque no expongan secretos ni contraseñas en texto plano.

Prerrequisitos: Docker y Node.js; verifica `node --version`.

**Problema real:** Una aplicación web con vulnerabilidad SSRF permite a un atacante hacer peticiones `GET` arbitrarias al endpoint de metadatos IMDSv1 (`169.254.169.254`) y robar las credenciales temporales del rol IAM de la instancia sin necesidad de enviar encabezados personalizados.

**Modelo mental:** `UserData` es el guion de bienvenida que se ejecuta una sola vez al nacer el contenedor, e IMDSv2 es una ventanilla interna protegida por sesión: primero obtienes un token efímero con `PUT` y solo presentando ese token en un encabezado puedes leer identidad y credenciales de la instancia.

#### Conceptos clave
- **UserData:** Script o directiva de inicialización que EC2 entrega a la instancia durante el primer arranque para instalar paquetes, escribir archivos o levantar servicios sin intervención manual.
- **IMDSv2 (Instance Metadata Service v2):** Protocolo orientado a sesión que exige un token temporal obtenido mediante `PUT` antes de consultar `/latest/meta-data/`, mitigando ataques SSRF simples.
- **TTL del token IMDSv2:** Tiempo de vida en segundos (`x-aws-ec2-metadata-token-ttl-seconds`) durante el cual el token emitido sigue siendo válido para consultar metadatos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
# archivo: src/labs/modulo-21/tema-3-userdata-imds.sh — ejecutar con: bash tema-3-userdata-imds.sh
aws ec2 run-instances --image-id ami-amazonlinux2023 --instance-type t2.micro \
  --user-data '#!/bin/bash
echo "listo" > /tmp/listo.txt'
# docker ps -lq = el contenedor creado más recientemente (el que acabas de lanzar)
docker logs "$(docker ps -lq)" | grep listo

TOKEN=$(curl -s -X PUT http://localhost:9169/latest/api/token -H "x-aws-ec2-metadata-token-ttl-seconds: 21600")
curl -s -H "x-aws-ec2-metadata-token: $TOKEN" http://localhost:9169/latest/meta-data/instance-id
```

```bash
mkdir ejemplo-bootstrap && cd ejemplo-bootstrap
# pega aquí el contenido de tema-3-userdata-imds.sh y guárdalo
bash tema-3-userdata-imds.sh
docker logs "$(docker ps -lq)" | grep -ci 'secret\|password' || true
```

**Trampa común:** Escribir contraseñas, tokens o claves de API directamente dentro del script de `--user-data`. Ese script queda legible por cualquiera con permiso `DescribeInstanceAttribute` y suele filtrarse en `docker logs` o en `cloud-init-output.log`.

#### Ejercicio verificable 3

¿Qué dos pasos HTTP exige IMDSv2 para leer `instance-id`, y por qué no debes incrustar credenciales de base de datos directamente en `--user-data`?

**Respuesta esperada:** Primero requiere un `PUT` a `/latest/api/token` con el encabezado `x-aws-ec2-metadata-token-ttl-seconds` para obtener un token, y luego un `GET` a `/latest/meta-data/instance-id` enviando ese token en el encabezado `x-aws-ec2-metadata-token`. No deben incrustarse secretos en `--user-data` porque quedan expuestos en metadatos y logs de arranque en texto plano.

</details>

### Tema 4: Auto Scaling — configuraciones de lanzamiento y grupos · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Crear una configuración de lanzamiento (`CreateLaunchConfiguration`) con imagen, tipo de instancia, grupo de seguridad y clave SSH.
- Declarar el Auto Scaling Group `demo-asg` con límites mínimo, máximo y capacidad deseada (`min-size`, `max-size`, `desired-capacity`).
- Explicar cómo la integración entre Auto Scaling y los grupos objetivo ELB evita enviar tráfico a instancias terminadas.

Prerrequisitos: Temas 2-3 de este módulo.

**Problema real:** Un servicio de despacho corre sobre una única instancia EC2 lanzada manualmente; cuando el host subyacente sufre un fallo de hardware a las 3:00 a. m., el servicio permanece caído hasta que un ingeniero de guardia crea otra instancia a mano.

**Modelo mental:** Separar la Launch Configuration (el molde inmutable de cada instancia) del Auto Scaling Group (el contrato de cuántas instancias `InService` deben existir entre un mínimo y un máximo) convierte la disponibilidad de la flota en una declaración que la plataforma mantiene sola.

#### LA ANALOGÍA
Un Auto Scaling Group es una flota con mínimo, máximo y capacidad deseada declarados: vos decís el resultado que querés, el grupo se encarga de los pasos para lograrlo.

**Conceptos clave:** launch configuration, Auto Scaling Group, capacidad mínima/máxima/deseada, adjunto a grupos objetivo ELB.

Una configuración de lanzamiento (`CreateLaunchConfiguration`) es una plantilla que describe qué instancia lanzar: imagen, tipo de instancia, clave SSH, grupos de seguridad y UserData. Un Auto Scaling Group (`CreateAutoScalingGroup`) referencia esa plantilla y define capacidad mínima, máxima y deseada, además de las zonas de disponibilidad donde debe distribuir instancias. A partir de ahí, el grupo se encarga de mantener el número de instancias `InService` alineado con la capacidad deseada — tú declaras el resultado que quieres, no los pasos para lograrlo.

Los grupos de Auto Scaling se pueden adjuntar a grupos objetivo de un Application/Network Load Balancer (`AttachLoadBalancerTargetGroups`): cuando el reconciliador lanza una instancia nueva, la registra automáticamente en esos grupos objetivo como `InService`, y cuando termina una instancia, la da de baja del balanceador antes de eliminarla — evitando que el balanceador siga enviando tráfico a una instancia que ya no existe.

**Analogía:** una configuración de lanzamiento es la receta de un plato; un Auto Scaling Group es el compromiso de un restaurante de "siempre tener entre 2 y 5 porciones de ese plato listas en la cocina, ajustando cuántas se cocinan según la demanda del momento".

**¿Por qué es importante?** Separar la plantilla (qué lanzar) de la política de capacidad (cuántas y cuándo) es el mismo patrón declarativo que verás una y otra vez en infraestructura moderna — Kubernetes Deployments, ECS Services — y entenderlo aquí te da una base sólida para reconocerlo en cualquier plataforma.

**Practícalo tú:**

```bash

# archivo: src/labs/modulo-21/tema-4-launch-config.sh — ejecutar con: bash tema-4-launch-config.sh
aws autoscaling create-launch-configuration \
  --launch-configuration-name demo-lc \
  --image-id ami-amazonlinux2023 --instance-type t2.micro
aws autoscaling create-auto-scaling-group \
  --auto-scaling-group-name demo-asg \
  --launch-configuration-name demo-lc \
  --min-size 1 --max-size 3 --desired-capacity 1 \
  --availability-zones us-east-1a
```

`--launch-configuration-name` nombra la plantilla (creada en el primer comando, referenciada en el segundo); `--auto-scaling-group-name` nombra el grupo; `--min-size`, `--max-size` y `--desired-capacity` son, respectivamente, el mínimo, el máximo y la cantidad que el grupo intenta mantener activa en todo momento; `--availability-zones` es en qué zonas físicas distribuir esas instancias. En resumen: `--launch-configuration-name` es la bandera que nombra la plantilla, `--auto-scaling-group-name` es la bandera que nombra el grupo, y `--min-size`/`--max-size`/`--desired-capacity` son las banderas que fijan el mínimo, el máximo y la capacidad deseada.

**Resultado esperado:** ambos comandos terminan sin salida (éxito silencioso, igual que en AWS real); `aws autoscaling describe-auto-scaling-groups --auto-scaling-group-names demo-asg` muestra el grupo con una instancia en `LifecycleState: InService` a los pocos segundos.

**Modifica esto:** guarda la definición de la configuración de lanzamiento en `launch-config.json` y vuelve a crearla pasando `--cli-input-json file://launch-config.json` en vez de flags sueltos — así es como versionarías esta plantilla en un repositorio real.

**Cuándo no usarlo:** las configuraciones de lanzamiento (launch configurations) están en modo de solo-mantenimiento en AWS real desde 2023; en un proyecto nuevo fuera de este curso usarías Launch Templates, no este recurso.

**Cómo crece tu proyecto:** `demo-asg` es el grupo que mantiene siempre disponible al menos un nodo de reparto activo para el proyecto integrador, incluso si uno falla.

#### Conceptos clave
- **Launch Configuration:** Plantilla inmutable que define AMI, tipo de instancia, grupos de seguridad, clave SSH y UserData para las instancias que crea un Auto Scaling Group.
- **Auto Scaling Group (ASG):** Recurso declarativo que mantiene el número de instancias `InService` alineado con `DesiredCapacity` dentro de los límites `MinSize` y `MaxSize`.
- **Target Group Attachment:** Enlace que registra automáticamente instancias nuevas en un balanceador de carga y las da de baja antes de terminarlas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
# archivo: src/labs/modulo-21/tema-4-launch-config.sh — ejecutar con: bash tema-4-launch-config.sh
aws autoscaling create-launch-configuration \
  --launch-configuration-name demo-lc \
  --image-id ami-amazonlinux2023 --instance-type t2.micro
aws autoscaling create-auto-scaling-group \
  --auto-scaling-group-name demo-asg \
  --launch-configuration-name demo-lc \
  --min-size 1 --max-size 3 --desired-capacity 1 \
  --availability-zones us-east-1a
```

```bash
aws autoscaling create-launch-configuration --launch-configuration-name demo-lc \
  --image-id ami-amazonlinux2023 --instance-type t2.micro --security-groups demo-nodo --key-name demo-key
aws autoscaling create-auto-scaling-group --auto-scaling-group-name demo-asg \
  --launch-configuration-name demo-lc --min-size 1 --max-size 3 --desired-capacity 1 --availability-zones us-east-1a
```

**Trampa común:** Intentar modificar en el sitio una Launch Configuration ya existente para cambiar la AMI o el `UserData`. Las Launch Configurations son inmutables: debes crear una nueva versión con otro nombre y actualizar el ASG para que apunte a ella (o usar Launch Templates en AWS moderno).

#### Ejercicio verificable 4

Si `demo-asg` tiene `--min-size 1 --max-size 3 --desired-capacity 1` y la única instancia activa muere inesperadamente, ¿qué hace el Auto Scaling Group y por qué conviene adjuntarlo a un Target Group de ELB?

**Respuesta esperada:** El Auto Scaling Group detecta que hay 0 instancias `InService` frente a una capacidad deseada de 1 y lanza automáticamente una nueva instancia con `demo-lc`. Adjuntarlo al Target Group garantiza que el balanceador registre la instancia nueva y retire la fallida de la rotación sin intervención manual.

</details>

### Tema 5: El reconciliador de capacidad y las políticas de escalado · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Modificar `DesiredCapacity` en `demo-asg` y observar el ciclo de reconciliación cada 10 segundos en Floci.
- Auditar eventos de scale-out y scale-in mediante `DescribeScalingActivities`.
- Distinguir el rol de los lifecycle hooks y de las políticas basadas en métricas frente al ajuste manual de capacidad.

Prerrequisitos: Tema 4 de este módulo.

**Problema real:** Durante un pico de pedidos de fin de semana, un equipo sube la capacidad deseada sin configurar un cooldown ni drenaje mediante lifecycle hooks; el grupo oscila agresivamente entre lanzar y terminar instancias, cortando trabajos de procesamiento en curso.

**Modelo mental:** El reconciliador es un bucle de control cerrado: cada 10 segundos mide el estado observado (`InService`) contra el estado deseado (`DesiredCapacity`) y ejecuta únicamente la diferencia —lanzar si faltan, drenar y terminar si sobran— registrando cada decisión en `DescribeScalingActivities`.

#### LA ANALOGÍA
El reconciliador compara, cada 10 segundos, cuántas instancias hay contra cuántas debería haber — como un encargado de turno que cuenta meseros y llama a alguien de guardia si faltan.

**Conceptos clave:** reconciliador de capacidad, ciclo de 10 segundos, scale-out, scale-in, lifecycle hooks, políticas de escalado.

Floci ejecuta en segundo plano un reconciliador de capacidad que corre cada 10 segundos: compara el número de instancias `InService` de cada grupo contra su `DesiredCapacity`. Si faltan instancias (scale-out), llama a `RunInstances` con la configuración de lanzamiento del grupo y las nuevas instancias pasan de `Pending` a `InService` en cuanto EC2 las reporta `running`, registrándose automáticamente en cualquier grupo objetivo ELB adjunto. Si sobran instancias (scale-in), selecciona instancias no protegidas contra reducción, las da de baja de los grupos objetivo y las termina. Cada evento de escalado queda registrado en el historial de actividad del grupo (`DescribeScalingActivities`), así que siempre puedes auditar cuándo y por qué cambió la capacidad.

Los lifecycle hooks (`PutLifecycleHook`) te permiten insertar una pausa controlada durante el lanzamiento o la terminación de una instancia —por ejemplo, para ejecutar un script de configuración antes de marcarla `InService`— señalizando `CONTINUE` o `ABANDON` cuando termines. Las políticas de escalado (`PutScalingPolicy`) automatizan el ajuste de `DesiredCapacity` en respuesta a eventos, aunque en este curso vas a practicar el caso más simple: cambiarlo manualmente con `SetDesiredCapacity` y observar al reconciliador reaccionar.

**Analogía:** el reconciliador de capacidad es como un encargado de turno que cada 10 segundos cuenta cuántos meseros hay trabajando, y si faltan llama a alguien de la lista de guardia; si sobran, envía a alguien a casa — sin que el gerente tenga que estar pendiente minuto a minuto.

**¿Por qué es importante?** Este patrón de "reconciliación continua hacia un estado deseado" es el mismo principio detrás de Kubernetes, Terraform y casi toda la infraestructura declarativa moderna: aprenderlo aquí, con un ciclo de 10 segundos que puedes observar en vivo, es mucho más intuitivo que leerlo solo en teoría.

**Practícalo tú:**

```bash

# archivo: src/labs/modulo-21/tema-5-reconciliador.sh — ejecutar con: bash tema-5-reconciliador.sh
aws autoscaling set-desired-capacity --auto-scaling-group-name demo-asg --desired-capacity 3
sleep 12
aws autoscaling describe-scaling-activities --auto-scaling-group-name demo-asg
```

**Resultado esperado:** en los ~12 segundos de espera (más de un ciclo de reconciliación de 10 s), el reconciliador lanza 2 instancias adicionales; `describe-scaling-activities` muestra las actividades de lanzamiento hasta llegar a 3 instancias `InService`, sin que tú hayas llamado a `run-instances` manualmente.

**Modifica esto:** vuelve a bajar `--desired-capacity` a 1 y observa en `describe-scaling-activities` cómo el reconciliador ahora termina instancias (scale-in) en vez de lanzarlas, hasta volver a 1 `InService`.

**Cuándo no usarlo:** no uses `set-desired-capacity` manual como sustituto de una política de escalado real en producción; ahí querrías políticas dirigidas por métricas (`PutScalingPolicy`) que reaccionen solas a CPU o latencia, no un valor fijo que cambias a mano.

**Cómo crece tu proyecto:** este es el mismo mecanismo que mantiene la flota de nodos de reparto al tamaño correcto durante picos de pedidos, sin intervención manual.

---

**Transferencia al proyecto integrador «Cloud local multi-nube»:** Aumenta la demanda simulada de procesamiento y observa las decisiones de capacidad. Documenta umbral, enfriamiento y capacidad máxima; al bajar la carga, comprueba que las tareas en curso no se pierden.

#### Conceptos clave
- **Reconciliador de capacidad:** Proceso periódico (cada 10 s en Floci) que compara instancias `InService` contra `DesiredCapacity` y lanza o termina instancias hasta igualar ambos números.
- **Scale-out / Scale-in:** Expansión horizontal añadiendo instancias cuando falta capacidad (`scale-out`) o contracción eliminando instancias no protegidas cuando sobra (`scale-in`).
- **Lifecycle Hook:** Pausa controlada durante el lanzamiento o terminación que permite ejecutar inicialización o drenaje de tareas antes de continuar (`CONTINUE`) o abortar (`ABANDON`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
# archivo: src/labs/modulo-21/tema-5-reconciliador.sh — ejecutar con: bash tema-5-reconciliador.sh
aws autoscaling set-desired-capacity --auto-scaling-group-name demo-asg --desired-capacity 3
sleep 12
aws autoscaling describe-scaling-activities --auto-scaling-group-name demo-asg
```

```bash
mkdir ejemplo && cd ejemplo && floci start
```

```bash
aws autoscaling set-desired-capacity --auto-scaling-group-name demo-asg --desired-capacity 3
sleep 12
aws autoscaling describe-scaling-activities --auto-scaling-group-name demo-asg
```

**Trampa común:** Pedir una capacidad deseada mayor a `MaxSize` (o menor a `MinSize`) esperando que el grupo amplíe los límites automáticamente, o consultar `describe-scaling-activities` al milisegundo siguiente sin esperar al menos un ciclo de 10 segundos del reconciliador.

#### Ejercicio verificable 5

Si `demo-asg` tiene `MinSize=1`, `MaxSize=3` y 1 instancia `InService`, ¿qué ocurre cuando ejecutas `set-desired-capacity --desired-capacity 3` y esperas 12 segundos, y qué ocurriría si pidieras `--desired-capacity 5`?

**Respuesta esperada:** Con `--desired-capacity 3`, tras un ciclo de 10 segundos el reconciliador lanza 2 instancias adicionales hasta llegar a 3 `InService`, quedando constancia en `describe-scaling-activities`. Pedir `--desired-capacity 5` es rechazado porque supera `MaxSize=3`.

</details>

### Tema 6: VPC y redes — subredes, security groups y el flujo del tráfico · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Crear una VPC con un bloque CIDR (`10.0.0.0/16`) y segmentarla en una subred pública y una subred privada.
- Configurar un Security Group específico para base de datos que restrinja el puerto `5432` exclusivamente al rango interno de la VPC.
- Justificar arquitectónicamente por qué los balanceadores viven en subredes públicas y las bases de datos en subredes privadas sin ruta directa a Internet.

Prerrequisitos: Módulo 0 (fundamentos de redes: IP, puertos) y Floci corriendo.

**Problema real:** Un equipo despliega una base de datos PostgreSQL en una subred pública con IP pública y un Security Group abierto a `0.0.0.0/0` en el puerto `5432` para facilitar pruebas; en menos de una hora recibe miles de intentos automatizados de fuerza bruta desde Internet.

**Modelo mental:** Una VPC es tu edificio privado dividido en zonas de acceso: la subred pública es la recepción conectada a la calle por el Internet Gateway (donde va el balanceador), mientras que la subred privada es la bóveda interior donde viven la app y la base de datos, accesibles únicamente por pasillos autorizados mediante Security Groups.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    I[Internet] --> IGW[Internet Gateway]
    IGW --> PUB[Subred pública: Balanceador]
    PUB --> PRIV[Subred privada: App + Base de datos]
    PRIV -.sin ruta directa a internet.-> I
```

1. **Frontera pública controlada:** El tráfico de Internet entra a la VPC únicamente a través del `Internet Gateway` y llega a la subred pública donde vive el balanceador de carga, que expone solo los puertos estrictamente necesarios.
2. **Aislamiento de la capa de datos y aplicación:** El balanceador reenvía las peticiones hacia la subred privada donde corren la aplicación y la base de datos, protegidas por *security groups* que solo aceptan conexiones desde el balanceador.
3. **Sin ruta directa desde Internet:** La subred privada carece de ruta entrante directa hacia Internet, eliminando la exposición pública directa de puertos de base de datos o servidores internos.

#### Conceptos clave
- **VPC (Virtual Private Cloud):** Red virtual aislada en la nube con su propio espacio de direcciones IP privadas definido por un bloque CIDR (por ejemplo `10.0.0.0/16`).
- **Subred pública vs privada:** Una subred pública tiene ruta hacia un Internet Gateway para exponer puntos de entrada como balanceadores; una subred privada carece de ruta entrante directa desde Internet.
- **Bloque CIDR:** Notación (`IP/prefijo`, como `10.0.1.0/24`) que delimita el rango exacto de direcciones IP asignadas a una VPC, una subred o una regla de Security Group.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
# 1. Crear la VPC
VPC=$(aws ec2 create-vpc --cidr-block 10.0.0.0/16 --query Vpc.VpcId --output text)
# 2. Subred pública y subred privada
aws ec2 create-subnet --vpc-id "$VPC" --cidr-block 10.0.1.0/24   # pública
aws ec2 create-subnet --vpc-id "$VPC" --cidr-block 10.0.2.0/24   # privada
# 3. Security group que solo permite entrada por el puerto 5432 (Postgres) desde la propia VPC
SG=$(aws ec2 create-security-group --group-name db-sg --description "DB" --vpc-id "$VPC" --query GroupId --output text)
aws ec2 authorize-security-group-ingress --group-id "$SG" --protocol tcp --port 5432 --cidr 10.0.0.0/16
aws ec2 describe-security-groups --group-ids "$SG"
```

**Trampa común:** Abrir el puerto de base de datos (`5432`) con `--cidr 0.0.0.0/0` en vez de limitarlo al bloque CIDR de la VPC o al Security Group de la aplicación, o crear subredes con rangos CIDR superpuestos que AWS rechaza.

#### Ejercicio verificable 6

En la arquitectura creada (`VPC 10.0.0.0/16`, subred pública `10.0.1.0/24`, subred privada `10.0.2.0/24` y `db-sg`), ¿qué tráfico permite la regla del puerto `5432` y por qué la base de datos no debe colocarse en `10.0.1.0/24`?

**Respuesta esperada:** La regla de `db-sg` permite conexiones TCP al puerto `5432` únicamente desde direcciones internas dentro de `10.0.0.0/16`. La base de datos debe residir en la subred privada (`10.0.2.0/24`) para no tener ruta directa desde Internet ni exponerse fuera del perímetro de la VPC.

</details>

#### Laboratorio 21.1 — Lanzar una instancia EC2 y consultar IMDSv2

Crea un par de claves, lanza una instancia con `user-data` que expone una ruta `/health`, verifica que responde por `curl` y que solicita token IMDSv2 (sin IMDSv1 sin token):

```bash
KEY_ID=$(aws ec2 create-key-pair --key-name demo-ec2 --query 'KeyName' --output text)
INST_ID=$(aws ec2 run-instances --image-id ami-12345678 --instance-type t3.micro --key-name "$KEY_ID" \
  --metadata-options HttpTokens=required --query 'Instances[0].InstanceId' --output text)
aws ec2 describe-instances --instance-ids "$INST_ID" --query 'Reservations[0].Instances[0].State.Name'
```

#### Laboratorio 21.2 — Auto Scaling Group con capacidad deseada

Define una plantilla de lanzamiento y un Auto Scaling Group entre `min=1` y `max=3`, sube `desired-capacity` a `2` y verifica que se reconcilia el número exacto de instancias activas:

```bash
aws autoscaling update-auto-scaling-group --auto-scaling-group-name rutaflow-asg --desired-capacity 2
aws autoscaling describe-auto-scaling-groups --auto-scaling-group-names rutaflow-asg \
  --query 'AutoScalingGroups[0].Instances[].{Id:InstanceId,Estado:LifecycleState}'
```

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **El modelo de ejecución de EC2 — instancias que son contenedores Docker reales**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Cómputo elástico con EC2 y Auto Scaling** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Se otorga permiso `AdministratorAccess` (`*:*`) a una función o instancia cuando solo necesitaba leer un bucket concreto (violando mínimo privilegio).

#### Procedimiento recomendado antes de programar (Cómputo elástico con EC2 y Auto Scaling)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Cómputo elástico con EC2 y Auto Scaling** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Cómputo elástico con EC2 y Auto Scaling** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Cómputo elástico con EC2 y Auto Scaling** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Cómputo elástico con EC2 y Auto Scaling** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Cómputo elástico con EC2 y Auto Scaling** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Cómputo elástico con EC2 y Auto Scaling** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 12](/curso/cloud/12) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 14](/curso/cloud/14).
