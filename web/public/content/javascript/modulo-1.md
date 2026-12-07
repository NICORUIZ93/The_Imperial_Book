# Módulo 1: Operadores, control de flujo y funciones

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Operadores, control de flujo y funciones**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Control de flujo — if, switch y loops**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Operadores, control de flujo y funciones**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
JavaScript es un lenguaje de **un solo hilo de ejecución** apoyado en un **Event Loop**, Call Stack, Web APIs y colas de microtareas (Promises) y macrotareas (`setTimeout`). Los objetos se enlazan por cadena de prototipos, las funciones forman clausuras (*closures*) sobre su ámbito léxico y nunca debes bloquear el hilo principal con cómputo síncrono pesado. En este módulo aplicas exactamente ese principio al trabajar con **Operadores, control de flujo y funciones**.

**Ficha conceptual (las 5 preguntas clave para Operadores, control de flujo y funciones):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Operadores, control de flujo y funciones** dentro de `javascript`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Operadores, control de flujo y funciones** en proyectos de javascript. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `javascript`. |
| **Por qué se aplica aquí** | Porque dominar **Operadores, control de flujo y funciones** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Operadores, control de flujo y funciones**. |


### Tema 1: Control de flujo — if, switch y loops · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Elegir entre `if`, `switch`, tablas de búsqueda (*lookup tables*) y bucles `for...of` para modelar transiciones de estado.
- Evitar accesos inseguros sobre estados desconocidos usando encadenamiento opcional (`?.`) y errores explícitos.
- Eliminar ramas anidadas difíciles de mantener mediante retorno temprano (*early return*).

**Problema real:** Un `switch` de máquina de estados olvida una sentencia `break` en el caso `'asignado'` y deja caer la ejecución hacia `'en-ruta'` (*fall-through*), marcando pedidos recién asignados como despachados en producción.

**Modelo mental:** En una tabla de objetos (`transiciones[estado]?.[accion]`), el motor resuelve la regla en tiempo constante \(O(1)\) mediante búsqueda de propiedad en lugar de evaluar cadenas secuenciales de condiciones `if/else if`, haciendo explícito en los datos qué transiciones existen.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    ACTION["tipo de acción"] --> LOOKUP["tabla de handlers"] --> HANDLER["función seleccionada"]
    LOOKUP -->|"clave ausente"| ERROR["error de dominio"]
```

1. **Despacho directo mediante tabla de *handlers*:** En lugar de encadenar múltiples `if/else if` o un `switch` propenso a olvidar `break` (*fall-through*), usas el tipo de acción como clave sobre un objeto o `Map` de funciones.
2. **Resolución en tiempo constante:** El motor localiza directamente la función correspondiente (por ejemplo `handlers[accion]`) en O(1) y la ejecuta con claridad declarativa.
3. **Fallo explícito para claves ausentes:** Si la clave no existe en la tabla, una guarda con *early return* lanza un error de dominio en vez de dejar pasar estados silenciosamente inválidos.

#### Conceptos clave
- **Lookup table (tabla de búsqueda):** Objeto o `Map` que mapea claves de entrada a valores o funciones sin cascadas de `if`.
- **Early return:** Patrón de validar casos inválidos al principio de una función y salir inmediatamente con `return` o `throw`.
- **Encadenamiento opcional (`?.`):** Operador que detiene la evaluación y devuelve `undefined` si el operando izquierdo es `null` o `undefined`.

#### Vista previa visual: Funciones puras y tabla de mapeo (`lookup`) en lugar de `switch`

```preview
<style>
  .box { display: grid; gap: 10px; max-width: 340px; background: var(--card); padding: 12px; border-radius: 8px; border: 1px solid var(--border); }
  select, input { padding: 6px 8px; border-radius: 6px; border: 1px solid var(--border); background: var(--bg); color: var(--fg); }
  .out { font-weight: 700; color: var(--accent); }
</style>
<div class="box">
  <label>Monto del pedido ($): <input id="monto" type="number" value="120" min="1"></label>
  <label>Nivel cliente:
    <select id="nivel">
      <option value="nuevo">Nuevo (0%)</option>
      <option value="frecuente" selected>Frecuente (10%)</option>
      <option value="vip">VIP (20%)</option>
    </select>
  </label>
  <div class="out" id="out"></div>
