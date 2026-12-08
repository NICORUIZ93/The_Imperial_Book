import { CONSOLA, LiveCodeConfig, LiveFile, TERMINAL } from './codigo-vivo-model';

// Capítulo 16 de Angular: HttpClient y httpResource. Probado el 8 dic 2026 con Angular CLI
// 22.3.0 (Angular 22.3.2) contra una API de práctica hecha con node:http (api/servidor.mjs,
// puerto 4416) y la página recorrida con Playwright: HttpClient sin provideHttpClient (en 22
// ya viene registrado y usa fetch; withFetch() está marcado @deprecated), GET con toSignal,
// POST (201), PUT (200) y DELETE (204, llega null), httpResource con isLoading/error/
// hasValue/value/reload, una dirección que depende de un signal, HttpErrorResponse con 500 y
// 404, una dirección mal escrita (404) y un puerto equivocado (status 0). Salidas copiadas.

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });
/** Líneas (desde 0) del archivo que contienen alguno de los textos. */
const marca = (file: LiveFile, ...textos: string[]): number[] =>
  file.code.split('\n').flatMap((l, i) => (textos.some(t => l.includes(t)) ? [i] : []));
const poner = (text: string, valor: number) => ({ kind: 'boton' as const, text, op: 'poner' as const, valor });

const SERVIDOR = f('api/servidor.mjs',
  "// La API de práctica de La Espiga: solo Node.js, sin instalar nada.",
  "import http from 'node:http';",
  "",
  "const productos = [",
  "  { id: 1, nombre: 'Pan de bono', precio: 2500 },",
  "  { id: 2, nombre: 'Almojábana', precio: 2200 },",
  "  { id: 3, nombre: 'Mantecada', precio: 3000 },",
  "];",
  "let siguienteId = 4;",
  "",
  "function atender(req, url, cuerpo) {",
  "  if (url.pathname === '/api/falla') return [500, { mensaje: 'El horno se apagó' }];",
  "  if (url.pathname === '/api/pedidos') {",
  "    if (req.headers.authorization !== 'Bearer espiga-123') return [401, { mensaje: 'Falta el token' }];",
  "    return [200, [{ id: 1, total: 7200 }]];",
  "  }",
  "  const ruta = url.pathname.match(/^\\/api\\/productos(?:\\/(\\d+))?$/);",
  "  if (!ruta) return [404, { mensaje: 'No existe' }];",
  "  if (!ruta[1]) {",
  "    if (req.method === 'GET') return [200, productos];",
  "    const nuevo = { id: siguienteId++, ...JSON.parse(cuerpo) };",
  "    productos.push(nuevo);",
  "    return [201, nuevo];",
  "  }",
  "  const id = Number(ruta[1]);",
  "  const i = productos.findIndex(p => p.id === id);",
  "  if (i < 0) return [404, { mensaje: 'No existe' }];",
  "  if (req.method === 'GET') return [200, productos[i]];",
  "  if (req.method === 'PUT') return [200, (productos[i] = { id, ...JSON.parse(cuerpo) })];",
  "  productos.splice(i, 1);",
  "  return [204];",
  "}",
  "",
  "http.createServer((req, res) => {",
  "  // CORS: permite que tu página (otro puerto) le pida datos.",
  "  res.setHeader('Access-Control-Allow-Origin', '*');",
  "  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');",
  "  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');",
  "  if (req.method === 'OPTIONS') return res.writeHead(204).end();",
  "  let cuerpo = '';",
  "  req.on('data', parte => (cuerpo += parte));",
  "  req.on('end', () => {",
  "    const url = new URL(req.url, 'http://localhost');",
  "    const espera = Number(url.searchParams.get('espera') ?? 0);",
  "    setTimeout(() => {",
  "      const [status, datos] = atender(req, url, cuerpo);",
  "      console.log(`${req.method} ${req.url} -> ${status}`, req.headers.authorization ?? '');",
  "      res.writeHead(status, { 'Content-Type': 'application/json' });",
  "      res.end(datos === undefined ? '' : JSON.stringify(datos));",
  "    }, espera);",
  "  });",
  "}).listen(4416, () => console.log('API de La Espiga en http://localhost:4416'));",
);

