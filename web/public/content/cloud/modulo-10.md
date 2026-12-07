# Módulo 10: Serverless con Lambda

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Serverless con Lambda**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Qué es serverless — ventajas y desventajas**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Serverless con Lambda**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La arquitectura en la nube se apoya en el modelo de **responsabilidad compartida**, elasticidad bajo demanda, aislamiento de redes (VPC, subredes públicas/privadas) y control de identidad bajo el principio de **mínimo privilegio (IAM)**. Cada decisión técnica impacta directamente en disponibilidad, superficie de ataque y costo operativo. En este módulo aplicas exactamente ese principio al trabajar con **Serverless con Lambda**.

**Ficha conceptual (las 5 preguntas clave para Serverless con Lambda):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Serverless con Lambda** dentro de `cloud`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Serverless con Lambda** en proyectos de cloud. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `cloud`. |
| **Por qué se aplica aquí** | Porque dominar **Serverless con Lambda** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Serverless con Lambda**. |


### Tema 1: Qué es serverless — ventajas y desventajas · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Desplegar la función `confirmar-entrega` del proyecto integrador RutaFlow empaquetada correctamente en formato ZIP.
- Medir con `time` la diferencia real entre una primera invocación (cold start) y las invocaciones subsecuentes (warm start).
- Evaluar cuándo serverless con Lambda es ventajoso frente a servidores dedicados y cuándo conviene elegir runtimes compilados o concurrencia aprovisionada.

*Prerrequisitos: Módulo 1 (`floci start`, `eval $(floci env)`).*

**Problema real:** Un equipo de RutaFlow evalúa mover `api-rastreo` —un endpoint síncrono que los clientes consultan en vivo esperando respuestas menores a 100 ms— a Lambda en Node.js sin concurrencia aprovisionada. En horas valle, cada primera petición sufre un cold start de varios cientos de milisegundos, degradando la experiencia percibida.

**Modelo mental:** Serverless es como pedir un taxi bajo demanda en lugar de alquilar un coche las 24 horas: solo pagas por el tiempo exacto de viaje, pero el primer viaje después de un rato sin coches cerca tiene una pequeña espera de arranque (cold start) mientras llega el vehículo.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    RuntimeChoice["Runtime elegido"]
    RuntimeChoice -->|"Cold start <100ms<br/>Usuarios esperando"| Go["Go + Provisioned"]
    RuntimeChoice -->|"Cold start aceptable<br/>Eventos asíncrono"| NodeJS["Node.js (sin provisioned)"]
```

1. **Rama de baja latencia interactiva:** Cuando hay usuarios esperando una respuesta HTTP y el arranque en frío (*cold start*) debe mantenerse por debajo de 100 ms, combinar un runtime compilado ligero como Go con *Provisioned Concurrency* mantiene entornos precalentados listos al instante.
2. **Rama asíncrona orientada a eventos:** Cuando la función procesa colas SQS o eventos en segundo plano donde unos cientos de milisegundos de inicialización no afectan la experiencia, usar Node.js bajo demanda (sin *Provisioned*) maximiza el ahorro al escalar a cero.
3. **Causa y efecto en arquitectura:** Elegir el runtime y el aprovisionamiento según la sensibilidad a la latencia evita pagar por capacidad ociosa donde no hace falta, sin sacrificar velocidad en rutas críticas.

#### CUÁNDO NO USAR ESTO
Escenario: RutaFlow considera cambiar confirmar-entrega de Node.js a Go para reducir cold start en una nueva función: "api-rastreo" que usuarios llaman directamente (esperan &lt;100ms).

#### Conceptos clave
- **Serverless (FaaS):** Modelo de ejecución donde el proveedor aprovisiona, escala y cobra el cómputo únicamente durante la ejecución de cada función, sin capacidad reservada 24/7.
- **Cold start:** Latencia adicional de la primera invocación cuando Lambda debe inicializar un entorno de ejecución nuevo, cargar el runtime y evaluar el código fuera del handler.
- **Provisioned Concurrency:** Configuración que mantiene entornos de ejecución pre-inicializados para eliminar cold starts en rutas críticas sensibles a latencia, a cambio de un coste fijo base.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```error-output
{
  "errorMessage": "index.handler is undefined or not exported",
  "errorType": "Runtime.HandlerNotFound",
  "stackTrace": []
}
```

```bash
# ❌ INCORRECTO: ZIP vacío
zip funcion-vacio.zip
# Sin agregar index.js

aws lambda create-function --function-name confirmar-entrega \
  --runtime nodejs24.x \
  --handler index.handler \
  --zip-file fileb://funcion-vacio.zip \
  --role arn:aws:iam::000000000000:role/lambda-role

# create-function FUNCIONA (sin error)
# Pero invoke FALLA con Runtime.HandlerNotFound

aws lambda invoke --function-name confirmar-entrega salida.json
# → Runtime.HandlerNotFound en salida.json
```

```bash
# ✅ CORRECTO: Crear el archivo ANTES del ZIP
echo 'exports.handler = async () => ({ mensaje: "ok" });' > index.js
zip funcion.zip index.js
# Ahora sí la estructura es válida
```

```bash
   time aws lambda invoke --function-name confirmar-entrega ... salida.json
   ```

```mermaid
flowchart LR
    A["Servidor tradicional\nCapacidad reservada 24/7, coste fijo\naunque no haya tráfico"]
    B["Serverless (Lambda)\nSin capacidad reservada\nSe aprovisiona por invocación,\ncoste solo mientras se ejecuta"]
