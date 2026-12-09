import { LiveCodeConfig, LiveFile, TERMINAL } from './codigo-vivo-model';

// Capítulo 21 de Angular: Signal Forms (@angular/forms/signals, estable en Angular 22).
// Probado con Angular 22.3 (8 dic 2026): el código de cada paso se compiló con ng build y se
// recorrió con Playwright (escribir, elegir, salir del campo, esperar la revisión del cupón,
// enviar); la página de cada paso es la que se vio, y el error NG8002 al olvidar FormField es
// el que dio el compilador.

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });
/** Líneas (desde 0) que contienen alguno de los textos. */
const hl = (file: LiveFile, ...partes: string[]): number[] =>
  file.code.split('\n').flatMap((l, i) => (partes.some(p => l.includes(p)) ? [i] : []));
/** Número de línea (desde 1) donde aparece el texto, para los captions. */
const ln = (file: LiveFile, texto: string): number => file.code.split('\n').findIndex(l => l.includes(texto)) + 1;

const app = (core: string[], signals: string[], body: string[], antes: string[] = [], imports = ['FormField']) => f('app.ts',
  `import { ${['Component', ...core].join(', ')} } from '@angular/core';`,
  `import { ${signals.join(', ')} } from '@angular/forms/signals';`,
  ...antes,
  '',
  '@Component({',
  "  selector: 'app-root',",
  ...(imports.length ? [`  imports: [${imports.join(', ')}],`] : []),
  "  templateUrl: './app.html',",
  '})',
  'export class App {',
  ...body,
  '}',
);
const html = (...lines: string[]) => f('app.html', ...lines);
const campo = (label: string) => ({ kind: 'campo' as const, label, placeholder: '' });
const poner = (text: string, valor: number) => ({ kind: 'boton' as const, text, op: 'poner' as const, valor });
/** Un input dibujado (no se puede escribir en él) con el texto que tiene. */
const caja = (texto = '') => `<span class="cv-prod">${texto || '&nbsp;'.repeat(16)}</span> `;
/** Muestra el contenido solo cuando el contador vale k. */
const si = (k: number, contenido: string) => `<span class="%n!==${k}?cv-oculto%">${contenido}</span>`;

// Tema 1 · form()
const FORM = app(['signal'], ['form'], ["  modelo = signal({ nombre: 'Ana', cantidad: 1 });", '  pedido = form(this.modelo);'], [], []);
const FORM_HTML = html(
  '<p>{{ modelo().nombre }} pide {{ modelo().cantidad }}</p>',
  '<p>El campo nombre vale: {{ pedido.nombre().value() }}</p>',
);
const FORM_HTML_2 = html(
  '<p>{{ modelo().nombre }} pide {{ modelo().cantidad }}</p>',
  '<p>El campo nombre vale: {{ pedido.nombre().value() }}</p>',
  `<button (click)="modelo.set({ nombre: 'Luis', cantidad: 6 })">Cambiar el modelo</button>`,
);
const FORM_HTML_3 = html(
  '<p>{{ modelo().nombre }} pide {{ modelo().cantidad }}</p>',
  '<p>El campo cantidad vale: {{ pedido.cantidad().value() }}</p>',
  '<button (click)="modelo.update(m => ({ ...m, cantidad: m.cantidad + 1 }))">Uno más</button>',
);

