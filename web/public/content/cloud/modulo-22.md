# Módulo 22: APIs GraphQL con AppSync y correo transaccional con SES

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **APIs GraphQL con AppSync y correo transaccional con SES**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **AppSync — APIs GraphQL gestionadas**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **APIs GraphQL con AppSync y correo transaccional con SES**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La arquitectura en la nube se apoya en el modelo de **responsabilidad compartida**, elasticidad bajo demanda, aislamiento de redes (VPC, subredes públicas/privadas) y control de identidad bajo el principio de **mínimo privilegio (IAM)**. Cada decisión técnica impacta directamente en disponibilidad, superficie de ataque y costo operativo. En este módulo aplicas exactamente ese principio al trabajar con **APIs GraphQL con AppSync y correo transaccional con SES**.

**Ficha conceptual (las 5 preguntas clave para APIs GraphQL con AppSync y correo transaccional con SES):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **APIs GraphQL con AppSync y correo transaccional con SES** dentro de `cloud`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **APIs GraphQL con AppSync y correo transaccional con SES** en proyectos de cloud. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `cloud`. |
| **Por qué se aplica aquí** | Porque dominar **APIs GraphQL con AppSync y correo transaccional con SES** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **APIs GraphQL con AppSync y correo transaccional con SES**. |


### Tema 1: AppSync — APIs GraphQL gestionadas · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: definir, publicar y verificar por introspección una API GraphQL gestionada en AWS AppSync desde cero. Prerrequisitos: Node.js y Docker; verifica `node --version`.

**Problema real:** En aplicaciones web y móviles donde distintas pantallas requieren combinaciones específicas de campos sin over-fetching ni múltiples llamadas REST encadenadas, operar un servidor GraphQL propio obliga a mantener escalado, autenticación, validación de esquemas y caché por cuenta propia.

**Modelo mental:** AWS AppSync desacopla el **contrato tipado (Schema SDL)** de la **autenticación** (`API_KEY`, Cognito, IAM, OIDC) y de los **resolvers por campo**: primero registras la API y luego publicas el esquema de forma asíncrona esperando a que su estado pase a `SUCCESS` antes de exponer consultas.

#### Conceptos clave
- **Schema SDL (Schema Definition Language):** Lenguaje declarativo de GraphQL usado para definir tipos, `Query`, `Mutation` y argumentos aceptados por la API.
- **API_KEY Authentication:** Modo de autenticación de AppSync basado en claves con fecha de expiración explícita, útil para pruebas locales y APIs públicas controladas.
- **Introspection:** Capacidad nativa de GraphQL (y comando `get-introspection-schema`) para consultar el esquema publicado directamente desde la API viva.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Ejecutar comandos de creación de resolvers inmediatamente después de `start-schema-creation` sin validar que `get-schema-creation-status` haya alcanzado `SUCCESS`, o usar `file://` en lugar de `fileb://` en `--definition`, lo que falla al enviar el esquema como bytes en AWS CLI.
```bash
# archivo: src/labs/modulo-27/tema-1-appsync-api.sh — ejecutar con: bash tema-1-appsync-api.sh
API_ID=$(aws appsync create-graphql-api --name demo-api --authentication-type API_KEY --query 'graphqlApi.apiId' --output text)
printf 'type Query { estadoEntrega(guia: String!): String }
' > schema.graphql
aws appsync start-schema-creation --api-id "$API_ID" --definition fileb://schema.graphql
```

```bash
mkdir -p ejemplo-graphql/src && cd ejemplo-graphql
```

Crea el archivo `src/schema.graphql`:

```text
type Query {
  estadoEntrega(guia: String!): String
}
```

```bash
API_ID=$(aws appsync create-graphql-api --name demo-api-esquema --authentication-type API_KEY \
  --query 'graphqlApi.apiId' --output text)
aws appsync start-schema-creation --api-id "$API_ID" --definition fileb://src/schema.graphql
aws appsync get-schema-creation-status --api-id "$API_ID" --query status --output text
aws appsync get-introspection-schema --api-id "$API_ID" --format SDL esquema-publicado.graphql
grep estadoEntrega esquema-publicado.graphql
```

#### Ejercicio verificable 1
Lista las APIs GraphQL registradas en tu entorno y descarga el esquema de introspección en formato `JSON` para confirmar que el campo `estadoEntrega` existe bajo `Query`.