```

> **Trampa común:** Comprimir la carpeta contenedora en lugar del archivo `index.js` en la raíz del ZIP, o subir un ZIP vacío. `create-function` acepta el archivo sin validar el export y el fallo `Runtime.HandlerNotFound` solo aparece hasta el primer `invoke`.

#### Ejercicio verificable 1

Si `aws lambda create-function` termina con éxito para `confirmar-entrega`, pero al ejecutar `aws lambda invoke` aparece `Runtime.HandlerNotFound` con `index.handler is undefined or not exported`, ¿cuál es la causa más probable y cómo la verificas en el ZIP?

**Respuesta esperada:** El archivo `index.js` no está en la raíz del ZIP (o el ZIP está vacío, o no exporta `handler` como `exports.handler`). Se verifica listando el contenido del paquete con `unzip -l funcion.zip` para confirmar que `index.js` aparece en la raíz y exporta `handler`.

</details>

### Tema 2: Estructura de una función Lambda · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Implementar el handler `exports.handler = async (event) => { ... }` de `confirmar-entrega` para validar el contrato `shipmentId` + `recipientPin` (6 dígitos).
- Distinguir la función de `event` (datos de negocio de la invocación) frente a `context` (metadatos de ejecución) y el carácter efímero de la memoria en Lambda.
- Validar localmente la lógica del handler con pruebas unitarias en Jest antes de empaquetar y desplegar con `update-function-code`.

*Prerrequisitos: Tema 1 de este módulo.*

**Problema real:** Un desarrollador guarda en una variable global en memoria un mapa de entregas recién confirmadas asumiendo que sobrevivirá entre peticiones. Cuando Lambda escala a múltiples instancias o recicla el contenedor, las invocaciones siguientes pierden ese estado de forma aleatoria y producen errores difíciles de reproducir.

**Modelo mental:** Una función Lambda es una función pura con efecto controlado: recibe un `event`, consulta metadatos en `context` si los necesita y devuelve un resultado; cualquier estado que deba sobrevivir más allá de esa ejecución debe persistirse fuera (DynamoDB, S3, RDS).

#### Conceptos clave
- **Handler:** Punto de entrada exportado (ej. `index.handler`) que el runtime de Lambda invoca cada vez que llega una petición o evento.
- **Event:** Objeto JSON deserializado que contiene los datos de negocio específicos de la invocación actual (por ejemplo, `shipmentId` y `recipientPin`).
- **Ejecución sin estado (stateless):** Principio por el cual una función Lambda no debe depender de variables en memoria local entre invocaciones, ya que los entornos pueden crearse, escalarse o destruirse en cualquier momento.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
npm init -y
npm install --save-dev jest
```

Crea el archivo `index.test.js`:

```js
const { handler } = require('./index');

describe('confirmar-entrega handler', () => {
  test('acepta shipmentId + PIN válido de 6 dígitos', async () => {
    const result = await handler({
      shipmentId: 'env-4471',
      recipientPin: '837201'
    });
    expect(result.shipmentId).toBe('env-4471');
    expect(result.status).toBe('delivered');
  });

  test('rechaza PIN corto (< 6 dígitos)', async () => {
    const promise = handler({
      shipmentId: 'env-4471',
      recipientPin: '1234'
    });
    await expect(promise).rejects.toThrow('comando de entrega inválido');
  });

  test('rechaza shipmentId faltante', async () => {
    const promise = handler({
      recipientPin: '837201'
    });
    await expect(promise).rejects.toThrow('comando de entrega inválido');
  });

  test('rechaza PIN no-numérico', async () => {
    const promise = handler({
      shipmentId: 'env-4471',
      recipientPin: 'abcdef'
    });
    await expect(promise).rejects.toThrow('comando de entrega inválido');
  });
});
```

```bash
# Ejecuta las pruebas
npm test

# Resultado esperado:
# PASS  ./index.test.js
#   confirmar-entrega handler
#     ✓ acepta shipmentId + PIN válido de 6 dígitos (5ms)
#     ✓ rechaza PIN corto (2ms)
#     ✓ rechaza shipmentId faltante (1ms)
#     ✓ rechaza PIN no-numérico (1ms)
# 
# Test Suites: 1 passed, 1 total
# Tests:       4 passed, 4 total
```

```bash
aws lambda invoke --function-name confirmar-entrega \
  --payload '{"shipmentId":"env-4471","recipientPin":"1234"}' \
  --cli-binary-format raw-in-base64-out salida.json

cat salida.json
# {"errorType":"TypeError","errorMessage":"comando de entrega inválido"}

# Pero también en CloudWatch:
# [ERROR] TypeError: comando de entrega inválido
#     at Runtime.exports.handler (/var/task/index.js:7:5)
```

