import { CONSOLA, LiveCodeConfig, LiveFile } from './codigo-vivo-model';

// Capítulo 18 de Angular: routing moderno. Probado el 8 dic 2026 con Angular CLI 22.3.0
// (Angular 22.3.2), páginas recorridas con Playwright: provideRouter(routes,
// withComponentInputBinding()), <router-outlet />, routerLink y routerLinkActive, :id leído con
// input(), ?q=pan leído con input() (llega undefined si falta: input('') no basta), navigate y
// navigateByUrl, rutas hijas con un segundo router-outlet, redirectTo con pathMatch 'full' (sin
// él, NG04014 y página en blanco), '**' y NG04002 sin él (mensaje en desarrollo; en producción
// sale abreviado), y routerLink sin importar RouterLink (no hace nada y no avisa).

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });
const marca = (file: LiveFile, ...textos: string[]): number[] =>
  file.code.split('\n').flatMap((l, i) => (textos.some(t => l.includes(t)) ? [i] : []));
const ir = (text: string, valor: number) => ({ kind: 'boton' as const, text, op: 'poner' as const, valor });

/** app.routes.ts con los imports de los componentes que usan las rutas. */
const rutas = (...lineas: string[]) => {
  const usados = ['Inicio', 'Productos', 'Detalle', 'Cuenta', 'Pedidos', 'Datos', 'NoEncontrada']
    .filter(c => lineas.some(l => l.includes(`component: ${c} `) || l.includes(`component: ${c},`)));
  const archivo = (c: string) => c === 'NoEncontrada' ? 'no-encontrada' : c.toLowerCase();
  return f('app.routes.ts',
    "import { Routes } from '@angular/router';",
    ...usados.map(c => `import { ${c} } from './${archivo(c)}/${archivo(c)}';`),
    '',
    'export const routes: Routes = [',
    ...lineas,
    '];',
  );
};
const R_INICIO = "  { path: '', component: Inicio },";
const R_PRODUCTOS = "  { path: 'productos', component: Productos },";
const R_DETALLE = "  { path: 'productos/:id', component: Detalle },";
const R_404 = "  { path: '**', component: NoEncontrada },";

const config = (input: boolean) => f('app.config.ts',
  "import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';",
  `import { ${input ? 'provideRouter, withComponentInputBinding' : 'provideRouter'} } from '@angular/router';`,
  "import { routes } from './app.routes';",
  '',
  'export const appConfig: ApplicationConfig = {',
  '  providers: [',
  '    provideBrowserGlobalErrorListeners(),',
  `    ${input ? 'provideRouter(routes, withComponentInputBinding())' : 'provideRouter(routes)'}`,
  '  ]',
  '};',
);
const appTs = (...imports: string[]) => f('app.ts',
  "import { Component } from '@angular/core';",
  ...(imports.length ? [`import { ${[...imports].sort().join(', ')} } from '@angular/router';`] : []),
  '',
  '@Component({',
  `  imports: [${imports.join(', ')}],`,
  "  selector: 'app-root',",
  "  styleUrl: './app.css',",
  "  templateUrl: './app.html',",
  '})',
  'export class App {}',
);
const NAV = (activo: boolean, ...enlaces: [string, string][]) => [
  '<nav>',
  ...enlaces.map(([url, txt]) => `  <a routerLink="${url}"${activo ? ' routerLinkActive="activo"' : ''}>${txt}</a>`),
  '</nav>',
  '<router-outlet />',
];
const PAG = (...titulos: string[]) => titulos.map((t, i) => `<div class="%n!==${i}?cv-oculto%"><h1>${t}</h1></div>`).join('');

