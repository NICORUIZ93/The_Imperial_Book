import { LiveCodeConfig, LiveFile, TERMINAL } from './codigo-vivo-model';

// Capítulo 7 de Angular: control de flujo nativo. Probado con Angular 22.3.2 (8 dic 2026):
// @if / @else if / @else, @for con track producto.id, $index, $count, $even y $last,
// let i = $index, y @for con @empty. Revisado el 8 dic 2026 (ejemplos más claros): @if y
// @else con un carrito, @switch con el estado de un pedido y el error NG5002 sin track
// (reemplazan a ng-if, ng-switch y ng-sin-track en el capítulo 7).

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });
const app = (top: string[], ...body: string[]) => f('app.ts',
  "import { Component, signal } from '@angular/core';",
  ...top,
  '',
  '@Component({',
  '  imports: [],',
  "  selector: 'app-root',",
  "  styleUrl: './app.css',",
  "  templateUrl: './app.html',",
  '})',
  'export class App {',
  ...body,
  '}',
);
const html = (...lines: string[]) => f('app.html', ...lines);

// ---------- @else if ----------
const STOCK = app([], '  stock = signal(6);');
const P_STOCK = '<p>Stock: {{ stock() }}</p>';
const IF_SOLO = ['@if (stock() === 0) {', '  <p>Agotado</p>', '} @else {', '  <p>Disponible</p>', '}'];
const IF_TRES = ['@if (stock() === 0) {', '  <p>Agotado</p>', '} @else if (stock() < 5) {', '  <p>Quedan pocas</p>', '} @else {', '  <p>Disponible</p>', '}'];
const BTNS = ['<button [disabled]="stock() === 0" (click)="stock.update(n => n - 1)">Vender</button>', '<button (click)="stock.update(n => n + 1)">Hornear</button>'];
const vender = { kind: 'boton' as const, text: 'Vender', op: 'restar' as const, min: 0, desactivarEnCero: true };
const hornear = { kind: 'boton' as const, text: 'Hornear', op: 'sumar' as const, max: 9 };
const P_AGOTADO = '<p class="%n!==0?cv-oculto%">Agotado</p>';
const P_DISPONIBLE_2 = '<p class="%n===0?cv-oculto%">Disponible</p>';
const P_POCAS = '<p class="%n===0?cv-oculto% %n>4?cv-oculto%">Quedan pocas</p>';
const P_DISPONIBLE_3 = '<p class="%n<5?cv-oculto%">Disponible</p>';

export const A07_ELSE_IF: LiveCodeConfig = {
  title: '@else if: más de dos casos',
  steps: [
    {
      caption: 'Con @if y @else hay dos casos: agotado o disponible.',
      files: [STOCK, html(P_STOCK, ...IF_SOLO, ...BTNS)],
      active: 'app.html',
      highlight: [1, 2, 3, 4, 5],
      preview: '<p>Stock: %n%</p>' + P_AGOTADO + P_DISPONIBLE_2 + '%controles%',
      start: 6,
      controls: [vender, hornear],
    },
    {
      caption: '@else if agrega un caso en el medio. Angular revisa de arriba hacia abajo y muestra solo el primero que se cumple.',
      files: [STOCK, html(P_STOCK, ...IF_TRES, ...BTNS)],
      active: 'app.html',
      highlight: [3, 4],
      preview: '<p>Stock: %n%</p>' + P_AGOTADO + P_POCAS + P_DISPONIBLE_3 + '%controles%',
      start: 6,
      controls: [vender, hornear],
    },
    {
      caption: 'Tu turno: vende hasta que queden 4 y luego hasta 0. Mira qué caso aparece en cada momento.',
      files: [STOCK, html(P_STOCK, ...IF_TRES, ...BTNS)],
      active: 'app.html',
      highlight: [1, 3, 5],
      preview: '<p>Stock: %n%</p>' + P_AGOTADO + P_POCAS + P_DISPONIBLE_3 + '%controles%',
      start: 6,
      controls: [vender, hornear],
    },
  ],
};

