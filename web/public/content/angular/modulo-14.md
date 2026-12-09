# Módulo 14: Inyección de dependencias moderna

**Objetivo:** pedirle a Angular lo que un componente necesita con `inject()`, decidir qué entrega Angular con proveedores (`useClass`, `useValue`, `useFactory`) e `InjectionToken`, y entender cuándo se comparte una copia y cuándo cada componente tiene la suya.

**Fuente:** documentación oficial de Angular 22 (angular.dev). Probado el 8 de diciembre de 2026 con Angular 22.3: cada ejemplo se compiló con `ng build`, se abrió en el navegador mirando la consola y se tocaron sus botones; lo que muestra cada resultado es lo que se vio, y el aviso DEPRECATED y los errores NG0203 y NG0201 son los que dio la consola.

Cada ejemplo trae el código completo de cada archivo: cópialo en tu aplicación (carpeta `src/app`, capítulo 0), guarda y tu página debe verse como el resultado. Para que se lean más fácil, los componentes de este capítulo tienen la plantilla dentro del mismo archivo, en `template`.

## Aprende construyendo

### Tema 1: Inyección de dependencias (DI) · Básico · 15 min

#### Explicación

Una **dependencia** es algo que una clase necesita para trabajar, como un servicio de precios. Con la **inyección de dependencias** (dependency injection, DI), la clase no crea lo que necesita con `new`: se lo pide a Angular, que lo crea, lo guarda y lo entrega. Así varias clases pueden compartir la misma copia, y cambiar lo que se entrega no obliga a tocar a quien lo pide.

#### Ejemplos

```animacion
a14-di
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Una vitrina que pide los precios**

Un servicio `Precios` y un componente `Vitrina` que lo pide con `inject()`. Crea los dos archivos dentro de `src/app`.

`src/app/precios.ts`

```ts
import { Service } from '@angular/core';

@Service()
export class Precios {
  pan() {
    return 2500;
  }
}
```

`src/app/vitrina.ts`

```ts
import { Component, inject } from '@angular/core';
import { Precios } from './precios';

@Component({
  selector: 'app-vitrina',
  template: `
    <p>Pan de bono: {{ precios.pan() }}</p>
  `,
})
export class Vitrina {
  precios = inject(Precios);
}
```

`src/app/app.ts`

```ts
import { Component } from '@angular/core';
import { Vitrina } from './vitrina';

@Component({
  selector: 'app-root',
  imports: [Vitrina],
  templateUrl: './app.html',
})
export class App {}
```

`src/app/app.html`

```html
<app-vitrina />
```

```resultado
<p>Pan de bono: 2500</p>
```

`Vitrina` nunca escribe `new Precios()`. Angular crea el servicio la primera vez que alguien lo pide y se lo entrega.

**Ejemplo 2 · Otro precio en el mismo servicio**

El servicio aprende un precio más y la vitrina lo muestra.

`src/app/precios.ts`

```ts
import { Service } from '@angular/core';

@Service()
export class Precios {
  pan() {
    return 2500;
  }

  almojabana() {
    return 2200;
  }
}
```

`src/app/vitrina.ts`

```ts
import { Component, inject } from '@angular/core';
import { Precios } from './precios';

@Component({
  selector: 'app-vitrina',
  template: `
    <p>Pan de bono: {{ precios.pan() }}</p>
    <p>Almojábana: {{ precios.almojabana() }}</p>
  `,
})
export class Vitrina {
  precios = inject(Precios);
}
```

`src/app/app.ts` y `src/app/app.html` quedan igual que en el ejemplo 1.

```resultado
<p>Pan de bono: 2500</p>
<p>Almojábana: 2200</p>
```

La vitrina usa todo lo que trae el servicio que recibió.

### Tema 2: inject() · Básico · 15 min

#### Explicación

`inject()` es la función con la que se pide una dependencia. Solo funciona mientras Angular está creando algo: en un campo de la clase, en el constructor o dentro de una función `useFactory`. A ese momento se le llama **contexto de inyección** (injection context). Un servicio también puede pedir otros servicios con `inject()`.

#### Ejemplos

```animacion
a14-inject
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · inject() dentro del constructor**

Además del campo, la vitrina pide `Precios` en su constructor y escribe el precio en la consola.

`src/app/vitrina.ts`

