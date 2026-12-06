# Módulo 0: El runtime de Node — V8, libuv y el Event Loop

> **En palabras sencillas (desde cero absoluto):** ¿Qué es **Node.js** en palabras sencillas? Normalmente JavaScript solo vive dentro de tu navegador web; Node.js saca ese motor (**V8**) a tu computador o servidor para que puedas leer archivos, consultar bases de datos y atender peticiones HTTP. Imagina un **mesero rapidísimo** que anota tu pedido, se lo pasa a la cocina (`libuv` / sistema operativo) y mientras se cocina atiende a diez mesas más sin quedarse paralizado.

## Antes de comenzar (sin requisitos ocultos)

- Instala **Node.js LTS** (`nodejs.org`), **Git** y **Visual Studio Code**.
- Conviene conocer variables, funciones y promesas básicas de JavaScript.
- En la Capa 2 del Tema 1 inicializaremos tu carpeta viva `~/labs/node/aurora-node` una sola vez; todos los módulos evolucionan dentro de ella.

> **De dónde venimos:** Empiezas desde cero absoluto en el proyecto **API operativa de entregas Tienda Aurora (aurora-node)** dentro de una única carpeta viva: `~/labs/node/aurora-node`. Crearemos esta carpeta y tu entorno inicial paso a paso dentro de la Capa 2 del Tema 1; todos los módulos siguientes evolucionan sobre esta misma carpeta sin archivos fantasma.

## Aprende construyendo

### Tema 1: Node no es "JavaScript en el servidor" sin más · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Distinguir las responsabilidades de V8 (ejecución de JavaScript), libuv (Event Loop y delegación de I/O) y el sistema operativo dentro del runtime de Node.js.
- Explicar por qué una operación de lectura de disco con `node:fs/promises` no bloquea el hilo principal mientras espera al sistema operativo.
- Medir el tiempo de ejecución real de operaciones asíncronas con `performance.now()` para observar concurrencia en un solo hilo.

> **Problema real:** Un servicio backend que atiende cientos de peticiones HTTP simultáneas queda completamente congelado si un desarrollador asume que Node.js ejecuta cada petición en su propio hilo y coloca cálculos síncronos pesados o lecturas bloqueantes en el camino de respuesta.

> **Modelo mental:** Node.js no es solo el motor V8 corriendo fuera del navegador; es un director de orquesta de un solo hilo JavaScript acoplado a `libuv`, que delega red, archivos y temporizadores al sistema operativo o a su *thread pool* y reanuda tu código solo cuando los datos están listos.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    V8["V8: ejecuta JavaScript"] -->|"solicita I/O"| LIBUV["libuv: Event Loop y sistema operativo"]
    LIBUV -->|"notifica finalización"| QUEUE["continuación pendiente"] --> V8
