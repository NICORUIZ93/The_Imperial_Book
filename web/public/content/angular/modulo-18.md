# Módulo 18: Routing moderno

**Objetivo:** que la tienda tenga varias páginas, cada una con su dirección: enlaces que marcan dónde estás, páginas que reciben un dato por la dirección (`/productos/2`, `?q=pan`), navegar desde el código, páginas dentro de otras y redirecciones, sin que una dirección desconocida rompa la aplicación.

**Fuente:** documentación oficial de Angular 22 (angular.dev). Probado el 8 de diciembre de 2026 con Angular 22.3: `provideRouter` y `Routes` (con `title`), `<router-outlet />`, `routerLink` y `routerLinkActive` (con y sin `exact`), `:id` y `?q=` leídos con `input()` gracias a `withComponentInputBinding()`, `navigate` y `navigateByUrl`, rutas hijas, `redirectTo` con y sin `pathMatch`, `'**'` al final y al principio, y los errores NG04002 y NG04014. Las páginas se recorrieron con Playwright.

En cada ejemplo, el último paso tiene el código completo: escríbelo en tu aplicación (carpeta `src/app`, capítulo 0) y guarda; tu página debe verse igual.

## Aprende construyendo

### Tema 1: provideRouter y Routes · Básico · 15 min

#### Explicación

Una aplicación Angular es una sola página HTML que cambia lo que muestra según la dirección. El **router** (enrutador) es la parte de Angular que lee la dirección y elige qué componente mostrar. Las **rutas** (`Routes`) son la lista que dice qué componente va con cada dirección, y `provideRouter(routes)` se la entrega al router en `app.config.ts`. `ng new` ya deja las dos cosas listas.

#### Ejemplos

