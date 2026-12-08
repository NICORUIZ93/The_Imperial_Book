# Módulo 30: Accesibilidad (a11y)

**Objetivo:** hacer que la tienda se pueda usar con teclado y con lector de pantalla: HTML con el elemento correcto, el foco en su sitio al cambiar de página y en los modales, avisos que se oyen y pruebas que lo revisan.

**Fuente:** documentación oficial de Angular 22 (angular.dev) y de Angular CDK. Probado el 8 de diciembre de 2026 con Angular 22.3 y `@angular/cdk` 22.3, recorriendo la página con Playwright: el orden de Tab, el foco al cambiar de ruta, `cdkTrapFocus`, `LiveAnnouncer`, `[aria-label]` y la prueba por rol con Testing Library. `@angular/aria` y `axe-core` **no** están instalados en el laboratorio: esos dos temas explican lo que dice su documentación oficial, sin ejecutarlo.

En cada ejemplo, el último paso tiene el código completo: escríbelo en tu aplicación (carpeta `src/app`, capítulo 0) y guarda; tu página debe verse igual.

## Aprende construyendo

### Tema 1: HTML semántico: button, label y alt · Básico · 15 min

#### Explicación

La **accesibilidad** (a11y, porque entre la «a» y la «y» de *accessibility* hay 11 letras) es que todas las personas puedan usar la página: con mouse, solo con teclado o con un **lector de pantalla**, el programa que lee en voz alta lo que hay en la pantalla.

El **HTML semántico** es usar la etiqueta que dice qué es cada cosa: `<button>` para un botón, `<label>` para el nombre de un campo, `alt` para describir una imagen. El navegador ya sabe manejar esas etiquetas con teclado y con lector; un `<div>` no.

#### Ejemplos

```animacion
a30-semantico
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Cambiar un div por un button
paso: En `app.ts`: `n = signal(0);`.
paso: En `app.html`, escribe primero `<div (click)="n.set(n() + 1)">Agregar</div>` y `<p>Unidades: {{ n() }}</p>`.
paso: Presiona Tab varias veces: el foco nunca llega a «Agregar».
paso: Cambia `<div` por `<button` (y `</div>` por `</button>`). Ahora Tab llega al botón y Enter o Espacio suman: «Unidades: 1», «Unidades: 2».
```

```pasos
titulo: Ejemplo 2 · Etiqueta y texto alternativo
paso: Encierra el campo en su etiqueta: `<label>Correo <input type="email" /></label>`.
paso: Toca la palabra «Correo»: el cursor salta al campo. El lector de pantalla dice «Correo» al entrar.
paso: Agrega `<img src="pan.jpg" alt="Pan de bono recién horneado" />`. Si una imagen es solo adorno, usa `alt=""` para que el lector la salte.
```

### Tema 2: Gestión del foco al cambiar de ruta · Intermedio · 20 min

#### Explicación

El **foco** es el elemento que recibe el teclado en este momento (el que tiene el borde resaltado). Cuando el router cambia de página, el foco se queda en el enlace del menú, y quien usa lector de pantalla no se entera de que la página cambió.

La solución que propone la guía de Angular: escuchar **NavigationEnd**, el evento del router que avisa «la navegación terminó», y ahí mover el foco al título `<h1>` de la página nueva.

#### Ejemplos

```animacion
a30-foco-ruta
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Escuchar el final de la navegación
paso: En `app.ts`: `private router = inject(Router);` (con `Router` desde `@angular/router`).
paso: En el `constructor`: `this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe(() => { … });` (con `filter` desde `rxjs`).
paso: `filter` deja pasar solo el evento `NavigationEnd`: los demás eventos del router se ignoran.
```

```pasos
titulo: Ejemplo 2 · Darle el foco al título
paso: Dentro del `subscribe`: `const titulo = document.querySelector('main h1') as HTMLElement | null;`.
paso: Después: `titulo?.focus();`. El `?.` evita un error si la página no tiene `<h1>`.
paso: En cada página, el título lleva `tabindex="-1"`: `<h1 tabindex="-1">Productos</h1>`. Sin eso, un `<h1>` no acepta el foco.
paso: Toca «Productos» en el menú y presiona Tab: el siguiente elemento con foco es el primero después del título, no el siguiente enlace del menú.
```

### Tema 3: cdkTrapFocus en modales · Intermedio · 20 min

#### Explicación

Un **modal** es una ventana que aparece encima de la página y pide una respuesta antes de seguir. Mientras está abierto, Tab no debe salir de él. La directiva **cdkTrapFocus** (trampa de foco), de `@angular/cdk/a11y`, encierra el foco dentro del elemento donde la pones.