```bash
API_ID=$(aws appsync list-graphql-apis --query "graphqlApis[?name=='demo-api-esquema'].apiId | [0]" --output text)
aws appsync get-schema-creation-status --api-id "$API_ID"
aws appsync get-introspection-schema --api-id "$API_ID" --format JSON introspection.json
grep -o '"estadoEntrega"' introspection.json
```

**Respuesta esperada:** `get-schema-creation-status` devuelve `"status": "SUCCESS"` y `grep` imprime `"estadoEntrega"`, confirmando que el contrato GraphQL quedó publicado e inspeccionable.

</details>

### Tema 2: Fuentes de datos y resolvers · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: conectar el campo `estadoEntrega` de `demo-api` (Tema 1) a un data source local de tipo `NONE` mediante un resolver, desacoplando el contrato GraphQL antes de tener lista la tabla DynamoDB real detrás. Prerrequisitos: Tema 1 de este módulo.

**Problema real:** Los equipos de frontend suelen quedar bloqueados mientras backend termina las tablas DynamoDB o los microservicios, o acaban filtrando detalles físicos de almacenamiento en la API pública por falta de una capa de resolución intermedia.

**Modelo mental:** En AppSync, cada campo del esquema GraphQL es independiente de su almacenamiento: un **Resolver** enlaza un par `(TypeName, FieldName)` con un **Data Source** (`AMAZON_DYNAMODB`, `AWS_LAMBDA`, `HTTP` o `NONE` para transformaciones y respuestas locales sin origen externo).

#### Conceptos clave
- **Data Source (`NONE`):** Origen de datos de AppSync que no llama a ningún servicio externo y permite devolver respuestas directas o mocks desde el resolver.
- **Resolver:** Pieza asociada a un campo (`Query.estadoEntrega`) que traduce la petición GraphQL al formato del data source y formatea la respuesta.
- **API Key:** Credencial asociada a la API AppSync que debe enviarse en la cabecera `x-api-key` para autorizar consultas en modo `API_KEY`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Crear el resolver con un `--type-name` o `--field-name` que no respeta exactamente la capitalización del esquema SDL (`Query` / `estadoEntrega`), o reutilizar una API Key vencida (en AWS real caducan a los 7 días por defecto), provocando errores `401 Unauthorized`.
```bash
# archivo: src/labs/modulo-27/tema-2-resolver-local.sh — ejecutar con: bash tema-2-resolver-local.sh
# El apiId se recupera por nombre, no de la sesión de terminal del Tema 1.
API_ID=$(aws appsync list-graphql-apis --query "graphqlApis[?name=='demo-api'].apiId | [0]" --output text)
aws appsync create-data-source --api-id "$API_ID" --name origen-local --type NONE
aws appsync create-resolver --api-id "$API_ID" --type-name Query --field-name estadoEntrega \
  --data-source-name origen-local
aws appsync create-api-key --api-id "$API_ID" --description "clave de prueba"
```

```bash
API_ID=$(aws appsync list-graphql-apis --query "graphqlApis[?name=='demo-api'].apiId | [0]" --output text)
aws appsync create-data-source --api-id "$API_ID" --name origen-local --type NONE
aws appsync create-resolver --api-id "$API_ID" --type-name Query --field-name estadoEntrega \
  --data-source-name origen-local
```

#### Ejercicio verificable 2
Verifica mediante CLI que el data source `origen-local`, el resolver sobre `Query.estadoEntrega` y la API Key creada quedaron correctamente enlazados a `demo-api`.

```bash
API_ID=$(aws appsync list-graphql-apis --query "graphqlApis[?name=='demo-api'].apiId | [0]" --output text)
aws appsync list-data-sources --api-id "$API_ID" --query 'dataSources[].{Nombre:name,Tipo:type}'
aws appsync list-resolvers --api-id "$API_ID" --type-name Query --query 'resolvers[].{Campo:fieldName,Origen:dataSourceName}'
aws appsync list-api-keys --api-id "$API_ID" --query 'apiKeys[].{Id:id,Desc:description}'
```

**Respuesta esperada:** `list-data-sources` devuelve `Nombre: "origen-local"` con `Tipo: "NONE"`, `list-resolvers` muestra `Campo: "estadoEntrega"` vinculado a `Origen: "origen-local"`, y `list-api-keys` lista al menos una clave con descripción `"clave de prueba"`.

</details>

### Tema 3: SES — identidades, envío y plantillas · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: crear y utilizar la plantilla transaccional real de Amazon SES con la que RutaFlow notifica por correo cuando un paquete se marca entregado. Prerrequisitos: Módulo 20 (ya viste SMS vía Bedrock; esto es el equivalente por correo).

