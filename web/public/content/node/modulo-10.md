# Módulo 10: Seguridad en Node

> **De dónde venimos:** En el [Módulo 9: Observabilidad](/curso/node/9) cerraste *Práctica verificable de Observabilidad*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/node/aurora-node` (proyecto **API operativa de entregas Tienda Aurora (aurora-node)**) para dar el siguiente paso lógico: **Seguridad en Node**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/node/aurora-node`.

## Aprende construyendo

### Tema 1: Cabeceras seguras con helmet · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Configurar cabeceras de seguridad HTTP estándar en Express mediante `helmet`.
- Personalizar una política `Content-Security-Policy` restrictiva para reducir la superficie de ataques XSS e inyección de recursos.
- Verificar en terminal con `curl -i` las cabeceras efectivamente emitidas por la API (y la eliminación de `X-Powered-By`).

> **Problema real:** Una aplicación Express por defecto expone `X-Powered-By: Express` y omite cabeceras de defensa en navegador (`Content-Security-Policy`, `X-Content-Type-Options`, `X-Frame-Options`), facilitando clickjacking, MIME sniffing y ejecución de scripts inyectados.

> **Modelo mental:** `helmet` es un conjunto de middlewares de defensa en profundidad que instruyen al navegador sobre qué puede ejecutar, embeber o inferir de tus respuestas HTTP; no reemplaza la validación en servidor, pero corta vectores enteros de explotación en el cliente.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  Client[Cliente / Navegador] --> Express[Express App]
  Express --> Helmet["app.use(helmet(...))"]
  Helmet --> Headers["Quita X-Powered-By + añade CSP, nosniff, HSTS"]
  Headers --> Response[Respuesta HTTP endurecida]
```

1. **Interceptación temprana en Express:** Registrar `app.use(helmet(...))` antes de tus rutas hace que cada respuesta saliente pase por el filtro de seguridad de forma uniforme, sin depender de que cada controlador recuerde fijar cabeceras.
2. **Reducción de superficie de ataque:** `helmet` elimina `X-Powered-By` (evitando anunciar la tecnología exacta) y añade `Content-Security-Policy` (limita orígenes de scripts), `X-Content-Type-Options: nosniff` (frena *MIME sniffing*) y `Strict-Transport-Security` (fuerza HTTPS).
3. **Efecto en el navegador:** El navegador recibe una respuesta endurecida y bloquea automáticamente scripts inyectados o degradaciones de protocolo antes de que se ejecuten en el cliente.

#### Glosario del tema

- **Content-Security-Policy (CSP)**
  - **Definición técnica:** Cabecera HTTP que define una lista blanca de orígenes permitidos para scripts, estilos, objetos y marcos ejecutables por el navegador.
  - **En palabras sencillas:** Reglas que le dicen al navegador "no ejecutes ningún script ni plugin que no venga de donde yo autoricé".
  - **Ejemplo:** `defaultSrc: ["'self'"], scriptSrc: ["'none'"], objectSrc: ["'none'"]` para una API JSON que no debe ejecutar scripts.
  - **Error típico:** Añadir `'unsafe-inline'` y `'unsafe-eval'` para "quitar errores rápido", anulando gran parte de la protección contra XSS.

- **MIME Sniffing (`X-Content-Type-Options: nosniff`)**
  - **Definición técnica:** Comportamiento de navegadores que intentan adivinar el tipo real de un archivo ignorando `Content-Type`; la cabecera `nosniff` lo desactiva.
  - **En palabras sencillas:** Evitar que el navegador trate un archivo subido como texto o imagen cual si fuera código JavaScript ejecutable.
  - **Ejemplo:** `helmet()` añade automáticamente `X-Content-Type-Options: nosniff` en todas las respuestas.
  - **Error típico:** Desactivar cabeceras de `helmet` globalmente sin documentar qué vector se reabre.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```bash
mkdir practica-cabeceras
cd practica-cabeceras
npm init -y
npm install express helmet
npm pkg set type=module scripts.start="node src/server.js"
mkdir src
```

```js
import express from "express";
import helmet from "helmet";

const app = express();
app.use(helmet());

app.get("/", (_req, res) => {
  res.json({ estado: "disponible" });
});

app.listen(3000, () => {
  console.log("API de cabeceras en http://127.0.0.1:3000");
});
```

```bash
curl -i http://127.0.0.1:3000/
```

```js
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'none'"],
      objectSrc: ["'none'"]
    }
  }
}));
```

> **Trampa común:** Registrar `app.use(helmet())` después de definir las rutas o solo en un router parcial. Si un middleware de seguridad se monta tarde, las rutas anteriores responden sin cabeceras endurecidas y siguen exponiendo `X-Powered-By: Express`.

#### Ejercicio verificable 1
Al inspeccionar `curl -i http://127.0.0.1:3000/` con la configuración personalizada de `helmet`, ¿qué cabecera desaparece respecto a un Express vacío y qué directiva exacta de `Content-Security-Policy` impide ejecutar scripts?