Con **cdkTrapFocusAutoCapture**, al abrir el modal el foco entra solo, y al cerrarlo vuelve al botón que lo abrió. En la prueba con Playwright, al presionar Escape el foco regresó a «Hacer pedido».

#### Ejemplos

```animacion
a30-trap-focus
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · El modal con sus atributos
paso: En `app.ts`: `abierto = signal(false);`.
paso: En `app.html`: `<button (click)="abierto.set(true)">Hacer pedido</button>`.
paso: Debajo: `@if (abierto()) { <div role="dialog" aria-modal="true" aria-labelledby="t"> <h2 id="t">Confirmar pedido</h2> <button (click)="abierto.set(false)">Confirmar</button> <button (click)="abierto.set(false)">Cancelar</button> </div> }`.
paso: `aria-labelledby="t"` apunta al `id` del título: el lector anuncia «Confirmar pedido, diálogo».
```

```pasos
titulo: Ejemplo 2 · Encerrar el foco
paso: En `app.ts`: `import { CdkTrapFocus } from '@angular/cdk/a11y';` y `imports: [CdkTrapFocus]`.
paso: En el `<div role="dialog" …>` agrega `cdkTrapFocus [cdkTrapFocusAutoCapture]="true"`.
paso: Agrega también `(keydown.escape)="abierto.set(false)"` para cerrar con la tecla Escape.
paso: Abre el modal: el foco está en «Confirmar». Tab va a «Cancelar» y de ahí vuelve a «Confirmar». Escape lo cierra y el foco regresa a «Hacer pedido».
```

### Tema 4: aria-live y LiveAnnouncer · Intermedio · 15 min

#### Explicación

Cuando algo cambia lejos del foco (el contador del carrito, un mensaje de «guardado»), el lector de pantalla no lo lee solo. **aria-live** marca una **zona viva**: un elemento cuyo texto, al cambiar, se lee en voz alta. Con `polite` (amable) espera a que el lector termine lo que estaba diciendo.

**LiveAnnouncer**, de `@angular/cdk/a11y`, anuncia un mensaje desde el código, aunque no esté escrito en la página: crea por dentro su propia zona viva, escondida a la vista.

#### Ejemplos

```animacion
a30-live-announcer
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Una zona viva
paso: En `app.ts`: `cantidad = signal(0);` y `agregar() { this.cantidad.update(n => n + 1); }`.
paso: En `app.html`: `<button (click)="agregar()">Agregar al carrito</button>`.
paso: Debajo: `<p aria-live="polite">Carrito: {{ cantidad() }} productos</p>`. Cada vez que cambia el número, el lector lo anuncia.
```

```pasos
titulo: Ejemplo 2 · Anunciar desde el código
paso: En `app.ts`: `import { LiveAnnouncer } from '@angular/cdk/a11y';` y `private announcer = inject(LiveAnnouncer);`.
paso: Dentro de `agregar()`, al final: `this.announcer.announce('Pan de bono agregado al carrito');`.
paso: Abre F12, pestaña Elementos: al final del `<body>` aparece `<div class="cdk-live-announcer-element cdk-visually-hidden" aria-atomic="true" aria-live="polite" …>Pan de bono agregado al carrito</div>`.
```

### Tema 5: Angular Aria · Avanzado · 20 min

#### Explicación

**Angular Aria** es el paquete `@angular/aria` del equipo de Angular: directivas **headless** (sin estilos) para piezas difíciles de hacer accesibles a mano, como pestañas, acordeones, menús, listas de selección, árboles y barras de herramientas. Ellas ponen los roles ARIA y el manejo del teclado; tú pones el HTML y el CSS.

En Angular 22 la versión publicada es la 22.3.2. **No viene con `ng new` ni se instaló en el laboratorio de este curso**: este tema enseña lo que dice su documentación oficial, sin haberlo ejecutado.

#### Ejemplos

```animacion
a30-angular-aria
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Instalar e importar
paso: En la terminal, dentro del proyecto: `npm install @angular/aria`.
paso: Cada pieza se importa de su propia ruta. Las pestañas: `import { Tab, TabContent, TabList, TabPanel, Tabs } from '@angular/aria/tabs';`.
paso: Se agregan al componente como siempre: `imports: [Tabs, TabList, Tab, TabPanel, TabContent]`.
```

```pasos
titulo: Ejemplo 2 · Lo que hace por ti, según la documentación
paso: `<div ngTabList selectedTab="bono">` elige la pestaña que se ve al abrir.
paso: Cada `<div ngTab value="…">` se une con el `<div ngTabPanel value="…">` que tenga el mismo `value`.
paso: Con el foco en las pestañas, las flechas izquierda y derecha cambian de pestaña, e Inicio y Fin van a la primera y a la última.
paso: `<ng-template ngTabContent>` hace que el contenido de un panel se dibuje solo cuando se abre su pestaña.
```

