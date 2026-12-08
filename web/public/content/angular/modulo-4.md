# Módulo 4: Componentes Standalone

**Objetivo:** crear componentes con `@Component`, decidir dónde va su HTML y su CSS, usarlos unos dentro de otros con `imports`, entender por qué el CSS de un componente no toca a los demás y leer el error NG8001.

**Fuente:** documentación oficial de Angular 22 (angular.dev). Probado el 8 de diciembre de 2026 con Angular 22.3: lo que genera `ng g c` (también con `--inline-template --inline-style`), `template` y `templateUrl`, `styles` y `styleUrl`, `imports`, los avisos NG8113, los errores NG8001 y NG05104, los atributos `_ngcontent` de la encapsulación, `ViewEncapsulation.None` y `ShadowDom`, y `:host`.

En cada ejemplo, el último paso tiene el código completo: escríbelo en tu aplicación (carpeta `src/app`, capítulo 0) y guarda; tu página debe verse igual.

## Aprende construyendo

### Tema 1: @Component · Básico · 15 min

#### Explicación

Un **componente** (component) es una pieza de la página con su propio HTML, su propio CSS y su propia lógica. Se escribe como una clase de TypeScript con el **decorador** `@Component` encima: un objeto con los datos que Angular necesita para dibujarla. La página principal es el componente `App`, en `src/app/app.ts`. En Angular 22 todos los componentes son standalone por defecto: cada uno dice qué usa (capítulo 3).

#### Ejemplos

```animacion
a04-component
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Tu primera página propia
paso: Abre `src/app/app.html` y borra todo su contenido.
paso: Escribe `<h1>Panadería La Espiga</h1>` y guarda.
paso: La terminal de `npm start` muestra el aviso `NG8113: All imports are unused`: `App` todavía importa `RouterOutlet`, que ya no usas.
paso: En `src/app/app.ts`, cambia `imports: [RouterOutlet],` por `imports: [],`.
paso: En el mismo archivo, borra la línea `import { RouterOutlet } from '@angular/router';` y guarda. El aviso desaparece y la página dice «Panadería La Espiga». Las rutas vuelven en el capítulo 18.
```

```pasos
titulo: Ejemplo 2 · Leer el decorador de App
paso: `imports: []` es la lista de componentes que usa su HTML (tema 5).
paso: `selector: 'app-root'` es el nombre de su etiqueta (tema 4).
paso: `styleUrl: './app.css'` y `templateUrl: './app.html'` dicen dónde están su CSS y su HTML (temas 2 y 3).
paso: `export class App` es la clase. Lo que guardes dentro (datos y métodos) lo puede usar su HTML.
```

### Tema 2: template y templateUrl · Básico · 15 min

#### Explicación

El HTML de un componente se llama su **plantilla** (template). Puede vivir en un archivo aparte, indicado con `templateUrl`, o dentro del mismo `.ts`, escrito entre comillas invertidas en `template`. Dentro de la plantilla, `{{ nombre }}` muestra el valor de un dato de la clase; el capítulo 6 lo explica a fondo.

#### Ejemplos

```animacion
a04-template
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un dato de la clase en el HTML
paso: En `app.ts`, dentro de `export class App { … }`, escribe `nombre = 'Panadería La Espiga';`.
paso: En `app.html`, cambia el título por `<h1>{{ nombre }}</h1>`.
paso: Guarda los dos archivos: la página dice lo mismo, pero ahora el texto sale de la clase.
```

```pasos
titulo: Ejemplo 2 · Un componente con la plantilla adentro
paso: En la terminal escribe `ng g c aviso --inline-template --inline-style`. Crea solo `aviso.ts` y `aviso.spec.ts`, sin `.html` ni `.css`.
paso: En `aviso.ts` aparece `` template: ` <p>aviso works!</p> `, ``: el HTML está dentro del mismo archivo.
paso: Cámbialo por `` template: `<p>Hoy hay pan recién horneado</p>`, `` y guarda. Se verá en el tema 5, cuando `App` lo use.
paso: Usa `template` o `templateUrl`, nunca los dos: si escribes ambos, Angular toma `templateUrl` y no avisa.
```

### Tema 3: styles y styleUrl · Básico · 15 min

#### Explicación

