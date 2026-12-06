# Módulo 4: Express/Fastify — routing y middleware

> **De dónde venimos:** En el [Módulo 3: HTTP nativo](/curso/node/3) cerraste *Práctica verificable de HTTP nativo*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/node/aurora-node` (proyecto **API operativa de entregas Tienda Aurora (aurora-node)**) para dar el siguiente paso lógico: **Express/Fastify — routing y middleware**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/node/aurora-node`.

## Aprende construyendo

### Tema 1: Middleware — orden de ejecución y next() · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Explicar el modelo de cadena secuencial de middlewares en Express y por qué el orden de registro de `app.use(...)` define qué ve cada ruta.
- Controlar el flujo de cada petición decidiendo explícitamente entre finalizar la respuesta (`res.status(...).json(...)`) o delegar al siguiente paso con `next()`.
- Registrar métricas de latencia por petición escuchando el evento `res.on("finish", ...)` sin bloquear la cadena.

> **Problema real:** Un desarrollador registra `app.use(express.json())` después de sus rutas `POST` y obtiene `req.body === undefined` en todos los endpoints, o escribe un middleware de auditoría que olvida llamar `next()`, dejando cada petición colgada hasta el timeout del cliente.

> **Modelo mental:** Express es una línea de montaje en orden estricto de arriba hacia abajo: cada middleware inspecciona o enriquece `(req, res)` y debe tomar exactamente una de dos salidas — cortar el paso enviando una respuesta (`return res.status(401)...`) o pasar la posta llamando `next()`.

#### CÓMO FUNCIONA

Al entrar una petición, Express recorre en orden de declaración los middlewares cuya ruta coincida: primero `express.json()` parsea el cuerpo, luego el middleware de logging suscribe `res.on("finish")` y llama `next()`, después el middleware montado en `"/privado"` corta el paso con `401` si falta el token o cede el turno con `next()`, y finalmente responde el manejador de la ruta.

#### Glosario del tema

- **Middleware de Express**
  - **Definición técnica:** Función con firma `(req, res, next)` que tiene acceso al objeto de petición, al de respuesta y a la función de continuación en el ciclo solicitud-respuesta.
  - **En palabras sencillas:** Un filtro o estación intermedia por la que pasa la petición antes de llegar al controlador final.
  - **Ejemplo:** `app.use(express.json())` y el middleware de control en `app.use("/privado", ...)`.
  - **Error típico:** Llamar a `res.json(...)` y además llamar a `next()` en la misma rama, intentando enviar dos respuestas para la misma petición.
- **Función `next()`**
  - **Definición técnica:** Callback que transfiere el control al siguiente middleware o manejador de ruta coincidente; si recibe un argumento (`next(err)`), salta directamente al middleware de manejo de errores de 4 parámetros.
  - **En palabras sencillas:** El botón de "pase al siguiente puesto" (o "alerta roja, directo al manejador de errores" si le pasas un error).
  - **Ejemplo:** `next();` después de registrar `res.on("finish", ...)`.
  - **Error típico:** Olvidar invocar `next()` en un middleware que no envía respuesta, congelando al cliente indefinidamente.
- **Evento `res.on("finish")`**
  - **Definición técnica:** Evento emitido por `ServerResponse` cuando las cabeceras y el último fragmento del cuerpo de la respuesta han sido entregados al sistema operativo.
  - **En palabras sencillas:** El aviso exacto de que la respuesta terminó de salir, ideal para medir cuánto tardó la petición y qué `statusCode` devolvió.
  - **Ejemplo:** `res.on("finish", () => console.log(`${req.method} ${req.originalUrl} -> ${res.statusCode} ...`))`.
  - **Error típico:** Medir la latencia justo después de `next()` en un middleware síncrono; como las rutas suelen ser asíncronas, `next()` retorna antes de que la respuesta termine.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```js
app.use(express.json());                    // 1: parsea el body
app.use((req, res, next) => {                 // 2: logging propio
  const inicio = Date.now();
  res.on("finish", () => console.log(`${req.method} ${req.url} - ${Date.now() - inicio}ms`));
  next();                                     // sin esto, la petición se cuelga
});
app.get("/tareas", (req, res) => res.json(tareas)); // 3: manejador final
```

```bash
mkdir ejemplo-middleware-express
cd ejemplo-middleware-express
npm init -y
npm install express@5
mkdir src
```

```js
import express from "express";

const app = express();

app.use(express.json()); // 1. Debe ir antes de rutas que usan req.body.

app.use((req, res, next) => {
  const inicio = performance.now();
  res.on("finish", () => {
    console.log(`${req.method} ${req.originalUrl} -> ${res.statusCode} (${(performance.now() - inicio).toFixed(1)} ms)`);
  });
  next(); // 2. Entrega el control al siguiente middleware o ruta.
});

app.use("/privado", (req, res, next) => {
  if (req.get("x-demo-token") !== "aprender") {
    return res.status(401).json({ error: "Falta x-demo-token válido" });
  }
  next();
});

app.post("/eco", (req, res) => res.status(200).json({ recibido: req.body }));
app.get("/privado/mensaje", (_req, res) => res.json({ mensaje: "Acceso permitido" }));

app.listen(3004, "127.0.0.1", () => console.log("API en http://127.0.0.1:3004"));
```

