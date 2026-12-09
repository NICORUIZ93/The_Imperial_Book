import { CONSOLA, LiveCodeConfig, LiveFile } from './codigo-vivo-model';

// Capítulo 26 de Angular: gestión de estado global. Probado el 8 dic 2026 con Angular 22.3.2,
// @ngrx/store, @ngrx/effects y @ngrx/signals 22.0.1 en la Panadería La Espiga: dos componentes
// con signals propios, el estado subido al padre, un servicio con signals, createAction/props
// (mostradas con el pipe json), el reducer llamado como función, provideStore con selectores y
// selectSignal, un efecto funcional que pide public/productos.json (y el caso de error), SignalStore,
// los tamaños reales de ng build de cada opción y los errores reales: olvidar provideStore (NG0201)
// y mutar el estado (TypeError en development; en producción el contador no cambia). Cada página
// se recorrió con Playwright y los textos de la derecha son los que se vieron.

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });
const sumar = (text: string, paso = 1) => ({ kind: 'boton' as const, text, op: 'sumar' as const, paso });
const reiniciar = (text: string) => ({ kind: 'boton' as const, text, op: 'reiniciar' as const });
const nada = (text: string) => ({ kind: 'boton' as const, text, op: 'nada' as const });
const btn = (text: string) => `<span class="cv-btn-falso">${text}</span>`;
const H1 = '<h1>Panadería La Espiga</h1>';

// ---------- Tema 1: el problema ----------
const ENCABEZADO_PROPIO = f('encabezado.ts',
  "import { Component, signal } from '@angular/core';",
  '',
  '@Component({',
  "  selector: 'app-encabezado',",
  '  template: `<p>Carrito: {{ carrito().length }} productos</p>`,',
  '})',
  'export class Encabezado {',
  '  carrito = signal<string[]>([]);',
  '}',
);
const CATALOGO_PROPIO = f('catalogo.ts',
  "import { Component, signal } from '@angular/core';",
  '',
  '@Component({',
  "  selector: 'app-catalogo',",
  '  template: `',
  "    <button (click)=\"agregar('Pan de bono')\">Pan de bono</button>",
  '    <p>En el catálogo: {{ carrito().length }}</p>',
  '  `,',
  '})',
  'export class Catalogo {',
  '  carrito = signal<string[]>([]);',
  '',
  '  agregar(nombre: string) {',
  '    this.carrito.update(lista => [...lista, nombre]);',
  '  }',
  '}',
);
const APP_PADRE = f('app.ts',
  "import { Component, signal } from '@angular/core';",
  "import { Catalogo } from './catalogo';",
  "import { Encabezado } from './encabezado';",
  '',
  '@Component({',
  "  selector: 'app-root',",
  '  imports: [Encabezado, Catalogo],',
  "  templateUrl: './app.html',",
  '})',
  'export class App {',
  '  carrito = signal<string[]>([]);',
  '',
  '  agregarAlCarrito(nombre: string) {',
  '    this.carrito.update(lista => [...lista, nombre]);',
  '  }',
  '}',
);
const APP_HTML_PADRE = f('app.html',
  '<h1>Panadería La Espiga</h1>',
  '<app-encabezado [cantidad]="carrito().length" />',
  '<app-catalogo (agregar)="agregarAlCarrito($event)" />',
);

