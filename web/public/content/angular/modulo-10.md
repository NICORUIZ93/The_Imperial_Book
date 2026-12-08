# Módulo 10: Signals básicos

**Objetivo:** guardar los datos de un componente en signals, leerlos con paréntesis, cambiarlos con `set()` y `update()`, calcular datos derivados con `computed()` y reaccionar a los cambios con `effect()`, sabiendo cuándo no usarlo.

**Fuente:** documentación oficial de Angular 22 (angular.dev). Probado el 8 de diciembre de 2026 con Angular 22.3: cada ejemplo se compiló con `ng build`, se abrió en el navegador y se tocaron sus botones; lo que muestra cada resultado es lo que se vio, y el aviso NG8109 y los errores TS2339 y TS2322 son los que dio el compilador.

Cada ejemplo trae el código completo de cada archivo: cópialo en tu aplicación (carpeta `src/app`, capítulo 0), guarda y tu página debe verse como el resultado.

## Aprende construyendo

### Tema 1: signal() · Básico · 15 min

#### Explicación

Un **signal** (señal) es una caja que guarda un valor y avisa cuando ese valor cambia. Gracias al aviso, Angular sabe qué partes de la página debe volver a dibujar, sin revisar todo. Se crea con `signal(valorInicial)` y se importa de `@angular/core`. Un signal que puedes cambiar se llama **WritableSignal** (signal escribible).

#### Ejemplos

```animacion
a10-signal
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Un signal que guarda una lista**

Un carrito que empieza vacío y muestra cuántos productos tiene.

`src/app/app.ts`

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  carrito = signal<string[]>([]);
}
```

`src/app/app.html`

```html
<p>Productos en el carrito: {{ carrito().length }}</p>
```

```resultado
<p>Productos en el carrito: 0</p>
```

`<string[]>` dice que es una lista de textos. Con la lista vacía, TypeScript no puede adivinarlo solo.

**Ejemplo 2 · El error de no decir el tipo**

El mismo carrito sin `<string[]>`, y un método que le agrega un pan.

`src/app/app.ts`

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  carrito = signal([]);

  agregar() {
    this.carrito.update(lista => [...lista, 'Pan de bono']);
  }
}
```

```salida
$ ng build
✘ [ERROR] TS2322: Type 'string' is not assignable to type 'never'.
    src/app/app.ts:11:44:
      11 │     this.carrito.update(lista => [...lista, 'Pan de bono']);
```

`never` es «una lista donde no cabe nada». Se arregla escribiendo el tipo: `signal<string[]>([])`.

### Tema 2: Leer un signal con () · Básico · 10 min

#### Explicación

Para sacar el valor de la caja, se **llama** al signal como si fuera una función: `cantidad()`. Funciona igual en el HTML y en TypeScript (en TypeScript, con `this.` delante). Leer no cambia nada: solo entrega el valor que hay en ese momento.

#### Ejemplos

```animacion
a10-leer
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Leer en el HTML, también dentro de una cuenta**

Tres panes de bono y lo que cuestan.

`src/app/app.ts`

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  cantidad = signal(3);
}
```

`src/app/app.html`

```html
<p>Cantidad: {{ cantidad() }}</p>
<p>A pagar: {{ cantidad() * 2500 }}</p>
```

```resultado
<p>Cantidad: 3</p>
<p>A pagar: 7500</p>
```

`cantidad()` entrega el 3 que hay en la caja, y con él se puede hacer cualquier cuenta.

**Ejemplo 2 · Leer en TypeScript, con this**

La misma cuenta, ahora dentro de un método de la clase.

`src/app/app.ts`

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  cantidad = signal(3);

  aPagar() {
    return this.cantidad() * 2500;
  }
}
```

`src/app/app.html`

```html
<p>Cantidad: {{ cantidad() }}</p>
<p>A pagar: {{ aPagar() }}</p>
```

```resultado
<p>Cantidad: 3</p>
<p>A pagar: 7500</p>
```

Dentro de la clase, el signal es una propiedad: se escribe `this.cantidad()`. En el HTML no lleva `this`.

### Tema 3: set() · Básico · 10 min

#### Explicación

`set(valorNuevo)` reemplaza el valor del signal por otro. No mira lo que había antes: sirve para poner un valor fijo, como reiniciar a 1 o elegir un producto. Después del `set`, todo lo que lee ese signal se actualiza solo.

