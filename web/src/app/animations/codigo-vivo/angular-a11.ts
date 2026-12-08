import { CONSOLA, LiveCodeConfig, LiveFile, TERMINAL } from './codigo-vivo-model';

// Capítulo 11 de Angular: signals avanzados. Probado con Angular 22.3.2 (8 dic 2026,
// ng build y la página recorrida con Playwright): linkedSignal({ source, computation })
// que vuelve a 1 al cambiar de producto, untracked() dentro de un effect, effect frente a
// afterRenderEffect leyendo el DOM, resource() con params y loader (la opción request ya
// no existe: TS2769), los estados loading / reloading / resolved / error / idle con la
// red lenta, asReadonly() (TS2339 al intentar set) y el ResourceValueError al leer value()
// de un resource con error.

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });

/** app.ts con los imports de @angular/core, lo que va antes del @Component y el cuerpo de la clase. */
const app = (core: string[], antes: string[], ...cuerpo: string[]) => f('app.ts',
  `import { ${core.join(', ')} } from '@angular/core';`,
  '',
  ...antes,
  ...(antes.length ? [''] : []),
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

// ---------- linkedSignal() ----------
const PRODUCTO = "  producto = signal('Pan de bono');";
const LINKED = ['  cantidad = linkedSignal({', '    source: this.producto,', '    computation: () => 1,', '  });'];
const L_HTML = html(
  '<button (click)="producto.set(\'Pan de bono\')">Pan de bono</button>',
  '<button (click)="producto.set(\'Mantecada\')">Mantecada</button>',
  '<p>{{ producto() }} × {{ cantidad() }}</p>',
  '<button (click)="cantidad.update(n => n + 1)">Uno más</button>',
);
const L_APP = app(['Component', 'linkedSignal', 'signal'], [], PRODUCTO, ...LINKED);

export const A11_LINKED: LiveCodeConfig = {
  title: 'linkedSignal(): un dato que tú cambias y que se reinicia solo',
  steps: [
    {
      caption: 'Al pedir, eliges un producto y una cantidad. Al cambiar de producto, la cantidad debería volver a 1.',
      files: [app(['Component', 'signal'], [], PRODUCTO, '  cantidad = signal(1);'), L_HTML],
      active: 'app.ts',
      highlight: [9, 10],
      preview: '<span class="cv-btn-falso">Pan de bono</span> <span class="cv-btn-falso">Mantecada</span><p>Pan de bono × 1</p><span class="cv-btn-falso">Uno más</span>',
    },
    {
      caption: 'linkedSignal une la cantidad al producto. source es el signal que vigila; computation da el valor cada vez que source cambia.',
      files: [L_APP, L_HTML],
      active: 'app.ts',
      highlight: [0, 10, 11, 12, 13],
      preview: '<span class="cv-btn-falso">Pan de bono</span> <span class="cv-btn-falso">Mantecada</span><p>Pan de bono × 1</p><span class="cv-btn-falso">Uno más</span>',
    },
    {
      caption: 'A diferencia de un computed, se puede cambiar con set y update. Tu turno: sube la cantidad del pan de bono.',
      files: [L_APP, L_HTML],
      active: 'app.html',
      highlight: [3],
      preview: '<p>Pan de bono × %n%</p>',
      start: 1,
      controls: [{ kind: 'boton', text: 'Uno más', op: 'sumar' }],
    },
    {
      caption: 'Al tocar «Mantecada», producto cambia, computation corre otra vez y la cantidad vuelve a 1. Tu turno: súbela de nuevo.',
      files: [L_APP, L_HTML],
      active: 'app.html',
      highlight: [1],
      preview: '<p>Mantecada × %n%</p>',
      start: 1,
      controls: [{ kind: 'boton', text: 'Uno más', op: 'sumar' }],
    },
  ],
};

// ---------- untracked() ----------
const U_APP = (log: string) => app(['Component', 'effect', 'signal', 'untracked'], [],
  '  cantidad = signal(1);',
  "  cliente = signal('Ana');",
  '',
  '  constructor() {',
  '    effect(() => {',
  `      console.log(${log});`,
  '    });',
  '  }',
);
const CON_UNTRACKED = '`Pedido: ${this.cantidad()} panes para ${untracked(this.cliente)}`';
const U_HTML = html('<p>{{ cliente() }} pide {{ cantidad() }}</p>', '<button (click)="cantidad.update(n => n + 1)">Uno más</button>', '<button (click)="cliente.set(\'Luis\')">Cliente Luis</button>');
const U_VISTA = '<p>Luis pide 3</p><span class="cv-btn-falso">Uno más</span> <span class="cv-btn-falso">Cliente Luis</span>';

export const A11_UNTRACKED: LiveCodeConfig = {
  title: 'untracked(): leer un signal sin volverlo dependencia',
  steps: [
    {
      caption: 'Un effect vuelve a correr cuando cambia cualquier signal que leyó. Queremos registrar el pedido solo cuando cambia la cantidad.',
      files: [U_APP(CON_UNTRACKED), U_HTML],
      active: 'app.ts',
      highlight: [13, 14, 15],
      preview: '<p>Ana pide 1</p><span class="cv-btn-falso">Uno más</span> <span class="cv-btn-falso">Cliente Luis</span>',
    },
    {
      caption: 'untracked(this.cliente) lee el cliente sin que el effect lo vigile. Solo cantidad() quedó como dependencia.',
      files: [U_APP(CON_UNTRACKED), U_HTML],
      active: 'app.ts',
      highlight: [0, 14],
      preview: '<p>Ana pide 1</p><span class="cv-btn-falso">Uno más</span> <span class="cv-btn-falso">Cliente Luis</span>',
    },
    {
      caption: 'Se tocó «Uno más», luego «Cliente Luis» y otra vez «Uno más». Cambiar el cliente no escribió nada; el nombre nuevo sale en el siguiente pedido.',
      files: [f(CONSOLA, 'Pedido: 1 panes para Ana', 'Pedido: 2 panes para Ana', 'Pedido: 3 panes para Luis'), U_APP(CON_UNTRACKED), U_HTML],
      active: CONSOLA,
      highlight: [0, 1, 2],
      preview: U_VISTA,
    },
  ],
};

// ---------- afterRenderEffect() ----------
const ARE_APP = app(['afterRenderEffect', 'Component', 'effect', 'ElementRef', 'signal', 'viewChild'], [],
  '  carrito = signal<string[]>([]);',
  "  lista = viewChild.required<ElementRef<HTMLUListElement>>('lista');",
  '',
  '  constructor() {',
  '    effect(() => {',
  '      console.log(`effect: ${this.carrito().length} en el carrito, ${this.lista().nativeElement.children.length} en la lista`);',
  '    });',
  '    afterRenderEffect(() => {',
  '      console.log(`afterRenderEffect: ${this.carrito().length} en el carrito, ${this.lista().nativeElement.children.length} en la lista`);',
  '    });',
  '  }',
  '',
  '  agregar() {',
  "    this.carrito.update(lista => [...lista, 'Pan de bono']);",
  '  }',
);
const ARE_HTML = html('<button (click)="agregar()">Agregar</button>', '<ul #lista>', '  @for (p of carrito(); track $index) {', '    <li>{{ p }}</li>', '  }', '</ul>');

export const A11_AFTER_RENDER_EFFECT: LiveCodeConfig = {
  title: 'afterRenderEffect(): un effect que espera a que la página se dibuje',
  steps: [
    {
      caption: 'Una lista <ul> con un <li> por producto. Tu turno: cada toque de «Agregar» mete otro pan de bono al carrito.',
      files: [ARE_APP, ARE_HTML],
      active: 'app.html',
      highlight: [1, 2, 3, 4, 5],
      preview: '%controles%<ul><li class="%n<1?cv-oculto%">Pan de bono</li><li class="%n<2?cv-oculto%">Pan de bono</li><li class="%n<3?cv-oculto%">Pan de bono</li></ul>',
      controls: [{ kind: 'boton', text: 'Agregar', op: 'sumar', max: 3 }],
    },
    {
      caption: 'Los dos leen el carrito y cuentan los <li> de la lista real. effect corre antes de dibujar; afterRenderEffect, después.',
      files: [ARE_APP, ARE_HTML],
      active: 'app.ts',
      highlight: [0, 13, 14, 15, 16, 17, 18],
      preview: '<span class="cv-btn-falso">Agregar</span>',
    },
    {
      caption: 'Tras dos toques: el effect ve el carrito nuevo pero la lista vieja (un <li> menos). afterRenderEffect ve la lista ya dibujada.',
      files: [f(CONSOLA,
        'effect: 0 en el carrito, 0 en la lista',
        'afterRenderEffect: 0 en el carrito, 0 en la lista',
        'effect: 1 en el carrito, 0 en la lista',
        'afterRenderEffect: 1 en el carrito, 1 en la lista',
        'effect: 2 en el carrito, 1 en la lista',
        'afterRenderEffect: 2 en el carrito, 2 en la lista',
      ), ARE_APP, ARE_HTML],
      active: CONSOLA,
      highlight: [2, 3, 4, 5],
      preview: '<span class="cv-btn-falso">Agregar</span><ul><li>Pan de bono</li><li>Pan de bono</li></ul>',
    },
  ],
};

// ---------- resource() ----------
const INTERFAZ = ['interface Producto {', '  nombre: string;', '  precio: number;', '  horneado: string;', '}'];
const ID = "  id = signal('pan-de-bono');";
const RESOURCE = (cuerpo = 'producto') => [
  '',
  `  ${cuerpo} = resource({`,
  '    params: () => this.id(),',
  '    loader: async ({ params }) => {',
  '      const respuesta = await fetch(`/productos/${params}.json`);',
  '      if (!respuesta.ok) {',
  "        throw new Error('No existe ' + params);",
  '      }',
  '      return (await respuesta.json()) as Producto;',
  '    },',
  '  });',
];
const R_APP = app(['Component', 'resource', 'signal'], INTERFAZ, ID, ...RESOURCE());
const JSON_PAN = f('public/productos/pan-de-bono.json', '{ "nombre": "Pan de bono", "precio": 2500, "horneado": "6:00 a. m." }');
const JSON_MANT = f('public/productos/mantecada.json', '{ "nombre": "Mantecada", "precio": 3000, "horneado": "7:30 a. m." }');
const BOTONES = ['<button (click)="id.set(\'pan-de-bono\')">Pan de bono</button>', '<button (click)="id.set(\'mantecada\')">Mantecada</button>'];
const MOSTRAR = ['@if (producto.hasValue()) {', '  <p>{{ producto.value().nombre }}: {{ producto.value().precio }} (horneado {{ producto.value().horneado }})</p>', '}'];
const V_PAN = '<p>Pan de bono: 2500 (horneado 6:00 a. m.)</p>';
const V_MANT = '<p>Mantecada: 3000 (horneado 7:30 a. m.)</p>';
const poner = (text: string, valor: number) => ({ kind: 'boton' as const, text, op: 'poner' as const, valor });

export const A11_RESOURCE: LiveCodeConfig = {
  title: 'resource(): un dato que llega más tarde, guardado en signals',
  steps: [
    {
      caption: 'Los datos de cada producto están en un archivo JSON dentro de public/, que hace de servidor.',
      files: [JSON_PAN, JSON_MANT],
      active: 'public/productos/pan-de-bono.json',
      highlight: [0],
      preview: ' ',
    },
    {
      caption: 'resource tiene dos partes. params dice qué pedir: el id elegido. loader es una función async que lo trae y devuelve el producto.',
      files: [JSON_PAN, JSON_MANT, R_APP],
      active: 'app.ts',
      highlight: [0, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26],
      preview: ' ',
    },
    {
      caption: 'value() es el producto que llegó. hasValue() dice si ya hay uno: mientras carga, value() vale undefined.',
      files: [JSON_PAN, JSON_MANT, R_APP, html(...BOTONES, ...MOSTRAR)],
      active: 'app.html',
      highlight: [2, 3, 4],
      preview: '<span class="cv-btn-falso">Pan de bono</span> <span class="cv-btn-falso">Mantecada</span>' + V_PAN,
    },
    {
      caption: 'Tu turno: cambia de producto. Al cambiar id, params da otro valor y el loader vuelve a correr solo.',
      files: [JSON_PAN, JSON_MANT, R_APP, html(...BOTONES, ...MOSTRAR)],
      active: 'app.html',
      highlight: [0, 1],
      preview: `%controles%<div class="%n!==0?cv-oculto%">${V_PAN}</div><div class="%n!==1?cv-oculto%">${V_MANT}</div>`,
      controls: [poner('Pan de bono', 0), poner('Mantecada', 1)],
    },
  ],
};

const ESTADO = '<p>Estado: {{ producto.status() }} / cargando: {{ producto.isLoading() }}</p>';
const RECARGAR = '<button (click)="producto.reload()">Recargar</button>';
const AREPA = '<button (click)="id.set(\'arepa\')">Arepa</button>';
const CON_ERROR = ['@if (producto.error()) {', '  <p>Error: {{ producto.error()?.message }}</p>', '} @else if (producto.hasValue()) {', '  <p>{{ producto.value().nombre }}: {{ producto.value().precio }} (horneado {{ producto.value().horneado }})</p>', '}'];

export const A11_RESOURCE_ESTADOS: LiveCodeConfig = {
  title: 'Los estados de un resource: status(), isLoading(), error() y reload()',
  steps: [
    {
      caption: 'status() dice qué está haciendo el resource; isLoading() es true mientras espera la respuesta.',
      files: [JSON_PAN, R_APP, html(...BOTONES, ESTADO, ...MOSTRAR)],
      active: 'app.html',
      highlight: [2],
      preview: `<div class="%n!==0?cv-oculto%"><p>Estado: loading / cargando: true</p></div><div class="%n!==1?cv-oculto%"><p>Estado: resolved / cargando: false</p>${V_PAN}</div>`,
      controls: [poner('Recién abierta', 0), poner('Ya llegó', 1)],
    },
    {
      caption: 'reload() vuelve a pedir lo mismo. Mientras tanto el estado es reloading y el producto anterior sigue a la vista.',
      files: [JSON_PAN, R_APP, html(...BOTONES, RECARGAR, ESTADO, ...MOSTRAR)],
      active: 'app.html',
      highlight: [2],
      preview: `<div class="%n!==0?cv-oculto%"><p>Estado: reloading / cargando: true</p>${V_PAN}</div><div class="%n!==1?cv-oculto%"><p>Estado: resolved / cargando: false</p>${V_PAN}</div>`,
      controls: [poner('Recargando', 0), poner('Ya llegó', 1)],
    },
    {
      caption: 'No hay arepa.json: el servidor responde 404 y el loader lanza un Error. El estado pasa a error y error() trae el mensaje.',
      files: [JSON_PAN, R_APP, html(...BOTONES, AREPA, RECARGAR, ESTADO, ...CON_ERROR)],
      active: 'app.html',
      highlight: [2, 5, 6, 7],
      preview: '<p>Estado: error / cargando: false</p><p>Error: No existe arepa</p>',
    },
    {
      caption: 'Tu turno: recorre los estados. Mientras carga no hay valor; al llegar, resolved; si falla, error.',
      files: [JSON_PAN, R_APP, html(...BOTONES, AREPA, RECARGAR, ESTADO, ...CON_ERROR)],
      active: 'app.html',
      highlight: [4],
      preview: `%controles%<div class="%n!==0?cv-oculto%"><p>Estado: loading / cargando: true</p></div><div class="%n!==1?cv-oculto%"><p>Estado: resolved / cargando: false</p>${V_MANT}</div><div class="%n!==2?cv-oculto%"><p>Estado: error / cargando: false</p><p>Error: No existe arepa</p></div>`,
      controls: [poner('loading', 0), poner('resolved', 1), poner('error', 2)],
      start: 1,
    },
  ],
};

// ---------- asReadonly() ----------
const CARRITO = f('carrito.ts',
  "import { computed, signal } from '@angular/core';",
  '',
  'export class Carrito {',
  '  private items = signal<string[]>([]);',
  '  lista = this.items.asReadonly();',
  '  total = computed(() => this.items().length);',
  '',
  '  agregar(nombre: string) {',
  '    this.items.update(lista => [...lista, nombre]);',
  '  }',
  '}',
);
const RO_APP = f('app.ts',
  "import { Component } from '@angular/core';",
  "import { Carrito } from './carrito';",
  '',
  '@Component({',
  '  imports: [],',
  "  selector: 'app-root',",
  "  styleUrl: './app.css',",
  "  templateUrl: './app.html',",
  '})',
  'export class App {',
  '  carrito = new Carrito();',
  '}',
);
const RO_HTML = html('<button (click)="carrito.agregar(\'Almojábana\')">Agregar almojábana</button>', '<p>Productos: {{ carrito.total() }}</p>', '<p>{{ carrito.lista().join(\', \') }}</p>');
const TS2339 = "TS2339: Property 'set' does not exist on type 'Signal<string[]>'.";

export const A11_AS_READONLY: LiveCodeConfig = {
  title: 'asReadonly(): mostrar un signal sin dejar que lo cambien',
  steps: [
    {
      caption: 'Una clase Carrito guarda los productos en un signal privado: private hace que solo la clase pueda tocarlo.',
      files: [CARRITO],
      active: 'carrito.ts',
      highlight: [3],
      preview: ' ',
    },
    {
      caption: 'asReadonly() entrega una versión de solo lectura del mismo signal: se lee, pero no tiene set ni update.',
      files: [CARRITO],
      active: 'carrito.ts',
      highlight: [4],
      preview: ' ',
    },
    {
      caption: 'App usa el carrito: lee lista() y total(), y para cambiarlo llama a agregar(). Tu turno.',
      files: [CARRITO, RO_APP, RO_HTML],
      active: 'app.html',
      highlight: [0, 1, 2],
      preview: '%controles%<p>Productos: %n%</p><p><span class="%n<1?cv-oculto%">Almojábana</span><span class="%n<2?cv-oculto%">, Almojábana</span><span class="%n<3?cv-oculto%">, Almojábana</span></p>',
      controls: [{ kind: 'boton', text: 'Agregar almojábana', op: 'sumar', max: 3 }],
    },
    {
      caption: 'Si alguien intenta vaciarlo desde afuera con lista.set([]), ng build lo impide.',
      files: [f(TERMINAL, `✘ [ERROR] ${TS2339}`, '      1 │ <button (click)="carrito.lista.set([])">Vaciar</button>'), CARRITO, RO_APP, html('<button (click)="carrito.lista.set([])">Vaciar</button>')],
      active: TERMINAL,
      highlight: [0],
      previewError: TS2339,
    },
  ],
};

// ---------- El error más común ----------
const ERR_VALUE = 'ResourceValueError: Resource is currently in an error state (see Error.cause for details): No existe arepa';
const MAL_HTML = html(AREPA, '<p>{{ producto.value()?.nombre }}</p>');

export const A11_RESOURCE_ERROR: LiveCodeConfig = {
  title: 'El error de leer value() cuando el resource falló',
  steps: [
    {
      caption: 'Aquí se lee value() directamente, con ?. por si todavía no ha llegado nada.',
      files: [R_APP, MAL_HTML],
      active: 'app.html',
      highlight: [1],
      preview: '<span class="cv-btn-falso">Arepa</span><p>Pan de bono</p>',
    },
    {
      caption: 'Al pedir la arepa, el loader falla. Leer value() en estado de error no da undefined: lanza un error, y el párrafo queda vacío.',
      files: [f(CONSOLA, 'Failed to load resource: the server responded with a status of 404 (Not Found)', `ERROR ${ERR_VALUE}`), R_APP, MAL_HTML],
      active: CONSOLA,
      highlight: [1],
      preview: '<span class="cv-btn-falso">Arepa</span>',
    },
    {
      caption: 'La solución: preguntar antes. Primero error(); y value() solo cuando hasValue() es true.',
      files: [R_APP, html(AREPA, ...CON_ERROR)],
      active: 'app.html',
      highlight: [1, 2, 3, 4, 5],
      preview: '<span class="cv-btn-falso">Arepa</span><p>Error: No existe arepa</p>',
    },
  ],
};
