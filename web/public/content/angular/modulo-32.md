# Módulo 32: Monorepos y microfrontends

**Objetivo:** tener varias aplicaciones y una librería compartida en un mismo workspace con la CLI de Angular, saber qué agregan Nx y Native Federation, y decidir con criterio cuándo vale la pena cada cosa.

**Fuente:** documentación oficial de Angular 22 (angular.dev), de Nx (nx.dev) y de Native Federation (`@angular-architects/native-federation`). Probado el 8 de diciembre de 2026 con Angular CLI 22.3: `ng generate application`, `ng generate library`, `ng build` de la librería y de cada aplicación, `ng serve admin` y la prueba de la librería; las salidas están copiadas tal cual. **Nx y Native Federation no se instalaron en el laboratorio**: esos temas muestran el código de su documentación, sin ejecutarlo.

En cada ejemplo, el último paso tiene el código completo: escríbelo en tu aplicación (carpeta `src/app`, capítulo 0) y guarda; tu página debe verse igual.

## Aprende construyendo

### Tema 1: Monorepo · Intermedio · 10 min

#### Explicación

Un **monorepo** (repositorio único) guarda varios proyectos en el mismo repositorio de Git: por ejemplo, la tienda, una aplicación para administrar pedidos y una **librería** con los componentes que usan las dos. Todos comparten un solo `package.json`, así que usan las mismas versiones de Angular.

Se justifica cuando hay varias aplicaciones que comparten código. Con una sola aplicación, un workspace normal (el de todo el curso) es lo correcto.

#### Ejemplos

```animacion
a32-monorepo
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Lo que se gana
paso: **Un cambio, un lugar.** Si cambias la tarjeta de producto en la librería, la tienda y la administración la reciben a la vez.
paso: **Una versión.** `ng update` (capítulo 25) actualiza Angular para todos los proyectos de una vez.
paso: **Un solo lugar para las pruebas.** Cada proyecto tiene su `ng test`, pero todos viven en el mismo repositorio.
```

```pasos
titulo: Ejemplo 2 · Lo que cuesta
paso: Construir todo tarda más a medida que crecen los proyectos.
paso: Hay que cuidar quién importa a quién (capítulo 27): una librería no debe importar una aplicación.
paso: Si solo tienes una aplicación, nada de esto te sirve todavía.
```

### Tema 2: ng generate application · Intermedio · 15 min

#### Explicación

`ng generate application <nombre>` crea otra aplicación dentro del mismo workspace, en la carpeta `projects/<nombre>`, y la registra en `angular.json`. Desde ahí, cada comando de la CLI recibe el nombre del proyecto: `ng build admin`, `ng serve admin`, `ng test admin`.

Para un workspace que nace sin aplicación en la raíz existe `ng new espiga --no-create-application`; en este laboratorio no se pudo ejecutar `ng new`, así que trabajamos dentro del workspace de la tienda.

#### Ejemplos

```animacion
a32-ng-g-application
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Crear la administración
paso: En la carpeta de la tienda: `ng generate application admin`.
paso: Entre otras líneas, imprime `CREATE projects/admin/src/main.ts (222 bytes)`, `UPDATE angular.json (3734 bytes)` y `UPDATE tsconfig.json (1037 bytes)`.
paso: Abre `angular.json`: en `projects` ahora hay dos nombres, el de la tienda y `admin`, cada uno con su `root` y su `sourceRoot`.
```

