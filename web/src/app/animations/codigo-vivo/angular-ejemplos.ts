import { LiveCodeConfig, LiveFile, TERMINAL } from './codigo-vivo-model';

// Ejemplos del capítulo 4 de Angular. Todo se probó con Angular CLI 22.3 (8 dic 2026):
// nombres de archivos, el selector `app-saludo`, la clase `Saludo` y el error NG8001.
// Los archivos están recortados a lo que importa en cada paso; el capítulo lo dice.

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });

const APP_TS = (...extra: string[]) => f('app.ts',
  "import { Component } from '@angular/core';",
  ...extra.filter(l => l.startsWith('import')),
  '',
  '@Component({',
  "  selector: 'app-root',",
  "  templateUrl: './app.html',",
  "  styleUrl: './app.css',",
  ...extra.filter(l => l.startsWith('  imports')),
  '})',
  ...(extra.some(l => l.startsWith('  nombre'))
    ? ['export class App {', ...extra.filter(l => l.startsWith('  nombre')), '}']
    : ['export class App {}']),
);

const SALUDO_TS = f('saludo.ts',
  "import { Component } from '@angular/core';",
  '',
  '@Component({',
  "  selector: 'app-saludo',",
  "  templateUrl: './saludo.html',",
  "  styleUrl: './saludo.css',",
  '})',
  'export class Saludo {}',
);
const SALUDO_HTML = f('saludo.html', '<p>Bienvenido a mi primera aplicación</p>');

/** Explicación: qué es un componente y cómo se ve lo que escribes. */
export const NG_COMPONENTE: LiveCodeConfig = {
  title: 'Un componente: su clase, su HTML y lo que se ve',
  steps: [
    {
      caption: 'Un componente es una clase con @Component encima. Esta se llama App y es la página principal.',
      files: [APP_TS(), f('app.html', '<h1>Hola, Angular</h1>')],
      active: 'app.ts',
      highlight: [2, 7],
      preview: '<h1>Hola, Angular</h1>',
    },
    {
      caption: 'templateUrl dice dónde está su HTML: en app.html.',
      files: [APP_TS(), f('app.html', '<h1>Hola, Angular</h1>')],
      active: 'app.ts',
      highlight: [4],
      preview: '<h1>Hola, Angular</h1>',
    },
    {
      caption: 'Lo que escribes en app.html es lo que se ve en la página.',
      files: [APP_TS(), f('app.html', '<h1>Hola, Angular</h1>')],
      active: 'app.html',
      highlight: [0],
      preview: '<h1>Hola, Angular</h1>',
    },
    {
      caption: 'Tu turno: cambia el texto del título y mira la página.',
      files: [APP_TS(), f('app.html', '<h1>Hola, Angular</h1>')],
      active: 'app.html',
      highlight: [0],
      preview: '<h1>%valor%</h1>',
      edit: { file: 'app.html', line: 0, prefix: '<h1>', suffix: '</h1>', initial: 'Hola, Angular', label: 'Texto del título', maxLength: 40 },
    },
  ],
};

/** Nivel: mostrar un dato de la clase con {{ }}. */
export const NG_INTERPOLACION: LiveCodeConfig = {
  title: 'Mostrar un dato de la clase con {{ }}',
  steps: [
    {
      caption: 'En la clase se agrega un dato: nombre.',
      files: [APP_TS("  nombre = 'Ana';"), f('app.html', '<h1>Hola, Angular</h1>')],
      active: 'app.ts',
      highlight: [8],
      preview: '<h1>Hola, Angular</h1>',
    },
    {
      caption: 'En el HTML, {{ nombre }} pone el valor de ese dato.',
      files: [APP_TS("  nombre = 'Ana';"), f('app.html', '<h1>Hola, {{ nombre }}</h1>')],
      active: 'app.html',
      highlight: [0],
      preview: '<h1>Hola, Ana</h1>',
    },
    {
      caption: 'Tu turno: cambia el valor en la clase. El HTML no se toca y la página cambia.',
      files: [APP_TS("  nombre = 'Ana';"), f('app.html', '<h1>Hola, {{ nombre }}</h1>')],
      active: 'app.ts',
      highlight: [8],
      preview: '<h1>Hola, %valor%</h1>',
      edit: { file: 'app.ts', line: 8, prefix: "  nombre = '", suffix: "';", initial: 'Ana', label: 'Valor de nombre', maxLength: 24 },
    },
  ],
};

const IMPORT_SALUDO = "import { Saludo } from './saludo/saludo';";
const IMPORTS_SALUDO = '  imports: [Saludo],';

