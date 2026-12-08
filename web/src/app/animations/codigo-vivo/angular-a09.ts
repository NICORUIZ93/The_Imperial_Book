import { CONSOLA, LiveCodeConfig, LiveFile, TERMINAL } from './codigo-vivo-model';

// Capítulo 9 de Angular: ciclo de vida y @defer. Probado con Angular 22.3.2 (8 dic 2026,
// ng build y la página recorrida con Playwright): ngOnInit lee un input.required (en el
// constructor da el error NG8118), ngOnDestroy con clearInterval (sin él, el reloj sigue
// en la consola), inject(DestroyRef).onDestroy y takeUntilDestroyed(), afterNextRender
// y afterEveryRender; @defer con on viewport, on interaction, on timer(2s), when y on idle;
// @loading (after 100ms; minimum 1s) con la red lenta y @error con la descarga bloqueada;
// «Lazy chunk files: comentarios» en ng build y el error de on viewport sin @placeholder.
// Revisado el 8 dic 2026 (ejemplos más claros): ngOnInit y el error NG8019 empiezan con el
// código que funciona.

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });

/** Un componente como lo crea `ng g c`. `arriba` son otros imports; `extra`, el implements. */
const comp = (archivo: string, clase: string, selector: string, core: string[], cuerpo: string[], usa: string[] = [], arriba: string[] = [], extra = ''): LiveFile => {
  const base = archivo.split('/').pop()!.replace('.ts', '');
  return f(archivo,
    `import { ${core.join(', ')} } from '@angular/core';`,
    ...arriba,
    ...usa.map(c => `import { ${c} } from './${c.toLowerCase()}/${c.toLowerCase()}';`),
    '',
    '@Component({',
    `  imports: [${usa.join(', ')}],`,
    `  selector: '${selector}',`,
    `  styleUrl: './${base}.css',`,
    `  templateUrl: './${base}.html',`,
    '})',
    ...(cuerpo.length ? [`export class ${clase}${extra} {`, ...cuerpo, '}'] : [`export class ${clase}${extra} {}`]),
  );
};
const app = (core: string[], usa: string[], ...cuerpo: string[]) => comp('app.ts', 'App', 'app-root', core, cuerpo, usa);
const html = (...lines: string[]) => f('app.html', ...lines);

// ---------- ngOnInit ----------
const producto = (core: string[], extra: string, ...cuerpo: string[]) => comp('producto/producto.ts', 'Producto', 'app-producto', core, cuerpo, [], [], extra);
const NOMBRE = '  nombre = input.required<string>();';
const LOG = "    console.log('Listo: ' + this.nombre());";
const NG8118 = 'NG8118: `nombre` is a required `input` and does not have a value in this context.';
const P_HTML = f('producto/producto.html', '<p>{{ nombre() }}</p>');
const DOS = html('<app-producto nombre="Pan de bono" />', '<app-producto nombre="Almojábana" />');

const CON_INIT = producto(['Component', 'input', 'OnInit'], ' implements OnInit', NOMBRE, '', '  ngOnInit() {', LOG, '  }');
const CON_CONSTRUCTOR = producto(['Component', 'input'], '', NOMBRE, '', '  constructor() {', LOG, '  }');

export const A09_NGONINIT: LiveCodeConfig = {
  title: 'ngOnInit: el momento en que los inputs ya llegaron',
  steps: [
    {
      caption: 'Producto recibe su nombre y, en ngOnInit, lo escribe en la consola. App pone dos productos en la página.',
      files: [CON_INIT, P_HTML, app(['Component'], ['Producto']), DOS],
      active: 'producto/producto.ts',
      highlight: [11, 12, 13],
      preview: '<p>Pan de bono</p><p>Almojábana</p>',
    },
    {
      caption: 'La consola (F12) muestra un «Listo» por cada producto: ngOnInit corrió una vez en cada uno, con el nombre ya puesto.',
      files: [f(CONSOLA, 'Listo: Pan de bono', 'Listo: Almojábana'), CON_INIT, P_HTML, app(['Component'], ['Producto']), DOS],
      active: CONSOLA,
      highlight: [0, 1],
      preview: '<p>Pan de bono</p><p>Almojábana</p>',
    },
    {
      caption: 'Líneas 12 a 14: el mismo console.log pasa al constructor, que corre antes de que lleguen los inputs. La página deja de construirse.',
      files: [CON_CONSTRUCTOR, P_HTML, app(['Component'], ['Producto']), DOS],
      active: 'producto/producto.ts',
      highlight: [11, 12, 13],
      previewError: NG8118,
    },
    {
      caption: 'ng build explica: nombre es un input obligatorio y en ese momento todavía no tiene valor.',
      files: [f(TERMINAL,
        `✘ [ERROR] ${NG8118}`,
        '',
        '    src/app/producto/producto.ts:13:28:',
        "      13 │     console.log('Listo: ' + this.nombre());",
      ), CON_CONSTRUCTOR, P_HTML, app(['Component'], ['Producto']), DOS],
      active: TERMINAL,
      highlight: [0],
      previewError: NG8118,
    },
  ],
};