<details>
<summary>Ver solución comentada</summary>

Desaparece la cabecera `X-Powered-By: Express` (eliminada por `helmet` para no anunciar el framework). Además aparece `Content-Security-Policy` conteniendo `script-src 'none'` (junto a `default-src 'self'` y `object-src 'none'`), bloqueando la ejecución de scripts en caso de que la respuesta llegue a interpretarse en un navegador.

</details>

**Respuesta esperada:** Desaparece `X-Powered-By` y la cabecera `Content-Security-Policy` incluye `script-src 'none'`.

</details>

### Tema 2: Rate limiting · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Proteger rutas sensibles (como `/acceso` o login) contra fuerza bruta y abuso de ráfagas mediante `express-rate-limit`.
- Configurar ventanas de tiempo (`windowMs`), cupos (`limit`) y cabeceras estándar (`RateLimit-*`) diferenciando rutas protegidas de rutas públicas.
- Verificar el rechazo `429 Too Many Requests` y las cabeceras de cupo restante con `curl -i`.

> **Problema real:** Un atacante lanza miles de intentos de contraseña por segundo contra `/acceso` o inunda un endpoint costoso hasta agotar conexiones a base de datos y dejar fuera de servicio a los usuarios legítimos.

> **Modelo mental:** El *rate limiting* impone un presupuesto de peticiones por cliente y ventana de tiempo antes de llegar a la lógica costosa; las rutas de autenticación llevan límites mucho más estrictos que los endpoints de lectura pública, y en despliegues con varias réplicas el contador debe vivir en un store compartido como Redis.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  Req[POST /acceso] --> Limiter{"Peticiones en 30s <= 3"}
  Limiter -->|sí| Handler["204 No Content + RateLimit-Remaining"]
  Limiter -->|no| Reject["429 Too Many Requests + Retry-After"]
```

1. **Conteo por ventana de tiempo:** Cada petición a `POST /acceso` consulta el contador del cliente para la ventana de 30 segundos y evalúa si sigue dentro del cupo máximo de 3 intentos.
2. **Paso normal con transparencia:** Mientras no supere el límite, el middleware deja pasar la petición al controlador (`204 No Content`) y añade la cabecera `RateLimit-Remaining` para que clientes legítimos sepan cuánta cuota les queda.
3. **Freno contra fuerza bruta:** En la cuarta petición dentro de la misma ventana, el limitador corta antes de ejecutar la lógica costosa y responde `429 Too Many Requests` junto con `Retry-After`, protegiendo CPU y credenciales frente a ataques automatizados.

#### Glosario del tema

- **Ventana de tasa (`windowMs` y `limit`)**
  - **Definición técnica:** Parámetros que acotan cuántas solicitudes (`limit`) puede realizar una misma clave (por defecto la IP) dentro de un intervalo en milisegundos (`windowMs`).
  - **En palabras sencillas:** Cuántas veces te dejo tocar la puerta cada 30 segundos antes de pedirte que esperes.
  - **Ejemplo:** `windowMs: 30_000, limit: 3` permite 3 intentos en 30 segundos y responde `429` al cuarto.
  - **Error típico:** Aplicar el mismo límite laxo a `/auth/login` que a `/publico`, dejando abierta la puerta a ataques de fuerza bruta.

- **Proxy de confianza (`trust proxy`)**
  - **Definición técnica:** Configuración de Express (`app.set("trust proxy", 1)`) necesaria cuando la API corre detrás de Nginx o un balanceador para que `req.ip` lea la IP real del cliente en lugar de la IP del proxy.
  - **En palabras sencillas:** Indicarle a Express cuántos proxies hay delante para no contar a todos los usuarios del mundo como si vinieran de la misma IP.
  - **Ejemplo:** Sin `trust proxy` detrás de Nginx, el primer usuario que dispare `429` bloquea a todos los demás usuarios simultáneamente.
  - **Error típico:** Activar `app.set("trust proxy", true)` indiscriminadamente cuando no hay proxy o sin restringir saltos, permitiendo que un atacante falsifique `X-Forwarded-For` y evada el rate limit.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```bash
mkdir practica-limite
cd practica-limite
npm init -y
npm install express express-rate-limit
npm pkg set type=module scripts.start="node src/server.js"
mkdir src
```

```js
import express from "express";
import rateLimit from "express-rate-limit";

const app = express();
const limiteAcceso = rateLimit({
  windowMs: 30_000,
  limit: 3,
  standardHeaders: true,
  legacyHeaders: false
});

app.post("/acceso", limiteAcceso, (_req, res) => {
  res.sendStatus(204);
});

app.get("/publico", (_req, res) => {
  res.json({ estado: "sin limite de esta ruta" });
});

