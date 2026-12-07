# Módulo 27: Gobierno, configuración y continuidad — AWS Config, AppConfig y Backup

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Gobierno, configuración y continuidad — AWS Config, AppConfig y Backup**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **AWS Config — rastrear reglas sobre tus recursos**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Gobierno, configuración y continuidad — AWS Config, AppConfig y Backup**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La arquitectura en la nube se apoya en el modelo de **responsabilidad compartida**, elasticidad bajo demanda, aislamiento de redes (VPC, subredes públicas/privadas) y control de identidad bajo el principio de **mínimo privilegio (IAM)**. Cada decisión técnica impacta directamente en disponibilidad, superficie de ataque y costo operativo. En este módulo aplicas exactamente ese principio al trabajar con **Gobierno, configuración y continuidad — AWS Config, AppConfig y Backup**.

**Ficha conceptual (las 5 preguntas clave para Gobierno, configuración y continuidad — AWS Config, AppConfig y Backup):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Gobierno, configuración y continuidad — AWS Config, AppConfig y Backup** dentro de `cloud`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Gobierno, configuración y continuidad — AWS Config, AppConfig y Backup** en proyectos de cloud. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `cloud`. |
| **Por qué se aplica aquí** | Porque dominar **Gobierno, configuración y continuidad — AWS Config, AppConfig y Backup** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Gobierno, configuración y continuidad — AWS Config, AppConfig y Backup**. |


### Tema 1: AWS Config — rastrear reglas sobre tus recursos · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Declarar una regla administrada de AWS Config (`S3_BUCKET_VERSIONING_ENABLED`) mediante `put-config-rule` y consultarla con `describe-config-rules`.
- Interpretar correctamente el estado `INSUFFICIENT_DATA` en Floci frente a `COMPLIANT` / `NON_COMPLIANT` en AWS real.
- Explicar cómo se combinan reglas de configuración, grabadores (`PutConfigurationRecorder`) y paquetes de conformidad (`PutConformancePack`) para gobernar una cuenta.

Prerrequisitos: Módulo 2 completo.

**Problema real:** Alguien desactiva el versionado en el bucket `pruebas-entrega` durante una limpieza manual y borra evidencias críticas sin que salte ninguna alerta, porque no existía una regla de AWS Config auditando continuamente el cumplimiento de los buckets.

**Modelo mental:** AWS Config separa el catálogo de políticas (reglas y paquetes de conformidad), la captura de cambios (grabador) y el veredicto de cumplimiento; en Floci validas la definición del plano de control, pero `INSUFFICIENT_DATA` te recuerda que la evaluación real solo ocurre en AWS.

#### LA ANALOGÍA
Una regla de Config es un checklist ("este bucket debe tener versionado"); el grabador conserva evidencia de qué recursos existen; el estado de cumplimiento agrupa el resultado de aplicar el checklist a cada uno.

**Conceptos clave:** regla de configuración, grabador de configuración, paquete de conformidad, estado de cumplimiento.

AWS Config existe para responder una pregunta que crece en importancia a medida que una cuenta tiene más recursos: "¿mis recursos cumplen las reglas que definí, y quién cambió qué y cuándo?" El servicio se organiza en tres piezas: reglas de configuración (`PutConfigRule`) que describen una condición deseada —por ejemplo, "todo bucket S3 debe tener versionado activo"—, un grabador de configuración (`PutConfigurationRecorder`) que decide qué tipos de recursos observar, y paquetes de conformidad (`PutConformancePack`) que agrupan varias reglas relacionadas para desplegarlas juntas como una política reutilizable.

En Floci, las reglas, grabadores y paquetes de conformidad se almacenan y se devuelven correctamente vía API —puedes construir y probar la lógica de gestión de tu infraestructura como código (Terraform, CDK) contra ellos—, pero el estado de cumplimiento siempre reporta `INSUFFICIENT_DATA`, porque Floci no ejecuta la evaluación real de recursos que en AWS verificaría si, por ejemplo, tus buckets realmente tienen versionado activo. Esta es una limitación explícita y documentada, no un bug: evaluar cumplimiento real requeriría reimplementar la lógica completa de cada regla administrada por AWS.

**Analogía:** AWS Config en Floci es como tener el formulario de auditoría completamente diseñado y archivado correctamente, pero sin un auditor real todavía revisando cada expediente para marcar aprobado o rechazado — la estructura del proceso está lista, falta la evaluación de contenido.

**¿Por qué es importante?** Practicar la creación de reglas, grabadores y paquetes de conformidad vía IaC es exactamente el mismo flujo de trabajo que usarías para desplegar gobierno de cumplimiento en una cuenta real, aunque la verificación de "¿de verdad cumple?" la debas validar contra AWS real antes de confiar en ella para producción.

**Practícalo tú:**

```bash

# archivo: src/labs/modulo-25/tema-1-config-rule.sh — ejecutar con: bash tema-1-config-rule.sh
aws configservice put-config-rule --config-rule '{"ConfigRuleName":"demo-s3-versionado","Source":{"Owner":"AWS","SourceIdentifier":"S3_BUCKET_VERSIONING_ENABLED"}}'
aws configservice describe-config-rules --query "ConfigRules[?ConfigRuleName=='demo-s3-versionado']"
aws configservice describe-compliance-by-config-rule --config-rule-names demo-s3-versionado
```

`--config-rule` es el JSON que describe la regla (acá, referenciando una regla administrada por AWS, `S3_BUCKET_VERSIONING_ENABLED`); `--config-rule-names` filtra la consulta de cumplimiento por el nombre de esa regla específica. En resumen: `--config-rule-names` es la bandera que filtra la consulta por nombre de regla.

**Resultado esperado:** la regla queda registrada y consultable con `describe-config-rules`; `describe-compliance-by-config-rule` devuelve `INSUFFICIENT_DATA` — recuerda que Floci no evalúa cumplimiento real, solo gestiona el plano de reglas.

