# Módulo 1: APIs estructuradas con Express/NestJS, validación y DTOs

> **De dónde venimos:** En el [Módulo 0: Primer microservicio](/curso/node-microservices/0) dejaste listo en `~/labs/node-microservices/aurora-node-ms`: *Microservicio autónomo node-catalogo (:3001) funcionando con /health y /api/v1/productos en ~/labs/node-microservices/aurora-node-ms*. Seguimos trabajando dentro de **la misma carpeta `~/labs/node-microservices/aurora-node-ms`** de **Tienda Aurora Microservicios (aurora-ms)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Ruta Node · APIs estructuradas con Express/NestJS, validación y DTOs**.

## Aprende construyendo

### Tema 1: Estructura por capas y validación estricta de entrada (DTOs) · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear `node-pedidos` con su propio `package.json`: Cada microservicio tiene sus propias dependencias aisladas
- validar campos obligatorios y rangos positivos: Devuelve una lista clara de errores por campo con HTTP `400`
- rechazar campos desconocidos sensibles: No copies `req.body` directo a la base de datos (evita mass assignment)

> **Antes de empezar:** Nunca confíes en los datos JSON que llegan por HTTP: valida cada campo en la puerta de entrada antes de tocar tu lógica de negocio.

> **Problema real:** Un cliente envía `cantidad: -5` o `sku: ""` y el servicio crea pedidos negativos en la base de datos.

> **Modelo mental:** Un validador de DTO es el portero del edificio: revisa que cada campo tenga el tipo y rango correcto antes de dejar pasar la petición.

#### Cómo funciona

```mermaid
flowchart LR
  JSON["POST /api/v1/pedidos"] --> Val["Validar DTO (sku, cantidad >= 1)"]
  Val -->|"Inválido"| E400["400 Bad Request"]
  Val -->|"Válido"| Svc["Crear pedido"]
```

1. **Crear `node-pedidos` con su propio `package.json`:** Cada microservicio tiene sus propias dependencias aisladas.
2. **Validar campos obligatorios y rangos positivos:** Devuelve una lista clara de errores por campo con HTTP `400`.
3. **Rechazar campos desconocidos sensibles:** No copies `req.body` directo a la base de datos (evita mass assignment).

#### Glosario del tema
- **DTO (Data Transfer Object):** Estructura exacta de entrada o salida que viaja por la API, separada del modelo interno de BD.
- **Mass Assignment:** Vulnerabilidad que ocurre al pasar `req.body` sin filtrar directo al ORM.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/node-microservices/aurora-node-ms` · Archivo que creas o editas ahora: `node-pedidos/validador-pedido.mjs` · Qué tienes listo antes de este paso: tu proyecto vivo en `~/labs/node-microservices/aurora-node-ms` (ya tienes `node-catalogo/package.json`, `node-catalogo/catalogo-store.mjs`, `node-catalogo/shutdown.mjs`) · Comando para probarlo: `node --check node-pedidos/validador-pedido.mjs`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p node-pedidos && echo '{"name":"node-pedidos","type":"module"}' > node-pedidos/package.json
```

**Paso 2 — Escribe `node-pedidos/validador-pedido.mjs`** dentro de `~/labs/node-microservices/aurora-node-ms`:

```js
export function validarCrearPedido(body) {
  const errores = [];
  const sku = typeof body?.sku === 'string' ? body.sku.trim().toUpperCase() : '';
  const cantidad = Number(body?.cantidad);
  if (!/^[A-Z]{3}-\d{3}$/.test(sku)) errores.push('sku debe tener formato ABC-123');
  if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > 100) {
    errores.push('cantidad debe ser un entero entre 1 y 100');
  }
  return errores.length ? { ok: false, errores } : { ok: true, dato: { sku, cantidad } };
}
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
node --check node-pedidos/validador-pedido.mjs
```

Incluso antes de añadir Zod o class-validator en NestJS, esta función demuestra el principio exacto: devolver un DTO limpio solo con los campos permitidos.

> **Salida esperada:**
> ```text
> Sintaxis válida en validador-pedido.mjs
> ```

> **Trampa común:** Validar solo en el frontend web y asumir que nadie llamará a tu API directamente con `curl` o Postman.