app.listen(3000, () => {
  console.log("API con limite en http://127.0.0.1:3000");
});
```

```bash
curl -i -X POST http://127.0.0.1:3000/acceso
curl -i -X POST http://127.0.0.1:3000/acceso
curl -i -X POST http://127.0.0.1:3000/acceso
curl -i -X POST http://127.0.0.1:3000/acceso
```

> **Trampa común:** Usar el almacén en memoria por defecto de `express-rate-limit` cuando la API corre con 4 réplicas o workers en cluster. Cada réplica lleva su propio contador, multiplicando por 4 el límite real permitido; en producción distribuida debes conectar un store compartido (como Redis).

#### Ejercicio verificable 2
Al ejecutar los 4 `curl -i -X POST http://127.0.0.1:3000/acceso` seguidos, ¿qué códigos HTTP devuelven las tres primeras llamadas y la cuarta, y qué ocurre si inmediatamente después haces `GET /publico`?

<details>
<summary>Ver solución comentada</summary>

Las tres primeras llamadas devuelven `204 No Content` decrementando la cabecera de cupo restante; la cuarta supera `limit: 3` dentro de la ventana de 30 s y devuelve `429 Too Many Requests`. Inmediatamente después, `GET /publico` responde `200 OK` porque `limiteAcceso` se aplicó únicamente como middleware de la ruta `/acceso`.

</details>

**Respuesta esperada:** Las 3 primeras responden `204`, la 4.ª responde `429 Too Many Requests`, y `GET /publico` sigue respondiendo `200` porque no tiene ese middleware aplicado.

</details>

### Tema 3: Inyección SQL y sanitización contra XSS · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Prevenir inyección SQL combinando validación estricta de formato con consultas parametrizadas (`$1`) en PostgreSQL (`pg`).
- Escapar texto controlado por el usuario antes de renderizarlo en contexto HTML con `escape-html` para neutralizar XSS.
- Distinguir la validación de entrada (regla de dominio) de la codificación contextual de salida (SQL vs HTML).

> **Problema real:** Concatenar parámetros del usuario dentro de una cadena SQL permite exfiltrar o borrar tablas enteras con una sola petición, e insertar texto de usuario sin escapar en una plantilla HTML permite ejecutar JavaScript arbitrario en el navegador de las víctimas (XSS).

> **Modelo mental:** Nunca mezcles datos con código: en SQL el driver separa el texto de la consulta (`$1`) de los valores (`[codigo]`), y en HTML el escapado convierte caracteres con significado sintáctico (`<`, `>`, `"`, `&`) en entidades literales inofensivas justo en la frontera de salida.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  Input[Entrada del cliente] --> Validate{"Formato /^RF-\\d+$/"}
  Validate -->|inválido| Reject[Lanzar error de validación]
  Validate -->|válido| SQL["pool.query('... = $1', [codigo])"]
  Text[Texto de usuario para HTML] --> Escape["escapeHtml(texto)"]
  Escape --> SafeHtml[Texto literal sin ejecución de scripts]
```

1. **Validación estricta y consultas parametrizadas (SQLi):** La entrada del cliente se valida primero contra `/^RF-\d+$/` (rechazando formatos inesperados) y luego se pasa como parámetro `$1` en `pool.query`, logrando que PostgreSQL trate el valor siempre como dato y jamás como sintaxis SQL ejecutable.
2. **Escape contextual de salida (XSS):** Cuando un texto suministrado por el usuario va a renderizarse dentro de HTML, `escapeHtml(texto)` transforma caracteres especiales (`<`, `>`, `&`, `"`) en entidades inocuas.
3. **Resultado en el cliente:** El navegador muestra el texto literal en pantalla sin interpretar etiquetas `<script>` ni atributos de eventos maliciosos.

#### Glosario del tema

- **Consulta parametrizada (Prepared / Parameterized query)**
  - **Definición técnica:** Invocación SQL donde la estructura de la sentencia y los valores de usuario viajan separados (`$1`, `$2`), de modo que el motor nunca interpreta los datos como sintaxis SQL.
  - **En palabras sencillas:** Dejar huecos numerados en la consulta y pasar los datos aparte para que un usuario nunca pueda alterar el comando SQL.
  - **Ejemplo:** `pool.query("SELECT id, codigo FROM paquetes WHERE codigo = $1", [codigo])`.
  - **Error típico:** Usar template literals de JavaScript (`SELECT ... WHERE codigo = '${codigo}'`) creyendo que con validar comillas simples basta.

- **Cross-Site Scripting (XSS) y Escapado HTML**
  - **Definición técnica:** Vulnerabilidad que permite inyectar y ejecutar scripts en el navegador de otro usuario; se mitiga codificando los caracteres especiales según el contexto de salida (`&lt;`, `&gt;`, `&quot;`, `&#39;`, `&amp;`).
  - **En palabras sencillas:** Convertir `<script>` o `<img onerror=...>` en texto visible inofensivo para que el navegador no lo ejecute como código.
  - **Ejemplo:** `escapeHtml('<img src=x onerror="alert(1)">')` devuelve `&lt;img src=x onerror=&quot;alert(1)&quot;&gt;`.
  - **Error típico:** Escapar HTML antes de guardar en base de datos en lugar de hacerlo al renderizar; eso corrompe los datos para otros consumidores (JSON, CSV, móvil) y puede provocar doble escapado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```bash
mkdir practica-datos-salida
cd practica-datos-salida
npm init -y
npm install pg escape-html
npm pkg set type=module scripts.start="node src/main.js"
mkdir src
```

