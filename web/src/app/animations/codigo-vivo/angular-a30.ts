import { LiveCodeConfig, LiveFile } from './codigo-vivo-model';

// Capítulo 30 de Angular: accesibilidad (a11y). Probado con Angular 22.3.2, @angular/cdk 22.3.2,
// @angular/aria 22.3.2, axe-core y @axe-core/playwright 4.14.1 (8 dic 2026), recorriendo la página
// con Playwright (Chromium): un <div (click)> no recibe el foco con Tab y un <button> sí (Enter y
// Espacio suman); <label> y alt dan nombre al campo y a la imagen; al cambiar de ruta, router.events +
// NavigationEnd lleva el foco al <h1 tabindex="-1">; sin cdkTrapFocus el tercer Tab sale del modal y
// con cdkTrapFocusAutoCapture el foco entra, da la vuelta y vuelve a «Hacer pedido» con Escape;
// LiveAnnouncer crea su <div aria-live="polite">; las pestañas de @angular/aria ponen role="tab" y
// aria-selected y cambian con las flechas; axe encontró button-name e image-alt; :focus-visible pinta
// el borde solo con Tab; y getByRole de Testing Library falla con un botón sin nombre (salida real).

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });
const poner = (text: string, valor: number) => ({ kind: 'boton' as const, text, op: 'poner' as const, valor });

