import { CONSOLA, LiveCodeConfig, LiveFile } from './codigo-vivo-model';

// Capítulo 29 de Angular: SSR e hidratación. Probado el 8 dic 2026 con Angular 22.3.2 y
// @angular/ssr 22.3.0: el esquema de ng add (ng g @angular/ssr:ng-add --skip-install, porque en el
// laboratorio no se instalan paquetes; express 5 y sus tipos se tomaron de otra carpeta), ng build
// con Browser y Server bundles, el 400 real con allowedHosts vacío, el HTML que manda el servidor
// (curl), el mensaje real de hidratación, @defer (hydrate on viewport / interaction) (el trozo de
// opiniones se pide al bajar o al tocar, y el clic se repite), la caché de transferencia (ng-state;
// el navegador no vuelve a pedir productos.json, con withNoHttpTransferCache sí), isPlatformServer y
// TransferState, RenderMode por ruta (ssg, ssr y vacío), el error de getPrerenderParams y el error
// real de localStorage al prerenderizar.

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });
const poner = (text: string, valor: number) => ({ kind: 'boton' as const, text, op: 'poner' as const, valor });

/** app.ts con los imports pedidos y el cuerpo de la clase. */
const app = (imports: string[], body: string[], extra: string[] = []) => f('app.ts',
  ...imports,
  '',
  '@Component({',
  "  selector: 'app-root',",
  ...extra,
  "  templateUrl: './app.html',",
  '})',
  'export class App {',
  ...body,
  '}',
);
const CORE = "import { Component } from '@angular/core';";
const PAGINA = '<h1>Panadería La Espiga</h1><p>Pan de bono recién horneado.</p>';
const HTML_BASE = f('app.html', '<h1>Panadería La Espiga</h1>', '<p>Pan de bono recién horneado.</p>');

// ---------- ng add ----------
export const A29_NG_ADD: LiveCodeConfig = {
  title: 'ng add @angular/ssr: los archivos que crea',
  steps: [
    {
      caption: 'La tienda sin SSR: una página mínima que arma el navegador.',
      files: [app([CORE], []), HTML_BASE],
      active: 'app.html',
      preview: PAGINA,
    },
    {
      caption: 'ng add @angular/ssr agrega SSR: crea 4 archivos (CREATE) y cambia 4 (UPDATE). La página se ve igual.',
      files: [app([CORE], []), HTML_BASE],
      active: 'app.html',
      output: { cmd: 'ng add @angular/ssr', lines: [
        'CREATE src/main.server.ts (292 bytes)',
        'CREATE src/app/app.config.server.ts (426 bytes)',
        'CREATE src/app/app.routes.server.ts (166 bytes)',
        'CREATE src/server.ts (1609 bytes)',
        'UPDATE angular.json (2156 bytes)',
        'UPDATE tsconfig.app.json (416 bytes)',
        'UPDATE package.json (1029 bytes)',
        'UPDATE src/app/app.config.ts (406 bytes)',
      ] },
    },
    {
      caption: 'Archivo nuevo app.routes.server.ts: una sola regla, todas las rutas (**) se arman al construir (Prerender).',
      files: [f('app.routes.server.ts',
        "import { RenderMode, ServerRoute } from '@angular/ssr';",
        '',
        'export const serverRoutes: ServerRoute[] = [',
        '  {',
        "    path: '**',",
        '    renderMode: RenderMode.Prerender,',
        '  },',
        '];',
      )],
      active: 'app.routes.server.ts',
      highlight: [4, 5],
      preview: PAGINA,
    },
    {
      caption: 'app.config.ts, líneas 4 y 10: ng add agregó provideClientHydration(), para que el navegador reutilice el HTML del servidor.',
      files: [f('app.config.ts',
        "import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';",
        "import { provideRouter } from '@angular/router';",
        "import { routes } from './app.routes';",
        "import { provideClientHydration } from '@angular/platform-browser';",
        '',
        'export const appConfig: ApplicationConfig = {',
        '  providers: [',
        '    provideBrowserGlobalErrorListeners(),',
        '    provideRouter(routes),',
        '    provideClientHydration(),',
        '  ],',
        '};',
      )],
      active: 'app.config.ts',
      highlight: [3, 9],
      preview: PAGINA,
    },
  ],
};

