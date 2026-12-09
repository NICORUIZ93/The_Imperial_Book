# Módulo 24: Autenticación

**Objetivo:** iniciar sesión contra un servidor que entrega un JWT, guardar la sesión en un servicio con signals, enviar el token en cada petición con un interceptor, proteger rutas con un guard y cerrar la sesión cuando el token vence.

**Fuente:** documentación oficial de Angular 22 (angular.dev). Probado el 8 de diciembre de 2026 con Angular 22.3 y Node v22.23.5: el servidor de práctica de este capítulo entregó tokens de verdad, los programas de Node se corrieron en la terminal, y cada aplicación se compiló con `ng build` y se recorrió con Playwright (clave mala, ingreso, recargar, entrar sin sesión, cerrar sesión, token vencido a los 3 segundos y el interceptor sin registrar). Lo que muestra cada resultado es lo que se vio.

Cada ejemplo trae el código completo de cada archivo: cópialo en tu aplicación (carpeta `src/app`, capítulo 0), guarda y tu página debe verse como el resultado. Los archivos `.mjs` se corren con Node en la terminal.

## Aprende construyendo

### Tema 1: Qué es un JWT · Básico · 15 min

#### Explicación

Al iniciar sesión, el servidor entrega un **token**: una credencial que la aplicación muestra en cada petición, como una manilla en un evento. El formato más usado es **JWT** (JSON Web Token): tres partes separadas por puntos, `header.payload.signature`. El **payload** trae los datos (quién es, cuándo vence) en **Base64**, una forma de escribir datos con letras: cualquiera lo puede leer con `atob`, así que nunca lleva contraseñas.

La **firma** (signature) se calcula con un secreto que solo conoce el servidor. Si alguien cambia el payload, la firma deja de coincidir y el servidor lo rechaza.

#### Ejemplos

```animacion
a24-jwt
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Leer las tres partes**

Un token real que entregó el servidor de práctica, separado y leído.

`leer-token.mjs`

```js
const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhbmFAZXNwaWdhLmNvIiwibm9tYnJlIjoiQW5hIiwiaWF0IjoxNzk2NzY0MTkyLCJleHAiOjE3OTY3Njc3OTJ9.Msik5sw1Qs6r8D6WG1LxMDYGT3Po7_idvrOD38iJDgE';
const [header, payload, firma] = token.split('.');
console.log(JSON.parse(atob(header)));
console.log(JSON.parse(atob(payload)));
console.log(firma);
```

```salida
$ node leer-token.mjs
{ alg: 'HS256', typ: 'JWT' }
{
  sub: 'ana@espiga.co',
  nombre: 'Ana',
  iat: 1796764192,
  exp: 1796767792
}
Msik5sw1Qs6r8D6WG1LxMDYGT3Po7_idvrOD38iJDgE
```

`split('.')` corta el token en sus tres partes. `atob` vuelve texto el Base64 y `JSON.parse` lo vuelve objeto. La firma no se puede «leer»: es un sello.

**Ejemplo 2 · ¿Ya venció?**

Se lee `exp`, el momento en que vence, y se compara con la hora actual.

`vence.mjs`

```js
const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhbmFAZXNwaWdhLmNvIiwibm9tYnJlIjoiQW5hIiwiaWF0IjoxNzk2NzY0MTkyLCJleHAiOjE3OTY3Njc3OTJ9.Msik5sw1Qs6r8D6WG1LxMDYGT3Po7_idvrOD38iJDgE';
const datos = JSON.parse(atob(token.split('.')[1]));
console.log(new Date(datos.exp * 1000).toISOString());
console.log(datos.exp * 1000 > Date.now() ? 'vigente' : 'vencido');
```

```salida
$ node vence.mjs
2026-12-08T22:09:52.000Z
vencido
```

`exp` está en segundos desde 1970; por 1000 da milisegundos, lo que usan `Date` y `Date.now()`. Este token venció a las 22:09:52 (hora UTC) del 8 de diciembre de 2026.

**Ejemplo 3 · Cambiar el payload no sirve**

Se arma un payload falso que vence en 2030 y se le pega la firma del token real. Necesita el servidor del tema 2 encendido.

`cambiar.mjs`

```js
const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhbmFAZXNwaWdhLmNvIiwibm9tYnJlIjoiQW5hIiwiaWF0IjoxNzk2NzY0MTkyLCJleHAiOjE3OTY3Njc3OTJ9.Msik5sw1Qs6r8D6WG1LxMDYGT3Po7_idvrOD38iJDgE';
const [header, , firma] = token.split('.');
const falso = btoa(JSON.stringify({ sub: 'ana@espiga.co', nombre: 'Ana', iat: 1796764192, exp: 1896767792 }));
const respuesta = await fetch('http://127.0.0.1:4420/api/pedidos', { headers: { Authorization: `Bearer ${header}.${falso}.${firma}` } });
console.log(respuesta.status, await respuesta.json());
```

```salida
$ node cambiar.mjs
401 { mensaje: 'Token inválido o vencido' }
```

El servidor vuelve a calcular la firma con su secreto: con el payload nuevo da otra, no coincide, y responde 401.

### Tema 2: Login contra un servidor local · Intermedio · 25 min

#### Explicación

Para practicar sin internet, un **servidor local** hecho con Node hace de backend. En `POST /api/login` revisa correo y clave: si están bien, responde con un token; si no, con **401** (no autorizado). En `GET /api/pedidos` solo responde si la petición trae un token válido. La aplicación (puerto 4200) y la API (puerto 4420) son orígenes distintos, por eso el servidor responde con `Access-Control-Allow-Origin` (**CORS**).

#### Ejemplos

```animacion
a24-login
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Encender el servidor**