// ---------- ngOnDestroy ----------
const oferta = (core: string[], extra: string, ...cuerpo: string[]) => comp('oferta/oferta.ts', 'Oferta', 'app-oferta', core, cuerpo, [], [], extra);
const O_HTML = f('oferta/oferta.html', '<p>Mantecada a 2000: quedan {{ segundos() }} segundos</p>');
const SEGUNDOS = ['  segundos = signal(60);', '  reloj = 0;'];
const INIT = ['', '  ngOnInit() {', '    this.reloj = setInterval(() => {', '      this.segundos.update(s => s - 1);', "      console.log('Quedan ' + this.segundos());", '    }, 1000);', '  }'];
const DESTROY = ['', '  ngOnDestroy() {', '    clearInterval(this.reloj);', "    console.log('Oferta cerrada');", '  }'];
const APP_OFERTA = app(['Component', 'signal'], ['Oferta'], '  verOferta = signal(true);');
const HTML_OFERTA = html('<button (click)="verOferta.set(false)">Cerrar oferta</button>', '@if (verOferta()) {', '  <app-oferta />', '}');
const VISTA_OFERTA = '%controles%<p class="%n===1?cv-oculto%">Mantecada a 2000: quedan 58 segundos</p>';
const SOLO_BOTON = '<span class="cv-btn-falso">Cerrar oferta</span>';
const SIN_DESTROY = oferta(['Component', 'OnInit', 'signal'], ' implements OnInit', ...SEGUNDOS, ...INIT);
const CON_DESTROY = oferta(['Component', 'OnDestroy', 'OnInit', 'signal'], ' implements OnInit, OnDestroy', ...SEGUNDOS, ...INIT, ...DESTROY);

export const A09_NGONDESTROY: LiveCodeConfig = {
  title: 'ngOnDestroy: limpiar antes de que el componente desaparezca',
  steps: [
    {
      caption: 'La oferta cuenta hacia atrás: setInterval resta un segundo cada 1000 milisegundos y lo escribe en la consola.',
      files: [SIN_DESTROY, O_HTML],
      active: 'oferta/oferta.ts',
      highlight: [12, 13, 14, 15, 16, 17],
      preview: '<p>Mantecada a 2000: quedan 58 segundos</p>',
    },
    {
      caption: 'App la muestra dentro de un @if. Tu turno: toca «Cerrar oferta» y la oferta se quita de la página.',
      files: [SIN_DESTROY, O_HTML, APP_OFERTA, HTML_OFERTA],
      active: 'app.html',
      highlight: [0, 1, 2, 3],
      preview: VISTA_OFERTA,
      controls: [{ kind: 'boton', text: 'Cerrar oferta', op: 'poner', valor: 1 }],
    },
    {
      caption: 'Pero el reloj no se detuvo: la consola sigue contando aunque la oferta ya no existe. Eso es una fuga.',
      files: [f(CONSOLA, 'Quedan 59', 'Quedan 58', 'Quedan 57', 'Quedan 56', 'Quedan 55'), SIN_DESTROY, O_HTML, APP_OFERTA, HTML_OFERTA],
      active: CONSOLA,
      highlight: [2, 3, 4],
      preview: SOLO_BOTON,
    },
    {
      caption: 'ngOnDestroy corre justo antes de quitar el componente. Ahí se detiene el reloj con clearInterval.',
      files: [CON_DESTROY, O_HTML, APP_OFERTA, HTML_OFERTA],
      active: 'oferta/oferta.ts',
      highlight: [0, 8, 19, 20, 21, 22],
      preview: '<span class="cv-btn-falso">Cerrar oferta</span><p>Mantecada a 2000: quedan 58 segundos</p>',
    },
    {
      caption: 'Ahora, al cerrar la oferta, la consola dice «Oferta cerrada» y no cuenta más.',
      files: [f(CONSOLA, 'Quedan 59', 'Quedan 58', 'Oferta cerrada'), CON_DESTROY, O_HTML, APP_OFERTA, HTML_OFERTA],
      active: CONSOLA,
      highlight: [2],
      preview: SOLO_BOTON,
    },
  ],
};

