# Módulo 11: Signals avanzados

**Objetivo:** usar `linkedSignal()` para datos que dependen de otro pero que la persona puede cambiar, leer sin crear dependencias con `untracked()`, trabajar con la página ya dibujada con `afterRenderEffect()`, cargar datos con `resource()` y sus estados, y proteger un signal con `asReadonly()`.

**Fuente:** documentación oficial de Angular 22 (angular.dev). Probado el 8 de diciembre de 2026 con Angular 22.3: cada ejemplo se construyó con `ng build` y se recorrió en el navegador mirando la consola; los estados de `resource()` se vieron con la red lenta y con un archivo que no existe; los errores TS2339, TS2341 y TS2769 son los que dio el compilador.

En cada ejemplo, el último paso tiene el código completo: escríbelo en tu aplicación (carpeta `src/app`, capítulo 0) y guarda; tu página debe verse igual.

## Aprende construyendo

### Tema 1: linkedSignal() · Intermedio · 20 min

#### Explicación

Un **linkedSignal** (signal enlazado) es un signal que se puede cambiar con `set` y `update`, como uno normal, pero que además vuelve a calcular su valor cada vez que cambia otro signal. Con `source` dices qué signal vigilar y con `computation` qué valor tomar en ese momento. Sirve para estados que la persona elige y que deben reiniciarse, como la cantidad al cambiar de producto.

#### Ejemplos

```animacion
a11-linked-signal
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Por qué no sirve un computed
paso: Prueba la cantidad como `cantidad = computed(() => { this.producto(); return 1; });`.
paso: Al reiniciarse con el producto funciona, pero el botón «Uno más» ya no compila.
paso: `ng build` responde: `TS2339: Property 'update' does not exist on type 'Signal<number>'.` Un computed no se puede cambiar; un linkedSignal sí.
```

```pasos
titulo: Ejemplo 2 · La forma corta
paso: En `app.ts`: `productos = signal(['Pan de bono', 'Almojábana', 'Mantecada']);`.
paso: El elegido empieza en el primero: `elegido = linkedSignal(() => this.productos()[0]);`. Cuando solo se pasa una función, ella hace de `source` y de `computation` a la vez.
paso: Un botón lo cambia: `(click)="elegido.set('Mantecada')"`. La página muestra «Elegido: Mantecada».
paso: Otro botón cambia la lista: `(click)="productos.set(['Almojábana', 'Mantecada'])"`. El elegido vuelve al primero de la lista nueva: «Almojábana».
```

```pasos
titulo: Ejemplo 3 · Conservar la elección si todavía existe
paso: `computation` recibe dos datos: el valor nuevo de `source` y `anterior`, con lo que había antes (o `undefined` la primera vez).
paso: En `app.ts`: `ultimo = linkedSignal<string[], string>({ source: this.productos, computation: (lista, anterior) => anterior && lista.includes(anterior.value) ? anterior.value : lista[0] });`.
paso: `<string[], string>` dice los dos tipos: el de `source` (una lista de textos) y el del linkedSignal (un texto).
paso: Elige «Mantecada» y cambia la lista a `['Almojábana', 'Mantecada']`: «Mantecada» sigue elegida porque todavía está en la lista.
```

### Tema 2: untracked() · Intermedio · 10 min

#### Explicación

Dentro de un `effect` o un `computed`, cada signal que lees se vuelve una **dependencia**: si cambia, todo corre otra vez. `untracked(signal)` lee el valor sin volverlo dependencia. Sirve cuando necesitas un dato solo para mirarlo, pero no quieres que sus cambios disparen nada.

#### Ejemplos

```animacion
a11-untracked
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · La misma prueba sin untracked
paso: Cambia `${untracked(this.cliente)}` por `${this.cliente()}` en el effect.
paso: Toca «Uno más», «Cliente Luis» y otra vez «Uno más».
paso: Ahora la consola tiene cuatro líneas: «Pedido: 1 panes para Ana», «Pedido: 2 panes para Ana», «Pedido: 2 panes para Luis» y «Pedido: 3 panes para Luis». Cambiar el cliente también disparó el effect.
```

### Tema 3: afterRenderEffect() · Avanzado · 15 min

#### Explicación

`afterRenderEffect()` es un effect que espera a que Angular termine de dibujar la página. Como `effect()`, vuelve a correr cuando cambian los signals que leyó; como `afterEveryRender()`, corre con la página ya actualizada. Úsalo cuando la reacción necesita el HTML nuevo: medir, desplazar o enfocar algo.

#### Ejemplos

```animacion
a11-after-render-effect
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Bajar hasta el último producto
paso: Cambia el contenido del `afterRenderEffect` por estas dos líneas: `this.carrito();` y `this.lista().nativeElement.lastElementChild?.scrollIntoView();`.
paso: La primera solo lee el carrito para que el efecto corra cada vez que cambie. La segunda busca el último `<li>` de la lista y desplaza la página hasta él.
paso: Agrega muchos productos: la página baja sola hasta el último. Con `effect()` bajaría hasta el penúltimo, porque el nuevo `<li>` aún no existe.
```