**Modifica esto:** agrupa esta regla dentro de un paquete de conformidad con `put-conformance-pack` y confirma con `describe-conformance-packs` que quedó asociada.

**Cuándo no usarlo:** no reportes `INSUFFICIENT_DATA` como "cumple" en ningún dashboard real; es la ausencia de evaluación, no una aprobación.

**Cómo crece tu proyecto:** esta regla es la que, contra AWS real, verificaría que el bucket de evidencias de entrega del proyecto siempre tenga versionado activo.

**Transferencia al proyecto integrador «Cloud local multi-nube»:** Define una regla de configuración para los recursos de evidencias. Introduce una desviación controlada y registra tanto el resultado de evaluación como la corrección aplicada al recurso afectado.

#### Conceptos clave
- **Config Rule (`PutConfigRule`):** Regla administrada o personalizada que declara una condición de cumplimiento esperada sobre recursos AWS (como `S3_BUCKET_VERSIONING_ENABLED`).
- **Configuration Recorder:** Componente de AWS Config que registra cambios de configuración de los tipos de recursos seleccionados.
- **Conformance Pack:** Colección versionada de reglas de AWS Config y acciones de remediación que se despliega como una unidad de gobierno reutilizable.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
# archivo: src/labs/modulo-25/tema-1-config-rule.sh — ejecutar con: bash tema-1-config-rule.sh
aws configservice put-config-rule --config-rule '{"ConfigRuleName":"demo-s3-versionado","Source":{"Owner":"AWS","SourceIdentifier":"S3_BUCKET_VERSIONING_ENABLED"}}'
aws configservice describe-config-rules --query "ConfigRules[?ConfigRuleName=='demo-s3-versionado']"
aws configservice describe-compliance-by-config-rule --config-rule-names demo-s3-versionado
```

```bash
aws configservice put-config-rule --config-rule '{"ConfigRuleName":"pruebas-entrega-versionado","Source":{"Owner":"AWS","SourceIdentifier":"S3_BUCKET_VERSIONING_ENABLED"}}'
aws configservice describe-config-rules --query "ConfigRules[?ConfigRuleName=='pruebas-entrega-versionado']"
```

> **Trampa común:** Tratar `INSUFFICIENT_DATA` como equivalente a `COMPLIANT` en un informe o pipeline de auditoría; `INSUFFICIENT_DATA` significa que la regla no ha sido evaluada todavía, nunca que el recurso cumpla la política.

#### Ejercicio verificable 1

Tras registrar `demo-s3-versionado` en Floci, ¿qué devuelve `describe-compliance-by-config-rule` y por qué sería un error mostrar ese resultado en verde en un tablero de cumplimiento?

**Respuesta esperada:** Devuelve `INSUFFICIENT_DATA` porque Floci gestiona el plano de reglas pero no ejecuta la evaluación real de los buckets. Mostrarlo en verde falsearía la auditoría: ausencia de evaluación no garantiza que el versionado esté habilitado.

</details>

### Tema 2: AppConfig — desplegar configuración sin redeployar código · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Crear la jerarquía completa de AppConfig: aplicación (`demo-config`), entorno (`dev`), perfil de configuración alojado (`feature-flags`) y versión JSON (`{"modo_mantenimiento": false}`).
- Comprender cómo las versiones alojadas y las estrategias de despliegue permiten activar o revertir feature flags sin recompilar ni redesplegar código.
- Distinguir qué datos pertenecen a AppConfig (flags, umbrales) frente a secretos que corresponden a Secrets Manager o Parameter Store cifrado.

Prerrequisitos: Módulo 24 completo.

**Problema real:** Un proveedor externo de mapas se cae y obliga a activar el modo mantenimiento en la API de seguimiento; como el flag está hardcodeado en el código, el equipo pierde 25 minutos esperando compilación, pruebas y despliegue completo para detener los errores.

**Modelo mental:** AppConfig trata la configuración dinámica como un artefacto versionado independiente del binario: creas versiones inmutables (`VersionNumber: 1, 2, ...`) dentro de un perfil y las promueves o reviertes hacia un entorno mediante una estrategia de despliegue auditable.

#### LA ANALOGÍA
AppConfig es un archivador por aplicación, entorno y perfil: cada cambio de configuración queda versionado y auditable, como un despliegue de código, no como sobrescribir un archivo a mano.

**Conceptos clave:** aplicación, entorno, perfil de configuración, estrategia de despliegue.

AppConfig resuelve un problema muy concreto: cambiar un valor de configuración —un feature flag, un límite de tasa, un mensaje de mantenimiento— sin tener que recompilar y redesplegar toda tu aplicación. El modelo tiene cuatro niveles: una aplicación (`CreateApplication`) agrupa el trabajo; un entorno (`CreateEnvironment`, por ejemplo `dev` o `prod`) representa dónde se aplica la configuración; un perfil de configuración (`CreateConfigurationProfile`) define de dónde viene el contenido —en este curso, configuración "alojada" directamente en AppConfig—; y una versión de configuración alojada (`CreateHostedConfigurationVersion`) es el contenido real, versionado como cualquier artefacto.

Para efectivamente cambiar la configuración que ve tu aplicación, creas una estrategia de despliegue (`CreateDeploymentStrategy`, por ejemplo "inmediata" con duración cero) y ejecutas `StartDeployment` apuntando una versión de configuración específica a un entorno. Esto es deliberadamente distinto de simplemente sobrescribir un archivo: cada despliegue de configuración queda versionado y auditable, exactamente como un despliegue de código.

**Analogía:** AppConfig es como un panel de control central de un edificio inteligente donde puedes cambiar la temperatura objetivo de todos los termostatos con una sola actualización versionada y reversible, en vez de tener que ir físicamente a reprogramar cada termostato uno por uno.

**¿Por qué es importante?** Separar "cambios de comportamiento" (configuración) de "cambios de código" (despliegue de artefactos) es lo que permite reaccionar en minutos —no en un ciclo completo de CI/CD— ante un feature flag que hay que desactivar urgentemente en producción.

**Practícalo tú:**

```bash

