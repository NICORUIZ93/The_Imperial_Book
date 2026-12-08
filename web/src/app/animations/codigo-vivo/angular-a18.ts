import { CONSOLA, LiveCodeConfig, LiveFile } from './codigo-vivo-model';

// Capítulo 18 de Angular: routing moderno. Probado el 8 dic 2026 con Angular 22.3.2: el mismo
// código de cada paso se compiló con ng build y se recorrió con Playwright (direcciones,
// enlaces, botones): provideRouter y Routes, <router-outlet /> (sin él no aparece la página),
// routerLink y routerLinkActive (Inicio queda activo en todas sin exact), :id leído con input()
// gracias a withComponentInputBinding(), ?q=pan (llega undefined si falta), navigate y
// navigateByUrl, rutas hijas con un segundo router-outlet, redirectTo con y sin pathMatch
// (NG04014 y página en blanco), y '**' al final y al principio (NG04002 sin ella).

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });
const ir = (text: string, valor: number) => ({ kind: 'boton' as const, text, op: 'poner' as const, valor });
/** Muestra el texto i-ésimo según el contador %n% (los demás quedan ocultos). */
const segun = (...htmls: string[]) => htmls.map((h, i) => `<div class="%n!==${i}?cv-oculto%">${h}</div>`).join('');
/** Un enlace que se ve en negrita solo cuando el contador %n% vale k (la página k está abierta). */
const negrita = (texto: string, k: number) =>
  `<a><b class="%n!==${k}?cv-oculto%">${texto}</b><span class="%n===${k}?cv-oculto%">${texto}</span></a>`;

/** Un componente de página con su HTML dentro (template), como en los ejemplos del capítulo. */
const pagina = (archivo: string, clase: string, selector: string, template: string[], opts: { core?: string[]; router?: string[]; otros?: string[]; cuerpo?: string[] } = {}) => {
  const core = ['Component', ...(opts.core ?? [])];
  const una = template.length === 1 && !template[0].includes("'");
  return f(archivo,
    `import { ${core.join(', ')} } from '@angular/core';`,
    ...(opts.router?.length ? [`import { ${[...opts.router].sort().join(', ')} } from '@angular/router';`] : []),
    ...(opts.otros ?? []),
    '',
    '@Component({',
    ...(opts.router?.some(r => r !== 'Router') ? [`  imports: [${opts.router.filter(r => r !== 'Router').join(', ')}],`] : []),
    `  selector: '${selector}',`,
    ...(una ? [`  template: '${template[0]}',`] : ['  template: `', ...template.map(l => `    ${l}`), '  `,']),
    '})',
    `export class ${clase} {${opts.cuerpo?.length ? '' : '}'}`,
    ...(opts.cuerpo?.length ? [...opts.cuerpo, '}'] : []),
  );
};

const INICIO = pagina('inicio/inicio.ts', 'Inicio', 'app-inicio', ['<h1>Bienvenido a La Espiga</h1>']);
const PRODUCTOS = pagina('productos/productos.ts', 'Productos', 'app-productos', ['<h1>Productos</h1>']);

/** app.routes.ts con los imports de los componentes que usan las rutas (en orden alfabético). */
const rutas = (...lineas: string[]) => {
  const usados = ['Cuenta', 'Datos', 'Detalle', 'Inicio', 'NoEncontrada', 'Pedidos', 'Productos']
    .filter(c => lineas.some(l => new RegExp(`component: ${c}\\b`).test(l)));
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
  `import { ${[...imports].sort().join(', ')} } from '@angular/router';`,
  '',
  '@Component({',
  `  imports: [${imports.join(', ')}],`,
  "  selector: 'app-root',",
  "  styleUrl: './app.css',",
  "  templateUrl: './app.html',",
  '})',
  'export class App {}',
);
const OUTLET = f('app.html', '<router-outlet />');
const H_INICIO = '<h1>Bienvenido a La Espiga</h1>';
const H_PRODUCTOS = '<h1>Productos</h1>';

