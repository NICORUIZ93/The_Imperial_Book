import { LiveCodeConfig, LiveFile, TERMINAL } from './codigo-vivo-model';

// Capítulo 8 de Angular: comunicación entre componentes. Probado con Angular 22.3.2
// (8 dic 2026, ng build y la página recorrida con Playwright): input() con valor por
// defecto, input.required(), output() + emit y $event, model() con [(valor)] y el
// evento valorChange, <ng-content /> y <ng-content select>, viewChild.required() con
// un componente hijo, y el error NG8008 al no pasar un input obligatorio. Revisado el 8 dic
// 2026 (ejemplos más claros): cada paso ya muestra la página, desde el primero.

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });

/** Un componente como lo crea `ng g c`: imports de @angular/core, otros imports y el cuerpo de la clase. */
const comp = (archivo: string, clase: string, selector: string, core: string[], cuerpo: string[], usa: string[] = []): LiveFile => {
  const base = archivo.split('/').pop()!.replace('.ts', '');
  const otros = usa.map(c => `import { ${c} } from './${c.toLowerCase()}/${c.toLowerCase()}';`);
  return f(archivo,
    `import { ${['Component', ...core].join(', ')} } from '@angular/core';`,
    ...otros,
    '',
    '@Component({',
    `  imports: [${usa.join(', ')}],`,
    `  selector: '${selector}',`,
    `  styleUrl: './${base}.css',`,
    `  templateUrl: './${base}.html',`,
    '})',
    ...(cuerpo.length ? [`export class ${clase} {`, ...cuerpo, '}'] : [`export class ${clase} {}`]),
  );
};
const app = (core: string[], usa: string[], ...cuerpo: string[]) => comp('app.ts', 'App', 'app-root', core, cuerpo, usa);
const html = (...lines: string[]) => f('app.html', ...lines);

// ---------- Producto: input(), input.required() y output() ----------
const producto = (core: string[], ...cuerpo: string[]) => comp('producto/producto.ts', 'Producto', 'app-producto', core, cuerpo);
const P_HTML = f('producto/producto.html', '<p>{{ nombre() }}: {{ precio() }}</p>');
const NOMBRE_DEF = "  nombre = input('Producto');";
const NOMBRE_REQ = '  nombre = input.required<string>();';
const PRECIO = '  precio = input(0);';
const PAN = '<app-producto nombre="Pan de bono" [precio]="2500" />';
const ALMOJABANA = '<app-producto nombre="Almojábana" [precio]="2200" />';
const PROD_DEF = producto(['input'], NOMBRE_DEF, PRECIO);
const PROD_REQ = producto(['input'], NOMBRE_REQ, PRECIO);
const APP_P = app([], ['Producto']);

export const A08_INPUT: LiveCodeConfig = {
  title: 'input(): un dato que le llega al componente desde afuera',
  steps: [
    {
      caption: 'Producto tiene dos inputs; entre paréntesis va el valor por defecto. App lo usa sin pasarle nada: se ve «Producto: 0».',
      files: [PROD_DEF, P_HTML, APP_P, html('<app-producto />')],
      active: 'producto/producto.ts',
      highlight: [9, 10],
      preview: '<p>Producto: 0</p>',
    },
    {
      caption: 'Línea 1 de app.html: nombre="Pan de bono". El hijo recibe ese texto y lo muestra en vez de «Producto».',
      files: [PROD_DEF, P_HTML, APP_P, html('<app-producto nombre="Pan de bono" />')],
      active: 'app.html',
      preview: '<p>Pan de bono: 0</p>',
    },
    {
      caption: 'Se agrega [precio]="2500". Con corchetes, Angular evalúa lo de adentro y llega el número 2500.',
      files: [PROD_DEF, P_HTML, APP_P, html(PAN)],
      active: 'app.html',
      preview: '<p>Pan de bono: 2500</p>',
    },
    {
      caption: 'Líneas 2 y 3: el mismo componente dos veces más. La almojábana trae sus datos; el último no trae nada y usa los de por defecto.',
      files: [PROD_DEF, P_HTML, APP_P, html(PAN, ALMOJABANA, '<app-producto />')],
      active: 'app.html',
      preview: '<p>Pan de bono: 2500</p><p>Almojábana: 2200</p><p>Producto: 0</p>',
    },
  ],
};

