import { CONSOLA, LiveCodeConfig, LiveFile, TERMINAL } from './codigo-vivo-model';

// Capítulo 28 de Angular: rendimiento avanzado. Probado el 8 dic 2026 con Angular 22.3.2 y
// @angular/cdk 22.3.2: 10 000 productos con @for (10 000 filas en la página) y con
// cdk-virtual-scroll-viewport (15 filas; 18 tras bajar), NgOptimizedImage con sus atributos
// reales y los mensajes NG02954 y NG02952, @defer (on idle) con el catálogo virtual, NG0956 al
// usar track por identidad (0 de 3 filas sobreviven; con track p.id sobreviven las 3), los
// tamaños reales de ng build, ng build --stats-json, y el error real al olvidar
// CdkFixedSizeVirtualScroll. Contados con Playwright sobre la página construida.

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });
const poner = (text: string, valor: number) => ({ kind: 'boton' as const, text, op: 'poner' as const, valor });

const LISTA_DATOS = [
  '  productos: Producto[] = Array.from({ length: 10000 }, (_, i) => ({',
  '    id: i + 1,',
  '    nombre: `Producto ${i + 1}`,',
  '    precio: 2000 + (i % 10) * 100,',
  '  }));',
];
const CON_FOR = f('app.ts',
  "import { Component } from '@angular/core';",
  '',
  '@Component({',
  "  selector: 'app-root',",
  '  template: `',
  '    <h1>Catálogo completo</h1>',
  '    <ul>',
  '      @for (p of productos; track p.id) {',
  '        <li class="fila">{{ p.nombre }}: {{ p.precio }}</li>',
  '      }',
  '    </ul>',
  '  `,',
  '})',
  'export class App {',
  ...LISTA_DATOS,
  '}',
);
const CON_CDK = f('app.ts',
  "import { Component } from '@angular/core';",
  "import { ScrollingModule } from '@angular/cdk/scrolling';",
  '',
  '@Component({',
  "  selector: 'app-root',",
  '  imports: [ScrollingModule],',
  '  template: `',
  '    <h1>Catálogo completo</h1>',
  '    <cdk-virtual-scroll-viewport itemSize="40" class="lista">',
  '      <div *cdkVirtualFor="let p of productos" class="fila">{{ p.nombre }}: {{ p.precio }}</div>',
  '    </cdk-virtual-scroll-viewport>',
  '  `,',
  '  styles: `',
  '    .lista { height: 400px; }',
  '    .fila { height: 40px; }',
  '  `,',
  '})',
  'export class App {',
  ...LISTA_DATOS,
  '}',
);
const FILAS = (desde: number) => [0, 1, 2, 3, 4].map(i => `<div>Producto ${desde + i}: ${2000 + ((desde + i - 1) % 10) * 100}</div>`).join('');

export const A28_VIRTUAL_SCROLL: LiveCodeConfig = {
  title: 'Virtualización: 10 000 productos con cdk-virtual-scroll-viewport',
  steps: [
    {
      caption: 'Con @for, Angular crea las 10 000 filas aunque en pantalla quepan diez. La página tiene 10 000 elementos li.',
      files: [CON_FOR, f(CONSOLA, "> document.querySelectorAll('.fila').length", '10000')],
      active: 'app.ts',
      highlight: [7, 8, 14],
      preview: '<h1>Catálogo completo</h1><ul>' + FILAS(1).replace(/div>/g, 'li>') + '<li>… (10 000 filas)</li></ul>',
    },
    {
      caption: 'El CDK (npm install @angular/cdk) trae ScrollingModule. cdk-virtual-scroll-viewport es la caja con scroll; itemSize dice cuánto mide cada fila: 40 px.',
      files: [CON_CDK],
      active: 'app.ts',
      highlight: [1, 5, 8, 13, 14],
    },
    {
      caption: '*cdkVirtualFor reemplaza al @for: solo crea las filas que se ven, más unas pocas de reserva.',
      files: [CON_CDK, f(CONSOLA, "> document.querySelectorAll('.fila').length", '15')],
      active: CONSOLA,
      highlight: [1],
    },
    {
      caption: 'Tu turno: baja por la lista. Las filas se reciclan: siguen siendo unas 15, con otros productos.',
      files: [CON_CDK],
      active: 'app.ts',
      highlight: [9],
      preview: '<h1>Catálogo completo</h1><div class="%n!==0?cv-oculto%">' + FILAS(1) + '</div><div class="%n!==1?cv-oculto%">' + FILAS(1248) + '</div>%controles%',
      controls: [poner('Arriba', 0), poner('Bajar 50 000 px', 1)],
    },
  ],
};

