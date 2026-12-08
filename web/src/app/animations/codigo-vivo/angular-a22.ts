import { LiveCodeConfig, LiveFile } from './codigo-vivo-model';

// Capítulo 22 de Angular: pruebas unitarias con Vitest (el runner que trae ng new desde
// Angular 21). Probado con Angular 22.3.2 y Vitest (8 dic 2026; el laboratorio tenía Vitest 4.1.12 instalado aunque package.json pide ^5.0.0): cada archivo .spec.ts
// de estas animaciones se ejecutó con `ng test --watch=false` y las salidas son las reales
// (sin las líneas de hora y duración): describe/it/expect, TestBed.inject, ComponentFixture
// y whenStable, @testing-library/angular 19.6 (render, screen.getByRole, fireEvent),
// signals y computed, HttpTestingController con provideHttpClientTesting, httpResource con
// TestBed.tick(), y el fallo real al revisar antes de whenStable.

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });
/** Líneas (desde 0) que contienen alguno de los textos. */
const hl = (file: LiveFile, ...partes: string[]): number[] =>
  file.code.split('\n').flatMap((l, i) => (partes.some(p => l.includes(p)) ? [i] : []));
const ok = (archivos: number, pruebas: number, ...lineas: string[]) => [
  ...lineas,
  '',
  ` Test Files  ${archivos} passed (${archivos})`,
  `      Tests  ${pruebas} passed (${pruebas})`,
];
const NG_TEST = 'ng test --watch=false';

// Tema 1 · Vitest
const PACKAGE = f('package.json',
  '  "devDependencies": {',
  '    "@angular/build": "^22.3.0",',
  '    "@angular/cli": "^22.3.0",',
  '    "@angular/compiler-cli": "^22.3.0",',
  '    "jsdom": "^31.0.0",',
  '    "prettier": "^3.8.1",',
  '    "typescript": "~6.0.2",',
  '    "vitest": "^5.0.0"',
  '  }',
);
const ANGULAR_JSON = f('angular.json',
  '        "test": {',
  '          "builder": "@angular/build:unit-test"',
  '        }',
);

export const A22_VITEST: LiveCodeConfig = {
  title: 'Vitest: el runner que trae ng new',
  steps: [
    {
      caption: 'ng new ya instala Vitest (corre las pruebas) y jsdom (un navegador de mentira para las pruebas).',
      files: [PACKAGE],
      active: 'package.json',
      highlight: hl(PACKAGE, 'jsdom', 'vitest'),
    },
    {
      caption: 'En angular.json, ng test usa el builder unit-test, que corre Vitest.',
      files: [PACKAGE, ANGULAR_JSON],
      active: 'angular.json',
      highlight: [1],
    },
    {
      caption: 'ng test --watch=false corre todas las pruebas una vez. El proyecto nuevo trae 2 pruebas en app.spec.ts.',
      files: [PACKAGE, ANGULAR_JSON],
      active: 'angular.json',
      output: { cmd: NG_TEST, lines: ok(1, 2) },
    },
  ],
};

// Tema 2 · describe, it y expect
const SUMA = f('suma.spec.ts',
  'function sumar(a: number, b: number) {',
  '  return a + b;',
  '}',
  '',
  "describe('sumar', () => {",
  "  it('suma dos precios', () => {",
  '    expect(sumar(2500, 2200)).toBe(4700);',
  '  });',
  '});',
);

export const A22_DESCRIBE: LiveCodeConfig = {
  title: 'describe, it y expect',
  steps: [
    {
      caption: 'Una prueba usa tu código. Aquí, una función que suma dos precios.',
      files: [SUMA],
      active: 'suma.spec.ts',
      highlight: [0, 1, 2],
    },
    {
      caption: 'describe agrupa pruebas con un nombre; it es una prueba y su nombre dice qué revisa.',
      files: [SUMA],
      active: 'suma.spec.ts',
      highlight: [4, 5],
    },
    {
      caption: 'expect(...).toBe(...) es la revisión: «espero que dé 4700».',
      files: [SUMA],
      active: 'suma.spec.ts',
      highlight: [6],
    },
    {
      caption: 'Con --reporters=verbose, Vitest muestra el nombre de cada prueba que pasó.',
      files: [SUMA],
      active: 'suma.spec.ts',
      output: { cmd: NG_TEST + ' --reporters=verbose', lines: ok(1, 1, ' ✓  mi-primera-app  src/app/suma.spec.ts > sumar > suma dos precios 0ms') },
    },
  ],
};