```

1. **Ejecución en V8:** V8 corre tu JavaScript línea por línea en un solo hilo principal; cuando encuentra una operación de red o disco, no se detiene a esperar, sino que delega la petición a `libuv` y sigue ejecutando el resto del código.
2. **Delegación a `libuv` y el SO:** `libuv` registra la operación en el sistema operativo (sockets no bloqueantes o el *thread pool* para disco/DNS) y vigila con el Event Loop cuándo termina.
3. **Regreso por la cola de continuaciones:** Al completarse el I/O, `libuv` coloca el callback o la resolución de la `Promise` en la cola pendiente; en cuanto la pila de V8 queda vacía, V8 retoma esa continuación sin haber congelado a otros clientes.

#### Glosario del tema

- **V8**
  - **Definición técnica:** Motor de JavaScript y WebAssembly de código abierto escrito en C++ que compila código JS a código máquina nativo (JIT) y gestiona el *call stack* y el *heap* de memoria.
  - **En palabras sencillas:** Es el cerebro que entiende y ejecuta línea por línea tu código JavaScript, pero no sabe hablar directamente con discos ni tarjetas de red.
  - **Ejemplo:** Evaluar `JSON.parse(contenido)` y sumar duraciones con `performance.now()` ocurre dentro de V8.
  - **Error típico:** Creer que V8 proporciona `fs`, `http` o `setTimeout`, cuando en realidad son APIs expuestas por Node.js sobre `libuv`.
- **libuv**
  - **Definición técnica:** Biblioteca multiplataforma en C que implementa el Event Loop, la abstracción de I/O asíncrono sobre mecanismos del kernel (`epoll`, `kqueue`, `IOCP`) y un *thread pool* interno para tareas bloqueantes como acceso a archivos o DNS.
  - **En palabras sencillas:** Es el asistente que gestiona las esperas de disco y red en segundo plano para que V8 siga atendiendo otras tareas.
  - **Ejemplo:** Cuando llamas a `readFile(...)`, `libuv` delega la lectura al *thread pool* y notifica al Event Loop al terminar.
  - **Error típico:** Pensar que Node.js no usa ningún hilo adicional nunca; sí usa hilos internos en `libuv` (por defecto 4 en `UV_THREADPOOL_SIZE`), aunque tu código JS corra en un único hilo principal.
- **I/O no bloqueante**
  - **Definición técnica:** Modelo de entrada/salida donde la llamada inicia la operación y retorna el control inmediatamente al hilo llamador sin esperar a que el dispositivo físico responda.
  - **En palabras sencillas:** Pides el archivo y, en vez de quedarte mirando el disco, sigues trabajando hasta que te avisen que ya llegó.
  - **Ejemplo:** `const lecturaPendiente = readFile(...)` devuelve una `Promise` al instante y permite que `console.log("1. ...")` se ejecute antes de leer el disco.
  - **Error típico:** Confundir concurrencia no bloqueante con paralelismo de CPU; un bucle `while` infinito igual congelará todo el servidor.


```anatomy
event-loop-dispatcher
```


> **En 60 segundos:** **Qué resuelve:** crear APIs rápidas, herramientas CLI y servicios de red I/O-intensivos usando JavaScript/TypeScript sobre V8 y `libuv`. **Úsalo** para APIs JSON, BFFs, WebSockets y automatización. **Evita** bloquear el Event Loop con cálculos síncronos pesados de CPU.

> **Sí vs No:**
> - Sí — Usa APIs asíncronas (`fs/promises`), streams para archivos grandes, validación de entrada en servidor y cierre limpio (`SIGTERM`).
> - No — Usar `fs.readFileSync` dentro de una ruta HTTP de producción ni dejar promesas rechazadas sin manejo global.

> **Predice antes de ejecutar:** Si un endpoint HTTP de Node.js ejecuta un bucle síncrono que tarda 3 segundos en calcular un hash gigante, ¿pueden las otras 200 peticiones simultáneas avanzar mientras tanto?
>
> Respuesta: **No: todas se congelan durante 3 segundos** porque el hilo JavaScript de V8 es único. Tareas pesadas de CPU se delegan a `Worker Threads`, `crypto` asíncrono o colas.

> **Consejo de comunidad y producción:** **Midudev** y **Fazt** destacan que dominar los módulos nativos (`node:fs/promises`, `node:http`, `node:crypto`, `node:test`) te ahorra decenas de dependencias innecesarias y mejora tu seguridad. Referentes en YouTube: [Midudev](https://www.youtube.com/@midudev) · [Fazt](https://www.youtube.com/@FaztTech).

#### Instalación del ambiente desde cero (Windows, macOS y Linux)

No damos por instalada ninguna herramienta en tu equipo. Instala **Node.js 22 LTS, npm, curl y Docker** según tu sistema operativo:

| Sistema Operativo | Comando oficial de instalación |
|---|---|
| **Windows 11/10** (PowerShell) | `winget install -e --id OpenJS.NodeJS.LTS Docker.DockerDesktop Git.Git` |
| **macOS** (Terminal + Homebrew) | `brew install node git && brew install --cask docker` |
| **Linux** (Ubuntu / Debian) | `sudo apt update && sudo apt install -y nodejs npm curl docker.io` |

**Verificación rápida en tu terminal:**
```bash
node -v && npm -v
```

> **Si la terminal dice "comando no encontrado" (`PATH`):** cierra y abre una terminal nueva tras instalar; en Windows verifica *Variables de entorno → Path*, y en macOS Apple Silicon comprueba que `/opt/homebrew/bin` esté cargado en `~/.zshrc`.


[Laboratorio visual interactivo: Event Loop de Node.js (Microtasks vs Macrotasks)](/visuals/temas/javascript/event-loop-promesas-lab.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: ninguno (creamos la carpeta y tu entorno inicial paso a paso en el bloque de abajo).

#### Paso 0 — Prepara tu carpeta viva de Node.js (solo la primera vez)

```bash
node --version && npm --version
mkdir -p ~/labs/node/aurora-node/src/runtime && cd ~/labs/node/aurora-node
npm init -y
npm pkg set type="module"
```

> **Verificación:** Ya tienes `package.json` con `"type": "module"` y `src/runtime/` dentro de `~/labs/node/aurora-node`.

```bash
mkdir aurora-node
cd aurora-node
npm init -y
mkdir -p src/runtime
```

```js
import { readFile } from "node:fs/promises";
import { performance } from "node:perf_hooks";

