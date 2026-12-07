# Módulo 11: APIs con API Gateway

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **APIs con API Gateway**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Qué es API Gateway y tipos de API — REST, HTTP, WebSocket**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **APIs con API Gateway**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La arquitectura en la nube se apoya en el modelo de **responsabilidad compartida**, elasticidad bajo demanda, aislamiento de redes (VPC, subredes públicas/privadas) y control de identidad bajo el principio de **mínimo privilegio (IAM)**. Cada decisión técnica impacta directamente en disponibilidad, superficie de ataque y costo operativo. En este módulo aplicas exactamente ese principio al trabajar con **APIs con API Gateway**.

**Ficha conceptual (las 5 preguntas clave para APIs con API Gateway):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **APIs con API Gateway** dentro de `cloud`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **APIs con API Gateway** en proyectos de cloud. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `cloud`. |
| **Por qué se aplica aquí** | Porque dominar **APIs con API Gateway** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **APIs con API Gateway**. |


### Tema 1: Qué es API Gateway y tipos de API — REST, HTTP, WebSocket · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: diferenciar APIs REST, HTTP y WebSocket en API Gateway y crear el contenedor inicial de la API REST para exponer `confirmar-entrega` como endpoint HTTP. Prerrequisitos: Módulo 5 completo.

**Problema real:** Elegir una API REST completa cuando solo necesitas un proxy HTTP ligero hacia Lambda o intentar hacer streaming bidireccional sobre REST en lugar de WebSocket dispara costos innecesarios o obliga a implementar *polling* ineficiente desde el cliente.

**Modelo mental:** API Gateway funciona como la puerta de entrada gestionada frente a tus backends: termina conexiones TLS, enruta peticiones por método y ruta, aplica límites de tráfico (*throttling*) y traduce peticiones web en eventos hacia Lambda u otros servicios.

#### Conceptos clave
- **REST API (v1):** Modalidad completa de API Gateway con soporte para modelos de validación JSON Schema, plantillas VTL, llaves de API y caché por stage.
- **HTTP API (v2):** Alternativa optimizada más económica y de menor latencia para integraciones proxy directas con Lambda o backends HTTP con autenticación JWT/OIDC.
- **WebSocket API:** Canal bidireccional persistente basado en rutas de conexión (`$connect`, `$disconnect`, `$default`) para chats o notificaciones en tiempo real.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Confundir los comandos de `aws apigateway` (para REST API v1) con `aws apigatewayv2` (para HTTP y WebSocket APIs); los IDs generados no son intercambiables entre ambos CLI subcommands.

```
┌─────────────┐        ┌───────────────────────┐        ┌──────────────┐
│  Cliente HTTP  │ ────▶ │      API Gateway         │ ────▶ │   Lambda        │
│ (navegador,     │◀──── │  (REST / HTTP / WebSocket)│◀──── │  (tu backend)   │
│  app móvil, etc)│        └───────────────────────┘        └──────────────┘
└─────────────┘
   REST/HTTP: petición → respuesta, conexión termina
   WebSocket: conexión persistente, datos en ambas direcciones en cualquier momento
```

```bash
API_ID=$(aws apigateway create-rest-api --name "API RutaFlow" --query id --output text)
ROOT_ID=$(aws apigateway get-resources --rest-api-id "$API_ID" --query 'items[0].id' --output text)
echo "API_ID=$API_ID ROOT_ID=$ROOT_ID"
```

#### Ejercicio verificable 1
Lista las APIs REST registradas con `aws apigateway get-rest-apis --query "items[?id=='$API_ID'].{id:id,name:name}"` para confirmar el `API_ID` y el `ROOT_ID` obtenidos.

**Respuesta esperada:** La CLI devuelve un JSON con el `id` coincidente con `$API_ID` y `"name": "API RutaFlow"`, y `ROOT_ID` corresponde al recurso raíz `/`.

</details>

### Tema 2: Recursos, métodos y stages · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: estructurar recursos y métodos HTTP en API Gateway, crear el recurso `/entregas` con su método `POST` y comprender por qué API Gateway necesita permiso explícito en la política de recursos de Lambda para invocarla. Prerrequisitos: Tema 1 de este módulo.

