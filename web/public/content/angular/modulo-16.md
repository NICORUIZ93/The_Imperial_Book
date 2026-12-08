# Módulo 16: Rendimiento y SSR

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
