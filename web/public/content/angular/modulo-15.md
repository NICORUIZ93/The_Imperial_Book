# Módulo 15: Servicios y estado compartido

**Objetivo:** crear servicios con `@Service()` (y reconocer `@Injectable({ providedIn: 'root' })`), guardar en ellos el estado que comparten varios componentes con signals que solo el servicio puede cambiar, y hacer que ese estado sobreviva a recargar la página.

**Fuente:** documentación oficial de Angular 22 (angular.dev). Probado el 8 de diciembre de 2026 con Angular 22.3: `ng g s` se ejecutó y su salida es la real; cada ejemplo se compiló con `ng build`, se abrió en el navegador, se tocaron sus botones y se recargó la página; lo que muestra cada resultado es lo que se vio, y el error TS2339 es el que dio el compilador.

Cada ejemplo trae el código completo de cada archivo: cópialo en tu aplicación (carpeta `src/app`, capítulo 0), guarda y tu página debe verse como el resultado. Los componentes de este capítulo tienen la plantilla dentro del mismo archivo, en `template`.

## Aprende construyendo

### Tema 1: @Service() y ng generate service · Básico · 15 min

#### Explicación

Un **servicio** es una clase que guarda datos y funciones que varios componentes necesitan, como el carrito de la tienda. `ng generate service` (corto: `ng g s`) lo crea. En Angular 22 la clase sale con el decorador **@Service()**, que es nuevo: la registra sola en el inyector raíz, así que toda la aplicación recibe la misma copia con `inject()` (capítulo 14).

#### Ejemplos

```animacion
a15-service
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Generar el servicio**

En la terminal, dentro de la carpeta del proyecto:

```salida
$ ng g s carrito
CREATE src/app/carrito.spec.ts (325 bytes)
CREATE src/app/carrito.ts (78 bytes)
```

`src/app/carrito.ts`, tal como lo deja `ng g s`:

```ts
import { Service } from '@angular/core';

@Service()
export class Carrito {}
```

`carrito.spec.ts` es el archivo de pruebas. Con `ng g s servicios/carrito` el servicio queda dentro de la carpeta `src/app/servicios`; agrega `--dry-run` al final para ver qué crearía sin crear nada.

**Ejemplo 2 · Un carrito que se usa desde un componente**

El servicio guarda la lista en un signal, y un componente `Catalogo` la usa.

`src/app/carrito.ts`

```ts
import { Service, signal } from '@angular/core';

@Service()
export class Carrito {
  items = signal<string[]>([]);

  agregar(nombre: string) {
    this.items.update(lista => [...lista, nombre]);
  }
}
```

`src/app/catalogo.ts`

```ts
import { Component, inject } from '@angular/core';
import { Carrito } from './carrito';

@Component({
  selector: 'app-catalogo',
  template: `
    <button (click)="carrito.agregar('Pan de bono')">Agregar pan de bono</button>
    <p>En el carrito: {{ carrito.items().length }}</p>
  `,
})
export class Catalogo {
  carrito = inject(Carrito);
}
```

`src/app/app.ts`

```ts
import { Component } from '@angular/core';
import { Catalogo } from './catalogo';

@Component({
  selector: 'app-root',
  imports: [Catalogo],
  templateUrl: './app.html',
})
export class App {}
```

`src/app/app.html`

```html
<app-catalogo />
```

Después de tocar «Agregar pan de bono» dos veces:

```resultado
<button>Agregar pan de bono</button>
<p>En el carrito: 2</p>
```

`Catalogo` pide el carrito con `inject(Carrito)`. Cualquier otro componente que lo pida recibe la misma lista.

### Tema 2: @Injectable({ providedIn: 'root' }) · Básico · 10 min

#### Explicación

Antes de Angular 22, `ng g s` creaba los servicios con `@Injectable({ providedIn: 'root' })`, y así están en casi todos los proyectos que existen. `providedIn: 'root'` también registra el servicio en la raíz con una sola copia: para quien lo usa con `inject()` no hay diferencia. En código nuevo usa `@Service()`; cuando veas la forma vieja, ya sabes qué hace.

#### Ejemplos

```animacion
a15-injectable
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Un servicio a la forma de antes**