```
Invocación de una Lambda
┌──────────────────────────────────────────────┐
│  handler(event, context)                        │
│    event:   datos de negocio de ESTA invocación   │
│    context: metadatos de ESTA ejecución            │
│                                                    │
│  return { ... }  ← se devuelve al invocador        │
│                                                    │
│  (nada garantiza que una variable en memoria        │
│   sobreviva hasta la siguiente invocación)          │
└──────────────────────────────────────────────┘
```

Crea el archivo `index.js`:

```js
exports.handler = async (event) => {
  if (!event.shipmentId || !/^\d{6}$/.test(event.recipientPin)) {
    throw new TypeError('comando de entrega inválido');
  }
  return { shipmentId: event.shipmentId, status: 'delivered' };
};
```

```bash
zip funcion.zip index.js
aws lambda update-function-code --function-name confirmar-entrega --zip-file fileb://funcion.zip
aws lambda invoke --function-name confirmar-entrega --payload '{"shipmentId":"env-4471","recipientPin":"837201"}' \
  --cli-binary-format raw-in-base64-out salida.json && cat salida.json
```

> **Trampa común:** Olvidar re-empaquetar `funcion.zip` y ejecutar `aws lambda update-function-code` después de editar `index.js`, o pasar `--payload` sin `--cli-binary-format raw-in-base64-out` en AWS CLI v2. En el primer caso pruebas código viejo; en el segundo, el CLI rechaza el JSON plano.

#### Ejercicio verificable 2

¿Qué devuelve `confirmar-entrega` cuando se invoca con `{"shipmentId":"env-4471","recipientPin":"1234"}` frente a `{"shipmentId":"env-4471","recipientPin":"837201"}`, y por qué las pruebas con Jest ahorran tiempo antes de ejecutar `update-function-code`?

**Respuesta esperada:** Con `"1234"` lanza un `TypeError` (`{"errorType":"TypeError","errorMessage":"comando de entrega inválido"}`) porque el PIN no cumple `/^\d{6}$/`; con `"837201"` devuelve `{"shipmentId":"env-4471","status":"delivered"}`. Ejecutar Jest valida los cuatro casos en milisegundos sin necesidad de comprimir el ZIP ni redesplegar la Lambda en cada cambio.

</details>

### Tema 3: Runtimes — Node.js, Python, Java, Go · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Explicar cómo el runtime de Lambda traduce eventos entrantes al lenguaje elegido y ejecuta tu handler.
- Integrar una dependencia real (`@aws-sdk/client-dynamodb`) en `confirmar-entrega` para persistir entregas en la tabla `ShipmentEvents`.
- Empaquetar correctamente `index.js` junto con `node_modules/` en el ZIP de despliegue y diferenciar errores de cliente (4xx) frente a fallos de infraestructura (5xx).

*Prerrequisitos: Tema 2 de este módulo.*

**Problema real:** Un desarrollador prueba su handler en local donde `@aws-sdk/client-dynamodb` está instalado globalmente o en un directorio padre, pero al desplegar solo comprime `index.js` sin `node_modules/`. Al llegar tráfico en producción, todas las invocaciones explotan con `Cannot find module '@aws-sdk/client-dynamodb'`.

**Modelo mental:** El runtime de Lambda te da el intérprete del lenguaje (Node.js, Python, Java, Go) y el puente de eventos, pero tu ZIP es la maleta autocontenida que debe llevar tu código y cualquier librería externa que necesite para correr en un contenedor aislado.

#### Conceptos clave
- **Runtime de Lambda:** Entorno de ejecución gestionado específico de un lenguaje y versión (ej. `nodejs24.x`, `python3.12`) que recibe eventos, invoca tu handler y serializa la respuesta.
- **Deployment package (ZIP):** Archivo comprimido autocontenido que incluye el código del handler y sus dependencias (`node_modules/` en Node.js) en la estructura esperada por el runtime.
- **Inicialización fuera del handler:** Patrón recomendado de instanciar clientes SDK (como `DynamoDBClient`) fuera de `exports.handler` para reutilizar conexiones TCP entre invocaciones cálidas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
Tu código (handler + dependencias)
          │
          ▼
┌───────────────────────────────────┐
│  Runtime de Lambda (Node.js/Python/ │
│  Java/Go/...) traduce el evento      │
│  entrante a tu lenguaje, invoca tu    │
│  handler, y traduce tu respuesta       │
│  de vuelta al formato esperado         │
└───────────────────────────────────┘
```

```bash
# Primero, crea el handler que SÍ ESCRIBE EN DYNAMODB (como RutaFlow real)
```

Crea el archivo `index.js`:

```js
const { DynamoDBClient, PutItemCommand } = require("@aws-sdk/client-dynamodb");

// El cliente usa variables de entorno que Floci configura automáticamente
const client = new DynamoDBClient({
  endpoint: process.env.AWS_ENDPOINT_URL,
  region: 'us-east-1'
});

