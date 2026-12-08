import { LiveCodeConfig, LiveFile, TERMINAL } from './codigo-vivo-model';

// Capítulo 20 de Angular: formularios reactivos (@angular/forms). Probado con Angular 22.3.2
// (8 dic 2026), compilado con ng build y recorrido con Playwright: FormControl con
// [formControl], FormGroup con formControlName y (ngSubmit), NonNullableFormBuilder (reset
// vuelve al valor inicial; con FormBuilder vuelve a null), Validators.required/email/
// minLength/pattern, mensajes con touched/invalid/hasError, FormArray con push/removeAt,
// un ValidatorFn propio y el error NG8002 al olvidar ReactiveFormsModule.

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });
/** Líneas (desde 0) que contienen alguno de los textos. */
const hl = (file: LiveFile, ...partes: string[]): number[] =>
  file.code.split('\n').flatMap((l, i) => (partes.some(p => l.includes(p)) ? [i] : []));

const app = (core: string[], forms: string[], imports: string[], body: string[], antes: string[] = []) => f('app.ts',
  `import { ${['Component', ...core].join(', ')} } from '@angular/core';`,
  `import { ${forms.join(', ')} } from '@angular/forms';`,
  ...antes,
  '',
  '@Component({',
  "  selector: 'app-root',",
  `  imports: [${imports.join(', ')}],`,
  "  templateUrl: './app.html',",
  '})',
  'export class App {',
  ...body,
  '}',
);
const html = (...lines: string[]) => f('app.html', ...lines);
const campo = (label: string, placeholder: string) => ({ kind: 'campo' as const, label, placeholder });

// Tema 1 · FormControl
const CONTROL = app([], ['FormControl', 'ReactiveFormsModule'], ['ReactiveFormsModule'], ["  nombre = new FormControl('');"]);
const CONTROL_HTML = html('<input [formControl]="nombre" />', '<p>Hola, {{ nombre.value }}</p>');

export const A20_FORMCONTROL: LiveCodeConfig = {
  title: 'FormControl: un campo que vive en la clase',
  steps: [
    {
      caption: 'Un FormControl es un campo creado en la clase. Empieza con el texto vacío.',
      files: [CONTROL],
      active: 'app.ts',
      highlight: hl(CONTROL, 'new FormControl'),
    },
    {
      caption: 'ReactiveFormsModule trae las directivas de los formularios reactivos. Sin él, el HTML no entiende [formControl].',
      files: [CONTROL],
      active: 'app.ts',
      highlight: hl(CONTROL, 'ReactiveFormsModule'),
    },
    {
      caption: '[formControl] une el input con el control. nombre.value es lo que tiene escrito.',
      files: [CONTROL, CONTROL_HTML],
      active: 'app.html',
      preview: '%controles%<p>Hola, %valor%</p>',
      controls: [campo('Nombre', 'Tu nombre')],
    },
    {
      caption: 'Tu turno: escribe tu nombre. El control guarda cada letra y la página la muestra.',
      files: [CONTROL, CONTROL_HTML],
      active: 'app.html',
      highlight: [1],
      preview: '%controles%<p>Hola, %valor%</p>',
      controls: [campo('Nombre', 'Tu nombre')],
    },
  ],
};

// Tema 2 · FormGroup
const GRUPO_BODY = [
  '  pedido = new FormGroup({',
  "    nombre: new FormControl(''),",
  "    correo: new FormControl(''),",
  '  });',
];
const GRUPO = app([], ['FormControl', 'FormGroup', 'ReactiveFormsModule'], ['ReactiveFormsModule'], GRUPO_BODY);
const GRUPO_HTML = html(
  '<form [formGroup]="pedido">',
  '  <input formControlName="nombre" />',
  '  <input formControlName="correo" />',
  '</form>',
  '<p>Pedido de {{ pedido.value.nombre }}</p>',
);
const GRUPO_ENV = app(['signal'], ['FormControl', 'FormGroup', 'ReactiveFormsModule'], ['ReactiveFormsModule'], [
  ...GRUPO_BODY,
  "  mensaje = signal('');",
  '',
  '  enviar() {',
  "    this.mensaje.set('Pedido de ' + this.pedido.value.nombre);",
  '  }',
]);
const GRUPO_ENV_HTML = html(
  '<form [formGroup]="pedido" (ngSubmit)="enviar()">',
  '  <input formControlName="nombre" />',
  '  <input formControlName="correo" />',
  '  <button>Enviar</button>',
  '</form>',
  '<p>{{ mensaje() }}</p>',
);

