# Módulo 17: Interceptores funcionales

**Objetivo:** escribir funciones que revisan o cambian todas las peticiones de la aplicación en un solo lugar: agregar el token de autenticación, medir cuánto tarda cada petición y atender los errores como el 401, sabiendo en qué orden se ejecutan.

**Fuente:** documentación oficial de Angular 22 (angular.dev). Probado el 8 de diciembre de 2026 con Angular 22.3: cada ejemplo se compiló con `ng build` y se recorrió con Playwright contra el servidor de práctica del capítulo 16: `ng g interceptor` (lo que genera de verdad y su prueba), `withInterceptors()`, el encabezado `Authorization`, el token tomado de un servicio, `finalize`, `catchError` con el 401, el orden de tres interceptores y el error de cambiar la petición sin `clone`. Las salidas son las reales.

Cada ejemplo trae el código completo de los archivos que necesita: cópialo en tu aplicación (carpeta `src/app`, capítulo 0), guarda y tu página debe verse como en el recuadro «Así se ve». Deja encendido el servidor de práctica del capítulo 16 en otra terminal (`node api/servidor.mjs`).

## Aprende construyendo

### Tema 1: Qué es un interceptor · Básico · 10 min

#### Explicación

Un **interceptor** es una función por la que pasan todas las peticiones HTTP de la aplicación antes de salir hacia el servidor, y sus respuestas antes de volver. Sirve para lo que se repetiría en cada petición: poner el token, medir tiempos o atender errores. Se escribe una vez y ningún componente tiene que cambiar.

Para este capítulo, el servidor de práctica del capítulo 16 tiene `/api/pedidos`: responde 401 («no te identificaste») si la petición no trae el encabezado `Authorization: Bearer espiga-123`.

#### Ejemplos

```animacion
a17-que-es
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · La página que pide los pedidos, todavía sin interceptor**

Un botón pide `/api/pedidos` y muestra el resultado o el status del error. Es la página de todo el capítulo.

`src/app/app.ts`

```ts
import { Component, inject, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';

interface Pedido {
  id: number;
  total: number;
}

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  private http = inject(HttpClient);
  mensaje = signal('');

  verPedidos() {
    this.http.get<Pedido[]>('http://localhost:4416/api/pedidos').subscribe({
      next: pedidos => this.mensaje.set(`${pedidos.length} pedido, total ${pedidos[0].total}`),
      error: (e: HttpErrorResponse) => this.mensaje.set(`Error ${e.status}`),
    });
  }
}
```

`src/app/app.html`

```html
<button (click)="verPedidos()">Ver pedidos</button>
<p>{{ mensaje() }}</p>
```

```resultado
<button>Ver pedidos</button>
<p>Error 401</p>
```

Así se ve después de tocar Ver pedidos. La petición no llevó ningún token, y la terminal del servidor lo confirma:

```salida
$ node api/servidor.mjs
API de La Espiga en http://localhost:4416
GET /api/pedidos -> 401
```

En este capítulo, un interceptor le agregará el token a cada petición sin cambiar este componente.

### Tema 2: ng g interceptor · Básico · 10 min

#### Explicación

`ng generate interceptor` (corto: `ng g interceptor`) crea un interceptor vacío y su archivo de prueba. En Angular 22 lo crea **funcional**: una constante de tipo `HttpInterceptorFn`, no una clase. El archivo se llama `<nombre>-interceptor.ts` y la constante `<nombre>Interceptor`.

#### Ejemplos

```animacion
a17-ng-g-interceptor
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Crear el interceptor auth**

```salida
$ ng g interceptor auth
CREATE src/app/auth-interceptor.spec.ts (475 bytes)
CREATE src/app/auth-interceptor.ts (149 bytes)
```

Así queda el interceptor:

`src/app/auth-interceptor.ts`

```ts
import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req);
};
```

Viene sin hacer nada: `return next(req)` deja pasar la petición tal como llegó. Tu trabajo va antes de esa línea.

**Ejemplo 2 · Ver antes de crear, con --dry-run**

`--dry-run` («ensayo») muestra lo que crearía, sin crear nada.

```salida
$ ng g interceptor registro --dry-run
CREATE src/app/registro-interceptor.spec.ts (491 bytes)
CREATE src/app/registro-interceptor.ts (153 bytes)

NOTE: The "--dry-run" option means no changes were made.
```