```bash
node src/server.js
```

```bash
curl -i -X POST http://127.0.0.1:3004/eco -H "Content-Type: application/json" -d '{"tema":"middleware"}'
curl -i http://127.0.0.1:3004/privado/mensaje
curl -i http://127.0.0.1:3004/privado/mensaje -H "x-demo-token: aprender"
```

> **Trampa común:** Registrar un middleware de autenticación global con `app.use(exigirToken)` antes de rutas públicas como `/health` o `/login`, bloqueando los *health checks* del balanceador de carga con `401`. Monta el middleware solo en el prefijo o en las rutas específicas que realmente lo requieren.

#### Ejercicio verificable 1

En `src/server.js`, si mueves `app.use(express.json());` al final del archivo (justo antes de `app.listen(...)`) y ejecutas el primer `curl -X POST .../eco`, ¿qué devuelve el servidor y por qué?

<details>
<summary>Ver solución comentada</summary>

La ruta `app.post("/eco", ...)` se ejecuta **antes** de que `express.json()` haya parseado el cuerpo de la petición, por lo que `req.body` vale `undefined`. Al serializar `{ recibido: undefined }` con `res.json(...)`, `JSON.stringify` omite las claves con valor `undefined` y el servidor responde `200 OK` con `{}`.

</details>

**Respuesta esperada:** Devuelve `200 OK` con `{}` porque `express.json()` no corrió antes de `POST /eco`, dejando `req.body` en `undefined`.

</details>

### Tema 2: Routers anidados · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Modularizar endpoints por recurso de dominio usando instancias independientes de `Router()` de Express.
- Montar un router bajo un prefijo de ruta (`app.use("/api/tareas", tareasRouter)`) entendiendo cómo Express recorta el prefijo para las rutas internas (`"/"`, `"/:id"`).
- Colocar un middleware *catch-all* `404` al final de la aplicación para devolver respuestas JSON consistentes ante rutas desconocidas.

> **Problema real:** Un archivo `app.js` crece hasta superar las 1 500 líneas con rutas de usuarios, tareas, pedidos y pagos mezcladas; cambiar un prefijo de versión de `/api/v1` a `/api/v2` obliga a editar decenas de líneas y provoca conflictos constantes en Git.

> **Modelo mental:** `Router()` es una mini-aplicación autocontenida que solo conoce sus propias rutas relativas (`"/"`, `"/:id"`) y middlewares locales; `app.js` actúa como el ensamblador que decide bajo qué prefijo público (`/api/tareas`) vive cada módulo.

#### CÓMO FUNCIONA

Al montar `app.use("/api/tareas", tareasRouter)`, una petición a `GET /api/tareas/1` entra a `tareasRouter` viendo la ruta relativa `"/1"`, que coincide con `router.get("/:id", ...)` y extrae `req.params.id === "1"`. Si ninguna ruta coincide, el flujo cae al middleware final `app.use((_req, res) => res.status(404)...)`.

#### Glosario del tema

- **`express.Router()`**
  - **Definición técnica:** Clase de Express que crea un manejador de rutas y middlewares montable y aislable por recurso o versión de API.
  - **En palabras sencillas:** Un sub-mapa de rutas dedicado a un solo tema (como tareas) que luego enchufas en la app principal.
  - **Ejemplo:** `app.use("/api/tareas", tareasRouter);`.
  - **Error típico:** Repetir el prefijo dentro del router (`router.get("/api/tareas/:id", ...)`), creando accidentalmente la ruta duplicada `/api/tareas/api/tareas/:id`.
- **`req.params` y `{ mergeParams: true }`**
  - **Definición técnica:** Objeto que contiene los segmentos dinámicos capturados de la URL (`:id`); al anidar un router hijo dentro de un router padre con parámetros (p. ej. `/proyectos/:proyectoId/tareas`), el router hijo necesita `Router({ mergeParams: true })` para heredar `proyectoId`.
  - **En palabras sencillas:** Las variables extraídas de la dirección URL; si anidas dos routers con `:id`, activa `mergeParams` para que el hijo vea el `:id` del padre.
  - **Ejemplo:** `Number(req.params.id)` en `router.get("/:id", ...)`.
  - **Error típico:** Olvidar que todos los valores de `req.params` llegan como `string`, comparando `item.id === req.params.id` (número contra texto) y obteniendo siempre `404`.