exports.handler = async (event) => {
  if (!event.shipmentId || !/^\d{6}$/.test(event.recipientPin)) {
    throw new TypeError('comando de entrega inválido');
  }
  
  // Escribe en ShipmentEvents — la misma tabla de Módulo 4
  try {
    await client.send(new PutItemCommand({
      TableName: 'ShipmentEvents',
      Item: {
        shipmentId: { S: event.shipmentId },
        sequence: { N: String(Date.now()) },
        tipo: { S: 'entregado' },
        recipientPin: { S: event.recipientPin },
        timestamp: { S: new Date().toISOString() }
      }
    }));
  } catch (error) {
    if (error.name === 'ValidationException' || error.name === 'ResourceNotFoundException') {
      return { statusCode: 400, errorType: 'ClientError', errorMessage: error.message };
    }
    throw error;  // Re-lanza errores de infraestructura (5xx)
  }
  
  return { shipmentId: event.shipmentId, status: 'delivered' };
};
```

```bash
# Inicializa npm e instala la dependencia REAL
npm init -y
npm install @aws-sdk/client-dynamodb

# Empaqueta código + dependencias
zip funcion.zip index.js
zip -r funcion.zip node_modules/

# Actualiza la función y prueba
aws lambda update-function-code --function-name confirmar-entrega --zip-file fileb://funcion.zip
aws lambda invoke --function-name confirmar-entrega \
  --payload '{"shipmentId":"env-4471","recipientPin":"837201"}' \
  --cli-binary-format raw-in-base64-out salida.json && cat salida.json
```

**Trampa común:** Incluir `devDependencies` pesadas (como `jest` y todo su árbol) en `node_modules/` dentro del ZIP de producción, lo que dispara el tamaño del paquete y alarga los cold starts. Usa `npm ci --omit=dev` o un bundler antes de comprimir para producción.

#### Ejercicio verificable 3

En el `index.js` con `DynamoDBClient`, ¿por qué el `client` se instancia fuera de `exports.handler`, y qué ocurre en el bloque `catch` si la tabla `ShipmentEvents` no existe (`ResourceNotFoundException`) frente a un fallo de red inesperado?

**Respuesta esperada:** Instanciar `DynamoDBClient` fuera del handler permite reutilizar el cliente y sus conexiones entre invocaciones cálidas, reduciendo latencia. Si la tabla no existe (`ResourceNotFoundException`), el `catch` captura el error y devuelve `{ statusCode: 400, errorType: 'ClientError', ... }`; ante un fallo de red o infraestructura distinto, `throw error` lo re-lanza para que Lambda lo marque como fallo 5xx y permita reintentos.

</details>

### Tema 4: Payload de entrada y respuesta · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Adaptar la salida de `confirmar-entrega` al contrato HTTP proxy que exige API Gateway (`statusCode` + `body` serializado como string JSON).
- Separar errores de validación del cliente (`400` con lista detallada de campos) de errores internos del servidor (`500` con respuesta genérica y trazas completas solo en logs).
- Verificar con `aws lambda invoke` que el payload devuelto cumple exactamente la estructura esperada por API Gateway.

*Prerrequisitos: Temas 2-3 de este módulo.*

**Problema real:** Tras conectar `confirmar-entrega` detrás de API Gateway, todas las peticiones empiezan a responder `502 Bad Gateway` porque la Lambda devolvía un objeto plano `{ shipmentId, status }` o un `body` como objeto JavaScript sin `JSON.stringify`, violando el contrato de integración proxy.

**Modelo mental:** En una invocación directa, tu Lambda devuelve cualquier JSON libre; detrás de API Gateway en modo proxy, tu Lambda debe devolver un sobre HTTP estructurado (`statusCode`, `headers` opcional y `body` siempre como cadena de texto) para que el gateway sepa exactamente qué código HTTP y cuerpo enviar al cliente.

#### Conceptos clave
- **Integración proxy (API Gateway):** Modo en el que API Gateway pasa la petición HTTP completa en `event` y espera que la Lambda devuelva `{ statusCode, headers, body }` donde `body` es un string.
- **Error 4xx vs. 5xx:** Convención HTTP donde `400` indica un problema en los datos enviados por el cliente (no debe reintentarse igual) y `500` indica un fallo interno del servidor (sin exponer stack traces al exterior).
- **Serialización de `body`:** Conversión explícita del objeto de respuesta a cadena JSON mediante `JSON.stringify(...)` requerida por el contrato de respuesta HTTP de API Gateway.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```javascript
exports.handler = async (event) => {
  const errors = [];
  
  // Validación: el cliente mandó mal el request
  if (!event.shipmentId) {
    errors.push({ field: 'shipmentId', reason: 'requerido' });
  }
  if (!event.recipientPin) {
    errors.push({ field: 'recipientPin', reason: 'requerido' });
  } else if (!/^\d{6}$/.test(event.recipientPin)) {
    errors.push({ 
      field: 'recipientPin', 
      reason: 'debe ser 6 dígitos, recibido: ' + event.recipientPin 
    });
  }
  
  // Si hay errores de validación, responde 400 (culpa del cliente)
  if (errors.length > 0) {
    return {
      statusCode: 400,
      body: JSON.stringify({
        error: 'validación fallida',
        details: errors,
        timestamp: new Date().toISOString(),
        requestId: event.requestId || 'unknown'
      })
    };
  }
  
  try {
    // Lógica de negocio aquí
    return { 
      statusCode: 200, 
      body: JSON.stringify({ 
        shipmentId: event.shipmentId, 
        status: 'delivered' 
      }) 
    };
  } catch (error) {
    // Error interno: loguea contexto pero NO devuelves detalles internos
    console.error('Error procesando entrega:', {
      shipmentId: event.shipmentId,
      error: error.message,
      stack: error.stack,
      timestamp: new Date().toISOString()
    });
    
    // Responde genérico (no reveles secretos ni stack traces)
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: 'error interno del servidor',
        requestId: event.requestId || 'unknown'
      })
    };
  }
};
```

```
Invocación directa:                    Vía API Gateway (proxy):
event = {"nombre": "Ana"}              event = { httpMethod, path,
    │                                            headers, body, ... }
    ▼                                      │
