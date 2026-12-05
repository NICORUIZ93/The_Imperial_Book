# Módulo 3 · Express y NestJS para microservicios en Node.js

Un microservicio en Node.js expone contratos HTTP claros sobre carga concurrente dirigida por eventos: valida datos externos en tiempo de ejecución (porque TypeScript se borra al compilar), estructura rutas, middlewares y guards transversales, encapsula respuestas en DTOs seguros y publica contratos vivos con OpenAPI/Swagger.

## Objetivos del módulo

- Dominar el ciclo petición-respuesta en Express: routing, middleware ordenado (`next()`) y manejador centralizado de errores.
- Estructurar servicios mantenibles en NestJS separando Controllers, Providers con inyección de dependencias, Guards e Interceptors.
- Validar toda entrada externa en runtime con **Zod** o **`class-validator`**, evitando confiar únicamente en tipos TypeScript.
- Desacoplar DTOs internos/externos y alinear la especificación OpenAPI con el código real.

> **De dónde venimos:** En el [Módulo 2: Spring · Web y datos](/curso/microservicios/2) cerraste *Servicio con contrato HTTP claro y persistencia controlada*. Ahora abres `~/labs/microservicios/m3` dentro del proyecto **Tienda Aurora distribuida** para dar el siguiente paso lógico: **Ruta Node · Express/NestJS para microservicios**.

## Aprende construyendo

### Tema 1: Express: routing, middleware y error handling · Intermedio · 150 min

> **Problema real:** Un middleware olvida llamar a `next()` cuando el token está expirado o un handler llama a `res.end()` dos veces: algunas peticiones quedan colgadas hasta timeout en producción y otras tumban el proceso con `ERR_HTTP_HEADERS_SENT`.

> **Modelo mental:** Express procesa cada petición como una cinta transportadora lineal de middleware (`(req, res, next)`). Cada estación o bien responde una sola vez y termina (`return`), o pasa el testigo a la siguiente estación (`next()`), o entrega un error al final de la cinta (`next(err)`).

<details>
<summary>Capa 1: Versión esencial — Servidor HTTP, correlación y manejo de errores en Node 24</summary>

Prueba el comportamiento base en Node sin dependencias externas:


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m3` · Archivo/entorno `server.mjs` · Estado previo: arrancas limpio en `~/labs/microservicios/m3` tras completar la preparación inicial del capítulo · Ejecución: `node server.mjs`.

```js
// server.mjs
import http from 'node:http';

const server = http.createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/health') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ ok: true }));
    return;
  }
  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ error: 'not_found' }));
});

server.listen(0, '127.0.0.1', async () => {
  const { port } = server.address();
  const r = await fetch(`http://127.0.0.1:${port}/health`);
  console.log(r.status, await r.text());
  server.close();
});
```

```js
// mw-and-err.mjs
function withRequestId(req, _res, next) {
  req.requestId = 'req-1';
  next();
}

function toHttpError(err) {
  if (err.message === 'invalid') return { status: 400, body: { error: 'bad_request' } };
  return { status: 500, body: { error: 'internal' } };
}

const req = {};
withRequestId(req, {}, () => console.log('trace:', req.requestId));
console.log(toHttpError(new Error('invalid')).status, toHttpError(new Error('db down')).status);
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Express 5, async errors y anti-fugas</summary>

1. **Errores asíncronos**: en Express 4 una promesa rechazada dentro de `async (req, res)` no llegaba al middleware de error sin `try/catch` o `express-async-errors`; **Express 5** captura promesas rechazadas automáticamente y las reenvía al error handler `app.use((err, req, res, next) => ...)`.
2. **Nunca envíes `err.stack` en producción**: registra `err.stack` + `req.requestId` en tu logger JSON estructurado y devuelve al cliente un status semántico seguro con el `requestId`.
3. Mantén tus routers livianos: extrae validación y acceso a BD a servicios para poder probar reglas sin levantar HTTP.

</details>

> **Trampa común:** Olvidar `return` tras `res.status(400).json(...)`, provocando que el código continúe debajo e intente responder de nuevo (`Cannot set headers after they are sent to the client`).

#### Glosario del tema