- **Middleware `404` al final**
  - **Definición técnica:** Middleware sin ruta específica colocado después de todos los routers para capturar cualquier petición no atendida y responder `404` en formato JSON en lugar del HTML por defecto de Express.
  - **En palabras sencillas:** La red al final del pasillo que atrapa cualquier dirección inexistente y responde en JSON limpio.
  - **Ejemplo:** `app.use((_req, res) => res.status(404).json({ error: "Ruta no encontrada" }));`.
  - **Error típico:** Colocar el manejador `404` antes de montar algún router, haciendo inalcanzables todas las rutas declaradas después.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```js
// routers/tareas.js
const router = Router();
router.get("/", (req, res) => res.json(tareas));
router.post("/", (req, res) => { /* ... */ });
export default router;

// app.js
app.use("/tareas", router); // todas las rutas del router viven bajo /tareas
```

```bash
mkdir ejemplo-routers-express
cd ejemplo-routers-express
npm init -y
npm install express
mkdir -p src/routers
```

```js
import { Router } from "express";

const router = Router();
const tareas = [];

router.get("/", (_req, res) => {
  res.json({ tareas });
});

router.post("/", (req, res) => {
  const titulo = req.body?.titulo?.trim();
  if (!titulo) return res.status(400).json({ error: "titulo es obligatorio" });

  const tarea = { id: tareas.length + 1, titulo };
  tareas.push(tarea);
  res.status(201).json({ tarea });
});

router.get("/:id", (req, res) => {
  const tarea = tareas.find((item) => item.id === Number(req.params.id));
  if (!tarea) return res.status(404).json({ error: "Tarea no encontrada" });
  res.json({ tarea });
});

export default router;
```

```js
import express from "express";
import tareasRouter from "./routers/tareas.js";

const app = express();
app.use(express.json()); // Debe ejecutarse antes del router que lee req.body.
app.use("/api/tareas", tareasRouter); // El router recibe rutas relativas a este prefijo.

app.use((_req, res) => res.status(404).json({ error: "Ruta no encontrada" }));

app.listen(3005, "127.0.0.1", () => console.log("API en http://127.0.0.1:3005"));
```

```bash
node src/app.js
```

```bash
curl -i -X POST http://127.0.0.1:3005/api/tareas -H "Content-Type: application/json" -d '{"titulo":"Separar routers"}'
curl -i http://127.0.0.1:3005/api/tareas/1
```

> **Trampa común:** Declarar `router.get("/:id", ...)` antes de una ruta literal como `router.get("/resumen", ...)`; Express evalúa en orden y tratará `"resumen"` como el parámetro `req.params.id`. Registra siempre las rutas estáticas antes que las paramétricas.

#### Ejercicio verificable 2

Si en `src/app.js` cambias `app.use("/api/tareas", tareasRouter)` por `app.use("/v2/tareas", tareasRouter)`, ¿cuántas líneas debes modificar dentro de `src/routers/tareas.js` para que `POST /v2/tareas` y `GET /v2/tareas/1` sigan funcionando?

<details>
<summary>Ver solución comentada</summary>

**Ninguna (0 líneas).** Porque `tareasRouter` define exclusivamente rutas relativas (`"/"` y `"/:id"`), completamente desacopladas del prefijo de montaje declarado en `src/app.js`.

</details>

**Respuesta esperada:** Cero líneas en `src/routers/tareas.js`, porque sus rutas son relativas (`"/"`, `"/:id"`) al prefijo de montaje en `src/app.js`.

</details>

### Tema 3: Validación de entrada con Zod y manejo centralizado de errores · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Definir esquemas declarativos de validación y saneamiento con Zod (`z.object`, `.trim()`, `.min()`, `z.enum`) usando `safeParse` en la frontera HTTP.
- Devolver errores de validación estructurados (`400 Bad Request` con `resultado.error.issues`) sin exponer excepciones internas al cliente.
- Centralizar el manejo de fallos inesperados mediante un *error-handling middleware* de 4 parámetros `(err, req, res, next)` al final de la aplicación.

> **Problema real:** Un controlador confía en `req.body` sin validar y guarda `prioridad: "urgente_ya"` o `titulo: 12345` en la base de datos; además, cuando ocurre una excepción inesperada, Express en desarrollo filtra el *stack trace* completo y rutas de archivos del servidor al usuario.

> **Modelo mental:** La validación con Zod es la aduana estricta de entrada (si no cumple el contrato, sale `400` con detalle por campo antes de tocar el dominio); el middleware de errores `(err, req, res, next)` es la red central de contención que registra el fallo real en el servidor y devuelve una respuesta `500` segura y uniforme.

#### CÓMO FUNCIONA

`tareaSchema.safeParse(req.body)` valida y transforma (`trim()`) sin lanzar excepciones: si `resultado.success` es `false`, respondes `400` con `resultado.error.issues`; si es `true`, trabajas solo con `resultado.data` (ya limpio y sin propiedades extra no declaradas). Cualquier error inesperado enviado vía `next(error)` salta directamente al middleware de 4 parámetros.

#### Glosario del tema

