import { LiveCodeConfig, LiveFile, TERMINAL } from './codigo-vivo-model';

// Capítulo 4 de Angular: Componentes Standalone. Probado con Angular CLI 22.3.0 y
// Angular 22.3.2 (8 dic 2026): lo que genera `ng g c tarjeta-producto` (orden imports,
// selector, styleUrl, templateUrl), template y styles en línea, {{ }}, imports, el error
// NG8001, los atributos _ngcontent/_nghost de ViewEncapsulation.Emulated, la fuga de
// estilos con ViewEncapsulation.None y :host / :host(.destacado).
// Las clases cv-c-*, cv-tarjeta y cv-destacado de las vistas previas están en estilos-cap05.scss.

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });

/** Un componente con la forma exacta que genera Angular CLI 22.3. */
const comp = (file: string, opts: { core?: string[]; top?: string[]; deco: string[]; clase: string; body?: string[] }) => f(file,
  `import { ${['Component', ...(opts.core ?? [])].join(', ')} } from '@angular/core';`,
  ...(opts.top ?? []),
  '',
  '@Component({',
  ...opts.deco,
  '})',
  ...(opts.body?.length ? [`export class ${opts.clase} {`, ...opts.body, '}'] : [`export class ${opts.clase} {}`]),
);

const APP_DECO = ['  imports: [],', "  selector: 'app-root',", "  styleUrl: './app.css',", "  templateUrl: './app.html',"];
const APP = (body: string[] = []) => comp('app.ts', { deco: APP_DECO, clase: 'App', body });
const H1 = '<h1>Panadería La Espiga</h1>';

export const A04_COMPONENT: LiveCodeConfig = {
  title: '@Component: una clase que sabe dibujarse',
  steps: [
    {
      caption: 'Un componente es una clase de TypeScript con @Component encima. Esta se llama App y es la página principal.',
      files: [APP(), f('app.html', H1)],
      active: 'app.ts',
      highlight: [2, 3, 4, 5, 6, 7, 8],
      preview: H1,
    },
    {
      caption: '@Component le da a Angular los datos para dibujarla: su etiqueta (selector), su HTML y su CSS.',
      files: [APP(), f('app.html', H1)],
      active: 'app.ts',
      highlight: [4, 5, 6],
      preview: H1,
    },
    {
      caption: 'templateUrl apunta a app.html. Lo que escribes ahí es lo que se ve.',
      files: [APP(), f('app.html', H1)],
      active: 'app.html',
      highlight: [0],
      preview: H1,
    },
    {
      caption: 'Tu turno: cambia el texto del título y mira la página.',
      files: [APP(), f('app.html', H1)],
      active: 'app.html',
      highlight: [0],
      preview: '<h1>%valor%</h1>',
      edit: { file: 'app.html', line: 0, prefix: '<h1>', suffix: '</h1>', initial: 'Panadería La Espiga', label: 'Texto del título', maxLength: 40 },
    },
  ],
};

const NOMBRE = "  nombre = 'Panadería La Espiga';";
const INLINE_DECO = ['  imports: [],', "  selector: 'app-root',", "  styleUrl: './app.css',", '  template: `<h1>{{ nombre }}</h1>`,'];
const INLINE_DECO_2 = ['  imports: [],', "  selector: 'app-root',", "  styleUrl: './app.css',", '  template: `', '    <h1>{{ nombre }}</h1>', '    <p>Pan fresco todos los días</p>', '  `,'];

export const A04_TEMPLATE: LiveCodeConfig = {
  title: 'template y templateUrl: dónde vive el HTML',
  steps: [
    {
      caption: 'La clase guarda un dato, nombre. En app.html, {{ nombre }} pone su valor.',
      files: [APP([NOMBRE]), f('app.html', '<h1>{{ nombre }}</h1>')],
      active: 'app.html',
      highlight: [0],
      preview: H1,
    },
    {
      caption: 'Con template (sin «Url») el HTML va dentro de app.ts, entre comillas invertidas. app.html ya no hace falta.',
      files: [comp('app.ts', { deco: INLINE_DECO, clase: 'App', body: [NOMBRE] })],
      active: 'app.ts',
      highlight: [6],
      preview: H1,
    },
    {
      caption: 'Las comillas invertidas dejan escribir varias líneas. Sirve para HTML corto; si crece, vuelve a templateUrl.',
      files: [comp('app.ts', { deco: INLINE_DECO_2, clase: 'App', body: [NOMBRE] })],
      active: 'app.ts',
      highlight: [6, 7, 8, 9],
      preview: H1 + '<p>Pan fresco todos los días</p>',
    },
    {
      caption: 'Tu turno: cambia el valor de nombre en la clase. El HTML no se toca y la página cambia.',
      files: [comp('app.ts', { deco: INLINE_DECO_2, clase: 'App', body: [NOMBRE] })],
      active: 'app.ts',
      highlight: [12],
      preview: '<h1>%valor%</h1><p>Pan fresco todos los días</p>',
      edit: { file: 'app.ts', line: 12, prefix: "  nombre = '", suffix: "';", initial: 'Panadería La Espiga', label: 'Valor de nombre', maxLength: 30 },
    },
  ],
};