- **Middleware**: función en el pipeline HTTP que inspecciona o transforma `req`/`res`, finaliza la respuesta o delega con `next()`.
- **`ERR_HTTP_HEADERS_SENT`**: error fatal lanzado en Node cuando se intenta modificar cabeceras o cuerpo tras haber enviado ya la respuesta al socket.

#### Ejercicio verificable

¿En qué orden debe registrarse el middleware de 4 parámetros `(err, req, res, next)` en Express?

<details>
<summary>Ver solución comentada</summary>

**Al final**, después de todos los `app.use(...)` y rutas (`app.get/post...`). Express reconoce la firma exacta de 4 argumentos como manejador global de errores y solo entra cuando una ruta anterior lanza error o invoca `next(err)`.

</details>

---

### Tema 2: NestJS: módulos, controllers, providers, guards e interceptors · Avanzado · 180 min

> **Problema real:** Un proyecto Node con Express crece a 40 endpoints y cada desarrollador organiza dependencias, autenticación y logs a su manera, convirtiendo cualquier cambio transversal en un campo minado.

> **Modelo mental:** NestJS aporta arquitectura estándar inspirada en Angular/Spring: **Módulos** encapsulan dominios, **Controllers** reciben HTTP, **Providers** encapsulan negocio inyectable por constructor, **Guards** deciden autorización antes de entrar y los **Interceptors** miden o transforman alrededor del handler.

```mermaid
flowchart LR
  Req[HTTP Request] --> G[Guard Auth/Roles]
  G --> I1[Interceptor Antes]
  I1 --> C[Controller]
  C --> S[Provider / Service]
  S --> I2[Interceptor Despues]
```

<details>
<summary>Capa 1: Versión esencial — Inyección de dependencias y Guard limpio</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m3` · Archivo/entorno `di-and-guard.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/microservicios/m3` · Ejecución: `node di-and-guard.mjs`.

```js
// di-and-guard.mjs
class OrdersRepo {
  save(order) { return { id: 1, ...order }; }
}
class OrdersService {
  constructor(repo) { this.repo = repo; }
  create(dto) { return this.repo.save(dto); }
}
class OrdersController {
  constructor(service) { this.service = service; }
  post(body) { return this.service.create(body); }
}

function authGuard(req) { return req.headers?.authorization === 'Bearer ok'; }

const controller = new OrdersController(new OrdersService(new OrdersRepo()));
function dispatch(req) {
  if (!authGuard(req)) return { status: 403 };
  return { status: 201, data: controller.post({ sku: 'A1' }) };
}

console.log(dispatch({ headers: {} }).status);
console.log(dispatch({ headers: { authorization: 'Bearer ok' } }));
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Orden del ciclo de vida en NestJS</summary>

NestJS ejecuta cada etapa en orden estricto:
**Middleware -> Guards -> Interceptors (antes) -> Pipes (validación/transformación) -> Handler -> Interceptors (después) -> Exception Filters**.

- Usa **Guards** para permisos (`CanActivate`), nunca lógica de negocio compleja ni oculta en **Interceptors**.
- Exporta solo los providers públicos desde cada `@Module({ exports: [...] })` para mantener fronteras limpias entre dominios.

</details>

> **Trampa común:** Instanciar servicios manualmente con `new OrdersService()` dentro de un controlador NestJS en vez de recibirlos por constructor, rompiendo el contenedor DI y bloqueando los tests con mocks/dobles.

#### Glosario del tema

- **Provider**: clase anotada con `@Injectable()` gestionada por el contenedor IoC de NestJS para servir lógica o adaptadores.
- **Guard vs Pipe**: el Guard autoriza si la petición puede pasar (`401`/`403`); el Pipe valida y transforma datos de entrada (`400`).

#### Ejercicio verificable

¿Por qué falla si inyectas `UsersService` en `OrdersModule` sin exportarlo desde `UsersModule`?

<details>
<summary>Ver solución comentada</summary>

Los módulos de NestJS encapsulan sus providers por defecto: otro módulo solo puede inyectar `UsersService` si `UsersModule` lo incluye en su arreglo `exports: [UsersService]` y `OrdersModule` importa `UsersModule`.

</details>

---

### Tema 3: Validación en runtime con Zod o `class-validator` · Intermedio · 120 min

