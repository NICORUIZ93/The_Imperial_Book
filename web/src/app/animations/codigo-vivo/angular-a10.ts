import { CONSOLA, LiveCodeConfig, LiveFile, TERMINAL } from './codigo-vivo-model';

// Capítulo 10 de Angular: signals básicos. Probado con Angular 22.3.2 (8 dic 2026,
// ng build y la página recorrida con Playwright): signal(), leer con (), set(), update(),
// computed(), effect() (corre al inicio y en cada cambio), el effect que copia un dato
// (se puede dañar con set; computed no), push() dentro del signal (un computed se queda
// en 0) y el aviso NG8109 al olvidar los paréntesis («[Signal (cantidad): 1]» con npm start).

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });

/** app.ts con los imports de @angular/core pedidos y el cuerpo de la clase. */
const app = (core: string[], ...cuerpo: string[]) => f('app.ts',
  `import { ${['Component', ...core].join(', ')} } from '@angular/core';`,
  '',
  '@Component({',
  '  imports: [],',
  "  selector: 'app-root',",
  "  styleUrl: './app.css',",
  "  templateUrl: './app.html',",
  '})',
  'export class App {',
  ...cuerpo,
  '}',
);
const html = (...lines: string[]) => f('app.html', ...lines);

const PRODUCTO = "  producto = signal('Pan de bono');";
const PRECIO = '  precio = signal(2500);';
const CANTIDAD = '  cantidad = signal(1);';
const TOTAL = '  total = computed(() => this.precio() * this.cantidad());';
const H1 = '<h1>{{ producto() }}</h1>';
const P_PRECIO = '<p>Precio: {{ precio() }}</p>';
const P_CANT = '<p>Cantidad: {{ cantidad() }}</p>';
const P_TOTAL = '<p>Total: {{ total() }}</p>';
const UNO_MAS = '<button (click)="cantidad.update(n => n + 1)">Uno más</button>';
const VOLVER = '<button (click)="cantidad.set(1)">Volver a 1</button>';

// ---------- signal() ----------
export const A10_SIGNAL: LiveCodeConfig = {
  title: 'signal(): una caja con un valor que avisa cuando cambia',
  steps: [
    {
      caption: 'signal(1) crea una caja con el valor 1 adentro. Hay que importarlo de @angular/core.',
      files: [app(['signal'], CANTIDAD), html('')],
      active: 'app.ts',
      highlight: [0, 9],
      preview: ' ',
    },
    {
      caption: 'El valor puede ser de cualquier tipo: un texto, un número…',
      files: [app(['signal'], PRODUCTO, PRECIO, CANTIDAD), html('')],
      active: 'app.ts',
      highlight: [9, 10],
      preview: ' ',
    },
    {
      caption: 'En el HTML, cada signal se muestra con {{ }} y paréntesis.',
      files: [app(['signal'], PRODUCTO, PRECIO, CANTIDAD), html(H1, P_PRECIO, P_CANT)],
      active: 'app.html',
      highlight: [0, 1, 2],
      preview: '<h1>Pan de bono</h1><p>Precio: 2500</p><p>Cantidad: 1</p>',
    },
    {
      caption: 'Lo especial: cuando el valor cambia, el signal avisa y Angular vuelve a dibujar solo lo que lo usa. Tu turno.',
      files: [app(['signal'], PRODUCTO, PRECIO, CANTIDAD), html(H1, P_PRECIO, P_CANT, UNO_MAS)],
      active: 'app.html',
      highlight: [3],
      preview: '<h1>Pan de bono</h1><p>Precio: 2500</p><p>Cantidad: %n%</p>',
      start: 1,
      controls: [{ kind: 'boton', text: 'Uno más', op: 'sumar' }],
    },
  ],
};

// ---------- Leer con () ----------
const LEER_TS = ['', '  constructor() {', "    console.log('Desde TypeScript: ' + this.cantidad());", '  }'];

export const A10_LEER: LiveCodeConfig = {
  title: 'Leer un signal: con paréntesis',
  steps: [
    {
      caption: 'Un signal se lee llamándolo como una función: cantidad(). Así en el HTML…',
      files: [app(['signal'], CANTIDAD), html(P_CANT)],
      active: 'app.html',
      highlight: [0],
      preview: '<p>Cantidad: 1</p>',
    },
    {
      caption: '…y así en TypeScript, con this delante porque es una propiedad de la clase.',
      files: [app(['signal'], CANTIDAD, ...LEER_TS), html(P_CANT)],
      active: 'app.ts',
      highlight: [11, 12, 13],
      preview: '<p>Cantidad: 1</p>',
    },
    {
      caption: 'La consola (F12) muestra el valor que había adentro.',
      files: [f(CONSOLA, 'Desde TypeScript: 1'), app(['signal'], CANTIDAD, ...LEER_TS), html(P_CANT)],
      active: CONSOLA,
      highlight: [0],
      preview: '<p>Cantidad: 1</p>',
    },
  ],
};

