import { CONSOLA, LiveCodeConfig, LiveFile, TERMINAL } from './codigo-vivo-model';

// Capítulo 26 de Angular: gestión de estado global. Probado el 8 dic 2026 con Angular 22.3.2,
// @ngrx/store, @ngrx/effects y @ngrx/signals 22.0.1: dos componentes con signals propios
// (no se enteran uno del otro), un servicio con signals compartido, NgRx Store con
// createAction/props, createReducer/on, provideStore, createSelector y selectSignal, un
// efecto funcional con HttpClient (public/productos.json hace de servidor), SignalStore con
// withState/withComputed/withMethods/patchState, los tamaños reales de ng build de cada
// opción, y los errores reales: mutar el estado en el reducer (modo desarrollo) y olvidar
// provideStore (NG0201).

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });
const sumar = (text: string) => ({ kind: 'boton' as const, text, op: 'sumar' as const });
const reiniciar = (text: string) => ({ kind: 'boton' as const, text, op: 'reiniciar' as const });

// ---------- Tema 1: el problema ----------
const PROBLEMA = f('app.ts',
  "import { Component, signal } from '@angular/core';",
  '',
  '@Component({',
  "  selector: 'app-encabezado',",
  '  template: `<p>Carrito: {{ carrito().length }} productos</p>`,',
  '})',
  'export class Encabezado {',
  '  carrito = signal<string[]>([]);',
  '}',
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
  '  agregar(nombre: string) {',
  '    this.carrito.update((c) => [...c, nombre]);',
  '  }',
  '}',
);

export const A26_PROBLEMA: LiveCodeConfig = {
  title: 'El problema del estado compartido',
  steps: [
    {
      caption: 'El encabezado muestra cuántos productos hay en el carrito. Tiene su propio signal.',
      files: [PROBLEMA],
      active: 'app.ts',
      highlight: [4, 7],
    },
    {
      caption: 'El catálogo, más abajo, tiene el botón de agregar… y otro signal carrito, distinto.',
      files: [PROBLEMA],
      active: 'app.ts',
      highlight: [13, 18, 20],
    },
    {
      caption: 'Tu turno: agrega pan. El catálogo cuenta, pero el encabezado sigue en 0: cada componente tiene su propia copia.',
      files: [PROBLEMA],
      active: 'app.ts',
      preview: '<p>Carrito: 0 productos</p><p>%controles%</p><p>En el catálogo: %n%</p>',
      controls: [sumar('Pan de bono')],
    },
  ],
};

// ---------- Tema 2: servicio con signals ----------
const SERVICIO = f('carrito.service.ts',
  "import { Injectable, computed, signal } from '@angular/core';",
  '',
  "@Injectable({ providedIn: 'root' })",
  'export class CarritoService {',
  '  private readonly items = signal<string[]>([]);',
  '  readonly cantidad = computed(() => this.items().length);',
  '',
  '  agregar(nombre: string) {',
  '    this.items.update((c) => [...c, nombre]);',
  '  }',
  '}',
);
const CON_SERVICIO = f('app.ts',
  "import { Component, inject } from '@angular/core';",
  "import { CarritoService } from './carrito.service';",
  '',
  '@Component({',
  "  selector: 'app-encabezado',",
  '  template: `<p>Carrito: {{ carrito.cantidad() }} productos</p>`,',
  '})',
  'export class Encabezado {',
  '  carrito = inject(CarritoService);',
  '}',
  '',
  '@Component({',
  "  selector: 'app-catalogo',",
  '  template: `',
  "    <button (click)=\"carrito.agregar('Pan de bono')\">Pan de bono</button>",
  '    <p>En el catálogo: {{ carrito.cantidad() }}</p>',
  '  `,',
  '})',
  'export class Catalogo {',
  '  carrito = inject(CarritoService);',
  '}',
);

export const A26_SERVICIO: LiveCodeConfig = {
  title: 'Un servicio con signals como store',
  steps: [
    {
      caption: "Un servicio con providedIn: 'root' existe una sola vez en toda la aplicación. Ahí vive el carrito.",
      files: [SERVICIO],
      active: 'carrito.service.ts',
      highlight: [2, 4, 5],
    },
    {
      caption: 'items es private: solo el servicio la cambia, con agregar(). Afuera se lee cantidad.',
      files: [SERVICIO],
      active: 'carrito.service.ts',
      highlight: [4, 7, 8],
    },
    {
      caption: 'Los dos componentes piden el mismo servicio con inject(): comparten un solo carrito.',
      files: [SERVICIO, CON_SERVICIO],
      active: 'app.ts',
      highlight: [8, 19],
    },
    {
      caption: 'Tu turno: ahora el encabezado y el catálogo siempre dicen lo mismo.',
      files: [SERVICIO, CON_SERVICIO],
      active: 'app.ts',
      preview: '<p>Carrito: %n% productos</p><p>%controles%</p><p>En el catálogo: %n%</p>',
      controls: [sumar('Pan de bono')],
    },
  ],
};

