# Módulo 3: Mostrar, ocultar y repetir

**Objetivo:** mostrar algo solo cuando hace falta, repetir un elemento por cada dato de una lista y elegir qué mostrar según un valor.

**Fuente:** documentación oficial de Angular 22. Probado con Angular CLI 22.3.

En cada ejemplo, el último paso tiene el código completo: escríbelo en tu aplicación (carpeta `src/app`, capítulo 0) y guarda; tu página debe verse igual.

## Aprende construyendo

### Tema 1: Mostrar u ocultar con @if · Básico · 15 min

#### Explicación

Con `@if` una parte del HTML existe solo cuando su condición es `true`.

#### Ejemplos

```animacion
ng-if
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Solo cuando está vacío
paso: En la clase: `cantidad = signal(0);`.
paso: En el HTML: `@if (cantidad() === 0) {` `<p>Tu carrito está vacío</p>` `}`.
paso: Mientras la cantidad sea 0 se ve el mensaje; con 1 o más, desaparece.
```

```pasos
titulo: Ejemplo 2 · Tres casos con @else if
paso: En la clase: `nota = signal(3.5);`.
paso: Primer caso: `@if (nota() >= 4) {` `<p>Aprobado</p>`.
paso: Segundo caso: `} @else if (nota() >= 3) {` `<p>Casi</p>`.
paso: Lo demás: `} @else {` `<p>Reprobado</p>` `}`. Con 3.5 se ve «Casi»: se queda con el primero que se cumple.
```

#### Ejercicios