# archivo: src/labs/modulo-25/tema-2-appconfig.sh — ejecutar con: bash tema-2-appconfig.sh
APP_ID=$(aws appconfig create-application --name demo-config --query 'Id' --output text)
ENV_ID=$(aws appconfig create-environment --application-id "$APP_ID" --name dev --query 'Id' --output text)
PROFILE_ID=$(aws appconfig create-configuration-profile --application-id "$APP_ID" \
  --name feature-flags --location-uri hosted --type AWS.Freeform --query 'Id' --output text)
aws appconfig create-hosted-configuration-version --application-id "$APP_ID" \
  --configuration-profile-id "$PROFILE_ID" --content '{"modo_mantenimiento": false}' --content-type application/json
```

`--application-id` encadena cada comando a la aplicación creada en el paso anterior; `--location-uri hosted` le dice al perfil que el contenido vive dentro de AppConfig mismo (no en un S3 o SSM externo); `--configuration-profile-id` identifica ese perfil al crear una versión de configuración; `--content` es el valor real (acá, JSON) y `--content-type` declara su formato. En resumen: `--application-id` es la bandera que fija a qué aplicación pertenece cada recurso, y `--location-uri` es la bandera que fija dónde vive el contenido del perfil.

**Resultado esperado:** cada comando devuelve el ID correspondiente (`APP_ID`, `ENV_ID`, `PROFILE_ID`) y la versión de configuración queda registrada con `VersionNumber: 1`, lista para desplegarse.

**Modifica esto:** crea una segunda versión con `"modo_mantenimiento": true` y despliega solo esa versión — confirma que la anterior sigue existiendo, versionada, para poder volver a ella.

**Cuándo no usarlo:** no uses AppConfig para secretos (contraseñas, claves API); para eso está Secrets Manager o Parameter Store con cifrado, no configuración de aplicación en texto plano.

**Cómo crece tu proyecto:** este feature flag activa o desactiva el modo mantenimiento del servicio de seguimiento sin recompilar ni redesplegar código.

**Transferencia al proyecto integrador «Cloud local multi-nube»:** Controla la activación de un proveedor de notificaciones mediante configuración versionada. Prueba un despliegue gradual y una reversión manteniendo el mismo artefacto de aplicación.

#### Conceptos clave
- **Perfil de configuración (`ConfigurationProfile`):** Define el origen del contenido (como `--location-uri hosted`) y el formato/validación del documento de configuración.
- **Versión alojada (`HostedConfigurationVersion`):** Instantánea inmutable y numerada (`VersionNumber`) del contenido JSON/YAML almacenado directamente en AppConfig.
- **Estrategia de despliegue (`DeploymentStrategy`):** Regla que controla la velocidad de propagación y el tiempo de horneado (bake time) al publicar una versión de configuración en un entorno.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
# archivo: src/labs/modulo-25/tema-2-appconfig.sh — ejecutar con: bash tema-2-appconfig.sh
APP_ID=$(aws appconfig create-application --name demo-config --query 'Id' --output text)
ENV_ID=$(aws appconfig create-environment --application-id "$APP_ID" --name dev --query 'Id' --output text)
PROFILE_ID=$(aws appconfig create-configuration-profile --application-id "$APP_ID" \
  --name feature-flags --location-uri hosted --type AWS.Freeform --query 'Id' --output text)
aws appconfig create-hosted-configuration-version --application-id "$APP_ID" \
  --configuration-profile-id "$PROFILE_ID" --content '{"modo_mantenimiento": false}' --content-type application/json
```

```bash
APP_ID=$(aws appconfig create-application --name demo-config --query 'Id' --output text)
ENV_ID=$(aws appconfig create-environment --application-id "$APP_ID" --name dev --query 'Id' --output text)
PROFILE_ID=$(aws appconfig create-configuration-profile --application-id "$APP_ID" \
  --name feature-flags --location-uri hosted --type AWS.Freeform --query 'Id' --output text)
aws appconfig create-hosted-configuration-version --application-id "$APP_ID" \
  --configuration-profile-id "$PROFILE_ID" --content '{"modo_mantenimiento": false}' --content-type application/json
```

> **Trampa común:** Crear una nueva versión con `create-hosted-configuration-version` y esperar que la aplicación la reciba de inmediato sin haber ejecutado `start-deployment`, o guardar API keys y contraseñas en un perfil de AppConfig en texto plano.

#### Ejercicio verificable 2

Si creas la versión `2` de `feature-flags` con `{"modo_mantenimiento": true}` y la despliegas en `dev`, ¿qué ocurre con la versión `1` y por qué no deberías almacenar ahí la contraseña de PostgreSQL?

**Respuesta esperada:** La versión `1` permanece intacta e inmutable en AppConfig, permitiendo revertir inmediatamente desplegando de nuevo la versión `1`. No deben guardarse contraseñas porque AppConfig está pensado para configuración operativa en texto plano; los secretos pertenecen a Secrets Manager o Parameter Store cifrado.

</details>

### Tema 3: AppConfigData — el plano de datos que consume tu aplicación · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Recuperar por nombre los identificadores de aplicación, entorno y perfil de AppConfig sin depender de variables de otra sesión.
- Abrir una sesión de lectura en el plano de datos con `aws appconfigdata start-configuration-session` y consumir la configuración vigente con `get-latest-configuration`.
- Manejar correctamente la rotación del token de sesión y una respuesta de cuerpo vacío cuando la configuración no ha cambiado.

Prerrequisitos: Tema 2 de este módulo.