Crea la carpeta `api` en la raíz del proyecto (al lado de `src`) y guarda ahí este archivo.

`api/servidor.mjs`

```js
// Servidor de práctica: entrega un JWT al iniciar sesión y protege /api/pedidos.
import http from 'node:http';
import crypto from 'node:crypto';

const SECRETO = 'solo-para-practicar';
const DURACION = Number(process.env.DURACION ?? 3600); // segundos que dura el token
const PUERTO = Number(process.env.PUERTO ?? 4420);

const base64url = (texto) => Buffer.from(texto).toString('base64url');
const firmar = (datos) => crypto.createHmac('sha256', SECRETO).update(datos).digest('base64url');

function crearToken(usuario) {
  const header = base64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const ahora = Math.floor(Date.now() / 1000);
  const payload = base64url(JSON.stringify({ sub: usuario.correo, nombre: usuario.nombre, iat: ahora, exp: ahora + DURACION }));
  return `${header}.${payload}.${firmar(`${header}.${payload}`)}`;
}

function tokenValido(token) {
  const [header, payload, firma] = token.split('.');
  if (!firma || firmar(`${header}.${payload}`) !== firma) return false;
  const datos = JSON.parse(Buffer.from(payload, 'base64url').toString());
  return datos.exp > Date.now() / 1000;
}

function responder(res, estado, cuerpo) {
  res.writeHead(estado, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  });
  res.end(JSON.stringify(cuerpo));
}

http.createServer((req, res) => {
  if (req.method === 'OPTIONS') return responder(res, 204, {});
  if (req.method === 'POST' && req.url === '/api/login') {
    let cuerpo = '';
    req.on('data', (parte) => (cuerpo += parte));
    req.on('end', () => {
      const { correo, clave } = JSON.parse(cuerpo || '{}');
      if (correo === 'ana@espiga.co' && clave === 'pandebono') {
        return responder(res, 200, { token: crearToken({ correo, nombre: 'Ana' }) });
      }
      responder(res, 401, { mensaje: 'Correo o clave incorrectos' });
    });
    return;
  }
  if (req.method === 'GET' && req.url === '/api/pedidos') {
    const token = (req.headers.authorization ?? '').replace('Bearer ', '');
    if (!tokenValido(token)) return responder(res, 401, { mensaje: 'Token inválido o vencido' });
    return responder(res, 200, [{ id: 1, producto: 'Pan de bono', cantidad: 6 }, { id: 2, producto: 'Mantecada', cantidad: 2 }]);
  }
  responder(res, 404, { mensaje: 'No existe' });
}).listen(PUERTO, '127.0.0.1', () => console.log(`API en http://127.0.0.1:${PUERTO} (el token dura ${DURACION} s)`));
```

En una terminal aparte, desde la carpeta del proyecto:

```salida
$ node api/servidor.mjs
API en http://127.0.0.1:4420 (el token dura 3600 s)
```

Déjala abierta mientras practicas. La única cuenta que existe es `ana@espiga.co` con la clave `pandebono`.

**Ejemplo 2 · Probar el login desde la terminal**

Antes de Angular, un programa de Node que pide el login con una clave mala y con la buena.

`probar-login.mjs`

```js
async function entrar(clave) {
  const respuesta = await fetch('http://127.0.0.1:4420/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ correo: 'ana@espiga.co', clave }),
  });
  console.log(respuesta.status, await respuesta.json());
}

