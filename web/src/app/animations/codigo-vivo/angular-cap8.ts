import { CONSOLA, LiveCodeConfig, LiveFile } from './codigo-vivo-model';

// Capítulo 8 de Angular: datos de un servidor con httpResource (API pública desde
// Angular 22.0). Probado con Angular 22.3 (8 dic 2026): sin provideHttpClient, con un
// JSON en public/ como servidor; isLoading(), error(), value(); una dirección que
// depende de un signal vuelve a pedir el dato; y el 404 al pedir un archivo que no existe.

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });

const JSON_LISTA = f('public/productos.json',
  '[',
  '  { "id": 1, "nombre": "Pan", "precio": 2500 },',
  '  { "id": 2, "nombre": "Leche", "precio": 4200 }',
  ']',
);
const INTERFAZ = ['interface Producto {', '  id: number;', '  nombre: string;', '  precio: number;', '}'];
const app = (core: string[], ...body: string[]) => f('app.ts',
  `import { ${['Component', ...core].join(', ')} } from '@angular/core';`,
  "import { httpResource } from '@angular/common/http';",
  '',
  ...INTERFAZ,
  '',
  '@Component({',
  "  selector: 'app-root',",
  "  templateUrl: './app.html',",
  '})',
  'export class App {',
  ...body,
  '}',
);
const LISTA = "  productos = httpResource<Producto[]>(() => '/productos.json');";
const FOR = ['<ul>', '  @for (p of productos.value(); track p.id) {', '    <li>{{ p.nombre }}: {{ p.precio }}</li>', '  }', '</ul>'];
const LI = '<ul><li>Pan: 2500</li><li>Leche: 4200</li></ul>';

export const NG_HTTP: LiveCodeConfig = {
  title: 'Pedir datos a un servidor con httpResource',
  steps: [
    {
      caption: 'Un servidor entrega datos en JSON. Para practicar, un archivo en public/ hace de servidor.',
      files: [JSON_LISTA],
      active: 'public/productos.json',
      highlight: [1, 2],
    },
    {
      caption: 'interface describe cómo es cada producto: así TypeScript sabe qué campos tiene.',
      files: [JSON_LISTA, app([])],
      active: 'app.ts',
      highlight: [3, 4, 5, 6, 7],
    },
    {
      caption: 'httpResource pide la dirección y guarda la respuesta. <Producto[]> dice que llega una lista de productos.',
      files: [JSON_LISTA, app([], LISTA)],
      active: 'app.ts',
      highlight: [1, 14],
    },
    {
      caption: 'value() es lo que llegó. Se recorre con @for como cualquier lista.',
      files: [JSON_LISTA, app([], LISTA), f('app.html', ...FOR)],
      active: 'app.html',
      preview: LI,
    },
  ],
};

const ESTADOS = [
  '@if (productos.isLoading()) {',
  '  <p>Cargando…</p>',
  '} @else if (productos.error()) {',
  '  <p>No se pudieron cargar los productos</p>',
  '} @else {',
  ...FOR.map(l => '  ' + l),
  '}',
];
const poner = (text: string, valor: number) => ({ kind: 'boton' as const, text, op: 'poner' as const, valor });

export const NG_HTTP_ESTADOS: LiveCodeConfig = {
  title: 'Mientras carga, cuando llega y si falla',
  steps: [
    {
      caption: 'Un pedido tarda y puede fallar. isLoading() es true mientras espera; error() tiene el error si falló.',
      files: [app([], LISTA), f('app.html', ...ESTADOS)],
      active: 'app.html',
      highlight: [0, 1, 2, 3],
      preview: '<p class="%n!==0?cv-oculto%">Cargando…</p><p class="%n!==2?cv-oculto%">No se pudieron cargar los productos</p><div class="%n!==1?cv-oculto%">' + LI + '</div>%controles%',
    },
    {
      caption: 'Tu turno: mira lo que ve el usuario en cada momento.',
      files: [app([], LISTA), f('app.html', ...ESTADOS)],
      active: 'app.html',
      preview: '<p class="%n!==0?cv-oculto%">Cargando…</p><p class="%n!==2?cv-oculto%">No se pudieron cargar los productos</p><div class="%n!==1?cv-oculto%">' + LI + '</div>%controles%',
      controls: [poner('Mientras carga', 0), poner('Cuando llega', 1), poner('Si falla', 2)],
    },
  ],
};

const UNO = ['  id = signal(1);', '  producto = httpResource<Producto>(() => `/productos/${this.id()}.json`);'];
const UNO_HTML = ['<button (click)="id.set(1)">Producto 1</button>', '<button (click)="id.set(2)">Producto 2</button>', '@if (producto.hasValue()) {', '  <h1>{{ producto.value().nombre }}: {{ producto.value().precio }}</h1>', '}'];

export const NG_HTTP_SIGNAL: LiveCodeConfig = {
  title: 'Una dirección que depende de un signal',
  steps: [
    {
      caption: 'La dirección usa id(). Las comillas invertidas `...` dejan meter ${...} dentro del texto.',
      files: [f('public/productos/1.json', '{ "id": 1, "nombre": "Pan", "precio": 2500 }'), app(['signal'], ...UNO)],
      active: 'app.ts',
      highlight: [14, 15],
    },
    {
      caption: 'Cuando id cambia, httpResource vuelve a pedir solo. hasValue() es true cuando ya hay un dato que mostrar.',
      files: [app(['signal'], ...UNO), f('app.html', ...UNO_HTML)],
      active: 'app.html',
      preview: '%controles%<h1 class="%n!==1?cv-oculto%">Pan: 2500</h1><h1 class="%n!==2?cv-oculto%">Leche: 4200</h1>',
      start: 1,
      controls: [poner('Producto 1', 1), poner('Producto 2', 2)],
    },
  ],
};

export const NG_HTTP_404: LiveCodeConfig = {
  title: 'El error de pedir una dirección que no existe',
  steps: [
    {
      caption: 'Se escribió producto.json, sin la s. Ese archivo no existe.',
      files: [app([], "  productos = httpResource<Producto[]>(() => '/producto.json');"), f('app.html', ...ESTADOS)],
      active: 'app.ts',
      highlight: [14],
      preview: '<p>No se pudieron cargar los productos</p>',
    },
    {
      caption: 'La consola (F12) muestra el 404: «no encontrado». Por eso mostrar error() vale la pena.',
      files: [f(CONSOLA, 'Failed to load resource: the server responded with a status of 404 (Not Found)'), app([], "  productos = httpResource<Producto[]>(() => '/producto.json');")],
      active: CONSOLA,
      highlight: [0],
      preview: '<p>No se pudieron cargar los productos</p>',
    },
    {
      caption: 'Con la dirección correcta llegan los datos.',
      files: [app([], LISTA), f('app.html', ...ESTADOS)],
      active: 'app.ts',
      highlight: [14],
      preview: LI,
    },
  ],
};