Un servicio `Favoritos` con `@Injectable({ providedIn: 'root' })` y un componente `Menu` que lo usa.

`src/app/favoritos.ts`

```ts
import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class Favoritos {
  lista = signal<string[]>([]);

  marcar(nombre: string) {
    this.lista.update(lista => [...lista, nombre]);
  }
}
```

`src/app/menu.ts`

```ts
import { Component, inject } from '@angular/core';
import { Favoritos } from './favoritos';

@Component({
  selector: 'app-menu',
  template: `
    <button (click)="favoritos.marcar('Mantecada')">Me gusta la mantecada</button>
    <p>Favoritos: {{ favoritos.lista().join(', ') }}</p>
  `,
})
export class Menu {
  favoritos = inject(Favoritos);
}
```

`src/app/app.ts`

```ts
import { Component } from '@angular/core';
import { Menu } from './menu';

@Component({
  selector: 'app-root',
  imports: [Menu],
  templateUrl: './app.html',
})
export class App {}
```

`src/app/app.html`

```html
<app-menu />
```

Después de tocar «Me gusta la mantecada»:

```resultado
<button>Me gusta la mantecada</button>
<p>Favoritos: Mantecada</p>
```

El componente lo pide con `inject(Favoritos)`, como cualquier servicio.

**Ejemplo 2 · Cambiarlo a @Service() sin romper nada**

Cambian dos líneas de `favoritos.ts`: el `import` y el decorador.

`src/app/favoritos.ts`

```ts
import { Service, signal } from '@angular/core';

@Service()
export class Favoritos {
  lista = signal<string[]>([]);

  marcar(nombre: string) {
    this.lista.update(lista => [...lista, nombre]);
  }
}
```

Los demás archivos quedan igual que en el ejemplo 1.

Después de tocar «Me gusta la mantecada»:

```resultado
<button>Me gusta la mantecada</button>
<p>Favoritos: Mantecada</p>
```

`Menu` no cambió ni una letra y funciona igual.

### Tema 3: Estado privado con asReadonly() · Intermedio · 20 min

#### Explicación

El **estado** es lo que la aplicación recuerda mientras se usa: el carrito, el cliente. Si cualquier componente puede cambiarlo, cuando algo sale mal nadie sabe quién fue. La regla: el signal va **privado** (`private`, solo se usa dentro de la clase) y los componentes reciben una copia de solo lectura con `asReadonly()`. Para cambiarlo, le piden al servicio.

#### Ejemplos

```animacion
a15-asreadonly
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · La lista privada y su copia de solo lectura**

Ahora cada producto del carrito tiene nombre y precio (`Item`), y la lista va privada.

`src/app/carrito.ts`

```ts
import { Service, signal } from '@angular/core';

export interface Item {
  nombre: string;
  precio: number;
}

@Service()
export class Carrito {
  private readonly _items = signal<Item[]>([]);
  readonly items = this._items.asReadonly();

  agregar(item: Item) {
    this._items.update(lista => [...lista, item]);
  }
}
```

`src/app/catalogo.ts`

```ts
import { Component, inject } from '@angular/core';
import { Carrito } from './carrito';

