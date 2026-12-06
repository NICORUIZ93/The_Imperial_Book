# Módulo 9: Observabilidad y manejo de errores en producción

> **De dónde venimos:** En el [Módulo 8: Async avanzado](/curso/node/8) cerraste *Práctica verificable de Async avanzado*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/node/aurora-node` (proyecto **API operativa de entregas Tienda Aurora (aurora-node)**) para dar el siguiente paso lógico: **Observabilidad y manejo de errores en producción**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/node/aurora-node`.

## Aprende construyendo

### Tema 1: Logging estructurado · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Emitir logs estructurados en formato JSON por línea (NDJSON) hacia `stdout` para que sistemas de agregación puedan indexarlos.
- Controlar la verbosidad en tiempo de ejecución mediante `LOG_LEVEL` sin modificar el código desplegado.
- Aplicar una lista blanca (*allowlist*) de campos para impedir que secretos (`authorization`, `sessionToken`) se filtren en los registros.

> **Problema real:** Cuando un incidente ocurre en producción con miles de peticiones concurrentes, buscar entre líneas de texto libre generadas con `console.log` impide filtrar por `requestId` o `errorCode`, y volcar objetos `req` completos filtra tokens y contraseñas a los agregadores de logs.

> **Modelo mental:** Cada log es un evento estructurado JSON en una sola línea con campos estables (`timestamp`, `level`, `message`, `requestId`, `errorCode`) filtrado por nivel mínimo (`LOG_LEVEL`) y por una lista explícita de campos permitidos antes de escribirse a `stdout`.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  Call["log(level, message, fields)"] --> Level{"level >= LOG_LEVEL"}
  Level -->|no| Drop[Descartar evento]
  Level -->|sí| Filter[Filtrar por camposPermitidos]
  Filter --> Json["JSON.stringify(evento) + \\n"]
  Json --> Stdout[process.stdout]
```

1. **Filtro temprano por severidad:** Al invocar `log(level, message, fields)`, el logger compara `level` contra `LOG_LEVEL`; si el evento es menos severo (por ejemplo `debug` cuando el entorno corre en `info`), lo descarta al instante sin gastar CPU serializando.
2. **Lista blanca de campos seguros:** Si pasa el umbral, solo se conservan las claves presentes en `camposPermitidos`, evitando filtrar contraseñas, tokens o datos personales que alguien haya pasado por descuido.
3. **Salida JSON por líneas a `stdout`:** El evento se serializa con `JSON.stringify(evento) + '\n'` y se escribe en `process.stdout` para que recolectores de logs (Docker, Kubernetes, CloudWatch) lo indexen y busquen por campo sin expresiones regulares frágiles.

#### Glosario del tema

- **Logging estructurado (NDJSON)**
  - **Definición técnica:** Registro de eventos serializados como un objeto JSON válido por línea (Newline-Delimited JSON) con esquema consistente de campos.
  - **En palabras sencillas:** Escribir cada log como un objeto JSON en una línea para que herramientas como Datadog, Loki o Elastic puedan filtrarlo como una tabla.
  - **Ejemplo:** `{"timestamp":"2026-01-01T00:00:00.000Z","level":"error","message":"consulta fallida","errorCode":"DB_TIMEOUT"}`.
  - **Error típico:** Usar `console.log("Error en ruta", req.url, err)` mezclando texto libre y saltos de línea que rompen el parser del colector de logs.

- **Lista blanca de campos (*Allowlist* / Redacción)**
  - **Definición técnica:** Política de serialización que solo copia propiedades explícitamente autorizadas (`camposPermitidos`) y descarta cualquier otra clave potencialmente sensible.
  - **En palabras sencillas:** Decidir de antemano exactamente qué datos pueden salir en el log para que nunca se escape un token o una contraseña por accidente.
  - **Ejemplo:** Filtrar `fields` con `camposPermitidos.filter(...)`, omitiendo automáticamente `authorization` y `sessionToken`.
  - **Error típico:** Confiar solo en una lista negra (*denylist*) pequeña; el día que alguien añade `apiKey` o `cookie`, se filtra en texto plano.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```bash
mkdir ejemplo-logging
cd ejemplo-logging
mkdir src
```

```json
{
  "name": "ejemplo-logging",
  "private": true,
  "type": "module",
  "scripts": {
    "start": "node src/logger.js"
  }
}
```

```js
const niveles = { debug: 10, info: 20, warn: 30, error: 40 };
const nivelMinimo = niveles[process.env.LOG_LEVEL ?? "info"] ?? niveles.info;
const camposPermitidos = [
  "requestId",
  "route",
  "statusCode",
  "durationMs",
  "errorCode",
  "errorName",
];

function log(level, message, fields = {}) {
  if (niveles[level] < nivelMinimo) return;

  const seguros = Object.fromEntries(
    camposPermitidos
      .filter((campo) => Object.hasOwn(fields, campo))
      .map((campo) => [campo, fields[campo]]),
  );

  const evento = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...seguros,
  };
  process.stdout.write(`${JSON.stringify(evento)}\n`);
}

