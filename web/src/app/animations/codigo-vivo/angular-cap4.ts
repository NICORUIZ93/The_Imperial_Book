import { LiveCodeConfig, LiveFile, TERMINAL } from './codigo-vivo-model';

// Capítulo 4 de Angular: componentes que se comunican. Probado con Angular 22.3
// (8 dic 2026): input.required, input con valor por defecto, output + emit,
// (evento)="metodo($event)", y los errores NG8008 (falta un input obligatorio)
// y TS2554 (el método espera el dato y no se le pasa $event).

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });

const producto = (...body: string[]) => f('producto.ts',
  `import { Component, input${body.some(l => l.includes('output')) ? ', output' : ''} } from '@angular/core';`,
  '',
  '@Component({',
  "  selector: 'app-producto',",
  "  templateUrl: './producto.html',",
  "  styleUrl: './producto.css',",
  '})',
  'export class Producto {',
  ...body,
  '}',
);
const NOMBRE = '  nombre = input.required<string>();';
const PRECIO = '  precio = input(0);';
const AGREGAR = '  agregar = output<string>();';
const P_HTML = '<p>{{ nombre() }}: {{ precio() }}</p>';
const BTN = '<button (click)="agregar.emit(nombre())">Agregar</button>';

const app = (...body: string[]) => f('app.ts',
  "import { Component, signal } from '@angular/core';",
  "import { Producto } from './producto/producto';",
  '',
  '@Component({',
  "  selector: 'app-root',",
  '  imports: [Producto],',
  "  templateUrl: './app.html',",
  "  styleUrl: './app.css',",
  '})',
  'export class App {',
  ...body,
  '}',
);
const html = (...lines: string[]) => f('app.html', ...lines);
const CARRITO = ['  carrito = signal(0);', '', '  sumar(nombre: string) {', '    this.carrito.update(n => n + 1);', '  }'];
const PAN = '<app-producto nombre="Pan" [precio]="2500" />';
const LECHE = '<app-producto nombre="Leche" [precio]="4200" />';
const PAN_EV = '<app-producto nombre="Pan" [precio]="2500" (agregar)="sumar($event)" />';
const LECHE_EV = '<app-producto nombre="Leche" [precio]="4200" (agregar)="sumar($event)" />';

export const NG_INPUT: LiveCodeConfig = {
  title: 'input(): datos que le llegan a un componente',
  steps: [
    {
      caption: 'input() es un dato que llega de afuera. required: hay que pasarlo siempre. precio, si no se pasa, vale 0.',
      files: [producto(NOMBRE, PRECIO), f('producto.html', P_HTML)],
      active: 'producto.ts',
      highlight: [8, 9],
    },
    {
      caption: 'Se leen como signals: nombre() y precio().',
      files: [producto(NOMBRE, PRECIO), f('producto.html', P_HTML)],
      active: 'producto.html',
      highlight: [0],
    },
    {
      caption: 'Quien lo usa se los pasa como atributos. nombre="Pan" es texto; [precio]="2500" es una expresión: el número 2500.',
      files: [producto(NOMBRE, PRECIO), f('producto.html', P_HTML), app(), html(PAN)],
      active: 'app.html',
      highlight: [0],
      preview: '<p>Pan: 2500</p>',
    },
    {
      caption: 'El mismo componente, otra vez, con otros datos.',
      files: [producto(NOMBRE, PRECIO), f('producto.html', P_HTML), app(), html(PAN, LECHE)],
      active: 'app.html',
      preview: '<p>Pan: 2500</p><p>Leche: 4200</p>',
    },
  ],
};