export const A18_PROVIDE_ROUTER: LiveCodeConfig = {
  title: 'provideRouter y Routes: qué componente va con cada dirección',
  steps: [
    {
      caption: 'ng new ya trae app.routes.ts con una lista vacía. Routes es el tipo de esa lista.',
      files: [rutas(), config(false)],
      active: 'app.routes.ts',
      highlight: [0, 2],
    },
    {
      caption: 'Cada ruta es un objeto: path es la dirección (sin / al principio) y component, lo que se muestra. path vacío es la página de inicio.',
      files: [rutas(R_INICIO, R_PRODUCTOS), config(false)],
      active: 'app.routes.ts',
    },
    {
      caption: 'provideRouter(routes) en app.config.ts le entrega la lista al router. También lo trae ng new.',
      files: [rutas(R_INICIO, R_PRODUCTOS), config(false)],
      active: 'app.config.ts',
      highlight: [1, 7],
    },
    {
      caption: 'Tu turno: escribe la dirección. Con /productos, el router muestra Productos.',
      files: [rutas(R_INICIO, R_PRODUCTOS), config(false)],
      active: 'app.routes.ts',
      highlight: marca(rutas(R_INICIO, R_PRODUCTOS), "path: '", "path: 'productos'"),
      preview: '%controles%' + PAG('Bienvenido a La Espiga', 'Productos'),
      urls: ['/', '/productos'],
      controls: [ir('Ir a /', 0), ir('Ir a /productos', 1)],
    },
  ],
};

export const A18_ROUTER_OUTLET: LiveCodeConfig = {
  title: 'RouterOutlet: el hueco donde aparece cada página',
  steps: [
    {
      caption: 'Sin <router-outlet />, el router sabe qué página toca pero no tiene dónde ponerla.',
      files: [f('app.html', '<header>Panadería La Espiga</header>'), appTs()],
      active: 'app.html',
      preview: '<p>Panadería La Espiga</p>',
      urls: ['/productos'],
    },
    {
      caption: '<router-outlet /> marca el hueco. Lo de arriba (el encabezado) queda fijo en todas las páginas.',
      files: [f('app.html', '<header>Panadería La Espiga</header>', '<router-outlet />'), appTs('RouterOutlet')],
      active: 'app.html',
      highlight: [1],
      preview: '<p>Panadería La Espiga</p><h1>Productos</h1>',
      urls: ['/productos'],
    },
    {
      caption: 'RouterOutlet va en los imports del componente que lo usa. ng new ya lo deja puesto en App.',
      files: [f('app.html', '<header>Panadería La Espiga</header>', '<router-outlet />'), appTs('RouterOutlet')],
      active: 'app.ts',
      highlight: [1, 4],
      preview: '%controles%<p>Panadería La Espiga</p>' + PAG('Bienvenido a La Espiga', 'Productos'),
      urls: ['/', '/productos'],
      controls: [ir('Ir a /', 0), ir('Ir a /productos', 1)],
    },
  ],
};

const NAV_HTML = f('app.html', ...NAV(false, ['/', 'Inicio'], ['/productos', 'Productos']));
const NAV_ACTIVO = f('app.html', ...NAV(true, ['/inicio', 'Inicio'], ['/productos', 'Productos']));
const CSS = f('app.css', '.activo { font-weight: bold; }');

export const A18_ROUTER_LINK: LiveCodeConfig = {
  title: 'routerLink y routerLinkActive',
  steps: [
    {
      caption: 'routerLink cambia de página sin recargar: no se pierde lo que la aplicación tenía en memoria.',
      files: [NAV_HTML, appTs('RouterLink', 'RouterOutlet')],
      active: 'app.html',
      highlight: [1, 2],
    },
    {
      caption: 'Hay que importar RouterLink en el componente que tiene los enlaces.',
      files: [NAV_HTML, appTs('RouterLink', 'RouterOutlet')],
      active: 'app.ts',
      highlight: [1, 4],
      preview: '%controles%' + PAG('Bienvenido a La Espiga', 'Productos'),
      urls: ['/', '/productos'],
      controls: [ir('Inicio', 0), ir('Productos', 1)],
    },
    {
      caption: 'routerLinkActive="activo" le pone la clase activo al enlace de la página abierta (con su import RouterLinkActive).',
      files: [NAV_ACTIVO, appTs('RouterOutlet', 'RouterLink', 'RouterLinkActive'), CSS],
      active: 'app.html',
      highlight: [1, 2],
    },
    {
      caption: 'Tu turno: navega. El enlace de la página en la que estás se ve en negrita.',
      files: [NAV_ACTIVO, appTs('RouterOutlet', 'RouterLink', 'RouterLinkActive'), CSS],
      active: 'app.css',
      highlight: [0],
      preview: '%controles%<p><b class="%n!==0?cv-oculto%">Inicio</b><span class="%n===0?cv-oculto%">Inicio</span> · <b class="%n!==1?cv-oculto%">Productos</b><span class="%n===1?cv-oculto%">Productos</span></p>' + PAG('Bienvenido a La Espiga', 'Productos'),
      urls: ['/inicio', '/productos'],
      controls: [ir('Inicio', 0), ir('Productos', 1)],
    },
  ],
};