```ts
import { Component, inject } from '@angular/core';
import { Precios } from './precios';

@Component({
  selector: 'app-vitrina',
  template: `
    <p>Pan de bono: {{ precios.pan() }}</p>
  `,
})
export class Vitrina {
  precios = inject(Precios);

  constructor() {
    const otra = inject(Precios);
    console.log('Precio del pan: ' + otra.pan());
  }
}
```

Los demás archivos quedan igual que en el ejemplo 1 del tema 1.

```resultado
<p>Pan de bono: 2500</p>
```

La consola (F12) dice `Precio del pan: 2500`. El constructor también es contexto de inyección: corre mientras Angular crea el componente.

**Ejemplo 2 · Un servicio que usa otro**

Un `Cajero` que cobra usando los `Precios`.

`src/app/cajero.ts`

```ts
import { Service, inject } from '@angular/core';
import { Precios } from './precios';

@Service()
export class Cajero {
  private precios = inject(Precios);

  cobrar(cantidad: number) {
    return cantidad * this.precios.pan();
  }
}
```

`src/app/vitrina.ts`

```ts
import { Component, inject } from '@angular/core';
import { Cajero } from './cajero';
import { Precios } from './precios';

@Component({
  selector: 'app-vitrina',
  template: `
    <p>Pan de bono: {{ precios.pan() }}</p>
    <p>Tres panes: {{ cajero.cobrar(3) }}</p>
  `,
})
export class Vitrina {
  precios = inject(Precios);
  cajero = inject(Cajero);
}
```

`precios.ts`, `app.ts` y `app.html` quedan igual que en el ejemplo 1 del tema 1.

```resultado
<p>Pan de bono: 2500</p>
<p>Tres panes: 7500</p>
```

`Cajero` pide `Precios` con `inject()` en un campo, igual que un componente. `private` hace que solo el cajero lo use.

### Tema 3: Proveedores: useClass · Intermedio · 20 min

#### Explicación

Un **proveedor** (provider) le dice a Angular qué entregar cuando alguien pide algo. Se escribe `{ provide: LoQueSePide, useClass: LoQueSeEntrega }` y va en la lista `providers` de `app.config.ts`. Con **useClass** se entrega una clase distinta en lugar de la original: quien la pide no se entera del cambio.

#### Ejemplos

```animacion
a14-useclass
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Precios de Navidad**

`PreciosNavidad` hereda de `Precios` (`extends`) y cambia el precio del pan. Un proveedor en `app.config.ts` la entrega en lugar de `Precios`.

`src/app/precios.ts`

```ts
import { Injectable, Service } from '@angular/core';

@Service()
export class Precios {
  pan() {
    return 2500;
  }
}

@Injectable()
export class PreciosNavidad extends Precios {
  override pan() {
    return 2000;
  }
}
```

`src/app/app.config.ts`

```ts
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { Precios, PreciosNavidad } from './precios';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    { provide: Precios, useClass: PreciosNavidad },
  ]
};
```

`vitrina.ts`, `app.ts` y `app.html` quedan igual que en el ejemplo 1 del tema 1.

```resultado
<p>Pan de bono: 2000</p>
```

La vitrina no cambió ni una letra: sigue pidiendo `Precios`, pero recibe un `PreciosNavidad`. `override` avisa que el método reemplaza al de `Precios`.

**Ejemplo 2 · Por qué PreciosNavidad lleva @Injectable()**

El mismo `precios.ts`, sin `@Injectable()`.

`src/app/precios.ts`

```ts
import { Service } from '@angular/core';

@Service()
export class Precios {
  pan() {
    return 2500;
  }
}

export class PreciosNavidad extends Precios {
  override pan() {
    return 2000;
  }
}
```

```resultado
<p>Pan de bono: 2000</p>
```

La página funciona, pero la consola avisa: `DEPRECATED: DI is instantiating a token "PreciosNavidad" that inherits its @Injectable decorator but does not provide one itself.` Heredar el decorador de `Precios` dejará de funcionar en una versión futura. Con `@Injectable()`, como en el ejemplo 1, el aviso desaparece.

### Tema 4: InjectionToken y useValue · Intermedio · 15 min

#### Explicación

Un texto o un número no son clases, así que no se pueden pedir por su nombre. Un **InjectionToken** es una etiqueta para pedir esos valores: `new InjectionToken<string>('NOMBRE_TIENDA')`, donde `<string>` dice qué tipo de valor entrega. Con **useValue** el proveedor entrega un valor fijo, tal cual.

#### Ejemplos

```animacion
a14-token
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · El nombre de la tienda**