// ---------- @for con track ----------
const INTERFAZ = ['', 'interface Producto {', '  id: number;', '  nombre: string;', '  precio: number;', '}'];
const PRODUCTOS = [
  '  productos = signal<Producto[]>([',
  "    { id: 1, nombre: 'Pan de bono', precio: 2500 },",
  "    { id: 2, nombre: 'Almojábana', precio: 2200 },",
  "    { id: 3, nombre: 'Mantecada', precio: 3000 },",
  '  ]);',
];
const CATALOGO = app(INTERFAZ, ...PRODUCTOS);
const forHtml = (...dentro: string[]) => html('<ul>', '  @for (producto of productos(); track producto.id) {', ...dentro, '  }', '</ul>');
const LI = '    <li>{{ producto.nombre }}: {{ producto.precio }}</li>';
const LISTA = '<ul><li>Pan de bono: 2500</li><li>Almojábana: 2200</li><li>Mantecada: 3000</li></ul>';

const LI_NOMBRE = '    <li>{{ producto.nombre }}</li>';
const CATALOGO_4 = app(INTERFAZ, ...PRODUCTOS.slice(0, 4), "    { id: 4, nombre: 'Roscón', precio: 3500 },", '  ]);');

export const A07_FOR: LiveCodeConfig = {
  title: '@for con track: un elemento por cada producto',
  steps: [
    {
      caption: 'Tres productos en un signal. @for dibuja un <li> por cada uno; en cada vuelta, producto es el de turno. track producto.id lo reconoce por su id.',
      files: [CATALOGO, forHtml(LI_NOMBRE)],
      active: 'app.html',
      highlight: [1, 2, 3],
      preview: '<ul><li>Pan de bono</li><li>Almojábana</li><li>Mantecada</li></ul>',
    },
    {
      caption: 'Línea 3: el <li> también muestra el precio. Se escribe una vez y sale en los tres.',
      files: [CATALOGO, forHtml(LI)],
      active: 'app.html',
      preview: LISTA,
    },
    {
      caption: 'Línea 20 de app.ts: un cuarto producto, el roscón. El HTML no se tocó y ya hay cuatro <li>.',
      files: [CATALOGO_4, forHtml(LI)],
      active: 'app.ts',
      preview: '<ul><li>Pan de bono: 2500</li><li>Almojábana: 2200</li><li>Mantecada: 3000</li><li>Roscón: 3500</li></ul>',
    },
  ],
};

// ---------- $index y compañía ----------
const LI_INDEX = '    <li>{{ $index + 1 }}. {{ producto.nombre }}</li>';
const LI_PAR = '    <li [class.par]="$even">{{ $index + 1 }} de {{ $count }}. {{ producto.nombre }}</li>';
const LAST = ['    @if ($last) {', '      <li>Fin del catálogo</li>', '    }'];
const PAR_CSS = f('app.css', '.par { background: whitesmoke; }');

export const A07_INDEX: LiveCodeConfig = {
  title: '$index, $count, $even y $last: datos de cada vuelta',
  steps: [
    {
      caption: 'Dentro del @for, $index es la posición, empezando en 0. Por eso se le suma 1 para numerar.',
      files: [CATALOGO, forHtml(LI_INDEX)],
      active: 'app.html',
      highlight: [2],
      preview: '<ul><li>1. Pan de bono</li><li>2. Almojábana</li><li>3. Mantecada</li></ul>',
    },
    {
      caption: '$count es cuántos hay en total y $even es true en las posiciones pares (0, 2…): con [class.par] las filas quedan rayadas.',
      files: [CATALOGO, forHtml(LI_PAR), PAR_CSS],
      active: 'app.html',
      highlight: [2],
      preview: '<ul><li class="cv-par">1 de 3. Pan de bono</li><li>2 de 3. Almojábana</li><li class="cv-par">3 de 3. Mantecada</li></ul>',
    },
    {
      caption: '$last es true solo en la última vuelta. También existen $first y $odd (impares).',
      files: [CATALOGO, forHtml(LI_PAR, ...LAST), PAR_CSS],
      active: 'app.html',
      highlight: [3, 4, 5],
      preview: '<ul><li class="cv-par">1 de 3. Pan de bono</li><li>2 de 3. Almojábana</li><li class="cv-par">3 de 3. Mantecada</li><li>Fin del catálogo</li></ul>',
    },
    {
      caption: 'let i = $index le pone otro nombre. Sirve cuando hay un @for dentro de otro y cada uno necesita el suyo.',
      files: [CATALOGO, html('<ul>', '  @for (producto of productos(); track producto.id; let i = $index) {', '    <li>{{ i + 1 }}. {{ producto.nombre }}</li>', '  }', '</ul>')],
      active: 'app.html',
      highlight: [1, 2],
      preview: '<ul><li>1. Pan de bono</li><li>2. Almojábana</li><li>3. Mantecada</li></ul>',
    },
  ],
};

