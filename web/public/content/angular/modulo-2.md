# Módulo 2: TypeScript para Angular

**Objetivo:** escribir el TypeScript de Angular: tipos e inferencia, `interface` y `type`, uniones, clases, genéricos, tipos utilitarios (`Partial`, `Pick`, `Omit`, `Record`), decoradores y `async`/`await` con `Promise<T>`.

**Fuente:** manual oficial de TypeScript (typescriptlang.org). Probado con TypeScript 6.0.3 y Node.js 22: la terminal muestra la salida real de cada ejemplo.

**Para practicar:** en una carpeta nueva abierta en VS Code, ejecuta `npm init -y` y luego `npm install typescript`. Escribe el código en `ejemplo.ts`. Con `node ejemplo.ts` se ejecuta (Node 22.18 o más nuevo quita los tipos solo) y con `npx tsc --noEmit ejemplo.ts` se revisan los tipos sin ejecutar.

## Aprende construyendo

### Tema 1: Tipos básicos e inferencia · Básico · 15 min

#### Explicación

**TypeScript** es JavaScript con **tipos**: después de los dos puntos se dice qué clase de dato guarda cada variable (`string` texto, `number` número, `boolean` verdadero o falso). El revisor de tipos, `tsc`, encuentra los errores antes de ejecutar. Con **inferencia**, TypeScript deduce el tipo del valor inicial.

#### Ejemplos

```animacion
ts-tipos
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Tipos en una función
paso: Los parámetros llevan tipo y, después del paréntesis, el tipo que devuelve: `const conIva = (precio: number): number => precio * 1.19;`.
paso: `conIva(2500)` está bien; `conIva('2500')` es un error en `tsc`, porque `'2500'` es un texto.
paso: En Angular los tipos te avisan en VS Code, mientras escribes, subrayando en rojo.
```

### Tema 2: interface y type · Básico · 15 min

#### Explicación

Una **interface** describe la **forma** de un objeto: qué datos tiene y de qué tipo. Un **alias de tipo** (`type`) hace lo mismo y, además, puede nombrar uniones. Con `?` un dato es opcional. Los modelos de datos de una aplicación Angular se escriben así.

#### Ejemplos

```animacion
ts-interface
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Una función que recibe una lista de productos
paso: `interface Producto { id: number; nombre: string; precio: number; }`.
paso: `const total = (lista: Producto[]): number => lista.reduce((s, p) => s + p.precio, 0);`.
paso: Con pan (2500) y leche (4200), `total(...)` da `6700`, y dentro de `reduce` VS Code ya sabe que `p` tiene `precio`.
```

### Tema 3: Tipos unión y tipos literales · Básico · 15 min

#### Explicación

Un **tipo unión** acepta uno de varios tipos; `|` se lee «o». Un **tipo literal** es un valor exacto usado como tipo, como `'pendiente'`. Juntos limitan un dato a una lista cerrada de opciones, y TypeScript avisa si escribes una que no existe.

#### Ejemplos

```animacion
ts-union
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un rol de usuario
paso: `type Rol = 'admin' | 'cliente';` y `interface Usuario { nombre: string; rol: Rol; }`.
paso: `const u: Usuario = { nombre: 'Ana', rol: 'cliente' };`.
paso: `u.rol === 'admin' ? 'Puede editar' : 'Solo mira'` da `Solo mira`. `? :` es un if en una línea: condición, valor si sí, valor si no.
```

```pasos
titulo: Ejemplo 2 · Una respuesta que puede salir bien o mal
paso: `type Resultado = { ok: true; datos: string[] } | { ok: false; error: string };`.
paso: `` const mostrar = (r: Resultado) => r.ok ? r.datos.join(', ') : `Error: ${r.error}`; ``. Al revisar `r.ok`, TypeScript sabe cuál de las dos formas tiene.
paso: Con `{ ok: true, datos: ['Pan'] }` da `Pan`; con `{ ok: false, error: '404' }` da `Error: 404`.
```

### Tema 4: Clases · Básico · 20 min

#### Explicación