const TS2322 = "TS2322: Type 'string' is not assignable to type 'number'.";

export const A08_INPUT_REQUIRED: LiveCodeConfig = {
  title: 'input.required(): un dato que no puede faltar',
  steps: [
    {
      caption: 'Así venía: nombre tiene un valor por defecto. App le pasa «Almojábana» y no le pasa precio: queda en 0.',
      files: [PROD_DEF, P_HTML, APP_P, html('<app-producto nombre="Almojábana" />')],
      active: 'producto/producto.ts',
      highlight: [9],
      preview: '<p>Almojábana: 0</p>',
    },
    {
      caption: 'Línea 10: nombre pasa a input.required<string>(). Ya no tiene valor por defecto; <string> dice que es texto. La página no cambia porque App sí lo pasa.',
      files: [PROD_REQ, P_HTML, APP_P, html('<app-producto nombre="Almojábana" />')],
      active: 'producto/producto.ts',
      preview: '<p>Almojábana: 0</p>',
    },
    {
      caption: 'Línea 1 de app.html: precio="2200", sin corchetes. Llega el texto "2200" y precio espera un número: ng build falla.',
      files: [f(TERMINAL,
        `✘ [ERROR] ${TS2322}`,
        '      1 │ <app-producto nombre="Almojábana" precio="2200" />',
      ), PROD_REQ, P_HTML, APP_P, html('<app-producto nombre="Almojábana" precio="2200" />')],
      active: TERMINAL,
      highlight: [0],
      previewError: TS2322,
    },
    {
      caption: 'Con corchetes, [precio]="2200", llega el número. La página vuelve: «Almojábana: 2200».',
      files: [PROD_REQ, P_HTML, APP_P, html('<app-producto nombre="Almojábana" [precio]="2200" />')],
      active: 'app.html',
      highlight: [0],
      preview: '<p>Almojábana: 2200</p>',
    },
  ],
};

const AGREGAR = '  agregar = output<string>();';
const P_BTN_SOLO = f('producto/producto.html', '<p>{{ nombre() }}: {{ precio() }}</p>', '<button>Agregar</button>');
const P_BTN = f('producto/producto.html', '<p>{{ nombre() }}: {{ precio() }}</p>', '<button (click)="agregar.emit(nombre())">Agregar</button>');
const CARRITO = ['  carrito = signal<string[]>([]);', '', '  guardar(nombre: string) {', '    this.carrito.update(lista => [...lista, nombre]);', '  }'];
const MANTECADA = '<app-producto nombre="Mantecada" [precio]="3000" />';
const PAN_EV = '<app-producto nombre="Pan de bono" [precio]="2500" (agregar)="guardar($event)" />';
const MANT_EV = '<app-producto nombre="Mantecada" [precio]="3000" (agregar)="guardar($event)" />';
const VISTA_DOS = '<p>Pan de bono: 2500</p><span class="cv-btn-falso">Agregar</span><p>Mantecada: 3000</p><span class="cv-btn-falso">Agregar</span>';

export const A08_OUTPUT: LiveCodeConfig = {
  title: 'output(): el componente avisa hacia afuera',
  steps: [
    {
      caption: 'Cada producto tiene un botón «Agregar», pero todavía no avisa a nadie: tocarlo no hace nada.',
      files: [PROD_REQ, P_BTN_SOLO, APP_P, html(PAN, MANTECADA)],
      active: 'producto/producto.html',
      highlight: [1],
      preview: VISTA_DOS,
    },
    {
      caption: 'Línea 12 de producto.ts: agregar = output<string>(), un aviso que lleva un texto. El botón lo dispara con emit(nombre()). App aún no escucha.',
      files: [producto(['input', 'output'], NOMBRE_REQ, PRECIO, AGREGAR), P_BTN, APP_P, html(PAN, MANTECADA)],
      active: 'producto/producto.ts',
      preview: VISTA_DOS,
    },
    {
      caption: 'App escucha con (agregar)="guardar($event)", como un (click). $event es el nombre que mandó emit; guardar() lo agrega al carrito.',
      files: [producto(['input', 'output'], NOMBRE_REQ, PRECIO, AGREGAR), P_BTN, app(['signal'], ['Producto'], ...CARRITO), html(PAN_EV, MANT_EV, '<p>En el carrito: {{ carrito().length }}</p>')],
      active: 'app.html',
      preview: '<p>Pan de bono: 2500</p><p>Mantecada: 3000</p><p>En el carrito: 0</p>',
    },
    {
      caption: 'Tu turno: agrega productos. Cada toque viaja del hijo (Producto) al padre (App) y el número sube.',
      files: [producto(['input', 'output'], NOMBRE_REQ, PRECIO, AGREGAR), P_BTN, app(['signal'], ['Producto'], ...CARRITO), html(PAN_EV, MANT_EV, '<p>En el carrito: {{ carrito().length }}</p>')],
      active: 'app.html',
      highlight: [0, 1],
      preview: '<p>Pan de bono: 2500</p><p>Mantecada: 3000</p><p>En el carrito: %n%</p>',
      controls: [
        { kind: 'boton', text: 'Agregar pan de bono', op: 'sumar' },
        { kind: 'boton', text: 'Agregar mantecada', op: 'sumar' },
      ],
    },
  ],
};

