# Módulo 0: El runtime de Node — V8, libuv y el Event Loop

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** Haber completado la capa previa de fundamentos correspondiente en `learning-paths`.
> - **Resultado verificable:** Construir y verificar soluciones prácticas en **node** con pruebas reproducibles.
> - **Qué NO cubre (Fuente Única de Verdad):** No re-enseña Git (`git`), Linux (`linux`), SQL (`sql`), Seguridad JWT/OAuth2 (`seguridad`), Mensajería Kafka/RabbitMQ (`mensajeria`) ni Observabilidad (`observabilidad`): consulta los cursos dueños.

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **El runtime de Node — V8, libuv y el Event Loop**, comprobando su comportamiento con pruebas reproducibles.

## Antes de comenzar (sin requisitos ocultos)

- Instala **Node.js LTS** (`nodejs.org`), **Git** y **Visual Studio Code**.
- Conviene conocer variables, funciones y promesas básicas de JavaScript.
- En la Capa 2 del Tema 1 inicializaremos tu carpeta viva `~/labs/node/aurora-node` una sola vez; todos los módulos evolucionan dentro de ella.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Node no es "JavaScript en el servidor" sin más**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **El runtime de Node — V8, libuv y el Event Loop**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Node.js ejecuta JavaScript fuera del navegador sobre V8 y **libuv**, delegando I/O de red y disco de forma asíncrona no bloqueante. Su modelo brilla en aplicaciones intensivas en entrada/salida siempre que respetes el Event Loop, propagues errores en promesas/streams y gestiones correctamente la contrapresión (*backpressure*). En este módulo aplicas exactamente ese principio al trabajar con **El runtime de Node — V8, libuv y el Event Loop**.

**Ficha conceptual (las 5 preguntas clave para El runtime de Node — V8, libuv y el Event Loop):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **El runtime de Node — V8, libuv y el Event Loop** dentro de `node`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **El runtime de Node — V8, libuv y el Event Loop** en proyectos de node. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `node`. |
| **Por qué se aplica aquí** | Porque dominar **El runtime de Node — V8, libuv y el Event Loop** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **El runtime de Node — V8, libuv y el Event Loop**. |


### Tema 1: Node no es "JavaScript en el servidor" sin más · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Distinguir las responsabilidades de V8 (ejecución de JavaScript), libuv (Event Loop y delegación de I/O) y el sistema operativo dentro del runtime de Node.js.
- Explicar por qué una operación de lectura de disco con `node:fs/promises` no bloquea el hilo principal mientras espera al sistema operativo.
- Medir el tiempo de ejecución real de operaciones asíncronas con `performance.now()` para observar concurrencia en un solo hilo.

**Problema real:** Un servicio backend que atiende cientos de peticiones HTTP simultáneas queda completamente congelado si un desarrollador asume que Node.js ejecuta cada petición en su propio hilo y coloca cálculos síncronos pesados o lecturas bloqueantes en el camino de respuesta.

**Modelo mental:** Node.js no es solo el motor V8 corriendo fuera del navegador; es un director de orquesta de un solo hilo JavaScript acoplado a `libuv`, que delega red, archivos y temporizadores al sistema operativo o a su *thread pool* y reanuda tu código solo cuando los datos están listos.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    V8["V8: ejecuta JavaScript"] -->|"solicita I/O"| LIBUV["libuv: Event Loop y sistema operativo"]
    LIBUV -->|"notifica finalización"| QUEUE["continuación pendiente"] --> V8
