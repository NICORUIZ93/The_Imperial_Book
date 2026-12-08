import { LiveCodeConfig, LiveFile, TERMINAL } from './codigo-vivo-model';

// Capítulo 19 de Angular: lazy loading y guards. Probado el 8 dic 2026 con Angular CLI 22.3.0
// (Angular 22.3.2), salida real de ng build y páginas recorridas con Playwright (peticiones de
// los chunks incluidas): loadComponent, loadChildren con cuenta.routes.ts, los Lazy chunk
// files, CanActivateFn que redirige con createUrlTree (el chunk de cuenta se descarga aunque el
// guard diga que no), CanDeactivateFn con confirm(), CanMatchFn (si dice que no, ni se descarga
// el chunk y sigue con '**'), ResolveFn con HttpClient contra la API de práctica (la dirección
// cambia cuando llegan los datos), ng g guard (su pregunta) y ng g resolver, y el error de
// importar arriba la página perezosa (el chunk queda de 64 bytes, sin aviso).

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });
const marca = (file: LiveFile, ...textos: string[]): number[] =>
  file.code.split('\n').flatMap((l, i) => (textos.some(t => l.includes(t)) ? [i] : []));
const ir = (text: string, valor: number) => ({ kind: 'boton' as const, text, op: 'poner' as const, valor });

const I_ROUTES = "import { Routes } from '@angular/router';";
const I_INICIO = "import { Inicio } from './inicio/inicio';";
const R_INICIO = "  { path: '', component: Inicio },";
const LAZY_PRODUCTOS = "  { path: 'productos', loadComponent: () => import('./productos/productos').then(m => m.Productos) },";
const LAZY_CUENTA = [
  '  {',
  "    path: 'cuenta',",
  "    loadChildren: () => import('./cuenta/cuenta.routes').then(m => m.CUENTA_ROUTES),",
  '  },',
];
const rutas = (imports: string[], ...lineas: string[]) => f('app.routes.ts', I_ROUTES, ...imports, '', 'export const routes: Routes = [', ...lineas, '];');

const EAGER = rutas([I_INICIO, "import { Productos } from './productos/productos';"], R_INICIO, "  { path: 'productos', component: Productos },");
const LAZY1 = rutas([I_INICIO], R_INICIO, LAZY_PRODUCTOS);
const LAZY2 = rutas([I_INICIO], R_INICIO, LAZY_PRODUCTOS, ...LAZY_CUENTA);
const CUENTA_ROUTES = f('cuenta/cuenta.routes.ts',
  I_ROUTES,
  "import { Pedidos } from '../pedidos/pedidos';",
  "import { Datos } from '../datos/datos';",
  '',
  'export const CUENTA_ROUTES: Routes = [',
  "  { path: '', component: Pedidos },",
  "  { path: 'datos', component: Datos },",
  '];',
);

const BUILD_EAGER = f(TERMINAL, '$ ng build', 'Initial chunk files | Names         |  Raw size | Estimated transfer size', 'main-KAC7F4WC.js    | main          | 217.75 kB |                59.61 kB', 'styles-5INURTSO.css | styles        |   0 bytes |                 0 bytes', '                    | Initial total | 217.75 kB |                59.61 kB');
const BUILD_LAZY1 = f(TERMINAL, '$ ng build', 'Initial chunk files | Names         |  Raw size | Estimated transfer size', 'chunk-5OCTGEHJ.js   | -             | 215.91 kB |                59.09 kB', 'main-IAYXKXZD.js    | main          |   1.36 kB |               626 bytes', 'styles-5INURTSO.css | styles        |   0 bytes |                 0 bytes', '                    | Initial total | 217.28 kB |                59.72 kB', '', 'Lazy chunk files    | Names         |  Raw size | Estimated transfer size', 'chunk-6QUHDEE5.js   | productos     | 965 bytes |               965 bytes');
const BUILD_LAZY2 = f(TERMINAL, '$ ng build', 'Initial chunk files | Names         |  Raw size | Estimated transfer size', 'chunk-LXM7C2O6.js   | -             | 120.54 kB |                36.34 kB', 'chunk-RXMVQOXF.js   | -             |  96.57 kB |                24.35 kB', 'main-RTKRXWDQ.js    | main          |   1.49 kB |               662 bytes', 'styles-5INURTSO.css | styles        |   0 bytes |                 0 bytes', '                    | Initial total | 218.60 kB |                61.35 kB', '', 'Lazy chunk files    | Names         |  Raw size | Estimated transfer size', 'chunk-FBJ7NRYK.js   | productos     |   1.01 kB |                 1.01 kB', 'chunk-RF2JNZL7.js   | cuenta-routes | 593 bytes |               593 bytes');

