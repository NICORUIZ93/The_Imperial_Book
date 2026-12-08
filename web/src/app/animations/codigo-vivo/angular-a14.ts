import { CONSOLA, LiveCodeConfig, LiveFile } from './codigo-vivo-model';

// Capítulo 14 de Angular: inyección de dependencias moderna. Probado con Angular 22.3.2
// (8 dic 2026): inject() en un campo y en el constructor; providers en app.config con
// useClass (PreciosNavidad con @Injectable(); sin él, la consola avisa DEPRECATED),
// useValue con un InjectionToken y useFactory que usa inject(); un InjectionToken con su
// propia factory (providedIn: 'root'); providers en un componente: dos <app-caja> comparten
// el Contador de la raíz y dos <app-caja-propia> tienen uno cada una; la inyección por
// constructor; y los errores NG0203 (inject() en un método) y NG0201 (token sin provider).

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
const IMP_PRECIOS = "import { Precios } from './precios';";
const VITRINA = comp('vitrina.ts', ['inject'], [IMP_PRECIOS], [], ['<p>Pan de bono: {{ precios.pan() }}</p>'], 'Vitrina', '  precios = inject(Precios);');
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
      caption: 'Precios es una dependencia: algo que otros componentes necesitan para trabajar.',
      files: [PRECIOS],
      active: 'precios.ts',
      highlight: [2, 3],
    },
    {
      caption: 'La Vitrina no hace new Precios(): se lo pide a Angular con inject(Precios). Angular lo crea y se lo entrega.',
      files: [PRECIOS, VITRINA],
      active: 'vitrina.ts',
      highlight: [1, 10],
    },
    {
      caption: 'La plantilla usa lo que recibió.',
      files: [PRECIOS, VITRINA],
      active: 'vitrina.ts',
      highlight: [6],
      preview: '<p>Pan de bono: 2500</p>',
    },
  ],
};

// Tema 2: inject()
const VITRINA_CONSTRUCTOR = comp('vitrina.ts', ['inject'], [IMP_PRECIOS], [], ['<p>Pan de bono: {{ precios.pan() }}</p>'], 'Vitrina',
  '  precios = inject(Precios);', '', '  constructor() {', '    const otra = inject(Precios);', "    console.log('Precio del pan:', otra.pan());", '  }');

export const A14_INJECT: LiveCodeConfig = {
  title: 'inject(): dónde se puede llamar',
  steps: [
    {
      caption: 'Lo normal: inject() al declarar un campo de la clase. Se ejecuta mientras Angular crea el componente.',
      files: [VITRINA],
      active: 'vitrina.ts',
      highlight: [10],
      preview: '<p>Pan de bono: 2500</p>',
    },
    {
      caption: 'También funciona dentro del constructor: el componente se está creando.',
      files: [VITRINA_CONSTRUCTOR],
      active: 'vitrina.ts',
      highlight: [12, 13, 14, 15],
    },
    {
      caption: 'La consola muestra el precio que entregó Precios.',
      files: [f(CONSOLA, 'Precio del pan: 2500'), VITRINA_CONSTRUCTOR],
      active: CONSOLA,
      highlight: [0],
      preview: '<p>Pan de bono: 2500</p>',
    },
  ],
};

// Tema 3: providers con useClass
const IMP_NAVIDAD = "import { Precios, PreciosNavidad } from './precios';";

export const A14_USECLASS: LiveCodeConfig = {
  title: 'Proveedores: useClass cambia una clase por otra',
  steps: [
    {
      caption: 'En diciembre hay precios de Navidad. PreciosNavidad hereda de Precios (extends) y cambia pan().',
      files: [PRECIOS_NAVIDAD],
      active: 'precios.ts',
      highlight: [0, 9, 10, 11, 12, 13, 14],
    },
    {
      caption: 'Un provider le dice a Angular qué entregar: «cuando pidan Precios, entrega un PreciosNavidad».',
      files: [PRECIOS_NAVIDAD, config([IMP_NAVIDAD], ['    { provide: Precios, useClass: PreciosNavidad },'])],
      active: 'app.config.ts',
      highlight: [3, 9],
    },
    {
      caption: 'La Vitrina no cambió ni una letra: sigue pidiendo Precios, pero ahora muestra 2000.',
      files: [PRECIOS_NAVIDAD, config([IMP_NAVIDAD], ['    { provide: Precios, useClass: PreciosNavidad },']), VITRINA],
      active: 'vitrina.ts',
      highlight: [10],
      preview: '<p>Pan de bono: 2000</p>',
    },
  ],
};