// Tema 3 · TestBed y TestBed.inject
const CARRITO = f('carrito.ts',
  "import { computed, Injectable, signal } from '@angular/core';",
  '',
  'export interface Producto {',
  '  nombre: string;',
  '  precio: number;',
  '}',
  '',
  "@Injectable({ providedIn: 'root' })",
  'export class Carrito {',
  '  private readonly lista = signal<Producto[]>([]);',
  '  readonly items = this.lista.asReadonly();',
  '  readonly total = computed(() => this.lista().reduce((suma, p) => suma + p.precio, 0));',
  '',
  '  agregar(p: Producto) {',
  '    this.lista.update((lista) => [...lista, p]);',
  '  }',
  '}',
);
const carritoSpec = (...pruebas: string[]) => f('carrito.spec.ts',
  "import { TestBed } from '@angular/core/testing';",
  "import { Carrito } from './carrito';",
  '',
  "describe('Carrito', () => {",
  '  let carrito: Carrito;',
  '',
  '  beforeEach(() => {',
  '    carrito = TestBed.inject(Carrito);',
  '  });',
  '',
  "  it('empieza vacío', () => {",
  '    expect(carrito.items()).toEqual([]);',
  '  });',
  ...pruebas,
  '});',
);
const SPEC_INJECT = carritoSpec();

export const A22_TESTBED: LiveCodeConfig = {
  title: 'TestBed y TestBed.inject: pedir un servicio en la prueba',
  steps: [
    {
      caption: 'El servicio que se va a probar: un carrito con una lista y un total.',
      files: [CARRITO],
      active: 'carrito.ts',
      highlight: hl(CARRITO, 'export class Carrito', 'agregar(p'),
    },
    {
      caption: 'TestBed arma un Angular pequeño para la prueba. TestBed.inject(Carrito) pide el servicio, como inject() en un componente.',
      files: [CARRITO, SPEC_INJECT],
      active: 'carrito.spec.ts',
      highlight: hl(SPEC_INJECT, 'TestBed.inject'),
    },
    {
      caption: 'beforeEach corre antes de cada it: cada prueba recibe un carrito nuevo. toEqual compara el contenido de listas y objetos.',
      files: [CARRITO, SPEC_INJECT],
      active: 'carrito.spec.ts',
      highlight: hl(SPEC_INJECT, 'beforeEach', 'toEqual'),
      output: { cmd: NG_TEST, lines: ok(1, 1) },
    },
  ],
};

// Tema 4 · ComponentFixture y whenStable
const APP = f('app.ts',
  "import { Component, inject } from '@angular/core';",
  "import { Carrito } from './carrito';",
  '',
  '@Component({',
  "  selector: 'app-root',",
  "  templateUrl: './app.html',",
  '})',
  'export class App {',
  '  carrito = inject(Carrito);',
  '}',
);
const APP_HTML = f('app.html',
  "<button (click)=\"carrito.agregar({ nombre: 'Pan de bono', precio: 2500 })\">Agregar pan de bono</button>",
  '<p>Productos: {{ carrito.items().length }}</p>',
  '<p>Total: {{ carrito.total() }}</p>',
);
const appSpec = (conEspera: boolean) => f('app.spec.ts',
  "import { ComponentFixture, TestBed } from '@angular/core/testing';",
  "import { App } from './app';",
  '',
  "describe('App', () => {",
  '  let fixture: ComponentFixture<App>;',
  '',
  '  beforeEach(async () => {',
  '    fixture = TestBed.createComponent(App);',
  '    await fixture.whenStable();',
  '  });',
  '',
  "  it('al tocar el botón el total sube a 2500', async () => {",
  '    const pagina = fixture.nativeElement as HTMLElement;',
  "    pagina.querySelector('button')!.click();",
  ...(conEspera ? ['    await fixture.whenStable();'] : []),
  "    expect(pagina.textContent).toContain('Total: 2500');",
  '  });',
  '});',
);
const SPEC_APP = appSpec(true);
const SPEC_APP_MAL = appSpec(false);
const PAGINA = '<span class="cv-btn-falso">Agregar pan de bono</span><p>Productos: 1</p><p>Total: 2500</p>';

