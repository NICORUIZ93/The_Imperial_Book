import { CONSOLA, LiveCodeConfig, LiveFile } from './codigo-vivo-model';

// Capítulo 31 de Angular: seguridad. Probado con Angular 22.3.2 (8 dic 2026) con ng build
// --configuration development y Chromium (Playwright): {{ }} muestra el HTML como texto; [innerHTML]
// quita el onerror (queda <b> y un <img> sin onerror) y avisa «sanitizing HTML stripped some content»;
// un href javascript: queda como unsafe:javascript: con su aviso; bypassSecurityTrustHtml deja pasar
// el onerror y se abrió la alerta «peligro»; <iframe [src]> con un signal da NG0904 y con
// bypassSecurityTrustResourceUrl carga /mapa.html; la CSP con nonce bloquea los estilos del
// componente sin ngCspNonce/CSP_NONCE (mensaje real de Chromium) y los deja con ellos; con Trusted
// Types (cabecera require-trusted-types-for) [innerHTML] funciona, pero innerHTML escrito a mano y
// bypassSecurityTrust… sin la política angular#unsafe-bypass fallan; y withXsrfConfiguration: la
// cabecera X-XSRF-TOKEN va en un POST al mismo sitio, no en GET ni a otro dominio.

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });
const app = (imports: string[], body: string[], extra: string[] = []) => f('app.ts',
  ...imports,
  '',
  '@Component({',
  "  selector: 'app-root',",
  "  templateUrl: './app.html',",
  ...extra,
  '})',
  'export class App {',
  ...body,
  '}',
);
const CORE_SIGNAL = "import { Component, signal } from '@angular/core';";
const COMENTARIO = '  comentario = signal(\'<b>¡Buen producto!</b><img src="x" onerror="alert(1)">\');';
const ESCAPADO = '&lt;b&gt;¡Buen producto!&lt;/b&gt;&lt;img src="x" onerror="alert(1)"&gt;';
const AVISO_HTML = 'WARNING: sanitizing HTML stripped some content, see https://angular.dev/best-practices/security#preventing-cross-site-scripting-xss';

// Tema 1: XSS e interpolación.
export const A31_INTERPOLACION: LiveCodeConfig = {
  title: 'XSS: {{ }} muestra el texto, nunca lo ejecuta',
  steps: [
    {
      caption: 'Un comentario normal, mostrado con {{ }}: se ve tal cual.',
      files: [app([CORE_SIGNAL], ["  comentario = signal('¡Buen producto!');"]), f('app.html', '<p>{{ comentario() }}</p>')],
      active: 'app.ts',
      highlight: [7],
      preview: '<p>¡Buen producto!</p>',
    },
    {
      caption: 'Línea 8: el comentario ahora trae <b> y un <img> con onerror. La página muestra las etiquetas como texto y no sale ninguna alerta.',
      files: [app([CORE_SIGNAL], [COMENTARIO]), f('app.html', '<p>{{ comentario() }}</p>')],
      active: 'app.ts',
      highlight: [7],
      preview: `<p>${ESCAPADO}</p>`,
    },
    {
      caption: 'Tu turno: el comentario empieza vacío y lo escribes en el campo. Escribe <b>hola</b>: aparece como texto.',
      files: [app([CORE_SIGNAL], ["  comentario = signal('');"]), f('app.html', '<input (input)="comentario.set($any($event.target).value)" />', '<p>Tu comentario: {{ comentario() }}</p>')],
      active: 'app.html',
      highlight: [0],
      preview: '%controles%<p>Tu comentario: %valor%</p>',
      controls: [{ kind: 'campo', label: 'Comentario', placeholder: '<b>hola</b>' }],
    },
  ],
};

