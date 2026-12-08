import { LiveCodeConfig, LiveFile, TERMINAL } from './codigo-vivo-model';

// Capítulo 25 de Angular: despliegue y CI/CD. Probado el 8 dic 2026 con Angular CLI 22.3.0
// (Angular 22.3.2) en una aplicación de la Panadería La Espiga con una ruta perezosa
// (pedido): salida real de ng build (Initial y Lazy chunk files, carpeta browser), budgets
// con el aviso y el error reales, ng g environments con su fileReplacements real, y el
// workflow de GitHub Actions validado con el lector de YAML de Python (no se puede ejecutar
// aquí: corre en los servidores de GitHub). Nginx no está instalado en el laboratorio: el
// 404 al recargar se probó con un servidor sin respaldo y con uno que responde index.html.

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });
const poner = (text: string, valor: number) => ({ kind: 'boton' as const, text, op: 'poner' as const, valor });

const BUILD = f(TERMINAL,
  '$ ng build',
  'Initial chunk files | Names         |  Raw size | Estimated transfer size',
  'chunk-VIRQREDM.js   | -             | 112.18 kB |                33.90 kB',
  'main-AFP6QM4F.js    | main          |  95.65 kB |                24.28 kB',
  'styles-5INURTSO.css | styles        |   0 bytes |                 0 bytes',
  '                    | Initial total | 207.83 kB |                58.17 kB',
  '',
  'Lazy chunk files    | Names         |  Raw size | Estimated transfer size',
  'chunk-Z4ZZU2LI.js   | pedido        | 345 bytes |               345 bytes',
  '',
  'Application bundle generation complete. [8.641 seconds]',
  '',
  'Output location: /tmp/stage/lab-25/dist/mi-primera-app',
);

export const A25_NG_BUILD: LiveCodeConfig = {
  title: 'ng build: la versión de producción',
  steps: [
    {
      caption: 'ng build construye en modo producción (es el que trae por defecto): achica el código y le pone un código único a cada nombre de archivo.',
      files: [BUILD],
      active: TERMINAL,
      highlight: [0, 10],
    },
    {
      caption: 'Todo queda en dist/mi-primera-app/browser: eso, y nada más, es lo que se sube al servidor.',
      files: [f(TERMINAL,
        '$ ls dist/mi-primera-app/browser',
        'chunk-VIRQREDM.js',
        'chunk-Z4ZZU2LI.js',
        'favicon.ico',
        'index.html',
        'main-AFP6QM4F.js',
        'styles-5INURTSO.css',
      )],
      active: TERMINAL,
      highlight: [4],
    },
    {
      caption: 'El código en el nombre (AFP6QM4F) cambia cuando cambia el archivo. Así el navegador nunca usa una copia vieja guardada.',
      files: [f(TERMINAL,
        '$ ls dist/mi-primera-app/browser',
        'chunk-VIRQREDM.js',
        'chunk-Z4ZZU2LI.js',
        'favicon.ico',
        'index.html',
        'main-AFP6QM4F.js',
        'styles-5INURTSO.css',
      )],
      active: TERMINAL,
      highlight: [5],
    },
  ],
};

const RUTAS_JUNTAS = f('app.routes.ts',
  "import { Routes } from '@angular/router';",
  "import { Inicio } from './inicio/inicio';",
  "import { Pedido } from './pedido/pedido';",
  '',
  'export const routes: Routes = [',
  "  { path: '', component: Inicio },",
  "  { path: 'pedido', component: Pedido },",
  '];',
);
const RUTAS_LAZY = f('app.routes.ts',
  "import { Routes } from '@angular/router';",
  "import { Inicio } from './inicio/inicio';",
  '',
  'export const routes: Routes = [',
  "  { path: '', component: Inicio },",
  "  { path: 'pedido', loadComponent: () => import('./pedido/pedido').then(m => m.Pedido) },",
  '];',
);

export const A25_INITIAL_LAZY: LiveCodeConfig = {
  title: 'Initial chunk files y Lazy chunk files',
  steps: [
    {
      caption: 'Con component, la página Pedido entra en el código inicial: todo viaja en main.',
      files: [RUTAS_JUNTAS],
      active: 'app.routes.ts',
      highlight: [2, 6],
    },
    {
      caption: 'ng build solo muestra Initial chunk files: lo que se descarga al abrir la página. No hay nada perezoso.',
      files: [RUTAS_JUNTAS, f(TERMINAL,
        '$ ng build',
        'Initial chunk files | Names         |  Raw size | Estimated transfer size',
        'main-KFEPI5Y4.js    | main          | 206.70 kB |                56.56 kB',
        'styles-5INURTSO.css | styles        |   0 bytes |                 0 bytes',
        '                    | Initial total | 206.70 kB |                56.56 kB',
      )],
      active: TERMINAL,
      highlight: [4],
    },
    {
      caption: 'Con loadComponent, Pedido se separa: aparece en Lazy chunk files y solo se descarga al entrar a /pedido.',
      files: [RUTAS_LAZY, f(TERMINAL,
        '$ ng build',
        'Initial chunk files | Names         |  Raw size | Estimated transfer size',
        'chunk-VIRQREDM.js   | -             | 112.18 kB |                33.90 kB',
        'main-AFP6QM4F.js    | main          |  95.65 kB |                24.28 kB',
        'styles-5INURTSO.css | styles        |   0 bytes |                 0 bytes',
        '                    | Initial total | 207.83 kB |                58.17 kB',
        '',
        'Lazy chunk files    | Names         |  Raw size | Estimated transfer size',
        'chunk-Z4ZZU2LI.js   | pedido        | 345 bytes |               345 bytes',
      )],
      active: TERMINAL,
      highlight: [7, 8],
    },
    {
      caption: 'Ojo: Pedido es tan pequeña (345 bytes) que el inicial no bajó. Separar vale la pena con páginas grandes.',
      files: [RUTAS_LAZY, f(TERMINAL,
        '                    | Initial total | 207.83 kB |                58.17 kB',
        'chunk-Z4ZZU2LI.js   | pedido        | 345 bytes |               345 bytes',
      )],
      active: TERMINAL,
      highlight: [0, 1],
    },
  ],
};

