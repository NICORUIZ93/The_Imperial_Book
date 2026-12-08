import { LiveCodeConfig, LiveFile, TERMINAL } from './codigo-vivo-model';

// Capítulo 15 de Angular: servicios y estado compartido. Probado con Angular 22.3.2
// (8 dic 2026): `ng g s carrito` crea carrito.ts con @Service() (y carrito.spec.ts);
// @Injectable({ providedIn: 'root' }) funciona igual; signal privado + asReadonly() +
// computed (cantidad y total con reduce); agregar(), quitar() y vaciar() desde un
// componente mientras otro muestra el resumen; effect() que guarda en localStorage y la
// lista que se lee al recargar; y el error TS2339 al intentar set() sobre items.

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });
const ITEM = ['export interface Item {', '  nombre: string;', '  precio: number;', '}'];
const servicio = (core: string[], inicial: string, campos: string[], ctor: string[], metodos: string[][]) => f('carrito.ts',
  `import { ${['Service', ...core].join(', ')} } from '@angular/core';`,
  '',
  ...ITEM,
  '',
  '@Service()',
  'export class Carrito {',
  `  private readonly _items = signal<Item[]>(${inicial});`,
  ...campos,
  ...ctor,
  ...metodos.flatMap(m => ['', ...m]),
  '}',
);
const AGREGAR = ['  agregar(item: Item) {', '    this._items.update(lista => [...lista, item]);', '  }'];
const QUITAR = ['  quitar(nombre: string) {', '    this._items.update(lista => lista.filter(item => item.nombre !== nombre));', '  }'];
const VACIAR = ['  vaciar() {', '    this._items.set([]);', '  }'];
const READONLY = '  readonly items = this._items.asReadonly();';
const CANTIDAD = '  readonly cantidad = computed(() => this._items().length);';
const TOTAL = '  readonly total = computed(() => this._items().reduce((suma, item) => suma + item.precio, 0));';
const EFFECT = ['', '  constructor() {', "    effect(() => localStorage.setItem('carrito', JSON.stringify(this._items())));", '  }'];
const GUARDADO = "JSON.parse(localStorage.getItem('carrito') ?? '[]')";

const comp = (file: string, clase: string, template: string[], extraImports: string[] = [], body = ['  carrito = inject(Carrito);']) => f(file,
  "import { Component, inject } from '@angular/core';",
  "import { Carrito } from './carrito';",
  ...extraImports,
  '',
  '@Component({',
  `  selector: 'app-${file.replace('.ts', '')}',`,
  '  template: `',
  ...template.map(l => '    ' + l),
  '  `,',
  '})',
  `export class ${clase} {`,
  ...body,
  '}',
);
const BTN_PAN = "<button (click)=\"carrito.agregar({ nombre: 'Pan de bono', precio: 2500 })\">Agregar pan de bono</button>";
const pan = { kind: 'boton' as const, text: 'Agregar pan de bono', op: 'sumar' as const };

// Tema 1: @Service() y ng generate service
const VACIO = f('carrito.ts', "import { Service } from '@angular/core';", '', '@Service()', 'export class Carrito {}');

export const A15_SERVICE: LiveCodeConfig = {
  title: 'ng g s crea un servicio con @Service()',
  steps: [
    {
      caption: 'ng g s carrito crea el servicio y su archivo de pruebas.',
      files: [f(TERMINAL, '$ ng g s carrito', 'CREATE src/app/carrito.spec.ts (325 bytes)', 'CREATE src/app/carrito.ts (78 bytes)')],
      active: TERMINAL,
      highlight: [0],
    },
    {
      caption: '@Service() es nuevo en Angular 22: marca la clase como servicio y la registra sola en la raíz. Una copia para toda la aplicación.',
      files: [VACIO],
      active: 'carrito.ts',
      highlight: [0, 2],
    },
    {
      caption: 'Adentro va el estado que se comparte: la lista del carrito, como signal.',
      files: [servicio(['signal'], '[]', [], [], [AGREGAR])],
      active: 'carrito.ts',
    },
  ],
};

// Tema 2: @Injectable({ providedIn: 'root' })
const FAVORITOS = f('favoritos.ts',
  "import { Injectable, signal } from '@angular/core';",
  '',
  "@Injectable({ providedIn: 'root' })",
  'export class Favoritos {',
  '  private readonly _lista = signal<string[]>([]);',
  '  readonly lista = this._lista.asReadonly();',
  '',
  '  marcar(nombre: string) {',
  '    this._lista.update(lista => [...lista, nombre]);',
  '  }',
  '}',
);
const MENU = f('menu.ts',
  "import { Component, inject } from '@angular/core';",
  "import { Favoritos } from './favoritos';",
  '',
  '@Component({',
  "  selector: 'app-menu',",
  '  template: `',
  "    <button (click)=\"favoritos.marcar('Mantecada')\">Me gusta la mantecada</button>",
  '    <p>Favoritos: {{ favoritos.lista().length }}</p>',
  '  `,',
  '})',
  'export class Menu {',
  '  favoritos = inject(Favoritos);',
  '}',
);