// ---------- @empty ----------
const PEDIDOS = app([],
  '  pedidos = signal<string[]>([]);',
  '',
  '  agregar() {',
  "    this.pedidos.update(lista => [...lista, 'Pedido ' + (lista.length + 1)]);",
  '  }',
);
const BTNS_PEDIDOS = ['<button (click)="agregar()">Agregar pedido</button>', '<button (click)="pedidos.set([])">Vaciar</button>'];
const FOR_PEDIDOS = ['<ul>', '  @for (pedido of pedidos(); track pedido) {', '    <li>{{ pedido }}</li>', '  }', '</ul>'];
const FOR_EMPTY = ['<ul>', '  @for (pedido of pedidos(); track pedido) {', '    <li>{{ pedido }}</li>', '  } @empty {', '    <li>No hay pedidos</li>', '  }', '</ul>'];
const controlesPedidos = [
  { kind: 'boton' as const, text: 'Agregar pedido', op: 'sumar' as const, max: 6 },
  { kind: 'boton' as const, text: 'Vaciar', op: 'reiniciar' as const },
];

export const A07_EMPTY: LiveCodeConfig = {
  title: '@empty: qué mostrar cuando la lista está vacía',
  steps: [
    {
      caption: 'La lista empieza vacía, así que el @for no dibuja nada: la persona ve un hueco y no sabe por qué.',
      files: [PEDIDOS, html(...BTNS_PEDIDOS, ...FOR_PEDIDOS)],
      active: 'app.html',
      highlight: [3, 4, 5],
      preview: '%controles%<ul>%items:Pedido%</ul>',
      controls: controlesPedidos,
    },
    {
      caption: '@empty va pegado al cierre del @for y se muestra solo mientras la lista no tiene elementos.',
      files: [PEDIDOS, html(...BTNS_PEDIDOS, ...FOR_EMPTY)],
      active: 'app.html',
      highlight: [5, 6],
      preview: '%controles%<ul>%items:Pedido%<li class="%n>0?cv-oculto%">No hay pedidos</li></ul>',
      controls: controlesPedidos,
    },
    {
      caption: 'Tu turno: agrega pedidos y luego vacía la lista. pedidos.set([]) la deja vacía y vuelve el aviso.',
      files: [PEDIDOS, html(...BTNS_PEDIDOS, ...FOR_EMPTY)],
      active: 'app.html',
      highlight: [1],
      preview: '%controles%<ul>%items:Pedido%<li class="%n>0?cv-oculto%">No hay pedidos</li></ul>',
      controls: controlesPedidos,
    },
  ],
};

// ---------- @if y @else ----------
const CARRITO = app([], '  cantidad = signal(0);');
const IF_VACIO = ['@if (cantidad() === 0) {', '  <p>Tu carrito está vacío</p>', '}'];
const IF_ELSE = ['@if (cantidad() === 0) {', '  <p>Tu carrito está vacío</p>', '} @else {', '  <p>Panes en el carrito: {{ cantidad() }}</p>', '}'];
const BTN_AGREGAR = '<button (click)="cantidad.update(n => n + 1)">Agregar pan</button>';
const BTN_VACIAR = '<button (click)="cantidad.set(0)">Vaciar</button>';
const agregarPan = { kind: 'boton' as const, text: 'Agregar pan', op: 'sumar' as const };

export const A07_IF: LiveCodeConfig = {
  title: '@if y @else: mostrar algo solo cuando se cumple una condición',
  steps: [
    {
      caption: 'cantidad es 0, así que la condición es true y el aviso existe en la página.',
      files: [CARRITO, html(...IF_VACIO)],
      active: 'app.html',
      highlight: [0, 1, 2],
      preview: '<p>Tu carrito está vacío</p>',
    },
    {
      caption: 'Línea 4: un botón que suma 1. Tu turno: tócalo. La condición deja de cumplirse y el aviso desaparece del todo.',
      files: [CARRITO, html(...IF_VACIO, BTN_AGREGAR)],
      active: 'app.html',
      preview: '<p class="%n!==0?cv-oculto%">Tu carrito está vacío</p>%controles%',
      controls: [agregarPan],
    },
    {
      caption: 'Líneas 3 a 5: @else dibuja otra cosa cuando la condición es false. Tu turno: agrega panes y luego vacía el carrito.',
      files: [CARRITO, html(...IF_ELSE, BTN_AGREGAR, BTN_VACIAR)],
      active: 'app.html',
      preview: '<p class="%n!==0?cv-oculto%">Tu carrito está vacío</p><p class="%n===0?cv-oculto%">Panes en el carrito: %n%</p>%controles%',
      controls: [agregarPan, { kind: 'boton', text: 'Vaciar', op: 'reiniciar' }],
    },
  ],
};