// ---------- provideRouter y Routes ----------
export const A18_PROVIDE_ROUTER: LiveCodeConfig = {
  title: 'provideRouter y Routes: qué componente va con cada dirección',
  steps: [
    {
      caption: "Línea 5: una ruta. path '' es la dirección vacía y muestra Inicio. En localhost:4200/ se ve «Bienvenido a La Espiga».",
      files: [rutas(R_INICIO), INICIO, OUTLET],
      active: 'app.routes.ts',
      highlight: [4],
      preview: H_INICIO,
      urls: ['/'],
    },
    {
      caption: "Línea 7: otra ruta. path 'productos' muestra Productos: la página cambia en localhost:4200/productos.",
      files: [rutas(R_INICIO, R_PRODUCTOS), INICIO, PRODUCTOS, OUTLET],
      active: 'app.routes.ts',
      preview: H_PRODUCTOS,
      urls: ['/productos'],
    },
    {
      caption: 'Línea 8 de app.config.ts: provideRouter(routes) le entrega la lista al router. ng new ya la deja así. Tu turno: cambia de dirección.',
      files: [rutas(R_INICIO, R_PRODUCTOS), config(false), INICIO, PRODUCTOS, OUTLET],
      active: 'app.config.ts',
      highlight: [7],
      preview: '%controles%' + segun(H_INICIO, H_PRODUCTOS),
      urls: ['/', '/productos'],
      controls: [ir('Ir a /', 0), ir('Ir a /productos', 1)],
    },
  ],
};

// ---------- RouterOutlet ----------
const HEADER = '<header>Panadería La Espiga</header>';
const FOOTER = '<footer>La Espiga · Bogotá</footer>';

export const A18_ROUTER_OUTLET: LiveCodeConfig = {
  title: 'RouterOutlet: el hueco donde aparece cada página',
  steps: [
    {
      caption: 'app.html solo tiene el encabezado. En /productos no aparece Productos: el router no tiene dónde ponerla.',
      files: [f('app.html', HEADER), appTs('RouterOutlet'), rutas(R_INICIO, R_PRODUCTOS), INICIO, PRODUCTOS],
      active: 'app.html',
      highlight: [0],
      preview: HEADER,
      urls: ['/productos'],
    },
    {
      caption: 'Línea 2: <router-outlet /> es el hueco. Ahora Productos aparece debajo del encabezado.',
      files: [f('app.html', HEADER, '<router-outlet />'), appTs('RouterOutlet'), rutas(R_INICIO, R_PRODUCTOS), INICIO, PRODUCTOS],
      active: 'app.html',
      preview: HEADER + H_PRODUCTOS,
      urls: ['/productos'],
    },
    {
      caption: 'Línea 3: un pie de página. Tu turno: cambia de dirección; el encabezado y el pie se quedan, solo cambia el hueco.',
      files: [f('app.html', HEADER, '<router-outlet />', FOOTER), appTs('RouterOutlet'), rutas(R_INICIO, R_PRODUCTOS), INICIO, PRODUCTOS],
      active: 'app.html',
      preview: '%controles%' + HEADER + segun(H_INICIO, H_PRODUCTOS) + FOOTER,
      urls: ['/', '/productos'],
      controls: [ir('Ir a /', 0), ir('Ir a /productos', 1)],
    },
  ],
};

// ---------- routerLink y routerLinkActive ----------
const NAV1 = f('app.html',
  '<nav>',
  '  <a routerLink="/">Inicio</a> ·',
  '  <a routerLink="/productos">Productos</a>',
  '</nav>',
  '<router-outlet />',
);
const NAV2 = f('app.html',
  '<nav>',
  '  <a routerLink="/" routerLinkActive="activo">Inicio</a> ·',
  '  <a routerLink="/productos" routerLinkActive="activo">Productos</a>',
  '</nav>',
  '<router-outlet />',
);
const NAV3 = f('app.html',
  '<nav>',
  '  <a routerLink="/" routerLinkActive="activo" [routerLinkActiveOptions]="{ exact: true }">Inicio</a> ·',
  '  <a routerLink="/productos" routerLinkActive="activo">Productos</a>',
  '</nav>',
  '<router-outlet />',
);
const CSS = f('app.css', '.activo { font-weight: bold; }');
const APP_LINK = appTs('RouterOutlet', 'RouterLink');
const APP_ACTIVO = appTs('RouterOutlet', 'RouterLink', 'RouterLinkActive');
const TOCAR = [ir('Tocar Inicio', 0), ir('Tocar Productos', 1)];