export const A20_FORMGROUP: LiveCodeConfig = {
  title: 'FormGroup: varios campos en un solo objeto',
  steps: [
    {
      caption: 'Un FormGroup reúne varios FormControl con un nombre cada uno: nombre y correo.',
      files: [GRUPO],
      active: 'app.ts',
      highlight: hl(GRUPO, 'pedido', 'nombre:', 'correo:'),
    },
    {
      caption: '[formGroup] va en la etiqueta form; cada input dice su campo con formControlName.',
      files: [GRUPO, GRUPO_HTML],
      active: 'app.html',
      preview: '%controles%<p>Pedido de %valor%</p>',
      controls: [campo('Nombre', 'Tu nombre')],
    },
    {
      caption: '(ngSubmit) corre enviar() al tocar el botón, sin recargar la página.',
      files: [GRUPO_ENV, GRUPO_ENV_HTML],
      active: 'app.html',
      highlight: [0, 3, 5],
      preview: '<span class="cv-btn-falso">Enviar</span><p>Pedido de Ana</p>',
    },
    {
      caption: 'pedido.value es un objeto con todos los campos: { nombre: "Ana", correo: "ana@correo.com" }.',
      files: [GRUPO_ENV, GRUPO_ENV_HTML],
      active: 'app.ts',
      highlight: hl(GRUPO_ENV, 'enviar()', 'this.mensaje.set'),
      preview: '<span class="cv-btn-falso">Enviar</span><p>Pedido de Ana</p>',
    },
  ],
};

// Tema 3 · FormBuilder y NonNullableFormBuilder
const VIEJO = app(['inject'], ['FormBuilder', 'ReactiveFormsModule'], ['ReactiveFormsModule'], [
  '  private fb = inject(FormBuilder);',
  "  pedido = this.fb.group({ nombre: 'Pan de bono' });",
]);
const NUEVO = app(['inject'], ['NonNullableFormBuilder', 'ReactiveFormsModule'], ['ReactiveFormsModule'], [
  '  private fb = inject(NonNullableFormBuilder);',
  '  pedido = this.fb.group({',
  "    nombre: 'Pan de bono',",
  '    cantidad: 1,',
  '  });',
]);
const BUILDER_HTML = html(
  '<form [formGroup]="pedido">',
  '  <input formControlName="nombre" />',
  '</form>',
  '<button (click)="pedido.reset()">Limpiar</button>',
  '<p>{{ pedido.value.nombre }}</p>',
);

export const A20_FORMBUILDER: LiveCodeConfig = {
  title: 'FormBuilder: lo mismo, escribiendo menos',
  steps: [
    {
      caption: 'FormBuilder se pide con inject(). fb.group crea el FormGroup y sus controles con solo dar los valores.',
      files: [VIEJO, BUILDER_HTML],
      active: 'app.ts',
      highlight: hl(VIEJO, 'inject(FormBuilder)', 'fb.group'),
      preview: '<span class="cv-btn-falso">Limpiar</span><p>Pan de bono</p>',
    },
    {
      caption: 'Con FormBuilder, reset() deja el campo en null: el valor queda vacío.',
      files: [VIEJO, BUILDER_HTML],
      active: 'app.html',
      highlight: [3],
      preview: '<span class="cv-btn-falso">Limpiar</span><p></p><p class="cv-peligro">nombre: null</p>',
    },
    {
      caption: 'NonNullableFormBuilder crea controles que nunca son null: reset() vuelve al valor inicial.',
      files: [NUEVO, BUILDER_HTML],
      active: 'app.ts',
      preview: '<span class="cv-btn-falso">Limpiar</span><p>Pan de bono</p>',
    },
    {
      caption: 'Tu turno: toca Limpiar. Con NonNullableFormBuilder vuelve a decir Pan de bono.',
      files: [NUEVO, BUILDER_HTML],
      active: 'app.html',
      highlight: [3, 4],
      start: 1,
      preview: '%controles%<p class="%n===0?cv-oculto%">Mantecada</p><p class="%n!==0?cv-oculto%">Pan de bono</p>',
      controls: [{ kind: 'boton', text: 'Escribir Mantecada', op: 'poner', valor: 1 }, { kind: 'boton', text: 'Limpiar', op: 'poner', valor: 0 }],
    },
  ],
};

