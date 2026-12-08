# Módulo 10: Signals básicos

**Objetivo:** guardar los datos de un componente en signals, leerlos con paréntesis, cambiarlos con `set()` y `update()`, calcular datos derivados con `computed()` y reaccionar a los cambios con `effect()`, sabiendo cuándo no usarlo.

**Fuente:** documentación oficial de Angular 22 (angular.dev). Probado el 8 de diciembre de 2026 con Angular 22.3: cada ejemplo se construyó con `ng build` y se recorrió en el navegador mirando la consola; el aviso NG8109 y los errores TS2339 y TS2322 son los que dio el compilador.

En cada ejemplo, el último paso tiene el código completo: escríbelo en tu aplicación (carpeta `src/app`, capítulo 0) y guarda; tu página debe verse igual.

## Aprende construyendo

### Tema 1: signal() · Básico · 15 min

#### Explicación

Un **signal** (señal) es una caja que guarda un valor y avisa cuando ese valor cambia. Gracias al aviso, Angular sabe qué partes de la página debe volver a dibujar, sin revisar todo. Se crea con `signal(valorInicial)` y se importa de `@angular/core`. Un signal que puedes cambiar se llama **WritableSignal** (signal escribible).

#### Ejemplos

```animacion
a10-signal
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Un signal que guarda una lista**

Un carrito que empieza vacío y muestra cuántos productos tiene.

`src/app/app.ts`

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  carrito = signal<string[]>([]);
}
```

`src/app/app.html`

```html
<p>Productos en el carrito: {{ carrito().length }}</p>
```

```resultado
<p>Productos en el carrito: 0</p>
```

`<string[]>` dice que es una lista de textos. Con la lista vacía, TypeScript no puede adivinarlo solo.

**Ejemplo 2 · El error de no decir el tipo**

El mismo carrito sin `<string[]>`, y un método que le agrega un pan.

`src/app/app.ts`

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  carrito = signal([]);

  agregar() {
    this.carrito.update(lista => [...lista, 'Pan de bono']);
  }
}
```

```salida
$ ng build
✘ [ERROR] TS2322: Type 'string' is not assignable to type 'never'.
    src/app/app.ts:11:44:
      11 │     this.carrito.update(lista => [...lista, 'Pan de bono']);
