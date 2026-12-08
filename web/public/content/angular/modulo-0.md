# Módulo 0: Tu primera aplicación Angular

**Objetivo:** entender qué es un componente, cambiarlo y ver el resultado; al final, crear la aplicación en tu computador.

**Fuente:** documentación oficial de Angular 22 ([Componentes](https://angular.dev/essentials/components), [Instalación](https://angular.dev/installation)). Probado con Angular CLI 22.3.

## Aprende construyendo

### Tema 1: Antes necesitas · Básico · 5 min

Antes de empezar, prepara tu computador. Se hace una sola vez. El código **no** se escribe en el Bloc de notas: se escribe en un editor de código.

```pasos
titulo: Prepara tu computador (una sola vez)
paso: **Instala el editor.** Descarga **Visual Studio Code** de [code.visualstudio.com](https://code.visualstudio.com) e instálalo como cualquier programa. Ahí vas a escribir todo el código.
paso: **Instala Node.js.** Descarga la versión **LTS** de [nodejs.org](https://nodejs.org/es/download) e instálala. Trae `npm`, que Angular necesita.
paso: **Abre la terminal dentro del editor.** En Visual Studio Code, menú **Terminal → New Terminal**. Abajo aparece un recuadro: ahí se escriben los comandos y se ejecutan con Enter. (Fuera del editor también sirve: en **Windows** es PowerShell; en **macOS** y **Linux**, la app Terminal).
paso: **Revisa Node.** Escribe `node -v` y Enter. Debe salir `v22.22.3` o un número mayor.
paso: **Instala Angular.** Escribe `npm install -g @angular/cli` y Enter. Espera a que termine.
paso: **Crea tu aplicación.** Escribe `ng new mi-primera-app` y Enter. A las preguntas que haga, solo Enter.
paso: **Ábrela en el editor.** Menú **File → Open Folder** (en Mac, **File → Open Folder…**) y elige la carpeta `mi-primera-app`. A la izquierda verás sus archivos.
paso: **Arráncala.** Abre una terminal nueva (**Terminal → New Terminal**), escribe `npm start` y Enter. Cuando diga `Local: http://localhost:4200/`, abre esa dirección en el navegador: sale «Hello, mi-primera-app».
paso: **Listo.** Los archivos de los ejemplos están en la carpeta `src/app` (a la izquierda del editor). Cada vez que guardes (**Cmd + S** en Mac, **Ctrl + S** en Windows) la página se actualiza sola. No cierres la terminal de `npm start` mientras trabajas.
```

Si algo sale distinto a lo que dice un paso, toma una captura y búscalo en la sección de problemas comunes de la [guía de instalación](https://angular.dev/installation).

Del HTML solo necesitas esto: `<h1>Título</h1>` es un título y `<p>Texto</p>` es un párrafo.

```practica
id: ng0-pre1
tipo: gancho
nivel: 1
pregunta: ¿Qué etiqueta escribe un título grande?
opciones:
- `<p>`
- [x] `<h1>`
- `<a>`
pista: h viene de *heading*, «encabezado».
paso: `<p>` es un párrafo y `<a>` un enlace.
paso: `<h1>` es el título más grande de la página.
```

### Tema 2: Explicación · Básico · 15 min

```video
id: pendiente
```

Angular arma una página con **componentes**: piezas con su propio HTML ([guía oficial](https://angular.dev/essentials/components)). Avanza paso a paso y, en el último, escribe tú.

```animacion
ng-componente
```

### Tema 3: Subir de nivel · Básico · 30 min

**Nivel 1 · Mostrar un dato de la clase.** Lo que está entre `{{ }}` en el HTML se reemplaza por el valor que tiene la clase.

```animacion
ng-interpolacion
```

**Nivel 2 · Un componente dentro de otro.** Para usar un componente hay que hacer tres cosas: importarlo, agregarlo a `imports` y escribir su etiqueta. Si falta una, Angular avisa con un error.

```animacion
ng-componer
```

**Nivel 3 · Leer ese error.** Es el que más vas a ver al empezar.

```pasos
titulo: `NG8001: 'app-saludo' is not a known element`
paso: **Qué dice.** «`app-saludo` no es un elemento conocido»: el componente que escribe esa etiqueta no conoce a `Saludo`.
paso: **Dónde mirar.** En los `imports` del componente donde escribiste `<app-saludo />`.
paso: **Arreglarlo.** Agregar `Saludo` a esa lista y guardar. El error desaparece solo.
```

**Nivel 4 · Hazlo en tu computador.** Con la aplicación del Tema 1 abierta en Visual Studio Code y `npm start` corriendo:

```pasos
titulo: Lo mismo de los niveles, en tus archivos
paso: **Nivel 1.** Abre `src/app/app.html`. Borra todo menos la última línea, `<router-outlet />`, y arriba escribe `<h1>Hola, Angular</h1>`. Guarda: la página cambia.
paso: **Nivel 2.** Abre `src/app/app.ts`. Dentro de `export class App { … }`, debajo de la línea de `title`, escribe `nombre = 'Nicolás';`. En `app.html` cambia el título por `<h1>Hola, {{ nombre }}</h1>`. Guarda los dos.
paso: **Nivel 3.** En una terminal nueva escribe `ng g c saludo`. A la izquierda aparece la carpeta `src/app/saludo`.
paso: **Nivel 4.** En `app.ts` agrega `import { Saludo } from './saludo/saludo';` y cambia `imports: [RouterOutlet]` por `imports: [RouterOutlet, Saludo]`. En `app.html`, debajo del título, escribe `<app-saludo />`. Guarda: aparece «saludo works!».
```

El último ejemplo muestra lo que hiciste en el Tema 1, paso por paso en la terminal:

```animacion
ng-instalar
```

### Tema 4: Tu práctica · Básico · 20 min

Escribe el código tal cual; no importan los espacios ni las mayúsculas.

```practica
id: ng0-e1
tipo: escalon
nivel: 1
pregunta: El título debe decir «Mi tienda». Escribe la línea de `app.html`.
texto: <h1>Mi tienda</h1>
pista: Como el último paso de la explicación.
paso: Un título es `<h1>` … `</h1>`.
paso: Respuesta: `<h1>Mi tienda</h1>`.
```

```practica
id: ng0-e2
tipo: escalon
nivel: 2
pregunta: La clase tiene `precio = 25000;`. ¿Qué escribes en el HTML para mostrarlo?
texto: {{ precio }}
pista: Como el nivel 1.
paso: Lo que va entre `{{ }}` se reemplaza por el valor de la clase.
paso: Respuesta: `{{ precio }}`.
```

```practica
id: ng0-e3
tipo: escalon
nivel: 2
pregunta: Escribe el comando que crea un componente llamado `tarjeta`.
texto: ng generate component tarjeta
texto: ng g c tarjeta
texto: ng generate c tarjeta
texto: ng g component tarjeta
pista: Como el primer paso del nivel 2.
paso: `ng generate component` seguido del nombre.
paso: Respuesta: `ng generate component tarjeta` (corto: `ng g c tarjeta`).
```

```practica
id: ng0-e4
tipo: escalon
nivel: 3
pregunta: Su `selector` es `app-tarjeta`. Escribe la etiqueta para usarlo.
texto: <app-tarjeta />
texto: <app-tarjeta></app-tarjeta>
pista: El selector es el nombre de la etiqueta.
paso: El `selector` es la etiqueta.
paso: Respuesta: `<app-tarjeta />`.
```

```practica
id: ng0-e5
tipo: escalon
nivel: 4
pregunta: Escribe la línea que importa la clase `Tarjeta` desde `./tarjeta/tarjeta`.
texto: import { Tarjeta } from './tarjeta/tarjeta';
texto: import { Tarjeta } from "./tarjeta/tarjeta";
pista: Como el paso «primero se importa su clase» del nivel 2.
paso: La forma es `import { Clase } from 'ruta';`.
paso: Respuesta: `import { Tarjeta } from './tarjeta/tarjeta';`.
```

```practica
id: ng0-e6
tipo: escalon
nivel: 5
pregunta: Escribiste `<app-tarjeta />` y sale `NG8001: 'app-tarjeta' is not a known element`. ¿Qué falta?
opciones:
- Reinstalar Angular
- [x] Agregar `Tarjeta` a `imports`
- Cambiar el puerto 4200
pista: Mira el nivel 3.
paso: El error dice que el componente no conoce la etiqueta `app-tarjeta`.
paso: Se arregla agregando `Tarjeta` a sus `imports`.
```

### Tema 5: ¿Qué método es? · Básico · 5 min

```practica
id: ng0-mix1
tipo: mezcla
nivel: 2
pregunta: Quieres cambiar un texto que se ve en la página. ¿Dónde?
opciones:
- [x] En el `.html` del componente
- En el `.ts` del componente
- En la terminal
pista: Lo que se ve es el HTML.
paso: Lo que se ve lo escribe el HTML del componente.
paso: El `.ts` guarda los datos; la terminal crea y arranca.
```

```practica
id: ng0-mix2
tipo: mezcla
nivel: 3
pregunta: Quieres que el mismo nombre aparezca en tres partes de la página y cambiarlo en un solo lugar. ¿Qué usas?
opciones:
- Escribir el nombre tres veces en el HTML
- [x] Un dato en la clase y `{{ }}` en el HTML
- Un componente nuevo por cada vez
pista: Nivel 1.
paso: Si el nombre está en la clase, se cambia una sola vez.
paso: Cada `{{ nombre }}` del HTML muestra ese mismo valor.
```

```practica
id: ng0-mix3
tipo: mezcla
nivel: 3
pregunta: Quieres una pieza que se repite, como una tarjeta de producto. ¿Qué haces?
opciones:
- Copiar su HTML muchas veces
- [x] Crear un componente con `ng g c` y repetir su etiqueta
- Crear otra aplicación con `ng new`
pista: Nivel 2.
paso: Una pieza que se repite es un componente.
paso: Se crea una vez y su etiqueta se escribe las veces que haga falta.
```

### Tema 6: De la documentación · Básico · 20 min

El tutorial oficial se hace en el navegador, sin instalar nada (en inglés):

- [Lección 1](https://angular.dev/tutorials/learn-angular/1-components-in-angular): cambias el texto de un componente. Es la explicación de este capítulo.
- [Lección 2](https://angular.dev/tutorials/learn-angular/2-updating-the-component-class): muestras un dato con `{{ city }}`. Es el nivel 1.
- [Lección 3](https://angular.dev/tutorials/learn-angular/3-composing-components): pones `<app-user />` dentro de otro. Es el nivel 2.