// Tema 4 · Validators
const VALID = app(['inject'], ['NonNullableFormBuilder', 'ReactiveFormsModule', 'Validators'], ['ReactiveFormsModule'], [
  '  private fb = inject(NonNullableFormBuilder);',
  '  cliente = this.fb.group({',
  "    nombre: ['', [Validators.required, Validators.minLength(3)]],",
  "    correo: ['', [Validators.required, Validators.email]],",
  "    celular: ['', Validators.pattern(/^3\\d{9}$/)],",
  '  });',
]);
const VALID_HTML = html(
  '<form [formGroup]="cliente">',
  '  <input formControlName="nombre" />',
  '  <input formControlName="correo" />',
  '  <input formControlName="celular" />',
  '</form>',
  '<button [disabled]="cliente.invalid">Pedir</button>',
);
const MAL_CORREO = '%vacio?cv-apagado% %email-mal?cv-apagado%';

export const A20_VALIDATORS: LiveCodeConfig = {
  title: 'Validators: las reglas de cada campo',
  steps: [
    {
      caption: 'Cada campo es una lista: [valor inicial, reglas]. Validators trae las reglas listas.',
      files: [VALID],
      active: 'app.ts',
      highlight: hl(VALID, "nombre: ['"),
    },
    {
      caption: 'required: no puede quedar vacío. email: forma de correo. pattern: celular de 10 dígitos que empieza por 3.',
      files: [VALID],
      active: 'app.ts',
      highlight: hl(VALID, "correo: ['", "celular: ['"),
    },
    {
      caption: 'cliente.invalid es true si algún campo incumple una regla. [disabled] apaga el botón mientras tanto.',
      files: [VALID, VALID_HTML],
      active: 'app.html',
      highlight: [5],
      preview: `%controles%<span class="cv-btn-falso ${MAL_CORREO}">Pedir</span>`,
      controls: [campo('Correo', 'tu@correo.com')],
    },
    {
      caption: 'Tu turno: con nombre y celular ya bien llenos, escribe ana@ y luego ana@correo.com en el correo.',
      files: [VALID, VALID_HTML],
      active: 'app.ts',
      highlight: hl(VALID, "correo: ['"),
      preview: `%controles%<span class="cv-btn-falso ${MAL_CORREO}">Pedir</span>`,
      controls: [campo('Correo', 'tu@correo.com')],
    },
  ],
};

// Tema 5 · Mostrar errores
const ERR = app(['inject'], ['NonNullableFormBuilder', 'ReactiveFormsModule', 'Validators'], ['ReactiveFormsModule'], [
  '  private fb = inject(NonNullableFormBuilder);',
  '  cliente = this.fb.group({',
  "    correo: ['', [Validators.required, Validators.email]],",
  '  });',
]);
const ERR_SIN = html(
  '<form [formGroup]="cliente">',
  '  <input formControlName="correo" />',
  '  @if (cliente.controls.correo.invalid) {',
  '    <p>Revisa el correo</p>',
  '  }',
  '</form>',
);
const ERR_HTML = html(
  '<form [formGroup]="cliente">',
  '  <input formControlName="correo" />',
  '  @if (cliente.controls.correo.touched && cliente.controls.correo.invalid) {',
  "    @if (cliente.controls.correo.hasError('required')) {",
  '      <p>El correo es obligatorio</p>',
  '    }',
  "    @if (cliente.controls.correo.hasError('email')) {",
  '      <p>Correo no válido</p>',
  '    }',
  '  }',
  '</form>',
);