Con `--skip-tests` crea solo el interceptor, sin el archivo `.spec.ts`.

**Ejemplo 3 · La prueba que viene con él**

Este es el `auth-interceptor.spec.ts` que creó el ejemplo 1:

`src/app/auth-interceptor.spec.ts`

```ts
import { TestBed } from '@angular/core/testing';
import { HttpInterceptorFn } from '@angular/common/http';
import { authInterceptor } from './auth-interceptor';

describe('authInterceptor', () => {
  const interceptor: HttpInterceptorFn = (req, next) =>
    TestBed.runInInjectionContext(() => authInterceptor(req, next));

  beforeEach(() => {
    TestBed.configureTestingModule({});
  });

  it('should be created', () => {
    expect(interceptor).toBeTruthy();
  });
});
```

```salida
$ ng test --watch=false --include src/app/auth-interceptor.spec.ts
 Test Files  1 passed (1)
      Tests  1 passed (1)
```

`runInInjectionContext` deja usar `inject()` dentro del interceptor durante la prueba. La única prueba, `should be created`, solo revisa que exista; las pruebas de verdad se escriben en el capítulo 22.

### Tema 3: HttpInterceptorFn y withInterceptors · Básico · 15 min

#### Explicación

**HttpInterceptorFn** es el tipo de un interceptor: una función que recibe `req`, la **petición** (HttpRequest), y `next`, que la entrega al siguiente paso del camino. Devuelve lo que devuelve `next(req)`: un Observable con la respuesta.

Para que funcione hay que registrarlo en `app.config.ts` con `provideHttpClient(withInterceptors([...]))`. Aunque en Angular 22 `HttpClient` funciona sin `provideHttpClient`, para los interceptores sí hace falta. Desde ahí pasan por él las peticiones de `HttpClient` y de `httpResource`.

#### Ejemplos

```animacion
a17-with-interceptors
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Registrar el interceptor**

El interceptor que creó `ng g interceptor auth` (tema 2), registrado en `app.config.ts`. `app.ts` y `app.html` quedan iguales que en el tema 1.

`src/app/auth-interceptor.ts`

```ts
import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req);
};
```

`src/app/app.config.ts`

```ts
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { authInterceptor } from './auth-interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor])),
  ]
};
```

```resultado
<button>Ver pedidos</button>
<p>Error 401</p>
```

Así se ve después de tocar Ver pedidos: igual que antes. El interceptor ya está en el camino, pero solo deja pasar la petición.

**Ejemplo 2 · Ver pasar cada petición**

Una línea antes del `return` escribe en la consola. `app.config.ts` queda igual que en el ejemplo 1.

`src/app/auth-interceptor.ts`

```ts
import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  console.log('Sale', req.method, req.url);
  return next(req);
};
```

```resultado
<button>Ver pedidos</button>
<p>Error 401</p>
```

Al tocar Ver pedidos, la consola (F12) dice `Sale GET http://localhost:4416/api/pedidos`. El componente no cambió: la petición pasó por el interceptor sola.

### Tema 4: Interceptor de autenticación: el encabezado Authorization · Intermedio · 15 min

#### Explicación

Un **encabezado** (header) es un dato que viaja con la petición, aparte del cuerpo. **Authorization** lleva el **token**: un texto que el servidor te dio al entrar y que prueba quién eres. Se escribe `Bearer <token>`.

La petición es **inmutable** (no se puede cambiar). Por eso el interceptor crea una copia con `req.clone({ setHeaders: { ... } })` y le entrega esa copia a `next`.

#### Ejemplos

```animacion
a17-auth
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Un token fijo en cada petición**

`app.config.ts` queda igual que en el tema 3, y `app.ts` y `app.html` iguales que en el tema 1.

`src/app/auth-interceptor.ts`

```ts
import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const conToken = req.clone({
    setHeaders: { Authorization: 'Bearer espiga-123' },
  });
  return next(conToken);
};
```

```resultado
<button>Ver pedidos</button>
<p>1 pedido, total 7200</p>
```

Así se ve después de tocar Ver pedidos. La terminal del servidor muestra el token que llegó:

```salida
$ node api/servidor.mjs
API de La Espiga en http://localhost:4416
GET /api/pedidos -> 200 Bearer espiga-123
```

**Ejemplo 2 · El token desde un servicio**

En una tienda real, el token aparece cuando la persona entra. Aquí lo guarda un servicio, `Sesion`, y un botón Entrar lo llena. `app.config.ts` queda igual.

`src/app/sesion.ts`

```ts
import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class Sesion {
  token = signal('');
}
```

`src/app/auth-interceptor.ts`

```ts
import { inject } from '@angular/core';
import { HttpInterceptorFn } from '@angular/common/http';
import { Sesion } from './sesion';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(Sesion).token();
  if (!token) {
    return next(req);
  }
  return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};
