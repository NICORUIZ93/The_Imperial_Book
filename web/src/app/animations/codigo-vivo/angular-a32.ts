import { CONSOLA, LiveCodeConfig, LiveFile, TERMINAL } from './codigo-vivo-model';

// Capítulo 32 de Angular: monorepos y microfrontends. Probado el 8 dic 2026 en /tmp/stage/lab-f32:
// - Angular CLI 22.3: ng new tienda, ng generate application admin, ng generate library ui-espiga,
//   el error de usar la librería sin construirla (Could not resolve "ui-espiga"), ng build de los
//   tres proyectos, ng serve admin y ng test ui-espiga. Páginas vistas con Playwright.
// - Nx 24.1.1 (create-nx-workspace --preset=angular-monorepo): generadores, caché y nx affected.
// - @angular-architects/native-federation 22.3.0: remoto «pedidos» y host «tienda»; el host cargó
//   el remoto en /pedidos con Playwright, y con el remoto apagado dio los errores [NF] copiados.
// Todas las salidas están copiadas de esas pruebas (algunas recortadas a las líneas que importan).

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });
const poner = (text: string, valor: number) => ({ kind: 'boton' as const, text, op: 'poner' as const, valor });

const tarjeta = (nombre: string, precio: number) =>
  `<div class="cv-tarjeta"><p><b>${nombre}</b></p><p>${precio}</p></div>`;

const ARBOL = (admin: boolean, lib: boolean) => f('Carpetas del workspace',
  'tienda/',
  '├── angular.json',
  '├── package.json',
  '├── src/                 ← la tienda',
  ...(admin || lib ? ['└── projects/'] : []),
  ...(admin ? [lib ? '    ├── admin/           ← la administración' : '    └── admin/           ← la administración'] : []),
  ...(lib ? ['    └── ui-espiga/       ← componentes compartidos'] : []),
);

// Tema 1: qué es un monorepo.
export const A32_MONOREPO: LiveCodeConfig = {
  title: 'Un monorepo: varios proyectos en un solo repositorio',
  steps: [
    {
      caption: 'El workspace de todo el curso: una sola aplicación, la tienda, en src/. Todavía no hay carpeta projects/.',
      files: [ARBOL(false, false)],
      active: 'Carpetas del workspace',
      output: { cmd: 'ls', lines: ['README.md', 'angular.json', 'node_modules', 'package.json', 'public', 'src', 'tsconfig.app.json', 'tsconfig.json', 'tsconfig.spec.json'] },
    },
    {
      caption: 'Líneas 5 y 6: aparece projects/admin, una segunda aplicación en el mismo repositorio (tema 2).',
      files: [ARBOL(true, false)],
      active: 'Carpetas del workspace',
      output: { cmd: 'ls projects', lines: ['admin'] },
    },
    {
      caption: 'Línea 7: projects/ui-espiga, la librería que usan las dos (tema 3). Un solo package.json para los tres proyectos.',
      files: [ARBOL(true, true)],
      active: 'Carpetas del workspace',
      output: { cmd: 'ls projects', lines: ['admin', 'ui-espiga'] },
    },
  ],
};

// Tema 2: ng generate application.
const ADMIN_SOLO = f('projects/admin/src/app/app.ts',
  "import { Component } from '@angular/core';",
  '',
  '@Component({',
  "  selector: 'app-root',",
  '  template: `<h1>Administración</h1>`,',
  '})',
  'export class App {}',
);