const BUDGETS = (aviso: string, error: string) => f('angular.json',
  '"production": {',
  '  "budgets": [',
  '    {',
  '      "type": "initial",',
  `      "maximumWarning": "${aviso}",`,
  `      "maximumError": "${error}"`,
  '    },',
  '    {',
  '      "type": "anyComponentStyle",',
  '      "maximumWarning": "4kB",',
  '      "maximumError": "8kB"',
  '    }',
  '  ],',
  '  "outputHashing": "all"',
  '},',
);

export const A25_BUDGETS: LiveCodeConfig = {
  title: 'Budgets: un límite de peso para la aplicación',
  steps: [
    {
      caption: 'En angular.json, la configuración production trae dos presupuestos (budgets): uno para el código inicial y otro para los estilos de cada componente.',
      files: [BUDGETS('500kB', '1MB')],
      active: 'angular.json',
      highlight: [3, 4, 5],
    },
    {
      caption: 'Con 207,83 kB estamos lejos de 500 kB: ng build no dice nada.',
      files: [BUDGETS('500kB', '1MB'), f(TERMINAL,
        '$ ng build',
        '                    | Initial total | 207.83 kB |                58.17 kB',
        'Application bundle generation complete. [8.641 seconds]',
      )],
      active: TERMINAL,
    },
    {
      caption: 'Bajamos el aviso a 200 kB para verlo. Pasarse del aviso (maximumWarning) muestra un WARNING, pero la construcción termina.',
      files: [BUDGETS('200kB', '1MB'), f(TERMINAL,
        '$ ng build',
        'Application bundle generation complete. [12.913 seconds]',
        '',
        '▲ [WARNING] bundle initial exceeded maximum budget. Budget 200.00 kB was not met by 7.83 kB with a total of 207.83 kB.',
        '',
        'Output location: /tmp/stage/lab-25/dist/mi-primera-app',
      )],
      active: TERMINAL,
      highlight: [3],
    },
    {
      caption: 'Dice: «el código inicial se pasó del presupuesto de 200 kB por 7,83 kB». Es una alerta temprana para revisar qué entró.',
      files: [BUDGETS('200kB', '1MB')],
      active: 'angular.json',
      highlight: [4],
    },
  ],
};

const ENV_PROD = f('environment.ts',
  'export const environment = {',
  '  produccion: true,',
  "  apiUrl: 'https://api.laespiga.co',",
  '};',
);
const ENV_DEV = f('environment.development.ts',
  'export const environment = {',
  '  produccion: false,',
  "  apiUrl: 'http://localhost:3000',",
  '};',
);
const INICIO = f('inicio.ts',
  "import { Component } from '@angular/core';",
  "import { environment } from '../../environments/environment';",
  '',
  '@Component({',
  "  selector: 'app-inicio',",
  '  template: `',
  '    <p>Pan de bono, almojábana y mantecada.</p>',
  '    <p>Servidor: {{ api }}</p>',
  '  `,',
  '})',
  'export class Inicio {',
  '  api = environment.apiUrl;',
  '}',
);
const PAGINA_ENV = '<p>Pan de bono, almojábana y mantecada.</p>'
  + '<p class="%n!==0?cv-oculto%">Servidor: http://localhost:3000</p>'
  + '<p class="%n!==1?cv-oculto%">Servidor: https://api.laespiga.co</p>%controles%';

