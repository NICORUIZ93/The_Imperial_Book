import { LiveCodeConfig, LiveFile, TERMINAL } from './codigo-vivo-model';

// Capítulo 12 de Angular: rendimiento y SSR. Probado con Angular 22.3 (8 dic 2026):
// @defer (on viewport) con @placeholder crea un trozo aparte («Lazy chunk files:
// comentarios» en ng build); loadComponent en una ruta hace lo mismo con una página;
// si el componente también se usa fuera del @defer, deja de cargarse aparte sin avisar.
// `ng new --ssr` crea server.ts, main.server.ts, app.config.server.ts y app.routes.server.ts.

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });

const DEFER = ['<h1>Producto</h1>', '@defer (on viewport) {', '  <app-comentarios />', '} @placeholder {', '  <p>Los comentarios cargan al bajar</p>', '}'];
const BUILD_DEFER = f(TERMINAL,
  '$ ng build',
  'Initial chunk files | Names         |  Raw size',
  'main-NPCVS3YC.js    | main          |  92.03 kB',
  '                    | Initial total | 207.74 kB',
  'Lazy chunk files    | Names         |  Raw size',
  'chunk-ZPOX2I7Q.js   | comentarios   | 321 bytes',
);
const poner = (text: string, valor: number) => ({ kind: 'boton' as const, text, op: 'poner' as const, valor });

export const NG_DEFER: LiveCodeConfig = {
  title: '@defer: cargar una parte solo cuando hace falta',
  steps: [
    {
      caption: 'Una página carga todo su código al abrir. Lo que está abajo (los comentarios) puede esperar.',
      files: [f('app.html', '<h1>Producto</h1>', '<app-comentarios />')],
      active: 'app.html',
      highlight: [1],
      preview: '<h1>Producto</h1><p>Muchos comentarios…</p>',
    },
    {
      caption: '@defer (on viewport) carga los comentarios cuando aparecen en pantalla. @placeholder se ve mientras tanto.',
      files: [f('app.html', ...DEFER)],
      active: 'app.html',
      highlight: [1, 2, 3, 4, 5],
      preview: '<h1>Producto</h1><p class="%n!==0?cv-oculto%">Los comentarios cargan al bajar</p><p class="%n!==1?cv-oculto%">Muchos comentarios…</p>%controles%',
      controls: [poner('Arriba de la página', 0), poner('Bajar hasta los comentarios', 1)],
    },
    {
      caption: 'ng build lo confirma: comentarios salió del código inicial a un trozo aparte (Lazy chunk).',
      files: [BUILD_DEFER, f('app.html', ...DEFER)],
      active: TERMINAL,
      highlight: [4, 5],
    },
  ],
};

export const NG_RUTA_LAZY: LiveCodeConfig = {
  title: 'loadComponent: una página que se carga al visitarla',
  steps: [
    {
      caption: 'Con component, el código de Productos viaja al abrir la aplicación, aunque nadie entre ahí.',
      files: [f('app.routes.ts', "import { Routes } from '@angular/router';", "import { Inicio } from './inicio/inicio';", "import { Productos } from './productos/productos';", '', 'export const routes: Routes = [', "  { path: '', component: Inicio },", "  { path: 'productos', component: Productos },", '];')],
      active: 'app.routes.ts',
      highlight: [2, 6],
    },
    {
      caption: 'Con loadComponent e import(), Productos se descarga la primera vez que alguien entra a /productos.',
      files: [f('app.routes.ts', "import { Routes } from '@angular/router';", "import { Inicio } from './inicio/inicio';", '', 'export const routes: Routes = [', "  { path: '', component: Inicio },", "  { path: 'productos', loadComponent: () => import('./productos/productos').then(m => m.Productos) },", '];')],
      active: 'app.routes.ts',
      highlight: [5],
    },
    {
      caption: 'ng build: productos ahora es un Lazy chunk.',
      files: [f(TERMINAL, '$ ng build', '                    | Initial total | 196.06 kB', 'Lazy chunk files    | Names         |  Raw size', 'chunk-GMD5SWZQ.js   | productos     | 382 bytes')],
      active: TERMINAL,
      highlight: [2, 3],
    },
  ],
};

export const NG_DEFER_ROTO: LiveCodeConfig = {
  title: 'El error que no avisa: usar el componente también afuera',
  steps: [
    {
      caption: 'Además del @defer, se puso <app-comentarios /> al final de la página.',
      files: [f('app.html', ...DEFER, '<app-comentarios />')],
      active: 'app.html',
      highlight: [6],
    },
    {
      caption: 'Compila sin errores ni avisos… pero ng build ya no muestra ningún Lazy chunk: todo vuelve al inicio.',
      files: [f(TERMINAL, '$ ng build', 'Initial chunk files | Names         |  Raw size', '                    | Initial total | 206.78 kB', 'Application bundle generation complete.'), f('app.html', ...DEFER, '<app-comentarios />')],
      active: TERMINAL,
      highlight: [2],
    },
    {
      caption: 'Para que algo cargue aparte, solo debe usarse dentro del @defer. Revisa la salida de ng build.',
      files: [BUILD_DEFER, f('app.html', ...DEFER)],
      active: TERMINAL,
      highlight: [4, 5],
    },
  ],
};