await entrar('otra');
await entrar('pandebono');
```

```salida
$ node probar-login.mjs
401 { mensaje: 'Correo o clave incorrectos' }
200 {
  token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhbmFAZXNwaWdhLmNvIiwibm9tYnJlIjoiQW5hIiwiaWF0IjoxNzk2Nzg1ODAyLCJleHAiOjE3OTY3ODk0MDJ9.RW-10R9fcNUEzIoj0PZtuh13iHSAtC4pJsGR1tDbn3U'
}
```

Con la clave mala llega 401 y un mensaje; con la buena, 200 y el token. Tu token será distinto: lleva la hora en que lo pediste.

**Ejemplo 3 · El login desde Angular**

Dos botones envían el POST con `HttpClient`: uno con la clave buena y otro con una mala.

`src/app/app.config.ts`

```ts
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(),
  ],
};
```

`src/app/app.ts`

```ts
import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  private http = inject(HttpClient);
  mensaje = signal('Sin sesión');

  async entrar(clave: string) {
    try {
      const respuesta = await firstValueFrom(
        this.http.post<{ token: string }>('http://127.0.0.1:4420/api/login', { correo: 'ana@espiga.co', clave }),
      );
      this.mensaje.set('Token recibido: ' + respuesta.token.slice(0, 20) + '…');
    } catch {
      this.mensaje.set('Correo o clave incorrectos');
    }
  }
}
```

`src/app/app.html`

```html
<button (click)="entrar('pandebono')">Entrar</button>
<button (click)="entrar('otra')">Clave mala</button>
<p>{{ mensaje() }}</p>
```

Después de tocar «Entrar»:

```resultado
<button>Entrar</button>
<button>Clave mala</button>
<p>Token recibido: eyJhbGciOiJIUzI1NiIs…</p>
```

`firstValueFrom` convierte la respuesta en una Promise para usar `await`. Con «Clave mala», el 401 hace saltar al `catch` y la página dice «Correo o clave incorrectos».

### Tema 3: Guardar la sesión en un servicio con signals · Intermedio · 20 min

#### Explicación

La **sesión** es el token y lo que se sabe del usuario. Va en un servicio, `Sesion`, para que toda la aplicación la comparta. `token` es un `signal` y `usuario` un `computed` que lee el payload. ¿Dónde guardar el token? En **memoria** (solo el signal) se pierde al recargar. En **localStorage** sobrevive, pero un ataque **XSS** (un script ajeno que logra correr en tu página) puede leerlo y robar la sesión.

#### Ejemplos

```animacion
a24-sesion
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · La sesión en memoria**

Un servicio guarda el token; la página saluda a quien ingresó.

`src/app/app.config.ts` queda igual que en el ejemplo 3 del tema 2.

`src/app/sesion.ts`

```ts
import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

export const API = 'http://127.0.0.1:4420';

export interface DatosToken {
  sub: string;
  nombre: string;
  iat: number;
  exp: number;
}

export function leerPayload(token: string): DatosToken {
  const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
  return JSON.parse(atob(payload));
}

@Injectable({ providedIn: 'root' })
export class Sesion {
  private http = inject(HttpClient);

  readonly token = signal<string | null>(null);
  readonly usuario = computed(() => {
    const t = this.token();
    return t ? leerPayload(t) : null;
  });

  async iniciar(correo: string, clave: string) {
    const respuesta = await firstValueFrom(
      this.http.post<{ token: string }>(`${API}/api/login`, { correo, clave }),
    );
    this.token.set(respuesta.token);
  }

  cerrar() {
    this.token.set(null);
  }
}
```

`src/app/app.ts`

