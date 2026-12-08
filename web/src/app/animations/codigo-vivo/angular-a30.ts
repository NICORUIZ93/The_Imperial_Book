import { LiveCodeConfig, LiveFile, TERMINAL } from './codigo-vivo-model';

// Capítulo 30 de Angular: accesibilidad (a11y). Probado con Angular 22.3.2 y @angular/cdk 22.3.2
// (8 dic 2026), recorriendo la página con Playwright (Chromium): un <div (click)> no recibe el foco
// con Tab y un <button> sí (Enter y Espacio lo activan); [aria-label]="..." compila y pone el
// atributo; al cambiar de ruta, router.events + NavigationEnd lleva el foco al <h1 tabindex="-1">;
// cdkTrapFocus con cdkTrapFocusAutoCapture encierra Tab y Shift+Tab en el modal y, al cerrarlo con
// Escape, el foco vuelve al botón que lo abrió; LiveAnnouncer crea su propio <div aria-live="polite">;
// y getByRole de Testing Library falla con un botón sin nombre (mensaje real de ng test).
// NO se ejecutó: @angular/aria y @axe-core/playwright (no están instalados); esas animaciones
// muestran el código y el resultado que describe su documentación oficial.

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });
const poner = (text: string, valor: number) => ({ kind: 'boton' as const, text, op: 'poner' as const, valor });

const comp = (imports: string[], extra: string[], body: string[]) => f('app.ts',
  ...extra,
  '',
  '@Component({',
  "  selector: 'app-root',",
  ...(imports.length ? [`  imports: [${imports.join(', ')}],`] : []),
  "  templateUrl: './app.html',",
  '})',
  'export class App {',
  ...body,
  '}',
);

// Tema 1: HTML semántico.
const TS_N = comp([], ["import { Component, signal } from '@angular/core';"], ['  n = signal(0);']);

export const A30_SEMANTICO: LiveCodeConfig = {
  title: 'HTML semántico: button, label y alt',
  steps: [
    {
      caption: 'Un <div> con (click) se ve como botón, pero la tecla Tab lo salta y Enter no hace nada.',
      files: [TS_N, f('app.html', '<div (click)="n.set(n() + 1)">Agregar</div>', '<p>Unidades: {{ n() }}</p>')],
      active: 'app.html',
      highlight: [0],
      preview: '<div>Agregar</div><p>Unidades: 0</p><p>Con Tab: el foco no llega a «Agregar».</p>',
    },
    {
      caption: 'Con <button> el navegador hace el trabajo: recibe el foco, Enter y Espacio lo activan, y el lector de pantalla dice «botón».',
      files: [TS_N, f('app.html', '<button (click)="n.set(n() + 1)">Agregar</button>', '<p>Unidades: {{ n() }}</p>')],
      active: 'app.html',
      highlight: [0],
      preview: '%controles%<p>Unidades: %n%</p>',
      controls: [{ kind: 'boton', text: 'Agregar', op: 'sumar' }],
    },
    {
      caption: '<label> une el texto con su campo: el lector lee «Correo» al entrar al campo, y tocar el texto pone el cursor ahí.',
      files: [TS_N, f('app.html', '<button (click)="n.set(n() + 1)">Agregar</button>', '<p>Unidades: {{ n() }}</p>', '<label>Correo <input type="email" /></label>')],
      active: 'app.html',
      highlight: [2],
      preview: '<span class="cv-btn-falso">Agregar</span><p>Unidades: 0</p><p>Correo <span class="cv-btn-falso">                    </span></p>',
    },
    {
      caption: 'alt describe la imagen para quien no la ve. Si la imagen es solo adorno, alt="" le dice al lector que la salte.',
      files: [TS_N, f('app.html', '<button (click)="n.set(n() + 1)">Agregar</button>', '<p>Unidades: {{ n() }}</p>', '<label>Correo <input type="email" /></label>', '<img src="pan.jpg" alt="Pan de bono recién horneado" />')],
      active: 'app.html',
      highlight: [3],
      preview: '<p>Lo que lee el lector de pantalla: «Pan de bono recién horneado, imagen».</p>',
    },
  ],
};

