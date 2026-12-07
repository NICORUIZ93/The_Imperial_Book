# Módulo 1: APIs estructuradas con Express/NestJS, validación y DTOs

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **APIs estructuradas con Express/NestJS, validación y DTOs**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Estructura por capas y validación estricta de entrada (DTOs)**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **APIs estructuradas con Express/NestJS, validación y DTOs**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
En microservicios con Node.js, la ligereza del proceso facilita escalar horizontalmente, pero exige disciplina estricta en **contratos de API**, correlación distribuida (`trace_id`), propagación de *timeouts* con `AbortController` y manejo elegante de apagado (*graceful shutdown*) para no cortar peticiones en vuelo. En este módulo aplicas exactamente ese principio al trabajar con **APIs estructuradas con Express/NestJS, validación y DTOs**.

**Ficha conceptual (las 5 preguntas clave para APIs estructuradas con Express/NestJS, validación y DTOs):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **APIs estructuradas con Express/NestJS, validación y DTOs** dentro de `node-microservices`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **APIs estructuradas con Express/NestJS, validación y DTOs** en proyectos de node microservices. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `node-microservices`. |
| **Por qué se aplica aquí** | Porque dominar **APIs estructuradas con Express/NestJS, validación y DTOs** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **APIs estructuradas con Express/NestJS, validación y DTOs**. |


### Tema 1: Estructura por capas y validación estricta de entrada (DTOs) · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear `node-pedidos` con su propio `package.json`: Cada microservicio tiene sus propias dependencias aisladas
- validar campos obligatorios y rangos positivos: Devuelve una lista clara de errores por campo con HTTP `400`
- rechazar campos desconocidos sensibles: No copies `req.body` directo a la base de datos (evita mass assignment)

**Problema real:** Un cliente envía `cantidad: -5` o `sku: ""` y el servicio crea pedidos negativos en la base de datos.

**Modelo mental:** Un validador de DTO es el portero del edificio: revisa que cada campo tenga el tipo y rango correcto antes de dejar pasar la petición.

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

#### Conceptos clave
- **DTO (Data Transfer Object):** Estructura exacta de entrada o salida que viaja por la API, separada del modelo interno de BD.
- **Mass Assignment:** Vulnerabilidad que ocurre al pasar `req.body` sin filtrar directo al ORM.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Sintaxis válida en validador-pedido.mjs
```

> **Trampa común:** Validar solo en el frontend web y asumir que nadie llamará a tu API directamente con `curl` o Postman.

**Si algo falla:**
- **Error de importación entre servicios:** Nunca importes archivos de `node-catalogo/` desde `node-pedidos/`; son servicios independientes.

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

**Problema real:** Un microservicio responde `{"msg":"err"}` y otro devuelve HTML de Express, rompiendo a los clientes móviles.

**Modelo mental:** Un middleware de error centralizado es un embudo único al final de la cadena: atrapa cualquier fallo inesperado y responde siempre el mismo JSON estructurado.

#### Cómo funciona

```mermaid
flowchart LR
  Ctrl["Ruta / Controlador"] -->|"throw Error"| MW["errorMiddleware (4 parámetros)"]
  MW --> Resp["application/problem+json"]
```

1. **Definir clase `AppError(status, title, detail)`:** Distingue errores de negocio esperados (`4xx`) de fallos imprevistos (`500`).
2. **Adjuntar `x-request-id` en cada respuesta:** Facilita rastrear qué ocurrió en los logs.
3. **Ocultar detalles internos en `500`:** Registra el stack en logs, nunca en el JSON al cliente.

#### Conceptos clave
- **Middleware de errores:** Función central en Express (`(err, req, res, next)`) o `ExceptionFilter` en NestJS que formatea todas las excepciones.
- **RFC 9457 (`problem+json`):** Estándar abierto para respuestas de error HTTP con `type`, `title`, `status` y `detail`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Sintaxis válida en errores-http.mjs
```

> **Trampa común:** Capturar errores con `try/catch` vacíos que devuelven `200 OK` ocultando fallos graves.

**Si algo falla:**
- **En Express 4, errores dentro de funciones `async` no llegan al middleware:** Envuelve el handler o usa Express 5 / NestJS que capturan promesas rechazadas automáticamente.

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

**Problema real:** El equipo móvil espera `totalCentavos` (entero) pero el servicio envía `total` (texto `"14.90"`).

**Modelo mental:** Un archivo `openapi.yaml` es el plano firmado de tu API: describe rutas, DTOs, ejemplos y códigos de error en un estándar que genera documentación y clientes automáticos.

#### Cómo funciona

```mermaid
flowchart LR
  Spec["node-pedidos/openapi.yaml"] --> Doc["Swagger UI / Scalar"]
  Spec --> Test["Validación de contrato"]
```

1. **Versionar `openapi.yaml` junto al servicio:** Cada cambio en un endpoint actualiza su contrato en el mismo PR.
2. **Documentar siempre respuestas `400` y `404`:** Los errores son parte del contrato público.
3. **Usar enteros en centavos para dinero:** Coherencia total en toda Tienda Aurora.

#### Conceptos clave
- **OpenAPI:** Especificación estándar (YAML/JSON) para describir APIs REST de forma legible por humanos y máquinas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Contrato OpenAPI listo
```

**Trampa común:** Generar documentación una vez al principio del proyecto y nunca actualizarla cuando cambian los endpoints.

**Si algo falla:**
- **En NestJS:** Usa `@nestjs/swagger` para generar el documento OpenAPI directamente desde tus clases DTO.

#### Ejercicio verificable 3
¿Por qué debe versionarse el archivo `openapi.yaml` en el mismo repositorio que el código del microservicio?

**Respuesta esperada:** Para que cualquier cambio en un endpoint quede sincronizado con su contrato en el mismo commit o Pull Request

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Estructura por capas y validación estricta de entrada (DTOs)**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **APIs estructuradas con Express/NestJS, validación y DTOs** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Dos servicios validan contratos JSON de memoria sin esquemas compartidos ni pruebas de contrato; un cambio de campo rompe al consumidor en producción.

#### Procedimiento recomendado antes de programar (APIs estructuradas con Express/NestJS, validación y DTOs)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **APIs estructuradas con Express/NestJS, validación y DTOs** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **APIs estructuradas con Express/NestJS, validación y DTOs** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Una API REST robusta valida esquemas de entrada en el borde (DTOs), separa controladores HTTP de la lógica de dominio/servicios, mapea errores a códigos HTTP semánticos (`400`, `404`, `409`, `500`) y evita filtrar detalles internos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Envía peticiones de prueba (válida e inválida) verificando código de estado HTTP, *payload* JSON y cabeceras.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **APIs estructuradas con Express/NestJS, validación y DTOs** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **APIs estructuradas con Express/NestJS, validación y DTOs** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **APIs estructuradas con Express/NestJS, validación y DTOs** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **APIs estructuradas con Express/NestJS, validación y DTOs** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 0](/curso/node-microservices/0) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 2](/curso/node-microservices/2).