</div>
<script>
  const DESCUENTOS = { nuevo: 0, frecuente: 0.10, vip: 0.20 };
  const calcularFinal = (monto, nivel = 'nuevo') => monto * (1 - (DESCUENTOS[nivel] ?? 0));
  const monto = document.getElementById('monto'), nivel = document.getElementById('nivel'), out = document.getElementById('out');
  const actualizar = () => { out.textContent = `Total final: $${calcularFinal(Number(monto.value) || 0, nivel.value).toFixed(2)}`; };
  monto.oninput = nivel.onchange = actualizar;
  actualizar();
</script>
```

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-estados
cd ejemplo-estados
npm init -y
mkdir src
```

```javascript
const transiciones = {
  creado: { asignar: 'asignado', cancelar: 'cancelado' },
  asignado: { iniciar: 'en-ruta', cancelar: 'cancelado' },
  'en-ruta': { entregar: 'entregado' },
};

function aplicar(estado, accion) {
  // ?. evita leer una acción sobre un estado sin transiciones.
  const siguiente = transiciones[estado]?.[accion];
  if (!siguiente) throw new Error(`Transición inválida: ${estado} -> ${accion}`);
  return siguiente;
}

let estado = 'creado';
for (const accion of ['asignar', 'iniciar', 'entregar']) {
  estado = aplicar(estado, accion);
  console.log(estado);
}
```

```bash
node src/estados.js
```

> **Trampa común:** Usar `for...in` para recorrer un array de acciones en lugar de `for...of`: `for...in` itera sobre los nombres de índice como strings e incluye propiedades enumerables heredadas o agregadas al array.

#### Ejercicio verificable 1

Si agregas `'cancelar'` después de `'entregar'` en el array de `src/estados.js`, ¿qué ocurre en `aplicar(estado, accion)` y por qué?

**Respuesta esperada:** Lanza `Error: Transición inválida: entregado -> cancelar` porque `transiciones['entregado']` es `undefined`, `transiciones['entregado']?.['cancelar']` evalúa a `undefined` y la guarda `if (!siguiente)` interrumpe la ejecución.

</details>

### Tema 2: Tres formas de escribir una función · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Diferenciar *function declarations*, *function expressions* y *arrow functions* por su comportamiento de *hoisting* y enlace de `this`.
- Elegir funciones flecha para *callbacks* cortos y transformaciones sin `this` propio.
- Evitar errores de referencia al invocar expresiones de función antes de su inicialización.

**Problema real:** Un módulo refactoriza un manejador de evento de método tradicional a *arrow function* o viceversa sin notar el cambio de `this`; al dispararse el evento o llamarse antes de la línea donde se declara una `const`, la app falla con `TypeError: Cannot access '...' before initialization`.

**Modelo mental:** Durante la fase de creación del contexto, el motor eleva completamente las *function declarations* con su cuerpo ya inicializado; en cambio, las expresiones asignadas a `const` o `let` quedan en la *Temporal Dead Zone* hasta que la ejecución alcanza la línea de asignación, y las *arrow functions* no crean su propio `this` sino que capturan el del entorno léxico donde nacieron.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    CALL["momento de invocación"] --> DECL["declaration: disponible por hoisting"]
    CALL --> EXPR["expression: disponible tras asignación"]
    CALL --> ARROW["arrow: this léxico y disponible tras asignación"]
```

1. **`function` declaration (disponible por *hoisting*):** Al entrar al alcance, el motor eleva tanto el nombre como el cuerpo completo de la función, por lo que puedes invocarla incluso antes de su línea de declaración.
2. **Function expression (`const fn = function () {}`):** Aunque el identificador queda registrado en la *Temporal Dead Zone*, no tiene valor hasta que la ejecución alcanza la asignación; invocarla antes lanza `ReferenceError`.
3. **Arrow function (`const fn = () => ...`):** Comparte la regla de disponibilidad tras la asignación, pero además no crea su propio `this` ni `arguments`, heredando el `this` léxico del ámbito donde fue definida.

#### Conceptos clave
- **Function declaration:** Sentencia `function nombre() {}` elevada completamente al inicio de su alcance antes de ejecutar código.
- **Arrow function:** Expresión compacta `(...) => ...` sin `this`, `arguments` ni capacidad constructora con `new`.
- **Retorno implícito:** En una función flecha sin llaves `{}` se devuelve automáticamente el resultado de su única expresión.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-funciones
cd ejemplo-funciones
npm init -y
mkdir src
```

