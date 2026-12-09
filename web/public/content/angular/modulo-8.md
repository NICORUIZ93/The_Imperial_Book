# Módulo 8: Comunicación entre componentes

**Objetivo:** pasarle datos a un componente con `input()` e `input.required()`, recibir sus avisos con `output()`, compartir un dato en las dos direcciones con `model()`, meterle contenido con `<ng-content />` y tomar un componente hijo desde el padre con `viewChild()`.

**Fuente:** documentación oficial de Angular 22 (angular.dev). Probado el 8 de diciembre de 2026 con Angular 22.3: cada ejemplo se compiló con `ng build`, se abrió en el navegador y se tocaron sus botones; lo que muestra cada resultado es lo que se vio, y los errores NG8008, NG5002 y TS2322 son los que dio el compilador.

Cada ejemplo trae el código completo de cada archivo: cópialo en tu aplicación (carpeta `src/app`, capítulo 0), guarda y tu página debe verse como el resultado.

## Aprende construyendo

### Tema 1: input() · Básico · 15 min

#### Explicación

Un componente se puede reusar si los datos le llegan de afuera. Un **input** (entrada) es un dato que el componente recibe de quien lo usa: el componente de afuera se llama **padre** y el de adentro, **hijo**. Se crea con `input(valorPorDefecto)` y se lee como un signal, con paréntesis.

#### Ejemplos

```animacion
a08-input
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Un producto que recibe su nombre y su precio**

Un componente hijo, `Producto`, que App usa dos veces: una con datos y otra sin ninguno. Créalo con `ng g c producto` y deja sus archivos así:

`src/app/producto/producto.ts`

```ts
import { Component, input } from '@angular/core';

@Component({
  selector: 'app-producto',
  templateUrl: './producto.html',
})
export class Producto {
  nombre = input('Producto');
  precio = input(0);
}
```

`src/app/producto/producto.html`

```html
<p>{{ nombre() }}: {{ precio() }}</p>
```

`src/app/app.ts`

```ts
import { Component } from '@angular/core';
import { Producto } from './producto/producto';

@Component({
  selector: 'app-root',
  imports: [Producto],
  templateUrl: './app.html',
})
export class App {}
```

`src/app/app.html`

```html
<app-producto nombre="Pan de bono" [precio]="2500" />
<app-producto />
```

```resultado
<p>Pan de bono: 2500</p>
<p>Producto: 0</p>
```

El primero muestra lo que le pasó App. El segundo no recibió nada y usa los valores por defecto: `'Producto'` y `0`.

**Ejemplo 2 · Un input dentro de un computed**

El producto calcula cuánto cuesta la docena a partir de su precio. App muestra solo el pan de bono.

`src/app/producto/producto.ts`

```ts
import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-producto',
  templateUrl: './producto.html',
})
export class Producto {
  nombre = input('Producto');
  precio = input(0);
  docena = computed(() => this.precio() * 12);
}
```

`src/app/producto/producto.html`

```html
<p>{{ nombre() }}: {{ precio() }}</p>
<p>La docena: {{ docena() }}</p>
```

`src/app/app.html`

```html
<app-producto nombre="Pan de bono" [precio]="2500" />
```

`src/app/app.ts` queda igual que en el ejemplo 1.

```resultado
<p>Pan de bono: 2500</p>
<p>La docena: 30000</p>
```

Un input es un signal, así que `computed` lo puede leer: si el padre cambia el precio, la docena se recalcula sola.

### Tema 2: input.required() · Básico · 10 min

#### Explicación

Hay datos sin los que el componente no tiene sentido: un producto sin nombre, por ejemplo. Un **input obligatorio** (required input) se crea con `input.required<tipo>()`. No lleva valor por defecto y, si alguien usa el componente sin pasarlo, la aplicación no compila.

#### Ejemplos

```animacion
a08-input-required
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Volver obligatorio el nombre**