#### Ejemplos

```animacion
a10-set
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Un botón que pone un valor**

Un aviso de si la panadería está abierta, y un botón para cerrarla.

`src/app/app.ts`

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  abierta = signal(true);
}
```

`src/app/app.html`

```html
<p>¿Abierta? {{ abierta() }}</p>
<button (click)="abierta.set(false)">Cerrar</button>
```

Después de tocar «Cerrar»:

```resultado
<p>¿Abierta? false</p>
<button>Cerrar</button>
```

Antes del clic decía `true`. `set(false)` cambió el valor y la página se actualizó sola.

**Ejemplo 2 · set() dentro de un método**

Un botón que cambia el producto y su precio a la vez.

`src/app/app.ts`

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  producto = signal('Pan de bono');
  precio = signal(2500);

  elegirMantecada() {
    this.producto.set('Mantecada');
    this.precio.set(3000);
  }
}
```

`src/app/app.html`

```html
<h1>{{ producto() }}</h1>
<p>Precio: {{ precio() }}</p>
<button (click)="elegirMantecada()">Mantecada</button>
```

Después de tocar «Mantecada»:

```resultado
<h1>Mantecada</h1>
<p>Precio: 3000</p>
<button>Mantecada</button>
```

Antes del clic decía «Pan de bono» y 2500. En un método, `set` se usa con `this`.

### Tema 4: update() · Básico · 10 min

#### Explicación

`update(fn)` calcula el valor nuevo a partir del anterior. Recibe una **función flecha**: le llega el valor actual y devuelve el siguiente, como `n => n + 1`. Se usa cuando el cambio depende de lo que ya había: sumar uno, quitar uno, agregar a una lista.

#### Ejemplos

```animacion
a10-update
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Sumar uno**

Un botón que agrega un pan cada vez que lo tocas.

`src/app/app.ts`

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  cantidad = signal(1);
}
```

`src/app/app.html`

```html
<p>Cantidad: {{ cantidad() }}</p>
<button (click)="cantidad.update(n => n + 1)">Uno más</button>
```

Después de tocar «Uno más» dos veces:

```resultado
<p>Cantidad: 3</p>
<button>Uno más</button>
```

`n` es el valor que había (1, luego 2) y `n + 1` es el nuevo.

**Ejemplo 2 · Restar, sin bajar de 1**

Se agrega un botón que quita un pan, pero la cantidad nunca baja de 1.

`src/app/app.ts`

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  cantidad = signal(1);

  unoMenos() {
    this.cantidad.update(n => Math.max(n - 1, 1));
  }
}
```

`src/app/app.html`

```html
<p>Cantidad: {{ cantidad() }}</p>
<button (click)="cantidad.update(n => n + 1)">Uno más</button>
<button (click)="unoMenos()">Uno menos</button>
```

Después de tocar «Uno más» una vez y «Uno menos» tres veces:

```resultado
<p>Cantidad: 1</p>
<button>Uno más</button>
<button>Uno menos</button>
```

`Math.max(a, b)` devuelve el mayor de los dos números: cuando `n - 1` da 0, gana el 1.

**Ejemplo 3 · update() con una lista**

Un carrito al que cada clic le agrega una almojábana.

`src/app/app.ts`

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  carrito = signal<string[]>([]);
}
```

`src/app/app.html`

```html
<button (click)="carrito.update(lista => [...lista, 'Almojábana'])">Agregar</button>
<p>Carrito: {{ carrito().join(', ') }}</p>
```

Después de tocar «Agregar» dos veces:

```resultado
<button>Agregar</button>
<p>Carrito: Almojábana, Almojábana</p>
```

`[...lista, 'Almojábana']` arma una lista nueva: copia lo que había y pone la almojábana al final. `join(', ')` une la lista en un texto separado por comas.

### Tema 5: computed() · Básico · 15 min

#### Explicación

Un **computed** (calculado) es un signal de solo lectura cuyo valor sale de otros signals: `computed(() => this.precio() * this.cantidad())`. Angular anota qué signals leyó y lo recalcula solo cuando alguno cambia. No tiene `set` ni `update`: nadie lo cambia a mano.

#### Ejemplos

```animacion
a10-computed
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Un total calculado**

El total sale del precio por la cantidad, y se recalcula solo.

