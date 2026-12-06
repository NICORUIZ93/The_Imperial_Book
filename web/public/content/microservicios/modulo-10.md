# Módulo 10: Ruta Node · Comunicación entre servicios: Fetch con timeout, gRPC y eventos

> **De dónde venimos:** En el [Módulo 7: Node · Testing Node](/curso/microservicios/7) dejaste listo en `~/labs/microservicios/aurora-ms`: *Suite automatizada ejecutable con node --test cubriendo validación y errores de node-pedidos*. Seguimos trabajando dentro de **la misma carpeta `~/labs/microservicios/aurora-ms`** de **Tienda Aurora Microservicios (aurora-ms)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Ruta Node · Comunicación entre servicios: Fetch con timeout, gRPC y eventos**.

## Aprende construyendo

### Tema 1: Cliente HTTP resiliente con fetch nativo y AbortSignal.timeout · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar `abortsignal.timeout(ms)` en cada llamada saliente: Nunca hagas un `fetch` sin timeout en microservicios
- propagar `x-request-id` en las cabeceras: Conecta los logs de ambos servicios
- tratar `404` distinto de `5xx` o timeout: `404` significa producto inexistente; `5xx`/timeout es fallo de infraestructura

> **Antes de empezar:** En Node 22 `fetch` es nativo, pero por defecto no tiene límite corto de espera: si `node-catalogo` se queda colgado, `node-pedidos` se quedará esperando minutos.

> **Problema real:** Una llamada HTTP sin timeout deja miles de peticiones abiertas hasta agotar la memoria del servicio.

> **Modelo mental:** `AbortSignal.timeout(1500)` es un cronómetro de cocina: si el servicio vecino no responde en 1,5 segundos, cuelgas la llamada para proteger tu propio servidor.

#### Cómo funciona

```mermaid
flowchart LR
  NP["node-pedidos"] -->|"fetch + AbortSignal.timeout(1500)"| NC["node-catalogo (:3001)"]
```

1. **Usar `AbortSignal.timeout(ms)` en cada llamada saliente:** Nunca hagas un `fetch` sin timeout en microservicios.
2. **Propagar `x-request-id` en las cabeceras:** Conecta los logs de ambos servicios.
3. **Tratar `404` distinto de `5xx` o timeout:** `404` significa producto inexistente; `5xx`/timeout es fallo de infraestructura.

#### Glosario del tema
- **`AbortSignal.timeout`:** API estándar de Node.js que cancela automáticamente un `fetch` si excede los milisegundos indicados.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/microservicios/aurora-ms` · Archivo que creas o editas ahora: `node-pedidos/cliente-catalogo.mjs` · Qué tienes listo antes de este paso: ya creados en `~/labs/microservicios/aurora-ms`: `node-pedidos/package.json` · Comando para probarlo: `node --check node-pedidos/cliente-catalogo.mjs`.

Asegúrate de estar dentro de `~/labs/microservicios/aurora-ms` y crea o actualiza `node-pedidos/cliente-catalogo.mjs`:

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

Ejecuta en tu terminal dentro de `~/labs/microservicios/aurora-ms`:

```bash
node --check node-pedidos/cliente-catalogo.mjs
```

En 9 líneas tienes timeout estricto, propagación de correlación y distinción limpia entre `404` y fallo de red.

> **Salida esperada:**
> ```text
> Sintaxis válida en cliente-catalogo.mjs
> ```

> **Trampa común:** Usar `JSON.parse` manual o no comprobar `res.ok`: en `fetch`, un `500` NO lanza excepción automática.

> **Si algo falla:**
> - **Error `TimeoutError` al probar:** Es exactamente el comportamiento esperado cuando el servicio destino excede 1 500 ms.

> **Dudas frecuentes:**
> - *¿Por qué `encodeURIComponent(sku)`?* Impide que caracteres especiales como `/` o `..` alteren la ruta URL (SSRF / path traversal).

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

> **Antes de empezar:** HTTP/JSON es genial para navegadores y APIs públicas; pero entre microservicios internos con miles de llamadas por segundo, gRPC con Protobuf reduce tamaño y latencia.

> **Problema real:** Dos servicios internos se envían megabytes de JSON repetitivo por segundo consumiendo demasiada CPU en serialización.

> **Modelo mental:** REST/JSON es escribir una carta legible por cualquiera; gRPC/Protobuf es hablar en código binario compacto con un diccionario acordado de antemano (`.proto`).

#### Cómo funciona

```mermaid
flowchart LR
  Proto["catalogo.proto"] -->|"HTTP/2 binario"| Client["node-pedidos (@grpc/grpc-js)"]