const inicio = performance.now();
const lecturaPendiente = readFile(
  new URL("../../package.json", import.meta.url),
  "utf8",
);

console.log("1. V8 sigue disponible mientras libuv coordina la lectura");

const contenido = await lecturaPendiente;
const duracion = performance.now() - inicio;

console.log(`2. Lectura terminada: ${Buffer.byteLength(contenido)} bytes`);
console.log(`3. Duración aproximada: ${duracion.toFixed(2)} ms`);
```

```bash
node src/runtime/io.js
```

```bash
node src/runtime/lecturas.js
```

> **Trampa común:** Ejecutar `await readFile(...)` dentro de un bucle `for` secuencial cuando varias lecturas son independientes entre sí, convirtiendo un flujo que podría correr en paralelo en `libuv` con `Promise.all` en una espera innecesariamente lenta.

#### Ejercicio verificable 1

Si en `src/runtime/io.js` colocas `await` directamente delante de `readFile(...)` antes del primer `console.log("1. V8 sigue disponible...")`, ¿en qué orden aparecerán las líneas `1.`, `2.` y `3.` en la consola y qué indica eso sobre la suspensión de la función asíncrona?

<details>
<summary>Ver solución comentada</summary>

Al escribir `const contenido = await readFile(...)` antes del primer `console.log`, la ejecución del módulo se suspende en ese `await` hasta que `libuv` completa la lectura del archivo y la promesa se resuelve. Sin embargo, el orden en consola seguirá siendo `1.`, `2.`, `3.`, pero el mensaje `1.` **ya no** se imprimirá mientras la lectura está en curso sino después de que haya terminado, perdiendo la evidencia de que V8 estuvo libre durante el I/O.

</details>

**Respuesta esperada:** El orden visible sigue siendo `1.`, `2.`, `3.`, pero `1.` se imprime recién al finalizar la lectura del disco porque `await` pausa la continuación del bloque actual hasta que la promesa se resuelve.

</details>

### Tema 2: process, global y módulos core · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Leer y validar variables de entorno (`process.env`) y argumentos de línea de comandos (`process.argv`) convirtiéndolos a tipos seguros al arranque.
- Importar módulos internos de Node.js con el prefijo explícito `node:` (`node:os`, `node:path`) para evitar colisiones con paquetes de terceros.
- Construir un objeto de configuración inmutable (`Object.freeze`) que falle rápido (*fail-fast*) cuando falte o sea inválido un parámetro operativo.

> **Problema real:** Un servicio arranca en producción con `PORT="abc"` o sin `NODE_ENV` definido, y solo falla horas después en un endpoint crítico o escucha en un puerto inesperado porque el código leía `process.env` disperso por toda la aplicación sin validar.

> **Modelo mental:** `process` es el puente entre el sistema operativo y tu aplicación: todo lo que entra por `process.env` y `process.argv` llega como texto sin garantías, por lo que debe pasar por una aduana única de validación al arrancar antes de tocar el dominio.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  process["process"] --> argumentos["argv: argumentos del CLI"]
  process --> entorno["env: cadenas o undefined"]
  proceso["version y platform"] --> diagnostico["diagnóstico del runtime"]
  core["módulos core node:"] --> diagnostico
  entorno --> validar["convertir y validar"]
  validar --> config["config inmutable"]
  config --> servicio["servicio usa valores explícitos"]
```