```js
export async function buscarPorCodigo(pool, codigo) {
  if (typeof codigo !== "string" || !/^RF-\d+$/.test(codigo)) {
    throw new Error("El codigo debe tener el formato RF-<numero>");
  }

  return pool.query(
    "SELECT id, codigo FROM paquetes WHERE codigo = $1",
    [codigo]
  );
}
```

```js
import escapeHtml from "escape-html";

export function paraTextoHtml(texto) {
  return escapeHtml(texto);
}
```

```js
import { buscarPorCodigo } from "./consultas.js";
import { paraTextoHtml } from "./salida.js";

const poolDePrueba = {
  async query(text, values) {
    console.log(JSON.stringify({ text, values }));
    return { rows: [] };
  }
};

await buscarPorCodigo(poolDePrueba, "RF-42");
console.log(paraTextoHtml('<img src=x onerror="alert(1)">'));

try {
  await buscarPorCodigo(poolDePrueba, "RF-x");
} catch (error) {
  console.log(`Entrada rechazada: ${error.message}`);
}
```

> **Trampa común:** Pensar que las consultas parametrizadas protegen también nombres de columnas o tablas dinámicas en `ORDER BY ${columna}`. Los parámetros `$1` solo sirven para valores; cualquier identificador dinámico (`ORDER BY`, nombres de columna) debe pasar por una lista blanca estricta de valores permitidos.

#### Ejercicio verificable 3
Al ejecutar `npm start` en `practica-datos-salida`, ¿qué imprime `paraTextoHtml('<img src=x onerror="alert(1)">')` y por qué `buscarPorCodigo(poolDePrueba, "RF-x")` nunca llega a invocar `pool.query`?

<details>
<summary>Ver solución comentada</summary>

`paraTextoHtml` imprime `&lt;img src=x onerror=&quot;alert(1)&quot;&gt;`, neutralizando las etiquetas y comillas para que el navegador las muestre como texto literal. Por su parte, `buscarPorCodigo` valida primero `/^RF-\d+$/`; como `"RF-x"` no cumple el patrón, lanza el error antes de tocar el pool de base de datos.

</details>

**Respuesta esperada:** Imprime `&lt;img src=x onerror=&quot;alert(1)&quot;&gt;` y `"RF-x"` es rechazada por la validación `/^RF-\d+$/` antes de ejecutar `pool.query`.

</details>

### Tema 4: OWASP API Security Top 10 y auditoría de dependencias · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Detectar y prevenir fallos de autorización a nivel de objeto (API1: BOLA) mediante verificaciones de propiedad y pruebas negativas.
- Evitar exposición excesiva de propiedades internas (API3) usando DTOs de salida explícitos (`vistaEntrega`).
- Evaluar controles clave de OWASP API Security Top 10 y auditar dependencias con `npm audit`.

> **Problema real:** Una API autentica correctamente el JWT del usuario, pero al consultar `GET /entregas/E-1` olvida comprobar si `E-1` pertenece a ese usuario (BOLA) y además serializa toda la fila de la base de datos incluyendo campos internos o metadatos sensibles.

> **Modelo mental:** Autenticación responde "¿quién eres?", pero autorización por objeto responde "¿tienes permiso sobre ESTE registro concreto?". Combina comprobación explícita de ownership, proyección de salida (DTO) y revisión periódica de amenazas OWASP y dependencias con `npm audit`.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  Req[Actor autenticado + ID entrega] --> BOLA{"actor.id === entrega.propietarioId"}
  BOLA -->|no| Deny[403 / Denegar acceso]
  BOLA -->|sí| DTO["vistaEntrega(entrega): solo id y codigo"]
  DTO --> Res[Respuesta segura sin campos internos]