**Problema real:** Un consumidor de `AppConfigData` sobrescribe su configuración en memoria con el cuerpo devuelto por cada llamada a `GetLatestConfiguration`; en la segunda consulta sin cambios, la API devuelve cuerpo vacío para ahorrar ancho de banda y la aplicación borra todos sus feature flags en caliente.

**Modelo mental:** `AppConfigData` funciona como un cursor de lectura incremental: abres una sesión una sola vez (`StartConfigurationSession`) y en cada polling entregas el último token recibido para obtener un nuevo token y, únicamente si hubo un despliegue nuevo, el payload actualizado.

#### LA ANALOGÍA
La sesión de AppConfigData entrega un token; cada consulta posterior con ese token devuelve solo lo que cambió desde la última vez, como suscribirte a las actualizaciones de un documento en vez de redescargarlo entero.

**Conceptos clave:** sesión de configuración, `GetLatestConfiguration`, token de configuración.

Mientras AppConfig es el plano de gestión que tú usas para definir y desplegar configuración, AppConfigData es el plano de datos que tu aplicación en ejecución usa para leerla: primero abre una sesión con `StartConfigurationSession` especificando la aplicación, entorno y perfil que le interesan, recibiendo un token inicial; luego, periódicamente, llama a `GetLatestConfiguration` con ese token, que devuelve el contenido de configuración más reciente (o una respuesta vacía si no cambió desde la última consulta, ahorrando ancho de banda) junto con un nuevo token para la siguiente consulta.

Este patrón de "sesión más polling eficiente" es exactamente lo que hace el SDK de AppConfig del lado del cliente para tu aplicación de forma transparente, y entender el flujo subyacente te ayuda a diagnosticar problemas de configuración que no se están actualizando cuando esperas que lo hagan.

**Analogía:** una sesión de AppConfigData es como suscribirte a las actualizaciones de un documento colaborativo: en vez de volver a descargar el documento completo cada vez que quieres saber si cambió, simplemente preguntas "¿hay algo nuevo desde la última vez que pregunté?" y solo recibes contenido cuando efectivamente cambió.

**¿Por qué es importante?** Separar explícitamente plano de gestión (quién despliega configuración) de plano de datos (cómo la consume la aplicación) es el mismo patrón arquitectónico que ya viste en otros servicios de AWS, y reconocerlo aquí refuerza esa intuición general.

**Practícalo tú:**

```bash

# archivo: src/labs/modulo-25/tema-3-appconfigdata.sh — ejecutar con: bash tema-3-appconfigdata.sh
# Los tres IDs se recuperan por nombre, no de la sesión de terminal del Tema 2.
APP_ID=$(aws appconfig list-applications --query "Items[?Name=='demo-config'].Id | [0]" --output text)
ENV_ID=$(aws appconfig list-environments --application-id "$APP_ID" --query "Items[?Name=='dev'].Id | [0]" --output text)
PROFILE_ID=$(aws appconfig list-configuration-profiles --application-id "$APP_ID" \
  --query "Items[?Name=='feature-flags'].Id | [0]" --output text)

TOKEN=$(aws appconfigdata start-configuration-session \
  --application-identifier "$APP_ID" --environment-identifier "$ENV_ID" \
  --configuration-profile-identifier "$PROFILE_ID" --query InitialConfigurationToken --output text)
aws appconfigdata get-latest-configuration --configuration-token "$TOKEN"
```

`--application-identifier`, `--environment-identifier` y `--configuration-profile-identifier` son los mismos tres IDs de siempre (aplicación, entorno, perfil), solo que con nombre de bandera distinto en esta API de plano de datos; `--configuration-token` es el token de sesión que te dice qué versión ya viste, para no volver a descargar contenido que no cambió. En resumen: `--application-identifier` es la bandera equivalente a `--application-id` en la API de plano de datos; `--environment-identifier` es la bandera equivalente a `--environment-id`; y `--configuration-profile-identifier` es la bandera equivalente a `--configuration-profile-id`.

**Resultado esperado:** tras desplegar la configuración del Tema 2, `get-latest-configuration` devuelve el JSON `{"modo_mantenimiento": false}` y un nuevo token para la siguiente consulta.

**Modifica esto:** vuelve a llamar `get-latest-configuration` inmediatamente con el nuevo token, sin que haya cambiado nada, y confirma que el contenido viene vacío — así ahorra ancho de banda cuando no hay novedades.

**Cuándo no usarlo:** no abras una sesión nueva en cada petición de tu aplicación; el patrón correcto es abrir una sesión una vez y reusar el token en cada consulta periódica.

**Cómo crece tu proyecto:** el servicio de seguimiento usa exactamente este flujo de sesión + polling para enterarse de cambios de configuración sin reiniciarse.

**Transferencia al proyecto integrador «Cloud local multi-nube»:** Haz que el consumidor consulte configuración usando el protocolo del plano de datos. Registra versión y renovación de la sesión sin interpretar una respuesta sin cambios como una configuración vacía.

#### Conceptos clave
- **AppConfigData:** API del plano de datos dedicada a que las aplicaciones en ejecución lean configuración desplegada con bajo overhead.
- **Token de configuración (`InitialConfigurationToken` / `NextPollConfigurationToken`):** Cursor de sesión que se rota en cada llamada a `GetLatestConfiguration` para identificar qué versión ya posee el cliente.
- **Respuesta vacía sin cambios:** Comportamiento estándar de `GetLatestConfiguration` cuando no hubo despliegues nuevos desde el último token; el cliente debe conservar en memoria su última configuración válida.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
# archivo: src/labs/modulo-25/tema-3-appconfigdata.sh — ejecutar con: bash tema-3-appconfigdata.sh
# Los tres IDs se recuperan por nombre, no de la sesión de terminal del Tema 2.
APP_ID=$(aws appconfig list-applications --query "Items[?Name=='demo-config'].Id | [0]" --output text)
ENV_ID=$(aws appconfig list-environments --application-id "$APP_ID" --query "Items[?Name=='dev'].Id | [0]" --output text)
PROFILE_ID=$(aws appconfig list-configuration-profiles --application-id "$APP_ID" \
  --query "Items[?Name=='feature-flags'].Id | [0]" --output text)

