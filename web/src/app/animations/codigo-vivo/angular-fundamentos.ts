import { LiveCodeConfig, LiveFile, TERMINAL } from './codigo-vivo-model';

// Fundamentos del ecosistema (capítulos 0 y 3 de Angular). Todo copiado de lo que dieron las
// herramientas el 8 dic 2026: Node 22.23.5 con npm 10.9.9 y Angular CLI 22.3 (`ng new`, sus
// tres preguntas, la lista CREATE, los archivos que genera y `ng generate --dry-run`).

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });
const BIENVENIDA = '<div class="cv-h1">Hello, mi-primera-app</div><p>Congratulations! Your app is running. 🎉</p>';

export const NG_NODE: LiveCodeConfig = {
  title: 'Node.js y npm en la terminal',
  steps: [
    {
      caption: 'node -v muestra la versión de Node.js instalada. Angular 22 pide 22.22.3 o más nueva dentro de la 22, o 24.15 o más nueva dentro de la 24.',
      files: [f(TERMINAL, '$ node -v', 'v22.23.5')],
      active: TERMINAL,
    },
    {
      caption: 'npm viene con Node: es el programa que descarga paquetes, como Angular. npm -v muestra su versión.',
      files: [f(TERMINAL, '$ node -v', 'v22.23.5', '$ npm -v', '10.9.9')],
      active: TERMINAL,
      highlight: [2, 3],
    },
    {
      caption: 'npm install -g instala un paquete para todo el computador (-g es global). Así se instala el comando ng de Angular.',
      files: [f(TERMINAL, '$ npm -v', '10.9.9', '$ npm install -g @angular/cli', '$ ng version', 'Angular CLI       : 22.3.0', 'Node.js           : 22.23.5', 'Package Manager   : npm 10.9.9')],
      active: TERMINAL,
      highlight: [2, 3, 4],
    },
  ],
};

export const NG_NEW_PREGUNTAS: LiveCodeConfig = {
  title: 'Las tres preguntas de ng new',
  steps: [
    {
      caption: 'ng new crea un proyecto. Primero pregunta cómo escribir los estilos. CSS ya viene marcado: Enter lo acepta.',
      files: [f(TERMINAL, '$ ng new mi-primera-app', '? Which stylesheet system would you like to use?', '> CSS', '  Tailwind CSS', '  Sass (SCSS)', '  Sass (Indented)')],
      active: TERMINAL,
      highlight: [1, 2],
    },
    {
      caption: 'Después pregunta si quieres SSR (la página armada en el servidor; se ve más adelante). La N mayúscula indica que No es lo que va por defecto: Enter.',
      files: [f(TERMINAL, '$ ng new mi-primera-app', '√ Which stylesheet system would you like to use? CSS', '? Do you want to enable Server-Side Rendering (SSR) and Static Site', '  Generation (SSG/Prerendering)? (y/N)')],
      active: TERMINAL,
      highlight: [2, 3],
    },
    {
      caption: 'Por último, si quieres archivos de ayuda para asistentes de IA. Viene marcado None (ninguno): Enter.',
      files: [f(TERMINAL, '√ Do you want to enable Server-Side Rendering (SSR)...? No', '? Which AI tools should Angular integrate with?', '>(*) None', ' ( ) Claude Code', ' ( ) Cursor', ' ( ) Gemini CLI', ' ( ) Open AI Codex', ' ( ) VSCode')],
      active: TERMINAL,
      highlight: [1, 2],
    },
    {
      caption: 'Con las respuestas, crea los archivos e instala los paquetes. Esto tarda uno o dos minutos la primera vez.',
      files: [f(TERMINAL, '√ Which AI tools should Angular integrate with? None', 'CREATE mi-primera-app/angular.json (1927 bytes)', 'CREATE mi-primera-app/package.json (789 bytes)', 'CREATE mi-primera-app/src/main.ts (222 bytes)', 'CREATE mi-primera-app/src/app/app.ts (297 bytes)', '...', '✔ Packages installed successfully.')],
      active: TERMINAL,
      highlight: [6],
    },
  ],
};