export const A22_FIXTURE: LiveCodeConfig = {
  title: 'ComponentFixture y whenStable: probar un componente',
  steps: [
    {
      caption: 'El componente: un botón que agrega un pan de bono al carrito y muestra el total.',
      files: [CARRITO, APP, APP_HTML],
      active: 'app.html',
      preview: PAGINA,
    },
    {
      caption: 'createComponent crea el componente y devuelve un ComponentFixture: el componente con su HTML, listo para tocarlo.',
      files: [CARRITO, APP, APP_HTML, SPEC_APP],
      active: 'app.spec.ts',
      highlight: hl(SPEC_APP, 'ComponentFixture<App>', 'createComponent'),
    },
    {
      caption: 'whenStable() espera a que Angular termine de pintar. nativeElement es el HTML, como lo vería el navegador.',
      files: [CARRITO, APP, APP_HTML, SPEC_APP],
      active: 'app.spec.ts',
      highlight: hl(SPEC_APP, 'whenStable', 'nativeElement'),
    },
    {
      caption: 'Se toca el botón con click(), se espera otra vez y se revisa el texto con toContain.',
      files: [CARRITO, APP, APP_HTML, SPEC_APP],
      active: 'app.spec.ts',
      highlight: hl(SPEC_APP, ".click()", 'toContain'),
      output: { cmd: NG_TEST, lines: ok(1, 1) },
    },
  ],
};

// Tema 5 · Angular Testing Library
const SPEC_ATL = f('app.spec.ts',
  "import { fireEvent, render, screen } from '@testing-library/angular';",
  "import { App } from './app';",
  '',
  "describe('App con Testing Library', () => {",
  "  it('agrega un pan de bono', async () => {",
  '    await render(App);',
  "    fireEvent.click(screen.getByRole('button', { name: 'Agregar pan de bono' }));",
  "    expect(await screen.findByText('Total: 2500')).toBeTruthy();",
  '  });',
  '});',
);

export const A22_TESTING_LIBRARY: LiveCodeConfig = {
  title: 'Angular Testing Library: probar como lo usa una persona',
  steps: [
    {
      caption: 'render(App) crea el componente y espera a que se pinte. Reemplaza createComponent y whenStable.',
      files: [CARRITO, APP, APP_HTML, SPEC_ATL],
      active: 'app.spec.ts',
      highlight: hl(SPEC_ATL, "from '@testing-library/angular'", 'render(App)'),
    },
    {
      caption: "screen.getByRole busca como una persona: «el botón que dice Agregar pan de bono». fireEvent.click lo toca.",
      files: [CARRITO, APP, APP_HTML, SPEC_ATL],
      active: 'app.spec.ts',
      highlight: hl(SPEC_ATL, 'getByRole'),
    },
    {
      caption: 'findByText espera hasta que aparezca el texto (o falla si no llega). No hace falta whenStable.',
      files: [CARRITO, APP, APP_HTML, SPEC_ATL],
      active: 'app.spec.ts',
      highlight: hl(SPEC_ATL, 'findByText'),
      output: { cmd: NG_TEST + ' --reporters=verbose', lines: ok(1, 1, ' ✓  mi-primera-app  src/app/app.spec.ts > App con Testing Library > agrega un pan de bono 1030ms') },
    },
  ],
};

// Tema 6 · signals y computed
const SPEC_SIGNALS = carritoSpec(
  '',
  "  it('el total (computed) sigue a los productos', () => {",
  "    carrito.agregar({ nombre: 'Pan de bono', precio: 2500 });",
  '    expect(carrito.total()).toBe(2500);',
  "    carrito.agregar({ nombre: 'Almojábana', precio: 2200 });",
  '    expect(carrito.total()).toBe(4700);',
  '  });',
);