**Problema real:** Configurar una integración entre API Gateway y Lambda olvidando agregar el permiso `lambda:InvokeFunction` para el principal `apigateway.amazonaws.com` hace que cada llamada HTTP del cliente falle con `500` o `403` por falta de autorización entre servicios.

**Modelo mental:** Una API REST se organiza como un árbol de rutas (recursos padre e hijo a partir de `ROOT_ID`) donde cada nodo soporta métodos HTTP (`GET`, `POST`, `PUT`, `DELETE`) y cada ruta desplegada exige tanto enrutamiento en API Gateway como permiso de invocación otorgado en el lado de la función Lambda.

#### Conceptos clave
- **Recurso (`create-resource`):** Segmento de ruta URL (por ejemplo `/entregas` o `{id}`) anidado bajo el recurso raíz `/` u otro recurso padre.
- **Método (`put-method`):** Verbo HTTP (`POST`, `GET`, etc.) habilitado sobre un recurso junto con su tipo de autorización (`NONE`, `AWS_IAM`, `COGNITO_USER_POOLS`).
- **Política basada en recursos (`add-permission`):** Regla adjunta directamente a la función Lambda que autoriza a un servicio específico (`apigateway.amazonaws.com`) y `source-arn` a invocarla.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Olvidar el método `OPTIONS` y las cabeceras `Access-Control-Allow-*` cuando un frontend web en navegador llama al endpoint (fallo CORS preflight), o definir mal el `source-arn` en `add-permission` bloqueando la invocación en otro stage o método.

```error-output
User: arn:aws:apigateway:us-east-1:000000000000:invoke-api is not authorized to perform: lambda:InvokeFunction on resource: arn:aws:lambda:us-east-1:000000000000:function:confirmar-entrega
```

```bash
# ❌ INCORRECTO: Integración sin permiso
aws apigateway put-integration --rest-api-id "$API_ID" --resource-id "$ENTREGAS_ID" \
  --http-method POST --type AWS_PROXY --integration-http-method POST \
  --uri arn:aws:apigateway:us-east-1:lambda:path/2015-03-31/functions/.../confirmar-entrega/invocations

# Ahora invocas POST /entregas → 403 Forbidden (sin permiso)

# ✅ CORRECTO: Agregar permiso PRIMERO
aws lambda add-permission --function-name confirmar-entrega \
  --statement-id apigw-entregas \
  --action lambda:InvokeFunction \
  --principal apigateway.amazonaws.com \
  --source-arn "arn:aws:execute-api:us-east-1:000000000000:$API_ID/*/POST/entregas"

# LUEGO de add-permission, la integración funciona
```

```bash
aws lambda get-policy --function-name confirmar-entrega
```

```
API: "Sistema de Tareas"
├── /tareas
│    ├── GET    → listar todas las tareas
│    └── POST   → crear una tarea nueva
└── /tareas/{id}
     ├── GET    → obtener una tarea específica
     ├── PUT    → actualizar una tarea específica
     └── DELETE → eliminar una tarea específica

Desplegado en stages:
  /dev/tareas   → apunta a Lambda de desarrollo
  /prod/tareas  → apunta a Lambda de producción
```

```bash
ENTREGAS_ID=$(aws apigateway create-resource --rest-api-id "$API_ID" --parent-id "$ROOT_ID" --path-part entregas --query id --output text)
aws apigateway put-method --rest-api-id "$API_ID" --resource-id "$ENTREGAS_ID" --http-method POST --authorization-type NONE
```

#### Ejercicio verificable 2
Inspecciona los recursos registrados en tu API con `aws apigateway get-resources --rest-api-id "$API_ID"` y verifica que `/entregas` tiene configurado `POST` con `aws apigateway get-method --rest-api-id "$API_ID" --resource-id "$ENTREGAS_ID" --http-method POST`.

**Respuesta esperada:** `get-resources` lista `/` y `/entregas` con su `id` coincidiendo con `$ENTREGAS_ID`, y `get-method` muestra `"httpMethod": "POST"` y `"authorizationType": "NONE"`.

</details>

### Tema 3: Integración con Lambda (proxy) · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