// ---------- DestroyRef ----------
const DESTROYREF = oferta(['Component', 'DestroyRef', 'inject', 'signal'], '',
  '  segundos = signal(60);',
  '',
  '  constructor() {',
  '    const reloj = setInterval(() => {',
  '      this.segundos.update(s => s - 1);',
  "      console.log('Quedan ' + this.segundos());",
  '    }, 1000);',
  '',
  '    inject(DestroyRef).onDestroy(() => {',
  '      clearInterval(reloj);',
  "      console.log('Oferta cerrada');",
  '    });',
  '  }',
);
const TAKE = comp('oferta/oferta.ts', 'Oferta', 'app-oferta', ['Component', 'signal'], [
  '  segundos = signal(60);',
  '',
  '  constructor() {',
  '    interval(1000)',
  '      .pipe(takeUntilDestroyed())',
  '      .subscribe(() => {',
  '        this.segundos.update(s => s - 1);',
  "        console.log('Quedan ' + this.segundos());",
  '      });',
  '  }',
], [], ["import { takeUntilDestroyed } from '@angular/core/rxjs-interop';", "import { interval } from 'rxjs';"]);

export const A09_DESTROYREF: LiveCodeConfig = {
  title: 'DestroyRef: la limpieza junto a lo que se limpia',
  steps: [
    {
      caption: 'Sin ngOnInit ni ngOnDestroy: el reloj arranca en el constructor y se guarda en una constante.',
      files: [DESTROYREF, O_HTML],
      active: 'oferta/oferta.ts',
      highlight: [11, 12, 13, 14, 15],
      preview: '<p>Mantecada a 2000: quedan 58 segundos</p>',
    },
    {
      caption: 'inject(DestroyRef) entrega el aviso de destrucción del componente. onDestroy guarda lo que hay que hacer en ese momento.',
      files: [DESTROYREF, O_HTML],
      active: 'oferta/oferta.ts',
      highlight: [0, 17, 18, 19, 20],
      preview: '<p>Mantecada a 2000: quedan 58 segundos</p>',
    },
    {
      caption: 'Tu turno: cierra la oferta. La consola muestra «Oferta cerrada» y el conteo se detiene, igual que con ngOnDestroy.',
      files: [f(CONSOLA, 'Quedan 59', 'Quedan 58', 'Oferta cerrada'), DESTROYREF, O_HTML, APP_OFERTA, HTML_OFERTA],
      active: CONSOLA,
      highlight: [2],
      preview: VISTA_OFERTA,
      controls: [{ kind: 'boton', text: 'Cerrar oferta', op: 'poner', valor: 1 }],
    },
    {
      caption: 'Con RxJS hay un atajo: interval(1000) emite cada segundo y takeUntilDestroyed() corta la suscripción cuando el componente se destruye.',
      files: [TAKE, O_HTML],
      active: 'oferta/oferta.ts',
      highlight: [1, 2, 14, 15],
      preview: '<p>Mantecada a 2000: quedan 58 segundos</p>',
    },
  ],
};

// ---------- afterNextRender y afterEveryRender ----------
const AFTER = (cuerpo: string[]) => app(['afterEveryRender', 'afterNextRender', 'Component', 'ElementRef', 'signal', 'viewChild'], [],
  "  campo = viewChild.required<ElementRef<HTMLInputElement>>('campo');",
  '  panes = signal(0);',
  '',
  '  constructor() {',
  ...cuerpo,
  '  }',
);
const NEXT = ['    afterNextRender(() => {', '      this.campo().nativeElement.focus();', "      console.log('Primera vez dibujada');", '    });'];
const EVERY = ['', '    afterEveryRender(() => {', "      console.log('Dibujada otra vez');", '    });'];
const BUSCADOR = [{ kind: 'campo' as const, label: 'Buscador', placeholder: '¿Qué pan buscas?' }];
const AFTER_HTML = html('<input #campo placeholder="¿Qué pan buscas?" />', '<p>Panes: {{ panes() }}</p>', '<button (click)="panes.update(n => n + 1)">Agregar</button>');

