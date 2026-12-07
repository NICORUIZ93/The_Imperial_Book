# Módulo 0: Fundamentos de JavaScript con ejemplos independientes

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** Haber completado la capa previa de fundamentos correspondiente en `learning-paths`.
> - **Resultado verificable:** Construir y verificar soluciones prácticas en **javascript** con pruebas reproducibles.
> - **Qué NO cubre (Fuente Única de Verdad):** No re-enseña Git (`git`), Linux (`linux`), SQL (`sql`), Seguridad JWT/OAuth2 (`seguridad`), Mensajería Kafka/RabbitMQ (`mensajeria`) ni Observabilidad (`observabilidad`): consulta los cursos dueños.

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Fundamentos de JavaScript con ejemplos independientes**, comprobando su comportamiento con pruebas reproducibles.

## Antes de comenzar (sin requisitos ocultos)

- Instala **Node.js LTS** (`nodejs.org`), **Git** (`git-scm.com`) y **Visual Studio Code**.
- Abre la terminal integrada en VS Code (o Terminal / PowerShell).
- En la Capa 2 del Tema 1 crearemos juntos tu carpeta viva única `~/labs/javascript/aurora-js` y su `package.json`; todos los módulos siguientes crecerán ahí mismo sin carpetas sueltas.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Variables — `const`, `let` y `var`**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Fundamentos de JavaScript con ejemplos independientes**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
JavaScript es un lenguaje de **un solo hilo de ejecución** apoyado en un **Event Loop**, Call Stack, Web APIs y colas de microtareas (Promises) y macrotareas (`setTimeout`). Los objetos se enlazan por cadena de prototipos, las funciones forman clausuras (*closures*) sobre su ámbito léxico y nunca debes bloquear el hilo principal con cómputo síncrono pesado. En este módulo aplicas exactamente ese principio al trabajar con **Fundamentos de JavaScript con ejemplos independientes**.

**Ficha conceptual (las 5 preguntas clave para Fundamentos de JavaScript con ejemplos independientes):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Fundamentos de JavaScript con ejemplos independientes** dentro de `javascript`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Fundamentos de JavaScript con ejemplos independientes** en proyectos de javascript. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `javascript`. |
| **Por qué se aplica aquí** | Porque dominar **Fundamentos de JavaScript con ejemplos independientes** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Fundamentos de JavaScript con ejemplos independientes**. |


### Tema 1: Variables — `const`, `let` y `var` · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Elegir entre `const` y `let` según si el identificador necesita reasignarse.
- Distinguir la inmutabilidad del enlace (`const`) de la mutación interna de un objeto.
- Explicar por qué `var` ignora el alcance de bloque y provoca fugas silenciosas en bucles y condicionales.

**Problema real:** Un carrito o tablero de envíos declara `var i` dentro de un bucle `for` que registra listeners de clic; al hacer clic en cualquier botón, todos leen el valor final de `i` en lugar de la fila correspondiente porque `var` comparte una única vinculación para toda la función.

**Modelo mental:** El motor JS crea vinculaciones (*bindings*) en el entorno léxico del bloque para `let` y `const`. `const` bloquea la reasignación de esa referencia en la tabla de símbolos, pero no congela las propiedades del objeto en el *heap* al que apunta.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  D["¿El identificador cambiará?"] -->|"no"| C["const"]
  D -->|"sí"| L["let"]
  V["var"] --> X["Solo para comprender código legado"]
