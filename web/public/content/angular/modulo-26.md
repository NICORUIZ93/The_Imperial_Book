# Módulo 26: Gestión de estado global

**Objetivo:** compartir datos entre componentes lejanos (como el carrito de la panadería) con un servicio con signals, con NgRx Store y Effects, y con NgRx SignalStore, y saber cuándo vale la pena cada uno.

**Fuente:** documentación oficial de Angular 22 (angular.dev) y de NgRx 22 (ngrx.io). Probado el 8 de diciembre de 2026 con Angular 22.3 y `@ngrx/store`, `@ngrx/effects` y `@ngrx/signals` 22.0.1: dos componentes con signals separados, el servicio compartido, el store con acciones, reducer y selectores, un efecto que pide `public/productos.json`, SignalStore, el peso de cada opción con `ng build` y los errores al mutar el estado y al olvidar `provideStore`.

En cada ejemplo, el último paso tiene el código completo: escríbelo en tu aplicación (carpeta `src/app`, capítulo 0) y guarda; tu página debe verse igual.

## Aprende construyendo

### Tema 1: El problema del estado compartido · Básico · 10 min

#### Explicación

El **estado** son los datos que la aplicación recuerda mientras está abierta: qué hay en el carrito, quién inició sesión. Es **estado compartido** cuando varios componentes lejanos necesitan el mismo dato, como el encabezado (que cuenta los productos) y el catálogo (que los agrega). Si cada uno guarda su propio signal, son dos carritos distintos y nunca coinciden.

#### Ejemplos

```animacion
a26-problema
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Por qué input y output no alcanzan
paso: Con `input()` y `output()` (capítulo de comunicación entre componentes) un dato pasa de padre a hijo y de hijo a padre.
paso: Si el catálogo está tres niveles abajo y el encabezado en otra rama, el dato tendría que subir y bajar por cada componente intermedio.
paso: Esos intermedios no usan el carrito; solo lo pasan. Por eso el estado compartido se saca a un lugar aparte: un store.
```

### Tema 2: Un servicio con signals como store · Básico · 15 min

#### Explicación

Un **store** (almacén) es un solo lugar donde vive el estado compartido. La forma más simple en Angular es un servicio con `providedIn: 'root'`, que existe una sola vez, con un `signal` privado y métodos para cambiarlo. Los componentes lo piden con `inject()` y todos leen el mismo dato. Es un repaso del capítulo de servicios: no necesitas ninguna librería.

#### Ejemplos

```animacion
a26-servicio
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Agregar el total
paso: En `CarritoService`, cambia la lista a `signal<Producto[]>([])`, con `Producto` de `id`, `nombre` y `precio`.
paso: Agrega `readonly total = computed(() => this.items().reduce((suma, p) => suma + p.precio, 0));`.
paso: En el encabezado, `Total: {{ carrito.total() }}`: con un Pan de bono y una Mantecada dice 5500.
```

```pasos
titulo: Ejemplo 2 · Un método para vaciar
paso: En el servicio: `vaciar() { this.items.set([]); }`.
paso: En el catálogo: `<button (click)="carrito.vaciar()">Vaciar</button>`.
paso: Al tocarlo, el encabezado vuelve a «Carrito: 0 productos · Total: 0».
```

### Tema 3: NgRx Store: createAction y props · Intermedio · 15 min

#### Explicación

**NgRx Store** es una librería que organiza el estado con reglas fijas. Nada cambia el estado directamente: los componentes envían **acciones** (actions), avisos de algo que pasó. `createAction` crea una acción con un nombre único, por convención `[De dónde] Qué pasó`. Si el aviso lleva datos, `props<{ … }>()` dice cuáles.

#### Ejemplos

```animacion
a26-acciones
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Instalar y crear el archivo
paso: Instala la librería: `npm install @ngrx/store`.
paso: Crea la carpeta `src/app/carrito` y dentro el archivo `carrito.actions.ts`.
paso: Escribe las dos acciones de la animación: `agregarProducto` con `props<{ producto: Producto }>()` y `vaciarCarrito` sin datos.
```

### Tema 4: NgRx Store: createReducer y on · Intermedio · 15 min

#### Explicación

Un **reducer** es una función que recibe el estado actual y una acción, y devuelve el estado nuevo. `createReducer` recibe el estado inicial y una lista de `on(acción, función)`: una respuesta por cada acción. La regla de oro: el reducer nunca modifica el estado que recibe; devuelve una copia con el cambio.

#### Ejemplos

```animacion
a26-reducer
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Leer el spread
paso: `{ ...state, items: [...state.items, producto] }` crea un objeto nuevo.
paso: `...state` copia todos los campos del estado viejo.
paso: `items: [...state.items, producto]` reemplaza la lista por una nueva con los productos de antes más el nuevo.
```

### Tema 5: provideStore, createSelector y selectSignal · Intermedio · 20 min

#### Explicación

`provideStore({ carrito: carritoReducer })`, en `app.config.ts`, crea el store y le asigna a cada parte del estado su reducer. Un **selector** es una función que saca un dato del estado: `createFeatureSelector` toma una parte y `createSelector` calcula algo con ella, como la cantidad. En el componente, `store.selectSignal(selector)` lo entrega como signal y `store.dispatch(acción)` envía una acción.