export const A19_LOAD_COMPONENT: LiveCodeConfig = {
  title: 'loadComponent: una página que se descarga al visitarla',
  steps: [
    {
      caption: 'Con component, el código de Productos viaja en main.js: se descarga al abrir la tienda, aunque nadie entre a /productos.',
      files: [EAGER],
      active: 'app.routes.ts',
      highlight: marca(EAGER, 'Productos'),
    },
    {
      caption: 'Con loadComponent, una función con import() dice dónde buscarlo. El import de arriba se quita.',
      files: [LAZY1],
      active: 'app.routes.ts',
      highlight: marca(LAZY1, 'loadComponent'),
    },
    {
      caption: 'import() devuelve una promesa con todo lo que exporta el archivo; .then(m => m.Productos) toma el componente.',
      files: [LAZY1],
      active: 'app.routes.ts',
      highlight: marca(LAZY1, 'loadComponent'),
    },
    {
      caption: 'Tu turno: navega. El archivo de Productos se pide la primera vez que entras a /productos, no antes, y solo una vez.',
      highlight: [4, 5],
      files: [LAZY1, f(TERMINAL, 'Peticiones del navegador (pestaña Network de F12):', '[abrir /]', '  GET /chunk-5OCTGEHJ.js', '  GET /main-IAYXKXZD.js', '[tocar Productos]', '  GET /chunk-6QUHDEE5.js', '[tocar Inicio y otra vez Productos]', '  (ninguna: ya estaba descargado)')],
      active: TERMINAL,
      preview: '%controles%<div class="%n!==0?cv-oculto%"><h1>Bienvenido a La Espiga</h1></div><div class="%n!==1?cv-oculto%"><h1>Productos</h1></div>',
      urls: ['/', '/productos'],
      controls: [ir('Inicio', 0), ir('Productos', 1)],
    },
  ],
};

export const A19_LOAD_CHILDREN: LiveCodeConfig = {
  title: 'loadChildren: un grupo de rutas en su propio archivo',
  steps: [
    {
      caption: 'Las rutas de la cuenta van en su propio archivo, cuenta/cuenta.routes.ts. Es una lista Routes normal.',
      files: [CUENTA_ROUTES],
      active: 'cuenta/cuenta.routes.ts',
      highlight: [4, 5, 6],
    },
    {
      caption: 'Sus paths son relativos a donde se carguen: path vacío será /cuenta y datos será /cuenta/datos.',
      files: [CUENTA_ROUTES],
      active: 'cuenta/cuenta.routes.ts',
      highlight: [5, 6],
    },
    {
      caption: 'loadChildren descarga ese archivo de rutas (con sus componentes) al entrar a /cuenta o a cualquier dirección que empiece así.',
      files: [LAZY2, CUENTA_ROUTES],
      active: 'app.routes.ts',
      highlight: marca(LAZY2, "'cuenta'", 'loadChildren'),
    },
    {
      caption: 'Tu turno: entra a la cuenta y a tus datos. Los dos usan el mismo archivo descargado.',
      files: [LAZY2, CUENTA_ROUTES],
      active: 'cuenta/cuenta.routes.ts',
      preview: '%controles%<h2 class="%n!==0?cv-oculto%">Tienes 2 pedidos</h2><h2 class="%n!==1?cv-oculto%">Ana Gómez, Bogotá</h2>',
      urls: ['/cuenta', '/cuenta/datos'],
      controls: [ir('/cuenta', 0), ir('/cuenta/datos', 1)],
    },
  ],
};

export const A19_LAZY_CHUNKS: LiveCodeConfig = {
  title: 'Los Lazy chunk files de ng build',
  steps: [
    {
      caption: 'Todo con component: ng build solo muestra Initial chunk files, lo que se descarga al abrir la página.',
      files: [EAGER, BUILD_EAGER],
      active: TERMINAL,
      highlight: [1, 4],
    },
    {
      caption: 'Con loadComponent aparece Lazy chunk files: productos (965 bytes) es un archivo aparte. El chunk sin nombre (-) es el código de Angular, separado de main.',
      files: [LAZY1, BUILD_LAZY1],
      active: TERMINAL,
      highlight: [7, 8],
    },
    {
      caption: 'Con loadChildren se suma cuenta-routes, nombre que sale de cuenta.routes.ts. Estas páginas son diminutas y el total inicial casi no cambia; con páginas grandes, la diferencia se nota.',
      files: [LAZY2, BUILD_LAZY2],
      active: TERMINAL,
      highlight: [9, 10],
    },
  ],
};