export const A26_PROBLEMA: LiveCodeConfig = {
  title: 'El problema del estado compartido',
  steps: [
    {
      caption: 'Encabezado y Catálogo, cada uno con su propio signal carrito (línea 8 y línea 11). Al abrir, los dos dicen 0.',
      files: [ENCABEZADO_PROPIO, CATALOGO_PROPIO],
      active: 'catalogo.ts',
      highlight: [10],
      preview: H1 + '<p>Carrito: 0 productos</p>' + btn('Pan de bono') + '<p>En el catálogo: 0</p>',
    },
    {
      caption: 'Tu turno: toca «Pan de bono». El catálogo cuenta; el encabezado sigue en 0. Son dos carritos distintos.',
      files: [ENCABEZADO_PROPIO, CATALOGO_PROPIO],
      active: 'catalogo.ts',
      highlight: [12, 13],
      preview: H1 + '<p>Carrito: 0 productos</p>%controles%<p>En el catálogo: %n%</p>',
      controls: [sumar('Pan de bono')],
    },
    {
      caption: 'Un arreglo: el carrito sube a App (línea 11), que se lo pasa al encabezado con un input y escucha al catálogo con un output. Tu turno.',
      files: [APP_PADRE, APP_HTML_PADRE],
      active: 'app.ts',
      highlight: [10, 12, 13],
      preview: H1 + '<p>Carrito: %n% productos</p>%controles%',
      controls: [sumar('Pan de bono')],
    },
  ],
};

// ---------- Tema 2: servicio con signals ----------
const SERVICIO = (vaciar: boolean) => f('carrito.service.ts',
  "import { Injectable, computed, signal } from '@angular/core';",
  "import { Producto } from './producto';",
  '',
  "@Injectable({ providedIn: 'root' })",
  'export class CarritoService {',
  '  private readonly items = signal<Producto[]>([]);',
  '  readonly cantidad = computed(() => this.items().length);',
  '  readonly total = computed(() => this.items().reduce((suma, p) => suma + p.precio, 0));',
  '',
  '  agregar(producto: Producto) {',
  '    this.items.update(lista => [...lista, producto]);',
  '  }',
  ...(vaciar ? ['', '  vaciar() {', '    this.items.set([]);', '  }'] : []),
  '}',
);
const ENCABEZADO_SERVICIO = f('encabezado.ts',
  "import { Component, inject } from '@angular/core';",
  "import { CarritoService } from './carrito.service';",
  '',
  '@Component({',
  "  selector: 'app-encabezado',",
  '  template: `<p>Carrito: {{ carrito.cantidad() }} productos · Total: {{ carrito.total() }}</p>`,',
  '})',
  'export class Encabezado {',
  '  carrito = inject(CarritoService);',
  '}',
);
const CATALOGO_SERVICIO = (vaciar: boolean) => f('catalogo.ts',
  "import { Component, inject } from '@angular/core';",
  "import { CarritoService } from './carrito.service';",
  "import { Producto } from './producto';",
  '',
  '@Component({',
  "  selector: 'app-catalogo',",
  '  template: `',
  '    <button (click)="carrito.agregar(pan)">Pan de bono</button>',
  ...(vaciar ? ['    <button (click)="carrito.vaciar()">Vaciar</button>'] : []),
  '  `,',
  '})',
  'export class Catalogo {',
  '  carrito = inject(CarritoService);',
  "  pan: Producto = { id: 1, nombre: 'Pan de bono', precio: 2500 };",
  '}',
);
const CARRITO_N = '<p>Carrito: %n% productos · Total: %n*2500%</p>';

export const A26_SERVICIO: LiveCodeConfig = {
  title: 'Un servicio con signals como store',
  steps: [
    {
      caption: "Un servicio con providedIn: 'root' existe una sola vez. Encabezado y Catálogo lo piden con inject(): comparten el mismo carrito.",
      files: [SERVICIO(false), ENCABEZADO_SERVICIO, CATALOGO_SERVICIO(false)],
      active: 'carrito.service.ts',
      highlight: [3, 5, 6, 7],
      preview: H1 + '<p>Carrito: 0 productos · Total: 0</p>' + btn('Pan de bono'),
    },
    {
      caption: 'Tu turno: toca «Pan de bono». El catálogo llama agregar() y el encabezado se entera solo.',
      files: [SERVICIO(false), ENCABEZADO_SERVICIO, CATALOGO_SERVICIO(false)],
      active: 'catalogo.ts',
      highlight: [7, 12],
      preview: H1 + CARRITO_N + '%controles%',
      controls: [sumar('Pan de bono')],
    },
    {
      caption: 'Nuevo: vaciar() en el servicio (líneas 14 a 16) y un botón «Vaciar» en el catálogo. Tu turno.',
      files: [SERVICIO(true), ENCABEZADO_SERVICIO, CATALOGO_SERVICIO(true)],
      active: 'carrito.service.ts',
      preview: H1 + CARRITO_N + '%controles%',
      controls: [sumar('Pan de bono'), reiniciar('Vaciar')],
    },
  ],
};

