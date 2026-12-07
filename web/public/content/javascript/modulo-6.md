# Módulo 6: Asincronía I — Event Loop y Promesas

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Asincronía I — Event Loop y Promesas**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **El Event Loop**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Asincronía I — Event Loop y Promesas**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
JavaScript es un lenguaje de **un solo hilo de ejecución** apoyado en un **Event Loop**, Call Stack, Web APIs y colas de microtareas (Promises) y macrotareas (`setTimeout`). Los objetos se enlazan por cadena de prototipos, las funciones forman clausuras (*closures*) sobre su ámbito léxico y nunca debes bloquear el hilo principal con cómputo síncrono pesado. En este módulo aplicas exactamente ese principio al trabajar con **Asincronía I — Event Loop y Promesas**.

**Ficha conceptual (las 5 preguntas clave para Asincronía I — Event Loop y Promesas):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Asincronía I — Event Loop y Promesas** dentro de `javascript`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Asincronía I — Event Loop y Promesas** en proyectos de javascript. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `javascript`. |
| **Por qué se aplica aquí** | Porque dominar **Asincronía I — Event Loop y Promesas** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Asincronía I — Event Loop y Promesas**. |


### Tema 1: El Event Loop · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Predecir el orden exacto de ejecución entre código síncrono, cola de microtareas (*microtasks*) y cola de tareas (*macrotasks*).
- Explicar cómo el *Event Loop* coordina la pila de llamadas (*Call Stack*) con las colas asíncronas.
- Identificar bucles o cálculos pesados que bloquean el hilo principal e impiden repintar la interfaz.

**Problema real:** Un botón actualiza un estado y luego ejecuta una promesa encadenada mientras un `setTimeout(..., 0)` limpia el indicador; como las microtareas vacían su cola antes del siguiente *macrotask* y antes del repintado del navegador, el spinner desaparece antes de mostrarse o el orden de logs contradice lo esperado.