```practica
id: ng3-e1
tipo: escalon
nivel: 1
pregunta: Escribe la línea que abre un `@if` que se cumple cuando `logueado()` es `true`.
texto: @if (logueado()) {
pista: Como la explicación.
paso: `@if (condición) {`.
paso: Respuesta: `@if (logueado()) {`.
```

### Tema 2: Repetir · Básico · 15 min

#### Explicación

`@for` escribe su contenido una vez por cada elemento de la lista.

#### Ejemplos

```animacion
ng-for
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Una lista de textos
paso: En la clase: `frutas = signal(['Mango', 'Lulo', 'Guayaba']);`.
paso: En el HTML: `<ul>` `@for (fruta of frutas(); track fruta) {` `<li>{{ fruta }}</li>` `}` `</ul>`.
paso: Se ven tres elementos: Mango, Lulo y Guayaba.
```

```pasos
titulo: Ejemplo 2 · Numerar con $index
paso: `$index` es la posición, empezando en 0.
paso: En el HTML: `@for (fruta of frutas(); track fruta; let i = $index) {` `<li>{{ i + 1 }}. {{ fruta }}</li>` `}`.
paso: Se ve «1. Mango», «2. Lulo», «3. Guayaba».
```

```pasos
titulo: Ejemplo 3 · Quitar un elemento
paso: En la clase, un método: `quitar(fruta: string) { this.frutas.update(lista => lista.filter(f => f !== fruta)); }`.
paso: `filter` deja solo las que no son la elegida.
paso: En el HTML, dentro del `@for`: `<li>{{ fruta }} <button (click)="quitar(fruta)">Quitar</button></li>`.
paso: Cada botón quita su fruta y la lista se vuelve a dibujar.
```

#### Ejercicios

```practica
id: ng3-e2
tipo: escalon
nivel: 2
pregunta: Escribe la línea que abre un `@for` que recorre `productos()`, llama `p` a cada uno y lo reconoce por `p.id`.
texto: @for (p of productos(); track p.id) {
pista: Mira el ejemplo de este tema.
paso: `@for (nombre of lista; track algo) {`.
paso: Respuesta: `@for (p of productos(); track p.id) {`.
```

```practica
id: ng3-e3
tipo: escalon
nivel: 3
pregunta: Dentro de un `@for`, ¿qué bloque muestra «Sin productos» cuando la lista está vacía?
texto: @empty
texto: } @empty {
pista: Mira el ejemplo de este tema.
paso: El bloque que va después del `@for` para listas vacías es `@empty`.
paso: Respuesta: `} @empty {`.
```

### Tema 3: Elegir entre varios · Básico · 15 min

#### Explicación

Cuando hay más de dos casos, `@switch` es más claro que varios `@if`.

#### Ejemplos

```animacion
ng-switch
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un @switch con números
paso: En la clase: `nivel = signal(2);`.
paso: En el HTML: `@switch (nivel()) {` `@case (1) { <p>Fácil</p> }` `@case (2) { <p>Medio</p> }` `@default { <p>Difícil</p> }` `}`.
paso: Con 2 se ve «Medio». Con 5 no coincide ningún caso y se ve «Difícil».
```

#### Ejercicios

```practica
id: ng3-e4
tipo: escalon
nivel: 4
pregunta: En un `@switch (rol())`, escribe la línea del caso `'admin'` que muestra `<p>Panel</p>`.
texto: @case ('admin') { <p>Panel</p> }
pista: Mira el ejemplo de este tema.
paso: Cada caso es `@case (valor) { … }`.
paso: Respuesta: `@case ('admin') { <p>Panel</p> }`.
```

### Tema 4: Guardar un valor en el HTML con @let · Básico · 15 min

#### Explicación

A veces una cuenta se usa varias veces en el HTML. `@let` le pone nombre dentro del HTML, como una variable: se escribe una vez y se usa donde haga falta.

#### Ejemplos

```pasos
titulo: Ejemplo 1 · Un total
paso: En la clase: `precio = 2500;` y `cantidad = signal(2);`.
paso: En el HTML: `@let total = precio * cantidad();`. Termina en `;`.
paso: Después: `<p>Total: {{ total }}</p>`. Se ve «Total: 5000», y si `cantidad` cambia a 3, «Total: 7500».
```

```pasos
titulo: Ejemplo 2 · Usarlo en un @if
paso: Debajo del `@let`: `@if (total > 10000) { <p>Envío gratis</p> }`.
paso: El mismo `total` sirve para mostrar y para decidir: no se repite la cuenta.
paso: Si la cuenta sirve a varios componentes o es larga, va en la clase con `computed` (capítulo 1); `@let` es para lo corto que solo usa este HTML.
```

#### Ejercicios

```practica
id: ng3-e6
tipo: escalon
nivel: 3
pregunta: Escribe la línea que guarda en `doble` el valor de `n()` por 2, dentro del HTML.
texto: @let doble = n() * 2;
texto: @let doble = 2 * n();
pista: Ejemplo 1, paso 2.
paso: `@let`, el nombre, `=`, la cuenta y `;`.
paso: Respuesta: `@let doble = n() * 2;`.
```

### Tema 5: El error más común · Básico · 15 min

#### Explicación

Olvidar `track` en el `@for`.

**Todo junto.** Un `@if` dentro de un `@for`: solo las tareas hechas llevan ✓.

#### Ejemplos

```animacion
ng-sin-track
```

```pasos
titulo: Marcar las tareas hechas
paso: **El dato.** En la clase: `tareas = signal([{ texto: 'Comprar pan', hecha: true }, { texto: 'Estudiar', hecha: false }]);`. Cada tarea tiene un texto y si está hecha.
paso: **Repetir.** `@for (tarea of tareas(); track tarea.texto) {` … `}`. Ahora `track` usa `tarea.texto`, porque cada tarea es un objeto.
paso: **Dentro, el texto.** `<li>{{ tarea.texto }}`
paso: **Dentro, la condición.** `@if (tarea.hecha) { ✓ }` y se cierra el `</li>`. Resultado: «Comprar pan ✓» y «Estudiar».
```

#### Ejercicios

```practica
id: ng3-e5
tipo: escalon
nivel: 5
pregunta: Sale `NG5002: @for loop must have a "track" expression`. Escribe la línea corregida de `@for (n of numeros()) {`, reconociendo cada número por sí mismo.
texto: @for (n of numeros(); track n) {
pista: Mira el ejemplo de este tema.
paso: Falta `; track` y con qué se reconoce cada elemento.
paso: Respuesta: `@for (n of numeros(); track n) {`.
```
