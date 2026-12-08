import { LiveCodeConfig, LiveFile, TERMINAL } from './codigo-vivo-model';

// Capítulo 5 de Angular: formularios con Signal Forms (@angular/forms/signals,
// API pública desde Angular 22.0). Probado con Angular 22.3 (8 dic 2026): form(),
// [formField], required, email, invalid() y el error NG8002 si falta importar FormField.

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });
const app = (validators: string[], schema: string[], ...body: string[]) => f('app.ts',
  "import { Component, signal } from '@angular/core';",
  `import { ${['form', 'FormField', ...validators].join(', ')} } from '@angular/forms/signals';`,
  '',
  '@Component({',
  "  selector: 'app-root',",
  '  imports: [FormField],',
  "  templateUrl: './app.html',",
  "  styleUrl: './app.css',",
  '})',
  'export class App {',
  ...body,
  ...(schema.length
    ? ['  registro = form(this.modelo, (campo) => {', ...schema, '  });']
    : ['  registro = form(this.modelo);']),
  '}',
);
const html = (...lines: string[]) => f('app.html', ...lines);

const MODELO_N = "  modelo = signal({ nombre: '' });";
const MODELO_C = "  modelo = signal({ correo: '' });";
const IN_NOMBRE = '<input [formField]="registro.nombre" />';
const IN_CORREO = '<input [formField]="registro.correo" />';
const campoNombre = { kind: 'campo' as const, label: 'Nombre', placeholder: 'Tu nombre' };
const campoCorreo = { kind: 'campo' as const, label: 'Correo', placeholder: 'tu@correo.com' };

export const NG_FORM: LiveCodeConfig = {
  title: 'Un formulario: el dato, el form y el campo',
  steps: [
    {
      caption: 'El modelo es un signal con los datos del formulario. Aquí, un nombre vacío.',
      files: [app([], [], MODELO_N), html('')],
      active: 'app.ts',
      highlight: [10],
    },
    {
      caption: 'form() convierte ese modelo en un formulario: registro.nombre es el campo del nombre.',
      files: [app([], [], MODELO_N), html('')],
      active: 'app.ts',
      highlight: [1, 11],
    },
    {
      caption: '[formField] une el input con su campo. Hay que importar FormField en imports.',
      files: [app([], [], MODELO_N), html(IN_NOMBRE, '<p>Hola, {{ modelo().nombre }}</p>')],
      active: 'app.html',
      preview: '%controles%<p>Hola, %valor%</p>',
      controls: [campoNombre],
    },
    {
      caption: 'Tu turno: escribe. Lo escrito entra solo al modelo; no hay que copiarlo a mano.',
      files: [app([], [], MODELO_N), html(IN_NOMBRE, '<p>Hola, {{ modelo().nombre }}</p>')],
      active: 'app.ts',
      highlight: [10],
      preview: '%controles%<p>Hola, %valor%</p>',
      controls: [campoNombre],
    },
  ],
};

const REQ = ['    required(campo.nombre);'];
const MSG_REQ = ['@if (registro.nombre().invalid()) {', '  <p>El nombre es obligatorio</p>', '}'];

export const NG_REQUIRED: LiveCodeConfig = {
  title: 'required: un campo que no puede quedar vacío',
  steps: [
    {
      caption: 'La segunda parte de form() son las reglas. required: el nombre no puede quedar vacío.',
      files: [app(['required'], REQ, MODELO_N), html(IN_NOMBRE)],
      active: 'app.ts',
      highlight: [1, 11, 12, 13],
      preview: ' ',
      controls: [campoNombre],
    },
    {
      caption: 'invalid() dice si el campo incumple alguna regla. Con @if se muestra el mensaje. Tu turno: escribe y borra.',
      files: [app(['required'], REQ, MODELO_N), html(IN_NOMBRE, ...MSG_REQ)],
      active: 'app.html',
      preview: '%controles%<p class="cv-error-msg %lleno?cv-oculto%">El nombre es obligatorio</p>',
      controls: [campoNombre],
    },
  ],
};

const EMAIL = ['    email(campo.correo);'];
const MSG_EMAIL = ['@if (registro.correo().invalid()) {', '  <p>Correo no válido</p>', '}'];

export const NG_EMAIL: LiveCodeConfig = {
  title: 'email: un correo con forma de correo',
  steps: [
    {
      caption: 'email() revisa que tenga forma de correo. Vacío no cuenta como error: para eso está required.',
      files: [app(['email'], EMAIL, MODELO_C), html(IN_CORREO, ...MSG_EMAIL)],
      active: 'app.ts',
      highlight: [1, 12],
      preview: '%controles%<p class="cv-error-msg %email-bien?cv-oculto%">Correo no válido</p>',
      controls: [campoCorreo],
    },
    {
      caption: 'Tu turno: escribe ana@ y después ana@correo.com.',
      files: [app(['email'], EMAIL, MODELO_C), html(IN_CORREO, ...MSG_EMAIL)],
      active: 'app.html',
      highlight: [1, 2, 3],
      preview: '%controles%<p class="cv-error-msg %email-bien?cv-oculto%">Correo no válido</p>',
      controls: [campoCorreo],
    },
  ],
};

export const NG_ENVIAR: LiveCodeConfig = {
  title: 'Apagar el botón mientras el formulario no sirve',
  steps: [
    {
      caption: 'registro() es todo el formulario: invalid() es true si algún campo incumple. [disabled] apaga el botón.',
      files: [app(['email', 'required'], ['    required(campo.correo);', '    email(campo.correo);'], MODELO_C), html(IN_CORREO, '<button [disabled]="registro().invalid()">Enviar</button>')],
      active: 'app.html',
      highlight: [1],
      preview: '%controles%<span class="cv-btn-falso %vacio?cv-apagado% %email-mal?cv-apagado%">Enviar</span>',
      controls: [campoCorreo],
    },
  ],
};

export const NG_SIN_FORMFIELD: LiveCodeConfig = {
  title: 'El error de no importar FormField',
  steps: [
    {
      caption: 'Se usó [formField] pero FormField no está en imports.',
      files: [f(TERMINAL,
        "✘ [ERROR] NG8002: Can't bind to 'formField' since it isn't a known property of 'input'. Find more at https://next.angular.dev/errors/NG8002",
        '      1 │ <input [formField]="registro.nombre" />',
      ), html(IN_NOMBRE)],
      active: TERMINAL,
      highlight: [0],
      previewError: "NG8002: Can't bind to 'formField' since it isn't a known property of 'input'",
    },
    {
      caption: 'Es el mismo NG8002 del capítulo 2: Angular no conoce formField. Se arregla agregando FormField a imports.',
      files: [app([], [], MODELO_N), html(IN_NOMBRE)],
      active: 'app.ts',
      highlight: [5],
      preview: ' ',
      controls: [campoNombre],
    },
  ],
};