`src/app/app.ts`

```ts
import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  precio = signal(2500);
  cantidad = signal(1);
  total = computed(() => this.precio() * this.cantidad());
}
```

`src/app/app.html`

```html
<p>Cantidad: {{ cantidad() }}</p>
<p>Total: {{ total() }}</p>
<button (click)="cantidad.update(n => n + 1)">Uno más</button>
```

Después de tocar «Uno más» una vez:

```resultado
<p>Cantidad: 2</p>
<p>Total: 5000</p>
<button>Uno más</button>
```

El botón solo cambia la cantidad. Nadie toca el total: pasó de 2500 a 5000 porque leyó `cantidad()`.

**Ejemplo 2 · Un sí o un no calculado**

Un mensaje de descuento que aparece al llevar 6 panes o más.

`src/app/app.ts`

```ts
import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  cantidad = signal(5);
  hayDescuento = computed(() => this.cantidad() >= 6);
}
```

`src/app/app.html`

```html
<p>Cantidad: {{ cantidad() }}</p>
@if (hayDescuento()) {
  <p>¡Media docena con descuento!</p>
}
<button (click)="cantidad.update(n => n + 1)">Uno más</button>
```

Empieza en 5, sin mensaje. Después de tocar «Uno más»:

```resultado
<p>Cantidad: 6</p>
<p>¡Media docena con descuento!</p>
<button>Uno más</button>
```

Un computed puede dar cualquier tipo de dato. Aquí da `true` o `false`, y el `@if` lo usa.

### Tema 6: effect() · Intermedio · 15 min

#### Explicación

Un **effect** (efecto) es una función que Angular ejecuta una vez al empezar y otra vez cada vez que cambia algún signal que leyó. Se escribe en el constructor. Sirve para **efectos secundarios**: cosas fuera de la página, como escribir en la consola o guardar en `localStorage`, la memoria del navegador que sobrevive al recargar.

#### Ejemplos

```animacion
a10-effect
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Escribir en la consola en cada cambio**

Un effect que anota la cantidad cada vez que cambia.

`src/app/app.ts`

```ts
import { Component, effect, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  cantidad = signal(1);

  constructor() {
    effect(() => {
      console.log('Cantidad ahora: ' + this.cantidad());
    });
  }
}
```

`src/app/app.html`

```html
<p>Cantidad: {{ cantidad() }}</p>
<button (click)="cantidad.update(n => n + 1)">Uno más</button>
```

Después de tocar «Uno más» dos veces:

```resultado
<p>Cantidad: 3</p>
<button>Uno más</button>
```

La consola (F12) tiene tres líneas: `Cantidad ahora: 1` (al abrir), `Cantidad ahora: 2` y `Cantidad ahora: 3`.

**Ejemplo 2 · Recordar la cantidad al recargar**

El effect guarda la cantidad en `localStorage`, y el signal empieza con lo guardado.

`src/app/app.html` queda igual que en el ejemplo 1.

`src/app/app.ts`

```ts
import { Component, effect, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  cantidad = signal(Number(localStorage.getItem('cantidad') ?? 1));

  constructor() {
    effect(() => {
      localStorage.setItem('cantidad', String(this.cantidad()));
    });
  }
}
```

Después de tocar «Uno más» dos veces y recargar la página con F5:

```resultado
<p>Cantidad: 3</p>
<button>Uno más</button>
```

`getItem` devuelve lo guardado, o `null` la primera vez; con `?? 1` empieza en 1. `String(…)` y `Number(…)` pasan de número a texto y de vuelta, porque `localStorage` solo guarda textos.

### Tema 7: Cuándo no usar effect() · Intermedio · 10 min

#### Explicación

Un effect que copia un signal en otro funciona, pero es una trampa: el dato copiado se puede cambiar a mano y quedar mal, y el código es más largo. La regla: si el dato **se calcula** de otros signals, va en un `computed()`. El `effect()` queda para lo que sale de Angular, como la consola o `localStorage`.

#### Ejemplos

```animacion
a10-effect-mal
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · El total copiado con un effect (así no)**

Un total que un effect copia, y un botón que lo daña.

`src/app/app.ts`

```ts
import { Component, effect, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  cantidad = signal(1);
  total = signal(0);

  constructor() {
    effect(() => {
      this.total.set(this.cantidad() * 2500);
    });
  }
}
```