const DETALLE = (...cuerpo: string[]) => f('detalle.ts',
  `import { Component, ${cuerpo.some(l => l.includes('inject(')) ? 'inject, input' : 'input'} } from '@angular/core';`,
  ...(cuerpo.some(l => l.includes('Router')) ? ["import { Router } from '@angular/router';"] : []),
  '',
  '@Component({',
  "  selector: 'app-detalle',",
  "  templateUrl: './detalle.html',",
  '})',
  'export class Detalle {',
  ...cuerpo,
  '}',
);
const ID = "  id = input('');";
const DETALLE_HTML = f('detalle.html', '<h1>Producto {{ id() }}</h1>');
const LISTA_HTML = f('productos.html',
  '<h1>Productos</h1>',
  '<ul>',
  '  @for (p of lista(); track p.id) {',
  "    <li><a [routerLink]=\"['/productos', p.id]\">{{ p.nombre }}</a></li>",
  '  }',
  '</ul>',
);
const IDS = ['/productos/0', '/productos/1', '/productos/2', '/productos/3'];

export const A18_PARAMETRO_ID: LiveCodeConfig = {
  title: 'Parámetros de ruta: :id con withComponentInputBinding e input()',
  steps: [
    {
      caption: ':id es un hueco en la dirección: /productos/1, /productos/2… Todas van a Detalle.',
      files: [rutas(R_INICIO, R_PRODUCTOS, R_DETALLE)],
      active: 'app.routes.ts',
      highlight: marca(rutas(R_INICIO, R_PRODUCTOS, R_DETALLE), 'Detalle'),
    },
    {
      caption: 'withComponentInputBinding() hace que cada parámetro llegue al componente como un input con el mismo nombre.',
      files: [rutas(R_INICIO, R_PRODUCTOS, R_DETALLE), config(true)],
      active: 'app.config.ts',
      highlight: [1, 7],
    },
    {
      caption: 'En Detalle, id = input(\'\') recibe el texto de la dirección. Siempre llega como texto: «2», no 2.',
      files: [rutas(R_INICIO, R_PRODUCTOS, R_DETALLE), config(true), DETALLE(ID), DETALLE_HTML],
      active: 'detalle.ts',
      highlight: marca(DETALLE(ID), 'input('),
    },
    {
      caption: 'Tu turno: un enlace por producto, con [routerLink]="[\'/productos\', p.id]". El mismo componente muestra datos distintos.',
      files: [DETALLE(ID), DETALLE_HTML, LISTA_HTML],
      active: 'productos.html',
      highlight: [3],
      preview: '%controles%<h1>Producto %n%</h1>',
      start: 1,
      urls: IDS,
      controls: [ir('Pan de bono', 1), ir('Almojábana', 2), ir('Mantecada', 3)],
    },
  ],
};