const INTERFAZ = ['interface Producto {', '  id: number;', '  nombre: string;', '  precio: number;', '}'];
const API = "const API = 'http://localhost:4416/api/productos';";

/** app.ts con los imports de core y de http que se pidan, la interfaz, API y el cuerpo de la clase. */
const app = (core: string[], http: string[], extra: string[], ...body: string[]) => f('app.ts',
  `import { ${['Component', ...core].join(', ')} } from '@angular/core';`,
  `import { ${http.join(', ')} } from '@angular/common/http';`,
  ...extra,
  '',
  ...INTERFAZ,
  '',
  API,
  '',
  '@Component({',
  "  selector: 'app-root',",
  "  templateUrl: './app.html',",
  '})',
  'export class App {',
  ...body,
  '}',
);

const CONFIG = (...providers: string[]) => f('app.config.ts',
  "import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';",
  ...(providers.length ? [`import { ${providers[0].includes('withFetch') ? 'provideHttpClient, withFetch' : 'provideHttpClient'} } from '@angular/common/http';`] : []),
  "import { provideRouter } from '@angular/router';",
  "import { routes } from './app.routes';",
  '',
  'export const appConfig: ApplicationConfig = {',
  '  providers: [',
  '    provideBrowserGlobalErrorListeners(),',
  '    provideRouter(routes),',
  ...providers.map(p => `    ${p},`),
  '  ]',
  '};',
);

const TOSIGNAL = "import { toSignal } from '@angular/core/rxjs-interop';";
const HTTP = '  private http = inject(HttpClient);';
const GET = '  productos = toSignal(this.http.get<Producto[]>(API), { initialValue: [] });';
const APP_GET = app(['inject'], ['HttpClient'], [TOSIGNAL], HTTP, GET);
const FOR = ['<ul>', '  @for (p of productos(); track p.id) {', '    <li>{{ p.nombre }}: {{ p.precio }}</li>', '  }', '</ul>'];
const HTML_GET = f('app.html', ...FOR);
const LI = '<ul><li>Pan de bono: 2500</li><li>Almojábana: 2200</li><li>Mantecada: 3000</li></ul>';

export const A16_PROVIDE_HTTP: LiveCodeConfig = {
  title: 'provideHttpClient(withFetch()) y lo que cambió en Angular 22',
  steps: [
    {
      caption: 'Así lo verás en proyectos hechos antes de Angular 22: provideHttpClient registra HttpClient y withFetch() le pide usar fetch.',
      files: [CONFIG('provideHttpClient(withFetch())')],
      active: 'app.config.ts',
      highlight: [1, 9],
    },
    {
      caption: 'En Angular 22.3 withFetch() está marcado como obsoleto (deprecated): fetch ya es lo que se usa por defecto. VS Code lo muestra tachado.',
      files: [CONFIG('provideHttpClient()')],
      active: 'app.config.ts',
    },
    {
      caption: 'Y más: HttpClient ya viene registrado. Sin provideHttpClient, inject(HttpClient) funciona igual.',
      files: [CONFIG(), APP_GET, HTML_GET],
      active: 'app.config.ts',
      highlight: [],
    },
    {
      caption: 'La página pide los productos a la API de práctica y los muestra. Nada más que configurar.',
      files: [CONFIG(), APP_GET, HTML_GET],
      active: 'app.ts',
      highlight: marca(APP_GET, 'inject(HttpClient)', 'this.http.get'),
      preview: LI,
    },
  ],
};

export const A16_GET: LiveCodeConfig = {
  title: 'GET con HttpClient (un Observable) y toSignal',
  steps: [
    {
      caption: 'La API de práctica: un servidor de Node que entrega los productos en JSON en el puerto 4416. Créalo en api/servidor.mjs.',
      files: [SERVIDOR],
      active: 'api/servidor.mjs',
      highlight: marca(SERVIDOR, 'const productos', "'GET') return [200, productos]", '.listen('),
    },
    {
      caption: 'En otra terminal, node lo enciende. Déjala abierta: ahí verás cada petición que llega.',
      files: [SERVIDOR, f(TERMINAL, '$ node api/servidor.mjs', 'API de La Espiga en http://localhost:4416')],
      active: TERMINAL,
      highlight: [0, 1],
    },
    {
      caption: 'http.get devuelve un Observable: la petición se hace cuando alguien se suscribe. toSignal se suscribe y guarda la respuesta en un signal.',
      files: [APP_GET],
      active: 'app.ts',
      highlight: marca(APP_GET, 'toSignal', 'inject(HttpClient)'),
    },
    {
      caption: 'productos() se lee como cualquier signal. initialValue: [] es lo que vale mientras llega la respuesta.',
      files: [APP_GET, HTML_GET],
      active: 'app.html',
      preview: LI,
    },
    {
      caption: 'En la terminal del servidor quedó la petición: método GET, dirección y status 200 (todo bien).',
      files: [APP_GET, HTML_GET, f(TERMINAL, '$ node api/servidor.mjs', 'API de La Espiga en http://localhost:4416', 'GET /api/productos -> 200')],
      active: TERMINAL,
      highlight: [2],
      preview: LI,
    },
  ],
};

