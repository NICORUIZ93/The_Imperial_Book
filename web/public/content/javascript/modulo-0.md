# Módulo 0: Fundamentos de JavaScript con ejemplos independientes

Cada tema comienza en su propia carpeta vacía. El proyecto integrador existe aparte y no es requisito para estudiar estas lecciones.

## Mapa de la ruta

«JavaScript: fundamentos y temas avanzados» tiene 15 módulos en 4 etapas. Cada etapa se apoya en la anterior; usa la tabla para saltar a un módulo concreto.

```mermaid
flowchart LR
    E0["Fundamentos<br/>módulos 0–4"]
    E1["Aplicación<br/>módulos 5–8"]
    E2["Integración<br/>módulos 9–10"]
    E3["Experto<br/>módulos 11–14"]
    E0 --> E1
    E1 --> E2
    E2 --> E3
```

| Módulo | Etapa | Qué aprendes |
|---|---|---|
| 0 | Fundamentos | [Fundamentos del lenguaje y el entorno](/curso/javascript/0) |
| 1 | Fundamentos | [Operadores, control de flujo y funciones](/curso/javascript/1) |
| 2 | Fundamentos | [Scope, closures y el modelo de ejecución](/curso/javascript/2) |
| 3 | Fundamentos | [Objetos, prototipos y clases](/curso/javascript/3) |
| 4 | Fundamentos | [Arrays y estructuras de datos funcionales](/curso/javascript/4) |
| 5 | Aplicación | [Asincronía I: Event Loop y Promesas](/curso/javascript/6) |
| 6 | Aplicación | [Asincronía II: async/await y fetch](/curso/javascript/7) |
| 7 | Aplicación | [Módulos modernos y herramientas de build](/curso/javascript/8) |
| 8 | Aplicación | [El DOM y eventos del navegador](/curso/javascript/5) |
| 9 | Integración | [Testing y calidad de código](/curso/javascript/9) |
| 10 | Integración | [Patrones avanzados y rendimiento](/curso/javascript/10) |
| 11 | Experto | [TypeScript esencial para devs de JavaScript](/curso/typescript/0) |
| 12 | Experto | [Proyecto integrador: SPA sin framework](/curso/javascript/13) |
| 13 | Experto | [JavaScript en producción: seguridad, memoria y compatibilidad](/curso/javascript/11) |
| 14 | Experto | [JavaScript Master: TypeScript, WASM y cómputo emergente](/curso/javascript/12) |

> **De dónde venimos:** Empiezas desde cero absoluto en el proyecto **Seguimiento público accesible**. Crea tu espacio de trabajo con `mkdir -p ~/labs/javascript/m0 && cd ~/labs/javascript/m0` (herramientas base: JavaScript); cada tema siguiente evoluciona paso a paso sobre este mismo laboratorio.

## Aprende construyendo

Cada tema se estudia en su propia carpeta y termina con una comprobación ejecutable; el orden importa porque cada uno reutiliza el modelo del anterior.

## Antes de comenzar: preparación del entorno

