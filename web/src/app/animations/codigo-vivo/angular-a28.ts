import { CONSOLA, LiveCodeConfig, LiveFile } from './codigo-vivo-model';

// Capítulo 28 de Angular: rendimiento avanzado. Probado el 8 dic 2026 con Angular 22.3.2 y
// @angular/cdk 22.3.2: 10 000 productos con @for (10 000 filas) y con cdk-virtual-scroll-viewport
// (15 filas; 18 tras bajar 50 000 px), NgOptimizedImage (atributos reales y NG02954), @defer
// (on idle y on viewport, y NG8019 sin @placeholder), NG0956 con track por identidad (0 de 3
// filas sobreviven; con track p.id, 3), métricas del navegador con Playwright (Performance.getMetrics
// por CDP, en lugar de Angular DevTools), tamaños reales de ng build y --stats-json, y el error al
// olvidar CdkFixedSizeVirtualScroll. Cada página se recorrió con Playwright.

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });
const poner = (text: string, valor: number) => ({ kind: 'boton' as const, text, op: 'poner' as const, valor });

const H1 = '<h1>Catálogo completo</h1>';
const FILAS = (desde: number, n = 5) => Array.from({ length: n }, (_, i) =>
  `<div>Producto ${desde + i}: ${2000 + ((desde + i - 1) % 10) * 100}</div>`).join('');

const APP_DATOS = (imports: string[], conCss: boolean) => f('app.ts',
  "import { Component } from '@angular/core';",
  ...imports,
  '',
  '@Component({',
  "  selector: 'app-root',",
  ...(imports.length ? [`  imports: [${imports[0].replace(/import \{ (.*) \} from .*/, '$1').split(', ').join(', ')}],`] : []),
  "  templateUrl: './app.html',",
  ...(conCss ? ["  styleUrl: './app.css',"] : []),
  '})',
  'export class App {',
  '  productos = Array.from({ length: 10000 }, (_, i) => ({',
  '    id: i + 1,',
  '    nombre: `Producto ${i + 1}`,',
  '    precio: 2000 + (i % 10) * 100,',
  '  }));',
  '}',
);
const APP_FOR = APP_DATOS([], false);
const HTML_FOR = f('app.html',
  '<h1>Catálogo completo</h1>',
  '<ul>',
  '  @for (p of productos; track p.id) {',
  '    <li class="fila">{{ p.nombre }}: {{ p.precio }}</li>',
  '  }',
  '</ul>',
);
const APP_CDK = APP_DATOS(["import { ScrollingModule } from '@angular/cdk/scrolling';"], true);
const HTML_CDK = f('app.html',
  '<h1>Catálogo completo</h1>',
  '<cdk-virtual-scroll-viewport itemSize="40" class="lista">',
  '  <div *cdkVirtualFor="let p of productos" class="fila">{{ p.nombre }}: {{ p.precio }}</div>',
  '</cdk-virtual-scroll-viewport>',
);
const CSS = (alto: boolean) => f('app.css',
  ...(alto ? ['.lista {', '  height: 400px;', '}', ''] : []),
  '.fila {',
  '  height: 40px;',
  '}',
);
const CONTAR = "> document.querySelectorAll('.fila').length";

export const A28_VIRTUAL_SCROLL: LiveCodeConfig = {
  title: 'Virtualización: 10 000 productos con cdk-virtual-scroll-viewport',
  steps: [
    {
      caption: 'Con @for, Angular crea las 10 000 filas aunque en pantalla quepan unas pocas. La consola las cuenta: 10000.',
      files: [APP_FOR, HTML_FOR, f(CONSOLA, CONTAR, '10000')],
      active: 'app.html',
      highlight: [2, 3],
      preview: H1 + '<ul>' + FILAS(1).replace(/div>/g, 'li>') + '</ul>',
    },
    {
      caption: 'Con el CDK: ScrollingModule en imports, la caja cdk-virtual-scroll-viewport con itemSize="40" y *cdkVirtualFor. Se ve igual, pero solo hay 15 filas.',
      files: [APP_CDK, HTML_CDK, CSS(true), f(CONSOLA, CONTAR, '15')],
      active: 'app.html',
      highlight: [1, 2, 3],
      preview: H1 + FILAS(1),
    },
    {
      caption: 'Tu turno: baja por la lista. Las filas se reciclan: tras bajar 50 000 px hay 18, ahora con los productos 1248 en adelante.',
      files: [APP_CDK, HTML_CDK, CSS(true)],
      active: 'app.css',
      highlight: [1, 5],
      preview: H1 + '<div class="%n!==0?cv-oculto%">' + FILAS(1) + '</div><div class="%n!==1?cv-oculto%">' + FILAS(1248) + '</div>%controles%',
      controls: [poner('Arriba', 0), poner('Bajar 50 000 px', 1)],
    },
  ],
};