const IMG = (attrs: string) => f('app.ts',
  "import { Component } from '@angular/core';",
  "import { NgOptimizedImage } from '@angular/common';",
  '',
  '@Component({',
  "  selector: 'app-root',",
  '  imports: [NgOptimizedImage],',
  '  template: `',
  '    <h1>Pan de bono</h1>',
  `    <img ngSrc="pan-de-bono.png" ${attrs}alt="Pan de bono recién horneado" />`,
  '  `,',
  '})',
  'export class App {}',
);
const FOTO = '<h1>Pan de bono</h1><div style="width:160px;height:120px;background:#deaa5a;border-radius:6px"></div>';

export const A28_NG_OPTIMIZED_IMAGE: LiveCodeConfig = {
  title: 'NgOptimizedImage: ngSrc, width, height y priority',
  steps: [
    {
      caption: 'NgOptimizedImage se importa de @angular/common. Se activa escribiendo ngSrc en vez de src.',
      files: [IMG('')],
      active: 'app.ts',
      highlight: [1, 5, 8],
    },
    {
      caption: 'Sin width y height, la imagen no se dibuja y la consola muestra este error:',
      files: [IMG(''), f(CONSOLA,
        'ERROR RuntimeError: NG02954: The NgOptimizedImage directive (activated on an <img> element with the `ngSrc="pan-de-bono.png"`) has detected that these required attributes are missing: "width", "height". Including "width" and "height" attributes will prevent image-related layout shifts. To fix this, include "width" and "height" attributes on the image tag or turn on "fill" mode with the `fill` attribute.',
      )],
      active: CONSOLA,
      highlight: [0],
      preview: '<h1>Pan de bono</h1>',
    },
    {
      caption: 'Con el tamaño real (800 × 600), el navegador reserva el espacio antes de que llegue la foto: nada salta. Y la carga con loading="lazy".',
      files: [IMG('width="800" height="600" '), f(CONSOLA,
        '<img ngsrc="pan-de-bono.png" width="800" height="600" alt="Pan de bono recién horneado" loading="lazy" fetchpriority="auto" decoding="auto" ng-img="true" src="pan-de-bono.png">',
      )],
      active: CONSOLA,
      preview: FOTO,
    },
    {
      caption: 'priority, para la imagen grande de arriba: Angular cambia a loading="eager" y fetchpriority="high". Se pide antes que todo.',
      files: [IMG('width="800" height="600" priority '), f(CONSOLA,
        '<img ngsrc="pan-de-bono.png" width="800" height="600" alt="Pan de bono recién horneado" priority="" loading="eager" fetchpriority="high" decoding="sync" ng-img="true" src="pan-de-bono.png">',
      )],
      active: CONSOLA,
      preview: FOTO,
    },
  ],
};

const CATALOGO_DEFER = f('app.ts',
  "import { Component } from '@angular/core';",
  "import { CatalogoCompleto } from './catalogo-completo';",
  '',
  '@Component({',
  "  selector: 'app-root',",
  '  imports: [CatalogoCompleto],',
  '  template: `',
  '    <h1>Catálogo completo</h1>',
  '    @defer (on idle) {',
  '      <app-catalogo-completo />',
  '    } @placeholder {',
  '      <p>Cargando catálogo…</p>',
  '    }',
  '  `,',
  '})',
  'export class App {}',
);

