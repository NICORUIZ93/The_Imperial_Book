# Módulo 32: Monorepos y microfrontends

**Objetivo:** tener varias aplicaciones y una librería compartida en un mismo workspace con la CLI de Angular, saber qué agregan Nx y Native Federation, y decidir con criterio cuándo vale la pena cada cosa.

**Fuente:** documentación oficial de Angular 22 (angular.dev), de Nx (nx.dev) y de Native Federation. Probado el 8 de diciembre de 2026: con Angular CLI 22.3, los workspaces, `ng generate application` y `library`, el error de usar la librería sin construirla, `ng build`, `ng serve` y `ng test`; con Nx 24.1.1, `create-nx-workspace`, sus generadores, la caché y `nx affected`; con Native Federation 22.3.0, un host que carga un remoto en el navegador y el error con el remoto apagado. Las salidas están copiadas tal cual.

Cada ejemplo trae el código completo de cada archivo: cópialo en tu workspace, guarda y tu página o tu terminal deben verse como el resultado.

## Aprende construyendo

### Tema 1: Monorepo · Intermedio · 10 min

#### Explicación

Un **monorepo** (repositorio único) guarda varios proyectos en el mismo repositorio de Git: por ejemplo, la tienda, una aplicación para administrar pedidos y una **librería** con los componentes que usan las dos. Todos comparten un solo `package.json`, así que usan las mismas versiones de Angular.

En la CLI, la lista de proyectos vive en `angular.json`, dentro de `projects`. Se justifica cuando hay varias aplicaciones que comparten código. Con una sola aplicación, un workspace normal (el de todo el curso) es lo correcto.

#### Ejemplos

```animacion
a32-monorepo
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Un workspace vacío, listo para varios proyectos**

Un workspace sin ninguna aplicación adentro: solo la configuración compartida.

```salida
$ ng new espiga --no-create-application --skip-install --skip-git --defaults --ai-config=none
CREATE espiga/.prettierrc (161 bytes)
CREATE espiga/README.md (1459 bytes)
CREATE espiga/.editorconfig (314 bytes)
CREATE espiga/.gitignore (622 bytes)
CREATE espiga/angular.json (183 bytes)
CREATE espiga/package.json (701 bytes)
CREATE espiga/tsconfig.json (787 bytes)
CREATE espiga/.vscode/extensions.json (130 bytes)
CREATE espiga/.vscode/launch.json (470 bytes)
CREATE espiga/.vscode/tasks.json (978 bytes)
```

`angular.json`

```json
{
  "$schema": "./node_modules/@angular/cli/lib/config/schema.json",
  "version": 1,
  "cli": {
    "packageManager": "npm"
  },
  "newProjectRoot": "projects",
  "projects": {
  }
}
```

No hay `src/`: `projects` está vacío. `newProjectRoot` dice dónde irá cada proyecto que generes: en la carpeta `projects/`.

**Ejemplo 2 · El workspace de la tienda al final del capítulo**

La tienda, que sigue en `src/`, más los dos proyectos que vas a crear en los temas 2 y 3.

```salida
$ ls
README.md
angular.json
dist
node_modules
package.json
projects
public
src
tsconfig.app.json
tsconfig.json
tsconfig.spec.json
$ ls projects
admin
ui-espiga
```

Un solo `package.json` y un solo `node_modules` para los tres proyectos (`dist/` aparece al construir): la tienda (`src/`), la administración (`projects/admin`) y la librería (`projects/ui-espiga`).

### Tema 2: ng generate application · Intermedio · 15 min

#### Explicación

`ng generate application <nombre>` crea otra aplicación dentro del mismo workspace, en `projects/<nombre>`, y la registra en `angular.json`. Desde ahí, cada comando de la CLI recibe el nombre del proyecto: `ng build admin`, `ng serve admin`, `ng test admin`. Sin nombre, los comandos usan la aplicación de la raíz (la tienda).

#### Ejemplos

```animacion
a32-ng-g-application
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Crear la administración**