log("debug", "detalle de desarrollo", { route: "/health" });
log("info", "servidor iniciado", { route: "/health", statusCode: 200 });
log("error", "consulta fallida", {
  requestId: "req-1",
  errorCode: "DB_TIMEOUT",
  errorName: "TimeoutError",
  authorization: "Bearer secreto",
  sessionToken: "otro-secreto",
});
```

```bash
npm start
```

```bash
LOG_LEVEL=error npm start
```

> **Trampa común:** Volcar `req.headers` o `req.body` directamente en un logger para "depurar más rápido". Eso expone encabezados `Authorization`, cookies de sesión y datos personales (PII) en sistemas de logs a los que tiene acceso todo el equipo.

#### Ejercicio verificable 1
Al ejecutar `LOG_LEVEL=error npm start` sobre `src/logger.js`, ¿cuántas líneas JSON aparecen en `stdout` y por qué no figuran `authorization` ni `sessionToken` en el evento impreso?

<details>
<summary>Ver solución comentada</summary>

Solo aparece **1 línea** correspondiente al evento `"consulta fallida"` de nivel `error` (peso `40`), ya que `debug` (`10`) e `info` (`20`) quedan por debajo de `nivelMinimo = 40`. Los campos `authorization` y `sessionToken` no aparecen porque el logger construye `seguros` filtrando únicamente las claves presentes en `camposPermitidos`.

</details>

**Respuesta esperada:** Se imprime 1 sola línea JSON (nivel `error`) y los secretos quedan excluidos automáticamente por la lista blanca `camposPermitidos`.

</details>

### Tema 2: Correlation ID por request · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Propagar o generar un identificador único (`x-request-id`) por cada solicitud HTTP entrante y devolverlo en la respuesta.
- Validar formato y longitud de cabeceras `x-request-id` externas para evitar inyección de logs o abuso de memoria.
- Correlacionar todos los eventos de una misma petición concurrente en los registros estructurados.

> **Problema real:** Cuando dos usuarios reportan un error `500` en el mismo segundo, los logs de sus peticiones se intercalan en `stdout` y resulta imposible reconstruir qué pasos ejecutó exactamente la solicitud fallida.

> **Modelo mental:** El Correlation ID (`x-request-id`) es el hilo conductor de una petición: si el cliente o gateway envía uno válido y acotado se adopta, de lo contrario se genera con `randomUUID()`, se incluye en cada evento del ciclo de vida y se devuelve al cliente para soporte y trazabilidad.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  Req[HTTP Request] --> Check{"x-request-id válido (<= 64 chars)"}
  Check -->|sí| Use[Usar ID recibido]
  Check -->|no| Gen["Generar randomUUID()"]
  Use --> Bind[Incluir requestId en logs y header de respuesta]
  Gen --> Bind
```

1. **Validación del identificador entrante:** Al llegar cada petición HTTP, el middleware revisa la cabecera `x-request-id`: si viene presente y cumple un formato seguro (<= 64 caracteres), la reutiliza para enlazar la traza con el proxy o servicio llamante.
2. **Generación de respaldo:** Si la cabecera falta o es inválida (evitando inyección de saltos de línea o abuso de memoria), Node genera un nuevo identificador único con `crypto.randomUUID()`.
3. **Propagación bidireccional:** Ese `requestId` se adjunta a cada log emitido durante la petición y se devuelve en la cabecera de respuesta para que el cliente o soporte pueda localizar toda la secuencia de eventos en segundos.

#### Glosario del tema

- **Correlation ID (`x-request-id`)**
  - **Definición técnica:** Identificador opaco propagado a través de cabeceras HTTP y registros de aplicación que agrupa todos los logs y llamadas generados por una misma operación.
  - **En palabras sencillas:** Un número de ticket único para cada petición HTTP que aparece en todos sus logs.
  - **Ejemplo:** `curl -i -H 'x-request-id: demo-1' http://127.0.0.1:3000/entregas/RF-1` devuelve `x-request-id: demo-1` y etiqueta cada evento con `"requestId":"demo-1"`.
  - **Error típico:** Aceptar cualquier string arbitrario de cliente en `x-request-id` sin validar longitud ni caracteres, permitiendo *log forging* (inyectar saltos de línea falsos) o payloads gigantes.

- **Validación en frontera de cabecera**
  - **Definición técnica:** Comprobación sintáctica (expresión regular y longitud máxima) aplicada a metadatos HTTP controlados por el cliente antes de propagarlos a logs o cabeceras de salida.
  - **En palabras sencillas:** Revisar que el ID que envía el cliente sea corto y seguro antes de confiar en él; si no lo es, generar uno nuevo.
  - **Ejemplo:** `/^[A-Za-z0-9._:-]{1,64}$/.test(externo)`.
  - **Error típico:** Rechazar la petición completa con `500` cuando el cliente no envía `x-request-id` en lugar de generar un UUID automáticamente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```bash
mkdir ejemplo-correlation-id
cd ejemplo-correlation-id
mkdir src
```

```json
{
  "name": "ejemplo-correlation-id",
  "private": true,
  "type": "module",
  "scripts": {
    "start": "node src/server.js"
  }
}
```

