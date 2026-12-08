import { CONSOLA, LiveCodeConfig, LiveFile } from './codigo-vivo-model';

// Capítulo 13 de Angular: detección de cambios y zoneless. Probado con Angular 22.3.2
// (8 dic 2026), en un proyecto creado con ng new (sin zone.js en package.json ni en
// angular.json): un componente sin changeDetection se comporta como OnPush (un dato normal
// cambiado en setTimeout no se ve; un clic en su plantilla sí lo refresca); con
// ChangeDetectionStrategy.Eager el mismo dato se ve en cuanto otra cosa de la página hace
// revisar (un botón de otro componente); signal() y markForCheck() lo arreglan;
// provideZonelessChangeDetection() existe pero ya es el modo por defecto; y
// provideZoneChangeDetection() sin zone.js da NG0908 y la página queda en blanco.

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });
/** Un componente con su plantilla en línea. */
const comp = (file: string, core: string[], extra: string[], template: string[], clase: string, ...body: string[]) => f(file,
  `import { ${['Component', ...core].join(', ')} } from '@angular/core';`,
  '',
  '@Component({',
  `  selector: 'app-${file.replace('.ts', '')}',`,
  ...extra,
  '  template: `',
  ...template.map(l => '    ' + l),
  '  `,',
  '})',
  `export class ${clase} {`,
  ...body,
  '}',
);
const sumar = { kind: 'boton' as const, text: 'Sumar', op: 'sumar' as const };

// Tema 1: qué es la detección de cambios
const CONTADOR = comp('contador.ts', [], [], ['<button (click)="sumar()">Sumar</button>', '<p>Clics: {{ clics }}</p>'], 'Contador',
  '  clics = 0;', '', '  sumar() {', '    this.clics++;', '  }');

export const A13_DETECCION: LiveCodeConfig = {
  title: 'La detección de cambios: Angular revisa y actualiza la página',
  steps: [
    {
      caption: 'clics es un dato normal (no es signal). sumar() le suma 1.',
      files: [CONTADOR],
      active: 'contador.ts',
      highlight: [10, 13],
    },
    {
      caption: 'Cambiar el dato no cambia la página por sí solo. Angular tiene que revisar la plantilla, ver que {{ clics }} cambió y escribir el número nuevo.',
      files: [CONTADOR],
      active: 'contador.ts',
      highlight: [6],
      preview: '<span class="cv-btn-falso">Sumar</span><p>Clics: 0</p>',
    },
    {
      caption: 'Tu turno: después de un clic en su plantilla, Angular revisa el componente. Por eso aquí la página sí se actualiza.',
      files: [CONTADOR],
      active: 'contador.ts',
      preview: '%controles%<p>Clics: %n%</p>',
      controls: [sumar],
    },
  ],
};

// Tema 2: OnPush, el modo por defecto
const AVISO_BODY = ["  mensaje = 'Cargando…';", '  clics = 0;', '', '  constructor() {', "    setTimeout(() => this.mensaje = 'Listo', 1000);", '  }', '', '  sumar() {', '    this.clics++;', '  }'];
const AVISO_TPL = ['<p>Pedido: {{ mensaje }}</p>', '<button (click)="sumar()">Sumar</button>', '<p>Clics: {{ clics }}</p>'];
const AVISO = comp('aviso.ts', [], [], AVISO_TPL, 'Aviso', ...AVISO_BODY);
const AVISO_ONPUSH = comp('aviso.ts', ['ChangeDetectionStrategy'], ['  changeDetection: ChangeDetectionStrategy.OnPush,'], AVISO_TPL, 'Aviso', ...AVISO_BODY);
const PREV_AVISO = '<p class="%n!==0?cv-oculto%">Pedido: Cargando…</p><p class="%n===0?cv-oculto%">Pedido: Listo</p>%controles%<p>Clics: %n%</p>';

export const A13_ONPUSH: LiveCodeConfig = {
  title: 'OnPush: el modo por defecto en Angular 22',
  steps: [
    {
      caption: 'setTimeout ejecuta algo después de 1000 ms: aquí cambia mensaje a «Listo».',
      files: [AVISO],
      active: 'aviso.ts',
      highlight: [15],
    },
    {
      caption: 'Pasan 2 segundos y la página sigue en «Cargando…». Un setTimeout no hace que Angular revise un componente OnPush.',
      files: [AVISO],
      active: 'aviso.ts',
      highlight: [5],
      preview: '<p>Pedido: Cargando…</p><span class="cv-btn-falso">Sumar</span><p>Clics: 0</p>',
    },
    {
      caption: 'No escribimos changeDetection, pero en Angular 22 es lo mismo que poner OnPush. Probado: se comporta igual.',
      files: [AVISO_ONPUSH],
      active: 'aviso.ts',
      highlight: [0, 4],
    },
    {
      caption: 'Tu turno: toca Sumar. El clic hace revisar el componente y, de paso, aparece el «Listo» que estaba guardado.',
      files: [AVISO],
      active: 'aviso.ts',
      highlight: [18, 19, 20],
      preview: PREV_AVISO,
      controls: [sumar],
    },
  ],
};

