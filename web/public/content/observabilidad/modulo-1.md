# Módulo 1: Logging centralizado


## Aprende construyendo


### Tema 1: Logging estructurado (JSON) · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Emitir logs estructurados en formato JSON desde una aplicación con campos semánticos consistentes (`level`, `service`, `timestamp`, `msg`).
- Consultar y filtrar eventos de error directamente sobre los campos JSON con `jq` sin depender de expresiones regulares frágiles sobre texto libre.

> **Problema real:** Una API escribe logs en texto libre multilínea con trazas en español e inglés mezcladas; durante un incidente de base de datos, `grep "Error"` arroja falsos positivos de mensajes de usuario y los pipelines de ingesta parten los stack traces en docenas de eventos rotos.

> **Modelo mental:** Tratar los logs como **flujos de eventos estructurados** (un objeto JSON por línea en `stdout`, formato NDJSON) transforma la depuración de un problema de búsqueda de texto a una consulta de base de datos: cada atributo (`level`, `componente`, `correlationId`) queda indexable y tipado desde el origen.

#### Glosario del tema
- **Log estructurado (NDJSON):** Registro donde cada evento se imprime como una única línea JSON válida hacia `stdout`, evitando ambigüedad en saltos de línea o delimitadores.
- **Campo de contexto:** Atributo clave-valor explícito (como `componente: "conexion-db"`) que permite filtrar y agregar eventos sin parsear texto en tiempo de consulta.
- **`jq -rR 'fromjson?'`:** Patrón de consola que lee líneas de texto arbitrario e ignora de forma segura aquellas que no sean JSON válido antes de aplicar filtros.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```
┌── Texto libre ──────────────────┐   ┌── Estructurado (JSON) ────────────────┐
│ "Error conectando a la BD a las 14:32" │   │ {"level":"error","service":"api",         │
│ Solo buscable por coincidencia de texto │   │  "timestamp":"14:32","msg":"timeout db"}    │
└─────────────────────────┘   │ Filtrable por CADA campo independientemente  │
                                 └───────────────────────────────┘
```

```bash
mkdir -p academia-devops/src/modulo10/logging-estructurado
cd academia-devops/src/modulo10/logging-estructurado
```

Crea el archivo `app.js`:

```js
const http = require('node:http');
function logTextoLibre(msg) { console.log(`[${new Date().toISOString()}] ${msg}`); }
function logEstructurado(nivel, campos) {
  console.log(JSON.stringify({ level: nivel, service: 'api', timestamp: new Date().toISOString(), ...campos }));
}
http.createServer((req, res) => {
  logTextoLibre(`peticion recibida en ${req.url}`);
  logEstructurado('info', { msg: 'peticion recibida', ruta: req.url });
  if (req.url === '/error') {
    logTextoLibre('Error conectando a la base de datos');
    logEstructurado('error', { msg: 'timeout conectando a db', componente: 'conexion-db' });
  }
  res.end('ok');
}).listen(3000);
```

```bash
docker run -d --name logging-app -p 3020:3000 -v "$(pwd)":/app -w /app node:22-alpine node app.js
```

```bash
curl -s http://localhost:3020/ >/dev/null
curl -s http://localhost:3020/error >/dev/null
docker logs logging-app 2>&1 | grep "level.*error"
# -R lee cada línea como texto; fromjson? descarta las que no son JSON
docker logs logging-app 2>&1 | jq -rR 'fromjson? | select(.level == "error") | "\(.componente) -> \(.msg)"'
```

> **Trampa común:** Volcar objetos enormes no acotados o datos sensibles (tokens JWT, contraseñas, PII de clientes) dentro de `JSON.stringify`, o cambiar el tipo de un mismo campo entre logs (a veces `status: 500` numérico y otras `status: "500"` string), provocando fallos de mapeo en el indexador.

#### Ejercicio verificable 1
Observa `app.js` en este tema: el servidor imprime tanto `logTextoLibre(...)` como `logEstructurado(...)` en `stdout`. ¿Por qué el comando `jq -rR 'fromjson? | select(.level == "error") | "\(.componente) -> \(.msg)"'` no falla al encontrarse con las líneas de texto libre?