```

`src/app/app.ts`

```ts
import { Component, inject, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Sesion } from './sesion';

interface Pedido {
  id: number;
  total: number;
}

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  private http = inject(HttpClient);
  sesion = inject(Sesion);
  mensaje = signal('');

  verPedidos() {
    this.http.get<Pedido[]>('http://localhost:4416/api/pedidos').subscribe({
      next: pedidos => this.mensaje.set(`${pedidos.length} pedido, total ${pedidos[0].total}`),
      error: (e: HttpErrorResponse) => this.mensaje.set(`Error ${e.status}`),
    });
  }
}
```

`src/app/app.html`

```html
<button (click)="sesion.token.set('espiga-123')">Entrar</button>
<button (click)="verPedidos()">Ver pedidos</button>
<p>{{ mensaje() }}</p>
```

```resultado
<button>Entrar</button><button>Ver pedidos</button>
<p>1 pedido, total 7200</p>
```

Así se ve después de tocar Entrar y luego Ver pedidos. Si tocas Ver pedidos antes de Entrar, dice «Error 401»: sin token, el interceptor deja pasar la petición sin cambios. Un interceptor puede usar `inject()`, como un componente.

### Tema 5: Interceptor de registro (logging) · Intermedio · 15 min

#### Explicación

Un **registro** (log) es una anotación de lo que pasó. Este interceptor anota cuánto tarda cada petición: guarda la hora con `Date.now()` antes de dejarla salir y, cuando termina, resta. **finalize** (de RxJS) ejecuta una función al terminar la petición, salga bien o mal; se agrega con `next(req).pipe(...)`.

#### Ejemplos

```animacion
a17-registro
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Medir cada petición**

Un interceptor nuevo, `registro`, va en la lista antes de `auth`. `auth-interceptor.ts` es el del ejemplo 1 del tema 4; `app.ts` y `app.html` son los del tema 1.

`src/app/registro-interceptor.ts`

```ts
import { HttpInterceptorFn } from '@angular/common/http';
import { finalize } from 'rxjs';

export const registroInterceptor: HttpInterceptorFn = (req, next) => {
  const inicio = Date.now();
  return next(req).pipe(
    finalize(() => console.log(`${req.method} ${req.url} tardó ${Date.now() - inicio} ms`)),
  );
};
```

`src/app/app.config.ts`

```ts
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { registroInterceptor } from './registro-interceptor';
import { authInterceptor } from './auth-interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withInterceptors([registroInterceptor, authInterceptor])),
  ]
};
```

```resultado
<button>Ver pedidos</button>
<p>1 pedido, total 7200</p>
```

Al tocar Ver pedidos, la consola (F12) dice `GET http://localhost:4416/api/pedidos tardó 148 ms`. El número cambia cada vez.

**Ejemplo 2 · Avisar solo de las lentas**

Ahora el interceptor solo escribe si la petición tardó más de un segundo, y la página tiene un botón que pide los productos con `?espera=1200`. `app.config.ts` queda igual que en el ejemplo 1.

`src/app/registro-interceptor.ts`

```ts
import { HttpInterceptorFn } from '@angular/common/http';
import { finalize } from 'rxjs';

export const registroInterceptor: HttpInterceptorFn = (req, next) => {
  const inicio = Date.now();
  return next(req).pipe(
    finalize(() => {
      const ms = Date.now() - inicio;
      if (ms > 1000) {
        console.warn(`Lenta: ${req.url} tardó ${ms} ms`);
      }
    }),
  );
};
```

`src/app/app.ts`

