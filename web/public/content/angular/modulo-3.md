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

### Tema 4: El error más común · Básico · 15 min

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
