import { CONSOLA, LiveCodeConfig, LiveFile } from './codigo-vivo-model';

// Capítulo 31 de Angular: seguridad. Probado con Angular 22.3.2 (8 dic 2026) en Chromium con
// Playwright: {{ }} muestra el HTML como texto; [innerHTML] quita el onerror (queda <b> y un <img>
// sin onerror) y en modo desarrollo avisa «sanitizing HTML stripped some content»; un href
// javascript: queda como unsafe:javascript: con su aviso; bypassSecurityTrustHtml deja pasar el
// onerror y se ejecutó el alert; <iframe [src]> con un texto da NG0904; la CSP con nonce bloquea los
// estilos del componente sin ngCspNonce/CSP_NONCE (mensaje real de Chromium) y los deja con ellos;
// con Trusted Types (cabecera require-trusted-types-for) Angular funciona, pero innerHTML escrito a
// mano y bypassSecurityTrust… sin la política angular#unsafe-bypass fallan; y withXsrfConfiguration:
// la cabecera X-XSRF-TOKEN va en un POST al mismo sitio, no en GET ni a otro dominio.

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });
const app = (imports: string[], body: string[]) => f('app.ts',
  ...imports,
  '',
  '@Component({',
  "  selector: 'app-root',",
  "  templateUrl: './app.html',",
  '})',
  'export class App {',
  ...body,
  '}',
);
const CORE_SIGNAL = "import { Component, signal } from '@angular/core';";
const COMENTARIO = '  comentario = signal(\'<b>¡Buen producto!</b><img src="x" onerror="alert(1)">\');';
const ESCAPADO = '&lt;b&gt;¡Buen producto!&lt;/b&gt;&lt;img src="x" onerror="alert(1)"&gt;';

// Tema 1: XSS e interpolación.
export const A31_INTERPOLACION: LiveCodeConfig = {
  title: 'XSS: {{ }} muestra el texto, nunca lo ejecuta',
  steps: [
    {
      caption: 'Un comentario escrito por un cliente trae una etiqueta <img> con onerror: código que se ejecutaría al fallar la imagen. Eso es un ataque XSS.',
      files: [app([CORE_SIGNAL], [COMENTARIO])],
      active: 'app.ts',
      highlight: [7],
    },
    {
      caption: '{{ }} convierte < y > en texto. Se ven las etiquetas tal cual y no se ejecuta nada.',
      files: [app([CORE_SIGNAL], [COMENTARIO]), f('app.html', '<p>{{ comentario() }}</p>')],
      active: 'app.html',
      highlight: [0],
      preview: `<p>${ESCAPADO}</p>`,
    },
    {
      caption: 'Tu turno: escribe lo que quieras, incluso <script>. Aparece como texto, igual que con {{ }}.',
      files: [app([CORE_SIGNAL], ["  comentario = signal('');"]), f('app.html', '<input (input)="comentario.set($any($event.target).value)" />', '<p>{{ comentario() }}</p>')],
      active: 'app.html',
      highlight: [1],
      preview: '%controles%<p>%valor%</p>',
      controls: [{ kind: 'campo', label: 'Comentario', placeholder: '<b>hola</b>' }],
    },
  ],
};

// Tema 2: [innerHTML] y el sanitizador.
export const A31_INNERHTML: LiveCodeConfig = {
  title: '[innerHTML] y el sanitizador',
  steps: [
    {
      caption: '[innerHTML] sí trata el texto como HTML. Antes de ponerlo, el sanitizador de Angular quita lo peligroso.',
      files: [app([CORE_SIGNAL], [COMENTARIO]), f('app.html', '<p [innerHTML]="comentario()"></p>')],
      active: 'app.html',
      highlight: [0],
      preview: '<p><b>¡Buen producto!</b></p>',
    },
    {
      caption: 'Lo que quedó en la página (F12 → Elementos): la negrita y la imagen, pero sin el onerror.',
      files: [f('Elementos (F12)', '<p><b>¡Buen producto!</b><img src="x"></p>'), f('app.html', '<p [innerHTML]="comentario()"></p>')],
      active: 'Elementos (F12)',
      highlight: [0],
      preview: '<p><b>¡Buen producto!</b></p>',
    },
    {
      caption: 'Con ng serve (modo desarrollo) la consola avisa que quitó algo. En la versión de producción no sale el aviso, pero igual lo quita.',
      files: [f(CONSOLA, 'WARNING: sanitizing HTML stripped some content, see https://angular.dev/best-practices/security#preventing-cross-site-scripting-xss'), f('app.html', '<p [innerHTML]="comentario()"></p>')],
      active: CONSOLA,
      highlight: [0],
      preview: '<p><b>¡Buen producto!</b></p>',
    },
  ],
};