const PRODUCTOS_TS = (q: string, filtro: string) => f('productos.ts',
  "import { Component, computed, input } from '@angular/core';",
  "import { RouterLink } from '@angular/router';",
  '',
  'const PRODUCTOS = [',
  "  { id: 1, nombre: 'Pan de bono' },",
  "  { id: 2, nombre: 'Almojábana' },",
  "  { id: 3, nombre: 'Mantecada' },",
  '];',
  '',
  '@Component({',
  '  imports: [RouterLink],',
  "  selector: 'app-productos',",
  "  templateUrl: './productos.html',",
  '})',
  'export class Productos {',
  q,
  `  lista = computed(() => PRODUCTOS.filter(p => p.nombre.toLowerCase().includes(${filtro}.toLowerCase())));`,
  '}',
);
const Q_MAL = PRODUCTOS_TS("  q = input('');", 'this.q()');
const Q_BIEN = PRODUCTOS_TS('  q = input<string>();', "(this.q() ?? '')");
const Q_HTML = f('productos.html',
  '<h1>Productos</h1>',
  '<a routerLink="/productos" [queryParams]="{ q: \'pan\' }">Solo pan</a>',
  '<ul>',
  '  @for (p of lista(); track p.id) {',
  "    <li><a [routerLink]=\"['/productos', p.id]\">{{ p.nombre }}</a></li>",
  '  }',
  '</ul>',
);
const Q_PREVIEW = '%controles%<h1>Productos</h1><ul><li>Pan de bono</li><li class="%n===1?cv-oculto%">Almojábana</li><li class="%n===1?cv-oculto%">Mantecada</li></ul>';

export const A18_QUERY_PARAMS: LiveCodeConfig = {
  title: 'Parámetros de query: ?q=pan',
  steps: [
    {
      caption: 'Lo que va después de ? son parámetros de query: datos opcionales, como un filtro. No se declaran en la ruta.',
      files: [Q_HTML],
      active: 'productos.html',
      highlight: [1],
      preview: '<h1>Productos</h1><ul><li>Pan de bono</li></ul>',
      urls: ['/productos?q=pan'],
    },
    {
      caption: 'Con withComponentInputBinding(), q también llega como input. Pero si la dirección no trae ?q, llega undefined, aunque pusiste input(\'\').',
      files: [Q_HTML, Q_MAL, f(CONSOLA, "ERROR TypeError: Cannot read properties of undefined (reading 'toLowerCase')")],
      active: CONSOLA,
      highlight: [0],
      preview: '<h1>Productos</h1><a>Solo pan</a>',
      urls: ['/productos'],
    },
    {
      caption: 'Por eso: input<string>() y ?? \'\' para cuando no viene.',
      files: [Q_HTML, Q_BIEN],
      active: 'productos.ts',
      highlight: [15, 16],
    },
    {
      caption: 'Tu turno: filtra y quita el filtro. La dirección guarda el filtro: si la compartes, la otra persona ve lo mismo.',
      files: [Q_HTML, Q_BIEN],
      active: 'productos.html',
      highlight: [1],
      preview: Q_PREVIEW,
      urls: ['/productos', '/productos?q=pan'],
      controls: [ir('Todos', 0), ir('Solo pan', 1)],
    },
  ],
};

const NAV_TS = DETALLE(
  '  private router = inject(Router);',
  ID,
  '',
  '  siguiente() {',
  "    this.router.navigate(['/productos', Number(this.id()) + 1]);",
  '  }',
  '  volver() {',
  "    this.router.navigateByUrl('/productos?q=pan');",
  '  }',
);
const NAV_HTML_DET = f('detalle.html', '<h1>Producto {{ id() }}</h1>', '<button (click)="siguiente()">Siguiente</button>', '<button (click)="volver()">Volver</button>');

