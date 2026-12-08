# Módulo 2: Propiedades, clases y estilos

**Objetivo:** que un botón se apague solo, que un texto cambie de color o de tamaño según un dato.

**Fuente:** documentación oficial de Angular 22. Probado con Angular CLI 22.3.

En cada ejemplo, el último paso tiene el código completo: escríbelo en tu aplicación (carpeta `src/app`, capítulo 0) y guarda; tu página debe verse igual.

## Aprende construyendo

### Tema 1: Enlazar una propiedad · Básico · 15 min

#### Explicación

Entre corchetes, `[propiedad]="expresión"`, Angular mantiene esa propiedad del elemento igual al valor de la expresión, y la actualiza cada vez que el dato cambia.

#### Ejemplos

```animacion
ng-propiedad
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Una imagen que sigue a un dato
paso: En la clase: `foto = signal('pan.jpg');` y `descripcion = signal('Pan recién horneado');`.
paso: En el HTML: `<img [src]="foto()" [alt]="descripcion()" />`.
paso: Si `foto` cambia, la imagen cambia. El archivo `pan.jpg` va en la carpeta `public`.
```

```pasos
titulo: Ejemplo 2 · Un campo con un valor
paso: En la clase: `ciudad = signal('Bogotá');`.
paso: En el HTML: `<input [value]="ciudad()" />`. El campo aparece con «Bogotá» escrito.
```

```pasos
titulo: Ejemplo 3 · Un botón que se enciende al aceptar
paso: En la clase: `acepto = signal(false);`.
paso: Un botón para aceptar: `<button (click)="acepto.set(true)">Acepto las condiciones</button>`.
paso: El botón que depende: `<button [disabled]="!acepto()">Continuar</button>`. `!` es «no»: apagado mientras no acepte.
paso: Al tocar «Acepto», Continuar se enciende.
```

#### Ejercicios

```practica
id: ng2-e1
tipo: escalon
nivel: 1
pregunta: Un botón «Comprar» debe apagarse cuando el signal `agotado` es `true`. Escribe el botón (sin `(click)`).
texto: <button [disabled]="agotado()">Comprar</button>
pista: Como la explicación: `[disabled]="..."`.
paso: La propiedad es `disabled`, entre corchetes.
paso: Respuesta: `<button [disabled]="agotado()">Comprar</button>`.
```

### Tema 2: Una clase · Básico · 15 min

#### Explicación

`[class.nombre]` pone la clase cuando el valor es `true` y la quita cuando es `false`.

#### Ejemplos

```animacion
ng-clase
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Tachar una tarea hecha
paso: En el CSS: `.tachado { text-decoration: line-through; }`.
paso: En la clase: `hecha = signal(false);`.
paso: En el HTML: `<p [class.tachado]="hecha()" (click)="hecha.set(!hecha())">Comprar pan</p>`.
paso: Cada toque tacha o destacha el texto.
```

```pasos
titulo: Ejemplo 2 · Dos clases a la vez
paso: En el CSS: `.grande { font-size: 24px; }` y `.rojo { color: red; }`.
paso: En la clase: `grande = signal(true);` y `rojo = signal(false);`.
paso: En el HTML: `<p [class.grande]="grande()" [class.rojo]="rojo()">Aviso</p>`. Cada clase se pone sola, según su dato.
```

#### Ejercicios

```practica
id: ng2-e2
tipo: escalon
nivel: 2
pregunta: Un `<li>` debe tener la clase `elegido` cuando `elegido()` es `true`. Escribe la etiqueta de apertura.
texto: <li [class.elegido]="elegido()">
pista: Mira el ejemplo de este tema.
paso: `[class.nombre]="expresión"`.
paso: Respuesta: `<li [class.elegido]="elegido()">`.
```

### Tema 3: Un estilo · Básico · 15 min

#### Explicación

`[style.propiedad.unidad]` pone un estilo con el valor del dato.

#### Ejemplos

```animacion
ng-estilo
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un color que sigue a un dato
paso: En la clase: `color = signal('green');`.
paso: En el HTML: `<p [style.color]="color()">Hola</p>`. Sin unidad: un color no la necesita.
paso: Con un botón `<button (click)="color.set('red')">Rojo</button>` el texto cambia de color.
```

```pasos
titulo: Ejemplo 2 · Una barra de progreso
paso: En el CSS: `.barra { height: 10px; background: green; }`.
paso: En la clase: `progreso = signal(30);`.
paso: En el HTML: `<div class="barra" [style.width.%]="progreso()"></div>`. Mide el 30 % del ancho.
paso: Con `<button (click)="progreso.update(n => n + 10)">Avanzar</button>` crece de a 10 %.
```

#### Ejercicios

```practica
id: ng2-e3
tipo: escalon
nivel: 3
pregunta: Un `<div>` debe medir `alto()` píxeles de alto. Escribe la etiqueta de apertura.
texto: <div [style.height.px]="alto()">
pista: Mira el ejemplo de este tema.
paso: `[style.propiedad.unidad]="expresión"`.
paso: Respuesta: `<div [style.height.px]="alto()">`.
```

### Tema 4: Una condición · Básico · 15 min

#### Explicación

Entre las comillas cabe cualquier expresión que dé `true` o `false`.

#### Ejemplos