```javascript
function calcularTarifa(pesoKg) { // declaración: disponible por hoisting
  return pesoKg * 7.4;
}
const formatearDinero = function (valor) { // expresión: disponible tras asignación
  return `$${valor.toFixed(2)}`;
};
const presentar = (envio) => // flecha: útil para transformar cada elemento
  `${envio.guia}: ${formatearDinero(calcularTarifa(envio.pesoKg))}`;

console.log(presentar({ guia: 'RF-1', pesoKg: 2.5 }));
```

```bash
node src/funciones.js
```

> **Trampa común:** Escribir una función flecha con retorno implícito de objeto literal sin paréntesis (`x => { id: x }`): JavaScript interpreta las llaves como el cuerpo de la función y devuelve `undefined`; envuélvelo siempre como `x => ({ id: x })`.

#### Ejercicio verificable 2

En `src/funciones.js`, ¿qué ocurre si mueves `console.log(presentar({ guia: 'RF-1', pesoKg: 2.5 }))` a la línea 1 del archivo, y qué pasaría si en su lugar llamaras solo a `calcularTarifa(2.5)` en la línea 1?

**Respuesta esperada:** Llamar a `presentar(...)` en la línea 1 lanza `ReferenceError: Cannot access 'presentar' before initialization` porque es una `const` con función flecha en TDZ; en cambio, `calcularTarifa(2.5)` sí funciona en la línea 1 gracias al hoisting de las declaraciones `function`.

</details>

### Tema 3: Parámetros por defecto y rest/spread · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Definir valores por defecto en parámetros y entender que solo se activan con `undefined`.
- Recolectar argumentos variables en un array real con el operador *rest* (`...`).
- Expandir arrays y clonar propiedades de primer nivel con *spread* sin confundirlo con una copia profunda.

**Problema real:** Un desarrollador clona un pedido complejo con `const copia = { ...pedido }` y modifica `copia.cliente.direccion`; sin saberlo, muta el objeto original en caché porque el operador *spread* solo copia referencias en los niveles anidados.

**Modelo mental:** Aunque comparten la sintaxis `...`, *rest* y *spread* operan en sentidos opuestos: *rest* aparece en el lado receptor (parámetros o desestructuración) para empaquetar elementos sueltos en un array u objeto nuevo, mientras que *spread* aparece en el lado emisor (llamadas o literales) para desempaquetar valores y crear copias superficiales (*shallow copy*).

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    VALUES["valores separados"] -->|"rest recolecta"| ARRAY["array"]
    ARRAY -->|"spread expande"| VALUES2["valores separados"]
```

1. **Recolección con `rest` (`...args`):** Cuando `...` aparece en la lista de parámetros de una función o en una desestructuración, agrupa múltiples valores separados en un único `Array` (u objeto) real listo para iterar con `.map()` o `.reduce()`.
2. **Expansión con `spread` (`...array`):** Cuando `...` aparece en una llamada o literal (`[...arr]`, `{ ...obj }`), realiza la operación inversa: despliega cada elemento o propiedad enumerable como valores independientes.
3. **Cuidado con referencias anidadas:** El *spread* de objetos crea solo una copia superficial (*shallow copy*); los subobjetos internos conservan la misma referencia y mutarlos afecta también al original.

#### Conceptos clave
- **Parámetro rest (`...args`):** Último parámetro de una función que agrupa todos los argumentos sobrantes en una instancia real de `Array`.
- **Operador spread (`...iterable`):** Sintaxis que expande los elementos de un iterable o propiedades enumerables propias de un objeto en un nuevo contenedor.
- **Copia superficial (shallow copy):** Duplicado de primer nivel donde las referencias a objetos o arrays internos siguen compartiéndose con el original.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-parametros
cd ejemplo-parametros
npm init -y
mkdir src
```

```javascript
// Rest reúne todos los cargos restantes en un array real.
function calcularTotal(moneda = 'COP', ...cargos) {
  const total = cargos.reduce((acumulado, cargo) => acumulado + cargo, 0);
  return { moneda, total };
}

const envioOriginal = { guia: 'RF-2', estado: 'creado' };
const tarifa = calcularTotal(undefined, ...[12_000, 3_500, 1_000]);

// Spread crea otro objeto de primer nivel; el original permanece igual.
const envioActualizado = { ...envioOriginal, tarifa };
console.log(envioOriginal);
console.log(envioActualizado);
```

```bash
node src/parametros.js
```

**Trampa común:** Pasar `null` esperando que active el valor por defecto `moneda = 'COP'`: los parámetros por defecto en JS solo se aplican cuando el argumento es `undefined` (o se omite), por lo que pasar `null` conservará `null`.