export const A20_ERRORES: LiveCodeConfig = {
  title: 'Mostrar el error correcto en el momento correcto',
  steps: [
    {
      caption: 'Con solo invalid, el mensaje sale apenas abre la página, antes de que la persona escriba nada.',
      files: [ERR, ERR_SIN],
      active: 'app.html',
      highlight: [2, 3, 4],
      preview: '<p class="cv-error-msg">Revisa el correo</p>',
    },
    {
      caption: 'touched es true cuando la persona entró al campo y salió. Así el mensaje espera su turno.',
      files: [ERR, ERR_HTML],
      active: 'app.html',
      highlight: [2],
      preview: ' ',
    },
    {
      caption: "hasError('required') y hasError('email') dicen cuál regla falló, para dar el mensaje justo.",
      files: [ERR, ERR_HTML],
      active: 'app.html',
      highlight: [3, 4, 6, 7],
      preview: '<p class="cv-error-msg">El correo es obligatorio</p>',
    },
    {
      caption: 'Tu turno (el campo ya fue tocado): bórralo todo, escribe ana@ y termina con ana@correo.com.',
      files: [ERR, ERR_HTML],
      active: 'app.html',
      preview: '%controles%<p class="cv-error-msg %lleno?cv-oculto%">El correo es obligatorio</p><p class="cv-error-msg %email-bien?cv-oculto%">Correo no válido</p>',
      controls: [campo('Correo', 'tu@correo.com')],
    },
  ],
};

// Tema 6 · FormArray
const ARR = app(['inject'], ['NonNullableFormBuilder', 'ReactiveFormsModule', 'Validators'], ['ReactiveFormsModule'], [
  '  private fb = inject(NonNullableFormBuilder);',
  '  pedido = this.fb.group({',
  "    productos: this.fb.array([this.fb.control('Pan de bono', Validators.required)]),",
  '  });',
]);
const ARR_MAS = app(['inject'], ['NonNullableFormBuilder', 'ReactiveFormsModule', 'Validators'], ['ReactiveFormsModule'], [
  '  private fb = inject(NonNullableFormBuilder);',
  '  pedido = this.fb.group({',
  "    productos: this.fb.array([this.fb.control('Pan de bono', Validators.required)]),",
  '  });',
  '',
  '  agregar() {',
  "    this.pedido.controls.productos.push(this.fb.control('', Validators.required));",
  '  }',
  '',
  '  quitar(i: number) {',
  '    this.pedido.controls.productos.removeAt(i);',
  '  }',
]);
const ARR_HTML = html(
  '<form [formGroup]="pedido">',
  '  <div formArrayName="productos">',
  '    @for (producto of pedido.controls.productos.controls; track producto) {',
  '      <input [formControlName]="$index" />',
  '    }',
  '  </div>',
  '</form>',
  '<p>Productos: {{ pedido.controls.productos.length }}</p>',
);
const ARR_HTML_MAS = html(
  '<form [formGroup]="pedido">',
  '  <div formArrayName="productos">',
  '    @for (producto of pedido.controls.productos.controls; track producto) {',
  '      <input [formControlName]="$index" />',
  '      <button type="button" (click)="quitar($index)">Quitar</button>',
  '    }',
  '  </div>',
  '</form>',
  '<button (click)="agregar()">Agregar producto</button>',
  '<p>Productos: {{ pedido.controls.productos.length }}</p>',
);

export const A20_FORMARRAY: LiveCodeConfig = {
  title: 'FormArray: una lista de campos que crece',
  steps: [
    {
      caption: 'fb.array crea una lista de controles. Empieza con uno: Pan de bono.',
      files: [ARR],
      active: 'app.ts',
      highlight: hl(ARR, 'productos:'),
    },
    {
      caption: 'formArrayName señala la lista; @for pinta un input por control y $index dice cuál es.',
      files: [ARR, ARR_HTML],
      active: 'app.html',
      highlight: [1, 2, 3],
      preview: '<p>Pan de bono</p><p>Productos: 1</p>',
    },
    {
      caption: 'push agrega un control vacío al final; removeAt quita el de esa posición.',
      files: [ARR_MAS, ARR_HTML_MAS],
      active: 'app.ts',
      highlight: hl(ARR_MAS, 'agregar()', '.push(', 'quitar(i', 'removeAt'),
    },
    {
      caption: 'Tu turno: agrega y quita productos. La lista y el número cambian juntos.',
      files: [ARR_MAS, ARR_HTML_MAS],
      active: 'app.html',
      highlight: [4, 8],
      start: 1,
      preview: '<ul>%items:Producto%</ul><p>Productos: %n%</p>%controles%',
      controls: [{ kind: 'boton', text: 'Agregar producto', op: 'sumar' }, { kind: 'boton', text: 'Quitar', op: 'restar', min: 0 }],
    },
  ],
};