const CREAR = [
  '  crear() {',
  "    this.http.post<Producto>(API, { nombre: 'Roscón', precio: 4000 })",
  '      .subscribe(p => this.mensaje.set(`Creado: ${p.id} ${p.nombre}`));',
  '  }',
];
const OTROS = [
  '  actualizar() {',
  "    this.http.put<Producto>(`${API}/1`, { nombre: 'Pan de bono', precio: 2800 })",
  '      .subscribe(p => this.mensaje.set(`Actualizado: ${p.nombre} ${p.precio}`));',
  '  }',
  '  borrar() {',
  '    this.http.delete(`${API}/3`).subscribe(r => this.mensaje.set(`Borrado: ${r}`));',
  '  }',
];
const APP_CRUD1 = app(['inject', 'signal'], ['HttpClient'], [], HTTP, "  mensaje = signal('');", '', ...CREAR);
const APP_CRUD2 = app(['inject', 'signal'], ['HttpClient'], [], HTTP, "  mensaje = signal('');", '', ...CREAR, ...OTROS);
const HTML_CRUD = f('app.html',
  '<button (click)="crear()">Crear</button>',
  '<button (click)="actualizar()">Actualizar</button>',
  '<button (click)="borrar()">Borrar</button>',
  '<p>{{ mensaje() }}</p>',
);
const CRUD_PREVIEW = '%controles%<p class="%n!==1?cv-oculto%">Creado: 4 Roscón</p><p class="%n!==2?cv-oculto%">Actualizado: Pan de bono 2800</p><p class="%n!==3?cv-oculto%">Borrado: null</p>';

export const A16_POST_PUT_DELETE: LiveCodeConfig = {
  title: 'POST, PUT y DELETE: crear, cambiar y borrar',
  steps: [
    {
      caption: 'post(dirección, datos) envía un producto nuevo. Sin subscribe no se envía nada: el Observable espera a que alguien lo escuche.',
      files: [APP_CRUD1],
      active: 'app.ts',
      highlight: marca(APP_CRUD1, 'this.http.post', '.subscribe('),
    },
    {
      caption: 'put reemplaza el producto 1 con los datos nuevos; delete borra el producto 3. Cada uno con su subscribe.',
      files: [APP_CRUD2],
      active: 'app.ts',
    },
    {
      caption: 'Tu turno: toca cada botón. El servidor responde con el producto creado o cambiado; al borrar no devuelve cuerpo y llega null.',
      files: [APP_CRUD2, HTML_CRUD],
      active: 'app.html',
      preview: CRUD_PREVIEW,
      controls: [poner('Crear', 1), poner('Actualizar', 2), poner('Borrar', 3)],
    },
    {
      caption: 'La terminal del servidor muestra las tres peticiones reales: 201 (creado), 200 (bien) y 204 (bien, sin contenido).',
      files: [APP_CRUD2, HTML_CRUD, f(TERMINAL, '$ node api/servidor.mjs', 'API de La Espiga en http://localhost:4416', 'POST /api/productos -> 201', 'PUT /api/productos/1 -> 200', 'DELETE /api/productos/3 -> 204')],
      active: TERMINAL,
      highlight: [2, 3, 4],
      preview: '<p>Borrado: null</p>',
    },
  ],
};

