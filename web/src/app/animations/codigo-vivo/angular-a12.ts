import { CONSOLA, LiveCodeConfig, LiveFile, TERMINAL } from './codigo-vivo-model';

// Capítulo 12 de Angular: interoperabilidad RxJS ↔ Signals. Probado con Angular 22.3.2
// (8 dic 2026, rxjs 7.8): of() + subscribe() imprime cada valor en la consola; interval()
// con subscribe() y con toSignal({ initialValue }); pipe(filter, map) da 5000 y 6000;
// toObservable + debounceTime(300) + distinctUntilChanged() busca «pan» una sola vez;
// switchMap con una búsqueda que tarda 500 ms; takeUntilDestroyed() deja de imprimir al
// quitar el componente (sin él, sigue imprimiendo); y el error TS2532 sin initialValue.

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });
const app = (core: string[], interop: string[], rx: string[], antes: string[], ...body: string[]) => f('app.ts',
  `import { ${['Component', ...core].join(', ')} } from '@angular/core';`,
  ...(interop.length ? [`import { ${interop.join(', ')} } from '@angular/core/rxjs-interop';`] : []),
  ...(rx.length ? [`import { ${rx.join(', ')} } from 'rxjs';`] : []),
  '',
  ...(antes.length ? [...antes, ''] : []),
  '@Component({',
  "  selector: 'app-root',",
  "  templateUrl: './app.html',",
  '})',
  'export class App {',
  ...body,
  '}',
);
const segundo = { kind: 'boton' as const, text: 'Pasa 1 segundo', op: 'sumar' as const };
const poner = (text: string, valor: number) => ({ kind: 'boton' as const, text, op: 'poner' as const, valor });

// Tema 1: Observable y subscribe()
const PRECIOS = ['  constructor() {', '    of(2500, 2200, 3000).subscribe(precio => console.log(\'Llegó\', precio));', '  }'];
const SEG_SUB = ['  segundos = signal(0);', '', '  constructor() {', '    interval(1000).subscribe(n => this.segundos.set(n));', '  }'];

export const A12_OBSERVABLE: LiveCodeConfig = {
  title: 'Un Observable y subscribe()',
  steps: [
    {
      caption: 'of(2500, 2200, 3000) es un Observable: un flujo que entrega esos tres precios, uno tras otro.',
      files: [app([], [], ['of'], [], ...PRECIOS)],
      active: 'app.ts',
      highlight: [1, 9],
    },
    {
      caption: 'Un Observable no hace nada hasta que alguien se suscribe. subscribe() recibe cada valor en una función.',
      files: [f(CONSOLA, 'Llegó 2500', 'Llegó 2200', 'Llegó 3000'), app([], [], ['of'], [], ...PRECIOS)],
      active: CONSOLA,
      highlight: [0, 1, 2],
    },
    {
      caption: 'interval(1000) entrega 0, 1, 2… uno por segundo. Aquí cada valor se guarda en un signal.',
      files: [app(['signal'], [], ['interval'], [], ...SEG_SUB), f('app.html', '<p>Segundos: {{ segundos() }}</p>')],
      active: 'app.ts',
      highlight: [8, 11],
    },
    {
      caption: 'Tu turno: deja pasar el tiempo. Cada valor que llega se pone en la página.',
      files: [app(['signal'], [], ['interval'], [], ...SEG_SUB), f('app.html', '<p>Segundos: {{ segundos() }}</p>')],
      active: 'app.html',
      highlight: [0],
      preview: '<p>Segundos: %n%</p>%controles%',
      controls: [segundo],
    },
  ],
};