- **`safeParse` de Zod**
  - **Definición técnica:** Método de validación de esquemas Zod que retorna una unión discriminada `{ success: true, data }` o `{ success: false, error }` sin lanzar excepciones.
  - **En palabras sencillas:** Preguntarle a Zod si los datos cumplen las reglas recibiendo un resultado limpio de éxito o lista de errores en lugar de un `throw`.
  - **Ejemplo:** `const resultado = tareaSchema.safeParse(req.body);`.
  - **Error típico:** Usar `req.body` original después de validar en lugar de `resultado.data`, perdiendo las transformaciones (como `.trim()`) y dejando pasar campos extra inyectados por el cliente (*mass assignment*).
- **Error-handling middleware (4 parámetros)**
  - **Definición técnica:** Middleware especial de Express identificado estrictamente por `fn.length === 4` (`(err, req, res, next)`), invocado únicamente cuando una ruta llama `next(err)` o lanza un error capturado por Express 5.
  - **En palabras sencillas:** El hospital central de errores de tu app Express; obligatoriamente debe declarar los 4 parámetros aunque no uses `_next`.
  - **Ejemplo:** `app.use((err, _req, res, _next) => { ... res.status(500).json(...); });`.
  - **Error típico:** Borrar el cuarto parámetro `_next` porque el linter dice que no se usa; con solo 3 parámetros Express deja de reconocerlo como manejador de errores y nunca lo ejecuta.
- **Mass Assignment (Asignación masiva)**
  - **Definición técnica:** Vulnerabilidad que ocurre al pasar `req.body` directamente a una capa de persistencia, permitiendo que el cliente inyecte campos sensibles como `role: "admin"` o `isPaid: true`.
  - **En palabras sencillas:** Colar campos extra en el JSON que el servidor no pidió y que terminan guardándose en la base de datos.
  - **Ejemplo:** `z.object({ titulo, prioridad })` descarta automáticamente cualquier clave desconocida en `resultado.data`.
  - **Error típico:** Hacer `tareas.push({ id: ..., ...req.body })` sin filtrar a través del esquema validado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```js
const TareaSchema = z.object({ titulo: z.string().min(1), prioridad: z.enum(["baja", "alta"]) });
app.post("/tareas", (req, res) => {
  const resultado = TareaSchema.safeParse(req.body);
  if (!resultado.success) return res.status(400).json({ errores: resultado.error.issues });
  tareas.push(resultado.data);
  res.status(201).json(resultado.data);
});
app.use((err, req, res, next) => { // 4 parámetros: Express lo reconoce como error handler
  console.error(err);
  res.status(500).json({ error: "Algo salió mal" });
});
```

```bash
mkdir ejemplo-zod-errores
cd ejemplo-zod-errores
npm init -y
npm install express zod
mkdir src
```

```js
import express from "express";
import { z } from "zod";

const app = express();
const tareas = [];

const tareaSchema = z.object({
  titulo: z.string().trim().min(3, "titulo debe tener al menos 3 caracteres"),
  prioridad: z.enum(["baja", "media", "alta"]),
});

app.use(express.json());

app.post("/tareas", (req, res, next) => {
  const resultado = tareaSchema.safeParse(req.body);

  if (!resultado.success) {
    // issues contiene ruta y mensaje de cada regla que no se cumplió.
    return res.status(400).json({ error: "Entrada inválida", detalles: resultado.error.issues });
  }

  try {
    const tarea = { id: tareas.length + 1, ...resultado.data };
    tareas.push(tarea);
    return res.status(201).json({ tarea });
  } catch (error) {
    return next(error); // La ruta no decide cómo serializar fallos inesperados.
  }
});

app.get("/fallo-controlado", (_req, _res, next) => {
  next(new Error("Demostración de fallo interno"));
});

app.use((err, _req, res, _next) => {
  console.error("Error interno:", err.message);
  res.status(500).json({ error: "Error interno; consulta el registro del servidor" });
});

app.listen(3006, "127.0.0.1", () => console.log("API en http://127.0.0.1:3006"));
```

```bash
node src/server.js
```

```bash
curl -i -X POST http://127.0.0.1:3006/tareas -H "Content-Type: application/json" -d '{"titulo":"Estudiar Zod","prioridad":"alta"}'
```

> **Trampa común:** Registrar el middleware de errores `(err, _req, res, _next)` antes de las rutas o eliminar el parámetro `_next`; en ambos casos los errores enviados con `next(error)` caerán al manejador por defecto de Express en HTML en lugar de tu respuesta JSON.

#### Ejercicio verificable 3

Si envías `POST /tareas` con `{"titulo":"  OK  ","prioridad":"urgente"}` al servidor del puerto `3006`, ¿cuántos elementos tendrá el array `detalles` (`resultado.error.issues`) en la respuesta `400` y por qué?

<details>
<summary>Ver solución comentada</summary>

Tendrá **2 elementos** en `detalles`:
1. `titulo`: después de `.trim()`, `"  OK  "` queda como `"OK"` (2 caracteres), incumpliendo `.min(3, "titulo debe tener al menos 3 caracteres")`.
2. `prioridad`: `"urgente"` no pertenece al conjunto permitido `z.enum(["baja", "media", "alta"])`.

</details>

