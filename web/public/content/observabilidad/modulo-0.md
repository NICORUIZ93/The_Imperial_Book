# Módulo 0: Logs estructurados JSON desde cero

> **Tu punto de partida real:** Empiezas desde cero absoluto sin asumir experiencia previa operando sistemas distribuidos. Si alguna vez imprimiste `console.log("Error en pago")` o `print("Fallo")` y luego tardaste horas buscando a qué usuario afectó o en qué petición ocurrió, aquí aprendes a emitir **logs estructurados JSON**, escribir limpio a `stdout`/`stderr` sin llenar el disco, y propagar **Correlation IDs** entre peticiones.

> **De dónde venimos:** Empiezas desde cero absoluto en el proyecto **Operar Tienda Aurora con SLO**. Crea tu espacio de trabajo con `mkdir -p ~/labs/observabilidad/m0 && cd ~/labs/observabilidad/m0` (herramientas base: JSON Logging, 12-Factor, HTTP Headers); cada tema siguiente evoluciona paso a paso sobre este mismo laboratorio.

## Aprende construyendo

### Tema 1: Por qué los logs en texto libre fallan y cómo diseñar eventos JSON · Básico · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar por qué los logs en texto libre (`INFO Usuario 42 pago 150 OK`) rompen las búsquedas y alertas automáticas al escalar;
- diseñar un esquema consistente de **evento JSON en una sola línea** con campos estándar (`timestamp`, `level`, `service`, `msg`, campos de contexto);
- distinguir datos seguros de contexto frente a **PII / secretos** que jamás deben imprimirse en logs.

> **Antes de seguir:** Un **log** no es un diario personal para leer a ojo cuando estás aburrido en local; en producción es una **fuente de datos consultable por máquinas** entre decenas de réplicas simultáneas.

> **Problema real:** Diez instancias de tu API escriben líneas como `2026-10-01 Error pagando orden 881: timeout\n  at PagoService.cobrar (line 42)`. Cuando buscas con `grep` o un agregador central qué errores ocurrieron en el último cuarto de hora, el stacktrace partido en 15 líneas rompe cada evento en pedazos desconectados y no puedes filtrar fácilmente `duration_ms > 2000` ni agrupar por código de error.

> **Modelo mental:**
> - Un **log en texto libre** es como anotar ventas en una libreta de papel con frases distintas cada día (*"Hoy vino Ana y compró algo"*): imposible sacar totales con Excel.
> - Un **log estructurado JSON** es una **fila tipada de hoja de cálculo en formato `NDJSON`** (una línea JSON completa por evento): cada evento tiene exactamente las mismas columnas (`"ts"`, `"level"`, `"service"`, `"order_id"`, `"duration_ms"`), permitiendo filtrar, contar y graficar al instante sin expresiones regulares frágiles.

#### Cómo funciona

```mermaid
flowchart LR
  Text["Texto libre multilínea"] -->|"Rompe parsers y grep"| Chaos["15 líneas sueltas sin estructura"]
  JSON["1 evento = 1 línea JSON válida"] -->|"Campos fijos: ts, level, service, msg"| Query["Filtro exacto: level=error AND duration_ms>500"]
```

1. **Esquema mínimo universal:** Incluye siempre `ts` en ISO-8601 UTC (`2026-10-01T12:00:00.123Z`), `level` (`debug`, `info`, `warn`, `error`), `service` (nombre del servicio) y `event`/`msg`.
2. **Un evento = una sola línea:** Incluso los errores con *stacktrace* deben serializarse dentro de un campo `"error": { "message": "...", "stack": "..." }` para que el salto de línea quede escapado como `\n` dentro del único objeto JSON.
3. **Cero secretos ni PII cruda:** Nunca registres contraseñas, tokens `Authorization`, números de tarjeta ni datos personales sensibles en logs; enmascara o redacta antes de serializar.

#### Glosario del tema
- **Log estructurado JSON (NDJSON):** Formato de registro donde cada evento es un objeto JSON completo serializado en una única línea, con campos tipados y nombres consistentes.
- **PII (*Personally Identifiable Information*):** Información personal identificable (correos, documentos, tarjetas, tokens) que debe redactarse u omitirse de los registros por seguridad y cumplimiento.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Operar Tienda Aurora con SLO** · Carpeta `~/labs/observabilidad/m0` · Archivo/entorno terminal en `~/labs/observabilidad/m0` · Estado previo: arrancas limpio en `~/labs/observabilidad/m0` tras completar la preparación inicial del capítulo · Ejecución: `mkdir -p ~/obs-lab-m0 && cd ~/obs-lab-m0`.