const SESION = f('sesion.ts',
  "import { Injectable, signal } from '@angular/core';",
  '',
  "@Injectable({ providedIn: 'root' })",
  'export class Sesion {',
  '  activa = signal(false);',
  '  admin = signal(false);',
  '}',
);
const SESION_GUARD = f('sesion-guard.ts',
  "import { inject } from '@angular/core';",
  "import { CanActivateFn, Router } from '@angular/router';",
  "import { Sesion } from './sesion';",
  '',
  'export const sesionGuard: CanActivateFn = (route, state) => {',
  '  const sesion = inject(Sesion);',
  '  const router = inject(Router);',
  '  if (sesion.activa()) {',
  '    return true;',
  '  }',
  "  return router.createUrlTree(['/entrar'], { queryParams: { volver: state.url } });",
  '};',
);
const I_ENTRAR = "import { Entrar } from './entrar/entrar';";
const I_SESION_GUARD = "import { sesionGuard } from './sesion-guard';";
const R_ENTRAR = "  { path: 'entrar', component: Entrar },";
const CUENTA_GUARD = [
  '  {',
  "    path: 'cuenta',",
  '    canActivate: [sesionGuard],',
  "    loadChildren: () => import('./cuenta/cuenta.routes').then(m => m.CUENTA_ROUTES),",
  '  },',
];
const RUTAS_GUARD = rutas([I_INICIO, I_ENTRAR, I_SESION_GUARD], R_INICIO, R_ENTRAR, LAZY_PRODUCTOS, ...CUENTA_GUARD);
const ENTRAR = f('entrar.ts',
  "import { Component, inject, input } from '@angular/core';",
  "import { Router } from '@angular/router';",
  "import { Sesion } from '../sesion';",
  '',
  '@Component({',
  "  selector: 'app-entrar',",
  "  templateUrl: './entrar.html',",
  '})',
  'export class Entrar {',
  '  private sesion = inject(Sesion);',
  '  private router = inject(Router);',
  '  volver = input<string>();',
  '',
  '  entrar() {',
  '    this.sesion.activa.set(true);',
  "    this.router.navigateByUrl(this.volver() ?? '/');",
  '  }',
  '}',
);
const ENTRAR_HTML = f('entrar.html', '<h1>Entrar</h1>', '<button (click)="entrar()">Entrar</button>');

export const A19_CAN_ACTIVATE: LiveCodeConfig = {
  title: 'Guards funcionales: CanActivateFn que redirige con UrlTree',
  steps: [
    {
      caption: 'Un guard es una función que el router consulta antes de entrar a una ruta. Este revisa un signal del servicio Sesion.',
      files: [SESION_GUARD, SESION],
      active: 'sesion-guard.ts',
      highlight: marca(SESION_GUARD, 'CanActivateFn =', 'sesion.activa()', 'return true'),
    },
    {
      caption: 'Si no hay sesión, devuelve un UrlTree: una dirección ya armada. createUrlTree la crea y el router va allá en vez de entrar.',
      files: [SESION_GUARD, SESION],
      active: 'sesion-guard.ts',
      highlight: marca(SESION_GUARD, 'createUrlTree'),
    },
    {
      caption: 'canActivate: [sesionGuard] protege la ruta. state.url (/cuenta) viaja como ?volver= para regresar después de entrar.',
      files: [RUTAS_GUARD, SESION_GUARD, ENTRAR, ENTRAR_HTML],
      active: 'app.routes.ts',
      highlight: marca(RUTAS_GUARD, 'sesionGuard'),
    },
    {
      caption: 'Tu turno: pide /cuenta sin sesión y terminas en /entrar. Al entrar, vuelves a /cuenta.',
      files: [RUTAS_GUARD, SESION_GUARD, ENTRAR, ENTRAR_HTML],
      active: 'entrar.ts',
      highlight: marca(ENTRAR, 'activa.set(true)', 'navigateByUrl'),
      preview: '%controles%<div class="%n!==0?cv-oculto%"><h1>Bienvenido a La Espiga</h1></div><div class="%n!==1?cv-oculto%"><h1>Entrar</h1></div><div class="%n!==2?cv-oculto%"><h2>Tienes 2 pedidos</h2></div>',
      urls: ['/', '/entrar?volver=%2Fcuenta', '/cuenta'],
      controls: [ir('Ir a /cuenta', 1), ir('Entrar', 2)],
    },
  ],
};

