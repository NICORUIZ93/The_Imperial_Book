# Módulo 34: Proyecto final

**Objetivo:** construir de principio a fin la tienda de la Panadería La Espiga uniendo todo el curso: componentes, maquetación responsive, signals, servicios, `httpResource` contra un JSON, rutas con carga perezosa y un guard, el formulario de pedido con Signal Forms, un interceptor, pruebas y la construcción para publicarla.

**Fuente:** lo que viste en los capítulos 4 a 33, con la documentación oficial de Angular 22 (angular.dev). Probado el 8 de diciembre de 2026 con Angular 22.3: la tienda completa se construyó con `ng build`, se recorrió con Playwright en pantalla de escritorio (1024 px) y de teléfono (375 px), y sus 12 pruebas pasan con `ng test`. Los números y mensajes son los de esas pruebas.

Cada tema agrega una parte a la misma aplicación. En cada ejemplo, el último paso tiene el código completo: escríbelo en tu proyecto y guarda; tu página debe verse igual.

## Aprende construyendo

### Tema 1: Rutas con loadComponent · Avanzado · 30 min

#### Explicación

Primero el esqueleto: las páginas vacías, las rutas y el menú. Las páginas que no se ven al abrir se cargan con **loadComponent** (capítulo 19): se descargan solo cuando alguien las visita, y así la tienda abre rápido. El menú va en `<header>` y `<nav>`, y las páginas en `<main>`, como pide el HTML semántico (capítulo 30).

#### Ejemplos

```animacion
a34-rutas
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Crear el proyecto y las páginas
paso: `ng new tienda` y, dentro de la carpeta, `ng g c inicio`, `ng g c productos`, `ng g c detalle`, `ng g c carrito-pagina`, `ng g c pedido` y `ng g c no-encontrada`.
paso: En `src/index.html`: `<html lang="es">` y `<title>Panadería La Espiga</title>`. El `lang` le dice al lector de pantalla en qué idioma leer.
paso: En `inicio/inicio.html`: `<h1>Panadería La Espiga</h1>` y `<p>Pan fresco todos los días.</p>`. En `no-encontrada/no-encontrada.html`: `<p>Esta página no existe.</p>`.
```

```pasos
titulo: Ejemplo 2 · Las rutas
paso: En `app.config.ts`: `provideRouter(routes, withComponentInputBinding())`, para leer el `:id` del detalle con `input()`.
paso: En `app.routes.ts`, las que cargan al abrir: `{ path: '', component: Inicio }` y, al final, `{ path: '**', component: NoEncontrada }`.
paso: Las demás, al visitarlas: `{ path: 'productos', loadComponent: () => import('./productos/productos').then(m => m.Productos) }`, y lo mismo para `productos/:id` (Detalle), `carrito` (CarritoPagina) y `pedido` (Pedido).
```

```pasos
titulo: Ejemplo 3 · El menú
paso: En `app.ts`: `imports: [RouterOutlet, RouterLink, RouterLinkActive]`.
paso: En `app.html`: `<header class="barra"> <span class="marca">La Espiga</span> <nav aria-label="Principal"> … </nav> </header>` y debajo `<main> <router-outlet /> </main>`.
paso: Dentro del `<nav>`: `<a routerLink="/" routerLinkActive="activo" [routerLinkActiveOptions]="{ exact: true }">Inicio</a>` y `<a routerLink="/productos" routerLinkActive="activo">Productos</a>`.
paso: `npm start`, toca Productos y luego escribe `/xyz` en la dirección: «Esta página no existe».
```

### Tema 2: Maquetación responsive con Flexbox y CSS Grid · Avanzado · 25 min

#### Explicación

La tienda debe verse bien en un teléfono y en un computador (capítulo 5). La barra usa **Flexbox**: marca a un lado, menú al otro, y con `flex-wrap` el menú baja de línea si no cabe. El catálogo usa **CSS Grid** con `repeat(auto-fill, minmax(180px, 1fr))`: tantas columnas de al menos 180 px como quepan, sin escribir una sola `@media`.

#### Ejemplos