TOKEN=$(aws appconfigdata start-configuration-session \
  --application-identifier "$APP_ID" --environment-identifier "$ENV_ID" \
  --configuration-profile-identifier "$PROFILE_ID" --query InitialConfigurationToken --output text)
aws appconfigdata get-latest-configuration --configuration-token "$TOKEN"
```

```bash
mkdir ejemplo && cd ejemplo && floci start
```

```bash
TOKEN=$(aws appconfigdata start-configuration-session \
  --application-identifier "$APP_ID" --environment-identifier "$ENV_ID" \
  --configuration-profile-identifier "$PROFILE_ID" --query InitialConfigurationToken --output text)
aws appconfigdata get-latest-configuration --configuration-token "$TOKEN"
```

**Trampa común:** Reutilizar el `InitialConfigurationToken` una segunda vez en vez del nuevo token devuelto por `get-latest-configuration` (los tokens son de un solo uso), o abrir una sesión nueva en cada petición HTTP en lugar de mantener una sesión por instancia.

#### Ejercicio verificable 3

Si llamas a `get-latest-configuration` dos veces seguidas usando el token renovado sin haber hecho ningún despliegue intermedio, ¿qué contenido devuelve la segunda llamada y cómo debe reaccionar tu aplicación?

**Respuesta esperada:** La segunda llamada devuelve un cuerpo vacío junto con un nuevo token para la siguiente consulta. La aplicación no debe reemplazar su configuración con vacío: debe conservar en memoria la última configuración recibida y guardar el nuevo token para el próximo polling.

</details>

### Tema 4: AWS Backup — centralizar la política de respaldo de múltiples servicios · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Crear una bóveda de respaldo (`demo-boveda`), un plan diario con expresión cron (`demo-diario`) y una selección de recursos por ARN para DynamoDB.
- Explicar cómo AWS Backup centraliza la política de retención y programación de múltiples servicios (S3, RDS, DynamoDB, EFS, EBS) bajo un mismo esquema.
- Reconocer los límites de simulación de Floci (gestión de ciclo de vida del plano de control sin copia física de bytes de la tabla).

Prerrequisitos: Módulo 4 completo.

**Problema real:** Una organización configura snapshots manuales en RDS pero olvida activar respaldos para su nueva tabla DynamoDB `ShipmentEvents`; tras una migración fallida que borra registros, descubren que no existe ningún punto de recuperación disponible.

**Modelo mental:** AWS Backup desacopla tres piezas en cadena: la **bóveda** define dónde y bajo qué protección se guardan los puntos de recuperación, el **plan** define cuándo y cuánto tiempo se conservan, y la **selección** vincula qué ARNs concretos quedan cubiertos por ese plan.

#### LA ANALOGÍA
Una bóveda guarda los puntos de recuperación; un plan define cuándo y con qué frecuencia respaldar; una selección asigna recursos concretos (por ARN) a ese plan — una sola póliza en vez de varias independientes por servicio.

**Conceptos clave:** bóveda de respaldo, plan de respaldo, selección de recursos, punto de recuperación.

En lugar de configurar copias de seguridad servicio por servicio —snapshots de RDS por un lado, respaldos de DynamoDB por otro—, AWS Backup centraliza la política: una bóveda de respaldo (`CreateBackupVault`) es el contenedor donde se almacenan los puntos de recuperación; un plan de respaldo (`CreateBackupPlan`) define reglas de cuándo y con qué frecuencia respaldar (expresadas como una expresión cron), hacia qué bóveda, y con qué ventanas de tiempo permitidas; y una selección de recursos (`CreateBackupSelection`) asigna recursos específicos —identificados por ARN— a ese plan.

Además de los respaldos programados por el plan, puedes iniciar un respaldo bajo demanda con `StartBackupJob` apuntando directamente a un recurso y una bóveda. Floci soporta como tipos de recurso S3, RDS, DynamoDB, EFS, EC2, EBS, Aurora, DocumentDB, Neptune, FSx y máquinas virtuales genéricas — la misma lista amplia de AWS real, aunque la copia de seguridad en sí se simula: no se leen ni escriben datos reales de los recursos referenciados, solo se gestiona correctamente el ciclo de vida del trabajo y del punto de recuperación resultante.

**Analogía:** AWS Backup es como contratar un servicio único de seguros que cubre tu casa, tu auto y tu negocio con una sola póliza y un solo calendario de revisiones, en vez de gestionar tres pólizas independientes con tres aseguradoras distintas.

**¿Por qué es importante?** Centralizar la política de respaldo reduce drásticamente la probabilidad de que un servicio quede sin protección por descuido — un riesgo real y común en cuentas AWS que crecen orgánicamente sin una estrategia de respaldo unificada desde el principio.

**Practícalo tú:**

```bash

# archivo: src/labs/modulo-25/tema-4-backup-plan.sh — ejecutar con: bash tema-4-backup-plan.sh
aws backup create-backup-vault --backup-vault-name demo-boveda
PLAN_ID=$(aws backup create-backup-plan --backup-plan \
  '{"BackupPlanName":"demo-diario","Rules":[{"RuleName":"diario","TargetBackupVaultName":"demo-boveda","ScheduleExpression":"cron(0 12 * * ? *)"}]}' \
  --query 'BackupPlanId' --output text)
aws backup create-backup-selection --backup-plan-id "$PLAN_ID" --backup-selection \
  '{"SelectionName":"tablas-demo","IamRoleArn":"arn:aws:iam::000000000000:role/backup-role","Resources":["arn:aws:dynamodb:us-east-1:000000000000:table/demo-entregas"]}'