1. **Lectura de entradas del proceso:** Al arrancar, `process.argv` expone los argumentos del CLI y `process.env` entrega variables de entorno siempre como cadenas (`string`) o `undefined`, mientras `process.version`, `process.platform` y los módulos core con prefijo `node:` aportan diagnóstico explícito del runtime.
2. **Conversión y validación en frontera:** Como un puerto o flag llega como texto (o ausente), el arranque convierte los tipos y valida rangos antes de abrir sockets; si falta un dato obligatorio, el proceso falla rápido en vez de comportarse mal en producción.
3. **Configuración inmutable:** Una vez validada, esa configuración se congela en un objeto explícito que reciben los servicios, evitando que el resto del código lea `process.env` a ciegas en medio de una petición.

#### Glosario del tema

- **process.env**
  - **Definición técnica:** Objeto expuesto por Node.js que refleja las variables de entorno del proceso actual; todas sus propiedades son cadenas de texto (`string`) o `undefined`.
  - **En palabras sencillas:** Es el buzón de configuración que el sistema operativo o contenedor le pasa a tu servidor al iniciarlo.
  - **Ejemplo:** `Number(process.env.PORT ?? 3000)` convierte la cadena `"4000"` en el entero `4000`.
  - **Error típico:** Evaluar `if (process.env.DEBUG)` esperando un booleano: si `DEBUG="false"`, la cadena no vacía es *truthy* y activa el modo depuración por accidente.
- **Prefijo `node:` (módulos core)**
  - **Definición técnica:** Esquema URI estándar de Node.js para resolver módulos nativos integrados en el binario del runtime sin consultar `node_modules`.
  - **En palabras sencillas:** Es la etiqueta explícita que le dice a Node "usa tu módulo oficial interno, no un paquete descargado de npm".
  - **Ejemplo:** `import path from "node:path";` y `import os from "node:os";`.
  - **Error típico:** Omitir el prefijo `node:` en módulos nuevos como `node:test`, que **exigen** el prefijo obligatorio y lanzan `ERR_MODULE_NOT_FOUND` sin él.
- **Fail-fast (fallo temprano)**
  - **Definición técnica:** Principio de diseño donde el proceso valida sus precondiciones y configuración durante la inicialización y aborta inmediatamente con código de salida distinto de cero si algo es inválido.
  - **En palabras sencillas:** Mejor caerse en el segundo 0 con un mensaje claro que funcionar mal en silencio en producción.
  - **Ejemplo:** Lanzar `new Error("PORT debe ser un entero entre 1 y 65535")` si `PORT=99999`.
  - **Error típico:** Usar valores por defecto silenciosos para secretos o conexiones críticas (`process.env.DB_URL ?? "localhost"`), ocultando despliegues mal configurados.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```bash
mkdir ejemplo-config-node
cd ejemplo-config-node
npm init -y
mkdir -p src/config src/cli
```

```js
const MODOS_VALIDOS = new Set(["development", "test", "production"]);

function leerPuerto(valor) {
  const puerto = Number(valor ?? 3000);
  if (!Number.isInteger(puerto) || puerto < 1 || puerto > 65_535) {
    throw new Error("PORT debe ser un entero entre 1 y 65535");
  }
  return puerto;
}

function leerModo(valor) {
  const modo = valor ?? "development";
  if (!MODOS_VALIDOS.has(modo)) {
    throw new Error(`NODE_ENV inválido: ${modo}`);
  }
  return modo;
}

export const config = Object.freeze({
  port: leerPuerto(process.env.PORT),
  environment: leerModo(process.env.NODE_ENV),
});
```

```js
import os from "node:os";
import path from "node:path";
import { config } from "../config/entorno.js";

const region = process.argv.find((arg) => arg.startsWith("--region="))
  ?.split("=")[1] ?? "sin-definir";

console.log({
  node: process.version,
  platform: process.platform,
  cpus: os.availableParallelism(),
  project: path.basename(process.cwd()),
  port: config.port,
  environment: config.environment,
  region,
});
```