// Tema 3: URLs peligrosas.
const ENLACE_TS = (url: string) => app([CORE_SIGNAL], [`  enlace = signal('${url}');`]);
const ENLACE_HTML = f('app.html', '<a [href]="enlace()">Ver</a>');

export const A31_URL: LiveCodeConfig = {
  title: 'URLs peligrosas: unsafe:javascript:',
  steps: [
    {
      caption: 'Un enlace que llega de afuera. Las direcciones que empiezan con javascript: ejecutan código al tocarlas.',
      files: [ENLACE_TS('javascript:alert(1)'), ENLACE_HTML],
      active: 'app.ts',
      highlight: [7],
    },
    {
      caption: 'Angular le pone unsafe: adelante. El navegador ya no lo entiende como código: tocar «Ver» no hace nada.',
      files: [f('Elementos (F12)', '<a href="unsafe:javascript:alert(1)">Ver</a>'), ENLACE_HTML],
      active: 'Elementos (F12)',
      highlight: [0],
      preview: '<p><span class="cv-btn-falso">Ver</span></p>',
    },
    {
      caption: 'En modo desarrollo, la consola lo cuenta.',
      files: [f(CONSOLA, 'WARNING: sanitizing unsafe URL value javascript:alert(1) (see https://angular.dev/best-practices/security#preventing-cross-site-scripting-xss)'), ENLACE_HTML],
      active: CONSOLA,
      highlight: [0],
    },
    {
      caption: 'Las direcciones normales pasan sin cambios.',
      files: [ENLACE_TS('/productos/1'), ENLACE_HTML],
      active: 'app.ts',
      highlight: [7],
      preview: '<p><span class="cv-btn-falso">Ver</span> → /productos/1</p>',
    },
  ],
};

// Tema 4: DomSanitizer y bypassSecurityTrust…
const BYPASS = (dato: string) => app(
  ["import { Component, inject } from '@angular/core';", "import { DomSanitizer } from '@angular/platform-browser';"],
  ['  private sanitizer = inject(DomSanitizer);', `  confiado = this.sanitizer.bypassSecurityTrustHtml(${dato});`],
);

export const A31_BYPASS: LiveCodeConfig = {
  title: 'DomSanitizer.bypassSecurityTrustHtml: apagar la protección',
  steps: [
    {
      caption: 'DomSanitizer es el servicio que limpia. bypassSecurityTrustHtml le dice «no limpies esto, yo respondo».',
      files: [BYPASS("'<b>Oferta del día</b>'"), f('app.html', '<p [innerHTML]="confiado"></p>')],
      active: 'app.ts',
      highlight: [1, 8, 9],
      preview: '<p><b>Oferta del día</b></p>',
    },
    {
      caption: 'Si lo que confías trae código, se ejecuta. En la prueba, este onerror abrió la ventana de alerta.',
      files: [BYPASS('\'<img src="x" onerror="alert(\\\'peligro\\\')">\''), f('app.html', '<p [innerHTML]="confiado"></p>')],
      active: 'app.ts',
      highlight: [9],
      preview: '<p class="cv-peligro">Ventana del navegador: «peligro»</p>',
    },
    {
      caption: 'Regla: nunca le pases a bypassSecurityTrust… algo que escribió un usuario. Solo textos fijos que escribiste tú.',
      files: [BYPASS("'<b>Oferta del día</b>'")],
      active: 'app.ts',
      highlight: [9],
    },
  ],
};

// Tema 5: CSP con ngCspNonce y CSP_NONCE.
const CABECERA = f('Cabecera del servidor', "Content-Security-Policy: default-src 'self'; style-src 'self' 'nonce-espiga123'; script-src 'self'");
const INDEX = (nonce: boolean) => f('index.html', '<body>', nonce ? '  <app-root ngCspNonce="espiga123"></app-root>' : '  <app-root></app-root>', '</body>');
const INICIO = f('inicio.ts', '@Component({', "  selector: 'app-inicio',", "  styles: 'h1 { color: #8a4b08; }',", '  template: `<h1>Panadería La Espiga</h1>`,', '})', 'export class Inicio {}');
const CONFIG_NONCE = f('app.config.ts',
  "import { CSP_NONCE, ApplicationConfig } from '@angular/core';",
  '',
  'export const appConfig: ApplicationConfig = {',
  '  providers: [',
  "    { provide: CSP_NONCE, useValue: 'espiga123' },",
  '  ],',
  '};',
);

