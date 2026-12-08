# Módulo 24: Autenticación

**Objetivo:** iniciar sesión contra un servidor que entrega un JWT, guardar la sesión en un servicio con signals, enviar el token en cada petición con un interceptor, proteger rutas con un guard y cerrar la sesión cuando el token vence.

**Fuente:** documentación oficial de Angular 22 (angular.dev). Probado el 8 de diciembre de 2026 con Angular 22.3 y Node v22.23.5: el servidor de práctica de este capítulo entregó tokens de verdad, y la aplicación se compiló con `ng build` y se recorrió con Playwright (clave mala, ingreso, recargar, cerrar sesión, token alterado, token vencido a los 3 segundos y el interceptor sin registrar).

En cada ejemplo, el último paso tiene el código completo: escríbelo en tu aplicación (carpeta `src/app`, capítulo 0) y guarda; tu página debe verse igual.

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

```pasos
titulo: Ejemplo 1 · Cambiar el payload no sirve
paso: Con el servidor del tema 2 encendido, arma un payload falso con otra fecha de vencimiento: `btoa(JSON.stringify({ sub: 'ana@espiga.co', nombre: 'Ana', iat: 1796764192, exp: 1896767792 }))`.
paso: Únelo con el header y la firma del token real: `` `${header}.${falso}.${firma}` ``.
paso: Pide `/api/pedidos` con ese token: el servidor responde `401 { mensaje: 'Token inválido o vencido' }`. La firma no coincide con el payload nuevo.
```

```pasos
titulo: Ejemplo 2 · ¿Ya venció?
paso: `exp * 1000` es el momento del vencimiento en milisegundos; `Date.now()` es el momento actual.
paso: `datos.exp * 1000 > Date.now()` es `true` mientras el token sirve.
paso: Este token vencía a las `22:09:52` (hora UTC) del 8 de diciembre de 2026. Después, el servidor ya no lo acepta.
```

### Tema 2: Login contra un servidor local · Intermedio · 25 min

#### Explicación

Para practicar sin internet, un **servidor local** hecho con Node hace de backend. En `POST /api/login` revisa correo y clave: si están bien, responde con un token; si no, con **401** (no autorizado). En `GET /api/pedidos` solo responde si la petición trae un token válido. La aplicación (puerto 4200) y la API (puerto 4420) son orígenes distintos, por eso el servidor responde con `Access-Control-Allow-Origin` (**CORS**).

#### Ejemplos