Crea una utilidad ligera de logging JSON en Node.js (sin dependencias externas, equivalente a `pino` o `structlog` en Python) y comprueba cómo cada línea emitida puede consultarse directamente con `jq`:

```bash
mkdir -p ~/obs-lab-m0 && cd ~/obs-lab-m0
cat <<'EOF' > logger.mjs
export function log(level, event, fields = {}) {
  const entry = {
    ts: new Date().toISOString(),
    level,
    service: process.env.SERVICE_NAME || 'checkout-api',
    event,
    ...fields,
  };
  const line = JSON.stringify(entry);
  if (level === 'error') {
    process.stderr.write(line + '\n');
  } else {
    process.stdout.write(line + '\n');
  }
}

log('info', 'http_request', { method: 'POST', path: '/pagos', status: 201, duration_ms: 42 });
log('error', 'payment_timeout', { order_id: 'ord-991', duration_ms: 3012, retryable: true });
EOF

node logger.mjs 2>&1
node logger.mjs 2>&1 | jq -c 'select(.level == "error") | {ts, event, order_id, duration_ms}'
```

> **Salida esperada:** Imprime dos líneas JSON limpias (una en `stdout`, otra en `stderr`); el filtro `jq` selecciona al instante únicamente el evento `error` extrayendo `order_id` y `duration_ms` sin ninguna expresión regular.

> **Trampa común:** Usar `JSON.stringify(entry, null, 2)` ("pretty print") en producción: convierte un solo evento en diez líneas separadas, rompiendo cualquier recolector que lee línea por línea. El formateo legible se hace solo en desarrollo local (por ejemplo pasando la salida por `jq` o `pino-pretty`).

> **Si algo falla:**
> - **`jq: command not found`:** Puedes verificar exactamente igual con `node -e "for (const l of require('fs').readFileSync(0,'utf8').trim().split('\n')) { const o=JSON.parse(l); if(o.level==='error') console.log(o); }"`.

> **Dudas frecuentes:**
> - *¿Qué librería real conviene usar en producción?* En Node.js destaca **`pino`** (extremadamente rápida, JSON nativo), en Python **`structlog`**, en Go **`log/slog`** (incluido en la librería estándar desde Go 1.21) y en Java **`logstash-logback-encoder`**.

#### Ejercicio verificable 1
¿Por qué los stacktraces o mensajes multilínea nunca deben imprimirse en crudo con saltos de línea reales en un archivo de logs de contenedores?

**Respuesta esperada:** Porque cada línea física se procesa como un evento distinto, rompiendo el parseo JSON y separando el error de sus metadatos
</details>

### Tema 2: Niveles de log, salida a `stdout` y rotación sin llenar el disco · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- aplicar criterios claros para elegir entre **`DEBUG`**, **`INFO`**, **`WARN`** y **`ERROR`** sin generar ruido ni ceguera;
- explicar el patrón **12-Factor App** de escribir logs exclusivamente a **`stdout`/`stderr`** en contenedores;
- configurar rotación de logs en el runtime (`json-file` con `max-size` y `max-file`) para impedir caídas por disco lleno.

> **Antes de seguir:** Dejar `LOG_LEVEL=debug` encendido en producción imprime millones de líneas triviales por minuto que disparan tu factura de almacenamiento y ocultan los errores reales; al revés, escribir a archivos locales dentro del contenedor llena el disco en silencio.

> **Problema real:** Una aplicación Spring o Node configura su propia librería para escribir hacia `/app/logs/app.log` dentro del contenedor Docker. Primero, ni `docker logs` ni `kubectl logs` ven nada; segundo, nadie configuró límite de rotación y a los veinte días el disco del servidor llega al 100 % de ocupación tumbando la base de datos vecina.

> **Modelo mental:**
> - **Tu app** es únicamente una **fuente que emite eventos por un tubo estándar** (`stdout` para flujo normal, `stderr` para errores), sin preocuparse jamás por rutas de carpetas ni archivos rotados (*12-Factor*).
> - **La plataforma** (Docker Engine, `kubelet` o un agente recolector) recoge ese flujo del tubo, aplica siempre un **tope rígido de disco** (`max-size: 10m`, `max-file: 3` -> máximo `30 MB`) y lo envía al almacén central.
> - Y la **escala de niveles** regula el volumen al instante con una variable `LOG_LEVEL`: `ERROR` (fallo que requiere atención o degradó una petición), `WARN` (anomalía recuperada o reintento), `INFO` (hitos de negocio/peticiones clave en producción), `DEBUG` (traza detallada solo en desarrollo o depuración temporal).