### Tema 4: resource() · Intermedio · 20 min

#### Explicación

Un **resource** (recurso) guarda en signals un dato que llega **asíncrono**, es decir, más tarde, como la respuesta de un servidor. Tiene dos partes: `params`, una función que dice qué pedir, y `loader`, una función `async` que lo trae y lo devuelve. Cada vez que `params` cambia, el `loader` corre otra vez. En Angular 22 la primera opción se llama `params`; en versiones viejas se llamaba `request`.

#### Ejemplos

```animacion
a11-resource
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · La opción vieja request ya no existe
paso: Si copias un ejemplo viejo con `request: () => this.id()` y `loader: async ({ request }) => …`, `ng build` falla.
paso: El primer mensaje: `TS2769: No overload matches this call.` y más abajo `Object literal may only specify known properties, and 'request' does not exist in type`.
paso: Se arregla cambiando las dos palabras `request` por `params`.
```

```pasos
titulo: Ejemplo 2 · No pedir nada todavía
paso: Haz que el id empiece vacío: `id = signal('');`.
paso: Cambia `params` por `params: () => this.id() || undefined,`. Si el id está vacío, `params` devuelve `undefined`.
paso: Con `params` en `undefined`, el loader no corre y `status()` vale `idle` (quieto).
paso: Al tocar «Mantecada», el id cambia, el loader corre y aparece «Mantecada: 3000».
```

### Tema 5: Estados de resource(): value(), isLoading(), error(), status() y reload() · Intermedio · 15 min

#### Explicación

Un resource avisa qué está pasando con varios signals. `value()` es el dato; `hasValue()` dice si ya hay uno. `isLoading()` es `true` mientras espera. `error()` trae el error si el loader falló. `status()` resume todo en una palabra: `idle`, `loading`, `reloading`, `resolved`, `error` o `local` (si lo cambiaste tú con `set`). `reload()` vuelve a pedir lo mismo.

#### Ejemplos

```animacion
a11-resource-estados
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Lo que se vio con una respuesta que tarda 0,8 segundos
paso: Al abrir: «Estado: loading / cargando: true» y ningún producto.
paso: Al llegar la respuesta: «Estado: resolved / cargando: false» y «Pan de bono: 2500».
paso: Al tocar «Mantecada»: otra vez `loading`; el pan de bono desaparece mientras llega la mantecada.
paso: Al tocar «Recargar»: `reloading`, y la mantecada sigue a la vista hasta que llega la respuesta nueva.
```

```pasos
titulo: Ejemplo 2 · Ver la carga lenta en tu computador
paso: Con `npm start` corriendo, abre las herramientas del navegador con F12.
paso: En la pestaña **Network** (Red), cambia «No throttling» por «Slow 4G».
paso: Toca «Mantecada»: verás `loading` un momento antes de `resolved`.
```

### Tema 6: asReadonly() · Intermedio · 10 min

#### Explicación

`asReadonly()` devuelve una versión de **solo lectura** de un signal: muestra el mismo valor, pero no tiene `set` ni `update`. Se usa para que una clase guarde su signal como `private` (solo ella lo cambia) y entregue afuera la versión de lectura. Así los cambios pasan solo por sus métodos. Los resources también tienen `asReadonly()`.

#### Ejemplos

```animacion
a11-as-readonly
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Tocar el signal privado desde afuera
paso: En `app.html`: `<button (click)="carrito.items.set([])">Vaciar</button>`.
paso: `ng build` responde: `TS2341: Property 'items' is private and only accessible within class 'Carrito'.`
paso: Para vaciar, se agrega un método `vaciar()` dentro de la clase `Carrito`, que sí puede tocar `items`.
```

```pasos
titulo: Ejemplo 2 · Un resource de solo lectura
paso: En `app.ts`, nombra el resource `private cargador = resource({ … });`.
paso: Debajo: `producto = this.cargador.asReadonly();`.
paso: El HTML lee `producto.value()` igual que antes, pero `producto.reload()` ya no compila: `TS2339: Property 'reload' does not exist on type 'Resource<Producto | undefined>'.`
```

### Tema 7: El error más común: leer value() con el resource en error · Básico · 10 min

#### Explicación

Mientras un resource carga, `value()` vale `undefined`. Pero si el loader falló, `value()` no devuelve `undefined`: **lanza** un error, `ResourceValueError`, y lo que estaba en esa parte de la página deja de verse. Por eso se pregunta antes: primero `error()` y luego `hasValue()`.

#### Ejemplos

```animacion
a11-resource-error
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Leer el mensaje
paso: `ResourceValueError`: el error viene de leer el valor de un resource.
paso: `Resource is currently in an error state`: el resource está en estado de error.
paso: `(see Error.cause for details): No existe arepa`: la causa es el `Error` que lanzó tu loader, con tu mensaje.
```