const IMG_TS = f('app.ts',
  "import { Component } from '@angular/core';",
  "import { NgOptimizedImage } from '@angular/common';",
  '',
  '@Component({',
  "  selector: 'app-root',",
  '  imports: [NgOptimizedImage],',
  "  templateUrl: './app.html',",
  '})',
  'export class App {}',
);
const IMG_HTML = (attrs: string) => f('app.html',
  '<h1>Pan de bono</h1>',
  `<img ngSrc="pan-de-bono.png" ${attrs}alt="Pan de bono recién horneado" />`,
);
const FOTO = '<h1>Pan de bono</h1><div style="width:160px;height:120px;background:#deaa5a;border-radius:6px"></div>';

export const A28_NG_OPTIMIZED_IMAGE: LiveCodeConfig = {
  title: 'NgOptimizedImage: ngSrc, width, height y priority',
  steps: [
    {
      caption: 'ngSrc en vez de src, con el tamaño real de la foto (800 × 600). Angular agrega loading="lazy": la foto se pide cuando hace falta.',
      files: [IMG_TS, IMG_HTML('width="800" height="600" '), f(CONSOLA,
        '<img ngsrc="pan-de-bono.png" width="800" height="600" alt="Pan de bono recién horneado" loading="lazy" fetchpriority="auto" decoding="auto" ng-img="true" src="pan-de-bono.png">',
      )],
      active: 'app.html',
      highlight: [1],
      preview: FOTO,
    },
    {
      caption: 'Nuevo: priority. Angular cambia a loading="eager" y fetchpriority="high": la foto principal se pide antes que todo.',
      files: [IMG_TS, IMG_HTML('width="800" height="600" priority '), f(CONSOLA,
        '<img ngsrc="pan-de-bono.png" width="800" height="600" priority="" alt="Pan de bono recién horneado" loading="eager" fetchpriority="high" decoding="sync" ng-img="true" src="pan-de-bono.png">',
      )],
      active: 'app.html',
      highlight: [1],
      preview: FOTO,
    },
    {
      caption: 'Sin width ni height, la foto no se dibuja y la consola (con ng serve) muestra NG02954.',
      files: [IMG_TS, IMG_HTML(''), f(CONSOLA,
        'ERROR RuntimeError: NG02954: The NgOptimizedImage directive (activated on an <img> element with the `ngSrc="pan-de-bono.png"`) has detected that these required attributes are missing: "width", "height". Including "width" and "height" attributes will prevent image-related layout shifts. To fix this, include "width" and "height" attributes on the image tag or turn on "fill" mode with the `fill` attribute.',
      )],
      active: CONSOLA,
      highlight: [0],
      preview: '<h1>Pan de bono</h1>',
    },
  ],
};

const DEFER_HTML = (trigger: string, placeholder: boolean) => f('app.html',
  '<h1>Catálogo completo</h1>',
  `@defer (${trigger}) {`,
  '  <app-catalogo-completo />',
  ...(placeholder ? ['} @placeholder {', '  <p>Cargando catálogo…</p>', '}'] : ['}']),
);

