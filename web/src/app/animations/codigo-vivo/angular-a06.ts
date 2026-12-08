import { CONSOLA, LiveCodeConfig, LiveFile, TERMINAL } from './codigo-vivo-model';

// Capítulo 6 de Angular: plantillas y data binding. Probado con Angular 22.3.2 (8 dic 2026):
// {{ }} con cuentas y ternario, [attr.colspan] (y el error NG8002 con [colspan]),
// [(ngModel)] con un signal y FormsModule (y NG5002 con nombre()), los pipes uppercase y
// currency con y sin es-CO (US$/COP2,500.00 → $ 2.500,00 → $ 2.500), el error NG0701 al
// olvidar registerLocaleData, y @let.

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });

/** app.ts como lo deja Angular CLI 22.3, con los imports y el cuerpo pedidos. */
const app = (opts: { core?: string[]; top?: string[]; imports?: string; body: string[] }) => f('app.ts',
  `import { ${['Component', ...(opts.core ?? [])].join(', ')} } from '@angular/core';`,
  ...(opts.top ?? []),
  '',
  '@Component({',
  `  imports: [${opts.imports ?? ''}],`,
  "  selector: 'app-root',",
  "  styleUrl: './app.css',",
  "  templateUrl: './app.html',",
  '})',
  'export class App {',
  ...opts.body,
  '}',
);
const html = (...lines: string[]) => f('app.html', ...lines);

// ---------- Interpolación ----------
const PRODUCTO = "  producto = 'Pan de bono';";
const DATOS = [PRODUCTO, '  precio = 2500;', '  stock = 0;'];
const I_H1 = '<h1>{{ producto }}</h1>';
const I_PRECIO = ['<p>Precio: {{ precio }}</p>', '<p>Tres cuestan: {{ precio * 3 }}</p>'];
const I_STOCK = "<p>{{ stock > 0 ? 'Disponible' : 'Agotado' }}</p>";

export const A06_INTERPOLACION: LiveCodeConfig = {
  title: 'Interpolación: {{ }} pone un dato en el HTML',
  steps: [
    {
      caption: '{{ producto }} se reemplaza por el valor de producto, que está en la clase.',
      files: [app({ body: DATOS }), html(I_H1)],
      active: 'app.html',
      highlight: [0],
      preview: '<h1>Pan de bono</h1>',
    },
    {
      caption: 'Dentro de {{ }} también van cuentas: precio * 3 da 7500.',
      files: [app({ body: DATOS }), html(I_H1, ...I_PRECIO)],
      active: 'app.html',
      preview: '<h1>Pan de bono</h1><p>Precio: 2500</p><p>Tres cuestan: 7500</p>',
    },
    {
      caption: 'condición ? A : B muestra A si se cumple y B si no. Como stock es 0, dice «Agotado».',
      files: [app({ body: DATOS }), html(I_H1, ...I_PRECIO, I_STOCK)],
      active: 'app.html',
      preview: '<h1>Pan de bono</h1><p>Precio: 2500</p><p>Tres cuestan: 7500</p><p>Agotado</p>',
    },
    {
      caption: 'Tu turno: cambia el producto en la clase. El HTML no se toca.',
      files: [app({ body: DATOS }), html(I_H1, ...I_PRECIO, I_STOCK)],
      active: 'app.ts',
      highlight: [9],
      preview: '<h1>%valor%</h1><p>Precio: 2500</p><p>Tres cuestan: 7500</p><p>Agotado</p>',
      edit: { file: 'app.ts', line: 9, prefix: "  producto = '", suffix: "';", initial: 'Pan de bono', label: 'Valor de producto', maxLength: 24 },
    },
  ],
};

// ---------- Attribute binding ----------
const TABLA = (enlace: string) => html(
  '<table>',
  '  <tr><td>Pan de bono</td><td>2500</td></tr>',
  `  <tr><td ${enlace}="columnas()">Total: 2500</td></tr>`,
  '</table>',
);
const COLUMNAS = app({ core: ['signal'], body: ['  columnas = signal(2);'] });
const NG8002 = "NG8002: Can't bind to 'colspan' since it isn't a known property of 'td'";
const tabla = (colspan: string) => `<table class="cv-tabla"><tr><td>Pan de bono</td><td>2500</td></tr><tr><td colspan="${colspan}">Total: 2500</td></tr></table>`;