Un token para el nombre, su valor en `app.config.ts` y un `Encabezado` que lo pide.

`src/app/tokens.ts`

```ts
import { InjectionToken } from '@angular/core';

export const NOMBRE_TIENDA = new InjectionToken<string>('NOMBRE_TIENDA');
```

`src/app/app.config.ts`

```ts
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { NOMBRE_TIENDA } from './tokens';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    { provide: NOMBRE_TIENDA, useValue: 'Panadería La Espiga' },
  ]
};
```

`src/app/encabezado.ts`

```ts
import { Component, inject } from '@angular/core';
import { NOMBRE_TIENDA } from './tokens';

@Component({
  selector: 'app-encabezado',
  template: `
    <h1>{{ tienda }}</h1>
  `,
})
export class Encabezado {
  tienda = inject(NOMBRE_TIENDA);
}
```

`src/app/app.ts`

```ts
import { Component } from '@angular/core';
import { Encabezado } from './encabezado';

@Component({
  selector: 'app-root',
  imports: [Encabezado],
  templateUrl: './app.html',
})
export class App {}
```

`src/app/app.html`

```html
<app-encabezado />
```

```resultado
<h1>Panadería La Espiga</h1>
```

`inject(NOMBRE_TIENDA)` entrega el texto que se registró con `useValue`.

**Ejemplo 2 · Un token de número**

Un segundo token, para el pedido mínimo.

`src/app/tokens.ts`

```ts
import { InjectionToken } from '@angular/core';

export const NOMBRE_TIENDA = new InjectionToken<string>('NOMBRE_TIENDA');
export const PEDIDO_MINIMO = new InjectionToken<number>('PEDIDO_MINIMO');
```

`src/app/app.config.ts`

```ts
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { NOMBRE_TIENDA, PEDIDO_MINIMO } from './tokens';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    { provide: NOMBRE_TIENDA, useValue: 'Panadería La Espiga' },
    { provide: PEDIDO_MINIMO, useValue: 5000 },
  ]
};
```

`src/app/encabezado.ts`

```ts
import { Component, inject } from '@angular/core';
import { NOMBRE_TIENDA, PEDIDO_MINIMO } from './tokens';

@Component({
  selector: 'app-encabezado',
  template: `
    <h1>{{ tienda }}</h1>
    <p>Pedido mínimo: {{ minimo }}</p>
  `,
})
export class Encabezado {
  tienda = inject(NOMBRE_TIENDA);
  minimo = inject(PEDIDO_MINIMO);
}
```

`app.ts` y `app.html` quedan igual que en el ejemplo 1.

```resultado
<h1>Panadería La Espiga</h1>
<p>Pedido mínimo: 5000</p>
```

`<number>` dice que este token entrega un número. Cada token es una etiqueta distinta, con su propio valor.

### Tema 5: useFactory · Intermedio · 15 min

#### Explicación

Con **useFactory** el proveedor recibe una función: Angular la ejecuta la primera vez que alguien pide el valor y entrega lo que devuelve. Sirve cuando el valor se calcula, por ejemplo a partir de otro token. Dentro de esa función se puede usar `inject()`. Un `InjectionToken` también puede traer su propia `factory`, y entonces no necesita proveedor.

#### Ejemplos

```animacion
a14-factory
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Un saludo armado con el nombre**

El token `SALUDO` se calcula con una función que usa `NOMBRE_TIENDA`.

`src/app/tokens.ts`

```ts
import { InjectionToken } from '@angular/core';

export const NOMBRE_TIENDA = new InjectionToken<string>('NOMBRE_TIENDA');
export const SALUDO = new InjectionToken<string>('SALUDO');
```

`src/app/app.config.ts`

```ts
import { ApplicationConfig, inject, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { NOMBRE_TIENDA, SALUDO } from './tokens';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    { provide: NOMBRE_TIENDA, useValue: 'Panadería La Espiga' },
    { provide: SALUDO, useFactory: () => 'Bienvenido a ' + inject(NOMBRE_TIENDA) },
  ]
};
```

`src/app/encabezado.ts`

```ts
import { Component, inject } from '@angular/core';
import { NOMBRE_TIENDA, SALUDO } from './tokens';