> **Si algo falla:**
> - **Error de importación entre servicios:** Nunca importes archivos de `node-catalogo/` desde `node-pedidos/`; son servicios independientes.

> **Dudas frecuentes:**
> - *¿Express o NestJS en producción?* Express es ligero y minimalista; NestJS aporta módulos, inyección de dependencias y decoradores ideales para equipos grandes.

#### Ejercicio verificable 1
¿Por qué nunca debes guardar `req.body` directamente en la base de datos sin filtrarlo mediante un DTO?

**Respuesta esperada:** Para evitar vulnerabilidades de mass assignment y asegurar que solo entren campos válidos y esperados

</details>

### Tema 2: Middleware de errores uniforme (RFC 9457) y correlación de peticiones · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- definir clase `apperror(status, title, detail)`: Distingue errores de negocio esperados (`4xx`) de fallos imprevistos (`500`)
- adjuntar `x-request-id` en cada respuesta: Facilita rastrear qué ocurrió en los logs
- ocultar detalles internos en `500`: Registra el stack en logs, nunca en el JSON al cliente

> **Antes de empezar:** Todos los servicios de `aurora-ms` (Spring y Node) deben responder errores en el mismo formato legible con `traceId` o `requestId`.

> **Problema real:** Un microservicio responde `{"msg":"err"}` y otro devuelve HTML de Express, rompiendo a los clientes móviles.

> **Modelo mental:** Un middleware de error centralizado es un embudo único al final de la cadena: atrapa cualquier fallo inesperado y responde siempre el mismo JSON estructurado.

#### Cómo funciona

```mermaid
flowchart LR
  Ctrl["Ruta / Controlador"] -->|"throw Error"| MW["errorMiddleware (4 parámetros)"]
  MW --> Resp["application/problem+json"]
```

1. **Definir clase `AppError(status, title, detail)`:** Distingue errores de negocio esperados (`4xx`) de fallos imprevistos (`500`).
2. **Adjuntar `x-request-id` en cada respuesta:** Facilita rastrear qué ocurrió en los logs.
3. **Ocultar detalles internos en `500`:** Registra el stack en logs, nunca en el JSON al cliente.

#### Glosario del tema
- **Middleware de errores:** Función central en Express (`(err, req, res, next)`) o `ExceptionFilter` en NestJS que formatea todas las excepciones.
- **RFC 9457 (`problem+json`):** Estándar abierto para respuestas de error HTTP con `type`, `title`, `status` y `detail`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/node-microservices/aurora-node-ms` · Archivo que creas o editas ahora: `node-pedidos/errores-http.mjs` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/node-microservices/aurora-node-ms`: `node-pedidos/package.json` · Comando para probarlo: `node --check node-pedidos/errores-http.mjs`.

Asegúrate de estar dentro de `~/labs/node-microservices/aurora-node-ms` y crea o actualiza `node-pedidos/errores-http.mjs`:

```js
export class AppError extends Error {
  constructor(status, title, detail) {
    super(detail);
    this.status = status;
    this.title = title;
    this.detail = detail;
  }
}

export function aProblemJson(err, requestId) {
  const status = err instanceof AppError ? err.status : 500;
  return {
    status,
    body: {
      title: err instanceof AppError ? err.title : 'Error interno del servidor',
      status,
      detail: err instanceof AppError ? err.detail : 'Intenta nuevamente mas tarde',
      requestId,
    },
  };
}
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
node --check node-pedidos/errores-http.mjs
```

Tanto `node-pedidos` como `pedidos-service` (Spring) comparten ahora exactamente el mismo contrato de errores RFC 9457.

> **Salida esperada:**
> ```text
> Sintaxis válida en errores-http.mjs
> ```

> **Trampa común:** Capturar errores con `try/catch` vacíos que devuelven `200 OK` ocultando fallos graves.

> **Si algo falla:**
> - **En Express 4, errores dentro de funciones `async` no llegan al middleware:** Envuelve el handler o usa Express 5 / NestJS que capturan promesas rechazadas automáticamente.

> **Dudas frecuentes:**
> - *¿Cómo funciona esto en NestJS?* Implementando un `@Catch() GlobalExceptionFilter` registrado con `app.useGlobalFilters(...)`.