```ts
import { Component, inject, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';

interface Pedido {
  id: number;
  total: number;
}

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  private http = inject(HttpClient);
  mensaje = signal('');

  verPedidos() {
    this.http.get<Pedido[]>('http://localhost:4416/api/pedidos').subscribe({
      next: pedidos => this.mensaje.set(`${pedidos.length} pedido, total ${pedidos[0].total}`),
      error: (e: HttpErrorResponse) => this.mensaje.set(`Error ${e.status}`),
    });
  }

  verProductosLento() {
    this.http.get<unknown[]>('http://localhost:4416/api/productos?espera=1200')
      .subscribe(productos => this.mensaje.set(`${productos.length} productos`));
  }
}
```

`src/app/app.html`

```html
<button (click)="verPedidos()">Ver pedidos</button>
<button (click)="verProductosLento()">Productos (lento)</button>
<p>{{ mensaje() }}</p>
```

```resultado
<button>Ver pedidos</button><button>Productos (lento)</button>
<p>3 productos</p>
```

Así se ve después de tocar Productos (lento). La consola muestra en amarillo `Lenta: http://localhost:4416/api/productos?espera=1200 tardó 1210 ms`. Ver pedidos, que es rápida, no escribe nada.

### Tema 6: Errores centralizados: catchError y el status 401 · Intermedio · 20 min

#### Explicación

**catchError** (de RxJS) atrapa el error de una petición. Puesto en un interceptor, atiende los errores de toda la aplicación en un solo lugar. Lo típico es el **401**, que dice que la sesión no existe o venció: se avisa una vez, en vez de repetir el aviso en cada componente.

Al final, `throwError(() => error)` deja seguir el error hacia el componente, que puede mostrar su propio mensaje.

#### Ejemplos

```animacion
a17-errores
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Avisar del 401 en la consola**

Solo el interceptor de errores, sin el de auth, para que el servidor responda 401. `app.ts` y `app.html` son los del tema 1.

`src/app/errores-interceptor.ts`

```ts
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

export const erroresInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        console.log('Tu sesión venció: vuelve a entrar');
      }
      return throwError(() => error);
    }),
  );
};
```

`src/app/app.config.ts`

```ts
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { erroresInterceptor } from './errores-interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withInterceptors([erroresInterceptor])),
  ]
};
```

```resultado
<button>Ver pedidos</button>
<p>Error 401</p>
```

Al tocar Ver pedidos avisan los dos: el interceptor escribe en la consola `Tu sesión venció: vuelve a entrar`, y el componente, que recibió el error gracias a `throwError`, muestra «Error 401».

**Ejemplo 2 · Mostrar el aviso en la página**

El interceptor guarda el aviso en el servicio `Sesion` y la página lo muestra. `app.config.ts` queda igual que en el ejemplo 1.

`src/app/sesion.ts`

```ts
import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class Sesion {
  aviso = signal('');
}
```

`src/app/errores-interceptor.ts`

```ts
import { inject } from '@angular/core';
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { Sesion } from './sesion';

export const erroresInterceptor: HttpInterceptorFn = (req, next) => {
  const sesion = inject(Sesion);
  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        sesion.aviso.set('Tu sesión venció: vuelve a entrar');
      }
      return throwError(() => error);
    }),
  );
};
```

`src/app/app.ts`

```ts
import { Component, inject, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Sesion } from './sesion';

interface Pedido {
  id: number;
  total: number;
}

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  private http = inject(HttpClient);
  sesion = inject(Sesion);
  mensaje = signal('');

  verPedidos() {
    this.http.get<Pedido[]>('http://localhost:4416/api/pedidos').subscribe({
      next: pedidos => this.mensaje.set(`${pedidos.length} pedido, total ${pedidos[0].total}`),
      error: (e: HttpErrorResponse) => this.mensaje.set(`Error ${e.status}`),
    });
  }
}
```

`src/app/app.html`

```html
<button (click)="verPedidos()">Ver pedidos</button>
<p>{{ mensaje() }}</p>
<p>{{ sesion.aviso() }}</p>
```

```resultado
<button>Ver pedidos</button>
<p>Error 401</p>
<p>Tu sesión venció: vuelve a entrar</p>
```

Así se ve después de tocar Ver pedidos. Cualquier página que haga una petición con 401 mostrará el mismo aviso sin escribir nada más.

### Tema 7: El orden de los interceptores · Intermedio · 10 min

#### Explicación

Con varios interceptores, la petición pasa por ellos en el orden en que están en `withInterceptors([...])`. La respuesta vuelve en el orden contrario, como quien sale por la misma puerta por la que entró. Por eso el de registro va primero (mide todo) y el de errores, al final.

#### Ejemplos

```animacion
a17-orden
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Tres interceptores que dicen cuándo pasan**