```js
import http from "node:http";
import { randomUUID } from "node:crypto";

const formatoRequestId = /^[A-Za-z0-9._:-]{1,64}$/;

function requestIdValido(valor) {
  return typeof valor === "string" && formatoRequestId.test(valor);
}

const espera = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const server = http.createServer(async (req, res) => {
  const externo = req.headers["x-request-id"];
  const requestId = requestIdValido(externo) ? externo : randomUUID();
  const log = (event) => {
    process.stdout.write(`${JSON.stringify({ event, requestId })}\n`);
  };

  res.setHeader("content-type", "application/json");
  res.setHeader("x-request-id", requestId);

  try {
    log("request.started");
    await espera(25);
    log("lookup.completed");
    res.end(JSON.stringify({ ok: true, requestId }));
  } catch {
    res.statusCode = 500;
    log("request.failed");
    res.end(JSON.stringify({ ok: false }));
  } finally {
    log("request.finished");
  }
});

server.listen(3000, () => {
  console.log("http://127.0.0.1:3000");
});
```

```bash
curl -i -H 'x-request-id: demo-1' http://127.0.0.1:3000/entregas/RF-1
```

```bash
curl -s -H "x-request-id: $(node -e 'process.stdout.write("A".repeat(5000))')" http://127.0.0.1:3000/entregas/RF-1
```

> **Trampa común:** Guardar el `requestId` en una variable global del módulo fuera del handler `http.createServer`. En cuanto llegan dos peticiones concurrentes, la segunda sobrescribe el `requestId` de la primera mientras esta espera en un `await`.

#### Ejercicio verificable 2
¿Qué `requestId` devuelve el servidor cuando ejecutas el segundo comando `curl` con 5000 letras `"A"`, y por qué esa validación protege tus logs en producción?

<details>
<summary>Ver solución comentada</summary>

Como la cadena de 5000 caracteres incumple `/^[A-Za-z0-9._:-]{1,64}$/`, `requestIdValido(externo)` devuelve `false` y el servidor descarta el valor del cliente generando un `randomUUID()` nuevo. Esto impide que un cliente malicioso infle los logs con megabytes de basura o inyecte caracteres de control en las cabeceras y registros.

</details>

**Respuesta esperada:** El servidor ignora la cadena de 5000 `"A"` y genera un UUID nuevo con `randomUUID()`, evitando abuso de tamaño e inyección en logs y cabeceras.

</details>

### Tema 3: REST, GraphQL y gRPC · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Contrastar cómo definen y evolucionan sus contratos de API REST, GraphQL y gRPC.
- Validar esquemas y consultas GraphQL de forma programática usando el paquete `graphql`.
- Elegir el estilo de contrato adecuado según los requisitos de clientes, caché HTTP, tipado fuerte y latencia entre servicios.

> **Problema real:** Un equipo elige GraphQL o gRPC por moda sin evaluar sus implicaciones operativas, o mantiene endpoints REST sin contrato documentado donde un cambio de nombre de campo rompe silenciosamente a clientes móviles en producción.

> **Modelo mental:** REST modela recursos sobre verbos, códigos y caché HTTP; GraphQL expone un grafo fuertemente tipado donde el cliente pide exactamente los campos que necesita; gRPC usa Protobuf binario sobre HTTP/2 para comunicación servicio-a-servicio de baja latencia y contratos estrictos.

#### CÓMO FUNCIONA
```mermaid
flowchart TB
  API[Contrato de API] --> REST[REST: recursos HTTP + status codes + caché]
  API --> GQL[GraphQL: esquema tipado + selección de campos]
  API --> GRPC[gRPC: Protobuf binario + HTTP/2 + streaming]
```

1. **REST sobre semántica HTTP:** Modela recursos con URLs, verbos y códigos de estado estándar, aprovechando de forma nativa cachés HTTP, CDNs y herramientas universales de depuración.
2. **GraphQL orientado a la consulta:** Expone un esquema fuertemente tipado donde el cliente pide exactamente los campos que necesita en una sola petición, reduciendo *over-fetching* cuando conviven clientes móviles y web muy distintos.
3. **gRPC para comunicación de alto rendimiento:** Serializa contratos en Protobuf binario sobre HTTP/2 con soporte nativo para *streaming* bidireccional, lo que reduce latencia y ancho de banda entre microservicios internos.

#### Glosario del tema

- **Contrato de API (Schema / Spec)**
  - **Definición técnica:** Especificación formal verificable (OpenAPI para REST, SDL para GraphQL, `.proto` para gRPC) que fija tipos, operaciones y errores acordados entre servidor y clientes.
  - **En palabras sencillas:** El acuerdo escrito y verificable que garantiza que cliente y servidor hablan el mismo idioma.
  - **Ejemplo:** El esquema SDL `type Paquete { id: ID! estado: String! }` validado contra `query ConsultarPaquete($id: ID!)`.
  - **Error típico:** Tratar el código del controlador como única fuente de documentación, rompiendo clientes externos al renombrar un campo JSON.

- **Over-fetching / Under-fetching**
  - **Definición técnica:** Problema en APIs de respuesta fija donde un endpoint devuelve más datos de los que necesita la vista (*over-fetching*) o obliga a encadenar múltiples peticiones para completar una pantalla (*under-fetching*).
  - **En palabras sencillas:** Traer demasiados datos innecesarios o tener que hacer cinco llamadas seguidas para armar una sola pantalla.
  - **Ejemplo:** En GraphQL el cliente pide únicamente `{ id estado }` en `ConsultarPaquete` aunque el tipo `Paquete` tenga veinte campos adicionales.
  - **Error típico:** Adoptar GraphQL sin limitar profundidad ni complejidad de consultas, exponiendo el backend a consultas anidadas abusivas (problema N+1 y DoS).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```bash
mkdir ejemplo-contratos-api
cd ejemplo-contratos-api
mkdir src contracts
```

