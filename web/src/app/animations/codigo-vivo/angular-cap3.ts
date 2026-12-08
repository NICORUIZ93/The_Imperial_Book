import { LiveCodeConfig, LiveFile, TERMINAL } from './codigo-vivo-model';

// Capítulo 3 de Angular: mostrar, ocultar y repetir. Probado con Angular 22.3
// (8 dic 2026): @if/@else, @for con track y @empty, @switch, y el error NG5002
// cuando a @for le falta track.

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

const ABIERTO = '  abierto = signal(false);';
const BTN_VER = '<button (click)="abierto.set(!abierto())">Ver detalles</button>';
const IF = ['@if (abierto()) {', '  <p>Envío gratis desde 50.000</p>', '}'];
const ELSE = ['@if (abierto()) {', '  <p>Envío gratis desde 50.000</p>', '} @else {', '  <p>Detalles ocultos</p>', '}'];
const ver = { kind: 'boton' as const, text: 'Ver detalles', op: 'alternar' as const };

export const NG_IF: LiveCodeConfig = {
  title: '@if: mostrar algo solo cuando se cumple una condición',
  steps: [
    {
      caption: 'Lo que está dentro de @if (...) { } solo existe en la página si la condición es true.',
      files: [app(ABIERTO), html(BTN_VER, ...IF)],
      active: 'app.html',
      highlight: [1, 2, 3],
      preview: '%controles%<p class="%n===0?cv-oculto%">Envío gratis desde 50.000</p>',
      controls: [ver],
    },
    {
      caption: '@else muestra otra cosa cuando la condición es false.',
      files: [app(ABIERTO), html(BTN_VER, ...ELSE)],
      active: 'app.html',
      preview: '%controles%<p class="%n===0?cv-oculto%">Envío gratis desde 50.000</p><p class="%n===1?cv-oculto%">Detalles ocultos</p>',
      controls: [ver],
    },
  ],
};

const TAREAS = '  tareas = signal<string[]>([]);';
const AGREGAR = ['', '  agregar() {', "    this.tareas.update(lista => [...lista, 'Tarea ' + (lista.length + 1)]);", '  }'];
const FOR = ['<ul>', '  @for (tarea of tareas(); track tarea) {', '    <li>{{ tarea }}</li>', '  }', '</ul>'];
const FOR_EMPTY = ['<ul>', '  @for (tarea of tareas(); track tarea) {', '    <li>{{ tarea }}</li>', '  } @empty {', '    <li>No hay tareas</li>', '  }', '</ul>'];
const BTN_AGREGAR = '<button (click)="agregar()">Agregar</button>';
const agregar = { kind: 'boton' as const, text: 'Agregar', op: 'sumar' as const, max: 8 };

export const NG_FOR: LiveCodeConfig = {
  title: '@for: repetir algo por cada elemento de una lista',
  steps: [
    {
      caption: 'Un signal con una lista de textos. <string[]> dice que es una lista de textos; empieza vacía.',
      files: [app(TAREAS, ...AGREGAR), html(BTN_AGREGAR)],
      active: 'app.ts',
      highlight: [8],
      preview: ' ',
    },
    {
      caption: 'agregar() crea una lista nueva con todo lo que había (...lista) y una tarea más al final.',
      files: [app(TAREAS, ...AGREGAR), html(BTN_AGREGAR)],
      active: 'app.ts',
      highlight: [10, 11],
      preview: ' ',
    },
    {
      caption: '@for repite lo de adentro por cada tarea. track dice cómo reconocer cada una (aquí, por su texto).',
      files: [app(TAREAS, ...AGREGAR), html(BTN_AGREGAR, ...FOR)],
      active: 'app.html',
      preview: '%controles%<ul>%items:Tarea%</ul>',
      controls: [agregar],
    },
    {
      caption: '@empty muestra algo mientras la lista está vacía. Tu turno: agrega tareas.',
      files: [app(TAREAS, ...AGREGAR), html(BTN_AGREGAR, ...FOR_EMPTY)],
      active: 'app.html',
      preview: '%controles%<ul>%items:Tarea%<li class="%n>0?cv-oculto%">No hay tareas</li></ul>',
      controls: [agregar],
    },
  ],
};

const ESTADO = "  estado = signal('cargando');";
const SWITCH = [
  '@switch (estado()) {',
  "  @case ('cargando') { <p>Cargando…</p> }",
  "  @case ('listo') { <p>Listo</p> }",
  '  @default { <p>Error</p> }',
  '}',
];

export const NG_SWITCH: LiveCodeConfig = {
  title: '@switch: una cosa distinta para cada valor',
  steps: [
    {
      caption: '@switch mira un valor y muestra solo el @case que coincide. Si ninguno coincide, @default.',
      files: [app(ESTADO), html(...SWITCH)],
      active: 'app.html',
      highlight: [0, 1, 2, 3, 4],
      preview: '<p class="%n!==0?cv-oculto%">Cargando…</p><p class="%n!==1?cv-oculto%">Listo</p><p class="%n!==2?cv-oculto%">Error</p>',
    },
    {
      caption: "Tu turno: cambia el estado. Los botones hacen estado.set('cargando'), 'listo' u otro valor.",
      files: [app(ESTADO), html(...SWITCH)],
      active: 'app.html',
      preview: '<p class="%n!==0?cv-oculto%">Cargando…</p><p class="%n!==1?cv-oculto%">Listo</p><p class="%n!==2?cv-oculto%">Error</p>',
      controls: [
        { kind: 'boton', text: "'cargando'", op: 'poner', valor: 0 },
        { kind: 'boton', text: "'listo'", op: 'poner', valor: 1 },
        { kind: 'boton', text: "'falló'", op: 'poner', valor: 2 },
      ],
    },
  ],
};

export const NG_SIN_TRACK: LiveCodeConfig = {
  title: 'El error de olvidar track',
  steps: [
    {
      caption: 'Al @for le falta track.',
      files: [app(TAREAS), html('<ul>', '  @for (tarea of tareas()) {', '    <li>{{ tarea }}</li>', '  }', '</ul>')],
      active: 'app.html',
      highlight: [1],
      previewError: 'NG5002: @for loop must have a "track" expression',
    },
    {
      caption: 'La terminal lo dice tal cual: «el @for debe tener una expresión track».',
      files: [f(TERMINAL,
        '✘ [ERROR] NG5002: @for loop must have a "track" expression',
        '      2 │   @for (tarea of tareas()) {',
      ), app(TAREAS), html('<ul>', '  @for (tarea of tareas()) {', '    <li>{{ tarea }}</li>', '  }', '</ul>')],
      active: TERMINAL,
      highlight: [0],
      previewError: 'NG5002: @for loop must have a "track" expression',
    },
    {
      caption: 'Con ; track tarea la página se construye otra vez.',
      files: [app(TAREAS), html(...FOR)],
      active: 'app.html',
      highlight: [1],
      preview: '<ul>%items:Tarea%</ul>',
      start: 2,
    },
  ],
};