**Problema real:** Enviar notificaciones transaccionales concatenando cadenas HTML dentro del código de negocio o usando servidores SMTP sin verificación de identidad provoca plantillas inconsistentes, errores de escape, fallos ante cambios de diseño y rechazos por falta de autorización del remitente.

**Modelo mental:** Amazon SES separa tres responsabilidades independientes: la **identidad verificada** (quién tiene permiso para enviar), la **plantilla almacenada** (estructura con marcadores `{{clave}}` versionada en el servicio) y la **llamada de envío** (`SendEmail` / `SendTemplatedEmail` compartiendo estado entre SES v1 y v2).

#### LA ANALOGÍA
Verificar una identidad es registrar quién puede enviar en nombre de ese remitente; una plantilla es un formato reutilizable con marcadores, no un string armado a mano en cada envío.

**Conceptos clave:** `VerifyEmailIdentity`, `SendEmail`, plantilla de correo, SES v1 vs v2.

Enviar correo transaccional desde una aplicación —confirmaciones de pedido, restablecimiento de contraseña, notificaciones— requiere primero verificar la identidad remitente: en AWS real, esto implica probar que controlas esa dirección o dominio (mediante un enlace de confirmación o un registro DNS); en Floci, `VerifyEmailIdentity` y `VerifyDomainIdentity` marcan la identidad como verificada de inmediato, sin ese flujo de validación real, para que puedas iterar rápido en desarrollo. A partir de ahí, `SendEmail` envía un correo estructurado con asunto y cuerpo de texto o HTML, `SendRawEmail` acepta un mensaje MIME completo para casos con adjuntos o estructura compleja, y `SendTemplatedEmail` resuelve una plantilla previamente creada con `CreateTemplate` contra los datos que le pases, útil cuando el mismo tipo de correo se envía con distintos valores miles de veces.

SES existe en dos versiones de API en Floci: la consulta clásica v1 (la que usan los comandos `aws ses ...`) y la REST JSON v2 (`aws sesv2 ...`), pero comparten el mismo estado subyacente — una identidad o plantilla creada con v1 es completamente visible y utilizable desde v2, y viceversa, así que puedes mezclar ambas superficies según lo que tu SDK o código existente use.

**Analogía:** verificar una identidad de correo es como validar tu remitente en un servicio postal antes de que acepten enviar cartas en tu nombre: en Floci ese trámite se aprueba al instante para que puedas concentrarte en probar el contenido y el flujo de tus correos, no el papeleo de verificación.

**¿Por qué es importante?** Practicar plantillas y envío estructurado desde el principio —en vez de concatenar strings de HTML manualmente en cada llamada— es el hábito que evita correos inconsistentes o rotos cuando tu aplicación crece y empieza a enviar decenas de tipos distintos de notificación.

**Practícalo tú:**

```bash

# archivo: src/labs/modulo-27/tema-3-ses-plantilla.sh — ejecutar con: bash tema-3-ses-plantilla.sh
aws ses verify-email-identity --email-address notificaciones@demo.example.com
aws ses create-template --template '{"TemplateName":"entrega-confirmada","SubjectPart":"Tu pedido {{guia}} fue entregado","TextPart":"Hola {{nombre}}, tu paquete {{guia}} llegó."}'
aws ses send-templated-email --source notificaciones@demo.example.com \
  --destination ToAddresses=success@simulator.amazonses.com \
  --template entrega-confirmada --template-data '{"guia":"RF-001","nombre":"Ana"}'
```

`--destination` (con `ToAddresses=...`) es a quién le llega el correo; `--template` elige qué plantilla usar de las ya creadas; `--template-data` es el JSON con los valores que rellenan los `{{marcadores}}` de esa plantilla (acá, la guía y el nombre). En resumen: `--email-address` es la bandera que fija qué dirección verificar como remitente, y `--destination` es la bandera que fija a quién le llega el correo.

**Resultado esperado:** la identidad queda verificada de inmediato; la plantilla se crea; `send-templated-email` devuelve un `MessageId` y el correo resuelto con los datos de Ana llega al buzón de inspección local.

**Modifica esto:** reenvía el mismo correo pero con `template-data` distinto (`{"guia":"RF-002","nombre":"Luis"}`) y confirma en el buzón de inspección que cada mensaje muestra su propio contenido resuelto, sin mezclarse.