`src/app/app.html`

```html
<p>Cantidad: {{ cantidad() }}</p>
<p>Total: {{ total() }}</p>
<button (click)="total.set(99)">Dañar</button>
```

Después de tocar «Dañar»:

```resultado
<p>Cantidad: 1</p>
<p>Total: 99</p>
<button>Dañar</button>
```

Un pan de bono no cuesta 99. Como `total` es un signal normal, cualquiera puede cambiarlo y quedar mal.

**Ejemplo 2 · El mismo total con computed (así sí)**

Una sola línea, sin constructor.

`src/app/app.ts`

```ts
import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  cantidad = signal(1);
  total = computed(() => this.cantidad() * 2500);
}
```

`src/app/app.html`

```html
<p>Cantidad: {{ cantidad() }}</p>
<p>Total: {{ total() }}</p>
<button (click)="cantidad.update(n => n + 1)">Uno más</button>
```

Después de tocar «Uno más»:

```resultado
<p>Cantidad: 2</p>
<p>Total: 5000</p>
<button>Uno más</button>
```

El total siempre sale de la cantidad. Un botón con `total.set(99)` ni siquiera compila: un computed no tiene `set`.

Hay un tercer caso: un dato que depende de otro pero que la persona también cambia, como la cantidad que vuelve a 1 al cambiar de producto. Tampoco va en `effect`: es `linkedSignal()`, del capítulo 11.

### Tema 8: El error más común: olvidar los paréntesis o mutar un arreglo · Básico · 15 min

#### Explicación

Hay dos errores típicos. El primero es escribir `{{ cantidad }}` sin paréntesis: se muestra el signal mismo y no su valor. El segundo es **mutar** (cambiar por dentro) un arreglo con `carrito().push(…)`: el arreglo cambia, pero el signal no avisa porque sigue siendo el mismo arreglo, y lo que depende de él queda viejo.

#### Ejemplos

```animacion
a10-mutar
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Olvidar los paréntesis**

La cantidad en el HTML, sin `()`.

`src/app/app.ts`

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  cantidad = signal(1);
}
```

`src/app/app.html`

```html
<p>Cantidad: {{ cantidad }}</p>
```

```salida
$ ng build
▲ [WARNING] NG8109: cantidad is a function and should be invoked: cantidad()}. Find more at https://v22.angular.dev/extended-diagnostics/NG8109 [plugin angular-compiler]

    src/app/app.html:1:16:
      1 │ <p>Cantidad: {{ cantidad }}</p>
        ╵                 ~~~~~~~~

  Warning occurs in the template of component App.
```

Es un aviso (warning), no un error: compila igual. Con `npm start`, la página muestra «Cantidad: [Signal (cantidad): 1]», el signal mismo y no su valor. Se arregla con `{{ cantidad() }}`.

**Ejemplo 2 · Mutar el arreglo con push()**

Un carrito que se cambia por dentro, y un computed que cuenta sus productos.

`src/app/app.ts`

```ts
import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  carrito = signal<string[]>([]);
  cuantos = computed(() => this.carrito().length);

  agregar() {
    this.carrito().push('Pan de bono');
  }
}
```

`src/app/app.html`

```html
<button (click)="agregar()">Agregar pan de bono</button>
<p>En el carrito: {{ cuantos() }}</p>
```

Después de tocar «Agregar pan de bono» dos veces:

```resultado
<button>Agregar pan de bono</button>
<p>En el carrito: 0</p>
```

El arreglo sí tiene dos panes, pero sigue siendo el mismo arreglo: el signal no avisó y el computed se quedó en 0. No sale ningún error.

**Ejemplo 3 · El arreglo: update() con un arreglo nuevo**

Solo cambia la línea de `agregar()`.

`src/app/app.html` queda igual que en el ejemplo 2.

`src/app/app.ts`

```ts
import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  carrito = signal<string[]>([]);
  cuantos = computed(() => this.carrito().length);

  agregar() {
    this.carrito.update(lista => [...lista, 'Pan de bono']);
  }
}
```

Después de tocar «Agregar pan de bono» dos veces:

```resultado
<button>Agregar pan de bono</button>
<p>En el carrito: 2</p>
```

Ahora el signal recibe un arreglo nuevo, avisa, y el computed cuenta 2.