// Tema 2: [innerHTML] y el sanitizador.
export const A31_INNERHTML: LiveCodeConfig = {
  title: '[innerHTML] y el sanitizador',
  steps: [
    {
      caption: 'El comentario con trampa, mostrado con {{ }}: se ven las etiquetas como texto.',
      files: [app([CORE_SIGNAL], [COMENTARIO]), f('app.html', '<p>{{ comentario() }}</p>')],
      active: 'app.html',
      highlight: [0],
      preview: `<p>${ESCAPADO}</p>`,
    },
    {
      caption: 'Línea 1: {{ }} cambia por [innerHTML]. Ahora «¡Buen producto!» sale en negrita, y tampoco sale alerta.',
      files: [app([CORE_SIGNAL], [COMENTARIO]), f('app.html', '<p [innerHTML]="comentario()"></p>')],
      active: 'app.html',
      highlight: [0],
      preview: '<p><b>¡Buen producto!</b></p>',
    },
    {
      caption: 'Pestaña Elementos (F12): quedaron la negrita y la imagen, pero el sanitizador le quitó el onerror.',
      files: [app([CORE_SIGNAL], [COMENTARIO]), f('app.html', '<p [innerHTML]="comentario()"></p>'), f('Elementos (F12)', '<p><b>¡Buen producto!</b><img src="x"></p>')],
      active: 'Elementos (F12)',
      highlight: [0],
      preview: '<p><b>¡Buen producto!</b></p>',
    },
    {
      caption: 'Pestaña Consola (F12), en modo desarrollo: Angular avisa que quitó algo. En producción no avisa, pero limpia igual.',
      files: [app([CORE_SIGNAL], [COMENTARIO]), f('app.html', '<p [innerHTML]="comentario()"></p>'), f(CONSOLA, AVISO_HTML)],
      active: CONSOLA,
      highlight: [0],
      preview: '<p><b>¡Buen producto!</b></p>',
    },
  ],
};

// Tema 3: URLs peligrosas.
const ENLACE_TS = (url: string) => app([CORE_SIGNAL], [`  enlace = signal('${url}');`]);
const ENLACE_HTML = f('app.html', '<a [href]="enlace()">Ver la oferta</a>');

export const A31_URL: LiveCodeConfig = {
  title: 'URLs peligrosas: unsafe:javascript:',
  steps: [
    {
      caption: 'Un enlace a una dirección normal: el href queda igual.',
      files: [ENLACE_TS('/productos'), ENLACE_HTML],
      active: 'app.ts',
      highlight: [7],
      preview: '<p><a>Ver la oferta</a></p><p><small>href="/productos"</small></p>',
    },
    {
      caption: 'Línea 8: la dirección ahora empieza con javascript:. Angular le antepone unsafe: y tocar el enlace no ejecuta nada.',
      files: [ENLACE_TS('javascript:alert(1)'), ENLACE_HTML],
      active: 'app.ts',
      highlight: [7],
      preview: '<p><a>Ver la oferta</a></p><p><small>href="unsafe:javascript:alert(1)"</small></p>',
    },
    {
      caption: 'Pestaña Consola (F12), en modo desarrollo: Angular cuenta qué dirección cambió.',
      files: [ENLACE_TS('javascript:alert(1)'), ENLACE_HTML, f(CONSOLA, 'WARNING: sanitizing unsafe URL value javascript:alert(1) (see https://angular.dev/best-practices/security#preventing-cross-site-scripting-xss)')],
      active: CONSOLA,
      highlight: [0],
      preview: '<p><a>Ver la oferta</a></p><p><small>href="unsafe:javascript:alert(1)"</small></p>',
    },
  ],
};

// Tema 4: DomSanitizer y bypassSecurityTrust…
const BYPASS = (dato: string) => app(
  ["import { Component, inject } from '@angular/core';", "import { DomSanitizer } from '@angular/platform-browser';"],
  ['  private sanitizer = inject(DomSanitizer);', `  oferta = this.sanitizer.bypassSecurityTrustHtml(${dato});`],
);
const OFERTA_HTML = f('app.html', '<p [innerHTML]="oferta"></p>');

export const A31_BYPASS: LiveCodeConfig = {
  title: 'DomSanitizer.bypassSecurityTrustHtml: apagar la protección',
  steps: [
    {
      caption: 'bypassSecurityTrustHtml le dice a Angular «no limpies esto». Con un texto fijo que escribiste tú, se ve la oferta en negrita.',
      files: [BYPASS("'<b>Oferta del día:</b> 3 almojábanas por 6000'"), OFERTA_HTML],
      active: 'app.ts',
      highlight: [8, 9],
      preview: '<p><b>Oferta del día:</b> 3 almojábanas por 6000</p>',
    },
    {
      caption: 'Línea 10: el texto ahora trae un onerror. Nadie lo limpia: en la prueba se abrió la ventana «peligro».',
      files: [BYPASS('\'<b>Oferta del día</b><img src="x" onerror="alert(\\\'peligro\\\')">\''), OFERTA_HTML],
      active: 'app.ts',
      highlight: [9],
      preview: '<p><b>Oferta del día</b></p><p class="cv-peligro">Ventana del navegador: «peligro»</p>',
    },
  ],
};