export const A31_CSP_NONCE: LiveCodeConfig = {
  title: 'Content Security Policy con ngCspNonce y CSP_NONCE',
  steps: [
    {
      caption: 'La CSP es una cabecera que manda el servidor: dice de dónde se aceptan scripts y estilos. Un nonce es una clave que solo conocen el servidor y la página.',
      files: [CABECERA, INICIO],
      active: 'Cabecera del servidor',
      highlight: [0],
    },
    {
      caption: 'Angular mete los estilos del componente en una etiqueta <style>. Sin la clave, el navegador la bloquea: el título sale negro.',
      files: [f(CONSOLA, "Applying inline style violates the following Content Security Policy directive 'style-src 'self' 'nonce-espiga123''. Either the 'unsafe-inline' keyword, a hash ('sha256-V1cZEBUd66omutrfVxuyBVEeuOWHZHdNdOsnsbJohvA='), or a nonce ('nonce-...') is required to enable inline execution. The action has been blocked."), INDEX(false), INICIO],
      active: CONSOLA,
      highlight: [0],
      preview: '<h1>Panadería La Espiga</h1><p>(en negro: el estilo fue bloqueado)</p>',
    },
    {
      caption: 'ngCspNonce en <app-root> le da la clave a Angular, que la pone en cada <style>. El título sale café.',
      files: [INDEX(true), INICIO, CABECERA],
      active: 'index.html',
      highlight: [1],
      preview: '<h1>Panadería La Espiga</h1><p>(en café: el estilo se aplicó)</p>',
    },
    {
      caption: 'La otra forma: el token CSP_NONCE en los providers. Sirve cuando la clave se conoce al arrancar la aplicación.',
      files: [CONFIG_NONCE, INICIO, CABECERA],
      active: 'app.config.ts',
      highlight: [0, 4],
      preview: '<h1>Panadería La Espiga</h1><p>(en café: el estilo se aplicó)</p>',
    },
  ],
};

// Tema 6: Trusted Types.
const TT = (extra: string) => f('Cabecera del servidor', `Content-Security-Policy: require-trusted-types-for 'script'; trusted-types angular angular#bundler${extra}`);
const CAJA = f('caja.ts',
  '@Component({',
  "  selector: 'app-caja',",
  '  template: `<button (click)="pintar()">Pintar</button><div #caja></div>`,',
  '})',
  'export class Caja {',
  "  caja = viewChild.required<ElementRef<HTMLDivElement>>('caja');",
  '',
  '  pintar() {',
  "    this.caja().nativeElement.innerHTML = '<b>Pan de bono</b>';",
  '  }',
  '}',
);

export const A31_TRUSTED_TYPES: LiveCodeConfig = {
  title: 'Trusted Types: solo HTML que pasó por una política',
  steps: [
    {
      caption: 'Trusted Types se activa con una cabecera: el navegador rechaza HTML que no venga de una política permitida. Angular trae las suyas: angular y angular#bundler.',
      files: [TT('')],
      active: 'Cabecera del servidor',
      highlight: [0],
    },
    {
      caption: 'La tienda funciona igual: rutas, [innerHTML] y carga de páginas pasan por la política angular.',
      files: [TT(''), f('app.html', '<p [innerHTML]="comentario()"></p>')],
      active: 'app.html',
      preview: '<p><b>¡Buen producto!</b></p>',
    },
    {
      caption: 'Pero escribir innerHTML a mano, sin pasar por Angular, se bloquea al tocar «Pintar».',
      files: [f(CONSOLA, "This document requires 'TrustedHTML' assignment. The action has been blocked.", "ERROR TypeError: Failed to set the 'innerHTML' property on 'Element': This document requires 'TrustedHTML' assignment."), CAJA],
      active: CONSOLA,
      highlight: [0, 1],
      preview: '<span class="cv-btn-falso">Pintar</span><p>(la caja sigue vacía)</p>',
    },
    {
      caption: 'bypassSecurityTrust… usa otra política, angular#unsafe-bypass. Si la cabecera no la nombra, también se bloquea.',
      files: [f(CONSOLA, "Creating a TrustedTypePolicy named 'angular#unsafe-bypass' violates the following Content Security policy directive: \"trusted-types angular angular#bundler\". The action has been blocked."), TT('')],
      active: CONSOLA,
      highlight: [0],
    },
    {
      caption: 'Agregarla a la cabecera es una decisión consciente: dice «esta aplicación usa bypass». Mejor si no hace falta.',
      files: [TT(' angular#unsafe-bypass')],
      active: 'Cabecera del servidor',
      highlight: [0],
    },
  ],
};

