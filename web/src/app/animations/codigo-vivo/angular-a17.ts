import { CONSOLA, LiveCodeConfig, LiveFile, TERMINAL } from './codigo-vivo-model';

// Capítulo 17 de Angular: interceptores funcionales. Probado el 8 dic 2026 con Angular CLI
// 22.3.0 (Angular 22.3.2) contra la API de práctica del capítulo 16 (node:http, puerto 4416,
// /api/pedidos responde 401 sin «Authorization: Bearer espiga-123») y la página recorrida con
// Playwright: ng g interceptor (salida y archivo reales), provideHttpClient(withInterceptors()),
// encabezado Authorization con req.clone, el tiempo de cada petición con finalize, catchError
// con el 401, el orden de ida y vuelta de tres interceptores (también con httpResource), y el
// error de cambiar la petición sin clone (401 sin aviso) o asignando req.url (TS2540).

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });
const marca = (file: LiveFile, ...textos: string[]): number[] =>
  file.code.split('\n').flatMap((l, i) => (textos.some(t => l.includes(t)) ? [i] : []));
const poner = (text: string, valor: number) => ({ kind: 'boton' as const, text, op: 'poner' as const, valor });

const APP = f('app.ts',
  "import { Component, inject, signal } from '@angular/core';",
  "import { HttpClient, HttpErrorResponse } from '@angular/common/http';",
  '',
  'interface Pedido {',
  '  id: number;',
  '  total: number;',
  '}',
  '',
  '@Component({',
  "  selector: 'app-root',",
  "  templateUrl: './app.html',",
  '})',
  'export class App {',
  '  private http = inject(HttpClient);',
  "  mensaje = signal('');",
  '',
  '  verPedidos() {',
  "    this.http.get<Pedido[]>('http://localhost:4416/api/pedidos').subscribe({",
  '      next: pedidos => this.mensaje.set(`${pedidos.length} pedido, total ${pedidos[0].total}`),',
  '      error: (e: HttpErrorResponse) => this.mensaje.set(`Error ${e.status}`),',
  '    });',
  '  }',
  '}',
);
const HTML = f('app.html', '<button (click)="verPedidos()">Ver pedidos</button>', '<p>{{ mensaje() }}</p>');

/** app.config.ts con provideHttpClient(withInterceptors([...])) y el import de cada interceptor. */
const config = (...nombres: string[]) => f('app.config.ts',
  "import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';",
  "import { provideHttpClient, withInterceptors } from '@angular/common/http';",
  "import { provideRouter } from '@angular/router';",
  "import { routes } from './app.routes';",
  ...nombres.map(n => `import { ${n}Interceptor } from './${n}-interceptor';`),
  '',
  'export const appConfig: ApplicationConfig = {',
  '  providers: [',
  '    provideBrowserGlobalErrorListeners(),',
  '    provideRouter(routes),',
  `    provideHttpClient(withInterceptors([${nombres.map(n => n + 'Interceptor').join(', ')}])),`,
  '  ]',
  '};',
);

const GENERADO = f('auth-interceptor.ts',
  "import { HttpInterceptorFn } from '@angular/common/http';",
  '',
  'export const authInterceptor: HttpInterceptorFn = (req, next) => {',
  '  return next(req);',
  '};',
);
const NG_G = f(TERMINAL,
  '$ ng g interceptor auth',
  'CREATE src/app/auth-interceptor.spec.ts (475 bytes)',
  'CREATE src/app/auth-interceptor.ts (149 bytes)',
);
const AUTH = f('auth-interceptor.ts',
  "import { HttpInterceptorFn } from '@angular/common/http';",
  '',
  'export const authInterceptor: HttpInterceptorFn = (req, next) => {',
  '  const conToken = req.clone({',
  "    setHeaders: { Authorization: 'Bearer espiga-123' },",
  '  });',
  '  return next(conToken);',
  '};',
);
const REGISTRO = f('registro-interceptor.ts',
  "import { HttpInterceptorFn } from '@angular/common/http';",
  "import { finalize } from 'rxjs';",
  '',
  'export const registroInterceptor: HttpInterceptorFn = (req, next) => {',
  '  const inicio = Date.now();',
  '  return next(req).pipe(',
  '    finalize(() => console.log(`${req.method} ${req.url} tardó ${Date.now() - inicio} ms`)),',
  '  );',
  '};',
);
const ERRORES = f('errores-interceptor.ts',
  "import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';",
  "import { catchError, throwError } from 'rxjs';",
  '',
  'export const erroresInterceptor: HttpInterceptorFn = (req, next) => {',
  '  return next(req).pipe(',
  '    catchError((error: HttpErrorResponse) => {',
  '      if (error.status === 401) {',
  "        console.log('Tu sesión venció: vuelve a entrar');",
  '      }',
  '      return throwError(() => error);',
  '    }),',
  '  );',
  '};',
);

