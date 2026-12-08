# Módulo 6: Plantillas y Data Binding

**Objetivo:** conectar la clase de un componente con su HTML: mostrar datos con `{{ }}`, reaccionar a clics y teclas, cambiar propiedades, atributos, clases y estilos según un dato, sincronizar un campo con un signal, nombrar elementos con `#`, dar formato con pipes y guardar cuentas con `@let`.

**Fuente:** documentación oficial de Angular 22 (angular.dev). Probado el 8 de diciembre de 2026 con Angular 22.3: interpolación, `(click)`, `(input)` con `$event`, `(keyup.enter)`, `[disabled]`, `[attr.colspan]`, `[aria-label]`, `[class.x]` y `[class]`, `[style.x]`, `[(ngModel)]` con un signal, `#ref`, los pipes `uppercase`, `currency` y `date` en `es-CO`, `@let`, y los errores NG8002, NG5002, NG8004, NG0701 y NG02100.

En cada ejemplo, el último paso tiene el código completo: escríbelo en tu aplicación (carpeta `src/app`, capítulo 0) y guarda; tu página debe verse igual.

## Aprende construyendo

### Tema 1: Interpolación · Básico · 15 min

#### Explicación

**Data binding** (enlace de datos) es conectar la clase del componente con su HTML, para que lo que se ve siga a los datos. La forma más simple es la **interpolación**: `{{ expresión }}` pone en el HTML el resultado de la expresión. Adentro caben datos de la clase, cuentas, comparaciones y llamadas a métodos, pero no asignaciones como `stock = 0`.

#### Ejemplos

```animacion
a06-interpolacion
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un total
paso: En la clase de `App`: `precio = 2500;` y `cantidad = 2;`.
paso: En `app.html`: `<p>Total: {{ precio * cantidad }}</p>`.
paso: Guarda: se ve «Total: 5000».
```

```pasos
titulo: Ejemplo 2 · Llamar a un método dentro de {{ }}
paso: En la clase: `producto = 'Pan de bono';`.
paso: En `app.html`: `<p>{{ producto.toUpperCase() }}</p>`.
paso: Guarda: se ve «PAN DE BONO». `toUpperCase()` es un método de los textos en JavaScript.
```

### Tema 2: Event binding · Básico · 20 min

#### Explicación

El **event binding** (enlace de eventos) ejecuta código cuando pasa algo en la página: `(click)="…"` al tocar, `(input)="…"` al escribir, `(keyup.enter)="…"` al soltar Enter. Para que la página cambie, el dato se guarda en un **signal**: una caja con un valor que avisa a Angular cada vez que cambia. Se lee con paréntesis, `cantidad()`, y se cambia con `set` o `update` (capítulo 10).

#### Ejemplos

```animacion
ng-evento
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Agregar panes al carrito
paso: En `app.ts`, cambia el import por `import { Component, signal } from '@angular/core';`.
paso: En la clase: `cantidad = signal(0);`.
paso: En `app.html`: `<p>Panes: {{ cantidad() }}</p>`.
paso: Debajo: `<button (click)="cantidad.update(n => n + 1)">Agregar pan</button>`. Guarda: cada toque suma 1.
```

```pasos
titulo: Ejemplo 2 · Leer el evento con $event
paso: En la clase: `texto = signal('');`.
paso: Un método: `leer(evento: Event) { this.texto.set((evento.target as HTMLInputElement).value); }`.
paso: En `app.html`: `<input (input)="leer($event)" />` y debajo `<p>{{ texto() }}</p>`.
paso: Guarda y escribe «Alm»: el párrafo muestra lo escrito letra por letra. `$event` es el evento que mandó el navegador, y `evento.target` es el campo.
```

### Tema 3: Property binding · Básico · 15 min

#### Explicación