```bash
PORT=4000 NODE_ENV=development node src/cli/diagnostico.js --region=co
```

```powershell
$env:PORT=4000; $env:NODE_ENV="development"; node src/cli/diagnostico.js --region=co
```

> **Trampa común:** Guardar estado compartido en `globalThis` (como conexiones o configuración mutable) en lugar de exportarlo desde módulos explícitos; esto oculta dependencias, rompe el aislamiento entre pruebas y provoca fugas de memoria difíciles de rastrear.

#### Ejercicio verificable 2

Si ejecutas `PORT=0 NODE_ENV=staging node src/cli/diagnostico.js`, ¿qué función de `src/config/entorno.js` lanza el error primero y por qué `process.env.PORT` no usa el valor por defecto `3000`?

<details>
<summary>Ver solución comentada</summary>

`leerPuerto(process.env.PORT)` se evalúa antes que `leerModo(process.env.NODE_ENV)` al construir el objeto `config`. Como `process.env.PORT` es la cadena `"0"` (que no es `null` ni `undefined`), el operador `??` conserva `"0"`, `Number("0")` produce `0`, y la validación `puerto < 1` dispara `Error: PORT debe ser un entero entre 1 y 65535` antes de llegar a `leerModo`.

</details>

**Respuesta esperada:** Falla primero `leerPuerto` con `"PORT debe ser un entero entre 1 y 65535"`, porque `"0"` no es `nullish` para el operador `??` y por tanto no activa el respaldo `3000`.

</details>

### Tema 3: Fases del Event Loop de Node · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Trazar el orden exacto de ejecución entre código síncrono, `process.nextTick`, microtareas de `Promise`, `setTimeout` y `setImmediate`.
- Explicar por qué dentro de un callback de I/O (`fase poll`) `setImmediate` siempre se ejecuta antes que `setTimeout(..., 0)`.
- Identificar el riesgo de inanición (*starvation*) del Event Loop al encadenar `process.nextTick` recursivamente.

> **Problema real:** Un equipo intenta diferir trabajo pesado usando `process.nextTick` en un bucle recursivo o asume un orden fijo entre `setTimeout(fn, 0)` y `setImmediate(fn)` en el nivel superior, provocando que las peticiones HTTP nunca lleguen a la fase `poll` o que las pruebas fallen de forma intermitente según la carga de la CPU.

> **Modelo mental:** El Event Loop gira en un circuito ordenado de fases (`timers` → `pending` → `poll` → `check` → `close`), y entre cada paso vacía por completo dos colas prioritarias VIP: primero `process.nextTick` y después las microtareas de `Promise`.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    TIMER["timers"] --> PENDING["pending callbacks"] --> POLL["poll: I/O"] --> CHECK["check: setImmediate"] --> CLOSE["close callbacks"] --> TIMER
    TICK["nextTick"] -. "antes de continuar" .-> TIMER
