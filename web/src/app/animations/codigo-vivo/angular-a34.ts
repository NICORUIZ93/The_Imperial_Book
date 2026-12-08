import { CONSOLA, LiveCodeConfig, LiveFile } from './codigo-vivo-model';

// Capítulo 34 de Angular: proyecto final, la tienda completa de la Panadería La Espiga.
// Probado con Angular 22.3.2 (8 dic 2026): la tienda del módulo 20 ampliada con diseño
// responsive (Grid), precios con CurrencyPipe en es-CO, un guard funcional para /pedido, un
// interceptor que registra los errores HTTP y los datos en public/api. Se recorrió con
// Playwright a 1024 y a 375 px de ancho (4 y 1 columnas), sus 12 pruebas pasan con ng test y
// ng build la construye; los números y mensajes son los de esas pruebas.

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });
const poner = (text: string, valor: number) => ({ kind: 'boton' as const, text, op: 'poner' as const, valor });

const MENU = '<p><b>La Espiga</b> · Inicio · Productos · Carrito (0)</p>';

// Tema 1: rutas y menú.
const RUTAS = (guard: boolean) => f('app.routes.ts',
  "import { Routes } from '@angular/router';",
  "import { Inicio } from './inicio/inicio';",
  "import { NoEncontrada } from './no-encontrada/no-encontrada';",
  ...(guard ? ["import { pedidoGuard } from './pedido-guard';"] : []),
  '',
  'export const routes: Routes = [',
  "  { path: '', component: Inicio },",
  "  { path: 'productos', loadComponent: () => import('./productos/productos').then(m => m.Productos) },",
  "  { path: 'productos/:id', loadComponent: () => import('./detalle/detalle').then(m => m.Detalle) },",
  "  { path: 'carrito', loadComponent: () => import('./carrito-pagina/carrito-pagina').then(m => m.CarritoPagina) },",
  guard
    ? "  { path: 'pedido', canActivate: [pedidoGuard], loadComponent: () => import('./pedido/pedido').then(m => m.Pedido) },"
    : "  { path: 'pedido', loadComponent: () => import('./pedido/pedido').then(m => m.Pedido) },",
  "  { path: '**', component: NoEncontrada },",
  '];',
);
const APP_HTML = f('app.html',
  '<header class="barra">',
  '  <span class="marca">La Espiga</span>',
  '  <nav aria-label="Principal">',
  '    <a routerLink="/" routerLinkActive="activo" [routerLinkActiveOptions]="{ exact: true }">Inicio</a>',
  '    <a routerLink="/productos" routerLinkActive="activo">Productos</a>',
  '    <a routerLink="/carrito" routerLinkActive="activo">Carrito ({{ carrito.items().length }})</a>',
  '  </nav>',
  '</header>',
  '<main>',
  '  <router-outlet />',
  '</main>',
);

export const A34_RUTAS: LiveCodeConfig = {
  title: 'Las páginas, el menú y las rutas lazy',
  steps: [
    {
      caption: 'Inicio y «no encontrada» cargan al abrir. Las demás páginas, con loadComponent, se descargan al visitarlas: la tienda abre rápido.',
      files: [RUTAS(false)],
      active: 'app.routes.ts',
      highlight: [5, 6, 7, 8, 9, 10],
    },
    {
      caption: 'El menú va en <header> y <nav>, y las páginas en <main>: el HTML semántico del capítulo 30.',
      files: [RUTAS(false), APP_HTML],
      active: 'app.html',
      highlight: [0, 2, 8],
    },
    {
      caption: 'Tu turno: recorre la tienda. Una dirección que no existe muestra la página «no encontrada».',
      files: [RUTAS(false), APP_HTML],
      active: 'app.html',
      preview: MENU + '%controles%<div class="%n!==0?cv-oculto%"><h1>Panadería La Espiga</h1><p>Pan fresco todos los días.</p></div><div class="%n!==1?cv-oculto%"><h1>Productos</h1></div><div class="%n!==2?cv-oculto%"><p>Esta página no existe.</p></div>',
      urls: ['/', '/productos', '/xyz'],
      controls: [poner('Inicio', 0), poner('Productos', 1), poner('Ir a /xyz', 2)],
    },
  ],
};