@Component({
  selector: 'app-encabezado',
  template: `
    <h1>{{ tienda }}</h1>
    <p>{{ saludo }}</p>
  `,
})
export class Encabezado {
  tienda = inject(NOMBRE_TIENDA);
  saludo = inject(SALUDO);
}
```

`app.ts` y `app.html` quedan igual que en el ejemplo 1 del tema 4.

```resultado
<h1>Panadería La Espiga</h1>
<p>Bienvenido a Panadería La Espiga</p>
```

Angular ejecutó la función de `useFactory`; dentro, `inject(NOMBRE_TIENDA)` trajo el nombre. Para eso se agregó `inject` al `import` de `app.config.ts`.

**Ejemplo 2 · Un token con su propia factory**

El IVA trae su valor en el mismo token, sin proveedor.

`src/app/tokens.ts`

```ts
import { InjectionToken } from '@angular/core';

export const NOMBRE_TIENDA = new InjectionToken<string>('NOMBRE_TIENDA');
export const IVA = new InjectionToken<number>('IVA', {
  providedIn: 'root',
  factory: () => 0.19,
});
```

`src/app/encabezado.ts`

```ts
import { Component, inject } from '@angular/core';
import { IVA, NOMBRE_TIENDA } from './tokens';

@Component({
  selector: 'app-encabezado',
  template: `
    <h1>{{ tienda }}</h1>
    <p>Pan de bono con IVA: {{ 2500 + 2500 * iva }}</p>
  `,
})
export class Encabezado {
  tienda = inject(NOMBRE_TIENDA);
  iva = inject(IVA);
}
```

`app.config.ts`, `app.ts` y `app.html` quedan igual que en el ejemplo 1 del tema 4: no se agrega nada para el IVA.

```resultado
<h1>Panadería La Espiga</h1>
<p>Pan de bono con IVA: 2975</p>
```

`providedIn: 'root'` y `factory` le dicen a Angular qué entregar sin tocar `app.config.ts`. 2500 + 2500 × 0,19 = 2975.

### Tema 6: Jerarquía de inyectores · Intermedio · 20 min

#### Explicación

Un **inyector** es el lugar donde Angular guarda lo que entrega. El **inyector raíz** (root) sirve a toda la aplicación; ahí registran `@Service()` y `app.config.ts`. Un componente con `providers` tiene su propio inyector. Al pedir algo, Angular busca primero en el componente, luego en sus padres y al final en la raíz, y usa el primero que encuentra.

#### Ejemplos

```animacion
a14-jerarquia
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Dos cajas, un solo contador**

Un servicio `Contador` y un componente `Caja` con un botón que vende. App pone dos cajas.

`src/app/contador.ts`

```ts
import { Service, signal } from '@angular/core';

@Service()
export class Contador {
  vendidos = signal(0);

  vender() {
    this.vendidos.update(n => n + 1);
  }
}
```

`src/app/caja.ts`

```ts
import { Component, inject } from '@angular/core';
import { Contador } from './contador';

@Component({
  selector: 'app-caja',
  template: `
    <button (click)="contador.vender()">Vendidos: {{ contador.vendidos() }}</button>
  `,
})
export class Caja {
  contador = inject(Contador);
}
```

`src/app/app.ts`

```ts
import { Component } from '@angular/core';
import { Caja } from './caja';

@Component({
  selector: 'app-root',
  imports: [Caja],
  templateUrl: './app.html',
})
export class App {}
```

`src/app/app.html`

```html
<app-caja />
<app-caja />
```

Después de tocar dos veces la primera caja:

```resultado
<button>Vendidos: 2</button><button>Vendidos: 2</button>
```

Las dos cajas dicen 2: `@Service()` registró `Contador` en la raíz y las dos recibieron la misma copia.

**Ejemplo 2 · Cada caja con su propio contador**

Se agrega una línea a `Caja`: `providers: [Contador]`.

`src/app/caja.ts`

```ts
import { Component, inject } from '@angular/core';
import { Contador } from './contador';

@Component({
  selector: 'app-caja',
  providers: [Contador],
  template: `
    <button (click)="contador.vender()">Vendidos: {{ contador.vendidos() }}</button>
  `,
})
export class Caja {
  contador = inject(Contador);
}
```

Los demás archivos quedan igual que en el ejemplo 1.