```

1. **Ciclo ordenado de fases:** El Event Loop recorre en bucle `timers` (`setTimeout`/`setInterval` vencidos), `pending callbacks` (errores de I/O diferidos), `poll` (espera y despacha lecturas de red/archivo), `check` (`setImmediate`) y `close callbacks` (cierre de sockets).
2. **Interrupción prioritaria de `nextTick`:** Entre el final de una operación y la entrada a la siguiente fase, Node vacía por completo la cola de `process.nextTick` (y luego las microtareas de `Promise`), por eso `nextTick` se ejecuta antes de continuar el ciclo.
3. **Causa y efecto en producción:** Si abusas de `process.nextTick` recursivo, el bucle nunca llega a `poll` y el servidor deja de aceptar tráfico; en cambio, `setImmediate` cede paso al I/O pendiente y se ejecuta de forma predecible en la fase `check`.

#### Glosario del tema

- **Fase `poll` y fase `check`**
  - **Definición técnica:** `poll` recupera eventos de I/O completados y ejecuta sus callbacks; inmediatamente después, `check` ejecuta los callbacks registrados con `setImmediate`.
  - **En palabras sencillas:** `poll` atiende lo que acaba de llegar del disco o la red, y `check` es la parada inmediata siguiente antes de dar otra vuelta al reloj de temporizadores.
  - **Ejemplo:** Dentro del callback de `readFile(...)`, `setImmediate` corre primero porque la siguiente fase tras `poll` es `check`, mientras `setTimeout(..., 0)` espera a la siguiente vuelta en `timers`.
  - **Error típico:** Suponer que `setTimeout(fn, 0)` siempre gana a `setImmediate(fn)` en el nivel superior del script; allí el orden depende de si el reloj del proceso superó el umbral de 1 ms al arrancar.
- **Cola `process.nextTick`**
  - **Definición técnica:** Cola interna de Node.js que se drena íntegramente al terminar la operación actual de JavaScript, incluso antes que la cola de microtareas de V8 (`Promise.then`) y antes de avanzar a la siguiente fase del Event Loop.
  - **En palabras sencillas:** Es una fila con prioridad absoluta que se cuela delante de todo lo demás antes de que el bucle dé un solo paso.
  - **Ejemplo:** En `fases.js`, `process.nextTick` imprime `2.` antes que `Promise.resolve().then(...)` (`3.`).
  - **Error típico:** Llamar `process.nextTick` recursivamente sin condición de corte: impide para siempre que el Event Loop avance a `poll` y congela toda la red y el disco.
- **Microtarea (`Promise`)**
  - **Definición técnica:** Continuación encolada por promesas resueltas o `queueMicrotask` que V8 ejecuta después de `process.nextTick` y antes de ceder el control a la siguiente fase de `libuv`.
  - **En palabras sencillas:** Es el trabajo pendiente que despierta justo al resolverse un `await` o `.then()`.
  - **Ejemplo:** `Promise.resolve().then(() => console.log("8. Promise dentro de I/O"))` se ejecuta antes de `setImmediate` (`9.`) y `setTimeout` (`10.`).
  - **Error típico:** Creer que un `Promise.resolve().then(...)` cede turno a nuevas peticiones HTTP; al ser microtarea, se vacía antes de volver a `poll`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```bash
mkdir ejemplo-event-loop
cd ejemplo-event-loop
npm init -y
mkdir -p src/runtime
```

```js
import { readFile } from "node:fs";

console.log("1. síncrono");

setTimeout(() => console.log("4/5. timer de nivel superior"), 0);
setImmediate(() => console.log("4/5. immediate de nivel superior"));
Promise.resolve().then(() => console.log("3. microtarea Promise"));
process.nextTick(() => console.log("2. cola nextTick"));

