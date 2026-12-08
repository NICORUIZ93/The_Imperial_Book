# Módulo 7: Rutas

**Objetivo:** que la aplicación tenga varias páginas, cada una con su dirección, y pasar de una a otra sin recargar.

**Fuente:** documentación oficial de Angular 22 ([Definir rutas](https://angular.dev/guide/routing/define-routes)). Probado con Angular CLI 22.3.

## Aprende construyendo

### Tema 1: Antes necesitas · Básico · 5 min

El [capítulo 0](/curso/angular/0) (`ng g c` y la línea `<router-outlet />` que trae `app.html`) y el [capítulo 4](/curso/angular/4) (`input()`).

```practica
id: ng7-pre1
tipo: gancho
nivel: 1
pregunta: ¿Con qué comando creas un componente llamado `inicio`?
texto: ng g c inicio
texto: ng generate component inicio
pista: Capítulo 0.
paso: `ng generate component` o, corto, `ng g c`.
paso: Respuesta: `ng g c inicio`.
```

### Tema 2: Explicación · Básico · 15 min

```video
id: pendiente
```

Una aplicación Angular es una sola página que cambia lo que muestra según la dirección. Las **rutas** dicen qué componente va con cada dirección ([Definir rutas](https://angular.dev/guide/routing/define-routes)).

```animacion
ng-rutas
```

### Tema 3: Subir de nivel · Intermedio · 30 min

**Nivel 1 · Un dato en la dirección.**

```animacion
ng-parametro
```

**Nivel 2 · El error más común.** Ir a una dirección que no está en las rutas.

```animacion
ng-ruta-404
```

**Nivel 3 · El orden importa.** Angular revisa las rutas de arriba hacia abajo y se queda con la primera que coincide.

```pasos
titulo: Por qué '**' va al final
paso: **Las rutas** son `''`, `'productos'`, `'productos/:id'` y `'**'`, en ese orden.
paso: **Para /productos/7** revisa `''` (no), `'productos'` (no: sobra el 7) y `'productos/:id'` (sí). Muestra Detalle.
paso: **Si `'**'` estuviera primero,** coincidiría con todo y ninguna otra página se vería nunca.
paso: **La regla.** Primero las rutas exactas, después las que tienen `:dato` y al final `'**'`.
```

**Nivel 4 · En tu computador.** `ng new` ya deja listo `app.routes.ts` (vacío), `provideRouter(routes)` en `app.config.ts` y `<router-outlet />` en `app.html`. Solo agregas las rutas, `withComponentInputBinding()` si vas a leer `:id` con `input()`, y `RouterLink` en los `imports` de cada componente que tenga enlaces.

```pasos
titulo: Agregar las rutas en tu aplicación
paso: **Crear las páginas.** `ng g c inicio` y `ng g c productos`.
paso: **Escribir las rutas** en `app.routes.ts`: `{ path: '', component: Inicio }` y `{ path: 'productos', component: Productos }`, con sus `import`.
paso: **Agregar los enlaces** en `app.html`: `<a routerLink="/productos">Productos</a>`, y `RouterLink` en `imports` de `app.ts`.
paso: **Probar.** Con `npm start`, toca el enlace: la dirección cambia a `/productos` y el componente también.
```

### Tema 4: Tu práctica · Intermedio · 20 min

Escribe el código tal cual; no importan los espacios ni las mayúsculas.

```practica
id: ng7-e1
tipo: escalon
nivel: 1
pregunta: Escribe la ruta que muestra el componente `Contacto` en la dirección `/contacto`.
texto: { path: 'contacto', component: Contacto },
texto: { path: 'contacto', component: Contacto }
texto: { path: "contacto", component: Contacto },
pista: Como la ruta de productos.
paso: Cada ruta tiene `path` (sin la barra inicial) y `component`.
paso: Respuesta: `{ path: 'contacto', component: Contacto },`.
```

```practica
id: ng7-e2
tipo: escalon
nivel: 2
pregunta: Escribe el enlace que lleva a `/contacto` con el texto «Escríbenos».
texto: <a routerLink="/contacto">Escríbenos</a>
pista: Como los enlaces del `<nav>`.
paso: Se usa `routerLink` con la dirección completa.
paso: Respuesta: `<a routerLink="/contacto">Escríbenos</a>`.
```

```practica
id: ng7-e3
tipo: escalon
nivel: 3
pregunta: Escribe la ruta para `/usuarios/` seguido de un `id`, que muestra el componente `Perfil`.
texto: { path: 'usuarios/:id', component: Perfil },
texto: { path: 'usuarios/:id', component: Perfil }
pista: Nivel 1: `:id`.
paso: El hueco de la dirección se escribe `:id`.
paso: Respuesta: `{ path: 'usuarios/:id', component: Perfil },`.
```

```practica
id: ng7-e4
tipo: escalon
nivel: 4
pregunta: En `Perfil`, escribe el campo que recibe ese `id`.
texto: id = input('');
texto: id = input("");
texto: id = input.required<string>();
pista: Nivel 1: llega como un input con el mismo nombre.
paso: Con `withComponentInputBinding()`, `:id` llega a un input llamado `id`.
paso: Respuesta: `id = input('');`.
```

```practica
id: ng7-e5
tipo: escalon
nivel: 5
pregunta: En la consola sale `NG04002: Cannot match any routes. URL Segment: 'ayuda'`. ¿Qué falta?
opciones:
- Importar `RouterLink`
- [x] Una ruta para `ayuda`, o una ruta `'**'` al final
- Reiniciar `npm start`
pista: Nivel 2.
paso: Ninguna ruta coincide con `ayuda`.
paso: Se agrega `{ path: 'ayuda', … }` o, para cualquier dirección desconocida, `{ path: '**', … }` al final.
```

### Tema 5: ¿Qué método es? · Intermedio · 5 min

```practica
id: ng7-mix1
tipo: mezcla
nivel: 2
pregunta: Cada producto necesita su propia dirección que se pueda compartir. ¿Qué usas?
opciones:
- Un `@if` por producto
- [x] Una ruta `productos/:id`
- Un `output`
pista: Una dirección distinta por producto.
paso: Una dirección que se puede compartir es una ruta.
paso: Con `:id` una sola ruta sirve para todos los productos.
```

```practica
id: ng7-mix2
tipo: mezcla
nivel: 3
pregunta: Un panel que se abre y se cierra dentro de la misma página. ¿Qué usas?
opciones:
- Una ruta nueva
- [x] Un `@if` con un signal
- `path: '**'`
pista: ¿Cambia la dirección?
paso: Si no hace falta una dirección propia, no es una ruta.
paso: Mostrar u ocultar dentro de la página es `@if` (capítulo 3).
```

```practica
id: ng7-mix3
tipo: mezcla
nivel: 3
pregunta: El enlace `<a routerLink="/productos">` no hace nada y no sale ningún error. ¿Qué revisas primero?
opciones:
- [x] Que `RouterLink` esté en `imports` del componente
- Que exista `path: '**'`
- Que el servicio tenga `@Service()`
pista: Sin importar, `routerLink` es un atributo común.
paso: Sin `RouterLink` en `imports`, Angular no sabe que `routerLink` es suyo.
paso: Queda como un atributo común y el enlace no navega.
```

### Tema 6: De la documentación · Intermedio · 10 min

En [Definir rutas](https://angular.dev/guide/routing/define-routes) (en inglés) vas a reconocer:

- `{path: 'user/:id', component: UserProfile}`: una ruta con dato, como el nivel 1.
- `{path: '**', component: NotFound},` con el comentario «Wildcard - always last» («comodín: siempre al final»): el nivel 2 y el nivel 3.
