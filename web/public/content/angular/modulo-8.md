# Módulo 8: Datos de un servidor

**Objetivo:** traer datos de un servidor, mostrar «Cargando…» mientras llegan y un mensaje si fallan.

**Fuente:** documentación oficial de Angular 22 ([Pedir datos con httpResource](https://angular.dev/guide/http/http-resource)). Se usa `httpResource`, que en Angular 22 es parte estable y no necesita configuración. Probado con Angular CLI 22.3.

## Aprende construyendo

### Tema 1: Antes necesitas · Básico · 5 min

Los capítulos [3](/curso/angular/3) (`@if`, `@else`, `@for`) y [1](/curso/angular/1) (signals).

```practica
id: ng8-pre1
tipo: gancho
nivel: 1
pregunta: ¿Qué bloque muestra algo cuando la condición de un `@if` no se cumple?
texto: @else
texto: } @else {
pista: Capítulo 3.
paso: Después del `@if` va `@else`.
paso: Respuesta: `} @else {`.
```

### Tema 2: Explicación · Básico · 15 min

```video
id: pendiente
```

Los datos de verdad (productos, usuarios, pedidos) viven en un servidor. `httpResource` los pide y avisa cuando llegan ([httpResource](https://angular.dev/guide/http/http-resource)).

```animacion
ng-http
```

### Tema 3: Subir de nivel · Intermedio · 35 min

**Nivel 1 · Cargando y error.** Siempre se muestran: un pedido tarda y puede fallar. Además, leer `value()` cuando el pedido falló rompe la página; por eso `error()` se revisa antes.

```animacion
ng-http-estados
```

**Nivel 2 · Pedir según un dato.**

```animacion
ng-http-signal
```

**Nivel 3 · El error más común.** Una dirección mal escrita.

```animacion
ng-http-404
```

**Nivel 4 · Un servidor de verdad.** Lo único que cambia es la dirección.

```pasos
titulo: De un archivo de prueba a una API
paso: **Con el archivo de prueba:** `httpResource<Producto[]>(() => '/productos.json')`.
paso: **Con una API**, por ejemplo la de Spring Boot del curso de microservicios: `httpResource<Producto[]>(() => 'http://localhost:8080/api/productos')`.
paso: **Si el navegador bloquea el pedido** y la consola dice CORS, es el servidor el que debe permitir la dirección `http://localhost:4200`. Se arregla en el servidor, no en Angular.
paso: **Lo demás no cambia:** `isLoading()`, `error()` y `value()` funcionan igual.
```

### Tema 4: Tu práctica · Intermedio · 20 min

Escribe el código tal cual; no importan los espacios ni las mayúsculas.

```practica
id: ng8-e1
tipo: escalon
nivel: 1
pregunta: Escribe el campo `usuarios` que pide `/usuarios.json`, una lista de `Usuario`.
texto: usuarios = httpResource<Usuario[]>(() => '/usuarios.json');
texto: usuarios = httpResource<Usuario[]>(() => "/usuarios.json");
pista: Como `productos` en la explicación.
paso: `httpResource<Tipo[]>(() => 'dirección')`.
paso: Respuesta: `usuarios = httpResource<Usuario[]>(() => '/usuarios.json');`.
```

```practica
id: ng8-e2
tipo: escalon
nivel: 2
pregunta: Escribe la línea que abre el `@if` que muestra «Cargando…» mientras `usuarios` espera.
texto: @if (usuarios.isLoading()) {
pista: Nivel 1.
paso: Mientras espera, `isLoading()` es `true`.
paso: Respuesta: `@if (usuarios.isLoading()) {`.
```

```practica
id: ng8-e3
tipo: escalon
nivel: 3
pregunta: Escribe la línea que abre el `@else if` para cuando el pedido de `usuarios` falló.
texto: } @else if (usuarios.error()) {
texto: @else if (usuarios.error()) {
pista: Nivel 1.
paso: Si falló, `error()` tiene el error.
paso: Respuesta: `} @else if (usuarios.error()) {`.
```

```practica
id: ng8-e4
tipo: escalon
nivel: 4
pregunta: `pagina` es un signal. Escribe el campo `lista` que pide `/usuarios/` seguido de la página y `.json`, con comillas invertidas.
texto: lista = httpResource<Usuario[]>(() => `/usuarios/${this.pagina()}.json`);
pista: Nivel 2.
paso: Dentro de comillas invertidas, `${...}` mete el valor.
paso: Respuesta: ``lista = httpResource<Usuario[]>(() => `/usuarios/${this.pagina()}.json`);``.
```

```practica
id: ng8-e5
tipo: escalon
nivel: 5
pregunta: La consola dice `404 (Not Found)` al cargar los datos. ¿Qué revisas?
opciones:
- [x] Que la dirección esté bien escrita y exista en el servidor
- Que `httpResource` esté importado en `app.config.ts`
- Que el `@for` tenga `track`
pista: Nivel 3.
paso: 404 es «no encontrado»: el servidor no tiene esa dirección.
paso: Casi siempre es la dirección mal escrita.
```

### Tema 5: ¿Qué método es? · Intermedio · 5 min

```practica
id: ng8-mix1
tipo: mezcla
nivel: 2
pregunta: Los productos están en una base de datos de un servidor. ¿Cómo los traes?
opciones:
- [x] `httpResource`
- Un `signal` con la lista escrita a mano
- Un `input`
pista: Están en otro computador.
paso: Hay que pedirlos por la red.
paso: Eso es `httpResource`.
```

```practica
id: ng8-mix2
tipo: mezcla
nivel: 3
pregunta: Al elegir otra categoría deben llegar sus productos. ¿Qué haces?
opciones:
- Crear un `httpResource` por categoría
- [x] Poner la categoría como signal dentro de la dirección
- Recargar la página
pista: Nivel 2.
paso: Si la dirección usa un signal, cambiarlo vuelve a pedir.
paso: Un solo `httpResource` sirve para todas las categorías.
```

```practica
id: ng8-mix3
tipo: mezcla
nivel: 3
pregunta: ¿Por qué revisar `error()` antes de leer `value()`?
opciones:
- Porque es más rápido
- [x] Porque leer `value()` cuando el pedido falló rompe la página
- No hace falta revisarlo
pista: Nivel 1.
paso: La documentación lo advierte: leer `value()` con error lanza un error.
paso: Por eso el orden es cargando, error y después los datos.
```

### Tema 6: De la documentación · Intermedio · 10 min

En [httpResource](https://angular.dev/guide/http/http-resource) (en inglés) vas a reconocer:

- ``user = httpResource(() => `/api/user/${userId()}`);``: una dirección que depende de un dato, como el nivel 2.
- `user.hasValue()`, `user.error()` y `user.isLoading()`: los estados del nivel 1.