export const A18_ROUTER_LINK: LiveCodeConfig = {
  title: 'routerLink y routerLinkActive',
  steps: [
    {
      caption: 'Dos enlaces con routerLink (RouterLink va en los imports de app.ts). Tu turno: tócalos; la página cambia sin recargar.',
      files: [NAV1, APP_LINK, rutas(R_INICIO, R_PRODUCTOS), INICIO, PRODUCTOS],
      active: 'app.html',
      highlight: [1, 2],
      preview: '<nav><a>Inicio</a> · <a>Productos</a></nav>' + segun(H_INICIO, H_PRODUCTOS) + '%controles%',
      urls: ['/', '/productos'],
      controls: TOCAR,
    },
    {
      caption: 'Líneas 2 y 3: routerLinkActive="activo", y app.css pinta .activo en negrita. Tu turno: en /productos, Inicio también queda en negrita.',
      files: [NAV2, APP_ACTIVO, CSS, rutas(R_INICIO, R_PRODUCTOS), INICIO, PRODUCTOS],
      active: 'app.html',
      preview: `<nav><a><b>Inicio</b></a> · ${negrita('Productos', 1)}</nav>` + segun(H_INICIO, H_PRODUCTOS) + '%controles%',
      urls: ['/', '/productos'],
      controls: TOCAR,
      start: 1,
    },
    {
      caption: 'Línea 2: exact: true pide que la dirección sea exactamente /. Tu turno: ahora solo se marca el enlace de la página abierta.',
      files: [NAV3, APP_ACTIVO, CSS, rutas(R_INICIO, R_PRODUCTOS), INICIO, PRODUCTOS],
      active: 'app.html',
      preview: `<nav>${negrita('Inicio', 0)} · ${negrita('Productos', 1)}</nav>` + segun(H_INICIO, H_PRODUCTOS) + '%controles%',
      urls: ['/', '/productos'],
      controls: TOCAR,
      start: 1,
    },
  ],
};

// ---------- :id ----------
const DATOS = f('datos.ts',
  'export const PRODUCTOS = [',
  "  { id: 1, nombre: 'Pan de bono', precio: 2500 },",
  "  { id: 2, nombre: 'Almojábana', precio: 2200 },",
  "  { id: 3, nombre: 'Mantecada', precio: 3000 },",
  '];',
);
const DET_ID = pagina('detalle/detalle.ts', 'Detalle', 'app-detalle', ['<h1>Producto {{ id() }}</h1>'], { core: ['input'], cuerpo: ["  id = input('');"] });
const DET_TPL = ['@if (producto(); as p) {', '  <h1>{{ p.nombre }}</h1>', '  <p>Precio: {{ p.precio }}</p>', '}'];
const DET_BUSCA = ["  id = input('');", '  producto = computed(() => PRODUCTOS.find(p => p.id === Number(this.id())));'];
const DET_NOMBRE = pagina('detalle/detalle.ts', 'Detalle', 'app-detalle', DET_TPL, { core: ['computed', 'input'], otros: ["import { PRODUCTOS } from '../datos';"], cuerpo: DET_BUSCA });
const NOMBRES = [['Pan de bono', 2500], ['Almojábana', 2200], ['Mantecada', 3000]] as const;
const FICHA = (i: number) => `<h1>${NOMBRES[i][0]}</h1><p>Precio: ${NOMBRES[i][1]}</p>`;
const RUTAS_ID = rutas(R_INICIO, R_PRODUCTOS, R_DETALLE);
const IDS = ['/productos/0', '/productos/1', '/productos/2', '/productos/3'];
const UNO_DOS_TRES = [ir('/productos/1', 1), ir('/productos/2', 2), ir('/productos/3', 3)];