El CSS de un componente va en el archivo que indica `styleUrl` o dentro del `.ts`, en `styles`, entre comillas invertidas. Ese CSS solo afecta al HTML de ese componente (tema 6). Los estilos para toda la aplicación, como la letra de todo el sitio, van en `src/styles.css`.

#### Ejemplos

```animacion
a04-styles
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Color para el título
paso: Abre `src/app/app.css` (está vacío).
paso: Escribe `h1 { color: brown; }` y guarda.
paso: El título se ve café. Funciona porque `app.ts` tiene `styleUrl: './app.css'`.
```

```pasos
titulo: Ejemplo 2 · CSS dentro del componente y CSS global
paso: En `aviso.ts` (tema 2), cambia `` styles: ``, `` por `` styles: `p { color: green; }`, ``.
paso: Guarda. El aviso se verá verde cuando aparezca en la página (tema 5).
paso: En `src/styles.css` escribe `body { font-family: sans-serif; }` y guarda: cambia la letra de toda la página, de todos los componentes.
```

### Tema 4: selector · Básico · 10 min

#### Explicación

El **selector** es el nombre de la etiqueta del componente: donde Angular encuentra esa etiqueta, dibuja el componente. `ng generate component` lo arma con el prefijo `app-` y el nombre que le diste. La clase lleva el mismo nombre sin guiones y con mayúscula al inicio de cada palabra.

#### Ejemplos

```animacion
a04-selector
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Crear la tarjeta de producto
paso: En una terminal nueva (deja `npm start` corriendo) escribe `ng g c tarjeta-producto`.
paso: Abre `src/app/tarjeta-producto/tarjeta-producto.ts`: dice `selector: 'app-tarjeta-producto'` y `export class TarjetaProducto {}`.
paso: Abre `src/index.html`: tiene `<app-root></app-root>`, que es el selector de `App`. Ahí se dibuja toda la aplicación.
```

```pasos
titulo: Ejemplo 2 · Un selector que no encuentra su etiqueta
paso: En `app.ts`, cambia `selector: 'app-root'` por `selector: 'app-tienda'` y guarda.
paso: La página queda en blanco y la consola (F12) dice `NG05104: The selector "app-tienda" did not match any elements`.
paso: Vuelve a escribir `'app-root'` y guarda: el selector y la etiqueta de `index.html` deben llamarse igual.
```

### Tema 5: imports · Básico · 20 min

#### Explicación

Para usar un componente dentro de otro, el que lo usa necesita dos cosas en su `.ts`: importar la clase con `import { … } from '…';` y agregarla a la lista `imports` de `@Component`. Después se escribe la etiqueta en su HTML. Así trabaja un **componente standalone**: cada uno declara lo que usa, sin un archivo central que los registre.

#### Ejemplos

```animacion
a04-imports
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · La tarjeta dentro de App
paso: En `app.ts`, debajo del primer `import`, escribe `import { TarjetaProducto } from './tarjeta-producto/tarjeta-producto';`.
paso: En el mismo archivo, cambia `imports: [],` por `imports: [TarjetaProducto],`.
paso: En `app.html`, debajo del título, escribe `<app-tarjeta-producto />`.
paso: Guarda: debajo del título aparece «tarjeta-producto works!».
```

```pasos
titulo: Ejemplo 2 · Dos componentes en la lista
paso: En `app.ts`, agrega `import { Aviso } from './aviso/aviso';`.
paso: Cambia la lista por `imports: [TarjetaProducto, Aviso],`: van separados por coma.
paso: Guarda sin tocar `app.html`: la terminal avisa `NG8113: Aviso is not used within the template of App`.
paso: En `app.html`, al final, escribe `<app-aviso />` y guarda: el aviso desaparece y se ve «Hoy hay pan recién horneado» en verde.
```

### Tema 6: Encapsulación de estilos (ViewEncapsulation) · Intermedio · 20 min

#### Explicación

La **encapsulación de estilos** (ViewEncapsulation) hace que el CSS de un componente solo toque su propio HTML. Angular marca cada elemento con un atributo único, como `_ngcontent-ng-c1306108865`, y reescribe cada regla para que exija ese atributo. Ese modo se llama `ViewEncapsulation.Emulated` y viene por defecto. Con `ViewEncapsulation.None` el CSS se vuelve global; con `ViewEncapsulation.ShadowDom` el navegador aísla el componente por completo, con su propio Shadow DOM.