const RECURSO = '  productos = httpResource<Producto[]>(() => API);';
const APP_RES = app([], ['httpResource'], [], RECURSO);
const ESTADOS = [
  '@if (productos.isLoading()) {',
  '  <p>Cargando…</p>',
  '} @else if (productos.error()) {',
  '  <p>No se pudieron cargar los productos</p>',
  '} @else if (productos.hasValue()) {',
  '  <p>{{ productos.value().length }} productos</p>',
  '}',
];
const HTML_RES = f('app.html', ...ESTADOS);
const HTML_RES2 = f('app.html', ...ESTADOS, '<button (click)="productos.reload()">Recargar</button>');
const RES_PREVIEW = '<p class="%n!==0?cv-oculto%">Cargando…</p><p class="%n!==1?cv-oculto%">3 productos</p><p class="%n!==2?cv-oculto%">No se pudieron cargar los productos</p>%controles%';

export const A16_HTTP_RESOURCE: LiveCodeConfig = {
  title: 'httpResource(): isLoading, error, hasValue, value y reload',
  steps: [
    {
      caption: 'httpResource pide la dirección apenas se crea, sin subscribe. Es parte de @angular/common/http.',
      files: [APP_RES],
      active: 'app.ts',
      highlight: marca(APP_RES, 'httpResource'),
    },
    {
      caption: 'Sus signals: isLoading() mientras espera, error() si falló, hasValue() cuando ya hay dato y value() con el dato.',
      files: [APP_RES, HTML_RES],
      active: 'app.html',
      highlight: [0, 2, 4, 5],
      preview: '<p>3 productos</p>',
    },
    {
      caption: 'Tu turno: mira lo que ve la persona en cada momento de la petición.',
      files: [APP_RES, HTML_RES],
      active: 'app.html',
      preview: RES_PREVIEW,
      controls: [poner('Mientras carga', 0), poner('Cuando llega', 1), poner('Si falla', 2)],
    },
    {
      caption: 'reload() repite la misma petición: mientras tanto isLoading() vuelve a ser true y se ve «Cargando…».',
      files: [APP_RES, HTML_RES2],
      active: 'app.html',
      preview: RES_PREVIEW,
      start: 1,
      controls: [poner('Recargar', 0), poner('Cuando llega', 1)],
    },
  ],
};

const UNO = ['  id = signal(1);', '  producto = httpResource<Producto>(() => `${API}/${this.id()}`);'];
const APP_UNO = app(['signal'], ['httpResource'], [], ...UNO);
const HTML_UNO = f('app.html',
  '<button (click)="id.set(id() - 1)" [disabled]="id() === 1">Anterior</button>',
  '<button (click)="id.set(id() + 1)">Siguiente</button>',
  '@if (producto.hasValue()) {',
  '  <h1>{{ producto.value().nombre }}: {{ producto.value().precio }}</h1>',
  '}',
);
const UNO_PREVIEW = '%controles%<h1 class="%n!==1?cv-oculto%">Pan de bono: 2500</h1><h1 class="%n!==2?cv-oculto%">Almojábana: 2200</h1><h1 class="%n!==3?cv-oculto%">Mantecada: 3000</h1>';

export const A16_RESOURCE_SIGNAL: LiveCodeConfig = {
  title: 'Un httpResource que depende de un signal',
  steps: [
    {
      caption: 'La dirección se arma con id(). httpResource lee ese signal, así que sabe que depende de él.',
      files: [APP_UNO],
      active: 'app.ts',
      highlight: marca(APP_UNO, 'id = signal', 'this.id()'),
    },
    {
      caption: 'Tu turno: cada vez que id cambia, se pide el producto nuevo solo, sin llamar nada más.',
      files: [APP_UNO, HTML_UNO],
      active: 'app.html',
      preview: UNO_PREVIEW,
      start: 1,
      controls: [
        { kind: 'boton', text: 'Anterior', op: 'restar', min: 1 },
        { kind: 'boton', text: 'Siguiente', op: 'sumar', max: 3 },
      ],
    },
    {
      caption: 'El servidor recibe una petición por cada id. Pedir uno que no existe da 404 y error() lo guarda.',
      files: [APP_UNO, HTML_UNO, f(TERMINAL, '$ node api/servidor.mjs', 'API de La Espiga en http://localhost:4416', 'GET /api/productos/1 -> 200', 'GET /api/productos/2 -> 200', 'GET /api/productos/3 -> 200')],
      active: TERMINAL,
      highlight: [2, 3, 4],
      preview: '<h1>Mantecada: 3000</h1>',
    },
  ],
};

