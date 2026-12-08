# Módulo 13: Change Detection y Zoneless

**Objetivo:** entender cómo decide Angular cuándo actualizar la página, reconocer OnPush (el modo por defecto en Angular 22) y Eager, saber por qué ya no se usa zone.js y arreglar una página que no se actualiza.

**Fuente:** documentación oficial de Angular 22 (angular.dev). Probado el 8 de diciembre de 2026 con Angular 22.3, en un proyecto creado con `ng new` (sin zone.js): componentes sin `changeDetection`, con `OnPush`, con `Eager` y con `Default`; un dato normal cambiado en `setTimeout`; los arreglos con `signal` y `markForCheck()`; `provideZonelessChangeDetection()`; y `provideZoneChangeDetection()` sin zone.js (error NG0908). Cada resultado es lo que se vio en el navegador.

Cada ejemplo trae el código completo de cada archivo: cópialo en tu aplicación (carpeta `src/app`, capítulo 0), guarda y tu página debe verse como el resultado.

## Aprende construyendo

### Tema 1: Detección de cambios (change detection) · Básico · 15 min

#### Explicación

Cambiar un dato en la clase no cambia la página por sí solo. La **detección de cambios** (change detection) es el trabajo de Angular de revisar las plantillas, comparar cada `{{ }}` con su valor actual y escribir en la página lo que cambió. La pregunta de este capítulo es: ¿cuándo decide Angular revisar un componente?

#### Ejemplos

```animacion
a13-deteccion
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Un contador con un dato normal**

`clics` es un número normal, no un signal. Cada clic le suma 1.

`src/app/app.ts`

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  clics = 0;

  sumar() {
    this.clics++;
  }
}
```

`src/app/app.html`

```html
<button (click)="sumar()">Sumar</button>
<p>Clics: {{ clics }}</p>
```

Después de tocar «Sumar» tres veces:

```resultado
<button>Sumar</button>
<p>Clics: 3</p>
```

El clic ocurrió en la plantilla de este componente, así que Angular lo revisó, vio que `{{ clics }}` cambió y escribió el número nuevo.

**Ejemplo 2 · Un segundo botón**

Un método más que resta.

`src/app/app.ts`

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  clics = 0;

  sumar() {
    this.clics++;
  }

  restar() {
    this.clics--;
  }
}
```

`src/app/app.html`

```html
<button (click)="sumar()">Sumar</button>
<button (click)="restar()">Restar</button>
<p>Clics: {{ clics }}</p>
```

Después de tocar «Sumar» dos veces y «Restar» una:

```resultado
<button>Sumar</button>
<button>Restar</button>
<p>Clics: 1</p>
```

Cualquier evento de la plantilla hace revisar el componente: el número sube o baja al instante.

### Tema 2: ChangeDetectionStrategy.OnPush · Intermedio · 20 min

#### Explicación

La **estrategia de detección de cambios** (`ChangeDetectionStrategy`) dice cuándo se revisa un componente. Con **OnPush**, Angular lo revisa solo si hubo un evento en su plantilla (un clic), si cambió un signal que su plantilla lee, si cambió uno de sus inputs o si alguien llamó `markForCheck()`. En Angular 22.3 un componente sin `changeDetection` ya se comporta así: OnPush es el modo por defecto (lo comprobamos en las pruebas).

#### Ejemplos

```animacion
a13-onpush
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Un dato que cambia con setTimeout**

`setTimeout` cambia el mensaje a «Listo» después de 1000 milisegundos (1 segundo). No escribimos `changeDetection`.