![App serverless: API Gateway invoca Lambda, que escribe en DynamoDB, mientras los estáticos salen de la CDN](content/figures/animados/serverless-aws.svg)

*Figura animada. La función solo existe, y se cobra, mientras atiende la petición.*

#### Objetivos
Al finalizar este tema podrás: conectar el método `POST /entregas` con `confirmar-entrega` mediante integración `AWS_PROXY` y otorgar el permiso `lambda:InvokeFunction` necesario en la política de la función. Prerrequisitos: Tema 2 de este módulo, Módulo 5 completo.

**Problema real:** Usar integración no-proxy (`AWS`) sin plantillas VTL o devolver un payload sin `statusCode` en integración `AWS_PROXY` rompe la respuesta HTTP con `502 Bad Gateway`, dificultando leer cabeceras, query params y cuerpo original desde Lambda.

**Modelo mental:** En `AWS_PROXY`, API Gateway actúa como un túnel transparente: empaqueta toda la petición HTTP (método, ruta, cabeceras, query string y `body` en bruto) dentro del `event` de Lambda, y espera exactamente `{ statusCode, headers, body }` de regreso para construir la respuesta HTTP al cliente.

#### CÓMO FUNCIONA
```mermaid
sequenceDiagram
  participant Cliente
  participant APIGW as API Gateway (Floci)
  participant Lambda as Función Lambda
  participant DynamoDB

  Cliente->>APIGW: GET /tareas
  APIGW->>Lambda: invoke (integración proxy, event = petición completa)
  Lambda->>DynamoDB: get-item / query
  DynamoDB-->>Lambda: item(s) encontrados
  Lambda-->>APIGW: {statusCode: 200, body: JSON}
  APIGW-->>Cliente: respuesta HTTP 200
```

1. **Reenvío íntegro por integración proxy:** Cuando el cliente envía `GET /tareas`, API Gateway en Floci empaqueta método, ruta, cabeceras, query params y cuerpo dentro de un único objeto `event` y se lo pasa directo a la función Lambda sin plantillas de mapeo intermedias.
2. **Consulta al almacenamiento:** La función Lambda lee el `event`, ejecuta `get-item` o `query` sobre DynamoDB y recibe los items encontrados.
3. **Respuesta HTTP controlada por Lambda:** Lambda devuelve un JSON con contrato estricto (`{ statusCode: 200, body: JSON }`) y API Gateway lo traduce literalmente a la respuesta HTTP 200 que recibe el cliente.

#### Conceptos clave
- **Integración `AWS_PROXY`:** Modo donde API Gateway reenvía el request HTTP íntegro a Lambda sin transformaciones VTL y delega en Lambda el código de estado y cabeceras de respuesta.
- **`integration-http-method POST`:** Método HTTP interno que API Gateway usa siempre al invocar el endpoint Invoke de AWS Lambda, sin importar si la ruta pública es `GET`, `PUT` o `POST`.
- **URI de invocación de Lambda:** Dirección ARN interna con formato `arn:aws:apigateway:<region>:lambda:path/2015-03-31/functions/<lambda-arn>/invocations`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Configurar `--integration-http-method GET` en una ruta pública `GET` hacia Lambda; la API de invocación de AWS Lambda siempre exige `POST`, así que cualquier otro valor falla al desplegar o invocar la integración.

```
Integración PROXY (AWS_PROXY):                Integración NO PROXY (AWS):
Petición HTTP completa                         Petición HTTP
      │                                              │
      ▼ (sin transformar)                            ▼ (plantilla VTL transforma)
event = { httpMethod, path,                     event = { solo los campos
          headers, body, ... }                          que la plantilla decida exponer }
      │                                              │
      ▼                                              ▼
Lambda debe devolver                            Lambda devuelve lo que sea,
{statusCode, headers, body}                     otra plantilla VTL lo transforma
```

```bash
aws apigateway put-integration --rest-api-id "$API_ID" --resource-id "$ENTREGAS_ID" --http-method POST \
  --type AWS_PROXY --integration-http-method POST \
  --uri arn:aws:apigateway:us-east-1:lambda:path/2015-03-31/functions/arn:aws:lambda:us-east-1:000000000000:function:confirmar-entrega/invocations
aws lambda add-permission --function-name confirmar-entrega --statement-id apigw-entregas \
  --action lambda:InvokeFunction --principal apigateway.amazonaws.com \
  --source-arn "arn:aws:execute-api:us-east-1:000000000000:$API_ID/*/POST/entregas"
```