@Component({
  selector: 'app-catalogo',
  template: `
    <button (click)="carrito.agregar({ nombre: 'Pan de bono', precio: 2500 })">Agregar pan de bono</button>
    <p>En el carrito: {{ carrito.items().length }}</p>
  `,
})
export class Catalogo {
  carrito = inject(Carrito);
}
```

`app.ts` y `app.html` quedan igual que en el ejemplo 2 del tema 1.

Después de tocar «Agregar pan de bono» dos veces:

```resultado
<button>Agregar pan de bono</button>
<p>En el carrito: 2</p>
```

`_items` solo se cambia dentro del servicio. Afuera se lee `items()`, que muestra lo mismo pero no tiene `set` ni `update`. `interface Item` describe la forma de cada producto.

**Ejemplo 2 · Otro dato del estado: el cliente**

El mismo patrón para el nombre del cliente.

`src/app/carrito.ts`

```ts
import { Service, signal } from '@angular/core';

export interface Item {
  nombre: string;
  precio: number;
}

@Service()
export class Carrito {
  private readonly _items = signal<Item[]>([]);
  readonly items = this._items.asReadonly();

  private readonly _cliente = signal('');
  readonly cliente = this._cliente.asReadonly();

  agregar(item: Item) {
    this._items.update(lista => [...lista, item]);
  }

  identificar(nombre: string) {
    this._cliente.set(nombre);
  }
}
```

`src/app/catalogo.ts`

```ts
import { Component, inject } from '@angular/core';
import { Carrito } from './carrito';

@Component({
  selector: 'app-catalogo',
  template: `
    <button (click)="carrito.identificar('Ana')">Soy Ana</button>
    <p>Cliente: {{ carrito.cliente() }}</p>
    <button (click)="carrito.agregar({ nombre: 'Pan de bono', precio: 2500 })">Agregar pan de bono</button>
    <p>En el carrito: {{ carrito.items().length }}</p>
  `,
})
export class Catalogo {
  carrito = inject(Carrito);
}
```

Después de tocar «Soy Ana»:

```resultado
<button>Soy Ana</button>
<p>Cliente: Ana</p>
<button>Agregar pan de bono</button>
<p>En el carrito: 0</p>
```

El componente no escribe en `cliente`: le pide al servicio con `identificar('Ana')`.

### Tema 4: computed() en el servicio · Básico · 15 min

#### Explicación

Lo que se calcula a partir del estado (la cantidad de productos, el total) no se guarda aparte: se declara con `computed()` dentro del servicio. Así la cuenta vive en un solo lugar, todos los componentes leen el mismo resultado y nunca queda desactualizado.

#### Ejemplos

```animacion
a15-computed
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Cantidad y total**

El servicio calcula la cantidad y el total. Un componente nuevo, `Resumen`, los muestra.

`src/app/carrito.ts`

```ts
import { Service, computed, signal } from '@angular/core';

export interface Item {
  nombre: string;
  precio: number;
}

@Service()
export class Carrito {
  private readonly _items = signal<Item[]>([]);
  readonly items = this._items.asReadonly();
  readonly cantidad = computed(() => this._items().length);
  readonly total = computed(() => this._items().reduce((suma, item) => suma + item.precio, 0));

  agregar(item: Item) {
    this._items.update(lista => [...lista, item]);
  }
}
```

`src/app/catalogo.ts`

```ts
import { Component, inject } from '@angular/core';
import { Carrito } from './carrito';

@Component({
  selector: 'app-catalogo',
  template: `
    <button (click)="carrito.agregar({ nombre: 'Pan de bono', precio: 2500 })">Agregar pan de bono</button>
  `,
})
export class Catalogo {
  carrito = inject(Carrito);
}
```

`src/app/resumen.ts`

```ts
import { Component, inject } from '@angular/core';
import { Carrito } from './carrito';

@Component({
  selector: 'app-resumen',
  template: `
    <p>Cantidad: {{ carrito.cantidad() }}</p>
    <p>Total: {{ carrito.total() }}</p>
  `,
})
export class Resumen {
  carrito = inject(Carrito);
}
```

`src/app/app.ts`

```ts
import { Component } from '@angular/core';
import { Catalogo } from './catalogo';
import { Resumen } from './resumen';

@Component({
  selector: 'app-root',
  imports: [Catalogo, Resumen],
  templateUrl: './app.html',
})
export class App {}
```