#### Ejercicio verificable 3

¿Qué devuelve `calcularTotal(null, 500, 300)` y qué necesitas usar en su lugar para clonar un objeto con subobjetos anidados sin compartir referencias?

**Respuesta esperada:** `calcularTotal(null, 500, 300)` devuelve `{ moneda: null, total: 800 }` porque `null` no dispara el valor por defecto; para clonar niveles anidados sin compartir referencias se usa `structuredClone(objeto)` (o copia explícita en cada nivel).

</details>

### Tema 4: Desestructuración, valores por defecto y rest · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Extraer propiedades anidadas, renombrar variables y asignar respaldos mediante desestructuración.
- Excluir campos sensibles al clonar un objeto combinando desestructuración con *rest*.
- Diseñar firmas de funciones con objeto de opciones desestructurado y respaldo `= {}`.

**Problema real:** Una función `function cotizar({ kilos, ciudad = 'Bogotá' })` se invoca sin argumentos `cotizar()` en un caso borde y tumba el render con `TypeError: Cannot destructure property 'kilos' of 'undefined'` porque faltó `= {}` en el parámetro.

**Modelo mental:** La desestructuración es coincidencia de patrones (*pattern matching*) aplicada sobre propiedades o iteradores: a la izquierda del `=` se describe la forma esperada y los nombres locales de destino, mientras a la derecha vive la estructura fuente. Si la expresión fuente es `null` o `undefined`, la extracción falla antes de evaluar valores por defecto internos.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    E[objeto entrega] --> G[guia]
    E --> S[estado como estadoActual]
    E --> D[destino]
    D --> C[ciudad]
    E --> R["...publica sin guia"]
```

1. **Extracción directa y renombrado desde el objeto `entrega`:** La desestructuración lee `guia` por su nombre exacto y extrae `estado` renombrándolo localmente a `estadoActual` (`estado: estadoActual`) para evitar colisiones de nombres.
2. **Desestructuración anidada:** Al escribir `destino: { ciudad }`, navegas un nivel más profundo para obtener `ciudad` directamente (combinable con valores por defecto como `= {}` en parámetros para no lanzar `TypeError` si falta el argumento).
3. **Resto limpio (`...publica`):** El patrón `rest` agrupa todas las propiedades restantes excepto las ya extraídas (`guia`), produciendo un objeto nuevo sin mutar `entrega`.

#### Conceptos clave
- **Desestructuración:** Sintaxis declarativa que extrae valores de arrays u objetos directamente a variables locales según su posición o clave.
- **Renombrado (`origen: alias`):** Asignación del valor de una propiedad a una variable con nombre distinto para evitar colisiones.
- **Objeto de opciones:** Patrón donde una función recibe un único objeto `{ a, b = 1 } = {}` evitando depender del orden de argumentos posicionales.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir desestructuracion && cd desestructuracion
```

```javascript
const entrega = {
  guia: 'BO-004512',
  destino: { ciudad: 'Bogotá', barrio: 'Chapinero' },
  paquetes: [{ kilos: 2 }, { kilos: 5 }, { kilos: 1 }],
  estado: 'en ruta',
};

// Objetos: extraer, renombrar, valor por defecto y anidado
const { guia, estado: estadoActual, prioridad = 'normal', destino: { ciudad } } = entrega;
console.log(guia, estadoActual, prioridad, ciudad);

// Arrays: por posición, saltar elementos y rest
const [primero, , tercero, ...resto] = entrega.paquetes;
console.log(primero.kilos, tercero.kilos, resto.length);

// Rest en objetos: copiar sin un campo (por ejemplo, para no exponerlo)
const { guia: _oculta, ...publica } = entrega;
console.log(Object.keys(publica));

// Parámetros desestructurados con valores por defecto: una API de opciones legible
function cotizar({ kilos, ciudad = 'Bogotá', express = false } = {}) {
  return (ciudad === 'Bogotá' ? 5000 : 9000) + kilos * 1200 + (express ? 3000 : 0);
}
console.log(cotizar({ kilos: 2 }), cotizar({ kilos: 2, express: true, ciudad: 'Cali' }));

// Intercambio de variables sin temporal
let a = 'Ana', b = 'Beto';
[a, b] = [b, a];
console.log(a, b);

// Recorrer pares clave-valor
for (const [zona, total] of Object.entries({ Norte: 12, Sur: 7 })) {
  console.log(`${zona}: ${total}`);
}
```

