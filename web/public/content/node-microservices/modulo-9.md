# Módulo 9: Observabilidad en Node.js: logs JSON, OpenTelemetry y Prometheus

> **De dónde venimos:** En el [Módulo 8: Seguridad Node](/curso/node-microservices/8) dejaste listo en `~/labs/node-microservices/aurora-node-ms`: *Guardia de autorización JWT + validación de propiedad BOLA y cabeceras HTTP seguras en node-pedidos*. Seguimos trabajando dentro de **la misma carpeta `~/labs/node-microservices/aurora-node-ms`** de **Tienda Aurora Microservicios (aurora-ms)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Ruta Node · Observabilidad en Node.js: logs JSON, OpenTelemetry y Prometheus**.

## Aprende construyendo

### Tema 1: Logs estructurados JSON con correlación (estilo Pino) · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir siempre 1 objeto json por línea a `stdout`: Nunca guardes archivos `.log` locales dentro de contenedores efímeros
- incluir `servicio`, `nivel`, `traceid` y `timestamp` iso: Permite cruzar logs de Spring y Node del mismo pedido
- usar `pino` en producción por su bajísima sobrecarga en el event loop: Evita serializaciones pesadas bloqueantes

> **Antes de empezar:** Con 20 servicios escribiendo `console.log("error en pedido")` en texto plano es imposible buscar qué pasó en un incidente real.

> **Problema real:** Un cliente reporta un error en checkout y tardas 2 horas leyendo texto mezclado de 4 contenedores.

> **Modelo mental:** Un log JSON estructurado es una ficha ordenable (`servicio`, `nivel`, `traceId`, `pedidoId`, `duracionMs`) que Loki o Elasticsearch filtran en milisegundos.

#### Cómo funciona

```mermaid
flowchart LR
  App["node-pedidos"] -->|"1 línea JSON"| Out["stdout -> Loki / ELK"]
```

1. **Escribir siempre 1 objeto JSON por línea a `stdout`:** Nunca guardes archivos `.log` locales dentro de contenedores efímeros.
2. **Incluir `servicio`, `nivel`, `traceId` y `timestamp` ISO:** Permite cruzar logs de Spring y Node del mismo pedido.
3. **Usar `pino` en producción por su bajísima sobrecarga en el Event Loop:** Evita serializaciones pesadas bloqueantes.

#### Glosario del tema
- **Log estructurado:** Registro emitido en formato JSON con campos consultables por máquina.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/node-microservices/aurora-node-ms` · Archivo que creas o editas ahora: `node-pedidos/logger.mjs` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/node-microservices/aurora-node-ms`: `node-pedidos/package.json` · Comando para probarlo: `node --check node-pedidos/logger.mjs`.

Asegúrate de estar dentro de `~/labs/node-microservices/aurora-node-ms` y crea o actualiza `node-pedidos/logger.mjs`:

```js
export function logJson(nivel, mensaje, contexto = {}) {
  const linea = {
    ts: new Date().toISOString(),
    nivel,
    servicio: 'node-pedidos',
    mensaje,
    ...contexto,
  };
  process.stdout.write(JSON.stringify(linea) + '\n');
}
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
node --check node-pedidos/logger.mjs
```

Un solo helper consistente te asegura que cada evento emitido por `node-pedidos` es filtrable por `traceId` y `pedidoId`.

> **Salida esperada:**
> ```text
> Sintaxis válida en logger.mjs
> ```

> **Trampa común:** Usar `console.log` con saltos de línea multilínea que rompen los recolectores de logs de Kubernetes.

> **Si algo falla:**
> - **Demasiado volumen de logs `debug` en producción:** Configura nivel `info` por defecto en producción y reserva `debug` para desarrollo.

> **Dudas frecuentes:**
> - *¿Puedo pasar el `traceId` automáticamente en Node?* Sí, usando `AsyncLocalStorage` (nativo de Node) o la auto-instrumentación de OpenTelemetry.

#### Ejercicio verificable 1
¿Por qué los microservicios en contenedores escriben logs JSON a `stdout` en vez de guardar archivos `.log` en disco?

**Respuesta esperada:** Porque los contenedores son efímeros y el orquestador recolecta y centraliza automáticamente todo lo que sale por stdout