export const A21_FORM: LiveCodeConfig = {
  title: 'form(): un formulario hecho de un signal',
  steps: [
    {
      caption: 'modelo es un signal con los datos; form(this.modelo) lo vuelve formulario. pedido.nombre().value() lee el campo: dice lo mismo que el modelo.',
      files: [FORM, FORM_HTML],
      active: 'app.ts',
      highlight: hl(FORM, 'modelo = signal', 'form(this.modelo)'),
      preview: '<p>Ana pide 1</p><p>El campo nombre vale: Ana</p>',
    },
    {
      caption: 'Línea 3 del HTML: un botón con modelo.set(...). Tócalo: el campo pasa a Luis sin tocar el formulario.',
      files: [FORM, FORM_HTML_2],
      active: 'app.html',
      preview: `<p>${si(0, 'Ana pide 1')}${si(1, 'Luis pide 6')}</p><p>El campo nombre vale: ${si(0, 'Ana')}${si(1, 'Luis')}</p>%controles%`,
      controls: [poner('Cambiar el modelo', 1)],
    },
    {
      caption: 'Líneas 2 y 3: ahora se lee el campo cantidad, y el botón suma uno al modelo con update. Tócalo: el campo lo sigue.',
      files: [FORM, FORM_HTML_3],
      active: 'app.html',
      start: 1,
      preview: '<p>Ana pide %n%</p><p>El campo cantidad vale: %n%</p>%controles%',
      controls: [{ kind: 'boton', text: 'Uno más', op: 'sumar' }],
    },
  ],
};

// Tema 2 · [formField] y FormField
const FIELD = app(['signal'], ['form', 'FormField'], ["  modelo = signal({ nombre: '', cantidad: 1 });", '  pedido = form(this.modelo);']);
const FIELD_3 = app(['signal'], ['form', 'FormField'], ["  modelo = signal({ nombre: '', cantidad: 1, producto: 'Pan de bono' });", '  pedido = form(this.modelo);']);
const FIELD_HTML = html(
  '<input [formField]="pedido.nombre" />',
  '<p>{{ modelo().nombre }} pide {{ modelo().cantidad }}</p>',
);
const FIELD_HTML_2 = html(
  '<input [formField]="pedido.nombre" />',
  '<input type="number" [formField]="pedido.cantidad" />',
  '<p>{{ modelo().nombre }} pide {{ modelo().cantidad }}</p>',
  '<p>Con uno más serían {{ modelo().cantidad + 1 }}</p>',
);
const FIELD_HTML_3 = html(
  '<input [formField]="pedido.nombre" />',
  '<input type="number" [formField]="pedido.cantidad" />',
  '<select [formField]="pedido.producto">',
  '  <option>Pan de bono</option>',
  '  <option>Almojábana</option>',
  '</select>',
  '<p>{{ modelo().nombre }} pide {{ modelo().cantidad }} de {{ modelo().producto }}</p>',
);

export const A21_FORMFIELD: LiveCodeConfig = {
  title: '[formField]: unir un input con su campo',
  steps: [
    {
      caption: 'FormField va en imports y [formField] une el input con pedido.nombre. Escribe un nombre: entra solo al modelo.',
      files: [FIELD, FIELD_HTML],
      active: 'app.html',
      highlight: [0],
      preview: '%controles%<p>%valor% pide 1</p>',
      controls: [campo('Nombre')],
    },
    {
      caption: 'Línea 2: un input type="number" para la cantidad; línea 4: una cuenta con ella. Con 3, dice 4 (un número, no «31»).',
      files: [FIELD, FIELD_HTML_2],
      active: 'app.html',
      start: 1,
      preview: `${caja('Ana')}${caja('%n%')}<p>Ana pide %n%</p><p>Con uno más serían ${si(1, '2')}${si(3, '4')}</p>%controles%`,
      controls: [poner('Escribir 3', 3), poner('Escribir 1', 1)],
    },
    {
      caption: `app.ts, línea ${ln(FIELD_3, 'producto:')}: el modelo suma producto. En el HTML, un select con [formField]. Elige Almojábana.`,
      files: [FIELD_3, FIELD_HTML_3],
      active: 'app.html',
      preview: `${caja('Ana')}${caja('3')}${si(0, caja('Pan de bono ▾'))}${si(1, caja('Almojábana ▾'))}<p>Ana pide 3 de ${si(0, 'Pan de bono')}${si(1, 'Almojábana')}</p>%controles%`,
      controls: [poner('Elegir Almojábana', 1), poner('Elegir Pan de bono', 0)],
    },
  ],
};