export const A17_QUE_ES: LiveCodeConfig = {
  title: 'Qué es un interceptor: una parada en el camino de cada petición',
  steps: [
    {
      caption: 'Sin interceptores, la petición va directo de tu componente al servidor. /api/pedidos exige identificarse y responde 401.',
      files: [APP, HTML, f(TERMINAL, 'GET /api/pedidos -> 401')],
      active: 'app.ts',
      highlight: marca(APP, "this.http.get<Pedido[]>"),
      preview: '%controles%<p class="%n===0?cv-oculto%">Error 401</p>',
      controls: [poner('Ver pedidos', 1)],
    },
    {
      caption: 'Un interceptor es una función que recibe cada petición (req) antes de que salga, y next, que la deja seguir.',
      files: [GENERADO, APP, HTML],
      active: 'auth-interceptor.ts',
      highlight: [2, 3],
    },
    {
      caption: 'Este le agrega a la petición la identificación que pide el servidor. Ningún componente tuvo que cambiar.',
      files: [AUTH, config('auth'), APP, HTML],
      active: 'auth-interceptor.ts',
    },
    {
      caption: 'Tu turno: pide los pedidos otra vez. El mismo código del componente ahora recibe 200.',
      files: [AUTH, config('auth'), APP, HTML, f(TERMINAL, 'GET /api/pedidos -> 200 Bearer espiga-123')],
      active: TERMINAL,
      highlight: [0],
      preview: '%controles%<p class="%n===0?cv-oculto%">1 pedido, total 7200</p>',
      controls: [poner('Ver pedidos', 1)],
    },
  ],
};

export const A17_NG_G: LiveCodeConfig = {
  title: 'ng g interceptor: lo que crea de verdad',
  steps: [
    {
      caption: 'ng g interceptor auth crea dos archivos en src/app: el interceptor y su prueba.',
      files: [NG_G],
      active: TERMINAL,
      highlight: [1, 2],
    },
    {
      caption: 'El nombre del archivo termina en -interceptor y la constante en Interceptor. Es funcional: un HttpInterceptorFn.',
      files: [NG_G, GENERADO],
      active: 'auth-interceptor.ts',
      highlight: [2],
    },
    {
      caption: 'Viene sin hacer nada: return next(req) deja pasar la petición tal como llegó. Tu trabajo va antes de esa línea.',
      files: [NG_G, GENERADO],
      active: 'auth-interceptor.ts',
      highlight: [3],
    },
  ],
};

export const A17_WITH_INTERCEPTORS: LiveCodeConfig = {
  title: 'HttpInterceptorFn y withInterceptors',
  steps: [
    {
      caption: 'Un HttpInterceptorFn recibe req (la petición) y next (el resto del camino) y devuelve lo que devuelve next.',
      files: [GENERADO],
      active: 'auth-interceptor.ts',
      highlight: [2, 3],
    },
    {
      caption: 'Crearlo no basta: hay que registrarlo. Aquí sí hace falta provideHttpClient, con withInterceptors y la lista.',
      files: [GENERADO, config('auth')],
      active: 'app.config.ts',
      highlight: marca(config('auth'), 'withInterceptors', 'authInterceptor'),
    },
    {
      caption: 'Desde ese momento, toda petición de HttpClient y de httpResource pasa por él.',
      files: [GENERADO, config('auth'), APP, HTML],
      active: 'app.ts',
      highlight: marca(APP, 'this.http.get'),
      preview: '<span class="cv-btn-falso">Ver pedidos</span>',
    },
  ],
};