Dentro de la carpeta de la tienda (creada con `ng new tienda`), una segunda aplicación.

```salida
$ ng generate application admin
CREATE projects/admin/src/app/app.css (0 bytes)
CREATE projects/admin/src/app/app.spec.ts (679 bytes)
CREATE projects/admin/src/app/app.ts (288 bytes)
CREATE projects/admin/src/app/app.html (20144 bytes)
CREATE projects/admin/src/main.ts (222 bytes)
CREATE projects/admin/src/app/app.config.ts (312 bytes)
CREATE projects/admin/src/app/app.routes.ts (77 bytes)
CREATE projects/admin/tsconfig.app.json (402 bytes)
CREATE projects/admin/tsconfig.spec.json (413 bytes)
CREATE projects/admin/public/favicon.ico (15086 bytes)
CREATE projects/admin/src/index.html (291 bytes)
CREATE projects/admin/src/styles.css (80 bytes)
UPDATE angular.json (3710 bytes)
UPDATE tsconfig.json (1037 bytes)
```

Es la misma estructura de `ng new`, pero dentro de `projects/admin`. En `angular.json` ahora hay dos proyectos: `tienda` (con `"root": ""`) y `admin` (con `"root": "projects/admin"`).

**Ejemplo 2 · Su página y su construcción**

La administración con un título propio, construida por su nombre.

`projects/admin/src/app/app.ts`

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `<h1>Administración</h1>`,
})
export class App {}
```

```salida
$ ng build admin
Initial chunk files | Names         |  Raw size | Estimated transfer size
main-NR4P4G6C.js    | main          | 192.24 kB |                52.30 kB
styles-5INURTSO.css | styles        |   0 bytes |                 0 bytes

                    | Initial total | 192.24 kB |                52.30 kB

Application bundle generation complete. [15.790 seconds]

Output location: /tmp/stage/lab-f32/tienda/dist/admin
```

```resultado
<h1>Administración</h1>
```

Como el `template` va dentro del archivo, puedes borrar `app.html` y `app.css` de `admin`. Cada aplicación se construye en su propia carpeta: `dist/admin` y `dist/tienda`.

**Ejemplo 3 · Las dos aplicaciones a la vez**

`ng serve admin` en otro puerto, para que la tienda siga en el 4200.

```salida
$ ng serve admin --port 4201
Initial chunk files | Names         |  Raw size
main.js             | main          |   4.70 kB |
styles.css          | styles        | 110 bytes |

                    | Initial total |   4.81 kB

Application bundle generation complete. [12.203 seconds]

Watch mode enabled. Watching for file changes...
NOTE: Raw file sizes do not reflect development server per-request transformations.
  ➜  Local:   http://localhost:4201/
```

En otra terminal, `ng serve` (sin nombre) sigue sirviendo la tienda en `http://localhost:4200/`.

### Tema 3: ng generate library · Intermedio · 20 min

#### Explicación

Una **librería** es un proyecto que no se abre en el navegador: guarda componentes, servicios o funciones para que los usen varias aplicaciones. `ng generate library <nombre>` la crea en `projects/<nombre>`.

Su archivo **public-api.ts** es la puerta de entrada: solo lo que se exporta ahí se puede importar desde afuera. En Angular 22.3, la librería se construye con el builder `@angular/build:library`, sin instalar nada más.

#### Ejemplos

```animacion
a32-ng-g-library
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Crear la librería**

La librería `ui-espiga`, para los componentes compartidos.

```salida
$ ng generate library ui-espiga
CREATE projects/ui-espiga/README.md (1440 bytes)
CREATE projects/ui-espiga/package.json (217 bytes)
CREATE projects/ui-espiga/tsconfig.lib.json (419 bytes)
CREATE projects/ui-espiga/tsconfig.spec.json (441 bytes)
CREATE projects/ui-espiga/src/public-api.ts (76 bytes)
CREATE projects/ui-espiga/src/lib/ui-espiga.spec.ts (547 bytes)
CREATE projects/ui-espiga/src/lib/ui-espiga.ts (203 bytes)
UPDATE angular.json (4435 bytes)
UPDATE tsconfig.json (1252 bytes)
```

`projects/ui-espiga/src/lib/ui-espiga.ts`

```ts
import { Component } from '@angular/core';