**Respuesta esperada:** Tendrá 2 issues: uno por `titulo` (al aplicar `.trim()` quedan solo 2 caracteres y exige mínimo 3) y otro por `prioridad` (`"urgente"` no está en `["baja", "media", "alta"]`).

</details>

### Tema 4: Express frente a Fastify · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Comparar con criterio técnico la arquitectura de Express (middleware lineal y validación externa) frente a Fastify (ciclo de hooks granulares, logger Pino integrado y JSON Schema).
- Declarar esquemas de `params` y `response` en Fastify para validar entradas antes del handler y acelerar la serialización de salida.
- Elegir el framework adecuado según el contexto del equipo, los requisitos de latencia y el ecosistema requerido.

> **Problema real:** Un equipo debate durante días si usar Express o Fastify basándose solo en opiniones de redes sociales, sin comparar cómo cada uno resuelve la validación de parámetros, la serialización de respuestas, el logging estructurado y el coste de mantenimiento.

> **Modelo mental:** Express prioriza simplicidad mínima y un ecosistema enorme donde tú ensamblas validación y logging por piezas; Fastify prioriza contratos explícitos desde el inicio (JSON Schema para validar entrada con Ajv y compilar serializadores de salida con `fast-json-stringify`, más logging estructurado con Pino).

#### REGLA PRÁCTICA
Elige Express si el equipo ya conoce su middleware lineal (`app.use`) y quieres aprovechar su ecosistema amplio, validando con una librería externa como Zod. Elige Fastify si necesitas más rendimiento y validación/serialización declarada con JSON Schema integrado — la serialización de respuesta se genera a partir de ese mismo schema, en vez de serializar objetos genéricamente.

#### Glosario del tema

- **JSON Schema en Fastify**
  - **Definición técnica:** Especificación declarativa compilada al arranque por Fastify mediante Ajv (para validar `params`, `querystring`, `headers`, `body`) y `fast-json-stringify` (para serializar `response`).
  - **En palabras sencillas:** Un plano oficial de lo que entra y sale de cada ruta que Fastify usa tanto para rechazar peticiones malas como para responder mucho más rápido.
  - **Ejemplo:** `params: { type: "object", required: ["id"], properties: { id: { type: "integer", minimum: 1 } } }`.
  - **Error típico:** Devolver propiedades sensibles (como `passwordHash`) en el objeto retornado por un handler sin declarar `response` schema; con `response` schema en Fastify, cualquier campo no declarado se filtra automáticamente.
- **Hooks de ciclo de vida en Fastify**
  - **Definición técnica:** Puntos de extensión granulares (`onRequest`, `preParsing`, `preValidation`, `preHandler`, `onSend`, `onResponse`) que ejecutan lógica en fases exactas del procesamiento de la petición.
  - **En palabras sencillas:** A diferencia de Express donde todo es un solo `app.use`, Fastify separa claramente qué corre antes de parsear, antes de validar o antes de responder.
  - **Ejemplo:** Validar un JWT en `preHandler` o registrar métricas en `onResponse`.
  - **Error típico:** Intentar usar middlewares antiguos de Express directamente en Fastify sin adaptador o sin aprovechar los hooks nativos de Fastify.
- **Encapsulación de plugins en Fastify**
  - **Definición técnica:** Modelo donde cada `app.register(...)` crea un contexto aislado de hooks, decoradores y rutas que no contamina plugins hermanos.
  - **En palabras sencillas:** Lo que configuras dentro de un módulo en Fastify se queda en ese módulo sin afectar por accidente al resto de la API.
  - **Ejemplo:** Registrar autenticación solo dentro del plugin de rutas `/admin`.
  - **Error típico:** Registrar un decorador dentro de un sub-plugin y esperar verlo disponible fuera de él sin usar `fastify-plugin`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```text
Express: middleware lineal (app.use), validación externa (Zod), ecosistema de middleware
Fastify: hooks granulares (onRequest/preHandler), JSON Schema integrado,
         serialización generada a partir del schema de respuesta
```

```bash
mkdir ejemplo-express-vs-fastify
cd ejemplo-express-vs-fastify
mkdir express-api fastify-api
cd express-api
npm init -y
npm install express
mkdir src
cd ../fastify-api
npm init -y
npm install fastify
mkdir src
cd ..
```

```js
import express from "express";

const app = express();
app.use(express.json());

app.get("/productos/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: "id debe ser un entero positivo" });
  }
  return res.json({ id, nombre: "Cuaderno" });
});

app.listen(3010, "127.0.0.1", () => console.log("Express en http://127.0.0.1:3010"));
```

```js
import Fastify from "fastify";

const app = Fastify({ logger: true });

app.get("/productos/:id", {
  schema: {
    params: {
      type: "object",
      required: ["id"],
      properties: { id: { type: "integer", minimum: 1 } },
    },
    response: {
      200: {
        type: "object",
        required: ["id", "nombre"],
        properties: { id: { type: "integer" }, nombre: { type: "string" } },
      },
    },
  },
}, async (request) => {
  // Fastify valida params antes de invocar este handler.
  return { id: request.params.id, nombre: "Cuaderno" };
});

await app.listen({ port: 3011, host: "127.0.0.1" });
```