// Tema 3 · Reglas
const reglas = (signals: string[], modelo: string, lineas: string[]) => app(['signal'], signals, [
  `  modelo = signal(${modelo});`,
  '  cliente = form(this.modelo, (campo) => {',
  ...lineas,
  '  });',
]);
const R1 = ["    required(campo.nombre, { message: 'Escribe tu nombre' });"];
const R2 = [...R1, "    minLength(campo.nombre, 3, { message: 'Mínimo 3 letras' });"];
const R3 = [...R2, "    required(campo.correo, { message: 'El correo es obligatorio' });", "    email(campo.correo, { message: 'Correo no válido' });"];
const REGLAS_1 = reglas(['form', 'FormField', 'required'], "{ nombre: '' }", R1);
const REGLAS_2 = reglas(['form', 'FormField', 'minLength', 'required'], "{ nombre: '' }", R2);
const REGLAS_3 = reglas(['email', 'form', 'FormField', 'minLength', 'required'], "{ nombre: '', correo: '' }", R3);
const REGLAS_HTML = html(
  '<input [formField]="cliente.nombre" />',
  '@for (error of cliente.nombre().errors(); track error.kind) {',
  '  <p>{{ error.message }}</p>',
  '}',
);
const REGLAS_HTML_3 = html(
  '<input [formField]="cliente.nombre" />',
  '<input [formField]="cliente.correo" />',
  '@for (error of cliente.correo().errors(); track error.kind) {',
  '  <p>{{ error.kind }}: {{ error.message }}</p>',
  '}',
);

export const A21_REGLAS: LiveCodeConfig = {
  title: 'Reglas: required, email, min, minLength y pattern',
  steps: [
    {
      caption: 'La segunda parte de form() trae las reglas: required con su mensaje. @for pinta errors(). Escribe y borra.',
      files: [REGLAS_1, REGLAS_HTML],
      active: 'app.ts',
      highlight: hl(REGLAS_1, 'form(this.modelo', 'required(campo'),
      preview: '%controles%<p class="cv-error-msg %lleno?cv-oculto%">Escribe tu nombre</p>',
      controls: [campo('Nombre')],
    },
    {
      caption: `Línea ${ln(REGLAS_2, 'minLength(campo')}: se agrega minLength(campo.nombre, 3). Con «An», required ya se cumple pero minLength no.`,
      files: [REGLAS_2, REGLAS_HTML],
      active: 'app.ts',
      preview: `${caja('An')}<p class="cv-error-msg">Mínimo 3 letras</p>`,
    },
    {
      caption: `Líneas ${ln(REGLAS_3, 'required(campo.correo')} y ${ln(REGLAS_3, 'email(campo')}: un correo con required y email. El HTML muestra kind: message. Con «Ana» en el nombre, escribe un correo.`,
      files: [REGLAS_3, REGLAS_HTML_3],
      active: 'app.ts',
      preview: `${caja('Ana')}%controles%<p class="cv-error-msg %lleno?cv-oculto%">required: El correo es obligatorio</p><p class="cv-error-msg %email-bien?cv-oculto%">email: Correo no válido</p>`,
      controls: [campo('Correo')],
    },
  ],
};