// ---------- NgRx Store ----------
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

export const A26_ACCIONES: LiveCodeConfig = {
  title: 'NgRx: createAction y props',
  steps: [
    {
      caption: 'Una acción es un aviso de algo que pasó. createAction le pone un nombre único: [de dónde] qué pasó.',
      files: [f('carrito.actions.ts',
        "import { createAction } from '@ngrx/store';",
        '',
        "export const vaciarCarrito = createAction('[Carrito] Vaciar');",
      )],
      active: 'carrito.actions.ts',
      highlight: [2],
    },
    {
      caption: 'Si el aviso necesita datos, props dice cuáles: aquí, el producto que se agregó.',
      files: [ACCIONES],
      active: 'carrito.actions.ts',
      highlight: [3, 4, 5, 6],
    },
    {
      caption: 'Llamar la acción crea un objeto simple con los datos y type. Con console.log(agregarProducto({ producto: … })) la consola lo muestra así:',
      files: [ACCIONES, f(CONSOLA,
        "{producto: {…}, type: '[Catálogo] Agregar producto'}",
      )],
      active: CONSOLA,
      highlight: [0],
    },
  ],
};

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

export const A26_REDUCER: LiveCodeConfig = {
  title: 'NgRx: createReducer y on',
  steps: [
    {
      caption: 'El estado es un objeto con todo lo del carrito. Empieza vacío.',
      files: [REDUCER],
      active: 'carrito.reducer.ts',
      highlight: [4, 5, 6, 8],
    },
    {
      caption: 'createReducer recibe el estado inicial y una lista de on(acción, función).',
      files: [REDUCER],
      active: 'carrito.reducer.ts',
      highlight: [10, 11],
    },
    {
      caption: 'Cada función recibe el estado viejo y devuelve uno nuevo. Nunca cambia el viejo: copia con ... y agrega.',
      files: [REDUCER],
      active: 'carrito.reducer.ts',
      highlight: [12],
    },
    {
      caption: 'vaciarCarrito devuelve una copia con la lista vacía.',
      files: [REDUCER],
      active: 'carrito.reducer.ts',
      highlight: [13],
    },
  ],
};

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
const CONFIG_STORE = f('app.config.ts',
  "import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';",
  "import { provideStore } from '@ngrx/store';",
  "import { carritoReducer } from './carrito/carrito.reducer';",
  '',
  'export const appConfig: ApplicationConfig = {',
  '  providers: [',
  '    provideBrowserGlobalErrorListeners(),',
  '    provideStore({ carrito: carritoReducer }),',
  '  ],',
  '};',
);
const COMPONENTES_STORE = f('app.ts',
  "import { Component, inject } from '@angular/core';",
  "import { Store } from '@ngrx/store';",
  "import { agregarProducto } from './carrito/carrito.actions';",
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
  '',
  '@Component({',
  "  selector: 'app-catalogo',",
  '  template: `<button (click)="agregar()">Pan de bono</button>`,',
  '})',
  'export class Catalogo {',
  '  private store = inject(Store);',
  '  agregar() {',
  "    this.store.dispatch(agregarProducto({ producto: { id: 1, nombre: 'Pan de bono', precio: 2500 } }));",
  '  }',
  '}',
);

export const A26_STORE: LiveCodeConfig = {
  title: 'NgRx: provideStore, createSelector y selectSignal',
  steps: [
    {
      caption: "provideStore registra el store y le dice qué reducer maneja cada parte: la parte 'carrito' la maneja carritoReducer.",
      files: [CONFIG_STORE],
      active: 'app.config.ts',
      highlight: [1, 7],
    },
    {
      caption: "Un selector saca un dato del estado. createFeatureSelector toma la parte 'carrito'; createSelector calcula a partir de ella.",
      files: [CONFIG_STORE, SELECTORES],
      active: 'carrito.selectors.ts',
      highlight: [3, 4, 5],
    },
    {
      caption: 'selectSignal convierte el selector en un signal. dispatch envía la acción al store.',
      files: [CONFIG_STORE, SELECTORES, COMPONENTES_STORE],
      active: 'app.ts',
      highlight: [11, 12, 22],
    },
    {
      caption: 'Tu turno: el catálogo envía la acción, el reducer crea el estado nuevo y el encabezado se entera solo.',
      files: [CONFIG_STORE, SELECTORES, COMPONENTES_STORE],
      active: 'app.ts',
      preview: '<p>Carrito: %n% productos · Total: %n*2500%</p>%controles%',
      controls: [sumar('Pan de bono')],
    },
  ],
};