// Tema 2: pipe(), map() y filter()
const DOBLES = [
  '  dobles = signal<number[]>([]);',
  '',
  '  constructor() {',
  '    of(2500, 2200, 3000)',
  '      .pipe(filter(p => p > 2400), map(p => p * 2))',
  '      .subscribe(p => this.dobles.update(lista => [...lista, p]));',
  '  }',
];
const SOLO_FILTER = [
  '  caros = signal<number[]>([]);',
  '',
  '  constructor() {',
  '    of(2500, 2200, 3000)',
  '      .pipe(filter(p => p > 2400))',
  '      .subscribe(p => this.caros.update(lista => [...lista, p]));',
  '  }',
];

export const A12_MAP_FILTER: LiveCodeConfig = {
  title: 'pipe(), filter() y map(): pasos en el camino del flujo',
  steps: [
    {
      caption: 'pipe() pone pasos entre el Observable y subscribe(). filter() deja pasar solo los precios mayores a 2400.',
      files: [app(['signal'], [], ['filter', 'of'], [], ...SOLO_FILTER), f('app.html', "<p>Caros: {{ caros().join(', ') }}</p>")],
      active: 'app.ts',
      highlight: [12],
    },
    {
      caption: 'La almojábana (2200) no pasa. Llegan 2500 y 3000.',
      files: [app(['signal'], [], ['filter', 'of'], [], ...SOLO_FILTER), f('app.html', "<p>Caros: {{ caros().join(', ') }}</p>")],
      active: 'app.html',
      preview: '<p>Caros: 2500, 3000</p>',
    },
    {
      caption: 'map() cambia cada valor que pasa: aquí lo multiplica por 2 (el precio de dos unidades).',
      files: [app(['signal'], [], ['filter', 'map', 'of'], [], ...DOBLES), f('app.html', "<p>Precio de dos: {{ dobles().join(', ') }}</p>")],
      active: 'app.ts',
      highlight: [8, 12],
    },
    {
      caption: 'El orden importa: primero filtra, después multiplica. Salen 5000 y 6000.',
      files: [app(['signal'], [], ['filter', 'map', 'of'], [], ...DOBLES), f('app.html', "<p>Precio de dos: {{ dobles().join(', ') }}</p>")],
      active: 'app.html',
      preview: '<p>Precio de dos: 5000, 6000</p>',
    },
  ],
};

// Tema 3: debounceTime() y distinctUntilChanged()
const BUSCA = [
  "  texto = signal('');",
  '',
  '  constructor() {',
  '    toObservable(this.texto)',
  '      .pipe(debounceTime(300), distinctUntilChanged())',
  "      .subscribe(t => console.log('Buscando:', t));",
  '  }',
];
const INPUT = '<input #campo (input)="texto.set(campo.value)" />';

export const A12_DEBOUNCE: LiveCodeConfig = {
  title: 'debounceTime() y distinctUntilChanged(): buscar sin desperdiciar',
  steps: [
    {
      caption: 'Cada letra cambia el signal texto. toObservable() lo vuelve un flujo (lo verás en su propio tema).',
      files: [app(['signal'], ['toObservable'], ['debounceTime', 'distinctUntilChanged'], [], ...BUSCA), f('app.html', INPUT)],
      active: 'app.ts',
      highlight: [9, 12],
    },
    {
      caption: 'debounceTime(300) espera 300 ms sin cambios. Al escribir «pan» seguido, solo pasa «pan», no «p» ni «pa».',
      files: [app(['signal'], ['toObservable'], ['debounceTime', 'distinctUntilChanged'], [], ...BUSCA), f(CONSOLA, 'Buscando: ', 'Buscando: pan')],
      active: CONSOLA,
      highlight: [1],
    },
    {
      caption: 'distinctUntilChanged() no deja pasar un valor igual al anterior. Si borras la n y la vuelves a poner, no busca «pan» otra vez.',
      files: [app(['signal'], ['toObservable'], ['debounceTime', 'distinctUntilChanged'], [], ...BUSCA), f(CONSOLA, 'Buscando: ', 'Buscando: pan')],
      active: 'app.ts',
      highlight: [13],
    },
    {
      caption: 'Tu turno: escribe. La página muestra cada letra al instante; la consola dice «Buscando» solo cuando dejas de escribir 300 ms.',
      files: [app(['signal'], ['toObservable'], ['debounceTime', 'distinctUntilChanged'], [], ...BUSCA), f('app.html', INPUT, '<p>Escribiste: {{ texto() }}</p>')],
      active: 'app.html',
      preview: '%controles%<p>Escribiste: %valor%</p>',
      controls: [{ kind: 'campo', label: 'Buscar', placeholder: 'Escribe pan' }],
    },
  ],
};

