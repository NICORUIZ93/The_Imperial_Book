# Módulo 5: Maquetación de componentes

**Objetivo:** acomodar el contenido de tus componentes con CSS: medir cajas con el modelo de caja, poner elementos en fila o en columna con Flexbox, armar cuadrículas con CSS Grid, adaptar la página al celular con unidades y media queries, y reutilizar valores con variables CSS.

**Fuente:** documentación oficial de Angular 22 (angular.dev) y especificaciones de CSS. Probado el 8 de diciembre de 2026 con Angular 22.3 y Chromium: cada medida que se menciona (240 px, 200 px, columnas, 24 px) se midió en el navegador, la media query se probó a 500 y a 1000 px de ancho, y el `:host` sin `display: block` se comprobó en F12.

En cada ejemplo, el último paso tiene el código completo: escríbelo en tu aplicación (carpeta `src/app`, capítulo 0) y guarda; tu página debe verse igual.

## Aprende construyendo

### Tema 1: Modelo de caja (box model) · Básico · 20 min

#### Explicación

En CSS cada elemento es una caja de cuatro capas, de adentro hacia afuera: el **contenido** (content), el **relleno** (padding), el **borde** (border) y el **margen** (margin). El padding separa el contenido del borde; el margin separa la caja de sus vecinas. Ojo: `width` mide solo el contenido, así que el padding y el borde se suman al ancho total.

#### Ejemplos

```animacion
a05-modelo-caja
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un componente para practicar
paso: En la terminal escribe `ng g c vitrina`.
paso: En `app.ts`, importa `Vitrina` y agrégala a `imports` (capítulo 4, tema 5).
paso: En `app.html`, escribe `<app-vitrina />` y guarda. Todos los ejemplos de este capítulo van dentro de `vitrina.html` y `vitrina.css`.
```

```pasos
titulo: Ejemplo 2 · Cuánto mide de verdad una caja
paso: En `vitrina.html`: `<div class="caja">Pan de bono</div>`.
paso: En `vitrina.css`: `.caja { width: 200px; padding: 16px; border: 4px solid tan; }`.
paso: Guarda y abre F12 → Elements. Al pasar el mouse por la caja, mide 240 px de ancho: 200 de contenido, 16 + 16 de padding y 4 + 4 de borde.
paso: Agrega `box-sizing: border-box;` dentro de `.caja` y guarda. Ahora mide 200 px en total y el contenido se encoge a 160.
```

### Tema 2: Flexbox: display: flex y flex-direction · Básico · 20 min

#### Explicación

**Flexbox** acomoda elementos en una sola dirección: en fila o en columna. Se activa en el **contenedor** con `display: flex`, y sus **hijos directos** pasan a acomodarse uno al lado del otro. `flex-direction` elige la dirección (`row`, fila; `column`, columna) y `gap` deja un espacio fijo entre ellos.

#### Ejemplos

```animacion
a05-flexbox
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · La vitrina en fila
paso: En `vitrina.html`, cambia todo por `<div class="vitrina">` con tres `<div class="producto">` adentro: Pan de bono, Almojábana y Mantecada.
paso: En `vitrina.css`, cambia todo por `.producto { padding: 8px; border: 2px solid tan; }`.
paso: Agrega `.vitrina { display: flex; gap: 12px; }` y guarda: los tres productos quedan en fila.
```

```pasos
titulo: Ejemplo 2 · Que bajen cuando no caben
paso: Dentro de `.producto`, agrega `width: 150px;`.
paso: Achica la ventana del navegador hasta unos 400 px de ancho: los productos se aprietan y ya no miden 150 px.
paso: Dentro de `.vitrina`, agrega `flex-wrap: wrap;` y guarda: los que no caben bajan a otra fila y todos conservan su ancho.
```

### Tema 3: Flexbox: justify-content y align-items · Básico · 20 min

#### Explicación

`justify-content` reparte los hijos a lo largo del **eje principal**: en una fila, de izquierda a derecha. `align-items` los alinea en el **eje cruzado**: en una fila, de arriba abajo. Para ver el efecto de `align-items`, el contenedor necesita ser más alto que sus hijos.

#### Ejemplos

```animacion
a05-flex-alinear
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Centrar algo en el medio exacto
paso: En `vitrina.html`, escribe `<div class="portada"><h1>Panadería La Espiga</h1></div>`.
paso: En `vitrina.css`: `.portada { display: flex; justify-content: center; align-items: center; height: 200px; background: cornsilk; }`.
paso: Guarda: el título queda en el centro de la franja, a lo ancho y a lo alto.
```

```pasos
titulo: Ejemplo 2 · Nombre a un lado, menú al otro
paso: En `vitrina.html`: `<header class="encabezado"><strong>La Espiga</strong><nav>Inicio · Productos · Pedidos</nav></header>`.
paso: En `vitrina.css`: `.encabezado { display: flex; justify-content: space-between; align-items: center; }`.
paso: Guarda: el nombre queda pegado a la izquierda y el menú a la derecha. `space-between` pone todo el espacio libre entre los hijos.
```

### Tema 4: CSS Grid · Básico · 20 min

#### Explicación

**CSS Grid** acomoda elementos en filas y columnas a la vez, como una cuadrícula. Se activa con `display: grid`, y `grid-template-columns` dice cuántas columnas hay y cuánto mide cada una. La unidad **fr** reparte el espacio libre: `1fr 1fr` son dos columnas iguales; `2fr 1fr`, una el doble de ancha que la otra.

#### Ejemplos