> **Problema real:** Un endpoint en TypeScript recibe `body: CreateOrderDto`; el equipo confía en los tipos estáticos TS (`qty: number`) y un cliente envía `{"qty": -5}` o `"qty": "hack"`, colándose hasta PostgreSQL porque TypeScript desaparece al compilar a JavaScript.

> **Modelo mental:** TypeScript solo protege al programador antes de compilar; en producción solo existe JavaScript. Necesitas un guardia en runtime (**Zod** schema-first o **`class-validator`** + `ValidationPipe`) que inspeccione los bytes JSON entrantes y rechace lo inválido con `400 Bad Request`.

```mermaid
flowchart LR
  I[Input JSON externo] --> V{Validador Runtime?}
  V -- Invalido --> E[400 Bad Request]
  V -- Valido --> B[Logica / Persistencia]
```

<details>
<summary>Capa 1: Versión esencial — Esquemas Zod y pipes</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m3` · Archivo/entorno `service-config.yaml` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/microservicios/m3` · Ejecución: `node service-config.yaml`.

```js
// Con Zod (`npm i zod`):
import { z } from 'zod';

const OrderSchema = z.object({
  sku: z.string().min(1),
  qty: z.number().int().positive(),
});

console.log(OrderSchema.safeParse({ sku: '', qty: -1 }).success); // false
console.log(OrderSchema.safeParse({ sku: 'A1', qty: 2 }).success); // true
```

En **NestJS con `class-validator`**, activa `app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }))`.

</details>

<details>
<summary>Capa 2: Profundización profesional — `whitelist` contra propiedades inyectadas</summary>

Sin `whitelist: true` (en `class-validator`) ni `.strict()` / selección explícita (en Zod, que por defecto descarta claves desconocidas con `.strip()`), un usuario puede mandar `{"role": "ADMIN", "isVerified": true}` junto al registro normal. Limpiar o rechazar claves no declaradas cierra esta brecha de raíz.

</details>

> **Trampa común:** Olvidar `forbidNonWhitelisted` / stripping en NestJS y hacer `repo.save(body)` confiando en el tipo TypeScript del controlador.

#### Glosario del tema

- **Schema-first (Zod)**: definición declarativa de reglas en runtime de la que además se infiere automáticamente el tipo TypeScript (`z.infer<typeof OrderSchema>`).
- **`ValidationPipe` whitelist**: filtro que elimina cualquier propiedad entrante que no tenga decoradores declarados en el DTO.

#### Ejercicio verificable

¿Por qué un tipo `interface OrderInput { qty: number }` de TypeScript nunca impide que llegue `qty: "abc"` por HTTP?

<details>
<summary>Ver solución comentada</summary>

Porque las interfaces y anotaciones de tipo TypeScript se eliminan por completo durante la compilación a JavaScript; el motor Node.js ejecuta código sin comprobación de tipos si no agregas validación runtime explícita (Zod/`class-validator`).

</details>

---

### Tema 4: DTOs de entrada/salida en microservicios Node · Básico · 60 min

> **Problema real:** Un `GET /users/1` devuelve el documento directo recuperado de Prisma/Mongoose incluyendo `passwordHash`, tokens de reset y metadatos internos `_v`.

> **Modelo mental:** Nunca devuelvas el objeto crudo de base de datos al serializer JSON. Proyecta siempre a un DTO explícito de entrada y un DTO explícito de salida ("allowlist de campos", jamás confiar en acordarse de hacer `delete user.password`).

<details>
<summary>Capa 1: Versión esencial — Proyección explícita segura</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m3` · Archivo/entorno `dto.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 3** dentro de `~/labs/microservicios/m3` · Ejecución: `node dto.mjs`.

