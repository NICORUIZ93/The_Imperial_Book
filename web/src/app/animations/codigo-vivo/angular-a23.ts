import { LiveCodeConfig, LiveFile } from './codigo-vivo-model';

// Capítulo 23 de Angular: pruebas de punta a punta (E2E) con Playwright. Probado el
// 8 dic 2026 con Angular 22.3.2 y Playwright 1.58.2 (Chromium): la tienda de estas
// animaciones se compiló con ng build y se sirvió en el laboratorio; cada archivo de
// e2e/ se corrió con `playwright test` y las salidas son las reales (los tiempos entre
// paréntesis cambian en cada corrida). En el laboratorio no se ejecutó
// `npm init playwright` (Playwright ya estaba instalado) ni Cypress.

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });
/** Líneas (desde 0) que contienen alguno de los textos. */
const hl = (file: LiveFile, ...partes: string[]): number[] =>
  file.code.split('\n').flatMap((l, i) => (partes.some(p => l.includes(p)) ? [i] : []));
const PW = 'npx playwright test';

const APP = f('app.ts',
  "import { Component, computed, signal } from '@angular/core';",
  '',
  'interface Producto {',
  '  id: number;',
  '  nombre: string;',
  '  precio: number;',
  '}',
  '',
  '@Component({',
  "  selector: 'app-root',",
  "  templateUrl: './app.html',",
  '})',
  'export class App {',
  '  productos = signal<Producto[]>([]);',
  '  carrito = signal<Producto[]>([]);',
  '  total = computed(() => this.carrito().reduce((suma, p) => suma + p.precio, 0));',
  '',
  '  constructor() {',
  '    // Simula un servidor lento: los productos llegan después de 1 segundo.',
  '    setTimeout(() => this.productos.set([',
  "      { id: 1, nombre: 'Pan de bono', precio: 2500 },",
  "      { id: 2, nombre: 'Almojábana', precio: 2200 },",
  "      { id: 3, nombre: 'Mantecada', precio: 3000 },",
  '    ]), 1000);',
  '  }',
  '',
  '  agregar(p: Producto) {',
  '    this.carrito.update((lista) => [...lista, p]);',
  '  }',
  '}',
);
const appHtml = (clase: string) => f('app.html',
  '<h1>Panadería La Espiga</h1>',
  '@if (productos().length === 0) {',
  '  <p>Cargando productos…</p>',
  '}',
  '<ul>',
  '  @for (p of productos(); track p.id) {',
  '    <li>',
  '      {{ p.nombre }}: {{ p.precio }}',
  `      <button class="${clase}" (click)="agregar(p)">Agregar {{ p.nombre }}</button>`,
  '    </li>',
  '  }',
  '</ul>',
  '<p>En el carrito: {{ carrito().length }}</p>',
  '<p>Total: {{ total() }}</p>',
);
const HTML = appHtml('boton-azul');
const HTML_VERDE = appHtml('boton-verde');
const PAGINA = (n: number, total: number) => '<h1>Panadería La Espiga</h1><ul>'
  + ['Pan de bono: 2500', 'Almojábana: 2200', 'Mantecada: 3000']
    .map(t => `<li>${t} <span class="cv-btn-falso">Agregar ${t.split(':')[0]}</span></li>`).join('')
  + `</ul><p>En el carrito: ${n}</p><p>Total: ${total}</p>`;

const CONFIG = f('playwright.config.ts',
  "import { defineConfig } from '@playwright/test';",
  '',
  'export default defineConfig({',
  "  testDir: './e2e',",
  "  use: { baseURL: 'http://localhost:4200' },",
  '});',
);
const SPEC = f('e2e/tienda.spec.ts',
  "import { test, expect } from '@playwright/test';",
  '',
  "test('agregar dos productos y ver el total', async ({ page }) => {",
  "  await page.goto('/');",
  "  await expect(page.getByRole('heading', { name: 'Panadería La Espiga' })).toBeVisible();",
  '',
  "  await page.getByRole('button', { name: 'Agregar Pan de bono' }).click();",
  "  await page.getByRole('button', { name: 'Agregar Mantecada' }).click();",
  '',
  "  await expect(page.getByText('En el carrito: 2')).toBeVisible();",
  "  await expect(page.getByText('Total: 5500')).toBeVisible();",
  '});',
);
const PASA_1 = [
  'Running 1 test using 1 worker',
  '',
  '  ✓  1 e2e/tienda.spec.ts:3:5 › agregar dos productos y ver el total (2.2s)',
  '',
  '  1 passed (5.1s)',
];