```

1. **Regla de decisión por reasignación:** Al declarar un identificador, pregúntate si volverás a apuntarlo a otro valor; si no cambiará de referencia, elige `const` por defecto para que el motor te proteja de reasignaciones accidentales.
2. **Reasignación controlada con `let`:** Cuando el identificador sí debe reasignarse (como un contador o un acumulador dentro de un bucle), `let` crea una vinculación independiente en cada bloque `{ ... }`, evitando que los callbacks compartan una sola variable como ocurría con `var`.
3. **Matiz importante sobre objetos y `var`:** `const` impide reasignar la variable pero permite mutar propiedades internas de un objeto; `var` queda relegado únicamente a comprender código legado por su alcance de función y *hoisting* propenso a errores.

#### Conceptos clave
- **Binding (vinculación):** Asociación entre un identificador y una dirección o valor en el entorno léxico actual.
- **Alcance de bloque:** Visibilidad restringida al par de llaves `{ ... }` donde se declaran `let` y `const`.
- **Mutación vs. reasignación:** Cambiar una propiedad interna (`envio.pesoKg = 2.5`) frente a apuntar la variable a otro valor (`estado = 'en-ruta'`).

#### Instalación del ambiente desde cero (Windows, macOS y Linux)

No damos por instalada ninguna herramienta en tu equipo. Instala **Node.js 22 LTS, npm y navegador moderno (Chrome/Firefox DevTools)** según tu sistema operativo:

| Sistema Operativo | Comando oficial de instalación |
|---|---|
| **Windows 11/10** (PowerShell) | `winget install -e --id OpenJS.NodeJS.LTS Git.Git` |
| **macOS** (Terminal + Homebrew) | `brew install node git` |
| **Linux** (Ubuntu / Debian) | `sudo apt update && sudo apt install -y curl git && curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash - && sudo apt install -y nodejs` |

**Verificación rápida en tu terminal:**
```bash
node -v && npm -v
```

**Si la terminal dice "comando no encontrado" (`PATH`):** cierra y abre una terminal nueva tras instalar; en Windows verifica *Variables de entorno → Path*, y en macOS Apple Silicon comprueba que `/opt/homebrew/bin` esté cargado en `~/.zshrc`.

[Laboratorio visual interactivo: Maquetación CSS (Box Model, Flexbox y CSS Grid)](/visuals/temas/frontend/maquetacion-css-lab.html)

#### Maquetación profesional y buenas prácticas Frontend desde cero
1. **HTML semántico primero:** usa `<header>`, `<nav>`, `<main>`, `<section>`, `<article>` y `<button>` reales en lugar de cadenas de `<div>` con `onclick`.
2. **Box Model predecible:** aplica siempre `*, *::before, *::after { box-sizing: border-box; }` para que `padding` y `border` nunca rompan el ancho calculado.
3. **Flexbox para 1 dimensión, CSS Grid para 2 dimensiones:** usa `display: flex` en barras/alineaciones y `grid-template-columns: repeat(auto-fit, minmax(220px, 1fr))` para grillas *mobile-first* sin media queries frágiles.
4. **Tokens CSS y accesibilidad (WCAG/ARIA):** centraliza colores/espaciados en variables `:root`, respeta contraste ≥ 4.5:1 y conserva siempre el foco visible (`:focus-visible`) para teclado.

#### Vista previa visual: `const`, `let` y Template Literals en acción

Observa cómo `const` fija el precio unitario (no cambia), `let` lleva la cantidad editable y un *template literal* (`\`...\``) actualiza el resumen sin concatenar cadenas a mano:

```preview
<style>
  .card { max-width: 320px; background: var(--card); border: 1px solid var(--border); border-radius: 10px; padding: 14px; }
  .row { display: flex; justify-content: space-between; align-items: center; margin: 10px 0; }
  button { width: 32px; height: 32px; border-radius: 6px; border: 1px solid var(--border); background: var(--bg); color: var(--fg); cursor: pointer; font-weight: 700; }
  .total { font-size: 15px; font-weight: 700; color: var(--accent); margin-top: 8px; }
</style>
<div class="card">
  <strong>Envío Express · Tienda Aurora</strong>
  <div class="row">
    <span>Paquetes (<code id="qty">1</code> × $12.50)</span>
    <div>
      <button id="menos" aria-label="Restar">−</button>
      <button id="mas" aria-label="Sumar">+</button>
    </div>
  </div>
  <div class="total" id="resumen"></div>
</div>
<script>
  const PRECIO_UNITARIO = 12.5; // const: nunca se reasigna
  let cantidad = 1;             // let: cambia con cada clic

  const qtyEl = document.getElementById('qty');
  const resumenEl = document.getElementById('resumen');

  function pintar() {
    qtyEl.textContent = cantidad;
    resumenEl.textContent = `Total por ${cantidad} paquete(s): $${(PRECIO_UNITARIO * cantidad).toFixed(2)}`;
  }
  document.getElementById('mas').onclick = () => { cantidad += 1; pintar(); };
  document.getElementById('menos').onclick = () => { if (cantidad > 1) { cantidad -= 1; pintar(); } };
  pintar();
</script>
```

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

#### Paso 0 — Prepara tu carpeta viva única (solo la primera vez)

```bash
node --version && npm --version
mkdir -p ~/labs/javascript/aurora-js/src && cd ~/labs/javascript/aurora-js
npm init -y
```

**Verificación:** Ya tienes `package.json` y la carpeta `src/` dentro de `~/labs/javascript/aurora-js`. Cada tema siguiente añade archivos aquí sin empezar de cero.