const CAMBIOS_GUARD = f('cambios-guard.ts',
  "import { CanDeactivateFn } from '@angular/router';",
  "import { Pedido } from './pedido/pedido';",
  '',
  'export const cambiosGuard: CanDeactivateFn<Pedido> = (component) => {',
  '  if (component.sinGuardar()) {',
  "    return confirm('Tienes cambios sin guardar. ¿Salir de todos modos?');",
  '  }',
  '  return true;',
  '};',
);
const PEDIDO = f('pedido.ts',
  "import { Component, signal } from '@angular/core';",
  "import { RouterLink } from '@angular/router';",
  '',
  '@Component({',
  '  imports: [RouterLink],',
  "  selector: 'app-pedido',",
  "  templateUrl: './pedido.html',",
  '})',
  'export class Pedido {',
  '  sinGuardar = signal(false);',
  '}',
);
const PEDIDO_HTML = f('pedido.html',
  '<h1>Tu pedido</h1>',
  '<input placeholder="Nota para el panadero" (input)="sinGuardar.set(true)" />',
  '<button (click)="sinGuardar.set(false)">Guardar</button>',
  '<a routerLink="/">Salir</a>',
);
const RUTAS_PEDIDO = rutas([I_INICIO, "import { Pedido } from './pedido/pedido';", "import { cambiosGuard } from './cambios-guard';"],
  R_INICIO, "  { path: 'pedido', component: Pedido, canDeactivate: [cambiosGuard] },");

export const A19_CAN_DEACTIVATE: LiveCodeConfig = {
  title: 'CanDeactivateFn: aviso de cambios sin guardar',
  steps: [
    {
      caption: 'El componente sabe si hay algo sin guardar: escribir pone sinGuardar en true y Guardar lo pone en false.',
      files: [PEDIDO, PEDIDO_HTML],
      active: 'pedido.html',
      highlight: [1, 2],
    },
    {
      caption: 'CanDeactivateFn se consulta al salir de la ruta y recibe el componente: así lee su signal.',
      files: [CAMBIOS_GUARD, PEDIDO],
      active: 'cambios-guard.ts',
      highlight: [3, 4, 5],
    },
    {
      caption: 'confirm() abre la ventana del navegador con Aceptar y Cancelar. Cancelar devuelve false y te quedas en la página.',
      files: [CAMBIOS_GUARD, RUTAS_PEDIDO],
      active: 'app.routes.ts',
      highlight: marca(RUTAS_PEDIDO, 'canDeactivate'),
    },
    {
      caption: 'Tu turno: escribe una nota y toca Salir. Sin guardar, el navegador pregunta; después de Guardar, sale sin preguntar.',
      files: [CAMBIOS_GUARD, PEDIDO_HTML],
      active: 'cambios-guard.ts',
      preview: '%controles%<div class="%n===2?cv-oculto%"><h1>Tu pedido</h1></div><p class="%n!==1?cv-oculto%"><b>Tienes cambios sin guardar. ¿Salir de todos modos?</b></p><div class="%n!==2?cv-oculto%"><h1>Bienvenido a La Espiga</h1></div>',
      urls: ['/pedido', '/pedido', '/'],
      controls: [ir('Escribir y Salir', 1), ir('Aceptar', 2), ir('Cancelar', 0)],
    },
  ],
};

const ADMIN_GUARD = f('admin-guard.ts',
  "import { inject } from '@angular/core';",
  "import { CanMatchFn } from '@angular/router';",
  "import { Sesion } from './sesion';",
  '',
  'export const adminGuard: CanMatchFn = (route, segments) => {',
  '  return inject(Sesion).admin();',
  '};',
);
const RUTAS_ADMIN = rutas([I_INICIO, "import { NoEncontrada } from './no-encontrada/no-encontrada';", "import { adminGuard } from './admin-guard';"],
  R_INICIO,
  "  { path: 'admin', canMatch: [adminGuard], loadComponent: () => import('./admin/admin').then(m => m.Admin) },",
  "  { path: '**', component: NoEncontrada },");

