# Módulo 28: Rendimiento avanzado

**Objetivo:** mostrar listas enormes sin trabar el navegador, cargar imágenes de la forma correcta, dejar para después lo pesado, reutilizar filas con `track`, saber qué mide Angular DevTools y medir el peso de cada decisión con `ng build`.

**Fuente:** documentación oficial de Angular 22 (angular.dev) y de Angular CDK 22. Probado el 8 de diciembre de 2026 con Angular 22.3: 10 000 productos con `@for` y con `cdk-virtual-scroll-viewport` (filas contadas en la página con un navegador automático), `NgOptimizedImage` con sus mensajes reales, `@defer`, el aviso de `track`, los tamaños de `ng build` y el error al olvidar `CdkFixedSizeVirtualScroll`. Angular DevTools no se pudo usar aquí: es una extensión del navegador y el laboratorio no tiene pantalla.

En cada ejemplo, el último paso tiene el código completo: escríbelo en tu aplicación (carpeta `src/app`, capítulo 0) y guarda; tu página debe verse igual.

## Aprende construyendo

### Tema 1: Virtualización con CdkVirtualScrollViewport · Intermedio · 20 min

#### Explicación

Cada fila de una lista es un elemento que el navegador guarda en memoria y dibuja. Con 10 000 filas, la página se pone lenta. La **virtualización** (virtual scrolling) crea solo las filas que caben en pantalla y las recicla al bajar. El **CDK** (Component Dev Kit) de Angular la trae: `cdk-virtual-scroll-viewport` es la caja con scroll, `itemSize` el alto de cada fila y `*cdkVirtualFor` reemplaza al `@for`.

#### Ejemplos

```animacion
a28-virtual-scroll
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Contar las filas tú mismo
paso: Abre la página, presiona F12 y entra a la pestaña «Consola».
paso: Escribe `document.querySelectorAll('.fila').length` y presiona Enter.
paso: Con `@for` responde `10000`; con `cdk-virtual-scroll-viewport`, `15`.
```

```pasos
titulo: Ejemplo 2 · itemSize debe coincidir con el CSS
paso: `itemSize="40"` le dice al CDK que cada fila mide 40 píxeles.
paso: Por eso el estilo dice `.fila { height: 40px; }`: si las filas midieran otra cosa, el CDK calcularía mal cuáles se ven.
paso: Si cambias el alto de la fila en el CSS, cambia también `itemSize`.
```

### Tema 2: NgOptimizedImage · Básico · 15 min

#### Explicación

**NgOptimizedImage** es una directiva de `@angular/common` que carga imágenes de la forma recomendada. Se activa con `ngSrc` en lugar de `src`. Exige `width` y `height` (el tamaño real de la imagen) para que el navegador reserve el espacio y la página no salte al llegar la foto. Por defecto carga las imágenes con `loading="lazy"`; `priority` marca la imagen principal para que se pida primero.

#### Ejemplos

```animacion
a28-ng-optimized-image
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un tamaño que no coincide
paso: La foto `pan-de-bono.png` mide 800 × 600. Escribe `width="400" height="400"`.
paso: La consola (F12) muestra un aviso: `NG02952: … the aspect ratio of the image does not match the aspect ratio indicated by the width and height attributes.`
paso: Debajo dice `Intrinsic image size: 800w x 600h (aspect-ratio: 1.33).` y `Supplied width and height attributes: 400w x 400h (aspect-ratio: 1).`: la proporción no coincide. Vuelve a `width="800" height="600"`.
```

```pasos
titulo: Ejemplo 2 · Cuál imagen lleva priority
paso: Solo la imagen grande que se ve sin bajar (la foto principal del producto).
paso: Las fotos de la lista, más abajo, se quedan sin `priority`: se cargan con `loading="lazy"` cuando la persona llega a ellas.
paso: Si pones `priority` en todas, ninguna es prioritaria.
```

### Tema 3: @defer · Básico · 10 min

#### Explicación

Repaso del capítulo de `@defer`: lo que está dentro del bloque se descarga después, en un archivo aparte, y `@placeholder` se ve mientras tanto. `on idle` espera a que el navegador termine lo urgente; `on viewport`, a que el bloque aparezca en pantalla. Combinado con la virtualización, el catálogo grande ni siquiera viaja al abrir la página.

#### Ejemplos

```animacion
a28-defer
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Esperar a que se vea
paso: Cambia `@defer (on idle)` por `@defer (on viewport)`.
paso: Si el catálogo está abajo, su código se descarga cuando la persona baja hasta el `@placeholder`.
paso: `on viewport` necesita un `@placeholder`, que es lo que Angular vigila. Sin él, `ng build` falla con `NG8019: Trigger with no target can only be placed on an @defer that has a @placeholder block`.
```