export const A25_ENVIRONMENTS: LiveCodeConfig = {
  title: 'Entornos: ng g environments y fileReplacements',
  steps: [
    {
      caption: 'ng g environments crea dos archivos vacíos y cambia angular.json.',
      files: [f(TERMINAL,
        '$ ng g environments',
        'CREATE src/environments/environment.ts (31 bytes)',
        'CREATE src/environments/environment.development.ts (31 bytes)',
        'UPDATE angular.json (2152 bytes)',
      )],
      active: TERMINAL,
    },
    {
      caption: 'Lo que agregó en angular.json: en la configuración development, reemplazar environment.ts por environment.development.ts.',
      files: [f('angular.json',
        '"development": {',
        '  "optimization": false,',
        '  "extractLicenses": false,',
        '  "sourceMap": true,',
        '  "fileReplacements": [',
        '    {',
        '      "replace": "src/environments/environment.ts",',
        '      "with": "src/environments/environment.development.ts"',
        '    }',
        '  ]',
        '}',
      )],
      active: 'angular.json',
      highlight: [4, 5, 6, 7, 8, 9],
    },
    {
      caption: 'Llenamos los dos archivos con los mismos nombres y distinto valor: la dirección del servidor de datos.',
      files: [ENV_PROD, ENV_DEV],
      active: 'environment.development.ts',
      highlight: [1, 2],
    },
    {
      caption: 'El componente siempre importa environment.ts. Tu turno: mira qué dirección sale con cada comando.',
      files: [ENV_PROD, ENV_DEV, INICIO],
      active: 'inicio.ts',
      highlight: [1, 11],
      preview: PAGINA_ENV,
      controls: [poner('ng serve (development)', 0), poner('ng build (production)', 1)],
    },
  ],
};

const WF = (...extra: string[]) => f('.github/workflows/ci.yml',
  'name: CI',
  '',
  'on:',
  '  push:',
  '    branches: [main]',
  '  pull_request:',
  '    branches: [main]',
  '',
  'jobs:',
  '  construir:',
  '    runs-on: ubuntu-latest',
  '    steps:',
  ...extra,
);
const PASOS_BASE = [
  '      - name: Descargar el código',
  '        uses: actions/checkout@v4',
  '',
  '      - name: Instalar Node.js 22',
  '        uses: actions/setup-node@v4',
  '        with:',
  '          node-version: 22',
  '          cache: npm',
];
const PASOS_NPM = [
  '',
  '      - name: Instalar dependencias',
  '        run: npm ci',
  '',
  '      - name: Probar',
  '        run: npm test -- --watch=false',
  '',
  '      - name: Construir',
  '        run: npm run build',
];

export const A25_GITHUB_ACTIONS: LiveCodeConfig = {
  title: 'Un pipeline de GitHub Actions: instalar, probar y construir',
  steps: [
    {
      caption: 'El workflow es un archivo YAML en .github/workflows/. on dice cuándo corre: en cada push y en cada pull request a main.',
      files: [WF()],
      active: '.github/workflows/ci.yml',
      highlight: [0, 2, 3, 4, 5, 6],
    },
    {
      caption: 'Un job es una máquina nueva y vacía de GitHub. Primero descarga tu código e instala Node 22.',
      files: [WF(...PASOS_BASE)],
      active: '.github/workflows/ci.yml',
    },
    {
      caption: 'Después, los mismos comandos que corres tú: instalar, probar y construir. Si uno falla, los siguientes no corren.',
      files: [WF(...PASOS_BASE, ...PASOS_NPM)],
      active: '.github/workflows/ci.yml',
    },
    {
      caption: 'Antes de subirlo, revisa que el YAML esté bien escrito. Un espacio de menos rompe el archivo: Python lo detecta así.',
      files: [f(TERMINAL,
        "$ python3 -c \"import yaml; yaml.safe_load(open('.github/workflows/ci.yml'))\"",
        'yaml.parser.ParserError: while parsing a block mapping',
        '  in ".github/workflows/ci.yml", line 11, column 5',
        "expected <block end>, but found '<block sequence start>'",
        '  in ".github/workflows/ci.yml", line 25, column 6',
      )],
      active: TERMINAL,
      highlight: [1, 4],
    },
  ],
};

export const A25_BUDGET_ERROR: LiveCodeConfig = {
  title: 'El error: el código inicial pasó el presupuesto',
  steps: [
    {
      caption: 'Ahora el límite de error (maximumError) es 205 kB y la aplicación pesa 207,83 kB.',
      files: [BUDGETS('200kB', '205kB')],
      active: 'angular.json',
      highlight: [5],
    },
    {
      caption: 'Pasarse de maximumError es un ERROR: la construcción falla (generation failed) y el comando termina con código 1.',
      files: [BUDGETS('200kB', '205kB'), f(TERMINAL,
        '$ ng build',
        'Application bundle generation failed. [6.375 seconds]',
        '',
        '▲ [WARNING] bundle initial exceeded maximum budget. Budget 200.00 kB was not met by 7.83 kB with a total of 207.83 kB.',
        '',
        '✘ [ERROR] bundle initial exceeded maximum budget. Budget 205.00 kB was not met by 2.83 kB with a total of 207.83 kB.',
      )],
      active: TERMINAL,
      highlight: [1, 5],
    },
    {
      caption: 'La carpeta browser queda vacía: no hay nada que subir. En GitHub Actions, el paso «Construir» sale en rojo.',
      files: [f(TERMINAL, '$ ls dist/mi-primera-app/browser', '$')],
      active: TERMINAL,
    },
    {
      caption: 'Se arregla quitando peso (rutas con loadComponent, @defer) o, si el crecimiento es justo, subiendo el límite a propósito.',
      files: [BUDGETS('500kB', '1MB')],
      active: 'angular.json',
      highlight: [4, 5],
    },
  ],
};
