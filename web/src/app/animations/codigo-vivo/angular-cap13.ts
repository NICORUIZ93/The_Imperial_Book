import { CONSOLA, LiveCodeConfig, LiveFile, TERMINAL } from './codigo-vivo-model';

// Capítulo 13 de Angular: llevarla a producción. Probado con Angular 22.3 (8 dic 2026):
// ng build deja la aplicación en dist/<proyecto>/browser; {{ }} muestra el HTML como
// texto; [innerHTML] quita lo peligroso (onerror) y avisa en la consola; y el fallback
// a index.html para las rutas, tal como está en web/nginx/default.conf de esta academia.

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });

export const NG_BUILD: LiveCodeConfig = {
  title: 'ng build: la aplicación lista para subir',
  steps: [
    {
      caption: 'npm start es para trabajar. Para publicar se construye: ng build optimiza y junta todo.',
      files: [f(TERMINAL,
        '$ ng build',
        'Initial chunk files | Names         |  Raw size | Estimated transfer size',
        '                    | Initial total | 204.81 kB |                56.59 kB',
        'Application bundle generation complete.',
        'Output location: dist/mi-primera-app',
      )],
      active: TERMINAL,
      highlight: [0, 4],
    },
    {
      caption: 'En dist/mi-primera-app/browser queda la aplicación: un index.html, el JavaScript y lo que pusiste en public/.',
      files: [f(TERMINAL, '$ ls dist/mi-primera-app/browser', 'favicon.ico', 'index.html', 'main-BPJBLTAL.js', 'productos.json', 'styles-5INURTSO.css')],
      active: TERMINAL,
      highlight: [2, 3],
    },
    {
      caption: 'Estimated transfer size es lo que viaja por la red (comprimido): 56,59 kB. Ese es el número que importa.',
      files: [f(TERMINAL,
        '$ ng build',
        'Initial chunk files | Names         |  Raw size | Estimated transfer size',
        '                    | Initial total | 204.81 kB |                56.59 kB',
      )],
      active: TERMINAL,
      highlight: [2],
    },
  ],
};

const COMENTARIO = '  comentario = signal(\'<b>¡Buen producto!</b><img src="x" onerror="alert(1)">\');';
const app = f('app.ts',
  "import { Component, signal } from '@angular/core';",
  '',
  '@Component({',
  "  selector: 'app-root',",
  "  templateUrl: './app.html',",
  '})',
  'export class App {',
  COMENTARIO,
  '}',
);

export const NG_SEGURIDAD: LiveCodeConfig = {
  title: 'Seguridad: lo que escribe un usuario nunca se ejecuta',
  steps: [
    {
      caption: 'Un comentario de un usuario trae HTML y un onerror que ejecutaría código. Es un ataque llamado XSS.',
      files: [app],
      active: 'app.ts',
      highlight: [7],
    },
    {
      caption: 'Con {{ }} Angular lo muestra como texto: las etiquetas se ven, no se ejecutan.',
      files: [app, f('app.html', '<p>{{ comentario() }}</p>')],
      active: 'app.html',
      highlight: [0],
      preview: '<p>&lt;b&gt;¡Buen producto!&lt;/b&gt;&lt;img src="x" onerror="alert(1)"&gt;</p>',
    },
    {
      caption: 'Con [innerHTML] sí lo trata como HTML, pero quita lo peligroso: queda la negrita, el onerror desaparece.',
      files: [app, f('app.html', '<p>{{ comentario() }}</p>', '<p [innerHTML]="comentario()"></p>')],
      active: 'app.html',
      highlight: [1],
      preview: '<p><b>¡Buen producto!</b></p>',
    },
    {
      caption: 'Y avisa en la consola (F12) que quitó algo.',
      files: [f(CONSOLA, 'WARNING: sanitizing HTML stripped some content, see https://angular.dev/best-practices/security#preventing-cross-site-scripting-xss'), app],
      active: CONSOLA,
      highlight: [0],
      preview: '<p><b>¡Buen producto!</b></p>',
    },
  ],
};

const NGINX = (fallback: boolean) => f('default.conf',
  'server {',
  '    listen 8080;',
  '    root /usr/share/nginx/html;',
  '    index index.html;',
  '',
  '    location / {',
  fallback ? '        try_files $uri $uri/ /index.html;' : '        try_files $uri =404;',
  '    }',
  '}',
);
const ir = (text: string, valor: number) => ({ kind: 'boton' as const, text, op: 'poner' as const, valor });

export const NG_SPA_404: LiveCodeConfig = {
  title: 'El error de recargar una página en el servidor',
  steps: [
    {
      caption: 'En el servidor (aquí Nginx) solo existe index.html. /productos no es un archivo: es una ruta de Angular.',
      files: [NGINX(false)],
      active: 'default.conf',
      highlight: [6],
      preview: '%controles%<div class="%n!==0?cv-oculto%"><h1>Inicio</h1></div><div class="%n!==1?cv-oculto%"><h1>Productos</h1></div><div class="%n!==2?cv-oculto%"><h1>404 Not Found</h1><p>nginx</p></div>',
      urls: ['/', '/productos', '/productos'],
      controls: [ir('Abrir la página', 0), ir('Tocar «Productos»', 1), ir('Recargar en /productos', 2)],
    },
    {
      caption: 'Tocar el enlace funciona (Angular cambia la página), pero al recargar el servidor busca un archivo productos y no existe.',
      files: [NGINX(false)],
      active: 'default.conf',
      highlight: [6],
      preview: '<h1>404 Not Found</h1><p>nginx</p>',
      urls: ['/productos'],
    },
    {
      caption: 'try_files … /index.html: si no hay archivo, entrega index.html y Angular muestra la ruta. Es la configuración de esta misma academia.',
      files: [NGINX(true)],
      active: 'default.conf',
      highlight: [6],
      preview: '%controles%<div class="%n!==0?cv-oculto%"><h1>Inicio</h1></div><div class="%n===0?cv-oculto%"><h1>Productos</h1></div>',
      urls: ['/', '/productos', '/productos'],
      controls: [ir('Abrir la página', 0), ir('Tocar «Productos»', 1), ir('Recargar en /productos', 2)],
    },
  ],
};