// Tema 4 · schema()
const SCHEMA_DEF = [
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
], ['', ...SCHEMA_DEF]);
const REGLAS_FILE = f('reglas-cliente.ts',
  "import { email, required, schema } from '@angular/forms/signals';",
  '',
  ...SCHEMA_DEF.map(l => (l.startsWith('interface') ? 'export ' + l : l)),
);
const SCHEMA_2 = f('app.ts',
  "import { Component, signal } from '@angular/core';",
  "import { form, FormField } from '@angular/forms/signals';",
  "import { Cliente, reglasCliente } from './reglas-cliente';",
  '',
  '@Component({',
  "  selector: 'app-root',",
  '  imports: [FormField],',
  "  templateUrl: './app.html',",
  '})',
  'export class App {',
  "  modelo = signal<Cliente>({ nombre: '', correo: '' });",
  '  registro = form(this.modelo, reglasCliente);',
  '}',
);
const SCHEMA_3 = f('app.ts',
  "import { Component, signal } from '@angular/core';",
  "import { apply, form, FormField, required } from '@angular/forms/signals';",
  "import { reglasCliente } from './reglas-cliente';",
  '',
  '@Component({',
  "  selector: 'app-root',",
  '  imports: [FormField],',
  "  templateUrl: './app.html',",
  '})',
  'export class App {',
  "  modelo = signal({ cliente: { nombre: '', correo: '' }, producto: 'Pan de bono' });",
  '  pedido = form(this.modelo, (p) => {',
  '    apply(p.cliente, reglasCliente);',
  '    required(p.producto);',
  '  });',
  '}',
);
const SCHEMA_HTML = html(
  '<input [formField]="registro.nombre" />',
  '<input [formField]="registro.correo" />',
  '<p>¿Falta algo? {{ registro().invalid() }}</p>',
);
const SCHEMA_HTML_3 = html(
  '<input [formField]="pedido.cliente.nombre" />',
  '<input [formField]="pedido.cliente.correo" />',
  '<p>¿Falta algo? {{ pedido().invalid() }}</p>',
);
/** Con «Ana» en el nombre: falta algo si el correo está vacío o mal escrito. */
const FALTA = `${caja('Ana')}%controles%<p>¿Falta algo? <span class="%lleno?cv-oculto%">true</span><span class="%vacio?cv-oculto% %email-bien?cv-oculto%">true</span><span class="%vacio?cv-oculto% %email-mal?cv-oculto%">false</span></p>`;

export const A21_SCHEMA: LiveCodeConfig = {
  title: 'schema(): reglas que se guardan y se reutilizan',
  steps: [
    {
      caption: 'reglasCliente = schema(...) guarda las reglas fuera del componente, y form() lo recibe en lugar de la función. Con «Ana», escribe un correo.',
      files: [SCHEMA_1, SCHEMA_HTML],
      active: 'app.ts',
      highlight: hl(SCHEMA_1, 'reglasCliente = schema', 'form(this.modelo, reglasCliente)'),
      preview: FALTA,
      controls: [campo('Correo')],
    },
    {
      caption: 'El schema se mudó a reglas-cliente.ts (con export) y app.ts lo importa en la línea 3. La página funciona igual.',
      files: [REGLAS_FILE, SCHEMA_2, SCHEMA_HTML],
      active: 'app.ts',
      highlight: [1, 2],
      preview: FALTA,
      controls: [campo('Correo')],
    },
    {
      caption: 'Un pedido con un cliente adentro: línea 13, apply(p.cliente, reglasCliente) le pone las mismas reglas. El HTML usa pedido.cliente.',
      files: [REGLAS_FILE, SCHEMA_3, SCHEMA_HTML_3],
      active: 'app.ts',
      highlight: hl(SCHEMA_3, 'apply', 'modelo = signal', 'pedido = form', 'required(p.producto)'),
      preview: FALTA,
      controls: [campo('Correo')],
    },
  ],
};

