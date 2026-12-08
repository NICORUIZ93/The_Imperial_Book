# Módulo 7: Control de flujo nativo

**Objetivo:** decidir qué partes del HTML existen con `@if`, `@else if` y `@else`, repetir un elemento por cada dato de una lista con `@for` y `track`, usar `$index` y sus compañeros, mostrar un aviso con `@empty` cuando la lista está vacía y elegir entre varios casos con `@switch`.

**Fuente:** documentación oficial de Angular 22 (angular.dev). Probado el 8 de diciembre de 2026 con Angular 22.3: `@if` con `@else if`, `@else` y `as`, `@for` con `track` por id y por `$index`, `$index`, `$count`, `$first`, `$last`, `$even`, `$odd`, `let i = $index`, `@empty`, `@switch` con `@case` y `@default`, y los errores NG5002 (sin `track`, `@case` sin paréntesis y asignaciones en una condición).

En cada ejemplo, el último paso tiene el código completo: escríbelo en tu aplicación (carpeta `src/app`, capítulo 0) y guarda; tu página debe verse igual.

## Aprende construyendo

### Tema 1: @if y @else · Básico · 15 min

#### Explicación

El **control de flujo** (control flow) son bloques que empiezan con `@` y deciden qué partes del HTML existen. `@if (condición) { … }` dibuja su contenido solo cuando la condición es `true`; cuando es `false`, ese HTML no existe en la página. `@else { … }`, pegado al cierre, se dibuja en el caso contrario.

#### Ejemplos

```animacion
ng-if
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un carrito vacío
paso: En la clase: `cantidad = signal(0);`.
paso: En `app.html`: `@if (cantidad() === 0) {` `<p>Tu carrito está vacío</p>` `} @else {` `<p>Panes en el carrito: {{ cantidad() }}</p>` `}`.
paso: Debajo: `<button (click)="cantidad.update(n => n + 1)">Agregar pan</button>`.
paso: Guarda: dice «Tu carrito está vacío»; al primer toque cambia a «Panes en el carrito: 1».
```

```pasos
titulo: Ejemplo 2 · Guardar el resultado con as
paso: En la clase, una lista: `productos = signal([{ id: 1, nombre: 'Pan de bono' }]);`.
paso: En `app.html`: `@if (productos().find(p => p.id === 1); as encontrado) {` `<p>{{ encontrado.nombre }}</p>` `}`.
paso: Guarda: se ve «Pan de bono». `as encontrado` guarda lo que dio la condición para usarlo adentro sin repetir la búsqueda.
```

### Tema 2: @else if · Básico · 15 min

#### Explicación

Con `@else if (otra condición) { … }` se agregan casos entre el `@if` y el `@else`. Angular revisa las condiciones de arriba hacia abajo y dibuja **solo el primer caso que se cumple**; si ninguno se cumple, dibuja el `@else`. Por eso el orden importa: la condición más estricta va primero.

#### Ejemplos

```animacion
a07-else-if
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Cuántas quedan
paso: En la clase: `stock = signal(3);`.
paso: En `app.html`: `@if (stock() === 0) {` `<p>Agotado</p>`.
paso: Sigue: `} @else if (stock() < 5) {` `<p>Quedan pocas</p>`.
paso: Termina: `} @else {` `<p>Disponible</p>` `}`. Guarda: con 3 se ve «Quedan pocas».
```

```pasos
titulo: Ejemplo 2 · El orden importa
paso: Cambia el orden: primero `@if (stock() < 5)` y después `@else if (stock() === 0)`.
paso: Cambia el stock a `signal(0)` y guarda.
paso: Se ve «Quedan pocas», no «Agotado»: 0 también es menor que 5 y ese caso va primero. Vuelve al orden original.
```

### Tema 3: @for con track · Básico · 20 min

#### Explicación

`@for (elemento of lista; track …) { … }` dibuja su contenido una vez por cada elemento de la lista. `track` es obligatorio: dice cómo reconocer cada elemento, para que Angular reutilice lo que ya dibujó cuando la lista cambia en vez de dibujar todo de nuevo. Con objetos se usa un dato que no se repite, como `producto.id`.

#### Ejemplos

```animacion
a07-for
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · El catálogo de la panadería
paso: En `app.ts`, antes de `@Component`: `interface Producto { id: number; nombre: string; precio: number; }`.
paso: En la clase: `productos = signal<Producto[]>([{ id: 1, nombre: 'Pan de bono', precio: 2500 }, { id: 2, nombre: 'Almojábana', precio: 2200 }, { id: 3, nombre: 'Mantecada', precio: 3000 }]);`.
paso: En `app.html`: `<ul>` `@for (producto of productos(); track producto.id) {` `<li>{{ producto.nombre }}: {{ producto.precio }}</li>` `}` `</ul>`.
paso: Guarda: se ven los tres productos con su precio.
```