// Tema 2: foco al cambiar de ruta.
const APP_FOCO = (con: boolean) => f('app.ts',
  "import { Component, inject } from '@angular/core';",
  "import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';",
  "import { filter } from 'rxjs';",
  '',
  '@Component({',
  "  selector: 'app-root',",
  '  imports: [RouterOutlet, RouterLink],',
  "  templateUrl: './app.html',",
  '})',
  'export class App {',
  '  private router = inject(Router);',
  ...(con ? [
    '',
    '  constructor() {',
    '    this.router.events',
    '      .pipe(filter(e => e instanceof NavigationEnd))',
    '      .subscribe(() => {',
    "        const titulo = document.querySelector('main h1') as HTMLElement | null;",
    '        titulo?.focus();',
    '      });',
    '  }',
  ] : []),
  '}',
);
const APP_HTML_FOCO = f('app.html', '<nav>', '  <a routerLink="/">Inicio</a>', '  <a routerLink="/productos">Productos</a>', '</nav>', '<main>', '  <router-outlet />', '</main>');
const PRODUCTOS_H1 = f('productos.html', '<h1 tabindex="-1">Productos</h1>', '<p>Pan de bono · 2500</p>');

export const A30_FOCO_RUTA: LiveCodeConfig = {
  title: 'Llevar el foco al título al cambiar de ruta',
  steps: [
    {
      caption: 'Sin ayuda, al tocar un enlace la página cambia pero el foco se queda en el menú: quien usa lector de pantalla no se entera.',
      files: [APP_FOCO(false), APP_HTML_FOCO],
      active: 'app.ts',
      preview: '%controles%<div class="%n!==1?cv-oculto%"><h1>Productos</h1><p>Pan de bono · 2500</p></div><p>El foco está en: el enlace «Productos» del menú.</p>',
      urls: ['/', '/productos'],
      controls: [poner('Tocar «Productos»', 1)],
    },
    {
      caption: 'NavigationEnd avisa que la navegación terminó. Ahí buscamos el <h1> de la página nueva y le damos el foco.',
      files: [APP_FOCO(true), APP_HTML_FOCO],
      active: 'app.ts',
      highlight: [12, 13, 14, 15, 16, 17, 18, 19],
    },
    {
      caption: 'tabindex="-1" deja que el código le dé el foco al <h1> sin meterlo en el recorrido con Tab.',
      files: [APP_FOCO(true), APP_HTML_FOCO, PRODUCTOS_H1],
      active: 'productos.html',
      highlight: [0],
    },
    {
      caption: 'Tu turno: toca el enlace. Ahora el foco cae en el título y el lector anuncia «Productos, encabezado».',
      files: [APP_FOCO(true), APP_HTML_FOCO, PRODUCTOS_H1],
      active: 'productos.html',
      preview: '%controles%<div class="%n!==1?cv-oculto%"><h1>Productos</h1><p>Pan de bono · 2500</p><p class="cv-on">El foco está en: el título «Productos».</p></div>',
      urls: ['/', '/productos'],
      controls: [poner('Tocar «Productos»', 1)],
    },
  ],
};

// Tema 3: cdkTrapFocus.
const MODAL_TS = comp(['CdkTrapFocus'], ["import { Component, signal } from '@angular/core';", "import { CdkTrapFocus } from '@angular/cdk/a11y';"], ['  abierto = signal(false);']);
const MODAL_HTML = (trap: boolean) => f('app.html',
  '<button (click)="abierto.set(true)">Hacer pedido</button>',
  '@if (abierto()) {',
  trap
    ? '  <div role="dialog" aria-modal="true" aria-labelledby="t" cdkTrapFocus [cdkTrapFocusAutoCapture]="true" (keydown.escape)="abierto.set(false)">'
    : '  <div role="dialog" aria-modal="true" aria-labelledby="t">',
  '    <h2 id="t">Confirmar pedido</h2>',
  '    <button (click)="abierto.set(false)">Confirmar</button>',
  '    <button (click)="abierto.set(false)">Cancelar</button>',
  '  </div>',
  '}',
);
const VENTANA = '<p><b>Confirmar pedido</b></p><span class="cv-btn-falso %n===0?cv-on%">Confirmar</span> <span class="cv-btn-falso %n===1?cv-on%">Cancelar</span>';

