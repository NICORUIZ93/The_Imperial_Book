import { CONSOLA, LiveCodeConfig, LiveFile, TERMINAL } from './codigo-vivo-model';

// Capítulo 6 de Angular: plantillas y data binding. Probado con Angular 22.3.2 (8 dic 2026):
// {{ }} con cuentas y ternario, [attr.colspan] (y el error NG8002 con [colspan]),
// [(ngModel)] con un signal y FormsModule (y NG5002 con nombre()), los pipes uppercase y
// currency con y sin es-CO (US$/COP2,500.00 → $ 2.500,00 → $ 2.500), el error NG0701 al
// olvidar registerLocaleData, y @let. Revisado el 8 dic 2026 (ejemplos más claros): (click) con
// update, [disabled] que sigue al stock, [class.agotado], [style.color] y [style.font-size.px],
// #campo con (input) y el error NG8002 con [disable] (reemplazan a ng-evento, ng-propiedad,
// ng-clase, ng-estilo, ng-campo y ng-propiedad-mal en el capítulo 6).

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
const TABLA = (celda: string) => html(
  '<table border="1">',
  '  <tr><td>Pan de bono</td><td>2500</td></tr>',
  `  <tr>${celda}Total: 2500</td></tr>`,
  '</table>',
);
const COLUMNAS = app({ core: ['signal'], body: ['  columnas = signal(2);'] });
const SIN_DATO = app({ body: [] });
const NG8002 = "NG8002: Can't bind to 'colspan' since it isn't a known property of 'td'";
const tabla = (colspan: string) => `<table class="cv-tabla" border="1"><tr><td>Pan de bono</td><td>2500</td></tr><tr><td colspan="${colspan}">Total: 2500</td></tr></table>`;

