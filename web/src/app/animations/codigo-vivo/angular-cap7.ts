import { CONSOLA, LiveCodeConfig, LiveFile } from './codigo-vivo-model';

// Capítulo 7 de Angular: rutas. Probado con Angular 22.3 (8 dic 2026): app.routes.ts
// con component, <router-outlet />, routerLink, una ruta con :id leída con input()
// gracias a withComponentInputBinding(), y el error NG04002 al ir a una ruta que no
// existe (sale en la consola del navegador), que se arregla con path '**'.

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });

const rutas = (...extra: string[]) => f('app.routes.ts',
  "import { Routes } from '@angular/router';",
  "import { Inicio } from './inicio/inicio';",
  "import { Productos } from './productos/productos';",
  ...extra.filter(l => l.startsWith('import')),
  '',
  'export const routes: Routes = [',
  "  { path: '', component: Inicio },",
  "  { path: 'productos', component: Productos },",
  ...extra.filter(l => l.startsWith('  {')),
  '];',
);
const NAV = ['<nav>', '  <a routerLink="/">Inicio</a>', '  <a routerLink="/productos">Productos</a>', '</nav>'];
const APP_HTML = f('app.html', ...NAV, '<router-outlet />');
const ir = (text: string, valor: number) => ({ kind: 'boton' as const, text, op: 'poner' as const, valor });
const PAGINAS = '%controles%<div class="%n!==0?cv-oculto%"><h1>Inicio</h1></div><div class="%n!==1?cv-oculto%"><h1>Productos</h1></div>';

export const NG_RUTAS: LiveCodeConfig = {
  title: 'Rutas: una página distinta para cada dirección',
  steps: [
    {
      caption: 'app.routes.ts dice qué componente va en cada dirección. path vacío es la página de inicio.',
      files: [rutas(), APP_HTML],
      active: 'app.routes.ts',
      highlight: [5, 6],
    },
    {
      caption: '<router-outlet /> es el hueco donde Angular pone el componente de la dirección actual.',
      files: [rutas(), f('app.html', '<router-outlet />')],
      active: 'app.html',
      highlight: [0],
      preview: '<h1>Inicio</h1>',
    },
    {
      caption: 'routerLink cambia de página sin recargar. Hay que importar RouterLink en el componente.',
      files: [rutas(), APP_HTML],
      active: 'app.html',
      preview: PAGINAS,
      urls: ['/', '/productos'],
      controls: [ir('Inicio', 0), ir('Productos', 1)],
    },
    {
      caption: 'Tu turno: navega. Mira la barra de direcciones: cambia la ruta y cambia el componente.',
      files: [rutas(), APP_HTML],
      active: 'app.routes.ts',
      highlight: [5, 6],
      preview: PAGINAS,
      urls: ['/', '/productos'],
      controls: [ir('Inicio', 0), ir('Productos', 1)],
    },
  ],
};

const DETALLE = f('detalle.ts',
  "import { Component, input } from '@angular/core';",
  '',
  '@Component({',
  "  selector: 'app-detalle',",
  "  templateUrl: './detalle.html',",
  '})',
  'export class Detalle {',
  "  id = input('');",
  '}',
);
const CONFIG = f('app.config.ts',
  "import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';",
  "import { provideRouter, withComponentInputBinding } from '@angular/router';",
  "import { routes } from './app.routes';",
  '',
  'export const appConfig: ApplicationConfig = {',
  '  providers: [',
  '    provideBrowserGlobalErrorListeners(),',
  '    provideRouter(routes, withComponentInputBinding())',
  '  ]',
  '};',
);
const RUTA_ID = ["import { Detalle } from './detalle/detalle';", "  { path: 'productos/:id', component: Detalle },"];

export const NG_PARAMETRO: LiveCodeConfig = {
  title: 'Una ruta con un dato: productos/:id',
  steps: [
    {
      caption: ':id es un hueco en la dirección: productos/7, productos/12… Todas van al componente Detalle.',
      files: [rutas(...RUTA_ID), DETALLE],
      active: 'app.routes.ts',
      highlight: [3, 8],
    },
    {
      caption: 'withComponentInputBinding() hace que ese hueco llegue como un input con el mismo nombre.',
      files: [rutas(...RUTA_ID), DETALLE, CONFIG],
      active: 'app.config.ts',
      highlight: [1, 7],
    },
    {
      caption: 'En Detalle, id = input() recibe el 7 de la dirección.',
      files: [rutas(...RUTA_ID), DETALLE, f('detalle.html', '<h1>Producto {{ id() }}</h1>'), CONFIG],
      active: 'detalle.html',
      highlight: [0],
      preview: '%controles%<h1>Producto %n%</h1>',
      start: 7,
      urls: ['/productos/0', '/productos/1', '/productos/2', '/productos/3', '/productos/4', '/productos/5', '/productos/6', '/productos/7', '/productos/8', '/productos/9'],
    },
    {
      caption: 'Tu turno: un enlace a cada producto. El mismo componente muestra datos distintos según la dirección.',
      files: [rutas(...RUTA_ID), DETALLE, f('detalle.html', '<h1>Producto {{ id() }}</h1>'), f('productos.html', '<a routerLink="/productos/3">Producto 3</a>', '<a routerLink="/productos/7">Producto 7</a>')],
      active: 'productos.html',
      preview: '%controles%<h1>Producto %n%</h1>',
      start: 7,
      urls: ['/productos/0', '/productos/1', '/productos/2', '/productos/3', '/productos/4', '/productos/5', '/productos/6', '/productos/7', '/productos/8', '/productos/9'],
      controls: [ir('Producto 3', 3), ir('Producto 7', 7)],
    },
  ],
};

export const NG_RUTA_404: LiveCodeConfig = {
  title: 'El error de una ruta que no existe',
  steps: [
    {
      caption: 'Un enlace va a /ofertas, pero en app.routes.ts no hay ninguna ruta ofertas.',
      files: [rutas(), f('app.html', ...NAV.slice(0, 3), '  <a routerLink="/ofertas">Ofertas</a>', '</nav>', '<router-outlet />')],
      active: 'app.html',
      highlight: [3],
      preview: '<h1>Inicio</h1>',
    },
    {
      caption: 'Al tocarlo no pasa nada en la página. La consola del navegador (F12) dice por qué.',
      files: [f(CONSOLA, "ERROR RuntimeError: NG04002: Cannot match any routes. URL Segment: 'ofertas'"), rutas()],
      active: CONSOLA,
      highlight: [0],
      preview: '<h1>Inicio</h1>',
    },
    {
      caption: "path: '**' atrapa cualquier dirección que no coincida con las de arriba. Va siempre al final.",
      files: [rutas("import { NoEncontrada } from './no-encontrada/no-encontrada';", "  { path: '**', component: NoEncontrada },")],
      active: 'app.routes.ts',
      highlight: [3, 8],
      preview: '<h1>Esa página no existe</h1>',
      urls: ['/ofertas'],
    },
  ],
};
