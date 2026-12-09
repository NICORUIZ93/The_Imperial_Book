# Módulo 0: Preparar el entorno: Node.js, Angular CLI y VS Code

**Objetivo:** dejar listo tu computador para programar en Angular: Node.js y npm, Visual Studio Code con su terminal, la Angular CLI y tu primera aplicación funcionando en el navegador.

**Fuente:** documentación oficial de Angular 22 (requisitos y `ng new`). Probado el 8 de diciembre de 2026 en Linux con Node.js 22.23.5, npm 10.9.9 y Angular CLI 22.3.0: las preguntas de `ng new`, la lista de archivos que crea, lo que muestran `ng version` y `npm start`, y la página de bienvenida son los reales. Los instaladores de Windows y macOS no se pudieron probar aquí.

En cada ejemplo ves, en orden, lo que haces y lo que responde la terminal, copiado de una instalación real. En tu computador los números de versión pueden ser más nuevos y el tiempo de cada comando cambia.

## Aprende construyendo

### Tema 1: Node.js y npm · Básico · 15 min

#### Explicación

**Node.js** ejecuta JavaScript fuera del navegador; las herramientas de Angular funcionan sobre él. **npm** (Node Package Manager) viene incluido y descarga **paquetes**, que son programas ya hechos, como Angular. Se instala la versión **LTS** (soporte de largo plazo), la más estable.

Una **terminal** es la ventana donde se escriben comandos: en Windows se llama PowerShell; en macOS y Linux, Terminal. En los ejemplos, la línea que empieza con `$` es lo que tú escribes (sin el `$`); lo de abajo es lo que responde.

#### Ejemplos

```animacion
ng-node
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Instalar Node.js y comprobarlo**

Instalas Node.js y le preguntas a la terminal qué versión quedó.

1. Entra a nodejs.org y descarga la versión marcada **LTS** para tu sistema (Windows, macOS o Linux).
2. Instálala como cualquier programa: siguiente, siguiente, finalizar. npm se instala con ella.
3. Abre una terminal nueva (si ya tenías una abierta, ciérrala primero).
4. Escribe `node -v` y presiona Enter; después, `npm -v` y Enter.

```salida
$ node -v
v22.23.5
$ npm -v
10.9.9
```

Si ves dos números, quedó instalado. Angular 22 pide Node.js 22.22.3 o más nuevo dentro de la 22, o 24.15 o más nuevo dentro de la 24.

**Ejemplo 2 · Si la terminal no reconoce `node`**

El mismo comando en una terminal que no encuentra Node.js.

```salida
$ node -v
bash: node: command not found
```

Ese mensaje es el de Linux. En Windows y macOS cambian las palabras, pero dice lo mismo: no encuentra ningún programa llamado `node`. Casi siempre pasa porque la terminal se abrió antes de instalar Node.js.

1. Cierra la terminal y el editor.
2. Ábrelos de nuevo y repite `node -v`.
3. Si sigue igual, reinstala Node.js y reinicia el computador.

### Tema 2: Visual Studio Code y su terminal · Básico · 10 min

#### Explicación

Un **editor de código** es un programa para escribir código con colores, ayudas y avisos de errores; no se usa el Bloc de notas. **Visual Studio Code** (VS Code) es el más usado con Angular y trae una **terminal integrada**: la misma terminal, pero dentro del editor, abajo. Una **extensión** agrega funciones a VS Code.

#### Ejemplos

```animacion
a00-vscode
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Instalar VS Code y usar su terminal**

Abres la terminal de VS Code y compruebas que ve a Node.js.

1. Descarga Visual Studio Code de code.visualstudio.com e instálalo.
2. Ábrelo y usa el menú **Terminal → New Terminal**. Abajo aparece la terminal.
3. Escribe `node -v` y presiona Enter.

```salida
$ node -v
v22.23.5
```

Es la misma respuesta del tema 1: la terminal de VS Code es una terminal normal.