```javascript
// La guía identifica siempre la misma entrega: no se reasigna.
const guia = 'RF-001';

// El estado sí avanza durante el recorrido.
let estado = 'creado';

// const protege la referencia, no congela el objeto.
const envio = { guia, pesoKg: 2 };
envio.pesoKg = 2.5;
estado = 'en-ruta';

console.log(`${envio.guia} | ${estado} | ${envio.pesoKg} kg`);
```

```bash
node src/01-variables.js
```

> **Trampa común:** Suponer que `const envio = { guia, pesoKg: 2 }` hace inmutable al objeto y pasarlo directamente entre componentes esperando que nadie modifique `envio.pesoKg`; `const` solo impide hacer `envio = otroObjeto`.

#### Ejercicio verificable 1

Si agregas `guia = 'RF-002'` después de `const guia = 'RF-001'` y ejecutas `node src/01-variables.js`, ¿qué error lanza el motor y por qué `envio.pesoKg = 2.5` sí se permite?

**Respuesta esperada:** Lanza `TypeError: Assignment to constant variable.` porque `guia` tiene un binding `const` no reasignable; en cambio, `envio.pesoKg = 2.5` modifica una propiedad del objeto referenciado sin cambiar la referencia guardada en `envio`.

</details>

### Tema 2: Tipos primitivos y `typeof` · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Identificar los siete tipos primitivos de JavaScript y sus salidas reales con `typeof`.
- Comprobar explícitamente `null`, arrays y valores numéricos inválidos sin confiar solo en `typeof`.
- Reconocer cuándo usar `Symbol` para claves únicas y `BigInt` para enteros fuera de rango seguro.

**Problema real:** Un validador de formularios verifica `if (typeof payload.conductor === 'object')` antes de leer `payload.conductor.nombre` y se rompe en producción con `TypeError: Cannot read properties of null` porque `typeof null` devuelve `'object'`.

**Modelo mental:** En la representación histórica de valores del motor, `null` comparte la etiqueta de tipo cero con objetos, por eso `typeof null === 'object'`. Los siete primitivos (`string`, `number`, `boolean`, `null`, `undefined`, `symbol`, `bigint`) son valores inmutables por naturaleza, mientras que `Object` y `Array` comparten la categoría `'object'`.

#### Conceptos clave
- **Primitivo:** Valor atómico e inmutable sin métodos propios (el motor los envuelve temporalmente en objetos al acceder a métodos).
- **NaN:** Valor especial de tipo `number` resultante de una operación aritmética inválida; se verifica con `Number.isNaN(x)`.
- **BigInt:** Tipo numérico entero de precisión arbitraria declarado con sufijo `n` para superar `Number.MAX_SAFE_INTEGER`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-tipos
cd ejemplo-tipos
npm init -y
mkdir src
```

```javascript
const envio = {
  guia: 'RF-001',                 // string
  pesoKg: 2.5,                    // number
  entregado: false,               // boolean
  conductor: null,                // ausencia intencional
  observacion: undefined,         // todavía no asignada
  idInterno: Symbol('envio'),      // identificador único
  eventos: 9_007_199_254_740_993n // bigint
};

for (const [campo, valor] of Object.entries(envio)) {
  console.log(campo, typeof valor);
}
console.log('conductor ausente:', envio.conductor === null);
```

```bash
node src/02-tipos.js
```

> **Trampa común:** Validar `typeof valor === 'number'` para aceptar un peso y dejar pasar `NaN` o `Infinity`, ya que `typeof NaN` también devuelve `'number'`; usa `Number.isFinite(valor)` para números utilizables.

#### Ejercicio verificable 2

Al ejecutar `node src/02-tipos.js`, ¿qué imprime `typeof` para `envio.conductor` y qué expresión debes evaluar para saber con certeza si un valor es un array?

**Respuesta esperada:** Para `envio.conductor` (`null`) imprime `'object'`; para comprobar con certeza si un valor es un array debes usar `Array.isArray(valor)` en lugar de `typeof`.

</details>

### Tema 3: Conversión, coerción e igualdad · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Convertir entradas externas de texto a número con `Number(...)` y validar rangos antes de operar.
- Preferir igualdad estricta (`===`) para impedir coerciones implícitas entre tipos distintos.
- Prevenir errores silenciosos al comparar strings vacíos, `0`, `false`, `null` y `undefined`.

**Problema real:** Un filtro de tabla compara `idSeleccionado == idFila` con igualdad flexible; al recibir `""` desde un input vacío, JavaScript lo convierte a `0` y coincide falsamente con el registro cuyo `id` numérico es `0`.

**Modelo mental:** El operador `==` ejecuta el algoritmo abstracto *IsLooselyEqual*, que convierte operandos de distinto tipo hacia números o primitivos antes de comparar. En cambio, `===` exige coincidencia exacta de tipo y valor sin invocar conversiones ocultas.

#### Conceptos clave
- **Coerción implícita:** Conversión automática de tipo aplicada por operadores como `==`, `+` o condiciones truthy/falsy.
- **Conversión explícita:** Transformación intencional mediante `Number(x)`, `String(x)` o `Boolean(x)` seguida de validación.
- **Number.isInteger:** Comprobación estricta que verifica que el valor sea de tipo `number`, finito y sin parte decimal.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-conversion
cd ejemplo-conversion
npm init -y
mkdir src
```