export const A28_DEFER: LiveCodeConfig = {
  title: '@defer con el catálogo virtual',
  steps: [
    {
      caption: 'El catálogo virtual se movió a su propio componente, CatalogoCompleto. App lo envuelve en @defer (on idle).',
      files: [CATALOGO_DEFER],
      active: 'app.ts',
      highlight: [8, 9, 10, 11, 12],
    },
    {
      caption: 'Tu turno: al abrir se ve el @placeholder; cuando el navegador queda libre, llega el catálogo.',
      files: [CATALOGO_DEFER],
      active: 'app.ts',
      preview: '<h1>Catálogo completo</h1><p class="%n!==0?cv-oculto%">Cargando catálogo…</p><div class="%n!==1?cv-oculto%">' + FILAS(1) + '</div>%controles%',
      controls: [poner('Abrir la página', 0), poner('Navegador libre', 1)],
    },
    {
      caption: 'ng build: catalogo-completo es un Lazy chunk de 26,96 kB, y el inicial bajó de 176,44 kB a 159,98 kB.',
      files: [CATALOGO_DEFER, f(TERMINAL,
        '$ ng build',
        'Initial chunk files | Names             |  Raw size | Estimated transfer size',
        'chunk-X2Z4T3JW.js   | -                 | 147.35 kB |                43.05 kB',
        'main-6OLSC5C5.js    | main              |  12.63 kB |                 4.12 kB',
        'styles-5INURTSO.css | styles            |   0 bytes |                 0 bytes',
        '                    | Initial total     | 159.98 kB |                47.16 kB',
        '',
        'Lazy chunk files    | Names             |  Raw size | Estimated transfer size',
        'chunk-F42XXI7H.js   | catalogo-completo |  26.96 kB |                 7.11 kB',
      )],
      active: TERMINAL,
      highlight: [5, 8],
    },
  ],
};

const TRACK = (expr: string) => f('app.ts',
  "import { Component, signal } from '@angular/core';",
  '',
  'interface Producto {',
  '  id: number;',
  '  nombre: string;',
  '  precio: number;',
  '}',
  '',
  'const desdeServidor = (): Producto[] => [',
  "  { id: 1, nombre: 'Pan de bono', precio: 2500 },",
  "  { id: 2, nombre: 'Almojábana', precio: 2200 },",
  "  { id: 3, nombre: 'Mantecada', precio: 3000 },",
  '];',
  '',
  '@Component({',
  "  selector: 'app-root',",
  '  template: `',
  '    <button (click)="recargar()">Recargar</button>',
  '    <ul>',
  `      @for (p of productos(); track ${expr}) {`,
  '        <li class="fila">{{ p.nombre }}: {{ p.precio }}</li>',
  '      }',
  '    </ul>',
  '  `,',
  '})',
  'export class App {',
  '  productos = signal(desdeServidor());',
  '',
  '  recargar() {',
  '    this.productos.set(desdeServidor());',
  '  }',
  '}',
);
const LISTA3 = '<span class="cv-btn-falso">Recargar</span><ul><li>Pan de bono: 2500</li><li>Almojábana: 2200</li><li>Mantecada: 3000</li></ul>';

export const A28_TRACK: LiveCodeConfig = {
  title: 'track en @for: reutilizar las filas',
  steps: [
    {
      caption: 'Recargar trae los mismos productos, pero como objetos nuevos (como cuando llegan otra vez del servidor).',
      files: [TRACK('p')],
      active: 'app.ts',
      highlight: [8, 28, 29],
      preview: LISTA3,
    },
    {
      caption: 'Con track p, Angular reconoce cada fila por el objeto. Objetos nuevos = filas nuevas: borra las 3 y las crea otra vez. En modo desarrollo avisa:',
      files: [TRACK('p'), f(CONSOLA,
        'NG0956: The configured tracking expression (track by identity) caused re-creation of the entire collection of size 3. This is an expensive operation requiring destruction and subsequent creation of DOM nodes, directives, components etc. Please review the "track expression" and make sure that it uniquely identifies items in a collection. Find more at https://v22.angular.dev/errors/NG0956',
      )],
      active: CONSOLA,
      highlight: [0],
      preview: LISTA3,
    },
    {
      caption: 'Con track p.id, Angular reconoce cada fila por su id: las 3 filas se conservan y solo se actualiza lo que cambió. Sin aviso.',
      files: [TRACK('p.id')],
      active: 'app.ts',
      highlight: [19],
      preview: LISTA3,
    },
  ],
};