export const A09_AFTER_RENDER: LiveCodeConfig = {
  title: 'afterNextRender y afterEveryRender: cuando la página ya está dibujada',
  steps: [
    {
      caption: 'Queremos el cursor en el buscador al abrir. Para eso el <input> ya debe existir en la página.',
      files: [AFTER([]), AFTER_HTML],
      active: 'app.html',
      highlight: [0],
      preview: '%controles%<p>Panes: 0</p><span class="cv-btn-falso">Agregar</span>',
      controls: BUSCADOR,
    },
    {
      caption: 'afterNextRender corre una vez, cuando Angular termina de dibujar el componente. Ahí ya se puede tocar el <input>.',
      files: [AFTER(NEXT), AFTER_HTML],
      active: 'app.ts',
      highlight: [13, 14, 15, 16],
      preview: '%controles%<p>Panes: 0</p><span class="cv-btn-falso">Agregar</span>',
      controls: BUSCADOR,
    },
    {
      caption: 'afterEveryRender corre después de cada dibujo: el primero y cada vez que algo cambia.',
      files: [AFTER([...NEXT, ...EVERY]), AFTER_HTML],
      active: 'app.ts',
      highlight: [18, 19, 20],
      preview: '%controles%<p>Panes: 0</p><span class="cv-btn-falso">Agregar</span>',
      controls: BUSCADOR,
    },
    {
      caption: 'Al abrir y tocar «Agregar» dos veces: un «Primera vez dibujada» y tres «Dibujada otra vez» (el inicial y uno por toque).',
      files: [f(CONSOLA, 'Primera vez dibujada', 'Dibujada otra vez', 'Dibujada otra vez', 'Dibujada otra vez'), AFTER([...NEXT, ...EVERY]), AFTER_HTML],
      active: CONSOLA,
      highlight: [0, 1, 2, 3],
      preview: '%controles%<p>Panes: 2</p><span class="cv-btn-falso">Agregar</span>',
      controls: BUSCADOR,
    },
  ],
};

// ---------- @defer ----------
const COMENTARIOS = comp('comentarios/comentarios.ts', 'Comentarios', 'app-comentarios', ['Component'], []);
const C_HTML = f('comentarios/comentarios.html', '<p>«El pan de bono más rico del barrio» (Ana)</p>', '<p>«Las mantecadas, siempre frescas» (Luis)</p>');
const VISTA_COMENTARIOS = '<p>«El pan de bono más rico del barrio» (Ana)</p><p>«Las mantecadas, siempre frescas» (Luis)</p>';
const APP_C = app(['Component'], ['Comentarios']);
const DEFER = ['<h1>Pan de bono</h1>', '@defer (on viewport) {', '  <app-comentarios />', '} @placeholder {', '  <p>Los comentarios aparecen al bajar</p>', '}'];
const BUILD_DEFER = f(TERMINAL,
  '$ ng build',
  'Initial chunk files | Names         |  Raw size | Estimated transfer size',
  'chunk-NTH4VPA5.js   | -             | 115.34 kB |                34.60 kB',
  'main-44TA4GZF.js    | main          |  90.06 kB |                22.87 kB',
  'styles-5INURTSO.css | styles        |   0 bytes |                 0 bytes',
  '',
  '                    | Initial total | 205.41 kB |                57.47 kB',
  '',
  'Lazy chunk files    | Names         |  Raw size | Estimated transfer size',
  'chunk-5KEDR553.js   | comentarios   | 415 bytes |               415 bytes',
);
const poner = (text: string, valor: number) => ({ kind: 'boton' as const, text, op: 'poner' as const, valor });