export const A15_INJECTABLE: LiveCodeConfig = {
  title: "@Injectable({ providedIn: 'root' }): la forma de los proyectos existentes",
  steps: [
    {
      caption: "Antes de Angular 22, los servicios se escribían con @Injectable({ providedIn: 'root' }). Hace lo mismo que @Service().",
      files: [FAVORITOS],
      active: 'favoritos.ts',
      highlight: [0, 2],
    },
    {
      caption: "providedIn: 'root' lo registra en la raíz: una sola copia. Se pide con inject(), igual que cualquier servicio.",
      files: [FAVORITOS, MENU],
      active: 'menu.ts',
      highlight: [1, 11],
    },
    {
      caption: 'Tu turno: marca la mantecada como favorita.',
      files: [FAVORITOS, MENU],
      active: 'menu.ts',
      preview: '%controles%<p>Favoritos: %n%</p>',
      controls: [{ kind: 'boton', text: 'Me gusta la mantecada', op: 'sumar' }],
    },
  ],
};

// Tema 3: estado privado con asReadonly()
const RESUMEN_ITEMS = comp('resumen.ts', 'Resumen', ['<p>Productos: {{ carrito.items().length }}</p>']);

export const A15_ASREADONLY: LiveCodeConfig = {
  title: 'Estado privado con asReadonly(): solo el servicio lo cambia',
  steps: [
    {
      caption: 'private hace que _items solo se pueda usar dentro del servicio. Ningún componente puede tocarla.',
      files: [servicio(['signal'], '[]', [], [], [AGREGAR])],
      active: 'carrito.ts',
      highlight: [9],
    },
    {
      caption: 'asReadonly() da una versión de solo lectura del mismo signal: items. Se puede leer, no cambiar.',
      files: [servicio(['signal'], '[]', [READONLY], [], [AGREGAR])],
      active: 'carrito.ts',
      highlight: [10],
    },
    {
      caption: 'Tu turno: el componente lee items(). Para cambiar la lista, le pide al servicio con agregar().',
      files: [servicio(['signal'], '[]', [READONLY], [], [AGREGAR]), comp('resumen.ts', 'Resumen', [BTN_PAN, '<p>Productos: {{ carrito.items().length }}</p>'])],
      active: 'resumen.ts',
      highlight: [6, 7],
      preview: '%controles%<p>Productos: %n%</p>',
      controls: [pan],
    },
  ],
};

// Tema 4: computed() en el servicio
const CON_COMPUTED = servicio(['computed', 'signal'], '[]', [READONLY, CANTIDAD, TOTAL], [], [AGREGAR]);
const RESUMEN = comp('resumen.ts', 'Resumen', ['<p>Cantidad: {{ carrito.cantidad() }}</p>', '<p>Total: {{ carrito.total() }}</p>']);

export const A15_COMPUTED: LiveCodeConfig = {
  title: 'computed() en el servicio: datos que salen del estado',
  steps: [
    {
      caption: 'La cantidad y el total no se guardan aparte: se calculan de la lista con computed().',
      files: [CON_COMPUTED],
      active: 'carrito.ts',
      highlight: [0, 11, 12],
    },
    {
      caption: 'reduce recorre la lista y va sumando los precios, empezando en 0.',
      files: [CON_COMPUTED],
      active: 'carrito.ts',
      highlight: [12],
    },
    {
      caption: 'Tu turno: cada componente que los lea ve siempre el valor al día.',
      files: [CON_COMPUTED, RESUMEN],
      active: 'resumen.ts',
      highlight: [6, 7],
      preview: '<p>Cantidad: %n%</p><p>Total: %n*2500%</p>%controles%',
      controls: [pan],
    },
  ],
};

// Tema 5: métodos que cambian el estado
const COMPLETO = (core: string[], inicial: string, ctor: string[]) => servicio(core, inicial, [READONLY, CANTIDAD, TOTAL], ctor, [AGREGAR, QUITAR, VACIAR]);
const CATALOGO = comp('catalogo.ts', 'Catalogo', [BTN_PAN, '<button (click)="carrito.vaciar()">Vaciar</button>']);
const APP_HTML = f('app.html', '<app-catalogo />', '<app-resumen />');
const PREVIEW = '%controles%<p>Cantidad: %n%</p><p>Total: %n*2500%</p>';
const vaciar = { kind: 'boton' as const, text: 'Vaciar', op: 'reiniciar' as const };

