# Módulo 26: CI/CD nativo de AWS con CodeBuild y CodeDeploy

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **CI/CD nativo de AWS con CodeBuild y CodeDeploy**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **CodeBuild — compilaciones reales dentro de contenedores Docker**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **CI/CD nativo de AWS con CodeBuild y CodeDeploy**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La arquitectura en la nube se apoya en el modelo de **responsabilidad compartida**, elasticidad bajo demanda, aislamiento de redes (VPC, subredes públicas/privadas) y control de identidad bajo el principio de **mínimo privilegio (IAM)**. Cada decisión técnica impacta directamente en disponibilidad, superficie de ataque y costo operativo. En este módulo aplicas exactamente ese principio al trabajar con **CI/CD nativo de AWS con CodeBuild y CodeDeploy**.

**Ficha conceptual (las 5 preguntas clave para CI/CD nativo de AWS con CodeBuild y CodeDeploy):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **CI/CD nativo de AWS con CodeBuild y CodeDeploy** dentro de `cloud`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **CI/CD nativo de AWS con CodeBuild y CodeDeploy** en proyectos de cloud. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `cloud`. |
| **Por qué se aplica aquí** | Porque dominar **CI/CD nativo de AWS con CodeBuild y CodeDeploy** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **CI/CD nativo de AWS con CodeBuild y CodeDeploy**. |


### Tema 1: CodeBuild — compilaciones reales dentro de contenedores Docker · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Crear un bucket de artefactos S3 y un proyecto de CodeBuild (`demo-build`) configurado con una imagen Docker real (`alpine:latest`).
- Disparar una compilación mediante `start-build` con `--buildspec-override` y consultar su estado con `batch-get-builds`.
- Verificar que la compilación genera y publica el artefacto resultante (`salida.txt`) en S3 sin depender de la máquina del desarrollador.

Prerrequisitos: Módulo 2 completo.

**Problema real:** Un servicio compila en el portátil de un desarrollador porque tiene una versión antigua de OpenSSL instalada globalmente, pero falla al desplegarse porque nunca se ejecutó en un entorno de compilación limpio y reproducible.

**Modelo mental:** CodeBuild es un ejecutor efímero basado en contenedores: cada `start-build` levanta una imagen Docker limpia, ejecuta tus comandos de compilación en aislamiento, sube únicamente los artefactos declarados a S3 y destruye el contenedor al terminar.

#### Conceptos clave
- **Proyecto de CodeBuild:** Definición reutilizable que vincula origen del código (`--source`), imagen de compilación (`--environment`), rol de servicio IAM y destino de artefactos (`--artifacts`).
- **Artefacto de compilación:** Archivo o paquete resultante de la build (por ejemplo `salida.txt` o un `.zip`) que CodeBuild empaqueta y almacena en S3 para las etapas posteriores de despliegue.
- **`--buildspec-override`:** Parámetro de `start-build` que permite suministrar o sustituir en línea las instrucciones de compilación para esa ejecución puntual.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
# archivo: src/labs/modulo-24/tema-1-codebuild-real.sh — ejecutar con: bash tema-1-codebuild-real.sh
aws s3 mb s3://demo-artefactos
aws codebuild create-project --name demo-build --source type=NO_SOURCE \
  --artifacts type=S3,location=demo-artefactos \
  --environment type=LINUX_CONTAINER,image=public.ecr.aws/docker/library/alpine:latest,computeType=BUILD_GENERAL1_SMALL \
  --service-role arn:aws:iam::000000000000:role/codebuild-role