`src/app/app.ts`

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  mensaje = 'Cargando…';
  clics = 0;

  constructor() {
    setTimeout(() => this.mensaje = 'Listo', 1000);
  }

  sumar() {
    this.clics++;
  }
}
```

`src/app/app.html`

```html
<p>Pedido: {{ mensaje }}</p>
<button (click)="sumar()">Sumar</button>
<p>Clics: {{ clics }}</p>
```

A los 2 segundos sigue diciendo «Pedido: Cargando…». Después de tocar «Sumar»:

```resultado
<p>Pedido: Listo</p>
<button>Sumar</button>
<p>Clics: 1</p>
```

Un `setTimeout` no le pide a Angular que revise nada. El clic en la plantilla sí: Angular revisó el componente y apareció el «Listo» que ya estaba guardado.

**Ejemplo 2 · Escribir OnPush explícito**

El mismo componente, con la estrategia escrita.

`src/app/app.html` queda igual que en el ejemplo 1.

`src/app/app.ts`

```ts
import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  mensaje = 'Cargando…';
  clics = 0;

  constructor() {
    setTimeout(() => this.mensaje = 'Listo', 1000);
  }

  sumar() {
    this.clics++;
  }
}
```

Igual que antes: a los 2 segundos, «Cargando…»; después de tocar «Sumar»:

```resultado
<p>Pedido: Listo</p>
<button>Sumar</button>
<p>Clics: 1</p>
```

Escribirlo o no da lo mismo en Angular 22.

### Tema 3: ChangeDetectionStrategy.Eager · Intermedio · 15 min

#### Explicación

Con **Eager** (ansioso), Angular revisa el componente cada vez que revisa la página, aunque ese componente no haya cambiado: es el comportamiento de las versiones anteriores a la 22. Se escribe `changeDetection: ChangeDetectionStrategy.Eager`. Revisar de más gasta trabajo, por eso en código nuevo se deja el modo por defecto y se usan signals.

#### Ejemplos

```animacion
a13-eager
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Un hijo OnPush y un botón del padre**

El aviso ahora es un componente aparte; el botón está en `App`.

`src/app/aviso.ts`

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-aviso',
  template: `<p>Pedido: {{ mensaje }}</p>`,
})
export class Aviso {
  mensaje = 'Cargando…';

  constructor() {
    setTimeout(() => this.mensaje = 'Listo', 1000);
  }
}
```

`src/app/app.ts`

```ts
import { Component, signal } from '@angular/core';
import { Aviso } from './aviso';

@Component({
  imports: [Aviso],
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  n = signal(0);
}
```

`src/app/app.html`

```html
<app-aviso />
<button (click)="n.set(n() + 1)">Otro botón</button>
<p>Otro: {{ n() }}</p>
```

Después de esperar 2 segundos y tocar «Otro botón»:

```resultado
<p>Pedido: Cargando…</p>
<button>Otro botón</button>
<p>Otro: 1</p>
```

El clic hizo revisar `App`, pero `Aviso` es OnPush y no cambió nada suyo: Angular se lo saltó y sigue en «Cargando…».

**Ejemplo 2 · El mismo hijo con Eager**

Solo cambia `aviso.ts`: se agrega `changeDetection: ChangeDetectionStrategy.Eager`.

`src/app/app.ts` y `src/app/app.html` quedan igual que en el ejemplo 1.

`src/app/aviso.ts`

```ts
import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-aviso',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<p>Pedido: {{ mensaje }}</p>`,
})
export class Aviso {
  mensaje = 'Cargando…';

  constructor() {
    setTimeout(() => this.mensaje = 'Listo', 1000);
  }
}
```

A los 2 segundos todavía dice «Cargando…». Después de tocar «Otro botón»:

```resultado
<p>Pedido: Listo</p>
<button>Otro botón</button>
<p>Otro: 1</p>
```

Un componente Eager se revisa cada vez que Angular revisa la página, aunque nada suyo haya cambiado.

Si ves `changeDetection: ChangeDetectionStrategy.Eager` en todos los componentes de un proyecto, viene de `ng update`: al pasar de Angular 21 a 22 la agrega para que nada deje de actualizarse. En código más viejo verás `ChangeDetectionStrategy.Default`: en Angular 22 vale lo mismo que `Eager` y está marcado como obsoleto (deprecated). En código nuevo, ninguno de los dos: deja el modo por defecto y usa signals.

### Tema 4: Zoneless: provideZonelessChangeDetection() · Básico · 10 min

#### Explicación

**Zoneless** (sin zona) significa que Angular funciona sin la librería **zone.js**. Desde Angular 21 es el modo por defecto, y `ng new` en 22.3 ya no instala zone.js. `provideZonelessChangeDetection()` todavía existe y se pone en `app.config.ts`, pero en un proyecto nuevo no hace falta: lo verás en proyectos que lo activaron cuando era opcional.

#### Ejemplos

```animacion
a13-zoneless
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Agregar provideZonelessChangeDetection()**

El contador del tema 1, con una línea más en `app.config.ts`.

`src/app/app.config.ts`

```ts
import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideRouter(routes)
  ]
};
```