```ts
import { Component, inject } from '@angular/core';
import { Sesion } from './sesion';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  sesion = inject(Sesion);

  entrar() {
    this.sesion.iniciar('ana@espiga.co', 'pandebono');
  }
}
```

`src/app/app.html`

```html
@if (sesion.usuario(); as u) {
  <p>Hola, {{ u.nombre }} ({{ u.sub }})</p>
  <button (click)="sesion.cerrar()">Salir</button>
} @else {
  <p>No has ingresado</p>
  <button (click)="entrar()">Entrar como Ana</button>
}
```

Después de tocar «Entrar como Ana»:

```resultado
<p>Hola, Ana (ana@espiga.co)</p>
<button>Salir</button>
```

`usuario` se recalcula solo cuando cambia `token`. Pero si recargas la página (F5), vuelve a decir «No has ingresado»: el signal vive en memoria y se borra.

**Ejemplo 2 · La sesión en localStorage**

Tres líneas del servicio cambian: el token se lee, se guarda y se borra en `localStorage`.

`src/app/sesion.ts`

```ts
import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

export const API = 'http://127.0.0.1:4420';

export interface DatosToken {
  sub: string;
  nombre: string;
  iat: number;
  exp: number;
}

export function leerPayload(token: string): DatosToken {
  const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
  return JSON.parse(atob(payload));
}

@Injectable({ providedIn: 'root' })
export class Sesion {
  private http = inject(HttpClient);

  readonly token = signal<string | null>(localStorage.getItem('token'));
  readonly usuario = computed(() => {
    const t = this.token();
    return t ? leerPayload(t) : null;
  });

  async iniciar(correo: string, clave: string) {
    const respuesta = await firstValueFrom(
      this.http.post<{ token: string }>(`${API}/api/login`, { correo, clave }),
    );
    this.token.set(respuesta.token);
    localStorage.setItem('token', respuesta.token);
  }

  cerrar() {
    this.token.set(null);
    localStorage.removeItem('token');
  }
}
```

`src/app/app.ts` queda igual que en el ejemplo 1.

`src/app/app.html` queda igual que en el ejemplo 1.

Después de tocar «Entrar como Ana» y recargar la página:

```resultado
<p>Hola, Ana (ana@espiga.co)</p>
<button>Salir</button>
```

Al abrir, el signal empieza con lo que haya en `localStorage`. Lo ves en las herramientas del navegador (F12), pestaña Application, Local Storage: ahí está `token`. Para bajar el riesgo de XSS, no uses `[innerHTML]` con texto de usuarios.

### Tema 4: Interceptor que agrega Authorization: Bearer · Intermedio · 20 min

#### Explicación

Un **interceptor** es una función por la que pasa cada petición HTTP antes de salir, como un portero. Uno de tipo **HttpInterceptorFn** recibe la petición (`req`) y `next`, que la deja seguir. Las peticiones no se cambian: se copian con `clone` y se les agrega el encabezado **Authorization: Bearer** seguido del token. Se registra en `app.config.ts` con `withInterceptors`.

#### Ejemplos

```animacion
a24-interceptor
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Pedir los pedidos sin interceptor**

Al ejemplo 2 del tema 3 se le agrega un botón que pide `/api/pedidos`.

`src/app/app.config.ts` sigue como en el ejemplo 3 del tema 2.

`src/app/sesion.ts` queda igual que en el ejemplo 2 del tema 3.

`src/app/app.ts`

```ts
import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { API, Sesion } from './sesion';

interface Pedido {
  id: number;
  producto: string;
  cantidad: number;
}

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  sesion = inject(Sesion);
  private http = inject(HttpClient);
  pedidos = signal<Pedido[]>([]);
  mensaje = signal('');

  entrar() {
    this.sesion.iniciar('ana@espiga.co', 'pandebono');
  }

  async verPedidos() {
    try {
      this.pedidos.set(await firstValueFrom(this.http.get<Pedido[]>(`${API}/api/pedidos`)));
      this.mensaje.set('');
    } catch {
      this.mensaje.set('El servidor no te dejó ver los pedidos');
    }
  }
}
```

`src/app/app.html`

```html
@if (sesion.usuario(); as u) {
  <p>Hola, {{ u.nombre }} ({{ u.sub }})</p>
  <button (click)="verPedidos()">Ver pedidos</button>
} @else {
  <p>No has ingresado</p>
  <button (click)="entrar()">Entrar como Ana</button>
}
<ul>
  @for (p of pedidos(); track p.id) {
    <li>{{ p.producto }} x {{ p.cantidad }}</li>
  }