export const A22_SIGNALS: LiveCodeConfig = {
  title: 'Probar signals y computed',
  steps: [
    {
      caption: 'Un signal se lee en la prueba igual que en el código: llamándolo. items() y total() son signals.',
      files: [CARRITO, SPEC_SIGNALS],
      active: 'carrito.spec.ts',
      highlight: hl(SPEC_SIGNALS, "it('el total", "agregar({ nombre: 'Pan", 'toBe(2500)'),
    },
    {
      caption: 'Después de agregar otro producto, el computed ya trae el total nuevo. No hay que esperar nada.',
      files: [CARRITO, SPEC_SIGNALS],
      active: 'carrito.spec.ts',
      highlight: hl(SPEC_SIGNALS, 'Almojábana', 'toBe(4700)'),
      output: { cmd: NG_TEST, lines: ok(1, 2) },
    },
  ],
};

// Tema 7 · HttpTestingController
const CATALOGO = f('catalogo.ts',
  "import { inject, Injectable } from '@angular/core';",
  "import { HttpClient } from '@angular/common/http';",
  '',
  'interface Producto {',
  '  nombre: string;',
  '  precio: number;',
  '}',
  '',
  "@Injectable({ providedIn: 'root' })",
  'export class Catalogo {',
  '  private http = inject(HttpClient);',
  '',
  '  productos() {',
  "    return this.http.get<Producto[]>('/api/productos');",
  '  }',
  '}',
);
const SPEC_HTTP = f('catalogo.spec.ts',
  "import { TestBed } from '@angular/core/testing';",
  "import { provideHttpClient } from '@angular/common/http';",
  "import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';",
  "import { Catalogo } from './catalogo';",
  '',
  "describe('Catalogo', () => {",
  '  let http: HttpTestingController;',
  '',
  '  beforeEach(() => {',
  '    TestBed.configureTestingModule({',
  '      providers: [provideHttpClient(), provideHttpClientTesting()],',
  '    });',
  '    http = TestBed.inject(HttpTestingController);',
  '  });',
  '',
  '  afterEach(() => http.verify());',
  '',
  "  it('pide /api/productos con GET', () => {",
  '    let recibidos: unknown;',
  '    TestBed.inject(Catalogo).productos().subscribe((lista) => (recibidos = lista));',
  "    const pedido = http.expectOne('/api/productos');",
  "    expect(pedido.request.method).toBe('GET');",
  "    pedido.flush([{ nombre: 'Mantecada', precio: 3000 }]);",
  "    expect(recibidos).toEqual([{ nombre: 'Mantecada', precio: 3000 }]);",
  '  });',
  '});',
);

export const A22_HTTP: LiveCodeConfig = {
  title: 'Probar HTTP con HttpTestingController',
  steps: [
    {
      caption: 'El servicio pide la lista de productos al servidor con HttpClient.',
      files: [CATALOGO],
      active: 'catalogo.ts',
      highlight: hl(CATALOGO, 'http.get'),
    },
    {
      caption: 'provideHttpClientTesting cambia el servidor real por uno de mentira: ninguna petición sale de verdad.',
      files: [CATALOGO, SPEC_HTTP],
      active: 'catalogo.spec.ts',
      highlight: hl(SPEC_HTTP, 'providers:', 'TestBed.inject(HttpTestingController)'),
    },
    {
      caption: 'expectOne revisa que se pidió esa dirección una vez. flush responde con los datos que tú decides.',
      files: [CATALOGO, SPEC_HTTP],
      active: 'catalogo.spec.ts',
      highlight: hl(SPEC_HTTP, 'expectOne', 'request.method', 'flush', 'toEqual'),
    },
    {
      caption: 'verify() en afterEach falla si quedó alguna petición sin responder.',
      files: [CATALOGO, SPEC_HTTP],
      active: 'catalogo.spec.ts',
      highlight: hl(SPEC_HTTP, 'verify'),
      output: { cmd: NG_TEST, lines: ok(1, 1) },
    },
  ],
};