```json
{
  "name": "ejemplo-contratos-api",
  "private": true,
  "type": "module",
  "scripts": {
    "check": "node src/check-contracts.js"
  }
}
```

```bash
npm install graphql
```

```http
GET /paquetes/RF-1 HTTP/1.1
Host: localhost:3000
Accept: application/json

# 200: { "id": "RF-1", "estado": "en-ruta" }
# 404: { "error": "PAQUETE_NO_ENCONTRADO" }
```

```graphql
type Paquete {
  id: ID!
  estado: String!
}

type Query {
  paquete(id: ID!): Paquete
}
```

```graphql
query ConsultarPaquete($id: ID!) {
  paquete(id: $id) {
    id
    estado
  }
}
```

> **Trampa común:** En GraphQL, asumir que los errores de aplicación se reflejan automáticamente en códigos HTTP `404` o `400` como en REST. GraphQL suele responder HTTP `200 OK` con un arreglo `errors` en el JSON, por lo que tu observabilidad debe inspeccionar los errores GraphQL y no solo el código HTTP.

#### Ejercicio verificable 3
Compara el contrato REST (`GET /paquetes/RF-1`) con el esquema GraphQL del ejemplo: ¿cómo indica cada uno que un paquete no existe y qué ocurre si en `ConsultarPaquete` pides un campo `peso` que no está declarado en `type Paquete`?

<details>
<summary>Ver solución comentada</summary>

En REST la ausencia del recurso se expresa con el código de estado HTTP `404` y `{ "error": "PAQUETE_NO_ENCONTRADO" }`. En GraphQL, el tipo de retorno `paquete(id: ID!): Paquete` es anulable (sin `!`), por lo que devuelve `paquete: null`. Si el cliente solicita un campo `peso` inexistente en `type Paquete`, la validación del esquema GraphQL rechaza la consulta antes de ejecutar ningún resolver.

</details>

**Respuesta esperada:** REST devuelve `404` con error explícito y GraphQL devuelve `null` (tipo anulable `Paquete`); pedir un campo `peso` no definido falla en la fase de validación del esquema GraphQL.

</details>

### Tema 4: Excepciones no capturadas y graceful shutdown · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Manejar señales `SIGTERM` y `SIGINT` para dejar de aceptar tráfico nuevo, drenar solicitudes en curso y liberar handles abiertos.
- Aplicar un plazo máximo de apagado (`setTimeout(...).unref()`) con `server.closeAllConnections()` para evitar procesos colgados indefinidamente.
- Registrar fallos fatales (`uncaughtException`, `unhandledRejection`) y terminar el proceso para que el orquestador lo reinicie en estado limpio.

> **Problema real:** Durante un despliegue en Docker o Kubernetes, matar el proceso abruptamente corta peticiones HTTP a mitad de respuesta y deja transacciones incompletas; en el extremo opuesto, ignorar un `uncaughtException` deja al servidor corriendo en un estado corrupto con fugas de recursos.

> **Modelo mental:** El *graceful shutdown* sigue tres pasos ordenados ante `SIGTERM`: cerrar la puerta (`server.close` + `closeIdleConnections`), esperar a que terminen las peticiones activas dentro de un plazo acotado y cerrar pools/timers antes de salir. En cambio, ante una excepción no capturada el proceso ya no es confiable: registra el error fatal y sal con código distinto de cero para que el supervisor levante una réplica limpia.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
  Running[Servidor atendiendo] --> Signal[Recibe SIGTERM]
  Signal --> Stop[Deja de aceptar conexiones]
  Stop --> Drain[Completa solicitudes activas]
  Drain -->|antes del plazo| Close[Cierra recursos y sale]
  Drain -->|vence el plazo| Force[Cierra conexiones restantes y falla]
  Running --> Fatal[Excepción no capturada]
  Fatal --> Log[Registra el fallo]
  Log --> Exit[Termina para que el supervisor reinicie]
