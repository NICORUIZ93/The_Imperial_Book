# Módulo 7: Asincronía II — async/await y fetch

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Asincronía II — async/await y fetch**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **async/await sobre promesas**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Asincronía II — async/await y fetch**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
JavaScript es un lenguaje de **un solo hilo de ejecución** apoyado en un **Event Loop**, Call Stack, Web APIs y colas de microtareas (Promises) y macrotareas (`setTimeout`). Los objetos se enlazan por cadena de prototipos, las funciones forman clausuras (*closures*) sobre su ámbito léxico y nunca debes bloquear el hilo principal con cómputo síncrono pesado. En este módulo aplicas exactamente ese principio al trabajar con **Asincronía II — async/await y fetch**.

**Ficha conceptual (las 5 preguntas clave para Asincronía II — async/await y fetch):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Asincronía II — async/await y fetch** dentro de `javascript`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Asincronía II — async/await y fetch** en proyectos de javascript. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `javascript`. |
| **Por qué se aplica aquí** | Porque dominar **Asincronía II — async/await y fetch** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Asincronía II — async/await y fetch**. |


### Tema 1: async/await sobre promesas · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Escribir flujos asíncronos lineales con `async` / `await` sobre promesas existentes.
- Distinguir operaciones secuenciales dependientes de operaciones independientes ejecutables en paralelo con `Promise.all`.
- Demostrar empíricamente que `await` suspende únicamente la función `async` actual sin bloquear el hilo principal.

**Problema real:** Un cargador de perfil ejecuta `const usuario = await fetchUser(); const pedidos = await fetchOrders(); const alertas = await fetchAlerts();` en serie aunque ninguna petición dependa de la anterior, triplicando el tiempo de carga percibido por el usuario (*waterfall* innecesario).

**Modelo mental:** Una función `async` siempre devuelve una `Promise`. Al encontrar `await promesa`, el motor suspende la ejecución de **esa función** y guarda su continuación; el hilo queda libre para atender eventos, renders u otras funciones, y cuando la promesa se resuelve, la continuación se agenda como *microtask* en el *Event Loop*.

#### CÓMO FUNCIONA
```mermaid
sequenceDiagram
    participant UI as Interfaz de la app
    participant F as función async
    participant API as API
    UI->>F: consultarGuia()
    F->>API: await fetch(...)
    Note over F: se pausa solo esta función
    API-->>F: respuesta
    F-->>UI: Promise con la guía
```

1. **Invocación que siempre retorna una `Promise`:** Cuando la interfaz llama a `consultarGuia()` (marcada `async`), recibe de inmediato una `Promise` pendiente mientras el cuerpo empieza a correr hasta el primer `await`.
2. **Pausa local sin bloquear el hilo:** Al llegar a `await fetch(...)`, solo se suspende esta función `async`; el hilo principal queda libre para atender clics y animaciones mientras la API procesa la solicitud.
3. **Reanudación automática como microtarea:** Cuando la respuesta llega, el motor reanuda `consultarGuia()` con el valor desenvuelto y resuelve la `Promise` devuelta a la UI (y si lanzas varias peticiones independientes, conviene lanzarlas con `Promise.all` para evitar un *waterfall*).

#### Conceptos clave
- **`async`:** Modificador que convierte el retorno de una función en una `Promise` y habilita la palabra clave `await` en su cuerpo.
- **`await`:** Operador que suspende la función `async` hasta que la promesa derecha se resuelve o rechaza, devolviendo el valor desenvuelto o lanzando el error.
- **Waterfall asíncrono:** Cadena secuencial de `await` independientes que impide la concurrencia y suma innecesariamente sus latencias.

#### Vista previa visual: Estados explícitos de UI con `async/await` (`loading` / `ok` / `error`)