@Component({
  imports: [],
  selector: 'lib-ui-espiga',
  styles: ``,
  template: ` <p>ui-espiga works!</p> `,
})
export class UiEspiga {}
```

El componente de ejemplo usa el prefijo `lib`, no `app`: así se distingue lo que viene de la librería.

**Ejemplo 2 · La tarjeta de producto**

El componente de ejemplo se cambia por una tarjeta con dos `input.required` (capítulo 8), y se construye.

`projects/ui-espiga/src/lib/ui-espiga.ts`

```ts
import { Component, input } from '@angular/core';

@Component({
  selector: 'lib-tarjeta-producto',
  template: `
    <article class="tarjeta">
      <h2>{{ nombre() }}</h2>
      <p>{{ precio() }}</p>
    </article>
  `,
})
export class TarjetaProducto {
  nombre = input.required<string>();
  precio = input.required<number>();
}
```

`projects/ui-espiga/src/public-api.ts`

```ts
/*
 * Public API Surface of ui-espiga
 */

export * from './lib/ui-espiga';
```

```salida
$ ng build ui-espiga
Compiling ui-espiga...
Library bundle generation complete. [11.310 seconds]
Output location: /tmp/stage/lab-f32/tienda/dist/ui-espiga
```

`public-api.ts` no cambió: ya exportaba todo lo de `ui-espiga.ts`, así que `TarjetaProducto` queda a la vista. La librería construida queda en `dist/ui-espiga`.

**Ejemplo 3 · La prueba de la librería**

La prueba que generó la CLI, cambiada para la tarjeta.

`projects/ui-espiga/src/lib/ui-espiga.spec.ts`

```ts
import { TestBed } from '@angular/core/testing';
import { TarjetaProducto } from './ui-espiga';

describe('TarjetaProducto', () => {
  it('muestra el nombre y el precio', async () => {
    const fixture = TestBed.createComponent(TarjetaProducto);
    fixture.componentRef.setInput('nombre', 'Pan de bono');
    fixture.componentRef.setInput('precio', 2500);
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Pan de bono');
  });
});
```

```salida
$ ng test ui-espiga --watch=false
 Test Files  1 passed (1)
      Tests  1 passed (1)
```

`setInput` le da a la tarjeta los datos que normalmente le pasaría la aplicación (capítulo 22).

### Tema 4: Importar una librería del workspace · Intermedio · 15 min

#### Explicación

La CLI agregó en `tsconfig.json` un **alias de ruta** (paths): `"ui-espiga": ["./dist/ui-espiga"]`. Gracias a él, cualquier aplicación del workspace escribe `import { TarjetaProducto } from 'ui-espiga'`, como si fuera un paquete de npm. El alias apunta a la carpeta **construida**: primero se construye la librería y después la aplicación.

#### Ejemplos

```animacion
a32-usar-libreria
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · El error: usarla sin construirla**

La administración importa la tarjeta, pero `dist/ui-espiga` todavía no existe.

`projects/admin/src/app/app.ts`

```ts
import { Component } from '@angular/core';
import { TarjetaProducto } from 'ui-espiga';

@Component({
  selector: 'app-root',
  imports: [TarjetaProducto],
  template: `
    <h1>Administración</h1>
    <lib-tarjeta-producto nombre="Pan de bono" [precio]="2500" />
  `,
})
export class App {}
```

```salida
$ ng build admin
✘ [ERROR] Could not resolve "ui-espiga"

    projects/admin/src/app/app.ts:2:32:
      2 │ import { TarjetaProducto } from 'ui-espiga';
        ╵                                 ~~~~~~~~~~~

✘ [ERROR] TS2307: Cannot find module 'ui-espiga' or its corresponding type declarations. [plugin angular-compiler]

✘ [ERROR] NG1010: 'imports' must be an array of components, directives, pipes, or NgModules.
  Value could not be determined statically. [plugin angular-compiler]
```

