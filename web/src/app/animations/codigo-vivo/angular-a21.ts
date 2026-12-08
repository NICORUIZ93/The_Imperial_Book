import { LiveCodeConfig, LiveFile, TERMINAL } from './codigo-vivo-model';

// Capítulo 21 de Angular: Signal Forms (@angular/forms/signals, API pública desde
// Angular 22.0). Probado con Angular 22.3.2 (8 dic 2026), compilado con ng build y
// recorrido con Playwright: form() y [formField]; required, email, min, minLength y
// pattern con errors(); schema() y apply(); validate() con una regla propia;
// validateAsync() con resource() y pending(); valid/invalid/touched/dirty/errors;
// <form [formRoot]> con submission (action, onInvalid) y reset(); y el error NG8002
// al olvidar FormField.

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });
/** Líneas (desde 0) que contienen alguno de los textos. */
const hl = (file: LiveFile, ...partes: string[]): number[] =>
  file.code.split('\n').flatMap((l, i) => (partes.some(p => l.includes(p)) ? [i] : []));

const app = (core: string[], signals: string[], body: string[], antes: string[] = [], imports = ['FormField']) => f('app.ts',
  `import { ${['Component', ...core].join(', ')} } from '@angular/core';`,
  `import { ${signals.join(', ')} } from '@angular/forms/signals';`,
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

// Tema 1 · form()
const MODELO = "  modelo = signal({ nombre: '', cantidad: 1 });";
const FORM_0 = app(['signal'], ['form'], [MODELO], [], []);
const FORM_1 = app(['signal'], ['form'], [MODELO, '  pedido = form(this.modelo);'], [], []);
const FORM_HTML = html('<p>{{ modelo().nombre }} pide {{ modelo().cantidad }}</p>');

export const A21_FORM: LiveCodeConfig = {
  title: 'form(): un formulario hecho de un signal',
  steps: [
    {
      caption: 'El modelo es un signal con los datos del formulario: un nombre y una cantidad.',
      files: [FORM_0],
      active: 'app.ts',
      highlight: hl(FORM_0, 'modelo = signal'),
    },
    {
      caption: 'form() convierte el modelo en un formulario. pedido.nombre y pedido.cantidad son sus campos.',
      files: [FORM_1],
      active: 'app.ts',
      highlight: hl(FORM_1, "from '@angular/forms/signals'", 'form(this.modelo)'),
    },
    {
      caption: 'El modelo se lee como cualquier signal: modelo().nombre.',
      files: [FORM_1, FORM_HTML],
      active: 'app.html',
      preview: '<p> pide 1</p>',
    },
  ],
};

// Tema 2 · [formField] y FormField
const FIELD = app(['signal'], ['form', 'FormField'], [MODELO, '  pedido = form(this.modelo);']);
const FIELD_HTML = html(
  '<input [formField]="pedido.nombre" />',
  '<input type="number" [formField]="pedido.cantidad" />',
  '<p>{{ modelo().nombre }} pide {{ modelo().cantidad }}</p>',
);

export const A21_FORMFIELD: LiveCodeConfig = {
  title: '[formField]: unir un input con su campo',
  steps: [
    {
      caption: 'FormField es la directiva de [formField]. Se importa y se pone en imports.',
      files: [FIELD],
      active: 'app.ts',
      highlight: hl(FIELD, 'FormField'),
    },
    {
      caption: '[formField] une cada input con su campo. type="number" guarda un número, no un texto.',
      files: [FIELD, FIELD_HTML],
      active: 'app.html',
      highlight: [0, 1],
      preview: '%controles%<p>%valor% pide 1</p>',
      controls: [campo('Nombre', 'Tu nombre')],
    },
    {
      caption: 'Tu turno: escribe un nombre. Lo escrito entra solo al modelo, sin copiarlo a mano.',
      files: [FIELD, FIELD_HTML],
      active: 'app.html',
      highlight: [2],
      preview: '%controles%<p>%valor% pide 1</p>',
      controls: [campo('Nombre', 'Tu nombre')],
    },
  ],
};

// Tema 3 · Reglas
const MODELO_C = "  modelo = signal({ nombre: '', correo: '', celular: '', cantidad: 1 });";
const REGLAS_BODY = (reglas: string[]) => [MODELO_C, '  cliente = form(this.modelo, (campo) => {', ...reglas, '  });'];
const R_REQ = ["    required(campo.nombre, { message: 'Escribe tu nombre' });"];
const R_TODAS = [
  ...R_REQ,
  '    minLength(campo.nombre, 3);',
  "    required(campo.correo, { message: 'El correo es obligatorio' });",
  "    email(campo.correo, { message: 'Correo no válido' });",
  '    pattern(campo.celular, /^3\\d{9}$/);',
  '    min(campo.cantidad, 1);',
];
const REGLAS_1 = app(['signal'], ['form', 'FormField', 'required'], REGLAS_BODY(R_REQ));
const REGLAS_2 = app(['signal'], ['email', 'form', 'FormField', 'min', 'minLength', 'pattern', 'required'], REGLAS_BODY(R_TODAS));
const REGLAS_HTML_1 = html(
  '<input [formField]="cliente.nombre" />',
  '@if (cliente.nombre().invalid()) {',
  '  <p>Escribe tu nombre</p>',
  '}',
);
const REGLAS_HTML_2 = html(
  '<input [formField]="cliente.nombre" />',
  '<input [formField]="cliente.correo" />',
  '<input [formField]="cliente.celular" />',
  '<input type="number" [formField]="cliente.cantidad" />',
  '@for (error of cliente.correo().errors(); track error.kind) {',
  '  <p>{{ error.message }}</p>',
  '}',
);

export const A21_REGLAS: LiveCodeConfig = {
  title: 'Reglas: required, email, min, minLength y pattern',
  steps: [
    {
      caption: 'La segunda parte de form() es una función con las reglas. required: el nombre no puede quedar vacío.',
      files: [REGLAS_1, REGLAS_HTML_1],
      active: 'app.ts',
      highlight: hl(REGLAS_1, 'required', 'form(this.modelo'),
    },
    {
      caption: 'invalid() dice si el campo incumple una regla. Tu turno: escribe y borra.',
      files: [REGLAS_1, REGLAS_HTML_1],
      active: 'app.html',
      preview: '%controles%<p class="cv-error-msg %lleno?cv-oculto%">Escribe tu nombre</p>',
      controls: [campo('Nombre', 'Tu nombre')],
    },
    {
      caption: 'Más reglas: minLength (mínimo de letras), email, pattern (un patrón) y min (número mínimo).',
      files: [REGLAS_2, REGLAS_HTML_2],
      active: 'app.ts',
      highlight: hl(REGLAS_2, 'minLength(campo', 'email(campo', 'pattern(campo', 'min(campo'),
    },
    {
      caption: 'errors() es la lista de errores del campo, cada uno con kind (qué regla) y message. Tu turno: escribe un correo.',
      files: [REGLAS_2, REGLAS_HTML_2],
      active: 'app.html',
      highlight: [4, 5, 6],
      preview: '%controles%<p class="cv-error-msg %lleno?cv-oculto%">El correo es obligatorio</p><p class="cv-error-msg %email-bien?cv-oculto%">Correo no válido</p>',
      controls: [campo('Correo', 'tu@correo.com')],
    },
  ],
};

// Tema 4 · schema()
const SCHEMA_ANTES = [
  '',
  'interface Cliente {',
  '  nombre: string;',
  '  correo: string;',
  '}',
  '',
  'export const reglasCliente = schema<Cliente>((c) => {',
  '  required(c.nombre);',
  '  required(c.correo);',
  '  email(c.correo);',
  '});',
];
const SCHEMA_1 = app(['signal'], ['email', 'form', 'FormField', 'required', 'schema'], [
  "  modelo = signal<Cliente>({ nombre: '', correo: '' });",
  '  registro = form(this.modelo, reglasCliente);',
], SCHEMA_ANTES);
const SCHEMA_2 = app(['signal'], ['apply', 'email', 'form', 'FormField', 'required', 'schema'], [
  "  modelo = signal<Cliente>({ nombre: '', correo: '' });",
  '  registro = form(this.modelo, reglasCliente);',
  '',
  "  modeloPedido = signal({ cliente: { nombre: '', correo: '' }, producto: 'Pan de bono' });",
  '  pedido = form(this.modeloPedido, (p) => {',
  '    apply(p.cliente, reglasCliente);',
  '    required(p.producto);',
  '  });',
], SCHEMA_ANTES);
const SCHEMA_HTML = html(
  '<input [formField]="registro.nombre" />',
  '<input [formField]="registro.correo" />',
  '<button [disabled]="registro().invalid()">Registrarme</button>',
);

export const A21_SCHEMA: LiveCodeConfig = {
  title: 'schema(): reglas que se guardan y se reutilizan',
  steps: [
    {
      caption: 'schema() guarda un grupo de reglas con nombre, fuera del componente. Aquí, las de un cliente.',
      files: [SCHEMA_1],
      active: 'app.ts',
      highlight: hl(SCHEMA_1, 'reglasCliente = schema', '  required(c.', '  email(c.'),
    },
    {
      caption: 'form() recibe el schema en lugar de la función de reglas.',
      files: [SCHEMA_1, SCHEMA_HTML],
      active: 'app.ts',
      highlight: hl(SCHEMA_1, 'form(this.modelo, reglasCliente)'),
      preview: '<span class="cv-btn-falso cv-apagado">Registrarme</span>',
    },
    {
      caption: 'apply() usa el mismo schema dentro de otro formulario: el pedido tiene un cliente con las mismas reglas.',
      files: [SCHEMA_2, SCHEMA_HTML],
      active: 'app.ts',
      highlight: hl(SCHEMA_2, 'apply(p.cliente', 'modeloPedido = signal', 'pedido = form'),
    },
  ],
};

// Tema 5 · validate()
const VALIDATE = app(['signal'], ['form', 'FormField', 'validate'], [
  '  modelo = signal({ cantidad: 6 });',
  '  pedido = form(this.modelo, (campo) => {',
  '    validate(campo.cantidad, ({ value }) => {',
  '      if (value() % 6 !== 0) {',
  "        return { kind: 'docena', message: 'Se vende por media docena: 6, 12, 18…' };",
  '      }',
  '      return null;',
  '    });',
  '  });',
]);
const VALIDATE_HTML = html(
  '<input type="number" [formField]="pedido.cantidad" />',
  '@for (error of pedido.cantidad().errors(); track error.kind) {',
  '  <p>{{ error.message }}</p>',
  '}',
);

export const A21_VALIDATE: LiveCodeConfig = {
  title: 'validate(): una regla propia',
  steps: [
    {
      caption: 'validate() recibe el campo y una función. value() es el valor actual del campo.',
      files: [VALIDATE],
      active: 'app.ts',
      highlight: hl(VALIDATE, 'validate(campo', 'value() %'),
    },
    {
      caption: 'Si algo está mal, devuelve un error con kind (su nombre) y message. Si todo está bien, null.',
      files: [VALIDATE],
      active: 'app.ts',
      highlight: hl(VALIDATE, "kind: 'docena'", 'return null'),
    },
    {
      caption: 'Tu turno: pide media docena, siete o una docena.',
      files: [VALIDATE, VALIDATE_HTML],
      active: 'app.html',
      start: 6,
      preview: '<p>Cantidad: %n%</p><p class="cv-error-msg %n===6?cv-oculto% %n===12?cv-oculto%">Se vende por media docena: 6, 12, 18…</p>%controles%',
      controls: [poner('6', 6), poner('7', 7), poner('12', 12)],
    },
  ],
};

// Tema 6 · validateAsync()
const ASYNC_ANTES = [
  '',
  "const CUPONES = ['ESPIGA10', 'PANDEBONO'];",
  '',
  'function existeCupon(codigo: string): Promise<boolean> {',
  '  return new Promise((ok) => setTimeout(() => ok(CUPONES.includes(codigo)), 800));',
  '}',
];
const ASYNC = app(['resource', 'signal'], ['form', 'FormField', 'validateAsync'], [
  "  modelo = signal({ cupon: '' });",
  '  pedido = form(this.modelo, (campo) => {',
  '    validateAsync(campo.cupon, {',
  '      params: ({ value }) => value() || undefined,',
  '      factory: (codigo) => resource({',
  '        params: codigo,',
  '        loader: ({ params }) => existeCupon(params),',
  '      }),',
  "      onSuccess: (existe) => existe ? null : { kind: 'cupon', message: 'Ese cupón no existe' },",
  "      onError: () => ({ kind: 'red', message: 'No se pudo revisar el cupón' }),",
  '    });',
  '  });',
], ASYNC_ANTES);
const ASYNC_HTML = html(
  '<input [formField]="pedido.cupon" />',
  '@if (pedido.cupon().pending()) {',
  '  <p>Revisando cupón…</p>',
  '}',
  '@for (error of pedido.cupon().errors(); track error.kind) {',
  '  <p>{{ error.message }}</p>',
  '}',
);

export const A21_VALIDATE_ASYNC: LiveCodeConfig = {
  title: 'validateAsync(): una regla que tiene que esperar',
  steps: [
    {
      caption: 'Revisar un cupón toma tiempo (aquí, 800 ms que simulan el servidor). Por eso la respuesta es una Promise.',
      files: [ASYNC],
      active: 'app.ts',
      highlight: hl(ASYNC, 'CUPONES =', 'function existeCupon', 'new Promise'),
    },
    {
      caption: 'params dice qué revisar (vacío = no revisar). factory crea un resource que llama a existeCupon.',
      files: [ASYNC],
      active: 'app.ts',
      highlight: hl(ASYNC, 'validateAsync(campo', 'params: ({ value })', 'factory:', 'params: codigo', 'loader:'),
    },
    {
      caption: 'onSuccess convierte la respuesta en error o null; onError, si falló la revisión.',
      files: [ASYNC],
      active: 'app.ts',
      highlight: hl(ASYNC, 'onSuccess', 'onError'),
    },
    {
      caption: 'Tu turno: mientras espera, pending() es true. Luego llega el error; con un cupón que existe, no sale nada.',
      files: [ASYNC, ASYNC_HTML],
      active: 'app.html',
      highlight: [1, 2, 3],
      preview: '%controles%<p class="%n!==1?cv-oculto%">Revisando cupón…</p><p class="cv-error-msg %n!==2?cv-oculto%">Ese cupón no existe</p>',
      controls: [poner('Escribe GRATIS', 1), poner('800 ms después', 2), poner('Con ESPIGA10', 3)],
    },
  ],
};

// Tema 7 · Estado como signal
const ESTADO = app(['signal'], ['email', 'form', 'FormField', 'required'], [
  "  modelo = signal({ correo: '' });",
  '  cliente = form(this.modelo, (c) => {',
  '    required(c.correo);',
  '    email(c.correo);',
  '  });',
]);
const ESTADO_HTML = html(
  '<input [formField]="cliente.correo" />',
  '<p>valid: {{ cliente.correo().valid() }} · touched: {{ cliente.correo().touched() }} · dirty: {{ cliente.correo().dirty() }}</p>',
  '@if (cliente.correo().touched() && cliente.correo().invalid()) {',
  '  <p>Revisa el correo</p>',
  '}',
);
const FILA = (v: string, t: string, d: string) => `<p>valid: ${v} · touched: ${t} · dirty: ${d}</p>`;

export const A21_ESTADO: LiveCodeConfig = {
  title: 'El estado del formulario como signal',
  steps: [
    {
      caption: 'cliente.correo() devuelve el estado del campo. Cada parte es un signal: valid(), touched(), dirty().',
      files: [ESTADO, ESTADO_HTML],
      active: 'app.html',
      highlight: [1],
      preview: FILA('false', 'false', 'false'),
    },
    {
      caption: 'touched(): la persona entró y salió del campo. dirty(): cambió el valor.',
      files: [ESTADO, ESTADO_HTML],
      active: 'app.html',
      highlight: [2, 3, 4],
      preview: FILA('false', 'true', 'false') + '<p class="cv-error-msg">Revisa el correo</p>',
    },
    {
      caption: 'Tu turno: mira cómo cambia el estado en cada momento.',
      files: [ESTADO, ESTADO_HTML],
      active: 'app.html',
      preview: '%controles%<div class="%n!==0?cv-oculto%">' + FILA('false', 'false', 'false') + '</div><div class="%n!==1?cv-oculto%">' + FILA('false', 'true', 'false') + '<p class="cv-error-msg">Revisa el correo</p></div><div class="%n!==2?cv-oculto%">' + FILA('false', 'true', 'true') + '<p class="cv-error-msg">Revisa el correo</p></div><div class="%n!==3?cv-oculto%">' + FILA('true', 'true', 'true') + '</div>',
      controls: [poner('Recién abre', 0), poner('Entra y sale', 1), poner('Escribe ana@', 2), poner('Escribe ana@correo.com', 3)],
    },
  ],
};

// Tema 8 · Enviar y limpiar
const ENVIAR = app(['signal'], ['form', 'FormField', 'FormRoot', 'required'], [
  "  modelo = signal({ nombre: '' });",
  "  mensaje = signal('');",
  '  pedido = form(this.modelo, (c) => { required(c.nombre); }, {',
  '    submission: {',
  '      action: async (campo) => {',
  '        await new Promise((ok) => setTimeout(ok, 500));',
  "        this.mensaje.set('Pedido recibido para ' + campo.nombre().value());",
  "        this.pedido().reset({ nombre: '' });",
  '        return undefined;',
  '      },',
  "      onInvalid: () => this.mensaje.set('Completa el formulario'),",
  '    },',
  '  });',
], [], ['FormField', 'FormRoot']);
const ENVIAR_HTML = html(
  '<form [formRoot]="pedido">',
  '  <input [formField]="pedido.nombre" />',
  '  <button type="submit">Hacer pedido</button>',
  '</form>',
  '@if (pedido().submitting()) {',
  '  <p>Enviando…</p>',
  '}',
  '<p>{{ mensaje() }}</p>',
);

export const A21_ENVIAR: LiveCodeConfig = {
  title: 'Enviar y limpiar el formulario',
  steps: [
    {
      caption: 'El tercer dato de form() son opciones. submission.action es lo que se hace al enviar, si todo está bien.',
      files: [ENVIAR],
      active: 'app.ts',
      highlight: hl(ENVIAR, 'submission', 'action:', 'await new Promise', "this.mensaje.set('Pedido"),
    },
    {
      caption: 'reset() limpia el valor y deja touched y dirty en false. onInvalid corre si algo falta.',
      files: [ENVIAR],
      active: 'app.ts',
      highlight: hl(ENVIAR, 'reset(', 'onInvalid'),
    },
    {
      caption: '[formRoot] une la etiqueta form con el formulario: al enviar, llama a action sin recargar la página.',
      files: [ENVIAR, ENVIAR_HTML],
      active: 'app.html',
      highlight: [0, 2],
    },
    {
      caption: 'Tu turno: envía vacío y luego con nombre. submitting() es true mientras action trabaja; el mensaje viejo sigue hasta que action lo cambia.',
      files: [ENVIAR, ENVIAR_HTML],
      active: 'app.html',
      highlight: [4, 5, 6],
      preview: '%controles%<p class="%n!==1?cv-oculto%">Completa el formulario</p><p class="%n!==2?cv-oculto%">Enviando…</p><p class="%n!==2?cv-oculto%">Completa el formulario</p><p class="%n!==3?cv-oculto%">Pedido recibido para Ana</p>',
      controls: [poner('Enviar vacío', 1), poner('Enviar con Ana', 2), poner('500 ms después', 3)],
    },
  ],
};

// Tema 9 · El error más común
const SIN_FIELD = app(['signal'], ['form'], [MODELO, '  pedido = form(this.modelo);'], [], []);
const SIN_FIELD_HTML = html(
  '<input [formField]="pedido.nombre" />',
  '<p>{{ modelo().nombre }} pide {{ modelo().cantidad }}</p>',
);

export const A21_SIN_FORMFIELD: LiveCodeConfig = {
  title: 'El error de olvidar FormField',
  steps: [
    {
      caption: 'Se usó [formField] en el HTML, pero imports quedó vacío.',
      files: [SIN_FIELD, SIN_FIELD_HTML],
      active: 'app.ts',
      highlight: hl(SIN_FIELD, 'imports: []'),
      previewError: "NG8002: Can't bind to 'formField' since it isn't a known property of 'input'",
    },
    {
      caption: 'ng build se detiene con NG8002: Angular no conoce formField.',
      files: [f(TERMINAL,
        "✘ [ERROR] NG8002: Can't bind to 'formField' since it isn't a known property of 'input'. Find more at https://next.angular.dev/errors/NG8002 [plugin angular-compiler]",
        '',
        '    src/app/app.html:1:7:',
        '      1 │ <input [formField]="pedido.nombre" />',
        '        ╵        ~~~~~~~~~~~~~~~~~~~~~~~~~~~',
        '',
        '  Error occurs in the template of component App.',
      ), SIN_FIELD_HTML],
      active: TERMINAL,
      highlight: [0],
      previewError: "NG8002: Can't bind to 'formField' since it isn't a known property of 'input'",
    },
    {
      caption: 'Se arregla importando FormField y poniéndolo en imports.',
      files: [FIELD, SIN_FIELD_HTML],
      active: 'app.ts',
      highlight: hl(FIELD, 'FormField'),
      preview: '%controles%<p>%valor% pide 1</p>',
      controls: [campo('Nombre', 'Tu nombre')],
    },
  ],
};