</ul>
<p>{{ mensaje() }}</p>
```

Después de tocar «Entrar como Ana» y «Ver pedidos»:

```resultado
<p>Hola, Ana (ana@espiga.co)</p>
<button>Ver pedidos</button>
<p>El servidor no te dejó ver los pedidos</p>
```

Hay sesión, pero la petición salió sin token: el servidor respondió 401. Nadie le puso el encabezado `Authorization`.

**Ejemplo 2 · El interceptor pone el token**

Un archivo nuevo con el interceptor, y `app.config.ts` lo registra.

`src/app/auth.interceptor.ts`

```ts
import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Sesion } from './sesion';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(Sesion).token();
  if (!token) {
    return next(req);
  }
  return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};
```

`src/app/app.config.ts`

```ts
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { authInterceptor } from './auth.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(withInterceptors([authInterceptor])),
  ],
};
```

`src/app/sesion.ts` sigue como en el ejemplo 2 del tema 3.

`src/app/app.ts` queda igual que en el ejemplo 1.

`src/app/app.html` queda igual que en el ejemplo 1.

Después de tocar «Ver pedidos»:

```resultado
<p>Hola, Ana (ana@espiga.co)</p>
<button>Ver pedidos</button>
<ul>
  <li>Pan de bono x 6</li>
  <li>Mantecada x 2</li>
</ul>
```

`app.ts` no cambió: el interceptor agregó el token. Sin token (antes de ingresar) entra por `if (!token)` y deja pasar la petición tal cual, por eso el login sale sin `Authorization`. En F12, pestaña Network, la petición `pedidos` muestra `Authorization: Bearer eyJhbGciOi…`.

### Tema 5: Guard que protege rutas · Intermedio · 15 min

#### Explicación

Un **guard** decide si se puede entrar a una ruta. `sesionGuard` es un **CanActivateFn**: si hay una sesión vigente devuelve `true`; si no, borra lo que quede de la sesión y devuelve un **UrlTree** hacia `/login`, que es la orden de ir a otra página. Se pone en la ruta con `canActivate`. El guard solo esconde páginas: los datos los protege el servidor, que revisa el token en cada petición.

#### Ejemplos

```animacion
a24-guard
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · La aplicación con dos páginas y un guard**

Ahora sí, una página de ingreso (`/login`) y una de pedidos (`/pedidos`) protegida. Son nueve archivos; los que ya conoces cambian poco.

`src/app/sesion.ts`

```ts
import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

export const API = 'http://127.0.0.1:4420';

export interface DatosToken {
  sub: string;
  nombre: string;
  iat: number;
  exp: number;
}

export function leerPayload(token: string): DatosToken {
  const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
  return JSON.parse(atob(payload));
}

@Injectable({ providedIn: 'root' })
export class Sesion {
  private http = inject(HttpClient);

  readonly token = signal<string | null>(localStorage.getItem('token'));
  readonly usuario = computed(() => {
    const t = this.token();
    return t ? leerPayload(t) : null;
  });

  vigente(): boolean {
    const u = this.usuario();
    return u !== null && u.exp * 1000 > Date.now();
  }

  async iniciar(correo: string, clave: string) {
    const respuesta = await firstValueFrom(
      this.http.post<{ token: string }>(`${API}/api/login`, { correo, clave }),
    );
    this.token.set(respuesta.token);
    localStorage.setItem('token', respuesta.token);
  }

  cerrar() {
    this.token.set(null);
    localStorage.removeItem('token');
  }
}
```

`src/app/sesion.guard.ts`

```ts
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Sesion } from './sesion';

export const sesionGuard: CanActivateFn = () => {
  const sesion = inject(Sesion);
  if (sesion.vigente()) {
    return true;
  }
  sesion.cerrar();
  return inject(Router).createUrlTree(['/login']);
};
```

`src/app/login.ts`

```ts
import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { form, FormField, required } from '@angular/forms/signals';
import { Sesion } from './sesion';

@Component({
  selector: 'app-login',
  imports: [FormField],
  template: `
