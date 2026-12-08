# Módulo 16: HttpClient y httpResource

**Objetivo:** pedirle datos a un servidor y enviarle cambios (crear, actualizar y borrar productos) con `HttpClient` y con `httpResource()`, mostrar «Cargando…» mientras llegan y explicarle a la persona qué pasó cuando algo falla.

**Fuente:** documentación oficial de Angular 22 (angular.dev). Probado el 8 de diciembre de 2026 con Angular 22.3: `HttpClient` con y sin `provideHttpClient`, `withFetch()` (ya obsoleto), GET con `toSignal`, POST, PUT y DELETE contra un servidor local hecho con Node, `httpResource()` con sus signals y `reload()`, una dirección que depende de un signal, errores 500 y 404 con `HttpErrorResponse`, una dirección mal escrita y un puerto equivocado. Las salidas son las reales.

En cada ejemplo, el último paso tiene el código completo: escríbelo en tu aplicación (carpeta `src/app`, capítulo 0) y guarda; tu página debe verse igual.

## Aprende construyendo

### Tema 1: provideHttpClient y withFetch() · Básico · 10 min

#### Explicación

**HttpClient** es el servicio de Angular que habla con un **servidor** (otro programa que guarda los datos y los entrega cuando se los piden). Hasta Angular 21 había que registrarlo en `app.config.ts` con `provideHttpClient()`, y `withFetch()` le pedía usar **fetch**, la forma moderna del navegador de hacer peticiones.

En Angular 22 cambió: `HttpClient` ya viene registrado y usa fetch por defecto, así que `withFetch()` quedó **obsoleto** (deprecated): sigue funcionando, pero sobra. `provideHttpClient()` solo hace falta para configurarlo, por ejemplo con interceptores (capítulo 17).

#### Ejemplos

```animacion
a16-provide-http-client
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Reconocer un proyecto anterior a Angular 22
paso: Abre `app.config.ts` y busca `provideHttpClient(withFetch())` dentro de `providers`.
paso: En VS Code, `withFetch` aparece tachado. Al pasar el mouse dice que ya no hace falta porque fetch es lo que se usa por defecto.
paso: Puedes dejarlo o quitarlo; la aplicación funciona igual. En proyectos nuevos no lo escribas.
```

```pasos
titulo: Ejemplo 2 · Lo que hace ng update al pasar de 21 a 22
paso: Si el proyecto tenía `provideHttpClient()` sin `withFetch()`, usaba la forma antigua del navegador (XMLHttpRequest).
paso: Para no cambiarle el comportamiento, la actualización a Angular 22 le agrega `withXhr()`: `provideHttpClient(withXhr())`.
paso: `withXhr()` solo hace falta si necesitas ver el avance de una subida de archivos; si no, puedes quitarlo.
```

### Tema 2: GET con HttpClient y toSignal · Básico · 20 min

#### Explicación

Una **petición GET** pide datos sin cambiar nada. `this.http.get<Producto[]>(dirección)` devuelve un **Observable** (capítulo 12): la petición sale cuando alguien se **suscribe**. `toSignal()` hace esa suscripción por ti y guarda la respuesta en un signal que la plantilla lee como cualquier otro.

Para practicar sin internet, el servidor es un archivo de Node.js en tu computador: `api/servidor.mjs`, que responde en `http://localhost:4416`. Su código completo está en el primer paso de la animación.

#### Ejemplos