// Tema 3: ChangeDetectionStrategy.Eager
const EAGER = comp('aviso.ts', ['ChangeDetectionStrategy'], ['  changeDetection: ChangeDetectionStrategy.Eager,'], ['<p>Pedido: {{ mensaje }}</p>'], 'Aviso',
  "  mensaje = 'Cargando…';", '', '  constructor() {', "    setTimeout(() => this.mensaje = 'Listo', 1000);", '  }');
const OTRO = comp('otro.ts', ['signal'], [], ['<button (click)="n.set(n() + 1)">Otro botón</button>', '<p>Otro: {{ n() }}</p>'], 'Otro', '  n = signal(0);');

export const A13_EAGER: LiveCodeConfig = {
  title: 'Eager: revisar siempre, como en las versiones viejas',
  steps: [
    {
      caption: 'Con changeDetection: ChangeDetectionStrategy.Eager, Angular revisa este componente cada vez que revisa la página.',
      files: [EAGER],
      active: 'aviso.ts',
      highlight: [0, 4],
    },
    {
      caption: 'Pasan 2 segundos: sigue «Cargando…». Nada le pidió a Angular revisar la página.',
      files: [EAGER, OTRO],
      active: 'aviso.ts',
      preview: '<p>Pedido: Cargando…</p><span class="cv-btn-falso">Otro botón</span><p>Otro: 0</p>',
    },
    {
      caption: 'Otro componente tiene un botón. Su clic hace que Angular revise, y el Eager se revisa también.',
      files: [EAGER, OTRO],
      active: 'otro.ts',
      highlight: [5, 10],
    },
    {
      caption: 'Tu turno: toca «Otro botón». El aviso Eager pasa a «Listo». Si fuera OnPush, seguiría en «Cargando…» (probado).',
      files: [EAGER, OTRO],
      active: 'otro.ts',
      preview: '<p class="%n!==0?cv-oculto%">Pedido: Cargando…</p><p class="%n===0?cv-oculto%">Pedido: Listo</p>%controles%<p>Otro: %n%</p>',
      controls: [{ kind: 'boton', text: 'Otro botón', op: 'sumar' }],
    },
  ],
};

// Tema 4: zoneless y provideZonelessChangeDetection()
const config = (extra: string[], core: string[]) => f('app.config.ts',
  `import { ${['ApplicationConfig', 'provideBrowserGlobalErrorListeners', ...core].join(', ')} } from '@angular/core';`,
  "import { provideRouter } from '@angular/router';",
  "import { routes } from './app.routes';",
  '',
  'export const appConfig: ApplicationConfig = {',
  '  providers: [',
  '    provideBrowserGlobalErrorListeners(),',
  ...extra,
  '    provideRouter(routes)',
  '  ]',
  '};',
);
const PKG = f('package.json',
  '"dependencies": {',
  '  "@angular/common": "^22.3.0",',
  '  "@angular/compiler": "^22.3.0",',
  '  "@angular/core": "^22.3.0",',
  '  "@angular/forms": "^22.3.0",',
  '  "@angular/platform-browser": "^22.3.0",',
  '  "@angular/router": "^22.3.0",',
  '  "rxjs": "~7.8.0",',
  '  "tslib": "^2.3.0"',
  '}',
);

export const A13_ZONELESS: LiveCodeConfig = {
  title: 'Zoneless: Angular sin zone.js',
  steps: [
    {
      caption: 'El app.config.ts que crea ng new no dice nada de zone.js. Así ya funciona sin él: zoneless es el modo por defecto.',
      files: [config([], [])],
      active: 'app.config.ts',
      highlight: [5, 6, 7, 8],
    },
    {
      caption: 'package.json tampoco trae zone.js: no se instala.',
      files: [config([], []), PKG],
      active: 'package.json',
      highlight: [1, 2, 3, 4, 5, 6, 7, 8],
    },
    {
      caption: 'provideZonelessChangeDetection() existe en Angular 22.3, pero agregarlo no cambia nada: ya es lo que usa. Lo verás en proyectos que vienen de Angular 20.',
      files: [config(['    provideZonelessChangeDetection(),'], ['provideZonelessChangeDetection']), PKG],
      active: 'app.config.ts',
      highlight: [0, 7],
    },
    {
      caption: 'La consola lo confirma: typeof Zone da «undefined». No hay zone.js en la página.',
      files: [f(CONSOLA, '> typeof Zone', "'undefined'"), config([], [])],
      active: CONSOLA,
      highlight: [1],
    },
  ],
};

