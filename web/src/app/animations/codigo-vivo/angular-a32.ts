import { LiveCodeConfig, LiveFile, TERMINAL } from './codigo-vivo-model';

// Capítulo 32 de Angular: monorepos y microfrontends. Probado con Angular CLI 22.3.2 (8 dic 2026)
// en un workspace de laboratorio: ng generate application admin y ng generate library ui-espiga
// (salidas copiadas tal cual); la librería usa el builder @angular/build:library (sin ng-packagr)
// y tsconfig.json la busca en ./dist/ui-espiga; usarla sin construirla da «Could not resolve
// "ui-espiga"»; ng build ui-espiga, ng build admin, ng serve admin y ng test ui-espiga funcionan.
// NO se ejecutaron (no están instalados): Nx y @angular-architects/native-federation. Sus pasos
// muestran el código de su documentación oficial, sin salidas inventadas.

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });
const poner = (text: string, valor: number) => ({ kind: 'boton' as const, text, op: 'poner' as const, valor });

const ARBOL = (admin: boolean, lib: boolean) => f('Carpetas del workspace',
  'espiga/',
  '├── angular.json',
  '├── package.json',
  '├── tsconfig.json',
  '├── src/                 ← la tienda',
  ...(admin || lib ? ['└── projects/'] : []),
  ...(admin ? [lib ? '    ├── admin/           ← la aplicación de administración' : '    └── admin/           ← la aplicación de administración'] : []),
  ...(lib ? ['    └── ui-espiga/       ← componentes compartidos'] : []),
);

// Tema 1: qué es un monorepo.
export const A32_MONOREPO: LiveCodeConfig = {
  title: 'Un monorepo: varios proyectos en un solo repositorio',
  steps: [
    {
      caption: 'Hasta ahora: un workspace, una aplicación. Todo el código de la tienda vive en src/.',
      files: [ARBOL(false, false)],
      active: 'Carpetas del workspace',
    },
    {
      caption: 'La panadería quiere una segunda aplicación para administrar pedidos. En un monorepo vive en el mismo repositorio, dentro de projects/.',
      files: [ARBOL(true, false)],
      active: 'Carpetas del workspace',
    },
    {
      caption: 'Lo que usan las dos (la tarjeta de un producto, por ejemplo) va en una librería. Un solo package.json: las dos aplicaciones usan la misma versión de Angular.',
      files: [ARBOL(true, true)],
      active: 'Carpetas del workspace',
    },
  ],
};

// Tema 2: ng generate application.
export const A32_NG_G_APPLICATION: LiveCodeConfig = {
  title: 'ng generate application: otra aplicación en el mismo workspace',
  steps: [
    {
      caption: 'Dentro del workspace de la tienda, ng generate application crea una aplicación nueva en projects/admin (aquí, parte de lo que imprime).',
      files: [f(TERMINAL, '$ ng generate application admin')],
      active: TERMINAL,
      output: { cmd: 'ng generate application admin', lines: [
        'CREATE projects/admin/src/app/app.ts (288 bytes)',
        'CREATE projects/admin/src/app/app.html (20144 bytes)',
        'CREATE projects/admin/src/main.ts (222 bytes)',
        'CREATE projects/admin/src/app/app.config.ts (312 bytes)',
        'CREATE projects/admin/src/index.html (291 bytes)',
        'CREATE projects/admin/tsconfig.app.json (402 bytes)',
        'UPDATE angular.json (3734 bytes)',
        'UPDATE tsconfig.json (1037 bytes)',
      ] },
    },
    {
      caption: 'angular.json ahora tiene dos proyectos. Cada uno con su carpeta (root) y sus comandos (build, serve, test).',
      files: [f('angular.json', '"projects": {', '  "tienda": {', '    "projectType": "application",', '    "root": "",', '    "sourceRoot": "src"', '  },', '  "admin": {', '    "projectType": "application",', '    "root": "projects/admin",', '    "sourceRoot": "projects/admin/src"', '  }', '}')],
      active: 'angular.json',
      highlight: [6, 7, 8, 9],
    },
    {
      caption: 'Se elige el proyecto por su nombre: ng build admin construye solo la administración, en dist/admin.',
      files: [f('projects/admin/src/app/app.ts', "import { Component } from '@angular/core';", '', '@Component({', "  selector: 'app-root',", '  template: `<h1>Administración</h1>`,', '})', 'export class App {}')],
      active: 'projects/admin/src/app/app.ts',
      output: { cmd: 'ng build admin', lines: [
        'Initial chunk files | Names         |  Raw size | Estimated transfer size',
        '                    | Initial total | 194.41 kB |                53.06 kB',
        'Application bundle generation complete.',
        'Output location: dist/admin',
      ] },
    },
    {
      caption: 'Para trabajar en ella: ng serve admin. Las dos aplicaciones pueden correr a la vez en puertos distintos.',
      files: [f(TERMINAL, '$ ng serve admin --port 4201')],
      active: TERMINAL,
      output: { cmd: 'ng serve admin --port 4201', lines: ['Application bundle generation complete.', 'Watch mode enabled. Watching for file changes...', '  ➜  Local:   http://localhost:4201/'] },
    },
  ],
};