```preview
<style>
  .bar { display: flex; gap: 8px; margin-bottom: 10px; }
  button { padding: 6px 10px; border-radius: 6px; border: 1px solid var(--border); background: var(--card); color: var(--fg); cursor: pointer; font-size: 12px; }
  .primary { background: var(--accent); color: #fff; border-color: transparent; }
  .status { padding: 10px; border-radius: 8px; border: 1px solid var(--border); background: var(--card); font-size: 13px; }
</style>
<div class="bar">
  <button class="primary" id="ok">Simular fetch exitoso</button>
  <button id="fail">Simular error de red</button>
</div>
<div class="status" id="st">Listo para consultar el API de envíos.</div>
<script>
  const st = document.getElementById('st');
  async function consultar(debeFallar) {
    st.textContent = '⏳ Cargando datos del servidor...';
    try {
      await new Promise((res, rej) => setTimeout(() => debeFallar ? rej(new Error('HTTP 503 · Servicio temporalmente no disponible')) : res(), 550));
      st.textContent = '✓ 200 OK · Pedido RF-4471 entregado en recepción (14:05).';
    } catch (err) {
      st.textContent = '✕ Error capturado en try/catch: ' + err.message;
    }
  }
  document.getElementById('ok').onclick = () => consultar(false);
  document.getElementById('fail').onclick = () => consultar(true);
</script>
```

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-async-await
cd ejemplo-async-await
npm init -y
mkdir src
```

```javascript
const esperar = (ms, valor) => new Promise(resolve => setTimeout(() => resolve(valor), ms));

async function consultarSecuencial() {
  const guia = await esperar(50, 'RF-101');
  const ruta = await esperar(50, `ruta-${guia}`);
  return ruta;
}

async function consultarEnParalelo() {
  return Promise.all([esperar(50, 'RF-101'), esperar(50, 'RF-102')]);
}