// ---------- Tema 3: createAction ----------
const APP_JSON = (importa: string, valor: string) => f('app.ts',
  "import { Component } from '@angular/core';",
  "import { JsonPipe } from '@angular/common';",
  `import { ${importa} } from './carrito/carrito.actions';`,
  '',
  '@Component({',
  "  selector: 'app-root',",
  '  imports: [JsonPipe],',
  "  template: `<pre>{{ accion | json }}</pre>`,",
  '})',
  'export class App {',
  `  accion = ${valor};`,
  '}',
);
const ACCIONES = f('carrito.actions.ts',
  "import { createAction, props } from '@ngrx/store';",
  "import { Producto } from '../producto';",
  '',
  'export const agregarProducto = createAction(',
  "  '[Catálogo] Agregar producto',",
  '  props<{ producto: Producto }>(),',
  ');',
  "export const vaciarCarrito = createAction('[Carrito] Vaciar');",
);
const PAN_JSON = '{\n    "id": 1,\n    "nombre": "Pan de bono",\n    "precio": 2500\n  }';

export const A26_ACCIONES: LiveCodeConfig = {
  title: 'NgRx: createAction y props',
  steps: [
    {
      caption: 'createAction crea una acción con un nombre único. Llamarla, vaciarCarrito(), da un objeto con type. A la derecha, ese objeto con el pipe json.',
      files: [f('carrito.actions.ts',
        "import { createAction } from '@ngrx/store';",
        '',
        "export const vaciarCarrito = createAction('[Carrito] Vaciar');",
      ), APP_JSON('vaciarCarrito', 'vaciarCarrito()')],
      active: 'carrito.actions.ts',
      highlight: [2],
      preview: '<pre>{\n  "type": "[Carrito] Vaciar"\n}</pre>',
    },
    {
      caption: 'Nuevo: agregarProducto con props. Al llamarla le pasas el producto, y el objeto lo trae junto al type.',
      files: [ACCIONES, APP_JSON('agregarProducto', "agregarProducto({ producto: { id: 1, nombre: 'Pan de bono', precio: 2500 } })")],
      active: 'carrito.actions.ts',
      highlight: [3, 4, 5, 6],
      preview: '<pre>{\n  "producto": ' + PAN_JSON + ',\n  "type": "[Catálogo] Agregar producto"\n}</pre>',
    },
  ],
};

// ---------- Tema 4: reducer ----------
const REDUCER = f('carrito.reducer.ts',
  "import { createReducer, on } from '@ngrx/store';",
  "import { Producto } from '../producto';",
  "import { agregarProducto, vaciarCarrito } from './carrito.actions';",
  '',
  'export interface CarritoState {',
  '  items: Producto[];',
  '}',
  '',
  'export const estadoInicial: CarritoState = { items: [] };',
  '',
  'export const carritoReducer = createReducer(',
  '  estadoInicial,',
  '  on(agregarProducto, (state, { producto }) => ({ ...state, items: [...state.items, producto] })),',
  '  on(vaciarCarrito, (state) => ({ ...state, items: [] })),',
  ');',
);
const APP_REDUCER = (vacio: boolean) => f('app.ts',
  "import { Component } from '@angular/core';",
  "import { JsonPipe } from '@angular/common';",
  `import { agregarProducto${vacio ? ', vaciarCarrito' : ''} } from './carrito/carrito.actions';`,
  "import { carritoReducer, estadoInicial } from './carrito/carrito.reducer';",
  '',
  '@Component({',
  "  selector: 'app-root',",
  '  imports: [JsonPipe],',
  "  templateUrl: './app.html',",
  '})',
  'export class App {',
  '  antes = estadoInicial;',
  "  despues = carritoReducer(estadoInicial, agregarProducto({ producto: { id: 1, nombre: 'Pan de bono', precio: 2500 } }));",
  ...(vacio ? ['  vacio = carritoReducer(this.despues, vaciarCarrito());'] : []),
  '}',
);
const VACIO_JSON = '<pre>{\n  "items": []\n}</pre>';
const CON_PAN_JSON = '<pre>{\n  "items": [\n    {\n      "id": 1,\n      "nombre": "Pan de bono",\n      "precio": 2500\n    }\n  ]\n}</pre>';