// Tema 3: ng generate library.
const LIB = f('projects/ui-espiga/src/lib/ui-espiga.ts',
  "import { Component, input } from '@angular/core';",
  '',
  '@Component({',
  "  selector: 'lib-tarjeta-producto',",
  '  template: `<article class="tarjeta"><h2>{{ nombre() }}</h2><p>{{ precio() }}</p></article>`,',
  "  styles: `.tarjeta { border: 1px solid #e0c9a6; border-radius: 8px; padding: 8px; }`,",
  '})',
  'export class TarjetaProducto {',
  '  nombre = input.required<string>();',
  '  precio = input.required<number>();',
  '}',
);

export const A32_NG_G_LIBRARY: LiveCodeConfig = {
  title: 'ng generate library: código compartido',
  steps: [
    {
      caption: 'Una librería no se abre en el navegador: guarda componentes y servicios que usan varias aplicaciones (aquí, parte de lo que imprime).',
      files: [f(TERMINAL, '$ ng generate library ui-espiga')],
      active: TERMINAL,
      output: { cmd: 'ng generate library ui-espiga', lines: [
        'CREATE projects/ui-espiga/package.json (217 bytes)',
        'CREATE projects/ui-espiga/tsconfig.lib.json (419 bytes)',
        'CREATE projects/ui-espiga/src/public-api.ts (76 bytes)',
        'CREATE projects/ui-espiga/src/lib/ui-espiga.ts (203 bytes)',
        'UPDATE angular.json (4459 bytes)',
        'UPDATE tsconfig.json (1252 bytes)',
      ] },
    },
    {
      caption: 'Cambiamos el componente de ejemplo por una tarjeta de producto con dos input.required (capítulo 8).',
      files: [LIB],
      active: 'projects/ui-espiga/src/lib/ui-espiga.ts',
      highlight: [3, 7, 8, 9],
    },
    {
      caption: 'public-api.ts es la puerta: solo lo que se exporta aquí se puede usar desde afuera.',
      files: [LIB, f('projects/ui-espiga/src/public-api.ts', '/*', ' * Public API Surface of ui-espiga', ' */', '', "export * from './lib/ui-espiga';")],
      active: 'projects/ui-espiga/src/public-api.ts',
      highlight: [4],
    },
    {
      caption: 'En tsconfig.json, la CLI agregó un atajo: importar «ui-espiga» significa la carpeta dist/ui-espiga, donde queda construida.',
      files: [f('tsconfig.json', '"compilerOptions": {', '  "paths": {', '    "ui-espiga": ["./dist/ui-espiga"]', '  }', '}')],
      active: 'tsconfig.json',
      highlight: [2],
      output: { cmd: 'ng build ui-espiga', lines: ['Compiling ui-espiga...', 'Library bundle generation complete.', 'Output location: dist/ui-espiga'] },
    },
  ],
};

