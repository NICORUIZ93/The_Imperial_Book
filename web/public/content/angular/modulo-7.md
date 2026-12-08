# Módulo 7: Rutas

**Objetivo:** que la aplicación tenga varias páginas, cada una con su dirección, y pasar de una a otra sin recargar.

**Fuente:** documentación oficial de Angular 22. Probado con Angular CLI 22.3.

En cada ejemplo, el último paso tiene el código completo: escríbelo en tu aplicación (carpeta `src/app`, capítulo 0) y guarda; tu página debe verse igual.

## Aprende construyendo

### Tema 1: Páginas con rutas · Básico · 15 min

#### Explicación

Una aplicación Angular es una sola página que cambia lo que muestra según la dirección. Las **rutas** dicen qué componente va con cada dirección.

#### Ejemplos

```animacion
ng-rutas
```

#### Ejercicios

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

### Tema 2: Un dato en la dirección · Básico · 15 min

#### Explicación



#### Ejemplos

```animacion
ng-parametro
```

#### Ejercicios

```practica
id: ng7-e3
tipo: escalon
nivel: 3
pregunta: Escribe la ruta para `/usuarios/` seguido de un `id`, que muestra el componente `Perfil`.
texto: { path: 'usuarios/:id', component: Perfil },
texto: { path: 'usuarios/:id', component: Perfil }
pista: Mira el ejemplo de este tema.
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
pista: Mira el ejemplo de este tema.
paso: Con `withComponentInputBinding()`, `:id` llega a un input llamado `id`.
paso: Respuesta: `id = input('');`.
```

### Tema 3: El error más común · Básico · 15 min

#### Explicación

Ir a una dirección que no está en las rutas.

**El orden importa.** Angular revisa las rutas de arriba hacia abajo y se queda con la primera que coincide.

**En tu computador.** `ng new` ya deja listo `app.routes.ts` (vacío), `provideRouter(routes)` en `app.config.ts` y `<router-outlet />` en `app.html`. Solo agregas las rutas, `withComponentInputBinding()` si vas a leer `:id` con `input()`, y `RouterLink` en los `imports` de cada componente que tenga enlaces.

#### Ejemplos

```animacion
ng-ruta-404
```

```pasos
titulo: Por qué '**' va al final
paso: **Las rutas** son `''`, `'productos'`, `'productos/:id'` y `'**'`, en ese orden.
paso: **Para /productos/7** revisa `''` (no), `'productos'` (no: sobra el 7) y `'productos/:id'` (sí). Muestra Detalle.
paso: **Si `'**'` estuviera primero,** coincidiría con todo y ninguna otra página se vería nunca.
paso: **La regla.** Primero las rutas exactas, después las que tienen `:dato` y al final `'**'`.
```

```pasos
titulo: Agregar las rutas en tu aplicación
paso: **Crear las páginas.** `ng g c inicio` y `ng g c productos`.
paso: **Escribir las rutas** en `app.routes.ts`: `{ path: '', component: Inicio }` y `{ path: 'productos', component: Productos }`, con sus `import`.
paso: **Agregar los enlaces** en `app.html`: `<a routerLink="/productos">Productos</a>`, y `RouterLink` en `imports` de `app.ts`.
paso: **Probar.** Con `npm start`, toca el enlace: la dirección cambia a `/productos` y el componente también.
```

#### Ejercicios

```practica
id: ng7-e5
tipo: escalon
nivel: 5
pregunta: En la consola sale `NG04002: Cannot match any routes. URL Segment: 'ayuda'`. ¿Qué falta?
opciones:
- Importar `RouterLink`
- [x] Una ruta para `ayuda`, o una ruta `'**'` al final
- Reiniciar `npm start`
pista: Mira el ejemplo de este tema.
paso: Ninguna ruta coincide con `ayuda`.
paso: Se agrega `{ path: 'ayuda', … }` o, para cualquier dirección desconocida, `{ path: '**', … }` al final.
```