// ---------- Construir y servir ----------
const ANGULAR_JSON = (hosts: string) => f('angular.json (fragmento)',
  '"server": "src/main.server.ts",',
  '"outputMode": "server",',
  '"security": {',
  `  "allowedHosts": ${hosts}`,
  '},',
  '"ssr": {',
  '  "entry": "src/server.ts"',
  '}',
);

export const A29_SERVIR: LiveCodeConfig = {
  title: 'Construir y servir una aplicación con SSR',
  steps: [
    {
      caption: 'ng build arma dos programas: Browser bundles (navegador) y Server bundles (Node). Y prerenderiza 1 ruta: el inicio.',
      files: [HTML_BASE, ANGULAR_JSON('[]')],
      active: 'app.html',
      output: { cmd: 'ng build', lines: [
        'Browser bundles',
        'main-VEPJGUXM.js     | main             | 232.56 kB |                64.74 kB',
        'Server bundles',
        'server.mjs           | server           | 968.92 kB |',
        'main.server.mjs      | main.server      | 280.90 kB |',
        'Prerendered 1 static route.',
        'Application bundle generation complete. [30.966 seconds]',
      ] },
    },
    {
      caption: 'Se enciende el servidor con Node y se pide la página. allowedHosts está vacío ([]): responde 400.',
      files: [HTML_BASE, ANGULAR_JSON('[]')],
      active: 'angular.json (fragmento)',
      highlight: [3],
      output: { cmd: 'PORT=4629 node dist/mi-primera-app/server/server.mjs', lines: [
        'Node Express server listening on http://localhost:4629',
        'ERROR: Bad Request ("http://localhost:4629/").',
        'Header "host" with value "localhost:4629" is not allowed.',
      ] },
    },
    {
      caption: 'Línea 4: allowedHosts pasa a ["localhost"]. Tras otro ng build, el servidor manda la página ya armada.',
      files: [HTML_BASE, ANGULAR_JSON('["localhost"]')],
      active: 'angular.json (fragmento)',
      highlight: [3],
      preview: PAGINA,
    },
  ],
};

// ---------- Hidratación ----------
const CONTADOR_TS = app(["import { Component, signal } from '@angular/core';"], ['  unidades = signal(0);']);
const CONTADOR_HTML = f('app.html', '<h1>Pan de bono</h1>', '<button (click)="unidades.set(unidades() + 1)">Agregar</button>', '<p>Unidades: {{ unidades() }}</p>');

export const A29_HIDRATACION: LiveCodeConfig = {
  title: 'provideClientHydration: hidratar en vez de rehacer',
  steps: [
    {
      caption: 'El servidor manda el HTML con «Unidades: 0». Todavía es solo HTML: el botón aún no tiene su código.',
      files: [CONTADOR_TS, CONTADOR_HTML],
      active: 'app.html',
      output: { cmd: 'curl http://localhost:4629/', lines: [
        '<app-root ng-version="22.3.2" ngh="0" ng-server-context="ssg"><h1>Pan de bono</h1><button jsaction="click:;">Agregar</button><p>Unidades: 0</p></app-root>',
      ] },
    },
    {
      caption: 'Tu turno: en el navegador, Angular hidrata ese HTML (no lo borra) y le conecta el clic. Toca «Agregar».',
      files: [CONTADOR_TS, CONTADOR_HTML],
      active: 'app.html',
      highlight: [1],
      preview: '<h1>Pan de bono</h1>%controles%<p>Unidades: %n%</p>',
      controls: [{ kind: 'boton', text: 'Agregar', op: 'sumar' }],
    },
    {
      caption: 'Con ng build --configuration development, la consola cuenta lo que hidrató: 1 componente y 7 nodos, ninguno rehecho.',
      files: [CONTADOR_TS, CONTADOR_HTML, f(CONSOLA, 'Angular hydrated 1 component(s) and 7 node(s), 0 component(s) were skipped. 0 defer block(s) were configured to use incremental hydration. Learn more at https://v22.angular.dev/guide/hydration.')],
      active: CONSOLA,
      highlight: [0],
      preview: '<h1>Pan de bono</h1><span class="cv-btn-falso">Agregar</span><p>Unidades: 0</p>',
    },
  ],
};

