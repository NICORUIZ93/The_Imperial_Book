# Módulo 12: Rendimiento y SSR

**Objetivo:** que la aplicación abra rápido: cargar después lo que no se ve al principio, separar páginas en trozos y, si hace falta, que el servidor entregue la página ya armada.

**Fuente:** documentación oficial de Angular 22. Probado con Angular CLI 22.3; los tamaños son los que dio `ng build` en el proyecto de prueba.

En cada ejemplo, el último paso tiene el código completo: escríbelo en tu aplicación (carpeta `src/app`, capítulo 0) y guarda; tu página debe verse igual.

## Aprende construyendo

### Tema 1: Cargar después con @defer · Básico · 15 min

#### Explicación

Al abrir la aplicación, el navegador descarga su código. Entre menos código haga falta al principio, antes se ve la página. `@defer` deja para después lo que no se ve de entrada.

#### Ejemplos

```animacion
ng-defer
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Esperar un tiempo
paso: `@defer (on timer(2s)) { <app-ayuda /> } @placeholder { <p>Cargando ayuda…</p> }`.
paso: Al abrir se ve «Cargando ayuda…»; a los 2 segundos aparece la ayuda.
paso: `ng build` muestra `ayuda` en «Lazy chunk files»: su código llegó aparte.
```

#### Ejercicios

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

### Tema 2: Páginas que se cargan al visitarlas · Básico · 15 min

#### Explicación

Con `@defer` se deja para después una parte de una página. Con las rutas se puede dejar para después una página completa: su código se descarga la primera vez que alguien entra a ella.

#### Ejemplos

```animacion
ng-ruta-lazy
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Otra página que se carga al visitarla
paso: `ng g c contacto`. En `app.routes.ts`, sin `import` arriba: `{ path: 'contacto', loadComponent: () => import('./contacto/contacto').then(m => m.Contacto) }`.
paso: `m.Contacto` es el nombre de la clase que está en `contacto.ts`.
paso: `ng build`: en «Lazy chunk files» aparecen `productos` y `contacto`, cada una por su lado.
```

#### Ejercicios

```practica
id: ng12-e3
tipo: escalon
nivel: 3
pregunta: Escribe la ruta `/admin` que carga el componente `Admin` de `./admin/admin` solo al visitarla.
texto: { path: 'admin', loadComponent: () => import('./admin/admin').then(m => m.Admin) },
texto: { path: 'admin', loadComponent: () => import('./admin/admin').then(m => m.Admin) }
pista: Mira el ejemplo de este tema.
paso: `loadComponent` recibe una función que hace `import()` y devuelve la clase.
paso: Respuesta: `{ path: 'admin', loadComponent: () => import('./admin/admin').then(m => m.Admin) },`.
```

### Tema 3: El error que no avisa · Básico · 15 min

#### Explicación

La documentación lo dice: lo que se usa fuera del `@defer` se carga desde el principio.

**Cuándo cargar.** `on viewport` no es la única opción.

#### Ejemplos

```animacion
ng-defer-roto
```

```pasos
titulo: Los momentos más usados de @defer
paso: **`@defer (on viewport)`:** cuando la parte aparece en pantalla. Para lo que está abajo.
paso: **`@defer (on interaction)`:** cuando la persona toca el `@placeholder`. Para un mapa o un video que no todos abren.
paso: **`@defer (on idle)`:** cuando el navegador no está ocupado. Es lo que pasa si no se escribe nada.
paso: **`@loading`:** un bloque opcional que se ve mientras se descarga, después del `@placeholder`.
```

#### Ejercicios

```practica
id: ng12-e5
tipo: escalon
nivel: 5
pregunta: Pusiste `@defer` a un componente, pero `ng build` no lo muestra en «Lazy chunk files». ¿Qué revisas?
opciones:
- Que la ruta tenga `loadComponent`
- [x] Que ese componente no se use también fuera del `@defer` en la misma plantilla
- Que el proyecto tenga SSR
pista: Mira el ejemplo de este tema.
paso: Si se usa también afuera, Angular tiene que cargarlo desde el principio.
paso: No sale error ni aviso: hay que mirar la salida de `ng build`.
```

### Tema 4: SSR: la página armada desde el servidor · Básico · 15 min

#### Explicación

Sin SSR, el navegador recibe una página vacía y la arma con JavaScript. Con SSR, el servidor manda el HTML ya listo.

#### Ejemplos

```pasos
titulo: Crear una aplicación con SSR
paso: **Nueva:** `ng new tienda --ssr`. Para una que ya existe: `ng add @angular/ssr`.
paso: **Archivos que aparecen:** `src/server.ts` (el servidor), `src/main.server.ts`, `src/app/app.config.server.ts` y `src/app/app.routes.server.ts`.
paso: **`app.routes.server.ts`** dice cómo se arma cada ruta. Por defecto, `{ path: '**', renderMode: RenderMode.Prerender }`: todas las páginas se arman una vez, al construir.
paso: **Probar:** `ng build` y después `npm run serve:ssr:tienda`, que arranca `node dist/tienda/server/server.mjs`.
```

#### Ejercicios

```practica
id: ng12-e4
tipo: escalon
nivel: 4
pregunta: ¿Qué comando agrega SSR a una aplicación que ya existe?
texto: ng add @angular/ssr
pista: Mira el ejemplo de este tema.
paso: Para una aplicación nueva es `ng new --ssr`.
paso: Para una existente: `ng add @angular/ssr`.
```
