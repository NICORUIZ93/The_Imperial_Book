# Módulo 10: Seguridad en Node

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Seguridad en Node**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Cabeceras seguras con helmet**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Seguridad en Node**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Node.js ejecuta JavaScript fuera del navegador sobre V8 y **libuv**, delegando I/O de red y disco de forma asíncrona no bloqueante. Su modelo brilla en aplicaciones intensivas en entrada/salida siempre que respetes el Event Loop, propagues errores en promesas/streams y gestiones correctamente la contrapresión (*backpressure*). En este módulo aplicas exactamente ese principio al trabajar con **Seguridad en Node**.

**Ficha conceptual (las 5 preguntas clave para Seguridad en Node):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Seguridad en Node** dentro de `node`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Seguridad en Node** en proyectos de node. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `node`. |
| **Por qué se aplica aquí** | Porque dominar **Seguridad en Node** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Seguridad en Node**. |


### Tema 1: Cabeceras seguras con helmet · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Configurar cabeceras de seguridad HTTP estándar en Express mediante `helmet`.
- Personalizar una política `Content-Security-Policy` restrictiva para reducir la superficie de ataques XSS e inyección de recursos.
- Verificar en terminal con `curl -i` las cabeceras efectivamente emitidas por la API (y la eliminación de `X-Powered-By`).

**Problema real:** Una aplicación Express por defecto expone `X-Powered-By: Express` y omite cabeceras de defensa en navegador (`Content-Security-Policy`, `X-Content-Type-Options`, `X-Frame-Options`), facilitando clickjacking, MIME sniffing y ejecución de scripts inyectados.

**Modelo mental:** `helmet` es un conjunto de middlewares de defensa en profundidad que instruyen al navegador sobre qué puede ejecutar, embeber o inferir de tus respuestas HTTP; no reemplaza la validación en servidor, pero corta vectores enteros de explotación en el cliente.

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

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Problema real:** Un atacante lanza miles de intentos de contraseña por segundo contra `/acceso` o inunda un endpoint costoso hasta agotar conexiones a base de datos y dejar fuera de servicio a los usuarios legítimos.

**Modelo mental:** El *rate limiting* impone un presupuesto de peticiones por cliente y ventana de tiempo antes de llegar a la lógica costosa; las rutas de autenticación llevan límites mucho más estrictos que los endpoints de lectura pública, y en despliegues con varias réplicas el contador debe vivir en un store compartido como Redis.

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

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Problema real:** Concatenar parámetros del usuario dentro de una cadena SQL permite exfiltrar o borrar tablas enteras con una sola petición, e insertar texto de usuario sin escapar en una plantilla HTML permite ejecutar JavaScript arbitrario en el navegador de las víctimas (XSS).

**Modelo mental:** Nunca mezcles datos con código: en SQL el driver separa el texto de la consulta (`$1`) de los valores (`[codigo]`), y en HTML el escapado convierte caracteres con significado sintáctico (`<`, `>`, `"`, `&`) en entidades literales inofensivas justo en la frontera de salida.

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

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Trampa común:** Pensar que las consultas parametrizadas protegen también nombres de columnas o tablas dinámicas en `ORDER BY ${columna}`. Los parámetros `$1` solo sirven para valores; cualquier identificador dinámico (`ORDER BY`, nombres de columna) debe pasar por una lista blanca estricta de valores permitidos.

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

**Problema real:** Una API autentica correctamente el JWT del usuario, pero al consultar `GET /entregas/E-1` olvida comprobar si `E-1` pertenece a ese usuario (BOLA) y además serializa toda la fila de la base de datos incluyendo campos internos o metadatos sensibles.

**Modelo mental:** Autenticación responde "¿quién eres?", pero autorización por objeto responde "¿tienes permiso sobre ESTE registro concreto?". Combina comprobación explícita de ownership, proyección de salida (DTO) y revisión periódica de amenazas OWASP y dependencias con `npm audit`.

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

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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
printf 'npm audit terminó con código %s
' "$codigo"
```

```js
export function vistaEntrega(entrega) {
  return { id: entrega.id, codigo: entrega.codigo };
}
```

**Trampa común:** Escribir pruebas solo para el "camino feliz" (el propietario consulta su propia entrega). Un fallo BOLA únicamente sale a la luz cuando incluyes pruebas negativas donde otra identidad válida (`cliente-2`) o un actor ausente (`null`) intentan acceder al recurso y reciben rechazo.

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

**Problema real:** Un proyecto instala dependencias transitivas con vulnerabilidades conocidas de severidad `high` o `critical` y nadie se entera hasta un incidente, o bien el equipo ejecuta `npm audit fix --force` a ciegas rompiendo versiones mayores en producción.

**Modelo mental:** Un **CVE** identifica el fallo específico en una versión de un paquete (por ejemplo en `lodash@4.17.20`), mientras que un **CWE** clasifica la causa raíz (como *Prototype Pollution*). Tu pipeline debe convertir `npm audit --json` en una compuerta objetiva por umbral de severidad en vez de depender de revisiones manuales.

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

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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
printf 'código del pipeline local: %s
' "$codigo"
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

**Trampa común:** Tratar cualquier código de salida distinto de `0` de `npm audit` como error de ejecución del comando. `npm audit` devuelve `0` cuando no hay vulnerabilidades y `1` cuando sí encuentra alguna, pero devuelve otros códigos (o JSON inválido) si falla la red o el registry; por eso `auditar.js` valida explícitamente `[0, 1]` y diferencia error técnico (exit `2`) de hallazgo sobre umbral (exit `1`).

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

**Problema real:** Por defecto, cualquier dependencia comprometida en `node_modules` que se ejecute dentro de tu proceso Node puede leer archivos sensibles del servidor (`/etc/hostname`, claves SSH, `.env`), escribir binarios o lanzar comandos arbitrarios con `child_process`.

**Modelo mental:** El Permission Model de Node.js invierte la confianza por defecto: al arrancar con `--permission`, todo acceso al sistema de archivos, procesos hijos y workers queda denegado salvo lo que concedas explícitamente mediante flags de arranque (`--allow-fs-read`, `--allow-fs-write`, `--allow-child-process`, `--allow-worker`).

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

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Trampa común:** Creer que `--permission` sustituye el aislamiento de contenedores, usuarios no-root o firewalls. El modelo de permisos reduce el radio de impacto de código o dependencias dentro de Node.js, pero sigue siendo una capa complementaria junto a `USER node`, contenedores y controles de red.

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

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Cabeceras seguras con helmet**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Seguridad en Node** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Una ruta Express `app.get('/items', async (req, res) => ...)` lanza un error sin `try/catch` (en Express 4) y la petición queda colgada sin responder. ¿Cómo propagas el error al middleware?

#### Procedimiento recomendado antes de programar (Seguridad en Node)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Seguridad en Node** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Seguridad en Node** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Seguridad en Node** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Seguridad en Node** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Seguridad en Node** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Seguridad en Node** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 9](/curso/node/9) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 11](/curso/node/11).
