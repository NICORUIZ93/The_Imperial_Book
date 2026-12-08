import { CONSOLA, LiveCodeConfig, LiveFile, TERMINAL } from './codigo-vivo-model';

// Capítulo 6 de Angular: servicios. Probado con Angular 22.3 (8 dic 2026):
// `ng g s carrito` crea carrito.ts con @Service() (nuevo en Angular 22); inject() en
// el campo de dos componentes comparte el mismo carrito; y el error NG0203 cuando
// inject() se llama dentro de un método (sale en la consola del navegador).

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });

const SERVICIO_VACIO = f('carrito.ts', "import { Service } from '@angular/core';", '', '@Service()', 'export class Carrito {}');
const SERVICIO = f('carrito.ts',
  "import { Service, signal } from '@angular/core';",
  '',
  '@Service()',
  'export class Carrito {',
  '  cantidad = signal(0);',
  '',
  '  agregar() {',
  '    this.cantidad.update(n => n + 1);',
  '  }',
  '}',
);
const comp = (file: string, clase: string, selector: string, ...body: string[]) => f(file,
  "import { Component, inject } from '@angular/core';",
  "import { Carrito } from '../carrito';",
  '',
  '@Component({',
  `  selector: '${selector}',`,
  `  templateUrl: './${file.replace('.ts', '.html')}',`,
  '})',
  `export class ${clase} {`,
  ...body,
  '}',
);
const BOTON = comp('boton-agregar.ts', 'BotonAgregar', 'app-boton-agregar', '  carrito = inject(Carrito);');
const BOTON_HTML = f('boton-agregar.html', '<button (click)="carrito.agregar()">Agregar</button>');
const CONTADOR = comp('contador.ts', 'Contador', 'app-contador', '  carrito = inject(Carrito);');
const CONTADOR_HTML = f('contador.html', '<p>En el carrito: {{ carrito.cantidad() }}</p>');
const APP_HTML = f('app.html', '<app-contador />', '<app-boton-agregar />', '<app-boton-agregar />');
const agregar = { kind: 'boton' as const, text: 'Agregar', op: 'sumar' as const };

export const NG_SERVICIO: LiveCodeConfig = {
  title: 'Un servicio: un dato que comparten varios componentes',
  steps: [
    {
      caption: 'Un servicio guarda datos y funciones que varios componentes necesitan. Se crea con ng g s carrito.',
      files: [f(TERMINAL, '$ ng g s carrito', 'CREATE src/app/carrito.spec.ts', 'CREATE src/app/carrito.ts'), SERVICIO_VACIO],
      active: TERMINAL,
      highlight: [0],
    },
    {
      caption: '@Service() lo deja disponible para toda la aplicación. Una sola copia para todos.',
      files: [SERVICIO_VACIO],
      active: 'carrito.ts',
      highlight: [2],
    },
    {
      caption: 'Adentro, un signal con la cantidad y un método para agregar.',
      files: [SERVICIO],
      active: 'carrito.ts',
    },
    {
      caption: 'Un componente lo pide con inject(Carrito) y lo guarda en un campo.',
      files: [SERVICIO, BOTON, BOTON_HTML],
      active: 'boton-agregar.ts',
      highlight: [1, 8],
    },
    {
      caption: 'Otro componente pide el mismo Carrito para mostrar la cantidad.',
      files: [SERVICIO, BOTON, BOTON_HTML, CONTADOR, CONTADOR_HTML],
      active: 'contador.html',
      highlight: [0],
      preview: '<p>En el carrito: %n%</p>',
    },
    {
      caption: 'Tu turno: hay dos botones distintos y un contador. Todos usan el mismo carrito.',
      files: [SERVICIO, BOTON, BOTON_HTML, CONTADOR, CONTADOR_HTML, APP_HTML],
      active: 'app.html',
      preview: '<p>En el carrito: %n%</p>%controles%',
      controls: [agregar, agregar],
    },
  ],
};