export const A19_CAN_MATCH: LiveCodeConfig = {
  title: 'CanMatchFn: una ruta que solo existe para algunos',
  steps: [
    {
      caption: 'CanMatchFn decide si la ruta cuenta siquiera. Si devuelve false, el router sigue buscando con las de abajo.',
      files: [ADMIN_GUARD, SESION],
      active: 'admin-guard.ts',
      highlight: [4, 5],
    },
    {
      caption: 'Para quien no es admin, /admin no coincide y cae en \'**\': «Esa página no existe». Ni se entera de que hay un panel.',
      files: [RUTAS_ADMIN, ADMIN_GUARD],
      active: 'app.routes.ts',
      highlight: marca(RUTAS_ADMIN, 'canMatch', "'**'"),
    },
    {
      caption: 'Tu turno: entra como cliente y como admin. El chunk del panel solo se descarga para el admin.',
      files: [RUTAS_ADMIN, ADMIN_GUARD],
      active: 'admin-guard.ts',
      preview: '%controles%<div class="%n!==0?cv-oculto%"><h1>Esa página no existe</h1></div><div class="%n!==1?cv-oculto%"><h1>Panel del administrador</h1></div>',
      urls: ['/admin', '/admin'],
      controls: [ir('Cliente', 0), ir('Admin', 1)],
    },
  ],
};

const RESOLVER = f('producto-resolver.ts',
  "import { inject } from '@angular/core';",
  "import { HttpClient } from '@angular/common/http';",
  "import { ResolveFn } from '@angular/router';",
  '',
  'export interface Producto {',
  '  id: number;',
  '  nombre: string;',
  '  precio: number;',
  '}',
  '',
  'export const productoResolver: ResolveFn<Producto> = (route, state) => {',
  "  const id = route.paramMap.get('id');",
  '  return inject(HttpClient).get<Producto>(`http://localhost:4416/api/productos/${id}`);',
  '};',
);
const RUTA_RESOLVE = rutas([I_INICIO, "import { productoResolver } from './producto-resolver';"],
  R_INICIO,
  LAZY_PRODUCTOS,
  '  {',
  "    path: 'productos/:id',",
  "    loadComponent: () => import('./detalle/detalle').then(m => m.Detalle),",
  '    resolve: { producto: productoResolver },',
  '  },');
const DETALLE = f('detalle.ts',
  "import { Component, input } from '@angular/core';",
  "import { Producto } from '../producto-resolver';",
  '',
  '@Component({',
  "  selector: 'app-detalle',",
  "  templateUrl: './detalle.html',",
  '})',
  'export class Detalle {',
  '  producto = input.required<Producto>();',
  '}',
);
const DETALLE_HTML = f('detalle.html', '<h1>{{ producto().nombre }}: {{ producto().precio }}</h1>');

export const A19_RESOLVER: LiveCodeConfig = {
  title: 'Resolvers: ResolveFn, los datos listos antes de mostrar la página',
  steps: [
    {
      caption: 'Un resolver trae datos antes de entrar a la ruta. route.paramMap.get(\'id\') lee el :id de la dirección.',
      files: [RESOLVER],
      active: 'producto-resolver.ts',
      highlight: [10, 11, 12],
    },
    {
      caption: 'resolve: { producto: … } guarda lo que devuelve el resolver con el nombre producto.',
      files: [RUTA_RESOLVE, RESOLVER],
      active: 'app.routes.ts',
      highlight: marca(RUTA_RESOLVE, 'resolve:'),
    },
    {
      caption: 'Con withComponentInputBinding(), producto llega como input. input.required: siempre está, nunca undefined.',
      files: [RUTA_RESOLVE, DETALLE, DETALLE_HTML],
      active: 'detalle.ts',
      highlight: [8],
    },
    {
      caption: 'Tu turno: mientras el resolver espera, la dirección y la página siguen en la lista. Cambian juntas cuando llegan los datos.',
      files: [DETALLE, DETALLE_HTML],
      active: 'detalle.html',
      preview: '%controles%<div class="%n===2?cv-oculto%"><h1>Productos</h1><ul><li>Pan de bono</li><li>Almojábana</li><li>Mantecada</li></ul></div><div class="%n!==2?cv-oculto%"><h1>Almojábana: 2200</h1></div>',
      urls: ['/productos', '/productos', '/productos/2'],
      controls: [ir('Tocar Almojábana', 1), ir('Llegaron los datos', 2)],
    },
  ],
};