return {"saludo": "Hola Ana"}              ▼
                                        return {
                                          "statusCode": 200,
                                          "headers": {...},
                                          "body": "{\"saludo\":\"Hola Ana\"}"
                                        }
```

Crea el archivo `index.js`:

```js
exports.handler = async (event) => {
  if (!event.shipmentId || !/^\d{6}$/.test(event.recipientPin || '')) {
    return { statusCode: 400, body: JSON.stringify({ error: 'comando inválido' }) };
  }
  return { statusCode: 200, body: JSON.stringify({ shipmentId: event.shipmentId, status: 'delivered' }) };
};
```

```bash
zip funcion.zip index.js
aws lambda update-function-code --function-name confirmar-entrega --zip-file fileb://funcion.zip
aws lambda invoke --function-name confirmar-entrega --payload '{"shipmentId":"env-4471","recipientPin":"837201"}' \
  --cli-binary-format raw-in-base64-out salida.json && cat salida.json
```

**Trampa común:** Devolver `body: { shipmentId: ... }` como objeto literal en vez de `JSON.stringify(...)`, o devolver `error.stack` en la respuesta `500`. Lo primero provoca `502 Bad Gateway` en API Gateway; lo segundo filtra rutas internas y detalles de infraestructura a clientes externos.

#### Ejercicio verificable 4

Si invocas el handler con `{"shipmentId":"env-4471"}` (sin `recipientPin`), ¿qué `statusCode` y qué estructura en `body` devuelve la función, y por qué no deberías devolver un `500` en ese caso?

**Respuesta esperada:** Devuelve `statusCode: 400` y un `body` serializado con `JSON.stringify` indicando que `recipientPin` es requerido (o `{"error":"comando inválido"}` en la versión compacta). No debe devolverse `500` porque el fallo proviene de datos incompletos enviados por el cliente, no de una avería interna del servidor.

</details>

### Tema 5: Versionado y alias · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Publicar versiones inmutables de `confirmar-entrega` a partir de `$LATEST` mediante `aws lambda publish-version`.
- Crear y apuntar alias estables (`produccion`, `canary`) hacia versiones numeradas para desacoplar a los invocadores del número de versión.
- Configurar tráfico ponderado (canary) o ejecutar un rollback instantáneo redirigiendo el alias sin modificar código ni reempaquetar ZIPs.

*Prerrequisitos: Temas 1-4 de este módulo.*

**Problema real:** Un equipo apunta API Gateway directamente a `$LATEST` en producción. Cuando alguien sube un cambio en pruebas con `update-function-code`, el nuevo código entra inmediatamente a todos los usuarios sin validación; al detectar un bug crítico, el equipo tarda minutos buscando el ZIP anterior para revertirlo.

**Modelo mental:** `$LATEST` es tu borrador editable; cada versión publicada (`1`, `2`, `3`) es una copia sellada e inmutable en archivo; un alias (`produccion`) es un letrero móvil que apunta a una versión sellada y te permite cambiar de versión o hacer rollback en un segundo.

#### Conceptos clave
- **`$LATEST`:** Puntero mutable que siempre refleja el último código y configuración subidos a una función Lambda; no debe usarse como destino directo de producción.
- **Versión publicada:** Instantánea numerada (`1`, `2`, ...) e inmutable del código y configuración de una Lambda en el momento de ejecutar `publish-version`.
- **Alias (y routing ponderado):** Puntero con nombre (ej. `produccion` o `canary`) hacia una versión publicada, que opcionalmente reparte un porcentaje de tráfico (`AdditionalVersionWeight`) hacia una segunda versión para despliegues progresivos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
aws lambda publish-version --function-name confirmar-entrega
# Devuelve: "Version": "2"

aws lambda create-alias --function-name confirmar-entrega \
  --name canary --function-version 1 \
  --routing-config AdditionalVersionWeight={"2"=0.10}
```

```
$LATEST (mutable, cambia con cada actualización de código)
   │
   │  publish-version
   ▼
Versión 1 (fija)   Versión 2 (fija)   Versión 3 (fija, la más reciente publicada)
                                             ▲
                            alias "produccion" apunta aquí
                            (se puede mover a otra versión
                             en cualquier momento)
```

```bash
aws lambda publish-version --function-name confirmar-entrega --description "payload con statusCode/body"
aws lambda create-alias --function-name confirmar-entrega --name produccion --function-version 1
aws lambda invoke --function-name confirmar-entrega:produccion \
  --payload '{"shipmentId":"env-4471","recipientPin":"837201"}' \
  --cli-binary-format raw-in-base64-out salida.json && cat salida.json
```