export const A06_ATRIBUTO: LiveCodeConfig = {
  title: 'Attribute binding: [attr.nombre] para lo que no es propiedad',
  steps: [
    {
      caption: 'La celda del total debe ocupar dos columnas. Con [colspan] la página no se construye.',
      files: [COLUMNAS, TABLA('[colspan]')],
      active: 'app.html',
      highlight: [2],
      previewError: NG8002,
    },
    {
      caption: 'El elemento td no tiene una propiedad colspan (en JavaScript se llama colSpan); colspan es un atributo del HTML.',
      files: [f(TERMINAL,
        "✘ [ERROR] NG8002: Can't bind to 'colspan' since it isn't a known property of 'td'. Find more at https://next.angular.dev/errors/NG8002",
        '      3 │   <tr><td [colspan]="columnas()">Total: 2500</td></tr>',
      ), COLUMNAS, TABLA('[colspan]')],
      active: TERMINAL,
      highlight: [0],
      previewError: NG8002,
    },
    {
      caption: 'Con [attr.colspan] Angular escribe el atributo colspan="2" en el HTML. Ahora sí.',
      files: [COLUMNAS, TABLA('[attr.colspan]')],
      active: 'app.html',
      highlight: [2],
      preview: tabla('2'),
    },
    {
      caption: 'Tu turno: cambia columnas a 1 y luego a 2.',
      files: [COLUMNAS, TABLA('[attr.colspan]')],
      active: 'app.ts',
      highlight: [9],
      preview: tabla('%valor%'),
      edit: { file: 'app.ts', line: 9, prefix: '  columnas = signal(', suffix: ');', initial: '2', label: 'Valor de columnas', maxLength: 1 },
    },
  ],
};

// ---------- Two-way binding ----------
const FORMS = "import { FormsModule } from '@angular/forms';";
const NOMBRE_APP = app({ core: ['signal'], top: [FORMS], imports: 'FormsModule', body: ["  nombre = signal('');"] });
const TW = ['<input [(ngModel)]="nombre" />', '<p>Hola, {{ nombre() }}</p>'];

export const A06_TWO_WAY: LiveCodeConfig = {
  title: 'Two-way binding: [(ngModel)] con un signal',
  steps: [
    {
      caption: 'Un signal para el nombre, que empieza vacío. ngModel viene de FormsModule: se importa y va en imports.',
      files: [NOMBRE_APP, html('<input />')],
      active: 'app.ts',
      highlight: [1, 4, 10],
      preview: ' %controles%',
      controls: [{ kind: 'campo', label: 'Campo de texto' }],
    },
    {
      caption: '[( )] junta los dos sentidos: [ ] lleva el valor del signal al campo y ( ) guarda en el signal lo que escribes. Va nombre, sin paréntesis.',
      files: [NOMBRE_APP, html(...TW)],
      active: 'app.html',
      highlight: [0],
      preview: '%controles%<p>Hola, %valor%</p>',
      controls: [{ kind: 'campo', label: 'Campo de texto' }],
    },
    {
      caption: 'Tu turno: escribe tu nombre en el campo de la página.',
      files: [NOMBRE_APP, html(...TW)],
      active: 'app.html',
      highlight: [0, 1],
      preview: '%controles%<p>Hola, %valor%</p>',
      controls: [{ kind: 'campo', label: 'Tu nombre', placeholder: 'Escribe aquí' }],
    },
    {
      caption: 'Si escribes nombre() con paréntesis, le pasas el texto y no el signal, y no hay dónde guardar: error NG5002.',
      files: [f(TERMINAL,
        '✘ [ERROR] NG5002: Unsupported expression in a two-way binding',
        '      1 │ <input [(ngModel)]="nombre()" />',
      ), NOMBRE_APP, html('<input [(ngModel)]="nombre()" />', '<p>Hola, {{ nombre() }}</p>')],
      active: TERMINAL,
      highlight: [0],
      previewError: 'NG5002: Unsupported expression in a two-way binding',
    },
  ],
};

// ---------- Pipes ----------
const PIPE_DATOS = [PRODUCTO, '  precio = 2500;'];
const COMMON = (pipes: string) => `import { ${pipes} } from '@angular/common';`;
const pipesApp = (pipes: string) => app({ top: [COMMON(pipes)], imports: pipes, body: PIPE_DATOS });
const P_UPPER = '<h1>{{ producto | uppercase }}</h1>';
const CONFIG_BASE = [
  "import { ApplicationConfig, LOCALE_ID, provideBrowserGlobalErrorListeners } from '@angular/core';",
  "import { provideRouter } from '@angular/router';",
];
const CONFIG_FIN = [
  "import { routes } from './app.routes';",
  '',
];
const PROVIDERS = [
  'export const appConfig: ApplicationConfig = {',
  '  providers: [',
  '    provideBrowserGlobalErrorListeners(),',
  '    provideRouter(routes),',
  "    { provide: LOCALE_ID, useValue: 'es-CO' }",
  '  ]',
  '};',
];
const CONFIG_CO = f('app.config.ts', ...CONFIG_BASE,
  "import { registerLocaleData } from '@angular/common';",
  "import localeEsCo from '@angular/common/locales/es-CO';",
  ...CONFIG_FIN, 'registerLocaleData(localeEsCo);', '', ...PROVIDERS);