```animacion
a18-provide-router
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Las dos primeras páginas
paso: En la terminal: `ng g c inicio`.
paso: Después: `ng g c productos`.
paso: En `app.routes.ts`, dentro de la lista: `{ path: '', component: Inicio },` y `{ path: 'productos', component: Productos },`, con sus `import` arriba.
paso: Con `npm start`, `http://localhost:4200/` muestra Inicio y `http://localhost:4200/productos` muestra Productos.
```

```pasos
titulo: Ejemplo 2 · El título de la pestaña por ruta
paso: Agrega `title` a la ruta: `{ path: 'productos', component: Productos, title: 'Productos | La Espiga' }`.
paso: Entra a `/productos`: la pestaña del navegador dice «Productos | La Espiga».
paso: Toca Inicio, que no tiene `title`: la pestaña sigue diciendo «Productos | La Espiga». Por eso, si usas `title`, pónselo a todas las rutas.
```

### Tema 2: RouterOutlet · Básico · 10 min

#### Explicación

**RouterOutlet** (`<router-outlet />`) es el hueco donde el router pone el componente de la dirección actual. Lo que está fuera del hueco, como un encabezado o un menú, se ve en todas las páginas. Va en los `imports` del componente que lo usa; `ng new` ya lo deja en `App`.

#### Ejemplos

```animacion
a18-router-outlet
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un pie de página fijo
paso: En `app.html`, debajo de `<router-outlet />`: `<footer>La Espiga · Bogotá</footer>`.
paso: Entra a `/` y luego a `/productos`.
paso: El pie se queda igual en las dos páginas; solo cambia lo que hay en el hueco.
```

### Tema 3: routerLink y routerLinkActive · Básico · 15 min

#### Explicación

**routerLink** es el enlace del router: `<a routerLink="/productos">` cambia de página sin recargar, así que no se pierde lo que la aplicación tenía en memoria (por ejemplo, el carrito). **routerLinkActive** le pone una clase CSS al enlace de la página abierta, para marcar dónde estás. Cada uno se importa en el componente: `RouterLink` y `RouterLinkActive`.

#### Ejemplos

```animacion
a18-router-link
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · El menú completo
paso: En `app.ts`: `imports: [RouterOutlet, RouterLink, RouterLinkActive]`, con sus `import` de `@angular/router`.
paso: En `app.html`: `<a routerLink="/productos" routerLinkActive="activo">Productos</a>`, y uno igual para Inicio.
paso: En `app.css`: `.activo { font-weight: bold; }`.
paso: En `/productos`, el enlace Productos se ve en negrita. En `/productos/2` también, porque la dirección empieza por `/productos`.
```

```pasos
titulo: Ejemplo 2 · El enlace de inicio siempre marcado
paso: Con `<a routerLink="/" routerLinkActive="activo">Inicio</a>`, Inicio queda en negrita en todas las páginas: toda dirección empieza por `/`.
paso: Agrega `[routerLinkActiveOptions]="{ exact: true }"` a ese enlace.
paso: Ahora Inicio solo se marca cuando la dirección es exactamente `/`.
```

### Tema 4: Parámetros de ruta: :id con withComponentInputBinding · Intermedio · 20 min

#### Explicación

Un **parámetro de ruta** es un hueco en la dirección, escrito con dos puntos: `productos/:id` sirve para `/productos/1`, `/productos/2` y cualquier otro. Con `provideRouter(routes, withComponentInputBinding())`, el valor llega al componente como un `input()` con el mismo nombre. Siempre llega como texto.

#### Ejemplos

```animacion
a18-parametro-id
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · El detalle de un producto
paso: `ng g c detalle`.
paso: En `app.routes.ts`: `{ path: 'productos/:id', component: Detalle },`.
paso: En `app.config.ts`: `provideRouter(routes, withComponentInputBinding())`, con `withComponentInputBinding` en el `import` de `@angular/router`.
paso: En `Detalle`: `id = input('');`, y en su HTML: `<h1>Producto {{ id() }}</h1>`.
paso: En `/productos/2` dice «Producto 2»; en `/productos/3`, «Producto 3».
```

```pasos
titulo: Ejemplo 2 · Usar el id como número
paso: El id llega como el texto `'2'`. Para hacer cuentas, conviértelo: `Number(this.id())`.
paso: En la clase: `siguienteId = computed(() => Number(this.id()) + 1);`.
paso: En el HTML: `<a [routerLink]="['/productos', siguienteId()]">Siguiente</a>`. En `/productos/2` lleva a `/productos/3`; sin `Number` llevaría a `/productos/21`.
```

### Tema 5: Parámetros de query (?q=pan) · Intermedio · 15 min

#### Explicación

Los **parámetros de query** van después de `?` en la dirección: `/productos?q=pan`. Son datos opcionales, como un filtro o una página de resultados, y no se declaran en la ruta. Con `withComponentInputBinding()` también llegan como `input()`. Si la dirección no los trae, el input vale `undefined`, aunque le hayas dado un valor inicial.

#### Ejemplos

```animacion
a18-query-params
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un enlace con filtro
paso: En `productos.html`: `<a routerLink="/productos" [queryParams]="{ q: 'pan' }">Solo pan</a>`.
paso: En `productos.ts`: `q = input<string>();`.
paso: Y la lista filtrada: `lista = computed(() => PRODUCTOS.filter(p => p.nombre.toLowerCase().includes((this.q() ?? '').toLowerCase())));`.
paso: Al tocar «Solo pan», la dirección es `/productos?q=pan` y solo queda «Pan de bono». Escribe `/productos?q=man` en la barra: queda «Mantecada».
```

### Tema 6: Navegar desde código: Router.navigate y navigateByUrl · Intermedio · 15 min

#### Explicación

Para cambiar de página después de algo (guardar, pagar) en vez de con un enlace, se inyecta **Router**. `navigate([...])` recibe la dirección en pedazos, igual que `[routerLink]`; `navigateByUrl('...')` la recibe completa en un texto.

#### Ejemplos

```animacion
a18-navigate
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Parámetros de query desde código
paso: Con `private router = inject(Router);` en la clase.
paso: En un método: `this.router.navigate(['/productos'], { queryParams: { q: 'pan' } });`.
paso: Al llamarlo, la dirección queda `/productos?q=pan`: lo mismo que `this.router.navigateByUrl('/productos?q=pan')`.
```

### Tema 7: Rutas hijas (children) · Intermedio · 20 min

#### Explicación

Las **rutas hijas** (children) son páginas dentro de otra página: `/cuenta/pedidos` y `/cuenta/datos` comparten el título y el menú de `/cuenta`. La página padre tiene su propio `<router-outlet />`, donde aparece la hija. Un `routerLink` sin `/` al principio es **relativo**: se suma a la dirección actual.

#### Ejemplos

```animacion
a18-children
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Qué mostrar en /cuenta sola
paso: Entra a `/cuenta`: se ve «Mi cuenta» y el hueco de abajo queda vacío, porque ninguna hija tiene `path: ''`.
paso: Agrega como primera hija: `{ path: '', redirectTo: 'pedidos', pathMatch: 'full' },`.
paso: Ahora `/cuenta` lleva a `/cuenta/pedidos` y se ve «Tienes 2 pedidos».
```

### Tema 8: Redirecciones: redirectTo y pathMatch: 'full' · Básico · 15 min

#### Explicación

Una **redirección** (`redirectTo`) manda de una dirección a otra, por ejemplo una dirección vieja hacia la nueva. **pathMatch** dice cuándo coincide: `'prefix'` (lo normal) si la dirección empieza por ese path y `'full'` si es exactamente ese path. Para redirigir `path: ''` es obligatorio decirlo, y casi siempre se quiere `'full'`.

#### Ejemplos

```animacion
a18-redirect
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · La página de inicio con nombre
paso: Cambia la ruta de Inicio a `{ path: 'inicio', component: Inicio },`.
paso: Arriba de todas: `{ path: '', redirectTo: 'inicio', pathMatch: 'full' },`.
paso: Abre `http://localhost:4200/`: la barra cambia sola a `/inicio` y se ve la página de inicio.
```

### Tema 9: El error más común: una ruta que no existe ('**' y NG04002) · Básico · 10 min

#### Explicación

Ir a una dirección que no está en las rutas. La página no cambia y la consola dice `NG04002: Cannot match any routes`. Se arregla con una ruta `path: '**'`, que coincide con cualquier dirección, al final de la lista. El router revisa las rutas de arriba hacia abajo y se queda con la primera que coincide.

#### Ejemplos

```animacion
a18-ruta-404
```

```pasos
titulo: Por qué '**' va al final
paso: **Con las rutas** `''`, `'productos'`, `'productos/:id'` y `'**'`, en ese orden, `/productos/7` muestra Detalle.
paso: **Si mueves `'**'` de primera,** coincide con todo: `/` y `/productos` muestran «Esa página no existe».
paso: **La regla:** primero las rutas exactas, después las que tienen `:dato` y al final `'**'`.
```

```pasos
titulo: Otros dos errores que verás
paso: **Un enlace que no hace nada:** si olvidas `RouterLink` en los `imports`, `<a routerLink="/productos">` se dibuja pero al tocarlo no pasa nada, sin error ni aviso. Revisa los `imports` del componente.
paso: **Página en blanco al abrir:** si `{ path: '', redirectTo: 'inicio' }` no tiene `pathMatch`, la consola dice `NG04014: Invalid configuration of route '{path: "", redirectTo: "inicio"}': please provide 'pathMatch'`. Agrega `pathMatch: 'full'`.
paso: **En producción** (`ng build`) los mensajes salen abreviados, por ejemplo `NG04002: 'ofertas'`. Con `npm start` se ven completos.
```
