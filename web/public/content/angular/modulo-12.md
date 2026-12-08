# Módulo 12: Interoperabilidad RxJS ↔ Signals

**Objetivo:** reconocer un Observable, transformarlo con los operadores más usados de RxJS y pasar de Observable a signal (y al revés) sin fugas de memoria, sabiendo cuándo conviene cada uno.

**Fuente:** documentación oficial de Angular 22 (angular.dev) y de RxJS 7.8. Probado el 8 de diciembre de 2026 con Angular 22.3: cada ejemplo se compiló con `ng build` y se abrió en el navegador escribiendo en los campos, tocando los botones y esperando los segundos que dice; lo que muestra cada resultado es lo que se vio. Los errores TS2532 y NG0203 son los reales.

Cada ejemplo trae el código completo de cada archivo: cópialo en tu aplicación (carpeta `src/app`, capítulo 0), guarda y tu página debe verse como el resultado.

## Aprende construyendo

### Tema 1: Observable y subscribe() · Básico · 15 min

#### Explicación

Un signal tiene un valor ahora. Un **Observable** es un **flujo** (stream): entrega valores a lo largo del tiempo, como los segundos de un reloj o las letras que alguien escribe. Viene de la librería **RxJS**, que ya trae todo proyecto de Angular. Un Observable no hace nada hasta que alguien se **suscribe** con `subscribe()`, que recibe una función: esa función se ejecuta con cada valor que llega.

#### Ejemplos

```animacion
a12-observable
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Tres precios que llegan uno tras otro**

`of()` crea un Observable con tres precios; `subscribe()` guarda cada uno en un signal.

`src/app/app.ts`

```ts
import { Component, signal } from '@angular/core';
import { of } from 'rxjs';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  precios = signal<number[]>([]);

  constructor() {
    of(2500, 2200, 3000)
      .subscribe(precio => this.precios.update(lista => [...lista, precio]));
  }
}
```

`src/app/app.html`

```html
<p>Llegaron: {{ precios().join(', ') }}</p>
```

```resultado
<p>Llegaron: 2500, 2200, 3000</p>
```

La función de `subscribe()` corrió tres veces, una por precio, y cada vez agregó uno a la lista.

**Ejemplo 2 · Un valor por segundo**

`interval(1000)` entrega 0, 1, 2… uno cada segundo.

`src/app/app.ts`

```ts
import { Component, signal } from '@angular/core';
import { interval } from 'rxjs';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  segundos = signal(0);

  constructor() {
    interval(1000).subscribe(n => this.segundos.set(n));
  }
}
```

`src/app/app.html`

```html
<p>Segundos: {{ segundos() }}</p>
```

A los tres segundos y medio de abrir la página:

```resultado
<p>Segundos: 2</p>
```

El primer valor (0) llega al cumplirse el primer segundo; por eso a los 3,5 segundos va en 2. El número sigue subiendo mientras la página esté abierta.

### Tema 2: Operadores: pipe(), map() y filter() · Básico · 15 min

#### Explicación

Un **operador** es una función de RxJS que se pone en el camino del flujo. Se ponen dentro de `pipe()`, separados por coma, y se aplican en orden. `filter()` deja pasar solo los valores que cumplen una condición; `map()` cambia cada valor que pasa por otro. Todos se importan de `rxjs`.

#### Ejemplos

```animacion
a12-map-filter
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Solo map()**

Cada precio sube 500 pesos antes de llegar a `subscribe()`.

`src/app/app.ts`

```ts
import { Component, signal } from '@angular/core';
import { map, of } from 'rxjs';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  precios = signal<number[]>([]);

  constructor() {
    of(2500, 2200, 3000)
      .pipe(map(p => p + 500))
      .subscribe(precio => this.precios.update(lista => [...lista, precio]));
  }
}
```

`src/app/app.html`

```html
<p>Llegaron: {{ precios().join(', ') }}</p>
```

```resultado
<p>Llegaron: 3000, 2700, 3500</p>
```

`map()` recibe cada precio (`p`) y deja pasar `p + 500` en su lugar.

**Ejemplo 2 · filter() y después map()**

Primero se quitan los precios de 2400 o menos; después se multiplica por 2.

`src/app/app.html` queda igual que en el ejemplo 1.

`src/app/app.ts`