```

1. **Ejecución en V8:** V8 corre tu JavaScript línea por línea en un solo hilo principal; cuando encuentra una operación de red o disco, no se detiene a esperar, sino que delega la petición a `libuv` y sigue ejecutando el resto del código.
2. **Delegación a `libuv` y el SO:** `libuv` registra la operación en el sistema operativo (sockets no bloqueantes o el *thread pool* para disco/DNS) y vigila con el Event Loop cuándo termina.
3. **Regreso por la cola de continuaciones:** Al completarse el I/O, `libuv` coloca el callback o la resolución de la `Promise` en la cola pendiente; en cuanto la pila de V8 queda vacía, V8 retoma esa continuación sin haber congelado a otros clientes.

```anatomy
event-loop-dispatcher
```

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

**Si la terminal dice "comando no encontrado" (`PATH`):** cierra y abre una terminal nueva tras instalar; en Windows verifica *Variables de entorno → Path*, y en macOS Apple Silicon comprueba que `/opt/homebrew/bin` esté cargado en `~/.zshrc`.

[Laboratorio visual interactivo: Event Loop de Node.js (Microtasks vs Macrotasks)](/visuals/temas/javascript/event-loop-promesas-lab.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

#### Paso 0 — Prepara tu carpeta viva de Node.js (solo la primera vez)

```bash
node --version && npm --version
mkdir -p ~/labs/node/aurora-node/src/runtime && cd ~/labs/node/aurora-node
npm init -y
npm pkg set type="module"
```

**Verificación:** Ya tienes `package.json` con `"type": "module"` y `src/runtime/` dentro de `~/labs/node/aurora-node`.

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

**Problema real:** Un servicio arranca en producción con `PORT="abc"` o sin `NODE_ENV` definido, y solo falla horas después en un endpoint crítico o escucha en un puerto inesperado porque el código leía `process.env` disperso por toda la aplicación sin validar.

**Modelo mental:** `process` es el puente entre el sistema operativo y tu aplicación: todo lo que entra por `process.env` y `process.argv` llega como texto sin garantías, por lo que debe pasar por una aduana única de validación al arrancar antes de tocar el dominio.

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

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Problema real:** Un equipo intenta diferir trabajo pesado usando `process.nextTick` en un bucle recursivo o asume un orden fijo entre `setTimeout(fn, 0)` y `setImmediate(fn)` en el nivel superior, provocando que las peticiones HTTP nunca lleguen a la fase `poll` o que las pruebas fallen de forma intermitente según la carga de la CPU.

**Modelo mental:** El Event Loop gira en un circuito ordenado de fases (`timers` → `pending` → `poll` → `check` → `close`), y entre cada paso vacía por completo dos colas prioritarias VIP: primero `process.nextTick` y después las microtareas de `Promise`.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    TIMER["timers"] --> PENDING["pending callbacks"] --> POLL["poll: I/O"] --> CHECK["check: setImmediate"] --> CLOSE["close callbacks"] --> TIMER
    TICK["nextTick"] -. "antes de continuar" .-> TIMER
```

1. **Ciclo ordenado de fases:** El Event Loop recorre en bucle `timers` (`setTimeout`/`setInterval` vencidos), `pending callbacks` (errores de I/O diferidos), `poll` (espera y despacha lecturas de red/archivo), `check` (`setImmediate`) y `close callbacks` (cierre de sockets).
2. **Interrupción prioritaria de `nextTick`:** Entre el final de una operación y la entrada a la siguiente fase, Node vacía por completo la cola de `process.nextTick` (y luego las microtareas de `Promise`), por eso `nextTick` se ejecuta antes de continuar el ciclo.
3. **Causa y efecto en producción:** Si abusas de `process.nextTick` recursivo, el bucle nunca llega a `poll` y el servidor deja de aceptar tráfico; en cambio, `setImmediate` cede paso al I/O pendiente y se ejecuta de forma predecible en la fase `check`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Trampa común:** Usar `process.nextTick` para trocear trabajo intensivo de CPU con la intención de "dejar respirar al servidor"; como `nextTick` se vacía por completo antes de avanzar de fase, bloquea `poll` exactamente igual que un bucle síncrono. Para ceder turno al I/O usa `setImmediate`.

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

**Problema real:** En una API de logística, cada cambio de estado de una entrega dispara auditoría, notificaciones y métricas; si los listeners se registran en cada petición sin removerse o si un listener `async` rechaza una promesa sin manejo de error, el servidor acumula miles de listeners en memoria o se cae con una excepción no capturada.

**Modelo mental:** `EventEmitter` ejecuta sus listeners **de forma síncrona** en el orden en que fueron registrados; lo asíncrono no es `emit()`, sino el I/O que cada listener inicia dentro de su cuerpo. Por eso `emit()` vuelve al instante mientras las escrituras en disco o red siguen en curso.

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

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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
    return appendFile("auditoria.log", `${guia},${estado}
`, "utf8");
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

**Trampa común:** Emitir un evento `"error"` en un `EventEmitter` que no tiene ningún listener registrado para `"error"`; a diferencia de cualquier otro nombre de evento, Node.js trata `"error"` sin listener como una excepción fatal que termina el proceso.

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

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Node no es "JavaScript en el servidor" sin más**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **El runtime de Node — V8, libuv y el Event Loop** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un endpoint de Node ejecuta `fs.readFileSync()` sobre archivos grandes dentro de una ruta HTTP y bloquea a todos los demás clientes. ¿Por qué el Event Loop queda congelado?

#### Procedimiento recomendado antes de programar (El runtime de Node — V8, libuv y el Event Loop)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **El runtime de Node — V8, libuv y el Event Loop** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **El runtime de Node — V8, libuv y el Event Loop** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **El runtime de Node — V8, libuv y el Event Loop** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **El runtime de Node — V8, libuv y el Event Loop** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **El runtime de Node — V8, libuv y el Event Loop** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **El runtime de Node — V8, libuv y el Event Loop** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa el Tema 1 de este módulo para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 1](/curso/node/1).