#### Ejemplos

```animacion
a04-encapsulacion
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Comprobarlo en tu página
paso: En `app.css`, debajo de la regla del título, escribe `p { color: red; }`.
paso: En `tarjeta-producto.html`, cambia el texto por `<p>Precio: 2500</p>`.
paso: En `app.html`, debajo del título, escribe `<p>Texto de App</p>` y guarda.
paso: «Texto de App» sale rojo; «Precio: 2500», dentro de la tarjeta, sigue negro.
paso: En F12 → Elements cada etiqueta tiene un atributo `_ngcontent-ng-c…`. Los números cambian en cada proyecto.
```

```pasos
titulo: Ejemplo 2 · Ver una fuga con ViewEncapsulation.None
paso: En `tarjeta-producto.css` escribe `h1 { color: blue; }` y guarda: el título de App no cambia.
paso: En `tarjeta-producto.ts`, cambia el primer import por `import { Component, ViewEncapsulation } from '@angular/core';`.
paso: Dentro de `@Component({ … })`, debajo de `templateUrl`, agrega `encapsulation: ViewEncapsulation.None,` y guarda.
paso: El título de App se pone azul, aunque la regla está en la tarjeta. Por eso `None` casi nunca se usa.
paso: Borra la línea de `encapsulation` y guarda: el título vuelve a su color. En el import, `ViewEncapsulation` ya sobra; puedes quitarlo.
```

### Tema 7: :host · Intermedio · 15 min

#### Explicación

`:host` es un selector especial que apunta a la etiqueta del propio componente, por ejemplo `<app-tarjeta-producto>`. Sirve para darle borde, espacio o tamaño a todo el componente desde su propio CSS. `:host(.destacado)` aplica solo cuando quien lo usa le pone la clase `destacado` a la etiqueta.

#### Ejemplos

```animacion
a04-host
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un borde para toda la tarjeta
paso: En `tarjeta-producto.html`, escribe `<h2>Pan de bono</h2>` y debajo deja `<p>Precio: 2500</p>`.
paso: En `tarjeta-producto.css`, cambia lo que hay por `:host { display: block; border: 2px solid tan; border-radius: 8px; padding: 12px; margin-bottom: 12px; }`.
paso: Guarda: la tarjeta queda dentro de un borde. `display: block` hace falta porque las etiquetas de los componentes se comportan como texto (capítulo 5, «El error más común»).
```

```pasos
titulo: Ejemplo 2 · Una tarjeta destacada
paso: En el mismo CSS, agrega `:host(.destacado) { background: cornsilk; }`.
paso: En `app.html`, debajo de la primera tarjeta, escribe `<app-tarjeta-producto class="destacado" />`.
paso: Guarda: la segunda tarjeta tiene fondo crema y la primera no. El estilo vive en la tarjeta; App solo decide a cuál ponerle la clase.
```

### Tema 8: El error más común · Básico · 10 min

#### Explicación

Escribir la etiqueta de un componente sin agregarlo a `imports`. La página no se construye y la terminal muestra el error **NG8001**: la etiqueta «no es un elemento conocido».

#### Ejemplos

```animacion
a04-ng8001
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Provocar el error y arreglarlo
paso: En `app.ts`, quita `TarjetaProducto` de la lista `imports` y guarda.
paso: La terminal de `npm start` dice `NG8001: 'app-tarjeta-producto' is not a known element`.
paso: La sugerencia 1 pide revisar `@Component.imports`. La 2 habla de Web Components, que no es tu caso.
paso: Vuelve a poner `TarjetaProducto` en `imports` y guarda: el error desaparece.
```

```pasos
titulo: Ejemplo 2 · El mismo error por una letra
paso: En `app.html`, escribe `<app-tarjeta-produto />` (falta una «c») y guarda.
paso: Sale otra vez NG8001, ahora con `'app-tarjeta-produto'`: Angular no conoce ninguna etiqueta con ese nombre.
paso: Copia el selector exacto desde `tarjeta-producto.ts` y guarda: la tarjeta vuelve.
```