// ---------- @defer (hydrate on …) ----------
const OPINIONES = f('opiniones.ts',
  "import { Component, signal } from '@angular/core';",
  '',
  '@Component({',
  "  selector: 'app-opiniones',",
  '  template: `',
  '    <h2>Opiniones</h2>',
  '    <p>«El mejor pan de bono de Bogotá»</p>',
  '    <button (click)="likes.set(likes() + 1)">Me gusta ({{ likes() }})</button>',
  '  `,',
  '})',
  'export class Opiniones {',
  '  likes = signal(0);',
  '}',
);
const DEFER_TS = app([CORE, "import { Opiniones } from './opiniones';"], [], ['  imports: [Opiniones],']);
const DEFER_HTML = (trigger: string | null) => f('app.html',
  '<h1>Panadería La Espiga</h1>',
  '<div style="height: 1500px">Más abajo están las opiniones.</div>',
  ...(trigger ? [`@defer (${trigger}) {`, '  <app-opiniones />', '}'] : ['<app-opiniones />']),
);
const OPINION_HTML = (likes: string) => '<h2>Opiniones</h2><p>«El mejor pan de bono de Bogotá»</p>' + `<span class="cv-btn-falso">Me gusta (${likes})</span>`;

export const A29_HYDRATE_ON: LiveCodeConfig = {
  title: '@defer (hydrate on viewport): hidratar por partes',
  steps: [
    {
      caption: 'Las opiniones están muy abajo, sin @defer: su código viaja con todo lo demás desde el principio.',
      files: [OPINIONES, DEFER_TS, DEFER_HTML(null)],
      active: 'app.html',
      preview: '<h1>Panadería La Espiga</h1><p>Más abajo están las opiniones.</p>' + OPINION_HTML('0'),
    },
    {
      caption: 'Líneas 3 a 5: @defer (hydrate on viewport). ng build separa las opiniones en su propio trozo (Lazy chunk).',
      files: [OPINIONES, DEFER_TS, DEFER_HTML('hydrate on viewport')],
      active: 'app.html',
      highlight: [2, 4],
      output: { cmd: 'ng build', lines: [
        'Lazy chunk files     | Names            |  Raw size | Estimated transfer size',
        'chunk-TY3HESUX.js    | opiniones        | 550 bytes |               550 bytes',
        'Prerendered 1 static route.',
      ] },
    },
    {
      caption: 'Tu turno: el servidor ya mandó las opiniones, pero chunk-TY3HESUX.js se descarga solo al bajar hasta ellas.',
      files: [OPINIONES, DEFER_TS, DEFER_HTML('hydrate on viewport')],
      active: 'app.html',
      preview: '%controles%<p class="%n!==0?cv-oculto%"><small>Red: /, chunk-25JLMSG7.js, main-JMB5E7QC.js, styles-5INURTSO.css</small></p><p class="%n!==1?cv-oculto%"><small>Red, al bajar: chunk-TY3HESUX.js (opiniones)</small></p>' + OPINION_HTML('0'),
      controls: [poner('Abrir la página', 0), poner('Bajar hasta las opiniones', 1)],
    },
    {
      caption: 'Línea 3: viewport cambia por interaction. El trozo se pide al tocar «Me gusta», y ese clic se repite: dice 1.',
      files: [OPINIONES, DEFER_TS, DEFER_HTML('hydrate on interaction')],
      active: 'app.html',
      highlight: [2],
      preview: OPINION_HTML('1'),
    },
  ],
};