El **property binding** (enlace de propiedad) se escribe con corchetes: `[propiedad]="expresión"`. Angular mantiene esa propiedad del elemento igual al valor de la expresión y la actualiza cada vez que el dato cambia. Sirve para `disabled`, `value`, `src`, `hidden` y cualquier otra propiedad del elemento.

#### Ejemplos

```animacion
ng-propiedad
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · No vender lo que se acabó
paso: En la clase: `stock = signal(0);`.
paso: En `app.html`: `<button [disabled]="stock() === 0">Comprar</button>`.
paso: Guarda: el botón se ve apagado porque `stock() === 0` es `true`.
```

```pasos
titulo: Ejemplo 2 · Una imagen que sigue a un dato
paso: Copia una foto llamada `pan.jpg` en la carpeta `public`.
paso: En la clase: `foto = 'pan.jpg';` y `producto = 'Pan de bono';`.
paso: En `app.html`: `<img [src]="foto" [alt]="producto" />`. Guarda: se ve la foto, y si `foto` cambia, la imagen cambia.
```

### Tema 4: Attribute binding · Intermedio · 15 min

#### Explicación

Algunos atributos del HTML no tienen una propiedad con el mismo nombre en el elemento, como `colspan` (en JavaScript se llama `colSpan`) o `data-…`. Para esos se usa el **attribute binding** (enlace de atributo): `[attr.nombre]="expresión"`, que escribe el atributo en el HTML. Si usas `[colspan]` sin `attr.`, la página no se construye: error NG8002.

#### Ejemplos

```animacion
a06-atributo
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un botón que se explica para lectores de pantalla
paso: En la clase: `descripcion = signal('Agregar pan de bono al carrito');`.
paso: En `app.html`: `<button [attr.aria-label]="descripcion()">+</button>`.
paso: Guarda y abre F12 → Elements: el botón tiene `aria-label="Agregar pan de bono al carrito"`. Un lector de pantalla lee ese texto en vez de «+».
paso: En Angular 22 también funciona `[aria-label]="descripcion()"`, sin `attr.`: Angular reconoce los atributos ARIA.
```

```pasos
titulo: Ejemplo 2 · Un atributo propio con data-
paso: En `app.html`: `<p [attr.data-estado]="stock() === 0 ? 'agotado' : 'disponible'">Pan de bono</p>`.
paso: Guarda: en F12 el párrafo tiene `data-estado="agotado"`.
paso: Los atributos `data-` sirven para que el CSS o las pruebas encuentren un elemento por su estado.
```

### Tema 5: Class binding · Básico · 15 min

#### Explicación

El **class binding** (enlace de clase) pone o quita clases de CSS según un dato. `[class.nombre]="condición"` pone la clase `nombre` cuando la condición es `true` y la quita cuando es `false`. Para varias clases a la vez existe `[class]="{ … }"` con un objeto.

#### Ejemplos

```animacion
ng-clase
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un producto agotado en gris
paso: En `app.css`: `.agotado { color: gray; }`.
paso: En `app.html`: `<p [class.agotado]="stock() === 0">Pan de bono</p>`.
paso: Guarda: con `stock` en 0 el texto se ve gris.
```

```pasos
titulo: Ejemplo 2 · Varias clases con un objeto
paso: En `app.css`, agrega `.oferta { font-weight: bold; }`.
paso: En `app.html`: `<p [class]="{ agotado: stock() === 0, oferta: true }">Almojábana</p>`.
paso: Guarda: en F12 el párrafo tiene `class="agotado oferta"`. Cada clase del objeto se pone si su valor es `true`.
```

### Tema 6: Style binding · Básico · 15 min

#### Explicación

El **style binding** (enlace de estilo) pone un estilo con el valor de un dato: `[style.propiedad]="valor"`. Si la propiedad lleva unidad, se escribe al final: `[style.width.%]`, `[style.font-size.px]`. Úsalo para valores que cambian todo el tiempo; para lo demás es más limpio una clase.

#### Ejemplos