export const A32_NG_G_APPLICATION: LiveCodeConfig = {
  title: 'ng generate application: otra aplicación en el mismo workspace',
  steps: [
    {
      caption: 'Dentro de la carpeta de la tienda, ng generate application admin crea la aplicación en projects/admin y actualiza angular.json (parte de lo que imprime).',
      files: [f(TERMINAL, '$ ng generate application admin')],
      active: TERMINAL,
      output: { cmd: 'ng generate application admin', lines: [
        'CREATE projects/admin/src/app/app.ts (288 bytes)',
        'CREATE projects/admin/src/main.ts (222 bytes)',
        'CREATE projects/admin/src/index.html (291 bytes)',
        'CREATE projects/admin/tsconfig.app.json (402 bytes)',
        'UPDATE angular.json (3710 bytes)',
        'UPDATE tsconfig.json (1037 bytes)',
      ] },
    },
    {
      caption: 'Línea 5: su página solo dice «Administración». ng build admin la construye sola, en dist/admin.',
      files: [ADMIN_SOLO],
      active: 'projects/admin/src/app/app.ts',
      highlight: [4],
      output: { cmd: 'ng build admin', lines: [
        '                    | Initial total | 192.24 kB |                52.30 kB',
        'Application bundle generation complete. [15.790 seconds]',
        'Output location: /tmp/stage/lab-f32/tienda/dist/admin',
      ] },
    },
    {
      caption: 'ng serve admin --port 4201 la abre en otro puerto; la tienda sigue en el 4200. Esto es lo que se ve en localhost:4201.',
      files: [ADMIN_SOLO],
      active: 'projects/admin/src/app/app.ts',
      highlight: [],
      urls: ['localhost:4201'],
      preview: '<h1>Administración</h1>',
    },
  ],
};

// Tema 3: ng generate library.
const LIB = f('projects/ui-espiga/src/lib/ui-espiga.ts',
  "import { Component, input } from '@angular/core';",
  '',
  '@Component({',
  "  selector: 'lib-tarjeta-producto',",
  '  template: `',
  '    <article class="tarjeta">',
  '      <h2>{{ nombre() }}</h2>',
  '      <p>{{ precio() }}</p>',
  '    </article>',
  '  `,',
  '})',
  'export class TarjetaProducto {',
  '  nombre = input.required<string>();',
  '  precio = input.required<number>();',
  '}',
);
const LIB_SPEC = f('projects/ui-espiga/src/lib/ui-espiga.spec.ts',
  "import { TestBed } from '@angular/core/testing';",
  "import { TarjetaProducto } from './ui-espiga';",
  '',
  "describe('TarjetaProducto', () => {",
  "  it('muestra el nombre y el precio', async () => {",
  '    const fixture = TestBed.createComponent(TarjetaProducto);',
  "    fixture.componentRef.setInput('nombre', 'Pan de bono');",
  "    fixture.componentRef.setInput('precio', 2500);",
  '    await fixture.whenStable();',
  "    expect(fixture.nativeElement.textContent).toContain('Pan de bono');",
  '  });',
  '});',
);

