import { CONSOLA, LiveCodeConfig, LiveFile, TERMINAL } from './codigo-vivo-model';

// Capítulo 27 de Angular: arquitectura por features. Probado el 8 dic 2026 con Angular CLI 22.3.0
// (Angular 22.3.2) en la Panadería La Espiga organizada en core/, shared/ y features/:
// rutas por feature con loadChildren (salida real de ng build), alias en tsconfig (paths, sin
// baseUrl) con el error real cuando faltan, una feature que importa otra (cambia la salida de
// ng build), un import circular entre shared y features (ng build no avisa; el error sale en
// la consola) y dos servicios que se inyectan entre sí (NG0200, mensaje real).

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });
const poner = (text: string, valor: number) => ({ kind: 'boton' as const, text, op: 'poner' as const, valor });

const ARBOL = f(TERMINAL,
  '$ find src/app -type f | sort',
  'src/app/app.config.ts',
  'src/app/app.routes.ts',
  'src/app/app.ts',
  'src/app/core/carrito.service.ts',
  'src/app/core/encabezado.ts',
  'src/app/features/catalogo/catalogo.routes.ts',
  'src/app/features/catalogo/lista-productos.ts',
  'src/app/features/pedido/pedido.routes.ts',
  'src/app/features/pedido/resumen-pedido.ts',
  'src/app/shared/precio-pipe.ts',
  'src/app/shared/producto.ts',
  'src/app/shared/tarjeta-producto.ts',
);

export const A27_CARPETAS: LiveCodeConfig = {
  title: 'Las carpetas core, shared y features',
  steps: [
    {
      caption: 'La panadería ordenada en tres carpetas dentro de src/app, más los tres archivos de siempre.',
      files: [ARBOL],
      active: TERMINAL,
      highlight: [1, 2, 3],
    },
    {
      caption: 'core/: lo que existe una sola vez en toda la aplicación, como el servicio del carrito y el encabezado.',
      files: [ARBOL],
      active: TERMINAL,
      highlight: [4, 5],
    },
    {
      caption: 'features/: una carpeta por cada parte del negocio (catálogo, pedido), con sus pantallas y sus rutas.',
      files: [ARBOL],
      active: TERMINAL,
      highlight: [6, 7, 8, 9],
    },
    {
      caption: 'shared/: piezas que usan varias features: la tarjeta de producto, el pipe de precio y la interfaz Producto.',
      files: [ARBOL],
      active: TERMINAL,
      highlight: [10, 11, 12],
    },
  ],
};

const SERVICIO = f('core/carrito.service.ts',
  "import { Injectable, computed, signal } from '@angular/core';",
  "import { Producto } from '@shared/producto';",
  '',
  "@Injectable({ providedIn: 'root' })",
  'export class CarritoService {',
  '  private readonly items = signal<Producto[]>([]);',
  '  readonly cantidad = computed(() => this.items().length);',
  '',
  '  agregar(producto: Producto) {',
  '    this.items.update((c) => [...c, producto]);',
  '  }',
  '}',
);
const TARJETA = f('shared/tarjeta-producto.ts',
  "import { Component, input, output } from '@angular/core';",
  "import { Producto } from './producto';",
  "import { PrecioPipe } from './precio-pipe';",
  '',
  '@Component({',
  "  selector: 'app-tarjeta-producto',",
  '  imports: [PrecioPipe],',
  '  template: `',
  '    <p>{{ producto().nombre }}: {{ producto().precio | precio }}</p>',
  '    <button (click)="agregar.emit(producto())">Agregar</button>',
  '  `,',
  '})',
  'export class TarjetaProducto {',
  '  producto = input.required<Producto>();',
  '  agregar = output<Producto>();',
  '}',
);
const LISTA = f('features/catalogo/lista-productos.ts',
  "import { Component, inject } from '@angular/core';",
  "import { CarritoService } from '@core/carrito.service';",
  "import { Producto } from '@shared/producto';",
  "import { TarjetaProducto } from '@shared/tarjeta-producto';",
  '',
  '@Component({',
  "  selector: 'app-lista-productos',",
  '  imports: [TarjetaProducto],',
  '  template: `',
  '    @for (p of productos; track p.id) {',
  '      <app-tarjeta-producto [producto]="p" (agregar)="carrito.agregar($event)" />',
  '    }',
  '  `,',
  '})',
  'export class ListaProductos {',
  '  carrito = inject(CarritoService);',
  '  productos: Producto[] = [',
  "    { id: 1, nombre: 'Pan de bono', precio: 2500 },",
  "    { id: 2, nombre: 'Almojábana', precio: 2200 },",
  "    { id: 3, nombre: 'Mantecada', precio: 3000 },",
  '  ];',
  '}',
);
const PAGINA_CATALOGO = '<h1>Panadería La Espiga</h1><p><a>Catálogo</a> | <a>Pedido (%n%)</a></p>'
  + '<p>Pan de bono: $ 2.500</p>%controles%<p>Almojábana: $ 2.200</p><span class="cv-btn-falso">Agregar</span><p>Mantecada: $ 3.000</p><span class="cv-btn-falso">Agregar</span>';