**Cuándo no usarlo:** no uses `SendEmail` con strings concatenados a mano para el mismo tipo de correo que envías cientos de veces; ahí es exactamente donde una plantilla evita inconsistencias.

**Cómo crece tu proyecto:** esta plantilla es la que El proyecto usa para notificar automáticamente a cada cliente cuando su paquete se marca como entregado.

**Transferencia al proyecto integrador «Cloud local multi-nube»:** Prepara una plantilla de aviso de entrega con datos de prueba. Verifica identidad remitente, destinatario y escape de variables antes de habilitar envíos desde el flujo operativo.

#### Conceptos clave
- **Identidad verificada:** Dirección de correo o dominio validado en SES (vía enlace o DNS en AWS; inmediato en Floci) autorizado como remitente (`Source` / `From`).
- **Plantilla SES (`CreateTemplate`):** Recurso reutilizable con `SubjectPart`, `TextPart` y `HtmlPart` parametrizados mediante llaves dobles `{{variable}}`.
- **SES v1 vs v2:** Dos superficies de API (Query XML v1 y REST JSON v2) que operan sobre el mismo estado interno de identidades, plantillas y mensajes.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Intentar enviar un correo desde una dirección `--source` que no ha sido verificada previamente con `verify-email-identity` (rechazado con `MessageRejected`), u omitir alguna clave referenciada como `{{variable}}` dentro de `--template-data`, lo que en AWS SES genera un fallo silencioso de renderizado (`Rendering Failure`) sin entregar el mensaje.

```bash
# archivo: src/labs/modulo-27/tema-3-ses-plantilla.sh — ejecutar con: bash tema-3-ses-plantilla.sh
aws ses verify-email-identity --email-address notificaciones@demo.example.com
aws ses create-template --template '{"TemplateName":"entrega-confirmada","SubjectPart":"Tu pedido {{guia}} fue entregado","TextPart":"Hola {{nombre}}, tu paquete {{guia}} llegó."}'
aws ses send-templated-email --source notificaciones@demo.example.com \
  --destination ToAddresses=success@simulator.amazonses.com \
  --template entrega-confirmada --template-data '{"guia":"RF-001","nombre":"Ana"}'
```

```bash
aws ses verify-email-identity --email-address notificaciones@demo.example.com
aws ses create-template --template '{"TemplateName":"entrega-confirmada","SubjectPart":"Tu pedido {{guia}} fue entregado","TextPart":"Hola {{nombre}}, tu paquete {{guia}} llegó."}'
aws ses send-templated-email --source notificaciones@demo.example.com \
  --destination ToAddresses=success@simulator.amazonses.com \
  --template entrega-confirmada --template-data '{"guia":"RF-001","nombre":"Ana"}'
```

#### Ejercicio verificable 3
Lista las identidades y plantillas registradas en SES y envía un segundo correo usando la misma plantilla `entrega-confirmada` con los datos `{"guia":"RF-002","nombre":"Luis"}` para validar la parametrización.

```bash
aws ses list-identities --query 'Identities'
aws ses list-templates --query 'TemplatesMetadata[].Name'
aws ses send-templated-email --source notificaciones@demo.example.com \
  --destination ToAddresses=success@simulator.amazonses.com \
  --template entrega-confirmada --template-data '{"guia":"RF-002","nombre":"Luis"}'
```

**Respuesta esperada:** `list-identities` incluye `"notificaciones@demo.example.com"`, `list-templates` devuelve `["entrega-confirmada"]`, y `send-templated-email` devuelve un nuevo `"MessageId"` único distinto al del envío de Ana.

</details>

### Tema 4: El simulador de buzones y el punto de inspección local · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: provocar a propósito un rebote de correo controlado usando el simulador oficial de buzones de SES y comprobar el evento capturado en el punto de inspección local de Floci para probar el manejador de rebotes de RutaFlow. Prerrequisitos: Tema 3 de este módulo.

**Problema real:** Probar manejadores de rebotes (`bounce`) y quejas (`complaint`) enviando correos de prueba a direcciones inventadas (`falso@gmail.com`) genera rebotes reales hacia dominios externos, deteriora la reputación de envío y puede provocar la suspensión de la cuenta SES si la tasa de rebote supera el 5 %.

**Modelo mental:** SES ofrece direcciones reservadas del **Mailbox Simulator** (`success@`, `bounce@`, `complaint@simulator.amazonses.com`) que simulan comportamientos de entrega sin dañar métricas ni enviar tráfico real, mientras que Floci expone el buzón de inspección local en `http://localhost:4566/_aws/ses` para verificar remitentes, destinatarios y cuerpos renderizados en pruebas.