// Tema 4: usar la librería desde las dos aplicaciones.
const USA = (titulo: string, nombre: string, precio: number) => [
  "import { Component } from '@angular/core';",
  "import { TarjetaProducto } from 'ui-espiga';",
  '',
  '@Component({',
  "  selector: 'app-root',",
  '  imports: [TarjetaProducto],',
  `  template: \`<h1>${titulo}</h1><lib-tarjeta-producto nombre="${nombre}" [precio]="${precio}" />\`,`,
  '})',
  'export class App {}',
];
const ADMIN = f('projects/admin/src/app/app.ts', ...USA('Administración', 'Pan de bono', 2500));
const TIENDA = f('src/app/app.ts', ...USA('Panadería La Espiga', 'Almojábana', 2200));

export const A32_USAR_LIBRERIA: LiveCodeConfig = {
  title: 'Una librería, dos aplicaciones',
  steps: [
    {
      caption: 'Se importa como un paquete: from \'ui-espiga\'. Sin ruta relativa ni ../..',
      files: [ADMIN],
      active: 'projects/admin/src/app/app.ts',
      highlight: [1, 5, 6],
    },
    {
      caption: 'Si construyes la aplicación antes que la librería, dist/ui-espiga no existe todavía.',
      files: [ADMIN],
      active: 'projects/admin/src/app/app.ts',
      output: { cmd: 'ng build admin', lines: [
        '✘ [ERROR] Could not resolve "ui-espiga"',
        '',
        '✘ [ERROR] TS2307: Cannot find module \'ui-espiga\' or its corresponding type declarations. [plugin angular-compiler]',
      ] },
    },
    {
      caption: 'Primero ng build ui-espiga, después la aplicación. La administración muestra la tarjeta.',
      files: [ADMIN],
      active: 'projects/admin/src/app/app.ts',
      preview: '<h1>Administración</h1><p><b>Pan de bono</b></p><p>2500</p>',
    },
    {
      caption: 'Tu turno: la tienda usa la misma tarjeta. Cambia de aplicación.',
      files: [ADMIN, TIENDA],
      active: 'src/app/app.ts',
      preview: '%controles%<div class="%n!==0?cv-oculto%"><h1>Administración</h1><p><b>Pan de bono</b></p><p>2500</p></div><div class="%n!==1?cv-oculto%"><h1>Panadería La Espiga</h1><p><b>Almojábana</b></p><p>2200</p></div>',
      urls: ['localhost:4201 (admin)', 'localhost:4200 (tienda)'],
      controls: [poner('Administración', 0), poner('Tienda', 1)],
    },
  ],
};

// Tema 5: Nx (no se instaló).
export const A32_NX: LiveCodeConfig = {
  title: 'Nx: herramientas para monorepos grandes',
  steps: [
    {
      caption: 'Nx es una herramienta aparte (de la empresa Nrwl, no del equipo de Angular). No se instaló en el laboratorio: estos son los comandos de su documentación.',
      files: [f(TERMINAL, '$ npx create-nx-workspace@latest espiga --template=nrwl/angular-template')],
      active: TERMINAL,
      highlight: [0],
    },
    {
      caption: 'Su plugin @nx/angular genera aplicaciones y librerías, igual que la CLI, en apps/ y libs/.',
      files: [f(TERMINAL, '$ nx g @nx/angular:app apps/admin', '$ nx g @nx/angular:lib libs/ui-espiga')],
      active: TERMINAL,
      highlight: [0, 1],
    },
    {
      caption: 'Lo que agrega: nx affected corre las pruebas solo de los proyectos que tu cambio tocó, y guarda en caché lo que ya se construyó.',
      files: [f(TERMINAL, '$ nx affected -t test', '$ nx graph')],
      active: TERMINAL,
      highlight: [0],
    },
    {
      caption: 'nx graph dibuja quién depende de quién. Con muchos proyectos, eso es lo que la CLI sola no da.',
      files: [f(TERMINAL, '$ nx affected -t test', '$ nx graph')],
      active: TERMINAL,
      highlight: [1],
      preview: '<p>admin → ui-espiga ← tienda</p><p>(dibujo del grafo de proyectos, según la documentación de Nx)</p>',
    },
  ],
};