export const A18_PARAMETRO_ID: LiveCodeConfig = {
  title: 'Parámetros de ruta: :id con withComponentInputBinding e input()',
  steps: [
    {
      caption: "Línea 9: la ruta productos/:id muestra Detalle para /productos/1, /productos/2… En /productos/2 todavía dice solo «Producto».",
      files: [RUTAS_ID, pagina('detalle/detalle.ts', 'Detalle', 'app-detalle', ['<h1>Producto</h1>']), INICIO, PRODUCTOS],
      active: 'app.routes.ts',
      highlight: [8],
      preview: '<h1>Producto</h1>',
      urls: ['/productos/2'],
    },
    {
      caption: "Línea 8: id = input(''). Con withComponentInputBinding() en app.config.ts, el :id de la dirección llega ahí. Ahora dice «Producto 2».",
      files: [RUTAS_ID, DET_ID, config(true), INICIO, PRODUCTOS],
      active: 'detalle/detalle.ts',
      highlight: [4, 7],
      preview: '<h1>Producto 2</h1>',
      urls: ['/productos/2'],
    },
    {
      caption: 'Tu turno: cambia el número de la dirección. El mismo componente muestra otro id.',
      files: [RUTAS_ID, DET_ID, config(true), INICIO, PRODUCTOS],
      active: 'detalle/detalle.ts',
      highlight: [7],
      preview: '%controles%<h1>Producto %n%</h1>',
      start: 2,
      urls: IDS,
      controls: UNO_DOS_TRES,
    },
    {
      caption: 'Línea 15: el detalle busca el producto con Number(this.id()), porque el id llega como texto. Tu turno: cambia de producto.',
      files: [RUTAS_ID, DET_NOMBRE, DATOS, config(true), INICIO, PRODUCTOS],
      active: 'detalle/detalle.ts',
      preview: '%controles%' + segun('', FICHA(0), FICHA(1), FICHA(2)),
      start: 2,
      urls: IDS,
      controls: UNO_DOS_TRES,
    },
  ],
};

// ---------- ?q=pan ----------
const Q_UNO = pagina('productos/productos.ts', 'Productos', 'app-productos',
  ['<h1>Productos</h1>', '<a routerLink="/productos" [queryParams]="{ q: \'pan\' }">Solo pan</a>', "<p>Buscas: {{ q() ?? 'todo' }}</p>"],
  { core: ['input'], router: ['RouterLink'], cuerpo: ['  q = input<string>();'] });
const Q_LISTA = pagina('productos/productos.ts', 'Productos', 'app-productos',
  ['<h1>Productos</h1>', '<a routerLink="/productos" [queryParams]="{ q: \'pan\' }">Solo pan</a>', '<ul>', '  @for (p of lista(); track p.id) {',
    "    <li><a [routerLink]=\"['/productos', p.id]\">{{ p.nombre }}</a></li>", '  }', '</ul>'],
  {
    core: ['computed', 'input'], router: ['RouterLink'], otros: ["import { PRODUCTOS } from '../datos';"],
    cuerpo: ['  q = input<string>();', '  lista = computed(() => {', "    const filtro = (this.q() ?? '').toLowerCase();",
      '    return PRODUCTOS.filter(p => p.nombre.toLowerCase().includes(filtro));', '  });'],
  });
const SOLO_PAN = '<h1>Productos</h1><a>Solo pan</a>';
const FILTRO = [ir('/productos', 0), ir('Tocar «Solo pan»', 1), ir('/productos?q=man', 2)];

export const A18_QUERY_PARAMS: LiveCodeConfig = {
  title: 'Parámetros de query: ?q=pan',
  steps: [
    {
      caption: "Línea 9: [queryParams] arma el enlace /productos?q=pan. Línea 14: q = input<string>() lo recibe. Dice «Buscas: pan».",
      files: [Q_UNO, rutas(R_INICIO, R_PRODUCTOS), config(true), INICIO],
      active: 'productos/productos.ts',
      highlight: [8, 9, 13],
      preview: SOLO_PAN + '<p>Buscas: pan</p>',
      urls: ['/productos?q=pan'],
    },
    {
      caption: "Tu turno: sin ?q en la dirección, q() llega undefined y ?? 'todo' pone el texto de reemplazo.",
      files: [Q_UNO, rutas(R_INICIO, R_PRODUCTOS), config(true), INICIO],
      active: 'productos/productos.ts',
      highlight: [9],
      preview: '%controles%' + SOLO_PAN + '<p>Buscas: <span class="%n!==0?cv-oculto%">todo</span><span class="%n!==1?cv-oculto%">pan</span></p>',
      urls: ['/productos', '/productos?q=pan'],
      controls: [ir('/productos', 0), ir('Tocar «Solo pan»', 1)],
    },
    {
      caption: 'Líneas 20 a 23: lista se queda con los productos cuyo nombre contiene el filtro. Tu turno: prueba las tres direcciones.',
      files: [Q_LISTA, DATOS, rutas(R_INICIO, R_PRODUCTOS), config(true), INICIO],
      active: 'productos/productos.ts',
      preview: '%controles%' + SOLO_PAN + '<ul>'
        + '<li class="%n===2?cv-oculto%"><a>Pan de bono</a></li>'
        + '<li class="%n!==0?cv-oculto%"><a>Almojábana</a></li>'
        + '<li class="%n===1?cv-oculto%"><a>Mantecada</a></li></ul>',
      urls: ['/productos', '/productos?q=pan', '/productos?q=man'],
      controls: FILTRO,
    },
  ],
};

