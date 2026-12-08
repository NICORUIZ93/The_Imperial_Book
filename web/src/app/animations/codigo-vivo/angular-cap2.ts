import { LiveCodeConfig, LiveFile, TERMINAL } from './codigo-vivo-model';

// Capítulo 2 de Angular: propiedades, clases y estilos. Probado con Angular 22.3
// (8 dic 2026): [disabled], [class.activo], [style.font-size.px] y el error NG8002
// al escribir mal una propiedad ([disable] en vez de [disabled]).

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });
const app = (...body: string[]) => f('app.ts',
  "import { Component, signal } from '@angular/core';",
  '',
  '@Component({',
  "  selector: 'app-root',",
  "  templateUrl: './app.html',",
  "  styleUrl: './app.css',",
  '})',
  'export class App {',
  ...body,
  '}',
);
const html = (...lines: string[]) => f('app.html', ...lines);
const css = (...lines: string[]) => f('app.css', ...lines);

const VIDAS = '  vidas = signal(3);';
const P_VIDAS = '<p>Vidas: {{ vidas() }}</p>';
const BTN = '<button (click)="vidas.update(n => n - 1)">Perder vida</button>';
const BTN_OFF = '<button [disabled]="vidas() === 0" (click)="vidas.update(n => n - 1)">Perder vida</button>';
const perder = { kind: 'boton' as const, text: 'Perder vida', op: 'restar' as const, min: -9 };

export const NG_PROPIEDAD: LiveCodeConfig = {
  title: '[propiedad]: una propiedad que sigue a un dato',
  steps: [
    {
      caption: 'Un botón que resta vidas. Tócalo hasta pasar de 0: sigue restando.',
      files: [app(VIDAS), html(P_VIDAS, BTN)],
      active: 'app.html',
      highlight: [1],
      preview: '<p>Vidas: %n%</p>',
      start: 3,
      controls: [perder],
    },
    {
      caption: 'Con [disabled] la propiedad disabled del botón toma el valor de la expresión: se apaga al llegar a 0.',
      files: [app(VIDAS), html(P_VIDAS, BTN_OFF)],
      active: 'app.html',
      preview: '<p>Vidas: %n%</p>',
      start: 3,
      controls: [{ ...perder, min: 0, desactivarEnCero: true }],
    },
  ],
};

const ACTIVO = '  activo = signal(false);';
const P_ACTIVO = '<p [class.activo]="activo()" (click)="activo.set(!activo())">Toca para activar</p>';

export const NG_CLASE: LiveCodeConfig = {
  title: '[class.nombre]: poner o quitar una clase',
  steps: [
    {
      caption: 'En el CSS del componente, una clase activo.',
      files: [app(ACTIVO), html('<p>Toca para activar</p>'), css('.activo { color: green; font-weight: bold; }')],
      active: 'app.css',
      highlight: [0],
      preview: '<p>Toca para activar</p>',
    },
    {
      caption: '[class.activo] pone la clase cuando activo() es true y la quita cuando es false. !activo() es «lo contrario».',
      files: [app(ACTIVO), html(P_ACTIVO), css('.activo { color: green; font-weight: bold; }')],
      active: 'app.html',
      preview: '<p class="%n===1?cv-on%">Toca para activar</p>',
      controls: [{ kind: 'boton', text: 'Tocar el texto', op: 'alternar' }],
    },
  ],
};

const TAMANO = '  tamano = signal(16);';
const P_TAMANO = '<p [style.font-size.px]="tamano()">Texto</p>';

export const NG_ESTILO: LiveCodeConfig = {
  title: '[style.propiedad.unidad]: un estilo que sigue a un dato',
  steps: [
    {
      caption: '[style.font-size.px] pone el tamaño de letra en píxeles con el valor de tamano().',
      files: [app(TAMANO), html(P_TAMANO)],
      active: 'app.html',
      highlight: [0],
      preview: '<p class="cv-fs-%n%">Texto</p>',
      start: 16,
    },
    {
      caption: 'Tu turno: agranda y achica el texto.',
      files: [app(TAMANO), html(P_TAMANO, '<button (click)="tamano.update(n => n + 4)">A+</button>', '<button (click)="tamano.update(n => n - 4)">A-</button>')],
      active: 'app.html',
      preview: '<p class="cv-fs-%n%">Texto</p>',
      start: 16,
      controls: [
        { kind: 'boton', text: 'A+', op: 'sumar', paso: 4, max: 32 },
        { kind: 'boton', text: 'A-', op: 'restar', paso: 4, min: 12 },
      ],
    },
  ],
};

const P_ALERTA = '<p [class.peligro]="vidas() < 2">Vidas: {{ vidas() }}</p>';

export const NG_CONDICION: LiveCodeConfig = {
  title: 'Una condición dentro del enlace',
  steps: [
    {
      caption: 'Entre las comillas va una expresión: vidas() < 2 es true cuando queda una vida o ninguna.',
      files: [app(VIDAS), html(P_ALERTA, BTN_OFF), css('.peligro { color: red; font-weight: bold; }')],
      active: 'app.html',
      highlight: [0],
      preview: '<p class="%n<2?cv-peligro%">Vidas: %n%</p>',
      start: 3,
      controls: [{ ...perder, min: 0, desactivarEnCero: true }],
    },
    {
      caption: 'Tu turno: pierde vidas y mira cuándo se pone rojo y cuándo se apaga el botón.',
      files: [app(VIDAS), html(P_ALERTA, BTN_OFF), css('.peligro { color: red; font-weight: bold; }')],
      active: 'app.html',
      highlight: [0, 1],
      preview: '<p class="%n<2?cv-peligro%">Vidas: %n%</p>',
      start: 3,
      controls: [{ ...perder, min: 0, desactivarEnCero: true }],
    },
  ],
};

export const NG_PROPIEDAD_MAL: LiveCodeConfig = {
  title: 'El error de escribir mal la propiedad',
  steps: [
    {
      caption: 'Se escribió [disable], sin la d final.',
      files: [app(VIDAS), html(P_VIDAS, '<button [disable]="vidas() === 0">Perder vida</button>')],
      active: 'app.html',
      highlight: [1],
      previewError: "NG8002: Can't bind to 'disable' since it isn't a known property of 'button'",
    },
    {
      caption: 'La terminal dice que button no tiene una propiedad disable, y muestra la línea.',
      files: [f(TERMINAL,
        "✘ [ERROR] NG8002: Can't bind to 'disable' since it isn't a known property of 'button'. Find more at https://next.angular.dev/errors/NG8002",
        '      2 │ <button [disable]="vidas() === 0">Perder vida</button>',
      ), app(VIDAS), html(P_VIDAS, '<button [disable]="vidas() === 0">Perder vida</button>')],
      active: TERMINAL,
      highlight: [0],
      previewError: "NG8002: Can't bind to 'disable' since it isn't a known property of 'button'",
    },
    {
      caption: 'Con el nombre correcto, disabled, la página vuelve a construirse.',
      files: [app(VIDAS), html(P_VIDAS, BTN_OFF)],
      active: 'app.html',
      highlight: [1],
      preview: '<p>Vidas: %n%</p>',
      start: 3,
      controls: [{ kind: 'boton', text: 'Perder vida', op: 'restar', min: 0, desactivarEnCero: true }],
    },
  ],
};