```animacion
ng-estilo
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un color según el stock
paso: En `app.html`: `<p [style.color]="stock() === 0 ? 'gray' : 'green'">Mantecada</p>`.
paso: Guarda: con `stock` en 0 el texto sale gris; con más, verde.
```

```pasos
titulo: Ejemplo 2 · La barra de un pedido
paso: En `app.css`: `.barra { height: 10px; background: green; }`.
paso: En la clase: `progreso = signal(30);`.
paso: En `app.html`: `<div class="barra" [style.width.%]="progreso()"></div>`.
paso: Guarda: la barra mide el 30 % del ancho. En F12 se ve `style="width: 30%;"`.
```

### Tema 7: Two-way binding con signals · Intermedio · 20 min

#### Explicación

El **two-way binding** (enlace en dos sentidos) une un campo y un dato en las dos direcciones: lo que escribes llega al dato y si el dato cambia, el campo cambia. Se escribe `[(ngModel)]="nombre"`, con corchetes y paréntesis juntos. `ngModel` viene de `FormsModule`, y con un signal se pasa el signal sin paréntesis.

#### Ejemplos

```animacion
a06-two-way
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Saludar al cliente
paso: En `app.ts`, debajo del primer import: `import { FormsModule } from '@angular/forms';`.
paso: En el mismo archivo, agrega `FormsModule` a la lista `imports`.
paso: En la clase: `nombre = signal('');`.
paso: En `app.html`: `<input [(ngModel)]="nombre" />` y debajo `<p>Hola, {{ nombre() }}</p>`. Guarda y escribe: el saludo cambia con cada letra.
```

```pasos
titulo: Ejemplo 2 · El otro sentido y el error de olvidar FormsModule
paso: En `app.html`: `<button (click)="nombre.set('Ana')">Soy Ana</button>`. Guarda y tócalo: el campo se llena con «Ana».
paso: Quita `FormsModule` de `imports` y guarda: la terminal dice `NG8002: Can't bind to 'ngModel' since it isn't a known property of 'input'`.
paso: Vuelve a ponerlo en `imports` y guarda: todo funciona otra vez.
```

### Tema 8: Variables de plantilla (#ref) · Básico · 15 min

#### Explicación

Una **variable de plantilla** (template reference variable) le pone nombre a un elemento del HTML con `#`, por ejemplo `<input #campo />`. Ese nombre se puede usar en el resto de la plantilla: `campo.value` es lo que hay escrito en ese campo. Evita tener que leer el evento con `$event`.

#### Ejemplos