export const A27_QUE_VA: LiveCodeConfig = {
  title: 'Qué va en cada carpeta',
  steps: [
    {
      caption: "core: el carrito es un servicio con providedIn: 'root'. Hay uno solo y lo usan todas las features.",
      files: [SERVICIO],
      active: 'core/carrito.service.ts',
      highlight: [3, 4],
    },
    {
      caption: 'shared: la tarjeta no sabe de carritos ni de rutas. Recibe un producto y avisa cuando lo agregan. Por eso sirve en cualquier lado.',
      files: [SERVICIO, TARJETA],
      active: 'shared/tarjeta-producto.ts',
      highlight: [13, 14],
    },
    {
      caption: 'features/catalogo: la pantalla junta las piezas: la lista de productos, la tarjeta de shared y el carrito de core.',
      files: [SERVICIO, TARJETA, LISTA],
      active: 'features/catalogo/lista-productos.ts',
      highlight: [1, 3, 10],
    },
    {
      caption: 'Tu turno: agrega el Pan de bono. La tarjeta avisa, la lista llama al carrito y el encabezado (de core) cuenta.',
      files: [SERVICIO, TARJETA, LISTA],
      active: 'features/catalogo/lista-productos.ts',
      preview: PAGINA_CATALOGO,
      controls: [{ kind: 'boton', text: 'Agregar', op: 'sumar' }],
    },
  ],
};

const RUTAS_FEATURE = f('features/catalogo/catalogo.routes.ts',
  "import { Routes } from '@angular/router';",
  "import { ListaProductos } from './lista-productos';",
  '',
  'export const CATALOGO_ROUTES: Routes = [',
  "  { path: '', component: ListaProductos },",
  '];',
);
const RUTAS_APP = f('app.routes.ts',
  "import { Routes } from '@angular/router';",
  '',
  'export const routes: Routes = [',
  "  { path: '', redirectTo: 'catalogo', pathMatch: 'full' },",
  '  {',
  "    path: 'catalogo',",
  "    loadChildren: () => import('./features/catalogo/catalogo.routes').then((m) => m.CATALOGO_ROUTES),",
  '  },',
  '  {',
  "    path: 'pedido',",
  "    loadChildren: () => import('./features/pedido/pedido.routes').then((m) => m.PEDIDO_ROUTES),",
  '  },',
  '];',
);
const BUILD_FEATURES = f(TERMINAL,
  '$ ng build',
  'Initial chunk files | Names           |  Raw size | Estimated transfer size',
  'chunk-53OW5WF7.js   | -               | 122.71 kB |                36.83 kB',
  'main-LCXLYCLX.js    | main            |  95.69 kB |                24.30 kB',
  'styles-5INURTSO.css | styles          |   0 bytes |                 0 bytes',
  '                    | Initial total   | 218.40 kB |                61.12 kB',
  '',
  'Lazy chunk files    | Names           |  Raw size | Estimated transfer size',
  'chunk-2GANGT2M.js   | catalogo-routes |   1.62 kB |               735 bytes',
  'chunk-SJITD5L2.js   | pedido-routes   | 464 bytes |               464 bytes',
);

export const A27_LOAD_CHILDREN: LiveCodeConfig = {
  title: 'Rutas por feature con loadChildren',
  steps: [
    {
      caption: 'Cada feature tiene su propio archivo de rutas. Aquí la ruta vacía es la lista: /catalogo.',
      files: [RUTAS_FEATURE],
      active: 'features/catalogo/catalogo.routes.ts',
      highlight: [3, 4],
    },
    {
      caption: 'app.routes.ts ya no conoce las pantallas: con loadChildren entrega a cada feature su pedazo de URL.',
      files: [RUTAS_FEATURE, RUTAS_APP],
      active: 'app.routes.ts',
      highlight: [6, 10],
    },
    {
      caption: 'ng build separa cada feature en su propio archivo perezoso: catalogo-routes y pedido-routes.',
      files: [RUTAS_FEATURE, RUTAS_APP, BUILD_FEATURES],
      active: TERMINAL,
      highlight: [8, 9],
    },
    {
      caption: 'Tu turno: cada ruta descarga solo el código de su feature la primera vez que entras.',
      files: [RUTAS_FEATURE, RUTAS_APP],
      active: 'app.routes.ts',
      preview: '%controles%<div class="%n!==0?cv-oculto%"><p>Pan de bono: $ 2.500</p><p>Almojábana: $ 2.200</p><p>Mantecada: $ 3.000</p><p><small>Descargó chunk-2GANGT2M.js (catalogo-routes)</small></p></div>'
        + '<div class="%n!==1?cv-oculto%"><h2>Tu pedido</h2><p>Llevas 0 productos.</p><p><small>Descargó chunk-SJITD5L2.js (pedido-routes)</small></p></div>',
      urls: ['/catalogo', '/pedido'],
      controls: [poner('Catálogo', 0), poner('Pedido', 1)],
    },
  ],
};