// Tema 5 · validate()
const V_SIN = app(['signal'], ['form', 'FormField'], ['  modelo = signal({ cantidad: 6 });', '  pedido = form(this.modelo);']);
const V_REGLA = [
  '  pedido = form(this.modelo, (campo) => {',
  '    validate(campo.cantidad, ({ value }) => {',
  '      if (value() % 6 !== 0) {',
  "        return { kind: 'docena', message: 'Se vende por media docena: 6, 12, 18…' };",
  '      }',
  '      return null;',
  '    });',
  '  });',
];
const V_CON = app(['signal'], ['form', 'FormField', 'validate'], ['  modelo = signal({ cantidad: 6 });', ...V_REGLA]);
const V_METODO = app(['signal'], ['form', 'FormField', 'validate'], ['  modelo = signal({ cantidad: 6 });', ...V_REGLA,
  '',
  '  porDocena() {',
  "    return this.pedido.cantidad().errors().some((e) => e.kind === 'docena');",
  '  }',
]);
const V_HTML_0 = html('<input type="number" [formField]="pedido.cantidad" />', '<p>Cantidad: {{ modelo().cantidad }}</p>');
const V_HTML_1 = html(
  '<input type="number" [formField]="pedido.cantidad" />',
  '@for (error of pedido.cantidad().errors(); track error.kind) {',
  '  <p>{{ error.message }}</p>',
  '}',
);
const V_HTML_2 = html(
  '<input type="number" [formField]="pedido.cantidad" />',
  '@if (porDocena()) {',
  '  <p>Pide 6, 12 o 18</p>',
  '}',
);
const DOCENA = [poner('Escribir 6', 6), poner('Escribir 7', 7), poner('Escribir 12', 12)];
const malDocena = (msg: string) => `<p class="cv-error-msg %n===6?cv-oculto% %n===12?cv-oculto%">${msg}</p>`;