const CONFIG_SIN = f('app.config.ts', ...CONFIG_BASE, ...CONFIG_FIN, ...PROVIDERS);

export const A06_PIPES: LiveCodeConfig = {
  title: 'Pipes: cambiar cómo se ve un dato',
  steps: [
    {
      caption: 'Un pipe se escribe con | dentro de {{ }}. uppercase muestra el texto en mayúsculas; el dato no cambia.',
      files: [pipesApp('UpperCasePipe'), html(P_UPPER)],
      active: 'app.html',
      highlight: [0],
      preview: '<h1>PAN DE BONO</h1>',
    },
    {
      caption: 'Cada pipe se importa de @angular/common y va en imports. currency da formato de precio, pero al estilo de Estados Unidos.',
      files: [pipesApp('CurrencyPipe, UpperCasePipe'), html(P_UPPER, "<p>{{ precio | currency: 'COP' }}</p>")],
      active: 'app.html',
      highlight: [1],
      preview: '<h1>PAN DE BONO</h1><p>COP2,500.00</p>',
    },
    {
      caption: 'En app.config.ts se registran los datos de Colombia y LOCALE_ID dice que la app está en es-CO.',
      files: [CONFIG_CO, pipesApp('CurrencyPipe, UpperCasePipe'), html(P_UPPER, "<p>{{ precio | currency: 'COP' }}</p>")],
      active: 'app.config.ts',
      highlight: [2, 3, 6, 12],
      preview: '<h1>PAN DE BONO</h1><p>$ 2.500,00</p>',
    },
    {
      caption: "Lo que va después de cada : le da opciones al pipe: 'symbol-narrow' pone solo $ y '1.0-0' quita los decimales.",
      files: [CONFIG_CO, pipesApp('CurrencyPipe, UpperCasePipe'), html(P_UPPER, "<p>{{ precio | currency: 'COP' : 'symbol-narrow' : '1.0-0' }}</p>")],
      active: 'app.html',
      highlight: [1],
      preview: '<h1>PAN DE BONO</h1><p>$ 2.500</p>',
    },
    {
      caption: 'Si falta registerLocaleData, el precio no sale y la consola (F12) dice que no hay datos para es-CO: NG0701.',
      files: [f(CONSOLA, 'ERROR RuntimeError: NG0701: Missing locale data for the locale "es-CO".'), CONFIG_SIN, html(P_UPPER, "<p>{{ precio | currency: 'COP' : 'symbol-narrow' : '1.0-0' }}</p>")],
      active: CONSOLA,
      highlight: [0],
      preview: '<h1>PAN DE BONO</h1>',
    },
  ],
};

// ---------- @let ----------
const LET_APP = app({ core: ['signal'], body: ['  precio = 2500;', '  cantidad = signal(1);'] });
const LET = '@let total = precio * cantidad();';
const LET_HTML = [
  LET,
  '<p>Cantidad: {{ cantidad() }}</p>',
  '<p>Total: {{ total }}</p>',
  "<p>{{ total > 10000 ? 'Envío gratis' : 'Envío: 5000' }}</p>",
];
const LET_BTN = '<button (click)="cantidad.update(n => n + 1)">Agregar</button>';
const LET_PREVIEW = '<p>Cantidad: %n%</p><p>Total: %n*2500%</p><p class="%n<5?cv-oculto%">Envío gratis</p><p class="%n>4?cv-oculto%">Envío: 5000</p>';

export const A06_LET: LiveCodeConfig = {
  title: '@let: guardar un valor dentro del HTML',
  steps: [
    {
      caption: '@let le pone nombre a una cuenta dentro del HTML. Termina en punto y coma.',
      files: [LET_APP, html(LET, '<p>Total: {{ total }}</p>')],
      active: 'app.html',
      highlight: [0],
      preview: '<p>Total: 2500</p>',
    },
    {
      caption: 'total se usa dos veces sin repetir la cuenta: para mostrarlo y para decidir el envío.',
      files: [LET_APP, html(...LET_HTML)],
      active: 'app.html',
      highlight: [2, 3],
      preview: LET_PREVIEW,
      start: 1,
    },
    {
      caption: 'Tu turno: agrega panes. Cuando cantidad cambia, total se recalcula solo; pasa de 10000 con 5 panes.',
      files: [LET_APP, html(...LET_HTML, LET_BTN)],
      active: 'app.html',
      highlight: [4],
      preview: LET_PREVIEW + '%controles%',
      start: 1,
      controls: [{ kind: 'boton', text: 'Agregar', op: 'sumar', max: 9 }],
    },
  ],
};