// ---------- navigate y navigateByUrl ----------
const NAV_CUERPO = (panes: boolean) => [
  '  private router = inject(Router);',
  ...DET_BUSCA,
  '',
  '  siguiente() {',
  "    this.router.navigate(['/productos', Number(this.id()) + 1]);",
  '  }',
  ...(panes ? ['', '  verPanes() {', "    this.router.navigateByUrl('/productos?q=pan');", '  }'] : []),
];
const DET_NAV = (panes: boolean) => pagina('detalle/detalle.ts', 'Detalle', 'app-detalle',
  [...DET_TPL, '<button (click)="siguiente()">Siguiente</button>', ...(panes ? ['<button (click)="verPanes()">Ver panes</button>'] : [])],
  { core: ['computed', 'inject', 'input'], router: ['Router'], otros: ["import { PRODUCTOS } from '../datos';"], cuerpo: NAV_CUERPO(panes) });
const NAV_URLS = ['', '/productos/1', '/productos/2', '/productos/3', '/productos/4', '', '', '', '', '/productos?q=pan'];

export const A18_NAVIGATE: LiveCodeConfig = {
  title: 'Navegar desde código: Router.navigate y navigateByUrl',
  steps: [
    {
      caption: 'El detalle del tema 4, en /productos/1: muestra Pan de bono y su precio. Todavía no tiene botones.',
      files: [DET_NOMBRE, DATOS, RUTAS_ID, config(true), INICIO, Q_LISTA],
      active: 'detalle/detalle.ts',
      highlight: [],
      preview: FICHA(0),
      urls: ['/productos/1'],
    },
    {
      caption: "Línea 12: un botón. Línea 16: inject(Router). Líneas 20 a 22: siguiente() navega a ['/productos', id + 1]. Tu turno: toca Siguiente.",
      files: [DET_NAV(false), DATOS, RUTAS_ID, config(true), INICIO, Q_LISTA],
      active: 'detalle/detalle.ts',
      preview: segun('', FICHA(0), FICHA(1), FICHA(2), '') + '%controles%',
      start: 1,
      urls: NAV_URLS,
      controls: [{ kind: 'boton', text: 'Siguiente', op: 'sumar', max: 4 }],
    },
    {
      caption: "Líneas 13 y 25 a 27: verPanes() usa navigateByUrl con la dirección entera, ?q=pan incluido. Tu turno: toca «Ver panes».",
      files: [DET_NAV(true), DATOS, RUTAS_ID, config(true), INICIO, Q_LISTA],
      active: 'detalle/detalle.ts',
      preview: segun('', FICHA(0), FICHA(1), FICHA(2), '', '', '', '', '', SOLO_PAN + '<ul><li><a>Pan de bono</a></li></ul>') + '%controles%',
      start: 1,
      urls: NAV_URLS,
      controls: [{ kind: 'boton', text: 'Siguiente', op: 'sumar', max: 4 }, ir('Ver panes', 9)],
    },
  ],
};

// ---------- children ----------
const CUENTA = (datos: boolean) => pagina('cuenta/cuenta.ts', 'Cuenta', 'app-cuenta',
  ['<h1>Mi cuenta</h1>', datos ? '<a routerLink="pedidos">Mis pedidos</a> ·' : '<a routerLink="pedidos">Mis pedidos</a>', ...(datos ? ['<a routerLink="datos">Mis datos</a>'] : []), '<router-outlet />'],
  { router: ['RouterOutlet', 'RouterLink'] });