```ts
import { Component, signal } from '@angular/core';
import { filter, map, of } from 'rxjs';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  precios = signal<number[]>([]);

  constructor() {
    of(2500, 2200, 3000)
      .pipe(filter(p => p > 2400), map(p => p * 2))
      .subscribe(precio => this.precios.update(lista => [...lista, precio]));
  }
}
```

```resultado
<p>Llegaron: 5000, 6000</p>
```

La almojábana (2200) no pasó el `filter()`. Los otros dos salieron multiplicados: 5000 y 6000.

### Tema 3: debounceTime() y distinctUntilChanged() · Básico · 15 min

#### Explicación

En un buscador, pedir resultados con cada letra es un desperdicio. `debounceTime(300)` espera a que pasen 300 milisegundos sin valores nuevos y deja pasar solo el último. `distinctUntilChanged()` no deja pasar un valor si es igual al anterior. Juntos son la forma más común de RxJS en una aplicación Angular.

#### Ejemplos

```animacion
a12-debounce
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Solo debounceTime()**

Un campo de búsqueda que anota cada búsqueda que de verdad se haría.

`src/app/app.ts`

```ts
import { Component, signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { debounceTime } from 'rxjs';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  texto = signal('');
  busquedas = signal<string[]>([]);

  constructor() {
    toObservable(this.texto)
      .pipe(debounceTime(300))
      .subscribe(t => this.busquedas.update(lista => [...lista, t]));
  }
}
```

`src/app/app.html`

```html
<input #campo (input)="texto.set(campo.value)" />
<p>Búsquedas: {{ busquedas().length }}</p>
<ul>
  @for (b of busquedas(); track $index) {
    <li>«{{ b }}»</li>
  }
</ul>
```

Después de escribir «pan» seguido, esperar, borrar la n y volverla a poner rápido:

```resultado
<input value="pan"><p>Búsquedas: 3</p>
<ul>
<li>«»</li>
<li>«pan»</li>
<li>«pan»</li>
</ul>
```

La primera búsqueda, «», es el campo vacío al abrir. Las tres letras seguidas dieron una sola búsqueda de «pan». Pero al borrar y poner la n se buscó «pan» otra vez, aunque era lo mismo.

**Ejemplo 2 · Agregar distinctUntilChanged()**

Solo cambia el `pipe` (y el `import`).

`src/app/app.html` es el mismo del ejemplo 1.

`src/app/app.ts`

```ts
import { Component, signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged } from 'rxjs';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  texto = signal('');
  busquedas = signal<string[]>([]);

  constructor() {
    toObservable(this.texto)
      .pipe(debounceTime(300), distinctUntilChanged())
      .subscribe(t => this.busquedas.update(lista => [...lista, t]));
  }
}
```

Con lo mismo escrito:

```resultado
<input value="pan"><p>Búsquedas: 2</p>
<ul>
<li>«»</li>
<li>«pan»</li>
</ul>
```

La segunda «pan» era igual a la anterior y `distinctUntilChanged()` no la dejó pasar.

### Tema 4: switchMap() · Intermedio · 20 min

#### Explicación

Buscar en un servidor también es un Observable: la respuesta llega después. `switchMap()` recibe cada valor (el texto) y lo **cambia** por otro Observable (la búsqueda). Si llega un texto nuevo mientras la búsqueda anterior no ha respondido, abandona la anterior. Así nunca se muestran resultados de algo que ya no está escrito. En el capítulo de HTTP la búsqueda será un pedido real.

#### Ejemplos

```animacion
a12-switchmap
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Un buscador con switchMap()**

`buscar()` hace de servidor: devuelve un Observable con los productos que contienen el texto, medio segundo después.

`src/app/app.ts`

```ts
import { Component, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { debounceTime, delay, distinctUntilChanged, of, switchMap } from 'rxjs';

const PRODUCTOS = ['Pan de bono', 'Almojábana', 'Mantecada'];

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  texto = signal('');
  resultados = toSignal(
    toObservable(this.texto).pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap(t => this.buscar(t)),
    ),
    { initialValue: [] },
  );

  buscar(t: string) {
    const encontrados = PRODUCTOS.filter(p => p.toLowerCase().includes(t.toLowerCase()));
    return of(encontrados).pipe(delay(500));
  }
}
```

`src/app/app.html`

```html
<input #campo (input)="texto.set(campo.value)" />
<ul>
  @for (p of resultados(); track p) {
    <li>{{ p }}</li>
  }
</ul>
```