```animacion
a24-login
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Encender el servidor
paso: Crea la carpeta `api` en la raíz del proyecto (al lado de `src`) y guarda ahí `servidor.mjs`.
paso: En una terminal aparte: `node api/servidor.mjs`.
paso: Dice `API en http://127.0.0.1:4420 (el token dura 3600 s)`. Déjala abierta mientras practicas.
```

```pasos
titulo: Ejemplo 2 · Las piezas de Angular
paso: `app.html` queda solo con `<router-outlet />`.
paso: En `app.config.ts`, agrega `provideHttpClient()`: `HttpClient` es el que envía el POST.
paso: Ingresa con `ana@espiga.co` y `pandebono`: la aplicación va a `/pedidos`.
```

### Tema 3: Guardar la sesión en un servicio con signals · Intermedio · 20 min

#### Explicación

La **sesión** es el token y lo que se sabe del usuario. Va en un servicio, `Sesion`, para que toda la aplicación la comparta. `token` es un `signal` y `usuario` un `computed` que lee el payload. ¿Dónde guardar el token? En **memoria** (solo el signal) se pierde al recargar. En **localStorage** sobrevive, pero un ataque **XSS** (un script ajeno que logra correr en tu página) puede leerlo y robar la sesión.

#### Ejemplos

```animacion
a24-sesion
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Comprobar la diferencia
paso: Con `signal<string | null>(null)` (solo memoria), ingresa y recarga la página: vuelves a `/login`.
paso: Con `signal<string | null>(localStorage.getItem('token'))`, ingresa y recarga: sigues en `/pedidos`.
paso: En las herramientas del navegador (F12), pestaña Application, Local Storage: ahí está `token`.
```

```pasos
titulo: Ejemplo 2 · Bajar el riesgo
paso: Angular escapa lo que muestras con `{{ }}`, y eso ya evita la mayoría de los XSS.
paso: No uses `[innerHTML]` con texto que venga de usuarios.
paso: En proyectos con datos sensibles, el backend suele guardar la sesión en una cookie `HttpOnly`, que JavaScript no puede leer.
```

### Tema 4: Interceptor que agrega Authorization: Bearer · Intermedio · 20 min

#### Explicación

Un **interceptor** es una función por la que pasa cada petición HTTP antes de salir, como un portero. Uno de tipo **HttpInterceptorFn** recibe la petición (`req`) y `next`, que la deja seguir. Las peticiones no se cambian: se copian con `clone` y se les agrega el encabezado **Authorization: Bearer** seguido del token. Se registra en `app.config.ts` con `withInterceptors`.

#### Ejemplos

```animacion
a24-interceptor
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Ver el encabezado
paso: Ingresa y abre las herramientas del navegador (F12), pestaña Network (Red).
paso: Toca la petición `pedidos`.
paso: En Request Headers aparece `Authorization: Bearer eyJhbGciOi…`. El componente nunca escribió eso: lo puso el interceptor.
```

```pasos
titulo: Ejemplo 2 · El login no lleva token
paso: Antes de ingresar, `token()` es `null`.
paso: El interceptor entra por `if (!token)` y deja pasar la petición tal cual con `next(req)`.
paso: Así el POST a `/api/login` sale sin `Authorization`, como debe ser.
```

### Tema 5: Guard que protege rutas · Intermedio · 15 min

#### Explicación

Un **guard** decide si se puede entrar a una ruta. `sesionGuard` es un **CanActivateFn**: si hay una sesión vigente devuelve `true`; si no, borra lo que quede de la sesión y devuelve un **UrlTree** hacia `/login`, que es la orden de ir a otra página. Se pone en la ruta con `canActivate`.

#### Ejemplos

```animacion
a24-guard
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Entrar por la puerta de atrás
paso: Sin haber ingresado, escribe en la barra `localhost:4200/pedidos`.
paso: La página termina en `/login`.
paso: Abre `localhost:4200/`: la ruta vacía lleva a `pedidos`, y el guard te manda a `/login`.
```

```pasos
titulo: Ejemplo 2 · El guard no reemplaza al servidor
paso: El guard solo esconde páginas en el navegador; alguien podría saltárselo cambiando el código.
paso: Lo que de verdad protege los datos es el servidor, que revisa el token en cada petición.
paso: Por eso el servidor de práctica responde 401 a `/api/pedidos` sin un token válido, haya guard o no.
```

### Tema 6: Cerrar sesión y manejar 401 / token vencido · Intermedio · 20 min

#### Explicación

**Cerrar sesión** es olvidar el token: borrarlo del signal y de `localStorage`, y volver a `/login`. Si el token vence con la página abierta, el guard no se entera; quien avisa es el servidor, que responde **401**. El interceptor atrapa esa respuesta con `catchError` de RxJS, cierra la sesión y lleva a `/login`.

#### Ejemplos

```animacion
a24-cerrar-401
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Probar el vencimiento sin esperar una hora
paso: Detén el servidor y enciéndelo con un token de 3 segundos: `DURACION=3 node api/servidor.mjs` (en Windows PowerShell: `$env:DURACION=3; node api/servidor.mjs`).
paso: Ingresa y espera 4 segundos.
paso: Toca Actualizar: la consola muestra el 401 y la página vuelve a `/login`.
```

```pasos
titulo: Ejemplo 2 · Recargar con el token vencido
paso: Con el mismo token de 3 segundos, ingresa y espera 4 segundos.
paso: Recarga la página.
paso: Esta vez actúa el guard: `vigente()` da `false`, borra el token de `localStorage` y te lleva a `/login`.
```

### Tema 7: El error más común: no registrar el interceptor · Básico · 10 min

#### Explicación

Escribir el interceptor no basta: si `app.config.ts` tiene `provideHttpClient()` sin `withInterceptors([authInterceptor])`, nadie lo usa. El ingreso funciona, pero las peticiones protegidas salen sin `Authorization` y el servidor responde 401. `ng build` no avisa nada, porque no hay ningún error de código.

#### Ejemplos

```animacion
a24-sin-interceptor
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Encontrarlo en Network
paso: Con el error, ingresa y abre la pestaña Network (F12).
paso: La petición `pedidos` tiene código 401 y en Request Headers no aparece `Authorization`.
paso: Si el encabezado falta, revisa primero `withInterceptors` en `app.config.ts`.
```