export const A27_REGLAS: LiveCodeConfig = {
  title: 'Reglas de importación entre carpetas',
  steps: [
    {
      caption: 'La regla: features importa de core y de shared. Una feature no importa otra, y shared no importa features.',
      files: [LISTA],
      active: 'features/catalogo/lista-productos.ts',
      highlight: [1, 2, 3],
    },
    {
      caption: 'Rompamos la regla: la pantalla del pedido usa la lista del catálogo.',
      files: [f('features/pedido/resumen-pedido.ts',
        "import { Component, inject } from '@angular/core';",
        "import { CarritoService } from '@core/carrito.service';",
        "import { ListaProductos } from '@features/catalogo/lista-productos';",
        '',
        '@Component({',
        "  selector: 'app-resumen-pedido',",
        '  imports: [ListaProductos],',
        '  template: `<h2>Tu pedido</h2><p>Llevas {{ carrito.cantidad() }} productos.</p><app-lista-productos />`,',
        '})',
        'export class ResumenPedido {',
        '  carrito = inject(CarritoService);',
        '}',
      )],
      active: 'features/pedido/resumen-pedido.ts',
      highlight: [2, 6],
    },
    {
      caption: 'Compila, pero ng build cambia: catalogo-routes quedó en 126 bytes y apareció un trozo sin nombre que comparten las dos. Ya no son independientes.',
      files: [f(TERMINAL,
        '$ ng build',
        'Lazy chunk files    | Names           |  Raw size | Estimated transfer size',
        'chunk-DcF-rRtA.js   | -               |   1.57 kB |               720 bytes',
        'chunk-BDcK0zuJ.js   | pedido-routes   | 548 bytes |               548 bytes',
        'chunk-BMXUUQKF.js   | catalogo-routes | 126 bytes |               126 bytes',
      )],
      active: TERMINAL,
      highlight: [2, 4],
    },
    {
      caption: 'Revisar la regla es una búsqueda: dentro de la feature pedido no debería aparecer ningún @features/. Aquí aparece uno.',
      files: [f(TERMINAL,
        '$ grep -rn "@features/" src/app/features/pedido',
        "src/app/features/pedido/resumen-pedido.ts:3:import { ListaProductos } from '@features/catalogo/lista-productos';",
      )],
      active: TERMINAL,
      highlight: [1],
    },
  ],
};

const TSCONFIG = (conPaths: boolean) => f('tsconfig.json',
  '{',
  '  "compilerOptions": {',
  '    "target": "ES2022",',
  conPaths ? '    "module": "preserve",' : '    "module": "preserve"',
  ...(conPaths ? [
    '    "paths": {',
    '      "@core/*": ["./src/app/core/*"],',
    '      "@shared/*": ["./src/app/shared/*"],',
    '      "@features/*": ["./src/app/features/*"]',
    '    }',
  ] : []),
  '  }',
  '}',
);

export const A27_PATHS: LiveCodeConfig = {
  title: 'Alias de rutas en tsconfig (paths)',
  steps: [
    {
      caption: "Sin alias, desde features/catalogo se escribe '../../core/carrito.service': hay que contar carpetas. Con alias: '@core/carrito.service'.",
      files: [LISTA],
      active: 'features/catalogo/lista-productos.ts',
      highlight: [1, 2, 3],
    },
    {
      caption: 'Pero si el alias no está configurado, ng build no encuentra el archivo:',
      files: [TSCONFIG(false), f(TERMINAL,
        '$ ng build',
        'Application bundle generation failed.',
        '✘ [ERROR] Could not resolve "@core/carrito.service"',
        '    src/app/features/catalogo/lista-productos.ts:2:31:',
        "      2 │ import { CarritoService } from '@core/carrito.service';",
      )],
      active: TERMINAL,
      highlight: [2],
    },
    {
      caption: 'paths, dentro de compilerOptions, dice a qué carpeta apunta cada alias. El * es «el resto del camino».',
      files: [TSCONFIG(true)],
      active: 'tsconfig.json',
      highlight: [4, 5, 6, 7, 8],
    },
    {
      caption: 'Con el alias configurado, ng build termina bien.',
      files: [TSCONFIG(true), BUILD_FEATURES],
      active: TERMINAL,
      highlight: [5],
    },
  ],
};