Un momento después de abrir salen los tres productos. Después de escribir «pan»:

```resultado
<input value="pan"><ul>
<li>Pan de bono</li>
</ul>
```

`switchMap()` recibe cada texto y lo cambia por la búsqueda. `toSignal()` (tema 5) lleva el resultado a la plantilla.

**Ejemplo 2 · Cambiar de búsqueda antes de que responda**

La búsqueda ahora tarda 3 segundos. Solo cambia `delay(500)` por `delay(3000)`.

`src/app/app.html` es el mismo del ejemplo 1.

`src/app/app.ts`

```ts
import { Component, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { debounceTime, delay, distinctUntilChanged, of, switchMap } from 'rxjs';

const PRODUCTOS = ['Pan de bono', 'Almojábana', 'Mantecada'];

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  texto = signal('');
  resultados = toSignal(
    toObservable(this.texto).pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap(t => this.buscar(t)),
    ),
    { initialValue: [] },
  );

  buscar(t: string) {
    const encontrados = PRODUCTOS.filter(p => p.toLowerCase().includes(t.toLowerCase()));
    return of(encontrados).pipe(delay(3000));
  }
}
```

Se escribió «pan», a los 0,7 segundos se cambió por «man» y se esperaron 3,6 segundos:

```resultado
<input value="man"><ul>
<li>Mantecada</li>
</ul>
```

La búsqueda de «pan» ya había empezado, pero `switchMap()` la abandonó al llegar «man»: «Pan de bono» nunca apareció.

### Tema 5: toSignal() · Básico · 15 min

#### Explicación

`toSignal()` convierte un Observable en un signal: se suscribe por ti y guarda el último valor que llegó. Se importa de `@angular/core/rxjs-interop`. Su opción **initialValue** (valor inicial) dice cuánto vale el signal antes del primer dato. En la plantilla se lee como cualquier signal, y Angular cancela la suscripción solo cuando el componente se destruye.

#### Ejemplos

```animacion
a12-tosignal
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Un reloj sin subscribe()**

El mismo reloj del tema 1, pero `toSignal()` se suscribe por ti.

`src/app/app.ts`

```ts
import { Component } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { interval } from 'rxjs';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  segundos = toSignal(interval(1000), { initialValue: 0 });
}
```

`src/app/app.html`

```html
<p>Segundos: {{ segundos() }}</p>
```

A los tres segundos y medio:

```resultado
<p>Segundos: 2</p>
```

Antes del primer segundo vale 0, el `initialValue`. Una línea reemplaza al signal, al constructor y al `subscribe()`.

**Ejemplo 2 · toSignal() con un operador**

Con `map()`, el signal guarda un texto en vez de un número.

`src/app/app.ts`

```ts
import { Component } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { interval, map } from 'rxjs';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  texto = toSignal(
    interval(1000).pipe(map(n => 'Van ' + (n + 1) + ' segundos')),
    { initialValue: 'Van 0 segundos' },
  );
}
```

`src/app/app.html`

```html
<p>{{ texto() }}</p>
```

A los tres segundos y medio:

```resultado
<p>Van 3 segundos</p>
```

`n + 1` corrige que `interval` empiece a contar en 0. El `initialValue` también es un texto, del mismo tipo.

### Tema 6: toObservable() · Básico · 15 min

#### Explicación

`toObservable()` hace lo contrario: convierte un signal en un Observable que entrega cada valor nuevo del signal. Sirve para aplicarle a un signal los operadores de RxJS, como `debounceTime` o `switchMap`. También se importa de `@angular/core/rxjs-interop` y se llama al crear el componente, por ejemplo en un campo de la clase.

#### Ejemplos

```animacion
a12-toobservable
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Cada valor del signal, como flujo**

Cada cantidad nueva llega al `subscribe()`, que la anota en un historial.

`src/app/app.ts`

```ts
import { Component, signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  cantidad = signal(1);
  historial = signal<number[]>([]);

  constructor() {
    toObservable(this.cantidad).subscribe(c => this.historial.update(lista => [...lista, c]));
  }
}
```

`src/app/app.html`

```html
<button (click)="cantidad.set(cantidad() + 1)">Otro pan de bono</button>
<p>Historial: {{ historial().join(', ') }}</p>
```

Después de tocar el botón dos veces:

```resultado
<button>Otro pan de bono</button>
<p>Historial: 1, 2, 3</p>
```

