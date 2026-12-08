import { LiveCodeConfig, LiveFile, TERMINAL } from './codigo-vivo-model';

// Capítulo 1 de Angular: eventos y datos que cambian. Probado con Angular 22.3
// (8 dic 2026): signal, update, set, computed, (click), (input) con #campo, y el
// aviso NG8109 cuando se olvida llamar al signal (la página muestra
// «[Signal (cuenta): 0]» con npm start).

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });

/** app.ts con los imports de @angular/core pedidos y el cuerpo de la clase. */
const app = (core: string[], ...body: string[]) => f('app.ts',
  `import { ${['Component', ...core].join(', ')} } from '@angular/core';`,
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

const CUENTA = '  cuenta = signal(0);';
const SUMAR = ['', '  sumar() {', '    this.cuenta.update(n => n + 1);', '  }'];
const P_CLICS = '<p>Clics: {{ cuenta() }}</p>';
const BTN_SUMAR = '<button (click)="sumar()">Sumar</button>';

export const NG_EVENTO: LiveCodeConfig = {
  title: 'Un botón que cambia un dato',
  steps: [
    {
      caption: 'Un signal guarda un dato que puede cambiar. Este empieza en 0.',
      files: [app(['signal'], CUENTA), html('<p>Clics:</p>')],
      active: 'app.ts',
      highlight: [0, 8],
      preview: '<p>Clics:</p>',
    },
    {
      caption: 'En el HTML se lee llamándolo, con paréntesis: cuenta().',
      files: [app(['signal'], CUENTA), html(P_CLICS)],
      active: 'app.html',
      preview: '<p>Clics: %n%</p>',
    },
    {
      caption: 'Un método lo cambia: update recibe el valor actual (n) y devuelve el nuevo (n + 1).',
      files: [app(['signal'], CUENTA, ...SUMAR), html(P_CLICS)],
      active: 'app.ts',
      preview: '<p>Clics: %n%</p>',
    },
    {
      caption: '(click) llama al método cada vez que se toca el botón.',
      files: [app(['signal'], CUENTA, ...SUMAR), html(P_CLICS, BTN_SUMAR)],
      active: 'app.html',
      preview: '<p>Clics: %n%</p>',
    },
    {
      caption: 'Tu turno: toca Sumar en la página.',
      files: [app(['signal'], CUENTA, ...SUMAR), html(P_CLICS, BTN_SUMAR)],
      active: 'app.html',
      highlight: [1],
      preview: '<p>Clics: %n%</p>',
      controls: [{ kind: 'boton', text: 'Sumar', op: 'sumar' }],
    },
  ],
};

const BTN_REINICIAR = '<button (click)="cuenta.set(0)">Reiniciar</button>';

export const NG_SET: LiveCodeConfig = {
  title: 'set: poner un valor directo',
  steps: [
    {
      caption: 'set pone un valor sin mirar el anterior. Aquí, desde el HTML, vuelve a 0.',
      files: [app(['signal'], CUENTA, ...SUMAR), html(P_CLICS, BTN_SUMAR, BTN_REINICIAR)],
      active: 'app.html',
      highlight: [2],
      preview: '<p>Clics: %n%</p>',
      start: 3,
    },
    {
      caption: 'Tu turno: suma varias veces y reinicia.',
      files: [app(['signal'], CUENTA, ...SUMAR), html(P_CLICS, BTN_SUMAR, BTN_REINICIAR)],
      active: 'app.html',
      highlight: [1, 2],
      preview: '<p>Clics: %n%</p>',
      start: 3,
      controls: [{ kind: 'boton', text: 'Sumar', op: 'sumar' }, { kind: 'boton', text: 'Reiniciar', op: 'reiniciar' }],
    },
  ],
};

const DOBLE = '  doble = computed(() => this.cuenta() * 2);';

export const NG_COMPUTED: LiveCodeConfig = {
  title: 'computed: un dato que se calcula de otro',
  steps: [
    {
      caption: 'computed calcula un dato a partir de otro. Hay que importarlo.',
      files: [app(['computed', 'signal'], CUENTA, DOBLE, ...SUMAR), html(P_CLICS, BTN_SUMAR)],
      active: 'app.ts',
      highlight: [0, 9],
      preview: '<p>Clics: %n%</p>',
    },
    {
      caption: 'Se lee igual que un signal: doble().',
      files: [app(['computed', 'signal'], CUENTA, DOBLE, ...SUMAR), html(P_CLICS, '<p>El doble: {{ doble() }}</p>', BTN_SUMAR)],
      active: 'app.html',
      preview: '<p>Clics: %n%</p><p>El doble: %n*2%</p>',
    },
    {
      caption: 'Tu turno: suma. El doble se actualiza solo; nadie lo cambia a mano.',
      files: [app(['computed', 'signal'], CUENTA, DOBLE, ...SUMAR), html(P_CLICS, '<p>El doble: {{ doble() }}</p>', BTN_SUMAR)],
      active: 'app.ts',
      highlight: [9],
      preview: '<p>Clics: %n%</p><p>El doble: %n*2%</p>',
      controls: [{ kind: 'boton', text: 'Sumar', op: 'sumar' }],
    },
  ],
};

const NOMBRE = "  nombre = signal('');";
const CAMPO = '<input #campo (input)="nombre.set(campo.value)" />';
const HOLA = '<p>Hola, {{ nombre() }}</p>';

export const NG_CAMPO: LiveCodeConfig = {
  title: 'Leer lo que se escribe en un campo',
  steps: [
    {
      caption: 'Un signal para el texto, que empieza vacío.',
      files: [app(['signal'], NOMBRE), html('<input />')],
      active: 'app.ts',
      highlight: [8],
      preview: ' ',
      controls: [{ kind: 'campo', label: 'Campo de texto' }],
    },
    {
      caption: '#campo le pone nombre al input. (input) avisa en cada letra, y set guarda campo.value.',
      files: [app(['signal'], NOMBRE), html(CAMPO)],
      active: 'app.html',
      highlight: [0],
      preview: ' ',
      controls: [{ kind: 'campo', label: 'Campo de texto' }],
    },
    {
      caption: 'Debajo se muestra lo que hay guardado.',
      files: [app(['signal'], NOMBRE), html(CAMPO, HOLA)],
      active: 'app.html',
      preview: '%controles%<p>Hola, %valor%</p>',
    },
    {
      caption: 'Tu turno: escribe tu nombre en el campo de la página.',
      files: [app(['signal'], NOMBRE), html(CAMPO, HOLA)],
      active: 'app.html',
      highlight: [0, 1],
      preview: '%controles%<p>Hola, %valor%</p>',
      controls: [{ kind: 'campo', label: 'Tu nombre', placeholder: 'Escribe aquí' }],
    },
  ],
};

export const NG_OLVIDO: LiveCodeConfig = {
  title: 'El error de olvidar los paréntesis',
  steps: [
    {
      caption: 'Se escribió {{ cuenta }} sin paréntesis.',
      files: [app(['signal'], CUENTA), html('<p>Clics: {{ cuenta }}</p>')],
      active: 'app.html',
      highlight: [0],
      preview: '<p>Clics: [Signal (cuenta): 0]</p>',
    },
    {
      caption: 'La página no muestra el número sino el signal mismo. La terminal avisa con NG8109.',
      files: [f(TERMINAL,
        '▲ [WARNING] NG8109: cuenta is a function and should be invoked: cuenta()}. Find more at https://v22.angular.dev/extended-diagnostics/NG8109',
        '    src/app/app.html:1:13:',
        '      1 │ <p>Clics: {{ cuenta }}</p>',
      ), app(['signal'], CUENTA), html('<p>Clics: {{ cuenta }}</p>')],
      active: TERMINAL,
      highlight: [0],
      preview: '<p>Clics: [Signal (cuenta): 0]</p>',
    },
    {
      caption: 'El aviso dice qué hacer: llamarlo, cuenta(). Con eso sale el número.',
      files: [app(['signal'], CUENTA), html(P_CLICS)],
      active: 'app.html',
      highlight: [0],
      preview: '<p>Clics: 0</p>',
    },
  ],
};