```js
// dto.mjs
function toCreateOrderDto(body) {
  return { sku: String(body.sku).trim(), qty: Number(body.qty) };
}

function toOrderResponse(entity) {
  return { id: entity.id, sku: entity.sku };
}

console.log(toCreateOrderDto({ sku: ' A1 ', qty: '2' }));
console.log(toOrderResponse({ id: 1, sku: 'A1', dbVersion: 7 }).dbVersion === undefined);
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Respuestas paginadas uniformes</summary>

Estandariza colecciones mediante sobres DTO uniformes (`{ items, nextCursor, limit }`) y evita exponer secuencias enteras internas o flags privados cuando el esquema de BD evolucione en el futuro.

</details>

> **Trampa común:** Usar desestructuración `{ ...user }` o `res.json(prismaUser)` porque "ahora mismo no hay campos secretos": basta que alguien añada `internalRiskScore` en BD meses después para filtrarlo en producción sin querer.

#### Glosario del tema

- **Proyección allowlist**: construir un nuevo objeto enumerando únicamente los atributos públicos permitidos.
- **Desacoplamiento de contrato**: capacidad de renombrar columnas o migrar estructura de tablas sin alterar los campos JSON públicos.

#### Ejercicio verificable

Corrige esta función vulnerable: `app.get('/me', async (req, res) => res.json(await db.findUser(req.userId)))`.

<details>
<summary>Ver solución comentada</summary>

Proyecta explícitamente en la consulta o en el mapper: `const user = await db.findUser(req.userId); res.json({ id: user.id, name: user.name, email: user.email });` (o usa `select: { id: true, name: true, email: true }` directamente en Prisma).

</details>

---

### Tema 5: OpenAPI y Swagger alineados en Node.js · Intermedio · 90 min

> **Problema real:** El archivo YAML escrito a mano en el repositorio indica que `POST /orders` devuelve `422 Unprocessable Entity`, mientras el middleware Zod real responde `400 Bad Request`, rompiendo la lógica de errores del frontend.

> **Modelo mental:** Un contrato OpenAPI desincronizado es peor que no tener documentación porque genera falsa confianza. Genera el esquema automáticamente desde tus schemas Zod/NestJS o valida las respuestas reales contra el esquema dentro de tu suite de tests.

<details>
<summary>Capa 1: Versión esencial — Contrato OpenAPI estructurado</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m3` · Archivo/entorno `swagger.yaml` · Estado previo: continúas sobre el trabajo verificado en el **Tema 4** dentro de `~/labs/microservicios/m3` · Ejecución: `node swagger.yaml`.

```js
// spec.mjs
const spec = {
  openapi: '3.1.0',
  info: { title: 'Orders API', version: '1.0.0' },
  paths: {
    '/orders': {
      post: {
        responses: {
          201: { description: 'Created' },
          400: { description: 'Bad Request' },
        },
      },
    },
  },
};
console.log(spec.paths['/orders'].post.responses['201'].description);
```

En NestJS usa `@nestjs/swagger` con plugin CLI habilitado; en Express/Fastify usa `@asteasolutions/zod-to-openapi` o `fastify-type-provider-zod` para que el mismo esquema Zod que valida en runtime genere OpenAPI.

</details>

<details>
<summary>Capa 2: Profundización profesional — Generación de SDK cliente</summary>

Publica `/openapi.json` en entornos de integración para generar automáticamente tipos TypeScript y clientes HTTP tipados hacia tus servicios consumidores o frontends (`openapi-typescript`), reduciendo errores manuales de escritura.

</details>

> **Trampa común:** Mantener manualmente un `swagger.yaml` separado del código en lugar de derivarlo de los DTOs/schemas reales o verificarlo automáticamente con tests HTTP.

#### Glosario del tema

- **Single Source of Truth**: derivar la especificación OpenAPI directamente desde los esquemas runtime (Zod / `@nestjs/swagger`) para evitar divergencias.
- **OpenAPI 3.1**: versión actual compatible con JSON Schema completo para describir endpoints, esquemas y errores.

#### Ejercicio verificable

¿Qué ventaja clave aporta `@asteasolutions/zod-to-openapi` (o el plugin de `@nestjs/swagger`) frente a editar un YAML a mano?

<details>
<summary>Ver solución comentada</summary>

Unifica validación en runtime, tipos TypeScript estáticos y documentación OpenAPI a partir de una única definición; si añades un campo obligatorio al esquema, cambian automáticamente los tres a la vez.

</details>

---

## Cierre del módulo

Un microservicio Node.js sólido combina un flujo limpio de routing/middlewares (o módulos/guards/interceptors en NestJS), validación runtime estricta con Zod o `class-validator`, proyección segura a DTOs de respuesta y contratos OpenAPI derivados de una única fuente de verdad.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *API Node con contrato, validación y estructura mantenible* en `~/labs/microservicios/m3`. En el [Módulo 4: Node · Persistencia Node](/curso/microservicios/4) tomarás exactamente esta base para construir **Ruta Node · Persistencia en Node.js**.