El 1 llegó al abrir: `toObservable()` entrega también el valor que el signal tenía al empezar.

**Ejemplo 2 · Ida y vuelta**

Del signal a Observable para usar `map()`, y de vuelta a signal con `toSignal()`.

`src/app/app.ts`

```ts
import { Component, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  cantidad = signal(1);
  precio = toSignal(
    toObservable(this.cantidad).pipe(map(c => c * 2500)),
    { initialValue: 2500 },
  );
}
```

`src/app/app.html`

```html
<button (click)="cantidad.set(cantidad() + 1)">Otro pan de bono</button>
<p>Pagas: {{ precio() }}</p>
```

Después de tocar el botón una vez:

```resultado
<button>Otro pan de bono</button>
<p>Pagas: 5000</p>
```

Funciona, pero para una cuenta así basta un `computed()`. `toObservable()` vale la pena cuando necesitas operadores de tiempo, como `debounceTime()`.

### Tema 7: takeUntilDestroyed() · Intermedio · 15 min

#### Explicación

Una suscripción hecha con `subscribe()` sigue viva aunque el componente se destruya: sigue gastando memoria y ejecutando código. Eso es una **fuga de memoria** (memory leak). `takeUntilDestroyed()` es un operador de Angular que corta el flujo cuando el componente se destruye. Se pone dentro de `pipe()` y, como `inject()`, solo funciona al crear el componente.

#### Ejemplos

```animacion
a12-takeuntildestroyed
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · La fuga: el reloj sigue después de quitarlo**

Un componente `Reloj` que escribe en la consola cada segundo, y un botón en `App` que lo quita con `@if`.

`src/app/reloj.ts`

```ts
import { Component } from '@angular/core';
import { interval } from 'rxjs';

@Component({
  selector: 'app-reloj',
  template: `<p>Reloj activo</p>`,
})
export class Reloj {
  constructor() {
    interval(1000).subscribe(n => console.log('Reloj:', n));
  }
}
```

`src/app/app.ts`

```ts
import { Component, signal } from '@angular/core';
import { Reloj } from './reloj';