export const A28_MEDIR: LiveCodeConfig = {
  title: 'Medir con ng build',
  steps: [
    {
      caption: 'Lista con @for: la aplicación más liviana, pero con 10 000 filas en la página.',
      files: [f(TERMINAL, '$ ng build', '                    | Initial total | 102.78 kB |                30.94 kB')],
      active: TERMINAL,
      highlight: [1],
    },
    {
      caption: 'Con el CDK virtual: 73,66 kB más de código, a cambio de tener 15 filas en vez de 10 000.',
      files: [f(TERMINAL, '$ ng build', '                    | Initial total | 176.44 kB |                49.92 kB')],
      active: TERMINAL,
      highlight: [1],
    },
    {
      caption: 'Con el catálogo dentro de @defer: 159,98 kB al abrir y 26,96 kB después.',
      files: [f(TERMINAL, '$ ng build',
        '                    | Initial total     | 159.98 kB |                47.16 kB',
        'chunk-F42XXI7H.js   | catalogo-completo |  26.96 kB |                 7.11 kB',
      )],
      active: TERMINAL,
      highlight: [1, 2],
    },
    {
      caption: '--stats-json guarda el detalle de qué entró en cada archivo, en dist/mi-primera-app/browser-stats.json.',
      files: [f(TERMINAL,
        '$ ng build --stats-json',
        '$ ls dist/mi-primera-app',
        '3rdpartylicenses.txt',
        'browser',
        'browser-stats.json',
      )],
      active: TERMINAL,
      highlight: [0, 4],
    },
  ],
};

const SIN_FIXED = f('app.ts',
  "import { Component } from '@angular/core';",
  "import { CdkVirtualScrollViewport, CdkVirtualForOf } from '@angular/cdk/scrolling';",
  '',
  '@Component({',
  "  selector: 'app-root',",
  '  imports: [CdkVirtualScrollViewport, CdkVirtualForOf],',
  '  template: `',
  '    <cdk-virtual-scroll-viewport itemSize="40" class="lista">',
  '      <div *cdkVirtualFor="let p of productos" class="fila">{{ p.nombre }}: {{ p.precio }}</div>',
  '    </cdk-virtual-scroll-viewport>',
  '  `,',
  '})',
);

export const A28_ERROR_VIRTUAL: LiveCodeConfig = {
  title: 'El error: itemSize está escrito, pero Angular dice que falta',
  steps: [
    {
      caption: 'En vez de ScrollingModule se importaron las piezas sueltas: el viewport y *cdkVirtualFor.',
      files: [SIN_FIXED],
      active: 'app.ts',
      highlight: [1, 5],
    },
    {
      caption: 'La página queda vacía y la consola dice que falta itemSize… aunque está en la línea 8.',
      files: [SIN_FIXED, f(CONSOLA,
        'ERROR Error: Error: cdk-virtual-scroll-viewport requires the "itemSize" property to be set.',
      )],
      active: CONSOLA,
      highlight: [0],
      preview: '<p></p>',
    },
    {
      caption: 'itemSize no es del viewport: lo lee otra pieza, CdkFixedSizeVirtualScroll. Sin importarla, Angular trata itemSize como un atributo cualquiera.',
      files: [f('app.ts',
        "import { Component } from '@angular/core';",
        "import { CdkFixedSizeVirtualScroll, CdkVirtualForOf, CdkVirtualScrollViewport } from '@angular/cdk/scrolling';",
        '',
        '@Component({',
        "  selector: 'app-root',",
        '  imports: [CdkVirtualScrollViewport, CdkFixedSizeVirtualScroll, CdkVirtualForOf],',
      )],
      active: 'app.ts',
      highlight: [1, 5],
    },
    {
      caption: 'Lo más simple es importar ScrollingModule, que trae las tres. Y no olvides el alto del viewport: sin height mide 0 px y no se ve nada.',
      files: [CON_CDK],
      active: 'app.ts',
      highlight: [5, 13],
      preview: '<h1>Catálogo completo</h1>' + FILAS(1),
    },
  ],
};