export const A18_NAVIGATE: LiveCodeConfig = {
  title: 'Navegar desde código: Router.navigate y navigateByUrl',
  steps: [
    {
      caption: 'A veces se navega después de hacer algo (guardar, pagar), no con un enlace. Para eso se inyecta Router.',
      files: [NAV_TS],
      active: 'detalle.ts',
      highlight: marca(NAV_TS, "import { Router }", 'inject(Router)'),
    },
    {
      caption: 'navigate recibe la dirección en pedazos, como [routerLink]: [\'/productos\', 3] va a /productos/3.',
      files: [NAV_TS],
      active: 'detalle.ts',
      highlight: marca(NAV_TS, 'this.router.navigate('),
    },
    {
      caption: 'navigateByUrl recibe la dirección completa en un texto, con su ?q=pan si lo tiene.',
      files: [NAV_TS, NAV_HTML_DET],
      active: 'detalle.ts',
      highlight: marca(NAV_TS, 'navigateByUrl'),
    },
    {
      caption: 'Tu turno: Siguiente suma 1 al id; Volver lleva a la lista filtrada.',
      files: [NAV_TS, NAV_HTML_DET],
      active: 'detalle.html',
      preview: '%controles%<h1 class="%n===9?cv-oculto%">Producto %n%</h1><div class="%n!==9?cv-oculto%"><h1>Productos</h1><ul><li>Pan de bono</li></ul></div>',
      start: 1,
      urls: ['/', '/productos/1', '/productos/2', '/productos/3', '', '', '', '', '', '/productos?q=pan'],
      controls: [{ kind: 'boton', text: 'Siguiente', op: 'sumar', max: 3 }, ir('Volver', 9)],
    },
  ],
};

const R_CUENTA = [
  '  {',
  "    path: 'cuenta',",
  '    component: Cuenta,',
  '    children: [',
  "      { path: 'pedidos', component: Pedidos },",
  "      { path: 'datos', component: Datos },",
  '    ],',
  '  },',
];
const CUENTA_HTML = f('cuenta.html', '<h1>Mi cuenta</h1>', '<a routerLink="pedidos">Mis pedidos</a>', '<a routerLink="datos">Mis datos</a>', '<router-outlet />');
const CUENTA_TS = f('cuenta.ts',
  "import { Component } from '@angular/core';",
  "import { RouterLink, RouterOutlet } from '@angular/router';",
  '',
  '@Component({',
  '  imports: [RouterOutlet, RouterLink],',
  "  selector: 'app-cuenta',",
  "  templateUrl: './cuenta.html',",
  '})',
  'export class Cuenta {}',
);
const RUTAS_CUENTA = rutas(R_INICIO, R_PRODUCTOS, ...R_CUENTA);

export const A18_CHILDREN: LiveCodeConfig = {
  title: 'Rutas hijas: children con un router-outlet anidado',
  steps: [
    {
      caption: 'children son rutas dentro de otra: /cuenta/pedidos y /cuenta/datos. Su path se escribe sin el cuenta/.',
      files: [RUTAS_CUENTA],
      active: 'app.routes.ts',
      highlight: marca(RUTAS_CUENTA, 'children', "path: 'pedidos'", "path: 'datos'"),
    },
    {
      caption: 'La página padre, Cuenta, tiene su propio <router-outlet />: ahí aparece la hija.',
      files: [RUTAS_CUENTA, CUENTA_HTML, CUENTA_TS],
      active: 'cuenta.html',
      highlight: [3],
    },
    {
      caption: 'Los enlaces sin / al principio son relativos: routerLink="datos" dentro de /cuenta lleva a /cuenta/datos.',
      files: [RUTAS_CUENTA, CUENTA_HTML, CUENTA_TS],
      active: 'cuenta.html',
      highlight: [1, 2],
    },
    {
      caption: 'Tu turno: el título «Mi cuenta» se queda y solo cambia la parte de abajo.',
      files: [RUTAS_CUENTA, CUENTA_HTML, CUENTA_TS],
      active: 'cuenta.html',
      preview: '%controles%<h1>Mi cuenta</h1><h2 class="%n!==0?cv-oculto%">Tienes 2 pedidos</h2><h2 class="%n!==1?cv-oculto%">Ana Gómez, Bogotá</h2>',
      urls: ['/cuenta/pedidos', '/cuenta/datos'],
      controls: [ir('Mis pedidos', 0), ir('Mis datos', 1)],
    },
  ],
};

