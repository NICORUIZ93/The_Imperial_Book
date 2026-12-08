import { LiveCodeConfig, LiveFile } from './codigo-vivo-model';

// Capítulo 7 de Angular: control de flujo nativo. Probado con Angular 22.3.2 (8 dic 2026):
// @if / @else if / @else, @for con track producto.id, $index, $count, $even y $last,
// let i = $index, y @for con @empty. (@if/@else, @switch y el error NG5002 sin track
// usan las animaciones ng-if, ng-switch y ng-sin-track, que siguen siendo correctas.)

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

export const A07_FOR: LiveCodeConfig = {
  title: '@for con track: un elemento por cada producto',
  steps: [
    {
      caption: 'Una lista de productos. Cada uno es un objeto con id, nombre y precio; la interface dice esa forma.',
      files: [CATALOGO],
      active: 'app.ts',
      highlight: [15, 16, 17, 18, 19],
      preview: ' ',
    },
    {
      caption: '@for repite lo de adentro una vez por producto. En cada vuelta, producto es el elemento de turno.',
      files: [CATALOGO, forHtml(LI)],
      active: 'app.html',
      highlight: [1, 2, 3],
      preview: LISTA,
    },
    {
      caption: 'track dice cómo reconocer cada elemento: por su id, que nunca se repite. Así, si la lista cambia, Angular reutiliza los <li> que ya existen.',
      files: [CATALOGO, forHtml(LI)],
      active: 'app.html',
      highlight: [1],
      preview: LISTA,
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