Instala [Node.js LTS](https://nodejs.org/en/download), [Visual Studio Code](https://code.visualstudio.com/) y [Git](https://git-scm.com/downloads). En Windows abre PowerShell; en macOS o Linux abre Terminal. Verifica:

```bash
node --version
npm --version
git --version
```

Las tres instrucciones deben mostrar una versión. Si `node` no se reconoce, cierra y abre la terminal; si continúa, reinstala Node.js LTS y permite que el instalador actualice `PATH`.

Crea el proyecto exactamente así:

```bash
mkdir academia-javascript
cd academia-javascript
npm init -y
mkdir src
```

```text
academia-javascript/
├── package.json
└── src/
```


### Tema 1: Variables — `const`, `let` y `var` · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Elegir entre `const` y `let` según si el identificador necesita reasignarse.
- Distinguir la inmutabilidad del enlace (`const`) de la mutación interna de un objeto.
- Explicar por qué `var` ignora el alcance de bloque y provoca fugas silenciosas en bucles y condicionales.

> **Problema real:** Un carrito o tablero de envíos declara `var i` dentro de un bucle `for` que registra listeners de clic; al hacer clic en cualquier botón, todos leen el valor final de `i` en lugar de la fila correspondiente porque `var` comparte una única vinculación para toda la función.

> **Modelo mental:** El motor JS crea vinculaciones (*bindings*) en el entorno léxico del bloque para `let` y `const`. `const` bloquea la reasignación de esa referencia en la tabla de símbolos, pero no congela las propiedades del objeto en el *heap* al que apunta.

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

#### Glosario del tema

- **Binding (vinculación):** Asociación entre un identificador y una dirección o valor en el entorno léxico actual.
- **Alcance de bloque:** Visibilidad restringida al par de llaves `{ ... }` donde se declaran `let` y `const`.
- **Mutación vs. reasignación:** Cambiar una propiedad interna (`envio.pesoKg = 2.5`) frente a apuntar la variable a otro valor (`estado = 'en-ruta'`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Seguimiento público accesible** · Carpeta `~/labs/javascript/m0` · Archivo/entorno terminal en `~/labs/javascript/m0` · Estado previo: arrancas limpio en `~/labs/javascript/m0` tras completar la preparación inicial del capítulo · Ejecución: `mkdir ejemplo-variables`.


```bash
mkdir ejemplo-variables
cd ejemplo-variables
npm init -y
mkdir src
```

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

> **Problema real:** Un validador de formularios verifica `if (typeof payload.conductor === 'object')` antes de leer `payload.conductor.nombre` y se rompe en producción con `TypeError: Cannot read properties of null` porque `typeof null` devuelve `'object'`.

> **Modelo mental:** En la representación histórica de valores del motor, `null` comparte la etiqueta de tipo cero con objetos, por eso `typeof null === 'object'`. Los siete primitivos (`string`, `number`, `boolean`, `null`, `undefined`, `symbol`, `bigint`) son valores inmutables por naturaleza, mientras que `Object` y `Array` comparten la categoría `'object'`.

#### Glosario del tema

- **Primitivo:** Valor atómico e inmutable sin métodos propios (el motor los envuelve temporalmente en objetos al acceder a métodos).
- **NaN:** Valor especial de tipo `number` resultante de una operación aritmética inválida; se verifica con `Number.isNaN(x)`.
- **BigInt:** Tipo numérico entero de precisión arbitraria declarado con sufijo `n` para superar `Number.MAX_SAFE_INTEGER`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Seguimiento público accesible** · Carpeta `~/labs/javascript/m0` · Archivo/entorno terminal en `~/labs/javascript/m0` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/javascript/m0` · Ejecución: `mkdir ejemplo-tipos`.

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

> **Problema real:** Un filtro de tabla compara `idSeleccionado == idFila` con igualdad flexible; al recibir `""` desde un input vacío, JavaScript lo convierte a `0` y coincide falsamente con el registro cuyo `id` numérico es `0`.

> **Modelo mental:** El operador `==` ejecuta el algoritmo abstracto *IsLooselyEqual*, que convierte operandos de distinto tipo hacia números o primitivos antes de comparar. En cambio, `===` exige coincidencia exacta de tipo y valor sin invocar conversiones ocultas.

#### Glosario del tema

- **Coerción implícita:** Conversión automática de tipo aplicada por operadores como `==`, `+` o condiciones truthy/falsy.
- **Conversión explícita:** Transformación intencional mediante `Number(x)`, `String(x)` o `Boolean(x)` seguida de validación.
- **Number.isInteger:** Comprobación estricta que verifica que el valor sea de tipo `number`, finito y sin parte decimal.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Seguimiento público accesible** · Carpeta `~/labs/javascript/m0` · Archivo/entorno `src/03-conversion.js` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/javascript/m0` · Ejecución: `mkdir ejemplo-conversion`.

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

> **Trampa común:** Usar `Number(texto)` sin rechazar cadenas vacías o espacios en blanco: `Number('   ')` devuelve `0`, por lo que siempre debes verificar `texto.trim() !== ''` o `id > 0` según la regla de negocio.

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

> **Problema real:** Una vista de resumen usa `envio.pesoKg || 'sin peso'` para un paquete de muestra con `0` kg; el operador `||` trata `0` como *falsy* y muestra `'sin peso'` en pantalla en lugar de `0 kg`.

> **Modelo mental:** Dentro de un *template literal* (`` `...${expr}` ``), el motor evalúa cada expresión entre llaves, convierte su resultado con `ToString` y ensambla la cadena final; `??` solo activa el valor alternativo cuando el operando izquierdo es exactamente `null` o `undefined`.

#### Glosario del tema

- **Template literal:** Cadena delimitada por comillas invertidas (`` ` ``) que soporta saltos de línea reales e interpolación `${...}`.
- **Nullish coalescing (`??`):** Operador que devuelve el lado derecho únicamente si el lado izquierdo es `null` o `undefined`.
- **Falsy vs. nullish:** Valores evaluados como `false` en contexto booleano (`0`, `""`, `NaN`, `false`, `null`, `undefined`) frente a solo `null` y `undefined`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Seguimiento público accesible** · Carpeta `~/labs/javascript/m0` · Archivo/entorno terminal en `~/labs/javascript/m0` · Estado previo: continúas sobre el trabajo verificado en el **Tema 3** dentro de `~/labs/javascript/m0` · Ejecución: `mkdir ejemplo-template`.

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

> **Trampa común:** Insertar objetos sin formatear dentro de `${envio}` produce literalmente `"[object Object]"` en la interfaz de usuario; extrae siempre las propiedades primitivas o formatea antes de interpolar.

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

> **Problema real:** Un módulo de validación compartido importa `window.localStorage` en el nivel superior del archivo; al importarlo desde un script de Node.js o durante SSR, la aplicación colapsa inmediatamente con `ReferenceError: window is not defined`.

> **Modelo mental:** El motor JavaScript (como V8) solo implementa la especificación ECMAScript (objetos, funciones, `Promise`, `Map`). Cada *host* inyecta sus APIs globales encima: el navegador provee `window`, `document` y `fetch`, mientras Node.js provee `process`, `fs` y módulos de sistema.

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

#### Glosario del tema

- **Runtime / Host:** Entorno anfitrión (navegador, Node.js, Deno) que ejecuta el motor JS y expone APIs de E/S.
- **Lógica pura:** Código que solo depende de sus argumentos y del estándar ECMAScript, sin acoplarse al DOM ni al sistema de archivos.
- **ES Module (`type="module"`):** Formato estándar de módulos con `import`/`export` compatible de forma nativa con Node.js y navegadores modernos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Seguimiento público accesible** · Carpeta `~/labs/javascript/m0` · Archivo/entorno `src/resumen.js` · Estado previo: continúas sobre el trabajo verificado en el **Tema 4** dentro de `~/labs/javascript/m0` · Ejecución: `mkdir ejemplo-entorno-js`.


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

> **Trampa común:** Abrir el HTML directamente con `file://` en el navegador en lugar de servirlo por HTTP (`npx serve` o Vite): los navegadores bloquean `<script type="module">` por política CORS sobre rutas `file://`.

#### Ejercicio verificable 5

¿Por qué `src/resumen.js` puede importarse tanto en `node` como en `web/app.js`, mientras que ejecutar `web/app.js` con `node` fallaría?

**Respuesta esperada:** Porque `src/resumen.js` solo utiliza sintaxis y funciones estándar de ECMAScript, mientras que `web/app.js` invoca `document.querySelector`, una API del DOM que solo existe en el runtime del navegador y lanza `ReferenceError: document is not defined` en Node.js.

</details>

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Script ejecutado en navegador y en Node que produce el mismo resultado* en `~/labs/javascript/m0`. En el [Módulo 1: Funciones](/curso/javascript/1) tomarás exactamente esta base para construir **Operadores, control de flujo y funciones**.