export const NG_SERVICIO_METODO: LiveCodeConfig = {
  title: 'Por qué la lógica va en el servicio',
  steps: [
    {
      caption: 'El botón no suma por su cuenta: le pide al servicio que lo haga, carrito.agregar().',
      files: [SERVICIO, BOTON, BOTON_HTML],
      active: 'boton-agregar.html',
      highlight: [0],
      preview: '<p>En el carrito: %n%</p>%controles%',
      controls: [agregar],
    },
    {
      caption: 'Así, si mañana agregar también debe guardar en el servidor, se cambia solo el servicio.',
      files: [SERVICIO, BOTON, BOTON_HTML],
      active: 'carrito.ts',
      highlight: [6, 7, 8],
      preview: '<p>En el carrito: %n%</p>%controles%',
      controls: [agregar],
    },
  ],
};

const VACIAR = f('carrito.ts',
  "import { Service, computed, signal } from '@angular/core';",
  '',
  '@Service()',
  'export class Carrito {',
  '  cantidad = signal(0);',
  '  vacio = computed(() => this.cantidad() === 0);',
  '',
  '  agregar() {',
  '    this.cantidad.update(n => n + 1);',
  '  }',
  '',
  '  vaciar() {',
  '    this.cantidad.set(0);',
  '  }',
  '}',
);

export const NG_SERVICIO_MAS: LiveCodeConfig = {
  title: 'Un servicio con más cosas: computed y otro método',
  steps: [
    {
      caption: 'Un servicio puede tener todo lo del capítulo 5: computed y varios métodos.',
      files: [VACIAR],
      active: 'carrito.ts',
      highlight: [5, 11, 12, 13],
    },
    {
      caption: 'Tu turno: agrega y vacía.',
      files: [VACIAR, f('contador.html', '<p>En el carrito: {{ carrito.cantidad() }}</p>', '@if (carrito.vacio()) {', '  <p>Tu carrito está vacío</p>', '}')],
      active: 'contador.html',
      highlight: [1, 2, 3],
      preview: '<p>En el carrito: %n%</p><p class="%n>0?cv-oculto%">Tu carrito está vacío</p>%controles%',
      controls: [agregar, { kind: 'boton', text: 'Vaciar', op: 'reiniciar' }],
    },
  ],
};

const MAL = comp('boton-agregar.ts', 'BotonAgregar', 'app-boton-agregar', '  agregar() {', '    inject(Carrito).agregar();', '  }');

export const NG_INJECT_MAL: LiveCodeConfig = {
  title: 'El error de llamar inject() dentro de un método',
  steps: [
    {
      caption: 'Se llamó inject() dentro de un método. Compila bien… pero al tocar el botón no pasa nada.',
      files: [MAL, f('boton-agregar.html', '<button (click)="agregar()">Agregar</button>')],
      active: 'boton-agregar.ts',
      highlight: [8, 9, 10],
      preview: '<p>En el carrito: 0</p><span class="cv-btn-falso">Agregar</span>',
    },
    {
      caption: 'El error sale en la consola del navegador (tecla F12), no en la terminal.',
      files: [f(CONSOLA, 'ERROR RuntimeError: NG0203: The `_Carrito` token injection failed. `inject()` function must be called from an injection context such as a constructor, a factory function, a field initializer, or a function used with `runInInjectionContext`. Find more at https://v22.angular.dev/errors/NG0203'), MAL],
      active: CONSOLA,
      highlight: [0],
      preview: '<p>En el carrito: 0</p><span class="cv-btn-falso">Agregar</span>',
    },
    {
      caption: 'inject() solo funciona al crear el componente, por ejemplo en un campo. Se pide una vez y se usa después.',
      files: [comp('boton-agregar.ts', 'BotonAgregar', 'app-boton-agregar', '  carrito = inject(Carrito);', '', '  agregar() {', '    this.carrito.agregar();', '  }')],
      active: 'boton-agregar.ts',
      highlight: [8, 11],
      preview: '<p>En el carrito: %n%</p>%controles%',
      controls: [agregar],
    },
  ],
};