#### Cómo funciona

```mermaid
flowchart LR
  App["App (LOG_LEVEL=info)"] -->|"Emite JSON solo a stdout/stderr"| Runtime["Docker / Kubernetes runtime"]
  Runtime -->|"Rotación acotada: max-size=10m max-file=3"| Disk["Disco seguro (<= 30 MB)"]
  Runtime -->|"Lee agente recolector"| Central["Loki / CloudWatch / OpenSearch"]
```

1. **Regla estricta de niveles:** Nunca loguees como `ERROR` un `404 Not Found` normal de un usuario o un parámetro inválido `400 Bad Request`; reserva `ERROR` para fallos inesperados del servidor (`5xx`) o dependencias caídas, o tus alertas basadas en logs perderán credibilidad.
2. **Cambio dinámico de nivel:** Lee `LOG_LEVEL` desde variable de entorno al arrancar (`info` en producción, `debug` en desarrollo).
3. **Rotación garantizada en el host:** En Docker Compose usa siempre `logging: driver: json-file, options: { max-size: "10m", max-file: "3" }`; en Kubernetes, `kubelet` rota automáticamente los logs de contenedores por tamaño (`containerLogMaxSize`, `containerLogMaxFiles`).

#### Glosario del tema
- **12-Factor Logs (`stdout`/`stderr`):** Principio por el cual una aplicación trata los registros como un flujo continuo de eventos emitido a la salida estándar, delegando el enrutamiento y la rotación al entorno de ejecución.
- **Rotación de logs (`max-size` / `max-file`):** Política del runtime que corta los archivos de log al alcanzar un tamaño máximo y elimina los fragmentos más antiguos para garantizar un uso acotado de disco.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Operar Tienda Aurora con SLO** · Carpeta `~/labs/observabilidad/m0` · Archivo/entorno `compose.yaml` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/observabilidad/m0` · Ejecución: `cd ~/obs-lab-m0`.

Añade filtrado real por `LOG_LEVEL` jerárquico al logger JSON y comprueba cómo cambia la salida según la variable de entorno, junto al bloque obligatorio de rotación segura en `compose.yaml`:

```bash
cd ~/obs-lab-m0
cat <<'EOF' > logger-niveles.mjs
const LEVELS = { debug: 10, info: 20, warn: 30, error: 40 };
const minLevel = LEVELS[(process.env.LOG_LEVEL || 'info').toLowerCase()] ?? 20;

export function log(level, event, fields = {}) {
  if ((LEVELS[level] ?? 99) < minLevel) return;
  const line = JSON.stringify({
    ts: new Date().toISOString(),
    level,
    service: 'pagos-api',
    event,
    ...fields,
  });
  (level === 'error' ? process.stderr : process.stdout).write(line + '\n');
}

log('debug', 'payload_crudo', { bytes: 512 });
log('info', 'pago_iniciado', { order_id: 'o-10' });
log('warn', 'reintento_pasarela', { intento: 2 });
log('error', 'pasarela_caida', { code: 'ETIMEDOUT' });
EOF