// Tema 5: CSP con ngCspNonce y CSP_NONCE.
const CABECERA = f('Cabecera del servidor', "Content-Security-Policy: default-src 'self'; style-src 'self' 'nonce-espiga123'; script-src 'self'");
const INDEX = (nonce: boolean) => f('index.html', '<body>', nonce ? '  <app-root ngCspNonce="espiga123"></app-root>' : '  <app-root></app-root>', '</body>');
const TITULO_TS = app(["import { Component } from '@angular/core';"], [], ["  styles: 'h1 { color: #8a4b08; }',"]);
const CONFIG_NONCE = f('app.config.ts',
  "import { ApplicationConfig, CSP_NONCE, provideBrowserGlobalErrorListeners } from '@angular/core';",
  "import { provideRouter } from '@angular/router';",
  "import { routes } from './app.routes';",
  '',
  'export const appConfig: ApplicationConfig = {',
  '  providers: [',
  '    provideBrowserGlobalErrorListeners(),',
  '    provideRouter(routes),',
  "    { provide: CSP_NONCE, useValue: 'espiga123' },",
  '  ],',
  '};',
);
const CAFE = '<h1>Panadería La Espiga</h1><p><small>(el título sale en café)</small></p>';

export const A31_CSP_NONCE: LiveCodeConfig = {
  title: 'Content Security Policy con ngCspNonce y CSP_NONCE',
  steps: [
    {
      caption: 'Sin CSP: el título toma el color café de styles.',
      files: [TITULO_TS, f('app.html', '<h1>Panadería La Espiga</h1>'), INDEX(false)],
      active: 'app.ts',
      highlight: [5],
      preview: CAFE,
    },
    {
      caption: 'El servidor ahora envía una CSP que solo acepta estilos con la clave espiga123. El <style> de Angular no la tiene: el título sale negro.',
      files: [TITULO_TS, INDEX(false), CABECERA, f(CONSOLA, "Applying inline style violates the following Content Security Policy directive 'style-src 'self' 'nonce-espiga123''. Either the 'unsafe-inline' keyword, a hash ('sha256-21yWGU+nsvxI4hsoZhLG57cb/LLBp1z5anODUK3wUXY='), or a nonce ('nonce-...') is required to enable inline execution. The action has been blocked.")],
      active: CONSOLA,
      highlight: [0],
      preview: '<h1>Panadería La Espiga</h1><p><small>(el título sale en negro)</small></p>',
    },
    {
      caption: 'index.html, línea 2: <app-root> recibe ngCspNonce="espiga123". Angular pone la clave en su <style> y el título vuelve a salir café.',
      files: [TITULO_TS, INDEX(true), CABECERA],
      active: 'index.html',
      highlight: [1],
      preview: CAFE,
    },
    {
      caption: 'La otra forma: index.html vuelve a <app-root> sin atributo y la clave va en app.config.ts, línea 9, con CSP_NONCE. También sale café.',
      files: [TITULO_TS, INDEX(false), CONFIG_NONCE, CABECERA],
      active: 'app.config.ts',
      highlight: [0, 8],
      preview: CAFE,
    },
  ],
};

// Tema 6: Trusted Types.
const TT = (extra: string) => f('Cabecera del servidor', `Content-Security-Policy: require-trusted-types-for 'script'; trusted-types angular angular#bundler${extra}`);
const CAJA_TS = app(
  ["import { Component, ElementRef, viewChild } from '@angular/core';"],
  [
    "  caja = viewChild.required<ElementRef<HTMLDivElement>>('caja');",
    '',
    '  pintar() {',
    "    this.caja().nativeElement.innerHTML = '<b>Pan de bono</b>';",
    '  }',
  ],
);
const CAJA_HTML = f('app.html', '<button (click)="pintar()">Pintar</button>', '<div #caja></div>');