```animacion
a05-grid
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · El catálogo de la panadería
paso: En `vitrina.html`: `<div class="catalogo">` con cuatro `<div class="producto">`: Pan de bono, Almojábana, Mantecada y Roscón.
paso: En `vitrina.css`: `.catalogo { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }`.
paso: Guarda: tres columnas iguales; el Roscón baja solo a la segunda fila.
```

```pasos
titulo: Ejemplo 2 · Tantas columnas como quepan
paso: Cambia la línea de columnas por `grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));`.
paso: `minmax(150px, 1fr)` pide columnas de al menos 150 px; `auto-fill`, tantas como quepan en el ancho.
paso: Guarda y cambia el ancho de la ventana: en una ventana de 1000 px caben seis columnas; en una angosta, menos.
```

### Tema 5: Unidades: px, %, rem y vw · Básico · 15 min

#### Explicación

Una **unidad** dice en qué se mide un tamaño. `px` (píxeles) es fijo. `%` es relativo al contenedor: `50%` es la mitad de su ancho. `rem` es relativo al tamaño de letra de la página, 16 px por defecto: `1.5rem` son 24 px. `vw` es relativo a la ventana: `1vw` es el 1 % de su ancho.

#### Ejemplos

```animacion
a05-unidades
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un aviso de media página
paso: En `vitrina.html`: `<div class="aviso">Envío gratis desde 50.000</div>`.
paso: En `vitrina.css`: `.aviso { width: 50%; font-size: 1.5rem; background: cornsilk; }`.
paso: Guarda: el aviso ocupa la mitad del ancho de la página y su letra mide 24 px.
```

```pasos
titulo: Ejemplo 2 · Medir con la ventana
paso: Cambia `width: 50%;` por `width: 50vw;` y guarda.
paso: Se ve casi igual, pero `50vw` es la mitad de la ventana, no del contenedor.
paso: La diferencia aparece cuando el contenedor es más angosto que la ventana: `%` se ajusta a él; `vw`, no.
```

### Tema 6: Media queries (diseño responsive) · Intermedio · 20 min

#### Explicación

Una **media query** (`@media`) aplica reglas solo cuando la pantalla cumple una condición, como `max-width: 600px`: «600 px de ancho o menos». Con ellas se hace el **diseño responsive**, una misma página que se acomoda al celular y al computador. Dentro del CSS de un componente funcionan igual que en cualquier otro CSS.

#### Ejemplos

```animacion
a05-media-queries
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Una columna en el celular
paso: Debajo de la regla `.catalogo` del tema 4 (con `repeat(3, 1fr)`), escribe `@media (max-width: 600px) { .catalogo { grid-template-columns: 1fr; } }`.
paso: Guarda y abre F12. Toca el ícono de celular (Ctrl + Shift + M) y elige un ancho de 400 px.
paso: El catálogo queda en una sola columna. Con más de 600 px de ancho vuelve a tres.
```

```pasos
titulo: Ejemplo 2 · Primero el celular
paso: Cambia la regla `.catalogo` para que diga `grid-template-columns: 1fr;`.
paso: Cambia la media query por `@media (min-width: 601px) { .catalogo { grid-template-columns: repeat(3, 1fr); } }`.
paso: Guarda: se ve igual que antes. Así se escribe pensando primero en el celular («mobile first») y agregando columnas cuando hay espacio.
```

### Tema 7: Variables CSS (custom properties) · Intermedio · 15 min

#### Explicación

Una **variable CSS** (custom property) es un nombre que empieza con dos guiones, como `--color-marca`, y guarda un valor. `var(--color-marca)` lo lee. Las variables pasan de padres a hijos y atraviesan la encapsulación de Angular: un componente padre puede cambiar el color de un hijo sin tocar el CSS del hijo.

#### Ejemplos

```animacion
a05-variables
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un color de marca para toda la aplicación
paso: En `src/styles.css`, escribe `:root { --color-marca: saddlebrown; }`. `:root` es la raíz de la página.
paso: En `vitrina.css`, escribe `h1 { color: var(--color-marca); }` y guarda: el título se ve café.
paso: Cambia `saddlebrown` por `darkgreen` en `styles.css` y guarda: cambia el color en todos los componentes que usen la variable.
```

```pasos
titulo: Ejemplo 2 · Un valor de respaldo
paso: En `vitrina.css`, escribe `p { color: var(--color-texto, gray); }`.
paso: `--color-texto` no existe en ninguna parte, así que se usa lo que va después de la coma: `gray`.
paso: Guarda: los párrafos se ven grises. El respaldo evita que el estilo se pierda si alguien olvida definir la variable.
```

### Tema 8: El error más común · Básico · 15 min

#### Explicación

Darle borde, ancho o padding al `:host` sin `display: block`. Las etiquetas de los componentes, como `<app-tarjeta>`, son **inline** por defecto: se comportan como un pedazo de texto, igual que un `<span>`. Por eso el navegador ignora `width` y parte el borde en pedazos.

#### Ejemplos

```animacion
a05-host-inline
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Encontrarlo en F12
paso: Con el error en pantalla, abre F12 → Elements y selecciona la etiqueta `<app-tarjeta>`.
paso: En la pestaña Computed, busca `display`: dice `inline`.
paso: En el CSS del componente, agrega `display: block;` dentro de `:host` y guarda: el borde rodea toda la tarjeta y `width` funciona.
```

```pasos
titulo: Ejemplo 2 · Cuando la tarjeta va dentro de un contenedor flex o grid
paso: Si `App` pone las tarjetas dentro de un `display: flex` o `display: grid`, cada tarjeta pasa a ser una caja aunque falte `display: block`.
paso: Por eso a veces el error no aparece, y aparece al mover la tarjeta a otra página.
paso: Escribe `display: block` en el `:host` de todo componente al que le des borde, ancho o margen.
```