// ---------- Cantidad: model() y [( )] ----------
const cantidad = (...cuerpo: string[]) => comp('cantidad/cantidad.ts', 'Cantidad', 'app-cantidad', ['model'], cuerpo);
const VALOR = '  valor = model(1);';
const C_HTML = f('cantidad/cantidad.html', '<button (click)="valor.update(v => v - 1)">-</button>', '{{ valor() }}', '<button (click)="valor.update(v => v + 1)">+</button>');
const PANES = '  panes = signal(2);';
const DOBLE = '<app-cantidad [(valor)]="panes" />';
const PIDES = '<p>Pides {{ panes() }} panes de bono: {{ panes() * 2500 }} pesos</p>';
const MENOS_MAS = [
  { kind: 'boton' as const, text: '-', op: 'restar' as const, min: -99 },
  { kind: 'boton' as const, text: '+', op: 'sumar' as const },
];

export const A08_MODEL: LiveCodeConfig = {
  title: 'model(): un dato que baja al hijo y vuelve al padre',
  steps: [
    {
      caption: 'Cantidad es un selector: model(1) es un input que el propio hijo cambia con update. Tu turno: toca - y +.',
      files: [cantidad(VALOR), C_HTML, app([], ['Cantidad']), html('<app-cantidad />')],
      active: 'cantidad/cantidad.ts',
      highlight: [9],
      preview: '<p>%n%</p>%controles%',
      start: 1,
      controls: MENOS_MAS,
    },
    {
      caption: 'App tiene panes = signal(2) y lo une con [(valor)]="panes": el hijo arranca en 2. Tu turno: toca - y +; el texto del padre cambia solo.',
      files: [cantidad(VALOR), C_HTML, app(['signal'], ['Cantidad'], PANES), html(DOBLE, PIDES)],
      active: 'app.html',
      preview: '<p>%n%</p>%controles%<p>Pides %n% panes de bono: %n*2500% pesos</p>',
      start: 2,
      controls: MENOS_MAS,
    },
    {
      caption: 'Línea 3: un botón del padre, panes.set(6). Tu turno: tócalo. El selector del hijo también pasa a 6: el dato es uno solo.',
      files: [cantidad(VALOR), C_HTML, app(['signal'], ['Cantidad'], PANES), html(DOBLE, PIDES, '<button (click)="panes.set(6)">Media docena</button>')],
      active: 'app.html',
      preview: '<p>%n%</p>%controles%<p>Pides %n% panes de bono: %n*2500% pesos</p>',
      start: 2,
      controls: [...MENOS_MAS, { kind: 'boton', text: 'Media docena', op: 'poner', valor: 6 }],
    },
  ],
};

// ---------- Tarjeta: <ng-content /> ----------
const tarjeta = () => comp('tarjeta/tarjeta.ts', 'Tarjeta', 'app-tarjeta', [], []);
const T_CSS = f('tarjeta/tarjeta.css', '.tarjeta {', '  border: 2px solid #c58b2b;', '  border-radius: 8px;', '  padding: 12px;', '  margin-bottom: 8px;', '}');
const caja = (...celdas: string[]) => `<table border="1" cellpadding="10" width="100%"><tr><td>${celdas.join('')}</td></tr></table><br>`;
const T_HUECO = f('tarjeta/tarjeta.html', '<div class="tarjeta">', '  <ng-content />', '</div>');
const T_VACIA = f('tarjeta/tarjeta.html', '<div class="tarjeta">', '</div>');
const APP_T = app([], ['Tarjeta']);
const DOS_TARJETAS = html('<app-tarjeta>', '  <p>Pan de bono: 2500</p>', '</app-tarjeta>', '<app-tarjeta>', '  <p>Almojábana: 2200</p>', '  <button>Agregar</button>', '</app-tarjeta>');

