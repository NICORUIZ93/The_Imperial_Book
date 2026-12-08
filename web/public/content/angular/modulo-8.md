# Módulo 8: Comunicación entre componentes

**Objetivo:** pasarle datos a un componente con `input()` e `input.required()`, recibir sus avisos con `output()`, compartir un dato en las dos direcciones con `model()`, meterle contenido con `<ng-content />` y tomar un componente hijo desde el padre con `viewChild()`.

**Fuente:** documentación oficial de Angular 22 (angular.dev). Probado el 8 de diciembre de 2026 con Angular 22.3: cada ejemplo se construyó con `ng build` y la página se recorrió en el navegador; los errores NG8008, NG5002 y TS2322 son los que dio el compilador.

En cada ejemplo, el último paso tiene el código completo: escríbelo en tu aplicación (carpeta `src/app`, capítulo 0) y guarda; tu página debe verse igual.

## Aprende construyendo

### Tema 1: input() · Básico · 15 min

#### Explicación

Un componente se puede reusar si los datos le llegan de afuera. Un **input** (entrada) es un dato que el componente recibe de quien lo usa: el componente de afuera se llama **padre** y el de adentro, **hijo**. Se crea con `input(valorPorDefecto)` y se lee como un signal, con paréntesis.

#### Ejemplos

```animacion
a08-input
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Crear el componente hijo
paso: En la terminal: `ng g c producto`. Se crea la carpeta `src/app/producto` con `producto.ts`, `producto.html` y `producto.css`.
paso: En `producto.ts`, agrega `input` al import: `import { Component, input } from '@angular/core';`.
paso: Dentro de la clase: `nombre = input('Producto');` y `precio = input(0);`.
paso: En `producto.html`: `<p>{{ nombre() }}: {{ precio() }}</p>`.
paso: En `app.ts`: `import { Producto } from './producto/producto';` y `imports: [Producto]`.
paso: En `app.html`: `<app-producto nombre="Pan de bono" [precio]="2500" />`. La página muestra «Pan de bono: 2500».
```

```pasos
titulo: Ejemplo 2 · Un input dentro de un computed
paso: En `producto.ts`, agrega `computed` al import de `@angular/core`.
paso: Dentro de la clase: `docena = computed(() => this.precio() * 12);`.
paso: En `producto.html`, debajo: `<p>La docena: {{ docena() }}</p>`.
paso: Con `<app-producto nombre="Pan de bono" [precio]="2500" />` la página muestra «La docena: 30000». Como el input es un signal, el computed se recalcula si el precio cambia.
```

### Tema 2: input.required() · Básico · 10 min

#### Explicación

Hay datos sin los que el componente no tiene sentido: un producto sin nombre, por ejemplo. Un **input obligatorio** (required input) se crea con `input.required<tipo>()`. No lleva valor por defecto y, si alguien usa el componente sin pasarlo, la aplicación no compila.

#### Ejemplos

```animacion
a08-input-required
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Volver obligatorio el nombre
paso: En `producto.ts`, cambia `nombre = input('Producto');` por `nombre = input.required<string>();`.
paso: `<string>` dice el tipo del dato. Hay que escribirlo porque ya no hay un valor por defecto del que TypeScript lo deduzca.
paso: En `app.html`: `<app-producto nombre="Almojábana" />`. Muestra «Almojábana: 0»: `precio` sigue siendo opcional.
```

```pasos
titulo: Ejemplo 2 · Por qué precio lleva corchetes
paso: Sin corchetes, `precio="2500"` le pasa el texto "2500", no el número.
paso: `ng build` responde: `TS2322: Type 'string' is not assignable to type 'number'.`
paso: Con corchetes, `[precio]="2500"`, Angular evalúa lo de adentro y llega el número 2500. El texto fijo (`nombre="Pan de bono"`) no necesita corchetes.
```

### Tema 3: output() · Básico · 15 min

#### Explicación

Un input baja del padre al hijo. Para el camino contrario está el **output** (salida): un aviso que el hijo dispara y el padre escucha. Se crea con `output<tipo>()`, se dispara con `emit(dato)` y el padre lo escucha entre paréntesis, como un `(click)`. El dato que llega se llama `$event`.

#### Ejemplos

```animacion
a08-output
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Ver qué hay en el carrito
paso: Usa el carrito del ejemplo animado: `carrito = signal<string[]>([]);` en `app.ts`.
paso: En `app.html`, debajo del contador: `<p>{{ carrito().join(', ') }}</p>`.
paso: Toca «Agregar» en el pan de bono, luego en la mantecada y otra vez en el pan de bono.
paso: La página muestra «En el carrito: 3» y «Pan de bono, Mantecada, Pan de bono».
```

```pasos
titulo: Ejemplo 2 · Un output que no lleva dato
paso: En `producto.ts`: `quitar = output();`. Sin `<tipo>`, el aviso no lleva dato.
paso: En `producto.html`: `<button (click)="quitar.emit()">Quitar todo</button>`.
paso: En `app.html`, en el pan de bono: `(quitar)="carrito.set([])"`.
paso: Al tocar «Quitar todo», el carrito vuelve a 0. Aquí no hace falta `$event` porque no llega nada.
```

### Tema 4: model() y two-way binding · Intermedio · 20 min

#### Explicación