// Tema 2: maquetación responsive.
const CSS_GRID = f('productos/productos.css',
  '.catalogo {',
  '  display: grid;',
  '  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));',
  '  gap: 16px;',
  '  padding: 0;',
  '  list-style: none;',
  '}',
  '.tarjeta { padding: 16px; border: 1px solid #e0c9a6; border-radius: 8px; background: #fff; }',
);
const CSS_BARRA = f('app.css',
  '.barra { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding: 12px 16px; background: var(--espiga); color: #fff; }',
  'nav { display: flex; gap: 16px; }',
  'main { max-width: 960px; margin: 0 auto; padding: 16px; }',
);
const TARJETAS = '<ul><li><b>Pan de bono</b> · $ 2.500</li><li><b>Almojábana</b> · $ 2.200</li><li><b>Mantecada</b> · $ 3.000</li></ul>';

export const A34_RESPONSIVE: LiveCodeConfig = {
  title: 'Maquetación responsive con Grid',
  steps: [
    {
      caption: 'La barra usa Flexbox: marca a la izquierda, menú a la derecha. flex-wrap deja que el menú baje de línea si no cabe.',
      files: [CSS_BARRA],
      active: 'app.css',
      highlight: [0],
    },
    {
      caption: 'El catálogo usa Grid: repeat(auto-fill, minmax(180px, 1fr)) pone tantas columnas de al menos 180 px como quepan.',
      files: [CSS_BARRA, CSS_GRID],
      active: 'productos/productos.css',
      highlight: [1, 2, 3],
    },
    {
      caption: 'Tu turno: cambia el ancho. Son las columnas que midió Playwright en la tienda real. Sin una sola @media.',
      files: [CSS_BARRA, CSS_GRID],
      active: 'productos/productos.css',
      preview: '%controles%<p class="%n!==0?cv-oculto%">Teléfono, 375 px: 1 columna de 343 px.</p><p class="%n!==1?cv-oculto%">Escritorio, 1024 px: 4 columnas de 228 px (la cuarta queda vacía).</p>' + TARJETAS,
      controls: [poner('Teléfono (375 px)', 0), poner('Escritorio (1024 px)', 1)],
    },
  ],
};

// Tema 3: catálogo con httpResource.
const PRODUCTOS_TS = f('productos/productos.ts',
  "import { Component } from '@angular/core';",
  "import { CurrencyPipe } from '@angular/common';",
  "import { httpResource } from '@angular/common/http';",
  "import { RouterLink } from '@angular/router';",
  "import { Producto } from '../producto';",
  '',
  '@Component({',
  '  imports: [RouterLink, CurrencyPipe],',
  "  selector: 'app-productos',",
  "  styleUrl: './productos.css',",
  "  templateUrl: './productos.html',",
  '})',
  'export class Productos {',
  "  productos = httpResource<Producto[]>(() => '/api/productos.json');",
  '}',
);
const PRODUCTOS_HTML = f('productos/productos.html',
  '<h1>Productos</h1>',
  '@if (productos.isLoading()) {',
  '  <p>Cargando…</p>',
  '} @else if (productos.error()) {',
  '  <p>No se pudieron cargar los productos.</p>',
  '  <button (click)="productos.reload()">Reintentar</button>',
  '} @else {',
  '  <ul class="catalogo">',
  '    @for (p of productos.value(); track p.id) {',
  '      <li class="tarjeta">',
  "        <h2><a [routerLink]=\"['/productos', p.id]\">{{ p.nombre }}</a></h2>",
  "        <p>{{ p.precio | currency: 'COP' : 'symbol-narrow' : '1.0-0' }}</p>",
  '      </li>',
  '    }',
  '  </ul>',
  '}',
);

export const A34_CATALOGO: LiveCodeConfig = {
  title: 'El catálogo con httpResource',
  steps: [
    {
      caption: 'Los datos viven en public/api/: el «servidor» de práctica. Después solo cambia la dirección.',
      files: [f('public/api/productos.json', '[', '  { "id": 1, "nombre": "Pan de bono", "precio": 2500 },', '  { "id": 2, "nombre": "Almojábana", "precio": 2200 },', '  { "id": 3, "nombre": "Mantecada", "precio": 3000 }', ']')],
      active: 'public/api/productos.json',
    },
    {
      caption: 'httpResource pide la lista. No necesita provideHttpClient, pero lo pondremos por el interceptor (tema 7).',
      files: [PRODUCTOS_TS],
      active: 'productos/productos.ts',
      highlight: [13],
    },
    {
      caption: 'Mientras carga, si falla y cuando llega. El precio sale con el formato de Colombia gracias a CurrencyPipe y LOCALE_ID es-CO.',
      files: [PRODUCTOS_TS, PRODUCTOS_HTML],
      active: 'productos/productos.html',
      highlight: [1, 3, 8, 11],
      preview: '<h1>Productos</h1>' + TARJETAS,
    },
  ],
};