**Trampa común:** Actualizar `$LATEST` con `update-function-code` y asumir que el alias `produccion` ya ejecuta el código nuevo. Un alias apunta a una versión inmutable (por ejemplo, `1`); para que `produccion` reciba los cambios debes publicar una nueva versión y luego mover el alias con `update-alias`.

#### Ejercicio verificable 5

Si el alias `canary` apunta a la versión `1` con `AdditionalVersionWeight={"2"=0.10}` y detectas errores en la versión `2`, ¿qué porcentaje de tráfico estaba yendo a la versión `2` y qué comando conceptual necesitas para revertir el 100 % del tráfico a la versión `1`?

**Respuesta esperada:** El 10 % del tráfico iba a la versión `2` y el 90 % restante a la versión `1`. Para revertir el 100 % a la versión `1` de forma instantánea, actualizas el alias con `aws lambda update-alias` apuntando `--function-version 1` y limpiando `--routing-config AdditionalVersionWeights={}`, sin necesidad de reempaquetar código.

</details>

### Tema 6: Integración con S3, DynamoDB Streams y API Gateway · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Distinguir los modelos de invocación síncrona (API Gateway), asíncrona (S3) y basada en sondeo / event source mapping (SQS y DynamoDB Streams).
- Conectar la cola `DeliveryCommands` con `confirmar-entrega` mediante `create-event-source-mapping` para procesar entregas automáticamente sin invocación manual.
- Configurar `ReportBatchItemFailures` y una Dead Letter Queue (`DeliveryCommands-DLQ`) para aislar mensajes envenenados sin perder el resto del lote.

*Prerrequisitos: Módulo 3 completo, Temas 1-5 de este módulo.*

**Problema real:** En un lote de 5 mensajes enviados desde `DeliveryCommands`, el tercer mensaje tiene un JSON corrupto que hace fallar `confirmar-entrega`. Sin `ReportBatchItemFailures` ni DLQ, Lambda reintenta los 5 mensajes completos una y otra vez, reprocesando entregas ya confirmadas hasta que el lote completo caduca.

**Modelo mental:** Un event source mapping es un recolector automático que vigila la cola SQS o el stream de DynamoDB, agrupa registros en lotes (`--batch-size`) y se los entrega a tu Lambda; la DLQ es la bandeja de cuarentena donde terminan únicamente los mensajes que fallan repetidamente.

#### Conceptos clave
- **Event Source Mapping:** Recurso gestionado de Lambda que lee continuamente registros de fuentes basadas en sondeo (como SQS o DynamoDB Streams) e invoca tu función con lotes de eventos.
- **ReportBatchItemFailures:** Modo de respuesta en event source mappings que permite a la Lambda reportar solo los IDs de mensajes fallidos dentro de un lote, confirmando los exitosos.
- **Dead Letter Queue (DLQ):** Cola secundaria donde se redirigen mensajes que no pudieron procesarse tras agotar sus reintentos, preservándolos para diagnóstico sin bloquear la cola principal.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
aws sqs create-queue --queue-name DeliveryCommands-DLQ
# Obtén DLQ ARN, configura el mapping:
aws lambda update-event-source-mapping --uuid <mapping-uuid> \
  --function-response-types ReportBatchItemFailures \
  --on-failure '{"Destination":"arn:aws:sqs:...DeliveryCommands-DLQ"}'
```

```text
Trigger S3 (asíncrono)          DynamoDB Streams (asíncrono)     API Gateway (síncrono)
┌───────────────┐              ┌───────────────────┐          ┌──────────────────┐
│ Sube archivo     │             │ Item modificado      │          │ Petición HTTP        │
│      │           │             │      │               │          │      │               │
│      ▼           │             │      ▼               │          │      ▼               │
│ Invoca Lambda     │             │ Invoca Lambda con     │          │ Invoca Lambda,        │
│ (sin esperar        │           │ lote de cambios         │          │ ESPERA la respuesta    │
│  respuesta directa)  │          │ (sin esperar respuesta)  │         │ (statusCode/body)       │
└───────────────┘              └───────────────────┘          └──────────────────┘
```

```bash
QUEUE_ARN=$(aws sqs get-queue-attributes --queue-url "$QUEUE_URL" --attribute-names QueueArn --query Attributes.QueueArn --output text)
aws lambda create-event-source-mapping --function-name confirmar-entrega --event-source-arn "$QUEUE_ARN" --batch-size 5
aws sqs send-message --queue-url "$QUEUE_URL" --message-body '{"shipmentId":"env-4471","recipientPin":"837201"}'
sleep 2
aws dynamodb query --table-name ShipmentEvents --key-condition-expression "shipmentId = :id" \
  --expression-attribute-values '{":id":{"S":"env-4471"}}'