A veces el hijo debe cambiar un dato del padre: un selector de cantidad, por ejemplo. Un **model** (`model()`) es un input que el hijo también puede cambiar con `set` o `update`. El padre lo une con **two-way binding** (enlace en dos direcciones), escrito `[( )]`: los corchetes bajan el dato y los paréntesis lo traen de vuelta.

#### Ejemplos

```animacion
a08-model
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · El padre también cambia al hijo
paso: Con `<app-cantidad [(valor)]="panes" />` del ejemplo animado, agrega en `app.html`: `<button (click)="panes.set(6)">Media docena</button>`.
paso: Toca «Media docena»: el selector del hijo muestra 6.
paso: El texto del padre dice «Pides 6 panes de bono: 15000 pesos». El dato es uno solo, compartido.
```

```pasos
titulo: Ejemplo 2 · Lo que model() crea por dentro
paso: `valor = model(1)` crea un input `valor` y, además, un output `valorChange`: el nombre más `Change`.
paso: En `app.ts`: `ultimo = signal(0);`. En `app.html`, otro selector: `<app-cantidad (valorChange)="ultimo.set($event)" />` y `<p>Último cambio: {{ ultimo() }}</p>`.
paso: Toca + en ese selector: «Último cambio: 2». `[(valor)]` es la forma corta de escribir `[valor]` y `(valorChange)` juntos.
paso: Ojo: dentro de `[( )]` va el signal sin paréntesis. `[(valor)]="panes()"` da `NG5002: Unsupported expression in a two-way binding`.
```

### Tema 5: Proyección de contenido con ng-content · Básico · 15 min

#### Explicación

Con los inputs pasas datos sueltos. Con la **proyección de contenido** (content projection) pasas un pedazo de HTML completo: lo que escribes entre la etiqueta de apertura y la de cierre del componente. El hijo decide dónde mostrarlo con `<ng-content />`. Sirve para marcos que se repiten: tarjetas, ventanas, paneles.

#### Ejemplos

```animacion
a08-ng-content
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un componente dentro de la tarjeta
paso: Importa los dos en `app.ts`: `imports: [Tarjeta, Producto]`.
paso: En `app.html`: `<app-tarjeta>`, adentro `<app-producto nombre="Mantecada" [precio]="3000" />` y cierra con `</app-tarjeta>`.
paso: La tarjeta muestra «Mantecada: 3000» dentro del marco. Lo proyectado puede ser cualquier cosa: texto, botones u otros componentes.
```

### Tema 6: ng-content con select · Intermedio · 15 min

#### Explicación

Un componente puede tener varios huecos. Cada `<ng-content select="…" />` recibe solo lo que cumple su **selector CSS**: una etiqueta (`h2`), una clase (`.precio`) o un atributo (`[boton]`). El `<ng-content />` sin `select` recibe todo lo que sobra.

#### Ejemplos

```animacion
a08-ng-content-select
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un hueco por atributo
paso: En `tarjeta.html`, dentro del `<footer>`, debajo del precio: `<ng-content select="[boton]" />`.
paso: En `app.html`, dentro de la tarjeta: `<button boton>Agregar</button>`. La palabra `boton` es un atributo inventado, sin valor.
paso: El botón queda abajo, junto al precio, aunque en `app.html` lo hayas escrito arriba.
```

### Tema 7: viewChild() · Intermedio · 20 min

#### Explicación

A veces el padre necesita tocar algo de su propia plantilla: llamar un método de un componente hijo o poner el cursor en un campo. `viewChild()` busca ese elemento en el HTML del componente y lo entrega como un signal. Con `viewChild.required()` Angular garantiza que existe; sin `required`, puede valer `undefined`.

#### Ejemplos

```animacion
a08-viewchild
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Poner el cursor en un campo
paso: En `app.html`: `<input #campo placeholder="Nota para el pedido" />`. `#campo` le pone nombre al elemento.
paso: En `app.ts`, agrega `ElementRef` al import de `@angular/core` y en la clase: `campo = viewChild.required<ElementRef<HTMLInputElement>>('campo');`.
paso: Un método: `escribirNota() { this.campo().nativeElement.focus(); }`. `nativeElement` es el `<input>` real del navegador.
paso: En `app.html`: `<button (click)="escribirNota()">Escribir nota</button>`. Al tocarlo, el cursor queda dentro del campo.
```

```pasos
titulo: Ejemplo 2 · Un hijo que a veces no está
paso: En `app.ts`: `verSelector = signal(true);` y `selector = viewChild(Cantidad);`, sin `required`.
paso: En `app.html`: `@if (verSelector()) { <app-cantidad /> }`.
paso: En `empezarDeNuevo()`: `this.selector()?.reiniciar();`. El `?.` evita el error cuando el selector está oculto y `selector()` vale `undefined`.
```

### Tema 8: El error más común: olvidar un input obligatorio · Básico · 10 min

#### Explicación

Si un componente tiene un `input.required()` y lo usas sin pasarle ese dato, `ng build` (y `npm start`) se detiene con el error **NG8008**. El mensaje dice qué input falta, de qué componente y en qué línea del HTML.

#### Ejemplos

```animacion
a08-input-falta
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Leer el mensaje
paso: `Required input 'nombre'`: el input que falta se llama `nombre`.
paso: `from component Producto`: es del componente `Producto`, el de `<app-producto>`.
paso: `src/app/app.html:1:1`: el problema está en `app.html`, línea 1, columna 1. Ahí se agrega `nombre="…"`.
```
