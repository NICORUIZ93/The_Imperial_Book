# Módulo 12: Rendimiento y SSR

**Objetivo:** que la aplicación abra rápido: cargar después lo que no se ve al principio, separar páginas en trozos y, si hace falta, que el servidor entregue la página ya armada.

**Fuente:** documentación oficial de Angular 22 ([@defer](https://angular.dev/guide/templates/defer), [SSR](https://angular.dev/guide/ssr)). Probado con Angular CLI 22.3; los tamaños son los que dio `ng build` en el proyecto de prueba.

## Aprende construyendo

### Tema 1: Antes necesitas · Intermedio · 5 min

Los capítulos [3](/curso/angular/3) (`@if`, `@placeholder` se le parece) y [7](/curso/angular/7) (rutas).

```practica
id: ng12-pre1
tipo: gancho
nivel: 1
pregunta: Escribe la ruta que muestra `Productos` en `/productos`.
texto: { path: 'productos', component: Productos },
texto: { path: 'productos', component: Productos }
pista: Capítulo 7.
paso: Cada ruta tiene `path` y `component`.
paso: Respuesta: `{ path: 'productos', component: Productos },`.
```

### Tema 2: Explicación · Intermedio · 15 min

```video
id: pendiente
```

Al abrir la aplicación, el navegador descarga su código. Entre menos código haga falta al principio, antes se ve la página. `@defer` deja para después lo que no se ve de entrada ([@defer](https://angular.dev/guide/templates/defer)).

```animacion
ng-defer
```

### Tema 3: Subir de nivel · Avanzado · 35 min

**Nivel 1 · Páginas que se cargan al visitarlas.**

```animacion
ng-ruta-lazy
```

**Nivel 2 · El error que no avisa.** La documentación lo dice: lo que se usa fuera del `@defer` se carga desde el principio.

```animacion
ng-defer-roto
```

**Nivel 3 · Cuándo cargar.** `on viewport` no es la única opción.

```pasos
titulo: Los momentos más usados de @defer
paso: **`@defer (on viewport)`:** cuando la parte aparece en pantalla. Para lo que está abajo.
paso: **`@defer (on interaction)`:** cuando la persona toca el `@placeholder`. Para un mapa o un video que no todos abren.
paso: **`@defer (on idle)`:** cuando el navegador no está ocupado. Es lo que pasa si no se escribe nada.
paso: **`@loading`:** un bloque opcional que se ve mientras se descarga, después del `@placeholder`.
```

**Nivel 4 · SSR: la página armada desde el servidor.** Sin SSR, el navegador recibe una página vacía y la arma con JavaScript. Con SSR, el servidor manda el HTML ya listo ([SSR](https://angular.dev/guide/ssr)).

```pasos
titulo: Crear una aplicación con SSR
paso: **Nueva:** `ng new tienda --ssr`. Para una que ya existe: `ng add @angular/ssr`.
paso: **Archivos que aparecen:** `src/server.ts` (el servidor), `src/main.server.ts`, `src/app/app.config.server.ts` y `src/app/app.routes.server.ts`.
paso: **`app.routes.server.ts`** dice cómo se arma cada ruta. Por defecto, `{ path: '**', renderMode: RenderMode.Prerender }`: todas las páginas se arman una vez, al construir.
paso: **Probar:** `ng build` y después `npm run serve:ssr:tienda`, que arranca `node dist/tienda/server/server.mjs`.
```

### Tema 4: Tu práctica · Avanzado · 20 min

Escribe el código tal cual; no importan los espacios ni las mayúsculas.

```practica
id: ng12-e1
tipo: escalon
nivel: 1
pregunta: Escribe la línea que abre un `@defer` que carga cuando la parte aparece en pantalla.
texto: @defer (on viewport) {
pista: Explicación.
paso: El momento va entre paréntesis después de `@defer`.
paso: Respuesta: `@defer (on viewport) {`.
```

```practica
id: ng12-e2
tipo: escalon
nivel: 2
pregunta: Escribe el bloque que se ve mientras tanto (solo la línea que lo abre, cerrando el `@defer` anterior).
texto: } @placeholder {
texto: @placeholder {
pista: Explicación.
paso: Lo que se ve antes de cargar es `@placeholder`.
paso: Respuesta: `} @placeholder {`.
```

```practica
id: ng12-e3
tipo: escalon
nivel: 3
pregunta: Escribe la ruta `/admin` que carga el componente `Admin` de `./admin/admin` solo al visitarla.
texto: { path: 'admin', loadComponent: () => import('./admin/admin').then(m => m.Admin) },
texto: { path: 'admin', loadComponent: () => import('./admin/admin').then(m => m.Admin) }
pista: Nivel 1.
paso: `loadComponent` recibe una función que hace `import()` y devuelve la clase.
paso: Respuesta: `{ path: 'admin', loadComponent: () => import('./admin/admin').then(m => m.Admin) },`.
```

```practica
id: ng12-e4
tipo: escalon
nivel: 4
pregunta: ¿Qué comando agrega SSR a una aplicación que ya existe?
texto: ng add @angular/ssr
pista: Nivel 4.
paso: Para una aplicación nueva es `ng new --ssr`.
paso: Para una existente: `ng add @angular/ssr`.
```

```practica
id: ng12-e5
tipo: escalon
nivel: 5
pregunta: Pusiste `@defer` a un componente, pero `ng build` no lo muestra en «Lazy chunk files». ¿Qué revisas?
opciones:
- Que la ruta tenga `loadComponent`
- [x] Que ese componente no se use también fuera del `@defer` en la misma plantilla
- Que el proyecto tenga SSR
pista: Nivel 2.
paso: Si se usa también afuera, Angular tiene que cargarlo desde el principio.
paso: No sale error ni aviso: hay que mirar la salida de `ng build`.
```

### Tema 5: ¿Qué método es? · Avanzado · 5 min

```practica
id: ng12-mix1
tipo: mezcla
nivel: 2
pregunta: Un mapa pesado al final de la página de contacto. ¿Qué usas?
opciones:
- [x] `@defer (on viewport)` o `(on interaction)`
- `loadComponent`
- SSR
pista: Es una parte de la página.
paso: Es una parte de una página que no se ve al principio.
paso: Eso es `@defer`.
```

```practica
id: ng12-mix2
tipo: mezcla
nivel: 3
pregunta: La página de administración solo la abre el dueño de la tienda. ¿Qué usas?
opciones:
- `@defer`
- [x] Una ruta con `loadComponent`
- `@if`
pista: Es una página entera.
paso: Es una página completa que casi nadie visita.
paso: Con `loadComponent` solo la descarga quien entra.
```

```practica
id: ng12-mix3
tipo: mezcla
nivel: 3
pregunta: Quieres que Google lea el texto de tus productos sin ejecutar JavaScript. ¿Qué usas?
opciones:
- `@defer`
- `loadComponent`
- [x] SSR
pista: Nivel 4.
paso: Sin SSR, la página llega vacía y se arma con JavaScript.
paso: Con SSR el servidor manda el HTML ya armado.
```

### Tema 6: De la documentación · Avanzado · 10 min

En la documentación oficial (en inglés) vas a reconocer:

- [@defer](https://angular.dev/guide/templates/defer): `@defer (on viewport) {` con `<large-cmp />` y `} @placeholder {`; y la regla de que lo diferido no puede usarse fuera del `@defer` en el mismo archivo (nivel 2).
- [SSR](https://angular.dev/guide/ssr): `ng new --ssr` y `ng add @angular/ssr` (nivel 4).