```pasos
titulo: Ejemplo 2 · Trabajar con cada una
paso: En `projects/admin/src/app/app.ts`, cambia el `template` por `` `<h1>Administración</h1>` `` (y quita `templateUrl` y `styleUrl`).
paso: `ng serve admin --port 4201`. En el navegador, `http://localhost:4201/` muestra «Administración». La pestaña dice «Admin».
paso: `ng build admin` deja la aplicación en `dist/admin`. En la prueba, «Initial total» fue 194,41 kB (53,06 kB comprimidos).
```

### Tema 3: ng generate library · Intermedio · 20 min

#### Explicación

Una **librería** es un proyecto que no se abre en el navegador: guarda componentes, servicios o funciones para que los usen varias aplicaciones. `ng generate library <nombre>` la crea en `projects/<nombre>`.

Su archivo **public-api.ts** es la puerta de entrada: solo lo que se exporta ahí se puede importar desde afuera. En Angular 22.3, la librería se construye con el builder `@angular/build:library`, sin instalar nada más.

#### Ejemplos

```animacion
a32-ng-g-library
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Crear la librería
paso: `ng generate library ui-espiga`.
paso: Imprime, entre otras, `CREATE projects/ui-espiga/src/public-api.ts (76 bytes)` y `CREATE projects/ui-espiga/src/lib/ui-espiga.ts (203 bytes)`.
paso: Trae un componente de ejemplo con el selector `lib-ui-espiga` que dice «ui-espiga works!». El prefijo de las librerías es `lib`, no `app`.
```

```pasos
titulo: Ejemplo 2 · La tarjeta de producto
paso: En `projects/ui-espiga/src/lib/ui-espiga.ts`, reemplaza la clase por `export class TarjetaProducto { nombre = input.required<string>(); precio = input.required<number>(); }`.
paso: Cambia el selector a `lib-tarjeta-producto` y el `template` a `` `<article class="tarjeta"><h2>{{ nombre() }}</h2><p>{{ precio() }}</p></article>` ``.
paso: `public-api.ts` ya tiene `export * from './lib/ui-espiga';`: la tarjeta queda a la vista.
paso: `ng build ui-espiga` imprime `Library bundle generation complete.` y la deja en `dist/ui-espiga`.
```

```pasos
titulo: Ejemplo 3 · La prueba de la librería
paso: En `ui-espiga.spec.ts`: `const fixture = TestBed.createComponent(TarjetaProducto);`.
paso: Dale sus datos: `fixture.componentRef.setInput('nombre', 'Pan de bono');` y `fixture.componentRef.setInput('precio', 2500);`.
paso: `await fixture.whenStable();` y `expect(fixture.nativeElement.textContent).toContain('Pan de bono');`.
paso: `ng test ui-espiga --watch=false`: `Tests  1 passed (1)`.
```

### Tema 4: Importar una librería del workspace · Intermedio · 15 min

#### Explicación

La CLI agregó en `tsconfig.json` un **alias de ruta** (paths): `"ui-espiga": ["./dist/ui-espiga"]`. Gracias a él, cualquier aplicación del workspace escribe `import { TarjetaProducto } from 'ui-espiga'`, como si fuera un paquete de npm. El alias apunta a la carpeta **construida**: la librería se construye primero.

#### Ejemplos

```animacion
a32-usar-libreria
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Usarla en la administración
paso: En `projects/admin/src/app/app.ts`: `import { TarjetaProducto } from 'ui-espiga';` e `imports: [TarjetaProducto]`.
paso: En el `template`: `<lib-tarjeta-producto nombre="Pan de bono" [precio]="2500" />`.
paso: Si todavía no corriste `ng build ui-espiga`, `ng build admin` falla con `✘ [ERROR] Could not resolve "ui-espiga"` y `TS2307: Cannot find module 'ui-espiga' or its corresponding type declarations.`
paso: Construye la librería y después `ng build admin`: la página muestra «Administración», «Pan de bono» y «2500».
```

```pasos
titulo: Ejemplo 2 · La misma tarjeta en la tienda
paso: En `src/app/app.ts` de la tienda, el mismo `import` y el mismo `imports`.
paso: En su `template`: `<lib-tarjeta-producto nombre="Almojábana" [precio]="2200" />`.
paso: `ng build` construye la tienda: se ve «Almojábana» con la misma tarjeta. Un cambio en la librería, después de `ng build ui-espiga`, llega a las dos.
```

### Tema 5: Nx · Avanzado · 15 min

#### Explicación

**Nx** es una herramienta de la empresa Nrwl (no del equipo de Angular) para monorepos grandes. Usa los mismos builders de Angular por debajo y agrega tres cosas: **affected** (correr pruebas y builds solo de los proyectos que tu cambio tocó), una **caché** que no repite lo que ya se construyó y un **grafo** de quién depende de quién.

**Nx no se instaló en el laboratorio**: los comandos son los de su documentación oficial (versión 24.1 en npm al escribir esto).

#### Ejemplos

```animacion
a32-nx
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Empezar con Nx
paso: Un workspace nuevo con Angular: `npx create-nx-workspace@latest espiga --template=nrwl/angular-template`.
paso: En Nx las aplicaciones van en `apps/` y las librerías en `libs/`: `nx g @nx/angular:app apps/admin` y `nx g @nx/angular:lib libs/ui-espiga`.
paso: Para un workspace de la CLI que ya existe, su documentación indica `nx add @nx/angular`.
```

```pasos
titulo: Ejemplo 2 · Lo que gana un equipo grande
paso: `nx affected -t test` corre `test` solo en los proyectos afectados por tu cambio. Con 40 librerías, eso ahorra mucho tiempo.
paso: `nx graph` abre un dibujo de los proyectos y sus dependencias.
paso: Con reglas por etiquetas, Nx impide que una librería importe a otra que no debe (lo del capítulo 27, pero revisado por la herramienta).
```

### Tema 6: Microfrontends y Native Federation · Avanzado · 20 min

#### Explicación

Un **microfrontend** es un pedazo de la aplicación que un equipo construye y **publica por su cuenta**, en su propio servidor; la aplicación principal (el **host**) lo carga cuando hace falta. El pedazo que se carga se llama **remoto**.

**Native Federation** (`@angular-architects/native-federation`) hace eso con estándares del navegador (módulos ES y mapas de importación) sobre el builder de esbuild de la CLI. Su versión para Angular 22 es la 22.3. **No se instaló ni se ejecutó en el laboratorio**: el código es el de su documentación.

#### Ejemplos

```animacion
a32-native-federation
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Preparar el remoto y el host
paso: Instalar: `npm i @angular-architects/native-federation -D`.
paso: Convertir un proyecto en remoto: `ng g @angular-architects/native-federation:init --project pedidos --port 4201 --type remote`.
paso: Convertir la tienda en host: `ng g @angular-architects/native-federation:init --project tienda --port 4200 --type dynamic-host`.
paso: Según su documentación, el esquema cambia `angular.json`, mueve el arranque a `bootstrap.ts` y crea `federation.config.mjs`.
```

```pasos
titulo: Ejemplo 2 · Cargar el remoto en una ruta
paso: En `federation.config.mjs` del remoto: `exposes: { './Component': './projects/pedidos/src/app/app.ts' }`.
paso: En `public/federation.manifest.json` del host: `{ "pedidos": "http://localhost:4201/remoteEntry.json" }`.
paso: En las rutas del host: `loadComponent: () => loadRemoteModule('pedidos', './Component').then(m => m.App)`.
paso: Se corren los dos: `ng serve pedidos` y `ng serve tienda`. Cambiar el manifiesto apunta a otro servidor sin volver a construir.
```

### Tema 7: El error más común · Avanzado · 10 min

#### Explicación

Partir la aplicación antes de tiempo. Los microfrontends resuelven un problema de **organización** (varios equipos que no quieren esperarse para publicar), no de código. Con un solo equipo, agregan servidores, versiones que deben coincidir y errores que solo aparecen al juntar las partes. La regla: solo si el tamaño del equipo lo justifica.

#### Ejemplos

```animacion
a32-criterio
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Preguntas antes de dividir
paso: ¿Cuántas aplicaciones hay? Si es una, sigue con un workspace normal.
paso: ¿Comparten código? Si sí, un monorepo con la CLI (`projects/`) y una librería.
paso: ¿Las pruebas y builds del monorepo ya tardan demasiado? Ahí entra Nx.
paso: ¿Hay varios equipos que necesitan publicar su parte sin esperar a los demás? Solo entonces, microfrontends.
```

```pasos
titulo: Ejemplo 2 · La Panadería La Espiga
paso: Hoy: una persona, una tienda. Lo correcto es un workspace normal.
paso: Si mañana llega la aplicación de administración: `ng generate application admin` y una librería `ui-espiga`.
paso: Microfrontends tendrían sentido si, por ejemplo, la tienda, los pagos y los domicilios los hicieran tres empresas distintas.
```