const STYLES_DECO = (styles: string) => ['  imports: [],', "  selector: 'app-root',", `  styles: \`${styles}\`,`, "  templateUrl: './app.html',"];
const HTML_2 = f('app.html', H1, '<p>Pan fresco todos los días</p>');

export const A04_STYLES: LiveCodeConfig = {
  title: 'styles y styleUrl: el CSS del componente',
  steps: [
    {
      caption: 'styleUrl apunta al archivo CSS del componente: app.css. Ahí, h1 { color: brown; }.',
      files: [APP(), HTML_2, f('app.css', 'h1 { color: brown; }')],
      active: 'app.css',
      highlight: [0],
      preview: '<div class="cv-h1 cv-c-brown">Panadería La Espiga</div><p>Pan fresco todos los días</p>',
    },
    {
      caption: 'Con styles (sin «Url») el CSS va dentro de app.ts, entre comillas invertidas.',
      files: [comp('app.ts', { deco: STYLES_DECO('h1 { color: brown; }'), clase: 'App' }), HTML_2],
      active: 'app.ts',
      highlight: [5],
      preview: '<div class="cv-h1 cv-c-brown">Panadería La Espiga</div><p>Pan fresco todos los días</p>',
    },
    {
      caption: 'Tu turno: escribe otro color en inglés (green, blue, purple, orange) y mira el título.',
      files: [APP(), HTML_2, f('app.css', 'h1 { color: brown; }')],
      active: 'app.css',
      highlight: [0],
      preview: '<div class="cv-h1 cv-c-%valor%">Panadería La Espiga</div><p>Pan fresco todos los días</p>',
      edit: { file: 'app.css', line: 0, prefix: 'h1 { color: ', suffix: '; }', initial: 'brown', label: 'Color del título', maxLength: 12 },
    },
  ],
};

const TARJETA_DECO = ['  imports: [],', "  selector: 'app-tarjeta-producto',", "  styleUrl: './tarjeta-producto.css',", "  templateUrl: './tarjeta-producto.html',"];
const TARJETA_TS = comp('tarjeta-producto.ts', { deco: TARJETA_DECO, clase: 'TarjetaProducto' });
const TARJETA_HTML = f('tarjeta-producto.html', '<p>tarjeta-producto works!</p>');
const CREATE = [
  '$ ng g c tarjeta-producto',
  'CREATE src/app/tarjeta-producto/tarjeta-producto.css (0 bytes)',
  'CREATE src/app/tarjeta-producto/tarjeta-producto.spec.ts (596 bytes)',
  'CREATE src/app/tarjeta-producto/tarjeta-producto.ts (224 bytes)',
  'CREATE src/app/tarjeta-producto/tarjeta-producto.html (31 bytes)',
];

export const A04_SELECTOR: LiveCodeConfig = {
  title: 'selector: la etiqueta del componente',
  steps: [
    {
      caption: 'ng g c tarjeta-producto crea un componente nuevo con sus cuatro archivos.',
      files: [f(TERMINAL, ...CREATE), TARJETA_TS, TARJETA_HTML],
      active: TERMINAL,
      preview: H1,
    },
    {
      caption: 'Su selector es app-tarjeta-producto: «app-» más el nombre que le diste. Esa será su etiqueta en el HTML.',
      files: [TARJETA_TS, TARJETA_HTML],
      active: 'tarjeta-producto.ts',
      highlight: [4],
      preview: H1,
    },
    {
      caption: 'La clase se llama TarjetaProducto: el mismo nombre, sin guiones y con mayúsculas.',
      files: [TARJETA_TS, TARJETA_HTML],
      active: 'tarjeta-producto.ts',
      highlight: [8],
      preview: H1,
    },
    {
      caption: 'App también tiene selector, app-root. Por eso index.html trae la etiqueta <app-root>: ahí se dibuja App.',
      files: [f('index.html', '<body>', '  <app-root></app-root>', '</body>'), APP()],
      active: 'index.html',
      highlight: [1],
      preview: H1,
    },
  ],
};

const IMPORT_TARJETA = "import { TarjetaProducto } from './tarjeta-producto/tarjeta-producto';";
const APP_CON = (imports: string, conImport: boolean) => comp('app.ts', {
  top: conImport ? [IMPORT_TARJETA] : [],
  deco: [`  imports: [${imports}],`, ...APP_DECO.slice(1)],
  clase: 'App',
});
const NG8001 = "NG8001: 'app-tarjeta-producto' is not a known element";
const WORKS = '<p>tarjeta-producto works!</p>';