```bash
node express-api/src/server.js
```

```bash
node fastify-api/src/server.js
```

> **Trampa común:** En Fastify, devolver un objeto desde un handler `async` **y además** llamar a `reply.send(...)` manualmente; Fastify lanzará una advertencia o error de doble respuesta. En handlers `async`, basta con hacer `return { ... }`.

#### Ejercicio verificable 4

Si envías `GET /productos/abc` tanto al servidor Express (`:3010`) como al servidor Fastify (`:3011`), ¿qué código HTTP devuelven ambos y en cuál de los dos el handler de la ruta nunca llega a ejecutarse?

<details>
<summary>Ver solución comentada</summary>

Ambos responden **`400 Bad Request`**. En Express, el handler **sí se ejecuta** y tu código manual (`if (!Number.isInteger(id) || id < 1)`) devuelve el `400`. En Fastify, el handler **nunca llega a invocarse** porque Ajv valida el JSON Schema de `params` en la fase previa (`preValidation`) y rechaza `"abc"` automáticamente.

</details>

**Respuesta esperada:** Ambos devuelven `400 Bad Request`; en Fastify el handler nunca se ejecuta porque el JSON Schema rechaza `id: "abc"` antes de invocar la función de ruta.

</details>

### Tema 5: WebSocket — comunicación en tiempo real bidireccional · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Explicar cuándo usar WebSocket (`ws://` / `wss://`) frente a peticiones HTTP tradicionales (*polling*) para actualizaciones en tiempo real.
- Implementar un servidor y un cliente WebSocket con la librería `ws` enviando eventos JSON del servidor al cliente sin solicitud previa.
- Limpiar temporizadores y recursos asociados a cada conexión en el evento `"close"` para evitar fugas de memoria y errores al escribir en sockets cerrados.

> **Problema real:** Un panel de seguimiento de repartidores consulta `GET /posicion` cada segundo desde 2 000 navegadores, saturando el servidor con cabeceras HTTP repetidas; al migrar a WebSocket, olvidan hacer `clearInterval(timer)` en `socket.on("close")`, dejando miles de intervalos activos escribiendo en sockets muertos.

> **Modelo mental:** HTTP es un intercambio de cartas donde el servidor solo puede contestar si el cliente pregunta; WebSocket inicia con un *upgrade* HTTP y deja abierta una línea telefónica bidireccional persistente (`full-duplex`) donde cualquiera de los dos puede hablar en cualquier momento.

#### CÓMO FUNCIONA

`WebSocketServer` escucha conexiones en `ws://localhost:3001`. Cada cliente que se conecta dispara el evento `"connection"` con su propio `socket`: el servidor inicia un `setInterval` que empuja coordenadas JSON con `socket.send(...)` cada 2 segundos, y al desconectarse el cliente el evento `"close"` detiene el temporizador con `clearInterval(timer)`.

#### Glosario del tema

- **WebSocket (`ws://` / `wss://`)**
  - **Definición técnica:** Protocolo de comunicación bidireccional *full-duplex* sobre una única conexión TCP persistente iniciada mediante una cabecera HTTP `Upgrade: websocket`.
  - **En palabras sencillas:** Un canal abierto en ambos sentidos para enviar datos al instante en tiempo real (chats, rastreo GPS, precios en vivo).
  - **Ejemplo:** `socket.send(JSON.stringify({ guia: "RF-4471", lat }))` desde el servidor hacia el cliente conectado.
  - **Error típico:** Usar `ws://` sin cifrar en producción; en aplicaciones desplegadas con HTTPS el navegador exige `wss://` (WebSocket sobre TLS).
- **Heartbeat (ping / pong)**
  - **Definición técnica:** Mecanismo de tramas de control periódicas para detectar conexiones TCP caídas silenciosamente (por ejemplo, un repartidor que entra a un túnel sin señal).
  - **En palabras sencillas:** Preguntar "¿sigues ahí?" cada cierto tiempo para cerrar conexiones fantasma.
  - **Ejemplo:** Enviar `socket.ping()` periódicamente y terminar el socket si no responde `pong`.
  - **Error típico:** Confiar únicamente en el evento `"close"` para detectar desconexiones móviles; si el dispositivo pierde red abruptamente sin enviar paquete TCP FIN, el servidor puede tardar minutos en enterarse sin *heartbeat*.
- **Limpieza en `"close"`**
  - **Definición técnica:** Liberación obligatoria de intervalos, suscripciones a buses de eventos y referencias en mapas de sesiones al cerrarse un WebSocket.
  - **En palabras sencillas:** Apagar las luces y cancelar cualquier reloj cuando un cliente cuelga la llamada.
  - **Ejemplo:** `socket.on("close", () => clearInterval(timer));`.
  - **Error típico:** Olvidar `clearInterval(timer)`, lo que retiene el `socket` en memoria indefinidamente y provoca errores al intentar enviar sobre un socket cerrado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```bash
mkdir ejemplo-websocket-entregas
cd ejemplo-websocket-entregas
npm init -y
npm pkg set type=module
npm install ws
```

