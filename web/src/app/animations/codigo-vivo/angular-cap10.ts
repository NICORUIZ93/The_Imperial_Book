import { LiveCodeConfig, LiveFile, TERMINAL } from './codigo-vivo-model';

// Capítulo 10 de Angular: el estado de la aplicación en un servicio. Probado con
// Angular 22.3 (8 dic 2026): signal privado + asReadonly(), computed con reduce,
// effect() que guarda en localStorage (sobrevive a recargar), y el error TS2339 al
// intentar set() sobre la versión de solo lectura.

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });
const ITEM = ['export interface Item {', '  nombre: string;', '  precio: number;', '}'];
const servicio = (core: string[], inicial: string, ...body: string[]) => f('carrito.ts',
  `import { ${['Service', ...core].join(', ')} } from '@angular/core';`,
  '',
  ...ITEM,
  '',
  '@Service()',
  'export class Carrito {',
  `  private readonly _items = signal<Item[]>(${inicial});`,
  ...body,
  '',
  '  agregar(item: Item) {',
  '    this._items.update(lista => [...lista, item]);',
  '  }',
  '}',
);
const READONLY = '  readonly items = this._items.asReadonly();';
const TOTAL = '  readonly total = computed(() => this._items().reduce((suma, item) => suma + item.precio, 0));';
const EFFECT = ['', '  constructor() {', "    effect(() => localStorage.setItem('carrito', JSON.stringify(this._items())));", '  }'];
const GUARDADO = "JSON.parse(localStorage.getItem('carrito') ?? '[]')";
const HTML = f('app.html', '<button (click)="pan()">Agregar pan</button>', '<p>Productos: {{ carrito.items().length }}</p>', '<p>Total: {{ carrito.total() }}</p>');
const PREVIEW = '%controles%<p>Productos: %n%</p><p>Total: %n*2500%</p>';
const pan = { kind: 'boton' as const, text: 'Agregar pan', op: 'sumar' as const };

export const NG_ESTADO: LiveCodeConfig = {
  title: 'El estado en un servicio: solo él lo cambia',
  steps: [
    {
      caption: 'El estado es lo que la aplicación recuerda mientras se usa. Aquí, la lista del carrito, privada: _items.',
      files: [servicio([], '[]')],
      active: 'carrito.ts',
      highlight: [2, 3, 4, 5, 9],
    },
    {
      caption: 'asReadonly() da una versión de solo lectura. Los componentes leen items; solo el servicio cambia _items.',
      files: [servicio([], '[]', READONLY)],
      active: 'carrito.ts',
    },
    {
      caption: 'Lo que se calcula del estado es un computed: el total suma los precios con reduce.',
      files: [servicio(['computed'], '[]', READONLY, TOTAL)],
      active: 'carrito.ts',
    },
    {
      caption: 'Tu turno: el componente solo llama agregar(); el servicio decide cómo cambia la lista.',
      files: [servicio(['computed'], '[]', READONLY, TOTAL), HTML],
      active: 'app.html',
      preview: PREVIEW,
      controls: [pan],
    },
  ],
};

export const NG_ESTADO_GUARDAR: LiveCodeConfig = {
  title: 'Que el carrito sobreviva a recargar la página',
  steps: [
    {
      caption: 'Tu turno: agrega pan y recarga. Sin guardar, al recargar todo vuelve a 0.',
      files: [servicio(['computed'], '[]', READONLY, TOTAL), HTML],
      active: 'carrito.ts',
      highlight: [9],
      preview: PREVIEW,
      controls: [pan, { kind: 'boton', text: 'Recargar la página', op: 'reiniciar' }],
    },
    {
      caption: 'effect() se ejecuta cada vez que cambia un signal que lee. Este guarda la lista en localStorage.',
      files: [servicio(['computed', 'effect'], '[]', READONLY, TOTAL, ...EFFECT)],
      active: 'carrito.ts',
    },
    {
      caption: 'Al empezar, la lista se lee de localStorage. ?? \'[]\' es «si no hay nada guardado, una lista vacía».',
      files: [servicio(['computed', 'effect'], GUARDADO, READONLY, TOTAL, ...EFFECT)],
      active: 'carrito.ts',
      highlight: [9],
    },
    {
      caption: 'Tu turno otra vez: ahora la cuenta sigue ahí después de recargar.',
      files: [servicio(['computed', 'effect'], GUARDADO, READONLY, TOTAL, ...EFFECT), HTML],
      active: 'carrito.ts',
      highlight: [9, 14],
      preview: PREVIEW,
      controls: [pan, { kind: 'boton', text: 'Recargar la página', op: 'nada' }],
    },
  ],
};

export const NG_ESTADO_SOLO_LECTURA: LiveCodeConfig = {
  title: 'El error de cambiar el estado desde afuera',
  steps: [
    {
      caption: 'Un botón intenta vaciar el carrito con carrito.items.set([]).',
      files: [servicio(['computed'], '[]', READONLY, TOTAL), f('app.html', '<button (click)="carrito.items.set([])">Vaciar</button>')],
      active: 'app.html',
      highlight: [0],
      previewError: "TS2339: Property 'set' does not exist on type 'Signal<Item[]>'.",
    },
    {
      caption: 'items es de solo lectura: no tiene set. Ese es justo el objetivo de asReadonly().',
      files: [f(TERMINAL, "✘ [ERROR] TS2339: Property 'set' does not exist on type 'Signal<Item[]>'.", '      1 │ <button (click)="carrito.items.set([])">Vaciar</button>'), servicio(['computed'], '[]', READONLY, TOTAL)],
      active: TERMINAL,
      highlight: [0],
      previewError: "TS2339: Property 'set' does not exist on type 'Signal<Item[]>'.",
    },
    {
      caption: 'Se agrega un método vaciar() al servicio y el botón lo llama: carrito.vaciar().',
      files: [f('carrito.ts', '  vaciar() {', '    this._items.set([]);', '  }'), f('app.html', '<button (click)="pan()">Agregar pan</button>', '<button (click)="carrito.vaciar()">Vaciar</button>')],
      active: 'app.html',
      highlight: [1],
      preview: PREVIEW,
      start: 2,
      controls: [pan, { kind: 'boton', text: 'Vaciar', op: 'reiniciar' }],
    },
  ],
};
