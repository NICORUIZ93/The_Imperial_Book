import { CONSOLA, LiveCodeConfig, LiveFile } from './codigo-vivo-model';

// Capítulo 14 de Angular: inyección de dependencias moderna. Probado con Angular 22.3.2
// (8 dic 2026): inject() en un campo y en el constructor; providers en app.config con
// useClass (PreciosNavidad con @Injectable(); sin él, la consola avisa DEPRECATED),
// useValue con un InjectionToken y useFactory que usa inject(); un InjectionToken con su
// propia factory (providedIn: 'root'); providers en un componente: dos <app-caja> comparten
// el Contador de la raíz y dos <app-caja-propia> tienen uno cada una; la inyección por
// constructor; y los errores NG0203 (inject() en un método) y NG0201 (token sin provider).
// Revisado el 8 dic 2026 (segunda ronda): cada paso muestra la página; el primero ya funciona.

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });
const comp = (file: string, core: string[], imports: string[], extra: string[], template: string[], clase: string, ...body: string[]) => f(file,
  `import { ${['Component', ...core].join(', ')} } from '@angular/core';`,
  ...imports,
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
const PRECIOS = f('precios.ts', "import { Service } from '@angular/core';", '', '@Service()', 'export class Precios {', '  pan() {', '    return 2500;', '  }', '}');
const PRECIOS_NAVIDAD = f('precios.ts',
  "import { Injectable, Service } from '@angular/core';", '', '@Service()', 'export class Precios {', '  pan() {', '    return 2500;', '  }', '}',
  '', '@Injectable()', 'export class PreciosNavidad extends Precios {', '  override pan() {', '    return 2000;', '  }', '}');
const PRECIOS_2600 = f('precios.ts', "import { Service } from '@angular/core';", '', '@Service()', 'export class Precios {', '  pan() {', '    return 2600;', '  }', '}');
const PRECIOS_DOS = f('precios.ts', "import { Service } from '@angular/core';", '', '@Service()', 'export class Precios {', '  pan() {', '    return 2500;', '  }', '', '  almojabana() {', '    return 2200;', '  }', '}');
const IMP_PRECIOS = "import { Precios } from './precios';";
const VITRINA = comp('vitrina.ts', ['inject'], [IMP_PRECIOS], [], ['<p>Pan de bono: {{ precios.pan() }}</p>'], 'Vitrina', '  precios = inject(Precios);');
const VITRINA_DOS = comp('vitrina.ts', ['inject'], ["import { Precios } from './precios';"], [], ['<p>Pan de bono: {{ precios.pan() }}</p>', '<p>Almojábana: {{ precios.almojabana() }}</p>'], 'Vitrina', '  precios = inject(Precios);');
const config = (imports: string[], extra: string[], core: string[] = []) => f('app.config.ts',
  `import { ${['ApplicationConfig', ...core, 'provideBrowserGlobalErrorListeners'].join(', ')} } from '@angular/core';`,
  "import { provideRouter } from '@angular/router';",
  "import { routes } from './app.routes';",
  ...imports,
  '',
  'export const appConfig: ApplicationConfig = {',
  '  providers: [',
  '    provideBrowserGlobalErrorListeners(),',
  '    provideRouter(routes),',
  ...extra,
  '  ]',
  '};',
);

// Tema 1: qué es la inyección de dependencias
export const A14_DI: LiveCodeConfig = {
  title: 'La inyección de dependencias: pedir en vez de crear',
  steps: [
    {
      caption: 'Precios es un servicio. La Vitrina no hace new Precios(): en la línea 11 se lo pide a Angular con inject(Precios). La página muestra 2500.',
      files: [PRECIOS, VITRINA],
      active: 'vitrina.ts',
      highlight: [6, 10],
      preview: '<p>Pan de bono: 2500</p>',
    },
    {
      caption: 'Línea 6 de precios.ts: pan() pasa a devolver 2600. La Vitrina no cambió y ahora muestra 2600.',
      files: [PRECIOS_2600, VITRINA],
      active: 'precios.ts',
      highlight: [5],
      preview: '<p>Pan de bono: 2600</p>',
    },
    {
      caption: 'Líneas 10 a 12: Precios aprende almojabana(). La Vitrina agrega una línea para mostrarlo: Almojábana: 2200.',
      files: [PRECIOS_DOS, VITRINA_DOS],
      active: 'precios.ts',
      preview: '<p>Pan de bono: 2500</p><p>Almojábana: 2200</p>',
    },
  ],
};

// Tema 2: inject()
const VITRINA_CONSTRUCTOR = comp('vitrina.ts', ['inject'], [IMP_PRECIOS], [], ['<p>Pan de bono: {{ precios.pan() }}</p>'], 'Vitrina',
  '  precios = inject(Precios);', '', '  constructor() {', '    const otra = inject(Precios);', "    console.log('Precio del pan: ' + otra.pan());", '  }');

const CAJERO = f('cajero.ts', "import { Service, inject } from '@angular/core';", "import { Precios } from './precios';", '', '@Service()', 'export class Cajero {', '  private precios = inject(Precios);', '', '  cobrar(cantidad: number) {', '    return cantidad * this.precios.pan();', '  }', '}');
const VITRINA_CAJERO = comp('vitrina.ts', ['inject'], ["import { Cajero } from './cajero';", IMP_PRECIOS], [], ['<p>Pan de bono: {{ precios.pan() }}</p>', '<p>Tres panes: {{ cajero.cobrar(3) }}</p>'], 'Vitrina',
  '  precios = inject(Precios);', '  cajero = inject(Cajero);');

export const A14_INJECT: LiveCodeConfig = {
  title: 'inject(): dónde se puede llamar',
  steps: [
    {
      caption: 'Lo normal: línea 11, inject() al declarar un campo. Se ejecuta mientras Angular crea el componente.',
      files: [PRECIOS, VITRINA],
      active: 'vitrina.ts',
      highlight: [10],
      preview: '<p>Pan de bono: 2500</p>',
    },
    {
      caption: 'Líneas 13 a 16: inject() también funciona en el constructor. La página no cambia; la consola (F12) dice «Precio del pan: 2500».',
      files: [f(CONSOLA, 'Precio del pan: 2500'), PRECIOS, VITRINA_CONSTRUCTOR],
      active: 'vitrina.ts',
      preview: '<p>Pan de bono: 2500</p>',
    },
    {
      caption: 'Un servicio nuevo, Cajero, pide Precios con inject() (línea 6). La Vitrina pide el Cajero y muestra Tres panes: 7500.',
      files: [PRECIOS, CAJERO, VITRINA_CAJERO],
      active: 'cajero.ts',
      highlight: [5, 7, 8, 9],
      preview: '<p>Pan de bono: 2500</p><p>Tres panes: 7500</p>',
    },
  ],
};

// Tema 3: providers con useClass
const IMP_NAVIDAD = "import { Precios, PreciosNavidad } from './precios';";

export const A14_USECLASS: LiveCodeConfig = {
  title: 'Proveedores: useClass cambia una clase por otra',
  steps: [
    {
      caption: 'Así está: app.config.ts no dice nada de Precios, así que Angular entrega el Precios normal. La Vitrina muestra 2500.',
      files: [PRECIOS, config([], []), VITRINA],
      active: 'app.config.ts',
      highlight: [6, 7, 8],
      preview: '<p>Pan de bono: 2500</p>',
    },
    {
      caption: 'Líneas 10 a 15 de precios.ts: PreciosNavidad hereda de Precios (extends) y su pan() devuelve 2000. Nadie la usa todavía: la página sigue en 2500.',
      files: [PRECIOS_NAVIDAD, config([], []), VITRINA],
      active: 'precios.ts',
      highlight: [0, 9, 10, 11, 12, 13, 14],
      preview: '<p>Pan de bono: 2500</p>',
    },
    {
      caption: 'Línea 10 de app.config.ts: «cuando pidan Precios, entrega un PreciosNavidad». La Vitrina no cambió ni una letra y ahora muestra 2000.',
      files: [PRECIOS_NAVIDAD, config([IMP_NAVIDAD], ['    { provide: Precios, useClass: PreciosNavidad },']), VITRINA],
      active: 'app.config.ts',
      highlight: [3, 9],
      preview: '<p>Pan de bono: 2000</p>',
    },
  ],
};

// Tema 4: InjectionToken y useValue
const TOKENS = f('tokens.ts', "import { InjectionToken } from '@angular/core';", '', "export const NOMBRE_TIENDA = new InjectionToken<string>('NOMBRE_TIENDA');");
const TOKENS2 = f('tokens.ts', "import { InjectionToken } from '@angular/core';", '', "export const NOMBRE_TIENDA = new InjectionToken<string>('NOMBRE_TIENDA');", "export const SALUDO = new InjectionToken<string>('SALUDO');");
const IMP_TOKEN = "import { NOMBRE_TIENDA } from './tokens';";
const VALUE = "    { provide: NOMBRE_TIENDA, useValue: 'Panadería La Espiga' },";
const TOKENS_MIN = f('tokens.ts', "import { InjectionToken } from '@angular/core';", '', "export const NOMBRE_TIENDA = new InjectionToken<string>('NOMBRE_TIENDA');", "export const PEDIDO_MINIMO = new InjectionToken<number>('PEDIDO_MINIMO');");
const IMP_MIN = "import { NOMBRE_TIENDA, PEDIDO_MINIMO } from './tokens';";
const CONFIG_MIN = config([IMP_MIN], [VALUE, '    { provide: PEDIDO_MINIMO, useValue: 5000 },']);
const ENCABEZADO = comp('encabezado.ts', ['inject'], [IMP_TOKEN], [], ['<h1>{{ tienda }}</h1>'], 'Encabezado', '  tienda = inject(NOMBRE_TIENDA);');

const ENCABEZADO_MIN = comp('encabezado.ts', ['inject'], [IMP_MIN], [], ['<h1>{{ tienda }}</h1>', '<p>Pedido mínimo: {{ minimo }}</p>'], 'Encabezado',
  '  tienda = inject(NOMBRE_TIENDA);', '  minimo = inject(PEDIDO_MINIMO);');

export const A14_TOKEN: LiveCodeConfig = {
  title: 'InjectionToken y useValue: inyectar un valor que no es una clase',
  steps: [
    {
      caption: 'NOMBRE_TIENDA es un token: una etiqueta para pedir un texto. app.config.ts le da su valor con useValue y el Encabezado lo pide con inject().',
      files: [TOKENS, config([IMP_TOKEN], [VALUE]), ENCABEZADO],
      active: 'tokens.ts',
      highlight: [2],
      preview: '<h1>Panadería La Espiga</h1>',
    },
    {
      caption: 'Línea 4: otro token, PEDIDO_MINIMO, de número. En app.config.ts recibe 5000. La página aún no cambia: nadie lo pide.',
      files: [TOKENS_MIN, CONFIG_MIN, ENCABEZADO],
      active: 'tokens.ts',
      preview: '<h1>Panadería La Espiga</h1>',
    },
    {
      caption: 'Línea 13 del Encabezado: minimo = inject(PEDIDO_MINIMO). La página muestra Pedido mínimo: 5000.',
      files: [TOKENS_MIN, CONFIG_MIN, ENCABEZADO_MIN],
      active: 'encabezado.ts',
      preview: '<h1>Panadería La Espiga</h1><p>Pedido mínimo: 5000</p>',
    },
  ],
};

// Tema 5: useFactory
const FACTORY = "    { provide: SALUDO, useFactory: () => 'Bienvenido a ' + inject(NOMBRE_TIENDA) },";
const CONFIG_FACTORY = config(["import { NOMBRE_TIENDA, SALUDO } from './tokens';"], [VALUE, FACTORY], ['inject']);
const ENCABEZADO2 = comp('encabezado.ts', ['inject'], ["import { NOMBRE_TIENDA, SALUDO } from './tokens';"], [], ['<h1>{{ tienda }}</h1>', '<p>{{ saludo }}</p>'], 'Encabezado',
  '  tienda = inject(NOMBRE_TIENDA);', '  saludo = inject(SALUDO);');

export const A14_FACTORY: LiveCodeConfig = {
  title: 'useFactory: calcular el valor con una función',
  steps: [
    {
      caption: 'Se parte del tema anterior: NOMBRE_TIENDA con useValue y un Encabezado que lo muestra.',
      files: [TOKENS, config([IMP_TOKEN], [VALUE]), ENCABEZADO],
      active: 'encabezado.ts',
      highlight: [10],
      preview: '<h1>Panadería La Espiga</h1>',
    },
    {
      caption: 'Línea 11 de app.config.ts: SALUDO usa useFactory. Angular ejecuta la función y entrega lo que devuelve; adentro, inject() trae el nombre. La página aún no cambia.',
      files: [TOKENS2, CONFIG_FACTORY, ENCABEZADO],
      active: 'app.config.ts',
      highlight: [0, 3, 10],
      preview: '<h1>Panadería La Espiga</h1>',
    },
    {
      caption: 'Línea 13 del Encabezado: saludo = inject(SALUDO). Recibe el texto ya armado: Bienvenido a Panadería La Espiga.',
      files: [TOKENS2, CONFIG_FACTORY, ENCABEZADO2],
      active: 'encabezado.ts',
      highlight: [7, 12],
      preview: '<h1>Panadería La Espiga</h1><p>Bienvenido a Panadería La Espiga</p>',
    },
  ],
};

// Tema 6: jerarquía de inyectores
const CONTADOR = f('contador.ts', "import { Service, signal } from '@angular/core';", '', '@Service()', 'export class Contador {', '  vendidos = signal(0);', '', '  vender() {', '    this.vendidos.update(n => n + 1);', '  }', '}');
const IMP_CONT = "import { Contador } from './contador';";
const BOTON = ['<button (click)="contador.vender()">Vendidos: {{ contador.vendidos() }}</button>'];
const CAJA = comp('caja.ts', ['inject'], [IMP_CONT], [], BOTON, 'Caja', '  contador = inject(Contador);');
const CAJA_PROPIA = comp('caja-propia.ts', ['inject'], [IMP_CONT], ['  providers: [Contador],'], BOTON, 'CajaPropia', '  contador = inject(Contador);');
const vender = { kind: 'boton' as const, text: 'Vender en la primera caja', op: 'sumar' as const };

export const A14_JERARQUIA: LiveCodeConfig = {
  title: 'Jerarquía de inyectores: una copia para todos o una por componente',
  steps: [
    {
      caption: 'Contador tiene @Service(): una sola copia en el inyector raíz. App pone dos cajas, y las dos muestran Vendidos: 0.',
      files: [CONTADOR, CAJA, f('app.html', '<app-caja />', '<app-caja />')],
      active: 'caja.ts',
      highlight: [10],
      preview: '<p><span class="cv-btn-falso">Vendidos: 0</span> <span class="cv-btn-falso">Vendidos: 0</span></p>',
    },
    {
      caption: 'Tu turno: vende en la primera caja. Las dos cambian juntas porque comparten el mismo Contador.',
      files: [CONTADOR, CAJA, f('app.html', '<app-caja />', '<app-caja />')],
      active: 'app.html',
      preview: '<p><span class="cv-btn-falso">Vendidos: %n%</span> <span class="cv-btn-falso">Vendidos: %n%</span></p>%controles%',
      controls: [vender],
    },
    {
      caption: 'Línea 6 de caja-propia.ts: providers: [Contador]. Cada CajaPropia tiene su propio inyector y su propio Contador.',
      files: [CONTADOR, CAJA_PROPIA, f('app.html', '<app-caja-propia />', '<app-caja-propia />')],
      active: 'caja-propia.ts',
      highlight: [5],
      preview: '<p><span class="cv-btn-falso">Vendidos: 0</span> <span class="cv-btn-falso">Vendidos: 0</span></p>',
    },
    {
      caption: 'Tu turno: vende en la primera caja. Solo cambia esa: Angular encontró Contador en el componente y no subió a la raíz.',
      files: [CONTADOR, CAJA_PROPIA, f('app.html', '<app-caja-propia />', '<app-caja-propia />')],
      active: 'app.html',
      preview: '<p><span class="cv-btn-falso">Vendidos: %n%</span> <span class="cv-btn-falso">Vendidos: 0</span></p>%controles%',
      controls: [vender],
    },
  ],
};

// Tema 7: inyección por constructor
const VIEJA = comp('vitrina.ts', [], [IMP_PRECIOS], [], ['<p>Pan de bono: {{ precios.pan() }}</p>'], 'Vitrina', '  constructor(private precios: Precios) {}');

export const A14_CONSTRUCTOR: LiveCodeConfig = {
  title: 'La forma antigua: inyección por constructor',
  steps: [
    {
      caption: 'La forma moderna, para comparar: línea 11, un campo con inject().',
      files: [PRECIOS, VITRINA],
      active: 'vitrina.ts',
      highlight: [10],
      preview: '<p>Pan de bono: 2500</p>',
    },
    {
      caption: 'Línea 11: la forma antigua. Precios va como parámetro del constructor; Angular lee el tipo y lo entrega. La página es la misma.',
      files: [PRECIOS, VIEJA],
      active: 'vitrina.ts',
      highlight: [0, 10],
      preview: '<p>Pan de bono: 2500</p>',
    },
    {
      caption: 'Línea 6 de precios.ts: pan() devuelve 2600. La Vitrina antigua también lo recibe: las dos formas entregan el mismo servicio.',
      files: [PRECIOS_2600, VIEJA],
      active: 'precios.ts',
      highlight: [5],
      preview: '<p>Pan de bono: 2600</p>',
    },
  ],
};

// Tema 8: el error NG0203
const NG0203 = 'ERROR RuntimeError: NG0203: The `_Contador` token injection failed. `inject()` function must be called from an injection context such as a constructor, a factory function, a field initializer, or a function used with `runInInjectionContext`. Find more at https://v22.angular.dev/errors/NG0203';
const MAL = comp('boton-vender.ts', ['inject'], [IMP_CONT], [], ['<button (click)="vender()">Vender</button>'], 'BotonVender', '  vender() {', '    inject(Contador).vender();', '  }');
const BIEN = comp('boton-vender.ts', ['inject'], [IMP_CONT], [], ['<button (click)="vender()">Vender</button>', '<p>Vendidos: {{ contador.vendidos() }}</p>'], 'BotonVender',
  '  contador = inject(Contador);', '', '  vender() {', '    this.contador.vender();', '  }');

export const A14_NG0203: LiveCodeConfig = {
  title: 'El error NG0203: inject() fuera de lugar',
  steps: [
    {
      caption: 'inject() dentro de un método. ng build compila sin quejarse…',
      files: [MAL],
      active: 'boton-vender.ts',
      highlight: [10, 11, 12],
      preview: '<span class="cv-btn-falso">Vender</span>',
    },
    {
      caption: '…pero al tocar el botón, la consola (F12) muestra NG0203. Un método se ejecuta mucho después de crear el componente.',
      files: [f(CONSOLA, NG0203), MAL],
      active: CONSOLA,
      highlight: [0],
      preview: '<span class="cv-btn-falso">Vender</span>',
    },
    {
      caption: 'Tu turno: se pide en un campo, una vez, y el método usa ese campo.',
      files: [BIEN],
      active: 'boton-vender.ts',
      highlight: [7, 11, 14],
      preview: '%controles%<p>Vendidos: %n%</p>',
      controls: [{ kind: 'boton', text: 'Vender', op: 'sumar' }],
    },
  ],
};