readFile(new URL("../../package.json", import.meta.url), () => {
  console.log("6. callback de I/O (fase poll)");
  process.nextTick(() => console.log("7. nextTick dentro de I/O"));
  Promise.resolve().then(() => console.log("8. Promise dentro de I/O"));
  setImmediate(() => console.log("9. immediate después de I/O"));
  setTimeout(() => console.log("10. timer después de I/O"), 0);
});
```

```bash
node src/runtime/fases.js
```

> **Trampa común:** Usar `process.nextTick` para trocear trabajo intensivo de CPU con la intención de "dejar respirar al servidor"; como `nextTick` se vacía por completo antes de avanzar de fase, bloquea `poll` exactamente igual que un bucle síncrono. Para ceder turno al I/O usa `setImmediate`.

#### Ejercicio verificable 3

Al ejecutar `node src/runtime/fases.js`, ¿por qué el orden entre `9. immediate después de I/O` y `10. timer después de I/O` es determinista (siempre `9` antes que `10`), a diferencia de los mensajes `4/5` del nivel superior?

<details>
<summary>Ver solución comentada</summary>

El callback de `readFile` se ejecuta dentro de la fase **`poll`**. Una vez terminan el código síncrono del callback, `process.nextTick` (`7.`) y la microtarea de `Promise` (`8.`), el Event Loop avanza obligatoriamente a la fase **`check`**, donde ejecuta `setImmediate` (`9.`). Solo después de completar `check` y `close` inicia una nueva iteración en la fase **`timers`**, ejecutando `setTimeout(..., 0)` (`10.`). En el nivel superior, en cambio, ambos se registran antes de entrar al ciclo y compiten contra el reloj inicial de 1 ms.

</details>

**Respuesta esperada:** Porque el callback de `readFile` corre en la fase `poll`, cuya fase siguiente en el ciclo es siempre `check` (`setImmediate`) antes de dar la vuelta hacia `timers` (`setTimeout`).

</details>

### Tema 4: Event-driven architecture y non-blocking I/O · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Desacoplar productores y consumidores de eventos internos de dominio usando `EventEmitter` de `node:events`.
- Configurar `{ captureRejections: true }` y un listener explícito de `"error"` para evitar que un fallo en un listener asíncrono derribe el proceso.
- Registrar y desuscribir listeners con la misma referencia de función (`on` / `off`) para prevenir fugas de memoria (*memory leaks*).

> **Problema real:** En una API de logística, cada cambio de estado de una entrega dispara auditoría, notificaciones y métricas; si los listeners se registran en cada petición sin removerse o si un listener `async` rechaza una promesa sin manejo de error, el servidor acumula miles de listeners en memoria o se cae con una excepción no capturada.

> **Modelo mental:** `EventEmitter` ejecuta sus listeners **de forma síncrona** en el orden en que fueron registrados; lo asíncrono no es `emit()`, sino el I/O que cada listener inicia dentro de su cuerpo. Por eso `emit()` vuelve al instante mientras las escrituras en disco o red siguen en curso.

#### CÓMO FUNCIONA
```mermaid
sequenceDiagram
  participant C as Caso de uso
  participant B as EventEmitter
  participant L as Listener de auditoría
  participant FS as I/O de archivo
  C->>B: emit(entrega.actualizada)
  B->>L: invoca listener de forma síncrona
  L->>FS: inicia appendFile asíncrono
  B-->>C: emit devuelve el control
  C->>B: off(misma función)
  Note right of B: listenerCount queda en cero. El I/O ya iniciado continúa.
  FS-->>L: escritura resuelta o rechazada
  L->>B: rechazo capturado como error
```

1. **Despacho síncrono del evento:** Cuando el caso de uso llama a `emit('entrega.actualizada')`, el `EventEmitter` invoca al listener de auditoría de inmediato y de forma síncrona, y este lanza un `appendFile` asíncrono sobre el sistema de archivos antes de devolver el control a `emit`.
2. **Desuscripción sin cancelar I/O en curso:** Al ejecutar `off` con la misma referencia de función, `listenerCount` baja a cero y no habrá fugas de memoria en futuros eventos, pero la escritura en disco que ya había iniciado sigue su curso en `libuv`.
3. **Captura del resultado asíncrono:** Cuando el archivo termina de escribirse (o falla por permisos/disco), la promesa se resuelve o su rechazo se canaliza como error controlado en el emisor, evitando que un rechazo no manejado derrumbe el proceso.

#### Glosario del tema

- **EventEmitter**
  - **Definición técnica:** Clase base del módulo `node:events` que implementa el patrón publicador/suscriptor en memoria dentro de un proceso Node.js, y de la que heredan streams, sockets y servidores HTTP.
  - **En palabras sencillas:** Es un megáfono interno al que distintas partes de tu backend se suscriben para reaccionar cuando ocurre un hecho del negocio.
  - **Ejemplo:** `bus.emit("entrega.actualizada", { guia: "RF-100", estado: "en-ruta" })` avisa al listener de auditoría.
  - **Error típico:** Pensar que `bus.emit(...)` es asíncrono y esperar que el archivo ya esté escrito en la línea siguiente.
- **captureRejections**
  - **Definición técnica:** Opción del constructor `new EventEmitter({ captureRejections: true })` que redirige cualquier promesa rechazada devuelta por un listener hacia el evento `"error"` del emisor.
  - **En palabras sencillas:** Es una red de seguridad que atrapa errores de listeners `async` y los canaliza al manejador de errores del bus.
  - **Ejemplo:** Si `appendFile("auditoria.log", ...)` falla por falta de permisos, el rechazo llega a `bus.on("error", ...)`.
  - **Error típico:** Activar `captureRejections: true` pero olvidar registrar `bus.on("error", ...)`, lo que provoca que Node lance una excepción no capturada y cierre el proceso.
- **Fuga de listeners (Listener leak)**
  - **Definición técnica:** Acumulación progresiva de funciones suscritas a un `EventEmitter` de larga vida que nunca se eliminan con `off()` o `removeListener()`, reteniendo en memoria sus *closures*.
  - **En palabras sencillas:** Suscribir una función nueva en cada petición sin darla de baja al terminar, hasta llenar la RAM.
  - **Ejemplo:** Devolver `() => bus.off("entrega.actualizada", auditar)` permite limpiar exactamente la suscripción registrada.
  - **Error típico:** Llamar `bus.off("evento", () => ...)` pasando una función anónima nueva; como no es la misma referencia en memoria, el listener original nunca se elimina.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```js