echo "--- Con LOG_LEVEL=warn ---"
LOG_LEVEL=warn node logger-niveles.mjs 2>&1
echo "--- Con LOG_LEVEL=debug ---"
LOG_LEVEL=debug node logger-niveles.mjs 2>&1
```

> **Salida esperada:** Con `LOG_LEVEL=warn` imprime exclusivamente `warn` y `error` (silenciando `debug` e `info` sin coste de serialización); con `LOG_LEVEL=debug` aparecen los cuatro eventos.

> **Trampa común:** Calcular cadenas pesadas o ejecutar `JSON.stringify(objetoGigante)` **antes** de comprobar si `minLevel` permite ese nivel de log: desperdicias CPU serializando millones de objetos `debug` que luego tiras a la basura. Verifica primero el nivel antes de formatear nada.

> **Si algo falla:**
> - **`docker logs` no muestra nada aunque el contenedor corre:** Tu aplicación o framework (como Nginx apuntando a `/var/log/nginx/access.log` o Winston con `File` transport) está escribiendo a un archivo interno en lugar de `/dev/stdout` y `/dev/stderr`.

> **Dudas frecuentes:**
> - *¿Si uso `LOG_LEVEL=info` en producción, cómo depuro un fallo raro que ocurre solo una vez al día?* Sube temporalmente `LOG_LEVEL=debug` en una sola réplica, o mejor aún, emite logs estructurados ricos en `info`/`error` junto con **trazas distribuidas** (Módulo 4 y 5).

#### Ejercicio verificable 2
De acuerdo con el patrón 12-Factor App para aplicaciones en contenedores, ¿hacia dónde debe escribir sus logs tu proceso en lugar de crear archivos `.log` dentro de la imagen?

**Respuesta esperada:** stdout y stderr (salida estándar y error estándar)
</details>

### Tema 3: Correlation ID y `request_id` para seguir una petición completa · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar por qué un **Correlation ID (`X-Request-ID`)** es indispensable cuando múltiples usuarios y microservicios se entrelazan en el mismo segundo;
- generar un `request_id` único en el punto de entrada si el cliente no lo envió y propagarlo automáticamente a servicios internos;
- filtrar de punta a punta la historia exacta de una sola petición fallida a través de varios servicios.

> **Antes de seguir:** Cuando 500 usuarios compran al mismo segundo, los logs de `api-gateway`, `pagos` y `inventario` aparecen totalmente mezclados cronológicamente; sin un hilo conductor común es imposible saber qué línea de `inventario` corresponde a qué fallo en `pagos`.

> **Problema real:** Un cliente reporta que su pedido dio error a las 14:22. Abres los logs de `pagos` y ves 20 errores en ese segundo; abres `inventario` y ves 40 advertencias mezcladas de otros clientes. No hay forma de saber cuál fallo de `inventario` causó el error exacto de ese cliente.

> **Modelo mental:** Un **Correlation ID (`request_id`)** es el **número de localizador de equipaje** que ponen en tu maleta al entrar en el aeropuerto (`req-8f2a...`):
> - Si llegas al mostrador de entrada (**API Gateway / Primer servicio**) sin etiqueta, él te imprime un UUID nuevo (`X-Request-ID: req-8f2a...`) y lo devuelve también en la cabecera de respuesta HTTP para que soporte lo vea.
> - Cada vez que ese servicio llama al siguiente microservicio (`pagos` -> `inventario`), le pasa la misma etiqueta en la cabecera HTTP **`X-Request-ID`** (en sistemas OpenTelemetry modernos este papel lo amplía `traceparent` con `trace_id`).
> - Así, cada línea de log JSON en **todos** los servicios lleva `"request_id": "req-8f2a..."`. Al filtrar por ese único ID, reconstruyes la película completa de esa petición en milisegundos.

#### Cómo funciona

```mermaid
sequenceDiagram
  Client->>ServicioA: GET /comprar (sin X-Request-ID)
  Note right of ServicioA: Genera request_id = req-7a9c
  ServicioA->>LogA: {"level":"info","request_id":"req-7a9c","event":"inicio"}
  ServicioA->>ServicioB: POST /reservar (Header X-Request-ID: req-7a9c)
  ServicioB->>LogB: {"level":"error","request_id":"req-7a9c","event":"sin_stock"}
  ServicioA-->>Client: 502 + Header X-Request-ID: req-7a9c
```

1. **Reutiliza si ya existe, genera si falta:** `const reqId = req.headers['x-request-id'] || crypto.randomUUID()`. Nunca generes un ID nuevo en `ServicioB` si `ServicioA` ya te lo pasó por cabecera.
2. **Propágalo sin pasarlo a mano en cada función:** Usa mecanismos de contexto asíncrono del lenguaje (como **`AsyncLocalStorage`** en Node.js o **`contextvars`** en Python) para que cualquier `log(...)` profundo lea el `request_id` actual automáticamente sin ensuciar la firma de cada función.
3. **Devuélvelo al cliente:** Incluir `X-Request-ID` en la respuesta HTTP permite que cuando un usuario o frontend reporte un fallo, te entregue el código exacto para localizar su traza al instante.

#### Glosario del tema
- **Correlation ID (`request_id` / `X-Request-ID`):** Identificador único asignado al entrar una petición al sistema y propagado por cabeceras entre todos los servicios involucrados para correlacionar sus registros.
- **`AsyncLocalStorage`:** API estándar de Node.js que conserva contexto aislado por petición a través de llamadas asíncronas (`async/await`) sin pasar variables manualmente por cada función.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Operar Tienda Aurora con SLO** · Carpeta `~/labs/observabilidad/m0` · Archivo/entorno terminal en `~/labs/observabilidad/m0` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/observabilidad/m0` · Ejecución: `cd ~/obs-lab-m0`.

