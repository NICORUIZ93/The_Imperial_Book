import { CONSOLA, LiveCodeConfig, LiveFile } from './codigo-vivo-model';

// Capítulo 5 de Angular: maquetación de componentes. Probado con Angular 22.3.2 y Chromium
// (8 dic 2026), midiendo las cajas con getBoundingClientRect: padding, border y margin
// (240 px de ancho con content-box, 200 px con border-box), display: flex con gap,
// justify-content y align-items, CSS Grid con repeat() y fr, una media query a 500 y 1000 px
// de ancho, 1.5rem = 24 px, variables CSS que el padre cambia a través de la encapsulación,
// y el :host que es inline por defecto (display: inline; el borde se parte y width no aplica).
// Las clases cv-* de las vistas previas están en estilos-cap05.scss.

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });

// ---------- Modelo de caja ----------
const CAJA_HTML = f('app.html', '<div class="caja">Pan de bono</div>', '<div class="caja">Almojábana</div>');
const cajaCss = (...extra: string[]) => f('app.css', '.caja {', '  width: 200px;', '  background: cornsilk;', ...extra, '}');
const cajas = (clases: string) => `<div class="cv-caja ${clases}">Pan de bono</div><div class="cv-caja ${clases}">Almojábana</div>`;
const PAD = '  padding: 16px;';
const BORDE = '  border: 4px solid tan;';
const MARGEN = '  margin: 24px;';

export const A05_MODELO_CAJA: LiveCodeConfig = {
  title: 'El modelo de caja: contenido, padding, border y margin',
  steps: [
    {
      caption: 'Cada elemento es una caja. Esta mide 200 px de ancho y tiene fondo; las dos cajas quedan pegadas.',
      files: [CAJA_HTML, cajaCss()],
      active: 'app.css',
      highlight: [1, 2],
      preview: cajas(''),
    },
    {
      caption: 'Línea 4: padding: 16px. El relleno separa el texto del borde y el fondo también lo pinta.',
      files: [CAJA_HTML, cajaCss(PAD)],
      active: 'app.css',
      preview: cajas('cv-pad-16'),
    },
    {
      caption: 'Línea 5: border: 4px solid tan. El borde va justo después del padding; la caja ya mide 240 px de ancho.',
      files: [CAJA_HTML, cajaCss(PAD, BORDE)],
      active: 'app.css',
      preview: cajas('cv-pad-16 cv-borde-4'),
    },
    {
      caption: 'Línea 6: margin: 24px. El espacio de afuera aleja la caja de sus vecinas; entre las dos cajas queda un solo margen de 24 px.',
      files: [CAJA_HTML, cajaCss(PAD, BORDE, MARGEN)],
      active: 'app.css',
      preview: cajas('cv-pad-16 cv-borde-4 cv-mar-24'),
    },
    {
      caption: 'Tu turno: cambia el padding (de 0 a 48) y mira cómo crece la caja por dentro.',
      files: [CAJA_HTML, cajaCss(PAD, BORDE, MARGEN)],
      active: 'app.css',
      highlight: [3],
      preview: cajas('cv-pad-%valor% cv-borde-4 cv-mar-24'),
      edit: { file: 'app.css', line: 3, prefix: '  padding: ', suffix: 'px;', initial: '16', label: 'Padding en píxeles', maxLength: 2 },
    },
  ],
};

// ---------- Flexbox ----------
const VITRINA_HTML = f('app.html',
  '<div class="vitrina">',
  '  <div class="producto">Pan de bono</div>',
  '  <div class="producto">Almojábana</div>',
  '  <div class="producto">Mantecada</div>',
  '</div>',
);
const PRODUCTO_CSS = ['.producto {', '  padding: 8px;', '  border: 2px solid tan;', '}'];
const vitrinaCss = (...vitrina: string[]) => f('app.css', ...PRODUCTO_CSS, ...(vitrina.length ? ['.vitrina {', ...vitrina, '}'] : []));
const productos = (clases: string) => `<div class="cv-contenedor ${clases}"><div class="cv-prod">Pan de bono</div><div class="cv-prod">Almojábana</div><div class="cv-prod">Mantecada</div></div>`;