**Respuesta esperada:** Porque `fromjson?` (con el operador `?` de supresión de errores) convierte en vacío/descarta silenciosamente cualquier línea que no pueda parsearse como JSON válido, procesando únicamente las líneas emitidas por `logEstructurado`.

</details>

### Tema 2: Pipeline ELK/EFK · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Describir las tres responsabilidades de un pipeline de logging centralizado: recolección, indexación y visualización.
- Diagnosticar en qué etapa del flujo (agente recolector, Elasticsearch o Kibana) se pierde o retrasa un evento de log.

> **Problema real:** Un contenedor muere por `OOMKilled` y Kubernetes lo reemplaza en segundos; si los logs solo vivían en el nodo local sin un recolector enviándolos fuera, al investigar el incidente minutos después ya no queda rastro de qué ocurrió antes de la caída.

> **Modelo mental:** La observabilidad de logs desacopla **producción** (la app escribe rápido a `stdout` sin saber dónde se guarda) de **transporte** (Filebeat/Fluentd lee el disco del nodo con tolerancia a caídas), **almacenamiento/indexación** (Elasticsearch invierte todos los campos para búsqueda rápida) y **exploración** (Kibana).

#### Glosario del tema
- **Agente recolector (Filebeat / Fluentd / Fluent Bit):** Demonio por nodo que lee los logs de contenedores desde disco, añade metadatos (pod, namespace) y los envía en lotes al backend.
- **Índice invertido:** Estructura de datos usada por Elasticsearch que mapea cada término del documento a la lista de logs donde aparece para búsquedas de texto completo.
- **Estado de clúster (`_cluster/health`):** Indicador de salud (`green`, `yellow`, `red`) que refleja si los shards primarios y réplicas de Elasticsearch están asignados.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```
┌──────────────────────────┐
│ App (genera logs JSON)      │
└──────────┬───────────────┘
           │
┌──────────▼───────────────┐
│ Filebeat/Fluentd (recolecta) │
└──────────┬───────────────┘
           │
┌──────────▼───────────────┐
│ Elasticsearch (indexa todo)  │
└──────────┬───────────────┘
           │
┌──────────▼───────────────┐
│ Kibana (búsqueda y visual.)  │
└──────────────────────────┘
```

```bash
mkdir -p academia-devops/src/modulo10/elk && cd academia-devops/src/modulo10/elk
docker run -d --name elasticsearch-demo -p 9200:9200 \
  -e "discovery.type=single-node" -e "xpack.security.enabled=false" \
  elasticsearch:8.15.0
sleep 25
curl -s http://localhost:9200/_cluster/health | jq . | grep status
curl -s -X POST http://localhost:9200/logs-app/_doc -H "Content-Type: application/json" \
  -d '{"level":"error","service":"api","msg":"timeout conectando a db","timestamp":"2026-01-01T14:32:00Z"}'
```

```bash
sleep 2
curl -s -X GET "http://localhost:9200/logs-app/_search?q=timeout" | jq . | grep -A2 '"_source"'
```

> **Trampa común:** Configurar la aplicación para enviar logs por red directamente a Elasticsearch de forma síncrona o sin buffer: si Elasticsearch entra en mantenimiento o sufre un pico de latencia, la propia aplicación se bloquea o pierde memoria intentando retener logs.

#### Ejercicio verificable 2
Los desarrolladores reportan que un microservicio está imprimiendo errores en `kubectl logs`, pero al buscar en Kibana no aparece ningún evento nuevo en la última hora. ¿Qué etapa del pipeline EFK debes revisar primero y cómo confirmas si Elasticsearch sí está sano e indexando?

**Respuesta esperada:** Hay que revisar primero el agente recolector (Filebeat/Fluentd/Fluent Bit) verificando sus logs de envío y permisos de lectura; para confirmar que Elasticsearch está sano e indexando, consultas `GET /_cluster/health` y pruebas una inserción/búsqueda directa sobre el índice.

</details>

### Tema 3: Loki + Grafana como alternativa ligera · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Contrastar el modelo de indexación completa de Elasticsearch frente a la indexación exclusiva de etiquetas de Grafana Loki.
- Escribir consultas LogQL eficientes filtrando primero por selectores de flujo (*stream labels*) antes de aplicar filtros de línea (`|=`).