#### Ejercicio verificable 3
Verifica la integración configurada con `aws apigateway get-integration --rest-api-id "$API_ID" --resource-id "$ENTREGAS_ID" --http-method POST` y confirma con `aws lambda get-policy --function-name confirmar-entrega` que el permiso `apigw-entregas` quedó registrado.

**Respuesta esperada:** `get-integration` muestra `"type": "AWS_PROXY"` y `"httpMethod": "POST"`, y `get-policy` incluye la sentencia `"Sid": "apigw-entregas"` para `apigateway.amazonaws.com`.

</details>

### Tema 4: Mapeo de entrada/salida y validación con modelos · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: definir un modelo JSON Schema en API Gateway, asociar un validador de cuerpo (`RequestValidator`) al método `POST /entregas` y rechazar peticiones malformadas en el borde antes de invocar y facturar Lambda. Prerrequisitos: Tema 3 de este módulo.

**Problema real:** Si un bug en un cliente o un escáner automatizado envía millones de peticiones sin campos obligatorios, dejar que todas lleguen hasta Lambda genera invocaciones inútiles, consumo de memoria y sobrecarga en logs y facturación.

**Modelo mental:** Los Modelos y `RequestValidator` convierten a API Gateway en un guardia de frontera: evalúa el esquema JSON declarado *antes* de llamar a la integración; si el cuerpo no cumple, responde `400 Bad Request` inmediatamente sin despertar la función Lambda.

#### Conceptos clave
- **Modelo (`create-model`):** Contrato JSON Schema Draft 04 asociado a un `Content-Type` que describe propiedades obligatorias y tipos permitidos del payload.
- **`RequestValidator`:** Componente de API Gateway que habilita la validación automática del cuerpo (`--validate-request-body`) y/o parámetros de ruta y query antes de la integración.
- **`--patch-operations`:** Sintaxis JSON Patch (`op=replace,path=...`) usada para enlazar el `requestValidatorId` y los `requestModels` sobre un método existente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Crear el modelo y el `RequestValidator` pero olvidar asociar ambos al método (`requestModels` + `requestValidatorId`) o no volver a ejecutar `create-deployment` después del cambio, haciendo que la API siga aceptando cuerpos inválidos.

```
Petición POST /tareas con cuerpo malformado
      │
      ▼
┌───────────────────────┐
│ API Gateway valida       │
│ contra el modelo JSON     │  ──▶ Si NO cumple: rechaza con 400,
│ Schema asociado al método │       Lambda nunca se invoca
└───────────────────────┘
      │  Si SÍ cumple
      ▼
   Invoca Lambda con el cuerpo ya validado estructuralmente
```

```bash
aws apigateway create-model --rest-api-id "$API_ID" --name EntregaModel --content-type application/json --schema \
  '{"$schema":"http://json-schema.org/draft-04/schema#","title":"EntregaModel","type":"object","required":["shipmentId","recipientPin"],"properties":{"shipmentId":{"type":"string"},"recipientPin":{"type":"string"}}}'
aws apigateway update-method --rest-api-id "$API_ID" --resource-id "$ENTREGAS_ID" --http-method POST \
  --patch-operations op=replace,path=/requestValidatorId,value="$(aws apigateway create-request-validator --rest-api-id "$API_ID" --name validar-body --validate-request-body --query id --output text)"
```

#### Ejercicio verificable 4
Vincula el modelo `EntregaModel` al método `POST` mediante `--patch-operations op=replace,path=/requestModels/application~1json,value=EntregaModel`, redespliega la API y verifica con `get-method` que `requestValidatorId` y `requestModels` están presentes.

**Respuesta esperada:** `aws apigateway get-method` muestra el `requestValidatorId` asignado y `"requestModels": { "application/json": "EntregaModel" }`.

</details>