export const A30_TRAP_FOCUS: LiveCodeConfig = {
  title: 'cdkTrapFocus: el foco no se escapa del modal',
  steps: [
    {
      caption: 'Un modal (ventana encima de la página). role="dialog" y aria-modal le dicen al lector que es una ventana; aria-labelledby, cuál es su título.',
      files: [MODAL_TS, MODAL_HTML(false)],
      active: 'app.html',
      highlight: [2],
    },
    {
      caption: 'Sin trampa, Tab sigue de largo y el foco termina detrás del modal, en botones que no se ven.',
      files: [MODAL_TS, MODAL_HTML(false)],
      active: 'app.html',
      preview: VENTANA.replace(/%n===\d\?cv-on%/g, '') + '<p>Tercer Tab: el foco está en un enlace de la página de atrás.</p>',
    },
    {
      caption: 'cdkTrapFocus encierra el foco. cdkTrapFocusAutoCapture lo pone en el primer botón al abrir y lo devuelve a «Hacer pedido» al cerrar.',
      files: [MODAL_TS, MODAL_HTML(true)],
      active: 'app.html',
      highlight: [2],
    },
    {
      caption: 'Tu turno: presiona Tab. El foco da la vuelta entre Confirmar y Cancelar, igual que en la prueba con Playwright.',
      files: [MODAL_TS, MODAL_HTML(true)],
      active: 'app.html',
      preview: VENTANA + '%controles%',
      controls: [{ kind: 'boton', text: 'Tab', op: 'alternar' }],
    },
    {
      caption: '(keydown.escape) cierra con la tecla Escape. Al cerrarse, el foco volvió solo al botón «Hacer pedido».',
      files: [MODAL_TS, MODAL_HTML(true)],
      active: 'app.html',
      highlight: [2],
      preview: '<span class="cv-btn-falso cv-on">Hacer pedido</span><p>El foco está en «Hacer pedido».</p>',
    },
  ],
};

// Tema 4: aria-live y LiveAnnouncer.
const ANUNCIO_TS = (announcer: boolean) => comp([],
  announcer
    ? ["import { Component, inject, signal } from '@angular/core';", "import { LiveAnnouncer } from '@angular/cdk/a11y';"]
    : ["import { Component, signal } from '@angular/core';"],
  [
    ...(announcer ? ['  private announcer = inject(LiveAnnouncer);'] : []),
    '  cantidad = signal(0);',
    '',
    '  agregar() {',
    '    this.cantidad.update(n => n + 1);',
    ...(announcer ? ["    this.announcer.announce('Pan de bono agregado al carrito');"] : []),
    '  }',
  ]);
const ANUNCIO_HTML = f('app.html', '<button (click)="agregar()">Agregar al carrito</button>', '<p aria-live="polite">Carrito: {{ cantidad() }} productos</p>');

export const A30_LIVE_ANNOUNCER: LiveCodeConfig = {
  title: 'aria-live y LiveAnnouncer: avisar lo que cambió',
  steps: [
    {
      caption: 'aria-live="polite" marca una zona viva: cuando su texto cambia, el lector lo lee apenas termine lo que estaba diciendo.',
      files: [ANUNCIO_TS(false), ANUNCIO_HTML],
      active: 'app.html',
      highlight: [1],
    },
    {
      caption: 'Tu turno: agrega. El texto cambia y el lector dice «Carrito: 1 productos» sin que muevas el foco.',
      files: [ANUNCIO_TS(false), ANUNCIO_HTML],
      active: 'app.html',
      preview: '%controles%<p>Carrito: %n% productos</p>',
      controls: [{ kind: 'boton', text: 'Agregar al carrito', op: 'sumar' }],
    },
    {
      caption: 'LiveAnnouncer (de @angular/cdk/a11y) anuncia un mensaje que no está escrito en la página.',
      files: [ANUNCIO_TS(true), ANUNCIO_HTML],
      active: 'app.ts',
      highlight: [1, 8, 13],
    },
    {
      caption: 'Lo que hizo por dentro (copiado de la página con F12): creó una zona viva escondida a la vista, pero no al lector.',
      files: [f('Elementos (F12)', '<div class="cdk-live-announcer-element cdk-visually-hidden"', '     aria-atomic="true" aria-live="polite" id="cdk-live-announcer-0">', '  Pan de bono agregado al carrito', '</div>'), ANUNCIO_TS(true)],
      active: 'Elementos (F12)',
      highlight: [1, 2],
      preview: '<span class="cv-btn-falso">Agregar al carrito</span><p>Carrito: 1 productos</p><p>El lector dice: «Pan de bono agregado al carrito».</p>',
    },
  ],
};