```animacion
ng-campo
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Guardar al presionar Enter
paso: En la clase: `cliente = signal('');`.
paso: En `app.html`: `<input #campo (keyup.enter)="cliente.set(campo.value)" />`.
paso: Debajo: `<p>Pedido a nombre de: {{ cliente() }}</p>`.
paso: Guarda, escribe «Lucía» y presiona Enter: aparece «Pedido a nombre de: Lucía». Mientras no presiones Enter, no cambia.
```

```pasos
titulo: Ejemplo 2 · Un botón que lee otro elemento
paso: En `app.html`: `<input #cantidadCampo type="number" />`.
paso: Debajo: `<button (click)="cantidad.set(+cantidadCampo.value)">Pedir</button>` y `<p>Panes: {{ cantidad() }}</p>`.
paso: Guarda, escribe 6 y toca Pedir: se ve «Panes: 6». El `+` convierte el texto «6» en el número 6.
```

### Tema 9: Pipes · Intermedio · 25 min

#### Explicación

Un **pipe** cambia cómo se ve un dato sin cambiar el dato: `{{ precio | currency }}` muestra 2500 como un precio. Se escribe con la barra `|` dentro de `{{ }}`, y lo que va después de `:` son sus opciones. Cada pipe se importa de `@angular/common` y se agrega a `imports`. Para los formatos de Colombia hay que registrar los datos del idioma `es-CO`.

#### Ejemplos

```animacion
a06-pipes
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Precios y fechas al estilo de Colombia
paso: En `app.config.ts`, arriba: `import { registerLocaleData } from '@angular/common';` y `import localeEsCo from '@angular/common/locales/es-CO';`.
paso: Debajo de los imports, la línea `registerLocaleData(localeEsCo);`.
paso: Agrega `LOCALE_ID` al import de `@angular/core`, y en `providers`: `{ provide: LOCALE_ID, useValue: 'es-CO' }`.
paso: En `app.ts`, importa `CurrencyPipe` y `DatePipe` de `@angular/common` y agrégalos a `imports`.
paso: En la clase: `hoy = new Date(2026, 11, 8);` (en JavaScript los meses empiezan en 0: el 11 es diciembre).
paso: En `app.html`: `{{ precio | currency: 'COP' : 'symbol-narrow' : '1.0-0' }}` muestra «$ 2.500»; `{{ hoy | date: 'dd/MM/yyyy' }}`, «08/12/2026»; `{{ hoy | date: 'fullDate' }}`, «martes, 8 de diciembre de 2026».
```

```pasos
titulo: Ejemplo 2 · Los errores de los pipes
paso: Si usas `{{ precio | lowercase }}` sin importar `LowerCasePipe`, la página no se construye: `NG8004: No pipe found with name 'lowercase'`. El mensaje dice qué importar.
paso: Si dejas `LOCALE_ID` en `'es-CO'` y borras `registerLocaleData(localeEsCo);`, la página se queda a medias.
paso: En la consola (F12), `currency` dice `NG0701: Missing locale data for the locale "es-CO".`.
paso: `date` avisa lo mismo envuelto en otro código: `NG02100: InvalidPipeArgument: 'NG0701: Missing locale data for the locale "es-CO".' for pipe '_DatePipe'`.
paso: Vuelve a escribir `registerLocaleData(localeEsCo);` y guarda: los dos errores desaparecen.
```

### Tema 10: @let · Básico · 15 min

#### Explicación

`@let` declara una **variable dentro de la plantilla**: le pone nombre a una cuenta para usarla varias veces sin repetirla. Se escribe `@let nombre = expresión;`, terminado en punto y coma. Si la expresión usa signals, la variable se recalcula sola cuando cambian. Si la cuenta es larga o la usa la clase, va en la clase (capítulo 10, `computed`).

#### Ejemplos

```animacion
a06-let
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Total del pedido
paso: En la clase: `precio = 2500;` y `cantidad = signal(2);`.
paso: En `app.html`: `@let total = precio * cantidad();`.
paso: Debajo: `<p>Total: {{ total }}</p>`. Guarda: se ve «Total: 5000».
```

```pasos
titulo: Ejemplo 2 · El mismo total para mostrar y para decidir
paso: Debajo del total: `<p [class.oferta]="total > 10000">Envío gratis desde 10.000</p>`.
paso: Un botón: `<button (click)="cantidad.update(n => n + 1)">Agregar</button>`.
paso: Guarda y toca Agregar tres veces: con 5 panes el total es 12500 y el aviso se pone en negrita.
```

### Tema 11: El error más común · Básico · 10 min

#### Explicación

Escribir mal el nombre de una propiedad entre corchetes. Angular comprueba que el elemento tenga esa propiedad; si no la tiene, la página no se construye y la terminal muestra **NG8002**: «no se puede enlazar a esa propiedad».

#### Ejemplos

```animacion
ng-propiedad-mal
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Leer el mensaje completo
paso: Escribe `<button [disable]="stock() === 0">Comprar</button>` (sin la «d» final) y guarda.
paso: La terminal dice `NG8002: Can't bind to 'disable' since it isn't a known property of 'button'`.
paso: El mensaje nombra la propiedad (`disable`) y el elemento (`button`). Corrige a `[disabled]` y guarda.
```