export const A04_IMPORTS: LiveCodeConfig = {
  title: 'imports: usar un componente dentro de otro',
  steps: [
    {
      caption: 'En app.html se escribe la etiqueta de la tarjeta… y la página no se construye.',
      files: [APP(), f('app.html', H1, '<app-tarjeta-producto />'), TARJETA_TS, TARJETA_HTML],
      active: 'app.html',
      highlight: [1],
      previewError: NG8001,
    },
    {
      caption: 'App tiene que conocer a TarjetaProducto. Primero se importa la clase, con su ruta.',
      files: [APP_CON('', true), f('app.html', H1, '<app-tarjeta-producto />'), TARJETA_TS, TARJETA_HTML],
      active: 'app.ts',
      highlight: [1],
      previewError: NG8001,
    },
    {
      caption: 'Y se agrega a imports del decorador. Ahora sí: la tarjeta aparece debajo del título.',
      files: [APP_CON('TarjetaProducto', true), f('app.html', H1, '<app-tarjeta-producto />'), TARJETA_TS, TARJETA_HTML],
      active: 'app.ts',
      highlight: [4],
      preview: H1 + WORKS,
    },
    {
      caption: 'Un componente se escribe una vez y se usa las veces que quieras.',
      files: [APP_CON('TarjetaProducto', true), f('app.html', H1, '<app-tarjeta-producto />', '<app-tarjeta-producto />'), TARJETA_TS, TARJETA_HTML],
      active: 'app.html',
      highlight: [2],
      preview: H1 + WORKS + WORKS,
    },
  ],
};

const APP_HTML_ENC = f('app.html', H1, '<p>Texto de App</p>', '<app-tarjeta-producto />');
const TARJETA_PRECIO = f('tarjeta-producto.html', '<p>Precio: 2500</p>');
const TARJETA_NONE = comp('tarjeta-producto.ts', {
  core: ['ViewEncapsulation'],
  deco: [...TARJETA_DECO, '  encapsulation: ViewEncapsulation.None,'],
  clase: 'TarjetaProducto',
});

export const A04_ENCAPSULACION: LiveCodeConfig = {
  title: 'ViewEncapsulation: el CSS de cada componente se queda en casa',
  steps: [
    {
      caption: 'app.css pinta de rojo los <p>… pero solo los de App. El <p> de la tarjeta sigue negro.',
      files: [APP_CON('TarjetaProducto', true), APP_HTML_ENC, f('app.css', 'p { color: red; }'), TARJETA_PRECIO],
      active: 'app.css',
      highlight: [0],
      preview: H1 + '<p class="cv-c-red">Texto de App</p><p>Precio: 2500</p>',
    },
    {
      caption: 'En F12 → Elements se ve el truco: Angular marca los elementos de App con un atributo propio y la regla solo busca ese atributo.',
      files: [f('Elements (F12)',
        '<style>p[_ngcontent-ng-c1306108865]{color:red}</style>',
        '<h1 _ngcontent-ng-c1306108865="">Panadería La Espiga</h1>',
        '<p _ngcontent-ng-c1306108865="">Texto de App</p>',
        '<app-tarjeta-producto _ngcontent-ng-c1306108865="" _nghost-ng-c471031808="">',
        '  <p _ngcontent-ng-c471031808="">Precio: 2500</p>',
        '</app-tarjeta-producto>',
      ), APP_HTML_ENC, f('app.css', 'p { color: red; }')],
      active: 'Elements (F12)',
      highlight: [0, 2],
      preview: H1 + '<p class="cv-c-red">Texto de App</p><p>Precio: 2500</p>',
    },
    {
      caption: 'Ese modo se llama ViewEncapsulation.Emulated y viene por defecto. Por eso el h1 { color: blue; } de la tarjeta no toca el título de App.',
      files: [APP_HTML_ENC, f('app.css', 'p { color: red; }'), f('tarjeta-producto.css', 'h1 { color: blue; }'), TARJETA_TS],
      active: 'tarjeta-producto.ts',
      highlight: [2, 3, 4, 5, 6, 7],
      preview: H1 + '<p class="cv-c-red">Texto de App</p><p>Precio: 2500</p>',
    },
    {
      caption: 'Con ViewEncapsulation.None, el h1 { color: blue; } de la tarjeta se escapa y pinta el título de App.',
      files: [APP_HTML_ENC, f('app.css', 'p { color: red; }'), f('tarjeta-producto.css', 'h1 { color: blue; }'), TARJETA_NONE],
      active: 'tarjeta-producto.ts',
      highlight: [0, 7],
      preview: '<div class="cv-h1 cv-c-blue">Panadería La Espiga</div><p class="cv-c-red">Texto de App</p><p>Precio: 2500</p>',
    },
  ],
};

