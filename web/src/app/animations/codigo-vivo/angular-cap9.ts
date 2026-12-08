import { LiveCodeConfig, LiveFile, TERMINAL } from './codigo-vivo-model';

// Capítulo 9 de Angular: RxJS esencial. Probado con Angular 22.3 (8 dic 2026):
// interval como flujo, toSignal con initialValue, pipe(map(...)), una búsqueda con
// toObservable + debounceTime (espera 300 ms sin escribir), y el error TS2532 al usar
// toSignal sin initialValue (el valor puede ser undefined al principio).

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });
const app = (core: string[], interop: string[], rx: string[], ...body: string[]) => f('app.ts',
  `import { ${['Component', ...core].join(', ')} } from '@angular/core';`,
  `import { ${interop.join(', ')} } from '@angular/core/rxjs-interop';`,
  `import { ${rx.join(', ')} } from 'rxjs';`,
  '',
  '@Component({',
  "  selector: 'app-root',",
  "  templateUrl: './app.html',",
  '})',
  'export class App {',
  ...body,
  '}',
);
const SEG = '  segundos = toSignal(interval(1000), { initialValue: 0 });';
const segundo = { kind: 'boton' as const, text: 'Pasa 1 segundo', op: 'sumar' as const };

export const NG_RX: LiveCodeConfig = {
  title: 'Un Observable: datos que llegan uno tras otro',
  steps: [
    {
      caption: 'Un Observable es un flujo: entrega valores en el tiempo. interval(1000) entrega 0, 1, 2… uno por segundo.',
      files: [app([], ['toSignal'], ['interval'], SEG)],
      active: 'app.ts',
      highlight: [2],
    },
    {
      caption: 'toSignal lo convierte en un signal, como los del capítulo 1. initialValue es lo que vale antes del primer dato.',
      files: [app([], ['toSignal'], ['interval'], SEG)],
      active: 'app.ts',
      highlight: [1, 9],
    },
    {
      caption: 'En el HTML se lee como cualquier signal. Tu turno: deja pasar el tiempo.',
      files: [app([], ['toSignal'], ['interval'], SEG), f('app.html', '<p>Segundos: {{ segundos() }}</p>')],
      active: 'app.html',
      highlight: [0],
      preview: '<p>Segundos: %n%</p>%controles%',
      controls: [segundo],
    },
  ],
};

const DEC = '  decenas = toSignal(interval(1000).pipe(map(n => n * 10)), { initialValue: 0 });';

export const NG_RX_MAP: LiveCodeConfig = {
  title: 'pipe y map: transformar cada valor',
  steps: [
    {
      caption: 'pipe pone pasos en el camino del flujo. map cambia cada valor: aquí, lo multiplica por 10.',
      files: [app([], ['toSignal'], ['interval', 'map'], SEG, DEC)],
      active: 'app.ts',
      highlight: [2, 10],
    },
    {
      caption: 'Tu turno: cada segundo llega n y sale n × 10.',
      files: [app([], ['toSignal'], ['interval', 'map'], SEG, DEC), f('app.html', '<p>Segundos: {{ segundos() }}</p>', '<p>Por diez: {{ decenas() }}</p>')],
      active: 'app.html',
      highlight: [1],
      preview: '<p>Segundos: %n%</p><p>Por diez: %n*10%</p>%controles%',
      controls: [segundo],
    },
  ],
};

const BUSCA = ["  texto = signal('');", "  busqueda = toSignal(toObservable(this.texto).pipe(debounceTime(300)), { initialValue: '' });"];

export const NG_RX_DEBOUNCE: LiveCodeConfig = {
  title: 'debounceTime: esperar a que dejen de escribir',
  steps: [
    {
      caption: 'Al buscar, pedir al servidor en cada letra es un desperdicio. toObservable vuelve flujo el signal del texto.',
      files: [app(['signal'], ['toObservable', 'toSignal'], ['debounceTime'], ...BUSCA)],
      active: 'app.ts',
      highlight: [9, 10],
    },
    {
      caption: 'debounceTime(300) deja pasar el texto solo cuando pasan 300 ms sin escribir.',
      files: [app(['signal'], ['toObservable', 'toSignal'], ['debounceTime'], ...BUSCA), f('app.html', '<input #campo (input)="texto.set(campo.value)" />', '<p>Buscando: {{ busqueda() }}</p>')],
      active: 'app.html',
      preview: '%controles%<p>Buscando: %valor%</p>',
      controls: [{ kind: 'campo', label: 'Buscar', placeholder: 'Escribe para buscar' }],
    },
  ],
};

export const NG_RX_INICIAL: LiveCodeConfig = {
  title: 'El error de no dar initialValue',
  steps: [
    {
      caption: 'Sin initialValue, antes del primer dato el signal vale undefined. Sumarle 1 no tiene sentido.',
      files: [app([], ['toSignal'], ['interval'], '  segundos = toSignal(interval(1000));'), f('app.html', '<p>{{ segundos() + 1 }}</p>')],
      active: 'app.html',
      highlight: [0],
      previewError: "TS2532: Object is possibly 'undefined'.",
    },
    {
      caption: 'TypeScript lo detecta: «el objeto puede ser undefined».',
      files: [f(TERMINAL, "✘ [ERROR] TS2532: Object is possibly 'undefined'.", '      1 │ <p>{{ segundos() + 1 }}</p>'), app([], ['toSignal'], ['interval'], '  segundos = toSignal(interval(1000));')],
      active: TERMINAL,
      highlight: [0],
      previewError: "TS2532: Object is possibly 'undefined'.",
    },
    {
      caption: 'Con initialValue: 0 siempre hay un número y el error desaparece.',
      files: [app([], ['toSignal'], ['interval'], SEG), f('app.html', '<p>{{ segundos() + 1 }}</p>')],
      active: 'app.ts',
      highlight: [9],
      preview: '<p>%n%</p>',
      start: 1,
    },
  ],
};