console.time('secuencial');
console.log(await consultarSecuencial());
console.timeEnd('secuencial');
console.time('paralelo');
console.log(await consultarEnParalelo());
console.timeEnd('paralelo');
```

```bash
node src/consultas.js
```

> **Trampa común:** Usar `array.forEach(async item => await procesar(item))`: `forEach` no espera promesas, dispara todas las iteraciones a la vez y continúa inmediatamente a la línea siguiente antes de que terminen. Usa `for...of` para ejecución secuencial o `Promise.all(array.map(...))` para concurrencia.

#### Ejercicio verificable 1

En `src/consultas.js`, ¿aproximadamente cuánto tarda `consultarSecuencial()` frente a `consultarEnParalelo()` y por qué `consultarEnParalelo()` no necesita `await` antes de `return Promise.all(...)`?

**Respuesta esperada:** `consultarSecuencial()` tarda ~100 ms (50 ms + 50 ms) mientras `consultarEnParalelo()` tarda ~50 ms porque ambas promesas corren concurrentemente; no requiere `await` antes del `return` porque la función `async` ya devuelve la promesa de `Promise.all` (aunque dentro de un `try/catch` sí haría falta `return await` para capturar rechazos localmente).

</details>

### Tema 2: try/catch en flujos asíncronos · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Capturar rechazos asíncronos con `try/catch/finally` asegurando la limpieza del estado de carga en la UI.
- Verificar explícitamente `response.ok` tras `fetch()`, ya que los códigos HTTP 4xx y 5xx no rechazan la promesa.
- Preservar la causa original de un fallo usando `{ cause }` y validar instancias reales con `Error.isError`.

**Problema real:** Un componente React muestra un spinner infinito porque `fetch('/api/usuarios')` responde HTTP `500`, `try` no comprueba `r.ok`, `r.json()` falla al parsear HTML de error o el manejador oculta el spinner solo al final del camino feliz omitiendo el bloque `finally`.

**Modelo mental:** Dentro de una función `async`, `await promesaRechazada` transforma el rechazo asíncrono en una excepción lanzada en ese punto exacto de la función, permitiendo que `try/catch/finally` funcione igual que con código síncrono. `fetch` solo rechaza por fallos de red o cancelación, nunca por respuestas HTTP válidas como 404 o 500.

#### Conceptos clave
- **`response.ok`:** Booleano de `Response` que es `true` únicamente para códigos de estado HTTP entre `200` y `299`.
- **Bloque `finally`:** Sección garantizada de ejecución tras `try` o `catch`, ideal para restablecer indicadores de carga (`loading = false`).
- **Encadenamiento de causa (`{ cause }`):** Opción estándar del constructor `Error(msg, { cause })` que conserva la excepción original sin perder contexto técnico.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```javascript
function normalizarRechazo(valor) {
  if (!Error.isError(valor)) {
    return new TypeError('Se recibió un valor que no es Error', { cause: valor });
  }
  return valor;
}
```

```bash
mkdir ejemplo-errores-async
cd ejemplo-errores-async
npm init -y
mkdir src
```

```js
async function obtenerUsuarios() {
  try {
    const r = await fetch(url);
    if (!r.ok) throw new Error(`HTTP ${r.status}`); // fetch NO rechaza por 404/500 solo
    return await r.json();
  } catch (error) {
    console.error("Fallo:", error.message);
    return []; // valor por defecto controlado
  } finally {
    ocultarIndicadorDeCarga(); // se ejecuta siempre, éxito o error
  }
}
```

```bash
node src/errores-asincronos.js
```

> **Trampa común:** Escribir `return promesa` dentro de un bloque `try` sin `await`: la función retorna inmediatamente la promesa pendiente y sale del `try/catch`, por lo que un rechazo posterior nunca entrará en el `catch` ni esperará a `finally` correctamente. Usa `return await promesa` dentro de `try`.

#### Ejercicio verificable 2

En `obtenerUsuarios()`, si el servidor devuelve un estado HTTP `404` con cuerpo vacío, ¿qué línea dispara el paso al bloque `catch` y qué valor acaba devolviendo la función?

**Respuesta esperada:** La línea `if (!r.ok) throw new Error(\`HTTP ${r.status}\`);` lanza `Error: HTTP 404`, el `catch` registra el fallo y devuelve `[]`, y el `finally` ejecuta `ocultarIndicadorDeCarga()`.

</details>

### Tema 3: fetch API y AbortController · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Cancelar peticiones `fetch` obsoletas en vuelo conectando un `AbortController` mediante `signal`.
- Distinguir una cancelación intencional (`AbortError`) de un fallo real de red para no mostrar falsos mensajes de error al usuario.
- Eliminar condiciones de carrera donde respuestas antiguas lentas sobrescriben búsquedas más recientes.

**Problema real:** Un usuario teclea rápido `"a"` y luego `"abc"` en un buscador: la respuesta de `"abc"` llega en 80 ms, pero la de `"a"` tarda 400 ms y al resolver al final sobrescribe la pantalla con resultados viejos de `"a"`.

**Modelo mental:** `AbortController` actúa como un interruptor remoto desacoplado: entregas su propiedad de solo lectura `controller.signal` a `fetch` (o `addEventListener`). Al invocar `controller.abort()`, el navegador marca la señal como abortada, corta la petición de red subyacente y rechaza la promesa con un error cuyo `name === 'AbortError'`.

#### Conceptos clave
- **`AbortController`:** Objeto controlador con un método `.abort()` que permite cancelar una o más operaciones asíncronas vinculadas a su `signal`.
- **`AbortSignal`:** Token de solo lectura pasado en `{ signal }` a `fetch` u otras APIs para escuchar notificaciones de cancelación.
- **Condición de carrera (race condition):** Bug en el que el orden no determinista de llegada de operaciones concurrentes produce un estado final incorrecto.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-fetch-abort
cd ejemplo-fetch-abort
npm init -y
mkdir src
```

```js
const controlador = new AbortController();
fetch(url, { signal: controlador.signal })
  .catch(error => {
    if (error.name === "AbortError") console.log("petición cancelada");
  });
// en una interacción posterior del usuario (nueva búsqueda):
controlador.abort(); // cancela la petición anterior en curso
```

```bash
node src/busqueda-cancelable.js
```

**Trampa común:** Reutilizar el mismo `AbortController` ya abortado para la siguiente búsqueda: una vez que `signal.aborted` es `true`, cualquier nuevo `fetch(..., { signal })` se rechaza al instante. Crea un `new AbortController()` nuevo por cada solicitud.

#### Ejercicio verificable 3

Si el usuario dispara una segunda búsqueda que llama a `controlador.abort()` mientras la primera petición sigue esperando al servidor, ¿qué imprime el bloque `.catch` y cómo evitas mostrar una alerta roja de error al usuario?

**Respuesta esperada:** El `.catch` recibe un error con `error.name === 'AbortError'` e imprime `'petición cancelada'`; para no mostrar alerta en UI, retornas temprano cuando `error.name === 'AbortError'` antes de actualizar el estado de error.

</details>

### Tema 4: Reintentos y timeouts manuales · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Implementar una política acotada de reintentos con espera progresiva (*backoff*) solo para operaciones seguras o idempotentes.
- Limitar el tiempo máximo de espera de una promesa usando `Promise.race` (o `AbortSignal.timeout`).
- Evitar tormentas de reintentos (*thundering herd*) cuando un backend está saturado aplicando *jitter* aleatorio.

**Problema real:** Una app reintenta automáticamente un `POST /pagos` sin idempotencia cuando la respuesta tarda más de 2 segundos, o reintenta sin espera cada 0 ms un servicio caído, generando cargos duplicados o tumbando por completo el servidor al recuperarse.

**Modelo mental:** La resiliencia combina tres salvaguardas: **timeout** (no esperar indefinidamente), **límite de intentos + backoff** (espaciar reintentos crecientemente con variación aleatoria/*jitter*), e **idempotencia** (reintentar solo lecturas `GET` o mutaciones con clave de idempotencia, nunca fallos definitivos de cliente como `400` o `404`).

#### Conceptos clave
- **Backoff exponencial:** Estrategia que incrementa el tiempo de espera entre intentos fallidos consecutivos para aliviar la carga del servidor.
- **Jitter:** Variación aleatoria añadida al tiempo de backoff para evitar que miles de clientes reintenten exactamente en el mismo milisegundo.
- **Idempotencia:** Propiedad de una operación que produce el mismo efecto si se ejecuta una vez o varias veces (ej. `GET`, `PUT` o `POST` con clave única).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-reintentos
cd ejemplo-reintentos
npm init -y
mkdir src
```

```js
async function fetchConReintentos(url, intentos = 3) {
  for (let i = 0; i < intentos; i++) {
    try {
      const r = await fetch(url);
      if (r.ok) return await r.json();
    } catch { /* reintenta */ }
    await new Promise(res => setTimeout(res, 300 * (i + 1))); // backoff
  }
  throw new Error("Falló tras varios intentos");
}

function conTimeout(promesa, ms) {
  const timeout = new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), ms));
  return Promise.race([promesa, timeout]);
}
```

```bash
node src/resiliencia.js
```

**Trampa común:** Reintentar errores HTTP `400`, `401` o `404` igual que errores `503` o de red: una petición mal formada nunca tendrá éxito al reintentarse y solo desperdicia cuota y latencia; lanza de inmediato ante errores 4xx no recuperables.

#### Ejercicio verificable 4

En `fetchConReintentos(url, 3)`, ¿cuánto espera el bucle después del primer fallo y después del segundo fallo, y qué pasa si `conTimeout(promesa, 500)` vence antes de que `promesa` responda?

**Respuesta esperada:** Espera `300 ms` tras el primer fallo (`i = 0`) y `600 ms` tras el segundo (`i = 1`); en `conTimeout`, la promesa del timer rechaza primero con `Error('timeout')` y `Promise.race` rechaza inmediatamente a los 500 ms.

</details>

### Tema 5: Generadores — function*, yield y yield* · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Crear secuencias bajo demanda (*lazy evaluation*) con funciones generadoras `function*` y `yield`.
- Controlar manualmente el avance de un generador mediante `.next()` o consumirlo con `for...of`.
- Delegar subsecuencias completas limpiamente mediante `yield*`.

**Problema real:** Un módulo de exportación carga en memoria un array gigante con 500 000 registros transformados de golpe antes de procesar el primer lote, disparando el consumo de RAM cuando el usuario o el consumidor solo necesitaba las primeras páginas.

**Modelo mental:** A diferencia de una función normal que corre hasta `return`, invocar una `function*` no ejecuta su cuerpo de inmediato: devuelve un objeto generador suspendido. Cada llamada a `.next()` reanuda la ejecución conservando sus variables locales en memoria hasta encontrar el siguiente `yield valor`, donde vuelve a pausarse devolviendo `{ value, done: false }`.

#### Conceptos clave
- **Evaluación perezosa (lazy evaluation):** Cálculo de valores uno a uno bajo demanda en lugar de construir toda la colección en memoria por adelantado.
- **`yield`:** Palabra clave que pausa una función generadora y emite un valor al consumidor en la respuesta de `.next()`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-generadores
cd ejemplo-generadores
npm init -y
mkdir src
```

```js
function* paginarEntregas(entregas, tamano) {
  // La validación protege la condición de avance del ciclo.
  if (!Number.isInteger(tamano) || tamano <= 0) {
    throw new RangeError("tamano debe ser un entero mayor que cero");
  }

  for (let inicio = 0; inicio < entregas.length; inicio += tamano) {
    // yield pausa aquí; la siguiente iteración continúa después de esta línea.
    yield entregas.slice(inicio, inicio + tamano);
  }
}

const entregas = [
  { numero: "RF-101", prioridad: true },
  { numero: "RF-102", prioridad: false },
  { numero: "RF-103", prioridad: false },
];

const paginas = paginarEntregas(entregas, 2);
console.log("Primera solicitud:", paginas.next());
console.log("Segunda solicitud:", paginas.next());
console.log("Fin:", paginas.next());
```

```bash
node src/generadores.js
```

**Trampa común:** Validar los argumentos al inicio de una `function*` esperando que `paginarEntregas(entregas, 0)` lance el `RangeError` en el acto: dentro de un generador, el cuerpo no corre hasta la primera llamada a `.next()`, así que la excepción se retrasa hasta entonces.

#### Ejercicio verificable 5

Al ejecutar `node src/generadores.js`, ¿qué objetos exactos imprimen la primera, segunda y tercera llamada a `paginas.next()`?

**Respuesta esperada:** Primera: `{ value: [ { numero: 'RF-101', prioridad: true }, { numero: 'RF-102', prioridad: false } ], done: false }`; segunda: `{ value: [ { numero: 'RF-103', prioridad: false } ], done: false }`; tercera: `{ value: undefined, done: true }`.

</details>

### Tema 6: Proxies y Reflect · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Interceptar operaciones de lectura y escritura sobre un objeto mediante trampas (`get`, `set`) de `Proxy`.
- Preservar el comportamiento estándar del lenguaje y herencia de `this` usando `Reflect.get` y `Reflect.set`.
- Evaluar cuándo conviene usar `Proxy` (auditoría, reactividad, bordes) frente a métodos explícitos de dominio.

**Problema real:** Un trap `set(target, prop, val)` escribe directamente `target[prop] = val` y olvida retornar `true` (o ignora `receiver`); en modo estricto lanza `TypeError: 'set' on proxy: trap returned falsy`, o rompe *setters* heredados al enlazar mal `this`.

**Modelo mental:** Un `Proxy(target, handler)` envuelve un objeto destino interponiendo trampas sobre operaciones internas del motor (`[[Get]]`, `[[Set]]`, `[[HasProperty]]`). `Reflect` expone exactamente esas operaciones primitivas del motor como funciones, garantizando que el trap `set` devuelva el booleano requerido y pase el `receiver` correcto si el prototipo usa *getters* o *setters*.

#### Conceptos clave
- **Proxy:** Envoltorio transparente que intercepta operaciones fundamentales sobre un objeto objetivo (*target*) mediante funciones trampa (*traps*).
- **Trap (trampa):** Método del objeto `handler` (`get`, `set`, `has`, `apply`) que se ejecuta en lugar de la operación nativa por defecto.
- **`Reflect`:** Objeto estándar cuyos métodos reflejan las operaciones internas de JavaScript y retornan indicadores booleanos seguros para delegar desde un `Proxy`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-proxy
cd ejemplo-proxy
npm init -y
mkdir src
```

```js
"use strict";

const estadosPermitidos = new Set(["CREADA", "EN_RUTA", "ENTREGADA"]);
const entrega = { numero: "RF-201", estado: "CREADA" };

const entregaAuditada = new Proxy(entrega, {
  set(target, propiedad, valor, receiver) {
    // Esta validación protege datos que llegan desde el borde de la aplicación.
    if (propiedad === "estado" && !estadosPermitidos.has(valor)) {
      throw new TypeError(`Estado no permitido: ${valor}`);
    }

    console.log(`AUDITORÍA ${String(propiedad)}: ${target[propiedad]} -> ${valor}`);
    // Reflect respeta accesores, herencia y el booleano real de la operación.
    return Reflect.set(target, propiedad, valor, receiver);
  },

  get(target, propiedad, receiver) {
    return Reflect.get(target, propiedad, receiver);
  },
});

entregaAuditada.estado = "EN_RUTA";
console.log(`${entregaAuditada.numero}: ${entregaAuditada.estado}`);
```

```bash
node src/proxy.js
```

**Trampa común:** Mutar `entrega.estado = 'INVALIDO'` directamente sobre el objeto original en lugar de sobre `entregaAuditada` creyendo que el proxy protege el objeto interno: el `Proxy` solo intercepta accesos realizados a través de la referencia envuelta.

#### Ejercicio verificable 6

En `src/proxy.js`, ¿qué ocurre si intentas ejecutar `entregaAuditada.estado = 'PERDIDA'` y por qué `set` utiliza `Reflect.set(target, propiedad, valor, receiver)` en vez de `target[propiedad] = valor`?

**Respuesta esperada:** Lanza `TypeError: Estado no permitido: PERDIDA` antes de modificar `entrega`; se usa `Reflect.set(...)` porque devuelve automáticamente el booleano (`true`/`false`) que exige el contrato del trap `set` en modo estricto y preserva el `receiver` correcto ante prototipos con *setters*.

</details>

### Tema 7: Streams web: leer una respuesta de fetch por partes · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Consumir `respuesta.body` como un `ReadableStream` progresivo mediante `for await...of` sin esperar a descargar toda la respuesta.
- Encadenar transformaciones de bytes a líneas de texto con `TextDecoderStream` y `TransformStream`.
- Gestionar fragmentos divididos arbitrariamente entre paquetes de red usando un acumulador (`resto`).

**Problema real:** Un cliente de streaming o IA asume que cada trozo (`chunk`) recibido de `fetch` equivale exactamente a una línea o mensaje completo; cuando la red divide un mensaje UTF-8 o una línea JSON a la mitad entre dos paquetes, el parser falla intermitentemente con caracteres corruptos o JSON truncado.

**Modelo mental:** Web Streams modela datos continuos con *backpressure* mediante tuberías: `ReadableStream` (fuente en `response.body`) -> `pipeThrough(TextDecoderStream)` (decodifica bytes UTF-8 respetando caracteres multibyte partidos entre trozos) -> `pipeThrough(TransformStream)` (acumula bytes parciales hasta detectar `
` y emite líneas enteras) -> consumidor `for await`.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    S["Servidor<br/>envía paradas"] -->|bytes en trozos| B["respuesta.body<br/>ReadableStream"]
    B --> D["TextDecoderStream<br/>bytes a texto"]
    D --> T["separarLineas()<br/>TransformStream"]
    T --> L["for await<br/>una línea por vez"]
```

1. **Recepción progresiva de bytes (`ReadableStream`):** A medida que el servidor envía paradas en trozos, `respuesta.body` expone un `ReadableStream` de `Uint8Array` sin esperar a que termine toda la descarga en memoria.
2. **Decodificación y segmentación segura (`TransformStream`):** `pipeThrough(new TextDecoderStream())` convierte los bytes a UTF-8 protegiendo caracteres multibyte partidos entre paquetes, y `separarLineas()` acumula fragmentos incompletos hasta emitir líneas enteras.
3. **Consumo controlado con `for await`:** El bucle `for await` procesa cada línea completa conforme llega con *backpressure* automático, evitando fallos de parseo por trozos cortados a la mitad.

#### Conceptos clave
- **`ReadableStream`:** Flujo estándar legible trozo a trozo expuesto por `response.body` en `fetch`.
- **`TransformStream`:** Etapa intermedia con un lado escribible y otro legible que transforma trozos entrantes y emite unidades procesadas (`control.enqueue`).
- **`TextDecoderStream`:** Transformador nativo que convierte `Uint8Array` en texto UTF-8 manejando con seguridad caracteres partidos entre fragmentos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```js
import { createServer } from 'node:http';

// Servidor de prueba: envía una parada cada 50 ms.
const servidor = createServer(async (_req, res) => {
  res.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' });
  for (const parada of ['Bodega', 'Calle 26', 'Cliente']) {
    res.write(`${parada}
`);
    await new Promise((listo) => setTimeout(listo, 50));
  }
  res.end();
});
await new Promise((listo) => servidor.listen(0, '127.0.0.1', listo));
const { port } = servidor.address();

// Junta trozos y emite líneas completas.
function separarLineas() {
  let resto = '';
  return new TransformStream({
    transform(trozo, control) {
      const lineas = (resto + trozo).split('
');
      resto = lineas.pop(); // la última puede estar incompleta
      for (const linea of lineas) control.enqueue(linea);
    },
    flush(control) {
      if (resto) control.enqueue(resto);
    },
  });
}

const respuesta = await fetch(`http://127.0.0.1:${port}/paradas`);
const lineas = respuesta.body
  .pipeThrough(new TextDecoderStream())
  .pipeThrough(separarLineas());

for await (const linea of lineas) {
  console.log(`llegó: ${linea}`);
}
servidor.close();
```

```bash
cd academia-labs/javascript/streams-web
node leer-por-partes.mjs
```

```text
llegó: Bodega
llegó: Calle 26
llegó: Cliente
```

**Trampa común:** Olvidar el método `flush(control)` en el `TransformStream` cuando la última línea no termina con `
`: ese último fragmento se quedaría atrapado en la variable `resto` y nunca se emitiría al cerrar el stream.

#### Ejercicio verificable 7

En `separarLineas()`, si el servidor enviara `'Bodega\nCalle '` en el primer paquete y `'26\nCliente'` (sin salto de línea final) en el segundo antes de cerrar con `res.end()`, ¿qué líneas emite `transform` y qué papel cumple `flush`?

**Respuesta esperada:** El primer `transform` emite `'Bodega'` y guarda `'Calle '` en `resto`; el segundo `transform` emite `'Calle 26'` y guarda `'Cliente'` en `resto`; al cerrarse la respuesta, `flush` emite el remanente `'Cliente'`.

</details>

#### Comprueba lo construido

Ejecuta el script con trazado de promesas y verifica en consola que la cadena asíncrona respeta el orden esperado (`Bodega` -> `Calle 26` -> `Cliente`) y maneja errores rechazados mediante `try/catch` sin promesas colgadas (`unhandledRejection`).

```bash
node src/async/flujo-entregas.js
```

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **async/await sobre promesas**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Asincronía II — async/await y fetch** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Al copiar un objeto anidado con `{ ...usuario }`, modificar `copia.direccion.ciudad` altera también al original. Explica por qué la copia superficial falla aquí.

#### Procedimiento recomendado antes de programar (Asincronía II — async/await y fetch)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Asincronía II — async/await y fetch** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Asincronía II — async/await y fetch** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Asincronía II — async/await y fetch** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Asincronía II — async/await y fetch** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **Asincronía II — async/await y fetch** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **Asincronía II — async/await y fetch** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 6](/curso/javascript/6) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 8](/curso/javascript/8).