// ---------- Caché de transferencia ----------
const PRODUCTOS_TS = app(
  [CORE, "import { httpResource } from '@angular/common/http';", '', 'interface Producto {', '  id: number;', '  nombre: string;', '  precio: number;', '}'],
  ["  productos = httpResource<Producto[]>(() => '/productos.json');"],
);
const PRODUCTOS_HTML = f('app.html', '<h1>Panadería La Espiga</h1>', '<ul>', '  @for (p of productos.value(); track p.id) {', '    <li>{{ p.nombre }}: {{ p.precio }}</li>', '  }', '</ul>');
const LISTA = '<h1>Panadería La Espiga</h1><ul><li>Pan de bono: 2500</li><li>Almojábana: 2200</li><li>Mantecada: 3000</li></ul>';
const CONFIG = (hydration: string, extraImport = '') => f('app.config.ts',
  "import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';",
  "import { provideRouter } from '@angular/router';",
  "import { routes } from './app.routes';",
  `import { provideClientHydration${extraImport} } from '@angular/platform-browser';`,
  '',
  'export const appConfig: ApplicationConfig = {',
  '  providers: [',
  '    provideBrowserGlobalErrorListeners(),',
  '    provideRouter(routes),',
  `    ${hydration},`,
  '  ],',
  '};',
);

export const A29_TRANSFER_CACHE: LiveCodeConfig = {
  title: 'La caché de transferencia: los datos no se piden dos veces',
  steps: [
    {
      caption: 'La página pide /productos.json con httpResource. Con SSR, el servidor hace esa petición al armar la página.',
      files: [PRODUCTOS_TS, PRODUCTOS_HTML],
      active: 'app.ts',
      highlight: [14],
      preview: LISTA,
    },
    {
      caption: 'El servidor guardó la respuesta dentro del HTML, en <script id="ng-state"> (recortado aquí).',
      files: [PRODUCTOS_TS, PRODUCTOS_HTML],
      active: 'app.ts',
      output: { cmd: 'curl http://localhost:4629/ | grep ng-state', lines: [
        '<script id="ng-state" type="application/json">{"6ef9fd3d…":{"b":[{"id":1,"nombre":"Pan de bono","precio":2500},{"id":2,"nombre":"Almojábana","precio":2200},{"id":3,"nombre":"Mantecada","precio":3000}],"h":{},"s":200,"st":"OK","u":"\\u002Fproductos.json","rt":"json"}, …}</script>',
      ] },
    },
    {
      caption: 'En el navegador, httpResource usa la respuesta guardada: en F12 → Red no aparece productos.json.',
      files: [PRODUCTOS_TS, PRODUCTOS_HTML, f('Red (F12)', 'GET /', 'GET /main-PSICH74F.js', 'GET /styles-5INURTSO.css')],
      active: 'Red (F12)',
      preview: LISTA,
    },
    {
      caption: 'app.config.ts, línea 10: withNoHttpTransferCache() apaga la caché. Misma página, pero ahora Red sí muestra productos.json.',
      files: [PRODUCTOS_TS, CONFIG('provideClientHydration(withNoHttpTransferCache())', ', withNoHttpTransferCache'), f('Red (F12)', 'GET /', 'GET /main-NHU34XHQ.js', 'GET /styles-5INURTSO.css', 'GET /productos.json')],
      active: 'app.config.ts',
      highlight: [3, 9],
      preview: LISTA,
    },
  ],
};

// ---------- TransferState ----------
const HORA_TS = (conEstado: boolean) => app(
  [
    `import { Component, PLATFORM_ID, ${conEstado ? 'TransferState, ' : ''}inject${conEstado ? ', makeStateKey' : ''} } from '@angular/core';`,
    "import { isPlatformServer } from '@angular/common';",
    ...(conEstado ? ['', "const HORNEADO = makeStateKey<string>('horneado');"] : []),
  ],
  [
    ...(conEstado ? ['  private estado = inject(TransferState);', "  horneado = this.estado.get(HORNEADO, 'sin dato');"] : ["  horneado = 'sin dato';"]),
    '',
    '  constructor() {',
    '    if (isPlatformServer(inject(PLATFORM_ID))) {',
    "      this.horneado = new Date().toLocaleTimeString('es-CO', { timeZone: 'America/Bogota' });",
    ...(conEstado ? ['      this.estado.set(HORNEADO, this.horneado);'] : []),
    '    }',
    '  }',
  ],
);
const HORA_HTML = f('app.html', '<h1>Pan de bono</h1>', '<p>Horneado a las {{ horneado }}</p>');