`nombre` pasa a ser obligatorio; `precio` sigue siendo opcional.

`src/app/producto/producto.ts`

```ts
import { Component, input } from '@angular/core';

@Component({
  selector: 'app-producto',
  templateUrl: './producto.html',
})
export class Producto {
  nombre = input.required<string>();
  precio = input(0);
}
```

`src/app/app.html`

```html
<app-producto nombre="Almojábana" />
```

`src/app/producto/producto.html` y `src/app/app.ts` quedan igual que en el ejemplo 1 del tema 1.

```resultado
<p>Almojábana: 0</p>
```

`<string>` dice el tipo del dato. Hay que escribirlo porque ya no hay un valor por defecto del que TypeScript lo deduzca. El precio no llegó, así que vale 0.

**Ejemplo 2 · El error de pasar el precio sin corchetes**

Ahora App sí le pasa el precio, pero escrito como un texto fijo.

`src/app/app.html`

```html
<app-producto nombre="Almojábana" precio="2200" />
```

Los demás archivos quedan igual que en el ejemplo 1.

```salida
$ ng build
✘ [ERROR] TS2322: Type 'string' is not assignable to type 'number'. [plugin angular-compiler]

    src/app/app.html:1:34:
      1 │ <app-producto nombre="Almojábana" precio="2200" />
        ╵                                  ~~~~~~
```

Sin corchetes, `precio="2200"` entrega el texto `"2200"`, y `precio` espera un número.

**Ejemplo 3 · Arreglarlo con corchetes**

La misma línea, con `[precio]`.

`src/app/app.html`

```html
<app-producto nombre="Almojábana" [precio]="2200" />
```

Los demás archivos quedan igual que en el ejemplo 1.

```resultado
<p>Almojábana: 2200</p>
```

Con corchetes, Angular evalúa lo de adentro y llega el número 2200. El texto fijo (`nombre="Almojábana"`) no necesita corchetes.

### Tema 3: output() · Básico · 15 min

#### Explicación

Un input baja del padre al hijo. Para el camino contrario está el **output** (salida): un aviso que el hijo dispara y el padre escucha. Se crea con `output<tipo>()`, se dispara con `emit(dato)` y el padre lo escucha entre paréntesis, como un `(click)`. El dato que llega se llama `$event`.

#### Ejemplos

```animacion
a08-output
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Un aviso sin dato**

El producto tiene un botón «Agregar». Al tocarlo, avisa a App, y App suma uno al carrito.

`src/app/producto/producto.ts`

```ts
import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-producto',
  templateUrl: './producto.html',
})
export class Producto {
  nombre = input.required<string>();
  precio = input(0);
  agregar = output();
}
```

`src/app/producto/producto.html`

```html
<p>{{ nombre() }}: {{ precio() }}</p>
<button (click)="agregar.emit()">Agregar</button>
```

`src/app/app.ts`

```ts
import { Component, signal } from '@angular/core';
import { Producto } from './producto/producto';

@Component({
  selector: 'app-root',
  imports: [Producto],
  templateUrl: './app.html',
})
export class App {
  cantidad = signal(0);
}
```

`src/app/app.html`

```html
<app-producto nombre="Pan de bono" [precio]="2500" (agregar)="cantidad.update(n => n + 1)" />
<p>En el carrito: {{ cantidad() }}</p>
```

Después de tocar «Agregar» dos veces:

```resultado
<p>Pan de bono: 2500</p>
<button>Agregar</button>
<p>En el carrito: 2</p>
```

`output()` sin `<tipo>` crea un aviso que no lleva nada. App lo escucha con `(agregar)`, igual que escucharía un `(click)`.

**Ejemplo 2 · Un aviso que lleva el nombre**

Ahora el aviso lleva el nombre del producto, y App guarda la lista de lo que se agregó.

`src/app/producto/producto.ts`

```ts
import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-producto',
  templateUrl: './producto.html',
})
export class Producto {
  nombre = input.required<string>();
  precio = input(0);
  agregar = output<string>();
}
```

`src/app/producto/producto.html`

```html
<p>{{ nombre() }}: {{ precio() }}</p>
<button (click)="agregar.emit(nombre())">Agregar</button>
```

`src/app/app.ts`

```ts
import { Component, signal } from '@angular/core';
import { Producto } from './producto/producto';