export const A27_CIRCULAR: LiveCodeConfig = {
  title: 'Dependencias circulares',
  steps: [
    {
      caption: 'Dos servicios de core se piden uno al otro: el carrito necesita el pedido y el pedido necesita el carrito.',
      files: [
        f('core/carrito.service.ts',
          "import { Injectable, computed, inject, signal } from '@angular/core';",
          "import { PedidoService } from './pedido.service';",
          '',
          "@Injectable({ providedIn: 'root' })",
          'export class CarritoService {',
          '  private pedido = inject(PedidoService);',
          '  // …',
          '}',
        ),
        f('core/pedido.service.ts',
          "import { Injectable, inject } from '@angular/core';",
          "import { CarritoService } from './carrito.service';",
          '',
          "@Injectable({ providedIn: 'root' })",
          'export class PedidoService {',
          '  private carrito = inject(CarritoService);',
          '}',
        ),
      ],
      active: 'core/pedido.service.ts',
      highlight: [5],
    },
    {
      caption: 'ng build termina sin ningún aviso. El problema sale al abrir la página: queda en blanco y la consola dice esto.',
      files: [f(CONSOLA,
        'ERROR RuntimeError: NG0200: Circular dependency detected for `_CarritoService`. Source: Environment Injector. Path: _CarritoService -> _PedidoService -> _CarritoService. Find more at https://v22.angular.dev/errors/NG0200',
      )],
      active: CONSOLA,
      highlight: [0],
      preview: '<p></p>',
    },
    {
      caption: 'Path muestra el círculo: Carrito pide Pedido, que pide Carrito. Se arregla sacando lo común a un tercer servicio que no pida a ninguno de los dos.',
      files: [f(CONSOLA, 'Path: _CarritoService -> _PedidoService -> _CarritoService.')],
      active: CONSOLA,
      highlight: [0],
    },
    {
      caption: 'Un import circular entre archivos (shared importa una feature que importa shared) tampoco da aviso en ng build. En la consola sale un error que no lo menciona:',
      files: [f(CONSOLA,
        "ERROR TypeError: Cannot read properties of undefined (reading 'name')",
      )],
      active: CONSOLA,
      highlight: [0],
    },
  ],
};

const MONOLITO = f('features/catalogo/lista-productos.ts',
  '@Component({',
  "  selector: 'app-lista-productos',",
  '  template: `',
  '    @for (p of productos; track p.id) {',
  '      <p>{{ p.nombre }}: {{ formatear(p.precio) }}</p>',
  '      <button (click)="carrito.agregar(p)">Agregar</button>',
  '    }',
  '  `,',
  '})',
  'export class ListaProductos {',
  '  carrito = inject(CarritoService);',
  '  productos: Producto[] = [ /* … */ ];',
  '',
  '  formatear(valor: number): string {',
  "    return '$ ' + valor.toLocaleString('es-CO');",
  '  }',
  '}',
);
const PIPE = f('shared/precio-pipe.ts',
  "import { Pipe, PipeTransform } from '@angular/core';",
  '',
  "@Pipe({ name: 'precio' })",
  'export class PrecioPipe implements PipeTransform {',
  '  transform(valor: number): string {',
  "    return '$ ' + valor.toLocaleString('es-CO');",
  '  }',
  '}',
);
const PAGINA = '<p>Pan de bono: $ 2.500</p><span class="cv-btn-falso">Agregar</span><p>Almojábana: $ 2.200</p><span class="cv-btn-falso">Agregar</span><p>Mantecada: $ 3.000</p><span class="cv-btn-falso">Agregar</span>';

export const A27_RESPONSABILIDAD: LiveCodeConfig = {
  title: 'Un componente, una responsabilidad',
  steps: [
    {
      caption: 'Esta lista hace tres trabajos: tener los productos, dibujar cada tarjeta y dar formato al precio.',
      files: [MONOLITO],
      active: 'features/catalogo/lista-productos.ts',
      highlight: [4, 5, 11, 13, 14],
      preview: PAGINA,
    },
    {
      caption: 'Dar formato al precio es un trabajo propio y lo necesitan otras pantallas: se vuelve un pipe en shared.',
      files: [MONOLITO, PIPE],
      active: 'shared/precio-pipe.ts',
    },
    {
      caption: 'Dibujar una tarjeta también: TarjetaProducto, en shared, recibe el producto con input y avisa con output.',
      files: [PIPE, TARJETA],
      active: 'shared/tarjeta-producto.ts',
      highlight: [8, 9, 13, 14],
    },
    {
      caption: 'La lista queda con un solo trabajo: tener los productos y conectarlos con el carrito. La página se ve igual.',
      files: [PIPE, TARJETA, LISTA],
      active: 'features/catalogo/lista-productos.ts',
      highlight: [10],
      preview: PAGINA,
    },
  ],
};