export const A26_REDUCER: LiveCodeConfig = {
  title: 'NgRx: createReducer y on',
  steps: [
    {
      caption: 'El reducer es una función: recibe el estado y una acción, y devuelve el estado nuevo. Aquí App la llama a mano para ver qué devuelve.',
      files: [REDUCER, APP_REDUCER(false)],
      active: 'carrito.reducer.ts',
      highlight: [10, 11, 12],
      preview: '<p>Antes:</p>' + VACIO_JSON + '<p>Después:</p>' + CON_PAN_JSON,
    },
    {
      caption: 'Antes sigue vacío: el reducer no tocó el estado viejo, devolvió una copia (...state) con la lista nueva.',
      files: [REDUCER, APP_REDUCER(false)],
      active: 'carrito.reducer.ts',
      highlight: [12],
      preview: '<p>Antes:</p>' + VACIO_JSON + '<p>Después:</p>' + CON_PAN_JSON,
    },
    {
      caption: 'Nuevo en app.ts, línea 14: vaciarCarrito sobre el estado con pan. La respuesta de on(vaciarCarrito) es la lista vacía.',
      files: [REDUCER, APP_REDUCER(true)],
      active: 'app.ts',
      highlight: [13],
      preview: '<p>Antes:</p>' + VACIO_JSON + '<p>Después:</p>' + CON_PAN_JSON + '<p>Después de vaciar:</p>' + VACIO_JSON,
    },
  ],
};

// ---------- Tema 5: provideStore, selectores, selectSignal ----------
const SELECTORES = f('carrito.selectors.ts',
  "import { createFeatureSelector, createSelector } from '@ngrx/store';",
  "import { CarritoState } from './carrito.reducer';",
  '',
  "export const selectCarrito = createFeatureSelector<CarritoState>('carrito');",
  'export const selectCantidad = createSelector(selectCarrito, (s) => s.items.length);',
  'export const selectTotal = createSelector(selectCarrito, (s) =>',
  '  s.items.reduce((suma, p) => suma + p.precio, 0),',
  ');',
);
const CONFIG = (store: boolean) => f('app.config.ts',
  "import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';",
  ...(store ? ["import { provideStore } from '@ngrx/store';", "import { carritoReducer } from './carrito/carrito.reducer';"] : []),
  '',
  'export const appConfig: ApplicationConfig = {',
  '  providers: [',
  '    provideBrowserGlobalErrorListeners(),',
  ...(store ? ['    provideStore({ carrito: carritoReducer }),'] : []),
  '  ],',
  '};',
);
const ENCABEZADO_STORE = f('encabezado.ts',
  "import { Component, inject } from '@angular/core';",
  "import { Store } from '@ngrx/store';",
  "import { selectCantidad, selectTotal } from './carrito/carrito.selectors';",
  '',
  '@Component({',
  "  selector: 'app-encabezado',",
  '  template: `<p>Carrito: {{ cantidad() }} productos · Total: {{ total() }}</p>`,',
  '})',
  'export class Encabezado {',
  '  private store = inject(Store);',
  '  cantidad = this.store.selectSignal(selectCantidad);',
  '  total = this.store.selectSignal(selectTotal);',
  '}',
);
const CATALOGO_STORE = f('catalogo.ts',
  "import { Component, inject } from '@angular/core';",
  "import { Store } from '@ngrx/store';",
  "import { agregarProducto } from './carrito/carrito.actions';",
  "import { Producto } from './producto';",
  '',
  '@Component({',
  "  selector: 'app-catalogo',",
  '  template: `<button (click)="agregar(pan)">Pan de bono</button>`,',
  '})',
  'export class Catalogo {',
  '  private store = inject(Store);',
  "  pan: Producto = { id: 1, nombre: 'Pan de bono', precio: 2500 };",
  '',
  '  agregar(producto: Producto) {',
  '    this.store.dispatch(agregarProducto({ producto }));',
  '  }',
  '}',
);