/** Nivel: crear un componente y ponerlo dentro de otro. */
export const NG_COMPONER: LiveCodeConfig = {
  title: 'Crear un componente y ponerlo dentro de App',
  steps: [
    {
      caption: 'En la terminal se pide un componente nuevo llamado saludo.',
      files: [f(TERMINAL, '$ ng generate component saludo'), APP_TS(), f('app.html', '<h1>Hola, Angular</h1>')],
      active: TERMINAL,
      highlight: [0],
      preview: '<h1>Hola, Angular</h1>',
    },
    {
      caption: 'Angular crea la carpeta saludo con sus archivos.',
      files: [f(TERMINAL,
        '$ ng generate component saludo',
        'CREATE src/app/saludo/saludo.css',
        'CREATE src/app/saludo/saludo.spec.ts',
        'CREATE src/app/saludo/saludo.ts',
        'CREATE src/app/saludo/saludo.html',
      ), APP_TS(), f('app.html', '<h1>Hola, Angular</h1>'), SALUDO_TS, SALUDO_HTML],
      active: TERMINAL,
      preview: '<h1>Hola, Angular</h1>',
    },
    {
      caption: 'La clase se llama Saludo y su etiqueta es app-saludo.',
      files: [APP_TS(), f('app.html', '<h1>Hola, Angular</h1>'), SALUDO_TS, SALUDO_HTML],
      active: 'saludo.ts',
      highlight: [3, 7],
      preview: '<h1>Hola, Angular</h1>',
    },
    {
      caption: 'En app.html se escribe su etiqueta… pero todavía no aparece nada.',
      files: [APP_TS(), f('app.html', '<h1>Hola, Angular</h1>', '<app-saludo />'), SALUDO_TS, SALUDO_HTML],
      active: 'app.html',
      previewError: "NG8001: 'app-saludo' is not a known element",
    },
    {
      caption: 'App tiene que conocer a Saludo: primero se importa su clase.',
      files: [APP_TS(IMPORT_SALUDO), f('app.html', '<h1>Hola, Angular</h1>', '<app-saludo />'), SALUDO_TS, SALUDO_HTML],
      active: 'app.ts',
      previewError: "NG8001: 'app-saludo' is not a known element",
    },
    {
      caption: 'Y se agrega a imports. Ahora sí: Saludo aparece debajo del título.',
      files: [APP_TS(IMPORT_SALUDO, IMPORTS_SALUDO), f('app.html', '<h1>Hola, Angular</h1>', '<app-saludo />'), SALUDO_TS, SALUDO_HTML],
      active: 'app.ts',
      preview: '<h1>Hola, Angular</h1><p>Bienvenido a mi primera aplicación</p>',
    },
  ],
};

/** Nivel final: lo mismo, pero en tu computador (capítulo 0). Salidas reales del 8 dic 2026. */
export const NG_INSTALAR: LiveCodeConfig = {
  title: 'Crear la aplicación en tu computador',
  steps: [
    {
      caption: 'node -v revisa Node.js. Angular 22 pide la 22.22.3 o más nueva dentro de la 22 (o la 24.15 o más nueva).',
      files: [f(TERMINAL, '$ node -v')],
      active: TERMINAL,
      output: { cmd: 'node -v', lines: ['v22.23.5'] },
    },
    {
      caption: 'Línea 2 instala el comando ng una sola vez por computador. Línea 3: ng version confirma Angular CLI 22.3.0.',
      files: [f(TERMINAL, '$ node -v', '$ npm install -g @angular/cli', '$ ng version')],
      active: TERMINAL,
      output: { cmd: 'ng version', lines: ['', 'Angular CLI       : 22.3.0', 'Node.js           : 22.23.5', 'Package Manager   : npm 10.9.9', 'Operating System  : linux x64'] },
    },
    {
      caption: 'Línea 4: ng new mi-primera-app. A sus tres preguntas, Enter. Crea los archivos e instala los paquetes.',
      files: [f(TERMINAL, '$ node -v', '$ npm install -g @angular/cli', '$ ng version', '$ ng new mi-primera-app')],
      active: TERMINAL,
      output: { cmd: 'ng new mi-primera-app', lines: ['CREATE mi-primera-app/angular.json (1927 bytes)', 'CREATE mi-primera-app/package.json (789 bytes)', 'CREATE mi-primera-app/src/main.ts (222 bytes)', 'CREATE mi-primera-app/src/index.html (298 bytes)', 'CREATE mi-primera-app/src/app/app.ts (297 bytes)', 'CREATE mi-primera-app/src/app/app.html (20144 bytes)', '✔ Packages installed successfully.'] },
    },
    {
      caption: 'Líneas 5 y 6: cd entra a la carpeta y npm start enciende el servidor. Espera la línea Local.',
      files: [f(TERMINAL, '$ ng new mi-primera-app', '$ cd mi-primera-app', '$ npm start')],
      active: TERMINAL,
      output: { cmd: 'npm start', lines: ['', '> mi-primera-app@0.0.0 start', '> ng serve', '', '✔ Building...', 'Application bundle generation complete. [17.215 seconds]', '', 'Watch mode enabled. Watching for file changes...', '  ➜  Local:   http://localhost:4200/'] },
    },
    {
      caption: 'Abre http://localhost:4200/ en el navegador: esa es tu aplicación funcionando.',
      files: [f(TERMINAL, '$ ng new mi-primera-app', '$ cd mi-primera-app', '$ npm start')],
      active: TERMINAL,
      preview: '<h1>Hello, mi-primera-app</h1><p>Congratulations! Your app is running. 🎉</p>',
    },
  ],
};