export const A05_FLEXBOX: LiveCodeConfig = {
  title: 'Flexbox: display: flex pone los hijos en fila',
  steps: [
    {
      caption: 'Tres productos dentro de la vitrina. Un div ocupa todo el ancho, así que quedan uno debajo del otro.',
      files: [VITRINA_HTML, vitrinaCss()],
      active: 'app.html',
      highlight: [0, 1, 2, 3, 4],
      preview: productos(''),
    },
    {
      caption: 'app.css, línea 6: display: flex en .vitrina. Sus hijos directos se ponen en fila.',
      files: [VITRINA_HTML, vitrinaCss('  display: flex;')],
      active: 'app.css',
      preview: productos('cv-flex'),
    },
    {
      caption: 'Línea 7: gap: 12px. Entre cada producto queda un espacio fijo de 12 px.',
      files: [VITRINA_HTML, vitrinaCss('  display: flex;', '  gap: 12px;')],
      active: 'app.css',
      preview: productos('cv-flex cv-gap-12'),
    },
    {
      caption: 'Tu turno: flex-direction elige la dirección. Prueba row, column, row-reverse o column-reverse.',
      files: [VITRINA_HTML, vitrinaCss('  display: flex;', '  gap: 12px;', '  flex-direction: row;')],
      active: 'app.css',
      highlight: [7],
      preview: productos('cv-flex cv-gap-12 cv-fd-%valor%'),
      edit: { file: 'app.css', line: 7, prefix: '  flex-direction: ', suffix: ';', initial: 'row', label: 'Valor de flex-direction', maxLength: 14 },
    },
  ],
};

const ALINEAR = (jc: string, ai?: string) => vitrinaCss('  display: flex;', '  gap: 12px;', `  justify-content: ${jc};`, ...(ai ? ['  height: 120px;', `  align-items: ${ai};`] : []));

export const A05_FLEX_ALINEAR: LiveCodeConfig = {
  title: 'Flexbox: justify-content y align-items',
  steps: [
    {
      caption: 'justify-content reparte los hijos a lo largo de la fila. Con center quedan en el medio.',
      files: [VITRINA_HTML, ALINEAR('center')],
      active: 'app.css',
      highlight: [7],
      preview: productos('cv-flex cv-gap-12 cv-jc-center'),
    },
    {
      caption: 'Tu turno: prueba flex-start, flex-end, space-between, space-around o space-evenly.',
      files: [VITRINA_HTML, ALINEAR('space-between')],
      active: 'app.css',
      highlight: [7],
      preview: productos('cv-flex cv-gap-12 cv-jc-%valor%'),
      edit: { file: 'app.css', line: 7, prefix: '  justify-content: ', suffix: ';', initial: 'space-between', label: 'Valor de justify-content', maxLength: 14 },
    },
    {
      caption: 'Con una altura de 120 px sobra espacio arriba y abajo. align-items: center centra los hijos en la otra dirección.',
      files: [VITRINA_HTML, ALINEAR('space-between', 'center')],
      active: 'app.css',
      highlight: [8, 9],
      preview: productos('cv-flex cv-gap-12 cv-jc-space-between cv-alto-120 cv-ai-center'),
    },
    {
      caption: 'Tu turno: prueba flex-start, flex-end, center o stretch (estirar, el valor por defecto).',
      files: [VITRINA_HTML, ALINEAR('space-between', 'center')],
      active: 'app.css',
      highlight: [9],
      preview: productos('cv-flex cv-gap-12 cv-jc-space-between cv-alto-120 cv-ai-%valor%'),
      edit: { file: 'app.css', line: 9, prefix: '  align-items: ', suffix: ';', initial: 'center', label: 'Valor de align-items', maxLength: 12 },
    },
  ],
};

// ---------- CSS Grid ----------
const CATALOGO_HTML = f('app.html',
  '<div class="catalogo">',
  '  <div class="producto">Pan de bono</div>',
  '  <div class="producto">Almojábana</div>',
  '  <div class="producto">Mantecada</div>',
  '  <div class="producto">Roscón</div>',
  '</div>',
);
const catalogoCss = (columnas: string, ...extra: string[]) => f('app.css', ...PRODUCTO_CSS, '.catalogo {', '  display: grid;', `  grid-template-columns: ${columnas};`, '  gap: 12px;', '}', ...extra);
const catalogo = (clases: string) => `<div class="cv-grid cv-gap-12 ${clases}"><div class="cv-prod">Pan de bono</div><div class="cv-prod">Almojábana</div><div class="cv-prod">Mantecada</div><div class="cv-prod">Roscón</div></div>`;