export const A08_NG_CONTENT: LiveCodeConfig = {
  title: '<ng-content />: el componente muestra lo que le ponen adentro',
  steps: [
    {
      caption: 'Tarjeta es un marco con borde. <ng-content /> marca el hueco; App escribe un párrafo entre <app-tarjeta> y </app-tarjeta> y sale dentro del marco.',
      files: [tarjeta(), T_HUECO, T_CSS, APP_T, html('<app-tarjeta>', '  <p>Pan de bono: 2500</p>', '</app-tarjeta>')],
      active: 'app.html',
      highlight: [0, 1, 2],
      preview: caja('<p>Pan de bono: 2500</p>'),
    },
    {
      caption: 'Líneas 4 a 7: otra tarjeta con otro contenido, incluso un botón. El marco es el mismo.',
      files: [tarjeta(), T_HUECO, T_CSS, APP_T, DOS_TARJETAS],
      active: 'app.html',
      preview: caja('<p>Pan de bono: 2500</p>') + caja('<p>Almojábana: 2200</p><span class="cv-btn-falso">Agregar</span>'),
    },
    {
      caption: 'Si se borra <ng-content /> de tarjeta.html, la tarjeta no tiene dónde poner lo de adentro: los marcos salen vacíos.',
      files: [tarjeta(), T_VACIA, T_CSS, APP_T, DOS_TARJETAS],
      active: 'tarjeta/tarjeta.html',
      highlight: [0, 1],
      preview: caja('&nbsp;') + caja('&nbsp;'),
    },
  ],
};

const T_SOLO = f('tarjeta/tarjeta.html', '<div class="tarjeta">', '  <ng-content />', '</div>');
const T_H2 = f('tarjeta/tarjeta.html', '<div class="tarjeta">', '  <ng-content select="h2" />', '  <ng-content />', '</div>');
const T_SELECT = f('tarjeta/tarjeta.html', '<div class="tarjeta">', '  <ng-content select="h2" />', '  <ng-content />', '  <footer>', '    <ng-content select=".precio" />', '  </footer>', '</div>');
const T_SIN_RESTO = f('tarjeta/tarjeta.html', '<div class="tarjeta">', '  <ng-content select="h2" />', '  <footer>', '    <ng-content select=".precio" />', '  </footer>', '</div>');
const APP_SELECT = html('<app-tarjeta>', '  <p class="precio">2500 pesos</p>', '  <p>Horneado hoy</p>', '  <h2>Pan de bono</h2>', '</app-tarjeta>');

export const A08_NG_CONTENT_SELECT: LiveCodeConfig = {
  title: '<ng-content select>: varios huecos con nombre',
  steps: [
    {
      caption: 'Con un solo <ng-content />, todo sale en el orden en que App lo escribió: precio, texto y título al final.',
      files: [tarjeta(), T_SOLO, T_CSS, APP_T, APP_SELECT],
      active: 'app.html',
      highlight: [1, 2, 3],
      preview: caja('<p>2500 pesos</p><p>Horneado hoy</p><h2>Pan de bono</h2>'),
    },
    {
      caption: 'Línea 2 de tarjeta.html: un hueco con select="h2". Recibe los <h2>, así que el título sube; el <ng-content /> sin select recibe lo demás.',
      files: [tarjeta(), T_H2, T_CSS, APP_T, APP_SELECT],
      active: 'tarjeta/tarjeta.html',
      preview: caja('<h2>Pan de bono</h2><p>2500 pesos</p><p>Horneado hoy</p>'),
    },
    {
      caption: 'Líneas 4 a 6: un pie con select=".precio". Lo que tenga la clase precio baja al final.',
      files: [tarjeta(), T_SELECT, T_CSS, APP_T, APP_SELECT],
      active: 'tarjeta/tarjeta.html',
      preview: caja('<h2>Pan de bono</h2><p>Horneado hoy</p><p>2500 pesos</p>'),
    },
    {
      caption: 'Sin el <ng-content /> de en medio, «Horneado hoy» desaparece: lo que no encaja en ningún hueco no se muestra.',
      files: [tarjeta(), T_SIN_RESTO, T_CSS, APP_T, APP_SELECT],
      active: 'tarjeta/tarjeta.html',
      highlight: [1, 2],
      preview: caja('<h2>Pan de bono</h2><p>2500 pesos</p>'),
    },
  ],
};