// ---------- set() ----------
const MANTECADA = ['', '  cambiarAMantecada() {', "    this.producto.set('Mantecada');", '    this.precio.set(3000);', '  }'];
const BTN_MANT = '<button (click)="cambiarAMantecada()">Mantecada</button>';

export const A10_SET: LiveCodeConfig = {
  title: 'set(): poner un valor nuevo',
  steps: [
    {
      caption: 'set(valor) cambia lo que hay en la caja por otro valor. Tu turno: la cantidad está en 4; el botón la pone en 1, sin importar cuánto había.',
      files: [app(['signal'], PRODUCTO, PRECIO, CANTIDAD), html(H1, P_PRECIO, P_CANT, VOLVER)],
      active: 'app.html',
      highlight: [3],
      preview: '<h1>Pan de bono</h1><p>Precio: 2500</p><p>Cantidad: %n%</p>',
      start: 4,
      controls: [{ kind: 'boton', text: 'Volver a 1', op: 'poner', valor: 1 }],
    },
    {
      caption: 'En un método, set se usa con this. Aquí se cambian dos signals: el producto y su precio.',
      files: [app(['signal'], PRODUCTO, PRECIO, CANTIDAD, ...MANTECADA), html(H1, P_PRECIO, P_CANT, VOLVER, BTN_MANT)],
      active: 'app.ts',
      highlight: [13, 14, 15, 16],
      preview: '<h1>Pan de bono</h1><p>Precio: 2500</p><p>Cantidad: 1</p>',
    },
    {
      caption: 'Tu turno: toca «Mantecada». Los dos set cambian el título y el precio a la vez, y la página se actualiza sola.',
      files: [app(['signal'], PRODUCTO, PRECIO, CANTIDAD, ...MANTECADA), html(H1, P_PRECIO, P_CANT, VOLVER, BTN_MANT)],
      active: 'app.html',
      highlight: [4],
      preview: '<h1><span class="%n===1?cv-oculto%">Pan de bono</span><span class="%n===0?cv-oculto%">Mantecada</span></h1><p>Precio: <span class="%n===1?cv-oculto%">2500</span><span class="%n===0?cv-oculto%">3000</span></p><p>Cantidad: 1</p>',
      controls: [{ kind: 'boton', text: 'Mantecada', op: 'poner', valor: 1 }],
    },
  ],
};

// ---------- update() ----------
export const A10_UPDATE: LiveCodeConfig = {
  title: 'update(): un valor nuevo a partir del anterior',
  steps: [
    {
      caption: 'update recibe una función: le llega el valor actual (n) y devuelve el nuevo (n + 1).',
      files: [app(['signal'], CANTIDAD), html(P_CANT, UNO_MAS)],
      active: 'app.html',
      highlight: [1],
      preview: '<p>Cantidad: 1</p>',
    },
    {
      caption: 'Con set habría que saber el valor de antes; update ya lo trae. Tu turno: suma panes.',
      files: [app(['signal'], CANTIDAD), html(P_CANT, UNO_MAS, VOLVER)],
      active: 'app.html',
      highlight: [1, 2],
      preview: '<p>Cantidad: %n%</p>',
      start: 1,
      controls: [{ kind: 'boton', text: 'Uno más', op: 'sumar' }, { kind: 'boton', text: 'Volver a 1', op: 'poner', valor: 1 }],
    },
    {
      caption: 'Lo mismo en un método: this.cantidad.update(n => n - 1) quita uno.',
      files: [app(['signal'], CANTIDAD, '', '  unoMenos() {', '    this.cantidad.update(n => n - 1);', '  }'), html(P_CANT, UNO_MAS, '<button (click)="unoMenos()">Uno menos</button>')],
      active: 'app.ts',
      highlight: [11, 12, 13],
      preview: '<p>Cantidad: %n%</p>',
      start: 1,
      controls: [{ kind: 'boton', text: 'Uno más', op: 'sumar' }, { kind: 'boton', text: 'Uno menos', op: 'restar', min: -99 }],
    },
  ],
};