</details>

### Tema 2: Propagación de trazas OpenTelemetry (traceparent W3C) en HTTP y eventos · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- propagar `traceparent` en cada `fetch` y en headers de mensajes kafka/rabbitmq: Une el flujo síncrono y asíncrono en un mismo árbol
- inicializar `@opentelemetry/sdk-node` antes de importar http/express: Permite auto-instrumentación sin ensuciar la lógica de negocio
- usar `asynclocalstorage` para mantener el contexto de traza: Evita pasar `traceId` manualmente por 10 funciones

> **Antes de empezar:** Una compra toca Gateway -> `node-pedidos` -> `node-catalogo` -> Kafka. Sin `traceparent`, cada servicio parece una isla aislada.

> **Problema real:** Sabes que la compra tardó 4 segundos, pero no sabes cuál de los 4 servicios causó la demora.

> **Modelo mental:** Una traza distribuida es el número de seguimiento de un paquete: cada servicio añade su tramo (*span*) bajo el mismo `traceId` pasando la cabecera estándar `traceparent`.

#### Cómo funciona

```mermaid
flowchart LR
  GW["Gateway"] -->|"traceparent"| NP["node-pedidos (span 2)"]
  NP -->|"traceparent"| NC["node-catalogo (span 3)"]
```

1. **Propagar `traceparent` en cada `fetch` y en headers de mensajes Kafka/RabbitMQ:** Une el flujo síncrono y asíncrono en un mismo árbol.
2. **Inicializar `@opentelemetry/sdk-node` antes de importar HTTP/Express:** Permite auto-instrumentación sin ensuciar la lógica de negocio.
3. **Usar `AsyncLocalStorage` para mantener el contexto de traza:** Evita pasar `traceId` manualmente por 10 funciones.

#### Glosario del tema
- **`traceparent`:** Cabecera estándar W3C (`00-<traceId>-<spanId>-01`) para propagar trazas distribuidas entre servicios de cualquier lenguaje.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/node-microservices/aurora-node-ms` · Archivo que creas o editas ahora: `node-pedidos/traza-contexto.mjs` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/node-microservices/aurora-node-ms`: `node-pedidos/package.json` · Comando para probarlo: `node --check node-pedidos/traza-contexto.mjs`.

Asegúrate de estar dentro de `~/labs/node-microservices/aurora-node-ms` y crea o actualiza `node-pedidos/traza-contexto.mjs`:

```js
import { AsyncLocalStorage } from 'node:async_hooks';
import crypto from 'node:crypto';

export const contextoTraza = new AsyncLocalStorage();

export function ejecutarConTraza(traceIdEntrada, fn) {
  const traceId = traceIdEntrada || crypto.randomBytes(16).toString('hex');
  return contextoTraza.run({ traceId }, fn);
}

export function traceIdActual() {
  return contextoTraza.getStore()?.traceId ?? 'sin-traza';
}
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
node --check node-pedidos/traza-contexto.mjs
```

`AsyncLocalStorage` es la pieza nativa de Node.js que usa OpenTelemetry por debajo para recordar el `traceId` a través de promesas `async/await`.

> **Salida esperada:**
> ```text
> Sintaxis válida en traza-contexto.mjs
> ```

> **Trampa común:** Importar Express o `http` antes de inicializar el SDK de OpenTelemetry: la auto-instrumentación no logra envolver los módulos.

> **Si algo falla:**
> - **Trazas rotas al pasar por Kafka/RabbitMQ:** Inyecta `traceparent` en los headers del mensaje al publicar y extráelo en el consumidor.

> **Dudas frecuentes:**
> - *¿Funciona entre Node y Spring Boot?* Sí: ambos hablan el estándar W3C `traceparent` y aparecen unidos en Grafana Tempo o Jaeger.

#### Ejercicio verificable 2
¿Qué API nativa de Node.js permite mantener el `traceId` disponible a lo largo de llamadas `async/await` sin pasarlo como parámetro a cada función?

**Respuesta esperada:** AsyncLocalStorage

</details>