// Tema 6: microfrontends con Native Federation (no se instaló).
const FED_CONFIG = f('projects/pedidos/federation.config.mjs',
  'import {',
  '  withNativeFederation,',
  '  fromPackageJson,',
  "} from '@angular-architects/native-federation/config';",
  '',
  'export default withNativeFederation({',
  "  name: 'pedidos',",
  '  exposes: {',
  "    './Component': './projects/pedidos/src/app/app.ts',",
  '  },',
  '  shared: fromPackageJson(),',
  '});',
);
const MANIFIESTO = f('public/federation.manifest.json', '{', '  "pedidos": "http://localhost:4201/remoteEntry.json"', '}');
const RUTA = f('app.routes.ts',
  'export const routes: Routes = [',
  '  {',
  "    path: 'pedidos',",
  "    loadComponent: () => loadRemoteModule('pedidos', './Component').then(m => m.App),",
  '  },',
  '];',
);

export const A32_NATIVE_FEDERATION: LiveCodeConfig = {
  title: 'Microfrontends con Native Federation',
  steps: [
    {
      caption: 'Un microfrontend es una parte de la página que otro equipo construye y publica por su cuenta. El «remoto» (pedidos) expone un componente.',
      files: [FED_CONFIG],
      active: 'projects/pedidos/federation.config.mjs',
      highlight: [6, 7, 8, 9],
    },
    {
      caption: 'El «host» (la tienda) tiene un manifiesto: el nombre de cada remoto y dónde está publicado.',
      files: [FED_CONFIG, MANIFIESTO],
      active: 'public/federation.manifest.json',
      highlight: [1],
    },
    {
      caption: 'La ruta carga el remoto como cualquier página perezosa (capítulo 19), pero desde otro servidor.',
      files: [FED_CONFIG, MANIFIESTO, RUTA],
      active: 'app.routes.ts',
      highlight: [3],
    },
    {
      caption: 'Resultado esperado según la documentación (no se ejecutó en el laboratorio): la tienda muestra la página de pedidos servida desde el puerto 4201.',
      files: [FED_CONFIG, MANIFIESTO, RUTA],
      active: 'app.routes.ts',
      preview: '%controles%<div class="%n!==0?cv-oculto%"><h1>Panadería La Espiga</h1></div><div class="%n!==1?cv-oculto%"><h1>Pedidos</h1><p>(componente que llegó de localhost:4201)</p></div>',
      urls: ['localhost:4200/', 'localhost:4200/pedidos'],
      controls: [poner('Inicio', 0), poner('Ir a /pedidos', 1)],
    },
  ],
};

// Tema 7: el criterio.
export const A32_CRITERIO: LiveCodeConfig = {
  title: '¿Monorepo, microfrontends o ninguno?',
  steps: [
    {
      caption: 'La pregunta no es técnica: es cuántos equipos trabajan en la misma aplicación y si necesitan publicar por separado.',
      files: [f('Decisión', 'Un equipo, una aplicación      → un workspace normal (lo de todo el curso)', 'Un equipo, varias aplicaciones  → monorepo con la CLI (projects/)', 'Muchos proyectos y pruebas lentas → Nx sobre el monorepo', 'Varios equipos que publican aparte → microfrontends')],
      active: 'Decisión',
    },
    {
      caption: 'Tu turno: elige el tamaño del equipo y mira qué conviene.',
      files: [f('Decisión', 'Un equipo, una aplicación      → un workspace normal (lo de todo el curso)', 'Un equipo, varias aplicaciones  → monorepo con la CLI (projects/)', 'Muchos proyectos y pruebas lentas → Nx sobre el monorepo', 'Varios equipos que publican aparte → microfrontends')],
      active: 'Decisión',
      preview: '%controles%<p class="%n!==0?cv-oculto%">Un workspace normal. Ni monorepo ni microfrontends.</p><p class="%n!==1?cv-oculto%">Monorepo con la CLI: tienda + admin + librería.</p><p class="%n!==2?cv-oculto%">Monorepo; si las pruebas tardan mucho, Nx.</p><p class="%n!==3?cv-oculto%">Microfrontends: cada equipo publica su parte.</p>',
      controls: [poner('1 persona', 0), poner('1 equipo, 2 apps', 1), poner('Muchas librerías', 2), poner('4 equipos', 3)],
    },
  ],
};