// Tema 5: Angular Aria (según su documentación; no se instaló).
const ARIA_TS = comp(['Tabs', 'TabList', 'Tab', 'TabPanel', 'TabContent'], [
  "import { Component } from '@angular/core';",
  "import { Tab, TabContent, TabList, TabPanel, Tabs } from '@angular/aria/tabs';",
], []);
const ARIA_HTML = f('app.html',
  '<div ngTabs>',
  '  <div ngTabList selectedTab="bono">',
  '    <div ngTab value="bono">Pan de bono</div>',
  '    <div ngTab value="almojabana">Almojábana</div>',
  '  </div>',
  '  <div ngTabPanel value="bono">',
  '    <ng-template ngTabContent>Queso costeño y almidón de yuca.</ng-template>',
  '  </div>',
  '  <div ngTabPanel value="almojabana">',
  '    <ng-template ngTabContent>Cuajada y harina de maíz.</ng-template>',
  '  </div>',
  '</div>',
);

export const A30_ANGULAR_ARIA: LiveCodeConfig = {
  title: 'Angular Aria: pestañas accesibles sin escribir el teclado a mano',
  steps: [
    {
      caption: '@angular/aria trae directivas sin estilos: tú pones el HTML y el CSS; ellas ponen los roles ARIA y el manejo del teclado.',
      files: [ARIA_TS],
      active: 'app.ts',
      highlight: [1, 5],
    },
    {
      caption: 'Pestañas: ngTabs envuelve todo, ngTabList agrupa las pestañas, ngTab es cada una y ngTabPanel su contenido.',
      files: [ARIA_TS, ARIA_HTML],
      active: 'app.html',
      highlight: [0, 1, 2, 3, 5, 8],
    },
    {
      caption: 'Resultado según la documentación (no se instaló en el laboratorio): las flechas cambian de pestaña. Tu turno.',
      files: [ARIA_TS, ARIA_HTML],
      active: 'app.html',
      preview: '<p><span class="cv-btn-falso %n===0?cv-on%">Pan de bono</span> <span class="cv-btn-falso %n===1?cv-on%">Almojábana</span></p><p class="%n!==0?cv-oculto%">Queso costeño y almidón de yuca.</p><p class="%n!==1?cv-oculto%">Cuajada y harina de maíz.</p>%controles%',
      controls: [poner('Flecha izquierda', 0), poner('Flecha derecha', 1)],
    },
  ],
};

// Tema 6: axe-core (no se ejecutó: el paquete no está instalado).
const AXE_SPEC = (include: boolean) => f('e2e/a11y.spec.ts',
  "import { test, expect } from '@playwright/test';",
  "import AxeBuilder from '@axe-core/playwright';",
  '',
  "test('la tienda no tiene problemas que axe detecte', async ({ page }) => {",
  "  await page.goto('http://localhost:4200/productos');",
  include
    ? "  const resultado = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();"
    : '  const resultado = await new AxeBuilder({ page }).analyze();',
  '  expect(resultado.violations).toEqual([]);',
  '});',
);

export const A30_AXE: LiveCodeConfig = {
  title: 'Pruebas automáticas de accesibilidad con axe-core',
  steps: [
    {
      caption: 'axe-core revisa la página con cientos de reglas (contraste, alt, etiquetas…). Para Playwright se instala su adaptador. No se instaló en este laboratorio.',
      files: [f(TERMINAL, '$ npm i -D @axe-core/playwright')],
      active: TERMINAL,
      highlight: [0],
    },
    {
      caption: 'La prueba abre la página, AxeBuilder la analiza y violations es la lista de problemas encontrados.',
      files: [AXE_SPEC(false)],
      active: 'e2e/a11y.spec.ts',
      highlight: [1, 5, 6],
    },
    {
      caption: 'toEqual([]) exige cero problemas. withTags limita la revisión a las reglas de la norma WCAG nivel A y AA.',
      files: [AXE_SPEC(true)],
      active: 'e2e/a11y.spec.ts',
      highlight: [5],
    },
  ],
};