`src/app/app.ts`

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  clics = 0;

  sumar() {
    this.clics++;
  }
}
```

`src/app/app.html`

```html
<button (click)="sumar()">Sumar</button>
<p>Clics: {{ clics }}</p>
```

Después de tocar «Sumar» tres veces:

```resultado
<button>Sumar</button>
<p>Clics: 3</p>
```

Compila sin errores y se comporta exactamente igual que sin la línea: el proyecto ya era zoneless.

### Tema 5: Por qué zone.js ya no hace falta · Básico · 10 min

#### Explicación

zone.js envolvía cada clic, `setTimeout` y respuesta del servidor. Tras cada uno avisaba a Angular, que revisaba toda la página por si algo había cambiado. Funcionaba, pero revisaba de más y agregaba peso a la aplicación. Con signals, eventos de plantilla y `markForCheck()`, Angular ya sabe qué componente cambió, así que el vigilante sobra.

#### Ejemplos

```animacion
a13-zonejs
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Pedir zone.js sin tenerlo**

En `app.config.ts`, `provideZoneChangeDetection()` pide el modo viejo, con zone.js.

`src/app/app.config.ts`

```ts
import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection(),
    provideRouter(routes)
  ]
};
```

`src/app/app.ts`

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  clics = 0;

  sumar() {
    this.clics++;
  }
}
```

`src/app/app.html`

```html
<button (click)="sumar()">Sumar</button>
<p>Clics: {{ clics }}</p>
```

`ng build` compila sin quejarse, pero la página queda en blanco y la consola (F12) muestra `RuntimeError: NG0908: In this configuration Angular requires Zone.js`. El proyecto no tiene zone.js instalado.

**Ejemplo 2 · Volver a la normalidad**

Se borra la línea de `providers` y su `import`: `app.config.ts` queda como lo creó `ng new`.

`src/app/app.config.ts`

```ts
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes)
  ]
};
```

`src/app/app.ts`

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  clics = 0;

  sumar() {
    this.clics++;
  }
}
```

`src/app/app.html`

```html
<button (click)="sumar()">Sumar</button>
<p>Clics: {{ clics }}</p>
```

La página vuelve a aparecer. Después de tocar «Sumar»:

```resultado
<button>Sumar</button>
<p>Clics: 1</p>
```

Sin zone.js, Angular sabe qué revisar por los eventos de la plantilla, los signals y `markForCheck()`.

### Tema 6: El error más común: la página no se actualiza · Intermedio · 15 min

#### Explicación

Un dato normal (no signal) que se cambia dentro de un `setTimeout`, un `subscribe()` o una promesa no hace revisar el componente: el dato cambia, pero la página no. No sale ningún error, lo que lo hace difícil de encontrar. El arreglo recomendado es usar un signal; en código viejo verás `markForCheck()`.

#### Ejemplos

```animacion
a13-no-actualiza
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · El error: un dato normal en setTimeout**

El mensaje cambia dentro de un `setTimeout`, y se escribe en la consola para comprobarlo.

`src/app/app.ts`

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  mensaje = 'Cargando…';

  constructor() {
    setTimeout(() => {
      this.mensaje = 'Listo';
      console.log('mensaje vale', this.mensaje);
    }, 1000);
  }
}
```

`src/app/app.html`

```html
<p>Pedido: {{ mensaje }}</p>
```

A los 2,5 segundos (y para siempre):

```resultado
<p>Pedido: Cargando…</p>
```

La consola dice `mensaje vale Listo`: el dato cambió, pero la página no. No hay nada rojo. Si te pasa esto, es este error.

**Ejemplo 2 · Arreglo 1 (el recomendado): un signal**

El mensaje pasa a ser un signal; en el HTML se lee con paréntesis.

`src/app/app.ts`

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  mensaje = signal('Cargando…');

  constructor() {
    setTimeout(() => this.mensaje.set('Listo'), 1000);
  }
}
```

`src/app/app.html`

```html
<p>Pedido: {{ mensaje() }}</p>
```

A los 2,5 segundos:

```resultado
<p>Pedido: Listo</p>
```

Al hacer `set()`, el signal le avisa a Angular que revise este componente.

**Ejemplo 3 · Arreglo 2 (código viejo): markForCheck()**

El dato sigue siendo normal, pero se le avisa a Angular a mano.

`src/app/app.html` es el mismo del ejemplo 1.

`src/app/app.ts`

```ts
import { ChangeDetectorRef, Component, inject } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  private cdr = inject(ChangeDetectorRef);
  mensaje = 'Cargando…';

  constructor() {
    setTimeout(() => {
      this.mensaje = 'Listo';
      this.cdr.markForCheck();
    }, 1000);
  }
}
```

A los 2,5 segundos:

```resultado
<p>Pedido: Listo</p>
```

`markForCheck()` marca el componente para revisarlo. Funciona, pero hay que acordarse cada vez; con un signal no.