export const A05_GRID: LiveCodeConfig = {
  title: 'CSS Grid: columnas y filas',
  steps: [
    {
      caption: 'display: grid arma una cuadrícula. grid-template-columns dice cuántas columnas y de qué ancho: aquí, tres de 1fr.',
      files: [CATALOGO_HTML, catalogoCss('1fr 1fr 1fr')],
      active: 'app.css',
      highlight: [4, 5, 6, 7, 8],
      preview: catalogo('cv-cols-3'),
    },
    {
      caption: 'Línea 7: 1fr 1fr 1fr pasa a repeat(3, 1fr). Es lo mismo, más corto: la página no cambia y el Roscón sigue en la segunda fila.',
      files: [CATALOGO_HTML, catalogoCss('repeat(3, 1fr)')],
      active: 'app.css',
      preview: catalogo('cv-cols-3'),
    },
    {
      caption: 'Tu turno: cambia el número de columnas (de 1 a 6).',
      files: [CATALOGO_HTML, catalogoCss('repeat(3, 1fr)')],
      active: 'app.css',
      highlight: [6],
      preview: catalogo('cv-cols-%valor%'),
      edit: { file: 'app.css', line: 6, prefix: '  grid-template-columns: repeat(', suffix: ', 1fr);', initial: '3', label: 'Número de columnas', maxLength: 1 },
    },
    {
      caption: 'Línea 7: ahora 2fr 1fr. Dos columnas, y la primera mide el doble que la segunda.',
      files: [CATALOGO_HTML, catalogoCss('2fr 1fr')],
      active: 'app.css',
      preview: catalogo('cv-cols-2-1'),
    },
  ],
};

// ---------- Unidades ----------
const AVISO_HTML = f('app.html', '<div class="aviso">Envío gratis desde 50.000</div>');
const avisoCss = (...lineas: string[]) => f('app.css', '.aviso {', '  background: cornsilk;', ...lineas, '}');
const aviso = (clases: string) => `<div class="cv-aviso ${clases}">Envío gratis desde 50.000</div>`;

export const A05_UNIDADES: LiveCodeConfig = {
  title: 'Unidades: px, % y rem',
  steps: [
    {
      caption: 'px es una medida fija: 200 px miden lo mismo en cualquier pantalla.',
      files: [AVISO_HTML, avisoCss('  width: 200px;')],
      active: 'app.css',
      highlight: [2],
      preview: aviso('cv-w200'),
    },
    {
      caption: 'Línea 3: width pasa de 200px a 50%. Ahora mide la mitad del ancho de la página que lo contiene.',
      files: [AVISO_HTML, avisoCss('  width: 50%;')],
      active: 'app.css',
      highlight: [2],
      preview: aviso('cv-w-50'),
    },
    {
      caption: 'Tu turno: cambia el porcentaje (de 0 a 100).',
      files: [AVISO_HTML, avisoCss('  width: 50%;')],
      active: 'app.css',
      highlight: [2],
      preview: aviso('cv-w-%valor%'),
      edit: { file: 'app.css', line: 2, prefix: '  width: ', suffix: '%;', initial: '50', label: 'Ancho en porcentaje', maxLength: 3 },
    },
    {
      caption: 'Línea 4: font-size: 1.5rem. La letra de la página mide 16 px, así que el aviso queda con letra de 24 px.',
      files: [AVISO_HTML, avisoCss('  width: 50%;', '  font-size: 1.5rem;')],
      active: 'app.css',
      highlight: [3],
      preview: aviso('cv-w-50 cv-fs-24'),
    },
  ],
};

// ---------- Media queries ----------
const MEDIA = ['@media (max-width: 600px) {', '  .catalogo {', '    grid-template-columns: 1fr;', '  }', '}'];
const pantalla = (cols: string, celular: string) => `<div class="${celular}">${catalogo(cols)}</div>`;

export const A05_MEDIA: LiveCodeConfig = {
  title: 'Media queries: otro diseño para pantallas angostas',
  steps: [
    {
      caption: 'En un computador, tres columnas se ven bien.',
      files: [CATALOGO_HTML, catalogoCss('repeat(3, 1fr)')],
      active: 'app.css',
      highlight: [6],
      preview: pantalla('cv-cols-3', ''),
    },
    {
      caption: 'El mismo código en una pantalla de 400 px: las tres columnas quedan apretadas.',
      files: [CATALOGO_HTML, catalogoCss('repeat(3, 1fr)')],
      active: 'app.css',
      highlight: [6],
      preview: pantalla('cv-cols-3', 'cv-celular'),
    },
    {
      caption: 'Líneas 10 a 14: @media (max-width: 600px). Con 600 px o menos, el catálogo pasa a una columna.',
      files: [CATALOGO_HTML, catalogoCss('repeat(3, 1fr)', ...MEDIA)],
      active: 'app.css',
      highlight: [9, 10, 11, 12, 13],
      preview: pantalla('cv-cols-1', 'cv-celular'),
    },
    {
      caption: 'Tu turno: cambia de pantalla. El mismo CSS da tres columnas en el computador y una en el celular.',
      files: [CATALOGO_HTML, catalogoCss('repeat(3, 1fr)', ...MEDIA)],
      active: 'app.css',
      highlight: [9],
      preview: '%controles%' + pantalla('%n===0?cv-cols-3% %n===1?cv-cols-1%', '%n===1?cv-celular%'),
      start: 1,
      controls: [{ kind: 'boton', text: 'Computador (1000 px)', op: 'poner', valor: 0 }, { kind: 'boton', text: 'Celular (400 px)', op: 'poner', valor: 1 }],
    },
  ],
};