export const A17_AUTH: LiveCodeConfig = {
  title: 'Un interceptor que agrega Authorization con un token',
  steps: [
    {
      caption: 'Una petición no se puede cambiar: es inmutable. req.clone crea una copia con los cambios que le pidas.',
      files: [AUTH],
      active: 'auth-interceptor.ts',
      highlight: [3, 4, 5],
    },
    {
      caption: 'setHeaders agrega el encabezado Authorization. Bearer espiga-123 es el token: la prueba de que ya entraste.',
      files: [AUTH],
      active: 'auth-interceptor.ts',
      highlight: [4],
    },
    {
      caption: 'next recibe la copia, no la original. Si le pasaras req, el token no viajaría.',
      files: [AUTH, config('auth')],
      active: 'auth-interceptor.ts',
      highlight: [6],
    },
    {
      caption: 'La terminal del servidor muestra el encabezado que llegó y por eso responde 200.',
      files: [AUTH, config('auth'), APP, HTML, f(TERMINAL, '$ node api/servidor.mjs', 'API de La Espiga en http://localhost:4416', 'GET /api/pedidos -> 200 Bearer espiga-123')],
      active: TERMINAL,
      highlight: [2],
      preview: '<span class="cv-btn-falso">Ver pedidos</span><p>1 pedido, total 7200</p>',
    },
  ],
};

export const A17_REGISTRO: LiveCodeConfig = {
  title: 'Un interceptor de registro (logging): cuánto tarda cada petición',
  steps: [
    {
      caption: 'Antes de dejarla salir, el interceptor anota la hora con Date.now() (en milisegundos).',
      files: [REGISTRO],
      active: 'registro-interceptor.ts',
      highlight: [4],
    },
    {
      caption: 'next(req) devuelve un Observable con la respuesta. pipe le agrega pasos a lo que vuelve.',
      files: [REGISTRO],
      active: 'registro-interceptor.ts',
      highlight: [5, 7],
    },
    {
      caption: 'finalize se ejecuta cuando la petición termina, salga bien o mal. Ahí se resta la hora de inicio.',
      files: [REGISTRO, config('registro', 'auth')],
      active: 'registro-interceptor.ts',
      highlight: [1, 6],
    },
    {
      caption: 'La consola muestra cada petición con su tiempo real. ?espera=1500 hace que el servidor tarde a propósito.',
      files: [REGISTRO, config('registro', 'auth'), f(CONSOLA,
        'GET http://localhost:4416/api/pedidos tardó 29 ms',
        'GET http://localhost:4416/api/productos?espera=1500 tardó 1538 ms')],
      active: CONSOLA,
      highlight: [0, 1],
    },
  ],
};

export const A17_ERRORES: LiveCodeConfig = {
  title: 'Errores centralizados: catchError y el status 401',
  steps: [
    {
      caption: 'catchError atrapa el error de cualquier petición en un solo lugar, en vez de repetirlo en cada componente.',
      files: [ERRORES],
      active: 'errores-interceptor.ts',
      highlight: [1, 5],
    },
    {
      caption: '401 significa «no te identificaste». Aquí se avisa una sola vez para toda la aplicación.',
      files: [ERRORES],
      active: 'errores-interceptor.ts',
      highlight: [6, 7, 8],
    },
    {
      caption: 'throwError devuelve el error al componente, que también puede mostrar su mensaje.',
      files: [ERRORES, config('registro', 'errores')],
      active: 'errores-interceptor.ts',
      highlight: [9],
    },
    {
      caption: 'Tu turno: sin el interceptor de auth, el servidor responde 401. Avisan el interceptor (consola) y el componente (página).',
      files: [ERRORES, config('registro', 'errores'), f(CONSOLA,
        'Failed to load resource: the server responded with a status of 401 (Unauthorized)',
        'Tu sesión venció: vuelve a entrar',
        'GET http://localhost:4416/api/pedidos tardó 40 ms')],
      active: CONSOLA,
      highlight: [1],
      preview: '%controles%<p class="%n===0?cv-oculto%">Error 401</p>',
      controls: [poner('Ver pedidos', 1)],
    },
  ],
};

const conIda = (file: LiveFile, nombre: string, n: number): LiveFile => {
  const lines = file.code.split('\n');
  const i = lines.findIndex(l => l.includes('HttpInterceptorFn = '));
  lines.splice(i + 1, 0, `  console.log('${n} ${nombre}: ida');`);
  return f(file.name, ...lines);
};
const UNO = f('registro-interceptor.ts',
  "import { HttpInterceptorFn } from '@angular/common/http';",
  "import { finalize } from 'rxjs';",
  '',
  'export const registroInterceptor: HttpInterceptorFn = (req, next) => {',
  "  console.log('1 registro: ida');",
  '  return next(req).pipe(',
  "    finalize(() => console.log('1 registro: vuelta')),",
  '  );',
  '};',
);
const DOS = conIda(AUTH, 'auth', 2);
const TRES = f('errores-interceptor.ts',
  "import { HttpInterceptorFn } from '@angular/common/http';",
  "import { finalize } from 'rxjs';",
  '',
  'export const erroresInterceptor: HttpInterceptorFn = (req, next) => {',
  "  console.log('3 errores: ida');",
  '  return next(req).pipe(',
  "    finalize(() => console.log('3 errores: vuelta')),",
  '  );',
  '};',
);
const ORDEN = config('registro', 'auth', 'errores');