export const A26_STORE: LiveCodeConfig = {
  title: 'NgRx: provideStore, createSelector y selectSignal',
  steps: [
    {
      caption: "provideStore crea el store: la parte 'carrito' la maneja carritoReducer. El encabezado lee con selectSignal y arranca en 0.",
      files: [CONFIG(true), SELECTORES, ENCABEZADO_STORE, CATALOGO_STORE],
      active: 'app.config.ts',
      highlight: [1, 7],
      preview: H1 + '<p>Carrito: 0 productos · Total: 0</p>' + btn('Pan de bono'),
    },
    {
      caption: 'Tu turno: el catálogo hace dispatch (línea 15), el reducer crea el estado nuevo y los selectores le dan al encabezado cantidad y total.',
      files: [CONFIG(true), SELECTORES, ENCABEZADO_STORE, CATALOGO_STORE],
      active: 'catalogo.ts',
      highlight: [14],
      preview: H1 + CARRITO_N + '%controles%',
      controls: [sumar('Pan de bono')],
    },
    {
      caption: 'Sin la línea de provideStore, nadie registró el Store: la página se queda en el título y la consola muestra NG0201.',
      files: [CONFIG(false), f(CONSOLA,
        'ERROR ɵNotFound: NG0201: No provider found for `_Store`. Source: Environment Injector. Find more at https://v22.angular.dev/errors/NG0201',
      )],
      active: CONSOLA,
      highlight: [0],
      preview: H1,
    },
  ],
};

// ---------- Tema 6: Effects ----------
const EFECTO = (url: string) => f('carrito.effects.ts',
  "import { inject } from '@angular/core';",
  "import { HttpClient } from '@angular/common/http';",
  "import { Actions, createEffect, ofType } from '@ngrx/effects';",
  "import { catchError, exhaustMap, map, of } from 'rxjs';",
  "import { Producto } from '../producto';",
  "import { cargarProductos, errorAlCargar, productosCargados } from './carrito.actions';",
  '',
  'export const cargarProductos$ = createEffect(',
  '  (actions$ = inject(Actions), http = inject(HttpClient)) =>',
  '    actions$.pipe(',
  '      ofType(cargarProductos),',
  '      exhaustMap(() =>',
  `        http.get<Producto[]>('${url}').pipe(`,
  '          map((productos) => productosCargados({ productos })),',
  '          catchError(() => of(errorAlCargar())),',
  '        ),',
  '      ),',
  '    ),',
  '  { functional: true },',
  ');',
);
const CONFIG_EFECTOS = f('app.config.ts',
  "import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';",
  "import { provideHttpClient } from '@angular/common/http';",
  "import { provideStore } from '@ngrx/store';",
  "import { provideEffects } from '@ngrx/effects';",
  "import { carritoReducer } from './carrito/carrito.reducer';",
  "import * as carritoEffects from './carrito/carrito.effects';",
  '',
  'export const appConfig: ApplicationConfig = {',
  '  providers: [',
  '    provideBrowserGlobalErrorListeners(),',
  '    provideHttpClient(),',
  '    provideStore({ carrito: carritoReducer }),',
  '    provideEffects(carritoEffects),',
  '  ],',
  '};',
);
const PRODUCTOS_JSON = f('public/productos.json',
  '[',
  '  { "id": 1, "nombre": "Pan de bono", "precio": 2500 },',
  '  { "id": 2, "nombre": "Almojábana", "precio": 2200 },',
  '  { "id": 3, "nombre": "Mantecada", "precio": 3000 }',
  ']',
);
const TRES = btn('Pan de bono') + ' ' + btn('Almojábana') + ' ' + btn('Mantecada');

