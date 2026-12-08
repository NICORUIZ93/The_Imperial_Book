# Módulo 19: Lazy Loading y Guards

**Objetivo:** que cada página se descargue solo cuando alguien la visita, y controlar quién entra o sale de una ruta: pedir sesión antes de ver la cuenta, avisar de cambios sin guardar, esconder el panel del administrador y tener los datos listos antes de mostrar una página.

**Fuente:** documentación oficial de Angular 22 (angular.dev). Probado el 8 de diciembre de 2026 con Angular 22.3: `loadComponent` (con `.then` y con `export default`), `loadChildren` con un archivo de rutas, la salida real de `ng build` con sus Lazy chunk files, las descargas de cada chunk en el navegador, `CanActivateFn` con `createUrlTree`, `CanDeactivateFn` con `confirm()`, `CanMatchFn`, `ResolveFn` contra el servidor local del capítulo 16, `ng g guard` y `ng g resolver` y el error de importar arriba una página perezosa.

En cada ejemplo, el último paso tiene el código completo: escríbelo en tu aplicación (carpeta `src/app`, capítulo 0) y guarda; tu página debe verse igual.

## Aprende construyendo

### Tema 1: loadComponent · Básico · 15 min

#### Explicación

**Lazy loading** (carga perezosa) es descargar el código de una página solo cuando alguien entra a ella, en vez de todo al abrir la aplicación. Así la primera carga es más liviana. En una ruta se logra cambiando `component: Productos` por `loadComponent: () => import('./productos/productos').then(m => m.Productos)`. `import()` (con paréntesis) es la forma de JavaScript de traer un archivo en el momento.

#### Ejemplos

```animacion
a19-load-component
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Volver perezosa una página
paso: En `app.routes.ts`, borra la línea `import { Productos } from './productos/productos';`.
paso: Cambia la ruta por `{ path: 'productos', loadComponent: () => import('./productos/productos').then(m => m.Productos) },`.
paso: Abre la pestaña Network de F12 y entra a `/productos`: aparece una petición nueva a un archivo `chunk-….js`. Al volver a entrar no se repite.
```

```pasos
titulo: Ejemplo 2 · Sin .then, con export default
paso: En `productos.ts`, cambia `export class Productos` por `export default class Productos`.
paso: En la ruta, quita el `.then`: `loadComponent: () => import('./productos/productos')`.
paso: Funciona igual: si el archivo tiene un `export default`, Angular lo toma solo.
```

### Tema 2: loadChildren con un archivo de rutas · Intermedio · 20 min

#### Explicación

**loadChildren** hace perezoso un grupo entero de rutas: las de la cuenta (`/cuenta`, `/cuenta/datos`) viven en su propio archivo, `cuenta.routes.ts`, que exporta una lista `Routes`. Ese archivo y sus componentes se descargan juntos la primera vez que alguien entra a una dirección que empiece por `/cuenta`.

#### Ejemplos

```animacion
a19-load-children
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Armar el grupo de la cuenta
paso: `ng g c pedidos`.
paso: Después: `ng g c datos`.
paso: Crea `src/app/cuenta/cuenta.routes.ts` con `export const CUENTA_ROUTES: Routes = [ { path: '', component: Pedidos }, { path: 'datos', component: Datos } ];` y sus `import` (con `../` porque está en otra carpeta).
paso: En `app.routes.ts`: `{ path: 'cuenta', loadChildren: () => import('./cuenta/cuenta.routes').then(m => m.CUENTA_ROUTES) },`.
paso: `/cuenta` muestra «Tienes 2 pedidos» y `/cuenta/datos` muestra «Ana Gómez, Bogotá».
```

### Tema 3: Los Lazy chunks en ng build · Básico · 10 min

#### Explicación

Un **chunk** (trozo) es cada archivo `.js` en que `ng build` parte la aplicación. **Initial chunk files** son los que se descargan al abrir la página; **Lazy chunk files**, los que esperan a que alguien visite su ruta. La columna Names dice de dónde salió cada uno: `productos` de `productos.ts`, `cuenta-routes` de `cuenta.routes.ts`.

#### Ejemplos

```animacion
a19-lazy-chunks
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Leer la tabla
paso: En la terminal: `ng build`.
paso: Busca la sección `Lazy chunk files`: debe haber una fila por cada página perezosa.
paso: Raw size es lo que pesa el archivo; Estimated transfer size, lo que viaja comprimido por la red.
paso: Si una página que hiciste perezosa no aparece ahí, o pesa 64 bytes, revisa el tema 9.
```

### Tema 4: Guards funcionales: CanActivateFn · Intermedio · 20 min

#### Explicación

Un **guard** (guardia) es una función que el router consulta antes de entrar a una ruta o salir de ella. **CanActivateFn** decide si se puede entrar: devuelve `true` (pasa), `false` (no pasa) o un **UrlTree**, una dirección armada a la que el router va en su lugar. `router.createUrlTree(['/entrar'])` crea ese UrlTree. Se pone en la ruta con `canActivate: [sesionGuard]`.

#### Ejemplos

```animacion
a19-can-activate
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Proteger la cuenta
paso: Crea `sesion.ts` con `@Injectable({ providedIn: 'root' }) export class Sesion { activa = signal(false); }`.
paso: `ng g guard sesion` y elige CanActivate con Enter.
paso: En el guard: `if (inject(Sesion).activa()) { return true; }`.
paso: Debajo: `return inject(Router).createUrlTree(['/entrar']);`.
paso: En la ruta de la cuenta: `canActivate: [sesionGuard],`. Sin sesión, `/cuenta` te lleva a `/entrar`.
```

