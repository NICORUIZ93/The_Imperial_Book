import { LiveCodeConfig, LiveFile, TERMINAL } from './codigo-vivo-model';

// Capítulo 11 de Angular: pruebas con Vitest (lo que trae ng new en Angular 22).
// Probado con Angular 22.3 (8 dic 2026): `ng test --watch=false`, TestBed.inject para
// un servicio, TestBed.createComponent + click + whenStable para un componente, y el
// fallo real al olvidar `await fixture.whenStable()` después del clic.

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });

const SPEC_SERVICIO = f('carrito.spec.ts',
  "import { TestBed } from '@angular/core/testing';",
  "import { Carrito } from './carrito';",
  '',
  "describe('Carrito', () => {",
  "  it('suma el precio de lo que se agrega', () => {",
  '    const carrito = TestBed.inject(Carrito);',
  "    carrito.agregar({ nombre: 'Pan', precio: 2500 });",
  "    carrito.agregar({ nombre: 'Leche', precio: 4200 });",
  '    expect(carrito.total()).toBe(6700);',
  '  });',
  '});',
);
const OK = (n: number) => `<p class="cv-on">✓ ${n} ${n === 1 ? 'prueba pasó' : 'pruebas pasaron'}</p>`;

export const NG_PRUEBA: LiveCodeConfig = {
  title: 'Una prueba: el código comprueba al código',
  steps: [
    {
      caption: 'Una prueba usa tu código y revisa el resultado. describe agrupa; it es una prueba con su nombre.',
      files: [SPEC_SERVICIO],
      active: 'carrito.spec.ts',
      highlight: [3, 4],
    },
    {
      caption: 'TestBed.inject(Carrito) pide el servicio, igual que inject() en un componente.',
      files: [SPEC_SERVICIO],
      active: 'carrito.spec.ts',
      highlight: [5],
    },
    {
      caption: 'Se usa como en la aplicación: se agregan dos productos.',
      files: [SPEC_SERVICIO],
      active: 'carrito.spec.ts',
      highlight: [6, 7],
    },
    {
      caption: 'expect(...).toBe(...) es la revisión: «espero que el total sea 6700». Si no lo es, la prueba falla.',
      files: [SPEC_SERVICIO],
      active: 'carrito.spec.ts',
      highlight: [8],
    },
    {
      caption: 'ng test corre todas las pruebas del proyecto con Vitest.',
      files: [f(TERMINAL, '$ ng test --watch=false', ' Test Files  1 passed (1)', '      Tests  1 passed (1)'), SPEC_SERVICIO],
      active: TERMINAL,
      preview: OK(1),
    },
  ],
};

const SPEC_COMP = (conEspera: boolean) => f('app.spec.ts',
  "import { TestBed } from '@angular/core/testing';",
  "import { App } from './app';",
  '',
  "describe('App', () => {",
  "  it('al tocar Agregar pan el total sube a 2500', async () => {",
  '    const fixture = TestBed.createComponent(App);',
  '    await fixture.whenStable();',
  '    const pagina = fixture.nativeElement as HTMLElement;',
  "    pagina.querySelector('button')!.click();",
  ...(conEspera ? ['    await fixture.whenStable();'] : []),
  "    expect(pagina.textContent).toContain('Total: 2500');",
  '  });',
  '});',
);

export const NG_PRUEBA_COMPONENTE: LiveCodeConfig = {
  title: 'Probar un componente como lo usaría una persona',
  steps: [
    {
      caption: 'createComponent crea el componente; nativeElement es su HTML, como lo vería el navegador.',
      files: [SPEC_COMP(true)],
      active: 'app.spec.ts',
      highlight: [5, 7],
    },
    {
      caption: 'Se toca el botón con click(), como lo haría una persona.',
      files: [SPEC_COMP(true)],
      active: 'app.spec.ts',
      highlight: [8],
    },
    {
      caption: 'await fixture.whenStable() espera a que Angular actualice la página. Después se revisa el texto.',
      files: [SPEC_COMP(true)],
      active: 'app.spec.ts',
      highlight: [9, 10],
      preview: OK(1),
    },
  ],
};

export const NG_PRUEBA_FALLA: LiveCodeConfig = {
  title: 'El error de revisar antes de que la página cambie',
  steps: [
    {
      caption: 'Se quitó el await fixture.whenStable() que va después del clic.',
      files: [SPEC_COMP(false)],
      active: 'app.spec.ts',
      highlight: [8, 9],
      previewError: "AssertionError: expected 'Agregar panProductos: 0Total: 0' to contain 'Total: 2500'",
    },
    {
      caption: 'Vitest dice qué esperaba (Expected) y qué encontró (Received): la página todavía decía Total: 0.',
      files: [f(TERMINAL,
        ' FAIL  src/app/app.spec.ts > App > al tocar Agregar pan el total sube a 2500',
        "AssertionError: expected 'Agregar panProductos: 0Total: 0' to contain 'Total: 2500'",
        'Expected: "Total: 2500"',
        'Received: "Agregar panProductos: 0Total: 0"',
        '      Tests  1 failed (1)',
      ), SPEC_COMP(false)],
      active: TERMINAL,
      highlight: [1, 2, 3],
      previewError: '1 prueba falló',
    },
    {
      caption: 'La revisión fue demasiado pronto. Con la espera, la prueba pasa.',
      files: [SPEC_COMP(true)],
      active: 'app.spec.ts',
      highlight: [9],
      preview: OK(1),
    },
  ],
};