export const A21_VALIDATE: LiveCodeConfig = {
  title: 'validate(): una regla propia',
  steps: [
    {
      caption: 'Una cantidad sin reglas: form(this.modelo) acepta 6, 7 o lo que sea. Prueba los botones.',
      files: [V_SIN, V_HTML_0],
      active: 'app.html',
      start: 6,
      preview: `${caja('%n%')}<p>Cantidad: %n%</p>%controles%`,
      controls: DOCENA,
    },
    {
      caption: 'validate() lee value(); si no es múltiplo de 6 devuelve un error con kind y message, si no, null. El HTML pinta errors(). Prueba 7.',
      files: [V_CON, V_HTML_1],
      active: 'app.ts',
      start: 6,
      preview: `${caja('%n%')}${malDocena('Se vende por media docena: 6, 12, 18…')}%controles%`,
      controls: DOCENA,
    },
    {
      caption: `Línea ${ln(V_METODO, 'porDocena()')}: porDocena() pregunta si algún error tiene kind 'docena'; el HTML lo usa en un @if. Prueba 7.`,
      files: [V_METODO, V_HTML_2],
      active: 'app.ts',
      start: 6,
      preview: `${caja('%n%')}${malDocena('Pide 6, 12 o 18')}%controles%`,
      controls: DOCENA,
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
const A_SIN = app(['signal'], ['form', 'FormField'], ["  modelo = signal({ cupon: '' });", '  pedido = form(this.modelo);']);
const ASYNC = app(['resource', 'signal'], ['form', 'FormField', 'validateAsync'], [
  "  modelo = signal({ cupon: '' });",
  '  pedido = form(this.modelo, (campo) => {',
  '    validateAsync(campo.cupon, {',
  '      params: ({ value }) => value() || undefined,',
  '      factory: (codigo) => resource({',
  '        params: codigo,',
  '        loader: ({ params }) => existeCupon(params),',
  '      }),',
  "      onSuccess: (existe) => (existe ? null : { kind: 'cupon', message: 'Ese cupón no existe' }),",
  "      onError: () => ({ kind: 'red', message: 'No se pudo revisar el cupón' }),",
  '    });',
  '  });',
], ASYNC_ANTES);
const A_HTML_0 = html('<input [formField]="pedido.cupon" />', '<p>Cupón: {{ modelo().cupon }}</p>');
const A_ERR = ['@for (error of pedido.cupon().errors(); track error.kind) {', '  <p>{{ error.message }}</p>', '}'];
const A_PEND = ['@if (pedido.cupon().pending()) {', '  <p>Revisando cupón…</p>', '}'];
const A_HTML_1 = html('<input [formField]="pedido.cupon" />', ...A_ERR);
const A_HTML_2 = html('<input [formField]="pedido.cupon" />', ...A_PEND, ...A_ERR);
const A_HTML_3 = html('<input [formField]="pedido.cupon" />', ...A_PEND, ...A_ERR, '<p>Válido: {{ pedido.cupon().valid() }}</p>');
const CUPON = [poner('Escribir GRATIS', 1), poner('800 ms después', 2), poner('Escribir ESPIGA10 y esperar', 3)];
const cuponCaja = `${si(0, caja())}${si(1, caja('GRATIS'))}${si(2, caja('GRATIS'))}${si(3, caja('ESPIGA10'))}`;
const NO_EXISTE = '<p class="cv-error-msg %n!==2?cv-oculto%">Ese cupón no existe</p>';
const REVISANDO = '<p class="%n!==1?cv-oculto%">Revisando cupón…</p>';

export const A21_VALIDATE_ASYNC: LiveCodeConfig = {
  title: 'validateAsync(): una regla que tiene que esperar',
  steps: [
    {
      caption: 'Un campo cupón sin reglas: lo que escribes entra al modelo y nada lo revisa. Escribe algo.',
      files: [A_SIN, A_HTML_0],
      active: 'app.html',
      preview: '%controles%<p>Cupón: %valor%</p>',
      controls: [campo('Cupón')],
    },
    {
      caption: 'existeCupon tarda 800 ms, como un servidor. validateAsync: params (qué revisar), factory (un resource que llama a existeCupon), onSuccess (error o null) y onError. Escribe GRATIS y espera.',
      files: [ASYNC, A_HTML_1],
      active: 'app.ts',
      highlight: hl(ASYNC, 'CUPONES =', 'function existeCupon', 'new Promise', 'validateAsync(', 'params', 'factory', 'loader', 'onSuccess', 'onError'),
      preview: `${cuponCaja}${NO_EXISTE}%controles%`,
      controls: CUPON,
    },
    {
      caption: 'Líneas 2 a 4: @if con pending(). Mientras espera la respuesta sale «Revisando cupón…».',
      files: [ASYNC, A_HTML_2],
      active: 'app.html',
      preview: `${cuponCaja}${REVISANDO}${NO_EXISTE}%controles%`,
      controls: CUPON,
    },
    {
      caption: 'Línea 8: valid(). Mientras revisa dice false; solo con un cupón que existe, al terminar, dice true.',
      files: [ASYNC, A_HTML_3],
      active: 'app.html',
      preview: `${cuponCaja}${REVISANDO}${NO_EXISTE}<p>Válido: ${si(0, 'true')}${si(1, 'false')}${si(2, 'false')}${si(3, 'true')}</p>%controles%`,
      controls: CUPON,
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
const FILA_HTML = '<p>valid: {{ cliente.correo().valid() }} · touched: {{ cliente.correo().touched() }} · dirty: {{ cliente.correo().dirty() }}</p>';
const E_HTML_1 = html('<input [formField]="cliente.correo" />', FILA_HTML);
const E_HTML_2 = html('<input [formField]="cliente.correo" />', FILA_HTML,
  '@if (cliente.correo().touched() && cliente.correo().invalid()) {', '  <p>Revisa el correo</p>', '}');
const E_HTML_3 = html('<input [formField]="cliente.correo" />',
  '<button [disabled]="cliente().invalid()">Guardar</button>',
  '<p>Formulario válido: {{ cliente().valid() }}</p>');
const FILA = (v: string, t: string, d: string) => `<p>valid: ${v} · touched: ${t} · dirty: ${d}</p>`;
const MSG = '<p class="cv-error-msg">Revisa el correo</p>';

export const A21_ESTADO: LiveCodeConfig = {
  title: 'El estado del formulario como signal',
  steps: [
    {
      caption: 'cliente.correo() es el estado del campo, y valid(), touched() y dirty() son signals. Al abrir, todo es false.',
      files: [ESTADO, E_HTML_1],
      active: 'app.html',
      highlight: [1],
      preview: caja() + FILA('false', 'false', 'false'),
    },
    {
      caption: 'Líneas 3 a 5: un mensaje solo si touched() e invalid(). Recorre los momentos con los botones.',
      files: [ESTADO, E_HTML_2],
      active: 'app.html',
      preview: si(0, caja() + FILA('false', 'false', 'false')) + si(1, caja() + FILA('false', 'true', 'false') + MSG)
        + si(2, caja('ana@') + FILA('false', 'true', 'true') + MSG) + si(3, caja('ana@correo.com') + FILA('true', 'true', 'true')) + '%controles%',
      controls: [poner('Recién abre', 0), poner('Entra y sale', 1), poner('Escribe ana@', 2), poner('Escribe ana@correo.com', 3)],
    },
    {
      caption: 'cliente() sin .correo es el estado del formulario entero: apaga Guardar mientras sea inválido. Escribe un correo.',
      files: [ESTADO, E_HTML_3],
      active: 'app.html',
      preview: '%controles%<span class="cv-btn-falso %vacio?cv-apagado% %email-mal?cv-apagado%">Guardar</span><p>Formulario válido: <span class="%lleno?cv-oculto%">false</span><span class="%vacio?cv-oculto% %email-bien?cv-oculto%">false</span><span class="%vacio?cv-oculto% %email-mal?cv-oculto%">true</span></p>',
      controls: [campo('Correo')],
    },
  ],
};

// Tema 8 · Enviar y limpiar
const enviar = (espera: boolean, limpiar: boolean) => app(['signal'], ['form', 'FormField', 'FormRoot', 'required'], [
  "  modelo = signal({ nombre: '' });",
  "  mensaje = signal('');",
  '  pedido = form(this.modelo, (c) => { required(c.nombre); }, {',
  '    submission: {',
  '      action: async (campo) => {',
  ...(espera ? ['        await new Promise((ok) => setTimeout(ok, 500));'] : []),
  "        this.mensaje.set('Pedido recibido para ' + campo.nombre().value());",
  ...(limpiar ? ["        this.pedido().reset({ nombre: '' });"] : []),
  '        return undefined;',
  '      },',
  "      onInvalid: () => this.mensaje.set('Completa el formulario'),",
  '    },',
  '  });',
], [], ['FormField', 'FormRoot']);
const ENV_1 = enviar(false, false);
const ENV_2 = enviar(false, true);
const ENV_3 = enviar(true, true);
const FORM_ROOT = ['<form [formRoot]="pedido">', '  <input [formField]="pedido.nombre" />', '  <button type="submit">Hacer pedido</button>', '</form>'];
const ENV_HTML_1 = html(...FORM_ROOT, '<p>{{ mensaje() }}</p>');
const ENV_HTML_2 = html(...FORM_ROOT, '<p>{{ mensaje() }}</p>', '<p>touched: {{ pedido.nombre().touched() }} · dirty: {{ pedido.nombre().dirty() }}</p>');
const ENV_HTML_3 = html(...FORM_ROOT, '@if (pedido().submitting()) {', '  <p>Enviando…</p>', '}', '<p>{{ mensaje() }}</p>');
const BTN = '<span class="cv-btn-falso">Hacer pedido</span>';

export const A21_ENVIAR: LiveCodeConfig = {
  title: 'Enviar y limpiar el formulario',
  steps: [
    {
      caption: 'submission.action corre al enviar si todo está bien; onInvalid, si falta algo. [formRoot] une el <form> con el formulario. Prueba los dos.',
      files: [ENV_1, ENV_HTML_1],
      active: 'app.ts',
      highlight: hl(ENV_1, 'submission', 'action:', "mensaje.set('Pedido", 'onInvalid'),
      preview: `${si(0, caja())}${si(1, caja())}${si(2, caja('Ana'))}${BTN}<p>${si(1, 'Completa el formulario')}${si(2, 'Pedido recibido para Ana')}</p>%controles%`,
      controls: [poner('Enviar vacío', 1), poner('Enviar con Ana', 2)],
    },
    {
      caption: `Línea ${ln(ENV_2, 'reset(')}: action termina con reset(); el HTML muestra touched y dirty. Escribe Ana y envía: el campo queda vacío y las marcas en false.`,
      files: [ENV_2, ENV_HTML_2],
      active: 'app.ts',
      preview: `${si(0, caja())}${si(1, caja('Ana'))}${si(2, caja())}${BTN}<p>${si(2, 'Pedido recibido para Ana')}</p><p>touched: false · dirty: ${si(0, 'false')}${si(1, 'true')}${si(2, 'false')}</p>%controles%`,
      controls: [poner('Escribir Ana', 1), poner('Enviar', 2)],
    },
    {
      caption: `Línea ${ln(ENV_3, 'await new Promise')}: action espera 500 ms; el HTML muestra «Enviando…» mientras submitting() es true.`,
      files: [ENV_3, ENV_HTML_3],
      active: 'app.html',
      preview: `${si(0, caja())}${si(3, caja('Ana'))}${si(1, caja('Ana'))}${si(2, caja())}${BTN}${si(1, '<p>Enviando…</p>')}<p>${si(2, 'Pedido recibido para Ana')}</p>%controles%`,
      controls: [poner('Escribir Ana', 3), poner('Enviar', 1), poner('500 ms después', 2)],
    },
  ],
};

// Tema 9 · El error más común
const MODELO = "  modelo = signal({ nombre: '', cantidad: 1 });";
const SIN_FIELD = app(['signal'], ['form'], [MODELO, '  pedido = form(this.modelo);'], [], []).code.replace("  templateUrl", '  imports: [],\n  templateUrl');
const SIN = f('app.ts', SIN_FIELD);
const CON = app(['signal'], ['form', 'FormField'], [MODELO, '  pedido = form(this.modelo);']);
const SIN_HTML = html('<input [formField]="pedido.nombre" />', '<p>{{ modelo().nombre }} pide {{ modelo().cantidad }}</p>');
const NG8002 = "NG8002: Can't bind to 'formField' since it isn't a known property of 'input'.";

export const A21_SIN_FORMFIELD: LiveCodeConfig = {
  title: 'El error de olvidar FormField',
  steps: [
    {
      caption: 'El HTML usa [formField], pero imports quedó vacío: falta FormField. La página no se puede construir.',
      files: [SIN, SIN_HTML],
      active: 'app.ts',
      highlight: hl(SIN, 'imports: []', "from '@angular/forms/signals'"),
      previewError: NG8002,
    },
    {
      caption: 'Esto dice ng build: no conoce formField en <input>, y la marca ~~~ señala la línea 1 de app.html.',
      files: [f(TERMINAL,
        '$ ng build',
        `✘ [ERROR] ${NG8002} Find more at https://next.angular.dev/errors/NG8002 [plugin angular-compiler]`,
        '',
        '    src/app/app.html:1:7:',
        '      1 │ <input [formField]="pedido.nombre" />',
        '        ╵        ~~~~~~~~~~~~~~~~~~~~~~~~~~~',
        '',
        '  Error occurs in the template of component App.',
      ), SIN, SIN_HTML],
      active: TERMINAL,
      highlight: [1],
      previewError: NG8002,
    },
    {
      caption: 'Líneas 2 y 6: se importa FormField y se pone en imports. La página se construye; escribe un nombre.',
      files: [CON, SIN_HTML],
      active: 'app.ts',
      highlight: hl(CON, 'FormField'),
      preview: '%controles%<p>%valor% pide 1</p>',
      controls: [campo('Nombre')],
    },
  ],
};