export const A29_TRANSFER_STATE: LiveCodeConfig = {
  title: 'TransferState: mandar un dato del servidor al navegador',
  steps: [
    {
      caption: 'isPlatformServer es true solo en el servidor: ahí se calcula la hora de horneado.',
      files: [HORA_TS(false), HORA_HTML],
      active: 'app.ts',
      highlight: [11, 12],
      output: { cmd: 'curl http://localhost:4629/', lines: ['<app-root ng-version="22.3.2" ngh="0" ng-server-context="ssg"><h1>Pan de bono</h1><p>Horneado a las 10:06:34 p. m.</p></app-root>'] },
    },
    {
      caption: 'Tu turno: al hidratar, el navegador crea el componente otra vez, no entra al if y la hora se pierde.',
      files: [HORA_TS(false), HORA_HTML],
      active: 'app.ts',
      highlight: [8],
      preview: '<h1>Pan de bono</h1><p>Horneado a las <span class="%n!==0?cv-oculto%">10:06:34 p. m.</span><span class="%n!==1?cv-oculto%">sin dato</span></p>%controles%',
      controls: [poner('HTML del servidor', 0), poner('Después de hidratar', 1)],
    },
    {
      caption: 'Líneas 4, 11, 12 y 17: makeStateKey crea la llave, estado.set guarda la hora en el HTML y estado.get la lee en el navegador.',
      files: [HORA_TS(true), HORA_HTML],
      active: 'app.ts',
      highlight: [0, 3, 10, 11, 16],
      preview: '<h1>Pan de bono</h1><p>Horneado a las 10:07:13 p. m.</p>%controles%',
      controls: [poner('HTML del servidor', 0), poner('Después de hidratar', 1)],
    },
  ],
};

// ---------- RenderMode ----------
const RUTAS_SERVIDOR = (producto: string[]) => f('app.routes.server.ts',
  "import { RenderMode, ServerRoute } from '@angular/ssr';",
  '',
  'export const serverRoutes: ServerRoute[] = [',
  "  { path: '', renderMode: RenderMode.Prerender },",
  "  { path: 'pedido', renderMode: RenderMode.Client },",
  ...producto,
  "  { path: '**', renderMode: RenderMode.Server },",
  '];',
);