```pasos
titulo: Ejemplo 2 · El guard no ahorra la descarga
paso: Con `canActivate` en la ruta de `loadChildren`, abre la pestaña Network y toca Mi cuenta sin sesión.
paso: Aparece la petición del chunk `cuenta-routes`, aunque terminas en `/entrar`: el router descarga las rutas antes de preguntarle al guard.
paso: Si tampoco quieres que se descargue, usa `canMatch` (tema 6).
```

### Tema 5: CanDeactivateFn · Intermedio · 15 min

#### Explicación

**CanDeactivateFn** se consulta al salir de una ruta. Recibe el componente de la página, así que puede leer sus datos, por ejemplo un signal que dice si hay cambios sin guardar. **confirm()** es la ventana del navegador con Aceptar y Cancelar: devuelve `true` o `false`, justo lo que el guard necesita.

#### Ejemplos

```animacion
a19-can-deactivate
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Lo que genera ng g guard para este caso
paso: `ng g guard cambios --implements CanDeactivate` crea el guard sin preguntar.
paso: Viene como `CanDeactivateFn<unknown> = (component, currentRoute, currentState, nextState) => { return true; }`.
paso: Cambia `unknown` por el componente, `CanDeactivateFn<Pedido>`, para que `component.sinGuardar()` se reconozca.
paso: En la ruta: `{ path: 'pedido', component: Pedido, canDeactivate: [cambiosGuard] }`.
```

### Tema 6: CanMatchFn · Intermedio · 15 min

#### Explicación

**CanMatchFn** decide si una ruta cuenta siquiera al buscar coincidencias. Si devuelve `false`, el router sigue con las rutas de abajo, como si esa no existiera; con `'**'` al final, la persona ve «Esa página no existe». Y como la ruta no coincidió, su chunk no se descarga.

#### Ejemplos

```animacion
a19-can-match
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Comprobar que no se descarga
paso: Con `canMatch: [adminGuard]` y `loadComponent` en la ruta `admin`, abre la pestaña Network.
paso: Sin ser admin, entra a `/admin`: ves «Esa página no existe» y ninguna petición de chunk nuevo.
paso: Vuelve a Inicio, toca «Soy admin» (`sesion.admin.set(true)`) y entra a `/admin`: ahora sí se pide el chunk y aparece «Panel del administrador».
```

### Tema 7: Resolvers: ResolveFn · Intermedio · 20 min

#### Explicación

Un **resolver** (ResolveFn) trae datos antes de entrar a la ruta, para que la página aparezca ya completa en vez de mostrar «Cargando…». Puede devolver un Observable de `HttpClient` y el router espera la respuesta. Se pone con `resolve: { producto: productoResolver }` y, con `withComponentInputBinding()`, llega al componente como `input` con ese nombre.

#### Ejemplos

```animacion
a19-resolver
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Ver la espera
paso: Cambia la dirección del resolver por `` `http://localhost:4416/api/productos/${id}?espera=800` ``.
paso: En la lista de productos toca Almojábana.
paso: Durante casi un segundo la dirección sigue en `/productos` y la lista sigue a la vista. Luego las dos cambian a la vez: `/productos/2` y «Almojábana: 2200».
```

```pasos
titulo: Ejemplo 2 · Si el resolver falla
paso: Escribe en la barra `http://localhost:4200/productos/99`, un producto que no existe.
paso: El servidor responde 404 y la consola dice `ERROR HttpErrorResponse`.
paso: El router cancela la navegación: la página de detalle nunca aparece. Por eso el resolver sirve cuando los datos casi siempre llegan; si pueden faltar, usa `httpResource` en la página (capítulo 16) y muestra el error.
```

### Tema 8: ng g guard y ng g resolver · Básico · 10 min

#### Explicación

`ng g guard <nombre>` crea un guard funcional y su prueba; como hay cuatro tipos, pregunta cuál quieres (o se le dice con `--implements`). `ng g resolver <nombre>` crea un `ResolveFn` y su prueba, sin preguntar. Los archivos se llaman `<nombre>-guard.ts` y `<nombre>-resolver.ts`.

#### Ejemplos

```animacion
a19-ng-g-guard
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un guard sin pregunta
paso: `ng g guard admin --implements CanMatch`.
paso: Muestra `CREATE src/app/admin-guard.spec.ts (458 bytes)` y `CREATE src/app/admin-guard.ts (126 bytes)`.
paso: Dentro: `export const adminGuard: CanMatchFn = (route, segments) => { return true; };`. Cambia el `return true` por tu condición.
```

### Tema 9: El error más común: importar arriba la página perezosa · Básico · 10 min

#### Explicación

Nombrar la página perezosa con un `import` normal arriba del archivo, por ejemplo para usarla en otra ruta con `component`. No hay error ni aviso, pero el código vuelve al paquete inicial y el chunk queda casi vacío: la carga perezosa dejó de servir sin que nadie lo note.

#### Ejemplos

```animacion
a19-lazy-roto
```

```pasos
titulo: Cómo revisarlo después de cada cambio de rutas
paso: **Corre `ng build`** y mira la sección `Lazy chunk files`.
paso: **Si un chunk pesa 64 bytes,** está vacío: busca un `import { … }` arriba de algún archivo que nombre ese componente.
paso: **Si te sale `Property 'Producto' does not exist`** al compilar, el nombre dentro del `.then(m => m.…)` está mal escrito: debe ser igual al de la clase exportada.
paso: **El arreglo:** el componente perezoso solo se nombra dentro de `import()`. Para una segunda dirección, usa `redirectTo`.
```