### Tema 3: Métricas RED (Rate, Errors, Duration) y endpoint /metrics para Prometheus · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- medir duración con `process.hrtime.bigint()` o `performance.now()`: Alta precisión sin depender del reloj del sistema
- evitar alta cardinalidad en etiquetas: Nunca pongas `pedidoId` ni `usuarioId` como label en Prometheus (explota la RAM)
- exponer ruta normalizada (`/api/v1/pedidos/:id`) como label: Agrupa todas las llamadas del mismo endpoint limpiamente

> **Antes de empezar:** Los logs explican qué falló en un caso concreto; las métricas te dicen en tiempo real cuántos pedidos entran, cuántos fallan y cuánto tardan (p95/p99).

> **Problema real:** El servicio se degrada poco a poco de 50 ms a 2 000 ms y nadie lo nota hasta que los clientes llaman a soporte.

> **Modelo mental:** Las métricas **RED** son el tablero del auto: velocidad (**R**ate), luz de falla (**E**rrors) y temperatura (**D**uration).

#### Cómo funciona

```mermaid
flowchart LR
  NP["node-pedidos /metrics"] -->|"scrape cada 15s"| Prom["Prometheus"]
  Prom --> Graf["Grafana Dashboard + Alertas SLO"]
```

1. **Medir duración con `process.hrtime.bigint()` o `performance.now()`:** Alta precisión sin depender del reloj del sistema.
2. **Evitar alta cardinalidad en etiquetas:** Nunca pongas `pedidoId` ni `usuarioId` como label en Prometheus (explota la RAM).
3. **Exponer ruta normalizada (`/api/v1/pedidos/:id`) como label:** Agrupa todas las llamadas del mismo endpoint limpiamente.

#### Glosario del tema
- **Métricas RED:** Rate (peticiones/s), Errors (tasa de error) y Duration (latencia en percentiles p95/p99).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/node-microservices/aurora-node-ms` · Archivo que creas o editas ahora: `node-pedidos/metricas-red.mjs` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/node-microservices/aurora-node-ms`: `node-pedidos/package.json` · Comando para probarlo: `node --check node-pedidos/metricas-red.mjs`.

Asegúrate de estar dentro de `~/labs/node-microservices/aurora-node-ms` y crea o actualiza `node-pedidos/metricas-red.mjs`:

```js
export function crearRegistroMetricas() {
  const contadores = new Map();
  return {
    registrar(ruta, status) {
      const clave = `http_requests_total{ruta="${ruta}",status="${status}"}`;
      contadores.set(clave, (contadores.get(clave) ?? 0) + 1);
    },
    formatoPrometheus() {
      return [...contadores.entries()].map(([k, v]) => `${k} ${v}`).join('\n') + '\n';
    },
  };
}
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
node --check node-pedidos/metricas-red.mjs
```

El texto generado sigue exactamente el formato de exposición que Prometheus recolecta periódicamente (en producción usarás `prom-client`).

> **Salida esperada:**
> ```text
> Sintaxis válida en metricas-red.mjs
> ```

> **Trampa común:** Usar la URL cruda `/api/v1/pedidos/uuid-123` como etiqueta de Prometheus: crea millones de series temporales y tumba Prometheus.

> **Si algo falla:**
> - **¿Medias o percentiles?** El promedio oculta lentitud; vigila siempre p95 y p99 con histogramas.

> **Dudas frecuentes:**
> - *¿Qué librería estándar usa Node para Prometheus?* `prom-client`, que además recolecta automáticamente CPU, memoria y lag del Event Loop.

#### Ejercicio verificable 3
¿Por qué nunca debes usar un identificador único como `pedidoId` o `userId` como etiqueta (*label*) en una métrica de Prometheus?

**Respuesta esperada:** Porque genera alta cardinalidad (millones de series temporales) que agota la memoria de Prometheus

</details>

> **Hacia dónde vamos:** Ya tienes listo *Logger estructurado JSON con correlación traceId y contador de métricas RED en node-pedidos* dentro de `~/labs/node-microservices/aurora-node-ms`. En el [Módulo 10: Gateway y BFF](/curso/node-microservices/10) continuaremos sobre estos mismos archivos para avanzar a **Ruta Node · API Gateway, patrón BFF y políticas de borde en Node**.