const EFECTO = f('carrito.effects.ts',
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
  "        http.get<Producto[]>('/productos.json').pipe(",
  '          map((productos) => productosCargados({ productos })),',
  '          catchError(() => of(errorAlCargar())),',
  '        ),',
  '      ),',
  '    ),',
  '  { functional: true },',
  ');',
);
const ACCIONES_API = f('carrito.actions.ts',
  "export const cargarProductos = createAction('[Catálogo] Cargar productos');",
  'export const productosCargados = createAction(',
  "  '[API Productos] Productos cargados',",
  '  props<{ productos: Producto[] }>(),',
  ');',
  "export const errorAlCargar = createAction('[API Productos] Error al cargar');",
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
const LISTA = '<span class="cv-btn-falso">Pan de bono (2500)</span> <span class="cv-btn-falso">Almojábana (2200)</span> <span class="cv-btn-falso">Mantecada (3000)</span>';

export const A26_EFFECTS: LiveCodeConfig = {
  title: 'NgRx Effects: createEffect y provideEffects',
  steps: [
    {
      caption: 'Un reducer no puede esperar a un servidor. Para eso hay tres acciones: pedir, llegó y falló.',
      files: [ACCIONES_API],
      active: 'carrito.actions.ts',
    },
    {
      caption: 'Un efecto escucha acciones (ofType). Cuando llega cargarProductos, hace la petición HTTP.',
      files: [ACCIONES_API, EFECTO],
      active: 'carrito.effects.ts',
      highlight: [7, 8, 10, 12],
    },
    {
      caption: 'Lo que responde el servidor se convierte en otra acción: productosCargados si salió bien, errorAlCargar si falló.',
      files: [ACCIONES_API, EFECTO],
      active: 'carrito.effects.ts',
      highlight: [13, 14],
    },
    {
      caption: 'provideEffects activa los efectos (y el efecto necesita provideHttpClient para pedir datos).',
      files: [ACCIONES_API, EFECTO, CONFIG_EFECTOS],
      active: 'app.config.ts',
      highlight: [3, 5, 10, 12],
    },
    {
      caption: 'Al abrir, el catálogo envía cargarProductos; el efecto pide public/productos.json y el reducer guarda la lista.',
      files: [ACCIONES_API, EFECTO, CONFIG_EFECTOS, f(CONSOLA,
        'ACCION [Catálogo] Cargar productos',
        'ACCION [API Productos] Productos cargados',
      )],
      active: CONSOLA,
      preview: '<h1>Panadería La Espiga</h1><p>Carrito: 0 productos · Total: 0</p>' + LISTA,
    },
  ],
};

// ---------- SignalStore ----------
const SIGNAL_STORE = (...cuerpo: string[]) => f('carrito.store.ts',
  "import { computed } from '@angular/core';",
  "import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';",
  "import { Producto } from './producto';",
  '',
  'export const CarritoStore = signalStore(',
  "  { providedIn: 'root' },",
  '  withState({ items: [] as Producto[] }),',
  ...cuerpo,
  ');',
);
const COMPUTED = [
  '  withComputed(({ items }) => ({',
  '    cantidad: computed(() => items().length),',
  '    total: computed(() => items().reduce((suma, p) => suma + p.precio, 0)),',
  '  })),',
];
const METODOS = [
  '  withMethods((store) => ({',
  '    agregar(producto: Producto) {',
  '      patchState(store, (state) => ({ items: [...state.items, producto] }));',
  '    },',
  '    vaciar() {',
  '      patchState(store, { items: [] });',
  '    },',
  '  })),',
];
const USO_SIGNAL_STORE = f('app.ts',
  "import { Component, inject } from '@angular/core';",
  "import { CarritoStore } from './carrito.store';",
  '',
  '@Component({',
  "  selector: 'app-encabezado',",
  '  template: `<p>Carrito: {{ carrito.cantidad() }} productos · Total: {{ carrito.total() }}</p>`,',
  '})',
  'export class Encabezado {',
  '  carrito = inject(CarritoStore);',
  '}',
  '',
  '@Component({',
  "  selector: 'app-catalogo',",
  '  template: `',
  "    <button (click)=\"carrito.agregar({ id: 1, nombre: 'Pan de bono', precio: 2500 })\">Pan de bono</button>",
  '    <button (click)="carrito.vaciar()">Vaciar</button>',
  '  `,',
  '})',
  'export class Catalogo {',
  '  carrito = inject(CarritoStore);',
  '}',
);

export const A26_SIGNAL_STORE: LiveCodeConfig = {
  title: 'NgRx SignalStore: withState, withComputed, withMethods y patchState',
  steps: [
    {
      caption: 'signalStore arma un servicio por piezas. withState pone el estado: cada campo se vuelve un signal.',
      files: [SIGNAL_STORE()],
      active: 'carrito.store.ts',
      highlight: [4, 5, 6],
    },
    {
      caption: 'withComputed agrega valores calculados a partir del estado.',
      files: [SIGNAL_STORE(...COMPUTED)],
      active: 'carrito.store.ts',
    },
    {
      caption: 'withMethods agrega las acciones. patchState cambia solo los campos que le das.',
      files: [SIGNAL_STORE(...COMPUTED, ...METODOS)],
      active: 'carrito.store.ts',
    },
    {
      caption: 'Tu turno: se usa con inject(), como cualquier servicio. Sin acciones ni reducers aparte.',
      files: [SIGNAL_STORE(...COMPUTED, ...METODOS), USO_SIGNAL_STORE],
      active: 'app.ts',
      preview: '<p>Carrito: %n% productos · Total: %n*2500%</p>%controles%',
      controls: [sumar('Pan de bono'), reiniciar('Vaciar')],
    },
  ],
};

export const A26_CUANDO_NGRX: LiveCodeConfig = {
  title: 'Cuánto pesa cada opción',
  steps: [
    {
      caption: 'El mismo carrito con un servicio con signals: Angular y nada más.',
      files: [f(TERMINAL, '$ ng build', '                    | Initial total | 196.34 kB |                53.52 kB')],
      active: TERMINAL,
      highlight: [1],
    },
    {
      caption: 'Con SignalStore: 2,31 kB más.',
      files: [f(TERMINAL, '$ ng build', '                    | Initial total | 198.65 kB |                54.19 kB')],
      active: TERMINAL,
      highlight: [1],
    },
    {
      caption: 'Con NgRx Store (acciones, reducer y selectores): 26,66 kB más que el servicio.',
      files: [f(TERMINAL, '$ ng build', '                    | Initial total | 223.00 kB |                61.13 kB')],
      active: TERMINAL,
      highlight: [1],
    },
    {
      caption: 'Con NgRx Store, Effects y HttpClient: 249,06 kB. Cada pieza se paga en peso y en archivos para escribir.',
      files: [f(TERMINAL, '$ ng build', '                    | Initial total | 249.06 kB |                68.00 kB')],
      active: TERMINAL,
      highlight: [1],
    },
  ],
};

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
      caption: 'Parece más fácil: push agrega el producto a la lista que ya existe y se devuelve el mismo estado.',
      files: [REDUCER_MALO],
      active: 'carrito.reducer.ts',
      highlight: [3, 4],
    },
    {
      caption: 'Con ng serve (modo desarrollo), NgRx congela el estado. Al tocar «Pan de bono» la consola dice esto:',
      files: [REDUCER_MALO, f(CONSOLA,
        'ERROR TypeError: Cannot add property 0, object is not extensible',
        '    at Array.push (<anonymous>)',
      )],
      active: CONSOLA,
      highlight: [0],
      preview: '<p>Carrito: 0 productos · Total: 0</p><span class="cv-btn-falso">Pan de bono</span>',
    },
    {
      caption: 'Dice: «no se puede agregar el elemento 0, el objeto no se puede ampliar». En producción no hay error: el contador se queda en 0 sin avisar.',
      files: [REDUCER_MALO],
      active: 'carrito.reducer.ts',
      highlight: [3],
      preview: '<p>Carrito: 0 productos · Total: 0</p><span class="cv-btn-falso">Pan de bono</span>',
    },
    {
      caption: 'Se arregla devolviendo un objeto nuevo con una lista nueva.',
      files: [f('carrito.reducer.ts',
        'export const carritoReducer = createReducer(',
        '  estadoInicial,',
        '  on(agregarProducto, (state, { producto }) => ({ ...state, items: [...state.items, producto] })),',
        '  on(vaciarCarrito, (state) => ({ ...state, items: [] })),',
        ');',
      )],
      active: 'carrito.reducer.ts',
      highlight: [2],
      preview: '<p>Carrito: %n% productos · Total: %n*2500%</p>%controles%',
      controls: [sumar('Pan de bono')],
    },
  ],
};