#### Conceptos clave
- **Mailbox Simulator:** Conjunto de direcciones reservadas de Amazon SES (`@simulator.amazonses.com`) destinadas a probar entregas exitosas, rebotes duros, listas de supresión y quejas sin penalización de reputación.
- **Bounce (Rebote):** Fallo de entrega devuelto por el servidor receptor; un hard bounce exige suprimir esa dirección para no seguir intentando envíos futuros.
- **Endpoint de inspección (`_aws/ses`):** Ruta HTTP local de Floci (`http://localhost:4566/_aws/ses`) que expone en JSON todos los correos capturados para verificación en tests.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Probar alertas de rebote con direcciones reales inexistentes en lugar de `bounce@simulator.amazonses.com` (poniendo en riesgo la cuota y reputación de producción), o consultar `http://localhost:4566/_aws/ses` esperando ver correos enviados sin haber verificado antes el remitente `--from`.

```bash
# archivo: src/labs/modulo-27/tema-4-simulador.sh — ejecutar con: bash tema-4-simulador.sh
aws ses send-email --from notificaciones@demo.example.com \
  --destination ToAddresses=bounce@simulator.amazonses.com \
  --message "Subject={Data=Prueba rebote},Body={Text={Data=Hola}}"
curl -s http://localhost:4566/_aws/ses | grep -o '"bounce@simulator.amazonses.com"'
```

```bash
mkdir ejemplo && cd ejemplo && floci start
```

```bash
aws ses send-email --from notificaciones@demo.example.com \
  --destination ToAddresses=bounce@simulator.amazonses.com \
  --message "Subject={Data=Prueba rebote},Body={Text={Data=Hola}}"
curl -s http://localhost:4566/_aws/ses | grep -o '"bounce@simulator.amazonses.com"'
```

#### Ejercicio verificable 4
Envía un segundo correo de prueba hacia la dirección simulada de queja (`complaint@simulator.amazonses.com`) y consulta `http://localhost:4566/_aws/ses` para confirmar que tanto `bounce` como `complaint` quedaron capturados en el punto de inspección local.

```bash
aws ses send-email --from notificaciones@demo.example.com \
  --destination ToAddresses=complaint@simulator.amazonses.com \
  --message "Subject={Data=Prueba queja},Body={Text={Data=Verificación de complaint}}"
curl -s http://localhost:4566/_aws/ses | grep -Eo '"(bounce|complaint)@simulator\.amazonses\.com"' | sort -u
```

**Respuesta esperada:** El filtro sobre la respuesta JSON de `http://localhost:4566/_aws/ses` imprime ambas líneas: `"bounce@simulator.amazonses.com"` y `"complaint@simulator.amazonses.com"`.

</details>

#### Laboratorio 27.1 y 27.2 — GraphQL con AppSync y simulación de rebotes en SES

Inspecciona el esquema GraphQL registrado y prueba la ruta de manejo de rebotes (`bounce`) usando las direcciones simuladas oficiales de SES antes de enviar correos reales:

```bash
aws appsync list-graphql-apis --query 'graphqlApis[].{Nombre:name,Id:apiId,Endpoint:uris.GRAPHQL}'

aws sesv2 send-email --from-email-address avisos@rutaflow.local \
  --destination '{"ToAddresses":["bounce@simulator.amazonses.com"]}' \
  --content '{"Simple":{"Subject":{"Data":"Prueba rebote"},"Body":{"Text":{"Data":"Verificación de cola de rebotes"}}}}'
```

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **AppSync — APIs GraphQL gestionadas**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **APIs GraphQL con AppSync y correo transaccional con SES** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Se otorga permiso `AdministratorAccess` (`*:*`) a una función o instancia cuando solo necesitaba leer un bucket concreto (violando mínimo privilegio).

#### Procedimiento recomendado antes de programar (APIs GraphQL con AppSync y correo transaccional con SES)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **APIs GraphQL con AppSync y correo transaccional con SES** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **APIs GraphQL con AppSync y correo transaccional con SES** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **APIs GraphQL con AppSync y correo transaccional con SES** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **APIs GraphQL con AppSync y correo transaccional con SES** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **APIs GraphQL con AppSync y correo transaccional con SES** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **APIs GraphQL con AppSync y correo transaccional con SES** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 21](/curso/cloud/21) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 23](/curso/cloud/23).