Los tres errores tienen la misma causa: no hay nada en `dist/ui-espiga`. El tercero sale porque, sin la librería, Angular no sabe qué es `TarjetaProducto`.

**Ejemplo 2 · Construir primero la librería**

El mismo `app.ts`, con la librería construida antes.

```salida
$ ng build ui-espiga
Library bundle generation complete.
$ ng build admin
                    | Initial total | 194.34 kB |                52.99 kB
Application bundle generation complete.
Output location: /tmp/stage/lab-f32/tienda/dist/admin
```

```resultado
<h1>Administración</h1>
<article class="tarjeta"><h2>Pan de bono</h2><p>2500</p></article>
```

`projects/admin/src/app/app.ts` queda igual que en el ejemplo 1. Si cambias la tarjeta, vuelve a correr `ng build ui-espiga` antes de construir la aplicación.

**Ejemplo 3 · La misma tarjeta en la tienda**

La tienda, en `src/`, usa la misma librería con otro producto.

`src/app/app.ts`

```ts
import { Component } from '@angular/core';
import { TarjetaProducto } from 'ui-espiga';

@Component({
  selector: 'app-root',
  imports: [TarjetaProducto],
  template: `
    <h1>Panadería La Espiga</h1>
    <lib-tarjeta-producto nombre="Almojábana" [precio]="2200" />
  `,
})
export class App {}
```

```resultado
<h1>Panadería La Espiga</h1>
<article class="tarjeta"><h2>Almojábana</h2><p>2200</p></article>
```

Dos aplicaciones, un solo componente: lo que cambies en la librería llega a las dos después de `ng build ui-espiga`.

### Tema 5: Nx · Avanzado · 15 min

#### Explicación

**Nx** es una herramienta de la empresa Nrwl (no del equipo de Angular) para monorepos grandes. Usa los mismos builders de Angular por debajo y agrega tres cosas: una **caché** que no repite lo que ya se construyó, **affected** (trabajar solo en los proyectos que tu cambio tocó) y un **grafo** de quién depende de quién.

En Nx las aplicaciones van en `apps/` y las librerías en `libs/`. Su alias apunta al **código fuente** de la librería, no a `dist/`: no hay que construirla primero.

#### Ejemplos

```animacion
a32-nx
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Un workspace de Nx con la tienda**

`create-nx-workspace` crea el workspace, instala todo y genera la aplicación `tienda` en `apps/`.

```salida
$ npx create-nx-workspace@24.1.1 espiga-nx --preset=angular-monorepo --appName=tienda --style=css --bundler=esbuild --e2eTestRunner=none --unitTestRunner=vitest --ssr=false --nxCloud=skip --interactive=false --aiAgents=none --linter=none --formatter=none

 NX   Creating your v24.1.1 workspace.

✔ Installing dependencies with npm
✔ Successfully created the workspace: espiga-nx
```

Las opciones responden de una vez las preguntas que haría. Ojo: Nx 24.1.1 instaló Angular `~22.2.0`, no la 22.3 del curso; Nx trae la versión de Angular que él soporta.

**Ejemplo 2 · La administración y la librería**

Los generadores de Nx hacen lo mismo que `ng generate`, en `apps/` y `libs/`.

```salida
$ npx nx g @nx/angular:application apps/admin --unitTestRunner=none
 NX  Generating @nx/angular:application
CREATE apps/admin/project.json
CREATE apps/admin/src/app/app.ts
CREATE apps/admin/src/main.ts
$ npx nx g @nx/angular:library libs/ui-espiga --unitTestRunner=none
 NX  Generating @nx/angular:library
CREATE libs/ui-espiga/project.json
CREATE libs/ui-espiga/src/index.ts
UPDATE tsconfig.base.json
CREATE libs/ui-espiga/src/lib/ui-espiga/ui-espiga.ts
```

`libs/ui-espiga/src/lib/ui-espiga/ui-espiga.ts`

```ts
import { Component, input } from '@angular/core';