// ---------- @switch ----------
const SWITCH = ['@switch (estado()) {', "  @case ('recibido') {", '    <p>Recibimos tu pedido</p>', '  }', "  @case ('horneando') {", '    <p>Lo estamos horneando</p>', '  }', '  @default {', '    <p>Estado desconocido</p>', '  }', '}'];
const BTNS_ESTADO = ['<button (click)="estado.set(\'recibido\')">Recibido</button>', '<button (click)="estado.set(\'horneando\')">Horneando</button>', '<button (click)="estado.set(\'perdido\')">Perdido</button>'];
const VISTA_SWITCH = '<p class="%n!==0?cv-oculto%">Recibimos tu pedido</p><p class="%n!==1?cv-oculto%">Lo estamos horneando</p><p class="%n!==2?cv-oculto%">Estado desconocido</p>';

export const A07_SWITCH: LiveCodeConfig = {
  title: '@switch: un caso distinto para cada valor',
  steps: [
    {
      caption: "estado vale 'recibido'. @switch lo compara con cada @case y dibuja solo el que coincide.",
      files: [app([], "  estado = signal('recibido');"), html(...SWITCH)],
      active: 'app.html',
      highlight: [0, 1, 2, 3],
      preview: '<p>Recibimos tu pedido</p>',
    },
    {
      caption: "Línea 10 de app.ts: estado pasa a 'horneando'. Ahora se dibuja el segundo @case.",
      files: [app([], "  estado = signal('horneando');"), html(...SWITCH)],
      active: 'app.ts',
      preview: '<p>Lo estamos horneando</p>',
    },
    {
      caption: "Líneas 12 a 14: tres botones. Tu turno: toca «Perdido». Ningún @case dice 'perdido', así que sale el @default.",
      files: [app([], "  estado = signal('horneando');"), html(...SWITCH, ...BTNS_ESTADO)],
      active: 'app.html',
      preview: VISTA_SWITCH + '%controles%',
      start: 1,
      controls: [
        { kind: 'boton', text: 'Recibido', op: 'poner', valor: 0 },
        { kind: 'boton', text: 'Horneando', op: 'poner', valor: 1 },
        { kind: 'boton', text: 'Perdido', op: 'poner', valor: 2 },
      ],
    },
  ],
};

// ---------- El error más común: olvidar track ----------
const PANES = app([], "  panes = signal(['Pan de bono', 'Almojábana', 'Mantecada']);");
const FOR_BIEN = html('<ul>', '  @for (pan of panes(); track pan) {', '    <li>{{ pan }}</li>', '  }', '</ul>');
const FOR_MAL = html('<ul>', '  @for (pan of panes()) {', '    <li>{{ pan }}</li>', '  }', '</ul>');
const NG5002_TRACK = 'NG5002: @for loop must have a "track" expression';
const VISTA_PANES = '<ul><li>Pan de bono</li><li>Almojábana</li><li>Mantecada</li></ul>';

export const A07_SIN_TRACK: LiveCodeConfig = {
  title: 'El error de olvidar track',
  steps: [
    {
      caption: 'Así funciona: un @for con track pan dibuja los tres panes.',
      files: [PANES, FOR_BIEN],
      active: 'app.html',
      highlight: [1],
      preview: VISTA_PANES,
    },
    {
      caption: 'Línea 2: se borró "; track pan". La página deja de construirse.',
      files: [PANES, FOR_MAL],
      active: 'app.html',
      previewError: NG5002_TRACK,
    },
    {
      caption: 'La terminal lo dice tal cual: el @for debe tener una expresión track. Y señala la línea.',
      files: [f(TERMINAL, `✘ [ERROR] ${NG5002_TRACK}`, '      2 │   @for (pan of panes()) {'), PANES, FOR_MAL],
      active: TERMINAL,
      highlight: [0],
      previewError: NG5002_TRACK,
    },
    {
      caption: 'Línea 2: vuelve "; track pan". La lista aparece otra vez.',
      files: [PANES, FOR_BIEN],
      active: 'app.html',
      preview: VISTA_PANES,
    },
  ],
};