```bash
node desestructuracion.js
```

```text
BO-004512 en ruta normal Bogotá
2 1 0
[ 'destino', 'paquetes', 'estado' ]
7400 14400
Beto Ana
Norte: 12
Sur: 7
```

**Trampa común:** Olvidar que `const { destino: { ciudad } } = entrega` solo crea la variable `ciudad`, no `destino`; si necesitas ambas variables en el mismo scope debes escribir `{ destino, destino: { ciudad } }`.

#### Ejercicio verificable 4

¿Por qué `const { guia: _oculta, ...publica } = entrega` no muta el objeto `entrega` original y qué ocurre si llamas a `cotizar()` sin argumentos?

**Respuesta esperada:** `...publica` crea un objeto nuevo con las propiedades restantes sin alterar `entrega`; además, `cotizar()` no lanza error al desestructurar gracias al respaldo `= {}`, aunque calculará `NaN` porque `kilos` será `undefined` en la multiplicación.

</details>

### Tema 5: Funciones de orden superior · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Diseñar funciones que reciban otras funciones como argumentos o devuelvan nuevas funciones configuradas.
- Componer pipelines legibles encadenando transformaciones pequeñas con `pipe`.
- Separar reglas puras de negocio de envoltorios con estado o temporización como `debounce`.

**Problema real:** Un buscador de guías dispara una petición HTTP en cada pulsación de tecla sin *debounce* y mezcla la lógica de validación dentro del listener del DOM, generando condiciones de carrera y código imposible de probar de forma aislada.

**Modelo mental:** En JavaScript las funciones son ciudadanos de primera clase (*first-class citizens*): son objetos invocables que pueden guardarse en variables, pasarse como datos y combinarse en tuberías donde la salida de una etapa alimenta exactamente la entrada de la siguiente.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    X["entrada"] --> F["validar"] --> G["calcular"] --> H["formatear"] --> RESULT["resultado"]
```

1. **Funciones como datos en una tubería:** Como en JavaScript las funciones son ciudadanos de primera clase, puedes pasar `validar`, `calcular` y `formatear` como argumentos a una función de orden superior como `pipe`.
2. **Flujo secuencial sin estado compartido:** La entrada `X` entra en `validar`, su salida alimenta directamente a `calcular` y el valor devuelto pasa a `formatear` hasta entregar el resultado final.
3. **Pruebas y composición aisladas:** Cada etapa es una función pura pequeña e independiente que puedes probar, reordenar o envolver con utilidades como `debounce` sin tocar el resto del flujo.

#### Conceptos clave
- **Función de orden superior (HOF):** Función que toma al menos una función como parámetro o devuelve otra función como resultado.
- **Composición (`pipe`):** Encadenamiento secuencial de funciones unarias puras de izquierda a derecha.
- **Función pura:** Función que siempre produce el mismo resultado para las mismas entradas sin causar efectos secundarios observables.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-composicion
cd ejemplo-composicion
npm init -y
mkdir src
```

```javascript
// Recibe funciones y devuelve otra función: es de orden superior.
const pipe = (...pasos) => (entrada) =>
  pasos.reduce((resultado, paso) => paso(resultado), entrada);

const validarPeso = (pesoKg) => {
  if (!Number.isFinite(pesoKg) || pesoKg <= 0) {
    throw new TypeError('El peso debe ser positivo');
  }
  return pesoKg;
};
const calcularBase = (pesoKg) => pesoKg * 7.4;
const aplicarRecargo = (total) => total * 1.1;

const calcularTarifa = pipe(validarPeso, calcularBase, aplicarRecargo);
console.log(calcularTarifa(2.5).toFixed(2));
```

```bash
node src/composicion.js
```

**Trampa común:** Pasar funciones de múltiples parámetros dentro de `pipe` sin adaptarlas a una sola entrada, o mutar el objeto recibido en un paso intermedio rompiendo la trazabilidad de la tubería.

#### Ejercicio verificable 5

En `src/composicion.js`, ¿qué valor imprime `calcularTarifa(2.5).toFixed(2)` y qué ocurre si invocas `calcularTarifa(-1)`?

**Respuesta esperada:** `calcularTarifa(2.5).toFixed(2)` imprime `'20.35'` (`2.5 * 7.4 * 1.1 = 20.35`); `calcularTarifa(-1)` lanza `TypeError: El peso debe ser positivo` en el primer paso (`validarPeso`) y detiene la tubería antes de ejecutar `calcularBase`.