// Tema 8 · httpResource
const PRODUCTOS = f('productos.ts',
  "import { Injectable } from '@angular/core';",
  "import { httpResource } from '@angular/common/http';",
  '',
  'interface Producto {',
  '  nombre: string;',
  '  precio: number;',
  '}',
  '',
  "@Injectable({ providedIn: 'root' })",
  'export class Productos {',
  "  lista = httpResource<Producto[]>(() => '/api/productos');",
  '}',
);
const SPEC_RESOURCE = f('productos.spec.ts',
  "import { ApplicationRef } from '@angular/core';",
  "import { TestBed } from '@angular/core/testing';",
  "import { provideHttpClient } from '@angular/common/http';",
  "import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';",
  "import { Productos } from './productos';",
  '',
  "describe('Productos', () => {",
  "  it('httpResource guarda la respuesta en value()', async () => {",
  '    TestBed.configureTestingModule({',
  '      providers: [provideHttpClient(), provideHttpClientTesting()],',
  '    });',
  '    const http = TestBed.inject(HttpTestingController);',
  '    const productos = TestBed.inject(Productos);',
  '    TestBed.tick();',
  "    http.expectOne('/api/productos').flush([{ nombre: 'Mantecada', precio: 3000 }]);",
  '    await TestBed.inject(ApplicationRef).whenStable();',
  "    expect(productos.lista.value()).toEqual([{ nombre: 'Mantecada', precio: 3000 }]);",
  '  });',
  '});',
);

export const A22_HTTP_RESOURCE: LiveCodeConfig = {
  title: 'Probar httpResource',
  steps: [
    {
      caption: 'httpResource usa HttpClient por dentro, así que se prueba con el mismo servidor de mentira.',
      files: [PRODUCTOS, SPEC_RESOURCE],
      active: 'productos.spec.ts',
      highlight: hl(SPEC_RESOURCE, 'providers:'),
    },
    {
      caption: 'httpResource no pide apenas se crea: TestBed.tick() hace que Angular arranque la petición.',
      files: [PRODUCTOS, SPEC_RESOURCE],
      active: 'productos.spec.ts',
      highlight: hl(SPEC_RESOURCE, 'TestBed.tick'),
    },
    {
      caption: 'Se responde con flush, se espera con whenStable y value() ya tiene la lista.',
      files: [PRODUCTOS, SPEC_RESOURCE],
      active: 'productos.spec.ts',
      highlight: hl(SPEC_RESOURCE, 'flush', 'whenStable', 'value()'),
      output: { cmd: NG_TEST, lines: ok(1, 1) },
    },
  ],
};

// Tema 9 · El error más común
export const A22_SIN_WHENSTABLE: LiveCodeConfig = {
  title: 'El error de revisar antes de whenStable',
  steps: [
    {
      caption: 'Se quitó el await fixture.whenStable() que va después del clic.',
      files: [CARRITO, APP, APP_HTML, SPEC_APP_MAL],
      active: 'app.spec.ts',
      highlight: hl(SPEC_APP_MAL, '.click()', 'toContain'),
    },
    {
      caption: 'La prueba falla: Expected es lo que se esperaba y Received lo que había. La página todavía decía Total: 0.',
      files: [CARRITO, APP, APP_HTML, SPEC_APP_MAL],
      active: 'app.spec.ts',
      output: {
        cmd: NG_TEST,
        lines: [
          ' FAIL   mi-primera-app  src/app/app.spec.ts > App > al tocar el botón el total sube a 2500',
          "AssertionError: expected 'Agregar pan de bonoProductos: 0Total:…' to contain 'Total: 2500'",
          '',
          'Expected: "Total: 2500"',
          'Received: "Agregar pan de bonoProductos: 0Total: 0"',
          '',
          ' ❯ src/app/app.spec.ts:15:32',
          "     14|     pagina.querySelector('button')!.click();",
          "     15|     expect(pagina.textContent).toContain('Total: 2500');",
          '       |                                ^',
          '',
          ' Test Files  1 failed (1)',
          '      Tests  1 failed (1)',
        ],
      },
    },
    {
      caption: 'El clic cambió el carrito, pero Angular pinta la página un instante después. Con la espera, la prueba pasa.',
      files: [CARRITO, APP, APP_HTML, SPEC_APP],
      active: 'app.spec.ts',
      highlight: hl(SPEC_APP, 'await fixture.whenStable();').slice(1),
      output: { cmd: NG_TEST, lines: ok(1, 1) },
    },
  ],
};