#### Ejemplos

```animacion
a26-store
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · select contra selectSignal
paso: `this.store.select(selectCantidad)` devuelve un Observable, que en la plantilla se lee con el pipe `async`.
paso: `this.store.selectSignal(selectCantidad)` devuelve un signal, que se lee con `cantidad()` como todo lo de este curso.
paso: En proyectos nuevos usa `selectSignal`; `select` lo verás en proyectos que ya existían.
```

```pasos
titulo: Ejemplo 2 · Si olvidas provideStore
paso: Borra la línea `provideStore({ carrito: carritoReducer })` de `app.config.ts`.
paso: La página queda en blanco y la consola (F12) dice: ``NG0201: No provider found for `InjectionToken @ngrx/store Root Store Provider`.``
paso: Quiere decir que algún componente pidió el `Store` y nadie lo registró. Vuelve a poner la línea.
```

### Tema 6: NgRx Effects: createEffect y provideEffects · Avanzado · 25 min

#### Explicación

Un reducer debe responder al instante; no puede esperar a un servidor. Para eso están los **efectos** (effects): funciones que escuchan acciones y hacen trabajo que tarda, como una petición HTTP. `createEffect` crea uno; `ofType` elige qué acción escuchar; la respuesta se convierte en otra acción. `provideEffects` los activa. Se instala aparte: `npm install @ngrx/effects`.

#### Ejemplos

```animacion
a26-effects
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · El servidor de práctica
paso: Crea `public/productos.json` con Pan de bono (2500), Almojábana (2200) y Mantecada (3000), cada uno con `id`, `nombre` y `precio`.
paso: En el reducer agrega `productos: Producto[]` al estado y `on(productosCargados, (state, { productos }) => ({ ...state, productos }))`.
paso: En el catálogo, en el `constructor`, envía `this.store.dispatch(cargarProductos());` y recorre `productos()` con `@for`: aparecen los tres botones.
```

```pasos
titulo: Ejemplo 2 · Por qué exhaustMap y catchError
paso: `exhaustMap` ignora nuevos `cargarProductos` mientras el primero no termine: así no se repite la petición si alguien toca dos veces.
paso: `catchError` convierte cualquier falla en la acción `errorAlCargar`.
paso: Sin `catchError`, el primer error apaga el efecto y ya no vuelve a escuchar.
```

### Tema 7: NgRx SignalStore · Intermedio · 20 min

#### Explicación

**SignalStore** (paquete `@ngrx/signals`) es la opción moderna y más corta de NgRx: un servicio armado por piezas. `withState` pone el estado y lo convierte en signals, `withComputed` agrega valores calculados, `withMethods` agrega funciones, y dentro de ellas `patchState` cambia solo los campos que le indiques. No hay acciones ni reducers aparte.

#### Ejemplos

```animacion
a26-signal-store
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Leer un campo del estado
paso: `withState({ items: [] as Producto[] })` crea el signal `items`.
paso: En la plantilla, `{{ carrito.items().length }}` da lo mismo que `carrito.cantidad()`.
paso: Desde afuera no se puede escribir `carrito.items.set(…)`: el estado solo cambia con los métodos de `withMethods`.
```

### Tema 8: Cuándo se justifica NgRx · Intermedio · 10 min

#### Explicación

Cada opción resuelve el mismo problema con más estructura y más peso. Un servicio con signals basta para la mayoría de aplicaciones pequeñas y medianas. SignalStore suma orden casi sin peso. NgRx Store con Effects sirve cuando muchas personas trabajan en una aplicación grande y necesitan reglas fijas y un registro de cada acción; a cambio, más archivos y más kilobytes.

#### Ejemplos

```animacion
a26-cuando-ngrx
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Elegir para la panadería
paso: Un carrito y una lista de productos, una sola persona programando: servicio con signals.
paso: Si el carrito crece (cupones, envío, varias tiendas) y quieres todo ordenado en un archivo: SignalStore.
paso: Si el proyecto es de un equipo grande que ya usa NgRx Store: sigue sus reglas y agrega acciones, reducers y efectos.
```

### Tema 9: El error más común: mutar el estado · Intermedio · 10 min

#### Explicación

**Mutar** es cambiar un objeto que ya existe, como con `push`. En un reducer está prohibido, porque NgRx compara el estado viejo con el nuevo para saber si algo cambió. En modo desarrollo, NgRx congela el estado y el `push` lanza un error en la consola. En producción no hay error: la pantalla simplemente no se actualiza.

#### Ejemplos

```animacion
a26-mutar
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Lo mismo en SignalStore
paso: En `withMethods`, `patchState(store, (state) => ({ items: [...state.items, producto] }))` crea una lista nueva.
paso: Es la misma regla del reducer: copiar y agregar, nunca `push`.
paso: Si haces `state.items.push(producto)` y devuelves esa misma lista, no sale ningún error, pero `cantidad()` se queda en 0: el signal no se entera del cambio.
```