/** app.ts con los imports pedidos y el cuerpo de la clase. */
const comp = (extra: string[], imports: string[], body: string[]) => f('app.ts',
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
const SIGNAL = "import { Component, signal } from '@angular/core';";

// Tema 1: HTML semántico.
const TS_N = comp([SIGNAL], [], ['  unidades = signal(0);']);
const SEM_HTML = (tag: string, extra: string[] = []) => f('app.html',
  '<h1>Pan de bono</h1>',
  ...extra,
  `<${tag} (click)="unidades.set(unidades() + 1)">Agregar</${tag}>`,
  '<p>Unidades: {{ unidades() }}</p>',
);

export const A30_SEMANTICO: LiveCodeConfig = {
  title: 'HTML semántico: button, label y alt',
  steps: [
    {
      caption: 'Un <div> con (click). Tu turno: presiona «Tab»: el foco nunca llega a «Agregar» y no puedes sumar con el teclado.',
      files: [TS_N, SEM_HTML('div')],
      active: 'app.html',
      highlight: [1],
      preview: '<h1>Pan de bono</h1><div>Agregar</div><p>Unidades: 0</p><p><small>Foco: <span class="%n!==0?cv-oculto%">ninguno todavía</span><span class="%n!==1?cv-oculto%">salió de la página (el div no lo recibe)</span></small></p>%controles%',
      controls: [poner('Tab', 1)],
    },
    {
      caption: 'Línea 2: <div> cambia por <button>. Ahora Tab llega al botón y Enter o Espacio suman. Tu turno.',
      files: [TS_N, SEM_HTML('button')],
      active: 'app.html',
      highlight: [1],
      preview: '<h1>Pan de bono</h1>%controles%<p>Unidades: %n%</p>',
      controls: [{ kind: 'boton', text: 'Agregar (Enter)', op: 'sumar' }],
    },
    {
      caption: 'Líneas 2 y 5: la imagen lleva alt (el lector la describe) y el campo va dentro de su <label> (el lector lo nombra).',
      files: [TS_N, f('app.html',
        '<h1>Pan de bono</h1>',
        '<img src="pan-de-bono.jpg" alt="Pan de bono recién horneado" />',
        '<button (click)="unidades.set(unidades() + 1)">Agregar</button>',
        '<p>Unidades: {{ unidades() }}</p>',
        '<label>Correo para avisarte <input type="email" /></label>',
      )],
      active: 'app.html',
      highlight: [1, 4],
      preview: '<h1>Pan de bono</h1><p><small>[imagen: Pan de bono recién horneado]</small></p><span class="cv-btn-falso">Agregar</span><p>Unidades: 0</p><p>Correo para avisarte <span class="cv-btn-falso">               </span></p>',
    },
  ],
};

// Tema 2: foco al cambiar de ruta.
const APP_FOCO = (con: boolean) => f('app.ts',
  `import { Component${con ? ', inject' : ''} } from '@angular/core';`,
  `import { ${con ? 'NavigationEnd, Router, ' : ''}RouterLink, RouterOutlet } from '@angular/router';`,
  ...(con ? ["import { filter } from 'rxjs';"] : []),
  '',
  '@Component({',
  "  selector: 'app-root',",
  '  imports: [RouterOutlet, RouterLink],',
  "  templateUrl: './app.html',",
  '})',
  'export class App {',
  ...(con ? [
    '  private router = inject(Router);',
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
const PRODUCTOS = f('productos.ts',
  "import { Component } from '@angular/core';",
  '',
  '@Component({',
  "  selector: 'app-productos',",
  '  template: `<h1 tabindex="-1">Productos</h1><button>Agregar pan de bono</button>`,',
  '})',
  'export class Productos {}',
);
const PAGINA_RUTA = (foco: string) => '%controles%<div class="%n!==0?cv-oculto%"><h1>Inicio</h1><p>Bienvenido a La Espiga.</p></div><div class="%n!==1?cv-oculto%"><h1>Productos</h1><span class="cv-btn-falso">Agregar pan de bono</span>'
  + `<p><small>Foco: ${foco}</small></p></div>`;

export const A30_FOCO_RUTA: LiveCodeConfig = {
  title: 'Llevar el foco al título al cambiar de ruta',
  steps: [
    {
      caption: 'Tu turno: toca «Productos». La página cambia, pero el foco se queda en el enlace del menú: el lector no anuncia nada.',
      files: [APP_FOCO(false), APP_HTML_FOCO, PRODUCTOS],
      active: 'app.ts',
      preview: PAGINA_RUTA('el enlace «Productos» del menú'),
      urls: ['/', '/productos'],
      controls: [poner('Inicio', 0), poner('Productos', 1)],
    },
    {
      caption: 'Líneas 11 a 20: al terminar cada navegación (NavigationEnd), se busca el <h1> de la página y se le da el foco. Tu turno.',
      files: [APP_FOCO(true), APP_HTML_FOCO, PRODUCTOS],
      active: 'app.ts',
      highlight: [10, 12, 13, 14, 15, 16, 17, 18, 19],
      preview: PAGINA_RUTA('el título «Productos» (el lector dice «Productos, encabezado»)'),
      urls: ['/', '/productos'],
      controls: [poner('Inicio', 0), poner('Productos', 1)],
    },
    {
      caption: 'productos.ts, línea 5: tabindex="-1" deja que el código le dé el foco al <h1>, sin meterlo en el recorrido con Tab.',
      files: [APP_FOCO(true), APP_HTML_FOCO, PRODUCTOS],
      active: 'productos.ts',
      highlight: [4],
      preview: '<h1>Productos</h1><span class="cv-btn-falso">Agregar pan de bono</span><p><small>Foco: el título. El siguiente Tab va a «Agregar pan de bono».</small></p>',
      urls: ['/productos'],
    },
  ],
};

// Tema 3: cdkTrapFocus.
const MODAL_TS = (trap: boolean) => trap
  ? comp([SIGNAL, "import { CdkTrapFocus } from '@angular/cdk/a11y';"], ['CdkTrapFocus'], ['  abierto = signal(false);'])
  : comp([SIGNAL], [], ['  abierto = signal(false);']);
const MODAL_HTML = (trap: boolean) => f('app.html',
  '<button (click)="abierto.set(true)">Hacer pedido</button>',
  '@if (abierto()) {',
  ...(trap
    ? ['  <div role="dialog" aria-modal="true" aria-labelledby="titulo-modal"', '       cdkTrapFocus [cdkTrapFocusAutoCapture]="true" (keydown.escape)="abierto.set(false)">']
    : ['  <div role="dialog" aria-modal="true" aria-labelledby="titulo-modal">']),
  '    <h2 id="titulo-modal">Confirmar pedido</h2>',
  '    <button (click)="abierto.set(false)">Confirmar</button>',
  '    <button (click)="abierto.set(false)">Cancelar</button>',
  '  </div>',
  '}',
  '<a href="/ayuda">Ayuda</a>',
);
const on = (k: number) => `%n===${k}?cv-on%`;
const MODAL = (orden: string[]) => '<span class="cv-btn-falso ' + on(0) + '">Hacer pedido</span><p><b>Confirmar pedido</b></p>'
  + `<span class="cv-btn-falso ${on(1)}">Confirmar</span> <span class="cv-btn-falso ${on(2)}">Cancelar</span> <span class="cv-btn-falso ${on(3)}">Ayuda</span>`
  + `<p><small>Foco: ${orden.map((t, i) => `<span class="%n!==${i}?cv-oculto%">${t}</span>`).join('')}</small></p>%controles%`;

export const A30_TRAP_FOCUS: LiveCodeConfig = {
  title: 'cdkTrapFocus: el foco no se escapa del modal',
  steps: [
    {
      caption: 'Un modal sin trampa, ya abierto. Tu turno: presiona Tab. El foco empieza afuera y al tercer Tab se escapa a «Ayuda».',
      files: [MODAL_TS(false), MODAL_HTML(false)],
      active: 'app.html',
      highlight: [2],
      preview: MODAL(['«Hacer pedido»', '«Confirmar»', '«Cancelar»', '«Ayuda», fuera del modal']),
      controls: [{ kind: 'boton', text: 'Tab', op: 'sumar', max: 3 }, { kind: 'boton', text: 'Volver a abrir', op: 'reiniciar' }],
    },
    {
      caption: 'Línea 4: cdkTrapFocus y cdkTrapFocusAutoCapture. Tu turno: al abrir el foco ya está en «Confirmar», y Tab da la vuelta sin salir.',
      files: [MODAL_TS(true), MODAL_HTML(true)],
      active: 'app.html',
      highlight: [3],
      start: 1,
      preview: MODAL(['', '«Confirmar»', '«Cancelar»']),
      controls: [{ kind: 'boton', text: 'Tab', op: 'poner', valor: 2 }, { kind: 'boton', text: 'Tab otra vez', op: 'poner', valor: 1 }],
    },
    {
      caption: '(keydown.escape) cierra con Escape. En la prueba, el foco volvió solo a «Hacer pedido».',
      files: [MODAL_TS(true), MODAL_HTML(true)],
      active: 'app.html',
      highlight: [3],
      preview: '<span class="cv-btn-falso cv-on">Hacer pedido</span> <span class="cv-btn-falso">Ayuda</span><p><small>Foco: «Hacer pedido»</small></p>',
    },
  ],
};

// Tema 4: aria-live y LiveAnnouncer.
const ANUNCIO_TS = (announcer: boolean) => comp(
  announcer ? ["import { Component, inject, signal } from '@angular/core';", "import { LiveAnnouncer } from '@angular/cdk/a11y';"] : [SIGNAL],
  [],
  [
    ...(announcer ? ['  private announcer = inject(LiveAnnouncer);'] : []),
    '  cantidad = signal(0);',
    '',
    '  agregar() {',
    '    this.cantidad.update(n => n + 1);',
    ...(announcer ? ["    this.announcer.announce('Pan de bono agregado al carrito');"] : []),
    '  }',
  ]);
const ANUNCIO_HTML = (live: boolean) => f('app.html', '<button (click)="agregar()">Agregar pan de bono</button>', live ? '<p aria-live="polite">Carrito: {{ cantidad() }} productos</p>' : '<p>Carrito: {{ cantidad() }} productos</p>');
const CARRITO = (dice: string) => '%controles%<p>Carrito: %n% productos</p>' + `<p class="%n===0?cv-oculto%"><small>El lector dice: ${dice}</small></p>`;

export const A30_LIVE_ANNOUNCER: LiveCodeConfig = {
  title: 'aria-live y LiveAnnouncer: avisar lo que cambió',
  steps: [
    {
      caption: 'Tu turno: agrega. El número cambia, pero el foco sigue en el botón y el lector no dice nada del carrito.',
      files: [ANUNCIO_TS(false), ANUNCIO_HTML(false)],
      active: 'app.html',
      preview: CARRITO('(nada)'),
      controls: [{ kind: 'boton', text: 'Agregar pan de bono', op: 'sumar' }],
    },
    {
      caption: 'Línea 2: aria-live="polite" convierte el párrafo en zona viva. Tu turno: cada cambio se lee en voz alta.',
      files: [ANUNCIO_TS(false), ANUNCIO_HTML(true)],
      active: 'app.html',
      highlight: [1],
      preview: CARRITO('«Carrito: %n% productos»'),
      controls: [{ kind: 'boton', text: 'Agregar pan de bono', op: 'sumar' }],
    },
    {
      caption: 'Líneas 2, 9 y 14: LiveAnnouncer anuncia un mensaje que no está escrito en la página. Por dentro creó su propio <div aria-live="polite"> escondido.',
      files: [ANUNCIO_TS(true), ANUNCIO_HTML(true)],
      active: 'app.ts',
      highlight: [1, 8, 13],
      preview: CARRITO('«Pan de bono agregado al carrito»'),
      controls: [{ kind: 'boton', text: 'Agregar pan de bono', op: 'sumar' }],
    },
  ],
};

// Tema 5: Angular Aria (instalado y probado).
const ARIA_TS = comp(["import { Component } from '@angular/core';", "import { Tab, TabContent, TabList, TabPanel, Tabs } from '@angular/aria/tabs';"], ['Tabs', 'TabList', 'Tab', 'TabPanel', 'TabContent'], []);
const ARIA_HTML = f('app.html',
  '<div ngTabs>',
  '  <div ngTabList selectedTab="bono">',
  '    <button ngTab value="bono">Pan de bono</button>',
  '    <button ngTab value="almojabana">Almojábana</button>',
  '  </div>',
  '  <div ngTabPanel value="bono">',
  '    <ng-template ngTabContent>Queso costeño y almidón de yuca.</ng-template>',
  '  </div>',
  '  <div ngTabPanel value="almojabana">',
  '    <ng-template ngTabContent>Cuajada y harina de maíz.</ng-template>',
  '  </div>',
  '</div>',
);
const PESTANAS = `<p><span class="cv-btn-falso ${on(0)}">Pan de bono</span> <span class="cv-btn-falso ${on(1)}">Almojábana</span></p><p class="%n!==0?cv-oculto%">Queso costeño y almidón de yuca.</p><p class="%n!==1?cv-oculto%">Cuajada y harina de maíz.</p>`;

export const A30_ANGULAR_ARIA: LiveCodeConfig = {
  title: 'Angular Aria: pestañas accesibles sin escribir el teclado a mano',
  steps: [
    {
      caption: 'Las pestañas de @angular/aria/tabs: cada ngTab se une con el ngTabPanel del mismo value. Se abre la de selectedTab.',
      files: [ARIA_TS, ARIA_HTML],
      active: 'app.html',
      highlight: [1, 2, 3, 5, 8],
      preview: PESTANAS,
    },
    {
      caption: 'Lo que pusieron ellas en la página (F12): role="tab", aria-selected y role="tabpanel". No escribiste ninguno.',
      files: [ARIA_TS, ARIA_HTML, f('Elementos (F12)',
        '<div role="tablist" aria-orientation="horizontal">',
        '  <button role="tab" aria-selected="true" tabindex="0">Pan de bono</button>',
        '  <button role="tab" aria-selected="false" tabindex="-1">Almojábana</button>',
        '</div>',
        '<div role="tabpanel">Queso costeño y almidón de yuca.</div>',
        '<div role="tabpanel" inert="true"></div>',
      )],
      active: 'Elementos (F12)',
      highlight: [0, 1, 2, 4],
      preview: PESTANAS,
    },
    {
      caption: 'Tu turno: con el foco en las pestañas, las flechas cambian de pestaña y su panel se abre solo.',
      files: [ARIA_TS, ARIA_HTML],
      active: 'app.html',
      preview: PESTANAS + '%controles%',
      controls: [poner('Flecha izquierda', 0), poner('Flecha derecha', 1)],
    },
  ],
};

// Tema 6: axe-core (instalado y probado).
const AXE_SPEC = f('e2e/a11y.spec.ts',
  "import { test, expect } from '@playwright/test';",
  "import AxeBuilder from '@axe-core/playwright';",
  '',
  "test('la página no tiene problemas de accesibilidad', async ({ page }) => {",
  "  await page.goto('/');",
  '  const resultado = await new AxeBuilder({ page }).analyze();',
  '  const reglasRotas = resultado.violations.map(v => v.id);',
  '  expect(reglasRotas).toEqual([]);',
  '});',
);
const AXE_HTML = (bien: boolean) => f('app.html',
  '<main>',
  '  <h1>Pan de bono</h1>',
  bien ? '  <img src="pan-de-bono.jpg" alt="Pan de bono recién horneado" />' : '  <img src="pan-de-bono.jpg" />',
  bien
    ? '  <button (click)="unidades.set(unidades() + 1)" aria-label="Agregar pan de bono"><span class="icono-mas"></span></button>'
    : '  <button (click)="unidades.set(unidades() + 1)"><span class="icono-mas"></span></button>',
  '  <p>Unidades: {{ unidades() }}</p>',
  '</main>',
);

export const A30_AXE: LiveCodeConfig = {
  title: 'Pruebas automáticas de accesibilidad con axe-core',
  steps: [
    {
      caption: 'Una página con una imagen sin alt y un botón que solo tiene un ícono vacío. A la vista, nada parece roto.',
      files: [AXE_HTML(false), AXE_SPEC],
      active: 'app.html',
      highlight: [2, 3],
      preview: '<h1>Pan de bono</h1><p><small>(imagen)</small></p><span class="cv-btn-falso">&nbsp;</span><p>Unidades: 0</p>',
    },
    {
      caption: 'La prueba: AxeBuilder revisa la página abierta y violations es la lista de reglas rotas. Falla con dos.',
      files: [AXE_HTML(false), AXE_SPEC],
      active: 'e2e/a11y.spec.ts',
      highlight: [5, 6, 7],
      output: { cmd: 'npx playwright test e2e/a11y.spec.ts', lines: [
        '  ✘  1 e2e/a11y.spec.ts:4:5 › la página no tiene problemas de accesibilidad (599ms)',
        '    Error: expect(received).toEqual(expected) // deep equality',
        '    - Array []',
        '    + Array [',
        '    +   "button-name",',
        '    +   "image-alt",',
        '    + ]',
        '  1 failed',
      ] },
    },
    {
      caption: 'Líneas 3 y 4: la imagen recibe alt y el botón aria-label. La prueba pasa.',
      files: [AXE_HTML(true), AXE_SPEC],
      active: 'app.html',
      highlight: [2, 3],
      output: { cmd: 'npx playwright test e2e/a11y.spec.ts', lines: [
        '  ✓  1 e2e/a11y.spec.ts:4:5 › la página no tiene problemas de accesibilidad (849ms)',
        '  1 passed (2.2s)',
      ] },
    },
  ],
};

// Tema 7: navegación solo con teclado (orden real medido con Playwright).
const TECLADO_HTML = f('app.html',
  '<nav>',
  '  <a href="/">Inicio</a>',
  '  <a href="/pedido">Pedido</a>',
  '</nav>',
  '<h1>Pan de bono</h1>',
  '<span (click)="unidades.set(unidades() + 1)">Agregar (span)</span>',
  '<button (click)="unidades.set(unidades() + 1)">Agregar</button>',
  '<label>Cantidad <input type="number" /></label>',
  '<p>Unidades: {{ unidades() }}</p>',
);
const ESTILOS = f('styles.css', ':focus-visible {', '  outline: 3px solid #8a4b08;', '  outline-offset: 2px;', '}');
const ORDEN = '<p><span class="cv-btn-falso ' + on(1) + '">Inicio</span> <span class="cv-btn-falso ' + on(2) + '">Pedido</span></p><h1>Pan de bono</h1>'
  + `<p>Agregar (span) <span class="cv-btn-falso ${on(3)}">Agregar</span> Cantidad <span class="cv-btn-falso ${on(4)}">     </span></p>`
  + '<p><small>Foco: <span class="%n!==0?cv-oculto%">ninguno</span><span class="%n!==1?cv-oculto%">«Inicio»</span><span class="%n!==2?cv-oculto%">«Pedido»</span><span class="%n!==3?cv-oculto%">«Agregar»</span><span class="%n!==4?cv-oculto%">el campo Cantidad</span></small></p>%controles%';

export const A30_TECLADO: LiveCodeConfig = {
  title: 'Navegar solo con el teclado',
  steps: [
    {
      caption: 'Tu turno: presiona Tab. Es el orden real de la prueba: el título y el <span> se saltan.',
      files: [comp([SIGNAL], [], ['  unidades = signal(0);']), TECLADO_HTML],
      active: 'app.html',
      highlight: [5],
      preview: ORDEN,
      controls: [{ kind: 'boton', text: 'Tab', op: 'sumar', max: 4 }, { kind: 'boton', text: 'Shift+Tab', op: 'restar', min: 1 }],
    },
    {
      caption: 'styles.css: :focus-visible pinta un borde café de 3 px cuando el foco llega con el teclado (con el mouse, no).',
      files: [comp([SIGNAL], [], ['  unidades = signal(0);']), TECLADO_HTML, ESTILOS],
      active: 'styles.css',
      highlight: [0, 1, 2],
      start: 3,
      preview: ORDEN,
      controls: [{ kind: 'boton', text: 'Tab', op: 'sumar', max: 4 }, { kind: 'boton', text: 'Shift+Tab', op: 'restar', min: 1 }],
    },
  ],
};

// Tema 8: el error más común (salida real de ng test).
const SPEC_BOTON = f('boton.spec.ts',
  "import { render, screen } from '@testing-library/angular';",
  "import { Boton } from './boton';",
  '',
  "describe('Boton', () => {",
  "  it('tiene un botón para agregar pan de bono', async () => {",
  '    await render(Boton);',
  "    expect(screen.getByRole('button', { name: 'Agregar pan de bono' })).toBeTruthy();",
  '  });',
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
      caption: 'Un botón que solo muestra «+». Se ve claro, pero el lector solo puede decir «más, botón».',
      files: [BOTON(false), SPEC_BOTON],
      active: 'boton.ts',
      highlight: [4],
      preview: '<span class="cv-btn-falso">+</span>',
    },
    {
      caption: 'La prueba busca el botón por su rol y su nombre, como lo buscaría el lector. ng test falla: hay un botón, pero se llama «+».',
      files: [BOTON(false), SPEC_BOTON],
      active: 'boton.spec.ts',
      highlight: [6],
      output: { cmd: 'ng test --watch=false', lines: [
        'TestingLibraryElementError: Unable to find an accessible element with the role "button" and name "Agregar pan de bono"',
        'Here are the accessible roles:',
        '  button:',
        '  Name "+":',
        ' Test Files  1 failed (1)',
        '      Tests  1 failed (1)',
      ] },
    },
    {
      caption: 'boton.ts, línea 5: aria-label le da el nombre. La prueba pasa y el lector dice «Agregar pan de bono, botón».',
      files: [BOTON(true), SPEC_BOTON],
      active: 'boton.ts',
      highlight: [4],
      output: { cmd: 'ng test --watch=false', lines: [' Test Files  1 passed (1)', '      Tests  1 passed (1)'] },
    },
  ],
};
