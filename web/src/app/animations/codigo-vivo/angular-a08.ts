import { LiveCodeConfig, LiveFile, TERMINAL } from './codigo-vivo-model';

// Capítulo 8 de Angular: comunicación entre componentes. Probado con Angular 22.3.2
// (8 dic 2026, ng build y la página recorrida con Playwright): input() con valor por
// defecto, input.required(), output() + emit y $event, model() con [(valor)] y el
// evento valorChange, <ng-content /> y <ng-content select>, viewChild.required() con
// un componente hijo, y el error NG8008 al no pasar un input obligatorio.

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
const H1 = '<h1>Panadería La Espiga</h1>';
const PAN = '<app-producto nombre="Pan de bono" [precio]="2500" />';
const ALMOJABANA = '<app-producto nombre="Almojábana" [precio]="2200" />';

export const A08_INPUT: LiveCodeConfig = {
  title: 'input(): un dato que le llega al componente desde afuera',
  steps: [
    {
      caption: 'El componente Producto tiene dos inputs. Entre paréntesis va el valor que usa si nadie le pasa nada.',
      files: [producto(['input'], NOMBRE_DEF, PRECIO), P_HTML],
      active: 'producto/producto.ts',
      highlight: [0, 9, 10],
    },
    {
      caption: 'Un input es un signal: en su HTML se lee con paréntesis, nombre() y precio().',
      files: [producto(['input'], NOMBRE_DEF, PRECIO), P_HTML],
      active: 'producto/producto.html',
      highlight: [0],
    },
    {
      caption: 'App le pasa los datos como atributos. nombre="…" es texto fijo; [precio]="2500" es una expresión: el número 2500.',
      files: [producto(['input'], NOMBRE_DEF, PRECIO), P_HTML, app([], ['Producto']), html(H1, PAN)],
      active: 'app.html',
      highlight: [1],
      preview: '<h1>Panadería La Espiga</h1><p>Pan de bono: 2500</p>',
    },
    {
      caption: 'El mismo componente, con otros datos. Y sin datos usa los valores por defecto: «Producto: 0».',
      files: [producto(['input'], NOMBRE_DEF, PRECIO), P_HTML, app([], ['Producto']), html(H1, PAN, ALMOJABANA, '<app-producto />')],
      active: 'app.html',
      highlight: [2, 3],
      preview: '<h1>Panadería La Espiga</h1><p>Pan de bono: 2500</p><p>Almojábana: 2200</p><p>Producto: 0</p>',
    },
  ],
};

export const A08_INPUT_REQUIRED: LiveCodeConfig = {
  title: 'input.required(): un dato que no puede faltar',
  steps: [
    {
      caption: 'Un producto sin nombre no tiene sentido. input.required dice que el dato es obligatorio; <string> dice que es texto.',
      files: [producto(['input'], NOMBRE_REQ, PRECIO), P_HTML],
      active: 'producto/producto.ts',
      highlight: [9],
    },
    {
      caption: 'Un input obligatorio no lleva valor por defecto: siempre lo trae quien usa el componente.',
      files: [producto(['input'], NOMBRE_REQ, PRECIO), P_HTML, app([], ['Producto']), html(H1, PAN, '<app-producto nombre="Almojábana" />')],
      active: 'app.html',
      highlight: [1, 2],
      preview: '<h1>Panadería La Espiga</h1><p>Pan de bono: 2500</p><p>Almojábana: 0</p>',
    },
    {
      caption: 'precio sigue siendo opcional: a la almojábana no se le pasó y quedó en 0.',
      files: [producto(['input'], NOMBRE_REQ, PRECIO), P_HTML, app([], ['Producto']), html(H1, PAN, '<app-producto nombre="Almojábana" />')],
      active: 'producto/producto.ts',
      highlight: [10],
      preview: '<h1>Panadería La Espiga</h1><p>Pan de bono: 2500</p><p>Almojábana: 0</p>',
    },
    {
      caption: 'Si el precio llega como texto (precio="2500", sin corchetes), ng build se queja: el input espera un número.',
      files: [f(TERMINAL,
        "✘ [ERROR] TS2322: Type 'string' is not assignable to type 'number'.",
        '      1 │ <app-producto nombre="Pan de bono" precio="2500" />',
      ), producto(['input'], NOMBRE_REQ, PRECIO), app([], ['Producto']), html('<app-producto nombre="Pan de bono" precio="2500" />')],
      active: TERMINAL,
      highlight: [0],
      previewError: "TS2322: Type 'string' is not assignable to type 'number'.",
    },
  ],
};