@Component({
  selector: 'app-root',
  imports: [Producto],
  templateUrl: './app.html',
})
export class App {
  carrito = signal<string[]>([]);

  guardar(nombre: string) {
    this.carrito.update(lista => [...lista, nombre]);
  }
}
```

`src/app/app.html`

```html
<app-producto nombre="Pan de bono" [precio]="2500" (agregar)="guardar($event)" />
<app-producto nombre="Mantecada" [precio]="3000" (agregar)="guardar($event)" />
<p>En el carrito: {{ carrito().join(', ') }}</p>
```

Después de tocar «Agregar» en el pan de bono, en la mantecada y otra vez en el pan de bono:

```resultado
<p>Pan de bono: 2500</p>
<button>Agregar</button>
<p>Mantecada: 3000</p>
<button>Agregar</button>
<p>En el carrito: Pan de bono, Mantecada, Pan de bono</p>
```

`emit(nombre())` manda el nombre. En App, `$event` es ese nombre y `guardar($event)` lo agrega a la lista.

### Tema 4: model() y two-way binding · Intermedio · 20 min

#### Explicación

A veces el hijo debe cambiar un dato del padre: un selector de cantidad, por ejemplo. Un **model** (`model()`) es un input que el hijo también puede cambiar con `set` o `update`. El padre lo une con **two-way binding** (enlace en dos direcciones), escrito `[( )]`: los corchetes bajan el dato y los paréntesis lo traen de vuelta.

#### Ejemplos

```animacion
a08-model
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Un selector de cantidad unido al padre**

`Cantidad` tiene los botones - y +. App le pasa sus `panes` con `[(valor)]` y muestra cuánto cuestan. Crea el hijo con `ng g c cantidad`.

`src/app/cantidad/cantidad.ts`

```ts
import { Component, model } from '@angular/core';

@Component({
  selector: 'app-cantidad',
  templateUrl: './cantidad.html',
})
export class Cantidad {
  valor = model(1);
}
```

`src/app/cantidad/cantidad.html`

```html
<button (click)="valor.update(v => v - 1)">-</button>
{{ valor() }}
<button (click)="valor.update(v => v + 1)">+</button>
```

`src/app/app.ts`

```ts
import { Component, signal } from '@angular/core';
import { Cantidad } from './cantidad/cantidad';

@Component({
  selector: 'app-root',
  imports: [Cantidad],
  templateUrl: './app.html',
})
export class App {
  panes = signal(2);
}
```

`src/app/app.html`

```html
<app-cantidad [(valor)]="panes" />
<p>Pides {{ panes() }} panes de bono: {{ panes() * 2500 }} pesos</p>
```

Después de tocar + dos veces:

```resultado
<button>-</button> 4 <button>+</button>
<p>Pides 4 panes de bono: 10000 pesos</p>
```

El hijo cambió `valor` de 2 a 4, y `panes` del padre cambió con él. Por dentro, `model()` crea un input `valor` y un output `valorChange`; `[(valor)]` usa los dos.

**Ejemplo 2 · El padre también cambia al hijo**

Un botón de App pone media docena.

`src/app/app.html`

```html
<app-cantidad [(valor)]="panes" />
<p>Pides {{ panes() }} panes de bono: {{ panes() * 2500 }} pesos</p>
<button (click)="panes.set(6)">Media docena</button>
```

`src/app/app.ts` y los archivos de `cantidad` quedan igual que en el ejemplo 1.

Después de tocar «Media docena»:

```resultado
<button>-</button> 6 <button>+</button>
<p>Pides 6 panes de bono: 15000 pesos</p>
<button>Media docena</button>
```

El selector del hijo también muestra 6: el dato es uno solo, compartido.

**Ejemplo 3 · El error de poner paréntesis dentro de [( )]**

El mismo `app.html` del ejemplo 1, pero con `panes()`.

`src/app/app.html`

```html
<app-cantidad [(valor)]="panes()" />
<p>Pides {{ panes() }} panes de bono: {{ panes() * 2500 }} pesos</p>
```

```salida
$ ng build
✘ [ERROR] NG5002: Unsupported expression in a two-way binding [plugin angular-compiler]

    src/app/app.html:1:14:
      1 │ <app-cantidad [(valor)]="panes()" />
        ╵               ~~~~~~~~~~~~~~~~~~~
```

Dentro de `[( )]` va el signal sin paréntesis, para que el hijo pueda cambiarlo. Con `panes()` solo llegaría el número. Se arregla volviendo a `[(valor)]="panes"`.

### Tema 5: Proyección de contenido con ng-content · Básico · 15 min

#### Explicación

Con los inputs pasas datos sueltos. Con la **proyección de contenido** (content projection) pasas un pedazo de HTML completo: lo que escribes entre la etiqueta de apertura y la de cierre del componente. El hijo decide dónde mostrarlo con `<ng-content />`. Sirve para marcos que se repiten: tarjetas, ventanas, paneles.

#### Ejemplos

```animacion
a08-ng-content
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Una tarjeta con borde**

`Tarjeta` dibuja un marco y deja un hueco con `<ng-content />`. Créala con `ng g c tarjeta`.

`src/app/tarjeta/tarjeta.ts`

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-tarjeta',
  templateUrl: './tarjeta.html',
  styleUrl: './tarjeta.css',
})
export class Tarjeta {}
```

`src/app/tarjeta/tarjeta.html`

```html
<div class="tarjeta">
  <ng-content />
</div>
```

`src/app/tarjeta/tarjeta.css`

```css
.tarjeta {
  border: 2px solid #c58b2b;
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 8px;
}
```

`src/app/app.ts`

```ts
import { Component } from '@angular/core';
import { Tarjeta } from './tarjeta/tarjeta';

@Component({
  selector: 'app-root',
  imports: [Tarjeta],
  templateUrl: './app.html',
})
export class App {}
```

`src/app/app.html`

```html
<app-tarjeta>
  <p>Pan de bono recién horneado</p>
</app-tarjeta>
```

```resultado
<table border="1" cellpadding="10" width="100%"><tr><td>
<p>Pan de bono recién horneado</p>
</td></tr></table>
```

El párrafo que App escribió entre `<app-tarjeta>` y `</app-tarjeta>` sale donde estaba `<ng-content />`, dentro del marco.

**Ejemplo 2 · Un componente dentro de la tarjeta**

Dentro de la tarjeta va el `Producto` del tema 2 y un botón.

`src/app/producto/producto.ts`

```ts
import { Component, input } from '@angular/core';

@Component({
  selector: 'app-producto',
  templateUrl: './producto.html',
})
export class Producto {
  nombre = input.required<string>();
  precio = input(0);
}
```

`src/app/producto/producto.html`

```html
<p>{{ nombre() }}: {{ precio() }}</p>
```

`src/app/app.ts`

```ts
import { Component } from '@angular/core';
import { Producto } from './producto/producto';
import { Tarjeta } from './tarjeta/tarjeta';

@Component({
  selector: 'app-root',
  imports: [Producto, Tarjeta],
  templateUrl: './app.html',
})
export class App {}
```

`src/app/app.html`

```html
<app-tarjeta>
  <app-producto nombre="Mantecada" [precio]="3000" />
  <button>Agregar</button>
</app-tarjeta>
```