`src/app/app.html`

```html
<app-catalogo />
<app-resumen />
```

Después de tocar «Agregar pan de bono» dos veces:

```resultado
<button>Agregar pan de bono</button>
<p>Cantidad: 2</p>
<p>Total: 5000</p>
```

`reduce` recorre la lista y va sumando los precios, empezando en 0. Lo agrega `Catalogo` y lo muestra `Resumen`: los dos comparten el mismo carrito.

**Ejemplo 2 · Saber si el carrito está vacío**

Un `computed` más, y un aviso en `Resumen`.

`src/app/carrito.ts`

```ts
import { Service, computed, signal } from '@angular/core';

export interface Item {
  nombre: string;
  precio: number;
}

@Service()
export class Carrito {
  private readonly _items = signal<Item[]>([]);
  readonly items = this._items.asReadonly();
  readonly cantidad = computed(() => this._items().length);
  readonly total = computed(() => this._items().reduce((suma, item) => suma + item.precio, 0));
  readonly vacio = computed(() => this._items().length === 0);

  agregar(item: Item) {
    this._items.update(lista => [...lista, item]);
  }
}
```

`src/app/resumen.ts`

```ts
import { Component, inject } from '@angular/core';
import { Carrito } from './carrito';

@Component({
  selector: 'app-resumen',
  template: `
    @if (carrito.vacio()) {
      <p>Tu carrito está vacío</p>
    }
    <p>Cantidad: {{ carrito.cantidad() }}</p>
    <p>Total: {{ carrito.total() }}</p>
  `,
})
export class Resumen {
  carrito = inject(Carrito);
}
```

Los demás archivos quedan igual que en el ejemplo 1.

Al abrir:

```resultado
<button>Agregar pan de bono</button>
<p>Tu carrito está vacío</p>
<p>Cantidad: 0</p>
<p>Total: 0</p>
```

Después de tocar «Agregar pan de bono»:

```resultado
<button>Agregar pan de bono</button>
<p>Cantidad: 1</p>
<p>Total: 2500</p>
```

`vacio()` pasó de `true` a `false` cuando cambió la lista, y el aviso se fue solo.

### Tema 5: Métodos que cambian el estado · Intermedio · 20 min

#### Explicación

Cada cambio permitido es un método del servicio: `agregar`, `quitar`, `vaciar`. Dentro, `update()` crea la lista nueva a partir de la anterior y `set()` la reemplaza. Los componentes solo llaman esos métodos. Si mañana agregar también debe avisarle al servidor, se cambia un solo lugar.

#### Ejemplos

```animacion
a15-metodos
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Agregar y vaciar**

El servicio tiene sus tres métodos y `Catalogo` tiene botones para agregar dos productos y vaciar.

`src/app/carrito.ts`

```ts
import { Service, computed, signal } from '@angular/core';

export interface Item {
  nombre: string;
  precio: number;
}

@Service()
export class Carrito {
  private readonly _items = signal<Item[]>([]);
  readonly items = this._items.asReadonly();
  readonly cantidad = computed(() => this._items().length);
  readonly total = computed(() => this._items().reduce((suma, item) => suma + item.precio, 0));

  agregar(item: Item) {
    this._items.update(lista => [...lista, item]);
  }

  quitar(nombre: string) {
    this._items.update(lista => lista.filter(item => item.nombre !== nombre));
  }

  vaciar() {
    this._items.set([]);
  }
}
```

`src/app/catalogo.ts`

```ts
import { Component, inject } from '@angular/core';
import { Carrito } from './carrito';

