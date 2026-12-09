import { LiveCodeConfig, LiveFile, TERMINAL } from './codigo-vivo-model';

// Capítulo 20 de Angular: formularios reactivos (@angular/forms). Probado con Angular 22.3
// (8 dic 2026): el código de cada paso se compiló con ng build y se recorrió con Playwright
// (escribir, salir del campo, tocar botones); la página de cada paso es la que se vio, y el
// error NG8002 al olvidar ReactiveFormsModule es el que dio el compilador.

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });
/** Líneas (desde 0) que contienen alguno de los textos. */
const hl = (file: LiveFile, ...partes: string[]): number[] =>
  file.code.split('\n').flatMap((l, i) => (partes.some(p => l.includes(p)) ? [i] : []));
/** Número de línea (desde 1) donde aparece el texto, para los captions. */
const ln = (file: LiveFile, texto: string): number => file.code.split('\n').findIndex(l => l.includes(texto)) + 1;

const app = (core: string[], forms: string[], imports: string[], body: string[], antes: string[] = [], common: string[] = []) => f('app.ts',
  `import { ${['Component', ...core].join(', ')} } from '@angular/core';`,
  ...(common.length ? [`import { ${common.join(', ')} } from '@angular/common';`] : []),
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
const poner = (text: string, valor: number) => ({ kind: 'boton' as const, text, op: 'poner' as const, valor });
/** Un input dibujado (no se puede escribir en él) con el texto que tiene. */
const caja = (texto = '') => `<span class="cv-prod">${texto || '&nbsp;'.repeat(16)}</span> `;
/** Muestra el contenido solo cuando el contador vale k. */
const si = (k: number, contenido: string) => `<span class="%n!==${k}?cv-oculto%">${contenido}</span>`;

// Tema 1 · FormControl
const CONTROL = app([], ['FormControl', 'ReactiveFormsModule'], ['ReactiveFormsModule'], ["  nombre = new FormControl('');"]);
const CONTROL_HTML = html('<input [formControl]="nombre" />', '<p>Hola, {{ nombre.value }}</p>');
const CONTROL_HTML_2 = html(
  '<input [formControl]="nombre" />',
  '<p>Hola, {{ nombre.value }}</p>',
  `<button (click)="nombre.setValue('Ana')">Poner Ana</button>`,
);
const CONTROL_HTML_3 = html(
  '<input [formControl]="nombre" />',
  '<p>Hola, {{ nombre.value }}</p>',
  `<button (click)="nombre.setValue('Ana')">Poner Ana</button>`,
  '<button (click)="nombre.reset()">Borrar</button>',
);

export const A20_FORMCONTROL: LiveCodeConfig = {
  title: 'FormControl: un campo que vive en la clase',
  steps: [
    {
      caption: 'nombre es un FormControl creado en la clase; [formControl] lo une con el input. Escribe tu nombre: el párrafo lo repite.',
      files: [CONTROL, CONTROL_HTML],
      active: 'app.html',
      highlight: [0, 1],
      preview: '%controles%<p>Hola, %valor%</p>',
      controls: [campo('Nombre', '')],
    },
    {
      caption: `Línea 3: un botón con nombre.setValue('Ana'). Tócalo: el input y el párrafo pasan a Ana.`,
      files: [CONTROL, CONTROL_HTML_2],
      active: 'app.html',
      preview: `${si(0, caja())}${si(1, caja('Ana'))}<p>Hola, ${si(1, 'Ana')}</p>%controles%`,
      controls: [poner('Poner Ana', 1)],
    },
    {
      caption: 'Línea 4: un botón con nombre.reset(). Pon Ana y luego toca Borrar: el campo vuelve a quedar vacío.',
      files: [CONTROL, CONTROL_HTML_3],
      active: 'app.html',
      preview: `${si(0, caja())}${si(1, caja('Ana'))}<p>Hola, ${si(1, 'Ana')}</p>%controles%`,
      controls: [poner('Poner Ana', 1), poner('Borrar', 0)],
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
  "    this.mensaje.set('Pedido recibido para ' + this.pedido.value.nombre);",
  '  }',
]);
const GRUPO_ENV_HTML = html(
  '<form [formGroup]="pedido" (ngSubmit)="enviar()">',
  '  <input formControlName="nombre" />',
  '  <input formControlName="correo" />',
  '  <button>Enviar</button>',
  '</form>',
  '<p>Pedido de {{ pedido.value.nombre }}</p>',
  '<p>{{ mensaje() }}</p>',
);
const GRUPO_JSON = app(['signal'], ['FormControl', 'FormGroup', 'ReactiveFormsModule'], ['ReactiveFormsModule', 'JsonPipe'], [
  ...GRUPO_BODY,
  "  mensaje = signal('');",
  '',
  '  enviar() {',
  "    this.mensaje.set('Pedido recibido para ' + this.pedido.value.nombre);",
  '  }',
], [], ['JsonPipe']);
const GRUPO_JSON_HTML = html(
  '<form [formGroup]="pedido" (ngSubmit)="enviar()">',
  '  <input formControlName="nombre" />',
  '  <input formControlName="correo" />',
  '  <button>Enviar</button>',
  '</form>',
  '<p>{{ pedido.value | json }}</p>',
  '<p>{{ mensaje() }}</p>',
);

export const A20_FORMGROUP: LiveCodeConfig = {
  title: 'FormGroup: varios campos en un solo objeto',
  steps: [
    {
      caption: 'Un FormGroup con dos campos; cada input dice el suyo con formControlName. Escribe un nombre: pedido.value.nombre lo muestra.',
      files: [GRUPO, GRUPO_HTML],
      active: 'app.html',
      highlight: [0, 1, 2],
      preview: `%controles%${caja()}<p>Pedido de %valor%</p>`,
      controls: [campo('Nombre', '')],
    },
    {
      caption: `Línea 1: (ngSubmit)="enviar()"; línea 4: un botón Enviar; línea 7: el mensaje. Con «Ana» escrito, toca Enviar.`,
      files: [GRUPO_ENV, GRUPO_ENV_HTML],
      active: 'app.html',
      preview: `${caja('Ana')}${caja()}%controles%<p>Pedido de Ana</p><p>${si(1, 'Pedido recibido para Ana')}</p>`,
      controls: [poner('Enviar', 1)],
    },
    {
      caption: `Línea 6: pedido.value | json (y JsonPipe en imports). Con «Ana» y «ana@correo.com», se ve el objeto con todos los campos.`,
      files: [GRUPO_JSON, GRUPO_JSON_HTML],
      active: 'app.html',
      preview: `${caja('Ana')}${caja('ana@correo.com')}<span class="cv-btn-falso">Enviar</span><p>{ "nombre": "Ana", "correo": "ana@correo.com" }</p><p></p>`,
    },
  ],
};

// Tema 3 · FormBuilder y NonNullableFormBuilder
const builder = (servicio: string, valores: string[]) => app(['inject'], [servicio, 'ReactiveFormsModule'], ['ReactiveFormsModule', 'JsonPipe'], [
  `  private fb = inject(${servicio});`,
  ...valores,
], [], ['JsonPipe']);
const VIEJO = builder('FormBuilder', ["  pedido = this.fb.group({ nombre: 'Pan de bono' });"]);
const NUEVO = builder('NonNullableFormBuilder', ["  pedido = this.fb.group({ nombre: 'Pan de bono' });"]);
const NUEVO_2 = builder('NonNullableFormBuilder', ["  pedido = this.fb.group({ nombre: 'Pan de bono', cantidad: 1 });"]);
const BUILDER_HTML = html(
  '<form [formGroup]="pedido">',
  '  <input formControlName="nombre" />',
  '</form>',
  '<button (click)="pedido.reset()">Limpiar</button>',
  '<p>{{ pedido.value | json }}</p>',
);

export const A20_FORMBUILDER: LiveCodeConfig = {
  title: 'FormBuilder: lo mismo, escribiendo menos',
  steps: [
    {
      caption: 'FormBuilder se pide con inject() y fb.group crea el grupo con solo dar los valores. Toca Limpiar: reset() deja el nombre en null.',
      files: [VIEJO, BUILDER_HTML],
      active: 'app.ts',
      highlight: hl(VIEJO, 'inject(FormBuilder)', 'fb.group'),
      preview: `${si(0, caja('Pan de bono'))}${si(1, caja())}%controles%<p>${si(0, '{ "nombre": "Pan de bono" }')}${si(1, '{ "nombre": null }')}</p>`,
      controls: [poner('Limpiar', 1)],
    },
    {
      caption: `Líneas 3 y ${ln(NUEVO, 'inject(')}: ahora es NonNullableFormBuilder. Escribe Mantecada y toca Limpiar: vuelve a Pan de bono, el valor inicial.`,
      files: [NUEVO, BUILDER_HTML],
      active: 'app.ts',
      preview: `${si(0, caja('Pan de bono'))}${si(1, caja('Mantecada'))}%controles%<p>${si(0, '{ "nombre": "Pan de bono" }')}${si(1, '{ "nombre": "Mantecada" }')}</p>`,
      controls: [poner('Escribir Mantecada', 1), poner('Limpiar', 0)],
    },
    {
      caption: `Línea ${ln(NUEVO_2, 'cantidad: 1')}: el grupo suma cantidad: 1. Un campo nuevo es solo un valor más; el json ya lo muestra.`,
      files: [NUEVO_2, BUILDER_HTML],
      active: 'app.ts',
      preview: `${caja('Pan de bono')}<span class="cv-btn-falso">Limpiar</span><p>{ "nombre": "Pan de bono", "cantidad": 1 }</p>`,
    },
  ],
};

// Tema 4 · Validators
const valid = (body: string[]) => app(['inject'], ['NonNullableFormBuilder', 'ReactiveFormsModule', 'Validators'], ['ReactiveFormsModule', 'JsonPipe'], [
  '  private fb = inject(NonNullableFormBuilder);',
  '  cliente = this.fb.group({',
  ...body,
  '  });',
], [], ['JsonPipe']);
const VALID_1 = valid(["    nombre: ['', Validators.required],"]);
const VALID_2 = valid(["    nombre: ['', [Validators.required, Validators.minLength(3)]],"]);
const VALID_3 = valid([
  "    nombre: ['', [Validators.required, Validators.minLength(3)]],",
  "    correo: ['', [Validators.required, Validators.email]],",
]);
const VALID_HTML = html(
  '<form [formGroup]="cliente">',
  '  <input formControlName="nombre" />',
  '</form>',
  '<p>Errores: {{ cliente.controls.nombre.errors | json }}</p>',
);
const VALID_HTML_3 = html(
  '<form [formGroup]="cliente">',
  '  <input formControlName="nombre" />',
  '  <input formControlName="correo" />',
  '</form>',
  '<p>Errores: {{ cliente.controls.nombre.errors | json }}</p>',
  '<button [disabled]="cliente.invalid">Pedir</button>',
);

export const A20_VALIDATORS: LiveCodeConfig = {
  title: 'Validators: las reglas de cada campo',
  steps: [
    {
      caption: 'El campo es una lista: [valor inicial, regla]. Validators.required: no puede quedar vacío. Escribe y borra: errors cambia.',
      files: [VALID_1, VALID_HTML],
      active: 'app.ts',
      highlight: hl(VALID_1, "nombre: ['"),
      preview: '%controles%<p>Errores: <span class="%lleno?cv-oculto%">{ "required": true }</span><span class="%vacio?cv-oculto%">null</span></p>',
      controls: [campo('Nombre', '')],
    },
    {
      caption: `Línea ${ln(VALID_2, "nombre: ['")}: se agrega Validators.minLength(3) (varias reglas van en una lista). Con «An», pide 3 letras y hay 2.`,
      files: [VALID_2, VALID_HTML],
      active: 'app.ts',
      preview: `${caja('An')}<p>Errores: { "minlength": { "requiredLength": 3, "actualLength": 2 } }</p>`,
    },
    {
      caption: `Línea ${ln(VALID_3, "correo: ['")}: un correo con required y email; en el HTML, un botón con [disabled]="cliente.invalid". Con «Ana» en el nombre, escribe un correo.`,
      files: [VALID_3, VALID_HTML_3],
      active: 'app.ts',
      preview: `${caja('Ana')}%controles%<p>Errores: null</p><span class="cv-btn-falso %vacio?cv-apagado% %email-mal?cv-apagado%">Pedir</span>`,
      controls: [campo('Correo', '')],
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
const ERR_TOUCHED = html(
  '<form [formGroup]="cliente">',
  '  <input formControlName="correo" />',
  '  @if (cliente.controls.correo.touched && cliente.controls.correo.invalid) {',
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
      caption: 'El @if solo mira invalid: el correo vacío ya es inválido, así que el mensaje sale al abrir la página, antes de escribir nada.',
      files: [ERR, ERR_SIN],
      active: 'app.html',
      highlight: [2, 3, 4],
      preview: `${caja()}<p class="cv-error-msg">Revisa el correo</p>`,
    },
    {
      caption: 'Línea 3: se agrega touched &&. Al abrir no hay mensaje; toca «Entrar y salir del campo» y aparece.',
      files: [ERR, ERR_TOUCHED],
      active: 'app.html',
      preview: `${caja()}<p class="cv-error-msg %n!==1?cv-oculto%">Revisa el correo</p>%controles%`,
      controls: [poner('Entrar y salir del campo', 1)],
    },
    {
      caption: 'Líneas 4 a 9: hasError elige el mensaje. El campo ya fue tocado: bórralo, escribe ana@ y termina con ana@correo.com.',
      files: [ERR, ERR_HTML],
      active: 'app.html',
      preview: '%controles%<p class="cv-error-msg %lleno?cv-oculto%">El correo es obligatorio</p><p class="cv-error-msg %email-bien?cv-oculto%">Correo no válido</p>',
      controls: [campo('Correo', '')],
    },
  ],
};

// Tema 6 · FormArray
const ARR_BASE = [
  '  private fb = inject(NonNullableFormBuilder);',
  '  pedido = this.fb.group({',
  "    productos: this.fb.array(['Pan de bono']),",
  '  });',
];
const ARR_AGREGAR = ['', '  agregar() {', "    this.pedido.controls.productos.push(this.fb.control(''));", '  }'];
const ARR_QUITAR = ['', '  quitar(i: number) {', '    this.pedido.controls.productos.removeAt(i);', '  }'];
const arr = (body: string[]) => app(['inject'], ['NonNullableFormBuilder', 'ReactiveFormsModule'], ['ReactiveFormsModule'], body);
const ARR = arr(ARR_BASE);
const ARR_MAS = arr([...ARR_BASE, ...ARR_AGREGAR]);
const ARR_MENOS = arr([...ARR_BASE, ...ARR_AGREGAR, ...ARR_QUITAR]);
const arrHtml = (quitar: boolean, agregar: boolean) => html(
  '<form [formGroup]="pedido">',
  '  <div formArrayName="productos">',
  '    @for (producto of pedido.controls.productos.controls; track producto) {',
  '      <input [formControlName]="$index" />',
  ...(quitar ? ['      <button type="button" (click)="quitar($index)">Quitar</button>'] : []),
  '    }',
  '  </div>',
  '</form>',
  ...(agregar ? ['<button (click)="agregar()">Agregar producto</button>'] : []),
  '<p>Productos: {{ pedido.controls.productos.length }}</p>',
);
/** Las filas que hay con el contador en n (de 1 a 4): la primera con Pan de bono. */
const filas = (quitar: boolean) => [1, 2, 3, 4]
  .map(k => `<div class="%n<${k}?cv-oculto%">${caja(k === 1 ? 'Pan de bono' : '')}${quitar ? '<span class="cv-btn-falso">Quitar</span>' : ''}</div>`).join('');

export const A20_FORMARRAY: LiveCodeConfig = {
  title: 'FormArray: una lista de campos que crece',
  steps: [
    {
      caption: 'fb.array crea una lista de controles que empieza con Pan de bono. @for pinta un input por cada uno y $index le dice cuál le toca.',
      files: [ARR, arrHtml(false, false)],
      active: 'app.html',
      highlight: [1, 2, 3],
      preview: `${caja('Pan de bono')}<p>Productos: 1</p>`,
    },
    {
      caption: `agregar() hace push de un control vacío (app.ts, línea ${ln(ARR_MAS, '.push(')}) y un botón lo llama. Tócalo: aparece un input nuevo y el número sube.`,
      files: [ARR_MAS, arrHtml(false, true)],
      active: 'app.html',
      start: 1,
      preview: `${filas(false)}%controles%<p>Productos: %n%</p>`,
      controls: [{ kind: 'boton', text: 'Agregar producto', op: 'sumar', max: 4 }],
    },
    {
      caption: `quitar(i) hace removeAt(i) (app.ts, línea ${ln(ARR_MENOS, 'removeAt')}) y cada fila tiene su botón Quitar. Agrega y quita: la lista y el número cambian juntos.`,
      files: [ARR_MENOS, arrHtml(true, true)],
      active: 'app.html',
      start: 1,
      preview: `${filas(true)}%controles%<p>Productos: %n%</p>`,
      controls: [{ kind: 'boton', text: 'Agregar producto', op: 'sumar', max: 4 }, { kind: 'boton', text: 'Quitar el último', op: 'restar', min: 0 }],
    },
  ],
};

// Tema 7 · ValidatorFn propio
const NO_SOLO_ESPACIOS = [
  '',
  'export const noSoloEspacios: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {',
  '  const texto = control.value as string;',
  "  return texto.length > 0 && texto.trim() === '' ? { soloEspacios: true } : null;",
  '};',
];
const MAXIMO = [
  '',
  'export function maximo(max: number): ValidatorFn {',
  '  return (control: AbstractControl): ValidationErrors | null =>',
  '    control.value > max ? { maximo: { max, actual: control.value } } : null;',
  '}',
];
const propio = (antes: string[], campos: string[]) => app(['inject'], ['AbstractControl', 'NonNullableFormBuilder', 'ReactiveFormsModule', 'ValidationErrors', 'ValidatorFn'], ['ReactiveFormsModule'], [
  '  private fb = inject(NonNullableFormBuilder);',
  '  pedido = this.fb.group({',
  ...campos,
  '  });',
], antes);
const PROPIO = propio(NO_SOLO_ESPACIOS, ["    nota: ['', noSoloEspacios],"]);
const PROPIO_2 = propio([...NO_SOLO_ESPACIOS, ...MAXIMO], ["    nota: ['', noSoloEspacios],", '    cantidad: [1, maximo(24)],']);
const PROPIO_HTML_BASE = [
  '<form [formGroup]="pedido">',
  '  <input formControlName="nota" />',
  '  <input type="number" formControlName="cantidad" />',
  '</form>',
  "@if (pedido.controls.nota.hasError('soloEspacios')) {",
  '  <p>La nota no puede ser solo espacios</p>',
  '}',
];
const PROPIO_HTML = html(...PROPIO_HTML_BASE.filter(l => !l.includes('cantidad')));
const PROPIO_HTML_2 = html(...PROPIO_HTML_BASE,
  "@if (pedido.controls.cantidad.hasError('maximo')) {",
  '  <p>Pediste demasiado</p>',
  '}',
);
const PROPIO_HTML_3 = html(...PROPIO_HTML_BASE,
  "@if (pedido.controls.cantidad.errors?.['maximo']; as e) {",
  '  <p>Máximo {{ e.max }} unidades (pediste {{ e.actual }})</p>',
  '}',
);

export const A20_VALIDADOR_PROPIO: LiveCodeConfig = {
  title: 'Un validador propio con ValidatorFn',
  steps: [
    {
      caption: 'noSoloEspacios es un ValidatorFn: recibe el control y devuelve { soloEspacios: true } o null. Prueba los dos botones.',
      files: [PROPIO, PROPIO_HTML],
      active: 'app.ts',
      highlight: hl(PROPIO, 'ValidatorFn =', 'const texto', 'return texto', "nota: ['"),
      preview: `${si(0, caja())}${si(1, caja('&nbsp;&nbsp;&nbsp;'))}${si(2, caja('Ana'))}<p class="cv-error-msg %n!==1?cv-oculto%">La nota no puede ser solo espacios</p>%controles%`,
      controls: [poner('Escribir tres espacios', 1), poner('Escribir Ana', 2)],
    },
    {
      caption: `Líneas 9 a 12: maximo(max) recibe un número y devuelve el validador; línea ${ln(PROPIO_2, 'maximo(24)')}: la cantidad lo usa con 24. Escribe 30 y luego 12.`,
      files: [PROPIO_2, PROPIO_HTML_2],
      active: 'app.ts',
      highlight: [...hl(PROPIO_2, 'export function maximo', 'return (control', 'control.value > max', 'maximo(24)')],
      start: 1,
      preview: `${caja()}${caja('%n%')}<p class="cv-error-msg %n!==30?cv-oculto%">Pediste demasiado</p>%controles%`,
      controls: [poner('Escribir 30', 30), poner('Escribir 12', 12)],
    },
    {
      caption: "Líneas 8 y 9 del HTML: errors?.['maximo'] trae los datos del error (max y actual) para armar el mensaje. Escribe 30 y luego 12.",
      files: [PROPIO_2, PROPIO_HTML_3],
      active: 'app.html',
      start: 1,
      preview: `${caja()}${caja('%n%')}<p class="cv-error-msg %n!==30?cv-oculto%">Máximo 24 unidades (pediste 30)</p>%controles%`,
      controls: [poner('Escribir 30', 30), poner('Escribir 12', 12)],
    },
  ],
};

// Tema 8 · El error más común
const SIN_BODY = ['  pedido = new FormGroup({', "    nombre: new FormControl(''),", '  });'];
const SIN_MODULO = app([], ['FormControl', 'FormGroup'], [], SIN_BODY);
const CON_MODULO = app([], ['FormControl', 'FormGroup', 'ReactiveFormsModule'], ['ReactiveFormsModule'], SIN_BODY);
const SIN_HTML = html(
  '<form [formGroup]="pedido">',
  '  <input formControlName="nombre" />',
  '</form>',
  '<p>Pedido de {{ pedido.value.nombre }}</p>',
);
const NG8002 = "NG8002: Can't bind to 'formGroup' since it isn't a known property of 'form'.";

export const A20_SIN_REACTIVE: LiveCodeConfig = {
  title: 'El error de olvidar ReactiveFormsModule',
  steps: [
    {
      caption: 'El HTML usa [formGroup], pero imports quedó vacío: falta ReactiveFormsModule. La página no se puede construir.',
      files: [SIN_MODULO, SIN_HTML],
      active: 'app.ts',
      highlight: hl(SIN_MODULO, 'imports: []', "from '@angular/forms'"),
      previewError: NG8002,
    },
    {
      caption: 'Esto dice ng build: no conoce formGroup en <form>, y la marca ~~~ señala la línea 1 de app.html.',
      files: [f(TERMINAL,
        '$ ng build',
        `✘ [ERROR] ${NG8002} Find more at https://next.angular.dev/errors/NG8002 [plugin angular-compiler]`,
        '',
        '    src/app/app.html:1:6:',
        '      1 │ <form [formGroup]="pedido">',
        '        ╵       ~~~~~~~~~~~~~~~~~~~~',
        '',
        '  Error occurs in the template of component App.',
      ), SIN_MODULO, SIN_HTML],
      active: TERMINAL,
      highlight: [1],
      previewError: NG8002,
    },
    {
      caption: 'Líneas 2 y 6: se importa ReactiveFormsModule y se pone en imports. La página se construye; escribe un nombre.',
      files: [CON_MODULO, SIN_HTML],
      active: 'app.ts',
      highlight: hl(CON_MODULO, 'ReactiveFormsModule'),
      preview: '%controles%<p>Pedido de %valor%</p>',
      controls: [campo('Nombre', '')],
    },
  ],
};