const PEDIDOS = pagina('pedidos/pedidos.ts', 'Pedidos', 'app-pedidos', ['<p>Tienes 2 pedidos</p>']);
const DATOS_P = pagina('datos/datos.ts', 'Datos', 'app-datos', ['<p>Ana Gómez, Bogotá</p>']);
const R_CUENTA = (...hijas: string[]) => ['  {', "    path: 'cuenta',", '    component: Cuenta,', '    children: [', ...hijas, '    ],', '  },'];
const H_PED = "      { path: 'pedidos', component: Pedidos },";
const H_DAT = "      { path: 'datos', component: Datos },";
const H_VACIA = "      { path: '', redirectTo: 'pedidos', pathMatch: 'full' },";
const CUENTA_TOP = (datos: boolean) => `<h1>Mi cuenta</h1><a>Mis pedidos</a>${datos ? ' · <a>Mis datos</a>' : ''}`;

export const A18_CHILDREN: LiveCodeConfig = {
  title: 'Rutas hijas: children con un router-outlet anidado',
  steps: [
    {
      caption: "Líneas 8 a 14: la ruta cuenta tiene una hija, pedidos. Cuenta tiene su propio <router-outlet />: en /cuenta/pedidos ahí aparece Pedidos.",
      files: [rutas(R_INICIO, ...R_CUENTA(H_PED)), CUENTA(false), PEDIDOS, INICIO],
      active: 'app.routes.ts',
      preview: CUENTA_TOP(false) + '<p>Tienes 2 pedidos</p>',
      urls: ['/cuenta/pedidos'],
    },
    {
      caption: "Una segunda hija, datos, y su enlace. routerLink=\"datos\" no empieza por /: se suma a /cuenta. Tu turno: cambia de hija.",
      files: [rutas(R_INICIO, ...R_CUENTA(H_PED, H_DAT)), CUENTA(true), PEDIDOS, DATOS_P, INICIO],
      active: 'cuenta/cuenta.ts',
      preview: CUENTA_TOP(true) + segun('<p>Tienes 2 pedidos</p>', '<p>Ana Gómez, Bogotá</p>') + '%controles%',
      urls: ['/cuenta/pedidos', '/cuenta/datos'],
      controls: [ir('Tocar «Mis pedidos»', 0), ir('Tocar «Mis datos»', 1)],
    },
    {
      caption: "En /cuenta sola el hueco quedaba vacío. Línea 13: una hija vacía que redirige a pedidos. Tu turno: entra a /cuenta.",
      files: [rutas(R_INICIO, ...R_CUENTA(H_VACIA, H_PED, H_DAT)), CUENTA(true), PEDIDOS, DATOS_P, INICIO],
      active: 'app.routes.ts',
      preview: CUENTA_TOP(true) + segun('<p>Ana Gómez, Bogotá</p>', '<p>Tienes 2 pedidos</p>') + '%controles%',
      urls: ['/cuenta/datos', '/cuenta/pedidos'],
      controls: [ir('Tocar «Mis datos»', 0), ir('Entrar a /cuenta', 1)],
    },
  ],
};

// ---------- redirectTo ----------
const R_TIENDA = "  { path: 'tienda', redirectTo: 'productos' },";
const R_REDIR_MAL = "  { path: '', redirectTo: 'inicio' },";
const R_REDIR = "  { path: '', redirectTo: 'inicio', pathMatch: 'full' },";
const R_INICIO2 = "  { path: 'inicio', component: Inicio },";
const NG04014 = 'ERROR RuntimeError: NG04014: Invalid configuration of route \'{path: "", redirectTo: "inicio"}\': please provide \'pathMatch\'. The default value of \'pathMatch\' is \'prefix\', but often the intent is to use \'full\'.';