Implementa dos servicios reales comunicándose por HTTP (`gateway` -> `inventario`) usando **`AsyncLocalStorage`** nativo de Node.js para propagar `X-Request-ID` automáticamente en cada línea JSON emitida y filtra luego por ese `request_id`:

```bash
cd ~/obs-lab-m0
cat <<'EOF' > correlacion-demo.mjs
import http from 'node:http';
import crypto from 'node:crypto';
import { AsyncLocalStorage } from 'node:async_hooks';

const ctx = new AsyncLocalStorage();

function log(level, service, event, extra = {}) {
  const store = ctx.getStore() || {};
  console.log(JSON.stringify({
    ts: new Date().toISOString(),
    level,
    service,
    request_id: store.requestId || 'none',
    event,
    ...extra,
  }));
}

const invServer = http.createServer((req, res) => {
  const requestId = req.headers['x-request-id'] || crypto.randomUUID();
  ctx.run({ requestId }, () => {
    log('warn', 'inventario', 'stock_bajo', { sku: 'CAM-01', restante: 1 });
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true }));
  });
});

const gwServer = http.createServer((req, res) => {
  const requestId = req.headers['x-request-id'] || crypto.randomUUID();
  ctx.run({ requestId }, async () => {
    log('info', 'gateway', 'peticion_recibida', { path: req.url });
    const resp = await fetch('http://127.0.0.1:14002/reservar', {
      headers: { 'x-request-id': requestId },
    });
    log('info', 'gateway', 'respuesta_completada', { status: resp.status });
    res.writeHead(200, { 'X-Request-ID': requestId });
    res.end('OK');
  });
});

await new Promise(r => invServer.listen(14002, '127.0.0.1', r));
await new Promise(r => gwServer.listen(14001, '127.0.0.1', r));

const r = await fetch('http://127.0.0.1:14001/comprar');
console.log('Cabecera recibida por cliente X-Request-ID:', r.headers.get('x-request-id'));
gwServer.close();
invServer.close();
EOF

node correlacion-demo.mjs
```

> **Salida esperada:** Los tres eventos JSON (`gateway: peticion_recibida`, `inventario: stock_bajo`, `gateway: respuesta_completada`) comparten exactamente el mismo UUID en `request_id`, igual al devuelto en la cabecera `X-Request-ID` al cliente.

> **Trampa común:** Sobrescribir el `X-Request-ID` en cada microservicio generando un `crypto.randomUUID()` nuevo sin mirar primero si `req.headers['x-request-id']` ya venía informado: rompes la cadena de correlación y cada servicio muestra un ID distinto imposible de cruzar.

> **Si algo falla:**
> - **Confianza ciega en `X-Request-ID` enviado por internet:** En el borde público (API Gateway / NGINX hacia internet), sanitiza o valida el formato del `X-Request-ID` entrante para evitar inyecciones o cadenas gigantes maliciosas enviadas por un cliente externo.

> **Dudas frecuentes:**
> - *¿El `request_id` sustituye al `trace_id` de OpenTelemetry?* No: son primos hermanos. Cuando añades OpenTelemetry (Módulo 4 y 5), el estándar W3C `traceparent` genera automáticamente un `trace_id` global que puedes incluir en todos tus logs JSON logrando la misma correlación y además uniendo trazas de latencia visual.

#### Ejercicio verificable 3
Si el Servicio A recibe una petición y llama por HTTP al Servicio B enviándole `X-Request-ID: abc-123`, ¿qué debe hacer el Servicio B al leer esa cabecera?

**Respuesta esperada:** Reutilizar abc-123 como request_id en su contexto y logs (en lugar de generar un UUID nuevo) y propagarlo si llama a un Servicio C
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra tu primer módulo de observabilidad comprobando:
1. Tu logger emite **una única línea JSON válida por evento** (`NDJSON`) hacia `stdout`/`stderr` filtrable con `jq`.
2. Respetas niveles `debug`/`info`/`warn`/`error` controlados por `LOG_LEVEL` y rotación acotada en el runtime.
3. Dos servicios HTTP conectados propagan `X-Request-ID` mediante `AsyncLocalStorage` compartiendo el mismo `request_id`.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Servicio instrumentado con logs JSON estructurados, rotación acotada y propagación de request_id* en `~/labs/observabilidad/m0`. En el [Módulo 1: Loki y LogQL](/curso/observabilidad/1) tomarás exactamente esta base para construir **Logging centralizado con Loki, Promtail y LogQL**.