ID=$(aws codebuild start-build --project-name demo-build \
  --buildspec-override 'version: 0.2
phases:
  build:
    commands:
      - echo hola desde Floci > salida.txt
artifacts:
  files:
    - salida.txt' --query 'build.id' --output text)
aws codebuild batch-get-builds --ids "$ID" --query 'builds[0].buildStatus'
```

```bash
aws s3 mb s3://demo-artefactos
aws codebuild create-project --name demo-build --source type=NO_SOURCE \
  --artifacts type=S3,location=demo-artefactos \
  --environment type=LINUX_CONTAINER,image=public.ecr.aws/docker/library/alpine:latest,computeType=BUILD_GENERAL1_SMALL \
  --service-role arn:aws:iam::000000000000:role/codebuild-role
ID=$(aws codebuild start-build --project-name demo-build \
  --buildspec-override 'version: 0.2
phases:
  build:
    commands:
      - echo servicio-de-seguimiento-compilado > salida.txt
artifacts:
  files:
    - salida.txt' --query 'build.id' --output text)
aws codebuild batch-get-builds --ids "$ID" --query 'builds[0].buildStatus'
```

> **Trampa común:** Lanzar `start-build` antes de crear el bucket `demo-artefactos` o consultar `batch-get-builds` de inmediato asumiendo que `IN_PROGRESS` es un fallo en lugar de esperar a que `buildComplete` sea `True`.

#### Ejercicio verificable 1

¿Qué papel cumple `--artifacts type=S3,location=demo-artefactos` en `demo-build`, y por qué `batch-get-builds` puede devolver `IN_PROGRESS` justo después de `start-build`?

**Respuesta esperada:** `--artifacts` indica a CodeBuild que empaquete los archivos listados en la sección `artifacts:` del buildspec (`salida.txt`) y los suba al bucket S3 `demo-artefactos`. `start-build` es asíncrono porque levanta y ejecuta el contenedor Docker en segundo plano, así que el estado pasa de `IN_PROGRESS` a `SUCCEEDED` (o `FAILED`) al finalizar.

</details>

### Tema 2: buildspec.yml — fases y artefactos · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Estructurar un archivo `buildspec.yml` (`version: 0.2`) separando las fases `install`, `pre_build`, `build` y `post_build`.
- Configurar `artifacts.base-directory` y `artifacts.files` para publicar únicamente los archivos finales (`app.txt` y `app.sha256`) en S3.
- Esperar la finalización de una build mediante un bucle sobre `buildComplete` y comprobar los artefactos generados en S3.

Prerrequisitos: Docker y Node.js; verifica `node --version`.

**Problema real:** Un `buildspec.yml` incluye `files: ['**/*']` sin `base-directory`; cada compilación empaqueta `node_modules`, archivos `.git` y temporales de 400 MB en S3, ralentizando todos los despliegues y exponiendo archivos internos que no debían publicarse.

**Modelo mental:** `buildspec.yml` es una línea de montaje determinista en cuatro estaciones ordenadas (`install → pre_build → build → post_build`): cada fase prepara el terreno para la siguiente y al final solo lo seleccionado por `base-directory` + `files` sale empaquetado hacia S3.

#### Conceptos clave
- **`buildspec.yml`:** Especificación YAML versionada junto al código fuente que declara las fases, comandos y artefactos de una compilación de CodeBuild.
- **Fases (`install`, `pre_build`, `build`, `post_build`):** Etapas secuenciales que separan instalación de herramientas, preparación/autenticación, compilación principal y empaquetado/verificación (como `sha256sum`).
- **`base-directory`:** Carpeta raíz relativa desde la que CodeBuild recolecta los archivos listados en `artifacts.files`, evitando arrastrar rutas intermedias o código fuente innecesario.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-buildspec && cd ejemplo-buildspec
```

Crea el archivo `buildspec.yml`:

```yaml
version: 0.2
phases:
  install:
    commands:
      - echo "instalando dependencias"
  pre_build:
    commands:
      - mkdir -p dist
  build:
    commands:
      - echo "servicio-de-seguimiento 1.0" > dist/app.txt
  post_build:
    commands:
      - sha256sum dist/app.txt > dist/app.sha256
artifacts:
  base-directory: dist
  files:
    - app.txt
    - app.sha256
```

```bash
ID=$(aws codebuild start-build --project-name demo-build --buildspec-override "$(cat buildspec.yml)" \
  --query 'build.id' --output text)
until [ "$(aws codebuild batch-get-builds --ids "$ID" --query 'builds[0].buildComplete' --output text)" = "True" ]; do sleep 3; done
aws codebuild batch-get-builds --ids "$ID" --query 'builds[0].buildStatus' --output text
aws s3 ls s3://demo-artefactos/ --recursive
```

```bash
# archivo: src/labs/modulo-24/tema-2-fases.sh — ejecutar con: bash tema-2-fases.sh
aws codebuild start-build --project-name demo-build \
  --buildspec-override 'version: 0.2
phases:
  install:
    commands:
      - echo "instalando dependencias"
  pre_build:
    commands:
      - echo "paso previo"
  build:
    commands:
      - echo "compilando" > build.log
  post_build:
    commands:
      - echo "empaquetando" >> build.log
artifacts:
  files:
    - build.log'
```

> **Trampa común:** Indentar incorrectamente el YAML del `buildspec.yml` o listar `dist/app.txt` dentro de `files:` cuando ya definiste `base-directory: dist`, lo que provoca que CodeBuild no encuentre el archivo en `dist/dist/app.txt` y falle la fase `UPLOAD_ARTIFACTS`.

#### Ejercicio verificable 2

En el `buildspec.yml` del tema, ¿en qué orden se ejecutan `mkdir -p dist`, `echo ... > dist/app.txt` y `sha256sum`, y por qué `files:` lista `app.txt` en lugar de `dist/app.txt`?

**Respuesta esperada:** Se ejecutan en el orden de sus fases: `pre_build` (`mkdir -p dist`), luego `build` (`echo ... > dist/app.txt`) y finalmente `post_build` (`sha256sum`). `files:` usa `app.txt` porque `base-directory: dist` ya fija `dist/` como directorio raíz de empaquetado.

</details>

### Tema 3: CodeDeploy — aplicaciones, grupos y configuraciones predefinidas · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Crear una aplicación CodeDeploy (`demo-app`) con `--compute-platform Lambda` y un grupo de implementación (`demo-grupo`) con estrategia canary.
- Listar las 17 configuraciones de despliegue predefinidas y comparar el perfil de riesgo entre `AllAtOnce`, `Canary` y `Linear`.
- Configurar `--deployment-style BLUE_GREEN` con `WITH_TRAFFIC_CONTROL` asociando el rol de servicio IAM correspondiente.

Prerrequisitos: Tema 1 de este módulo.

**Problema real:** Un equipo despliega una nueva versión de una función de pagos con `CodeDeployDefault.LambdaAllAtOnce`; un error de deserialización impacta al 100 % de los clientes en el primer segundo en vez de quedar contenido en un 10 % durante una ventana canary.

**Modelo mental:** CodeDeploy separa **dónde despliegas** (la aplicación y su `computePlatform`: `Server`, `Lambda` o `ECS`) de **cómo y con cuánto riesgo despliegas** (el grupo de implementación y su configuración de tráfico `AllAtOnce`, `Canary` o `Linear`).

#### LA ANALOGÍA
El grupo de implementación es la flota a reemplazar; la configuración de despliegue decide qué tan rápido (o cuidadosamente) se reemplaza.

**Conceptos clave:** `computePlatform`, grupo de implementación, configuración de despliegue, las 17 configuraciones integradas.

CodeDeploy organiza el trabajo en dos niveles: una aplicación (`CreateApplication`) define la plataforma de cómputo objetivo —`Server`, `Lambda` o `ECS`—, y un grupo de implementación (`CreateDeploymentGroup`) dentro de esa aplicación define la configuración concreta del despliegue: qué configuración de despliegue usar, y para ECS específicamente, a qué servicio y grupos objetivo de balanceador apunta. AWS —y Floci, fielmente— provee 17 configuraciones de despliegue predefinidas que no puedes eliminar: desde `AllAtOnce` (todo de una vez) hasta variantes canary y lineales con distintos porcentajes y ventanas de tiempo, tanto para Lambda como para ECS.

Elegir entre estas configuraciones predefinidas es una decisión de riesgo: `AllAtOnce` es la más rápida pero la más arriesgada si el nuevo código tiene un bug, mientras que una estrategia canary (por ejemplo, `LambdaCanary10Percent5Minutes`) envía solo el 10% del tráfico a la versión nueva durante 5 minutos antes de decidir si continuar, limitando el impacto de un despliegue defectuoso a una fracción pequeña de usuarios durante poco tiempo.

**Analogía:** las configuraciones de despliegue predefinidas son como los ajustes de velocidad de una cinta transportadora en una fábrica: puedes elegir "máxima velocidad, todo de una vez" o "arranque lento, verificando calidad en cada tramo antes de acelerar" — la decisión depende de cuánto te puedes permitir arriesgar si algo sale mal.

**¿Por qué es importante?** La elección de estrategia de despliegue es una de las decisiones de ingeniería con mayor impacto directo en la disponibilidad de un sistema en producción; entender las opciones disponibles —no solo memorizar el comando para crear un despliegue— es la habilidad real que se evalúa aquí.

**Practícalo tú:**

```bash

# archivo: src/labs/modulo-24/tema-3-aplicacion-y-grupo.sh — ejecutar con: bash tema-3-aplicacion-y-grupo.sh
aws deploy create-application --application-name demo-app --compute-platform Lambda
aws deploy create-deployment-group --application-name demo-app --deployment-group-name demo-grupo \
  --deployment-config-name CodeDeployDefault.LambdaCanary10Percent5Minutes \
  --service-role-arn arn:aws:iam::000000000000:role/codedeploy-role \
  --deployment-style deploymentType=BLUE_GREEN,deploymentOption=WITH_TRAFFIC_CONTROL
aws deploy list-deployment-configs --query "deploymentConfigsList" --output text | wc -w
```

`--application-name` nombra la aplicación; `--compute-platform` fija dónde despliega (`Lambda`, `Server` o `ECS`). Al crear el grupo, `--deployment-group-name` lo nombra; `--deployment-config-name` elige cuál de las 17 estrategias predefinidas usar; `--service-role-arn` es el rol de IAM con el que CodeDeploy opera; `--deployment-style` fija el tipo de despliegue (acá, `BLUE_GREEN` con control de tráfico, en vez de reemplazar todo de una vez in-place). En resumen: `--application-name` es la bandera que nombra la aplicación, `--compute-platform` es la bandera que fija dónde despliega, y `--deployment-group-name` es la bandera que nombra el grupo de despliegue.

**Resultado esperado:** `create-application` y `create-deployment-group` devuelven confirmación con sus IDs; `list-deployment-configs` lista las 17 configuraciones predefinidas, incluida `LambdaCanary10Percent5Minutes` que acabas de usar.

**Modifica esto:** crea un segundo grupo usando `CodeDeployDefault.LambdaAllAtOnce` en vez de canary, y compara en la documentación qué diferencia de riesgo implica frente al que acabas de crear.

**Cuándo no usarlo:** no elijas `AllAtOnce` para una función crítica sin un plan de rollback probado; resérvalo para funciones de bajo impacto o entornos donde un rollback rápido no es crítico.

**Cómo crece tu proyecto:** `demo-app` es la aplicación CodeDeploy que gestionará todos los despliegues canary de las funciones Lambda del proyecto integrador.

#### Conceptos clave
- **Aplicación CodeDeploy:** Contenedor lógico vinculado a una plataforma de cómputo fija (`Server`, `Lambda` o `ECS`).
- **Grupo de implementación (Deployment Group):** Recurso dentro de la aplicación que define el estilo (`BLUE_GREEN` / `IN_PLACE`), el rol IAM y la estrategia de cambio de tráfico.
- **Configuración de despliegue (`deployment-config`):** Regla que controla la velocidad y el porcentaje del cambio de tráfico (por ejemplo `CodeDeployDefault.LambdaCanary10Percent5Minutes`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
# archivo: src/labs/modulo-24/tema-3-aplicacion-y-grupo.sh — ejecutar con: bash tema-3-aplicacion-y-grupo.sh
aws deploy create-application --application-name demo-app --compute-platform Lambda
aws deploy create-deployment-group --application-name demo-app --deployment-group-name demo-grupo \
  --deployment-config-name CodeDeployDefault.LambdaCanary10Percent5Minutes \
  --service-role-arn arn:aws:iam::000000000000:role/codedeploy-role \
  --deployment-style deploymentType=BLUE_GREEN,deploymentOption=WITH_TRAFFIC_CONTROL
aws deploy list-deployment-configs --query "deploymentConfigsList" --output text | wc -w
```

```bash
aws deploy create-application --application-name demo-app --compute-platform Lambda
aws deploy create-deployment-group --application-name demo-app --deployment-group-name demo-grupo \
  --deployment-config-name CodeDeployDefault.LambdaCanary10Percent5Minutes \
  --service-role-arn arn:aws:iam::000000000000:role/codedeploy-role \
  --deployment-style deploymentType=BLUE_GREEN,deploymentOption=WITH_TRAFFIC_CONTROL
```

**Trampa común:** Asociar una configuración de despliegue pensada para ECS (como `CodeDeployDefault.ECSAllAtOnce`) a una aplicación creada con `--compute-platform Lambda`, o intentar eliminar una de las 17 configuraciones predefinidas.

#### Ejercicio verificable 3

¿Qué número devuelve `aws deploy list-deployment-configs ... | wc -w` en un entorno limpio y cuál es la diferencia operativa entre elegir `CodeDeployDefault.LambdaCanary10Percent5Minutes` y `CodeDeployDefault.LambdaAllAtOnce`?

**Respuesta esperada:** Devuelve `17` (las configuraciones predefinidas inmutables). `LambdaCanary10Percent5Minutes` envía solo el 10 % del tráfico a la nueva versión durante 5 minutos antes de pasar al 100 %, limitando el radio de impacto ante fallos, mientras que `LambdaAllAtOnce` mueve el 100 % del tráfico de golpe.

</details>

### Tema 4: Despliegue Blue/Green de Lambda — cambio de tráfico por alias · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Iniciar un despliegue canary de Lambda mediante `create-deployment` con un `AppSpecContent` que mueve el alias `live` de `CurrentVersion: 1` a `TargetVersion: 2`.
- Comprender cómo CodeDeploy actualiza el `RoutingConfig` del alias durante la ventana canary antes de promover el 100 % del tráfico.
- Explicar cómo los lifecycle hooks (`BeforeAllowTraffic` / `AfterAllowTraffic`) disparan una reversión automática del alias cuando reportan `Failed`.

Prerrequisitos: Tema 3 de este módulo, Módulo 5 (versiones y alias).

**Problema real:** Un script propio de CI actualiza el alias `live` de una función Lambda directamente a la versión 2 sin pruebas de humo ni rollback automático; la nueva versión carece de una variable de entorno y el 100 % de las confirmaciones de entrega fallan hasta que alguien revierte el alias a mano.

**Modelo mental:** En Lambda Blue/Green, las versiones `1` y `2` son artefactos inmutables y el alias `live` es una válvula con porcentaje (`RoutingConfig`): CodeDeploy gira gradualmente la válvula y, si un lifecycle hook de validación reporta `Failed`, la devuelve al 100 % en la versión `1` automáticamente.

#### LA ANALOGÍA
El alias Lambda es el puntero que CodeDeploy mueve gradualmente; los lifecycle hooks son catadores que prueban cada lote antes de dejarlo avanzar al resto del tráfico.

**Conceptos clave:** alias Lambda, `RoutingConfig`, lifecycle hook `BeforeAllowTraffic`/`AfterAllowTraffic`, reversión automática.

Para `computePlatform: Lambda`, `CreateDeployment` ejecuta un cambio de tráfico real sobre el alias de tu función: lee la estrategia configurada en el grupo de implementación (todo a la vez, canary o lineal), y si es canary o lineal, actualiza gradualmente el `RoutingConfig` del alias para enrutar un porcentaje del tráfico hacia la nueva versión, espera el intervalo configurado, y luego completa el cambio al 100%. Si configuraste lifecycle hooks —funciones Lambda adicionales que se invocan en puntos específicos del despliegue, como `BeforeAllowTraffic` o `AfterAllowTraffic`—, CodeDeploy las invoca y espera a que reporten éxito vía `PutLifecycleEventHookExecutionStatus` antes de continuar.

El detalle más importante de este flujo es la reversión automática: si cualquier lifecycle hook reporta `Failed`, CodeDeploy revierte automáticamente el alias a la versión anterior y marca el despliegue completo como `Failed` — sin que tengas que intervenir manualmente para deshacer un despliegue problemático. Este es exactamente el tipo de red de seguridad que justifica usar una herramienta de despliegue dedicada en vez de cambiar el alias manualmente con un script propio.

**Analogía:** un lifecycle hook que valida el despliegue es como un catador que prueba cada lote antes de que salga a la venta: si algo sale mal, ese lote específico se retira automáticamente antes de que llegue a más clientes, en vez de esperar a que se quejen después.

**¿Por qué es importante?** La combinación de cambio de tráfico gradual más validación automática con reversión es el patrón de despliegue de más bajo riesgo que existe para funciones serverless; dominarlo aquí te prepara directamente para operar Lambda en producción con confianza.

**Practícalo tú:**

```bash

# archivo: src/labs/modulo-24/tema-4-canary-lambda.sh — ejecutar con: bash tema-4-canary-lambda.sh
ID=$(aws deploy create-deployment --application-name demo-app --deployment-group-name demo-grupo \
  --revision 'revisionType=AppSpecContent,appSpecContent={content="{\"version\":0.0,\"Resources\":[{\"miFuncion\":{\"Type\":\"AWS::Lambda::Function\",\"Properties\":{\"Name\":\"demo-tracking\",\"Alias\":\"live\",\"CurrentVersion\":\"1\",\"TargetVersion\":\"2\"}}}]}"}' \
  --query 'deploymentId' --output text)
aws deploy get-deployment --deployment-id "$ID" --query 'deploymentInfo.status'
```

`--revision` es el contenido que describe qué desplegar — acá, un AppSpec inline que dice qué alias mover de la versión 1 a la versión 2; `--deployment-id` (usado después con `get-deployment`) identifica ese despliegue puntual para consultar su estado. En resumen: `--deployment-id` es la bandera que identifica ese despliegue específico.

**Resultado esperado:** el estado empieza en `InProgress` mientras el 10% del tráfico se enruta a la versión 2 durante la ventana de 5 minutos configurada, y termina en `Succeeded` con el alias `live` apuntando al 100% a la versión nueva.

**Modifica esto:** simula un lifecycle hook fallido devolviendo `Failed` con `put-lifecycle-event-hook-execution-status` y confirma que CodeDeploy revierte automáticamente el alias a la versión 1, sin que tú hagas el rollback manualmente.

**Cuándo no usarlo:** no uses una ventana canary de 5 minutos para una función con tráfico muy bajo; si recibe pocas invocaciones, esos 5 minutos podrían no acumular suficiente señal para detectar un problema real antes de completar el despliegue.

**Cómo crece tu proyecto:** este es el despliegue exacto que promueve una nueva versión del servicio de seguimiento sin interrumpir a los repartidores que ya están usando la versión anterior.

**Transferencia al proyecto integrador «Cloud local multi-nube»:** Publica dos versiones de la función de confirmación y usa un alias para seleccionar tráfico. Envía peticiones identificables, observa la versión ejecutada y practica volver a la anterior.

#### Conceptos clave
- **`RoutingConfig` de alias Lambda:** Configuración que reparte un porcentaje de invocaciones hacia una versión secundaria durante un despliegue canary o lineal.
- **AppSpec (`AppSpecContent`):** Documento de despliegue que especifica la función, el alias, `CurrentVersion`, `TargetVersion` y opcionalmente los hooks de validación.
- **Lifecycle Hook (`BeforeAllowTraffic` / `AfterAllowTraffic`):** Función Lambda de verificación que debe llamar a `PutLifecycleEventHookExecutionStatus` con `Succeeded` o `Failed` para autorizar o revertir el despliegue.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
# archivo: src/labs/modulo-24/tema-4-canary-lambda.sh — ejecutar con: bash tema-4-canary-lambda.sh
ID=$(aws deploy create-deployment --application-name demo-app --deployment-group-name demo-grupo \
  --revision 'revisionType=AppSpecContent,appSpecContent={content="{\"version\":0.0,\"Resources\":[{\"miFuncion\":{\"Type\":\"AWS::Lambda::Function\",\"Properties\":{\"Name\":\"demo-tracking\",\"Alias\":\"live\",\"CurrentVersion\":\"1\",\"TargetVersion\":\"2\"}}}]}"}' \
  --query 'deploymentId' --output text)
aws deploy get-deployment --deployment-id "$ID" --query 'deploymentInfo.status'
```

```bash
ID=$(aws deploy create-deployment --application-name demo-app --deployment-group-name demo-grupo \
  --revision 'revisionType=AppSpecContent,appSpecContent={content="{\"version\":0.0,\"Resources\":[{\"miFuncion\":{\"Type\":\"AWS::Lambda::Function\",\"Properties\":{\"Name\":\"demo-tracking\",\"Alias\":\"live\",\"CurrentVersion\":\"1\",\"TargetVersion\":\"2\"}}}]}"}' \
  --query 'deploymentId' --output text)
aws deploy get-deployment --deployment-id "$ID" --query 'deploymentInfo.status'
```

**Trampa común:** Escribir una función de lifecycle hook que verifica la nueva versión pero olvida invocar `PutLifecycleEventHookExecutionStatus`: CodeDeploy quedará esperando hasta agotar el timeout y abortará el despliegue aunque la función nueva esté sana.

#### Ejercicio verificable 4

Si durante el despliegue canary de `demo-tracking` (de versión `1` a versión `2`), el hook `BeforeAllowTraffic` llama a `put-lifecycle-event-hook-execution-status` con `Failed`, ¿qué sucede con el alias `live` y con el estado final del despliegue?

**Respuesta esperada:** CodeDeploy aborta la promoción, revierte automáticamente el alias `live` al 100 % sobre la versión `1` y marca el despliegue como `Failed` sin intervención manual.

</details>

### Tema 5: Despliegue Blue/Green de ECS — cambio de tráfico por listener ELB · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Crear una aplicación CodeDeploy para ECS (`demo-app-ecs`) y un grupo de implementación Blue/Green vinculado al listener de `demo-alb` y a la pareja de grupos objetivo azul y verde.
- Lanzar un despliegue de ECS con un `AppSpecContent` que apunta a una nueva revisión de `TaskDefinition`.
- Explicar el requisito `deploymentController.type: EXTERNAL` y el ciclo de promoción del conjunto verde a `PRIMARY` antes de retirar el azul.

Prerrequisitos: Módulo 22 completo, Módulo 14 (ECS).

**Problema real:** Un equipo intenta desplegar Blue/Green sobre un servicio ECS creado con el controlador nativo `ECS`; CodeDeploy rechaza el despliegue porque no tiene autoridad sobre el servicio ni una pareja de Target Groups separada para conmutar el listener del ALB.

**Modelo mental:** En ECS Blue/Green, CodeDeploy levanta en paralelo una flota verde completa con la nueva `TaskDefinition`, conmuta atómicamente el listener del ALB del Target Group azul al verde cuando supera validación, y solo elimina el conjunto azul después de promover el verde a `PRIMARY`.

#### LA ANALOGÍA
Blue/Green es mantener dos flotas completas y mover el letrero del listener hacia la nueva recién cuando está lista, en vez de reemplazar tareas una por una mientras siguen atendiendo tráfico real.

**Conceptos clave:** conjunto de tareas verde, `TargetService`, promoción a PRIMARY, AppSpec.

Para `computePlatform: ECS`, el despliegue Blue/Green es más elaborado: CodeDeploy analiza un AppSpec en formato JSON que describe la nueva definición de tarea, crea un "conjunto de tareas verde" en tu servicio ECS apuntando a esa nueva definición, ejecuta los lifecycle hooks configurados, y luego cambia atómicamente la regla de reenvío por defecto del listener ELB v2 para dirigir tráfico hacia el grupo objetivo verde —de forma inmediata (`AllAtOnce`), gradual por pasos (`Canary`) o en incrementos lineales (`Linear`), según la configuración elegida. Al finalizar exitosamente, el conjunto de tareas verde se promueve a `PRIMARY` y el conjunto azul original se elimina.

Este flujo asume que tu servicio ECS fue creado con `deploymentController.type: EXTERNAL` —delegando el control del despliegue a CodeDeploy en vez de al mecanismo de actualización continua nativo de ECS— y que ya tienes un listener ELB v2 con grupos objetivo azul y verde configurados, lo que conecta directamente con lo que practicaste en el Módulo 22.

**Analogía:** un despliegue Blue/Green de ECS es como preparar un segundo turno completo de personal (verde) entrenado y listo antes de rotar la asignación de clientes hacia ellos, en vez de reemplazar al personal actual (azul) uno por uno mientras siguen atendiendo — si algo sale mal con el turno nuevo, el turno anterior sigue disponible para retomar sin fricción.

**¿Por qué es importante?** Blue/Green es la estrategia de despliegue con menor riesgo de tiempo de inactividad porque el entorno anterior sigue existiendo intacto durante todo el proceso, listo para recibir tráfico de vuelta si algo falla — la diferencia entre esto y un despliegue in-place es central para entender por qué las arquitecturas críticas prefieren Blue/Green.

**Practícalo tú:**

```bash

# archivo: src/labs/modulo-24/tema-5-blue-green-ecs.sh — ejecutar con: bash tema-5-blue-green-ecs.sh
# El listener se recupera por nombre del ALB del Módulo 22 — no hace falta
# haber conservado ninguna variable de esa sesión de terminal.
LB_ARN=$(aws elbv2 describe-load-balancers --names demo-alb --query 'LoadBalancers[0].LoadBalancerArn' --output text)
LISTENER_ARN=$(aws elbv2 describe-listeners --load-balancer-arn "$LB_ARN" --query 'Listeners[0].ListenerArn' --output text)

aws deploy create-application --application-name demo-app-ecs --compute-platform ECS
aws deploy create-deployment-group --application-name demo-app-ecs --deployment-group-name demo-grupo-ecs \
  --deployment-config-name CodeDeployDefault.ECSAllAtOnce \
  --service-role-arn arn:aws:iam::000000000000:role/codedeploy-role \
  --ecs-services serviceName=demo-service,clusterName=demo-cluster \
  --load-balancer-info targetGroupPairInfoList='[{prodTrafficRoute={listenerArns=["'"$LISTENER_ARN"'"]},targetGroups=[{name=demo-objetivos-azul},{name=demo-objetivos-verde}]}]'
```

`--ecs-services` identifica qué servicio y cluster de ECS gestiona este grupo de implementación; `--load-balancer-info` describe la pareja de grupos objetivo (azul y verde) y el listener del ALB entre los que CodeDeploy va a mover el tráfico — la misma infraestructura que creaste en el Módulo 22. En resumen: `--ecs-services` es la bandera que identifica servicio y cluster, y `--load-balancer-info` es la bandera que describe los grupos objetivo azul/verde y el listener.

**Resultado esperado:** el grupo de implementación queda creado con `deploymentType=BLUE_GREEN`; al iniciar un despliegue real sobre este grupo, `describe-services` en ECS mostraría temporalmente dos conjuntos de tareas (azul y verde) hasta que el verde se promueve a `PRIMARY`.

**Modifica esto:** cambia `CodeDeployDefault.ECSAllAtOnce` por `CodeDeployDefault.ECSLinear10PercentEvery1Minutes` y compara cuánto tarda en completarse un despliegue de prueba con cada configuración.

**Cuándo no usarlo:** no configures Blue/Green en un servicio ECS que sigue usando `deploymentController.type` nativo (`ECS` en vez de `EXTERNAL`); CodeDeploy no puede tomar control de un servicio que no delegó su despliegue explícitamente.

**Cómo crece tu proyecto:** este grupo Blue/Green es el que usará el servicio ECS en producción para desplegar sin interrumpir el tráfico del ALB creado en el Módulo 22.

---

**Transferencia al proyecto integrador «Cloud local multi-nube»:** Prepara dos revisiones del servicio de seguimiento con grupos objetivo separados. Cambia el listener en laboratorio y demuestra que puedes restaurar el destino anterior sin reconstruir la imagen.

#### Conceptos clave
- **`deploymentController.type: EXTERNAL`:** Configuración del servicio ECS que delega la gestión de conjuntos de tareas y el cambio de tráfico a CodeDeploy en lugar del controlador rolling nativo.
- **`targetGroupPairInfoList`:** Par de grupos objetivo (azul y verde) más el listener de producción del ALB entre los cuales CodeDeploy conmuta el tráfico.
- **Promoción a `PRIMARY`:** Paso final en el que el conjunto de tareas verde pasa a ser el activo principal y el conjunto azul anterior puede drenarse y eliminarse.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
# archivo: src/labs/modulo-24/tema-5-blue-green-ecs.sh — ejecutar con: bash tema-5-blue-green-ecs.sh
# El listener se recupera por nombre del ALB del Módulo 22 — no hace falta
# haber conservado ninguna variable de esa sesión de terminal.
LB_ARN=$(aws elbv2 describe-load-balancers --names demo-alb --query 'LoadBalancers[0].LoadBalancerArn' --output text)
LISTENER_ARN=$(aws elbv2 describe-listeners --load-balancer-arn "$LB_ARN" --query 'Listeners[0].ListenerArn' --output text)

aws deploy create-application --application-name demo-app-ecs --compute-platform ECS
aws deploy create-deployment-group --application-name demo-app-ecs --deployment-group-name demo-grupo-ecs \
  --deployment-config-name CodeDeployDefault.ECSAllAtOnce \
  --service-role-arn arn:aws:iam::000000000000:role/codedeploy-role \
  --ecs-services serviceName=demo-service,clusterName=demo-cluster \
  --load-balancer-info targetGroupPairInfoList='[{prodTrafficRoute={listenerArns=["'"$LISTENER_ARN"'"]},targetGroups=[{name=demo-objetivos-azul},{name=demo-objetivos-verde}]}]'
```

```bash
LB_ARN=$(aws elbv2 describe-load-balancers --names demo-alb --query 'LoadBalancers[0].LoadBalancerArn' --output text)
aws deploy create-deployment --application-name demo-app --deployment-group-name demo-grupo-ecs \
  --revision 'revisionType=AppSpecContent,appSpecContent={content="{\"version\":0.0,\"Resources\":[{\"TargetService\":{\"Type\":\"AWS::ECS::Service\",\"Properties\":{\"TaskDefinition\":\"arn:aws:ecs:us-east-1:000000000000:task-definition/rutaflow-planificador-task:2\"}}}]}"}'
```

**Trampa común:** Apuntar `create-deployment` al nombre de aplicación de Lambda (`demo-app`) en vez de la aplicación ECS (`demo-app-ecs`) donde vive `demo-grupo-ecs`, o intentar adjuntar un servicio ECS que no fue creado con `deploymentController.type: EXTERNAL`.

#### Ejercicio verificable 5

¿Por qué un despliegue Blue/Green de ECS necesita dos Target Groups (`demo-objetivos-azul` y `demo-objetivos-verde`) además del listener del ALB, y qué ventaja ofrece esto si detectas un fallo justo después de mover tráfico al verde?

**Respuesta esperada:** Cada Target Group aísla una revisión distinta del servicio (la versión actual en azul y la nueva en verde) para que el listener del ALB pueda conmutar el tráfico atómicamente. Si el verde falla, el conjunto azul sigue vivo y listo para recibir tráfico de vuelta al instante sin reconstruir imágenes.

</details>

#### Laboratorio 24.1 y 24.2 — Compilación en CodeBuild y despliegue canary con CodeDeploy

Dispara la compilación a partir del `buildspec.yml` y verifica un despliegue progresivo (`Canary10Percent5Minutes`) sobre alias de Lambda antes de promover el 100% del tráfico:

```bash
BUILD_ID=$(aws codebuild start-build --project-name rutaflow-api-build --query 'build.id' --output text)
aws codebuild batch-get-builds --ids "$BUILD_ID" --query 'builds[0].buildStatus'

aws deploy get-deployment-config --deployment-config-name CodeDeployDefault.LambdaCanary10Percent5Minutes \
  --query 'deploymentConfigInfo.trafficRoutingConfig'
```

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **CodeBuild — compilaciones reales dentro de contenedores Docker**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **CI/CD nativo de AWS con CodeBuild y CodeDeploy** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
No se configuran presupuestos ni alertas de facturación, y un bucle o recurso olvidado multiplica la factura mensual.

#### Procedimiento recomendado antes de programar (CI/CD nativo de AWS con CodeBuild y CodeDeploy)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **CI/CD nativo de AWS con CodeBuild y CodeDeploy** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **CI/CD nativo de AWS con CodeBuild y CodeDeploy** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Un pipeline CI/CD confiable ejecuta etapas rápidas primero (*lint* → unit tests → build → integración → despliegue), cachea dependencias deterministas y usa estrategias *blue-green* o *canary* para revertir en segundos ante degradación.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Comprueba que el pipeline falle en rojo si un test o chequeo falla y que el artefacto generado sea reproducible.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **CI/CD nativo de AWS con CodeBuild y CodeDeploy** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **CI/CD nativo de AWS con CodeBuild y CodeDeploy** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Un pipeline CI/CD confiable ejecuta etapas rápidas primero (*lint* → unit tests → build → integración → despliegue), cachea dependencias deterministas y usa estrategias *blue-green* o *canary* para revertir en segundos ante degradación.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba que el pipeline falle en rojo si un test o chequeo falla y que el artefacto generado sea reproducible.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **CI/CD nativo de AWS con CodeBuild y CodeDeploy** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **CI/CD nativo de AWS con CodeBuild y CodeDeploy** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Un pipeline CI/CD confiable ejecuta etapas rápidas primero (*lint* → unit tests → build → integración → despliegue), cachea dependencias deterministas y usa estrategias *blue-green* o *canary* para revertir en segundos ante degradación.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Comprueba que el pipeline falle en rojo si un test o chequeo falla y que el artefacto generado sea reproducible.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 25](/curso/cloud/25) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 27](/curso/cloud/27).