export const A23_E2E: LiveCodeConfig = {
  title: 'Una prueba E2E: un robot usa la tienda',
  steps: [
    {
      caption: 'La tienda que se va a probar: tres productos que llegan después de un segundo, un botón por producto y el total.',
      files: [APP, HTML],
      active: 'app.html',
      preview: PAGINA(0, 0),
    },
    {
      caption: 'Una prueba E2E abre la tienda en un navegador de verdad y la usa como una persona: entra, toca, lee.',
      files: [APP, HTML, SPEC],
      active: 'e2e/tienda.spec.ts',
      highlight: hl(SPEC, 'page.goto', '.click()', 'Total: 5500'),
      preview: PAGINA(2, 5500),
    },
    {
      caption: 'Tu turno: haz lo mismo que la prueba. Cada producto que agregas sube el total.',
      files: [APP, HTML, SPEC],
      active: 'app.html',
      start: 0,
      preview: '<h1>Panadería La Espiga</h1><p>En el carrito: %n%</p><p>Total: %n*2500%</p>%controles%',
      controls: [{ kind: 'boton', text: 'Agregar Pan de bono', op: 'sumar' }],
    },
  ],
};

export const A23_PLAYWRIGHT: LiveCodeConfig = {
  title: 'Playwright: la configuración y la primera corrida',
  steps: [
    {
      caption: 'playwright.config.ts dice dónde están las pruebas (testDir) y dónde está la aplicación (baseURL).',
      files: [CONFIG],
      active: 'playwright.config.ts',
      highlight: hl(CONFIG, 'testDir', 'baseURL'),
    },
    {
      caption: 'test crea una prueba; page es la pestaña del navegador. goto(\'/\') abre la dirección de baseURL.',
      files: [CONFIG, SPEC],
      active: 'e2e/tienda.spec.ts',
      highlight: hl(SPEC, "test('agregar", "page.goto('/')"),
    },
    {
      caption: 'Con la aplicación encendida (ng serve), npx playwright test abre el navegador, corre la prueba y dice si pasó.',
      files: [CONFIG, SPEC],
      active: 'e2e/tienda.spec.ts',
      output: { cmd: PW, lines: PASA_1 },
    },
  ],
};

export const A23_GETBYROLE: LiveCodeConfig = {
  title: 'Selectores por rol: getByRole',
  steps: [
    {
      caption: 'getByRole busca por rol y nombre visible: el encabezado h1 tiene rol heading.',
      files: [HTML, SPEC],
      active: 'e2e/tienda.spec.ts',
      highlight: hl(SPEC, "getByRole('heading'"),
    },
    {
      caption: 'Un button tiene rol button; su nombre es el texto que se ve: «Agregar Pan de bono».',
      files: [HTML, SPEC],
      active: 'e2e/tienda.spec.ts',
      highlight: hl(SPEC, "getByRole('button'"),
    },
    {
      caption: 'getByText busca un texto visible. Es lo mismo que haría una persona: leer «Total: 5500».',
      files: [HTML, SPEC],
      active: 'e2e/tienda.spec.ts',
      highlight: hl(SPEC, 'getByText'),
      output: { cmd: PW, lines: PASA_1 },
    },
  ],
};

const SPEC_ESPERA = f('e2e/espera.spec.ts',
  "import { test, expect } from '@playwright/test';",
  '',
  "test('cuenta los productos sin esperar', async ({ page }) => {",
  "  await page.goto('/');",
  "  const cuantos = await page.getByRole('listitem').count();",
  '  expect(cuantos).toBe(3);',
  '});',
  '',
  "test('cuenta los productos esperando', async ({ page }) => {",
  "  await page.goto('/');",
  "  await expect(page.getByRole('listitem')).toHaveCount(3);",
  '});',
);