export const NG_ESTRUCTURA: LiveCodeConfig = {
  title: 'Anatomía de un proyecto Angular',
  steps: [
    {
      caption: 'Esto es todo lo que crea ng new. A la izquierda de VS Code lo verás como carpetas.',
      files: [f(TERMINAL,
        'CREATE mi-primera-app/angular.json',
        'CREATE mi-primera-app/package.json',
        'CREATE mi-primera-app/tsconfig.json',
        'CREATE mi-primera-app/tsconfig.app.json',
        'CREATE mi-primera-app/tsconfig.spec.json',
        'CREATE mi-primera-app/src/main.ts',
        'CREATE mi-primera-app/src/index.html',
        'CREATE mi-primera-app/src/styles.css',
        'CREATE mi-primera-app/src/app/app.ts',
        'CREATE mi-primera-app/src/app/app.html',
        'CREATE mi-primera-app/src/app/app.css',
        'CREATE mi-primera-app/src/app/app.spec.ts',
        'CREATE mi-primera-app/src/app/app.config.ts',
        'CREATE mi-primera-app/src/app/app.routes.ts',
        'CREATE mi-primera-app/public/favicon.ico',
      )],
      active: TERMINAL,
    },
    {
      caption: 'package.json: el nombre del proyecto, sus paquetes y sus scripts. npm start ejecuta ng serve.',
      files: [f('package.json',
        '{',
        '  "name": "mi-primera-app",',
        '  "scripts": {',
        '    "ng": "ng",',
        '    "start": "ng serve",',
        '    "build": "ng build",',
        '    "test": "ng test"',
        '  },',
        '  "dependencies": {',
        '    "@angular/core": "^22.3.0",',
        '    "@angular/router": "^22.3.0",',
        '    "rxjs": "~7.8.0"',
        '  }',
        '}',
      )],
      active: 'package.json',
      highlight: [4, 5, 6],
    },
    {
      caption: 'angular.json: cómo se construye. browser dice el archivo de entrada; assets, que todo lo de public/ se copia; styles, los estilos globales.',
      files: [f('angular.json',
        '"build": {',
        '  "builder": "@angular/build:application",',
        '  "options": {',
        '    "browser": "src/main.ts",',
        '    "tsConfig": "tsconfig.app.json",',
        '    "assets": [{ "glob": "**/*", "input": "public" }],',
        '    "styles": ["src/styles.css"]',
        '  }',
        '}',
      )],
      active: 'angular.json',
      highlight: [3, 5, 6],
    },
    {
      caption: 'El presupuesto (budgets): si el código inicial pasa de 500 kB, ng build avisa; si pasa de 1 MB, falla.',
      files: [f('angular.json',
        '"production": {',
        '  "budgets": [',
        '    {',
        '      "type": "initial",',
        '      "maximumWarning": "500kB",',
        '      "maximumError": "1MB"',
        '    }',
        '  ]',
        '}',
      )],
      active: 'angular.json',
      highlight: [4, 5],
    },
  ],
};

const INDEX = f('index.html', '<!doctype html>', '<html lang="en">', '<head>', '  <title>MiPrimeraApp</title>', '  <base href="/">', '</head>', '<body>', '  <app-root></app-root>', '</body>', '</html>');
const MAIN = f('main.ts', "import { bootstrapApplication } from '@angular/platform-browser';", "import { appConfig } from './app/app.config';", "import { App } from './app/app';", '', 'bootstrapApplication(App, appConfig)', '  .catch((err) => console.error(err));');
const CONFIG = f('app.config.ts', "import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';", "import { provideRouter } from '@angular/router';", "import { routes } from './app.routes';", '', 'export const appConfig: ApplicationConfig = {', '  providers: [', '    provideBrowserGlobalErrorListeners(),', '    provideRouter(routes)', '  ]', '};');
const APP = f('app.ts', "import { Component, signal } from '@angular/core';", "import { RouterOutlet } from '@angular/router';", '', '@Component({', '  imports: [RouterOutlet],', "  selector: 'app-root',", "  styleUrl: './app.css',", "  templateUrl: './app.html',", '})', 'export class App {', "  protected readonly title = signal('mi-primera-app');", '}');