```

**Trampa común:** Esperar que `event.shipmentId` venga en la raíz del evento cuando la Lambda es disparada por SQS. En un trigger de SQS, Lambda recibe `{ Records: [ { body: "{\"shipmentId\":...}" } ] }`, por lo que el handler debe iterar `event.Records` y hacer `JSON.parse(record.body)`.

#### Ejercicio verificable 6

¿Qué diferencia operativa existe entre invocar `confirmar-entrega` desde API Gateway frente a conectarla a `DeliveryCommands` (SQS) con `--batch-size 5`, y por qué conviene habilitar `ReportBatchItemFailures` en este último caso?

**Respuesta esperada:** API Gateway invoca la Lambda de forma síncrona esperando una respuesta HTTP (`statusCode`/`body`) por cada petición individual, mientras SQS usa un event source mapping que agrupa hasta 5 mensajes en `event.Records` de manera asíncrona. Habilitar `ReportBatchItemFailures` evita que un solo mensaje inválido obligue a reintentar los otros 4 mensajes válidos del mismo lote.

</details>

### Tema 7: Deprecaciones en la nube: encontrar a tiempo runtimes y versiones que dejan de tener soporte · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Cruzar un inventario de funciones Lambda (`inventario.json`) contra un calendario de fin de soporte (`calendario.json`) usando `jq`.
- Clasificar automáticamente cada función por nivel de urgencia (`DESCONOCIDO`, `VENCIDO`, ventana de aviso `<= 180 días` y `ok`).
- Integrar una auditoría reproducible de deprecaciones para planificar migraciones de runtime antes de que AWS bloquee actualizaciones de funciones obsoletas.

*Prerrequisitos: Necesitas `jq` 1.6 o superior (`brew install jq` o `apt install jq`). Crea `academia-labs/cloud/deprecaciones`. En una cuenta real, el inventario sale de `aws lambda list-functions` y el calendario de la tabla oficial de runtimes de Lambda.*

**Problema real:** Un equipo intenta desplegar un parche de seguridad urgente en `cotizar-envio`, pero AWS rechaza `update-function-code` porque el runtime `nodejs18.x` superó su fecha de bloqueo de actualizaciones. Lo que debía ser un hotfix de 10 minutos se convierte en una migración de emergencia bajo presión.

**Modelo mental:** Controlar deprecaciones en la nube es como llevar el vencimiento de pasaportes de todo un equipo: no esperas al día del vuelo para revisarlos; cruzas periódicamente tu inventario contra el calendario oficial y disparas una alerta con seis meses de margen.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    I["inventario de funciones"] --> C["cruce con el calendario oficial"]
    C --> V["VENCIDO: migrar ya"]
    C --> P["vence en <= 180 días: planear"]
    C --> O["ok"]
```

1. **Inventario y cruce automático:** Primero recolectas todas las funciones Lambda desplegadas con su runtime actual y las cruzas contra el calendario oficial de fin de soporte del proveedor.
2. **Clasificación accionable por riesgo:** El cruce separa inmediatamente las funciones en tres cubetas: `VENCIDO` (requieren migración urgente porque pierden parches y bloquean actualizaciones), `<= 180 días` (se planifican en el roadmap con margen para pruebas) y `ok`.
3. **Efecto preventivo:** Detectar deprecaciones antes de la fecha límite evita emergencias en producción cuando el proveedor impide desplegar cambios sobre un runtime obsoleto.

#### Conceptos clave
- **Deprecación de runtime:** Proceso escalonado en AWS Lambda donde un runtime deja de recibir parches de seguridad y posteriormente bloquea la creación y actualización de funciones que lo usan.
- **Ventana de aviso (`AVISO_DIAS`):** Margen preventivo (por ejemplo, 180 días) antes de la fecha de fin de soporte para planificar, probar y migrar funciones sin urgencias.
- **Inventario automatizado:** Extracción periódica de metadatos reales (`aws lambda list-functions`) para detectar drift de versiones sin depender de hojas de cálculo manuales.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```json
{
  "_fuente": "Copia las fechas de la tabla oficial de runtimes de AWS Lambda; estas son de ejemplo para el ejercicio.",
  "nodejs18.x": "2025-09-01",
  "python3.9": "2025-12-15",
  "python3.12": "2028-10-31",
  "java21": "2029-06-30",
  "nodejs22.x": "2027-04-30"
}
```

```json
[
  {
    "funcion": "cotizar-envio",
    "runtime": "nodejs18.x"
  },
  {
    "funcion": "generar-guia",
    "runtime": "python3.9"
  },
  {
    "funcion": "notificar-cliente",
    "runtime": "nodejs22.x"
  },
  {
    "funcion": "procesar-foto",
    "runtime": "python3.12"
  },
  {
    "funcion": "liquidar",
    "runtime": "java21"
  }
]
```

Crea `deprecaciones.sh`. `jq` lee los dos JSON y calcula los días con `strptime` y `mktime`:

