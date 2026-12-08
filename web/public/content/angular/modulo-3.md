# Módulo 3: Angular CLI y estructura del workspace standalone

**Objetivo:** reconocer cada archivo que crea `ng new`, entender cómo arranca la aplicación (de `index.html` a `main.ts`, `app.config.ts` y el componente `App`), generar piezas con `ng generate` y saber qué significa que todo sea standalone, sin NgModules.

**Fuente:** documentación oficial de Angular 22. Los archivos y mensajes son los que crea Angular CLI 22.3 con `ng new mi-primera-app` (8 de diciembre de 2026).

## Aprende construyendo

### Tema 1: Anatomía del workspace · Básico · 15 min

#### Explicación

El **workspace** es la carpeta del proyecto. En la raíz están los archivos de configuración: `package.json` (paquetes y scripts), `angular.json` (cómo se construye) y los `tsconfig` (opciones de TypeScript). El código de la aplicación vive en `src/`, y en `public/` van las imágenes y archivos que se copian tal cual.

#### Ejemplos

```animacion
ng-estructura
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Qué carpeta abrir para cada cosa
paso: **Para escribir componentes:** `src/app/`. Ahí trabajarás casi siempre.
paso: **Para estilos de toda la aplicación:** `src/styles.css`. **Para imágenes o un JSON de prueba:** `public/` (se sirven desde la raíz: `public/logo.png` se pide como `/logo.png`).
paso: **No se toca:** `node_modules/`, que es la carpeta de paquetes que instaló npm. Si se daña, se borra y se recrea con `npm install`.
```

### Tema 2: index.html, main.ts y bootstrapApplication · Básico · 15 min

#### Explicación

El navegador abre `index.html`, que tiene una etiqueta vacía `<app-root>`. Luego se ejecuta `main.ts`, el **punto de entrada**: `bootstrapApplication` arranca el **componente raíz** `App`, que Angular dibuja dentro de `<app-root>` porque ese es su **selector**.

```mermaid
flowchart LR
  A[index.html<br/>etiqueta app-root] --> B[main.ts<br/>bootstrapApplication]
  B --> C[app.config.ts<br/>providers]
  B --> D[App<br/>selector app-root]
  D --> E[app.html<br/>lo que se ve]
```

#### Ejemplos

```animacion
ng-arranque
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Cambiar el título de la pestaña
paso: En `src/index.html`, la línea `<title>MiPrimeraApp</title>`.
paso: Cámbiala por `<title>Mi tienda</title>` y guarda.
paso: La pestaña del navegador ahora dice «Mi tienda». `index.html` es la única página HTML real: lo demás lo dibuja Angular dentro de `<app-root>`.
```

### Tema 3: app.config.ts y los providers · Básico · 10 min

#### Explicación

`app.config.ts` guarda la **configuración de la aplicación**: una lista de **providers** (proveedores), que son servicios y funciones disponibles en toda la aplicación. `ng new` trae dos: `provideBrowserGlobalErrorListeners()`, que reporta los errores del navegador, y `provideRouter(routes)`, que activa las rutas.

#### Ejemplos

```pasos
titulo: Ejemplo 1 · Leer el archivo que trae ng new
paso: `export const appConfig: ApplicationConfig = { providers: [ … ] };` es un objeto con una lista de providers.
paso: `provideRouter(routes)` usa la lista `routes` de `app.routes.ts`, que empieza vacía: `export const routes: Routes = [];`.
paso: `main.ts` le pasa este objeto a `bootstrapApplication(App, appConfig)`. Todo lo que agregues aquí estará disponible en toda la aplicación.
```

```pasos
titulo: Ejemplo 2 · Lo que irás agregando
paso: En el capítulo de HTTP, `provideHttpClient()` para pedir datos a un servidor.
paso: En el capítulo de pipes, la configuración de idioma para mostrar precios al estilo de Colombia.
paso: Cada provider nuevo es una línea más dentro de `providers`, separada por coma.
```

### Tema 4: ng generate · Básico · 15 min

#### Explicación

`ng generate` (corto: `ng g`) crea piezas de Angular con su estructura lista: componentes, servicios, interfaces, pipes, guards y más. Cada tipo de pieza es un **esquema** (schematic). La opción `--dry-run` muestra qué crearía sin crear nada.

#### Ejemplos

```animacion
ng-generate
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Generar dentro de una carpeta
paso: `ng g c paginas/inicio` crea el componente en `src/app/paginas/inicio/`.
paso: La barra `/` indica la carpeta; si no existe, la crea.
paso: Así se ordenan los proyectos grandes: una carpeta por grupo de pantallas (capítulo de arquitectura por features).
```

```pasos
titulo: Ejemplo 2 · Ver todos los esquemas
paso: `ng g --help` lista todo lo que se puede generar.
paso: Entre otros: `component`, `service`, `interface`, `pipe`, `directive`, `guard`, `interceptor`, `resolver`, `environments`.
paso: Si escribes mal el esquema, por ejemplo `ng g componente inicio`, la CLI responde con un error y no crea nada.
```

### Tema 5: Standalone, sin NgModules · Básico · 10 min

#### Explicación

Un **componente standalone** (independiente) declara en su propio `imports` lo que usa. Antes, los componentes se registraban en un **NgModule**, un archivo aparte que agrupaba piezas. Desde Angular 17, `ng new` crea todo standalone, y en Angular 22 ya ni hace falta escribir `standalone: true`: es lo normal.

#### Ejemplos

```animacion
ng-standalone
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Reconocer un proyecto viejo
paso: Si un proyecto tiene `app.module.ts` con `@NgModule`, usa la forma antigua.
paso: Su `main.ts` dice `platformBrowserDynamic().bootstrapModule(AppModule)` en vez de `bootstrapApplication(App, appConfig)`.
paso: Sigue funcionando en Angular 22, así que lo verás en empresas; los proyectos nuevos se hacen standalone.
```