```animacion
ng-condicion
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un máximo
paso: En la clase: `cantidad = signal(8);`.
paso: En el HTML: `<button [disabled]="cantidad() >= 10" (click)="cantidad.update(n => n + 1)">Agregar</button>`.
paso: `>=` es «mayor o igual». Al llegar a 10 el botón se apaga.
```

```pasos
titulo: Ejemplo 2 · Agotado
paso: En el CSS: `.agotado { color: gray; }`.
paso: En la clase: `stock = signal(0);`.
paso: En el HTML: `<p [class.agotado]="stock() === 0">Pan</p>`. `===` es «igual a»: con 0 unidades se ve gris.
```

```pasos
titulo: Ejemplo 3 · Un valor u otro según la condición
paso: En la clase: `saldo = signal(-5000);`.
paso: En el HTML: `<p [style.color]="saldo() < 0 ? 'red' : 'green'">Saldo: {{ saldo() }}</p>`.
paso: `condición ? A : B`: rojo si el saldo es negativo, verde si no.
```

#### Ejercicios

```practica
id: ng2-e4
tipo: escalon
nivel: 4
pregunta: El precio debe verse con la clase `oferta` cuando `precio()` es menor que 10000. Escribe la etiqueta de apertura de un `<p>`.
texto: <p [class.oferta]="precio() < 10000">
pista: Mira el ejemplo de este tema.
paso: La clase es `oferta` y la condición es `precio() < 10000`.
paso: Respuesta: `<p [class.oferta]="precio() < 10000">`.
```

### Tema 5: Dar formato con pipes · Básico · 20 min

#### Explicación

Un **pipe** cambia cómo se ve un dato sin cambiar el dato: `{{ precio | currency }}` muestra 2500 como precio. Se escribe con la barra `|` dentro de `{{ }}`, y cada pipe se agrega a `imports` del componente, desde `@angular/common`.

#### Ejemplos

```pasos
titulo: Ejemplo 1 · Mayúsculas y fechas
paso: En la clase: `nombre = 'pan de bono';` y `hoy = new Date();`. En `imports`: `UpperCasePipe, DatePipe`.
paso: `{{ nombre | uppercase }}` muestra «PAN DE BONO».
paso: `{{ hoy | date: 'dd/MM/yyyy' }}` muestra la fecha de hoy, por ejemplo «08/12/2026». Lo que va después de `:` le dice al pipe cómo hacerlo.
```

```pasos
titulo: Ejemplo 2 · Precios en pesos colombianos
paso: Con `precio = 2500;` y `CurrencyPipe` en `imports`: `{{ precio | currency: 'COP' }}` muestra «COP2,500.00», con comas y puntos al estilo de Estados Unidos.
paso: Para el formato de Colombia, en `app.config.ts`: `import { registerLocaleData } from '@angular/common';`, `import localeEsCo from '@angular/common/locales/es-CO';`, la línea `registerLocaleData(localeEsCo);` y en `providers`: `{ provide: LOCALE_ID, useValue: 'es-CO' }` (`LOCALE_ID` viene de `@angular/core`).
paso: Ahora el mismo `{{ precio | currency: 'COP' }}` muestra «$ 2.500,00», y `{{ precio | currency: 'COP' : 'symbol-narrow' : '1.0-0' }}` muestra «$ 2.500», sin decimales.
```

```pasos
titulo: Ejemplo 3 · El error de olvidar registerLocaleData
paso: Si pones `LOCALE_ID` en `'es-CO'` pero no escribes `registerLocaleData(localeEsCo);`, los precios no aparecen.
paso: En la consola (F12) sale un error con el código `NG02100`: Angular no tiene los datos de Colombia (cómo escribir los números y las fechas).
paso: Se arregla con las dos líneas del ejemplo 2: el `import` de `localeEsCo` y `registerLocaleData(localeEsCo);`.
```

#### Ejercicios

```practica
id: ng2-e6
tipo: escalon
nivel: 3
pregunta: Escribe cómo mostrar `nombre` en mayúsculas con un pipe.
texto: {{ nombre | uppercase }}
texto: {{nombre | uppercase}}
pista: Ejemplo 1.
paso: El pipe va después de `|`, dentro de `{{ }}`.
paso: Respuesta: `{{ nombre | uppercase }}`.
```

```practica
id: ng2-e7
tipo: escalon
nivel: 4
pregunta: Escribe cómo mostrar `precio` en pesos colombianos (código `COP`) con el pipe de moneda.
texto: {{ precio | currency: 'COP' }}
texto: {{ precio | currency:'COP' }}
texto: {{precio | currency: 'COP'}}
pista: Ejemplo 2.
paso: El pipe de moneda es `currency`; el código de la moneda va después de `:`.
paso: Respuesta: `{{ precio | currency: 'COP' }}`.
```

### Tema 6: El error más común · Básico · 15 min

#### Explicación

Escribir mal el nombre de la propiedad.

#### Ejemplos

```animacion
ng-propiedad-mal
```

#### Ejercicios

```practica
id: ng2-e5
tipo: escalon
nivel: 5
pregunta: Sale `NG8002: Can't bind to 'dissabled' since it isn't a known property of 'button'`. ¿Qué pasó?
opciones:
- Falta importar `signal`
- [x] La propiedad está mal escrita: es `disabled`
- El botón necesita un `(click)`
pista: Mira el ejemplo de este tema.
paso: El error dice que `button` no tiene ninguna propiedad llamada `dissabled`.
paso: Es un error de escritura: la propiedad correcta es `disabled`.
```