// Tema 4: InjectionToken y useValue
const TOKENS = f('tokens.ts', "import { InjectionToken } from '@angular/core';", '', "export const NOMBRE_TIENDA = new InjectionToken<string>('NOMBRE_TIENDA');");
const TOKENS2 = f('tokens.ts', "import { InjectionToken } from '@angular/core';", '', "export const NOMBRE_TIENDA = new InjectionToken<string>('NOMBRE_TIENDA');", "export const SALUDO = new InjectionToken<string>('SALUDO');");
const IMP_TOKEN = "import { NOMBRE_TIENDA } from './tokens';";
const VALUE = "    { provide: NOMBRE_TIENDA, useValue: 'Panadería La Espiga' },";
const ENCABEZADO = comp('encabezado.ts', ['inject'], [IMP_TOKEN], [], ['<h1>{{ tienda }}</h1>'], 'Encabezado', '  tienda = inject(NOMBRE_TIENDA);');

export const A14_TOKEN: LiveCodeConfig = {
  title: 'InjectionToken y useValue: inyectar un valor que no es una clase',
  steps: [
    {
      caption: 'Un texto no es una clase, así que no se puede pedir por su nombre. Un InjectionToken le da un nombre para pedirlo.',
      files: [TOKENS],
      active: 'tokens.ts',
      highlight: [2],
    },
    {
      caption: 'useValue entrega ese valor tal cual. Se registra en los providers de app.config.ts.',
      files: [TOKENS, config([IMP_TOKEN], [VALUE])],
      active: 'app.config.ts',
      highlight: [3, 9],
    },
    {
      caption: 'Cualquier componente lo pide con inject(NOMBRE_TIENDA) y recibe el texto.',
      files: [TOKENS, config([IMP_TOKEN], [VALUE]), ENCABEZADO],
      active: 'encabezado.ts',
      highlight: [1, 10],
      preview: '<h1>Panadería La Espiga</h1>',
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
      caption: 'Otro token, SALUDO, para un texto que se arma a partir del nombre de la tienda.',
      files: [TOKENS2],
      active: 'tokens.ts',
      highlight: [3],
    },
    {
      caption: 'useFactory recibe una función; Angular la ejecuta y entrega lo que devuelve. Dentro se puede usar inject().',
      files: [TOKENS2, CONFIG_FACTORY],
      active: 'app.config.ts',
      highlight: [0, 10],
    },
    {
      caption: 'El componente pide SALUDO y recibe el texto ya armado.',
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
      caption: '@Service() registra Contador en el inyector raíz (root): una sola copia para toda la aplicación.',
      files: [CONTADOR, CAJA, f('app.html', '<app-caja />', '<app-caja />')],
      active: 'caja.ts',
      highlight: [10],
    },
    {
      caption: 'Tu turno: hay dos cajas y comparten el mismo Contador. Vende en una y las dos muestran lo mismo.',
      files: [CONTADOR, CAJA, f('app.html', '<app-caja />', '<app-caja />')],
      active: 'app.html',
      preview: '<p><span class="cv-btn-falso">Vendidos: %n%</span> <span class="cv-btn-falso">Vendidos: %n%</span></p>%controles%',
      controls: [vender],
    },
    {
      caption: 'providers: [Contador] en el componente crea un inyector propio: cada CajaPropia recibe su propio Contador.',
      files: [CONTADOR, CAJA_PROPIA, f('app.html', '<app-caja-propia />', '<app-caja-propia />')],
      active: 'caja-propia.ts',
      highlight: [5],
    },
    {
      caption: 'Tu turno: ahora cada caja cuenta lo suyo. Angular busca primero en el componente y, si no hay provider, sube hasta la raíz.',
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
      caption: 'La forma moderna, para comparar: un campo con inject().',
      files: [VITRINA],
      active: 'vitrina.ts',
      highlight: [10],
      preview: '<p>Pan de bono: 2500</p>',
    },
    {
      caption: 'La forma antigua: el servicio va como parámetro del constructor, con su tipo. Angular lee el tipo (Precios) y lo entrega.',
      files: [VIEJA],
      active: 'vitrina.ts',
      highlight: [0, 10],
    },
    {
      caption: 'private precios crea el campo solo. Funciona igual en Angular 22.3, y la verás en casi todos los proyectos que ya existen.',
      files: [VIEJA],
      active: 'vitrina.ts',
      highlight: [10],
      preview: '<p>Pan de bono: 2500</p>',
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