export const NG_OUTPUT: LiveCodeConfig = {
  title: 'output(): avisarle algo al componente de afuera',
  steps: [
    {
      caption: 'output() es un aviso que sale del componente. <string> dice que el aviso lleva un texto.',
      files: [producto(NOMBRE, PRECIO, AGREGAR), f('producto.html', P_HTML), app(), html(PAN, LECHE)],
      active: 'producto.ts',
      preview: '<p>Pan: 2500</p><p>Leche: 4200</p>',
    },
    {
      caption: 'El botón avisa con emit y manda el nombre del producto.',
      files: [producto(NOMBRE, PRECIO, AGREGAR), f('producto.html', P_HTML, BTN), app(), html(PAN, LECHE)],
      active: 'producto.html',
      preview: '<p>Pan: 2500</p><p>Leche: 4200</p>',
    },
    {
      caption: 'Afuera, App tiene un carrito y un método que recibe el nombre.',
      files: [producto(NOMBRE, PRECIO, AGREGAR), f('producto.html', P_HTML, BTN), app(...CARRITO), html(PAN, LECHE, '<p>Carrito: {{ carrito() }}</p>')],
      active: 'app.ts',
      preview: '<p>Pan: 2500</p><p>Leche: 4200</p><p>Carrito: %n%</p>',
    },
    {
      caption: '(agregar) escucha el aviso, como (click). $event es lo que se mandó con emit. Tu turno: agrega productos.',
      files: [producto(NOMBRE, PRECIO, AGREGAR), f('producto.html', P_HTML, BTN), app(...CARRITO), html(PAN_EV, LECHE_EV, '<p>Carrito: {{ carrito() }}</p>')],
      active: 'app.html',
      highlight: [0, 1],
      preview: '<p>Pan: 2500</p><p>Leche: 4200</p><p>Carrito: %n%</p>',
      controls: [
        { kind: 'boton', text: 'Agregar Pan', op: 'sumar' },
        { kind: 'boton', text: 'Agregar Leche', op: 'sumar' },
      ],
    },
  ],
};

export const NG_INPUT_FALTA: LiveCodeConfig = {
  title: 'El error de no pasar un input obligatorio',
  steps: [
    {
      caption: 'Se usó el componente sin nombre.',
      files: [producto(NOMBRE, PRECIO), app(), html('<app-producto [precio]="2500" />')],
      active: 'app.html',
      highlight: [0],
      previewError: "NG8008: Required input 'nombre' from component Producto must be specified.",
    },
    {
      caption: 'La terminal dice cuál falta: el input obligatorio nombre.',
      files: [f(TERMINAL,
        "✘ [ERROR] NG8008: Required input 'nombre' from component Producto must be specified.",
        '      1 │ <app-producto [precio]="2500" />',
      ), producto(NOMBRE, PRECIO), app(), html('<app-producto [precio]="2500" />')],
      active: TERMINAL,
      highlight: [0],
      previewError: "NG8008: Required input 'nombre' from component Producto must be specified.",
    },
    {
      caption: 'Con nombre="Pan" la página vuelve.',
      files: [producto(NOMBRE, PRECIO), app(), html(PAN)],
      active: 'app.html',
      highlight: [0],
      preview: '<p>Pan: 2500</p>',
    },
  ],
};

export const NG_SIN_EVENT: LiveCodeConfig = {
  title: 'El error de no pasar $event',
  steps: [
    {
      caption: 'sumar espera el nombre, pero se llamó sumar() sin nada.',
      files: [producto(NOMBRE, PRECIO, AGREGAR), app(...CARRITO), html('<app-producto nombre="Pan" [precio]="2500" (agregar)="sumar()" />')],
      active: 'app.html',
      highlight: [0],
      previewError: 'TS2554: Expected 1 arguments, but got 0.',
    },
    {
      caption: 'TS2554 es un error de TypeScript: «se esperaba 1 dato y llegaron 0».',
      files: [f(TERMINAL,
        '✘ [ERROR] TS2554: Expected 1 arguments, but got 0.',
        '      1 │ <app-producto nombre="Pan" [precio]="2500" (agregar)="sumar()" />',
      ), producto(NOMBRE, PRECIO, AGREGAR), app(...CARRITO), html('<app-producto nombre="Pan" [precio]="2500" (agregar)="sumar()" />')],
      active: TERMINAL,
      highlight: [0],
      previewError: 'TS2554: Expected 1 arguments, but got 0.',
    },
    {
      caption: 'Se le pasa lo que llegó con el aviso: sumar($event).',
      files: [producto(NOMBRE, PRECIO, AGREGAR), app(...CARRITO), html(PAN_EV, '<p>Carrito: {{ carrito() }}</p>')],
      active: 'app.html',
      highlight: [0],
      preview: '<p>Pan: 2500</p><p>Carrito: %n%</p>',
      controls: [{ kind: 'boton', text: 'Agregar Pan', op: 'sumar' }],
    },
  ],
};