```js
import { WebSocketServer } from "ws";

const wss = new WebSocketServer({ port: 3001 });

wss.on("connection", (socket) => {
  console.log("Repartidor conectado");
  // El servidor EMPUJA una posición nueva cada 2 segundos, sin que el cliente la pida.
  let lat = 4.60;
  const timer = setInterval(() => {
    lat += 0.001;
    socket.send(JSON.stringify({ guia: "RF-4471", lat }));
  }, 2000);
  socket.on("close", () => clearInterval(timer));
});
console.log("WebSocket en ws://localhost:3001");
```

```js
import WebSocket from "ws";

const socket = new WebSocket("ws://localhost:3001");
socket.on("message", (data) => console.log("Posición recibida:", data.toString()));
```

```bash
node server.js
```

```bash
node cliente.js
```

> **Trampa común:** No validar `socket.readyState === WebSocket.OPEN` antes de llamar `socket.send(...)` en difusiones (*broadcast*) a múltiples clientes, o no validar el tamaño y formato JSON de mensajes entrantes del cliente (`maxPayload`), dejando el servidor expuesto a desconexiones bruscas o saturación de memoria.

#### Ejercicio verificable 5

En `server.js`, si se conectan 3 clientes y 2 de ellos se desconectan después de 5 segundos, ¿qué evita que el servidor siga ejecutando los `setInterval` de esos 2 clientes y qué pasaría si eliminaras la línea `socket.on("close", () => clearInterval(timer))`?

<details>
<summary>Ver solución comentada</summary>

El listener `socket.on("close", () => clearInterval(timer))` detiene exactamente el temporizador asociado a cada socket cerrado. Si eliminaras esa línea, los dos intervalos seguirían ejecutándose indefinidamente cada 2 segundos sobre sockets cerrados, manteniendo vivas sus referencias en memoria (*memory leak*) y desperdiciando CPU.

</details>

**Respuesta esperada:** `socket.on("close", () => clearInterval(timer))` cancela el temporizador de cada cliente desconectado; sin esa línea quedarían intervalos huérfanos filtrando memoria y CPU por cada cliente que se desconecte.

</details>

### Tema 6: Subida de archivos — multipart y validación segura · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Procesar peticiones `multipart/form-data` en Express usando `multer` con límites estrictos de tamaño (`limits.fileSize`).
- Generar nombres de archivo seguros del lado del servidor (`randomUUID()`) en lugar de confiar en `file.originalname` para prevenir *path traversal*.
- Distinguir entre filtrar la cabecera MIME declarada (`fileFilter`) y validar el contenido binario real (*magic bytes*) en entornos de producción.

> **Problema real:** Un usuario sube un archivo llamado `../../src/server.js` o un ejecutable de 400 MB disfrazado con extensión `.jpg`; si el backend guarda el archivo usando `file.originalname` sin límite de tamaño ni validación de tipo, el atacante sobrescribe archivos del servidor o llena el disco completo.

> **Modelo mental:** Todo archivo subido por un cliente es entrada hostil en formato binario: nunca confíes en su nombre original, acota siempre su tamaño en bytes, almacénalo fuera de rutas ejecutables con un UUID generado por ti y verifica su tipo real antes de servirlo o procesarlo.

#### CÓMO FUNCIONA

`multer` parsea el stream `multipart/form-data` buscando el campo `"foto"`. Antes de aceptar el archivo, `fileFilter` comprueba que el MIME declarado esté en la lista blanca (`image/jpeg` o `image/png`), `limits.fileSize` corta cualquier subida mayor a 2 MB, y `diskStorage.filename` construye un nombre limpio `${randomUUID()}${extension}`. Si ocurre un error de tamaño o tipo, cae al middleware de errores que devuelve `400`.

#### Glosario del tema

- **`multipart/form-data`**
  - **Definición técnica:** Formato de codificación HTTP que divide el cuerpo de la petición en múltiples partes delimitadas por un *boundary*, permitiendo enviar archivos binarios y campos de texto en la misma solicitud.
  - **En palabras sencillas:** El formato de sobre dividido en compartimentos que usan los formularios web y `curl -F` para subir archivos.
  - **Ejemplo:** `curl -F "foto=@una-foto.jpg" http://localhost:3000/entregas/RF-4471/evidencia`.
  - **Error típico:** Intentar leer un archivo subido con `express.json()`; `express.json()` ignora `multipart/form-data` y necesita un parser dedicado como `multer` o `busboy`.
- **Path Traversal**
  - **Definición técnica:** Vulnerabilidad de seguridad en la que un atacante incluye secuencias como `../` en un nombre de archivo controlado por el usuario para escribir o leer fuera del directorio permitido.
  - **En palabras sencillas:** Usar `../../` en el nombre del archivo para escaparse de la carpeta `uploads/` y sobreescribir archivos críticos del servidor.
  - **Ejemplo:** Reemplazar `file.originalname` por `` `${randomUUID()}${extensionesPermitidas[file.mimetype]}` `` elimina por completo el vector.
  - **Error típico:** Guardar `path.join("uploads", file.originalname)` sin sanear ni renombrar.