export const A28_DEFER: LiveCodeConfig = {
  title: '@defer con el catálogo virtual',
  steps: [
    {
      caption: 'El catálogo virtual va en su propio componente, CatalogoCompleto, dentro de @defer (on idle). Tu turno: abre la página y deja libre el navegador.',
      files: [DEFER_HTML('on idle', true)],
      active: 'app.html',
      highlight: [1, 2, 3, 4, 5],
      preview: H1 + '<p class="%n!==0?cv-oculto%">Cargando catálogo…</p><div class="%n!==1?cv-oculto%">' + FILAS(1) + '</div>%controles%',
      controls: [poner('Abrir la página', 0), poner('Navegador libre', 1)],
    },
    {
      caption: 'ng build: catalogo-completo sale como Lazy chunk de 26,97 kB, y el inicial baja de 257,93 kB a 242,05 kB.',
      files: [DEFER_HTML('on idle', true)],
      active: 'app.html',
      output: {
        cmd: 'ng build',
        lines: [
          '                    | Initial total     | 242.05 kB |                67.27 kB',
          '',
          'Lazy chunk files    | Names             |  Raw size | Estimated transfer size',
          'chunk-5LNRQ3UX.js   | catalogo-completo |  26.97 kB |                 7.13 kB',
        ],
      },
    },
    {
      caption: 'Línea 2: on viewport, y sin @placeholder. on viewport vigila el placeholder para saber cuándo se ve; sin él, ng build falla.',
      files: [DEFER_HTML('on viewport', false)],
      active: 'app.html',
      highlight: [1],
      previewError: 'NG8019: Trigger with no target can only be placed on an @defer that has a @placeholder block',
    },
  ],
};

const TRACK_HTML = (expr: string) => f('app.html',
  '<button (click)="recargar()">Recargar</button>',
  '<ul>',
  `  @for (p of productos(); track ${expr}) {`,
  '    <li class="fila">{{ p.nombre }}: {{ p.precio }}</li>',
  '  }',
  '</ul>',
);
const TRACK_TS = f('app.ts',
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
  "  templateUrl: './app.html',",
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
      caption: 'Recargar trae los mismos tres productos, pero como objetos nuevos, como cuando llegan otra vez del servidor.',
      files: [TRACK_TS, TRACK_HTML('p')],
      active: 'app.ts',
      highlight: [8, 21, 22],
      preview: LISTA3,
    },
    {
      caption: 'Con track p, Angular reconoce cada fila por el objeto: al recargar borra las 3 y las crea otra vez. Con ng serve avisa NG0956.',
      files: [TRACK_TS, TRACK_HTML('p'), f(CONSOLA,
        'NG0956: The configured tracking expression (track by identity) caused re-creation of the entire collection of size 3. This is an expensive operation requiring destruction and subsequent creation of DOM nodes, directives, components etc. Please review the "track expression" and make sure that it uniquely identifies items in a collection. Find more at https://v22.angular.dev/errors/NG0956',
      )],
      active: CONSOLA,
      highlight: [0],
      preview: LISTA3,
    },
    {
      caption: 'Línea 3: track p.id. Angular reconoce las filas por su id y conserva las 3. Sin aviso.',
      files: [TRACK_TS, TRACK_HTML('p.id')],
      active: 'app.html',
      highlight: [2],
      preview: LISTA3,
    },
  ],
};

const MEDIR = f('e2e/medir.mjs',
  "import { chromium } from 'playwright';",
  '',
  'const navegador = await chromium.launch();',
  'const pagina = await navegador.newPage();',
  'const cdp = await pagina.context().newCDPSession(pagina);',
  "await cdp.send('Performance.enable');",
  '',
  "await pagina.goto('http://localhost:4200/');",
  "await pagina.waitForSelector('.fila');",
  '',
  "const { metrics } = await cdp.send('Performance.getMetrics');",
  'const dato = (nombre) => metrics.find((m) => m.name === nombre).value;',
  '',
  "console.log('Elementos en la página:', dato('Nodes'));",
  "console.log('Tiempo de JavaScript:', Math.round(dato('ScriptDuration') * 1000), 'ms');",
  "console.log('Tiempo de calcular posiciones:', Math.round(dato('LayoutDuration') * 1000), 'ms');",
  '',
  'await navegador.close();',
);

export const A28_MEDIR_NAVEGADOR: LiveCodeConfig = {
  title: 'Medir en el navegador con Playwright',
  steps: [
    {
      caption: 'Un script abre Chrome, carga la tienda y le pide al navegador sus números (los mismos del panel Performance). Con @for: 30 040 elementos.',
      files: [MEDIR, HTML_FOR],
      active: 'e2e/medir.mjs',
      highlight: [4, 5, 10],
      output: {
        cmd: 'node e2e/medir.mjs',
        lines: ['Elementos en la página: 30040', 'Tiempo de JavaScript: 10 ms', 'Tiempo de calcular posiciones: 89 ms'],
      },
    },
    {
      caption: 'Mismo script, con la lista virtual: 77 elementos y 5 ms para calcular posiciones, en vez de 89 ms.',
      files: [MEDIR, HTML_CDK],
      active: 'app.html',
      output: {
        cmd: 'node e2e/medir.mjs',
        lines: ['Elementos en la página: 77', 'Tiempo de JavaScript: 14 ms', 'Tiempo de calcular posiciones: 5 ms'],
      },
    },
  ],
};