// Tema 4: el carrito.
const CARRITO_TS = f('carrito.ts',
  "import { Service, computed, effect, signal } from '@angular/core';",
  "import { Producto } from './producto';",
  '',
  '@Service()',
  'export class Carrito {',
  "  private readonly _items = signal<Producto[]>(JSON.parse(localStorage.getItem('carrito') ?? '[]'));",
  '  readonly items = this._items.asReadonly();',
  '  readonly total = computed(() => this._items().reduce((suma, p) => suma + p.precio, 0));',
  '',
  '  constructor() {',
  "    effect(() => localStorage.setItem('carrito', JSON.stringify(this._items())));",
  '  }',
  '',
  '  agregar(producto: Producto) {',
  '    this._items.update(lista => [...lista, producto]);',
  '  }',
  '',
  '  quitar(id: number) {',
  '    this._items.update(lista => lista.filter(p => p.id !== id));',
  '  }',
  '',
  '  vaciar() {',
  '    this._items.set([]);',
  '  }',
  '}',
);

export const A34_CARRITO: LiveCodeConfig = {
  title: 'El carrito: un servicio con signals',
  steps: [
    {
      caption: 'Un solo carrito para toda la tienda: un servicio. Afuera solo se puede leer (asReadonly); cambiarlo es cosa de sus métodos.',
      files: [CARRITO_TS],
      active: 'carrito.ts',
      highlight: [3, 5, 6],
    },
    {
      caption: 'total es un computed; el effect guarda en localStorage cada cambio, así el carrito sobrevive a recargar.',
      files: [CARRITO_TS],
      active: 'carrito.ts',
      highlight: [7, 10],
    },
    {
      caption: 'Tu turno: agrega panes de bono desde el detalle. El menú lee carrito.items().length y se actualiza solo.',
      files: [CARRITO_TS, f('detalle/detalle.html', '<h1>{{ producto.value().nombre }}</h1>', "<p>Precio: {{ producto.value().precio | currency: 'COP' : 'symbol-narrow' : '1.0-0' }}</p>", '<button (click)="carrito.agregar(producto.value())">Agregar al carrito</button>')],
      active: 'detalle/detalle.html',
      highlight: [2],
      preview: '<p><b>La Espiga</b> · Inicio · Productos · Carrito (%n%)</p><h1>Pan de bono</h1><p>Precio: $ 2.500</p>%controles%',
      controls: [{ kind: 'boton', text: 'Agregar al carrito', op: 'sumar' }],
    },
  ],
};

// Tema 5: el guard.
const GUARD = f('pedido-guard.ts',
  "import { inject } from '@angular/core';",
  "import { CanActivateFn, Router } from '@angular/router';",
  "import { Carrito } from './carrito';",
  '',
  'export const pedidoGuard: CanActivateFn = () => {',
  '  const carrito = inject(Carrito);',
  '  const router = inject(Router);',
  "  return carrito.items().length > 0 ? true : router.parseUrl('/carrito');",
  '};',
);

export const A34_GUARD: LiveCodeConfig = {
  title: 'El guard del pedido: CanActivateFn',
  steps: [
    {
      caption: 'ng g guard pedido crea un CanActivateFn. Devuelve true para dejar pasar, o un UrlTree (parseUrl) para mandar a otra página.',
      files: [GUARD],
      active: 'pedido-guard.ts',
      highlight: [4, 7],
    },
    {
      caption: 'canActivate en la ruta del pedido: antes de descargar la página, Angular le pregunta al guard.',
      files: [GUARD, RUTAS(true)],
      active: 'app.routes.ts',
      highlight: [3, 10],
    },
    {
      caption: 'Tu turno: con el carrito vacío, escribir /pedido te deja en /carrito. Con productos, sí entras.',
      files: [GUARD, RUTAS(true)],
      active: 'pedido-guard.ts',
      preview: '%controles%<div class="%n!==0?cv-oculto%"><h1>Carrito</h1><p>El carrito está vacío.</p></div><div class="%n!==1?cv-oculto%"><h1>Tu pedido</h1><p>Total: $ 5.000</p></div>',
      urls: ['/carrito', '/pedido'],
      controls: [poner('Ir a /pedido con el carrito vacío', 0), poner('Ir a /pedido con 2 panes', 1)],
    },
  ],
};

