# Módulo 12: Datos de un servidor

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

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Cuántos llegaron
paso: Con la lista de productos ya pedida: `<p>{{ productos.value()?.length }} productos</p>`.
paso: `?.` es porque al principio todavía no hay lista (`undefined`): no se rompe, solo no muestra nada.
paso: Cuando llega `productos.json` con 2 productos, dice «2 productos».
```

```pasos
titulo: Ejemplo 2 · Un solo dato, no una lista
paso: En `public/tienda.json`: `{ "nombre": "Panadería La Espiga" }`.
paso: En la clase: `tienda = httpResource<{ nombre: string }>(() => '/tienda.json');`.
paso: En el HTML: `@if (tienda.hasValue()) { <h2>{{ tienda.value().nombre }}</h2> }`. Dentro del `@if` ya hay dato y no hace falta `?.`.
```

### Tema 2: Cargando y error · Básico · 15 min

#### Explicación

Siempre se muestran: un pedido tarda y puede fallar. Además, leer `value()` cuando el pedido falló rompe la página; por eso `error()` se revisa antes.

#### Ejemplos

```animacion
ng-http-estados
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un botón para reintentar
paso: Dentro del bloque del error: `<button (click)="productos.reload()">Reintentar</button>`.
paso: `reload()` hace el mismo pedido otra vez.
paso: Sirve cuando falló la conexión. Si la dirección está mal escrita, vuelve a fallar: eso se arregla en el código (tema 4).
```

### Tema 3: Pedir según un dato · Básico · 15 min

#### Explicación

A veces lo que se pide depende de algo que elige la persona: qué producto ver, qué página de resultados. Si la dirección de `httpResource` usa un signal, cada vez que el signal cambia se vuelve a pedir solo.

#### Ejemplos

```animacion
ng-http-signal
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Anterior y siguiente
paso: Con `id = signal(1);` y el `httpResource` que usa `id()`, agrega `<button (click)="id.set(id() + 1)">Siguiente</button>`.
paso: Y `<button (click)="id.set(id() - 1)" [disabled]="id() === 1">Anterior</button>`: en el primero no deja bajar a 0.
paso: Al tocar Siguiente, `id` pasa a 2 y se pide `/productos/2.json` sin escribir nada más.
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