export const NG_ARRANQUE: LiveCodeConfig = {
  title: 'Cómo arranca una aplicación Angular',
  steps: [
    {
      caption: '1. El navegador abre index.html. Tiene una etiqueta vacía, <app-root>: ahí va a ir la aplicación.',
      files: [INDEX],
      active: 'index.html',
      highlight: [7],
    },
    {
      caption: '2. main.ts es lo primero que se ejecuta. bootstrapApplication arranca el componente App con su configuración.',
      files: [INDEX, MAIN],
      active: 'main.ts',
      highlight: [4],
    },
    {
      caption: '3. app.config.ts tiene los providers: lo que toda la aplicación puede usar. Aquí, el aviso de errores y las rutas.',
      files: [INDEX, MAIN, CONFIG],
      active: 'app.config.ts',
      highlight: [5, 6, 7, 8],
    },
    {
      caption: '4. App tiene selector app-root: Angular la dibuja dentro de <app-root>, con el HTML de app.html.',
      files: [INDEX, MAIN, CONFIG, APP],
      active: 'app.ts',
      highlight: [5, 7],
      preview: BIENVENIDA,
    },
  ],
};

export const NG_GENERATE: LiveCodeConfig = {
  title: 'ng generate: los archivos que crea cada esquema',
  steps: [
    {
      caption: 'ng generate component (corto: ng g c) crea una carpeta con 4 archivos: la clase, su HTML, su CSS y su prueba.',
      files: [f(TERMINAL, '$ ng g c saludo', 'CREATE src/app/saludo/saludo.css (0 bytes)', 'CREATE src/app/saludo/saludo.spec.ts (532 bytes)', 'CREATE src/app/saludo/saludo.ts (185 bytes)', 'CREATE src/app/saludo/saludo.html (21 bytes)')],
      active: TERMINAL,
    },
    {
      caption: 'ng g s crea un servicio y ng g interface, una interface (capítulo 2).',
      files: [f(TERMINAL, '$ ng g s carrito', 'CREATE src/app/carrito.spec.ts (325 bytes)', 'CREATE src/app/carrito.ts (78 bytes)', '$ ng g interface producto', 'CREATE src/app/producto.ts (30 bytes)')],
      active: TERMINAL,
    },
    {
      caption: 'Hay un esquema para cada pieza: pipe, guard, environments… Cada uno lo verás en su capítulo.',
      files: [f(TERMINAL, '$ ng g pipe moneda', 'CREATE src/app/moneda-pipe.ts (216 bytes)', '$ ng g guard auth', 'CREATE src/app/auth-guard.ts (128 bytes)', '$ ng g environments', 'CREATE src/environments/environment.ts (31 bytes)', 'UPDATE angular.json (2152 bytes)')],
      active: TERMINAL,
    },
    {
      caption: '--dry-run muestra lo que crearía sin crear nada. Úsalo cuando dudes.',
      files: [f(TERMINAL, '$ ng g c saludo --dry-run', 'CREATE src/app/saludo/saludo.ts (185 bytes)', '...', 'NOTE: The "--dry-run" option means no changes were made.')],
      active: TERMINAL,
      highlight: [3],
    },
  ],
};

export const NG_STANDALONE: LiveCodeConfig = {
  title: 'Standalone: cada componente dice lo que usa',
  steps: [
    {
      caption: 'Antes (hasta Angular 16 por defecto) los componentes se registraban en un NgModule, un archivo aparte. Así se veía.',
      files: [f('app.module.ts (forma antigua)',
        "import { NgModule } from '@angular/core';",
        "import { BrowserModule } from '@angular/platform-browser';",
        '',
        '@NgModule({',
        '  declarations: [AppComponent, SaludoComponent],',
        '  imports: [BrowserModule],',
        '  bootstrap: [AppComponent],',
        '})',
        'export class AppModule {}',
      )],
      active: 'app.module.ts (forma antigua)',
      highlight: [3, 4, 5, 6, 7],
    },
    {
      caption: 'Hoy cada componente es standalone (independiente): en su propio imports dice qué componentes usa. No hay NgModule.',
      files: [f('app.ts',
        "import { Component } from '@angular/core';",
        "import { Saludo } from './saludo/saludo';",
        '',
        '@Component({',
        '  imports: [Saludo],',
        "  selector: 'app-root',",
        "  template: '<app-saludo />',",
        '})',
        'export class App {}',
      )],
      active: 'app.ts',
      highlight: [1, 4],
      preview: '<p>saludo works!</p>',
    },
    {
      caption: 'Y main.ts arranca el componente directo, con bootstrapApplication. ng new ya lo deja así.',
      files: [MAIN],
      active: 'main.ts',
      highlight: [4],
      preview: BIENVENIDA,
    },
  ],
};