```bash
#!/usr/bin/env bash
# deprecaciones.sh — qué funciones usan un runtime vencido o por vencer, ordenadas por urgencia
HOY=2026-11-18     # fija para que el ejercicio sea reproducible; en producción: HOY=$(date +%F)
AVISO_DIAS=180     # avisar con seis meses de anticipación
jq -r --arg hoy "$HOY" --argjson aviso "$AVISO_DIAS" --slurpfile cal calendario.json '
  def dias($fecha): (($fecha | strptime("%Y-%m-%d") | mktime) - ($hoy | strptime("%Y-%m-%d") | mktime)) / 86400 | floor;
  def estado($runtime):
    ($cal[0][$runtime]) as $fin
    | if $fin == null then [0, "DESCONOCIDO: agrégalo al calendario"]
      else dias($fin) as $d
        | if $d < 0 then [1, "VENCIDO hace \(-$d) días"]
          elif $d <= $aviso then [2, "vence en \($d) días: planear migración"]
          else [3, "ok hasta \($fin)"] end
      end;
  sort_by(estado(.runtime)[0])[]
  | "\(.funcion | . + " " * (18 - length)) \(.runtime | . + " " * (12 - length)) \(estado(.runtime)[1])"
' inventario.json
```

```bash
cd academia-labs/cloud/deprecaciones
# en una cuenta real, genera el inventario así:
# aws lambda list-functions --query "Functions[].{funcion:FunctionName,runtime:Runtime}" > inventario.json
chmod +x deprecaciones.sh
./deprecaciones.sh
```

```text
cotizar-envio      nodejs18.x   VENCIDO hace 443 días
generar-guia       python3.9    VENCIDO hace 338 días
notificar-cliente  nodejs22.x   vence en 163 días: planear migración
procesar-foto      python3.12   ok hasta 2028-10-31
liquidar           java21       ok hasta 2029-06-30
```

**Trampa común:** Ignorar runtimes que no aparecen en `calendario.json` en lugar de marcarlos con máxima prioridad (`0: DESCONOCIDO`). Si un equipo adopta un runtime nuevo o antiguo que no está en tu tabla local y el script lo trata como `ok`, las funciones quedan fuera de radar hasta que vencen.

#### Ejercicio verificable 7

Según la salida de `./deprecaciones.sh` con `HOY=2026-11-18` y `AVISO_DIAS=180`, ¿por qué `notificar-cliente` (`nodejs22.x`) aparece con aviso de migración mientras `procesar-foto` (`python3.12`) aparece como `ok`, y en qué posición saldría una función con runtime `ruby3.2` que no esté en `calendario.json`?

**Respuesta esperada:** `notificar-cliente` vence en `163` días (`2027-04-30`), que es menor o igual a `AVISO_DIAS=180`, por lo que entra en prioridad `2` ("planear migración"), mientras `python3.12` vence en `2028-10-31` (más de 180 días, prioridad `3`). Una función con `ruby3.2` ausente en `calendario.json` recibiría prioridad `0` (`DESCONOCIDO: agrégalo al calendario`) y aparecería al principio de la lista, incluso antes que las vencidas.

</details>

#### Laboratorio 5.1 y 5.2 — Desplegar, invocar y actualizar una Lambda

Empaqueta la función Node.js 24, créala en Floci, invócala verificando el payload JSON y actualiza su variable de entorno sin reescribir el ZIP:

```bash
cat <<'EOF' > index.mjs
export const handler = async (event) => ({
  statusCode: 200,
  env: process.env.RUTA_ENV ?? "local",
  recibido: event.envioId ?? null,
});
EOF
zip -q funcion.zip index.mjs

aws lambda create-function --function-name validar-envio \
  --runtime nodejs24.x --role arn:aws:iam::000000000000:role/lambda-exec \
  --handler index.handler --zip-file fileb://funcion.zip

aws lambda invoke --function-name validar-envio --payload '{"envioId":"RF-501"}' out.json && cat out.json
aws lambda update-function-configuration --function-name validar-envio \
  --environment 'Variables={RUTA_ENV=staging}'
```

#### Desafío integrado — Índice GSI y Lambda de consulta por estado

Implementa un índice secundario global (`EstadoRutaFlow`, PK `estado`, SK `timestamp`) sobre `Envios` para reemplazar `Scan` por `Query` acotado:

1. **El problema:** consultar envíos `"en_ruta"` con `Scan` degrada el p95 cuando la tabla crece.
2. **Tu tarea:** agrega el GSI `EstadoRutaFlow` y haz que `obtener-envios-en-ruta` consulte con `KeyConditionExpression: "estado = :e"` y límite configurable (`Limit: 100`).
3. **Solución esperada y por qué importa:**

```text
GSI: "EstadoRutaFlow"
  HASH: estado (ej. "en_ruta")
  RANGE: timestamp (ISO 8601)

Lambda: obtener-envios-en-ruta
  Input: { estado: "en_ruta", limit: 100 }
  Output: { count: 45, envios: [...], queryTime: "45ms" }
  Errores: 400 si estado inválido, 500 si DynamoDB falla
```

Consultar por GSI mantiene la latencia predecible independientemente del volumen histórico acumulado en estados terminados.

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Qué es serverless — ventajas y desventajas**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Serverless con Lambda** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Se otorga permiso `AdministratorAccess` (`*:*`) a una función o instancia cuando solo necesitaba leer un bucket concreto (violando mínimo privilegio).

#### Procedimiento recomendado antes de programar (Serverless con Lambda)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Serverless con Lambda** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Serverless con Lambda** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Serverless con Lambda** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Serverless con Lambda** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Serverless con Lambda** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Serverless con Lambda** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 9](/curso/cloud/9) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 11](/curso/cloud/11).