// Tema 4: switchMap()
const PRODUCTOS = ["const PRODUCTOS = ['Pan de bono', 'Almojábana', 'Mantecada'];"];
const BUSCAR = [
  '',
  '  buscar(t: string) {',
  '    const encontrados = PRODUCTOS.filter(p => p.toLowerCase().includes(t.toLowerCase()));',
  '    return of(encontrados).pipe(delay(500));',
  '  }',
];
const SWITCH = [
  "  texto = signal('');",
  '  resultados = toSignal(',
  '    toObservable(this.texto).pipe(',
  '      debounceTime(300),',
  '      distinctUntilChanged(),',
  '      switchMap(t => this.buscar(t)),',
  '    ),',
  '    { initialValue: [] },',
  '  );',
  ...BUSCAR,
];
const RX_SW = ['debounceTime', 'delay', 'distinctUntilChanged', 'of', 'switchMap'];
const LISTA_HTML = f('app.html', INPUT, '<ul>', '  @for (p of resultados(); track p) {', '    <li>{{ p }}</li>', '  }', '</ul>');

export const A12_SWITCHMAP: LiveCodeConfig = {
  title: 'switchMap(): cambiar a la búsqueda nueva',
  steps: [
    {
      caption: 'buscar() hace de servidor: devuelve un Observable con los productos que contienen el texto, 500 ms después.',
      files: [app(['signal'], ['toObservable', 'toSignal'], RX_SW, PRODUCTOS, ...SWITCH)],
      active: 'app.ts',
      highlight: [20, 21, 22, 23],
    },
    {
      caption: 'switchMap() recibe cada texto y lo cambia por la búsqueda. Si llega un texto nuevo, abandona la búsqueda vieja.',
      files: [app(['signal'], ['toObservable', 'toSignal'], RX_SW, PRODUCTOS, ...SWITCH)],
      active: 'app.ts',
      highlight: [16],
    },
    {
      caption: 'Así nunca aparecen resultados de algo que ya no está escrito. Con el campo vacío salen los tres.',
      files: [app(['signal'], ['toObservable', 'toSignal'], RX_SW, PRODUCTOS, ...SWITCH), LISTA_HTML],
      active: 'app.html',
      preview: '<ul><li>Pan de bono</li><li>Almojábana</li><li>Mantecada</li></ul>',
    },
    {
      caption: 'Tu turno: elige qué escribe el cliente y mira la lista.',
      files: [app(['signal'], ['toObservable', 'toSignal'], RX_SW, PRODUCTOS, ...SWITCH), LISTA_HTML],
      active: 'app.html',
      preview: '%controles%<ul class="%n!==0?cv-oculto%"><li>Pan de bono</li><li>Almojábana</li><li>Mantecada</li></ul><ul class="%n!==1?cv-oculto%"><li>Pan de bono</li></ul><ul class="%n!==2?cv-oculto%"><li>Mantecada</li></ul>',
      controls: [poner('Campo vacío', 0), poner('Escribe «pan»', 1), poner('Escribe «man»', 2)],
    },
  ],
};

// Tema 5: toSignal()
const SEG = '  segundos = toSignal(interval(1000), { initialValue: 0 });';