- **Magic bytes (firma de archivo)**
  - **Definición técnica:** Secuencia fija de bytes iniciales en el contenido binario de un archivo que identifica su formato real (p. ej. `FF D8 FF` para JPEG, `89 50 4E 47` para PNG), independiente de la extensión o cabecera `Content-Type`.
  - **En palabras sencillas:** La huella digital real dentro del archivo, porque cualquiera puede renombrar `virus.sh` a `foto.jpg` y declarar `image/jpeg`.
  - **Ejemplo:** Tras `fileFilter`, en producción se inspeccionan los primeros bytes (con `file-type` o re-codificando la imagen con `sharp`) antes de aceptarla definitivamente.
  - **Error típico:** Creer que `file.mimetype` en `fileFilter` garantiza que el contenido del archivo sea realmente una imagen válida.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```bash
mkdir ejemplo-subida-segura
cd ejemplo-subida-segura
npm init -y
npm pkg set type=module
npm install express multer
mkdir -p uploads
```

```js
import { randomUUID } from "node:crypto";
import express from "express";
import multer from "multer";

const app = express();
const extensionesPermitidas = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
};

const upload = multer({
  storage: multer.diskStorage({
    destination: "uploads/",
    filename: (_req, file, cb) => {
      // El cliente no controla el nombre ni la ruta de destino.
      cb(null, `${randomUUID()}${extensionesPermitidas[file.mimetype]}`);
    },
  }),
  limits: { fileSize: 2 * 1024 * 1024 }, // máximo 2 MB
  fileFilter: (_req, file, cb) => {
    // Es un filtro del MIME declarado, no una inspección del contenido real.
    if (!extensionesPermitidas[file.mimetype]) {
      return cb(new Error("Solo JPEG o PNG"));
    }
    cb(null, true);
  },
});

app.post("/entregas/:guia/evidencia", upload.single("foto"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "foto es obligatoria" });
  res.json({ guardado: req.file.filename, guia: req.params.guia });
});

app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError || err.message === "Solo JPEG o PNG") {
    return res.status(400).json({ error: err.message });
  }
  console.error(err);
  res.status(500).json({ error: "Error interno" });
});

app.listen(3000, () => console.log("API en http://localhost:3000"));
```

```bash
node server.js
```

```bash
curl -F "foto=@una-foto.jpg" http://localhost:3000/entregas/RF-4471/evidencia
```

```bash
curl -F "foto=@falso.txt;type=text/plain" http://localhost:3000/entregas/RF-4471/evidencia
```

> **Trampa común:** Usar `multer.memoryStorage()` para archivos grandes sin límites estrictos: cada subida concurrente se carga entera en el *heap* de Node.js, agotando la RAM del proceso con apenas unas cuantas peticiones simultáneas.

#### Ejercicio verificable 6

Al ejecutar `curl -F "foto=@falso.txt;type=text/plain" http://localhost:3000/entregas/RF-4471/evidencia`, ¿qué código de estado devuelve el servidor, qué mensaje JSON entrega y por qué NO queda ningún archivo guardado dentro de `uploads/`?

<details>
<summary>Ver solución comentada</summary>

`fileFilter` se ejecuta **antes** de escribir el archivo en `diskStorage`. Como `file.mimetype` es `"text/plain"` (no está en `extensionesPermitidas`), invoca `cb(new Error("Solo JPEG o PNG"))`, abortando el guardado en `uploads/`. El error salta al middleware de errores de 4 parámetros, que responde `400 Bad Request` con `{"error":"Solo JPEG o PNG"}`.

</details>

**Respuesta esperada:** Responde `400 Bad Request` con `{"error":"Solo JPEG o PNG"}` y no se guarda nada en `uploads/` porque `fileFilter` rechaza el archivo antes de escribirlo en disco.

</details>

#### Proyecto 4: API operativa de entregas

Comprueba el flujo completo del proyecto integrando validación de entradas, manejo de archivos adjuntos (`multipart/form-data`) rechazando tipos no permitidos y respuestas estructuradas de error `RFC 9457`:

```bash
curl -i -F "foto=@una-foto.jpg" http://localhost:3000/entregas/RF-4471/evidencia
curl -i -F "foto=@falso.txt;type=text/plain" http://localhost:3000/entregas/RF-4471/evidencia
```

La primera petición debe responder `201 Created`; la segunda `415 Unsupported Media Type` o `400 Bad Request` sin guardar archivos huérfanos en disco.

> **Hacia dónde vamos:** En el [Módulo 5: Bases de datos](/curso/node/5) continuarás dentro de tu misma carpeta viva `~/labs/node/aurora-node` (sin empezar en carpetas desconectadas) para avanzar hacia **Bases de datos — drivers y ORMs**.