export const A29_RENDER_MODE: LiveCodeConfig = {
  title: 'Modos de render por ruta: Prerender, Server y Client',
  steps: [
    {
      caption: 'Una regla por ruta: inicio al construir, pedido en el navegador, lo demás (productos) en el servidor en cada visita.',
      files: [RUTAS_SERVIDOR([])],
      active: 'app.routes.server.ts',
      highlight: [3, 4, 5],
      output: { cmd: 'ng build', lines: ['Prerendered 1 static route.', 'Application bundle generation complete. [31.968 seconds]'] },
    },
    {
      caption: 'Tu turno: mira qué HTML manda el servidor para cada ruta (con curl, antes de que corra JavaScript).',
      files: [RUTAS_SERVIDOR([])],
      active: 'app.routes.server.ts',
      preview: '%controles%<pre class="%n!==0?cv-oculto%">&lt;app-root ng-server-context="ssg"&gt;&lt;h1&gt;Panadería La Espiga&lt;/h1&gt;…&lt;h2&gt;Inicio&lt;/h2&gt;…</pre>'
        + '<pre class="%n!==1?cv-oculto%">&lt;app-root&gt;&lt;/app-root&gt;</pre>'
        + '<pre class="%n!==2?cv-oculto%">&lt;app-root ng-server-context="ssr"&gt;…&lt;h2&gt;Producto 7&lt;/h2&gt;…</pre>',
      urls: ['/', '/pedido', '/producto/7'],
      controls: [poner('/ (Prerender)', 0), poner('/pedido (Client)', 1), poner('/producto/7 (Server)', 2)],
    },
    {
      caption: 'Línea 6: producto/:id pasa a Prerender. ng build falla: no sabe qué valores tiene :id.',
      files: [RUTAS_SERVIDOR(["  { path: 'producto/:id', renderMode: RenderMode.Prerender },"])],
      active: 'app.routes.server.ts',
      highlight: [5],
      output: { cmd: 'ng build', lines: ["✘ [ERROR] The 'producto/:id' route uses prerendering and includes parameters, but 'getPrerenderParams' is missing. Please define 'getPrerenderParams' function for this route in your server routing configuration or specify a different 'renderMode'."] },
    },
    {
      caption: 'Líneas 9 a 11: getPrerenderParams da la lista de ids. Ahora prerenderiza 4 rutas: inicio y los productos 1, 2 y 3.',
      files: [RUTAS_SERVIDOR([
        '  {',
        "    path: 'producto/:id',",
        '    renderMode: RenderMode.Prerender,',
        '    async getPrerenderParams() {',
        "      return [{ id: '1' }, { id: '2' }, { id: '3' }];",
        '    },',
        '  },',
      ])],
      active: 'app.routes.server.ts',
      highlight: [8, 9, 10],
      output: { cmd: 'ng build', lines: ['Prerendered 4 static routes.', 'Application bundle generation complete. [23.477 seconds]'] },
    },
  ],
};

// ---------- localStorage en el servidor ----------
export const A29_LOCALSTORAGE: LiveCodeConfig = {
  title: 'El error: usar localStorage en el servidor',
  steps: [
    {
      caption: 'Sin localStorage, el pedido muestra un número fijo y se construye bien con SSR.',
      files: [app([CORE], ['  cantidad = 0;']), f('app.html', '<h1>Tu pedido</h1>', '<p>Llevas {{ cantidad }} productos.</p>')],
      active: 'app.ts',
      highlight: [7],
      preview: '<h1>Tu pedido</h1><p>Llevas 0 productos.</p>',
    },
    {
      caption: 'Línea 8: cantidad se lee de localStorage. ng build falla al prerenderizar: en Node no existe localStorage.',
      files: [app([CORE], ["  cantidad = Number(localStorage.getItem('cantidad') ?? 0);"]), f('app.html', '<h1>Tu pedido</h1>', '<p>Llevas {{ cantidad }} productos.</p>')],
      active: 'app.ts',
      highlight: [7],
      output: { cmd: 'ng build', lines: [
        'ERROR ReferenceError: localStorage is not defined',
        'Prerendered 0 static routes.',
        'Application bundle generation failed. [22.533 seconds]',
        "✘ [ERROR] An error occurred while prerendering route '/'.",
        'ReferenceError: localStorage is not defined',
      ] },
    },
    {
      caption: 'afterNextRender corre solo en el navegador, después de dibujar. Tu turno: el servidor manda 0 y el navegador pone el 3 guardado.',
      files: [app(["import { Component, afterNextRender, signal } from '@angular/core';"], [
        '  cantidad = signal(0);',
        '',
        '  constructor() {',
        '    afterNextRender(() => {',
        "      this.cantidad.set(Number(localStorage.getItem('cantidad') ?? 0));",
        '    });',
        '  }',
      ]), f('app.html', '<h1>Tu pedido</h1>', '<p>Llevas {{ cantidad() }} productos.</p>')],
      active: 'app.ts',
      highlight: [0, 7, 10, 11, 12],
      preview: '<h1>Tu pedido</h1><p>Llevas <span class="%n!==0?cv-oculto%">0</span><span class="%n!==1?cv-oculto%">3</span> productos.</p>%controles%',
      controls: [poner('HTML del servidor', 0), poner('Después de afterNextRender', 1)],
    },
  ],
};