// Tema 5: por qué zone.js ya no hace falta
const NG0908 = 'RuntimeError: NG0908: In this configuration Angular requires Zone.js';

export const A13_ZONEJS: LiveCodeConfig = {
  title: 'Por qué zone.js ya no hace falta',
  steps: [
    {
      caption: 'Antes, zone.js vigilaba cada clic, setTimeout y respuesta del servidor, y tras cada uno Angular revisaba toda la página, por si acaso.',
      files: [config(['    provideZoneChangeDetection(),'], ['provideZoneChangeDetection'])],
      active: 'app.config.ts',
      highlight: [0, 7],
    },
    {
      caption: 'provideZoneChangeDetection() pide volver a ese modo. Sin zone.js instalado, la página queda en blanco y la consola muestra NG0908.',
      files: [f(CONSOLA, NG0908), config(['    provideZoneChangeDetection(),'], ['provideZoneChangeDetection'])],
      active: CONSOLA,
      highlight: [0],
      previewError: NG0908,
    },
    {
      caption: 'Hoy Angular sabe exactamente qué cambió: un signal que se lee en la plantilla, un evento de la plantilla o markForCheck(). Sin vigilante, la aplicación pesa menos y revisa menos.',
      files: [config([], [])],
      active: 'app.config.ts',
      preview: '<p>Panadería La Espiga</p>',
    },
  ],
};

// Tema 6: el error de una página que no se actualiza
const ROTO = comp('aviso.ts', [], [], ['<p>Pedido: {{ mensaje }}</p>'], 'Aviso',
  "  mensaje = 'Cargando…';", '', '  constructor() {', "    setTimeout(() => this.mensaje = 'Listo', 1000);", '  }');
const CON_SIGNAL = comp('aviso.ts', ['signal'], [], ['<p>Pedido: {{ mensaje() }}</p>'], 'Aviso',
  "  mensaje = signal('Cargando…');", '', '  constructor() {', "    setTimeout(() => this.mensaje.set('Listo'), 1000);", '  }');
const CON_MFC = comp('aviso.ts', ['ChangeDetectorRef', 'inject'], [], ['<p>Pedido: {{ mensaje }}</p>'], 'Aviso',
  '  private cdr = inject(ChangeDetectorRef);', "  mensaje = 'Cargando…';", '', '  constructor() {', '    setTimeout(() => {', "      this.mensaje = 'Listo';", '      this.cdr.markForCheck();', '    }, 1000);', '  }');
const espera = { kind: 'boton' as const, text: 'Esperar 1 segundo', op: 'poner' as const, valor: 1 };

export const A13_NO_ACTUALIZA: LiveCodeConfig = {
  title: 'El error de una página que no se actualiza',
  steps: [
    {
      caption: 'Un dato normal cambiado dentro de setTimeout. No hay error en la terminal ni en la consola…',
      files: [ROTO],
      active: 'aviso.ts',
      highlight: [9, 12],
    },
    {
      caption: '…pero la página se queda en «Cargando…» para siempre. El dato sí cambió; Angular no se enteró.',
      files: [ROTO],
      active: 'aviso.ts',
      preview: '<p>Pedido: Cargando…</p>%controles%',
      controls: [espera],
    },
    {
      caption: 'Arreglo 1 (el recomendado): un signal. Al hacer set(), Angular sabe que debe revisar este componente.',
      files: [CON_SIGNAL],
      active: 'aviso.ts',
      highlight: [0, 5, 9, 12],
    },
    {
      caption: 'Tu turno: espera 1 segundo. Ahora sí cambia.',
      files: [CON_SIGNAL],
      active: 'aviso.ts',
      preview: '<p class="%n!==0?cv-oculto%">Pedido: Cargando…</p><p class="%n===0?cv-oculto%">Pedido: Listo</p>%controles%',
      controls: [espera],
    },
    {
      caption: 'Arreglo 2 (código viejo): markForCheck() de ChangeDetectorRef le avisa a Angular que revise. También funciona.',
      files: [CON_MFC],
      active: 'aviso.ts',
      preview: '<p class="%n!==0?cv-oculto%">Pedido: Cargando…</p><p class="%n===0?cv-oculto%">Pedido: Listo</p>%controles%',
      controls: [espera],
    },
  ],
};