```

1. **Defensa contra BOLA (autorización a nivel de objeto):** Que un actor tenga un token válido no basta; antes de exponer la entrega solicitada, el backend comprueba que `actor.id === entrega.propietarioId` y responde `403` si intenta leer un recurso ajeno cambiando el ID en la URL.
2. **Proyección explícita con DTO:** Superada la comprobación de pertenencia, `vistaEntrega(entrega)` construye una salida con solo `id` y `codigo` en lugar de serializar el objeto crudo de la base de datos.
3. **Prevención de fuga de propiedades:** Este filtro impide que campos internos (costos, notas privadas, hashes o metadatos de auditoría) se filtren accidentalmente en la respuesta JSON.

#### Glosario del tema

- **BOLA (Broken Object Level Authorization — OWASP API1)**
  - **Definición técnica:** Vulnerabilidad donde un endpoint recibe un identificador de recurso y no verifica que el actor autenticado tenga autorización sobre ese objeto específico.
  - **En palabras sencillas:** Poder ver o modificar los pedidos de otro usuario simplemente cambiando el ID en la URL.
  - **Ejemplo:** `puedeConsultar({ id: "cliente-2" }, { id: "E-1", propietarioId: "cliente-1" })` devuelve `false`.
  - **Error típico:** Comprobar solo que el usuario tiene un JWT válido sin filtrar la consulta o validar el `propietarioId` del recurso.

- **DTO de salida (Data Transfer Object)**
  - **Definición técnica:** Función o estructura que proyecta explícitamente los campos públicos permitidos de una entidad antes de serializarla en la respuesta HTTP.
  - **En palabras sencillas:** Elegir a mano exactamente qué campos viajan en el JSON de respuesta en vez de devolver el objeto entero de la base de datos.
  - **Ejemplo:** `export function vistaEntrega(entrega) { return { id: entrega.id, codigo: entrega.codigo }; }`.
  - **Error típico:** Devolver `res.json(usuario)` o `res.json(entrega)` directamente desde el ORM, filtrando `passwordHash`, flags internos o costos privados.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```bash
mkdir practica-owasp-auditoria
cd practica-owasp-auditoria
npm init -y
npm install express
npm pkg set type=module scripts.test="node --test"
mkdir src test
```

```js
export function puedeConsultar(actor, entrega) {
  return Boolean(
    actor && entrega && actor.id === entrega.propietarioId
  );
}
```

```js
import test from "node:test";
import assert from "node:assert/strict";
import { puedeConsultar } from "../src/autorizacion.js";

const entrega = { id: "E-1", propietarioId: "cliente-1" };

test("permite al propietario", () => {
  assert.equal(puedeConsultar({ id: "cliente-1" }, entrega), true);
});

test("deniega a otra identidad", () => {
  assert.equal(puedeConsultar({ id: "cliente-2" }, entrega), false);
});

test("deniega cuando falta el actor", () => {
  assert.equal(puedeConsultar(null, entrega), false);
});
```

```md
# Revisión OWASP de una API de entregas

| Categoría | Pregunta concreta | Evidencia | Control o pendiente |
| --- | --- | --- | --- |
| API1 BOLA | ¿Otra identidad puede consultar E-1? | Prueba negativa de propietario | Comparar actor y propietario en cada consulta |
| API3 Propiedades de objeto | ¿La respuesta incluye campos internos? | Enumerar campos de una respuesta real | Definir un DTO de salida |
| API4 Consumo de recursos | ¿Existen límites de tasa, tamaño y tiempo? | Registrar configuración y prueba acotada | Completar límites ausentes |
| API7 SSRF | ¿El servidor obtiene URL aportadas por clientes? | Revisar llamadas salientes | Lista permitida y controles de red si aplica |
```

```bash
npm audit
npm audit --json > audit.json
codigo=$?
printf 'npm audit terminó con código %s\n' "$codigo"
```

```js
export function vistaEntrega(entrega) {
  return { id: entrega.id, codigo: entrega.codigo };
}
```

> **Trampa común:** Escribir pruebas solo para el "camino feliz" (el propietario consulta su propia entrega). Un fallo BOLA únicamente sale a la luz cuando incluyes pruebas negativas donde otra identidad válida (`cliente-2`) o un actor ausente (`null`) intentan acceder al recurso y reciben rechazo.

#### Ejercicio verificable 4
Si `entrega` en base de datos tiene `{ id: "E-1", codigo: "RF-9", propietarioId: "cliente-1", costoInterno: 3500 }`, ¿qué riesgo de OWASP API Security Top 10 mitiga `puedeConsultar` y cuál mitiga `vistaEntrega`?

<details>
<summary>Ver solución comentada</summary>

`puedeConsultar` mitiga **API1: BOLA (Broken Object Level Authorization)** asegurando que solo `"cliente-1"` pueda acceder a `"E-1"`. `vistaEntrega` mitiga **API3: Broken Object Property Level Authorization** al proyectar únicamente `{ id, codigo }` y excluir `costoInterno` y `propietarioId` de la respuesta.

</details>

**Respuesta esperada:** `puedeConsultar` mitiga API1 (BOLA) y `vistaEntrega` mitiga API3 (exposición excesiva de propiedades de objeto).

</details>

### Tema 5: CVE, CWE y npm audit en el pipeline · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Distinguir un identificador de vulnerabilidad concreta (**CVE**) de la categoría de debilidad de software (**CWE**).
- Parsear la salida JSON de `npm audit --json` con un script propio que aplique políticas de severidad por rama (`AUDIT_MIN_SEVERITY`).
- Integrar una puerta de auditoría automatizada en GitHub Actions con permisos mínimos (`contents: read`).

> **Problema real:** Un proyecto instala dependencias transitivas con vulnerabilidades conocidas de severidad `high` o `critical` y nadie se entera hasta un incidente, o bien el equipo ejecuta `npm audit fix --force` a ciegas rompiendo versiones mayores en producción.

> **Modelo mental:** Un **CVE** identifica el fallo específico en una versión de un paquete (por ejemplo en `lodash@4.17.20`), mientras que un **CWE** clasifica la causa raíz (como *Prototype Pollution*). Tu pipeline debe convertir `npm audit --json` en una compuerta objetiva por umbral de severidad en vez de depender de revisiones manuales.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  CI[GitHub Actions: npm ci] --> Audit["node auditar.js (npm audit --json)"]
  Audit --> Parse[Extraer paquete, severidad, CWE y aviso]
  Parse --> Gate{"¿Algún paquete >= AUDIT_MIN_SEVERITY?"}
  Gate -->|sí| Fail[process.exitCode = 1: bloquear pipeline]
  Gate -->|no| Pass[process.exitCode = 0: continuar]
```

