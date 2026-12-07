# Módulo 6: Comunicación entre servicios: Fetch con timeout, gRPC y eventos

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Comunicación entre servicios: Fetch con timeout, gRPC y eventos**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Cliente HTTP resiliente con fetch nativo y AbortSignal.timeout**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Comunicación entre servicios: Fetch con timeout, gRPC y eventos**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
En microservicios con Node.js, la ligereza del proceso facilita escalar horizontalmente, pero exige disciplina estricta en **contratos de API**, correlación distribuida (`trace_id`), propagación de *timeouts* con `AbortController` y manejo elegante de apagado (*graceful shutdown*) para no cortar peticiones en vuelo. En este módulo aplicas exactamente ese principio al trabajar con **Comunicación entre servicios: Fetch con timeout, gRPC y eventos**.

**Ficha conceptual (las 5 preguntas clave para Comunicación entre servicios: Fetch con timeout, gRPC y eventos):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Comunicación entre servicios: Fetch con timeout, gRPC y eventos** dentro de `node-microservices`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Comunicación entre servicios: Fetch con timeout, gRPC y eventos** en proyectos de node microservices. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `node-microservices`. |
| **Por qué se aplica aquí** | Porque dominar **Comunicación entre servicios: Fetch con timeout, gRPC y eventos** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Comunicación entre servicios: Fetch con timeout, gRPC y eventos**. |


### Tema 1: Cliente HTTP resiliente con fetch nativo y AbortSignal.timeout · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar `abortsignal.timeout(ms)` en cada llamada saliente: Nunca hagas un `fetch` sin timeout en microservicios
- propagar `x-request-id` en las cabeceras: Conecta los logs de ambos servicios
- tratar `404` distinto de `5xx` o timeout: `404` significa producto inexistente; `5xx`/timeout es fallo de infraestructura

**Problema real:** Una llamada HTTP sin timeout deja miles de peticiones abiertas hasta agotar la memoria del servicio.

**Modelo mental:** `AbortSignal.timeout(1500)` es un cronómetro de cocina: si el servicio vecino no responde en 1,5 segundos, cuelgas la llamada para proteger tu propio servidor.

#### Cómo funciona

```mermaid
flowchart LR
  NP["node-pedidos"] -->|"fetch + AbortSignal.timeout(1500)"| NC["node-catalogo (:3001)"]
```

1. **Usar `AbortSignal.timeout(ms)` en cada llamada saliente:** Nunca hagas un `fetch` sin timeout en microservicios.
2. **Propagar `x-request-id` en las cabeceras:** Conecta los logs de ambos servicios.
3. **Tratar `404` distinto de `5xx` o timeout:** `404` significa producto inexistente; `5xx`/timeout es fallo de infraestructura.