```javascript
function convertirId(texto) {
  const id = Number(texto);
  if (!Number.isInteger(id) || id <= 0) {
    throw new TypeError(`ID inválido: ${texto}`);
  }
  return id;
}

const idHttp = '101';
const idGuardado = 101;
console.log('sin convertir:', idHttp === idGuardado);
console.log('convertido:', convertirId(idHttp) === idGuardado);
```

```bash
node src/03-conversion.js
```

**Trampa común:** Usar `Number(texto)` sin rechazar cadenas vacías o espacios en blanco: `Number('   ')` devuelve `0`, por lo que siempre debes verificar `texto.trim() !== ''` o `id > 0` según la regla de negocio.

#### Ejercicio verificable 3

¿Qué devuelve `convertirId('0')` y `convertirId('12abc')` en el código de `src/03-conversion.js`?

**Respuesta esperada:** Ambas llamadas lanzan `TypeError`: en `'0'` porque `id <= 0`, y en `'12abc'` porque `Number('12abc')` evalúa a `NaN` y `!Number.isInteger(NaN)` resulta `true`.

</details>

### Tema 4: Template literals y mensajes seguros · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Interpolar expresiones en *template literals* multilínea evitando concatenaciones frágiles con `+`.
- Aplicar el operador *nullish coalescing* (`??`) para proveer valores por defecto sin pisar `0` ni `""`.
- Encapsular el formateo de salida en funciones puras fáciles de probar.

**Problema real:** Una vista de resumen usa `envio.pesoKg || 'sin peso'` para un paquete de muestra con `0` kg; el operador `||` trata `0` como *falsy* y muestra `'sin peso'` en pantalla en lugar de `0 kg`.

**Modelo mental:** Dentro de un *template literal* (`` `...${expr}` ``), el motor evalúa cada expresión entre llaves, convierte su resultado con `ToString` y ensambla la cadena final; `??` solo activa el valor alternativo cuando el operando izquierdo es exactamente `null` o `undefined`.

