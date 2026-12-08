# Módulo 0: Preparar el entorno: Node.js, Angular CLI y VS Code

**Objetivo:** dejar listo tu computador para programar en Angular: Node.js y npm, Visual Studio Code con su terminal, la Angular CLI y tu primera aplicación funcionando en el navegador.

**Fuente:** documentación oficial de Angular 22 (requisitos y `ng new`). Probado el 8 de diciembre de 2026 con Node.js 22.23.5, npm 10.9.9 y Angular CLI 22.3: las preguntas y mensajes que ves son los reales.

## Aprende construyendo

### Tema 1: Node.js y npm · Básico · 15 min

#### Explicación

**Node.js** ejecuta JavaScript fuera del navegador; las herramientas de Angular funcionan sobre él. **npm** (Node Package Manager) viene incluido y descarga **paquetes**, que son programas ya hechos, como Angular. Se instala la versión **LTS** (soporte de largo plazo), la más estable.

#### Ejemplos

```animacion
ng-node
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Instalar Node.js
paso: Entra a nodejs.org y descarga la versión marcada **LTS** para tu sistema (Windows, macOS o Linux).
paso: Instálala como cualquier programa: siguiente, siguiente, finalizar. npm se instala con ella.
paso: Abre una terminal nueva (si ya tenías una abierta, ciérrala) y escribe `node -v`. Debe salir un número como `v22.23.5`.
```

```pasos
titulo: Ejemplo 2 · Si dice que no reconoce el comando
paso: Mensaje en Windows: «El término 'node' no se reconoce como nombre de un cmdlet…». En macOS o Linux: `command not found: node`.
paso: Casi siempre es porque la terminal se abrió antes de instalar Node: no sabe que existe.
paso: Cierra la terminal y el editor, ábrelos de nuevo y repite `node -v`. Si sigue igual, reinstala Node.js.
```

### Tema 2: Visual Studio Code y su terminal · Básico · 10 min

#### Explicación

Un **editor de código** es un programa para escribir código con colores, ayudas y avisos de errores; no se usa el Bloc de notas. **Visual Studio Code** (VS Code) es el más usado con Angular y trae una **terminal integrada**: el recuadro donde se escriben comandos.

#### Ejemplos

```pasos
titulo: Ejemplo 1 · Instalar VS Code y abrir su terminal
paso: Descarga Visual Studio Code de code.visualstudio.com e instálalo.
paso: Ábrelo y usa el menú **Terminal → New Terminal**. Abajo aparece la terminal: en Windows es PowerShell; en macOS y Linux, la terminal del sistema.
paso: Escribe `node -v` y Enter dentro de esa terminal: debe salir la versión de Node.
```

```pasos
titulo: Ejemplo 2 · La extensión de Angular
paso: Una **extensión** agrega funciones a VS Code. La de Angular es **Angular Language Service** (identificador `angular.ng-template`).
paso: Cuando abras un proyecto Angular, VS Code te la sugiere solo: el proyecto trae el archivo `.vscode/extensions.json` que la recomienda.
paso: Con ella, VS Code completa el HTML de tus componentes y subraya en rojo los errores antes de guardar.
```

### Tema 3: Angular CLI · Básico · 10 min

#### Explicación

La **Angular CLI** (interfaz de línea de comandos) es el comando `ng`: crea proyectos, genera piezas, arranca el servidor de desarrollo y construye para publicar. Se instala una vez por computador con npm, de forma **global** (`-g`), para usarla desde cualquier carpeta.

#### Ejemplos

```animacion
ng-instalar
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Comprobar la instalación
paso: Escribe `ng version`. Muestra la versión de la CLI, la de Node y la de npm.
paso: Si en Windows sale «ng.ps1 no se puede cargar porque la ejecución de scripts está deshabilitada en este sistema», PowerShell está bloqueando el comando.
paso: Ese bloqueo se quita en PowerShell con `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`; después, cierra y abre la terminal.
```

### Tema 4: Crear y arrancar tu aplicación · Básico · 20 min

#### Explicación

`ng new` crea un **proyecto** (también llamado **workspace**): una carpeta con todos los archivos de una aplicación Angular y sus paquetes. Antes hace tres preguntas. `npm start` arranca el **servidor de desarrollo** en `http://localhost:4200`, que recarga la página cada vez que guardas.

#### Ejemplos

```animacion
ng-new-preguntas
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · De cero a la página en el navegador
paso: En la terminal: `ng new mi-primera-app`. A las tres preguntas, Enter: CSS, sin SSR y sin herramientas de IA.
paso: Abre la carpeta en VS Code: **File → Open Folder** y elige `mi-primera-app`.
paso: En una terminal nueva: `npm start`. Cuando aparezca `Local: http://localhost:4200/`, abre esa dirección en el navegador: sale «Hello, mi-primera-app».
```

```pasos
titulo: Ejemplo 2 · Trabajar con el servidor encendido
paso: Abre `src/app/app.html`, cambia algo del texto y guarda (**Ctrl + S** en Windows y Linux, **Cmd + S** en Mac).
paso: El navegador se actualiza solo con el cambio.
paso: Para apagar el servidor, en esa terminal presiona **Ctrl + C**. Para volver a encenderlo, `npm start`.
```