// ---------- Variables CSS ----------
const TARJETA_HTML = f('tarjeta-producto.html', '<h2>Pan de bono</h2>', '<p>Precio: 2500</p>');
const TARJETA_CSS = f('tarjeta-producto.css',
  ':host {',
  '  --color-marca: saddlebrown;',
  '  display: block;',
  '  border: 2px solid var(--color-marca);',
  '  padding: 12px;',
  '}',
  'h2 {',
  '  color: var(--color-marca);',
  '}',
);
const tarjeta = (clases = '') => `<div class="cv-tarjeta-var ${clases}"><div class="cv-h2">Pan de bono</div><p>Precio: 2500</p></div>`;
const APP_DOS = f('app.html', '<app-tarjeta-producto />', '<app-tarjeta-producto class="verde" />');

export const A05_VARIABLES: LiveCodeConfig = {
  title: 'Variables CSS: un valor con nombre que se reutiliza',
  steps: [
    {
      caption: 'Línea 2: --color-marca guarda saddlebrown. El borde (línea 4) y el título (línea 8) la leen con var(--color-marca).',
      files: [TARJETA_HTML, TARJETA_CSS],
      active: 'tarjeta-producto.css',
      highlight: [1],
      preview: tarjeta(),
    },
    {
      caption: 'Línea 2: la variable pasa de saddlebrown a green. Con un solo cambio, el borde (línea 4) y el título (línea 8) se ponen verdes.',
      files: [TARJETA_HTML, f('tarjeta-producto.css', ...TARJETA_CSS.code.split('\n').map(l => l.replace('saddlebrown', 'green')))],
      active: 'tarjeta-producto.css',
      highlight: [1],
      preview: tarjeta('cv-marca-green'),
    },
    {
      caption: 'app.css, línea 1: .verde cambia --color-marca. La segunda tarjeta (class="verde") sale verde: las variables atraviesan la encapsulación.',
      files: [APP_DOS, f('app.css', '.verde { --color-marca: green; }'), TARJETA_CSS],
      active: 'app.css',
      highlight: [0],
      preview: tarjeta() + tarjeta('cv-marca-green'),
    },
    {
      caption: 'Tu turno: escribe otro color en inglés (blue, purple, red, orange) para la segunda tarjeta.',
      files: [APP_DOS, f('app.css', '.verde { --color-marca: green; }'), TARJETA_CSS],
      active: 'app.css',
      highlight: [0],
      preview: tarjeta() + tarjeta('cv-marca-%valor%'),
      edit: { file: 'app.css', line: 0, prefix: '.verde { --color-marca: ', suffix: '; }', initial: 'green', label: 'Color de la segunda tarjeta', maxLength: 12 },
    },
  ],
};

// ---------- El error más común ----------
const HOST_MAL = f('tarjeta-producto.css', ':host {', '  border: 2px solid tan;', '  padding: 8px;', '  width: 200px;', '}');
const HOST_BIEN = f('tarjeta-producto.css', ':host {', '  display: block;', '  border: 2px solid tan;', '  padding: 8px;', '  width: 200px;', '}');
const ROTA = '<span class="cv-inline"><div class="cv-h2">Pan de bono</div><p>Precio: 2500</p></span>';

export const A05_HOST_INLINE: LiveCodeConfig = {
  title: 'El error de olvidar display: block en :host',
  steps: [
    {
      caption: 'Un borde y un ancho de 200 px para la tarjeta… y el borde sale partido en pedazos, y el ancho no se respeta.',
      files: [TARJETA_HTML, HOST_MAL],
      active: 'tarjeta-producto.css',
      highlight: [1, 2, 3],
      preview: ROTA,
    },
    {
      caption: 'En la consola (F12) se ve la causa: una etiqueta de componente como <app-tarjeta-producto> es inline, como un <span>.',
      files: [f(CONSOLA, "> getComputedStyle(document.querySelector('app-tarjeta-producto')).display", "< 'inline'"), HOST_MAL],
      active: CONSOLA,
      highlight: [1],
      preview: ROTA,
    },
    {
      caption: 'Línea 2: display: block. La etiqueta se vuelve una caja: el borde la rodea entera y mide 200 px de ancho.',
      files: [TARJETA_HTML, HOST_BIEN],
      active: 'tarjeta-producto.css',
      preview: '<div class="cv-bloque"><div class="cv-h2">Pan de bono</div><p>Precio: 2500</p></div>',
    },
  ],
};