Los archivos de `tarjeta` quedan igual que en el ejemplo 1.

```resultado
<table border="1" cellpadding="10" width="100%"><tr><td>
<p>Mantecada: 3000</p>
<button>Agregar</button></td></tr></table>
```

Lo proyectado puede ser cualquier cosa: texto, botones u otros componentes.

### Tema 6: ng-content con select · Intermedio · 15 min

#### Explicación

Un componente puede tener varios huecos. Cada `<ng-content select="…" />` recibe solo lo que cumple su **selector CSS**: una etiqueta (`h2`), una clase (`.precio`) o un atributo (`[boton]`). El `<ng-content />` sin `select` recibe todo lo que sobra.

#### Ejemplos

```animacion
a08-ng-content-select
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Un hueco para el título**

App escribe el título al final, pero la tarjeta lo pone arriba.

`src/app/tarjeta/tarjeta.html`

```html
<div class="tarjeta">
  <ng-content select="h2" />
  <ng-content />
</div>
```

`src/app/app.html`

```html
<app-tarjeta>
  <p>Horneado hoy</p>
  <h2>Pan de bono</h2>
</app-tarjeta>
```

`tarjeta.ts`, `tarjeta.css` y `app.ts` quedan igual que en el ejemplo 1 del tema 5.

```resultado
<table border="1" cellpadding="10" width="100%"><tr><td>
<h2>Pan de bono</h2>
<p>Horneado hoy</p>
</td></tr></table>
```

El `<h2>` cumple `select="h2"` y va al primer hueco. El párrafo no cumple ningún `select`, así que va al `<ng-content />` sin `select`.

**Ejemplo 2 · Un hueco por atributo**

Se agrega un pie con un hueco para lo que tenga el atributo `boton`.

`src/app/tarjeta/tarjeta.html`

```html
<div class="tarjeta">
  <ng-content select="h2" />
  <ng-content />
  <footer>
    <ng-content select="[boton]" />
  </footer>
</div>
```

`src/app/app.html`

```html
<app-tarjeta>
  <button boton>Agregar</button>
  <p>Horneado hoy</p>
  <h2>Pan de bono</h2>
</app-tarjeta>
```

```resultado
<table border="1" cellpadding="10" width="100%"><tr><td>
<h2>Pan de bono</h2>
<p>Horneado hoy</p>
<footer><button boton>Agregar</button></footer>
</td></tr></table>
```

`boton` es un atributo inventado, sin valor. El botón queda abajo, en el pie, aunque en `app.html` está escrito primero.

### Tema 7: viewChild() · Intermedio · 20 min

#### Explicación

A veces el padre necesita tocar algo de su propia plantilla: llamar un método de un componente hijo o poner el cursor en un campo. `viewChild()` busca ese elemento en el HTML del componente y lo entrega como un signal. Con `viewChild.required()` Angular garantiza que existe; sin `required`, puede valer `undefined`.

#### Ejemplos

```animacion
a08-viewchild
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Poner el cursor en un campo**

Un botón que lleva el cursor al campo de la nota.

`src/app/app.ts`

```ts
import { Component, ElementRef, viewChild } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  campo = viewChild.required<ElementRef<HTMLInputElement>>('campo');

  escribirNota() {
    this.campo().nativeElement.focus();
  }
}
```

`src/app/app.html`

```html
<input #campo placeholder="Nota para el pedido" />
<button (click)="escribirNota()">Escribir nota</button>
```

```resultado
<input placeholder="Nota para el pedido">
<button>Escribir nota</button>
```

Al tocar «Escribir nota», el cursor queda dentro del campo. `#campo` le pone nombre al `<input>`; `viewChild.required('campo')` lo busca por ese nombre y `nativeElement` es el `<input>` real del navegador.

**Ejemplo 2 · Llamar un método del hijo**

`Cantidad` (del tema 4) tiene un método `reiniciar()`, y App lo llama desde su botón.