export const A12_TOSIGNAL: LiveCodeConfig = {
  title: 'toSignal(): de Observable a signal',
  steps: [
    {
      caption: 'toSignal() se suscribe por ti y guarda el último valor en un signal. No hay que escribir subscribe().',
      files: [app([], ['toSignal'], ['interval'], [], SEG)],
      active: 'app.ts',
      highlight: [1, 9],
    },
    {
      caption: 'initialValue es lo que vale el signal antes de que llegue el primer dato.',
      files: [app([], ['toSignal'], ['interval'], [], SEG)],
      active: 'app.ts',
      highlight: [9],
    },
    {
      caption: 'Tu turno: en el HTML se lee como cualquier signal, con paréntesis.',
      files: [app([], ['toSignal'], ['interval'], [], SEG), f('app.html', '<p>Segundos: {{ segundos() }}</p>')],
      active: 'app.html',
      highlight: [0],
      preview: '<p>Segundos: %n%</p>%controles%',
      controls: [segundo],
    },
  ],
};

// Tema 6: toObservable()
const TOOBS = [
  "  texto = signal('');",
  '',
  '  constructor() {',
  "    toObservable(this.texto).subscribe(t => console.log('texto cambió a', t));",
  '  }',
];

export const A12_TOOBSERVABLE: LiveCodeConfig = {
  title: 'toObservable(): de signal a Observable',
  steps: [
    {
      caption: 'toObservable() hace lo contrario: convierte un signal en un Observable que entrega cada valor nuevo.',
      files: [app(['signal'], ['toObservable'], [], [], ...TOOBS)],
      active: 'app.ts',
      highlight: [1, 11],
    },
    {
      caption: 'Al escribir «pan», la consola muestra cada cambio del signal.',
      files: [f(CONSOLA, 'texto cambió a ', 'texto cambió a p', 'texto cambió a pa', 'texto cambió a pan'), f('app.html', INPUT)],
      active: CONSOLA,
      highlight: [1, 2, 3],
    },
    {
      caption: 'Sirve para usar operadores de RxJS sobre un signal, como debounceTime() del tema 3.',
      files: [app(['signal'], ['toObservable'], ['debounceTime', 'distinctUntilChanged'], [], ...BUSCA)],
      active: 'app.ts',
      highlight: [13],
    },
  ],
};

// Tema 7: takeUntilDestroyed()
const reloj = (con: boolean) => f('reloj.ts',
  "import { Component } from '@angular/core';",
  ...(con ? ["import { takeUntilDestroyed } from '@angular/core/rxjs-interop';"] : []),
  "import { interval } from 'rxjs';",
  '',
  '@Component({',
  "  selector: 'app-reloj',",
  '  template: `<p>Reloj activo</p>`,',
  '})',
  'export class Reloj {',
  '  constructor() {',
  con
    ? "    interval(1000).pipe(takeUntilDestroyed()).subscribe(n => console.log('Reloj:', n));"
    : "    interval(1000).subscribe(n => console.log('Reloj:', n));",
  '  }',
  '}',
);
const PADRE_HTML = f('app.html', '<button (click)="ver.set(!ver())">Mostrar u ocultar</button>', '@if (ver()) {', '  <app-reloj />', '}');

export const A12_TAKEUNTILDESTROYED: LiveCodeConfig = {
  title: 'takeUntilDestroyed(): cancelar al quitar el componente',
  steps: [
    {
      caption: 'Un componente Reloj se suscribe a interval(). El padre lo muestra u oculta con @if.',
      files: [reloj(false), PADRE_HTML],
      active: 'reloj.ts',
      highlight: [9],
    },
    {
      caption: 'Se ocultó después de «Reloj: 2»: el componente se destruyó, pero la suscripción sigue viva e imprimiendo. Es una fuga de memoria.',
      files: [f(CONSOLA, 'Reloj: 0', 'Reloj: 1', 'Reloj: 2', 'Reloj: 3', 'Reloj: 4', 'Reloj: 5'), reloj(false)],
      active: CONSOLA,
      highlight: [3, 4, 5],
    },
    {
      caption: 'takeUntilDestroyed() corta el flujo cuando el componente se destruye. Va dentro de pipe().',
      files: [reloj(true), PADRE_HTML],
      active: 'reloj.ts',
      highlight: [1, 10],
    },
    {
      caption: 'Ahora se oculta después de «Reloj: 2» y la consola se queda quieta.',
      files: [f(CONSOLA, 'Reloj: 0', 'Reloj: 1', 'Reloj: 2'), reloj(true)],
      active: CONSOLA,
      highlight: [2],
    },
  ],
};