```

1. **Drenaje ordenado ante `SIGTERM`:** Cuando el orquestador pide detener el proceso con `SIGTERM`, el servidor deja de aceptar conexiones nuevas (`server.close`) mientras permite que las solicitudes en vuelo terminen antes de cerrar la base de datos y salir limpiamente.
2. **Corte de seguridad por plazo:** Si alguna petición queda colgada más allá del *timeout* configurado, el proceso fuerza el cierre de las conexiones restantes y termina con error para evitar bloquear un despliegue indefinidamente.
3. **Fallo rápido ante excepciones fatales:** Si ocurre una excepción no capturada, el estado en memoria ya no es confiable; en lugar de seguir sirviendo datos corruptos, registra el fallo en los logs y termina para que el supervisor levante una instancia limpia.

#### Glosario del tema

- **Graceful shutdown (Apagado ordenado)**
  - **Definición técnica:** Procedimiento de terminación controlado al recibir `SIGTERM`/`SIGINT` que detiene la escucha de nuevas conexiones, completa las peticiones en vuelo y libera recursos (BD, colas, timers) antes de finalizar el proceso.
  - **En palabras sencillas:** Cerrar la tienda sin echar a los clientes que ya están pagando en caja, y luego apagar las luces.
  - **Ejemplo:** `server.close(...)`, `server.closeIdleConnections()` y `cerrarRecursos()` en `apagar(signal)`.
  - **Error típico:** Llamar a `process.exit(0)` inmediatamente dentro del handler de `SIGTERM`, abortando todas las respuestas HTTP activas.

- **`timer.unref()`**
  - **Definición técnica:** Método de los temporizadores de Node.js que indica al Event Loop que no mantenga vivo el proceso únicamente por ese timer si no quedan otros handles activos.
  - **En palabras sencillas:** Un temporizador de emergencia que se activa si algo se atasca, pero no impide que Node salga antes si todo cerró bien.
  - **Ejemplo:** `plazo.unref()` sobre el `setTimeout` de 5000 ms del apagado.
  - **Error típico:** Olvidar `clearTimeout(plazo)` o `plazo.unref()`, haciendo que el servidor tarde siempre los 5 segundos completos en terminar aunque ya no haya conexiones.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```bash
mkdir ejemplo-shutdown
cd ejemplo-shutdown
mkdir src
```

```json
{
  "name": "ejemplo-shutdown",
  "private": true,
  "type": "module",
  "scripts": {
    "start": "node src/server.js"
  }
}
```

```js
import http from "node:http";

const server = http.createServer((req, res) => {
  if (req.url === "/boom") {
    setTimeout(() => {
      throw new Error("fallo deliberado");
    }, 20);
    res.end("fallo programado\n");
    return;
  }

  setTimeout(() => res.end("ok\n"), 1500);
});

// Representa un recurso que mantiene handles abiertos, como un pool.
const recurso = setInterval(() => {}, 60_000);
let cerrando = false;

function cerrarRecursos() {
  clearInterval(recurso);
  console.log(JSON.stringify({ event: "resources.closed" }));
}

function apagar(signal) {
  if (cerrando) return;
  cerrando = true;
  console.log(JSON.stringify({ event: "shutdown.started", signal }));

  const plazo = setTimeout(() => {
    console.error(JSON.stringify({ event: "shutdown.deadline" }));
    server.closeAllConnections();
    process.exitCode = 1;
  }, 5000);
  plazo.unref();

  server.close((error) => {
    clearTimeout(plazo);
    cerrarRecursos();
    if (error) {
      console.error(JSON.stringify({ event: "shutdown.failed" }));
      process.exitCode = 1;
    } else {
      console.log(JSON.stringify({ event: "shutdown.completed" }));
    }
  });
  server.closeIdleConnections();
}

function fatal(tipo, error) {
  console.error(JSON.stringify({
    level: "fatal",
    event: tipo,
    name: error instanceof Error ? error.name : "Error",
    message: error instanceof Error ? error.message : String(error),
  }));
  process.exit(1);
}

process.on("uncaughtException", (error) => fatal("uncaughtException", error));
process.on("unhandledRejection", (error) => fatal("unhandledRejection", error));
process.once("SIGTERM", () => apagar("SIGTERM"));
process.once("SIGINT", () => apagar("SIGINT"));

server.listen(3000, () => {
  console.log(JSON.stringify({ event: "server.started", pid: process.pid }));
});
```

```bash
curl http://127.0.0.1:3000/lenta
```

```bash
kill -TERM 12345
```

> **Trampa común:** Atrapar `uncaughtException` solo para loguear el error y continuar sirviendo peticiones como si nada hubiera pasado. Según la documentación oficial de Node.js, tras una excepción no capturada el estado interno del proceso es indefinido y continuar ejecutándolo es inseguro; hay que registrar el fallo y salir con código `1`.

#### Ejercicio verificable 4
Si lanzas `curl http://127.0.0.1:3000/lenta` (que demora 1500 ms) y 300 ms después envías `kill -TERM <PID>`, ¿qué recibe `curl` y qué secuencia de eventos JSON imprime el servidor en `stdout`?

<details>
<summary>Ver solución comentada</summary>

`curl` recibe la respuesta completa `ok` sin corte porque 1500 ms está dentro del plazo de 5000 ms. En consola el servidor registra en orden: `shutdown.started` (con `signal: "SIGTERM"`), luego al finalizar la petición `resources.closed` y finalmente `shutdown.completed`, terminando con código `0`.

</details>

**Respuesta esperada:** `curl` recibe `ok` normalmente y el servidor registra `shutdown.started` -> `resources.closed` -> `shutdown.completed` saliendo limpiamente antes del plazo de 5 s.

</details>

### Tema 5: Contexto por petición con AsyncLocalStorage y eventos con diagnostics_channel · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Propagar contexto por petición (`requestId`, usuario o traza) a través de cadenas `async/await` con `AsyncLocalStorage` sin pasarlo como parámetro a cada función.
- Publicar y suscribir eventos de instrumentación desacoplados usando `node:diagnostics_channel`.
- Comprobar el aislamiento de contexto cuando dos peticiones asíncronas con distintas duraciones se ejecutan concurrentemente.