export const A17_ORDEN: LiveCodeConfig = {
  title: 'El orden de varios interceptores',
  steps: [
    {
      caption: 'Tres interceptores en la lista. Cada uno escribe en la consola cuando la petición pasa de ida.',
      files: [ORDEN, UNO, DOS, TRES],
      active: 'app.config.ts',
      highlight: marca(ORDEN, 'withInterceptors'),
    },
    {
      caption: 'De ida pasan en el orden de la lista: registro, auth, errores. Luego la petición sale al servidor.',
      files: [ORDEN, f(CONSOLA, '1 registro: ida', '2 auth: ida', '3 errores: ida')],
      active: CONSOLA,
      highlight: [0, 1, 2],
    },
    {
      caption: 'La respuesta vuelve en el orden contrario: el último en ver la petición es el primero en ver la respuesta.',
      files: [ORDEN, f(CONSOLA, '1 registro: ida', '2 auth: ida', '3 errores: ida', '3 errores: vuelta', '1 registro: vuelta')],
      active: CONSOLA,
      highlight: [3, 4],
    },
    {
      caption: 'Por eso registro va primero: su reloj mide todo el camino, incluidos los otros interceptores.',
      files: [ORDEN, UNO, DOS, TRES],
      active: 'app.config.ts',
      highlight: marca(ORDEN, 'withInterceptors'),
    },
  ],
};

const SIN_CLONE = f('auth-interceptor.ts',
  "import { HttpInterceptorFn } from '@angular/common/http';",
  '',
  'export const authInterceptor: HttpInterceptorFn = (req, next) => {',
  "  req.headers.set('Authorization', 'Bearer espiga-123');",
  '  return next(req);',
  '};',
);
const URL_ASIGNADA = f('auth-interceptor.ts',
  "import { HttpInterceptorFn } from '@angular/common/http';",
  '',
  'export const authInterceptor: HttpInterceptorFn = (req, next) => {',
  "  req.url = 'http://localhost:4416/api/pedidos';",
  '  return next(req);',
  '};',
);

export const A17_SIN_CLONE: LiveCodeConfig = {
  title: 'El error de cambiar la petición sin clone',
  steps: [
    {
      caption: 'Parece que agrega el encabezado… pero headers.set no cambia nada: devuelve unos encabezados nuevos que nadie usa.',
      files: [SIN_CLONE, config('auth'), APP, HTML],
      active: 'auth-interceptor.ts',
      highlight: [3],
    },
    {
      caption: 'Compila sin errores ni avisos. El servidor recibe la petición sin token y responde 401.',
      files: [SIN_CLONE, f(TERMINAL, 'GET /api/pedidos -> 401'), f(CONSOLA, 'Failed to load resource: the server responded with a status of 401 (Unauthorized)')],
      active: TERMINAL,
      highlight: [0],
      preview: '<span class="cv-btn-falso">Ver pedidos</span><p>Error 401</p>',
    },
    {
      caption: 'Si intentas asignar una propiedad, ahí sí ng build se detiene: la petición es de solo lectura.',
      files: [URL_ASIGNADA, f(TERMINAL, '$ ng build', 'Application bundle generation failed. [12.711 seconds]', "✘ [ERROR] TS2540: Cannot assign to 'url' because it is a read-only property. [plugin angular-compiler]")],
      active: TERMINAL,
      highlight: [2],
      previewError: "TS2540: Cannot assign to 'url' because it is a read-only property.",
    },
    {
      caption: 'La forma correcta: req.clone con los cambios, y next con la copia.',
      files: [AUTH, f(TERMINAL, 'GET /api/pedidos -> 200 Bearer espiga-123')],
      active: 'auth-interceptor.ts',
      highlight: [3, 4, 5, 6],
      preview: '<span class="cv-btn-falso">Ver pedidos</span><p>1 pedido, total 7200</p>',
    },
  ],
};
