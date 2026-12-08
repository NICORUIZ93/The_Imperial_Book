# Módulo 1: JavaScript moderno (ES2022+)

**Objetivo:** escribir el JavaScript que usa Angular todos los días: `let` y `const`, template literals, funciones flecha, métodos de arreglos, destructuring, spread y rest, `?.` y `??`, módulos ESM y `async`/`await`.

**Fuente:** especificación ECMAScript y documentación de MDN. Cada ejemplo se ejecutó con Node.js 22; la terminal muestra la salida real.

**Para practicar:** crea una carpeta `js` en tu escritorio, ábrela en VS Code (File → Open Folder), crea el archivo `ejemplo.js`, escribe el código y en la terminal de VS Code ejecuta `node ejemplo.js`.

## Aprende construyendo

### Tema 1: Variables: let y const · Básico · 10 min

#### Explicación

Una **variable** es un nombre que guarda un valor. `const` (constante) guarda un valor que no se vuelve a asignar; `let` guarda uno que sí puede cambiar. `console.log()` muestra valores en la terminal.

#### Ejemplos

```animacion
js-let-const
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un contador de puntos
paso: `const nombre = 'Ana';` no va a cambiar; `let puntos = 0;` sí.
paso: `puntos = puntos + 10;` toma el valor actual y le suma 10.
paso: `console.log(nombre, puntos);` muestra `Ana 10`. Separados por coma, `console.log` pone un espacio entre los valores.
```

### Tema 2: Template literals · Básico · 10 min

#### Explicación