// ---------- viewChild() ----------
const REINICIAR = ['', '  reiniciar() {', '    this.valor.set(1);', '  }'];
const SELECTOR = '  selector = viewChild.required(Cantidad);';
const EMPEZAR = ['', '  empezarDeNuevo() {', '    this.selector().reiniciar();', '  }'];
const VC_HTML = html('<app-cantidad />', '<button (click)="empezarDeNuevo()">Empezar de nuevo</button>');

export const A08_VIEWCHILD: LiveCodeConfig = {
  title: 'viewChild(): el padre toma un hijo de su plantilla',
  steps: [
    {
      caption: 'Cantidad tiene un método reiniciar() que vuelve a 1, pero nadie lo llama. Tu turno: sube la cantidad con +.',
      files: [cantidad(VALOR, ...REINICIAR), C_HTML, app([], ['Cantidad']), html('<app-cantidad />')],
      active: 'cantidad/cantidad.ts',
      highlight: [10, 11, 12, 13],
      preview: '<p>%n%</p>%controles%',
      start: 1,
      controls: MENOS_MAS,
    },
    {
      caption: 'En app.ts, viewChild.required(Cantidad) busca el <app-cantidad> del HTML de App, y empezarDeNuevo() llama a su reiniciar().',
      files: [cantidad(VALOR, ...REINICIAR), C_HTML, app(['viewChild'], ['Cantidad'], SELECTOR, ...EMPEZAR), html('<app-cantidad />')],
      active: 'app.ts',
      preview: '<p>%n%</p>%controles%',
      start: 1,
      controls: MENOS_MAS,
    },
    {
      caption: 'Línea 2 de app.html: un botón de App. Tu turno: sube la cantidad con + y luego toca «Empezar de nuevo»: vuelve a 1.',
      files: [cantidad(VALOR, ...REINICIAR), C_HTML, app(['viewChild'], ['Cantidad'], SELECTOR, ...EMPEZAR), VC_HTML],
      active: 'app.html',
      preview: '<p>%n%</p>%controles%',
      start: 1,
      controls: [...MENOS_MAS, { kind: 'boton', text: 'Empezar de nuevo', op: 'poner', valor: 1 }],
    },
  ],
};

// ---------- El error más común ----------
const FALTA = '<app-producto [precio]="2500" />';
const ERROR_NG8008 = "NG8008: Required input 'nombre' from component Producto must be specified.";

export const A08_INPUT_FALTA: LiveCodeConfig = {
  title: 'El error de olvidar un input obligatorio',
  steps: [
    {
      caption: 'Así funciona: nombre es obligatorio (input.required) y App se lo pasa.',
      files: [PROD_REQ, P_HTML, APP_P, html(PAN)],
      active: 'app.html',
      highlight: [0],
      preview: '<p>Pan de bono: 2500</p>',
    },
    {
      caption: 'Línea 1: se borró nombre="Pan de bono". La aplicación deja de compilar.',
      files: [PROD_REQ, P_HTML, APP_P, html(FALTA)],
      active: 'app.html',
      highlight: [0],
      previewError: ERROR_NG8008,
    },
    {
      caption: 'ng build dice cuál falta: el input nombre, del componente Producto, en app.html línea 1.',
      files: [f(TERMINAL,
        `✘ [ERROR] ${ERROR_NG8008}`,
        '',
        '    src/app/app.html:1:1:',
        `      1 │ ${FALTA}`,
        '        ╵  ~~~~~~~~~~~~',
      ), PROD_REQ, P_HTML, APP_P, html(FALTA)],
      active: TERMINAL,
      highlight: [0],
      previewError: ERROR_NG8008,
    },
    {
      caption: 'Línea 1: vuelve nombre="Pan de bono". La página vuelve.',
      files: [PROD_REQ, P_HTML, APP_P, html(PAN)],
      active: 'app.html',
      highlight: [0],
      preview: '<p>Pan de bono: 2500</p>',
    },
  ],
};