Cada interceptor escribe en la consola de ida (antes de `next`) y de vuelta (en `finalize`). `app.ts` y `app.html` son los del tema 1.

`src/app/registro-interceptor.ts`

```ts
import { HttpInterceptorFn } from '@angular/common/http';
import { finalize } from 'rxjs';

export const registroInterceptor: HttpInterceptorFn = (req, next) => {
  console.log('1 registro: ida');
  return next(req).pipe(
    finalize(() => console.log('1 registro: vuelta')),
  );
};
```

`src/app/auth-interceptor.ts`

```ts
import { HttpInterceptorFn } from '@angular/common/http';
import { finalize } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  console.log('2 auth: ida');
  const conToken = req.clone({
    setHeaders: { Authorization: 'Bearer espiga-123' },
  });
  return next(conToken).pipe(
    finalize(() => console.log('2 auth: vuelta')),
  );
};
```

`src/app/errores-interceptor.ts`

```ts
import { HttpInterceptorFn } from '@angular/common/http';
import { finalize } from 'rxjs';

export const erroresInterceptor: HttpInterceptorFn = (req, next) => {
  console.log('3 errores: ida');
  return next(req).pipe(
    finalize(() => console.log('3 errores: vuelta')),
  );
};
```

`src/app/app.config.ts`

```ts
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { registroInterceptor } from './registro-interceptor';
import { authInterceptor } from './auth-interceptor';
import { erroresInterceptor } from './errores-interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withInterceptors([registroInterceptor, authInterceptor, erroresInterceptor])),
  ]
};
```

```resultado
<button>Ver pedidos</button>
<p>1 pedido, total 7200</p>
```

Al tocar Ver pedidos, la consola (F12) muestra seis líneas, en este orden: `1 registro: ida`, `2 auth: ida`, `3 errores: ida`, `3 errores: vuelta`, `2 auth: vuelta`, `1 registro: vuelta`. De ida siguen la lista; de vuelta, al revés.

### Tema 8: El error más común: cambiar la petición sin clone · Básico · 10 min

#### Explicación

Escribir `req.headers.set(...)` y pasarle `req` a `next`. Como la petición es inmutable, `set` devuelve unos encabezados nuevos que nadie usa: el original sigue igual. No hay error ni aviso; el servidor simplemente responde 401.

#### Ejemplos

```animacion
a17-sin-clone
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Parece que pone el token, pero no**

`app.config.ts` es el del tema 3; `app.ts` y `app.html`, los del tema 1.

`src/app/auth-interceptor.ts`

```ts
import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  req.headers.set('Authorization', 'Bearer espiga-123');
  return next(req);
};
```

```resultado
<button>Ver pedidos</button>
<p>Error 401</p>
```

`ng build` no da ningún error. La terminal del servidor muestra la línea sin token al final:

```salida
$ node api/servidor.mjs
API de La Espiga en http://localhost:4416
GET /api/pedidos -> 401
```

**Ejemplo 2 · Asignar una propiedad sí da error**

Si intentas cambiar la petición directamente, `ng build` se detiene, porque sus propiedades son de solo lectura.

`src/app/auth-interceptor.ts`

```ts
import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  req.url = 'http://localhost:4416/api/pedidos';
  return next(req);
};
```

```salida
$ ng build
Application bundle generation failed. [13.393 seconds]
✘ [ERROR] TS2540: Cannot assign to 'url' because it is a read-only property. [plugin angular-compiler]
    src/app/auth-interceptor.ts:4:6:
      4 │   req.url = 'http://localhost:4416/api/pedidos';
```

**Ejemplo 3 · El arreglo: clone y next con la copia**

`req.clone` crea la copia con el encabezado, y `next` recibe la copia.

`src/app/auth-interceptor.ts`

```ts
import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const conToken = req.clone({
    setHeaders: { Authorization: 'Bearer espiga-123' },
  });
  return next(conToken);
};
```

```resultado
<button>Ver pedidos</button>
<p>1 pedido, total 7200</p>
```

La terminal del servidor ahora dice `GET /api/pedidos -> 200 Bearer espiga-123`. Si un día ves un 401 con el interceptor registrado, busca una línea que cambie `req` sin guardar el resultado.