Una **clase** es un molde que junta **propiedades** (datos) y **métodos** (funciones). `new` crea un **objeto** con ese molde y `this` se refiere a ese objeto. Los componentes y servicios de Angular son clases. `private` y `readonly` protegen los datos.

#### Ejemplos

```animacion
ts-clases
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un contador que solo se cambia por su método
paso: `class Contador { private valor = 0; sumar() { this.valor++; return this.valor; } }`. `++` suma 1.
paso: `const c = new Contador();`, luego `c.sumar();` y `console.log(c.sumar());`.
paso: Muestra `2`. Desde afuera no se puede escribir `c.valor = 100`: es `private`.
```

### Tema 5: Genéricos · Intermedio · 20 min

#### Explicación

Un **genérico** es un tipo que se escoge al usar la función o la clase, escrito entre `< >`, por costumbre `T`. Así una misma función sirve para números, textos o productos sin perder el tipo. Angular lo usa en `signal<T>`, `input<T>` y `httpResource<T>`.

#### Ejemplos

```animacion
ts-genericos
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Una clase genérica
paso: `class Caja<T> { private items: T[] = []; agregar(x: T) { this.items.push(x); } cantidad() { return this.items.length; } }`.
paso: `const caja = new Caja<string>();` crea una caja solo de textos.
paso: `caja.agregar('Pan');` y `caja.cantidad()` da `1`. `caja.agregar(5)` sería un error: la caja es de textos.
```

### Tema 6: Tipos utilitarios: Partial, Pick, Omit y Record · Intermedio · 20 min

#### Explicación

Los **tipos utilitarios** crean tipos nuevos a partir de otros: `Partial<T>` vuelve todo opcional, `Pick<T, K>` toma algunos datos, `Omit<T, K>` quita algunos y `Record<K, V>` describe un objeto de claves y valores. Evitan escribir la misma interface varias veces.

#### Ejemplos

```animacion
ts-utilitarios
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Actualizar un producto con lo que cambió
paso: `const actualizar = (p: Producto, cambios: Partial<Producto>): Producto => ({ ...p, ...cambios });`.
paso: `actualizar({ id: 1, nombre: 'Pan', precio: 2500 }, { precio: 2700 })` da `{ id: 1, nombre: 'Pan', precio: 2700 }`.
paso: Es spread (capítulo 1) con tipos: los cambios pueden traer cualquier dato del producto, o ninguno.
```

```pasos
titulo: Ejemplo 2 · Record con claves fijas
paso: `const stock: Record<'pan' | 'leche', number> = { pan: 10, leche: 4 };`.
paso: Si falta una clave, `tsc` dice `Property 'leche' is missing in type '{ pan: number; }'`.
paso: Así ningún producto de la lista se queda sin su cantidad.
```

### Tema 7: Decoradores · Intermedio · 15 min

#### Explicación

Un **decorador** es una función que se escribe con `@` encima de una clase (o de un método o una propiedad) y le agrega comportamiento. Angular usa `@Component` para decir que una clase es un componente. En el día a día no se escriben decoradores propios: se usan los de Angular.

#### Ejemplos

```animacion
ts-decoradores
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Leer un decorador de Angular
paso: `@Component({ selector: 'app-saludo', template: '<p>Hola</p>' })` va justo encima de `export class Saludo {}`.
paso: Lo de adentro es un objeto (capítulo 1) con la configuración: el nombre de la etiqueta y su HTML.
paso: Angular lee ese objeto y sabe dónde y cómo dibujar la clase. Lo verás en el capítulo 4.
```

### Tema 8: async/await con tipos: Promise<T> · Intermedio · 15 min

#### Explicación

Una función `async` siempre devuelve una **promesa**; en TypeScript se escribe `Promise<T>`, donde `T` es el tipo del dato que llegará. `Promise<void>` significa que no trae dato, solo avisa cuando termina. Con el tipo, `await` entrega un valor que VS Code ya conoce.

#### Ejemplos

```animacion
ts-async
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Una espera sin dato
paso: `const esperar = (ms: number): Promise<void> => new Promise(r => setTimeout(r, ms));`.
paso: `await esperar(1000);` espera un segundo; no devuelve nada que guardar.
paso: Después de la espera, `console.log('listo')` muestra `listo`.
```