// ---------- computed() ----------
export const A10_COMPUTED: LiveCodeConfig = {
  title: 'computed(): un signal que se calcula de otros',
  steps: [
    {
      caption: 'El total depende del precio y la cantidad. computed lo calcula leyendo esos dos signals.',
      files: [app(['computed', 'signal'], PRECIO, CANTIDAD, TOTAL), html(P_PRECIO, P_CANT)],
      active: 'app.ts',
      highlight: [0, 11],
      preview: '<p>Precio: 2500</p><p>Cantidad: 1</p>',
    },
    {
      caption: 'Se lee igual que cualquier signal: total().',
      files: [app(['computed', 'signal'], PRECIO, CANTIDAD, TOTAL), html(P_PRECIO, P_CANT, P_TOTAL)],
      active: 'app.html',
      highlight: [2],
      preview: '<p>Precio: 2500</p><p>Cantidad: 1</p><p>Total: 2500</p>',
    },
    {
      caption: 'Tu turno: cambia la cantidad. Nadie toca el total; se recalcula solo porque leyó cantidad().',
      files: [app(['computed', 'signal'], PRECIO, CANTIDAD, TOTAL), html(P_PRECIO, P_CANT, P_TOTAL, UNO_MAS, VOLVER)],
      active: 'app.html',
      highlight: [3, 4],
      preview: '<p>Precio: 2500</p><p>Cantidad: %n%</p><p>Total: %n*2500%</p>',
      start: 1,
      controls: [{ kind: 'boton', text: 'Uno más', op: 'sumar' }, { kind: 'boton', text: 'Volver a 1', op: 'poner', valor: 1 }],
    },
    {
      caption: 'Un computed es de solo lectura: no tiene set ni update. Si intentas total.set(0), ng build da TS2339.',
      files: [f(TERMINAL, "✘ [ERROR] TS2339: Property 'set' does not exist on type 'Signal<number>'."), app(['computed', 'signal'], PRECIO, CANTIDAD, TOTAL), html(P_TOTAL, '<button (click)="total.set(0)">Borrar</button>')],
      active: TERMINAL,
      highlight: [0],
      previewError: "TS2339: Property 'set' does not exist on type 'Signal<number>'.",
    },
  ],
};

// ---------- effect() ----------
const EFFECT = ['', '  constructor() {', '    effect(() => {', "      console.log('Cantidad ahora: ' + this.cantidad());", '    });', '  }'];

export const A10_EFFECT: LiveCodeConfig = {
  title: 'effect(): hacer algo cada vez que un signal cambia',
  steps: [
    {
      caption: 'effect recibe una función y la ejecuta. Se escribe en el constructor.',
      files: [app(['effect', 'signal'], CANTIDAD, ...EFFECT), html(P_CANT, UNO_MAS, VOLVER)],
      active: 'app.ts',
      highlight: [0, 11, 12, 13, 14],
      preview: '<p>Cantidad: 1</p><span class="cv-btn-falso">Uno más</span> <span class="cv-btn-falso">Volver a 1</span>',
    },
    {
      caption: 'Corre una vez al empezar. Como leyó cantidad(), vuelve a correr cada vez que la cantidad cambia.',
      files: [f(CONSOLA, 'Cantidad ahora: 1'), app(['effect', 'signal'], CANTIDAD, ...EFFECT), html(P_CANT, UNO_MAS, VOLVER)],
      active: CONSOLA,
      highlight: [0],
      preview: '<p>Cantidad: 1</p><span class="cv-btn-falso">Uno más</span> <span class="cv-btn-falso">Volver a 1</span>',
    },
    {
      caption: 'Después de tocar «Uno más» dos veces y «Volver a 1», la consola tiene una línea por cada cambio.',
      files: [f(CONSOLA, 'Cantidad ahora: 1', 'Cantidad ahora: 2', 'Cantidad ahora: 3', 'Cantidad ahora: 1'), app(['effect', 'signal'], CANTIDAD, ...EFFECT), html(P_CANT, UNO_MAS, VOLVER)],
      active: CONSOLA,
      highlight: [1, 2, 3],
      preview: '<p>Cantidad: 1</p><span class="cv-btn-falso">Uno más</span> <span class="cv-btn-falso">Volver a 1</span>',
    },
    {
      caption: 'Un effect sirve para salir de Angular: escribir en la consola, guardar en el navegador (localStorage), avisar a otra librería.',
      files: [app(['effect', 'signal'], CANTIDAD, '', '  constructor() {', '    effect(() => {', "      localStorage.setItem('cantidad', String(this.cantidad()));", '    });', '  }'), html(P_CANT, UNO_MAS, VOLVER)],
      active: 'app.ts',
      highlight: [13],
      preview: '<p>Cantidad: 1</p><span class="cv-btn-falso">Uno más</span> <span class="cv-btn-falso">Volver a 1</span>',
    },
  ],
};