**Ejemplo 2 · La extensión de Angular**

Cuando ya tengas tu proyecto (tema 4), VS Code te recomienda una extensión. Este es el archivo que lo pide.

1. En VS Code, usa **File → Open Folder** y elige la carpeta `mi-primera-app`.
2. En su terminal, escribe `cat .vscode/extensions.json`.

```salida
$ cat .vscode/extensions.json
{
  // For more information, visit: https://go.microsoft.com/fwlink/?linkid=827846
  "recommendations": ["angular.ng-template"]
}
```

`angular.ng-template` es la extensión **Angular Language Service**. Cuando VS Code la sugiera abajo a la derecha, toca **Install**: completa el HTML de tus componentes y subraya en rojo los errores antes de guardar.

### Tema 3: Angular CLI · Básico · 10 min

#### Explicación

La **Angular CLI** (interfaz de línea de comandos) es el comando `ng`: crea proyectos, genera piezas, arranca el servidor de desarrollo y construye para publicar. Se instala una vez por computador con npm, de forma **global** (`-g`), para usarla desde cualquier carpeta.

#### Ejemplos

```animacion
ng-instalar
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Instalar la CLI y comprobarla**

Instalas el comando `ng` y le pides su versión.

1. En la terminal escribe `npm install -g @angular/cli` y espera a que termine (puede tardar un par de minutos).
2. Escribe `ng version`.

```salida
$ ng version
     _                      _                 ____ _     ___
    / \   _ __   __ _ _   _| | __ _ _ __     / ___| |   |_ _|
   / △ \ | '_ \ / _` | | | | |/ _` | '__|   | |   | |    | |
  / ___ \| | | | (_| | |_| | | (_| | |      | |___| |___ | |
 /_/   \_\_| |_|\__, |\__,_|_|\__,_|_|       \____|_____|___|
                |___/

Angular CLI       : 22.3.0
Node.js           : 22.23.5
Package Manager   : npm 10.9.9
Operating System  : linux x64
```

El dibujo dice «Angular CLI». Debajo están la versión de la CLI, la de Node.js y la de npm.

**Ejemplo 2 · Si PowerShell bloquea `ng` (solo Windows)**

En Windows, PowerShell puede negarse a ejecutar `ng`: el mensaje dice que `ng.ps1` no se puede cargar porque la ejecución de scripts está deshabilitada. Este caso no se pudo reproducir aquí (se probó en Linux).

1. En PowerShell escribe `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` y confirma.
2. Cierra la terminal y ábrela de nuevo.
3. Repite `ng version`: debe verse como en el ejemplo 1.

### Tema 4: Crear y arrancar tu aplicación · Básico · 20 min

#### Explicación

`ng new` crea un **proyecto** (también llamado **workspace**): una carpeta con todos los archivos de una aplicación Angular y sus paquetes. Antes hace tres preguntas. `npm start` arranca el **servidor de desarrollo** en `http://localhost:4200`, que vuelve a construir la página cada vez que guardas.

#### Ejemplos

```animacion
ng-new-preguntas
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Crear el proyecto**

Creas la aplicación `mi-primera-app` respondiendo Enter a las tres preguntas.

1. En la terminal, ve a la carpeta donde guardas tus proyectos (por ejemplo, `cd Documentos`).
2. Escribe `ng new mi-primera-app`.
3. A cada pregunta, presiona Enter: CSS, sin SSR y ninguna herramienta de IA.

```salida
$ ng new mi-primera-app
√ Which stylesheet system would you like to use? CSS             [ https://developer.mozilla.org/docs/Web/CSS ]
√ Do you want to enable Server-Side Rendering (SSR) and Static Site Generation (SSG/Prerendering)? No
√ Which AI tools should Angular integrate with? https://angular.dev/ai/develop-with-ai None
CREATE mi-primera-app/.prettierrc (161 bytes)
CREATE mi-primera-app/README.md (1465 bytes)
CREATE mi-primera-app/.editorconfig (314 bytes)
CREATE mi-primera-app/.gitignore (622 bytes)
CREATE mi-primera-app/angular.json (1927 bytes)
CREATE mi-primera-app/package.json (789 bytes)
CREATE mi-primera-app/tsconfig.json (908 bytes)
CREATE mi-primera-app/tsconfig.app.json (398 bytes)
CREATE mi-primera-app/tsconfig.spec.json (409 bytes)
CREATE mi-primera-app/.vscode/extensions.json (130 bytes)
CREATE mi-primera-app/.vscode/launch.json (470 bytes)
CREATE mi-primera-app/.vscode/tasks.json (978 bytes)
CREATE mi-primera-app/src/main.ts (222 bytes)
CREATE mi-primera-app/src/index.html (298 bytes)
CREATE mi-primera-app/src/styles.css (80 bytes)
CREATE mi-primera-app/src/app/app.css (0 bytes)
CREATE mi-primera-app/src/app/app.spec.ts (688 bytes)
CREATE mi-primera-app/src/app/app.ts (297 bytes)
CREATE mi-primera-app/src/app/app.html (20144 bytes)
CREATE mi-primera-app/src/app/app.config.ts (312 bytes)
CREATE mi-primera-app/src/app/app.routes.ts (77 bytes)
CREATE mi-primera-app/public/favicon.ico (15086 bytes)
✔ Packages installed successfully.
```

`√` marca cada pregunta ya respondida. `CREATE` es cada archivo nuevo, con su tamaño. La última línea aparece cuando npm termina de instalar los paquetes.

**Ejemplo 2 · Arrancar la aplicación**

Enciendes el servidor de desarrollo y abres la página.

1. Escribe `cd mi-primera-app` para entrar a la carpeta.
2. Escribe `npm start` y espera la línea `Local:`.

```salida
$ npm start

> mi-primera-app@0.0.0 start
> ng serve

✔ Building...
Initial chunk files | Names         | Raw size
main.js             | main          | 48.04 kB |
styles.css          | styles        | 95 bytes |

                    | Initial total | 48.14 kB

Application bundle generation complete. [17.215 seconds]

Watch mode enabled. Watching for file changes...
NOTE: Raw file sizes do not reflect development server per-request transformations.
  ➜  Local:   http://localhost:4200/
```

3. Abre `http://localhost:4200/` en el navegador.

```resultado
<h1>Hello, mi-primera-app</h1>
<p>Congratulations! Your app is running. 🎉</p>
<ul>
  <li>Explore the Docs</li>
  <li>Learn with Tutorials</li>
  <li>Prompt and best practices for AI</li>
  <li>CLI Docs</li>
  <li>Angular Language Service</li>
  <li>Angular DevTools</li>
</ul>
```

Esa es la página de bienvenida que trae todo proyecto nuevo. Deja esa terminal abierta: mientras corre, la página está disponible.

**Ejemplo 3 · Cambiar un texto con el servidor encendido**

Cambias el saludo y la página se actualiza sola.

1. En VS Code abre `src/app/app.html` y busca la línea `<h1>Hello, {{ title() }}</h1>` (la 235).
2. Cámbiala por `<h1>Hola, {{ title() }}</h1>` y guarda (**Ctrl + S** en Windows y Linux, **Cmd + S** en Mac).

```salida
$ npm start
❯ Changes detected. Rebuilding...
✔ Changes detected. Rebuilding...
Initial chunk files | Names | Raw size
main.js             | main  | 48.04 kB |

Application bundle generation complete. [0.224 seconds]

Component update sent to client(s).
```

```resultado
<h1>Hola, mi-primera-app</h1>
<p>Congratulations! Your app is running. 🎉</p>
```

`Changes detected` quiere decir que vio tu cambio; `Component update sent` que ya lo envió al navegador. Para apagar el servidor, en esa terminal presiona **Ctrl + C**; para encenderlo otra vez, `npm start`.