const R_REDIR = "  { path: '', redirectTo: 'inicio', pathMatch: 'full' },";
const R_REDIR_MAL = "  { path: '', redirectTo: 'inicio' },";
const R_INICIO2 = "  { path: 'inicio', component: Inicio },";
const R_TIENDA = "  { path: 'tienda', redirectTo: 'productos' },";

export const A18_REDIRECT: LiveCodeConfig = {
  title: "Redirecciones: redirectTo y pathMatch: 'full'",
  steps: [
    {
      caption: 'redirectTo manda de una dirección a otra. Quien entra a /tienda (un enlace viejo) termina en /productos.',
      files: [rutas(R_INICIO, R_PRODUCTOS, R_TIENDA)],
      active: 'app.routes.ts',
      highlight: marca(rutas(R_INICIO, R_PRODUCTOS, R_TIENDA), 'tienda'),
      preview: '<h1>Productos</h1>',
      urls: ['/productos'],
    },
    {
      caption: "Para redirigir la dirección vacía hace falta pathMatch: 'full': solo cuando la dirección está completamente vacía.",
      files: [rutas(R_REDIR, R_INICIO2, R_PRODUCTOS, R_TIENDA)],
      active: 'app.routes.ts',
      highlight: marca(rutas(R_REDIR, R_INICIO2, R_PRODUCTOS, R_TIENDA), "redirectTo: 'inicio'", "'inicio', component"),
      preview: '<h1>Bienvenido a La Espiga</h1>',
      urls: ['/inicio'],
    },
    {
      caption: 'Sin pathMatch, Angular se niega: la página queda en blanco y la consola explica por qué.',
      files: [rutas(R_REDIR_MAL, R_INICIO2, R_PRODUCTOS), f(CONSOLA, 'ERROR RuntimeError: NG04014: Invalid configuration of route \'{path: "", redirectTo: "inicio"}\': please provide \'pathMatch\'. The default value of \'pathMatch\' is \'prefix\', but often the intent is to use \'full\'.')],
      active: CONSOLA,
      highlight: [0],
      preview: '',
    },
    {
      caption: 'Tu turno: entra por cada dirección y mira a dónde termina.',
      files: [rutas(R_REDIR, R_INICIO2, R_PRODUCTOS, R_TIENDA)],
      active: 'app.routes.ts',
      preview: '%controles%' + PAG('Bienvenido a La Espiga', 'Productos'),
      urls: ['/inicio', '/productos'],
      controls: [ir('Entrar a /', 0), ir('Entrar a /tienda', 1)],
    },
  ],
};

const OFERTAS = f('app.html', ...NAV(false, ['/', 'Inicio'], ['/productos', 'Productos'], ['/ofertas', 'Ofertas']));

export const A18_RUTA_404: LiveCodeConfig = {
  title: "El error de una ruta que no existe: '**' y NG04002",
  steps: [
    {
      caption: 'Un enlace va a /ofertas, pero en app.routes.ts no hay ninguna ruta ofertas.',
      files: [rutas(R_INICIO, R_PRODUCTOS), OFERTAS],
      active: 'app.html',
      highlight: [3],
      preview: '<h1>Bienvenido a La Espiga</h1>',
    },
    {
      caption: 'Al tocarlo no pasa nada en la página. La consola (F12) dice por qué.',
      files: [f(CONSOLA, "ERROR RuntimeError: NG04002: Cannot match any routes. URL Segment: 'ofertas'"), rutas(R_INICIO, R_PRODUCTOS)],
      active: CONSOLA,
      highlight: [0],
      preview: '<h1>Bienvenido a La Espiga</h1>',
    },
    {
      caption: "path: '**' atrapa cualquier dirección que no coincidió arriba. Va siempre de última: las rutas se revisan en orden.",
      files: [rutas(R_INICIO, R_PRODUCTOS, R_404)],
      active: 'app.routes.ts',
      highlight: marca(rutas(R_INICIO, R_PRODUCTOS, R_404), 'NoEncontrada'),
      preview: '<h1>Esa página no existe</h1>',
      urls: ['/ofertas'],
    },
  ],
};