Un **template literal** es un texto escrito entre comillas invertidas (`` ` ``). Dentro, `${ }` inserta un dato o una cuenta. Angular hace algo parecido en el HTML con `{{ }}`.

#### Ejemplos

```animacion
js-template-literals
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Una línea de factura
paso: `const producto = 'Pan de bono';`, `const cantidad = 3;` y `const precio = 2500;`.
paso: `` console.log(`${cantidad} x ${producto} = ${cantidad * precio}`); ``.
paso: Muestra `3 x Pan de bono = 7500`: la cuenta se hace dentro de `${ }`.
```

### Tema 3: Funciones flecha (arrow functions) · Básico · 15 min

#### Explicación

Una **función** guarda unos pasos con nombre para usarlos muchas veces; recibe **parámetros** y devuelve un resultado con `return`. La **función flecha** es la forma corta: `(parámetros) => resultado`. En Angular aparece en casi todos los archivos.

#### Ejemplos

```animacion
js-arrow
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Devolver verdadero o falso
paso: `const esPar = n => n % 2 === 0;`. Con un solo parámetro se pueden quitar los paréntesis.
paso: `%` es el residuo de la división y `===` compara si dos valores son iguales.
paso: `console.log(esPar(4), esPar(7));` muestra `true false`.
```

```pasos
titulo: Ejemplo 2 · Un valor por defecto
paso: `` const saludar = (nombre = 'invitado') => `Hola, ${nombre}`; ``.
paso: `saludar()` usa el valor por defecto: `Hola, invitado`.
paso: `saludar('Ana')` usa el que le das: `Hola, Ana`.
```

### Tema 4: Métodos de arreglos: map, filter, find y reduce · Básico · 20 min

#### Explicación

Un **arreglo** (array) es una lista de valores entre corchetes, numerados desde 0. Sus **métodos** reciben una función flecha y la aplican a cada elemento: `map` transforma, `filter` filtra, `find` busca y `reduce` acumula. Ninguno cambia la lista original.

#### Ejemplos

```animacion
js-arreglos
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Una lista de objetos
paso: `const productos = [{ nombre: 'Pan', precio: 2500 }, { nombre: 'Leche', precio: 4200 }, { nombre: 'Queso', precio: 9800 }];`.
paso: `productos.map(p => p.nombre)` da `[ 'Pan', 'Leche', 'Queso' ]`.
paso: `productos.filter(p => p.precio < 5000).length` da `2`: cuántos cuestan menos de 5000.
paso: `productos.reduce((s, p) => s + p.precio, 0)` da `16500`: el total.
```

```pasos
titulo: Ejemplo 2 · some y every
paso: `some` responde si **alguno** cumple: `productos.some(p => p.precio > 9000)` da `true`.
paso: `every` responde si **todos** cumplen: `productos.every(p => p.precio > 1000)` da `true`.
paso: Los dos devuelven `true` o `false`, listos para usar en un `if`.
```

### Tema 5: Destructuring · Básico · 15 min

#### Explicación

**Destructuring** (desestructuración) saca valores de un objeto o de un arreglo y los guarda en variables, en una sola línea. Con objetos se usan llaves y el nombre de cada dato; con arreglos, corchetes y la posición.

#### Ejemplos

```animacion
js-destructuring
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un valor por defecto y otro nombre
paso: `const { nombre: n2, precio: p2 = 0 } = { nombre: 'Pan' };`.
paso: `nombre: n2` guarda el nombre en una variable llamada `n2`; `p2 = 0` usa 0 porque el objeto no trae precio.
paso: `console.log(n2, p2);` muestra `Pan 0`.
```

```pasos
titulo: Ejemplo 2 · Saltar una posición
paso: `const [a, , c] = ['rojo', 'verde', 'azul'];`. La coma sin nombre salta el segundo.
paso: `console.log(a, c);` muestra `rojo azul`.
```

### Tema 6: Spread y rest (...) · Básico · 15 min

#### Explicación

Los tres puntos tienen dos usos. **Spread** (esparcir) copia los elementos de un arreglo o los datos de un objeto dentro de uno nuevo. **Rest** (el resto) junta varios valores en un arreglo. Angular actualiza los datos con spread: crea una copia en vez de cambiar el original.

#### Ejemplos

```animacion
js-spread
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Cambiar una preferencia sin tocar la original
paso: `const base = { tema: 'claro', letra: 16 };`.
paso: `const pref = { ...base, letra: 18 };`. Lo que va después del spread reemplaza lo copiado.
paso: `console.log(pref);` muestra `{ tema: 'claro', letra: 18 }`, y `base` sigue con 16.
```

```pasos
titulo: Ejemplo 2 · El primero y el resto
paso: `const [primero, ...resto] = [1, 2, 3, 4];`.
paso: `console.log(primero, resto);` muestra `1 [ 2, 3, 4 ]`.
paso: `...resto` siempre va al final: recoge lo que queda.
```

### Tema 7: Optional chaining (?.) y nullish coalescing (??) · Básico · 15 min

#### Explicación

`null` y `undefined` significan «no hay valor». Leer un dato dentro de ellos rompe el programa. **Optional chaining** (`?.`) lee solo si existe; si no, da `undefined`. **Nullish coalescing** (`??`) da un valor de respaldo cuando lo de la izquierda es `null` o `undefined`.

#### Ejemplos

```animacion
js-optional
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Varios niveles
paso: `const pedido = { cliente: { direccion: { ciudad: 'Bogotá' } } };`.
paso: `pedido.cliente?.direccion?.ciudad` da `Bogotá`.
paso: `pedido.envio?.fecha ?? 'sin fecha'` da `sin fecha`: `envio` no existe y `??` pone el respaldo.
```

```pasos
titulo: Ejemplo 2 · Contar una lista que puede no existir
paso: `const usuarios = null;`.
paso: `usuarios?.length ?? 0` da `0`, sin romperse.
paso: Es lo que harás en Angular mientras llegan los datos del servidor.
```

### Tema 8: Módulos ESM: import y export · Básico · 15 min

#### Explicación

Un **módulo** es un archivo que comparte partes con `export`; otro las trae con `import { … } from './archivo.js'`. **ESM** (ECMAScript Modules) es el sistema estándar de módulos de JavaScript. En Angular, cada archivo es un módulo.

#### Ejemplos

```animacion
js-modulos
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · export default
paso: En `util.js`: `export default function saludar(n) { return 'Hola, ' + n; }`. Un archivo puede tener un solo `export default`.
paso: En `main.js` se importa sin llaves y con el nombre que quieras: `import saludar from './util.js';`.
paso: `console.log(saludar('Ana'));` muestra `Hola, Ana`. Angular casi no usa `default`: prefiere exportar con nombre.
```

```pasos
titulo: Ejemplo 2 · El error de olvidar .js
paso: `import { IVA } from './util';`, sin `.js`.
paso: Node responde `Error [ERR_MODULE_NOT_FOUND]: Cannot find module '…/util'`: no encuentra el archivo.
paso: En Node se escribe la extensión: `'./util.js'`. En Angular no hace falta, porque la herramienta que construye la aplicación la completa.
```

### Tema 9: Promesas y async/await · Intermedio · 20 min

#### Explicación

Algunas tareas tardan, como pedir datos a un servidor. Una **promesa** (Promise) representa un resultado que llegará después: se **resuelve** con el dato o se **rechaza** con un error. Dentro de una función `async`, `await` espera ese resultado sin congelar el programa.

#### Ejemplos

```animacion
js-async
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Esperar varias cosas a la vez
paso: `const esperar = ms => new Promise(r => setTimeout(r, ms));` crea una promesa que se resuelve después de `ms` milisegundos.
paso: `await Promise.all([esperar(500), esperar(500)]);` espera las dos al mismo tiempo.
paso: Tarda medio segundo, no uno: las dos esperas van en paralelo.
```