1. **Instalación reproducible y escaneo estructurado:** En GitHub Actions, `npm ci` reconstruye exactamente el árbol de `package-lock.json` y `node auditar.js` ejecuta `npm audit --json` para obtener un reporte procesable por máquina.
2. **Enriquecimiento de hallazgos:** El script extrae paquete afectado, severidad, código CWE y enlace al aviso de seguridad para que el equipo entienda qué vulnerabilidad concreta existe y por qué importa.
3. **Puerta de calidad automatizada:** Si algún hallazgo iguala o supera `AUDIT_MIN_SEVERITY`, el proceso sale con `process.exitCode = 1` y bloquea el merge o despliegue; si todos quedan por debajo del umbral, sale con `0` y el pipeline continúa.

#### Glosario del tema

- **CVE (Common Vulnerabilities and Exposures)**
  - **Definición técnica:** Identificador público único (p. ej. `CVE-2021-23337`) asignado a una vulnerabilidad concreta divulgada en un producto o versión específica.
  - **En palabras sencillas:** La matrícula oficial de un fallo de seguridad concreto en una librería.
  - **Ejemplo:** Los avisos reportados al instalar `lodash@4.17.20` y correr `npm audit`.
  - **Error típico:** Ignorar avisos en dependencias transitivas pensando que solo importan las dependencias directas listadas en `package.json`.

- **CWE (Common Weakness Enumeration)**
  - **Definición técnica:** Catálogo estándar de clases de debilidades de software (como `CWE-1321` para Prototype Pollution o `CWE-89` para SQL Injection) que explica el patrón del fallo.
  - **En palabras sencillas:** El tipo de enfermedad o categoría del bug, más allá del paquete afectado.
  - **Ejemplo:** `aviso.cwe.join(", ")` impreso en `console.table(filas)` por `auditar.js`.
  - **Error típico:** Confundir CWE con CVE o usar `npm audit fix --force` sin leer breaking changes ni correr la suite de tests.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```bash
mkdir auditoria-pipeline
cd auditoria-pipeline
npm init -y
npm install lodash@4.17.20
```

```js
const { spawnSync } = require("node:child_process");

const NIVELES = ["low", "moderate", "high", "critical"];
const minimo = process.env.AUDIT_MIN_SEVERITY ?? "high";

if (!NIVELES.includes(minimo)) {
  console.error(`Umbral inválido: ${minimo}`);
  process.exit(2);
}

const UMBRAL = NIVELES.slice(NIVELES.indexOf(minimo));
const ejecutable = process.platform === "win32" ? "npm.cmd" : "npm";
const resultado = spawnSync(ejecutable, ["audit", "--json"], {
  encoding: "utf8",
  maxBuffer: 10 * 1024 * 1024
});

if (resultado.error) {
  console.error(`No se pudo ejecutar npm audit: ${resultado.error.message}`);
  process.exit(2);
}

if (resultado.status === null || ![0, 1].includes(resultado.status)) {
  console.error(`npm audit terminó con estado ${resultado.status}`);
  console.error(resultado.stderr || "Sin detalle adicional");
  process.exit(2);
}

const salida = resultado.stdout?.trim();
if (!salida) {
  console.error("npm audit no devolvió JSON");
  console.error(resultado.stderr || "Sin detalle adicional");
  process.exit(2);
}

let reporte;
try {
  reporte = JSON.parse(salida);
} catch (error) {
  console.error(`JSON inválido de npm audit: ${error.message}`);
  process.exit(2);
}

if (!reporte || typeof reporte !== "object" || Array.isArray(reporte)) {
  console.error("El reporte no es un objeto JSON");
  process.exit(2);
}

if (reporte.error) {
  console.error(`npm audit reportó un error: ${reporte.error.summary ?? "sin resumen"}`);
  process.exit(2);
}

const lista = reporte.vulnerabilities ?? {};
if (typeof lista !== "object" || Array.isArray(lista)) {
  console.error("vulnerabilities no tiene la forma esperada");
  process.exit(2);
}

const entradas = Object.entries(lista);
const filas = [];

for (const [paquete, info] of entradas) {
  const via = Array.isArray(info?.via) ? info.via : [];
  for (const aviso of via) {
    if (!aviso || typeof aviso !== "object") continue;
    filas.push({
      paquete,
      severidad: aviso.severity ?? info?.severity ?? "desconocida",
      cwe: Array.isArray(aviso.cwe) ? aviso.cwe.join(", ") : "no indicado",
      aviso: typeof aviso.url === "string"
        ? aviso.url.split("/").pop()
        : String(aviso.source ?? "sin identificador")
    });
  }
}

console.table(filas);
const graves = entradas
  .filter(([, info]) => UMBRAL.includes(info?.severity))
  .map(([paquete]) => paquete);

console.log(`Estado de npm audit: ${resultado.status}`);
console.log(`Umbral del pipeline: ${minimo}`);
console.log(`Paquetes en o sobre el umbral: ${graves.join(", ") || "ninguno"}`);
process.exitCode = graves.length > 0 ? 1 : 0;
```