> **Problema real:** Un equipo guarda terabytes diarios de logs de acceso en Elasticsearch pagando más por la infraestructura de logging que por la propia aplicación, debido al costo en RAM y disco de indexar cada palabra de cada línea de log.

> **Modelo mental:** Loki aplica la filosofía de Prometheus a los logs ("como Prometheus, pero para logs"): en lugar de indexar el texto del mensaje, solo indexa un conjunto pequeño de **etiquetas** (`{service="api", level="error"}`) y comprime los bloques de texto crudo en almacenamiento de objetos barato.

#### Glosario del tema
- **Stream de Loki:** Secuencia de líneas de log que comparten exactamente el mismo conjunto de etiquetas clave-valor (`service`, `env`, `namespace`).
- **LogQL:** Lenguaje de consulta de Loki que combina selectores de etiquetas (`{service="api"}`) con filtros de tubería (`|= "timeout"`, `| json`).
- **Cardinalidad de etiquetas:** Número total de combinaciones únicas de valores en las etiquetas; usar valores ilimitados como `request_id` o `user_id` como label en Loki degrada gravemente el índice.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```
┌── Elasticsearch ──────────────┐   ┌── Loki ────────────────────────┐
│ Indexa TODO el contenido completo │   │ Indexa SOLO labels (service, nivel)  │
│ Búsqueda de texto libre: RÁPIDA    │   │ Búsqueda de texto: requiere filtrar     │
│ Coste operativo: ALTO                │   │ por labels primero; coste: BAJO           │
└─────────────────────────┘   └───────────────────────────┘
```

```bash
mkdir -p academia-devops/src/modulo10/loki && cd academia-devops/src/modulo10/loki
docker run -d --name loki-demo -p 3100:3100 grafana/loki:3.1.0
sleep 8
TS=$(date +%s%N)
curl -s -X POST http://localhost:3100/loki/api/v1/push -H "Content-Type: application/json" -d "{
  \"streams\": [{
    \"stream\": {\"service\":\"api\",\"level\":\"error\"},
    \"values\": [[\"$TS\", \"timeout conectando a db, componente conexion-db\"]]
  }]
}"
```

```bash
sleep 2
curl -s -G "http://localhost:3100/loki/api/v1/query" --data-urlencode 'query={service="api",level="error"}' | jq . | grep -A1 '"values"'
curl -s -G "http://localhost:3100/loki/api/v1/query" --data-urlencode 'query={service="api"} |= "timeout"' | jq . | grep result
```

> **Trampa común:** Promover campos únicos por petición como `trace_id`, `ip_cliente` o `user_id` a **labels** de Loki igual que `service`: se crean millones de streams diminutos que saturan memoria y almacenamiento de índices. Esos IDs deben ir dentro del cuerpo JSON de la línea y buscarse con `|= "id"` o `| json`.

#### Ejercicio verificable 3
Compara las dos consultas LogQL ejecutadas en el laboratorio: `{service="api",level="error"}` y `{service="api"} |= "timeout"`. ¿Qué parte de la segunda consulta usa el índice de Loki y qué parte escanea el contenido comprimido de los chunks?

**Respuesta esperada:** `{service="api"}` usa el índice de etiquetas de Loki para localizar rápidamente los streams del servicio `api`; luego `|= "timeout"` descomprime y filtra secuencialmente el texto de esos streams buscando la subcadena `"timeout"`.

</details>

### Tema 4: Correlation ID a través de servicios · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Generar un `correlationId` único en el punto de entrada cuando una petición llega sin identificador previo.
- Propagar la cabecera `x-correlation-id` en llamadas salientes entre microservicios para reconstruir un flujo completo en los logs centralizados.

> **Problema real:** Un checkout falla intermitentemente entre cuatro microservicios concurrentes (`api-gateway` -> `pagos` -> `inventario` -> `notificaciones`); cada servicio registra sus errores, pero con cientos de peticiones por segundo es imposible saber qué error del servicio de inventario corresponde a la petición fallida del usuario.