@Component({
  imports: [Reloj],
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  ver = signal(true);
}
```

`src/app/app.html`

```html
<button (click)="ver.set(!ver())">Mostrar u ocultar</button>
@if (ver()) {
  <app-reloj />
}
```

Después de tocar «Mostrar u ocultar» a los 2,5 segundos:

```resultado
<button>Mostrar u ocultar</button>
```

El reloj ya no está en la página, pero la consola sigue: `Reloj: 0`, `Reloj: 1` antes del clic, y después `Reloj: 2`, `Reloj: 3`, `Reloj: 4`… La suscripción quedó viva.

**Ejemplo 2 · El arreglo: takeUntilDestroyed()**

Solo cambia `reloj.ts`: el flujo pasa por `takeUntilDestroyed()`.

`src/app/app.ts` y `src/app/app.html` quedan igual que en el ejemplo 1.

`src/app/reloj.ts`

```ts
import { Component } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { interval } from 'rxjs';

@Component({
  selector: 'app-reloj',
  template: `<p>Reloj activo</p>`,
})
export class Reloj {
  constructor() {
    interval(1000).pipe(takeUntilDestroyed()).subscribe(n => console.log('Reloj:', n));
  }
}
```

Con el mismo clic a los 2,5 segundos:

```resultado
<button>Mostrar u ocultar</button>
```

La consola muestra `Reloj: 0` y `Reloj: 1`, y se queda quieta.

**Ejemplo 3 · Dónde no funciona: dentro de un método**

El reloj ahora arranca con un botón, y `takeUntilDestroyed()` se llama dentro del método.

`src/app/app.ts` y `src/app/app.html` son los mismos del ejemplo 1.

`src/app/reloj.ts`

```ts
import { Component } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { interval } from 'rxjs';

@Component({
  selector: 'app-reloj',
  template: `<button (click)="iniciar()">Iniciar</button>`,
})
export class Reloj {
  iniciar() {
    interval(1000).pipe(takeUntilDestroyed()).subscribe(n => console.log('Reloj:', n));
  }
}
```

Después de tocar «Iniciar»:

```resultado
<button>Mostrar u ocultar</button>
<button>Iniciar</button>
```

El reloj nunca arranca y la consola muestra: `` ERROR RuntimeError: NG0203: takeUntilDestroyed() can only be used within an injection context such as a constructor, a factory function, a field initializer, or a function used with `runInInjectionContext`. `` Va en el constructor, como en el ejemplo 2.

Cuándo no hace falta: `toSignal()` se cancela solo al destruir el componente. `takeUntilDestroyed()` se necesita cuando escribes tú el `subscribe()` en un componente que puede desaparecer (con `@if` o al cambiar de página).

### Tema 8: RxJS para flujos, signals para estado · Básico · 10 min

#### Explicación

El **estado** es lo que la página recuerda ahora: cuántos panes hay en el carrito, el total. Eso va en `signal` y `computed`. Un **flujo** es algo que pasa en el tiempo: letras que se escriben, un reloj, respuestas que tardan. Eso se maneja con RxJS y, al final, se lleva a la plantilla con `toSignal()`.

#### Ejemplos

```animacion
a12-criterio
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Estado y flujo en la misma página**

El carrito y su total son estado; los segundos en la tienda, un flujo.

`src/app/app.ts`

```ts
import { Component, computed, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { interval } from 'rxjs';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  // Estado: lo que la página recuerda ahora
  cantidad = signal(0);
  total = computed(() => this.cantidad() * 2500);

  // Flujo: algo que pasa en el tiempo
  segundos = toSignal(interval(1000), { initialValue: 0 });
}
```

`src/app/app.html`

```html
<button (click)="cantidad.set(cantidad() + 1)">Agregar pan de bono</button>
<p>Total: {{ total() }}</p>
<p>Llevas {{ segundos() }} segundos en la tienda</p>
```

Después de agregar un pan y esperar un rato:

```resultado
<button>Agregar pan de bono</button>
<p>Total: 2500</p>
<p>Llevas 3 segundos en la tienda</p>
```

En la plantilla todo se lee igual, con paréntesis. La diferencia está en la clase: el estado se cambia con `set`; el flujo llega solo.

Para decidir, hazte estas preguntas en orden:

1. ¿Es un valor que cambia cuando alguien lo cambia (el carrito, un filtro elegido)? Va en `signal`.
2. ¿Se calcula de otros valores (el total, cuántos productos hay)? Va en `computed`.
3. ¿Importa cuándo llega, o hay que esperar, cancelar o combinar (un buscador, un reloj)? Va con RxJS y, al final, `toSignal()`.

### Tema 9: El error más común: toSignal() sin initialValue · Básico · 10 min

#### Explicación

Sin `initialValue`, antes del primer dato el signal vale `undefined`. Si la plantilla hace una cuenta con él, `ng build` se niega a compilar con el error TS2532: «el objeto puede ser undefined».

#### Ejemplos

```animacion
a12-sin-inicial
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · El error**

Un `toSignal()` sin `initialValue`, y una cuenta con su valor.

`src/app/app.ts`

```ts
import { Component } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { interval } from 'rxjs';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  segundos = toSignal(interval(1000));
}
```

`src/app/app.html`

```html
<p>Próximo segundo: {{ segundos() + 1 }}</p>
```

```salida
$ ng build
✘ [ERROR] TS2532: Object is possibly 'undefined'. [plugin angular-compiler]

    src/app/app.html:1:23:
      1 │ <p>Próximo segundo: {{ segundos() + 1 }}</p>
        ╵                       ~~~~~~~~~~~~~~

  Error occurs in the template of component App.
```

El tipo del signal es `number | undefined`, y a `undefined` no se le puede sumar 1.

**Ejemplo 2 · El arreglo: initialValue**

Con `initialValue: 0` siempre hay un número.

`src/app/app.html` es el mismo del ejemplo 1.

`src/app/app.ts`

```ts
import { Component } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { interval } from 'rxjs';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  segundos = toSignal(interval(1000), { initialValue: 0 });
}
```

Al abrir la página:

```resultado
<p>Próximo segundo: 1</p>
```

Compila sin error. Ahora el tipo es solo `number`.

**Ejemplo 3 · Otra salida: un valor de reemplazo con ??**

Sin `initialValue`, pero el HTML da un 0 cuando hay `undefined`.

`src/app/app.ts` queda igual que en el ejemplo 1.

`src/app/app.html`

```html
<p>Próximo segundo: {{ (segundos() ?? 0) + 1 }}</p>
```

Al abrir la página:

```resultado
<p>Próximo segundo: 1</p>
```

`??` usa lo de la derecha cuando lo de la izquierda es `undefined` o `null`.