> **Problema real:** Pasar `requestId` y `logger` manualmente como parámetro por cinco capas de funciones (`controller -> service -> repository -> helper`) contamina las firmas del dominio, y acoplar la capa de datos directamente a una librería de métricas dificulta mantenerla y probarla.

> **Modelo mental:** `AsyncLocalStorage` crea una "burbuja" de contexto que viaja automáticamente a través de promesas y timers nacidos dentro de `contexto.run(store, fn)`, mientras que `diagnostics_channel` actúa como un bus síncrono de costo casi nulo para emitir señales de observabilidad sin que el emisor sepa quién escucha.

#### CÓMO FUNCIONA
```mermaid
sequenceDiagram
    participant A as req-A
    participant B as req-B
    participant D as consultarRuta()
    participant O as Observabilidad
    A->>D: run(req-A): consulta ENV-1 (lenta)
    B->>D: run(req-B): consulta ENV-2 (rápida)
    D-->>O: publish(ENV-2) con contexto req-B
    D-->>O: publish(ENV-1) con contexto req-A
```

1. **Aislamiento de contexto concurrente:** `req-A` y `req-B` entran en paralelo a `consultarRuta()` envueltas en `AsyncLocalStorage.run()`, de modo que Node mantiene separado el almacén de cada petición aunque sus operaciones asíncronas se intercalen en el mismo Event Loop.
2. **Finalización fuera de orden sin mezcla:** Aunque `ENV-2` (`req-B`) termina antes que la consulta lenta `ENV-1` (`req-A`), `getStore()` dentro de cada continuación recupera exactamente el contexto de quien originó la llamada.
3. **Observabilidad desacoplada:** Al emitir `diagnostics_channel.publish()`, el suscriptor de observabilidad recibe cada evento ya correlacionado con su `req-B` o `req-A` sin tener que arrastrar el `requestId` como parámetro manual en todas las funciones.

#### Glosario del tema

- **`AsyncLocalStorage` (`node:async_hooks`)**
  - **Definición técnica:** Primitiva nativa de Node.js que mantiene un almacén de datos aislado por cadena de ejecución asíncrona (`run` / `getStore`), equivalente al almacenamiento local de hilo (*thread-local*) en modelos basados en Event Loop.
  - **En palabras sencillas:** Una mochila invisible que acompaña automáticamente a cada petición a través de todos sus `await` sin mezclarse con otras peticiones concurrentes.
  - **Ejemplo:** `contexto.run({ requestId }, async () => { ... })` y luego `contexto.getStore()?.requestId` dentro de `log()`.
  - **Error típico:** Mutar un objeto global compartido o asumir que `getStore()` siempre existe fuera de `run()` sin manejar `undefined` (`?.`).

- **`diagnostics_channel`**
  - **Definición técnica:** Módulo nativo de publicación/suscripción con canales nombrados pensado para instrumentación y telemetría con sobrecarga mínima cuando no hay suscriptores (`channel.hasSubscribers`).
  - **En palabras sencillas:** Un canal interno de avisos técnicos que permite medir consultas o eventos sin importar el logger ni el SDK de métricas dentro del código de negocio.
  - **Ejemplo:** `if (canalConsultas.hasSubscribers) canalConsultas.publish({ codigo, demoraMs });`.
  - **Error típico:** Construir objetos pesados antes de comprobar `hasSubscribers` o usar `diagnostics_channel` para lógica de negocio crítica en lugar de observabilidad.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```js
import { AsyncLocalStorage } from 'node:async_hooks';
import diagnostics_channel from 'node:diagnostics_channel';

const contexto = new AsyncLocalStorage();
const canalConsultas = diagnostics_channel.channel('rutaflow:consulta');

// Logger: no recibe el id por parámetro; lo lee del contexto actual.
function log(mensaje) {
  const id = contexto.getStore()?.requestId ?? 'sin-contexto';
  console.log(`[${id}] ${mensaje}`);
}

// Capa de datos: publica un evento de diagnóstico sin saber quién escucha.
async function consultarRuta(codigo, demoraMs) {
  await new Promise((listo) => setTimeout(listo, demoraMs));
  if (canalConsultas.hasSubscribers) canalConsultas.publish({ codigo, demoraMs });
  return `ruta de ${codigo}`;
}

// Observabilidad: se suscribe desde afuera y hereda el contexto de la petición.
diagnostics_channel.subscribe('rutaflow:consulta', ({ codigo }) => log(`métrica: consulta de ${codigo}`));

// Cada "petición" corre dentro de su propio contexto.
function atender(codigo, requestId, demoraMs) {
  return contexto.run({ requestId }, async () => {
    log(`inicio ${codigo}`);
    const ruta = await consultarRuta(codigo, demoraMs);
    log(`fin: ${ruta}`);
  });
}

await Promise.all([atender('ENV-1', 'req-A', 40), atender('ENV-2', 'req-B', 5)]);
log('fuera de cualquier petición');
```

```bash
cd academia-labs/node/contexto
node contexto.mjs
```

```text
[req-A] inicio ENV-1
[req-B] inicio ENV-2
[req-B] métrica: consulta de ENV-2
[req-B] fin: ruta de ENV-2
[req-A] métrica: consulta de ENV-1
[req-A] fin: ruta de ENV-1
[sin-contexto] fuera de cualquier petición
```