// Tema 6: el pedido con Signal Forms.
const PEDIDO_TS = f('pedido/pedido.ts',
  'export class Pedido {',
  '  carrito = inject(Carrito);',
  "  modelo = signal({ nombre: '', correo: '' });",
  '  datos = form(this.modelo, (campo) => {',
  '    required(campo.nombre);',
  '    required(campo.correo);',
  '    email(campo.correo);',
  '  });',
  "  mensaje = signal('');",
  '',
  '  enviar() {',
  "    this.mensaje.set('Gracias, ' + this.modelo().nombre + '. Tu pedido de ' + this.carrito.total() + ' va en camino.');",
  '    this.carrito.vaciar();',
  "    this.modelo.set({ nombre: '', correo: '' });",
  '  }',
  '}',
);
const PEDIDO_HTML = f('pedido/pedido.html',
  '<h1>Tu pedido</h1>',
  '@if (mensaje()) {',
  '  <p>{{ mensaje() }}</p>',
  '} @else {',
  "  <p>Total: {{ carrito.total() | currency: 'COP' : 'symbol-narrow' : '1.0-0' }}</p>",
  '  <label>Nombre <input [formField]="datos.nombre" /></label>',
  '  <label>Correo <input type="email" [formField]="datos.correo" /></label>',
  '  @if (datos.correo().invalid() && datos.correo().touched()) { <p>Escribe un correo válido</p> }',
  '  <button [disabled]="datos().invalid() || carrito.items().length === 0" (click)="enviar()">Enviar pedido</button>',
  '}',
);

export const A34_PEDIDO: LiveCodeConfig = {
  title: 'El pedido con Signal Forms',
  steps: [
    {
      caption: 'form() une el modelo con sus reglas: nombre y correo obligatorios, y el correo con forma de correo.',
      files: [PEDIDO_TS],
      active: 'pedido/pedido.ts',
      highlight: [2, 3, 4, 5, 6],
    },
    {
      caption: 'El botón se apaga mientras el formulario no sirva. Tu turno: escribe un correo (con el nombre «Ana» ya escrito).',
      files: [PEDIDO_TS, PEDIDO_HTML],
      active: 'pedido/pedido.html',
      highlight: [7, 8],
      preview: '<h1>Tu pedido</h1><p>Total: $ 5.000</p>%controles%<p class="%email-bien?cv-oculto%">Escribe un correo válido</p><span class="cv-btn-falso %email-mal?cv-apagado% %vacio?cv-apagado%">Enviar pedido</span>',
      controls: [{ kind: 'campo', label: 'Correo', placeholder: 'ana@correo.co' }],
    },
    {
      caption: 'Al enviar: mensaje de gracias, carrito vacío y el menú vuelve a «Carrito (0)». Es lo que se vio en el recorrido con Playwright.',
      files: [PEDIDO_TS, PEDIDO_HTML],
      active: 'pedido/pedido.ts',
      highlight: [11, 12],
      preview: '<p><b>La Espiga</b> · Inicio · Productos · Carrito (0)</p><h1>Tu pedido</h1><p>Gracias, Ana. Tu pedido de 5000 va en camino.</p>',
    },
  ],
};

// Tema 7: el interceptor.
const INTERCEPTOR = f('registro-interceptor.ts',
  "import { HttpInterceptorFn } from '@angular/common/http';",
  "import { tap } from 'rxjs';",
  '',
  'export const registroInterceptor: HttpInterceptorFn = (req, next) => {',
  '  return next(req).pipe(',
  "    tap({ error: (error) => console.error('Error HTTP', error.status, req.url) }),",
  '  );',
  '};',
);
const CONFIG = f('app.config.ts',
  'export const appConfig: ApplicationConfig = {',
  '  providers: [',
  '    provideBrowserGlobalErrorListeners(),',
  "    { provide: LOCALE_ID, useValue: 'es-CO' },",
  '    provideRouter(routes, withComponentInputBinding()),',
  '    provideHttpClient(withFetch(), withInterceptors([registroInterceptor])),',
  '  ]',
  '};',
);

export const A34_INTERCEPTOR: LiveCodeConfig = {
  title: 'El interceptor: un registro de errores para toda la tienda',
  steps: [
    {
      caption: 'ng g interceptor registro crea un HttpInterceptorFn. tap({ error }) mira el error sin cambiarlo: la página sigue recibiéndolo.',
      files: [INTERCEPTOR],
      active: 'registro-interceptor.ts',
      highlight: [5],
    },
    {
      caption: 'Se registra en provideHttpClient. httpResource usa HttpClient por dentro, así que también pasa por el interceptor.',
      files: [INTERCEPTOR, CONFIG],
      active: 'app.config.ts',
      highlight: [5],
    },
    {
      caption: 'En /productos/9 (no existe) la página dice «Ese producto no existe.» y la consola registra el error.',
      files: [f(CONSOLA, 'Failed to load resource: the server responded with a status of 404 (File not found)', 'Error HTTP 404 /api/productos/9.json'), INTERCEPTOR],
      active: CONSOLA,
      highlight: [1],
      preview: MENU + '<p>Ese producto no existe.</p>',
      urls: ['/productos/9'],
    },
  ],
};