export const A06_ATRIBUTO: LiveCodeConfig = {
  title: 'Attribute binding: [attr.nombre] para lo que no es propiedad',
  steps: [
    {
      caption: 'Una tabla con colspan="2" escrito a mano: la celda del total ocupa las dos columnas.',
      files: [SIN_DATO, TABLA('<td colspan="2">')],
      active: 'app.html',
      highlight: [2],
      preview: tabla('2'),
    },
    {
      caption: 'Ahora el 2 sale de un signal, columnas, con [colspan]="columnas()". La página ya no se construye.',
      files: [COLUMNAS, TABLA('<td [colspan]="columnas()">')],
      active: 'app.html',
      highlight: [2],
      previewError: NG8002,
    },
    {
      caption: 'La terminal explica: td no tiene una propiedad colspan (en JavaScript se llama colSpan). colspan es un atributo del HTML.',
      files: [f(TERMINAL,
        "✘ [ERROR] NG8002: Can't bind to 'colspan' since it isn't a known property of 'td'. Find more at https://next.angular.dev/errors/NG8002",
        '      3 │   <tr><td [colspan]="columnas()">Total: 2500</td></tr>',
      ), COLUMNAS, TABLA('<td [colspan]="columnas()">')],
      active: TERMINAL,
      highlight: [0],
      previewError: NG8002,
    },
    {
      caption: 'Línea 3: [attr.colspan]. Angular escribe el atributo colspan="2" y la tabla vuelve.',
      files: [COLUMNAS, TABLA('<td [attr.colspan]="columnas()">')],
      active: 'app.html',
      highlight: [2],
      preview: tabla('2'),
    },
    {
      caption: 'Tu turno: cambia columnas a 1. La celda del total ocupa una sola columna.',
      files: [COLUMNAS, TABLA('<td [attr.colspan]="columnas()">')],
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

// ---------- Event binding ----------
const CANTIDAD = app({ core: ['signal'], body: ['  cantidad = signal(0);'] });
const CANTIDAD_METODO = app({ core: ['signal'], body: ['  cantidad = signal(0);', '', '  agregar() {', '    this.cantidad.update(n => n + 1);', '  }'] });
const PANES = '<p>Panes: {{ cantidad() }}</p>';
const AGREGAR = [{ kind: 'boton' as const, text: 'Agregar pan', op: 'sumar' as const }];

export const A06_EVENTO: LiveCodeConfig = {
  title: 'Event binding: (click) ejecuta código al tocar',
  steps: [
    {
      caption: 'Un signal guarda la cantidad: signal(0). En el HTML se lee con paréntesis y la página dice «Panes: 0».',
      files: [CANTIDAD, html(PANES)],
      active: 'app.ts',
      highlight: [9],
      preview: '<p>Panes: 0</p>',
    },
    {
      caption: 'Línea 2: un botón con (click). Lo de las comillas se ejecuta en cada toque: update suma 1 al valor actual.',
      files: [CANTIDAD, html(PANES, '<button (click)="cantidad.update(n => n + 1)">Agregar pan</button>')],
      active: 'app.html',
      preview: '<p>Panes: 0</p><span class="cv-btn-falso">Agregar pan</span>',
    },
    {
      caption: 'Tu turno: toca «Agregar pan». Cada toque suma 1 y el párrafo cambia solo.',
      files: [CANTIDAD, html(PANES, '<button (click)="cantidad.update(n => n + 1)">Agregar pan</button>')],
      active: 'app.html',
      highlight: [1],
      preview: '<p>Panes: %n%</p>%controles%',
      controls: AGREGAR,
    },
    {
      caption: 'Líneas 12 a 14: el código del clic pasa a un método, agregar(). El botón ahora dice (click)="agregar()" y hace lo mismo.',
      files: [CANTIDAD_METODO, html(PANES, '<button (click)="agregar()">Agregar pan</button>')],
      active: 'app.ts',
      highlight: [11, 12, 13],
      preview: '<p>Panes: %n%</p>%controles%',
      controls: AGREGAR,
    },
  ],
};

// ---------- Property binding ----------
const STOCK3 = app({ core: ['signal'], body: ['  stock = signal(3);'] });
const QUEDAN = '<p>Quedan: {{ stock() }}</p>';

export const A06_PROPIEDAD: LiveCodeConfig = {
  title: 'Property binding: [disabled] sigue a un dato',
  steps: [
    {
      caption: 'Quedan 3 panes y cada toque de «Comprar» resta 1. Tu turno: tócalo cuatro veces. Pasa de 0 a -1: vendiste un pan que no existe.',
      files: [STOCK3, html(QUEDAN, '<button (click)="stock.update(n => n - 1)">Comprar</button>')],
      active: 'app.html',
      highlight: [1],
      preview: '<p>Quedan: %n%</p>%controles%',
      start: 3,
      controls: [{ kind: 'boton', text: 'Comprar', op: 'restar', min: -9 }],
    },
    {
      caption: 'Línea 2: se agrega [disabled]="stock() === 0". Tu turno: compra hasta 0. Ahí el botón se apaga solo.',
      files: [STOCK3, html(QUEDAN, '<button [disabled]="stock() === 0" (click)="stock.update(n => n - 1)">Comprar</button>')],
      active: 'app.html',
      preview: '<p>Quedan: %n%</p>%controles%',
      start: 3,
      controls: [{ kind: 'boton', text: 'Comprar', op: 'restar', desactivarEnCero: true }],
    },
    {
      caption: 'Línea 3: «Llegó el pan» pone el stock en 10. Tu turno: vende todo y luego toca «Llegó el pan»: «Comprar» se enciende otra vez.',
      files: [STOCK3, html(QUEDAN, '<button [disabled]="stock() === 0" (click)="stock.update(n => n - 1)">Comprar</button>', '<button (click)="stock.set(10)">Llegó el pan</button>')],
      active: 'app.html',
      preview: '<p>Quedan: %n%</p>%controles%',
      start: 3,
      controls: [{ kind: 'boton', text: 'Comprar', op: 'restar', desactivarEnCero: true }, { kind: 'boton', text: 'Llegó el pan', op: 'poner', valor: 10 }],
    },
  ],
};

// ---------- Class binding ----------
const STOCK0 = app({ core: ['signal'], body: ['  stock = signal(0);'] });
const CSS_AGOTADO = f('app.css', '.agotado {', '  color: gray;', '}');
const P_CLASE = '<p [class.agotado]="stock() === 0">Pan de bono</p>';
const LLEGO_VENDER = [{ kind: 'boton' as const, text: 'Llegó el pan', op: 'poner' as const, valor: 10 }, { kind: 'boton' as const, text: 'Vender todo', op: 'poner' as const, valor: 0 }];

export const A06_CLASE: LiveCodeConfig = {
  title: 'Class binding: [class.nombre] pone o quita una clase',
  steps: [
    {
      caption: 'En app.css, una clase agotado que pone el texto gris. El párrafo todavía no la usa: se ve normal.',
      files: [STOCK0, html('<p>Pan de bono</p>'), CSS_AGOTADO],
      active: 'app.css',
      highlight: [0, 1, 2],
      preview: '<p>Pan de bono</p>',
    },
    {
      caption: 'Línea 1: [class.agotado]="stock() === 0". Como stock es 0, el párrafo recibe la clase y sale gris.',
      files: [STOCK0, html(P_CLASE), CSS_AGOTADO],
      active: 'app.html',
      preview: '<p class="cv-apagado">Pan de bono</p>',
    },
    {
      caption: 'Líneas 2 y 3: dos botones cambian el stock. Tu turno: toca «Llegó el pan» (se quita la clase) y «Vender todo» (vuelve).',
      files: [STOCK0, html(P_CLASE, '<button (click)="stock.set(10)">Llegó el pan</button>', '<button (click)="stock.set(0)">Vender todo</button>'), CSS_AGOTADO],
      active: 'app.html',
      preview: '<p class="%n===0?cv-apagado%">Pan de bono</p>%controles%',
      controls: LLEGO_VENDER,
    },
  ],
};

// ---------- Style binding ----------
const COLOR = "<p [style.color]=\"stock() === 0 ? 'gray' : 'green'\">Mantecada</p>";
const TAMANO = app({ core: ['signal'], body: ['  stock = signal(0);', '  tamano = signal(16);'] });

export const A06_ESTILO: LiveCodeConfig = {
  title: 'Style binding: [style.propiedad] pone un estilo con un dato',
  steps: [
    {
      caption: "Línea 1: [style.color]. Con stock en 0, la expresión da 'gray' y Angular escribe style=\"color: gray\".",
      files: [STOCK0, html(COLOR)],
      active: 'app.html',
      highlight: [0],
      preview: '<p class="cv-apagado">Mantecada</p>',
    },
    {
      caption: "Líneas 2 y 3: dos botones. Tu turno: toca «Llegó el pan»; la expresión da 'green' y el texto cambia de color.",
      files: [STOCK0, html(COLOR, '<button (click)="stock.set(10)">Llegó el pan</button>', '<button (click)="stock.set(0)">Vender todo</button>')],
      active: 'app.html',
      preview: '<p class="%n===0?cv-apagado% %n!==0?cv-on%">Mantecada</p>%controles%',
      controls: LLEGO_VENDER,
    },
    {
      caption: 'Si el estilo lleva unidad, va al final: [style.font-size.px]="tamano()". tamano empieza en 16. Tu turno: A+ suma 4 px y A- resta 4.',
      files: [TAMANO, html('<p [style.font-size.px]="tamano()">Mantecada</p>', '<button (click)="tamano.update(n => n + 4)">A+</button>', '<button (click)="tamano.update(n => n - 4)">A-</button>')],
      active: 'app.html',
      preview: '<p class="cv-fs-%n%">Mantecada</p>%controles%',
      start: 16,
      controls: [{ kind: 'boton', text: 'A+', op: 'sumar', paso: 4, max: 32 }, { kind: 'boton', text: 'A-', op: 'restar', paso: 4, min: 12 }],
    },
  ],
};

// ---------- Variables de plantilla ----------
const CLIENTE = app({ core: ['signal'], body: ["  cliente = signal('');"] });
const PEDIDO = '<p>Pedido a nombre de: {{ cliente() }}</p>';
const CAMPO = [{ kind: 'campo' as const, label: 'Nombre del cliente', placeholder: 'Escribe un nombre' }];

export const A06_CAMPO: LiveCodeConfig = {
  title: 'Variables de plantilla: #campo le pone nombre a un elemento',
  steps: [
    {
      caption: 'Un campo y un párrafo. Nada los une: si escribes, el párrafo no cambia.',
      files: [CLIENTE, html('<input />', PEDIDO)],
      active: 'app.html',
      highlight: [0, 1],
      preview: '%controles%<p>Pedido a nombre de: </p>',
      controls: CAMPO,
    },
    {
      caption: 'Línea 1: #campo le pone nombre al input, y (input) guarda campo.value en el signal con cada letra.',
      files: [CLIENTE, html('<input #campo (input)="cliente.set(campo.value)" />', PEDIDO)],
      active: 'app.html',
      preview: '%controles%<p>Pedido a nombre de: %valor%</p>',
      controls: CAMPO,
    },
    {
      caption: 'Tu turno: escribe un nombre en el campo. El párrafo lo repite letra por letra.',
      files: [CLIENTE, html('<input #campo (input)="cliente.set(campo.value)" />', PEDIDO)],
      active: 'app.html',
      highlight: [0, 1],
      preview: '%controles%<p>Pedido a nombre de: %valor%</p>',
      controls: [{ kind: 'campo', label: 'Tu nombre', placeholder: 'Escribe aquí' }],
    },
  ],
};

// ---------- El error más común ----------
const NG8002_DISABLE = "NG8002: Can't bind to 'disable' since it isn't a known property of 'button'";
const COMPRAR_BIEN = html('<p>Quedan: {{ stock() }}</p>', '<button [disabled]="stock() === 0">Comprar</button>');
const COMPRAR_MAL = html('<p>Quedan: {{ stock() }}</p>', '<button [disable]="stock() === 0">Comprar</button>');

export const A06_PROPIEDAD_MAL: LiveCodeConfig = {
  title: 'El error de escribir mal la propiedad',
  steps: [
    {
      caption: 'Así funciona: [disabled] apaga «Comprar» porque quedan 0 panes.',
      files: [STOCK0, COMPRAR_BIEN],
      active: 'app.html',
      highlight: [1],
      preview: '<p>Quedan: 0</p><span class="cv-btn-falso cv-apagado">Comprar</span>',
    },
    {
      caption: 'Línea 2: se borró la «d» final, [disable]. La página deja de construirse.',
      files: [STOCK0, COMPRAR_MAL],
      active: 'app.html',
      previewError: NG8002_DISABLE,
    },
    {
      caption: 'La terminal nombra la propiedad (disable), el elemento (button) y la línea.',
      files: [f(TERMINAL,
        `✘ [ERROR] ${NG8002_DISABLE}. Find more at https://next.angular.dev/errors/NG8002`,
        '      2 │ <button [disable]="stock() === 0">Comprar</button>',
      ), STOCK0, COMPRAR_MAL],
      active: TERMINAL,
      highlight: [0],
      previewError: NG8002_DISABLE,
    },
    {
      caption: 'Línea 2: vuelve [disabled], con «d». La página se construye otra vez.',
      files: [STOCK0, COMPRAR_BIEN],
      active: 'app.html',
      preview: '<p>Quedan: 0</p><span class="cv-btn-falso cv-apagado">Comprar</span>',
    },
  ],
};