// ---------- Cuándo NO usar effect() ----------
const TOTAL_EFFECT = app(['effect', 'signal'], CANTIDAD, '  total = signal(0);', '', '  constructor() {', '    effect(() => {', '      this.total.set(this.cantidad() * 2500);', '    });', '  }');
const MAL_HTML = html(P_CANT, P_TOTAL, UNO_MAS, '<button (click)="total.set(99)">Dañar</button>');

export const A10_EFFECT_MAL: LiveCodeConfig = {
  title: 'Cuándo no usar effect(): para calcular un dato',
  steps: [
    {
      caption: 'Aquí el total es un signal normal y un effect lo copia cada vez que cambia la cantidad.',
      files: [TOTAL_EFFECT, MAL_HTML],
      active: 'app.ts',
      highlight: [10, 13, 14, 15],
      preview: '<p>Cantidad: 2</p><p>Total: 5000</p>',
    },
    {
      caption: 'Parece que funciona, pero total se puede cambiar a mano. Tu turno: toca «Dañar».',
      files: [TOTAL_EFFECT, MAL_HTML],
      active: 'app.html',
      highlight: [3],
      preview: '<p>Cantidad: 2</p><p>Total: <span class="%n===1?cv-oculto%">5000</span><span class="%n===0?cv-oculto%">99</span></p>',
      controls: [{ kind: 'boton', text: 'Dañar', op: 'poner', valor: 1 }],
    },
    {
      caption: 'Con computed, en una línea y sin constructor: el total siempre sale de la cantidad y nadie lo puede dañar.',
      files: [app(['computed', 'signal'], CANTIDAD, '  total = computed(() => this.cantidad() * 2500);'), html(P_CANT, P_TOTAL, UNO_MAS)],
      active: 'app.ts',
      highlight: [0, 10],
      preview: '<p>Cantidad: %n%</p><p>Total: %n*2500%</p>',
      start: 2,
      controls: [{ kind: 'boton', text: 'Uno más', op: 'sumar' }],
    },
  ],
};

// ---------- El error más común ----------
const CARRITO_MAL = app(['computed', 'signal'], '  carrito = signal<string[]>([]);', '  cuantos = computed(() => this.carrito().length);', '', '  agregar(nombre: string) {', '    this.carrito().push(nombre);', '  }');
const CARRITO_BIEN = app(['computed', 'signal'], '  carrito = signal<string[]>([]);', '  cuantos = computed(() => this.carrito().length);', '', '  agregar(nombre: string) {', '    this.carrito.update(lista => [...lista, nombre]);', '  }');
const CARRITO_HTML = html('<button (click)="agregar(\'Pan de bono\')">Agregar pan de bono</button>', '<p>En el carrito: {{ cuantos() }}</p>');

export const A10_MUTAR: LiveCodeConfig = {
  title: 'El error de cambiar un arreglo por dentro',
  steps: [
    {
      caption: 'carrito() devuelve el arreglo, y push le mete un nombre directamente. El arreglo cambia…',
      files: [CARRITO_MAL, CARRITO_HTML],
      active: 'app.ts',
      highlight: [13],
      preview: '%controles%<p>En el carrito: 0</p>',
      controls: [{ kind: 'boton', text: 'Agregar pan de bono', op: 'nada' }],
    },
    {
      caption: '…pero el signal no se enteró: sigue siendo el mismo arreglo. Tu turno: agrega; el computed se queda en 0.',
      files: [CARRITO_MAL, CARRITO_HTML],
      active: 'app.html',
      highlight: [1],
      preview: '%controles%<p>En el carrito: 0</p>',
      controls: [{ kind: 'boton', text: 'Agregar pan de bono', op: 'nada' }],
    },
    {
      caption: 'La solución: update con un arreglo nuevo. [...lista, nombre] copia lo que había y agrega el nombre al final.',
      files: [CARRITO_BIEN, CARRITO_HTML],
      active: 'app.ts',
      highlight: [13],
      preview: '%controles%<p>En el carrito: %n%</p>',
      controls: [{ kind: 'boton', text: 'Agregar pan de bono', op: 'sumar' }],
    },
  ],
};