<h1>Ingresar</h1>
<input [formField]="ingreso.correo" />
<input type="password" [formField]="ingreso.clave" />
<button (click)="entrar()" [disabled]="ingreso().invalid()">Entrar</button>
<p>{{ mensaje() }}</p>
`,
})
export class Login {
  private sesion = inject(Sesion);
  private router = inject(Router);
  modelo = signal({ correo: '', clave: '' });
  ingreso = form(this.modelo, (c) => { required(c.correo); required(c.clave); });
  mensaje = signal('');

  async entrar() {
    try {
      await this.sesion.iniciar(this.modelo().correo, this.modelo().clave);
      this.router.navigate(['/pedidos']);
    } catch {
      this.mensaje.set('Correo o clave incorrectos');
    }
  }
}
```

`src/app/pedidos.ts`

```ts
import { Component, inject } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { API, Sesion } from './sesion';

interface Pedido {
  id: number;
  producto: string;
  cantidad: number;
}

@Component({
  selector: 'app-pedidos',
  template: `
<h1>Mis pedidos</h1>
<p>Hola, {{ sesion.usuario()?.nombre }}</p>
@if (pedidos.hasValue()) {
  <ul>
    @for (p of pedidos.value(); track p.id) {
      <li>{{ p.producto }} x {{ p.cantidad }}</li>
    }
  </ul>
}
<button (click)="pedidos.reload()">Actualizar</button>
`,
})
export class Pedidos {
  sesion = inject(Sesion);
  pedidos = httpResource<Pedido[]>(() => `${API}/api/pedidos`);
}
```

`src/app/app.routes.ts`

```ts
import { Routes } from '@angular/router';
import { Login } from './login';
import { Pedidos } from './pedidos';
import { sesionGuard } from './sesion.guard';

export const routes: Routes = [
  { path: 'login', component: Login },
  { path: 'pedidos', component: Pedidos, canActivate: [sesionGuard] },
  { path: '', redirectTo: 'pedidos', pathMatch: 'full' },
];
```

`src/app/app.config.ts`

```ts
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { routes } from './app.routes';
import { authInterceptor } from './auth.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor])),
  ],
};
```

`src/app/app.ts`

```ts
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
})
export class App {}
```

`src/app/app.html`

```html
<router-outlet />
```

`src/app/auth.interceptor.ts` queda igual que en el ejemplo 2 del tema 4.

Sin haber ingresado (o después de borrar `token` en F12, Application, Local Storage), abre `localhost:4200/pedidos`:

```resultado
<h1>Ingresar</h1>
<input value="">
<input type="password" value="">
<button>Entrar</button>
```

La barra termina en `/login`: `vigente()` dio `false` y el guard devolvió el `UrlTree`. Abrir `localhost:4200/` lleva al mismo sitio, porque la ruta vacía redirige a `pedidos`.

**Ejemplo 2 · Con sesión, el guard deja pasar**

Todos los archivos quedan igual que en el ejemplo 1. En `/login`, escribe `ana@espiga.co` y `pandebono` y toca «Entrar»:

```resultado
<h1>Mis pedidos</h1>
<p>Hola, Ana</p>
<ul>
  <li>Pan de bono x 6</li>
  <li>Mantecada x 2</li>
</ul>
<button>Actualizar</button>
```

Ahora `vigente()` da `true` y `/pedidos` se abre. Los pedidos llegan porque el interceptor puso el token.

### Tema 6: Cerrar sesión y manejar 401 / token vencido · Intermedio · 20 min

#### Explicación

**Cerrar sesión** es olvidar el token: borrarlo del signal y de `localStorage`, y volver a `/login`. Si el token vence con la página abierta, el guard no se entera; quien avisa es el servidor, que responde **401**. El interceptor atrapa esa respuesta con `catchError` de RxJS, cierra la sesión y lleva a `/login`.

#### Ejemplos

```animacion
a24-cerrar-401
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Un botón para cerrar sesión**

Solo cambia `pedidos.ts`: un botón y el método `salir()`. Los demás archivos quedan igual que en el ejemplo 1 del tema 5.

`src/app/pedidos.ts`

```ts
import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { httpResource } from '@angular/common/http';
import { API, Sesion } from './sesion';

interface Pedido {
  id: number;
  producto: string;
  cantidad: number;
}