```animacion
a34-responsive
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Colores y la barra
paso: En `src/styles.css`: `:root { --espiga: #8a4b08; --crema: #fff7ec; }` y `body { margin: 0; font-family: system-ui, sans-serif; background: var(--crema); color: #2b1a07; }`.
paso: En `app.css`: `.barra { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding: 12px 16px; background: var(--espiga); color: #fff; }`.
paso: También en `app.css`: `nav { display: flex; gap: 16px; }`, `nav a { color: #fff; }`, `.activo { font-weight: bold; text-decoration: underline; }` y `main { max-width: 960px; margin: 0 auto; padding: 16px; }`.
```

```pasos
titulo: Ejemplo 2 · La cuadrícula del catálogo
paso: En `productos/productos.css`: `.catalogo { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 16px; padding: 0; list-style: none; }`.
paso: Cada tarjeta: `.tarjeta { padding: 16px; border: 1px solid #e0c9a6; border-radius: 8px; background: #fff; }`.
paso: En la prueba con Playwright, a 1024 px de ancho quedaron 4 columnas de 228 px; a 375 px, una sola columna de 343 px.
```

### Tema 3: httpResource · Avanzado · 25 min

#### Explicación

Los productos vienen de un servidor con **httpResource** (capítulo 16). Mientras construyes, el «servidor» son archivos JSON en `public/api/`; después solo cambia la dirección. Los precios se muestran con **CurrencyPipe** y el idioma `es-CO`: `2500` sale como `$ 2.500`.

#### Ejemplos

```animacion
a34-catalogo
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Los datos
paso: En `src/app/producto.ts`: `export interface Producto { id: number; nombre: string; precio: number; }`.
paso: En `public/api/productos.json`: `[{ "id": 1, "nombre": "Pan de bono", "precio": 2500 }, { "id": 2, "nombre": "Almojábana", "precio": 2200 }, { "id": 3, "nombre": "Mantecada", "precio": 3000 }]`.
paso: Uno por producto en `public/api/productos/`: `1.json` con `{ "id": 1, "nombre": "Pan de bono", "precio": 2500 }`, y así el 2 y el 3.
paso: Van en `api/` para que ninguna carpeta se llame igual que una ruta: en nuestro servidor de prueba, una carpeta `public/productos` hizo que recargar `/productos` mostrara la carpeta en vez de la tienda.
```

```pasos
titulo: Ejemplo 2 · El idioma de los precios
paso: En `app.config.ts`: `registerLocaleData(localeEsCo);` (con `localeEsCo` desde `@angular/common/locales/es-CO`).
paso: En `providers`: `{ provide: LOCALE_ID, useValue: 'es-CO' }`.
paso: En el HTML: `{{ p.precio | currency: 'COP' : 'symbol-narrow' : '1.0-0' }}`, con `CurrencyPipe` en `imports`. Se ve `$ 2.500`.
```

```pasos
titulo: Ejemplo 3 · La lista y el detalle
paso: En `Productos`: `productos = httpResource<Producto[]>(() => '/api/productos.json');` y `imports: [RouterLink, CurrencyPipe]`.
paso: En el HTML, dentro del `@else`: `<ul class="catalogo"> @for (p of productos.value(); track p.id) { <li class="tarjeta"> <h2><a [routerLink]="['/productos', p.id]">{{ p.nombre }}</a></h2> <p>{{ p.precio | currency: 'COP' : 'symbol-narrow' : '1.0-0' }}</p> </li> } </ul>`.
paso: En `Detalle`: `id = input.required<string>();` y `producto = httpResource<Producto>(() => '/api/productos/' + this.id() + '.json');`.
paso: En su HTML: `@if (producto.error()) { <p>Ese producto no existe.</p> } @else if (producto.hasValue()) { <h1>{{ producto.value().nombre }}</h1> … }`. En `/productos/1` se ve «Pan de bono» y «Precio: $ 2.500».
```

### Tema 4: Servicios que exponen signals · Avanzado · 25 min

#### Explicación

El carrito lo usan el detalle, el menú, la página del carrito y el pedido: va en un **servicio** (capítulo 15). Guarda la lista en un signal privado y expone una versión de solo lectura; solo sus métodos la cambian. Un `effect` lo guarda en el navegador para que sobreviva a recargar.

`ng g s carrito` en Angular 22 crea la clase con `@Service()`. En proyectos existentes verás `@Injectable({ providedIn: 'root' })`: hace lo mismo.

#### Ejemplos

```animacion
a34-carrito
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · El servicio
paso: `ng g s carrito`. En la clase: `private readonly _items = signal<Producto[]>(JSON.parse(localStorage.getItem('carrito') ?? '[]'));` y `readonly items = this._items.asReadonly();`.
paso: `readonly total = computed(() => this._items().reduce((suma, p) => suma + p.precio, 0));`.
paso: En el `constructor`: `effect(() => localStorage.setItem('carrito', JSON.stringify(this._items())));`.
paso: Tres métodos: `agregar(producto: Producto) { this._items.update(lista => [...lista, producto]); }`, `quitar(id: number) { this._items.update(lista => lista.filter(p => p.id !== id)); }` y `vaciar() { this._items.set([]); }`.
```

```pasos
titulo: Ejemplo 2 · Usarlo en las páginas
paso: En `Detalle`: `carrito = inject(Carrito);` y `<button (click)="carrito.agregar(producto.value())">Agregar al carrito</button>`.
paso: En `App`: `carrito = inject(Carrito);` y en el menú `<a routerLink="/carrito" routerLinkActive="activo">Carrito ({{ carrito.items().length }})</a>`.
paso: En `CarritoPagina`: `@for (p of carrito.items(); track $index) { <p>{{ p.nombre }} · {{ p.precio | currency: 'COP' : 'symbol-narrow' : '1.0-0' }} <button (click)="carrito.quitar(p.id)">Quitar</button></p> } @empty { <p>El carrito está vacío.</p> }`.
paso: Debajo, el total con el mismo pipe y `@if (carrito.items().length > 0) { <a routerLink="/pedido">Hacer el pedido</a> }`.
paso: Agrega dos panes de bono y una mantecada: «Carrito (3)» y «Total: $ 8.000». Quita la mantecada: «Total: $ 5.000». Recarga y sigue igual.
```

### Tema 5: Guards funcionales: CanActivateFn · Avanzado · 20 min

#### Explicación

No tiene sentido abrir el pedido con el carrito vacío. Un **guard** (capítulo 19) es una función que el router consulta antes de entrar a una ruta. Un **CanActivateFn** devuelve `true` para dejar pasar, o un **UrlTree** (una dirección ya armada con `router.parseUrl`) para mandar a otra página.

#### Ejemplos

```animacion
a34-guard
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Generar y escribir el guard
paso: `ng g guard pedido --implements CanActivate` crea `pedido-guard.ts` con `export const pedidoGuard: CanActivateFn = (route, state) => { return true; };`.
paso: Cambia el cuerpo: `const carrito = inject(Carrito);` y `const router = inject(Router);`.
paso: Y la respuesta: `return carrito.items().length > 0 ? true : router.parseUrl('/carrito');`.
```

```pasos
titulo: Ejemplo 2 · Ponerlo en la ruta
paso: En `app.routes.ts`: `{ path: 'pedido', canActivate: [pedidoGuard], loadComponent: () => import('./pedido/pedido').then(m => m.Pedido) }`.
paso: Con el carrito vacío, escribe `/pedido` en la dirección: terminas en `/carrito`, con «El carrito está vacío.».
paso: Con productos en el carrito, «Hacer el pedido» sí abre `/pedido`.
```

### Tema 6: Signal Forms · Avanzado · 25 min

#### Explicación

Para terminar la compra se piden nombre y correo con **Signal Forms** (capítulo 21): `form()` une un signal con sus reglas. El botón no deja enviar mientras los datos no sirvan; al enviar, se muestra un mensaje y se vacía el carrito.

#### Ejemplos

```animacion
a34-pedido
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · El formulario
paso: En `Pedido`: `carrito = inject(Carrito);`, `modelo = signal({ nombre: '', correo: '' });` e `imports: [FormField, CurrencyPipe]`.
paso: Las reglas: `datos = form(this.modelo, (campo) => { required(campo.nombre); required(campo.correo); email(campo.correo); });`.
paso: En el HTML: `<label>Nombre <input [formField]="datos.nombre" /></label>` y `<label>Correo <input type="email" [formField]="datos.correo" /></label>`.
paso: El mensaje, solo después de salir del campo: `@if (datos.correo().invalid() && datos.correo().touched()) { <p>Escribe un correo válido</p> }`.
```

```pasos
titulo: Ejemplo 2 · Enviar
paso: `mensaje = signal('');` y `enviar() { this.mensaje.set('Gracias, ' + this.modelo().nombre + '. Tu pedido de ' + this.carrito.total() + ' va en camino.'); this.carrito.vaciar(); this.modelo.set({ nombre: '', correo: '' }); }`.
paso: El botón: `<button [disabled]="datos().invalid() || carrito.items().length === 0" (click)="enviar()">Enviar pedido</button>`.
paso: Encierra el formulario en `@if (mensaje()) { <p>{{ mensaje() }}</p> } @else { … }`.
paso: Con Ana, `ana@correo.co` y 5000 en el carrito: «Gracias, Ana. Tu pedido de 5000 va en camino.», y el menú vuelve a «Carrito (0)».
```

### Tema 7: Interceptores funcionales: HttpInterceptorFn · Avanzado · 20 min

#### Explicación

Un **interceptor** (capítulo 17) ve pasar cada petición HTTP de la aplicación. Aquí lo usamos como **registro**: cuando una petición falla, escribe en la consola el código y la dirección, sin cambiar el error. `httpResource` usa HttpClient por dentro, así que sus peticiones también pasan por el interceptor.

#### Ejemplos

```animacion
a34-interceptor
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Generar y escribir el interceptor
paso: `ng g interceptor registro` crea `registro-interceptor.ts` con `export const registroInterceptor: HttpInterceptorFn = (req, next) => { return next(req); };`.
paso: Cambia el `return` por `return next(req).pipe(tap({ error: (error) => console.error('Error HTTP', error.status, req.url) }));` (con `tap` desde `rxjs`).
paso: En `app.config.ts`: `provideHttpClient(withFetch(), withInterceptors([registroInterceptor]))`.
paso: Abre `/productos/9`: la página dice «Ese producto no existe.» y la consola muestra `Error HTTP 404 /api/productos/9.json`.
```

```pasos
titulo: Ejemplo 2 · Su prueba
paso: En `registro-interceptor.spec.ts`: `providers: [provideHttpClient(withInterceptors([registroInterceptor])), provideHttpClientTesting()]`.
paso: Espía la consola: `const espia = vi.spyOn(console, 'error').mockImplementation(() => {});`.
paso: Pide `/api/productos/9.json` con `HttpClient` y respóndela con `HttpTestingController`: `.flush('', { status: 404, statusText: 'Not Found' })`.
paso: Revisa: `expect(espia).toHaveBeenCalledWith('Error HTTP', 404, '/api/productos/9.json');`. Pasa.
```

### Tema 8: Pruebas y ng build · Avanzado · 25 min

#### Explicación

Antes de publicar: pruebas que revisan lo importante (capítulo 22) y `ng build` (capítulo 25). La tienda terminada tiene 12 pruebas en 10 archivos: el carrito, el guard, el interceptor, el formulario de pedido con Testing Library y las páginas.

#### Ejemplos

```animacion
a34-pruebas-build
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Probar el carrito y el guard
paso: En `carrito.spec.ts`: `beforeEach(() => localStorage.clear());`, para que cada prueba empiece con el carrito vacío.
paso: Agrega un pan de bono (2500) y una mantecada (3000) y revisa `expect(carrito.total()).toBe(5500);`. Después `carrito.quitar(3);` y `expect(carrito.total()).toBe(2500);`.
paso: En `pedido-guard.spec.ts`: con el carrito vacío, `expect(resultado.toString()).toBe('/carrito');`; con un producto, `expect(executeGuard(ruta, estado)).toBe(true);`.
```

```pasos
titulo: Ejemplo 2 · Probar el formulario como una persona
paso: En `pedido.spec.ts`: `const { fixture } = await render(Pedido);` y agrega un pan de bono con `TestBed.inject(Carrito).agregar(…)`.
paso: El botón empieza apagado: `expect(boton.disabled).toBe(true);`, con `boton = screen.getByRole('button', { name: 'Enviar pedido' })`.
paso: Escribe con `fireEvent.input(screen.getByRole('textbox', { name: 'Nombre' }), { target: { value: 'Ana' } });` y lo mismo en «Correo» con `ana@correo.co`.
paso: Después de `await fixture.whenStable();` el botón se enciende; al hacer clic aparece «Gracias, Ana. Tu pedido de 2500 va en camino.».
```

```pasos
titulo: Ejemplo 3 · Construir y revisar
paso: `ng test --watch=false`: `Test Files  10 passed (10)` y `Tests  12 passed (12)`.
paso: `ng build`: «Initial total» quedó en 290,82 kB (79,11 kB comprimidos).
paso: En «Lazy chunk files» aparecen `pedido` (54,30 kB, porque trae los formularios), `productos`, `carrito-pagina` y `detalle`: quien solo mira productos no descarga el formulario.
paso: Sube `dist/tienda/browser` al servidor con el respaldo a `index.html` (capítulo 25) y recarga en `/productos/1`: debe abrir.
```

### Tema 9: El error más común · Avanzado · 10 min

#### Explicación

La prueba que trae `ng new` para `App` deja de pasar cuando el menú usa `routerLink`: la prueba crea el componente sin router y Angular no encuentra **ActivatedRoute**, que es la información de la ruta actual. El error se llama **NG0201**: «no hay un proveedor para esto».

#### Ejemplos

```animacion
a34-ng0201
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Leer el error
paso: `ng test --watch=false` responde: ``NG0201: No provider found for `ActivatedRoute`. Source: DynamicTestModule.``
paso: Fallan las 2 pruebas de `app.spec.ts`: `Tests  2 failed | 10 passed (12)`.
paso: `DynamicTestModule` es el módulo que arma `TestBed` para la prueba: el que no tiene el router.
```

```pasos
titulo: Ejemplo 2 · Arreglarlo
paso: En `app.spec.ts`, dentro de `configureTestingModule`: `providers: [provideRouter([])]` (con su `import` desde `@angular/router`).
paso: La otra prueba de `ng new` busca el título que ya no existe. Cámbiala por algo que sí está: `expect(fixture.nativeElement.textContent).toContain('Carrito (0)');`.
paso: `ng test --watch=false`: `Tests  12 passed (12)`.
```
