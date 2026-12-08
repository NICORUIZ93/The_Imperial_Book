# Módulo 9: Ciclo de vida y @defer

**Objetivo:** ejecutar código en el momento justo de la vida de un componente (al nacer, al dibujarse y antes de desaparecer) y cargar partes de la página solo cuando hacen falta con `@defer`.

**Fuente:** documentación oficial de Angular 22 (angular.dev). Probado el 8 de diciembre de 2026 con Angular 22.3: cada ejemplo se construyó con `ng build` y se recorrió en el navegador mirando la consola; los tiempos de `@loading` se midieron con la red lenta y `@error` con la descarga bloqueada; los tamaños y errores son los que dio `ng build`.

En cada ejemplo, el último paso tiene el código completo: escríbelo en tu aplicación (carpeta `src/app`, capítulo 0) y guarda; tu página debe verse igual.

## Aprende construyendo

### Tema 1: ngOnInit · Básico · 15 min

#### Explicación

Un componente tiene un **ciclo de vida** (lifecycle): nace, se dibuja, cambia y al final se destruye. Angular avisa en cada momento llamando métodos con nombres fijos, los **hooks** (ganchos). `ngOnInit` se llama una sola vez, después de que el padre pasó los inputs: es el lugar para el código de arranque que necesita esos datos.

#### Ejemplos

```animacion
a09-ngoninit
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Ver el orden en la consola
paso: En `producto.ts`, además de `ngOnInit`, agrega `constructor() { console.log('Creando un producto'); }`. Este no lee ningún input.
paso: Abre la página y la consola con F12.
paso: Sale «Creando un producto», «Creando un producto», «Listo: Pan de bono», «Listo: Almojábana». Primero se crean los dos; después, con los inputs ya puestos, corre `ngOnInit` de cada uno.
```

### Tema 2: ngOnDestroy · Básico · 15 min

#### Explicación

`ngOnDestroy` se llama justo antes de que Angular quite el componente de la página: cuando un `@if` se vuelve falso o cuando cambias de ruta. Sirve para limpiar lo que el componente dejó andando, como un reloj de `setInterval`. Si no se limpia, sigue funcionando en segundo plano: eso se llama **fuga de memoria** (memory leak).

#### Ejemplos

```animacion
a09-ngondestroy
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Abrir la oferta otra vez
paso: En `app.html`, al lado del otro botón: `<button (click)="verOferta.set(true)">Abrir oferta</button>`.
paso: Cierra la oferta. La consola dice «Oferta cerrada».
paso: Ábrela otra vez. La oferta vuelve a empezar en 60 segundos.
paso: Es un componente nuevo: el `@if` creó otro `Oferta`, con su propio `ngOnInit` y su propio reloj.
```

### Tema 3: DestroyRef · Intermedio · 15 min

#### Explicación

**DestroyRef** es otra forma de recibir el aviso de destrucción. Se pide con `inject(DestroyRef)` y con `onDestroy(() => …)` se registra la limpieza. La ventaja: arrancar el reloj y su limpieza quedan juntos, en el mismo sitio. Para suscripciones de **RxJS**, la librería de flujos de datos que trae Angular, el atajo es `takeUntilDestroyed()`.

#### Ejemplos

```animacion
a09-destroyref
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Dónde se puede usar takeUntilDestroyed()
paso: Mueve el código del constructor a un método `ngOnInit() { … }` y abre la página.
paso: La consola muestra `` NG0203: takeUntilDestroyed() can only be used within an injection context such as a constructor, a factory function, a field initializer, or a function used with `runInInjectionContext`. ``
paso: El **contexto de inyección** es el momento en que se crea la clase: el constructor o la línea donde se declara una propiedad. `inject()` tiene la misma regla.
paso: Devuelve el código al constructor y el error desaparece.
```

### Tema 4: afterNextRender y afterEveryRender · Intermedio · 15 min

#### Explicación

Algunas tareas necesitan la página ya dibujada: poner el cursor en un campo, medir el alto de una caja. `afterNextRender(() => …)` corre una sola vez, cuando Angular termina de dibujar. `afterEveryRender(() => …)` corre después de cada dibujo. Los dos se escriben en el constructor y solo corren en el navegador.

#### Ejemplos

```animacion
a09-after-render
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Por qué no en el constructor
paso: Prueba poner `this.campo().nativeElement.focus();` directo en el constructor, sin `afterNextRender`.
paso: `ng build` responde: `` NG8118: `campo` is a required `viewChild` and does not have a value in this context. ``
paso: Al ejecutarse el constructor, el `<input>` todavía no existe. Dentro de `afterNextRender` ya existe, y el cursor queda en el buscador.
```

### Tema 5: @defer · Básico · 15 min

#### Explicación

