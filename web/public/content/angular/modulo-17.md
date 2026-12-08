# Módulo 17: Interceptores funcionales

**Objetivo:** escribir funciones que revisan o cambian todas las peticiones de la aplicación en un solo lugar: agregar el token de autenticación, medir cuánto tarda cada petición y atender los errores como el 401, sabiendo en qué orden se ejecutan.

**Fuente:** documentación oficial de Angular 22 (angular.dev). Probado el 8 de diciembre de 2026 con Angular 22.3: `ng g interceptor` (lo que genera de verdad), `provideHttpClient(withInterceptors())`, un interceptor de `Authorization`, uno que mide tiempos con `finalize`, uno de errores con `catchError` y el 401, el orden de ida y vuelta de tres interceptores (con `HttpClient` y con `httpResource`), el token tomado de un servicio y el error de cambiar la petición sin `clone`. Todo contra el servidor local del capítulo 16; las salidas son las reales.

En cada ejemplo, el último paso tiene el código completo: escríbelo en tu aplicación (carpeta `src/app`, capítulo 0) y guarda; tu página debe verse igual.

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

```pasos
titulo: Ejemplo 1 · Comprobar que /api/pedidos está protegido
paso: Con el servidor encendido (`node api/servidor.mjs`), abre `http://localhost:4416/api/pedidos` en el navegador.
paso: Ves `{"mensaje":"Falta el token"}`, y la terminal del servidor dice `GET /api/pedidos -> 401`.
paso: El navegador no mandó ningún token. En este capítulo, un interceptor lo agregará a cada petición de tu aplicación.
```

### Tema 2: ng g interceptor · Básico · 10 min

#### Explicación

`ng generate interceptor` (corto: `ng g interceptor`) crea un interceptor vacío y su archivo de prueba. En Angular 22 lo crea **funcional**: una constante de tipo `HttpInterceptorFn`, no una clase. El archivo se llama `<nombre>-interceptor.ts` y la constante `<nombre>Interceptor`.

#### Ejemplos

```animacion
a17-ng-g-interceptor
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Ver antes de crear
paso: `ng g interceptor registro --dry-run` muestra `CREATE src/app/registro-interceptor.spec.ts` y `CREATE src/app/registro-interceptor.ts`.
paso: Debajo avisa `NOTE: The "--dry-run" option means no changes were made.`: no creó nada.
paso: Sin `--dry-run`, los crea. Con `--skip-tests`, solo crea el interceptor, sin el `.spec.ts`.
```

```pasos
titulo: Ejemplo 2 · La prueba que viene con él
paso: Abre `auth-interceptor.spec.ts`: dentro está `TestBed.runInInjectionContext(() => authInterceptor(req, next))`.
paso: `runInInjectionContext` deja usar `inject()` dentro del interceptor durante la prueba.
paso: La única prueba, `should be created`, solo revisa que exista. Las pruebas de verdad se escriben en el capítulo 22.
```

### Tema 3: HttpInterceptorFn y withInterceptors · Básico · 15 min

#### Explicación

**HttpInterceptorFn** es el tipo de un interceptor: una función que recibe `req`, la **petición** (HttpRequest), y `next`, que la entrega al siguiente paso del camino. Devuelve lo que devuelve `next(req)`: un Observable con la respuesta.

Para que funcione hay que registrarlo en `app.config.ts` con `provideHttpClient(withInterceptors([...]))`. Aunque en Angular 22 `HttpClient` funciona sin `provideHttpClient`, para los interceptores sí hace falta. Desde ahí pasan por él las peticiones de `HttpClient` y de `httpResource`.

#### Ejemplos

```animacion
a17-with-interceptors
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Registrar el interceptor
paso: Genera el interceptor con `ng g interceptor auth`.
paso: En `app.config.ts`: `import { provideHttpClient, withInterceptors } from '@angular/common/http';` y `import { authInterceptor } from './auth-interceptor';`.
paso: En `providers`, después de `provideRouter(routes),`: `provideHttpClient(withInterceptors([authInterceptor])),`.
paso: La aplicación funciona igual que antes: el interceptor existe, pero todavía solo hace `return next(req);`.
```

```pasos
titulo: Ejemplo 2 · Ver pasar cada petición
paso: En el interceptor, antes del `return`: `console.log('Sale', req.method, req.url);`.
paso: Abre la consola (F12) y toca Ver pedidos.
paso: La consola dice `Sale GET http://localhost:4416/api/pedidos`. Un `httpResource` también pasaría por ahí.
```

### Tema 4: Interceptor de autenticación: el encabezado Authorization · Intermedio · 15 min

#### Explicación

Un **encabezado** (header) es un dato que viaja con la petición, aparte del cuerpo. **Authorization** lleva el **token**: un texto que el servidor te dio al entrar y que prueba quién eres. Se escribe `Bearer <token>`.

La petición es **inmutable** (no se puede cambiar). Por eso el interceptor crea una copia con `req.clone({ setHeaders: { ... } })` y le entrega esa copia a `next`.

#### Ejemplos

```animacion
a17-auth
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · El token desde un servicio
paso: Crea `sesion.ts` con `@Injectable({ providedIn: 'root' }) export class Sesion { token = signal(''); }`.
paso: En el interceptor, primera línea: `const token = inject(Sesion).token();`, con `inject` de `@angular/core`.
paso: Debajo: `if (!token) { return next(req); }`: si nadie ha entrado, la petición sigue sin cambios.
paso: Al final: `` return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })); ``.
paso: En la página, un botón `(click)="sesion.token.set('espiga-123')"`. Antes de tocarlo, Ver pedidos da `Error 401`; después, `1 pedido, total 7200`.
```

```pasos
titulo: Ejemplo 2 · Enviar el token solo a tu API
paso: El token es secreto: no debe viajar a servidores de otros (por ejemplo, una API de mapas).
paso: Cambia la condición: `if (!token || !req.url.startsWith('http://localhost:4416/api')) { return next(req); }`.
paso: Las peticiones a `http://localhost:4416/api/...` llevan `Authorization`; las demás salen sin él.
```

### Tema 5: Interceptor de registro (logging) · Intermedio · 15 min

#### Explicación

Un **registro** (log) es una anotación de lo que pasó. Este interceptor anota cuánto tarda cada petición: guarda la hora con `Date.now()` antes de dejarla salir y, cuando termina, resta. **finalize** (de RxJS) ejecuta una función al terminar la petición, salga bien o mal; se agrega con `next(req).pipe(...)`.

#### Ejemplos

```animacion
a17-registro
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Avisar solo de las lentas
paso: Dentro de `finalize`, guarda el tiempo: `const ms = Date.now() - inicio;`.
paso: Debajo: `` if (ms > 1000) { console.warn(`Lenta: ${req.url} tardó ${ms} ms`); } ``.
paso: Pide `http://localhost:4416/api/productos?espera=1200`: la consola muestra en amarillo `Lenta: http://localhost:4416/api/productos?espera=1200 tardó 1213 ms`. Las rápidas no escriben nada.
```

### Tema 6: Errores centralizados: catchError y el status 401 · Intermedio · 20 min

#### Explicación

**catchError** (de RxJS) atrapa el error de una petición. Puesto en un interceptor, atiende los errores de toda la aplicación en un solo lugar. Lo típico es el **401**, que dice que la sesión no existe o venció: se avisa una vez, en vez de repetir el aviso en cada componente.

Al final, `throwError(() => error)` deja seguir el error hacia el componente, que puede mostrar su propio mensaje.

#### Ejemplos

```animacion
a17-errores
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Mostrar el aviso en la página
paso: En el servicio `Sesion`, agrega `aviso = signal('');`.
paso: En el interceptor, antes del `return`: `const sesion = inject(Sesion);`.
paso: Dentro del `if (error.status === 401)`: `sesion.aviso.set('Tu sesión venció: vuelve a entrar');`.
paso: En `app.html`: `<p>{{ sesion.aviso() }}</p>`, con `sesion = inject(Sesion);` en `app.ts`.
paso: Sin token, Ver pedidos muestra `Error 401` y debajo «Tu sesión venció: vuelve a entrar».
```

### Tema 7: El orden de los interceptores · Intermedio · 10 min

#### Explicación

Con varios interceptores, la petición pasa por ellos en el orden en que están en `withInterceptors([...])`. La respuesta vuelve en el orden contrario, como quien sale por la misma puerta por la que entró. Por eso el de registro va primero (mide todo) y el de errores, al final.

#### Ejemplos

```animacion
a17-orden
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Los tres juntos
paso: En `app.config.ts`: `provideHttpClient(withInterceptors([registroInterceptor, authInterceptor, erroresInterceptor])),`, con los tres `import`.
paso: El registro mide el tiempo completo; auth pone el token; errores ve la respuesta del servidor antes que nadie.
paso: Ver pedidos da `1 pedido, total 7200` y la consola muestra el tiempo de la petición.
```

### Tema 8: El error más común: cambiar la petición sin clone · Básico · 10 min

#### Explicación

Escribir `req.headers.set(...)` y pasarle `req` a `next`. Como la petición es inmutable, `set` devuelve unos encabezados nuevos que nadie usa: el original sigue igual. No hay error ni aviso; el servidor simplemente responde 401.

#### Ejemplos

```animacion
a17-sin-clone
```

```pasos
titulo: Cómo darte cuenta y arreglarlo
paso: **La pista:** el interceptor está registrado y aun así el servidor responde `GET /api/pedidos -> 401`, sin token al final de la línea.
paso: **Mira la petición** en la pestaña Network de F12: en sus encabezados no está `authorization`.
paso: **Busca en el interceptor** una línea que cambie `req` sin guardar el resultado: `req.headers.set(...)`.
paso: **El arreglo:** `const conToken = req.clone({ setHeaders: { Authorization: 'Bearer espiga-123' } });` y `return next(conToken);`. El servidor responde 200.
```