@Component({
  selector: 'app-pedidos',
  template: `
<h1>Mis pedidos</h1>
<p>Hola, {{ sesion.usuario()?.nombre }}</p>
@if (pedidos.hasValue()) {
  <ul>
    @for (p of pedidos.value(); track p.id) {
      <li>{{ p.producto }} x {{ p.cantidad }}</li>
    }
  </ul>
}
<button (click)="pedidos.reload()">Actualizar</button>
<button (click)="salir()">Cerrar sesión</button>
`,
})
export class Pedidos {
  sesion = inject(Sesion);
  private router = inject(Router);
  pedidos = httpResource<Pedido[]>(() => `${API}/api/pedidos`);

  salir() {
    this.sesion.cerrar();
    this.router.navigate(['/login']);
  }
}
```

Después de ingresar y tocar «Cerrar sesión»:

```resultado
<h1>Ingresar</h1>
<input value="">
<input type="password" value="">
<button>Entrar</button>
```

`cerrar()` borra el token del signal y de `localStorage`. Si ahora abres `/pedidos`, el guard te devuelve a `/login`.

**Ejemplo 2 · El interceptor atrapa el 401**

Solo cambia `auth.interceptor.ts`. `src/app/pedidos.ts` queda igual que en el ejemplo 1; los demás, como en el ejemplo 1 del tema 5.

`src/app/auth.interceptor.ts`

```ts
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { Sesion } from './sesion';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const sesion = inject(Sesion);
  const router = inject(Router);
  const token = sesion.token();
  const pedido = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;
  return next(pedido).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && token) {
        sesion.cerrar();
        router.navigate(['/login']);
      }
      return throwError(() => error);
    }),
  );
};
```

Para no esperar una hora, enciende el servidor con un token de 3 segundos:

```salida
$ DURACION=3 node api/servidor.mjs
API en http://127.0.0.1:4420 (el token dura 3 s)
```

(En Windows PowerShell: `$env:DURACION=3; node api/servidor.mjs`.) Ingresa, espera 4 segundos y toca «Actualizar»:

```resultado
<h1>Ingresar</h1>
<input value="">
<input type="password" value="">
<button>Entrar</button>
```

La consola (F12) muestra `Failed to load resource: the server responded with a status of 401 (Unauthorized)`, y el interceptor te llevó a `/login`. Si en vez de tocar «Actualizar» recargas la página, actúa el guard: `vigente()` da `false`.

### Tema 7: El error más común: no registrar el interceptor · Básico · 10 min

#### Explicación

Escribir el interceptor no basta: si `app.config.ts` tiene `provideHttpClient()` sin `withInterceptors([authInterceptor])`, nadie lo usa. El ingreso funciona, pero las peticiones protegidas salen sin `Authorization` y el servidor responde 401. `ng build` no avisa nada, porque no hay ningún error de código.

#### Ejemplos

```animacion
a24-sin-interceptor
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · El error**

La aplicación del tema 6 con `app.config.ts` sin `withInterceptors`. Los demás archivos quedan igual que en el ejemplo 2 del tema 6.

`src/app/app.config.ts`

```ts
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(),
  ],
};
```

`ng build` termina sin errores. Después de ingresar con `ana@espiga.co` y `pandebono`:

```resultado
<h1>Mis pedidos</h1>
<p>Hola, Ana</p>
<button>Actualizar</button>
<button>Cerrar sesión</button>
```

Dice «Hola, Ana» (eso sale del token guardado), pero no hay lista. En F12, la consola dice `Failed to load resource: the server responded with a status of 401 (Unauthorized)` y, en la pestaña Network, la petición `pedidos` no lleva `Authorization`.

**Ejemplo 2 · El arreglo**

`app.config.ts` vuelve a registrar el interceptor.

`src/app/app.config.ts`

```ts
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { routes } from './app.routes';
import { authInterceptor } from './auth.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor])),
  ],
};
```

Después de ingresar:

```resultado
<h1>Mis pedidos</h1>
<p>Hola, Ana</p>
<ul>
  <li>Pan de bono x 6</li>
  <li>Mantecada x 2</li>
</ul>
<button>Actualizar</button>
<button>Cerrar sesión</button>
```

Si una petición protegida sale sin `Authorization`, revisa primero `withInterceptors` en `app.config.ts`.