export const A32_NG_G_LIBRARY: LiveCodeConfig = {
  title: 'ng generate library: código compartido',
  steps: [
    {
      caption: 'ng generate library ui-espiga crea la librería en projects/ui-espiga, con su public-api.ts (parte de lo que imprime).',
      files: [f(TERMINAL, '$ ng generate library ui-espiga')],
      active: TERMINAL,
      output: { cmd: 'ng generate library ui-espiga', lines: [
        'CREATE projects/ui-espiga/package.json (217 bytes)',
        'CREATE projects/ui-espiga/src/public-api.ts (76 bytes)',
        'CREATE projects/ui-espiga/src/lib/ui-espiga.spec.ts (547 bytes)',
        'CREATE projects/ui-espiga/src/lib/ui-espiga.ts (203 bytes)',
        'UPDATE angular.json (4435 bytes)',
        'UPDATE tsconfig.json (1252 bytes)',
      ] },
    },
    {
      caption: 'El componente de ejemplo pasa a ser una tarjeta con dos input.required (líneas 13 y 14). ng build ui-espiga la deja en dist/ui-espiga.',
      files: [LIB],
      active: 'projects/ui-espiga/src/lib/ui-espiga.ts',
      highlight: [3, 11, 12, 13],
      output: { cmd: 'ng build ui-espiga', lines: ['Compiling ui-espiga...', 'Library bundle generation complete. [11.310 seconds]', 'Output location: /tmp/stage/lab-f32/tienda/dist/ui-espiga'] },
    },
    {
      caption: 'Su prueba le da los datos con setInput (líneas 7 y 8) y busca «Pan de bono». ng test ui-espiga: pasa.',
      files: [LIB, LIB_SPEC],
      active: 'projects/ui-espiga/src/lib/ui-espiga.spec.ts',
      output: { cmd: 'ng test ui-espiga --watch=false', lines: [' Test Files  1 passed (1)', '      Tests  1 passed (1)'] },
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
  '  template: `',
  `    <h1>${titulo}</h1>`,
  `    <lib-tarjeta-producto nombre="${nombre}" [precio]="${precio}" />`,
  '  `,',
  '})',
  'export class App {}',
];
const ADMIN = f('projects/admin/src/app/app.ts', ...USA('Administración', 'Pan de bono', 2500));
const TIENDA = f('src/app/app.ts', ...USA('Panadería La Espiga', 'Almojábana', 2200));

export const A32_USAR_LIBRERIA: LiveCodeConfig = {
  title: 'Una librería, dos aplicaciones',
  steps: [
    {
      caption: 'La administración del tema 2, todavía sin la tarjeta: solo el título.',
      files: [ADMIN_SOLO],
      active: 'projects/admin/src/app/app.ts',
      urls: ['localhost:4201'],
      preview: '<h1>Administración</h1>',
    },
    {
      caption: 'Líneas 2, 6 y 9: se importa from \'ui-espiga\' y se usa la tarjeta. Pero dist/ui-espiga no existe todavía: ng build admin falla.',
      files: [ADMIN],
      active: 'projects/admin/src/app/app.ts',
      highlight: [1, 5, 8],
      output: { cmd: 'ng build admin', lines: [
        '✘ [ERROR] Could not resolve "ui-espiga"',
        '✘ [ERROR] TS2307: Cannot find module \'ui-espiga\' or its corresponding type declarations. [plugin angular-compiler]',
        '✘ [ERROR] NG1010: \'imports\' must be an array of components, directives, pipes, or NgModules.',
      ] },
    },
    {
      caption: 'Mismo código. Primero ng build ui-espiga, después ng build admin: ahora la administración muestra la tarjeta.',
      files: [ADMIN],
      active: 'projects/admin/src/app/app.ts',
      highlight: [],
      urls: ['localhost:4201'],
      preview: '<h1>Administración</h1>' + tarjeta('Pan de bono', 2500),
    },
    {
      caption: 'Tu turno: la tienda (src/app/app.ts) usa la misma tarjeta con la Almojábana. Cambia de aplicación.',
      files: [ADMIN, TIENDA],
      active: 'src/app/app.ts',
      highlight: [7, 8],
      preview: '%controles%<div class="%n!==0?cv-oculto%"><h1>Administración</h1>' + tarjeta('Pan de bono', 2500) + '</div><div class="%n!==1?cv-oculto%"><h1>Panadería La Espiga</h1>' + tarjeta('Almojábana', 2200) + '</div>',
      urls: ['localhost:4201 (admin)', 'localhost:4200 (tienda)'],
      controls: [poner('Administración', 0), poner('Tienda', 1)],
    },
  ],
};

// Tema 5: Nx 24.1.1 (instalado y probado en el laboratorio).
const NX_ADMIN = f('apps/admin/src/app/app.ts',
  "import { Component } from '@angular/core';",
  "import { TarjetaProducto } from '@espiga-nx/ui-espiga';",
  '',
  '@Component({',
  "  selector: 'app-root',",
  '  imports: [TarjetaProducto],',
  '  template: `',
  '    <h1>Administración</h1>',
  '    <lib-tarjeta-producto nombre="Pan de bono" [precio]="2500" />',
  '  `,',
  '})',
  'export class App {}',
);

export const A32_NX: LiveCodeConfig = {
  title: 'Nx: herramientas para monorepos grandes',
  steps: [
    {
      caption: 'create-nx-workspace crea el workspace con la tienda en apps/tienda e instala todo (con Angular 22.2, la que trae Nx 24.1.1).',
      files: [f(TERMINAL, '$ npx create-nx-workspace@24.1.1 espiga-nx --preset=angular-monorepo --appName=tienda --style=css --bundler=esbuild --e2eTestRunner=none --unitTestRunner=vitest --ssr=false --nxCloud=skip --interactive=false --aiAgents=none --linter=none --formatter=none')],
      active: TERMINAL,
      output: { cmd: 'npx create-nx-workspace@24.1.1 espiga-nx --preset=angular-monorepo --appName=tienda --style=css --bundler=esbuild --e2eTestRunner=none --unitTestRunner=vitest --ssr=false --nxCloud=skip --interactive=false --aiAgents=none --linter=none --formatter=none', lines: [
        ' NX   Creating your v24.1.1 workspace.',
        '✔ Installing dependencies with npm',
        '✔ Successfully created the workspace: espiga-nx',
      ] },
    },
    {
      caption: 'Línea 2 de la terminal: los generadores de Nx crean la administración en apps/ y la librería en libs/.',
      files: [f(TERMINAL, '$ npx nx g @nx/angular:application apps/admin --unitTestRunner=none', '$ npx nx g @nx/angular:library libs/ui-espiga --unitTestRunner=none')],
      active: TERMINAL,
      highlight: [1],
      output: { cmd: 'npx nx g @nx/angular:library libs/ui-espiga --unitTestRunner=none', lines: [
        ' NX  Generating @nx/angular:library',
        'CREATE libs/ui-espiga/src/index.ts',
        'UPDATE tsconfig.base.json',
        'CREATE libs/ui-espiga/src/lib/ui-espiga/ui-espiga.ts',
      ] },
    },
    {
      caption: 'Línea 2: el alias de Nx es @espiga-nx/ui-espiga y apunta al código fuente, así que no hay que construir la librería antes.',
      files: [NX_ADMIN],
      active: 'apps/admin/src/app/app.ts',
      highlight: [1],
      urls: ['dist/apps/admin'],
      preview: '<h1>Administración</h1>' + tarjeta('Pan de bono', 2500),
    },
    {
      caption: 'La caché: la segunda vez que construyes sin cambios, Nx copia el resultado guardado. Tardó 47 ms.',
      files: [NX_ADMIN, f(TERMINAL, '$ npx nx run-many -t build', '$ npx nx run-many -t build --output-style=static')],
      active: TERMINAL,
      highlight: [1],
      output: { cmd: 'npx nx run-many -t build --output-style=static', lines: [
        '> nx run tienda:build:production  [local cache]',
        'Nx read the output from the cache instead of running the command for 2 out of 2 tasks.',
        '  Run duration:      47ms',
      ] },
    },
    {
      caption: 'Con un cambio en la tarjeta (sin commit), nx affected dice que se afectan la librería y las dos aplicaciones que la usan.',
      files: [NX_ADMIN, f(TERMINAL, '$ npx nx show projects --affected')],
      active: TERMINAL,
      output: { cmd: 'npx nx show projects --affected', lines: ['["ui-espiga","tienda","admin"]'] },
    },
  ],
};

// Tema 6: microfrontends con Native Federation 22.3.0 (instalado y probado en el laboratorio).
const FED_CONFIG = f('projects/pedidos/federation.config.mjs',
  'import {',
  '  withNativeFederation,',
  '  fromPackageJson,',
  "} from '@angular-architects/native-federation/config';",
  '',
  'export default withNativeFederation({',
  "  name: 'pedidos',",
  '',
  '  exposes: {',
  "    './Component': './projects/pedidos/src/app/app.ts',",
  '  },',
  '',
  "  shared: fromPackageJson().patch(['@angular/*'], { includeSecondaries: { keepAll: true } }),",
  '',
  "  skip: ['rxjs/ajax', 'rxjs/fetch', 'rxjs/testing', 'rxjs/webSocket'],",
  '',
  '  features: {',
  '    denseChunking: true,',
  '    denseExternals: true,',
  '    strictImports: false,',
  '  },',
  '});',
);
const MANIFIESTO = f('public/federation.manifest.json', '{', '  "pedidos": "http://localhost:4201/remoteEntry.json"', '}');
const RUTA = f('src/app/app.routes.ts',
  "import { Routes } from '@angular/router';",
  "import { loadRemoteModule } from '@angular-architects/native-federation';",
  '',
  'export const routes: Routes = [',
  '  {',
  "    path: 'pedidos',",
  "    loadComponent: () => loadRemoteModule('pedidos', './Component').then((m) => m.App),",
  '  },',
  '];',
);
const HOST = '<h1>Panadería La Espiga</h1><p><a href="#">Ver pedidos</a></p>';

export const A32_NATIVE_FEDERATION: LiveCodeConfig = {
  title: 'Microfrontends con Native Federation',
  steps: [
    {
      caption: 'ng add convierte la aplicación pedidos en remoto. En su federation.config.mjs, exposes (líneas 9 a 11) dice qué ofrece: su componente App.',
      files: [FED_CONFIG],
      active: 'projects/pedidos/federation.config.mjs',
      highlight: [8, 9, 10],
      output: { cmd: 'ng add @angular-architects/native-federation@22.3.0 --project pedidos --port 4201 --type remote', lines: [
        'CREATE projects/pedidos/federation.config.mjs (812 bytes)',
        'CREATE projects/pedidos/src/bootstrap.ts (219 bytes)',
        'UPDATE angular.json (3912 bytes)',
        'UPDATE projects/pedidos/src/main.ts (255 bytes)',
      ] },
    },
    {
      caption: 'La tienda se vuelve host (--type dynamic-host). Su manifiesto dice dónde está publicado pedidos: el puerto 4201.',
      files: [FED_CONFIG, MANIFIESTO],
      active: 'public/federation.manifest.json',
      highlight: [1],
      output: { cmd: 'ng g @angular-architects/native-federation:init --project tienda --port 4200 --type dynamic-host', lines: [
        'CREATE public/federation.manifest.json (56 bytes)',
        'CREATE federation.config.mjs (735 bytes)',
        'CREATE src/bootstrap.ts (222 bytes)',
        'UPDATE src/main.ts (279 bytes)',
      ] },
    },
    {
      caption: 'Línea 7: la ruta /pedidos carga el componente con loadRemoteModule. Tu turno: con el remoto servido en el 4201, toca «Ver pedidos».',
      files: [FED_CONFIG, MANIFIESTO, RUTA],
      active: 'src/app/app.routes.ts',
      highlight: [1, 6],
      preview: '%controles%' + HOST + '<div class="%n!==1?cv-oculto%"><p><b>Pedidos</b></p><p>Pan de bono x 2</p></div>',
      urls: ['localhost:4200/', 'localhost:4200/pedidos'],
      controls: [poner('Inicio', 0), poner('Ver pedidos', 1)],
    },
    {
      caption: 'El mismo código con el puerto 4201 apagado: la tienda abre, pero /pedidos no carga y la consola muestra el error de Native Federation.',
      files: [FED_CONFIG, MANIFIESTO, RUTA, f(CONSOLA,
        'Failed to load resource: net::ERR_CONNECTION_REFUSED',
        "[NF][6]: Failed to load module pedidos/./Component:  {error: NFError: Remote 'pedidos' is not initialized.",
        'ERROR NFError: Failed to load module pedidos/./Component')],
      active: CONSOLA,
      urls: ['localhost:4200/'],
      preview: HOST,
    },
  ],
};

// Tema 7: el criterio.
const DECISION = f('Decisión',
  'Un equipo, una aplicación          → un workspace normal (lo de todo el curso)',
  'Un equipo, varias aplicaciones     → monorepo con la CLI (projects/)',
  'Muchos proyectos y builds lentos   → Nx sobre el monorepo',
  'Varios equipos que publican aparte → microfrontends',
);

export const A32_CRITERIO: LiveCodeConfig = {
  title: '¿Monorepo, microfrontends o ninguno?',
  steps: [
    {
      caption: 'La pregunta no es técnica: es cuántas aplicaciones y cuántos equipos hay. Para la panadería de hoy, la línea 1.',
      files: [DECISION],
      active: 'Decisión',
      highlight: [0],
      preview: '<p>Una persona, una tienda: un workspace normal. Ni monorepo ni microfrontends.</p>',
    },
    {
      caption: 'Tu turno: elige la situación y mira qué conviene.',
      files: [DECISION],
      active: 'Decisión',
      highlight: [],
      preview: '%controles%<p class="%n!==0?cv-oculto%">Un workspace normal. Ni monorepo ni microfrontends.</p><p class="%n!==1?cv-oculto%">Monorepo con la CLI: tienda + admin + librería ui-espiga.</p><p class="%n!==2?cv-oculto%">Monorepo con Nx: caché y nx affected.</p><p class="%n!==3?cv-oculto%">Microfrontends: cada equipo publica su remoto.</p>',
      controls: [poner('1 persona', 0), poner('1 equipo, 2 apps', 1), poner('40 librerías', 2), poner('4 equipos', 3)],
    },
  ],
};