// Tema 7: XSRF.
const CONFIG_XSRF = f('app.config.ts',
  "import { provideHttpClient, withFetch, withXsrfConfiguration } from '@angular/common/http';",
  '',
  'export const appConfig: ApplicationConfig = {',
  '  providers: [',
  '    provideHttpClient(',
  '      withFetch(),',
  "      withXsrfConfiguration({ cookieName: 'XSRF-TOKEN', headerName: 'X-XSRF-TOKEN' }),",
  '    ),',
  '  ],',
  '};',
);
const PEDIDO = f('pedido.ts',
  'export class Pedido {',
  '  private http = inject(HttpClient);',
  '',
  '  enviar() {',
  "    this.http.post('/api/pedidos', { producto: 'Pan de bono' }).subscribe();",
  '  }',
  '}',
);

export const A31_XSRF: LiveCodeConfig = {
  title: 'CSRF/XSRF: la cabecera que prueba que el pedido salió de tu página',
  steps: [
    {
      caption: 'Tu servidor guarda una cookie XSRF-TOKEN. HttpClient la lee y la copia en la cabecera X-XSRF-TOKEN. Otra página no puede leer tu cookie, así que no puede copiarla.',
      files: [CONFIG_XSRF, PEDIDO],
      active: 'app.config.ts',
      highlight: [6],
    },
    {
      caption: 'Un POST a tu propio servidor lleva la cabecera (lo que se vio en la prueba).',
      files: [f('Red (F12)', 'POST /api/pedidos', 'X-XSRF-TOKEN: abc123'), PEDIDO],
      active: 'Red (F12)',
      highlight: [1],
    },
    {
      caption: 'Un GET no la lleva: leer no cambia nada. Tampoco va a otro dominio, para no regalar tu clave.',
      files: [f('Red (F12)', 'POST /api/pedidos', 'X-XSRF-TOKEN: abc123', '', 'GET /api/pedidos', '(sin X-XSRF-TOKEN)', '', 'POST https://api.ejemplo.co/pedidos', '(sin X-XSRF-TOKEN)')],
      active: 'Red (F12)',
      highlight: [3, 4, 6, 7],
    },
  ],
};

// Tema 8: el error más común: NG0904.
const MAPA = (bien: boolean) => app(
  bien ? ["import { Component, inject } from '@angular/core';", "import { DomSanitizer } from '@angular/platform-browser';"] : [CORE_SIGNAL],
  bien
    ? ['  private sanitizer = inject(DomSanitizer);', "  mapa = this.sanitizer.bypassSecurityTrustResourceUrl('https://www.openstreetmap.org/export/embed.html');"]
    : ["  mapa = signal('https://www.openstreetmap.org/export/embed.html');"],
);
const MAPA_HTML = f('app.html', '<iframe [src]="mapa()" title="Mapa de la panadería"></iframe>');

export const A31_NG0904: LiveCodeConfig = {
  title: 'El error más común: NG0904 en un iframe',
  steps: [
    {
      caption: 'Un <iframe> carga otra página entera dentro de la tuya. Su [src] es una «URL de recurso»: Angular no la limpia, la rechaza.',
      files: [MAPA(false), MAPA_HTML],
      active: 'app.html',
      highlight: [0],
    },
    {
      caption: 'La consola muestra el error y el mapa no aparece.',
      files: [f(CONSOLA, 'ERROR RuntimeError: NG0904: unsafe value used in a resource URL context (see https://angular.dev/best-practices/security#preventing-cross-site-scripting-xss). Find more at https://v22.angular.dev/errors/NG0904'), MAPA_HTML],
      active: CONSOLA,
      highlight: [0],
      previewError: 'NG0904: unsafe value used in a resource URL context',
    },
    {
      caption: 'Para una dirección fija que escribiste tú, bypassSecurityTrustResourceUrl la marca como confiable. En el HTML va [src]="mapa", sin paréntesis.',
      files: [MAPA(true), f('app.html', '<iframe [src]="mapa" title="Mapa de la panadería"></iframe>')],
      active: 'app.ts',
      highlight: [8, 9],
      preview: '<p>[ mapa de la panadería ]</p>',
    },
    {
      caption: 'Nunca armes esa dirección con algo que escribió el usuario: sería abrirle la puerta a cualquier página.',
      files: [MAPA(true)],
      active: 'app.ts',
      highlight: [9],
    },
  ],
};