import { EventEmitter } from "node:events";
const emisor = new EventEmitter();
emisor.on("dato", (valor) => console.log("recibido:", valor));
emisor.emit("dato", 42);
```

```bash
mkdir ejemplo-event-emitter
cd ejemplo-event-emitter
npm init -y
mkdir -p src/eventos
```

```js
import { EventEmitter } from "node:events";
import { appendFile } from "node:fs/promises";

export function crearBusEntregas() {
  const bus = new EventEmitter({ captureRejections: true });
  bus.on("error", (error) => {
    console.error("Fallo controlado en listener:", error.message);
  });
  return bus;
}

export function conectarAuditoria(bus) {
  const auditar = ({ guia, estado }) => {
    return appendFile("auditoria.log", `${guia},${estado}\n`, "utf8");
  };

  bus.on("entrega.actualizada", auditar);
  return () => bus.off("entrega.actualizada", auditar);
}

const bus = crearBusEntregas();
const desconectar = conectarAuditoria(bus);

console.log("1. antes de emitir");
bus.emit("entrega.actualizada", { guia: "RF-100", estado: "en-ruta" });
console.log("2. emit terminó; la escritura puede seguir pendiente");

desconectar();
console.log("3. listeners activos:", bus.listenerCount("entrega.actualizada"));
```

```bash
node src/eventos/bus-entregas.js
```

```bash
mkdir runtime-entregas
cd runtime-entregas
npm init -y
npm pkg set type=module
mkdir -p src/runtime src/config src/cli src/eventos
```

> **Trampa común:** Emitir un evento `"error"` en un `EventEmitter` que no tiene ningún listener registrado para `"error"`; a diferencia de cualquier otro nombre de evento, Node.js trata `"error"` sin listener como una excepción fatal que termina el proceso.

#### Ejercicio verificable 4

En `src/eventos/bus-entregas.js`, después de ejecutar `desconectar()`, `bus.listenerCount("entrega.actualizada")` devuelve `0`. ¿Se cancela la escritura de `appendFile("auditoria.log", ...)` que ya se había disparado en el `emit` anterior?

<details>
<summary>Ver solución comentada</summary>

No se cancela. `desconectar()` solo elimina el listener `auditar` para **futuros** eventos `"entrega.actualizada"`. La llamada a `appendFile(...)` ya se había iniciado en `libuv` durante el `emit` síncrono anterior y continuará hasta completarse (o rechazarse hacia `bus.on("error", ...)`).

</details>

**Respuesta esperada:** No; `off()` impide futuras invocaciones del listener, pero la operación de I/O `appendFile` ya iniciada en `libuv` sigue su curso hasta terminar o fallar.

</details>

#### Proyecto 0: runtime observable de entregas

Conecta los cuatro directorios (`src/runtime`, `src/config`, `src/cli`, `src/eventos`) en un entrypoint ESM que valide variables de entorno antes de suscribir eventos y mida retrasos de event loop con `monitorEventLoopDelay`:

```bash
node --env-file=.env --watch src/cli/index.js
```

Verifica que al faltar una variable obligatoria el proceso sale con código distinto de cero sin dejar listeners abiertos.

> **Hacia dónde vamos:** En el [Módulo 1: npm/pnpm](/curso/node/1) continuarás dentro de tu misma carpeta viva `~/labs/node/aurora-node` (sin empezar en carpetas desconectadas) para avanzar hacia **Módulos, npm/pnpm y gestión de dependencias**.