@Component({
  selector: 'app-catalogo',
  template: `
    <button (click)="carrito.agregar({ nombre: 'Pan de bono', precio: 2500 })">Agregar pan de bono</button>
    <button (click)="carrito.agregar({ nombre: 'Almojábana', precio: 2200 })">Agregar almojábana</button>
    <button (click)="carrito.vaciar()">Vaciar</button>
  `,
})
export class Catalogo {
  carrito = inject(Carrito);
}
```

`resumen.ts`, `app.ts` y `app.html` quedan igual que en el ejemplo 1 del tema 4.

Después de agregar dos panes de bono y una almojábana:

```resultado
<button>Agregar pan de bono</button><button>Agregar almojábana</button><button>Vaciar</button>
<p>Cantidad: 3</p>
<p>Total: 7200</p>
```

Después de tocar «Vaciar»:

```resultado
<button>Agregar pan de bono</button><button>Agregar almojábana</button><button>Vaciar</button>
<p>Cantidad: 0</p>
<p>Total: 0</p>
```

`vaciar()` usa `set([])`: no importa lo que había, la lista queda vacía.

**Ejemplo 2 · Quitar un producto**

Otro botón en `Catalogo`, que llama a `quitar`.

`src/app/catalogo.ts`

```ts
import { Component, inject } from '@angular/core';
import { Carrito } from './carrito';

@Component({
  selector: 'app-catalogo',
  template: `
    <button (click)="carrito.agregar({ nombre: 'Pan de bono', precio: 2500 })">Agregar pan de bono</button>
    <button (click)="carrito.agregar({ nombre: 'Almojábana', precio: 2200 })">Agregar almojábana</button>
    <button (click)="carrito.quitar('Pan de bono')">Quitar pan de bono</button>
    <button (click)="carrito.vaciar()">Vaciar</button>
  `,
})
export class Catalogo {
  carrito = inject(Carrito);
}
```

Después de agregar dos panes de bono y una almojábana, y tocar «Quitar pan de bono»:

```resultado
<button>Agregar pan de bono</button><button>Agregar almojábana</button><button>Quitar pan de bono</button><button>Vaciar</button>
<p>Cantidad: 1</p>
<p>Total: 2200</p>
```

`filter` deja los productos que no se llaman así, por eso se van los dos panes.

### Tema 6: Guardar en localStorage con effect() · Intermedio · 20 min

#### Explicación

**localStorage** es un espacio del navegador que no se borra al recargar la página; guarda solo texto. `effect()` (capítulo 10) se ejecuta cada vez que cambia un signal que lee, y sirve justo para llevar un signal a algo que no es de Angular. `JSON.stringify` convierte la lista en texto y `JSON.parse` la recupera.

#### Ejemplos

```animacion
a15-localstorage
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Guardar en cada cambio**

Un `effect()` en el constructor del servicio guarda la lista cada vez que cambia.

`src/app/carrito.ts`

```ts
import { Service, computed, effect, signal } from '@angular/core';

export interface Item {
  nombre: string;
  precio: number;
}

@Service()
export class Carrito {
  private readonly _items = signal<Item[]>([]);
  readonly items = this._items.asReadonly();
  readonly cantidad = computed(() => this._items().length);
  readonly total = computed(() => this._items().reduce((suma, item) => suma + item.precio, 0));

  constructor() {
    effect(() => {
      localStorage.setItem('carrito', JSON.stringify(this._items()));
    });
  }

  agregar(item: Item) {
    this._items.update(lista => [...lista, item]);
  }

  quitar(nombre: string) {
    this._items.update(lista => lista.filter(item => item.nombre !== nombre));
  }

  vaciar() {
    this._items.set([]);
  }
}
```

Los demás archivos quedan igual que en el ejemplo 1 del tema 5.

Después de agregar una almojábana y recargar la página:

```resultado
<button>Agregar pan de bono</button><button>Agregar almojábana</button><button>Vaciar</button>
<p>Cantidad: 0</p>
<p>Total: 0</p>
```

La página volvió a 0, pero lo guardado sí está: en F12, pestaña **Application**, **Local Storage**, la clave `carrito` tenía `[{"nombre":"Almojábana","precio":2200}]`. Al recargar, el servicio empezó con `[]` y el `effect` lo sobrescribió.