export const A31_TRUSTED_TYPES: LiveCodeConfig = {
  title: 'Trusted Types: solo HTML que pasó por una política',
  steps: [
    {
      caption: 'Sin cabecera: el botón escribe HTML a mano en la caja. Toca «Pintar».',
      files: [CAJA_TS, CAJA_HTML],
      active: 'app.ts',
      highlight: [10],
      preview: '%controles%<div class="%n!==1?cv-oculto%"><b>Pan de bono</b></div>',
      controls: [{ kind: 'boton', text: 'Pintar', op: 'poner', valor: 1 }],
    },
    {
      caption: 'El servidor ahora envía la cabecera de Trusted Types. Al tocar «Pintar», el navegador rechaza el texto y la caja queda vacía.',
      files: [CAJA_TS, CAJA_HTML, TT(''), f(CONSOLA, "This document requires 'TrustedHTML' assignment. The action has been blocked.", "ERROR TypeError: Failed to set the 'innerHTML' property on 'Element': This document requires 'TrustedHTML' assignment.")],
      active: CONSOLA,
      highlight: [0, 1],
      preview: '<span class="cv-btn-falso">Pintar</span><p><small>(la caja sigue vacía)</small></p>',
    },
    {
      caption: 'Con la misma cabecera, [innerHTML] sí funciona: Angular lo pasa por su política angular.',
      files: [app([CORE_SIGNAL], [COMENTARIO]), f('app.html', '<p [innerHTML]="comentario()"></p>'), TT('')],
      active: 'app.html',
      highlight: [0],
      preview: '<p><b>¡Buen producto!</b></p>',
    },
    {
      caption: 'bypassSecurityTrustHtml usa otra política, angular#unsafe-bypass. La cabecera no la nombra: se bloquea y el párrafo queda vacío.',
      files: [BYPASS("'<b>Oferta del día:</b> 3 almojábanas por 6000'"), OFERTA_HTML, TT(''), f(CONSOLA, "Creating a TrustedTypePolicy named 'angular#unsafe-bypass' violates the following Content Security policy directive: \"trusted-types angular angular#bundler\". The action has been blocked.")],
      active: CONSOLA,
      highlight: [0],
      preview: '<p><small>(párrafo vacío)</small></p>',
    },
    {
      caption: 'La cabecera agrega angular#unsafe-bypass: la oferta vuelve a verse. Es aceptar a conciencia el riesgo del tema 4.',
      files: [BYPASS("'<b>Oferta del día:</b> 3 almojábanas por 6000'"), OFERTA_HTML, TT(' angular#unsafe-bypass')],
      active: 'Cabecera del servidor',
      highlight: [0],
      preview: '<p><b>Oferta del día:</b> 3 almojábanas por 6000</p>',
    },
  ],
};

// Tema 7: XSRF.
const CONFIG_XSRF = f('app.config.ts',
  "import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';",
  "import { provideHttpClient, withFetch, withXsrfConfiguration } from '@angular/common/http';",
  "import { provideRouter } from '@angular/router';",
  "import { routes } from './app.routes';",
  '',
  'export const appConfig: ApplicationConfig = {',
  '  providers: [',
  '    provideBrowserGlobalErrorListeners(),',
  '    provideRouter(routes),',
  '    provideHttpClient(',
  '      withFetch(),',
  "      withXsrfConfiguration({ cookieName: 'XSRF-TOKEN', headerName: 'X-XSRF-TOKEN' }),",
  '    ),',
  '  ],',
  '};',
);
const PEDIDO_TS = app(
  ["import { Component, inject, signal } from '@angular/core';", "import { HttpClient } from '@angular/common/http';"],
  [
    '  private http = inject(HttpClient);',
    "  estado = signal('Sin enviar');",
    '',
    '  enviar() {',
    "    this.http.post('/api/pedidos', { producto: 'Pan de bono' })",
    "      .subscribe(() => this.estado.set('Pedido enviado'));",
    '  }',
  ],
);
const PEDIDO_HTML = f('app.html', '<button (click)="enviar()">Enviar pedido</button>', '<p>{{ estado() }}</p>');