// Tema 8: RxJS para flujos, signals para estado
const CRITERIO = [
  '  // Estado: lo que la página recuerda ahora',
  '  cantidad = signal(0);',
  '  total = computed(() => this.cantidad() * 2500);',
  '',
  '  // Flujo: algo que pasa en el tiempo',
  '  segundos = toSignal(interval(1000), { initialValue: 0 });',
];

export const A12_CRITERIO: LiveCodeConfig = {
  title: 'RxJS para flujos, signals para estado',
  steps: [
    {
      caption: 'El estado (cuántos panes hay en el carrito, el total) va en signals y computed.',
      files: [app(['computed', 'signal'], ['toSignal'], ['interval'], [], ...CRITERIO)],
      active: 'app.ts',
      highlight: [9, 10, 11],
    },
    {
      caption: 'Lo que llega en el tiempo (segundos, letras que se escriben, respuestas) se maneja con RxJS y se lleva a signal con toSignal().',
      files: [app(['computed', 'signal'], ['toSignal'], ['interval'], [], ...CRITERIO)],
      active: 'app.ts',
      highlight: [13, 14],
    },
    {
      caption: 'Tu turno: en la plantilla todo se lee igual, como signals.',
      files: [app(['computed', 'signal'], ['toSignal'], ['interval'], [], ...CRITERIO), f('app.html', '<button (click)="cantidad.set(cantidad() + 1)">Agregar pan de bono</button>', '<p>Total: {{ total() }}</p>', '<p>Llevas {{ segundos() }} segundos en la tienda</p>')],
      active: 'app.html',
      preview: '%controles%<p>Total: %n*2500%</p><p>Llevas 4 segundos en la tienda</p>',
      controls: [{ kind: 'boton', text: 'Agregar pan de bono', op: 'sumar' }],
    },
  ],
};

// Tema 9: el error de toSignal() sin initialValue
const SIN = '  segundos = toSignal(interval(1000));';
const ERR = "TS2532: Object is possibly 'undefined'.";

export const A12_SIN_INICIAL: LiveCodeConfig = {
  title: 'El error de usar toSignal() sin initialValue',
  steps: [
    {
      caption: 'Sin initialValue, antes del primer segundo el signal vale undefined. Y a undefined no se le puede sumar 1.',
      files: [app([], ['toSignal'], ['interval'], [], SIN), f('app.html', '<p>{{ segundos() + 1 }}</p>')],
      active: 'app.html',
      highlight: [0],
      previewError: ERR,
    },
    {
      caption: 'ng build lo detecta antes de abrir la página: «el objeto puede ser undefined».',
      files: [f(TERMINAL, `✘ [ERROR] ${ERR} [plugin angular-compiler]`, '', '    src/app/app.html:1:6:', '      1 │ <p>{{ segundos() + 1 }}</p>', '        ╵       ~~~~~~~~~~~~~~', '', '  Error occurs in the template of component App.'), app([], ['toSignal'], ['interval'], [], SIN)],
      active: TERMINAL,
      highlight: [0],
      previewError: ERR,
    },
    {
      caption: 'Con initialValue: 0 siempre hay un número y el error desaparece.',
      files: [app([], ['toSignal'], ['interval'], [], SEG), f('app.html', '<p>{{ segundos() + 1 }}</p>')],
      active: 'app.ts',
      highlight: [9],
      preview: '<p>%n%</p>%controles%',
      start: 1,
      controls: [segundo],
    },
  ],
};