Al abrir la aplicación, el navegador descarga su código. `@defer { … }` es un **bloque diferible** (deferrable view): lo que va adentro se descarga y se dibuja después, en un archivo aparte llamado **lazy chunk** (trozo perezoso). Así la página inicial pesa menos y abre antes. Los componentes de adentro deben usarse solo dentro del `@defer`.

#### Ejemplos

```animacion
a09-defer
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · El error que no avisa
paso: Además del `@defer`, escribe `<app-comentarios />` al final de `app.html`.
paso: `ng build` termina sin errores ni avisos.
paso: Pero ya no aparece «Lazy chunk files»: como `Comentarios` también se usa afuera, su código vuelve al inicial.
paso: Bórralo de afuera y `ng build` vuelve a mostrar `comentarios` como Lazy chunk. Revisa siempre esa lista.
```

### Tema 6: Disparadores de @defer · Básico · 15 min

#### Explicación

El **disparador** (trigger) dice cuándo se carga el bloque. Los más usados: `on viewport` (cuando aparece en pantalla), `on interaction` (cuando tocan el placeholder), `on idle` (cuando el navegador queda desocupado), `on timer(2s)` (después de un tiempo) y `when condición` (cuando una condición se vuelve verdadera). Si no escribes ninguno, Angular usa `on idle`.

#### Ejemplos

```animacion
a09-defer-disparadores
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Dos disparadores a la vez
paso: Separa los disparadores con punto y coma: `@defer (on interaction; on timer(3s)) { <app-comentarios /> } @placeholder { <button>Ver comentarios</button> }`.
paso: Si tocas «Ver comentarios», cargan de una.
paso: Si no tocas nada, cargan solos a los 3 segundos. Gana el primero que ocurra.
```

```pasos
titulo: Ejemplo 2 · when se cumple una sola vez
paso: Al ejemplo de `when` agrégale `<button (click)="verComentarios.set(false)">Ocultar</button>`.
paso: Toca «Mostrar comentarios»: aparecen.
paso: Toca «Ocultar»: siguen ahí. Un `@defer` carga una sola vez y no se devuelve. Para mostrar y esconder, se usa `@if` (capítulo 7).
```

### Tema 7: @placeholder, @loading y @error · Intermedio · 15 min

#### Explicación

Un `@defer` puede tener tres bloques más. `@placeholder` se ve antes de que empiece la carga. `@loading` se ve mientras se descarga; con `after 100ms` no aparece si la carga es rápida y con `minimum 1s` se queda al menos un segundo, para que no parpadee. `@error` se ve si la descarga falla.

#### Ejemplos

```animacion
a09-defer-loading
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Lo que pasó con una descarga de medio segundo
paso: A los 50 ms del toque: todavía el placeholder, «Ver comentarios». Aún no se cumplen los 100 ms de `after`.
paso: A los 300 ms: «Cargando comentarios…».
paso: A los 900 ms: sigue «Cargando comentarios…», aunque los comentarios ya llegaron. Es el `minimum 1s`.
paso: A los 1300 ms: los comentarios.
```

```pasos
titulo: Ejemplo 2 · Por qué con npm start no se ve el @loading
paso: Con `npm start`, la consola muestra: `` NG0751: Angular has detected that this application contains `@defer` blocks and the hot module replacement (HMR) mode is enabled. All `@defer` block dependencies will be loaded eagerly. ``
paso: **HMR** (reemplazo en caliente) es lo que actualiza la página al guardar. Mientras está activo, Angular descarga el código de los `@defer` desde el principio: los disparadores funcionan, pero `@loading` y `@error` no alcanzan a verse.
paso: Para probarlos, detén el servidor con Ctrl+C y arráncalo sin HMR: `npx ng serve --no-hmr`.
```

```pasos
titulo: Ejemplo 3 · Ver el @error en tu computador
paso: Con `npx ng serve --no-hmr` corriendo, abre la página y las herramientas del navegador con F12.
paso: En la pestaña **Network** (Red), cambia «No throttling» por «Offline».
paso: Toca «Ver comentarios»: se ve «No se pudieron cargar los comentarios».
```

### Tema 8: El error más común: @defer sin @placeholder · Básico · 10 min

#### Explicación

`on viewport` y `on interaction` vigilan el `@placeholder`: miran si está en pantalla o si lo tocaron. Si el bloque no tiene `@placeholder`, `ng build` se detiene con el error **NG8019**. `on idle`, `on timer` y `when` no lo necesitan.

#### Ejemplos

```animacion
a09-defer-sin-placeholder
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Leer el mensaje
paso: `Trigger with no target`: un disparador sin elemento que vigilar.
paso: `can only be placed on an @defer that has a @placeholder block`: solo vale en un `@defer` que tenga `@placeholder`.
paso: `src/app/app.html:1:8`: la línea 1 de `app.html`, donde está `on viewport`.
```