**Ejemplo 2 · Leer lo guardado al empezar**

La lista arranca con lo que haya en `localStorage`.

`src/app/carrito.ts`

```ts
import { Service, computed, effect, signal } from '@angular/core';

export interface Item {
  nombre: string;
  precio: number;
}

@Service()
export class Carrito {
  private readonly _items = signal<Item[]>(JSON.parse(localStorage.getItem('carrito') ?? '[]'));
  readonly items = this._items.asReadonly();
  readonly cantidad = computed(() => this._items().length);
  readonly total = computed(() => this._items().reduce((suma, item) => suma + item.precio, 0));

  constructor() {
    effect(() => {
      localStorage.setItem('carrito', JSON.stringify(this._items()));
    });
  }

  agregar(item: Item) {
    this._items.update(lista => [...lista, item]);
  }

  quitar(nombre: string) {
    this._items.update(lista => lista.filter(item => item.nombre !== nombre));
  }

  vaciar() {
    this._items.set([]);
  }
}
```

Después de agregar una almojábana y un pan de bono, y recargar:

```resultado
<button>Agregar pan de bono</button><button>Agregar almojábana</button><button>Vaciar</button>
<p>Cantidad: 2</p>
<p>Total: 4700</p>
```

El carrito sobrevivió. `?? '[]'` significa «si no hay nada guardado, una lista vacía».

### Tema 7: El error más común: cambiar el estado desde afuera · Básico · 10 min

#### Explicación

Querer cambiar el estado desde un componente, por ejemplo `carrito.items.set([])`. Como `items` es de solo lectura, `ng build` no compila: TS2339, «la propiedad set no existe». El error es justo lo que buscabas con `asReadonly()`.

#### Ejemplos

```animacion
a15-solo-lectura
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Provocar el error**

Un botón que intenta vaciar el carrito por su cuenta.

`src/app/catalogo.ts`

```ts
import { Component, inject } from '@angular/core';
import { Carrito } from './carrito';

@Component({
  selector: 'app-catalogo',
  template: `
    <button (click)="carrito.agregar({ nombre: 'Pan de bono', precio: 2500 })">Agregar pan de bono</button>
    <button (click)="carrito.items.set([])">Vaciar</button>
  `,
})
export class Catalogo {
  carrito = inject(Carrito);
}
```

`carrito.ts`, `resumen.ts`, `app.ts` y `app.html` quedan igual que en el ejemplo 1 del tema 5.

```salida
$ ng build
✘ [ERROR] TS2339: Property 'set' does not exist on type 'Signal<Item[]>'. [plugin angular-compiler]

    src/app/catalogo.ts:8:35:
      8 │     <button (click)="carrito.items.set([])">Vaciar</button>
        ╵                                    ~~~
```

`items` es un `Signal` de solo lectura: tiene paréntesis para leer, pero no `set`.

**Ejemplo 2 · Arreglarlo**

El botón le pide el cambio al servicio.

`src/app/catalogo.ts`

```ts
import { Component, inject } from '@angular/core';
import { Carrito } from './carrito';

@Component({
  selector: 'app-catalogo',
  template: `
    <button (click)="carrito.agregar({ nombre: 'Pan de bono', precio: 2500 })">Agregar pan de bono</button>
    <button (click)="carrito.vaciar()">Vaciar</button>
  `,
})
export class Catalogo {
  carrito = inject(Carrito);
}
```

Después de agregar dos panes de bono y tocar «Vaciar»:

```resultado
<button>Agregar pan de bono</button><button>Vaciar</button>
<p>Cantidad: 0</p>
<p>Total: 0</p>
```

Regla para decidir dónde va cada dato: en el servicio, lo que varios componentes comparten (el carrito, el cliente); en el componente, lo que solo le importa a él (si un menú está abierto); con `computed`, lo que sale de otros datos, como el total.