```pasos
titulo: Ejemplo 2 · Qué poner en track
paso: Con objetos que tienen id: `track producto.id`.
paso: Con una lista de textos que no se repiten, el texto mismo: `@for (fruta of frutas(); track fruta)`.
paso: Si no hay nada único, la posición: `track $index`. Funciona, pero si quitas uno del medio, Angular no sabe cuál fue: borra el último `<li>` y le cambia el texto a los que siguen.
```

### Tema 4: $index, $first, $last, $even, $odd y $count · Básico · 15 min

#### Explicación

Dentro de un `@for` hay **variables de contexto** que Angular llena en cada vuelta: `$index` es la posición (empieza en 0), `$count` es cuántos elementos hay, `$first` y `$last` son `true` en la primera y en la última vuelta, y `$even` y `$odd`, en las posiciones pares e impares. Con `let i = $index` se les pone otro nombre.

#### Ejemplos

```animacion
a07-index
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Marcar el primero
paso: Dentro del `@for` del catálogo: `<li>{{ producto.nombre }} @if ($first) { (el más vendido) }</li>`.
paso: Guarda: solo «Pan de bono» dice «(el más vendido)».
```

```pasos
titulo: Ejemplo 2 · Pares e impares
paso: En `app.html`, dentro del `@for`: `<li>{{ $index }}: {{ $even ? 'par' : 'impar' }}</li>`.
paso: Guarda: «0: par», «1: impar», «2: par».
paso: `$odd` es lo contrario de `$even`: `{{ $odd }}` muestra `false`, `true`, `false`.
```

### Tema 5: @empty · Básico · 10 min

#### Explicación

`@empty { … }` va pegado al cierre de un `@for` y se dibuja solo cuando la lista no tiene elementos. Sirve para decirle a la persona por qué no ve nada: «No hay pedidos», «Tu carrito está vacío». Cuando la lista recibe su primer elemento, el `@empty` desaparece solo.

#### Ejemplos

```animacion
a07-empty
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un carrito con aviso
paso: En la clase: `carrito = signal<string[]>([]);`.
paso: En `app.html`: `<ul>` `@for (item of carrito(); track $index) {` `<li>{{ item }}</li>` `} @empty {` `<li>Tu carrito está vacío</li>` `}` `</ul>`.
paso: Guarda: se ve «Tu carrito está vacío».
paso: Agrega un botón: `<button (click)="carrito.update(lista => [...lista, 'Pan de bono'])">Agregar</button>`. Al tocarlo, el aviso cambia por «Pan de bono».
```

### Tema 6: @switch, @case y @default · Básico · 15 min

#### Explicación

`@switch (valor) { … }` compara un valor con varios `@case (opción) { … }` y dibuja solo el que coincide. Si ninguno coincide, dibuja `@default { … }`. Es más claro que una cadena de `@else if` cuando todos los casos comparan el mismo valor.

#### Ejemplos

```animacion
ng-switch
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · El estado de un pedido
paso: En la clase: `estado = signal('recibido');`.
paso: En `app.html`: `@switch (estado()) {`.
paso: Los casos: `@case ('recibido') { <p>Recibimos tu pedido</p> }` y `@case ('horneando') { <p>Lo estamos horneando</p> }`.
paso: Lo demás: `@default { <p>Estado desconocido</p> }` y se cierra con `}`. Guarda: se ve «Recibimos tu pedido».
```

```pasos
titulo: Ejemplo 2 · Los paréntesis del @case
paso: Escribe `@case horneando { … }`, sin paréntesis ni comillas, y guarda.
paso: La terminal dice `NG5002: @switch block can only contain @case and @default blocks`.
paso: Vuelve a escribir `@case ('horneando')`: el valor va entre paréntesis y, si es texto, entre comillas.
```

### Tema 7: El error más común · Básico · 10 min

#### Explicación

Olvidar `track` en el `@for`. Desde que existe `@for`, `track` es obligatorio: sin él la página no se construye y la terminal muestra **NG5002**: «el `@for` debe tener una expresión `track`».

#### Ejemplos

```animacion
ng-sin-track
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Provocarlo y arreglarlo
paso: En el catálogo, borra `; track producto.id` del `@for` y guarda.
paso: La terminal dice `NG5002: @for loop must have a "track" expression` y señala la línea del `@for`.
paso: Vuelve a escribir `; track producto.id` y guarda: el catálogo aparece otra vez.
```

```pasos
titulo: Ejemplo 2 · Otro NG5002: un solo igual
paso: Escribe `@if (stock = 0) {` con un solo `=` y guarda.
paso: La terminal dice `NG5002: Parser Error: Bindings cannot contain assignments`: un `=` es asignar, no comparar.
paso: Escribe `===` para comparar y guarda.
```