```bash
node auditar.js
codigo=$?
printf 'código del pipeline local: %s\n' "$codigo"
```

```yaml
name: auditoria-dependencias
on: push
permissions:
  contents: read
jobs:
  audit:
    runs-on: ubuntu-latest
    env:
      AUDIT_MIN_SEVERITY: ${{ github.ref == 'refs/heads/main' && 'high' || 'critical' }}
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: node auditar.js
```

> **Trampa común:** Tratar cualquier código de salida distinto de `0` de `npm audit` como error de ejecución del comando. `npm audit` devuelve `0` cuando no hay vulnerabilidades y `1` cuando sí encuentra alguna, pero devuelve otros códigos (o JSON inválido) si falla la red o el registry; por eso `auditar.js` valida explícitamente `[0, 1]` y diferencia error técnico (exit `2`) de hallazgo sobre umbral (exit `1`).

#### Ejercicio verificable 5
En el workflow YAML del tema, ¿qué valor toma `AUDIT_MIN_SEVERITY` en un push a la rama `main` frente a una rama de feature, y qué código de salida devuelve `auditar.js` si `AUDIT_MIN_SEVERITY` recibe un valor inválido como `"super"`?

<details>
<summary>Ver solución comentada</summary>

En `refs/heads/main`, `AUDIT_MIN_SEVERITY` vale `'high'` (bloquea vulnerabilidades `high` y `critical`), mientras que en otras ramas vale `'critical'`. Si recibe `"super"`, `!NIVELES.includes(minimo)` falla de inmediato y el script termina con `process.exit(2)` indicando error de configuración del pipeline.

</details>

**Respuesta esperada:** En `main` el umbral es `'high'` y en otras ramas es `'critical'`; un valor inválido como `"super"` hace que `auditar.js` aborte con código de salida `2`.

</details>

### Tema 6: Modelo de permisos de Node: limitar archivos, procesos y workers · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Ejecutar scripts de Node.js bajo principio de mínimo privilegio activando `--permission` y otorgando rutas explícitas con `--allow-fs-read` y `--allow-fs-write`.
- Consultar permisos activos en tiempo de ejecución mediante `process.permission.has(...)`.
- Comprobar cómo Node bloquea accesos no autorizados al sistema de archivos y a `child_process` lanzando `ERR_ACCESS_DENIED`.

> **Problema real:** Por defecto, cualquier dependencia comprometida en `node_modules` que se ejecute dentro de tu proceso Node puede leer archivos sensibles del servidor (`/etc/hostname`, claves SSH, `.env`), escribir binarios o lanzar comandos arbitrarios con `child_process`.

> **Modelo mental:** El Permission Model de Node.js invierte la confianza por defecto: al arrancar con `--permission`, todo acceso al sistema de archivos, procesos hijos y workers queda denegado salvo lo que concedas explícitamente mediante flags de arranque (`--allow-fs-read`, `--allow-fs-write`, `--allow-child-process`, `--allow-worker`).

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    S["leer-envios.mjs<br/>+ dependencias"] -->|"leer datos/"| OK["permitido"]
    S -->|"leer /etc/hostname"| NO["ERR_ACCESS_DENIED"]
    S -->|"escribir datos/"| W{"¿--allow-fs-write?"}
    W -->|no| NO
    W -->|sí| OK