// Tema 8: pruebas y build.
const GUARD_SPEC = f('pedido-guard.spec.ts',
  "describe('pedidoGuard', () => {",
  '  const executeGuard: CanActivateFn = (...guardParameters) =>',
  '    TestBed.runInInjectionContext(() => pedidoGuard(...guardParameters));',
  '  const ruta = {} as ActivatedRouteSnapshot;',
  '  const estado = {} as RouterStateSnapshot;',
  '',
  '  beforeEach(() => localStorage.clear());',
  '',
  "  it('con el carrito vacío manda al carrito', () => {",
  '    const resultado = executeGuard(ruta, estado) as UrlTree;',
  "    expect(resultado.toString()).toBe('/carrito');",
  '  });',
  '',
  "  it('con productos deja pasar', () => {",
  "    TestBed.inject(Carrito).agregar({ id: 1, nombre: 'Pan de bono', precio: 2500 });",
  '    expect(executeGuard(ruta, estado)).toBe(true);',
  '  });',
  '});',
);

export const A34_PRUEBAS_BUILD: LiveCodeConfig = {
  title: 'Probar y construir la tienda',
  steps: [
    {
      caption: 'El guard se prueba llamándolo dentro de runInInjectionContext, como lo genera ng g guard.',
      files: [GUARD_SPEC],
      active: 'pedido-guard.spec.ts',
      highlight: [2, 10, 15],
    },
    {
      caption: 'ng test corre las pruebas de todos los archivos: carrito, guard, interceptor, formulario de pedido y páginas.',
      files: [GUARD_SPEC],
      active: 'pedido-guard.spec.ts',
      output: { cmd: 'ng test --watch=false', lines: [' Test Files  10 passed (10)', '      Tests  12 passed (12)'] },
    },
    {
      caption: 'ng build: lo inicial pesa 290,82 kB y viaja comprimido como 79 kB. El formulario de pedido (54 kB) solo se descarga al ir a /pedido.',
      files: [GUARD_SPEC],
      active: 'pedido-guard.spec.ts',
      output: { cmd: 'ng build', lines: [
        'Initial chunk files | Names          |  Raw size | Estimated transfer size',
        '                    | Initial total  | 290.82 kB |                79.11 kB',
        'Lazy chunk files    | Names          |  Raw size | Estimated transfer size',
        'chunk-FoYMhfjf.js   | pedido         |  54.30 kB |                14.18 kB',
        'Output location: dist/tienda',
      ] },
    },
  ],
};

// Tema 9: el error más común.
const APP_SPEC = (con: boolean) => f('app.spec.ts',
  "describe('App', () => {",
  '  beforeEach(async () => {',
  '    await TestBed.configureTestingModule({',
  '      imports: [App],',
  ...(con ? ['      providers: [provideRouter([])],'] : []),
  '    }).compileComponents();',
  '  });',
  '',
  "  it('should create the app', () => {",
  '    const fixture = TestBed.createComponent(App);',
  '    expect(fixture.componentInstance).toBeTruthy();',
  '  });',
  '',
  "  it('muestra el carrito en el menú', async () => {",
  '    const fixture = TestBed.createComponent(App);',
  '    await fixture.whenStable();',
  "    expect(fixture.nativeElement.textContent).toContain('Carrito (0)');",
  '  });',
  '});',
);

export const A34_NG0201: LiveCodeConfig = {
  title: 'El error más común: la prueba de App sin rutas',
  steps: [
    {
      caption: 'El menú usa routerLink. La prueba de App crea el componente sin el router: fallan sus dos pruebas.',
      files: [APP_SPEC(false)],
      active: 'app.spec.ts',
      highlight: [3],
      output: { cmd: 'ng test --watch=false', lines: [
        'ɵNotFound: NG0201: No provider found for `ActivatedRoute`. Source: DynamicTestModule. Find more at https://v22.angular.dev/errors/NG0201',
        '      Tests  2 failed | 10 passed (12)',
      ] },
    },
    {
      caption: 'provideRouter([]) le da a la prueba un router sin rutas: suficiente para que routerLink funcione.',
      files: [APP_SPEC(true)],
      active: 'app.spec.ts',
      highlight: [4],
      output: { cmd: 'ng test --watch=false', lines: [' Test Files  10 passed (10)', '      Tests  12 passed (12)'] },
    },
  ],
};