#### Conceptos clave
- **Template literal:** Cadena delimitada por comillas invertidas (`` ` ``) que soporta saltos de línea reales e interpolación `${...}`.
- **Nullish coalescing (`??`):** Operador que devuelve el lado derecho únicamente si el lado izquierdo es `null` o `undefined`.
- **Falsy vs. nullish:** Valores evaluados como `false` en contexto booleano (`0`, `""`, `NaN`, `false`, `null`, `undefined`) frente a solo `null` y `undefined`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-template
cd ejemplo-template
npm init -y
mkdir src
```

```javascript
function resumenEnvio(envio) {
  const destino = envio.destino ?? 'sin destino';
  return `Guía ${envio.guia}: ${envio.estado}\nDestino: ${destino}\nPeso: ${envio.pesoKg} kg`;
}

console.log(resumenEnvio({ guia: 'RF-001', estado: 'en-ruta', pesoKg: 2.5 }));
```

```bash
node src/04-resumen.js
```

**Trampa común:** Insertar objetos sin formatear dentro de `${envio}` produce literalmente `"[object Object]"` en la interfaz de usuario; extrae siempre las propiedades primitivas o formatea antes de interpolar.

#### Ejercicio verificable 4

Si llamas a `resumenEnvio({ guia: 'RF-001', estado: 'en-ruta', destino: '', pesoKg: 2.5 })`, ¿qué imprime en la línea `Destino:` usando `??` frente a usar `||`?

**Respuesta esperada:** Con `??` imprime `Destino: ` (cadena vacía) porque `''` no es `null` ni `undefined`; con `||` imprimiría `Destino: sin destino` porque `''` es falsy.

</details>

### Tema 5: JavaScript en navegador y Node.js · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Separar la lógica pura del lenguaje ECMAScript de las APIs propias del entorno (DOM en navegador vs. `process` en Node.js).
- Compartir un mismo módulo ES (`export`/`import`) entre un script CLI de Node.js y una página web.
- Diagnosticar fallos causados por invocar `document` o `window` en el servidor o en pruebas sin DOM.

**Problema real:** Un módulo de validación compartido importa `window.localStorage` en el nivel superior del archivo; al importarlo desde un script de Node.js o durante SSR, la aplicación colapsa inmediatamente con `ReferenceError: window is not defined`.

**Modelo mental:** El motor JavaScript (como V8) solo implementa la especificación ECMAScript (objetos, funciones, `Promise`, `Map`). Cada *host* inyecta sus APIs globales encima: el navegador provee `window`, `document` y `fetch`, mientras Node.js provee `process`, `fs` y módulos de sistema.

#### CÓMO FUNCIONA
```mermaid
flowchart TB
  R["regla pura resumenEnvio"] --> N["CLI de Node.js"]
  R --> B["interfaz del navegador"]
  N --> P["process y sistema operativo"]
  B --> D["document y DOM"]
```

1. **Núcleo portable en ECMAScript puro:** La función `resumenEnvio` solo depende de sus argumentos y del estándar del lenguaje, por lo que puede importarse como ES Module sin cambios tanto en una CLI de Node.js como en la interfaz del navegador.
2. **Separación de APIs del *host*:** Solo las capas de entrada/salida consumen objetos propios del entorno: la CLI accede a `process` y al sistema operativo en Node.js, mientras el cliente web manipula `document` y el DOM.
3. **Beneficio práctico:** Mantener la regla pura libre de `window` o `fs` permite reutilizarla y probarla en cualquier runtime sin chocar con `ReferenceError: window is not defined`.

#### Conceptos clave
- **Runtime / Host:** Entorno anfitrión (navegador, Node.js, Deno) que ejecuta el motor JS y expone APIs de E/S.
- **Lógica pura:** Código que solo depende de sus argumentos y del estándar ECMAScript, sin acoplarse al DOM ni al sistema de archivos.
- **ES Module (`type="module"`):** Formato estándar de módulos con `import`/`export` compatible de forma nativa con Node.js y navegadores modernos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-entorno-js
cd ejemplo-entorno-js
npm init -y
npm pkg set type=module
mkdir src web
```

```javascript
export function resumenEnvio(envio) {
  const destino = envio.destino ?? 'sin destino';
  return `Guía ${envio.guia}: ${envio.estado}\nDestino: ${destino}\nPeso: ${envio.pesoKg} kg`;
}
```

```javascript
import { resumenEnvio } from './resumen.js';
console.log(resumenEnvio({ guia: 'RF-001', estado: 'en-ruta', pesoKg: 2.5 }));
```

```html
<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <title>Resumen de envío</title>
  </head>
  <body>
    <h1>Resumen de envío</h1>
    <output id="estado" style="white-space: pre-line"></output>
    <script type="module" src="./app.js"></script>
  </body>
</html>
```

```javascript
import { resumenEnvio } from '../src/resumen.js';
const salida = document.querySelector('#estado');
salida.textContent = resumenEnvio({ guia: 'RF-001', estado: 'en-ruta', pesoKg: 2.5 });
```

**Trampa común:** Abrir el HTML directamente con `file://` en el navegador en lugar de servirlo por HTTP (`npx serve` o Vite): los navegadores bloquean `<script type="module">` por política CORS sobre rutas `file://`.

#### Ejercicio verificable 5

¿Por qué `src/resumen.js` puede importarse tanto en `node` como en `web/app.js`, mientras que ejecutar `web/app.js` con `node` fallaría?

**Respuesta esperada:** Porque `src/resumen.js` solo utiliza sintaxis y funciones estándar de ECMAScript, mientras que `web/app.js` invoca `document.querySelector`, una API del DOM que solo existe en el runtime del navegador y lanza `ReferenceError: document is not defined` en Node.js.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Variables — `const`, `let` y `var`**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Fundamentos de JavaScript con ejemplos independientes** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
En un validador alguien escribe `if (cantidad == false)` y acepta `'0'` como válido sin querer. ¿Por qué `==` provoca esa coerción y qué cambia con `===`?

#### Procedimiento recomendado antes de programar (Fundamentos de JavaScript con ejemplos independientes)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Fundamentos de JavaScript con ejemplos independientes** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Fundamentos de JavaScript con ejemplos independientes** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Fundamentos de JavaScript con ejemplos independientes** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Fundamentos de JavaScript con ejemplos independientes** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **Fundamentos de JavaScript con ejemplos independientes** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **Fundamentos de JavaScript con ejemplos independientes** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa el Tema 1 de este módulo para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 1](/curso/javascript/1).