export const A26_EFFECTS: LiveCodeConfig = {
  title: 'NgRx Effects: createEffect y provideEffects',
  steps: [
    {
      caption: 'Al abrir, el catálogo envía cargarProductos. El efecto la escucha (ofType), pide /productos.json y responde con productosCargados: aparecen los 3 botones.',
      files: [PRODUCTOS_JSON, EFECTO('/productos.json'), CONFIG_EFECTOS],
      active: 'carrito.effects.ts',
      highlight: [10, 12, 13],
      preview: H1 + '<p>Carrito: 0 productos · Total: 0</p>' + TRES,
    },
    {
      caption: 'provideEffects (línea 13) activa los efectos, y provideHttpClient (línea 11) deja hacer la petición. Tu turno: agrega almojábanas.',
      files: [PRODUCTOS_JSON, EFECTO('/productos.json'), CONFIG_EFECTOS],
      active: 'app.config.ts',
      highlight: [10, 12],
      preview: H1 + '<p>Carrito: %n% productos · Total: %n*2200%</p>%controles%',
      controls: [sumar('Almojábana')],
    },
    {
      caption: 'Línea 13: una dirección que no existe. La petición falla, catchError la convierte en errorAlCargar y el reducer guarda el mensaje.',
      files: [PRODUCTOS_JSON, EFECTO('/productos-viejos.json'), CONFIG_EFECTOS],
      active: 'carrito.effects.ts',
      highlight: [12],
      preview: H1 + '<p>Carrito: 0 productos · Total: 0</p><p>No se pudieron cargar los productos.</p>',
    },
  ],
};

// ---------- Tema 7: SignalStore ----------
const SIGNAL_STORE = (completo: boolean) => f('carrito.store.ts',
  ...(completo ? ["import { computed } from '@angular/core';",
    "import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';"]
    : ["import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';"]),
  "import { Producto } from './producto';",
  '',
  'export const CarritoStore = signalStore(',
  "  { providedIn: 'root' },",
  '  withState({ items: [] as Producto[] }),',
  ...(completo ? [
    '  withComputed(({ items }) => ({',
    '    cantidad: computed(() => items().length),',
    '    total: computed(() => items().reduce((suma, p) => suma + p.precio, 0)),',
    '  })),'] : []),
  '  withMethods((store) => ({',
  '    agregar(producto: Producto) {',
  '      patchState(store, (state) => ({ items: [...state.items, producto] }));',
  '    },',
  ...(completo ? ['    vaciar() {', '      patchState(store, { items: [] });', '    },'] : []),
  '  })),',
  ');',
);

export const A26_SIGNAL_STORE: LiveCodeConfig = {
  title: 'NgRx SignalStore: withState, withComputed, withMethods y patchState',
  steps: [
    {
      caption: 'withState crea el signal items; withMethods agrega agregar(), que cambia el estado con patchState. Tu turno.',
      files: [SIGNAL_STORE(false), f('encabezado.ts',
        '@Component({',
        "  selector: 'app-encabezado',",
        '  template: `<p>Carrito: {{ carrito.items().length }} productos</p>`,',
        '})',
        'export class Encabezado {',
        '  carrito = inject(CarritoStore);',
        '}',
      )],
      active: 'carrito.store.ts',
      highlight: [6, 7, 8, 9, 10],
      preview: H1 + '<p>Carrito: %n% productos</p>%controles%',
      controls: [sumar('Pan de bono')],
    },
    {
      caption: 'Nuevo: withComputed con cantidad y total, y el método vaciar(). El encabezado ahora muestra el total. Tu turno.',
      files: [SIGNAL_STORE(true), f('encabezado.ts',
        '@Component({',
        "  selector: 'app-encabezado',",
        '  template: `<p>Carrito: {{ carrito.cantidad() }} productos · Total: {{ carrito.total() }}</p>`,',
        '})',
        'export class Encabezado {',
        '  carrito = inject(CarritoStore);',
        '}',
      )],
      active: 'carrito.store.ts',
      preview: H1 + CARRITO_N + '%controles%',
      controls: [sumar('Pan de bono'), reiniciar('Vaciar')],
    },
  ],
};