export const A15_METODOS: LiveCodeConfig = {
  title: 'Métodos que cambian el estado',
  steps: [
    {
      caption: 'Cada cambio permitido es un método del servicio: agregar, quitar y vaciar. update() parte de la lista anterior; set() la reemplaza.',
      files: [COMPLETO(['computed', 'signal'], '[]', [])],
      active: 'carrito.ts',
      highlight: [14, 15, 16, 18, 19, 20, 22, 23, 24],
    },
    {
      caption: 'Un componente, Catalogo, solo tiene botones que llaman a los métodos.',
      files: [COMPLETO(['computed', 'signal'], '[]', []), CATALOGO],
      active: 'catalogo.ts',
      highlight: [6, 7],
    },
    {
      caption: 'Otro componente, Resumen, solo muestra. Los dos reciben el mismo Carrito.',
      files: [COMPLETO(['computed', 'signal'], '[]', []), CATALOGO, RESUMEN, APP_HTML],
      active: 'app.html',
      highlight: [0, 1],
    },
    {
      caption: 'Tu turno: agrega y vacía desde Catalogo; Resumen cambia solo.',
      files: [COMPLETO(['computed', 'signal'], '[]', []), CATALOGO, RESUMEN, APP_HTML],
      active: 'catalogo.ts',
      preview: PREVIEW,
      controls: [pan, vaciar],
    },
  ],
};

// Tema 6: guardar en localStorage con effect()
const recargar = (op: 'reiniciar' | 'nada') => ({ kind: 'boton' as const, text: 'Recargar la página', op });

export const A15_LOCALSTORAGE: LiveCodeConfig = {
  title: 'Guardar en localStorage con effect()',
  steps: [
    {
      caption: 'Tu turno: agrega pan y recarga. Sin guardar, al recargar el carrito vuelve a 0.',
      files: [COMPLETO(['computed', 'signal'], '[]', []), CATALOGO, RESUMEN],
      active: 'carrito.ts',
      highlight: [9],
      preview: PREVIEW,
      controls: [pan, recargar('reiniciar')],
    },
    {
      caption: 'effect() se ejecuta al empezar y cada vez que cambia un signal que lee. Este guarda la lista, como texto JSON, en localStorage.',
      files: [COMPLETO(['computed', 'effect', 'signal'], '[]', EFFECT)],
      active: 'carrito.ts',
      highlight: [0, 14, 15, 16],
    },
    {
      caption: "Al crear el servicio, la lista se lee de localStorage. ?? '[]' significa «si no hay nada guardado, una lista vacía».",
      files: [COMPLETO(['computed', 'effect', 'signal'], GUARDADO, EFFECT)],
      active: 'carrito.ts',
      highlight: [9],
    },
    {
      caption: 'Tu turno otra vez: ahora el carrito sigue ahí después de recargar.',
      files: [COMPLETO(['computed', 'effect', 'signal'], GUARDADO, EFFECT), CATALOGO, RESUMEN],
      active: 'carrito.ts',
      highlight: [9, 15],
      preview: PREVIEW,
      controls: [pan, recargar('nada')],
    },
  ],
};

// Tema 7: el error de cambiar el estado desde afuera
const ERR = "TS2339: Property 'set' does not exist on type 'Signal<Item[]>'.";
const MALO = comp('catalogo.ts', 'Catalogo', [BTN_PAN, '<button (click)="carrito.items.set([])">Vaciar</button>']);

export const A15_SOLO_LECTURA: LiveCodeConfig = {
  title: 'El error de cambiar el estado desde afuera',
  steps: [
    {
      caption: 'Un botón intenta vaciar el carrito directamente: carrito.items.set([]).',
      files: [COMPLETO(['computed', 'signal'], '[]', []), MALO],
      active: 'catalogo.ts',
      highlight: [7],
      previewError: ERR,
    },
    {
      caption: 'ng build se niega: items es de solo lectura y no tiene set. Ese es justo el trabajo de asReadonly().',
      files: [f(TERMINAL,
        `✘ [ERROR] ${ERR} [plugin angular-compiler]`,
        '',
        '    src/app/catalogo.ts:8:35:',
        '      8 │     <button (click)="carrito.items.set([])">Vaciar</button>',
        '        ╵                                    ~~~',
      ), MALO],
      active: TERMINAL,
      highlight: [0],
      previewError: ERR,
    },
    {
      caption: 'El arreglo: el botón le pide el cambio al servicio con carrito.vaciar().',
      files: [COMPLETO(['computed', 'signal'], '[]', []), CATALOGO, RESUMEN],
      active: 'catalogo.ts',
      highlight: [7],
      preview: PREVIEW,
      start: 2,
      controls: [pan, vaciar],
    },
  ],
};