#### Ejercicio verificable 2
¿Qué ventaja ofrece devolver errores en formato RFC 9457 (`problem+json`) en todos los microservicios?

**Respuesta esperada:** Permite que cualquier cliente o servicio vecino maneje errores con un formato único y predecible

</details>

### Tema 3: Documentar el contrato antes de integrar con OpenAPI 3.1 · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- versionar `openapi.yaml` junto al servicio: Cada cambio en un endpoint actualiza su contrato en el mismo PR
- documentar siempre respuestas `400` y `404`: Los errores son parte del contrato público
- usar enteros en centavos para dinero: Coherencia total en toda Tienda Aurora

> **Antes de empezar:** Cuando dos equipos trabajan en paralelo (frontend y backend), el contrato OpenAPI evita malentendidos sobre nombres de campos o tipos.

> **Problema real:** El equipo móvil espera `totalCentavos` (entero) pero el servicio envía `total` (texto `"14.90"`).

> **Modelo mental:** Un archivo `openapi.yaml` es el plano firmado de tu API: describe rutas, DTOs, ejemplos y códigos de error en un estándar que genera documentación y clientes automáticos.

#### Cómo funciona

```mermaid
flowchart LR
  Spec["node-pedidos/openapi.yaml"] --> Doc["Swagger UI / Scalar"]
  Spec --> Test["Validación de contrato"]
```

1. **Versionar `openapi.yaml` junto al servicio:** Cada cambio en un endpoint actualiza su contrato en el mismo PR.
2. **Documentar siempre respuestas `400` y `404`:** Los errores son parte del contrato público.
3. **Usar enteros en centavos para dinero:** Coherencia total en toda Tienda Aurora.

#### Glosario del tema
- **OpenAPI:** Especificación estándar (YAML/JSON) para describir APIs REST de forma legible por humanos y máquinas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/node-microservices/aurora-node-ms` · Archivo que creas o editas ahora: `node-pedidos/openapi.yaml` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/node-microservices/aurora-node-ms`: `node-pedidos/package.json` · Comando para probarlo: `test -f node-pedidos/openapi.yaml && echo "Contrato OpenAPI listo"`.

Asegúrate de estar dentro de `~/labs/node-microservices/aurora-node-ms` y crea o actualiza `node-pedidos/openapi.yaml`:

```yaml
openapi: 3.1.0
info:
  title: Node Pedidos API (Tienda Aurora)
  version: 1.0.0
paths:
  /api/v1/pedidos:
    post:
      summary: Crear nuevo pedido
      responses:
        "201":
          description: Pedido creado correctamente
        "400":
          description: Datos de entrada invalidos
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
test -f node-pedidos/openapi.yaml && echo "Contrato OpenAPI listo"
```

Mantener el contrato OpenAPI dentro de `node-pedidos/` asegura que el servicio es autodocumentado y auditable.

> **Salida esperada:**
> ```text
> Contrato OpenAPI listo
> ```

> **Trampa común:** Generar documentación una vez al principio del proyecto y nunca actualizarla cuando cambian los endpoints.

> **Si algo falla:**
> - **En NestJS:** Usa `@nestjs/swagger` para generar el documento OpenAPI directamente desde tus clases DTO.

> **Dudas frecuentes:**
> - *¿OpenAPI reemplaza las pruebas?* No, las complementa: puedes validar tus respuestas en tests contra el esquema.

#### Ejercicio verificable 3
¿Por qué debe versionarse el archivo `openapi.yaml` en el mismo repositorio que el código del microservicio?

**Respuesta esperada:** Para que cualquier cambio en un endpoint quede sincronizado con su contrato en el mismo commit o Pull Request

</details>

> **Hacia dónde vamos:** Ya tienes listo *Servicio node-pedidos (:3002) con validación estricta de DTOs, middleware de errores y contrato documentado* dentro de `~/labs/node-microservices/aurora-node-ms`. En el [Módulo 2: Persistencia Node](/curso/node-microservices/2) continuaremos sobre estos mismos archivos para avanzar a **Ruta Node · Persistencia propia: PostgreSQL, Prisma/pool y transacciones**.