// Tema 7 · ValidatorFn propio
const PROPIO_ANTES = [
  '',
  'export const noSoloEspacios: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {',
  '  const texto = control.value as string;',
  "  return texto.length > 0 && texto.trim() === '' ? { soloEspacios: true } : null;",
  '};',
];
const PROPIO = app(['inject'], ['AbstractControl', 'NonNullableFormBuilder', 'ReactiveFormsModule', 'ValidationErrors', 'ValidatorFn'], ['ReactiveFormsModule'], [
  '  private fb = inject(NonNullableFormBuilder);',
  '  pedido = this.fb.group({',
  "    nota: ['', noSoloEspacios],",
  '  });',
], PROPIO_ANTES);
const PROPIO_HTML = html(
  '<form [formGroup]="pedido">',
  '  <input formControlName="nota" />',
  '</form>',
  "@if (pedido.controls.nota.hasError('soloEspacios')) {",
  '  <p>La nota no puede ser solo espacios</p>',
  '}',
);

export const A20_VALIDADOR_PROPIO: LiveCodeConfig = {
  title: 'Un validador propio con ValidatorFn',
  steps: [
    {
      caption: 'Un ValidatorFn recibe el control y devuelve null si está bien, o un objeto con el nombre del error.',
      files: [PROPIO],
      active: 'app.ts',
      highlight: hl(PROPIO, 'ValidatorFn =', 'const texto', 'return texto'),
    },
    {
      caption: 'Se usa igual que los de Angular: en la lista de reglas del campo.',
      files: [PROPIO],
      active: 'app.ts',
      highlight: hl(PROPIO, "nota: ['"),
    },
    {
      caption: "El nombre del error (soloEspacios) es el que se pregunta con hasError. Aquí se escribieron solo espacios.",
      files: [PROPIO, PROPIO_HTML],
      active: 'app.html',
      highlight: [3, 4, 5],
      preview: '<p class="cv-error-msg">La nota no puede ser solo espacios</p>',
    },
  ],
};

// Tema 8 · El error más común
const SIN_MODULO = app(['signal'], ['FormControl', 'FormGroup'], [], [
  ...GRUPO_BODY,
  "  mensaje = signal('');",
  '',
  '  enviar() {',
  "    this.mensaje.set('Pedido de ' + this.pedido.value.nombre);",
  '  }',
]);

export const A20_SIN_REACTIVE: LiveCodeConfig = {
  title: 'El error de olvidar ReactiveFormsModule',
  steps: [
    {
      caption: 'imports quedó vacío: falta ReactiveFormsModule.',
      files: [SIN_MODULO, GRUPO_ENV_HTML],
      active: 'app.ts',
      highlight: hl(SIN_MODULO, 'imports: []'),
      previewError: "NG8002: Can't bind to 'formGroup' since it isn't a known property of 'form'",
    },
    {
      caption: 'ng build se detiene: Angular no conoce formGroup, porque esa directiva viene en ReactiveFormsModule.',
      files: [f(TERMINAL,
        "✘ [ERROR] NG8002: Can't bind to 'formGroup' since it isn't a known property of 'form'. Find more at https://next.angular.dev/errors/NG8002 [plugin angular-compiler]",
        '',
        '    src/app/app.html:1:6:',
        '      1 │ <form [formGroup]="pedido" (ngSubmit)="enviar()">',
        '        ╵       ~~~~~~~~~~~~~~~~~~~~',
        '',
        '  Error occurs in the template of component App.',
      ), GRUPO_ENV_HTML],
      active: TERMINAL,
      highlight: [0],
      previewError: "NG8002: Can't bind to 'formGroup' since it isn't a known property of 'form'",
    },
    {
      caption: 'Se arregla importándolo y poniéndolo en imports. La página vuelve a construirse.',
      files: [GRUPO_ENV, GRUPO_ENV_HTML],
      active: 'app.ts',
      highlight: hl(GRUPO_ENV, 'ReactiveFormsModule'),
      preview: '<span class="cv-btn-falso">Enviar</span><p></p>',
    },
  ],
};