// Tema 7: navegación solo con teclado (orden real medido con Playwright).
const TECLADO_HTML = f('app.html',
  '<h1 tabindex="-1">Panadería La Espiga</h1>',
  '<div (click)="n.set(n() + 1)">Agregar (div)</div>',
  '<button (click)="n.set(n() + 1)">Agregar</button>',
  '<button [aria-label]="etiqueta()">+</button>',
  '<label>Correo <input type="email" /></label>',
);
const TECLADO_TS = comp([], ["import { Component, signal } from '@angular/core';"], ['  n = signal(0);', "  etiqueta = signal('Agregar pan de bono');"]);
const ORDEN = '<p><span class="cv-btn-falso">Agregar (div)</span> <span class="cv-btn-falso %n===1?cv-on%">Agregar</span> <span class="cv-btn-falso %n===2?cv-on%">+</span> Correo <span class="cv-btn-falso %n===3?cv-on%">          </span></p><p>Foco: <b class="%n!==0?cv-oculto%">el título</b><b class="%n!==1?cv-oculto%">«Agregar»</b><b class="%n!==2?cv-oculto%">«Agregar pan de bono» (el +)</b><b class="%n!==3?cv-oculto%">el campo Correo</b></p>';

export const A30_TECLADO: LiveCodeConfig = {
  title: 'Navegar solo con el teclado',
  steps: [
    {
      caption: 'Tab avanza al siguiente elemento que se puede usar; Shift+Tab, al anterior. Enter o Espacio activan un botón.',
      files: [TECLADO_TS, TECLADO_HTML],
      active: 'app.html',
    },
    {
      caption: 'Tu turno: presiona Tab. Es el orden real que siguió Playwright: el <div> nunca recibe el foco.',
      files: [TECLADO_TS, TECLADO_HTML],
      active: 'app.html',
      preview: ORDEN + '%controles%',
      controls: [{ kind: 'boton', text: 'Tab', op: 'sumar', max: 3 }, { kind: 'boton', text: 'Shift+Tab', op: 'restar' }],
    },
    {
      caption: '[aria-label] pone el nombre que se lee en voz alta: el botón muestra «+», pero se anuncia «Agregar pan de bono».',
      files: [TECLADO_TS, TECLADO_HTML],
      active: 'app.html',
      highlight: [3],
      preview: '<p><span class="cv-btn-falso">Agregar (div)</span> <span class="cv-btn-falso">Agregar</span> <span class="cv-btn-falso cv-on">+</span></p><p>El lector dice: «Agregar pan de bono, botón».</p>',
    },
  ],
};

// Tema 8: el error más común (salida real de ng test).
const SPEC_BOTON = f('boton.spec.ts',
  "import { render, screen } from '@testing-library/angular';",
  "import { Boton } from './boton';",
  '',
  "it('tiene un botón para agregar', async () => {",
  '  await render(Boton);',
  "  expect(screen.getByRole('button', { name: 'Agregar pan de bono' })).toBeTruthy();",
  '});',
);
const BOTON = (bien: boolean) => f('boton.ts',
  "import { Component } from '@angular/core';",
  '',
  '@Component({',
  "  selector: 'app-boton',",
  bien ? '  template: `<button aria-label="Agregar pan de bono">+</button>`,' : '  template: `<button>+</button>`,',
  '})',
  'export class Boton {}',
);

export const A30_BOTON_SIN_NOMBRE: LiveCodeConfig = {
  title: 'El error más común: un botón sin nombre',
  steps: [
    {
      caption: 'Un botón que solo muestra «+». Se ve claro, pero el lector de pantalla solo puede decir «más, botón».',
      files: [BOTON(false), SPEC_BOTON],
      active: 'boton.ts',
      highlight: [4],
      preview: '<span class="cv-btn-falso">+</span>',
    },
    {
      caption: 'La prueba busca el botón como lo buscaría una persona con lector de pantalla: por su rol y su nombre.',
      files: [BOTON(false), SPEC_BOTON],
      active: 'boton.spec.ts',
      highlight: [5],
    },
    {
      caption: 'ng test falla y lo dice claro: hay un botón, pero se llama «+».',
      files: [BOTON(false), SPEC_BOTON],
      active: 'boton.spec.ts',
      output: { cmd: 'ng test --watch=false', lines: [
        'TestingLibraryElementError: Unable to find an accessible element with the role "button" and name "Agregar pan de bono"',
        'Here are the accessible roles:',
        '  button:',
        '  Name "+":',
        '      Tests  1 failed (1)',
      ] },
    },
    {
      caption: 'aria-label le da el nombre. La prueba pasa y el lector dice «Agregar pan de bono, botón».',
      files: [BOTON(true), SPEC_BOTON],
      active: 'boton.ts',
      highlight: [4],
      output: { cmd: 'ng test --watch=false', lines: [' Test Files  1 passed (1)', '      Tests  1 passed (1)'] },
    },
  ],
};