@Component({
  selector: 'lib-tarjeta-producto',
  template: `
    <article class="tarjeta">
      <h2>{{ nombre() }}</h2>
      <p>{{ precio() }}</p>
    </article>
  `,
})
export class TarjetaProducto {
  nombre = input.required<string>();
  precio = input.required<number>();
}
```

`apps/admin/src/app/app.ts`

```ts
import { Component } from '@angular/core';
import { TarjetaProducto } from '@espiga-nx/ui-espiga';

@Component({
  selector: 'app-root',
  imports: [TarjetaProducto],
  template: `
    <h1>Administración</h1>
    <lib-tarjeta-producto nombre="Pan de bono" [precio]="2500" />
  `,
})
export class App {}
```

```resultado
<h1>Administración</h1>
<article class="tarjeta"><h2>Pan de bono</h2><p>2500</p></article>
```

`--unitTestRunner=none` hizo falta: sin él, el generador falla con `Property 'unitTestRunner' does not match the schema. 'vitest' should be one of vitest-angular,vitest-analog,jest,none.`, porque el `nx.json` que creó el ejemplo 1 guardó `vitest`. El alias `@espiga-nx/ui-espiga` apunta a `libs/ui-espiga/src/index.ts`.

**Ejemplo 3 · La caché y affected**

Construir dos veces, y preguntar qué proyectos toca un cambio en la librería.

```salida
$ npx nx run-many -t build
 NX   2 tasks: 2 succeeded
  Cache:             0/2 hit (0%)
$ npx nx run-many -t build --output-style=static
> nx run tienda:build:production  [local cache]
 NX   Successfully ran target build for 2 projects
Nx read the output from the cache instead of running the command for 2 out of 2 tasks.
  Run duration:      47ms
$ npx nx show projects --affected
["ui-espiga","tienda","admin"]
```

La segunda construcción tardó 47 ms: nada cambió, así que Nx copió el resultado guardado. El último comando se corrió con un cambio en la tarjeta todavía sin commit en Git: como `tienda` y `admin` dependen de `ui-espiga`, las tres quedan afectadas. Con un cambio solo en `apps/admin`, la respuesta fue `["admin"]`.

### Tema 6: Microfrontends y Native Federation · Avanzado · 20 min

#### Explicación

Un **microfrontend** es un pedazo de la aplicación que un equipo construye y **publica por su cuenta**, en su propio servidor; la aplicación principal (el **host**) lo carga cuando hace falta. El pedazo que se carga se llama **remoto**.

**Native Federation** (`@angular-architects/native-federation`) hace eso con estándares del navegador (módulos ES y mapas de importación). Su versión para Angular 22.3 es la 22.3.0. Un **manifiesto** (`federation.manifest.json`) le dice al host dónde está publicado cada remoto.

#### Ejemplos

```animacion
a32-native-federation
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · El remoto: la aplicación de pedidos**

En el workspace de la tienda, `ng generate application pedidos` y después `ng add` la convierte en remoto.

```salida
$ ng add @angular-architects/native-federation@22.3.0 --project pedidos --port 4201 --type remote
✔ Installing package
Switching project to the application builder using esbuild ...
CREATE projects/pedidos/tsconfig.federation.json (78 bytes)
CREATE projects/pedidos/federation.config.mjs (812 bytes)
CREATE projects/pedidos/src/bootstrap.ts (219 bytes)
UPDATE angular.json (3912 bytes)
UPDATE projects/pedidos/src/main.ts (255 bytes)
UPDATE package.json (928 bytes)
√ Packages installed successfully.
```