```animacion
a16-get-tosignal
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Encender el servidor de práctica
paso: En la raíz del proyecto crea la carpeta `api` y dentro el archivo `servidor.mjs` con el código del paso 1 de la animación.
paso: Abre una terminal nueva en VS Code (Terminal → New Terminal) y escribe `node api/servidor.mjs`.
paso: Dice `API de La Espiga en http://localhost:4416`. Abre esa dirección con `/api/productos` al final en el navegador: ves los tres productos en JSON.
```

```pasos
titulo: Ejemplo 2 · La lista de productos en tu página
paso: En `app.ts`, arriba de la clase: `const API = 'http://localhost:4416/api/productos';` y la `interface Producto` con `id`, `nombre` y `precio`.
paso: En la clase: `private http = inject(HttpClient);`, con `inject` de `@angular/core` y `HttpClient` de `@angular/common/http`.
paso: Debajo: `productos = toSignal(this.http.get<Producto[]>(API), { initialValue: [] });`, con `toSignal` de `@angular/core/rxjs-interop`.
paso: En `app.html`: `@for (p of productos(); track p.id) { <li>{{ p.nombre }}: {{ p.precio }}</li> }` dentro de un `<ul>`.
paso: Con el servidor encendido y `npm start`, la página muestra «Pan de bono: 2500», «Almojábana: 2200» y «Mantecada: 3000», y la terminal del servidor dice `GET /api/productos -> 200`.
```

### Tema 3: POST, PUT y DELETE · Intermedio · 20 min

#### Explicación

Además de pedir, se puede cambiar lo que guarda el servidor. Cada **método HTTP** dice qué se quiere hacer: **POST** crea algo nuevo, **PUT** reemplaza algo que ya existe y **DELETE** lo borra. En Angular son `http.post(dirección, datos)`, `http.put(dirección, datos)` y `http.delete(dirección)`.

El servidor contesta con un **status**, un número que dice cómo le fue: 200 es «bien», 201 «creado» y 204 «bien, sin contenido». Igual que el GET, ninguno sale sin `subscribe`.

#### Ejemplos

```animacion
a16-post-put-delete
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Lo que viaja de verdad en un POST
paso: Al tocar Crear, la pestaña Network de F12 muestra la petición `POST http://localhost:4416/api/productos`.
paso: En sus encabezados va `content-type: application/json`: Angular convirtió el objeto a JSON solo.
paso: El cuerpo enviado es `{"nombre":"Roscón","precio":4000}`.
paso: La respuesta tiene status 201 y el producto con su número nuevo: `{"id":4,"nombre":"Roscón","precio":4000}`.
```

```pasos
titulo: Ejemplo 2 · Olvidar el subscribe
paso: En un método: `this.http.post<Producto>(API, { nombre: 'Buñuelo', precio: 1500 });`, sin `.subscribe(...)`.
paso: Al tocar el botón no hay ningún error, pero la terminal del servidor no muestra nada: la petición nunca salió.
paso: Agrega `.subscribe()` al final y vuelve a tocar el botón: ahora aparece `POST /api/productos -> 201`.
```

```pasos
titulo: Ejemplo 3 · La lista no se actualiza sola
paso: Con la lista del tema 2 en la página, toca Crear: el servidor ya tiene el Roscón.
paso: La lista sigue mostrando tres productos: `toSignal` hizo un solo GET al abrir la página.
paso: Para ver el producto nuevo hay que volver a pedir la lista. Con `httpResource` (tema 4) basta llamar `reload()` dentro del `subscribe`.
```

### Tema 4: httpResource() · Básico · 15 min

#### Explicación

`httpResource()` pide una dirección y guarda todo lo que pasa en **signals**: `isLoading()` es true mientras espera, `error()` tiene el error si falló, `hasValue()` dice si ya hay dato y `value()` es el dato. `reload()` repite la petición. No necesita `subscribe`, `toSignal` ni `provideHttpClient`.

Sirve para **leer** datos (GET). Para crear, actualizar o borrar se sigue usando `HttpClient` (tema 3).

#### Ejemplos

```animacion
a16-http-resource
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Ver el «Cargando…» con calma
paso: El servidor de práctica acepta `?espera=1500` para tardar un segundo y medio en responder.
paso: Cambia la dirección: `productos = httpResource<Producto[]>(() => `` `${API}?espera=1500` ``);`.
paso: Al abrir la página ves «Cargando…» y luego «3 productos».
```

```pasos
titulo: Ejemplo 2 · Un botón para reintentar
paso: Dentro del bloque del error: `<button (click)="productos.reload()">Reintentar</button>`.
paso: `reload()` hace la misma petición otra vez y mientras tanto se ve «Cargando…».
paso: Apaga el servidor (Ctrl + C en su terminal), recarga la página y verás el error. Enciéndelo con `node api/servidor.mjs` y toca Reintentar: llegan los productos.
```

### Tema 5: httpResource que depende de un signal · Básico · 15 min

#### Explicación

Si la función de `httpResource` lee un signal, por ejemplo `` () => `${API}/${this.id()}` ``, Angular sabe que la dirección depende de ese signal. Cada vez que el signal cambia, se hace la petición nueva sola. Mientras llega, `hasValue()` es false y `isLoading()` es true.

#### Ejemplos

```animacion
a16-resource-signal
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Elegir el producto con botones
paso: En la clase: `id = signal(1);`.
paso: Debajo: `producto = httpResource<Producto>(() => `` `${API}/${this.id()}` ``);`.
paso: En el HTML: `<button (click)="id.set(id() + 1)">Siguiente</button>` y `@if (producto.hasValue()) { <h1>{{ producto.value().nombre }}</h1> }`.
paso: Al tocar Siguiente, la terminal del servidor muestra `GET /api/productos/2 -> 200` y la página dice «Almojábana».
```

```pasos
titulo: Ejemplo 2 · Pasarse del último producto
paso: Con tres productos, toca Siguiente hasta llegar a `id` 4.
paso: El servidor responde `GET /api/productos/4 -> 404` y el título desaparece, porque `hasValue()` es false.
paso: Agrega `@if (producto.error()) { <p>Ese producto no existe</p> }` para avisarle a la persona.
```

### Tema 6: Manejo de errores: HttpErrorResponse · Intermedio · 15 min

#### Explicación

Cuando el servidor contesta con un status de error, `HttpClient` no entrega la respuesta a `next`: llama a `error` con un **HttpErrorResponse**. Sus datos más útiles son `status` (el número), `statusText` (su nombre en inglés), `message` (una frase lista para leer) y `error` (el cuerpo que mandó el servidor).

Los status que empiezan por 4 son errores de quien pide (404: no existe; 401: falta identificarse). Los que empiezan por 5 son fallas del servidor (500).

#### Ejemplos

```animacion
a16-http-error
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un mensaje distinto para cada status
paso: Dentro de `error: (e: HttpErrorResponse) => { ... }` escribe `if (e.status === 404) { this.mensaje.set('Ese producto no existe'); }`.
paso: Debajo: `else if (e.status >= 500) { this.mensaje.set('La panadería tiene un problema, intenta más tarde'); }`.
paso: Pide `` `${API}/99` ``: la página dice «Ese producto no existe». Pide `http://localhost:4416/api/falla`: dice «La panadería tiene un problema, intenta más tarde».
```

```pasos
titulo: Ejemplo 2 · El mismo error con httpResource
paso: Con `producto = httpResource<Producto>(() => `` `${API}/99` ``);`, el error no llega a un `subscribe`: queda en `producto.error()`.
paso: En el HTML: `@if (producto.error(); as e) { <p>{{ e.message }}</p> }`.
paso: La página muestra `Http failure response for http://localhost:4416/api/productos/99: 404 Not Found`.
```

### Tema 7: El error más común: una dirección mal escrita · Básico · 10 min

#### Explicación

Una letra de más o de menos en la dirección. TypeScript no puede revisarlo, así que la aplicación compila sin errores y el problema aparece solo al abrir la página: 404 si el servidor existe pero esa dirección no, o status 0 si en ese puerto no hay ningún servidor.

#### Ejemplos

```animacion
a16-url-mal
```

```pasos
titulo: Cómo encontrar el error en tres miradas
paso: **Consola (F12).** Si dice `the server responded with a status of 404 (Not Found)`, la dirección no existe: revisa letra por letra.
paso: **Si dice `net::ERR_CONNECTION_REFUSED`**, nadie contestó: el servidor está apagado o el puerto está mal. Revisa que su terminal diga `API de La Espiga en http://localhost:4416`.
paso: **La terminal del servidor.** Si muestra `GET /api/producto -> 404`, la petición sí llegó y lo que está mal es el camino.
paso: **El arreglo que evita repetirlo:** escribe la dirección una sola vez, en `const API`, y úsala en todas las peticiones.
```