Después de tocar dos veces la primera caja:

```resultado
<button>Vendidos: 2</button><button>Vendidos: 0</button>
```

Ahora cada caja tiene su inyector propio, y en él un `Contador` nuevo. La segunda sigue en 0.

**Ejemplo 3 · Una sucursal con otro nombre**

Un componente que cambia el valor de un token solo para él. Parte del ejemplo 1 del tema 4.

`src/app/sucursal.ts`

```ts
import { Component, inject } from '@angular/core';
import { NOMBRE_TIENDA } from './tokens';

@Component({
  selector: 'app-sucursal',
  providers: [{ provide: NOMBRE_TIENDA, useValue: 'La Espiga Chapinero' }],
  template: `
    <p>{{ tienda }}</p>
  `,
})
export class Sucursal {
  tienda = inject(NOMBRE_TIENDA);
}
```

`src/app/app.ts`

```ts
import { Component } from '@angular/core';
import { Encabezado } from './encabezado';
import { Sucursal } from './sucursal';

@Component({
  selector: 'app-root',
  imports: [Encabezado, Sucursal],
  templateUrl: './app.html',
})
export class App {}
```

`src/app/app.html`

```html
<app-encabezado />
<app-sucursal />
```

`tokens.ts`, `app.config.ts` y `encabezado.ts` quedan igual que en el ejemplo 1 del tema 4.

```resultado
<h1>Panadería La Espiga</h1>
<p>La Espiga Chapinero</p>
```

El encabezado recibe el nombre de la raíz. La sucursal encuentra `NOMBRE_TIENDA` primero en su propio inyector y no sigue buscando.

### Tema 7: Inyección por constructor · Básico · 10 min

#### Explicación

Antes de `inject()`, las dependencias se pedían como parámetros del constructor, con su tipo: `constructor(private precios: Precios) {}`. Angular lee el tipo y entrega esa clase. Sigue funcionando en Angular 22.3 y está en casi todos los proyectos existentes, así que debes reconocerla; en código nuevo, la documentación recomienda `inject()`.

#### Ejemplos

```animacion
a14-constructor
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · La vitrina a la forma antigua**

La `Vitrina` del tema 1, pidiendo `Precios` en el constructor.

`src/app/vitrina.ts`

```ts
import { Component } from '@angular/core';
import { Precios } from './precios';

@Component({
  selector: 'app-vitrina',
  template: `
    <p>Pan de bono: {{ precios.pan() }}</p>
  `,
})
export class Vitrina {
  constructor(private precios: Precios) {}
}
```

`precios.ts`, `app.ts` y `app.html` no cambian: son los del ejemplo 1 del tema 1.

```resultado
<p>Pan de bono: 2500</p>
```

`private precios: Precios` hace dos cosas: le dice a Angular qué entregar (por el tipo) y crea el campo `precios`. Por eso el constructor queda vacío.

**Ejemplo 2 · Dos dependencias en el constructor**

La vitrina también recibe el `Contador` del tema 6 y vende panes.

`src/app/contador.ts`

```ts
import { Service, signal } from '@angular/core';

@Service()
export class Contador {
  vendidos = signal(0);

  vender() {
    this.vendidos.update(n => n + 1);
  }
}
```

`src/app/vitrina.ts`

```ts
import { Component } from '@angular/core';
import { Contador } from './contador';
import { Precios } from './precios';

@Component({
  selector: 'app-vitrina',
  template: `
    <p>Pan de bono: {{ precios.pan() }}</p>
    <button (click)="contador.vender()">Vender</button>
    <p>Vendidos: {{ contador.vendidos() }}</p>
  `,
})
export class Vitrina {
  constructor(private precios: Precios, protected contador: Contador) {}
}
```

`precios.ts`, `app.ts` y `app.html` siguen igual.

Después de tocar «Vender» dos veces:

```resultado
<p>Pan de bono: 2500</p>
<button>Vender</button>
<p>Vendidos: 2</p>
```

Cada dependencia es un parámetro más, separado por coma.

**Ejemplo 3 · Pasarla a inject()**

La misma vitrina, a la forma moderna: un campo por parámetro.

`src/app/vitrina.ts`

```ts
import { Component, inject } from '@angular/core';
import { Contador } from './contador';
import { Precios } from './precios';