> **Modelo mental:** Un `correlationId` (precursor del `trace_id` en trazabilidad distribuida) actúa como el número de expediente compartido de una transacción: nace en la frontera del sistema (o se respeta si ya viene de un proxy), viaja en los headers HTTP/mensajes de cola y se imprime en cada línea de log estructurado.

#### Glosario del tema
- **Correlation ID:** Identificador único por petición de negocio que permite agrupar todos los logs generados a través de múltiples servicios.
- **Propagación de contexto:** Reenvío explícito de metadatos de trazabilidad (como `x-correlation-id` o `traceparent` W3C) en cada llamada HTTP o evento asíncrono saliente.
- **`crypto.randomUUID()`:** API estándar de Node.js para generar identificadores UUID v4 con bajísima probabilidad de colisión entre peticiones concurrentes.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```
Petición del usuario ──▶ Servicio A (correlationId: abc-123, genera nuevo)
                              │  propaga la cabecera x-correlation-id
                              ▼
                         Servicio B (correlationId: abc-123, mismo ID)

Buscar "abc-123" en el sistema centralizado
   ──▶ reconstruye el flujo completo: A ──▶ B, con tiempos de cada etapa
```

```bash
mkdir -p academia-devops/src/modulo10/correlation-id && cd academia-devops/src/modulo10/correlation-id
```

Crea el archivo `servicio-b.js`:

```js
const http = require('node:http');
http.createServer((req, res) => {
  const correlationId = req.headers['x-correlation-id'] ?? 'sin-id';
  console.log(JSON.stringify({ level: 'info', service: 'B', correlationId, msg: 'procesando en B' }));
  res.end('respuesta de B');
}).listen(3001);
```

Crea el archivo `servicio-a.js`:

```js
const http = require('node:http');
http.createServer((req, res) => {
  const correlationId = req.headers['x-correlation-id'] ?? crypto.randomUUID();
  console.log(JSON.stringify({ level: 'info', service: 'A', correlationId, msg: 'recibida, llamando a B' }));
  http.get({ host: 'localhost', port: 3001, path: '/', headers: { 'x-correlation-id': correlationId } }, (respB) => {
    let datos = '';
    respB.on('data', (c) => datos += c);
    respB.on('end', () => res.end(`A dice: ${datos}, correlationId: ${correlationId}`));
  });
}).listen(3000);
const crypto = require('node:crypto');
```

```bash
docker network create correlacion-red 2>/dev/null || true
docker run -d --name servicio-b --network correlacion-red -v "$(pwd)":/app -w /app -p 3031:3001 node:22-alpine node servicio-b.js
docker run -d --name servicio-a --network correlacion-red -v "$(pwd)":/app -w /app -p 3030:3000 node:22-alpine node servicio-a.js
```

```bash
sleep 2
curl -s http://localhost:3030/
echo
docker logs servicio-a 2>&1 | tail -1
docker logs servicio-b 2>&1 | tail -1
```

> **Trampa común:** Generar un UUID nuevo en cada microservicio en lugar de reutilizar `req.headers['x-correlation-id']` cuando ya viene presente, o lanzar `servicio-a` y `servicio-b` en contenedores separados intentando que `servicio-a` llame a `host: 'localhost'` (que dentro del contenedor apunta a sí mismo, no al contenedor `servicio-b`).

#### Ejercicio verificable 4
Observa `servicio-a.js` y `servicio-b.js`: si ejecutas `curl -H "x-correlation-id: pedido-99" http://localhost:3030/`, ¿qué valor imprimen los logs de `servicio-a` y `servicio-b` en el campo `correlationId`, y por qué en Docker Compose o red compartida habría que sustituir `host: 'localhost'` por `host: 'servicio-b'` en `servicio-a.js`?

**Respuesta esperada:** Ambos imprimen `"correlationId":"pedido-99"`, porque `servicio-a` respeta la cabecera entrante antes de generar un UUID nuevo y la reenvía a `B`. En contenedores separados dentro de `correlacion-red`, `localhost` dentro de `servicio-a` apunta al propio contenedor `servicio-a`, por lo que debe apuntar al nombre DNS `servicio-b` (puerto `3001`).

</details>