const FALLAR = [
  '  fallar() {',
  "    this.http.get('http://localhost:4416/api/falla').subscribe({",
  "      next: () => this.mensaje.set('Llegó'),",
  '      error: (e: HttpErrorResponse) => {',
  "        console.log('status', e.status, e.statusText);",
  '        this.mensaje.set(`Error ${e.status}: ${e.error.mensaje}`);',
  '      },',
  '    });',
  '  }',
];
const APP_ERR = app(['inject', 'signal'], ['HttpClient', 'HttpErrorResponse'], [], HTTP, "  mensaje = signal('');", '', ...FALLAR);
const HTML_ERR = f('app.html', '<button (click)="fallar()">Pedir</button>', '<p>{{ mensaje() }}</p>');

export const A16_HTTP_ERROR: LiveCodeConfig = {
  title: 'Manejo de errores: HttpErrorResponse',
  steps: [
    {
      caption: 'subscribe recibe un objeto: next para la respuesta buena y error para cuando el servidor contesta con un status de error.',
      files: [APP_ERR],
      active: 'app.ts',
      highlight: marca(APP_ERR, 'next:', 'error: (e'),
    },
    {
      caption: 'El error llega como HttpErrorResponse: status es el número, statusText su nombre y error el cuerpo que mandó el servidor.',
      files: [APP_ERR, f(CONSOLA,
        'Failed to load resource: the server responded with a status of 500 (Internal Server Error)',
        'status 500 Internal Server Error')],
      active: CONSOLA,
      highlight: [0, 1],
    },
    {
      caption: 'Tu turno: pide. La página muestra el mensaje del servidor en vez de quedarse en blanco.',
      files: [APP_ERR, HTML_ERR],
      active: 'app.html',
      preview: '%controles%<p class="%n===0?cv-oculto%">Error 500: El horno se apagó</p>',
      controls: [poner('Pedir', 1)],
    },
    {
      caption: '500 es un error del servidor; 404, que lo pedido no existe. Pidiendo el producto 99 llega el 404 con su mensaje.',
      files: [APP_ERR, f(CONSOLA, 'Failed to load resource: the server responded with a status of 404 (Not Found)')],
      active: CONSOLA,
      highlight: [0],
      preview: '<p>Error 404: No existe</p>',
    },
  ],
};

const MAL = "  productos = httpResource<Producto[]>(() => 'http://localhost:4416/api/producto');";
const PUERTO = "  productos = httpResource<Producto[]>(() => 'http://localhost:4417/api/productos');";
const APP_MAL = app([], ['httpResource'], [], MAL);

export const A16_URL_MAL: LiveCodeConfig = {
  title: 'El error de una dirección mal escrita',
  steps: [
    {
      caption: 'Se escribió producto, sin la s. Compila sin errores: TypeScript no sabe qué direcciones existen.',
      files: [APP_MAL, HTML_RES],
      active: 'app.ts',
      highlight: marca(APP_MAL, '/api/producto'),
      preview: '<p>No se pudieron cargar los productos</p>',
    },
    {
      caption: 'La consola (F12) muestra el 404, «no encontrado», y la terminal del servidor también.',
      files: [f(CONSOLA, 'Failed to load resource: the server responded with a status of 404 (Not Found)'), f(TERMINAL, 'GET /api/producto -> 404'), APP_MAL],
      active: CONSOLA,
      highlight: [0],
      preview: '<p>No se pudieron cargar los productos</p>',
    },
    {
      caption: 'Con el puerto equivocado no hay ni servidor que conteste: la conexión se rechaza y status vale 0.',
      files: [f(CONSOLA, 'Failed to load resource: net::ERR_CONNECTION_REFUSED'), app([], ['httpResource'], [], PUERTO)],
      active: CONSOLA,
      highlight: [0],
      preview: '<p>No se pudieron cargar los productos</p>',
    },
    {
      caption: 'Con la dirección correcta llegan los datos. Copia la dirección de un solo lugar (la constante API) para no repetir el error.',
      files: [APP_RES, HTML_RES],
      active: 'app.ts',
      highlight: marca(APP_RES, 'const API', '(() => API)'),
      preview: '<p>3 productos</p>',
    },
  ],
};