const AGREGAR = '  agregar = output<string>();';
const P_BTN = f('producto/producto.html', '<p>{{ nombre() }}: {{ precio() }}</p>', '<button (click)="agregar.emit(nombre())">Agregar</button>');
const CARRITO = ['  carrito = signal<string[]>([]);', '', '  guardar(nombre: string) {', '    this.carrito.update(lista => [...lista, nombre]);', '  }'];
const PAN_EV = '<app-producto nombre="Pan de bono" [precio]="2500" (agregar)="guardar($event)" />';
const MANT_EV = '<app-producto nombre="Mantecada" [precio]="3000" (agregar)="guardar($event)" />';
const VISTA_DOS = '<p>Pan de bono: 2500</p><span class="cv-btn-falso">Agregar</span><p>Mantecada: 3000</p><span class="cv-btn-falso">Agregar</span>';

export const A08_OUTPUT: LiveCodeConfig = {
  title: 'output(): el componente avisa hacia afuera',
  steps: [
    {
      caption: 'output() crea un aviso que sale del componente. <string> dice que el aviso lleva un texto.',
      files: [producto(['input', 'output'], NOMBRE_REQ, PRECIO, AGREGAR), P_HTML],
      active: 'producto/producto.ts',
      highlight: [0, 11],
    },
    {
      caption: 'El botón dispara el aviso con emit y le manda el nombre del producto.',
      files: [producto(['input', 'output'], NOMBRE_REQ, PRECIO, AGREGAR), P_BTN],
      active: 'producto/producto.html',
      highlight: [1],
    },
    {
      caption: 'App guarda un carrito: una lista de nombres. guardar() agrega uno al final.',
      files: [producto(['input', 'output'], NOMBRE_REQ, PRECIO, AGREGAR), P_BTN, app(['signal'], ['Producto'], ...CARRITO), html(PAN, '<app-producto nombre="Mantecada" [precio]="3000" />')],
      active: 'app.ts',
      highlight: [0, 10, 11, 12, 13, 14],
      preview: VISTA_DOS,
    },
    {
      caption: '(agregar) escucha el aviso, igual que (click). $event es lo que se mandó con emit: el nombre.',
      files: [producto(['input', 'output'], NOMBRE_REQ, PRECIO, AGREGAR), P_BTN, app(['signal'], ['Producto'], ...CARRITO), html(PAN_EV, MANT_EV, '<p>En el carrito: {{ carrito().length }}</p>')],
      active: 'app.html',
      highlight: [0, 1, 2],
      preview: '<p>Pan de bono: 2500</p><p>Mantecada: 3000</p><p>En el carrito: %n%</p>',
    },
    {
      caption: 'Tu turno: agrega productos. Cada toque viaja del hijo (Producto) al padre (App).',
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

export const A08_MODEL: LiveCodeConfig = {
  title: 'model(): un dato que baja al hijo y vuelve al padre',
  steps: [
    {
      caption: 'Cantidad es un selector con - y +. model(1) es un input que el propio hijo también puede cambiar.',
      files: [cantidad(VALOR), C_HTML],
      active: 'cantidad/cantidad.ts',
      highlight: [0, 9],
    },
    {
      caption: 'Los botones cambian el valor con update, como cualquier signal.',
      files: [cantidad(VALOR), C_HTML],
      active: 'cantidad/cantidad.html',
      highlight: [0, 2],
    },
    {
      caption: 'App tiene su propio dato: panes, que empieza en 2.',
      files: [cantidad(VALOR), C_HTML, app(['signal'], ['Cantidad'], PANES), html('<app-cantidad />')],
      active: 'app.ts',
      highlight: [0, 10],
    },
    {
      caption: '[(valor)]="panes" une los dos: el hijo arranca en 2 y, cuando cambia, el padre también. Los corchetes bajan el dato; los paréntesis lo traen de vuelta.',
      files: [cantidad(VALOR), C_HTML, app(['signal'], ['Cantidad'], PANES), html(DOBLE, PIDES)],
      active: 'app.html',
      highlight: [0, 1],
      preview: '<p><span class="cv-btn-falso">-</span> %n% <span class="cv-btn-falso">+</span></p><p>Pides %n% panes de bono: %n*2500% pesos</p>',
      start: 2,
    },
    {
      caption: 'Tu turno: toca - y + (son los botones del hijo). El texto del padre cambia solo.',
      files: [cantidad(VALOR), C_HTML, app(['signal'], ['Cantidad'], PANES), html(DOBLE, PIDES)],
      active: 'app.html',
      highlight: [0],
      preview: '<p>Cantidad: %n%</p><p>Pides %n% panes de bono: %n*2500% pesos</p>',
      start: 2,
      controls: [
        { kind: 'boton', text: '-', op: 'restar', min: -99 },
        { kind: 'boton', text: '+', op: 'sumar' },
      ],
    },
  ],
};

// ---------- Tarjeta: <ng-content /> ----------
const tarjeta = () => comp('tarjeta/tarjeta.ts', 'Tarjeta', 'app-tarjeta', [], []);
const T_CSS = f('tarjeta/tarjeta.css', '.tarjeta {', '  border: 2px solid #c58b2b;', '  border-radius: 8px;', '  padding: 12px;', '  margin-bottom: 8px;', '}');
const caja = (...celdas: string[]) => `<table border="1" cellpadding="10" width="100%"><tr><td>${celdas.join('')}</td></tr></table><br>`;

export const A08_NG_CONTENT: LiveCodeConfig = {
  title: '<ng-content />: el componente muestra lo que le ponen adentro',
  steps: [
    {
      caption: 'Tarjeta es solo un marco: un div con borde. No sabe qué va a mostrar.',
      files: [tarjeta(), f('tarjeta/tarjeta.html', '<div class="tarjeta">', '</div>'), T_CSS],
      active: 'tarjeta/tarjeta.css',
      highlight: [0, 1, 2, 3, 4, 5],
    },
    {
      caption: '<ng-content /> marca el hueco: ahí va lo que se escriba entre <app-tarjeta> y </app-tarjeta>.',
      files: [tarjeta(), f('tarjeta/tarjeta.html', '<div class="tarjeta">', '  <ng-content />', '</div>'), T_CSS],
      active: 'tarjeta/tarjeta.html',
      highlight: [1],
    },
    {
      caption: 'App abre la etiqueta, mete un párrafo y la cierra. El párrafo aparece dentro del marco.',
      files: [tarjeta(), f('tarjeta/tarjeta.html', '<div class="tarjeta">', '  <ng-content />', '</div>'), T_CSS, app([], ['Tarjeta']), html('<app-tarjeta>', '  <p>Pan de bono: 2500</p>', '</app-tarjeta>')],
      active: 'app.html',
      highlight: [0, 1, 2],
      preview: caja('<p>Pan de bono: 2500</p>'),
    },
    {
      caption: 'Otra tarjeta con otro contenido, incluso un botón. El marco es el mismo.',
      files: [tarjeta(), f('tarjeta/tarjeta.html', '<div class="tarjeta">', '  <ng-content />', '</div>'), T_CSS, app([], ['Tarjeta']), html('<app-tarjeta>', '  <p>Pan de bono: 2500</p>', '</app-tarjeta>', '<app-tarjeta>', '  <p>Almojábana: 2200</p>', '  <button>Agregar</button>', '</app-tarjeta>')],
      active: 'app.html',
      highlight: [3, 4, 5, 6],
      preview: caja('<p>Pan de bono: 2500</p>') + caja('<p>Almojábana: 2200</p><span class="cv-btn-falso">Agregar</span>'),
    },
  ],
};

const T_SELECT = ['<div class="tarjeta">', '  <ng-content select="h2" />', '  <ng-content />', '  <footer>', '    <ng-content select=".precio" />', '  </footer>', '</div>'];
const APP_SELECT = ['<app-tarjeta>', '  <p class="precio">2500 pesos</p>', '  <p>Horneado hoy</p>', '  <h2>Pan de bono</h2>', '</app-tarjeta>'];

export const A08_NG_CONTENT_SELECT: LiveCodeConfig = {
  title: '<ng-content select>: varios huecos con nombre',
  steps: [
    {
      caption: 'Ahora la tarjeta tiene tres huecos: el título arriba, el texto en el medio y el precio abajo.',
      files: [tarjeta(), f('tarjeta/tarjeta.html', ...T_SELECT)],
      active: 'tarjeta/tarjeta.html',
      highlight: [1, 2, 4],
    },
    {
      caption: 'select="h2" recibe los <h2>; select=".precio" recibe lo que tenga la clase precio. El <ng-content /> sin select recibe todo lo demás.',
      files: [tarjeta(), f('tarjeta/tarjeta.html', ...T_SELECT)],
      active: 'tarjeta/tarjeta.html',
      highlight: [1, 4],
    },
    {
      caption: 'App los escribe en cualquier orden: precio, texto, título. Cada uno cae en su hueco.',
      files: [tarjeta(), f('tarjeta/tarjeta.html', ...T_SELECT), app([], ['Tarjeta']), html(...APP_SELECT)],
      active: 'app.html',
      highlight: [1, 2, 3],
      preview: caja('<h2>Pan de bono</h2><p>Horneado hoy</p><p>2500 pesos</p>'),
    },
    {
      caption: 'Sin el <ng-content /> de en medio, «Horneado hoy» desaparece: lo que no encaja en ningún hueco no se muestra.',
      files: [tarjeta(), f('tarjeta/tarjeta.html', '<div class="tarjeta">', '  <ng-content select="h2" />', '  <footer>', '    <ng-content select=".precio" />', '  </footer>', '</div>'), app([], ['Tarjeta']), html(...APP_SELECT)],
      active: 'tarjeta/tarjeta.html',
      highlight: [1, 3],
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
      caption: 'Cantidad tiene un método reiniciar() que vuelve a 1.',
      files: [cantidad(VALOR, ...REINICIAR), C_HTML],
      active: 'cantidad/cantidad.ts',
      highlight: [11, 12, 13],
    },
    {
      caption: 'viewChild.required(Cantidad) busca en el HTML de App el componente Cantidad y lo guarda en un signal.',
      files: [cantidad(VALOR, ...REINICIAR), C_HTML, app(['viewChild'], ['Cantidad'], SELECTOR), html('<app-cantidad />')],
      active: 'app.ts',
      highlight: [0, 10],
    },
    {
      caption: 'selector() devuelve el componente hijo, y con eso el padre puede llamar sus métodos.',
      files: [cantidad(VALOR, ...REINICIAR), C_HTML, app(['viewChild'], ['Cantidad'], SELECTOR, ...EMPEZAR), VC_HTML],
      active: 'app.ts',
      highlight: [12, 13, 14],
    },
    {
      caption: 'Tu turno: sube la cantidad con + y luego toca «Empezar de nuevo».',
      files: [cantidad(VALOR, ...REINICIAR), C_HTML, app(['viewChild'], ['Cantidad'], SELECTOR, ...EMPEZAR), VC_HTML],
      active: 'app.html',
      highlight: [0, 1],
      preview: '<p>Cantidad: %n%</p>',
      start: 1,
      controls: [
        { kind: 'boton', text: '+', op: 'sumar' },
        { kind: 'boton', text: 'Empezar de nuevo', op: 'poner', valor: 1 },
      ],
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
      caption: 'nombre es obligatorio (input.required), pero App usó el producto solo con el precio.',
      files: [producto(['input'], NOMBRE_REQ, PRECIO), app([], ['Producto']), html(FALTA)],
      active: 'app.html',
      highlight: [0],
      previewError: ERROR_NG8008,
    },
    {
      caption: 'ng build se detiene y dice cuál falta: el input nombre del componente Producto.',
      files: [f(TERMINAL,
        `✘ [ERROR] ${ERROR_NG8008}`,
        '',
        '    src/app/app.html:1:1:',
        '      1 │ <app-producto [precio]="2500" />',
        '        ╵  ~~~~~~~~~~~~',
      ), producto(['input'], NOMBRE_REQ, PRECIO), app([], ['Producto']), html(FALTA)],
      active: TERMINAL,
      highlight: [0],
      previewError: ERROR_NG8008,
    },
    {
      caption: 'Se arregla pasándolo: nombre="Pan de bono". La página vuelve.',
      files: [producto(['input'], NOMBRE_REQ, PRECIO), app([], ['Producto']), html(PAN)],
      active: 'app.html',
      highlight: [0],
      preview: '<p>Pan de bono: 2500</p>',
    },
  ],
};