```

`never` es «una lista donde no cabe nada». Se arregla escribiendo el tipo: `signal<string[]>([])`.

### Tema 2: Leer un signal con () · Básico · 10 min

#### Explicación

Para sacar el valor de la caja, se **llama** al signal como si fuera una función: `cantidad()`. Funciona igual en el HTML y en TypeScript (en TypeScript, con `this.` delante). Leer no cambia nada: solo entrega el valor que hay en ese momento.

#### Ejemplos

```animacion
a10-leer
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Leer dentro de una cuenta
paso: En `app.html`: `<p>A pagar: {{ cantidad() * 2500 }}</p>`.
paso: Con la cantidad en 1, muestra «A pagar: 2500».
paso: Toca «Uno más»: «A pagar: 5000». Cada vez que la página se redibuja, vuelve a leer el signal.
```

### Tema 3: set() · Básico · 10 min

#### Explicación

`set(valorNuevo)` reemplaza el valor del signal por otro. No mira lo que había antes: sirve para poner un valor fijo, como reiniciar a 1 o elegir un producto. Después del `set`, todo lo que lee ese signal se actualiza solo.

#### Ejemplos

```animacion
a10-set
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Abrir y cerrar la panadería
paso: En `app.ts`: `abierta = signal(true);`.
paso: En `app.html`: `<p>¿Abierta? {{ abierta() }}</p>`.
paso: Dos botones: `<button (click)="abierta.set(false)">Cerrar</button>` y `<button (click)="abierta.set(true)">Abrir</button>`.
paso: La página dice `true` o `false` según el último botón que tocaste.
```

### Tema 4: update() · Básico · 10 min

#### Explicación

`update(fn)` calcula el valor nuevo a partir del anterior. Recibe una **función flecha**: le llega el valor actual y devuelve el siguiente, como `n => n + 1`. Se usa cuando el cambio depende de lo que ya había: sumar uno, quitar uno, agregar a una lista.

#### Ejemplos

```animacion
a10-update
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Que no baje de 1
paso: En el método `unoMenos()`, cambia la línea por `this.cantidad.update(n => Math.max(n - 1, 1));`.
paso: `Math.max(a, b)` devuelve el mayor de los dos números.
paso: Toca «Uno menos» varias veces: la cantidad llega a 1 y ahí se queda.
```

```pasos
titulo: Ejemplo 2 · update con una lista
paso: Con `carrito = signal<string[]>([]);`, un botón: `<button (click)="carrito.update(lista => [...lista, 'Almojábana'])">Agregar</button>`.
paso: `[...lista, 'Almojábana']` arma una lista nueva: copia lo que había y pone la almojábana al final.
paso: En `app.html`: `<p>{{ carrito().join(', ') }}</p>`. Tras dos toques: «Almojábana, Almojábana».
```

### Tema 5: computed() · Básico · 15 min

#### Explicación

Un **computed** (calculado) es un signal de solo lectura cuyo valor sale de otros signals: `computed(() => this.precio() * this.cantidad())`. Angular anota qué signals leyó y lo recalcula solo cuando alguno cambia. No tiene `set` ni `update`: nadie lo cambia a mano.

#### Ejemplos

```animacion
a10-computed
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un texto calculado
paso: En `app.ts`: `resumen = computed(() => this.cantidad() + ' × ' + this.producto());`.
paso: En `app.html`: `<p>{{ resumen() }}</p>`. Muestra «1 × Pan de bono».
paso: Toca «Uno más»: «2 × Pan de bono».
```

```pasos
titulo: Ejemplo 2 · Un sí o un no calculado
paso: En `app.ts`: `hayDescuento = computed(() => this.cantidad() >= 6);`.
paso: En `app.html`: `@if (hayDescuento()) { <p>¡Media docena con descuento!</p> }`.
paso: El mensaje aparece cuando la cantidad llega a 6 y se va si vuelves a 1.
```

### Tema 6: effect() · Intermedio · 15 min

#### Explicación

Un **effect** (efecto) es una función que Angular ejecuta una vez al empezar y otra vez cada vez que cambia algún signal que leyó. Se escribe en el constructor. Sirve para **efectos secundarios**: cosas fuera de la página, como escribir en la consola o guardar en `localStorage`, la memoria del navegador que sobrevive al recargar.

#### Ejemplos

```animacion
a10-effect
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Recordar la cantidad al recargar
paso: Con el effect que guarda en `localStorage`, cambia la línea del signal por `cantidad = signal(Number(localStorage.getItem('cantidad') ?? 1));`.
paso: `localStorage.getItem('cantidad')` devuelve lo guardado, o `null` si no hay nada. Con `?? 1`, la primera vez empieza en 1.
paso: Toca «Uno más» hasta 3 y recarga la página con F5.
paso: La cantidad sigue en 3.
```

### Tema 7: Cuándo no usar effect() · Intermedio · 10 min

#### Explicación

Un effect que copia un signal en otro funciona, pero es una trampa: el dato copiado se puede cambiar a mano y quedar mal, y el código es más largo. La regla: si el dato **se calcula** de otros signals, va en un `computed()`. El `effect()` queda para lo que sale de Angular.

#### Ejemplos

```animacion
a10-effect-mal
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Elegir entre computed y effect
paso: «El total es precio por cantidad»: es un dato calculado. Va en `computed`.
paso: «Guardar el carrito en el navegador cada vez que cambie»: sale de Angular. Va en `effect`.
paso: «Si cambia el producto, poner la cantidad en 1»: es un dato que depende de otro pero que la persona también cambia. Tampoco va en `effect`: es `linkedSignal()`, del capítulo 11.
```

### Tema 8: El error más común: olvidar los paréntesis o mutar un arreglo · Básico · 15 min

#### Explicación

Hay dos errores típicos. El primero es escribir `{{ cantidad }}` sin paréntesis: se muestra el signal mismo y no su valor. El segundo es **mutar** (cambiar por dentro) un arreglo con `carrito().push(…)`: el arreglo cambia, pero el signal no avisa porque sigue siendo el mismo arreglo, y lo que depende de él queda viejo.

#### Ejemplos

```animacion
a10-mutar
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Olvidar los paréntesis
paso: En `app.html`: `<p>Cantidad: {{ cantidad }}</p>`, sin paréntesis.
paso: `ng build` y `npm start` avisan: `NG8109: cantidad is a function and should be invoked: cantidad()}.`
paso: Con `npm start`, la página muestra «Cantidad: [Signal (cantidad): 1]»: el signal mismo, no su valor.
paso: Agrega los paréntesis, `{{ cantidad() }}`, y vuelve «Cantidad: 1».
```