export const A09_DEFER: LiveCodeConfig = {
  title: '@defer: cargar una parte de la página después',
  steps: [
    {
      caption: 'Los comentarios están al final de la página. Así, su código se descarga al abrir, aunque nadie baje a verlos.',
      files: [COMENTARIOS, C_HTML, APP_C, html('<h1>Pan de bono</h1>', '<app-comentarios />')],
      active: 'app.html',
      highlight: [1],
      preview: '<h1>Pan de bono</h1>' + VISTA_COMENTARIOS,
    },
    {
      caption: '@defer (on viewport) los deja para cuando aparezcan en pantalla. @placeholder es lo que se ve mientras tanto.',
      files: [COMENTARIOS, C_HTML, APP_C, html(...DEFER)],
      active: 'app.html',
      highlight: [1, 2, 3, 4, 5],
      preview: `<h1>Pan de bono</h1><div class="%n!==0?cv-oculto%"><p>Los comentarios aparecen al bajar</p></div><div class="%n!==1?cv-oculto%">${VISTA_COMENTARIOS}</div>`,
    },
    {
      caption: 'Tu turno: «baja» hasta los comentarios. Al verse, Angular descarga su código y cambia el placeholder por el componente.',
      files: [COMENTARIOS, C_HTML, APP_C, html(...DEFER)],
      active: 'app.html',
      highlight: [1],
      preview: `<h1>Pan de bono</h1><div class="%n!==0?cv-oculto%"><p>Los comentarios aparecen al bajar</p></div><div class="%n!==1?cv-oculto%">${VISTA_COMENTARIOS}</div>`,
      controls: [poner('Arriba de la página', 0), poner('Bajar hasta los comentarios', 1)],
    },
    {
      caption: 'ng build lo confirma: comentarios ya no está en el código inicial; salió a un trozo aparte, un Lazy chunk.',
      files: [BUILD_DEFER, COMENTARIOS, C_HTML, APP_C, html(...DEFER)],
      active: TERMINAL,
      highlight: [8, 9],
      preview: '<h1>Pan de bono</h1><p>Los comentarios aparecen al bajar</p>',
    },
  ],
};

const APP_WHEN = app(['Component', 'signal'], ['Comentarios'], '  verComentarios = signal(false);');
const INTERACCION = ['@defer (on interaction) {', '  <app-comentarios />', '} @placeholder {', '  <button>Ver comentarios</button>', '}'];
const TIMER = ['@defer (on timer(2s)) {', '  <app-comentarios />', '} @placeholder {', '  <p>Espera 2 segundos…</p>', '}'];
const WHEN = ['<button (click)="verComentarios.set(true)">Mostrar comentarios</button>', '@defer (when verComentarios()) {', '  <app-comentarios />', '} @placeholder {', '  <p>Comentarios ocultos</p>', '}'];
const IDLE = ['@defer (on idle) {', '  <app-comentarios />', '} @placeholder {', '  <p>Cargando cuando el navegador descanse…</p>', '}'];

export const A09_DEFER_DISPARADORES: LiveCodeConfig = {
  title: 'Disparadores de @defer: cuándo se carga',
  steps: [
    {
      caption: 'on interaction: se carga cuando la persona toca el placeholder. Tu turno: toca «Ver comentarios».',
      files: [COMENTARIOS, C_HTML, APP_C, html(...INTERACCION)],
      active: 'app.html',
      highlight: [0, 3],
      preview: `<div class="%n!==1?cv-oculto%">${VISTA_COMENTARIOS}</div>`,
      controls: [poner('Ver comentarios', 1)],
    },
    {
      caption: 'on timer(2s): se carga solo, 2 segundos después de dibujarse el placeholder. También se escribe en milisegundos: timer(2000ms).',
      files: [COMENTARIOS, C_HTML, APP_C, html(...TIMER)],
      active: 'app.html',
      highlight: [0, 3],
      preview: `<div class="%n!==0?cv-oculto%"><p>Espera 2 segundos…</p></div><div class="%n!==1?cv-oculto%">${VISTA_COMENTARIOS}</div>`,
      controls: [poner('Esperar 2 segundos', 1)],
    },
    {
      caption: 'when: se carga cuando la condición se vuelve verdadera. Aquí, cuando un botón pone el signal en true.',
      files: [COMENTARIOS, C_HTML, APP_WHEN, html(...WHEN)],
      active: 'app.html',
      highlight: [0, 1, 4],
      preview: `<div class="%n!==0?cv-oculto%"><p>Comentarios ocultos</p></div><div class="%n!==1?cv-oculto%">${VISTA_COMENTARIOS}</div>`,
      controls: [poner('Mostrar comentarios', 1)],
    },
    {
      caption: 'on idle: se carga apenas el navegador queda desocupado, casi enseguida. Es el disparador que se usa si no escribes ninguno.',
      files: [COMENTARIOS, C_HTML, APP_C, html(...IDLE)],
      active: 'app.html',
      highlight: [0, 3],
      preview: VISTA_COMENTARIOS,
    },
  ],
};

const LOADING = ['@defer (on interaction) {', '  <app-comentarios />', '} @placeholder {', '  <button>Ver comentarios</button>', '} @loading (after 100ms; minimum 1s) {', '  <p>Cargando comentarios…</p>', '} @error {', '  <p>No se pudieron cargar los comentarios</p>', '}'];

