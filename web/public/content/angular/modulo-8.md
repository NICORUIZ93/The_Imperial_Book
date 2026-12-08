# Módulo 8: Datos de un servidor

**Objetivo:** traer datos de un servidor, mostrar «Cargando…» mientras llegan y un mensaje si fallan.

**Fuente:** documentación oficial de Angular 22. Se usa `httpResource`, que en Angular 22 es parte estable y no necesita configuración. Probado con Angular CLI 22.3.

En cada ejemplo, el último paso tiene el código completo: escríbelo en tu aplicación (carpeta `src/app`, capítulo 0) y guarda; tu página debe verse igual.

## Aprende construyendo

### Tema 1: Pedir datos con httpResource · Básico · 15 min

#### Explicación

Los datos de verdad (productos, usuarios, pedidos) viven en un servidor. `httpResource` los pide y avisa cuando llegan.

#### Ejemplos

```animacion
ng-http
```

#### Ejercicios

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

### Tema 2: Cargando y error · Básico · 15 min

#### Explicación

Siempre se muestran: un pedido tarda y puede fallar. Además, leer `value()` cuando el pedido falló rompe la página; por eso `error()` se revisa antes.

#### Ejemplos

```animacion
ng-http-estados
```

#### Ejercicios

```practica
id: ng8-e2
tipo: escalon
nivel: 2
pregunta: Escribe la línea que abre el `@if` que muestra «Cargando…» mientras `usuarios` espera.
texto: @if (usuarios.isLoading()) {
pista: Mira el ejemplo de este tema.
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
pista: Mira el ejemplo de este tema.
paso: Si falló, `error()` tiene el error.
paso: Respuesta: `} @else if (usuarios.error()) {`.
```

### Tema 3: Pedir según un dato · Básico · 15 min

#### Explicación



#### Ejemplos

```animacion
ng-http-signal
```

#### Ejercicios

```practica
id: ng8-e4
tipo: escalon
nivel: 4
pregunta: `pagina` es un signal. Escribe el campo `lista` que pide `/usuarios/` seguido de la página y `.json`, con comillas invertidas.
texto: lista = httpResource<Usuario[]>(() => `/usuarios/${this.pagina()}.json`);
pista: Mira el ejemplo de este tema.
paso: Dentro de comillas invertidas, `${...}` mete el valor.
paso: Respuesta: ``lista = httpResource<Usuario[]>(() => `/usuarios/${this.pagina()}.json`);``.
```

### Tema 4: El error más común · Básico · 15 min

#### Explicación

Una dirección mal escrita.

**Un servidor de verdad.** Lo único que cambia es la dirección.

#### Ejemplos

```animacion
ng-http-404
```

```pasos
titulo: De un archivo de prueba a una API
paso: **Con el archivo de prueba:** `httpResource<Producto[]>(() => '/productos.json')`.
paso: **Con una API**, por ejemplo la de Spring Boot del curso de microservicios: `httpResource<Producto[]>(() => 'http://localhost:8080/api/productos')`.
paso: **Si el navegador bloquea el pedido** y la consola dice CORS, es el servidor el que debe permitir la dirección `http://localhost:4200`. Se arregla en el servidor, no en Angular.
paso: **Lo demás no cambia:** `isLoading()`, `error()` y `value()` funcionan igual.
```

#### Ejercicios

```practica
id: ng8-e5
tipo: escalon
nivel: 5
pregunta: La consola dice `404 (Not Found)` al cargar los datos. ¿Qué revisas?
opciones:
- [x] Que la dirección esté bien escrita y exista en el servidor
- Que `httpResource` esté importado en `app.config.ts`
- Que el `@for` tenga `track`
pista: Mira el ejemplo de este tema.
paso: 404 es «no encontrado»: el servidor no tiene esa dirección.
paso: Casi siempre es la dirección mal escrita.
```