> **Trampa común:** Invocar `diagnostics_channel.publish(...)` de forma asíncrona desde un timer externo o cola desvinculada esperando que conserve el contexto de `AsyncLocalStorage`, o lanzar excepciones sin controlar dentro de un suscriptor de `diagnostics_channel` (lo que propaga el fallo al código de negocio que publicó el evento).

#### Ejercicio verificable 5
En `contexto.mjs`, ¿por qué el suscriptor de `diagnostics_channel` imprime `[req-B]` para `ENV-2` y `[req-A]` para `ENV-1` aunque `consultarRuta` nunca recibió `requestId` por parámetro y `req-B` terminó antes que `req-A`?

<details>
<summary>Ver solución comentada</summary>

Porque `atender` envuelve cada ejecución en `contexto.run({ requestId }, ...)`. Node.js propaga el store de `AsyncLocalStorage` a través del `setTimeout` y la promesa de `consultarRuta`, y como `canalConsultas.publish(...)` invoca al suscriptor de forma síncrona dentro de ese mismo contexto asíncrono, `log()` lee el `requestId` exacto de cada petición sin colisiones entre `req-A` y `req-B`.

</details>

**Respuesta esperada:** `AsyncLocalStorage` mantiene un store aislado por cada cadena `async` iniciada con `contexto.run(...)`, y `publish()` ejecuta al suscriptor síncronamente heredando el `requestId` de la petición activa.

</details>

### Tema 6: Métricas Prometheus y trazas distribuidas con OpenTelemetry · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Exponer métricas de contadores e histogramas HTTP en `/metrics` con `prom-client` evitando explosión de cardinalidad.
- Inicializar OpenTelemetry (`NodeSDK`) antes de cargar Express y emitir spans personalizados con atributos y manejo de errores.
- Cerrar correctamente el SDK de telemetría (`sdk.shutdown()`) durante el apagado del servidor para no perder trazas en búfer.

> **Problema real:** Los logs individuales cuentan qué ocurrió en una petición, pero no permiten ver en tiempo real la tasa de error, la latencia p95 por ruta ni en qué tramo exacto (HTTP, consulta SQL o llamada externa) se perdió el tiempo de una solicitud lenta.

> **Modelo mental:** Las métricas Prometheus (`Counter`, `Histogram`) agregan tendencias numéricas baratas etiquetadas por plantilla de ruta (`req.route?.path`, nunca por URL cruda con IDs), mientras que las trazas OpenTelemetry (`Span`) reconstruyen el árbol temporal de una petición concreta siempre que el SDK arranque antes que los módulos instrumentados.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  Init[1. Importar telemetry.js y sdk.start] --> App[2. Cargar Express + prom-client]
  App --> Req[Petición HTTP]
  Req --> Prom["Counter + Histogram (/metrics)"]
  Req --> OTel[Span OpenTelemetry + atributos]
  Shutdown[SIGTERM] --> Flush["server.close + sdk.shutdown()"]
```

1. **Instrumentación antes de cargar el servidor:** Importar `telemetry.js` y llamar a `sdk.start()` primero es crítico porque OpenTelemetry parchea los módulos de Node (`http`, `express`, drivers) en el momento en que se cargan; si Express se importa antes, los spans quedan incompletos.
2. **Doble señal por cada petición:** Cada request HTTP actualiza contadores e histogramas de latencia en `prom-client` (expuestos en `/metrics` para scraping de Prometheus) y simultáneamente genera un *span* de OpenTelemetry con ruta, estado y duración.
3. **Vaciado limpio en `SIGTERM`:** Al apagarse, el servidor cierra conexiones entrantes con `server.close` y espera a `sdk.shutdown()` para enviar los últimos *spans* en búfer al colector en lugar de perder las trazas del incidente.

#### Glosario del tema

- **Cardinalidad de etiquetas (Label cardinality)**
  - **Definición técnica:** Número total de combinaciones únicas de valores posibles en las etiquetas (`labelNames`) de una métrica Prometheus; cada combinación crea una serie temporal distinta en memoria.
  - **En palabras sencillas:** Cuántas variantes distintas tiene una etiqueta; si metes el ID de cada usuario o paquete como etiqueta, llenas la memoria de Prometheus y de tu proceso Node.
  - **Ejemplo:** Usar `req.route?.path ?? "unmatched"` (`"/paquetes/:id"`) en lugar de `req.originalUrl` (`"/paquetes/99182"`).
  - **Error típico:** Etiquetar métricas con `req.url`, `userId` o `requestId`, provocando explosión de series temporales y caídas por memoria.

- **Histograma (`client.Histogram`)**
  - **Definición técnica:** Tipo de métrica que clasifica observaciones (como duración en segundos) en cubetas (*buckets*) acumulativas predefinidas para calcular percentiles (p50, p95, p99) en Prometheus.
  - **En palabras sencillas:** Contar cuántas peticiones tardaron menos de 50 ms, 100 ms, 250 ms, etc., para medir la latencia real sin guardar cada número suelto.
  - **Ejemplo:** `buckets: [0.05, 0.1, 0.25, 0.5, 1, 2]` en `app_http_request_duration_seconds`.
  - **Error típico:** Calcular solo el promedio de latencia; un promedio de 120 ms puede ocultar que el 5 % de los usuarios espera 4 segundos.

- **Span de OpenTelemetry**
  - **Definición técnica:** Unidad básica de una traza distribuida que representa una operación con nombre, marca de inicio/fin, atributos, eventos y estado (`OK` o `ERROR`).
  - **En palabras sencillas:** Un cronómetro etiquetado que mide un paso concreto dentro de una petición y registra si falló.
  - **Ejemplo:** `const span = trace.getTracer("api-entregas").startSpan("paquetes.consultar"); ... finally { span.end(); }`.
  - **Error típico:** Crear un span y olvidar `span.end()` en un bloque `finally`, provocando fugas de memoria y trazas que nunca se exportan.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```bash