export const A28_MEDIR: LiveCodeConfig = {
  title: 'Medir con ng build',
  steps: [
    {
      caption: 'Lista con @for: 199,56 kB, pero 10 000 filas en la página.',
      files: [HTML_FOR],
      active: 'app.html',
      output: { cmd: 'ng build', lines: ['                    | Initial total | 199.56 kB |                54.55 kB'] },
    },
    {
      caption: 'Con el CDK virtual: 58,37 kB más de código, a cambio de 15 filas en vez de 10 000.',
      files: [HTML_CDK],
      active: 'app.html',
      output: { cmd: 'ng build', lines: ['                    | Initial total | 257.93 kB |                69.11 kB'] },
    },
    {
      caption: 'Con el catálogo dentro de @defer: 242,05 kB al abrir y 26,97 kB después.',
      files: [DEFER_HTML('on idle', true)],
      active: 'app.html',
      output: {
        cmd: 'ng build',
        lines: [
          '                    | Initial total     | 242.05 kB |                67.27 kB',
          'chunk-5LNRQ3UX.js   | catalogo-completo |  26.97 kB |                 7.13 kB',
        ],
      },
    },
    {
      caption: '--stats-json guarda browser-stats.json; un script lo suma por paquete. En la versión CDK, @angular/cdk aporta 25,77 kB.',
      files: [HTML_CDK],
      active: 'app.html',
      output: {
        cmd: 'node pesos.mjs',
        lines: ['116.16 kB  @angular/core', '71.05 kB  @angular/router', '25.77 kB  @angular/cdk', '23.80 kB  rxjs',
          '12.16 kB  @angular/platform-browser', '5.82 kB  @angular/common', '1.91 kB  tslib', '0.86 kB  tu código'],
      },
    },
  ],
};

const APP_PIEZAS = (fixed: boolean) => f('app.ts',
  "import { Component } from '@angular/core';",
  fixed
    ? "import { CdkFixedSizeVirtualScroll, CdkVirtualForOf, CdkVirtualScrollViewport } from '@angular/cdk/scrolling';"
    : "import { CdkVirtualForOf, CdkVirtualScrollViewport } from '@angular/cdk/scrolling';",
  '',
  '@Component({',
  "  selector: 'app-root',",
  fixed ? '  imports: [CdkVirtualScrollViewport, CdkFixedSizeVirtualScroll, CdkVirtualForOf],'
    : '  imports: [CdkVirtualScrollViewport, CdkVirtualForOf],',
  "  templateUrl: './app.html',",
  "  styleUrl: './app.css',",
  '})',
  'export class App {',
  '  productos = Array.from({ length: 10000 }, (_, i) => ({',
  '    id: i + 1,',
  '    nombre: `Producto ${i + 1}`,',
  '    precio: 2000 + (i % 10) * 100,',
  '  }));',
  '}',
);

export const A28_ERROR_VIRTUAL: LiveCodeConfig = {
  title: 'El error: itemSize está escrito, pero Angular dice que falta',
  steps: [
    {
      caption: 'Las piezas sueltas: el viewport y *cdkVirtualFor. La lista no aparece y la consola dice que falta itemSize, aunque está en app.html.',
      files: [APP_PIEZAS(false), HTML_CDK, f(CONSOLA,
        'ERROR Error: Error: cdk-virtual-scroll-viewport requires the "itemSize" property to be set.',
      )],
      active: 'app.ts',
      highlight: [1, 5],
      preview: H1,
    },
    {
      caption: 'Líneas 2 y 6: se suma CdkFixedSizeVirtualScroll, la pieza que lee itemSize. Vuelven las 15 filas. (ScrollingModule trae las tres juntas.)',
      files: [APP_PIEZAS(true), HTML_CDK],
      active: 'app.ts',
      highlight: [1, 5],
      preview: H1 + FILAS(1),
    },
    {
      caption: 'El otro olvido: sin .lista { height: 400px; } no sale ningún error, pero el viewport mide 0 px y no se ve ninguna fila.',
      files: [APP_CDK, HTML_CDK, CSS(false)],
      active: 'app.css',
      preview: H1,
    },
  ],
};