```

`--backup-vault-name` nombra la bóveda de destino; `--backup-plan` es el JSON con las reglas de cuándo respaldar (acá, una expresión cron diaria); `--backup-plan-id` (tomado de la respuesta anterior) identifica a qué plan asignarle la selección; `--backup-selection` es el JSON que dice qué recursos concretos (por ARN) protege ese plan.

**Resultado esperado:** la bóveda, el plan y la selección quedan creados y encadenados; `aws backup list-backup-plans` muestra `demo-diario` con su regla cron de las 12:00.

**Modifica esto:** intenta borrar `demo-boveda` con `delete-backup-vault` antes de tener ningún punto de recuperación — a diferencia del Tema 5, aquí sí debería funcionar porque todavía no hay puntos de recuperación que proteger.

**Cuándo no usarlo:** no confíes en la ejecución real de datos de este respaldo: Floci gestiona el ciclo de vida del trabajo, pero no lee ni escribe los datos reales de la tabla DynamoDB referenciada.

**Cómo crece tu proyecto:** este plan protege la tabla de entregas con un respaldo diario automático, sin que nadie tenga que ejecutarlo a mano.

**Transferencia al proyecto integrador «Cloud local multi-nube»:** Asigna retención y objetivos de recuperación a los datos de entregas. Selecciona los recursos cubiertos y demuestra una restauración de prueba; una política creada sin recuperación observada no cierra el incremento.

#### Conceptos clave
- **Bóveda de respaldo (`BackupVault`):** Contenedor lógico donde AWS Backup almacena, organiza y protege los puntos de recuperación generados.
- **Plan de respaldo (`BackupPlan`):** Política con una o más reglas que fijan frecuencia (`ScheduleExpression`), bóveda destino y ciclo de retención (`Lifecycle`).
- **Selección de respaldo (`BackupSelection`):** Asociación entre un plan de respaldo, un rol IAM y los ARNs (o etiquetas) de los recursos que deben protegerse.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
# archivo: src/labs/modulo-25/tema-4-backup-plan.sh — ejecutar con: bash tema-4-backup-plan.sh
aws backup create-backup-vault --backup-vault-name demo-boveda
PLAN_ID=$(aws backup create-backup-plan --backup-plan \
  '{"BackupPlanName":"demo-diario","Rules":[{"RuleName":"diario","TargetBackupVaultName":"demo-boveda","ScheduleExpression":"cron(0 12 * * ? *)"}]}' \
  --query 'BackupPlanId' --output text)
aws backup create-backup-selection --backup-plan-id "$PLAN_ID" --backup-selection \
  '{"SelectionName":"tablas-demo","IamRoleArn":"arn:aws:iam::000000000000:role/backup-role","Resources":["arn:aws:dynamodb:us-east-1:000000000000:table/demo-entregas"]}'
```

```bash
aws backup create-backup-vault --backup-vault-name demo-boveda
PLAN_ID=$(aws backup create-backup-plan --backup-plan \
  '{"BackupPlanName":"demo-diario","Rules":[{"RuleName":"diario","TargetBackupVaultName":"demo-boveda","ScheduleExpression":"cron(0 12 * * ? *)"}]}' \
  --query 'BackupPlanId' --output text)
aws backup create-backup-selection --backup-plan-id "$PLAN_ID" --backup-selection \
  '{"SelectionName":"shipment-events","IamRoleArn":"arn:aws:iam::000000000000:role/backup-role","Resources":["arn:aws:dynamodb:us-east-1:000000000000:table/ShipmentEvents"]}'
```

**Trampa común:** Crear la bóveda y el plan de respaldo pero omitir `create-backup-selection` (o escribir un ARN con región/cuenta equivocada), dejando el plan activo pero protegiendo cero recursos reales.

#### Ejercicio verificable 4

¿Cuál es la responsabilidad específica de `create-backup-vault`, `create-backup-plan` y `create-backup-selection` en el script, y por qué en este punto `delete-backup-vault` todavía permitiría borrar `demo-boveda`?

**Respuesta esperada:** La bóveda almacena los puntos de recuperación, el plan define la regla cron y destino, y la selección asocia el ARN de la tabla (`ShipmentEvents` / `demo-entregas`) al plan. `delete-backup-vault` aún funciona aquí porque todavía no se ha ejecutado ningún job que haya generado puntos de recuperación dentro de la bóveda.

</details>

### Tema 5: El ciclo de vida de un trabajo de respaldo · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Iniciar un respaldo bajo demanda con `aws backup start-backup-job` antes de una operación riesgosa sin esperar al cron diario.
- Seguir la máquina de estados del trabajo (`CREATED → RUNNING → COMPLETED`) con `describe-backup-job` y comprobar el incremento de `NumberOfRecoveryPoints` en la bóveda.
- Respetar el orden inverso de dependencias al limpiar selecciones, planes, puntos de recuperación y bóvedas.

Prerrequisitos: Tema 4 de este módulo.

**Problema real:** Un script de migración dispara `start-backup-job` y ejecuta inmediatamente `ALTER TABLE` sin esperar a que el job alcance `COMPLETED`; el respaldo falla a mitad de camino y la migración corrompe la tabla sin punto de retorno válido.

**Modelo mental:** Un job de respaldo es una máquina de estados asíncrona (`CREATED → RUNNING → COMPLETED`) cuya salida solo es confiable al llegar al estado terminal `COMPLETED`, momento en que el punto de recuperación queda protegido en la bóveda impidiendo borrados accidentales.

#### LA ANALOGÍA
El estado del job de respaldo es un semáforo (`CREATED → RUNNING → COMPLETED`) que te dice si ya es seguro continuar con la migración o si todavía hay que esperar.

**Conceptos clave:** `CREATED → RUNNING → COMPLETED`, punto de recuperación, `StopBackupJob`.