`projects/pedidos/src/app/app.ts`

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-pedidos',
  template: `
    <h2>Pedidos</h2>
    <p>Pan de bono x 2</p>
  `,
})
export class App {}
```

En `federation.config.mjs`, el esquema ya dejó `exposes: { './Component': './projects/pedidos/src/app/app.ts' }`: ese archivo es lo que el remoto ofrece. `ng build pedidos` deja en `dist/pedidos/browser` un `remoteEntry.json`, la «ficha» que lee el host.

**Ejemplo 2 · El host carga el remoto en una ruta**

La tienda se convierte en host y carga `pedidos` en `/pedidos`.

```salida
$ ng g @angular-architects/native-federation:init --project tienda --port 4200 --type dynamic-host
CREATE public/federation.manifest.json (56 bytes)
CREATE tsconfig.federation.json (78 bytes)
CREATE federation.config.mjs (735 bytes)
CREATE src/bootstrap.ts (222 bytes)
UPDATE angular.json (4803 bytes)
UPDATE src/main.ts (279 bytes)
UPDATE package.json (928 bytes)
```

`public/federation.manifest.json`

```json
{
  "pedidos": "http://localhost:4201/remoteEntry.json"
}
```

`src/app/app.routes.ts`

```ts
import { Routes } from '@angular/router';
import { loadRemoteModule } from '@angular-architects/native-federation';

export const routes: Routes = [
  {
    path: 'pedidos',
    loadComponent: () => loadRemoteModule('pedidos', './Component').then((m) => m.App),
  },
];
```

`src/app/app.ts`

```ts
import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  template: `
    <h1>Panadería La Espiga</h1>
    <a routerLink="/pedidos">Ver pedidos</a>
    <router-outlet />
  `,
})
export class App {}
```

```resultado
<h1>Panadería La Espiga</h1>
<a href="/pedidos">Ver pedidos</a>
<h2>Pedidos</h2>
<p>Pan de bono x 2</p>
```

Eso se ve después de tocar «Ver pedidos», con la tienda construida y `dist/pedidos/browser` servido en el puerto 4201. «Pedidos» llegó de otro servidor: cambiar la dirección del manifiesto apunta a otro sin volver a construir la tienda.

**Ejemplo 3 · El remoto apagado**

Los mismos archivos del ejemplo 2, pero sin nada en el puerto 4201.

```salida
Consola del navegador (F12):
Failed to load resource: net::ERR_CONNECTION_REFUSED
[NF][6]: Failed to load module pedidos/./Component:  {error: NFError: Remote 'pedidos' is not initialized.
ERROR NFError: Failed to load module pedidos/./Component
```

```resultado
<h1>Panadería La Espiga</h1>
<a href="/pedidos">Ver pedidos</a>
```

La tienda sigue funcionando, pero la ruta `/pedidos` no abre: el clic no lleva a ningún lado. Ese es el costo nuevo: cada remoto es un servidor más que tiene que estar arriba.

### Tema 7: El error más común · Avanzado · 10 min

#### Explicación

Partir la aplicación antes de tiempo. Los microfrontends resuelven un problema de **organización** (varios equipos que no quieren esperarse para publicar), no de código. Con un solo equipo, agregan servidores, versiones que deben coincidir y errores que solo aparecen al juntar las partes, como el del remoto apagado del tema 6. La regla: solo si el tamaño del equipo lo justifica.

#### Ejemplos

```animacion
a32-criterio
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Preguntas antes de dividir**

Cuatro preguntas, en orden; la primera que responda «no» te dice dónde quedarte.

1. ¿Hay más de una aplicación? Si no, sigue con un workspace normal.
2. ¿Comparten código? Si sí, un monorepo con la CLI (`projects/`) y una librería (temas 2 a 4).
3. ¿Las pruebas y construcciones del monorepo ya tardan demasiado? Ahí entra Nx, con su caché y `affected` (tema 5).
4. ¿Hay varios equipos que necesitan publicar su parte sin esperar a los demás? Solo entonces, microfrontends (tema 6).

**Ejemplo 2 · La Panadería La Espiga**

Las mismas preguntas, aplicadas a la panadería.

1. Hoy: una persona, una tienda. Lo correcto es un workspace normal.
2. Si llega la aplicación de administración: `ng generate application admin` y la librería `ui-espiga`.
3. Microfrontends tendrían sentido si la tienda, los pagos y los domicilios los hicieran tres empresas distintas, cada una con su servidor.