### Tema 4: track en @for · Básico · 15 min

#### Explicación

`track` le dice a Angular cómo reconocer cada elemento de la lista. Cuando la lista cambia, Angular compara: lo que reconoce lo conserva, lo nuevo lo crea y lo que falta lo borra. Si usas `track p` (el objeto mismo) y la lista llega de nuevo del servidor, todos los objetos son nuevos y Angular rehace todas las filas. Con `track p.id`, las reconoce y las conserva.

#### Ejemplos

```animacion
a28-track
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Comprobar que las filas se conservan
paso: En la consola, antes de recargar: `document.querySelectorAll('.fila').forEach(e => e.marca = 1)`.
paso: Toca «Recargar» y escribe `[...document.querySelectorAll('.fila')].filter(e => e.marca).length`.
paso: Con `track p` responde `0` (todas son nuevas); con `track p.id` responde `3`.
```

```pasos
titulo: Ejemplo 2 · Cuándo usar $index
paso: `track $index` reconoce cada fila por su posición: la primera, la segunda…
paso: Sirve para listas que no cambian de orden ni tienen id, como las estrellas de una calificación.
paso: Para productos, pedidos o cualquier dato con id, usa el id.
```

### Tema 5: Angular DevTools · Intermedio · 10 min

#### Explicación

**Angular DevTools** es una extensión para Chrome y Firefox que agrega una pestaña «Angular» a las herramientas del navegador (F12). La pestaña «Components» muestra el árbol de componentes con sus inputs y signals. El **profiler** graba lo que haces y muestra cada ciclo de **detección de cambios**: cada vez que Angular revisó la pantalla, cuánto tardó y qué componentes revisó. En este capítulo no se pudo probar: el laboratorio no tiene navegador con pantalla.

#### Ejemplos

```pasos
titulo: Ejemplo 1 · Grabar con el profiler
paso: Instala «Angular DevTools» desde la tienda de extensiones de Chrome o Firefox.
paso: Abre tu aplicación con `ng serve` (la extensión no funciona con la versión de producción), presiona F12 y entra a la pestaña «Angular».
paso: En «Profiler», toca el botón de grabar, usa la página (agrega productos al carrito) y detén la grabación.
paso: Cada barra es un ciclo de detección de cambios; una barra alta es un ciclo lento. Al tocarla, ves qué componentes tomaron más tiempo.
```

```pasos
titulo: Ejemplo 2 · Qué buscar
paso: Un componente que aparece en todos los ciclos aunque no cambió es candidato a revisar.
paso: En Angular 22 los componentes ya usan `OnPush` por defecto (está escrito en la definición de `ChangeDetectionStrategy`): solo se revisan cuando cambia un input, un signal que leen o un evento suyo.
paso: Si un proyecto actualizado tiene `ChangeDetectionStrategy.Eager` (lo agrega `ng update` desde la 21), ese componente se revisa en cada ciclo: ahí suele estar la lentitud.
```

### Tema 6: Medir con ng build · Básico · 10 min

#### Explicación

Cada mejora tiene un precio, y `ng build` lo muestra en kilobytes. Mide antes y después de cada cambio, con el mismo comando, y compara la fila `Initial total`. La opción `--stats-json` guarda además un archivo con el detalle de qué código entró en cada trozo, para cuando no sepas de dónde salió el peso.

#### Ejemplos

```animacion
a28-medir
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un registro de pesos
paso: Antes de un cambio grande, corre `ng build` y copia la fila `Initial total` en un archivo de notas.
paso: Haz el cambio y vuelve a correr `ng build`.
paso: Si subió mucho (como los 73,66 kB del CDK), decide si vale la pena o si va dentro de un `@defer`.
```

### Tema 7: El error más común: itemSize sin CdkFixedSizeVirtualScroll · Intermedio · 10 min

#### Explicación

`cdk-virtual-scroll-viewport` funciona con tres piezas: el viewport, `*cdkVirtualFor` y **CdkFixedSizeVirtualScroll**, la directiva que lee `itemSize`. Si importas las piezas sueltas y olvidas esa última, el error dice que falta `itemSize` aunque esté escrito. La salida más simple es importar `ScrollingModule`, que trae las tres.

#### Ejemplos

```animacion
a28-error-virtual
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · El otro olvido: el alto
paso: Borra `.lista { height: 400px; }` de los estilos.
paso: No sale ningún error, pero la lista no se ve: el viewport mide 0 píxeles de alto.
paso: Vuelve a poner el alto. El viewport siempre necesita un tamaño fijo para saber cuántas filas caben.
```