</details>

### Tema 6: IIFE y el objeto arguments · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Leer e interpretar expresiones de función invocadas inmediatamente (IIFE) en código heredado.
- Explicar las limitaciones de `arguments` frente a parámetros *rest* (`...args`).
- Migrar módulos envueltos en IIFE hacia módulos ES (`import`/`export`) con alcance nativo de archivo.

**Problema real:** Un script legado refactoriza un método con `arguments` hacia una *arrow function* manteniendo el cuerpo intacto; en ejecución falla leyendo el `arguments` del entorno padre o con `ReferenceError` porque las funciones flecha no poseen objeto `arguments` propio.

**Modelo mental:** Antes de ES6, JavaScript no tenía módulos nativos ni alcance de bloque para `var`, así que los desarrolladores envolvían todo el archivo en una IIFE `(function () { ... })()` para aislar variables del objeto global `window`. Hoy cada archivo ESM crea su propio ámbito de módulo automáticamente.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    GLOBAL["scope global"] --> IIFE["IIFE: scope temporal privado"]
    MODULE["ES module: scope de archivo"] --> EXPORTS["exports explícitos"]
```

1. **Aislamiento legado con IIFE:** Antes de los módulos nativos, envolver un script en `(function () { ... })()` creaba un alcance de función temporal para que sus `var` internas no contaminaran el `scope global` (`window`).
2. **Aislamiento estándar con ES Modules:** En JavaScript moderno, cada archivo cargado como módulo tiene automáticamente su propio alcance privado y únicamente expone hacia fuera lo declarado con `export`.
3. **Evolución de `arguments`:** En funciones tradicionales legadas, `arguments` recogía los parámetros recibidos como objeto *array-like* (sin `.map()`); en código moderno conviene usar parámetros *rest* (`...args`), que sí producen un `Array` real y funcionan en *arrow functions*.

#### Conceptos clave
- **IIFE:** *Immediately Invoked Function Expression*, función anónima o nombrada que se ejecuta en el instante en que se evalúa para aislar variables.
- **arguments:** Objeto *array-like* disponible en funciones tradicionales que contiene los argumentos recibidos, pero carece de `.map()` o `.reduce()`.
- **Array-like:** Objeto con propiedad `.length` e índices numéricos que necesita `Array.from(...)` o spread para usar métodos de `Array`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-legado
cd ejemplo-legado
npm init -y
mkdir src
```

```javascript
const tarifas = (function () {
  let consultas = 0; // queda encerrada en el scope de la IIFE
  return {
    total: function () {
      consultas += 1;
      const cargos = Array.from(arguments); // arguments no es un array real
      return cargos.reduce((suma, cargo) => suma + cargo, 0);
    },
    consultas: () => consultas,
  };
})();

console.log(tarifas.total(10, 20, 5));
console.log(tarifas.consultas());
```

```bash
node src/legado.cjs
```

**Trampa común:** Intentar invocar `arguments.reduce(...)` directamente sin convertirlo antes con `Array.from(arguments)` o `[...arguments]`, lo que produce `TypeError: arguments.reduce is not a function`.

#### Ejercicio verificable 6

¿Cómo reescribirías la función `total` de `src/legado.cjs` usando sintaxis moderna sin `arguments`, y por qué en un archivo `.mjs` ya no hace falta envolver `let consultas = 0` en una IIFE?

**Respuesta esperada:** Se reescribe como `total(...cargos) { consultas += 1; return cargos.reduce((suma, cargo) => suma + cargo, 0); }`; en un módulo ES (`.mjs`) cada archivo tiene su propio ámbito aislado, por lo que `let consultas = 0` ya es privado si no se exporta.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Control de flujo — if, switch y loops**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Operadores, control de flujo y funciones** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un bucle `for (var i = 0; i < 3; i++) setTimeout(() => console.log(i), 10)` imprime `3, 3, 3`. ¿Qué cambia si reemplazas `var` por `let` y por qué?

#### Procedimiento recomendado antes de programar (Operadores, control de flujo y funciones)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Operadores, control de flujo y funciones** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Operadores, control de flujo y funciones** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Operadores, control de flujo y funciones** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Operadores, control de flujo y funciones** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **Operadores, control de flujo y funciones** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **Operadores, control de flujo y funciones** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 0](/curso/javascript/0) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 2](/curso/javascript/2).