**Modelo mental:** El *Event Loop* sigue un ciclo estricto: 1) vacía por completo el *Call Stack* síncrono; 2) vacía **todas** las microtareas pendientes (`Promise.then`, `queueMicrotask`), incluso las encoladas por otras microtareas; 3) opcionalmente permite renderizar al navegador; 4) toma **una** macrotarea (`setTimeout`, eventos de I/O) y repite el ciclo.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    STACK["Call stack: 1, 4"] --> MICRO["Microtasks: 3"] --> MACRO["Macrotask: 2"] --> LOOP["Siguiente ciclo"]
```

1. **Vaciamiento síncrono del *Call Stack*:** Primero se ejecuta todo el código síncrono de principio a fin (imprimiendo `1` y `4`), registrando las promesas en la cola de microtareas y los timers en la cola de macrotareas.
2. **Drenaje completo de *Microtasks*:** En cuanto el *Call Stack* queda vacío, el *Event Loop* ejecuta **todas** las microtareas pendientes (`Promise.then`, `queueMicrotask` — imprimiendo `3`), incluso antes de ceder el paso a un repintado o a un timer.
3. **Una *Macrotask* por vuelta:** Solo cuando la cola de microtareas está vacía, toma una *macrotask* (`setTimeout` — imprimiendo `2`) y repite el ciclo.

#### Conceptos clave
- **Event Loop:** Bucle coordinador del runtime que despacha tareas pendientes hacia el *Call Stack* cuando este queda vacío.
- **Microtask Queue:** Cola de alta prioridad (callbacks de `Promise`, `queueMicrotask`) que se vacía por completo tras cada turno síncrono antes de pasar a la siguiente tarea.
- **Macrotask (Task):** Unidad de trabajo independiente (como `setTimeout`, `setInterval` o un evento del usuario) atendida una por vuelta del *Event Loop*.

#### Vista previa visual: Orden real del Event Loop (Síncrono → Microtask → Macrotask)

Pulsa **Ejecutar secuencia** para comprobar en vivo el orden exacto `A → D → C → B`:

```preview
<style>
  button { background: var(--accent); color: #fff; border: 0; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-weight: 600; margin-bottom: 10px; }
  ol { margin: 0; padding-left: 20px; display: grid; gap: 4px; font-family: monospace; font-size: 13px; }
  .tag { font-size: 11px; padding: 1px 6px; border-radius: 4px; background: var(--card); border: 1px solid var(--border); margin-left: 6px; }
</style>
<button id="run">▶ Ejecutar secuencia Event Loop</button>
<ol id="log"></ol>
<script>
  const log = document.getElementById('log');
  const push = (txt, fase) => {
    const li = document.createElement('li');
    li.innerHTML = txt + '<span class="tag">' + fase + '</span>';
    log.appendChild(li);
  };
  function correr() {
    log.innerHTML = '';
    push('A · Inicio síncrono', 'Call Stack');
    setTimeout(() => push('B · setTimeout(..., 0)', 'Macrotask Queue'), 0);
    Promise.resolve().then(() => push('C · Promise.then()', 'Microtask Queue'));
    push('D · Fin síncrono', 'Call Stack');
  }
  document.getElementById('run').onclick = correr;
  correr();
</script>
```

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```anatomy
event-loop-dispatcher
```

```bash
mkdir ejemplo-event-loop
cd ejemplo-event-loop
npm init -y
mkdir src
```

```javascript
console.log('A: código síncrono');
setTimeout(() => console.log('B: tarea del temporizador'), 0);
Promise.resolve().then(() => console.log('C: microtarea'));
console.log('D: fin síncrono');
```

```bash
node src/event-loop.js
```

> **Trampa común:** Asumir que `setTimeout(fn, 0)` se ejecuta inmediatamente después del código actual o antes que un `.then()`: el temporizador va a la cola de macrotareas, por lo que cualquier microtarea pendiente correrá primero.

#### Ejercicio verificable 1

Al ejecutar `node src/event-loop.js`, ¿en qué orden exacto se imprimen las letras `A`, `B`, `C` y `D`?

**Respuesta esperada:** Se imprimen `A: código síncrono`, `D: fin síncrono`, `C: microtarea` y por último `B: tarea del temporizador`, porque primero termina todo lo síncrono, luego se vacía la cola de microtareas y al final se ejecuta la macrotarea del `setTimeout`.

</details>

### Tema 2: Promesas · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Crear promesas con `new Promise((resolve, reject) => ...)` garantizando una única transición de estado (`fulfilled` o `rejected`).
- Encadenar `.then()`, `.catch()` y `.finally()` propagando valores o errores de forma controlada.
- Normalizar funciones que pueden lanzar síncronamente o devolver una promesa mediante `Promise.try`.

**Problema real:** Una función de validación lanza `throw new Error(...)` de forma síncrona antes de retornar una `Promise`; el llamador confía en `validar().catch(mostrarError)` y la aplicación falla con una excepción no capturada porque el `throw` ocurrió fuera de la cadena de promesas.

**Modelo mental:** Una `Promise` es una máquina de estados inmutable de un solo disparo: nace en `pending` y pasa exactamente una vez a `fulfilled` (con valor) o `rejected` (con motivo). Su ejecutor corre síncronamente al instanciarla, pero cualquier reacción registrada con `.then`/`.catch`/`.finally` siempre se agenda como *microtask* asíncrona.

#### LA ANALOGÍA
**Conceptos clave:** estados de una promesa (pending/fulfilled/rejected), `new Promise`, `.then`/`.catch`.

Una Promesa representa un valor que estará disponible en algún momento futuro, encapsulando el resultado (aún desconocido) de una operación asíncrona en uno de tres estados posibles: `pending` (pendiente, el resultado aún no está disponible), `fulfilled` (cumplida, la operación tuvo éxito y hay un valor resultante disponible), o `rejected` (rechazada, la operación falló y hay una razón de error disponible). Una vez que una Promesa transiciona de `pending` a `fulfilled` o `rejected`, su estado queda fijo permanentemente; no puede volver a `pending` ni cambiar de un estado resuelto a otro, una garantía fundamental que hace el comportamiento de las Promesas predecible y componible.

Crear una Promesa manualmente con `new Promise((resolve, reject) => {...})` es útil principalmente para envolver APIs basadas en callbacks (el patrón anterior a las Promesas, dominante en el Node.js clásico) en una interfaz basada en Promesas: la función ejecutora recibe dos funciones, `resolve` y `reject`, y se invoca inmediata y síncronamente al crear la Promesa; invocar `resolve(valor)` dentro de esa función transiciona la Promesa a `fulfilled` con ese valor, mientras que invocar `reject(razon)` la transiciona a `rejected`. Este patrón de "promisificar" una API de callbacks es exactamente el mecanismo detrás de utilidades como `util.promisify` en Node.js.

Un problema relacionado aparece cuando una función puede fallar de forma síncrona (lanzando una excepción) o asíncrona (devolviendo una Promesa rechazada): llamarla directamente (`funcion().catch(...)` o `Promise.resolve(funcion())`) no captura el lanzamiento síncrono, que escapa antes de llegar al `.catch`. Desde ECMAScript 2025, `Promise.try(funcion, ...args)` ejecuta la función inmediatamente y normaliza los tres casos —valor síncrono, excepción síncrona o Promesa— en una única Promesa:

```javascript
function buscarGuiaSincronaOAsincrona(codigo) {
  if (!codigo.startsWith('RF-')) throw new Error('código inválido'); // lanzamiento síncrono
  return buscarGuia(codigo); // puede devolver una Promesa
}

Promise.try(buscarGuiaSincronaOAsincrona, '101')
  .catch(error => console.error(error.message)); // captura también el throw síncrono
```

**Versión mínima:** `Promise.try` existe desde Node.js 23 (en la práctica, Node.js 24 LTS). En Node.js 22 obtienes `TypeError: Promise.try is not a function`; allí usa el equivalente `new Promise(resolve => resolve(buscarGuiaSincronaOAsincrona('101')))`, cuyo ejecutor también convierte el `throw` síncrono en rechazo.

`.then(callbackExito, callbackError)` registra callbacks que se ejecutarán cuando la Promesa se resuelva (en cualquiera de sus dos estados finales); `.catch(callbackError)` es azúcar sintáctica equivalente a `.then(undefined, callbackError)`, específicamente para manejar el caso de rechazo sin necesitar también manejar el éxito en la misma llamada. Encadenar múltiples `.then()` es posible porque cada `.then()` devuelve, a su vez, una nueva Promesa, que se resuelve con el valor que devuelve el callback (o se encadena automáticamente si el callback a su vez devuelve otra Promesa), permitiendo componer secuencias de operaciones asíncronas dependientes de forma lineal y legible.

Es importante distinguir claramente entre el momento en que se crea una Promesa (que ejecuta su función ejecutora de forma síncrona e inmediata) y el momento en que se resuelve (que puede ocurrir de forma asíncrona, mucho después, cuando la operación subyacente finalmente completa); esta distinción es la raíz de por qué las callbacks registradas con `.then()` siempre se ejecutan como microtasks, incluso si la Promesa ya estaba resuelta en el momento exacto de registrar el callback, nunca de forma síncrona e inmediata en esa misma línea de código.

**Analogía:** una Promesa es como un recibo que te entrega una tintorería al dejar ropa para lavar: el recibo (la Promesa) existe inmediatamente, en estado "pendiente", y representa el compromiso de que en algún momento futuro la ropa (el valor) estará lista (`fulfilled`) o habrá un problema que impidió completarla (`rejected`); el estado final del recibo, una vez determinado, no vuelve a cambiar.

**Diagrama:**

```mermaid
stateDiagram-v2
    [*] --> pending
    pending --> fulfilled: resolve(valor)
    pending --> rejected: reject(error)
    fulfilled --> [*]
    rejected --> [*]
```

#### CÓMO FUNCIONA

1. **Nacimiento inmediato en `pending`:** Al construir `new Promise((resolve, reject) => ...)`, su función ejecutora corre síncronamente y la promesa nace en estado `pending` como compromiso de un resultado futuro.
2. **Transición única e irreversible (`settled`):** Invocar `resolve(valor)` la pasa definitivamente a `fulfilled`, mientras `reject(error)` (o un `throw` dentro del ejecutor o de `Promise.try`) la pasa a `rejected`; cualquier llamada posterior a `resolve`/`reject` se ignora.
3. **Reacción siempre asíncrona:** Cada `.then()` o `.catch()` devuelve una nueva promesa encadenable y programa sus callbacks en la cola de microtareas, incluso si la promesa ya estaba asentada.

#### Conceptos clave
- **Settled (asentada):** Estado definitivo de una promesa cuando deja de estar `pending` (ya sea `fulfilled` o `rejected`) y su resultado no puede volver a cambiar.
- **Encadenamiento (`.then`):** Mecanismo por el cual cada `.then()` devuelve una nueva promesa resuelta con el valor retornado (o desenvuelta si retorna otra promesa).
- **`Promise.try`:** Utilidad ES2025 que ejecuta una función y envuelve tanto su retorno síncrono/asíncrono como cualquier `throw` síncrono en una sola promesa.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```javascript
function buscarGuiaSincronaOAsincrona(codigo) {
  if (!codigo.startsWith('RF-')) throw new Error('código inválido'); // lanzamiento síncrono
  return buscarGuia(codigo); // puede devolver una Promesa
}

Promise.try(buscarGuiaSincronaOAsincrona, '101')
  .catch(error => console.error(error.message)); // captura también el throw síncrono
```

```bash
mkdir ejemplo-promesa
cd ejemplo-promesa
npm init -y
mkdir src
```

```javascript
function buscarGuia(codigo) {
  return new Promise((resolve, reject) => {
    if (!codigo.startsWith('RF-')) return reject(new Error('código inválido'));
    resolve({ codigo, estado: 'EN_RUTA' });
  });
}

buscarGuia('RF-101')
  .then(guia => console.log(guia.estado))
  .catch(error => console.error(error.message))
  .finally(() => console.log('consulta terminada'));
```

```bash
node src/promesa.js
```

> **Trampa común:** Olvidar el `return` antes de `reject(...)` dentro de `new Promise`: si hay código debajo, seguirá ejecutándose después de llamar a `reject` (aunque la segunda llamada a `resolve`/`reject` sea ignorada silenciosamente).

#### Ejercicio verificable 2

En `src/promesa.js`, si invocas `buscarGuia('999')`, ¿qué bloques entre `.then()`, `.catch()` y `.finally()` se ejecutan y en qué orden?

**Respuesta esperada:** Se omite `.then()`, se ejecuta `.catch()` imprimiendo `'código inválido'` y finalmente se ejecuta `.finally()` imprimiendo `'consulta terminada'`.

</details>

### Tema 3: Promise.all, allSettled, race y any · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Elegir entre `Promise.all`, `Promise.allSettled`, `Promise.race` y `Promise.any` según la tolerancia a fallos.
- Construir patrones de *timeout* con `Promise.race` y reportes parciales con `Promise.allSettled`.
- Evitar rechazos tempranos no deseados cuando varias operaciones independientes corren en paralelo.

**Problema real:** Un dashboard carga 4 paneles en paralelo con `Promise.all`; un fallo menor en el servicio de notificaciones rechaza toda la vista y oculta los otros 3 paneles que sí respondieron correctamente, cuando debía usar `Promise.allSettled`.

**Modelo mental:** Todos los combinadores reciben un iterable de promesas que ya están corriendo en paralelo (la concurrencia ocurre al iniciarlas, no dentro del combinador) y difieren únicamente en su condición de cierre: `all` falla rápido al primer rechazo; `allSettled` espera a todas devolviendo `{ status, value | reason }`; `race` adopta el primer estado (éxito o error); `any` espera al primer éxito y solo rechaza con `AggregateError` si todas fallan.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    ASK{"¿Qué resultado necesita el llamador?"}
    ASK -->|"todos o ninguno"| ALL["Promise.all"]
    ASK -->|"reporte de cada operación"| SETTLED["Promise.allSettled"]
    ASK -->|"primera finalizada"| RACE["Promise.race"]
    ASK -->|"primera exitosa"| ANY["Promise.any"]
```

1. **Todo o nada (`Promise.all`) frente a reporte completo (`Promise.allSettled`):** Usa `Promise.all` cuando necesitas todos los resultados y un solo fallo debe abortar (*fail-fast*); usa `Promise.allSettled` (por ejemplo en un dashboard de varios paneles) para recoger el estado `fulfilled` o `rejected` de cada operación sin perder las exitosas.
2. **Primera en terminar (`Promise.race`):** Resuelve o rechaza con la primera promesa que se asiente, útil para imponer *timeouts* compitiendo una petición contra un temporizador.
3. **Primera exitosa (`Promise.any`):** Ignora rechazos individuales hasta obtener el primer éxito (ideal para espejos o cachés redundantes) y solo falla con `AggregateError` si todas rechazan.

#### Conceptos clave
- **Fail-fast (`Promise.all`):** Estrategia que rechaza la promesa combinada en el instante en que cualquiera de las promesas de entrada es rechazada.
- **`Promise.allSettled`:** Combinador que espera a que todas las promesas terminen y entrega un array de resultados individuales (`fulfilled` o `rejected`).
- **`AggregateError`:** Error compuesto que agrupa los múltiples motivos de rechazo cuando todas las promesas pasadas a `Promise.any` fallan.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-combinadores
cd ejemplo-combinadores
npm init -y
mkdir src
```

```javascript
const ok = Promise.resolve('ubicación');
const falla = Promise.reject(new Error('foto no disponible'));

const resultados = await Promise.allSettled([ok, falla]);
console.log(resultados.map(resultado => resultado.status));

try {
  await Promise.all([ok, falla]);
} catch (error) {
  console.log('all rechazó:', error.message);
}
```

```bash
node src/combinadores.js
```

**Trampa común:** Pensar que `Promise.race` cancela las promesas perdedoras tras ganar el timeout: las demás peticiones siguen ejecutándose en segundo plano salvo que las abortes explícitamente con `AbortController`.

#### Ejercicio verificable 3

Al ejecutar `node src/combinadores.js`, ¿qué devuelve `resultados.map(resultado => resultado.status)` y qué diferencia habría si usases `Promise.any([ok, falla])`?

**Respuesta esperada:** `resultados.map(...)` imprime `['fulfilled', 'rejected']` porque `Promise.allSettled` reporta cada resultado sin lanzar excepción; `Promise.any([ok, falla])` resolvería directamente con `'ubicación'` ignorando el rechazo de `falla`.

</details>

### Tema 4: El motor V8 — JIT y AST · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Describir las etapas del motor V8 desde el código fuente hasta el código máquina optimizado (AST, Ignition y TurboFan).
- Inspeccionar un AST real en Node.js usando herramientas como `acorn`.
- Explicar qué provoca una deoptimización (*bailout*) al mezclar formas de objetos inconsistentes.

**Problema real:** Una función crítica de cálculo recibe objetos con propiedades en distinto orden o tipos cambiantes (`peso` a veces `number` y a veces `string`); el JIT de V8 invalida sus suposiciones de *Hidden Class* (*inline cache megamorphic*), provocando deoptimizaciones repetidas y picos de latencia en el render o servidor.

**Modelo mental:** V8 no ejecuta código fuente ni texto directamente: el *Parser* lo transforma en un AST (*Abstract Syntax Tree*); luego el intérprete **Ignition** genera *bytecode* para arrancar rápido y recolecta perfilado de tipos; cuando una función se vuelve "caliente" (*hot*), el compilador JIT **TurboFan** (y Maglev) la compila a código máquina asumiendo tipos estables, volviendo al *bytecode* (*deopt*) si esas suposiciones se rompen.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    SOURCE["Código fuente"] --> AST["Parser y AST"] --> IGNITION["Ignition: bytecode"] --> HOT{"¿caliente?"}
    HOT -->|"sí"| TURBO["TurboFan"]
    HOT -->|"no"| STAY["sigue en bytecode"]
    TURBO -->|"deoptimización"| IGNITION
```

1. **Arranque rápido (Parser → AST → Ignition):** V8 parsea el código fuente en un Árbol de Sintaxis Abstracta (AST) y el intérprete `Ignition` lo compila a *bytecode* compacto para comenzar a ejecutar de inmediato mientras recopila tipos observados.
2. **Optimización en caliente con `TurboFan`:** Si una función se ejecuta muchas veces (*hot*), V8 la promueve al compilador JIT `TurboFan`, que genera código máquina muy rápido asumiendo que las formas de objetos (*Hidden Classes*) y tipos se mantendrán estables.
3. **Deoptimización ante cambios de forma:** Si de pronto esa función recibe tipos o estructuras de objeto distintas a las perfiladas, TurboFan descarta el código optimizado y vuelve al *bytecode* de `Ignition`, perdiendo el beneficio de velocidad.

#### Conceptos clave
- **AST (Abstract Syntax Tree):** Representación en árbol de la estructura sintáctica del código generada por el parser antes de producir *bytecode*.
- **Ignition:** Intérprete de V8 que compila el AST a *bytecode* compacto y recopila retroalimentación de tipos durante la ejecución.
- **Deoptimización:** Retroceso de TurboFan hacia *bytecode* de Ignition cuando una función compilada recibe tipos distintos a los asumidos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-ast
cd ejemplo-ast
npm init -y
npm install acorn
mkdir src
```

```javascript
// src/regla.js
export const tarifa = peso => peso * 2500;
```

```javascript
// src/ast.mjs
import { readFile } from 'node:fs/promises';
import { parse } from 'acorn';

const codigo = await readFile('src/regla.js', 'utf8');
const ast = parse(codigo, { ecmaVersion: 'latest', sourceType: 'module' });
console.log(ast.type, ast.body[0].type);
```

```bash
node src/ast.mjs
```

**Trampa común:** Escribir micro-optimizaciones manuales prematuras o asumir que una función de prueba ejecutada 10 veces ya fue compilada por TurboFan: sin suficiente ejecución repetida (*hot path*), solo corre en Ignition y tus mediciones no reflejan el comportamiento optimizado.

#### Ejercicio verificable 4

En `src/ast.mjs`, ¿qué representa `ast.type` (`'Program'`) y `ast.body[0].type` (`'ExportNamedDeclaration'`) al parsear `src/regla.js`, y en qué fase ocurre un `SyntaxError` frente a un `TypeError`?

**Respuesta esperada:** `ast.type` es `'Program'` (raíz del módulo) y `ast.body[0].type` es `'ExportNamedDeclaration'` (la sentencia `export const tarifa = ...`); un `SyntaxError` ocurre temprano durante la fase de parsing al construir el AST, mientras un `TypeError` ocurre después en tiempo de ejecución.

</details>

### Tema 5: Stack, Heap y Garbage Collection · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Distinguir qué vive en el *Stack* (marcos, primitivos locales y punteros) frente al *Heap* (objetos, arrays y closures).
- Identificar referencias retenidas inadvertidamente (closures, cachés sin límite, listeners sin limpiar) que provocan fugas de memoria.
- Comprender el algoritmo *Mark-and-Sweep* del *Garbage Collector* sin asumir el instante exacto de recolección.

**Problema real:** Una caché en memoria implementada como `const cache = new Map()` acumula resultados por cada búsqueda del usuario sin límite ni política de desalojo (LRU); tras horas de uso en una SPA o servidor Node, el *Heap* alcanza su límite y el proceso muere con `FATAL ERROR: JavaScript heap out of memory`.

**Modelo mental:** El *Garbage Collector* de V8 parte desde las raíces (*GC roots*: objeto global, marcos activos en el *Call Stack* y referencias de entorno) y recorre el grafo de punteros en el *Heap* (*Mark*). Todo objeto alcanzable desde alguna raíz sobrevive; todo objeto inalcanzable queda marcado para ser reclamado (*Sweep*), sin importar si tiene referencias circulares internas entre sí.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    ROOTS["raíces: globales y stack"] --> LIVE["objetos alcanzables en heap"]
    HEAP["heap"] --> MARK["Mark: marcar alcanzables"] --> SWEEP["Sweep: liberar no marcados"]
    LIVE --> MARK
```

1. **Partida desde las raíces (*GC roots*):** El recolector de basura de V8 identifica las referencias raíz activas: el objeto global, los marcos vigentes en el *Call Stack* y los entornos de *closure* aún vivos.
2. **Fase *Mark* (alcanzabilidad en el Heap):** Recorre el grafo de punteros desde esas raíces marcando cada objeto alcanzable dentro del *Heap*.
3. **Fase *Sweep* (liberación):** Todo objeto no marcado se considera inaccesible y su memoria se recupera; si una caché global `Map` sin límite mantiene punteros a objetos viejos, siguen marcados como alcanzables y provocan un *memory leak*.

#### Conceptos clave
- **Heap:** Región de memoria dinámica donde el motor asigna objetos, arrays y entornos de *closure* de tamaño variable.
- **Alcanzabilidad (reachability):** Criterio del GC según el cual un objeto permanece vivo si existe al menos una cadena de referencias desde una raíz activa hasta él.
- **Memory leak (fuga de memoria):** Retención accidental de objetos ya inútiles mediante referencias activas (globales, mapas sin cota o listeners) que impide al GC liberarlos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-memoria-js
cd ejemplo-memoria-js
npm init -y
mkdir src
```

```javascript
const original = { estado: 'CREADA' };
const alias = original;
alias.estado = 'EN_RUTA';
console.log(original.estado, original === alias);

function desbordar() {
  return desbordar();
}

try {
  desbordar();
} catch (error) {
  console.log(error.name);
}
```

```bash
node src/memoria.js
```

**Trampa común:** Creer que dos objetos con referencia circular (`a.ref = b; b.ref = a`) provocan fuga de memoria en JS moderno: el algoritmo *Mark-and-Sweep* moderno no se basa en conteo simple de referencias, así que si ni `a` ni `b` son alcanzables desde una raíz, ambos son recolectados.

#### Ejercicio verificable 5

Al ejecutar `node src/memoria.js`, ¿qué imprimen las dos líneas de `console.log` y qué estructura de memoria se desborda en `desbordar()`?

**Respuesta esperada:** La primera línea imprime `'EN_RUTA' true` porque `original` y `alias` apuntan al mismo objeto en el *Heap*; la segunda imprime `'RangeError'` porque la recursión sin caso base agota el *Call Stack* (`Maximum call stack size exceeded`).

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **El Event Loop**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Asincronía I — Event Loop y Promesas** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Una función `async` llama `datos = fetch('/api/user')` olvidando `await` y luego lee `datos.json()`. ¿Qué objeto recibe `datos` en realidad?

#### Procedimiento recomendado antes de programar (Asincronía I — Event Loop y Promesas)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Asincronía I — Event Loop y Promesas** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Asincronía I — Event Loop y Promesas** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Asincronía I — Event Loop y Promesas** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Asincronía I — Event Loop y Promesas** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **Asincronía I — Event Loop y Promesas** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **Asincronía I — Event Loop y Promesas** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 5](/curso/javascript/5) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 7](/curso/javascript/7).