mkdir ejemplo-observabilidad
cd ejemplo-observabilidad
mkdir src
```

```json
{
  "name": "ejemplo-observabilidad",
  "private": true,
  "type": "module",
  "scripts": {
    "start": "node src/server.js"
  }
}
```

```bash
npm install express prom-client @opentelemetry/api @opentelemetry/sdk-node @opentelemetry/sdk-trace-node @opentelemetry/auto-instrumentations-node
```

```js
import { NodeSDK } from "@opentelemetry/sdk-node";
import { getNodeAutoInstrumentations } from "@opentelemetry/auto-instrumentations-node";
import {
  ConsoleSpanExporter,
  SimpleSpanProcessor,
} from "@opentelemetry/sdk-trace-node";

const sdk = new NodeSDK({
  spanProcessor: new SimpleSpanProcessor(new ConsoleSpanExporter()),
  instrumentations: [getNodeAutoInstrumentations()],
});

await sdk.start();

export { sdk };
```

```js
import express from "express";
import client from "prom-client";
import { SpanStatusCode, trace } from "@opentelemetry/api";

client.collectDefaultMetrics();

const requests = new client.Counter({
  name: "http_requests_total",
  help: "Requests",
  labelNames: ["route"],
});

const requestDuration = new client.Histogram({
  name: "app_http_request_duration_seconds",
  help: "Duración de solicitudes HTTP",
  labelNames: ["method", "route", "status_code"],
  buckets: [0.05, 0.1, 0.25, 0.5, 1, 2],
});

const app = express();

app.use((req, res, next) => {
  const stop = requestDuration.startTimer();
  res.on("finish", () => {
    const route = req.route?.path ?? "unmatched";
    requests.inc({ route });
    stop({
      method: req.method,
      route,
      status_code: String(res.statusCode),
    });
  });
  next();
});

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.get("/paquetes/:id", (req, res) => {
  const span = trace.getTracer("api-entregas").startSpan("paquetes.consultar");
  try {
    span.setAttribute("http.route", "/paquetes/:id");
    span.setAttribute("http.response.status_code", 200);
    res.json({ id: req.params.id, estado: "en-ruta" });
  } catch (error) {
    span.recordException(error);
    span.setStatus({ code: SpanStatusCode.ERROR });
    res.status(500).json({ error: "CONSULTA_FALLIDA" });
  } finally {
    span.end();
  }
});

app.get("/fallo", (_req, res) => {
  res.status(500).json({ error: "FALLO_DELIBERADO" });
});

app.get("/metrics", async (_req, res) => {
  res.type(client.register.contentType);
  res.end(await client.register.metrics());
});

export default app;
```

```js
const { sdk } = await import("./telemetry.js");
const { default: app } = await import("./app.js");

const server = app.listen(3000, () => {
  console.log("http://127.0.0.1:3000");
});

process.once("SIGTERM", () => {
  server.close(async () => {
    try {
      await sdk.shutdown();
    } catch (error) {
      console.error("No se pudo cerrar OpenTelemetry", error);
      process.exitCode = 1;
    }
  });
});
```

> **Trampa común:** Importar `app.js` (que carga `express` y `http`) con `import` estático antes de iniciar `NodeSDK`. La auto-instrumentación de OpenTelemetry necesita registrar sus hooks antes de que se carguen los módulos objetivo; por eso el arranque importa dinámicamente `./telemetry.js` primero y `./app.js` después.

#### Ejercicio verificable 6
En `src/app.js`, ¿por qué el middleware de métricas usa `req.route?.path ?? "unmatched"` en lugar de `req.path` o `req.url`, y qué verías en `/metrics` tras consultar `/paquetes/RF-1` y `/paquetes/RF-2`?

<details>
<summary>Ver solución comentada</summary>

Usar `req.route?.path` agrupa ambas peticiones bajo la misma etiqueta `route="/paquetes/:id"` en lugar de crear una serie temporal distinta por cada ID de paquete. Así, en `/metrics` verás `http_requests_total{route="/paquetes/:id"} 2`, evitando una explosión de cardinalidad en Prometheus y en la memoria de Node.js.

</details>

**Respuesta esperada:** `req.route?.path` mantiene la cardinalidad acotada agrupando todas las llamadas bajo `route="/paquetes/:id"`, por lo que `/metrics` incrementa el mismo contador a `2` en vez de crear series distintas por cada ID.

</details>

> **Hacia dónde vamos:** En el [Módulo 10: Seguridad](/curso/node/10) continuarás dentro de tu misma carpeta viva `~/labs/node/aurora-node` (sin empezar en carpetas desconectadas) para avanzar hacia **Seguridad en Node**.