export const A18_REDIRECT: LiveCodeConfig = {
  title: "Redirecciones: redirectTo y pathMatch: 'full'",
  steps: [
    {
      caption: "Línea 8: quien entra a /tienda (una dirección vieja) termina en /productos. La barra cambia sola.",
      files: [rutas(R_INICIO, R_PRODUCTOS, R_TIENDA), INICIO, PRODUCTOS],
      active: 'app.routes.ts',
      preview: H_PRODUCTOS,
      urls: ['/productos'],
    },
    {
      caption: "Línea 6 de app.routes.ts: la dirección vacía debería llevar a /inicio, pero falta pathMatch. La página queda en blanco y la consola explica por qué.",
      files: [rutas(R_REDIR_MAL, R_INICIO2, R_PRODUCTOS, R_TIENDA), f(CONSOLA, NG04014), INICIO, PRODUCTOS],
      active: CONSOLA,
      highlight: [0],
      preview: '',
      urls: ['/'],
    },
    {
      caption: "Línea 6: con pathMatch: 'full' redirige solo si la dirección está completamente vacía. Tu turno: entra por / y por /tienda.",
      files: [rutas(R_REDIR, R_INICIO2, R_PRODUCTOS, R_TIENDA), INICIO, PRODUCTOS],
      active: 'app.routes.ts',
      preview: '%controles%' + segun(H_INICIO, H_PRODUCTOS),
      urls: ['/inicio', '/productos'],
      controls: [ir('Entrar a /', 0), ir('Entrar a /tienda', 1)],
    },
  ],
};

// ---------- '**' y NG04002 ----------
const OFERTAS = f('app.html',
  '<nav>',
  '  <a routerLink="/">Inicio</a> ·',
  '  <a routerLink="/productos">Productos</a> ·',
  '  <a routerLink="/ofertas">Ofertas</a>',
  '</nav>',
  '<router-outlet />',
);
const MENU3 = '<nav><a>Inicio</a> · <a>Productos</a> · <a>Ofertas</a></nav>';
const NO_EXISTE = '<h1>Esa página no existe</h1>';
const NO_ENCONTRADA = pagina('no-encontrada/no-encontrada.ts', 'NoEncontrada', 'app-no-encontrada', [NO_EXISTE]);

export const A18_RUTA_404: LiveCodeConfig = {
  title: "El error de una ruta que no existe: '**' y NG04002",
  steps: [
    {
      caption: 'Línea 4: un enlace a /ofertas, pero en app.routes.ts ninguna ruta se llama ofertas. Tu turno: toca Ofertas; no pasa nada.',
      files: [OFERTAS, rutas(R_INICIO, R_PRODUCTOS), APP_LINK, INICIO, PRODUCTOS],
      active: 'app.html',
      highlight: [3],
      preview: MENU3 + H_INICIO + '%controles%',
      urls: ['/'],
      controls: [{ kind: 'boton', text: 'Tocar Ofertas', op: 'nada' }],
    },
    {
      caption: 'La página y la dirección no cambiaron. La consola (F12) dice por qué: ninguna ruta coincide con ofertas.',
      files: [f(CONSOLA, "ERROR RuntimeError: NG04002: Cannot match any routes. URL Segment: 'ofertas'"), OFERTAS, rutas(R_INICIO, R_PRODUCTOS), APP_LINK, INICIO, PRODUCTOS],
      active: CONSOLA,
      highlight: [0],
      preview: MENU3 + H_INICIO,
      urls: ['/'],
    },
    {
      caption: "Línea 9: path '**' coincide con cualquier dirección. Va de última, para lo que no coincidió arriba. /ofertas muestra NoEncontrada.",
      files: [rutas(R_INICIO, R_PRODUCTOS, R_404), NO_ENCONTRADA, OFERTAS, APP_LINK, INICIO, PRODUCTOS],
      active: 'app.routes.ts',
      preview: MENU3 + NO_EXISTE,
      urls: ['/ofertas'],
    },
    {
      caption: "'**' movida a la línea 7, de primera: gana siempre. Tu turno: hasta /productos dice «Esa página no existe».",
      files: [rutas(R_404, R_INICIO, R_PRODUCTOS), NO_ENCONTRADA, OFERTAS, APP_LINK, INICIO, PRODUCTOS],
      active: 'app.routes.ts',
      preview: '%controles%' + MENU3 + NO_EXISTE,
      urls: ['/', '/productos'],
      controls: [ir('Ir a /', 0), ir('Ir a /productos', 1)],
    },
  ],
};