```

1. **Definir contrato estricto en `.proto`:** Los tipos y números de campo se verifican antes de correr.
2. **Aplicar `deadline` (timeout) en cada RPC:** Igual que en HTTP, nunca llames sin límite de tiempo.
3. **Reservar gRPC para tráfico interno servicio-a-servicio:** Para navegadores y apps públicas, REST/JSON sigue siendo más simple.

#### Glosario del tema
- **gRPC:** Protocolo RPC binario de alto rendimiento sobre HTTP/2 basado en Protocol Buffers.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/microservicios/aurora-ms` · Archivo que creas o editas ahora: `node-pedidos/proto/catalogo.proto` · Qué tienes listo antes de este paso: ya creados en `~/labs/microservicios/aurora-ms`: `node-pedidos/package.json` · Comando para probarlo: `test -f node-pedidos/proto/catalogo.proto && echo "Contrato gRPC listo"`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p node-pedidos/proto
```

**Paso 2 — Escribe `node-pedidos/proto/catalogo.proto`** dentro de `~/labs/microservicios/aurora-ms`:

```protobuf
syntax = "proto3";
package aurora.catalogo.v1;

service CatalogoService {
  rpc ObtenerProducto (ProductoRequest) returns (ProductoResponse);
}
message ProductoRequest { string sku = 1; }
message ProductoResponse { string sku = 1; string nombre = 2; int64 precio_centavos = 3; }
```

Ejecuta en tu terminal dentro de `~/labs/microservicios/aurora-ms`:

```bash
test -f node-pedidos/proto/catalogo.proto && echo "Contrato gRPC listo"
```

El mismo archivo `.proto` sirve para comunicar un servicio Node con un servicio Spring Boot de forma tipada.

> **Salida esperada:**
> ```text
> Contrato gRPC listo
> ```

> **Trampa común:** Reutilizar el número de campo (`= 2`) para otro dato distinto al evolucionar un `.proto`: corrompe mensajes antiguos.

> **Si algo falla:**
> - **Balanceo de carga con gRPC en Kubernetes:** Como HTTP/2 reutiliza una sola conexión TCP, requiere balanceo L7 (Envoy/Linkerd) o gRPC client-side load balancing.

> **Dudas frecuentes:**
> - *¿Puedo empezar solo con REST?* Sí: adopta gRPC solo cuando la latencia o volumen interno lo justifique.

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

> **Antes de empezar:** Cuando se crea un pedido, enviar un correo o sumar puntos de fidelidad no debe hacer esperar al cliente en el checkout.

> **Problema real:** Se cae el servidor de correos y `POST /api/v1/pedidos` empieza a dar error `500` bloqueando todas las ventas.

> **Modelo mental:** Un evento (`PedidoCreado`) es anunciar por altavoz «¡salió el pedido #42!»: quien necesite reaccionar (facturación, correos, analítica) lo escucha a su ritmo sin frenar la caja.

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

#### Glosario del tema
- **Evento de dominio:** Mensaje inmutable que anuncia un hecho de negocio ya ocurrido (ej. `PedidoCreado`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/microservicios/aurora-ms` · Archivo que creas o editas ahora: `node-pedidos/eventos-pedido.mjs` · Qué tienes listo antes de este paso: ya creados en `~/labs/microservicios/aurora-ms`: `node-pedidos/package.json` · Comando para probarlo: `node --check node-pedidos/eventos-pedido.mjs`.

Asegúrate de estar dentro de `~/labs/microservicios/aurora-ms` y crea o actualiza `node-pedidos/eventos-pedido.mjs`:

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

Ejecuta en tu terminal dentro de `~/labs/microservicios/aurora-ms`:

```bash
node --check node-pedidos/eventos-pedido.mjs
```

Cada evento nace con un `eventId` único que los consumidores usarán luego para no procesar dos veces el mismo mensaje.

> **Salida esperada:**
> ```text
> Sintaxis válida en eventos-pedido.mjs
> ```

> **Trampa común:** Meter objetos gigantes de 50 campos dentro de un evento en lugar de un sobre compacto y bien versionado.

> **Si algo falla:**
> - **¿Kafka o RabbitMQ?** RabbitMQ destaca en colas de trabajo y enrutamiento flexible; Kafka destaca en logs de eventos de alto volumen con replay.

> **Dudas frecuentes:**
> - *¿Cómo evito perder el evento si falla el broker?* Lo veremos en el Módulo 20 con el patrón Transactional Outbox.

#### Ejercicio verificable 3
¿Para qué sirve incluir un `eventId` (UUID único) en la cabecera de todo evento de negocio?

**Respuesta esperada:** Para que los consumidores puedan detectar duplicados y procesar cada evento de forma idempotente

</details>

> **Hacia dónde vamos:** Ya tienes listo *Cliente HTTP seguro con timeout hacia node-catalogo y publicador de eventos de pedido* dentro de `~/labs/microservicios/aurora-ms`. En el [Módulo 13: Node · Resiliencia Node](/curso/microservicios/13) continuaremos sobre estos mismos archivos para avanzar a **Ruta Node · Resiliencia en Node.js: retries con jitter, Circuit Breaker y Rate Limiting**.