### Tema 6: Pruebas con axe-core · Avanzado · 15 min

#### Explicación

**axe-core** es una biblioteca que revisa una página con cientos de reglas de accesibilidad: contraste de colores, imágenes sin `alt`, campos sin etiqueta, botones sin nombre. Para usarla en pruebas de Playwright (capítulo 23) se instala su adaptador, `@axe-core/playwright`.

Una revisión automática encuentra solo una parte de los problemas: el resto se prueba a mano, con teclado y lector. **axe-core no está instalado en el laboratorio**, así que esta prueba no se ejecutó aquí.

#### Ejemplos

```animacion
a30-axe
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · La prueba más corta
paso: Instala el adaptador: `npm i -D @axe-core/playwright`.
paso: En `e2e/a11y.spec.ts`: `import AxeBuilder from '@axe-core/playwright';`.
paso: Dentro de la prueba, después de `await page.goto(…)`: `const resultado = await new AxeBuilder({ page }).analyze();`.
paso: Exige cero problemas: `expect(resultado.violations).toEqual([]);`. Si falla, cada elemento de `violations` dice la regla rota y el HTML culpable.
```

```pasos
titulo: Ejemplo 2 · Lo que sí probaste en este laboratorio
paso: Testing Library (capítulo 22) busca con `getByRole('button', { name: 'Agregar pan de bono' })`, igual que un lector de pantalla.
paso: Si esa consulta encuentra el botón, el botón tiene rol y nombre accesibles.
paso: Úsalas juntas: Testing Library en cada componente, axe-core en las páginas completas.
```

### Tema 7: Navegación solo con teclado · Básico · 15 min

#### Explicación

Mucha gente no usa mouse. Con **Tab** se avanza al siguiente elemento que se puede usar (enlaces, botones, campos), con **Shift+Tab** se retrocede, **Enter** activa enlaces y botones, **Espacio** activa botones y **Escape** cierra ventanas.

El orden de Tab es el orden del HTML. Por eso conviene que el HTML siga el orden en que se lee la página, y que nunca se quite el borde de foco con CSS sin poner otro en su lugar.

#### Ejemplos

```animacion
a30-teclado
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Recorrer la página
paso: Abre tu tienda, haz clic en la barra de direcciones y presiona Tab.
paso: Cada Tab marca el siguiente elemento. En la prueba de este capítulo el orden fue: «Agregar», «+», el campo Correo y después los enlaces del menú.
paso: Si un elemento que se puede tocar con el mouse nunca recibe el foco, es un `<div>` o un `<span>` con `(click)`: cámbialo por `<button>`.
```

```pasos
titulo: Ejemplo 2 · Que el foco se vea
paso: En `styles.css`: `:focus-visible { outline: 3px solid #8a4b08; outline-offset: 2px; }`.
paso: `:focus-visible` aplica el borde cuando el foco llega con teclado, no al hacer clic con el mouse.
paso: Nunca escribas `outline: none` sin poner otro borde: quien usa teclado se queda sin saber dónde está.
```

### Tema 8: El error más común · Básico · 10 min

#### Explicación

Un botón que solo muestra un ícono o un signo (`+`, `×`, una papelera) no tiene **nombre accesible**: el lector de pantalla no sabe qué hace. No aparece ningún error al construir; se descubre con una prueba por rol o escuchando la página.

#### Ejemplos

```animacion
a30-boton-sin-nombre
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Provocar el error
paso: En `boton.ts`: `template: `` `<button>+</button>` ``,`.
paso: En `boton.spec.ts`: `await render(Boton);` y `expect(screen.getByRole('button', { name: 'Agregar pan de bono' })).toBeTruthy();`.
paso: `ng test --watch=false` responde: `TestingLibraryElementError: Unable to find an accessible element with the role "button" and name "Agregar pan de bono"`, y debajo lista el botón que sí encontró: `Name "+"`.
```

```pasos
titulo: Ejemplo 2 · Darle nombre
paso: Cambia el botón por `<button aria-label="Agregar pan de bono">+</button>`. La prueba pasa: `Tests  1 passed (1)`.
paso: Si el nombre depende de un dato, usa el enlace de propiedad: `<button [aria-label]="'Agregar ' + p.nombre">+</button>`. En Angular 22.3 compila y pone el atributo.
paso: Si el botón ya tiene texto visible («Agregar al carrito»), no le pongas `aria-label`: el texto ya es su nombre.
```