Un trabajo de respaldo iniciado con `StartBackupJob` transiciona automáticamente por estados: `CREATED` al iniciar, `RUNNING` aproximadamente un segundo después, y `COMPLETED` tras un retraso configurable (por defecto 3 segundos en Floci, ajustable con `FLOCI_SERVICES_BACKUP_JOB_COMPLETION_DELAY_SECONDS` para acelerar pruebas automatizadas). Al llegar a `COMPLETED`, se crea un punto de recuperación en la bóveda de destino, y el contador de puntos de recuperación de esa bóveda se incrementa — información que puedes auditar en cualquier momento con `DescribeBackupVault`.

Restricciones importantes a tener en cuenta: no puedes eliminar una bóveda que contiene puntos de recuperación (`DeleteBackupVault` falla con `InvalidRequestException`), ni un plan que todavía tiene selecciones activas asociadas — tienes que deshacer las dependencias en orden inverso a como las creaste, el mismo patrón de "no puedes borrar lo que todavía está en uso" que ya viste con grupos objetivo de ELB en el Módulo 22.

**Analogía:** el ciclo de vida de un trabajo de respaldo es como el proceso de un banco al procesar un depósito: primero se registra la solicitud (`CREATED`), luego se procesa activamente (`RUNNING`), y finalmente queda confirmado y disponible en tu cuenta (`COMPLETED`) — no puedes cerrar la cuenta bancaria mientras haya depósitos pendientes de procesar.

**¿Por qué es importante?** Entender que las restricciones de eliminación existen para prevenir pérdida accidental de datos de respaldo —no son limitaciones arbitrarias de la API— te ayuda a diseñar scripts de limpieza de infraestructura que respeten el orden correcto de dependencias.

**Practícalo tú:**

```bash

# archivo: src/labs/modulo-25/tema-5-ciclo-de-vida.sh — ejecutar con: bash tema-5-ciclo-de-vida.sh
JOB_ID=$(aws backup start-backup-job --backup-vault-name demo-boveda \
  --resource-arn arn:aws:dynamodb:us-east-1:000000000000:table/demo-entregas \
  --iam-role-arn arn:aws:iam::000000000000:role/backup-role --query 'BackupJobId' --output text)
sleep 4
aws backup describe-backup-job --backup-job-id "$JOB_ID" --query 'State'
aws backup describe-backup-vault --backup-vault-name demo-boveda --query 'NumberOfRecoveryPoints'
```

`--resource-arn` es el recurso puntual a respaldar (fuera de la programación del plan, "ahora mismo"); `--iam-role-arn` es el rol con el que Backup accede a ese recurso; `--backup-job-id` (tomado de la respuesta) identifica este trabajo específico para consultar su estado después.

**Resultado esperado:** el trabajo pasa de `CREATED` a `RUNNING` y, tras ~3 segundos, a `COMPLETED`; `NumberOfRecoveryPoints` en la bóveda aumenta en uno.

**Modifica esto:** intenta ahora sí borrar `demo-boveda` con `delete-backup-vault` y confirma el error `InvalidRequestException` — a diferencia del Tema 4, ahora la bóveda sí tiene un punto de recuperación que la protege de eliminación.

**Cuándo no usarlo:** no uses `StopBackupJob` esperando poder reanudar después; detener un trabajo lo cancela por completo, no lo pausa.

**Cómo crece tu proyecto:** este es el trabajo bajo demanda que ejecutarías antes de una migración riesgosa de la tabla de entregas, sin esperar al cron programado.

---

**Transferencia al proyecto integrador «Cloud local multi-nube»:** Sigue un trabajo de respaldo desde solicitud hasta estado terminal. Simula o registra un fallo y comprueba que la automatización no anuncia éxito mientras el trabajo continúe pendiente.

#### Conceptos clave
- **Backup Job (`StartBackupJob`):** Ejecución puntual de copia de seguridad que transiciona por `CREATED`, `RUNNING` y un estado terminal (`COMPLETED`, `FAILED` o `ABORTED`).
- **Punto de recuperación (`RecoveryPoint`):** Instantánea registrada en la bóveda al completarse un job; su presencia impide eliminar la bóveda accidentalmente.
- **`StopBackupJob`:** Operación que cancela definitivamente un trabajo en curso (no lo pausa ni permite reanudarlo).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
# archivo: src/labs/modulo-25/tema-5-ciclo-de-vida.sh — ejecutar con: bash tema-5-ciclo-de-vida.sh
JOB_ID=$(aws backup start-backup-job --backup-vault-name demo-boveda \
  --resource-arn arn:aws:dynamodb:us-east-1:000000000000:table/demo-entregas \
  --iam-role-arn arn:aws:iam::000000000000:role/backup-role --query 'BackupJobId' --output text)
sleep 4
aws backup describe-backup-job --backup-job-id "$JOB_ID" --query 'State'
aws backup describe-backup-vault --backup-vault-name demo-boveda --query 'NumberOfRecoveryPoints'
```

```bash
mkdir ejemplo && cd ejemplo && floci start
```

```bash
JOB_ID=$(aws backup start-backup-job --backup-vault-name demo-boveda \
  --resource-arn arn:aws:dynamodb:us-east-1:000000000000:table/ShipmentEvents \
  --iam-role-arn arn:aws:iam::000000000000:role/backup-role --query 'BackupJobId' --output text)