const NG_G_GUARD = f(TERMINAL,
  '$ ng g guard sesion',
  '? Which type of guard would you like to create?',
  '>(*) CanActivate',
  ' ( ) CanActivateChild',
  ' ( ) CanDeactivate',
  ' ( ) CanMatch',
);
const NG_G_GUARD2 = f(TERMINAL,
  '$ ng g guard sesion',
  '√ Which type of guard would you like to create? CanActivate',
  'CREATE src/app/sesion-guard.spec.ts (468 bytes)',
  'CREATE src/app/sesion-guard.ts (130 bytes)',
);
const GUARD_GEN = f('sesion-guard.ts',
  "import { CanActivateFn } from '@angular/router';",
  '',
  'export const sesionGuard: CanActivateFn = (route, state) => {',
  '  return true;',
  '};',
);
const NG_G_RESOLVER = f(TERMINAL,
  '$ ng g resolver producto',
  'CREATE src/app/producto-resolver.spec.ts (501 bytes)',
  'CREATE src/app/producto-resolver.ts (136 bytes)',
);
const RESOLVER_GEN = f('producto-resolver.ts',
  "import { ResolveFn } from '@angular/router';",
  '',
  'export const productoResolver: ResolveFn<boolean> = (route, state) => {',
  '  return true;',
  '};',
);

export const A19_NG_G_GUARD: LiveCodeConfig = {
  title: 'ng g guard y ng g resolver: lo que crean de verdad',
  steps: [
    {
      caption: 'ng g guard pregunta qué tipo de guard quieres. Con las flechas y la barra espaciadora eliges; Enter confirma.',
      files: [NG_G_GUARD],
      active: TERMINAL,
      highlight: [1, 2],
    },
    {
      caption: 'Crea el guard y su prueba. Es funcional: una constante CanActivateFn que por ahora siempre deja pasar.',
      files: [NG_G_GUARD2, GUARD_GEN],
      active: 'sesion-guard.ts',
      highlight: [2, 3],
    },
    {
      caption: 'ng g resolver no pregunta nada. El tipo viene como ResolveFn<boolean>: cámbialo por lo que traiga, como ResolveFn<Producto>.',
      files: [NG_G_RESOLVER, RESOLVER_GEN],
      active: 'producto-resolver.ts',
      highlight: [2],
    },
  ],
};

const EAGER_ROTO = rutas([I_INICIO, "import { Productos } from './productos/productos';"],
  R_INICIO, LAZY_PRODUCTOS, "  { path: 'tienda', component: Productos },");

export const A19_LAZY_ROTO: LiveCodeConfig = {
  title: 'El error que no avisa: importar arriba la página perezosa',
  steps: [
    {
      caption: 'Alguien agregó /tienda con component: Productos y su import arriba. Compila sin errores ni avisos.',
      files: [EAGER_ROTO],
      active: 'app.routes.ts',
      highlight: marca(EAGER_ROTO, 'import { Productos }', "'tienda'"),
    },
    {
      caption: 'Pero ng build cuenta otra historia: productos quedó en 64 bytes (casi vacío) y el total inicial subió de 217.28 kB a 218.10 kB. El código volvió al paquete inicial.',
      highlight: [5, 8],
      files: [EAGER_ROTO, f(TERMINAL, '$ ng build', 'Initial chunk files | Names         |  Raw size | Estimated transfer size', 'chunk-V4LNTVLY.js   | -             | 216.70 kB |                59.34 kB', 'main-FXAMK3G4.js    | main          |   1.40 kB |               636 bytes', 'styles-5INURTSO.css | styles        |   0 bytes |                 0 bytes', '                    | Initial total | 218.10 kB |                59.97 kB', '', 'Lazy chunk files    | Names         |  Raw size | Estimated transfer size', 'chunk-5KFEEEMR.js   | productos     |  64 bytes |                64 bytes')],
      active: TERMINAL,
    },
    {
      caption: 'La regla: una página perezosa solo se nombra dentro de import(). Para /tienda, mejor una redirección.',
      files: [rutas([I_INICIO], R_INICIO, LAZY_PRODUCTOS, "  { path: 'tienda', redirectTo: 'productos' },")],
      active: 'app.routes.ts',
      highlight: [6],
    },
  ],
};