`src/app/cantidad/cantidad.ts`

```ts
import { Component, model } from '@angular/core';

@Component({
  selector: 'app-cantidad',
  templateUrl: './cantidad.html',
})
export class Cantidad {
  valor = model(1);

  reiniciar() {
    this.valor.set(1);
  }
}
```

`src/app/app.ts`

```ts
import { Component, viewChild } from '@angular/core';
import { Cantidad } from './cantidad/cantidad';

@Component({
  selector: 'app-root',
  imports: [Cantidad],
  templateUrl: './app.html',
})
export class App {
  selector = viewChild.required(Cantidad);

  empezarDeNuevo() {
    this.selector().reiniciar();
  }
}
```

`src/app/app.html`

```html
<app-cantidad />
<button (click)="empezarDeNuevo()">Empezar de nuevo</button>
```

`src/app/cantidad/cantidad.html` queda igual que en el ejemplo 1 del tema 4.

Después de tocar + tres veces (llega a 4) y luego «Empezar de nuevo»:

```resultado
<button>-</button> 1 <button>+</button><button>Empezar de nuevo</button>
```

`viewChild.required(Cantidad)` busca el `<app-cantidad>` de la plantilla de App. Con él, App llama `reiniciar()` y el hijo vuelve a 1.

**Ejemplo 3 · Un hijo que a veces no está**

El selector ahora se puede ocultar con `@if`, así que `viewChild` va sin `required`.

`src/app/app.ts`

```ts
import { Component, signal, viewChild } from '@angular/core';
import { Cantidad } from './cantidad/cantidad';

@Component({
  selector: 'app-root',
  imports: [Cantidad],
  templateUrl: './app.html',
})
export class App {
  verSelector = signal(true);
  selector = viewChild(Cantidad);

  empezarDeNuevo() {
    this.selector()?.reiniciar();
  }
}
```

`src/app/app.html`

```html
@if (verSelector()) {
  <app-cantidad />
}
<button (click)="verSelector.set(false)">Ocultar</button>
<button (click)="verSelector.set(true)">Mostrar</button>
<button (click)="empezarDeNuevo()">Empezar de nuevo</button>
```

Los archivos de `cantidad` quedan igual que en el ejemplo 2.

Después de tocar «Ocultar» y luego «Empezar de nuevo»:

```resultado
<button>Ocultar</button><button>Mostrar</button><button>Empezar de nuevo</button>
```

No sale ningún error. Con el selector oculto, `selector()` vale `undefined`, y `?.` hace que `reiniciar()` simplemente no se llame.

### Tema 8: El error más común: olvidar un input obligatorio · Básico · 10 min

#### Explicación

Si un componente tiene un `input.required()` y lo usas sin pasarle ese dato, `ng build` (y `npm start`) se detiene con el error **NG8008**. El mensaje dice qué input falta, de qué componente y en qué línea del HTML.

#### Ejemplos

```animacion
a08-input-falta
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Provocar el error**

El `Producto` del tema 2 (con `nombre` obligatorio), usado sin `nombre`.

`src/app/app.html`

```html
<app-producto [precio]="2500" />
```

```salida
$ ng build
✘ [ERROR] NG8008: Required input 'nombre' from component Producto must be specified. [plugin angular-compiler]

    src/app/app.html:1:1:
      1 │ <app-producto [precio]="2500" />
        ╵  ~~~~~~~~~~~~
```

Se lee así: falta el input `nombre` (`Required input 'nombre'`), del componente `Producto`, en `app.html`, línea 1, columna 1.

**Ejemplo 2 · Arreglarlo**

Se agrega `nombre` en esa línea.

`src/app/app.html`

```html
<app-producto nombre="Pan de bono" [precio]="2500" />
```

```resultado
<p>Pan de bono: 2500</p>
```

Con el dato obligatorio puesto, `ng build` termina sin errores y la página vuelve.