export const A23_ESPERAR: LiveCodeConfig = {
  title: 'Esperar sin sleeps',
  steps: [
    {
      caption: 'Los productos llegan después de un segundo. count() cuenta lo que hay en ese instante: cero.',
      files: [APP, SPEC_ESPERA],
      active: 'e2e/espera.spec.ts',
      highlight: hl(SPEC_ESPERA, '.count()', 'toBe(3)'),
    },
    {
      caption: 'await expect(...).toHaveCount(3) vuelve a mirar hasta que haya 3 o se acabe el tiempo (5 s).',
      files: [APP, SPEC_ESPERA],
      active: 'e2e/espera.spec.ts',
      highlight: hl(SPEC_ESPERA, 'toHaveCount'),
    },
    {
      caption: 'La primera falla (recibió 0) y la segunda pasa. Ninguna necesita esperar un tiempo fijo.',
      files: [APP, SPEC_ESPERA],
      active: 'e2e/espera.spec.ts',
      output: {
        cmd: PW,
        lines: [
          'Running 2 tests using 1 worker',
          '',
          '  ✘  1 e2e/espera.spec.ts:3:5 › cuenta los productos sin esperar (422ms)',
          '  ✓  2 e2e/espera.spec.ts:9:5 › cuenta los productos esperando (2.4s)',
          '',
          '    Error: expect(received).toBe(expected) // Object.is equality',
          '',
          '    Expected: 3',
          '    Received: 0',
        ],
      },
    },
  ],
};

const SPEC_FRAGIL = f('e2e/fragil.spec.ts',
  "import { test, expect } from '@playwright/test';",
  '',
  "test('agregar con un selector frágil', async ({ page }) => {",
  "  await page.goto('/');",
  "  await page.locator('.boton-azul').first().click();",
  "  await expect(page.getByText('Total: 2500')).toBeVisible();",
  '});',
);

export const A23_SELECTOR_FRAGIL: LiveCodeConfig = {
  title: 'El error de un selector frágil',
  steps: [
    {
      caption: 'Esta prueba busca el botón por su clase de CSS. Hoy pasa.',
      files: [HTML, SPEC_FRAGIL],
      active: 'e2e/fragil.spec.ts',
      highlight: hl(SPEC_FRAGIL, "locator('.boton-azul')"),
    },
    {
      caption: 'Alguien cambia el color del botón: la clase pasa a boton-verde. La tienda funciona igual.',
      files: [HTML_VERDE, SPEC_FRAGIL],
      active: 'app.html',
      highlight: hl(HTML_VERDE, 'boton-verde'),
      preview: PAGINA(0, 0),
    },
    {
      caption: 'La prueba se rompe: espera 30 s un .boton-azul que ya no existe. Una prueba que falla sin un error real es una prueba frágil.',
      files: [HTML_VERDE, SPEC_FRAGIL],
      active: 'e2e/fragil.spec.ts',
      output: {
        cmd: PW,
        lines: [
          'Running 1 test using 1 worker',
          '',
          '  ✘  1 e2e/fragil.spec.ts:3:5 › agregar con un selector frágil (30.1s)',
          '',
          '    Test timeout of 30000ms exceeded.',
          '',
          '    Error: locator.click: Test timeout of 30000ms exceeded.',
          '    Call log:',
          "      - waiting for locator('.boton-azul').first()",
        ],
      },
    },
    {
      caption: 'La prueba con getByRole sigue pasando: busca lo que ve la persona, y eso no cambió.',
      files: [HTML_VERDE, SPEC],
      active: 'e2e/tienda.spec.ts',
      highlight: hl(SPEC, "getByRole('button'"),
      output: { cmd: PW, lines: ['Running 1 test using 1 worker', '', '  ✓  1 e2e/tienda.spec.ts:3:5 › agregar dos productos y ver el total (1.9s)', '', '  1 passed (3.2s)'] },
    },
  ],
};