@Component({
  selector: 'app-vitrina',
  template: `
    <p>Pan de bono: {{ precios.pan() }}</p>
    <button (click)="contador.vender()">Vender</button>
    <p>Vendidos: {{ contador.vendidos() }}</p>
  `,
})
export class Vitrina {
  private precios = inject(Precios);
  protected contador = inject(Contador);
}
```

Con los mismos dos clics:

```resultado
<p>Pan de bono: 2500</p>
<button>Vender</button>
<p>Vendidos: 2</p>
```

La página es idéntica. Se borró el constructor y se agregó `inject` al `import` de `@angular/core`.

### Tema 8: El error más común: NG0203 · Básico · 10 min

#### Explicación

Llamar `inject()` fuera del contexto de inyección, por ejemplo dentro de un método que se ejecuta con un clic. Compila sin error, pero al tocar el botón la consola muestra NG0203 y no pasa nada.

#### Ejemplos

```animacion
a14-ng0203
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Provocar el error**

Un botón que pide el `Contador` (del tema 6) en el momento del clic.

`src/app/boton-vender.ts`

```ts
import { Component, inject } from '@angular/core';
import { Contador } from './contador';

@Component({
  selector: 'app-boton-vender',
  template: `
    <button (click)="vender()">Vender</button>
  `,
})
export class BotonVender {
  vender() {
    inject(Contador).vender();
  }
}
```

`src/app/app.ts`

```ts
import { Component } from '@angular/core';
import { BotonVender } from './boton-vender';

@Component({
  selector: 'app-root',
  imports: [BotonVender],
  templateUrl: './app.html',
})
export class App {}
```

`src/app/app.html`

```html
<app-boton-vender />
```

`src/app/contador.ts` queda igual que en el ejemplo 1 del tema 6.

Después de tocar «Vender»:

```resultado
<button>Vender</button>
```

No pasa nada y la consola dice: `` ERROR RuntimeError: NG0203: The `_Contador` token injection failed. `inject()` function must be called from an injection context such as a constructor, a factory function, a field initializer, or a function used with `runInInjectionContext`. `` El clic ocurre mucho después de crear el componente.

**Ejemplo 2 · Arreglarlo**

Se pide el contador en un campo, una sola vez, y el método usa ese campo.

`src/app/boton-vender.ts`

```ts
import { Component, inject } from '@angular/core';
import { Contador } from './contador';

@Component({
  selector: 'app-boton-vender',
  template: `
    <button (click)="vender()">Vender</button>
    <p>Vendidos: {{ contador.vendidos() }}</p>
  `,
})
export class BotonVender {
  contador = inject(Contador);

  vender() {
    this.contador.vender();
  }
}
```

Los demás archivos, como en el ejemplo 1.

Después de tocar «Vender» dos veces:

```resultado
<button>Vender</button>
<p>Vendidos: 2</p>
```

El campo se llena mientras Angular crea el componente; el método solo lo usa.

**Ejemplo 3 · Otro error parecido: NG0201**

Un token sin proveedor ni `factory`. Parte del ejemplo 1 del tema 4.

`src/app/tokens.ts`

```ts
import { InjectionToken } from '@angular/core';

export const NOMBRE_TIENDA = new InjectionToken<string>('NOMBRE_TIENDA');
export const TELEFONO = new InjectionToken<string>('TELEFONO');
```

`src/app/encabezado.ts`

```ts
import { Component, inject } from '@angular/core';
import { NOMBRE_TIENDA, TELEFONO } from './tokens';

@Component({
  selector: 'app-encabezado',
  template: `
    <h1>{{ tienda }}</h1>
    <p>Teléfono: {{ tel }}</p>
  `,
})
export class Encabezado {
  tienda = inject(NOMBRE_TIENDA);
  tel = inject(TELEFONO);
}
```

La página queda en blanco y la consola dice: `` ERROR ɵNotFound: NG0201: No provider found for `InjectionToken TELEFONO`. Source: Environment Injector. `` Se arregla dando el valor en `app.config.ts`:

`src/app/app.config.ts`

```ts
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { NOMBRE_TIENDA, TELEFONO } from './tokens';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    { provide: NOMBRE_TIENDA, useValue: 'Panadería La Espiga' },
    { provide: TELEFONO, useValue: '601 555 0101' },
  ]
};
```

```resultado
<h1>Panadería La Espiga</h1>
<p>Teléfono: 601 555 0101</p>
```