sleep 4
aws backup describe-backup-job --backup-job-id "$JOB_ID" --query 'State'
```

**Trampa común:** Considerar que el código de salida `0` de `start-backup-job` significa que la copia ya terminó, o intentar borrar una bóveda con puntos de recuperación sin eliminar antes los puntos (lo que devuelve `InvalidRequestException`).

#### Ejercicio verificable 5

¿Por qué debes comprobar que `describe-backup-job` devuelve `COMPLETED` antes de iniciar una migración destructiva, y qué error devuelve `delete-backup-vault` sobre `demo-boveda` una vez que `NumberOfRecoveryPoints` es mayor que 0?

**Respuesta esperada:** Porque `start-backup-job` solo confirma que la solicitud fue aceptada (`CREATED`), no que la copia haya concluido sin errores. Una vez creado al menos un punto de recuperación, `delete-backup-vault` falla con `InvalidRequestException` para evitar la pérdida accidental de respaldos.

</details>

#### Laboratorio 25.1 y 25.2 — AppConfig dinámico y plan de respaldo para DynamoDB

Publica un feature flag validado mediante JSON Schema en AppConfig y asocia una regla de AWS Backup con retención explícita para la tabla `Envios`:

```bash
aws appconfigdata start-configuration-session \
  --application-identifier rutaflow --environment-identifier prod --configuration-profile-identifier flags

aws backup create-backup-plan --backup-plan \
  '{"BackupPlanName":"plan-envios-diario","Rules":[{"RuleName":"diario","TargetBackupVaultName":"Default","ScheduleExpression":"cron(0 5 * * ? *)","Lifecycle":{"DeleteAfterDays":14}}]}'
```

### Tema 6: Simulacro de restauración: comprobar contenido, no solo la existencia del backup · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Ejecutar un simulacro de restauración en un destino aislado (`restaurado.json`) sin sobrescribir los datos activos.
- Verificar la integridad bit a bit mediante un hash criptográfico SHA-256 (`shasum -a 256`) y la integridad estructural con `jq`.
- Comprobar que cualquier alteración o truncamiento de la copia (`[]`) es detectada automáticamente por el script de verificación.

Prerrequisitos: archivos, JSON, terminal y `jq`. Es un ejemplo independiente local desde una carpeta vacía; no necesita credenciales ni servicios cloud.

**Problema real:** Un equipo confía durante meses en alertas verdes de «backup completado»; el día que necesita restaurar producción descubre que el cron llevaba semanas exportando un archivo JSON vacío (`[]`) debido a un error de permisos silenciado.

**Modelo mental:** Un respaldo no verificado es solo una hipótesis: restaurar siempre en un destino separado y validar dos niveles —huella criptográfica (integridad exacta) y consultas de negocio (`jq`, validez semántica)— convierte una copia en una garantía real de recuperación.

#### Conceptos clave
- **Simulacro de restauración:** Prueba periódica en la que una copia de seguridad se restaura en un entorno o ruta aislada para confirmar que los datos son recuperables y útiles.
- **Huella SHA-256 (`shasum -a 256`):** Resumen criptográfico determinista de un archivo; cualquier cambio de un solo byte produce un hash distinto, delatando corrupción o truncamiento.
- **Destino separado:** Ruta o base de datos temporal usada durante la prueba de restauración para evitar sobrescribir o dañar los datos activos de producción.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir simulacro-backup
cd simulacro-backup
```

Crea `restaurar.sh`. `shasum -a 256` calcula la huella del archivo y `jq` comprueba la estructura:

```bash
#!/usr/bin/env bash
# restaurar.sh — restaura en un destino separado y verifica con un hash que la copia no cambió
set -euo pipefail
hash() { shasum -a 256 "$1" | cut -d' ' -f1; }

echo '[{"id": "ENV-42", "estado": "creado"}]' > envios.json
cp -p envios.json envios.backup.json
esperado=$(hash envios.json)

# El destino separado evita sobrescribir datos activos.
cp -p envios.backup.json restaurado.json
[[ $(hash restaurado.json) == "$esperado" ]] || { echo "fallo: el hash no coincide"; exit 1; }
[[ $(jq -r '.[0] | "\(.id) \(.estado)"' restaurado.json) == "ENV-42 creado" ]] || { echo "fallo: estructura distinta"; exit 1; }
echo "Contenido y estructura recuperados: ENV-42"

# También comprobamos que una copia alterada se detecta.
echo '[]' > envios.backup.json
[[ $(hash envios.backup.json) != "$esperado" ]] && echo "Corrupción detectada"
```

```bash
chmod +x restaurar.sh
./restaurar.sh
```

```text
Contenido y estructura recuperados: ENV-42
Corrupción detectada
```

**Trampa común:** Probar la restauración sobrescribiendo directamente el archivo o la base de datos de producción en lugar de usar un destino separado, o validar solo que el archivo existe y no está vacío (`-s`) sin comprobar su hash ni su contenido estructurado.

#### Ejercicio verificable 6

En `restaurar.sh`, ¿por qué el script copia `envios.backup.json` hacia `restaurado.json` en vez de sobrescribir `envios.json`, y qué comprueba cada una de las dos verificaciones (`shasum -a 256` y `jq`)?

**Respuesta esperada:** Usar `restaurado.json` como destino separado impide sobrescribir o dañar los datos activos durante la prueba. `shasum -a 256` verifica integridad exacta bit a bit frente a corrupción o truncamiento (`[]`), mientras `jq` confirma que la estructura JSON y los campos de negocio (`ENV-42 creado`) siguen siendo legibles y válidos.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **AWS Config — rastrear reglas sobre tus recursos**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Gobierno, configuración y continuidad — AWS Config, AppConfig y Backup** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un bucket de almacenamiento o base de datos se crea con acceso público (`0.0.0.0/0`) durante pruebas y nunca se restringe a la subred privada.

#### Procedimiento recomendado antes de programar (Gobierno, configuración y continuidad — AWS Config, AppConfig y Backup)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Gobierno, configuración y continuidad — AWS Config, AppConfig y Backup** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Gobierno, configuración y continuidad — AWS Config, AppConfig y Backup** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Gobierno, configuración y continuidad — AWS Config, AppConfig y Backup** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Gobierno, configuración y continuidad — AWS Config, AppConfig y Backup** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Gobierno, configuración y continuidad — AWS Config, AppConfig y Backup** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Gobierno, configuración y continuidad — AWS Config, AppConfig y Backup** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 26](/curso/cloud/26) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 28](/curso/cloud/28).