#### Conceptos clave
- **`AbortSignal.timeout`:** API estándar de Node.js que cancela automáticamente un `fetch` si excede los milisegundos indicados.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/node-microservices/aurora-node-ms` y crea o actualiza `node-pedidos/cliente-catalogo.mjs`:

```js
export async function consultarProducto(catalogoUrl, sku, requestId) {
  const res = await fetch(`${catalogoUrl}/api/v1/productos/${encodeURIComponent(sku)}`, {
    headers: { 'x-request-id': requestId ?? '' },
    signal: AbortSignal.timeout(1500),
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error('Catalogo fallo con HTTP ' + res.status);
  return res.json();
}
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
node --check node-pedidos/cliente-catalogo.mjs
```

En 9 líneas tienes timeout estricto, propagación de correlación y distinción limpia entre `404` y fallo de red.

**Salida esperada:**
```text
Sintaxis válida en cliente-catalogo.mjs
```

> **Trampa común:** Usar `JSON.parse` manual o no comprobar `res.ok`: en `fetch`, un `500` NO lanza excepción automática.

**Si algo falla:**
- **Error `TimeoutError` al probar:** Es exactamente el comportamiento esperado cuando el servicio destino excede 1 500 ms.

#### Ejercicio verificable 1
¿Qué ocurre en `fetch` de Node.js cuando el servidor remoto devuelve HTTP `500`?

**Respuesta esperada:** La promesa se resuelve con res.ok === false en lugar de lanzar una excepción, por lo que debes verificar res.ok explícitamente

</details>

### Tema 2: Cuándo elegir gRPC/Protobuf frente a REST en servicios Node · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- definir contrato estricto en `.proto`: Los tipos y números de campo se verifican antes de correr
- aplicar `deadline` (timeout) en cada rpc: Igual que en HTTP, nunca llames sin límite de tiempo
- reservar grpc para tráfico interno servicio-a-servicio: Para navegadores y apps públicas, REST/JSON sigue siendo más simple

**Problema real:** Dos servicios internos se envían megabytes de JSON repetitivo por segundo consumiendo demasiada CPU en serialización.

**Modelo mental:** REST/JSON es escribir una carta legible por cualquiera; gRPC/Protobuf es hablar en código binario compacto con un diccionario acordado de antemano (`.proto`).

#### Cómo funciona

```mermaid
flowchart LR
  Proto["catalogo.proto"] -->|"HTTP/2 binario"| Client["node-pedidos (@grpc/grpc-js)"]
```

1. **Definir contrato estricto en `.proto`:** Los tipos y números de campo se verifican antes de correr.
2. **Aplicar `deadline` (timeout) en cada RPC:** Igual que en HTTP, nunca llames sin límite de tiempo.
3. **Reservar gRPC para tráfico interno servicio-a-servicio:** Para navegadores y apps públicas, REST/JSON sigue siendo más simple.

#### Conceptos clave
- **gRPC:** Protocolo RPC binario de alto rendimiento sobre HTTP/2 basado en Protocol Buffers.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p node-pedidos/proto
```

**Paso 2 — Escribe `node-pedidos/proto/catalogo.proto`** dentro de `~/labs/node-microservices/aurora-node-ms`:

```protobuf
syntax = "proto3";
package aurora.catalogo.v1;

service CatalogoService {
  rpc ObtenerProducto (ProductoRequest) returns (ProductoResponse);
}
message ProductoRequest { string sku = 1; }
message ProductoResponse { string sku = 1; string nombre = 2; int64 precio_centavos = 3; }
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
test -f node-pedidos/proto/catalogo.proto && echo "Contrato gRPC listo"
```

El mismo archivo `.proto` sirve para comunicar un servicio Node con un servicio Spring Boot de forma tipada.

**Salida esperada:**
```text
Contrato gRPC listo
```

> **Trampa común:** Reutilizar el número de campo (`= 2`) para otro dato distinto al evolucionar un `.proto`: corrompe mensajes antiguos.

**Si algo falla:**
- **Balanceo de carga con gRPC en Kubernetes:** Como HTTP/2 reutiliza una sola conexión TCP, requiere balanceo L7 (Envoy/Linkerd) o gRPC client-side load balancing.

#### Ejercicio verificable 2
¿Por qué nunca debes reutilizar un número de campo (`= 1`, `= 2`) para un dato distinto al modificar un archivo `.proto`?

**Respuesta esperada:** Porque Protobuf identifica los campos por número en binario y reutilizarlo corrompería la lectura de clientes con versiones anteriores

</details>

### Tema 3: Comunicación asíncrona por eventos (KafkaJS / RabbitMQ / NATS) · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- incluir siempre `eventid` (uuid), `tipo`, `version` y `ocurridoen`: Permite deduplicación y trazabilidad
- nombrar eventos en pasado (`pedidocreado`): Representan hechos ocurridos, no órdenes acopladas
- usar `pedidoid` como clave de partición en kafka: Garantiza orden de eventos del mismo pedido

**Problema real:** Se cae el servidor de correos y `POST /api/v1/pedidos` empieza a dar error `500` bloqueando todas las ventas.

**Modelo mental:** Un evento (`PedidoCreado`) es anunciar por altavoz «¡salió el pedido #42!»: quien necesite reaccionar (facturación, correos, analítica) lo escucha a su ritmo sin frenar la caja.

#### Cómo funciona

```mermaid
flowchart LR
  NP["node-pedidos"] -->|"Evento PedidoCreado"| Broker["Broker (Kafka / RabbitMQ)"]
  Broker --> Mail["notificaciones"]
  Broker --> Pagos["pagos"]
```

1. **Incluir siempre `eventId` (UUID), `tipo`, `version` y `ocurridoEn`:** Permite deduplicación y trazabilidad.
2. **Nombrar eventos en pasado (`PedidoCreado`):** Representan hechos ocurridos, no órdenes acopladas.
3. **Usar `pedidoId` como clave de partición en Kafka:** Garantiza orden de eventos del mismo pedido.

#### Conceptos clave
- **Evento de dominio:** Mensaje inmutable que anuncia un hecho de negocio ya ocurrido (ej. `PedidoCreado`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/node-microservices/aurora-node-ms` y crea o actualiza `node-pedidos/eventos-pedido.mjs`:

```js
import crypto from 'node:crypto';

export function crearEventoPedidoCreado({ pedidoId, sku, totalCentavos }) {
  return Object.freeze({
    eventId: crypto.randomUUID(),
    tipo: 'PedidoCreado',
    version: 1,
    ocurridoEn: new Date().toISOString(),
    payload: { pedidoId, sku, totalCentavos },
  });
}
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
node --check node-pedidos/eventos-pedido.mjs
```

Cada evento nace con un `eventId` único que los consumidores usarán luego para no procesar dos veces el mismo mensaje.

**Salida esperada:**
```text
Sintaxis válida en eventos-pedido.mjs
```

**Trampa común:** Meter objetos gigantes de 50 campos dentro de un evento en lugar de un sobre compacto y bien versionado.

**Si algo falla:**
- **¿Kafka o RabbitMQ?** RabbitMQ destaca en colas de trabajo y enrutamiento flexible; Kafka destaca en logs de eventos de alto volumen con replay.

#### Ejercicio verificable 3
¿Para qué sirve incluir un `eventId` (UUID único) en la cabecera de todo evento de negocio?

**Respuesta esperada:** Para que los consumidores puedan detectar duplicados y procesar cada evento de forma idempotente

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Cliente HTTP resiliente con fetch nativo y AbortSignal.timeout**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Comunicación entre servicios: Fetch con timeout, gRPC y eventos** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un microservicio Node hace llamadas HTTP encadenadas sin `AbortController` / timeout, acumulando sockets abiertos hasta agotar descriptores.

#### Procedimiento recomendado antes de programar (Comunicación entre servicios: Fetch con timeout, gRPC y eventos)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Comunicación entre servicios: Fetch con timeout, gRPC y eventos** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Comunicación entre servicios: Fetch con timeout, gRPC y eventos** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Comunicación entre servicios: Fetch con timeout, gRPC y eventos** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Comunicación entre servicios: Fetch con timeout, gRPC y eventos** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Comunicación entre servicios: Fetch con timeout, gRPC y eventos** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Comunicación entre servicios: Fetch con timeout, gRPC y eventos** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 5](/curso/node-microservices/5) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 7](/curso/node-microservices/7).
