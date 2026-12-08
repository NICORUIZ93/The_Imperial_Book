# Módulo 3: Mostrar, ocultar y repetir

**Objetivo:** mostrar algo solo cuando hace falta, repetir un elemento por cada dato de una lista y elegir qué mostrar según un valor.

**Fuente:** documentación oficial de Angular 22 ([Control de flujo](https://angular.dev/guide/templates/control-flow)). Probado con Angular CLI 22.3.

## Aprende construyendo

### Tema 1: Antes necesitas · Básico · 5 min

Los capítulos [1](/curso/angular/1) y [2](/curso/angular/2): signals, `(click)` y condiciones como `vidas() < 2`.

```practica
id: ng3-pre1
tipo: gancho
nivel: 1
pregunta: `abierto()` vale `false`. ¿Cuánto vale `!abierto()`?
opciones:
- `false`
- [x] `true`
pista: `!` es «lo contrario».
paso: `!` cambia `true` por `false` y `false` por `true`.
paso: Lo contrario de `false` es `true`.
```

### Tema 2: Explicación · Básico · 10 min

```video
id: pendiente
```

Con `@if` una parte del HTML existe solo cuando su condición es `true` ([Control de flujo](https://angular.dev/guide/templates/control-flow)).

```animacion
ng-if
```

### Tema 3: Subir de nivel · Básico · 35 min

**Nivel 1 · Repetir.** `@for` escribe su contenido una vez por cada elemento de la lista.

```animacion
ng-for
```

**Nivel 2 · Elegir entre varios.** Cuando hay más de dos casos, `@switch` es más claro que varios `@if`.

```animacion
ng-switch
```

**Nivel 3 · El error más común.** Olvidar `track` en el `@for`.

```animacion
ng-sin-track
```

**Nivel 4 · Todo junto.** Un `@if` dentro de un `@for`: solo las tareas hechas llevan ✓.

```pasos
titulo: Marcar las tareas hechas
paso: **El dato.** En la clase: `tareas = signal([{ texto: 'Comprar pan', hecha: true }, { texto: 'Estudiar', hecha: false }]);`. Cada tarea tiene un texto y si está hecha.
paso: **Repetir.** `@for (tarea of tareas(); track tarea.texto) {` … `}`. Ahora `track` usa `tarea.texto`, porque cada tarea es un objeto.
paso: **Dentro, el texto.** `<li>{{ tarea.texto }}`
paso: **Dentro, la condición.** `@if (tarea.hecha) { ✓ }` y se cierra el `</li>`. Resultado: «Comprar pan ✓» y «Estudiar».
```

### Tema 4: Tu práctica · Básico · 20 min

Escribe el código tal cual; no importan los espacios ni las mayúsculas.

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

```practica
id: ng3-e2
tipo: escalon
nivel: 2
pregunta: Escribe la línea que abre un `@for` que recorre `productos()`, llama `p` a cada uno y lo reconoce por `p.id`.
texto: @for (p of productos(); track p.id) {
pista: Nivel 1 y nivel 4: `track` con una propiedad del objeto.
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
pista: Nivel 1, último paso.
paso: El bloque que va después del `@for` para listas vacías es `@empty`.
paso: Respuesta: `} @empty {`.
```

```practica
id: ng3-e4
tipo: escalon
nivel: 4
pregunta: En un `@switch (rol())`, escribe la línea del caso `'admin'` que muestra `<p>Panel</p>`.
texto: @case ('admin') { <p>Panel</p> }
pista: Nivel 2.
paso: Cada caso es `@case (valor) { … }`.
paso: Respuesta: `@case ('admin') { <p>Panel</p> }`.
```

```practica
id: ng3-e5
tipo: escalon
nivel: 5
pregunta: Sale `NG5002: @for loop must have a "track" expression`. Escribe la línea corregida de `@for (n of numeros()) {`, reconociendo cada número por sí mismo.
texto: @for (n of numeros(); track n) {
pista: Nivel 3.
paso: Falta `; track` y con qué se reconoce cada elemento.
paso: Respuesta: `@for (n of numeros(); track n) {`.
```

### Tema 5: ¿Qué método es? · Básico · 5 min

```practica
id: ng3-mix1
tipo: mezcla
nivel: 2
pregunta: Un mensaje «Bienvenido» solo para quien inició sesión. ¿Qué usas?
opciones:
- [x] `@if`
- `@for`
- `[class.oculto]`
pista: ¿Es una condición?
paso: Hay que mostrarlo o no según una condición.
paso: Eso es `@if`. Una clase solo lo escondería: seguiría en la página.
```

```practica
id: ng3-mix2
tipo: mezcla
nivel: 3
pregunta: Mostrar una tarjeta por cada producto del carrito. ¿Qué usas?
opciones:
- `@if`
- [x] `@for`
- `@switch`
pista: Uno por cada elemento.
paso: Hay que repetir algo por cada elemento de una lista.
paso: Eso es `@for`.
```

```practica
id: ng3-mix3
tipo: mezcla
nivel: 3
pregunta: Un pedido puede estar «pendiente», «enviado» o «entregado», y cada uno se ve distinto. ¿Qué usas?
opciones:
- Tres `@for`
- [x] `@switch` con un `@case` para cada estado
- `[disabled]`
pista: Un valor, varios casos.
paso: Es un solo valor con varios casos posibles.
paso: Eso es `@switch`: un `@case` por estado.
```

### Tema 6: De la documentación · Básico · 10 min

En [Control de flujo](https://angular.dev/guide/templates/control-flow) (en inglés) vas a reconocer:

- `@if (a > b) {` … `} @else {`: la explicación.
- `@for (item of items; track item.id) {` … `} @empty {`: los niveles 1 y 4.
- `@switch (userPermissions) {` con `@case ('admin') {` y `@default {`: el nivel 2.