### Tema 5: Despliegue y variables de stage · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: publicar una instantánea de tu API REST en un stage (`dev`), configurar variables de stage (como `lambdaAlias=produccion`) y verificar el flujo HTTP completo de extremo a extremo contra Floci. Prerrequisitos: Temas 1-4 de este módulo.

**Problema real:** Modificar rutas, validadores o integraciones en API Gateway y probar inmediatamente la URL publicada produce frustración porque el tráfico sigue viendo la versión anterior hasta que se crea un nuevo `Deployment` asociado al stage.

**Modelo mental:** Un stage (`dev`, `prod`) es un entorno publicado que apunta a una instantánea inmutable (`Deployment`) de la configuración de la API; sus *Stage Variables* funcionan como variables de entorno por etapa (por ejemplo para apuntar al alias de Lambda correspondiente) sin duplicar la definición de rutas.

#### Conceptos clave
- **Deployment (`create-deployment`):** Instantánea compilada de recursos, métodos e integraciones en un momento dado para hacerlos accesibles por red.
- **Stage (`dev`, `prod`):** Entorno nombrado con URL propia y métricas/límites independientes que apunta a un `Deployment` específico.
- **Variables de stage:** Pares clave-valor asociados al stage (`stageVariables.lambdaAlias`) que permiten parametrizar integraciones por entorno.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Editar un método o modelo y olvidar ejecutar `aws apigateway create-deployment --stage-name dev` de nuevo; en REST APIs los cambios quedan en borrador y nunca llegan al endpoint publicado sin un nuevo despliegue explícito.

```
Configuración actual (recursos, métodos, integraciones)
        │
        │  create-deployment --stage-name dev
        ▼
   Stage "dev" ahora refleja esta configuración
        │
   (sigues editando la configuración: nuevos cambios)
        │
        │  create-deployment --stage-name dev   ← hay que repetirlo
        ▼
   Stage "dev" refleja los nuevos cambios
```

```bash
aws apigateway create-deployment --rest-api-id "$API_ID" --stage-name dev
aws apigateway update-stage --rest-api-id "$API_ID" --stage-name dev \
  --patch-operations op=replace,path=/variables/lambdaAlias,value=produccion
curl -X POST "http://localhost:4566/restapis/$API_ID/dev/_user_request_/entregas" \
  -d '{"shipmentId":"env-4471","recipientPin":"837201"}'
```

#### Ejercicio verificable 5
Ejecuta `aws apigateway get-stage --rest-api-id "$API_ID" --stage-name dev` para comprobar la variable de stage y lanza dos peticiones `curl -i -X POST` con `-H "Content-Type: application/json"`: una válida y otra sin `recipientPin`.

**Respuesta esperada:** `get-stage` muestra `"variables": { "lambdaAlias": "produccion" }`, la petición válida responde HTTP `200` con `status: "delivered"` y la petición sin `recipientPin` responde HTTP `400`.

</details>

#### Laboratorio 6.1 — Construir y desplegar el endpoint HTTP

Expón la función Lambda tras un API Gateway HTTP API, crea la ruta `POST /entregas` y verifica los códigos `201` y `400` con `curl`:

```bash
API_ID=$(aws apigatewayv2 create-api --name rutaflow-http --protocol-type HTTP \
  --target arn:aws:lambda:us-east-1:000000000000:function:validar-envio \
  --query 'ApiId' --output text)
aws apigatewayv2 get-apis --query "Items[?ApiId=='$API_ID'].ApiEndpoint" --output text
curl -i -X POST "$AWS_ENDPOINT_URL/restapis/$API_ID/local/_user_request_/entregas" \
  -H "Content-Type: application/json" -d '{"envioId":"RF-601"}'
```

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Qué es API Gateway y tipos de API — REST, HTTP, WebSocket**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **APIs con API Gateway** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
No se configuran presupuestos ni alertas de facturación, y un bucle o recurso olvidado multiplica la factura mensual.

#### Procedimiento recomendado antes de programar (APIs con API Gateway)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **APIs con API Gateway** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **APIs con API Gateway** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **APIs con API Gateway** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **APIs con API Gateway** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **APIs con API Gateway** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **APIs con API Gateway** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 10](/curso/cloud/10) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 12](/curso/cloud/12).