export const A09_DEFER_LOADING: LiveCodeConfig = {
  title: '@placeholder, @loading y @error: lo que se ve antes, durante y si falla',
  steps: [
    {
      caption: '@placeholder se ve antes de que empiece la carga. Aquí es el botón que dispara la carga al tocarlo.',
      files: [COMENTARIOS, C_HTML, APP_C, html(...INTERACCION)],
      active: 'app.html',
      highlight: [2, 3, 4],
      preview: '<span class="cv-btn-falso">Ver comentarios</span>',
    },
    {
      caption: '@loading se ve mientras se descarga. after 100ms: no aparece si la carga dura menos. minimum 1s: si aparece, se queda al menos 1 segundo, para que no parpadee.',
      files: [COMENTARIOS, C_HTML, APP_C, html(...LOADING.slice(0, 6), '}')],
      active: 'app.html',
      highlight: [4, 5],
      preview: '<p>Cargando comentarios…</p>',
    },
    {
      caption: '@error se ve si la descarga falla, por ejemplo sin internet.',
      files: [COMENTARIOS, C_HTML, APP_C, html(...LOADING)],
      active: 'app.html',
      highlight: [6, 7],
      preview: '<p>No se pudieron cargar los comentarios</p>',
    },
    {
      caption: 'Tu turno: toca cada botón para ver los tres momentos de la carga.',
      files: [COMENTARIOS, C_HTML, APP_C, html(...LOADING)],
      active: 'app.html',
      highlight: [2, 4, 6],
      preview: `<div class="%n!==0?cv-oculto%"><span class="cv-btn-falso">Ver comentarios</span></div><div class="%n!==1?cv-oculto%"><p>Cargando comentarios…</p></div><div class="%n!==2?cv-oculto%">${VISTA_COMENTARIOS}</div><div class="%n!==3?cv-oculto%"><p>No se pudieron cargar los comentarios</p></div>`,
      controls: [poner('Antes', 0), poner('Descargando (red lenta)', 1), poner('Listo', 2), poner('Sin internet', 3)],
    },
  ],
};

// ---------- El error más común ----------
const SIN_PH = html('@defer (on viewport) {', '  <app-comentarios />', '}');
const ERR_PH = 'NG8019: Trigger with no target can only be placed on an @defer that has a @placeholder block';

export const A09_DEFER_SIN_PLACEHOLDER: LiveCodeConfig = {
  title: 'El error de usar on viewport sin @placeholder',
  steps: [
    {
      caption: 'Así funciona: on viewport carga los comentarios cuando el @placeholder aparece en pantalla. La página es corta, así que cargan enseguida.',
      files: [COMENTARIOS, APP_C, html('@defer (on viewport) {', '  <app-comentarios />', '} @placeholder {', '  <p>Comentarios</p>', '}')],
      active: 'app.html',
      highlight: [0, 1, 2, 3, 4],
      preview: VISTA_COMENTARIOS,
    },
    {
      caption: 'Se borró el bloque @placeholder (antes, líneas 3 a 5) para que la página quede más limpia. Ya no se construye.',
      files: [COMENTARIOS, APP_C, SIN_PH],
      active: 'app.html',
      highlight: [2],
      previewError: ERR_PH,
    },
    {
      caption: 'ng build falla con NG8019: on viewport vigila el placeholder para saber cuándo está en pantalla, y sin placeholder no hay nada que vigilar. Con on interaction pasa lo mismo.',
      files: [f(TERMINAL,
        '✘ [ERROR] Angular compilation emit failed. [plugin angular-compiler]',
        '  Error: defer on trigger with no target name must have a placeholder block',
        '',
        `✘ [ERROR] ${ERR_PH}`,
        '',
        '    src/app/app.html:1:8:',
        '      1 │ @defer (on viewport) {',
        '        ╵         ~~~~~~~~~~~',
      ), COMENTARIOS, APP_C, SIN_PH],
      active: TERMINAL,
      highlight: [3],
      previewError: ERR_PH,
    },
    {
      caption: 'Se arregla devolviendo el @placeholder, aunque sea pequeño. Los comentarios vuelven.',
      files: [COMENTARIOS, APP_C, html('@defer (on viewport) {', '  <app-comentarios />', '} @placeholder {', '  <p>Comentarios</p>', '}')],
      active: 'app.html',
      highlight: [2, 3],
      preview: VISTA_COMENTARIOS,
    },
  ],
};