const TARJETA_DATOS = f('tarjeta-producto.html', '<h2>Pan de bono</h2>', '<p>Precio: 2500</p>');
const CARD = '<div class="cv-tarjeta"><div class="cv-h2">Pan de bono</div><p>Precio: 2500</p></div>';
const CARD_PLANA = '<div><div class="cv-h2">Pan de bono</div><p>Precio: 2500</p></div>';
const HOST_CSS = [':host {', '  display: block;', '  border: 2px solid tan;', '  border-radius: 8px;', '  padding: 12px;', '  margin-bottom: 12px;', '}'];
const HOST_CSS_2 = [...HOST_CSS, ':host(.destacado) {', '  background: cornsilk;', '}'];
const APP_HTML_2 = f('app.html', H1, '<app-tarjeta-producto />', '<app-tarjeta-producto class="destacado" />');

export const A04_HOST: LiveCodeConfig = {
  title: ':host: darle estilo a la etiqueta del propio componente',
  steps: [
    {
      caption: 'La tarjeta tiene su título y su precio, pero nada la rodea: no se ve dónde empieza ni dónde termina.',
      files: [f('app.html', H1, '<app-tarjeta-producto />'), TARJETA_DATOS, f('tarjeta-producto.css', '')],
      active: 'tarjeta-producto.html',
      preview: H1 + CARD_PLANA,
    },
    {
      caption: ':host es la etiqueta del propio componente, <app-tarjeta-producto>. El borde rodea toda la tarjeta.',
      files: [f('app.html', H1, '<app-tarjeta-producto />'), TARJETA_DATOS, f('tarjeta-producto.css', ...HOST_CSS)],
      active: 'tarjeta-producto.css',
      highlight: [0, 1, 2, 3, 4, 5, 6],
      preview: H1 + CARD,
    },
    {
      caption: ':host(.destacado) aplica solo cuando quien usa la tarjeta le pone la clase destacado.',
      files: [APP_HTML_2, TARJETA_DATOS, f('tarjeta-producto.css', ...HOST_CSS_2)],
      active: 'tarjeta-producto.css',
      highlight: [7, 8, 9],
      preview: H1 + CARD + '<div class="cv-tarjeta cv-destacado"><div class="cv-h2">Pan de bono</div><p>Precio: 2500</p></div>',
    },
    {
      caption: 'Tu turno: pon y quita la clase destacado de la segunda tarjeta.',
      files: [APP_HTML_2, TARJETA_DATOS, f('tarjeta-producto.css', ...HOST_CSS_2)],
      active: 'app.html',
      highlight: [2],
      preview: H1 + CARD + '<div class="cv-tarjeta %n===1?cv-destacado%"><div class="cv-h2">Pan de bono</div><p>Precio: 2500</p></div>%controles%',
      start: 1,
      controls: [{ kind: 'boton', text: 'Poner / quitar destacado', op: 'alternar' }],
    },
  ],
};

export const A04_NG8001: LiveCodeConfig = {
  title: 'El error NG8001: una etiqueta que App no conoce',
  steps: [
    {
      caption: 'Se quitó TarjetaProducto de imports, pero la etiqueta sigue en app.html.',
      files: [APP_CON('', true), f('app.html', H1, '<app-tarjeta-producto />')],
      active: 'app.ts',
      highlight: [4],
      previewError: NG8001,
    },
    {
      caption: 'La terminal de npm start dice qué etiqueta no conoce, y su primera sugerencia es revisar @Component.imports.',
      files: [f(TERMINAL,
        "✘ [ERROR] NG8001: 'app-tarjeta-producto' is not a known element:",
        "1. If 'app-tarjeta-producto' is an Angular component, then verify that it is included in the '@Component.imports' of this component.",
        "2. If 'app-tarjeta-producto' is a Web Component then add 'CUSTOM_ELEMENTS_SCHEMA' to the '@Component.schemas' of this component to suppress this message.",
        '      2 │ <app-tarjeta-producto />',
      ), APP_CON('', true), f('app.html', H1, '<app-tarjeta-producto />')],
      active: TERMINAL,
      highlight: [0, 1],
      previewError: NG8001,
    },
    {
      caption: 'Con TarjetaProducto de vuelta en imports, la página se construye otra vez.',
      files: [APP_CON('TarjetaProducto', true), f('app.html', H1, '<app-tarjeta-producto />')],
      active: 'app.ts',
      highlight: [4],
      preview: H1 + WORKS,
    },
  ],
};