// ---------- Tema 8: cuánto pesa cada opción ----------
const total = (raw: string, red: string) =>
  ['Initial chunk files | Names         |  Raw size | Estimated transfer size',
    `main-…js            | main          | ${raw} |                ${red}`,
    '',
    `                    | Initial total | ${raw} |                ${red}`];

export const A26_CUANDO_NGRX: LiveCodeConfig = {
  title: 'Cuánto pesa cada opción',
  steps: [
    {
      caption: 'El carrito con un servicio con signals: Angular y nada más. 103,04 kB.',
      files: [SERVICIO(false)],
      active: 'carrito.service.ts',
      output: { cmd: 'ng build', lines: total('103.04 kB', '30.85 kB') },
    },
    {
      caption: 'El mismo carrito con SignalStore: 2,50 kB más.',
      files: [SIGNAL_STORE(true)],
      active: 'carrito.store.ts',
      output: { cmd: 'ng build', lines: total('105.54 kB', '31.65 kB') },
    },
    {
      caption: 'Con NgRx Store (acciones, reducer y selectores): 23,82 kB más que el servicio.',
      files: [REDUCER],
      active: 'carrito.reducer.ts',
      output: { cmd: 'ng build', lines: total('126.86 kB', '37.71 kB') },
    },
    {
      caption: 'Con NgRx Store, Effects y HttpClient (productos desde el servidor): 164,99 kB. Cada pieza se paga en peso y en archivos.',
      files: [EFECTO('/productos.json')],
      active: 'carrito.effects.ts',
      output: { cmd: 'ng build', lines: total('164.99 kB', '48.09 kB') },
    },
  ],
};

// ---------- Tema 9: mutar el estado ----------
const REDUCER_MALO = f('carrito.reducer.ts',
  'export const carritoReducer = createReducer(',
  '  estadoInicial,',
  '  on(agregarProducto, (state, { producto }) => {',
  '    state.items.push(producto);',
  '    return state;',
  '  }),',
  '  on(vaciarCarrito, (state) => ({ ...state, items: [] })),',
  ');',
);

export const A26_MUTAR: LiveCodeConfig = {
  title: 'El error: cambiar el estado en vez de copiarlo',
  steps: [
    {
      caption: 'Líneas 4 y 5: push sobre la lista que ya existe. Con ng serve (development), NgRx congela el estado: tocar el botón da este error y el carrito no cambia. Tu turno.',
      files: [REDUCER_MALO, f(CONSOLA, 'ERROR TypeError: Cannot add property 0, object is not extensible')],
      active: 'carrito.reducer.ts',
      highlight: [3, 4],
      preview: H1 + '<p>Carrito: 0 productos · Total: 0</p>%controles%',
      controls: [nada('Pan de bono')],
    },
    {
      caption: 'El mismo código con ng build (producción): no sale ningún error, pero el encabezado se queda en 0. Es peor: falla en silencio.',
      files: [REDUCER_MALO],
      active: 'carrito.reducer.ts',
      highlight: [3, 4],
      preview: H1 + '<p>Carrito: 0 productos · Total: 0</p>%controles%',
      controls: [nada('Pan de bono')],
    },
    {
      caption: 'Línea 3: devolver un objeto nuevo con una lista nueva. Tu turno: ahora sí cuenta.',
      files: [f('carrito.reducer.ts',
        'export const carritoReducer = createReducer(',
        '  estadoInicial,',
        '  on(agregarProducto, (state, { producto }) => ({ ...state, items: [...state.items, producto] })),',
        '  on(vaciarCarrito, (state) => ({ ...state, items: [] })),',
        ');',
      )],
      active: 'carrito.reducer.ts',
      highlight: [2],
      preview: H1 + CARRITO_N + '%controles%',
      controls: [sumar('Pan de bono')],
    },
  ],
};