export const A31_XSRF: LiveCodeConfig = {
  title: 'CSRF/XSRF: la cabecera que prueba que el pedido salió de tu página',
  steps: [
    {
      caption: 'Un botón que envía un pedido con HttpClient (POST). Tócalo.',
      files: [PEDIDO_TS, PEDIDO_HTML, CONFIG_XSRF],
      active: 'app.ts',
      highlight: [12, 13],
      preview: '%controles%<p><span class="%n!==0?cv-oculto%">Sin enviar</span><span class="%n!==1?cv-oculto%">Pedido enviado</span></p>',
      controls: [{ kind: 'boton', text: 'Enviar pedido', op: 'poner', valor: 1 }],
    },
    {
      caption: 'app.config.ts, línea 12: withXsrfConfiguration dice de qué cookie leer la clave y en qué cabecera copiarla.',
      files: [PEDIDO_TS, PEDIDO_HTML, CONFIG_XSRF],
      active: 'app.config.ts',
      highlight: [11],
      preview: '<span class="cv-btn-falso">Enviar pedido</span><p>Pedido enviado</p>',
    },
    {
      caption: 'Pestaña Red (F12): con la cookie XSRF-TOKEN=abc123, el POST llevó X-XSRF-TOKEN: abc123. Un GET o un POST a otro dominio, no.',
      files: [PEDIDO_TS, CONFIG_XSRF, f('Red (F12)', 'POST /api/pedidos', '  X-XSRF-TOKEN: abc123', '', 'GET /api/pedidos', '  (sin X-XSRF-TOKEN)', '', 'POST https://api.ejemplo.co/pedidos', '  (sin X-XSRF-TOKEN)')],
      active: 'Red (F12)',
      highlight: [1],
      preview: '<span class="cv-btn-falso">Enviar pedido</span><p>Pedido enviado</p>',
    },
  ],
};

// Tema 8: el error más común: NG0904.
const MAPA = (bien: boolean) => app(
  bien ? ["import { Component, inject } from '@angular/core';", "import { DomSanitizer } from '@angular/platform-browser';"] : [CORE_SIGNAL],
  bien
    ? ['  private sanitizer = inject(DomSanitizer);', "  mapa = this.sanitizer.bypassSecurityTrustResourceUrl('/mapa.html');"]
    : ["  mapa = signal('/mapa.html');"],
);
const MAPA_HTML = (signal: boolean) => f('app.html', '<h1>Dónde estamos</h1>', `<iframe [src]="${signal ? 'mapa()' : 'mapa'}" title="Mapa de la panadería"></iframe>`);

export const A31_NG0904: LiveCodeConfig = {
  title: 'El error más común: NG0904 en un iframe',
  steps: [
    {
      caption: 'Un <iframe> cuyo [src] sale de un signal. La página se arma, pero el recuadro del mapa queda vacío.',
      files: [MAPA(false), MAPA_HTML(true)],
      active: 'app.html',
      highlight: [1],
      preview: '<h1>Dónde estamos</h1><p class="cv-peligro">(recuadro vacío)</p>',
    },
    {
      caption: 'Pestaña Consola (F12): NG0904. Angular no limpia una URL de recurso: la rechaza.',
      files: [MAPA(false), MAPA_HTML(true), f(CONSOLA, 'ERROR RuntimeError: NG0904: unsafe value used in a resource URL context (see https://angular.dev/best-practices/security#preventing-cross-site-scripting-xss). Find more at https://v22.angular.dev/errors/NG0904')],
      active: CONSOLA,
      highlight: [0],
      preview: '<h1>Dónde estamos</h1><p class="cv-peligro">(recuadro vacío)</p>',
    },
    {
      caption: 'Líneas 9 y 10: bypassSecurityTrustResourceUrl marca la dirección fija como confiable. El iframe carga mapa.html.',
      files: [MAPA(true), MAPA_HTML(false)],
      active: 'app.ts',
      highlight: [1, 8, 9],
      preview: '<h1>Dónde estamos</h1><p>Panadería La Espiga · Carrera 7 # 45-10, Bogotá</p>',
    },
    {
      caption: 'app.html, línea 2: [src]="mapa" va sin paréntesis, porque mapa ya no es un signal.',
      files: [MAPA(true), MAPA_HTML(false)],
      active: 'app.html',
      highlight: [1],
      preview: '<h1>Dónde estamos</h1><p>Panadería La Espiga · Carrera 7 # 45-10, Bogotá</p>',
    },
  ],
};