```

1. **Principio de mínimo privilegio en el runtime:** Al activar el modelo de permisos de Node, el proceso (`leer-envios.mjs` y todas sus dependencias) nace sin acceso al sistema de archivos salvo las rutas autorizadas explícitamente por bandera.
2. **Lectura acotada frente a intento indebido:** Leer dentro de `datos/` funciona porque coincide con `--allow-fs-read`, pero intentar leer `/etc/hostname` dispara inmediatamente `ERR_ACCESS_DENIED` antes de abrir el descriptor en el SO.
3. **Control separado de escritura:** Escribir en `datos/` vuelve a evaluarse contra `--allow-fs-write`; si no se concedió, Node bloquea la operación, conteniendo el impacto de una dependencia comprometida.

#### Glosario del tema

- **Principio de mínimo privilegio (`--permission`)**
  - **Definición técnica:** Modo de ejecución de Node.js que restringe el acceso a recursos del sistema operativo (FS, subprocesos, workers) a una lista blanca declarada en la línea de comandos.
  - **En palabras sencillas:** Darle al proceso Node únicamente la llave de las carpetas que necesita y cerrarle todas las demás puertas.
  - **Ejemplo:** `node --permission --allow-fs-read=./datos/ --allow-fs-read=./leer-envios.mjs leer-envios.mjs`.
  - **Error típico:** Conceder `--allow-fs-read=* --allow-fs-write=*` por comodidad, anulando por completo la contención del modelo de permisos.

- **`ERR_ACCESS_DENIED`**
  - **Definición técnica:** Código de error estándar lanzado por Node.js cuando el código (o una dependencia) intenta invocar una API restringida sin el permiso correspondiente.
  - **En palabras sencillas:** El bloqueo inmediato que salta cuando el script intenta leer o escribir fuera de su zona autorizada.
  - **Ejemplo:** `await readFile('/etc/hostname', 'utf8')` falla con `error.code === 'ERR_ACCESS_DENIED'`.
  - **Error típico:** Olvidar incluir el propio archivo de entrada o sus módulos en `--allow-fs-read`, impidiendo que el script siquiera arranque.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```js
import { readFile, writeFile } from 'node:fs/promises';

const contenido = await readFile('datos/envios.csv', 'utf8');
console.log(`leído: ${contenido.trim()}`);

try {
  await readFile('/etc/hostname', 'utf8');
  console.log('leyó /etc/hostname');
} catch (error) {
  console.log(`lectura fuera de datos/: ${error.code}`);
}

try {
  await writeFile('datos/reporte.txt', 'listo');
  console.log('escribió el reporte');
} catch (error) {
  console.log(`escritura: ${error.code}`);
}

console.log(`¿puede usar child_process?: ${process.permission.has('child')}`);
```

```bash
cd academia-labs/node/permisos
# 1) solo lectura de datos/ y del script
node --permission --allow-fs-read=./datos/ --allow-fs-read=./leer-envios.mjs leer-envios.mjs
# 2) además, escritura en datos/
node --permission --allow-fs-read=./datos/ --allow-fs-read=./leer-envios.mjs --allow-fs-write=./datos/ leer-envios.mjs
```

```text
leído: ENV-1,EN_RUTA
lectura fuera de datos/: ERR_ACCESS_DENIED
escritura: ERR_ACCESS_DENIED
¿puede usar child_process?: false
leído: ENV-1,EN_RUTA
lectura fuera de datos/: ERR_ACCESS_DENIED
escribió el reporte
¿puede usar child_process?: false
```

```text
Error: Access to this API has been restricted. Use --allow-fs-read to manage permissions.
  code: 'ERR_ACCESS_DENIED',
  permission: 'FileSystemRead',
  resource: 'datos/envios.csv'
```

```bash
mkdir laboratorio-seguridad-node
cd laboratorio-seguridad-node
npm init -y
npm install express helmet express-rate-limit escape-html
npm pkg set type=module scripts.start="node src/server.js"
mkdir src
```

> **Trampa común:** Creer que `--permission` sustituye el aislamiento de contenedores, usuarios no-root o firewalls. El modelo de permisos reduce el radio de impacto de código o dependencias dentro de Node.js, pero sigue siendo una capa complementaria junto a `USER node`, contenedores y controles de red.

#### Ejercicio verificable 6
En la primera ejecución de `leer-envios.mjs` (solo con `--allow-fs-read`), ¿qué resultado imprimen los tres accesos (`datos/envios.csv`, `/etc/hostname`, `datos/reporte.txt`) y `process.permission.has('child')`?

<details>
<summary>Ver solución comentada</summary>

- `datos/envios.csv` se lee correctamente (`leído: ENV-1,EN_RUTA`) porque `./datos/` está permitido para lectura.
- `/etc/hostname` falla con `ERR_ACCESS_DENIED` al estar fuera de las rutas concedidas.
- `datos/reporte.txt` falla con `ERR_ACCESS_DENIED` porque no se pasó `--allow-fs-write=./datos/`.
- `process.permission.has('child')` devuelve `false` porque `--allow-child-process` no fue otorgado.

</details>

**Respuesta esperada:** Lee `datos/envios.csv`, bloquea `/etc/hostname` y la escritura de `datos/reporte.txt` con `ERR_ACCESS_DENIED`, y reporta `false` para `child_process`.

</details>

> **Hacia dónde vamos:** En el [Módulo 11: Despliegue](/curso/node/11) continuarás dentro de tu misma carpeta viva `~/labs/node/aurora-node` (sin empezar en carpetas desconectadas) para avanzar hacia **Despliegue y contenedores**.
